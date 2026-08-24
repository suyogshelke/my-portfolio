import { useScrollReveal } from '../hooks/useScrollReveal';

/**
 * Wraps children in a scroll-revealed element.
 *
 *   <Reveal dir="left" delay={120}>…</Reveal>
 *
 * `as` lets it render any tag so it never breaks semantics (use as="li"
 * inside a list, for example).
 */
export default function Reveal({
  children,
  dir = 'up',
  delay = 0,
  as: Tag = 'div',
  className = '',
  threshold,
  ...rest
}) {
  const [ref, state] = useScrollReveal(threshold ? { threshold } : undefined);

  return (
    <Tag
      ref={ref}
      data-reveal={state}
      data-reveal-dir={dir}
      style={{ '--reveal-delay': `${delay}ms` }}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  );
}
