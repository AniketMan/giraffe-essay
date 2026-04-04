// =============================================================
// AudioPlayer -- Floating pill audio player for TTS narration
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Features: click-to-seek, drag scrub (mouse + touch), thumb
// =============================================================

import { useCallback, useEffect, useRef, useState } from "react";

interface AudioPlayerProps {
  src?: string;
}

function formatTime(s: number): string {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function AudioPlayer({ src }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [visible, setVisible] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const wasPlayingRef = useRef(false);

  // Show player after scroll
  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 200);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      if (scrubbing) return;
      setCurrent(audio.currentTime);
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    };
    const onMeta = () => setDuration(audio.duration);
    const onEnded = () => setPlaying(false);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
    };
  }, [src, scrubbing]);

  if (!src) return null;

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  // Compute ratio from pointer X relative to the track bar
  const getRatioFromEvent = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const applyRatio = (ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const t = ratio * audio.duration;
    audio.currentTime = t;
    setCurrent(t);
    setProgress(ratio);
  };

  // --- Mouse scrub ---
  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const audio = audioRef.current;
    if (!audio) return;
    wasPlayingRef.current = playing;
    if (playing) { audio.pause(); setPlaying(false); }
    setScrubbing(true);
    applyRatio(getRatioFromEvent(e.clientX));

    const onMove = (ev: MouseEvent) => applyRatio(getRatioFromEvent(ev.clientX));
    const onUp = () => {
      setScrubbing(false);
      if (wasPlayingRef.current) {
        audio.play().then(() => setPlaying(true)).catch(() => {});
      }
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // --- Touch scrub ---
  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    wasPlayingRef.current = playing;
    if (playing) { audio.pause(); setPlaying(false); }
    setScrubbing(true);
    applyRatio(getRatioFromEvent(e.touches[0].clientX));

    const onMove = (ev: TouchEvent) => applyRatio(getRatioFromEvent(ev.touches[0].clientX));
    const onEnd = () => {
      setScrubbing(false);
      if (wasPlayingRef.current) {
        audio.play().then(() => setPlaying(true)).catch(() => {});
      }
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
  };

  return (
    <>
      <audio ref={audioRef} src={src} preload="metadata" />
      <div
        className={`audio-player${visible ? " visible" : ""}`}
        style={{ pointerEvents: visible ? "auto" : "none" }}
      >
        {/* Top row: button + track label + time */}
        <div className="audio-player-row">
          <button
            className="audio-player-btn"
            onClick={toggle}
            aria-label={playing ? "Pause narration" : "Play narration"}
          >
            {playing ? (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                <rect x="0" y="0" width="3.5" height="12" rx="1" />
                <rect x="6.5" y="0" width="3.5" height="12" rx="1" />
              </svg>
            ) : (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                <path d="M0 0 L10 6 L0 12 Z" />
              </svg>
            )}
          </button>
          <div className="audio-player-track">NARRATED BY CLAUDE</div>
          <div className="audio-player-time">
            {formatTime(current)} / {formatTime(duration)}
          </div>
        </div>

        {/* Scrubber row */}
        <div
          ref={trackRef}
          className={`audio-progress${scrubbing ? " scrubbing" : ""}`}
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
          role="slider"
          aria-label="Audio scrubber"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ cursor: "pointer", userSelect: "none" }}
        >
          <div
            className="audio-progress-fill"
            style={{ width: `${progress * 100}%` }}
          />
          {/* Scrubber thumb */}
          <div
            className="audio-progress-thumb"
            style={{ left: `${progress * 100}%` }}
          />
        </div>
      </div>
    </>
  );
}
