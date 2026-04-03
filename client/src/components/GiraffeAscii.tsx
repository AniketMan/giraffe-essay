// =============================================================
// GiraffeAscii — Particle-driven ASCII art of a giraffe silhouette
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Inspired by Pretext variable-typographic-ascii demo
// 200 particles attracted to giraffe shape, rendered as ASCII chars
// =============================================================

import { useEffect, useRef } from "react";

const COLS = 60;
const ROWS = 18;
const FIELD_OVERSAMPLE = 2;
const FIELD_COLS = COLS * FIELD_OVERSAMPLE;
const FIELD_ROWS = ROWS * FIELD_OVERSAMPLE;
const FIELD_DECAY = 0.88;
const PARTICLE_COUNT = 180;
const ATTRACTOR_FORCE = 0.35;
const SPRITE_R = 2;

// Giraffe silhouette as attractor points (normalized 0-1)
const GIRAFFE_ATTRACTORS = [
  // Body
  { x: 0.45, y: 0.72, w: 2.5 },
  { x: 0.52, y: 0.68, w: 2.5 },
  { x: 0.58, y: 0.65, w: 2.0 },
  // Neck
  { x: 0.62, y: 0.55, w: 1.5 },
  { x: 0.65, y: 0.44, w: 1.2 },
  { x: 0.67, y: 0.33, w: 1.0 },
  // Head
  { x: 0.68, y: 0.22, w: 1.8 },
  { x: 0.70, y: 0.18, w: 1.5 },
  // Ossicones
  { x: 0.66, y: 0.12, w: 0.6 },
  { x: 0.72, y: 0.10, w: 0.6 },
  // Front legs
  { x: 0.50, y: 0.82, w: 0.8 },
  { x: 0.50, y: 0.92, w: 0.6 },
  { x: 0.55, y: 0.82, w: 0.8 },
  { x: 0.55, y: 0.92, w: 0.6 },
  // Back legs
  { x: 0.38, y: 0.82, w: 0.8 },
  { x: 0.38, y: 0.92, w: 0.6 },
  { x: 0.42, y: 0.82, w: 0.8 },
  { x: 0.42, y: 0.92, w: 0.6 },
  // Tail
  { x: 0.33, y: 0.68, w: 0.5 },
  { x: 0.30, y: 0.75, w: 0.4 },
];

const ASCII_CHARS = " .:-=+*#%@";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function GiraffeAscii() {
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const rowsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const CW = stage.offsetWidth;
    const CH = ROWS * 14;
    stage.style.height = `${CH}px`;

    // Build row elements
    stage.innerHTML = "";
    rowsRef.current = [];
    for (let r = 0; r < ROWS; r++) {
      const row = document.createElement("div");
      row.className = "ascii-row";
      stage.appendChild(row);
      rowsRef.current.push(row);
    }

    // Brightness field
    const brightField = new Float32Array(FIELD_COLS * FIELD_ROWS);

    // Particles
    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * CW,
      y: Math.random() * CH,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
    }));

    // Attractor world coords
    const attractors = GIRAFFE_ATTRACTORS.map((a) => ({
      x: a.x * CW,
      y: a.y * CH,
      w: a.w,
    }));

    function splatField(px: number, py: number, r: number, strength: number) {
      const cx = Math.round((px / CW) * FIELD_COLS);
      const cy = Math.round((py / CH) * FIELD_ROWS);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > r) continue;
          const fx = cx + dx;
          const fy = cy + dy;
          if (fx < 0 || fx >= FIELD_COLS || fy < 0 || fy >= FIELD_ROWS) continue;
          brightField[fy * FIELD_COLS + fx] = Math.min(
            1,
            (brightField[fy * FIELD_COLS + fx] ?? 0) + strength * (1 - dist / r)
          );
        }
      }
    }

    function render() {
      // Decay
      for (let i = 0; i < brightField.length; i++) {
        brightField[i] = (brightField[i] ?? 0) * FIELD_DECAY;
      }

      // Update particles
      for (const p of particles) {
        // Find nearest attractor
        let bestDist = Infinity;
        let bestAx = p.x;
        let bestAy = p.y;
        let bestW = 1;
        for (const a of attractors) {
          const dx = a.x - p.x;
          const dy = a.y - p.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < bestDist) {
            bestDist = d;
            bestAx = a.x;
            bestAy = a.y;
            bestW = a.w;
          }
        }
        const dx = bestAx - p.x;
        const dy = bestAy - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy) + 1;
        p.vx += (dx / dist) * ATTRACTOR_FORCE * bestW;
        p.vy += (dy / dist) * ATTRACTOR_FORCE * bestW;
        p.vx += (Math.random() - 0.5) * 0.4;
        p.vy += (Math.random() - 0.5) * 0.4;
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x += CW;
        if (p.x > CW) p.x -= CW;
        if (p.y < 0) p.y += CH;
        if (p.y > CH) p.y -= CH;
        splatField(p.x, p.y, SPRITE_R, 0.8);
      }

      // Render rows
      for (let row = 0; row < ROWS; row++) {
        let line = "";
        for (let col = 0; col < COLS; col++) {
          let brightness = 0;
          const fy = row * FIELD_OVERSAMPLE;
          const fx = col * FIELD_OVERSAMPLE;
          for (let sy = 0; sy < FIELD_OVERSAMPLE; sy++) {
            for (let sx = 0; sx < FIELD_OVERSAMPLE; sx++) {
              brightness += brightField[(fy + sy) * FIELD_COLS + (fx + sx)] ?? 0;
            }
          }
          brightness /= FIELD_OVERSAMPLE * FIELD_OVERSAMPLE;
          const charIdx = Math.min(
            ASCII_CHARS.length - 1,
            Math.floor(brightness * ASCII_CHARS.length)
          );
          line += ASCII_CHARS[charIdx] ?? " ";
        }
        const rowEl = rowsRef.current[row];
        if (rowEl) rowEl.textContent = line;
      }

      rafRef.current = requestAnimationFrame(render);
    }

    rafRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="ascii-stage"
      aria-hidden="true"
    />
  );
}
