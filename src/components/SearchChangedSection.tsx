import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from '../lib/animations';

interface PlatformCard {
  name: string;
  icon: string;
  description: string;
}

const platforms: PlatformCard[] = [
  {
    name: "ChatGPT",
    icon: "/assets/icon-chatgpt.svg",
    description: "Conversational synthesis replacing traditional link lists with synthesized consensus.",
  },
  {
    name: "Perplexity",
    icon: "/assets/icon-perplexity.svg",
    description: "Real-time citation graphs generating direct answers with instant sourcing.",
  },
  {
    name: "Google AI",
    icon: "/assets/icon-google.svg",
    description: "Generative overviews reorganizing the foundational architecture of the web.",
  }
];

export const SearchChangedSection: React.FC = () => {
  return (
    <section id="how-it-works" className="relative bg-background pt-20 sm:pt-32 md:pt-44 pb-12 sm:pb-16 px-4 sm:px-6 md:px-12 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        
        {/* Main Heading */}
        <motion.h2 
          {...fadeUp(0)}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-medium tracking-[-1px] sm:tracking-[-2px] text-foreground text-center mb-4 sm:mb-6 leading-[1.1]"
        >
          Search has <span className="font-serif italic font-normal text-foreground">changed.</span> Have you?
        </motion.h2>

        {/* Subtitle */}
        <motion.p 
          {...fadeUp(0.1)}
          className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-12 sm:mb-16 md:mb-20 text-center leading-relaxed font-light px-2"
        >
          Artificial intelligence is quietly reshaping how knowledge is discovered, synthesized, and consumed across every layer of the internet.
        </motion.p>

        {/* 3 Platform Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 md:gap-8 mb-12 sm:mb-16">
          {platforms.map((platform, index) => (
            <motion.div
              key={platform.name}
              {...fadeUp(0.2 + index * 0.1)}
              className="flex flex-col items-center text-center group"
            >
              {/* Centered responsive icon */}
              <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mb-4 sm:mb-6 flex items-center justify-center p-2 transition-transform duration-500 group-hover:scale-105">
                <img
                  src={platform.icon}
                  alt={platform.name}
                  className="w-full h-full object-contain pointer-events-none drop-shadow-md"
                />
              </div>

              {/* Platform Title */}
              <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight mb-2 sm:mb-3">
                {platform.name}
              </h3>

              {/* Platform Description */}
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs font-light">
                {platform.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Mock Search / Query Pill at bottom */}
        <motion.div 
          {...fadeUp(0.4)}
          className="flex justify-center px-2"
        >
          <div className="liquid-glass rounded-full px-4 sm:px-6 py-2.5 sm:py-3 flex items-center gap-2.5 sm:gap-3 text-muted-foreground text-xs sm:text-sm max-w-md w-full border border-border/40 shadow-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="truncate">How to balance screen fatigue with high productivity?</span>
          </div>
        </motion.div>

      </div>
    </section>
  );
};

export default SearchChangedSection;
