import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * 3D-projected ambient constellation & motion-graphics particle field.
 * Particles drift across x/y/z depth, link in translucent chromatic gradients,
 * and gently repel from the pointer. Pauses cleanly when `paused` or reduced motion is active.
 */
export default function ParticleField({ paused = false }) {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let raf = 0;
    const pointer = { x: -9999, y: -9999 };

    const brand = () => {
      const styles = getComputedStyle(document.documentElement);
      const mint = styles.getPropertyValue('--mint-rgb').trim() || '53, 240, 160';
      const cyan = styles.getPropertyValue('--cyan-rgb').trim() || '56, 214, 255';
      const violet = styles.getPropertyValue('--violet-rgb').trim() || '139, 124, 255';
      return [mint, cyan, violet];
    };
    let palette = brand();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(Math.round((width * height) / 14500), 88);
      particles = Array.from({ length: count }, (_, idx) => {
        const z = 0.45 + Math.random() * 0.95; // perspective depth scalar
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          z,
          vx: (Math.random() - 0.5) * 0.26 * z,
          vy: (Math.random() - 0.5) * 0.26 * z,
          vz: (Math.random() - 0.5) * 0.0025,
          r: (Math.random() * 1.6 + 0.8) * z,
          hueIndex: idx % 3,
        };
      });
    }

    function drawFrame(animate) {
      ctx.clearRect(0, 0, width, height);
      const linkDist = 142;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (animate) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 140 * 140) {
            const d = Math.sqrt(dist2) || 1;
            const force = ((140 - d) / 140) * p.z;
            p.vx += (dx / d) * force * 0.34;
            p.vy += (dy / d) * force * 0.34;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;

          if (p.z < 0.4 || p.z > 1.45) p.vz *= -1;
          p.vx *= 0.988;
          p.vy *= 0.988;

          if (p.x < -24) p.x = width + 24;
          if (p.x > width + 24) p.x = -24;
          if (p.y < -24) p.y = height + 24;
          if (p.y > height + 24) p.y = -24;
        }

        const rgb = palette[p.hueIndex] || palette[0];
        const alpha = Math.min(0.85, 0.3 + p.z * 0.38);

        // Soft translucent outer halo for 3D bokeh depth
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.14})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const lx = p.x - q.x;
          const ly = p.y - q.y;
          const ld = Math.hypot(lx, ly);
          if (ld < linkDist) {
            const depthWeight = (p.z + q.z) * 0.5;
            const lineAlpha = 0.15 * (1 - ld / linkDist) * depthWeight;
            const grad = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
            grad.addColorStop(0, `rgba(${palette[p.hueIndex]}, ${lineAlpha})`);
            grad.addColorStop(1, `rgba(${palette[q.hueIndex]}, ${lineAlpha})`);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = Math.max(0.6, depthWeight * 0.85);
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      drawFrame(true);
      raf = requestAnimationFrame(loop);
    }

    const onPointer = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const themeObserver = new MutationObserver(() => {
      palette = brand();
      if (reduced || paused) drawFrame(false);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    resize();
    if (reduced || paused) {
      drawFrame(false);
    } else {
      loop();
    }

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
  }, [reduced, paused]);

  if (reduced) return null;
  return <canvas ref={canvasRef} className="particle-field" aria-hidden="true" />;
}
