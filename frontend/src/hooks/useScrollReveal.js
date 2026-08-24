import { useEffect, useRef, useState } from 'react';

/**
 * Reveals an element the first time it scrolls into view.
 *
 * Returns a ref plus the current state string ("hidden" | "shown") so a
 * component can render `data-reveal={state}` and let CSS handle the
 * transition. One observer per element, disconnected after it fires.
 *
 *   const [ref, state] = useScrollReveal();
 *   <div ref={ref} data-reveal={state} data-reveal-dir="up" />
 */
export function useScrollReveal({ threshold = 0.16, rootMargin = '0px 0px -8% 0px', once = true } = {}) {
  const ref = useRef(null);
  const [state, setState] = useState('hidden');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // No IO support (or reduced motion handled in CSS) -> show immediately.
    if (typeof IntersectionObserver === 'undefined') {
      setState('shown');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setState('shown');
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setState('hidden');
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, state];
}
