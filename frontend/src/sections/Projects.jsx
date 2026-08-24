import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useTilt } from '../hooks/useTilt';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'data', label: 'Data & Tools' },
  { id: 'creative', label: 'Creative' },
];

function ProjectCard({ project, index }) {
  // Featured cards are larger, so they get a slightly softer tilt.
  const tilt = useTilt({ max: project.featured ? 7 : 9, scale: 1.012 });

  return (
    <article
      className={`project tilt glass glass--lit ${project.featured ? 'project--featured' : ''}`}
      style={{ '--delay': `${index * 80}ms` }}
      {...tilt.bind}
    >
      <div className="project__top">
        <div className="project__heading">
          <h3 className="project__name">{project.name}</h3>
          <p className="project__role mono">{project.role}</p>
        </div>
        <span className={`project__status project__status--${project.status.toLowerCase()}`}>
          <Icon name="dot" size={10} />
          {project.status}
        </span>
      </div>

      <p className="project__blurb">{project.blurb}</p>
      <p className="project__desc">{project.description}</p>

      {project.featured && (
        <ul className="project__highlights">
          {project.highlights.map((point, i) => (
            <li key={i}>
              <span className="project__bullet" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      )}

      <div className="project__footer">
        <ul className="chip-row">
          {project.stack.map((tech) => (
            <li key={tech} className="chip chip--sm">
              {tech}
            </li>
          ))}
        </ul>

        <div className="project__links">
          <span className="project__period mono">{project.period}</span>
          {project.links.map((link) => (
            <a
              key={link.url}
              className="project__link"
              href={link.url}
              target="_blank"
              rel="noreferrer noopener"
            >
              {link.label}
              <Icon name="external" size={13} />
            </a>
          ))}
        </div>
      </div>

      <span className="tilt__glare" aria-hidden="true" />
    </article>
  );
}

export default function Projects({ projects }) {
  const [filter, setFilter] = useState('all');

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)),
    [projects, filter]
  );

  // Only offer a filter that actually has projects behind it.
  const available = useMemo(
    () => FILTERS.filter((f) => f.id === 'all' || projects.some((p) => p.category === f.id)),
    [projects]
  );

  return (
    <section className="section projects" id="projects">
      <div className="shell">
        <SectionHeader
          eyebrow="Projects"
          title="Things I have built"
          lead="Each of these taught me something I could not have read in a textbook — usually by breaking first."
          count={projects.length}
        />

        <Reveal dir="up" className="projects__filters">
          <div className="filter-row" role="tablist" aria-label="Filter projects by type">
            {available.map((f) => {
              const count = f.id === 'all' ? projects.length : projects.filter((p) => p.category === f.id).length;
              return (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  className={`filter ${filter === f.id ? 'is-active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                  <span className="filter__count mono">{count}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* key on filter so cards re-mount and replay their entry animation */}
        <div className="projects__grid" key={filter}>
          {visible.map((project, i) => (
            <div
              key={project.id}
              className={`projects__cell anim-pop ${project.featured ? 'projects__cell--wide' : ''}`}
              style={{ '--delay': `${i * 90}ms` }}
            >
              <ProjectCard project={project} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
