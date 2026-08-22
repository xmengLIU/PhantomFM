import fs from "fs";
import path from "path";
import { getQQLoginQr, checkQQLoginQr } from "@sansenjian/qq-music-api/sdk";

const DATA_DIR = path.join(process.cwd(), "data", "qq");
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

function hasQQCookie(cookie: string | undefined): boolean {
  return typeof cookie === "string" && /uin=|qqmusic_key=/.test(cookie);
}

// ── Cookie Resolution ────────────────────────────────────────────────

export interface ResolvedCookie {
  cookie: string;
  source: "env" | "local" | "anonymous";
}

export function resolveCookie(): ResolvedCookie {
  // 1. Check QQ_COOKIE environment variable
  const envCookie = process.env.QQ_COOKIE;
  if (hasQQCookie(envCookie)) {
    console.log("[qq-session] Using cookie from QQ_COOKIE env var");
    return { cookie: envCookie!, source: "env" };
  }

  // 2. Check local saved config
  const localConfig = readLocalConfig();
  if (hasQQCookie(localConfig.cookie)) {
    console.log(`[qq-session] Using saved cookie from ${LOCAL_CONFIG_PATH}`);
    return { cookie: localConfig.cookie, source: "local" };
  }

  console.log("[qq-session] No valid cookie found — anonymous access only");
  return { cookie: "", source: "anonymous" };
}

// ── QR Login Flow ────────────────────────────────────────────────────

function writeQrLoginPage(qrImg: string): string {
  ensureDataDir();
  const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>QQ Music — QR Login</title></head>
<body style="font-family: system-ui, sans-serif; margin: 40px; text-align: center;">
  <h1>🎵 QQ Music Login</h1>
  <p>Scan this QR code with the <strong>QQ Music mobile app</strong> or <strong>QQ app</strong> to unlock full song access.</p>
  <img src="${qrImg}" alt="QR Login" style="width: 260px; height: 260px; border: 2px solid #ddd; border-radius: 8px;">
  <p style="color: #888; font-size: 14px;">Open <code>${QR_LOGIN_PATH}</code> in your browser if you don't see the QR code.</p>
</body>
</html>`;
  fs.writeFileSync(QR_LOGIN_PATH, html, "utf8");
  return QR_LOGIN_PATH;
}

async function createQrLogin(): Promise<{ ptqrtoken: string; qrsig: string; qrImg: string; qrPage: string }> {
  const res = await getQQLoginQr();
  const body = res.body as any;
  const ptqrtoken = body.ptqrtoken;
  const qrsig = body.qrsig;
  const qrImg = body.img || "";

  if (!ptqrtoken || !qrsig) throw new Error("Failed to get QR login token from QQ Music API");

  const qrPage = qrImg ? writeQrLoginPage(qrImg) : "";

  console.log(`[qq-session] QR login page written to: ${qrPage}`);
  return { ptqrtoken, qrsig, qrImg, qrPage };
}

async function pollQrLogin(
  ptqrtoken: string,
  qrsig: string,
  timeoutMs: number
): Promise<{ ok: boolean; cookie?: string; reason?: string }> {
  const deadline = Date.now() + timeoutMs;
  let lastMessage: string | null = null;

  while (Date.now() < deadline) {
    const res = await checkQQLoginQr({ ptqrtoken, qrsig });
    const body = res.body as any;
    const isOk = body.isOk === true;
    const message = body.message || "";
    const refresh = body.refresh === true;

    if (message !== lastMessage) {
      console.log(`[qq-session] ${message}`);
      lastMessage = message;
    }

    if (isOk) {
      // The SDK returns the assembled cookie string inside `session`:
      //   body.session = { loginUin, uin, cookie, cookieList, cookieObject }
      const cookie = body.session?.cookie || body.cookie || body.data?.cookie || "";
      return { ok: true, cookie };
    }

    // refresh=true means scanned but waiting for confirmation
    // isOk=false + message="未扫描二维码" means waiting for scan
    // isOk=false + refresh=true means QR expired

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  return { ok: false, reason: "Login timed out. Please try again." };
}

// ── Bootstrap ────────────────────────────────────────────────────────

export async function bootstrapQQLogin(): Promise<{ ok: boolean; source: string }> {
  const resolved = resolveCookie();

  // If we have a cookie, assume it's valid (no verify endpoint like Netease)
  if (resolved.cookie) {
    console.log(`[qq-session] ✅ ${resolved.source} cookie loaded`);
    return { ok: true, source: resolved.source };
  }

  // No valid cookie — create QR login
  console.log("\n[qq-session] 🔐 No valid QQ Music cookie found.");
  console.log("[qq-session] Starting QR login flow...\n");

  try {
    const qr = await createQrLogin();
    console.log(`[qq-session] 📱 Open this file in your browser to scan the QR code:`);
    console.log(`[qq-session]    file://${qr.qrPage}\n`);
    console.log("[qq-session] ⏳ Waiting for you to scan with QQ Music / QQ app...\n");

    const result = await pollQrLogin(qr.ptqrtoken, qr.qrsig, DEFAULT_LOGIN_TIMEOUT_MS);

    if (result.ok && result.cookie) {
      writeLocalConfig({ cookie: result.cookie, source: "qr-login" });
      console.log(`[qq-session] ✅ Login successful! Cookie saved to ${LOCAL_CONFIG_PATH}`);
      return { ok: true, source: "qr-login" };
    }

    console.warn(`[qq-session] ⚠️ ${result.reason} Continuing with anonymous access.`);
    return { ok: false, source: "anonymous" };
  } catch (err: any) {
    console.error(`[qq-session] ❌ QR login failed: ${err.message}`);
    console.warn("[qq-session] Continuing with anonymous access.");
    return { ok: false, source: "anonymous" };
  }
}

// ── Get active cookie ────────────────────────────────────────────────

let _activeCookie = "";

export function setActiveCookie(cookie: string) {
  _activeCookie = cookie;
}

export function getActiveCookie(): string {
  if (_activeCookie) return _activeCookie;
  const resolved = resolveCookie();
  _activeCookie = resolved.cookie;
  return _activeCookie;
}
