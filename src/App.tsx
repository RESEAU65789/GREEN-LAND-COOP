import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ActivitiesSection } from './components/ActivitiesSection';
import { ProductsSection } from './components/ProductsSection';
import { QualitySection } from './components/QualitySection';
import { PerspectivesSection } from './components/PerspectivesSection';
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
      <div className="min-h-screen bg-[#F6F7F3] text-[#11241C]">
        <Navbar onNavigateContact={() => scrollToSection('contact')} />

        <main>
          <Hero
            onDiscoverProducts={() => scrollToSection('produits')}
            onContactClick={() => scrollToSection('contact')}
          />

          <AboutSection />

          <ActivitiesSection onExploreProducts={() => scrollToSection('produits')} />

          <ProductsSection onSelectProductForInquiry={handleSelectProductForInquiry} />

          <QualitySection />

          <PerspectivesSection onPartnerContact={handlePartnerContact} />

          <ContactSection preselectedTopic={selectedInquiryTopic} />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
