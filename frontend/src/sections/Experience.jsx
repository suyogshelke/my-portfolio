import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';

/**
 * Vertical timeline whose spine fills as you scroll past it.
 *
 * The fill is a scaleY on an absolutely-positioned overlay, driven by how
 * far the container has travelled through the viewport. Read inside rAF so
 * the scroll handler stays cheap.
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
      // Start filling when the top reaches 70% down the viewport,
      // finish when the bottom passes 60%.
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

  return (
    <section className="section experience" id="experience">
      <div className="shell">
        <SectionHeader
          eyebrow="Experience"
          title="Where I have worked"
          lead="Two internships in one summer, in two different stacks. Both taught me more about reading code than writing it."
          count={experience.length}
        />

        <div className="timeline" ref={spineRef}>
          {/* Spine: static track + scroll-driven fill */}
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
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
