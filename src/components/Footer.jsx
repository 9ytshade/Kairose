import React from 'react';
import { CREATOR_INFO } from '../data/portfolioData';
import { ArrowUp } from 'lucide-react';
import KairoseLogo from './KairoseLogo';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialLinks = [
    { label: 'Instagram', href: CREATOR_INFO.socials.instagram },
    { label: 'X / Twitter', href: CREATOR_INFO.socials.x },
    { label: 'YouTube', href: CREATOR_INFO.socials.youtube },
    { label: 'LinkedIn', href: CREATOR_INFO.socials.linkedin },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="bg-obsidian border-t border-white/10 py-16 px-4 sm:px-6 lg:px-8 relative text-bone">
      <div className="max-w-7xl mx-auto flex flex-col justify-between space-y-12">
        {/* Main Footer Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-12 border-b border-white/10">
          {/* Brand Summary */}
          <div className="space-y-3">
            <KairoseLogo size="lg" />
            <p className="text-sm text-zinc-400 max-w-sm font-normal leading-relaxed">
              {CREATOR_INFO.tagline} {CREATOR_INFO.subTagline}
            </p>
          </div>

          {/* Social & Direct Contact Links */}
          <nav
            aria-label="Social links"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-mono"
          >
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center text-zinc-300 hover:text-white transition-colors"
              >
                {social.label}
              </a>
            ))}
            <a
              href={`mailto:${CREATOR_INFO.socials.email}`}
              className="min-h-[44px] inline-flex items-center text-white hover:text-zinc-200 underline font-semibold"
            >
              Direct Email
            </a>
          </nav>

          {/* Back to Top Button (44px+ target) */}
          <button
            type="button"
            onClick={scrollToTop}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-1 hover:bg-surface-2 border border-white/15 text-zinc-200 hover:text-white transition-all hover:scale-105 active:scale-95 group shadow-md"
            aria-label="Back to top"
            title="Back to Top"
          >
            <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* Bottom Copyright Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded-full aurora-gradient-bg" aria-hidden="true" />
            <span>KAIROSE DIRECTING ARCHIVE © 2024–2026</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>COMMERCIAL ADS • BRAND FILMS • EDITORIAL</span>
            <span className="hidden sm:inline">•</span>
            <span>ALL RIGHTS RESERVED</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
