import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Check, Scissors } from 'lucide-react';
import { useLanguage } from '../language';
import '../styles/BusinessCard.css';

type Total = { count: number; local?: boolean };
type Props = { link: RefObject<HTMLAnchorElement | null>; email: string };

export default function BusinessCard({ link, email }: Props) {
  const { t, language } = useLanguage();
  const [total, setTotal] = useState<Total | null>(null);
  const [taken, setTaken] = useState(false);
  const drag = useRef<{ y: number; id: number } | null>(null);
  const cancel = useRef(false);
  const lock = useRef(0);
  const title = t('Software engineer', 'Ingénieur logiciel');

  async function getTotal(id?: string) {
    const options = id ? { method: 'POST', headers: { 'X-Card-Tear': id }, keepalive: true } : {};
    const response = await fetch('/api/card-tears', options);
    if (!response.ok) throw new Error('Card count unavailable');
    const data: Total = await response.json();
    if (Number.isSafeInteger(data.count) && data.count >= 0) {
      setTotal(old => old && old.count > data.count ? old : data);
    }
  }

  useEffect(() => {
    const card = link.current;
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void getTotal().catch(() => {});
    });
    observer.observe(card);
    return () => {
      observer.disconnect();
      window.clearTimeout(lock.current);
    };
  }, [link]);

  function release(event: PointerEvent<HTMLAnchorElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    drag.current = null;
    const card = event.currentTarget;
    card.style.removeProperty('--pull');
    card.removeAttribute('data-pulling');
    const delta = event.clientY - start.y;
    cancel.current = event.type === 'pointercancel' || (Math.abs(delta) > 7 && delta < 34);
    if (!cancel.current && delta >= 34) card.click();
  }

  return (
    <div className="card-dispenser">
      <div className="card-slot">
        <span className="card-stamp" aria-hidden="true"><Check size={18} /> {t('Thank you!', 'Merci !')}</span>
        <a ref={link} download={`Zakaria-Oumghar-${language}.png`} draggable={false}
          className="business-card" data-taken={taken}
          href={`/assets/zakaria-oumghar-${language}.png`}
          aria-label={t('Tear off and save Zakaria’s business card (PNG)', 'Détacher et enregistrer la carte de visite de Zakaria (PNG)')}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0 || lock.current) return;
            cancel.current = false;
            drag.current = { id: event.pointerId, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const start = drag.current;
            if (start?.id !== event.pointerId) return;
            const pull = Math.min(1, Math.max(0, (event.clientY - start.y) / 48));
            event.currentTarget.dataset.pulling = '';
            event.currentTarget.style.setProperty('--pull', String(pull));
          }}
          onPointerUp={release} onPointerCancel={release}
          onClick={event => {
            if (lock.current || (cancel.current && event.detail > 0)) {
              event.preventDefault();
              return;
            }
            setTaken(true);
            lock.current = window.setTimeout(() => {
              setTaken(false);
              lock.current = 0;
            }, 1650);
            // A lost response can be retried without recording another tear.
            const id = crypto.randomUUID();
            void getTotal(id).catch(() => getTotal(id)).catch(() => {});
          }}>
          <span className="card-instruction"><Scissors size={14} />{t('Tear off & save', 'Détacher et enregistrer')} · PNG</span>
          <span className="card-identity">
            <span><strong>Zakaria Oumghar</strong><small>{title}</small></span>
            <img src="/assets/zackweb-mark.webp" alt="" width="58" height="33" />
          </span>
          <span className="card-address">{email}</span>
        </a>
      </div>
      <span className="card-total" role="status">
        {taken && t('Card requested', 'Carte demandée')}
        {!taken && total && <>
          {total.local && 'Local · '}{total.count.toLocaleString(language)}{' '}
          {total.count === 1 ? t('card taken', 'carte détachée') : t('cards taken', 'cartes détachées')}
        </>}
      </span>
    </div>
  );
}
