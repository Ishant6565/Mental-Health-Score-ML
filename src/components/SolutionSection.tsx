import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from '../lib/animations';

interface FeatureItem {
  title: string;
  description: string;
}

const features: FeatureItem[] = [
  {
    title: "Curated Feed",
    description: "Algorithm-free discovery that prioritizes depth, substance, and high signal-to-noise ratio.",
  },
  {
    title: "Writer Tools",
    description: "Distraction-free markdown editor, subscriber telemetry, and seamless export options.",
  },
  {
    title: "Community",
    description: "Threaded discussions, reader annotations, and private circles for genuine dialogue.",
  },
  {
    title: "Distribution",
    description: "Multi-channel syndication across web, email, RSS, and AI knowledge indexes.",
  }
];

export const SolutionSection: React.FC = () => {
  return (
    <section 
      id="solution" 
      className="relative bg-background py-32 md:py-44 border-t border-border/30 px-6 md:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Top Header */}
        <div className="mb-12">
          <motion.span 
            {...fadeUp(0)}
            className="text-xs tracking-[3px] uppercase text-muted-foreground font-semibold block mb-4"
          >
            SOLUTION
          </motion.span>

          <motion.h2 
            {...fadeUp(0.1)}
            className="text-4xl md:text-6xl text-foreground font-medium tracking-tight leading-[1.12]"
          >
            The platform for <span className="font-serif italic font-normal text-foreground">meaningful</span> content
          </motion.h2>
        </div>

        {/* Aspect 3:1 Rounded Video */}
        <motion.div 
          {...fadeUp(0.2)}
          className="rounded-2xl overflow-hidden aspect-[3/1] w-full mb-16 relative bg-card shadow-2xl border border-border/20"
        >
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_125119_8e5ae31c-0021-4396-bc08-f7aebeb877a2.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/30 to-transparent pointer-events-none" />
        </motion.div>

        {/* 4-column feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              {...fadeUp(0.3 + index * 0.1)}
              className="flex flex-col"
            >
              <h3 className="font-semibold text-base text-foreground mb-2.5 tracking-tight">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-light">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default SolutionSection;
