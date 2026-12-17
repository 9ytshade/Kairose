/**
 * Lightweight, vendor-agnostic analytics event dispatcher.
 * Automatically forwards custom events to Plausible, Umami, Vercel Analytics,
 * or Google Analytics if any of those scripts are loaded on the page.
 */
export function trackEvent(eventName, props = {}) {
  if (typeof window === 'undefined') return;

  try {
    if (typeof window.plausible === 'function') {
      window.plausible(eventName, { props });
    }
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(eventName, props);
    }
    if (typeof window.va === 'function') {
      window.va('event', { name: eventName, data: props });
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, props);
    }
  } catch {
    // Analytics must never interrupt user interactions.
  }
}
