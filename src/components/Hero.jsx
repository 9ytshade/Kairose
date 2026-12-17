import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Maximize2,
} from 'lucide-react';
import { CREATOR_INFO, PORTFOLIO_ITEMS } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

export default function Hero({ onOpenProject, onOpenInquiry }) {
  const reels = PORTFOLIO_ITEMS.filter((item) => item.videoUrl).slice(0, 5);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isHoveringReel, setIsHoveringReel] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const videoRef = useRef(null);
  const reelContainerRef = useRef(null);

  const activeReel = reels[currentIndex] || reels[0];
  const isVerticalReel = activeReel?.aspectRatio === '9:16';

  // Detect reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
      if (mediaQuery.matches) {
        setIsPlaying(false);
      }
    };
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // Pause hero playback when scrolled out of viewport
  useEffect(() => {
    const node = reelContainerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Sync video element play/pause state with viewport visibility & user controls
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying && isInView && !prefersReducedMotion) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying, isInView, prefersReducedMotion, currentIndex]);

  // Reset playback timestamp when changing slides
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = 0;
    if (isPlaying && isInView && !prefersReducedMotion) {
      video.play().catch(() => {});
    }
  }, [currentIndex]);

  // Auto-advance every 8s only when actively playing, muted, visible, and not hovered
  useEffect(() => {
    if (isHoveringReel || !isPlaying || !isMuted || !isInView || prefersReducedMotion) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reels.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [isHoveringReel, isPlaying, isMuted, isInView, prefersReducedMotion, reels.length]);

  const handlePrev = (e) => {
    e?.stopPropagation();
    const nextIdx = (currentIndex - 1 + reels.length) % reels.length;
    setCurrentIndex(nextIdx);
    trackEvent('reel_switch', { direction: 'prev', reel: reels[nextIdx]?.id });
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    const nextIdx = (currentIndex + 1) % reels.length;
    setCurrentIndex(nextIdx);
    trackEvent('reel_switch', { direction: 'next', reel: reels[nextIdx]?.id });
  };

  const togglePlay = (e) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleMute = (e) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleOpenActiveReel = () => {
    trackEvent('project_open', { source: 'hero_reel', project: activeReel.id });
    onOpenProject(activeReel);
  };

  return (
    <section
      id="home"
      className="relative pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 bg-obsidian overflow-hidden"
    >
      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Minimal Editorial Headline Block */}
        <div className="max-w-4xl mb-8 sm:mb-10 pt-2">
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-zinc-400 mb-3">
            AI Commercial Director • Brand Filmmaker
          </p>

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-[0.98] uppercase">
            <span className="text-white block tracking-tight">KAIROSE</span>
            <span className="text-zinc-400 block font-semibold text-xl sm:text-3xl md:text-4xl normal-case tracking-tight mt-2.5">
              AI filmmaker, commercial ads creator &amp; visual director.
            </span>
          </h1>

          <p className="mt-4 sm:mt-5 text-base sm:text-lg text-zinc-300 max-w-2xl font-normal leading-relaxed">
            High-impact commercials, luxury brand films, and narrative cinema,
            concepted, directed, and finished end to end.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#gallery"
              onClick={() => trackEvent('cta_click', { location: 'hero_work' })}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-full text-sm font-semibold bg-bone text-obsidian hover:bg-white active:scale-95 transition-all shadow-subtle group"
            >
              <span>Explore Selected Works</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <button
              type="button"
              onClick={() => {
                trackEvent('cta_click', { location: 'hero_inquiry' });
                onOpenInquiry();
              }}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-full text-sm font-semibold bg-surface-1 border border-white/15 text-bone hover:border-white/35 hover:bg-surface-2 active:scale-95 transition-all shadow-subtle group"
            >
              <span>Initiate Project</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Clean Cinema Reel Viewport */}
        <div
          ref={reelContainerRef}
          className="relative group"
          onMouseEnter={() => setIsHoveringReel(true)}
          onMouseLeave={() => setIsHoveringReel(false)}
        >
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-surface-1 border border-white/15 shadow-2xl">
            <div className="relative aspect-video w-full bg-obsidian overflow-hidden">
              {/* Ambient backdrop for 9:16 vertical reels so framing is preserved */}
              {isVerticalReel && (
                <img
                  src={activeReel.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none"
                />
              )}

              <video
                key={activeReel.id}
                ref={videoRef}
                src={activeReel.videoUrl}
                poster={activeReel.posterUrl}
                autoPlay={!prefersReducedMotion}
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                onClick={handleOpenActiveReel}
                className={`relative z-[1] w-full h-full cursor-pointer transition-opacity duration-500 ${
                  isVerticalReel ? 'object-contain' : 'object-cover'
                }`}
              />

              {/* Subtle Bottom Gradient Scrim for Legibility */}
              <div className="absolute inset-0 z-[2] bg-gradient-to-t from-obsidian/95 via-obsidian/20 to-transparent pointer-events-none" />

              {/* Manual Left & Right Arrow Controls (44px+ targets) */}
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/65 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-105 active:scale-95 z-20 shadow-xl"
                aria-label="Previous reel"
                title="Previous Reel"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/65 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-105 active:scale-95 z-20 shadow-xl"
                aria-label="Next reel"
                title="Next Reel"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              {/* Floating Bottom Reel Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-7 flex flex-col gap-4 z-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleOpenActiveReel}
                    className="max-w-xl text-left group/title rounded-lg"
                  >
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400 block mb-1">
                      Now Showing • {activeReel.deliverable}
                    </span>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight group-hover/title:text-zinc-200 transition-colors">
                      {activeReel.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-300 mt-1 font-normal">
                      {activeReel.subtitle}
                    </p>
                  </button>

                  {/* Player Controls & Initiate Project CTA */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="w-11 h-11 flex items-center justify-center rounded-full bg-black/75 hover:bg-black text-white backdrop-blur-md border border-white/20 transition-all active:scale-95"
                      title={isPlaying ? 'Pause Video' : 'Play Video'}
                      aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={toggleMute}
                      className="w-11 h-11 flex items-center justify-center rounded-full bg-black/75 hover:bg-black text-white backdrop-blur-md border border-white/20 transition-all active:scale-95"
                      title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenActiveReel}
                      className="w-11 h-11 flex items-center justify-center rounded-full bg-black/75 hover:bg-black text-white backdrop-blur-md border border-white/20 transition-all active:scale-95"
                      title="Expand Project Details"
                      aria-label={`Open full view for ${activeReel.title}`}
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        trackEvent('cta_click', { location: 'hero_reel_cta', reel: activeReel.id });
                        onOpenInquiry({
                          projectType: activeReel.inquiryCategory,
                          referenceProject: activeReel.title,
                        });
                      }}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-white text-obsidian hover:bg-zinc-200 text-xs sm:text-sm font-semibold backdrop-blur-md transition-all active:scale-95 shadow-lg"
                    >
                      <span>Initiate Project</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Minimal Slide Progress Bar with 44px Accessible Tap Targets */}
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    {String(currentIndex + 1).padStart(2, '0')} / {String(reels.length).padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-1" role="tablist" aria-label="Featured showreel selector">
                    {reels.map((reel, idx) => (
                      <button
                        key={reel.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === currentIndex}
                        aria-label={`Show reel ${idx + 1}: ${reel.title}`}
                        onClick={() => {
                          setCurrentIndex(idx);
                          trackEvent('reel_switch', { direction: 'indicator', reel: reel.id });
                        }}
                        className="min-h-[44px] px-1 flex items-center justify-center group/dot"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-300 ${
                            idx === currentIndex
                              ? 'w-8 bg-white'
                              : 'w-3 bg-white/30 group-hover/dot:bg-white/60'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Commercial Metrics Strip */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {CREATOR_INFO.stats.map((stat, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-surface-1 border border-white/10 hover:border-white/20 transition-all"
            >
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                {stat.value}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-200 mt-1.5">
                {stat.label}
              </div>
              <div className="text-xs text-zinc-400 font-mono mt-1 line-clamp-1">
                {stat.hint}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
