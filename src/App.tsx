import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { MessageSquare, X } from 'lucide-react';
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
  InternalChatModal,
  useInternalChatSession,
} from './components/InternalChatModal';
import { getStaffFromHostname } from './data/internalChatStaff';

export default function App() {
  const [selectedInquiryTopic, setSelectedInquiryTopic] = useState<string>('');
  const [isInternalChatOpen, setIsInternalChatOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isSubdomain = Boolean(getStaffFromHostname(window.location.hostname));
    const params = new URLSearchParams(window.location.search);
    return (
      isSubdomain ||
      window.location.hash.startsWith('#chat-interne') ||
      params.has('espace') ||
      params.has('chat')
    );
  });
  const [requestedPeerSlug, setRequestedPeerSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('chat');
  });
  const [activePeerEmail, setActivePeerEmail] = useState<string | null>(null);

  const {
    currentUser,
    authReady,
    conversations,
    totalUnreadCount,
    soundEnabled,
    inAppAlert,
    dismissInAppAlert,
    handleToggleSound,
  } = useInternalChatSession({
    isChatOpen: isInternalChatOpen,
    activePeerEmail,
  });

  useEffect(() => {
    const syncUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const chatParam = params.get('chat');
      if (chatParam) {
        setRequestedPeerSlug(chatParam);
        setIsInternalChatOpen(true);
      } else if (
        window.location.hash.startsWith('#chat-interne') ||
        getStaffFromHostname(window.location.hostname)
      ) {
        setIsInternalChatOpen(true);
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

  const handleCloseInternalChat = () => {
    setIsInternalChatOpen(false);
    if (
      window.location.hash.startsWith('#chat-interne') ||
      window.location.search.includes('chat=') ||
      window.location.search.includes('espace=')
    ) {
      const params = new URLSearchParams(window.location.search);
      params.delete('chat');
      params.delete('espace');
      const qs = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${qs ? `?${qs}` : ''}`,
      );
    }
  };

  const handleOpenAlertConversation = () => {
    if (!inAppAlert) return;
    setRequestedPeerSlug(inAppAlert.senderSlug);
    setIsInternalChatOpen(true);
    dismissInAppAlert();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#EEF4E8] text-[#11241C]">
        <IntroPreloader />
        <ScrollProgressBar />

        <Navbar
          onNavigateContact={() => scrollToSection('contact')}
          onOpenInternalChat={() => setIsInternalChatOpen(true)}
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

        <Footer onOpenInternalChat={() => setIsInternalChatOpen(true)} />
        <BackToTopButton />

        {inAppAlert && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-[#0E3F1E]/20 bg-[#0E3F1E] p-3.5 text-white shadow-xl"
          >
            <button
              type="button"
              onClick={handleOpenAlertConversation}
              className="flex min-w-0 flex-1 items-start gap-3 text-left"
            >
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#59A92C] text-white">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-bold text-[#CBE86B]">
                  Nouveau message · {inAppAlert.senderRole}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-xs text-white/90">
                  {inAppAlert.preview}
                </span>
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

        <InternalChatModal
          isOpen={isInternalChatOpen}
          onClose={handleCloseInternalChat}
          conversations={conversations}
          currentUser={currentUser}
          authReady={authReady}
          requestedPeerSlug={requestedPeerSlug}
          onClearRequestedPeer={() => setRequestedPeerSlug(null)}
          onActivePeerChange={setActivePeerEmail}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      </div>
    </MotionConfig>
  );
}
