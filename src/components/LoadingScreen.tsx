import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { signatureLetters } from '../assets/signaturePaths';
import { useLanguage } from '../language';
import '../styles/LoadingScreen.css';

type LoadingScreenProps = {
  landing: boolean;
  onReveal: () => void;
  onComplete: () => void;
};

export default function LoadingScreen({ landing, onReveal, onComplete }: LoadingScreenProps) {
  const { t } = useLanguage();
  const sourceMark = useRef<SVGImageElement>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const respectMotion = () => { if (preference.matches) onComplete(); };
    respectMotion();
    preference.addEventListener('change', respectMotion);
    const timer = window.setTimeout(onReveal, 1780);
    return () => {
      window.clearTimeout(timer);
      preference.removeEventListener('change', respectMotion);
    };
  }, [onReveal, onComplete]);

  useLayoutEffect(() => {
    if (!landing) return;
    const source = sourceMark.current;
    const target = document.querySelector<HTMLImageElement>('.persistent-logo-mark > img');
    const atHome = !window.location.hash || window.location.hash === '#home';
    const flight: Animation[] = [];
    if (source && target?.animate && atHome && window.scrollY < 12) {
      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (from.width && to.width) {
        // Move the real header image so its final position follows the responsive layout.
        // Lead with the lift, then let the horizontal motion catch up along an arc.
        flight.push(target.animate([
          { translate: `${from.left - to.left}px 0` }, { translate: '0px 0' },
        ], { duration: 700, easing: 'cubic-bezier(.46,.02,.18,1)', fill: 'both' }));
        flight.push(target.animate([
          { transform: `translateY(${from.top - to.top}px) scale(${from.width / to.width})` },
          { transform: 'none' },
        ], { duration: 700, easing: 'cubic-bezier(.28,.1,.17,1)', fill: 'both' }));
        source.style.visibility = 'hidden';
      }
    }
    const timer = window.setTimeout(onComplete, 710);
    return () => {
      window.clearTimeout(timer);
      flight.forEach(animation => animation.cancel());
      if (source) source.style.removeProperty('visibility');
    };
  }, [landing, onComplete]);

  return (
    <div className="loader-container" role="status" aria-label={t('Loading Zackweb portfolio')}>
      <div className="signature-paper" aria-hidden="true" />
      <svg className="signature-stage" viewBox="72 224 1280 280" aria-hidden="true" focusable="false">
        <g className="signature-compose">
          <image ref={sourceMark} className="signature-mark" href="/assets/zackweb-mark.webp"
            x="174" y="310" width="166" height="93.375" />
          <g className="signature-letters">
            {signatureLetters.map(({ shape, nib, x }) => (
              <g key={x} transform={`translate(${x} 318)`}
                style={{ '--pen-delay': `${500 + x - 340}ms` } as CSSProperties}>
                <mask id={`signature-nib-${x}`} maskUnits="userSpaceOnUse" x="-12" y="-12" width="150" height="135">
                  <path className="signature-nib" d={nib} pathLength="1" />
                </mask>
                <path className="signature-ink" d={shape} fillRule="evenodd" mask={`url(#signature-nib-${x})`} />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
