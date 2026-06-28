<template>
  <div class="follow-list">
    <router-link :to="'/user/' + userId" class="fl-back">← 返回</router-link>
    <h2>{{ isFollowers ? '粉丝' : '关注' }} ({{ list.length }})</h2>

    <div class="fl-items" v-if="list.length > 0">
      <div v-for="u in list" :key="u.id" class="fl-item">
        <router-link :to="'/user/' + u.id" class="fl-user-link">
          <Avatar :src="u.avatar" :size="44" />
          <div class="fl-user-meta">
            <strong>{{ userStore.displayName(u) }}</strong>
            <span class="text-xs text-secondary" v-if="u.tags?.length">{{ u.tags.slice(0, 3).join(' · ') }}</span>
          </div>
        </router-link>
        <FollowButton
          v-if="u.id !== userStore.currentUserId"
          :userId="u.id"
          small
        />
      </div>
    </div>
    <div v-else class="empty-state">
      <p>{{ isFollowers ? '暂无粉丝' : '暂未关注任何人' }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import Avatar from '@/components/common/Avatar.vue'
import FollowButton from '@/components/community/FollowButton.vue'

const route = useRoute()
const userStore = useUserStore()

const userId = computed(() => route.params.id)
const isFollowers = computed(() => route.name === 'FollowersList')

const list = computed(() => {
  const id = userId.value
  if (isFollowers.value) {
    return userStore.getFollowersOf(id)
  } else {
    return userStore.getFollowingOf(id)
  }
})
</script>

<style scoped>
.fl-back {
  display: inline-block;
  font-size: 15px;
  color: var(--color-text-secondary);
  text-decoration: none;
  margin-bottom: 20px;
}

.fl-back:hover { color: var(--color-accent); }

h2 { font-size: 24px; margin-bottom: 24px; }

.fl-items { display: flex; flex-direction: column; gap: 4px; }

.fl-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.fl-user-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: var(--color-text);
  flex: 1;
}

.fl-user-meta { display: flex; flex-direction: column; gap: 2px; }
.fl-user-meta strong { font-size: 15px; }

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state p { font-size: 16px; font-weight: 600; color: var(--color-text-secondary); }

@media (max-width: 767px) {
  .fl-back { font-size: 14px; margin-bottom: 14px; }
  h2 { font-size: 20px; margin-bottom: 16px; }
  .fl-item { padding: 10px 0; }
  .fl-user-meta strong { font-size: 14px; }
}
</style>
