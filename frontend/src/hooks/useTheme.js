import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const STORAGE_KEY = 'ss-portfolio-theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* localStorage can throw in private mode — fall through to OS pref */
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/**
 * Theme state mirrored onto <html data-theme> so the token file can swap
 * every colour. Uses View Transitions on toggle when supported and motion is allowed.
 */
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [userChose, setUserChose] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (userChose) return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e) => setTheme(e.matches ? 'light' : 'dark');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [userChose]);

  const applyToggle = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore write failures */
      }
      return next;
    });
    setUserChose(true);
  };

  const toggle = () => {
    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => {
        flushSync(applyToggle);
      });
    } else {
      applyToggle();
    }
  };

  return { theme, toggle };
}
