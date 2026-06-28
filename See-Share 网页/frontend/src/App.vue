<template>
  <div id="app-root">
    <NavBar />
    <main class="app-main">
      <router-view :key="$route.fullPath" />
    </main>
    <Toast />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import NavBar from '@/components/common/NavBar.vue'
import Toast from '@/components/common/Toast.vue'
import { initMockData } from '@/mock'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()

onMounted(() => {
  settingsStore.applyAll()
  initMockData()
})
</script>

<style scoped>
#app-root {
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--color-bg);
  display: flex;
  flex-direction: column;
}

.app-main {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  padding: 16px 16px calc(80px + var(--safe-bottom));
  flex: 1;
}

/* 桌面端 */
@media (min-width: 768px) {
  .app-main {
    padding: 24px 20px 80px;
  }
}
</style>
