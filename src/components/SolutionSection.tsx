import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from '../lib/animations';

export const SolutionSection: React.FC = () => {
  return (
    <section 
      id="wellness-vision" 
      className="relative bg-background py-16 sm:py-20 md:py-32 border-t border-border/30 px-4 sm:px-6 md:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Top Header */}
        <div className="mb-8 sm:mb-12 text-center md:text-left">
          <motion.span 
            {...fadeUp(0)}
            className="text-[10px] sm:text-xs tracking-[3px] uppercase text-muted-foreground font-semibold block mb-2 sm:mb-4"
          >
            MINDFUL EQUILIBRIUM
          </motion.span>

          <motion.h2 
            {...fadeUp(0.1)}
            className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground font-medium tracking-tight leading-[1.15] sm:leading-[1.12]"
          >
            A sanctuary for <span className="font-serif italic font-normal text-foreground">restorative</span> focus
          </motion.h2>
        </div>

        {/* Aspect Ratio Responsive Rounded Cinematic Flower Arrangement Video */}
        <motion.div 
          {...fadeUp(0.2)}
          className="rounded-2xl sm:rounded-3xl overflow-hidden aspect-[16/9] sm:aspect-[21/9] md:aspect-[3/1] w-full relative bg-card shadow-2xl border border-border/20 group"
        >
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_125119_8e5ae31c-0021-4396-bc08-f7aebeb877a2.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover pointer-events-none transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent pointer-events-none" />
        </motion.div>

      </div>
    </section>
  );
};

export default SolutionSection;
