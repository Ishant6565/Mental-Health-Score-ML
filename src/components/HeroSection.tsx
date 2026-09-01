import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, Github, Code2 } from 'lucide-react';
import { fadeUp } from '../lib/animations';

export const HeroSection: React.FC = () => {
  const [name, setName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setName('');
    }, 4000);
  };

  return (
    <section 
      id="home" 
      className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden bg-background"
    >
      {/* Background Video */}
      <video
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_120549_0cd82c36-56b3-4dd9-b190-069cfc3a623f.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
      />

      {/* Ambient Dark Overlay */}
      <div className="absolute inset-0 bg-black/45 z-[1] pointer-events-none" />

      {/* Bottom Gradient Fade to Black */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-background via-background/80 to-transparent z-[2] pointer-events-none" 
      />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-4xl mx-auto pt-28 md:pt-32 pb-16 flex flex-col items-center">
        
        {/* Author Tag: Developed by Ishant Gupta */}
        <motion.div 
          {...fadeUp(0)}
          className="flex items-center gap-3 mb-8"
        >
          <a
            href="https://github.com/Ishant6565/Mental-Health-Score-ML"
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass rounded-full px-4 py-1.5 flex items-center gap-2 border border-white/20 hover:border-white/40 transition-all group cursor-pointer shadow-lg"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Code2 className="w-3.5 h-3.5 text-zinc-300 group-hover:text-white transition-colors" />
            <span className="text-zinc-300 group-hover:text-white text-xs sm:text-sm font-medium tracking-wide transition-colors">
              Developed by <strong className="text-white font-semibold">Ishant Gupta</strong>
            </span>
          </a>
        </motion.div>

        {/* Heading: Mental Health / Wellness Focus */}
        <motion.h1
          {...fadeUp(0.1)}
          className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-[-2px] text-foreground mb-6 leading-[1.08]"
        >
          Decode Your <span className="font-serif italic font-normal text-foreground">Equilibrium</span> with AI
        </motion.h1>

        {/* Subtitle: Behavioral & Mental Health Science */}
        <motion.p
          {...fadeUp(0.2)}
          className="text-lg md:text-xl text-hero-subtitle max-w-2xl mx-auto mb-10 leading-relaxed font-light"
        >
          An evidence-backed Machine Learning system analyzing digital screen fatigue, circadian sleep rhythms, and lifestyle stress to safeguard your mental well-being.
        </motion.p>

        {/* Action Controls: Form & GitHub Button */}
        <motion.div 
          {...fadeUp(0.3)}
          className="w-full max-w-lg flex flex-col items-center gap-4"
        >
          <form
            onSubmit={handleSubmit}
            className="liquid-glass rounded-full p-2 w-full flex items-center gap-2 shadow-2xl group focus-within:border-border transition-all"
          >
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="bg-transparent border-none shadow-none flex-1 px-5 py-3 text-white placeholder:text-zinc-400 text-sm outline-none ring-0 focus:ring-0 focus:outline-none min-w-0"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="bg-foreground text-background font-semibold rounded-full px-8 py-3 text-xs md:text-sm tracking-wider uppercase transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              {isSubmitted ? (
                <>
                  <Check className="w-4 h-4 text-background" />
                  <span>WELCOME</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>GET STARTED</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Direct GitHub Link */}
          <a
            href="https://github.com/Ishant6565/Mental-Health-Score-ML"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors pt-2 group"
          >
            <Github className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
            <span>View Source Code on GitHub: <strong>Ishant6565/Mental-Health-Score-ML</strong></span>
          </a>
        </motion.div>

      </div>
    </section>
  );
};

export default HeroSection;
