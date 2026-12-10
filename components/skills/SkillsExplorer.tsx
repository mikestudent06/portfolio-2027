"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConstellationApi } from "@/components/skills/constellation";
import type { SkillGroup } from "@/lib/skills";

export function SkillsExplorer({ groups }: { groups: SkillGroup[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ConstellationApi | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  const focus = pinned ?? active;

  useEffect(() => {
    apiRef.current?.setFocus(focus);
  }, [focus]);

  useEffect(() => {
    const host = stageRef.current;
    if (!host) return;
    let cancelled = false;
    let api: ConstellationApi | null = null;

    const start = async () => {
      const { mountConstellation } = await import("@/components/skills/constellation");
      if (cancelled) return;
      api = await mountConstellation(host, groups, {
        onHover: (id) => setActive(id),
        onSelect: (id) => {
          setPinned((current) => (current === id ? null : id));
          document.getElementById(`groupe-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        },
      });
      if (cancelled) {
        api?.dispose();
        return;
      }
      apiRef.current = api;
      setStatus(api ? "ready" : "fallback");
    };

    // Load the 3D chunk only when the stage is close to the viewport, after first paint.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 60));
        idle(() => void start());
      },
      { rootMargin: "200px" },
    );
    io.observe(host);

    return () => {
      cancelled = true;
      io.disconnect();
      api?.dispose();
      apiRef.current = null;
    };
  }, [groups]);

  const toggle = useCallback((id: string) => {
    setPinned((current) => (current === id ? null : id));
  }, []);

  return (
    <>
      <div className={`skills-stage is-${status}`}>
        <div ref={stageRef} className="skills-canvas" />
        {status === "loading" && <div className="stage-loader" aria-hidden="true" />}
        {status === "fallback" && (
          <p className="stage-fallback">La 3D n’est pas disponible sur cet appareil. Toutes les compétences sont listées ci-dessous.</p>
        )}
        <p className="stage-hint" aria-hidden="true">
          Glissez pour tourner · cliquez une planète
        </p>
        <div className="stage-legend" role="group" aria-label="Mettre un domaine en avant">
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              aria-pressed={pinned === group.id}
              style={{ "--c": group.couleur } as React.CSSProperties}
              onClick={() => toggle(group.id)}
              onMouseEnter={() => setActive(group.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(group.id)}
              onBlur={() => setActive(null)}
            >
              <i aria-hidden="true" />
              {group.court}
            </button>
          ))}
        </div>
      </div>

      <div className="skill-cards">
        {groups.map((group, index) => (
          <article
            key={group.id}
            id={`groupe-${group.id}`}
            className={`skill-card${focus === group.id ? " is-focus" : ""}${focus && focus !== group.id ? " is-dim" : ""}`}
            style={{ "--c": group.couleur } as React.CSSProperties}
            data-reveal
            onMouseEnter={() => setActive(group.id)}
            onMouseLeave={() => setActive(null)}
          >
            <p className="skill-card-num">0{index + 1}</p>
            <h3>{group.titre}</h3>
            <p className="skill-card-lede">{group.accroche}</p>
            <ul className="skills">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="skill-card-proof">Où je m’en sers</p>
            <ul className="proof-list">
              {group.preuves.map((preuve) => (
                <li key={preuve}>{preuve}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}
