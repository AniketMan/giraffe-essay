// =============================================================
// ChapterImage — Full-bleed cinematic image with Ken Burns
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Animates in on scroll entry, Ken Burns zoom, gradient caption
// =============================================================

import { useEffect, useRef, useState } from "react";

interface ChapterImageProps {
  src: string;
  caption: string;
}

export default function ChapterImage({ src, caption }: ChapterImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="chapter-image"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 1.2s ease",
        margin: "3rem 0",
      }}
    >
      <img
        src={src}
        alt={caption}
        loading="lazy"
        style={{
          animationPlayState: visible ? "running" : "paused",
        }}
      />
      <div className="chapter-image-caption">{caption}</div>
    </div>
  );
}
