import React, { useEffect, useRef, useState } from 'react';
import { X, ArrowRight, Share2, Check } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

export default function ProjectModal({ project, onClose, onOpenInquiry }) {
  const [linkCopied, setLinkCopied] = useState(false);
  const closeBtnRef = useRef(null);

  // Lock background scroll, manage initial focus, and handle Escape key
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!project) return null;

  const isVideo = Boolean(project.videoUrl);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?work=${encodeURIComponent(project.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      trackEvent('project_share', { project: project.id });
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      window.prompt('Copy project link:', shareUrl);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 bg-black/75 backdrop-blur-md motion-fade-in cursor-pointer overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[92vh] flex flex-col lg:flex-row rounded-2xl sm:rounded-3xl bg-surface-1 border border-white/15 overflow-hidden shadow-2xl cursor-default my-auto motion-modal-in"
      >
        {/* Close Button (44px+ accessible hit target) */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 w-11 h-11 flex items-center justify-center rounded-full bg-black/80 hover:bg-black text-zinc-200 hover:text-white border border-white/20 backdrop-blur-md transition-all hover:scale-105 active:scale-95 shadow-lg"
          aria-label="Close project dialog"
          title="Close (Esc)"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* LEFT: Cinema Media Stage */}
        <div className="lg:w-3/5 bg-black flex flex-col justify-center items-center relative min-h-[260px] sm:min-h-[420px] lg:min-h-[560px] border-b lg:border-b-0 lg:border-r border-white/10">
          {isVideo ? (
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              <video
                key={project.id}
                src={project.videoUrl}
                poster={project.posterUrl}
                autoPlay
                loop
                controls
                playsInline
                className="max-h-[82vh] w-full object-contain"
              />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4 bg-black">
              <img
                src={project.imageUrl}
                alt={`${project.title} — ${project.subtitle}`}
                className="max-h-[82vh] max-w-full object-contain rounded-lg"
              />
            </div>
          )}

          {/* Accurate Per-Asset Spec Bar */}
          <div className="absolute top-4 left-4 hidden sm:flex items-center gap-3 text-xs font-mono text-zinc-200 bg-black/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 pointer-events-none">
            <span>{project.resolution}</span>
            <span className="text-zinc-500">•</span>
            <span>{project.aspectRatio}</span>
            <span className="text-zinc-500">•</span>
            <span className="font-semibold text-white">{project.badge}</span>
          </div>
        </div>

        {/* RIGHT: Project Information & Actions */}
        <div className="lg:w-2/5 flex flex-col justify-between max-h-[52vh] lg:max-h-[92vh] overflow-y-auto bg-surface-1 text-bone p-6 sm:p-8 lg:p-9">
          <div className="space-y-6">
            {/* Header Info */}
            <div className="border-b border-white/10 pb-5 pr-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="h-2 w-7 rounded-full aurora-gradient-bg" aria-hidden="true" />
                <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                  {project.client} • {project.year}
                </span>
              </div>

              <h2
                id="project-modal-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
              >
                {project.title}
              </h2>
              <p className="text-sm text-zinc-300 mt-1.5 font-medium">
                {project.subtitle}
              </p>
            </div>

            {/* Project Overview */}
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 block mb-2">
                Project Overview
              </span>
              <p className="text-sm text-zinc-300 leading-relaxed font-normal">
                {project.overview}
              </p>
            </div>

            {/* Key Production Highlights */}
            {project.highlights && project.highlights.length > 0 && (
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 block mb-2.5">
                  Deliverables &amp; Highlights
                </span>
                <ul className="space-y-2">
                  {project.highlights.map((highlight, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-zinc-200"
                    >
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Production Specs Grid */}
            <div className="space-y-3 pt-1">
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 block">
                Production Specs
              </span>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3.5 rounded-xl bg-surface-2 border border-white/10">
                  <span className="text-zinc-400 block text-[11px] mb-1">DELIVERABLE</span>
                  <span className="text-white font-semibold">{project.deliverable}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-2 border border-white/10">
                  <span className="text-zinc-400 block text-[11px] mb-1">RUNTIME</span>
                  <span className="text-white font-semibold">{project.duration}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-2 border border-white/10">
                  <span className="text-zinc-400 block text-[11px] mb-1">MASTER FORMAT</span>
                  <span className="text-white font-semibold">{project.resolution}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-2 border border-white/10">
                  <span className="text-zinc-400 block text-[11px] mb-1">REACH</span>
                  <span className="text-white font-semibold">{project.views} Views</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Bar: Initiate Project + Share Deep Link */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                trackEvent('cta_click', { location: 'project_modal', project: project.id });
                if (onOpenInquiry) {
                  onOpenInquiry({
                    projectType: project.inquiryCategory,
                    referenceProject: project.title,
                  });
                } else {
                  onClose();
                }
              }}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3 px-6 rounded-full bg-bone text-obsidian hover:bg-white active:scale-95 font-semibold text-sm transition-all shadow-lg"
            >
              <span>Initiate Project Like This</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-surface-2 hover:bg-surface-3 border border-white/10 text-zinc-200 hover:text-white text-xs font-mono font-medium transition-all active:scale-95"
            >
              {linkCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Direct Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>Copy Direct Link to Project</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
