<template>
  <div
    class="image-dropzone"
    :class="{ 'dropzone-active': isDragging }"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <div class="dropzone-content">
      <!-- 拖拽提示 -->
      <div v-if="isDragging" class="drop-hint">
        <span class="drop-icon">📥</span>
        <p>松开即可添加图片</p>
      </div>

      <!-- 正常模式 -->
      <template v-else>
        <!-- 图片预览网格 -->
        <div v-if="modelValue.length > 0" class="image-upload-grid">
          <div
            v-for="(img, idx) in modelValue"
            :key="idx"
            class="image-preview-item"
          >
            <img :src="img" alt="" />
            <button class="remove-img" @click.stop="removeImage(idx)">✕</button>
          </div>
          <div
            v-if="modelValue.length < maxCount"
            class="add-image-btn"
            @click="openFilePicker"
          >
            <span class="add-icon">+</span>
            <span class="add-text">添加图片</span>
          </div>
        </div>

        <!-- 无图片时的拖拽区域 -->
        <div v-else class="empty-dropzone" @click="openFilePicker">
          <span class="empty-icon">🖼</span>
          <p class="empty-main-text">点击选择图片或拖拽到此处</p>
          <p class="empty-sub-text">支持 JPG、PNG、WebP，最多 {{ maxCount }} 张</p>
        </div>
      </template>
    </div>

    <!-- 隐藏的文件选择器 -->
    <input
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      :multiple="maxCount > 1"
      class="file-input"
      @change="handleFileSelect"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  maxCount: {
    type: Number,
    default: 16,
  },
})

const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const isDragging = ref(false)
let dragCounter = 0

function openFilePicker() {
  fileInput.value?.click()
}

function handleFileSelect(event) {
  const files = Array.from(event.target.files)
  processFiles(files)
  event.target.value = '' // 允许重复选择同一文件
}

function processFiles(files) {
  const remaining = props.maxCount - props.modelValue.length
  if (remaining <= 0) return

  const filesToProcess = files.slice(0, remaining)

  filesToProcess.forEach((file) => {
    if (!file.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const newImages = [...props.modelValue, e.target.result]
      emit('update:modelValue', newImages)
    }
    reader.readAsDataURL(file)
  })
}

function removeImage(idx) {
  const newImages = props.modelValue.filter((_, i) => i !== idx)
  emit('update:modelValue', newImages)
}

// 拖拽事件
function onDragEnter() {
  dragCounter++
  isDragging.value = true
}

function onDragOver() {
  isDragging.value = true
}

function onDragLeave() {
  dragCounter--
  if (dragCounter <= 0) {
    dragCounter = 0
    isDragging.value = false
  }
}

function onDrop(event) {
  dragCounter = 0
  isDragging.value = false
  const files = Array.from(event.dataTransfer.files)
  if (files.length > 0) {
    processFiles(files)
  }
}
</script>

<style scoped>
.image-dropzone {
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-md);
  padding: 16px;
  transition: all 0.2s;
  background: var(--color-surface);
  min-height: 120px;
}

.image-dropzone.dropzone-active {
  border-color: var(--color-accent);
  background: rgba(0, 113, 227, 0.04);
  box-shadow: 0 0 0 4px rgba(0, 113, 227, 0.08);
}

.dropzone-content {
  width: 100%;
}

.drop-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
  color: var(--color-accent);
}

.drop-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.drop-hint p {
  font-size: 16px;
  font-weight: 600;
}

/* 图片预览网格 */
.image-upload-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.image-preview-item {
  aspect-ratio: 1;
  position: relative;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--color-hover);
}

.image-preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-img {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
  min-width: 24px;
  min-height: 24px;
}

.remove-img:hover {
  background: rgba(0, 0, 0, 0.8);
}

.add-image-btn {
  aspect-ratio: 1;
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  color: var(--color-text-tertiary);
  transition: all 0.15s;
  min-height: 44px;
}

.add-image-btn:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
  background: rgba(0, 113, 227, 0.03);
}

.add-icon { font-size: 28px; font-weight: 300; }
.add-text { font-size: 12px; }

/* 空状态拖拽区域 */
.empty-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 16px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.empty-dropzone:hover {
  opacity: 0.7;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-main-text {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 8px;
}

.empty-sub-text {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.file-input {
  display: none;
}

/* ===== 移动端响应式 ===== */
@media (max-width: 767px) {
  .image-dropzone {
    padding: 12px;
  }

  .image-upload-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .empty-dropzone {
    padding: 32px 12px;
  }

  .empty-icon { font-size: 36px; }
  .empty-main-text { font-size: 15px; }
}
</style>
