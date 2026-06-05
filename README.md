# 🎵 Phantom FM

> An immersive AI-powered internet radio station — with a living AI DJ, virtual audience, and retro Braun-design aesthetic.

Phantom FM is a full-stack web radio experience. Tune into one of four distinct stations, listen to real music streamed from Netease Cloud Music (with YouTube fallback), and hear AI DJ Claudio introduce every song in character. A simulated audience chatroom makes the station feel alive — 26 AI-powered virtual personas react to the music and chat with you in real time.

---

## ✨ Features

### 📻 Four Themed Radio Stations

| Freq | Name | Mood | Vibe |
|------|------|------|------|
| **88.1** | Cozy Jazz Cafe | Warm, mellow, intellectual | Coffee, rain, books, classic jazz |
| **94.5** | Neon Grid Synthwave | Futuristic, cybernetic 2099 | Neon, hovercars, retro 80s synth |
| **98.1** | Metro Pop Energy | Upbeat, lively, chart-topping | Dance beats, K-pop, top 40 energy |
| **107.7** | Lo-Fi Study Haven | Soft-spoken, relaxing, ASMR | Study beats, acoustic, deep comfort |

### 🎙️ AI DJ Claudio (Moonshot API)
- Generates live on-air scripts tailored to each station's persona
- Speaks via Volcengine TTS (ByteDance) with selectable voice styles (Nadia, Tim, Dacey)
- Smooth DJ transitions: music ducks → DJ speaks → music fades back
- Natural bilingual capability (English & Chinese)
- Typed subtitle display synced with speech

### 💬 Live AI Audience Chatroom
- **26 virtual listener personas** (6 per station + 2 roaming) with distinct personalities
- Three trigger modes:
  - **Seed** — Welcoming messages when a station loads
  - **User Message** — Personas react to what you say
  - **Ambient** — Unprompted organic chat every 18–45 seconds
- Each persona has a unique speaking style, from "CozyCat" (warm coffee lover) to "Unit_734" (self-aware AI)
- Fallback messages ensure the chat never appears broken
- Typing indicator with bouncing dots

### 📞 Live Voicemail & Smart Playlist
- Send a voicemail to the DJ booth
- DJ Claudio responds on-air, personally addressing your message
- AI generates a curated 6–8 song playlist matching your request
- Each song resolved through Netease → YouTube fallback pipeline

### 🎨 Retro Braun Design
- Authentic Dieter Rams-inspired aesthetic
- Animated cassette tape player with spinning reels
- Real-time audio visualizer with station-colored bar graphs
- Analog tuning knob with snap-to-station behavior
- Slide toggles for STEREO and MUTE

### 🎵 Music Streaming Pipeline
```
Browser Request
  → /api/proxy/audio?query=...
    → Netease Cloud Music (authenticated cookie)
      → yt-dlp YouTube fallback (real-time)
        → Streamed directly to browser
```

---

## 🏗️ Architecture

```
┌──────────────────────────┐     ┌─────────────────────────────┐
│   React 19 + Vite        │     │   Express Server (port 3000) │
│   (Braun Design UI)      │◄───►│   Vite middleware (dev)      │
│                          │     │                              │
│   • TapePlayer           │     │   /api/dj/generate-script    │
│   • Visualizer           │     │   /api/proxy/audio           │
│   • ChatroomTyping       │     │   /api/chatroom/generate     │
│   • App.tsx (main)       │     │   /api/tts                   │
└──────────────────────────┘     │   /api/voicemail             │
                                 │   /api/music/resolve         │
                                 │   /api/netease/*             │
                                 └──────────┬──────────────────┘
                                            │
                    ┌───────────────────────┼───────────────────────┐
                    │                       │                       │
              ┌─────▼─────┐    ┌───────────▼──────────┐   ┌────────▼────────┐
              │  Moonshot  │    │  Volcengine TTS      │   │  NeteaseCloud   │
              │  (DJ +     │    │  (ByteDance Speech)  │   │  Music API      │
              │   Chat AI) │    │                      │   │  (CJS v4.32)    │
              └───────────┘    └──────────────────────┘   └────────┬────────┘
                                                                   │
                                                          ┌────────▼────────┐
                                                          │  yt-dlp         │
                                                          │  (YouTube       │
                                                          │   fallback)     │
                                                          └─────────────────┘
```

---

## 📁 Project Structure

```
PhantomFM/
├── server.ts                  # Express backend (all API routes)
├── src/
│   ├── main.tsx               # React entry point
│   ├── App.tsx                # Main application component
│   ├── types.ts               # TypeScript interfaces
│   ├── data.ts                # Station config, songs, virtual personas
│   ├── index.css              # Tailwind CSS v4 + custom styles
│   └── components/
│       ├── TapePlayer.tsx     # Animated cassette deck component
│       ├── Visualizer.tsx     # Real-time audio bar visualizer
│       └── ChatroomTyping.tsx # "Listeners typing..." indicator
├── lib/
│   ├── netease-session.ts     # Cookie auth, QR login, persistence
│   ├── netease.ts             # Netease search/URL resolution
│   ├── music.ts               # yt-dlp wrapper for YouTube fallback
│   └── tts.ts                 # Volcengine TTS synthesis with caching
├── public/
│   └── click.mp3              # UI button click sound
├── data/netease/              # Netease cookie & QR login (gitignored)
├── cache/tts/                 # Cached TTS audio files
├── package.json
├── tsconfig.json
├── .env.example
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.8 (for yt-dlp YouTube fallback)
- A **Moonshot API key** ([console.moonshot.cn](https://console.moonshot.cn))
- A **Volcengine TTS key** ([console.volcengine.com](https://console.volcengine.com))
- (Optional) A **Netease Cloud Music** account for full song access

### 1. Install Dependencies

```bash
cd PhantomFM
npm install
```

### 2. Install yt-dlp

```bash
pip install yt-dlp
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```env
# Required
MOONSHOT_API_KEY=your_moonshot_key_here
VOLCENGINE_TTS_API_KEY=your_volcengine_tts_key_here
VOLCENGINE_TTS_RESOURCE_ID=volc.service_type.10029
VOLCENGINE_TTS_VOICE_TYPE=en_female_nadia_tips_emo_v2_mars_bigtts

# Optional
NETEASE_COOKIE=MUSIC_U=xxx; __csrf=xxx   # For Netease song access
PORT=3000
NODE_ENV=development
```

### 4. Start Development Server

```bash
npm run dev
```

The server starts on **http://localhost:3000**.

> **Note:** Vite initialization takes 3–5 seconds on first load. Wait for `🎵 Phantom FM Server → http://localhost:3000` before opening the browser.

---

## 🔐 Netease Cloud Music Authentication

Without a Netease cookie, songs play via **yt-dlp YouTube fallback** (slower, ~8s per song). To unlock full-speed Netease access:

### Method 1: QR Code Login (Recommended)

1. Start the server: `npm run dev`
2. Open `data/netease/qr-login.html` in your browser
3. Scan the QR code with the **Netease Cloud Music mobile app** (网易云音乐)
4. The cookie is saved to `data/netease/local.config.json` and reused on restart

### Method 2: Environment Variable

Set the `NETEASE_COOKIE` env var in `.env`:

```env
NETEASE_COOKIE=MUSIC_U=your_value_here; __csrf=your_csrf_here
```

### How It Works

- On startup, the server checks: `NETEASE_COOKIE` env → `data/netease/local.config.json`
- Cookie validity is verified via `login_status` API
- If no valid cookie exists, QR login flow starts automatically (non-blocking)
- The `data/netease/` directory is gitignored

### Cookie Format

The cookie must contain both `MUSIC_U=` and `__csrf=` fields.

---

## 🎛️ UI Controls

| Control | Action |
|---------|--------|
| **Play/Pause** (▶/⏸) | Start/stop music playback |
| **Skip** (⏭) | Trigger DJ transition → next song |
| **Station Presets** (1–4) | Tune to a different station (analog tuning animation) |
| **Mute Toggle** | Silent / restore volume |
| **Volume Slider** | Adjust playback volume (applies with mute OFF) |
| **STEREO Toggle** | Slide switch (visual) |
| **DJ Voice** | Select Nadia (female), Tim (male deep), or Dacey (female warm) |

All button clicks play a real mouse-click sound for tactile feedback.

---

## 💬 Chatroom Interaction

### Sending a Message
1. Enter a nickname (optional)
2. Type a message in the chat input
3. Press **Send** — your message appears immediately
4. Within seconds, 1–3 virtual listeners respond in character

### Sending a Voicemail
1. Switch to the **CALL** tab
2. Type your message
3. Press **Send Voicemail** (📞) — DJ Claudio reads it on air
4. Press **Generate Smart Playlist** (✨) — AI creates a personalized playlist

### Ambient Chat
- Every 18–45 seconds, virtual listeners chat unprompted
- Skips when DJ is speaking or chat is already generating
- Clears and re-seeds when you switch stations

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/dj/generate-script` | Generate DJ transition script |
| `POST` | `/api/tts` | Synthesize DJ speech audio |
| `GET` | `/api/tts/:filename` | Serve cached TTS audio |
| `GET` | `/api/proxy/audio?query=` | Stream audio (Netease → YouTube) |
| `POST` | `/api/music/resolve` | Batch resolve track URLs |
| `POST` | `/api/chatroom/generate` | Generate AI chatroom messages |
| `POST` | `/api/voicemail` | Process voicemail + create playlist |
| `GET` | `/api/netease/search?q=` | Search Netease tracks |
| `GET` | `/api/netease/url?id=` | Get Netease stream URL |

---

## 🔧 Build & Production

```bash
# Build frontend (Vite) + backend (esbuild)
npm run build

# Start production server
npm start
```

The build outputs:
- `dist/` — Vite-built React frontend
- `dist/server.cjs` — Bundled Express backend

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Tailwind CSS v4 |
| **Build Tool** | Vite 6 |
| **Backend** | Express 4, tsx (dev runtime) |
| **AI DJ & Chat** | Moonshot API (`moonshot-v1-8k`) |
| **TTS** | Volcengine (ByteDance) Speech TTS |
| **Music** | NeteaseCloudMusicApi v4.32 (CJS), yt-dlp |
| **Icons** | Lucide React |
| **Production Bundle** | esbuild |

---

## 🐛 Known Issues & Fixes Applied

During development, the following fixes were applied to ensure reliable button interactions:

1. **Skip button stacking** — Added `isDJOnAir || isGeneratingScript` guard to prevent multiple DJ transitions overlapping
2. **Station preset flickering** — Added `tuningTimeoutRef` with `clearTimeout` before new timeout
3. **Stale closure on play/pause** — Switched from state `isPlaying` to `isPlayingRef.current` in `transitionBackToMusic`
4. **Smart Playlist crash** — Fixed `newSongs` → `playableSongs` ReferenceError
5. **tuneToStation always auto-plays DJ** — Only triggers DJ intro if `isPlayingRef.current` was true
6. **Audio src glitch** — Added conditional src update to prevent unnecessary reloads
7. **NeteaseCloudMusicApi import** — Package is CJS-only; must use `import Ncm from "NeteaseCloudMusicApi"` (not named ESM imports)
8. **Tuning delay** — Reduced from 1400ms → 800ms; DJ intro delay from 500ms → 300ms

---

## 📄 License

Apache-2.0
