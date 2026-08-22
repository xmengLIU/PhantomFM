import { search, getMusicPlay } from "@sansenjian/qq-music-api/sdk";
import { getActiveCookie } from "./qq-session";

export interface QQTrack {
  songmid: string;
  name: string;
  artist: string;
  album: string;
  duration: number; // seconds
  albummid?: string;
}

function getCookieParam(): string | undefined {
  const cookie = getActiveCookie();
  return cookie || undefined;
}

export async function searchQQ(
  query: string,
  limit = 5
): Promise<QQTrack[]> {
  const cookie = getCookieParam();
  try {
    const res = await search({
      key: query,
      limit,
      option: cookie ? { headers: { Cookie: cookie } } : undefined,
    });
    const data = (res.body as any)?.response?.data;
    const songs = data?.song?.list || [];
    return songs.map((s: any) => ({
      songmid: s.songmid || s.media_mid || "",
      name: s.songname || s.name || "",
      artist: Array.isArray(s.singer)
        ? s.singer.map((sg: any) => sg.name).join(", ")
        : "",
      album: s.albumname || s.album || "",
      duration: s.interval || 0, // seconds
      albummid: s.albummid || "",
    }));
  } catch (err: any) {
    console.warn(`[qq] Search error: ${err.message || err.status || err} for "${query}"`);
    return [];
  }
}

/**
 * Get a playable URL for a QQ Music track.
 * Tries multiple quality levels from high to low.
 */
export async function getQQUrl(
  songmid: string,
  cookie?: string
): Promise<string | null> {
  const effectiveCookie = cookie || getCookieParam() || "";

  // QQ may expose different quality files per track/account. 192 is not a
  // supported value in the SDK (it normalizes to the default), so include the
  // actual fallback levels as well.
  const qualities = ["320", "128", "m4a"] as const;
  for (const quality of qualities) {
    try {
      const res = await getMusicPlay({
        songmid,
        quality: quality as any,
        cookie: effectiveCookie,
      });
      const playUrlData = (res.body as any)?.data?.playUrl;
      const url = playUrlData?.[songmid]?.url;
      if (url) {
        console.log(`[qq] getMusicPlay hit (quality=${quality}): songmid=${songmid}`);
        return url;
      }
    } catch (err: any) {
      console.warn(`[qq] getMusicPlay error (quality=${quality}): ${err.message || err.status || err}`);
      // try next quality unless rate limited
    }
  }

  return null;
}

/**
 * Multi-strategy search: tries several query formats to maximize hit rate
 */
export async function findPlayableTrack(
  title: string,
  artist: string
): Promise<(QQTrack & { url: string }) | null> {
  const queries = [
    `${title} ${artist}`,   // title + artist
    `${artist} ${title}`,   // artist + title
    title,                   // title only
    artist,                  // artist only
  ];

  const tried = new Set<string>();

  for (const q of queries) {
    try {
      const tracks = await searchQQ(q, 5);
      for (const t of tracks) {
        if (tried.has(t.songmid)) continue;
        tried.add(t.songmid);

        const url = await getQQUrl(t.songmid);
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
export async function resolveQQTracks(
  queries: string[]
): Promise<{ query: string; track?: QQTrack & { url: string } }[]> {
  const results: { query: string; track?: QQTrack & { url: string } }[] = [];
  for (const query of queries) {
    const parts = query.split(/\s+-\s+/);
    const title = parts[0]?.trim() || query;
    const artist = parts.slice(1).join(" - ").trim() || "";
    const found = await findPlayableTrack(title, artist);
    results.push({ query, track: found || undefined });
  }
  return results;
}
