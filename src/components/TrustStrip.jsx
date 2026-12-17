import React from 'react';
import { PARTNERS_AND_RECOGNITION } from '../data/portfolioData';

export default function TrustStrip() {
  return (
    <section
      aria-label="Selected features and recognition"
      className="py-12 border-y border-white/10 bg-obsidian"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400">
            Selected Features, Film Festivals &amp; Creative Platforms
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:gap-x-14">
          {PARTNERS_AND_RECOGNITION.map((partner, index) => (
            <div
              key={index}
              className="group flex flex-col items-center cursor-default transition-all duration-300"
            >
              <span className="text-sm sm:text-base font-bold font-mono tracking-tight text-zinc-300 group-hover:text-white transition-colors">
                {partner.name}
              </span>
              <span className="text-xs font-mono text-zinc-400 group-hover:text-zinc-200 transition-colors">
                {partner.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
