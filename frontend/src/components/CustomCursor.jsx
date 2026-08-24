import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * A two-part custom cursor: a small solid dot that tracks the pointer
 * exactly, and a larger ring that eases behind it. The ring grows and
 * picks up the brand colour over anything interactive.
 *
 * Disabled on touch devices and under reduced motion — there, the native
 * cursor is left alone.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (reduced || !fine) return;

    setEnabled(true);
    document.body.setAttribute('data-custom-cursor', 'on');

    const target = { x: innerWidth / 2, y: innerHeight / 2 };
    const ring = { x: target.x, y: target.y };
    let raf;

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    // Grow the ring over interactive targets.
    const onOver = (e) => {
      if (e.target.closest('a, button, input, textarea, [data-cursor="hover"]')) {
        ringRef.current?.setAttribute('data-hover', 'true');
      }
    };
    const onOut = (e) => {
      if (e.target.closest('a, button, input, textarea, [data-cursor="hover"]')) {
        ringRef.current?.removeAttribute('data-hover');
      }
    };
    const onDown = () => ringRef.current?.setAttribute('data-down', 'true');
    const onUp = () => ringRef.current?.removeAttribute('data-down');
    const onLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };
    const onEnter = () => {
      if (dotRef.current) dotRef.current.style.opacity = '1';
      if (ringRef.current) ringRef.current.style.opacity = '1';
    };

    // Ring eases toward the dot each frame for a trailing feel.
    const loop = () => {
      ring.x += (target.x - ring.x) * 0.18;
      ring.y += (target.y - ring.y) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver);
    window.addEventListener('pointerout', onOut);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      cancelAnimationFrame(raf);
      document.body.removeAttribute('data-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [reduced]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
