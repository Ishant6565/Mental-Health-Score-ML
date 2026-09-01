import React from 'react';
import { Mail, Github } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="py-8 sm:py-12 px-4 sm:px-8 md:px-28 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 border-t border-border/20 bg-background text-muted-foreground text-xs sm:text-sm">
      {/* Left: Developer Attribution & Copyright */}
      <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 text-center md:text-left font-light">
        <span>© 2026 Mindloop.</span>
        <span className="hidden sm:inline text-border">•</span>
        <span>
          Developed by <strong className="text-foreground font-semibold">Ishant Gupta</strong>
        </span>
      </div>

      {/* Right: Contact & GitHub Links */}
      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 font-normal text-center">
        <a 
          href="mailto:ishantgupta6094@gmail.com" 
          className="hover:text-foreground transition-colors flex items-center gap-1.5 text-[11px] sm:text-xs md:text-sm"
        >
          <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-foreground shrink-0" />
          <span>ishantgupta6094@gmail.com</span>
        </a>
        <a 
          href="https://github.com/Ishant6565/Mental-Health-Score-ML" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="hover:text-foreground transition-colors flex items-center gap-1.5 text-[11px] sm:text-xs md:text-sm"
        >
          <Github className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-foreground shrink-0" />
          <span>GitHub Repo</span>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
