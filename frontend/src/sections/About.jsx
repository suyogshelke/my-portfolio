import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useTilt } from '../hooks/useTilt';

function StrengthCard({ item, index }) {
  const tilt = useTilt({ max: 6, scale: 1.02 });

  return (
    <Reveal as="li" dir="up" delay={index * 70} className="strength">
      <article className="strength__card tilt glass glass--lit" {...tilt.bind}>
        <span className="strength__spark" aria-hidden="true">
          <Icon name="spark" size={14} />
        </span>
        <h3 className="strength__title">{item.title}</h3>
        <p className="strength__detail">{item.detail}</p>
        <span className="tilt__glare" aria-hidden="true" />
      </article>
    </Reveal>
  );
}

export default function About({ profile, strengths, languages, interests }) {
  return (
    <section className="section about" id="about">
      <div className="shell">
        <SectionHeader
          eyebrow="About"
          title="How I got here"
          lead="Short version: a syllabus put C++ in front of me, and debugging turned out to be the best puzzle I had found."
        />

        <div className="about__grid">
          {/* Narrative column */}
          <div className="about__story">
            {profile.bio.map((para, i) => (
              <Reveal key={i} dir="up" delay={i * 110}>
                <p className="about__para">{para}</p>
              </Reveal>
            ))}

            <Reveal dir="up" delay={340}>
              <div className="about__languages glass">
                <h3 className="about__sub">Languages I speak</h3>
                <ul className="about__lang-list">
                  {languages.map((lang) => (
                    <li key={lang.name} className="about__lang">
                      <span className="about__lang-name">{lang.name}</span>
                      <span className="about__lang-level mono">{lang.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Aside column */}
          <aside className="about__aside">
            <Reveal dir="right" delay={120}>
              <div className="about__portrait glass glass--lit">
                <div className="about__portrait-mark">
                  <img
                    className="about__portrait-image"
                    src="/suyog1.jpg"
                    alt={`${profile.name} portrait`}
                  />
                  <span className="about__portrait-ring" />
                </div>
                <p className="about__portrait-name">{profile.name}</p>
                <p className="about__portrait-role mono">{profile.tagline}</p>
                <div className="about__portrait-links">
                  {profile.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.url}
                      target={s.url.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer noopener"
                      aria-label={s.label}
                      className="about__portrait-link"
                    >
                      <Icon name={s.icon} size={16} />
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal dir="right" delay={220}>
              <div className="about__interests glass">
                <h3 className="about__sub">Away from the keyboard</h3>
                <ul className="about__interest-list">
                  {interests.map((interest) => (
                    <li key={interest.name} className="about__interest">
                      <span className="about__interest-icon">
                        <Icon name={interest.icon} size={15} />
                      </span>
                      <span>
                        <span className="about__interest-name">{interest.name}</span>
                        <span className="about__interest-detail">{interest.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </aside>
        </div>

        {/* Strengths */}
        <div className="about__strengths">
          <Reveal dir="up">
            <h3 className="about__strengths-title">
              What people say I am good at
              <span className="about__strengths-rule" aria-hidden="true" />
            </h3>
          </Reveal>
          <ul className="about__strength-grid">
            {strengths.map((item, i) => (
              <StrengthCard key={item.title} item={item} index={i} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
