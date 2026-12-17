import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useLanguage } from '../language';
import BusinessCard from './BusinessCard';
import InkQuill from './InkQuill';
import { notes } from './inkLetter';
import { runInk } from './inkMotion';
import '../styles/ContactStation.css';

function PaperKnot() {
  return (
    <svg className="paper-knot" viewBox="0 0 84 94" fill="none" aria-hidden="true">
      <g strokeLinecap="round">
        <path d="M7 62L62 7M7 69L69 7" stroke="#972d20" strokeWidth="2.7" />
        <path d="M7 65.5L65.5 7" stroke="#d59b46" strokeWidth="2.3" />
        <path d="M35 36C9 37 3 64 10 86M36 36C14 50 6 43 1 70" stroke="#9b2d1d" strokeWidth="2.4" />
        <path d="M35 36C9 42 1 56 5 80" stroke="#d1963d" strokeWidth="1.8" />
        <g transform="translate(34 35)">
          {[0, 72, 144, 216, 288].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M-4 4C-17 -24 10 -29 9 -12Q8 -6 -4 4Z" stroke="#842416" strokeWidth="3.8" />
              <path d="M-4 4C-17 -24 10 -29 9 -12Q8 -6 -4 4Z" stroke="#e46942" strokeWidth="1.4" />
              <path d="M-3 1C-12 -21 8 -20 6 -12Q6 -7 -3 1Z" stroke="#d49b3c" strokeWidth="2" />
            </g>
          ))}
          <circle r="4.4" fill="#932f20" stroke="#f3c575" strokeWidth="2.3" />
        </g>
      </g>
    </svg>
  );
}

function Mountains() {
  return (
    <svg className="ink-landscape" viewBox="0 0 460 510" aria-hidden="true">
      <circle cx="123" cy="435" r="19" fill="#c44a26" opacity=".84" />
      <path fill="#625345" opacity=".22" d="M1 468Q48 458 89 431L97 434 101 430Q144 457 197 469L150 474 54 470Z" />
      <path fill="#f7ebd8" d="M65 449L91 429 97 432 102 429 122 445 109 442 115 451 98 440 91 447 91 441 77 453 83 443Z" />
      <path fill="#3c372e" opacity=".45" d="M2 467L24 455 43 464 67 469 43 471 90 473 26 478 7 475ZM7 480L77 478 47 481 108 484 27 483Z" />
      <path d="M41 432q5 -1 8 3 1 -6 7 -8M59 418q4 0 6 3 3 -6 8 -6" fill="none" stroke="#4a382a" strokeWidth="1.6" />
    </svg>
  );
}

export default function ContactStation({ email, link }: { email: string; link: RefObject<HTMLAnchorElement | null> }) {
  const { language, t } = useLanguage();
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const playback = useRef<ReturnType<typeof runInk> | null>(null);
  const [state, setState] = useState<'writing' | 'paused' | 'landed'>('writing');
  const note = notes[language];
  const label = state === 'landed' ? t('Replay ink animation', 'Revoir la calligraphie')
    : state === 'paused' ? t('Resume writing', 'Reprendre l’écriture') : t('Pause writing', 'Suspendre l’écriture');

  useLayoutEffect(() => {
    const pen = runInk(stage.current!, language, progress.current, () => setState('landed'));
    playback.current = pen;
    return () => {
      progress.current = pen.dispose();
      playback.current = null;
    };
  }, [language]);
  useLayoutEffect(() => playback.current?.pause(state === 'paused'), [language, state]);

  function toggle() {
    if (state === 'landed') playback.current?.replay();
    setState(state === 'writing' ? 'paused' : 'writing');
  }

  return (
    <div className="ink-station" ref={stage} data-state={state}>
      <div className="ink-garden" aria-hidden="true">
        <img src="/assets/contact-cranes.webp" alt="" loading="lazy" decoding="async" width="1122" height="1402" />
        {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
      </div>
      <aside className="contact-memo">
        <div className="contact-sheet" key={language}>
          <Mountains />
          <canvas width="1380" height="1530" role="img" aria-label={[note.title, ...note.reasons.map(lines => lines.join(' ')), note.closing.join(' '), 'Zakaria Oumghar'].join(' ')} />
          <PaperKnot />
          <InkQuill />
        </div>
        <BusinessCard email={email} link={link} />
      </aside>
      <button type="button" className="ink-playback" aria-label={label} title={label} onClick={toggle}>
        {state === 'landed' ? <RotateCcw /> : state === 'paused' ? <Play /> : <Pause />}
      </button>
    </div>
  );
}
