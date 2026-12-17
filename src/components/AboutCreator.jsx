import React from 'react';
import { CREATOR_INFO, SERVICE_PACKAGES } from '../data/portfolioData';
import { Check, Clock, ArrowRight } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

export default function AboutCreator({ onOpenInquiry }) {
  return (
    <section
      id="about"
      className="scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8 bg-obsidian border-t border-white/10 relative"
    >
      <div className="max-w-7xl mx-auto">
        {/* Creator Bio Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
          {/* Creator Portrait */}
          <div className="lg:col-span-5 relative group">
            <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-surface-1 border border-white/15 shadow-2xl">
              <img
                src={CREATOR_INFO.portraitUrl}
                alt={`Portrait of ${CREATOR_INFO.name}, ${CREATOR_INFO.title}`}
                loading="lazy"
                className="w-full h-full object-cover filter grayscale contrast-125 group-hover:grayscale-0 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent opacity-80" />

              {/* Monogram Overlay */}
              <div className="absolute bottom-6 left-6 right-6">
                <span className="text-xs font-mono text-zinc-300 block uppercase mb-1">
                  AI Commercial Director &amp; Filmmaker
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {CREATOR_INFO.name}
                </h3>
                <span className="text-xs font-mono text-zinc-300 mt-1 block">
                  {CREATOR_INFO.location} • {CREATOR_INFO.statusBadge}
                </span>
              </div>
            </div>
          </div>

          {/* About & Capabilities */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2">
              <span className="h-2 w-7 rounded-full aurora-gradient-bg" aria-hidden="true" />
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                Philosophy &amp; Direction
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
              <span className="text-white block font-extrabold">About Kairose.</span>
              <span className="text-zinc-400 block font-semibold mt-1">
                Traditional film craft, delivered at modern campaign speed.
              </span>
            </h2>

            <p className="text-base text-zinc-200 leading-relaxed font-normal">
              {CREATOR_INFO.bio}
            </p>

            <p className="text-base text-zinc-400 leading-relaxed font-normal">
              {CREATOR_INFO.secondaryBio}
            </p>

            {/* Client-Facing Core Capabilities */}
            <div className="pt-4">
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 block mb-3">
                Core Capabilities
              </span>
              <div className="flex flex-wrap gap-2">
                {CREATOR_INFO.capabilities.map((capability) => (
                  <span
                    key={capability}
                    className="px-3.5 py-2 rounded-lg text-xs font-mono bg-surface-1 border border-white/10 text-zinc-200 hover:border-white/25 transition-colors"
                  >
                    {capability}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Commercial Commission Packages */}
        <div className="border-t border-white/10 pt-20">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="h-2 w-7 rounded-full aurora-gradient-bg" aria-hidden="true" />
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                Services &amp; Partnerships
              </span>
            </div>

            <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Commission Capabilities.
            </h3>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 font-normal">
              End-to-end production packages tailored for creative agencies, brands, record labels, and editorial teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {SERVICE_PACKAGES.map((pkg, idx) => (
              <div
                key={idx}
                className={`relative rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 border ${
                  pkg.popular
                    ? 'bg-surface-2 border-white/30 shadow-2xl md:scale-[1.02]'
                    : 'bg-surface-1 border-white/10 hover:border-white/25'
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-bone text-obsidian text-[11px] font-mono font-bold tracking-wider uppercase shadow-md whitespace-nowrap">
                    Most Requested
                  </div>
                )}

                <div>
                  <div className="text-xs font-mono text-zinc-300 font-semibold uppercase mb-1.5">
                    {pkg.target}
                  </div>

                  <h4 className="text-xl font-bold text-white tracking-tight mb-3">
                    {pkg.title}
                  </h4>

                  <p className="text-sm text-zinc-300 leading-relaxed mb-6 font-normal">
                    {pkg.description}
                  </p>

                  <div className="space-y-2.5 mb-8">
                    <span className="text-xs font-mono text-zinc-400 block uppercase">
                      Deliverables Included
                    </span>
                    {pkg.deliverables.map((item, dIdx) => (
                      <div key={dIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-zinc-400" />
                      Typical Timeline
                    </span>
                    <span className="text-white font-semibold">{pkg.timeline}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('cta_click', { location: 'service_package', package: pkg.title });
                      onOpenInquiry({
                        projectType: pkg.inquiryCategory,
                        referenceProject: pkg.title,
                      });
                    }}
                    className={`w-full min-h-[48px] py-3 rounded-full text-sm font-semibold transition-all active:scale-95 flex items-center justify-center gap-2 ${
                      pkg.popular
                        ? 'bg-bone text-obsidian hover:bg-white shadow-md'
                        : 'bg-surface-2 hover:bg-surface-3 text-bone border border-white/15'
                    }`}
                  >
                    <span>Request Scope &amp; Quote</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
