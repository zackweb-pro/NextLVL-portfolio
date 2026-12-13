import { useEffect, useLayoutEffect, useRef } from 'react';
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
    const timer = window.setTimeout(onReveal, 1510);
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
    let flight: Animation | undefined;
    if (source && target?.animate && atHome && window.scrollY < 12) {
      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (from.width && to.width) {
        // Move the real header image so its final position follows the responsive layout.
        flight = target.animate([
          { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` },
          { transform: 'none' },
        ], { duration: 700, easing: 'cubic-bezier(.46,.02,.14,1)', fill: 'both' });
        source.style.visibility = 'hidden';
      }
    }
    const timer = window.setTimeout(onComplete, 710);
    return () => {
      window.clearTimeout(timer);
      flight?.cancel();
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
            {signatureLetters.map(({ shape, x }, index) => (
              <g key={x} transform={`translate(${x} 318)`}>
                <path d={shape} fillRule="evenodd" style={{ animationDelay: `${550 + index * 45}ms` }} />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
