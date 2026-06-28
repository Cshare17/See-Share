<template>
  <div class="cloud-album">
    <div class="section-header">
      <div>
        <h2>云相册</h2>
        <p class="text-secondary text-small">你的云端照片仓库</p>
      </div>
      <button class="btn-create" @click="showCreateDialog = true">+ 新建相册</button>
    </div>

    <!-- 排序控件 -->
    <div class="sort-bar">
      <SortControls v-model="sortConfig" @update:modelValue="applySort" />
    </div>

    <!-- 相册文件夹列表 -->
    <div class="album-grid" v-if="sortedAlbums.length > 0">
      <AlbumFolder
        v-for="album in sortedAlbums"
        :key="album.id"
        :album="album"
        :coverImage="getAlbumCover(album.id)"
        @click="goToAlbum(album.id)"
        @contextmenu.prevent.stop="openContextMenu($event, album)"
      />
    </div>
    <div v-else class="empty-state">
      <p>还没有创建相册</p>
      <span class="text-secondary">点击上方按钮创建你的第一个相册</span>
    </div>

    <!-- 右键菜单 -->
    <div
      v-if="contextMenu.show"
      class="context-menu"
      :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px' }"
      @click.stop
    >
      <button @click="renameAlbum">✏️ 重命名</button>
      <button @click="annotateAlbum">📝 文字批注</button>
      <button @click="editPrivacy">🔒 隐私设置</button>
      <button class="danger" @click="deleteTargetAlbum">🗑 删除</button>
    </div>

    <!-- 新建相册弹窗 -->
    <Modal :show="showCreateDialog" title="新建相册" @close="showCreateDialog = false">
      <div class="modal-form">
        <label>相册名称</label>
        <input v-model="newAlbumName" type="text" placeholder="输入相册名称" class="input" @keydown.enter="createAlbum" />
        <div class="modal-actions">
          <button class="btn-cancel" @click="showCreateDialog = false">取消</button>
          <button class="btn-confirm" @click="createAlbum" :disabled="!newAlbumName.trim()">创建</button>
        </div>
      </div>
    </Modal>

    <!-- 重命名弹窗 -->
    <Modal :show="showRenameDialog" title="重命名相册" @close="showRenameDialog = false">
      <div class="modal-form">
        <input v-model="renameValue" type="text" class="input" @keydown.enter="confirmRename" />
        <div class="modal-actions">
          <button class="btn-cancel" @click="showRenameDialog = false">取消</button>
          <button class="btn-confirm" @click="confirmRename">确认</button>
        </div>
      </div>
    </Modal>

    <!-- 批注弹窗 -->
    <Modal :show="showAnnotationDialog" title="文字批注" @close="showAnnotationDialog = false">
      <div class="modal-form">
        <textarea v-model="annotationValue" placeholder="输入批注内容..." class="textarea" rows="4"></textarea>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showAnnotationDialog = false">取消</button>
          <button class="btn-confirm" @click="confirmAnnotation">保存</button>
        </div>
      </div>
    </Modal>

    <!-- 隐私设置弹窗 -->
    <Modal :show="showPrivacyDialog" title="隐私设置" @close="showPrivacyDialog = false">
      <PrivacySettings v-model="privacyValue" />
      <div class="modal-actions" style="margin-top: 20px;">
        <button class="btn-cancel" @click="showPrivacyDialog = false">取消</button>
        <button class="btn-confirm" @click="confirmPrivacy">保存</button>
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAlbumsStore } from '@/stores/albums'
import { useUserStore } from '@/stores/user'
import Modal from '@/components/common/Modal.vue'
import PrivacySettings from '@/components/common/PrivacySettings.vue'
import AlbumFolder from '@/components/album/AlbumFolder.vue'
import SortControls from '@/components/album/SortControls.vue'

const router = useRouter()
const albumsStore = useAlbumsStore()
const userStore = useUserStore()

// 排序
const sortConfig = ref({ sortBy: 'createdAt', sortOrder: 'desc' })

const userAlbums = computed(() => {
  if (!userStore.currentUserId) return []
  return albumsStore.getAlbumsByUser(userStore.currentUserId)
})

const sortedAlbums = computed(() => {
  return albumsStore.sortAlbums(userAlbums.value, sortConfig.value.sortBy, sortConfig.value.sortOrder)
})

function applySort(config) {
  sortConfig.value = config
}

function getAlbumCover(albumId) {
  const photos = albumsStore.getPhotosByAlbum(albumId)
  return photos.length > 0 ? photos[0].url : ''
}

function goToAlbum(id) {
  router.push(`/album/${id}`)
}

// 右键菜单
const contextMenu = ref({ show: false, x: 0, y: 0, album: null })

function openContextMenu(event, album) {
  contextMenu.value = {
    show: true,
    x: event.clientX,
    y: event.clientY,
    album,
  }
}

function closeContextMenu() {
  contextMenu.value.show = false
}

function hideAll() {
  closeContextMenu()
}

onMounted(() => document.addEventListener('click', hideAll))
onUnmounted(() => document.removeEventListener('click', hideAll))

// 创建
const showCreateDialog = ref(false)
const newAlbumName = ref('')

function createAlbum() {
  const name = newAlbumName.value.trim()
  if (!name) return
  albumsStore.createAlbum({ name })
  newAlbumName.value = ''
  showCreateDialog.value = false
}

// 重命名
const showRenameDialog = ref(false)
const renameValue = ref('')

function renameAlbum() {
  const album = contextMenu.value.album
  if (!album) return
  renameValue.value = album.name
  showRenameDialog.value = true
  closeContextMenu()
}

function confirmRename() {
  const album = contextMenu.value.album
  if (!album || !renameValue.value.trim()) return
  albumsStore.updateAlbum(album.id, { name: renameValue.value.trim() })
  showRenameDialog.value = false
}

// 批注
const showAnnotationDialog = ref(false)
const annotationValue = ref('')

function annotateAlbum() {
  const album = contextMenu.value.album
  if (!album) return
  annotationValue.value = album.annotation || ''
  showAnnotationDialog.value = true
  closeContextMenu()
}

function confirmAnnotation() {
  const album = contextMenu.value.album
  if (!album) return
  albumsStore.updateAlbum(album.id, { annotation: annotationValue.value })
  showAnnotationDialog.value = false
}

// 隐私
const showPrivacyDialog = ref(false)
const privacyValue = ref({ visibility: 'private', showAnnotations: true })

function editPrivacy() {
  const album = contextMenu.value.album
  if (!album) return
  privacyValue.value = { ...album.privacy }
  showPrivacyDialog.value = true
  closeContextMenu()
}

function confirmPrivacy() {
  const album = contextMenu.value.album
  if (!album) return
  albumsStore.updateAlbum(album.id, { privacy: { ...privacyValue.value } })
  showPrivacyDialog.value = false
}

// 删除
function deleteTargetAlbum() {
  const album = contextMenu.value.album
  if (!album) return
  if (confirm(`确定要删除相册"${album.name}"吗？此操作不可撤销。`)) {
    albumsStore.deleteAlbum(album.id)
  }
  closeContextMenu()
}
</script>

<style scoped>
.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
}

.section-header h2 { font-size: 28px; margin-bottom: 4px; }

.btn-create {
  padding: 8px 20px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
}

.btn-create:hover { background: var(--color-accent-hover); }

.sort-bar {
  margin-bottom: 24px;
}

.album-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-state p { font-size: 18px; font-weight: 600; }

/* 右键菜单 */
.context-menu {
  position: fixed;
  z-index: 2000;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  border: 1px solid var(--color-border-light);
  padding: 6px 0;
  min-width: 160px;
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
.context-menu button.danger:hover { background: rgba(255, 59, 48, 0.06); }

/* 弹窗 */
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-form label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.modal-form .input,
.modal-form .textarea {
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 15px;
  outline: none;
  background: var(--color-bg);
  color: var(--color-text);
}

.modal-form .input:focus,
.modal-form .textarea:focus { border-color: var(--color-accent); }

.modal-form .textarea { resize: vertical; min-height: 80px; }

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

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
.btn-confirm:disabled { opacity: 0.5; cursor: not-allowed; }

@media (max-width: 767px) {
  .section-header {
    margin-bottom: 16px;
    flex-wrap: wrap;
    gap: 10px;
  }
  .section-header h2 {
    font-size: 22px;
  }
  .btn-create {
    padding: 8px 16px;
    font-size: 13px;
    min-height: 44px;
  }
  .sort-bar {
    margin-bottom: 16px;
  }
  .album-grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 10px;
  }
  .empty-state {
    padding: 60px 16px;
  }
  .empty-state p {
    font-size: 16px;
  }
  .context-menu {
    min-width: 150px;
    bottom: auto;
  }
  .context-menu button {
    padding: 12px 16px;
    font-size: 14px;
    min-height: 44px;
  }
  .modal-form .input,
  .modal-form .textarea {
    padding: 10px 14px;
    font-size: 16px;
    min-height: 44px;
  }
  .modal-form .textarea {
    min-height: 80px;
  }
  .btn-cancel,
  .btn-confirm {
    padding: 10px 18px;
    font-size: 14px;
    min-height: 44px;
  }
  .modal-actions {
    gap: 8px;
  }
}
</style>
