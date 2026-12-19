import { INDEX_HTML, STYLES_CSS, APP_JS } from './assets.js';

const GB = 1024 * 1024 * 1024;
const DAY_MS = 24 * 60 * 60 * 1000;

const STORAGE_TIERS = {
  perm: { label: '永久免費', freeBytes: 5 * GB, ttlDays: null },
  '30d': { label: '30天免費', freeBytes: 15 * GB, ttlDays: 30 },
  '7d': { label: '7天免費', freeBytes: 30 * GB, ttlDays: 7 },
};

const PACKAGES = {
  small: { code: 'small', name: '小檔組合', uploads: 200, bytesLimit: 25 * GB, validDays: 31, priceCny: 10 },
  standard: { code: 'standard', name: '常用組合', uploads: 500, bytesLimit: 50 * GB, validDays: 31, priceCny: 20 },
  large: { code: 'large', name: '大檔組合', uploads: 30, bytesLimit: 50 * GB, validDays: 31, priceCny: 8 },
};

const PRICING = {
  storageOveragePerGbPerDay: 0.02,
  freeDownloadsPerDay: 100,
  downloadOverageBlock: 100,
  downloadOveragePrice: 0.5,
  freeUploadsPerMonth: 200,
  uploadOverageBlock: 10,
  uploadOveragePrice: 1.1,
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

const DEFAULT_SETTINGS = {
  auto_quarantine_score: 80,
  auto_review_score: 40,
  report_auto_hold_threshold: 2,
  auto_hold_executables: 1,
  repeat_offender_boost: 30,
  csam_auto_quarantine: 1,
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
  return {
    ...row,
    lifecycle: life.phase,
    downloadable: life.downloadable,
    grace_ends_at: life.graceEndsAt || null,
    purge_at: life.purgeAt || null,
  };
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
    note: `價格為既有超額儲存單價 ¥${PRICING.storageOveragePerGbPerDay}/GB/日 × 檔案大小 × 原週期 ${tier.ttlDays} 天，最低 ¥${RETAIN_MIN_PRICE_CNY}。官方收款尚未開通，訂單會維持待支付，不會延長此檔案，也不會發放上傳組合。`,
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
  return { id, incident_no: incidentNo };
}

async function getModerationSettings(env) {
  const out = { ...DEFAULT_SETTINGS };
  try {
    const rows = await env.DB.prepare('SELECT key, value FROM moderation_settings').all();
    for (const r of rows.results || []) {
      if (r.key in out) out[r.key] = Number(r.value);
    }
  } catch {}
  return out;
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

  if (isPE || isELF || isMachO) {
    if (safeMediaExts.has(ext)) {
      score += 75;
      findings.push({ flag: 'spoofed_ext', reason: `偵測到偽裝可執行檔 (${detectedType} 偽裝為 .${ext})` });
    } else {
      score += 45;
      findings.push({ flag: 'malware', reason: `二進位可執行檔自動提審 (${detectedType})` });
    }
  } else if (execExts.has(ext) || isShebang) {
    score += 45;
    findings.push({ flag: 'malware', reason: `腳本或可執行檔副檔名 (.${ext || 'script'})` });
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

async function runAutoModeration(env, { ownerId, filename, mimeType, arrayBuffer }) {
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

  return {
    status,
    riskScore,
    flags: Array.from(flags),
    reasons,
    summary: JSON.stringify({
      detectedType: magic.detectedType,
      score: riskScore,
      layers: ['sha256_hash', 'magic_bytes', 'obfuscation_text_rules', 'uploader_trust'],
      reasons,
    }),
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

async function prepaidSummary(env, ownerId) {
  const rows = await env.DB.prepare(
    `SELECT status, COUNT(*) AS cnt, COALESCE(SUM(amount_cny), 0) AS total
     FROM orders WHERE owner_id = ? AND item_type = 'prepaid' GROUP BY status`
  ).bind(ownerId).all();
  const summary = {
    minCny: PREPAID_MIN_CNY,
    maxCny: PREPAID_MAX_CNY,
    pendingCount: 0,
    pendingAmountCny: 0,
    paidCount: 0,
    paidAmountCny: 0,
  };
  for (const r of rows.results || []) {
    const count = Number(r.cnt || 0);
    const total = Number(r.total || 0);
    if (r.status === 'paid') {
      summary.paidCount += count;
      summary.paidAmountCny += total;
    } else {
      summary.pendingCount += count;
      summary.pendingAmountCny += total;
    }
  }
  summary.pendingAmountCny = Number(summary.pendingAmountCny.toFixed(2));
  summary.paidAmountCny = Number(summary.paidAmountCny.toFixed(2));
  const recentRows = await env.DB.prepare(
    `${ORDER_WITH_FILE_SQL} WHERE o.owner_id = ? AND o.item_type = 'prepaid' ORDER BY o.created_at DESC LIMIT 8`
  ).bind(ownerId).all();
  summary.recent = (recentRows.results || []).map(presentOrder);
  return summary;
}

async function computeBillingSummary(env, ownerId) {
  const now = Date.now();
  const today = dateKeyUTC8(now);
  const month = monthKeyUTC8(now);

  const storageRows = await env.DB.prepare(
    `SELECT tier, COALESCE(SUM(size_bytes), 0) AS total_bytes, COUNT(*) AS file_count
     FROM files
     WHERE owner_id = ? AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?)
     GROUP BY tier`
  ).bind(ownerId, now - GRACE_BUFFER_MS).all();

  const tierMap = { perm: { bytes: 0, count: 0 }, '30d': { bytes: 0, count: 0 }, '7d': { bytes: 0, count: 0 } };
  for (const r of storageRows.results || []) {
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

  const dailyRow = await env.DB.prepare('SELECT downloads_count, uploads_count, upload_bytes FROM usage_daily WHERE owner_id = ? AND date_key = ?')
    .bind(ownerId, today).first();
  const downloadsToday = Number(dailyRow?.downloads_count || 0);
  const downloadsOverage = Math.max(0, downloadsToday - PRICING.freeDownloadsPerDay);
  const downloadsOverageCostCny = downloadsOverage > 0 ? Number((Math.ceil(downloadsOverage / PRICING.downloadOverageBlock) * PRICING.downloadOveragePrice).toFixed(2)) : 0;

  const monthlyRow = await env.DB.prepare('SELECT uploads_count, upload_bytes, overage_uploads FROM usage_monthly WHERE owner_id = ? AND month_key = ?')
    .bind(ownerId, month).first();
  const uploadsMonth = Number(monthlyRow?.uploads_count || 0);
  const uploadBytesMonth = Number(monthlyRow?.upload_bytes || 0);
  const uploadsOverageCount = Number(monthlyRow?.overage_uploads || 0);
  const uploadsOverageCostCny = uploadsOverageCount > 0 ? Number((Math.ceil(uploadsOverageCount / PRICING.uploadOverageBlock) * PRICING.uploadOveragePrice).toFixed(2)) : 0;

  const trendDates = [];
  for (let i = 6; i >= 0; i--) trendDates.push(dateKeyUTC8(now - i * DAY_MS));
  const trendRows = await env.DB.prepare('SELECT date_key, downloads_count, uploads_count FROM usage_daily WHERE owner_id = ? AND date_key >= ? ORDER BY date_key ASC')
    .bind(ownerId, trendDates[0]).all();
  const trendMap = {};
  for (const r of trendRows.results || []) trendMap[r.date_key] = { downloads: Number(r.downloads_count || 0), uploads: Number(r.uploads_count || 0) };
  const trend7d = trendDates.map((d) => ({ date: d, short: d.slice(5), downloads: trendMap[d]?.downloads || 0, uploads: trendMap[d]?.uploads || 0 }));

  await env.DB.prepare("UPDATE packages SET status = 'expired' WHERE owner_id = ? AND status = 'active' AND expires_at <= ?").bind(ownerId, now).run();
  const pkgRows = await env.DB.prepare('SELECT * FROM packages WHERE owner_id = ? ORDER BY purchased_at DESC LIMIT 20').bind(ownerId).all();
  const orders = await listOrdersForOwner(env, ownerId);
  const prepaid = await prepaidSummary(env, ownerId);

  const estimatedDailyCny = Number((storageDailyCostCny + downloadsOverageCostCny).toFixed(2));
  const pendingOverageTotalCny = Number((storageDailyCostCny + downloadsOverageCostCny + uploadsOverageCostCny).toFixed(2));

  return {
    today, month, storageBackend: env.R2_BUCKET ? 'r2' : 'kv',
    storage: { totalUsedBytes: totalStorageBytes, totalFreeBytes: 50 * GB, overageBytes: totalOverageBytes, dailyCostCny: storageDailyCostCny, tiers },
    downloads: { today: downloadsToday, freePerDay: PRICING.freeDownloadsPerDay, overageCount: downloadsOverage, costCny: downloadsOverageCostCny },
    uploads: { month: uploadsMonth, bytesMonth: uploadBytesMonth, freePerMonth: PRICING.freeUploadsPerMonth, overageCount: uploadsOverageCount, costCny: uploadsOverageCostCny },
    totals: { estimatedDailyCny, pendingOverageTotalCny },
    trend7d,
    packages: pkgRows.results || [],
    orders,
    prepaid,
    catalog: Object.values(PACKAGES),
    pricing: PRICING,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === 'GET' && path === '/styles.css') {
      return new Response(STYLES_CSS, { headers: { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
    }
    if (method === 'GET' && path === '/app.js') {
      return new Response(APP_JS, { headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
    }
    if (method === 'GET' && path === '/api/health') {
      return json({ ok: true, storage: env.R2_BUCKET ? 'r2' : 'kv', domain: url.hostname });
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
        const [qPending, qQuar, rOpen, cPend, rRules, hCnt, fTotal] = await env.DB.batch([
          env.DB.prepare("SELECT COUNT(*) AS c FROM files WHERE deleted_at IS NULL AND moderation_status = 'pending_review'"),
          env.DB.prepare("SELECT COUNT(*) AS c FROM files WHERE deleted_at IS NULL AND moderation_status = 'quarantined'"),
          env.DB.prepare("SELECT COUNT(*) AS c FROM reports WHERE status IN ('open', 'reviewing')"),
          env.DB.prepare("SELECT COUNT(*) AS c FROM csam_incidents WHERE compliance_status = 'pending_report'"),
          env.DB.prepare('SELECT COUNT(*) AS c FROM moderation_rules WHERE enabled = 1'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM hash_blocklist'),
          env.DB.prepare('SELECT COUNT(*) AS c FROM files WHERE deleted_at IS NULL'),
        ]);
        const settings = await getModerationSettings(env);
        return json({
          storageBackend: env.R2_BUCKET ? 'r2' : 'kv',
          authMethod: admin.method,
          pendingReview: Number(qPending.results?.[0]?.c || 0),
          quarantined: Number(qQuar.results?.[0]?.c || 0),
          openReports: Number(rOpen.results?.[0]?.c || 0),
          pendingCsam: Number(cPend.results?.[0]?.c || 0),
          activeRules: Number(rRules.results?.[0]?.c || 0),
          blockedHashes: Number(hCnt.results?.[0]?.c || 0),
          totalFiles: Number(fTotal.results?.[0]?.c || 0),
          settings,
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
        return json({ ok: true, settings: await getModerationSettings(env) });
      }

      // Batch Re-Scan active approved files against current hash_blocklist & rules
      if (method === 'POST' && path === '/api/admin/rescan') {
        const settings = await getModerationSettings(env);
        const [filesRes, rulesRes, hashRes] = await env.DB.batch([
          env.DB.prepare("SELECT id, share_code, owner_id, filename, sha256 FROM files WHERE deleted_at IS NULL AND moderation_status = 'approved' LIMIT 500"),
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
        await logModeration(env, admin.actor, 'system', 'rescan', 'completed', `掃描 ${(filesRes.results || []).length} 檔，攔截 ${flaggedCount} 檔`);
        return json({ ok: true, scanned: (filesRes.results || []).length, flagged: flaggedCount });
      }

      if (method === 'GET' && path === '/api/admin/queue') {
        const statusFilter = url.searchParams.get('status') || 'attention';
        let sql = `SELECT f.id, f.share_code, f.filename, f.mime_type, f.size_bytes, f.tier, f.sha256, f.risk_score, f.moderation_status, f.moderation_reason, f.risk_flags, f.created_at, u.username AS owner_name
                   FROM files f LEFT JOIN users u ON f.owner_id = u.id
                   WHERE f.deleted_at IS NULL`;
        if (statusFilter === 'attention') sql += " AND f.moderation_status IN ('quarantined', 'pending_review')";
        else if (['approved', 'pending_review', 'quarantined'].includes(statusFilter)) sql += ` AND f.moderation_status = '${statusFilter}'`;
        sql += " ORDER BY CASE f.moderation_status WHEN 'quarantined' THEN 1 WHEN 'pending_review' THEN 2 ELSE 3 END, f.risk_score DESC, f.created_at DESC LIMIT 80";
        const rows = await env.DB.prepare(sql).all();
        return json({ files: rows.results || [] });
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
          await env.DB.prepare("UPDATE files SET moderation_status = 'approved', moderation_reason = ? WHERE id = ?")
            .bind(reason || '管理員審核通過', fileId).run();
          await env.DB.prepare("UPDATE reports SET status = 'dismissed', resolution_note = ?, resolved_at = ? WHERE file_id = ? AND status IN ('open', 'reviewing')")
            .bind(reason || '審核通過放行', now, fileId).run();
        } else if (action === 'quarantine') {
          await env.DB.prepare("UPDATE files SET moderation_status = 'quarantined', moderation_reason = ? WHERE id = ?")
            .bind(reason || '管理員手動隔離', fileId).run();
        } else if (action === 'reject' || action === 'reject_and_block_hash') {
          await deleteBlob(env, file.storage_backend, file.storage_key);
          await env.DB.prepare("UPDATE files SET moderation_status = 'rejected', moderation_reason = ?, deleted_at = ? WHERE id = ?")
            .bind(reason || '管理員下架刪除', now, fileId).run();
          await env.DB.prepare("UPDATE reports SET status = 'resolved', resolution_note = ?, resolved_at = ? WHERE file_id = ? AND status IN ('open', 'reviewing')")
            .bind(reason || '已下架移除檔案', now, fileId).run();
          if (action === 'reject_and_block_hash' && file.sha256) {
            const cat = (file.risk_flags || '').includes('csam') ? 'csam' : 'illegal';
            await env.DB.prepare('INSERT OR REPLACE INTO hash_blocklist (sha256, category, source, note, added_by, created_at) VALUES (?, ?, ?, ?, ?, ?)')
              .bind(file.sha256, cat, 'auto_quarantine', reason || file.filename, admin.actor, now).run();
          }
        } else {
          return json({ error: '無效的審核動作' }, 400);
        }

        await logModeration(env, admin.actor, 'file', fileId, action, reason || file.filename);
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/admin/reports') {
        const rows = await env.DB.prepare(
          `SELECT r.*, f.filename, f.moderation_status
           FROM reports r LEFT JOIN files f ON r.file_id = f.id
           ORDER BY CASE r.status WHEN 'open' THEN 1 WHEN 'reviewing' THEN 2 ELSE 3 END,
                    CASE r.priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 ELSE 3 END,
                    r.created_at DESC LIMIT 100`
        ).all();
        return json({ reports: rows.results || [] });
      }

      const rptResolveMatch = path.match(/^\/api\/admin\/reports\/([A-Za-z0-9_]+)\/resolve$/);
      if (method === 'POST' && rptResolveMatch) {
        const rptId = rptResolveMatch[1];
        const body = await request.json();
        const status = ['reviewing', 'resolved', 'dismissed'].includes(body.status) ? body.status : 'resolved';
        const note = String(body.resolution_note || '').trim().slice(0, 300);
        await env.DB.prepare('UPDATE reports SET status = ?, resolution_note = ?, resolved_at = ? WHERE id = ?')
          .bind(status, note, status === 'reviewing' ? null : Date.now(), rptId).run();
        await logModeration(env, admin.actor, 'report', rptId, status, note);
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/api/admin/csam') {
        const [inc, bl] = await env.DB.batch([
          env.DB.prepare('SELECT * FROM csam_incidents ORDER BY created_at DESC LIMIT 60'),
          env.DB.prepare('SELECT * FROM hash_blocklist ORDER BY created_at DESC LIMIT 100'),
        ]);
        return json({ incidents: inc.results || [], blocklist: bl.results || [] });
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

      return json({ error: 'Not Found' }, 404);
    }

    // -------------------------------------------------------------------------
    // User auth: password (PBKDF2) + Google OAuth authorization code
    // -------------------------------------------------------------------------
    if (method === 'POST' && path === '/api/auth/register') {
      if (!env.AUTH_SECRET) return json({ error: '伺服器尚未設定 AUTH_SECRET，暫時無法註冊' }, 503);
      try {
        const body = await request.json();
        const username = String(body.username || '').trim().slice(0, 40);
        const email = String(body.email || '').trim().slice(0, 120);
        const password = String(body.password || '');
        if (username.length < 2) return json({ error: '請輸入至少 2 個字元的帳號名稱' }, 400);
        if (/[\u0000-\u001f]/.test(username)) return json({ error: '帳號名稱含有不允許的字元' }, 400);
        if (password.length < PASSWORD_MIN_LENGTH) return json({ error: `密碼至少需要 ${PASSWORD_MIN_LENGTH} 個字元` }, 400);
        if (password.length > 200) return json({ error: '密碼過長' }, 400);
        const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
        if (existing) return json({ error: '此帳號名稱已被使用' }, 409);
        const id = 'u_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        const now = Date.now();
        const passwordHash = await hashPassword(password);
        await env.DB.prepare(
          "INSERT INTO users (id, username, email, role, created_at, password_hash, auth_provider) VALUES (?, ?, ?, 'user', ?, ?, 'password')"
        ).bind(id, username, email, now, passwordHash).run();
        const user = { id, username, email, role: 'user', auth_provider: 'password', created_at: now };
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
    // Public Download & Share Endpoints (NO account required)
    // -------------------------------------------------------------------------
    const shareMatch = path.match(/^\/api\/share\/([A-Za-z0-9]+)$/);
    if (method === 'GET' && shareMatch) {
      const code = shareMatch[1].toUpperCase();
      const file = await env.DB.prepare(
        'SELECT id, share_code, filename, mime_type, size_bytes, tier, downloads_total, moderation_status, created_at, expires_at FROM files WHERE share_code = ? AND deleted_at IS NULL'
      ).bind(code).first();
      if (!file) return json({ error: '找不到此檔案或連結已失效' }, 404);
      if (file.moderation_status === 'quarantined' || file.moderation_status === 'rejected') return json({ error: '此檔案因違反安全與合規政策，已停止存取' }, 451);
      if (file.moderation_status === 'pending_review') return json({ error: '此檔案正在審核中，暫時無法提取' }, 423);
      const shareBlocked = expiryBlockResponse(file);
      if (shareBlocked) return shareBlocked;
      return json({ file: decorateFile(file) });
    }

    const dlMatch = path.match(/^\/api\/download\/([A-Za-z0-9]+)$/);
    if (method === 'GET' && dlMatch) {
      const code = dlMatch[1].toUpperCase();
      const file = await env.DB.prepare('SELECT * FROM files WHERE share_code = ? AND deleted_at IS NULL').bind(code).first();
      if (!file) return json({ error: '找不到檔案' }, 404);
      if (file.moderation_status === 'quarantined' || file.moderation_status === 'rejected') return json({ error: '此檔案已被限制存取' }, 451);
      if (file.moderation_status === 'pending_review') return json({ error: '此檔案正在審核中' }, 423);
      const dlBlocked = expiryBlockResponse(file);
      if (dlBlocked) return dlBlocked;

      const blob = await getBlob(env, file.storage_backend, file.storage_key);
      if (!blob) return json({ error: '檔案內容遺失' }, 404);

      const today = dateKeyUTC8();
      await env.DB.batch([
        env.DB.prepare('UPDATE files SET downloads_total = downloads_total + 1 WHERE id = ?').bind(file.id),
        env.DB.prepare(`INSERT INTO usage_daily (owner_id, date_key, downloads_count, uploads_count, upload_bytes) VALUES (?, ?, 1, 0, 0) ON CONFLICT(owner_id, date_key) DO UPDATE SET downloads_count = downloads_count + 1`).bind(file.owner_id, today),
      ]);

      return new Response(blob, {
        status: 200,
        headers: {
          'Content-Type': file.mime_type || 'application/octet-stream',
          'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
          'Content-Length': String(file.size_bytes),
          'Cache-Control': 'private, no-store',
        },
      });
    }

    // -------------------------------------------------------------------------
    // Authenticated Standard User Endpoints
    // -------------------------------------------------------------------------
    if (path.startsWith('/api/')) {
      if (!env.AUTH_SECRET) return json({ error: '伺服器尚未設定 AUTH_SECRET' }, 503);
      const authUser = await requireUser(request, env);
      if (!authUser) return json({ error: '請先登入帳號' }, 401);

      if (method === 'GET' && path === '/api/files') {
        const now = Date.now();
        const rows = await env.DB.prepare(
          `SELECT id, share_code, filename, mime_type, size_bytes, tier, storage_backend, downloads_total, risk_score, moderation_status, moderation_reason, created_at, expires_at
           FROM files WHERE owner_id = ? AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?) ORDER BY created_at DESC`
        ).bind(authUser.id, now - GRACE_BUFFER_MS).all();
        return json({ files: (rows.results || []).map((f) => decorateFile(f, now)) });
      }

      if (method === 'POST' && path === '/api/files/upload') {
        try {
          const form = await request.formData();
          const file = form.get('file');
          const tier = String(form.get('tier') || '7d');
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
            } else {
              await logModeration(env, 'system:policy', 'hash', sha256, 'upload_blocked', `命中黑名單 (${blocked.category})`);
            }
            return json({ error: '檔案命中安全黑名單，已自動攔截' }, 451);
          }

          // Layers 2-4: Automated Multi-Layer Screening
          const autoMod = await runAutoModeration(env, { ownerId: authUser.id, filename, mimeType, arrayBuffer });

          const id = 'f_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          const shareCode = randomCode(6);
          const storageKey = `${authUser.id}/${id}`;
          const now = Date.now();
          const ttlDays = STORAGE_TIERS[tier].ttlDays;
          const expiresAt = ttlDays ? now + ttlDays * DAY_MS : null;

          let backend;
          try {
            backend = await putBlob(env, storageKey, arrayBuffer, mimeType);
          } catch (err) {
            if (err.message === 'KV_SIZE_LIMIT') return json({ error: '檔案超過 KV 測試限制（20 MB）' }, 413);
            throw err;
          }

          const today = dateKeyUTC8(now);
          const month = monthKeyUTC8(now);
          const mRow = await env.DB.prepare('SELECT uploads_count FROM usage_monthly WHERE owner_id = ? AND month_key = ?').bind(authUser.id, month).first();
          const currentMonthUploads = Number(mRow?.uploads_count || 0);
          let addOverage = 0;

          if (currentMonthUploads >= PRICING.freeUploadsPerMonth) {
            const pkg = await env.DB.prepare(
              `SELECT * FROM packages WHERE owner_id = ? AND status = 'active' AND expires_at > ? AND uploads_used < uploads_total AND (bytes_used + ?) <= bytes_limit ORDER BY expires_at ASC LIMIT 1`
            ).bind(authUser.id, now, sizeBytes).first();
            if (pkg) {
              const nextUsed = pkg.uploads_used + 1;
              await env.DB.prepare('UPDATE packages SET uploads_used = ?, bytes_used = ?, status = ? WHERE id = ?')
                .bind(nextUsed, pkg.bytes_used + sizeBytes, nextUsed >= pkg.uploads_total ? 'exhausted' : 'active', pkg.id).run();
            } else {
              addOverage = 1;
            }
          }

          const modReason = autoMod.reasons.length ? `自動審核（風險 ${autoMod.riskScore}）：${autoMod.reasons.join('、')}` : null;

          await env.DB.batch([
            env.DB.prepare(
              `INSERT INTO files (id, share_code, owner_id, filename, mime_type, size_bytes, tier, storage_backend, storage_key, sha256, risk_score, scan_summary, moderation_status, moderation_reason, risk_flags, created_at, expires_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            ).bind(id, shareCode, authUser.id, filename, mimeType, sizeBytes, tier, backend, storageKey, sha256, autoMod.riskScore, autoMod.summary, autoMod.status, modReason, JSON.stringify(autoMod.flags), now, expiresAt),
            env.DB.prepare(`INSERT INTO usage_daily (owner_id, date_key, downloads_count, uploads_count, upload_bytes) VALUES (?, ?, 0, 1, ?) ON CONFLICT(owner_id, date_key) DO UPDATE SET uploads_count = uploads_count + 1, upload_bytes = upload_bytes + ?`).bind(authUser.id, today, sizeBytes, sizeBytes),
            env.DB.prepare(`INSERT INTO usage_monthly (owner_id, month_key, uploads_count, upload_bytes, overage_uploads) VALUES (?, ?, 1, ?, ?) ON CONFLICT(owner_id, month_key) DO UPDATE SET uploads_count = uploads_count + 1, upload_bytes = upload_bytes + ?, overage_uploads = overage_uploads + ?`).bind(authUser.id, month, sizeBytes, addOverage, sizeBytes, addOverage),
          ]);

          if (autoMod.flags.includes('csam')) {
            await createCsamIncident(env, { fileId: id, shareCode, filename, sha256, uploaderId: authUser.id, triggerSource: 'upload_rule_match', actionTaken: 'auto_quarantined' });
            await logModeration(env, 'system:csam', 'file', id, 'auto_quarantine', modReason || 'CSAM auto rule');
          } else if (autoMod.status !== 'approved') {
            await logModeration(env, 'system:auto', 'file', id, autoMod.status, modReason || `risk=${autoMod.riskScore}`);
          }

          return json({
            file: decorateFile({
              id, share_code: shareCode, filename, mime_type: mimeType, size_bytes: sizeBytes, tier,
              storage_backend: backend, downloads_total: 0, risk_score: autoMod.riskScore,
              moderation_status: autoMod.status, moderation_reason: modReason, created_at: now, expires_at: expiresAt,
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

      if (method === 'POST' && path === '/api/orders') {
        try {
          const body = await request.json();
          const requested = String(body.itemType || 'package');
          const itemCode = String(body.itemCode || '');
          let itemType = requested;
          let storedCode = itemCode;
          let itemName = '';
          let amountCny = 0;
          let paymentNote = '官方收款尚未開通。訂單會維持待支付，不會入帳預充值餘額、不會發放上傳組合，也不會延長檔案。';

          if (requested === 'prepaid') {
            const parsed = parsePrepaidAmount(body.amountCny);
            if (parsed.error) return json({ error: parsed.error }, 400);
            itemType = 'prepaid';
            storedCode = 'custom';
            itemName = '預充值自定義金額';
            amountCny = parsed.amountCny;
            paymentNote = '官方收款尚未開通。預充值訂單會維持待支付，不會入帳餘額，也不會發放上傳組合或延長檔案。';
          } else if (requested === 'overage') {
            itemType = 'overage';
            storedCode = itemCode || 'overage';
            const summary = await computeBillingSummary(env, authUser.id);
            amountCny = Math.max(0.01, Number(body.amountCny || summary.totals.pendingOverageTotalCny || 0));
            if (!Number.isFinite(amountCny)) return json({ error: '無效的結算金額' }, 400);
            itemName = '超額用量結算';
            paymentNote = '官方收款尚未開通。訂單會維持待支付，不會結算超額，也不會發放上傳組合。';
          } else if (requested === 'package') {
            const pack = PACKAGES[itemCode];
            if (!pack) return json({ error: '無效的計費組合' }, 400);
            itemName = pack.name;
            amountCny = pack.priceCny;
            paymentNote = '官方收款尚未開通。訂單會維持待支付，不會發放上傳組合。';
          } else {
            return json({ error: '無效的訂單類型' }, 400);
          }

          const id = 'ord_' + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
          const orderNo = 'WD' + dateKeyUTC8().replace(/-/g, '') + randomCode(6);
          const now = Date.now();
          await env.DB.prepare("INSERT INTO orders (id, order_no, owner_id, item_type, item_code, item_name, amount_cny, payment_method, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', ?)")
            .bind(id, orderNo, authUser.id, itemType, storedCode, itemName, amountCny, now).run();
          const order = await getOrderForOwner(env, authUser.id, orderNo);
          return json({ order, payment: { connected: false, note: paymentNote } });
        } catch {
          return json({ error: '建立訂單失敗' }, 400);
        }
      }

      const confirmMatch = path.match(/^\/api\/orders\/([A-Za-z0-9]+)\/confirm$/);
      if (method === 'POST' && confirmMatch) {
        return json({ error: '線上支付尚未開通，無法自行確認入帳。訂單維持待支付，不會入帳預充值餘額、不會發放組合，也不會延長檔案。' }, 403);
      }

      const orderMatch = path.match(/^\/api\/orders\/([A-Za-z0-9]+)$/);
      if (method === 'GET' && orderMatch) {
        const order = await getOrderForOwner(env, authUser.id, orderMatch[1]);
        if (!order) return json({ error: '找不到訂單' }, 404);
        return json({ order });
      }

      const retainMatch = path.match(/^\/api\/files\/([A-Za-z0-9_]+)\/retain$/);
      if (method === 'POST' && retainMatch) {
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
        return json({ order, quote, payment: { connected: false, note: quote.note } });
      }

      return json({ error: 'Not Found' }, 404);
    }

    return new Response(INDEX_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(purgeExpiredFiles(env));
  },
};
