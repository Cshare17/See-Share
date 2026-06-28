<template>
  <div class="community">
    <div class="community-header">
      <h2>社区</h2>
      <p class="text-secondary text-small">探索摄影师们的精彩作品</p>
    </div>

    <div class="post-list">
      <PostCard v-for="post in posts" :key="post.id" :post="post" />
      <div v-if="posts.length === 0" class="empty-state">
        <p>还没有帖子</p>
        <span class="text-secondary">成为第一个分享作品的人吧</span>
      </div>
    </div>

    <!-- 右下角发帖按钮 -->
    <router-link to="/community/create" class="fab" title="发布新帖">
      <span>+</span>
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PostCard from '@/components/community/PostCard.vue'
import { usePostsStore } from '@/stores/posts'

const postsStore = usePostsStore()
const posts = computed(() => postsStore.communityPosts)
</script>

<style scoped>
.community-header {
  margin-bottom: 28px;
}

.community-header h2 {
  font-size: 28px;
  margin-bottom: 4px;
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-state p {
  font-size: 18px;
  font-weight: 600;
}

.fab {
  position: fixed;
  bottom: 32px;
  right: 32px;
  width: 56px;
  height: 56px;
  background: var(--color-accent);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 300;
  text-decoration: none;
  box-shadow: 0 4px 20px rgba(0, 113, 227, 0.35);
  z-index: 50;
  transition: transform 0.15s, box-shadow 0.15s;
}

.fab:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 24px rgba(0, 113, 227, 0.45);
}

@media (max-width: 767px) {
  .community-header {
    margin-bottom: 20px;
  }
  .community-header h2 {
    font-size: 22px;
  }
  .empty-state {
    padding: 40px 16px;
  }
  .empty-state p {
    font-size: 16px;
  }
  .fab {
    bottom: calc(64px + var(--safe-bottom, 0px) + 16px);
    right: 16px;
    width: 48px;
    height: 48px;
    font-size: 24px;
  }
}
</style>
