<template>
  <Teleport to="body">
    <Transition name="toast-fade">
      <div class="toast-container" v-if="toasts.length > 0">
        <div
          v-for="t in toasts"
          :key="t.id"
          class="toast-item"
          :class="'toast-' + t.type"
        >
          <span>{{ t.message }}</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const toasts = ref([])
let idCounter = 0

function show(message, type = 'info', duration = 2500) {
  const id = ++idCounter
  toasts.value.push({ id, message, type })
  setTimeout(() => {
    const idx = toasts.value.findIndex((t) => t.id === id)
    if (idx > -1) toasts.value.splice(idx, 1)
  }, duration)
}

// 暴露给全局使用
const toast = { show, success: (m) => show(m, 'success'), error: (m) => show(m, 'error') }

// 存到 window 上供全局使用
if (typeof window !== 'undefined') {
  window.__toast = toast
}

defineExpose({ show, toast })
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 72px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.toast-item {
  padding: 10px 20px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
  box-shadow: var(--shadow-md);
  pointer-events: none;
}

.toast-info {
  background: var(--color-text);
  color: #fff;
}

.toast-success {
  background: var(--color-success);
  color: #fff;
}

.toast-error {
  background: var(--color-danger);
  color: #fff;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.25s;
}

.toast-fade-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}

.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 767px) {
  .toast-container {
    top: calc(var(--safe-bottom, 0px) + 8px);
    width: 90%;
  }
  .toast-item {
    padding: 10px 16px;
    font-size: 13px;
    white-space: normal;
    max-width: 100%;
  }
}
</style>
