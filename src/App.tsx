import { useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { CountdownSection } from './features/countdown/CountdownSection';
import { GiftTaxSection } from './features/gift-tax/GiftTaxSection';
import { GreetingHero } from './features/greeting/GreetingHero';
import { KakizomeSection } from './features/kakizome/KakizomeSection';
import { LotterySection } from './features/lottery/LotterySection';
import { NoticesSection } from './features/notices/NoticesSection';
import { OmikujiSection } from './features/omikuji/OmikujiSection';
import { SectionId } from './types';

export default function App() {
  const [omikujiTrigger, setOmikujiTrigger] = useState(0);

  const scrollToSection = (id: SectionId) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickOmikuji = () => {
    scrollToSection('omikuji');
    setOmikujiTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#1C1917]">
      <Header
        onNavigate={scrollToSection}
        onQuickOmikuji={handleQuickOmikuji}
      />

      <main className="flex-1">
        <GreetingHero onNavigate={scrollToSection} />
        <NoticesSection />
        <OmikujiSection triggerCount={omikujiTrigger} />
        <LotterySection />
        <CountdownSection />
        <GiftTaxSection />
        <KakizomeSection />
      </main>

      <Footer onNavigate={scrollToSection} />
    </div>
  );
}
