import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'

export const usePostsStore = defineStore('posts', () => {
  // ===== 状态 =====
  const posts = ref(JSON.parse(localStorage.getItem('ss_posts') || '[]'))

  // ===== 持久化 =====
  function savePosts() {
    localStorage.setItem('ss_posts', JSON.stringify(posts.value))
  }

  // ===== 帖子 CRUD =====
  function createPost({ content, images = [] }) {
    const userStore = useUserStore()
    const post = {
      id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      content,
      images: images.slice(0, 16),
      authorId: userStore.currentUserId,
      author: {
        id: userStore.currentUserId,
        username: userStore.currentUser?.username || '',
        nickname: userStore.currentUser?.nickname || '',
        avatar: userStore.currentUser?.avatar || '',
      },
      likes: [],
      comments: [],
      forwards: 0,
      favorites: [],
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    posts.value.unshift(post)
    savePosts()
    return post
  }

  function deletePost(postId) {
    const idx = posts.value.findIndex((p) => p.id === postId)
    if (idx > -1) {
      posts.value.splice(idx, 1)
      savePosts()
      return true
    }
    return false
  }

  function getPostById(id) {
    return posts.value.find((p) => p.id === id) || null
  }

  // ===== 帖子点赞 =====
  function toggleLike(postId) {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return
    const uid = userStore.currentUserId
    const idx = post.likes.indexOf(uid)
    if (idx > -1) {
      post.likes.splice(idx, 1)
    } else {
      post.likes.push(uid)
    }
    savePosts()
  }

  function isLiked(postId) {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return false
    return post.likes.includes(userStore.currentUserId)
  }

  // ===== 收藏 =====
  function toggleFavorite(postId) {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return
    const uid = userStore.currentUserId
    const idx = post.favorites.indexOf(uid)
    if (idx > -1) {
      post.favorites.splice(idx, 1)
    } else {
      post.favorites.push(uid)
    }
    savePosts()
  }

  function isFavorited(postId) {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return false
    return post.favorites.includes(userStore.currentUserId)
  }

  // 获取当前用户收藏的帖子
  function getMyFavorites() {
    const userStore = useUserStore()
    const uid = userStore.currentUserId
    if (!uid) return []
    return posts.value.filter((p) => p.favorites.includes(uid))
  }

  // 获取当前用户点赞过的帖子
  function getMyLikedPosts() {
    const userStore = useUserStore()
    const uid = userStore.currentUserId
    if (!uid) return []
    return posts.value.filter((p) => p.likes.includes(uid))
  }

  // ===== 评论（含点赞/点踩） =====
  function addComment(postId, text) {
    const userStore = useUserStore()
    const messagesStore = useMessagesStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return null

    // 发帖人是黑名单用户则不允许评论
    if (userStore.isBlocked(post.authorId)) return null

    const comment = {
      id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      text,
      authorId: userStore.currentUserId,
      authorName: userStore.displayName(userStore.currentUser) || '匿名',
      authorAvatar: userStore.currentUser?.avatar || '',
      upvotes: [],
      downvotes: [],
      createdAt: new Date().toISOString(),
    }
    post.comments.push(comment)
    savePosts()

    // 发送通知给帖子作者（如果不是自己评论自己）
    if (post.authorId !== userStore.currentUserId) {
      messagesStore.addNotification({
        type: 'comment',
        fromUserId: userStore.currentUserId,
        postId,
        text: `评论了你的帖子：${text.slice(0, 50)}${text.length > 50 ? '...' : ''}`,
      })
    }

    return comment
  }

  function toggleCommentVote(postId, commentId, voteType) {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return
    const comment = post.comments.find((c) => c.id === commentId)
    if (!comment) return
    const uid = userStore.currentUserId

    // 如果用户已点过同类投票 → 取消
    const targetList = voteType === 'up' ? comment.upvotes : comment.downvotes
    const oppositeList = voteType === 'up' ? comment.downvotes : comment.upvotes

    const inTarget = targetList.indexOf(uid)
    if (inTarget > -1) {
      targetList.splice(inTarget, 1)
    } else {
      // 从对立列表移除
      const inOpposite = oppositeList.indexOf(uid)
      if (inOpposite > -1) {
        oppositeList.splice(inOpposite, 1)
      }
      targetList.push(uid)
    }
    savePosts()
  }

  function getUserCommentVote(postId, commentId) {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return null
    const comment = post.comments.find((c) => c.id === commentId)
    if (!comment) return null
    const uid = userStore.currentUserId
    if (comment.upvotes.includes(uid)) return 'up'
    if (comment.downvotes.includes(uid)) return 'down'
    return null
  }

  function getCommentScore(postId, commentId) {
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return 0
    const comment = post.comments.find((c) => c.id === commentId)
    if (!comment) return 0
    return (comment.upvotes?.length || 0) - (comment.downvotes?.length || 0)
  }

  // 获取最热 5 条评论（按点赞数排序）
  function getTopComments(postId, limit = 5) {
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return []
    return [...post.comments]
      .sort((a, b) => {
        const scoreA = (a.upvotes?.length || 0) - (a.downvotes?.length || 0)
        const scoreB = (b.upvotes?.length || 0) - (b.downvotes?.length || 0)
        if (scoreB !== scoreA) return scoreB - scoreA
        // 同等分数按时间新到旧
        return new Date(b.createdAt) - new Date(a.createdAt)
      })
      .slice(0, limit)
  }

  // ===== 转发 =====
  function forwardPost(postId) {
    const post = posts.value.find((p) => p.id === postId)
    if (post) {
      post.forwards++
      savePosts()
    }
  }

  // ===== 浏览 =====
  function incrementViews(postId) {
    const post = posts.value.find((p) => p.id === postId)
    if (post) {
      post.views++
      savePosts()
    }
  }

  // ===== 查询 =====
  const allPosts = computed(() => posts.value)

  function getPostsByUserId(userId) {
    return posts.value.filter((p) => p.authorId === userId)
  }

  function getPostsByUserIds(userIds) {
    return posts.value.filter((p) => userIds.includes(p.authorId))
  }

  const communityPosts = computed(() => {
    const userStore = useUserStore()
    const bids = userStore.blockedIds
    if (bids.length === 0) return posts.value
    return posts.value.filter((p) => !bids.includes(p.authorId))
  })

  return {
    posts,
    allPosts,
    communityPosts,
    createPost,
    deletePost,
    getPostById,
    toggleLike,
    isLiked,
    toggleFavorite,
    isFavorited,
    getMyFavorites,
    getMyLikedPosts,
    addComment,
    toggleCommentVote,
    getUserCommentVote,
    getCommentScore,
    getTopComments,
    forwardPost,
    incrementViews,
    getPostsByUserId,
    getPostsByUserIds,
    savePosts,
  }
})
