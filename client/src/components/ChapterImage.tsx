// =============================================================
// ChapterImage — Full-bleed cinematic image or video with Ken Burns
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Animates in on scroll entry, Ken Burns zoom on images,
// autoplay muted loop on videos, gradient caption overlay
// =============================================================

import { useEffect, useRef, useState } from "react";

interface ChapterImageProps {
  src: string;
  caption: string;
  isVideo?: boolean;
}

export default function ChapterImage({ src, caption, isVideo = false }: ChapterImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          if (isVideo && videoRef.current) {
            videoRef.current.play().catch(() => {});
          }
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVideo]);

  return (
    <div
      ref={ref}
      className="chapter-image"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 1.4s ease",
        margin: "3rem 0",
      }}
    >
      {isVideo ? (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload="metadata"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        <img
          src={src}
          alt={caption}
          loading="lazy"
          style={{
            animationPlayState: visible ? "running" : "paused",
          }}
        />
      )}
      <div className="chapter-image-caption">{caption}</div>
    </div>
  );
}
