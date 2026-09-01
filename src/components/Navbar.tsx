import React, { useState } from 'react';
import { Github, Activity, Linkedin, Twitter, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "ML Predictor", href: "#predictor" },
    { name: "How It Works", href: "#how-it-works" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black/85 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 md:px-20 py-3 flex items-center justify-between pointer-events-auto transition-all">
      {/* Left: Logo & Brand + Nav links */}
      <div className="flex items-center gap-6 md:gap-12">
        {/* Concentric Circles Logo + Text */}
        <a href="#home" className="flex items-center gap-2.5 sm:gap-3 group">
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-foreground/60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-foreground/60" />
          </div>
          <span className="font-bold text-base sm:text-lg text-foreground tracking-tight font-sans">
            Mindloop
          </span>
        </a>

        {/* Desktop Nav Links */}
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

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <a
          href="#predictor"
          className="flex items-center gap-1.5 liquid-glass rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold text-foreground hover:bg-foreground/10 transition-all cursor-pointer shadow-sm"
        >
          <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 animate-pulse" />
          <span>Predict</span>
        </a>

        <a
          href="https://github.com/Ishant6565/Mental-Health-Score-ML"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub Repository"
          title="View on GitHub"
          className="liquid-glass w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-foreground/90 hover:text-foreground hover:bg-foreground/10 transition-all hover:scale-105"
        >
          <Github className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </a>

        <a
          href="https://linkedin.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className="hidden sm:flex liquid-glass w-10 h-10 rounded-full items-center justify-center text-foreground/90 hover:text-foreground hover:bg-foreground/10 transition-all hover:scale-105"
        >
          <Linkedin className="w-4 h-4" />
        </a>

        <a
          href="https://twitter.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Twitter"
          className="hidden sm:flex liquid-glass w-10 h-10 rounded-full items-center justify-center text-foreground/90 hover:text-foreground hover:bg-foreground/10 transition-all hover:scale-105"
        >
          <Twitter className="w-4 h-4" />
        </a>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(prev => !prev)}
          className="lg:hidden liquid-glass w-8 h-8 rounded-full flex items-center justify-center text-foreground/90 hover:text-foreground active:scale-95"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden absolute top-full left-0 right-0 bg-black/95 backdrop-blur-2xl border-b border-white/10 px-6 py-5 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex flex-col gap-3 text-sm font-medium">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-zinc-300 hover:text-white py-2 border-b border-white/5 transition-colors flex items-center justify-between"
                >
                  <span>{link.name}</span>
                  <span className="text-zinc-500 text-xs">→</span>
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com/Ishant6565/Mental-Health-Score-ML"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 liquid-glass rounded-xl py-2.5 px-3 text-xs font-semibold text-center text-white flex items-center justify-center gap-2"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub Repo</span>
              </a>
              <a
                href="#predictor"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 bg-white text-black font-semibold rounded-xl py-2.5 px-3 text-xs text-center flex items-center justify-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                <span>Run Predictor</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
