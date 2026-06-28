<template>
  <Teleport to="body">
    <div class="preview-overlay" v-if="visible" @wheel.prevent="onWheel">
      <button class="preview-close" @click="close">✕</button>
      <button class="preview-arrow preview-prev" @click.stop="prev" v-if="images.length > 1">‹</button>
      <button class="preview-arrow preview-next" @click.stop="next" v-if="images.length > 1">›</button>
      <div class="preview-counter" v-if="images.length > 1">{{ index + 1 }} / {{ images.length }}</div>
      <div class="preview-zoom-hint" v-if="scale !== 1">{{ Math.round(scale * 100) }}%</div>

      <div
        class="preview-stage"
        :style="{ transform: `translate(${x}px, ${y}px) scale(${scale})` }"
        @mousedown.left.prevent="onDragStart"
        @mousemove.prevent="onDragMove"
        @mouseup="onDragEnd"
        @mouseleave="onDragEnd"
        @dblclick.prevent="resetZoom"
      >
        <img :src="currentUrl" :alt="currentAlt" class="preview-img" />
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  images: { type: Array, default: () => [] },
  modelValue: { type: Boolean, default: false },
  initialIndex: { type: Number, default: 0 },
})
const emit = defineEmits(['update:modelValue', 'close'])

const visible = computed(() => props.modelValue)
const index = ref(props.initialIndex)
const scale = ref(1)
const x = ref(0)
const y = ref(0)
const dragging = ref(false)
let dragStart = { x: 0, y: 0, mx: 0, my: 0 }

watch(visible, (v) => {
  if (v) {
    index.value = props.initialIndex
    scale.value = 1; x.value = 0; y.value = 0
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

const currentUrl = computed(() => {
  const img = props.images[index.value]
  return typeof img === 'string' ? img : img?.url || ''
})
const currentAlt = computed(() => {
  const img = props.images[index.value]
  return typeof img === 'object' ? img?.alt || '' : ''
})

function prev() { reset(); index.value = (index.value - 1 + props.images.length) % props.images.length }
function next() { reset(); index.value = (index.value + 1) % props.images.length }
function close() { emit('update:modelValue', false); emit('close') }
function reset() { scale.value = 1; x.value = 0; y.value = 0 }

// 滚轮整图缩放 1% ~ 200%，以鼠标位置为中心
function onWheel(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  const cx = e.clientX - rect.left - rect.width / 2
  const cy = e.clientY - rect.top - rect.height / 2
  const oldS = scale.value
  const newS = Math.max(0.01, Math.min(2, oldS - e.deltaY * 0.001))
  // 保持鼠标指向的点不动
  const ratio = newS / oldS
  x.value = x.value * ratio + cx * (1 - ratio)
  y.value = y.value * ratio + cy * (1 - ratio)
  scale.value = newS
}

// 拖拽
function onDragStart(e) {
  dragging.value = true
  dragStart = { x: e.clientX, y: e.clientY, mx: x.value, my: y.value }
}
function onDragMove(e) {
  if (!dragging.value) return
  x.value = dragStart.mx + (e.clientX - dragStart.x)
  y.value = dragStart.my + (e.clientY - dragStart.y)
}
function onDragEnd() { dragging.value = false }
function resetZoom() { if (scale.value === 1) scale.value = 1.5; else reset() }
</script>

<style scoped>
.preview-overlay {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 3000;
  overflow: hidden;
  /* 触摸板捏合手势平滑缩放 */
  touch-action: none;
}
.preview-close {
  position: absolute; top: 16px; right: 16px;
  width: 44px; height: 44px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.1); color: #fff;
  font-size: 22px; z-index: 10;
}
.preview-close:hover { background: rgba(255, 255, 255, 0.2); }
.preview-arrow {
  position: absolute; top: 50%; transform: translateY(-50%);
  width: 48px; height: 48px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.08); color: #fff;
  font-size: 32px; z-index: 10;
}
.preview-arrow:hover { background: rgba(255, 255, 255, 0.16); }
.preview-prev { left: 20px; }
.preview-next { right: 20px; }
.preview-counter {
  position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.5); font-size: 14px; z-index: 10;
}
.preview-zoom-hint {
  position: absolute; bottom: 48px; left: 50%; transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.4); font-size: 13px; z-index: 10;
}
.preview-stage {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  will-change: transform;
}
.preview-img {
  max-width: 90vw; max-height: 90vh;
  object-fit: contain; border-radius: 4px;
  user-select: none; -webkit-user-drag: none;
}
@media (max-width: 767px) {
  .preview-close { top: 12px; right: 12px; font-size: 20px; }
  .preview-img { max-width: 95vw; max-height: 80vh; }
  .preview-arrow { width: 44px; height: 44px; font-size: 28px; }
  .preview-prev { left: 8px; }
  .preview-next { right: 8px; }
  .preview-counter { bottom: 16px; font-size: 13px; }
}
</style>
