import { useEffect, useState } from 'react';

/**
 * Tracks which section id is currently in view so the nav can highlight
 * the matching link. Rebuilds its observer when `ids` changes (e.g. after
 * the portfolio payload loads and sections mount).
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0] || '');

  useEffect(() => {
    if (!ids.length) return;

    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the entry nearest the top band of the viewport.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}
