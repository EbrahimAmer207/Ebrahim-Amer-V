# New Visual Direction: "Editorial Systems Craft"

**Objective:** Replace the current neon-cyan/purple particle-canvas template aesthetic with a calm, high-craft, typography-driven digital product identity that reads unmistakably as a serious Front-End Engineer's work—across both **Light Mode** and **Dark Mode**.

---

## 1. Visual Identity & Positioning Philosophy

### What We Are Leaving Behind
- Global particle-network `<canvas>` (`Background3D`) and blurred neon radial blobs (`Hero.module.css`).
- Fake macOS traffic-light window chrome on every project card (`ProjectShowcase.tsx`).
- Rotating rectangular `conic-gradient` borders behind the portrait (`photoRing`), stretched full-width `.pulse-badge` bars, and unmotivated heavy `backdrop-filter: blur(16px)` stacks.
- Pitch-black `#050505` + `#00D4FF` cyberpunk tropes commonly associated with AI-generated templates.

### What Replaces It: "Editorial Systems Craft"
Inspired by modern developer tooling and editorial product design (Linear's precision borders, Stripe's typographic clarity, Vercel's calm monochrome hierarchy, and Swiss grid discipline—without copying any single site):
- **Tactile Hairline Structure:** Crisp `1px` borders, subtle warm-tinted surfaces, and generous whitespace carry the hierarchy instead of heavy drop-shadows or glowing gradients.
- **Equal First-Class Light & Dark Modes:** Warm alabaster (`#FAF9F7`) in Light Mode for effortless long-form reading of case studies, paired with deep graphite-obsidian (`#0B0C0F`) in Dark Mode—never harsh pure `#000000` or icy `#F0F4FF`.
- **Single-Accent Discipline:** A refined cobalt-sky accent (`#0284C7` in Light / `#38BDF8` in Dark) reserved strictly for active navigation, interactive focus rings, primary links, and key status cues—never sprayed across giant gradients.

---

## 2. Color Palette Concept (Light & Dark Parity)

### Light Mode ("Warm Alabaster & Ink")
- **Canvas Background:** `#FAF9F7` (warm off-white stone—reduces glare during long reading sessions)
- **Elevated Surface / Card:** `#FFFFFF` with `1px solid rgba(20, 20, 24, 0.09)`
- **Subtle Surface (Badges, Pills, Code Chips):** `#F2F1EE`
- **Primary Ink:** `#141418` (contrast ~17.5:1 on `#FAF9F7`)
- **Secondary Ink:** `#4B4B53` (contrast ~8.3:1)
- **Muted / Metadata Ink:** `#63636D` (contrast ~5.7:1 — passes WCAG AA `4.5:1` comfortably)
- **Accent:** `#0369A1` (deep crisp cobalt, contrast ~5.9:1 on white)

### Dark Mode ("Graphite Obsidian & Crisp Chalk")
- **Canvas Background:** `#0B0C0F` (deep neutral obsidian with subtle slate warmth)
- **Elevated Surface / Card:** `#12141A` with `1px solid rgba(255, 255, 255, 0.09)`
- **Subtle Surface (Badges, Pills, Code Chips):** `#191C24`
- **Primary Ink:** `#F4F4F6` (contrast ~17.1:1 on `#0B0C0F`)
- **Secondary Ink:** `#A3A7B3` (contrast ~7.9:1)
- **Muted / Metadata Ink:** `#8B909E` (contrast ~5.8:1 — fixes current `#636369` 3.41:1 failure!)
- **Accent:** `#38BDF8` (crisp sky blue for links/focus; `#0284C7` / `#0EA5E9` fills with dark ink `#082F49` for primary accent buttons)

### Semantic Status Accents
- **Available / Live Production:** Emerald `#059669` (Light) / `#34D399` (Dark)
- **Caution / Draft:** Amber `#B45309` (Light) / `#FBBF24` (Dark)
- **Validation Error:** Rose `#BE123C` (Light) / `#FB7185` (Dark)

---

## 3. Typography Direction

- **Primary Sans (Display & Body):** `Geist Sans` (preloaded via `next/font/google`), clean geometric proportions with tight display tracking (`-0.03em`) and open body legibility (`1rem` / `16px`, line-height `1.65`, prose measure `65ch`).
- **Monospace (Technical Metadata & Code):** `Geist Mono`, used intentionally—not everywhere—for section indices (`01`), tech stack pills, route paths, and tabular stats (`font-variant-numeric: tabular-nums`).
- **Hierarchy Restraint:** Remove multi-color text gradients on headings; use solid high-contrast ink (`--text-primary`) with a single clean weight/color shift for key emphasis.

---

## 4. Layout & Surface Principles

1. **Compact 12-Column Editorial Grid (`max-width: 1160px`):** Sections align along consistent vertical guide lines with clean horizontal rules (`1px solid var(--border-subtle)`) instead of floating disconnected cards.
2. **Real Product Presentation Over Fake Chrome:** Display project screenshots in clean, rounded, `1px`-bordered frames with crisp aspect ratios (`16 / 10`), subtle elevation, and descriptive captions—no fake red/yellow/green browser dots.
3. **Hero Portrait Restraint:** Present the developer portrait in a clean, calm architectural frame with subtle corner hairline or minimal metadata caption—no spinning square glow, no overlapping floating chips colliding at tablet edges.
4. **Breathing Room & Rhythm:** Target total homepage height of **~4,500–5,500px** (down from `11,050px+`), making every scroll intentional and scannable in under 60 seconds.
