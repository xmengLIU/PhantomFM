# 🎵 Phantom FM — AI 电台介绍

> Phantom FM 是一台**完全由 AI 驱动的网络电台**。它不止播放音乐——它在每首歌之间都有 AI 主持人 Claudio 实时串场解说，聊天室里挤满了 26 位 AI 虚拟听众，你可以打电话点歌、收到 AI 为你专属生成的歌单。它让一台电台真正"活"了起来。
>
> Phantom FM is a **fully AI-powered internet radio station**. It doesn't just play music — between every song, AI host DJ Claudio delivers live on-air commentary. The chatroom is populated by 26 AI virtual listeners who react to the music and chat with you. You can call in, request songs, and receive an AI-curated playlist just for you. It makes a radio station feel truly **alive**.

---

## 📻 四大主题电台 | Four Themed Stations

### 88.1 MHz — Cozy Jazz Cafe 温暖爵士咖啡馆
> 一杯黑咖啡，慵懒的萨克斯风，窗外下着雨。

温暖深沉的男中音 DJ，谈论咖啡、旧书、雨夜和怀旧。播放 Frank Sinatra、Norah Jones、Chet Baker 等经典爵士，以及王若琳、方大同的华语爵士之声。

> Pour a cup of black coffee. Enjoy slow baritone host talk and classical acoustic jazz, while DJ Claudio reflects on rain, books, nostalgia, and hot chocolate.

### 94.5 MHz — Neon Grid Synthwave 霓虹合成波
> 欢迎来到赛博网格。全息天空下，霓虹永不熄灭。

赛博朋克风格的机械嗓音 DJ，谈论全息投影、悬浮赛车和霓虹梦境。播放 The Midnight、Kavinsky、Perturbator、Daft Punk 等合成波经典。

> Welcome to the grid. Accelerate in your virtual hovercar while DJ Claudio speaks in an echoey, robotic cyber-voice about holographic skyboxes and neon dreams.

### 98.1 MHz — Metro Pop Energy 都市流行能量
> 高峰时段的终极陪伴！快节奏、高能量、榜单热门。

活力四射的快嘴 DJ，节奏紧凑、玩笑不断。播放 Taylor Swift、Dua Lipa、The Weeknd、BLACKPINK、蔡依林、张惠妹等全球热门金曲。

> The ultimate peak-time companion! DJ Claudio transforms into an enthusiastic, fast-talking presenter bringing high-tempo hits, jokes, and top charts.

### 107.7 MHz — Lo-Fi Study Haven 低传真自习室
> 深呼吸。安静下来。这是你的专注角落。

轻柔耳语的 ASMR 风格 DJ，像你的虚拟同学或呼吸教练一样陪伴你。播放陈粒、房东的猫、Yiruma、坂本龍一、DEPAPEPE 等治愈系音乐。

> Deep relaxation channel. Listen to comforting piano chords while DJ Claudio speaks softly as your virtual classmate or breathing coach, guiding your focus.

---

## 🎙️ AI DJ Claudio — 核心体验 | The Core Experience

Phantom FM 最核心的魔法：**它不是播放列表，而是一台真正的电台。** 每首歌之间，都有一个真人般的 AI DJ 在说话。

The central magic of Phantom FM: **it's not a playlist — it's a real radio station.** Between every single song, a lifelike AI DJ speaks.

### 工作流程 | How It Works

```
当前歌曲即将结束 → AI 生成过渡串词 → TTS 语音合成 → DJ 开口说话 → 音乐淡入淡出 → 下一首歌播放
Song ending → AI generates transition script → TTS voice synthesis → DJ speaks → Crossfade → Next song plays
```

| 环节 | 技术 | 说明 |
|------|------|------|
| **脚本生成** | Moonshot API (`moonshot-v1-8k`) | 根据当前电台频率、正在播放的歌曲、即将播放的歌曲，实时生成符合该电台风格的 DJ 串词（30-50 词，支持中英双语） |
| **语音合成** | Volcengine TTS（字节跳动） | 三款可选 DJ 音色：Nadia（女声·感性）、Tim（男声·深沉）、Dacey（女声·温暖） |
| **字幕显示** | 打字机效果同步 | DJ 说话时，屏幕上逐字显示字幕，模拟实时播报感 |

### 每个电台的 DJ 人格 | DJ Persona Per Station

| 频率 | DJ 风格 |
|------|---------|
| 88.1 | 深沉男中音，谈论咖啡、书籍、雨滴 —— "今晚的萨克斯风像融化的太妃糖。" |
| 94.5 | 赛博机械嗓，谈论霓虹、悬浮车、全息记忆 —— "本单元检测到你的心率正在加速。" |
| 98.1 | 高能快嘴，演唱会模式，密集笑点 —— "OMG 你正在收听最炸的电台！！" |
| 107.7 | 柔软耳语，ASMR，深度放松 —— "呼吸……让这首歌带着你飘走……" |

---

## 💬 AI 虚拟听众聊天室 | AI Virtual Audience Chatroom

这是 Phantom FM 最独特的功能之一：**聊天室里每一个"听众"都不是真人，但比真人更有趣。**

This is one of Phantom FM's most distinctive features: **every "listener" in the chatroom isn't real — but they're more entertaining than real people.**

### 26 个虚拟人格 | 26 Virtual Personas

- **每个电台 6 个专属人格** — 与电台风格深度绑定
- **2 个漫游人格** — 在所有电台之间穿梭

| 电台 | 人格举例 |
|------|---------|
| 88.1 爵士 | CozyCat（温暖猫系）、MidnightRider（夜间出租车司机）、VinylVera（黑胶发烧友）、WalkingBass（乐理宅）、Rainman（雨夜诗人）、BookwormLenny（书店老板） |
| 94.5 合成波 | NeonPixel（复古游戏迷）、GhostHacker（赛博黑客）、HighwayDrift（街头赛车手）、ChromeAngel（霓虹梦想家）、Unit_734（自我意识AI）、Akai808（电子制作人） |
| 98.1 流行 | GlitterBomb（狂热追星族）、GymRatRay（健身狂魔）、ChartWatcher（榜单数据控）、StudioDancer（舞蹈老师）、CheerCaptain（正能量队长）、ClubHopper（夜店玩咖） |
| 107.7 Lo-Fi | StudyBud（备考学生）、ZenGardener（禅意园丁）、Daydreamer（白日梦游者）、SketchPad（视觉艺术家）、3amThinker（凌晨三点哲学家）、PlantMom（植物妈妈） |
| 漫游 | NewListener（好奇萌新）、SlightlySalty（傲娇毒舌粉） |

### 三种触发模式 | Three Trigger Modes

| 模式 | 触发条件 | 效果 |
|------|---------|------|
| **Seed 种子** | 切换电台时 | 3 条欢迎消息，营造"听众刚涌入"的氛围 |
| **User Message 用户消息** | 你在聊天室发消息 | 2-3 个虚拟人格回应你，有人回复你、有人自顾自聊天 |
| **Ambient 环境** | 每 18-45 秒自动触发 | 虚拟听众自行闲聊，让聊天室永远不冷场 |

> **Fallback 保护**：即使 AI API 调用失败，也有硬编码的兜底消息，聊天室永远不会看起来"挂了"。

---

## 📞 实时点歌 & 智能歌单 | Live Voicemail & Smart Playlist

### 打电话到直播间 | Call Into the Booth

1. 切换到 **CALL** 标签页
2. 输入你的点歌请求（例如："今晚想听点太空主题的歌"）
3. 点击 **📞 Send Voicemail** —— DJ Claudio 会**实时中断当前音乐**，在广播中念出你的留言并亲自回应
4. 聊天室自动播报："📞 来自听众 [你的名字] 的来电！"

### AI 智能歌单生成 | Smart Playlist Generation

1. 在同一个 CALL 页面
2. 点击 **✨ Generate Smart Playlist**
3. AI 根据你的请求 + 当前电台风格，生成 **6-8 首歌的专属歌单**
4. 每首歌自动从网易云音乐解析真实音频链接（不可用时降级到 YouTube）
5. 歌单自动加入播放队列

---

## 🎨 Braun 复古工业设计 | Braun Retro Design

整个界面致敬 **Dieter Rams** 的 Braun 设计哲学：少即是多。

The entire interface pays homage to **Dieter Rams'** Braun design philosophy: less, but better.

| 设计元素 | 描述 |
|---------|------|
| **配色** | 灰色基调（#E2E2E2, #D1D1D1, #CCCCCC）+ 标志性信号橙（#FF5F00） |
| **卡带播放器** | 动态卡带机组件，播放时转轮旋转，标签显示当前歌曲 |
| **音频可视化** | 实时频谱柱状图，根据电台切换颜色（琥珀/品红/青/翠绿） |
| **模拟调谐旋钮** | 滑动调谐，自动吸附到最近电台 |
| **拨动开关** | STEREO / MUTE 滑动开关，还原老式音响手感 |
| **所有按钮** | 点击时播放真实鼠标点击音效 |

---

## 🔧 音乐流媒体管线 | Music Streaming Pipeline

```
浏览器请求 → /api/proxy/audio?query=...
                │
                ├── 1. 网易云音乐 API（优先，速度快）
                │      └── 需要 Cookie 鉴权（支持 QR 码扫码登录）
                │
                └── 2. yt-dlp YouTube（降级方案）
                       └── Python 实时解析 YouTube 音频流
```

### 网易云鉴权 | Netease Authentication

| 方式 | 说明 |
|------|------|
| **QR 码登录（推荐）** | 启动服务器 → 打开 `data/netease/qr-login.html` → 用网易云音乐 App 扫码 → Cookie 自动保存 |
| **环境变量** | 在 `.env` 中设置 `NETEASE_COOKIE=MUSIC_U=xxx; __csrf=xxx` |
| **无鉴权模式** | 歌曲通过 YouTube 降级方案播放（稍慢，但功能完整） |

---

## ✨ 它为什么特别？| What Makes Phantom FM Special?

### 1. 它不是播放列表，它是有"人格"的电台
> It's not a playlist — it's a radio station with **personality**.

传统音乐 App 是冷酷的播放列表。Phantom FM 有 **AI DJ 在每首歌之间说话**，而且 DJ 的风格会随着你调到的频率改变——爵士台的深沉、合成波台的机械、流行台的高能、Lo-Fi 台的柔软。你不是在"点歌"，你是在"收听一个真实的电台节目"。

### 2. 聊天室里挤满了"活人"
> The chatroom is full of **"real people"** — except they're AI.

每一次切换电台，聊天室里都会涌入一群"虚拟听众"。他们会评价当前的歌曲、回应你的消息、甚至互相吐槽。他们是 26 个有名字、有人格、有说话风格的 AI 角色。你有被陪伴的感觉，而不是孤独地听歌。

### 3. 你真的可以"打电话进去"
> You can actually **call in** and the DJ will respond.

你写的点歌留言会被 DJ 在广播中念出来并亲自回应。它不只是一个"留言板"——DJ 会**中断当前歌曲**，在广播里说："刚刚收到一位叫 [你的名字] 的听众来电……"

### 4. AI 为你量身定制歌单
> AI creates a **personalized playlist** just for you.

你说"想要太空主题的歌"——AI 不仅理解你的意图，还会结合当前电台的风格（爵士/合成波/流行/Lo-Fi），给你 6-8 首真实可播的歌曲，每首都做了可用性验证。

### 5. 真正的"全栈 AI 应用"
> A genuinely **full-stack AI application**.

从 DJ 脚本生成、TTS 语音合成、AI 聊天室对话、智能歌单推荐，到音频代理流媒体、Cookie 鉴权管理——这不是一个 API 演示，这是一个**完整的、可用的产品**。

### 6. 复古 Braun 美学 × 前沿 AI
> Retro **Braun aesthetic** meets **cutting-edge AI**.

用 1960 年代 Dieter Rams 的工业设计风格包裹 2024 年的 AI 能力——这种时空错位感本身就是一种审美表达。

---

## 🎯 应用场景 | Use Cases

| 场景 | 说明 |
|------|------|
| **日常音乐伴侣** | 打开浏览器，选一个电台，让 AI DJ 和虚拟听众陪你度过整个下午 |
| **编程背景音** | 切到 107.7 Lo-Fi 台，ASMR 风格的 DJ 加上 Lo-Fi 节拍，进入深度专注 |
| **派对气氛组** | 切到 98.1 流行台，高能量 DJ + 热门金曲 + 聊天室狂欢 |
| **深夜独处** | 切到 88.1 爵士台，低沉男中音 + 萨克斯风 + 雨声般的白噪音 |
| **技术展示 / Demo** | 向朋友、投资人、面试官展示一台"活的 AI 电台" |
| **学习 AI 全栈开发** | 研究 Moonshot API 调用、TTS 流式合成、React 19 状态管理、Vite 中间件模式 |

---

## 🚀 快速开始 | Quick Start

```bash
# 1. 安装依赖
npm install

# 2. 安装 yt-dlp（YouTube 降级）
pip install yt-dlp

# 3. 配置 API 密钥
cp .env.example .env
# 编辑 .env 填入 MOONSHOT_API_KEY 和 VOLCENGINE_TTS_API_KEY

# 4. 启动开发服务器
npm run dev
# → http://localhost:3000
```

**技术栈 | Tech Stack:** React 19 · TypeScript · Tailwind CSS v4 · Vite 6 · Express 4 · Moonshot API · Volcengine TTS · NeteaseCloudMusicApi v4 · yt-dlp

---

*"Phantom FM 不是一台收音机——它是一个住在浏览器里的 AI 电台宇宙。"*
*"Phantom FM is not a radio receiver — it's an AI radio universe living inside your browser."*
