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
  AlertTriangle,
  ArchiveRestore,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FilePenLine,
  FileText,
  Forward,
  Globe,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  Paperclip,
  Plus,
  RefreshCw,
  Reply,
  ReplyAll,
  Search,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../data/greenlandContent';
import {
  buildPersonalSubdomainUrl,
  formatMailDateTime,
  getStaffByEmail,
  getStaffBySlug,
  getStaffFromHostname,
  isAuthorizedStaffEmail,
  isProductionGreenhandHost,
  normalizeLoginEmail,
  OFFICIAL_COMPANY_MAILBOX,
} from '../data/internalChatStaff';
import {
  getSoundPreference,
  playNotificationChime,
  setSoundPreference,
  type InAppMailAlert,
} from '../lib/notifications';
import {
  ACCEPT_ATTACHMENT_INPUT,
  formatAttachmentSize,
  isImageAttachmentType,
} from '../lib/chatAttachments';
import {
  bootstrapFirstAccount,
  changeStaffPassword,
  checkMailBackendHealth,
  deleteMailMessageForever,
  downloadR2MailAttachment,
  fetchMailMessages,
  fetchMessageAttachments,
  fetchTeamAccounts,
  loginStaffMember,
  prepareOutboundEmailAttachment,
  provisionTeamMember,
  saveMailDraft,
  sendRealEmail,
  updateMailMessage,
  type MailAttachmentRecord,
  type MailBackendHealth,
  type MailFolder,
  type MailMessageRecord,
  type MailUserSession,
  type OutboundAttachmentPayload,
  type TeamAccountStatus,
} from '../lib/mailApi';

export type SidebarView = MailFolder | 'important';
export type MailboxFilter = 'all' | 'personal' | 'official';

interface MailWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: MailUserSession | null;
  onSessionChange: (session: MailUserSession | null) => void;
  onPasswordChanged: () => void;
  messages: MailMessageRecord[];
  onRefreshMessages: () => Promise<void>;
  requestedMessageId?: string | null;
  onClearRequestedMessage?: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function parseIsoDate(raw: string | null | undefined): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseEmailListInput(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
            Une erreur de chargement est survenue dans la messagerie. Vérifiez votre accès et
            réessayez.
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

export function MailWorkspaceModal({
  isOpen,
  onClose,
  session,
  onSessionChange,
  onPasswordChanged,
  messages,
  onRefreshMessages,
  requestedMessageId,
  onClearRequestedMessage,
  soundEnabled,
  onToggleSound,
}: MailWorkspaceModalProps) {
  const hostStaff = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const fromHost = getStaffFromHostname(window.location.hostname);
    if (fromHost) return fromHost;
    const spaceParam = new URLSearchParams(window.location.search).get('espace');
    return getStaffBySlug(spaceParam);
  }, []);

  // Login / Bootstrap state (never prefill private staff emails in the UI)
  const [authMode, setAuthMode] = useState<'login' | 'bootstrap'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Change-password modal state
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [currentPasswordForChange, setCurrentPasswordForChange] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  // Team access provisioning modal (Directeur / Directrice only)
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [teamAccounts, setTeamAccounts] = useState<TeamAccountStatus[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamTargetEmail, setTeamTargetEmail] = useState('');
  const [teamTempPassword, setTeamTempPassword] = useState('');
  const [teamError, setTeamError] = useState('');
  const [teamSuccess, setTeamSuccess] = useState('');
  const [teamSaving, setTeamSaving] = useState(false);

  // Gmail-inspired workspace state
  const [mailboxFilter, setMailboxFilter] = useState<MailboxFilter>('all');
  const [activeView, setActiveView] = useState<SidebarView>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [refreshingList, setRefreshingList] = useState(false);

  // Attachments loaded for currently open message
  const [messageAttachments, setMessageAttachments] = useState<MailAttachmentRecord[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Backend connectivity status
  const [backendHealth, setBackendHealth] = useState<MailBackendHealth | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  // Compose / Reply / Forward / Draft editor state
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [composeFromAddress, setComposeFromAddress] = useState('');
  const [composeToInput, setComposeToInput] = useState('');
  const [composeCcInput, setComposeCcInput] = useState('');
  const [showCcField, setShowCcField] = useState(false);
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeInReplyTo, setComposeInReplyTo] = useState('');
  const [composeAttachments, setComposeAttachments] = useState<OutboundAttachmentPayload[]>([]);
  const [composeError, setComposeError] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [preparingAttachment, setPreparingAttachment] = useState(false);

  const composeFileInputRef = useRef<HTMLInputElement | null>(null);

  const currentStaff = useMemo(
    () => getStaffByEmail(session?.user.email),
    [session?.user.email],
  );

  // Safe personal subdomain routing only while modal is open & subdomain actually resolves
  useEffect(() => {
    if (!isOpen || !currentStaff || typeof window === 'undefined') return;
    const currentHost = window.location.hostname.toLowerCase();

    const applySafeQueryFallback = () => {
      const nextParams = new URLSearchParams(window.location.search);
      nextParams.set('espace', currentStaff.slug);
      const nextUrl = `${window.location.pathname}?${nextParams.toString()}#messagerie`;
      window.history.replaceState(null, '', nextUrl);
    };

    if (currentHost === currentStaff.personalDomain) {
      return;
    }

    applySafeQueryFallback();

    if (!isProductionGreenhandHost(currentHost)) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 1800);

    fetch(`https://${currentStaff.personalDomain}/favicon.ico?v=1`, {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(() => {
        if (!cancelled) {
          window.location.assign(buildPersonalSubdomainUrl(currentStaff, null));
        }
      })
      .catch(() => {
        // Subdomain DNS not active yet: stay safely on the main domain
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [currentStaff, isOpen]);

  // Check Cloudflare Worker + D1 + Resend health
  const refreshBackendHealth = useCallback(async () => {
    setCheckingHealth(true);
    const status = await checkMailBackendHealth();
    setBackendHealth(status);
    setCheckingHealth(false);
    if (status.dbConfigured && !status.hasClaimedAccounts) {
      setAuthMode('bootstrap');
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void refreshBackendHealth();
  }, [isOpen, refreshBackendHealth]);

  // Focus requested message from notification toast click
  useEffect(() => {
    if (!requestedMessageId || !currentStaff) return;
    const match = messages.find((m) => m.id === requestedMessageId);
    if (match) {
      setMailboxFilter('all');
      setActiveView(match.folder);
      setSelectedMessageId(match.id);
    }
    onClearRequestedMessage?.();
  }, [requestedMessageId, messages, currentStaff, onClearRequestedMessage]);

  const counts = useMemo(() => {
    let personalUnread = 0;
    let officialUnread = 0;
    let inboxUnread = 0;
    let draftsCount = 0;
    let importantCount = 0;
    let trashCount = 0;

    for (const msg of messages) {
      const matchesMailbox =
        mailboxFilter === 'all' ||
        (mailboxFilter === 'personal' && msg.mailboxAddress === currentStaff?.email) ||
        (mailboxFilter === 'official' && msg.mailboxAddress === OFFICIAL_COMPANY_MAILBOX);

      if (msg.folder === 'inbox' && !msg.isRead) {
        if (msg.mailboxAddress === OFFICIAL_COMPANY_MAILBOX) officialUnread += 1;
        else personalUnread += 1;
        if (matchesMailbox) inboxUnread += 1;
      }
      if (matchesMailbox) {
        if (msg.folder === 'drafts') draftsCount += 1;
        if (msg.isImportant && msg.folder !== 'trash') importantCount += 1;
        if (msg.folder === 'trash') trashCount += 1;
      }
    }

    return {
      personalUnread,
      officialUnread,
      inboxUnread,
      draftsCount,
      importantCount,
      trashCount,
    };
  }, [messages, mailboxFilter, currentStaff?.email]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages
      .filter((msg) => {
        if (mailboxFilter === 'personal' && msg.mailboxAddress !== currentStaff?.email) {
          return false;
        }
        if (mailboxFilter === 'official' && msg.mailboxAddress !== OFFICIAL_COMPANY_MAILBOX) {
          return false;
        }

        if (activeView === 'important') {
          if (!msg.isImportant || msg.folder === 'trash') return false;
        } else if (msg.folder !== activeView) {
          return false;
        }

        if (!q) return true;
        const haystack = [
          msg.subject,
          msg.fromName,
          msg.fromEmail,
          msg.toEmails.join(' '),
          msg.ccEmails.join(' '),
          msg.snippet,
          msg.textBody,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        const ta = parseIsoDate(a.receivedAt)?.getTime() ?? parseIsoDate(a.createdAt)?.getTime() ?? 0;
        const tb = parseIsoDate(b.receivedAt)?.getTime() ?? parseIsoDate(b.createdAt)?.getTime() ?? 0;
        return tb - ta;
      });
  }, [messages, mailboxFilter, activeView, searchQuery, currentStaff?.email]);

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedMessageId) ?? null,
    [messages, selectedMessageId],
  );

  // Mark unread message as read & load attachments from D1 Worker
  useEffect(() => {
    if (!isOpen || !session || !selectedMessage || !session.user.passwordChanged) {
      setMessageAttachments([]);
      return;
    }

    if (!selectedMessage.isRead && selectedMessage.folder !== 'drafts') {
      void updateMailMessage(session.token, selectedMessage.id, { isRead: true })
        .then(() => onRefreshMessages())
        .catch(() => {
          // Handled cleanly on next refresh
        });
    }

    if (selectedMessage.attachmentCount <= 0) {
      setMessageAttachments([]);
      return;
    }

    let cancelled = false;
    setAttachmentsLoading(true);
    void fetchMessageAttachments(session.token, selectedMessage.id)
      .then((list) => {
        if (!cancelled) setMessageAttachments(list);
      })
      .catch(() => {
        if (!cancelled) setMessageAttachments([]);
      })
      .finally(() => {
        if (!cancelled) setAttachmentsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, session, selectedMessage?.id]);

  // Escape key handling
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSetupGuide) setShowSetupGuide(false);
        else if (showTeamModal) setShowTeamModal(false);
        else if (isComposeOpen) setIsComposeOpen(false);
        else if (showChangePasswordModal) setShowChangePasswordModal(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showSetupGuide, showTeamModal, isComposeOpen, showChangePasswordModal, onClose]);

  const showTempNotice = (type: 'success' | 'error', text: string) => {
    setActionNotice({ type, text });
    window.setTimeout(() => {
      setActionNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleLoginOrBootstrapSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError('');

    const normalizedEmail = normalizeLoginEmail(loginEmail);
    if (!isAuthorizedStaffEmail(normalizedEmail)) {
      setLoginError('Cet identifiant ne fait pas partie des comptes internes autorisés.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Veuillez saisir votre mot de passe.');
      return;
    }

    setLoginLoading(true);
    try {
      if (authMode === 'bootstrap') {
        if (loginPassword.length < 8) {
          setLoginError('Le mot de passe initial doit contenir au moins 8 caractères.');
          setLoginLoading(false);
          return;
        }
        const createdSession = await bootstrapFirstAccount(
          normalizedEmail,
          loginPassword,
          setupCode.trim() || undefined,
        );
        setLoginPassword('');
        setSetupCode('');
        onSessionChange(createdSession);
      } else {
        const loggedSession = await loginStaffMember(normalizedEmail, loginPassword);
        // Remember initial temporary password in state if forced password change is required
        if (!loggedSession.user.passwordChanged) {
          setCurrentPasswordForChange(loginPassword);
        }
        setLoginPassword('');
        onSessionChange(loggedSession);
      }
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : 'Connexion impossible pour le moment. Vérifiez la configuration Cloudflare.',
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handlePasswordChangeSubmit = async (
    e: FormEvent<HTMLFormElement>,
    isForcedFirstLogin: boolean,
  ) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!session) return;
    if (!currentPasswordForChange) {
      setPasswordError('Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('Les deux saisies du nouveau mot de passe ne correspondent pas.');
      return;
    }

    setPasswordUpdating(true);
    try {
      await changeStaffPassword(session.token, currentPasswordForChange, newPassword);
      onPasswordChanged();
      setCurrentPasswordForChange('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess('Mot de passe mis à jour avec succès.');
      if (!isForcedFirstLogin) {
        window.setTimeout(() => {
          setShowChangePasswordModal(false);
          setPasswordSuccess('');
        }, 1200);
      }
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : 'Impossible de mettre à jour le mot de passe.',
      );
    } finally {
      setPasswordUpdating(false);
    }
  };

  const handleOpenTeamModal = async () => {
    if (!session?.user.isAdmin) return;
    setTeamError('');
    setTeamSuccess('');
    setTeamTempPassword('');
    setShowTeamModal(true);
    setTeamLoading(true);
    try {
      const list = await fetchTeamAccounts(session.token);
      setTeamAccounts(list);
      const firstOther = list.find((item) => item.email !== session.user.email);
      if (firstOther) setTeamTargetEmail(firstOther.email);
    } catch (err) {
      setTeamError(
        err instanceof Error ? err.message : 'Impossible de charger les accès de l’équipe.',
      );
    } finally {
      setTeamLoading(false);
    }
  };

  const handleProvisionTeamSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session?.user.isAdmin || !teamTargetEmail) return;
    setTeamError('');
    setTeamSuccess('');
    if (teamTempPassword.length < 8) {
      setTeamError('Le mot de passe provisoire doit contenir au moins 8 caractères.');
      return;
    }
    setTeamSaving(true);
    try {
      await provisionTeamMember(session.token, teamTargetEmail, teamTempPassword);
      setTeamTempPassword('');
      setTeamSuccess(
        'Accès initialisé. L’utilisateur devra changer ce mot de passe dès sa première connexion.',
      );
      const list = await fetchTeamAccounts(session.token);
      setTeamAccounts(list);
    } catch (err) {
      setTeamError(
        err instanceof Error ? err.message : 'Impossible d’enregistrer cet accès.',
      );
    } finally {
      setTeamSaving(false);
    }
  };

  const handleLogout = () => {
    setSelectedMessageId(null);
    setIsComposeOpen(false);
    setShowChangePasswordModal(false);
    setShowTeamModal(false);
    setCurrentPasswordForChange('');
    onSessionChange(null);
  };

  const handleManualRefresh = async () => {
    setRefreshingList(true);
    await Promise.all([refreshBackendHealth(), onRefreshMessages()]);
    setRefreshingList(false);
  };

  const openNewCompose = () => {
    if (!currentStaff) return;
    setEditingDraftId(null);
    setComposeFromAddress(
      mailboxFilter === 'official' ? OFFICIAL_COMPANY_MAILBOX : currentStaff.email,
    );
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

  const openDraftInCompose = (msg: MailMessageRecord) => {
    setEditingDraftId(msg.id);
    setComposeFromAddress(msg.mailboxAddress);
    setComposeToInput(msg.toEmails.join(', '));
    setComposeCcInput(msg.ccEmails.join(', '));
    setShowCcField(msg.ccEmails.length > 0);
    setComposeSubject(msg.subject === '(Brouillon)' ? '' : msg.subject);
    setComposeBody(msg.textBody);
    setComposeInReplyTo(msg.inReplyTo);
    setComposeAttachments(
      messageAttachments
        .filter((a) => a.storageType === 'inline' && a.dataUrl)
        .map((a) => ({
          fileName: a.fileName,
          mimeType: a.mimeType,
          size: a.size,
          base64Content: a.dataUrl.split(',')[1] ?? '',
          dataUrl: a.dataUrl,
        })),
    );
    setComposeError('');
    setIsComposeOpen(true);
  };

  const openReplyCompose = (msg: MailMessageRecord, replyAll: boolean) => {
    if (!currentStaff) return;
    const defaultFrom =
      msg.mailboxAddress === OFFICIAL_COMPANY_MAILBOX
        ? OFFICIAL_COMPANY_MAILBOX
        : currentStaff.email;

    const recipients = [msg.fromEmail];
    const ccList = replyAll
      ? [...msg.toEmails, ...msg.ccEmails].filter(
          (addr) => addr && addr !== defaultFrom && addr !== msg.fromEmail,
        )
      : [];

    const dateText = formatMailDateTime(parseIsoDate(msg.receivedAt) ?? parseIsoDate(msg.createdAt));
    const quoted = `\n\n--- Message d'origine ---\nDe : ${msg.fromName ? `${msg.fromName} <${msg.fromEmail}>` : msg.fromEmail}\nDate : ${dateText}\nObjet : ${msg.subject}\n\n${msg.textBody}`;

    setEditingDraftId(null);
    setComposeFromAddress(defaultFrom);
    setComposeToInput(Array.from(new Set(recipients)).join(', '));
    setComposeCcInput(Array.from(new Set(ccList)).join(', '));
    setShowCcField(ccList.length > 0);
    setComposeSubject(msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`);
    setComposeBody(quoted);
    setComposeInReplyTo(msg.externalMessageId || '');
    setComposeAttachments([]);
    setComposeError('');
    setIsComposeOpen(true);
  };

  const openForwardCompose = (msg: MailMessageRecord) => {
    if (!currentStaff) return;
    const defaultFrom =
      msg.mailboxAddress === OFFICIAL_COMPANY_MAILBOX
        ? OFFICIAL_COMPANY_MAILBOX
        : currentStaff.email;
    const dateText = formatMailDateTime(parseIsoDate(msg.receivedAt) ?? parseIsoDate(msg.createdAt));
    const forwarded = `\n\n--- Message transféré ---\nDe : ${msg.fromName ? `${msg.fromName} <${msg.fromEmail}>` : msg.fromEmail}\nDate : ${dateText}\nObjet : ${msg.subject}\nÀ : ${msg.toEmails.join(', ')}\n\n${msg.textBody}`;

    setEditingDraftId(null);
    setComposeFromAddress(defaultFrom);
    setComposeToInput('');
    setComposeCcInput('');
    setShowCcField(false);
    setComposeSubject(msg.subject.startsWith('Fwd:') ? msg.subject : `Fwd: ${msg.subject}`);
    setComposeBody(forwarded);
    setComposeInReplyTo('');
    setComposeAttachments(
      messageAttachments
        .filter((a) => a.storageType === 'inline' && a.dataUrl)
        .map((a) => ({
          fileName: a.fileName,
          mimeType: a.mimeType,
          size: a.size,
          base64Content: a.dataUrl.split(',')[1] ?? '',
          dataUrl: a.dataUrl,
        })),
    );
    setComposeError('');
    setIsComposeOpen(true);
  };

  const handleComposeAttachmentPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setComposeError('');
    setPreparingAttachment(true);
    try {
      const next: OutboundAttachmentPayload[] = [];
      for (const file of files) {
        if (composeAttachments.length + next.length >= 5) {
          throw new Error('Maximum 5 pièces jointes par message.');
        }
        next.push(await prepareOutboundEmailAttachment(file));
      }
      setComposeAttachments((prev) => [...prev, ...next]);
    } catch (err) {
      setComposeError(
        err instanceof Error ? err.message : 'Impossible d’ajouter la pièce jointe.',
      );
    } finally {
      setPreparingAttachment(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!session || !currentStaff || savingDraft) return;
    setComposeError('');

    const toEmails = parseEmailListInput(composeToInput).slice(0, 20);
    const ccEmails = parseEmailListInput(composeCcInput).slice(0, 20);
    const mailboxAddress = composeFromAddress || currentStaff.email;

    setSavingDraft(true);
    try {
      const draftId = await saveMailDraft(session.token, {
        draftId: editingDraftId || undefined,
        mailboxAddress,
        toEmails,
        ccEmails,
        subject: composeSubject.trim().slice(0, 240),
        textBody: composeBody.slice(0, 20000),
        inReplyTo: composeInReplyTo || undefined,
        attachments: composeAttachments,
      });
      await onRefreshMessages();
      setIsComposeOpen(false);
      setActiveView('drafts');
      setSelectedMessageId(draftId);
      showTempNotice('success', 'Brouillon enregistré dans Cloudflare D1.');
    } catch (err) {
      setComposeError(
        err instanceof Error ? err.message : 'Impossible d’enregistrer le brouillon.',
      );
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSendRealEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session || !currentStaff || sendingEmail || preparingAttachment) return;
    setComposeError('');

    const toEmails = parseEmailListInput(composeToInput);
    const ccEmails = parseEmailListInput(composeCcInput);

    if (toEmails.length === 0) {
      setComposeError('Veuillez indiquer au moins une adresse e-mail destinataire.');
      return;
    }
    for (const addr of [...toEmails, ...ccEmails]) {
      if (!BASIC_EMAIL_REGEX.test(addr)) {
        setComposeError(`Adresse e-mail invalide : ${addr}`);
        return;
      }
    }
    if (!composeSubject.trim()) {
      setComposeError('Veuillez saisir l’objet du message.');
      return;
    }
    if (!composeBody.trim() && composeAttachments.length === 0) {
      setComposeError('Veuillez saisir un message ou joindre un fichier.');
      return;
    }

    setSendingEmail(true);
    try {
      const result = await sendRealEmail(session.token, {
        fromAddress: composeFromAddress || currentStaff.email,
        toEmails,
        ccEmails,
        subject: composeSubject.trim().slice(0, 240),
        textBody: composeBody.slice(0, 20000),
        inReplyTo: composeInReplyTo || undefined,
        draftId: editingDraftId || undefined,
        attachments: composeAttachments,
      });
      await onRefreshMessages();
      setIsComposeOpen(false);
      setActiveView('sent');
      if (result.messageId) setSelectedMessageId(result.messageId);
      showTempNotice('success', 'E-mail envoyé avec succès via Resend.');
    } catch (err) {
      setComposeError(
        err instanceof Error ? err.message : 'L’envoi réel de l’e-mail a échoué.',
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const handleToggleImportant = async (msg: MailMessageRecord) => {
    if (!session) return;
    try {
      await updateMailMessage(session.token, msg.id, { isImportant: !msg.isImportant });
      await onRefreshMessages();
    } catch (err) {
      showTempNotice(
        'error',
        err instanceof Error ? err.message : 'Mise à jour impossible.',
      );
    }
  };

  const handleToggleRead = async (msg: MailMessageRecord) => {
    if (!session) return;
    try {
      await updateMailMessage(session.token, msg.id, { isRead: !msg.isRead });
      await onRefreshMessages();
    } catch (err) {
      showTempNotice(
        'error',
        err instanceof Error ? err.message : 'Mise à jour impossible.',
      );
    }
  };

  const handleMoveToTrashOrRestore = async (msg: MailMessageRecord, targetFolder: MailFolder) => {
    if (!session) return;
    try {
      await updateMailMessage(session.token, msg.id, { folder: targetFolder });
      await onRefreshMessages();
      if (selectedMessageId === msg.id) setSelectedMessageId(null);
      showTempNotice(
        'success',
        targetFolder === 'trash' ? 'Message déplacé vers la corbeille.' : 'Message restauré.',
      );
    } catch (err) {
      showTempNotice(
        'error',
        err instanceof Error ? err.message : 'Action impossible sur ce message.',
      );
    }
  };

  const handleDeleteForever = async (msg: MailMessageRecord) => {
    if (!session) return;
    try {
      await deleteMailMessageForever(session.token, msg.id);
      await onRefreshMessages();
      if (selectedMessageId === msg.id) setSelectedMessageId(null);
      showTempNotice('success', 'Message supprimé définitivement.');
    } catch (err) {
      showTempNotice(
        'error',
        err instanceof Error ? err.message : 'Suppression impossible.',
      );
    }
  };

  const handleDownloadAttachment = async (att: MailAttachmentRecord) => {
    if (att.storageType === 'inline' && att.dataUrl) {
      const a = document.createElement('a');
      a.href = att.dataUrl;
      a.download = att.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    if (!session || !att.r2Key) return;
    setDownloadingAttachmentId(att.id);
    try {
      await downloadR2MailAttachment(session.token, att.mailboxAddress, att.r2Key, att.fileName);
    } catch (err) {
      showTempNotice(
        'error',
        err instanceof Error ? err.message : 'Échec du téléchargement.',
      );
    } finally {
      setDownloadingAttachmentId(null);
    }
  };

  if (!isOpen) return null;

  const isUnlocked = Boolean(session && currentStaff && session.user.passwordChanged);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Messagerie professionnelle ${BRAND_NAME}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061E0E]/80 p-0 backdrop-blur-sm sm:p-3 lg:p-5"
    >
      <div className="relative flex h-full w-full max-w-7xl flex-col overflow-hidden bg-[#EEF4E8] text-[#0E3F1E] shadow-2xl sm:h-[92vh] sm:rounded-3xl sm:border sm:border-[#0E3F1E]/20">
        {/* Workspace Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#0E3F1E]/15 bg-[#0E3F1E] px-3 py-2.5 text-white sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {isUnlocked && (
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label="Ouvrir le menu des dossiers"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white md:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <img
              src={BRAND_LOGO}
              alt={`Logo ${BRAND_NAME}`}
              className="h-9 w-auto shrink-0 rounded-lg bg-[#EEF4E8] p-1 object-contain"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold tracking-tight text-white sm:text-base">
                Messagerie · {BRAND_NAME}
              </p>
              <p className="flex items-center gap-1.5 truncate text-xs text-[#CBE86B]">
                {currentStaff ? (
                  <>
                    <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {currentStaff.roleLabel} · {currentStaff.email}
                    </span>
                  </>
                ) : hostStaff ? (
                  <>
                    <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">Espace {hostStaff.roleLabel}</span>
                  </>
                ) : (
                  'Messagerie professionnelle 100 % Cloudflare'
                )}
              </p>
            </div>
          </div>

          {isUnlocked && (
            <div className="hidden max-w-md flex-1 px-4 md:block">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/65"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher dans les e-mails..."
                  className="h-9 w-full rounded-xl border border-white/20 bg-white/12 pr-3 pl-9 text-xs text-white placeholder:text-white/65 focus:bg-white focus:text-[#0E3F1E] focus:placeholder:text-[#4B6659] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {isUnlocked && (
              <>
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={soundEnabled}
                  aria-label={soundEnabled ? 'Désactiver le son' : 'Activer le son'}
                  title={soundEnabled ? 'Sonnerie activée' : 'Sonnerie coupée'}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
                  )}
                  <span className="hidden lg:inline">{soundEnabled ? 'Son' : 'Muet'}</span>
                </button>

                {session?.user.isAdmin && (
                  <button
                    type="button"
                    onClick={() => void handleOpenTeamModal()}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3"
                  >
                    <Users className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                    <span className="hidden xl:inline">Accès équipe</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setPasswordError('');
                    setPasswordSuccess('');
                    setCurrentPasswordForChange('');
                    setShowChangePasswordModal(true);
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                  <span className="hidden xl:inline">Mot de passe</span>
                </button>
              </>
            )}

            {session && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3"
              >
                <LogOut className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              title="Fermer la messagerie et revenir au site"
              aria-label="Fermer la messagerie et revenir au site"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-[#082312] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#59A92C]"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Site</span>
            </button>
          </div>
        </header>

        <MailErrorBoundary onReset={() => setLoginError('')}>
          {!session || !currentStaff ? (
            /* Gate 2: Login or First-Run Admin Activation (no emails prefilled or exposed) */
            <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
              <div className="my-auto w-full max-w-md rounded-3xl border border-[#0E3F1E]/15 bg-[#F4F8EF] p-5 shadow-md sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white shadow-sm">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0E3F1E]">
                      {authMode === 'bootstrap'
                        ? 'Première installation'
                        : 'Connexion messagerie'}
                    </h2>
                    <p className="text-xs text-[#3D594B]">
                      {authMode === 'bootstrap'
                        ? 'Activez le compte direction dans Cloudflare D1'
                        : 'Accès réservé aux collaborateurs GREEN HAND COOP CA'}
                    </p>
                  </div>
                </div>

                {backendHealth && !backendHealth.dbConfigured && (
                  <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                    <p className="font-bold">Worker Cloudflare D1 en attente</p>
                    <p className="mt-1 opacity-90">{backendHealth.reason}</p>
                    <button
                      type="button"
                      onClick={() => setShowSetupGuide(true)}
                      className="mt-2 font-bold text-[#0E3F1E] underline"
                    >
                      Voir les étapes Cloudflare D1 & Resend
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => void handleLoginOrBootstrapSubmit(e)}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="mail-login-email"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Identifiant de connexion
                    </label>
                    <input
                      id="mail-login-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Saisissez votre adresse professionnelle"
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mail-login-password"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      {authMode === 'bootstrap'
                        ? 'Choisissez un mot de passe (8 caractères min.)'
                        : 'Mot de passe'}
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="mail-login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        minLength={authMode === 'bootstrap' ? 8 : undefined}
                        autoComplete={
                          authMode === 'bootstrap' ? 'new-password' : 'current-password'
                        }
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder={
                          authMode === 'bootstrap'
                            ? 'Mot de passe personnel sécurisé'
                            : 'Votre mot de passe'
                        }
                        className="block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white py-2.5 pr-11 pl-3.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword
                            ? 'Masquer le mot de passe'
                            : 'Afficher le mot de passe'
                        }
                        className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#4B6659] hover:bg-[#EEF4E8] hover:text-[#0E3F1E]"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {authMode === 'bootstrap' && backendHealth?.setupCodeRequired && (
                    <div>
                      <label
                        htmlFor="mail-setup-code"
                        className="block text-sm font-semibold text-[#0E3F1E]"
                      >
                        Code d’activation administrateur
                      </label>
                      <input
                        id="mail-setup-code"
                        type="password"
                        required
                        value={setupCode}
                        onChange={(e) => setSetupCode(e.target.value)}
                        placeholder="Code ADMIN_SETUP_CODE"
                        className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
                      />
                    </div>
                  )}

                  {loginError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                    >
                      {loginError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27] disabled:opacity-60"
                  >
                    <span>
                      {loginLoading
                        ? 'Vérification...'
                        : authMode === 'bootstrap'
                          ? 'Activer le compte et ouvrir'
                          : 'Ouvrir ma messagerie'}
                    </span>
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#0E3F1E]/10 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError('');
                      setAuthMode((prev) => (prev === 'login' ? 'bootstrap' : 'login'));
                    }}
                    className="font-semibold text-[#3A7D23] hover:underline"
                  >
                    {authMode === 'login'
                      ? 'Première installation ? Activer le compte direction'
                      : 'Déjà activé ? Revenir à la connexion'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSetupGuide(true)}
                    className="text-[#4B6659] hover:text-[#0E3F1E] hover:underline"
                  >
                    Guide Cloudflare
                  </button>
                </div>
              </div>
            </div>
          ) : !session.user.passwordChanged ? (
            /* Gate 3: Forced password change on first login */
            <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
              <div className="my-auto w-full max-w-md rounded-3xl border border-[#0E3F1E]/15 bg-[#F4F8EF] p-5 shadow-md sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0E3F1E]">
                      Première connexion
                    </h2>
                    <p className="text-xs text-[#3D594B]">
                      Remplacez votre mot de passe provisoire pour sécuriser votre boîte mail
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => void handlePasswordChangeSubmit(e, true)}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="first-current-password"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Mot de passe provisoire actuel
                    </label>
                    <input
                      id="first-current-password"
                      type="password"
                      required
                      value={currentPasswordForChange}
                      onChange={(e) => setCurrentPasswordForChange(e.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="first-new-password"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Nouveau mot de passe (8 caractères minimum)
                    </label>
                    <input
                      id="first-new-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Votre mot de passe personnel"
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="first-confirm-password"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Confirmer le nouveau mot de passe
                    </label>
                    <input
                      id="first-confirm-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Saisir à nouveau"
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E]"
                    />
                  </div>

                  {passwordError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                    >
                      {passwordError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={passwordUpdating}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
                  >
                    <span>
                      {passwordUpdating
                        ? 'Enregistrement...'
                        : 'Enregistrer et accéder à ma boîte'}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Gate 4: Gmail-inspired 3-pane Workspace */
            <div className="relative flex min-h-0 flex-1 overflow-hidden">
              {/* Left Sidebar (Folders & Mailboxes) */}
              <aside
                aria-label="Dossiers et boîtes mail"
                className={`${
                  mobileNavOpen ? 'absolute inset-y-0 left-0 z-20 flex w-72 shadow-2xl' : 'hidden'
                } shrink-0 flex-col border-r border-[#0E3F1E]/12 bg-[#E6EFE0] md:static md:flex md:w-64`}
              >
                <div className="p-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      openNewCompose();
                    }}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Nouveau message</span>
                  </button>
                </div>

                {/* Mailbox Filter */}
                <div className="border-y border-[#0E3F1E]/10 px-3 py-2.5">
                  <p className="px-2 text-[11px] font-bold tracking-wider text-[#3A7D23] uppercase">
                    Boîtes accessibles
                  </p>
                  <div className="mt-1.5 space-y-1">
                    {(
                      [
                        {
                          key: 'all' as MailboxFilter,
                          label: 'Toutes mes boîtes',
                          count: counts.personalUnread + counts.officialUnread,
                          icon: Mail,
                        },
                        {
                          key: 'personal' as MailboxFilter,
                          label: `Ma boîte (${currentStaff.roleLabel})`,
                          count: counts.personalUnread,
                          icon: Inbox,
                        },
                        {
                          key: 'official' as MailboxFilter,
                          label: OFFICIAL_COMPANY_MAILBOX,
                          count: counts.officialUnread,
                          icon: Building2,
                        },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const active = mailboxFilter === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setMailboxFilter(item.key);
                            setSelectedMessageId(null);
                            setMobileNavOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#0E3F1E] text-white'
                              : 'text-[#0E3F1E] hover:bg-[#DCEAD4]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.count > 0 && (
                            <span
                              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                active ? 'bg-[#59A92C] text-white' : 'bg-[#0E3F1E] text-white'
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Folders */}
                <nav aria-label="Dossiers de messagerie" className="flex-1 space-y-1 overflow-y-auto p-3">
                  {(
                    [
                      {
                        key: 'inbox' as SidebarView,
                        label: 'Boîte de réception',
                        icon: Inbox,
                        badge: counts.inboxUnread,
                      },
                      {
                        key: 'important' as SidebarView,
                        label: 'Messages importants',
                        icon: Star,
                        badge: counts.importantCount,
                      },
                      {
                        key: 'sent' as SidebarView,
                        label: 'Messages envoyés',
                        icon: Send,
                        badge: 0,
                      },
                      {
                        key: 'drafts' as SidebarView,
                        label: 'Brouillons',
                        icon: FilePenLine,
                        badge: counts.draftsCount,
                      },
                      {
                        key: 'trash' as SidebarView,
                        label: 'Corbeille',
                        icon: Trash2,
                        badge: counts.trashCount,
                      },
                    ] as const
                  ).map((folder) => {
                    const Icon = folder.icon;
                    const active = activeView === folder.key;
                    return (
                      <button
                        key={folder.key}
                        type="button"
                        onClick={() => {
                          setActiveView(folder.key);
                          setSelectedMessageId(null);
                          setMobileNavOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-white text-[#0E3F1E] shadow-xs ring-1 ring-[#0E3F1E]/15'
                            : 'text-[#2C473A] hover:bg-[#DCEAD4]/70 hover:text-[#0E3F1E]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-[#3A7D23]' : 'text-[#4B6659]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{folder.label}</span>
                        </span>
                        {folder.badge > 0 && (
                          <span className="rounded-full bg-[#DCEAD4] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#0E3F1E]">
                            {folder.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                {/* Honest Connection Status Box */}
                <div className="border-t border-[#0E3F1E]/10 p-3">
                  <button
                    type="button"
                    onClick={() => setShowSetupGuide(true)}
                    className={`flex w-full items-start gap-2 rounded-xl border p-2.5 text-left text-[11px] transition-colors ${
                      backendHealth?.connected
                        ? 'border-[#3A7D23]/30 bg-[#DCEAD4]/70 text-[#0E3F1E]'
                        : 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100'
                    }`}
                  >
                    {backendHealth?.connected ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3A7D23]" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    )}
                    <span className="min-w-0">
                      <span className="block font-bold">
                        {backendHealth?.connected
                          ? 'Cloudflare D1 + Resend actifs'
                          : 'Configuration mail requise'}
                      </span>
                      <span className="mt-0.5 block opacity-85">
                        {backendHealth?.connected
                          ? 'Envoi et réception réels prêts'
                          : 'Cliquez pour voir les étapes D1 & Resend'}
                      </span>
                    </span>
                  </button>
                </div>
              </aside>

              {/* Message List Column */}
              <div
                className={`flex min-w-0 flex-col border-r border-[#0E3F1E]/12 bg-[#F4F8EF] ${
                  selectedMessage
                    ? 'hidden lg:flex lg:w-96 lg:shrink-0'
                    : 'flex flex-1 lg:w-96 lg:flex-none'
                }`}
              >
                {/* Mobile search bar */}
                <div className="border-b border-[#0E3F1E]/10 bg-white p-2.5 md:hidden">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6659]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher un e-mail..."
                      className="h-9 w-full rounded-xl border border-[#0E3F1E]/15 bg-[#F4F8EF] pr-3 pl-9 text-xs text-[#0E3F1E] focus:border-[#59A92C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-[#0E3F1E]/10 bg-white/70 px-4 py-2.5">
                  <p className="text-xs font-bold tracking-wider text-[#3A7D23] uppercase">
                    {activeView === 'inbox'
                      ? 'Boîte de réception'
                      : activeView === 'important'
                        ? 'Messages importants'
                        : activeView === 'sent'
                          ? 'Messages envoyés'
                          : activeView === 'drafts'
                            ? 'Brouillons'
                            : 'Corbeille'}{' '}
                    ({filteredMessages.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleManualRefresh()}
                    title="Actualiser les messages et vérifier la connexion"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#4B6659] hover:bg-[#DCEAD4] hover:text-[#0E3F1E]"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${checkingHealth || refreshingList ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {actionNotice && (
                  <div
                    role="status"
                    className={`border-b px-4 py-2 text-xs font-medium ${
                      actionNotice.type === 'success'
                        ? 'border-[#3A7D23]/20 bg-[#DCEAD4] text-[#0E3F1E]'
                        : 'border-red-200 bg-red-50 text-red-800'
                    }`}
                  >
                    {actionNotice.text}
                  </div>
                )}

                <div className="flex-1 divide-y divide-[#0E3F1E]/8 overflow-y-auto">
                  {filteredMessages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCEAD4] text-[#3A7D23]">
                        <Mail className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="mt-3 font-display text-base font-bold text-[#0E3F1E]">
                        Aucun message ici
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-[#4B6659]">
                        {activeView === 'inbox' && !backendHealth?.connected
                          ? 'Les e-mails extérieurs apparaîtront ici dès que Cloudflare Email Routing et votre Worker D1 seront reliés.'
                          : 'Aucun e-mail ne correspond à ce dossier ou à votre recherche.'}
                      </p>
                    </div>
                  ) : (
                    filteredMessages.map((msg) => {
                      const isSelected = selectedMessage?.id === msg.id;
                      const dateVal = parseIsoDate(msg.receivedAt) ?? parseIsoDate(msg.createdAt);
                      const isOfficial = msg.mailboxAddress === OFFICIAL_COMPANY_MAILBOX;
                      const displayParty =
                        msg.folder === 'sent' || msg.folder === 'drafts'
                          ? `À : ${msg.toEmails[0] || '(aucun destinataire)'}`
                          : msg.fromName || msg.fromEmail;

                      return (
                        <div
                          key={msg.id}
                          onClick={() => setSelectedMessageId(msg.id)}
                          className={`group flex cursor-pointer items-start gap-2.5 px-3.5 py-3 transition-colors ${
                            isSelected
                              ? 'bg-[#0E3F1E] text-white'
                              : !msg.isRead && msg.folder === 'inbox'
                                ? 'bg-white text-[#0E3F1E] hover:bg-[#E6EFE0]'
                                : 'bg-[#F4F8EF]/70 text-[#2C473A] hover:bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleToggleImportant(msg);
                            }}
                            aria-label={
                              msg.isImportant
                                ? 'Retirer des messages importants'
                                : 'Marquer comme important'
                            }
                            className={`mt-0.5 shrink-0 ${
                              msg.isImportant
                                ? 'text-amber-500'
                                : isSelected
                                  ? 'text-white/50 hover:text-white'
                                  : 'text-[#4B6659]/50 hover:text-amber-500'
                            }`}
                          >
                            <Star
                              className="h-4 w-4"
                              fill={msg.isImportant ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={`truncate text-xs ${
                                  !msg.isRead && msg.folder === 'inbox'
                                    ? 'font-bold'
                                    : 'font-semibold'
                                }`}
                              >
                                {displayParty}
                              </p>
                              <span
                                className={`shrink-0 text-[10px] tabular-nums ${
                                  isSelected ? 'text-white/75' : 'text-[#4B6659]'
                                }`}
                              >
                                {dateVal
                                  ? new Intl.DateTimeFormat('fr-FR', {
                                      day: '2-digit',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    }).format(dateVal)
                                  : ''}
                              </span>
                            </div>

                            <div className="mt-0.5 flex items-center gap-1.5">
                              {isOfficial && (
                                <span
                                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                    isSelected
                                      ? 'bg-[#59A92C] text-white'
                                      : 'bg-[#DCEAD4] text-[#0E3F1E]'
                                  }`}
                                >
                                  contact@
                                </span>
                              )}
                              <p
                                className={`truncate text-xs ${
                                  !msg.isRead && msg.folder === 'inbox' ? 'font-bold' : 'font-medium'
                                }`}
                              >
                                {msg.subject || '(Sans objet)'}
                              </p>
                              {msg.attachmentCount > 0 && (
                                <Paperclip
                                  className="h-3 w-3 shrink-0 opacity-75"
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <p
                              className={`mt-0.5 truncate text-[11px] ${
                                isSelected ? 'text-white/75' : 'text-[#4B6659]'
                              }`}
                            >
                              {msg.snippet || '(Aucun contenu)'}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Reading Pane */}
              <section
                aria-label="Lecture du message"
                className={`flex min-w-0 flex-1 flex-col bg-white ${
                  selectedMessage ? 'flex' : 'hidden lg:flex'
                }`}
              >
                {selectedMessage ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E3F1E]/10 bg-[#F4F8EF] px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedMessageId(null)}
                          aria-label="Retour à la liste"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0E3F1E]/15 bg-white text-[#0E3F1E] hover:bg-[#E6EFE0] lg:hidden"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        </button>

                        {selectedMessage.folder === 'drafts' && (
                          <button
                            type="button"
                            onClick={() => openDraftInCompose(selectedMessage)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0E3F1E] px-3 text-xs font-semibold text-white hover:bg-[#165229]"
                          >
                            <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reprendre le brouillon</span>
                          </button>
                        )}

                        {selectedMessage.folder !== 'drafts' && (
                          <>
                            <button
                              type="button"
                              onClick={() => openReplyCompose(selectedMessage, false)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-2.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E6EFE0]"
                            >
                              <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Répondre</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openReplyCompose(selectedMessage, true)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-2.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E6EFE0]"
                            >
                              <ReplyAll className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Répondre à tous</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openForwardCompose(selectedMessage)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0E3F1E]/15 bg-white px-2.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E6EFE0]"
                            >
                              <Forward className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Transférer</span>
                            </button>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleImportant(selectedMessage)}
                          title={selectedMessage.isImportant ? 'Retirer important' : 'Important'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0E3F1E]/15 bg-white text-amber-500 hover:bg-[#E6EFE0]"
                        >
                          <Star
                            className="h-4 w-4"
                            fill={selectedMessage.isImportant ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>

                        {selectedMessage.folder !== 'drafts' && (
                          <button
                            type="button"
                            onClick={() => void handleToggleRead(selectedMessage)}
                            title={
                              selectedMessage.isRead
                                ? 'Marquer comme non lu'
                                : 'Marquer comme lu'
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0E3F1E]/15 bg-white text-[#0E3F1E] hover:bg-[#E6EFE0]"
                          >
                            {selectedMessage.isRead ? (
                              <Mail className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <MailOpen className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        )}

                        {selectedMessage.folder === 'trash' ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                void handleMoveToTrashOrRestore(
                                  selectedMessage,
                                  selectedMessage.direction === 'inbound' ? 'inbox' : 'sent',
                                )
                              }
                              title="Restaurer"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0E3F1E]/15 bg-white px-2.5 text-xs font-semibold text-[#0E3F1E] hover:bg-[#E6EFE0]"
                            >
                              <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Restaurer</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteForever(selectedMessage)}
                              title="Supprimer définitivement"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Supprimer</span>
                            </button>
                          </>
                        ) : selectedMessage.folder === 'drafts' ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteForever(selectedMessage)}
                            title="Supprimer le brouillon"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Supprimer</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              void handleMoveToTrashOrRestore(selectedMessage, 'trash')
                            }
                            title="Mettre à la corbeille"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#0E3F1E]/15 bg-white text-[#0E3F1E] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#DCEAD4] px-2.5 py-1 text-[11px] font-bold text-[#0E3F1E]">
                          Boîte : {selectedMessage.mailboxAddress}
                        </span>
                        <span className="text-xs text-[#4B6659]">
                          {formatMailDateTime(
                            parseIsoDate(selectedMessage.receivedAt) ??
                              parseIsoDate(selectedMessage.createdAt),
                          )}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold text-[#0E3F1E] sm:text-2xl">
                        {selectedMessage.subject || '(Sans objet)'}
                      </h3>

                      <div className="mt-4 rounded-2xl border border-[#0E3F1E]/10 bg-[#F4F8EF] p-4 text-xs text-[#2C473A]">
                        <p>
                          <span className="font-bold text-[#0E3F1E]">De : </span>
                          {selectedMessage.fromName
                            ? `${selectedMessage.fromName} <${selectedMessage.fromEmail}>`
                            : selectedMessage.fromEmail}
                        </p>
                        <p className="mt-1">
                          <span className="font-bold text-[#0E3F1E]">À : </span>
                          {selectedMessage.toEmails.join(', ') || '(aucun destinataire)'}
                        </p>
                        {selectedMessage.ccEmails.length > 0 && (
                          <p className="mt-1">
                            <span className="font-bold text-[#0E3F1E]">Cc : </span>
                            {selectedMessage.ccEmails.join(', ')}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#11241C]">
                        {selectedMessage.textBody || '(Message vide)'}
                      </div>

                      {(attachmentsLoading || messageAttachments.length > 0) && (
                        <div className="mt-8 border-t border-[#0E3F1E]/12 pt-5">
                          <p className="text-xs font-bold tracking-wider text-[#3A7D23] uppercase">
                            Pièces jointes ({messageAttachments.length})
                          </p>
                          {attachmentsLoading ? (
                            <p className="mt-2 text-xs text-[#4B6659]">
                              Chargement des pièces jointes...
                            </p>
                          ) : (
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                              {messageAttachments.map((att) => (
                                <div
                                  key={att.id}
                                  className="flex flex-col overflow-hidden rounded-2xl border border-[#0E3F1E]/15 bg-[#F4F8EF]"
                                >
                                  {att.storageType === 'inline' &&
                                    isImageAttachmentType(att.mimeType) &&
                                    att.dataUrl && (
                                      <img
                                        src={att.dataUrl}
                                        alt={att.fileName}
                                        className="max-h-48 w-full bg-white object-contain"
                                      />
                                    )}
                                  <div className="flex items-center justify-between gap-2 p-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <FileText
                                        className="h-4 w-4 shrink-0 text-[#3A7D23]"
                                        aria-hidden="true"
                                      />
                                      <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-[#0E3F1E]">
                                          {att.fileName}
                                        </p>
                                        <p className="text-[11px] text-[#4B6659]">
                                          {formatAttachmentSize(att.size)}
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      disabled={downloadingAttachmentId === att.id}
                                      onClick={() => void handleDownloadAttachment(att)}
                                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#0E3F1E] px-2.5 text-xs font-semibold text-white hover:bg-[#165229] disabled:opacity-60"
                                    >
                                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>
                                        {downloadingAttachmentId === att.id ? '...' : 'Télécharger'}
                                      </span>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4E8] text-[#3A7D23]">
                      <MailOpen className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-display text-lg font-bold text-[#0E3F1E]">
                      Sélectionnez un e-mail pour le lire
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-[#4B6659]">
                      Consultez votre boîte personnelle ({currentStaff.email}) ou la boîte
                      officielle ({OFFICIAL_COMPANY_MAILBOX}), ou rédigez un nouveau message.
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}
        </MailErrorBoundary>

        {/* Compose / Reply / Forward Overlay */}
        {isComposeOpen && currentStaff && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Rédiger un e-mail"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#061E0E]/65 p-2 backdrop-blur-xs sm:p-4"
          >
            <form
              onSubmit={(e) => void handleSendRealEmailSubmit(e)}
              className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#0E3F1E]/20 bg-[#F4F8EF] shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between bg-[#0E3F1E] px-5 py-3 text-white">
                <p className="font-display text-sm font-bold">
                  {editingDraftId ? 'Modifier le brouillon' : 'Nouveau message professionnel'}
                </p>
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  aria-label="Fermer la fenêtre de rédaction"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
                {!backendHealth?.connected && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
                    <strong>Mode préparation :</strong> l’envoi réel nécessite la configuration de
                    Cloudflare D1, Resend et des enregistrements DNS de{' '}
                    <code>greenhandcoopca.com</code>.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#0E3F1E]">
                    Expéditeur (De)
                  </label>
                  <select
                    value={composeFromAddress}
                    onChange={(e) => setComposeFromAddress(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-xs font-semibold text-[#0E3F1E]"
                  >
                    <option value={currentStaff.email}>
                      {currentStaff.roleLabel} — {currentStaff.email}
                    </option>
                    <option value={OFFICIAL_COMPANY_MAILBOX}>
                      Adresse officielle — {OFFICIAL_COMPANY_MAILBOX}
                    </option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="compose-to"
                      className="block text-xs font-semibold text-[#0E3F1E]"
                    >
                      Destinataire(s) (À)
                    </label>
                    {!showCcField && (
                      <button
                        type="button"
                        onClick={() => setShowCcField(true)}
                        className="text-xs font-semibold text-[#3A7D23] hover:underline"
                      >
                        + Ajouter Cc
                      </button>
                    )}
                  </div>
                  <input
                    id="compose-to"
                    type="text"
                    value={composeToInput}
                    onChange={(e) => setComposeToInput(e.target.value)}
                    placeholder="client@exemple.com (séparez par des virgules si plusieurs)"
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-sm text-[#0E3F1E]"
                  />
                </div>

                {showCcField && (
                  <div>
                    <label
                      htmlFor="compose-cc"
                      className="block text-xs font-semibold text-[#0E3F1E]"
                    >
                      Copie (Cc)
                    </label>
                    <input
                      id="compose-cc"
                      type="text"
                      value={composeCcInput}
                      onChange={(e) => setComposeCcInput(e.target.value)}
                      placeholder="copie@exemple.com"
                      className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-sm text-[#0E3F1E]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="compose-subject"
                    className="block text-xs font-semibold text-[#0E3F1E]"
                  >
                    Objet
                  </label>
                  <input
                    id="compose-subject"
                    type="text"
                    maxLength={240}
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    placeholder="Objet de l’e-mail"
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-sm text-[#0E3F1E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="compose-body"
                    className="block text-xs font-semibold text-[#0E3F1E]"
                  >
                    Message
                  </label>
                  <textarea
                    id="compose-body"
                    rows={8}
                    maxLength={20000}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder="Rédigez votre e-mail..."
                    className="mt-1 block w-full resize-y rounded-xl border border-[#0E3F1E]/20 bg-white p-3 text-sm text-[#0E3F1E]"
                  />
                </div>

                {composeAttachments.length > 0 && (
                  <div className="space-y-1.5">
                    {composeAttachments.map((att, idx) => (
                      <div
                        key={`${att.fileName}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#0E3F1E]/15 bg-white px-3 py-2 text-xs"
                      >
                        <span className="truncate font-semibold text-[#0E3F1E]">
                          {att.fileName} ({formatAttachmentSize(att.size)})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setComposeAttachments((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Retirer ${att.fileName}`}
                          className="text-[#4B6659] hover:text-red-700"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {composeError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                  >
                    {composeError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0E3F1E]/12 bg-white px-4 py-3">
                <div className="flex items-center gap-2">
                  <input
                    ref={composeFileInputRef}
                    type="file"
                    multiple
                    accept={ACCEPT_ATTACHMENT_INPUT}
                    onChange={(e) => void handleComposeAttachmentPick(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => composeFileInputRef.current?.click()}
                    disabled={preparingAttachment || sendingEmail}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#0E3F1E]/20 bg-[#F4F8EF] px-3 text-xs font-semibold text-[#0E3F1E] hover:bg-[#DCEAD4]"
                  >
                    <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{preparingAttachment ? 'Ajout...' : 'Pièce jointe'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleSaveDraft()}
                    disabled={savingDraft || sendingEmail}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-xs font-semibold text-[#0E3F1E] hover:bg-[#F4F8EF]"
                  >
                    <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{savingDraft ? 'Sauvegarde...' : 'Brouillon'}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={sendingEmail || preparingAttachment}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-5 text-xs font-bold text-white shadow-xs hover:from-[#65BC34] hover:to-[#134F27] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sendingEmail ? 'Envoi réel...' : 'Envoyer'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Team Access Provisioning Modal (Directeur / Directrice only) */}
        {showTeamModal && session?.user.isAdmin && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Gestion des accès de l'équipe"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#061E0E]/70 p-4 backdrop-blur-xs"
          >
            <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-[#0E3F1E]/20 bg-[#F4F8EF] p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                  Accès de l’équipe (Cloudflare D1)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  aria-label="Fermer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#DCEAD4]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-1 text-xs text-[#3D594B]">
                Définissez ou réinitialisez le mot de passe provisoire d’un poste. Chaque membre
                devra choisir son mot de passe personnel dès sa première connexion.
              </p>

              <div className="mt-4 space-y-2">
                {teamLoading ? (
                  <p className="text-xs text-[#4B6659]">Chargement des comptes...</p>
                ) : (
                  teamAccounts.map((acc) => (
                    <div
                      key={acc.email}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#0E3F1E]/12 bg-white px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#0E3F1E]">{acc.roleLabel}</p>
                        <p className="truncate text-[#4B6659]">{acc.email}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          !acc.activated
                            ? 'bg-amber-100 text-amber-900'
                            : acc.passwordChanged
                              ? 'bg-[#DCEAD4] text-[#0E3F1E]'
                              : 'bg-blue-100 text-blue-900'
                        }`}
                      >
                        {!acc.activated
                          ? 'Non activé'
                          : acc.passwordChanged
                            ? 'Mot de passe personnel'
                            : 'Mot de passe provisoire'}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={(e) => void handleProvisionTeamSubmit(e)}
                className="mt-5 space-y-3 border-t border-[#0E3F1E]/12 pt-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#0E3F1E]">
                    Poste à activer ou réinitialiser
                  </label>
                  <select
                    value={teamTargetEmail}
                    onChange={(e) => setTeamTargetEmail(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-xs font-semibold text-[#0E3F1E]"
                  >
                    {teamAccounts
                      .filter((a) => a.email !== session.user.email)
                      .map((a) => (
                        <option key={a.email} value={a.email}>
                          {a.roleLabel} — {a.email}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="team-temp-pwd"
                    className="block text-xs font-semibold text-[#0E3F1E]"
                  >
                    Mot de passe provisoire (8 caractères min.)
                  </label>
                  <input
                    id="team-temp-pwd"
                    type="password"
                    required
                    minLength={8}
                    value={teamTempPassword}
                    onChange={(e) => setTeamTempPassword(e.target.value)}
                    placeholder="Mot de passe provisoire à transmettre"
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 text-sm text-[#0E3F1E]"
                  />
                </div>

                {teamError && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                    {teamError}
                  </p>
                )}
                {teamSuccess && (
                  <p className="rounded-xl bg-[#DCEAD4] px-3 py-2 text-xs font-semibold text-[#0E3F1E]">
                    {teamSuccess}
                  </p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTeamModal(false)}
                    className="min-h-10 rounded-xl border border-[#0E3F1E]/20 bg-white px-4 text-xs font-semibold text-[#0E3F1E]"
                  >
                    Fermer
                  </button>
                  <button
                    type="submit"
                    disabled={teamSaving || !teamTargetEmail}
                    className="min-h-10 rounded-xl bg-[#0E3F1E] px-4 text-xs font-semibold text-white hover:bg-[#165229] disabled:opacity-60"
                  >
                    {teamSaving ? 'Enregistrement...' : 'Enregistrer l’accès'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Cloudflare D1 & Resend Setup Guide Modal (zero Firebase) */}
        {showSetupGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Configuration 100 % Cloudflare et Resend"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#061E0E]/70 p-4 backdrop-blur-xs"
          >
            <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-[#0E3F1E]/20 bg-[#F4F8EF] p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                  Configuration 100 % Cloudflare + Resend (sans Firebase)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowSetupGuide(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#DCEAD4]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#2C473A]">
                <div className="rounded-xl border border-[#0E3F1E]/15 bg-white p-3 space-y-1">
                  <p>
                    <strong>État actuel :</strong>{' '}
                    {backendHealth?.connected
                      ? 'Base Cloudflare D1 et Resend opérationnels.'
                      : backendHealth?.reason || 'En attente de configuration Cloudflare / Resend.'}
                  </p>
                  <p className="text-[11px] text-[#4B6659]">
                    D1 : {backendHealth?.dbConfigured ? 'Connectée' : 'En attente'} · Resend :{' '}
                    {backendHealth?.resendConfigured ? 'Configuré' : 'En attente'} · R2 :{' '}
                    {backendHealth?.r2Configured ? 'Actif' : 'Optionnel'}
                  </p>
                </div>

                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    <strong>Base Cloudflare D1</strong> (dossier <code>cloudflare-mail-worker</code>) :
                    créez la base <code>greenhand-mail-db</code> (<code>wrangler d1 create</code>),
                    renseignez son <code>database_id</code> dans <code>wrangler.toml</code> et
                    exécutez <code>schema.sql</code>.
                  </li>
                  <li>
                    <strong>Secrets du Worker</strong> : exécutez{' '}
                    <code>wrangler secret put RESEND_API_KEY</code> et{' '}
                    <code>wrangler secret put SESSION_SECRET</code>, puis <code>npm run deploy</code>.
                  </li>
                  <li>
                    <strong>Resend & Cloudflare DNS</strong> : vérifiez{' '}
                    <code>greenhandcoopca.com</code> dans Resend (DKIM + SPF d’envoi), activez{' '}
                    <strong>Email Routing</strong> dans Cloudflare (MX + SPF de réception),
                    ajoutez <code>_dmarc</code>, puis routez les 5 adresses (<code>directeur@</code>,{' '}
                    <code>directrice@</code>, <code>assistante@</code>, <code>graphiste@</code>,{' '}
                    <code>contact@</code>) vers ce Worker.
                  </li>
                  <li>
                    <strong>Liaison au site</strong> : renseignez <code>VITE_MAIL_API_URL</code>{' '}
                    avec l’URL du Worker déployé puis redéployez le site.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Voluntary Change-Password Modal */}
        {showChangePasswordModal && session && currentStaff && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Modifier votre mot de passe"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#061E0E]/65 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-2xl border border-[#0E3F1E]/20 bg-[#F4F8EF] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[#0E3F1E]">
                  Modifier mon mot de passe
                </h3>
                <button
                  type="button"
                  onClick={() => setShowChangePasswordModal(false)}
                  aria-label="Fermer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0E3F1E] hover:bg-[#DCEAD4]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <form
                onSubmit={(e) => void handlePasswordChangeSubmit(e, false)}
                className="mt-4 space-y-3.5"
              >
                <div>
                  <label
                    htmlFor="change-current-pwd"
                    className="block text-xs font-semibold text-[#0E3F1E]"
                  >
                    Mot de passe actuel
                  </label>
                  <input
                    id="change-current-pwd"
                    type="password"
                    required
                    value={currentPasswordForChange}
                    onChange={(e) => setCurrentPasswordForChange(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="change-new-pwd"
                    className="block text-xs font-semibold text-[#0E3F1E]"
                  >
                    Nouveau mot de passe (8 caractères min.)
                  </label>
                  <input
                    id="change-new-pwd"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="change-confirm-pwd"
                    className="block text-xs font-semibold text-[#0E3F1E]"
                  >
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    id="change-confirm-pwd"
                    type="password"
                    required
                    minLength={8}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 py-2 text-sm text-[#0E3F1E]"
                  />
                </div>

                {passwordError && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p className="inline-flex w-full items-center gap-1.5 rounded-xl bg-[#DCEAD4] px-3 py-2 text-xs font-semibold text-[#0E3F1E]">
                    <Check className="h-4 w-4 text-[#3A7D23]" aria-hidden="true" />
                    <span>{passwordSuccess}</span>
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowChangePasswordModal(false)}
                    className="min-h-10 rounded-xl border border-[#0E3F1E]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0E3F1E] hover:bg-[#EEF4E8]"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={passwordUpdating}
                    className="min-h-10 rounded-xl bg-[#0E3F1E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#165229] disabled:opacity-60"
                  >
                    {passwordUpdating ? 'Mise à jour...' : 'Valider'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface UseMailSessionOptions {
  isMailOpen: boolean;
}

export function useMailSession({ isMailOpen }: UseMailSessionOptions) {
  // Held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [session, setSession] = useState<MailUserSession | null>(null);
  const [messages, setMessages] = useState<MailMessageRecord[]>([]);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => getSoundPreference());
  const [inAppAlert, setInAppAlert] = useState<InAppMailAlert | null>(null);

  const knownIdsRef = useRef<Set<string>>(new Set());
  const bootstrappedRef = useRef(false);
  const alertTimerRef = useRef<number | null>(null);
  const liveRef = useRef({ isMailOpen, soundEnabled });
  liveRef.current = { isMailOpen, soundEnabled };

  useEffect(() => {
    return () => {
      if (alertTimerRef.current !== null) {
        window.clearTimeout(alertTimerRef.current);
      }
    };
  }, []);

  const refreshMessages = useCallback(async () => {
    if (!session || !session.user.passwordChanged) return;
    try {
      const list = await fetchMailMessages(session.token);

      if (!bootstrappedRef.current) {
        for (const msg of list) knownIdsRef.current.add(msg.id);
        bootstrappedRef.current = true;
      } else {
        for (const msg of list) {
          if (knownIdsRef.current.has(msg.id)) continue;
          knownIdsRef.current.add(msg.id);

          if (msg.direction === 'inbound' && msg.folder === 'inbox' && !msg.isRead) {
            if (liveRef.current.soundEnabled) {
              playNotificationChime();
            }
            setInAppAlert({
              id: msg.id,
              messageId: msg.id,
              mailboxAddress: msg.mailboxAddress,
              senderLabel: msg.fromName || msg.fromEmail,
              subject: msg.subject || '(Sans objet)',
              preview: msg.snippet || '',
            });
            if (alertTimerRef.current !== null) {
              window.clearTimeout(alertTimerRef.current);
            }
            alertTimerRef.current = window.setTimeout(() => {
              setInAppAlert(null);
              alertTimerRef.current = null;
            }, 9000);
          }
        }
      }

      setMessages(list);
    } catch {
      // Non-fatal transient polling error
    }
  }, [session]);

  useEffect(() => {
    if (!session || !session.user.passwordChanged) {
      setMessages([]);
      setInAppAlert(null);
      knownIdsRef.current.clear();
      bootstrappedRef.current = false;
      return;
    }

    void refreshMessages();
    const intervalId = window.setInterval(() => {
      void refreshMessages();
    }, 12000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [session, refreshMessages]);

  const markPasswordChanged = useCallback(() => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            user: { ...prev.user, passwordChanged: true },
          }
        : null,
    );
  }, []);

  const totalUnreadCount = useMemo(
    () => messages.filter((m) => m.folder === 'inbox' && !m.isRead).length,
    [messages],
  );

  const dismissInAppAlert = () => {
    if (alertTimerRef.current !== null) {
      window.clearTimeout(alertTimerRef.current);
      alertTimerRef.current = null;
    }
    setInAppAlert(null);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabledState(next);
    setSoundPreference(next);
    if (next) {
      playNotificationChime();
    }
  };

  return {
    session,
    setSession,
    markPasswordChanged,
    messages,
    refreshMessages,
    totalUnreadCount,
    soundEnabled,
    inAppAlert,
    dismissInAppAlert,
    handleToggleSound,
  };
}
