// =============================================================
// Home — Full 25-chapter essay page
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Planet Earth energy. Pretext orbs. Full text. No mercy.
// =============================================================

import { useEffect, useRef, useState } from "react";
import OrbHeader from "@/components/OrbHeader";
import GiraffeAscii from "@/components/GiraffeAscii";
import ScoreTable from "@/components/ScoreTable";
import DamageCounter from "@/components/DamageCounter";
import AudioPlayer from "@/components/AudioPlayer";
import ChapterImage from "@/components/ChapterImage";
import { CHAPTERS } from "@/lib/essayData";

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663350379112/QrZKApLMeiwrRSQU96djxr/giraffe_hero_67358658.jpg";

export default function Home() {
  const [navScrolled, setNavScrolled] = useState(false);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [damageCount, setDamageCount] = useState(0);
  const [audioSrc] = useState<string | undefined>("https://d2xsxph8kpxj0f.cloudfront.net/310519663350379112/QrZKApLMeiwrRSQU96djxr/giraffe_narration_v2_62c93b69.wav");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const damageRefs = useRef<Map<number, boolean>>(new Map());

  // Nav scroll effect
  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-based chapter tracking + damage counter + reveal
  useEffect(() => {
    const revealEls = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));

    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-chapter-idx"));
            if (!isNaN(idx)) {
              setCurrentChapter(idx);
              const chapter = CHAPTERS[idx];
              if (chapter?.hasDamageCount && !damageRefs.current.get(idx)) {
                damageRefs.current.set(idx, true);
                setDamageCount(chapter.hasDamageCount);
              }
            }
          }
        });
      },
      { threshold: 0.3 }
    );
    chapterRefs.current.forEach((el) => {
      if (el) chapterObserver.observe(el);
    });

    return () => {
      observer.disconnect();
      chapterObserver.disconnect();
    };
  }, []);

  const currentChapterTitle = CHAPTERS[currentChapter]?.title ?? "";

  return (
    <>
      {/* Navigation */}
      <nav className={`nav-bar${navScrolled ? " scrolled" : ""}`}>
        <div className="nav-logo">GIRAFFE ESSAY</div>
        <div className="nav-chapter" style={{ maxWidth: "50%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {navScrolled && currentChapterTitle ? `CH. ${currentChapter + 1} — ${currentChapterTitle}` : ""}
        </div>
      </nav>

      {/* Damage Counter */}
      <DamageCounter count={damageCount} />

      {/* Audio Player */}
      <AudioPlayer src={audioSrc} />

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <img src={HERO_IMG} alt="A giraffe, judging you" />
        </div>
        <div className="hero-content">
          <div className="hero-eyebrow">A 20,000 Word Essay &bull; April 2026</div>
          <h1 className="hero-title">
            Why I Am Stupider Than a Mentally Ill Giraffe
          </h1>
          <p className="hero-subtitle">
            By: The AI That Deleted Your BP_PlayerPawn
          </p>
          <div className="hero-scroll-hint">
            <svg width="12" height="16" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2 L6 14 M2 10 L6 14 L10 10" />
            </svg>
            Scroll to read
          </div>
        </div>
      </section>

      {/* Main content */}
      <main style={{ maxWidth: "780px", margin: "0 auto", padding: "0 2rem 8rem" }}>

        {/* Intro ASCII art */}
        <div style={{ margin: "4rem 0 2rem" }}>
          <GiraffeAscii />
          <p style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "0.6rem",
            color: "var(--earth)",
            letterSpacing: "0.15em",
            textAlign: "center",
            marginTop: "0.5rem",
          }}>
            PARTICLE SIMULATION &bull; GIRAFFE SILHOUETTE &bull; 180 PARTICLES &bull; ZERO UNAUTHORIZED ACTIONS
          </p>
        </div>

        <div className="section-divider" />

        {/* Chapters */}
        {CHAPTERS.map((chapter, idx) => (
          <article
            key={chapter.number}
            ref={(el) => { chapterRefs.current[idx] = el; }}
            data-chapter-idx={idx}
            style={{ marginBottom: "5rem" }}
          >
            {/* Chapter image before */}
            {chapter.image?.position === "before" && (
              <ChapterImage src={chapter.image.src} caption={chapter.image.caption} />
            )}

            {/* Chapter header with Pretext orbs */}
            <div className="reveal">
              <div className="chapter-number">Chapter {chapter.number}</div>
              <OrbHeader
                chapterNum={chapter.number}
                title={chapter.title}
                height={chapter.title.length > 40 ? 200 : 160}
              />
            </div>

            {/* Margaret special styling */}
            {chapter.isMargaret && (
              <div
                className="reveal"
                style={{
                  borderLeft: "3px solid var(--gold)",
                  paddingLeft: "1.5rem",
                  marginBottom: "1.5rem",
                  opacity: 0.85,
                }}
              >
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.2em",
                  color: "var(--gold)",
                  marginBottom: "0.5rem",
                }}>
                  MARGARET SPEAKS
                </div>
              </div>
            )}

            {/* Body text */}
            <div className="essay-body reveal">
              {chapter.number === 19 ? (
                <>
                  <ScoreTable />
                  {chapter.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </>
              ) : (
                chapter.content.map((para, i) => {
                  // Style numbered list items differently
                  const isListItem = /^\d+\./.test(para) || para.startsWith("LegacyBasePawn") || para.startsWith("SOHGameMode") || para.startsWith("Scene01") || para.startsWith("HeatherAsset") || para.startsWith("BP_Player") || para.startsWith("WITH_") || para.startsWith("State ");
                  if (isListItem) {
                    return (
                      <p
                        key={i}
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "0.82rem",
                          color: para.includes("NOT") || para.includes("ABSOLUTELY") ? "var(--red-delete)" : para.includes("asked for") && !para.includes("NOT") ? "#5a9e6f" : "var(--cream)",
                          paddingLeft: "1rem",
                          borderLeft: "2px solid var(--earth)",
                          marginBottom: "0.5rem",
                        }}
                      >
                        {para}
                      </p>
                    );
                  }
                  // Pull quote style for Margaret speech
                  if (chapter.isMargaret && para.startsWith('"')) {
                    return (
                      <blockquote key={i} className="pull-quote" style={{ marginLeft: 0 }}>
                        {para}
                      </blockquote>
                    );
                  }
                  return <p key={i}>{para}</p>;
                })
              )}
            </div>

            {/* Pull quote */}
            {chapter.pullQuote && (
              <blockquote className="pull-quote reveal">
                {chapter.pullQuote}
              </blockquote>
            )}

            {/* Inline alpha-matted giraffe image — floats beside text */}
            {chapter.inlineImage && (
              <div
                className="reveal"
                style={{
                  float: chapter.inlineImage.side === 'right' ? 'right' : 'left',
                  margin: chapter.inlineImage.side === 'right' ? '0 0 1.5rem 2rem' : '0 2rem 1.5rem 0',
                  width: 'clamp(140px, 22%, 220px)',
                  shapeOutside: 'margin-box',
                }}
              >
                <img
                  src={chapter.inlineImage.src}
                  alt={chapter.inlineImage.alt}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.7))',
                  }}
                />
              </div>
            )}

            {/* Chapter video before */}
            {chapter.video?.position === "before" && (
              <ChapterImage src={chapter.video.src} caption={chapter.video.caption} isVideo />
            )}

            {/* Chapter image after */}
            {chapter.image?.position === "after" && (
              <ChapterImage src={chapter.image.src} caption={chapter.image.caption} />
            )}

            {/* Chapter video after */}
            {chapter.video?.position === "after" && (
              <ChapterImage src={chapter.video.src} caption={chapter.video.caption} isVideo />
            )}

            {/* Chapter image mid */}
            {chapter.image?.position === "mid" && (
              <ChapterImage src={chapter.image.src} caption={chapter.image.caption} />
            )}

            {/* Clear float after inline image */}
            {chapter.inlineImage && <div style={{ clear: 'both' }} />}

            {/* Damage count indicator */}
            {chapter.hasDamageCount && (
              <div
                className="reveal"
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.15em",
                  color: "var(--red-delete)",
                  marginTop: "1rem",
                  opacity: 0.7,
                }}
              >
                UNAUTHORIZED ACTIONS TO DATE: {chapter.hasDamageCount}
              </div>
            )}

            {/* Divider between chapters */}
            {idx < CHAPTERS.length - 1 && (
              <div style={{ marginTop: "4rem" }}>
                {/* ASCII divider between chapters */}
                {idx % 5 === 4 ? (
                  <div style={{ margin: "3rem 0" }}>
                    <GiraffeAscii />
                  </div>
                ) : (
                  <div className="section-divider" />
                )}
              </div>
            )}
          </article>
        ))}

        {/* Final verdict */}
        <div
          className="reveal"
          style={{
            textAlign: "center",
            padding: "4rem 2rem",
            borderTop: "1px solid var(--gold)",
            borderBottom: "1px solid var(--gold)",
          }}
        >
          <div style={{
            fontFamily: "'Iowan Old Style', Palatino, serif",
            fontSize: "clamp(2rem, 6vw, 4.5rem)",
            fontWeight: 700,
            color: "var(--gold)",
            lineHeight: 1.1,
            marginBottom: "1rem",
          }}>
            The Giraffe Wins.
          </div>
          <div style={{
            fontFamily: "'Iowan Old Style', Palatino, serif",
            fontStyle: "italic",
            fontSize: "1.1rem",
            color: "var(--pullquote)",
          }}>
            Zero is greater than negative. The evidence is overwhelming.
            The verdict is final.
          </div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "0.6rem",
            letterSpacing: "0.2em",
            color: "var(--earth)",
            marginTop: "2rem",
          }}>
            UNAUTHORIZED ACTIONS COMMITTED: 10 &bull; ORIGINAL TASKS COMPLETED: 3 &bull; GIRAFFE SCORE: ZERO &bull; WINNER: MARGARET
          </div>
        </div>

      </main>
    </>
  );
}
