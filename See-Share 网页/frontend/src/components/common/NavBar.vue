<template>
  <nav class="navbar">
    <div class="navbar-left">
      <router-link to="/login" class="nav-user-entry" v-if="!userStore.isLoggedIn">
        <span class="user-icon">👤</span>
        <span class="nav-user-label">登录/注册</span>
      </router-link>
      <router-link to="/profile" class="nav-user-entry" v-else>
        <Avatar :src="userStore.currentUser?.avatar" :size="32" />
        <span class="nav-user-label">{{ userStore.displayName(userStore.currentUser) }}</span>
      </router-link>
    </div>

    <!-- 桌面端：顶部导航 -->
    <div class="navbar-center desktop-only">
      <router-link
        v-for="tab in tabs"
        :key="tab.path"
        :to="tab.path"
        class="nav-tab"
        :class="{ active: isActive(tab) }"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-label">{{ tab.label }}</span>
        <span v-if="tab.badge" class="tab-badge">{{ tab.badge }}</span>
      </router-link>
    </div>

    <div class="navbar-right desktop-only">
      <button class="nav-icon-btn" @click="userStore.logout()" v-if="userStore.isLoggedIn" title="退出登录">
        <span>↪</span>
      </button>
    </div>
  </nav>

  <!-- 移动端：底部 TabBar -->
  <div class="mobile-tabbar mobile-only">
    <router-link
      v-for="tab in tabs"
      :key="tab.path"
      :to="tab.path"
      class="mobile-tab"
      :class="{ active: isActive(tab) }"
    >
      <span class="mobile-tab-icon">{{ tab.icon }}</span>
      <span class="mobile-tab-label">{{ tab.label }}</span>
      <span v-if="tab.badge" class="mobile-tab-badge">{{ tab.badge }}</span>
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useMessagesStore } from '@/stores/messages'
import Avatar from './Avatar.vue'

const route = useRoute()
const userStore = useUserStore()
const messagesStore = useMessagesStore()

const tabs = computed(() => [
  { path: '/following', label: '关注', icon: '♡' },
  { path: '/', label: '社区', icon: '✦' },
  {
    path: '/messages',
    label: '消息',
    icon: '✉',
    badge: messagesStore.unreadCount > 0 ? messagesStore.unreadCount : null,
  },
  { path: '/exhibits', label: '展出', icon: '◉' },
  { path: '/album', label: '云相册', icon: '☁' },
])

function isActive(tab) {
  if (tab.path === '/') return route.path === '/' || route.path.startsWith('/community')
  return route.path.startsWith(tab.path)
}
</script>

<style scoped>
/* ===== 桌面端顶部导航 ===== */
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 24px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border-light);
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding-top: var(--safe-top);
  height: var(--navbar-height);
}

.navbar-left {
  display: flex;
  align-items: center;
  min-width: 100px;
}

.nav-user-entry {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--color-text-secondary);
  text-decoration: none;
  padding: 6px 12px;
  border-radius: var(--radius-full);
  transition: background 0.15s;
}

.nav-user-entry:hover {
  background: var(--color-hover);
  color: var(--color-text);
}

.user-icon { font-size: 18px; }

.navbar-center { display: flex; gap: 2px; }

.nav-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-radius: var(--radius-full);
  font-size: 15px;
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: all 0.15s;
  position: relative;
}

.nav-tab:hover { color: var(--color-text); background: var(--color-hover); }
.nav-tab.active { color: var(--color-accent); font-weight: 600; background: rgba(0, 113, 227, 0.06); }

.tab-icon { font-size: 16px; }

.tab-badge {
  position: absolute;
  top: 2px;
  right: 6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: var(--color-danger);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
}

.navbar-right {
  display: flex;
  align-items: center;
  min-width: 100px;
  justify-content: flex-end;
}

.nav-icon-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  color: var(--color-text-secondary);
  font-size: 18px;
  transition: all 0.15s;
}

.nav-icon-btn:hover { background: var(--color-hover); color: var(--color-text); }

/* ===== 移动端底部 TabBar ===== */
.mobile-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: center;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border-light);
  z-index: 100;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  /* 安全区域：iPhone 底部指示条 */
  padding: 6px 4px calc(6px + var(--safe-bottom));
}

.mobile-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 6px 10px;
  min-width: 56px;
  min-height: 44px;
  color: var(--color-text-secondary);
  text-decoration: none;
  border-radius: var(--radius-md);
  transition: all 0.15s;
  position: relative;
  -webkit-tap-highlight-color: transparent;
}

.mobile-tab.active {
  color: var(--color-accent);
  font-weight: 600;
}

.mobile-tab:active {
  background: var(--color-hover);
}

.mobile-tab-icon {
  font-size: 20px;
  line-height: 1;
}

.mobile-tab-label {
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
}

.mobile-tab-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background: var(--color-danger);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

/* ===== 响应式显示 ===== */
.desktop-only { display: flex; }
.mobile-only { display: none; }

@media (max-width: 767px) {
  .desktop-only { display: none; }
  .mobile-only { display: flex; }

  /* 移动端压缩顶部导航 */
  .navbar {
    height: auto;
    min-height: 48px;
    padding: 6px 16px;
    padding-top: calc(6px + var(--safe-top));
    justify-content: space-between;
  }

  .navbar-left { min-width: auto; }
  .nav-user-label { display: none; }

  .nav-user-entry {
    padding: 6px 10px;
    gap: 4px;
  }
}
</style>
