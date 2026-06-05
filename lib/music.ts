import { spawn } from "child_process";

const TIMEOUT_MS = 30000;
const YT_DLP_COMMAND = "python";
const YT_DLP_ARGS = ["-m", "yt_dlp"];

interface TrackResult {
  query: string;
  title: string;
  artist: string;
  streamUrl: string | null;
  sourceUrl: string | null;
  duration: number | null;
}

function runYtDlp(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const proc = spawn(YT_DLP_COMMAND, [...YT_DLP_ARGS, ...args], {
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error("yt-dlp timeout"));
    }, TIMEOUT_MS);

    proc.stdout.on("data", (d: Buffer) => {
      stdout += d.toString();
    });

    proc.stderr.on("data", (d: Buffer) => {
      stderr += d.toString();
    });

    proc.on("close", (code: number | null) => {
      clearTimeout(timer);
      if (code !== 0 && code !== null) {
        reject(new Error(`yt-dlp exited with code ${code}: ${stderr.slice(0, 200)}`));
        return;
      }
      resolve(stdout.trim());
    });

    proc.on("error", (err: Error) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

/**
 * Get a direct audio stream URL from YouTube in one call.
 * Uses ytsearch + bestaudio format for speed.
 */
export async function getStreamUrl(query: string): Promise<string | null> {
  try {
    const out = await runYtDlp([
      `ytsearch1:${query}`,
      "-f", "bestaudio",
      "--get-url",
      "--no-playlist",
      "--flat-playlist",
    ]);
    const url = out.split("\n")[0].trim();
    return url?.startsWith("http") ? url : null;
  } catch (err) {
    console.warn("[music] stream URL failed:", (err as Error).message);
    return null;
  }
}

export async function getTrack(query: string): Promise<TrackResult | null> {
  console.log(`[music] resolving: "${query}"`);

  try {
    const out = await runYtDlp([
      `ytsearch1:${query}`,
      "-f", "bestaudio",
      "--get-url",
      "--print", "%(title).200s -- %(uploader).100s",
      "--no-playlist",
      "--flat-playlist",
    ]);

    const lines = out.split("\n");
    const streamUrl = lines.find(l => l.startsWith("http")) || null;
    const infoLine = lines.find(l => !l.startsWith("http")) || query;
    const parts = infoLine.split(/\s+--\s+/);

    if (!streamUrl) {
      console.log(`[music] not found: "${query}"`);
      return null;
    }

    const title = parts[0]?.trim() || query;
    const artist = parts[1]?.trim() || "Unknown Artist";

    console.log(`[music] resolved: "${title}" — ${artist}`);
    return { query, title, artist, streamUrl, sourceUrl: null, duration: null };
  } catch (err) {
    console.warn("[music] failed:", (err as Error).message);
    return null;
  }
}

export async function resolveTracks(queries: string[]): Promise<{
  tracks: TrackResult[];
  failed: string[];
}> {
  const tracks: TrackResult[] = [];
  const failed: string[] = [];

  for (const query of queries) {
    const track = await getTrack(query);
    if (track?.streamUrl) {
      tracks.push(track);
    } else {
      failed.push(query);
    }
  }

  return { tracks, failed };
}
