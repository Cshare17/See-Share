<template>
  <div class="following">
    <div class="section-header">
      <h2>关注</h2>
      <p class="text-secondary text-small">你关注的博主动态</p>
    </div>

    <div v-if="posts.length === 0" class="empty-state">
      <p>还没有关注任何博主</p>
      <span class="text-secondary">去社区发现优秀的摄影师吧</span>
      <router-link to="/" class="btn-to-community">去社区逛逛</router-link>
    </div>

    <PostCard v-for="post in posts" :key="post.id" :post="post" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PostCard from '@/components/community/PostCard.vue'
import { usePostsStore } from '@/stores/posts'
import { useUserStore } from '@/stores/user'

const postsStore = usePostsStore()
const userStore = useUserStore()

const posts = computed(() => postsStore.getPostsByUserIds(userStore.followingIds))
</script>

<style scoped>
.section-header {
  margin-bottom: 28px;
}

.section-header h2 {
  font-size: 28px;
  margin-bottom: 4px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.empty-state p {
  font-size: 18px;
  font-weight: 600;
}

.btn-to-community {
  margin-top: 16px;
  padding: 10px 24px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
}

.btn-to-community:hover { background: var(--color-accent-hover); }

@media (max-width: 767px) {
  .section-header {
    margin-bottom: 20px;
  }
  .section-header h2 {
    font-size: 22px;
  }
  .empty-state {
    padding: 60px 16px;
    gap: 8px;
  }
  .empty-state p {
    font-size: 16px;
  }
  .btn-to-community {
    padding: 10px 20px;
    font-size: 14px;
    min-height: 44px;
  }
}
</style>
