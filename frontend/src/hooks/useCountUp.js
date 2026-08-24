import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Counts from 0 to `end` once `active` becomes true (usually wired to a
 * scroll-reveal state). Uses an eased rAF loop and respects reduced motion
 * by jumping straight to the final value.
 */
export function useCountUp(end, { duration = 1600, decimals = 0, active = true } = {}) {
  const [value, setValue] = useState(0);
  const started = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;

    if (reduced) {
      setValue(end);
      return;
    }

    let raf;
    const start = performance.now();
    // easeOutExpo — fast then settles, reads as "landing" on the number.
    const ease = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(end * ease(progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
      else setValue(end);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, end, duration, reduced]);

  const display = Number(value).toFixed(decimals);
  return decimals === 0 ? Math.round(value).toLocaleString() : display;
}
