const SOUND_PREF_KEY = 'greenhand_chat_sound_enabled';
const CONTACT_MAIL_SOUND_KEY = 'greenhand_sound_contact_mail';
const CONVERSATION_SOUND_KEY = 'greenhand_sound_conversations';
const NOTIFICATION_ICON_URL = '/android-chrome-192x192.png';

let sharedAudioCtx: AudioContext | null = null;

export type AlertKind = 'inquiry' | 'internal' | 'mail';

export interface InAppMailAlert {
  id: string;
  kind?: AlertKind;
  messageId: string;
  peerSlug?: string;
  mailboxAddress: string;
  senderLabel: string;
  subject: string;
  preview: string;
}

export type BrowserNotificationState = NotificationPermission | 'unsupported';

function getBooleanPref(key: string, fallback: boolean): boolean {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : raw === 'true';
  } catch {
    return fallback;
  }
}

function setBooleanPref(key: string, enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(enabled));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getSoundPreference(): boolean {
  return getBooleanPref(SOUND_PREF_KEY, true);
}

export function setSoundPreference(enabled: boolean): void {
  setBooleanPref(SOUND_PREF_KEY, enabled);
}

export function getContactMailSoundPreference(): boolean {
  return getBooleanPref(CONTACT_MAIL_SOUND_KEY, true);
}

export function setContactMailSoundPreference(enabled: boolean): void {
  setBooleanPref(CONTACT_MAIL_SOUND_KEY, enabled);
}

export function getConversationSoundPreference(): boolean {
  return getBooleanPref(CONVERSATION_SOUND_KEY, true);
}

export function setConversationSoundPreference(enabled: boolean): void {
  setBooleanPref(CONVERSATION_SOUND_KEY, enabled);
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockNotificationAudio(): void {
  try {
    getOrCreateAudioContext();
  } catch {
    // Ignore browser autoplay restrictions until user gesture
  }
}

/**
 * Distinct formal bell chime for emails arriving at contact@greenhandcoopca.com
 * (ascending major triad E5 -> G#5 -> B5, followed by confirmation chime B5 -> E6).
 */
export function playContactMailRingtone(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const pattern: Array<{ freq: number; offset: number; duration: number; peak: number; type: OscillatorType }> = [
      { freq: 659.25, offset: 0.0, duration: 0.34, peak: 0.11, type: 'triangle' }, // E5
      { freq: 830.61, offset: 0.14, duration: 0.34, peak: 0.11, type: 'triangle' }, // G#5
      { freq: 987.77, offset: 0.28, duration: 0.42, peak: 0.12, type: 'triangle' }, // B5
      { freq: 987.77, offset: 0.62, duration: 0.3, peak: 0.09, type: 'sine' }, // B5
      { freq: 1318.51, offset: 0.76, duration: 0.52, peak: 0.12, type: 'sine' }, // E6
    ];

    for (const note of pattern) {
      const start = now + note.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(note.peak, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + note.duration + 0.04);

      // Soft harmonic bell shimmer
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(note.freq * 2, start);
      shimmerGain.gain.setValueAtTime(0.0001, start);
      shimmerGain.gain.exponentialRampToValueAtTime(note.peak * 0.22, start + 0.015);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration * 0.75);

      shimmer.connect(shimmerGain);
      shimmerGain.connect(ctx.destination);
      shimmer.start(start);
      shimmer.stop(start + note.duration + 0.02);
    }
  } catch {
    // Ignore browser autoplay restrictions until first user interaction
  }
}

/**
 * Distinct crisp double-pop tone for private 1-to-1 team conversations
 * (quick playful C5 -> G5 bounce, clearly different from incoming official mail).
 */
export function playConversationRingtone(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const pops: Array<{ freqStart: number; freqEnd: number; offset: number; duration: number; peak: number }> = [
      { freqStart: 523.25, freqEnd: 587.33, offset: 0.0, duration: 0.14, peak: 0.1 }, // C5 -> D5
      { freqStart: 783.99, freqEnd: 880.0, offset: 0.13, duration: 0.2, peak: 0.11 }, // G5 -> A5
    ];

    for (const pop of pops) {
      const start = now + pop.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(pop.freqStart, start);
      osc.frequency.exponentialRampToValueAtTime(pop.freqEnd, start + 0.045);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(pop.peak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + pop.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + pop.duration + 0.03);
    }
  } catch {
    // Ignore browser autoplay restrictions until first user interaction
  }
}

export function playNotificationChime(kind: AlertKind = 'inquiry'): void {
  if (kind === 'internal') {
    playConversationRingtone();
    return;
  }
  playContactMailRingtone();
}

export function triggerAlertVibration(kind: AlertKind = 'inquiry'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    if (kind === 'internal') {
      navigator.vibrate([80, 50, 80]);
    } else {
      navigator.vibrate([160, 80, 160, 80, 260]);
    }
  } catch {
    // Ignore unsupported vibration errors
  }
}

export function getBrowserNotificationPermission(): BrowserNotificationState {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationState> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function showBrowserNotification(
  alert: InAppMailAlert,
  onSelect?: () => void,
): boolean {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const isInternal = alert.kind === 'internal';
  const title = isInternal
    ? `Conversation · ${alert.senderLabel}`
    : alert.kind === 'inquiry'
      ? `Courrier · ${alert.mailboxAddress}`
      : `E-mail · ${alert.mailboxAddress}`;

  const bodyLines = isInternal
    ? [alert.preview || alert.subject]
    : [alert.senderLabel, alert.subject, alert.preview].filter(Boolean);

  try {
    const notification = new Notification(title, {
      body: bodyLines.join(' — ').slice(0, 220),
      icon: NOTIFICATION_ICON_URL,
      badge: NOTIFICATION_ICON_URL,
      tag: isInternal
        ? `greenhand-chat-${alert.peerSlug ?? alert.messageId}`
        : `greenhand-mail-${alert.messageId}`,
    });

    notification.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore window focus restriction
      }
      notification.close();
      onSelect?.();
    };
    return true;
  } catch {
    return false;
  }
}
