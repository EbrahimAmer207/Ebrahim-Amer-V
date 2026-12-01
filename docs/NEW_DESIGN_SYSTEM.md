# New Design System Specification

**Goal:** Replace the ad-hoc CSS variables and `!important` overrides in `src/app/globals.css` with a scalable, token-driven, accessible Light & Dark Design System shared across the public portfolio and CMS UI.

---

## 1. CSS Architecture & Theme Strategy

- **Styling Engine:** Pure CSS Custom Properties (`src/styles/tokens.css`) + CSS Modules (`*.module.css`)—zero Tailwind/CSS-in-JS runtime overhead, zero global `!important` class wildcards (`[class*="section"]` removed).
- **Zero-FOUC Theme Initialization:**
  - Inline minimal blocking script (`<script>`) in `RootLayout` `<head>` reads `localStorage` (`portfolio-theme`) or `window.matchMedia('(prefers-color-scheme: light)')` and sets `document.documentElement.dataset.theme` **before** first paint.
  - `[data-theme="light"]` and `[data-theme="dark"]` selectors live cleanly on `:root` (`html[data-theme="light"]`, `html[data-theme="dark"]`).

---

## 2. Core Design Tokens (`tokens.css`)

### 2.1 Color Tokens
| Token | Light Mode (`#FAF9F7` base) | Dark Mode (`#0B0C0F` base) | Purpose |
|---|---|---|---|
| `--surface-canvas` | `#FAF9F7` | `#0B0C0F` | Page background |
| `--surface-elevated` | `#FFFFFF` | `#12141A` | Cards, header bar, panels |
| `--surface-subtle` | `#F2F1EE` | `#191C24` | Chips, pills, table headers |
| `--surface-hover` | `#ECEAE5` | `#1F232E` | Interactive hover surface |
| `--border-subtle` | `rgba(20, 20, 24, 0.08)` | `rgba(255, 255, 255, 0.08)` | Section dividers, hairlines |
| `--border-default` | `rgba(20, 20, 24, 0.14)` | `rgba(255, 255, 255, 0.14)` | Card & input borders |
| `--border-focus` | `#0369A1` | `#38BDF8` | Focus rings (`:focus-visible`) |
| `--text-primary` | `#141418` | `#F4F4F6` | Headings & primary copy |
| `--text-secondary` | `#4B4B53` | `#A3A7B3` | Body descriptions |
| `--text-muted` | `#63636D` | `#8B909E` | Captions & labels (`>= 4.5:1`) |
| `--accent-primary` | `#0369A1` | `#38BDF8` | Links, active indicators |
| `--accent-contrast` | `#FFFFFF` | `#082F49` | Text on solid accent fills |
| `--status-success` | `#059669` | `#34D399` | Active / live indicator |
| `--status-danger` | `#BE123C` | `#FB7185` | Form / API errors |

### 2.2 Fluid Typography Scale
- `--font-sans`: `var(--font-geist-sans), system-ui, -apple-system, sans-serif`
- `--font-mono`: `var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace`
- `--text-xs`: `0.75rem` (`12px`) | `--leading-xs`: `1.4`
- `--text-sm`: `0.875rem` (`14px`) | `--leading-sm`: `1.5`
- `--text-base`: `1rem` (`16px`) | `--leading-base`: `1.65`
- `--text-lg`: `1.125rem` (`18px`) | `--leading-lg`: `1.55`
- `--text-xl`: `clamp(1.25rem, 1.8vw, 1.5rem)` | `--leading-xl`: `1.3`
- `--text-2xl`: `clamp(1.75rem, 3vw, 2.35rem)` | `--leading-2xl`: `1.15`
- `--text-display`: `clamp(2.35rem, 5vw, 3.85rem)` | `--leading-display`: `1.06`

### 2.3 Spacing, Containers, Radii & Elevation
- **Spacing Scale (4px base):** `--space-1: 0.25rem` (`4px`), `--space-2: 0.5rem`, `--space-3: 0.75rem`, `--space-4: 1rem`, `--space-6: 1.5rem`, `--space-8: 2rem`, `--space-12: 3rem`, `--space-16: 4rem`, `--space-24: 6rem`.
- **Section Vertical Rhythm:** `--section-py: clamp(4rem, 7vw, 6.5rem)`.
- **Containers:** `--container-max: 1160px`, `--container-px: clamp(1.25rem, 4vw, 2.5rem)`, `--prose-max: 65ch`.
- **Border Radius:** `--radius-sm: 6px`, `--radius-md: 10px`, `--radius-lg: 16px`, `--radius-full: 9999px`.
- **Elevation:**
  - `--shadow-sm`: `0 1px 2px rgba(0, 0, 0, 0.05)` (Light) / `0 1px 2px rgba(0, 0, 0, 0.35)` (Dark)
  - `--shadow-md`: `0 8px 24px -6px rgba(15, 23, 42, 0.08)` (Light) / `0 12px 32px -8px rgba(0, 0, 0, 0.55)` (Dark)
  - `--shadow-modal`: `0 24px 48px -12px rgba(15, 23, 42, 0.18)` (Light) / `0 28px 60px -12px rgba(0, 0, 0, 0.75)` (Dark)

### 2.4 Standardized Breakpoints & Z-Index Layers
- **3 Canonical Breakpoints:**
  - Mobile: `@media (max-width: 640px)`
  - Tablet: `@media (max-width: 768px)` *(navigation switches cleanly to mobile drawer at `<= 768px` with zero overlap)*
  - Desktop Small / Laptop: `@media (max-width: 1024px)`
- **Z-Index Scale (Zero Collisions):**
  - `--z-base: 1`, `--z-sticky: 20`, `--z-header: 40`, `--z-drawer: 60`, `--z-modal: 80` (`CommandPalette` always above `MobileDrawer`!), `--z-toast: 90`.

### 2.5 Animation Tokens
- `--ease-out`: `cubic-bezier(0.16, 1, 0.3, 1)`
- `--duration-fast`: `150ms`
- `--duration-normal`: `250ms`
- `--duration-slow`: `400ms`

---

## 3. Reusable Component Primitives

| Primitive | Variants & Props | Accessibility & Design Rules |
|---|---|---|
| **`Button` / `ButtonLink`** | `variant: 'primary' \| 'secondary' \| 'ghost'`, `size: 'sm' \| 'md' \| 'lg'`, `href?` | Polymorphic or split (`Button` vs `ButtonLink` using Next `<Link>`/`<a>`)—**never nest `<button>` inside `<a>`**. Minimum height `44px` (`md`). |
| **`Badge`** | `variant: 'neutral' \| 'accent' \| 'status'`, `size: 'sm' \| 'md'` | Explicit `display: inline-flex; width: fit-content;` so it never stretches full-width in flex columns. |
| **`Card`** | `interactive?: boolean`, `padding: 'md' \| 'lg'` | Clean `1px` border + `--surface-elevated`. Hover shifts border to `--border-default` and `-2px` translateY without heavy blur. |
| **`Input` / `Textarea`** | `label`, `error?`, `hint?`, `id` | Associated `<label htmlFor>`, `aria-invalid`, `aria-describedby` for inline error text, visible `:focus-visible` ring. |
| **`SectionHeader`** | `eyebrow`, `title`, `description?`, `align?: 'left' \| 'center'` | Enforces consistent section spacing, single `<h2>`, and `60ch` description width. |
| **`Modal` / `CommandPalette`** | `isOpen`, `onClose`, `title` | Portal-rendered at `--z-modal`, `role="dialog"`, `aria-modal="true"`, focus trap, Escape close, focus restoration on close. |
| **`Navigation` & `Footer`** | Semantic `<header><nav>`, `<footer>` | All nav items are semantic `<a href="#...">` or `<button>` (zero clickable `<div>`/`<li>`). Brand text uses `white-space: nowrap` so it never wraps on `390px`. |
| **`Icons`** | `lucide-react` + shared `<SocialIcons />` | Single shared LinkedIn/GitHub SVG module—zero inline SVG duplication across 4 components. |

---

## 4. Accessibility & Focus Rules (Built into `globals.css`)
- Global `:focus-visible { outline: 2px solid var(--border-focus); outline-offset: 2px; border-radius: var(--radius-sm); }` — never apply `outline: none` without `:focus-visible`.
- Every interactive control (including icon buttons and any carousel/tab indicator) maintains a minimum clickable hit box of `24×24px` (`44×44px` on touch controls).
- `@media (prefers-reduced-motion: reduce)` disables all non-essential transitions and entrance animations cleanly.
