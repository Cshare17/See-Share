<template>
  <button
    class="follow-btn"
    :class="{ following: isFollowing, 'follow-btn--small': small }"
    @click.stop="handleToggle"
  >
    {{ isFollowing ? '取消关注' : '关注' }}
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'

const props = defineProps({
  userId: { type: String, required: true },
  small: { type: Boolean, default: false },
})

const userStore = useUserStore()
const isFollowing = computed(() => userStore.isFollowing(props.userId))

function handleToggle() {
  userStore.toggleFollow(props.userId)
}
</script>

<style scoped>
.follow-btn {
  padding: 6px 16px;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  background: var(--color-accent);
  color: #fff;
  transition: all 0.15s;
  white-space: nowrap;
}

.follow-btn:hover {
  background: var(--color-accent-hover);
}

.follow-btn.following {
  background: var(--color-hover);
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
}

.follow-btn.following:hover {
  background: rgba(255, 59, 48, 0.08);
  color: var(--color-danger);
  border-color: var(--color-danger);
}

.follow-btn--small {
  padding: 4px 12px;
  font-size: 13px;
}

@media (max-width: 767px) {
  .follow-btn {
    padding: 8px 16px;
    font-size: 13px;
    min-height: 44px;
  }
  .follow-btn--small {
    padding: 6px 12px;
    font-size: 12px;
  }
}
</style>
