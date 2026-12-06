# Phase 7.1 — Immersive Hero Concept Exploration & Evaluation

**Status:** Prototypes Built & Inspected *(Exploration Only — Production `/` Hero Untouched)*  
**Preview Route:** `/hero-lab` (`src/app/hero-lab/page.tsx`, marked `robots: noindex, nofollow`, supports `?concept=a|b|c`, Dark/Light toggle, and entrance replay)  
**Isolated Source Directory:** [`src/components/prototypes/hero/`](../../src/components/prototypes/hero/)  
**Screenshot Evidence Directory:** [`scratch/phase7-1/`](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/)

---

## 1. Research Alignment Summary

All three prototypes preserve Ebrahim Amer's authentic identity and verified credentials from `fallback.ts`, `layout.tsx`, and `projectsData.ts`:
- **Positioning:** Front-End Developer | React.js | Next.js | TypeScript (no Full-Stack/Laravel marketing claims, no invented metrics or clients).
- **Theme Tokens & Typography:** Built directly on `src/styles/tokens.css` (`#0b0c0f` Obsidian Dark & `#faf9f7` Warm Alabaster Light, `#38bdf8` / `#0369a1` restrained accent), `Geist` + `Geist_Mono`, and the custom geometric [`BrandMark`](../../src/components/ui/BrandMark.tsx).
- **Real Assets Used:** `/Img/profile.webp`, `/Img/growfet.webp`, `/Img/rashet-etr.webp`, `/Img/growtech.webp`, and `/Files/EBRAHIM_ABDELMONEM_CV.pdf`.

---

## 2. Prototype Evaluations

### Concept A — *Cinematic Developer Identity*

- **Prototype Files:** [`HeroConceptA.tsx`](../../src/components/prototypes/hero/HeroConceptA.tsx), [`HeroConceptA.module.css`](../../src/components/prototypes/hero/HeroConceptA.module.css)
- **Screenshots Verified (`overflowX: false`, `0` broken images, `0` console errors):**
  - [Desktop Dark (`1440×900`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-a-desktop-dark.png)
  - [Desktop Light (`1440×900`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-a-desktop-light.png)
  - [Mobile Dark (`390×844`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-a-mobile-dark.png)
- **Visual Identity:** Editorial studio composition anchored on strong asymmetric contrast: crisp `Geist` headline typography with masked line rises (`clamp(2.4rem, 5.4vw, 4.5rem)`), architectural blueprint backdrop grid, pointer-tracked studio key-light, receding blueprint depth plate behind a `4:4.6` portrait frame with EA corner ticks, and an interactive **Production Showcase Index** (`01 Growfet Academy`, `02 Rashet Etr`, `03 Growtech`) directly anchored beneath the portrait.
- **Main Interaction Details:**
  - Hovering on fine-pointer desktops shifts the studio key-light (`--spot-x`, `--spot-y`) smoothly via `requestAnimationFrame`.
  - Clicking tabs `01`–`03` updates the live platform domain link, stack subtitle, thumbnail preview, and direct case-study link without scrolling away from the fold.
- **Animation Sequence:**
  1. Kicker & `BrandMark` fade-slide (`0ms` delay, `450ms`).
  2. Each `<h1>` line sweeps upward out of `overflow: hidden` clips (`40ms`, `130ms`, `220ms` staggered offsets, `cubic-bezier(0.16, 1, 0.3, 1)`).
  3. Value proposition, CTA row, proof metrics, and portrait cinema rig settle cleanly (`180ms–440ms`).
- **Performance Implications:** Zero external motion libraries; strictly compositor-safe `transform`/`opacity` keyframes + lazy `140×78` switcher thumbnail. LCP portrait can keep `preload` + `fetchPriority="high"` for sub-second first paint.
- **Accessibility Considerations:** Native semantic `<h1>`, `role="tablist"` / `role="tab"` (`aria-selected`) for platform switching, `aria-hidden="true"` on decorative backdrop/scrim/corners, crisp Light/Dark contrast, and full `@media (prefers-reduced-motion: reduce)` parity.
- **Visual Review Observations (Pre-Selection Refinement Note):** In the prototype screenshot, the receding plate label (`SYSTEM FRAME // EA-01`) sits very close to the top edge of the main portrait card, and the middle proof cell (`React · Next.js · TS`) wrapped onto two lines on desktop (`3` tokens → `1`-line clamp recommended).
- **Advantages:** Highest authority for hiring/client conversion; unites personal identity with immediate interactive commercial proof; scales cleanly across Light, Dark, Tablet, and Mobile.
- **Disadvantages:** Structurally closer to an elevated editorial split rather than an experimental full-screen departure.
- **Technical Complexity:** Low–Medium (pure CSS Modules + compact pointer RAF listener + `useState`).

---

### Concept B — *Interactive 3D Spatial Component Stack*

- **Prototype Files:** [`HeroConceptB.tsx`](../../src/components/prototypes/hero/HeroConceptB.tsx), [`HeroConceptB.module.css`](../../src/components/prototypes/hero/HeroConceptB.module.css)
- **Screenshots Verified (`overflowX: false`, `0` broken images, `0` console errors):**
  - [Desktop Dark (`1440×900`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-b-desktop-dark.png)
  - [Desktop Light (`1440×900`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-b-desktop-light.png)
  - [Mobile Dark (`390×844`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-b-mobile-dark.png)
- **Visual Identity:** Engineering-centric tactile Z-space showcase (`perspective: 1400px`, `transform-style: preserve-3d`). A dot-matrix depth field sits behind a 4-plane component stack: back CSS-tokens wireframe plane (`Z: -36px`), elevated portrait glass-slate specimen (`Z: 0px`), top floating React/Next.js/TS spec card (`Z: +34px`), and bottom production domains chip (`Z: +42px`).
- **Main Interaction Details:**
  - Pointer movement tilts the entire assembly along `--rx` / `--ry` while sweeping a dynamic specular light glare (`--glare-x`, `--glare-y`) across the glass surface.
  - Clicking **`Inspect Z-Layers`** (`aria-pressed`) expands Z-separation dramatically (`-68px` to `+78px`) so visitors can physically inspect UI architecture layers with mouse, touch, or keyboard.
- **Animation Sequence:** Initial editorial entrance (`500ms`) paired with subtle angled resting perspective (`rotateX(4deg) rotateY(-6deg)`), smooth `cubic-bezier(0.22, 1, 0.36, 1)` pointer follow, and layered Z-explosion transitions (`450ms`).
- **Performance Implications:** Delivers tactile 3D depth with **`0 KB` WebGL/Three.js payload**, keeping bundle weight unchanged and CPU/GPU work inside cheap transform compositing.
- **Accessibility Considerations:** Keyboard-accessible `<button aria-pressed>` exposes the depth interaction without relying exclusively on hover; floating decorative chips marked `aria-hidden="true"`; below `640px` (`mobile`) and under `prefers-reduced-motion`, CSS flattens 3D transforms cleanly so readability never degrades.
- **Visual Review Observations (Pre-Selection Refinement Note):** On `1440×900`, the bottom-left floating chip (`growfet · rashet-etr · tech`) overlaps the `"Ebrahim Amer"` portrait caption slightly, and on `390×844` the specimen stack sits just below the fold line after the hero spec bar.
- **Advantages:** Strongly communicates UI engineering craft, depth, and tactile interactivity immediately without WebGL bloat.
- **Disadvantages:** Floating foreground badges require strict safe-zone positioning so they never clip portrait labels or crowd narrow screens.
- **Technical Complexity:** Medium (3D CSS plane geometry, clamping pointer math, safe responsive flattening).

---

### Concept C — *Experimental Motion Typography*

- **Prototype Files:** [`HeroConceptC.tsx`](../../src/components/prototypes/hero/HeroConceptC.tsx), [`HeroConceptC.module.css`](../../src/components/prototypes/hero/HeroConceptC.module.css)
- **Screenshots Verified (`overflowX: false`, `0` broken images, `0` console errors):**
  - [Desktop Dark (`1440×900`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-c-desktop-dark.png)
  - [Desktop Light (`1440×900`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-c-desktop-light.png)
  - [Mobile Dark (`390×844`)](file:///C:/Users/pc/.gemini/antigravity/brain/6f5c439d-a522-43c9-acb7-9403e8543da4/scratch/phase7-1/concept-c-mobile-dark.png)
- **Visual Identity:** Bold Swiss editorial poster led entirely by oversized typography (`clamp(2.5rem, 7.6vw, 6.2rem)`), contrasting solid, cyan-accent, monospace, and outlined `-webkit-text-stroke` letterforms with an inline pill aperture portal embedded directly between `"BUILDING"` and `"DIGITAL"`. Backed by a continuous technical ticker band along the top rail.
- **Main Interaction Details:**
  - Hovering or clicking the bottom-right **`Inspect Visual Aperture`** pills (`Ebrahim Amer`, `Growfet`, `Rashet Etr`, `Growtech`) dynamically swaps the inline visual portal image and action target link in real time.
  - Scrolling applies subtle opposing horizontal drift (`--scroll-shift`) to display rows 1 and 2.
- **Animation Sequence:** Horizontal `clip-path: inset(0 100% 0 0 → 0 0% 0 0)` wipe reveals across all three type rows (`0ms`, `100ms`, `180ms`), continuous `28s` GPU marquee ticker, and scroll-linked row counterbalance.
- **Performance Implications:** Ultra-light DOM (`0` heavy canvas/3D shaders); marquee and scroll drift use pure `translate3d`.
- **Accessibility Considerations:** Exposes clean screen-reader `<h1>` via `.srOnly` while setting `aria-hidden="true"` on fragmented visual type spans so assistive tech reads one coherent sentence; `role="tablist"` controls the aperture preview; full `prefers-reduced-motion: reduce` stops marquee, wipes, and scroll drift.
- **Visual Review Observations (Pre-Selection Refinement Note):** Inside the short landscape pill (`height: 88px`), the vertical portrait (`/Img/profile.webp`) crops tightly around the upper face/eyes (`growfet`, `rashet-etr`, and `growtech` landscape UI captures fit that aspect ratio much more naturally), and `-webkit-text-stroke` shows crisp strokes cleanly on Dark yet renders tiny stroke intersections on `"T"`/`"A"` in Light Geist Black.
- **Advantages:** Unmistakably memorable and avant-garde; avoids typical split-hero templates completely.
- **Disadvantages:** Tight inline aperture limits how strongly Ebrahim's personal portrait appears compared to full portrait framing; marquee style can feel agency-like if overused.
- **Technical Complexity:** Low–Medium (clip-path wipes, scroll listener, multi-scale typographic clamping).

---

## 3. Side-by-Side Comparison Matrix

| Dimension | Concept A (*Cinematic Identity*) | Concept B (*Interactive 3D Stage*) | Concept C (*Motion Typography*) |
| :--- | :---: | :---: | :---: |
| **First-Impression Authority** | ★★★★★ (Studio + Live Work) | ★★★★★ (Tactile UI Craft) | ★★★★☆ (Editorial Avant-Garde) |
| **Visual Uniqueness vs. Templates** | ★★★★☆ | ★★★★★ | ★★★★★ |
| **Portrait Presence** | Strong (`4:4.6` focal frame) | Strong (glass slate + Z planes) | Secondary (tight inline pill crop) |
| **Desktop & Mobile Usability** | ★★★★★ | ★★★★☆ (falls back flat on `<640px`) | ★★★★☆ |
| **Light & Dark Theme Parity** | ★★★★★ | ★★★★★ | ★★★★☆ (outline stroke thinner visually in Light) |
| **LCP & Core Web Vitals Safety** | ★★★★★ (`0 KB` deps, immediate paint) | ★★★★★ (`0 KB` WebGL, GPU 3D) | ★★★★★ (`0 KB` deps, immediate paint) |
| **Accessibility Clarity** | ★★★★★ | ★★★★★ (`Inspect Z-Layers` toggle) | ★★★★☆ (`.srOnly` H1 required) |
| **Implementation / Maintenance Risk** | Low | Medium (floating chip spacing) | Low–Medium (pill crop ratio) |

---

## 4. Recommended Direction & Implementation Plan

### Recommended Winner: **Concept A (*Cinematic Developer Identity*) Enhanced with Concept B's Interactive 3D Depth Stack (`A + B` Synthesis)**

**Why this direction fits best:**
1. **Immediate Dual Impact:** Concept A's masked typographic entrance, directional key-light, and inline `01–03` live platform preview switcher immediately answer a recruiter or client's top two questions (*Who is this Front-End Engineer?* and *What live work has he shipped?*).
2. **Tactile Memorability Without Gimmicks:** Borrowing **Concept B's** gentle desktop pointer-tilt perspective (`preserve-3d` with subtle `±6deg` limit and receding wireframe Z-plane — **without** overlapping floating caption stickers) gives the Hero real lighting, physical depth, and tactile delight while staying `0 KB` over the current JS budget.
3. **Zero Regression on Core Web Vitals & Mobile:** Keeps our crisp `3:4` / `4:5` mobile portrait above the fold, preserves `preload` + `fetchPriority="high"` LCP (`~220ms` local), avoids cramped horizontal pill portrait crops, and works identically cleanly in Light and Dark themes.

### Implementation Plan Once Concept Is Approved (Step 7.2)
1. Promote selected Hero architecture into [`src/components/sections/Hero.tsx`](../../src/components/sections/Hero.tsx) & [`Hero.module.css`](../../src/components/sections/Hero.module.css), wired dynamically to CMS `HeroContentRecord` + top 3 flagship `ProjectRecord` previews.
2. Adjust receding depth plate offset (`top: -12px`, `inset-inline-end: -14px`, clear top margin) and force single-line `white-space: nowrap` sizing on proof strip values.
3. Add gentle desktop pointer-driven perspective (`HeroInteractiveStage` thin client wrapper leaving headline, CTAs, and portrait SSR-immediate).
4. Retire `/hero-lab` cleanly or keep it strictly dev/internal during Phase 7 QA before final cleanup, then verify `tsc`, `eslint`, `next build`, Chrome traces (`LCP`, `CLS = 0.00`), Light/Dark, and all `360px`–`1440px` screenshots.
