import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

interface WordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  isSpecialHighlight?: boolean;
}

const Word: React.FC<WordProps> = ({ children, progress, range, isSpecialHighlight }) => {
  const opacity = useTransform(progress, range, [0.15, 1]);

  return (
    <motion.span
      style={{ opacity }}
      className={`inline-block mr-[0.25em] last:mr-0 transition-colors ${
        isSpecialHighlight
          ? 'text-foreground font-semibold drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]'
          : 'text-hero-subtitle font-normal'
      }`}
    >
      {children}
    </motion.span>
  );
};

export const MissionSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.3"],
  });

  const paragraph1Text = "We're engineering an intelligent sanctuary where self-awareness meets quantitative science — where students decode burnout, understand cognitive fatigue, and transform daily habits into enduring mental resilience.";
  const paragraph2Text = "A predictive framework where neuroscience, circadian recovery, and machine intelligence flow together — with zero judgment, actionable clarity, and proactive emotional balance.";

  const words1 = paragraph1Text.split(" ");
  const words2 = paragraph2Text.split(" ");
  const totalWords = words1.length + words2.length;

  const highlightWords = new Set(["self-awareness", "meets", "quantitative", "science", "mental", "resilience."]);

  return (
    <section 
      id="philosophy" 
      ref={containerRef} 
      className="relative bg-background pt-0 pb-16 sm:pb-24 md:pb-36 px-4 sm:px-6 md:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        
        {/* Large Video - 3D Visual Artwork */}
        <div className="w-full max-w-[800px] aspect-square rounded-2xl sm:rounded-3xl overflow-hidden mb-12 sm:mb-20 relative bg-card shadow-2xl border border-border/20">
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_132944_a0d124bb-eaa1-4082-aa30-2310efb42b4b.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/30 to-transparent pointer-events-none" />
        </div>

        {/* Scroll-Driven Text Content */}
        <div className="w-full max-w-4xl mx-auto text-left flex flex-col gap-8 sm:gap-12">
          
          {/* Paragraph 1 */}
          <p className="text-xl sm:text-3xl md:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.3] sm:leading-[1.2]">
            {words1.map((word, i) => {
              const start = i / totalWords;
              const end = start + (1 / totalWords);
              return (
                <Word
                  key={`p1-${i}`}
                  progress={scrollYProgress}
                  range={[start, end]}
                  isSpecialHighlight={highlightWords.has(word)}
                >
                  {word}
                </Word>
              );
            })}
          </p>

          {/* Paragraph 2 */}
          <p className="text-xl sm:text-3xl md:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.3] sm:leading-[1.2]">
            {words2.map((word, i) => {
              const globalIndex = words1.length + i;
              const start = globalIndex / totalWords;
              const end = start + (1 / totalWords);
              return (
                <Word
                  key={`p2-${i}`}
                  progress={scrollYProgress}
                  range={[start, end]}
                >
                  {word}
                </Word>
              );
            })}
          </p>

        </div>

      </div>
    </section>
  );
};

export default MissionSection;
