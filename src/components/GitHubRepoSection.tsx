import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Github, ArrowUpRight, Copy, Check, Terminal } from 'lucide-react';
import { fadeUp } from '../lib/animations';

export const GitHubRepoSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const repoUrl = "https://github.com/Ishant6565/Mental-Health-Score-ML";
  const cloneCmd = "git clone https://github.com/Ishant6565/Mental-Health-Score-ML.git";

  const handleCopy = () => {
    navigator.clipboard.writeText(cloneCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="repository" className="py-24 md:py-32 px-6 md:px-12 bg-background border-t border-border/30 relative">
      <div className="max-w-5xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.span 
            {...fadeUp(0)}
            className="text-xs tracking-[3px] uppercase text-muted-foreground font-semibold block mb-3"
          >
            OPEN SOURCE ARCHITECTURE
          </motion.span>
          <motion.h2 
            {...fadeUp(0.1)}
            className="text-3xl md:text-5xl font-medium tracking-tight text-foreground mb-4"
          >
            Explore the <span className="font-serif italic font-normal text-foreground">Codebase</span> on GitHub
          </motion.h2>
          <motion.p 
            {...fadeUp(0.2)}
            className="text-muted-foreground text-sm md:text-base leading-relaxed font-light"
          >
            Full source code, Scikit-learn feature engineering pipelines, FastAPI microservices, and Docker configurations are publicly accessible.
          </motion.p>
        </div>

        {/* Liquid Glass Repo Card */}
        <motion.div 
          {...fadeUp(0.3)}
          className="liquid-glass rounded-3xl p-6 sm:p-10 bg-card/80 border border-border/40 shadow-2xl relative overflow-hidden"
        >
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/30">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-foreground/10 flex items-center justify-center text-foreground shrink-0 shadow-inner">
                <Github className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
                    Ishant6565 / Mental-Health-Score-ML
                  </h3>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-foreground/10 text-foreground border border-border/40">
                    Public
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  End-to-End Behavioral ML Engine &amp; REST Microservice
                </p>
              </div>
            </div>

            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-foreground text-background font-semibold rounded-xl px-5 py-2.5 text-xs sm:text-sm hover:bg-foreground/90 transition-all shadow-md shrink-0 cursor-pointer"
            >
              <Github className="w-4 h-4" />
              <span>Star on GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </a>
          </div>

          {/* Core System Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-8 border-b border-border/30">
            <div className="p-4 rounded-2xl bg-secondary/30 border border-border/20">
              <span className="text-[10px] font-mono text-muted-foreground uppercase block mb-1">ACCURACY</span>
              <span className="text-base sm:text-lg font-bold font-mono text-foreground">R² 0.8775</span>
              <span className="text-[10px] text-muted-foreground block mt-0.5">Tuned Random Forest</span>
            </div>

            <div className="p-4 rounded-2xl bg-secondary/30 border border-border/20">
              <span className="text-[10px] font-mono text-muted-foreground uppercase block mb-1">BACKEND</span>
              <span className="text-base sm:text-lg font-bold font-mono text-foreground">FastAPI</span>
              <span className="text-[10px] text-muted-foreground block mt-0.5">Python 3.11+ Microservice</span>
            </div>

            <div className="p-4 rounded-2xl bg-secondary/30 border border-border/20">
              <span className="text-[10px] font-mono text-muted-foreground uppercase block mb-1">INFERENCE</span>
              <span className="text-base sm:text-lg font-bold font-mono text-foreground">&lt; 15 ms</span>
              <span className="text-[10px] text-muted-foreground block mt-0.5">Vectorized Pipeline</span>
            </div>

            <div className="p-4 rounded-2xl bg-secondary/30 border border-border/20">
              <span className="text-[10px] font-mono text-muted-foreground uppercase block mb-1">DEPLOYMENT</span>
              <span className="text-base sm:text-lg font-bold font-mono text-foreground">Docker</span>
              <span className="text-[10px] text-muted-foreground block mt-0.5">Containerized CI/CD</span>
            </div>
          </div>

          {/* Clone Command Snippet */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="w-full sm:w-auto flex-1 flex items-center gap-3 bg-secondary/40 border border-border/30 rounded-xl px-4 py-2.5 font-mono text-xs text-foreground overflow-x-auto">
              <Terminal className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="select-all truncate">{cloneCmd}</span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="liquid-glass rounded-xl px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-foreground/10 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer border border-border/40 shadow-sm"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied to clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Clone Command</span>
                </>
              )}
            </button>
          </div>

        </motion.div>

      </div>
    </section>
  );
};

export default GitHubRepoSection;
