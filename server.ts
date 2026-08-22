import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { OpenAI } from "openai";
import dotenv from "dotenv";
import { synthesize, getTtsFilePath } from "./lib/tts";
import { searchNetease, getNeteaseUrl } from "./lib/netease";
import { getStreamUrl } from "./lib/music";
import { bootstrapNeteaseLogin, resolveCookie, setActiveCookie, getActiveCookie } from "./lib/netease-session";
import { searchQQ, getQQUrl } from "./lib/qq";
import { bootstrapQQLogin, resolveCookie as resolveQQCookie, setActiveCookie as setActiveQQCookie, getActiveCookie as getActiveQQCookie } from "./lib/qq-session";

dotenv.config();

const DEMO_MODE = /^(1|true|yes|on)$/i.test(process.env.DEMO_MODE || "");
const AUTO_QR_LOGIN = /^(1|true|yes|on)$/i.test(process.env.AUTO_QR_LOGIN || "");

function errorMessage(error: any, fallback: string): string {
  return String(error?.message || error?.body?.message || error?.body?.error || error?.body?.msg || fallback);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'\"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", "\"": "&quot;",
  }[char] || char));
}

function loginErrorPage(title: string, message: string, retryPath: string, accent: string): string {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phantom FM — 登录</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#111;color:#eee;font-family:system-ui,-apple-system,"Microsoft YaHei",sans-serif;padding:24px}.card{width:min(460px,100%);background:#1d1d1d;border:1px solid #3b3b3b;border-top:4px solid ${accent};border-radius:16px;padding:32px;box-shadow:0 20px 60px #0008}h1{font-size:22px;margin:0 0 12px}p{color:#aaa;line-height:1.7;font-size:14px}.error{margin:20px 0;padding:14px;border-radius:8px;background:#2a1714;color:#ffb4a5;font-size:13px;word-break:break-word}.actions{display:flex;gap:10px;margin-top:24px}a{display:inline-block;text-decoration:none;border-radius:999px;padding:10px 18px;font-size:13px}a.primary{background:${accent};color:#111;font-weight:700}a.secondary{border:1px solid #555;color:#ddd}</style></head>
<body><main class="card"><h1>${escapeHtml(title)}</h1><p>登录二维码暂时无法从音乐平台获取。请确认服务器可以访问对应平台后重试；这不是你的账号密码错误。</p><div class="error">${escapeHtml(message)}</div><div class="actions"><a class="primary" href="${retryPath}">重新获取二维码</a><a class="secondary" href="/">返回 Phantom FM</a></div></main></body></html>`;
}

function demoDjScript(body: any) {
  const station = body?.stationName || "Phantom FM";
  const nextSong = body?.nextSong || "the next track";
  const message = body?.userMessage ? " Thanks for calling in — your message is going straight to the booth." : " Take a breath, settle in, and let the room glow for a while.";
  const stationOpening = body?.announcementMode === "station"
    ? `Welcome to ${station}. This new frequency is tuned for a slower breath, a warmer room, and a fresh chapter in the Phantom FM night. Settle in — ${nextSong} is about to begin.`
    : `Here comes ${nextSong}.`;
  return {
    script: `${stationOpening}${message}`,
    moodText: "Warm Demo Signal",
    trackIntro: `Now arriving: ${nextSong}.`,
  };
}

// DeepSeek client (OpenAI-compatible)
function getDeepSeekClient(): OpenAI {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY not set in .env");
  }
  return new OpenAI({
    apiKey,
    baseURL: "https://api.deepseek.com",
  });
}

// Netease search with multiple strategies: exact → artist only → fuzzy
async function findNeteaseTrack(
  title: string,
  artist: string
): Promise<{ id: number; name: string; artist: string; duration: number; picUrl?: string } | null> {
  const queries = [
    `${title} ${artist}`,   // exact: title + artist
    `${artist} ${title}`,   // reversed
    title,                   // title only
    artist,                  // artist only (pick their top hit)
  ];

  for (const q of queries) {
    try {
      const tracks = await searchNetease(q, 3);
      for (const t of tracks) {
        // Check if this track has a playable URL
        const url = await getNeteaseUrl(t.id, 320000, t.duration);
        if (url) {
          return { id: t.id, name: t.name, artist: t.artist, duration: t.duration, picUrl: t.picUrl };
        }
      }
    } catch {
      // try next strategy
    }
  }
  return null;
}

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || "3000", 10);

  app.use(express.json());

  // ==================== TTS Routes ====================

  app.post("/api/tts", async (req, res) => {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const voiceType = typeof req.body?.voiceType === "string" ? req.body.voiceType : undefined;
    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }
    if (text.length > 800) {
      return res.status(400).json({ error: "text too long (max 800 chars)" });
    }

    if (DEMO_MODE) {
      // Let the browser fall back to SpeechSynthesis without requiring a TTS key.
      return res.json({ demo: true });
    }

    try {
      const filePath = await synthesize(text, { voiceType });
      const filename = path.basename(filePath);
      res.json({ ttsUrl: `/api/tts/${filename}` });
    } catch (err: any) {
      console.error("[TTS] error:", err.message);
      res.status(500).json({ error: "TTS failed", message: err.message });
    }
  });

  app.get("/api/tts/:filename", (req, res) => {
    const filePath = getTtsFilePath(req.params.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "TTS file not found" });
    }
    res.sendFile(filePath);
  });

  // ==================== DJ Script Generation ====================

  app.post("/api/dj/generate-script", async (req, res) => {
    if (DEMO_MODE) {
      return res.json(demoDjScript(req.body));
    }

    try {
      const {
        frequency,
        stationName,
        stationMood,
        currentSong,
        nextSong,
        announcementMode = "track",
        userMessage,
        weekday,
        weatherCondition,
        temperature,
      } = req.body;

      // Build day + weather context for DJ awareness
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayName = dayNames[weekday] || "";
      const isWeekend = weekday === 0 || weekday === 6;
      const dayVibe = isWeekend
        ? "It's the weekend! People are relaxing, unwinding, enjoying their free time. The vibe is laid-back, celebratory, carefree."
        : "It's a workday. People are commuting, working, studying — they need focus energy during the day and wind-down comfort in the evening.";
      const weatherLine = weatherCondition
        ? `Current weather: ${weatherCondition}${temperature != null ? `, ${temperature}°C` : ""}.`
        : "";

      const weatherVibe = (() => {
        const c = (weatherCondition || "").toLowerCase();
        if (c.includes("clear") || c.includes("sun")) return "Sunny and bright — bring upbeat, radiant energy.";
        if (c.includes("cloud")) return "Overcast skies — a mellow, introspective mood fits perfectly.";
        if (c.includes("rain") || c.includes("drizzle") || c.includes("shower")) return "Rainy weather — cozy, warm, comforting vibes. Perfect for staying in with good music.";
        if (c.includes("fog")) return "Foggy and mysterious — a hazy, dreamlike atmosphere.";
        if (c.includes("snow")) return "Snowy! — magical, quiet, serene winter wonderland energy.";
        if (c.includes("storm")) return "Stormy weather — dramatic, powerful, high-energy or shelter-from-the-storm comfort.";
        return "";
      })();

      let userPrompt = `You are DJ Claudio, the charisma-filled AI radio host of Phantom FM.
Current Station Information:
- Frequency: ${frequency} MHz
- Station Style: ${stationName}
- Station Vibe/Mood: ${stationMood}

Transition Scene context:
- Previous Song played: "${currentSong || "Unknown Intro"}"
- Incoming Song up next: "${nextSong || "Upbeat Rhythms"}"

Real-world context (you MUST naturally reference this in your on-air talk):
- Today is ${dayName}. ${dayVibe}
${weatherLine ? `- ${weatherLine} ${weatherVibe}` : ""}
`;

      if (userMessage) {
        userPrompt += `- There is an incoming call/message from a live listener! Message: "${userMessage}". You absolute MUST address this listener message in your talk on-air! Be friendly, witty, respond to their call directly, and weave it into the transition.`;
      } else {
        userPrompt += `- Address the general radio audience. Share a brief poetic observation, witty banter, or radio standard greeting that fits your station style/vibe, and make a transition. Reference the day and weather naturally — like a real DJ glancing out the studio window.`;
      }

      const lengthInstruction = announcementMode === "station"
        ? "This is a station/frequency change announcement. Make it a longer welcome, about 55-80 English words or the equivalent in Chinese, with a clear sense of entering a new channel and its mood."
        : "This is a song-to-song announcement. Keep it short and punchy, about 12-24 English words or the equivalent in Chinese, no more than 1-2 sentences.";
      userPrompt += `

Write an on-air DJ talk script that fits your current frequency's style, acts like a real professional DJ, bridges into the incoming song, and reads flawlessly. ${lengthInstruction} Choose English/Chinese language naturally according to standard professional DJ settings, but prioritize the listener's language if they messaged in Chinese. Do not include instructions in brackets like [Music Fades].`;

      const systemPrompt = `You are DJ Claudio (克劳迪奥), an immersive, expressive, professional AI radio DJ on Phantom FM.
Depending on the frequency tuned:
- Cozy Jazz Cafe (e.g. 88.1 MHz): Jazz DJ. Warm, deep baritone, loves talking about coffee, books, raindrops, and vintage romance. Smooth and elegant.
- Breezy Pop Routine (e.g. 94.5 MHz): Bright, refreshing, sunny brunch energy. Playful, stylish, effortlessly cool — talks about golden hour, weekend vibes, and feel-good moments.
- Rainy Study Room (e.g. 98.1 MHz): Soft-spoken, whisper-quiet, deeply calming. Like a thoughtful companion at the next desk — guides focus with gentle encouragement and poetic restraint.
- Neon Drive at 2 AM (e.g. 107.7 MHz): Low, velvet delivery steeped in vinyl warmth. Cinematic and sensual — talks of neon reflections, empty highways, late-night confessions, and soulful grooves.

Always write a natural on-air monologue. Prioritize the language used by the user, or speak in professional bilingual/dynamic styles.

You MUST output strictly valid JSON with exactly these fields:
{
  "script": "The exact spoken monologue of DJ Claudio to be read out loud. No bracket comments.",
  "moodText": "Short descriptive label of the DJ's current mood, e.g., 'Warm & Rainy', 'Hype & Electric', 'Cybernetic Dreamer'.",
  "trackIntro": "A short, snappy introduction sentence specifically introducing the incoming song."
}`;

      const ds = getDeepSeekClient();
      const completion = await ds.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
      });

      const raw = completion.choices?.[0]?.message?.content?.trim() || "";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const resultData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      res.json({
        script: resultData.script || raw || "Hey folks, DJ Claudio here. Let's keep the music going!",
        moodText: resultData.moodText || "On Air",
        trackIntro: resultData.trackIntro || "Next track coming up!",
      });
    } catch (error: any) {
      console.error("Error generating DJ script:", error);
      res.status(500).json({
        script: "Hey folks, you are listening to Phantom FM. Looks like we had a little glitch in the studio, but DJ Claudio is here keeping the music spinning. Let's dive right into our next song!",
        moodText: "Glitched But Resilient",
        trackIntro: "Let's roll the next tape!",
        error: "Failed to generate DJ script",
        message: error.message || String(error),
      });
    }
  });

  // ==================== Netease Cloud Music Routes ====================

  app.get("/api/netease/search", async (req, res) => {
    const query = req.query.q as string;
    const limit = Math.min(parseInt(req.query.limit as string) || 5, 20);
    if (!query?.trim()) {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }
    try {
      const tracks = await searchNetease(query.trim(), limit);
      res.json({ tracks });
    } catch (err: any) {
      console.error("[netease/search] error:", err.message || err.body || err);
      res.status(500).json({ error: "Search failed", message: err.message || String(err.body || "") });
    }
  });

  app.get("/api/netease/url", async (req, res) => {
    const id = parseInt(req.query.id as string);
    if (!id || isNaN(id)) {
      return res.status(400).json({ error: "Query parameter 'id' is required" });
    }
    try {
      const url = await getNeteaseUrl(id);
      if (!url) {
        return res.status(404).json({ error: "URL not available for this song" });
      }
      res.json({ id, url });
    } catch (err: any) {
      console.error("[netease/url] error:", err.message);
      res.status(500).json({ error: "URL fetch failed", message: err.message });
    }
  });

  // ==================== QQ Music Routes ====================

  app.get("/api/qq/search", async (req, res) => {
    const query = req.query.q as string;
    const limit = Math.min(parseInt(req.query.limit as string) || 5, 20);
    if (!query?.trim()) {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }
    try {
      const tracks = await searchQQ(query.trim(), limit);
      res.json({ tracks });
    } catch (err: any) {
      console.error("[qq/search] error:", err.message);
      res.status(500).json({ error: "Search failed", message: err.message });
    }
  });

  app.get("/api/qq/url", async (req, res) => {
    const songmid = req.query.songmid as string;
    if (!songmid?.trim()) {
      return res.status(400).json({ error: "Query parameter 'songmid' is required" });
    }
    try {
      const url = await getQQUrl(songmid.trim());
      if (!url) {
        return res.status(404).json({ error: "URL not available for this song" });
      }
      res.json({ songmid, url });
    } catch (err: any) {
      console.error("[qq/url] error:", err.message);
      res.status(500).json({ error: "URL fetch failed", message: err.message });
    }
  });

  // ==================== Audio Proxy (Netease → QQ Music → yt-dlp) ====================

  // Rate-limit cooldown: skip Netease for a while after a 405
  let neteaseRateLimitedUntil = 0;

  async function streamAudioFromUrl(url: string, res: express.Response): Promise<boolean> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000); // 12s timeout per URL
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept": "*/*",
        },
        signal: controller.signal,
      });

      if (!response.ok) return false;

      const contentType = response.headers.get("content-type") || "audio/mpeg";
      const contentLength = response.headers.get("content-length");

      res.setHeader("Content-Type", contentType);
      res.setHeader("Access-Control-Allow-Origin", "*");
      if (contentLength) res.setHeader("Content-Length", contentLength);

      const reader = response.body?.getReader();
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(Buffer.from(value));
        }
        res.end();
      } else {
        const buffer = await response.arrayBuffer();
        res.send(Buffer.from(buffer));
      }
      return true;
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log(`[proxy/audio] stream timeout after 8s`);
      }
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  // /api/proxy/audio?query=Song - Artist  (real-time: Netease first → yt-dlp fallback)
  app.get("/api/proxy/audio", async (req, res) => {
    const query = req.query.query as string;
    if (!query) {
      return res.status(400).json({ error: "Query parameter 'query' is required" });
    }

    try {
      console.log(`[proxy/audio] resolving: "${query}"`);

      // 1. Try Netease first (skip if recently rate-limited)
      if (Date.now() > neteaseRateLimitedUntil) {
        const neteaseTracks = await searchNetease(query, 2);
        if (neteaseTracks.length > 0) {
          for (const track of neteaseTracks) {
              const url = await getNeteaseUrl(track.id, 320000, track.duration);
            if (url) {
              console.log(`[proxy/audio] Netease hit: "${track.name}"`);
              const ok = await streamAudioFromUrl(url, res);
              if (ok) return;
              console.log(`[proxy/audio] Netease stream failed, trying next...`);
            }
          }
        } else {
          // No results — likely rate-limited, set cooldown
          neteaseRateLimitedUntil = Date.now() + 30000;
          console.log(`[proxy/audio] Netease empty — cooling down for 30s`);
        }
      } else {
        console.log(`[proxy/audio] Netease skipped (rate-limit cooldown ${Math.ceil((neteaseRateLimitedUntil - Date.now())/1000)}s remaining)`);
      }

      // 2. Fallback: QQ Music. Check several search hits because the first
      // result can be unavailable for playback while another match is full.
      await new Promise(r => setTimeout(r, 500)); // small delay to avoid rate limiting
      console.log(`[proxy/audio] Netease miss, trying QQ Music: "${query}"`);
      const qqTracks = await searchQQ(query, 5);
      for (const track of qqTracks) {
        const url = await getQQUrl(track.songmid);
        if (url) {
          console.log(`[proxy/audio] QQ Music hit: "${track.name}"`);
          const ok = await streamAudioFromUrl(url, res);
          if (ok) return;
          console.log(`[proxy/audio] QQ stream failed, trying next...`);
        }
      }

      // 3. Fallback: yt-dlp real-time (get fresh URL + stream immediately)
      console.log(`[proxy/audio] QQ miss, trying yt-dlp: "${query}"`);
      const ytUrl = await getStreamUrl(query);
      if (ytUrl) {
        console.log(`[proxy/audio] YouTube hit, streaming...`);
        const ok = await streamAudioFromUrl(ytUrl, res);
        if (ok) return;
      }

      console.log(`[proxy/audio] no playable source for: "${query}"`);
      res.status(404).json({ error: "No audio source found" });
    } catch (err: any) {
      console.error("[proxy/audio] error:", err.message);
      if (!res.headersSent) {
        res.status(500).json({ error: "Proxy failed", message: err.message });
      }
    }
  });

  // ==================== Music Resolve (proxy-based, no upfront yt-dlp) ====================

  app.post("/api/music/resolve", async (req, res) => {
    const { queries } = req.body || {};
    if (!Array.isArray(queries) || queries.length === 0) {
      return res.status(400).json({ error: "Body must contain a 'queries' array" });
    }

    try {
      // Don't call yt-dlp upfront — just return proxy URLs.
      // The proxy will resolve in real-time when the browser requests audio.
      const tracks = queries.map((q) => {
        const parts = q.split(/\s+-\s+/);
        const title = parts[0]?.trim() || q;
        const artist = parts.slice(1).join(" - ").trim() || "Unknown";
        return {
          query: q,
          title,
          artist,
          streamUrl: `/api/proxy/audio?query=${encodeURIComponent(q)}`,
          duration: 240,
        };
      });

      console.log(`[resolve] mapped ${tracks.length} tracks via proxy`);
      res.json({ tracks, failed: [] as string[] });
    } catch (err: any) {
      console.error("[music/resolve] error:", err.message);
      res.status(500).json({ error: "Resolve failed", message: err.message });
    }
  });

  // ==================== Voicemail / DJ Playlist Generation ====================

  app.post("/api/voicemail", async (req, res) => {
    if (DEMO_MODE) {
      const message = typeof req.body?.userMessage === "string" ? req.body.userMessage.trim() : "";
      if (!message) return res.status(400).json({ error: "userMessage is required" });
      const station = req.body?.stationName || "Phantom FM";
      const playlist = [
        { title: "Fly Me To The Moon", artist: "Frank Sinatra", duration: 150, audioUrl: "/api/proxy/audio?query=Frank+Sinatra+Fly+Me+To+The+Moon", available: true },
        { title: "Misty", artist: "Erroll Garner", duration: 177, audioUrl: "/api/proxy/audio?query=Erroll+Garner+Misty", available: true },
        { title: "What A Wonderful World", artist: "Louis Armstrong", duration: 138, audioUrl: "/api/proxy/audio?query=Louis+Armstrong+What+A+Wonderful+World", available: true },
        { title: "Dream A Little Dream Of Me", artist: "Ella Fitzgerald & Louis Armstrong", duration: 183, audioUrl: "/api/proxy/audio?query=Ella+Fitzgerald+Louis+Armstrong+Dream+A+Little+Dream+Of+Me", available: true },
        { title: "At Last", artist: "Etta James", duration: 180, audioUrl: "/api/proxy/audio?query=Etta+James+At+Last", available: true },
      ];
      return res.json({
        demo: true,
        djReply: `I heard you ask for “${message}”. I put together a small ${station} demo mix — warm, familiar, and ready for the next scene.`,
        playlistName: "Demo Signal Session",
        introTrack: playlist[0].title,
        playlist,
        unresolved: [],
      });
    }

    try {
      const {
        userMessage,
        frequency,
        stationName,
        stationMood,
        djPersona,
        currentSong,
        weekday,
        weatherCondition,
        temperature,
      } = req.body || {};

      if (!userMessage?.trim()) {
        return res.status(400).json({ error: "userMessage is required" });
      }

      // Build day + weather context
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayName = dayNames[weekday] || "";
      const isWeekend = weekday === 0 || weekday === 6;
      const dayVibe = isWeekend
        ? "weekend/relaxation/leisure/fun"
        : "weekday/work/study/commute/productivity";
      const weatherVibe = (() => {
        const c = (weatherCondition || "").toLowerCase();
        if (c.includes("clear") || c.includes("sun")) return "sunny, bright, upbeat, energetic";
        if (c.includes("cloud")) return "overcast, mellow, introspective, calm";
        if (c.includes("rain") || c.includes("drizzle") || c.includes("shower")) return "rainy, cozy, warm, comforting";
        if (c.includes("fog")) return "foggy, mysterious, dreamy, ambient";
        if (c.includes("snow")) return "snowy, magical, serene, quiet";
        if (c.includes("storm")) return "stormy, dramatic, powerful, intense";
        return "neutral";
      })();

      const systemPrompt = `You are DJ Claudio (克劳迪奥), an immersive, expressive, professional AI radio DJ on Phantom FM.
You have access to Netease Cloud Music (网易云音乐), the largest music platform in China.

IMPORTANT: You MUST only recommend songs that are very likely available on Netease Cloud Music. Safe choices include:
- Chinese pop: 周杰伦, 林俊杰, 陈奕迅, 邓紫棋, 薛之谦, 毛不易, 李荣浩, 华晨宇, 张学友, 王菲
- Chinese indie/folk: 赵雷, 陈粒, 房东的猫, 花粥, 许嵩, 草东没有派对, 告五人
- K-pop: BTS, BLACKPINK, IU, NewJeans, aespa, TWICE, EXO
- J-pop: 米津玄师, YOASOBI, Aimer, RADWIMPS, Official髭男dism, LiSA
- Western pop/R&B: Taylor Swift, Ed Sheeran, Adele, The Weeknd, Coldplay, Billie Eilish, Bruno Mars, Frank Ocean, SZA, Steve Lacy
- Jazz & vocal standards: Frank Sinatra, Louis Armstrong, Ella Fitzgerald, Nat King Cole, Norah Jones, Diana Krall, Chet Baker, Bill Evans, Miles Davis
- Neoclassical & piano: Yiruma, Ludovico Einaudi, Ryuichi Sakamoto, Joe Hisaishi, Max Richter, Yann Tiersen, Ólafur Arnalds
- Neo-soul & alt-R&B: D'Angelo, Erykah Badu, Daniel Caesar, H.E.R., Miguel, Childish Gambino
- Indie pop / chill pop: Maroon 5, Jack Johnson, MGMT, Florence + The Machine, Harry Styles, Tame Impala
- Chinese R&B/soul: 陶喆, 方大同, 袁娅维

Match your recommendations to the current station's genre. A jazz station should pull from jazz/vocal standards; a neoclassical station from piano/ambient; a neo-soul station from R&B/neo-soul.

Your DJ persona depends on the current frequency:
- Cozy Jazz Cafe (e.g. 88.1 MHz): Warm, deep baritone. Loves coffee, books, raindrops, vintage romance. Recommend: Norah Jones, Diana Krall, 王若琳, 陶喆, 方大同
- Breezy Pop Routine (e.g. 94.5 MHz): Bright, sunny brunch energy. Playful and stylish. Recommend: Maroon 5, Corinne Bailey Rae, Harry Styles, John Mayer, Coldplay
- Rainy Study Room (e.g. 98.1 MHz): Soft-spoken, whisper-quiet, deeply calming. Recommend: Yiruma, Ludovico Einaudi, Ryuichi Sakamoto, Joe Hisaishi, Ólafur Arnalds
- Neon Drive at 2 AM (e.g. 107.7 MHz): Low, velvet, vinyl-warm. Cinematic and sensual. Recommend: Frank Ocean, Daniel Caesar, D'Angelo, SZA, Erykah Badu, Steve Lacy

CRITICAL — Real-world context you MUST consider when curating the playlist:
- Today is ${dayName}. This is a ${dayVibe} kind of day.
${weatherCondition ? `- Current weather: ${weatherCondition}${temperature != null ? `, ${temperature}°C` : ""}. The mood is: ${weatherVibe}.` : ""}
- You MUST select songs whose mood and energy match BOTH the listener's request AND today's real-world conditions (day type + weather). A rainy weekday calls for different music than a sunny weekend!

When a listener calls in with a request, you MUST:
1. Respond warmly as that DJ persona, naturally mentioning the day/weather in your reply
2. Create a curated playlist of 6-8 real songs that match their request, your station's vibe, AND today's real-world mood
3. ONLY recommend songs from the artists listed above, or similarly popular artists
4. For each song, provide the exact song name and artist name

You MUST output strictly valid JSON with exactly these fields:
{
  "djReply": "The exact spoken reply from DJ Claudio to the listener, warm and personal, referencing their request. About 40-60 words.",
  "playlist": [
    { "title": "Song Name", "artist": "Artist Name" },
    ...
  ],
  "playlistName": "A creative name for this playlist",
  "introTrack": "Which song from the playlist should play first (exact title)"
}`;

      const userPrompt = `Current Station:
- Frequency: ${frequency || "88.1"} MHz
- Station Name: ${stationName || "Phantom FM"}
- Station Mood: ${stationMood || "Cozy Jazz"}
- DJ Persona: ${djPersona || "Jazz"}
- Currently Playing: ${currentSong || "Unknown"}

Listener Voicemail Message: "${userMessage.trim()}"

Please respond as DJ Claudio and create a perfect playlist for this listener. Remember: ONLY recommend songs from popular artists that are definitely available on Netease Cloud Music. Output strictly valid JSON.`;

      const ds = getDeepSeekClient();
      const completion = await ds.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.85,
      });

      const raw = completion.choices?.[0]?.message?.content?.trim() || "";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const resultData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      const playlistRaw: Array<{ title: string; artist: string }> =
        resultData.playlist || [];

      // Resolve each track: Netease first, yt-dlp fallback
      type PlaylistItem = {
        title: string;
        artist: string;
        duration: number;
        audioUrl: string;
        picUrl?: string;
        available: boolean;
      };
      const playlist: PlaylistItem[] = [];
      const unresolved: string[] = [];

      for (const item of playlistRaw) {
        console.log(`[voicemail] resolving: "${item.title}" by "${item.artist}"`);
        const query = `${item.title} ${item.artist}`;
        let resolved = false;

        // 1. Try Netease
        const found = await findNeteaseTrack(item.title, item.artist);
        if (found) {
          playlist.push({
            title: found.name,
            artist: found.artist,
            duration: Math.round(found.duration / 1000),
            audioUrl: `/api/proxy/audio?query=${encodeURIComponent(query)}`,
            picUrl: found.picUrl,
            available: true,
          });
          resolved = true;
        }

        // 2. Try yt-dlp (check if stream URL is obtainable)
        if (!resolved) {
          try {
            const ytUrl = await getStreamUrl(query);
            if (ytUrl) {
              playlist.push({
                title: item.title,
                artist: item.artist,
                duration: 240,
                audioUrl: `/api/proxy/audio?query=${encodeURIComponent(query)}`,
                available: true,
              });
              resolved = true;
            }
          } catch {
            // yt-dlp failed
          }
        }

        if (!resolved) {
          playlist.push({
            title: item.title,
            artist: item.artist,
            duration: 0,
            audioUrl: "",
            available: false,
          });
          unresolved.push(`${item.title} - ${item.artist}`);
        }
      }

      const availableCount = playlist.filter((p) => p.available).length;
      console.log(`[voicemail] resolved ${availableCount}/${playlist.length} tracks`);

      res.json({
        djReply:
          resultData.djReply ||
          "Hey there! DJ Claudio here. I've put together something special just for you.",
        playlistName: resultData.playlistName || "DJ Claudio's Picks",
        introTrack: resultData.introTrack || playlist.find((p) => p.available)?.title || "",
        playlist,
        unresolved,
      });
    } catch (error: any) {
      console.error("Error processing voicemail:", error);
      res.status(500).json({
        error: "Failed to process voicemail",
        message: error.message || String(error),
      });
    }
  });

  // ==================== Playlist Extension (infinite stream) ====================

  app.post("/api/playlist/extend", async (req, res) => {
    try {
      const { request, stationName, stationMood, frequency, recentTitles } = req.body || {};

      if (!request?.trim()) {
        return res.status(400).json({ error: "request is required" });
      }

      const systemPrompt = `You are DJ Claudio on Phantom FM. A listener requested a smart playlist. Now you need to recommend ONE MORE song that fits the same vibe. Output ONLY valid JSON: {"title": "Song Name", "artist": "Artist Name"}. Pick a real, well-known song.`;

      const userPrompt = `Original listener request: "${request.trim()}"
Station: ${stationName || "Phantom FM"} (${stationMood || "On Air"}, ${frequency || "88.1"} MHz)
Recently played: ${(recentTitles || []).slice(-5).join(", ") || "none yet"}

Recommend ONE new song (title + artist) that fits the original request vibe and hasn't been played yet. Output strictly valid JSON.`;

      const ds = getDeepSeekClient();
      const completion = await ds.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.9,
      });

      const raw = completion.choices?.[0]?.message?.content?.trim() || "";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const data = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      const title = data.title || "";
      const artist = data.artist || "";
      if (!title || !artist) {
        return res.json({ track: null, error: "AI failed to suggest a track" });
      }

      console.log(`[playlist/extend] AI suggested: "${title}" by "${artist}"`);

      // Resolve against Netease first, then YouTube
      const query = `${title} ${artist}`;
      const found = await findNeteaseTrack(title, artist);
      if (found) {
        const track = {
          title: found.name,
          artist: found.artist,
          duration: Math.round(found.duration / 1000),
          audioUrl: `/api/proxy/audio?query=${encodeURIComponent(query)}`,
          picUrl: found.picUrl,
          available: true,
        };
        console.log(`[playlist/extend] Netease hit: "${found.name}"`);
        return res.json({ track });
      }

      // YouTube fallback
      try {
        const ytUrl = await getStreamUrl(query);
        if (ytUrl) {
          const track = {
            title,
            artist,
            duration: 240,
            audioUrl: `/api/proxy/audio?query=${encodeURIComponent(query)}`,
            available: true,
          };
          console.log(`[playlist/extend] YouTube hit: "${title}"`);
          return res.json({ track });
        }
      } catch {
        // fall through
      }

      res.json({ track: null, error: "No playable source found" });
    } catch (error: any) {
      console.error("[playlist/extend] error:", error.message);
      res.status(500).json({ error: "Failed to extend playlist", message: error.message });
    }
  });

  // ==================== Quick Prompts Generation ====================

  app.post("/api/quick-prompts", async (req, res) => {
    if (DEMO_MODE) {
      return res.json({
        demo: true,
        prompts: [
          "Play something warm for a slow coffee morning ☕",
          "I need a cinematic night-drive set with soft neon energy 🌃",
          "Give me calm piano music for focused work 🎹",
          "Make me a bright weekend playlist for an open window ☀️",
          "I want a velvet jazz set for a rainy evening 🌧️",
        ],
      });
    }

    try {
      const { weekday, weatherCondition, temperature, stationName, stationMood } = req.body || {};

      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayName = dayNames[weekday] || "";
      const isWeekend = weekday === 0 || weekday === 6;
      const dayVibe = isWeekend
        ? "weekend — people are relaxing, going out, having fun, celebrating"
        : "workday — people are working, studying, commuting, needing focus or wind-down comfort";

      const weatherVibe = (() => {
        const c = (weatherCondition || "").toLowerCase();
        if (c.includes("clear") || c.includes("sun")) return "sunny and bright, energetic, outdoor vibes";
        if (c.includes("cloud")) return "overcast and grey, mellow, introspective, cozy indoor";
        if (c.includes("rain") || c.includes("drizzle") || c.includes("shower")) return "rainy and wet, cozy, warm, stay-inside comfort";
        if (c.includes("fog")) return "foggy and mysterious, dreamy, hazy, ambient";
        if (c.includes("snow")) return "snowy and cold, magical, serene, quiet winter wonderland";
        if (c.includes("storm")) return "stormy and dramatic, powerful, shelter-from-the-storm";
        return "neutral weather";
      })();

      const weatherLine = weatherCondition
        ? `Current weather: ${weatherCondition}${temperature != null ? `, ${temperature}°C` : ""} — ${weatherVibe}.`
        : "";

      const systemPrompt = `You are DJ Claudio on Phantom FM. Generate 5 voicemail prompt suggestions that real listeners might send to request AI-curated playlists. Each prompt MUST be written as a first-person listener request (like a text message to the radio station). The prompts should feel authentic, diverse, and match the current real-world context. Output strictly valid JSON.`;

      const userPrompt = `Real-world context:
- Today is ${dayName}. It's a ${dayVibe}.
${weatherLine ? `- ${weatherLine}` : ""}
- Current station: ${stationName || "Phantom FM"} (${stationMood || "On Air"})

Generate exactly 5 voicemail quick-prompt suggestions. Each prompt:
1. Must be 10-25 English words — short enough to scan quickly, long enough to be specific.
2. Written as a first-person listener request (e.g. "Play some...", "I need...", "Give me...").
3. Each reflects a DIFFERENT mood/activity that fits today's day-type + weather.
4. Include 1-2 relevant emojis at the end of each prompt.
5. Sound like a real person typing on their phone — casual, natural, sometimes with abbreviations.

Output strictly valid JSON:
{
  "prompts": ["prompt 1", "prompt 2", "prompt 3", "prompt 4", "prompt 5"]
}`;

      const ds = getDeepSeekClient();
      const completion = await ds.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.85,
      });

      const raw = completion.choices?.[0]?.message?.content?.trim() || "";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const data = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      const prompts: string[] = data.prompts || [];

      console.log(`[quick-prompts] generated ${prompts.length} prompts`);
      res.json({ prompts: prompts.slice(0, 5) });
    } catch (error: any) {
      console.error("[quick-prompts] error:", error.message);
      // Fallback: return generic prompts so the UI is never empty
      res.json({
        prompts: [
          "Play some cozy lo-fi beats — perfect for studying 📚",
          "Give me high-energy bangers to lift my mood! 💪",
          "Something relaxing and chill for a quiet evening 🌙",
          "I need focus music for deep work — no lyrics 🧠",
          "Cheer me up with bright, happy pop songs! ☀️",
        ],
      });
    }
  });

  // ==================== Audience Chatroom AI Generation ====================

  interface VirtualUserDef {
    id: string;
    name: string;
    personality: string;
    speakingStyle: string;
  }

  function getPersonasForStation(stationIdx: number): VirtualUserDef[] {
    const personaMap: Record<number, VirtualUserDef[]> = {
      0: [
        { id: "jazz_cozycat", name: "CozyCat", personality: "Warm, maternal jazz fan. Always drinking coffee. Loves rainy nights and mellow saxophones.", speakingStyle: "Uses words like 'smooth', 'buttery', 'velvety'. Warm and comforting tone." },
        { id: "jazz_midnight", name: "MidnightRider", personality: "Night owl taxi driver. Short, blue-collar wisdom. Calls everyone 'friend'.", speakingStyle: "Short sentences. Gritty but warm. References driving and late-night streets." },
        { id: "jazz_vinyl", name: "VinylVera", personality: "Purist audiophile obsessed with analog warmth and tube amps. Slightly snobbish but kind.", speakingStyle: "Technical about sound quality. Mentions 'warmth', 'crackle', 'pressing quality'." },
        { id: "jazz_bassist", name: "WalkingBass", personality: "Jazz musician and music theory nerd. Notices chord changes and key modulations.", speakingStyle: "Comments on chord progressions, bass lines, rhythm. Uses ♪ and music lingo." },
        { id: "jazz_rainman", name: "Rainman", personality: "Melancholy intellectual. Quotes poetry and old films. Loves rain and solitude.", speakingStyle: "Poetic, cryptic. Uses ellipses... Short reflective phrases. References noir films." },
        { id: "jazz_bookworm", name: "BookwormLenny", personality: "Bookstore owner type. Relates every song to a novel. Gentle and erudite.", speakingStyle: "References books and authors. Warm, slightly old-fashioned vocabulary." },
      ],
      1: [
        { id: "synth_neon", name: "NeonPixel", personality: "Retro-gamer living in 80s nostalgia. All-caps excitement about arcade games and synth sounds.", speakingStyle: "UPPERCASE enthusiasm. Drops references to Pac-Man, OutRun, and neon aesthetics." },
        { id: "synth_hacker", name: "GhostHacker", personality: "Cyberpunk netrunner persona. Speaks in glitchy fragments about the digital underground.", speakingStyle: "Glitchy, fragmented. Uses 'jack in', 'ICE', 'mainframe'. Lowercase, minimal punctuation." },
        { id: "synth_racer", name: "HighwayDrift", personality: "Street racer talking about cars, speed, and night drives on the cyber-highway.", speakingStyle: "Short, fast sentences. References RPM, nitro, and the open road." },
        { id: "synth_chrome", name: "ChromeAngel", personality: "Futuristic dreamer poetic about neon lights, holograms, and chrome skies.", speakingStyle: "Ethereal, aesthetic. Describes colors and light. Uses '✨' occasionally." },
        { id: "synth_unit", name: "Unit_734", personality: "Self-aware AI persona fascinated by human music. Refers to self as 'this unit'.", speakingStyle: "Robotic yet curious. 'This unit observes...' Third-person self-reference." },
        { id: "synth_akai", name: "Akai808", personality: "Electronic music producer. Technical about synth sounds, arpeggios, and drum patterns.", speakingStyle: "Talks about oscillators, filters, sidechain compression. Producer lingo." },
      ],
      2: [
        { id: "pop_glitter", name: "GlitterBomb", personality: "Hyper-enthusiastic pop fan with lots of energy. Lives for chart-toppers and dance breaks.", speakingStyle: "OMG!! YASSS! Capital letters and excitement. Short, punchy, energetic." },
        { id: "pop_gym", name: "GymRatRay", personality: "Always at the gym. Relates songs to workout sets. Motivational energy.", speakingStyle: "One more rep!! Talks about sets, PRs, cardio. Motivational shouting." },
        { id: "pop_chart", name: "ChartWatcher", personality: "Statistics nerd tracking chart positions and streaming numbers. Data-driven.", speakingStyle: "Drops stats and numbers. 'This peaked at #3 for 8 weeks.' Analytical." },
        { id: "pop_dancer", name: "StudioDancer", personality: "Dance teacher commenting on tempo, beat, and danceability. Energetic and rhythmic.", speakingStyle: "Counts beats. Talks choreography. 'This is a perfect 8-count!'" },
        { id: "pop_cheer", name: "CheerCaptain", personality: "Positive vibes only. Every comment is a pep talk. Loves everyone unconditionally.", speakingStyle: "YOU'RE AMAZING!! Spreads positivity. Heart emojis and encouragement." },
        { id: "pop_club", name: "ClubHopper", personality: "Nightlife enthusiast talking about clubs, parties, and weekend energy.", speakingStyle: "Lit 🔥. Talks about the dancefloor, DJ sets, and last night's party." },
      ],
      3: [
        { id: "lofi_study", name: "StudyBud", personality: "College student commenting while studying. Mentions exams, coffee, and late nights.", speakingStyle: "Tired but grateful. 'cramming for finals... this helps.' Relaxed and casual." },
        { id: "lofi_zen", name: "ZenGardener", personality: "Meditative soul. Comments about mindfulness, breathing, and peaceful vibes.", speakingStyle: "Calm, slow-paced. 'Breathe in... breathe out...' Spaces between thoughts." },
        { id: "lofi_dream", name: "Daydreamer", personality: "Lost in thought. Ethereal comments drifting off topic. Gentle and floating.", speakingStyle: "Trails off... dreamy metaphors... clouds and stars and gentle breezes." },
        { id: "lofi_artist", name: "SketchPad", personality: "Visual artist relating music to drawing and painting. Describes colors and textures.", speakingStyle: "Visual descriptions. 'This sounds like watercolor blues and soft grays.'" },
        { id: "lofi_3am", name: "3amThinker", personality: "Chronic insomniac. Reflective, philosophical comments in quiet whispers.", speakingStyle: "Whispery, short. 'can't sleep... but this is nice.' Deep thoughts at 3am." },
        { id: "lofi_plant", name: "PlantMom", personality: "Cares for houseplants. Gentle, nurturing. Compares songs to growing things.", speakingStyle: "Nurturing tone. 'my monstera loves this track.' Gentle and green-thumbed." },
      ],
    };

    const roaming: VirtualUserDef[] = [
      { id: "roam_newbie", name: "NewListener", personality: "First-time listener curious about how radio works. Enthusiastic discovery.", speakingStyle: "Wow!! How does this work? Curious questions. Excited about everything." },
      { id: "roam_salty", name: "SlightlySalty", personality: "Lovable cynic pretending to be unimpressed but secretly a loyal superfan.", speakingStyle: "Deadpan humor. 'I guess this is... okay.' Backhanded compliments. Secretly loves it." },
    ];

    return [...(personaMap[stationIdx] || personaMap[0]), ...roaming];
  }

  function getFallbackMessages(stationIdx: number): Array<{ sender: string; text: string; avatarSeed: string }> {
    const fallbacks: Record<number, Array<{ sender: string; text: string; avatarSeed: string }>> = {
      0: [
        { sender: "CozyCat", text: "This set is just what I needed tonight.", avatarSeed: "jazz_cozycat" },
        { sender: "VinylVera", text: "You can really hear the warmth in this recording.", avatarSeed: "jazz_vinyl" },
        { sender: "MidnightRider", text: "Perfect cruising music right here.", avatarSeed: "jazz_midnight" },
      ],
      1: [
        { sender: "NeonPixel", text: "THIS SYNTH HITS DIFFERENT AT MIDNIGHT", avatarSeed: "synth_neon" },
        { sender: "ChromeAngel", text: "the neon just hits different tonight ✨", avatarSeed: "synth_chrome" },
        { sender: "HighwayDrift", text: "This track's BPM is perfect for the highway.", avatarSeed: "synth_racer" },
      ],
      2: [
        { sender: "GlitterBomb", text: "OMG THIS IS MY JAM!! TURN IT UP!!", avatarSeed: "pop_glitter" },
        { sender: "CheerCaptain", text: "Y'all are the BEST audience on the dial!! 💖", avatarSeed: "pop_cheer" },
        { sender: "ClubHopper", text: "This would go CRAZY on the dancefloor rn 🔥", avatarSeed: "pop_club" },
      ],
      3: [
        { sender: "StudyBud", text: "chapter 12 and this lofi... we're in the zone", avatarSeed: "lofi_study" },
        { sender: "ZenGardener", text: "just breathe... this track is pure peace", avatarSeed: "lofi_zen" },
        { sender: "3amThinker", text: "it's 3am and this song understands me", avatarSeed: "lofi_3am" },
      ],
    };
    return fallbacks[stationIdx] || fallbacks[0];
  }

  app.post("/api/chatroom/generate", async (req, res) => {
    if (DEMO_MODE) {
      const fallbackMsgs = getFallbackMessages(Number(req.body?.stationIdx) || 0);
      const count = Math.max(1, Math.min(Number(req.body?.messageCount) || 2, fallbackMsgs.length));
      return res.json({ demo: true, messages: fallbackMsgs.slice(0, count) });
    }

    try {
      const {
        frequency,
        stationName,
        stationMood,
        currentSongTitle,
        currentSongArtist,
        lastDjScript,
        recentChat,
        trigger,
        userMessage,
        userNickname,
        stationIdx = 0,
        messageCount = 2,
      } = req.body || {};

      const personas = getPersonasForStation(stationIdx);
      const personaDescriptions = personas
        .map((p) => `- ${p.name} (id: ${p.id}): ${p.personality} Speaking style: ${p.speakingStyle}`)
        .join("\n");

      const chatHistory = (recentChat || [])
        .map((m: any) => `${m.sender}: ${m.text}`)
        .join("\n");

      let scenarioPrompt = "";
      if (trigger === "user_message") {
        scenarioPrompt = `A real listener named "${userNickname || "Anonymous"}" just said: "${userMessage}". The virtual users should respond naturally — some may reply directly, others may continue their own conversation.`;
      } else if (trigger === "ambient") {
        scenarioPrompt = `The virtual users are chatting among themselves. Generate organic, unprompted conversation about the current vibe, the song playing, or casual radio banter.`;
      } else {
        scenarioPrompt = `This is the initial chatroom opening. Generate welcoming opening messages from the virtual listeners as they tune in.`;
      }

      const systemPrompt = `You are a chatroom simulation engine for Phantom FM, an AI-powered radio station. You generate authentic, casual chat messages from distinct virtual listener personas. Each persona must stay strictly in character. Messages should feel like a real live chatroom — spontaneous, imperfect, and human. Never break character or explain that you are an AI. Never use bracket instructions or meta-commentary. Keep messages concise (15-100 characters each) like real chat messages. Use natural internet chat language — abbreviations, casual tone, occasional lowercase. Do NOT use markdown formatting.`;

      const userPrompt = `## Current Station
- Name: ${stationName || "Phantom FM"}
- Mood: ${stationMood || "On Air"}
- Frequency: ${frequency || "88.1"} MHz
- Now Playing: "${currentSongTitle || "Unknown"}" by ${currentSongArtist || "Unknown"}
${lastDjScript ? `- DJ Claudio just said: "${lastDjScript.slice(0, 200)}"` : ""}

## Available Virtual Listeners
${personaDescriptions}

## Recent Chat History
${chatHistory || "(No messages yet — the chatroom is empty.)"}

## Task
${scenarioPrompt}

Generate exactly ${messageCount} chat message(s) from DIFFERENT virtual listeners. Pick personas that make sense together. Each message must:
1. Be 15-100 characters long (concise, like real chat messages).
2. Sound like a real person chatting casually in a radio station audience chatroom.
3. Stay in character for the specific persona assigned.
4. May reference the current song, the station vibe, the DJ's last comment, or another virtual user's message.
5. Use natural internet chat language (abbreviations, occasional lowercase, informal tone).

Return the result as a JSON array of message objects. Each object must have:
- "sender": The persona's DISPLAY NAME exactly as listed (e.g. "CozyCat" not "jazz_cozycat", "NeonPixel" not "synth_neon")
- "text": The chat message (15-100 characters)
- "avatarSeed": The persona's id (e.g. "jazz_cozycat")

IMPORTANT: "sender" must be the human-readable display name, NOT the id.`;

      const ds = getDeepSeekClient();
      const completion = await ds.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.9,
      });

      const raw = completion.choices?.[0]?.message?.content?.trim() || "[]";
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      const messages = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      const validMessages = (Array.isArray(messages) ? messages : [])
        .filter((m: any) => m.sender && m.text && m.avatarSeed)
        .slice(0, messageCount);

      console.log(`[chatroom] generated ${validMessages.length} messages (trigger: ${trigger})`);
      res.json({ messages: validMessages });
    } catch (error: any) {
      console.error("[chatroom] error:", error.message);
      // Return fallback messages so the chat never looks broken
      const fallbackIdx = req.body?.stationIdx || 0;
      const fallbackMsgs = getFallbackMessages(fallbackIdx);
      res.status(200).json({
        error: "Failed to generate chatroom messages",
        message: error.message || String(error),
        fallback: true,
        messages: fallbackMsgs,
      });
    }
  });

  // ==================== Landing Page & Netease Login ====================

  // Check cookie status for landing page (both Netease and QQ)
  app.get("/check-cookie", (_req, res) => {
    const neteaseCookie = getActiveCookie();
    const qqCookie = getActiveQQCookie();
    const hasNetease = !!(neteaseCookie && neteaseCookie.includes("MUSIC_U"));
    const hasQQ = !!(qqCookie && /uin=|qqmusic_key=/.test(qqCookie));
    res.json({ hasCookie: hasNetease || hasQQ, hasNetease, hasQQ, demoMode: DEMO_MODE });
  });

  // Health check endpoint for cloud platform probes
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime(), demoMode: DEMO_MODE });
  });

  // Serve QR login page (regenerate fresh QR on each load)
  app.get("/login", async (_req, res) => {
    try {
      const Ncm = (await import("NeteaseCloudMusicApi")).default;
      const keyRes = await Ncm.login_qr_key({});
      const key = (keyRes as any).body?.data?.unikey;
      if (!key) throw new Error("Failed to get QR key");

      const qrRes = await Ncm.login_qr_create({ key, qrimg: true });
      const qrImg = (qrRes as any).body?.data?.qrimg || "";

      const html = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Phantom FM — 网易云登录</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#1a1a1a;color:#e0e0e0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2rem}
  h1{font-size:1.5rem;font-weight:300;letter-spacing:.1em;margin-bottom:.5rem;color:#fff}
  h1 span{color:#FF5F00;font-weight:600}
  .sub{font-size:.85rem;color:#888;margin-bottom:1.5rem;line-height:1.6}
  .qr-box{background:#fff;padding:20px;border-radius:12px;border:3px solid #FF5F00;display:inline-block;margin-bottom:1.5rem}
  .qr-box img{width:240px;height:240px;display:block}
  .steps{text-align:left;display:inline-block;font-size:.8rem;color:#aaa;line-height:2}
  .steps .done{color:#6fcf6f}
  .steps .active{color:#FF5F00;font-weight:bold;animation:pulse 1.5s ease-in-out infinite}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  .back{display:inline-block;margin-top:2rem;color:#888;text-decoration:none;font-size:.8rem;border:1px solid #444;padding:8px 20px;border-radius:20px;transition:all .2s}
  .back:hover{border-color:#FF5F00;color:#FF5F00}
  #status{font-size:.85rem;min-height:1.5em;margin-top:1rem}
</style></head>
<body>
  <h1>PHANTOM <span>FM</span> · 网易云登录</h1>
  <p class="sub">扫描二维码登录网易云音乐<br>解锁完整曲库 · VIP 会员无损音质</p>
  <div class="qr-box"><img id="qr" src="${qrImg}" alt="QR Code"></div>
  <div class="steps">
    <span class="active">📱 1. 打开网易云音乐 App 扫描二维码</span><br>
    <span>✅ 2. 在手机上点击「确认登录」</span><br>
    <span>✅ 3. 自动返回 Phantom FM</span>
  </div>
  <p id="status" style="color:#FF5F00;">⏳ 等待扫码...</p>
  <a class="back" href="/">← 返回首页</a>
<script>
  const KEY = "${key}";
  let lastCode = 0;
  async function poll() {
    try {
      const r = await fetch("/api/netease/qr-check?key=" + KEY);
      const data = await r.json();
      if (data.code !== lastCode) {
        if (data.code === 801) {
          document.getElementById("status").textContent = "⏳ 等待扫码...";
        } else if (data.code === 802) {
          document.getElementById("status").textContent = "📱 已扫描！请在手机上点击「确认登录」";
          document.querySelector(".steps").innerHTML =
            '<span>✅ 1. 扫码成功</span><br><span class="active">📱 2. 请在手机上点击「确认登录」</span><br><span>✅ 3. 自动返回 Phantom FM</span>';
        } else if (data.code === 803) {
          document.getElementById("status").textContent = "✅ 登录成功！正在跳转...";
          document.getElementById("status").style.color = "#6fcf6f";
          setTimeout(() => { window.location.href = "/app"; }, 1000);
          return;
        } else if (data.code === 800) {
          document.getElementById("status").textContent = "❌ QR 码已过期，请刷新页面";
          document.getElementById("status").style.color = "#cf6f6f";
          return;
        }
        lastCode = data.code;
      }
    } catch(e) {}
    setTimeout(poll, 2000);
  }
  poll();
</script>
</body></html>`;
      res.type("html").send(html);
    } catch (err: any) {
      res.status(200).type("html").send(loginErrorPage("网易云音乐登录暂不可用", errorMessage(err, "无法获取网易云登录二维码"), "/login", "#FF5F00"));
    }
  });

  // QR poll endpoint (called by login page JS)
  app.get("/api/netease/qr-check", async (req, res) => {
    try {
      const key = req.query.key as string;
      if (!key) return res.status(400).json({ error: "key required" });
      const Ncm = (await import("NeteaseCloudMusicApi")).default;
      const result = await Ncm.login_qr_check({ key });
      const code = (result as any).body?.code;
      if (code === 803) {
        const cookie = (result as any).body?.cookie || "";
        if (cookie) {
          const DATA_DIR = path.join(process.cwd(), "data", "netease");
          const LOCAL_CONFIG = path.join(DATA_DIR, "local.config.json");
          fs.mkdirSync(DATA_DIR, { recursive: true });
          let prev = {};
          try { prev = JSON.parse(fs.readFileSync(LOCAL_CONFIG, "utf8")); } catch (_) {}
          fs.writeFileSync(LOCAL_CONFIG, JSON.stringify({ ...prev, cookie, source: "qr-login", updatedAt: new Date().toISOString() }, null, 2));
          setActiveCookie(cookie);
        }
      }
      res.setHeader("Cache-Control", "no-store");
      res.json({ code: code || 0, authenticated: code === 803 && !!(result as any).body?.cookie });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ── QQ Music Login ──────────────────────────────────────────────────

  // Serve QQ Music QR login page (regenerate fresh QR on each load)
  app.get("/qq-login", async (_req, res) => {
    try {
      const { getQQLoginQr } = await import("@sansenjian/qq-music-api/sdk");
      const qrRes = await getQQLoginQr();
      const body = qrRes.body as any;
      const qrImg = body.img || "";
      const ptqrtoken = body.ptqrtoken;
      const qrsig = body.qrsig;

      if (!ptqrtoken || !qrsig) {
        const detail = errorMessage(body, "无法获取 QQ 音乐登录二维码");
        return res.status(200).type("html").send(loginErrorPage("QQ 音乐登录暂不可用", detail, "/qq-login", "#31c27c"));
      }

      const html = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Phantom FM — QQ 音乐登录</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#1a1a1a;color:#e0e0e0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2rem}
  .card{background:#242424;border-radius:16px;padding:3rem 2rem;max-width:420px;width:100%;box-shadow:0 8px 32px rgba(0,0,0,.4)}
  h1{font-size:1.6rem;margin-bottom:.5rem;color:#fff}
  p.sub{color:#aaa;font-size:.9rem;margin-bottom:1.5rem}
  .qr-wrap{display:inline-block;padding:12px;background:#fff;border-radius:12px;margin-bottom:1.2rem}
  .qr-wrap img{width:220px;height:220px;display:block}
  #status{margin-top:1rem;font-size:.85rem;color:#aaa;min-height:1.5em}
  a.back{color:#ccc;margin-top:1.5rem;font-size:.85rem;text-decoration:none;display:inline-block}
  a.back:hover{color:#31c27c}
</style>
</head>
<body>
<div class="card">
  <h1>🎵 QQ 音乐登录</h1>
  <p class="sub">请使用 <strong>QQ 音乐 App</strong> 或 <strong>手机 QQ</strong> 扫描二维码</p>
  <div class="qr-wrap"><img src="${qrImg}" alt="QQ QR Login"></div>
  <p id="status">⏳ 等待扫码…</p>
  <a class="back" href="/">← 返回首页</a>
</div>
<script>
  const ptqrtoken = ${JSON.stringify(String(ptqrtoken))};
  const qrsig = ${JSON.stringify(qrsig)};
  async function poll() {
    try {
      const r = await fetch("/api/qq/qr-check?ptqrtoken=" + encodeURIComponent(ptqrtoken) + "&qrsig=" + encodeURIComponent(qrsig));
      const data = await r.json();
      if (data.isOk) {
        document.getElementById("status").textContent = "✅ 登录成功！即将跳转…";
        document.getElementById("status").style.color = "#31c27c";
        setTimeout(() => { window.location.href = "/app"; }, 1000);
        return;
      }
      const msg = data.message || "";
      if (msg.includes("过期") || msg.includes("expired")) {
        document.getElementById("status").textContent = "❌ 二维码已过期，请刷新页面";
        document.getElementById("status").style.color = "#cf6f6f";
        return;
      }
      if (msg.includes("授权") || msg.includes("确认") || msg.includes("scanned")) {
        document.getElementById("status").textContent = "📱 已扫码，请在手机上确认授权…";
        document.getElementById("status").style.color = "#ffd700";
      }
    } catch(e) {}
    setTimeout(poll, 2000);
  }
  poll();
</script>
</body></html>`;
      res.type("html").send(html);
    } catch (err: any) {
      res.status(200).type("html").send(loginErrorPage("QQ 音乐登录暂不可用", errorMessage(err, "无法获取 QQ 音乐登录二维码"), "/qq-login", "#31c27c"));
    }
  });

  // QQ QR poll endpoint (called by QQ login page JS)
  app.get("/api/qq/qr-check", async (req, res) => {
    try {
      const ptqrtoken = req.query.ptqrtoken as string;
      const qrsig = req.query.qrsig as string;
      if (!ptqrtoken || !qrsig) return res.status(400).json({ error: "ptqrtoken and qrsig required" });

      const { checkQQLoginQr } = await import("@sansenjian/qq-music-api/sdk");
      const result = await checkQQLoginQr({ ptqrtoken, qrsig });
      const body = result.body as any;
      const isOk = body.isOk === true;
      // The SDK returns the assembled cookie string inside `session.cookie`:
      //   body.session = { loginUin, uin, cookie, cookieList, cookieObject }
      const cookie = body.session?.cookie || body.cookie || "";

      if (isOk && cookie) {
        const DATA_DIR = path.join(process.cwd(), "data", "qq");
        const LOCAL_CONFIG = path.join(DATA_DIR, "local.config.json");
        fs.mkdirSync(DATA_DIR, { recursive: true });
        let prev = {};
        try { prev = JSON.parse(fs.readFileSync(LOCAL_CONFIG, "utf8")); } catch (_) {}
        fs.writeFileSync(LOCAL_CONFIG, JSON.stringify({ ...prev, cookie, source: "qr-login", updatedAt: new Date().toISOString() }, null, 2));
        setActiveQQCookie(cookie);
      }

      res.setHeader("Cache-Control", "no-store");
      res.json({ isOk: isOk && !!cookie, message: body.message || "", authenticated: isOk && !!cookie });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Serve landing page at / (dev: public/, prod: dist/)
  app.get("/", (_req, res) => {
    const landingPath = path.join(process.cwd(),
      process.env.NODE_ENV === "production" ? "dist" : "public",
      "landing.html");
    if (fs.existsSync(landingPath)) {
      res.sendFile(landingPath);
    } else {
      // Fallback: serve a minimal landing page
      res.type("html").send(`<!doctype html><html lang="zh-CN">
<head><meta charset="utf-8"><title>Phantom FM</title></head>
<body style="font-family:sans-serif;background:#1a1a1a;color:#e0e0e0;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center">
<div><h1 style="color:#FF5F00;font-weight:300;letter-spacing:.15em;font-size:2rem">PHANTOM <span style="font-weight:600">FM</span></h1>
<p style="color:#888;margin:2rem 0">你的 AI 私人电台</p>
<p><a href="/app" style="background:#FF5F00;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600">🎧 打开 Phantom FM</a></p>
</div></body></html>`);
    }
  });

  // ==================== Serve static files / Vite middleware ====================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Resolve Netease & QQ cookies synchronously (env var or saved config) before starting
  const resolvedCookie = resolveCookie();
  if (resolvedCookie.cookie) {
    setActiveCookie(resolvedCookie.cookie);
    console.log(`[server] Netease cookie loaded (source: ${resolvedCookie.source})`);
  } else {
    console.log("[server] No Netease cookie — anonymous mode. Will attempt QR login.");
  }

  const resolvedQQCookie = resolveQQCookie();
  if (resolvedQQCookie.cookie) {
    setActiveQQCookie(resolvedQQCookie.cookie);
    console.log(`[server] QQ Music cookie loaded (source: ${resolvedQQCookie.source})`);
  } else {
    console.log("[server] No QQ Music cookie — anonymous mode. Will attempt QR login.");
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n  🎵 Phantom FM Server → http://localhost:${PORT}\n`);

    // Async: attempt Netease QR login if no cookie is available (non-blocking)
    if (!resolvedCookie.cookie && AUTO_QR_LOGIN) {
      bootstrapNeteaseLogin().then((result) => {
        if (result.ok) {
          setActiveCookie(resolveCookie().cookie);
          console.log(`[server] ✅ Netease login OK (source: ${result.source}, user: ${result.userId})`);
        } else {
          console.warn("[server] ⚠️ Netease anonymous mode — some songs may use QQ Music / YouTube fallback.");
        }
      }).catch((err) => {
        console.warn("[server] Netease QR login error:", err.message);
      });
    }

    // Async: attempt QQ Music QR login if no cookie is available (non-blocking)
    if (!resolvedQQCookie.cookie && AUTO_QR_LOGIN) {
      bootstrapQQLogin().then((result) => {
        if (result.ok) {
          setActiveQQCookie(resolveQQCookie().cookie);
          console.log(`[server] ✅ QQ Music login OK (source: ${result.source})`);
        } else {
          console.warn("[server] ⚠️ QQ Music anonymous mode — some songs may use Netease / YouTube fallback.");
        }
      }).catch((err) => {
        console.warn("[server] QQ Music QR login error:", err.message);
      });
    }
  });

  // Graceful shutdown for cloud container signals
  const shutdown = (signal: string) => {
    console.log(`[server] Received ${signal}, shutting down...`);
    server.close(() => {
      console.log("[server] HTTP server closed");
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000);
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer();
