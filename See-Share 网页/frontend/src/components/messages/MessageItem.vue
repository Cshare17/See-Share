<template>
  <div class="message-item" :class="{ unread: !message.read }" @click="$emit('click')">
    <Avatar :src="message.fromUserAvatar" :name="message.fromUserName" :size="40" />
    <div class="msg-body">
      <div class="msg-top">
        <strong>{{ message.fromUserName }}</strong>
        <span class="msg-type-badge">{{ typeLabel }}</span>
        <span class="text-xs text-secondary">{{ formatTime(message.createdAt) }}</span>
      </div>
      <p class="msg-text">{{ message.text }}</p>
      <span class="msg-link text-xs" v-if="message.postId">点击查看原帖 →</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Avatar from '@/components/common/Avatar.vue'

const props = defineProps({
  message: { type: Object, required: true },
})

const typeLabel = computed(() => {
  const map = { like: '❤ 赞', comment: '💬 评论', forward: '↗ 转发', follow: '👤 关注' }
  return map[props.message.type] || '通知'
})

function formatTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const now = new Date()
  const diff = now - date
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins}分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}小时前`
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.message-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.15s;
  border-left: 3px solid transparent;
}

.message-item.unread {
  border-left-color: var(--color-accent);
  background: rgba(0, 113, 227, 0.02);
}

.message-item:hover { background: var(--color-hover); }

.msg-body {
  flex: 1;
  min-width: 0;
}

.msg-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  flex-wrap: wrap;
}

.msg-top strong {
  font-size: 14px;
}

.msg-type-badge {
  font-size: 11px;
  padding: 1px 8px;
  background: var(--color-hover);
  border-radius: var(--radius-full);
}

.msg-text {
  font-size: 14px;
  color: var(--color-text-secondary);
}

.msg-link {
  color: var(--color-accent);
  margin-top: 4px;
  display: inline-block;
}

@media (max-width: 767px) {
  .message-item {
    padding: 12px;
    gap: 10px;
    margin-bottom: 6px;
  }
  .msg-top strong {
    font-size: 13px;
  }
  .msg-type-badge {
    font-size: 10px;
  }
  .msg-text {
    font-size: 13px;
  }
  .msg-link {
    font-size: 11px;
  }
}
</style>
