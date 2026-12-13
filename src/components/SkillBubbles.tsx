import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { FaAws, FaJava } from 'react-icons/fa';
import {
  SiAngular, SiBootstrap, SiC, SiCelery, SiConsul, SiCplusplus, SiCss, SiDocker, SiExpress,
  SiFastapi, SiFlask, SiFlutter, SiFramer, SiGit, SiGithubactions, SiGnubash, SiGooglechrome,
  SiHtml5, SiJavascript, SiJquery, SiJsonwebtokens, SiLinux, SiMongodb, SiMysql, SiNextdotjs,
  SiNginx, SiNodedotjs, SiPostgresql, SiPython, SiRabbitmq, SiReact, SiRedis, SiSpring,
  SiSpringboot, SiTailwindcss, SiTensorflow, SiTrivy, SiTypescript, SiZap,
} from 'react-icons/si';
import { AppWindow, Braces, Cloud, Database, DatabaseZap, MessageCircle, Network, PencilRuler, RefreshCw, ScanSearch } from 'lucide-react';
import { useLanguage } from '../language';

const categories = {
  design: ['Graphic & UI design', 'Graphisme et interfaces'],
  code: ['Programming', 'Programmation'],
  ui: ['Web & mobile', 'Web et mobile'],
  backend: ['Backend & APIs', 'Backend et API'],
  data: ['Data & AI', 'Données et IA'],
  ops: ['Cloud & DevOps', 'Cloud et DevOps'],
  security: ['Security', 'Sécurité'],
  methods: ['Modeling & methods', 'Modélisation et méthodes'],
};

type Skill = [name: string, category: keyof typeof categories, color: string, mark: ReactNode];

// The first skills get the largest bubbles and the most space around them.
const skills: Skill[] = [
  ['Figma', 'design', '#fff', <span className="figma-mark"><i /><i /><i /><i /><i /></span>],
  ['React', 'ui', '#70e5ff', <SiReact />],
  ['Java', 'code', '#ffb275', <FaJava />],
  ['Adobe Illustrator', 'design', '#ffab3e', <b className="illustrator-mark">Ai</b>],
  ['Python', 'code', '#ffda68', <SiPython />],
  ['Spring Boot', 'backend', '#9de462', <SiSpringboot />],
  ['Docker', 'ops', '#5cbaff', <SiDocker />],
  ['Adobe XD', 'design', '#ff77dd', <b className="xd-mark">Xd</b>],
  ['TypeScript', 'code', '#77baff', <SiTypescript />],
  ['PostgreSQL', 'data', '#a0d8ff', <SiPostgresql />],
  ['JavaScript', 'code', '#ffe368', <SiJavascript />],
  ['Flutter', 'ui', '#5fdaff', <SiFlutter />],
  ['Node.js', 'backend', '#9ae478', <SiNodedotjs />],
  ['Git', 'ops', '#ff8163', <SiGit />],
  ['C++', 'code', '#85c1ff', <SiCplusplus />],
  ['Tailwind CSS', 'ui', '#56dcea', <SiTailwindcss />],
  ['Angular', 'ui', '#ff678f', <SiAngular />],
  ['MongoDB', 'data', '#81dc89', <SiMongodb />],
  ['Next.js', 'ui', '#fff', <SiNextdotjs />],
  ['MySQL', 'data', '#a8e5ff', <SiMysql />],
  ['Framer Motion', 'ui', '#e7b5ff', <SiFramer />],
  ['Linux', 'ops', '#ffdc7d', <SiLinux />],
  ['C', 'code', '#a2cbff', <SiC />],
  ['FastAPI', 'backend', '#5fdec7', <SiFastapi />],
  ['Oracle DB', 'data', '#ff8274', <span className="oracle-mark" />],
  ['Redis', 'data', '#ff8073', <SiRedis />],
  ['AWS', 'ops', '#ffc069', <FaAws />],
  ['GitHub Actions · CI/CD', 'ops', '#94caff', <SiGithubactions />],
  ['HTML', 'ui', '#ff956c', <SiHtml5 />],
  ['Flask', 'backend', '#e8f5fa', <SiFlask />],
  ['Bootstrap', 'ui', '#bf9dff', <SiBootstrap />],
  ['Oracle Cloud', 'ops', '#ff8f82', <Cloud />],
  ['SQL', 'data', '#b4e0ff', <Database />],
  ['Express', 'backend', '#e6f8ff', <SiExpress />],
  ['Bash', 'ops', '#a8eec6', <SiGnubash />],
  ['CSS', 'ui', '#b7a1ff', <SiCss />],
  ['UML', 'methods', '#9cefe8', <Network />],
  ['RabbitMQ', 'backend', '#ff994f', <SiRabbitmq />],
  ['TensorFlow', 'data', '#ffbd61', <SiTensorflow />],
  ['NGINX', 'ops', '#76e897', <SiNginx />],
  ['PL/SQL', 'data', '#ffc5a2', <DatabaseZap />],
  ['Spring Cloud', 'backend', '#96e17e', <SiSpring />],
  ['MERISE', 'methods', '#eaca93', <PencilRuler />],
  ['Agile', 'methods', '#a7edda', <RefreshCw />],
  ['Celery', 'backend', '#b1db62', <SiCelery />],
  ['Chrome Extensions', 'ui', '#f5ca72', <SiGooglechrome />],
  ['jQuery', 'ui', '#85cafa', <SiJquery />],
  ['Consul', 'ops', '#ff94bd', <SiConsul />],
  ['JWT', 'security', '#f5afff', <SiJsonwebtokens />],
  ['Semgrep', 'security', '#83d3fe', <ScanSearch />],
  ['Trivy', 'security', '#a3c6ff', <SiTrivy />],
  ['OWASP ZAP', 'security', '#a4caff', <SiZap />],
  ['REST APIs', 'backend', '#c3eaff', <Braces />],
  ['Oracle APEX', 'ui', '#ff9883', <AppWindow />],
  ['NeuralIntents', 'data', '#9cdce8', <MessageCircle />],
];

type Spot = { x: number; y: number; size: number };

function scatter(width: number, height: number) {
  // Seeded best-candidate sampling keeps the composition stable across renders.
  let seed = 124;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  const spots: Spot[] = [];
  const unit = Math.min(146, Math.sqrt(width * height / skills.length));
  const titleWidth = Math.min(width * 0.7, Math.max(240, width * 0.32), 420);
  const titleHeight = Math.min(150, Math.max(94, height * 0.18));

  for (let index = 0; index < skills.length; index++) {
    const scale = index < 8 ? 0.91 - index * 0.02 : index < 20 ? 0.69 - (index % 4) * 0.035 : 0.39 + random() * 0.17;
    const size = Math.max(34, Math.round(unit * scale));
    const radius = size / 2;
    let best = { x: 0, y: 0, size };
    let bestGap = -Infinity;

    for (let attempt = 0; attempt < 320; attempt++) {
      const x = radius + random() * (width - size);
      const y = radius + random() * (height - size);
      const dx = Math.max(0, Math.abs(x - width / 2) - titleWidth / 2);
      const dy = Math.max(0, Math.abs(y - height / 2) - titleHeight / 2);
      let gap = Math.hypot(dx, dy) - radius;
      for (const other of spots) {
        if (gap <= bestGap) break;
        gap = Math.min(gap, Math.hypot(other.x - x, other.y - y) - radius - other.size / 2);
      }
      // Leave breathing room around the frame without forcing the icons into rows.
      const edge = Math.min(x, width - x, y, height - y) - radius;
      gap = Math.min(gap, edge * 1.6 + unit * 0.18, unit * 0.48);
      if (gap > bestGap) {
        bestGap = gap;
        best = { x, y, size };
      }
    }
    spots.push(best);
  }
  return spots;
}

export default function SkillBubbles({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const { t } = useLanguage();
  const field = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(0);
  const active = hover ?? selected;
  const skill = active === null ? null : skills[active];

  useEffect(() => {
    const element = field.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (width && height) setSpots(scatter(width, height));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Escape') {
      setSelected(null);
      setHover(null);
      headingRef.current?.focus({ preventScroll: true });
      return;
    }
    if (!['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
    let next = (index + step + skills.length) % skills.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = skills.length - 1;
    setTabStop(next);
    const button = field.current?.querySelectorAll('button')[next];
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  return <div className="skill-sea" ref={field} onClick={event => {
    if (event.target === event.currentTarget) setSelected(null);
  }}>
    <div className="skill-caption">
      <h3 id="iceberg-dive-heading" tabIndex={-1} ref={headingRef} aria-label={t('My skills', 'Mes compétences')}>
        {skill ? <span key={skill[0]} className="skill-name">{skill[0]}</span>
          : <>{t('My', 'Mes')} <em>{t('skills', 'compétences')}</em></>}
      </h3>
      <p>{skill ? t(categories[skill[1]][0], categories[skill[1]][1]) : t('Explore the bubbles', 'Explorez les bulles')}</p>
    </div>
    {spots.map(({ x, y, size }, index) => {
      const [name, category, color, mark] = skills[index];
      const [english, french] = categories[category];
      const style = {
        left: x, top: y, width: size, height: size, color,
        '--lag': (index * 17 % 31) / 100,
        '--sway': `${Math.min(6, size * 0.055)}px`,
        '--reflection': `${-48 + index * 13 % 35}deg`,
        '--period': `${5 + index % 7 * 0.63}s`,
        '--phase': `-${index * 1.72}s`,
      } as CSSProperties;
      return <button type="button" key={name} className="skill-bubble" style={style}
        aria-label={`${name} · ${t(english, french)}`} aria-pressed={selected === index}
        data-active={index === active} tabIndex={tabStop === index ? 0 : -1}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHover(index); }}
        onPointerLeave={() => setHover(null)}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setHover(index); }}
        onBlur={() => setHover(null)}
        onKeyDown={event => navigate(event, index)}
        onClick={() => {
          setTabStop(index);
          setSelected(selected === index ? null : index);
        }}>
        <span className="skill-lens" aria-hidden="true">{mark}</span>
      </button>;
    })}
  </div>;
}
