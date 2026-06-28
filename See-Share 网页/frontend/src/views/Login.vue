<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="login-title">{{ isRegister ? '创建账号' : '登录' }}</h1>
      <p class="login-subtitle">加入 See-Share 摄影社区，分享你的作品</p>

      <form @submit.prevent="handleSubmit" class="login-form">
        <!-- 账号（必填） -->
        <div class="field">
          <label>账号 <span class="required">*</span></label>
          <input
            v-model="form.username"
            type="text"
            placeholder="请输入账号"
            required
            minlength="2"
            maxlength="30"
            class="input"
          />
        </div>

        <!-- 密码（必填） -->
        <div class="field">
          <label>密码 <span class="required">*</span></label>
          <input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            required
            minlength="6"
            class="input"
          />
        </div>

        <!-- 注册专属字段 -->
        <template v-if="isRegister">
          <!-- 昵称（必填） -->
          <div class="field">
            <label>昵称 <span class="required">*</span></label>
            <input
              v-model="form.nickname"
              type="text"
              placeholder="网站内显示的名称"
              required
              minlength="1"
              maxlength="20"
              class="input"
            />
          </div>

          <!-- 邮箱（必填） -->
          <div class="field">
            <label>邮箱 <span class="required">*</span></label>
            <input
              v-model="form.email"
              type="email"
              placeholder="请输入邮箱地址"
              required
              class="input"
            />
          </div>

          <!-- 头像（选填） -->
          <div class="field">
            <label>头像 <span class="optional">(选填)</span></label>
            <div class="avatar-upload-row">
              <button type="button" class="btn-upload-avatar" @click="triggerAvatarUpload">
                {{ form.avatar ? '更换头像' : '选择头像图片' }}
              </button>
              <span class="text-small text-secondary" v-if="form.avatar">已选择</span>
              <img v-if="form.avatar" :src="form.avatar" class="avatar-preview-sm" />
            </div>
            <input
              ref="avatarInput"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              class="file-input-hidden"
              @change="handleAvatarSelect"
            />
          </div>

          <div class="field-row">
            <div class="field">
              <label>手机号 <span class="optional">(选填)</span></label>
              <input
                v-model="form.phone"
                type="tel"
                placeholder="手机号（可选）"
                class="input"
              />
            </div>
            <div class="field">
              <label>出生日期 <span class="optional">(选填)</span></label>
              <input v-model="form.birthday" type="date" class="input" />
            </div>
          </div>

          <div class="field">
            <label>个性标签 <span class="optional">(选填，用逗号分隔)</span></label>
            <input
              v-model="form.tagsInput"
              type="text"
              placeholder="如：风光, 人像, 胶片"
              class="input"
            />
          </div>

          <div class="audit-notice">
            <span>📋</span>
            <p>注册后昵称和头像需审核通过后方可公开显示</p>
          </div>
        </template>

        <div class="error-msg" v-if="error">{{ error }}</div>

        <button type="submit" class="btn-submit" :disabled="loading">
          {{ loading ? '处理中...' : isRegister ? '注册' : '登录' }}
        </button>

        <button type="button" class="btn-switch" @click="toggleMode">
          {{ isRegister ? '已有账号？去登录 →' : '没有账号？去注册 →' }}
        </button>
      </form>

      <!-- 快速体验 -->
      <div class="quick-login" v-if="!isRegister">
        <div class="divider"><span>快速体验</span></div>
        <div class="quick-btns">
          <button
            v-for="u in quickUsers"
            :key="u.id"
            class="quick-btn"
            @click="quickLogin(u)"
          >
            {{ u.icon }} {{ u.displayName }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const isRegister = ref(false)
const loading = ref(false)
const error = ref('')
const avatarInput = ref(null)

const form = reactive({
  username: '',
  password: '',
  nickname: '',
  email: '',
  avatar: '',
  phone: '',
  birthday: '',
  tagsInput: '',
})

const quickUsers = [
  { id: 'u_mock_1', username: 'david_photo', password: '123456', displayName: '摄影师大卫 📷', icon: '📷' },
  { id: 'u_mock_2', username: 'yue_travel', password: '123456', displayName: '旅行者小月 🌸', icon: '🌸' },
  { id: 'u_mock_3', username: 'light_hunter', password: '123456', displayName: '光影猎人 🏗', icon: '🏗' },
]

function triggerAvatarUpload() {
  avatarInput.value?.click()
}

function handleAvatarSelect(event) {
  const file = event.target.files?.[0]
  if (!file || !file.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = (e) => {
    form.avatar = e.target.result
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}

function toggleMode() {
  isRegister.value = !isRegister.value
  error.value = ''
}

function handleSubmit() {
  error.value = ''

  if (isRegister.value) {
    if (!form.nickname.trim()) {
      error.value = '请输入昵称'
      return
    }
    if (!form.email.trim()) {
      error.value = '请输入邮箱'
      return
    }
    const tags = form.tagsInput
      ? form.tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
      : []

    const result = userStore.register({
      username: form.username.trim(),
      password: form.password,
      nickname: form.nickname.trim(),
      email: form.email.trim(),
      avatar: form.avatar,
      phone: form.phone.trim(),
      birthday: form.birthday,
      tags,
    })

    if (result.success) {
      router.push('/')
    } else {
      error.value = result.error
    }
  } else {
    const result = userStore.login(form.username.trim(), form.password)
    if (result.success) {
      router.push('/')
    } else {
      error.value = result.error
    }
  }
}

function quickLogin(user) {
  form.username = user.username
  form.password = user.password
  handleSubmit()
}
</script>

<style scoped>
.login-page {
  display: flex;
  justify-content: center;
  padding-top: 40px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 40px 36px;
  box-shadow: var(--shadow-sm);
}

.login-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
  text-align: center;
}

.login-subtitle {
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 15px;
  margin-bottom: 32px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.field label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.required { color: var(--color-danger); }
.optional { color: var(--color-text-tertiary); font-weight: 400; }

.input {
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 15px;
  background: var(--color-surface);
  color: var(--color-text);
  transition: border-color 0.15s;
  outline: none;
}

.input:focus { border-color: var(--color-accent); }
.input::placeholder { color: var(--color-text-tertiary); }

.field-row {
  display: flex;
  gap: 12px;
}

.audit-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  background: var(--color-hover);
  border-radius: var(--radius-sm);
}

.audit-notice p {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin: 0;
}

.error-msg {
  padding: 10px 14px;
  background: rgba(255, 59, 48, 0.08);
  color: var(--color-danger);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
}

.btn-submit {
  padding: 12px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-md);
  font-size: 16px;
  font-weight: 600;
  transition: background 0.15s;
}

.btn-submit:hover { background: var(--color-accent-hover); }
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-switch {
  font-size: 14px;
  color: var(--color-accent);
  text-align: center;
  padding: 4px;
}

.btn-switch:hover { color: var(--color-accent-hover); }

.quick-login { margin-top: 28px; }

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-border);
}

.divider span {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.file-input-hidden { display: none; }

.avatar-upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-upload-avatar {
  padding: 8px 16px;
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 14px;
  color: var(--color-accent);
  cursor: pointer;
  transition: all 0.15s;
  background: var(--color-surface);
}

.btn-upload-avatar:hover {
  border-color: var(--color-accent);
  background: rgba(0, 113, 227, 0.04);
}

.avatar-preview-sm {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.quick-btns {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-btn {
  padding: 10px 16px;
  background: var(--color-hover);
  border-radius: var(--radius-md);
  font-size: 15px;
  color: var(--color-text);
  transition: background 0.15s;
  text-align: left;
}

.quick-btn:hover { background: var(--color-active); }

@media (max-width: 767px) {
  .login-page { padding-top: 16px; }
  .login-card {
    max-width: 100%;
    padding: 28px 20px;
    border-radius: 0;
    box-shadow: none;
  }
  .login-title { font-size: 24px; }
  .login-subtitle { font-size: 14px; margin-bottom: 24px; }
  .login-form { gap: 14px; }
  .field label { font-size: 13px; }
  .input {
    padding: 12px 14px;
    font-size: 16px;
    min-height: 44px;
  }
  .field-row { flex-direction: column; gap: 14px; }
  .btn-submit { padding: 14px; font-size: 16px; min-height: 44px; }
  .quick-btn { padding: 12px 16px; font-size: 15px; min-height: 44px; }
  .error-msg { font-size: 13px; padding: 10px 14px; }
}
</style>
