import { revealOnEntry } from './revealOnEntry';
import { useLanguage } from '../language';
import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import StickySection from './StickySection';
import ExperienceDiagram from './ExperienceDiagram';
import '../styles/ExperienceSection.css';

type Experience = {
  id: string;
  year: string;
  chapter: string;
  company: string;
  shortCompany?: string;
  period: string;
  role: string;
  summary: string;
  location?: string;
  details?: string[];
  skills?: string[];
  image?: string;
  confidential?: boolean;
};

const experiences: Experience[] = [
  {
    id: 'gap',
    year: '2024',
    chapter: 'Application development',
    period: 'Jul 2024 — Aug 2024',
    company: 'Somap & Service',
    role: 'Web Development Intern · Stage 1A',
    location: 'Kénitra, Morocco',
    summary: 'Developed a full-stack application to streamline employee management and purchase-request workflows.',
    details: [
      'Introduced role-based access for Admin and Responsable profiles with secure login and confirmation workflows.',
      'Built employee records, purchase approvals and an administrative dashboard with a clean responsive interface.',
    ],
    skills: ['React.js', 'Node.js', 'Express.js', 'MySQL', 'Tailwind CSS'],
    image: '/assets/projects/dashboardsomap.png',
  },
  {
    id: 'serviq',
    year: '2025',
    chapter: 'Distributed systems',
    shortCompany: 'UGP',
    period: 'Jun 2025 — Aug 2025',
    company: 'Univers Gharb de la Prestation (UGP)',
    role: 'Software Engineer Intern · Stage 2A',
    location: 'Rabat, Morocco',
    summary: 'Designed and developed ServiQ, a multi-role platform for industrial surface treatment services management and real-time order tracking during Stage 2A.',
    details: [
      'Built ServiQ to centralize service requests, simplify order management and improve communication between clients and UGP through transparent project tracking and feedback.',
      'Developed a Spring Boot microservices backend and a React + TypeScript frontend with role-based access, analytical dashboards, notifications and a modern glassmorphism interface.',
      'Containerized and deployed the platform to Oracle Cloud with Docker and automated CI/CD workflows.',
    ],
    skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'Docker', 'Oracle Cloud'],
    image: '/assets/projects/STAGE_2A.png',
  },
  {
    id: 'inforisk',
    year: '2026',
    chapter: 'Financial systems',
    period: 'Feb 2026 — Aug 2026',
    company: 'Inforisk',
    role: 'Software Engineering Intern',
    confidential: true,
    summary: 'I began this project during my internship at Inforisk and continue to work on it privately.',
  },
];

export default function ExperienceSection() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function navigateChapters(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = experiences.length - 1;
    const destinations: Record<string, number> = {
      ArrowLeft: index === 0 ? lastIndex : index - 1,
      ArrowRight: index === lastIndex ? 0 : index + 1,
      Home: 0,
      End: lastIndex,
    };
    const next = destinations[event.key];
    if (next === undefined) return;

    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  return (
    <StickySection id="experience" className="section stack-section experience-section">
      <div className="evolution-heading" ref={revealOnEntry}>
        <div>
          <span className="sec-tag">{t("/ Professional journey · 2024–26")}</span>
          <h2 className="sec-title" id="evolution-heading">{t("The world I")} <em>{t("built.")}</em></h2>
        </div>
        <p>{t("From building full-stack applications to designing and deploying distributed services.")}</p>
      </div>

      <div className="evolution-timeline" role="tablist" aria-labelledby="evolution-heading">
        <div className="evolution-landscape" role="presentation" ref={revealOnEntry}>
          <ExperienceDiagram selected={selected} />
          {experiences.map(({ id, year, chapter, company, shortCompany, confidential }, index) => (
            <button
              key={id}
              className="evolution-tab"
              id={`experience-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected === index}
              aria-controls={`experience-panel-${id}`}
              tabIndex={selected === index ? 0 : -1}
              ref={node => { tabs.current[index] = node; }}
              onClick={() => setSelected(index)}
              onKeyDown={event => navigateChapters(event, index)}
            >
              <span className="evolution-pin" aria-hidden="true" />
              <span className="evolution-note">
                <span className="evolution-year">{year}</span>
                <span className="evolution-chapter">{t(chapter)}</span>
                <span className="evolution-company">{confidential && <LockKeyhole size={13} role="img" aria-label={t('Confidential')} />}{shortCompany ?? company}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {experiences.map((experience, index) => (
        <div
          className="evolution-panel"
          key={experience.id}
          id={`experience-panel-${experience.id}`}
          role="tabpanel"
          aria-labelledby={`experience-tab-${experience.id}`}
          hidden={selected !== index}
          tabIndex={selected === index ? 0 : -1}
        >
          {selected === index && (
            <div className="evolution-panel-content">
              <div className="evolution-panel-copy">
                <p className="evolution-period">{t(experience.period)}{experience.location && ` · ${t(experience.location)}`}</p>
                <h3>{experience.company}</h3>
                <p className="evolution-role">{t(experience.role)}</p>
                <p className="evolution-summary">{t(experience.summary)}</p>
                {experience.details && <ul className="evolution-contributions">{experience.details.map(detail => <li key={detail}>{t(detail)}</li>)}</ul>}
                {experience.skills && <ul className="evolution-skills" aria-label={t("Technologies used")}>{experience.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>}
              </div>

              {experience.image && (
                <figure className="evolution-preview">
                  <div className="evolution-print"><img src={experience.image} alt={t(`${experience.company} project interface`, `Interface du projet de ${experience.company}`)} loading="lazy" /></div>
                  <figcaption><a href={`#project/${experience.id}`}>{t("Explore the project")} <ArrowUpRight size={17} aria-hidden="true" /></a></figcaption>
                </figure>
              )}

              {experience.confidential && <div className="evolution-private"><LockKeyhole size={24} strokeWidth={1.4} aria-hidden="true" />{t("Confidential")}</div>}
            </div>
          )}
        </div>
      ))}

      <a className="evolution-link" href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer">{t("View full experience on LinkedIn")} <ArrowUpRight size={15} aria-hidden="true" /></a>
    </StickySection>
  );
}
