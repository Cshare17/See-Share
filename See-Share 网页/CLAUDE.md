# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**See-Share** — 基于 Django + Vue 3 的摄影作品集社交平台。当前处于**纯前端 Mock 开发阶段**，所有数据持久化到 localStorage，尚未接入 Django API。

## 常用命令

```bash
# === 前端 ===
cd "See-Share 网页/frontend"
npm run dev        # Vite 开发服务器 → http://seeshare.local:5173
npm run build      # 生产构建 → dist/
npm run preview    # 预览生产构建

# === 后端 Django ===
cd "See-Share 网页"
source .venv/Scripts/activate
python -u manage.py runserver --noreload 127.0.0.1:8000  # --noreload 是 Windows 必须的，否则 StatReloader 卡死
python manage.py check    # 系统检查
python manage.py migrate  # 数据库迁移
```

## 访问地址

| 服务 | URL |
|------|-----|
| 前端 | `http://seeshare.local:5173` |
| Django API | `http://127.0.0.1:8000/api/` |
| 后台管理 | `http://127.0.0.1:8000/admin/` |

### hosts 配置

`C:\Windows\System32\drivers\etc\hosts` 中已添加：
```
127.0.0.1  seeshare.local
```

### 超级管理员

用户名 `Cshare17`，密码 `Gaogang520`

## 架构概览

```
See-Share 网页/
├── manage.py
├── .venv/                          # Python 虚拟环境
├── see_share_project/              # Django 项目配置
│   ├── settings.py
│   └── urls.py
├── main/                           # Django 应用（models.py 尚未定义模型）
│   ├── urls.py
│   └── views.py
└── frontend/                       # Vue 3 SPA
    ├── vite.config.js              # @ 别名 + proxy(/api,/admin,/static)→:8000 + allowedHosts
    ├── index.html                  # PWA meta 标签已就绪
    ├── src/
    │   ├── main.js                 # createApp → Pinia → Router → mount
    │   ├── App.vue                 # NavBar + router-view + Toast + initMockData()
    │   ├── style.css               # CSS 变量驱动的苹果极简设计系统 + 夜间模式类
    │   ├── router/index.js         # 15 条路由
    │   ├── stores/                 # 5 个 Pinia store
    │   │   ├── user.js             # 认证/关注/黑名单/粉丝统计
    │   │   ├── posts.js            # 帖子 CRUD / 点赞 / 评论投票 / 收藏 / 转发 / Top5
    │   │   ├── messages.js         # 通知 / 私信
    │   │   ├── albums.js           # 相册 CRUD / 照片 CRUD / 排序 / 隐私
    │   │   └── settings.js         # 字体 / 语言 / 夜间模式 / 相册隐私
    │   ├── mock/index.js           # 3 个 mock 用户 + 3 篇帖子 + 关注关系
    │   ├── views/                  # 13 个页面组件
    │   └── components/
    │       ├── common/             # Avatar / ImagePreview / ImageUploader / Modal / NavBar / Toast / PrivacySettings
    │       ├── community/          # PostCard / PostActions / FollowButton / CommentList / ImageGrid
    │       ├── album/              # AlbumFolder / PhotoCard / SortControls
    │       └── messages/           # MessageItem
    └── package.json
```

## 路由表（15 条）

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | `Community.vue` | 社区首页（帖子流 + FAB） |
| `/community` | → `/` | 重定向 |
| `/community/create` | `CreatePost.vue` | 发帖（≤16张图片） |
| `/community/:id` | `PostDetail.vue` | 帖子详情 + 全部评论 |
| `/following` | `Following.vue` | 关注的博主动态 |
| `/messages` | `Messages.vue` | 通知 + 私信 |
| `/messages/:userId` | `Messages.vue` | 与某用户私信 |
| `/exhibits` | `MyExhibits.vue` | 个人作品时间线（6 维数据） |
| `/album` | `CloudAlbum.vue` | 云相册文件夹列表 |
| `/album/:id` | `AlbumDetail.vue` | 相册内照片网格 |
| `/login` | `Login.vue` | 登录/注册 |
| `/profile` | `MyProfile.vue` | 个人设置页 |
| `/user/:id` | `UserProfile.vue` | 他人主页 |
| `/user/:id/followers` | `FollowList.vue` | 粉丝列表 |
| `/user/:id/following` | `FollowList.vue` | 关注列表 |

## Pinia Store（5 个，全部 localStorage 持久化）

### user.js — 用户系统
- 注册必填：`username`、`password`、`nickname`（昵称）、`email`
- 关注系统：`allFollowMap: { [userId]: [关注的ID列表] }` → 全局关注关系表
- 黑名单：`blockedIds[]`，`toggleBlock()` 会自动取消关注
- 关键方法：`displayName(user)` 返回昵称，`getFollowerCount/getFollowingCount` 遍历 allFollowMap 精确计算

### posts.js — 帖子与互动
- 发帖：图片通过 `FileReader.readAsDataURL()` 转 Base64，上限 16 张
- 评论投票：`toggleCommentVote()` 支持互斥投票（点一个方向自动取消另一个）
- 热度排序：`getTopComments(postId, limit=5)` 按 `upvotes - downvotes` 排序
- 黑名单过滤：`communityPosts` 计算属性自动排除 blockedIds 用户的帖子

### messages.js — 消息系统
- 通知类型：`like | comment | follow | forward`
- 私信 key 格式：`[uid1, uid2].sort().join('_')` 保证双向一致

### albums.js — 云相册
- 隐私双层：`visibility: 'public'|'private'` + `showAnnotations: boolean`
- 排序：支持 `name` / `createdAt` + `asc` / `desc`

### settings.js — 用户偏好设置
- 通用：字体大小（小/中/大）、语言（中/英）、夜间模式
- 隐私：相册公开/私密切换、批注可见切换
- `applyAll()` 在 App.vue `onMounted` 时调用，将偏好应用到 DOM

## 关键设计决策

1. **数据流**：Mock 模式 — `initMockData()` 在 `App.vue onMounted` 时调用，检测 `localStorage.getItem('ss_users')` 为空时写入 3 个用户 + 3 篇帖子 + 关注关系到 localStorage，同时同步到 Pinia 内存。

2. **图片处理**：所有用户上传图片以 Base64 存入 localStorage。`ImageUploader.vue` 支持点击选择 + 拖拽上传。Mock 图片来自 `picsum.photos`（CC0）。

3. **图片全屏预览**：`ImagePreview.vue` 组件 — 点击任意图片打开全屏遮罩，支持滚轮缩放（1%~200%，以鼠标位置为中心）、拖拽移动、双击切换 1×/1.5×、左右箭头切换、页码。所有涉及图片的视图（PostCard、MyExhibits、MyProfile、UserProfile、AlbumDetail）均已接入。

4. **移动端适配**：Mobile-first 响应式。桌面端顶部导航栏，移动端底部 TabBar（5 个入口）。`safe-area-inset-*` 适配刘海屏，`100dvh` 动态视口高度，44pt 最小触摸区域。

5. **设计系统**：无 UI 框架，手写 CSS 变量（定义在 `style.css`），苹果极简风格。夜间模式通过 `.night-mode` 类切换全套 CSS 变量。

6. **Django 6.0 兼容**：SimpleUI 必须用 `'simpleui.apps.SimpleApp'`（完整 AppConfig 路径），不能用 `'simpleui'`。`default_app_config` 在 Django 6.0 中已移除。
