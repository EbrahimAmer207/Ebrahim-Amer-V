'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from 'react';

type Theme = 'dark' | 'light';

interface CloseMobileNavOptions {
  restoreFocus?: boolean;
}

interface AppContextType {
  theme: Theme;
  toggleTheme: () => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  isMobileNavOpen: boolean;
  openMobileNav: () => void;
  closeMobileNav: (options?: CloseMobileNavOptions) => void;
  requestCommandPaletteFromMobileNav: () => void;
  acknowledgeCommandPaletteLock: () => void;
  registerMobileTrigger: (el: HTMLButtonElement | null) => void;
  consumeMobileRestoreFocusFlag: () => boolean;
  getMobileTriggerElement: () => HTMLButtonElement | null;
  handoffReturnFocusRef: React.MutableRefObject<HTMLElement | null>;
}

function isUsableOutsideDialog(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if (el.closest('[role="dialog"]')) return false;
  if ((el as HTMLButtonElement).disabled) return false;
  if (el.getClientRects().length === 0) return false;
  return window.getComputedStyle(el).visibility !== 'hidden';
}

export function resolveSafeFocusTarget(primary?: HTMLElement | null): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  if (isUsableOutsideDialog(primary ?? null)) {
    return primary!;
  }

  const selectors = [
    'button[aria-label="Open menu"]',
    'button[aria-label="Open Command Palette"]',
    'nav button[aria-label*="Scroll to top"]',
    'nav button:not([disabled]), nav a[href]',
    'main a[href], main button:not([disabled])',
  ];

  for (const selector of selectors) {
    const candidates = document.querySelectorAll<HTMLElement>(selector);
    for (const candidate of candidates) {
      if (isUsableOutsideDialog(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [isCommandPaletteOpen, setIsCommandPaletteOpenState] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpenState] = useState(false);

  const isCommandPaletteOpenRef = useRef(false);
  const isMobileNavOpenRef = useRef(false);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const handoffReturnFocusRef = useRef<HTMLElement | null>(null);
  const shouldRestoreMobileFocusRef = useRef(false);

  useLayoutEffect(() => {
    isCommandPaletteOpenRef.current = isCommandPaletteOpen;
  }, [isCommandPaletteOpen]);

  useLayoutEffect(() => {
    isMobileNavOpenRef.current = isMobileNavOpen;
  }, [isMobileNavOpen]);

  const setIsCommandPaletteOpen = useCallback((open: boolean) => {
    isCommandPaletteOpenRef.current = open;
    if (!open) {
      handoffReturnFocusRef.current = null;
    }
    setIsCommandPaletteOpenState(open);
  }, []);

  const registerMobileTrigger = useCallback((el: HTMLButtonElement | null) => {
    mobileTriggerRef.current = el;
  }, []);

  const getMobileTriggerElement = useCallback(() => mobileTriggerRef.current, []);

  const consumeMobileRestoreFocusFlag = useCallback(() => {
    const shouldRestore = shouldRestoreMobileFocusRef.current;
    shouldRestoreMobileFocusRef.current = false;
    return shouldRestore;
  }, []);

  const openMobileNav = useCallback(() => {
    if (isCommandPaletteOpenRef.current) return;
    shouldRestoreMobileFocusRef.current = false;
    handoffReturnFocusRef.current = null;
    isMobileNavOpenRef.current = true;
    setIsMobileNavOpenState(true);
  }, []);

  const closeMobileNav = useCallback((options?: CloseMobileNavOptions) => {
    shouldRestoreMobileFocusRef.current = Boolean(options?.restoreFocus);
    // If the user dismisses the drawer while a cold Command Palette import is pending, cancel the handoff.
    if (isCommandPaletteOpenRef.current && isMobileNavOpenRef.current) {
      isCommandPaletteOpenRef.current = false;
      handoffReturnFocusRef.current = null;
      setIsCommandPaletteOpenState(false);
    }
    isMobileNavOpenRef.current = false;
    setIsMobileNavOpenState(false);
  }, []);

  const requestCommandPaletteFromMobileNav = useCallback(() => {
    const persistentTrigger = isUsableOutsideDialog(mobileTriggerRef.current)
      ? mobileTriggerRef.current
      : resolveSafeFocusTarget(mobileTriggerRef.current);
    handoffReturnFocusRef.current = persistentTrigger;
    shouldRestoreMobileFocusRef.current = false;
    isCommandPaletteOpenRef.current = true;
    setIsCommandPaletteOpenState(true);
  }, []);

  const acknowledgeCommandPaletteLock = useCallback(() => {
    if (isMobileNavOpenRef.current) {
      shouldRestoreMobileFocusRef.current = false;
      isMobileNavOpenRef.current = false;
      setIsMobileNavOpenState(false);
    }
  }, []);

  // Sync initial React state from pre-hydration script attribute and track OS preference when unset
  useEffect(() => {
    const resolveTheme = (): Theme => {
      const domTheme = document.documentElement.getAttribute('data-theme');
      if (domTheme === 'light' || domTheme === 'dark') {
        return domTheme;
      }
      const savedTheme = localStorage.getItem('ebrahim-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
      return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    };

    const initialTheme = resolveTheme();
    document.documentElement.setAttribute('data-theme', initialTheme);
    document.documentElement.style.colorScheme = initialTheme;
    queueMicrotask(() => setTheme(initialTheme));

    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: light)');
    if (!mediaQuery) return;

    const handleSystemChange = (e: MediaQueryListEvent) => {
      const explicitPreference = localStorage.getItem('ebrahim-theme');
      if (explicitPreference === 'light' || explicitPreference === 'dark') return;
      const nextTheme: Theme = e.matches ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      document.documentElement.style.colorScheme = nextTheme;
      setTheme(nextTheme);
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const nextTheme: Theme = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('ebrahim-theme', nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      document.documentElement.style.colorScheme = nextTheme;
      return nextTheme;
    });
  }, []);

  const toggleCommandPalette = useCallback(() => {
    setIsCommandPaletteOpenState((prev) => {
      const next = !prev;
      isCommandPaletteOpenRef.current = next;
      if (!next) {
        handoffReturnFocusRef.current = null;
      }
      return next;
    });
  }, []);

  // Single global Ctrl+K / Cmd+K owner and Command Palette Escape handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isMobileNavOpenRef.current && !isCommandPaletteOpenRef.current) {
          requestCommandPaletteFromMobileNav();
        } else if (isMobileNavOpenRef.current && isCommandPaletteOpenRef.current) {
          // Cold dynamic import was still pending; abort handoff cleanly while keeping drawer open
          isCommandPaletteOpenRef.current = false;
          handoffReturnFocusRef.current = null;
          setIsCommandPaletteOpenState(false);
        } else {
          toggleCommandPalette();
        }
        return;
      }
      if (e.key === 'Escape' && isCommandPaletteOpenRef.current) {
        e.preventDefault();
        setIsCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [requestCommandPaletteFromMobileNav, setIsCommandPaletteOpen, toggleCommandPalette]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        toggleCommandPalette,
        isMobileNavOpen,
        openMobileNav,
        closeMobileNav,
        requestCommandPaletteFromMobileNav,
        acknowledgeCommandPaletteLock,
        registerMobileTrigger,
        consumeMobileRestoreFocusFlag,
        getMobileTriggerElement,
        handoffReturnFocusRef,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
