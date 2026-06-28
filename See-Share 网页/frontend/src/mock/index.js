import { useUserStore } from '@/stores/user'
import { usePostsStore } from '@/stores/posts'

export function initMockData() {
  // 只在数据为空时注入
  if (localStorage.getItem('ss_users')) return

  const users = [
    { id: 'u_mock_1', username: 'david_photo', password: '123456', nickname: '摄影师大卫', email: 'david@photo.com', avatar: 'https://picsum.photos/seed/david/200', phone: '13800001111', birthday: '1995-03-15', tags: ['风光', '人像', '胶片'], usernameApproved: true, avatarApproved: true, createdAt: '2026-01-15T08:00:00Z' },
    { id: 'u_mock_2', username: 'yue_travel', password: '123456', nickname: '旅行者小月', email: 'yue@travel.com', avatar: 'https://picsum.photos/seed/yue/200', phone: '', birthday: '1998-07-22', tags: ['旅行', '街拍', '美食'], usernameApproved: true, avatarApproved: true, createdAt: '2026-02-20T10:00:00Z' },
    { id: 'u_mock_3', username: 'light_hunter', password: '123456', nickname: '光影猎人', email: 'hunter@light.com', avatar: 'https://picsum.photos/seed/hunter/200', phone: '13900002222', birthday: '', tags: ['黑白', '建筑', '极简'], usernameApproved: true, avatarApproved: true, createdAt: '2026-03-10T12:00:00Z' },
  ]

  const posts = [
    {
      id: 'p_mock_1', content: '清晨的第一缕阳光穿过城市高楼，这一刻值得被记录。 #城市摄影 #黄金时刻',
      images: ['https://picsum.photos/seed/city1/800/600', 'https://picsum.photos/seed/city2/800/600', 'https://picsum.photos/seed/city3/800/600'],
      authorId: 'u_mock_1', author: { id: 'u_mock_1', username: 'david_photo', nickname: '摄影师大卫', avatar: 'https://picsum.photos/seed/david/200' },
      likes: ['u_mock_2', 'u_mock_3'], favorites: ['u_mock_2', 'u_mock_3'],
      comments: [
        { id: 'c_mock_1', text: '太美了！这是在哪个城市拍的？', authorId: 'u_mock_2', authorName: '旅行者小月', authorAvatar: 'https://picsum.photos/seed/yue/200', upvotes: ['u_mock_1', 'u_mock_3'], downvotes: [], createdAt: '2026-06-20T09:30:00Z' },
        { id: 'c_mock_2', text: '光影处理得真棒！', authorId: 'u_mock_3', authorName: '光影猎人', authorAvatar: 'https://picsum.photos/seed/hunter/200', upvotes: ['u_mock_1'], downvotes: [], createdAt: '2026-06-20T10:00:00Z' },
      ],
      forwards: 3, views: 1280, createdAt: '2026-06-20T08:00:00Z',
    },
    {
      id: 'p_mock_2', content: '在京都的巷弄里，每一扇木门背后都藏着一个故事。用徕卡拍摄的黑白胶片，感觉时光都慢了下来。🏯',
      images: ['https://picsum.photos/seed/japan1/800/600', 'https://picsum.photos/seed/japan2/800/600'],
      authorId: 'u_mock_2', author: { id: 'u_mock_2', username: 'yue_travel', nickname: '旅行者小月', avatar: 'https://picsum.photos/seed/yue/200' },
      likes: ['u_mock_1'], favorites: ['u_mock_1'],
      comments: [
        { id: 'c_mock_3', text: '徕卡的黑白真的太有质感了！用什么型号拍的？', authorId: 'u_mock_1', authorName: '摄影师大卫', authorAvatar: 'https://picsum.photos/seed/david/200', upvotes: ['u_mock_2'], downvotes: [], createdAt: '2026-06-22T14:00:00Z' },
      ],
      forwards: 5, views: 2560, createdAt: '2026-06-22T13:00:00Z',
    },
    {
      id: 'p_mock_3', content: '极简主义建筑摄影系列 - 第一期。线条、几何、光影。少即是多。#建筑摄影 #极简主义',
      images: ['https://picsum.photos/seed/arch1/800/600', 'https://picsum.photos/seed/arch2/800/600', 'https://picsum.photos/seed/arch3/800/600', 'https://picsum.photos/seed/arch4/800/600'],
      authorId: 'u_mock_3', author: { id: 'u_mock_3', username: 'light_hunter', nickname: '光影猎人', avatar: 'https://picsum.photos/seed/hunter/200' },
      likes: ['u_mock_2'], favorites: ['u_mock_2'],
      forwards: 8, views: 4320, createdAt: '2026-06-25T16:00:00Z',
    },
  ]

  // 写入 localStorage
  localStorage.setItem('ss_users', JSON.stringify(users))
  localStorage.setItem('ss_posts', JSON.stringify(posts))
  localStorage.setItem('ss_allFollowMap', JSON.stringify({ u_mock_1: ['u_mock_2', 'u_mock_3'], u_mock_2: ['u_mock_1'], u_mock_3: ['u_mock_2'] }))

  // 同步到 Pinia 内存
  const userStore = useUserStore()
  users.forEach(u => userStore.users.push(u))
  userStore.allFollowMap = { u_mock_1: ['u_mock_2', 'u_mock_3'], u_mock_2: ['u_mock_1'], u_mock_3: ['u_mock_2'] }
  userStore.followingIds = ['u_mock_2', 'u_mock_3']
  userStore.saveUsers()
  userStore.saveFollowing()

  const postsStore = usePostsStore()
  posts.forEach(p => postsStore.posts.push(p))
  postsStore.savePosts()
}
