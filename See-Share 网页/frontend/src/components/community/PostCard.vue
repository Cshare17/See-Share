<template>
  <article class="post-card" :class="{ 'post-card--full': showFull }">
    <!-- 头部：头像 + 用户名 + 关注按钮 -->
    <div class="post-header">
      <div class="post-user" @click="goToUser">
        <Avatar :src="post.author?.avatar" :name="post.author?.nickname || post.author?.username" :size="40" />
        <div class="post-user-meta">
          <span class="post-username">{{ post.author?.nickname || post.author?.username }}</span>
          <span class="post-time">{{ formatTime(post.createdAt) }}</span>
        </div>
      </div>
      <FollowButton
        v-if="post.author && post.author.id !== currentUserId"
        :userId="post.author.id"
      />
    </div>

    <!-- 正文 -->
    <div class="post-body" @click="goToDetail" v-if="!showFull">
      <p class="post-content" v-if="post.content">{{ post.content }}</p>
      <ImageGrid :images="post.images" v-if="post.images?.length" @preview="openPreview" />
    </div>

    <!-- 详情模式（全文展开） -->
    <template v-if="showFull">
      <p class="post-content">{{ post.content }}</p>
      <ImageGrid
        :images="post.images"
        v-if="post.images?.length"
        @preview="openPreview"
      />
    </template>

    <!-- 交互栏 -->
    <div class="post-actions-bar">
      <PostActions
        :postId="post.id"
        :likes="post.likes"
        :comments="post.comments"
        :forwards="post.forwards"
        :favorites="post.favorites"
        :views="post.views"
        @comment="toggleTopComments"
      />
    </div>

    <!-- 社区模式：点击评论按钮展开热度 Top5 评论 -->
    <div class="post-top-comments" v-if="!showFull && showTopComments && topComments.length > 0">
      <div class="top-comments-header">
        <span class="text-small text-secondary">🔥 热度最高的评论</span>
      </div>
      <div v-for="c in topComments" :key="c.id" class="comment-inline">
        <div class="comment-inline-header">
          <strong>{{ c.authorName }}</strong>
          <span class="comment-inline-score text-xs" :class="{ positive: commentScore(c) > 0, negative: commentScore(c) < 0 }">
            {{ commentScoreSign(c) }}{{ commentScoreAbs(c) }}
          </span>
        </div>
        <span class="comment-inline-text">{{ c.text }}</span>
        <div class="comment-inline-votes">
          <button
            class="vote-btn-sm"
            :class="{ 'vote-active-up': getUserVote(c) === 'up' }"
            @click.stop="handleVote(c, 'up')"
          >▴ {{ c.upvotes?.length || 0 }}</button>
          <button
            class="vote-btn-sm"
            :class="{ 'vote-active-down': getUserVote(c) === 'down' }"
            @click.stop="handleVote(c, 'down')"
          >▾</button>
        </div>
      </div>
      <router-link :to="'/community/' + post.id" class="view-all-comments text-small">
        查看全部 {{ post.comments?.length || 0 }} 条评论 →
      </router-link>
    </div>

    <!-- 图片预览 -->
    <ImagePreview
      v-model="previewOpen"
      :images="previewImages"
      :initialIndex="previewIndex"
    />
  </article>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePostsStore } from '@/stores/posts'
import Avatar from '@/components/common/Avatar.vue'
import ImagePreview from '@/components/common/ImagePreview.vue'
import FollowButton from './FollowButton.vue'
import PostActions from './PostActions.vue'
import ImageGrid from './ImageGrid.vue'

const props = defineProps({
  post: { type: Object, required: true },
  showFull: { type: Boolean, default: false },
})

const router = useRouter()
const userStore = useUserStore()
const postsStore = usePostsStore()
const currentUserId = computed(() => userStore.currentUserId)

const previewOpen = ref(false)
const previewIndex = ref(0)
const showTopComments = ref(false)

const previewImages = computed(() => {
  return (props.post.images || []).map((url) => (typeof url === 'string' ? { url } : url))
})

const topComments = computed(() => {
  return postsStore.getTopComments(props.post.id, 5)
})

function openPreview(index) {
  previewIndex.value = index
  previewOpen.value = true
}

function toggleTopComments() {
  showTopComments.value = !showTopComments.value
}

function commentScore(c) {
  return (c.upvotes?.length || 0) - (c.downvotes?.length || 0)
}

function commentScoreSign(c) {
  const s = commentScore(c)
  return s > 0 ? '+' : s < 0 ? '−' : ''
}

function commentScoreAbs(c) {
  const s = commentScore(c)
  return Math.abs(s)
}

function getUserVote(c) {
  return postsStore.getUserCommentVote(props.post.id, c.id)
}

function handleVote(c, type) {
  postsStore.toggleCommentVote(props.post.id, c.id, type)
}

function goToUser() {
  if (props.post.author?.id) {
    router.push(`/user/${props.post.author.id}`)
  }
}

function goToDetail() {
  if (!props.showFull) {
    router.push(`/community/${props.post.id}`)
  }
}

function formatTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const now = new Date()
  const diff = now - date
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins} 分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} 小时前`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} 天前`
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.post-card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  cursor: pointer;
  transition: box-shadow 0.15s;
}

.post-card:hover {
  box-shadow: var(--shadow-md);
}

.post-card--full {
  cursor: default;
  margin-bottom: 0;
}

.post-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.post-user {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.post-user-meta {
  display: flex;
  flex-direction: column;
}

.post-username {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
}

.post-time {
  font-size: 13px;
  color: var(--color-text-tertiary);
}

.post-body {
  margin-bottom: 14px;
}

.post-content {
  font-size: 15px;
  line-height: 1.7;
  margin-bottom: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

.post-actions-bar {
  padding-top: 12px;
  border-top: 1px solid var(--color-border-light);
}

/* ===== 社区模式下的 Top5 评论区块 ===== */
.post-top-comments {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border-light);
}

.top-comments-header {
  margin-bottom: 10px;
}

.comment-inline {
  padding: 8px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.comment-inline:last-of-type {
  border-bottom: none;
}

.comment-inline-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}

.comment-inline-header strong {
  font-size: 13px;
}

.comment-inline-score {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.comment-inline-score.positive {
  color: #ff6b35;
}

.comment-inline-score.negative {
  color: var(--color-text-tertiary);
}

.comment-inline-text {
  font-size: 14px;
  line-height: 1.5;
  display: block;
  margin-bottom: 4px;
}

.comment-inline-votes {
  display: flex;
  gap: 4px;
}

.vote-btn-sm {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 11px;
  color: var(--color-text-tertiary);
  transition: all 0.15s;
  min-width: auto;
  min-height: auto;
}

.vote-btn-sm:hover {
  background: var(--color-hover);
  color: var(--color-text);
}

.vote-active-up {
  color: #ff6b35;
  background: rgba(255, 107, 53, 0.08);
}

.vote-active-down {
  color: #86868b;
  background: rgba(134, 134, 139, 0.08);
}

.view-all-comments {
  display: inline-block;
  margin-top: 10px;
  color: var(--color-accent);
  font-weight: 500;
  text-decoration: none;
}

.view-all-comments:hover {
  text-decoration: underline;
}

/* ===== 响应式 ===== */
@media (max-width: 767px) {
  .post-card {
    padding: 14px;
    margin-bottom: 12px;
    border-radius: var(--radius-sm);
  }
  .post-header {
    margin-bottom: 10px;
    gap: 8px;
  }
  .post-user {
    gap: 8px;
  }
  .post-username {
    font-size: 14px;
  }
  .post-time {
    font-size: 12px;
  }
  .post-content {
    font-size: 14px;
    margin-bottom: 10px;
  }
  .post-actions-bar {
    padding-top: 10px;
  }
  .post-top-comments {
    margin-top: 10px;
    padding-top: 10px;
  }
  .comment-inline-text {
    font-size: 13px;
  }
  .vote-btn-sm {
    padding: 3px 10px;
    font-size: 12px;
    min-height: 28px;
  }
}
</style>
