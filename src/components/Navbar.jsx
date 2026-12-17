import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import KairoseLogo from './KairoseLogo';
import { CREATOR_INFO } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

export default function Navbar({ onOpenInquiry }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Selected Works', href: '#gallery' },
    { label: 'About & Services', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 transition-all duration-300 px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
      <div
        className={`max-w-7xl mx-auto rounded-full transition-all duration-300 border ${
          isScrolled
            ? 'bg-obsidian/90 backdrop-blur-md border-white/15 shadow-2xl py-2.5 px-4 sm:px-6'
            : 'bg-console/85 backdrop-blur-sm border-white/10 py-3 px-4 sm:px-6'
        } flex items-center justify-between relative`}
      >
        {/* Left: Brand Logo */}
        <div className="flex items-center">
          <a href="#home" className="flex items-center rounded-full" aria-label="Kairose home">
            <KairoseLogo size="md" />
          </a>
        </div>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 absolute left-1/2 -translate-x-1/2 bg-surface-1/80 border border-white/10 rounded-full px-1.5 py-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-surface-2 rounded-full transition-colors tracking-tight"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              trackEvent('cta_click', { location: 'navbar' });
              onOpenInquiry();
            }}
            className="group relative inline-flex items-center gap-2 min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 bg-bone text-obsidian hover:bg-white active:scale-95 shadow-md"
          >
            <span>Initiate Project</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full bg-surface-2 text-zinc-200 hover:text-white border border-white/15 transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="lg:hidden max-w-7xl mx-auto mt-2 rounded-2xl bg-surface-1 border border-white/15 p-5 backdrop-blur-xl shadow-2xl motion-menu-in"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[48px] px-4 py-3 rounded-xl text-base font-medium text-zinc-200 hover:text-white hover:bg-surface-2 transition-colors flex items-center justify-between"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-5 h-5 opacity-70" />
              </a>
            ))}
            <div className="pt-3 mt-1 border-t border-white/10 flex items-center justify-between px-2 text-xs sm:text-sm font-mono text-zinc-400">
              <span>{CREATOR_INFO.location}</span>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  trackEvent('cta_click', { location: 'mobile_menu' });
                  onOpenInquiry();
                }}
                className="min-h-[44px] px-2 text-white font-semibold hover:underline"
              >
                Start a Project →
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
