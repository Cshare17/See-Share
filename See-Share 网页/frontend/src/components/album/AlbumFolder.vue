<template>
  <div class="album-folder" @click="$emit('click')" @contextmenu="$emit('contextmenu', $event)">
    <div class="folder-cover">
      <img v-if="coverImage" :src="coverImage" alt="" class="cover-img" />
      <span v-else class="cover-empty">📁</span>
    </div>
    <div class="folder-info">
      <h4>{{ album.name }}</h4>
      <div class="folder-meta text-xs text-secondary">
        <span>{{ album.photoCount }} 张</span>
        <span>{{ album.privacy.visibility === 'public' ? '🌐' : '🔒' }}</span>
      </div>
      <p class="folder-annotation text-xs text-secondary" v-if="album.annotation">{{ album.annotation }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  album: { type: Object, required: true },
  coverImage: { type: String, default: '' },
})
defineEmits(['click', 'contextmenu'])
</script>

<style scoped>
.album-folder {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  cursor: pointer;
  transition: box-shadow 0.15s;
}

.album-folder:hover {
  box-shadow: var(--shadow-md);
}

.folder-cover {
  aspect-ratio: 4 / 3;
  background: var(--color-hover);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-empty {
  font-size: 40px;
  opacity: 0.3;
}

.folder-info {
  padding: 14px;
}

.folder-info h4 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.folder-meta {
  display: flex;
  gap: 8px;
  align-items: center;
}

.folder-annotation {
  margin-top: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 767px) {
  .folder-info {
    padding: 10px;
  }
  .folder-info h4 {
    font-size: 13px;
  }
  .folder-meta {
    font-size: 11px;
    gap: 6px;
  }
  .folder-annotation {
    margin-top: 4px;
    font-size: 11px;
  }
  .cover-empty {
    font-size: 32px;
  }
}
</style>
