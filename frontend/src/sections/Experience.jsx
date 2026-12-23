import { useEffect, useRef, useState } from 'react';
import CertificateModal from '../components/CertificateModal';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';

/**
 * Vertical timeline whose spine fills as you scroll past it.
 */
function useSpineFill() {
  const ref = useRef(null);
  const [fill, setFill] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let queued = false;
    let raf = 0;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const start = window.innerHeight * 0.7;
      const end = window.innerHeight * 0.6;
      const total = rect.height + start - end;
      const travelled = start - rect.top;
      setFill(Math.max(0, Math.min(travelled / total, 1)));
      queued = false;
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return [ref, fill];
}

export default function Experience({ experience }) {
  const [spineRef, fill] = useSpineFill();
  const [activeCert, setActiveCert] = useState(null);

  return (
    <section className="section experience" id="experience">
      <div className="shell">
        <SectionHeader
          eyebrow="Experience"
          title="Where I have worked"
          lead="Two Python internships applying object-oriented design, algorithms, complexity analysis, and production pull requests."
          count={experience.length}
        />

        <div className="timeline" ref={spineRef}>
          <div className="timeline__spine" aria-hidden="true">
            <span className="timeline__spine-fill" style={{ transform: `scaleY(${fill})` }} />
          </div>

          <ol className="timeline__list">
            {experience.map((job, i) => (
              <Reveal as="li" key={job.id} className="timeline__item" dir="up" delay={i * 120}>
                <span className="timeline__node" aria-hidden="true">
                  <span className="timeline__node-core" />
                </span>

                <article className="timeline__card glass glass--lit">
                  <div className="timeline__period mono">
                    <span className="timeline__period-range">
                      {job.start} — {job.end}
                    </span>
                    <span className="timeline__period-len">{job.duration}</span>
                  </div>

                  <h3 className="timeline__role">{job.role}</h3>

                  <p className="timeline__company">
                    <span className="timeline__company-name">{job.company}</span>
                    <span className="timeline__badge">{job.type}</span>
                  </p>

                  <p className="timeline__location mono">
                    <Icon name="pin" size={13} />
                    {job.location}
                  </p>

                  <p className="timeline__summary">{job.summary}</p>

                  <ul className="timeline__highlights">
                    {job.highlights.map((point, idx) => (
                      <li key={idx} className="timeline__highlight">
                        <Icon name="check" size={14} className="timeline__tick" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <ul className="chip-row">
                    {job.stack.map((tech) => (
                      <li key={tech} className="chip">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {job.certificate && (
                    <div className="timeline__cert">
                      <button
                        type="button"
                        className="timeline__cert-preview"
                        onClick={() => setActiveCert(job.certificate)}
                        aria-label={`View full ${job.certificate.title}`}
                        style={{
                          aspectRatio: `${job.certificate.imageWidth} / ${job.certificate.imageHeight}`,
                        }}
                      >
                        <img
                          className="timeline__cert-img"
                          src={job.certificate.image}
                          alt={job.certificate.imageAlt}
                          width={job.certificate.imageWidth}
                          height={job.certificate.imageHeight}
                          decoding="async"
                        />
                        <span className="cert__preview-caption mono">
                          <Icon name="external" size={12} />
                          View certificate
                        </span>
                      </button>

                      <div className="timeline__cert-info">
                        <span className="timeline__cert-eyebrow mono">
                          Internship Completion Certificate
                        </span>
                        <h4 className="timeline__cert-title">{job.certificate.title}</h4>
                        <p className="timeline__cert-meta mono">
                          {job.certificate.issuer} · {job.certificate.credentialId} · {job.certificate.date}
                        </p>
                        <div className="timeline__cert-actions">
                          <button
                            type="button"
                            className="timeline__cert-btn"
                            onClick={() => setActiveCert(job.certificate)}
                          >
                            <Icon name="external" size={13} />
                            Inspect Image
                          </button>
                          {job.certificate.pdf && (
                            <a
                              className="timeline__cert-btn timeline__cert-btn--pdf"
                              href={job.certificate.pdf}
                              download="Mainflow-Internship-Certificate-131.pdf"
                            >
                              <Icon name="download" size={13} />
                              Download PDF
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>

      <CertificateModal item={activeCert} onClose={() => setActiveCert(null)} />
    </section>
  );
}
