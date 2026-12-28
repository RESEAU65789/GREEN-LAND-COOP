import PostalMime from 'postal-mime';
import {
  ensurePushTables,
  getOrCreateVapidKeys,
  isValidPushEndpoint,
  sendWebPushToStaffEmails,
} from './push';

export interface Env {
  MAIL_DB: D1Database;
  MAIL_ATTACHMENTS?: R2Bucket;
  OFFICIAL_MAILBOX?: string;
  FIREBASE_PROJECT_ID?: string;
  ALLOWED_ORIGINS?: string;
  RESEND_API_KEY?: string;
  SESSION_SECRET?: string;
  ADMIN_SETUP_CODE?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
}

type MailFolder = 'inbox' | 'sent' | 'drafts' | 'trash';

interface StaffInfo {
  slug: 'directeur' | 'directrice' | 'assistante' | 'graphiste';
  email: string;
  roleLabel: string;
  conversationName: string;
  isAdmin: boolean;
}

interface StaffAccountRow {
  email: string;
  role_label: string;
  password_hash: string;
  password_changed: number;
}

interface MailMessageRow {
  id: string;
  mailbox_address: string;
  created_by_email: string;
  direction: 'inbound' | 'outbound';
  folder: MailFolder;
  is_important: number;
  is_read: number;
  from_name: string;
  from_email: string;
  to_emails: string;
  cc_emails: string;
  subject: string;
  snippet: string;
  text_body: string;
  in_reply_to: string;
  external_message_id: string;
  delivery_status: 'draft' | 'sent' | 'received' | 'failed';
  attachment_count: number;
  received_at: string;
  created_at: string;
  updated_at: string;
}

interface MailAttachmentRow {
  id: string;
  message_id: string;
  mailbox_address: string;
  file_name: string;
  mime_type: string;
  size: number;
  storage_type: 'inline' | 'r2';
  r2_key: string;
  data_url: string;
}

interface SessionPayload {
  sub: string;
  role: string;
  isAdmin: boolean;
  iat: number;
  exp: number;
}

interface OutboundAttachmentInput {
  fileName: string;
  mimeType: string;
  size: number;
  base64Content: string;
  dataUrl?: string;
}

interface SendEmailRequestBody {
  fromAddress: string;
  toEmails: string[];
  ccEmails?: string[];
  subject: string;
  textBody: string;
  inReplyTo?: string;
  draftId?: string;
  attachments?: OutboundAttachmentInput[];
}

interface SaveDraftRequestBody {
  draftId?: string;
  mailboxAddress: string;
  toEmails?: string[];
  ccEmails?: string[];
  subject?: string;
  textBody?: string;
  inReplyTo?: string;
  attachments?: OutboundAttachmentInput[];
}

// Catalogue des noms utilisés UNIQUEMENT pour les conversations internes
const STAFF_DIRECTORY: Record<string, StaffInfo> = {
  'pdg@greenhandcoopca.com': {
    slug: 'directeur',
    email: 'pdg@greenhandcoopca.com',
    roleLabel: 'Directeur',
    conversationName: 'Mr Stephane',
    isAdmin: true,
  },
  'directrice@greenhandcoopca.com': {
    slug: 'directrice',
    email: 'directrice@greenhandcoopca.com',
    roleLabel: 'Directrice',
    conversationName: 'Mme Claude',
    isAdmin: true,
  },
  'assistante@greenhandcoopca.com': {
    slug: 'assistante',
    email: 'assistante@greenhandcoopca.com',
    roleLabel: 'Assistante',
    conversationName: 'Marilyn',
    isAdmin: false,
  },
  'graphiste@greenhandcoopca.com': {
    slug: 'graphiste',
    email: 'graphiste@greenhandcoopca.com',
    roleLabel: 'Graphiste',
    conversationName: 'Mr Mickael',
    isAdmin: false,
  },
};

const OFFICIAL_DEFAULT = 'contact@greenhandcoopca.com';
const MAX_INLINE_DATAURL_BYTES = 150 * 1024;
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PBKDF2_ITERATIONS = 100000;
const SESSION_TTL_SEC = 12 * 3600;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

// Ephemeral isolate fallback secret when SESSION_SECRET isn't configured yet (lazily created in handler scope)
let ephemeralFallbackKey: Uint8Array | null = null;

function getEphemeralFallbackKey(): Uint8Array {
  if (!ephemeralFallbackKey) {
    ephemeralFallbackKey = crypto.getRandomValues(new Uint8Array(32));
  }
  return ephemeralFallbackKey;
}

function normalizeEmail(raw: string | undefined | null): string {
  return (raw ?? '').trim().toLowerCase();
}

function getOfficialMailbox(env: Env): string {
  return normalizeEmail(env.OFFICIAL_MAILBOX || OFFICIAL_DEFAULT);
}

function getAllowedMailboxes(env: Env): Set<string> {
  return new Set([...Object.keys(STAFF_DIRECTORY), getOfficialMailbox(env)]);
}

function sanitizeFileName(raw: string | undefined): string {
  const cleaned = (raw ?? 'piece-jointe').replace(/[^\w.\- ()\u00C0-\u017F]/g, '_').trim();
  return (cleaned || 'piece-jointe').slice(0, 120);
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlEncode(data: Uint8Array | string): string {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  return base64ToBytes(padded);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    keyMaterial,
    256,
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${base64UrlEncode(salt)}$${base64UrlEncode(new Uint8Array(derivedBits))}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') {
    return false;
  }
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10000) return false;

  const salt = base64UrlDecode(parts[2]);
  const expected = base64UrlDecode(parts[3]);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    keyMaterial,
    expected.length * 8,
  );
  return timingSafeEqual(new Uint8Array(derivedBits), expected);
}

async function getSessionSigningKey(env: Env): Promise<CryptoKey> {
  const rawSecret = env.SESSION_SECRET?.trim()
    ? new TextEncoder().encode(env.SESSION_SECRET.trim())
    : getEphemeralFallbackKey();
  return crypto.subtle.importKey(
    'raw',
    rawSecret,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function createSessionToken(staff: StaffInfo, env: Env): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: staff.email,
    role: staff.roleLabel,
    isAdmin: staff.isAdmin,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SEC,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const key = await getSessionSigningKey(env);
  const sig = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${headerB64}.${payloadB64}`),
  );
  return `${headerB64}.${payloadB64}.${base64UrlEncode(new Uint8Array(sig))}`;
}

async function verifySessionToken(token: string, env: Env): Promise<SessionPayload> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Jeton de session invalide.');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const key = await getSessionSigningKey(env);
  const expectedValid = await crypto.subtle.verify(
    'HMAC',
    key,
    base64UrlDecode(sigB64),
    new TextEncoder().encode(`${headerB64}.${payloadB64}`),
  );
  if (!expectedValid) {
    throw new Error('Signature de session invalide.');
  }
  const payload = JSON.parse(
    new TextDecoder().decode(base64UrlDecode(payloadB64)),
  ) as SessionPayload;
  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.sub || !(payload.sub in STAFF_DIRECTORY) || payload.exp <= nowSec) {
    throw new Error('Session expirée. Veuillez vous reconnecter.');
  }
  return payload;
}

interface FirebaseJwk extends JsonWebKey {
  kid: string;
}

const DEFAULT_FIREBASE_PROJECT_ID = 'balmy-future-33rp2';
const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let cachedFirebaseKeys: { keys: FirebaseJwk[]; expiresAt: number } | null = null;

async function getFirebaseJwks(forceRefresh = false): Promise<FirebaseJwk[]> {
  const now = Date.now();
  if (!forceRefresh && cachedFirebaseKeys && cachedFirebaseKeys.expiresAt > now) {
    return cachedFirebaseKeys.keys;
  }
  const resp = await fetch(FIREBASE_JWKS_URL);
  if (!resp.ok) {
    throw new Error('Impossible de charger les clés de vérification Firebase.');
  }
  const cacheControl = resp.headers.get('Cache-Control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Math.min(3600, Number(maxAgeMatch[1])) * 1000 : 1800_000;
  const body = (await resp.json()) as { keys?: FirebaseJwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  cachedFirebaseKeys = {
    keys,
    expiresAt: now + maxAgeMs,
  };
  return keys;
}

async function verifyFirebaseIdToken(token: string, env: Env): Promise<SessionPayload> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Jeton Firebase invalide.');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(headerB64))) as {
    alg?: string;
    kid?: string;
  };
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('En-tête de jeton non pris en charge.');
  }

  let keys = await getFirebaseJwks(false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await getFirebaseJwks(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new Error('Clé de signature Firebase introuvable.');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  const verified = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    base64UrlDecode(sigB64),
    new TextEncoder().encode(`${headerB64}.${payloadB64}`),
  );
  if (!verified) {
    throw new Error('Signature Firebase invalide.');
  }

  const projectId = (env.FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_PROJECT_ID).trim();
  const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(payloadB64))) as {
    aud?: string;
    iss?: string;
    sub?: string;
    email?: string;
    exp?: number;
    iat?: number;
    firebase?: { sign_in_provider?: string };
  };

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300 ||
    payload.firebase?.sign_in_provider !== 'password'
  ) {
    throw new Error('Jeton Firebase expiré ou non autorisé.');
  }

  const email = normalizeEmail(payload.email);
  const staff = STAFF_DIRECTORY[email];
  if (!staff) {
    throw new Error('Compte non autorisé pour la messagerie GREEN HAND.');
  }

  return {
    sub: staff.email,
    role: staff.roleLabel,
    isAdmin: staff.isAdmin,
    iat: payload.iat,
    exp: payload.exp,
  };
}

async function authenticateBearerToken(token: string, env: Env): Promise<SessionPayload> {
  const parts = token.split('.');
  if (parts.length === 3) {
    try {
      const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0]))) as {
        alg?: string;
      };
      if (header.alg === 'RS256') {
        return await verifyFirebaseIdToken(token, env);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('Firebase')) {
        throw err;
      }
    }
  }
  return verifySessionToken(token, env);
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function buildSnippet(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, 180);
}

const BRAND_EMAIL_LOGO_URL = 'https://greenhandcoopca.com/android-chrome-192x192.png';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildBrandedEmailHtml(params: {
  textBody: string;
  senderLabel: string;
  fromAddress: string;
}): string {
  const safeBody = escapeHtml(params.textBody).replace(/\r?\n/g, '<br>');
  const safeLabel = escapeHtml(params.senderLabel);
  const safeAddress = escapeHtml(params.fromAddress);

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:0;background-color:#f4f7ef;font-family:Arial,Helvetica,sans-serif;color:#11241c;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f7ef;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #d7e3cf;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:24px 24px 18px 24px;font-size:15px;line-height:1.6;color:#11241c;">
                ${safeBody || '&nbsp;'}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px 20px 24px;border-top:1px solid #e4ecde;background-color:#f9fbf6;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;padding-right:14px;">
                      <img src="${BRAND_EMAIL_LOGO_URL}" alt="GREEN HAND COOP CA" width="52" height="52" style="display:block;width:52px;height:52px;border-radius:10px;border:1px solid #d7e3cf;background-color:#ffffff;object-fit:contain;" />
                    </td>
                    <td style="vertical-align:middle;font-size:13px;line-height:1.45;color:#2c473a;">
                      <div style="font-weight:700;color:#0e3f1e;font-size:14px;">${safeLabel}</div>
                      <div style="margin-top:2px;">
                        <a href="mailto:${safeAddress}" style="color:#3a7d23;text-decoration:none;">${safeAddress}</a>
                      </div>
                      <div style="margin-top:2px;">
                        <a href="https://greenhandcoopca.com" style="color:#0e3f1e;text-decoration:none;font-weight:600;">greenhandcoopca.com</a>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function isOriginAllowed(origin: string, env: Env): boolean {
  if (!origin) return false;
  const configured = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (configured.includes(origin)) return true;
  try {
    const parsed = new URL(origin);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'greenhandcoopca.com' ||
        parsed.hostname.endsWith('.greenhandcoopca.com') ||
        parsed.hostname.endsWith('.pages.dev') ||
        parsed.hostname.endsWith('.run.app'))
    ) {
      return true;
    }
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function buildCorsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') || '';
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (isOriginAllowed(origin, env)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
    },
  });
}

function serializeMessageRow(row: MailMessageRow) {
  let toEmails: string[] = [];
  let ccEmails: string[] = [];
  try {
    toEmails = JSON.parse(row.to_emails);
  } catch {
    toEmails = [];
  }
  try {
    ccEmails = JSON.parse(row.cc_emails);
  } catch {
    ccEmails = [];
  }
  return {
    id: row.id,
    mailboxAddress: row.mailbox_address,
    createdByEmail: row.created_by_email,
    direction: row.direction,
    folder: row.folder,
    isImportant: Boolean(row.is_important),
    isRead: Boolean(row.is_read),
    fromName: row.from_name,
    fromEmail: row.from_email,
    toEmails: Array.isArray(toEmails) ? toEmails : [],
    ccEmails: Array.isArray(ccEmails) ? ccEmails : [],
    subject: row.subject,
    snippet: row.snippet,
    textBody: row.text_body,
    inReplyTo: row.in_reply_to,
    externalMessageId: row.external_message_id,
    deliveryStatus: row.delivery_status,
    attachmentCount: row.attachment_count,
    receivedAt: row.received_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function storeAttachment(params: {
  env: Env;
  mailboxAddress: string;
  messageId: string;
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
  providedDataUrl?: string;
}): Promise<boolean> {
  const { env, mailboxAddress, messageId, fileName, mimeType, bytes, providedDataUrl } = params;

  if (!ALLOWED_MIME_TYPES.has(mimeType) || bytes.length === 0 || bytes.length > MAX_ATTACHMENT_BYTES) {
    return false;
  }

  const attId = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const safeName = sanitizeFileName(fileName);
  const nowIso = new Date().toISOString();

  if (env.MAIL_ATTACHMENTS && bytes.length > MAX_INLINE_DATAURL_BYTES) {
    const r2Key = `${mailboxAddress}/${messageId}/${attId}_${safeName}`;
    await env.MAIL_ATTACHMENTS.put(r2Key, bytes, {
      httpMetadata: { contentType: mimeType },
    });
    await env.MAIL_DB.prepare(
      `INSERT INTO mail_attachments
       (id, message_id, mailbox_address, file_name, mime_type, size, storage_type, r2_key, data_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'r2', ?, '', ?)`,
    )
      .bind(attId, messageId, mailboxAddress, safeName, mimeType, bytes.length, r2Key, nowIso)
      .run();
    return true;
  }

  const dataUrl =
    providedDataUrl && providedDataUrl.startsWith(`data:${mimeType};base64,`)
      ? providedDataUrl
      : `data:${mimeType};base64,${bytesToBase64(bytes)}`;

  if (dataUrl.length > 900_000) {
    return false;
  }

  await env.MAIL_DB.prepare(
    `INSERT INTO mail_attachments
     (id, message_id, mailbox_address, file_name, mime_type, size, storage_type, r2_key, data_url, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'inline', '', ?, ?)`,
  )
    .bind(attId, messageId, mailboxAddress, safeName, mimeType, bytes.length, dataUrl, nowIso)
    .run();
  return true;
}

async function deleteMessageAndAttachments(
  env: Env,
  messageId: string,
): Promise<void> {
  if (env.MAIL_ATTACHMENTS) {
    const r2Rows = await env.MAIL_DB.prepare(
      `SELECT r2_key FROM mail_attachments WHERE message_id = ? AND storage_type = 'r2'`,
    )
      .bind(messageId)
      .all<{ r2_key: string }>();

    for (const row of r2Rows.results || []) {
      if (row.r2_key) {
        await env.MAIL_ATTACHMENTS.delete(row.r2_key);
      }
    }
  }
  await env.MAIL_DB.prepare(`DELETE FROM mail_attachments WHERE message_id = ?`).bind(messageId).run();
  await env.MAIL_DB.prepare(`DELETE FROM mail_messages WHERE id = ?`).bind(messageId).run();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const dbReady = Boolean(env.MAIL_DB);
    const officialMailbox = getOfficialMailbox(env);

    if (request.method === 'GET' && url.pathname === '/api/mail/health') {
      let claimedCount = 0;
      if (dbReady) {
        try {
          const row = await env.MAIL_DB.prepare(
            `SELECT COUNT(*) AS total FROM staff_accounts`,
          ).first<{ total: number }>();
          claimedCount = Number(row?.total ?? 0);
        } catch {
          claimedCount = 0;
        }
      }
      return jsonResponse(
        {
          ok: true,
          service: 'greenhand-mail',
          dbConfigured: dbReady,
          inboundReady: dbReady,
          resendConfigured: Boolean(env.RESEND_API_KEY?.trim()),
          r2Configured: Boolean(env.MAIL_ATTACHMENTS),
          sessionSecretConfigured: Boolean(env.SESSION_SECRET),
          setupCodeRequired: Boolean(env.ADMIN_SETUP_CODE?.trim()),
          pushReady: dbReady,
          hasClaimedAccounts: claimedCount > 0,
          officialMailbox,
        },
        200,
        corsHeaders,
      );
    }

    if (!dbReady) {
      return jsonResponse(
        {
          error:
            'La base Cloudflare D1 (MAIL_DB) n’est pas encore liée au Worker dans wrangler.toml.',
        },
        503,
        corsHeaders,
      );
    }

    // First-run activation of the initial staff account (or with ADMIN_SETUP_CODE)
    if (request.method === 'POST' && url.pathname === '/api/mail/auth/bootstrap') {
      let body: { email?: string; password?: string; setupCode?: string };
      try {
        body = (await request.json()) as { email?: string; password?: string; setupCode?: string };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const email = normalizeEmail(body.email);
      const password = body.password || '';
      const staff = STAFF_DIRECTORY[email];
      if (!staff) {
        return jsonResponse(
          { error: 'Adresse professionnelle non reconnue pour cet espace.' },
          403,
          corsHeaders,
        );
      }
      if (password.length < 8 || password.length > 128) {
        return jsonResponse(
          { error: 'Le mot de passe doit contenir entre 8 et 128 caractères.' },
          400,
          corsHeaders,
        );
      }

      const countRow = await env.MAIL_DB.prepare(
        `SELECT COUNT(*) AS total FROM staff_accounts`,
      ).first<{ total: number }>();
      const existingTotal = Number(countRow?.total ?? 0);

      const configuredSetupCode = env.ADMIN_SETUP_CODE?.trim();
      if (configuredSetupCode) {
        if ((body.setupCode || '').trim() !== configuredSetupCode) {
          return jsonResponse(
            { error: 'Code d’activation administrateur invalide.' },
            403,
            corsHeaders,
          );
        }
      } else if (existingTotal > 0) {
        return jsonResponse(
          {
            error:
              'Un compte administrateur est déjà actif. Connectez-vous en tant que Directeur ou Directrice pour activer les autres postes.',
          },
          403,
          corsHeaders,
        );
      } else if (!staff.isAdmin) {
        return jsonResponse(
          {
            error:
              'Lors de la première installation, veuillez d’abord activer le compte Directeur ou Directrice.',
          },
          403,
          corsHeaders,
        );
      }

      const existingAccount = await env.MAIL_DB.prepare(
        `SELECT email FROM staff_accounts WHERE email = ?`,
      )
        .bind(email)
        .first<{ email: string }>();

      if (existingAccount) {
        return jsonResponse(
          { error: 'Ce compte est déjà activé. Utilisez la connexion classique.' },
          409,
          corsHeaders,
        );
      }

      const hash = await hashPassword(password);
      const nowIso = new Date().toISOString();
      await env.MAIL_DB.prepare(
        `INSERT INTO staff_accounts (email, role_label, password_hash, password_changed, created_at, updated_at)
         VALUES (?, ?, ?, 1, ?, ?)`,
      )
        .bind(staff.email, staff.roleLabel, hash, nowIso, nowIso)
        .run();

      const token = await createSessionToken(staff, env);
      return jsonResponse(
        {
          token,
          user: {
            email: staff.email,
            roleLabel: staff.roleLabel,
            isAdmin: staff.isAdmin,
            passwordChanged: true,
          },
        },
        201,
        corsHeaders,
      );
    }

    if (request.method === 'POST' && url.pathname === '/api/mail/auth/login') {
      let body: { email?: string; password?: string };
      try {
        body = (await request.json()) as { email?: string; password?: string };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const email = normalizeEmail(body.email);
      const password = body.password || '';
      const staff = STAFF_DIRECTORY[email];

      if (!staff || !password) {
        return jsonResponse(
          { error: 'Adresse professionnelle ou mot de passe incorrect.' },
          401,
          corsHeaders,
        );
      }

      const account = await env.MAIL_DB.prepare(
        `SELECT email, role_label, password_hash, password_changed FROM staff_accounts WHERE email = ?`,
      )
        .bind(email)
        .first<StaffAccountRow>();

      if (!account) {
        return jsonResponse(
          {
            error:
              'Compte non encore activé. Utilisez « Première installation » ou demandez l’activation au Directeur / à la Directrice.',
          },
          401,
          corsHeaders,
        );
      }

      const validPassword = await verifyPassword(password, account.password_hash);
      if (!validPassword) {
        return jsonResponse(
          { error: 'Adresse professionnelle ou mot de passe incorrect.' },
          401,
          corsHeaders,
        );
      }

      const token = await createSessionToken(staff, env);
      return jsonResponse(
        {
          token,
          user: {
            email: staff.email,
            roleLabel: staff.roleLabel,
            isAdmin: staff.isAdmin,
            passwordChanged: Boolean(account.password_changed),
          },
        },
        200,
        corsHeaders,
      );
    }

    // Public Web Push key (used by browsers to create a PushSubscription)
    if (request.method === 'GET' && url.pathname === '/api/push/public-key') {
      try {
        const keys = await getOrCreateVapidKeys(env);
        return jsonResponse({ ok: true, publicKey: keys.publicKey }, 200, corsHeaders);
      } catch {
        return jsonResponse(
          { error: 'Impossible de préparer la clé de notification push.' },
          500,
          corsHeaders,
        );
      }
    }

    // Trigger Web Push to all staff when a visitor submits the public contact form
    if (request.method === 'POST' && url.pathname === '/api/push/public-inquiry') {
      const origin = request.headers.get('Origin') || '';
      if (!isOriginAllowed(origin, env)) {
        return jsonResponse({ error: 'Origine non autorisée.' }, 403, corsHeaders);
      }
      let body: { inquiryId?: string; fullName?: string; topic?: string; preview?: string };
      try {
        body = (await request.json()) as {
          inquiryId?: string;
          fullName?: string;
          topic?: string;
          preview?: string;
        };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const inquiryId = (body.inquiryId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
      const fullName = (body.fullName || 'Visiteur du site').trim().slice(0, 100);
      const topic = (body.topic || 'Nouvelle demande').trim().slice(0, 140);
      const preview = (body.preview || '').replace(/\s+/g, ' ').trim().slice(0, 180);

      if (!inquiryId || fullName.length < 2 || topic.length < 2) {
        return jsonResponse({ error: 'Données de demande incomplètes.' }, 400, corsHeaders);
      }

      const targetUrl = `/?mail=${encodeURIComponent(inquiryId)}#messagerie`;
      const summary = await sendWebPushToStaffEmails({
        env,
        targetEmails: Object.keys(STAFF_DIRECTORY),
        channel: 'contact_mail',
        payload: {
          kind: 'inquiry',
          title: `Courrier · ${officialMailbox}`,
          body: `${fullName} — ${topic}${preview ? ` : ${preview}` : ''}`,
          url: targetUrl,
          tag: `greenhand-mail-${inquiryId}`,
          messageId: inquiryId,
          mailboxAddress: officialMailbox,
          senderLabel: `${fullName} (Site web)`,
          subject: topic,
        },
      });

      return jsonResponse({ ok: true, ...summary }, 200, corsHeaders);
    }

    // All routes below require a valid Bearer session token
    const authHeader = request.headers.get('Authorization') || '';
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) {
      return jsonResponse({ error: 'Authentification requise.' }, 401, corsHeaders);
    }

    let session: SessionPayload;
    try {
      session = await authenticateBearerToken(tokenMatch[1], env);
    } catch (err) {
      return jsonResponse(
        { error: err instanceof Error ? err.message : 'Session invalide.' },
        401,
        corsHeaders,
      );
    }

    const staffEmail = session.sub;
    const staffInfo = STAFF_DIRECTORY[staffEmail];

    if (request.method === 'POST' && url.pathname === '/api/mail/auth/change-password') {
      let body: { currentPassword?: string; newPassword?: string };
      try {
        body = (await request.json()) as { currentPassword?: string; newPassword?: string };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const currentPassword = body.currentPassword || '';
      const newPassword = body.newPassword || '';

      if (newPassword.length < 8 || newPassword.length > 128) {
        return jsonResponse(
          { error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' },
          400,
          corsHeaders,
        );
      }
      if (newPassword === currentPassword) {
        return jsonResponse(
          { error: 'Veuillez choisir un mot de passe différent du mot de passe actuel.' },
          400,
          corsHeaders,
        );
      }

      const account = await env.MAIL_DB.prepare(
        `SELECT email, role_label, password_hash, password_changed FROM staff_accounts WHERE email = ?`,
      )
        .bind(staffEmail)
        .first<StaffAccountRow>();

      if (!account || !(await verifyPassword(currentPassword, account.password_hash))) {
        return jsonResponse({ error: 'Le mot de passe actuel est incorrect.' }, 401, corsHeaders);
      }

      const nextHash = await hashPassword(newPassword);
      await env.MAIL_DB.prepare(
        `UPDATE staff_accounts SET password_hash = ?, password_changed = 1, updated_at = ? WHERE email = ?`,
      )
        .bind(nextHash, new Date().toISOString(), staffEmail)
        .run();

      return jsonResponse({ ok: true, passwordChanged: true }, 200, corsHeaders);
    }

    // Team provisioning endpoints (Directeur / Directrice only)
    if (request.method === 'GET' && url.pathname === '/api/mail/team') {
      if (!staffInfo.isAdmin) {
        return jsonResponse({ error: 'Accès réservé à la direction.' }, 403, corsHeaders);
      }
      const rows = await env.MAIL_DB.prepare(
        `SELECT email, role_label, password_changed, updated_at FROM staff_accounts`,
      ).all<{ email: string; role_label: string; password_changed: number; updated_at: string }>();

      const rowMap = new Map((rows.results || []).map((r) => [r.email, r]));
      const accounts = Object.values(STAFF_DIRECTORY).map((member) => {
        const saved = rowMap.get(member.email);
        return {
          email: member.email,
          roleLabel: member.roleLabel,
          activated: Boolean(saved),
          passwordChanged: Boolean(saved?.password_changed),
          updatedAt: saved?.updated_at ?? null,
        };
      });
      return jsonResponse({ accounts }, 200, corsHeaders);
    }

    if (request.method === 'POST' && url.pathname === '/api/mail/team/provision') {
      if (!staffInfo.isAdmin) {
        return jsonResponse({ error: 'Accès réservé à la direction.' }, 403, corsHeaders);
      }
      let body: { targetEmail?: string; temporaryPassword?: string };
      try {
        body = (await request.json()) as { targetEmail?: string; temporaryPassword?: string };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const targetEmail = normalizeEmail(body.targetEmail);
      const targetStaff = STAFF_DIRECTORY[targetEmail];
      const tempPassword = body.temporaryPassword || '';
      if (!targetStaff) {
        return jsonResponse({ error: 'Poste cible non autorisé.' }, 400, corsHeaders);
      }
      if (targetEmail === staffEmail) {
        return jsonResponse(
          { error: 'Utilisez « Changer mon mot de passe » pour votre propre compte.' },
          400,
          corsHeaders,
        );
      }
      if (tempPassword.length < 8 || tempPassword.length > 128) {
        return jsonResponse(
          { error: 'Le mot de passe provisoire doit contenir au moins 8 caractères.' },
          400,
          corsHeaders,
        );
      }

      const hash = await hashPassword(tempPassword);
      const nowIso = new Date().toISOString();
      await env.MAIL_DB.prepare(
        `INSERT INTO staff_accounts (email, role_label, password_hash, password_changed, created_at, updated_at)
         VALUES (?, ?, ?, 0, ?, ?)
         ON CONFLICT(email) DO UPDATE SET
           password_hash = excluded.password_hash,
           password_changed = 0,
           updated_at = excluded.updated_at`,
      )
        .bind(targetStaff.email, targetStaff.roleLabel, hash, nowIso, nowIso)
        .run();

      return jsonResponse({ ok: true, targetEmail: targetStaff.email }, 200, corsHeaders);
    }

    // List user's personal mailbox + official company mailbox
    if (request.method === 'GET' && url.pathname === '/api/mail/messages') {
      const rows = await env.MAIL_DB.prepare(
        `SELECT * FROM mail_messages
         WHERE mailbox_address IN (?, ?)
         ORDER BY received_at DESC
         LIMIT 200`,
      )
        .bind(staffEmail, officialMailbox)
        .all<MailMessageRow>();

      return jsonResponse(
        { messages: (rows.results || []).map(serializeMessageRow) },
        200,
        corsHeaders,
      );
    }

    // List attachments for one message
    const attMatch = url.pathname.match(/^\/api\/mail\/messages\/([a-zA-Z0-9_-]+)\/attachments$/);
    if (request.method === 'GET' && attMatch) {
      const messageId = attMatch[1];
      const msg = await env.MAIL_DB.prepare(
        `SELECT id, mailbox_address FROM mail_messages WHERE id = ?`,
      )
        .bind(messageId)
        .first<{ id: string; mailbox_address: string }>();

      if (!msg || (msg.mailbox_address !== staffEmail && msg.mailbox_address !== officialMailbox)) {
        return jsonResponse({ error: 'Message introuvable ou accès refusé.' }, 404, corsHeaders);
      }

      const attRows = await env.MAIL_DB.prepare(
        `SELECT id, message_id, mailbox_address, file_name, mime_type, size, storage_type, r2_key, data_url
         FROM mail_attachments WHERE message_id = ?`,
      )
        .bind(messageId)
        .all<MailAttachmentRow>();

      return jsonResponse(
        {
          attachments: (attRows.results || []).map((a) => ({
            id: a.id,
            mailboxAddress: a.mailbox_address,
            fileName: a.file_name,
            mimeType: a.mime_type,
            size: a.size,
            storageType: a.storage_type,
            r2Key: a.r2_key,
            dataUrl: a.data_url,
          })),
        },
        200,
        corsHeaders,
      );
    }

    // Create or update a draft
    if (request.method === 'POST' && url.pathname === '/api/mail/drafts') {
      let body: SaveDraftRequestBody;
      try {
        body = (await request.json()) as SaveDraftRequestBody;
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const mailboxAddress = normalizeEmail(body.mailboxAddress);
      if (mailboxAddress !== staffEmail && mailboxAddress !== officialMailbox) {
        return jsonResponse({ error: 'Boîte d’expédition non autorisée.' }, 403, corsHeaders);
      }

      const toEmails = Array.isArray(body.toEmails)
        ? body.toEmails.map(normalizeEmail).filter((e) => BASIC_EMAIL_REGEX.test(e))
        : [];
      const ccEmails = Array.isArray(body.ccEmails)
        ? body.ccEmails.map(normalizeEmail).filter((e) => BASIC_EMAIL_REGEX.test(e))
        : [];
      const subject = (body.subject || '').trim().slice(0, 240);
      const textBody = (body.textBody || '').slice(0, 20000);
      const inReplyTo = (body.inReplyTo || '').trim().slice(0, 240);
      const attachments = Array.isArray(body.attachments) ? body.attachments : [];

      let messageId = body.draftId?.trim() || '';
      const nowIso = new Date().toISOString();

      if (messageId) {
        const existing = await env.MAIL_DB.prepare(
          `SELECT id, mailbox_address, folder FROM mail_messages WHERE id = ?`,
        )
          .bind(messageId)
          .first<{ id: string; mailbox_address: string; folder: string }>();

        if (
          !existing ||
          existing.folder !== 'drafts' ||
          (existing.mailbox_address !== staffEmail && existing.mailbox_address !== officialMailbox)
        ) {
          messageId = '';
        } else {
          await deleteMessageAndAttachments(env, messageId);
        }
      }

      if (!messageId) {
        messageId = crypto.randomUUID().replace(/-/g, '');
      }

      const fromName =
        mailboxAddress === officialMailbox ? 'GREEN HAND COOP CA' : staffInfo.roleLabel;

      await env.MAIL_DB.prepare(
        `INSERT INTO mail_messages
         (id, mailbox_address, created_by_email, direction, folder, is_important, is_read,
          from_name, from_email, to_emails, cc_emails, subject, snippet, text_body,
          in_reply_to, external_message_id, delivery_status, attachment_count,
          received_at, created_at, updated_at)
         VALUES (?, ?, ?, 'outbound', 'drafts', 0, 1, ?, ?, ?, ?, ?, ?, ?, ?, '', 'draft', 0, ?, ?, ?)`,
      )
        .bind(
          messageId,
          mailboxAddress,
          staffEmail,
          fromName,
          mailboxAddress,
          JSON.stringify(toEmails),
          JSON.stringify(ccEmails),
          subject || '(Brouillon)',
          buildSnippet(textBody),
          textBody,
          inReplyTo,
          nowIso,
          nowIso,
          nowIso,
        )
        .run();

      let savedAttachments = 0;
      for (const att of attachments.slice(0, 6)) {
        try {
          const bytes = base64ToBytes(att.base64Content);
          const stored = await storeAttachment({
            env,
            mailboxAddress,
            messageId,
            fileName: att.fileName,
            mimeType: att.mimeType,
            bytes,
            providedDataUrl: att.dataUrl,
          });
          if (stored) savedAttachments++;
        } catch {
          // Ignore malformed draft attachment
        }
      }

      if (savedAttachments > 0) {
        await env.MAIL_DB.prepare(`UPDATE mail_messages SET attachment_count = ? WHERE id = ?`)
          .bind(savedAttachments, messageId)
          .run();
      }

      return jsonResponse({ ok: true, draftId: messageId }, 200, corsHeaders);
    }

    // Update flags / folder (isRead, isImportant, folder)
    const msgRouteMatch = url.pathname.match(/^\/api\/mail\/messages\/([a-zA-Z0-9_-]+)$/);
    if (msgRouteMatch && request.method === 'PATCH') {
      const messageId = msgRouteMatch[1];
      const existing = await env.MAIL_DB.prepare(
        `SELECT id, mailbox_address, folder, is_important, is_read FROM mail_messages WHERE id = ?`,
      )
        .bind(messageId)
        .first<{
          id: string;
          mailbox_address: string;
          folder: MailFolder;
          is_important: number;
          is_read: number;
        }>();

      if (
        !existing ||
        (existing.mailbox_address !== staffEmail && existing.mailbox_address !== officialMailbox)
      ) {
        return jsonResponse({ error: 'Message introuvable.' }, 404, corsHeaders);
      }

      let body: { folder?: MailFolder; isImportant?: boolean; isRead?: boolean };
      try {
        body = (await request.json()) as {
          folder?: MailFolder;
          isImportant?: boolean;
          isRead?: boolean;
        };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const nextFolder: MailFolder =
        body.folder && ['inbox', 'sent', 'drafts', 'trash'].includes(body.folder)
          ? body.folder
          : existing.folder;
      const nextImportant =
        typeof body.isImportant === 'boolean' ? (body.isImportant ? 1 : 0) : existing.is_important;
      const nextRead =
        typeof body.isRead === 'boolean' ? (body.isRead ? 1 : 0) : existing.is_read;

      await env.MAIL_DB.prepare(
        `UPDATE mail_messages SET folder = ?, is_important = ?, is_read = ?, updated_at = ? WHERE id = ?`,
      )
        .bind(nextFolder, nextImportant, nextRead, new Date().toISOString(), messageId)
        .run();

      return jsonResponse({ ok: true }, 200, corsHeaders);
    }

    if (msgRouteMatch && request.method === 'DELETE') {
      const messageId = msgRouteMatch[1];
      const existing = await env.MAIL_DB.prepare(
        `SELECT id, mailbox_address, folder FROM mail_messages WHERE id = ?`,
      )
        .bind(messageId)
        .first<{ id: string; mailbox_address: string; folder: MailFolder }>();

      if (
        !existing ||
        (existing.mailbox_address !== staffEmail && existing.mailbox_address !== officialMailbox)
      ) {
        return jsonResponse({ error: 'Message introuvable.' }, 404, corsHeaders);
      }
      if (existing.folder !== 'trash' && existing.folder !== 'drafts') {
        return jsonResponse(
          { error: 'Déplacez d’abord ce message dans la corbeille avant suppression définitive.' },
          400,
          corsHeaders,
        );
      }

      await deleteMessageAndAttachments(env, messageId);
      return jsonResponse({ ok: true }, 200, corsHeaders);
    }

    // Download attachment from R2
    if (request.method === 'GET' && url.pathname === '/api/mail/attachment') {
      if (!env.MAIL_ATTACHMENTS) {
        return jsonResponse(
          { error: 'Le stockage R2 pour pièces jointes volumineuses n’est pas configuré.' },
          503,
          corsHeaders,
        );
      }
      const mailbox = normalizeEmail(url.searchParams.get('mailbox'));
      const key = url.searchParams.get('key') || '';
      if (!mailbox || (mailbox !== staffEmail && mailbox !== officialMailbox)) {
        return jsonResponse({ error: 'Accès non autorisé à cette boîte mail.' }, 403, corsHeaders);
      }
      if (!key || !key.startsWith(`${mailbox}/`)) {
        return jsonResponse({ error: 'Clé de pièce jointe invalide.' }, 400, corsHeaders);
      }

      const obj = await env.MAIL_ATTACHMENTS.get(key);
      if (!obj) {
        return jsonResponse({ error: 'Pièce jointe introuvable.' }, 404, corsHeaders);
      }

      const fileName = sanitizeFileName(key.split('/').pop() || 'piece-jointe');
      return new Response(obj.body, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Cache-Control': 'private, max-age=300',
        },
      });
    }

    // Send real email via Resend
    if (request.method === 'POST' && url.pathname === '/api/mail/send') {
      const resendApiKey = env.RESEND_API_KEY?.trim();
      if (!resendApiKey) {
        return jsonResponse(
          {
            error:
              'La clé secrète RESEND_API_KEY n’est pas encore configurée sur le Worker Cloudflare.',
          },
          503,
          corsHeaders,
        );
      }

      let body: SendEmailRequestBody;
      try {
        body = (await request.json()) as SendEmailRequestBody;
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const fromAddress = normalizeEmail(body.fromAddress);
      if (fromAddress !== staffEmail && fromAddress !== officialMailbox) {
        return jsonResponse(
          { error: 'Vous ne pouvez pas envoyer depuis cette adresse e-mail.' },
          403,
          corsHeaders,
        );
      }

      const toEmails = Array.isArray(body.toEmails)
        ? body.toEmails.map(normalizeEmail).filter((e) => BASIC_EMAIL_REGEX.test(e))
        : [];
      const ccEmails = Array.isArray(body.ccEmails)
        ? body.ccEmails.map(normalizeEmail).filter((e) => BASIC_EMAIL_REGEX.test(e))
        : [];

      if (toEmails.length === 0) {
        return jsonResponse(
          { error: 'Veuillez indiquer au moins un destinataire valide.' },
          400,
          corsHeaders,
        );
      }

      const subject = (body.subject || '').trim().slice(0, 240);
      const textBody = (body.textBody || '').trim().slice(0, 20000);
      if (!subject && !textBody) {
        return jsonResponse(
          { error: 'Veuillez saisir un objet ou un message avant d’envoyer.' },
          400,
          corsHeaders,
        );
      }

      const attachments = Array.isArray(body.attachments) ? body.attachments : [];
      if (attachments.length > 6) {
        return jsonResponse(
          { error: 'Maximum 6 pièces jointes par message.' },
          400,
          corsHeaders,
        );
      }

      const senderLabel =
        fromAddress === officialMailbox
          ? 'GREEN HAND COOP CA'
          : `${staffInfo.roleLabel} · GREEN HAND COOP CA`;

      const resendPayload: Record<string, unknown> = {
        from: `${senderLabel} <${fromAddress}>`,
        to: toEmails,
        subject: subject || '(Sans objet)',
        text: textBody,
        html: buildBrandedEmailHtml({
          textBody,
          senderLabel,
          fromAddress,
        }),
      };
      if (ccEmails.length > 0) {
        resendPayload.cc = ccEmails;
      }
      if (body.inReplyTo?.trim()) {
        resendPayload.headers = {
          'In-Reply-To': body.inReplyTo.trim(),
          References: body.inReplyTo.trim(),
        };
      }
      if (attachments.length > 0) {
        resendPayload.attachments = attachments.map((att) => ({
          filename: sanitizeFileName(att.fileName),
          content: att.base64Content,
        }));
      }

      const resendResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resendPayload),
      });

      const resendJson = (await resendResp.json()) as {
        id?: string;
        message?: string;
      };

      if (!resendResp.ok || !resendJson.id) {
        return jsonResponse(
          {
            error:
              resendJson.message ||
              'Resend a refusé l’envoi. Vérifiez que greenhandcoopca.com est bien vérifié dans Resend.',
          },
          502,
          corsHeaders,
        );
      }

      const messageId = crypto.randomUUID().replace(/-/g, '');
      const nowIso = new Date().toISOString();

      await env.MAIL_DB.prepare(
        `INSERT INTO mail_messages
         (id, mailbox_address, created_by_email, direction, folder, is_important, is_read,
          from_name, from_email, to_emails, cc_emails, subject, snippet, text_body,
          in_reply_to, external_message_id, delivery_status, attachment_count,
          received_at, created_at, updated_at)
         VALUES (?, ?, ?, 'outbound', 'sent', 0, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sent', 0, ?, ?, ?)`,
      )
        .bind(
          messageId,
          fromAddress,
          staffEmail,
          senderLabel,
          fromAddress,
          JSON.stringify(toEmails),
          JSON.stringify(ccEmails),
          subject || '(Sans objet)',
          buildSnippet(textBody),
          textBody,
          (body.inReplyTo || '').trim().slice(0, 240),
          resendJson.id,
          nowIso,
          nowIso,
          nowIso,
        )
        .run();

      let savedAttachments = 0;
      for (const att of attachments) {
        try {
          const bytes = base64ToBytes(att.base64Content);
          const stored = await storeAttachment({
            env,
            mailboxAddress: fromAddress,
            messageId,
            fileName: att.fileName,
            mimeType: att.mimeType,
            bytes,
            providedDataUrl: att.dataUrl,
          });
          if (stored) savedAttachments++;
        } catch (err) {
          console.error('Attachment storage warning:', err);
        }
      }

      if (savedAttachments > 0) {
        await env.MAIL_DB.prepare(`UPDATE mail_messages SET attachment_count = ? WHERE id = ?`)
          .bind(savedAttachments, messageId)
          .run();
      }

      if (body.draftId?.trim()) {
        const draftRow = await env.MAIL_DB.prepare(
          `SELECT id, mailbox_address, folder FROM mail_messages WHERE id = ?`,
        )
          .bind(body.draftId.trim())
          .first<{ id: string; mailbox_address: string; folder: string }>();

        if (
          draftRow &&
          draftRow.folder === 'drafts' &&
          (draftRow.mailbox_address === staffEmail || draftRow.mailbox_address === officialMailbox)
        ) {
          await deleteMessageAndAttachments(env, draftRow.id);
        }
      }

      return jsonResponse(
        {
          ok: true,
          messageId,
          externalMessageId: resendJson.id,
        },
        200,
        corsHeaders,
      );
    }

    // Web Push subscription & preferences management (authenticated staff only)
    if (request.method === 'POST' && url.pathname === '/api/push/subscribe') {
      let body: {
        endpoint?: string;
        p256dh?: string;
        auth?: string;
        contactMailEnabled?: boolean;
        conversationsEnabled?: boolean;
        userAgent?: string;
      };
      try {
        body = (await request.json()) as {
          endpoint?: string;
          p256dh?: string;
          auth?: string;
          contactMailEnabled?: boolean;
          conversationsEnabled?: boolean;
          userAgent?: string;
        };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const endpoint = (body.endpoint || '').trim();
      const p256dh = (body.p256dh || '').trim();
      const authKey = (body.auth || '').trim();
      if (!(await isValidPushEndpoint(endpoint)) || p256dh.length < 20 || authKey.length < 10) {
        return jsonResponse({ error: 'Abonnement push invalide.' }, 400, corsHeaders);
      }

      await ensurePushTables(env.MAIL_DB);
      const nowIso = new Date().toISOString();
      const contactMailEnabled = body.contactMailEnabled === false ? 0 : 1;
      const conversationsEnabled = body.conversationsEnabled === false ? 0 : 1;
      const userAgent = (body.userAgent || '').slice(0, 240);
      const id = crypto.randomUUID().replace(/-/g, '');

      await env.MAIL_DB.prepare(
        `INSERT INTO push_subscriptions
         (id, staff_email, endpoint, p256dh, auth, contact_mail_enabled, conversations_enabled, user_agent, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(endpoint) DO UPDATE SET
           staff_email = excluded.staff_email,
           p256dh = excluded.p256dh,
           auth = excluded.auth,
           contact_mail_enabled = excluded.contact_mail_enabled,
           conversations_enabled = excluded.conversations_enabled,
           user_agent = excluded.user_agent,
           updated_at = excluded.updated_at`,
      )
        .bind(
          id,
          staffEmail,
          endpoint,
          p256dh,
          authKey,
          contactMailEnabled,
          conversationsEnabled,
          userAgent,
          nowIso,
          nowIso,
        )
        .run();

      return jsonResponse({ ok: true }, 200, corsHeaders);
    }

    if (request.method === 'PATCH' && url.pathname === '/api/push/preferences') {
      let body: {
        endpoint?: string;
        contactMailEnabled?: boolean;
        conversationsEnabled?: boolean;
      };
      try {
        body = (await request.json()) as {
          endpoint?: string;
          contactMailEnabled?: boolean;
          conversationsEnabled?: boolean;
        };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const endpoint = (body.endpoint || '').trim();
      if (!endpoint) {
        return jsonResponse({ error: 'Endpoint manquant.' }, 400, corsHeaders);
      }

      await ensurePushTables(env.MAIL_DB);
      const nowIso = new Date().toISOString();
      const contactMailEnabled = body.contactMailEnabled === false ? 0 : 1;
      const conversationsEnabled = body.conversationsEnabled === false ? 0 : 1;

      await env.MAIL_DB.prepare(
        `UPDATE push_subscriptions
            SET contact_mail_enabled = ?, conversations_enabled = ?, updated_at = ?
          WHERE endpoint = ? AND staff_email = ?`,
      )
        .bind(contactMailEnabled, conversationsEnabled, nowIso, endpoint, staffEmail)
        .run();

      return jsonResponse({ ok: true }, 200, corsHeaders);
    }

    if (request.method === 'POST' && url.pathname === '/api/push/unsubscribe') {
      let body: { endpoint?: string };
      try {
        body = (await request.json()) as { endpoint?: string };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }
      const endpoint = (body.endpoint || '').trim();
      if (!endpoint) {
        return jsonResponse({ error: 'Endpoint manquant.' }, 400, corsHeaders);
      }
      await ensurePushTables(env.MAIL_DB);
      await env.MAIL_DB.prepare(
        `DELETE FROM push_subscriptions WHERE endpoint = ? AND staff_email = ?`,
      )
        .bind(endpoint, staffEmail)
        .run();
      return jsonResponse({ ok: true }, 200, corsHeaders);
    }

    if (request.method === 'POST' && url.pathname === '/api/push/notify') {
      let body: {
        kind?: 'internal';
        peerEmail?: string;
        conversationId?: string;
        preview?: string;
      };
      try {
        body = (await request.json()) as {
          kind?: 'internal';
          peerEmail?: string;
          conversationId?: string;
          preview?: string;
        };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }

      const peerEmail = normalizeEmail(body.peerEmail);
      const peerStaff = STAFF_DIRECTORY[peerEmail];
      if (!peerStaff || peerEmail === staffEmail) {
        return jsonResponse({ error: 'Destinataire interne invalide.' }, 400, corsHeaders);
      }

      const preview = (body.preview || 'Nouveau message interne').replace(/\s+/g, ' ').trim().slice(0, 180);
      const senderSlug = staffInfo.slug;
      const targetUrl = `/?chat=${encodeURIComponent(senderSlug)}#chat-interne`;
      const convId = (body.conversationId || senderSlug).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);

      const summary = await sendWebPushToStaffEmails({
        env,
        targetEmails: [peerEmail],
        channel: 'conversations',
        payload: {
          kind: 'internal',
          title: `Conversation · ${staffInfo.conversationName}`,
          body: preview,
          url: targetUrl,
          tag: `greenhand-chat-${senderSlug}`,
          messageId: convId,
          peerSlug: senderSlug,
          mailboxAddress: peerEmail,
          senderLabel: `${staffInfo.conversationName} (Interne)`,
          subject: 'Message interne d’équipe',
        },
      });

      return jsonResponse({ ok: true, ...summary }, 200, corsHeaders);
    }

    if (request.method === 'POST' && url.pathname === '/api/push/test') {
      let body: { kind?: 'inquiry' | 'internal' };
      try {
        body = (await request.json()) as { kind?: 'inquiry' | 'internal' };
      } catch {
        return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
      }
      const isInternal = body.kind === 'internal';
      const payload = isInternal
        ? {
            kind: 'internal' as const,
            title: `Test · Conversation (${staffInfo.conversationName})`,
            body: 'Les notifications de conversation fonctionnent même hors du site.',
            url: '/#chat-interne',
            tag: `greenhand-test-chat-${Date.now()}`,
            messageId: `test-chat-${Date.now()}`,
            mailboxAddress: staffEmail,
            senderLabel: 'Test · Équipe interne',
            subject: 'Notification conversation hors du site',
          }
        : {
            kind: 'inquiry' as const,
            title: `Test · Courrier ${officialMailbox}`,
            body: 'Les notifications pour les courriers officiels fonctionnent même hors du site.',
            url: '/#messagerie',
            tag: `greenhand-test-mail-${Date.now()}`,
            messageId: `test-mail-${Date.now()}`,
            mailboxAddress: officialMailbox,
            senderLabel: 'Test · Client externe',
            subject: `Notification courrier hors du site`,
          };

      const summary = await sendWebPushToStaffEmails({
        env,
        targetEmails: [staffEmail],
        channel: isInternal ? 'conversations' : 'contact_mail',
        payload,
      });

      if (summary.sent === 0 && summary.failed === 0) {
        return jsonResponse(
          {
            ok: false,
            error: 'Aucun appareil abonné trouvé pour votre compte. Activez d’abord les alertes hors du site.',
          },
          400,
          corsHeaders,
        );
      }

      return jsonResponse({ ok: true, ...summary }, 200, corsHeaders);
    }

    return jsonResponse({ error: 'Route introuvable.' }, 404, corsHeaders);
  },

  async email(
    message: ForwardableEmailMessage,
    env: Env,
    ctx?: ExecutionContext,
  ): Promise<void> {
    const allowedMailboxes = getAllowedMailboxes(env);
    const recipientMailbox = normalizeEmail(message.to);

    if (!allowedMailboxes.has(recipientMailbox)) {
      message.setReject('Adresse e-mail inconnue sur greenhandcoopca.com.');
      return;
    }

    if (!env.MAIL_DB) {
      message.setReject('Base D1 non configurée sur le Worker de réception.');
      return;
    }

    const rawBuffer = await new Response(message.raw).arrayBuffer();
    const parsed = await PostalMime.parse(rawBuffer);

    const fromEmail = normalizeEmail(parsed.from?.address || message.from) || 'inconnu@domaine.ext';
    const fromName = (parsed.from?.name || fromEmail).trim().slice(0, 120);

    const toEmails = (parsed.to || [])
      .map((entry) => normalizeEmail(entry.address))
      .filter(Boolean);
    if (!toEmails.includes(recipientMailbox)) {
      toEmails.unshift(recipientMailbox);
    }

    const ccEmails = (parsed.cc || [])
      .map((entry) => normalizeEmail(entry.address))
      .filter(Boolean);

    const subject = (parsed.subject || '(Sans objet)').trim().slice(0, 240);
    const rawText = (parsed.text || '').trim();
    const textBody = (rawText || (parsed.html ? stripHtmlTags(parsed.html) : '')).slice(0, 20000);
    const receivedIso = parsed.date ? new Date(parsed.date).toISOString() : new Date().toISOString();
    const createdIso = new Date().toISOString();
    const messageId = crypto.randomUUID().replace(/-/g, '');

    await env.MAIL_DB.prepare(
      `INSERT INTO mail_messages
       (id, mailbox_address, created_by_email, direction, folder, is_important, is_read,
        from_name, from_email, to_emails, cc_emails, subject, snippet, text_body,
        in_reply_to, external_message_id, delivery_status, attachment_count,
        received_at, created_at, updated_at)
       VALUES (?, ?, ?, 'inbound', 'inbox', 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received', 0, ?, ?, ?)`,
    )
      .bind(
        messageId,
        recipientMailbox,
        fromEmail,
        fromName,
        fromEmail,
        JSON.stringify(toEmails),
        JSON.stringify(ccEmails),
        subject,
        buildSnippet(textBody),
        textBody,
        (parsed.inReplyTo || '').trim().slice(0, 240),
        (parsed.messageId || `<${messageId}@greenhandcoopca.com>`).slice(0, 240),
        receivedIso,
        createdIso,
        createdIso,
      )
      .run();

    let savedAttachments = 0;
    const skippedNotes: string[] = [];

    for (const att of parsed.attachments || []) {
      const mimeType = normalizeEmail(att.mimeType) || 'application/octet-stream';
      const fileName = sanitizeFileName(att.filename ?? undefined);

      let bytes: Uint8Array;
      if (att.content instanceof Uint8Array) {
        bytes = att.content;
      } else if (att.content instanceof ArrayBuffer) {
        bytes = new Uint8Array(att.content);
      } else {
        bytes = new TextEncoder().encode(String(att.content));
      }

      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        skippedNotes.push(`Pièce jointe ignorée (format non autorisé) : ${fileName}`);
        continue;
      }
      if (bytes.length > MAX_ATTACHMENT_BYTES) {
        skippedNotes.push(`Pièce jointe trop volumineuse (> 5 Mo) : ${fileName}`);
        continue;
      }

      const stored = await storeAttachment({
        env,
        mailboxAddress: recipientMailbox,
        messageId,
        fileName,
        mimeType,
        bytes,
      });

      if (stored) {
        savedAttachments++;
      } else {
        skippedNotes.push(
          `Pièce jointe non stockée (activez Cloudflare R2 pour > 150 Ko) : ${fileName}`,
        );
      }
    }

    if (savedAttachments > 0 || skippedNotes.length > 0) {
      const finalBody =
        skippedNotes.length > 0
          ? `${textBody}\n\n---\n${skippedNotes.join('\n')}`.trim().slice(0, 20000)
          : textBody;
      await env.MAIL_DB.prepare(
        `UPDATE mail_messages SET attachment_count = ?, text_body = ?, snippet = ? WHERE id = ?`,
      )
        .bind(savedAttachments, finalBody, buildSnippet(finalBody), messageId)
        .run();
    }

    // Dispatch real Web Push notifications outside the site (even when closed/locked)
    const officialMailbox = getOfficialMailbox(env);
    const targetEmails =
      recipientMailbox === officialMailbox
        ? Object.keys(STAFF_DIRECTORY)
        : [recipientMailbox];
    const pushPromise = sendWebPushToStaffEmails({
      env,
      targetEmails,
      channel: 'contact_mail',
      payload: {
        kind: recipientMailbox === officialMailbox ? 'inquiry' : 'mail',
        title:
          recipientMailbox === officialMailbox
            ? `Courrier · ${officialMailbox}`
            : `E-mail · ${recipientMailbox}`,
        body: `${fromName} — ${subject}`,
        url: `/?mail=${encodeURIComponent(messageId)}#messagerie`,
        tag: `greenhand-mail-${messageId}`,
        messageId,
        mailboxAddress: recipientMailbox,
        senderLabel: `${fromName} (E-mail)`,
        subject,
      },
    }).catch((err) => {
      console.error('Web Push inbound email error:', err);
    });

    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(pushPromise);
    } else {
      await pushPromise;
    }
  },
};
