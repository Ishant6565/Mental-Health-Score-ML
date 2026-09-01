import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MentalHealthPredictor from './components/MentalHealthPredictor';
import SearchChangedSection from './components/SearchChangedSection';
import MissionSection from './components/MissionSection';
import SolutionSection from './components/SolutionSection';
import CTASection from './components/CTASection';
import Footer from './components/Footer';
import MindloopModal from './components/MindloopModals';

export const App: React.FC = () => {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'feedback' | 'subscribe' | 'writing';
  }>({
    isOpen: false,
    type: 'feedback',
  });

  const handleOpenModal = (type: 'feedback' | 'subscribe' | 'writing') => {
    setModalState({ isOpen: true, type });
  };

  const handleCloseModal = () => {
    setModalState(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="bg-background text-foreground min-h-screen font-sans selection:bg-foreground/20 selection:text-foreground antialiased overflow-x-hidden">
      {/* 1. Mobile-Optimized Navbar */}
      <Navbar />

      {/* 2. Responsive Hero Section */}
      <HeroSection />

      {/* 3. Mental Health Score ML Predictor Engine */}
      <MentalHealthPredictor />

      {/* 4. Search has changed Section */}
      <SearchChangedSection />

      {/* 5. Mission Section with Scroll-Driven Word Reveal */}
      <MissionSection />

      {/* 6. Cinematic Flower Video Panorama Banner */}
      <SolutionSection />

      {/* 7. CTA Section with HLS Video Stream & Mental Health Protocols */}
      <CTASection
        onFeedbackClick={() => handleOpenModal('feedback')}
      />

      {/* 8. Footer */}
      <Footer />

      {/* Interactive Modals */}
      <MindloopModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default App;
