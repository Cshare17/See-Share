<template>
  <div class="comment-list">
    <!-- 评论列表 -->
    <div v-for="c in comments" :key="c.id" class="comment-item">
      <div class="comment-avatar">
        <Avatar :src="c.authorAvatar" :name="c.authorName" :size="32" />
      </div>
      <div class="comment-body">
        <div class="comment-meta">
          <strong>{{ c.authorName }}</strong>
          <span class="comment-time text-xs text-secondary">{{ formatTime(c.createdAt) }}</span>
        </div>
        <p class="comment-text">{{ c.text }}</p>

        <!-- 点赞/点踩 -->
        <div class="comment-votes">
          <button
            class="vote-btn"
            :class="{ 'vote-active-up': getUserVote(c) === 'up' }"
            @click="handleVote(c, 'up')"
            title="赞同"
          >
            <span>▴</span>
            <span class="vote-count">{{ votesDisplay(c, 'up') }}</span>
          </button>
          <button
            class="vote-btn"
            :class="{ 'vote-active-down': getUserVote(c) === 'down' }"
            @click="handleVote(c, 'down')"
            title="不赞同"
          >
            <span>▾</span>
            <span class="vote-count">{{ votesDisplay(c, 'down') }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="comments.length === 0" class="text-secondary text-small" style="text-align:center; padding: 20px;">
      暂无评论，来发表第一条吧
    </div>

    <!-- 发表评论 -->
    <div class="comment-input-row" v-if="showInput">
      <input
        v-model="newComment"
        type="text"
        placeholder="写下你的评论..."
        class="comment-input"
        @keydown.enter="submit"
      />
      <button class="btn-send" @click="submit" :disabled="!newComment.trim()">发送</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { usePostsStore } from '@/stores/posts'
import Avatar from '@/components/common/Avatar.vue'

const props = defineProps({
  comments: { type: Array, default: () => [] },
  postId: { type: String, default: '' },
  showInput: { type: Boolean, default: true },
})
const emit = defineEmits(['addComment'])

const userStore = useUserStore()
const postsStore = usePostsStore()
const newComment = ref('')

function submit() {
  const text = newComment.value.trim()
  if (!text) return
  emit('addComment', text)
  newComment.value = ''
}

function handleVote(comment, type) {
  postsStore.toggleCommentVote(props.postId, comment.id, type)
}

function getUserVote(comment) {
  return postsStore.getUserCommentVote(props.postId, comment.id)
}

function votesDisplay(comment, type) {
  if (type === 'up') {
    return comment.upvotes?.length || 0
  }
  return comment.downvotes?.length || 0
}

function formatTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.comment-item {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.comment-avatar {
  flex-shrink: 0;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.comment-meta strong {
  font-size: 13px;
}

.comment-time {
  color: var(--color-text-tertiary);
}

.comment-text {
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
  margin-bottom: 6px;
}

/* 点赞/点踩 */
.comment-votes {
  display: flex;
  gap: 2px;
}

.vote-btn {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px 8px;
  border-radius: var(--radius-full);
  font-size: 12px;
  color: var(--color-text-tertiary);
  transition: all 0.15s;
  min-width: auto;
  min-height: auto;
}

.vote-btn:hover {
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

.vote-count {
  font-variant-numeric: tabular-nums;
  min-width: 8px;
  text-align: center;
}

.comment-input-row {
  display: flex;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border-light);
}

.comment-input {
  flex: 1;
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  font-size: 14px;
  background: var(--color-bg);
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s;
}

.comment-input:focus { border-color: var(--color-accent); }
.comment-input::placeholder { color: var(--color-text-tertiary); }

.btn-send {
  padding: 10px 20px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  transition: background 0.15s;
}

.btn-send:hover { background: var(--color-accent-hover); }
.btn-send:disabled { opacity: 0.5; cursor: not-allowed; }

@media (max-width: 767px) {
  .comment-item {
    gap: 8px;
    margin-bottom: 12px;
  }
  .comment-text {
    font-size: 14px;
  }
  .comment-input {
    font-size: 16px;
    min-height: 44px;
  }
  .vote-btn {
    padding: 4px 10px;
    font-size: 13px;
  }
}
</style>
