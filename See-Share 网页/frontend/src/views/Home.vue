<template>
  <div class="home">
    <h1>See-Share</h1>
    <p>欢迎来到 See-Share 平台</p>
    <p class="api-status">API 状态：{{ apiMessage }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const apiMessage = ref('未连接')

onMounted(async () => {
  try {
    const res = await axios.get('/api/')
    apiMessage.value = res.data.message
  } catch {
    apiMessage.value = '无法连接后端服务'
  }
})
</script>

<style scoped>
.home {
  text-align: center;
  padding-top: 60px;
}

.home h1 {
  font-size: 48px;
  color: #1a1a2e;
  margin-bottom: 16px;
}

.home p {
  font-size: 18px;
  color: #666;
}

.api-status {
  margin-top: 32px;
  padding: 8px 16px;
  background: #f5f5f5;
  border-radius: 6px;
  display: inline-block;
  font-size: 14px;
  color: #888;
}
</style>
