"use client";

import { useEffect, useRef, useState } from "react";
import type { PaperApi } from "@/components/cv/paper";

const PAGES = ["/cv/page-1.webp", "/cv/page-2.webp"] as const;

export function CvViewer({ pdf }: { pdf: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<PaperApi | null>(null);
  const [page, setPage] = useState<0 | 1>(0);
  const [zoomed, setZoomed] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    const host = stageRef.current;
    if (!host) return;
    let cancelled = false;
    let api: PaperApi | null = null;

    const start = async () => {
      const { mountPaper } = await import("@/components/cv/paper");
      if (cancelled) return;
      api = await mountPaper(host, {
        front: PAGES[0],
        back: PAGES[1],
        onPage: setPage,
        onReady: () => setStatus("ready"),
      });
      if (cancelled) {
        api?.dispose();
        return;
      }
      apiRef.current = api;
      if (!api) setStatus("fallback");
    };

    // Load the 3D reader only when the stage gets close to the viewport.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        void start();
      },
      { rootMargin: "300px" },
    );
    io.observe(host);

    return () => {
      cancelled = true;
      io.disconnect();
      api?.dispose();
      apiRef.current = null;
    };
  }, []);

  const go = (next: 0 | 1) => {
    if (apiRef.current) apiRef.current.showPage(next);
    else setPage(next);
  };
  const toggleZoom = () => {
    const next = !zoomed;
    setZoomed(next);
    apiRef.current?.setZoom(next);
  };

  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") go(1);
    else if (event.key === "ArrowLeft") go(0);
    else if (event.key === "+" || event.key === "=") {
      setZoomed(true);
      apiRef.current?.setZoom(true);
    } else if (event.key === "-" || event.key === "Escape") {
      setZoomed(false);
      apiRef.current?.setZoom(false);
    } else return;
    event.preventDefault();
  };

  return (
    <div className={`cv-stage is-${status}`}>
      <div
        ref={stageRef}
        className="cv-canvas"
        tabIndex={0}
        role="img"
        aria-label={`CV de Michel Mouhani en 3D, page ${page + 1} sur 2. Flèches gauche et droite pour tourner la page, plus et moins pour zoomer.`}
        onKeyDown={onKey}
      >
        {status !== "ready" && (
          // Shown while WebGL loads, and kept as the reader if 3D is unavailable.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="cv-flat"
            src={PAGES[page]}
            width={1240}
            height={1754}
            alt={`CV de Michel Mouhani, page ${page + 1}`}
            loading="lazy"
            decoding="async"
          />
        )}
      </div>

      <div className="cv-controls">
        <div className="cv-pages" role="group" aria-label="Page">
          <button type="button" aria-pressed={page === 0} onClick={() => go(0)}>
            Page 1
          </button>
          <button type="button" aria-pressed={page === 1} onClick={() => go(1)}>
            Page 2
          </button>
        </div>
        <button type="button" className="cv-icon" onClick={() => go(page === 0 ? 1 : 0)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M12 4a8 8 0 0 1 7.4 5H22l-3.5 4L15 9h2.2A6 6 0 0 0 6.4 9.9L4.6 9A8 8 0 0 1 12 4zm-6.5 7L9 15H6.8a6 6 0 0 0 10.8.9l1.8.9A8 8 0 0 1 4.6 15H2l3.5-4z" />
          </svg>
          Retourner
        </button>
        {status === "ready" && (
          <button type="button" className="cv-icon" aria-pressed={zoomed} onClick={toggleZoom}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M10.5 3a7.5 7.5 0 0 1 6 12l4.3 4.3-1.4 1.4-4.3-4.3A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM9.5 7.5h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
            </svg>
            {zoomed ? "Vue d’ensemble" : "Mode lecture"}
          </button>
        )}
        <a className="btn" href={pdf} download>
          Télécharger le PDF
        </a>
      </div>
      <p className="stage-hint" aria-hidden="true">
        Bougez la souris pour incliner · glissez pour tourner la page · double-clic pour lire
      </p>
    </div>
  );
}
