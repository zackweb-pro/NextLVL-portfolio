import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLanguage } from '../language';
import BusinessCard from './BusinessCard';
import Typewriter from './Typewriter';
import { runTypewriter } from './typewriterMotion';
import '../styles/ContactStation.css';

function Note() {
  const { t, language } = useLanguage();
  const items = [
    t('You need an engineer.', 'Il vous faut un ingénieur.'),
    t('I need money.', 'J’ai besoin d’argent.'),
    t('I fix problems. Occasionally ones I created.', 'Je règle les problèmes. Parfois même ceux que j’ai créés.'),
    t('My overthinking is finally a business asset.', 'À force de trop réfléchir, j’ai fini par en faire une compétence facturable.'),
  ];
  const postscript = t('Sounds like a mutually beneficial arrangement.', 'On dirait que ça nous arrange tous les deux.');
  const french = language === 'fr';
  let y = 83;
  const lines = items.flatMap((item, index) => {
    const rows: string[] = [];
    for (const word of item.split(' ')) {
      if (!rows.length || rows.at(-1)!.length + word.length >= 29) rows.push(word);
      else rows[rows.length - 1] += ' ' + word;
    }
    y += french ? 9 : 16;
    return rows.map((row, i) => {
      const baseline = y;
      y += french ? 18 : 21;
      return <text key={index + '-' + i} x="20" y={baseline} data-type="" xmlSpace="preserve">{i === 0 ? '[x] ' : '    '}{row}</text>;
    });
  });

  return (
    <svg className="typed-note" viewBox="0 0 360 380" role="img"
      aria-label={[t('Why hire me?', 'Pourquoi moi ?'), ...items, postscript].join(' ')}>
      <path d="M19 70H341M19 297H341" stroke="#b98b53" strokeDasharray="4 4" />
      <text data-type="" x={french ? 71 : 86} y="53" fontWeight="bold" fontSize="26" fill="#6d351d">{t('Why hire me?', 'Pourquoi moi ?')}</text>
      {lines}
      <g fontSize="15.5" fontStyle="italic" fill="#683d23">
        <text data-type="" x="21" y="325">{t('Sounds like a mutually', 'On dirait que ça nous arrange')}</text>
        <text data-type="" x="21" y="346">{t('beneficial arrangement.', 'tous les deux.')}</text>
      </g>
    </svg>
  );
}

export default function ContactStation({ email, link }: { email: string; link: RefObject<HTMLAnchorElement | null> }) {
  const { language, t } = useLanguage();
  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const playback = useRef<ReturnType<typeof runTypewriter> | null>(null);
  const progress = useRef(0);
  const [delivered, setDelivered] = useState(false);
  const [paused, setPaused] = useState(false);

  useLayoutEffect(() => {
    if (delivered || !stage.current || !stack.current) return;
    const animation = runTypewriter(stage.current, stack.current, progress.current, () => setDelivered(true));
    playback.current = animation;
    return () => {
      progress.current = animation.dispose();
      playback.current = null;
    };
  }, [language, delivered]);
  useLayoutEffect(() => playback.current?.pause(paused), [paused, language]);

  const label = paused ? t('Resume typing', 'Reprendre la frappe') : t('Pause typing', 'Suspendre la frappe');
  return (
    <>
      <div className="contact-machine" ref={stage} data-finished={delivered}>
        {!delivered && <div className="machine-page" aria-hidden="true" key={language}><Note /></div>}
        <Typewriter />
        {!delivered && <button className="machine-key" type="button" aria-label={label} title={label} onClick={() => setPaused(!paused)}>
          {paused ? <Play /> : <Pause />}
        </button>}
      </div>
      <aside className="contact-memo" data-landed={delivered}>
        <div className="contact-sheet" ref={stack}>
          <Note />
          <i className="contact-clip" aria-hidden="true" />
        </div>
        <BusinessCard email={email} link={link} />
      </aside>
    </>
  );
}
