/* Service Worker — Notifications hors du site GREEN HAND COOP CA */

const DEFAULT_ICON = '/android-chrome-192x192.png';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = {
        kind: 'inquiry',
        title: 'GREEN HAND COOP CA',
        body: event.data.text() || 'Nouveau message reçu.',
      };
    }
  }

  const kind =
    payload.kind === 'internal'
      ? 'internal'
      : payload.kind === 'mail'
        ? 'mail'
        : 'inquiry';
  const isInternal = kind === 'internal';

  const title =
    typeof payload.title === 'string' && payload.title.trim()
      ? payload.title.trim()
      : isInternal
        ? 'Conversation interne · GREEN HAND'
        : 'Courrier · contact@greenhandcoopca.com';

  const body =
    typeof payload.body === 'string' && payload.body.trim()
      ? payload.body.trim()
      : isInternal
        ? 'Vous avez reçu un nouveau message interne.'
        : 'Un nouveau courrier est arrivé.';

  const targetUrl =
    typeof payload.url === 'string' && payload.url.startsWith('/')
      ? payload.url
      : isInternal
        ? '/#chat-interne'
        : '/#messagerie';

  const tag =
    typeof payload.tag === 'string' && payload.tag.trim()
      ? payload.tag.trim()
      : isInternal
        ? `greenhand-chat-${payload.peerSlug || payload.messageId || 'new'}`
        : `greenhand-mail-${payload.messageId || 'new'}`;

  const vibratePattern = isInternal ? [90, 60, 90] : [200, 100, 200, 100, 300];

  const notificationOptions = {
    body: body.slice(0, 240),
    icon: DEFAULT_ICON,
    badge: DEFAULT_ICON,
    tag,
    renotify: true,
    silent: false,
    requireInteraction: !isInternal,
    vibrate: vibratePattern,
    timestamp: Date.now(),
    data: {
      url: targetUrl,
      kind,
      messageId: payload.messageId || '',
      peerSlug: payload.peerSlug || '',
      mailboxAddress: payload.mailboxAddress || 'contact@greenhandcoopca.com',
      senderLabel: payload.senderLabel || title,
      subject: payload.subject || title,
      preview: body,
    },
  };

  const handlePush = async () => {
    // 1. Forward to any open tab so custom distinct Web Audio ringtones play immediately
    const clientList = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    });
    for (const client of clientList) {
      try {
        client.postMessage({
          type: 'GREENHAND_PUSH_RECEIVED',
          alert: notificationOptions.data,
        });
      } catch {
        // Ignore closed/unresponsive client
      }
    }

    // 2. Always display real OS notification (visible outside the site / locked screen)
    await self.registration.showNotification(title, notificationOptions);
  };

  event.waitUntil(handlePush());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const targetUrl =
    typeof data.url === 'string' && data.url.startsWith('/') ? data.url : '/#messagerie';

  const openOrFocus = async () => {
    const clientList = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    });

    for (const client of clientList) {
      try {
        const clientUrl = new URL(client.url);
        if (clientUrl.origin === self.location.origin) {
          if ('focus' in client) {
            await client.focus();
          }
          client.postMessage({
            type: 'GREENHAND_NOTIFICATION_CLICK',
            data,
          });
          return;
        }
      } catch {
        // continue checking other clients
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  };

  event.waitUntil(openOrFocus());
});

self.addEventListener('pushsubscriptionchange', (event) => {
  const notifyClients = async () => {
    const clientList = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    });
    for (const client of clientList) {
      try {
        client.postMessage({ type: 'GREENHAND_PUSH_RESUBSCRIBE' });
      } catch {
        // ignore
      }
    }
  };
  event.waitUntil(notifyClients());
});
