import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'
import { usePostsStore } from './posts'

export const useMessagesStore = defineStore('messages', () => {
  // ===== 状态 =====
  const notifications = ref(
    JSON.parse(localStorage.getItem('ss_notifications') || '[]')
  )
  const conversations = ref(
    JSON.parse(localStorage.getItem('ss_conversations') || '{}')
  )

  // ===== 持久化 =====
  function saveNotifications() {
    localStorage.setItem('ss_notifications', JSON.stringify(notifications.value))
  }
  function saveConversations() {
    localStorage.setItem('ss_conversations', JSON.stringify(conversations.value))
  }

  // ===== 通知 =====
  function addNotification({ type, fromUserId, postId, text = '' }) {
    const userStore = useUserStore()
    const fromUser = userStore.getUserById(fromUserId)
    const notification = {
      id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type, // 'like' | 'comment' | 'follow' | 'forward'
      fromUserId,
      fromUserName: userStore.displayName(fromUser) || '未知用户',
      fromUserAvatar: fromUser?.avatar || '',
      postId: postId || null,
      text,
      read: false,
      createdAt: new Date().toISOString(),
    }
    // 不重复通知自己
    if (fromUserId === userStore.currentUserId) return null
    notifications.value.unshift(notification)
    saveNotifications()
    return notification
  }

  function markRead(notificationId) {
    const n = notifications.value.find((n) => n.id === notificationId)
    if (n) {
      n.read = true
      saveNotifications()
    }
  }

  function markAllRead() {
    notifications.value.forEach((n) => {
      n.read = true
    })
    saveNotifications()
  }

  const unreadCount = computed(
    () => notifications.value.filter((n) => !n.read).length
  )

  // ===== 私信 =====
  function getConversation(otherUserId) {
    const userStore = useUserStore()
    const currentUid = userStore.currentUserId
    if (!currentUid) return []
    // 会话 key 排序保证双向一致
    const key = [currentUid, otherUserId].sort().join('_')
    return conversations.value[key] || []
  }

  function sendMessage(toUserId, text) {
    const userStore = useUserStore()
    const currentUid = userStore.currentUserId
    if (!currentUid) return null
    const key = [currentUid, toUserId].sort().join('_')
    if (!conversations.value[key]) {
      conversations.value[key] = []
    }
    const message = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      fromUserId: currentUid,
      toUserId,
      text,
      createdAt: new Date().toISOString(),
    }
    conversations.value[key].push(message)
    saveConversations()
    return message
  }

  // 获取与某用户的私信列表（当前用户相关）
  function getUserConversations() {
    const userStore = useUserStore()
    const currentUid = userStore.currentUserId
    if (!currentUid) return []
    const result = []
    Object.keys(conversations.value).forEach((key) => {
      const ids = key.split('_')
      if (ids.includes(currentUid)) {
        const otherId = ids[0] === currentUid ? ids[1] : ids[0]
        const msgs = conversations.value[key]
        const lastMsg = msgs[msgs.length - 1]
        const otherUser = userStore.getUserById(otherId)
        result.push({
          otherUserId: otherId,
          otherUserName: userStore.displayName(otherUser) || '未知用户',
          otherUserAvatar: otherUser?.avatar || '',
          lastMessage: lastMsg?.text || '',
          lastTime: lastMsg?.createdAt || '',
          unread: 0, // 简化：不追踪私信已读
          messages: msgs,
        })
      }
    })
    return result
  }

  return {
    notifications,
    conversations,
    unreadCount,
    addNotification,
    markRead,
    markAllRead,
    getConversation,
    sendMessage,
    getUserConversations,
  }
})
