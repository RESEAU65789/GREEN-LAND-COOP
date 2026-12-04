import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BotanicalMosaicStrip } from './components/BotanicalMosaicStrip';
import { AboutSection } from './components/AboutSection';
import { SpicesSpecialSection } from './components/SpicesSpecialSection';
import { CharitySection } from './components/CharitySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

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

          <ContactSection preselectedTopic={selectedInquiryTopic} />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
