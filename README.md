# Phantom FM

Phantom FM is an AI-powered internet radio station designed as an immersive portfolio project. It combines a retro FM receiver interface with an AI DJ, real music playback, a virtual audience chatroom, voice requests, and AI-generated smart playlists.

The experience is built around one idea: this is not just a playlist. It is a living radio station that introduces tracks, reacts to listeners, and changes its personality with every frequency.

## Highlights

- Four themed radio stations with distinct music, visual language, and DJ personas.
- AI-generated DJ transitions powered by DeepSeek-compatible chat completion APIs.
- Volcengine TTS audio generation with selectable DJ voices and local audio caching.
- Full-length playback through a Netease Cloud Music → QQ Music → yt-dlp fallback pipeline.
- QR login support for Netease Cloud Music and QQ Music when account cookies are available.
- Virtual audience chatroom with seeded, user-triggered, and ambient conversations.
- Voicemail requests and Smart Playlist generation using real playable tracks.
- Retro hardware UI: FM tuning dial, cassette deck, tape controls, visualizer, and live telemetry.
- Responsive layout suitable for local demos and public portfolio deployments.

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Express
- Tailwind CSS 4
- Motion
- DeepSeek-compatible LLM API
- Volcengine Speech TTS
- Netease Cloud Music API
- QQ Music API
- yt-dlp fallback resolver

## Project Structure

```text
src/
  App.tsx                 Main radio experience and playback orchestration
  data.ts                 Stations, songs, moods, and DJ metadata
  components/             Tuner, cassette deck, login, chat, and visualizer UI
lib/
  music.ts                yt-dlp stream resolution
  netease.ts              Netease search and playback resolution
  qq.ts                   QQ Music search and playback resolution
  tts.ts                  Volcengine TTS client and local cache
server.ts                 Express API, authentication, AI, TTS, and audio proxy
public/                   Static assets
railway.json              Railway deployment configuration
```

## Local Development

### Requirements

- Node.js 20 or newer
- npm
- Optional: `yt-dlp` available through the Python environment for the final audio fallback

### Install and run

```bash
npm install
copy .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run lint
npm run build
npm start
```

## Environment Variables

Create a local `.env` file. Never commit it or include it in a portfolio archive.

```env
DEEPSEEK_API_KEY=your_deepseek_key
VOLCENGINE_TTS_API_KEY=your_volcengine_key
VOLCENGINE_TTS_RESOURCE_ID=volc.service_type.10029
VOLCENGINE_TTS_VOICE_TYPE=en_female_dacey_uranus_bigtts

# Optional account-backed music access
NETEASE_COOKIE=
QQ_COOKIE=

PORT=3000
```

Without music account cookies, the server still tries public or fallback sources. Account cookies are required for reliable access to personal libraries and platform-restricted tracks.

## Audio Resolution Pipeline

```text
Browser
  → Express audio proxy
    → Netease Cloud Music full-length URL
    → QQ Music full-length URL
    → yt-dlp search and stream URL
```

The server rejects anonymous Netease preview clips when their reported duration is substantially shorter than the requested track. This prevents the common 30-second preview from being mistaken for a complete song.

## API Surface

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | Landing page and platform login entry points |
| `GET` | `/login` | Netease Cloud Music QR login |
| `GET` | `/qq-login` | QQ Music QR login |
| `GET` | `/app` | Main Phantom FM application |
| `POST` | `/api/dj/generate-script` | Generate a DJ transition script |
| `POST` | `/api/tts` | Generate Volcengine TTS audio |
| `GET` | `/api/tts/:filename` | Serve cached TTS audio |
| `GET` | `/api/proxy/audio` | Resolve and proxy full-length music |
| `POST` | `/api/chatroom/generate` | Generate virtual audience messages |
| `POST` | `/api/voicemail` | Create a smart playlist from a listener request |
| `POST` | `/api/playlist/extend` | Extend a smart playlist during playback |

## Portfolio Deployment

The project can be deployed as a Node service on Railway or another platform that supports persistent environment variables and outbound HTTPS requests.

Recommended deployment steps:

1. Push the repository to GitHub.
2. Create a service from the repository.
3. Add API keys and optional music cookies as platform variables.
4. Build with `npm run build` and start with `npm start`.
5. Share the generated HTTPS URL with interviewers.

For interview review, the strongest experience is the full version with DeepSeek-compatible AI responses, Volcengine TTS, and account-backed music access configured as private deployment variables.

## Privacy and Security

- API keys, cookies, QR login artifacts, TTS cache files, and local logs are excluded from Git.
- Do not commit `.env`, `data/`, `cache/`, `node_modules/`, or generated archives.
- Music playback depends on the availability and terms of the connected music services.

## License

This repository is a personal portfolio project. Source code is provided for review and demonstration purposes.
