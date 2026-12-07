import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import StickySection from './StickySection';
import '../styles/ExperienceSection.css';

type Experience = {
  id: string;
  year: string;
  position: { x: number; y: number; stem: number };
  landmark: { x: string; y: string };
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

const LANDSCAPE_SRC = '/assets/experience-world.webp';

const experiences: Experience[] = [
  {
    id: 'gap',
    year: '2024',
    position: { x: 0.186, y: 0.776, stem: 1.45 },
    landmark: { x: '15%', y: '59%' },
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
    position: { x: 0.506, y: 0.592, stem: 7.1 },
    landmark: { x: '43%', y: '47%' },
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
    position: { x: 0.855, y: 0.525, stem: 9.15 },
    landmark: { x: '82%', y: '33%' },
    chapter: 'Financial systems',
    period: 'Feb 2026 — Aug 2026',
    company: 'Inforisk',
    role: 'Software Engineering Intern',
    confidential: true,
    summary: 'I began this project during my internship at Inforisk and continue to work on it privately.',
  },
];

function JourneyTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const route = [{ x: 0.034, y: 0.763 }, ...experiences.map(chapter => chapter.position), { x: 0.948, y: 0.508 }];
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      const ctx = canvas.getContext('2d');
      if (!ctx || !width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);

      const brass = ctx.createLinearGradient(0, 0, width, 0);
      brass.addColorStop(0, '#f4cc8a00');
      brass.addColorStop(0.17, '#ffd78e');
      brass.addColorStop(0.54, '#ffe1a8');
      brass.addColorStop(0.86, '#ffdd9d');
      brass.addColorStop(1, '#f4cc8a00');

      ctx.beginPath();
      ctx.moveTo(route[0].x * width, route[0].y * height);
      route.slice(1).forEach((end, index) => {
        const start = route[index];
        const span = end.x - start.x;
        ctx.bezierCurveTo(
          (start.x + span * 0.44) * width, (start.y + 0.05) * height,
          (end.x - span * 0.38) * width, (end.y - 0.055) * height,
          end.x * width, end.y * height,
        );
      });
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#9f61223d';
      ctx.lineWidth = width < 600 ? 4 : 8;
      ctx.stroke();
      ctx.strokeStyle = brass;
      ctx.shadowColor = '#d89b46';
      ctx.shadowBlur = width < 600 ? 3 : 7;
      ctx.lineWidth = width < 600 ? 1.45 : 2.65;
      ctx.stroke();
    });

    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas className="evolution-trail" ref={canvasRef} aria-hidden="true" />;
}

export default function ExperienceSection() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const landmark = experiences[selected].landmark;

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
      <div className="evolution-heading">
        <div>
          <span className="sec-tag">/ Professional journey · 2024–26</span>
          <h2 className="sec-title" id="evolution-heading">The world I <em>built.</em></h2>
        </div>
        <p>From building full-stack applications to designing and deploying distributed services.</p>
      </div>

      <div className="evolution-timeline" role="tablist" aria-labelledby="evolution-heading">
        <div className="evolution-landscape" role="presentation">
          <img className="evolution-art" src={LANDSCAPE_SRC} width="2172" height="724" alt="" loading="lazy" decoding="async" />
          <img
            className="evolution-illumination"
            src={LANDSCAPE_SRC}
            width="2172"
            height="724"
            alt=""
            loading="lazy"
            decoding="async"
            style={{ '--journey-light-x': landmark.x, '--journey-light-y': landmark.y } as CSSProperties}
          />
          <JourneyTrail />
          {experiences.map(({ id, year, chapter, company, shortCompany, confidential, position }, index) => (
            <button
              key={id}
              className="evolution-tab"
              id={`experience-tab-${id}`}
              type="button"
              role="tab"
              style={{
                '--station-x': `${position.x * 100}%`,
                '--station-y': `${position.y * 100}%`,
                '--station-stem': `${position.stem}cqw`,
              } as CSSProperties}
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
                <span className="evolution-chapter">{chapter}</span>
                <span className="evolution-company">{confidential && <LockKeyhole size={13} role="img" aria-label="Confidential" />}{shortCompany ?? company}</span>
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
                <p className="evolution-period">{experience.period}{experience.location && ` · ${experience.location}`}</p>
                <h3>{experience.company}</h3>
                <p className="evolution-role">{experience.role}</p>
                <p className="evolution-summary">{experience.summary}</p>
                {experience.details && <ul className="evolution-contributions">{experience.details.map(detail => <li key={detail}>{detail}</li>)}</ul>}
                {experience.skills && <ul className="evolution-skills" aria-label="Technologies used">{experience.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>}
              </div>

              {experience.image && (
                <figure className="evolution-preview">
                  <div className="evolution-print"><img src={experience.image} alt={`${experience.company} project interface`} loading="lazy" /></div>
                  <figcaption><a href={`#project/${experience.id}`}>Explore the project <ArrowUpRight size={17} aria-hidden="true" /></a></figcaption>
                </figure>
              )}

              {experience.confidential && <div className="evolution-private"><LockKeyhole size={24} strokeWidth={1.4} aria-hidden="true" />Confidential</div>}
            </div>
          )}
        </div>
      ))}

      <a className="evolution-link" href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer">View full experience on LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
    </StickySection>
  );
}
