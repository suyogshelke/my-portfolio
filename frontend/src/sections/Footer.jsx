import Icon from '../components/Icon';

export default function Footer({ profile, meta, apiStatus }) {
  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <div className="footer__brand">
          <a href="#top" className="footer__mark mono">
            SS
          </a>
          <p className="footer__name">{profile.name}</p>
          <p className="footer__tag mono">{profile.location}</p>
        </div>

        <div className="footer__links">
          {profile.socials.map((s) => (
            <a
              key={s.label}
              className="footer__link"
              href={s.url}
              target={s.url.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer noopener"
            >
              <Icon name={s.icon} size={15} />
              {s.label}
            </a>
          ))}
        </div>

        <div className="footer__meta">
          <p className="footer__built mono">
            Built with {meta.builtWith.join(' · ')}
          </p>
          <p className="footer__copy mono">
            © {meta.year} {profile.name}
            <span className={`footer__api footer__api--${apiStatus}`} title={`API ${apiStatus}`}>
              <Icon name="dot" size={9} />
              {apiStatus === 'live' ? 'API live' : 'bundled'}
            </span>
          </p>
        </div>
      </div>

      <a href="#top" className="footer__top" aria-label="Back to top">
        <Icon name="arrowDown" size={16} className="footer__top-icon" />
      </a>
    </footer>
  );
}
