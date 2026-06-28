<template>
  <div class="post-actions">
    <button
      class="action-btn"
      :class="{ active: isLiked }"
      @click="handleLike"
    >
      <span class="action-icon">{{ isLiked ? '❤️' : '🤍' }}</span>
      <span class="action-count">{{ likes?.length || 0 }}</span>
    </button>

    <button class="action-btn" @click="$emit('comment')">
      <span class="action-icon">💬</span>
      <span class="action-count">{{ comments?.length || 0 }}</span>
    </button>

    <button
      class="action-btn"
      :class="{ active: isFavorited }"
      @click="handleFavorite"
    >
      <span class="action-icon">{{ isFavorited ? '⭐' : '☆' }}</span>
      <span class="action-count">{{ favorites?.length || 0 }}</span>
    </button>

    <button class="action-btn" @click="handleForward">
      <span class="action-icon">↗️</span>
      <span class="action-count">{{ forwards || 0 }}</span>
    </button>

    <span class="action-views text-xs text-secondary" v-if="views">
      👁 {{ formatViews(views) }}
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useUserStore } from '@/stores/user'
import { useMessagesStore } from '@/stores/messages'

const props = defineProps({
  postId: { type: String, required: true },
  likes: { type: Array, default: () => [] },
  comments: { type: Array, default: () => [] },
  forwards: { type: Number, default: 0 },
  favorites: { type: Array, default: () => [] },
  views: { type: Number, default: 0 },
})

const emit = defineEmits(['comment'])
const router = useRouter()
const postsStore = usePostsStore()
const userStore = useUserStore()
const messagesStore = useMessagesStore()

const isLiked = computed(() => postsStore.isLiked(props.postId))
const isFavorited = computed(() => postsStore.isFavorited(props.postId))

function handleLike() {
  postsStore.toggleLike(props.postId)
  if (!isLiked.value) {
    const post = postsStore.getPostById(props.postId)
    if (post) {
      messagesStore.addNotification({
        type: 'like',
        fromUserId: userStore.currentUserId,
        postId: props.postId,
        text: '赞了你的帖子',
      })
    }
  }
}

function handleFavorite() {
  postsStore.toggleFavorite(props.postId)
}

function handleForward() {
  postsStore.forwardPost(props.postId)
  const post = postsStore.getPostById(props.postId)
  if (post) {
    messagesStore.addNotification({
      type: 'forward',
      fromUserId: postsStore.useUserStore?.().currentUserId,
      postId: props.postId,
      text: '转发了你的帖子',
    })
  }
}

function formatViews(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}
</script>

<style scoped>
.post-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: var(--radius-full);
  font-size: 14px;
  color: var(--color-text-secondary);
  transition: all 0.15s;
}

.action-btn:hover {
  background: var(--color-hover);
  color: var(--color-text);
}

.action-btn.active {
  color: var(--color-danger);
}

.action-icon {
  font-size: 16px;
}

.action-count {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.action-views {
  margin-left: auto;
}

@media (max-width: 767px) {
  .post-actions {
    gap: 2px;
    flex-wrap: wrap;
  }
  .action-btn {
    padding: 8px 10px;
    font-size: 13px;
    min-width: 44px;
    min-height: 44px;
  }
  .action-icon {
    font-size: 15px;
  }
  .action-count {
    font-size: 12px;
  }
  .action-views {
    margin-left: 0;
    width: 100%;
    text-align: right;
    margin-top: 2px;
    font-size: 11px;
  }
}
</style>
