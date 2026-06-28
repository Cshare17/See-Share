<template>
  <div class="user-profile" v-if="profileUser">
    <!-- 主页背景 —— 压在墙上的头像/昵称/标签/操作 -->
    <div
      class="profile-cover"
      :style="{ backgroundImage: coverUrl ? 'url(' + coverUrl + ')' : 'none' }"
      @click="previewCover"
    >
      <div class="cover-gradient"></div>

      <!-- 头像 + 昵称 + 标签 + 按钮 —— 全部压在展示墙上 -->
      <div class="cover-hero">
        <div class="hero-avatar-wrapper" @click="previewSingle(profileUser.avatar)" v-if="profileUser.avatar">
          <img :src="profileUser.avatar" class="hero-avatar-img" />
        </div>
        <div class="hero-avatar-wrapper" v-else>
          <span class="hero-avatar-placeholder">{{ avatarInitial }}</span>
        </div>
        <h2 class="hero-nickname">{{ userStore.displayName(profileUser) }}</h2>
        <div class="hero-tags" v-if="profileUser.tags?.length">
          <span v-for="t in profileUser.tags" :key="t" class="hero-tag-chip">{{ t }}</span>
        </div>
        <div class="hero-actions" v-if="profileUser.id !== userStore.currentUserId">
          <FollowButton v-if="!isBlocked" :userId="profileUser.id" />
          <button
            class="btn-block"
            :class="{ blocked: isBlocked }"
            @click="handleBlock"
          >
            {{ isBlocked ? '取消拉黑' : '加入黑名单' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 关注 / 粉丝 -->
    <div class="profile-stats">
      <div class="stat-item clickable" @click="goToFollowersList">
        <span class="stat-num">{{ followerCount }}</span>
        <span class="stat-label">粉丝</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item clickable" @click="goToFollowingList">
        <span class="stat-num">{{ followingCount }}</span>
        <span class="stat-label">关注</span>
      </div>
    </div>

    <!-- 如果是黑名单用户则不展示其内容 -->
    <div v-if="isBlocked" class="blocked-notice">
      <p>你已将 {{ userStore.displayName(profileUser) }} 加入黑名单</p>
      <span class="text-small text-secondary">不再接收该用户的动态推送</span>
    </div>

    <template v-else>
      <!-- 用户公开帖子 -->
      <div class="profile-section">
        <h3>作品 ({{ userPosts.length }})</h3>
        <PostCard v-for="post in userPosts" :key="post.id" :post="post" />
        <p v-if="userPosts.length === 0" class="text-secondary text-small">暂无作品</p>
      </div>

      <!-- 用户公开相册 -->
      <div class="profile-section">
        <h3>公开相册 ({{ publicAlbums.length }})</h3>
        <div class="album-grid-sm" v-if="publicAlbums.length > 0">
          <AlbumFolder
            v-for="album in publicAlbums"
            :key="album.id"
            :album="album"
            :coverImage="getAlbumCover(album.id)"
            @click="goToAlbum(album.id)"
          />
        </div>
        <p v-else class="text-secondary text-small">暂无公开相册</p>
      </div>
    </template>

    <!-- 图片全屏预览 -->
    <ImagePreview v-model="previewOpen" :images="previewImages" :initialIndex="0" />
  </div>
  <div v-else class="empty-state">
    <p>用户不存在</p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePostsStore } from '@/stores/posts'
import { useAlbumsStore } from '@/stores/albums'
import FollowButton from '@/components/community/FollowButton.vue'
import PostCard from '@/components/community/PostCard.vue'
import AlbumFolder from '@/components/album/AlbumFolder.vue'
import ImagePreview from '@/components/common/ImagePreview.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const postsStore = usePostsStore()
const albumsStore = useAlbumsStore()

const profileUser = computed(() => userStore.getUserById(route.params.id))

const isBlocked = computed(() => userStore.isBlocked(profileUser.value?.id))

const avatarInitial = computed(() => {
  const name = userStore.displayName(profileUser.value)
  return name ? name.charAt(0).toUpperCase() : '?'
})

// 主页背景
const coverUrl = computed(() => {
  const u = profileUser.value
  if (!u) return ''
  if (u.coverImage) return u.coverImage
  const userPosts = postsStore.getPostsByUserId(u.id)
  for (const p of userPosts) {
    if (p.images?.length > 0) {
      const img = p.images[0]
      return typeof img === 'string' ? img : img.url || ''
    }
  }
  return ''
})

const followerCount = computed(() => {
  const pid = profileUser.value?.id
  if (!pid) return 0
  return userStore.getFollowerCount(pid)
})

const followingCount = computed(() => {
  const pid = profileUser.value?.id
  if (!pid) return 0
  return userStore.getFollowingCount(pid)
})

const userPosts = computed(() => {
  if (!profileUser.value) return []
  return postsStore.getPostsByUserId(profileUser.value.id)
})

const publicAlbums = computed(() => {
  if (!profileUser.value) return []
  return albumsStore.getPublicAlbumsByUser(profileUser.value.id)
})

function getAlbumCover(albumId) {
  const photos = albumsStore.getPhotosByAlbum(albumId)
  return photos.length > 0 ? photos[0].url : ''
}

function goToAlbum(id) { router.push(`/album/${id}`) }
function goToFollowersList() { router.push(`/user/${profileUser.value.id}/followers`) }
function goToFollowingList() { router.push(`/user/${profileUser.value.id}/following`) }

function handleBlock() {
  if (!profileUser.value) return
  userStore.toggleBlock(profileUser.value.id)
}

// === 头像/背景图预览 ===
const previewOpen = ref(false)
const previewImages = ref([])
function previewSingle(url) {
  if (!url) return
  previewImages.value = [{ url }]
  previewOpen.value = true
}
function previewCover() {
  if (coverUrl.value) previewSingle(coverUrl.value)
}
</script>

<style scoped>
/* ===== 主页背景墙（含头像/昵称/操作） ===== */
.profile-cover {
  position: relative;
  width: 100%;
  min-height: 240px;
  background-color: cyan;
  background-size: cover;
  background-position: center;
  margin: -16px 0 0 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 20px;
  overflow: hidden;
}

.cover-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 30%,
    rgba(0, 0, 0, 0.05) 50%,
    rgba(0, 0, 0, 0.45) 100%
  );
  pointer-events: none;
}

/* 头像 + 昵称 + 标签 + 按钮 —— 全部压在展示墙上 */
.cover-hero {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.hero-avatar-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  background: var(--color-hover);
  cursor: pointer;
}

.hero-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.hero-avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 32px;
  font-weight: 700;
  color: var(--color-text-secondary);
}

.hero-nickname {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.hero-tag-chip {
  padding: 3px 12px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

/* 黑名单按钮 (浅色底上需要深色) */
.btn-block {
  padding: 5px 14px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 500;
  min-height: auto;
  min-width: auto;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(4px);
}

.btn-block:hover { background: rgba(255, 59, 48, 0.3); }
.btn-block.blocked { border-color: rgba(255, 255, 255, 0.3); color: rgba(255, 255, 255, 0.6); }

/* ===== 关注/粉丝 ===== */
.profile-stats {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.stat-item.clickable { cursor: pointer; padding: 8px; border-radius: var(--radius-md); }
.stat-item.clickable:hover { background: var(--color-hover); }

.stat-num { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
.stat-label { font-size: 13px; color: var(--color-text-secondary); }
.stat-divider { width: 1px; height: 36px; background: var(--color-border); }

/* ===== 黑名单 ===== */
.blocked-notice {
  text-align: center;
  padding: 32px 20px;
}
.blocked-notice p { font-size: 16px; font-weight: 600; margin-bottom: 6px; }

/* ===== 内容区 ===== */
.profile-section { margin: 28px 0; }
.profile-section h3 {
  font-size: 18px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border-light);
}

.album-grid-sm {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.empty-state { text-align: center; padding: 80px 20px; }
.empty-state p { font-size: 18px; font-weight: 600; }

@media (max-width: 767px) {
  .profile-cover { min-height: 200px; padding-bottom: 16px; }
  .hero-avatar-wrapper { width: 68px; height: 68px; }
  .hero-nickname { font-size: 20px; }
  .stat-num { font-size: 20px; }
  .profile-section { margin: 22px 0; }
  .profile-section h3 { font-size: 16px; }
  .album-grid-sm { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
}
</style>
