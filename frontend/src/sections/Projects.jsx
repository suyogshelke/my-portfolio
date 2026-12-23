import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useTilt } from '../hooks/useTilt';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web Apps' },
  { id: 'data', label: 'Data & Tools' },
  { id: 'creative', label: 'Creative' },
];

function ProjectPreview({ project }) {
  if (!project.previewUrl) return null;
  const isCiviGo = project.id === 'civigo';

  return (
    <div className={`project__preview project__preview--${project.theme || 'emerald'}`} aria-hidden="true">
      <div className="project__preview-bar">
        <span className="project__preview-dots">
          <span />
          <span />
          <span />
        </span>
        <span className="project__preview-url mono">{project.previewUrl}</span>
        <span className="project__preview-tag mono">{project.previewTag}</span>
      </div>

      <div className="project__preview-body">
        <div className="project__preview-pills">
          {(project.previewMetrics || []).map((metric) => (
            <span key={metric} className="project__preview-pill mono">
              {metric}
            </span>
          ))}
        </div>

        {isCiviGo ? (
          <div className="project__preview-bars" title="Admin analytics visual">
            <span style={{ '--bar-h': '58%' }} />
            <span style={{ '--bar-h': '86%' }} />
            <span style={{ '--bar-h': '68%' }} />
            <span style={{ '--bar-h': '94%' }} />
            <span style={{ '--bar-h': '74%' }} />
          </div>
        ) : (
          <div className="project__preview-pulse">
            <span className="project__preview-orb" />
            <span className="project__preview-line" />
            <span className="project__preview-line project__preview-line--short" />
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectCard({ project, index }) {
  const tilt = useTilt({ max: project.featured ? 7 : 9, scale: 1.015 });

  return (
    <article
      className={`project project--${project.theme || 'emerald'} tilt glass glass--lit ${
        project.featured ? 'project--featured' : ''
      }`}
      style={{ '--delay': `${index * 80}ms`, viewTransitionName: `project-${project.id}` }}
      {...tilt.bind}
    >
      <div className="project__glow-border" aria-hidden="true" />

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

      <ProjectPreview project={project} />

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
          {project.links.map((link) => {
            const iconName =
              link.kind === 'live' ? 'globe' : link.kind === 'github' ? 'github' : 'external';
            return (
              <a
                key={link.url}
                className={`project__link ${link.kind === 'live' ? 'project__link--live' : ''}`}
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                <Icon name={iconName} size={14} />
                {link.label}
                <Icon name="external" size={12} />
              </a>
            );
          })}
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

  const available = useMemo(
    () => FILTERS.filter((f) => f.id === 'all' || projects.some((p) => p.category === f.id)),
    [projects]
  );

  const handleFilter = (next) => {
    if (next === filter) return;
    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => {
        flushSync(() => setFilter(next));
      });
    } else {
      setFilter(next);
    }
  };

  const soloStandard = useMemo(
    () => visible.filter((p) => !p.featured).length === 1,
    [visible]
  );

  return (
    <section className="section projects" id="projects">
      <div className="shell">
        <SectionHeader
          eyebrow="Projects"
          title="Things I have built"
          lead="Flagship full-stack applications built with React, Django REST, Node.js, MongoDB, and Firebase — shipped and versioned end to end."
          count={projects.length}
        />

        {available.length > 2 && (
          <Reveal dir="up" className="projects__filters">
            <div className="filter-row" role="tablist" aria-label="Filter projects by type">
              {available.map((f) => {
                const count =
                  f.id === 'all' ? projects.length : projects.filter((p) => p.category === f.id).length;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === f.id}
                    className={`filter ${filter === f.id ? 'is-active' : ''}`}
                    onClick={() => handleFilter(f.id)}
                  >
                    {f.label}
                    <span className="filter__count mono">{count}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        <div className="projects__grid" key={filter}>
          {visible.map((project, i) => (
            <div
              key={project.id}
              className={`projects__cell anim-pop ${
                project.featured || soloStandard ? 'projects__cell--wide' : ''
              }`}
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
