import {
  Component,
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
  collection,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Paperclip,
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BRAND_LOGO,
  BRAND_NAME,
} from '../data/greenlandContent';
import {
  buildPersonalSubdomainUrl,
  buildPrivateConversationMeta,
  formatChatTimestamp,
  getStaffByEmail,
  getStaffBySlug,
  getStaffFromHostname,
  INTERNAL_STAFF,
  isAuthorizedStaffEmail,
  isProductionGreenhandHost,
  normalizeLoginEmail,
  type StaffMember,
} from '../data/internalChatStaff';
import {
  getSoundPreference,
  playNotificationChime,
  setSoundPreference,
  type InAppMessageAlert,
} from '../lib/notifications';
import {
  ACCEPT_ATTACHMENT_INPUT,
  formatAttachmentSize,
  isImageAttachmentType,
  prepareChatAttachment,
  type ChatAttachmentPayload,
} from '../lib/chatAttachments';

interface EmployeeProfileDoc {
  uid: string;
  email: string;
  roleLabel: string;
  passwordChanged: boolean;
}

export interface ConversationDoc {
  id: string;
  participantEmails: [string, string];
  participantSlugs: [string, string];
  lastMessageText: string;
  lastSenderEmail: string;
  unreadCount0: number;
  unreadCount1: number;
  lastMessageAt: Timestamp | null;
}

interface ChatMessageDoc {
  id: string;
  senderUid: string;
  senderEmail: string;
  senderRole: string;
  text: string;
  attachmentName?: string;
  attachmentType?: string;
  attachmentSize?: number;
  attachmentData?: string;
  createdAt: Timestamp | null;
}

interface InternalChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: ConversationDoc[];
  currentUser: User | null;
  authReady: boolean;
  requestedPeerSlug?: string | null;
  onClearRequestedPeer?: () => void;
  onActivePeerChange?: (peerEmail: string | null) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): void {
  try {
    handleFirestoreError(error, operationType, path);
  } catch {
    // Structured error JSON is logged by handleFirestoreError; caller updates React UI state cleanly.
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ChatErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erreur espace interne:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <p className="font-display text-lg font-bold text-[#0E3F1E]">
            Connexion ou autorisation requise
          </p>
          <p className="mt-2 max-w-md text-sm text-[#2C473A]">
            Une erreur de chargement est survenue. Vérifiez votre connexion et réessayez.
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

export function InternalChatModal({
  isOpen,
  onClose,
  conversations,
  currentUser,
  authReady,
  requestedPeerSlug,
  onClearRequestedPeer,
  onActivePeerChange,
  soundEnabled,
  onToggleSound,
}: InternalChatModalProps) {
  const hostStaff = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const fromHost = getStaffFromHostname(window.location.hostname);
    if (fromHost) return fromHost;
    const spaceParam = new URLSearchParams(window.location.search).get('espace');
    return getStaffBySlug(spaceParam);
  }, []);

  // Login form state (never prefill private staff emails in the UI)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Employee profile (tracks whether initial password has been updated)
  const [profile, setProfile] = useState<EmployeeProfileDoc | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Change-password state (forced first-login OR voluntary change from header)
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [currentPasswordForChange, setCurrentPasswordForChange] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [needsReauthForFirstChange, setNeedsReauthForFirstChange] = useState(false);

  // Active conversation & messages
  const [selectedPeerEmail, setSelectedPeerEmail] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageDoc[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachmentPayload | null>(null);
  const [preparingAttachment, setPreparingAttachment] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [sendError, setSendError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const markingReadRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentStaff = useMemo(
    () => getStaffByEmail(currentUser?.email),
    [currentUser?.email],
  );

  const colleagues = useMemo(
    () =>
      currentStaff
        ? INTERNAL_STAFF.filter((member) => member.email !== currentStaff.email)
        : [],
    [currentStaff],
  );

  // Apply requested peer from notification click / URL query
  useEffect(() => {
    if (!currentStaff || !requestedPeerSlug) return;
    const peer = getStaffBySlug(requestedPeerSlug);
    if (peer && peer.email !== currentStaff.email) {
      setSelectedPeerEmail(peer.email);
    }
    onClearRequestedPeer?.();
  }, [currentStaff, requestedPeerSlug, onClearRequestedPeer]);

  // Sync active peer upward for notification suppression when already viewing that chat
  useEffect(() => {
    onActivePeerChange?.(isOpen ? selectedPeerEmail : null);
  }, [isOpen, selectedPeerEmail, onActivePeerChange]);

  // Ensure default desktop colleague selection once signed in
  useEffect(() => {
    if (!currentStaff) {
      setSelectedPeerEmail(null);
      return;
    }
    if (selectedPeerEmail && selectedPeerEmail !== currentStaff.email) return;
    // On desktop (>= 768px), preselect first colleague for fast access; on mobile let user pick from list
    if (window.innerWidth >= 768 && colleagues.length > 0) {
      setSelectedPeerEmail(colleagues[0].email);
    }
  }, [currentStaff, colleagues, selectedPeerEmail]);

  // Personal subdomain routing after login:
  // Only redirect to personalDomain when the chat is open AND the subdomain resolves over HTTPS;
  // otherwise stay on the current host with ?espace=<slug>#chat-interne so the user is never stranded on NXDOMAIN.
  useEffect(() => {
    if (!isOpen || !authReady || !currentStaff || typeof window === 'undefined') return;
    const currentHost = window.location.hostname.toLowerCase();

    const applySafeQueryFallback = () => {
      const nextParams = new URLSearchParams(window.location.search);
      nextParams.set('espace', currentStaff.slug);
      const nextUrl = `${window.location.pathname}?${nextParams.toString()}#chat-interne`;
      window.history.replaceState(null, '', nextUrl);
    };

    if (currentHost === currentStaff.personalDomain) {
      return;
    }

    // Show the personal space in query/hash right away without leaving the current site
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
          window.location.assign(buildPersonalSubdomainUrl(currentStaff, requestedPeerSlug));
        }
      })
      .catch(() => {
        // Subdomain DNS / custom domain is not configured yet: stay safely on the main domain.
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [authReady, currentStaff, isOpen, requestedPeerSlug]);

  // Load or bootstrap employeeProfiles/{uid}
  useEffect(() => {
    if (!isOpen || !authReady) return;
    if (!currentUser || !currentStaff) {
      setProfile(null);
      return;
    }

    let cancelled = false;
    setProfileLoading(true);
    setProfileError('');

    const profilePath = `employeeProfiles/${currentUser.uid}`;
    const profileRef = doc(db, 'employeeProfiles', currentUser.uid);

    const ensureProfile = async () => {
      try {
        const snap = await getDoc(profileRef);
        if (cancelled) return;
        if (snap.exists()) {
          const data = snap.data() as EmployeeProfileDoc;
          setProfile(data);
        } else {
          const payload = {
            uid: currentUser.uid,
            email: currentStaff.email,
            roleLabel: currentStaff.roleLabel,
            passwordChanged: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, payload);
          if (!cancelled) {
            setProfile({
              uid: currentUser.uid,
              email: currentStaff.email,
              roleLabel: currentStaff.roleLabel,
              passwordChanged: false,
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setProfileError(
            'Impossible de charger votre profil interne. Vérifiez les règles et votre connexion.',
          );
          logFirestoreError(err, OperationType.GET, profilePath);
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    };

    void ensureProfile();

    return () => {
      cancelled = true;
    };
  }, [isOpen, authReady, currentUser, currentStaff]);

  // Build active conversation metadata
  const activeConversationMeta = useMemo(() => {
    if (!currentStaff || !selectedPeerEmail) return null;
    try {
      return buildPrivateConversationMeta(currentStaff.email, selectedPeerEmail);
    } catch {
      return null;
    }
  }, [currentStaff, selectedPeerEmail]);

  const activeConversationDoc = useMemo(() => {
    if (!activeConversationMeta) return undefined;
    return conversations.find((conv) => conv.id === activeConversationMeta.conversationId);
  }, [conversations, activeConversationMeta]);

  // Live subscription to active 1-on-1 messages
  useEffect(() => {
    if (!isOpen || !authReady || !currentUser || !currentStaff || !profile?.passwordChanged) {
      setMessages([]);
      return;
    }
    if (!activeConversationMeta || !activeConversationDoc) {
      setMessages([]);
      setMessagesLoading(false);
      return;
    }

    setMessagesLoading(true);
    setMessagesError('');
    const msgPath = `conversations/${activeConversationMeta.conversationId}/messages`;
    const msgQuery = query(
      collection(db, 'conversations', activeConversationMeta.conversationId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      msgQuery,
      (snapshot) => {
        const nextMessages: ChatMessageDoc[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            senderUid: String(d.senderUid ?? ''),
            senderEmail: String(d.senderEmail ?? ''),
            senderRole: String(d.senderRole ?? ''),
            text: String(d.text ?? ''),
            attachmentName: typeof d.attachmentName === 'string' ? d.attachmentName : undefined,
            attachmentType: typeof d.attachmentType === 'string' ? d.attachmentType : undefined,
            attachmentSize: typeof d.attachmentSize === 'number' ? d.attachmentSize : undefined,
            attachmentData: typeof d.attachmentData === 'string' ? d.attachmentData : undefined,
            createdAt: (d.createdAt as Timestamp | null) ?? null,
          };
        });
        setMessages(nextMessages);
        setMessagesError('');
        setMessagesLoading(false);
      },
      (err) => {
        setMessagesLoading(false);
        setMessagesError('Impossible de charger les messages de cette conversation.');
        logFirestoreError(err, OperationType.LIST, msgPath);
      },
    );

    return unsubscribe;
  }, [
    isOpen,
    authReady,
    currentUser,
    currentStaff,
    profile?.passwordChanged,
    activeConversationMeta,
    activeConversationDoc?.id,
  ]);

  // Scroll to bottom when new messages appear
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, selectedPeerEmail]);

  // Automatically clear unread counter for the open conversation
  useEffect(() => {
    if (!isOpen || !currentStaff || !activeConversationDoc || !profile?.passwordChanged) return;

    const myIdx = activeConversationDoc.participantEmails.indexOf(currentStaff.email);
    if (myIdx === -1) return;

    const myUnread = myIdx === 0 ? activeConversationDoc.unreadCount0 : activeConversationDoc.unreadCount1;
    if (myUnread <= 0) {
      if (markingReadRef.current === activeConversationDoc.id) {
        markingReadRef.current = null;
      }
      return;
    }

    if (markingReadRef.current === activeConversationDoc.id) return;
    markingReadRef.current = activeConversationDoc.id;

    const convRef = doc(db, 'conversations', activeConversationDoc.id);
    const convPath = `conversations/${activeConversationDoc.id}`;
    const updatePayload =
      myIdx === 0
        ? { unreadCount0: 0, updatedAt: serverTimestamp() }
        : { unreadCount1: 0, updatedAt: serverTimestamp() };

    void updateDoc(convRef, updatePayload).catch((err) => {
      markingReadRef.current = null;
      logFirestoreError(err, OperationType.UPDATE, convPath);
    });
  }, [isOpen, currentStaff, activeConversationDoc, profile?.passwordChanged]);

  // Close modal with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showChangePasswordModal) {
          setShowChangePasswordModal(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showChangePasswordModal, onClose]);

  const handleLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError('');

    const normalizedEmail = normalizeLoginEmail(loginEmail);
    if (!isAuthorizedStaffEmail(normalizedEmail)) {
      setLoginError('Cet identifiant ne fait pas partie des quatre comptes internes autorisés.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Veuillez saisir votre mot de passe.');
      return;
    }

    setLoginLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, loginPassword);
      if (!isAuthorizedStaffEmail(credential.user.email)) {
        await signOut(auth);
        setLoginError('Accès refusé : compte non autorisé.');
        return;
      }
      setLoginPassword('');
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/operation-not-allowed') {
        setLoginError(
          'Connexion désactivée dans Firebase : activez « Adresse e-mail / Mot de passe » (Authentication > Sign-in method) dans la console Firebase du projet et ajoutez les 4 utilisateurs.',
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setLoginError('Identifiant ou mot de passe incorrect.');
      } else if (code === 'auth/too-many-requests') {
        setLoginError('Trop de tentatives. Veuillez patienter quelques instants avant de réessayer.');
      } else {
        setLoginError('Connexion impossible pour le moment. Vérifiez votre accès.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handlePasswordChangeSubmit = async (e: FormEvent<HTMLFormElement>, isForcedFirstLogin: boolean) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentUser || !currentStaff) return;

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
      if (!isForcedFirstLogin || needsReauthForFirstChange) {
        if (!currentPasswordForChange) {
          setPasswordError('Veuillez saisir votre mot de passe actuel.');
          setPasswordUpdating(false);
          return;
        }
        const credential = EmailAuthProvider.credential(currentStaff.email, currentPasswordForChange);
        await reauthenticateWithCredential(currentUser, credential);
      }

      await updatePassword(currentUser, newPassword);

      const profilePath = `employeeProfiles/${currentUser.uid}`;
      try {
        await updateDoc(doc(db, 'employeeProfiles', currentUser.uid), {
          passwordChanged: true,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, profilePath);
        setPasswordError('Mot de passe modifié, mais impossible de mettre à jour le profil. Réessayez.');
        setPasswordUpdating(false);
        return;
      }

      setProfile((prev) => (prev ? { ...prev, passwordChanged: true } : prev));
      setCurrentPasswordForChange('');
      setNewPassword('');
      setConfirmNewPassword('');
      setNeedsReauthForFirstChange(false);
      setPasswordSuccess('Mot de passe mis à jour avec succès.');
      if (!isForcedFirstLogin) {
        window.setTimeout(() => {
          setShowChangePasswordModal(false);
          setPasswordSuccess('');
        }, 1200);
      }
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        setNeedsReauthForFirstChange(true);
        setPasswordError('Pour confirmer ce changement, veuillez ressaisir votre mot de passe actuel.');
      } else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setPasswordError('Le mot de passe actuel saisi est incorrect.');
      } else if (code === 'auth/weak-password') {
        setPasswordError('Choisissez un mot de passe plus robuste (au moins 8 caractères).');
      } else {
        setPasswordError('Impossible de mettre à jour le mot de passe pour le moment.');
      }
    } finally {
      setPasswordUpdating(false);
    }
  };

  const handleAttachmentSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setSendError('');
    setPreparingAttachment(true);
    try {
      const prepared = await prepareChatAttachment(file);
      setPendingAttachment(prepared);
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : 'Impossible de joindre ce fichier.',
      );
    } finally {
      setPreparingAttachment(false);
    }
  };

  const handleSendMessage = async (e?: FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    if (
      !currentUser ||
      !currentStaff ||
      !activeConversationMeta ||
      sendingMessage ||
      preparingAttachment
    ) {
      return;
    }

    const trimmed = draftMessage.trim();
    if (!trimmed && !pendingAttachment) return;
    if (trimmed.length > 2000) {
      setSendError('Un message ne peut pas dépasser 2 000 caractères.');
      return;
    }

    setSendingMessage(true);
    setSendError('');

    const convId = activeConversationMeta.conversationId;
    const convRef = doc(db, 'conversations', convId);
    const msgRef = doc(collection(db, 'conversations', convId, 'messages'));
    const rawPreview = pendingAttachment
      ? trimmed
        ? `📎 ${pendingAttachment.attachmentName} · ${trimmed}`
        : `📎 ${pendingAttachment.attachmentName}`
      : trimmed;
    const preview = rawPreview.length > 200 ? `${rawPreview.slice(0, 197)}...` : rawPreview;
    const myIdx = activeConversationMeta.participantEmails.indexOf(currentStaff.email);

    try {
      const batch = writeBatch(db);

      if (activeConversationDoc) {
        batch.update(convRef, {
          lastMessageText: preview,
          lastSenderEmail: currentStaff.email,
          lastMessageAt: serverTimestamp(),
          unreadCount0: myIdx === 0 ? 0 : increment(1),
          unreadCount1: myIdx === 1 ? 0 : increment(1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(convRef, {
          participantEmails: activeConversationMeta.participantEmails,
          participantSlugs: activeConversationMeta.participantSlugs,
          lastMessageText: preview,
          lastSenderEmail: currentStaff.email,
          unreadCount0: myIdx === 0 ? 0 : 1,
          unreadCount1: myIdx === 1 ? 0 : 1,
          lastMessageAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      batch.set(msgRef, {
        senderUid: currentUser.uid,
        senderEmail: currentStaff.email,
        senderRole: currentStaff.roleLabel,
        text: trimmed,
        ...(pendingAttachment
          ? {
              attachmentName: pendingAttachment.attachmentName,
              attachmentType: pendingAttachment.attachmentType,
              attachmentSize: pendingAttachment.attachmentSize,
              attachmentData: pendingAttachment.attachmentData,
            }
          : {}),
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setDraftMessage('');
      setPendingAttachment(null);
    } catch (err) {
      setSendError('L’envoi du message a échoué. Vérifiez votre connexion.');
      logFirestoreError(err, OperationType.WRITE, `conversations/${convId}/messages`);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleLogout = async () => {
    setProfile(null);
    setMessages([]);
    setSelectedPeerEmail(null);
    setPendingAttachment(null);
    setDraftMessage('');
    setShowChangePasswordModal(false);
    await signOut(auth);
  };

  const getConversationForColleague = (peerEmail: string): ConversationDoc | undefined => {
    if (!currentStaff) return undefined;
    const meta = buildPrivateConversationMeta(currentStaff.email, peerEmail);
    return conversations.find((conv) => conv.id === meta.conversationId);
  };

  const selectedPeer: StaffMember | undefined = useMemo(
    () => (selectedPeerEmail ? getStaffByEmail(selectedPeerEmail) : undefined),
    [selectedPeerEmail],
  );

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Espace de discussion interne ${BRAND_NAME}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061E0E]/80 p-0 backdrop-blur-sm sm:p-4 lg:p-6"
    >
      <div className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden bg-[#EEF4E8] text-[#0E3F1E] shadow-2xl sm:h-[90vh] sm:rounded-3xl sm:border sm:border-[#0E3F1E]/20">
        {/* Top Workspace Header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#0E3F1E]/15 bg-[#0E3F1E] px-4 py-3 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={BRAND_LOGO}
              alt={`Logo ${BRAND_NAME}`}
              className="h-9 w-auto shrink-0 rounded-lg bg-[#EEF4E8] p-1 object-contain"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold tracking-tight text-white sm:text-base">
                Discussion interne · {BRAND_NAME}
              </p>
              <p className="flex items-center gap-1.5 truncate text-xs text-[#CBE86B]">
                {currentStaff ? (
                  <>
                    <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {typeof window !== 'undefined' &&
                      window.location.hostname.toLowerCase() === currentStaff.personalDomain
                        ? `${currentStaff.roleLabel} · ${currentStaff.personalDomain}`
                        : `${currentStaff.roleLabel} · Espace interne (${currentStaff.slug})`}
                    </span>
                  </>
                ) : hostStaff ? (
                  <>
                    <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Espace {hostStaff.roleLabel} · {hostStaff.personalDomain}
                    </span>
                  </>
                ) : (
                  'Accès réservé aux collaborateurs'
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {currentStaff && profile?.passwordChanged && (
              <>

                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={soundEnabled}
                  aria-label={soundEnabled ? 'Désactiver le son' : 'Activer le son'}
                  title={soundEnabled ? 'Sonnerie activée (cliquer pour couper)' : 'Sonnerie coupée'}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
                  )}
                  <span className="hidden lg:inline">{soundEnabled ? 'Son' : 'Muet'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPasswordError('');
                    setPasswordSuccess('');
                    setShowChangePasswordModal(true);
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                  <span className="hidden xl:inline">Mot de passe</span>
                </button>
              </>
            )}

            {currentStaff && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3"
              >
                <LogOut className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              title="Fermer l’espace interne et revenir au site"
              aria-label="Fermer l’espace interne et revenir au site"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-[#082312] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#59A92C]"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Site</span>
            </button>
          </div>
        </header>

        <ChatErrorBoundary onReset={() => setProfileError('')}>
          {/* Gate 1: Auth loading */}
          {!authReady ? (
            <div className="flex flex-1 items-center justify-center p-8 text-sm font-medium text-[#2C473A]">
              Initialisation de l’espace interne...
            </div>
          ) : !currentUser || !currentStaff ? (
            /* Gate 2: Login Screen */
            <div className="flex flex-1 justify-center overflow-y-auto p-4 sm:p-6">
              <div className="my-auto w-full max-w-md rounded-3xl border border-[#0E3F1E]/15 bg-[#F4F8EF] p-5 shadow-md sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white shadow-sm">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0E3F1E]">
                      Connexion employé
                    </h2>
                    <p className="text-xs text-[#3D594B]">
                      Messagerie privée réservée aux quatre postes internes
                    </p>
                  </div>
                </div>

                <form onSubmit={(e) => void handleLoginSubmit(e)} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="internal-chat-email"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Identifiant de connexion
                    </label>
                    <input
                      id="internal-chat-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Saisissez votre identifiant interne"
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="internal-chat-password"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Mot de passe
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="internal-chat-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Votre mot de passe"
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
                    <span>{loginLoading ? 'Connexion...' : 'Accéder à la discussion'}</span>
                  </button>
                </form>
              </div>
            </div>
          ) : profileLoading ? (
            <div className="flex flex-1 items-center justify-center p-8 text-sm font-medium text-[#2C473A]">
              Chargement du profil sécurisé...
            </div>
          ) : profileError ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <p className="text-sm font-medium text-red-800">{profileError}</p>
            </div>
          ) : !profile?.passwordChanged ? (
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
                      Remplacez votre mot de passe initial pour sécuriser votre compte
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => void handlePasswordChangeSubmit(e, true)}
                  className="mt-6 space-y-4"
                >
                  {needsReauthForFirstChange && (
                    <div>
                      <label
                        htmlFor="first-current-password"
                        className="block text-sm font-semibold text-[#0E3F1E]"
                      >
                        Mot de passe initial actuel
                      </label>
                      <input
                        id="first-current-password"
                        type="password"
                        required
                        value={currentPasswordForChange}
                        onChange={(e) => setCurrentPasswordForChange(e.target.value)}
                        className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
                      />
                    </div>
                  )}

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
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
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
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3.5 py-2.5 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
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
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27] disabled:opacity-60"
                  >
                    <span>
                      {passwordUpdating
                        ? 'Enregistrement...'
                        : 'Enregistrer et ouvrir le chat'}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Gate 4: Active 2-Pane Internal Chat Workspace */
            <div className="flex min-h-0 flex-1 overflow-hidden">
              {/* Colleagues Sidebar */}
              <aside
                aria-label="Liste des collaborateurs"
                className={`flex w-full shrink-0 flex-col border-r border-[#0E3F1E]/12 bg-[#E6EFE0] md:w-80 ${
                  selectedPeer ? 'hidden md:flex' : 'flex'
                }`}
              >
                <div className="border-b border-[#0E3F1E]/10 px-4 py-3.5">
                  <p className="text-xs font-semibold tracking-wider text-[#3A7D23] uppercase">
                    Collaborateurs ({colleagues.length})
                  </p>
                  <p className="mt-0.5 text-xs text-[#3D594B]">
                    Discussions privées entre deux personnes
                  </p>
                </div>

                <div className="flex-1 space-y-1 overflow-y-auto p-2.5">
                  {colleagues.map((colleague) => {
                    const conv = getConversationForColleague(colleague.email);
                    const myIdx = conv
                      ? conv.participantEmails.indexOf(currentStaff.email)
                      : -1;
                    const unreadCount =
                      conv && myIdx !== -1
                        ? myIdx === 0
                          ? conv.unreadCount0
                          : conv.unreadCount1
                        : 0;
                    const isSelected = selectedPeer?.email === colleague.email;
                    const lastDate = conv?.lastMessageAt ? conv.lastMessageAt.toDate() : null;

                    return (
                      <button
                        key={colleague.slug}
                        type="button"
                        onClick={() => setSelectedPeerEmail(colleague.email)}
                        className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all ${
                          isSelected
                            ? 'bg-[#0E3F1E] text-white shadow-sm'
                            : 'bg-[#F4F8EF]/85 text-[#0E3F1E] hover:bg-white'
                        }`}
                      >
                        <span
                          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${
                            isSelected
                              ? 'bg-[#59A92C] text-white'
                              : 'bg-[#DCEAD4] text-[#0E3F1E]'
                          }`}
                        >
                          {colleague.initials}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate font-display text-sm font-bold">
                              {colleague.roleLabel}
                            </p>
                            {lastDate && (
                              <span
                                className={`shrink-0 text-[11px] tabular-nums ${
                                  isSelected ? 'text-white/75' : 'text-[#4B6659]'
                                }`}
                              >
                                {new Intl.DateTimeFormat('fr-FR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                }).format(lastDate)}
                              </span>
                            )}
                          </div>

                          <div className="mt-0.5 flex items-center justify-between gap-2">
                            <p
                              className={`truncate text-xs ${
                                unreadCount > 0 && !isSelected
                                  ? 'font-semibold text-[#0E3F1E]'
                                  : isSelected
                                    ? 'text-white/80'
                                    : 'text-[#4B6659]'
                              }`}
                            >
                              {conv?.lastMessageText
                                ? conv.lastSenderEmail === currentStaff.email
                                  ? `Vous : ${conv.lastMessageText}`
                                  : conv.lastMessageText
                                : colleague.department}
                            </p>

                            {unreadCount > 0 && (
                              <span
                                aria-label={`${unreadCount} nouveau(x) message(s)`}
                                className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#59A92C] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white"
                              >
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Conversation Thread Panel */}
              <section
                aria-label="Conversation privée"
                className={`flex min-w-0 flex-1 flex-col bg-[#F4F8EF] ${
                  selectedPeer ? 'flex' : 'hidden md:flex'
                }`}
              >
                {selectedPeer ? (
                  <>
                    {/* Thread sub-header */}
                    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#0E3F1E]/12 bg-white px-4 py-3 sm:px-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedPeerEmail(null)}
                          aria-label="Retour à la liste des collaborateurs"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0E3F1E]/15 text-[#0E3F1E] hover:bg-[#EEF4E8] md:hidden"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] font-display text-sm font-bold text-white">
                          {selectedPeer.initials}
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-base font-bold text-[#0E3F1E]">
                            {selectedPeer.roleLabel}
                          </h3>
                          <p className="truncate text-xs text-[#4B6659]">
                            {selectedPeer.department} · Discussion privée
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Messages Scroll Region */}
                    <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
                      {messagesLoading ? (
                        <p className="py-8 text-center text-sm text-[#4B6659]">
                          Chargement de l’historique...
                        </p>
                      ) : messagesError ? (
                        <p
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-xs font-medium text-red-800"
                        >
                          {messagesError}
                        </p>
                      ) : messages.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E2EED9] text-[#3A7D23]">
                            <MessageSquare className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <p className="mt-3 font-display text-base font-bold text-[#0E3F1E]">
                            Aucun message pour le moment
                          </p>
                          <p className="mt-1 max-w-xs text-xs text-[#4B6659]">
                            Envoyez un premier message privé à {selectedPeer.roleLabel}. Seuls vous
                            deux pouvez consulter cette discussion.
                          </p>
                        </div>
                      ) : (
                        messages.map((msg) => {
                          const isMine = msg.senderEmail === currentStaff.email;
                          const msgDate = msg.createdAt ? msg.createdAt.toDate() : null;
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[72%] ${
                                  isMine
                                    ? 'rounded-br-sm bg-gradient-to-br from-[#3A7D23] to-[#0E3F1E] text-white'
                                    : 'rounded-bl-sm border border-[#0E3F1E]/12 bg-white text-[#11241C]'
                                }`}
                              >
                                {msg.attachmentData && msg.attachmentName && (
                                  <div className={msg.text ? 'mb-2' : ''}>
                                    {isImageAttachmentType(msg.attachmentType) ? (
                                      <a
                                        href={msg.attachmentData}
                                        download={msg.attachmentName}
                                        title={`Télécharger ${msg.attachmentName}`}
                                        className="block overflow-hidden rounded-xl border border-black/10 bg-black/5"
                                      >
                                        <img
                                          src={msg.attachmentData}
                                          alt={msg.attachmentName}
                                          className="max-h-56 w-auto max-w-full object-contain"
                                        />
                                        <span
                                          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] ${
                                            isMine ? 'text-white/90' : 'text-[#2C473A]'
                                          }`}
                                        >
                                          <span className="truncate">{msg.attachmentName}</span>
                                          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                        </span>
                                      </a>
                                    ) : (
                                      <a
                                        href={msg.attachmentData}
                                        download={msg.attachmentName}
                                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition-colors ${
                                          isMine
                                            ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                                            : 'border-[#0E3F1E]/15 bg-[#F4F8EF] text-[#0E3F1E] hover:bg-[#E6EFE0]'
                                        }`}
                                      >
                                        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        <span className="min-w-0 flex-1">
                                          <span className="block truncate font-semibold">
                                            {msg.attachmentName}
                                          </span>
                                          {typeof msg.attachmentSize === 'number' && (
                                            <span
                                              className={`block text-[10px] ${
                                                isMine ? 'text-white/75' : 'text-[#4B6659]'
                                              }`}
                                            >
                                              {formatAttachmentSize(msg.attachmentSize)}
                                            </span>
                                          )}
                                        </span>
                                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                                      </a>
                                    )}
                                  </div>
                                )}
                                {msg.text && (
                                  <p className="whitespace-pre-wrap break-words leading-relaxed">
                                    {msg.text}
                                  </p>
                                )}
                              </div>
                              <span className="mt-1 px-1 text-[11px] tabular-nums text-[#4B6659]">
                                {formatChatTimestamp(msgDate)}
                              </span>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Composer */}
                    <form
                      onSubmit={(e) => void handleSendMessage(e)}
                      className="shrink-0 border-t border-[#0E3F1E]/12 bg-white p-3 sm:px-5 sm:py-3.5"
                    >
                      {sendError && (
                        <p className="mb-2 text-xs font-medium text-red-700">{sendError}</p>
                      )}
                      {pendingAttachment && (
                        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#0E3F1E]/15 bg-[#F4F8EF] px-3 py-2 text-xs text-[#0E3F1E]">
                          <div className="flex min-w-0 items-center gap-2">
                            {isImageAttachmentType(pendingAttachment.attachmentType) ? (
                              <img
                                src={pendingAttachment.attachmentData}
                                alt={pendingAttachment.attachmentName}
                                className="h-8 w-8 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <FileText className="h-4 w-4 shrink-0 text-[#3A7D23]" aria-hidden="true" />
                            )}
                            <span className="truncate font-semibold">
                              {pendingAttachment.attachmentName}
                            </span>
                            <span className="shrink-0 text-[#4B6659]">
                              ({formatAttachmentSize(pendingAttachment.attachmentSize)})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPendingAttachment(null)}
                            aria-label="Retirer le fichier joint"
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#4B6659] hover:bg-[#DCEAD4] hover:text-[#0E3F1E]"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                      <div className="flex items-end gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept={ACCEPT_ATTACHMENT_INPUT}
                          onChange={(e) => void handleAttachmentSelect(e)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={sendingMessage || preparingAttachment}
                          title="Joindre un fichier léger (max 300 Ko)"
                          aria-label="Joindre un fichier léger (max 300 Ko)"
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0E3F1E]/20 bg-[#F4F8EF] text-[#0E3F1E] transition-colors hover:bg-[#E6EFE0] disabled:opacity-50"
                        >
                          <Paperclip className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <textarea
                          rows={1}
                          maxLength={2000}
                          value={draftMessage}
                          onChange={(e) => setDraftMessage(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              void handleSendMessage();
                            }
                          }}
                          placeholder={`Écrire un message à ${selectedPeer.roleLabel}...`}
                          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-[#0E3F1E]/20 bg-[#F4F8EF] px-3.5 py-2.5 text-sm text-[#0E3F1E] placeholder:text-[#4D6D59] focus:border-[#59A92C] focus:bg-white focus:outline-2 focus:outline-[#59A92C]"
                        />
                        <button
                          type="submit"
                          disabled={
                            sendingMessage ||
                            preparingAttachment ||
                            (!draftMessage.trim() && !pendingAttachment)
                          }
                          aria-label="Envoyer le message"
                          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-4 text-sm font-semibold text-white shadow-xs transition-all hover:from-[#65BC34] hover:to-[#134F27] disabled:opacity-50"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span className="hidden sm:inline">
                            {preparingAttachment ? 'Fichier...' : 'Envoyer'}
                          </span>
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#4B6659]">
                        Fichiers légers acceptés : images, PDF, Word, Excel, TXT (max 300 Ko)
                      </p>
                    </form>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                    <p className="font-display text-lg font-bold text-[#0E3F1E]">
                      Sélectionnez un collaborateur
                    </p>
                    <p className="mt-1 text-sm text-[#4B6659]">
                      Choisissez un collègue dans la liste pour afficher votre échange privé.
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}
        </ChatErrorBoundary>

        {/* Voluntary Change-Password Modal Overlay */}
        {showChangePasswordModal && currentUser && currentStaff && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Modifier votre mot de passe"
            className="absolute inset-0 z-20 flex items-center justify-center bg-[#061E0E]/65 p-4 backdrop-blur-xs"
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
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 py-2 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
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
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 py-2 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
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
                    className="mt-1 block min-h-10 w-full rounded-xl border border-[#0E3F1E]/20 bg-white px-3 py-2 text-sm text-[#0E3F1E] focus:border-[#59A92C] focus:outline-2 focus:outline-[#59A92C]"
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

interface UseInternalChatSessionOptions {
  isChatOpen: boolean;
  activePeerEmail: string | null;
}

export function useInternalChatSession({
  isChatOpen,
  activePeerEmail,
}: UseInternalChatSessionOptions) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [conversations, setConversations] = useState<ConversationDoc[]>([]);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => getSoundPreference());
  const [inAppAlert, setInAppAlert] = useState<InAppMessageAlert | null>(null);

  const bootstrappedRef = useRef(false);
  const prevSnapshotsRef = useRef<Map<string, { atMs: number; sender: string }>>(new Map());
  const alertTimerRef = useRef<number | null>(null);
  const liveContextRef = useRef({
    isChatOpen,
    activePeerEmail,
    soundEnabled,
  });
  liveContextRef.current = {
    isChatOpen,
    activePeerEmail,
    soundEnabled,
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && !isAuthorizedStaffEmail(user.email)) {
        await signOut(auth);
        setCurrentUser(null);
        setAuthReady(true);
        return;
      }
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    return () => {
      if (alertTimerRef.current !== null) {
        window.clearTimeout(alertTimerRef.current);
      }
    };
  }, []);

  // Dismiss in-app alert if user opens the matching conversation
  useEffect(() => {
    if (!inAppAlert || !isChatOpen || !activePeerEmail) return;
    const activePeer = getStaffByEmail(activePeerEmail);
    if (activePeer && activePeer.slug === inAppAlert.senderSlug) {
      setInAppAlert(null);
    }
  }, [inAppAlert, isChatOpen, activePeerEmail]);

  useEffect(() => {
    const email = normalizeLoginEmail(currentUser?.email);
    if (!authReady || !currentUser || !isAuthorizedStaffEmail(email)) {
      setConversations([]);
      setInAppAlert(null);
      bootstrappedRef.current = false;
      prevSnapshotsRef.current.clear();
      return;
    }

    const convQuery = query(
      collection(db, 'conversations'),
      where('participantEmails', 'array-contains', email),
      limit(10),
    );

    const unsubscribe = onSnapshot(
      convQuery,
      (snapshot) => {
        const list: ConversationDoc[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            participantEmails: (d.participantEmails as [string, string]) ?? ['', ''],
            participantSlugs: (d.participantSlugs as [string, string]) ?? ['', ''],
            lastMessageText: String(d.lastMessageText ?? ''),
            lastSenderEmail: String(d.lastSenderEmail ?? ''),
            unreadCount0: Number(d.unreadCount0 ?? 0),
            unreadCount1: Number(d.unreadCount1 ?? 0),
            lastMessageAt: (d.lastMessageAt as Timestamp | null) ?? null,
          };
        });

        if (!bootstrappedRef.current) {
          const initialMap = new Map<string, { atMs: number; sender: string }>();
          for (const conv of list) {
            initialMap.set(conv.id, {
              atMs: conv.lastMessageAt ? conv.lastMessageAt.toMillis() : 0,
              sender: conv.lastSenderEmail,
            });
          }
          prevSnapshotsRef.current = initialMap;
          bootstrappedRef.current = true;
        } else {
          const ctx = liveContextRef.current;
          const nextMap = new Map<string, { atMs: number; sender: string }>();
          for (const conv of list) {
            const atMs = conv.lastMessageAt ? conv.lastMessageAt.toMillis() : 0;
            const prev = prevSnapshotsRef.current.get(conv.id);
            nextMap.set(conv.id, { atMs, sender: conv.lastSenderEmail });

            const isNewer = atMs > 0 && (!prev || atMs > prev.atMs);
            const senderStaff = getStaffByEmail(conv.lastSenderEmail);
            const isFromColleague =
              senderStaff !== undefined && senderStaff.email !== email;

            if (isNewer && isFromColleague && conv.lastMessageText) {
              const isActivelyViewing =
                ctx.isChatOpen && ctx.activePeerEmail === senderStaff.email;

              if (!isActivelyViewing) {
                if (ctx.soundEnabled) {
                  playNotificationChime();
                }
                setInAppAlert({
                  id: `${conv.id}-${atMs}`,
                  senderRole: senderStaff.roleLabel,
                  senderSlug: senderStaff.slug,
                  conversationId: conv.id,
                  preview: conv.lastMessageText,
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
          prevSnapshotsRef.current = nextMap;
        }

        setConversations(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'conversations');
      },
    );

    return unsubscribe;
  }, [authReady, currentUser]);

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

  const totalUnreadCount = useMemo(() => {
    const email = normalizeLoginEmail(currentUser?.email);
    if (!email) return 0;
    return conversations.reduce((sum, conv) => {
      const idx = conv.participantEmails.indexOf(email);
      if (idx === 0) return sum + conv.unreadCount0;
      if (idx === 1) return sum + conv.unreadCount1;
      return sum;
    }, 0);
  }, [conversations, currentUser?.email]);

  return {
    currentUser,
    authReady,
    conversations,
    totalUnreadCount,
    soundEnabled,
    inAppAlert,
    dismissInAppAlert,
    handleToggleSound,
  };
}
