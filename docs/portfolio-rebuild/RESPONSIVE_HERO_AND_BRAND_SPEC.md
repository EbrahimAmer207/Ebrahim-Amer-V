# Responsive Hero Fix & Brand Mark / Favicon Specification

> **Preserved Audit Findings (Phase 0 -> Phase 0.3):** Actionable frontend specifications derived from live Chrome CDP multi-viewport telemetry and physical asset metrics (`public/Img/profile.webp`: `960x1280`, `76,746` bytes, `0.750` ratio).

---

## 1. Custom Brand Mark (`<BrandMark />`) & Favicon System

### 1.1 Architectural `EA` Monogram Design Spec
Replaces all `Sparkles` icons across desktop/mobile navigation (`Navigation.tsx:112`, `MobileNavigation.tsx:186`) and Admin sidebar (`dashboard/layout.tsx:72`).

- **Dimensions & Grid:** Square integer SVG `viewBox="0 0 32 32"`, rendered cleanly at `24 x 24 px` inside the `min-height: 44px` `.logo` control (`Navigation.module.css:49-68`), aligned with `gap: 0.5rem` beside `"EBRAHIM AMER"` (`0.85rem`, `font-weight: 700`, `letter-spacing: 0.05em`).
- **Geometry:**
  - **Viewfinder Corner Brackets:** Top-left (`M2 9V2H9`) and bottom-right (`M30 23V30H23`) architectural corner ticks (`stroke-width="2"`, `stroke-linecap="square"`) styled in `var(--accent)`, directly echoing the corner brackets on the Hero portrait card.
  - **Monogram `EA`:** Geometric **`E`** (left half, crisp vertical stem + 3 horizontal bars) + **`A`** (right half, pitched chevron vertex + horizontal crossbar) strokes (`stroke-width="2.25"`, `stroke-linecap="square"`, `stroke-linejoin="miter"`) styled in `currentColor` (`var(--text-primary)`).
- **Accessibility & Contrast:** Decorative SVG (`aria-hidden="true"`, `focusable="false"`) inside semantic `<button>` / `<Link>` with explicit accessible label; passes `>= 3:1` graphical contrast and `>= 4.5:1` adjacent text contrast in both Dark and Light themes.

### 1.2 Theme-Adaptive Favicon & App Icon Matrix (Next.js App Router)
Replaces standalone legacy `src/app/favicon.ico` (`25,931` bytes) cleanly using Next.js metadata icon conventions under `src/app/` and `public/`:

| Asset File | Size / Format | Purpose |
|---|---|---|
| `src/app/icon.svg` | `32x32` SVG | Modern browser vector icon embedding `@media (prefers-color-scheme: dark)` CSS variables inside `<svg>` for automatic Light/Dark adaptation |
| `src/app/favicon.ico` | Multi-size `.ico` (`16`, `32`, `48`) | Legacy crawler & browser compatibility (regenerated from new monogram) |
| `src/app/apple-icon.png` | `180x180` PNG | iOS home screen touch icon (opaque background + `20%` safe padding) |
| `public/icon-192.png` & `public/icon-512.png` | `192x192`, `512x512` PNG | Web manifest / PWA icons |
| `src/app/manifest.ts` | Next Metadata Route | Emits `/manifest.webmanifest` cleanly with theme colors matching Light/Dark defaults |

---

## 2. Measured Hero Portrait Defects (`Hero.module.css` & `Hero.tsx`)

Live Chrome measurements recorded on `http://127.0.0.1:3098/`:

| Viewport | Observed Grid (`gridCols`) | `.left` (`w x h`) | `.photoFrame` (`w x h`, CSS ratio) | Native Img (`w x h`) | Measured Defect |
|---|---|---|---|---|---|
| `1440x900` | `648px 360px` | `648 x 553` | `334 x 446` (`3 / 4`, `0.749`) | `380 x 506` (`0.751`) | Healthy baseline (`~0.2%` crop, fits above fold `y=182..685`) |
| `1024x768` | `606.4px 300px` | `606 x 500` | `274 x 366` (`3 / 4`, `0.749`) | `380 x 506` (`0.751`) | Acceptable (`32px` tight gap, fits above fold `y=161..585`) |
| **`820x1180`** | `416.8px 300px` | `417 x 682` | `274 x 366` (`3 / 4`, `0.749`) | `380 x 506` (`0.751`) | **Flaw 1 (Column Squeeze):** 2-col layout held down to `769px` compresses `.left` to `417px`, forcing CTA buttons onto 2 rows (`h=103`, `"Download CV"` orphaned) & breaking proof metrics (`"2026"` orphaned on row 2, `h=188`). |
| **`390x844`** | `350.4px` (1 col) | `350 x 621` | **`314 x 236` (`4 / 3`, `1.331`)** | `320 x 426` (`0.751`) | **Flaws 2 & 3 (Severe Crop + Below Fold):** Mobile CSS sets `aspect-ratio: 4 / 3` landscape on a `3:4` portrait (`43.7%` vertical crop!), left-aligns `340px` card in `350px` track, and pushes card to `y=741..1034` so face sits below `844px` fold. |
| **`360x800`** | `320px` (1 col) | `320 x 619` | **`294 x 221` (`4 / 3`, `1.330`)** | `320 x 426` (`0.751`) | **Flaws 2 & 3:** Same **`43.7%` vertical crop** via `aspect-ratio: 4 / 3`; card sits at `y=739..1017` below fold. |

---

## 3. Target Hero Responsive Fix & Acceptance Criteria

1. **Trigger Single-Column Stack Earlier (`@media (max-width: 960px)`):**
   - Stop squeezing `.left` between `769px` and `960px`. Switch `.inner` to `grid-template-columns: 1fr` cleanly below `960px` so tablet viewports (`820x1180`) render full-width headline, single-row CTAs, and an aligned 3-column proof bar (`h <= 105px`).
   - Keep balanced 2-column grid only for `>= 961px` (`minmax(0, 1fr) 310px` at `961–1100px`, widening to `minmax(0, 1fr) 360px` above `1100px`).
2. **Eliminate Mobile `aspect-ratio: 4 / 3` Inversion Permanently:**
   - Remove `.photoFrame { aspect-ratio: 4 / 3; }` under `@media (max-width: 768px)`.
   - Maintain portrait orientation across all viewports: `3 / 4` (`0.750`) on desktop/tablet and **`4 / 5` (`0.800`) or `3 / 4` (`0.750`)** on mobile (`<= 640px`), capping vertical trim to `<= 6.25%`.
3. **Constrain & Center Mobile Card Proportions:**
   - Set mobile `.photoCard` to `width: 100%; max-width: clamp(230px, 68vw, 280px); margin-inline: auto;` (removing `10px` left-aligned gutter asymmetry at `390px`) and refine `object-position` to `center 20%` (`50% 20%`) so head, shoulders, and folded-hands posture remain natural without excess ceiling space.
   - Keep explicit responsive `sizes="(max-width: 640px) 280px, (max-width: 1100px) 320px, 380px"` and `priority`, verifying **zero stretching, zero overlap, zero horizontal overflow (`scrollWidth <= innerWidth`), and `0.00` CLS** across all 5 breakpoints in Light & Dark modes.
