import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Community',
    component: () => import('@/views/Community.vue'),
  },
  {
    path: '/community',
    redirect: '/',
  },
  {
    path: '/community/create',
    name: 'CreatePost',
    component: () => import('@/views/CreatePost.vue'),
  },
  {
    path: '/community/:id',
    name: 'PostDetail',
    component: () => import('@/views/PostDetail.vue'),
  },
  {
    path: '/following',
    name: 'Following',
    component: () => import('@/views/Following.vue'),
  },
  {
    path: '/messages',
    name: 'Messages',
    component: () => import('@/views/Messages.vue'),
  },
  {
    path: '/messages/:userId',
    name: 'MessagesWithUser',
    component: () => import('@/views/Messages.vue'),
  },
  {
    path: '/exhibits',
    name: 'MyExhibits',
    component: () => import('@/views/MyExhibits.vue'),
  },
  {
    path: '/album',
    name: 'CloudAlbum',
    component: () => import('@/views/CloudAlbum.vue'),
  },
  {
    path: '/album/:id',
    name: 'AlbumDetail',
    component: () => import('@/views/AlbumDetail.vue'),
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/profile',
    name: 'MyProfile',
    component: () => import('@/views/MyProfile.vue'),
  },
  {
    path: '/user/:id',
    name: 'UserProfile',
    component: () => import('@/views/UserProfile.vue'),
  },
  {
    path: '/user/:id/followers',
    name: 'FollowersList',
    component: () => import('@/views/FollowList.vue'),
  },
  {
    path: '/user/:id/following',
    name: 'FollowingList',
    component: () => import('@/views/FollowList.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
