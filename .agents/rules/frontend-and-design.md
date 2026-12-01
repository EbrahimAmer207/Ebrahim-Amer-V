---
trigger: glob
globs: **/src/**/*.ts, **/src/**/*.tsx, **/src/**/*.css, **/frontend/**/*.ts, **/frontend/**/*.tsx, **/frontend/**/*.css
---

# Frontend & Design Engineering Standards

Applies to both the current Next.js (`src/`) portfolio and the planned React/Next.js frontend (`frontend/`).

1. **Architecture & TypeScript:**
   - Use feature-based modular organization with clear separation between UI components, API/data access, and business/state logic.
   - Enforce strict TypeScript (`no explicit any`, typed API payloads/responses, explicit props).
   - Keep components focused and small; split oversized sections/forms and extract shared UI primitives instead of duplicating markup.
   - Use stable, unique React `key` props (never array indices for dynamic lists).
   - Handle loading, empty, and inline error states explicitly—never use `window.alert()`.
2. **Performance & Rendering Discipline:**
   - Never gate SSR/initial page content behind artificial splash timers or blocking loaders.
   - Keep Server Components / static ISR free of `cookies()` or `headers()` on public routes unless dynamic per-user rendering is actually required.
   - Never subscribe high-frequency `mousemove`/`scroll` listeners to React `setState`; use CSS, `requestAnimationFrame`-throttled refs, or GPU-composited `transform`/`opacity`.
   - Optimize images (`next/image` or modern WebP/AVIF with explicit dimensions/sizes) and respect `prefers-reduced-motion`.
3. **Design System & Visual Craft:**
   - Use semantic CSS design tokens (surface, text, border, accent, spacing, typography, radius, z-index); avoid magic numbers and global `!important` overrides.
   - Support both Light Mode and Dark Mode intentionally with verified WCAG AA contrast (>= 4.5:1 body, >= 3:1 large text/UI).
   - Reject generic AI-template tropes: excessive neon glows, unmotivated glassmorphism, fake browser window chrome, synthetic telemetry meters, and heavy particle canvases.
4. **Accessibility:**
   - Use semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), single `<h1>` per page, and logical heading order.
   - Never strip `:focus-visible` outlines; ensure keyboard-only operability, focus traps on modals/palettes, and >= 24x24px (ideally 44x44px on mobile) interactive targets.
