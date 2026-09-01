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
    <section id="how-it-works" className="relative bg-background pt-52 md:pt-64 pb-6 md:pb-9 px-6 md:px-12 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        
        {/* Main Heading */}
        <motion.h2 
          {...fadeUp(0)}
          className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-[-2px] text-foreground text-center mb-6 leading-[1.08]"
        >
          Search has <span className="font-serif italic font-normal text-foreground">changed.</span> Have you?
        </motion.h2>

        {/* Subtitle */}
        <motion.p 
          {...fadeUp(0.1)}
          className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto mb-24 text-center leading-relaxed font-light"
        >
          Artificial intelligence is quietly reshaping how knowledge is discovered, synthesized, and consumed across every layer of the internet.
        </motion.p>

        {/* 3 Platform Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-20">
          {platforms.map((platform, index) => (
            <motion.div
              key={platform.name}
              {...fadeUp(0.2 + index * 0.1)}
              className="flex flex-col items-center text-center group"
            >
              {/* Centered 200x200 icon */}
              <div className="w-48 h-48 mb-6 flex items-center justify-center p-2 transition-transform duration-500 group-hover:scale-105">
                <img
                  src={platform.icon}
                  alt={`${platform.name} icon`}
                  className="w-full h-full object-contain filter drop-shadow-lg"
                />
              </div>

              {/* Platform Name */}
              <h3 className="font-semibold text-base text-foreground mb-2 tracking-tight">
                {platform.name}
              </h3>

              {/* Description */}
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs font-light">
                {platform.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom Tagline */}
        <motion.p 
          {...fadeUp(0.5)}
          className="text-muted-foreground text-sm text-center tracking-wide font-normal pt-6"
        >
          If you don't answer the questions, someone else will.
        </motion.p>

      </div>
    </section>
  );
};

export default SearchChangedSection;
