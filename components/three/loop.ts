/**
 * Shared render-loop helpers for the small Three.js scenes on /competences and /cv.
 * The loop only runs while the canvas is on screen and the tab is visible,
 * so an idle page costs nothing.
 */

export type Loop = {
  /** Ask for at least one more frame (used when the loop is paused by reduced motion). */
  invalidate: () => void;
  dispose: () => void;
};

export function createLoop(
  host: HTMLElement,
  frame: (dt: number, time: number) => boolean | void,
  { continuous = true }: { continuous?: boolean } = {},
): Loop {
  let raf = 0;
  let onScreen = false;
  let visible = document.visibilityState === "visible";
  let last = performance.now();
  let pending = true;
  let disposed = false;

  const tick = (now: number) => {
    raf = 0;
    if (disposed || !onScreen || !visible) return;
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    pending = false;
    // A frame callback returns true while it still animates (inertia, tweens).
    const busy = frame(dt, now / 1000) === true;
    if (continuous || busy || pending) raf = requestAnimationFrame(tick);
  };

  const kick = () => {
    if (raf || disposed || !onScreen || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) kick();
    },
    { rootMargin: "120px" },
  );
  io.observe(host);

  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    if (visible) kick();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    invalidate: () => {
      pending = true;
      kick();
    },
    dispose: () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}

export function prefersReducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isSmallScreen(): boolean {
  return matchMedia("(max-width: 720px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
}
