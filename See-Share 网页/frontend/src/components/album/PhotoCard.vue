<template>
  <div class="photo-card" @click="$emit('click')" @contextmenu="$emit('contextmenu', $event)">
    <div class="photo-thumb">
      <img :src="photo.url" :alt="photo.name" loading="lazy" />
    </div>
    <div class="photo-info">
      <p class="photo-name text-small">{{ photo.name }}</p>
      <p class="photo-annotation text-xs text-secondary" v-if="showAnnotation && photo.annotation">
        {{ photo.annotation }}
      </p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  photo: { type: Object, required: true },
  showAnnotation: { type: Boolean, default: true },
})
defineEmits(['click', 'contextmenu'])
</script>

<style scoped>
.photo-card {
  background: var(--color-surface);
  border-radius: var(--radius-sm);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: box-shadow 0.15s;
}

.photo-card:hover {
  box-shadow: var(--shadow-md);
}

.photo-thumb {
  aspect-ratio: 1;
  overflow: hidden;
  background: var(--color-hover);
}

.photo-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.photo-card:hover .photo-thumb img {
  transform: scale(1.05);
}

.photo-info {
  padding: 10px 12px;
}

.photo-name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.photo-annotation {
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 767px) {
  .photo-info {
    padding: 6px 8px;
  }
  .photo-name {
    font-size: 12px;
  }
  .photo-annotation {
    font-size: 11px;
  }
}
</style>
