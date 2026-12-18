import {
  ALLOWED_ATTACHMENT_MIME_TYPES,
  MAX_ATTACHMENT_DATA_LENGTH,
  MAX_ATTACHMENT_NAME_LENGTH,
} from './chatAttachments';

export type MailFolder = 'inbox' | 'sent' | 'drafts' | 'trash';

export interface MailMessageRecord {
  id: string;
  source?: 'firestore' | 'worker';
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
  receivedAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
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

export interface SendRealEmailResult {
  messageId: string;
  externalMessageId: string;
}

export interface MailBackendHealth {
  connected: boolean;
  inboundConnected: boolean;
  endpointUrl: string;
  reason?: string;
}

const MAX_EMAIL_ATTACHMENT_BYTES = 5 * 1024 * 1024;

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

function parseApiDate(raw: unknown): Date | null {
  if (typeof raw !== 'string' || !raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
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
        inboundConnected: false,
        endpointUrl,
        reason:
          'Passerelle e-mail Cloudflare non encore déployée ou reliée à ce domaine.',
      };
    }

    const data = (await response.json()) as {
      ok?: boolean;
      service?: string;
      dbConfigured?: boolean;
      inboundReady?: boolean;
      resendConfigured?: boolean;
    };

    if (!data.ok || data.service !== 'greenhand-mail') {
      return {
        connected: false,
        inboundConnected: false,
        endpointUrl,
        reason: 'Service de messagerie externe non reconnu sur le point de terminaison configuré.',
      };
    }

    const inboundConnected = Boolean(data.dbConfigured && (data.inboundReady ?? true));
    const outboundConnected = Boolean(inboundConnected && data.resendConfigured);

    let reason: string | undefined;
    if (!inboundConnected) {
      reason = 'Worker actif, mais la base D1 (MAIL_DB) n’est pas encore liée.';
    } else if (!outboundConnected) {
      reason =
        'Réception externe active. Ajoutez RESEND_API_KEY sur Cloudflare pour activer l’envoi direct depuis le site.';
    }

    return {
      connected: outboundConnected,
      inboundConnected,
      endpointUrl,
      reason,
    };
  } catch {
    return {
      connected: false,
      inboundConnected: false,
      endpointUrl,
      reason:
        'Serveur de messagerie externe inaccessible pour le moment.',
    };
  }
}

export async function fetchWorkerMailMessages(
  firebaseIdToken: string,
): Promise<MailMessageRecord[]> {
  const response = await fetch(buildApiUrl('/api/mail/messages'), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${firebaseIdToken}`,
    },
    cache: 'no-store',
  });
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error('Passerelle e-mail indisponible.');
  }
  const body = (await response.json()) as {
    error?: string;
    messages?: Array<Record<string, unknown>>;
  };
  if (!response.ok) {
    throw new Error(body.error || 'Impossible de synchroniser les e-mails externes.');
  }

  return (body.messages || []).map((row) => ({
    id: String(row.id ?? ''),
    source: 'worker',
    mailboxAddress: String(row.mailboxAddress ?? ''),
    createdByEmail: String(row.createdByEmail ?? ''),
    direction: row.direction === 'inbound' ? 'inbound' : 'outbound',
    folder: (row.folder as MailFolder) || 'inbox',
    isImportant: Boolean(row.isImportant),
    isRead: Boolean(row.isRead),
    fromName: String(row.fromName ?? ''),
    fromEmail: String(row.fromEmail ?? ''),
    toEmails: Array.isArray(row.toEmails) ? row.toEmails.map(String) : [],
    ccEmails: Array.isArray(row.ccEmails) ? row.ccEmails.map(String) : [],
    subject: String(row.subject ?? ''),
    snippet: String(row.snippet ?? ''),
    textBody: String(row.textBody ?? ''),
    inReplyTo: String(row.inReplyTo ?? ''),
    externalMessageId: String(row.externalMessageId ?? ''),
    deliveryStatus: (row.deliveryStatus as MailMessageRecord['deliveryStatus']) || 'received',
    attachmentCount: Number(row.attachmentCount ?? 0),
    receivedAt: parseApiDate(row.receivedAt),
    createdAt: parseApiDate(row.createdAt),
    updatedAt: parseApiDate(row.updatedAt),
  }));
}

export async function fetchWorkerMessageAttachments(
  firebaseIdToken: string,
  messageId: string,
): Promise<MailAttachmentRecord[]> {
  const response = await fetch(
    buildApiUrl(`/api/mail/messages/${encodeURIComponent(messageId)}/attachments`),
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      cache: 'no-store',
    },
  );
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error('Impossible de charger les pièces jointes.');
  }
  const body = (await response.json()) as {
    error?: string;
    attachments?: MailAttachmentRecord[];
  };
  if (!response.ok) {
    throw new Error(body.error || 'Impossible de charger les pièces jointes.');
  }
  return body.attachments || [];
}

export async function updateWorkerMailMessage(
  firebaseIdToken: string,
  messageId: string,
  patch: { folder?: MailFolder; isImportant?: boolean; isRead?: boolean },
): Promise<void> {
  const response = await fetch(
    buildApiUrl(`/api/mail/messages/${encodeURIComponent(messageId)}`),
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      body: JSON.stringify(patch),
    },
  );
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Impossible de mettre à jour cet e-mail.');
  }
}

export async function deleteWorkerMailMessage(
  firebaseIdToken: string,
  messageId: string,
): Promise<void> {
  const response = await fetch(
    buildApiUrl(`/api/mail/messages/${encodeURIComponent(messageId)}`),
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${firebaseIdToken}`,
      },
    },
  );
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || 'Impossible de supprimer cet e-mail.');
  }
}

export async function sendRealEmail(
  firebaseIdToken: string,
  payload: SendRealEmailPayload,
): Promise<SendRealEmailResult> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl('/api/mail/send'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${firebaseIdToken}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Service d’envoi e-mail externe inaccessible : aucun fournisseur SMTP/API n’est actif sur cette instance.',
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Aucune passerelle e-mail externe n’est déployée pour envoyer de vrais e-mails.',
    );
  }

  const body = (await response.json()) as {
    error?: string;
    messageId?: string;
    externalMessageId?: string;
  };

  if (!response.ok) {
    throw new Error(body.error || 'Échec de l’envoi via le fournisseur de messagerie externe.');
  }

  if (!body.externalMessageId) {
    throw new Error('Réponse incomplète du fournisseur de messagerie.');
  }

  return {
    messageId: body.messageId ?? '',
    externalMessageId: body.externalMessageId,
  };
}

export async function downloadR2MailAttachment(
  firebaseIdToken: string,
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
      Authorization: `Bearer ${firebaseIdToken}`,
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
