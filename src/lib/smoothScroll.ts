/**
 * Eased in-page scrolling. Native `scroll-behavior: smooth` runs at a fixed,
 * browser-chosen speed; this scales the duration with distance and eases in
 * and out, so a short hop and a long jump both feel deliberate.
 *
 * It announces the scroll with window events so the navigation can point at
 * the destination at once instead of flickering through every section it
 * passes.
 */

export const SCROLL_START = "smoothscroll:start";
export const SCROLL_END = "smoothscroll:end";

export type SmoothScrollDetail = { id: string | null };

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

let frame = 0;
let stopCurrent: (() => void) | null = null;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const announce = (type: string, id: string | null) =>
  window.dispatchEvent(
    new CustomEvent<SmoothScrollDetail>(type, { detail: { id } })
  );

/** Where the page must scroll to so `el` sits just under the fixed header. */
const targetFor = (el: HTMLElement | null) => {
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  if (!el) return 0;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const y = el.getBoundingClientRect().top + window.scrollY - margin;
  return Math.min(maxY, Math.max(0, y));
};

/** Scroll to `el`, or to the top of the page when `el` is null. */
export function smoothScrollTo(el: HTMLElement | null, onDone?: () => void) {
  stopCurrent?.();

  const id = el?.id ?? null;
  const start = window.scrollY;
  const distance = Math.abs(targetFor(el) - start);

  announce(SCROLL_START, id);

  if (prefersReducedMotion() || distance < 2) {
    window.scrollTo({ top: targetFor(el), behavior: "instant" });
    announce(SCROLL_END, id);
    onDone?.();
    return;
  }

  // ~0.45s for a short hop, up to ~1.1s across the whole page.
  const duration = Math.min(1100, Math.max(450, 320 + distance * 0.18));
  const startedAt = performance.now();

  // The reader takes over the moment they scroll themselves.
  const interrupt = () => finish();
  const stopEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  stopEvents.forEach((type) =>
    window.addEventListener(type, interrupt, { passive: true })
  );

  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    stopEvents.forEach((type) => window.removeEventListener(type, interrupt));
    stopCurrent = null;
    announce(SCROLL_END, id);
    onDone?.();
  }
  stopCurrent = finish;

  const step = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    // Re-measure each frame so late-loading images cannot make us miss.
    const target = targetFor(el);
    const y = start + (target - start) * easeInOutCubic(progress);
    window.scrollTo({ top: y, behavior: "instant" });
    if (progress < 1) frame = requestAnimationFrame(step);
    else finish();
  };
  frame = requestAnimationFrame(step);
}
