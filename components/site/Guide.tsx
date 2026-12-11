"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { person, sections, type SectionId } from "@/lib/content";
import { cv } from "@/lib/cv";

const HELLO_KEY = "mm-guide-hello";

/**
 * The guide: a small animated globe with a face, always in the corner.
 * Clicking it opens the site menu; on the home page it jumps between sections,
 * elsewhere it takes you back to the right section of the home page.
 */
export function Guide() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<SectionId>("accueil");
  const [bubble, setBubble] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Eyes follow the pointer (one rAF per move at most).
  useEffect(() => {
    const orb = orbRef.current;
    if (!orb || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      const rect = orb.getBoundingClientRect();
      const dx = px - (rect.left + rect.width / 2);
      const dy = py - (rect.top + rect.height / 2);
      const len = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, len / 240);
      orb.style.setProperty("--ex", `${((dx / len) * 3.2 * reach).toFixed(2)}px`);
      orb.style.setProperty("--ey", `${((dy / len) * 2.6 * reach).toFixed(2)}px`);
    };
    const onMove = (event: PointerEvent) => {
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Which section is on screen (home only).
  useEffect(() => {
    if (!onHome) return;
    const targets = sections
      .map((s) => (s.id === "accueil" ? document.getElementById("scroll") : document.getElementById(s.id)))
      .filter((el): el is HTMLElement => Boolean(el));
    const visible = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        // The section crossing the middle of the screen wins.
        let best: SectionId | null = null;
        for (const el of targets) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= innerHeight * 0.5 && rect.bottom > innerHeight * 0.5) {
            best = el.id === "scroll" ? "accueil" : (el.id as SectionId);
          }
        }
        if (best) setCurrent(best);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.01] },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onHome]);

  // Say hello once per visit, after the visitor enters the 3D office.
  useEffect(() => {
    if (sessionStorage.getItem(HELLO_KEY)) return;
    let hide = 0;
    const show = () => {
      if (sessionStorage.getItem(HELLO_KEY)) return;
      sessionStorage.setItem(HELLO_KEY, "1");
      setBubble(true);
      hide = window.setTimeout(() => setBubble(false), 7000);
    };
    // On the home page, wait for the visitor to enter the office (not during the loader).
    const timer = onHome ? 0 : window.setTimeout(show, 1500);
    const onEntered = () => {
      window.clearTimeout(timer);
      window.setTimeout(show, 2600);
    };
    if (onHome) window.addEventListener("mm:entered", onEntered, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(hide);
      window.removeEventListener("mm:entered", onEntered);
    };
  }, [onHome]);

  const close = useCallback((focusOrb = false) => {
    setOpen(false);
    if (focusOrb) orbRef.current?.focus();
  }, []);

  // Close on Escape or a click outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    rootRef.current?.querySelector<HTMLElement>("[aria-current='location'], .guide-item")?.focus();
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  const go = (id: SectionId) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    if (!onHome) return; // a normal link to /#id
    event.preventDefault();
    window.dispatchEvent(new CustomEvent("mm:goto", { detail: id }));
  };

  const here = onHome ? current : null;
  const currentLabel = sections.find((s) => s.id === here)?.label;

  return (
    <div ref={rootRef} className={`guide${open ? " is-open" : ""}`}>
      {bubble && !open ? (
        <p className="guide-bubble" role="status">
          Bonjour ! Cliquez sur moi pour aller où vous voulez.
        </p>
      ) : null}

      <nav id={menuId} className="guide-menu" aria-label="Menu du site" hidden={!open}>
        <p className="guide-menu-title">Où voulez-vous aller ?</p>
        <ol>
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                className="guide-item"
                href={section.id === "accueil" ? "/" : `/#${section.id}`}
                aria-current={here === section.id ? "location" : undefined}
                onClick={go(section.id)}
                style={{ "--i": index } as React.CSSProperties}
              >
                <span className="guide-num" aria-hidden="true">
                  {String(index).padStart(2, "0")}
                </span>
                <span className="guide-text">
                  <b>{section.label}</b>
                  <small>{section.hint}</small>
                </span>
              </a>
            </li>
          ))}
        </ol>
        <div className="guide-quick">
          <a href={cv.pdf} download onClick={() => setOpen(false)}>
            CV en PDF ↓
          </a>
          <a href={`mailto:${person.email}`} onClick={() => setOpen(false)}>
            Écrire un e-mail
          </a>
        </div>
      </nav>

      <button
        ref={orbRef}
        type="button"
        className="guide-orb"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Fermer le menu" : `Ouvrir le menu${currentLabel ? ` (section : ${currentLabel})` : ""}`}
        onClick={() => {
          setBubble(false);
          setOpen((v) => !v);
        }}
      >
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="guide-sphere" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#c3d0ff" />
              <stop offset="45%" stopColor="#6f86f0" />
              <stop offset="100%" stopColor="#1d2f7a" />
            </radialGradient>
            <clipPath id="guide-clip">
              <circle cx="32" cy="32" r="29" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="29" fill="url(#guide-sphere)" />
          <g clipPath="url(#guide-clip)" className="guide-grid" fill="none" stroke="#e8eeff" strokeOpacity="0.22" strokeWidth="1">
            <ellipse cx="32" cy="32" rx="29" ry="10" />
            <ellipse cx="32" cy="32" rx="29" ry="20" />
            <line x1="3" y1="32" x2="61" y2="32" />
            <g className="guide-meridians">
              {[-48, -32, -16, 0, 16, 32, 48, 64].map((x) => (
                <ellipse key={x} cx={x + 32} cy="32" rx="9" ry="29" />
              ))}
            </g>
          </g>
          <ellipse cx="22" cy="17" rx="9" ry="5" fill="#fff" opacity="0.28" />
          <g className="guide-face">
            <circle cx="19" cy="39" r="3.2" fill="#ff9db0" opacity="0.45" />
            <circle cx="45" cy="39" r="3.2" fill="#ff9db0" opacity="0.45" />
            <g className="guide-eyes" fill="#fff">
              <rect x="20.5" y="26" width="6" height="9" rx="3" />
              <rect x="37.5" y="26" width="6" height="9" rx="3" />
            </g>
            <path className="guide-smile" d="M25 41 Q32 47 39 41" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
            <ellipse className="guide-o" cx="32" cy="43" rx="3.2" ry="3.6" fill="#fff" />
          </g>
        </svg>
        {currentLabel && !open ? <span className="guide-label">{currentLabel}</span> : null}
      </button>
    </div>
  );
}
