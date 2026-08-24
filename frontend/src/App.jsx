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
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

import { usePortfolio } from './hooks/usePortfolio';
import { useTheme } from './hooks/useTheme';

import './styles/tokens.css';
import './styles/base.css';
import './styles/animations.css';
import './styles/components.css';
import './styles/sections.css';

export default function App() {
  const { data, status } = usePortfolio();
  const { theme, toggle } = useTheme();

  if (!data) return <Loader />;

  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      <Aurora />
      <ParticleField />
      <CustomCursor />
      <ScrollProgress />

      <Nav name={data.profile.name} theme={theme} onToggleTheme={toggle} />

      <main id="main">
        <Hero profile={data.profile} stats={data.stats} apiStatus={status} />
        <About
          profile={data.profile}
          strengths={data.strengths}
          languages={data.languages}
          interests={data.interests}
        />
        <Experience experience={data.experience} />
        <Projects projects={data.projects} />
        <Skills
          skills={data.skills}
          certifications={data.certifications}
          workshops={data.workshops}
        />
        <Education education={data.education} />
        <Contact profile={data.profile} contact={data.contact} />
      </main>

      <Footer profile={data.profile} meta={data.meta} apiStatus={status} />
    </>
  );
}
