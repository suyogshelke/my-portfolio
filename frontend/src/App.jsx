import { useEffect, useState } from 'react';
import Aurora from './components/Aurora';
import CustomCursor from './components/CustomCursor';
import Loader from './components/Loader';
import Nav from './components/Nav';
import ParticleField from './components/ParticleField';
import ScrollProgress from './components/ScrollProgress';

import About from './sections/About';
import Contact from './sections/Contact';
import Education from './sections/Education';
import Experience from './sections/Experience';
import Footer from './sections/Footer';
import GitHubActivity from './sections/GitHubActivity';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

import { useGitHub } from './hooks/useGitHub';
import { usePortfolio } from './hooks/usePortfolio';
import { useTheme } from './hooks/useTheme';

import './styles/tokens.css';
import './styles/base.css';
import './styles/animations.css';
import './styles/components.css';
import './styles/sections.css';

const MOTION_STORAGE_KEY = 'ss-portfolio-motion';

export default function App() {
  const { data, status } = usePortfolio();
  const { github, loading: githubLoading } = useGitHub();
  const { theme, toggle } = useTheme();
  const [motionPaused, setMotionPaused] = useState(() => {
    try {
      return localStorage.getItem(MOTION_STORAGE_KEY) === 'paused';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', motionPaused ? 'paused' : 'running');
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, motionPaused ? 'paused' : 'running');
    } catch {
      /* ignore write errors */
    }
  }, [motionPaused]);

  const toggleMotion = () => setMotionPaused((p) => !p);

  if (!data) return <Loader />;

  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      <Aurora />
      <ParticleField paused={motionPaused} />
      <CustomCursor />
      <ScrollProgress />

      <Nav
        name={data.profile.name}
        theme={theme}
        onToggleTheme={toggle}
        motionPaused={motionPaused}
        onToggleMotion={toggleMotion}
      />

      <main id="main">
        <Hero
          profile={data.profile}
          stats={data.stats}
          apiStatus={status}
          github={github}
          motionPaused={motionPaused}
        />
        <About
          profile={data.profile}
          strengths={data.strengths}
          languages={data.languages}
          interests={data.interests}
        />
        <Experience experience={data.experience} />
        <Projects projects={data.projects} />
        <GitHubActivity github={github} loading={githubLoading} />
        <Skills
          skills={data.skills}
          certifications={data.certifications}
          workshops={data.workshops}
          motionPaused={motionPaused}
          onToggleMotion={toggleMotion}
        />
        <Education education={data.education} />
        <Contact profile={data.profile} contact={data.contact} />
      </main>

      <Footer profile={data.profile} meta={data.meta} apiStatus={status} />
    </>
  );
}
