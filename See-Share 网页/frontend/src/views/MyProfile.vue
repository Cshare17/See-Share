<template>
  <div class="my-profile">
    <!-- 主页背景墙 -->
    <div
      class="profile-cover"
      :style="{ backgroundImage: coverUrlFinal ? 'url(' + coverUrlFinal + ')' : 'none' }"
      @click="previewCoverIfValid"
    >
      <!-- 渐变遮罩使底部过渡更自然 -->
      <div class="cover-gradient"></div>

      <!-- 点击进入编辑弹窗 -->
      <div class="cover-edit-btn" @click="openCoverEditor">
        <span>✎ 编辑展墙</span>
      </div>

      <!-- 头像 + 昵称 + 标签：压在展示墙上 -->
      <div class="cover-hero">
        <div class="hero-avatar-wrapper" @click="user.avatar ? previewSingle(user.avatar) : openAvatarEditor()" title="点击头像查看大图">
          <img :src="user.avatar || ''" :alt="userStore.displayName(user)" class="hero-avatar-img" v-if="user.avatar" />
          <span v-else class="hero-avatar-placeholder">{{ avatarInitial }}</span>
          <div class="hero-avatar-overlay"><span>✎</span></div>
        </div>
        <h2 class="hero-nickname">{{ userStore.displayName(user) }}</h2>
        <div class="hero-tags" v-if="user.tags?.length">
          <span v-for="t in user.tags" :key="t" class="hero-tag-chip">{{ t }}</span>
        </div>
      </div>
    </div>

    <!-- 关注 / 粉丝 -->
    <div class="mp-stats">
      <div class="stat-item clickable" @click="goToFollowingList">
        <span class="stat-num">{{ followingCount }}</span>
        <span class="stat-label">关注</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item clickable" @click="goToFollowersList">
        <span class="stat-num">{{ followerCount }}</span>
        <span class="stat-label">粉丝</span>
      </div>
    </div>

    <!-- 基本信息 -->
    <div class="mp-section">
      <h3>基本信息</h3>
      <div class="info-grid">
        <div class="info-row">
          <span class="info-label">账号</span>
          <span class="info-value">{{ user.username }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">邮箱</span>
          <span class="info-value">{{ user.email || '未填写' }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">手机</span>
          <span class="info-value">{{ user.phone || '未填写' }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">生日</span>
          <span class="info-value">{{ user.birthday || '未填写' }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">注册时间</span>
          <span class="info-value">{{ formatDate(user.createdAt) }}</span>
        </div>
      </div>
    </div>

    <!-- 修改密码 -->
    <div class="mp-section">
      <h3>修改密码</h3>
      <div class="pwd-form">
        <input v-model="pwd.old" type="password" placeholder="原密码" class="input" />
        <input v-model="pwd.new1" type="password" placeholder="新密码" class="input" />
        <input v-model="pwd.new2" type="password" placeholder="确认新密码" class="input" />
        <div class="error-msg" v-if="pwdError">{{ pwdError }}</div>
        <div class="success-msg" v-if="pwdSuccess">密码修改成功</div>
        <button class="btn-save" @click="handleChangePwd">修改密码</button>
      </div>
    </div>

    <!-- 编辑个人资料 -->
    <div class="mp-section">
      <h3>编辑资料</h3>
      <div class="edit-form">
        <label>昵称</label>
        <input v-model="editForm.nickname" type="text" placeholder="昵称" class="input" />
        <label>邮箱</label>
        <input v-model="editForm.email" type="email" placeholder="邮箱" class="input" />
        <label>手机号</label>
        <input v-model="editForm.phone" type="tel" placeholder="手机号" class="input" />
        <label>出生日期</label>
        <input v-model="editForm.birthday" type="date" class="input" />
        <label>个性标签（逗号分隔）</label>
        <input v-model="editForm.tagsInput" type="text" placeholder="如：风光, 人像, 胶片" class="input" />
        <button class="btn-save" @click="handleSaveProfile">保存修改</button>
        <p class="text-xs text-secondary mt-2" v-if="saveMsg">{{ saveMsg }}</p>
      </div>
    </div>

    <!-- 收藏夹 -->
    <div class="mp-section">
      <h3>收藏夹 ({{ myFavorites.length }})</h3>
      <div v-if="myFavorites.length > 0" class="favorites-list">
        <div v-for="post in myFavorites" :key="post.id" class="favorite-item">
          <div class="fav-thumb" v-if="post.images?.length" @click.stop="openPostImagePreview(post)">
            <img :src="typeof post.images[0] === 'string' ? post.images[0] : post.images[0].url" alt="" />
          </div>
          <div class="fav-body" @click="goToPost(post.id)">
            <p class="fav-content">{{ post.content?.slice(0, 80) }}{{ post.content?.length > 80 ? '...' : '' }}</p>
            <span class="text-xs text-secondary">{{ formatDate(post.createdAt) }} · {{ post.author?.nickname || post.author?.username }}</span>
          </div>
        </div>
      </div>
      <p v-else class="text-secondary text-small">还没有收藏任何帖子</p>
    </div>

    <!-- 点赞记录 -->
    <div class="mp-section">
      <h3>点赞记录 ({{ myLikedPosts.length }})</h3>
      <div v-if="myLikedPosts.length > 0" class="favorites-list">
        <div v-for="post in myLikedPosts" :key="post.id" class="favorite-item">
          <div class="fav-thumb" v-if="post.images?.length" @click.stop="openPostImagePreview(post)">
            <img :src="typeof post.images[0] === 'string' ? post.images[0] : post.images[0].url" alt="" />
          </div>
          <div class="fav-body" @click="goToPost(post.id)">
            <p class="fav-content">{{ post.content?.slice(0, 80) }}{{ post.content?.length > 80 ? '...' : '' }}</p>
            <span class="text-xs text-secondary">{{ formatDate(post.createdAt) }} · {{ post.author?.nickname || post.author?.username }}</span>
          </div>
        </div>
      </div>
      <p v-else class="text-secondary text-small">还没有点赞任何帖子</p>
    </div>

    <!-- 黑名单 -->
    <div class="mp-section">
      <h3>黑名单</h3>
      <div v-if="blockedUsers.length > 0" class="user-list">
        <div v-for="bu in blockedUsers" :key="bu.id" class="user-list-item">
          <router-link :to="'/user/' + bu.id" class="user-link">
            <Avatar :src="bu.avatar" :size="40" />
            <span class="user-name">{{ userStore.displayName(bu) }}</span>
          </router-link>
          <button class="btn-unblock" @click="handleUnblock(bu.id)">移出黑名单</button>
        </div>
      </div>
      <p v-else class="text-secondary text-small">黑名单为空</p>
    </div>

    <!-- 设置 -->
    <div class="mp-section">
      <h3>设置</h3>
      <div class="settings-list">
        <!-- 通用设置 -->
        <div class="setting-item" @click="toggleSetting('general')">
          <span>⚙️ 通用设置</span>
          <span class="toggle-arrow">{{ expandedSettings.general ? '▼' : '▶' }}</span>
        </div>
        <div v-if="expandedSettings.general" class="setting-detail">
          <!-- 字体大小 -->
          <div class="setting-row">
            <span class="setting-row-label">字体大小</span>
            <div class="segmented-control">
              <button
                v-for="opt in fontOptions"
                :key="opt.value"
                class="seg-btn"
                :class="{ active: settingsStore.fontSize === opt.value }"
                @click="settingsStore.fontSize = opt.value; settingsStore.applyAll()"
              >{{ opt.label }}</button>
            </div>
          </div>

          <!-- 语言设置 -->
          <div class="setting-row">
            <span class="setting-row-label">语言</span>
            <select
              v-model="settingsStore.language"
              class="select-field"
              @change="settingsStore.applyAll()"
            >
              <option value="zh-CN">中文简体</option>
              <option value="en">English</option>
            </select>
          </div>

          <!-- 夜间模式 -->
          <div class="setting-row">
            <span class="setting-row-label">夜间模式</span>
            <label class="toggle-switch">
              <input
                type="checkbox"
                :checked="settingsStore.nightMode"
                @change="settingsStore.nightMode = !settingsStore.nightMode; settingsStore.applyAll()"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- 隐私设置 -->
        <div class="setting-item" @click="toggleSetting('privacy')">
          <span>🔒 隐私设置</span>
          <span class="toggle-arrow">{{ expandedSettings.privacy ? '▼' : '▶' }}</span>
        </div>
        <div v-if="expandedSettings.privacy" class="setting-detail">
          <p class="privacy-hint">控制每个相册的公开/私密状态及批注可见性</p>

          <div v-if="myAlbums.length === 0" class="no-albums">
            <span class="text-small text-secondary">还没有创建相册</span>
          </div>

          <div v-for="album in myAlbums" :key="album.id" class="privacy-album-card">
            <div class="album-info">
              <span class="album-icon">📁</span>
              <div class="album-meta">
                <strong>{{ album.name }}</strong>
                <span class="text-xs text-secondary">{{ album.photoCount || 0 }} 张照片</span>
              </div>
            </div>

            <!-- 可见性开关 -->
            <div class="privacy-toggles">
              <div class="privacy-toggle-row">
                <span class="text-small">公开相册</span>
                <label class="toggle-switch small">
                  <input
                    type="checkbox"
                    :checked="album.privacy?.visibility === 'public'"
                    @change="setAlbumPrivacy(album.id, $event.target.checked ? 'public' : 'private')"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
              <!-- 批注可见开关 -->
              <div class="privacy-toggle-row">
                <span class="text-small">显示批注</span>
                <label class="toggle-switch small">
                  <input
                    type="checkbox"
                    :checked="album.privacy?.showAnnotations !== false"
                    @change="setAlbumAnnotation(album.id, $event.target.checked)"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 展墙编辑弹窗 -->
    <Modal :show="coverEditorOpen" title="编辑主页展墙" @close="coverEditorOpen = false">
      <div class="cover-editor">
        <!-- 预览 + 缩放 -->
        <div class="cover-preview" v-if="coverEditorPreview">
          <img :src="coverEditorPreview" alt="" />
        </div>
        <p class="text-secondary text-small mb-4" v-if="!coverEditorPreview">选择一张照片作为主页展墙</p>

        <!-- 缩放滑块 -->
        <label v-if="coverEditorPreview">缩放：{{ Math.round(coverScale * 100) }}%</label>
        <input
          v-if="coverEditorPreview"
          type="range"
          v-model.number="coverScale"
          min="0.5"
          max="2.0"
          step="0.05"
          class="range-input"
        />

        <!-- 操作按钮 -->
        <div class="cover-editor-actions">
          <button class="btn-upload" @click="triggerCoverUpload">📁 本地上传</button>
          <input
            ref="coverInput"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="file-input-hidden"
            @change="handleCoverSelect"
          />
          <button class="btn-upload" @click="openHistorySelect">🕓 历史作品</button>
        </div>

        <!-- 历史作品列表 -->
        <div v-if="showHistory" class="cover-history">
          <h4>从你的作品中选择</h4>
          <div class="history-grid">
            <div class="history-empty" v-if="allMyImages.length === 0">
              <span class="text-secondary text-small">还没有发布过帖子</span>
            </div>
            <div
              v-for="(img, idx) in allMyImages"
              :key="idx"
              class="history-thumb"
              :class="{ selected: coverEditorPreview === img.url }"
              @click="selectHistoryImage(img)"
            >
              <img :src="img.url" alt="" />
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="coverEditorOpen = false">取消</button>
          <button class="btn-confirm" @click="saveCover">保存</button>
        </div>
      </div>
    </Modal>

    <!-- 头像编辑弹窗 -->
    <Modal :show="avatarEditorOpen" title="编辑头像" @close="avatarEditorOpen = false">
      <div class="avatar-editor">
        <!-- 当前头像预览 -->
        <div class="avatar-editor-preview">
          <img :src="avatarEditorPreview || user.avatar || ''" v-if="avatarEditorPreview || user.avatar" />
          <span v-else class="hero-avatar-placeholder large">{{ avatarInitial }}</span>
        </div>

        <!-- 操作按钮 -->
        <div class="cover-editor-actions">
          <button class="btn-upload" @click="triggerAvatarUpload">📁 本地上传</button>
          <input
            ref="avatarInput"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="file-input-hidden"
            @change="handleAvatarSelect"
          />
          <button class="btn-upload" @click="showAvatarHistory = !showAvatarHistory">🕓 历史头像</button>
        </div>

        <!-- 历史头像列表 -->
        <div v-if="showAvatarHistory" class="cover-history">
          <h4>历史使用过的头像</h4>
          <div class="history-grid avatar-history-grid">
            <div class="history-empty" v-if="avatarHistory.length === 0">
              <span class="text-secondary text-small">还没有更换过头像</span>
            </div>
            <div
              v-for="(h, idx) in avatarHistory"
              :key="idx"
              class="history-thumb avatar-thumb"
              :class="{ selected: avatarEditorPreview === h }"
              @click="selectHistoryAvatar(h)"
            >
              <img :src="h" alt="" />
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="avatarEditorOpen = false">取消</button>
          <button class="btn-confirm" @click="saveAvatar">保存</button>
        </div>
      </div>
    </Modal>

    <!-- 图片全屏预览 -->
    <ImagePreview v-model="previewOpen" :images="previewImages" :initialIndex="previewIndex" />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePostsStore } from '@/stores/posts'
import { useSettingsStore } from '@/stores/settings'
import { useAlbumsStore } from '@/stores/albums'
import Avatar from '@/components/common/Avatar.vue'
import Modal from '@/components/common/Modal.vue'
import ImagePreview from '@/components/common/ImagePreview.vue'

const router = useRouter()
const userStore = useUserStore()
const postsStore = usePostsStore()
const settingsStore = useSettingsStore()
const albumsStore = useAlbumsStore()

const user = computed(() => userStore.currentUser || {})
const myFavorites = computed(() => postsStore.getMyFavorites())
const myLikedPosts = computed(() => postsStore.getMyLikedPosts())

const avatarInput = ref(null)
const coverInput = ref(null)
const saveMsg = ref('')

// 头像首字母
const avatarInitial = computed(() => {
  const name = userStore.displayName(user.value)
  return name ? name.charAt(0).toUpperCase() : '?'
})

// 主页背景：用户自选 > 最新帖子首图 > 无（青色）
const coverUrlFinal = computed(() => {
  const u = userStore.currentUser
  if (u?.coverImage) return u.coverImage
  const myPosts = postsStore.getPostsByUserId(u?.id || '')
  for (const p of myPosts) {
    if (p.images?.length > 0) {
      const img = p.images[0]
      return typeof img === 'string' ? img : img.url || ''
    }
  }
  return ''
})

// === 展墙编辑器 ===
const coverEditorOpen = ref(false)
const coverEditorPreview = ref('')
const coverScale = ref(1)
const showHistory = ref(false)

function openCoverEditor() {
  coverEditorPreview.value = coverUrlFinal.value
  coverScale.value = 1
  showHistory.value = false
  coverEditorOpen.value = true
}

function openHistorySelect() {
  showHistory.value = !showHistory.value
}

const allMyImages = computed(() => {
  const myPosts = postsStore.getPostsByUserId(userStore.currentUserId || '')
  const images = []
  myPosts.forEach((p) => {
    ;(p.images || []).forEach((img) => {
      images.push({
        url: typeof img === 'string' ? img : img.url || '',
        postId: p.id,
      })
    })
  })
  return images
})

function selectHistoryImage(img) {
  coverEditorPreview.value = img.url
}

function handleCoverSelect(event) {
  const file = event.target.files?.[0]
  if (!file || !file.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = (e) => {
    coverEditorPreview.value = e.target.result
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}

function saveCover() {
  userStore.updateProfile({ coverImage: coverEditorPreview.value })
  coverEditorOpen.value = false
}

function triggerCoverUpload() { coverInput.value?.click() }

// === 头像编辑器 ===
const avatarEditorOpen = ref(false)
const avatarEditorPreview = ref('')
const showAvatarHistory = ref(false)

// 历史头像：存储在当前用户的 avatarHistory 数组中
const AVATAR_HISTORY_KEY = 'ss_avatarHistory'

function getAvatarHistory() {
  try {
    return JSON.parse(localStorage.getItem(AVATAR_HISTORY_KEY) || '[]')
  } catch { return [] }
}

function addToAvatarHistory(url) {
  if (!url) return
  const history = getAvatarHistory().filter((h) => h !== url)
  history.unshift(url)
  // 最多保留 20 个历史头像
  localStorage.setItem(AVATAR_HISTORY_KEY, JSON.stringify(history.slice(0, 20)))
}

const avatarHistory = computed(() => getAvatarHistory())

function openAvatarEditor() {
  // 点击头像 → 如果已有头像，弹出大图预览；再次点击可进入编辑
  if (user.value.avatar) {
    previewSingle(user.value.avatar)
  } else {
    avatarEditorPreview.value = ''
    showAvatarHistory.value = false
    avatarEditorOpen.value = true
  }
}

function selectHistoryAvatar(url) {
  avatarEditorPreview.value = url
}

function saveAvatar() {
  if (avatarEditorPreview.value) {
    userStore.updateProfile({ avatar: avatarEditorPreview.value })
    addToAvatarHistory(avatarEditorPreview.value)
  }
  avatarEditorOpen.value = false
}

function triggerAvatarUpload() { avatarInput.value?.click() }
function handleAvatarSelect(event) {
  const file = event.target.files?.[0]
  if (!file || !file.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = (e) => {
    avatarEditorPreview.value = e.target.result
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}

// === 关注/粉丝 ===
const followingCount = computed(() => userStore.getFollowingCount(userStore.currentUserId))
const followerCount = computed(() => userStore.getFollowerCount(userStore.currentUserId))

const blockedUsers = computed(() =>
  userStore.blockedIds.map((id) => userStore.getUserById(id)).filter(Boolean)
)

// === 密码 ===
const pwd = reactive({ old: '', new1: '', new2: '' })
const pwdError = ref('')
const pwdSuccess = ref(false)

function handleChangePwd() {
  pwdError.value = ''; pwdSuccess.value = false
  if (!pwd.old) { pwdError.value = '请输入原密码'; return }
  if (!pwd.new1 || pwd.new1.length < 6) { pwdError.value = '新密码至少6位'; return }
  if (pwd.new1 !== pwd.new2) { pwdError.value = '两次新密码不一致'; return }
  const result = userStore.changePassword(pwd.old, pwd.new1)
  if (result.success) {
    pwdSuccess.value = true; pwd.old = ''; pwd.new1 = ''; pwd.new2 = ''
    setTimeout(() => pwdSuccess.value = false, 3000)
  } else { pwdError.value = result.error }
}

// === 编辑资料 ===
const editForm = reactive({
  nickname: userStore.displayName(userStore.currentUser),
  email: userStore.currentUser?.email || '',
  phone: userStore.currentUser?.phone || '',
  birthday: userStore.currentUser?.birthday || '',
  tagsInput: userStore.currentUser?.tags?.join(', ') || '',
})

function handleSaveProfile() {
  const tags = editForm.tagsInput ? editForm.tagsInput.split(',').map((t) => t.trim()).filter(Boolean) : []
  userStore.updateProfile({ nickname: editForm.nickname, email: editForm.email, phone: editForm.phone, birthday: editForm.birthday, tags })
  saveMsg.value = '已保存'
  setTimeout(() => saveMsg.value = '', 3000)
}

// === 通用 ===
function formatDate(iso) {
  if (!iso) return '未知'
  return new Date(iso).toLocaleDateString('zh-CN')
}

function handleUnblock(id) { userStore.toggleBlock(id) }
function goToPost(id) { router.push(`/community/${id}`) }

// === 图片预览 ===
const previewOpen = ref(false)
const previewIndex = ref(0)
const previewImages = ref([])
function openPostImagePreview(post) {
  if (!post.images?.length) return
  previewImages.value = post.images.map((img) => (typeof img === 'string' ? { url: img } : img))
  previewIndex.value = 0
  previewOpen.value = true
}
function previewSingle(url) {
  if (!url) return
  previewImages.value = [{ url }]
  previewIndex.value = 0
  previewOpen.value = true
}

function previewCoverIfValid() {
  // 只有在已经有背景图时才弹出预览
  if (coverUrlFinal.value) {
    previewSingle(coverUrlFinal.value)
  }
}
const expandedSettings = reactive({ general: false, privacy: false })
function toggleSetting(k) { expandedSettings[k] = !expandedSettings[k] }
function goToFollowingList() { router.push(`/user/${userStore.currentUserId}/following`) }
function goToFollowersList() { router.push(`/user/${userStore.currentUserId}/followers`) }

// === 设置 ===
const fontOptions = [
  { value: 'small', label: '小' },
  { value: 'medium', label: '中' },
  { value: 'large', label: '大' },
]

const myAlbums = computed(() => {
  return settingsStore.getMyAlbumsWithPrivacy()
})

function setAlbumPrivacy(albumId, visibility) {
  settingsStore.setAlbumVisibility(albumId, visibility)
}

function setAlbumAnnotation(albumId, show) {
  settingsStore.setAlbumAnnotations(albumId, show)
}
</script>

<style scoped>
/* ===== 主页背景墙（含头像/昵称/标签） ===== */
.profile-cover {
  position: relative;
  width: 100%;
  min-height: 260px;
  background-color: cyan;
  background-size: cover;
  background-position: center;
  margin: -16px 0 0 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 20px;
  overflow: hidden;
}

.cover-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 30%,
    rgba(0, 0, 0, 0.05) 50%,
    rgba(0, 0, 0, 0.45) 100%
  );
  pointer-events: none;
}

/* 编辑按钮 */
.cover-edit-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  z-index: 2;
  transition: background 0.2s;
}

.cover-edit-btn:hover { background: rgba(0, 0, 0, 0.7); }

/* 头像 + 昵称 + 标签 —— 压在展示墙上 */
.cover-hero {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.hero-avatar-wrapper {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  background: var(--color-hover);
  cursor: pointer;
  position: relative;
}

.hero-avatar-wrapper:hover .hero-avatar-overlay {
  opacity: 1;
}

.hero-avatar-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
  color: #fff;
  font-size: 24px;
}

.hero-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 36px;
  font-weight: 700;
  color: var(--color-text-secondary);
}

.hero-nickname {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.hero-tag-chip {
  padding: 3px 12px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* ===== 关注/粉丝 ===== */
.mp-stats {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.stat-item.clickable { cursor: pointer; padding: 8px; border-radius: var(--radius-md); }
.stat-item.clickable:hover { background: var(--color-hover); }
.stat-num { font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
.stat-label { font-size: 13px; color: var(--color-text-secondary); }
.stat-divider { width: 1px; height: 36px; background: var(--color-border); }

/* ===== 信息区 ===== */
.mp-section {
  margin: 28px 0;
}

.mp-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border-light);
}

.info-grid { display: flex; flex-direction: column; gap: 10px; }

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.info-label { font-size: 14px; color: var(--color-text-secondary); }
.info-value { font-size: 15px; font-weight: 500; }

/* ===== 表单 ===== */
.pwd-form, .edit-form { display: flex; flex-direction: column; gap: 10px; }
.pwd-form label, .edit-form label { font-size: 13px; font-weight: 600; color: var(--color-text-secondary); }
.avatar-edit-row { display: flex; gap: 8px; align-items: center; }

.input {
  padding: 10px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 15px;
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s;
}

.input:focus { border-color: var(--color-accent); }

.file-input-hidden { display: none; }

.btn-upload {
  padding: 8px 16px;
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--color-accent);
  cursor: pointer;
  background: var(--color-surface);
  transition: all 0.15s;
}

.btn-upload:hover { border-color: var(--color-accent); background: rgba(0, 113, 227, 0.04); }

.error-msg {
  padding: 10px 14px;
  background: rgba(255, 59, 48, 0.08);
  color: var(--color-danger);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
}

.success-msg {
  padding: 10px 14px;
  background: rgba(52, 199, 89, 0.08);
  color: var(--color-success);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
}

.btn-save {
  padding: 10px 20px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  align-self: flex-start;
}

.btn-save:hover { background: var(--color-accent-hover); }

/* ===== 黑名单 ===== */
.user-list { display: flex; flex-direction: column; gap: 8px; }
.user-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.user-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--color-text);
}

.user-name { font-size: 15px; font-weight: 500; }

.btn-unblock {
  padding: 6px 14px;
  border: 1px solid var(--color-danger);
  color: var(--color-danger);
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 500;
  min-height: auto;
  min-width: auto;
}

.btn-unblock:hover { background: rgba(255, 59, 48, 0.06); }

/* ===== 设置 ===== */
.settings-list { display: flex; flex-direction: column; }
.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  cursor: pointer;
  border-bottom: 1px solid var(--color-border-light);
  font-size: 15px;
}

.setting-item:hover { color: var(--color-accent); }
.setting-detail { padding: 12px 16px; background: var(--color-hover); border-radius: var(--radius-sm); margin: 8px 0; }
.toggle-arrow { font-size: 12px; color: var(--color-text-tertiary); }

/* ===== 设置行 ===== */
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-border-light);
}

.setting-row:last-child { border-bottom: none; }

.setting-row-label { font-size: 14px; color: var(--color-text); }

/* ===== 分段控制器（字体大小） ===== */
.segmented-control {
  display: flex;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.seg-btn {
  padding: 6px 14px;
  font-size: 13px;
  color: var(--color-text-secondary);
  border-right: 1px solid var(--color-border);
  min-height: 32px;
  min-width: 36px;
  background: transparent;
  transition: all 0.15s;
}

.seg-btn:last-child { border-right: none; }

.seg-btn.active {
  background: var(--color-accent);
  color: #fff;
}

/* ===== 下拉选择（语言） ===== */
.select-field {
  padding: 6px 10px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 14px;
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  min-height: 36px;
}

.select-field:focus { border-color: var(--color-accent); }

/* ===== 开关（夜间模式 / 隐私） ===== */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 28px;
  cursor: pointer;
}

.toggle-switch.small { width: 40px; height: 24px; }

.toggle-switch input { opacity: 0; width: 0; height: 0; }

.toggle-slider {
  position: absolute;
  inset: 0;
  background: var(--color-border);
  border-radius: 28px;
  transition: background 0.2s;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}

.toggle-switch.small .toggle-slider::before {
  width: 18px;
  height: 18px;
  top: 3px;
  left: 3px;
}

.toggle-switch input:checked + .toggle-slider { background: var(--color-accent); }

.toggle-switch input:checked + .toggle-slider::before {
  transform: translateX(20px);
}

.toggle-switch.small input:checked + .toggle-slider::before {
  transform: translateX(16px);
}

/* ===== 隐私相册卡片 ===== */
.privacy-hint { font-size: 13px; color: var(--color-text-secondary); margin-bottom: 12px; }

.no-albums { text-align: center; padding: 16px; }

.privacy-album-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  margin-bottom: 8px;
  background: var(--color-surface);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-sm);
  gap: 12px;
}

.album-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.album-icon { font-size: 20px; flex-shrink: 0; }

.album-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.album-meta strong {
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.privacy-toggles {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}

.privacy-toggle-row {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
}

/* ===== 展墙编辑弹窗 ===== */
.cover-editor { display: flex; flex-direction: column; gap: 14px; }

.cover-preview {
  width: 100%;
  height: 160px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-hover);
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.range-input { width: 100%; accent-color: var(--color-accent); }

.cover-editor-actions { display: flex; gap: 10px; flex-wrap: wrap; }

.cover-history h4 { font-size: 14px; font-weight: 600; margin-bottom: 10px; }

.history-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  max-height: 220px;
  overflow-y: auto;
}

.history-empty { grid-column: span 4; text-align: center; padding: 24px; }

.history-thumb {
  aspect-ratio: 1;
  border-radius: var(--radius-sm);
  overflow: hidden;
  cursor: pointer;
  border: 3px solid transparent;
  transition: border-color 0.15s;
  background: var(--color-hover);
}

.history-thumb:hover { opacity: 0.85; }
.history-thumb.selected { border-color: var(--color-accent); }

.history-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

.btn-cancel {
  padding: 8px 18px;
  border-radius: var(--radius-full);
  font-size: 14px;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
}

.btn-confirm {
  padding: 8px 18px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
}

.btn-confirm:hover { background: var(--color-accent-hover); }

/* ===== 头像预览编辑按钮 ===== */
.preview-edit-banner {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  gap: 10px;
}

.btn-edit-avatar {
  padding: 10px 24px;
  background: var(--color-accent);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(0,0,0,0.3);
  min-height: auto;
}

/* ===== 头像编辑弹窗 ===== */
.avatar-editor { display: flex; flex-direction: column; gap: 14px; }

.avatar-editor-preview {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto;
  background: var(--color-hover);
  border: 3px solid var(--color-border);
}

.avatar-editor-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-avatar-placeholder.large {
  font-size: 48px;
}

.avatar-thumb {
  border-radius: 50% !important;
}

@media (max-width: 767px) {
  .profile-cover { min-height: 220px; padding-bottom: 16px; }
  .hero-avatar-wrapper { width: 72px; height: 72px; }
  .hero-nickname { font-size: 20px; }
  .mp-stats { padding: 12px 0; }
  .stat-num { font-size: 20px; }
  .mp-section { margin: 22px 0; }
  .mp-section h3 { font-size: 15px; }
  .input { font-size: 16px; min-height: 44px; }
  .btn-save { font-size: 14px; min-height: 44px; }
  .history-grid { grid-template-columns: repeat(3, 1fr); }
}
</style>
