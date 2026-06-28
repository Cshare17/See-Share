#项目 CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**黑金怀表（Black-Gold Pocket Watch）** — 基于 Electron 的半透明无边框桌面小工具，模拟复古机械怀表 UI。三种模式：🕐 当前时间 / ⏳ 倒计时 / ⏱ 计时（秒表+记次）。

## 常用命令

```bash
npm start          # 启动 Electron 应用
```

## 架构概览

```
main.js          — Electron 主进程：创建 BrowserWindow（460×620，透明无边框，置顶）
preload.js       — contextBridge 暴露 electronAPI（minimize / close）给渲染进程
renderer.js      — 渲染进程：Canvas 绘制表盘 + 三种模式的业务逻辑 + 计时器状态机
index.html       — 界面骨架 + 完整内联 CSS（黑金主题，罗马数字刻度）
package.json     — 入口 main.js，仅 electron 为 devDependency
```

### 进程通信

- 渲染→主进程：通过 `preload.js` 暴露的 `window.electronAPI.minimize()` / `close()`，IPC 通道为 `window-minimize` / `window-close`
- `nodeIntegration: false` + `contextIsolation: true`（安全最佳实践）

### 渲染进程关键状态

`renderer.js` 全局状态变量：
- `mode`: `'clock'` | `'countdown'` | `'stopwatch'`
- 倒计时：`cdTotalMs`, `cdRemainingMs`, `cdRunning`, `cdAlarmFlash` / `cdAlarmCount`（闹钟闪烁 12 个半周期）
- 秒表：`swRunning`, `swElapsedMs`, `swLaps[]`（每圈含 `lapMs` 和 `cumulativeMs`）

主循环 `render(timestamp)` 通过 `requestAnimationFrame` 驱动，根据 `mode` 分别调用 `drawClockHands()` / `drawCountdownProgress()` / `drawStopwatchProgress()`。

### 依赖项（dependencies）

| 包 | 用途 |
|---|---|
| `electron` | 桌面框架 |
| `adm-zip` | ZIP 压缩/解压 |
| `docx` | 创建 DOCX 文档 |
| `mammoth` | DOCX → HTML 转换 |
| `jimp` | 图片处理 |
| `tesseract.js` | OCR 文字识别 |

## 用户偏好

- **语言**：尽量使用中文输出，技术专有名词保留英文
- **缺失模块处理**：当任务因缺少 skills 或 MCP 无法完成时，明确指出所需组件及安装方式

## 已创建的 AI 助理（Agent）

根据 `构想.md`，以下 agent 已通过 `/agents` 创建：

| Agent | 用途 |
|---|---|
| `academic-assistant-nus` | NUS 应用经济学研究生学术支持：DET 备考、阅读总结、论文撰写、文献检索 |
| `financial-news-briefing` | 日常金融新闻简报（股票/证券/校招/国际/摄影），新闻收藏夹管理 |
| `fitness-weight-loss-coach` | 两个月减肥计划（170→130斤）：每周健身+饮食规划，根据每日空腹体重调整 |
| `travel-planner-agent` | 旅行攻略：海边度假/摄影出片，整合多平台（大众点评/抖音/小红书/B站），生成地图标注行程 |
| `casual-chat-companion` | 日常闲聊及琐碎话题 |

## DOCX 文档格式设置

生成 `.docx` 文档时使用以下排版规范（通过 `docx` npm 库实现）：

| 层级 | 字体 | 字号 | 字重 | 行距 | 颜色 |
|------|------|------|------|------|------|
| 文章主标题 | 微软雅黑 (Microsoft YaHei) | 22pt | Bold | 1.5 | 默认 |
| 一级标题 | 微软雅黑 (Microsoft YaHei) | 16pt | Bold | 1.5 | 默认 |
| 二级标题 | 黑体 (SimHei) | 14pt | Bold | 1.5 | 按语义着色（好评绿/差评红/中立金） |
| 三级标题 | 宋体 (SimSun) | 13pt | Bold | 1.5 | 按语义着色 |
| 正文 | 华文仿宋 (STFangsong) | 12pt | Regular | 1.5 | 默认（引言用斜体，来源引用用 #888888） |
| 表格内容 | 华文仿宋 (STFangsong) | 12pt | Regular | 1.5 | 默认（表头用宋体 Bold + 金色在深色底上） |

### 代码实现要点

- `line: 360, lineRule: 'auto'` 表示 1.5 倍行距（360 = 240 × 1.5，单位是 240 分之一行高）
- 字号单位是 half-points：12pt = 24 half-points，16pt = 32 half-points，以此类推
- 默认字体通过 `styles.default.document.run` 设置，避免每个 TextRun 重复指定
- 默认段落行距通过 `styles.default.document.paragraph` 设置

## MCP 服务器

| 连接 ID | 说明 |
|---|---|
| `context7-mcp` | Context7 — 查询最新库/框架文档和代码示例 |

使用方式：
```bash
smithery tool call context7-mcp resolve-library-id '{"query": "...", "libraryName": "..."}'
smithery tool call context7-mcp query-docs '{"libraryId": "/org/project", "query": "..."}'
```
