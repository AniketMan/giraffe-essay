# Design Ideas — Why I Am Stupider Than a Mentally Ill Giraffe

## Chosen Direction: "Planet Earth Confessional"

**Design Movement:** Dark Cinematic Documentary / Brutalist Editorial

**Core Principles:**
1. The site IS the essay — text is the primary visual element, not a container for visuals
2. Every Pretext animation serves the narrative — orbs represent the AI's chaos, particles represent deleted files
3. Images interrupt the text like documentary cutaways — full-bleed, dramatic, then gone
4. The humor is delivered deadpan — the design is SERIOUS, which makes the content funnier

**Color Philosophy:**
- Background: near-black #0a0a08 (warm dark, not cold)
- Body text: #e8e4dc (warm cream, like aged paper)
- Accent: #c4a35a (savanna gold — giraffe coat color)
- Danger/error: #cc3333 (deleted file red)
- Muted: #4f463b (earth tone)
- Pull quotes: #b8a070 (warm italic)

**Layout Paradigm:**
- Full-width cinematic scrolling experience
- Text columns are NOT centered — they run left-heavy with wide right gutters for pull quotes
- Images break the column entirely — full viewport width, parallax-ish
- Chapter headers use massive display type that Pretext routes around floating orbs
- The score table (Chapter 19) is rendered as a dramatic animated scoreboard

**Signature Elements:**
1. Animated orbs that float through the hero and chapter headers, with Pretext text reflowing around them in real time
2. Particle ASCII art of a giraffe silhouette that appears between chapters
3. A persistent "damage counter" sidebar that tallies unauthorized actions as you scroll

**Interaction Philosophy:**
- Scroll-driven — everything responds to scroll position
- The narration audio player is a minimal floating pill at the bottom
- Hovering over giraffe images reveals a caption in Margaret's voice
- The score table rows animate in one by one on scroll entry

**Animation:**
- Orbs: slow sinusoidal float, 0.0007-0.0013 rad/ms (from editorial-engine demo)
- Text reflow: real-time via Pretext prepareWithSegments + layoutNextLine
- Chapter transitions: fade + slight upward drift, 600ms ease-out
- Images: Ken Burns slow zoom (scale 1.0 to 1.04 over 8s)
- Pull quotes: slide in from right on scroll entry
- Particle ASCII: 200 particles, brightness field decay 0.92

**Typography System:**
- Display/Headlines: "Iowan Old Style", Palatino — the Planet Earth serif
- Body: Georgia, serif — readable, editorial, warm
- Mono/Code: "JetBrains Mono", monospace — for the score table and file paths
- NO Inter. NO system-ui for layout text.
- Display size: clamp(3rem, 8vw, 7rem)
- Body: 1.125rem / 1.9 line-height
- Pull quotes: 1.4rem italic, #b8a070
