import React from 'react';
import { Github, Activity, Linkedin, Twitter } from 'lucide-react';

export const Navbar: React.FC = () => {
  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "ML Predictor", href: "#predictor" },
    { name: "How It Works", href: "#how-it-works" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/10 px-6 md:px-20 py-3.5 flex items-center justify-between pointer-events-auto transition-all">
      {/* Left: Logo & Brand + Nav links */}
      <div className="flex items-center gap-8 md:gap-12">
        {/* Concentric Circles Logo + Text */}
        <a href="#home" className="flex items-center gap-3 group">
          <div className="w-7 h-7 rounded-full border-2 border-foreground/60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <div className="w-3 h-3 rounded-full border border-foreground/60" />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight font-sans">
            Mindloop
          </span>
        </a>

        {/* Center-left Nav Links */}
        <nav className="hidden lg:flex items-center gap-3 text-sm font-medium text-muted-foreground">
          {navLinks.map((link, index) => (
            <React.Fragment key={link.name}>
              <a
                href={link.href}
                className="hover:text-foreground transition-colors duration-200"
              >
                {link.name}
              </a>
              {index < navLinks.length - 1 && (
                <span className="text-muted-foreground/40 select-none">•</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right: ML Quick Trigger & GitHub / Socials */}
      <div className="flex items-center gap-3">
        <a
          href="#predictor"
          className="hidden sm:flex items-center gap-1.5 liquid-glass rounded-full px-4 py-2 text-xs font-semibold text-foreground hover:bg-foreground/10 transition-all cursor-pointer shadow-sm"
        >
          <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Predict Wellness</span>
        </a>

        <a
          href="https://github.com/Ishant6565/Mental-Health-Score-ML"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub Repository"
          title="View on GitHub"
          className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-foreground/90 hover:text-foreground hover:bg-foreground/10 transition-all hover:scale-105"
        >
          <Github className="w-4 h-4" />
        </a>

        <a
          href="https://linkedin.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-foreground/90 hover:text-foreground hover:bg-foreground/10 transition-all hover:scale-105"
        >
          <Linkedin className="w-4 h-4" />
        </a>

        <a
          href="https://twitter.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Twitter"
          className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-foreground/90 hover:text-foreground hover:bg-foreground/10 transition-all hover:scale-105"
        >
          <Twitter className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
};

export default Navbar;
