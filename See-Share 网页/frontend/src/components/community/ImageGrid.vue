<template>
  <div class="image-grid" :class="'grid-' + Math.min(images.length, 4)">
    <div
      v-for="(img, idx) in images"
      :key="idx"
      class="image-item"
      @click.stop="$emit('preview', idx)"
    >
      <img :src="getUrl(img)" :alt="getAlt(img)" loading="lazy" />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  images: { type: Array, default: () => [] },
})
defineEmits(['preview'])

function getUrl(img) {
  return typeof img === 'string' ? img : img?.url || ''
}

function getAlt(img) {
  return typeof img === 'object' ? img?.alt || '' : ''
}
</script>

<style scoped>
.image-grid {
  display: grid;
  gap: 4px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

/* 1 张图片 */
.grid-1 {
  grid-template-columns: 1fr;
  max-height: 400px;
}

/* 2 张图片 */
.grid-2 {
  grid-template-columns: 1fr 1fr;
}

/* 3 张图片 */
.grid-3 {
  grid-template-columns: 1fr 1fr;
}
.grid-3 .image-item:first-child {
  grid-column: span 2;
  max-height: 240px;
}

/* 4+ 张图片 */
.grid-4 {
  grid-template-columns: 1fr 1fr;
}

.image-item {
  overflow: hidden;
  background: var(--color-hover);
  cursor: pointer;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  aspect-ratio: 4 / 3;
  transition: transform 0.3s;
}

.image-item:hover img {
  transform: scale(1.03);
}

@media (max-width: 767px) {
  .image-grid {
    gap: 3px;
    border-radius: var(--radius-sm);
  }
  .grid-1 {
    max-height: 320px;
  }
  .grid-3 .image-item:first-child {
    max-height: 200px;
  }
}
</style>
