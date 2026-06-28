import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'

export const useAlbumsStore = defineStore('albums', () => {
  // ===== 状态 =====
  const albums = ref(JSON.parse(localStorage.getItem('ss_albums') || '[]'))
  const photos = ref(JSON.parse(localStorage.getItem('ss_photos') || '{}'))

  // ===== 持久化 =====
  function saveAlbums() {
    localStorage.setItem('ss_albums', JSON.stringify(albums.value))
  }
  function savePhotos() {
    localStorage.setItem('ss_photos', JSON.stringify(photos.value))
  }

  // ===== 相册 CRUD =====
  function createAlbum({ name }) {
    const userStore = useUserStore()
    const album = {
      id: 'a_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name,
      userId: userStore.currentUserId,
      // 隐私设置：支持二级选项
      privacy: {
        visibility: 'private', // 'public' | 'private'
        showAnnotations: true, // true: 图片+文字批注 / false: 仅展示图片
      },
      annotation: '', // 文件夹文字批注
      sortBy: 'createdAt', // 'createdAt' | 'name'
      sortOrder: 'desc', // 'asc' | 'desc'
      photoCount: 0,
      createdAt: new Date().toISOString(),
    }
    albums.value.push(album)
    photos.value[album.id] = []
    saveAlbums()
    savePhotos()
    return album
  }

  function updateAlbum(albumId, updates) {
    const album = albums.value.find((a) => a.id === albumId)
    if (!album) return
    Object.assign(album, updates)
    saveAlbums()
  }

  function deleteAlbum(albumId) {
    const idx = albums.value.findIndex((a) => a.id === albumId)
    if (idx > -1) {
      albums.value.splice(idx, 1)
      delete photos.value[albumId]
      saveAlbums()
      savePhotos()
    }
  }

  // ===== 照片 CRUD =====
  function addPhoto(albumId, { url, name = '' }) {
    if (!photos.value[albumId]) {
      photos.value[albumId] = []
    }
    const photo = {
      id: 'ph_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      albumId,
      url,
      name: name || '未命名照片',
      annotation: '', // 单张照片文字批注
      createdAt: new Date().toISOString(),
    }
    photos.value[albumId].push(photo)

    // 更新相册照片数
    const album = albums.value.find((a) => a.id === albumId)
    if (album) {
      album.photoCount = photos.value[albumId].length
    }
    saveAlbums()
    savePhotos()
    return photo
  }

  function updatePhoto(albumId, photoId, updates) {
    if (!photos.value[albumId]) return
    const photo = photos.value[albumId].find((p) => p.id === photoId)
    if (!photo) return
    Object.assign(photo, updates)
    savePhotos()
  }

  function deletePhoto(albumId, photoId) {
    if (!photos.value[albumId]) return
    const idx = photos.value[albumId].findIndex((p) => p.id === photoId)
    if (idx > -1) {
      photos.value[albumId].splice(idx, 1)
      const album = albums.value.find((a) => a.id === albumId)
      if (album) {
        album.photoCount = photos.value[albumId].length
      }
      saveAlbums()
      savePhotos()
    }
  }

  // ===== 排序 =====
  function sortAlbums(albumList, sortBy, sortOrder) {
    return [...albumList].sort((a, b) => {
      let va, vb
      if (sortBy === 'name') {
        va = a.name.toLowerCase()
        vb = b.name.toLowerCase()
        if (va < vb) return sortOrder === 'asc' ? -1 : 1
        if (va > vb) return sortOrder === 'asc' ? 1 : -1
        return 0
      } else {
        // createdAt
        va = new Date(a.createdAt).getTime()
        vb = new Date(b.createdAt).getTime()
        return sortOrder === 'asc' ? va - vb : vb - va
      }
    })
  }

  function sortPhotos(albumId, sortBy, sortOrder) {
    const list = photos.value[albumId] || []
    return [...list].sort((a, b) => {
      let va, vb
      if (sortBy === 'name') {
        va = a.name.toLowerCase()
        vb = b.name.toLowerCase()
        if (va < vb) return sortOrder === 'asc' ? -1 : 1
        if (va > vb) return sortOrder === 'asc' ? 1 : -1
        return 0
      } else {
        va = new Date(a.createdAt).getTime()
        vb = new Date(b.createdAt).getTime()
        return sortOrder === 'asc' ? va - vb : vb - va
      }
    })
  }

  // ===== 查询 =====
  function getAlbumsByUser(userId) {
    return albums.value.filter((a) => a.userId === userId)
  }

  function getAlbumById(id) {
    return albums.value.find((a) => a.id === id) || null
  }

  function getPhotosByAlbum(albumId) {
    return photos.value[albumId] || []
  }

  // 获取公开相册（用于他人主页展示）
  function getPublicAlbumsByUser(userId) {
    return albums.value.filter(
      (a) => a.userId === userId && a.privacy.visibility === 'public'
    )
  }

  return {
    albums,
    photos,
    createAlbum,
    updateAlbum,
    deleteAlbum,
    addPhoto,
    updatePhoto,
    deletePhoto,
    sortAlbums,
    sortPhotos,
    getAlbumsByUser,
    getAlbumById,
    getPhotosByAlbum,
    getPublicAlbumsByUser,
  }
})
