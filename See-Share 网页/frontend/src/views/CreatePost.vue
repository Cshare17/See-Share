<template>
  <div class="create-post">
    <header class="cp-header">
      <router-link to="/" class="cp-back">← 返回</router-link>
      <h2>发布新帖</h2>
      <div style="width: 48px"></div>
    </header>

    <div class="cp-form">
      <!-- 文字描述 -->
      <div class="field">
        <textarea
          v-model="content"
          placeholder="分享你的摄影故事..."
          class="cp-textarea"
          rows="6"
          maxlength="2000"
        ></textarea>
        <div class="field-footer">
          <span class="text-xs text-secondary">{{ content.length }} / 2000</span>
        </div>
      </div>

      <!-- 图片区域 — 使用拖拽上传组件 -->
      <div class="field">
        <label class="field-label">图片（{{ images.length }} / 16）</label>
        <ImageUploader v-model="images" :maxCount="16" />
      </div>

      <!-- 提交 -->
      <div class="cp-actions">
        <button class="btn-publish" @click="publish" :disabled="!canPublish">
          发布
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import ImageUploader from '@/components/common/ImageUploader.vue'

const router = useRouter()
const postsStore = usePostsStore()

const content = ref('')
const images = ref([])

const canPublish = computed(() => content.value.trim() || images.value.length > 0)

function publish() {
  if (!canPublish.value) return
  postsStore.createPost({
    content: content.value.trim(),
    images: [...images.value],
  })
  router.push('/')
}
</script>

<style scoped>
.create-post {
  max-width: 640px;
  margin: 0 auto;
}

.cp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.cp-back {
  width: 48px;
  font-size: 15px;
  color: var(--color-text-secondary);
  text-decoration: none;
}

.cp-back:hover { color: var(--color-accent); }

.cp-header h2 {
  font-size: 20px;
}

.cp-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.field-footer {
  text-align: right;
}

.cp-textarea {
  padding: 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 16px;
  line-height: 1.7;
  resize: vertical;
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s;
  min-height: 140px;
}

.cp-textarea:focus { border-color: var(--color-accent); }
.cp-textarea::placeholder { color: var(--color-text-tertiary); }

.cp-actions {
  display: flex;
  justify-content: flex-end;
}

.btn-publish {
  padding: 10px 32px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-md);
  font-size: 16px;
  font-weight: 600;
  transition: background 0.15s;
}

.btn-publish:hover { background: var(--color-accent-hover); }
.btn-publish:disabled { opacity: 0.5; cursor: not-allowed; }

@media (max-width: 767px) {
  .create-post {
    max-width: 100%;
    padding: 0 4px;
  }
  .cp-header {
    margin-bottom: 16px;
  }
  .cp-header h2 {
    font-size: 18px;
  }
  .cp-back {
    font-size: 14px;
    width: 44px;
  }
  .cp-form {
    gap: 18px;
  }
  .field-label {
    font-size: 13px;
  }
  .cp-textarea {
    padding: 14px;
    font-size: 16px;
    min-height: 120px;
  }
  .btn-publish {
    width: 100%;
    padding: 12px;
    font-size: 16px;
    min-height: 44px;
  }
}
</style>
