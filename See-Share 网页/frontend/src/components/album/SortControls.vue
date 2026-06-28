<template>
  <div class="sort-controls">
    <select v-model="sortBy" @change="emitSort" class="sort-select">
      <option value="createdAt">按创建日期</option>
      <option value="name">按名称首字母</option>
    </select>
    <button class="sort-order-btn" @click="toggleOrder">
      {{ order === 'asc' ? '↑ 升序' : '↓ 降序' }}
    </button>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ sortBy: 'createdAt', sortOrder: 'desc' }),
  },
})
const emit = defineEmits(['update:modelValue'])

const sortBy = ref(props.modelValue.sortBy || 'createdAt')
const order = ref(props.modelValue.sortOrder || 'desc')

watch(
  () => props.modelValue,
  (v) => {
    sortBy.value = v.sortBy
    order.value = v.sortOrder
  }
)

function toggleOrder() {
  order.value = order.value === 'asc' ? 'desc' : 'asc'
  emitSort()
}

function emitSort() {
  emit('update:modelValue', { sortBy: sortBy.value, sortOrder: order.value })
}
</script>

<style scoped>
.sort-controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.sort-select {
  padding: 6px 12px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  font-size: 13px;
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  cursor: pointer;
}

.sort-order-btn {
  padding: 6px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  font-size: 13px;
  color: var(--color-text-secondary);
  transition: all 0.15s;
}

.sort-order-btn:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

@media (max-width: 767px) {
  .sort-controls {
    gap: 6px;
  }
  .sort-select {
    padding: 8px 12px;
    font-size: 13px;
    min-height: 44px;
  }
  .sort-order-btn {
    padding: 8px 14px;
    font-size: 13px;
    min-height: 44px;
  }
}
</style>
