---
name: design-intelligence
description: >-
  Apply senior product design and UI engineering standards when designing,
  auditing, or building interfaces, design systems, Light/Dark themes,
  responsive layouts, and balanced motion. Use for any visual, UX, CSS token,
  or component architecture task.
---

# Design Intelligence & UI Engineering

Product-grade visual, typographic, and interaction standards for developer portfolios and web interfaces.

## Design Checklist

1. **Visual Identity & Restraint:**
   - Aim for editorial clarity and high craft—avoid neon glow clutter, unmotivated glassmorphism, decorative particle canvases, fake OS window chrome, and generic SaaS templates.
   - Every visual element must reinforce hierarchy, scannability, or technical credibility.
2. **Tokens & Theming (Light + Dark Mode):**
   - Define semantic CSS custom properties for surfaces, borders, text tiers, accents, spacing (`4px`/`8px` rhythm), typography scale, radii, elevation, and z-index layers.
   - Design Light Mode and Dark Mode as equal first-class palettes with verified WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` UI controls).
3. **Typography & Layout:**
   - Establish a clear type scale (`clamp()` fluid display down to readable `16px+` body prose at `60–70ch` max line width) and pair sans-serif display/body with disciplined monospace metadata.
   - Verify desktop (`1440px`), tablet (`768px`), and mobile (`390px`) layouts for zero horizontal overflow, clean above-the-fold CTAs, and ergonomic touch targets (`>= 24x24px`, `44x44px` preferred on mobile).
4. **States, Motion & Accessibility:**
   - Design explicit loading, empty, and inline error states.
   - Restrict animations to GPU-composited properties (`transform`, `opacity`), keep transitions purposeful (`150–300ms` micro-interactions), support `prefers-reduced-motion`, and preserve visible `:focus-visible` rings.
