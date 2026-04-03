// =============================================================
// OrbHeader — Pretext text reflow around animated orbs
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Uses @chenglou/pretext prepareWithSegments + layoutNextLine
// Orbs float sinusoidally, text routes around them in real time
// ResizeObserver re-initializes on every container width change
// =============================================================

import { useEffect, useRef } from "react";
import { prepareWithSegments, layoutNextLine } from "@chenglou/pretext";
import type { PreparedTextWithSegments, LayoutCursor } from "@chenglou/pretext";

interface OrbHeaderProps {
  chapterNum: number;
  title: string;
  height?: number;
}

interface Orb {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

export default function OrbHeader({ chapterNum, title, height = 160 }: OrbHeaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const preparedRef = useRef<PreparedTextWithSegments | null>(null);
  const orbsRef = useRef<Orb[]>([]);
  const startRef = useRef<number>(0);
  const lineElsRef = useRef<HTMLDivElement[]>([]);
  const orbElsRef = useRef<HTMLDivElement[]>([]);
  const currentWRef = useRef<number>(0);

  useEffect(() => {
    const cont = containerRef.current;
    if (!cont) return;

    const GOLD = "#c4a35a";
    const CREAM = "#e8e4dc";

    function init(W: number) {
      if (!cont) return;
      // Responsive font size — smaller on narrow screens
      const fontSize = Math.max(1.4, Math.min(W * 0.055, 52));
      const FONT = `700 ${fontSize}px / 1.1 "Iowan Old Style", "Palatino Linotype", Palatino, serif`;
      const LINE_H = Math.min(W * 0.065, fontSize * 1.25);

      currentWRef.current = W;
      preparedRef.current = prepareWithSegments(title, FONT);
      startRef.current = performance.now();

      // Clear previous DOM children
      cont.innerHTML = "";
      lineElsRef.current = [];
      orbElsRef.current = [];

      // Orb sizes scale with container width
      const orb1r = Math.min(height * 0.28, W * 0.12);
      const orb2r = Math.min(height * 0.18, W * 0.08);

      orbsRef.current = [
        {
          x: W * 0.15,
          y: height * 0.5,
          r: orb1r,
          phase: chapterNum * 1.3,
          speed: 0.0007 + chapterNum * 0.00003,
          color: GOLD,
        },
        {
          x: W * 0.82,
          y: height * 0.45,
          r: orb2r,
          phase: chapterNum * 0.9 + Math.PI,
          speed: 0.0011 + chapterNum * 0.00002,
          color: CREAM,
        },
      ];

      orbElsRef.current = orbsRef.current.map((orb) => {
        const el = document.createElement("div");
        el.className = "pretext-orb";
        el.style.cssText = `
          width: ${orb.r * 2}px;
          height: ${orb.r * 2}px;
          background: radial-gradient(circle at 35% 35%, ${orb.color}22, ${orb.color}06 60%, transparent);
          border: 1px solid ${orb.color}18;
          left: ${orb.x - orb.r}px;
          top: ${orb.y - orb.r}px;
        `;
        cont.appendChild(el);
        return el;
      });

      function getLineEl(i: number): HTMLDivElement {
        if (!lineElsRef.current[i]) {
          const el = document.createElement("div");
          el.className = "pretext-line";
          el.style.cssText = `
            font: ${FONT};
            color: ${CREAM};
            letter-spacing: -0.02em;
            left: 0;
            top: 0;
            pointer-events: none;
          `;
          containerRef.current?.appendChild(el);
          lineElsRef.current[i] = el;
        }
        return lineElsRef.current[i]!;
      }

      function render(now: number) {
        const container = containerRef.current;
        if (!container) return;

        const t = now - startRef.current;
        const orbs = orbsRef.current;
        const prepared = preparedRef.current;
        if (!prepared) return;

        const W2 = currentWRef.current;

        orbs[0]!.x = W2 * 0.12 + Math.cos(t * orbs[0]!.speed + orbs[0]!.phase) * W2 * 0.08;
        orbs[0]!.y = height * 0.5 + Math.sin(t * orbs[0]!.speed * 1.3 + orbs[0]!.phase) * height * 0.18;
        orbs[1]!.x = W2 * 0.82 + Math.cos(t * orbs[1]!.speed + orbs[1]!.phase) * W2 * 0.06;
        orbs[1]!.y = height * 0.42 + Math.sin(t * orbs[1]!.speed * 0.9 + orbs[1]!.phase) * height * 0.22;

        orbs.forEach((orb, i) => {
          const el = orbElsRef.current[i];
          if (el) {
            el.style.left = `${orb.x - orb.r}px`;
            el.style.top = `${orb.y - orb.r}px`;
          }
        });

        let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
        let y = 8;
        let lineIdx = 0;

        while (y < height + LINE_H) {
          let xStart = 16;
          let xEnd = W2 - 16;

          for (const orb of orbs) {
            const dy = y + LINE_H / 2 - orb.y;
            if (Math.abs(dy) < orb.r + LINE_H * 0.5) {
              const dx = Math.sqrt(Math.max(0, (orb.r + 4) ** 2 - dy * dy));
              const orbLeft = orb.x - dx;
              const orbRight = orb.x + dx;
              if (orbLeft < W2 / 2) {
                xStart = Math.max(xStart, orbRight + 8);
              } else {
                xEnd = Math.min(xEnd, orbLeft - 8);
              }
            }
          }

          const maxW = Math.max(60, xEnd - xStart);
          const line = layoutNextLine(prepared, cursor, maxW);
          if (line === null) break;

          const el = getLineEl(lineIdx);
          el.textContent = line.text;
          el.style.left = `${xStart}px`;
          el.style.top = `${y}px`;
          el.style.display = "block";

          cursor = line.end;
          y += LINE_H;
          lineIdx++;
        }

        for (let i = lineIdx; i < lineElsRef.current.length; i++) {
          if (lineElsRef.current[i]) lineElsRef.current[i]!.style.display = "none";
        }

        rafRef.current = requestAnimationFrame(render);
      }

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(render);
    }

    // Initial render
    init(cont.offsetWidth || 600);

    // Re-initialize whenever container width changes
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const newW = Math.round(entry.contentRect.width);
      if (Math.abs(newW - currentWRef.current) > 4) {
        init(newW);
      }
    });
    ro.observe(cont);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [chapterNum, title, height]);

  return (
    <div
      ref={containerRef}
      className="pretext-stage"
      style={{ height: `${height}px`, marginBottom: "1.5rem" }}
    />
  );
}
