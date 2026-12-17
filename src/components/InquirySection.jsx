import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  CheckCircle2,
  X,
  Copy,
  Check,
  Calendar,
  AlertCircle,
  Loader2,
  Mail,
} from 'lucide-react';
import {
  CREATOR_INFO,
  SITE_CONFIG,
  INQUIRY_CATEGORIES,
  BUDGET_RANGES,
  TIMELINE_OPTIONS,
} from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

export default function InquirySection({ isOpenModal, onCloseModal, initialContext }) {
  const fieldPrefix = isOpenModal ? 'modal-inquiry-' : 'section-inquiry-';
  const closeBtnRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    projectType: initialContext?.projectType || INQUIRY_CATEGORIES[0],
    budget: '',
    timeline: '',
    message: initialContext?.referenceProject
      ? `Interested in a production similar to "${initialContext.referenceProject}".`
      : '',
    website: '', // honeypot field for spam bots
  });

  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'sent' | 'mailto_fallback' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [lastSubmittedBrief, setLastSubmittedBrief] = useState('');
  const [lastMailtoHref, setLastMailtoHref] = useState('');

  // Sync context when opening inquiry from a specific project or service card
  useEffect(() => {
    if (!initialContext) return;
    setFormData((prev) => ({
      ...prev,
      projectType: initialContext.projectType || prev.projectType,
      message:
        !prev.message && initialContext.referenceProject
          ? `Interested in a production similar to "${initialContext.referenceProject}".`
          : prev.message,
    }));
  }, [initialContext]);

  // Modal keyboard & body scroll lock
  useEffect(() => {
    if (!isOpenModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCloseModal) onCloseModal();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpenModal, onCloseModal]);

  const buildBriefSummary = (data) => {
    const lines = [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      data.company ? `Brand / Agency: ${data.company}` : null,
      `Project Category: ${data.projectType}`,
      data.budget ? `Estimated Budget: ${data.budget}` : null,
      data.timeline ? `Target Timeline: ${data.timeline}` : null,
      '',
      'Project Brief:',
      data.message,
    ].filter((line) => line !== null);

    return lines.join('\n');
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      company: '',
      projectType: INQUIRY_CATEGORIES[0],
      budget: '',
      timeline: '',
      message: '',
      website: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Silently ignore bot submissions that fill the hidden honeypot
    if (formData.website.trim() !== '') {
      setStatus('sent');
      resetForm();
      return;
    }

    const summary = buildBriefSummary(formData);
    const subject = `Project Inquiry: ${formData.projectType} — ${formData.company || formData.name}`;
    const mailtoHref = `mailto:${CREATOR_INFO.socials.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;

    setLastSubmittedBrief(summary);
    setLastMailtoHref(mailtoHref);

    // If a real form endpoint (Formspree / Web3Forms / API route) is configured, POST directly
    if (SITE_CONFIG.formEndpoint) {
      setStatus('submitting');
      try {
        const response = await fetch(SITE_CONFIG.formEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            company: formData.company,
            projectType: formData.projectType,
            budget: formData.budget || 'Not specified',
            timeline: formData.timeline || 'Not specified',
            message: formData.message,
            _subject: subject,
          }),
        });

        if (!response.ok) {
          throw new Error('Delivery failed');
        }

        trackEvent('inquiry_submit', { method: 'endpoint', category: formData.projectType });
        setStatus('sent');
        resetForm();
      } catch {
        setStatus('error');
        setErrorMessage(
          `Unable to reach the submission server right now. Use the direct email button below or email ${CREATOR_INFO.socials.email} directly—your brief has not been cleared.`
        );
      }
      return;
    }

    // Honest no-backend fallback: open pre-filled email draft and allow one-click clipboard copy
    trackEvent('inquiry_submit', { method: 'mailto', category: formData.projectType });
    setStatus('mailto_fallback');
    window.location.href = mailtoHref;
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(lastSubmittedBrief);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      window.prompt('Copy your project brief:', lastSubmittedBrief);
    }
  };

  const content = (
    <div className="max-w-4xl mx-auto">
      {/* Section Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-surface-2 border border-white/15 text-xs font-mono text-zinc-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
          <span>AVAILABLE FOR NEW PRODUCTIONS</span>
        </div>

        <h2
          id={isOpenModal ? 'inquiry-modal-title' : undefined}
          className="text-3xl sm:text-5xl font-bold tracking-tight"
        >
          <span className="text-white block font-extrabold">Start a Project.</span>
          <span className="text-zinc-400 block font-semibold mt-1">
            Tell us what you are launching.
          </span>
        </h2>
        <p className="mt-3 text-sm sm:text-base text-zinc-300 max-w-xl mx-auto font-normal leading-relaxed">
          Currently booking commercial campaigns, brand films, and editorial shoots.
          Direct response within 24 hours.
        </p>

        {SITE_CONFIG.bookingUrl && (
          <div className="mt-5 flex justify-center">
            <a
              href={SITE_CONFIG.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('cta_click', { location: 'booking_call' })}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-surface-2 hover:bg-surface-3 border border-white/15 text-sm font-medium text-white transition-colors"
            >
              <Calendar className="w-4 h-4 text-zinc-300" />
              <span>Prefer to talk? Book a 15-min intro call</span>
            </a>
          </div>
        )}
      </div>

      {status === 'sent' ? (
        <div className="rounded-3xl bg-surface-1 border border-white/15 p-8 sm:p-12 text-center shadow-2xl motion-modal-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h3 className="text-2xl font-bold text-white tracking-tight">
            Project Brief Received
          </h3>
          <p className="text-sm sm:text-base text-zinc-300 mt-2 max-w-md mx-auto leading-relaxed">
            Thank you for reaching out. Kairose will review your brief and respond with availability and an initial production scope within 24 hours.
          </p>
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                if (onCloseModal) onCloseModal();
              }}
              className="min-h-[48px] px-7 py-3 rounded-full bg-bone text-obsidian text-sm font-semibold hover:bg-white transition-all shadow-md active:scale-95"
            >
              {isOpenModal ? 'Return to Portfolio' : 'Send Another Inquiry'}
            </button>
          </div>
        </div>
      ) : status === 'mailto_fallback' ? (
        <div className="rounded-3xl bg-surface-1 border border-white/15 p-8 sm:p-12 text-center shadow-2xl motion-modal-in">
          <div className="w-16 h-16 rounded-full bg-surface-2 border border-white/20 text-white mx-auto flex items-center justify-center mb-4">
            <Mail className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold text-white tracking-tight">
            Your Email Draft Is Ready
          </h3>
          <p className="text-sm sm:text-base text-zinc-300 mt-2 max-w-lg mx-auto leading-relaxed">
            We opened a pre-filled email addressed to{' '}
            <a
              href={`mailto:${CREATOR_INFO.socials.email}`}
              className="text-white underline font-medium"
            >
              {CREATOR_INFO.socials.email}
            </a>
            . If your mail app did not open automatically, click below or copy your brief directly.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={lastMailtoHref}
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-bone text-obsidian text-sm font-semibold hover:bg-white transition-all shadow-md"
            >
              <Mail className="w-4 h-4" />
              <span>Open Email Draft</span>
            </a>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface-2 hover:bg-surface-3 border border-white/15 text-sm font-semibold text-white transition-all"
            >
              {copiedBrief ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Brief Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Brief Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="min-h-[48px] px-5 py-3 rounded-full text-sm font-medium text-zinc-300 hover:text-white transition-colors"
            >
              Edit Brief
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-surface-1 border border-white/15 p-6 sm:p-10 space-y-6 shadow-2xl"
        >
          {/* Hidden Honeypot against automated spam */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`${fieldPrefix}website`}>Website</label>
            <input
              id={`${fieldPrefix}website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </div>

          {status === 'error' && errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {lastMailtoHref && (
                <a
                  href={lastMailtoHref}
                  className="shrink-0 px-4 py-2 rounded-full bg-white text-obsidian text-xs font-semibold text-center hover:bg-zinc-200"
                >
                  Send via Email App
                </a>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor={`${fieldPrefix}name`}
                className="block text-xs font-mono uppercase text-zinc-300 mb-2"
              >
                Your Name <span className="text-zinc-400">*</span>
              </label>
              <input
                id={`${fieldPrefix}name`}
                name="name"
                type="text"
                autoComplete="name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Helena Vance"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-0 border border-white/15 text-white placeholder-zinc-400 text-sm focus:border-white/50 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor={`${fieldPrefix}email`}
                className="block text-xs font-mono uppercase text-zinc-300 mb-2"
              >
                Work Email <span className="text-zinc-400">*</span>
              </label>
              <input
                id={`${fieldPrefix}email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. helena@studio.com"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-0 border border-white/15 text-white placeholder-zinc-400 text-sm focus:border-white/50 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor={`${fieldPrefix}company`}
                className="block text-xs font-mono uppercase text-zinc-300 mb-2"
              >
                Brand / Agency <span className="text-zinc-400 font-normal">(Optional)</span>
              </label>
              <input
                id={`${fieldPrefix}company`}
                name="company"
                type="text"
                autoComplete="organization"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. Studio or Brand Name"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-0 border border-white/15 text-white placeholder-zinc-400 text-sm focus:border-white/50 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor={`${fieldPrefix}projectType`}
                className="block text-xs font-mono uppercase text-zinc-300 mb-2"
              >
                Project Category
              </label>
              <select
                id={`${fieldPrefix}projectType`}
                name="projectType"
                value={formData.projectType}
                onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-0 border border-white/15 text-white text-sm focus:border-white/50 transition-colors cursor-pointer"
              >
                {INQUIRY_CATEGORIES.map((type) => (
                  <option key={type} value={type} className="bg-surface-1 text-white">
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Quick-Select Qualification Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <fieldset>
              <legend className="block text-xs font-mono uppercase text-zinc-300 mb-2">
                Estimated Budget <span className="text-zinc-400 font-normal">(Optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {BUDGET_RANGES.map((range) => {
                  const selected = formData.budget === range;
                  return (
                    <button
                      key={range}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setFormData({ ...formData, budget: selected ? '' : range })
                      }
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors border ${
                        selected
                          ? 'bg-bone text-obsidian border-bone font-semibold'
                          : 'bg-surface-0 text-zinc-300 border-white/15 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      {range}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-xs font-mono uppercase text-zinc-300 mb-2">
                Target Timeline <span className="text-zinc-400 font-normal">(Optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {TIMELINE_OPTIONS.map((option) => {
                  const selected = formData.timeline === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setFormData({ ...formData, timeline: selected ? '' : option })
                      }
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors border ${
                        selected
                          ? 'bg-bone text-obsidian border-bone font-semibold'
                          : 'bg-surface-0 text-zinc-300 border-white/15 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div>
            <label
              htmlFor={`${fieldPrefix}message`}
              className="block text-xs font-mono uppercase text-zinc-300 mb-2"
            >
              Project Brief &amp; Goals <span className="text-zinc-400">*</span>
            </label>
            <textarea
              id={`${fieldPrefix}message`}
              name="message"
              required
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Share your campaign goal, product or brand details, target channels, and any visual references..."
              className="w-full px-4 py-3 rounded-xl bg-surface-0 border border-white/15 text-white placeholder-zinc-400 text-sm focus:border-white/50 transition-colors resize-y"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs font-mono text-zinc-400 text-center sm:text-left">
              DIRECT EMAIL:{' '}
              <a
                href={`mailto:${CREATOR_INFO.socials.email}`}
                className="text-zinc-200 hover:text-white underline"
              >
                {CREATOR_INFO.socials.email}
              </a>
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-bone text-obsidian hover:bg-white active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-bold transition-all shadow-md"
            >
              {status === 'submitting' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Brief...</span>
                </>
              ) : (
                <>
                  <span>Send Project Brief</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );

  // Rendered as Modal Dialog
  if (isOpenModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-modal-title"
        onClick={onCloseModal}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/75 backdrop-blur-md motion-fade-in cursor-pointer overflow-y-auto"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-surface-1 border border-white/15 p-6 sm:p-10 shadow-2xl cursor-default my-auto motion-modal-in"
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onCloseModal}
            className="absolute top-5 right-5 w-11 h-11 flex items-center justify-center rounded-full bg-black/80 hover:bg-black text-zinc-200 hover:text-white border border-white/15 transition-all hover:scale-105 active:scale-95 shadow-md"
            aria-label="Close inquiry dialog"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
          {content}
        </div>
      </div>
    );
  }

  // Rendered as Page Section
  return (
    <section
      id="contact"
      className="scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8 bg-obsidian border-t border-white/10 relative"
    >
      {content}
    </section>
  );
}
