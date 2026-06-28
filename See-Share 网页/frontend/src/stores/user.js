import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // ===== 状态 =====
  const users = ref(JSON.parse(localStorage.getItem('ss_users') || '[]'))
  const currentUserId = ref(localStorage.getItem('ss_currentUser') || null)

  // 关注关系（全局：每个用户的关注列表都存储）
  const followingIds = ref(
    JSON.parse(localStorage.getItem('ss_following') || '[]')
  )

  // 全局关注映射：{ userId: [被此人关注的用户ID列表] }
  // 初始化时从单个 followingIds 迁移
  const allFollowMap = ref(
    JSON.parse(localStorage.getItem('ss_allFollowMap') || '{}')
  )

  // 迁移旧数据
  if (Object.keys(allFollowMap.value).length === 0 && followingIds.value.length > 0) {
    allFollowMap.value[localStorage.getItem('ss_currentUser') || ''] = [...followingIds.value]
    saveAllFollowMap()
  }

  // 黑名单
  const blockedIds = ref(
    JSON.parse(localStorage.getItem('ss_blocked') || '[]')
  )

  // ===== 计算属性 =====
  const currentUser = computed(() =>
    users.value.find((u) => u.id === currentUserId.value) || null
  )

  const isLoggedIn = computed(() => !!currentUser.value)

  // ===== 持久化 =====
  function saveUsers() {
    localStorage.setItem('ss_users', JSON.stringify(users.value))
  }
  function saveCurrent() {
    if (currentUserId.value) {
      localStorage.setItem('ss_currentUser', currentUserId.value)
    } else {
      localStorage.removeItem('ss_currentUser')
    }
  }
  function saveFollowing() {
    localStorage.setItem('ss_following', JSON.stringify(followingIds.value))
  }
  function saveBlocked() {
    localStorage.setItem('ss_blocked', JSON.stringify(blockedIds.value))
  }
  function saveAllFollowMap() {
    localStorage.setItem('ss_allFollowMap', JSON.stringify(allFollowMap.value))
  }

  // 辅助：获取某用户的关注列表
  function getMyFollowList() {
    const me = currentUserId.value
    if (!me) return []
    return allFollowMap.value[me] || []
  }

  // ===== 认证 =====
  function login(username, password) {
    const user = users.value.find(
      (u) => u.username === username && u.password === password
    )
    if (!user) return { success: false, error: '账号或密码错误' }
    currentUserId.value = user.id
    saveCurrent()
    return { success: true, user }
  }

  function register({ username, password, nickname, email, avatar, phone, birthday, tags }) {
    if (users.value.some((u) => u.username === username)) {
      return { success: false, error: '该账号已被使用' }
    }

    const newUser = {
      id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      username,
      password,
      nickname: nickname || username,
      email,
      avatar: avatar || '',
      phone: phone || '',
      birthday: birthday || '',
      tags: tags || [],
      usernameApproved: false,
      avatarApproved: false,
      createdAt: new Date().toISOString(),
    }

    users.value.push(newUser)
    saveUsers()

    currentUserId.value = newUser.id
    saveCurrent()

    return { success: true, user: newUser }
  }

  function updateProfile(updates) {
    const user = currentUser.value
    if (!user) return false
    Object.keys(updates).forEach((k) => {
      if (k === 'tagsInput') return // skip form-only field
      if (updates[k] !== undefined) {
        user[k] = updates[k]
      }
    })
    saveUsers()
    return true
  }

  function changePassword(oldPwd, newPwd) {
    const user = currentUser.value
    if (!user) return { success: false, error: '未登录' }
    if (user.password !== oldPwd) return { success: false, error: '原密码不正确' }
    user.password = newPwd
    saveUsers()
    return { success: true }
  }

  function logout() {
    currentUserId.value = null
    saveCurrent()
  }

  // ===== 关注/取关 =====
  function toggleFollow(userId) {
    const me = currentUserId.value
    if (!me) return

    // 获取当前用户的关注列表
    if (!allFollowMap.value[me]) {
      allFollowMap.value[me] = []
    }
    const myList = allFollowMap.value[me]
    const idx = myList.indexOf(userId)

    if (idx > -1) {
      myList.splice(idx, 1)
    } else {
      myList.push(userId)
    }

    // 同步更新旧版 followingIds（兼容）
    followingIds.value = [...myList]
    saveFollowing()
    saveAllFollowMap()
  }

  function isFollowing(userId) {
    const me = currentUserId.value
    if (!me) return false
    const myList = allFollowMap.value[me] || []
    return myList.includes(userId)
  }

  // 获取某用户的粉丝列表
  function getFollowersOf(userId) {
    const result = []
    users.value.forEach((u) => {
      const theirFollowing = allFollowMap.value[u.id] || []
      if (theirFollowing.includes(userId)) {
        result.push(u)
      }
    })
    return result
  }

  // 获取某用户关注的人
  function getFollowingOf(userId) {
    const ids = allFollowMap.value[userId] || []
    return ids.map((id) => users.value.find((u) => u.id === id)).filter(Boolean)
  }

  // 获取某用户的粉丝数
  function getFollowerCount(userId) {
    return getFollowersOf(userId).length
  }

  // 获取某用户的关注数
  function getFollowingCount(userId) {
    return (allFollowMap.value[userId] || []).length
  }

  // ===== 黑名单 =====
  function toggleBlock(userId) {
    const idx = blockedIds.value.indexOf(userId)
    if (idx > -1) {
      blockedIds.value.splice(idx, 1)
    } else {
      blockedIds.value.push(userId)
      // 同时取消关注
      const fi = followingIds.value.indexOf(userId)
      if (fi > -1) followingIds.value.splice(fi, 1)
    }
    saveBlocked()
    saveFollowing()
  }

  function isBlocked(userId) {
    return blockedIds.value.includes(userId)
  }

  // ===== 用户查询 =====
  function getUserById(id) {
    return users.value.find((u) => u.id === id) || null
  }

  function getUserByUsername(username) {
    return users.value.find((u) => u.username === username) || null
  }

  function displayName(user) {
    if (!user) return '未知用户'
    return user.nickname || user.username
  }

  function getApprovedUsers() {
    return users.value.filter(
      (u) => u.usernameApproved && u.avatarApproved
    )
  }

  return {
    users,
    currentUserId,
    followingIds,
    blockedIds,
    allFollowMap,
    currentUser,
    isLoggedIn,
    login,
    register,
    updateProfile,
    changePassword,
    logout,
    toggleFollow,
    isFollowing,
    getFollowersOf,
    getFollowingOf,
    getFollowerCount,
    getFollowingCount,
    getMyFollowList,
    toggleBlock,
    isBlocked,
    getUserById,
    getUserByUsername,
    displayName,
    getApprovedUsers,
    saveUsers,
  }
})
