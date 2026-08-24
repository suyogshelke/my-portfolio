import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Ambient constellation background on a full-viewport canvas.
 *
 * Particles drift slowly and link to nearby neighbours with faint lines;
 * the pointer gently repels the ones near it. Density scales with screen
 * area (capped) and the canvas is DPR-aware so it stays crisp. Skipped
 * entirely under reduced motion.
 */
export default function ParticleField() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    let width, height, dpr;
    let particles = [];
    let raf;
    const pointer = { x: -9999, y: -9999 };

    const brand = () => {
      const styles = getComputedStyle(document.documentElement);
      const rgb = styles.getPropertyValue('--mint-rgb').trim() || '53, 240, 160';
      const link = styles.getPropertyValue('--cyan-rgb').trim() || '56, 214, 255';
      return { rgb, link };
    };
    let colours = brand();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // ~1 particle per 14k px², capped so laptops don't melt.
      const count = Math.min(Math.round((width * height) / 14000), 90);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.6,
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      const linkDist = 130;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Pointer repulsion.
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < 120 * 120) {
          const d = Math.sqrt(dist2) || 1;
          const force = (120 - d) / 120;
          p.vx += (dx / d) * force * 0.35;
          p.vy += (dy / d) * force * 0.35;
        }

        p.x += p.vx;
        p.y += p.vy;
        // Friction so repulsion doesn't accumulate into pinball.
        p.vx *= 0.99;
        p.vy *= 0.99;

        // Wrap around edges.
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colours.rgb}, 0.7)`;
        ctx.fill();

        // Links to neighbours (start at j=i+1 to avoid drawing twice).
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const lx = p.x - q.x;
          const ly = p.y - q.y;
          const ld = Math.hypot(lx, ly);
          if (ld < linkDist) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${colours.link}, ${0.12 * (1 - ld / linkDist)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(step);
    }

    const onPointer = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    // Re-read brand colours after a theme switch.
    const themeObserver = new MutationObserver(() => {
      colours = brand();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    resize();
    step();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  if (reduced) return null;
  return <canvas ref={canvasRef} className="particle-field" aria-hidden="true" />;
}
