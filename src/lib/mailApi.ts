import {
  ALLOWED_ATTACHMENT_MIME_TYPES,
  MAX_ATTACHMENT_DATA_LENGTH,
  MAX_ATTACHMENT_NAME_LENGTH,
} from './chatAttachments';

export type MailFolder = 'inbox' | 'sent' | 'drafts' | 'trash';

export interface StaffUserInfo {
  email: string;
  roleLabel: string;
  isAdmin: boolean;
  passwordChanged: boolean;
}

export interface MailUserSession {
  token: string;
  user: StaffUserInfo;
}

export interface MailMessageRecord {
  id: string;
  mailboxAddress: string;
  createdByEmail: string;
  direction: 'inbound' | 'outbound';
  folder: MailFolder;
  isImportant: boolean;
  isRead: boolean;
  fromName: string;
  fromEmail: string;
  toEmails: string[];
  ccEmails: string[];
  subject: string;
  snippet: string;
  textBody: string;
  inReplyTo: string;
  externalMessageId: string;
  deliveryStatus: 'draft' | 'sent' | 'received' | 'failed';
  attachmentCount: number;
  receivedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface MailAttachmentRecord {
  id: string;
  mailboxAddress: string;
  fileName: string;
  mimeType: string;
  size: number;
  storageType: 'inline' | 'r2';
  r2Key: string;
  dataUrl: string;
}

export interface TeamAccountStatus {
  email: string;
  roleLabel: string;
  activated: boolean;
  passwordChanged: boolean;
  updatedAt: string | null;
}

export interface OutboundAttachmentPayload {
  fileName: string;
  mimeType: string;
  size: number;
  base64Content: string;
  dataUrl: string;
}

export interface SendRealEmailPayload {
  fromAddress: string;
  toEmails: string[];
  ccEmails: string[];
  subject: string;
  textBody: string;
  inReplyTo?: string;
  draftId?: string;
  attachments: OutboundAttachmentPayload[];
}

export interface SaveDraftPayload {
  draftId?: string;
  mailboxAddress: string;
  toEmails: string[];
  ccEmails: string[];
  subject: string;
  textBody: string;
  inReplyTo?: string;
  attachments: OutboundAttachmentPayload[];
}

export interface SendRealEmailResult {
  messageId: string;
  externalMessageId: string;
}

export interface MailBackendHealth {
  connected: boolean;
  dbConfigured: boolean;
  resendConfigured: boolean;
  r2Configured: boolean;
  sessionSecretConfigured: boolean;
  setupCodeRequired: boolean;
  hasClaimedAccounts: boolean;
  endpointUrl: string;
  reason?: string;
}

const MAX_EMAIL_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 Mo via Resend / Worker R2

const EXTENSION_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
  txt: 'text/plain',
  csv: 'text/csv',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export function getMailApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_MAIL_API_URL as string | undefined)?.trim() ?? '';
  return configured.replace(/\/+$/, '');
}

function buildApiUrl(path: string): string {
  const base = getMailApiBaseUrl();
  return base ? `${base}${path}` : path;
}

async function parseWorkerJson<T>(response: Response, fallbackMessage: string): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Le Worker Cloudflare Mail (/api/mail/*) n’est pas encore déployé ou relié à votre site (VITE_MAIL_API_URL).',
    );
  }
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(body.error || fallbackMessage);
  }
  return body;
}

async function requestJson<T>(
  path: string,
  options: {
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    token?: string;
    body?: unknown;
    fallbackError: string;
  },
): Promise<T> {
  let response: Response;
  try {
    const headers: Record<string, string> = {};
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    response = await fetch(buildApiUrl(path), {
      method: options.method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new Error(
      'Serveur Cloudflare Mail inaccessible : vérifiez le déploiement du Worker et la variable VITE_MAIL_API_URL.',
    );
  }

  return parseWorkerJson<T>(response, options.fallbackError);
}

export async function checkMailBackendHealth(): Promise<MailBackendHealth> {
  const endpointUrl = buildApiUrl('/api/mail/health');
  try {
    const response = await fetch(endpointUrl, {
      method: 'GET',
      cache: 'no-store',
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.includes('application/json')) {
      return {
        connected: false,
        dbConfigured: false,
        resendConfigured: false,
        r2Configured: false,
        sessionSecretConfigured: false,
        setupCodeRequired: false,
        hasClaimedAccounts: false,
        endpointUrl,
        reason:
          'Le Worker Cloudflare Mail n’est pas encore déployé ou relié (VITE_MAIL_API_URL / route /api/mail/*).',
      };
    }
    const data = (await response.json()) as {
      ok?: boolean;
      service?: string;
      dbConfigured?: boolean;
      resendConfigured?: boolean;
      r2Configured?: boolean;
      sessionSecretConfigured?: boolean;
      setupCodeRequired?: boolean;
      hasClaimedAccounts?: boolean;
    };
    if (!data.ok || data.service !== 'greenhand-mail') {
      return {
        connected: false,
        dbConfigured: false,
        resendConfigured: false,
        r2Configured: false,
        sessionSecretConfigured: false,
        setupCodeRequired: false,
        hasClaimedAccounts: false,
        endpointUrl,
        reason: 'Service de messagerie non reconnu sur le point de terminaison.',
      };
    }

    let reason: string | undefined;
    if (!data.dbConfigured) {
      reason = 'Le Worker répond, mais la base Cloudflare D1 (MAIL_DB) n’est pas encore liée.';
    } else if (!data.resendConfigured) {
      reason =
        'Base D1 prête, mais la clé secrète RESEND_API_KEY n’est pas encore configurée pour l’envoi réel.';
    }

    return {
      connected: Boolean(data.dbConfigured && data.resendConfigured),
      dbConfigured: Boolean(data.dbConfigured),
      resendConfigured: Boolean(data.resendConfigured),
      r2Configured: Boolean(data.r2Configured),
      sessionSecretConfigured: Boolean(data.sessionSecretConfigured),
      setupCodeRequired: Boolean(data.setupCodeRequired),
      hasClaimedAccounts: Boolean(data.hasClaimedAccounts),
      endpointUrl,
      reason,
    };
  } catch {
    return {
      connected: false,
      dbConfigured: false,
      resendConfigured: false,
      r2Configured: false,
      sessionSecretConfigured: false,
      setupCodeRequired: false,
      hasClaimedAccounts: false,
      endpointUrl,
      reason:
        'Impossible de joindre le Worker Cloudflare Mail (configuration Cloudflare D1 / Resend en attente).',
    };
  }
}

export async function loginStaffMember(
  email: string,
  password: string,
): Promise<MailUserSession> {
  return requestJson<MailUserSession>('/api/mail/auth/login', {
    method: 'POST',
    body: { email, password },
    fallbackError: 'Impossible de vous connecter à la messagerie.',
  });
}

export async function bootstrapFirstAccount(
  email: string,
  password: string,
  setupCode?: string,
): Promise<MailUserSession> {
  return requestJson<MailUserSession>('/api/mail/auth/bootstrap', {
    method: 'POST',
    body: { email, password, setupCode },
    fallbackError: 'Impossible d’activer ce compte administrateur.',
  });
}

export async function changeStaffPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/mail/auth/change-password', {
    method: 'POST',
    token,
    body: { currentPassword, newPassword },
    fallbackError: 'Impossible de modifier le mot de passe.',
  });
}

export async function fetchTeamAccounts(token: string): Promise<TeamAccountStatus[]> {
  const data = await requestJson<{ accounts: TeamAccountStatus[] }>('/api/mail/team', {
    method: 'GET',
    token,
    fallbackError: 'Impossible de charger les accès de l’équipe.',
  });
  return data.accounts || [];
}

export async function provisionTeamMember(
  token: string,
  targetEmail: string,
  temporaryPassword: string,
): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/mail/team/provision', {
    method: 'POST',
    token,
    body: { targetEmail, temporaryPassword },
    fallbackError: 'Impossible d’initialiser ce compte.',
  });
}

export async function fetchMailMessages(token: string): Promise<MailMessageRecord[]> {
  const data = await requestJson<{ messages: MailMessageRecord[] }>('/api/mail/messages', {
    method: 'GET',
    token,
    fallbackError: 'Impossible de charger les messages.',
  });
  return data.messages || [];
}

export async function fetchMessageAttachments(
  token: string,
  messageId: string,
): Promise<MailAttachmentRecord[]> {
  const data = await requestJson<{ attachments: MailAttachmentRecord[] }>(
    `/api/mail/messages/${encodeURIComponent(messageId)}/attachments`,
    {
      method: 'GET',
      token,
      fallbackError: 'Impossible de charger les pièces jointes.',
    },
  );
  return data.attachments || [];
}

export async function saveMailDraft(
  token: string,
  payload: SaveDraftPayload,
): Promise<string> {
  const data = await requestJson<{ draftId: string }>('/api/mail/drafts', {
    method: 'POST',
    token,
    body: payload,
    fallbackError: 'Impossible d’enregistrer le brouillon.',
  });
  return data.draftId;
}

export async function updateMailMessage(
  token: string,
  messageId: string,
  patch: { folder?: MailFolder; isImportant?: boolean; isRead?: boolean },
): Promise<void> {
  await requestJson<{ ok: boolean }>(
    `/api/mail/messages/${encodeURIComponent(messageId)}`,
    {
      method: 'PATCH',
      token,
      body: patch,
      fallbackError: 'Impossible de mettre à jour ce message.',
    },
  );
}

export async function deleteMailMessageForever(
  token: string,
  messageId: string,
): Promise<void> {
  await requestJson<{ ok: boolean }>(
    `/api/mail/messages/${encodeURIComponent(messageId)}`,
    {
      method: 'DELETE',
      token,
      fallbackError: 'Impossible de supprimer définitivement ce message.',
    },
  );
}

export async function sendRealEmail(
  token: string,
  payload: SendRealEmailPayload,
): Promise<SendRealEmailResult> {
  const body = await requestJson<{
    messageId?: string;
    externalMessageId?: string;
  }>('/api/mail/send', {
    method: 'POST',
    token,
    body: payload,
    fallbackError: 'Échec de l’envoi réel via le fournisseur mail.',
  });

  if (!body.externalMessageId) {
    throw new Error('Réponse incomplète du serveur d’envoi mail.');
  }

  return {
    messageId: body.messageId ?? '',
    externalMessageId: body.externalMessageId,
  };
}

export async function downloadR2MailAttachment(
  token: string,
  mailboxAddress: string,
  r2Key: string,
  fileName: string,
): Promise<void> {
  const params = new URLSearchParams({
    mailbox: mailboxAddress,
    key: r2Key,
  });
  const response = await fetch(buildApiUrl(`/api/mail/attachment?${params.toString()}`), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Impossible de télécharger cette pièce jointe depuis le serveur.');
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function prepareOutboundEmailAttachment(
  file: File,
): Promise<OutboundAttachmentPayload> {
  const directType = (file.type || '').trim().toLowerCase();
  const ext = file.name.split('.').pop()?.trim().toLowerCase() ?? '';
  const mimeType = (ALLOWED_ATTACHMENT_MIME_TYPES as readonly string[]).includes(directType)
    ? directType
    : EXTENSION_TO_MIME[ext] ?? '';

  if (!mimeType) {
    throw new Error(
      'Format non pris en charge. Formats autorisés : images (JPG, PNG, WebP, GIF), PDF, TXT, CSV, Word et Excel.',
    );
  }

  if (file.size <= 0) {
    throw new Error('Le fichier sélectionné est vide.');
  }
  if (file.size > MAX_EMAIL_ATTACHMENT_BYTES) {
    throw new Error('Fichier trop lourd : maximum 5 Mo par pièce jointe.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Impossible de lire le fichier sélectionné.'));
      }
    };
    reader.onerror = () => reject(new Error('Impossible de lire le fichier sélectionné.'));
    reader.readAsDataURL(file);
  });

  const commaIdx = dataUrl.indexOf(',');
  const base64Content = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
  const normalizedDataUrl = `data:${mimeType};base64,${base64Content}`;
  const safeName = (file.name.trim() || 'piece-jointe').slice(0, MAX_ATTACHMENT_NAME_LENGTH);

  return {
    fileName: safeName,
    mimeType,
    size: file.size,
    base64Content,
    dataUrl:
      normalizedDataUrl.length <= MAX_ATTACHMENT_DATA_LENGTH ? normalizedDataUrl : '',
  };
}
