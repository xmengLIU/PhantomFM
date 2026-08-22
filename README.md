# 🎵 Phantom FM

> 一台完全由 AI 驱动的网络电台 —— AI DJ · 虚拟听众 · 四大主题频率 · Braun 复古设计
>
> An immersive AI-powered internet radio station — with a living AI DJ, virtual audience, and retro Braun-design aesthetic.

**GitHub:** [https://github.com/xmengLIU/PhantomFM](https://github.com/xmengLIU/PhantomFM)

---

## ✨ 功能 | Features

### 📻 四大主题电台 | Four Themed Stations

| 频率 | 名称 | 风格 | 氛围 |
|------|------|------|------|
| **88.1** | Cozy Jazz Cafe | 温暖爵士 | 咖啡、雨声、经典萨克斯 |
| **94.5** | Neon Grid Synthwave | 合成波 | 霓虹灯、赛博朋克 2099 |
| **98.1** | Metro Pop Energy | 流行能量 | 舞曲、K-pop、榜单热门 |
| **107.7** | Lo-Fi Study Haven | 低传真自习 | 学习节拍、放松 ASMR |

### 🎙️ AI DJ Claudio
- **DeepSeek API** 实时生成 DJ 串词，每首歌曲间自动过渡
- **Volcengine TTS**（字节跳动）语音合成，2 款可选音色：**Dacey**（女声·温暖）/ **Tim**（男声·深沉）
- 音乐淡出 → DJ 开口 → 介绍下一首 → 音乐淡入，完整电台过渡体验
- 打字机效果字幕同步，On-Air / Power 指示灯实时反馈

### 💬 AI 虚拟听众聊天室 | Live Chatroom
- 26 个 AI 虚拟听众，各有独特人格和说话风格
- 三种触发模式：**Seed**（切台欢迎） / **User Message**（回复用户） / **Ambient**（定时闲聊）
- 动态打字指示器，聊天室永不"死寂"

### 📞 Voicemail & Smart Playlist
- **Voicemail**：输入留言 → DJ 实时中断音乐，在广播中念出并回应
- **Smart Playlist**：用自然语言描述心情 → AI 生成专属歌单（真实可播歌曲）
- 每首歌自动验证可播性，三路音源降级保证可用

### 🎨 复古工业设计 | Braun-Inspired UI
- Dieter Rams 风格：暗黑基调 + 信号橙 (#FF4D00) 点缀
- **StationDial** — FM 模拟调谐刻度盘，橙色指针动画
- **CassetteTape** — 动态卡带机，播放时双转轮旋转，歌曲标签实时更新
- **Visualizer** — 实时音频频谱柱状图，按电台切换配色
- 所有按钮点击播放真实收音机杂音音效

---

## 🎵 音乐流媒体管线 | Audio Pipeline

```
浏览器请求 → /api/proxy/audio?query=...
                │
                ├── 1. 网易云音乐 (song_url_v1: lossless → exhigh → higher → standard)
                │      └── 需 Cookie · VIP 无损音质
                │
                ├── 2. QQ 音乐 (getMusicPlay)
                │      └── 需 Cookie · 高音质
                │
                └── 3. yt-dlp YouTube 搜索
                       └── 无 Cookie 时的降级方案
```

### 登录方式 | Authentication

| 平台 | 入口 | 说明 |
|------|------|------|
| **网易云音乐** | 首页 `[登录网易云音乐]` 或 `/login` | QR 码扫码，扫码后自动跳转 |
| **QQ 音乐** | 首页 `[登录 QQ 音乐]` 或 `/qq-login` | QR 码扫码，扫码后自动跳转 |
| **环境变量** | `.env` 中设置 `NETEASE_COOKIE` / `QQ_COOKIE` | 跳过扫码，直接使用 |
| **无登录** | 首页 `[直接打开 Phantom FM]` 或 `/app` | YouTube 降级播放 |

Cookie 持久化到 `data/netease/local.config.json` 和 `data/qq/local.config.json`。

---

## 🏗️ 架构 | Architecture

```
┌──────────────────────────┐     ┌──────────────────────────────────┐
│   React 19 + Vite        │     │   Express Server (port 3000)      │
│   Tailwind CSS v4        │◄───►│                                    │
│                          │     │   GET  /          首页 (双平台登录) │
│   • StationDial.tsx      │     │   GET  /login      网易云 QR 扫码   │
│   • CassetteTape.tsx     │     │   GET  /qq-login   QQ 音乐 QR 扫码 │
│   • Visualizer.tsx       │     │   GET  /app        主应用 SPA      │
│   • LoginScreen.tsx      │     │                                    │
│   • LoginModal.tsx       │     │   POST /api/dj/generate-script     │
│   • ChatroomTyping.tsx   │     │   POST /api/tts                    │
│   • App.tsx (main)       │     │   GET  /api/proxy/audio            │
│   • data.ts              │     │   POST /api/chatroom/generate      │
│   • types.ts             │     │   POST /api/voicemail              │
└──────────────────────────┘     │   POST /api/music/resolve           │
                                 │   POST /api/playlist/extend         │
                                 │   POST /api/quick-prompts           │
                                 │   GET  /api/netease/*              │
                                 │   GET  /api/netease/qr-check       │
                                 │   GET  /api/qq/*                   │
                                 │   GET  /api/qq/qr-check            │
                                 │   GET  /check-cookie               │
                                 │   GET  /health                     │
                                 └──────────┬─────────────────────────┘
                                            │
              ┌─────────────────────────────┼──────────────────────────────┐
              │                             │                              │
        ┌─────▼─────┐    ┌─────────────────▼──────────┐   ┌───────────────▼──────┐
        │  DeepSeek  │    │  Volcengine TTS             │   │  NeteaseCloudMusic  │
        │  API       │    │  (ByteDance Speech)         │   │  API v4.32          │
        │  DJ + Chat │    │  缓存到 cache/tts/          │   │  + QQ Music SDK     │
        └───────────┘    └────────────────────────────┘   │  + yt-dlp YouTube   │
                                                          └──────────────────────┘
```

---

## 📁 项目结构 | Project Structure

```
phantom-fm/
├── server.ts                      # Express 后端 · 全部 API 路由
├── index.html                     # Vite SPA 入口
├── public/
│   ├── landing.html               # 首页 — 双平台登录 + Cookie 检测
│   └── click.mp3                  # 收音机杂音按钮音效
├── src/
│   ├── main.tsx                   # React 入口
│   ├── App.tsx                    # 主应用 · 三区对称布局
│   ├── types.ts                   # TypeScript 类型定义
│   ├── data.ts                    # 电台配置 · 歌曲 · 26 个虚拟用户
│   ├── index.css                  # Tailwind CSS v4 · 暗黑 Braun 风格
│   └── components/
│       ├── StationDial.tsx        # FM 模拟调谐刻度盘
│       ├── CassetteTape.tsx       # 动态卡带播放机
│       ├── Visualizer.tsx         # 实时音频频谱可视化
│       ├── LoginScreen.tsx        # 登录首页组件
│       ├── LoginModal.tsx         # 登录弹窗组件
│       └── ChatroomTyping.tsx     # 聊天室打字指示器
├── lib/
│   ├── netease-session.ts         # 网易云 Cookie · QR 登录 · 持久化
│   ├── netease.ts                 # 网易云搜索 · song_url_v1 多级解析
│   ├── qq-session.ts              # QQ 音乐 Cookie · QR 登录 · 持久化
│   ├── qq.ts                      # QQ 音乐搜索 · getMusicPlay 解析
│   ├── music.ts                   # yt-dlp YouTube 降级方案
│   └── tts.ts                     # 火山引擎 TTS 合成（带本地缓存）
├── data/                          # Cookie 持久化（gitignored）
├── cache/tts/                     # TTS 音频缓存（gitignored）
├── package.json
├── tsconfig.json
├── vite.config.ts
├── Dockerfile
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 快速开始 | Getting Started

### 环境要求 | Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.8（yt-dlp 降级需要）
- **DeepSeek API Key**（[platform.deepseek.com](https://platform.deepseek.com)）
- **Volcengine TTS Key**（[console.volcengine.com](https://console.volcengine.com)）
- （可选）**网易云音乐 / QQ 音乐** 账号（解锁完整 VIP 曲库）

### 1. 克隆并安装 | Clone & Install

```bash
git clone https://github.com/xmengLIU/PhantomFM.git
cd PhantomFM
npm install
pip install yt-dlp
```

### 2. 配置 API 密钥 | Configure

```bash
cp .env.example .env
```

编辑 `.env`，填入你的密钥：

```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
VOLCENGINE_TTS_API_KEY=your_volcengine_tts_key_here
VOLCENGINE_TTS_RESOURCE_ID=volc.service_type.10029
VOLCENGINE_TTS_VOICE_TYPE=en_female_dacey_uranus_bigtts
```

### 3. 启动 | Start

```bash
npm run dev
```

看到以下输出表示成功：

```
🎵 Phantom FM Server → http://localhost:3000
```

### 4. 打开浏览器

> **http://localhost:3000**

- 点击 **登录网易云音乐** 或 **登录 QQ 音乐** → QR 扫码 → 自动进入主应用
- 或点击 **直接打开 Phantom FM** → 跳过登录（YouTube 降级播放）

### 作品集部署 | Portfolio Deployment

作品集推荐部署 **Full 版本**，让面试官体验真实的 AI DJ、语音合成和音乐服务。API Key 只填写在 Railway 的 Variables 中，不放进 GitHub 或压缩包：

```env
NODE_ENV=production
DEMO_MODE=false
DEEPSEEK_API_KEY=your_deepseek_api_key
VOLCENGINE_TTS_API_KEY=your_volcengine_tts_key
```

网易云和 QQ 音乐 Cookie 是可选的；没有 Cookie 时，系统仍会尝试匿名曲库和降级音频源。

如果暂时没有付费 API，也可以使用 Demo 模式作为备用展示：

```env
NODE_ENV=production
DEMO_MODE=true
PORT=3000
```

项目已经包含 `Dockerfile` 和健康检查，可以直接部署到支持 Docker 的 Node.js 平台。部署完成后，把 Full 版本公网 URL 放进作品集或简历，并建议附上：

- **Live Demo**：面试官直接打开的链接
- **GitHub**：源码与技术栈
- **体验指引**：播放、换台、触发 DJ、聊天室、Smart Playlist

公网部署时不要把 `.env` 或真实 API Key 提交到代码仓库。Railway 的 Variables 用于保存这些秘密配置，并在运行时注入服务。 

#### Railway 快速部署

1. 将项目推送到 GitHub，并在 Railway 创建一个新项目。
2. 选择 **Deploy from GitHub Repo**，连接这个仓库。
3. Railway 会自动使用根目录的 `Dockerfile` 和 `railway.json`。
4. 在服务的 Variables 中设置：

```env
NODE_ENV=production
DEMO_MODE=false
DEEPSEEK_API_KEY=your_deepseek_api_key
VOLCENGINE_TTS_API_KEY=your_volcengine_tts_key
```

5. 在 Networking 中生成公网域名。
6. 等待 `/health` 返回 `200` 后，用公网域名打开 Full 版本。

Railway 会注入 `PORT` 环境变量，服务端已经读取该变量；不要把端口写死成其他值。

---

## 🎛️ UI 控件 | UI Controls

| 控件 | 功能 |
|------|------|
| **Play / Pause / Stop** | 卡带机播放控制 |
| **Rew / Ffwd / Rec** | 倒带 / 快进 / 录音（显示提示 toast） |
| **Skip Prev / Skip Next** | 上一首 → DJ 过渡 → 下一首 |
| **FM Presets (P1–P4)** | 切换四大主题电台 |
| **DJ Voice Selector** | 切换 DJ 音色 + 音量 |
| **Mute / Volume** | 静音 + 圆形进度条音量旋钮 |
| **Mono Toggle** | 单声道 / 立体声切换 |
| **Bass Boost** | 低频增强开关 |
| **Weather & Clock** | 实时时钟 + 天气（自动定位 / 手动搜索城市） |
| **StationDial** | FM 刻度盘点击/拖拽换台 |
| **Chatroom Tab** | AI 虚拟听众聊天室 |
| **Voicemail Tab** | 点歌留言 + Smart Playlist 生成 |

---

## 📡 API 端点 | API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | 首页 — 双平台登录入口 |
| `GET` | `/login` | 网易云 QR 码扫码登录 |
| `GET` | `/qq-login` | QQ 音乐 QR 码扫码登录 |
| `GET` | `/app` | Phantom FM 主应用 SPA |
| `GET` | `/check-cookie` | 检查网易云 + QQ 登录状态 |
| `GET` | `/health` | 健康检查 |
| `GET` | `/api/netease/qr-check?key=` | 网易云 QR 扫码轮询 |
| `GET` | `/api/qq/qr-check?key=` | QQ 音乐 QR 扫码轮询 |
| `GET` | `/api/netease/search?q=` | 搜索网易云曲库 |
| `GET` | `/api/netease/url?id=` | 获取网易云音频流 URL |
| `GET` | `/api/qq/search?q=` | 搜索 QQ 音乐曲库 |
| `GET` | `/api/qq/url?songmid=` | 获取 QQ 音乐播放 URL |
| `GET` | `/api/proxy/audio?query=` | 流式播放音频（Netease → QQ → YouTube） |
| `POST` | `/api/music/resolve` | 批量解析歌曲 URL |
| `POST` | `/api/playlist/extend` | Smart Playlist 续播扩展 |
| `POST` | `/api/quick-prompts` | 生成 Voicemail 快捷提示词 |
| `POST` | `/api/dj/generate-script` | 生成 DJ 过渡串词 |
| `POST` | `/api/tts` | 合成 DJ 语音 |
| `GET` | `/api/tts/:filename` | 获取缓存的 TTS 音频 |
| `POST` | `/api/chatroom/generate` | 生成 AI 聊天室消息 |
| `POST` | `/api/voicemail` | 处理点歌留言 + 生成歌单 |

---

## 🔧 构建 & 生产 | Build & Production

```bash
npm run build   # Vite 前端 + esbuild 后端 → dist/
npm start       # node dist/server.cjs
```

### Docker

```bash
docker build -t phantom-fm .
docker run -p 3000:3000 --env-file .env phantom-fm
```

---

## 🛠️ 技术栈 | Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 · TypeScript · Tailwind CSS v4 · Motion (动画) |
| **Build** | Vite 6 (dev) · esbuild (prod) |
| **Backend** | Express 4 · tsx (dev runtime) |
| **AI DJ & Chat** | DeepSeek API (`deepseek-chat`) |
| **TTS** | Volcengine (ByteDance) Speech TTS |
| **Music Source** | NeteaseCloudMusicApi v4.32 · QQ Music SDK (`@sansenjian/qq-music-api`) · yt-dlp |
| **Audio Fallback** | 3 级降级: 网易云 → QQ 音乐 → YouTube |
| **Icons** | Lucide React |
| **Auth** | 网易云 + QQ 音乐 QR 扫码 · Cookie 持久化 |
| **Container** | Docker · 健康检查 · 优雅关闭 |

---

## 📄 License

Apache-2.0
