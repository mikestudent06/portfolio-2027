"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll-triggered reveals for every `[data-reveal]` element inside.
 * Content is visible without JavaScript; only elements still below the fold
 * are hidden, so nothing above the fold flashes.
 */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let revert = () => {};
    let cancelled = false;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const items = gsap.utils
          .toArray<HTMLElement>("[data-reveal]", host)
          .filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
        gsap.set(items, { autoAlpha: 0, y: 36 });
        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: "expo.out",
              stagger: 0.08,
              overwrite: true,
            }),
        });

        gsap.utils.toArray<HTMLElement>("[data-count]", host).forEach((el) => {
          const end = Number(el.dataset.count);
          const state = { v: 0 };
          gsap.to(state, {
            v: end,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(state.v));
            },
          });
        });
      }, host);
      // Lazy 3D stages change the page height: keep trigger positions fresh.
      let refreshTimer = 0;
      const ro = new ResizeObserver(() => {
        clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      ro.observe(host);
      // After a jump from the guide, show at once whatever is on (or above) screen.
      const onJump = () => {
        const shown = gsap.utils
          .toArray<HTMLElement>("[data-reveal]", host)
          .filter((el) => el.getBoundingClientRect().top < innerHeight && getComputedStyle(el).visibility === "hidden");
        if (shown.length) gsap.to(shown, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.04, overwrite: true });
        ScrollTrigger.refresh();
      };
      window.addEventListener("mm:jumped", onJump);
      revert = () => {
        ro.disconnect();
        clearTimeout(refreshTimer);
        window.removeEventListener("mm:jumped", onJump);
        ctx.revert();
      };
    })();

    return () => {
      cancelled = true;
      revert();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
