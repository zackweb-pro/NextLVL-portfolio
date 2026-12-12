import { useRef } from 'react';
import HomeSection from './HomeSection';
import ProjectsSection from './ProjectsSection';
import EngineeringIceberg from './EngineeringIceberg';
import ExperienceSection from './ExperienceSection';
import EducationSection from './EducationSection';
import CertificationsSection from './CertificationsSection';
import ContactSection from './ContactSection';
import { HamburgerMenu } from './PortfolioChrome';
import ScrollRail from './ScrollRail';
import ThemeLamp from './ThemeLamp';
import LanguageSwitch from './LanguageSwitch';
import { useLanguage } from '../language';
import '../styles/HeroSection.css';
import '../styles/ProjectsSection.css';
import '../styles/ScrollRail.css';
import '../styles/PortfolioMotion.css';

export default function HeroSection({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) {
  const { t } = useLanguage();
  const heroRef = useRef<HTMLElement | null>(null);

  return <div className="page-wrap">
    <a className="persistent-logo" href="#home" aria-label={t('ZACKWEB — go to home', 'ZACKWEB — retour à l’accueil')}>
      <span className="persistent-logo-mark" aria-hidden="true">
        <img src="/assets/zackweb-mark.webp" width="768" height="432" alt="" />
        <span className="hero-brand-proxies">
          <span className="hero-zackweb-character">Z</span>
          <span className="hero-zackweb-character">A</span>
        </span>
      </span>
      <span className="hero-brand-tail" aria-hidden="true">
        {Array.from('CKWEB').map((character, index) => (
          <span className="hero-zackweb-character" key={`${character}-${index}`}>
            {character}
          </span>
        ))}
      </span>
    </a>
    <ThemeLamp dark={theme === 'dark'} onToggle={toggleTheme} />
    <LanguageSwitch placement="header" />
    <HamburgerMenu />
    <ScrollRail />
    <HomeSection heroRef={heroRef} />
    <ProjectsSection />
    <EngineeringIceberg />
    <ExperienceSection />
    <EducationSection />
    <CertificationsSection />
    <ContactSection />
    {/* <footer className="footer"><span className="foot-logo">Z·O</span><span className="foot-copy">© 2025 Zakaria Oumghar · Built with React</span><span className="foot-loc">Marrakesh, Morocco</span></footer> */}
  </div>;
}
