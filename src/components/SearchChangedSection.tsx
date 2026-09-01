import React from 'react';
import { motion } from 'framer-motion';
import { Cloud, Wind, Sparkles } from 'lucide-react';
import { fadeUp } from '../lib/animations';

export const SearchChangedSection: React.FC = () => {
  return (
    <section id="how-it-works" className="relative bg-background py-20 sm:py-28 md:py-36 px-4 sm:px-6 md:px-12 overflow-hidden border-t border-border/20">
      
      {/* Subtle ambient light glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-white/[0.03] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 flex flex-col items-center text-center">
        
        {/* Top Tag */}
        <motion.div 
          {...fadeUp(0)}
          className="inline-flex items-center gap-2 liquid-glass rounded-full px-4 py-1.5 mb-8 border border-white/15 shadow-sm"
        >
          <Cloud className="w-3.5 h-3.5 text-zinc-400 animate-pulse" />
          <span className="text-[10px] sm:text-xs tracking-[2.5px] uppercase text-zinc-400 font-semibold">
            MINDFUL PERSPECTIVE
          </span>
        </motion.div>

        {/* Main Thoughtful Quote */}
        <motion.h2 
          {...fadeUp(0.1)}
          className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-medium tracking-[-1px] sm:tracking-[-2px] text-foreground max-w-4xl mx-auto leading-[1.25] sm:leading-[1.15]"
        >
          Sometimes I wish I was a{" "}
          <span className="font-serif italic font-normal text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            cloud
          </span>
          , just floating along, going wherever the{" "}
          <span className="font-serif italic font-normal text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            breeze
          </span>{" "}
          takes me.
        </motion.h2>

        {/* Subtitle / Context */}
        <motion.p 
          {...fadeUp(0.2)}
          className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-xl mx-auto mt-6 sm:mt-8 leading-relaxed font-light px-2"
        >
          Permit yourself the stillness to disconnect from constant digital pressure. Restoring emotional equilibrium begins when you release urgency and move at your own natural pace.
        </motion.p>

        {/* Decorative Mindful Pill */}
        <motion.div 
          {...fadeUp(0.3)}
          className="mt-10 sm:mt-12 flex items-center gap-3 text-xs text-zinc-400 font-light"
        >
          <div className="flex items-center gap-2 liquid-glass rounded-full px-5 py-2 border border-white/10 shadow-lg">
            <Wind className="w-3.5 h-3.5 text-zinc-400" />
            <span>Gentle flow</span>
            <span className="text-zinc-600">•</span>
            <Sparkles className="w-3 h-3 text-zinc-400" />
            <span>Digital pause</span>
          </div>
        </motion.div>

      </div>
    </section>
  );
};

export default SearchChangedSection;
