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
      className={`inline-block mr-[0.28em] last:mr-0 transition-colors ${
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
      className="relative bg-background pt-0 pb-32 md:pb-44 px-6 md:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        
        {/* Large 800x800 Video */}
        <div className="w-full max-w-[800px] aspect-square rounded-3xl overflow-hidden mb-24 relative bg-card shadow-2xl border border-border/20">
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_132944_a0d124bb-eaa1-4082-aa30-2310efb42b4b.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Scroll-Driven Word Reveal: Paragraph 1 */}
        <div className="text-2xl md:text-4xl lg:text-5xl font-medium tracking-[-1px] leading-[1.3] text-center max-w-5xl mx-auto flex flex-wrap justify-center">
          {words1.map((word, index) => {
            const cleanWord = word.replace(/[^a-zA-Z]/g, "").toLowerCase();
            const isHighlight = highlightWords.has(cleanWord);
            const start = (index / totalWords) * 0.9;
            const end = ((index + 1) / totalWords) * 0.9 + 0.05;

            return (
              <Word
                key={`p1-${word}-${index}`}
                progress={scrollYProgress}
                range={[start, Math.min(end, 1)]}
                isSpecialHighlight={isHighlight}
              >
                {word}
              </Word>
            );
          })}
        </div>

        {/* Scroll-Driven Word Reveal: Paragraph 2 */}
        <div className="text-xl md:text-2xl lg:text-3xl font-medium mt-10 text-center max-w-4xl mx-auto leading-relaxed flex flex-wrap justify-center text-muted-foreground">
          {words2.map((word, index) => {
            const globalIndex = words1.length + index;
            const start = (globalIndex / totalWords) * 0.9;
            const end = ((globalIndex + 1) / totalWords) * 0.9 + 0.05;

            return (
              <Word
                key={`p2-${word}-${index}`}
                progress={scrollYProgress}
                range={[start, Math.min(end, 1)]}
              >
                {word}
              </Word>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default MissionSection;
