import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useUserStore } from './user'
import { useAlbumsStore } from './albums'

export const useSettingsStore = defineStore('settings', () => {
  // ===== 通用设置 =====
  const fontSize = ref(localStorage.getItem('ss_fontSize') || 'medium')
  const language = ref(localStorage.getItem('ss_language') || 'zh-CN')
  const nightMode = ref(localStorage.getItem('ss_nightMode') === 'true')

  function saveSettings() {
    localStorage.setItem('ss_fontSize', fontSize.value)
    localStorage.setItem('ss_language', language.value)
    localStorage.setItem('ss_nightMode', String(nightMode.value))
  }

  // ===== 字体大小应用到 DOM =====
  function applyFontSize() {
    const map = { small: '14px', medium: '16px', large: '18px' }
    document.documentElement.style.fontSize = map[fontSize.value] || '16px'
  }

  // ===== 夜间模式应用到 DOM =====
  function applyNightMode() {
    if (nightMode.value) {
      document.documentElement.classList.add('night-mode')
    } else {
      document.documentElement.classList.remove('night-mode')
    }
  }

  // ===== 设置变更时自动持久化 + 应用 =====
  function applyAll() {
    applyFontSize()
    applyNightMode()
    saveSettings()
  }

  // ===== 隐私设置 =====
  // 批量设置相册可见性
  function setAlbumVisibility(albumId, visibility) {
    const albumsStore = useAlbumsStore()
    const album = albumsStore.albums.find((a) => a.id === albumId)
    if (album && album.privacy) {
      album.privacy.visibility = visibility
      albumsStore.saveAlbums()
    }
  }

  // 批量设置相册批注可见性
  function setAlbumAnnotations(albumId, show) {
    const albumsStore = useAlbumsStore()
    const album = albumsStore.albums.find((a) => a.id === albumId)
    if (album && album.privacy) {
      album.privacy.showAnnotations = show
      albumsStore.saveAlbums()
    }
  }

  // 获取当前用户的所有相册（带隐私状态）
  function getMyAlbumsWithPrivacy() {
    const albumsStore = useAlbumsStore()
    const userStore = useUserStore()
    return albumsStore.albums.filter((a) => a.userId === userStore.currentUserId)
  }

  return {
    fontSize,
    language,
    nightMode,
    applyFontSize,
    applyNightMode,
    applyAll,
    saveSettings,
    setAlbumVisibility,
    setAlbumAnnotations,
    getMyAlbumsWithPrivacy,
  }
})
