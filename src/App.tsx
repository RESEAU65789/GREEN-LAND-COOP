import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Mail, X } from 'lucide-react';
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
    inAppAlert,
    dismissInAppAlert,
    handleToggleSound,
  } = useMailSession({ isMailOpen });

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
    if (inAppAlert.kind === 'internal' && inAppAlert.peerSlug) {
      const peer = getStaffBySlug(inAppAlert.peerSlug);
      if (peer) {
        setRequestedSection('internal_chat');
        setRequestedPeerSlug(peer.slug);
      }
    } else if (inAppAlert.kind === 'inquiry') {
      setRequestedSection('public_all');
      setRequestedInquiryId(inAppAlert.messageId);
    }
    setIsMailOpen(true);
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

        {inAppAlert && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-[#0E3F1E]/20 bg-[#0E3F1E] p-3.5 text-white shadow-xl"
          >
            <button
              type="button"
              onClick={handleOpenAlertMessage}
              className="flex min-w-0 flex-1 items-start gap-3 text-left"
            >
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#59A92C] text-white">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-bold text-[#CBE86B]">
                  {inAppAlert.senderLabel}
                </span>
                <span className="mt-0.5 block truncate text-xs font-semibold text-white">
                  {inAppAlert.subject}
                </span>
                {inAppAlert.preview && (
                  <span className="mt-0.5 line-clamp-2 block text-xs text-white/85">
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
        )}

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
        />
      </div>
    </MotionConfig>
  );
}
