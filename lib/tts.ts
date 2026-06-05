import fs from "fs";
import path from "path";
import crypto from "crypto";

const CACHE_DIR = path.join(process.cwd(), "cache/tts");
fs.mkdirSync(CACHE_DIR, { recursive: true });

const VOLCENGINE_DEFAULT_ENDPOINT =
  "https://openspeech.bytedance.com/api/v3/tts/unidirectional";

function md5(text: string): string {
  return crypto.createHash("md5").update(text).digest("hex");
}

function cachePath(
  text: string,
  voiceType: string,
  role = "station"
): string {
  return path.join(CACHE_DIR, `${md5(`${role}:${voiceType}:${text}`)}.mp3`);
}

function buildVolcenginePayload(text: string, voiceType: string) {
  return {
    req_params: {
      text,
      speaker: voiceType,
      additions: JSON.stringify({
        disable_markdown_filter: true,
        enable_language_detector: true,
        enable_latex_tn: true,
        disable_default_bit_rate: true,
        max_length_to_filter_parenthesis: 0,
        cache_config: {
          text_type: 1,
          use_cache: true,
        },
      }),
      audio_params: {
        format: "mp3",
        sample_rate: 24000,
      },
    },
  };
}

function extractJsonObjects(text: string) {
  const objects: string[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && start !== -1) {
        objects.push(text.slice(start, i + 1));
        start = -1;
      }
    }
  }

  const rest = depth > 0 && start !== -1 ? text.slice(start) : "";
  return { objects, rest };
}

export async function synthesize(
  text: string,
  options: {
    voiceType?: string;
    apiKey?: string;
    resourceId?: string;
    endpoint?: string;
  } = {}
): Promise<string> {
  const voiceType =
    options.voiceType ||
    process.env.VOLCENGINE_TTS_VOICE_TYPE ||
    "en_female_nadia_tips_emo_v2_mars_bigtts";
  const apiKey = options.apiKey || process.env.VOLCENGINE_TTS_API_KEY;

  if (!apiKey) {
    throw new Error("VOLCENGINE_TTS_API_KEY not set");
  }

  const cached = cachePath(text, voiceType);
  if (fs.existsSync(cached)) {
    console.log(`[TTS] cache hit → ${path.basename(cached)}`);
    return cached;
  }

  let resourceId = options.resourceId || process.env.VOLCENGINE_TTS_RESOURCE_ID;

  // Auto-detect resource ID based on voice type suffix if not explicitly provided
  if (!options.resourceId && voiceType) {
    if (voiceType.includes("uranus_bigtts")) {
      resourceId = "seed-tts-2.0";
    } else if (voiceType.includes("mars_bigtts")) {
      resourceId = "volc.service_type.10029";
    }
  }

  const preview = text.slice(0, 40) + (text.length > 40 ? "…" : "");
  console.log(`[TTS] synthesizing: "${preview}" (voice: ${voiceType})`);
  const startAt = Date.now();

  const endpoint = options.endpoint || VOLCENGINE_DEFAULT_ENDPOINT;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Api-Key": apiKey,
    "X-Api-Request-Id": crypto.randomUUID(),
    Connection: "keep-alive",
  };
  if (resourceId) {
    headers["X-Api-Resource-Id"] = resourceId;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(buildVolcenginePayload(text, voiceType)),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`Volcengine TTS error ${res.status}: ${err}`);
  }

  const audioChunks: Buffer[] = [];
  let buffer = "";
  const decoder = new TextDecoder();

  for await (const chunk of res.body as any) {
    buffer += decoder.decode(chunk, { stream: true });
    const parsed = extractJsonObjects(buffer);
    buffer = parsed.rest;

    for (const raw of parsed.objects) {
      const msg = JSON.parse(raw);
      if (msg.code && msg.code !== 20000000) {
        throw new Error(
          `Volcengine TTS response error ${msg.code}: ${msg.message || ""}`
        );
      }
      if (msg.data) {
        audioChunks.push(Buffer.from(msg.data, "base64"));
      }
    }
  }

  buffer += decoder.decode();
  const parsed = extractJsonObjects(buffer);
  for (const raw of parsed.objects) {
    const msg = JSON.parse(raw);
    if (msg.code && msg.code !== 20000000) {
      throw new Error(
        `Volcengine TTS response error ${msg.code}: ${msg.message || ""}`
      );
    }
    if (msg.data) {
      audioChunks.push(Buffer.from(msg.data, "base64"));
    }
  }

  if (!audioChunks.length) {
    throw new Error("Volcengine TTS returned no audio data");
  }

  fs.writeFileSync(cached, Buffer.concat(audioChunks));
  console.log(
    `[TTS] done (${((Date.now() - startAt) / 1000).toFixed(1)}s) → ${path.basename(cached)}`
  );
  return cached;
}

export function getTtsFilePath(filename: string): string {
  return path.join(CACHE_DIR, filename);
}
