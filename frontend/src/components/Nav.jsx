import { useEffect, useState } from 'react';
import Icon from './Icon';
import { useActiveSection } from '../hooks/useActiveSection';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'github', label: 'GitHub' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

const SECTION_IDS = LINKS.map((l) => l.id);

export default function Nav({ name, theme, onToggleTheme, motionPaused, onToggleMotion }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock the page behind the mobile sheet and allow Escape to close it.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const firstName = name?.split(' ')[0] || 'Suyog';

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
        <div className="nav__inner shell">
          <a href="#top" className="nav__brand" onClick={() => setMenuOpen(false)}>
            <span className="nav__brand-mark mono">SS</span>
            <span className="nav__brand-name">
              {firstName}
              <span className="nav__brand-dot">.</span>
            </span>
          </a>

          <nav className="nav__links" aria-label="Sections">
            {LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`nav__link ${active === link.id ? 'is-active' : ''}`}
                aria-current={active === link.id ? 'true' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            <button
              type="button"
              className="nav__icon-btn"
              onClick={onToggleMotion}
              aria-label={motionPaused ? 'Play ambient animations' : 'Pause ambient animations'}
              title={motionPaused ? 'Play ambient animations' : 'Pause ambient animations'}
            >
              <Icon name={motionPaused ? 'play' : 'pause'} size={15} />
            </button>

            <button
              type="button"
              className="nav__icon-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              <span className="nav__icon-swap" data-theme-state={theme}>
                <Icon name="sun" size={17} />
                <Icon name="moon" size={17} />
              </span>
            </button>

            <a className="nav__cta" href="#contact">
              Get in touch
            </a>

            <button
              type="button"
              className="nav__icon-btn nav__burger"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sheet */}
      <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)}>
        <nav className="mobile-menu__panel" onClick={(e) => e.stopPropagation()} aria-label="Sections">
          {LINKS.map((link, i) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`mobile-menu__link ${active === link.id ? 'is-active' : ''}`}
              style={{ '--i': i }}
              onClick={() => setMenuOpen(false)}
            >
              <span className="mobile-menu__num mono">{String(i + 1).padStart(2, '0')}</span>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
