import { useCallback, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * A button (or link) that leans a few pixels toward the cursor while
 * hovered, then springs back. Renders as <a> when given `href`.
 *
 * The pull is capped at `strength` px so it never breaks the layout.
 */
export default function MagneticButton({
  children,
  href,
  onClick,
  variant = 'primary',
  strength = 7,
  className = '',
  type = 'button',
  ...rest
}) {
  const ref = useRef(null);
  const raf = useRef(0);
  const reduced = useReducedMotion();

  const onPointerMove = useCallback(
    (e) => {
      if (reduced) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        el.style.setProperty('--pull-x', `${dx * strength}px`);
        el.style.setProperty('--pull-y', `${dy * strength}px`);
        // Feeds the hover glare so it tracks the pointer across the button.
        el.style.setProperty('--gx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      });
    },
    [reduced, strength]
  );

  const reset = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--pull-x', '0px');
    el.style.setProperty('--pull-y', '0px');
  }, []);

  const Tag = href ? 'a' : 'button';
  const linkProps = href
    ? { href, ...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer noopener' } : {}) }
    : { type };

  return (
    <Tag
      ref={ref}
      className={`magnetic magnetic--${variant} ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onClick={onClick}
      {...linkProps}
      {...rest}
    >
      <span className="magnetic__label">{children}</span>
    </Tag>
  );
}
