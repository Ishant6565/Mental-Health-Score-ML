import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MentalHealthPredictor from './components/MentalHealthPredictor';
import SearchChangedSection from './components/SearchChangedSection';
import FeaturedVideoSection from './components/FeaturedVideoSection';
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
    <div className="bg-background text-foreground min-h-screen font-sans selection:bg-foreground/20 selection:text-foreground antialiased">
      {/* 1. Navbar */}
      <Navbar />

      {/* 2. Hero Section */}
      <HeroSection />

      {/* 3. Mental Health Score ML Predictor Engine */}
      <MentalHealthPredictor />

      {/* 4. Search has changed Section */}
      <SearchChangedSection />

      {/* 5. Featured Blooming Flowers Video Section */}
      <FeaturedVideoSection />

      {/* 6. Mission Section with Scroll-Driven Word Reveal */}
      <MissionSection />

      {/* 7. Cinematic Flower Video Panorama Banner */}
      <SolutionSection />

      {/* 8. CTA Section with HLS Video Stream & Mental Health Suggestions */}
      <CTASection
        onFeedbackClick={() => handleOpenModal('feedback')}
      />

      {/* 9. Footer */}
      <Footer />

      {/* Interactive Modal */}
      <MindloopModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default App;
