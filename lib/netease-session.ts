import fs from "fs";
import path from "path";
import Ncm from "NeteaseCloudMusicApi";

const DATA_DIR = path.join(process.cwd(), "data", "netease");
const LOCAL_CONFIG_PATH = path.join(DATA_DIR, "local.config.json");
const QR_LOGIN_PATH = path.join(DATA_DIR, "qr-login.html");

const DEFAULT_LOGIN_TIMEOUT_MS = 180_000; // 3 minutes for QR scan
const POLL_INTERVAL_MS = 2500;

// ── Helpers ──────────────────────────────────────────────────────────

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readLocalConfig(): Record<string, any> {
  try {
    return JSON.parse(fs.readFileSync(LOCAL_CONFIG_PATH, "utf8"));
  } catch {
    return {};
  }
}

function writeLocalConfig(nextConfig: Record<string, any>) {
  ensureDataDir();
  const previous = readLocalConfig();
  const merged = {
    ...previous,
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(LOCAL_CONFIG_PATH, JSON.stringify(merged, null, 2) + "\n", { mode: 0o600 });
  return merged;
}

function hasNeteaseCookie(cookie: string | undefined): boolean {
  return typeof cookie === "string" && /MUSIC_U=|__csrf=/.test(cookie);
}

function maskCookie(cookie: string): string {
  if (!cookie) return "(empty)";
  if (cookie.length <= 12) return cookie.slice(0, 2) + "..." + cookie.slice(-2);
  return cookie.slice(0, 6) + "..." + cookie.slice(-6);
}

// ── Cookie Resolution ────────────────────────────────────────────────

export interface ResolvedCookie {
  cookie: string;
  source: "env" | "local" | "anonymous";
}

export function resolveCookie(): ResolvedCookie {
  // 1. Check NETEASE_COOKIE environment variable
  const envCookie = process.env.NETEASE_COOKIE;
  if (hasNeteaseCookie(envCookie)) {
    console.log("[netease-session] Using cookie from NETEASE_COOKIE env var");
    return { cookie: envCookie!, source: "env" };
  }

  // 2. Check local saved config
  const localConfig = readLocalConfig();
  if (hasNeteaseCookie(localConfig.cookie)) {
    console.log(`[netease-session] Using saved cookie from ${LOCAL_CONFIG_PATH}`);
    return { cookie: localConfig.cookie, source: "local" };
  }

  console.log("[netease-session] No valid cookie found — anonymous access only");
  return { cookie: "", source: "anonymous" };
}

// ── Login Status ─────────────────────────────────────────────────────

export async function verifyLoginStatus(cookie: string): Promise<{ valid: boolean; userId: number | null }> {
  if (!hasNeteaseCookie(cookie)) return { valid: false, userId: null };

  try {
    const res = await Ncm.login_status({ cookie });
    const body = (res as any).body;
    const userId = body?.data?.account?.id || body?.data?.profile?.userId || body?.profile?.userId || null;
    if (userId) return { valid: true, userId };
    return { valid: false, userId: null };
  } catch (err: any) {
    return { valid: false, userId: null };
  }
}

// ── QR Login Flow ────────────────────────────────────────────────────

function writeQrLoginPage(qrImg: string): string {
  ensureDataDir();
  const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Netease Cloud Music — QR Login</title></head>
<body style="font-family: system-ui, sans-serif; margin: 40px; text-align: center;">
  <h1>🎵 Netease Cloud Music Login</h1>
  <p>Scan this QR code with the <strong>Netease Cloud Music mobile app</strong> to unlock full song access.</p>
  <img src="${qrImg}" alt="QR Login" style="width: 260px; height: 260px; border: 2px solid #ddd; border-radius: 8px;">
  <p style="color: #888; font-size: 14px;">Open <code>${QR_LOGIN_PATH}</code> in your browser if you don't see the QR code.</p>
</body>
</html>`;
  fs.writeFileSync(QR_LOGIN_PATH, html, "utf8");
  return QR_LOGIN_PATH;
}

async function createQrLogin(): Promise<{ key: string; qrImg: string; qrPage: string }> {
  // Step 1: Get QR key
  const keyRes = await Ncm.login_qr_key({});
  const key = (keyRes as any).body?.data?.unikey;
  if (!key) throw new Error("Failed to get QR login key from Netease API");

  // Step 2: Create QR code
  const qrRes = await Ncm.login_qr_create({ key, qrimg: true });
  const qrImg = (qrRes as any).body?.data?.qrimg || "";
  const qrPage = qrImg ? writeQrLoginPage(qrImg) : "";

  console.log(`[netease-session] QR login page written to: ${qrPage}`);
  return { key, qrImg, qrPage };
}

async function pollQrLogin(key: string, timeoutMs: number): Promise<{ ok: boolean; cookie?: string; reason?: string }> {
  const deadline = Date.now() + timeoutMs;
  let lastCode: number | null = null;

  while (Date.now() < deadline) {
    const res = await Ncm.login_qr_check({ key });
    const body = (res as any).body;
    const code = body?.code as number;

    if (code !== lastCode) {
      if (code === 801) console.log("[netease-session] ⏳ Waiting for QR scan...");
      else if (code === 802) console.log("[netease-session] 📱 Scan confirmed — authorize in the app...");
      else if (code === 803) {
        const cookie = body?.cookie || "";
        if (cookie) return { ok: true, cookie };
      }
      lastCode = code;
    }

    if (code === 800) return { ok: false, reason: "QR code expired. Please restart to try again." };
    if (code === 803) return { ok: true, cookie: body?.cookie || "" };

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  return { ok: false, reason: "Login timed out. Please try again." };
}

// ── Bootstrap ────────────────────────────────────────────────────────

export async function bootstrapNeteaseLogin(): Promise<{ ok: boolean; source: string; userId?: number }> {
  const resolved = resolveCookie();

  // If we have a cookie, verify it's still valid
  if (resolved.cookie) {
    const status = await verifyLoginStatus(resolved.cookie);
    if (status.valid) {
      console.log(`[netease-session] ✅ ${resolved.source} cookie valid — user ID: ${status.userId}`);
      return { ok: true, source: resolved.source, userId: status.userId ?? undefined };
    }
    console.warn(`[netease-session] ⚠️ ${resolved.source} cookie is invalid or expired`);
  }

  // No valid cookie — create QR login
  console.log("\n[netease-session] 🔐 No valid Netease cookie found.");
  console.log("[netease-session] Starting QR login flow...\n");

  try {
    const qr = await createQrLogin();
    console.log(`[netease-session] 📱 Open this file in your browser to scan the QR code:`);
    console.log(`[netease-session]    file://${qr.qrPage}\n`);
    console.log("[netease-session] ⏳ Waiting for you to scan with Netease Cloud Music app...\n");

    const result = await pollQrLogin(qr.key, DEFAULT_LOGIN_TIMEOUT_MS);

    if (result.ok && result.cookie) {
      writeLocalConfig({ cookie: result.cookie, source: "qr-login" });
      console.log(`[netease-session] ✅ Login successful! Cookie saved to ${LOCAL_CONFIG_PATH}`);
      const status = await verifyLoginStatus(result.cookie);
      return { ok: true, source: "qr-login", userId: status.userId ?? undefined };
    }

    console.warn(`[netease-session] ⚠️ ${result.reason} Continuing with anonymous access.`);
    return { ok: false, source: "anonymous" };
  } catch (err: any) {
    console.error(`[netease-session] ❌ QR login failed: ${err.message}`);
    console.warn("[netease-session] Continuing with anonymous access — some songs may not play.");
    return { ok: false, source: "anonymous" };
  }
}

// ── Get active cookie ────────────────────────────────────────────────

let _activeCookie = "";

export function setActiveCookie(cookie: string) {
  _activeCookie = cookie;
}

export function getActiveCookie(): string {
  // If already set in memory, use it
  if (_activeCookie) return _activeCookie;
  // Otherwise resolve from env/local config
  const resolved = resolveCookie();
  _activeCookie = resolved.cookie;
  return _activeCookie;
}
