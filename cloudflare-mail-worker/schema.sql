-- Schéma D1 (SQLite) pour la messagerie professionnelle GREEN HAND COOP CA
-- Exécuter avec :
-- npx wrangler d1 execute greenhand-mail-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS staff_accounts (
  email TEXT PRIMARY KEY,
  role_label TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_changed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mail_messages (
  id TEXT PRIMARY KEY,
  mailbox_address TEXT NOT NULL,
  created_by_email TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  folder TEXT NOT NULL CHECK (folder IN ('inbox', 'sent', 'drafts', 'trash')),
  is_important INTEGER NOT NULL DEFAULT 0,
  is_read INTEGER NOT NULL DEFAULT 0,
  from_name TEXT NOT NULL,
  from_email TEXT NOT NULL,
  to_emails TEXT NOT NULL,
  cc_emails TEXT NOT NULL,
  subject TEXT NOT NULL,
  snippet TEXT NOT NULL,
  text_body TEXT NOT NULL,
  in_reply_to TEXT NOT NULL DEFAULT '',
  external_message_id TEXT NOT NULL DEFAULT '',
  delivery_status TEXT NOT NULL CHECK (delivery_status IN ('draft', 'sent', 'received', 'failed')),
  attachment_count INTEGER NOT NULL DEFAULT 0,
  received_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mail_messages_mailbox_received
  ON mail_messages (mailbox_address, received_at DESC);

CREATE TABLE IF NOT EXISTS mail_attachments (
  id TEXT PRIMARY KEY,
  message_id TEXT NOT NULL REFERENCES mail_messages(id) ON DELETE CASCADE,
  mailbox_address TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  storage_type TEXT NOT NULL CHECK (storage_type IN ('inline', 'r2')),
  r2_key TEXT NOT NULL DEFAULT '',
  data_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mail_attachments_message
  ON mail_attachments (message_id);

-- Configuration VAPID (générée automatiquement au premier usage si absente)
CREATE TABLE IF NOT EXISTS push_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Abonnements Web Push (notifications hors du site, même navigateur fermé)
CREATE TABLE IF NOT EXISTS push_subscriptions (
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
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_staff
  ON push_subscriptions (staff_email);

