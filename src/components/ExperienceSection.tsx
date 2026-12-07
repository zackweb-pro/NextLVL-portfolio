import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import StickySection from './StickySection';

type Experience = { period: string; company: string; role: string; location?: string; summary: string; details?: string[]; skills?: string[]; image?: string; confidential?: boolean };

const EXPERIENCES: Experience[] = [
  { period: 'Feb 2026 — Aug 2026', company: 'INFORISK', role: 'Software Engineering Intern', confidential: true, summary: 'I began this project during my internship at Inforisk and continue to work on it privately.' },
  { period: 'Jun 2025 — Aug 2025', company: 'Univers Gharb de la Prestation (UGP)', role: 'Software Engineer Intern · Stage 2A', location: 'Rabat, Morocco', summary: 'Designed and developed ServiQ, a multi-role platform for industrial surface treatment services management and real-time order tracking during Stage 2A.', details: ['Built ServiQ to centralize service requests, simplify order management and improve communication between clients and UGP through transparent project tracking and feedback.', 'Developed a Spring Boot microservices backend and a React + TypeScript frontend with role-based access, analytical dashboards, notifications and a modern glassmorphism interface.', 'Containerized and deployed the platform to Oracle Cloud with Docker and automated CI/CD workflows.'], skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'Docker', 'Oracle Cloud'], image: '/assets/projects/STAGE_2A.png' },
  { period: 'Jul 2024 — Aug 2024', company: 'Somap & Service', role: 'Web Development Intern · Stage 1A', location: 'Kénitra, Morocco', summary: 'Developed a full-stack application to streamline employee management and purchase-request workflows.', details: ['Introduced role-based access for Admin and Responsable profiles with secure login and confirmation workflows.', 'Built employee records, purchase approvals and an administrative dashboard with a clean responsive interface.'], skills: ['React.js', 'Node.js', 'Express.js', 'MySQL', 'Tailwind CSS'], image: '/assets/projects/dashboardsomap.png' },
];

export default function ExperienceSection() {
  const [openIndex, setOpenIndex] = useState(0);
  return <StickySection id="experience" className="section stack-section experience-section">
    <div className="experience-heading"><div><span className="sec-tag">/ Experience · 2024—now</span><h2 className="sec-title">Where I <em>worked</em></h2></div><p className="projects-intro">A record of the teams, products and systems I’ve helped move forward.</p></div>
    <div className="experience-list">{EXPERIENCES.map((experience, index) => { const isOpen = openIndex === index; const isLatest = index === 0; return <article key={experience.company} className={`experience-item ${isOpen ? 'is-open' : ''} ${isLatest ? 'is-latest' : ''}`}>
      <button className="experience-summary" type="button" onClick={() => setOpenIndex(isOpen ? -1 : index)} aria-expanded={isOpen}><span className="experience-index">0{index + 1}</span><span className="experience-main"><strong>{experience.company}{(experience.confidential || isLatest) && <small className="experience-latest-badge">{experience.confidential ? 'Confidential' : 'Latest'}</small>}</strong><span>{experience.role}</span></span><span className="experience-period">{experience.period}</span><ChevronDown size={17} className="experience-chevron" /></button>
      <div className="experience-details">
        <div className="experience-detail-copy">
          {experience.location && <span className="experience-location">{experience.location}</span>}
          <p>{experience.summary}</p>
          {experience.details && <ul>{experience.details.map(detail => <li key={detail}>{detail}</li>)}</ul>}
          {experience.skills && <div className="experience-skills">{experience.skills.map(skill => <span key={skill}>{skill}</span>)}</div>}
        </div>
        {experience.image && <img src={experience.image} alt={`${experience.company} project interface`} loading="lazy" />}
      </div>
    </article>; })}</div>
    <a className="experience-link" href="https://www.linkedin.com/in/zakaria-oumghar-gl" target="_blank" rel="noreferrer">View full experience on LinkedIn <ArrowUpRight size={15} /></a>
  </StickySection>;
}
