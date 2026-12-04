import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BotanicalMosaicStrip } from './components/BotanicalMosaicStrip';
import { AboutSection } from './components/AboutSection';
import { ActivitiesSection } from './components/ActivitiesSection';
import { ProductsSection } from './components/ProductsSection';
import { ProcessSection } from './components/ProcessSection';
import { QualitySection } from './components/QualitySection';
import { GallerySection } from './components/GallerySection';
import { PerspectivesSection } from './components/PerspectivesSection';
import { FaqSection } from './components/FaqSection';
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

  const handleSelectProductForInquiry = (productTitle: string) => {
    setSelectedInquiryTopic(productTitle);
    scrollToSection('contact');
  };

  const handlePartnerContact = () => {
    setSelectedInquiryTopic('Partenariat commercial ou industriel');
    scrollToSection('contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F4F7EF] text-[#11241C]">
        <Navbar onNavigateContact={() => scrollToSection('contact')} />

        <main>
          <Hero
            onDiscoverProducts={() => scrollToSection('produits')}
            onContactClick={() => scrollToSection('contact')}
          />

          <BotanicalMosaicStrip onNavigateSection={scrollToSection} />

          <AboutSection />

          <ActivitiesSection onExploreProducts={() => scrollToSection('produits')} />

          <ProductsSection onSelectProductForInquiry={handleSelectProductForInquiry} />

          <ProcessSection />

          <QualitySection />

          <GallerySection onExploreProducts={() => scrollToSection('produits')} />

          <PerspectivesSection onPartnerContact={handlePartnerContact} />

          <FaqSection onAskQuestion={() => scrollToSection('contact')} />

          <ContactSection preselectedTopic={selectedInquiryTopic} />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
