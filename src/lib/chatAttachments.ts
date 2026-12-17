export const MAX_ATTACHMENT_RAW_BYTES = 300 * 1024; // 300 Ko
export const MAX_ATTACHMENT_DATA_LENGTH = 450_000;
export const MAX_ATTACHMENT_NAME_LENGTH = 140;

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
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
] as const;

export const ACCEPT_ATTACHMENT_INPUT =
  '.jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx';

const EXTENSION_TO_MIME: Record<string, (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number]> = {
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

export interface ChatAttachmentPayload {
  attachmentName: string;
  attachmentType: string;
  attachmentSize: number;
  attachmentData: string;
}

export function formatAttachmentSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 o';
  if (bytes < 1024) return `${bytes} o`;
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

export function isImageAttachmentType(mimeType: string | undefined): boolean {
  return Boolean(mimeType && mimeType.startsWith('image/'));
}

function resolveMimeType(file: File): string {
  const direct = (file.type || '').trim().toLowerCase();
  if ((ALLOWED_ATTACHMENT_MIME_TYPES as readonly string[]).includes(direct)) {
    return direct;
  }
  const ext = file.name.split('.').pop()?.trim().toLowerCase() ?? '';
  return EXTENSION_TO_MIME[ext] ?? '';
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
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
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(1, Math.floor((b64.length * 3) / 4) - padding);
}

async function compressImageToLimit(file: File): Promise<ChatAttachmentPayload | null> {
  const srcUrl = await readAsDataUrl(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image invalide.'));
    image.src = srcUrl;
  });

  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, width, height);

  for (const quality of [0.8, 0.65, 0.5]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const approxBytes = estimateBase64Bytes(dataUrl);
    if (approxBytes <= MAX_ATTACHMENT_RAW_BYTES && dataUrl.length <= MAX_ATTACHMENT_DATA_LENGTH) {
      const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 120) || 'image';
      return {
        attachmentName: `${baseName}.jpg`.slice(0, MAX_ATTACHMENT_NAME_LENGTH),
        attachmentType: 'image/jpeg',
        attachmentSize: approxBytes,
        attachmentData: dataUrl,
      };
    }
  }

  return null;
}

export async function prepareChatAttachment(file: File): Promise<ChatAttachmentPayload> {
  const mimeType = resolveMimeType(file);
  if (!mimeType) {
    throw new Error(
      'Format non autorisé. Utilisez une image (JPG, PNG, WebP, GIF), un PDF, TXT, CSV, Word ou Excel.',
    );
  }

  const safeName = (file.name.trim() || 'fichier').slice(0, MAX_ATTACHMENT_NAME_LENGTH);

  if (file.size <= 0) {
    throw new Error('Le fichier sélectionné est vide.');
  }

  if (
    file.size > MAX_ATTACHMENT_RAW_BYTES &&
    (mimeType === 'image/jpeg' || mimeType === 'image/png' || mimeType === 'image/webp') &&
    file.size <= 8 * 1024 * 1024
  ) {
    const compressed = await compressImageToLimit(file);
    if (compressed) {
      return compressed;
    }
  }

  if (file.size > MAX_ATTACHMENT_RAW_BYTES) {
    throw new Error('Fichier trop lourd : la limite est de 300 Ko par envoi.');
  }

  const dataUrl = await readAsDataUrl(file);
  const commaIdx = dataUrl.indexOf(',');
  const base64Part = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
  const normalizedDataUrl = `data:${mimeType};base64,${base64Part}`;

  if (normalizedDataUrl.length > MAX_ATTACHMENT_DATA_LENGTH) {
    throw new Error('Fichier trop lourd : la limite est de 300 Ko par envoi.');
  }

  return {
    attachmentName: safeName,
    attachmentType: mimeType,
    attachmentSize: file.size,
    attachmentData: normalizedDataUrl,
  };
}
