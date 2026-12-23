import { useState } from 'react';
import CertificateModal from '../components/CertificateModal';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useScrollReveal } from '../hooks/useScrollReveal';

function SkillRow({ skill, index, active }) {
  return (
    <li className="skill" style={{ '--delay': `${index * 70}ms` }}>
      <div className="skill__head">
        <span className="skill__name">{skill.name}</span>
        <span className="skill__level mono">{active ? skill.level : 0}%</span>
      </div>
      <div
        className="skill__track"
        role="meter"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={skill.name}
      >
        <span
          className="skill__fill"
          style={{
            width: active ? `${skill.level}%` : '0%',
            transitionDelay: `${index * 90}ms`,
          }}
        />
      </div>
    </li>
  );
}

function SkillGroup({ group, index }) {
  const [ref, state] = useScrollReveal({ threshold: 0.2 });
  const active = state === 'shown';

  return (
    <div
      ref={ref}
      data-reveal={state}
      data-reveal-dir="up"
      style={{ '--reveal-delay': `${index * 90}ms` }}
      className="skill-group glass glass--lit"
    >
      <div className="skill-group__head">
        <span className="skill-group__icon">
          <Icon name={group.icon} size={16} />
        </span>
        <h3 className="skill-group__title">{group.group}</h3>
        <span className="skill-group__count mono">{group.items.length}</span>
      </div>

      <ul className="skill-group__list">
        {group.items.map((skill, i) => (
          <SkillRow key={skill.name} skill={skill} index={i} active={active} />
        ))}
      </ul>
    </div>
  );
}

export default function Skills({ skills, certifications, workshops, motionPaused, onToggleMotion }) {
  const ticker = skills.flatMap((g) => g.items.map((i) => i.name));
  const [activeCert, setActiveCert] = useState(null);

  return (
    <section className="section skills" id="skills">
      <div className="shell">
        <SectionHeader
          eyebrow="Skills"
          title="Technical toolkit"
          lead="Languages, frameworks, databases, platforms, and core engineering concepts I ship with."
        />

        <div className="skills__grid">
          {skills.map((group, i) => (
            <SkillGroup key={group.group} group={group} index={i} />
          ))}
        </div>
      </div>

      {/* Full-bleed marquee with accessible keyboard pause/play button (WCAG 2.2.2) */}
      <div className="marquee-wrap">
        <div className={`marquee ${motionPaused ? 'is-paused' : ''}`} aria-hidden="true">
          <div className="marquee__track">
            {[...ticker, ...ticker].map((item, i) => (
              <span key={i} className="marquee__item mono">
                {item}
                <span className="marquee__sep">/</span>
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="marquee__toggle mono"
          onClick={onToggleMotion}
          aria-label={motionPaused ? 'Play scrolling skill ticker' : 'Pause scrolling skill ticker'}
        >
          <Icon name={motionPaused ? 'play' : 'pause'} size={12} />
          <span>{motionPaused ? 'Play ticker' : 'Pause ticker'}</span>
        </button>
      </div>

      <div className="shell">
        <div className="certs">
          <Reveal dir="up">
            <h3 className="certs__title">
              Certifications & Bootcamps
              <span className="certs__rule" aria-hidden="true" />
            </h3>
          </Reveal>

          <ul className="certs__list">
            {certifications.map((cert, i) => (
              <Reveal
                as="li"
                key={cert.name}
                dir="left"
                delay={i * 90}
                className={`cert ${cert.image ? 'cert--with-media' : ''}`}
              >
                <span className="cert__year mono">{cert.year}</span>

                <div className="cert__body">
                  <h4 className="cert__name">{cert.name}</h4>
                  <p className="cert__issuer">
                    {cert.issuer}
                    {cert.credentialId && (
                      <span className="cert__id mono"> · ID: {cert.credentialId}</span>
                    )}
                  </p>
                  {cert.summary && <p className="cert__summary">{cert.summary}</p>}
                  <ul className="cert__topics">
                    {cert.topics.map((topic) => (
                      <li key={topic} className="chip chip--ghost chip--sm">
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                {cert.image && (
                  <button
                    type="button"
                    className="cert__preview"
                    onClick={() => setActiveCert(cert)}
                    aria-label={`View full ${cert.name} certificate`}
                  >
                    <img
                      className="cert__img"
                      src={cert.image}
                      alt={cert.imageAlt || cert.name}
                      width={cert.imageWidth || 1521}
                      height={cert.imageHeight || 852}
                      decoding="async"
                    />
                    <span className="cert__preview-caption mono">
                      <Icon name="external" size={12} />
                      View certificate
                    </span>
                  </button>
                )}

                <span className="cert__date mono">{cert.date}</span>
              </Reveal>
            ))}

            {workshops.map((w, i) => (
              <Reveal
                as="li"
                key={w.name}
                dir="left"
                delay={(certifications.length + i) * 90}
                className="cert cert--workshop"
              >
                <span className="cert__year mono">{w.date}</span>
                <div className="cert__body">
                  <h4 className="cert__name">{w.name}</h4>
                  <p className="cert__issuer">{w.detail}</p>
                </div>
                <span className="cert__date mono">Workshop</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>

      <CertificateModal item={activeCert} onClose={() => setActiveCert(null)} />
    </section>
  );
}
