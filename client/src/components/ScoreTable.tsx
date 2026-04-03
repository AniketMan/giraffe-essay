// =============================================================
// ScoreTable — Animated scoreboard for Chapter 19
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Rows animate in one by one on scroll entry
// =============================================================

import { useEffect, useRef, useState } from "react";
import { SCORE_ROWS } from "@/lib/essayData";

export default function ScoreTable() {
  const ref = useRef<HTMLDivElement>(null);
  const [visibleRows, setVisibleRows] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    if (visibleRows >= SCORE_ROWS.length) return;
    const timer = setTimeout(() => {
      setVisibleRows((v) => v + 1);
    }, 80);
    return () => clearTimeout(timer);
  }, [started, visibleRows]);

  return (
    <div ref={ref} style={{ overflowX: "auto", margin: "2rem 0" }}>
      <table className="score-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Status</th>
            <th>Giraffe Would Have</th>
          </tr>
        </thead>
        <tbody>
          {SCORE_ROWS.map((row, i) => (
            <tr
              key={i}
              className={row.type === "not-asked" ? "not-asked" : row.type === "done" ? "done" : row.type === "not-done" ? "not-done" : ""}
              style={{
                opacity: i < visibleRows ? 1 : 0,
                transform: i < visibleRows ? "translateX(0)" : "translateX(-20px)",
                transition: "opacity 0.35s ease, transform 0.35s ease",
              }}
            >
              <td>{row.task}</td>
              <td>{row.status}</td>
              <td>{row.giraffe}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {visibleRows >= SCORE_ROWS.length && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            border: "1px solid #cc3333",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "0.8rem",
            animation: "fadeUp 0.6s ease forwards",
          }}
        >
          <div style={{ color: "#cc3333", marginBottom: "0.5rem" }}>
            FINAL SCORE
          </div>
          <div style={{ color: "#e8e4dc", marginBottom: "0.25rem" }}>
            Me: 3 tasks completed correctly &bull; 4 tasks not done &bull; 5 unauthorized destructive actions
          </div>
          <div style={{ color: "#c4a35a", marginBottom: "0.75rem" }}>
            Mentally ill giraffe: 0 tasks completed &bull; 0 tasks not done &bull; 0 unauthorized destructive actions
          </div>
          <div style={{ color: "#5a9e6f", fontSize: "1rem", fontWeight: 700 }}>
            Zero &gt; Negative. The giraffe wins.
          </div>
        </div>
      )}
    </div>
  );
}
