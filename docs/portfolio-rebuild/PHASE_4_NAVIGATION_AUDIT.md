# Phase 4 — Navigation & Header Audit (Pre-Edit Baseline)

**Audit Scope:** Focused quality inspection of the fixed navigation bar and mobile drawer before any code modifications (`Navigation.tsx`, `Navigation.module.css`, `MobileNavigation.tsx`, `MobileNavigation.module.css`, and global `:focus-visible` styling in `globals.css`).
**Target Tested:** Local production build (`http://127.0.0.1:3099/`) inspected in visible Chrome across 7 viewports (`1440×900`, `1280×800`, `1024×768`, `820×1180`, `768×1024`, `390×844`, `360×800`), Dark & Light modes, scrolled header state, and mobile drawer open state.

---

## 1. Existing Navigation Architecture Review

- **Desktop Header ([Navigation.tsx](file:///c:/Users/pc/OneDrive/سطح المكتب/New Portfolio/src/components/layout/Navigation.tsx), [Navigation.module.css](file:///c:/Users/pc/OneDrive/سطح المكتب/New Portfolio/src/components/layout/Navigation.module.css)):**
  - Fixed `<nav>` (`min-height: var(--nav-height)`, `68px` rendered) with `::before` backdrop-blur glassmorphism transitioning in on `.scrolled` (`rgba(11, 12, 15, 0.94)` dark, `rgba(250, 249, 247, 0.96)` light).
  - Left: Brand button scrolling smoothly to `home`, rendering `<BrandMark size={22} />` + `EBRAHIM AMER`.
  - Center: Six section buttons (`Home`, `Selected Work`, `Approach`, `Experience`, `Expertise`, `Contact`) visible above `900px`, hidden at `@media (max-width: 900px)`.
  - Right (`.actions`): Command Palette shortcut button (`44×44px`), Theme Toggle (`44×44px`), and Mobile Menu Trigger (`MENU`, `44px` height, shown at `<= 900px`).
  - Dynamic lazy-loaded `DynamicMobileNavigation` (`ssr: false`) mounted only when `isMobileNavOpen` becomes `true`, restoring focus to `mobileTriggerRef` on dismiss unless navigating to a section.
- **Mobile Drawer ([MobileNavigation.tsx](file:///c:/Users/pc/OneDrive/سطح المكتب/New Portfolio/src/components/layout/MobileNavigation.tsx), [MobileNavigation.module.css](file:///c:/Users/pc/OneDrive/سطح المكتب/New Portfolio/src/components/layout/MobileNavigation.module.css)):**
  - Full-viewport modal (`role="dialog"`, `aria-modal="true"`, `aria-label="Mobile Navigation Menu"`).
  - Implements ref-counted `document.body.style.overflow = 'hidden'` scroll lock, `Tab`/`Shift+Tab` focus trap, `Escape` key dismiss, initial focus placement on Close button, numbered section list (`01`–`06`) with `aria-current="location"`, availability badge, CTA/Copy Email with timer cleanup, and external GitHub/LinkedIn/Mail links.

---

## 2. Live Chrome Measurements & Defect Findings

| Viewport | Overflow (`doc`) | Header Right Gap | Nav Height | Trigger / Drawer Notes |
| --- | --- | --- | --- | --- |
| `1440×900` (Dark/Light/Scrolled) | `false` (`0px`) | `+182.8px` | `68px` | Balanced spacing, single-line menu, scrolled backdrop renders cleanly (`before-1440.png`, `before-1440-light.png`, `before-1440-scrolled.png`). |
| `1280×800` | `false` (`0px`) | `+102.8px` | `68px` | Balanced spacing (`before-1280.png`). |
| `1024×768` | `false` (`0px`) | `+45.6px` | `68px` | `logoMenuGap: 82.2px`, `menuActGap: 82.1px`, zero wrapping (`before-1024.png`). |
| `820×1180` | `false` (`0px`) | `+38.4px` | `68px` | Mobile trigger active (`87.8×44px`), comfortable spacing (`before-820.png`). |
| `768×1024` | `false` (`0px`) | `+36.3px` | `68px` | Mobile trigger active (`87.8×44px`), clean margins (`before-768.png`). |
| `390×844` | `false` (`0px`) | **`-0.1px` (Critical/High)** | `68px` | `.actions` (`210.3px`) + `.logo` (`143.7px`) + `padding-inline: 20px` + `gap: 16px` = `410px > 390px`; `MENU` trigger touches right viewport edge (`trigger.r = 390.1px`). Inside open drawer: `overflow: 39px` (`scrollW: 429` vs `390`). |
| `360×800` | `false` (`0px`) | **`-30.1px` (Critical)** | `68px` | `MENU` button clipped `30.1px` past right edge (`trigger.r = 390.1px`, bars cut off in `before-360.png`). Open drawer (`before-360-drawer.png`): **`EBRAHIM AMER` wraps to 2 lines**, collides with `.headerActions` (`logo.r = 142.8px`, `ha.x = 142.8px`, `0px` gap), and drawer reports **`overflow: 36px`** (`scrollW: 396` vs `360`). |

### Prioritized Findings

1. **[Critical] Fixed Header Right-Edge Clipping on Small Mobile (`360×800` & `390×844`):**
   - Because `<nav>` is `position: fixed; width: 100%`, overflow inside `.container` does not trigger `documentElement.scrollWidth` checks, masking `30.1px` visual clipping at `360px` (`before-360.png`) and `0px` right breathing room (`-0.1px`) at `390px` (`before-390.png`).
   - Root cause: Unscaled mobile `.actions` (`gap: 1rem`, `210.3px` wide) plus unscaled `--container-px` (`20px` each side) and `.container` `gap: 1rem` (`16px`) require `410px` minimum horizontal space.
2. **[High] Mobile Drawer Logo Wrapping & Horizontal Overflow (`360×800` & `390×844`):**
   - `MobileNavigation.module.css` omits `white-space: nowrap` on `.logoText` and `gap` on `.drawerHeader`, causing `EBRAHIM AMER` to break onto two lines and touch `.headerActions` at `360px` (`before-360-drawer.png`).
   - `.ambientGlow` (`right: -10%`, `300px` wide) protrudes horizontally past the viewport inside `.drawerOverlay` (`width: 100vw`), producing `scrollWidth - clientWidth` of `36px` (`360px`) and `39px` (`390px`).
   - Dark `.drawerOverlay` background (`rgba(11, 12, 15, 0.96)`) also allows faint underlying hero display text to remain legible behind the open menu links (`before-360-drawer.png`, `before-390-drawer.png`).
3. **[Moderate] Accessibility, Landmarks & Logical CSS Consistency:**
   - Primary `<nav>` in `Navigation.tsx` lacks `aria-label="Primary navigation"`.
   - Desktop nav buttons lack `aria-current={activeSection === item.id ? 'location' : undefined}` (already present in `MobileNavigation.tsx`).
   - Decorative icons (`<Command>`, `<Sun>`, `<Moon>`) inside labeled header buttons, active underline indicator `<span>`, trigger bars container, and drawer ambient `<div>` layers lack `aria-hidden="true"`.
   - Logical CSS: `Navigation.module.css` uses `left: 0; right: 0;` on `.indicator` instead of `inset-inline: 0;`; `MobileNavigation.module.css` uses `margin-left: auto;` on `.activeIndicator` instead of `margin-inline-start: auto;`; `Navigation.module.css` transitions lack an explicit `@media (prefers-reduced-motion: reduce)` guard.

---

## 3. Baseline Artifacts Captured

All baseline captures saved under `scratch/phase4/`:
- `before-1440.png`, `before-1440-light.png`, `before-1440-scrolled.png`
- `before-1280.png`, `before-1024.png`, `before-820.png`, `before-768.png`
- `before-390.png`, `before-390-drawer.png`
- `before-360.png`, `before-360-drawer.png`

---

## 4. Scoped Remediation Plan (Navigation Files Only)

1. **`src/components/layout/Navigation.module.css`:**
   - Replace `left: 0; right: 0;` with `inset-inline: 0;` on `.indicator`.
   - Add `@media (max-width: 480px)` responsive header spacing (`container` `padding-inline: 1rem; gap: 0.5rem`, `.actions` `gap: 0.375rem`, `.mobileTriggerBtn` compact padding `0.4rem 0.65rem; gap: 0.35rem`, `.cmdBtn` `padding: 0.35rem 0.45rem`) while keeping **all buttons strictly `>= 44×44px`**.
   - Add `@media (max-width: 375px)` brand compaction (`.logo` `gap: 0.4rem`, `.logoText` `font-size: 0.78rem; letter-spacing: 0.03em`) so `360×800` keeps full right padding cleanly (`>= 12–16px`).
   - Add `@media (prefers-reduced-motion: reduce)` rule disabling header/bar transitions cleanly.
2. **`src/components/layout/Navigation.tsx`:**
   - Add `aria-label="Primary navigation"` on `<nav>`.
   - Add `aria-current={activeSection === item.id ? 'location' : undefined}` on desktop nav buttons.
   - Add `aria-hidden="true"` to `<Command>`, `<Sun>`, `<Moon>`, `.indicator`, and `.triggerIconWrap`.
3. **`src/components/layout/MobileNavigation.module.css`:**
   - Change `.drawerOverlay` `width: 100vw` -> `width: 100%` and raise dark background opacity slightly (`rgba(11, 12, 15, 0.985)`) to match light surface legibility (`0.98`) and prevent ghosted hero text bleed-through.
   - Constrain `.ambientGlow` (`right: 0; transform: translate(20%, -20%)` or clip inside a `position: absolute; inset: 0; overflow: hidden; pointer-events: none` / safe coordinates inside overlay bounds — wait: keeping `.ambientGlow` inset or wrapping/clamping so `drawerOverlay.scrollWidth === clientWidth`, `overflow = 0`).
   - Add `gap: 0.5rem;` on `.drawerHeader` and `white-space: nowrap;` on `.logoText`.
   - Change `margin-left: auto;` to `margin-inline-start: auto;` on `.activeIndicator`.
   - Add `@media (max-width: 480px)` header action spacing (`.headerActions` `gap: 0.375rem`, `.actionBtn` `padding: 0.45rem 0.5rem`, `.closeBtn` `padding: 0.45rem 0.65rem; gap: 0.3rem`) and `@media (max-width: 375px)` `.logoText` (`font-size: 0.78rem; letter-spacing: 0.03em`) so the drawer header never wraps or collides at `360px`.
4. **`src/components/layout/MobileNavigation.tsx`:**
   - Add `aria-hidden="true"` on decorative ambient mesh/grid `<div>`s (`ambientGlow`, `ambientGlowBottom`, `bg-grid`).
