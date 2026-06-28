<template>
  <div class="messages">
    <div class="section-header">
      <h2>消息</h2>
      <div class="msg-tabs">
        <button
          :class="{ active: tab === 'notifications' }"
          @click="tab = 'notifications'"
        >
          通知
          <span v-if="unreadCount" class="badge">{{ unreadCount }}</span>
        </button>
        <button
          :class="{ active: tab === 'chats' }"
          @click="tab = 'chats'"
        >
          私信
        </button>
      </div>
    </div>

    <!-- 通知列表 -->
    <div v-if="tab === 'notifications'" class="notif-list">
      <div v-if="notifications.length === 0" class="empty-state">
        <p>暂无消息</p>
      </div>
      <MessageItem
        v-for="n in notifications"
        :key="n.id"
        :message="n"
        @click="handleNotifClick(n)"
      />
      <button
        v-if="notifications.length > 0"
        class="btn-mark-read"
        @click="messagesStore.markAllRead()"
      >
        全部标为已读
      </button>
    </div>

    <!-- 私信列表 -->
    <div v-if="tab === 'chats'" class="chat-list">
      <div
        v-for="conv in conversations"
        :key="conv.otherUserId"
        class="chat-item"
        @click="openChat(conv)"
      >
        <Avatar :src="conv.otherUserAvatar" :name="conv.otherUserName" :size="44" />
        <div class="chat-item-body">
          <div class="chat-item-top">
            <strong>{{ conv.otherUserName }}</strong>
            <span class="text-xs text-secondary">{{ formatTime(conv.lastTime) }}</span>
          </div>
          <p class="chat-item-last text-secondary text-small">{{ conv.lastMessage }}</p>
        </div>
      </div>
      <div v-if="conversations.length === 0" class="empty-state">
        <p>暂无私信</p>
      </div>
    </div>

    <!-- 私信弹窗 -->
    <Modal :show="chatOpen" :title="'与 ' + activeChatName + ' 的对话'" @close="chatOpen = false" v-if="chatOpen">
      <div class="chat-window">
        <div class="chat-messages">
          <div
            v-for="m in activeMessages"
            :key="m.id"
            class="chat-msg"
            :class="{ mine: m.fromUserId === userStore.currentUserId }"
          >
            <div class="chat-bubble">{{ m.text }}</div>
            <span class="chat-time text-xs text-secondary">{{ formatTime(m.createdAt) }}</span>
          </div>
          <div v-if="activeMessages.length === 0" class="text-secondary text-small" style="text-align:center; padding: 20px;">
            开始对话吧
          </div>
        </div>
        <div class="chat-input-row">
          <input
            v-model="chatText"
            type="text"
            placeholder="输入消息..."
            class="input"
            @keydown.enter="sendChat"
          />
          <button class="btn-send" @click="sendChat" :disabled="!chatText.trim()">发送</button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useMessagesStore } from '@/stores/messages'
import Modal from '@/components/common/Modal.vue'
import Avatar from '@/components/common/Avatar.vue'
import MessageItem from '@/components/messages/MessageItem.vue'

const router = useRouter()
const userStore = useUserStore()
const messagesStore = useMessagesStore()

const tab = ref('notifications')
const notifications = computed(() => messagesStore.notifications)
const unreadCount = computed(() => messagesStore.unreadCount)
const conversations = computed(() => messagesStore.getUserConversations())

// 私信弹窗
const chatOpen = ref(false)
const activeChatUserId = ref('')
const activeChatName = ref('')
const chatText = ref('')

const activeMessages = computed(() =>
  activeChatUserId.value ? messagesStore.getConversation(activeChatUserId.value) : []
)

function handleNotifClick(n) {
  messagesStore.markRead(n.id)
  if (n.postId) {
    router.push(`/community/${n.postId}`)
  }
}

function openChat(conv) {
  activeChatUserId.value = conv.otherUserId
  activeChatName.value = conv.otherUserName
  chatOpen.value = true
}

function sendChat() {
  const text = chatText.value.trim()
  if (!text || !activeChatUserId.value) return
  messagesStore.sendMessage(activeChatUserId.value, text)
  chatText.value = ''
}

function formatTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const now = new Date()
  const diff = now - date
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins} 分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} 小时前`
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.section-header {
  margin-bottom: 28px;
}

.section-header h2 {
  font-size: 28px;
  margin-bottom: 12px;
}

.msg-tabs {
  display: flex;
  gap: 4px;
}

.msg-tabs button {
  position: relative;
  padding: 8px 20px;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-secondary);
  transition: all 0.15s;
}

.msg-tabs button:hover { color: var(--color-text); background: var(--color-hover); }
.msg-tabs button.active { color: var(--color-accent); background: rgba(0, 113, 227, 0.06); }

.badge {
  position: absolute;
  top: 2px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: var(--color-danger);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: var(--radius-full);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state p {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.btn-mark-read {
  display: block;
  margin: 16px auto 0;
  padding: 8px 20px;
  font-size: 14px;
  color: var(--color-accent);
  font-weight: 500;
  border-radius: var(--radius-full);
}

.btn-mark-read:hover { background: var(--color-hover); }

/* 聊天列表 */
.chat-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.chat-item:hover { background: var(--color-hover); }

.chat-item-body {
  flex: 1;
  min-width: 0;
}

.chat-item-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
}

.chat-item-last {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 私信窗口 */
.chat-window {
  display: flex;
  flex-direction: column;
  height: 400px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chat-msg {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 75%;
}

.chat-msg.mine {
  align-self: flex-end;
  align-items: flex-end;
}

.chat-bubble {
  padding: 10px 16px;
  border-radius: 18px;
  font-size: 15px;
  background: var(--color-hover);
}

.chat-msg.mine .chat-bubble {
  background: var(--color-accent);
  color: #fff;
}

.chat-time {
  margin-top: 2px;
  padding: 0 6px;
}

.chat-input-row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border-light);
}

.chat-input-row .input {
  flex: 1;
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  font-size: 14px;
  outline: none;
}

.chat-input-row .input:focus { border-color: var(--color-accent); }

.btn-send {
  padding: 10px 20px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
}

.btn-send:hover { background: var(--color-accent-hover); }
.btn-send:disabled { opacity: 0.5; cursor: not-allowed; }

@media (max-width: 767px) {
  .section-header {
    margin-bottom: 20px;
  }
  .section-header h2 {
    font-size: 22px;
  }
  .msg-tabs button {
    padding: 8px 16px;
    font-size: 13px;
    min-height: 44px;
  }
  .empty-state {
    padding: 40px 16px;
  }
  .empty-state p {
    font-size: 15px;
  }
  .btn-mark-read {
    padding: 10px 20px;
    font-size: 13px;
  }
  .chat-item {
    padding: 12px;
    gap: 10px;
  }
  .chat-window {
    height: 65vh;
  }
  .chat-messages {
    gap: 8px;
  }
  .chat-bubble {
    padding: 8px 14px;
    font-size: 14px;
    border-radius: 14px;
  }
  .chat-input-row {
    gap: 6px;
  }
  .chat-input-row .input {
    padding: 10px 14px;
    font-size: 16px;
    min-height: 44px;
  }
  .btn-send {
    padding: 10px 16px;
    font-size: 14px;
    min-height: 44px;
  }
}
</style>
