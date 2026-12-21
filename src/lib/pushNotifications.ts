import { getMailApiBaseUrl } from './mailApi';

export interface PushChannelPreferences {
  contactMailEnabled: boolean;
  conversationsEnabled: boolean;
}

function buildApiUrl(path: string): string {
  const base = getMailApiBaseUrl();
  return base ? `${base}${path}` : path;
}

function urlBase64ToUint8Array(base64UrlString: string): Uint8Array<ArrayBuffer> {
  const padded = base64UrlString.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = window.atob(padded + '='.repeat(padLen));
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function arrayBufferToBase64Url(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function registerAppServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return registration;
  } catch {
    return null;
  }
}

export async function getExistingPushSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) return null;
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}

async function fetchVapidPublicKey(): Promise<string> {
  const response = await fetch(buildApiUrl('/api/push/public-key'), {
    method: 'GET',
    cache: 'no-store',
  });
  const contentType = response.headers.get('content-type') ?? '';
  if (!response.ok || !contentType.includes('application/json')) {
    throw new Error(
      'Serveur de notifications push inaccessible. Vérifiez que le Worker Cloudflare est déployé.',
    );
  }
  const data = (await response.json()) as { ok?: boolean; publicKey?: string; error?: string };
  if (!data.ok || !data.publicKey) {
    throw new Error(data.error || 'Clé publique push introuvable sur le serveur.');
  }
  return data.publicKey;
}

export async function subscribeDeviceToWebPush(
  firebaseIdToken: string,
  prefs: PushChannelPreferences,
): Promise<PushSubscription> {
  if (!isWebPushSupported()) {
    throw new Error(
      'Les notifications hors du site ne sont pas prises en charge sur ce navigateur.',
    );
  }

  const registration =
    (await registerAppServiceWorker()) ?? (await navigator.serviceWorker.ready);
  const readyReg = await navigator.serviceWorker.ready;
  const activeReg = readyReg || registration;

  const publicKey = await fetchVapidPublicKey();
  const applicationServerKey = urlBase64ToUint8Array(publicKey);

  let subscription = await activeReg.pushManager.getSubscription();
  if (subscription) {
    const existingKey = subscription.options?.applicationServerKey;
    if (existingKey && arrayBufferToBase64Url(existingKey) !== publicKey) {
      await subscription.unsubscribe().catch(() => {});
      subscription = null;
    }
  }

  if (!subscription) {
    subscription = await activeReg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });
  }

  const p256dh = arrayBufferToBase64Url(subscription.getKey('p256dh'));
  const authKey = arrayBufferToBase64Url(subscription.getKey('auth'));
  if (!p256dh || !authKey) {
    throw new Error('Impossible de lire les clés de chiffrement de l’abonnement push.');
  }

  const saveResp = await fetch(buildApiUrl('/api/push/subscribe'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${firebaseIdToken}`,
    },
    body: JSON.stringify({
      endpoint: subscription.endpoint,
      p256dh,
      auth: authKey,
      contactMailEnabled: prefs.contactMailEnabled,
      conversationsEnabled: prefs.conversationsEnabled,
      userAgent: navigator.userAgent.slice(0, 240),
    }),
  });

  if (!saveResp.ok) {
    const body = (await saveResp.json().catch(() => ({}))) as { error?: string };
    throw new Error(
      body.error || 'Impossible d’enregistrer cet appareil pour les notifications hors du site.',
    );
  }

  return subscription;
}

export async function syncPushPreferences(
  firebaseIdToken: string,
  prefs: PushChannelPreferences,
): Promise<void> {
  const subscription = await getExistingPushSubscription();
  if (!subscription) return;
  try {
    await fetch(buildApiUrl('/api/push/preferences'), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      body: JSON.stringify({
        endpoint: subscription.endpoint,
        contactMailEnabled: prefs.contactMailEnabled,
        conversationsEnabled: prefs.conversationsEnabled,
      }),
    });
  } catch {
    // non-fatal sync
  }
}

export async function unsubscribeDeviceFromWebPush(firebaseIdToken: string): Promise<void> {
  const subscription = await getExistingPushSubscription();
  if (!subscription) return;

  const endpoint = subscription.endpoint;
  await subscription.unsubscribe().catch(() => {});

  try {
    await fetch(buildApiUrl('/api/push/unsubscribe'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      body: JSON.stringify({ endpoint }),
    });
  } catch {
    // ignore network failure after local unsubscribe
  }
}

export async function notifyPeerInternalMessage(
  firebaseIdToken: string,
  payload: {
    peerEmail: string;
    conversationId: string;
    preview: string;
  },
): Promise<void> {
  try {
    await fetch(buildApiUrl('/api/push/notify'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      body: JSON.stringify({
        kind: 'internal',
        peerEmail: payload.peerEmail,
        conversationId: payload.conversationId,
        preview: payload.preview.slice(0, 180),
      }),
    });
  } catch {
    // Non-blocking best-effort background push
  }
}

export async function notifyPublicInquiryPush(payload: {
  inquiryId: string;
  fullName: string;
  topic: string;
  preview: string;
}): Promise<void> {
  try {
    await fetch(buildApiUrl('/api/push/public-inquiry'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inquiryId: payload.inquiryId.slice(0, 80),
        fullName: payload.fullName.slice(0, 100),
        topic: payload.topic.slice(0, 140),
        preview: payload.preview.slice(0, 180),
      }),
    });
  } catch {
    // Non-blocking best-effort background push
  }
}

export async function sendServerTestPush(
  firebaseIdToken: string,
  kind: 'inquiry' | 'internal',
): Promise<{ sent: number; failed: number }> {
  const response = await fetch(buildApiUrl('/api/push/test'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${firebaseIdToken}`,
    },
    body: JSON.stringify({ kind }),
  });
  const body = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    sent?: number;
    failed?: number;
    error?: string;
  };
  if (!response.ok || !body.ok) {
    throw new Error(body.error || 'Échec de l’envoi de la notification test hors du site.');
  }
  return {
    sent: Number(body.sent ?? 0),
    failed: Number(body.failed ?? 0),
  };
}
