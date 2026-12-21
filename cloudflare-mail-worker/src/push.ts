/**
 * Pure Web Crypto (RFC 8291 aes128gcm + RFC 8292 VAPID ES256) Web Push sender
 * for Cloudflare Workers — zero external npm dependencies and safe global scope.
 */

export interface PushEnv {
  MAIL_DB: D1Database;
  OFFICIAL_MAILBOX?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
}

export interface PushNotificationPayload {
  kind: 'inquiry' | 'mail' | 'internal';
  title: string;
  body: string;
  url: string;
  tag?: string;
  messageId?: string;
  peerSlug?: string;
  mailboxAddress?: string;
  senderLabel?: string;
  subject?: string;
}

interface PushSubscriptionRow {
  id: string;
  staff_email: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  contact_mail_enabled: number;
  conversations_enabled: number;
}

interface StoredVapidKeys {
  publicKey: string;
  privateKeyJwk: JsonWebKey;
}

const VAPID_PUBLIC_CONFIG_KEY = 'vapid_public_key';
const VAPID_PRIVATE_CONFIG_KEY = 'vapid_private_jwk';
const DEFAULT_VAPID_SUBJECT = 'mailto:contact@greenhandcoopca.com';

let schemaEnsured = false;

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function concatBytes(...chunks: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const buffer = new ArrayBuffer(total);
  const out = new Uint8Array(buffer);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function derToRawP256Signature(sigBytes: Uint8Array): Uint8Array<ArrayBuffer> {
  if (sigBytes.length === 64) {
    const buf = new ArrayBuffer(64);
    const out = new Uint8Array(buf);
    out.set(sigBytes);
    return out;
  }
  // Fallback DER sequence parser (0x30 len 0x02 rLen r 0x02 sLen s)
  if (sigBytes[0] !== 0x30) {
    throw new Error('Signature ECDSA inattendue.');
  }
  let offset = 2;
  if (sigBytes[1] & 0x80) {
    offset = 2 + (sigBytes[1] & 0x7f);
  }
  if (sigBytes[offset] !== 0x02) throw new Error('Composante R ECDSA invalide.');
  const rLen = sigBytes[offset + 1];
  const r = sigBytes.subarray(offset + 2, offset + 2 + rLen);
  offset += 2 + rLen;
  if (sigBytes[offset] !== 0x02) throw new Error('Composante S ECDSA invalide.');
  const sLen = sigBytes[offset + 1];
  const s = sigBytes.subarray(offset + 2, offset + 2 + sLen);

  const buf = new ArrayBuffer(64);
  const raw = new Uint8Array(buf);
  const rTrim = r.length > 32 ? r.subarray(r.length - 32) : r;
  const sTrim = s.length > 32 ? s.subarray(s.length - 32) : s;
  raw.set(rTrim, 32 - rTrim.length);
  raw.set(sTrim, 64 - sTrim.length);
  return raw;
}

export async function ensurePushTables(db: D1Database): Promise<void> {
  if (schemaEnsured) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS push_config (
         key TEXT PRIMARY KEY,
         value TEXT NOT NULL,
         updated_at TEXT NOT NULL
       )`,
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS push_subscriptions (
         id TEXT PRIMARY KEY,
         staff_email TEXT NOT NULL,
         endpoint TEXT NOT NULL UNIQUE,
         p256dh TEXT NOT NULL,
         auth TEXT NOT NULL,
         contact_mail_enabled INTEGER NOT NULL DEFAULT 1,
         conversations_enabled INTEGER NOT NULL DEFAULT 1,
         user_agent TEXT NOT NULL DEFAULT '',
         created_at TEXT NOT NULL,
         updated_at TEXT NOT NULL
       )`,
    )
    .run();

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_push_subscriptions_staff
         ON push_subscriptions (staff_email)`,
    )
    .run();

  schemaEnsured = true;
}

async function generateVapidKeyPair(): Promise<StoredVapidKeys> {
  const keyPair = (await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair;

  const publicRaw = new Uint8Array(
    (await crypto.subtle.exportKey('raw', keyPair.publicKey)) as ArrayBuffer,
  );
  const privateKeyJwk = (await crypto.subtle.exportKey('jwk', keyPair.privateKey)) as JsonWebKey;
  return {
    publicKey: base64UrlEncode(publicRaw),
    privateKeyJwk,
  };
}

export async function getOrCreateVapidKeys(env: PushEnv): Promise<StoredVapidKeys> {
  // Optional explicit secret overrides
  const envPublic = env.VAPID_PUBLIC_KEY?.trim();
  const envPrivate = env.VAPID_PRIVATE_KEY?.trim();
  if (envPublic && envPrivate) {
    const pubBytes = base64UrlDecode(envPublic);
    if (pubBytes.length === 65 && pubBytes[0] === 0x04) {
      const x = base64UrlEncode(pubBytes.subarray(1, 33));
      const y = base64UrlEncode(pubBytes.subarray(33, 65));
      return {
        publicKey: envPublic,
        privateKeyJwk: {
          kty: 'EC',
          crv: 'P-256',
          x,
          y,
          d: envPrivate,
          ext: true,
        },
      };
    }
  }

  await ensurePushTables(env.MAIL_DB);
  const existingRows = await env.MAIL_DB.prepare(
    `SELECT key, value FROM push_config WHERE key IN (?, ?)`,
  )
    .bind(VAPID_PUBLIC_CONFIG_KEY, VAPID_PRIVATE_CONFIG_KEY)
    .all<{ key: string; value: string }>();

  const map = new Map((existingRows.results || []).map((r) => [r.key, r.value]));
  const storedPub = map.get(VAPID_PUBLIC_CONFIG_KEY);
  const storedPriv = map.get(VAPID_PRIVATE_CONFIG_KEY);
  if (storedPub && storedPriv) {
    try {
      const parsedJwk = JSON.parse(storedPriv) as JsonWebKey;
      if (parsedJwk && parsedJwk.d && parsedJwk.x && parsedJwk.y) {
        return { publicKey: storedPub, privateKeyJwk: parsedJwk };
      }
    } catch {
      // Regenerate below if corrupted
    }
  }

  const generated = await generateVapidKeyPair();
  const nowIso = new Date().toISOString();
  await env.MAIL_DB.prepare(
    `INSERT INTO push_config (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  )
    .bind(VAPID_PUBLIC_CONFIG_KEY, generated.publicKey, nowIso)
    .run();

  await env.MAIL_DB.prepare(
    `INSERT INTO push_config (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  )
    .bind(VAPID_PRIVATE_CONFIG_KEY, JSON.stringify(generated.privateKeyJwk), nowIso)
    .run();

  return generated;
}

async function createVapidAuthHeader(
  endpoint: string,
  keys: StoredVapidKeys,
  subject: string,
): Promise<string> {
  const origin = new URL(endpoint).origin;
  const encoder = new TextEncoder();
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const payloadB64 = base64UrlEncode(
    encoder.encode(
      JSON.stringify({
        aud: origin,
        exp,
        sub: subject || DEFAULT_VAPID_SUBJECT,
      }),
    ),
  );
  const signingInput = encoder.encode(`${headerB64}.${payloadB64}`);

  const privateKey = await crypto.subtle.importKey(
    'jwk',
    keys.privateKeyJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );

  const signatureBuffer = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    signingInput,
  );
  const rawSig = derToRawP256Signature(new Uint8Array(signatureBuffer));
  const jwt = `${headerB64}.${payloadB64}.${base64UrlEncode(rawSig)}`;
  return `vapid t=${jwt}, k=${keys.publicKey}`;
}

async function encryptWebPushPayload(
  payloadJson: string,
  p256dhBase64Url: string,
  authBase64Url: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const encoder = new TextEncoder();
  const uaPublicBytes = base64UrlDecode(p256dhBase64Url);
  const authSecret = base64UrlDecode(authBase64Url);

  if (uaPublicBytes.length !== 65 || uaPublicBytes[0] !== 0x04) {
    throw new Error('Clé publique p256dh invalide.');
  }
  if (authSecret.length < 16) {
    throw new Error('Secret auth Push invalide.');
  }

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    uaPublicBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );

  const asKeyPair = (await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits'],
  )) as CryptoKeyPair;

  const asPublicRaw = new Uint8Array(
    (await crypto.subtle.exportKey('raw', asKeyPair.publicKey)) as ArrayBuffer,
  );
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: uaPublicKey } as unknown as SubtleCryptoDeriveKeyAlgorithm,
      asKeyPair.privateKey,
      256,
    ),
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));

  // RFC 8291 §3.3 IKM derivation
  const keyInfo = concatBytes(
    encoder.encode('WebPush: info\0'),
    uaPublicBytes,
    asPublicRaw,
  );
  const ecdhHkdfKey = await crypto.subtle.importKey('raw', ecdhSecret, 'HKDF', false, [
    'deriveBits',
  ]);
  const ikm = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt: authSecret, info: keyInfo },
      ecdhHkdfKey,
      256,
    ),
  );

  // RFC 8188 §2.2-2.3 CEK & nonce derivation
  const ikmHkdfKey = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const cek = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt,
        info: encoder.encode('Content-Encoding: aes128gcm\0'),
      },
      ikmHkdfKey,
      128,
    ),
  );
  const nonce = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt,
        info: encoder.encode('Content-Encoding: nonce\0'),
      },
      ikmHkdfKey,
      96,
    ),
  );

  const plaintext = concatBytes(encoder.encode(payloadJson), new Uint8Array([0x02]));
  const aesKey = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, [
    'encrypt',
  ]);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, aesKey, plaintext),
  );

  const headerBuf = new ArrayBuffer(21);
  const headerView = new DataView(headerBuf);
  const headerBytes = new Uint8Array(headerBuf);
  headerBytes.set(salt, 0);
  headerView.setUint32(16, 4096, false); // record size (big-endian)
  headerBytes[20] = asPublicRaw.length; // 65 bytes

  return concatBytes(headerBytes, asPublicRaw, ciphertext);
}

export async function sendPushToSubscription(
  sub: PushSubscriptionRow,
  payload: PushNotificationPayload,
  keys: StoredVapidKeys,
  subject: string,
): Promise<{ ok: boolean; status: number; expired: boolean }> {
  const payloadJson = JSON.stringify(payload);
  const body = await encryptWebPushPayload(payloadJson, sub.p256dh, sub.auth);
  const authHeader = await createVapidAuthHeader(sub.endpoint, keys, subject);

  const response = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '86400',
      Urgency: 'high',
    },
    body,
  });

  const expired = response.status === 404 || response.status === 410;
  return {
    ok: response.ok || response.status === 201,
    status: response.status,
    expired,
  };
}

export async function sendWebPushToStaffEmails(params: {
  env: PushEnv;
  targetEmails: string[];
  channel: 'contact_mail' | 'conversations';
  payload: PushNotificationPayload;
}): Promise<{ sent: number; failed: number; removed: number }> {
  const { env, targetEmails, channel, payload } = params;
  const uniqueEmails = Array.from(
    new Set(targetEmails.map((e) => e.trim().toLowerCase()).filter(Boolean)),
  );
  if (uniqueEmails.length === 0 || !env.MAIL_DB) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  await ensurePushTables(env.MAIL_DB);
  const placeholders = uniqueEmails.map(() => '?').join(',');
  const channelColumn =
    channel === 'conversations' ? 'conversations_enabled' : 'contact_mail_enabled';

  const result = await env.MAIL_DB.prepare(
    `SELECT id, staff_email, endpoint, p256dh, auth, contact_mail_enabled, conversations_enabled
       FROM push_subscriptions
      WHERE staff_email IN (${placeholders}) AND ${channelColumn} = 1`,
  )
    .bind(...uniqueEmails)
    .all<PushSubscriptionRow>();

  const subs = result.results || [];
  if (subs.length === 0) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  const keys = await getOrCreateVapidKeys(env);
  const subject = env.VAPID_SUBJECT?.trim() || DEFAULT_VAPID_SUBJECT;

  let sent = 0;
  let failed = 0;
  let removed = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        const res = await sendPushToSubscription(sub, payload, keys, subject);
        if (res.ok) {
          sent++;
        } else if (res.expired) {
          removed++;
          await env.MAIL_DB.prepare(`DELETE FROM push_subscriptions WHERE id = ?`)
            .bind(sub.id)
            .run();
        } else {
          failed++;
        }
      } catch {
        failed++;
      }
    }),
  );

  return { sent, failed, removed };
}

export async function isValidPushEndpoint(endpoint: string): Promise<boolean> {
  try {
    const parsed = new URL(endpoint);
    return parsed.protocol === 'https:' && endpoint.length <= 2048;
  } catch {
    return false;
  }
}
