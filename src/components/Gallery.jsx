import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { PORTFOLIO_ITEMS } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

export default function Gallery({ onSelectProject }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [hoveredId, setHoveredId] = useState(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const categories = [
    { id: 'all', label: 'All Work' },
    { id: 'video', label: 'AI Video & Cinema' },
    { id: 'commercial', label: 'Commercial Campaigns' },
    { id: 'stills', label: 'Editorial & Stills' },
    { id: 'experimental', label: 'Sci-Fi Worldbuilding' },
  ];

  const filteredItems =
    activeCategory === 'all'
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((item) => item.category === activeCategory);

  const hasOddCount = filteredItems.length % 2 === 1;

  return (
    <section
      id="gallery"
      className="scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8 bg-obsidian relative"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header & Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-2 w-7 rounded-full aurora-gradient-bg" aria-hidden="true" />
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                Selected Works Archive
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
              <span className="text-white block font-extrabold">Selected Works.</span>
              <span className="text-zinc-400 block font-semibold mt-1">
                Commercial campaigns, brand films &amp; editorial frames.
              </span>
            </h2>
          </div>

          {/* Category Filter Switcher */}
          <div
            role="group"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-surface-1 border border-white/10 self-start lg:self-auto shadow-lg"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    trackEvent('gallery_filter', { category: cat.id });
                  }}
                  className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 select-none ${
                    isActive
                      ? 'bg-bone text-obsidian shadow-md font-semibold'
                      : 'text-zinc-300 hover:text-white hover:bg-surface-2'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 2-Column Gallery Grid (Flagship spans full width on odd counts to avoid orphans) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {filteredItems.map((item, idx) => (
            <GalleryCard
              key={item.id}
              item={item}
              isFeaturedSpan={hasOddCount && idx === 0}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={() => {
                trackEvent('project_open', { source: 'gallery', project: item.id });
                onSelectProject(item);
              }}
              isHovered={hoveredId === item.id}
              onHoverStart={() => setHoveredId(item.id)}
              onHoverEnd={() => setHoveredId(null)}
            />
          ))}
        </div>

        {/* Bottom Archive Attribution */}
        <div className="mt-16 text-center border-t border-white/10 pt-8">
          <p className="text-xs font-mono text-zinc-400">
            ALL WORKS DIRECTED &amp; FINISHED BY KAIROSE • 2024–2026 ARCHIVE
          </p>
        </div>
      </div>
    </section>
  );
}

function GalleryCard({
  item,
  isFeaturedSpan,
  prefersReducedMotion,
  onSelect,
  isHovered,
  onHoverStart,
  onHoverEnd,
}) {
  const videoRef = useRef(null);
  const isVideo = Boolean(item.videoUrl);
  const isVertical = item.aspectRatio === '9:16';

  // Programmatically play/pause video on hover or keyboard focus
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVideo) return;

    if (isHovered && !prefersReducedMotion) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isHovered, isVideo, prefersReducedMotion]);

  return (
    <button
      type="button"
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      onClick={onSelect}
      aria-label={`View project: ${item.title} (${item.deliverable})`}
      className={`group relative w-full text-left cursor-pointer rounded-3xl overflow-hidden bg-surface-1 border border-white/10 hover:border-white/30 transition-all duration-300 flex flex-col shadow-xl hover:shadow-2xl hover:-translate-y-1 ${
        isFeaturedSpan ? 'md:col-span-2' : ''
      }`}
    >
      {/* Media Canvas */}
      <div
        className={`relative w-full overflow-hidden bg-black ${
          isFeaturedSpan ? 'aspect-video md:aspect-[21/9]' : 'aspect-video'
        }`}
      >
        {isVideo ? (
          <>
            {isVertical && (
              <img
                src={item.posterUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none"
              />
            )}
            <video
              ref={videoRef}
              src={item.videoUrl}
              poster={item.posterUrl}
              muted
              loop
              playsInline
              preload="metadata"
              className={`relative z-[1] w-full h-full transition-transform duration-700 ${
                isVertical ? 'object-contain' : 'object-cover group-hover:scale-105'
              }`}
            />
          </>
        ) : (
          <img
            src={item.imageUrl}
            alt={`${item.title} — ${item.subtitle}`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        )}

        {/* Vignette Scrim */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent opacity-65 group-hover:opacity-45 transition-opacity pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10 pointer-events-none">
          <span className="text-xs font-mono font-medium px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-white truncate max-w-[70%]">
            {item.client}
          </span>

          <span className="text-xs font-mono px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-zinc-200 shrink-0">
            {item.duration}
          </span>
        </div>

        {/* Center Hover Action */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity z-10 pointer-events-none">
          <div className="px-6 py-3 rounded-full bg-bone text-obsidian text-sm font-semibold flex items-center gap-2.5 shadow-2xl scale-95 group-hover:scale-100 transition-transform">
            <Play className="w-4 h-4 fill-current text-obsidian" />
            <span>{isVideo ? 'Watch Film' : 'View Editorial'}</span>
          </div>
        </div>

        {/* Bottom Media Overlay */}
        <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-xs font-mono text-zinc-300 pointer-events-none">
          <span className="text-zinc-200 font-medium uppercase">{item.deliverable}</span>
          <span className="text-zinc-300">{item.views} VIEWS</span>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-6 flex-1 flex flex-col justify-between bg-surface-1 border-t border-white/5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-bone tracking-tight transition-colors line-clamp-1">
              {item.title}
            </h3>
            <ArrowUpRight className="w-5 h-5 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
          </div>

          <p className="text-sm font-medium text-zinc-300 line-clamp-1 mb-2.5">
            {item.subtitle}
          </p>

          <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2 font-normal">
            {item.overview}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-zinc-400">
          <span>FORMAT: {item.aspectRatio}</span>
          <span>YEAR: {item.year}</span>
          <span className="text-zinc-200 font-semibold">{item.badge}</span>
        </div>
      </div>
    </button>
  );
}
