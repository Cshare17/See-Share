<template>
  <div
    class="avatar-wrapper"
    :style="{ width: size + 'px', height: size + 'px' }"
  >
    <img v-if="src" :src="src" :alt="alt" class="avatar-img" />
    <span v-else class="avatar-placeholder" :style="{ fontSize: size * 0.4 + 'px' }">
      {{ initial }}
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  name: { type: String, default: '' },
  size: { type: Number, default: 40 },
})

const initial = computed(() => {
  return (props.name || props.alt || '?').charAt(0).toUpperCase()
})
</script>

<style scoped>
.avatar-wrapper {
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--color-hover);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-weight: 600;
  color: var(--color-text-secondary);
}
</style>
