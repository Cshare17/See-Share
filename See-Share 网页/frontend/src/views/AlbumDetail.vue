<template>
  <div class="album-detail" v-if="album">
    <router-link to="/album" class="ad-back">← 返回云相册</router-link>

    <div class="album-info">
      <h2>{{ album.name }}</h2>
      <p class="text-secondary text-small" v-if="album.annotation">{{ album.annotation }}</p>
      <div class="album-meta text-xs text-secondary">
        <span>{{ album.photoCount }} 张照片</span>
        <span>·</span>
        <span>{{ album.privacy.visibility === 'public' ? '🌐 公开' : '🔒 私密' }}</span>
      </div>
    </div>

    <!-- 排序 + 添加照片 -->
    <div class="toolbar">
      <SortControls v-model="sortConfig" />
      <button class="btn-add-photo" @click="showAddPhoto = true">+ 添加照片</button>
    </div>

    <!-- 添加照片 — 拖拽上传 -->
    <div v-if="showAddPhoto" class="add-photo-section">
      <ImageUploader v-model="tempImages" :maxCount="20" />
      <input
        v-model="newPhotoName"
        type="text"
        placeholder="照片名称（可选，添加后统一命名）"
        class="input photo-name-input"
      />
      <div class="add-photo-actions">
        <button class="btn-cancel-sm" @click="showAddPhoto = false; tempImages = []">取消</button>
        <button class="btn-add" @click="addPhotos" :disabled="tempImages.length === 0">
          添加 {{ tempImages.length > 0 ? tempImages.length : '' }} 张照片
        </button>
      </div>
    </div>

    <!-- 照片网格 -->
    <div class="photo-grid" v-if="sortedPhotos.length > 0">
      <PhotoCard
        v-for="photo in sortedPhotos"
        :key="photo.id"
        :photo="photo"
        :showAnnotation="album.privacy.showAnnotations"
        @click="openPreview(photo)"
        @contextmenu.prevent.stop="openPhotoContextMenu($event, photo)"
      />
    </div>
    <div v-else class="empty-state">
      <p>相册还是空的</p>
      <span class="text-secondary">点击上方按钮添加照片</span>
    </div>

    <!-- 照片全屏预览 -->
    <ImagePreview
      v-model="previewOpen"
      :images="previewImages"
      :initialIndex="previewIndex"
    />

    <!-- 照片右键菜单 -->
    <div
      v-if="photoContext.show"
      class="context-menu"
      :style="{ top: photoContext.y + 'px', left: photoContext.x + 'px' }"
    >
      <button @click="renamePhoto">✏️ 重命名</button>
      <button @click="annotatePhoto">📝 文字批注</button>
      <button class="danger" @click="deleteTargetPhoto">🗑 删除</button>
    </div>

    <!-- 照片重命名/批注弹窗 -->
    <Modal :show="photoDialog.show" :title="photoDialog.title" @close="photoDialog.show = false">
      <div class="modal-form">
        <textarea v-model="photoDialog.value" placeholder="输入内容..." class="textarea" rows="3"></textarea>
        <div class="modal-actions">
          <button class="btn-cancel" @click="photoDialog.show = false">取消</button>
          <button class="btn-confirm" @click="confirmPhotoDialog">保存</button>
        </div>
      </div>
    </Modal>
  </div>
  <div v-else class="empty-state">
    <p>相册不存在</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAlbumsStore } from '@/stores/albums'
import Modal from '@/components/common/Modal.vue'
import ImagePreview from '@/components/common/ImagePreview.vue'
import ImageUploader from '@/components/common/ImageUploader.vue'
import PhotoCard from '@/components/album/PhotoCard.vue'
import SortControls from '@/components/album/SortControls.vue'

const route = useRoute()
const router = useRouter()
const albumsStore = useAlbumsStore()

const album = computed(() => albumsStore.getAlbumById(route.params.id))
const sortConfig = ref({ sortBy: 'createdAt', sortOrder: 'desc' })
const showAddPhoto = ref(false)
const tempImages = ref([])
const newPhotoName = ref('')

const photos = computed(() => {
  if (!album.value) return []
  return albumsStore.getPhotosByAlbum(album.value.id)
})

const sortedPhotos = computed(() => {
  if (!album.value) return []
  return albumsStore.sortPhotos(album.value.id, sortConfig.value.sortBy, sortConfig.value.sortOrder)
})

const previewOpen = ref(false)
const previewIndex = ref(0)

const previewImages = computed(() =>
  sortedPhotos.value.map((p) => ({ url: p.url, caption: p.name }))
)

function openPreview(photo) {
  const idx = sortedPhotos.value.findIndex((p) => p.id === photo.id)
  previewIndex.value = Math.max(0, idx)
  previewOpen.value = true
}

function addPhotos() {
  if (!album.value || tempImages.value.length === 0) return
  const name = newPhotoName.value.trim()
  tempImages.value.forEach((img) => {
    albumsStore.addPhoto(album.value.id, { url: img, name: name || '未命名照片' })
  })
  tempImages.value = []
  newPhotoName.value = ''
  showAddPhoto.value = false
}

// 照片右键菜单
const photoContext = ref({ show: false, x: 0, y: 0, photo: null })

function openPhotoContextMenu(event, photo) {
  photoContext.value = { show: true, x: event.clientX, y: event.clientY, photo }
}

function hideAll() {
  photoContext.value.show = false
}

onMounted(() => document.addEventListener('click', hideAll))
onUnmounted(() => document.removeEventListener('click', hideAll))

// 照片操作弹窗
const photoDialog = ref({ show: false, title: '', field: '', value: '', photo: null })

function renamePhoto() {
  const p = photoContext.value.photo
  photoDialog.value = { show: true, title: '重命名照片', field: 'name', value: p.name, photo: p }
  photoContext.value.show = false
}

function annotatePhoto() {
  const p = photoContext.value.photo
  photoDialog.value = { show: true, title: '文字批注', field: 'annotation', value: p.annotation || '', photo: p }
  photoContext.value.show = false
}

function confirmPhotoDialog() {
  const { field, value, photo } = photoDialog.value
  if (!photo || !album.value) return
  albumsStore.updatePhoto(album.value.id, photo.id, { [field]: value.trim() })
  photoDialog.value.show = false
}

function deleteTargetPhoto() {
  const p = photoContext.value.photo
  if (!p || !album.value) return
  if (confirm('确定删除这张照片吗？')) {
    albumsStore.deletePhoto(album.value.id, p.id)
  }
  photoContext.value.show = false
}
</script>

<style scoped>
.ad-back {
  display: inline-block;
  font-size: 15px;
  color: var(--color-text-secondary);
  text-decoration: none;
  margin-bottom: 20px;
}

.ad-back:hover { color: var(--color-accent); }

.album-info { margin-bottom: 20px; }
.album-info h2 { font-size: 28px; margin-bottom: 6px; }
.album-meta { display: flex; gap: 8px; align-items: center; margin-top: 6px; }

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.btn-add-photo {
  padding: 8px 18px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
}

.btn-add-photo:hover { background: var(--color-accent-hover); }

.add-photo-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.photo-name-input {
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 15px;
  outline: none;
  background: var(--color-surface);
  color: var(--color-text);
}

.photo-name-input:focus { border-color: var(--color-accent); }

.add-photo-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-add {
  padding: 8px 16px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 600;
}

.btn-add:hover { background: var(--color-accent-hover); }
.btn-add:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-cancel-sm {
  padding: 8px 12px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state p { font-size: 16px; font-weight: 600; }

.context-menu {
  position: fixed;
  z-index: 2000;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  border: 1px solid var(--color-border-light);
  padding: 6px 0;
  min-width: 150px;
}

.context-menu button {
  display: block;
  width: 100%;
  padding: 10px 16px;
  font-size: 14px;
  text-align: left;
  color: var(--color-text);
  transition: background 0.1s;
}

.context-menu button:hover { background: var(--color-hover); }
.context-menu button.danger { color: var(--color-danger); }

.modal-form { display: flex; flex-direction: column; gap: 12px; }
.modal-form .textarea {
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 15px;
  outline: none;
  resize: vertical;
  background: var(--color-bg);
  color: var(--color-text);
}
.modal-form .textarea:focus { border-color: var(--color-accent); }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
.btn-cancel {
  padding: 8px 18px;
  border-radius: var(--radius-full);
  font-size: 14px;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
}
.btn-confirm {
  padding: 8px 18px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
}
.btn-confirm:hover { background: var(--color-accent-hover); }

@media (max-width: 767px) {
  .ad-back {
    font-size: 14px;
    margin-bottom: 14px;
  }
  .album-info h2 {
    font-size: 22px;
  }
  .toolbar {
    gap: 8px;
    margin-bottom: 14px;
  }
  .btn-add-photo {
    padding: 8px 16px;
    font-size: 13px;
    min-height: 44px;
  }
  .add-photo-section {
    gap: 10px;
    margin-bottom: 16px;
  }
  .photo-name-input {
    padding: 10px 14px;
    font-size: 16px;
    min-height: 44px;
  }
  .btn-add {
    padding: 10px 16px;
    font-size: 14px;
    min-height: 44px;
  }
  .btn-cancel-sm {
    padding: 10px 14px;
    font-size: 14px;
    min-height: 44px;
  }
  .photo-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 8px;
  }
  .empty-state {
    padding: 40px 16px;
  }
  .empty-state p {
    font-size: 15px;
  }
  .context-menu {
    min-width: 140px;
  }
  .context-menu button {
    padding: 12px 16px;
    font-size: 14px;
    min-height: 44px;
  }
  .modal-form .textarea {
    padding: 10px 14px;
    font-size: 16px;
  }
  .btn-cancel,
  .btn-confirm {
    padding: 10px 18px;
    font-size: 14px;
    min-height: 44px;
  }
}
</style>
