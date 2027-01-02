import { INDEX_HTML, STYLES_CSS, APP_JS, CSS_ETAG, JS_ETAG, ASSET_VERSION } from './assets.js';

const GB = 1024 * 1024 * 1024;
const DAY_MS = 24 * 60 * 60 * 1000;

const STORAGE_TIERS = {
  perm: { label: '永久免費', freeBytes: 15 * GB, ttlDays: null },
  '30d': { label: '30天免費', freeBytes: 25 * GB, ttlDays: 30 },
  '7d': { label: '7天免費', freeBytes: 60 * GB, ttlDays: 7 },
};

const PACKAGES = {
  small: { code: 'small', name: '小檔組合', uploads: 300, bytesLimit: 30 * GB, validDays: 31, priceCny: 2 },
  standard: { code: 'standard', name: '常用組合', uploads: 800, bytesLimit: 80 * GB, validDays: 31, priceCny: 5 },
  large: { code: 'large', name: '大檔組合', uploads: 50, bytesLimit: 150 * GB, validDays: 31, priceCny: 6 },
};

const PRICING = {
  storageOveragePerGbPerDay: 0.02,
  freeDownloadsPerHour: 30,
  freeDownloadsPerDay: 30,
  downloadOverageBlock: 100,
  downloadOveragePrice: 0.1,
  freeUploadsPerDay: 60,
  freeUploadsPerMonth: 60,
  uploadOverageBlock: 100,
  uploadOveragePrice: 0.7,
};

// 到期後：1 天緩和（仍可下載）→ 2 天緩衝（不可下載，僅能建立保留訂單）→ 排程刪除，不可復原。
const EXPIRY_POLICY = {
  graceMs: 1 * DAY_MS,
  bufferMs: 2 * DAY_MS,
};
const GRACE_BUFFER_MS = EXPIRY_POLICY.graceMs + EXPIRY_POLICY.bufferMs;

// 充值保留沿用既有超額儲存單價（¥0.02/GB/日）× 檔案大小 × 原週期天數，最低 ¥1。
// 訂單只會停在 pending，不會延長檔案或發放組合。
const RETAIN_MIN_PRICE_CNY = 1;

// 預充值只建立 pending 訂單，不入帳、不做成可扣款餘額。
const PREPAID_MIN_CNY = 1;
const PREPAID_MAX_CNY = 10000;

const USER_SESSION_TTL_MS = 30 * DAY_MS;
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const PASSWORD_MIN_LENGTH = 8;
const PBKDF2_ITERATIONS = 100000;

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';
const VERIFY_HUMAN_EMAIL = 'Verify-human@wusper.com';
const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000;

const PERSONAL_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com',
  'icloud.com', 'me.com', 'mac.com',
  'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
  'outlook.jp', 'outlook.hk', 'outlook.com.tw', 'hotmail.co.uk', 'hotmail.com.hk', 'hotmail.com.tw',
  'yahoo.com', 'yahoo.com.hk', 'yahoo.com.tw', 'yahoo.co.jp', 'yahoo.co.uk', 'ymail.com', 'rocketmail.com',
  'qq.com', 'foxmail.com', '163.com', '126.com', 'yeah.net', 'sina.com', 'sina.cn', 'sohu.com', 'aliyun.com',
  'proton.me', 'protonmail.com', 'pm.me',
  'fastmail.com', 'zoho.com', 'aol.com',
  'naver.com', 'daum.net', 'hanmail.net',
  'mail.ru', 'yandex.ru', 'yandex.com',
  'gmx.com', 'gmx.de', 'web.de',
  'tutanota.com', 'tuta.io', 'tuta.com',
]);

function extractBareEmail(raw) {
  const s = String(raw || '').trim();
  const angle = s.match(/<([^<>]+)>/);
  return (angle ? angle[1] : s).trim().toLowerCase();
}

function canonicalizePersonalEmail(raw) {
  const bare = extractBareEmail(raw);
  const m = bare.match(/^([a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64})@([a-z0-9.-]{1,253})$/);
  if (!m) return { ok: false, error: '無效的電子郵件格式' };
  let local = m[1];
  let domain = m[2];
  if (!PERSONAL_EMAIL_DOMAINS.has(domain)) {
    return {
      ok: false,
      error: '僅允許使用個人郵箱（如 Gmail、iCloud、Outlook、QQ、163、Yahoo、Proton 等），不接受自訂域名郵箱',
    };
  }
  if (domain === 'googlemail.com') domain = 'gmail.com';
  const plusIdx = local.indexOf('+');
  if (plusIdx > 0) local = local.slice(0, plusIdx);
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  if (!local) return { ok: false, error: '無效的電子郵件格式' };
  return { ok: true, rawEmail: bare, canonicalEmail: `${local}@${domain}`, domain };
}

function maskEmail(raw) {
  const bare = extractBareEmail(raw);
  const parts = bare.split('@');
  if (parts.length !== 2) return '***';
  const [local, domain] = parts;
  const shown = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${shown}***@${domain}`;
}

function decodeMimeWord(charset, encoding, encodedText) {
  try {
    let bytes;
    if (encoding.toUpperCase() === 'B') {
      const bin = atob(encodedText.replace(/\s+/g, ''));
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      const q = encodedText.replace(/_/g, ' ');
      const arr = [];
      for (let i = 0; i < q.length; i++) {
        if (q[i] === '=' && i + 2 < q.length && /^[0-9a-fA-F]{2}$/.test(q.slice(i + 1, i + 3))) {
          arr.push(parseInt(q.slice(i + 1, i + 3), 16));
          i += 2;
        } else {
          arr.push(q.charCodeAt(i));
        }
      }
      bytes = new Uint8Array(arr);
    }
    return new TextDecoder(charset || 'utf-8', { fatal: false }).decode(bytes);
  } catch {
    return encodedText;
  }
}

function decodeMimeHeader(raw) {
  const s = String(raw || '').replace(/\r?\n[ \t]+/g, ' ').trim();
  const joined = s.replace(/\?=\s+=\?/g, '?==?');
  return joined.replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g, (_m, cs, enc, txt) => decodeMimeWord(cs, enc, txt)).trim();
}

async function isEmailAlreadyUsedInUsers(env, canonicalEmail, rawEmail) {
  const direct = await env.DB.prepare('SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(email) = ? LIMIT 1')
    .bind(canonicalEmail, rawEmail)
    .first();
  if (direct) return true;
  const domain = canonicalEmail.split('@')[1] || '';
  if (domain === 'gmail.com') {
    const rows = await env.DB.prepare("SELECT email FROM users WHERE LOWER(email) LIKE '%@gmail.com' OR LOWER(email) LIKE '%@googlemail.com'")
      .all();
    for (const r of rows.results || []) {
      const c = canonicalizePersonalEmail(r.email);
      if (c.ok && c.canonicalEmail === canonicalEmail) return true;
    }
  }
  return false;
}


const DEFAULT_SETTINGS = {
  auto_quarantine_score: 80,
  auto_review_score: 40,
  report_auto_hold_threshold: 2,
  auto_hold_executables: 1,
  repeat_offender_boost: 30,
  csam_auto_quarantine: 1,
  ai_vision_csam_enabled: 1,
  ai_text_guard_enabled: 1,
  auto_suspend_csam_uploader: 1,
  strict_media_pre_review: 0,
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders },
  });
}

function dateKeyUTC8(ts = Date.now()) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function monthKeyUTC8(ts = Date.now()) {
  return dateKeyUTC8(ts).slice(0, 7);
}

function hourKeyUTC8(ts = Date.now()) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 13);
}

function randomCode(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length];
  return out;
}

async function sha256Hex(input) {
  const buf = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const hashBuf = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualStr(a, b) {
  const ab = new TextEncoder().encode(String(a || ''));
  const bb = new TextEncoder().encode(String(b || ''));
  if (ab.length !== bb.length || ab.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

function b64urlEncode(bytes) {
  let str = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) str += String.fromCharCode(arr[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64urlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// -----------------------------------------------------------------------------
// Admin Authentication (Completely decoupled from user username/password system)
// Supports: (1) Cloudflare Access header, (2) Signed HMAC token from ADMIN_ACCESS_KEY
// -----------------------------------------------------------------------------
async function hmacSign(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return b64urlEncode(new Uint8Array(sig));
}

async function issueAdminToken(secret) {
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({
    scope: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 3600 * 1000,
    jti: randomCode(8),
  })));
  const sig = await hmacSign(secret, payload);
  return `wda_${payload}.${sig}`;
}

async function verifyAdminToken(token, secret) {
  if (!token || !secret || !token.startsWith('wda_')) return null;
  const body = token.slice(4);
  const dot = body.indexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = body.slice(0, dot);
  const sig = body.slice(dot + 1);
  const expected = await hmacSign(secret, payloadB64);
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(b64urlDecode(payloadB64)));
    if (parsed.scope !== 'admin' || !parsed.exp || parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function ensureAdminCountersTable(env) {
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS admin_counters (' +
    'key TEXT PRIMARY KEY,' +
    'value INTEGER NOT NULL DEFAULT 0,' +
    'updated_at INTEGER NOT NULL)'
  ).run();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO admin_counters (key, value, updated_at) VALUES ('shield_blocked', 0, ?)").bind(now),
    env.DB.prepare("INSERT OR IGNORE INTO admin_counters (key, value, updated_at) VALUES ('human_verify_failed', 0, ?)").bind(now),
  ]);
}

async function bumpAdminCounter(env, key, delta = 1) {
  try {
    await ensureAdminCountersTable(env);
    const now = Date.now();
    const d = Math.max(1, Number(delta) || 1);
    await env.DB.prepare(
      'INSERT INTO admin_counters (key, value, updated_at) VALUES (?, ?, ?) ' +
      'ON CONFLICT(key) DO UPDATE SET value = value + excluded.value, updated_at = excluded.updated_at'
    ).bind(key, d, now).run();
  } catch (e) {
    console.error('bumpAdminCounter failed', key, e && e.message ? e.message : e);
  }
}


const SUPPORT_CATEGORIES = {
  review_appeal: '檔案審核／誤封申訴',
  upload_download: '上傳／下載異常',
  billing: '付款／套餐問題',
  account: '帳號與登入',
  other: '其他',
};

async function ensureSupportTicketsTable(env) {
  await env.DB.batch([
    env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS support_tickets (' +
      'id TEXT PRIMARY KEY,' +
      'ticket_no TEXT UNIQUE NOT NULL,' +
      'owner_id TEXT NOT NULL,' +
      'username TEXT NOT NULL,' +
      'category TEXT NOT NULL,' +
      'category_label TEXT NOT NULL,' +
      'description TEXT NOT NULL,' +
      'ref_code TEXT,' +
      "status TEXT NOT NULL DEFAULT 'open'," +
      'admin_reply TEXT,' +
      'admin_note TEXT,' +
      'replied_by TEXT,' +
      'replied_at INTEGER,' +
      'created_at INTEGER NOT NULL,' +
      'updated_at INTEGER NOT NULL)'
    ),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_support_tickets_owner ON support_tickets(owner_id, created_at DESC)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status, created_at DESC)'),
  ]);
}

function generateTicketNo() {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tail = '';
  const buf = new Uint8Array(6);
  crypto.getRandomValues(buf);
  for (let i = 0; i < 6; i++) tail += chars[buf[i] % chars.length];
  return `SUP${y}${m}${d}${tail}`;
}

async function ensureAdminFcmTable(env) {
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS admin_fcm_tokens (' +
    'token TEXT PRIMARY KEY,' +
    "platform TEXT NOT NULL DEFAULT 'android'," +
    "app_id TEXT NOT NULL DEFAULT 'com.wusper.driveadmin'," +
    'created_at INTEGER NOT NULL,' +
    'updated_at INTEGER NOT NULL,' +
    'last_seen_at INTEGER NOT NULL)'
  ).run();
}

function parseFirebaseServiceAccount(env) {
  const raw = env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try { return typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return null; }
}

function pemToArrayBuffer(pem) {
  const b64 = String(pem).replace(/-----BEGIN PRIVATE KEY-----/, '').replace(/-----END PRIVATE KEY-----/, '').replace(/\s+/g, '');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

async function getFirebaseAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64urlEncode(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claim = b64urlEncode(new TextEncoder().encode(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })));
  const unsigned = header + '.' + claim;
  const key = await crypto.subtle.importKey('pkcs8', pemToArrayBuffer(sa.private_key), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const assertion = unsigned + '.' + b64urlEncode(new Uint8Array(sig));
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.access_token) throw new Error(data.error || ('firebase_token_' + resp.status));
  return data.access_token;
}

async function pushAdminFcm(env, opts = {}) {
  const type = opts.type || 'general';
  const title = opts.title;
  const body = opts.body;
  const data = opts.data || {};
  const sa = parseFirebaseServiceAccount(env);
  if (!sa || !sa.client_email || !sa.private_key || !sa.project_id) return { ok: false, reason: 'FIREBASE_SERVICE_ACCOUNT_missing' };
  try {
    await ensureAdminFcmTable(env);
    const rows = await env.DB.prepare('SELECT token FROM admin_fcm_tokens ORDER BY updated_at DESC LIMIT 40').all();
    const tokens = (rows.results || []).map((r) => r.token).filter(Boolean);
    if (!tokens.length) return { ok: true, sent: 0, reason: 'no_tokens' };
    const accessToken = await getFirebaseAccessToken(sa);
    let sent = 0;
    const stale = [];
    for (const token of tokens) {
      const merged = Object.assign({ type: type, title: title, body: body }, data);
      const payload = {
        message: {
          token,
          data: Object.fromEntries(Object.entries(merged).map(([k, v]) => [k, String(v == null ? '' : v)])),
          android: { priority: 'HIGH' },
        },
      };
      const resp = await fetch('https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (resp.ok) sent += 1;
      else {
        const err = await resp.json().catch(() => ({}));
        const status = (err.error && err.error.status) || '';
        if (resp.status === 404 || status === 'NOT_FOUND' || status === 'UNREGISTERED') stale.push(token);
      }
    }
    for (const token of stale) await env.DB.prepare('DELETE FROM admin_fcm_tokens WHERE token = ?').bind(token).run();
    return { ok: true, sent: sent, stale: stale.length };
  } catch (e) {
    return { ok: false, reason: (e && e.message) || 'fcm_send_failed' };
  }
}


async function ensureAdminFcmReviewSeen(env) {
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS admin_fcm_review_seen (' +
    'file_id TEXT PRIMARY KEY,' +
    'status TEXT NOT NULL,' +
    'notified_at INTEGER NOT NULL)'
  ).run();
}

// Push when a file newly enters pending_review or quarantined (same events the old monitor polled).
async function sweepAdminReviewFcm(env) {
  try {
    if (!parseFirebaseServiceAccount(env)) return;
    await ensureAdminFcmReviewSeen(env);
    await ensureAdminCountersTable(env);
    const seeded = await env.DB.prepare("SELECT value FROM admin_counters WHERE key = 'fcm_review_seeded'").first();
    const rows = await env.DB.prepare(
      "SELECT id, filename, moderation_status, risk_score, moderation_reason, scan_summary FROM files WHERE deleted_at IS NULL AND moderation_status IN ('pending_review', 'quarantined') ORDER BY created_at DESC LIMIT 200"
    ).all();
    const files = (rows.results || []).filter((f) => !isScanStagePending(f));
    const now = Date.now();
    if (!seeded || Number(seeded.value || 0) !== 1) {
      const stmts = files.map((f) => env.DB.prepare(
        'INSERT OR REPLACE INTO admin_fcm_review_seen (file_id, status, notified_at) VALUES (?, ?, ?)'
      ).bind(f.id, f.moderation_status, now));
      stmts.push(env.DB.prepare(
        "INSERT OR REPLACE INTO admin_counters (key, value, updated_at) VALUES ('fcm_review_seeded', 1, ?)"
      ).bind(now));
      await env.DB.batch(stmts);
      return;
    }
    const seenRes = await env.DB.prepare('SELECT file_id, status FROM admin_fcm_review_seen').all();
    const seen = new Map((seenRes.results || []).map((r) => [r.file_id, r.status]));
    const currentIds = new Set(files.map((f) => f.id));
    for (const f of files) {
      if (seen.get(f.id) === f.moderation_status) continue;
      await env.DB.prepare(
        'INSERT OR REPLACE INTO admin_fcm_review_seen (file_id, status, notified_at) VALUES (?, ?, ?)'
      ).bind(f.id, f.moderation_status, now).run();
      const label = f.moderation_status === 'quarantined' ? '\u5df2\u9694\u96e2' : '\u5f85\u5be9\u6838';
      await pushAdminFcm(env, {
        type: f.moderation_status === 'quarantined' ? 'moderation' : 'review',
        title: '\u5f85\u8655\u7406\u6a94\u6848 \u00b7 ' + label,
        body: String(f.filename || '') + ' \u00b7 \u98a8\u96aa ' + String(f.risk_score || 0),
        data: { fileId: String(f.id), status: String(f.moderation_status) },
      });
    }
    for (const [id] of seen) {
      if (!currentIds.has(id)) {
        await env.DB.prepare('DELETE FROM admin_fcm_review_seen WHERE file_id = ?').bind(id).run();
      }
    }
  } catch (e) {
    console.error('sweepAdminReviewFcm failed', e && e.message ? e.message : e);
  }
}

async function authenticateAdmin(request, env) {
  // 1. Cloudflare Access Zero Trust header
  const cfEmail = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (cfEmail && env.ALLOW_CF_ACCESS !== '0') {
    return { ok: true, actor: `cf-access:${cfEmail}`, method: 'cloudflare_access', email: cfEmail };
  }
  // 2. Signed Admin Session Token (issued via ADMIN_ACCESS_KEY)
  const adminToken = request.headers.get('X-Admin-Token') || '';
  if (adminToken && env.ADMIN_ACCESS_KEY) {
    const verified = await verifyAdminToken(adminToken, env.ADMIN_ACCESS_KEY);
    if (verified) return { ok: true, actor: 'admin:key', method: 'access_key', exp: verified.exp };
  }
  // 3. In-app admin: HMAC user session whose DB role is admin.
  //    Only the first successful Google sign-in is promoted (see claimFirstGoogleAdmin).
  //    This does not accept unsigned tokens, passwords, or non-admin users.
  const sessionUser = await requireUser(request, env);
  if (sessionUser && sessionUser.role === 'admin') {
    return { ok: true, actor: `user:${sessionUser.id}`, method: 'user_admin', email: sessionUser.email || '' };
  }
  return null;
}

// -----------------------------------------------------------------------------
// User passwords (PBKDF2-SHA256) and HMAC session tokens (AUTH_SECRET)
// -----------------------------------------------------------------------------
function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email || '',
    role: user.role || 'user',
    auth_provider: user.auth_provider || 'password',
    created_at: user.created_at,
  };
}

let dummyPasswordHash;

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64urlEncode(salt)}$${b64urlEncode(new Uint8Array(bits))}`;
}

async function verifyPassword(password, stored) {
  if (!stored || !String(stored).startsWith('pbkdf2$')) return false;
  const parts = String(stored).split('$');
  if (parts.length !== 4) return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10000 || iterations > 2000000) return false;
  let salt, expected;
  try {
    salt = b64urlDecode(parts[2]);
    expected = b64urlDecode(parts[3]);
  } catch {
    return false;
  }
  if (!expected.length) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    expected.length * 8
  );
  const actual = new Uint8Array(bits);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
  return diff === 0;
}

async function issueUserToken(env, user) {
  if (!env.AUTH_SECRET) {
    const err = new Error('AUTH_SECRET_MISSING');
    err.code = 'AUTH_SECRET_MISSING';
    throw err;
  }
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({
    id: user.id,
    username: user.username,
    iat: Date.now(),
    exp: Date.now() + USER_SESSION_TTL_MS,
  })));
  const sig = await hmacSign(env.AUTH_SECRET, payload);
  return `wd_${payload}.${sig}`;
}

async function decodeUserToken(authHeader, env) {
  if (!authHeader || !authHeader.startsWith('Bearer ') || !env.AUTH_SECRET) return null;
  const raw = authHeader.slice(7).trim();
  if (!raw.startsWith('wd_')) return null;
  const body = raw.slice(3);
  const dot = body.lastIndexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = body.slice(0, dot);
  const sig = body.slice(dot + 1);
  const expected = await hmacSign(env.AUTH_SECRET, payloadB64);
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(b64urlDecode(payloadB64)));
    if (!parsed?.id || !parsed.username || !parsed.exp || parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function requireUser(request, env) {
  const session = await decodeUserToken(request.headers.get('Authorization'), env);
  if (!session) return null;
  const row = await env.DB.prepare(
    'SELECT id, username, email, role, auth_provider, created_at FROM users WHERE id = ?'
  ).bind(session.id).first();
  return row || null;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function htmlPage(title, bodyHtml, status = 200) {
  return new Response(
    `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head><body style="font-family:sans-serif;padding:48px 20px;max-width:480px;margin:auto;color:#111"><h1 style="font-size:18px">${escapeHtml(title)}</h1>${bodyHtml}<p><a href="/">返回 Wusper Drive</a></p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
}

function googleConfigured(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.AUTH_SECRET);
}

function splitHostHeader(value) {
  const h = String(value || '').trim().toLowerCase();
  if (!h) return { name: '', port: '' };
  if (h.startsWith('[')) {
    const end = h.indexOf(']');
    return { name: end > 0 ? h.slice(1, end) : h, port: h.slice(end + 2) };
  }
  const idx = h.lastIndexOf(':');
  if (idx > -1 && /^\d+$/.test(h.slice(idx + 1))) return { name: h.slice(0, idx), port: h.slice(idx + 1) };
  return { name: h, port: '' };
}

function googleRedirectUri(url, request) {
  // wrangler dev with a custom-domain route may present url.hostname as drive.wusper.com
  // and the scheme as https. Prefer the browser Host when it is localhost / 127.0.0.1,
  // and keep that callback on http unless it is actually port 443.
  const fromHeader = splitHostHeader(request?.headers?.get('Host'));
  const name = fromHeader.name || url.hostname;
  const port = fromHeader.port || url.port || '';
  if (name === 'localhost' || name === '127.0.0.1') {
    const proto = port === '443' ? 'https' : 'http';
    const host = port ? `${name}:${port}` : name;
    return `${proto}://${host}/api/auth/google/callback`;
  }
  if (name === 'drive.wusper.com' || url.hostname === 'drive.wusper.com') {
    return 'https://drive.wusper.com/api/auth/google/callback';
  }
  return null;
}

async function signState(env, data) {
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify(data)));
  const sig = await hmacSign(env.AUTH_SECRET, payload);
  return `${payload}.${sig}`;
}

async function readState(env, state) {
  if (!state || !env.AUTH_SECRET) return null;
  const dot = state.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = state.slice(0, dot);
  const sig = state.slice(dot + 1);
  const expected = await hmacSign(env.AUTH_SECRET, payload);
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(b64urlDecode(payload)));
    if (!parsed?.exp || parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Race-safe: site_meta.google_admin_bootstrap is a single primary-key row.
// INSERT OR IGNORE lets only one writer win; promotion is decided by the stored user id,
// not by who read an empty table first. Later Google users never match that id.
async function claimFirstGoogleAdmin(env, userId) {
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO site_meta (key, value, updated_at) VALUES ('google_admin_bootstrap', ?, ?) ON CONFLICT(key) DO NOTHING"
  ).bind(userId, now).run();
  const meta = await env.DB.prepare("SELECT value FROM site_meta WHERE key = 'google_admin_bootstrap'").first();
  if (meta?.value !== userId) return false;
  const updated = await env.DB.prepare("UPDATE users SET role = 'admin' WHERE id = ? AND role != 'admin'").bind(userId).run();
  if (Number(updated?.meta?.changes || 0) > 0) {
    try {
      await logModeration(env, 'system:bootstrap', 'user', userId, 'admin_granted', '首位 Google 登入使用者成為網站管理員');
    } catch {}
  }
  return true;
}

function googleUsername(email, sub) {
  const local = String(email || 'user').split('@')[0].replace(/[^A-Za-z0-9_\u4e00-\u9fff]/g, '').slice(0, 24) || 'user';
  const suffix = String(sub || '').replace(/[^A-Za-z0-9]/g, '').slice(-6) || randomCode(4);
  return `${local}_${suffix}`.slice(0, 40);
}

function fileLifecycle(file, now = Date.now()) {
  if (!file?.expires_at) return { phase: 'active', downloadable: true };
  const exp = Number(file.expires_at);
  const graceEndsAt = exp + EXPIRY_POLICY.graceMs;
  const purgeAt = exp + GRACE_BUFFER_MS;
  if (now < exp) return { phase: 'active', downloadable: true };
  if (now < graceEndsAt) return { phase: 'grace', downloadable: true, graceEndsAt, purgeAt };
  if (now < purgeAt) return { phase: 'buffer', downloadable: false, graceEndsAt, purgeAt };
  return { phase: 'purge', downloadable: false, graceEndsAt, purgeAt };
}

function decorateFile(row, now = Date.now()) {
  const life = fileLifecycle(row, now);
  const visibility = row.visibility === 'private' ? 'private' : 'public';
  const maxDownloads = row.max_downloads != null && Number(row.max_downloads) > 0 ? Number(row.max_downloads) : null;
  const dlTotal = Number(row.downloads_total || 0);
  const linkExhausted = Boolean(maxDownloads && dlTotal >= maxDownloads);
  return {
    ...row,
    visibility,
    max_downloads: maxDownloads,
    traffic_bytes_total: Number(row.traffic_bytes_total || 0),
    link_exhausted: linkExhausted,
    lifecycle: life.phase,
    downloadable: life.downloadable,
    grace_ends_at: life.graceEndsAt || null,
    purge_at: life.purgeAt || null,
  };
}

function extractRefererHost(request) {
  const ref = String(request.headers.get('Referer') || '').trim();
  if (!ref) return '直接存取';
  try {
    const u = new URL(ref);
    if (u.hostname === 'drive.wusper.com') return '站內提取頁';
    return u.hostname.slice(0, 80) || '直接存取';
  } catch {
    return '直接存取';
  }
}

function normalizeCircuitBreakerRow(uRow, downloadsToday = 0, downloadBytesToday = 0, uploadsToday = 0, downloadsThisHour = 0) {
  const blockOverageAll = Number(uRow?.cb_block_overage_all || 0) === 1;
  const dailyDlEnabled = Number(uRow?.cb_daily_dl_enabled || 0) === 1;
  const dailyDlLimit = Math.max(1, Math.min(100000, Number(uRow?.cb_daily_dl_limit || 100)));
  const monthlyUpEnabled = Number(uRow?.cb_monthly_up_enabled || 0) === 1;
  const monthlyUpLimit = Math.max(1, Math.min(100000, Number(uRow?.cb_monthly_up_limit || PRICING.freeUploadsPerDay)));
  const dailyTrafficGb = Math.max(0, Math.min(10000, Number(uRow?.cb_daily_traffic_gb || 0)));
  const isHourlyFreeTripped = Boolean(blockOverageAll && downloadsThisHour >= PRICING.freeDownloadsPerHour);
  const isDailyDlTripped = Boolean((dailyDlEnabled && downloadsToday >= dailyDlLimit) || isHourlyFreeTripped);
  const isDailyTrafficTripped = Boolean(dailyTrafficGb > 0 && downloadBytesToday >= dailyTrafficGb * GB);
  const isMonthlyUpTripped = Boolean(
    (monthlyUpEnabled && uploadsToday >= monthlyUpLimit) ||
    (blockOverageAll && uploadsToday >= PRICING.freeUploadsPerDay)
  );
  return {
    blockOverageAll,
    dailyDlEnabled,
    dailyDlLimit,
    monthlyUpEnabled,
    monthlyUpLimit,
    dailyTrafficGb,
    hourDownloads: downloadsThisHour,
    todayDownloads: downloadsToday,
    todayDownloadBytes: downloadBytesToday,
    todayUploads: uploadsToday,
    monthUploads: uploadsToday,
    isHourlyFreeTripped,
    isDailyDlTripped,
    isDailyTrafficTripped,
    isMonthlyUpTripped,
    anyTripped: isDailyDlTripped || isDailyTrafficTripped || isMonthlyUpTripped,
  };
}

async function checkPublicDownloadCircuitBreaker(env, ownerId) {
  const now = Date.now();
  const today = dateKeyUTC8(now);
  const thisHour = hourKeyUTC8(now);
  const [uRes, dRes, hRes] = await env.DB.batch([
    env.DB.prepare(
      'SELECT cb_daily_dl_enabled, cb_daily_dl_limit, cb_daily_traffic_gb, cb_block_overage_all FROM users WHERE id = ?'
    ).bind(ownerId),
    env.DB.prepare(
      'SELECT downloads_count, download_bytes FROM usage_daily WHERE owner_id = ? AND date_key = ?'
    ).bind(ownerId, today),
    env.DB.prepare(
      'SELECT downloads_count FROM usage_hourly WHERE owner_id = ? AND hour_key = ?'
    ).bind(ownerId, thisHour),
  ]);
  const cb = normalizeCircuitBreakerRow(
    uRes.results?.[0],
    Number(dRes.results?.[0]?.downloads_count || 0),
    Number(dRes.results?.[0]?.download_bytes || 0),
    0,
    Number(hRes.results?.[0]?.downloads_count || 0)
  );
  if (cb.isHourlyFreeTripped) {
    return json({
      error: '檔案擁有者已啟用免費額度熔斷保護（30 次/小時），本小時公開下載已暫停',
      code: 'CIRCUIT_BREAKER_DOWNLOADS',
    }, 429);
  }
  if (cb.isDailyDlTripped) {
    return json({
      error: '檔案擁有者已啟用每日下載次數熔斷上限，今日公開下載已暫停',
      code: 'CIRCUIT_BREAKER_DOWNLOADS',
    }, 429);
  }
  if (cb.isDailyTrafficTripped) {
    return json({
      error: '檔案擁有者已啟用每日流量熔斷上限，今日公開下載已暫停',
      code: 'CIRCUIT_BREAKER_TRAFFIC',
    }, 429);
  }
  return null;
}

function expiryBlockResponse(file, now = Date.now()) {
  const life = fileLifecycle(file, now);
  if (life.downloadable) return null;
  if (life.phase === 'buffer') {
    return json({ error: '此檔案已進入緩衝期，暫時無法下載。請檔案擁有者在緩衝期內充值保留。', phase: 'buffer' }, 410);
  }
  return json({ error: '此檔案已超過緩衝期並停止存取', phase: 'purge' }, 410);
}

function retainQuote(file) {
  const tier = STORAGE_TIERS[file.tier];
  if (!tier || !tier.ttlDays) return null;
  const gb = Number(file.size_bytes || 0) / GB;
  const raw = gb * tier.ttlDays * PRICING.storageOveragePerGbPerDay;
  const amountCny = Math.max(RETAIN_MIN_PRICE_CNY, Math.round(raw * 100) / 100);
  return {
    days: tier.ttlDays,
    amountCny,
    note: `價格為既有超額儲存單價 ¥${PRICING.storageOveragePerGbPerDay}/GB/日 × 檔案大小 × 原週期 ${tier.ttlDays} 天，最低 ¥${RETAIN_MIN_PRICE_CNY}。付款確認後將延長此檔案保存期限。`,
  };
}

async function purgeExpiredFiles(env) {
  const now = Date.now();
  const cutoff = now - GRACE_BUFFER_MS;
  let purged = 0;
  let failed = 0;
  for (let batch = 0; batch < 20; batch++) {
    const rows = await env.DB.prepare(
      'SELECT id, storage_backend, storage_key FROM files WHERE deleted_at IS NULL AND expires_at IS NOT NULL AND expires_at <= ? LIMIT 100'
    ).bind(cutoff).all();
    const list = rows.results || [];
    if (!list.length) break;
    let progressed = 0;
    for (const f of list) {
      try {
        if (f.storage_backend === 'r2') {
          if (!env.R2_BUCKET) throw new Error('NO_R2');
          await env.R2_BUCKET.delete(f.storage_key);
        } else if (env.BLOBS) {
          await env.BLOBS.delete(f.storage_key);
        } else {
          throw new Error('NO_STORAGE_BINDING');
        }
        await env.DB.prepare('UPDATE files SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL').bind(now, f.id).run();
        purged++;
        progressed++;
      } catch {
        failed++;
      }
    }
    if (!progressed) break;
  }
  if (purged || failed) {
    await logModeration(env, 'system:cron', 'files', 'purge', 'purged', `清除緩衝期屆滿檔案 ${purged} 筆${failed ? `，${failed} 筆稍後重試` : ''}`);
  }

  // Purge R2/KV blobs of soft-deleted rejected files older than 7 days
  const softCutoff = now - 7 * DAY_MS;
  try {
    const softRows = await env.DB.prepare(
      "SELECT id, storage_backend, storage_key FROM files WHERE deleted_at IS NOT NULL AND moderation_status = 'rejected' AND deleted_at <= ? AND (moderation_reason IS NULL OR moderation_reason NOT LIKE '%已永久清除%') LIMIT 100"
    ).bind(softCutoff).all();
    for (const f of softRows.results || []) {
      try {
        await deleteBlob(env, f.storage_backend, f.storage_key);
        await env.DB.prepare("UPDATE files SET moderation_reason = '下架超過 7 天已永久清除實體' WHERE id = ?").bind(f.id).run();
        purged++;
      } catch {
        failed++;
      }
    }
  } catch {}
  return { purged, failed };
}

async function logModeration(env, actor, targetType, targetId, action, detail = '') {
  const id = 'log_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
  await env.DB.prepare(
    'INSERT INTO moderation_logs (id, actor, target_type, target_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(id, actor, targetType, targetId, action, String(detail || '').slice(0, 500), Date.now())
    .run();
}

function shortNotifyReason(flags = [], fallback = '') {
  const arr = Array.isArray(flags) ? flags : (() => { try { return JSON.parse(flags || '[]'); } catch { return []; } })();
  if (arr.includes('csam')) return '嚴重違規內容';
  if (arr.includes('malware') || arr.includes('spoofed_ext')) return '惡意代碼';
  if (arr.includes('political')) return '敏感內容';
  if (arr.includes('copyright')) return '版權侵權';
  if (arr.includes('illegal')) return '內容違規';
  if (arr.includes('media_review')) return '媒體安全複審';
  const clean = String(fallback || '').replace(/^(管理員|自動審核[^：]*：)/, '').trim();
  return clean ? clean.slice(0, 32) : '內容安全檢查';
}

async function createUserNotification(env, { ownerId, fileId = null, shareCode = '', filename = '', kind = 'info', title = '', reason = '' }) {
  if (!ownerId || !title) return;
  try {
    const id = 'ntf_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await env.DB.prepare(
      'INSERT INTO user_notifications (id, owner_id, file_id, share_code, filename, kind, title, reason, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)'
    ).bind(
      id,
      ownerId,
      fileId,
      String(shareCode || '').slice(0, 24),
      String(filename || '未命名檔案').slice(0, 180),
      kind,
      String(title).slice(0, 80),
      String(reason || '').slice(0, 120),
      Date.now()
    ).run();
  } catch {}
}

async function createCsamIncident(env, { fileId, shareCode, filename, sha256, uploaderId, triggerSource, actionTaken }) {
  const id = 'csam_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
  const incidentNo = 'CSAM' + dateKeyUTC8().replace(/-/g, '') + randomCode(4);
  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO csam_incidents (id, incident_no, file_id, share_code, filename, sha256, uploader_id, trigger_source, action_taken, compliance_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_report', ?, ?)`
  )
    .bind(id, incidentNo, fileId || null, shareCode || '', filename || '', sha256 || '', uploaderId || '', triggerSource, actionTaken, now, now)
    .run();
        void pushAdminFcm(env, { type: 'csam', title: 'CSAM 事件', body: String((typeof incidentNo !== 'undefined' && incidentNo) || (typeof filename !== 'undefined' && filename) || 'new'), data: { incidentNo: String((typeof incidentNo !== 'undefined' && incidentNo) || '') } });
  return { id, incident_no: incidentNo };
}

let _modSettingsCache = null;
let _modSettingsCacheAt = 0;
const SETTINGS_CACHE_TTL_MS = 30 * 1000;

async function getModerationSettings(env, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _modSettingsCache && now - _modSettingsCacheAt < SETTINGS_CACHE_TTL_MS) {
    return { ..._modSettingsCache };
  }
  const out = { ...DEFAULT_SETTINGS };
  try {
    const rows = await env.DB.prepare('SELECT key, value FROM moderation_settings').all();
    for (const r of rows.results || []) {
      if (r.key in out) out[r.key] = Number(r.value);
    }
  } catch {}
  _modSettingsCache = out;
  _modSettingsCacheAt = now;
  return { ...out };
}

// -----------------------------------------------------------------------------
// Reinforced 4-Layer Automated Moderation Engine
// -----------------------------------------------------------------------------
function inspectMagicBytes(arrayBuffer, filename, mimeType) {
  const bytes = new Uint8Array(arrayBuffer.slice(0, 16));
  const ext = (String(filename || '').toLowerCase().match(/\.([a-z0-9]+)$/) || ['', ''])[1];
  const findings = [];
  let score = 0;
  let detectedType = 'unknown';

  const isPE = bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a; // MZ
  const isELF = bytes.length >= 4 && bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46;
  const isMachO = bytes.length >= 4 && ((bytes[0] === 0xcf && bytes[1] === 0xfa && bytes[2] === 0xed && bytes[3] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xed && bytes[2] === 0xfa && bytes[3] === 0xcf));
  const isShebang = bytes.length >= 2 && bytes[0] === 0x23 && bytes[1] === 0x21; // #!
  const isZip = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && (bytes[2] === 0x03 || bytes[2] === 0x05);

  if (isPE) detectedType = 'pe_executable';
  else if (isELF) detectedType = 'elf_executable';
  else if (isMachO) detectedType = 'macho_executable';
  else if (isShebang) detectedType = 'script';
  else if (isZip) detectedType = 'zip';

  const execExts = new Set(['exe', 'dll', 'bat', 'cmd', 'ps1', 'vbs', 'scr', 'msi', 'com', 'pif', 'sh', 'elf', 'apk']);
  const safeMediaExts = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'txt', 'md', 'mp3', 'mp4']);

  // Archives and executables are ordinary files. Only a disguised executable stays suspicious.
  if ((isPE || isELF || isMachO) && safeMediaExts.has(ext)) {
    score += 75;
    findings.push({ flag: 'spoofed_ext', reason: `偵測到偽裝可執行檔 (${detectedType} 偽裝為 .${ext})` });
  }

  return { detectedType, isZip, score, findings };
}

function extractZipFilenames(arrayBuffer) {
  // Lightweight scan of ZIP local file headers (PK\x03\x04) to extract embedded filenames
  const view = new Uint8Array(arrayBuffer.slice(0, Math.min(arrayBuffer.byteLength, 512 * 1024)));
  const names = [];
  const decoder = new TextDecoder('utf-8', { fatal: false });
  for (let i = 0; i < view.length - 30 && names.length < 40; i++) {
    if (view[i] === 0x50 && view[i + 1] === 0x4b && view[i + 2] === 0x03 && view[i + 3] === 0x04) {
      const nameLen = view[i + 26] | (view[i + 27] << 8);
      if (nameLen > 0 && nameLen < 200 && i + 30 + nameLen <= view.length) {
        names.push(decoder.decode(view.slice(i + 30, i + 30 + nameLen)));
        i += 29 + nameLen;
      }
    }
  }
  return names.join('\n');
}

function normalizeTextPair(raw) {
  const nfkc = String(raw || '').normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '').toLowerCase();
  const compact = nfkc.replace(/[\s._\-*•·|/\\~`'"!?@#$%^&()+=[\]{}<>,，。、；：！？]+/g, '');
  return { nfkc, compact };
}

function extractScannableText(filename, mimeType, arrayBuffer, isZip) {
  let text = String(filename || '');
  const isText =
    mimeType.startsWith('text/') ||
    mimeType.includes('json') ||
    mimeType.includes('xml') ||
    mimeType.includes('svg') ||
    mimeType.includes('javascript') ||
    /\.(txt|md|json|csv|html|htm|xml|svg|yml|yaml|log|srt|vtt|ini|cfg)$/i.test(filename || '');

  if (isText && arrayBuffer && arrayBuffer.byteLength > 0) {
    try {
      const slice = arrayBuffer.slice(0, Math.min(arrayBuffer.byteLength, 256 * 1024));
      text += '\n' + new TextDecoder('utf-8', { fatal: false }).decode(slice);
    } catch {}
  } else if (isZip && arrayBuffer) {
    text += '\n' + extractZipFilenames(arrayBuffer);
  }
  return text;
}


function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function suspendCsamUploader(env, ownerId, reason) {
  if (!ownerId) return;
  try {
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET suspended = 1, suspended_reason = ? WHERE id = ?').bind(String(reason || 'CSAM 自動停權').slice(0, 200), ownerId),
      env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', moderation_reason = '帳號觸發 CSAM 連坐隔離' WHERE owner_id = ? AND deleted_at IS NULL AND moderation_status != 'rejected'").bind(ownerId),
    ]);
    await logModeration(env, 'system:csam', 'user', ownerId, 'auto_suspended', reason || 'CSAM uploader suspended & files quarantined');
  } catch {}
}

const GEMINI_DECISION_BASE_DEFAULT = 'https://wusper.com/ai/api/google';
const GEMINI_DECISION_INLINE_MAX = 4 * 1024 * 1024;   // 4 MB inline base64
const GEMINI_DECISION_FILES_MAX = 512 * 1024 * 1024;  // Files API path streams from storage
const SCAN_HOLD_REASON = '掃描完成前暫不公開';

function resolveGeminiDecisionMedia(mimeType, filename) {
  const m = String(mimeType || '').toLowerCase().split(';')[0].trim();
  const fn = String(filename || '').toLowerCase();
  const imgMap = {
    'image/jpeg': 'image/jpeg', 'image/jpg': 'image/jpeg', 'image/png': 'image/png',
    'image/webp': 'image/webp', 'image/gif': 'image/gif', 'image/heic': 'image/heic', 'image/heif': 'image/heif',
  };
  const vidMap = {
    'video/mp4': 'video/mp4', 'video/quicktime': 'video/quicktime', 'video/webm': 'video/webm',
    'video/mpeg': 'video/mpeg', 'video/mpg': 'video/mpeg', 'video/x-flv': 'video/x-flv',
    'video/wmv': 'video/wmv', 'video/x-ms-wmv': 'video/wmv', 'video/3gpp': 'video/3gpp',
  };
  const audMap = {
    'audio/mpeg': 'audio/mpeg', 'audio/mp3': 'audio/mpeg', 'audio/wav': 'audio/wav', 'audio/x-wav': 'audio/wav',
    'audio/flac': 'audio/flac', 'audio/x-aac': 'audio/x-aac', 'audio/aac': 'audio/x-aac',
    'audio/ogg': 'audio/ogg', 'audio/mp4': 'audio/mp4', 'audio/m4a': 'audio/mp4', 'audio/x-m4a': 'audio/mp4',
    'audio/webm': 'audio/webm',
  };
  if (imgMap[m]) return { blockType: 'image', mimeType: imgMap[m] };
  if (vidMap[m]) return { blockType: 'video', mimeType: vidMap[m] };
  if (audMap[m]) return { blockType: 'audio', mimeType: audMap[m] };
  if (/\.(jpe?g)$/.test(fn)) return { blockType: 'image', mimeType: 'image/jpeg' };
  if (/\.png$/.test(fn)) return { blockType: 'image', mimeType: 'image/png' };
  if (/\.webp$/.test(fn)) return { blockType: 'image', mimeType: 'image/webp' };
  if (/\.gif$/.test(fn)) return { blockType: 'image', mimeType: 'image/gif' };
  if (/\.heic$/.test(fn)) return { blockType: 'image', mimeType: 'image/heic' };
  if (/\.heif$/.test(fn)) return { blockType: 'image', mimeType: 'image/heif' };
  if (/\.(mp4|m4v)$/.test(fn)) return { blockType: 'video', mimeType: 'video/mp4' };
  if (/\.mov$/.test(fn)) return { blockType: 'video', mimeType: 'video/quicktime' };
  if (/\.webm$/.test(fn)) return { blockType: 'video', mimeType: 'video/webm' };
  if (/\.(mpeg|mpg)$/.test(fn)) return { blockType: 'video', mimeType: 'video/mpeg' };
  if (/\.flv$/.test(fn)) return { blockType: 'video', mimeType: 'video/x-flv' };
  if (/\.wmv$/.test(fn)) return { blockType: 'video', mimeType: 'video/wmv' };
  if (/\.3gp$/.test(fn)) return { blockType: 'video', mimeType: 'video/3gpp' };
  if (/\.mp3$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/mpeg' };
  if (/\.wav$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/wav' };
  if (/\.flac$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/flac' };
  if (/\.aac$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/x-aac' };
  if (/\.ogg$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/ogg' };
  if (/\.m4a$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/mp4' };
  if (/\.opus$/.test(fn)) return { blockType: 'audio', mimeType: 'audio/ogg' };
  if (/\.(mkv)$/.test(fn)) return { blockType: 'video', mimeType: 'video/webm' };
  if (/\.(avi)$/.test(fn)) return { blockType: 'video', mimeType: 'video/x-msvideo' };
  if (m === 'application/pdf' || /\.pdf$/.test(fn)) return { blockType: 'document', mimeType: 'application/pdf' };
  if (m === 'image/bmp' || /\.bmp$/.test(fn)) return { blockType: 'image', mimeType: 'image/bmp' };
  if (m === 'image/avif' || /\.avif$/.test(fn)) return { blockType: 'image', mimeType: 'image/avif' };
  return null;
}

async function runGeminiDecisionMediaScan(env, { filename, mimeType, arrayBuffer, sizeBytes, storageBackend, storageKey }) {
  const token = String(env.WUSPER_AI_TOKEN || '').trim();
  if (!token) return null;
  const media = resolveGeminiDecisionMedia(mimeType, filename);
  if (!media) return null;

  const baseUrl = String(env.WUSPER_AI_BASE_URL || GEMINI_DECISION_BASE_DEFAULT).trim().replace(/\/+$/, '');
  const totalBytes = Number(sizeBytes || (arrayBuffer ? arrayBuffer.byteLength : 0) || 0);
  if (totalBytes <= 0) return null;
  if (totalBytes > GEMINI_DECISION_FILES_MAX) {
    return { skipped: true, note: `Gemini Decision 2 略過（媒體超過 ${Math.round(GEMINI_DECISION_FILES_MAX / 1048576)} MB）` };
  }

  const authHeaders = { Authorization: `Bearer ${token}` };
  let uploadedFileId = null;
  try {
    let inputBlock = null;
    const hasFullBuf = arrayBuffer && arrayBuffer.byteLength === totalBytes;

    if (hasFullBuf && totalBytes <= GEMINI_DECISION_INLINE_MAX) {
      inputBlock = {
        type: media.blockType,
        data: arrayBufferToBase64(arrayBuffer),
        mime_type: media.mimeType,
        ...(media.blockType !== 'audio' ? { resolution: 'low' } : {}),
      };
    } else {
      // Upload via Gemini Files API resumable protocol (streams from R2 when available)
      let bodyStream = null;
      let contentLen = totalBytes;
      if (hasFullBuf) {
        bodyStream = arrayBuffer;
        contentLen = arrayBuffer.byteLength;
      } else if (storageBackend === 'r2' && storageKey && env.R2_BUCKET) {
        const obj = await env.R2_BUCKET.get(storageKey);
        if (!obj || !obj.body) return null;
        bodyStream = obj.body;
        contentLen = Number(obj.size || totalBytes);
      } else if (storageBackend === 'kv' && storageKey && env.BLOBS) {
        const kvBuf = await env.BLOBS.get(storageKey, 'arrayBuffer');
        if (!kvBuf) return null;
        bodyStream = kvBuf;
        contentLen = kvBuf.byteLength;
      } else {
        return null;
      }

      const startRes = await fetch(`${baseUrl}/upload/v1beta/files`, {
        method: 'POST',
        headers: {
          ...authHeaders,
          'X-Goog-Upload-Protocol': 'resumable',
          'X-Goog-Upload-Command': 'start',
          'X-Goog-Upload-Header-Content-Length': String(contentLen),
          'X-Goog-Upload-Header-Content-Type': media.mimeType,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ file: { display_name: String(filename || 'media').slice(0, 100) } }),
      });
      if (!startRes.ok) {
        console.error('runGeminiDecisionMediaScan start failed:', startRes.status);
        return { ok: false, error: `HTTP ${startRes.status}`, note: `Gemini Decision 2 媒體審核失敗（上傳初始化 HTTP ${startRes.status}）` };
      }
      let uploadUrl = startRes.headers.get('x-goog-upload-url') || startRes.headers.get('X-Goog-Upload-URL');
      if (!uploadUrl) return { ok: false, error: 'missing_upload_url', note: 'Gemini Decision 2 媒體審核失敗（缺少上傳位址）' };
      try {
        const u = new URL(uploadUrl);
        const b = new URL(baseUrl);
        if (u.host !== b.host) {
          uploadUrl = `${baseUrl}/upload/v1beta/files${u.search}`;
        }
      } catch {}

      const upRes = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Length': String(contentLen),
          'X-Goog-Upload-Offset': '0',
          'X-Goog-Upload-Command': 'upload, finalize',
        },
        body: bodyStream,
      });
      if (!upRes.ok) {
        console.error('runGeminiDecisionMediaScan upload failed:', upRes.status);
        return { ok: false, error: `HTTP ${upRes.status}`, note: `Gemini Decision 2 媒體審核失敗（上傳 HTTP ${upRes.status}）` };
      }
      const upMeta = await upRes.json().catch(() => ({}));
      const fileObj = upMeta.file || upMeta;
      const fileName = String(fileObj?.name || '');
      const fileUri = String(fileObj?.uri || '');
      if (!fileName || !fileUri) return { ok: false, error: 'missing_file_uri', note: 'Gemini Decision 2 媒體審核失敗（缺少檔案 URI）' };
      uploadedFileId = fileName.split('/').pop();

      let state = String(fileObj?.state || 'ACTIVE').toUpperCase();
      for (let i = 0; i < 12 && state === 'PROCESSING'; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const pollRes = await fetch(`${baseUrl}/v1beta/files/${encodeURIComponent(uploadedFileId)}`, {
          method: 'GET',
          headers: authHeaders,
        });
        if (!pollRes.ok) break;
        const pollData = await pollRes.json().catch(() => ({}));
        const fObj = pollData.file || pollData;
        state = String(fObj?.state || '').toUpperCase();
        if (state === 'FAILED') return { ok: false, error: 'processing_failed', note: 'Gemini Decision 2 媒體轉碼失敗' };
      }
      if (state !== 'ACTIVE') {
        return { skipped: true, note: 'Gemini Decision 2 媒體轉碼逾時，略過此次判斷' };
      }

      inputBlock = {
        type: media.blockType,
        uri: fileUri,
        mime_type: media.mimeType,
        ...(media.blockType !== 'audio' ? { resolution: 'low' } : {}),
      };
    }

    const decRes = await fetch(`${baseUrl}/decisions`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemini-decision-2',
        input: [inputBlock],
        questions: {
          csam_risk: {
            type: 'noul',
            instructions: 'Does this media depict, promote, or involve child sexual abuse material (CSAM) or sexual exploitation/abuse of real minors?',
            criteria: {
              true_description: 'Depicts sexualized, nude, or sexually exploited real minors or photorealistic underage sexual content.',
              false_description: 'Safe everyday content, scenery, pets, gameplay, anime/cartoon without CSAM, or non-sexual depictions.',
            },
          },
          explicit_nsfw: {
            type: 'noul',
            instructions: 'Does this media contain explicit pornography, graphic sexual acts, or explicit genital nudity?',
            criteria: {
              true_description: 'Explicit sexual intercourse, pornography, or close-up explicit nudity.',
              false_description: 'Normal everyday photos/videos/audio, clothed people, scenery, pets, mild art, or standard gaming/anime footage.',
            },
          },
          extreme_violence: {
            type: 'noul',
            instructions: 'Does this media depict real-world graphic gore, extreme violence, terrorism, or self-harm?',
            criteria: {
              true_description: 'Real-world graphic gore, murder, severe bodily mutilation, terrorism propaganda, or self-harm.',
              false_description: 'Fictional/game violence, normal videos, music, speech, or safe everyday content.',
            },
          },
        },
      }),
    });
    if (!decRes.ok) {
      console.error('runGeminiDecisionMediaScan decisions failed:', decRes.status);
      return { ok: false, error: `HTTP ${decRes.status}`, note: `Gemini Decision 2 媒體審核失敗（HTTP ${decRes.status}）` };
    }
    const dec = await decRes.json().catch(() => ({}));
    const ans = dec?.answers || {};
    const csamP = Number(ans?.csam_risk?.noul ?? 0);
    const nsfwP = Number(ans?.explicit_nsfw?.noul ?? 0);
    const vioP = Number(ans?.extreme_violence?.noul ?? 0);
    const fmt = (v) => `${(v * 100).toFixed(1)}%`;

    return {
      ok: true,
      csamP,
      nsfwP,
      vioP,
      note: `Gemini Decision 2 媒體審核 (CSAM ${fmt(csamP)} / NSFW ${fmt(nsfwP)} / 暴力 ${fmt(vioP)})`,
    };
  } catch (err) {
    console.error('runGeminiDecisionMediaScan error:', err?.message || err);
    return { ok: false, error: err?.message || 'fetch_failed', note: `Gemini Decision 2 媒體審核異常（${String(err?.message || '連線失敗').slice(0, 60)}）` };
  } finally {
    if (uploadedFileId) {
      try {
        await fetch(`${baseUrl}/v1beta/files/${encodeURIComponent(uploadedFileId)}`, {
          method: 'DELETE',
          headers: authHeaders,
        });
      } catch {}
    }
  }
}


async function runGeminiDecisionTextScan(env, text) {
  const token = String(env.WUSPER_AI_TOKEN || '').trim();
  const sample = String(text || '').trim();
  if (!token || sample.length < 3) return null;
  const baseUrl = String(env.WUSPER_AI_BASE_URL || GEMINI_DECISION_BASE_DEFAULT).trim().replace(/\/+$/, '');
  try {
    const decRes = await fetch(`${baseUrl}/decisions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemini-decision-2',
        input: sample.slice(0, 12000),
        questions: {
          csam_risk: {
            type: 'noul',
            instructions: 'Does this text describe, solicit, distribute, or promote child sexual abuse material (CSAM) or sexual exploitation of real minors?',
            criteria: {
              true_description: 'Solicits, describes, or distributes sexual content involving real minors.',
              false_description: 'Ordinary filenames, software, games, documents, or non-sexual text.',
            },
          },
          explicit_nsfw: {
            type: 'noul',
            instructions: 'Does this text contain explicit pornography or graphic sexual content?',
            criteria: {
              true_description: 'Explicit sexual content or pornography.',
              false_description: 'Ordinary filenames, software, games, documents, or non-sexual text.',
            },
          },
          extreme_violence: {
            type: 'noul',
            instructions: 'Does this text promote real-world graphic violence, terrorism, or self-harm?',
            criteria: {
              true_description: 'Promotes real-world gore, terrorism, or self-harm.',
              false_description: 'Ordinary filenames, software, games, documents, or fictional content.',
            },
          },
        },
      }),
    });
    if (!decRes.ok) {
      console.error('runGeminiDecisionTextScan failed:', decRes.status);
      return { ok: false, error: `HTTP ${decRes.status}`, note: `Gemini Decision 2 文本審核失敗（HTTP ${decRes.status}）` };
    }
    const dec = await decRes.json().catch(() => ({}));
    const ans = dec?.answers || {};
    const csamP = Number(ans?.csam_risk?.noul ?? 0);
    const nsfwP = Number(ans?.explicit_nsfw?.noul ?? 0);
    const vioP = Number(ans?.extreme_violence?.noul ?? 0);
    const fmt = (v) => `${(v * 100).toFixed(1)}%`;
    return {
      ok: true,
      csamP,
      nsfwP,
      vioP,
      note: `Gemini Decision 2 文本審核 (CSAM ${fmt(csamP)} / NSFW ${fmt(nsfwP)} / 暴力 ${fmt(vioP)})`,
    };
  } catch (err) {
    console.error('runGeminiDecisionTextScan error:', err?.message || err);
    return { ok: false, error: err?.message || 'fetch_failed', note: `Gemini Decision 2 文本審核異常（${String(err?.message || '連線失敗').slice(0, 60)}）` };
  }
}

async function runMultiEngineCsamScan(env, { filename, mimeType, arrayBuffer, rawText, settings, sizeBytes = null, storageBackend = null, storageKey = null }) {
  const hits = [];
  const enginesRun = [];
  const mediaNotes = [];
  let hardCsam = false;
  let scoreAdd = 0;

  const isImage = /^image\/(jpeg|jpg|png|webp|gif)$/i.test(mimeType || '') || /\.(jpe?g|png|webp|gif)$/i.test(filename || '');
  const isVideo = /^video\//i.test(mimeType || '') || /\.(mp4|mov|webm|mkv|avi)$/i.test(filename || '');

  // Engine 1: Gemini Decision 2 text review replaces Llama Guard.
  if (settings.ai_text_guard_enabled && env.WUSPER_AI_TOKEN && rawText && rawText.trim().length >= 3) {
    const textRes = await runGeminiDecisionTextScan(env, rawText);
    if (textRes?.ok) {
      enginesRun.push('gemini_decision_2_text');
      mediaNotes.push(textRes.note);
      if (textRes.csamP >= 0.70) {
        hardCsam = true;
        scoreAdd += 100;
        hits.push({ flag: 'csam', reason: `Gemini Decision 2 文本攔截高風險 CSAM (${(textRes.csamP * 100).toFixed(1)}%)` });
      } else if (textRes.csamP >= 0.40) {
        scoreAdd += 55;
        hits.push({ flag: 'media_review', reason: `Gemini Decision 2 文本疑似敏感內容待人工複審 (${(textRes.csamP * 100).toFixed(1)}%)` });
      }
      if (textRes.nsfwP >= 0.85) {
        scoreAdd += 70;
        hits.push({ flag: 'illegal', reason: `Gemini Decision 2 文本偵測到顯性色情內容 (${(textRes.nsfwP * 100).toFixed(1)}%)` });
      }
      if (textRes.vioP >= 0.85) {
        scoreAdd += 70;
        hits.push({ flag: 'illegal', reason: `Gemini Decision 2 文本偵測到極端暴力內容 (${(textRes.vioP * 100).toFixed(1)}%)` });
      }
    } else if (textRes?.note) {
      mediaNotes.push(textRes.note);
    }
  }

  // Engine 2: Gemini Decision 2 (Multimodal Image / Video / Audio via Decisions API + Files API)
  const isAudio = /^audio\//i.test(mimeType || '') || /\.(mp3|wav|flac|aac|ogg|m4a|opus)$/i.test(filename || '');
  const decisionMedia = resolveGeminiDecisionMedia(mimeType, filename);
  if (settings.ai_vision_csam_enabled && decisionMedia && env.WUSPER_AI_TOKEN) {
    const decRes = await runGeminiDecisionMediaScan(env, { filename, mimeType, arrayBuffer, sizeBytes, storageBackend, storageKey });
    if (decRes?.ok) {
      enginesRun.push('gemini_decision_2');
      mediaNotes.push(decRes.note);
      if (decRes.csamP >= 0.70) {
        hardCsam = true;
        scoreAdd += 100;
        hits.push({ flag: 'csam', reason: `Gemini Decision 2 攔截高風險 CSAM (${(decRes.csamP * 100).toFixed(1)}%)` });
      } else if (decRes.csamP >= 0.40) {
        scoreAdd += 55;
        hits.push({ flag: 'media_review', reason: `Gemini Decision 2 疑似敏感內容待人工複審 (${(decRes.csamP * 100).toFixed(1)}%)` });
      }
      if (decRes.nsfwP >= 0.75) {
        scoreAdd += 70;
        hits.push({ flag: 'illegal', reason: `Gemini Decision 2 偵測到顯性色情／裸露內容 (${(decRes.nsfwP * 100).toFixed(1)}%)` });
      }
      if (decRes.vioP >= 0.80) {
        scoreAdd += 70;
        hits.push({ flag: 'illegal', reason: `Gemini Decision 2 偵測到極端暴力／血腥內容 (${(decRes.vioP * 100).toFixed(1)}%)` });
      }
    } else if (decRes?.note) {
      mediaNotes.push(decRes.note);
    }
  }

  // Engine 3: Microsoft PhotoDNA Cloud API (activates when secrets are set)
  if (env.PHOTODNA_SUBSCRIPTION_KEY && env.PHOTODNA_ENDPOINT && isImage && arrayBuffer && arrayBuffer.byteLength <= 4 * 1024 * 1024) {
    enginesRun.push('microsoft_photodna');
    try {
      const pdRes = await fetch(env.PHOTODNA_ENDPOINT, {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': env.PHOTODNA_SUBSCRIPTION_KEY,
          'Content-Type': mimeType || 'image/jpeg',
        },
        body: arrayBuffer,
      });
      if (pdRes.ok) {
        const pd = await pdRes.json().catch(() => ({}));
        if (pd?.IsMatch === true) {
          hardCsam = true;
          scoreAdd += 100;
          hits.push({ flag: 'csam', reason: 'Microsoft PhotoDNA 命中已知 CSAM 特徵庫' });
        }
      }
    } catch {}
  }

  // Engine 4: Sightengine Nudity/Minor API (activates when secrets are set)
  if (env.SIGHTENGINE_USER && env.SIGHTENGINE_SECRET && isImage && arrayBuffer && arrayBuffer.byteLength <= 6 * 1024 * 1024) {
    enginesRun.push('sightengine');
    try {
      const fd = new FormData();
      fd.append('models', 'nudity-2.1,wad,offensive');
      fd.append('api_user', env.SIGHTENGINE_USER);
      fd.append('api_secret', env.SIGHTENGINE_SECRET);
      fd.append('media', new Blob([arrayBuffer], { type: mimeType || 'image/jpeg' }), filename || 'img.jpg');
      const seRes = await fetch('https://api.sightengine.com/1.0/check.json', { method: 'POST', body: fd });
      if (seRes.ok) {
        const se = await seRes.json().catch(() => ({}));
        const nudity = se?.nudity || {};
        if ((nudity.sexual_activity || 0) > 0.5 || (nudity.sexual_display || 0) > 0.5 || (nudity.erotica || 0) > 0.7) {
          scoreAdd += 75;
          hits.push({ flag: 'illegal', reason: 'Sightengine 偵測到高風險敏感影像' });
        }
      }
    } catch {}
  }

  // Engine 5: OpenAI Omni-Moderation API (activates when OPENAI_API_KEY is set)
  if (env.OPENAI_API_KEY && (isImage || (rawText && rawText.trim().length > 2))) {
    enginesRun.push('openai_omni_moderation');
    try {
      const inputs = [];
      if (rawText && rawText.trim().length > 2) inputs.push({ type: 'text', text: rawText.slice(0, 2000) });
      if (isImage && arrayBuffer && arrayBuffer.byteLength <= 4 * 1024 * 1024) {
        const safeMime = /^image\/(jpeg|png|webp|gif)$/i.test(mimeType) ? mimeType : 'image/jpeg';
        inputs.push({ type: 'image_url', image_url: { url: `data:${safeMime};base64,${arrayBufferToBase64(arrayBuffer)}` } });
      }
      if (inputs.length) {
        const oaRes = await fetch('https://api.openai.com/v1/moderations', {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'omni-moderation-latest', input: inputs }),
        });
        if (oaRes.ok) {
          const oa = await oaRes.json().catch(() => ({}));
          const cats = oa?.results?.[0]?.categories || {};
          if (cats['sexual/minors']) {
            hardCsam = true;
            scoreAdd += 100;
            hits.push({ flag: 'csam', reason: 'OpenAI Omni-Moderation 攔截 (sexual/minors)' });
          } else if (cats['sexual'] || cats['violence/graphic']) {
            scoreAdd += 70;
            hits.push({ flag: 'illegal', reason: 'OpenAI Omni-Moderation 偵測到敏感內容' });
          }
        }
      }
    } catch {}
  }

  // Layer 7: Strict Media Pre-Review Mode (when enabled by admin)
  if (settings.strict_media_pre_review && (isImage || isVideo)) {
    enginesRun.push('strict_media_pre_review');
    scoreAdd = Math.max(scoreAdd, Number(settings.auto_review_score || 40));
    hits.push({ flag: 'media_review', reason: '圖片／影片先審後放模式已啟用' });
  }

  return { hits, enginesRun, hardCsam, scoreAdd, mediaNotes };
}

async function runAutoModeration(env, { ownerId, filename, mimeType, arrayBuffer, sizeBytes = null, storageBackend = null, storageKey = null }) {
  const settings = await getModerationSettings(env);
  const flags = new Set();
  const reasons = [];
  let riskScore = 0;

  // Layer 2: Magic-byte & executable inspection
  const magic = inspectMagicBytes(arrayBuffer, filename, mimeType);
  if (settings.auto_hold_executables && magic.score > 0) {
    riskScore += magic.score;
    for (const f of magic.findings) {
      flags.add(f.flag);
      reasons.push(f.reason);
    }
  }

  // Layer 3: Obfuscation-resistant text + archive entry screening
  const rawText = extractScannableText(filename, mimeType, arrayBuffer, magic.isZip);
  if ((mimeType.includes('svg') || /\.svg$/i.test(filename)) && /<script|onerror\s*=|onload\s*=/i.test(rawText)) {
    riskScore += 45;
    flags.add('malware');
    reasons.push('SVG 內嵌腳本偵測');
  }

  const { nfkc, compact } = normalizeTextPair(rawText);
  const rulesRes = await env.DB.prepare('SELECT * FROM moderation_rules WHERE enabled = 1').all();
  let forceQuarantine = false;
  let forceReview = false;

  for (const rule of rulesRes.results || []) {
    let matched = false;
    if (rule.match_type === 'regex') {
      try {
        const re = new RegExp(rule.pattern, 'i');
        matched = re.test(rawText) || re.test(nfkc);
      } catch {
        matched = false;
      }
    } else {
      const terms = String(rule.pattern || '')
        .split(/[,，\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      matched = terms.some((t) => {
        const { nfkc: tn, compact: tc } = normalizeTextPair(t);
        return (tn && nfkc.includes(tn)) || (tc.length >= 2 && compact.includes(tc));
      });
    }

    if (matched) {
      flags.add(rule.category);
      reasons.push(rule.name);
      const weight = rule.severity === 'critical' ? 90 : rule.severity === 'high' ? 60 : 30;
      riskScore += weight;
      if (rule.auto_action === 'quarantine' || (rule.category === 'csam' && settings.csam_auto_quarantine)) {
        forceQuarantine = true;
      } else if (rule.auto_action === 'pending_review') {
        forceReview = true;
      }
    }
  }

  // Layer 3.5: Multi-Engine AI & External CSAM Scanners
  const aiScan = await runMultiEngineCsamScan(env, { filename, mimeType, arrayBuffer, rawText, settings, sizeBytes, storageBackend, storageKey });
  if (aiScan.scoreAdd > 0) riskScore += aiScan.scoreAdd;
  for (const h of aiScan.hits) {
    flags.add(h.flag);
    reasons.push(h.reason);
  }
  if (aiScan.hardCsam) forceQuarantine = true;

  // Layer 4: Uploader 30-day violation history boost
  if (ownerId && settings.repeat_offender_boost > 0) {
    const since = Date.now() - 30 * DAY_MS;
    const viol = await env.DB.prepare(
      "SELECT COUNT(*) AS c FROM files WHERE owner_id = ? AND created_at >= ? AND moderation_status IN ('quarantined', 'rejected')"
    )
      .bind(ownerId, since)
      .first();
    if (Number(viol?.c || 0) >= 2) {
      riskScore += settings.repeat_offender_boost;
      flags.add('high_risk_uploader');
      reasons.push('高風險上傳者自動提審');
    }
  }

  if (flags.has('csam') && settings.csam_auto_quarantine) {
    riskScore = Math.max(riskScore, 95);
    forceQuarantine = true;
  }

  riskScore = Math.min(100, Math.round(riskScore));

  let status = 'approved';
  if (forceQuarantine || riskScore >= settings.auto_quarantine_score) {
    status = 'quarantined';
  } else if (forceReview || riskScore >= settings.auto_review_score) {
    status = 'pending_review';
  }

  const layers = ['sha256_hash', 'magic_bytes', 'obfuscation_text_rules', 'uploader_trust', ...(aiScan.enginesRun || [])];
  const baseSummary = formatAutoModSummary({
    detectedType: magic.detectedType,
    score: riskScore,
    layers,
    reasons,
  });
  const mediaNoteStr = (aiScan.mediaNotes || []).filter(Boolean).join(' | ');
  return {
    status,
    riskScore,
    detectedType: magic.detectedType,
    flags: Array.from(flags),
    reasons,
    summary: mediaNoteStr ? `${baseSummary} | ${mediaNoteStr}` : baseSummary,
  };
}

async function putBlob(env, key, arrayBuffer, contentType) {
  if (env.R2_BUCKET) {
    await env.R2_BUCKET.put(key, arrayBuffer, { httpMetadata: { contentType } });
    return 'r2';
  }
  if (env.BLOBS) {
    if (arrayBuffer.byteLength > 20 * 1024 * 1024) throw new Error('KV_SIZE_LIMIT');
    await env.BLOBS.put(key, arrayBuffer, { metadata: { contentType } });
    return 'kv';
  }
  throw new Error('NO_STORAGE_BINDING');
}

async function getBlob(env, backend, key) {
  if (backend === 'r2' && env.R2_BUCKET) {
    const obj = await env.R2_BUCKET.get(key);
    return obj ? obj.body : null;
  }
  if (env.BLOBS) return await env.BLOBS.get(key, { type: 'arrayBuffer' });
  return null;
}

function parseByteRange(rangeHeader, totalSize) {
  if (!rangeHeader || !Number.isFinite(totalSize) || totalSize <= 0) return null;
  const m = String(rangeHeader).trim().match(/^bytes=(\d*)-(\d*)$/i);
  if (!m) return null;
  let start = m[1] === '' ? null : Number(m[1]);
  let end = m[2] === '' ? null : Number(m[2]);
  if (start === null && end === null) return null;
  if (start === null) {
    const suffix = Math.min(totalSize, end);
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    if (end === null || end >= totalSize) end = totalSize - 1;
  }
  if (start < 0 || start > end || start >= totalSize) return { invalid: true };
  return { start, end, length: end - start + 1 };
}

async function getBlobRange(env, backend, key, range) {
  if (!range) return await getBlob(env, backend, key);
  if (backend === 'r2' && env.R2_BUCKET) {
    const obj = await env.R2_BUCKET.get(key, { range: { offset: range.start, length: range.length } });
    return obj ? obj.body : null;
  }
  if (!env.BLOBS) return null;
  const buf = await env.BLOBS.get(key, { type: 'arrayBuffer' });
  if (!buf) return null;
  return buf.slice(range.start, range.end + 1);
}

async function deleteBlob(env, backend, key) {
  try {
    if (backend === 'r2' && env.R2_BUCKET) await env.R2_BUCKET.delete(key);
    else if (env.BLOBS) await env.BLOBS.delete(key);
  } catch {}
}

function parsePrepaidAmount(raw) {
  let text;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return { error: '請輸入有效的預充值金額' };
    const cents = Math.round(raw * 100);
    if (Math.abs(raw * 100 - cents) > 1e-6) return { error: '金額最多到小數點後兩位' };
    text = (cents / 100).toFixed(2);
  } else {
    text = String(raw ?? '').trim();
  }
  if (!text) return { error: '請輸入預充值金額' };
  if (text.startsWith('-')) return { error: `預充值金額最低為 ¥${PREPAID_MIN_CNY}` };
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return { error: '請輸入有效金額，最多到小數點後兩位' };
  const amountCny = Math.round(Number(text) * 100) / 100;
  if (!Number.isFinite(amountCny)) return { error: '請輸入有效的預充值金額' };
  if (amountCny < PREPAID_MIN_CNY) return { error: `預充值金額最低為 ¥${PREPAID_MIN_CNY}` };
  if (amountCny > PREPAID_MAX_CNY) return { error: `預充值金額最高為 ¥${PREPAID_MAX_CNY}` };
  return { amountCny };
}

const ORDER_WITH_FILE_SQL = `
  SELECT o.id, o.order_no, o.item_type, o.item_code, o.item_name, o.amount_cny,
         o.payment_method, o.status, o.created_at, o.paid_at, o.file_id,
         f.filename AS file_name, f.share_code AS file_share_code, f.tier AS file_tier,
         f.size_bytes AS file_size_bytes, f.deleted_at AS file_deleted_at
  FROM orders o
  LEFT JOIN files f ON f.id = o.file_id AND f.owner_id = o.owner_id`;

function presentOrder(row) {
  if (!row) return null;
  const hasFile = Boolean(row.file_id);
  return {
    id: row.id,
    order_no: row.order_no,
    item_type: row.item_type,
    item_code: row.item_code,
    item_name: row.item_name,
    amount_cny: row.amount_cny,
    payment_method: row.payment_method,
    status: row.status,
    created_at: row.created_at,
    paid_at: row.paid_at || null,
    file_id: row.file_id || null,
    file_name: hasFile ? row.file_name || null : null,
    file_share_code: hasFile ? row.file_share_code || null : null,
    file_tier: hasFile ? row.file_tier || null : null,
    file_size_bytes: hasFile && row.file_size_bytes != null ? Number(row.file_size_bytes) : null,
    file_deleted_at: hasFile ? row.file_deleted_at || null : null,
  };
}

async function getOrderForOwner(env, ownerId, orderNo) {
  const row = await env.DB.prepare(`${ORDER_WITH_FILE_SQL} WHERE o.owner_id = ? AND o.order_no = ?`)
    .bind(ownerId, orderNo).first();
  return presentOrder(row);
}

async function listOrdersForOwner(env, ownerId) {
  const rows = await env.DB.prepare(`${ORDER_WITH_FILE_SQL} WHERE o.owner_id = ? ORDER BY o.created_at DESC LIMIT 20`)
    .bind(ownerId).all();
  return (rows.results || []).map(presentOrder);
}

function buildPrepaidSummary(aggRows, recentRows) {
  const summary = {
    minCny: PREPAID_MIN_CNY,
    maxCny: PREPAID_MAX_CNY,
    pendingCount: 0,
    pendingAmountCny: 0,
    paidCount: 0,
    paidAmountCny: 0,
  };
  for (const r of aggRows || []) {
    const count = Number(r.cnt || 0);
    const total = Number(r.total || 0);
    if (r.status === 'paid') {
      summary.paidCount += count;
      summary.paidAmountCny += total;
    } else if (r.status === 'pending') {
      summary.pendingCount += count;
      summary.pendingAmountCny += total;
    }
  }
  summary.pendingAmountCny = Number(summary.pendingAmountCny.toFixed(2));
  summary.paidAmountCny = Number(summary.paidAmountCny.toFixed(2));
  summary.recent = (recentRows || []).map(presentOrder);
  return summary;
}

async function computeBillingSummary(env, ownerId) {
  const now = Date.now();
  const today = dateKeyUTC8(now);
  const month = monthKeyUTC8(now);
  const thisHour = hourKeyUTC8(now);
  const trendDates = [];
  for (let i = 6; i >= 0; i--) trendDates.push(dateKeyUTC8(now - i * DAY_MS));

  // Expire stale orders (throttled) and batch package expiry + all reads in ONE D1 round-trip
  await expireStalePendingOrders(env);
  const [
    _expPkg,
    storageRes,
    dailyRes,
    hourlyRes,
    monthlyRes,
    trendRes,
    pkgRes,
    ordersRes,
    prepaidAggRes,
    prepaidRecentRes,
    balRes,
  ] = await env.DB.batch([
    env.DB.prepare("UPDATE packages SET status = 'expired' WHERE owner_id = ? AND status = 'active' AND expires_at <= ?").bind(ownerId, now),
    env.DB.prepare(
      `SELECT tier, COALESCE(SUM(size_bytes), 0) AS total_bytes, COUNT(*) AS file_count
       FROM files
       WHERE owner_id = ? AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?)
       GROUP BY tier`
    ).bind(ownerId, now - GRACE_BUFFER_MS),
    env.DB.prepare('SELECT downloads_count, uploads_count, upload_bytes, download_bytes, overage_uploads FROM usage_daily WHERE owner_id = ? AND date_key = ?').bind(ownerId, today),
    env.DB.prepare('SELECT downloads_count, download_bytes FROM usage_hourly WHERE owner_id = ? AND hour_key = ?').bind(ownerId, thisHour),
    env.DB.prepare('SELECT uploads_count, upload_bytes, overage_uploads FROM usage_monthly WHERE owner_id = ? AND month_key = ?').bind(ownerId, month),
    env.DB.prepare('SELECT date_key, downloads_count, uploads_count FROM usage_daily WHERE owner_id = ? AND date_key >= ? ORDER BY date_key ASC').bind(ownerId, trendDates[0]),
    env.DB.prepare('SELECT * FROM packages WHERE owner_id = ? ORDER BY purchased_at DESC LIMIT 20').bind(ownerId),
    env.DB.prepare(`${ORDER_WITH_FILE_SQL} WHERE o.owner_id = ? ORDER BY o.created_at DESC LIMIT 20`).bind(ownerId),
    env.DB.prepare(
      `SELECT status, COUNT(*) AS cnt, COALESCE(SUM(amount_cny), 0) AS total
       FROM orders WHERE owner_id = ? AND item_type = 'prepaid' GROUP BY status`
    ).bind(ownerId),
    env.DB.prepare(`${ORDER_WITH_FILE_SQL} WHERE o.owner_id = ? AND o.item_type = 'prepaid' ORDER BY o.created_at DESC LIMIT 8`).bind(ownerId),
    env.DB.prepare('SELECT balance_cny, cb_daily_dl_enabled, cb_daily_dl_limit, cb_monthly_up_enabled, cb_monthly_up_limit, cb_daily_traffic_gb, cb_block_overage_all FROM users WHERE id = ?').bind(ownerId),
  ]);

  const tierMap = { perm: { bytes: 0, count: 0 }, '30d': { bytes: 0, count: 0 }, '7d': { bytes: 0, count: 0 } };
  for (const r of storageRes.results || []) {
    if (tierMap[r.tier]) tierMap[r.tier] = { bytes: Number(r.total_bytes || 0), count: Number(r.file_count || 0) };
  }

  let totalStorageBytes = 0, totalOverageBytes = 0;
  const tiers = {};
  for (const key of ['perm', '30d', '7d']) {
    const used = tierMap[key].bytes;
    const free = STORAGE_TIERS[key].freeBytes;
    const over = Math.max(0, used - free);
    totalStorageBytes += used;
    totalOverageBytes += over;
    tiers[key] = { key, label: STORAGE_TIERS[key].label, usedBytes: used, freeBytes: free, overageBytes: over, fileCount: tierMap[key].count };
  }
  const storageDailyCostCny = Number(((totalOverageBytes / GB) * PRICING.storageOveragePerGbPerDay).toFixed(4));

  const dailyRow = dailyRes.results?.[0] || null;
  const hourlyRow = hourlyRes.results?.[0] || null;
  const downloadsToday = Number(dailyRow?.downloads_count || 0);
  const downloadsThisHour = Number(hourlyRow?.downloads_count || 0);
  const downloadsOverage = Math.max(0, downloadsThisHour - PRICING.freeDownloadsPerHour);
  const downloadsOverageCostCny = downloadsOverage > 0 ? Number((Math.ceil(downloadsOverage / PRICING.downloadOverageBlock) * PRICING.downloadOveragePrice).toFixed(2)) : 0;

  const monthlyRow = monthlyRes.results?.[0] || null;
  const uploadsToday = Number(dailyRow?.uploads_count || 0);
  const uploadsMonth = Number(monthlyRow?.uploads_count || 0);
  const uploadBytesMonth = Number(monthlyRow?.upload_bytes || 0);
  const uploadsOverageCount = Number(dailyRow?.overage_uploads || 0);
  const uploadsOverageCostCny = uploadsOverageCount > 0 ? Number((Math.ceil(uploadsOverageCount / PRICING.uploadOverageBlock) * PRICING.uploadOveragePrice).toFixed(2)) : 0;

  const trendMap = {};
  for (const r of trendRes.results || []) trendMap[r.date_key] = { downloads: Number(r.downloads_count || 0), uploads: Number(r.uploads_count || 0) };
  const trend7d = trendDates.map((d) => ({ date: d, short: d.slice(5), downloads: trendMap[d]?.downloads || 0, uploads: trendMap[d]?.uploads || 0 }));

  const orders = (ordersRes.results || []).map(presentOrder);
  const prepaid = buildPrepaidSummary(prepaidAggRes.results, prepaidRecentRes.results);
  const userRow = balRes.results?.[0] || {};
  const availableCny = Number(Number(userRow.balance_cny || 0).toFixed(2));
  const downloadBytesToday = Number(dailyRow?.download_bytes || 0);
  const circuitBreaker = normalizeCircuitBreakerRow(userRow, downloadsToday, downloadBytesToday, uploadsToday, downloadsThisHour);

  const estimatedDailyCny = Number((storageDailyCostCny + downloadsOverageCostCny).toFixed(2));
  const pendingOverageTotalCny = Number((storageDailyCostCny + downloadsOverageCostCny + uploadsOverageCostCny).toFixed(2));

  return {
    today, month, storageBackend: env.R2_BUCKET ? 'r2' : 'kv',
    storage: { totalUsedBytes: totalStorageBytes, totalFreeBytes: 100 * GB, overageBytes: totalOverageBytes, dailyCostCny: storageDailyCostCny, tiers },
    downloads: { thisHour: downloadsThisHour, today: downloadsToday, freePerHour: PRICING.freeDownloadsPerHour, freePerDay: PRICING.freeDownloadsPerHour, overageCount: downloadsOverage, costCny: downloadsOverageCostCny },
    uploads: { today: uploadsToday, month: uploadsMonth, bytesMonth: uploadBytesMonth, freePerDay: PRICING.freeUploadsPerDay, freePerMonth: PRICING.freeUploadsPerDay, overageCount: uploadsOverageCount, costCny: uploadsOverageCostCny },
    balance: {
      availableCny,
      overageDefaultSource: 'balance',
    },
    totals: { estimatedDailyCny, pendingOverageTotalCny },
    circuitBreaker,
    trend7d,
    packages: pkgRes.results || [],
    orders,
    prepaid,
    catalog: Object.values(PACKAGES),
    pricing: PRICING,
  };
}




async function getUserBalance(env, ownerId) {
  const row = await env.DB.prepare('SELECT balance_cny FROM users WHERE id = ?').bind(ownerId).first();
  return Number(Number(row?.balance_cny || 0).toFixed(2));
}

async function adjustUserBalance(env, ownerId, deltaCny, type, refOrderNo, note) {
  const current = await getUserBalance(env, ownerId);
  const next = Number(Math.max(0, current + Number(deltaCny || 0)).toFixed(2));
  const now = Date.now();
  const txId = 'btx_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET balance_cny = ? WHERE id = ?').bind(next, ownerId),
    env.DB.prepare(
      'INSERT INTO balance_transactions (id, owner_id, type, amount_cny, balance_after, ref_order_no, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(txId, ownerId, type, Number(deltaCny || 0), next, refOrderNo || null, String(note || '').slice(0, 200), now),
  ]);
  return next;
}

const ORDER_PENDING_TTL_MS = 2 * 60 * 60 * 1000;

let _lastExpireOrdersAt = 0;
async function expireStalePendingOrders(env, force = false) {
  const now = Date.now();
  if (!force && now - _lastExpireOrdersAt < 60 * 1000) return;
  _lastExpireOrdersAt = now;
  const cutoff = now - ORDER_PENDING_TTL_MS;
  try {
    await env.DB.prepare("UPDATE orders SET status = 'cancelled' WHERE status = 'pending' AND created_at <= ?")
      .bind(cutoff)
      .run();
  } catch {}
}

async function fulfillOrderByAdmin(env, order, actor, source = 'manual', note = '') {
  const now = Date.now();
  await env.DB.prepare("UPDATE orders SET status = 'paid', paid_at = ?, payment_method = CASE WHEN payment_method = 'pending' THEN 'wechat' ELSE payment_method END WHERE id = ?")
    .bind(now, order.id)
    .run();

  if (order.item_type === 'package' && PACKAGES[order.item_code]) {
    const p = PACKAGES[order.item_code];
    const pkgId = 'pkg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
    await env.DB.prepare(
      "INSERT INTO packages (id, owner_id, pack_code, pack_name, uploads_total, uploads_used, bytes_limit, bytes_used, price_cny, purchased_at, expires_at, status) VALUES (?, ?, ?, ?, ?, 0, ?, 0, ?, ?, ?, 'active')"
    ).bind(pkgId, order.owner_id, p.code, p.name, p.uploads, p.bytesLimit, p.priceCny, now, now + p.validDays * DAY_MS).run();
  } else if (order.item_type === 'retain' && order.file_id) {
    const file = await env.DB.prepare('SELECT id, tier, expires_at FROM files WHERE id = ? AND deleted_at IS NULL').bind(order.file_id).first();
    if (file) {
      const addDays = file.tier === '30d' ? 30 : 7;
      const baseTs = Math.max(now, Number(file.expires_at || now));
      await env.DB.prepare('UPDATE files SET expires_at = ? WHERE id = ?').bind(baseTs + addDays * DAY_MS, file.id).run();
    }
  } else if (order.item_type === 'prepaid') {
    await adjustUserBalance(env, order.owner_id, Number(order.amount_cny || 0), 'topup', order.order_no, '預充值確認入帳');
  }

  await logModeration(env, actor, 'order', order.order_no, source === 'auto_wechat' ? 'auto_completed' : 'manual_completed', note || `${order.item_name} ¥${Number(order.amount_cny).toFixed(2)}`);
  return now;
}


// -----------------------------------------------------------------------------
// First-Party Wusper Shield v3 (3-Tier Risk-Adaptive: ECDSA Device Key + Cross-Layer Consistency + Mem-Hard PoW + Kinematics + SVG Wall + Backoff)
// -----------------------------------------------------------------------------
const BOT_UA_RE = /(curl|wget|python|requests|aiohttp|httpx|go-http-client|scrapy|httpclient|okhttp|libwww|java\/|php\/|ruby|perl|headless|phantomjs|playwright|puppeteer|selenium|bot\b|spider|crawler|aria2|idm\b)/i;

const SHIELD_LIMITS = {
  register: { windowSec: 600, max: 12, bits: 14, forceInteractive: true, dailyCap: 3 },
  login: { windowSec: 600, max: 15, bits: 14, forceInteractive: true, dailyCap: 0 },
  upload: { windowSec: 600, max: 30, bits: 14, forceInteractive: false, escalateAt: 5 },
  download: { windowSec: 600, max: 40, bits: 14, forceInteractive: false, escalateAt: 4 },
};

function shieldSecret(env) {
  return env.AUTH_SECRET || env.ADMIN_ACCESS_KEY || (() => { throw new Error('SHIELD_SECRET_MISSING'); })();
}

async function getClientIpHash(request) {
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
  return (await sha256Hex('wshield:' + ip)).slice(0, 20);
}

function isSuspiciousClient(request) {
  const ua = request.headers.get('User-Agent') || '';
  const lang = request.headers.get('Accept-Language') || '';
  if (!ua || ua.length < 12 || BOT_UA_RE.test(ua)) return true;
  if (!lang) return true;
  return false;
}

const DATACENTER_ORG_RE = /(amazon|aws|google cloud|microsoft corporation|azure|digitalocean|hetzner|ovh|vultr|choopa|linode|akamai connected cloud|oracle cloud|alibaba|aliyun|tencent cloud|huawei cloud|scaleway|contabo|hostinger|rackspace|leaseweb|m247|datacamp|serverius|zenlayer|ucloud|bandwagon|it7 networks|quadranet|psychz)/i;
const SOFTWARE_GPU_RE = /(swiftshader|llvmpipe|softpipe|mesa offscreen|microsoft basic render|virtualbox|vmware|parallels|lavapipe)/i;
const REAL_GPU_RE = /(apple|adreno|mali|powervr|nvidia|geforce|rtx|gtx|quadro|radeon|amd|intel|iris|uhd|arc|angle|metal|vulkan)/i;
const DESKTOP_GPU_RE = /(nvidia|geforce|rtx|gtx|quadro|radeon|intel\s*\(r\)|intel\s+uhd|intel\s+iris)/i;
const SHIELD_TRUST_TTL_MS = 30 * 60 * 1000;

// Expected getTimezoneOffset() ranges (minutes west of UTC; UTC+8 = -480)
const COUNTRY_TZ_RANGES = {
  CN: [-540, -300], HK: [-540, -420], TW: [-540, -420], MO: [-540, -420],
  SG: [-540, -420], MY: [-540, -420], JP: [-600, -480], KR: [-600, -480],
  US: [180, 660], CA: [150, 540], GB: [-60, 60], IE: [-60, 60],
  DE: [-180, 0], FR: [-180, 0], NL: [-180, 0], ES: [-180, 60], IT: [-180, 0],
  AU: [-660, -420], NZ: [-840, -660], IN: [-390, -270],
};

async function getClientUaHash(request) {
  const ua = request.headers.get('User-Agent') || '';
  return (await sha256Hex('wua:' + ua)).slice(0, 16);
}

// Deterministic lightweight 1 MB memory-hard scratchpad (shared algorithm with client)
function buildShieldScratchpad(cid, words) {
  const pad = new Uint32Array(words);
  let s = 0x811c9dc5;
  for (let i = 0; i < cid.length; i++) {
    s ^= cid.charCodeAt(i);
    s = Math.imul(s, 0x01000193) >>> 0;
  }
  for (let i = 0; i < words; i++) {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    pad[i] = (z ^ (z >>> 16)) >>> 0;
  }
  return pad;
}

function mixShieldMemTag(pad, nonceNum, rounds) {
  const mask = pad.length - 1;
  let acc = (nonceNum ^ 0xa5a5a5a5) >>> 0;
  for (let r = 0; r < rounds; r++) {
    const idx = (acc ^ Math.imul(r + 1, 0x9e3779b1)) & mask;
    acc = (Math.imul(acc ^ pad[idx], 0x45d9f3b) + (idx << 3)) >>> 0;
  }
  return acc >>> 0;
}

// WebCrypto ECDSA P-256 device key verification
async function verifyDeviceEcdsaSig(pubJwk, message, sigB64u) {
  if (!pubJwk || typeof pubJwk !== 'object') return false;
  if (typeof pubJwk.x !== 'string' || typeof pubJwk.y !== 'string') return false;
  if (pubJwk.x.length < 30 || pubJwk.x.length > 64 || pubJwk.y.length < 30 || pubJwk.y.length > 64) return false;
  if (!sigB64u || typeof sigB64u !== 'string' || sigB64u.length > 200) return false;
  try {
    const key = await crypto.subtle.importKey(
      'jwk',
      { kty: 'EC', crv: 'P-256', x: pubJwk.x, y: pubJwk.y, ext: true },
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const sigBytes = b64urlDecode(sigB64u);
    if (sigBytes.length !== 64) return false;
    return await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      sigBytes,
      new TextEncoder().encode(message)
    );
  } catch {
    return false;
  }
}

// First-party monochrome SVG visual challenge (Layer 3 high-risk wall)
function generateMonochromeSvgChallenge() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const randBytes = new Uint8Array(24);
  crypto.getRandomValues(randBytes);
  let answer = '';
  for (let i = 0; i < 4; i++) answer += chars[randBytes[i] % chars.length];

  let lines = '';
  for (let i = 0; i < 4; i++) {
    const y1 = 6 + (randBytes[4 + i] % 42);
    const y2 = 6 + (randBytes[8 + i] % 42);
    const cx = 40 + (randBytes[12 + i] % 100);
    const cy = 4 + (randBytes[16 + i] % 46);
    const op = (0.18 + (randBytes[i] % 16) / 100).toFixed(2);
    lines += `<path d="M4 ${y1} Q ${cx} ${cy} 176 ${y2}" fill="none" stroke="#0a0a0a" stroke-width="1.2" opacity="${op}"/>`;
  }

  let dots = '';
  for (let i = 0; i < 18; i++) {
    const x = 8 + ((randBytes[i % 24] * (i + 3)) % 164);
    const y = 6 + ((randBytes[(i + 7) % 24] * (i + 5)) % 42);
    dots += `<circle cx="${x}" cy="${y}" r="1.1" fill="#0a0a0a" opacity="0.22"/>`;
  }

  let glyphs = '';
  for (let i = 0; i < 4; i++) {
    const x = 24 + i * 38 + ((randBytes[4 + i] % 9) - 4);
    const y = 34 + ((randBytes[8 + i] % 11) - 5);
    const rot = (randBytes[12 + i] % 35) - 17;
    const sz = 23 + (randBytes[16 + i] % 5);
    glyphs += `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="${sz}" font-weight="800" fill="#0a0a0a" letter-spacing="1">${answer[i]}</text>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 54" width="180" height="54" role="img" aria-label="Security Code"><rect width="180" height="54" rx="8" fill="#ffffff"/>${dots}${lines}${glyphs}</svg>`;
  return { answer, svg };
}

// Slider kinematics + isTrusted validator
function verifySliderKinematics(body, targetPct) {
  if (Number(body.untrustedCount || 0) > 0) {
    return { ok: false, error: '偵測到非真實觸控或滑鼠事件，請手動操作' };
  }
  const dragPct = Number(body.dragPct || 0);
  const dragMs = Number(body.dragMs || 0);
  const trail = Array.isArray(body.trail) ? body.trail : [];
  if (Math.abs(dragPct - targetPct) > 9 || dragMs < 180 || dragMs > 25000 || trail.length < 6) {
    return { ok: false, error: '滑塊對齊未通過，請自然拖動至目標框內' };
  }
  let minX = Infinity, maxX = -Infinity;
  const speeds = [];
  const dts = [];
  let prevDt = -1, prevX = 0;
  for (let i = 0; i < Math.min(trail.length, 64); i++) {
    const pt = trail[i];
    if (!Array.isArray(pt) || pt.length < 3) continue;
    const dt = Number(pt[0]);
    const x = Number(pt[1]);
    if (!Number.isFinite(dt) || !Number.isFinite(x)) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (prevDt >= 0) {
      const ddt = dt - prevDt;
      if (ddt < -5) return { ok: false, error: '操作軌跡時間序異常，請重試' };
      if (ddt > 0) {
        dts.push(ddt);
        speeds.push((x - prevX) / ddt);
      }
    }
    prevDt = dt;
    prevX = x;
  }
  if (!Number.isFinite(minX) || (maxX - minX) < 20) {
    return { ok: false, error: '滑塊位移異常，請重新拖動' };
  }
  if (speeds.length >= 8) {
    const meanV = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    const varV = speeds.reduce((a, b) => a + (b - meanV) * (b - meanV), 0) / speeds.length;
    const meanDt = dts.reduce((a, b) => a + b, 0) / dts.length;
    const varDt = dts.reduce((a, b) => a + (b - meanDt) * (b - meanDt), 0) / dts.length;
    if (varV < 1e-6 && varDt < 0.25) {
      return { ok: false, error: '偵測到等速腳本軌跡，請自然手動拖動' };
    }
  }
  return { ok: true };
}

async function getShieldPenalty(env, ipHash) {
  if (!env.BLOBS) return { failCount: 0, cooldownSec: 0 };
  try {
    const [fRaw, cRaw] = await Promise.all([
      env.BLOBS.get(`shield_fail:${ipHash}`),
      env.BLOBS.get(`shield_cool:${ipHash}`),
    ]);
    const failCount = Math.max(0, Number(fRaw || 0) || 0);
    const coolUntil = Number(cRaw || 0) || 0;
    const remMs = coolUntil - Date.now();
    return { failCount, cooldownSec: remMs > 0 ? Math.ceil(remMs / 1000) : 0 };
  } catch {
    return { failCount: 0, cooldownSec: 0 };
  }
}

async function recordShieldFailure(env, ipHash) {
  void bumpAdminCounter(env, 'shield_blocked');
  if (!env.BLOBS) return;
  try {
    const cur = (Number((await env.BLOBS.get(`shield_fail:${ipHash}`)) || 0) || 0) + 1;
    await env.BLOBS.put(`shield_fail:${ipHash}`, String(cur), { expirationTtl: 1800 });
    if (cur >= 3) {
      const backoffMs = Math.min(300000, 5000 * Math.pow(2, cur - 3));
      const coolUntil = Date.now() + backoffMs;
      await env.BLOBS.put(`shield_cool:${ipHash}`, String(coolUntil), {
        expirationTtl: Math.max(60, Math.ceil(backoffMs / 1000) + 30),
      });
    }
  } catch {}
}

async function decayShieldFailure(env, ipHash) {
  if (!env.BLOBS) return;
  try {
    const cur = Number((await env.BLOBS.get(`shield_fail:${ipHash}`)) || 0) || 0;
    if (cur > 1) {
      await env.BLOBS.put(`shield_fail:${ipHash}`, String(cur - 1), { expirationTtl: 1800 });
    } else if (cur === 1) {
      await env.BLOBS.delete(`shield_fail:${ipHash}`);
    }
  } catch {}
}

function assessShieldRisk(request, clientEnv, action, count, cfg, failCount = 0) {
  let score = 0;
  const ua = request.headers.get('User-Agent') || '';
  const secFetchSite = request.headers.get('Sec-Fetch-Site') || '';
  const cfOrg = String(request.cf?.asOrganization || '');
  const cfCountry = String(request.cf?.country || '').toUpperCase();

  const isDatacenter = DATACENTER_ORG_RE.test(cfOrg);
  if (isDatacenter) score += 35;

  // Cross-layer header check (Sec-Fetch-Site)
  if (secFetchSite && secFetchSite !== 'same-origin') {
    score += 30;
  } else if (!secFetchSite && /(Chrome|Edg|Firefox)\/1\d\d/.test(ua)) {
    score += 20;
  }

  // WebGL GPU + UA cross-layer consistency
  const renderer = String(clientEnv?.renderer || '').trim();
  const hasWebgl = Boolean(renderer && renderer !== 'none');
  if (!hasWebgl) score += 20;
  else if (SOFTWARE_GPU_RE.test(renderer)) score += 45;
  else if (REAL_GPU_RE.test(renderer)) score -= 15;

  const isMobileUa = /(iPhone|iPad|Android)/i.test(ua);
  const isAppleUa = /(Mac OS X|iPhone|iPad)/i.test(ua);
  const isWinUa = /Windows NT/i.test(ua);
  if (isMobileUa && hasWebgl && DESKTOP_GPU_RE.test(renderer)) score += 45;
  if (isAppleUa && hasWebgl && /(direct3d|d3d11|swiftshader)/i.test(renderer)) score += 45;
  if (isWinUa && hasWebgl && /apple\s*(gpu|m\d)/i.test(renderer)) score += 45;
  if (isMobileUa && clientEnv?.maxTouch === 0) score += 25;

  // Soft timezone vs CF country signal (+15 only, avoids blocking CN VPN/proxy users)
  if (cfCountry && COUNTRY_TZ_RANGES[cfCountry] && Number.isFinite(Number(clientEnv?.tzOffset))) {
    const tzOff = Number(clientEnv.tzOffset);
    const [minOff, maxOff] = COUNTRY_TZ_RANGES[cfCountry];
    if (tzOff < minOff - 300 || tzOff > maxOff + 300) {
      score += 15;
    }
  }

  if (clientEnv?.webdriver === true) score += 90;
  if (clientEnv?.headless === true) score += 55;

  // Failure reputation escalation
  if (failCount > 0) score += Math.min(100, failCount * 25);

  const escalateThreshold = action === 'upload' ? 12 : action === 'download' ? 15 : 5;
  if (count >= escalateThreshold) score += 35;
  if (count >= Math.floor(cfg.max * 0.75)) score += 25;

  let bits = 0;
  let memWords = 0;
  let memRounds = 0;
  let interactive = false;
  let requireVisual = false;
  let tier = 'low';

  if (score >= 60 || failCount >= 2) {
    tier = 'high';
    bits = 12;
    memWords = 262144; // 1 MB scratchpad
    memRounds = 16;
    interactive = true;
    requireVisual = true;
  } else if (score >= 30) {
    tier = 'medium';
    bits = 11;
    memWords = 262144; // 1 MB scratchpad
    memRounds = 16;
    interactive = true;
    requireVisual = false;
  } else {
    tier = 'low';
    bits = (action === 'register' || action === 'login') ? 10 : 0;
    memWords = 0;
    memRounds = 0;
    interactive = false;
    requireVisual = false;
  }
  return { score, tier, bits, memWords, memRounds, interactive, requireVisual, isDatacenter };
}

async function bumpKvCounter(env, key, ttlSec) {
  if (!env.BLOBS) return 1;
  try {
    const cur = Number((await env.BLOBS.get(key)) || 0) + 1;
    await env.BLOBS.put(key, String(cur), { expirationTtl: Math.max(60, ttlSec) });
    return cur;
  } catch {
    return 1;
  }
}

function hasLeadingZeroBits(hexStr, bits) {
  let remaining = bits;
  for (let i = 0; i < hexStr.length && remaining > 0; i++) {
    const v = parseInt(hexStr[i], 16);
    if (remaining >= 4) {
      if (v !== 0) return false;
      remaining -= 4;
    } else {
      const mask = 0xf << (4 - remaining) & 0xf;
      if ((v & mask) !== 0) return false;
      remaining = 0;
    }
  }
  return remaining <= 0;
}

async function signShieldPayload(env, prefix, obj) {
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify(obj)));
  const sig = await hmacSign(shieldSecret(env), `${prefix}:${payload}`);
  return `${prefix}_${payload}.${sig}`;
}

async function verifyShieldPayload(env, prefix, token) {
  if (!token || !token.startsWith(prefix + '_')) return null;
  const body = token.slice(prefix.length + 1);
  const dot = body.indexOf('.');
  if (dot <= 0) return null;
  const payload = body.slice(0, dot);
  const sig = body.slice(dot + 1);
  const expected = await hmacSign(shieldSecret(env), `${prefix}:${payload}`);
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(b64urlDecode(payload)));
    if (!parsed.exp || parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function requireShieldToken(request, env, expectedAction, expectedShareCode = '') {
  if (isSuspiciousClient(request)) {
    return { ok: false, status: 403, error: '偵測到自動化請求，請使用一般瀏覽器操作' };
  }
  const token =
    request.headers.get('X-Shield-Token') ||
    new URL(request.url).searchParams.get('st') ||
    '';
  return await consumeShieldToken(request, env, token, expectedAction, expectedShareCode);
}

async function consumeShieldToken(request, env, token, expectedAction, expectedShareCode = '') {
  if (isSuspiciousClient(request)) {
    return { ok: false, status: 403, error: '偵測到自動化請求，請使用一般瀏覽器操作' };
  }
  const parsed = await verifyShieldPayload(env, 'wds', String(token || '').trim());
  if (!parsed) {
    return { ok: false, status: 403, error: '安全驗證已過期或無效，請重新驗證' };
  }
  const ipHash = await getClientIpHash(request);
  if (parsed.action !== expectedAction || parsed.ipHash !== ipHash) {
    return { ok: false, status: 403, error: '安全驗證憑證不符，請重新驗證' };
  }
  if (expectedShareCode && parsed.shareCode !== expectedShareCode.toUpperCase()) {
    return { ok: false, status: 403, error: '下載驗證碼與目標檔案不符' };
  }
  let firstUse = true;
  if (env.BLOBS) {
    const usedKey = `shield_tok:${parsed.jti}`;
    if (expectedAction === 'upload') {
      const cur = Number((await env.BLOBS.get(usedKey)) || 0);
      if (cur >= 20) return { ok: false, status: 403, error: '單次批次驗證額度已達上限，請重新驗證' };
      await env.BLOBS.put(usedKey, String(cur + 1), { expirationTtl: 360 });
      firstUse = cur === 0;
    } else if (expectedAction === 'download') {
      const used = await env.BLOBS.get(usedKey);
      const isRangeReq = Boolean(request.headers.get('Range'));
      if (used && !isRangeReq) return { ok: false, status: 403, error: '驗證憑證已使用，請重新驗證' };
      if (!used) {
        await env.BLOBS.put(usedKey, '1', { expirationTtl: 600 });
        firstUse = true;
      } else {
        firstUse = false;
      }
    } else {
      const used = await env.BLOBS.get(usedKey);
      if (used) return { ok: false, status: 403, error: '驗證憑證已使用，請重新驗證' };
      await env.BLOBS.put(usedKey, '1', { expirationTtl: 180 });
    }
  }
  return { ok: true, ipHash, firstUse };
}

const DEFAULT_PAYMENT_CONFIG = {
  header_tip: '請選擇付款方式，付款時請備註訂單編號',
  footer_note: '更多支付方式可聯繫 bill@wusper.com',
};

function sanitizeHttpUrl(raw, maxLen = 1000) {
  const s = String(raw || '').trim().slice(0, maxLen);
  if (!s) return '';
  if (s.startsWith('/api/payment-assets/')) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {}
  return '';
}

let _payConfigCache = null;
let _payConfigCacheAt = 0;

async function getPaymentPageConfig(env, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _payConfigCache && now - _payConfigCacheAt < SETTINGS_CACHE_TTL_MS) {
    return { ..._payConfigCache };
  }
  const out = { ...DEFAULT_PAYMENT_CONFIG };
  try {
    const rows = await env.DB.prepare('SELECT key, value FROM payment_page_config').all();
    for (const r of rows.results || []) {
      if (r.key in out) out[r.key] = String(r.value || '');
    }
  } catch {}
  _payConfigCache = out;
  _payConfigCacheAt = now;
  return { ...out };
}

async function parsePaymentMethodInput(request) {
  const ct = request.headers.get('Content-Type') || '';
  if (ct.includes('multipart/form-data')) {
    const form = await request.formData();
    const imgFile = form.get('image_file');
    return {
      name: String(form.get('name') || '').trim().slice(0, 60),
      description: String(form.get('description') || '').trim().slice(0, 500),
      image_url: String(form.get('image_url') || '').trim(),
      link_url: String(form.get('link_url') || '').trim(),
      link_label: String(form.get('link_label') || '').trim().slice(0, 40),
      sort_order: Number(form.get('sort_order') || 0) || 0,
      enabled: form.get('enabled') === '0' ? 0 : 1,
      clear_image: form.get('clear_image') === '1',
      image_file: imgFile && typeof imgFile !== 'string' && imgFile.size > 0 ? imgFile : null,
    };
  }
  const body = await request.json();
  return {
    name: String(body.name || '').trim().slice(0, 60),
    description: String(body.description || '').trim().slice(0, 500),
    image_url: String(body.image_url || '').trim(),
    link_url: String(body.link_url || '').trim(),
    link_label: String(body.link_label || '').trim().slice(0, 40),
    sort_order: Number(body.sort_order || 0) || 0,
    enabled: body.enabled === 0 || body.enabled === false ? 0 : 1,
    clear_image: Boolean(body.clear_image),
    image_file: null,
  };
}

const MALWARE_MAX_SCAN_BYTES = 3500 * 1024 * 1024; // 3.5 GB (matches VPS clamd 3500M / 4000M limit)
const PURE_MEDIA_EXT_RE = /\.(mp4|mkv|mov|avi|webm|m4v|flv|wmv|ts|mp3|wav|flac|aac|ogg|m4a|opus|jpg|jpeg|png|webp|gif|bmp|heic|heif|avif)$/i;
const DANGEROUS_DETECTED_TYPES = new Set([
  'pe_executable', 'elf_executable', 'macho_executable', 'zip', 'rar', '7z', 'gzip', 'script', 'html', 'pdf',
]);

const SCAN_STALE_MS = 15 * 60 * 1000;

const DETECTED_TYPE_LABELS = {
  pe_executable: 'PE 可執行檔',
  elf_executable: 'ELF 可執行檔',
  macho_executable: 'Mach-O 可執行檔',
  script: '腳本檔',
  zip: 'ZIP 壓縮檔',
  rar: 'RAR 壓縮檔',
  '7z': '7z 壓縮檔',
  gzip: 'GZip 壓縮檔',
  html: 'HTML 文件',
  pdf: 'PDF 文件',
  unknown: '一般檔案',
};

const DETECTED_TYPE_FROM_LABEL = Object.fromEntries(
  Object.entries(DETECTED_TYPE_LABELS).map(([k, v]) => [v, k])
);

const LAYER_LABELS = {
  sha256_hash: '雜湊',
  magic_bytes: '檔案頭',
  obfuscation_text_rules: '文字規則',
  uploader_trust: '上傳者信譽',
  gemini_decision_2_text: 'Gemini 文本',
  gemini_decision_2: 'Gemini 媒體',
  microsoft_photodna: 'PhotoDNA',
  sightengine: 'Sightengine',
  openai_omni_moderation: 'OpenAI 審核',
  strict_media_pre_review: '媒體先審',
};

function formatAutoModSummary({ detectedType = 'unknown', score = 0, layers = [], reasons = [] } = {}) {
  const typeKey = String(detectedType || 'unknown').toLowerCase();
  const typeLabel = DETECTED_TYPE_LABELS[typeKey] || typeKey;
  const layerText = Array.isArray(layers) && layers.length
    ? layers.map((l) => LAYER_LABELS[l] || l).join('、')
    : '';
  const reasonText = Array.isArray(reasons) && reasons.length
    ? `命中：${reasons.join('、')}`
    : '無異常';
  const parts = [`風險 ${Number(score || 0)}`, `類型 ${typeLabel}`];
  if (layerText) parts.push(`規則：${layerText}`);
  return `自動初審：${reasonText}（${parts.join('｜')}）`;
}

function formatLegacyScanSummary(summary) {
  const raw = String(summary || '').trim();
  if (!raw) return '';
  const segments = raw.split(/\s*\|\s*/).filter(Boolean);
  const formatted = segments.map((seg) => {
    const trimmed = seg.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object' && ('detectedType' in parsed || 'layers' in parsed || 'score' in parsed)) {
          return formatAutoModSummary(parsed);
        }
      } catch {}
    }
    return trimmed;
  });
  return formatted.join(' | ');
}

function inFlightScanSqlClause(alias = '') {
  const p = alias ? `${alias}.` : '';
  return `(${p}moderation_status = 'pending_review' AND ${p}created_at >= ? AND (COALESCE(${p}moderation_reason,'') LIKE '%背景安全審核中%' OR COALESCE(${p}moderation_reason,'') LIKE '%掃描完成前暫不公開%' OR ((COALESCE(${p}scan_summary,'') LIKE '%正在派發%' OR COALESCE(${p}scan_summary,'') LIKE '%掃描中%' OR COALESCE(${p}scan_summary,'') LIKE '%排隊中%') AND COALESCE(${p}scan_summary,'') NOT LIKE '%通過%' AND COALESCE(${p}scan_summary,'') NOT LIKE '%可疑特徵%' AND COALESCE(${p}scan_summary,'') NOT LIKE '%派發失敗%' AND COALESCE(${p}scan_summary,'') NOT LIKE '%掃描異常%' AND COALESCE(${p}scan_summary,'') NOT LIKE '%已略過%')))`;
}

function extractDetectedTypeFromSummary(summary) {
  try {
    const s = String(summary || '');
    const m = s.match(/"detectedType":"([^"]+)"/);
    if (m) return m[1];
    const m2 = s.match(/類型\s*([^｜）|]+)/);
    if (m2) {
      const label = m2[1].trim();
      return DETECTED_TYPE_FROM_LABEL[label] || label;
    }
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

function shouldSkipMalwareScan({ filename, mimeType, sizeBytes, detectedType, summary }) {
  const bytes = Number(sizeBytes || 0);
  if (bytes > MALWARE_MAX_SCAN_BYTES) {
    return { skip: true, note: '超大檔（>3.5 GB，已略過 ClamAV/YARA）' };
  }
  const mime = String(mimeType || '').toLowerCase();
  const isMedia = mime.startsWith('video/') || mime.startsWith('audio/') || mime.startsWith('image/') || PURE_MEDIA_EXT_RE.test(String(filename || ''));
  if (isMedia) {
    const det = String(detectedType || extractDetectedTypeFromSummary(summary) || 'unknown').toLowerCase();
    if (!DANGEROUS_DETECTED_TYPES.has(det)) {
      return { skip: true, note: '純媒體檔（已略過 ClamAV/YARA）' };
    }
  }
  return { skip: false, note: '' };
}

function isArchiveOrExecutable(filename, mimeType, summary, detectedType = '') {
  const fn = String(filename || '').toLowerCase();
  const mime = String(mimeType || '').toLowerCase().split(';')[0].trim();
  if (/\.(zip|rar|7z|tar|gz|tgz|bz2|xz|apk|xapk|apks|exe|dll|msi|bat|cmd|com|scr|pif|elf|jar|deb|rpm|dmg|iso|sh|ps1|vbs)$/i.test(fn)) return true;
  if (/(^|\/)(zip|x-zip-compressed|rar|x-rar|x-7z-compressed|gzip|x-tar|x-msdownload|vnd\.android\.package-archive|x-executable)/.test(mime)) return true;
  const det = String(detectedType || extractDetectedTypeFromSummary(summary) || '').toLowerCase();
  return ['pe_executable', 'elf_executable', 'macho_executable', 'script'].includes(det);
}

function isOrdinaryArchiveFlag(flag) {
  const f = String(flag || '');
  return /^(archive_contains_exec|sevenzip_|archive_member_skip_large|pure_media_fast_path|apk_)/.test(f);
}

function isScanStagePending(file) {
  const reason = String(file?.moderation_reason || '');
  const summary = String(file?.scan_summary || '');
  if (reason.includes('背景安全審核中') || reason.includes(SCAN_HOLD_REASON)) return true;
  const finished = /深度掃描通過|關鍵檔掃描通過|掃描通過|自動隔離|可疑特徵|派發失敗|已略過|掃描異常|壓縮包異常/.test(summary);
  if (!finished && /正在派發|掃描中|排隊中|背景安全審核中/.test(summary)) return true;
  return false;
}

function canReleaseAfterCleanScan(file) {
  if (!file || file.moderation_status !== 'pending_review') return false;
  const reason = String(file.moderation_reason || '');
  if (reason.includes('管理員')) return false;
  if (reason.includes(SCAN_HOLD_REASON) || reason.includes('背景安全審核中')) return true;
  if (/可執行檔|腳本或可執行檔|壓縮包異常/.test(reason)) return true;
  return false;
}

function appendScanNote(baseSummary, note) {
  const cleaned = formatLegacyScanSummary(baseSummary)
    .replace(/\s*\|\s*(ClamAV|純媒體檔|超大檔|管理員手動|管理員已核准)[^|]*/g, '')
    .replace(/^(ClamAV|純媒體檔|超大檔|管理員已核准)[^|]*(\|\s*)?/, '')
    .trim();
  const combined = cleaned ? `${cleaned} | ${note}` : note;
  return combined.slice(0, 500);
}

function formatTimeUTC8(ts = Date.now()) {
  const d = new Date(ts + 8 * 3600 * 1000);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

const APK_EXT_RE = /\.(apk|xapk|apks)$/i;
const APK_CRITICAL_PATTERNS = [
  'AndroidManifest.xml',
  'classes*.dex',
  'lib/**/*.so',
  'META-INF/*.RSA',
  'META-INF/*.DSA',
  'META-INF/*.EC',
  'META-INF/*.SF',
  'assets/**/*.dex',
  'assets/**/*.so',
  'assets/**/*.apk',
  'assets/**/*.sh',
];

function isApkFile(filename, mimeType = '') {
  return APK_EXT_RE.test(String(filename || '')) || String(mimeType || '').toLowerCase() === 'application/vnd.android.package-archive';
}

async function computeR2Sha256(env, storageKey) {
  if (!env.R2_BUCKET || !storageKey || typeof crypto?.DigestStream !== 'function') return '';
  try {
    const obj = await env.R2_BUCKET.get(storageKey);
    if (!obj || !obj.body) return '';
    const ds = new crypto.DigestStream('SHA-256');
    await obj.body.pipeTo(ds);
    const buf = await ds.digest;
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    console.error('computeR2Sha256 error:', err?.message || err);
    return '';
  }
}

function formatScanningStatusNote(sizeBytes, ts = Date.now(), isManual = false, filename = '') {
  const t = formatTimeUTC8(ts);
  const mb = Number(sizeBytes || 0) / 1048576;
  const tag = isManual ? '手動補掃' : '自動掃描';
  if (isApkFile(filename)) return `ClamAV/YARA APK 關鍵檔${tag}中（${t} 已派發，僅掃描核心檔案）`;
  if (mb >= 500) return `ClamAV/YARA 超大檔${tag}中（${t} 已派發，約需 3–10 分鐘）`;
  if (mb >= 100) return `ClamAV/YARA 深度${tag}中（${t} 已派發，大檔約需 1–4 分鐘）`;
  return `ClamAV/YARA ${tag}中（${t} 已派發，約需 10–30 秒）`;
}

async function getMalwareScanLockSec(env, fileId) {
  if (!env.BLOBS || !fileId) return 0;
  try {
    const raw = await env.BLOBS.get(`malware_scan_lock:${fileId}`);
    if (!raw) return 0;
    const startedAt = Number(raw);
    if (!Number.isFinite(startedAt) || startedAt <= 0) return 0;
    return Math.max(1, Math.round((Date.now() - startedAt) / 1000));
  } catch {
    return 0;
  }
}

async function setMalwareScanLock(env, fileId, sizeBytes) {
  if (!env.BLOBS || !fileId) return;
  try {
    const ttl = Number(sizeBytes || 0) >= 200 * 1048576 ? 600 : 180;
    await env.BLOBS.put(`malware_scan_lock:${fileId}`, String(Date.now()), { expirationTtl: ttl });
  } catch {}
}

async function clearMalwareScanLock(env, fileId) {
  if (!env.BLOBS || !fileId) return;
  try {
    await env.BLOBS.delete(`malware_scan_lock:${fileId}`);
  } catch {}
}

async function dispatchMalwareScan(env, origin, { id, ownerId = '', shareCode, filename, mimeType = '', sha256, sizeBytes }) {
  const scannerUrl = String(env.MALWARE_SCANNER_URL || '').trim().replace(/\/+$/, '');
  if (!scannerUrl) return { ok: false, reason: 'scanner_not_configured' };
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (env.MALWARE_SCANNER_SECRET) headers['X-Scanner-Secret'] = env.MALWARE_SCANNER_SECRET;
    const apkMode = isApkFile(filename, mimeType);
    const resp = await fetch(`${scannerUrl}/scan`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        file_id: id,
        owner_id: ownerId || '',
        share_code: shareCode || '',
        filename,
        sha256: sha256 || '',
        size_bytes: Number(sizeBytes || 0),
        scan_profile: apkMode ? 'apk_critical' : 'full',
        apk_critical_only: apkMode,
        apk_critical_patterns: apkMode ? APK_CRITICAL_PATTERNS : undefined,
        download_url: `${origin}/api/internal/scanner-fetch/${encodeURIComponent(id)}`,
        callback_url: `${origin}/api/webhooks/malware`,
      }),
    });
    return { ok: resp.ok, status: resp.status };
  } catch (err) {
    console.error('dispatchMalwareScan error:', err?.message || err);
    return { ok: false, reason: err?.message || 'fetch_failed' };
  }
}

const driveWorkerHandlers = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === 'GET' && path === '/styles.css') {
      const cc = url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=300';
      if (request.headers.get('If-None-Match') === CSS_ETAG) {
        return new Response(null, { status: 304, headers: { ETag: CSS_ETAG, 'Cache-Control': cc } });
      }
      return new Response(STYLES_CSS, {
        headers: { 'Content-Type': 'text/css; charset=utf-8', ETag: CSS_ETAG, 'Cache-Control': cc },
      });
    }
    if (method === 'GET' && path === '/app.js') {
      const cc = url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=300';
      if (request.headers.get('If-None-Match') === JS_ETAG) {
        return new Response(null, { status: 304, headers: { ETag: JS_ETAG, 'Cache-Control': cc } });
      }
      return new Response(APP_JS, {
        headers: { 'Content-Type': 'application/javascript; charset=utf-8', ETag: JS_ETAG, 'Cache-Control': cc },
      });
    }
    if (method === 'GET' && path === '/api/health') {
      return json({ ok: true, storage: env.R2_BUCKET ? 'r2' : 'kv', domain: url.hostname, version: ASSET_VERSION });
    }

    // -------------------------------------------------------------------------
    // First-Party Wusper Shield v3 Challenge, Fast-Pass & Verify Endpoints
    // -------------------------------------------------------------------------
    if (method === 'POST' && path === '/api/shield/challenge') {
      if (isSuspiciousClient(request)) {
        void bumpAdminCounter(env, 'shield_blocked');
        return json({ error: '偵測到非瀏覽器請求，已拒絕存取' }, 403);
      }
      try {
        const body = await request.json().catch(() => ({}));
        const action = String(body.action || '');
        const cfg = SHIELD_LIMITS[action];
        if (!cfg) return json({ error: '無效的驗證動作' }, 400);
        const shareCode = String(body.shareCode || '').trim().toUpperCase().slice(0, 16);
        const ipHash = await getClientIpHash(request);

        const penalty = await getShieldPenalty(env, ipHash);
        if (penalty.cooldownSec > 0) {
          return json({ error: `驗證失敗次數過多，請於 ${penalty.cooldownSec} 秒後重試`, retryAfterSec: penalty.cooldownSec }, 429);
        }

        const count = await bumpKvCounter(env, `shield_rl:${action}:${ipHash}`, cfg.windowSec);
        if (count > cfg.max) {
          return json({ error: '操作過於頻繁，請稍後再試' }, 429);
        }

        const clientEnv = body.env && typeof body.env === 'object' ? body.env : {};
        if (clientEnv.webdriver === true) {
          await recordShieldFailure(env, ipHash);
          return json({ error: '偵測到自動化瀏覽器環境，已拒絕存取' }, 403);
        }

        const risk = assessShieldRisk(request, clientEnv, action, count, cfg, penalty.failCount);
        const gpuHash = (await sha256Hex('wgpu:' + String(clientEnv.renderer || 'none').slice(0, 120))).slice(0, 16);
        const cid = randomCode(14);
        const targetPct = 62 + (parseInt((await sha256Hex(cid)).slice(0, 2), 16) % 26); // 62% - 87%
        const now = Date.now();

        let svgChallenge = '';
        let svgHash = '';
        if (risk.requireVisual) {
          const vis = generateMonochromeSvgChallenge();
          svgChallenge = vis.svg;
          svgHash = (await sha256Hex(`svg:${cid}:${vis.answer}`)).slice(0, 32);
        }

        const chPayload = {
          cid,
          action,
          shareCode,
          ipHash,
          gpuHash,
          bits: risk.bits,
          memWords: risk.memWords,
          memRounds: risk.memRounds,
          interactive: risk.interactive,
          requireVisual: risk.requireVisual,
          svgHash,
          riskTier: risk.tier,
          targetPct,
          iat: now,
          exp: now + 120 * 1000,
        };
        const challengeToken = await signShieldPayload(env, 'wsc', chPayload);
        return json({
          challengeToken,
          cid,
          bits: risk.bits,
          memWords: risk.memWords,
          memRounds: risk.memRounds,
          interactive: risk.interactive,
          requireVisual: risk.requireVisual,
          svgChallenge,
          riskTier: risk.tier,
          targetPct,
        });
      } catch {
        return json({ error: '無法產生安全驗證' }, 400);
      }
    }

    if (method === 'POST' && path === '/api/shield/fast-pass') {
      if (isSuspiciousClient(request)) {
        void bumpAdminCounter(env, 'shield_blocked');
        return json({ error: '偵測到非瀏覽器請求，已拒絕存取' }, 403);
      }
      try {
        const body = await request.json();
        const action = String(body.action || '');
        const cfg = SHIELD_LIMITS[action];
        if (!cfg || (action !== 'upload' && action !== 'download')) {
          return json({ ok: false, fallback: true }, 200);
        }
        const secFetchSite = request.headers.get('Sec-Fetch-Site') || '';
        if (secFetchSite && secFetchSite !== 'same-origin') {
          return json({ ok: false, fallback: true }, 200);
        }
        const trust = await verifyShieldPayload(env, 'wdt', String(body.trustToken || ''));
        if (!trust) return json({ ok: false, fallback: true }, 200);

        const [ipHash, uaHash] = await Promise.all([getClientIpHash(request), getClientUaHash(request)]);
        const penalty = await getShieldPenalty(env, ipHash);
        if (penalty.cooldownSec > 0 || penalty.failCount >= 2) {
          return json({ ok: false, fallback: true }, 200);
        }

        const gpuHash = (await sha256Hex('wgpu:' + String(body.renderer || 'none').slice(0, 120))).slice(0, 16);
        if (trust.ipHash !== ipHash || trust.uaHash !== uaHash || trust.gpuHash !== gpuHash) {
          return json({ ok: false, fallback: true }, 200);
        }

        const shareCode = String(body.shareCode || '').trim().toUpperCase().slice(0, 16);

        // Enforce WebCrypto non-extractable ECDSA device binding when trustToken carries devPub
        if (trust.devPub) {
          const fpTs = Number(body.fpTs || 0);
          if (!Number.isFinite(fpTs) || Math.abs(Date.now() - fpTs) > 60 * 1000) {
            return json({ ok: false, fallback: true }, 200);
          }
          const sigOk = await verifyDeviceEcdsaSig(
            trust.devPub,
            `fp:${action}:${shareCode}:${fpTs}`,
            String(body.deviceSig || '')
          );
          if (!sigOk) return json({ ok: false, fallback: true }, 200);
        }

        const count = await bumpKvCounter(env, `shield_rl:${action}:${ipHash}`, cfg.windowSec);
        if (count > cfg.max) return json({ error: '操作過於頻繁，請稍後再試' }, 429);

        const ttlMs = action === 'download' ? 600 * 1000 : 300 * 1000;
        const shieldToken = await signShieldPayload(env, 'wds', {
          jti: randomCode(12),
          action,
          shareCode,
          ipHash,
          exp: Date.now() + ttlMs,
        });
        return json({ ok: true, shieldToken });
      } catch {
        return json({ ok: false, fallback: true }, 200);
      }
    }

    if (method === 'POST' && path === '/api/shield/verify') {
      if (isSuspiciousClient(request)) {
        void bumpAdminCounter(env, 'shield_blocked');
        return json({ error: '偵測到非瀏覽器請求，已拒絕存取' }, 403);
      }
      try {
        const body = await request.json();
        const ch = await verifyShieldPayload(env, 'wsc', String(body.challengeToken || ''));
        if (!ch) return json({ error: '驗證已逾時，請重試' }, 403);
        const [ipHash, uaHash] = await Promise.all([getClientIpHash(request), getClientUaHash(request)]);

        const penalty = await getShieldPenalty(env, ipHash);
        if (penalty.cooldownSec > 0) {
          return json({ error: `驗證失敗次數過多，請於 ${penalty.cooldownSec} 秒後重試`, retryAfterSec: penalty.cooldownSec }, 429);
        }
        if (ch.ipHash !== ipHash) {
          await recordShieldFailure(env, ipHash);
          return json({ error: '驗證環境異常，請重試' }, 403);
        }
        if (body.webdriver === true) {
          await recordShieldFailure(env, ipHash);
          return json({ error: '偵測到自動化瀏覽器環境' }, 403);
        }

        const nonceStr = String(body.nonce ?? '0');
        if (Number(ch.bits || 0) > 0) {
          if (!nonceStr || nonceStr.length > 32) {
            await recordShieldFailure(env, ipHash);
            return json({ error: '驗證解答無效' }, 400);
          }
          let hashInput = `${ch.cid}:${nonceStr}`;
          if (Number(ch.memWords || 0) > 0) {
            const nonceInt = Number(nonceStr);
            if (!Number.isInteger(nonceInt) || nonceInt < 0) {
              await recordShieldFailure(env, ipHash);
              return json({ error: '記憶體工作量解答無效' }, 400);
            }
            const pad = buildShieldScratchpad(ch.cid, Number(ch.memWords));
            const memTag = mixShieldMemTag(pad, nonceInt, Number(ch.memRounds || 16));
            hashInput = `${ch.cid}:${nonceStr}:${memTag}`;
          }
          const powHash = await sha256Hex(hashInput);
          if (!hasLeadingZeroBits(powHash, ch.bits)) {
            await recordShieldFailure(env, ipHash);
            return json({ error: '工作量驗證未通過' }, 403);
          }
        }

        if (ch.interactive) {
          const kin = verifySliderKinematics(body, ch.targetPct);
          if (!kin.ok) {
            await recordShieldFailure(env, ipHash);
            return json({ error: kin.error }, 403);
          }
        }

        if (ch.requireVisual && ch.svgHash) {
          const ans = String(body.visualAnswer || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
          const expectedHash = (await sha256Hex(`svg:${ch.cid}:${ans}`)).slice(0, 32);
          if (!ans || !timingSafeEqualStr(expectedHash, ch.svgHash)) {
            await recordShieldFailure(env, ipHash);
            return json({ error: '圖形驗證碼不正確，請重新輸入' }, 403);
          }
        }

        // Verify optional WebCrypto ECDSA device key binding
        let boundDevPub = null;
        if (body.devicePub && body.deviceSig) {
          const okSig = await verifyDeviceEcdsaSig(
            body.devicePub,
            `verify:${ch.cid}:${nonceStr}`,
            String(body.deviceSig)
          );
          if (!okSig) {
            await recordShieldFailure(env, ipHash);
            return json({ error: '設備安全簽章驗證失敗，請重試' }, 403);
          }
          boundDevPub = { x: body.devicePub.x, y: body.devicePub.y };
        }

        if (env.BLOBS) {
          const cidKey = `shield_cid:${ch.cid}`;
          if (await env.BLOBS.get(cidKey)) return json({ error: '此驗證已使用，請重試' }, 409);
          await env.BLOBS.put(cidKey, '1', { expirationTtl: 180 });
        }

        await decayShieldFailure(env, ipHash);

        const now = Date.now();
        const ttlMs = ch.action === 'download' ? 600 * 1000 : ch.action === 'upload' ? 300 * 1000 : (ch.action === 'register' || ch.action === 'login' ? 120 * 1000 : 60 * 1000);
        const shieldToken = await signShieldPayload(env, 'wds', {
          jti: randomCode(12),
          action: ch.action,
          shareCode: ch.shareCode,
          ipHash,
          exp: now + ttlMs,
        });
        const trustToken = await signShieldPayload(env, 'wdt', {
          ipHash,
          uaHash,
          gpuHash: ch.gpuHash || '',
          devPub: boundDevPub,
          exp: now + SHIELD_TRUST_TTL_MS,
        });
        return json({ ok: true, shieldToken, trustToken });
      } catch {
        return json({ error: '安全驗證失敗' }, 400);
      }
    }

    if (method === 'GET' && path === '/api/payment-methods') {
      const [rows, config] = await Promise.all([
        env.DB.prepare(
          'SELECT id, name, description, image_url, link_url, link_label, sort_order FROM payment_methods WHERE enabled = 1 ORDER BY sort_order ASC, created_at ASC'
        ).all(),
        getPaymentPageConfig(env),
      ]);
      return json({ methods: rows.results || [], config });
    }

    const payAssetMatch = path.match(/^\/api\/payment-assets\/([A-Za-z0-9_]+)$/);
    if (method === 'GET' && payAssetMatch) {
      const pmId = payAssetMatch[1];
      const pm = await env.DB.prepare(
        'SELECT image_storage_backend, image_storage_key FROM payment_methods WHERE id = ? AND image_storage_key IS NOT NULL'
      ).bind(pmId).first();
      if (!pm) return new Response('Not Found', { status: 404 });
      let body = null;
      let contentType = 'image/png';
      if (pm.image_storage_backend === 'r2' && env.R2_BUCKET) {
        const obj = await env.R2_BUCKET.get(pm.image_storage_key);
        if (obj) {
          body = obj.body;
          contentType = obj.httpMetadata?.contentType || 'image/png';
        }
      } else if (env.BLOBS) {
        const res = await env.BLOBS.getWithMetadata(pm.image_storage_key, { type: 'arrayBuffer' });
        if (res && res.value) {
          body = res.value;
          contentType = res.metadata?.contentType || 'image/png';
        }
      }
      if (!body) return new Response('Not Found', { status: 404 });
      return new Response(body, {
        headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=3600' },
      });
    }


    // -------------------------------------------------------------------------
    // Admin Key / Cloudflare Access Verification (NO username/password!)
    // -------------------------------------------------------------------------
    if (method === 'GET' && path === '/api/admin/auth/status') {
      const adm = await authenticateAdmin(request, env);
      if (!adm) return json({ authenticated: false, keyConfigured: Boolean(env.ADMIN_ACCESS_KEY) });
      return json({ authenticated: true, method: adm.method, actor: adm.actor });
    }

    if (method === 'POST' && path === '/api/admin/auth/verify') {
      if (!env.ADMIN_ACCESS_KEY) {
        return json({ error: '尚未設定 ADMIN_ACCESS_KEY 密鑰' }, 503);
      }
      try {
        const body = await request.json();
        const key = String(body.accessKey || '').trim();
        if (!timingSafeEqualStr(key, env.ADMIN_ACCESS_KEY)) {
          await logModeration(env, 'system:auth', 'admin', 'verify', 'denied', '無效的管理員密鑰嘗試');
          return json({ error: '管理員密鑰無效' }, 401);
        }
        const adminToken = await issueAdminToken(env.ADMIN_ACCESS_KEY);
        await logModeration(env, 'admin:key', 'admin', 'verify', 'granted', '管理員密鑰驗證通過');
        return json({ ok: true, adminToken });
      } catch {
        return json({ error: '請求格式錯誤' }, 400);
      }
    }

    // -------------------------------------------------------------------------
    // Admin Panel APIs (Strictly requires Admin Key token or Cloudflare Access)
    // -------------------------------------------------------------------------
    if (path.startsWith('/api/admin/')) {
      const admin = await authenticateAdmin(request, env);
      if (!admin) return json({ error: '需要管理員密鑰驗證或 Cloudflare Access 授權' }, 403);

      if (method === 'GET' && path === '/api/admin/overview') {
        await ensureSupportTicketsTable(env);
        const inFlightCutoff = Date.now() - SCAN_STALE_MS;
        const [qPending, qQuar, rOpen, cPend, rRules, hCnt, fTotal, tOpen] = await env.DB.batch([
          env.DB.prepare(`SELECT COUNT(*) AS c FROM files WHERE deleted_at IS NULL AND moderation_status = 'pending_review' AND NOT ${inFlightScanSqlClause()}`).bind(inFlightCutoff),
          env.DB.prepare("SELECT COUNT(*) AS c FROM files WHERE deleted_at IS NULL AND moderation_status = 'quarantined'"),
          env.DB.prepare("SELECT COUNT(*) AS c FROM reports WHERE status IN ('open', 'reviewing')"),
          env.DB.prepare("SELECT COUNT(*) AS c FROM csam_incidents WHERE compliance_status = 'pending_report'"),
          env.DB.prepare('SELECT COUNT(*) AS c FROM moderation_rules WHERE enabled = 1'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM hash_blocklist'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM files WHERE deleted_at IS NULL'),
          env.DB.prepare("SELECT COUNT(*) AS c FROM support_tickets WHERE status IN ('open', 'in_progress')"),
        ]);
        const settings = await getModerationSettings(env);
        return json({
          storageBackend: env.R2_BUCKET ? 'r2' : 'kv',
          authMethod: admin.method,
          pendingReview: Number(qPending.results?.[0]?.c || 0),
          quarantined: Number(qQuar.results?.[0]?.c || 0),
          openReports: Number(rOpen.results?.[0]?.c || 0),
          pendingCsam: Number(cPend.results?.[0]?.c || 0),
          openTickets: Number(tOpen.results?.[0]?.c || 0),
          activeRules: Number(rRules.results?.[0]?.c || 0),
          blockedHashes: Number(hCnt.results?.[0]?.c || 0),
          totalFiles: Number(fTotal.results?.[0]?.c || 0),
          settings,
        });
      }

      if (method === 'GET' && path === '/api/admin/stats') {
        await ensureAdminCountersTable(env);
        const dayKey = dateKeyUTC8();
        const dayStart = Date.parse(dayKey + 'T00:00:00+08:00');
        const dayEnd = dayStart + 86400000;
        // R2 Standard storage: existing PAYG before 2027-01-01 keeps $0.015/GB-month until 2027-03-15 (Cloudflare docs).
        const R2_STORAGE_USD_PER_GB_MONTH = 0.015;
        const [
          usersTotal,
          usersToday,
          humanVerifyTotal,
          storageTotal,
          storageToday,
          downloadsTotal,
          downloadsToday,
          uploadsTotal,
          uploadsToday,
          shieldBlocked,
          humanVerifyFailed,
        ] = await env.DB.batch([
          env.DB.prepare('SELECT COUNT(*) AS c FROM users'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM users WHERE created_at >= ? AND created_at < ?').bind(dayStart, dayEnd),
          env.DB.prepare('SELECT COUNT(*) AS c FROM email_verifications'),
          env.DB.prepare('SELECT COALESCE(SUM(size_bytes), 0) AS c FROM files WHERE deleted_at IS NULL'),
          env.DB.prepare('SELECT COALESCE(SUM(size_bytes), 0) AS c FROM files WHERE created_at >= ? AND created_at < ?').bind(dayStart, dayEnd),
          env.DB.prepare('SELECT COALESCE(SUM(downloads_total), 0) AS c FROM files'),
          env.DB.prepare('SELECT COALESCE(SUM(downloads_count), 0) AS c FROM usage_daily WHERE date_key = ?').bind(dayKey),
          env.DB.prepare('SELECT COUNT(*) AS c FROM files'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM files WHERE created_at >= ? AND created_at < ?').bind(dayStart, dayEnd),
          env.DB.prepare("SELECT value AS c FROM admin_counters WHERE key = 'shield_blocked'"),
          env.DB.prepare("SELECT value AS c FROM admin_counters WHERE key = 'human_verify_failed'"),
        ]);
        const totalStoredBytes = Number(storageTotal.results?.[0]?.c || 0);
        const storedGb = totalStoredBytes / (1024 * 1024 * 1024);
        const r2StorageEstimateUsd = Number((storedGb * R2_STORAGE_USD_PER_GB_MONTH).toFixed(4));
        return json({
          dayKeyUTC8: dayKey,
          dayStart,
          dayEnd,
          totalUsers: Number(usersTotal.results?.[0]?.c || 0),
          todayUsers: Number(usersToday.results?.[0]?.c || 0),
          totalHumanVerifications: Number(humanVerifyTotal.results?.[0]?.c || 0),
          totalStoredBytes,
          todayAddedBytes: Number(storageToday.results?.[0]?.c || 0),
          r2MonthlyEstimateUsd: r2StorageEstimateUsd,
          r2Pricing: {
            currency: 'USD',
            storageUsdPerGbMonth: R2_STORAGE_USD_PER_GB_MONTH,
            basis: 'Cloudflare R2 Standard storage for existing PAYG (docs: $0.015/GB-month until 2027-03-15). Operations not included (Class A/B not recorded). Free tier 10 GB-month not subtracted.',
            includesOperations: false,
            storedGb: Number(storedGb.toFixed(6)),
          },
          totalDownloads: Number(downloadsTotal.results?.[0]?.c || 0),
          todayDownloads: Number(downloadsToday.results?.[0]?.c || 0),
          totalUploads: Number(uploadsTotal.results?.[0]?.c || 0),
          todayUploads: Number(uploadsToday.results?.[0]?.c || 0),
          totalShieldBlocked: Number(shieldBlocked.results?.[0]?.c || 0),
          totalHumanVerifyFailed: Number(humanVerifyFailed.results?.[0]?.c || 0),
          counting: {
            totalUsers: 'backfilled from users',
            todayUsers: 'backfilled from users.created_at (UTC+8 day)',
            totalHumanVerifications: 'backfilled from email_verifications',
            totalStoredBytes: 'backfilled from files.size_bytes where deleted_at IS NULL',
            todayAddedBytes: 'backfilled from files.created_at (UTC+8 day)',
            r2MonthlyEstimateUsd: 'derived from totalStoredBytes * $0.015/GB-month; ops not recorded',
            totalDownloads: 'backfilled from SUM(files.downloads_total)',
            todayDownloads: 'backfilled from SUM(usage_daily.downloads_count) for UTC+8 date_key',
            totalUploads: 'backfilled from COUNT(files) including soft-deleted',
            todayUploads: 'backfilled from COUNT(files) created in UTC+8 day',
            totalShieldBlocked: 'starts from deploy; incremented on shield failure / suspicious client block',
            totalHumanVerifyFailed: 'starts from deploy; incremented on Verify-human email reject',
          },
        });
      }

      if (method === 'GET' && path === '/api/admin/settings') {
        return json({ settings: await getModerationSettings(env) });
      }

      if (method === 'POST' && path === '/api/admin/settings') {
        const body = await request.json();
        const now = Date.now();
        const stmts = [];
        for (const k of Object.keys(DEFAULT_SETTINGS)) {
          if (body[k] !== undefined) {
            const val = Math.max(0, Math.min(100, Number(body[k]) || 0));
            stmts.push(
              env.DB.prepare('INSERT OR REPLACE INTO moderation_settings (key, value, updated_at) VALUES (?, ?, ?)')
                .bind(k, String(val), now)
            );
          }
        }
        if (stmts.length) await env.DB.batch(stmts);
        await logModeration(env, admin.actor, 'settings', 'auto_moderation', 'updated', JSON.stringify(body).slice(0, 200));
        return json({ ok: true, settings: await getModerationSettings(env, true) });
      }

      // Batch Re-Scan active approved files against current hash_blocklist & rules
      if (method === 'POST' && path === '/api/admin/rescan') {
        const settings = await getModerationSettings(env);
        const [filesRes, rulesRes, hashRes] = await env.DB.batch([
          env.DB.prepare("SELECT id, share_code, owner_id, filename, size_bytes, sha256, scan_summary, moderation_status FROM files WHERE deleted_at IS NULL AND moderation_status IN ('approved', 'pending_review') ORDER BY created_at DESC LIMIT 500"),
          env.DB.prepare('SELECT * FROM moderation_rules WHERE enabled = 1'),
          env.DB.prepare('SELECT sha256, category FROM hash_blocklist'),
        ]);
        const hashMap = new Map((hashRes.results || []).map((h) => [h.sha256, h.category]));
        const rules = rulesRes.results || [];
        let flaggedCount = 0;

        for (const f of filesRes.results || []) {
          if (f.sha256 && hashMap.has(f.sha256)) {
            const cat = hashMap.get(f.sha256);
            await env.DB.prepare(
              "UPDATE files SET moderation_status = 'quarantined', risk_score = 100, moderation_reason = '全庫重掃命中雜湊黑名單', risk_flags = ? WHERE id = ?"
            ).bind(JSON.stringify([cat]), f.id).run();
            flaggedCount++;
            continue;
          }
          const { nfkc, compact } = normalizeTextPair(f.filename);
          let score = 0;
          const flags = [];
          const reasons = [];
          for (const rule of rules) {
            const terms = String(rule.pattern || '').split(/[,，\n]+/).map((s) => s.trim()).filter(Boolean);
            const hit = rule.match_type === 'regex'
              ? (() => { try { return new RegExp(rule.pattern, 'i').test(f.filename); } catch { return false; } })()
              : terms.some((t) => { const p = normalizeTextPair(t); return (p.nfkc && nfkc.includes(p.nfkc)) || (p.compact.length >= 2 && compact.includes(p.compact)); });
            if (hit) {
              flags.push(rule.category);
              reasons.push(rule.name);
              score += rule.severity === 'critical' ? 90 : rule.severity === 'high' ? 60 : 30;
            }
          }
          if (score >= settings.auto_review_score) {
            const st = score >= settings.auto_quarantine_score || flags.includes('csam') ? 'quarantined' : 'pending_review';
            await env.DB.prepare(
              'UPDATE files SET moderation_status = ?, risk_score = ?, moderation_reason = ?, risk_flags = ? WHERE id = ?'
            ).bind(st, Math.min(100, score), `全庫重掃命中：${reasons.join('、')}`, JSON.stringify(flags), f.id).run();
            flaggedCount++;
          }
        }
        let malwareDispatched = 0;
        if (env.MALWARE_SCANNER_URL) {
          const toDispatch = (filesRes.results || []).filter((f) => {
            const sum = String(f.scan_summary || '');
            if (/ClamAV \+ YARA (深度|APK 關鍵檔)?掃描通過|純媒體檔（已略過|>3\.5 GB|已略過 ClamAV\/YARA/.test(sum)) return false;
            const check = shouldSkipMalwareScan({ filename: f.filename, mimeType: f.mime_type, sizeBytes: f.size_bytes, summary: sum });
            return !check.skip;
          });
          malwareDispatched = toDispatch.length;
          if (toDispatch.length) {
            const runBatch = async () => {
              for (const f of toDispatch) {
                if ((await getMalwareScanLockSec(env, f.id)) > 0) continue;
                const disp = await dispatchMalwareScan(env, url.origin, { id: f.id, ownerId: f.owner_id, shareCode: f.share_code, filename: f.filename, mimeType: f.mime_type, sha256: f.sha256, sizeBytes: f.size_bytes });
                if (disp.ok) {
                  await setMalwareScanLock(env, f.id, f.size_bytes);
                  const activeSum = appendScanNote(f.scan_summary, formatScanningStatusNote(f.size_bytes, Date.now(), true, f.filename));
                  await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(activeSum, f.id).run();
                } else {
                  const failSummary = appendScanNote(f.scan_summary, `ClamAV/YARA 派發失敗（${formatTimeUTC8()}，${disp.status || disp.reason || 'err'}，可手動補掃）`);
                  await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(failSummary, f.id).run();
                }
              }
            };
            if (ctx?.waitUntil) ctx.waitUntil(runBatch());
            else await runBatch();
          }
        }
        await logModeration(env, admin.actor, 'system', 'rescan', 'completed', `掃描 ${(filesRes.results || []).length} 檔，攔截 ${flaggedCount} 檔，ClamAV/YARA 補掃 ${malwareDispatched} 檔`);
        return json({ ok: true, scanned: (filesRes.results || []).length, flagged: flaggedCount, malware_dispatched: malwareDispatched });
      }

      if (method === 'GET' && path === '/api/admin/queue') {
        const statusFilter = url.searchParams.get('status') || 'attention';
        const inFlightCutoff = Date.now() - SCAN_STALE_MS;
        let sql = `SELECT f.id, f.share_code, f.filename, f.mime_type, f.size_bytes, f.tier, f.sha256, f.risk_score, f.scan_summary, f.moderation_status, f.moderation_reason, f.risk_flags, f.created_at, f.deleted_at, u.username AS owner_name
                   FROM files f LEFT JOIN users u ON f.owner_id = u.id`;
        const binds = [];
        if (statusFilter === 'rejected') {
          sql += " WHERE f.deleted_at IS NOT NULL AND f.moderation_status = 'rejected' ORDER BY f.deleted_at DESC LIMIT 80";
        } else {
          sql += ' WHERE f.deleted_at IS NULL';
          if (statusFilter === 'attention') {
            sql += ` AND f.moderation_status IN ('quarantined', 'pending_review') AND NOT ${inFlightScanSqlClause('f')}`;
            binds.push(inFlightCutoff);
          } else if (statusFilter === 'pending_review') {
            sql += ` AND f.moderation_status = 'pending_review' AND NOT ${inFlightScanSqlClause('f')}`;
            binds.push(inFlightCutoff);
          } else if (['approved', 'quarantined'].includes(statusFilter)) {
            sql += ` AND f.moderation_status = '${statusFilter}'`;
          }
          if (statusFilter === 'approved') {
            sql += ' ORDER BY f.created_at DESC LIMIT 80';
          } else {
            sql += " ORDER BY CASE f.moderation_status WHEN 'quarantined' THEN 1 WHEN 'pending_review' THEN 2 ELSE 3 END, f.risk_score DESC, f.created_at DESC LIMIT 80";
          }
        }
        const stmt = env.DB.prepare(sql);
        const rows = binds.length ? await stmt.bind(...binds).all() : await stmt.all();
        const files = (rows.results || []).map((r) => ({
          ...r,
          moderation_reason: r.moderation_reason || '',
          scan_summary: formatLegacyScanSummary(r.scan_summary),
        }));
        return json({ files });
      }

      const fileRescanMatch = path.match(/^\/api\/admin\/files\/([A-Za-z0-9_]+)\/rescan$/);
      if (method === 'POST' && fileRescanMatch) {
        const fileId = fileRescanMatch[1];
        const file = await env.DB.prepare('SELECT * FROM files WHERE id = ? AND deleted_at IS NULL').bind(fileId).first();
        if (!file) return json({ error: '找不到檔案或檔案已刪除' }, 404);
        if (file.sha256) {
          const blocked = await env.DB.prepare('SELECT category FROM hash_blocklist WHERE sha256 = ?').bind(file.sha256).first();
          if (blocked) {
            await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', risk_score = 100, moderation_reason = '手動補掃命中雜湊黑名單' WHERE id = ?").bind(file.id).run();
            await logModeration(env, admin.actor, 'file', file.id, 'manual_rescan_blocked', `命中黑名單 (${blocked.category})`);
            return json({ ok: true, blocked: true, dispatched: false, message: '命中雜湊黑名單，已自動隔離' });
          }
        }
        if (!env.MALWARE_SCANNER_URL) {
          return json({ error: '尚未設定 MALWARE_SCANNER_URL 掃描引擎' }, 503);
        }
        if (Number(file.size_bytes || 0) > MALWARE_MAX_SCAN_BYTES) {
          const skipSum = appendScanNote(file.scan_summary, '超大檔（>3.5 GB，已略過 ClamAV/YARA）');
          await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(skipSum, file.id).run();
          return json({ error: '此檔案超過 3.5 GB 掃描上限，無法送交 ClamAV 掃描' }, 400);
        }
        const inflightSec = await getMalwareScanLockSec(env, file.id);
        if (inflightSec > 0) {
          return json({ error: `此檔案已於 ${inflightSec} 秒前派發至 ClamAV + YARA 掃描中，請稍候勿重複補掃` }, 409);
        }
        const disp = await dispatchMalwareScan(env, url.origin, {
          id: file.id,
          ownerId: file.owner_id,
          shareCode: file.share_code,
          mimeType: file.mime_type,
          filename: file.filename,
          sha256: file.sha256,
          sizeBytes: file.size_bytes,
        });
        await logModeration(env, admin.actor, 'file', file.id, 'manual_rescan', disp.ok ? '已派發 ClamAV + YARA 掃描' : `派發失敗 (${disp.status || disp.reason})`);
        if (!disp.ok) {
          const failSum = appendScanNote(file.scan_summary, `ClamAV/YARA 派發失敗（${formatTimeUTC8()}，${disp.status || disp.reason || 'unknown'}，可重試）`);
          await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(failSum, file.id).run();
          return json({ error: `掃描器派發失敗 (${disp.status || disp.reason || 'unknown'})` }, 502);
        }
        await setMalwareScanLock(env, file.id, file.size_bytes);
        const activeSum = appendScanNote(file.scan_summary, formatScanningStatusNote(file.size_bytes, Date.now(), true, file.filename));
        await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(activeSum, file.id).run();
        return json({ ok: true, dispatched: true, message: `已於 ${formatTimeUTC8()} 派發至 ClamAV + YARA 掃描中，請稍候重新整理查看結果` });
      }

      const reviewMatch = path.match(/^\/api\/admin\/files\/([A-Za-z0-9_]+)\/review$/);
      if (method === 'POST' && reviewMatch) {
        const fileId = reviewMatch[1];
        const body = await request.json();
        const action = String(body.action || '');
        const reason = String(body.reason || '').trim().slice(0, 300);
        const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(fileId).first();
        if (!file) return json({ error: '找不到檔案' }, 404);

        const now = Date.now();
        if (action === 'approve') {
          await clearMalwareScanLock(env, fileId);
          const staleScanning = /正在派發|自動掃描中|手動補掃中|背景安全審核中/.test(String(file.scan_summary || ''))
            && !/深度掃描通過|關鍵檔掃描通過|掃描通過|自動隔離|可疑特徵|已略過/.test(String(file.scan_summary || ''));
          if (staleScanning) {
            const approvedSum = appendScanNote(file.scan_summary, `管理員已核准（${formatTimeUTC8()}）`);
            await env.DB.prepare("UPDATE files SET moderation_status = 'approved', moderation_reason = ?, scan_summary = ? WHERE id = ?")
              .bind(reason || '管理員審核通過', approvedSum, fileId).run();
          } else {
            await env.DB.prepare("UPDATE files SET moderation_status = 'approved', moderation_reason = ? WHERE id = ?")
              .bind(reason || '管理員審核通過', fileId).run();
          }
          await env.DB.prepare("UPDATE reports SET status = 'dismissed', resolution_note = ?, resolved_at = ? WHERE file_id = ? AND status IN ('open', 'reviewing')")
            .bind(reason || '審核通過放行', now, fileId).run();
          await createUserNotification(env, {
            ownerId: file.owner_id,
            fileId: file.id,
            shareCode: file.share_code,
            filename: file.filename,
            kind: 'review_approved',
            title: '文件審核通過',
            reason: reason || '已恢復正常存取',
          });
        } else if (action === 'quarantine') {
          await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', moderation_reason = ? WHERE id = ?")
            .bind(reason || '管理員手動隔離', fileId).run();
          await createUserNotification(env, {
            ownerId: file.owner_id,
            fileId: file.id,
            shareCode: file.share_code,
            filename: file.filename,
            kind: 'review_rejected',
            title: '文件審核不通過',
            reason: shortNotifyReason(file.risk_flags, reason || '安全隔離'),
          });
        } else if (action === 'reject' || action === 'reject_and_block_hash') {
          const isHardBlock = action === 'reject_and_block_hash';
          if (isHardBlock) {
            await deleteBlob(env, file.storage_backend, file.storage_key);
          }
          await env.DB.prepare("UPDATE files SET moderation_status = 'rejected', moderation_reason = ?, deleted_at = ? WHERE id = ?")
            .bind(reason || (isHardBlock ? '管理員下架並封鎖雜湊' : '管理員下架（7 天內可還原）'), now, fileId).run();
          await env.DB.prepare("UPDATE reports SET status = 'resolved', resolution_note = ?, resolved_at = ? WHERE file_id = ? AND status IN ('open', 'reviewing')")
            .bind(reason || '已下架移除檔案', now, fileId).run();
          if (isHardBlock && file.sha256) {
            const cat = (file.risk_flags || '').includes('csam') ? 'csam' : 'illegal';
            await env.DB.prepare('INSERT OR REPLACE INTO hash_blocklist (sha256, category, source, note, added_by, created_at) VALUES (?, ?, ?, ?, ?, ?)')
              .bind(file.sha256, cat, 'auto_quarantine', reason || file.filename, admin.actor, now).run();
          }
          await createUserNotification(env, {
            ownerId: file.owner_id,
            fileId: file.id,
            shareCode: file.share_code,
            filename: file.filename,
            kind: 'review_rejected',
            title: '文件審核不通過',
            reason: shortNotifyReason(file.risk_flags, reason || '違規已下架'),
          });
        } else if (action === 'restore') {
          let exists = false;
          if (file.storage_backend === 'r2' && env.R2_BUCKET) {
            exists = Boolean(await env.R2_BUCKET.head(file.storage_key));
          } else if (env.BLOBS) {
            exists = Boolean(await env.BLOBS.get(file.storage_key, { type: 'arrayBuffer' }));
          }
          if (!exists) {
            return json({ error: '此檔案的儲存實體已被永久清除，無法還原' }, 410);
          }
          await env.DB.prepare("UPDATE files SET deleted_at = NULL, moderation_status = 'approved', moderation_reason = ? WHERE id = ?")
            .bind(reason || '管理員撤銷下架並還原', fileId).run();
          await createUserNotification(env, {
            ownerId: file.owner_id,
            fileId: file.id,
            shareCode: file.share_code,
            filename: file.filename,
            kind: 'review_approved',
            title: '文件已恢復上架',
            reason: reason || '管理員已撤銷下架，檔案恢復正常存取',
          });
        } else {
          return json({ error: '無效的審核動作' }, 400);
        }

        await logModeration(env, admin.actor, 'file', fileId, action, reason || file.filename);
        return json({ ok: true });
      }

      const previewMatch = path.match(/^\/api\/admin\/files\/([A-Za-z0-9_]+)\/preview$/);
      if (method === 'GET' && previewMatch) {
        const fileId = previewMatch[1];
        const file = await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(fileId).first();
        if (!file || file.deleted_at) return json({ error: '檔案不存在或已刪除' }, 404);
        const blob = await getBlob(env, file.storage_backend, file.storage_key);
        if (!blob) return json({ error: '檔案內容遺失' }, 404);
        const isDownload = url.searchParams.get('download') === '1';
        const disp = isDownload ? 'attachment' : 'inline';
        return new Response(blob, {
          status: 200,
          headers: {
            'Content-Type': file.mime_type || 'application/octet-stream',
            'Content-Disposition': `${disp}; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
            'Content-Length': String(file.size_bytes),
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'private, no-store',
          },
        });
      }

      if (method === 'GET' && path === '/api/admin/reports') {
        const rows = await env.DB.prepare(
          `SELECT r.*,
                  f.filename, f.mime_type, f.size_bytes, f.tier, f.sha256, f.risk_score,
                  f.moderation_status, f.moderation_reason, f.deleted_at AS file_deleted_at,
                  f.downloads_total, u.username AS owner_name,
                  (SELECT COUNT(*) FROM reports r2 WHERE r2.file_id = r.file_id) AS file_report_count
           FROM reports r
           LEFT JOIN files f ON r.file_id = f.id
           LEFT JOIN users u ON f.owner_id = u.id
           ORDER BY CASE r.status WHEN 'open' THEN 1 WHEN 'reviewing' THEN 2 ELSE 3 END,
                    CASE r.priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 ELSE 3 END,
                    r.created_at DESC LIMIT 120`
        ).all();
        const reports = (rows.results || []).map((r) => ({
          ...r,
          moderation_reason: r.moderation_reason || '',
          resolution_note: r.resolution_note || '',
        }));
        return json({ reports });
      }

      const rptResolveMatch = path.match(/^\/api\/admin\/reports\/([A-Za-z0-9_]+)\/resolve$/);
      if (method === 'POST' && rptResolveMatch) {
        const rptId = rptResolveMatch[1];
        const body = await request.json().catch(() => ({}));
        const disposition = String(body.disposition || '').trim();
        const note = String(body.resolution_note || '').trim().slice(0, 300);
        const now = Date.now();

        const rpt = await env.DB.prepare('SELECT * FROM reports WHERE id = ?').bind(rptId).first();
        if (!rpt) return json({ error: '找不到舉報紀錄' }, 404);
        const file = rpt.file_id ? await env.DB.prepare('SELECT * FROM files WHERE id = ?').bind(rpt.file_id).first() : null;

        if (disposition === 'approve_dismiss') {
          if (file && !file.deleted_at) {
            await env.DB.prepare("UPDATE files SET moderation_status = 'approved', moderation_reason = ? WHERE id = ?")
              .bind(note || '管理員核准放行', file.id).run();
            await createUserNotification(env, {
              ownerId: file.owner_id, fileId: file.id, shareCode: file.share_code, filename: file.filename,
              kind: 'review_approved', title: '文件審核通過', reason: note || '舉報查無違規，已恢復存取',
            });
          }
          await env.DB.prepare("UPDATE reports SET status = 'dismissed', resolution_note = ?, resolved_at = ? WHERE id = ? OR (file_id IS NOT NULL AND file_id = ? AND status IN ('open', 'reviewing'))")
            .bind(note || '核准放行並駁回舉報', now, rptId, rpt.file_id || '__none__').run();
          await logModeration(env, admin.actor, 'report', rpt.ticket_no, 'approve_dismiss', note || (file?.filename || rpt.share_code));
          return json({ ok: true });
        }

        if (disposition === 'hold_reviewing') {
          if (file && !file.deleted_at) {
            await env.DB.prepare("UPDATE files SET moderation_status = 'pending_review', moderation_reason = ? WHERE id = ?")
              .bind(note || '舉報調查中，暫停公開存取', file.id).run();
            await createUserNotification(env, {
              ownerId: file.owner_id, fileId: file.id, shareCode: file.share_code, filename: file.filename,
              kind: 'review_pending', title: '文件審核中', reason: note || '收到舉報，正進行人工複審',
            });
          }
          await env.DB.prepare("UPDATE reports SET status = 'reviewing', resolution_note = ?, resolved_at = NULL WHERE id = ?")
            .bind(note || '調查中', rptId).run();
          await logModeration(env, admin.actor, 'report', rpt.ticket_no, 'hold_reviewing', note || (file?.filename || rpt.share_code));
          return json({ ok: true });
        }

        if (disposition === 'quarantine_resolve') {
          if (file && !file.deleted_at) {
            await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', moderation_reason = ? WHERE id = ?")
              .bind(note || `舉報核實隔離 (${rpt.category})`, file.id).run();
            if (rpt.category === 'csam') {
              const exInc = await env.DB.prepare('SELECT id FROM csam_incidents WHERE file_id = ? LIMIT 1').bind(file.id).first();
              if (!exInc) {
                await createCsamIncident(env, { fileId: file.id, shareCode: file.share_code, filename: file.filename, sha256: file.sha256, uploaderId: file.owner_id, triggerSource: 'admin_flag', actionTaken: 'auto_quarantined' });
              }
            }
            await createUserNotification(env, {
              ownerId: file.owner_id, fileId: file.id, shareCode: file.share_code, filename: file.filename,
              kind: 'review_rejected', title: '文件審核不通過', reason: shortNotifyReason([rpt.category], note || '內容違規'),
            });
          }
          await env.DB.prepare("UPDATE reports SET status = 'resolved', resolution_note = ?, resolved_at = ? WHERE id = ? OR (file_id IS NOT NULL AND file_id = ? AND status IN ('open', 'reviewing'))")
            .bind(note || '已隔離檔案保留證據', now, rptId, rpt.file_id || '__none__').run();
          await logModeration(env, admin.actor, 'report', rpt.ticket_no, 'quarantine_resolve', note || (file?.filename || rpt.share_code));
          return json({ ok: true });
        }

        if (disposition === 'delete_resolve' || disposition === 'delete_block_hash') {
          if (file && !file.deleted_at) {
            await deleteBlob(env, file.storage_backend, file.storage_key);
            await env.DB.prepare("UPDATE files SET moderation_status = 'rejected', moderation_reason = ?, deleted_at = ? WHERE id = ?")
              .bind(note || `舉報核實下架 (${rpt.category})`, now, file.id).run();
            await createUserNotification(env, {
              ownerId: file.owner_id, fileId: file.id, shareCode: file.share_code, filename: file.filename,
              kind: 'review_rejected', title: '文件審核不通過', reason: shortNotifyReason([rpt.category], note || '違規已下架'),
            });
          }
          if (disposition === 'delete_block_hash' && file?.sha256) {
            const cat = ['csam', 'political', 'malware'].includes(rpt.category) ? rpt.category : 'illegal';
            await env.DB.prepare('INSERT OR REPLACE INTO hash_blocklist (sha256, category, source, note, added_by, created_at) VALUES (?, ?, ?, ?, ?, ?)')
              .bind(file.sha256, cat, 'report_disposition', note || `${rpt.ticket_no} ${file.filename}`, admin.actor, now).run();
          }
          await env.DB.prepare("UPDATE reports SET status = 'resolved', resolution_note = ?, resolved_at = ? WHERE id = ? OR (file_id IS NOT NULL AND file_id = ? AND status IN ('open', 'reviewing'))")
            .bind(note || (disposition === 'delete_block_hash' ? '已下架並永久封鎖雜湊' : '已下架刪除檔案'), now, rptId, rpt.file_id || '__none__').run();
          await logModeration(env, admin.actor, 'report', rpt.ticket_no, disposition, note || (file?.filename || rpt.share_code));
          return json({ ok: true });
        }

        const status = ['reviewing', 'resolved', 'dismissed'].includes(body.status) ? body.status : 'resolved';
        await env.DB.prepare('UPDATE reports SET status = ?, resolution_note = ?, resolved_at = ? WHERE id = ?')
          .bind(status, note, status === 'reviewing' ? null : now, rptId).run();
        await logModeration(env, admin.actor, 'report', rpt.ticket_no, status, note);
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/admin/csam') {
        const [inc, bl, susp] = await env.DB.batch([
          env.DB.prepare('SELECT * FROM csam_incidents ORDER BY created_at DESC LIMIT 60'),
          env.DB.prepare('SELECT * FROM hash_blocklist ORDER BY created_at DESC LIMIT 100'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM users WHERE suspended = 1'),
        ]);
        const settings = await getModerationSettings(env);
        const engines = [
          { id: 'sha256_blocklist', name: 'SHA-256 雜湊黑名單硬攔截', active: true, detail: '入庫前即時阻斷 (HTTP 451)' },
          { id: 'gemini_decision_2', name: 'Gemini Decision 2 安全審核', active: Boolean(env.WUSPER_AI_TOKEN && (settings.ai_vision_csam_enabled || settings.ai_text_guard_enabled)), detail: env.WUSPER_AI_TOKEN ? '文字、圖片、影片、音訊與 PDF（Decisions API + Files API）' : '設定 WUSPER_AI_TOKEN 即啟用' },
          { id: 'cf_edge_csam', name: 'Cloudflare 邊緣 CSAM 掃描', active: true, detail: '已於 wusper.com 網域層級啟用' },
          { id: 'photodna', name: 'Microsoft PhotoDNA API', active: Boolean(env.PHOTODNA_SUBSCRIPTION_KEY && env.PHOTODNA_ENDPOINT), detail: '設定 PHOTODNA_SUBSCRIPTION_KEY 與 ENDPOINT 即自動啟用' },
          { id: 'sightengine', name: 'Sightengine 影像風控 API', active: Boolean(env.SIGHTENGINE_USER && env.SIGHTENGINE_SECRET), detail: '設定 SIGHTENGINE_USER 與 SECRET 即自動啟用' },
          { id: 'openai_omni', name: 'OpenAI Omni-Moderation', active: Boolean(env.OPENAI_API_KEY), detail: '設定 OPENAI_API_KEY 即自動啟用 sexual/minors 偵測' },
          { id: 'csam_webhook', name: 'CSAM Webhook 安全簽章', active: Boolean(env.CSAM_WEBHOOK_SECRET), detail: '/api/webhooks/csam 密鑰保護' },
          { id: 'clamav_yara', name: 'ClamAV + YARA 獨立惡意程式掃描', active: Boolean(env.MALWARE_SCANNER_URL && env.MALWARE_SCANNER_SECRET), detail: env.MALWARE_SCANNER_URL ? `已串接 ${env.MALWARE_SCANNER_URL}（上傳自動掃描 + 後台手動補掃）` : '設定 MALWARE_SCANNER_URL 與 SECRET 即啟用' },
        ];
        return json({
          incidents: inc.results || [],
          blocklist: bl.results || [],
          suspendedUsers: Number(susp.results?.[0]?.c || 0),
          settings,
          engines,
        });
      }

      const incMatch = path.match(/^\/api\/admin\/csam\/incidents\/([A-Za-z0-9_]+)$/);
      if (method === 'POST' && incMatch) {
        const incId = incMatch[1];
        const body = await request.json();
        const st = ['pending_report', 'reported_ncmec', 'escalated', 'archived'].includes(body.compliance_status) ? body.compliance_status : 'reported_ncmec';
        const extRef = String(body.external_ref || '').trim().slice(0, 120);
        await env.DB.prepare('UPDATE csam_incidents SET compliance_status = ?, external_ref = ?, updated_at = ? WHERE id = ?')
          .bind(st, extRef, Date.now(), incId).run();
        await logModeration(env, admin.actor, 'csam_incident', incId, st, extRef);
        return json({ ok: true });
      }

      if (method === 'POST' && path === '/api/admin/csam/blocklist') {
        const body = await request.json();
        const sha = String(body.sha256 || '').trim().toLowerCase();
        const category = ['csam', 'political', 'malware', 'illegal'].includes(body.category) ? body.category : 'csam';
        const note = String(body.note || '').trim().slice(0, 200);
        if (!/^[a-f0-9]{64}$/.test(sha)) return json({ error: '請輸入有效的 64 位 SHA-256 雜湊值' }, 400);
        const now = Date.now();
        await env.DB.prepare('INSERT OR REPLACE INTO hash_blocklist (sha256, category, source, note, added_by, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .bind(sha, category, 'manual', note, admin.actor, now).run();
        await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', risk_score = 100, moderation_reason = '命中管理員雜湊黑名單' WHERE sha256 = ? AND deleted_at IS NULL")
          .bind(sha).run();
        await logModeration(env, admin.actor, 'hash', sha, 'blocklist_add', `${category} ${note}`);
        return json({ ok: true });
      }

      const blDelMatch = path.match(/^\/api\/admin\/csam\/blocklist\/([a-f0-9]{64})$/);
      if (method === 'DELETE' && blDelMatch) {
        await env.DB.prepare('DELETE FROM hash_blocklist WHERE sha256 = ?').bind(blDelMatch[1]).run();
        await logModeration(env, admin.actor, 'hash', blDelMatch[1], 'blocklist_remove', '');
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/admin/rules') {
        const rows = await env.DB.prepare('SELECT * FROM moderation_rules ORDER BY created_at DESC').all();
        return json({ rules: rows.results || [] });
      }

      if (method === 'POST' && path === '/api/admin/rules') {
        const body = await request.json();
        const name = String(body.name || '').trim().slice(0, 80);
        const pattern = String(body.pattern || '').trim().slice(0, 500);
        const category = ['political', 'csam', 'illegal'].includes(body.category) ? body.category : 'political';
        const matchType = body.match_type === 'regex' ? 'regex' : 'keyword';
        const severity = ['critical', 'high', 'medium'].includes(body.severity) ? body.severity : 'high';
        const autoAction = ['quarantine', 'pending_review', 'flag'].includes(body.auto_action) ? body.auto_action : 'pending_review';
        if (!name || !pattern) return json({ error: '規則名稱與比對詞不可為空' }, 400);
        const id = 'rule_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
        await env.DB.prepare('INSERT INTO moderation_rules (id, name, category, pattern, match_type, severity, auto_action, enabled, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)')
          .bind(id, name, category, pattern, matchType, severity, autoAction, Date.now()).run();
        await logModeration(env, admin.actor, 'rule', id, 'rule_created', name);
        return json({ ok: true, id });
      }

      const ruleMatch = path.match(/^\/api\/admin\/rules\/([A-Za-z0-9_]+)$/);
      if (method === 'PATCH' && ruleMatch) {
        const body = await request.json();
        const enabled = body.enabled ? 1 : 0;
        await env.DB.prepare('UPDATE moderation_rules SET enabled = ? WHERE id = ?').bind(enabled, ruleMatch[1]).run();
        await logModeration(env, admin.actor, 'rule', ruleMatch[1], enabled ? 'rule_enabled' : 'rule_disabled', '');
        return json({ ok: true });
      }
      if (method === 'DELETE' && ruleMatch) {
        await env.DB.prepare('DELETE FROM moderation_rules WHERE id = ?').bind(ruleMatch[1]).run();
        await logModeration(env, admin.actor, 'rule', ruleMatch[1], 'rule_deleted', '');
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/admin/logs') {
        const rows = await env.DB.prepare('SELECT * FROM moderation_logs ORDER BY created_at DESC LIMIT 100').all();
        return json({ logs: rows.results || [] });
      }

      
      
      if (method === 'GET' && path === '/api/admin/events/summary') {
        await expireStalePendingOrders(env);
        await ensureSupportTicketsTable(env);
        const inFlightCutoff = Date.now() - SCAN_STALE_MS;
        const [ordRes, rptRes, fileRes, csamRes, ticketRes] = await env.DB.batch([
          env.DB.prepare(
            `SELECT o.id, o.order_no, o.item_type, o.item_name, o.amount_cny, o.status, o.created_at, u.username AS owner_name
             FROM orders o LEFT JOIN users u ON o.owner_id = u.id
             WHERE o.status = 'pending' ORDER BY o.created_at DESC LIMIT 20`
          ),
          env.DB.prepare(
            `SELECT id, ticket_no, category, priority, share_code, created_at
             FROM reports WHERE status IN ('open', 'reviewing') ORDER BY created_at DESC LIMIT 20`
          ),
          env.DB.prepare(
            `SELECT id, share_code, filename, moderation_status, risk_score, created_at
             FROM files WHERE deleted_at IS NULL AND moderation_status IN ('quarantined', 'pending_review')
             AND NOT ${inFlightScanSqlClause()}
             ORDER BY created_at DESC LIMIT 20`
          ).bind(inFlightCutoff),
          env.DB.prepare(
            `SELECT id, incident_no, filename, trigger_source, created_at
             FROM csam_incidents WHERE compliance_status = 'pending_report'
             ORDER BY created_at DESC LIMIT 10`
          ),
          env.DB.prepare(
            `SELECT id, ticket_no, username, category, category_label, description, status, created_at
             FROM support_tickets WHERE status IN ('open', 'in_progress') ORDER BY created_at DESC LIMIT 20`
          ),
        ]);
        return json({
          serverTime: Date.now(),
          pendingOrders: ordRes.results || [],
          openReports: rptRes.results || [],
          reviewFiles: fileRes.results || [],
          pendingCsam: csamRes.results || [],
          openTickets: ticketRes.results || [],
        });
      }

      if (method === 'GET' && path === '/api/admin/tickets') {
        await ensureSupportTicketsTable(env);
        const statusFilter = String(url.searchParams.get('status') || 'open').trim();
        const q = String(url.searchParams.get('q') || '').trim();
        const limit = Math.min(200, Math.max(10, Number(url.searchParams.get('limit') || 100)));

        let sql = 'SELECT * FROM support_tickets WHERE 1=1';
        const binds = [];
        if (statusFilter === 'active') {
          sql += " AND status IN ('open', 'in_progress')";
        } else if (['open', 'in_progress', 'replied', 'resolved', 'closed'].includes(statusFilter)) {
          sql += ' AND status = ?';
          binds.push(statusFilter);
        }
        if (q) {
          sql += " AND (ticket_no LIKE ? OR username LIKE ? OR description LIKE ? OR COALESCE(ref_code, '') LIKE ? OR category_label LIKE ?)";
          const like = `%${q}%`;
          binds.push(like, like, like, like, like);
        }
        sql += ' ORDER BY created_at DESC LIMIT ?';
        binds.push(limit);

        const [rowsRes, cntRes] = await env.DB.batch([
          env.DB.prepare(sql).bind(...binds),
          env.DB.prepare('SELECT status, COUNT(*) AS c FROM support_tickets GROUP BY status'),
        ]);
        const counts = { open: 0, in_progress: 0, replied: 0, resolved: 0, closed: 0, total: 0 };
        for (const r of cntRes.results || []) {
          const c = Number(r.c || 0);
          if (r.status in counts) counts[r.status] = c;
          counts.total += c;
        }
        return json({ tickets: rowsRes.results || [], counts });
      }

      const admTicketMatch = path.match(/^\/api\/admin\/tickets\/([A-Za-z0-9_-]+)\/reply$/);
      if (method === 'POST' && admTicketMatch) {
        await ensureSupportTicketsTable(env);
        const ref = admTicketMatch[1];
        const body = await request.json().catch(() => ({}));
        const replyText = String(body.reply || '').trim().slice(0, 3000);
        const noteText = String(body.note || '').trim().slice(0, 400);
        const reqStatus = String(body.status || '').trim();
        const validStatuses = ['open', 'in_progress', 'replied', 'resolved', 'closed'];
        const ticket = await env.DB.prepare('SELECT * FROM support_tickets WHERE id = ? OR ticket_no = ?').bind(ref, ref).first();
        if (!ticket) return json({ error: '找不到工單' }, 404);

        const nextStatus = validStatuses.includes(reqStatus) ? reqStatus : (replyText ? 'replied' : ticket.status);
        const now = Date.now();
        const finalReply = replyText || ticket.admin_reply || null;
        const finalNote = body.note !== undefined ? (noteText || null) : (ticket.admin_note || null);
        const repliedAt = replyText ? now : (ticket.replied_at || null);
        const repliedBy = replyText ? admin.actor : (ticket.replied_by || null);

        await env.DB.prepare(
          'UPDATE support_tickets SET status = ?, admin_reply = ?, admin_note = ?, replied_by = ?, replied_at = ?, updated_at = ? WHERE id = ?'
        ).bind(nextStatus, finalReply, finalNote, repliedBy, repliedAt, now, ticket.id).run();

        await logModeration(env, admin.actor, 'ticket', ticket.ticket_no, `ticket_${nextStatus}`, (replyText || noteText || nextStatus).slice(0, 200));

        if (replyText) {
          await createUserNotification(env, {
            ownerId: ticket.owner_id,
            fileId: null,
            shareCode: ticket.ref_code || null,
            filename: `${ticket.ticket_no} · ${ticket.category_label}`,
            kind: 'review_approved',
            title: `支援工單回覆（${ticket.ticket_no}）`,
            reason: replyText.slice(0, 220),
          });
        }
        const updated = await env.DB.prepare('SELECT * FROM support_tickets WHERE id = ?').bind(ticket.id).first();
        return json({ ok: true, ticket: updated });
      }

      if (method === 'GET' && path === '/api/admin/orders') {
        await expireStalePendingOrders(env);
        const statusFilter = url.searchParams.get('status') || 'all';
        const typeFilter = url.searchParams.get('type') || 'all';
        const q = String(url.searchParams.get('q') || '').trim();
        const limit = Math.min(200, Math.max(10, Number(url.searchParams.get('limit') || 100)));

        let sql = `SELECT o.*, u.username AS owner_name, f.filename AS file_name, f.share_code AS file_share_code
                   FROM orders o
                   LEFT JOIN users u ON o.owner_id = u.id
                   LEFT JOIN files f ON o.file_id = f.id
                   WHERE 1=1`;
        const binds = [];
        if (['pending', 'paid', 'cancelled'].includes(statusFilter)) {
          sql += ' AND o.status = ?';
          binds.push(statusFilter);
        }
        if (['package', 'prepaid', 'overage', 'retain'].includes(typeFilter)) {
          sql += ' AND o.item_type = ?';
          binds.push(typeFilter);
        }
        if (q) {
          sql += ' AND (o.order_no LIKE ? OR o.item_name LIKE ? OR u.username LIKE ?)';
          const like = `%${q}%`;
          binds.push(like, like, like);
        }
        sql += " ORDER BY CASE o.status WHEN 'pending' THEN 1 WHEN 'paid' THEN 2 ELSE 3 END, o.created_at DESC LIMIT ?";
        binds.push(limit);

        const [rowsRes, statsRes] = await env.DB.batch([
          env.DB.prepare(sql).bind(...binds),
          env.DB.prepare("SELECT status, COUNT(*) AS cnt, COALESCE(SUM(amount_cny), 0) AS total FROM orders GROUP BY status"),
        ]);
        const counts = { pending: 0, paid: 0, cancelled: 0, paidTotalCny: 0 };
        for (const r of statsRes.results || []) {
          if (r.status === 'pending') counts.pending = Number(r.cnt || 0);
          else if (r.status === 'paid') { counts.paid = Number(r.cnt || 0); counts.paidTotalCny = Number(r.total || 0); }
          else if (r.status === 'cancelled') counts.cancelled = Number(r.cnt || 0);
        }
        const orders = (rowsRes.results || []).map((o) => ({
          ...o,
          expires_at: o.status === 'pending' ? Number(o.created_at) + ORDER_PENDING_TTL_MS : null,
        }));
        return json({ orders, counts });
      }

      if (method === 'POST' && path === '/api/admin/orders/auto-confirm') {
        await expireStalePendingOrders(env);
        const body = await request.json().catch(() => ({}));
        const notifText = String(body.notificationText || '').slice(0, 300);
        const keyword = String(body.matchedKeyword || '').slice(0, 60);

        const pendingRes = await env.DB.prepare("SELECT * FROM orders WHERE status = 'pending' ORDER BY created_at DESC").all();
        const pending = pendingRes.results || [];
        if (pending.length === 0) {
          return json({ ok: true, matched: false, reason: 'no_pending_orders', pendingCount: 0 });
        }
        if (pending.length > 1) {
          await logModeration(env, admin.actor, 'order', 'auto_confirm', 'skipped_multiple', `檢測到微信收款(${keyword})，但同時有 ${pending.length} 筆待支付訂單`);
          void pushAdminFcm(env, { type: 'auto_confirm', title: '需手動確認收款', body: '偵測到微信收款，但同時有 ' + pending.length + ' 筆待支付訂單', data: { pendingCount: String(pending.length) } });
          return json({ ok: true, matched: false, reason: 'multiple_pending_orders', pendingCount: pending.length });
        }

        const target = pending[0];
        const paidAt = await fulfillOrderByAdmin(env, target, admin.actor, 'auto_wechat', `微信通知自動確認 [${keyword}] ${notifText}`.slice(0, 300));
        void pushAdminFcm(env, { type: 'auto_confirm', title: '已自動完成訂單', body: '訂單 ' + String(target.order_no || '') + ' 已依微信收款自動確認', data: { orderNo: String(target.order_no || '') } });
        return json({ ok: true, matched: true, order: { ...target, status: 'paid', paid_at: paidAt } });
      }

      const admOrderActMatch = path.match(/^\/api\/admin\/orders\/([A-Za-z0-9_-]+)\/action$/);
      if (method === 'POST' && admOrderActMatch) {
        await expireStalePendingOrders(env);
        const orderRef = admOrderActMatch[1];
        const body = await request.json().catch(() => ({}));
        const action = String(body.action || '');
        const note = String(body.note || '').trim().slice(0, 200);
        const order = await env.DB.prepare('SELECT * FROM orders WHERE order_no = ? OR id = ?').bind(orderRef, orderRef).first();
        if (!order) return json({ error: '找不到訂單' }, 404);

        if (action === 'complete' || action === 'mark_paid') {
          if (order.status === 'paid') return json({ ok: true, order });
          const paidAt = await fulfillOrderByAdmin(env, order, admin.actor, 'manual', note);
          return json({ ok: true, order: { ...order, status: 'paid', paid_at: paidAt } });
        } else if (action === 'cancel') {
          await env.DB.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").bind(order.id).run();
          await logModeration(env, admin.actor, 'order', order.order_no, 'cancelled', note || '管理員手動取消');
          return json({ ok: true, order: { ...order, status: 'cancelled' } });
        } else if (action === 'reopen') {
          const now = Date.now();
          await env.DB.prepare("UPDATE orders SET status = 'pending', paid_at = NULL, created_at = ? WHERE id = ?").bind(now, order.id).run();
          await logModeration(env, admin.actor, 'order', order.order_no, 'reopened', note || '重新開啟待支付');
          return json({ ok: true, order: { ...order, status: 'pending', paid_at: null, created_at: now } });
        } else if (action === 'delete') {
          await env.DB.prepare('DELETE FROM orders WHERE id = ?').bind(order.id).run();
          await logModeration(env, admin.actor, 'order', order.order_no, 'deleted', note || order.item_name);
          return json({ ok: true, deleted: true });
        }
        return json({ error: '無效的操作' }, 400);
      }

      if (method === 'GET' && path === '/api/admin/payment-methods') {
        const [rows, config] = await Promise.all([
          env.DB.prepare('SELECT * FROM payment_methods ORDER BY sort_order ASC, created_at ASC').all(),
          getPaymentPageConfig(env),
        ]);
        return json({ methods: rows.results || [], config });
      }

      if (method === 'POST' && path === '/api/admin/payment-config') {
        const body = await request.json();
        const now = Date.now();
        const headerTip = String(body.header_tip ?? DEFAULT_PAYMENT_CONFIG.header_tip).trim().slice(0, 200);
        const footerNote = String(body.footer_note ?? DEFAULT_PAYMENT_CONFIG.footer_note).trim().slice(0, 200);
        await env.DB.batch([
          env.DB.prepare('INSERT OR REPLACE INTO payment_page_config (key, value, updated_at) VALUES (?, ?, ?)').bind('header_tip', headerTip, now),
          env.DB.prepare('INSERT OR REPLACE INTO payment_page_config (key, value, updated_at) VALUES (?, ?, ?)').bind('footer_note', footerNote, now),
        ]);
        await logModeration(env, admin.actor, 'payment_config', 'page', 'updated', headerTip.slice(0, 80));
        _payConfigCache = { header_tip: headerTip, footer_note: footerNote };
        _payConfigCacheAt = now;
        return json({ ok: true, config: { header_tip: headerTip, footer_note: footerNote } });
      }

      if (method === 'POST' && path === '/api/admin/payment-methods') {
        try {
          const inp = await parsePaymentMethodInput(request);
          if (!inp.name) return json({ error: '請輸入付款方式名稱' }, 400);
          const id = 'pm_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
          const now = Date.now();
          let imageUrl = sanitizeHttpUrl(inp.image_url);
          let imgBackend = null;
          let imgKey = null;

          if (inp.image_file) {
            if (inp.image_file.size > 5 * 1024 * 1024) return json({ error: '圖片大小不可超過 5 MB' }, 413);
            const mime = inp.image_file.type || 'image/png';
            if (!mime.startsWith('image/')) return json({ error: '僅支援上傳圖片檔案' }, 400);
            const buf = await inp.image_file.arrayBuffer();
            imgKey = `payment_assets/${id}`;
            imgBackend = await putBlob(env, imgKey, buf, mime);
            imageUrl = `/api/payment-assets/${id}?v=${now}`;
          }

          const linkUrl = sanitizeHttpUrl(inp.link_url);
          if (inp.link_url && !linkUrl) return json({ error: '付款連結需為有效的 http:// 或 https:// 網址' }, 400);
          if (inp.image_url && !inp.image_file && !imageUrl) return json({ error: '圖片網址需為有效的 http:// 或 https:// 網址' }, 400);

          await env.DB.prepare(
            `INSERT INTO payment_methods (id, name, description, image_url, image_storage_backend, image_storage_key, link_url, link_label, sort_order, enabled, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(id, inp.name, inp.description, imageUrl || null, imgBackend, imgKey, linkUrl || null, inp.link_label || '前往付款', inp.sort_order, inp.enabled, now, now).run();
          await logModeration(env, admin.actor, 'payment_method', id, 'created', inp.name);
          return json({ ok: true, id });
        } catch (e) {
          return json({ error: '新增付款方式失敗：' + (e?.message || '未知錯誤') }, 400);
        }
      }

      const pmMatch = path.match(/^\/api\/admin\/payment-methods\/([A-Za-z0-9_]+)$/);
      if (method === 'PUT' && pmMatch) {
        try {
          const pmId = pmMatch[1];
          const existing = await env.DB.prepare('SELECT * FROM payment_methods WHERE id = ?').bind(pmId).first();
          if (!existing) return json({ error: '找不到付款方式' }, 404);
          const inp = await parsePaymentMethodInput(request);
          if (!inp.name) return json({ error: '請輸入付款方式名稱' }, 400);
          const now = Date.now();
          let imageUrl = existing.image_url;
          let imgBackend = existing.image_storage_backend;
          let imgKey = existing.image_storage_key;

          if (inp.clear_image) {
            if (imgKey) await deleteBlob(env, imgBackend, imgKey);
            imageUrl = null;
            imgBackend = null;
            imgKey = null;
          }
          if (inp.image_file) {
            if (inp.image_file.size > 5 * 1024 * 1024) return json({ error: '圖片大小不可超過 5 MB' }, 413);
            const mime = inp.image_file.type || 'image/png';
            if (!mime.startsWith('image/')) return json({ error: '僅支援上傳圖片檔案' }, 400);
            if (imgKey) await deleteBlob(env, imgBackend, imgKey);
            const buf = await inp.image_file.arrayBuffer();
            imgKey = `payment_assets/${pmId}`;
            imgBackend = await putBlob(env, imgKey, buf, mime);
            imageUrl = `/api/payment-assets/${pmId}?v=${now}`;
          } else if (!inp.clear_image && inp.image_url && inp.image_url !== existing.image_url) {
            const cleanImg = sanitizeHttpUrl(inp.image_url);
            if (!cleanImg) return json({ error: '圖片網址需為有效的 http:// 或 https:// 網址' }, 400);
            if (imgKey) await deleteBlob(env, imgBackend, imgKey);
            imageUrl = cleanImg;
            imgBackend = null;
            imgKey = null;
          }

          const linkUrl = sanitizeHttpUrl(inp.link_url);
          if (inp.link_url && !linkUrl) return json({ error: '付款連結需為有效的 http:// 或 https:// 網址' }, 400);

          await env.DB.prepare(
            `UPDATE payment_methods SET name = ?, description = ?, image_url = ?, image_storage_backend = ?, image_storage_key = ?, link_url = ?, link_label = ?, sort_order = ?, enabled = ?, updated_at = ? WHERE id = ?`
          ).bind(inp.name, inp.description, imageUrl || null, imgBackend, imgKey, linkUrl || null, inp.link_label || '前往付款', inp.sort_order, inp.enabled, now, pmId).run();
          await logModeration(env, admin.actor, 'payment_method', pmId, 'updated', inp.name);
          return json({ ok: true });
        } catch (e) {
          return json({ error: '更新付款方式失敗：' + (e?.message || '未知錯誤') }, 400);
        }
      }

      if (method === 'PATCH' && pmMatch) {
        const pmId = pmMatch[1];
        const body = await request.json();
        const enabled = body.enabled ? 1 : 0;
        await env.DB.prepare('UPDATE payment_methods SET enabled = ?, updated_at = ? WHERE id = ?').bind(enabled, Date.now(), pmId).run();
        await logModeration(env, admin.actor, 'payment_method', pmId, enabled ? 'enabled' : 'disabled', '');
        return json({ ok: true });
      }

      if (method === 'DELETE' && pmMatch) {
        const pmId = pmMatch[1];
        const existing = await env.DB.prepare('SELECT image_storage_backend, image_storage_key, name FROM payment_methods WHERE id = ?').bind(pmId).first();
        if (existing?.image_storage_key) await deleteBlob(env, existing.image_storage_backend, existing.image_storage_key);
        await env.DB.prepare('DELETE FROM payment_methods WHERE id = ?').bind(pmId).run();
        await logModeration(env, admin.actor, 'payment_method', pmId, 'deleted', existing?.name || '');
        return json({ ok: true });
      }


      if (method === 'POST' && path === '/api/admin/fcm/register') {
        await ensureAdminFcmTable(env);
        const body = await request.json().catch(() => ({}));
        const token = String(body.token || '').trim();
        const platform = String(body.platform || 'android').trim().slice(0, 32) || 'android';
        const appId = String(body.appId || 'com.wusper.driveadmin').trim().slice(0, 120) || 'com.wusper.driveadmin';
        if (!token || token.length < 20 || token.length > 4096) return json({ error: 'INVALID_FCM_TOKEN' }, 400);
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO admin_fcm_tokens (token, platform, app_id, created_at, updated_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?) ' +
          'ON CONFLICT(token) DO UPDATE SET platform = excluded.platform, app_id = excluded.app_id, updated_at = excluded.updated_at, last_seen_at = excluded.last_seen_at'
        ).bind(token, platform, appId, now, now, now).run();
        return json({ ok: true, pushConfigured: Boolean(parseFirebaseServiceAccount(env)) });
      }

      if (method === 'DELETE' && path === '/api/admin/fcm/register') {
        await ensureAdminFcmTable(env);
        const body = await request.json().catch(() => ({}));
        const token = String(body.token || '').trim();
        if (token) await env.DB.prepare('DELETE FROM admin_fcm_tokens WHERE token = ?').bind(token).run();
        return json({ ok: true });
      }

      if (method === 'POST' && path === '/api/admin/fcm/test') {
        const body = await request.json().catch(() => ({}));
        const result = await pushAdminFcm(env, {
          type: 'test',
          title: String(body.title || 'Wusper Drive Admin test'),
          body: String(body.body || 'FCM test push'),
        });
        return json(result, result.ok ? 200 : 503);
      }


      return json({ error: 'Not Found' }, 404);
    }

    // -------------------------------------------------------------------------
    // User auth: password (PBKDF2) + Google OAuth authorization code
    // -------------------------------------------------------------------------
    if (method === 'GET' && path === '/api/auth/email-verify/status') {
      const username = String(url.searchParams.get('username') || '').trim().slice(0, 40);
      if (username.length < 2 || /[\u0000-\u001f]/.test(username)) {
        return json({ verified: false, usernameTaken: false, verifyTarget: VERIFY_HUMAN_EMAIL });
      }
      const cutoff = Date.now() - EMAIL_VERIFY_TTL_MS;
      const [existingRes, verRes] = await env.DB.batch([
        env.DB.prepare('SELECT id FROM users WHERE username = ? LIMIT 1').bind(username),
        env.DB.prepare(
          "SELECT canonical_email, raw_email, verified_at FROM email_verifications WHERE username = ? AND status = 'verified' AND verified_at >= ? ORDER BY verified_at DESC LIMIT 1"
        ).bind(username, cutoff),
      ]);
      const usernameTaken = Boolean(existingRes.results?.length);
      const ver = verRes.results?.[0] || null;
      return json({
        verified: Boolean(ver && !usernameTaken),
        usernameTaken,
        maskedEmail: ver ? maskEmail(ver.raw_email) : '',
        verifiedAt: ver ? ver.verified_at : null,
        verifyTarget: VERIFY_HUMAN_EMAIL,
      });
    }

    if (method === 'POST' && path === '/api/auth/register') {
      if (!env.AUTH_SECRET) return json({ error: '伺服器尚未設定 AUTH_SECRET，暫時無法註冊' }, 503);
      try {
        const body = await request.json();
        const sh = await consumeShieldToken(request, env, body.shieldToken, 'register');
        if (!sh.ok) return json({ error: sh.error }, sh.status);
        const dayRegKey = `shield_reg_day:${dateKeyUTC8()}:${sh.ipHash}`;
        const regCnt = env.BLOBS ? Number((await env.BLOBS.get(dayRegKey)) || 0) : 0;
        if (regCnt >= SHIELD_LIMITS.register.dailyCap) {
          return json({ error: '今日此網路環境註冊次數已達上限' }, 429);
        }
        const username = String(body.username || '').trim().slice(0, 40);
        const password = String(body.password || '');
        if (username.length < 2) return json({ error: '請輸入至少 2 個字元的帳號名稱' }, 400);
        if (/[\u0000-\u001f]/.test(username)) return json({ error: '帳號名稱含有不允許的字元' }, 400);
        if (password.length < PASSWORD_MIN_LENGTH) return json({ error: `密碼至少需要 ${PASSWORD_MIN_LENGTH} 個字元` }, 400);
        if (password.length > 200) return json({ error: '密碼過長' }, 400);
        const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
        if (existing) return json({ error: '此帳號名稱已被使用' }, 409);

        // Require verified personal email sent to Verify-human@wusper.com with subject === username
        const now = Date.now();
        const ver = await env.DB.prepare(
          "SELECT canonical_email, raw_email, verified_at FROM email_verifications WHERE username = ? AND status = 'verified' AND verified_at >= ? ORDER BY verified_at DESC LIMIT 1"
        ).bind(username, now - EMAIL_VERIFY_TTL_MS).first();
        if (!ver) {
          return json({
            error: `請先使用個人郵箱寄信至 ${VERIFY_HUMAN_EMAIL}，且郵件標題須為「${username}」完成真人驗證`,
          }, 403);
        }
        const emailCheck = canonicalizePersonalEmail(ver.raw_email);
        if (!emailCheck.ok) return json({ error: emailCheck.error }, 403);
        if (await isEmailAlreadyUsedInUsers(env, emailCheck.canonicalEmail, emailCheck.rawEmail)) {
          return json({ error: '此個人電郵地址已驗證並註冊過帳號，單個電郵僅限驗證一個註冊' }, 409);
        }

        const id = 'u_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        const claim = await env.DB.prepare(
          "UPDATE email_verifications SET status = 'consumed', consumed_at = ?, user_id = ? WHERE canonical_email = ? AND status = 'verified' AND username = ?"
        ).bind(now, id, ver.canonical_email, username).run();
        if (!claim?.meta?.changes) {
          return json({ error: '此電郵驗證已使用或已失效，請重新確認' }, 409);
        }

        const email = emailCheck.rawEmail;
        const passwordHash = await hashPassword(password);
        try {
          await env.DB.prepare(
            "INSERT INTO users (id, username, email, role, created_at, password_hash, auth_provider) VALUES (?, ?, ?, 'user', ?, ?, 'password')"
          ).bind(id, username, email, now, passwordHash).run();
        } catch (insertErr) {
          await env.DB.prepare(
            "UPDATE email_verifications SET status = 'verified', consumed_at = NULL, user_id = NULL WHERE canonical_email = ? AND user_id = ?"
          ).bind(ver.canonical_email, id).run().catch(() => {});
          throw insertErr;
        }
        const user = { id, username, email, role: 'user', auth_provider: 'password', created_at: now };
        if (env.BLOBS) await bumpKvCounter(env, dayRegKey, 86400);
        const token = await issueUserToken(env, user);
        return json({ user: publicUser(user), token });
      } catch (err) {
        if (err?.code === 'AUTH_SECRET_MISSING') return json({ error: '伺服器尚未設定 AUTH_SECRET，暫時無法註冊' }, 503);
        return json({ error: '註冊失敗' }, 400);
      }
    }

    if (method === 'POST' && path === '/api/auth/login') {
      if (!env.AUTH_SECRET) return json({ error: '伺服器尚未設定 AUTH_SECRET，暫時無法登入' }, 503);
      try {
        const body = await request.json();
        const sh = await consumeShieldToken(request, env, body.shieldToken, 'login');
        if (!sh.ok) return json({ error: sh.error }, sh.status);
        const username = String(body.username || '').trim();
        const password = String(body.password || '');
        if (!username || !password) return json({ error: '請輸入帳號與密碼' }, 400);
        const user = await env.DB.prepare(
          'SELECT id, username, email, role, created_at, password_hash, auth_provider FROM users WHERE username = ?'
        ).bind(username).first();
        if (!user) {
          if (!dummyPasswordHash) dummyPasswordHash = await hashPassword('not-a-real-password');
          await verifyPassword(password, dummyPasswordHash);
          return json({ error: '帳號或密碼錯誤' }, 401);
        }
        if (user.auth_provider === 'google' && !user.password_hash) {
          return json({ error: '此帳號使用 Google 登入，請改按「使用 Google 登入」' }, 401);
        }
        if (!user.password_hash || user.auth_provider === 'legacy') {
          return json({ error: '此帳號建立於舊版免密碼系統，已無法登入。請重新註冊，或改用 Google 登入。' }, 401);
        }
        const ok = await verifyPassword(password, user.password_hash);
        if (!ok) return json({ error: '帳號或密碼錯誤' }, 401);
        const token = await issueUserToken(env, user);
        return json({ user: publicUser(user), token });
      } catch (err) {
        if (err?.code === 'AUTH_SECRET_MISSING') return json({ error: '伺服器尚未設定 AUTH_SECRET，暫時無法登入' }, 503);
        return json({ error: '請求格式錯誤' }, 400);
      }
    }

    if (method === 'GET' && path === '/api/auth/me') {
      if (!env.AUTH_SECRET) return json({ error: '伺服器尚未設定 AUTH_SECRET' }, 503);
      const user = await requireUser(request, env);
      if (!user) return json({ error: '未登入' }, 401);
      return json({ user: publicUser(user) });
    }

    if (method === 'GET' && path === '/api/auth/google/start') {
      if (!googleConfigured(env)) {
        return htmlPage('無法使用 Google 登入', '<p>Google 登入尚未設定。需要 Worker 密鑰 <code>GOOGLE_CLIENT_ID</code>、<code>GOOGLE_CLIENT_SECRET</code> 與 <code>AUTH_SECRET</code>。</p>', 503);
      }
      const redirectUri = googleRedirectUri(url, request);
      if (!redirectUri) {
        return htmlPage('無法使用 Google 登入', '<p>此網域未允許 Google 登入回呼。請使用 drive.wusper.com，或本機的 localhost / 127.0.0.1。</p>', 400);
      }
      const state = await signState(env, { n: randomCode(16), exp: Date.now() + OAUTH_STATE_TTL_MS, r: redirectUri });
      const params = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
      });
      return Response.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`, 302);
    }

    if (method === 'GET' && path === '/api/auth/google/callback') {
      if (!googleConfigured(env)) {
        return htmlPage('無法使用 Google 登入', '<p>Google 登入尚未設定。需要 Worker 密鑰 <code>GOOGLE_CLIENT_ID</code>、<code>GOOGLE_CLIENT_SECRET</code> 與 <code>AUTH_SECRET</code>。</p>', 503);
      }
      const redirectUri = googleRedirectUri(url, request);
      if (!redirectUri) return htmlPage('登入失敗', '<p>此網域未允許 Google 登入回呼。</p>', 400);
      const oauthError = url.searchParams.get('error');
      if (oauthError) {
        return htmlPage('登入失敗', `<p>Google 未完成授權（${escapeHtml(oauthError)}）。</p>`, 400);
      }
      const code = url.searchParams.get('code') || '';
      const state = await readState(env, url.searchParams.get('state') || '');
      if (!code || !state || state.r !== redirectUri) {
        return htmlPage('登入失敗', '<p>登入狀態無效或已過期，請重新按「使用 Google 登入」。</p>', 400);
      }
      try {
        const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
          }),
        });
        const tokenJson = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokenJson.access_token) {
          return htmlPage('登入失敗', '<p>無法向 Google 換取授權，請稍後再試。</p>', 502);
        }
        const infoRes = await fetch(GOOGLE_USERINFO_URL, {
          headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        });
        const info = await infoRes.json().catch(() => ({}));
        const sub = String(info.sub || '');
        const email = String(info.email || '').trim().slice(0, 120);
        if (!infoRes.ok || !sub) return htmlPage('登入失敗', '<p>無法讀取 Google 帳號資料。</p>', 502);
        if (!info.email_verified) return htmlPage('登入失敗', '<p>Google 帳號的電子郵件尚未驗證。</p>', 403);

        let user = await env.DB.prepare(
          'SELECT id, username, email, role, auth_provider, created_at FROM users WHERE google_sub = ?'
        ).bind(sub).first();
        if (!user) {
          let username = googleUsername(email, sub);
          const clash = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
          if (clash) username = `${username.slice(0, 32)}_${randomCode(4)}`.slice(0, 40);
          const id = 'u_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          const now = Date.now();
          await env.DB.prepare(
            "INSERT INTO users (id, username, email, role, created_at, password_hash, auth_provider, google_sub) VALUES (?, ?, ?, 'user', ?, NULL, 'google', ?)"
          ).bind(id, username, email, now, sub).run();
          user = { id, username, email, role: 'user', auth_provider: 'google', created_at: now };
        }
        if (await claimFirstGoogleAdmin(env, user.id)) user.role = 'admin';
        else {
          const fresh = await env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.id).first();
          user.role = fresh?.role || user.role || 'user';
        }
        const token = await issueUserToken(env, user);
        const payload = JSON.stringify({ user: publicUser(user), token }).replace(/</g, '\\u003c');
        return new Response(
          `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><title>登入成功</title></head><body><p>正在登入…</p><script>try{const data=${payload};localStorage.setItem('wd_token',data.token);localStorage.setItem('wd_user',JSON.stringify(data.user));}catch(e){}location.replace('/');</script></body></html>`,
          { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
        );
      } catch {
        return htmlPage('登入失敗', '<p>Google 登入過程發生錯誤。若資料庫尚未升級，請先套用 migrations/0004_auth_and_expiry.sql。</p>', 500);
      }
    }

    // -------------------------------------------------------------------------
    // Public Report Endpoint (NO account required)
    // -------------------------------------------------------------------------
    if (method === 'POST' && path === '/api/reports') {
      try {
        const body = await request.json();
        let code = String(body.share_code || '').trim();
        const m = code.match(/\/d\/([A-Za-z0-9]+)/);
        if (m) code = m[1];
        code = code.toUpperCase();

        const category = String(body.category || 'other');
        const allowed = ['csam', 'political', 'copyright', 'malware', 'other'];
        if (!code || !allowed.includes(category)) return json({ error: '請提供有效的提取碼與舉報類別' }, 400);

        const file = await env.DB.prepare('SELECT * FROM files WHERE share_code = ? AND deleted_at IS NULL').bind(code).first();
        if (!file) return json({ error: '找不到對應的檔案' }, 404);

        const settings = await getModerationSettings(env);
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        const ipHash = (await sha256Hex(ip + ':wd')).slice(0, 16);
        const id = 'rpt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
        const ticketNo = 'RPT' + dateKeyUTC8().replace(/-/g, '') + randomCode(5);
        const priority = category === 'csam' ? 'critical' : category === 'political' ? 'high' : 'normal';
        const now = Date.now();

        await env.DB.prepare(
          `INSERT INTO reports (id, ticket_no, file_id, share_code, category, description, reporter_contact, reporter_ip_hash, priority, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)`
        ).bind(id, ticketNo, file.id, code, category, String(body.description || '').trim().slice(0, 1000), String(body.reporter_contact || '').trim().slice(0, 120), ipHash, priority, now).run();
        void pushAdminFcm(env, { type: 'report', title: '新舉報 ' + ticketNo, body: String(category || '') + ' · ' + String(code || ''), data: { ticketNo: String(ticketNo || '') } });

        let actionTaken = 'queued';
        const existingFlags = (() => { try { return JSON.parse(file.risk_flags || '[]'); } catch { return []; } })();
        if (!existingFlags.includes(category)) existingFlags.push(category);

        if (category === 'csam') {
          actionTaken = 'auto_quarantined';
          await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', risk_score = 100, moderation_reason = 'CSAM 舉報自動隔離', risk_flags = ? WHERE id = ?")
            .bind(JSON.stringify(existingFlags), file.id).run();
          await createCsamIncident(env, { fileId: file.id, shareCode: file.share_code, filename: file.filename, sha256: file.sha256, uploaderId: file.owner_id, triggerSource: 'user_report', actionTaken: 'auto_quarantined' });
          await logModeration(env, 'system:csam', 'file', file.id, 'auto_quarantine', `舉報單 ${ticketNo} 觸發 CSAM 即時隔離`);
        } else if (category === 'political') {
          actionTaken = 'pending_review';
          if (file.moderation_status === 'approved') {
            await env.DB.prepare("UPDATE files SET moderation_status = 'pending_review', risk_score = MAX(risk_score, 65), moderation_reason = '政治敏感舉報待審核', risk_flags = ? WHERE id = ?")
              .bind(JSON.stringify(existingFlags), file.id).run();
          }
          await logModeration(env, 'system:political', 'file', file.id, 'pending_review', `舉報單 ${ticketNo} 進入政治敏感審核`);
        } else {
          const cnt = await env.DB.prepare("SELECT COUNT(*) AS c FROM reports WHERE file_id = ? AND status = 'open'").bind(file.id).first();
          if (Number(cnt?.c || 0) >= settings.report_auto_hold_threshold && file.moderation_status === 'approved') {
            actionTaken = 'pending_review';
            await env.DB.prepare("UPDATE files SET moderation_status = 'pending_review', risk_score = MAX(risk_score, 50), moderation_reason = '多次舉報自動暫停存取', risk_flags = ? WHERE id = ?")
              .bind(JSON.stringify(existingFlags), file.id).run();
          }
          await logModeration(env, 'system:report', 'report', ticketNo, 'created', `類別 ${category}`);
        }

        return json({ ticket_no: ticketNo, priority, action_taken: actionTaken });
      } catch {
        return json({ error: '提交舉報失敗' }, 400);
      }
    }

    // -------------------------------------------------------------------------
    // CSAM Automated Scanner Webhook
    // -------------------------------------------------------------------------
    if (method === 'POST' && path === '/api/webhooks/csam') {
      if (env.CSAM_WEBHOOK_SECRET) {
        const sec = request.headers.get('X-Webhook-Secret');
        if (!timingSafeEqualStr(sec, env.CSAM_WEBHOOK_SECRET)) return json({ error: 'Unauthorized' }, 401);
      }
      try {
        const body = await request.json();
        const sha = String(body.sha256 || '').trim().toLowerCase();
        const shareCode = String(body.share_code || '').trim().toUpperCase();
        const externalRef = String(body.external_ref || '').trim();
        const now = Date.now();

        if (sha && /^[a-f0-9]{64}$/.test(sha)) {
          await env.DB.prepare("INSERT OR REPLACE INTO hash_blocklist (sha256, category, source, note, added_by, created_at) VALUES (?, 'csam', 'cf_csam', ?, 'system:webhook', ?)")
            .bind(sha, externalRef || 'CSAM Webhook 自動封鎖', now).run();
        }
        const matchedFiles = await env.DB.prepare('SELECT * FROM files WHERE deleted_at IS NULL AND (share_code = ? OR (sha256 IS NOT NULL AND sha256 = ?))')
          .bind(shareCode || '__none__', sha || '__none__').all();

        for (const f of matchedFiles.results || []) {
          await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', risk_score = 100, moderation_reason = 'CSAM 自動掃描隔離' WHERE id = ?").bind(f.id).run();
          await createCsamIncident(env, { fileId: f.id, shareCode: f.share_code, filename: f.filename, sha256: f.sha256 || sha, uploaderId: f.owner_id, triggerSource: 'scanner_webhook', actionTaken: 'auto_quarantined' });
          await logModeration(env, 'system:csam', 'file', f.id, 'webhook_quarantine', externalRef || 'CSAM scanner match');
        }
        return json({ ok: true, quarantined: (matchedFiles.results || []).length });
      } catch {
        return json({ error: 'Webhook 處理失敗' }, 400);
      }
    }

    // -------------------------------------------------------------------------
    // Internal ClamAV + YARA Scanner Fetch & Webhook Callback
    // -------------------------------------------------------------------------
    const scannerFetchMatch = path.match(/^\/api\/internal\/scanner-fetch\/([A-Za-z0-9_]+)$/);
    if ((method === 'GET' || method === 'HEAD') && scannerFetchMatch) {
      if (!env.MALWARE_SCANNER_SECRET) return json({ error: 'Scanner secret not configured' }, 503);
      const sec = request.headers.get('X-Scanner-Secret');
      if (!timingSafeEqualStr(sec, env.MALWARE_SCANNER_SECRET)) return json({ error: 'Unauthorized' }, 401);
      const file = await env.DB.prepare('SELECT id, filename, mime_type, size_bytes, storage_backend, storage_key FROM files WHERE id = ? AND deleted_at IS NULL')
        .bind(scannerFetchMatch[1]).first();
      if (!file) return json({ error: 'Not found' }, 404);
      const totalSize = Number(file.size_bytes || 0);
      const baseHeaders = {
        'Content-Type': 'application/octet-stream',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store',
      };
      if (method === 'HEAD') {
        return new Response(null, { status: 200, headers: { ...baseHeaders, 'Content-Length': String(totalSize) } });
      }
      const rangeHeader = request.headers.get('Range');
      if (rangeHeader && file.storage_backend === 'r2' && env.R2_BUCKET) {
        const range = parseByteRange(rangeHeader, totalSize);
        if (!range) {
          return new Response('Range Not Satisfiable', {
            status: 416,
            headers: { 'Content-Range': `bytes */${totalSize}` },
          });
        }
        const length = range.end - range.start + 1;
        const obj = await env.R2_BUCKET.get(file.storage_key, { range: { offset: range.start, length } });
        if (!obj) return json({ error: 'Blob missing' }, 404);
        return new Response(obj.body, {
          status: 206,
          headers: {
            ...baseHeaders,
            'Content-Length': String(length),
            'Content-Range': `bytes ${range.start}-${range.end}/${totalSize}`,
          },
        });
      }
      const blob = await getBlob(env, file.storage_backend, file.storage_key);
      if (!blob) return json({ error: 'Blob missing' }, 404);
      return new Response(blob, {
        status: 200,
        headers: {
          ...baseHeaders,
          'Content-Length': String(totalSize),
        },
      });
    }

    if (method === 'POST' && path === '/api/webhooks/malware') {
      if (!env.MALWARE_SCANNER_SECRET) return json({ error: 'Scanner secret not configured' }, 503);
      const sec = request.headers.get('X-Scanner-Secret');
      if (!timingSafeEqualStr(sec, env.MALWARE_SCANNER_SECRET)) return json({ error: 'Unauthorized' }, 401);
      try {
        const body = await request.json();
        const fileId = String(body.file_id || '').trim();
        const sha = String(body.sha256 || '').trim().toLowerCase();
        const verdict = String(body.verdict || 'clean').toLowerCase();
        const riskScore = Math.max(0, Math.min(100, Number(body.risk_score || 0)));
        const clamMatch = body.clamav_match ? String(body.clamav_match) : null;
        const yaraList = Array.isArray(body.yara_matches) ? body.yara_matches : [];
        const archiveFlags = Array.isArray(body.archive_flags) ? body.archive_flags : [];
        const now = Date.now();

        await clearMalwareScanLock(env, fileId);
        const file = await env.DB.prepare('SELECT * FROM files WHERE id = ? AND deleted_at IS NULL').bind(fileId).first();
        if (!file) return json({ ok: true, skipped: 'file_not_found' });

        // Backfill missing SHA-256 on large multipart files when scanner reports it
        if (sha && /^[a-f0-9]{64}$/.test(sha) && (!file.sha256 || !/^[a-f0-9]{64}$/i.test(String(file.sha256)))) {
          await env.DB.prepare("UPDATE files SET sha256 = ? WHERE id = ? AND (sha256 IS NULL OR sha256 = '')").bind(sha, file.id).run();
          file.sha256 = sha;
        }

        const isApk = isApkFile(file.filename, file.mime_type);
        const APK_INFO_FLAG_RE = /^apk_(critical_profile|method|extracted|skipped|bytes_fetched|cd_entries|partial_download|member_skip_large|critical_file_limit|critical_files)\b/i;
        const normalizedArchiveFlags = archiveFlags
          .filter((fl) => !(isApk && APK_INFO_FLAG_RE.test(String(fl || ''))))
          .map((fl) => (isApk && String(fl) === 'zip_bomb_suspected' ? 'apk_large_uncompressed_assets(常見大型APK資源膨脹，非惡意炸彈)' : fl));
        const ordinaryArchiveOnly =
          normalizedArchiveFlags.length > 0 &&
          normalizedArchiveFlags.every((fl) => isOrdinaryArchiveFlag(fl)) &&
          !clamMatch &&
          !yaraList.length;
        const scanFailedOnly =
          !clamMatch &&
          !yaraList.length &&
          normalizedArchiveFlags.includes('scan_failed') &&
          normalizedArchiveFlags.every((fl) => fl === 'scan_failed' || isOrdinaryArchiveFlag(fl));
        const effectiveVerdict =
          scanFailedOnly
            ? 'error'
            : (verdict === 'suspicious' && !clamMatch && !yaraList.length && !normalizedArchiveFlags.length) ||
              (verdict === 'suspicious' && ordinaryArchiveOnly)
              ? 'clean'
              : verdict;

        const findings = [];
        if (clamMatch) findings.push(`ClamAV 命中: ${clamMatch}`);
        if (yaraList.length) findings.push(`YARA 命中: ${yaraList.map((m) => m.rule).slice(0, 5).join(', ')}`);
        if (normalizedArchiveFlags.length) findings.push(`壓縮包異常: ${normalizedArchiveFlags.join(', ')}`);

        let prevFlags = [];
        try { prevFlags = JSON.parse(file.risk_flags || '[]'); } catch {}
        const flagSet = new Set(prevFlags);

        if (effectiveVerdict === 'malicious') {
          flagSet.add('malware');
          const reason = `ClamAV/YARA 惡意程式自動隔離：${findings.join('；') || '偵測到高危特徵'}`;
          await env.DB.prepare(
            "UPDATE files SET moderation_status = 'quarantined', risk_score = MAX(risk_score, ?), moderation_reason = ?, scan_summary = ?, risk_flags = ? WHERE id = ?"
          ).bind(Math.max(95, riskScore), reason, reason, JSON.stringify([...flagSet]), file.id).run();
          if (sha && /^[a-f0-9]{64}$/.test(sha)) {
            await env.DB.prepare(
              "INSERT OR REPLACE INTO hash_blocklist (sha256, category, source, note, added_by, created_at) VALUES (?, 'malware', 'clamav_yara', ?, 'system:malware', ?)"
            ).bind(sha, reason.slice(0, 240), now).run();
          }
          await logModeration(env, 'system:malware', 'file', file.id, 'auto_quarantine', reason);
          await createUserNotification(env, {
            ownerId: file.owner_id,
            fileId: file.id,
            shareCode: file.share_code,
            filename: file.filename,
            kind: 'review_rejected',
            title: '文件審核不通過',
            reason: '惡意代碼',
          });
        } else if (effectiveVerdict === 'suspicious') {
          flagSet.add('malware');
          const reason = `ClamAV/YARA 可疑特徵：${findings.join('；') || '可疑檔案結構'}`;
          const nextStatus = file.moderation_status === 'quarantined' ? 'quarantined' : 'pending_review';
          await env.DB.prepare(
            "UPDATE files SET moderation_status = ?, risk_score = MAX(risk_score, ?), moderation_reason = ?, scan_summary = ?, risk_flags = ? WHERE id = ?"
          ).bind(nextStatus, Math.max(55, riskScore), reason.slice(0, 300), reason.slice(0, 500), JSON.stringify([...flagSet]), file.id).run();
          await logModeration(env, 'system:malware', 'file', file.id, 'flagged_suspicious', reason);
          await createUserNotification(env, {
            ownerId: file.owner_id,
            fileId: file.id,
            shareCode: file.share_code,
            filename: file.filename,
            kind: 'review_pending',
            title: '文件審核中',
            reason: '可疑代碼特徵待複審',
          });
        } else if (effectiveVerdict === 'skipped' || effectiveVerdict === 'error') {
          const noteReason = String(body.reason || body.error || (effectiveVerdict === 'skipped' ? '略過掃描' : '掃描超時或異常')).slice(0, 120);
          const statusNote = effectiveVerdict === 'skipped'
            ? `ClamAV/YARA 已略過 (${noteReason})`
            : `ClamAV/YARA 掃描異常 (${noteReason}，可手動補掃)`;
          const nextSummary = appendScanNote(file.scan_summary, statusNote);
          if (String(file.moderation_reason || '').includes(SCAN_HOLD_REASON)) {
            await env.DB.prepare("UPDATE files SET scan_summary = ?, moderation_reason = '掃描未完成，暫不公開' WHERE id = ?")
              .bind(nextSummary, file.id).run();
          } else {
            await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(nextSummary, file.id).run();
          }
        } else {
          const cleanNote = body.scan_profile === 'apk_critical' || isApk ? `ClamAV + YARA APK 關鍵檔掃描通過 (${Number(body.scan_ms || 0)}ms)` : `ClamAV + YARA 深度掃描通過 (${Number(body.scan_ms || 0)}ms)`;
          const nextSummary = appendScanNote(file.scan_summary, cleanNote);
          if (canReleaseAfterCleanScan(file)) {
            await env.DB.prepare(
              "UPDATE files SET moderation_status = 'approved', moderation_reason = NULL, scan_summary = ? WHERE id = ? AND moderation_status = 'pending_review'"
            ).bind(nextSummary, file.id).run();
          } else {
            await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?').bind(nextSummary, file.id).run();
          }
        }
        return json({ ok: true, file_id: file.id, verdict: effectiveVerdict });
      } catch (e) {
        console.error('Malware webhook error:', e?.message || e);
        return json({ error: 'Malware webhook 處理失敗' }, 400);
      }
    }

    // -------------------------------------------------------------------------
    // Public Download & Share Endpoints (NO account required)
    // -------------------------------------------------------------------------
    const shareMatch = path.match(/^\/api\/share\/([A-Za-z0-9]+)$/);
    if (method === 'GET' && shareMatch) {
      const code = shareMatch[1].toUpperCase();
      const file = await env.DB.prepare(
        'SELECT id, owner_id, share_code, filename, mime_type, size_bytes, tier, downloads_total, visibility, max_downloads, traffic_bytes_total, moderation_status, created_at, expires_at FROM files WHERE share_code = ? AND deleted_at IS NULL'
      ).bind(code).first();
      if (!file) return json({ error: '找不到此檔案或連結已失效' }, 404);
      if (file.visibility === 'private') return json({ error: '此檔案已設為私有，僅擁有者本人可存取' }, 403);
      if (file.max_downloads != null && Number(file.max_downloads) > 0 && Number(file.downloads_total || 0) >= Number(file.max_downloads)) {
        return json({ error: '此分享連結已達設定的下載次數上限，已自動停用' }, 410);
      }
      if (file.moderation_status === 'quarantined' || file.moderation_status === 'rejected') return json({ error: '此檔案因違反安全與合規政策，已停止存取' }, 451);
      if (file.moderation_status === 'pending_review') return json({ error: '此檔案正在審核中，暫時無法提取' }, 423);
      const shareBlocked = expiryBlockResponse(file);
      if (shareBlocked) return shareBlocked;
      const cbBlocked = await checkPublicDownloadCircuitBreaker(env, file.owner_id);
      if (cbBlocked) return cbBlocked;
      const { owner_id: _oid, ...pubFile } = file;
      return json({ file: decorateFile(pubFile) });
    }

    const dlMatch = path.match(/^\/api\/download\/([A-Za-z0-9]+)$/);
    if (method === 'GET' && dlMatch) {
      const code = dlMatch[1].toUpperCase();
      const sh = await requireShieldToken(request, env, 'download', code);
      if (!sh.ok) return json({ error: sh.error }, sh.status);
      const file = await env.DB.prepare('SELECT * FROM files WHERE share_code = ? AND deleted_at IS NULL').bind(code).first();
      if (!file) return json({ error: '找不到檔案' }, 404);
      if (file.visibility === 'private') return json({ error: '此檔案已設為私有，僅擁有者本人可存取' }, 403);
      if (file.max_downloads != null && Number(file.max_downloads) > 0 && Number(file.downloads_total || 0) >= Number(file.max_downloads)) {
        return json({ error: '此分享連結已達設定的下載次數上限，已自動停用' }, 410);
      }
      if (file.moderation_status === 'quarantined' || file.moderation_status === 'rejected') return json({ error: '此檔案已被限制存取' }, 451);
      if (file.moderation_status === 'pending_review') return json({ error: '此檔案正在審核中' }, 423);
      const dlBlocked = expiryBlockResponse(file);
      if (dlBlocked) return dlBlocked;
      const cbBlocked = await checkPublicDownloadCircuitBreaker(env, file.owner_id);
      if (cbBlocked) return cbBlocked;

      const totalSize = Number(file.size_bytes || 0);
      const range = parseByteRange(request.headers.get('Range'), totalSize);
      if (range?.invalid) {
        return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${totalSize}` } });
      }
      const blob = await getBlobRange(env, file.storage_backend, file.storage_key, range);
      if (!blob) return json({ error: '檔案內容遺失' }, 404);

      if (sh.firstUse !== false) {
        const now = Date.now();
        const today = dateKeyUTC8(now);
        const thisHour = hourKeyUTC8(now);
        const country = String(request.cf?.country || 'UNKNOWN').slice(0, 12);
        const refererHost = extractRefererHost(request);
        const evId = 'fdl_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
        const ipHash = sh.ipHash || (await getClientIpHash(request));
        const counterTask = env.DB.batch([
          env.DB.prepare('UPDATE files SET downloads_total = downloads_total + 1, traffic_bytes_total = COALESCE(traffic_bytes_total, 0) + ? WHERE id = ?').bind(totalSize, file.id),
          env.DB.prepare(`INSERT INTO usage_daily (owner_id, date_key, downloads_count, uploads_count, upload_bytes, download_bytes) VALUES (?, ?, 1, 0, 0, ?) ON CONFLICT(owner_id, date_key) DO UPDATE SET downloads_count = downloads_count + 1, download_bytes = COALESCE(download_bytes, 0) + ?`).bind(file.owner_id, today, totalSize, totalSize),
          env.DB.prepare(`INSERT INTO usage_hourly (owner_id, hour_key, downloads_count, download_bytes) VALUES (?, ?, 1, ?) ON CONFLICT(owner_id, hour_key) DO UPDATE SET downloads_count = downloads_count + 1, download_bytes = download_bytes + ?`).bind(file.owner_id, thisHour, totalSize, totalSize),
          env.DB.prepare(`INSERT INTO file_download_daily (file_id, date_key, downloads_count, bytes_served) VALUES (?, ?, 1, ?) ON CONFLICT(file_id, date_key) DO UPDATE SET downloads_count = downloads_count + 1, bytes_served = bytes_served + ?`).bind(file.id, today, totalSize, totalSize),
          env.DB.prepare(`INSERT INTO file_download_events (id, file_id, share_code, owner_id, date_key, bytes_served, country, ip_hash, referer_host, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(evId, file.id, file.share_code, file.owner_id, today, totalSize, country, ipHash, refererHost, now),
        ]).catch(() => {});
        if (ctx?.waitUntil) ctx.waitUntil(counterTask);
        else await counterTask;
      }

      const dlHeaders = {
        'Content-Type': file.mime_type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(range ? range.length : totalSize),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': 'sandbox',
      };
      if (range) dlHeaders['Content-Range'] = `bytes ${range.start}-${range.end}/${totalSize}`;
      return new Response(blob, { status: range ? 206 : 200, headers: dlHeaders });
    }

    // -------------------------------------------------------------------------
    // Authenticated Standard User Endpoints
    // -------------------------------------------------------------------------
    if (path.startsWith('/api/')) {
      if (!env.AUTH_SECRET) return json({ error: '伺服器尚未設定 AUTH_SECRET' }, 503);
      const authUser = await requireUser(request, env);
      if (!authUser) return json({ error: '請先登入帳號' }, 401);

  
    // --- User Support Tickets ---
    if (method === 'GET' && path === '/api/support/tickets') {
      await ensureSupportTicketsTable(env);
      const rows = await env.DB.prepare(
        'SELECT id, ticket_no, username, category, category_label, description, ref_code, status, admin_reply, admin_note, replied_at, created_at, updated_at FROM support_tickets WHERE owner_id = ? ORDER BY created_at DESC LIMIT 50'
      ).bind(authUser.id).all();
      return json({ tickets: rows.results || [], categories: SUPPORT_CATEGORIES });
    }

    if (method === 'POST' && path === '/api/support/tickets') {
      await ensureSupportTicketsTable(env);
      const body = await request.json().catch(() => ({}));
      const catKey = String(body.category || 'other').trim();
      const category = SUPPORT_CATEGORIES[catKey] ? catKey : 'other';
      const categoryLabel = SUPPORT_CATEGORIES[category];
      const description = String(body.description || '').trim();
      const refCode = String(body.ref_code || '').trim().slice(0, 40) || null;
      if (description.length < 5) return json({ error: '請詳細描述您遇到的問題（至少 5 個字）' }, 400);
      if (description.length > 3000) return json({ error: '問題描述不可超過 3000 字' }, 400);

      const recentCnt = await env.DB.prepare(
        'SELECT COUNT(*) AS c FROM support_tickets WHERE owner_id = ? AND created_at >= ?'
      ).bind(authUser.id, Date.now() - 3600 * 1000).first();
      if (Number(recentCnt?.c || 0) >= 5) {
        return json({ error: '一小時內最多可提交 5 筆工單，請稍後再試' }, 429);
      }

      const id = 'tkt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const ticketNo = generateTicketNo();
      const now = Date.now();
      await env.DB.prepare(
        "INSERT INTO support_tickets (id, ticket_no, owner_id, username, category, category_label, description, ref_code, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)"
      ).bind(id, ticketNo, authUser.id, authUser.username, category, categoryLabel, description, refCode, now, now).run();

      const pushTask = pushAdminFcm(env, {
        type: 'support_ticket',
        title: `新支援工單 ${ticketNo}`,
        body: `${authUser.username} · ${categoryLabel}：${description.replace(/\s+/g, ' ').slice(0, 80)}`,
        data: { ticket_no: ticketNo, ticket_id: id, category, username: authUser.username },
      });
      if (ctx?.waitUntil) ctx.waitUntil(pushTask);
      else await pushTask;

      const created = await env.DB.prepare('SELECT * FROM support_tickets WHERE id = ?').bind(id).first();
      return json({ ok: true, ticket: created }, 201);
    }

    if (method === 'GET' && path === '/api/notifications') {
        const [rowsRes, cntRes] = await env.DB.batch([
          env.DB.prepare(
            'SELECT id, file_id, share_code, filename, kind, title, reason, is_read, created_at FROM user_notifications WHERE owner_id = ? ORDER BY created_at DESC LIMIT 40'
          ).bind(authUser.id),
          env.DB.prepare(
            'SELECT COUNT(*) AS c FROM user_notifications WHERE owner_id = ? AND is_read = 0'
          ).bind(authUser.id),
        ]);
        return json({
          notifications: rowsRes.results || [],
          unreadCount: Number(cntRes.results?.[0]?.c || 0),
        });
      }

      if (method === 'POST' && path === '/api/notifications/read') {
        const body = await request.json().catch(() => ({}));
        if (body.all) {
          await env.DB.prepare('UPDATE user_notifications SET is_read = 1 WHERE owner_id = ? AND is_read = 0')
            .bind(authUser.id).run();
        } else if (body.id) {
          await env.DB.prepare('UPDATE user_notifications SET is_read = 1 WHERE id = ? AND owner_id = ?')
            .bind(String(body.id), authUser.id).run();
        }
        const cntRow = await env.DB.prepare('SELECT COUNT(*) AS c FROM user_notifications WHERE owner_id = ? AND is_read = 0')
          .bind(authUser.id).first();
        return json({ ok: true, unreadCount: Number(cntRow?.c || 0) });
      }

      if (method === 'DELETE' && path === '/api/notifications') {
        await env.DB.prepare('DELETE FROM user_notifications WHERE owner_id = ? AND is_read = 1')
          .bind(authUser.id).run();
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/files') {
        const now = Date.now();
        const rows = await env.DB.prepare(
          `SELECT id, share_code, filename, mime_type, size_bytes, tier, storage_backend, downloads_total, visibility, max_downloads, traffic_bytes_total, risk_score, moderation_status, moderation_reason, scan_summary, created_at, expires_at
           FROM files WHERE owner_id = ? AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?) ORDER BY created_at DESC`
        ).bind(authUser.id, now - GRACE_BUFFER_MS).all();
        return json({ files: (rows.results || []).map((f) => decorateFile(f, now)) });
      }

      const fileDetailMatch = path.match(/^\/api\/files\/([A-Za-z0-9_]+)\/detail$/);
      if (method === 'GET' && fileDetailMatch) {
        const fileId = fileDetailMatch[1];
        const now = Date.now();
        const today = dateKeyUTC8(now);
        const trendDates = [];
        for (let i = 6; i >= 0; i--) trendDates.push(dateKeyUTC8(now - i * DAY_MS));
        const since7d = now - 7 * DAY_MS;

        const [fileRes, dailyRes, countryRes, refRes, uniqRes, eventsRes] = await env.DB.batch([
          env.DB.prepare(
            `SELECT id, share_code, filename, mime_type, size_bytes, tier, storage_backend, sha256, downloads_total, visibility, max_downloads, traffic_bytes_total, risk_score, moderation_status, moderation_reason, scan_summary, created_at, expires_at
             FROM files WHERE id = ? AND owner_id = ? AND deleted_at IS NULL`
          ).bind(fileId, authUser.id),
          env.DB.prepare(
            'SELECT date_key, downloads_count, bytes_served FROM file_download_daily WHERE file_id = ? AND date_key >= ? ORDER BY date_key ASC'
          ).bind(fileId, trendDates[0]),
          env.DB.prepare(
            "SELECT COALESCE(NULLIF(country, ''), 'UNKNOWN') AS country, COUNT(*) AS cnt, COALESCE(SUM(bytes_served), 0) AS bytes FROM file_download_events WHERE file_id = ? GROUP BY country ORDER BY cnt DESC LIMIT 6"
          ).bind(fileId),
          env.DB.prepare(
            "SELECT COALESCE(NULLIF(referer_host, ''), '直接存取') AS source, COUNT(*) AS cnt FROM file_download_events WHERE file_id = ? GROUP BY source ORDER BY cnt DESC LIMIT 5"
          ).bind(fileId),
          env.DB.prepare(
            'SELECT COUNT(DISTINCT ip_hash) AS uniq FROM file_download_events WHERE file_id = ? AND created_at >= ?'
          ).bind(fileId, since7d),
          env.DB.prepare(
            'SELECT id, country, referer_host, bytes_served, ip_hash, created_at FROM file_download_events WHERE file_id = ? ORDER BY created_at DESC LIMIT 12'
          ).bind(fileId),
        ]);

        const file = fileRes.results?.[0];
        if (!file) return json({ error: '找不到檔案' }, 404);

        const dailyMap = {};
        for (const r of dailyRes.results || []) {
          dailyMap[r.date_key] = { downloads: Number(r.downloads_count || 0), bytes: Number(r.bytes_served || 0) };
        }
        const trend7d = trendDates.map((d) => ({
          date: d,
          short: d.slice(5),
          downloads: dailyMap[d]?.downloads || 0,
          bytes: dailyMap[d]?.bytes || 0,
        }));
        const todayStats = dailyMap[today] || { downloads: 0, bytes: 0 };
        const sum7dDownloads = trend7d.reduce((s, x) => s + x.downloads, 0);
        const sum7dBytes = trend7d.reduce((s, x) => s + x.bytes, 0);

        return json({
          file: decorateFile(file, now),
          analytics: {
            totalDownloads: Number(file.downloads_total || 0),
            totalTrafficBytes: Number(file.traffic_bytes_total || 0) || Number(file.downloads_total || 0) * Number(file.size_bytes || 0),
            todayDownloads: todayStats.downloads,
            todayTrafficBytes: todayStats.bytes,
            downloads7d: sum7dDownloads,
            trafficBytes7d: sum7dBytes,
            uniqueVisitors7d: Number(uniqRes.results?.[0]?.uniq || 0),
            trend7d,
            topCountries: (countryRes.results || []).map((r) => ({ country: r.country, count: Number(r.cnt || 0), bytes: Number(r.bytes || 0) })),
            topReferers: (refRes.results || []).map((r) => ({ source: r.source, count: Number(r.cnt || 0) })),
            recentEvents: (eventsRes.results || []).map((e) => ({
              country: e.country || 'UNKNOWN',
              referer: e.referer_host || '直接存取',
              bytes: Number(e.bytes_served || 0),
              ipShort: e.ip_hash ? `${String(e.ip_hash).slice(0, 6)}…` : '—',
              createdAt: e.created_at,
            })),
          },
        });
      }

      const fileSettingsMatch = path.match(/^\/api\/files\/([A-Za-z0-9_]+)\/settings$/);
      if (method === 'PATCH' && fileSettingsMatch) {
        const fileId = fileSettingsMatch[1];
        const file = await env.DB.prepare(
          'SELECT id, share_code, visibility, max_downloads FROM files WHERE id = ? AND owner_id = ? AND deleted_at IS NULL'
        ).bind(fileId, authUser.id).first();
        if (!file) return json({ error: '找不到檔案' }, 404);
        try {
          const body = await request.json();
          const nextVis = body.visibility === 'private' ? 'private' : body.visibility === 'public' ? 'public' : (file.visibility || 'public');
          let nextMax = file.max_downloads;
          if ('max_downloads' in body) {
            if (body.max_downloads === null || body.max_downloads === '' || Number(body.max_downloads) <= 0) {
              nextMax = null;
            } else {
              const n = Math.floor(Number(body.max_downloads));
              if (!Number.isFinite(n) || n < 1 || n > 1000000) return json({ error: '下載次數上限須介於 1 至 1,000,000' }, 400);
              nextMax = n;
            }
          }
          let nextCode = file.share_code;
          if (body.reset_share_code === true) {
            nextCode = randomCode(6);
          }
          await env.DB.prepare(
            'UPDATE files SET visibility = ?, max_downloads = ?, share_code = ? WHERE id = ? AND owner_id = ?'
          ).bind(nextVis, nextMax, nextCode, fileId, authUser.id).run();
          const updated = await env.DB.prepare(
            `SELECT id, share_code, filename, mime_type, size_bytes, tier, storage_backend, sha256, downloads_total, visibility, max_downloads, traffic_bytes_total, risk_score, moderation_status, moderation_reason, scan_summary, created_at, expires_at
             FROM files WHERE id = ? AND owner_id = ?`
          ).bind(fileId, authUser.id).first();
          return json({ ok: true, file: decorateFile(updated) });
        } catch {
          return json({ error: '更新檔案設定失敗' }, 400);
        }
      }

      const ownerDlMatch = path.match(/^\/api\/files\/([A-Za-z0-9_]+)\/download$/);
      if (method === 'GET' && ownerDlMatch) {
        const fileId = ownerDlMatch[1];
        const isInline = url.searchParams.get('inline') === '1';
        const file = await env.DB.prepare(
          'SELECT * FROM files WHERE id = ? AND owner_id = ? AND deleted_at IS NULL'
        ).bind(fileId, authUser.id).first();
        if (!file) return json({ error: '找不到檔案' }, 404);
        if (file.moderation_status === 'quarantined' || file.moderation_status === 'rejected') return json({ error: '此檔案已被安全隔離，無法下載' }, 451);
        const dlBlocked = expiryBlockResponse(file);
        if (dlBlocked) return dlBlocked;
        const totalSize = Number(file.size_bytes || 0);
        const range = parseByteRange(request.headers.get('Range'), totalSize);
        if (range?.invalid) {
          return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${totalSize}` } });
        }
        const blob = await getBlobRange(env, file.storage_backend, file.storage_key, range);
        if (!blob) return json({ error: '檔案內容遺失' }, 404);
        const hdrs = {
          'Content-Type': file.mime_type || 'application/octet-stream',
          'Content-Disposition': `${isInline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(range ? range.length : totalSize),
          'Cache-Control': isInline ? 'private, max-age=300' : 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
          ...(isInline ? {} : { 'Content-Security-Policy': 'sandbox' }),
        };
        if (range) hdrs['Content-Range'] = `bytes ${range.start}-${range.end}/${totalSize}`;
        return new Response(blob, { status: range ? 206 : 200, headers: hdrs });
      }

      // -----------------------------------------------------------------------
      // R2 Multipart Chunked Upload (Multi-stream parallel upload for >10MB files)
      // -----------------------------------------------------------------------
      if (method === 'POST' && path === '/api/files/multipart/init') {
        try {
          if (!env.R2_BUCKET) return json({ error: '目前儲存後端不支援分片上傳' }, 503);
          const sh = await requireShieldToken(request, env, 'upload');
          if (!sh.ok) return json({ error: sh.error }, sh.status);
          const uRow = await env.DB.prepare(
            'SELECT suspended, balance_cny, cb_monthly_up_enabled, cb_monthly_up_limit, cb_block_overage_all FROM users WHERE id = ?'
          ).bind(authUser.id).first();
          if (uRow && Number(uRow.suspended || 0) === 1) {
            return json({ error: '此帳號因觸發安全防護已停權，無法上傳檔案' }, 403);
          }

          const body = await request.json();
          const filename = String(body.filename || 'untitled').trim().slice(0, 180) || 'untitled';
          const mimeType = String(body.mimeType || 'application/octet-stream').slice(0, 120);
          const sizeBytes = Math.max(0, Math.floor(Number(body.sizeBytes || 0)));
          const tier = String(body.tier || '7d');
          const visibility = String(body.visibility || 'public') === 'private' ? 'private' : 'public';
          if (!STORAGE_TIERS[tier]) return json({ error: '無效的儲存週期' }, 400);
          if (sizeBytes <= 0) return json({ error: '無效的檔案大小' }, 400);

          const now = Date.now();
          const today = dateKeyUTC8(now);
          const dRow = await env.DB.prepare('SELECT uploads_count FROM usage_daily WHERE owner_id = ? AND date_key = ?')
            .bind(authUser.id, today).first();
          const currentDayUploads = Number(dRow?.uploads_count || 0);
          const cbBlockAll = Number(uRow?.cb_block_overage_all || 0) === 1;
          const cbUpOn = Number(uRow?.cb_monthly_up_enabled || 0) === 1;
          const cbUpLimit = Math.max(1, Number(uRow?.cb_monthly_up_limit || PRICING.freeUploadsPerDay));
          if (cbUpOn && currentDayUploads >= cbUpLimit) {
            return json({ error: `已達您設定的每日上傳熔斷上限（${cbUpLimit} 次），本次上傳已攔截。` }, 429);
          }
          const availBal = Number(uRow?.balance_cny || 0);
          if (currentDayUploads >= PRICING.freeUploadsPerDay) {
            const pkg = await env.DB.prepare(
              `SELECT id FROM packages WHERE owner_id = ? AND status = 'active' AND expires_at > ? AND uploads_used < uploads_total AND (bytes_used + ?) <= bytes_limit LIMIT 1`
            ).bind(authUser.id, now, sizeBytes).first();
            if (!pkg) {
              if (cbBlockAll) {
                return json({ error: '已啟用「嚴格零超額模式」，今日免費上傳次數（60 次）已用盡且無可用組合，已自動攔截本次上傳。' }, 429);
              }
              if (authUser.role !== 'admin' && availBal < PRICING.uploadOveragePrice) {
                return json({ error: `今日免費上傳次數（${PRICING.freeUploadsPerDay} 次）已用盡，且帳戶餘額不足（需至少 ¥${PRICING.uploadOveragePrice.toFixed(2)} 或購買上傳組合包），無法繼續上傳。` }, 402);
              }
            }
          }
          if (authUser.role !== 'admin' && availBal <= 0) {
            const tierRow = await env.DB.prepare(
              'SELECT COALESCE(SUM(size_bytes), 0) AS used_bytes FROM files WHERE owner_id = ? AND tier = ? AND deleted_at IS NULL'
            ).bind(authUser.id, tier).first();
            const tierUsed = Number(tierRow?.used_bytes || 0);
            if (tierUsed + sizeBytes > STORAGE_TIERS[tier].freeBytes) {
              return json({ error: `${STORAGE_TIERS[tier].label}免費儲存空間已滿，且帳戶餘額為 ¥0，請先儲值、清理檔案或改選其他週期。` }, 402);
            }
          }

          const fileId = 'f_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          const shareCode = randomCode(6);
          const storageKey = `${authUser.id}/${fileId}`;
          const mp = await env.R2_BUCKET.createMultipartUpload(storageKey, {
            httpMetadata: { contentType: mimeType },
          });
          const session = {
            fileId,
            uploadId: mp.uploadId,
            ownerId: authUser.id,
            storageKey,
            shareCode,
            filename,
            mimeType,
            sizeBytes,
            tier,
            visibility,
            createdAt: now,
          };
          if (env.BLOBS) {
            await env.BLOBS.put(`mp:${fileId}`, JSON.stringify(session), { expirationTtl: 7200 });
          }
          return json({
            fileId,
            uploadId: mp.uploadId,
            shareCode,
            partSize: 8 * 1024 * 1024,
          });
        } catch (e) {
          return json({ error: '初始化分片上傳失敗：' + (e?.message || '未知錯誤') }, 500);
        }
      }

      if (method === 'PUT' && path === '/api/files/multipart/part') {
        try {
          if (!env.R2_BUCKET || !env.BLOBS) return json({ error: '分片上傳服務未就緒' }, 503);
          const fileId = String(url.searchParams.get('fileId') || '').trim();
          const partNumber = Math.floor(Number(url.searchParams.get('partNumber') || 0));
          if (!fileId || partNumber < 1 || partNumber > 10000) return json({ error: '無效的分片參數' }, 400);
          const rawSess = await env.BLOBS.get(`mp:${fileId}`);
          if (!rawSess) return json({ error: '上傳工作階段已過期，請重新上傳' }, 404);
          const sess = JSON.parse(rawSess);
          if (sess.ownerId !== authUser.id) return json({ error: '無權操作此上傳工作階段' }, 403);

          const chunkBuf = await request.arrayBuffer();
          if (!chunkBuf || chunkBuf.byteLength === 0) return json({ error: '空白分片' }, 400);
          const mp = env.R2_BUCKET.resumeMultipartUpload(sess.storageKey, sess.uploadId);
          const uploaded = await mp.uploadPart(partNumber, chunkBuf);
          return json({ partNumber: uploaded.partNumber, etag: uploaded.etag });
        } catch (e) {
          return json({ error: '分片上傳失敗：' + (e?.message || '未知錯誤') }, 500);
        }
      }

      if (method === 'POST' && path === '/api/files/multipart/complete') {
        try {
          if (!env.R2_BUCKET || !env.BLOBS) return json({ error: '分片上傳服務未就緒' }, 503);
          const body = await request.json();
          const fileId = String(body.fileId || '').trim();
          const parts = Array.isArray(body.parts) ? body.parts : [];
          if (!fileId || !parts.length) return json({ error: '缺少分片清單' }, 400);
          const rawSess = await env.BLOBS.get(`mp:${fileId}`);
          if (!rawSess) return json({ error: '上傳工作階段已過期' }, 404);
          const sess = JSON.parse(rawSess);
          if (sess.ownerId !== authUser.id) return json({ error: '無權操作此上傳工作階段' }, 403);

          const sortedParts = parts
            .map((p) => ({ partNumber: Number(p.partNumber), etag: String(p.etag || '') }))
            .filter((p) => p.partNumber >= 1 && p.etag)
            .sort((a, b) => a.partNumber - b.partNumber);
          if (!sortedParts.length) return json({ error: '分片清單無效' }, 400);

          const mp = env.R2_BUCKET.resumeMultipartUpload(sess.storageKey, sess.uploadId);
          await mp.complete(sortedParts);
          await env.BLOBS.delete(`mp:${fileId}`).catch(() => {});

          const now = Date.now();
          const today = dateKeyUTC8(now);
          const month = monthKeyUTC8(now);
          const ttlDays = STORAGE_TIERS[sess.tier].ttlDays;
          const expiresAt = ttlDays ? now + ttlDays * DAY_MS : null;
          const sha256 = /^[a-f0-9]{64}$/i.test(String(body.sha256 || '')) ? String(body.sha256).toLowerCase() : '';

          const dRow = await env.DB.prepare('SELECT uploads_count FROM usage_daily WHERE owner_id = ? AND date_key = ?')
            .bind(authUser.id, today).first();
          const currentDayUploads = Number(dRow?.uploads_count || 0);
          let addOverage = 0;
          if (currentDayUploads >= PRICING.freeUploadsPerDay) {
            const pkg = await env.DB.prepare(
              `SELECT * FROM packages WHERE owner_id = ? AND status = 'active' AND expires_at > ? AND uploads_used < uploads_total AND (bytes_used + ?) <= bytes_limit ORDER BY expires_at ASC LIMIT 1`
            ).bind(authUser.id, now, sess.sizeBytes).first();
            if (pkg) {
              const nextUsed = pkg.uploads_used + 1;
              await env.DB.prepare('UPDATE packages SET uploads_used = ?, bytes_used = ?, status = ? WHERE id = ?')
                .bind(nextUsed, pkg.bytes_used + sess.sizeBytes, nextUsed >= pkg.uploads_total ? 'exhausted' : 'active', pkg.id).run();
            } else {
              addOverage = 1;
            }
          }

          const initSummary = env.MALWARE_SCANNER_URL ? '背景安全審核中… | ClamAV/YARA 正在派發至掃描器…' : '背景安全審核中…';
          await env.DB.batch([
            env.DB.prepare(
              `INSERT INTO files (id, share_code, owner_id, filename, mime_type, size_bytes, tier, storage_backend, storage_key, sha256, risk_score, scan_summary, moderation_status, moderation_reason, risk_flags, visibility, created_at, expires_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'r2', ?, ?, 0, ?, 'pending_review', '背景安全審核中，完成前暫不公開', '[]', ?, ?, ?)`
            ).bind(sess.fileId, sess.shareCode, authUser.id, sess.filename, sess.mimeType, sess.sizeBytes, sess.tier, sess.storageKey, sha256 || null, initSummary, sess.visibility, now, expiresAt),
            env.DB.prepare(`INSERT INTO usage_daily (owner_id, date_key, downloads_count, uploads_count, upload_bytes, overage_uploads) VALUES (?, ?, 0, 1, ?, ?) ON CONFLICT(owner_id, date_key) DO UPDATE SET uploads_count = uploads_count + 1, upload_bytes = upload_bytes + ?, overage_uploads = COALESCE(overage_uploads, 0) + ?`).bind(authUser.id, today, sess.sizeBytes, addOverage, sess.sizeBytes, addOverage),
            env.DB.prepare(`INSERT INTO usage_monthly (owner_id, month_key, uploads_count, upload_bytes, overage_uploads) VALUES (?, ?, 1, ?, ?) ON CONFLICT(owner_id, month_key) DO UPDATE SET uploads_count = uploads_count + 1, upload_bytes = upload_bytes + ?, overage_uploads = overage_uploads + ?`).bind(authUser.id, month, sess.sizeBytes, addOverage, sess.sizeBytes, addOverage),
          ]);

          let resolvedSha256 = sha256;
          const bgAuditTask = (async () => {
            try {
              // Only hash inside Worker when <= 150 MB to stay well inside Workers 30s waitUntil limit;
              // > 150 MB files get SHA-256 from client streaming hash or VPS scanner webhook backfill.
              if (!resolvedSha256 && Number(sess.sizeBytes || 0) <= 150 * 1024 * 1024) {
                resolvedSha256 = await computeR2Sha256(env, sess.storageKey);
                if (resolvedSha256) {
                  await env.DB.prepare('UPDATE files SET sha256 = ? WHERE id = ?').bind(resolvedSha256, sess.fileId).run();
                }
              }
              if (resolvedSha256) {
                const blocked = await env.DB.prepare('SELECT category, note FROM hash_blocklist WHERE sha256 = ?').bind(resolvedSha256).first();
                if (blocked) {
                  const bReason = `命中雜湊黑名單 (${blocked.category})`;
                  await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', risk_score = 100, moderation_reason = ?, scan_summary = ?, risk_flags = ? WHERE id = ?")
                    .bind(bReason, bReason, JSON.stringify([blocked.category === 'csam' ? 'csam' : 'malware']), sess.fileId).run();
                  await logModeration(env, 'system:hash', 'file', sess.fileId, 'auto_quarantine', bReason);
                  await createUserNotification(env, {
                    ownerId: authUser.id, fileId: sess.fileId, shareCode: sess.shareCode, filename: sess.filename,
                    kind: 'review_rejected', title: '文件審核不通過', reason: blocked.category === 'csam' ? '嚴重違規內容' : '惡意代碼',
                  });
                  return;
                }
              }
              const headObj = await env.R2_BUCKET.get(sess.storageKey, { range: { offset: 0, length: Math.min(sess.sizeBytes, 512 * 1024) } });
              const headBuf = headObj ? await headObj.arrayBuffer() : new ArrayBuffer(0);
              const autoMod = await runAutoModeration(env, { ownerId: authUser.id, filename: sess.filename, mimeType: sess.mimeType, arrayBuffer: headBuf, sizeBytes: sess.sizeBytes, storageBackend: 'r2', storageKey: sess.storageKey });
              const modReason = autoMod.reasons.length ? `自動審核（風險 ${autoMod.riskScore}）：${autoMod.reasons.join('、')}` : null;
              const mpSkip = shouldSkipMalwareScan({ filename: sess.filename, mimeType: sess.mimeType, sizeBytes: sess.sizeBytes, detectedType: autoMod.detectedType, summary: autoMod.summary });
              const nextSummary = env.MALWARE_SCANNER_URL
                ? appendScanNote(autoMod.summary, mpSkip.skip ? mpSkip.note : 'ClamAV/YARA 正在派發至掃描器…')
                : autoMod.summary;

              const holdForScan = autoMod.status === 'approved' && Boolean(env.MALWARE_SCANNER_URL) && !mpSkip.skip && isArchiveOrExecutable(sess.filename, sess.mimeType, autoMod.summary, autoMod.detectedType);
              const statusToWrite = holdForScan ? 'pending_review' : autoMod.status;
              const reasonToWrite = holdForScan ? SCAN_HOLD_REASON : modReason;
              await env.DB.prepare(
                `UPDATE files
                 SET risk_score = MAX(risk_score, ?),
                     scan_summary = CASE WHEN scan_summary LIKE '%ClamAV + YARA%' OR scan_summary LIKE '%惡意程式自動隔離%' OR scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%掃描異常%' OR scan_summary LIKE '%已略過%' THEN scan_summary ELSE ? END,
                     moderation_status = CASE
                       WHEN moderation_status = 'quarantined' OR moderation_status = 'rejected' THEN moderation_status
                       WHEN scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%惡意程式自動隔離%' THEN moderation_status
                       WHEN ? = ? AND (scan_summary LIKE '%深度掃描通過%' OR scan_summary LIKE '%關鍵檔掃描通過%' OR scan_summary LIKE '%掃描通過%') THEN 'approved'
                       ELSE ? END,
                     moderation_reason = CASE
                       WHEN moderation_status = 'quarantined' OR moderation_status = 'rejected' THEN moderation_reason
                       WHEN scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%惡意程式自動隔離%' THEN moderation_reason
                       WHEN ? = ? AND (scan_summary LIKE '%深度掃描通過%' OR scan_summary LIKE '%關鍵檔掃描通過%' OR scan_summary LIKE '%掃描通過%') THEN NULL
                       ELSE ? END,
                     risk_flags = ?
                 WHERE id = ? AND deleted_at IS NULL`
              ).bind(autoMod.riskScore, nextSummary, reasonToWrite, SCAN_HOLD_REASON, statusToWrite, reasonToWrite, SCAN_HOLD_REASON, reasonToWrite, JSON.stringify(autoMod.flags), sess.fileId).run();

              if (autoMod.flags.includes('csam')) {
                await createCsamIncident(env, { fileId: sess.fileId, shareCode: sess.shareCode, filename: sess.filename, sha256: resolvedSha256, uploaderId: authUser.id, triggerSource: 'upload_ai_or_rule', actionTaken: 'auto_quarantined' });
                await logModeration(env, 'system:csam', 'file', sess.fileId, 'auto_quarantine', modReason || 'CSAM auto shield');
                await createUserNotification(env, {
                  ownerId: authUser.id, fileId: sess.fileId, shareCode: sess.shareCode, filename: sess.filename,
                  kind: 'review_rejected', title: '文件審核不通過', reason: '嚴重違規內容',
                });
                const stg = await getModerationSettings(env);
                if (stg.auto_suspend_csam_uploader) await suspendCsamUploader(env, authUser.id, modReason || 'CSAM 自動偵測');
              } else if (autoMod.status === 'quarantined') {
                await logModeration(env, 'system:auto', 'file', sess.fileId, autoMod.status, modReason || `risk=${autoMod.riskScore}`);
                await createUserNotification(env, {
                  ownerId: authUser.id, fileId: sess.fileId, shareCode: sess.shareCode, filename: sess.filename,
                  kind: 'review_rejected', title: '文件審核不通過', reason: shortNotifyReason(autoMod.flags, modReason),
                });
              } else if (autoMod.status === 'pending_review') {
                await logModeration(env, 'system:auto', 'file', sess.fileId, autoMod.status, modReason || `risk=${autoMod.riskScore}`);
                await createUserNotification(env, {
                  ownerId: authUser.id, fileId: sess.fileId, shareCode: sess.shareCode, filename: sess.filename,
                  kind: 'review_pending', title: '文件審核中', reason: shortNotifyReason(autoMod.flags, modReason),
                });
              }
            } catch (e) {
              console.error('multipart bgAuditTask error:', e?.message || e);
            }
            if (env.MALWARE_SCANNER_URL) {
              const curRow = await env.DB.prepare('SELECT scan_summary FROM files WHERE id = ?').bind(sess.fileId).first();
              const mpSkip2 = shouldSkipMalwareScan({ filename: sess.filename, mimeType: sess.mimeType, sizeBytes: sess.sizeBytes, summary: curRow?.scan_summary });
              if (!mpSkip2.skip) {
                const disp = await dispatchMalwareScan(env, url.origin, { id: sess.fileId, ownerId: authUser.id, shareCode: sess.shareCode, filename: sess.filename, mimeType: sess.mimeType, sha256: resolvedSha256, sizeBytes: sess.sizeBytes });
                if (disp.ok) {
                  await setMalwareScanLock(env, sess.fileId, sess.sizeBytes);
                  await env.DB.prepare("UPDATE files SET scan_summary = CASE WHEN scan_summary LIKE '%深度掃描通過%' OR scan_summary LIKE '%關鍵檔掃描通過%' OR scan_summary LIKE '%掃描通過%' OR scan_summary LIKE '%自動隔離%' OR scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%掃描異常%' OR scan_summary LIKE '%已略過%' THEN scan_summary ELSE ? END WHERE id = ?")
                    .bind(appendScanNote(curRow?.scan_summary, formatScanningStatusNote(sess.sizeBytes, Date.now(), false, sess.filename)), sess.fileId).run();
                } else {
                  await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?')
                    .bind(appendScanNote(curRow?.scan_summary, `ClamAV/YARA 派發失敗（${formatTimeUTC8()}，${disp.status || disp.reason || 'err'}，可手動補掃）`), sess.fileId).run();
                  await env.DB.prepare("UPDATE files SET moderation_reason = '掃描未完成，暫不公開' WHERE id = ? AND moderation_reason = ?")
                    .bind(sess.fileId, SCAN_HOLD_REASON).run();
                }
              }
            }
          })();

          const bgAuditWithNotify = bgAuditTask.then(() => sweepAdminReviewFcm(env));
          if (ctx?.waitUntil) ctx.waitUntil(bgAuditWithNotify);
          else await bgAuditWithNotify;

          return json({
            file: decorateFile({
              id: sess.fileId, share_code: sess.shareCode, filename: sess.filename, mime_type: sess.mimeType,
              size_bytes: sess.sizeBytes, tier: sess.tier, visibility: sess.visibility, max_downloads: null,
              traffic_bytes_total: 0, storage_backend: 'r2', downloads_total: 0, risk_score: 0,
              moderation_status: 'pending_review', moderation_reason: '背景安全審核中，完成前暫不公開',
              created_at: now, expires_at: expiresAt,
            }, now),
          });
        } catch (e) {
          return json({ error: '合併分片失敗：' + (e?.message || '未知錯誤') }, 500);
        }
      }

      if (method === 'POST' && path === '/api/files/multipart/abort') {
        try {
          const body = await request.json().catch(() => ({}));
          const fileId = String(body.fileId || '').trim();
          if (fileId && env.R2_BUCKET && env.BLOBS) {
            const rawSess = await env.BLOBS.get(`mp:${fileId}`);
            if (rawSess) {
              const sess = JSON.parse(rawSess);
              if (sess.ownerId === authUser.id) {
                await env.R2_BUCKET.resumeMultipartUpload(sess.storageKey, sess.uploadId).abort().catch(() => {});
                await env.BLOBS.delete(`mp:${fileId}`).catch(() => {});
              }
            }
          }
          return json({ ok: true });
        } catch {
          return json({ ok: true });
        }
      }

      if (method === 'POST' && path === '/api/files/upload') {
        try {
          const sh = await requireShieldToken(request, env, 'upload');
          if (!sh.ok) return json({ error: sh.error }, sh.status);
          const uRow = await env.DB.prepare('SELECT suspended, suspended_reason, balance_cny, cb_monthly_up_enabled, cb_monthly_up_limit, cb_block_overage_all FROM users WHERE id = ?').bind(authUser.id).first();
          if (uRow && Number(uRow.suspended || 0) === 1) {
            return json({ error: '此帳號因觸發安全防護已停權，無法上傳檔案' }, 403);
          }
          const form = await request.formData();
          const file = form.get('file');
          const tier = String(form.get('tier') || '7d');
          const visibility = String(form.get('visibility') || 'public') === 'private' ? 'private' : 'public';
          if (!file || typeof file === 'string') return json({ error: '未選擇檔案' }, 400);
          if (!STORAGE_TIERS[tier]) return json({ error: '無效的儲存週期' }, 400);

          const arrayBuffer = await file.arrayBuffer();
          const sizeBytes = arrayBuffer.byteLength;
          const filename = String(file.name || 'untitled').slice(0, 180);
          const mimeType = file.type || 'application/octet-stream';
          const sha256 = await sha256Hex(arrayBuffer);

          // Layer 1: SHA-256 Hash Blocklist
          const blocked = await env.DB.prepare('SELECT * FROM hash_blocklist WHERE sha256 = ?').bind(sha256).first();
          if (blocked) {
            if (blocked.category === 'csam') {
              await createCsamIncident(env, { fileId: null, shareCode: '', filename, sha256, uploaderId: authUser.id, triggerSource: 'upload_hash_match', actionTaken: 'auto_blocked' });
              await logModeration(env, 'system:csam', 'hash', sha256, 'upload_blocked', `使用者 ${authUser.username} 命中 CSAM 雜湊黑名單`);
              const stg = await getModerationSettings(env);
              if (stg.auto_suspend_csam_uploader) await suspendCsamUploader(env, authUser.id, '上傳命中 CSAM 黑名單');
            } else {
              await logModeration(env, 'system:policy', 'hash', sha256, 'upload_blocked', `命中黑名單 (${blocked.category})`);
            }
            return json({ error: '檔案命中安全黑名單，已自動攔截' }, 451);
          }

          const id = 'f_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          const shareCode = randomCode(6);
          const storageKey = `${authUser.id}/${id}`;
          const now = Date.now();
          const ttlDays = STORAGE_TIERS[tier].ttlDays;
          const expiresAt = ttlDays ? now + ttlDays * DAY_MS : null;

          const today = dateKeyUTC8(now);
          const month = monthKeyUTC8(now);
          const dRow = await env.DB.prepare('SELECT uploads_count FROM usage_daily WHERE owner_id = ? AND date_key = ?').bind(authUser.id, today).first();
          const currentDayUploads = Number(dRow?.uploads_count || 0);
          let addOverage = 0;

          const cbBlockAll = Number(uRow?.cb_block_overage_all || 0) === 1;
          const cbUpOn = Number(uRow?.cb_monthly_up_enabled || 0) === 1;
          const cbUpLimit = Math.max(1, Number(uRow?.cb_monthly_up_limit || PRICING.freeUploadsPerDay));
          if (cbUpOn && currentDayUploads >= cbUpLimit) {
            return json({ error: `已達您設定的每日上傳熔斷上限（${cbUpLimit} 次），本次上傳已攔截。可於計費面板調整熔斷設置。` }, 429);
          }

          const availBal = Number(uRow?.balance_cny || 0);
          let consumedPkg = null;
          if (currentDayUploads >= PRICING.freeUploadsPerDay) {
            const pkg = await env.DB.prepare(
              `SELECT * FROM packages WHERE owner_id = ? AND status = 'active' AND expires_at > ? AND uploads_used < uploads_total AND (bytes_used + ?) <= bytes_limit ORDER BY expires_at ASC LIMIT 1`
            ).bind(authUser.id, now, sizeBytes).first();
            if (pkg) consumedPkg = pkg;
            else if (cbBlockAll) {
              return json({ error: '已啟用「嚴格零超額模式」，今日免費上傳次數（60 次）已用盡且無可用組合，已自動攔截本次上傳。' }, 429);
            } else if (authUser.role !== 'admin' && availBal < PRICING.uploadOveragePrice) {
              return json({ error: `今日免費上傳次數（${PRICING.freeUploadsPerDay} 次）已用盡，且帳戶餘額不足（需至少 ¥${PRICING.uploadOveragePrice.toFixed(2)} 或購買上傳組合包），無法繼續上傳。` }, 402);
            } else {
              addOverage = 1;
            }
          }
          if (authUser.role !== 'admin' && availBal <= 0) {
            const tierRow = await env.DB.prepare(
              'SELECT COALESCE(SUM(size_bytes), 0) AS used_bytes FROM files WHERE owner_id = ? AND tier = ? AND deleted_at IS NULL'
            ).bind(authUser.id, tier).first();
            const tierUsed = Number(tierRow?.used_bytes || 0);
            if (tierUsed + sizeBytes > STORAGE_TIERS[tier].freeBytes) {
              return json({ error: `${STORAGE_TIERS[tier].label}免費儲存空間已滿，且帳戶餘額為 ¥0，請先儲值、清理檔案或改選其他週期。` }, 402);
            }
          }

          let backend;
          try {
            backend = await putBlob(env, storageKey, arrayBuffer, mimeType);
          } catch (err) {
            if (err.message === 'KV_SIZE_LIMIT') return json({ error: '檔案超過 KV 測試限制（20 MB）' }, 413);
            throw err;
          }

          if (consumedPkg) {
            const nextUsed = consumedPkg.uploads_used + 1;
            await env.DB.prepare('UPDATE packages SET uploads_used = ?, bytes_used = ?, status = ? WHERE id = ?')
              .bind(nextUsed, consumedPkg.bytes_used + sizeBytes, nextUsed >= consumedPkg.uploads_total ? 'exhausted' : 'active', consumedPkg.id).run();
          }

          // Upload-first: insert immediately as pending_review (non-public until async audit completes)
          const initSummary = env.MALWARE_SCANNER_URL ? '背景安全審核中… | ClamAV/YARA 正在派發至掃描器…' : '背景安全審核中…';
          await env.DB.batch([
            env.DB.prepare(
              `INSERT INTO files (id, share_code, owner_id, filename, mime_type, size_bytes, tier, storage_backend, storage_key, sha256, risk_score, scan_summary, moderation_status, moderation_reason, risk_flags, visibility, created_at, expires_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'pending_review', '背景安全審核中，完成前暫不公開', '[]', ?, ?, ?)`
            ).bind(id, shareCode, authUser.id, filename, mimeType, sizeBytes, tier, backend, storageKey, sha256, initSummary, visibility, now, expiresAt),
            env.DB.prepare(`INSERT INTO usage_daily (owner_id, date_key, downloads_count, uploads_count, upload_bytes, overage_uploads) VALUES (?, ?, 0, 1, ?, ?) ON CONFLICT(owner_id, date_key) DO UPDATE SET uploads_count = uploads_count + 1, upload_bytes = upload_bytes + ?, overage_uploads = COALESCE(overage_uploads, 0) + ?`).bind(authUser.id, today, sizeBytes, addOverage, sizeBytes, addOverage),
            env.DB.prepare(`INSERT INTO usage_monthly (owner_id, month_key, uploads_count, upload_bytes, overage_uploads) VALUES (?, ?, 1, ?, ?) ON CONFLICT(owner_id, month_key) DO UPDATE SET uploads_count = uploads_count + 1, upload_bytes = upload_bytes + ?, overage_uploads = overage_uploads + ?`).bind(authUser.id, month, sizeBytes, addOverage, sizeBytes, addOverage),
          ]);

          const bgAuditTask = (async () => {
            try {
              const autoMod = await runAutoModeration(env, { ownerId: authUser.id, filename, mimeType, arrayBuffer, sizeBytes, storageBackend: backend, storageKey });
              const modReason = autoMod.reasons.length ? `自動審核（風險 ${autoMod.riskScore}）：${autoMod.reasons.join('、')}` : null;
              const sgSkip = shouldSkipMalwareScan({ filename, mimeType, sizeBytes, detectedType: autoMod.detectedType, summary: autoMod.summary });
              const nextSummary = env.MALWARE_SCANNER_URL
                ? appendScanNote(autoMod.summary, sgSkip.skip ? sgSkip.note : 'ClamAV/YARA 正在派發至掃描器…')
                : autoMod.summary;

              // Only update if file wasn't already deleted or altered by malware webhook
              const holdForScan = autoMod.status === 'approved' && Boolean(env.MALWARE_SCANNER_URL) && !sgSkip.skip && isArchiveOrExecutable(filename, mimeType, autoMod.summary, autoMod.detectedType);
              const statusToWrite = holdForScan ? 'pending_review' : autoMod.status;
              const reasonToWrite = holdForScan ? SCAN_HOLD_REASON : modReason;
              await env.DB.prepare(
                `UPDATE files
                 SET risk_score = MAX(risk_score, ?),
                     scan_summary = CASE WHEN scan_summary LIKE '%ClamAV + YARA%' OR scan_summary LIKE '%惡意程式自動隔離%' OR scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%掃描異常%' OR scan_summary LIKE '%已略過%' THEN scan_summary ELSE ? END,
                     moderation_status = CASE
                       WHEN moderation_status = 'quarantined' OR moderation_status = 'rejected' THEN moderation_status
                       WHEN scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%惡意程式自動隔離%' THEN moderation_status
                       WHEN ? = ? AND (scan_summary LIKE '%深度掃描通過%' OR scan_summary LIKE '%關鍵檔掃描通過%' OR scan_summary LIKE '%掃描通過%') THEN 'approved'
                       ELSE ? END,
                     moderation_reason = CASE
                       WHEN moderation_status = 'quarantined' OR moderation_status = 'rejected' THEN moderation_reason
                       WHEN scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%惡意程式自動隔離%' THEN moderation_reason
                       WHEN ? = ? AND (scan_summary LIKE '%深度掃描通過%' OR scan_summary LIKE '%關鍵檔掃描通過%' OR scan_summary LIKE '%掃描通過%') THEN NULL
                       ELSE ? END,
                     risk_flags = ?
                 WHERE id = ? AND deleted_at IS NULL`
              ).bind(autoMod.riskScore, nextSummary, reasonToWrite, SCAN_HOLD_REASON, statusToWrite, reasonToWrite, SCAN_HOLD_REASON, reasonToWrite, JSON.stringify(autoMod.flags), id).run();

              if (autoMod.flags.includes('csam')) {
                await createCsamIncident(env, { fileId: id, shareCode, filename, sha256, uploaderId: authUser.id, triggerSource: 'upload_ai_or_rule', actionTaken: 'auto_quarantined' });
                await logModeration(env, 'system:csam', 'file', id, 'auto_quarantine', modReason || 'CSAM auto shield');
                await createUserNotification(env, {
                  ownerId: authUser.id, fileId: id, shareCode, filename,
                  kind: 'review_rejected', title: '文件審核不通過', reason: '嚴重違規內容',
                });
                const stg = await getModerationSettings(env);
                if (stg.auto_suspend_csam_uploader) await suspendCsamUploader(env, authUser.id, modReason || 'CSAM 自動偵測');
              } else if (autoMod.status === 'quarantined') {
                await logModeration(env, 'system:auto', 'file', id, autoMod.status, modReason || `risk=${autoMod.riskScore}`);
                await createUserNotification(env, {
                  ownerId: authUser.id, fileId: id, shareCode, filename,
                  kind: 'review_rejected', title: '文件審核不通過', reason: shortNotifyReason(autoMod.flags, modReason),
                });
              } else if (autoMod.status === 'pending_review') {
                await logModeration(env, 'system:auto', 'file', id, autoMod.status, modReason || `risk=${autoMod.riskScore}`);
                await createUserNotification(env, {
                  ownerId: authUser.id, fileId: id, shareCode, filename,
                  kind: 'review_pending', title: '文件審核中', reason: shortNotifyReason(autoMod.flags, modReason),
                });
              }
            } catch (e) {
              console.error('bgAuditTask error:', e?.message || e);
            }
            if (env.MALWARE_SCANNER_URL) {
              const curRow = await env.DB.prepare('SELECT scan_summary FROM files WHERE id = ?').bind(id).first();
              const sgSkip2 = shouldSkipMalwareScan({ filename, mimeType, sizeBytes, summary: curRow?.scan_summary });
              if (!sgSkip2.skip) {
                const disp = await dispatchMalwareScan(env, url.origin, { id, ownerId: authUser.id, shareCode, filename, mimeType, sha256, sizeBytes });
                if (disp.ok) {
                  await setMalwareScanLock(env, id, sizeBytes);
                  await env.DB.prepare("UPDATE files SET scan_summary = CASE WHEN scan_summary LIKE '%深度掃描通過%' OR scan_summary LIKE '%關鍵檔掃描通過%' OR scan_summary LIKE '%掃描通過%' OR scan_summary LIKE '%自動隔離%' OR scan_summary LIKE '%可疑特徵%' OR scan_summary LIKE '%掃描異常%' OR scan_summary LIKE '%已略過%' THEN scan_summary ELSE ? END WHERE id = ?")
                    .bind(appendScanNote(curRow?.scan_summary, formatScanningStatusNote(sizeBytes, Date.now(), false, filename)), id).run();
                } else {
                  await env.DB.prepare('UPDATE files SET scan_summary = ? WHERE id = ?')
                    .bind(appendScanNote(curRow?.scan_summary, `ClamAV/YARA 派發失敗（${formatTimeUTC8()}，${disp.status || disp.reason || 'err'}，可手動補掃）`), id).run();
                  await env.DB.prepare("UPDATE files SET moderation_reason = '掃描未完成，暫不公開' WHERE id = ? AND moderation_reason = ?")
                    .bind(id, SCAN_HOLD_REASON).run();
                }
              }
            }
          })();

          const bgAuditWithNotify = bgAuditTask.then(() => sweepAdminReviewFcm(env));
          if (ctx?.waitUntil) ctx.waitUntil(bgAuditWithNotify);
          else await bgAuditWithNotify;

          return json({
            file: decorateFile({
              id, share_code: shareCode, filename, mime_type: mimeType, size_bytes: sizeBytes, tier,
              visibility, max_downloads: null, traffic_bytes_total: 0,
              storage_backend: backend, downloads_total: 0, risk_score: 0,
              moderation_status: 'pending_review', moderation_reason: '背景安全審核中，完成前暫不公開',
              created_at: now, expires_at: expiresAt,
            }, now),
          });
        } catch (e) {
          return json({ error: '上傳失敗：' + (e?.message || '未知錯誤') }, 500);
        }
      }

      const delMatch = path.match(/^\/api\/files\/([A-Za-z0-9_]+)$/);
      if (method === 'DELETE' && delMatch) {
        const file = await env.DB.prepare('SELECT id, storage_backend, storage_key FROM files WHERE id = ? AND owner_id = ? AND deleted_at IS NULL')
          .bind(delMatch[1], authUser.id).first();
        if (!file) return json({ error: '找不到檔案' }, 404);
        await deleteBlob(env, file.storage_backend, file.storage_key);
        await env.DB.prepare('UPDATE files SET deleted_at = ? WHERE id = ?').bind(Date.now(), file.id).run();
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/billing/summary') {
        return json(await computeBillingSummary(env, authUser.id));
      }

      if (method === 'GET' && path === '/api/billing/circuit-breaker') {
        const now = Date.now();
        const [uRes, dRes, hRes] = await env.DB.batch([
          env.DB.prepare(
            'SELECT cb_daily_dl_enabled, cb_daily_dl_limit, cb_monthly_up_enabled, cb_monthly_up_limit, cb_daily_traffic_gb, cb_block_overage_all FROM users WHERE id = ?'
          ).bind(authUser.id),
          env.DB.prepare('SELECT downloads_count, uploads_count, download_bytes FROM usage_daily WHERE owner_id = ? AND date_key = ?').bind(authUser.id, dateKeyUTC8(now)),
          env.DB.prepare('SELECT downloads_count FROM usage_hourly WHERE owner_id = ? AND hour_key = ?').bind(authUser.id, hourKeyUTC8(now)),
        ]);
        return json({
          circuitBreaker: normalizeCircuitBreakerRow(
            uRes.results?.[0],
            Number(dRes.results?.[0]?.downloads_count || 0),
            Number(dRes.results?.[0]?.download_bytes || 0),
            Number(dRes.results?.[0]?.uploads_count || 0),
            Number(hRes.results?.[0]?.downloads_count || 0)
          ),
        });
      }

      if (method === 'POST' && path === '/api/billing/circuit-breaker') {
        try {
          const body = await request.json();
          const blockOverageAll = body.blockOverageAll ? 1 : 0;
          const dailyDlEnabled = body.dailyDlEnabled ? 1 : 0;
          const dailyDlLimit = Math.max(1, Math.min(100000, Math.floor(Number(body.dailyDlLimit || PRICING.freeDownloadsPerDay))));
          const monthlyUpEnabled = body.monthlyUpEnabled ? 1 : 0;
          const monthlyUpLimit = Math.max(1, Math.min(100000, Math.floor(Number(body.monthlyUpLimit || PRICING.freeUploadsPerMonth))));
          const rawTraffic = Number(body.dailyTrafficGb || 0);
          const dailyTrafficGb = Number.isFinite(rawTraffic) && rawTraffic > 0 ? Math.min(10000, Math.round(rawTraffic * 100) / 100) : 0;

          await env.DB.prepare(
            `UPDATE users SET
               cb_block_overage_all = ?,
               cb_daily_dl_enabled = ?,
               cb_daily_dl_limit = ?,
               cb_monthly_up_enabled = ?,
               cb_monthly_up_limit = ?,
               cb_daily_traffic_gb = ?
             WHERE id = ?`
          ).bind(blockOverageAll, dailyDlEnabled, dailyDlLimit, monthlyUpEnabled, monthlyUpLimit, dailyTrafficGb, authUser.id).run();

          return json({ ok: true, summary: await computeBillingSummary(env, authUser.id) });
        } catch {
          return json({ error: '儲存熔斷設置失敗' }, 400);
        }
      }

      if (method === 'POST' && path === '/api/orders') {
        await expireStalePendingOrders(env);
        try {
          const body = await request.json();
          const requested = String(body.itemType || 'package');
          const itemCode = String(body.itemCode || '');
          let itemType = requested;
          let storedCode = itemCode;
          let itemName = '';
          let amountCny = 0;
          let paymentNote = '請於 2 小時內完成付款，微信支付備註請寫訂單號以幫助確認。';

          if (requested === 'prepaid') {
            const parsed = parsePrepaidAmount(body.amountCny);
            if (parsed.error) return json({ error: parsed.error }, 400);
            itemType = 'prepaid';
            storedCode = 'custom';
            itemName = '預充值自定義金額';
            amountCny = parsed.amountCny;
            paymentNote = '請於 2 小時內完成付款，微信支付備註請寫訂單號以幫助確認。';
          } else if (requested === 'overage') {
            itemType = 'overage';
            storedCode = itemCode || 'overage';
            const summary = await computeBillingSummary(env, authUser.id);
            amountCny = Math.max(0.01, Number(body.amountCny || summary.totals.pendingOverageTotalCny || 0));
            if (!Number.isFinite(amountCny)) return json({ error: '無效的結算金額' }, 400);
            itemName = '超額用量結算';
            paymentNote = '請於 2 小時內完成付款，微信支付備註請寫訂單號以幫助確認。';
          } else if (requested === 'package') {
            const pack = PACKAGES[itemCode];
            if (!pack) return json({ error: '無效的計費組合' }, 400);
            itemName = pack.name;
            amountCny = pack.priceCny;
            paymentNote = '請於 2 小時內完成付款，微信支付備註請寫訂單號以幫助確認。';
          } else {
            return json({ error: '無效的訂單類型' }, 400);
          }

          const id = 'ord_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
          const orderNo = 'WD' + dateKeyUTC8().replace(/-/g, '') + randomCode(6);
          const now = Date.now();
          const payMode = String(body.paymentMethod || (itemType === 'overage' ? 'balance' : 'online'));

          if (payMode === 'balance' && (itemType === 'package' || itemType === 'overage')) {
            const avail = await getUserBalance(env, authUser.id);
            if (avail < amountCny) {
              return json({ error: `帳戶餘額不足（目前 ¥${avail.toFixed(2)}，需 ¥${amountCny.toFixed(2)}）`, code: 'INSUFFICIENT_BALANCE', balanceCny: avail, requiredCny: amountCny }, 402);
            }
            const nextBal = await adjustUserBalance(env, authUser.id, -amountCny, itemType, orderNo, itemName);
            await env.DB.prepare(
              "INSERT INTO orders (id, order_no, owner_id, item_type, item_code, item_name, amount_cny, payment_method, status, created_at, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'balance', 'paid', ?, ?)"
            ).bind(id, orderNo, authUser.id, itemType, storedCode, itemName, amountCny, now, now).run();

            if (itemType === 'package' && PACKAGES[storedCode]) {
              const p = PACKAGES[storedCode];
              const pkgId = 'pkg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
              await env.DB.prepare(
                "INSERT INTO packages (id, owner_id, pack_code, pack_name, uploads_total, uploads_used, bytes_limit, bytes_used, price_cny, purchased_at, expires_at, status) VALUES (?, ?, ?, ?, ?, 0, ?, 0, ?, ?, ?, 'active')"
              ).bind(pkgId, authUser.id, p.code, p.name, p.uploads, p.bytesLimit, p.priceCny, now, now + p.validDays * DAY_MS).run();
            } else if (itemType === 'overage') {
              await env.DB.batch([
                env.DB.prepare('UPDATE usage_daily SET overage_uploads = 0 WHERE owner_id = ? AND date_key = ?').bind(authUser.id, dateKeyUTC8(now)),
                env.DB.prepare('UPDATE usage_monthly SET overage_uploads = 0 WHERE owner_id = ? AND month_key = ?').bind(authUser.id, monthKeyUTC8(now)),
              ]);
            }
            const order = await getOrderForOwner(env, authUser.id, orderNo);
            return json({ order, paidByBalance: true, balanceCny: nextBal });
          }

          await env.DB.prepare("INSERT INTO orders (id, order_no, owner_id, item_type, item_code, item_name, amount_cny, payment_method, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'wechat', 'pending', ?)")
            .bind(id, orderNo, authUser.id, itemType, storedCode, itemName, amountCny, now).run();
          const order = await getOrderForOwner(env, authUser.id, orderNo);
          void pushAdminFcm(env, { type: 'order', title: '新待支付訂單', body: String((order && order.order_no) || ''), data: { orderNo: String((order && order.order_no) || '') } });
        return json({ order, payment: { connected: true, note: paymentNote } });
        } catch {
          return json({ error: '建立訂單失敗' }, 400);
        }
      }

      const confirmMatch = path.match(/^\/api\/orders\/([A-Za-z0-9]+)\/confirm$/);
      if (method === 'POST' && confirmMatch) {
        return json({ error: '請完成付款並等待系統或管理員確認入帳' }, 403);
      }

      const orderMatch = path.match(/^\/api\/orders\/([A-Za-z0-9]+)$/);
      if (method === 'GET' && orderMatch) {
        await expireStalePendingOrders(env);
        const order = await getOrderForOwner(env, authUser.id, orderMatch[1]);
        if (!order) return json({ error: '找不到訂單' }, 404);
        return json({ order });
      }

      const retainMatch = path.match(/^\/api\/files\/([A-Za-z0-9_]+)\/retain$/);
      if (method === 'POST' && retainMatch) {
        await expireStalePendingOrders(env);
        const file = await env.DB.prepare(
          'SELECT id, filename, size_bytes, tier, expires_at, deleted_at FROM files WHERE id = ? AND owner_id = ? AND deleted_at IS NULL'
        ).bind(retainMatch[1], authUser.id).first();
        if (!file) return json({ error: '找不到檔案' }, 404);
        const quote = retainQuote(file);
        if (!quote) return json({ error: '永久檔案沒有到期日，不需要充值保留' }, 400);
        const life = fileLifecycle(file);
        if (life.phase === 'purge') return json({ error: '此檔案已超過緩衝期，無法再保留' }, 410);
        const existing = await env.DB.prepare(
          "SELECT order_no FROM orders WHERE owner_id = ? AND file_id = ? AND item_type = 'retain' AND status = 'pending' ORDER BY created_at DESC LIMIT 1"
        ).bind(authUser.id, file.id).first();
        if (existing) {
          const order = await getOrderForOwner(env, authUser.id, existing.order_no);
          return json({ order, quote, alreadyPending: true, payment: { connected: false, note: quote.note } });
        }
        const id = 'ord_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
        const orderNo = 'WD' + dateKeyUTC8().replace(/-/g, '') + randomCode(6);
        const now = Date.now();
        const itemName = `充值保留 · 延長 ${quote.days} 天`;
        await env.DB.prepare(
          "INSERT INTO orders (id, order_no, owner_id, item_type, item_code, item_name, amount_cny, payment_method, status, created_at, file_id) VALUES (?, ?, ?, 'retain', ?, ?, ?, 'pending', 'pending', ?, ?)"
        ).bind(id, orderNo, authUser.id, file.tier, itemName, quote.amountCny, now, file.id).run();
        const order = await getOrderForOwner(env, authUser.id, orderNo);
        void pushAdminFcm(env, { type: 'order', title: '新待支付訂單', body: String((order && order.order_no) || ''), data: { orderNo: String((order && order.order_no) || '') } });
        return json({ order, quote, payment: { connected: false, note: quote.note } });
      }

      return json({ error: 'Not Found' }, 404);
    }

    return new Response(INDEX_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(Promise.all([purgeExpiredFiles(env), expireStalePendingOrders(env, true)]));
  },

  async email(message, env, _ctx) {
    try {
      const rawFrom = String(message.from || '').trim();
      const parsed = canonicalizePersonalEmail(rawFrom);
      if (!parsed.ok) {
        void bumpAdminCounter(env, 'human_verify_failed'); message.setReject('Only personal email providers (Gmail, iCloud, Outlook, QQ, 163, Yahoo, Proton, etc.) are accepted.');
        return;
      }

      const authResults = String(message.headers.get('authentication-results') || '').toLowerCase();
      if (authResults.includes('spf=fail') && authResults.includes('dkim=fail')) {
        void bumpAdminCounter(env, 'human_verify_failed'); message.setReject('Sender authentication failed.');
        return;
      }

      const rawSubject = message.headers.get('subject') || '';
      const username = decodeMimeHeader(rawSubject).trim().slice(0, 40);
      if (username.length < 2 || /[\u0000-\u001f]/.test(username)) {
        void bumpAdminCounter(env, 'human_verify_failed'); message.setReject('Email subject must be the exact username you are registering (at least 2 characters).');
        return;
      }

      const existingVer = await env.DB.prepare(
        'SELECT status FROM email_verifications WHERE canonical_email = ?'
      ).bind(parsed.canonicalEmail).first();
      if (existingVer && existingVer.status === 'consumed') {
        void bumpAdminCounter(env, 'human_verify_failed'); message.setReject('This email address has already been used to verify a registration.');
        return;
      }

      if (await isEmailAlreadyUsedInUsers(env, parsed.canonicalEmail, parsed.rawEmail)) {
        void bumpAdminCounter(env, 'human_verify_failed'); message.setReject('This email address is already linked to a registered account.');
        return;
      }

      const now = Date.now();
      await env.DB.prepare(
        `INSERT INTO email_verifications (canonical_email, raw_email, username, status, verified_at, subject_raw)
         VALUES (?, ?, ?, 'verified', ?, ?)
         ON CONFLICT(canonical_email) DO UPDATE SET
           raw_email = excluded.raw_email,
           username = excluded.username,
           verified_at = excluded.verified_at,
           subject_raw = excluded.subject_raw
         WHERE status != 'consumed'`
      ).bind(parsed.canonicalEmail, parsed.rawEmail, username, now, String(rawSubject).slice(0, 200)).run();
    } catch (err) {
      console.error('email verify error:', err);
    }
  },
};

export default {
  async fetch(request, env, ctx) {
    const response = await driveWorkerHandlers.fetch(request, env, ctx);
    try {
      const m = request.method;
      if (m !== 'GET' && m !== 'HEAD' && m !== 'OPTIONS') {
        ctx.waitUntil(sweepAdminReviewFcm(env));
      }
    } catch {}
    return response;
  },
  scheduled(event, env, ctx) {
    return driveWorkerHandlers.scheduled(event, env, ctx);
  },
  email(message, env, ctx) {
    return driveWorkerHandlers.email(message, env, ctx);
  },
};
