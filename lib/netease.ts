import Ncm from "NeteaseCloudMusicApi";
import { getActiveCookie } from "./netease-session";

export interface NeteaseTrack {
  id: number;
  name: string;
  artist: string;
  album: string;
  duration: number; // ms
  picUrl?: string;
}

function getCookieParam(): { cookie: string } | undefined {
  const cookie = getActiveCookie();
  return cookie ? { cookie } : undefined;
}

export async function searchNetease(
  query: string,
  limit = 5
): Promise<NeteaseTrack[]> {
  const cookieOpt = getCookieParam();
  try {
    const res = await Ncm.search({ keywords: query, limit, type: 1, ...cookieOpt });
    const body = res.body as any;
    const songs = body?.result?.songs || [];
    return songs.map((s: any) => ({
      id: s.id,
      name: s.name,
      artist: s.artists?.map((a: any) => a.name).join(", ") || "",
      album: s.album?.name || "",
      duration: s.duration || 0,
      picUrl: s.album?.picUrl || "",
    }));
  } catch (err: any) {
    // Rate limiting or API error — return empty, let caller fall through to QQ/YouTube
    const code = err.status || err.body?.code;
    if (code === 405) {
      console.warn(`[netease] Rate limited (405), returning empty results`);
    } else {
      console.warn(`[netease] Search error (${code || err.message}): ${query}`);
    }
    return [];
  }
}

export async function getNeteaseUrl(
  id: number,
  br = 320000,
  expectedDurationMs = 0,
): Promise<string | null> {
  const cookieOpt = getCookieParam();

  const isFullLength = (data: any): boolean => {
    if (!expectedDurationMs || expectedDurationMs < 60_000 || !data?.time) return true;
    const actualDurationMs = Number(data.time);
    const minimumExpectedMs = expectedDurationMs * 0.7;
    if (actualDurationMs > 0 && actualDurationMs < minimumExpectedMs) {
      console.warn(`[netease] Ignoring preview clip: ${actualDurationMs}ms / expected ${expectedDurationMs}ms (id=${id})`);
      return false;
    }
    return true;
  };

  // Strategy 1: song_url_v1 with level (best for VIP members)
  // Only try top 2 quality levels to avoid rate limiting
  const levels = ["lossless", "exhigh"] as const;
  for (const level of levels) {
    try {
      const res = await Ncm.song_url_v1({ id, level: level as any, ...cookieOpt });
      const data = (res.body as any)?.data?.[0];
      if (data?.url && isFullLength(data)) {
        console.log(`[netease] song_url_v1 hit (level=${level}): id=${id}`);
        return data.url;
      }
    } catch (err: any) {
      const code = err.status || err.body?.code;
      if (code === 405) {
        console.warn(`[netease] Rate limited (405) on song_url_v1, stopping`);
        return null; // stop immediately on rate limit
      }
      // Other errors: try next level
    }
  }

  // Strategy 2: fallback to classic song_url with br
  try {
    const res = await Ncm.song_url({ id, br, ...cookieOpt });
    const data = (res.body as any)?.data?.[0];
    if (data?.url && isFullLength(data)) {
      console.log(`[netease] song_url hit (br=${br}): id=${id}`);
      return data.url;
    }
  } catch (err: any) {
    const code = err.status || err.body?.code;
    if (code === 405) {
      console.warn(`[netease] Rate limited (405) on song_url`);
    }
    // fall through
  }

  return null;
}

/**
 * Multi-strategy search: tries several query formats to maximize hit rate
 */
export async function findPlayableTrack(
  title: string,
  artist: string
): Promise<(NeteaseTrack & { url: string }) | null> {
  const queries = [
    `${title} ${artist}`,   // title + artist
    `${artist} ${title}`,   // artist + title
    title,                   // title only
    artist,                  // artist only
  ];

  const tried = new Set<number>();

  for (const q of queries) {
    try {
      const tracks = await searchNetease(q, 5);
      for (const t of tracks) {
        if (tried.has(t.id)) continue;
        tried.add(t.id);

        const url = await getNeteaseUrl(t.id, 320000, t.duration);
        if (url) {
          return { ...t, url };
        }
      }
    } catch {
      // try next strategy
    }
  }

  return null;
}

/**
 * Batch resolve: resolve multiple song queries, returning playable tracks
 */
export async function resolveNeteaseTracks(
  queries: string[]
): Promise<{ query: string; track?: NeteaseTrack & { url: string } }[]> {
  const results: { query: string; track?: NeteaseTrack & { url: string } }[] = [];
  for (const query of queries) {
    const parts = query.split(/\s+-\s+/);
    const title = parts[0]?.trim() || query;
    const artist = parts.slice(1).join(" - ").trim() || "";
    const found = await findPlayableTrack(title, artist);
    results.push({ query, track: found || undefined });
  }
  return results;
}
