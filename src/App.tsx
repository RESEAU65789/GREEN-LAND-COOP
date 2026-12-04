import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { IntroPreloader } from './components/IntroPreloader';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BotanicalMosaicStrip } from './components/BotanicalMosaicStrip';
import { AboutSection } from './components/AboutSection';
import { SpicesSpecialSection } from './components/SpicesSpecialSection';
import { CharitySection } from './components/CharitySection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { BackToTopButton } from './components/BackToTopButton';

export default function App() {
  const [selectedInquiryTopic, setSelectedInquiryTopic] = useState<string>('');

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

  const handleCharityContact = () => {
    setSelectedInquiryTopic('Actions solidaires et partenariats');
    scrollToSection('contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#EEF4E8] text-[#11241C]">
        <IntroPreloader />
        <ScrollProgressBar />

        <Navbar onNavigateContact={() => scrollToSection('contact')} />

        <main>
          <Hero
            onNavigateSection={scrollToSection}
            onContactClick={() => scrollToSection('contact')}
          />

          <BotanicalMosaicStrip onNavigateSection={scrollToSection} />

          <AboutSection onDiscoverSpices={() => scrollToSection('epices')} />

          <SpicesSpecialSection onSelectSpiceForInquiry={handleSelectSpiceForInquiry} />

          <CharitySection onContactSupport={handleCharityContact} />

          <GallerySection />

          <ContactSection preselectedTopic={selectedInquiryTopic} />
        </main>

        <Footer />
        <BackToTopButton />
      </div>
    </MotionConfig>
  );
}
