# Motion & 3D Strategy (Balanced & Performance-First)

**Mandate:** Motion must be **balanced, premium, and purposeful**—supporting hierarchy and tactile feedback without hurting LCP, INP, battery life, or accessibility.

---

## 1. Library & Technology Evaluation

| Candidate | Bundle / Runtime Profile | Evaluation for This Portfolio | Decision |
|---|---|---|---|
| **CSS Transitions & Keyframes** | `0 KB` JS | Ideal for hover states, focus rings, theme transitions, subtle border shifts, and badge pulses (`transform`, `opacity`, `border-color`). | **Primary Layer (Default)** |
| **Framer Motion (`LazyMotion` + `m`)** | Already installed (`^12.41.0`); `LazyMotion` `domAnimation` cuts runtime to ~16–18 KB gzipped | Ideal for stateful mount/unmount UI (`CommandPalette` modal, `MobileDrawer`, filter tab indicator `layoutId`, smooth case-study accordion). | **Keep (Scoped via `LazyMotion`)** |
| **GSAP (`^3.15.0`)** | Currently installed in `package.json` but **0 imports in `src/`** (~25–40 KB if used) | Redundant alongside Framer Motion + CSS; adds bundle weight with no unique benefit here. | **Remove** |
| **Lenis (Smooth Scroll)** | ~5–8 KB + RAF scroll hijacking | Hijacks native scroll physics, can degrade trackpad responsiveness/INP and accessibility anchor jumps. Native CSS `scroll-behavior: smooth` (disabled under `prefers-reduced-motion`) is sufficient. | **Reject** |
| **Three.js / React Three Fiber** | Heavy (~150–220 KB+ gzipped + WebGL context) | Global 3D background canvases hurt mobile GPU/battery and look template-like. A **lightweight, lazy-loaded interactive 3D/shader accent** is *only* justified if scoped to an optional non-critical visual widget on desktop—not behind body text. | **Reject for Global BG; Optional Lazy Island Only (Default: Pure CSS/SVG Architectural Grid)** |

---

## 2. Motion Specifications by Surface

| Surface | Motion Behavior | Technical Implementation | Performance Cost |
|---|---|---|---|
| **Initial Page Load** | **Zero blocking splash loader.** Hero text & image are immediately visible (`opacity: 1`) on SSR paint. Subtle `12px` upward settle optional on secondary chips only. | Native HTML/CSS paint (no JS wait). | **0 ms LCP penalty** |
| **Hero Interaction** | Subtle cursor-responsive surface highlight on desktop cards using CSS/rAF ref updates (no React state re-renders!). | Single `requestAnimationFrame`-throttled `--mx`/`--my` CSS custom property on `(hover: hover) and (pointer: fine)`. | Near-zero CPU; 0 React commits |
| **Scroll Reveals** | **Never hide whole sections at `opacity: 0`** when off-screen if jump-scrolling could leave blanks. Use gentle CSS or once-triggered `translateY(12px)` with guaranteed fallback visibility (`opacity: 1` if JS slow or reduced-motion). | `IntersectionObserver` with generous `rootMargin` + fallback timer, animating `transform`/`opacity` only. | Negligible; `CLS = 0.00` |
| **Project Cards** | `200ms` border highlight, subtle `scale(1.015)` on cover image (`overflow: hidden`), directional arrow nudge (`translateX(3px)`). | Pure CSS transitions on GPU-composited `transform`. | `0 KB` JS |
| **Navigation & Theme** | Crisp `150ms` active underline transition; `MobileDrawer` slide/fade (`250ms` `cubic-bezier(0.16, 1, 0.3, 1)`). Theme switch applies cleanly via CSS variables (avoid animating `all` across 500ms on `body`!). | `LazyMotion` `m.div` for drawer + `CommandPalette` modal. | Low |
| **3D / Spatial Element** | Replace `Background3D` O(N²) particle canvas with a **static subtle architectural dot/hairline SVG pattern** (and optional desktop-only CSS radial spotlight). If a true 3D showcase widget is added later, lazy-load via `next/dynamic({ ssr: false })` only when scrolled into view on desktop (`>= 1024px`) and dispose WebGL resources cleanly on unmount. | CSS/SVG pattern by default (`0` GPU loop). | **Eliminates 12,720 loop checks/frame** |

---

## 3. Mandatory Performance & Accessibility Safeguards

1. **Compositor-Only Properties:** Animate strictly `transform` and `opacity` (and lightweight `border-color`/`color`). Never animate `width`, `height`, `top`, `left`, `margin`, or `padding` (e.g., avoid `Navigation.module.css` animating `padding` on scroll—use `transform` or fixed height!).
2. **Reduced-Motion Compliance:**
   - CSS `@media (prefers-reduced-motion: reduce)` reduces durations to near-instant and disables parallax/hover scales.
   - Wrap Framer Motion root in `<MotionConfig reducedMotion="user">`.
3. **Mobile Fallbacks:** Disable pointer-tracking spotlights and heavy hover transforms on `@media (hover: none)` / `(pointer: coarse)`.
4. **Cleanup & Memory Safety:** Any observer, `rAF` ID, or `matchMedia` listener must be cleaned up in `useEffect` return functions and paused when `document.hidden` is true.
5. **No Custom Cursor Hijacking:** Remove `CustomCursor.tsx` (`cursor: none !important` impairs accessibility and feels dated). Use crisp native pointer states.
