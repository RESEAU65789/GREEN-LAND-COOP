import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Mail, MessageSquare, X } from 'lucide-react';
import { IntroPreloader } from './components/IntroPreloader';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BotanicalMosaicStrip } from './components/BotanicalMosaicStrip';
import { AboutSection } from './components/AboutSection';
import { SpicesSpecialSection } from './components/SpicesSpecialSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { BackToTopButton } from './components/BackToTopButton';
import {
  MailWorkspaceModal,
  useMailSession,
  type WorkspaceSection,
} from './components/MailWorkspaceModal';
import { getStaffBySlug, getStaffFromHostname, type StaffSlug } from './data/internalChatStaff';
import type { InAppMailAlert } from './lib/notifications';

export default function App() {
  const [selectedInquiryTopic, setSelectedInquiryTopic] = useState<string>('');
  const [isMailOpen, setIsMailOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isSubdomain = Boolean(getStaffFromHostname(window.location.hostname));
    const params = new URLSearchParams(window.location.search);
    return (
      isSubdomain ||
      window.location.hash.startsWith('#chat-interne') ||
      window.location.hash.startsWith('#messagerie') ||
      params.has('espace') ||
      params.has('chat') ||
      params.has('mail')
    );
  });
  const [requestedSection, setRequestedSection] = useState<WorkspaceSection | null>(null);
  const [requestedInquiryId, setRequestedInquiryId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('mail');
  });
  const [requestedPeerSlug, setRequestedPeerSlug] = useState<StaffSlug | null>(() => {
    if (typeof window === 'undefined') return null;
    const chatParam = new URLSearchParams(window.location.search).get('chat');
    return getStaffBySlug(chatParam)?.slug ?? null;
  });

  const handleSelectAlert = useCallback((alert: InAppMailAlert) => {
    if (alert.kind === 'internal' && alert.peerSlug) {
      const peer = getStaffBySlug(alert.peerSlug);
      if (peer) {
        setRequestedSection('internal_chat');
        setRequestedPeerSlug(peer.slug);
      }
    } else if (alert.kind === 'inquiry') {
      setRequestedSection('public_all');
      setRequestedInquiryId(alert.messageId);
    } else if (alert.kind === 'mail') {
      setRequestedSection('personal_inbox');
    }
    setIsMailOpen(true);
  }, []);

  const {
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
    pushSupported,
    pushSubscribed,
    pushBusy,
    pushError,
    handleEnableBackgroundPush,
    handleDisableBackgroundPush,
    handleSendServerTestPush,
  } = useMailSession({ isMailOpen, onSelectAlert: handleSelectAlert });

  useEffect(() => {
    const syncUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const mailParam = params.get('mail');
      const chatParam = params.get('chat');
      const matchedPeer = getStaffBySlug(chatParam);

      if (mailParam) {
        setRequestedInquiryId(mailParam);
        setIsMailOpen(true);
      } else if (matchedPeer) {
        setRequestedPeerSlug(matchedPeer.slug);
        setRequestedSection('internal_chat');
        setIsMailOpen(true);
      } else if (
        window.location.hash.startsWith('#chat-interne') ||
        window.location.hash.startsWith('#messagerie') ||
        params.has('espace') ||
        getStaffFromHostname(window.location.hostname)
      ) {
        setIsMailOpen(true);
      }
    };
    syncUrl();
    window.addEventListener('hashchange', syncUrl);
    return () => window.removeEventListener('hashchange', syncUrl);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectSpiceForInquiry = (spiceTopic: string) => {
    setSelectedInquiryTopic(spiceTopic);
    scrollToSection('contact');
  };

  const handleCloseMail = () => {
    setIsMailOpen(false);
    if (
      window.location.hash.startsWith('#chat-interne') ||
      window.location.hash.startsWith('#messagerie') ||
      window.location.search.includes('chat=') ||
      window.location.search.includes('espace=') ||
      window.location.search.includes('mail=')
    ) {
      const params = new URLSearchParams(window.location.search);
      params.delete('chat');
      params.delete('espace');
      params.delete('mail');
      const qs = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${qs ? `?${qs}` : ''}`,
      );
    }
  };

  const handleOpenAlertMessage = () => {
    if (!inAppAlert) return;
    handleSelectAlert(inAppAlert);
    dismissInAppAlert();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#EEF4E8] text-[#11241C]">
        <IntroPreloader />
        <ScrollProgressBar />

        <Navbar
          onNavigateContact={() => scrollToSection('contact')}
          onOpenInternalChat={() => setIsMailOpen(true)}
          unreadCount={totalUnreadCount}
        />

        <main>
          <Hero
            onNavigateSection={scrollToSection}
            onContactClick={() => scrollToSection('contact')}
          />

          <BotanicalMosaicStrip onNavigateSection={scrollToSection} />

          <AboutSection onExploreGallery={() => scrollToSection('galerie')} />

          <SpicesSpecialSection onSelectSpiceForInquiry={handleSelectSpiceForInquiry} />

          <GallerySection />

          <ContactSection preselectedTopic={selectedInquiryTopic} />
        </main>

        <Footer onOpenInternalChat={() => setIsMailOpen(true)} />
        <BackToTopButton />

        {inAppAlert && (() => {
          const isInternal = inAppAlert.kind === 'internal';
          const kicker = isInternal
            ? 'Conversation interne'
            : inAppAlert.kind === 'inquiry'
              ? `Courrier · ${inAppAlert.mailboxAddress}`
              : `E-mail · ${inAppAlert.mailboxAddress}`;
          return (
            <div
              role="status"
              aria-live="polite"
              className={`fixed inset-x-3 top-3 z-[60] flex items-start gap-3 rounded-2xl border p-3.5 text-white shadow-2xl sm:inset-x-auto sm:top-auto sm:bottom-5 sm:left-5 sm:max-w-sm ${
                isInternal
                  ? 'border-[#CBE86B]/30 bg-[#165229]'
                  : 'border-[#CBE86B]/25 bg-[#0E3F1E]'
              }`}
            >
              <button
                type="button"
                onClick={handleOpenAlertMessage}
                className="flex min-w-0 flex-1 items-start gap-3 text-left"
              >
                <span
                  className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    isInternal
                      ? 'bg-[#CBE86B] text-[#0E3F1E]'
                      : 'bg-[#59A92C] text-white'
                  }`}
                >
                  {isInternal ? (
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-[#CBE86B]">
                    {kicker}
                  </span>
                  <span className="mt-0.5 block truncate font-display text-sm font-bold text-white">
                    {inAppAlert.senderLabel}
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-medium text-white/95">
                    {inAppAlert.subject}
                  </span>
                  {inAppAlert.preview && (
                    <span className="mt-0.5 line-clamp-2 block text-xs text-white/80">
                      {inAppAlert.preview}
                    </span>
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={dismissInAppAlert}
                aria-label="Fermer l’alerte"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/75 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })()}

        <MailWorkspaceModal
          isOpen={isMailOpen}
          onClose={handleCloseMail}
          session={session}
          authReady={authReady}
          onPasswordChanged={markPasswordChanged}
          inquiries={inquiries}
          mailMessages={mailMessages}
          conversations={conversations}
          backendHealth={backendHealth}
          refreshingMail={refreshingWorkerMail}
          onRefreshMail={refreshWorkerMessages}
          requestedSection={requestedSection}
          requestedInquiryId={requestedInquiryId}
          requestedPeerSlug={requestedPeerSlug}
          onClearRequestedTarget={() => {
            setRequestedSection(null);
            setRequestedInquiryId(null);
            setRequestedPeerSlug(null);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          contactMailSoundEnabled={contactMailSoundEnabled}
          onToggleContactMailSound={handleToggleContactMailSound}
          conversationSoundEnabled={conversationSoundEnabled}
          onToggleConversationSound={handleToggleConversationSound}
          notificationPermission={notificationPermission}
          onRequestNotificationPermission={handleRequestNotificationPermission}
          onTestContactMailAlert={handleTestContactMailAlert}
          onTestConversationAlert={handleTestConversationAlert}
          pushSupported={pushSupported}
          pushSubscribed={pushSubscribed}
          pushBusy={pushBusy}
          pushError={pushError}
          onEnableBackgroundPush={handleEnableBackgroundPush}
          onDisableBackgroundPush={handleDisableBackgroundPush}
          onSendServerTestPush={handleSendServerTestPush}
        />
      </div>
    </MotionConfig>
  );
}
