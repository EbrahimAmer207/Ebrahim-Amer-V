export const SECTION_SCROLL_KEY = 'portfolio_scroll_target';

const KNOWN_SECTION_IDS = new Set([
  'home',
  'projects',
  'project-archive',
  'approach',
  'experience',
  'skills',
  'contact',
  'main-content',
]);

/**
 * Resolves section targets such as "projects", "#projects", or "/#projects"
 * into a clean bare section ID without any "#" fragment.
 */
export function resolveSectionTarget(
  raw?: string | null,
  fallbackId = 'projects'
): { isSection: true; id: string } | { isSection: false; href: string } {
  const clean = (raw || '').trim();
  if (!clean) {
    return { isSection: true, id: fallbackId };
  }

  if (clean.startsWith('#') || clean.startsWith('/#')) {
    const id = clean.replace(/^\/?#/, '').trim();
    return { isSection: true, id: id || fallbackId };
  }

  if (KNOWN_SECTION_IDS.has(clean)) {
    return { isSection: true, id: clean };
  }

  if (clean.startsWith('/') || clean.startsWith('http://') || clean.startsWith('https://')) {
    return { isSection: false, href: clean };
  }

  return { isSection: true, id: clean };
}

export function stripUrlHash(): void {
  if (typeof window === 'undefined' || !window.location.hash) return;
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, '', cleanUrl || '/');
}

export function scrollToSectionCleanly(id: string, focusTarget = false): void {
  if (typeof window === 'undefined') return;
  stripUrlHash();

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

  if (id === 'home') {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;

  const navOffset = id === 'main-content' ? 0 : 76;
  const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navOffset);
  window.scrollTo({ top: targetTop, behavior });
  if (focusTarget) {
    el.focus({ preventScroll: true });
  }
}

export function queueSectionScroll(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SECTION_SCROLL_KEY, id);
  } catch {
    // Ignore storage unavailability
  }
}
