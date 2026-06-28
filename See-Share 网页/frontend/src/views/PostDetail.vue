<template>
  <div class="post-detail" v-if="post">
    <router-link to="/" class="pd-back">← 返回社区</router-link>

    <PostCard :post="post" :showFull="true" />

    <!-- 评论区 -->
    <div class="comment-section">
      <h3 class="comment-title">全部评论 ({{ post.comments?.length || 0 }})</h3>

      <!-- 空评论提示 -->
      <div v-if="!post.comments || post.comments.length === 0" class="text-secondary text-small" style="text-align:center; padding: 24px;">
        暂无评论，来发表第一条吧
      </div>

      <!-- 评论输入框（发评论） -->
      <div class="comment-input-row">
        <input
          v-model="newComment"
          type="text"
          placeholder="写下你的评论..."
          class="comment-input"
          @keydown.enter="submitComment"
        />
        <button class="btn-send" @click="submitComment" :disabled="!newComment.trim()">发送</button>
      </div>

      <!-- 评论列表 -->
      <div class="comment-items" v-if="post.comments && post.comments.length > 0">
        <div v-for="c in post.comments" :key="c.id" class="comment-item">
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
                <span class="vote-count">{{ c.upvotes?.length || 0 }}</span>
              </button>
              <button
                class="vote-btn"
                :class="{ 'vote-active-down': getUserVote(c) === 'down' }"
                @click="handleVote(c, 'down')"
                title="不赞同"
              >
                <span>▾</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="empty-state">
    <p>帖子不存在</p>
    <router-link to="/" class="text-small">返回社区</router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import Avatar from '@/components/common/Avatar.vue'
import PostCard from '@/components/community/PostCard.vue'
import { usePostsStore } from '@/stores/posts'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const postsStore = usePostsStore()
const userStore = useUserStore()

const newComment = ref('')

const post = computed(() => postsStore.getPostById(route.params.id))

onMounted(() => {
  if (route.params.id) {
    postsStore.incrementViews(route.params.id)
  }
})

function submitComment() {
  const text = newComment.value.trim()
  if (!text || !userStore.isLoggedIn) return
  postsStore.addComment(route.params.id, text)
  newComment.value = ''
}

function handleVote(comment, type) {
  postsStore.toggleCommentVote(route.params.id, comment.id, type)
}

function getUserVote(comment) {
  return postsStore.getUserCommentVote(route.params.id, comment.id)
}

function formatTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.pd-back {
  display: inline-block;
  font-size: 15px;
  color: var(--color-text-secondary);
  text-decoration: none;
  margin-bottom: 20px;
}

.pd-back:hover { color: var(--color-accent); }

.comment-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-light);
}

.comment-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

/* 评论输入框 */
.comment-input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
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

/* 评论列表 */
.comment-items {
  display: flex;
  flex-direction: column;
}

.comment-item {
  display: flex;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.comment-item:last-child { border-bottom: none; }

.comment-avatar { flex-shrink: 0; }

.comment-body { flex: 1; min-width: 0; }

.comment-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.comment-meta strong { font-size: 13px; }
.comment-time { color: var(--color-text-tertiary); }

.comment-text {
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
  margin-bottom: 4px;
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
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 11px;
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

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state p {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
}

@media (max-width: 767px) {
  .pd-back {
    font-size: 14px;
    margin-bottom: 14px;
  }
  .comment-section {
    margin-top: 24px;
    padding-top: 16px;
  }
  .comment-title {
    font-size: 15px;
    margin-bottom: 12px;
  }
  .comment-input {
    font-size: 16px;
    min-height: 44px;
  }
  .comment-text { font-size: 14px; }
  .vote-btn {
    padding: 3px 10px;
    font-size: 12px;
    min-height: 30px;
  }
  .empty-state {
    padding: 40px 16px;
  }
  .empty-state p {
    font-size: 16px;
  }
}
</style>
