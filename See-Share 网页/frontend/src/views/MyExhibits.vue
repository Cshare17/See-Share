<template>
  <div class="my-exhibits">
    <div class="section-header">
      <h2>我的展出</h2>
      <p class="text-secondary text-small">你发布的所有作品</p>
      <router-link to="/community/create" class="btn-create-post">+ 发布新帖</router-link>
    </div>

    <div v-if="myPosts.length === 0" class="empty-state">
      <p>还没有发布任何帖子</p>
      <span class="text-secondary">去社区分享你的第一个作品</span>
    </div>

    <!-- 时间线列表（类朋友圈） -->
    <div class="exhibit-timeline">
      <div v-for="post in myPosts" :key="post.id" class="exhibit-card">
        <div class="exhibit-header">
          <span class="exhibit-date">{{ formatDate(post.createdAt) }}</span>
        </div>

        <!-- 内容（复用 PostCard 的核心结构） -->
        <div class="exhibit-body" @click="goToPost(post.id)">
          <p class="exhibit-content" v-if="post.content">{{ post.content }}</p>
          <div class="exhibit-images" v-if="post.images?.length">
            <div class="exhibit-image-grid" :class="'grid-' + Math.min(post.images.length, 4)">
              <img
                v-for="(img, idx) in post.images.slice(0, 4)"
                :key="idx"
                :src="typeof img === 'string' ? img : img.url"
                loading="lazy"
                @click.stop="openImagePreview(post.images, idx)"
              />
            </div>
            <span v-if="post.images.length > 4" class="more-images text-xs text-secondary">
              +{{ post.images.length - 4 }} 张
            </span>
          </div>
        </div>

        <!-- 6 个数据维度 -->
        <div class="exhibit-stats">
          <div class="stat-item">
            <span class="stat-icon">👁</span>
            <span class="stat-value">{{ formatNum(post.views) }}</span>
            <span class="stat-label">浏览</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">❤️</span>
            <span class="stat-value">{{ post.likes?.length || 0 }}</span>
            <span class="stat-label">点赞</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">💬</span>
            <span class="stat-value">{{ post.comments?.length || 0 }}</span>
            <span class="stat-label">评论</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">⭐</span>
            <span class="stat-value">{{ post.favorites?.length || 0 }}</span>
            <span class="stat-label">收藏</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">↗️</span>
            <span class="stat-value">{{ post.forwards || 0 }}</span>
            <span class="stat-label">转发</span>
          </div>
        </div>

        <!-- 评论内容展开 -->
        <div class="exhibit-comments" v-if="post.comments?.length">
          <button
            class="toggle-comments text-small"
            @click="toggleComments(post.id)"
          >
            💬 查看全部 {{ post.comments.length }} 条评论
            <span :class="{ rotated: expandedComments[post.id] }">▼</span>
          </button>
          <div v-if="expandedComments[post.id]" class="comment-list-expanded">
            <div v-for="c in post.comments" :key="c.id" class="expanded-comment">
              <strong>{{ c.authorName }}</strong>: {{ c.text }}
              <span class="text-xs text-secondary">{{ formatDate(c.createdAt) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图片全屏预览 -->
    <ImagePreview v-model="previewOpen" :images="previewImages" :initialIndex="previewIndex" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useUserStore } from '@/stores/user'
import ImagePreview from '@/components/common/ImagePreview.vue'

const router = useRouter()
const userStore = useUserStore()
const postsStore = usePostsStore()

const expandedComments = ref({})

const myPosts = computed(() => {
  if (!userStore.currentUserId) return []
  return postsStore.getPostsByUserId(userStore.currentUserId)
})

function goToPost(id) {
  router.push(`/community/${id}`)
}

function toggleComments(postId) {
  expandedComments.value[postId] = !expandedComments.value[postId]
}

function formatNum(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return String(n)
}

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('zh-CN') + ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

// === 图片预览 ===
const previewOpen = ref(false)
const previewIndex = ref(0)
const previewImages = ref([])
function openImagePreview(images, idx) {
  previewImages.value = images.map((img) => (typeof img === 'string' ? { url: img } : img))
  previewIndex.value = idx
  previewOpen.value = true
}
</script>

<style scoped>
.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 28px;
  flex-wrap: wrap;
  gap: 8px;
}

.section-header h2 { font-size: 28px; }

.btn-create-post {
  padding: 8px 20px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.btn-create-post:hover { background: var(--color-accent-hover); }

.empty-state {
  text-align: center;
  padding: 80px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-state p { font-size: 18px; font-weight: 600; }

.exhibit-timeline {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.exhibit-card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
}

.exhibit-header {
  margin-bottom: 14px;
}

.exhibit-date {
  font-size: 13px;
  color: var(--color-text-tertiary);
  font-weight: 500;
}

.exhibit-body {
  cursor: pointer;
  margin-bottom: 16px;
}

.exhibit-content {
  font-size: 15px;
  line-height: 1.7;
  margin-bottom: 12px;
  white-space: pre-wrap;
}

.exhibit-image-grid {
  display: grid;
  gap: 4px;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.exhibit-image-grid.grid-1 { grid-template-columns: 1fr; max-height: 300px; }
.exhibit-image-grid.grid-2 { grid-template-columns: 1fr 1fr; }
.exhibit-image-grid.grid-3 { grid-template-columns: 1fr 1fr; }
.exhibit-image-grid.grid-4 { grid-template-columns: 1fr 1fr; }

.exhibit-image-grid img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  aspect-ratio: 4 / 3;
  cursor: pointer;
  transition: transform 0.2s;
}

.exhibit-image-grid img:hover {
  transform: scale(1.04);
}

.more-images {
  display: inline-block;
  margin-top: 6px;
}

/* 数据统计条 */
.exhibit-stats {
  display: flex;
  gap: 8px;
  padding: 14px 0;
  border-top: 1px solid var(--color-border-light);
  border-bottom: 1px solid var(--color-border-light);
  margin-bottom: 12px;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-icon { font-size: 18px; }
.stat-value { font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums; }
.stat-label { font-size: 11px; color: var(--color-text-tertiary); }

/* 展开评论 */
.toggle-comments {
  padding: 4px 0;
  color: var(--color-accent);
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.toggle-comments span {
  display: inline-block;
  transition: transform 0.2s;
  font-size: 10px;
}

.toggle-comments span.rotated { transform: rotate(180deg); }

.comment-list-expanded {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border-light);
}

.expanded-comment {
  font-size: 14px;
  padding: 6px 0;
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.expanded-comment strong { font-size: 13px; }

@media (max-width: 767px) {
  .section-header {
    margin-bottom: 20px;
  }
  .section-header h2 {
    font-size: 22px;
  }
  .btn-create-post {
    padding: 8px 16px;
    font-size: 13px;
    min-height: 44px;
  }
  .empty-state {
    padding: 60px 16px;
  }
  .empty-state p {
    font-size: 16px;
  }
  .exhibit-timeline {
    gap: 16px;
  }
  .exhibit-card {
    padding: 16px;
  }
  .exhibit-content {
    font-size: 14px;
  }
  .exhibit-stats {
    gap: 4px;
    padding: 10px 0;
  }
  .stat-icon { font-size: 16px; }
  .stat-value { font-size: 14px; }
  .stat-label { font-size: 10px; }
  .expanded-comment {
    font-size: 13px;
    gap: 4px;
  }
  .expanded-comment strong { font-size: 12px; }
  .toggle-comments {
    font-size: 13px;
  }
}
</style>
