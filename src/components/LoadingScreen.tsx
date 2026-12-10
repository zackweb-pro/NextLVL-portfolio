import { useLanguage } from '../language';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LottieLight } from 'lottie-react';
import '../styles/LoadingScreen.css';

type LoadingScreenProps = { onComplete: () => void };

const ANIMATION_PATH = '/assets/logo-animation/zackweb-animation.json';

const LoadingScreen = ({ onComplete }: LoadingScreenProps) => {
  const { t } = useLanguage();
  const [isExiting, setIsExiting] = useState(false);
  const hasCompleted = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finishLoading = useCallback(() => {
    if (hasCompleted.current) return;

    hasCompleted.current = true;
    setIsExiting(true);
    exitTimer.current = setTimeout(onComplete, 650);
  }, [onComplete]);

  const subscriptions = useMemo(
    () => ({
      complete: finishLoading,
      error: finishLoading,
    }),
    [finishLoading],
  );

  useEffect(
    () => () => {
      if (exitTimer.current) clearTimeout(exitTimer.current);
    },
    [],
  );

  return (
    <div
      className={`loader-container ${isExiting ? 'exit-active' : ''}`}
      role="status"
      aria-label={t('Loading Zackweb portfolio')}
    >
      <svg className="loader-filter-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="loader-dark-ink" colorInterpolationFilters="sRGB">
            {/* Bright pixels become transparent. Keep the source alpha for empty frames. */}
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.24 -0.80 -0.08 0 1.06"
              result="inkMask"
            />
            <feComposite in="inkMask" in2="SourceAlpha" operator="in" result="visibleInk" />
            <feFlood className="loader-dark-ink-color" result="themeInk" />
            <feComposite in="themeInk" in2="visibleInk" operator="in" />
          </filter>
        </defs>
      </svg>
      <div className="logo-animation-frame">
        <LottieLight
          src={ANIMATION_PATH}
          autoplay
          loop={false}
          subscriptions={subscriptions}
          className="logo-lottie"
        />
        <div className="watermark-cover" aria-hidden="true" />
      </div>
      <span className="loader-label">{t('Loading portfolio')}</span>
    </div>
  );
};

export default LoadingScreen;
