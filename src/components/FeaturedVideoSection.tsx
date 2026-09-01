import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

interface FeaturedVideoSectionProps {
  onExploreClick?: () => void;
}

export const FeaturedVideoSection: React.FC<FeaturedVideoSectionProps> = ({ onExploreClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });

  const handleScrollToPredictor = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      const el = document.getElementById('predictor');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-black pt-6 md:pt-10 pb-20 md:pb-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, y: 60 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl overflow-hidden aspect-video shadow-2xl bg-zinc-950 border border-white/10"
        >
          {/* Blooming Flowers Video */}
          <video
            className="w-full h-full object-cover"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260402_054547_9875cfc5-155a-4229-8ec8-b7ba7125cbf8.mp4"
            muted
            autoPlay
            loop
            playsInline
            preload="auto"
          />

          {/* Gradient Overlay */}
          <div 
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" 
            aria-hidden="true"
          />

          {/* Bottom Overlay Content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6 z-10">
            {/* Left Glass Card */}
            <div className="liquid-glass rounded-2xl p-6 md:p-8 max-w-lg bg-black/40 backdrop-blur-md border border-white/15">
              <div className="flex items-center gap-2 text-white/70 text-xs tracking-widest uppercase mb-3 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Cognitive Harmony</span>
              </div>
              <p className="text-white text-sm md:text-base leading-relaxed font-light">
                We believe in the restorative power of mindful exploration and digital balance. When you disconnect from screen fatigue, your mental clarity and focus naturally bloom.
              </p>
            </div>

            {/* Right Button */}
            <motion.button
              type="button"
              onClick={handleScrollToPredictor}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="liquid-glass rounded-full px-8 py-3.5 text-white text-sm font-semibold hover:bg-white/10 transition-all self-start md:self-end cursor-pointer shadow-xl whitespace-nowrap flex items-center gap-2 border border-white/20"
            >
              <span>Test Your Score</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedVideoSection;
