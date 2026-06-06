# 🎵 Phantom FM

> 一台完全由 AI 驱动的网络电台 —— AI DJ · 虚拟听众 · 四大主题频率 · Braun 复古设计
>
> An immersive AI-powered internet radio station — with a living AI DJ, virtual audience, and retro Braun-design aesthetic.

Phantom FM is a full-stack web radio experience. Tune into one of four distinct stations, listen to real music streamed from Netease Cloud Music (with YouTube fallback), and hear AI DJ Claudio introduce every song in character. A simulated audience chatroom makes the station feel alive — 26 AI-powered virtual personas react to the music and chat with you in real time.

**GitHub:** https://github.com/xmengLIU/PhantomFM

---

## 🚪 启动流程 | Startup Flow

打开 `http://localhost:3000` 后，首先看到的是一个**启动选择页**：

```
┌──────────────────────────────────────┐
│          PHANTOM FM                  │
│   你的 AI 私人电台                    │
│                                      │
│  ✅ 已登录网易云 / ⚠ 未登录          │
│                                      │
│  [🎵 登录网易云音乐]                  │
│  解锁完整曲库 · VIP 会员无损音质      │
│              ── or ──                │
│  [🎧 直接打开 Phantom FM]            │
│  YouTube 降级方案也能播              │
└──────────────────────────────────────┘
```

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 启动选择页 | 自动检测网易云登录状态；选择登录或直接进入 |
| `/login` | QR 码扫码页 | 实时生成 QR 码，浏览器端自动轮询，扫码后自动跳转 |
| `/app` | Phantom FM 主应用 | 完整的 AI 电台体验 |
| `/check-cookie` | API | 返回 `{ hasCookie: true/false }` 供前端判断 |

---

## ✨ 功能 | Features

### 📻 四大主题电台 | Four Themed Radio Stations

| 频率 | 名称 | 风格 | 氛围 |
|------|------|------|------|
| **88.1** | Cozy Jazz Cafe | 温暖爵士 | 咖啡、雨声、旧书、经典萨克斯 |
| **94.5** | Neon Grid Synthwave | 合成波 | 霓虹、悬浮车、赛博朋克 2099 |
| **98.1** | Metro Pop Energy | 流行能量 | 舞曲、K-pop、榜单热门 |
| **107.7** | Lo-Fi Study Haven | 低传真自习 | 学习节拍、指弹吉他、ASMR 放松 |

每个电台 **10 首歌曲**，共 40 首，通过 `/api/proxy/audio` 实时流式播放。

### 🎙️ AI DJ Claudio
- **Moonshot API** (`moonshot-v1-8k`) 实时生成 DJ 串词
- 每首歌之间自动触发过渡：音乐淡出 → DJ 开口 → 介绍下一首 → 音乐淡入
- **Volcengine TTS**（字节跳动）语音合成，三款可选音色：
  - **Nadia** — 女声 · 感性
  - **Tim** — 男声 · 深沉
  - **Dacey** — 女声 · 温暖
- 每个电台 DJ 有独立人格（深沉男中音 / 赛博机械嗓 / 高能快嘴 / 柔软耳语）
- 中英双语能力，打字机效果字幕同步

### 💬 AI 虚拟听众聊天室 | Live AI Chatroom
- **26 个虚拟听众**（每电台 6 个专属 + 2 个漫游），各有独特人格和说话风格
- 三种触发模式：
  - **Seed（种子）** — 切换电台时涌入欢迎消息
  - **User Message（用户消息）** — 真人发言后 AI 回复
  - **Ambient（环境）** — 每 18–45 秒自动闲聊，保持聊天室活跃
- Fallback 兜底消息确保聊天室永不"死寂"
- 键入指示器（三个橙色弹跳点）

### 📞 实时点歌 & 智能歌单 | Voicemail & Smart Playlist
- 切换到 **CALL** 标签页，输入点歌留言
- 点击 **Send Voicemail** → DJ Claudio 实时中断音乐，在广播中念出并回应
- 点击 **Generate Smart Playlist** → AI 生成 6–8 首专属歌单
- 每首歌自动验证可播性（网易云优先 → YouTube 降级）

### 🎨 Braun 复古工业设计 | Retro Braun Design
- Dieter Rams 风格：灰色基调 + 信号橙 (#FF5F00) 点缀
- 动态卡带播放器（播放时转轮旋转，显示歌曲标签）
- 实时音频可视化（频谱柱状图，按电台切换颜色）
- 模拟调谐旋钮（滑动调谐，自动吸附电台）
- STEREO / MUTE 滑动开关
- 所有按钮点击播放真实鼠标音效

---

## 🎵 音乐流媒体管线 | Music Streaming Pipeline

```
浏览器请求 → /api/proxy/audio?query=...
                │
                ├── 1. song_url_v1（lossless → exhigh → higher → standard）
                │      └── 需要网易云 Cookie · 完整支持 VIP 会员音质
                │
                ├── 2. song_url（经典 API，br=320000）
                │      └── 兜底方案
                │
                └── 3. yt-dlp YouTube 搜索
                       └── 无 Cookie 时的降级方案
```

### 网易云鉴权 | Netease Authentication

| 方式 | 说明 |
|------|------|
| **启动选择页扫码** | 打开 `/` → 点击"登录网易云音乐" → 扫码 → 自动跳转 |
| **环境变量** | 在 `.env` 中设置 `NETEASE_COOKIE=MUSIC_U=xxx; __csrf=xxx` |
| **无鉴权模式** | 歌曲通过 YouTube 降级播放（稍慢，但功能完整） |

Cookie 保存到 `data/netease/local.config.json`，下次启动自动复用。

---

## 🏗️ 架构 | Architecture

```
┌──────────────────────────┐     ┌──────────────────────────────────┐
│   React 19 + Vite        │     │   Express Server (port 3000)      │
│   Braun Design UI        │◄───►│                                    │
│                          │     │   GET  /         启动选择页        │
│   • TapePlayer.tsx       │     │   GET  /login    QR 扫码页         │
│   • Visualizer.tsx       │     │   GET  /app      主应用            │
│   • ChatroomTyping.tsx   │     │                                    │
│   • App.tsx (main)       │     │   POST /api/dj/generate-script     │
│   • data.ts              │     │   POST /api/tts                    │
│   • types.ts             │     │   GET  /api/proxy/audio            │
└──────────────────────────┘     │   POST /api/chatroom/generate      │
                                 │   POST /api/voicemail              │
                                 │   POST /api/music/resolve           │
                                 │   GET  /api/netease/*              │
                                 │   GET  /api/netease/qr-check       │
                                 │   GET  /check-cookie               │
                                 └──────────┬─────────────────────────┘
                                            │
              ┌─────────────────────────────┼─────────────────────────┐
              │                             │                         │
        ┌─────▼─────┐    ┌─────────────────▼──────────┐   ┌──────────▼──────────┐
        │  Moonshot  │    │  Volcengine TTS             │   │  NeteaseCloud       │
        │  API       │    │  (ByteDance Speech)         │   │  Music API v4.32    │
        │  DJ + Chat │    │  缓存到 cache/tts/          │   │  song_url_v1        │
        └───────────┘    └────────────────────────────┘   │  QR 扫码登录         │
                                                          └──────────┬───────────┘
                                                                     │
                                                            ┌────────▼──────────┐
                                                            │  yt-dlp (YouTube) │
                                                            │  Python 降级方案   │
                                                            └───────────────────┘
```

---

## 📁 项目结构 | Project Structure

```
phantom-fm/
├── server.ts                   # Express 后端 · 全部 API 路由 + 启动页
├── index.html                  # Vite SPA 入口
├── public/
│   ├── landing.html            # 启动选择页（/）
│   └── click.mp3               # UI 按钮点击音效
├── src/
│   ├── main.tsx                # React 入口
│   ├── App.tsx                 # 主应用组件
│   ├── types.ts                # TypeScript 类型定义
│   ├── data.ts                 # 电台配置、歌曲列表、虚拟用户
│   ├── index.css               # Tailwind CSS v4 + Braun 风格
│   └── components/
│       ├── TapePlayer.tsx      # 动态卡带播放器
│       ├── Visualizer.tsx      # 实时音频可视化
│       └── ChatroomTyping.tsx  # "正在输入..."指示器
├── lib/
│   ├── netease-session.ts      # Cookie 鉴权 · QR 登录 · 持久化
│   ├── netease.ts              # 网易云搜索 · song_url_v1 多级解析
│   ├── music.ts                # yt-dlp YouTube 降级
│   └── tts.ts                  # 火山引擎 TTS 合成（带缓存）
├── data/netease/               # Cookie · QR 码（gitignored）
├── cache/tts/                  # TTS 音频缓存（gitignored）
├── package.json                # phantom-fm · 依赖与脚本
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
├── README.md
└── INTRODUCTION.md             # 中英双语详细电台介绍
```

---

## 🚀 快速开始 | Getting Started

### 环境要求 | Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.8（yt-dlp 需要）
- **Moonshot API Key**（[console.moonshot.cn](https://console.moonshot.cn)）
- **Volcengine TTS Key**（[console.volcengine.com](https://console.volcengine.com)）
- （可选）**网易云音乐** 账号（解锁完整 VIP 曲库）

### 1. 克隆项目并安装依赖 | Clone & Install

```bash
git clone https://github.com/xmengLIU/PhantomFM.git
cd PhantomFM
npm install
pip install yt-dlp
```

### 2. 配置 API 密钥 | Configure API Keys

```bash
cp .env.example .env
```

编辑 `.env`，填入你的密钥：

```env
MOONSHOT_API_KEY=your_moonshot_key_here
VOLCENGINE_TTS_API_KEY=your_volcengine_tts_key_here
VOLCENGINE_TTS_RESOURCE_ID=volc.service_type.10029
VOLCENGINE_TTS_VOICE_TYPE=en_female_nadia_tips_emo_v2_mars_bigtts
```

### 3. 启动服务器 | Start Server

```bash
npm run dev
```

看到以下输出表示启动成功：

```
🎵 Phantom FM Server → http://localhost:3000
```

### 4. 打开网页 | Open in Browser

在浏览器地址栏输入：

> **http://localhost:3000**

你会先看到**启动选择页**：

| 选项 | 点击后 |
|------|--------|
| **🎵 登录网易云音乐** | 跳转 `/login` → 扫码 → 自动进入主应用 |
| **🎧 直接打开 Phantom FM** | 跳过登录，进入主应用（YouTube 降级播放） |

> 💡 登录网易云后，VIP 会员歌曲可以无损播放。不登录也能听，只是部分歌曲走 YouTube 降级（稍慢几秒）。

---

## 🎛️ UI 控件 | UI Controls

| 控件 | 功能 |
|------|------|
| **Play/Pause** | 播放 / 暂停 |
| **Skip** | 触发 DJ 过渡 → 下一首 |
| **Station Presets (1–4)** | 切换电台（模拟调谐动画） |
| **Mute Toggle** | 静音 / 恢复 |
| **Volume Slider** | 音量调节 |
| **STEREO Toggle** | 滑动开关（装饰性） |
| **DJ Voice Selector** | 切换 DJ 音色 |

所有按钮点击有真实鼠标音效反馈。

---

## 📡 API 端点 | API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | 启动选择页（检测登录状态） |
| `GET` | `/login` | QR 码扫码登录页（实时生成 + 自动轮询） |
| `GET` | `/app` | Phantom FM 主应用 |
| `GET` | `/check-cookie` | 返回 `{ hasCookie }` |
| `GET` | `/api/netease/qr-check?key=` | QR 登录轮询（扫码后自动保存 Cookie） |
| `POST` | `/api/dj/generate-script` | 生成 DJ 过渡串词 |
| `POST` | `/api/tts` | 合成 DJ 语音 |
| `GET` | `/api/tts/:filename` | 获取缓存的 TTS 音频 |
| `GET` | `/api/proxy/audio?query=` | 流式播放音频（网易云 → YouTube） |
| `POST` | `/api/music/resolve` | 批量解析歌曲 URL |
| `POST` | `/api/chatroom/generate` | 生成 AI 聊天室消息 |
| `POST` | `/api/voicemail` | 处理点歌留言 + 生成歌单 |
| `GET` | `/api/netease/search?q=` | 搜索网易云曲库 |
| `GET` | `/api/netease/url?id=` | 获取网易云音频流 URL |

---

## 🔧 构建 & 生产 | Build & Production

```bash
npm run build   # Vite 前端 + esbuild 后端 → dist/
npm start       # node dist/server.cjs
```

---

## 🛠️ 技术栈 | Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 · TypeScript · Tailwind CSS v4 |
| **Build** | Vite 6 (dev) · esbuild (prod) |
| **Backend** | Express 4 · tsx (dev runtime) |
| **AI DJ & Chat** | Moonshot API (`moonshot-v1-8k`) |
| **TTS** | Volcengine (ByteDance) Speech TTS |
| **Music Source** | NeteaseCloudMusicApi v4.32 (CJS) · yt-dlp |
| **Music Quality** | `song_url_v1` — lossless / exhigh / higher / standard |
| **Icons** | Lucide React |
| **Auth** | 网易云 Cookie · QR 码扫码 · `local.config.json` 持久化 |

---

## 🐛 修复记录 | Fixes Applied

1. **Skip 按钮堆叠** — 添加 `isDJOnAir \|\| isGeneratingScript` 守卫
2. **电台预设闪烁** — `tuningTimeoutRef` + `clearTimeout` 防抖
3. **Play/Pause 闭包过期** — `isPlaying` → `isPlayingRef.current`
4. **Smart Playlist 崩溃** — `newSongs` → `playableSongs`
5. **tuneToStation 自动播放** — 仅当 `isPlayingRef.current` 时触发 DJ 介绍
6. **Audio src 闪烁** — 条件更新避免不必要重载
7. **NeteaseCloudMusicApi 导入** — CJS 包，必须 `import Ncm from "NeteaseCloudMusicApi"`
8. **调谐延迟** — 1400ms → 800ms；DJ 介绍延迟 500ms → 300ms
9. **VIP 歌曲无法播放** — `song_url` → `song_url_v1`（lossless/exhigh/higher/standard 四级回退）
10. **启动页缺失** — 新增 `/` 启动选择页 + `/login` QR 扫码页 + `/api/netease/qr-check`

---

## 📄 License

Apache-2.0
