import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Hls from 'hls.js';
import { 
  MessageSquare, 
  Moon, 
  Smartphone, 
  Activity, 
  HeartHandshake,
  ArrowUpRight
} from 'lucide-react';
import { fadeUp } from '../lib/animations';

interface CTASectionProps {
  onFeedbackClick?: () => void;
}

const wellnessSuggestions = [
  {
    icon: Moon,
    title: "Prioritize Sleep Architecture",
    description: "Aim for 7.5–8.5 hours of uninterrupted circadian sleep. Disconnect from screens 45 minutes before bed to allow melatonin synthesis.",
  },
  {
    icon: Smartphone,
    title: "Implement Digital Fasting",
    description: "Schedule 2–3 daily offline focus blocks. Disable non-essential social notifications and turn phone displays to grayscale to reduce dopamine spikes.",
  },
  {
    icon: Activity,
    title: "Daily Somatic Movement",
    description: "30+ minutes of brisk walking, cardio, or strength exercise helps metabolize elevated cortisol and triggers neuroprotective endorphins.",
  },
  {
    icon: HeartHandshake,
    title: "Seek Timely Professional Care",
    description: "If distress or emotional fatigue persists, reach out to a licensed psychologist, student support counselor, or local mental health helpline.",
  }
];

export const CTASection: React.FC<CTASectionProps> = ({
  onFeedbackClick,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const hlsUrl = "https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8";
    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {
          // Autoplay policy handle
        });
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS for Safari
      video.src = hlsUrl;
      video.addEventListener('loadedmetadata', () => {
        video.play().catch(() => {});
      });
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, []);

  return (
    <section className="relative py-16 sm:py-24 md:py-40 border-t border-border/30 overflow-hidden bg-background">
      {/* Background HLS Video Stream */}
      <video
        ref={videoRef}
        muted
        autoPlay
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none opacity-65"
      />

      {/* Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/50 to-black/95 z-[1] pointer-events-none" />

      {/* CTA Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 flex flex-col items-center">
        
        {/* Concentric Circles Logo Icon */}
        <motion.div 
          {...fadeUp(0)}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-foreground/60 flex items-center justify-center mb-4 sm:mb-6 shadow-xl"
        >
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-foreground/60" />
        </motion.div>

        {/* Heading in Instrument Serif italic */}
        <motion.h2 
          {...fadeUp(0.1)}
          className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-medium tracking-tight text-foreground font-serif italic mb-3 sm:mb-4 text-center leading-[1.1]"
        >
          Start Your Journey
        </motion.h2>

        {/* Subtitle */}
        <motion.p 
          {...fadeUp(0.15)}
          className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-2xl text-center mb-8 sm:mb-12 leading-relaxed font-light px-2"
        >
          Navigating mental health begins with awareness, evidence-backed daily habits, and an openness to share experiences. Here are recommended protocols to protect and restore your psychological equilibrium.
        </motion.p>

        {/* 4 Actionable Wellness Protocol Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5 w-full mb-8 sm:mb-12">
          {wellnessSuggestions.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                {...fadeUp(0.2 + index * 0.08)}
                className="liquid-glass rounded-2xl p-4 sm:p-5 md:p-6 bg-card/60 border border-border/30 hover:border-border/60 transition-all flex items-start gap-3 sm:gap-4"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-foreground/10 flex items-center justify-center shrink-0 text-foreground">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm md:text-base font-semibold text-foreground mb-1 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs md:text-sm text-muted-foreground leading-relaxed font-light">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Action Buttons: Feedback + Retest */}
        <motion.div 
          {...fadeUp(0.5)}
          className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 justify-center w-full max-w-md"
        >
          <motion.button
            type="button"
            onClick={onFeedbackClick}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="w-full sm:w-auto bg-foreground text-background font-semibold rounded-xl px-6 sm:px-8 py-3 sm:py-3.5 text-xs sm:text-sm hover:bg-foreground/90 transition-all cursor-pointer shadow-xl flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Share Feedback</span>
          </motion.button>

          <a
            href="#predictor"
            className="w-full sm:w-auto liquid-glass rounded-xl px-6 sm:px-8 py-3 sm:py-3.5 text-foreground font-semibold text-xs sm:text-sm hover:bg-foreground/10 transition-all cursor-pointer shadow-lg text-center flex items-center justify-center gap-1.5"
          >
            <span>Retest Score</span>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
        </motion.div>

      </div>
    </section>
  );
};

export default CTASection;
