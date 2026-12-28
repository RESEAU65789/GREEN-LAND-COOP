import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ErrorInfo,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ArchiveRestore,
  ArrowLeft,
  Bell,
  BellRing,
  Building2,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FilePenLine,
  FileText,
  Globe,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  MessageSquare,
  Paperclip,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Smartphone,
  Star,
  Tag,
  Trash2,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../data/greenlandContent';
import {
  INTERNAL_STAFF,
  OFFICIAL_COMPANY_MAILBOX,
  buildPersonalSubdomainUrl,
  buildPrivateConversationMeta,
  formatChatTimestamp,
  formatMailDateTime,
  getStaffByEmail,
  getStaffBySlug,
  getStaffConversationName,
  getStaffFromHostname,
  getStaffRoleDisplay,
  isAuthorizedStaffEmail,
  isProductionGreenhandHost,
  normalizeLoginEmail,
  type StaffMember,
  type StaffRoleLabel,
  type StaffSlug,
} from '../data/internalChatStaff';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  getBrowserNotificationPermission,
  getContactMailSoundPreference,
  getConversationSoundPreference,
  getSoundPreference,
  playNotificationChime,
  requestBrowserNotificationPermission,
  setContactMailSoundPreference,
  setConversationSoundPreference,
  setSoundPreference,
  showBrowserNotification,
  triggerAlertVibration,
  unlockNotificationAudio,
  type BrowserNotificationState,
  type InAppMailAlert,
} from '../lib/notifications';
import {
  getExistingPushSubscription,
  isWebPushSupported,
  notifyPeerInternalMessage,
  registerAppServiceWorker,
  sendServerTestPush,
  subscribeDeviceToWebPush,
  syncPushPreferences,
  unsubscribeDeviceFromWebPush,
} from '../lib/pushNotifications';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  ACCEPT_ATTACHMENT_INPUT,
  formatAttachmentSize,
  isImageAttachmentType,
  prepareChatAttachment,
  type ChatAttachmentPayload,
} from '../lib/chatAttachments';
import {
  checkMailBackendHealth,
  deleteWorkerMailMessage,
  downloadR2MailAttachment,
  fetchWorkerMailMessages,
  fetchWorkerMessageAttachments,
  sendRealEmail,
  updateWorkerMailMessage,
  type MailAttachmentRecord,
  type MailBackendHealth,
  type MailFolder,
  type MailMessageRecord,
} from '../lib/mailApi';

export type InquiryCategory =
  | 'client'
  | 'prospect'
  | 'fournisseur'
  | 'partenaire'
  | 'commande'
  | 'autre';

export type InquiryStatus = 'nouveau' | 'en_cours' | 'repondu' | 'archive';

export interface PublicInquiryRecord {
  id: string;
  mailboxAddress: string;
  channel: 'site_form' | 'external_mail';
  fullName: string;
  organization: string;
  senderEmail: string;
  topic: string;
  message: string;
  category: InquiryCategory;
  triageStatus: InquiryStatus;
  assignedToEmail: string;
  assignedToRole: StaffRoleLabel | '';
  isImportant: boolean;
  isRead: boolean;
  replySummary: string;
  repliedByEmail: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface PrivateConversationSummary {
  conversationId: string;
  participantEmails: [string, string];
  participantSlugs: [StaffSlug, StaffSlug];
  lastMessageText: string;
  lastSenderEmail: string;
  unreadCount0: number;
  unreadCount1: number;
  lastMessageAt: Date | null;
}

export interface InternalChatMessage {
  id: string;
  senderUid: string;
  senderEmail: string;
  senderRole: StaffRoleLabel;
  text: string;
  createdAt: Date | null;
  attachmentName?: string;
  attachmentType?: string;
  attachmentSize?: number;
  attachmentData?: string;
}

export interface StaffProfileSession {
  uid: string;
  email: string;
  roleLabel: StaffRoleLabel;
  staff: StaffMember;
  passwordChanged: boolean;
}

export type WorkspaceSection =
  | 'public_all'
  | 'public_nouveau'
  | 'public_en_cours'
  | 'public_repondu'
  | 'public_important'
  | 'public_archive'
  | 'personal_inbox'
  | 'personal_important'
  | 'personal_sent'
  | 'personal_drafts'
  | 'personal_trash'
  | 'internal_chat';

interface MailWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: StaffProfileSession | null;
  authReady: boolean;
  onPasswordChanged: () => void;
  inquiries: PublicInquiryRecord[];
  mailMessages: MailMessageRecord[];
  conversations: PrivateConversationSummary[];
  backendHealth?: MailBackendHealth | null;
  refreshingMail?: boolean;
  onRefreshMail?: () => Promise<void>;
  requestedSection?: WorkspaceSection | null;
  requestedInquiryId?: string | null;
  requestedPeerSlug?: StaffSlug | null;
  onClearRequestedTarget?: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  contactMailSoundEnabled: boolean;
  onToggleContactMailSound: () => void;
  conversationSoundEnabled: boolean;
  onToggleConversationSound: () => void;
  notificationPermission: BrowserNotificationState;
  onRequestNotificationPermission: () => Promise<void>;
  onTestContactMailAlert: () => void;
  onTestConversationAlert: () => void;
  pushSupported: boolean;
  pushSubscribed: boolean;
  pushBusy: boolean;
  pushError: string;
  onEnableBackgroundPush: () => Promise<void>;
  onDisableBackgroundPush: () => Promise<void>;
  onSendServerTestPush: (kind: 'inquiry' | 'internal') => Promise<void>;
}

const CATEGORY_LABELS: Record<InquiryCategory, string> = {
  client: 'Client',
  prospect: 'Prospect',
  fournisseur: 'Fournisseur',
  partenaire: 'Partenaire',
  commande: 'Commande / Devis',
  autre: 'Autre',
};

const STATUS_LABELS: Record<InquiryStatus, string> = {
  nouveau: 'Nouveau',
  en_cours: 'En cours',
  repondu: 'Répondu',
  archive: 'Archivé',
};

const STATUS_STYLES: Record<InquiryStatus, string> = {
  nouveau: 'bg-[#59A92C]/15 text-[#0E3F1E] border-[#59A92C]/35',
  en_cours: 'bg-amber-50 text-amber-800 border-amber-200',
  repondu: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  archive: 'bg-slate-100 text-slate-600 border-slate-200',
};

function toDateOrNull(val: unknown): Date | null {
  if (!val) return null;
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  if (typeof val === 'string') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function parseEmailListInput(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Adresse e-mail ou mot de passe incorrect.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez patienter quelques minutes avant de réessayer.';
    case 'auth/network-request-failed':
      return 'Connexion réseau impossible. Vérifiez votre accès Internet.';
    case 'auth/requires-recent-login':
      return 'Veuillez saisir votre mot de passe actuel pour confirmer cette modification.';
    case 'auth/weak-password':
      return 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    default:
      return 'Impossible de finaliser cette opération. Vérifiez vos informations et réessayez.';
  }
}

class MailErrorBoundary extends Component<
  { children: ReactNode; onReset: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erreur messagerie GREEN HAND:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <p className="font-display text-lg font-bold text-[#0E3F1E]">
            Connexion ou autorisation requise
          </p>
          <p className="mt-2 max-w-md text-sm text-[#2C473A]">
            Une erreur d’affichage est survenue dans la messagerie. Rechargez votre espace pour
            continuer.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-[#0E3F1E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#165229]"
          >
            Réessayer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function useMailSession({
  isMailOpen,
  onSelectAlert,
}: {
  isMailOpen: boolean;
  onSelectAlert?: (alert: InAppMailAlert) => void;
}) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<StaffProfileSession | null>(null);
  const [inquiries, setInquiries] = useState<PublicInquiryRecord[]>([]);
  const [firestoreMailMessages, setFirestoreMailMessages] = useState<MailMessageRecord[]>([]);
  const [workerMailMessages, setWorkerMailMessages] = useState<MailMessageRecord[]>([]);
  const [backendHealth, setBackendHealth] = useState<MailBackendHealth | null>(null);
  const [refreshingWorkerMail, setRefreshingWorkerMail] = useState(false);
  const [conversations, setConversations] = useState<PrivateConversationSummary[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => getSoundPreference());
  const [contactMailSoundEnabled, setContactMailSoundEnabled] = useState<boolean>(() =>
    getContactMailSoundPreference(),
  );
  const [conversationSoundEnabled, setConversationSoundEnabled] = useState<boolean>(() =>
    getConversationSoundPreference(),
  );
  const [notificationPermission, setNotificationPermission] = useState<BrowserNotificationState>(
    () => getBrowserNotificationPermission(),
  );
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushError, setPushError] = useState('');
  const [inAppAlert, setInAppAlert] = useState<InAppMailAlert | null>(null);

  const knownInquiryIdsRef = useRef<Set<string> | null>(null);
  const knownWorkerMailIdsRef = useRef<Set<string> | null>(null);
  const knownConversationTimestampsRef = useRef<Map<string, number> | null>(null);
  const recentAlertKeysRef = useRef<Map<string, number>>(new Map());
  const soundEnabledRef = useRef(soundEnabled);
  const contactMailSoundEnabledRef = useRef(contactMailSoundEnabled);
  const conversationSoundEnabledRef = useRef(conversationSoundEnabled);
  const onSelectAlertRef = useRef(onSelectAlert);
  const alertTimerRef = useRef<number | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    contactMailSoundEnabledRef.current = contactMailSoundEnabled;
  }, [contactMailSoundEnabled]);

  useEffect(() => {
    conversationSoundEnabledRef.current = conversationSoundEnabled;
  }, [conversationSoundEnabled]);

  useEffect(() => {
    onSelectAlertRef.current = onSelectAlert;
  }, [onSelectAlert]);

  useEffect(() => {
    if (!session) return;
    const handleFirstInteraction = () => {
      unlockNotificationAudio();
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [session]);

  useEffect(() => {
    const syncPermission = () => {
      setNotificationPermission(getBrowserNotificationPermission());
    };
    window.addEventListener('focus', syncPermission);
    return () => window.removeEventListener('focus', syncPermission);
  }, []);

  const dismissInAppAlert = useCallback(() => {
    if (alertTimerRef.current !== null) {
      window.clearTimeout(alertTimerRef.current);
      alertTimerRef.current = null;
    }
    setInAppAlert(null);
  }, []);

  const triggerAlert = useCallback(
    (
      alert: Omit<InAppMailAlert, 'id'>,
      options?: {
        forceSound?: boolean;
        showToast?: boolean;
        skipBrowserNotification?: boolean;
      },
    ) => {
      const kind = alert.kind ?? 'inquiry';
      const isInternal = kind === 'internal';
      const dedupeKey = `${kind}:${alert.messageId}`;
      const now = Date.now();
      if (!options?.forceSound) {
        const lastSeen = recentAlertKeysRef.current.get(dedupeKey);
        if (lastSeen && now - lastSeen < 20000) {
          return;
        }
        recentAlertKeysRef.current.set(dedupeKey, now);
        if (recentAlertKeysRef.current.size > 80) {
          for (const [k, ts] of recentAlertKeysRef.current.entries()) {
            if (now - ts > 60000) recentAlertKeysRef.current.delete(k);
          }
        }
      }

      const channelSoundOn = isInternal
        ? conversationSoundEnabledRef.current
        : contactMailSoundEnabledRef.current;

      const shouldPlaySound = Boolean(
        options?.forceSound || (soundEnabledRef.current && channelSoundOn),
      );
      if (shouldPlaySound) {
        playNotificationChime(kind);
        triggerAlertVibration(kind);
      }

      const fullAlert: InAppMailAlert = {
        id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
        ...alert,
        kind,
      };

      if (options?.showToast !== false) {
        setInAppAlert(fullAlert);
        if (alertTimerRef.current !== null) {
          window.clearTimeout(alertTimerRef.current);
        }
        alertTimerRef.current = window.setTimeout(() => {
          setInAppAlert(null);
        }, 7000);
      }

      if (!options?.skipBrowserNotification) {
        showBrowserNotification(fullAlert, () => {
          onSelectAlertRef.current?.(fullAlert);
        });
      }
    },
    [],
  );

  // Register Service Worker & listen for background push messages forwarded to open tabs
  useEffect(() => {
    void registerAppServiceWorker();
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const handleSwMessage = (event: MessageEvent) => {
      const msg = event.data as {
        type?: string;
        alert?: {
          kind?: InAppMailAlert['kind'];
          messageId?: string;
          peerSlug?: string;
          mailboxAddress?: string;
          senderLabel?: string;
          subject?: string;
          preview?: string;
        };
        data?: {
          kind?: InAppMailAlert['kind'];
          messageId?: string;
          peerSlug?: string;
          mailboxAddress?: string;
          senderLabel?: string;
          subject?: string;
          preview?: string;
        };
      };

      if (msg?.type === 'GREENHAND_PUSH_RECEIVED' && msg.alert) {
        triggerAlert(
          {
            kind: msg.alert.kind ?? 'inquiry',
            messageId: msg.alert.messageId || `push-${Date.now()}`,
            peerSlug: msg.alert.peerSlug,
            mailboxAddress: msg.alert.mailboxAddress || OFFICIAL_COMPANY_MAILBOX,
            senderLabel: msg.alert.senderLabel || 'GREEN HAND COOP CA',
            subject: msg.alert.subject || 'Nouveau message',
            preview: msg.alert.preview || '',
          },
          { showToast: true, skipBrowserNotification: true },
        );
      } else if (msg?.type === 'GREENHAND_NOTIFICATION_CLICK' && msg.data) {
        onSelectAlertRef.current?.({
          id: `click-${Date.now()}`,
          kind: msg.data.kind ?? 'inquiry',
          messageId: msg.data.messageId || '',
          peerSlug: msg.data.peerSlug,
          mailboxAddress: msg.data.mailboxAddress || OFFICIAL_COMPANY_MAILBOX,
          senderLabel: msg.data.senderLabel || '',
          subject: msg.data.subject || '',
          preview: msg.data.preview || '',
        });
      } else if (msg?.type === 'GREENHAND_PUSH_RESUBSCRIBE' && auth.currentUser) {
        void auth.currentUser
          .getIdToken()
          .then((token) =>
            subscribeDeviceToWebPush(token, {
              contactMailEnabled: contactMailSoundEnabledRef.current,
              conversationsEnabled: conversationSoundEnabledRef.current,
            }),
          )
          .then(() => setPushSubscribed(true))
          .catch(() => {});
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, [triggerAlert]);

  // Check & auto-sync existing Web Push subscription once staff user signs in
  useEffect(() => {
    if (!session || !auth.currentUser || !isWebPushSupported()) {
      setPushSubscribed(false);
      return;
    }
    let active = true;
    void (async () => {
      const existing = await getExistingPushSubscription();
      if (!active) return;
      if (existing && getBrowserNotificationPermission() === 'granted') {
        setPushSubscribed(true);
        const idToken = await auth.currentUser?.getIdToken().catch(() => '');
        if (idToken && active) {
          await subscribeDeviceToWebPush(idToken, {
            contactMailEnabled: contactMailSoundEnabledRef.current,
            conversationsEnabled: conversationSoundEnabledRef.current,
          }).catch(() => {});
        }
      } else if (getBrowserNotificationPermission() === 'granted') {
        const idToken = await auth.currentUser?.getIdToken().catch(() => '');
        if (idToken && active) {
          try {
            await subscribeDeviceToWebPush(idToken, {
              contactMailEnabled: contactMailSoundEnabledRef.current,
              conversationsEnabled: conversationSoundEnabledRef.current,
            });
            if (active) setPushSubscribed(true);
          } catch {
            // Leave idle; user can retry in settings modal
          }
        }
      } else {
        setPushSubscribed(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [session]);

  // Firebase Auth listener + EmployeeProfile load/create
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user || !isAuthorizedStaffEmail(user.email)) {
        if (user && !isAuthorizedStaffEmail(user.email)) {
          await signOut(auth).catch(() => {});
        }
        setAuthUser(null);
        setSession(null);
        setInquiries([]);
        setFirestoreMailMessages([]);
        setWorkerMailMessages([]);
        setBackendHealth(null);
        setConversations([]);
        knownInquiryIdsRef.current = null;
        knownWorkerMailIdsRef.current = null;
        knownConversationTimestampsRef.current = null;
        setAuthReady(true);
        return;
      }

      const normalizedEmail = normalizeLoginEmail(user.email);
      const staff = getStaffByEmail(normalizedEmail);
      if (!staff) {
        setAuthUser(null);
        setSession(null);
        setAuthReady(true);
        return;
      }

      setAuthUser(user);
      const profilePath = `employeeProfiles/${user.uid}`;
      try {
        const profileRef = doc(db, 'employeeProfiles', user.uid);
        const snap = await getDoc(profileRef);
        let passwordChanged = false;
        if (!snap.exists()) {
          await setDoc(profileRef, {
            uid: user.uid,
            email: staff.email,
            roleLabel: staff.roleLabel,
            passwordChanged: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          passwordChanged = Boolean(snap.data().passwordChanged);
        }
        setSession({
          uid: user.uid,
          email: staff.email,
          roleLabel: staff.roleLabel,
          staff,
          passwordChanged,
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, profilePath);
        } catch {
          // fallback session so auth still works while logged cleanly
        }
        setSession({
          uid: user.uid,
          email: staff.email,
          roleLabel: staff.roleLabel,
          staff,
          passwordChanged: false,
        });
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // Realtime listener: publicInquiries (contact@greenhandcoopca.com)
  useEffect(() => {
    if (!session) return;
    const q = query(
      collection(db, 'publicInquiries'),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const rows: PublicInquiryRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            mailboxAddress: String(d.mailboxAddress ?? OFFICIAL_COMPANY_MAILBOX),
            channel: d.channel === 'external_mail' ? 'external_mail' : 'site_form',
            fullName: String(d.fullName ?? ''),
            organization: String(d.organization ?? ''),
            senderEmail: String(d.senderEmail ?? ''),
            topic: String(d.topic ?? ''),
            message: String(d.message ?? ''),
            category: (d.category as InquiryCategory) || 'client',
            triageStatus: (d.triageStatus as InquiryStatus) || 'nouveau',
            assignedToEmail: String(d.assignedToEmail ?? ''),
            assignedToRole: (d.assignedToRole as StaffRoleLabel | '') || '',
            isImportant: Boolean(d.isImportant),
            isRead: Boolean(d.isRead),
            replySummary: String(d.replySummary ?? ''),
            repliedByEmail: String(d.repliedByEmail ?? ''),
            createdAt: toDateOrNull(d.createdAt),
            updatedAt: toDateOrNull(d.updatedAt),
          };
        });

        if (knownInquiryIdsRef.current === null) {
          knownInquiryIdsRef.current = new Set(rows.map((r) => r.id));
        } else {
          const known = knownInquiryIdsRef.current;
          const newest = rows.find((r) => !known.has(r.id) && !r.isRead);
          rows.forEach((r) => known.add(r.id));
          if (newest) {
            triggerAlert({
              kind: 'inquiry',
              messageId: newest.id,
              mailboxAddress: OFFICIAL_COMPANY_MAILBOX,
              senderLabel: `${newest.fullName} (Externe)`,
              subject: newest.topic,
              preview: newest.message.slice(0, 120),
            });
          }
        }

        setInquiries(rows);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'publicInquiries');
        } catch {
          // logged structurally
        }
      },
    );
    return () => unsub();
  }, [session, triggerAlert]);

  // Realtime listeners: mailMessages (personal mailbox + contact@greenhandcoopca.com)
  useEffect(() => {
    if (!session) return;
    let personalDocs: MailMessageRecord[] = [];
    let officialDocs: MailMessageRecord[] = [];

    const mergeAndSet = () => {
      const merged = new Map<string, MailMessageRecord>();
      for (const item of [...personalDocs, ...officialDocs]) {
        merged.set(item.id, item);
      }
      const sorted = Array.from(merged.values()).sort((a, b) => {
        const ta = (a.receivedAt ?? a.updatedAt ?? new Date(0)).getTime();
        const tb = (b.receivedAt ?? b.updatedAt ?? new Date(0)).getTime();
        return tb - ta;
      });
      setFirestoreMailMessages(sorted);
    };

    const mapDoc = (docSnap: { id: string; data: () => Record<string, unknown> }): MailMessageRecord => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        source: 'firestore',
        mailboxAddress: String(d.mailboxAddress ?? ''),
        createdByEmail: String(d.createdByEmail ?? ''),
        direction: d.direction === 'inbound' ? 'inbound' : 'outbound',
        folder: (d.folder as MailFolder) || 'inbox',
        isImportant: Boolean(d.isImportant),
        isRead: Boolean(d.isRead),
        fromName: String(d.fromName ?? ''),
        fromEmail: String(d.fromEmail ?? ''),
        toEmails: Array.isArray(d.toEmails) ? d.toEmails.map(String) : [],
        ccEmails: Array.isArray(d.ccEmails) ? d.ccEmails.map(String) : [],
        subject: String(d.subject ?? ''),
        snippet: String(d.snippet ?? ''),
        textBody: String(d.textBody ?? ''),
        inReplyTo: String(d.inReplyTo ?? ''),
        externalMessageId: String(d.externalMessageId ?? ''),
        deliveryStatus: (d.deliveryStatus as MailMessageRecord['deliveryStatus']) || 'draft',
        attachmentCount: Number(d.attachmentCount ?? 0),
        receivedAt: toDateOrNull(d.receivedAt),
        createdAt: toDateOrNull(d.createdAt),
        updatedAt: toDateOrNull(d.updatedAt),
      };
    };

    const qPersonal = query(
      collection(db, 'mailMessages'),
      where('mailboxAddress', '==', session.email),
      limit(100),
    );
    const qOfficial = query(
      collection(db, 'mailMessages'),
      where('mailboxAddress', '==', OFFICIAL_COMPANY_MAILBOX),
      limit(100),
    );

    const unsubPersonal = onSnapshot(
      qPersonal,
      (snap) => {
        personalDocs = snap.docs.map((s) => mapDoc(s));
        mergeAndSet();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'mailMessages');
        } catch {
          // logged structurally
        }
      },
    );

    const unsubOfficial = onSnapshot(
      qOfficial,
      (snap) => {
        officialDocs = snap.docs.map((s) => mapDoc(s));
        mergeAndSet();
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'mailMessages');
        } catch {
          // logged structurally
        }
      },
    );

    return () => {
      unsubPersonal();
      unsubOfficial();
    };
  }, [session]);

  // Realtime listener: private internal conversations
  useEffect(() => {
    if (!session) return;
    const q = query(
      collection(db, 'conversations'),
      where('participantEmails', 'array-contains', session.email),
      limit(50),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: PrivateConversationSummary[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            const participantEmails = Array.isArray(d.participantEmails)
              ? (d.participantEmails as [string, string])
              : ([session.email, session.email] as [string, string]);
            const participantSlugs = Array.isArray(d.participantSlugs)
              ? (d.participantSlugs as [StaffSlug, StaffSlug])
              : ([session.staff.slug, session.staff.slug] as [StaffSlug, StaffSlug]);
            return {
              conversationId: docSnap.id,
              participantEmails,
              participantSlugs,
              lastMessageText: String(d.lastMessageText ?? ''),
              lastSenderEmail: String(d.lastSenderEmail ?? ''),
              unreadCount0: Number(d.unreadCount0 ?? 0),
              unreadCount1: Number(d.unreadCount1 ?? 0),
              lastMessageAt: toDateOrNull(d.lastMessageAt),
            };
          })
          .sort((a, b) => {
            const ta = (a.lastMessageAt ?? new Date(0)).getTime();
            const tb = (b.lastMessageAt ?? new Date(0)).getTime();
            return tb - ta;
          });

        if (knownConversationTimestampsRef.current === null) {
          const map = new Map<string, number>();
          rows.forEach((r) => map.set(r.conversationId, r.lastMessageAt?.getTime() ?? 0));
          knownConversationTimestampsRef.current = map;
        } else {
          const prevMap = knownConversationTimestampsRef.current;
          for (const conv of rows) {
            const ts = conv.lastMessageAt?.getTime() ?? 0;
            const prevTs = prevMap.get(conv.conversationId) ?? 0;
            prevMap.set(conv.conversationId, ts);
            const myIndex = conv.participantEmails[0] === session.email ? 0 : 1;
            const myUnread = myIndex === 0 ? conv.unreadCount0 : conv.unreadCount1;
            if (
              ts > prevTs &&
              conv.lastSenderEmail &&
              conv.lastSenderEmail !== session.email &&
              myUnread > 0
            ) {
              const senderStaff = getStaffByEmail(conv.lastSenderEmail);
              triggerAlert({
                kind: 'internal',
                messageId: conv.conversationId,
                peerSlug: senderStaff?.slug,
                mailboxAddress: session.email,
                senderLabel: `${senderStaff ? getStaffConversationName(senderStaff) : 'Équipe'} (Interne)`,
                subject: 'Message interne d’équipe',
                preview: conv.lastMessageText,
              });
              break;
            }
          }
        }

        setConversations(rows);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'conversations');
        } catch {
          // logged structurally
        }
      },
    );

    return () => unsub();
  }, [session, triggerAlert]);

  const refreshWorkerMessages = useCallback(async () => {
    if (!session || !auth.currentUser) return;
    setRefreshingWorkerMail(true);
    try {
      const health = await checkMailBackendHealth();
      setBackendHealth(health);
      if (!health.inboundConnected) {
        setWorkerMailMessages([]);
        return;
      }
      const idToken = await auth.currentUser.getIdToken();
      const rows = await fetchWorkerMailMessages(idToken);
      if (knownWorkerMailIdsRef.current === null) {
        knownWorkerMailIdsRef.current = new Set(rows.map((r) => r.id));
      } else {
        const known = knownWorkerMailIdsRef.current;
        const newestInbound = rows.find(
          (r) =>
            !known.has(r.id) &&
            r.direction === 'inbound' &&
            r.folder === 'inbox' &&
            !r.isRead,
        );
        rows.forEach((r) => known.add(r.id));
        if (newestInbound) {
          const mailboxAddr = newestInbound.mailboxAddress || OFFICIAL_COMPANY_MAILBOX;
          triggerAlert({
            kind: mailboxAddr === OFFICIAL_COMPANY_MAILBOX ? 'inquiry' : 'mail',
            messageId: newestInbound.id,
            mailboxAddress: mailboxAddr,
            senderLabel: `${newestInbound.fromName || newestInbound.fromEmail} (E-mail)`,
            subject: newestInbound.subject || '(Sans objet)',
            preview: newestInbound.snippet || newestInbound.textBody.slice(0, 120),
          });
        }
      }
      setWorkerMailMessages(rows);
    } catch {
      // keep existing synced messages if transient network issue occurs
    } finally {
      setRefreshingWorkerMail(false);
    }
  }, [session, triggerAlert]);

  useEffect(() => {
    if (!session) return;
    void refreshWorkerMessages();
  }, [isMailOpen, refreshWorkerMessages, session]);

  useEffect(() => {
    if (!session || !backendHealth?.inboundConnected) return;
    const intervalMs = isMailOpen ? 20000 : 60000;
    const timer = window.setInterval(() => {
      void refreshWorkerMessages();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [backendHealth?.inboundConnected, isMailOpen, refreshWorkerMessages, session]);

  const mailMessages = useMemo(() => {
    const merged = new Map<string, MailMessageRecord>();
    for (const item of firestoreMailMessages) {
      merged.set(item.id, item);
    }
    for (const item of workerMailMessages) {
      merged.set(item.id, item);
    }
    return Array.from(merged.values()).sort((a, b) => {
      const ta = (a.receivedAt ?? a.updatedAt ?? new Date(0)).getTime();
      const tb = (b.receivedAt ?? b.updatedAt ?? new Date(0)).getTime();
      return tb - ta;
    });
  }, [firestoreMailMessages, workerMailMessages]);

  const markPasswordChanged = useCallback(() => {
    setSession((prev) => (prev ? { ...prev, passwordChanged: true } : null));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setSoundPreference(next);
      return next;
    });
  }, []);

  const handleToggleContactMailSound = useCallback(() => {
    setContactMailSoundEnabled((prev) => {
      const next = !prev;
      setContactMailSoundPreference(next);
      if (auth.currentUser) {
        void auth.currentUser
          .getIdToken()
          .then((token) =>
            syncPushPreferences(token, {
              contactMailEnabled: next,
              conversationsEnabled: conversationSoundEnabledRef.current,
            }),
          )
          .catch(() => {});
      }
      return next;
    });
  }, []);

  const handleToggleConversationSound = useCallback(() => {
    setConversationSoundEnabled((prev) => {
      const next = !prev;
      setConversationSoundPreference(next);
      if (auth.currentUser) {
        void auth.currentUser
          .getIdToken()
          .then((token) =>
            syncPushPreferences(token, {
              contactMailEnabled: contactMailSoundEnabledRef.current,
              conversationsEnabled: next,
            }),
          )
          .catch(() => {});
      }
      return next;
    });
  }, []);

  const handleEnableBackgroundPush = useCallback(async () => {
    unlockNotificationAudio();
    setPushError('');
    setPushBusy(true);
    try {
      const permission = await requestBrowserNotificationPermission();
      setNotificationPermission(permission);
      if (permission !== 'granted') {
        setPushError(
          permission === 'denied'
            ? 'Permission refusée dans le navigateur. Autorisez les notifications dans les réglages du site.'
            : 'Autorisez les notifications pour recevoir les alertes hors du site.',
        );
        return;
      }
      if (!isWebPushSupported()) {
        setPushError(
          'Les notifications hors du site ne sont pas prises en charge sur ce navigateur.',
        );
        return;
      }
      if (!auth.currentUser) {
        setPushError('Reconnectez-vous pour enregistrer cet appareil.');
        return;
      }
      const idToken = await auth.currentUser.getIdToken();
      await subscribeDeviceToWebPush(idToken, {
        contactMailEnabled: contactMailSoundEnabledRef.current,
        conversationsEnabled: conversationSoundEnabledRef.current,
      });
      setPushSubscribed(true);
    } catch (err) {
      setPushError(
        err instanceof Error
          ? err.message
          : 'Impossible d’activer les alertes hors du site pour le moment.',
      );
    } finally {
      setPushBusy(false);
    }
  }, []);

  const handleDisableBackgroundPush = useCallback(async () => {
    setPushError('');
    setPushBusy(true);
    try {
      if (auth.currentUser) {
        const idToken = await auth.currentUser.getIdToken();
        await unsubscribeDeviceFromWebPush(idToken);
      }
      setPushSubscribed(false);
    } finally {
      setPushBusy(false);
    }
  }, []);

  const handleSendServerTestPush = useCallback(async (kind: 'inquiry' | 'internal') => {
    unlockNotificationAudio();
    setPushError('');
    setPushBusy(true);
    try {
      if (!auth.currentUser) {
        setPushError('Connectez-vous pour envoyer une notification test.');
        return;
      }
      const idToken = await auth.currentUser.getIdToken();
      await sendServerTestPush(idToken, kind);
    } catch (err) {
      setPushError(
        err instanceof Error
          ? err.message
          : 'Échec de l’envoi de la notification hors du site.',
      );
    } finally {
      setPushBusy(false);
    }
  }, []);

  const handleRequestNotificationPermission = useCallback(async () => {
    await handleEnableBackgroundPush();
  }, [handleEnableBackgroundPush]);

  const handleTestContactMailAlert = useCallback(() => {
    unlockNotificationAudio();
    triggerAlert(
      {
        kind: 'inquiry',
        messageId: `test-mail-${Date.now()}`,
        mailboxAddress: OFFICIAL_COMPANY_MAILBOX,
        senderLabel: 'Test · Client externe',
        subject: `Nouveau courrier pour ${OFFICIAL_COMPANY_MAILBOX}`,
        preview: 'Voici la sonnerie et la notification dédiées aux courriers officiels.',
      },
      { forceSound: true, showToast: true },
    );
  }, [triggerAlert]);

  const handleTestConversationAlert = useCallback(() => {
    unlockNotificationAudio();
    triggerAlert(
      {
        kind: 'internal',
        messageId: `test-chat-${Date.now()}`,
        mailboxAddress: session?.email ?? OFFICIAL_COMPANY_MAILBOX,
        senderLabel: 'Test · Équipe interne',
        subject: 'Nouveau message de conversation',
        preview: 'Voici la sonnerie et la notification dédiées aux conversations d’équipe.',
      },
      { forceSound: true, showToast: true },
    );
  }, [session?.email, triggerAlert]);

  const totalUnreadCount = useMemo(() => {
    if (!session) return 0;
    const unreadInquiries = inquiries.filter(
      (inq) => !inq.isRead && inq.triageStatus !== 'archive',
    ).length;
    const unreadPersonalMail = mailMessages.filter(
      (m) => m.folder === 'inbox' && !m.isRead,
    ).length;
    const unreadInternal = conversations.reduce((sum, conv) => {
      const idx = conv.participantEmails[0] === session.email ? 0 : 1;
      return sum + (idx === 0 ? conv.unreadCount0 : conv.unreadCount1);
    }, 0);
    return unreadInquiries + unreadPersonalMail + unreadInternal;
  }, [conversations, inquiries, mailMessages, session]);

  return {
    authUser,
    authReady,
    session,
    markPasswordChanged,
    inquiries,
    mailMessages,
    conversations,
    backendHealth,
    refreshingWorkerMail,
    refreshWorkerMessages,
    totalUnreadCount,
    soundEnabled,
    contactMailSoundEnabled,
    conversationSoundEnabled,
    notificationPermission,
    inAppAlert,
    dismissInAppAlert,
    handleToggleSound,
    handleToggleContactMailSound,
    handleToggleConversationSound,
    handleRequestNotificationPermission,
    handleTestContactMailAlert,
    handleTestConversationAlert,
    pushSupported: isWebPushSupported(),
    pushSubscribed,
    pushBusy,
    pushError,
    handleEnableBackgroundPush,
    handleDisableBackgroundPush,
    handleSendServerTestPush,
  };
}

export function MailWorkspaceModal({
  isOpen,
  onClose,
  session,
  authReady,
  onPasswordChanged,
  inquiries,
  mailMessages,
  conversations,
  backendHealth: propBackendHealth,
  refreshingMail = false,
  onRefreshMail,
  requestedSection,
  requestedInquiryId,
  requestedPeerSlug,
  onClearRequestedTarget,
  soundEnabled,
  onToggleSound,
  contactMailSoundEnabled,
  onToggleContactMailSound,
  conversationSoundEnabled,
  onToggleConversationSound,
  notificationPermission,
  onRequestNotificationPermission,
  onTestContactMailAlert,
  onTestConversationAlert,
  pushSupported,
  pushSubscribed,
  pushBusy,
  pushError,
  onEnableBackgroundPush,
  onDisableBackgroundPush,
  onSendServerTestPush,
}: MailWorkspaceModalProps) {
  const { isInstallable, isInstalled, isIOS, install: installPWA } = usePWAInstall();
  const hostStaff = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const fromHost = getStaffFromHostname(window.location.hostname);
    if (fromHost) return fromHost;
    const spaceParam = new URLSearchParams(window.location.search).get('espace');
    return getStaffBySlug(spaceParam);
  }, []);

  // Firebase login form state (never prefill private staff emails)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Forced / voluntary password change modal state
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [currentPasswordForChange, setCurrentPasswordForChange] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  // Workspace navigation state
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('public_all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InquiryCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Selected items
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [selectedPeerSlug, setSelectedPeerSlug] = useState<StaffSlug>('directeur');

  // Public inquiry reply state
  const [inquiryReplyText, setInquiryReplyText] = useState('');
  const [savingInquiryAction, setSavingInquiryAction] = useState(false);

  // Internal chat messages & composer
  const [internalMessages, setInternalMessages] = useState<InternalChatMessage[]>([]);
  const [internalLoading, setInternalLoading] = useState(false);
  const [chatText, setChatText] = useState('');
  const [chatAttachment, setChatAttachment] = useState<ChatAttachmentPayload | null>(null);
  const [sendingChat, setSendingChat] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatFileInputRef = useRef<HTMLInputElement | null>(null);

  // Personal mailbox attachments & compose
  const [mailAttachments, setMailAttachments] = useState<MailAttachmentRecord[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<string | null>(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [composeMailbox, setComposeMailbox] = useState<string>('');
  const [composeToInput, setComposeToInput] = useState('');
  const [composeCcInput, setComposeCcInput] = useState('');
  const [showCcField, setShowCcField] = useState(false);
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeInReplyTo, setComposeInReplyTo] = useState('');
  const [composeAttachments, setComposeAttachments] = useState<ChatAttachmentPayload[]>([]);
  const [composeError, setComposeError] = useState('');
  const [savingDraft, setSavingDraft] = useState(false);
  const [sendingMail, setSendingMail] = useState(false);
  const mailFileInputRef = useRef<HTMLInputElement | null>(null);

  // Action feedback & external backend health
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [localBackendHealth, setLocalBackendHealth] = useState<MailBackendHealth | null>(null);
  const backendHealth = propBackendHealth ?? localBackendHealth;
  const [showMailSetupModal, setShowMailSetupModal] = useState(false);
  const [showSoundModal, setShowSoundModal] = useState(false);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setActionNotice({ type, text });
    window.setTimeout(() => {
      setActionNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }, []);

  // Check optional external email backend status when modal opens (fallback if not provided by parent)
  useEffect(() => {
    if (!isOpen || !session || propBackendHealth !== undefined) return;
    let active = true;
    void checkMailBackendHealth().then((health) => {
      if (active) setLocalBackendHealth(health);
    });
    return () => {
      active = false;
    };
  }, [isOpen, propBackendHealth, session]);

  // Default internal peer different from current logged-in user
  useEffect(() => {
    if (!session) return;
    if (session.staff.slug === selectedPeerSlug) {
      const firstOther = INTERNAL_STAFF.find((s) => s.slug !== session.staff.slug);
      if (firstOther) setSelectedPeerSlug(firstOther.slug);
    }
  }, [selectedPeerSlug, session]);

  // Handle requested navigation targets (notifications, URL params, etc.)
  useEffect(() => {
    if (!isOpen || !session) return;
    if (requestedSection) {
      setActiveSection(requestedSection);
    }
    if (requestedInquiryId) {
      setActiveSection('public_all');
      const isExternalMailTarget = mailMessages.some((m) => m.id === requestedInquiryId);
      if (isExternalMailTarget) {
        setSelectedMailId(requestedInquiryId);
        setSelectedInquiryId(null);
      } else {
        setSelectedInquiryId(requestedInquiryId);
        setSelectedMailId(null);
      }
      onClearRequestedTarget?.();
    } else if (requestedPeerSlug && requestedPeerSlug !== session.staff.slug) {
      setActiveSection('internal_chat');
      setSelectedPeerSlug(requestedPeerSlug);
      onClearRequestedTarget?.();
    } else if (requestedSection) {
      onClearRequestedTarget?.();
    }
  }, [
    isOpen,
    onClearRequestedTarget,
    requestedInquiryId,
    requestedPeerSlug,
    requestedSection,
    session,
  ]);

  // Prompt password update on first connection if still false
  useEffect(() => {
    if (isOpen && session && !session.passwordChanged) {
      setShowChangePasswordModal(true);
    }
  }, [isOpen, session]);

  // Close with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showMailSetupModal) {
          setShowMailSetupModal(false);
        } else if (showChangePasswordModal) {
          if (session?.passwordChanged) setShowChangePasswordModal(false);
        } else if (isComposeOpen) {
          setIsComposeOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isComposeOpen, isOpen, onClose, session?.passwordChanged, showChangePasswordModal, showMailSetupModal]);

  // Filtered Public Inquiries (contact@greenhandcoopca.com)
  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (activeSection === 'public_all' && item.triageStatus === 'archive') return false;
      if (activeSection === 'public_nouveau' && item.triageStatus !== 'nouveau') return false;
      if (activeSection === 'public_en_cours' && item.triageStatus !== 'en_cours') return false;
      if (activeSection === 'public_repondu' && item.triageStatus !== 'repondu') return false;
      if (
        activeSection === 'public_important' &&
        (!item.isImportant || item.triageStatus === 'archive')
      ) {
        return false;
      }
      if (activeSection === 'public_archive' && item.triageStatus !== 'archive') return false;

      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;

      if (q) {
        const haystack = [
          item.fullName,
          item.organization,
          item.senderEmail,
          item.topic,
          item.message,
          item.assignedToRole,
          CATEGORY_LABELS[item.category],
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeSection, categoryFilter, inquiries, searchQuery]);

  const selectedInquiry = useMemo(
    () => inquiries.find((i) => i.id === selectedInquiryId) ?? null,
    [inquiries, selectedInquiryId],
  );

  // Sync inquiry reply box when switching selected inquiry
  useEffect(() => {
    if (!selectedInquiry) {
      setInquiryReplyText('');
      return;
    }
    setInquiryReplyText(selectedInquiry.replySummary || '');
    if (!selectedInquiry.isRead && session) {
      const ref = doc(db, 'publicInquiries', selectedInquiry.id);
      void updateDoc(ref, {
        isRead: true,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `publicInquiries/${selectedInquiry.id}`);
        } catch {
          // logged structurally
        }
      });
    }
  }, [selectedInquiry?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Filtered External Emails received on contact@greenhandcoopca.com (Cloudflare Email Routing + D1)
  const filteredPublicExternalMails = useMemo(() => {
    if (categoryFilter !== 'all') return [];
    const q = searchQuery.trim().toLowerCase();
    return mailMessages.filter((msg) => {
      if (msg.mailboxAddress !== OFFICIAL_COMPANY_MAILBOX) return false;
      if (activeSection === 'public_all' && msg.folder === 'trash') return false;
      if (activeSection === 'public_nouveau' && (msg.folder !== 'inbox' || msg.isRead)) return false;
      if (activeSection === 'public_en_cours') return false;
      if (activeSection === 'public_repondu' && msg.folder !== 'sent') return false;
      if (
        activeSection === 'public_important' &&
        (!msg.isImportant || msg.folder === 'trash')
      ) {
        return false;
      }
      if (activeSection === 'public_archive' && msg.folder !== 'trash') return false;

      if (q) {
        const haystack = [
          msg.subject,
          msg.fromName,
          msg.fromEmail,
          ...msg.toEmails,
          msg.textBody,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeSection, categoryFilter, mailMessages, searchQuery]);

  type PublicListEntry =
    | { kind: 'inquiry'; sortTime: number; inquiry: PublicInquiryRecord }
    | { kind: 'mail'; sortTime: number; mail: MailMessageRecord };

  const publicListEntries = useMemo<PublicListEntry[]>(() => {
    const items: PublicListEntry[] = [
      ...filteredInquiries.map((inquiry) => ({
        kind: 'inquiry' as const,
        sortTime: (inquiry.createdAt ?? inquiry.updatedAt ?? new Date(0)).getTime(),
        inquiry,
      })),
      ...filteredPublicExternalMails.map((mail) => ({
        kind: 'mail' as const,
        sortTime: (mail.receivedAt ?? mail.updatedAt ?? new Date(0)).getTime(),
        mail,
      })),
    ];
    return items.sort((a, b) => b.sortTime - a.sortTime);
  }, [filteredInquiries, filteredPublicExternalMails]);

  // Filtered Personal Mailbox Messages ({role}@greenhandcoopca.com)
  const filteredPersonalMail = useMemo(() => {
    if (!session) return [];
    const q = searchQuery.trim().toLowerCase();
    return mailMessages.filter((msg) => {
      if (msg.mailboxAddress !== session.email) return false;
      if (activeSection === 'personal_inbox' && msg.folder !== 'inbox') return false;
      if (
        activeSection === 'personal_important' &&
        (!msg.isImportant || msg.folder === 'trash')
      ) {
        return false;
      }
      if (activeSection === 'personal_sent' && msg.folder !== 'sent') return false;
      if (activeSection === 'personal_drafts' && msg.folder !== 'drafts') return false;
      if (activeSection === 'personal_trash' && msg.folder !== 'trash') return false;

      if (q) {
        const haystack = [
          msg.subject,
          msg.fromName,
          msg.fromEmail,
          ...msg.toEmails,
          msg.textBody,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeSection, mailMessages, searchQuery, session]);

  const selectedMail = useMemo(
    () => mailMessages.find((m) => m.id === selectedMailId) ?? null,
    [mailMessages, selectedMailId],
  );

  const selectedPublicMail = useMemo(
    () =>
      selectedMail && selectedMail.mailboxAddress === OFFICIAL_COMPANY_MAILBOX
        ? selectedMail
        : null,
    [selectedMail],
  );

  const selectedPersonalMail = useMemo(
    () =>
      selectedMail && session && selectedMail.mailboxAddress === session.email
        ? selectedMail
        : null,
    [selectedMail, session],
  );

  // Load attachments for open personal or public external mail
  useEffect(() => {
    if (!isOpen || !session || !selectedMail || selectedMail.attachmentCount === 0) {
      setMailAttachments([]);
      return;
    }
    let active = true;
    setAttachmentsLoading(true);

    if (selectedMail.source === 'worker') {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setMailAttachments([]);
        setAttachmentsLoading(false);
        return;
      }
      void currentUser
        .getIdToken()
        .then((idToken) => fetchWorkerMessageAttachments(idToken, selectedMail.id))
        .then((rows) => {
          if (active) setMailAttachments(rows);
        })
        .catch(() => {
          if (active) setMailAttachments([]);
        })
        .finally(() => {
          if (active) setAttachmentsLoading(false);
        });

      return () => {
        active = false;
      };
    }

    const colRef = collection(db, 'mailMessages', selectedMail.id, 'attachments');
    void getDocs(query(colRef, limit(10)))
      .then((snap) => {
        if (!active) return;
        const rows: MailAttachmentRecord[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            mailboxAddress: String(d.mailboxAddress ?? ''),
            fileName: String(d.fileName ?? ''),
            mimeType: String(d.mimeType ?? ''),
            size: Number(d.size ?? 0),
            storageType: d.storageType === 'r2' ? 'r2' : 'inline',
            r2Key: String(d.r2Key ?? ''),
            dataUrl: String(d.dataUrl ?? ''),
          };
        });
        setMailAttachments(rows);
      })
      .catch((err) => {
        try {
          handleFirestoreError(
            err,
            OperationType.LIST,
            `mailMessages/${selectedMail.id}/attachments`,
          );
        } catch {
          // logged structurally
        }
      })
      .finally(() => {
        if (active) setAttachmentsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, selectedMail, session]);

  // Internal 1-to-1 chat listener when viewing internal_chat
  const activePeer = useMemo(
    () => INTERNAL_STAFF.find((s) => s.slug === selectedPeerSlug) ?? null,
    [selectedPeerSlug],
  );

  const activeConversationMeta = useMemo(() => {
    if (!session || !activePeer || activePeer.email === session.email) return null;
    return buildPrivateConversationMeta(session.email, activePeer.email);
  }, [activePeer, session]);

  useEffect(() => {
    if (!isOpen || !session || activeSection !== 'internal_chat' || !activeConversationMeta) {
      setInternalMessages([]);
      return;
    }

    const convId = activeConversationMeta.conversationId;
    setInternalLoading(true);

    // Ensure conversation summary marks current user's unread count to 0 if needed
    const convSummary = conversations.find((c) => c.conversationId === convId);
    if (convSummary) {
      const myIndex = convSummary.participantEmails[0] === session.email ? 0 : 1;
      const myUnread = myIndex === 0 ? convSummary.unreadCount0 : convSummary.unreadCount1;
      if (myUnread > 0) {
        const updatePayload =
          myIndex === 0
            ? { unreadCount0: 0, updatedAt: serverTimestamp() }
            : { unreadCount1: 0, updatedAt: serverTimestamp() };
        void updateDoc(doc(db, 'conversations', convId), updatePayload).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.UPDATE, `conversations/${convId}`);
          } catch {
            // logged
          }
        });
      }
    }

    const qMsgs = query(
      collection(db, 'conversations', convId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );

    const unsub = onSnapshot(
      qMsgs,
      (snap) => {
        const rows: InternalChatMessage[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            senderUid: String(d.senderUid ?? ''),
            senderEmail: String(d.senderEmail ?? ''),
            senderRole: (d.senderRole as StaffRoleLabel) || 'Directeur',
            text: String(d.text ?? ''),
            createdAt: toDateOrNull(d.createdAt),
            attachmentName: d.attachmentName ? String(d.attachmentName) : undefined,
            attachmentType: d.attachmentType ? String(d.attachmentType) : undefined,
            attachmentSize: d.attachmentSize ? Number(d.attachmentSize) : undefined,
            attachmentData: d.attachmentData ? String(d.attachmentData) : undefined,
          };
        });
        setInternalMessages(rows);
        setInternalLoading(false);
        window.setTimeout(() => {
          if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
          }
        }, 60);
      },
      (err) => {
        setInternalLoading(false);
        try {
          handleFirestoreError(err, OperationType.LIST, `conversations/${convId}/messages`);
        } catch {
          // conversation may not exist yet; empty state is normal
          setInternalMessages([]);
        }
      },
    );

    return () => unsub();
  }, [activeConversationMeta, activeSection, conversations, isOpen, session]);

  // Sidebar unread & counters
  const counters = useMemo(() => {
    const officialMails = mailMessages.filter(
      (m) => m.mailboxAddress === OFFICIAL_COMPANY_MAILBOX,
    );
    const publicUnread =
      inquiries.filter((i) => !i.isRead && i.triageStatus !== 'archive').length +
      officialMails.filter((m) => m.folder === 'inbox' && !m.isRead).length;
    const publicNouveau =
      inquiries.filter((i) => i.triageStatus === 'nouveau').length +
      officialMails.filter((m) => m.folder === 'inbox' && !m.isRead).length;
    const publicEnCours = inquiries.filter((i) => i.triageStatus === 'en_cours').length;
    const publicRepondu =
      inquiries.filter((i) => i.triageStatus === 'repondu').length +
      officialMails.filter((m) => m.folder === 'sent').length;
    const publicImportant =
      inquiries.filter((i) => i.isImportant && i.triageStatus !== 'archive').length +
      officialMails.filter((m) => m.isImportant && m.folder !== 'trash').length;
    const publicArchive =
      inquiries.filter((i) => i.triageStatus === 'archive').length +
      officialMails.filter((m) => m.folder === 'trash').length;

    const personalMails = session
      ? mailMessages.filter((m) => m.mailboxAddress === session.email)
      : [];
    const personalInboxUnread = personalMails.filter(
      (m) => m.folder === 'inbox' && !m.isRead,
    ).length;
    const personalDrafts = personalMails.filter((m) => m.folder === 'drafts').length;
    const personalImportant = personalMails.filter(
      (m) => m.isImportant && m.folder !== 'trash',
    ).length;

    const internalUnread = session
      ? conversations.reduce((acc, c) => {
          const idx = c.participantEmails[0] === session.email ? 0 : 1;
          return acc + (idx === 0 ? c.unreadCount0 : c.unreadCount1);
        }, 0)
      : 0;

    return {
      publicUnread,
      publicNouveau,
      publicEnCours,
      publicRepondu,
      publicImportant,
      publicArchive,
      personalInboxUnread,
      personalDrafts,
      personalImportant,
      internalUnread,
    };
  }, [conversations, inquiries, mailMessages, session]);

  const personalSpaceHref = useMemo(() => {
    if (!session || typeof window === 'undefined') return '#messagerie';
    if (isProductionGreenhandHost(window.location.hostname)) {
      return buildPersonalSubdomainUrl(session.staff);
    }
    return `?espace=${encodeURIComponent(session.staff.slug)}#messagerie`;
  }, [session]);

  const handleLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loginLoading) return;

    const normalized = normalizeLoginEmail(loginEmail);
    if (!normalized) {
      setLoginError('Veuillez saisir votre adresse professionnelle.');
      return;
    }
    if (!isAuthorizedStaffEmail(normalized)) {
      setLoginError(
        'Accès refusé : adresse réservée aux 4 comptes autorisés GREEN HAND COOP CA.',
      );
      return;
    }
    if (hostStaff && normalized !== hostStaff.email) {
      setLoginError(
        `Cet espace (${hostStaff.roleLabel}) est réservé exclusivement à ${hostStaff.email}.`,
      );
      return;
    }
    if (!loginPassword) {
      setLoginError('Veuillez saisir votre mot de passe.');
      return;
    }

    setLoginError('');
    setLoginLoading(true);
    try {
      await signInWithEmailAndPassword(auth, normalized, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setLoginError(mapAuthErrorMessage(err));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth).catch(() => {});
    setSelectedInquiryId(null);
    setSelectedMailId(null);
    setIsComposeOpen(false);
  };

  const handleChangePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session || !auth.currentUser || passwordUpdating) return;

    if (!currentPasswordForChange) {
      setPasswordError('Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPassword === currentPasswordForChange) {
      setPasswordError('Le nouveau mot de passe doit être différent du mot de passe actuel.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }

    setPasswordError('');
    setPasswordSuccess('');
    setPasswordUpdating(true);

    try {
      const credential = EmailAuthProvider.credential(session.email, currentPasswordForChange);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      await updateDoc(doc(db, 'employeeProfiles', session.uid), {
        passwordChanged: true,
        updatedAt: serverTimestamp(),
      });
      onPasswordChanged();
      setCurrentPasswordForChange('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess('Mot de passe personnel mis à jour avec succès.');
      window.setTimeout(() => {
        setShowChangePasswordModal(false);
        setPasswordSuccess('');
      }, 1100);
    } catch (err) {
      setPasswordError(mapAuthErrorMessage(err));
    } finally {
      setPasswordUpdating(false);
    }
  };

  // Public Inquiry actions (consulter / classer / attribuer / répondre)
  const handleUpdateInquiry = async (
    inquiry: PublicInquiryRecord,
    patch: {
      category?: InquiryCategory;
      triageStatus?: InquiryStatus;
      assignedToEmail?: string;
      isImportant?: boolean;
      isRead?: boolean;
      replySummary?: string;
      repliedByEmail?: string;
    },
    noticeMessage?: string,
  ) => {
    if (!session || savingInquiryAction) return;
    setSavingInquiryAction(true);

    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };

    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.triageStatus !== undefined) payload.triageStatus = patch.triageStatus;
    if (patch.assignedToEmail !== undefined) {
      const targetStaff = patch.assignedToEmail ? getStaffByEmail(patch.assignedToEmail) : undefined;
      payload.assignedToEmail = targetStaff ? targetStaff.email : '';
      payload.assignedToRole = targetStaff ? targetStaff.roleLabel : '';
    }
    if (patch.isImportant !== undefined) payload.isImportant = patch.isImportant;
    if (patch.isRead !== undefined) payload.isRead = patch.isRead;
    if (patch.replySummary !== undefined) payload.replySummary = patch.replySummary.slice(0, 4000);
    if (patch.repliedByEmail !== undefined) payload.repliedByEmail = patch.repliedByEmail;

    const path = `publicInquiries/${inquiry.id}`;
    try {
      await updateDoc(doc(db, 'publicInquiries', inquiry.id), payload);
      if (noticeMessage) showNotice('success', noticeMessage);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch {
        showNotice('error', 'Impossible de mettre à jour cette demande.');
      }
    } finally {
      setSavingInquiryAction(false);
    }
  };

  const handleSaveInquiryReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || !selectedInquiry) return;
    const cleanReply = inquiryReplyText.trim();
    if (!cleanReply) {
      showNotice('error', 'Saisissez un texte de réponse ou de suivi avant d’enregistrer.');
      return;
    }

    // If a real external email gateway is actually connected, send via the API
    if (backendHealth?.connected && auth.currentUser) {
      setSavingInquiryAction(true);
      try {
        const idToken = await auth.currentUser.getIdToken();
        await sendRealEmail(idToken, {
          fromAddress: OFFICIAL_COMPANY_MAILBOX,
          toEmails: [selectedInquiry.senderEmail],
          ccEmails: [],
          subject: `Re: ${selectedInquiry.topic}`,
          textBody: cleanReply,
          attachments: [],
        });
        await updateDoc(doc(db, 'publicInquiries', selectedInquiry.id), {
          replySummary: cleanReply.slice(0, 4000),
          repliedByEmail: session.email,
          triageStatus: 'repondu',
          isRead: true,
          updatedAt: serverTimestamp(),
        });
        await onRefreshMail?.();
        showNotice('success', `Réponse envoyée à ${selectedInquiry.senderEmail} et archivée.`);
      } catch (err) {
        showNotice(
          'error',
          err instanceof Error
            ? err.message
            : 'Échec de l’envoi via le fournisseur de messagerie.',
        );
      } finally {
        setSavingInquiryAction(false);
      }
      return;
    }

    // Otherwise store follow-up reply note honestly without pretending external email was dispatched
    await handleUpdateInquiry(
      selectedInquiry,
      {
        replySummary: cleanReply,
        repliedByEmail: session.email,
        triageStatus: 'repondu',
        isRead: true,
      },
      'Réponse enregistrée dans le dossier. Utilisez « Ouvrir votre messagerie » pour l’expédier tant que le serveur SMTP externe n’est pas connecté.',
    );
  };

  const handleDeleteArchivedInquiry = async (inquiry: PublicInquiryRecord) => {
    if (!session || inquiry.triageStatus !== 'archive') return;
    const path = `publicInquiries/${inquiry.id}`;
    try {
      await deleteDoc(doc(db, 'publicInquiries', inquiry.id));
      if (selectedInquiryId === inquiry.id) setSelectedInquiryId(null);
      showNotice('success', 'Demande archivée supprimée.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        showNotice('error', 'Impossible de supprimer cette demande.');
      }
    }
  };

  // Internal 1-to-1 chat send
  const handleSelectChatAttachment = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const prepared = await prepareChatAttachment(file);
      setChatAttachment(prepared);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Impossible de joindre ce fichier.',
      );
    }
  };

  const handleSendInternalMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || !activePeer || !activeConversationMeta || sendingChat) return;
    const cleanText = chatText.trim();
    if (!cleanText && !chatAttachment) return;

    setSendingChat(true);
    const convId = activeConversationMeta.conversationId;
    const convRef = doc(db, 'conversations', convId);
    const msgRef = doc(collection(db, 'conversations', convId, 'messages'));
    const existingConv = conversations.find((c) => c.conversationId === convId);

    const myIndex = activeConversationMeta.participantEmails[0] === session.email ? 0 : 1;
    const prevPeerUnread = existingConv
      ? myIndex === 0
        ? existingConv.unreadCount1
        : existingConv.unreadCount0
      : 0;
    const previewText = (
      cleanText ||
      (chatAttachment ? `Pièce jointe : ${chatAttachment.attachmentName}` : 'Message')
    ).slice(0, 240);

    try {
      const batch = writeBatch(db);
      if (!existingConv) {
        batch.set(convRef, {
          participantEmails: activeConversationMeta.participantEmails,
          participantSlugs: activeConversationMeta.participantSlugs,
          lastMessageText: previewText,
          lastSenderEmail: session.email,
          unreadCount0: myIndex === 0 ? 0 : 1,
          unreadCount1: myIndex === 1 ? 0 : 1,
          lastMessageAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(convRef, {
          lastMessageText: previewText,
          lastSenderEmail: session.email,
          unreadCount0: myIndex === 0 ? 0 : prevPeerUnread + 1,
          unreadCount1: myIndex === 1 ? 0 : prevPeerUnread + 1,
          lastMessageAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const msgPayload: Record<string, unknown> = {
        senderUid: session.uid,
        senderEmail: session.email,
        senderRole: session.roleLabel,
        text: cleanText.slice(0, 2000),
        createdAt: serverTimestamp(),
      };
      if (chatAttachment) {
        msgPayload.attachmentName = chatAttachment.attachmentName;
        msgPayload.attachmentType = chatAttachment.attachmentType;
        msgPayload.attachmentSize = chatAttachment.attachmentSize;
        msgPayload.attachmentData = chatAttachment.attachmentData;
      }

      batch.set(msgRef, msgPayload);
      await batch.commit();
      if (auth.currentUser) {
        void auth.currentUser
          .getIdToken()
          .then((token) =>
            notifyPeerInternalMessage(token, {
              peerEmail: activePeer.email,
              conversationId: convId,
              preview: previewText,
            }),
          )
          .catch(() => {});
      }
      setChatText('');
      setChatAttachment(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `conversations/${convId}/messages`);
      } catch {
        showNotice('error', 'Impossible d’envoyer ce message interne.');
      }
    } finally {
      setSendingChat(false);
    }
  };

  // Personal Mailbox Compose / Draft actions (Firestore-backed drafts + real send if external API active)
  const openNewDraft = () => {
    if (!session) return;
    setEditingDraftId(null);
    setComposeMailbox(session.email);
    setComposeToInput('');
    setComposeCcInput('');
    setShowCcField(false);
    setComposeSubject('');
    setComposeBody('');
    setComposeInReplyTo('');
    setComposeAttachments([]);
    setComposeError('');
    setIsComposeOpen(true);
  };

  const openDraftForEditing = async (msg: MailMessageRecord) => {
    setEditingDraftId(msg.id);
    setComposeMailbox(msg.mailboxAddress);
    setComposeToInput(msg.toEmails.join(', '));
    setComposeCcInput(msg.ccEmails.join(', '));
    setShowCcField(msg.ccEmails.length > 0);
    setComposeSubject(msg.subject);
    setComposeBody(msg.textBody);
    setComposeInReplyTo(msg.inReplyTo);
    setComposeError('');
    setComposeAttachments([]);
    setIsComposeOpen(true);

    if (msg.attachmentCount > 0) {
      try {
        const snap = await getDocs(query(collection(db, 'mailMessages', msg.id, 'attachments'), limit(10)));
        const loaded: ChatAttachmentPayload[] = snap.docs
          .map((d) => d.data())
          .filter((d) => typeof d.dataUrl === 'string' && d.dataUrl.startsWith('data:'))
          .map((d) => ({
            attachmentName: String(d.fileName),
            attachmentType: String(d.mimeType),
            attachmentSize: Number(d.size),
            attachmentData: String(d.dataUrl),
          }));
        setComposeAttachments(loaded);
      } catch {
        // Ignore if attachments could not be preloaded
      }
    }
  };

  const handleSelectComposeAttachment = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    if (composeAttachments.length + files.length > 5) {
      setComposeError('Maximum 5 pièces jointes par brouillon.');
      return;
    }

    setComposeError('');
    for (const file of files) {
      try {
        const prepared = await prepareChatAttachment(file);
        setComposeAttachments((prev) => [...prev, prepared]);
      } catch (err) {
        setComposeError(
          err instanceof Error
            ? err.message
            : 'Fichier non accepté (max 300 Ko dans les brouillons locaux).',
        );
      }
    }
  };

  const handleSaveDraft = async () => {
    if (!session || savingDraft) return;
    const toList = parseEmailListInput(composeToInput);
    const ccList = parseEmailListInput(composeCcInput);
    const targetMailbox = composeMailbox || session.email;
    const snippet = composeBody.trim().replace(/\s+/g, ' ').slice(0, 220);

    setComposeError('');
    setSavingDraft(true);
    try {
      if (editingDraftId) {
        await updateDoc(doc(db, 'mailMessages', editingDraftId), {
          toEmails: toList.slice(0, 20),
          ccEmails: ccList.slice(0, 20),
          subject: composeSubject.trim().slice(0, 240),
          snippet,
          textBody: composeBody.slice(0, 50000),
          attachmentCount: composeAttachments.length,
          updatedAt: serverTimestamp(),
        });
      } else {
        const draftRef = doc(collection(db, 'mailMessages'));
        await setDoc(draftRef, {
          mailboxAddress: targetMailbox,
          createdByEmail: session.email,
          direction: 'outbound',
          folder: 'drafts',
          isImportant: false,
          isRead: true,
          fromName: `GREEN HAND — ${session.roleLabel}`,
          fromEmail: targetMailbox,
          toEmails: toList.slice(0, 20),
          ccEmails: ccList.slice(0, 20),
          subject: composeSubject.trim().slice(0, 240),
          snippet,
          textBody: composeBody.slice(0, 50000),
          inReplyTo: composeInReplyTo.slice(0, 240),
          externalMessageId: '',
          deliveryStatus: 'draft',
          attachmentCount: composeAttachments.length,
          receivedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        for (const att of composeAttachments) {
          const attRef = doc(collection(db, 'mailMessages', draftRef.id, 'attachments'));
          await setDoc(attRef, {
            mailboxAddress: targetMailbox,
            fileName: att.attachmentName,
            mimeType: att.attachmentType,
            size: att.attachmentSize,
            storageType: 'inline',
            r2Key: '',
            dataUrl: att.attachmentData,
            createdAt: serverTimestamp(),
          });
        }
        setEditingDraftId(draftRef.id);
      }

      setActiveSection('personal_drafts');
      setIsComposeOpen(false);
      showNotice('success', 'Brouillon enregistré dans votre espace.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'mailMessages');
      } catch {
        setComposeError('Impossible d’enregistrer ce brouillon.');
      }
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSendExternalMail = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || sendingMail || !auth.currentUser) return;

    const toEmails = parseEmailListInput(composeToInput);
    const ccEmails = parseEmailListInput(composeCcInput);

    if (toEmails.length === 0 || toEmails.some((addr) => !BASIC_EMAIL_REGEX.test(addr))) {
      setComposeError('Veuillez saisir au moins une adresse e-mail destinataire valide.');
      return;
    }
    if (!composeSubject.trim()) {
      setComposeError('Veuillez préciser l’objet de l’e-mail.');
      return;
    }
    if (!composeBody.trim()) {
      setComposeError('Le message ne peut pas être vide.');
      return;
    }
    if (!backendHealth?.connected) {
      setComposeError(
        'Envoi externe impossible : aucun fournisseur SMTP/API n’est encore connecté à votre domaine. Enregistrez en brouillon ou ouvrez votre client mail.',
      );
      return;
    }

    setComposeError('');
    setSendingMail(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      await sendRealEmail(idToken, {
        fromAddress: composeMailbox || session.email,
        toEmails,
        ccEmails,
        subject: composeSubject.trim(),
        textBody: composeBody,
        inReplyTo: composeInReplyTo || undefined,
        draftId: editingDraftId || undefined,
        attachments: composeAttachments.map((att) => {
          const commaIdx = att.attachmentData.indexOf(',');
          const base64Content = commaIdx >= 0 ? att.attachmentData.slice(commaIdx + 1) : '';
          return {
            fileName: att.attachmentName,
            mimeType: att.attachmentType,
            size: att.attachmentSize,
            base64Content,
            dataUrl: att.attachmentData,
          };
        }),
      });
      setIsComposeOpen(false);
      await onRefreshMail?.();
      showNotice('success', 'E-mail envoyé via la passerelle externe.');
    } catch (err) {
      setComposeError(
        err instanceof Error ? err.message : 'Échec de l’envoi via le fournisseur mail.',
      );
    } finally {
      setSendingMail(false);
    }
  };

  const handleUpdatePersonalMail = async (
    msg: MailMessageRecord,
    patch: { folder?: MailFolder; isImportant?: boolean; isRead?: boolean },
  ) => {
    if (msg.source === 'worker') {
      if (!auth.currentUser) return;
      try {
        const idToken = await auth.currentUser.getIdToken();
        await updateWorkerMailMessage(idToken, msg.id, patch);
        await onRefreshMail?.();
      } catch (err) {
        showNotice(
          'error',
          err instanceof Error ? err.message : 'Impossible de modifier cet e-mail.',
        );
      }
      return;
    }

    const path = `mailMessages/${msg.id}`;
    try {
      await updateDoc(doc(db, 'mailMessages', msg.id), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch {
        showNotice('error', 'Impossible de modifier ce message.');
      }
    }
  };

  const handleDeletePersonalMail = async (msg: MailMessageRecord) => {
    if (msg.folder !== 'trash' && msg.folder !== 'drafts') {
      await handleUpdatePersonalMail(msg, { folder: 'trash' });
      return;
    }

    if (msg.source === 'worker') {
      if (!auth.currentUser) return;
      try {
        const idToken = await auth.currentUser.getIdToken();
        await deleteWorkerMailMessage(idToken, msg.id);
        if (selectedMailId === msg.id) setSelectedMailId(null);
        await onRefreshMail?.();
        showNotice('success', 'E-mail supprimé définitivement.');
      } catch (err) {
        showNotice(
          'error',
          err instanceof Error
            ? err.message
            : 'Impossible de supprimer définitivement cet e-mail.',
        );
      }
      return;
    }

    const path = `mailMessages/${msg.id}`;
    try {
      await deleteDoc(doc(db, 'mailMessages', msg.id));
      if (selectedMailId === msg.id) setSelectedMailId(null);
      showNotice('success', 'Élément supprimé définitivement.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        showNotice('error', 'Impossible de supprimer définitivement ce message.');
      }
    }
  };

  const handleDownloadMailAttachment = async (att: MailAttachmentRecord) => {
    if (att.storageType === 'inline' && att.dataUrl) {
      const a = document.createElement('a');
      a.href = att.dataUrl;
      a.download = att.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    if (!auth.currentUser || !att.r2Key) return;
    setDownloadingAttachmentId(att.id);
    try {
      const idToken = await auth.currentUser.getIdToken();
      await downloadR2MailAttachment(idToken, att.mailboxAddress, att.r2Key, att.fileName);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Téléchargement impossible.',
      );
    } finally {
      setDownloadingAttachmentId(null);
    }
  };

  if (!isOpen) return null;

  const isPublicSection = activeSection.startsWith('public_');
  const isPersonalSection = activeSection.startsWith('personal_');
  const isInternalSection = activeSection === 'internal_chat';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06180C]/80 p-0 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Messagerie professionnelle GREEN HAND COOP CA"
    >
      <div className="relative flex h-full w-full max-w-7xl flex-col overflow-hidden bg-[#F4F7EF] text-[#11241C] shadow-2xl sm:h-[92vh] sm:rounded-3xl sm:border sm:border-[#0E3F1E]/20">
        {/* Top bar */}
        <header className="shrink-0 border-b border-[#0E3F1E]/15 bg-[#0E3F1E] text-white">
          <div className="flex items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              {session && (
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((prev) => !prev)}
                  aria-label="Menu des boîtes"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 sm:h-9 sm:w-9 lg:hidden"
                >
                  <Menu className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden="true" />
                </button>
              )}
              <img
                src={BRAND_LOGO}
                alt={`Logo ${BRAND_NAME}`}
                className="h-8 w-8 shrink-0 rounded-lg bg-white/95 object-contain p-0.5 sm:h-9 sm:w-auto sm:p-1"
              />
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                  <h2 className="truncate font-display text-sm font-bold leading-tight tracking-tight sm:text-base">
                    Messagerie {BRAND_NAME}
                  </h2>
                  {session && (
                    <span className="hidden shrink-0 rounded-md bg-[#59A92C]/30 px-2 py-0.5 text-[11px] font-semibold text-[#CBE86B] sm:inline-flex">
                      {getStaffRoleDisplay(session.staff)}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-white/80 sm:hidden">
                  {session
                    ? `${getStaffRoleDisplay(session.staff)} · ${session.email}`
                    : 'Accès sécurisé · 4 postes'}
                </p>
                <p className="hidden truncate text-[11px] text-white/75 sm:block">
                  {session
                    ? `${session.email} · Boîte publique : ${OFFICIAL_COMPANY_MAILBOX}`
                    : 'Accès sécurisé réservé aux 4 postes GREEN HAND COOP CA'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {session && (
                <div className="hidden items-center gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => {
                      unlockNotificationAudio();
                      setShowSoundModal(true);
                    }}
                    title="Configurer les sonneries et notifications"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    {soundEnabled && (contactMailSoundEnabled || conversationSoundEnabled) ? (
                      <Volume2 className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-white/70" aria-hidden="true" />
                    )}
                    <span className="hidden md:inline">
                      {soundEnabled && (contactMailSoundEnabled || conversationSoundEnabled)
                        ? 'Son actif'
                        : 'Muet'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPasswordError('');
                      setPasswordSuccess('');
                      setShowChangePasswordModal(true);
                    }}
                    title="Modifier le mot de passe"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    <KeyRound className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                    <span className="hidden md:inline">Mot de passe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMailSetupModal(true)}
                    title="Connexion messagerie externe"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    <Settings2 className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                    <span className="hidden lg:inline">Serveur mail</span>
                  </button>

                  <a
                    href={personalSpaceHref}
                    target={isProductionGreenhandHost(window.location.hostname) ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    title="Lien d’accès direct"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    <Globe className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                    <span className="hidden xl:inline">Lien direct</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Se déconnecter"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-red-500/30"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la messagerie"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/25 sm:h-9 sm:w-9"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {session && (
            <div className="grid grid-cols-4 gap-1 border-t border-white/10 bg-[#0A2E16] px-2 py-1.5 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  unlockNotificationAudio();
                  setShowSoundModal(true);
                }}
                aria-label="Configurer les sonneries et notifications"
                className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium whitespace-nowrap text-white/95 hover:bg-white/10 active:bg-white/15"
              >
                {soundEnabled && (contactMailSoundEnabled || conversationSoundEnabled) ? (
                  <Volume2 className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-white/70" aria-hidden="true" />
                )}
                <span>
                  {soundEnabled && (contactMailSoundEnabled || conversationSoundEnabled)
                    ? 'Son actif'
                    : 'Muet'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPasswordError('');
                  setPasswordSuccess('');
                  setShowChangePasswordModal(true);
                }}
                aria-label="Modifier le mot de passe"
                className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium whitespace-nowrap text-white/95 hover:bg-white/10 active:bg-white/15"
              >
                <KeyRound className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                <span>Mot de passe</span>
              </button>

              <button
                type="button"
                onClick={() => setShowMailSetupModal(true)}
                aria-label="Connexion messagerie externe"
                className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium whitespace-nowrap text-white/95 hover:bg-white/10 active:bg-white/15"
              >
                <Settings2 className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                <span>Serveur mail</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Se déconnecter"
                className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium whitespace-nowrap text-white/95 hover:bg-red-500/25 active:bg-red-500/35"
              >
                <LogOut className="h-4 w-4 text-white/90" aria-hidden="true" />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </header>

        <MailErrorBoundary onReset={() => setActionNotice(null)}>
          {!authReady ? (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#3D594B]">
              Vérification de votre session sécurisée...
            </div>
          ) : !session ? (
            /* AUTHENTICATION SCREEN */
            <div className="flex flex-1 items-center justify-center overflow-y-auto p-4 sm:p-8">
              <div className="w-full max-w-md rounded-3xl border border-[#0E3F1E]/15 bg-white p-6 shadow-lg sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0E3F1E] text-[#CBE86B]">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                      Connexion à l’espace e-mail
                    </h3>
                    <p className="text-xs text-[#3D594B]">
                      {hostStaff
                        ? `Accès dédié : ${getStaffRoleDisplay(hostStaff)}`
                        : 'Accès privé · PDG, Directrice, Assistante, Graphiste'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="mail-login-email"
                      className="block text-xs font-semibold tracking-wide text-[#0E3F1E] uppercase"
                    >
                      Adresse professionnelle
                    </label>
                    <input
                      id="mail-login-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      placeholder="role@greenhandcoopca.com"
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3.5 py-2 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:bg-white focus:outline-2 focus:outline-[#59A92C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mail-login-password"
                      className="block text-xs font-semibold tracking-wide text-[#0E3F1E] uppercase"
                    >
                      Mot de passe
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="mail-login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          if (loginError) setLoginError('');
                        }}
                        placeholder="Votre mot de passe"
                        className="block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] py-2 pr-11 pl-3.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:bg-white focus:outline-2 focus:outline-[#59A92C]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword
                            ? 'Masquer le mot de passe'
                            : 'Afficher le mot de passe'
                        }
                        className="absolute inset-y-0 right-2 flex items-center px-2 text-[#3D594B] hover:text-[#0E3F1E]"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                    >
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{loginLoading ? 'Connexion...' : 'Ouvrir ma messagerie'}</span>
                  </button>
                </form>

                <div className="mt-5 rounded-2xl border border-[#0E3F1E]/10 bg-[#EEF4E8] p-3.5 text-xs leading-relaxed text-[#2C473A]">
                  <p className="font-semibold text-[#0E3F1E]">
                    Organisation des adresses GREEN HAND :
                  </p>
                  <p className="mt-1">
                    Boîte publique : <span className="font-semibold">{OFFICIAL_COMPANY_MAILBOX}</span>{' '}
                    · Comptes individuels : PDG, Directrice, Assistante et Graphiste.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* WORKSPACE MAIN BODY */
            <div className="relative flex min-h-0 flex-1 overflow-hidden">
              {/* Mobile nav backdrop */}
              {mobileNavOpen && (
                <div
                  className="fixed inset-0 z-20 bg-black/40 lg:hidden"
                  onClick={() => setMobileNavOpen(false)}
                />
              )}

              {/* LEFT SIDEBAR: Clear separation between EXTERNE and INTERNE */}
              <aside
                className={`${
                  mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
                } fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col border-r border-[#0E3F1E]/15 bg-[#E9F1E2] transition-transform duration-200 lg:static lg:translate-x-0`}
              >
                <div className="p-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      openNewDraft();
                      setMobileNavOpen(false);
                    }}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {backendHealth?.connected ? 'Nouveau message' : 'Préparer un brouillon'}
                    </span>
                  </button>
                </div>

                <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 text-sm">
                  {/* SECTION 1: EXTERNE - BOÎTE PUBLIQUE contact@greenhandcoopca.com */}
                  <div>
                    <div className="flex items-center justify-between px-2.5 pb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0E3F1E] uppercase">
                        <Building2 className="h-3.5 w-3.5 text-[#59A92C]" aria-hidden="true" />
                        Boîte publique
                      </span>
                      <span className="rounded bg-[#0E3F1E] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#CBE86B]">
                        EXTERNE
                      </span>
                    </div>
                    <p className="mb-2 truncate px-2.5 text-[11px] font-medium text-[#3D594B]">
                      {OFFICIAL_COMPANY_MAILBOX}
                    </p>

                    <div className="space-y-1">
                      <SidebarButton
                        active={activeSection === 'public_all'}
                        icon={<Inbox className="h-4 w-4" />}
                        label="Toutes les demandes"
                        badge={counters.publicUnread}
                        onClick={() => {
                          setActiveSection('public_all');
                          setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'public_nouveau'}
                        icon={<Mail className="h-4 w-4" />}
                        label="Nouvelles"
                        badge={counters.publicNouveau}
                        onClick={() => {
                          setActiveSection('public_nouveau');
                          setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'public_en_cours'}
                        icon={<Tag className="h-4 w-4" />}
                        label="En cours de traitement"
                        badge={counters.publicEnCours}
                        onClick={() => {
                          setActiveSection('public_en_cours');
                          setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'public_repondu'}
                        icon={<CheckCircle2 className="h-4 w-4" />}
                        label="Répondues"
                        badge={counters.publicRepondu}
                        mutedBadge
                        onClick={() => {
                          setActiveSection('public_repondu');
                          setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'public_important'}
                        icon={<Star className="h-4 w-4" />}
                        label="Prioritaires"
                        badge={counters.publicImportant}
                        mutedBadge
                        onClick={() => {
                          setActiveSection('public_important');
                          setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'public_archive'}
                        icon={<ArchiveRestore className="h-4 w-4" />}
                        label="Archivées"
                        badge={counters.publicArchive}
                        mutedBadge
                        onClick={() => {
                          setActiveSection('public_archive');
                          setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                    </div>
                  </div>

                  {/* SECTION 2: EXTERNE PREPAREE - BOÎTE INDIVIDUELLE */}
                  <div className="border-t border-[#0E3F1E]/10 pt-4">
                    <div className="flex items-center justify-between px-2.5 pb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0E3F1E] uppercase">
                        <MailOpen className="h-3.5 w-3.5 text-[#59A92C]" aria-hidden="true" />
                        Boîte individuelle
                      </span>
                      <span className="rounded border border-[#0E3F1E]/25 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#0E3F1E]">
                        {backendHealth?.connected ? 'EXTERNE' : 'PRÉPARÉE'}
                      </span>
                    </div>
                    <p className="mb-2 truncate px-2.5 text-[11px] font-medium text-[#3D594B]">
                      {session.email}
                    </p>

                    <div className="space-y-1">
                      <SidebarButton
                        active={activeSection === 'personal_inbox'}
                        icon={<Inbox className="h-4 w-4" />}
                        label="Boîte de réception"
                        badge={counters.personalInboxUnread}
                        onClick={() => {
                          setActiveSection('personal_inbox');
                          setSelectedInquiryId(null);
                          if (selectedPublicMail) setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'personal_important'}
                        icon={<Star className="h-4 w-4" />}
                        label="Messages importants"
                        badge={counters.personalImportant}
                        mutedBadge
                        onClick={() => {
                          setActiveSection('personal_important');
                          setSelectedInquiryId(null);
                          if (selectedPublicMail) setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'personal_sent'}
                        icon={<Send className="h-4 w-4" />}
                        label="Messages envoyés"
                        onClick={() => {
                          setActiveSection('personal_sent');
                          setSelectedInquiryId(null);
                          if (selectedPublicMail) setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'personal_drafts'}
                        icon={<FilePenLine className="h-4 w-4" />}
                        label="Brouillons"
                        badge={counters.personalDrafts}
                        mutedBadge
                        onClick={() => {
                          setActiveSection('personal_drafts');
                          setSelectedInquiryId(null);
                          if (selectedPublicMail) setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                      <SidebarButton
                        active={activeSection === 'personal_trash'}
                        icon={<Trash2 className="h-4 w-4" />}
                        label="Corbeille"
                        onClick={() => {
                          setActiveSection('personal_trash');
                          setSelectedInquiryId(null);
                          if (selectedPublicMail) setSelectedMailId(null);
                          setMobileNavOpen(false);
                        }}
                      />
                    </div>
                  </div>

                  {/* SECTION 3: INTERNE - COMMUNICATIONS D'ÉQUIPE */}
                  <div className="border-t border-[#0E3F1E]/10 pt-4">
                    <div className="flex items-center justify-between px-2.5 pb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0E3F1E] uppercase">
                        <Users className="h-3.5 w-3.5 text-[#3A7D23]" aria-hidden="true" />
                        Équipe GREEN HAND
                      </span>
                      <span className="rounded bg-[#CBE86B] px-1.5 py-0.5 text-[10px] font-bold text-[#0E3F1E]">
                        INTERNE
                      </span>
                    </div>
                    <p className="mb-2 px-2.5 text-[11px] text-[#3D594B]">
                      Échanges privés entre les 4 postes
                    </p>

                    <div className="space-y-1">
                      {INTERNAL_STAFF.filter((member) => member.email !== session.email).map(
                        (member) => {
                          const meta = buildPrivateConversationMeta(session.email, member.email);
                          const conv = conversations.find(
                            (c) => c.conversationId === meta.conversationId,
                          );
                          const myIdx = meta.participantEmails[0] === session.email ? 0 : 1;
                          const unread = conv
                            ? myIdx === 0
                              ? conv.unreadCount0
                              : conv.unreadCount1
                            : 0;
                          const isSelected =
                            isInternalSection && selectedPeerSlug === member.slug;

                          return (
                            <button
                              key={member.slug}
                              type="button"
                              onClick={() => {
                                setActiveSection('internal_chat');
                                setSelectedPeerSlug(member.slug);
                                setSelectedInquiryId(null);
                                setSelectedMailId(null);
                                setMobileNavOpen(false);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                                isSelected
                                  ? 'bg-[#0E3F1E] font-semibold text-white'
                                  : 'text-[#1E3B2B] hover:bg-[#DCE8D3]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                                    isSelected
                                      ? 'bg-[#59A92C] text-white'
                                      : 'bg-[#0E3F1E]/10 text-[#0E3F1E]'
                                  }`}
                                >
                                  {member.initials}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-semibold">
                                    {getStaffConversationName(member)}
                                  </span>
                                  <span
                                    className={`block truncate text-[10px] ${
                                      isSelected ? 'text-white/75' : 'text-[#4B6659]'
                                    }`}
                                  >
                                    {member.department}
                                  </span>
                                </span>
                              </span>
                              {unread > 0 && (
                                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#59A92C] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                  {unread}
                                </span>
                              )}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                </nav>
              </aside>

              {/* MAIN CONTENT AREA */}
              <div className="flex min-w-0 flex-1 flex-col bg-[#F4F7EF]">
                {/* Notice Toast */}
                {actionNotice && (
                  <div
                    role="status"
                    className={`mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium sm:mx-6 ${
                      actionNotice.type === 'success'
                        ? 'border-[#59A92C]/40 bg-[#E6F2DD] text-[#0E3F1E]'
                        : 'border-red-200 bg-red-50 text-red-800'
                    }`}
                  >
                    <span>{actionNotice.text}</span>
                    <button
                      type="button"
                      onClick={() => setActionNotice(null)}
                      aria-label="Fermer la notification"
                      className="shrink-0 opacity-70 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {/* SECTION A: PUBLIC INBOX (contact@greenhandcoopca.com) */}
                {isPublicSection && (
                  <div className="flex min-h-0 flex-1 flex-col">
                    {/* Search & Category Filter bar */}
                    <div className="flex flex-col gap-2 border-b border-[#0E3F1E]/10 bg-white/85 px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:py-3">
                      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1">
                        <div className="relative min-w-0 flex-1 sm:max-w-sm">
                          <Search
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6659]"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher un client, objet, e-mail..."
                            className="min-h-10 w-full rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] py-2 pr-3 pl-9 text-xs text-[#0E3F1E] placeholder:text-[#4B6659] focus:border-[#59A92C] focus:bg-white focus:outline-none sm:min-h-9 sm:py-1.5"
                          />
                        </div>

                        {onRefreshMail && (
                          <button
                            type="button"
                            onClick={() => void onRefreshMail()}
                            disabled={refreshingMail}
                            title="Synchroniser les e-mails externes"
                            aria-label="Synchroniser les e-mails externes"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0E3F1E]/15 bg-white text-xs font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8] disabled:opacity-60 sm:hidden"
                          >
                            <RefreshCw
                              className={`h-4 w-4 text-[#59A92C] ${
                                refreshingMail ? 'animate-spin' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        )}

                        <select
                          aria-label="Filtrer par catégorie"
                          value={categoryFilter}
                          onChange={(e) =>
                            setCategoryFilter(e.target.value as 'all' | InquiryCategory)
                          }
                          className="hidden min-h-9 shrink-0 rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] px-2.5 py-1.5 text-xs font-medium text-[#0E3F1E] focus:border-[#59A92C] focus:outline-none sm:block"
                        >
                          <option value="all">Tous profils</option>
                          <option value="client">Client</option>
                          <option value="prospect">Prospect</option>
                          <option value="fournisseur">Fournisseur</option>
                          <option value="partenaire">Partenaire</option>
                          <option value="commande">Commande / Devis</option>
                          <option value="autre">Autre</option>
                        </select>
                      </div>

                      <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto sm:justify-end">
                        <select
                          aria-label="Filtrer par catégorie"
                          value={categoryFilter}
                          onChange={(e) =>
                            setCategoryFilter(e.target.value as 'all' | InquiryCategory)
                          }
                          className="min-h-9 shrink-0 rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] px-2.5 py-1.5 text-xs font-medium text-[#0E3F1E] focus:border-[#59A92C] focus:outline-none sm:hidden"
                        >
                          <option value="all">Tous profils</option>
                          <option value="client">Client</option>
                          <option value="prospect">Prospect</option>
                          <option value="fournisseur">Fournisseur</option>
                          <option value="partenaire">Partenaire</option>
                          <option value="commande">Commande / Devis</option>
                          <option value="autre">Autre</option>
                        </select>

                        {onRefreshMail && (
                          <button
                            type="button"
                            onClick={() => void onRefreshMail()}
                            disabled={refreshingMail}
                            title="Synchroniser les e-mails externes"
                            className="hidden h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8] disabled:opacity-60 sm:inline-flex"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 text-[#59A92C] ${
                                refreshingMail ? 'animate-spin' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span>Actualiser</span>
                          </button>
                        )}
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-[#3D594B] sm:rounded-lg sm:bg-[#0E3F1E]/10 sm:px-2.5 sm:py-1 sm:font-semibold sm:text-[#0E3F1E]">
                          <Globe className="h-3.5 w-3.5 shrink-0 text-[#59A92C]" aria-hidden="true" />
                          <span className="truncate">EXTERNE · {OFFICIAL_COMPANY_MAILBOX}</span>
                        </span>
                      </div>
                    </div>

                    {/* Split List & Detail */}
                    <div className="flex min-h-0 flex-1 overflow-hidden">
                      {/* List Column */}
                      <div
                        className={`${
                          selectedInquiry || selectedPublicMail ? 'hidden md:flex' : 'flex'
                        } w-full flex-col overflow-y-auto border-r border-[#0E3F1E]/10 bg-white md:w-88 lg:w-96`}
                      >
                        {publicListEntries.length === 0 ? (
                          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                            <Inbox
                              className="h-10 w-10 text-[#59A92C]/50"
                              aria-hidden="true"
                            />
                            <p className="mt-3 font-display text-sm font-bold text-[#0E3F1E]">
                              Aucune demande dans cette vue
                            </p>
                            <p className="mt-1 text-xs text-[#4B6659]">
                              Les messages envoyés vers {OFFICIAL_COMPANY_MAILBOX} (formulaire du
                              site et e-mails externes reçus) apparaissent ici.
                            </p>
                          </div>
                        ) : (
                          <ul className="divide-y divide-[#0E3F1E]/10">
                            {publicListEntries.map((entry) => {
                              if (entry.kind === 'mail') {
                                const msg = entry.mail;
                                const isSelected = msg.id === selectedMailId;
                                return (
                                  <li key={`ext-${msg.id}`}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedInquiryId(null);
                                        setSelectedMailId(msg.id);
                                        if (!msg.isRead) {
                                          void handleUpdatePersonalMail(msg, { isRead: true });
                                        }
                                      }}
                                      className={`flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors ${
                                        isSelected
                                          ? 'bg-[#E5F1DC]'
                                          : msg.isRead
                                            ? 'bg-white hover:bg-[#F4F7EF]'
                                            : 'bg-[#F3FAEE] hover:bg-[#EBF6E3]'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span
                                          className={`truncate text-sm ${
                                            msg.isRead
                                              ? 'font-medium text-[#2C473A]'
                                              : 'font-bold text-[#0E3F1E]'
                                          }`}
                                        >
                                          {msg.fromName || msg.fromEmail}
                                        </span>
                                        <span className="shrink-0 text-[11px] text-[#4B6659]">
                                          {formatMailDateTime(msg.receivedAt ?? msg.updatedAt)}
                                        </span>
                                      </div>

                                      <div className="flex items-center justify-between gap-2">
                                        <span className="truncate text-xs font-semibold text-[#0E3F1E]">
                                          {msg.subject || '(Sans objet)'}
                                        </span>
                                        {msg.isImportant && (
                                          <Star
                                            className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </div>

                                      <p className="line-clamp-2 text-xs text-[#4B6659]">
                                        {msg.snippet || msg.textBody}
                                      </p>

                                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                        <span className="rounded border border-[#59A92C]/35 bg-[#59A92C]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#0E3F1E]">
                                          E-mail externe
                                        </span>
                                        {msg.attachmentCount > 0 && (
                                          <span className="inline-flex items-center gap-1 rounded bg-[#0E3F1E]/8 px-1.5 py-0.5 text-[10px] font-medium text-[#0E3F1E]">
                                            <Paperclip className="h-2.5 w-2.5" aria-hidden="true" />
                                            {msg.attachmentCount}
                                          </span>
                                        )}
                                      </div>
                                    </button>
                                  </li>
                                );
                              }

                              const inq = entry.inquiry;
                              const isSelected = inq.id === selectedInquiryId;
                              return (
                                <li key={`inq-${inq.id}`}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedMailId(null);
                                      setSelectedInquiryId(inq.id);
                                    }}
                                    className={`flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors ${
                                      isSelected
                                        ? 'bg-[#E5F1DC]'
                                        : inq.isRead
                                          ? 'bg-white hover:bg-[#F4F7EF]'
                                          : 'bg-[#F3FAEE] hover:bg-[#EBF6E3]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`truncate text-sm ${
                                          inq.isRead
                                            ? 'font-medium text-[#2C473A]'
                                            : 'font-bold text-[#0E3F1E]'
                                        }`}
                                      >
                                        {inq.fullName}
                                      </span>
                                      <span className="shrink-0 text-[11px] text-[#4B6659]">
                                        {formatMailDateTime(inq.createdAt)}
                                      </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2">
                                      <span className="truncate text-xs font-semibold text-[#0E3F1E]">
                                        {inq.topic}
                                      </span>
                                      {inq.isImportant && (
                                        <Star
                                          className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500"
                                          aria-hidden="true"
                                        />
                                      )}
                                    </div>

                                    <p className="line-clamp-2 text-xs text-[#4B6659]">
                                      {inq.message}
                                    </p>

                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                          STATUS_STYLES[inq.triageStatus]
                                        }`}
                                      >
                                        {STATUS_LABELS[inq.triageStatus]}
                                      </span>
                                      <span className="rounded bg-[#0E3F1E]/8 px-1.5 py-0.5 text-[10px] font-medium text-[#0E3F1E]">
                                        {CATEGORY_LABELS[inq.category]}
                                      </span>
                                      {inq.assignedToRole && (
                                        <span className="inline-flex items-center gap-1 rounded bg-[#59A92C]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#0E3F1E]">
                                          <UserCheck className="h-2.5 w-2.5" aria-hidden="true" />
                                          {inq.assignedToRole}
                                        </span>
                                      )}
                                    </div>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      {/* Detail Column */}
                      <div
                        className={`${
                          selectedInquiry || selectedPublicMail ? 'flex' : 'hidden md:flex'
                        } min-w-0 flex-1 flex-col overflow-y-auto bg-[#F8FBF5] p-4 sm:p-6`}
                      >
                        {!selectedInquiry && !selectedPublicMail ? (
                          <div className="flex flex-1 flex-col items-center justify-center text-center">
                            <MailOpen
                              className="h-12 w-12 text-[#59A92C]/45"
                              aria-hidden="true"
                            />
                            <p className="mt-3 font-display text-base font-bold text-[#0E3F1E]">
                              Sélectionnez une demande ou un e-mail externe
                            </p>
                            <p className="mt-1 max-w-sm text-xs text-[#4B6659]">
                              Consultez les messages reçus sur {OFFICIAL_COMPANY_MAILBOX}, classez-les
                              par type de contact, attribuez-les à un membre de l’équipe et préparez
                              ou enregistrez votre réponse.
                            </p>
                          </div>
                        ) : selectedPublicMail ? (
                          <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E3F1E]/10 pb-3">
                              <button
                                type="button"
                                onClick={() => setSelectedMailId(null)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] md:hidden"
                              >
                                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                Retour
                              </button>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleUpdatePersonalMail(selectedPublicMail, {
                                      isImportant: !selectedPublicMail.isImportant,
                                    })
                                  }
                                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    selectedPublicMail.isImportant
                                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                                      : 'border-[#0E3F1E]/15 bg-white text-[#2C473A] hover:bg-[#EEF4E8]'
                                  }`}
                                >
                                  <Star
                                    className={`h-3.5 w-3.5 ${
                                      selectedPublicMail.isImportant
                                        ? 'fill-amber-400 text-amber-500'
                                        : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {selectedPublicMail.isImportant
                                      ? 'Prioritaire'
                                      : 'Marquer prioritaire'}
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleUpdatePersonalMail(selectedPublicMail, {
                                      isRead: !selectedPublicMail.isRead,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#2C473A] hover:bg-[#EEF4E8]"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {selectedPublicMail.isRead
                                      ? 'Marquer non lu'
                                      : 'Marquer comme lu'}
                                  </span>
                                </button>

                                {selectedPublicMail.folder !== 'trash' ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleUpdatePersonalMail(selectedPublicMail, {
                                        folder: 'trash',
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#2C473A] hover:bg-[#EEF4E8]"
                                  >
                                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Archiver</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => void handleDeletePersonalMail(selectedPublicMail)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Supprimer</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="rounded-2xl border border-[#0E3F1E]/12 bg-white p-5 shadow-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded bg-[#0E3F1E] px-2 py-0.5 text-[10px] font-bold text-[#CBE86B]">
                                  EXTERNE · {OFFICIAL_COMPANY_MAILBOX}
                                </span>
                                <span className="rounded bg-[#EEF4E8] px-2 py-0.5 text-[10px] font-semibold text-[#0E3F1E]">
                                  E-mail externe reçu
                                </span>
                                <span className="ml-auto text-xs text-[#4B6659]">
                                  {formatMailDateTime(
                                    selectedPublicMail.receivedAt ?? selectedPublicMail.updatedAt,
                                  )}
                                </span>
                              </div>

                              <h3 className="mt-3 font-display text-lg font-bold text-[#0E3F1E]">
                                {selectedPublicMail.subject || '(Sans objet)'}
                              </h3>

                              <div className="mt-3 space-y-1 text-xs text-[#2C473A]">
                                <p>
                                  De :{' '}
                                  <strong className="text-[#0E3F1E]">
                                    {selectedPublicMail.fromName || selectedPublicMail.fromEmail}
                                  </strong>{' '}
                                  ({selectedPublicMail.fromEmail})
                                </p>
                                <p>
                                  À :{' '}
                                  <strong className="text-[#0E3F1E]">
                                    {selectedPublicMail.toEmails.join(', ') ||
                                      OFFICIAL_COMPANY_MAILBOX}
                                  </strong>
                                </p>
                                {selectedPublicMail.ccEmails.length > 0 && (
                                  <p>
                                    Cc :{' '}
                                    <strong className="text-[#0E3F1E]">
                                      {selectedPublicMail.ccEmails.join(', ')}
                                    </strong>
                                  </p>
                                )}
                              </div>

                              <div className="mt-4 rounded-xl bg-[#F4F7EF] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#11241C]">
                                {selectedPublicMail.textBody || '(Message vide)'}
                              </div>

                              {selectedPublicMail.attachmentCount > 0 && (
                                <div className="mt-4 border-t border-[#0E3F1E]/10 pt-3">
                                  <p className="text-xs font-semibold text-[#0E3F1E]">
                                    Pièces jointes ({selectedPublicMail.attachmentCount})
                                  </p>
                                  {attachmentsLoading ? (
                                    <p className="mt-2 text-xs text-[#4B6659]">
                                      Chargement des pièces jointes...
                                    </p>
                                  ) : (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                      {mailAttachments.map((att) => (
                                        <button
                                          key={att.id}
                                          type="button"
                                          disabled={downloadingAttachmentId === att.id}
                                          onClick={() => handleDownloadMailAttachment(att)}
                                          className="inline-flex items-center gap-2 rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] px-3 py-1.5 text-xs font-medium text-[#0E3F1E] hover:bg-[#E5F1DC]"
                                        >
                                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>
                                            {att.fileName} ({formatAttachmentSize(att.size)})
                                          </span>
                                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {selectedPublicMail.fromEmail && (
                              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0E3F1E]/12 bg-white p-4 shadow-xs">
                                <a
                                  href={`mailto:${encodeURIComponent(
                                    selectedPublicMail.fromEmail,
                                  )}?subject=${encodeURIComponent(
                                    selectedPublicMail.subject.startsWith('Re:')
                                      ? selectedPublicMail.subject
                                      : `Re: ${selectedPublicMail.subject}`,
                                  )}`}
                                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#0E3F1E]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8]"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Répondre via votre messagerie (mailto)</span>
                                </a>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingDraftId(null);
                                    setComposeMailbox(OFFICIAL_COMPANY_MAILBOX);
                                    setComposeToInput(selectedPublicMail.fromEmail);
                                    setComposeCcInput('');
                                    setShowCcField(false);
                                    setComposeSubject(
                                      selectedPublicMail.subject.startsWith('Re:')
                                        ? selectedPublicMail.subject
                                        : `Re: ${selectedPublicMail.subject}`,
                                    );
                                    setComposeBody('');
                                    setComposeInReplyTo(selectedPublicMail.externalMessageId);
                                    setComposeAttachments([]);
                                    setComposeError('');
                                    setIsComposeOpen(true);
                                  }}
                                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-[#65BC34] hover:to-[#134F27]"
                                >
                                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {backendHealth?.connected
                                      ? 'Répondre depuis le site'
                                      : 'Préparer une réponse'}
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        ) : selectedInquiry ? (
                          <div className="space-y-5">
                            {/* Toolbar */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E3F1E]/10 pb-3">
                              <button
                                type="button"
                                onClick={() => setSelectedInquiryId(null)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] md:hidden"
                              >
                                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                Retour
                              </button>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateInquiry(selectedInquiry, {
                                      isImportant: !selectedInquiry.isImportant,
                                    })
                                  }
                                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    selectedInquiry.isImportant
                                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                                      : 'border-[#0E3F1E]/15 bg-white text-[#2C473A] hover:bg-[#EEF4E8]'
                                  }`}
                                >
                                  <Star
                                    className={`h-3.5 w-3.5 ${
                                      selectedInquiry.isImportant ? 'fill-amber-400 text-amber-500' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {selectedInquiry.isImportant ? 'Prioritaire' : 'Marquer prioritaire'}
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateInquiry(selectedInquiry, {
                                      isRead: !selectedInquiry.isRead,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#2C473A] hover:bg-[#EEF4E8]"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {selectedInquiry.isRead
                                      ? 'Marquer non lu'
                                      : 'Marquer comme lu'}
                                  </span>
                                </button>

                                {selectedInquiry.triageStatus !== 'archive' ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateInquiry(
                                        selectedInquiry,
                                        { triageStatus: 'archive' },
                                        'Demande archivée.',
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#2C473A] hover:bg-[#EEF4E8]"
                                  >
                                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Archiver</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteArchivedInquiry(selectedInquiry)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Supprimer</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Header & Message Body */}
                            <div className="rounded-2xl border border-[#0E3F1E]/12 bg-white p-5 shadow-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded bg-[#0E3F1E] px-2 py-0.5 text-[10px] font-bold text-[#CBE86B]">
                                  EXTERNE · {OFFICIAL_COMPANY_MAILBOX}
                                </span>
                                <span className="rounded bg-[#EEF4E8] px-2 py-0.5 text-[10px] font-semibold text-[#0E3F1E]">
                                  {selectedInquiry.channel === 'external_mail'
                                    ? 'E-mail externe'
                                    : 'Formulaire public du site'}
                                </span>
                                <span className="ml-auto text-xs text-[#4B6659]">
                                  {formatMailDateTime(selectedInquiry.createdAt)}
                                </span>
                              </div>

                              <h3 className="mt-3 font-display text-lg font-bold text-[#0E3F1E]">
                                {selectedInquiry.topic}
                              </h3>

                              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#2C473A]">
                                <span>
                                  Expéditeur :{' '}
                                  <strong className="text-[#0E3F1E]">
                                    {selectedInquiry.fullName}
                                  </strong>{' '}
                                  ({selectedInquiry.senderEmail})
                                </span>
                                {selectedInquiry.organization && (
                                  <span>
                                    Organisation :{' '}
                                    <strong className="text-[#0E3F1E]">
                                      {selectedInquiry.organization}
                                    </strong>
                                  </span>
                                )}
                              </div>

                              <div className="mt-4 rounded-xl bg-[#F4F7EF] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#11241C]">
                                {selectedInquiry.message}
                              </div>

                              {/* Triage Controls: Classer & Attribuer */}
                              <div className="mt-5 grid gap-3 border-t border-[#0E3F1E]/10 pt-4 sm:grid-cols-3">
                                <div>
                                  <label
                                    htmlFor="triage-category"
                                    className="block text-[11px] font-semibold tracking-wide text-[#4B6659] uppercase"
                                  >
                                    Classer (Catégorie)
                                  </label>
                                  <select
                                    id="triage-category"
                                    value={selectedInquiry.category}
                                    disabled={savingInquiryAction}
                                    onChange={(e) =>
                                      handleUpdateInquiry(
                                        selectedInquiry,
                                        { category: e.target.value as InquiryCategory },
                                        'Catégorie mise à jour.',
                                      )
                                    }
                                    className="mt-1 block min-h-9 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-1.5 text-xs font-semibold text-[#0E3F1E]"
                                  >
                                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                                      <option key={k} value={k}>
                                        {label}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label
                                    htmlFor="triage-status"
                                    className="block text-[11px] font-semibold tracking-wide text-[#4B6659] uppercase"
                                  >
                                    Statut de suivi
                                  </label>
                                  <select
                                    id="triage-status"
                                    value={selectedInquiry.triageStatus}
                                    disabled={savingInquiryAction}
                                    onChange={(e) =>
                                      handleUpdateInquiry(
                                        selectedInquiry,
                                        { triageStatus: e.target.value as InquiryStatus },
                                        'Statut mis à jour.',
                                      )
                                    }
                                    className="mt-1 block min-h-9 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-1.5 text-xs font-semibold text-[#0E3F1E]"
                                  >
                                    {Object.entries(STATUS_LABELS).map(([k, label]) => (
                                      <option key={k} value={k}>
                                        {label}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label
                                    htmlFor="triage-assign"
                                    className="block text-[11px] font-semibold tracking-wide text-[#4B6659] uppercase"
                                  >
                                    Attribuer à un poste
                                  </label>
                                  <select
                                    id="triage-assign"
                                    value={selectedInquiry.assignedToEmail}
                                    disabled={savingInquiryAction}
                                    onChange={(e) => {
                                      const email = e.target.value;
                                      const role = getStaffRoleDisplay(getStaffByEmail(email));
                                      void handleUpdateInquiry(
                                        selectedInquiry,
                                        {
                                          assignedToEmail: email,
                                          triageStatus:
                                            email && selectedInquiry.triageStatus === 'nouveau'
                                              ? 'en_cours'
                                              : undefined,
                                        },
                                        email
                                          ? `Demande attribuée à ${role}.`
                                          : 'Attribution retirée.',
                                      );
                                    }}
                                    className="mt-1 block min-h-9 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-1.5 text-xs font-semibold text-[#0E3F1E]"
                                  >
                                    <option value="">Non attribuée</option>
                                    {INTERNAL_STAFF.map((member) => (
                                      <option key={member.slug} value={member.email}>
                                        {getStaffRoleDisplay(member)} ({member.department})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>

                            {/* Reply & Follow-up Box */}
                            <form
                              onSubmit={handleSaveInquiryReply}
                              className="rounded-2xl border border-[#0E3F1E]/12 bg-white p-5 shadow-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="font-display text-sm font-bold text-[#0E3F1E]">
                                  Répondre à {selectedInquiry.fullName} ({selectedInquiry.senderEmail})
                                </h4>
                                {selectedInquiry.repliedByEmail && (
                                  <span className="text-[11px] text-[#3A7D23]">
                                    Dernière réponse par{' '}
                                    {getStaffByEmail(selectedInquiry.repliedByEmail)?.roleLabel ??
                                      selectedInquiry.repliedByEmail}
                                  </span>
                                )}
                              </div>

                              <textarea
                                rows={4}
                                value={inquiryReplyText}
                                onChange={(e) => setInquiryReplyText(e.target.value)}
                                placeholder="Rédigez votre réponse ou note de suivi client..."
                                className="mt-3 block w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] p-3 text-sm text-[#0E3F1E] placeholder:text-[#4B6659] focus:border-[#59A92C] focus:bg-white focus:outline-none"
                              />

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                <a
                                  href={`mailto:${selectedInquiry.senderEmail}?subject=${encodeURIComponent(
                                    `Re: ${selectedInquiry.topic} — GREEN HAND COOP CA`,
                                  )}&body=${encodeURIComponent(inquiryReplyText)}`}
                                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#0E3F1E]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8]"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Ouvrir dans votre messagerie (mailto)</span>
                                </a>

                                <button
                                  type="submit"
                                  disabled={savingInquiryAction}
                                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-[#65BC34] hover:to-[#134F27] disabled:opacity-60"
                                >
                                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {backendHealth?.connected
                                      ? 'Envoyer la réponse par e-mail'
                                      : 'Enregistrer la réponse & marquer répondu'}
                                  </span>
                                </button>
                              </div>
                            </form>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION B: PERSONAL PREPARED MAILBOX ({role}@greenhandcoopca.com) */}
                {isPersonalSection && (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="flex flex-col gap-2 border-b border-[#0E3F1E]/10 bg-white/85 px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:py-3">
                      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1">
                        <div className="relative min-w-0 flex-1 sm:max-w-sm">
                          <Search
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6659]"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher dans ma boîte personnelle..."
                            className="min-h-10 w-full rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] py-2 pr-3 pl-9 text-xs text-[#0E3F1E] placeholder:text-[#4B6659] focus:border-[#59A92C] focus:bg-white focus:outline-none sm:min-h-9 sm:py-1.5"
                          />
                        </div>

                        {onRefreshMail && (
                          <button
                            type="button"
                            onClick={() => void onRefreshMail()}
                            disabled={refreshingMail}
                            title="Synchroniser les e-mails"
                            aria-label="Synchroniser les e-mails"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0E3F1E]/15 bg-white text-[#0E3F1E] hover:bg-[#EEF4E8] disabled:opacity-60 sm:hidden"
                          >
                            <RefreshCw
                              className={`h-4 w-4 text-[#59A92C] ${
                                refreshingMail ? 'animate-spin' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>

                      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
                        {onRefreshMail && (
                          <button
                            type="button"
                            onClick={() => void onRefreshMail()}
                            disabled={refreshingMail}
                            title="Synchroniser les e-mails"
                            className="hidden h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8] disabled:opacity-60 sm:inline-flex"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 text-[#59A92C] ${
                                refreshingMail ? 'animate-spin' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span>Actualiser</span>
                          </button>
                        )}
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-[#3D594B] sm:rounded-lg sm:border sm:border-[#0E3F1E]/15 sm:bg-white sm:px-2.5 sm:py-1 sm:font-semibold sm:text-[#0E3F1E]">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-[#59A92C]" aria-hidden="true" />
                          <span className="truncate">{session.email}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex min-h-0 flex-1 overflow-hidden">
                      {/* List */}
                      <div
                        className={`${
                          selectedPersonalMail ? 'hidden md:flex' : 'flex'
                        } w-full flex-col overflow-y-auto border-r border-[#0E3F1E]/10 bg-white md:w-88 lg:w-96`}
                      >
                        {filteredPersonalMail.length === 0 ? (
                          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                            <Mail
                              className="h-10 w-10 text-[#59A92C]/45"
                              aria-hidden="true"
                            />
                            <p className="mt-3 font-display text-sm font-bold text-[#0E3F1E]">
                              Aucun e-mail dans ce dossier
                            </p>
                            <p className="mt-1 max-w-xs text-xs text-[#4B6659]">
                              {backendHealth?.connected
                                ? 'Votre boîte est prête à recevoir et envoyer des e-mails.'
                                : 'Cette adresse personnelle est structurée et isolée. Vous pouvez préparer des brouillons en attendant la connexion du serveur mail externe.'}
                            </p>
                          </div>
                        ) : (
                          <ul className="divide-y divide-[#0E3F1E]/10">
                            {filteredPersonalMail.map((msg) => (
                              <li key={msg.id}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedMailId(msg.id);
                                    if (!msg.isRead) {
                                      void handleUpdatePersonalMail(msg, { isRead: true });
                                    }
                                  }}
                                  className={`flex w-full flex-col gap-1 px-4 py-3.5 text-left transition-colors ${
                                    msg.id === selectedMailId
                                      ? 'bg-[#E5F1DC]'
                                      : msg.isRead
                                        ? 'bg-white hover:bg-[#F4F7EF]'
                                        : 'bg-[#F3FAEE] hover:bg-[#EBF6E3]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="truncate text-xs font-bold text-[#0E3F1E]">
                                      {msg.folder === 'sent' || msg.folder === 'drafts'
                                        ? msg.toEmails.join(', ') || '(Sans destinataire)'
                                        : msg.fromName || msg.fromEmail}
                                    </span>
                                    <span className="shrink-0 text-[11px] text-[#4B6659]">
                                      {formatMailDateTime(msg.receivedAt ?? msg.updatedAt)}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="truncate text-xs font-semibold text-[#11241C]">
                                      {msg.subject || '(Sans objet)'}
                                    </span>
                                    {msg.folder === 'drafts' && (
                                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                        Brouillon
                                      </span>
                                    )}
                                  </div>
                                  <p className="line-clamp-2 text-xs text-[#4B6659]">
                                    {msg.snippet || msg.textBody}
                                  </p>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Mail Reader */}
                      <div
                        className={`${
                          selectedPersonalMail ? 'flex' : 'hidden md:flex'
                        } min-w-0 flex-1 flex-col overflow-y-auto bg-[#F8FBF5] p-4 sm:p-6`}
                      >
                        {!selectedPersonalMail ? (
                          <div className="flex flex-1 flex-col items-center justify-center text-center">
                            <Inbox className="h-12 w-12 text-[#59A92C]/40" aria-hidden="true" />
                            <p className="mt-3 font-display text-base font-bold text-[#0E3F1E]">
                              Boîte personnelle · {session.roleLabel}
                            </p>
                            <p className="mt-1 max-w-sm text-xs text-[#4B6659]">
                              Seul le compte {session.email} accède à cette boîte privée.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E3F1E]/10 pb-3">
                              <button
                                type="button"
                                onClick={() => setSelectedMailId(null)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] md:hidden"
                              >
                                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                Retour
                              </button>

                              <div className="flex flex-wrap items-center gap-2">
                                {selectedPersonalMail.folder === 'drafts' && (
                                  <button
                                    type="button"
                                    onClick={() => openDraftForEditing(selectedPersonalMail)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E3F1E] px-3 py-1.5 text-xs font-semibold text-white"
                                  >
                                    <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Modifier ce brouillon</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdatePersonalMail(selectedPersonalMail, {
                                      isImportant: !selectedPersonalMail.isImportant,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#2C473A] hover:bg-[#EEF4E8]"
                                >
                                  <Star
                                    className={`h-3.5 w-3.5 ${
                                      selectedPersonalMail.isImportant
                                        ? 'fill-amber-400 text-amber-500'
                                        : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>Important</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeletePersonalMail(selectedPersonalMail)}
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {selectedPersonalMail.folder === 'trash' ||
                                    selectedPersonalMail.folder === 'drafts'
                                      ? 'Supprimer'
                                      : 'Corbeille'}
                                  </span>
                                </button>
                              </div>
                            </div>

                            <div className="rounded-2xl border border-[#0E3F1E]/12 bg-white p-5 shadow-xs">
                              <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                                {selectedPersonalMail.subject || '(Sans objet)'}
                              </h3>
                              <div className="mt-2 space-y-1 text-xs text-[#3D594B]">
                                <p>
                                  De : <strong>{selectedPersonalMail.fromName}</strong> (
                                  {selectedPersonalMail.fromEmail})
                                </p>
                                <p>
                                  À :{' '}
                                  <strong>
                                    {selectedPersonalMail.toEmails.join(', ') || '(Non précisé)'}
                                  </strong>
                                </p>
                                <p>
                                  Date :{' '}
                                  {formatMailDateTime(
                                    selectedPersonalMail.receivedAt ??
                                      selectedPersonalMail.updatedAt,
                                  )}
                                </p>
                              </div>

                              <div className="mt-4 rounded-xl bg-[#F4F7EF] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#11241C]">
                                {selectedPersonalMail.textBody || '(Message vide)'}
                              </div>

                              {selectedPersonalMail.attachmentCount > 0 && (
                                <div className="mt-4 border-t border-[#0E3F1E]/10 pt-3">
                                  <p className="text-xs font-semibold text-[#0E3F1E]">
                                    Pièces jointes ({selectedPersonalMail.attachmentCount})
                                  </p>
                                  {attachmentsLoading ? (
                                    <p className="mt-2 text-xs text-[#4B6659]">
                                      Chargement des pièces jointes...
                                    </p>
                                  ) : (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                      {mailAttachments.map((att) => (
                                        <button
                                          key={att.id}
                                          type="button"
                                          disabled={downloadingAttachmentId === att.id}
                                          onClick={() => handleDownloadMailAttachment(att)}
                                          className="inline-flex items-center gap-2 rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] px-3 py-1.5 text-xs font-medium text-[#0E3F1E] hover:bg-[#E5F1DC]"
                                        >
                                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>
                                            {att.fileName} ({formatAttachmentSize(att.size)})
                                          </span>
                                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION C: INTERNAL TEAM CHAT (INTERNE 1-to-1) */}
                {isInternalSection && activePeer && (
                  <div className="flex min-h-0 flex-1 flex-col bg-[#F8FBF5]">
                    {/* Conversation Header */}
                    <div className="flex items-center justify-between gap-3 border-b border-[#0E3F1E]/10 bg-white px-3 py-2.5 sm:px-6 sm:py-3">
                      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E3F1E] text-xs font-bold text-[#CBE86B]">
                          {activePeer.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate font-display text-sm font-bold text-[#0E3F1E]">
                              {getStaffConversationName(activePeer)}
                            </h3>
                            <span className="shrink-0 rounded bg-[#CBE86B] px-1.5 py-0.5 text-[10px] font-bold text-[#0E3F1E]">
                              INTERNE
                            </span>
                          </div>
                          <p className="truncate text-xs text-[#4B6659]">
                            {activePeer.department} · Discussion privée 1-à-1
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Messages list */}
                    <div
                      ref={chatScrollRef}
                      className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-6"
                    >
                      {internalLoading ? (
                        <p className="text-center text-xs text-[#4B6659]">
                          Chargement des échanges internes...
                        </p>
                      ) : internalMessages.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                          <MessageSquare
                            className="h-10 w-10 text-[#59A92C]/45"
                            aria-hidden="true"
                          />
                          <p className="mt-3 font-display text-sm font-bold text-[#0E3F1E]">
                            Canal interne privé avec {getStaffConversationName(activePeer)}
                          </p>
                          <p className="mt-1 max-w-sm text-xs text-[#4B6659]">
                            Échangez directement au sein de l’équipe GREEN HAND COOP CA en toute
                            confidentialité (séparé des e-mails externes clients).
                          </p>
                        </div>
                      ) : (
                        internalMessages.map((msg) => {
                          const isMine = msg.senderEmail === session.email;
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-lg ${
                                  isMine
                                    ? 'bg-[#0E3F1E] text-white'
                                    : 'border border-[#0E3F1E]/12 bg-white text-[#11241C]'
                                }`}
                              >
                                <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-75">
                                  <span className="font-semibold">
                                    {getStaffConversationName(msg.senderEmail) || msg.senderRole}
                                  </span>
                                  <span>{formatChatTimestamp(msg.createdAt)}</span>
                                </div>

                                {msg.text && (
                                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                )}

                                {msg.attachmentData && msg.attachmentName && (
                                  <div className="mt-2">
                                    {isImageAttachmentType(msg.attachmentType ?? '') ? (
                                      <a
                                        href={msg.attachmentData}
                                        download={msg.attachmentName}
                                        className="block overflow-hidden rounded-xl border border-white/15"
                                      >
                                        <img
                                          src={msg.attachmentData}
                                          alt={msg.attachmentName}
                                          className="max-h-52 w-auto object-contain"
                                        />
                                      </a>
                                    ) : (
                                      <a
                                        href={msg.attachmentData}
                                        download={msg.attachmentName}
                                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium ${
                                          isMine
                                            ? 'border-white/20 bg-white/10 text-white'
                                            : 'border-[#0E3F1E]/15 bg-[#F4F7EF] text-[#0E3F1E]'
                                        }`}
                                      >
                                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>
                                          {msg.attachmentName} (
                                          {formatAttachmentSize(msg.attachmentSize ?? 0)})
                                        </span>
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Internal Chat Input */}
                    <form
                      onSubmit={handleSendInternalMessage}
                      className="border-t border-[#0E3F1E]/10 bg-white px-4 py-3 sm:px-6"
                    >
                      {chatAttachment && (
                        <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-[#59A92C]/30 bg-[#EEF4E8] px-3 py-1.5 text-xs text-[#0E3F1E]">
                          <span className="truncate font-medium">
                            {chatAttachment.attachmentName} (
                            {formatAttachmentSize(chatAttachment.attachmentSize)})
                          </span>
                          <button
                            type="button"
                            onClick={() => setChatAttachment(null)}
                            aria-label="Retirer la pièce jointe"
                            className="text-red-700 hover:text-red-900"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-end gap-2">
                        <input
                          ref={chatFileInputRef}
                          type="file"
                          accept={ACCEPT_ATTACHMENT_INPUT}
                          onChange={handleSelectChatAttachment}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => chatFileInputRef.current?.click()}
                          title="Joindre un fichier (max 300 Ko)"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] text-[#0E3F1E] hover:bg-[#E5F1DC]"
                        >
                          <Paperclip className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <textarea
                          rows={1}
                          value={chatText}
                          onChange={(e) => setChatText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              void handleSendInternalMessage(e as unknown as FormEvent);
                            }
                          }}
                          placeholder={`Message interne à ${getStaffConversationName(activePeer)}...`}
                          className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] px-3.5 py-2 text-sm text-[#0E3F1E] placeholder:text-[#4B6659] focus:border-[#59A92C] focus:bg-white focus:outline-none"
                        />

                        <button
                          type="submit"
                          disabled={sendingChat || (!chatText.trim() && !chatAttachment)}
                          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#59A92C] to-[#0E3F1E] px-4 text-xs font-semibold text-white shadow-sm hover:from-[#65BC34] hover:to-[#134F27] disabled:cursor-not-allowed disabled:opacity-55"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span className="hidden sm:inline">Envoyer</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </MailErrorBoundary>

        {/* COMPOSE / DRAFT MODAL */}
        {isComposeOpen && session && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6">
            <form
              onSubmit={handleSendExternalMail}
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#0E3F1E]/20 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#0E3F1E] px-5 py-3.5 text-white">
                <h3 className="font-display text-sm font-bold">
                  {editingDraftId ? 'Modifier le brouillon' : 'Préparer un message professionnel'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  aria-label="Fermer l’éditeur"
                  className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-[#3D594B]">
                    Expéditeur
                  </label>
                  <select
                    value={composeMailbox || session.email}
                    disabled={Boolean(editingDraftId)}
                    onChange={(e) => setComposeMailbox(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-xs font-semibold text-[#0E3F1E]"
                  >
                    <option value={session.email}>
                      {session.roleLabel} — {session.email}
                    </option>
                    <option value={OFFICIAL_COMPANY_MAILBOX}>
                      Boîte officielle — {OFFICIAL_COMPANY_MAILBOX}
                    </option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#3D594B]">
                      Destinataires *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCcField((v) => !v)}
                      className="text-xs font-semibold text-[#3A7D23] hover:underline"
                    >
                      {showCcField ? 'Masquer Cc' : '+ Ajouter Cc'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={composeToInput}
                    onChange={(e) => setComposeToInput(e.target.value)}
                    placeholder="client@exemple.com"
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>

                {showCcField && (
                  <div>
                    <label className="block text-xs font-semibold text-[#3D594B]">Copie (Cc)</label>
                    <input
                      type="text"
                      value={composeCcInput}
                      onChange={(e) => setComposeCcInput(e.target.value)}
                      placeholder="adresse1@exemple.com, adresse2@exemple.com"
                      className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-sm text-[#0E3F1E]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#3D594B]">Objet *</label>
                  <input
                    type="text"
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    placeholder="Objet du message"
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3D594B]">Message *</label>
                  <textarea
                    rows={6}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder="Votre message..."
                    className="mt-1 block w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] p-3 text-sm text-[#0E3F1E]"
                  />
                </div>

                <div>
                  <input
                    ref={mailFileInputRef}
                    type="file"
                    multiple
                    accept={ACCEPT_ATTACHMENT_INPUT}
                    onChange={handleSelectComposeAttachment}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => mailFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E5F1DC]"
                  >
                    <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Joindre un document (max 300 Ko)</span>
                  </button>

                  {composeAttachments.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {composeAttachments.map((att, idx) => (
                        <span
                          key={`${att.attachmentName}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-[#EEF4E8] px-2.5 py-1 text-xs text-[#0E3F1E]"
                        >
                          <span>{att.attachmentName}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setComposeAttachments((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Retirer"
                            className="text-red-700"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {!backendHealth?.connected && (
                  <div className="flex flex-col gap-2 rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] px-3 py-2.5 text-xs text-[#3D594B] sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      {backendHealth?.reason ||
                        'Envoi direct en attente : vérifiez VITE_MAIL_API_URL et RESEND_API_KEY sur Cloudflare. En attendant, enregistrez en brouillon ou utilisez « Ouvrir dans mailto ».'}
                    </span>
                    {onRefreshMail && (
                      <button
                        type="button"
                        onClick={() => void onRefreshMail()}
                        disabled={refreshingMail}
                        className="inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#0E3F1E]/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8] disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 text-[#59A92C] ${
                            refreshingMail ? 'animate-spin' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>Revérifier</span>
                      </button>
                    )}
                  </div>
                )}

                {composeError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                  >
                    {composeError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-[#0E3F1E]/10 bg-[#F4F7EF] px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={savingDraft}
                    onClick={handleSaveDraft}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#0E3F1E]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8] sm:flex-none"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{savingDraft ? 'Enregistrement...' : 'Enregistrer le brouillon'}</span>
                  </button>

                  {composeToInput.trim() && (
                    <a
                      href={`mailto:${encodeURIComponent(
                        parseEmailListInput(composeToInput)[0] ?? '',
                      )}?subject=${encodeURIComponent(composeSubject)}&body=${encodeURIComponent(
                        composeBody,
                      )}`}
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8] sm:flex-none"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ouvrir dans mailto</span>
                    </a>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={sendingMail || !backendHealth?.connected}
                  title={
                    backendHealth?.connected
                      ? 'Envoyer par e-mail'
                      : 'Connectez le Worker Cloudflare et RESEND_API_KEY pour activer l’envoi direct'
                  }
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#59A92C] to-[#0E3F1E] px-4 py-2 text-xs font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {sendingMail
                      ? 'Envoi...'
                      : backendHealth?.connected
                        ? 'Envoyer'
                        : 'Envoi externe inactif'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PASSWORD UPDATE MODAL */}
        {showChangePasswordModal && session && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
            <form
              onSubmit={handleChangePasswordSubmit}
              className="w-full max-w-md rounded-3xl border border-[#0E3F1E]/20 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                    {session.passwordChanged
                      ? 'Modifier votre mot de passe'
                      : 'Sécuriser votre première connexion'}
                  </h3>
                  <p className="mt-1 text-xs text-[#3D594B]">
                    Compte : <span className="font-semibold">{session.email}</span>
                  </p>
                </div>
                {session.passwordChanged && (
                  <button
                    type="button"
                    onClick={() => setShowChangePasswordModal(false)}
                    aria-label="Fermer"
                    className="rounded-lg p-1 text-[#4B6659] hover:bg-[#EEF4E8]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-3.5 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-[#0E3F1E]">
                    Mot de passe actuel
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPasswordForChange}
                    onChange={(e) => setCurrentPasswordForChange(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E3F1E]">
                    Nouveau mot de passe (min. 8 caractères)
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E3F1E]">
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-[#F4F7EF] px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>

                {passwordError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                  >
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p
                    role="status"
                    className="rounded-xl border border-[#59A92C]/40 bg-[#E6F2DD] px-3 py-2 text-xs font-medium text-[#0E3F1E]"
                  >
                    {passwordSuccess}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                {session.passwordChanged && (
                  <button
                    type="button"
                    onClick={() => setShowChangePasswordModal(false)}
                    className="inline-flex min-h-10 items-center rounded-xl border border-[#0E3F1E]/20 px-4 py-2 text-xs font-semibold text-[#0E3F1E]"
                  >
                    Annuler
                  </button>
                )}
                <button
                  type="submit"
                  disabled={passwordUpdating}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0E3F1E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#165229] disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {passwordUpdating ? 'Enregistrement...' : 'Enregistrer le mot de passe'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* EXTERNAL MAIL SERVER INFO MODAL */}
        {showMailSetupModal && session && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-3xl border border-[#0E3F1E]/20 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                    Connexion e-mail externe
                  </h3>
                  <p className="mt-1 text-xs text-[#3D594B]">
                    Domaine : <span className="font-semibold">greenhandcoopca.com</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMailSetupModal(false)}
                  aria-label="Fermer"
                  className="rounded-lg p-1 text-[#4B6659] hover:bg-[#EEF4E8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#2C473A]">
                <div className="rounded-2xl border border-[#0E3F1E]/15 bg-[#F4F7EF] p-4">
                  <p className="font-semibold text-[#0E3F1E]">
                    État de la réception externe ({OFFICIAL_COMPANY_MAILBOX}) :
                  </p>
                  <p className="mt-1">
                    {backendHealth?.inboundConnected
                      ? `Réception e-mail Cloudflare + D1 active (${backendHealth.endpointUrl}). Les e-mails envoyés à ${OFFICIAL_COMPANY_MAILBOX} sont synchronisés dans « Boîte publique ».`
                      : backendHealth?.reason ||
                        'Réception externe en attente de liaison avec Cloudflare Worker + Email Routing.'}
                  </p>
                  <p className="mt-2 font-semibold text-[#0E3F1E]">
                    Envoi direct depuis le site :
                  </p>
                  <p className="mt-0.5">
                    {backendHealth?.connected
                      ? 'Actif (clé RESEND_API_KEY détectée).'
                      : 'Non actif tant que RESEND_API_KEY n’est pas ajouté sur Cloudflare. Le bouton « mailto » et les brouillons restent utilisables.'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#0E3F1E]/15 bg-white p-4">
                  <p className="font-semibold text-[#0E3F1E]">
                    Déploiement automatique GitHub → Cloudflare :
                  </p>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                    <li>
                      Dans <strong>GitHub → Settings → Secrets and variables → Actions</strong>,
                      ajoutez <code>CLOUDFLARE_API_TOKEN</code> et <code>CLOUDFLARE_ACCOUNT_ID</code>{' '}
                      pour que chaque envoi sur <code>main</code> déploie le Worker et mette à jour
                      D1.
                    </li>
                    <li>
                      Dans <strong>Cloudflare → E-mail → Email Routing</strong>, activez le routage
                      sur <code>greenhandcoopca.com</code> et dirigez{' '}
                      <code>{OFFICIAL_COMPANY_MAILBOX}</code> vers le Worker{' '}
                      <code>greenhand-mail-worker</code>.
                    </li>
                    <li>
                      Reliez la route <code>/api/mail/*</code> au Worker (ou définissez{' '}
                      <code>VITE_MAIL_API_URL</code>).
                    </li>
                  </ol>
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowMailSetupModal(false)}
                  className="inline-flex min-h-10 items-center rounded-xl bg-[#0E3F1E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#165229]"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}

        {showSoundModal && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0A2212]/60 p-3 backdrop-blur-sm sm:p-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE6D5] bg-white p-5 shadow-2xl sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E3F1E] text-[#CBE86B]">
                    <BellRing className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                      Sonneries & Notifications
                    </h3>
                    <p className="text-xs text-[#4C6456]">
                      Une sonnerie distincte pour les courriers et une pour les conversations.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSoundModal(false)}
                  aria-label="Fermer les réglages de sonneries"
                  className="rounded-lg p-1.5 text-[#516859] hover:bg-[#EDF3E8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE6D5] bg-[#F6FAF2] p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0E3F1E]">Son général</p>
                    <p className="text-xs text-[#4C6456]">
                      {soundEnabled
                        ? 'Les sonneries et vibrations actives sont autorisées.'
                        : 'Toutes les sonneries sont actuellement coupées.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                      soundEnabled
                        ? 'bg-[#0E3F1E] text-white hover:bg-[#165229]'
                        : 'border border-[#C9D8BE] bg-white text-[#3E5848] hover:bg-[#EDF3E8]'
                    }`}
                  >
                    {soundEnabled ? 'Activé' : 'Coupé'}
                  </button>
                </div>

                <div className="rounded-xl border border-[#DCE6D5] bg-white p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0E3F1E]/10 text-[#0E3F1E]">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0E3F1E]">
                          Courriers · {OFFICIAL_COMPANY_MAILBOX}
                        </p>
                        <p className="text-xs text-[#4C6456]">
                          Carillon montant à 5 notes (e-mails reçus et demandes du site) + vibration
                          longue.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleContactMailSound}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        contactMailSoundEnabled && soundEnabled
                          ? 'bg-[#59A92C] text-white hover:bg-[#4B9224]'
                          : 'border border-[#C9D8BE] bg-[#F6FAF2] text-[#4C6456]'
                      }`}
                    >
                      {contactMailSoundEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={onTestContactMailAlert}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/20 bg-[#EEF4E8] px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E1ECD8]"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Tester la sonnerie courrier
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCE6D5] bg-white p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#59A92C]/15 text-[#2E6B1E]">
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0E3F1E]">
                          Conversations d’équipe
                        </p>
                        <p className="text-xs text-[#4C6456]">
                          Double-bip vif (messages privés entre les 4 postes) + vibration courte.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleConversationSound}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        conversationSoundEnabled && soundEnabled
                          ? 'bg-[#59A92C] text-white hover:bg-[#4B9224]'
                          : 'border border-[#C9D8BE] bg-[#F6FAF2] text-[#4C6456]'
                      }`}
                    >
                      {conversationSoundEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={onTestConversationAlert}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/20 bg-[#EEF4E8] px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E1ECD8]"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Tester la sonnerie chat
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCE6D5] bg-[#F6FAF2] p-3.5">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0E3F1E] text-[#CBE86B]">
                        <Bell className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0E3F1E]">
                          Alertes hors du site (site fermé / téléphone verrouillé)
                        </p>
                        <p className="text-xs text-[#4C6456]">
                          {pushSubscribed && notificationPermission === 'granted' &&
                            'Actif — cet appareil reçoit les notifications même lorsque le site est fermé.'}
                          {!pushSubscribed && notificationPermission === 'granted' &&
                            'Permission autorisée — cliquez sur Activer pour relier cet appareil au serveur d’alertes.'}
                          {notificationPermission === 'default' &&
                            'Activez pour recevoir et entendre les alertes même hors du site.'}
                          {notificationPermission === 'denied' &&
                            'Bloquées dans les paramètres de votre navigateur pour greenhandcoopca.com.'}
                          {!pushSupported &&
                            'Ce navigateur ne supporte pas le push en arrière-plan (ajoutez le site à l’écran d’accueil sur iPhone).'}
                        </p>
                      </div>
                    </div>

                    {pushSubscribed && notificationPermission === 'granted' ? (
                      <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-[#DFF1D1] px-2.5 py-1 text-[11px] font-semibold text-[#1B5125] sm:self-center">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Hors site actif
                      </span>
                    ) : (
                      pushSupported &&
                      notificationPermission !== 'denied' && (
                        <button
                          type="button"
                          disabled={pushBusy}
                          onClick={() => void onEnableBackgroundPush()}
                          className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-xl bg-[#59A92C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4B9224] disabled:opacity-60"
                        >
                          {pushBusy ? 'Activation…' : 'Activer hors du site'}
                        </button>
                      )
                    )}
                  </div>

                  {pushError && (
                    <p className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                      {pushError}
                    </p>
                  )}

                  {pushSubscribed && notificationPermission === 'granted' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE6D5] pt-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={pushBusy}
                          onClick={() => void onSendServerTestPush('inquiry')}
                          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0E3F1E] hover:bg-[#E1ECD8] disabled:opacity-60"
                        >
                          <BellRing className="h-3 w-3" aria-hidden="true" />
                          Test hors site (Courrier)
                        </button>
                        <button
                          type="button"
                          disabled={pushBusy}
                          onClick={() => void onSendServerTestPush('internal')}
                          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0E3F1E] hover:bg-[#E1ECD8] disabled:opacity-60"
                        >
                          <BellRing className="h-3 w-3" aria-hidden="true" />
                          Test hors site (Chat)
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={pushBusy}
                        onClick={() => void onDisableBackgroundPush()}
                        className="text-[11px] font-medium text-[#516859] underline hover:text-red-700 disabled:opacity-60"
                      >
                        Désactiver
                      </button>
                    </div>
                  )}

                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#4C6456]">
                    Lorsque le site est ouvert, vos 2 sonneries personnalisées jouent. Lorsque le
                    navigateur est fermé, votre téléphone ou ordinateur joue son son système avec
                    une vibration longue (courriers) ou courte (conversations).
                  </p>
                </div>

                {!isInstalled && (isInstallable || isIOS) && (
                  <div className="rounded-xl border border-[#CBE86B]/60 bg-[#EEF4E8] p-3.5">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0E3F1E] text-[#CBE86B]">
                          <Smartphone className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0E3F1E]">
                            Installer sur l’écran d’accueil
                          </p>
                          <p className="text-xs text-[#4C6456]">
                            {isIOS
                              ? 'Sur iPhone / iPad : appuyez sur Partager puis « Sur l’écran d’accueil » pour recevoir les notifications hors de Safari.'
                              : 'Installez la messagerie comme application pour une réception fiable en arrière-plan.'}
                          </p>
                        </div>
                      </div>
                      {isInstallable && (
                        <button
                          type="button"
                          onClick={() => void installPWA()}
                          className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0E3F1E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#165229]"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Installer
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSoundModal(false)}
                  className="inline-flex min-h-10 items-center rounded-xl bg-[#0E3F1E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#165229]"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SidebarButton({
  active,
  icon,
  label,
  badge,
  mutedBadge = false,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  badge?: number;
  mutedBadge?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
        active
          ? 'bg-[#0E3F1E] font-semibold text-white'
          : 'font-medium text-[#1E3B2B] hover:bg-[#DCE8D3]'
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={active ? 'text-[#CBE86B]' : 'text-[#3A7D23]'}>{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      {typeof badge === 'number' && badge > 0 && (
        <span
          className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
            active
              ? 'bg-[#59A92C] text-white'
              : mutedBadge
                ? 'bg-[#0E3F1E]/10 text-[#0E3F1E]'
                : 'bg-[#59A92C] text-white'
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
