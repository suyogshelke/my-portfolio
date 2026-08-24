import { useCallback, useRef } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Pointer-driven 3D tilt for a card.
 *
 * Spreads onto the element and also writes CSS custom properties
 * (--mx/--my as 0..100%) so a glare layer can track the cursor:
 *
 *   const tilt = useTilt({ max: 9 });
 *   <article className="tilt" {...tilt.bind}>...</article>
 *
 * rAF-throttled, and completely inert under reduced motion.
 */
export function useTilt({ max = 10, scale = 1.015, glareVar = true } = {}) {
  const ref = useRef(null);
  const frame = useRef(0);
  const reduced = useReducedMotion();

  const apply = useCallback(
    (rx, ry, mx, my, sc) => {
      const el = ref.current;
      if (!el) return;
      el.style.setProperty('--rx', `${rx}deg`);
      el.style.setProperty('--ry', `${ry}deg`);
      el.style.setProperty('--tilt-scale', String(sc));
      if (glareVar) {
        el.style.setProperty('--mx', `${mx}%`);
        el.style.setProperty('--my', `${my}%`);
      }
    },
    [glareVar]
  );

  const onPointerMove = useCallback(
    (event) => {
      if (reduced) return;
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width; // 0..1
      const py = (event.clientY - rect.top) / rect.height;

      const ry = (px - 0.5) * 2 * max; // rotateY: left/right
      const rx = (0.5 - py) * 2 * max; // rotateX: up/down

      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => apply(rx, ry, px * 100, py * 100, scale));
    },
    [apply, max, scale, reduced]
  );

  const reset = useCallback(() => {
    cancelAnimationFrame(frame.current);
    apply(0, 0, 50, 50, 1);
  }, [apply]);

  return {
    ref,
    bind: {
      ref,
      onPointerMove,
      onPointerLeave: reset,
      onPointerCancel: reset,
    },
  };
}
