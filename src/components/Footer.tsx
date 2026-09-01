import React from 'react';
import { Mail, Github } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="py-12 px-8 md:px-28 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-border/20 bg-background text-muted-foreground text-sm">
      {/* Left: Developer Attribution & Copyright */}
      <div className="flex flex-col sm:flex-row items-center gap-2 text-center md:text-left font-light">
        <span>© 2026 Mindloop.</span>
        <span className="hidden sm:inline text-border">•</span>
        <span>
          Developed by <strong className="text-foreground font-semibold">Ishant Gupta</strong>
        </span>
      </div>

      {/* Right: Contact & GitHub Links */}
      <div className="flex items-center gap-6 font-normal">
        <a 
          href="mailto:ishantgupta6094@gmail.com" 
          className="hover:text-foreground transition-colors flex items-center gap-2 text-xs sm:text-sm"
        >
          <Mail className="w-4 h-4 text-foreground" />
          <span>Contact: ishantgupta6094@gmail.com</span>
        </a>
        <a 
          href="https://github.com/Ishant6565/Mental-Health-Score-ML" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="hover:text-foreground transition-colors flex items-center gap-1.5 text-xs sm:text-sm"
        >
          <Github className="w-4 h-4 text-foreground" />
          <span>GitHub</span>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
