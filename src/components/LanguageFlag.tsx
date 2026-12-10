import { useEffect, useRef, useState } from 'react';
import { useLanguage, type Language } from '../language';
import { preloadElectrician } from './lampElectrician';
import { drawLanguageFlag, FLAG_PLANTED, FLAG_SCENE_END } from './languageFlagScene';
import '../styles/LanguageFlag.css';

export default function LanguageFlag({ onChange }: { onChange: (language: Language) => void }) {
  const { language, t } = useLanguage();
  const [running, setRunning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const deadline = useRef(0);
  const active = useRef(false);

  useEffect(() => () => {
    active.current = false;
    cancelAnimationFrame(frame.current);
    window.clearTimeout(deadline.current);
  }, []);

  function prime() {
    void preloadElectrician().catch(() => {});
  }

  function switchLanguage() {
    if (active.current) return;
    const target = language === 'en' ? 'fr' : 'en';
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onChange(target);
      return;
    }

    active.current = true;
    let committed = false;
    let finished = false;
    function commit() {
      if (committed) return;
      committed = true;
      onChange(target);
    }
    function finish() {
      if (finished || !active.current) return;
      finished = true;
      active.current = false;
      window.clearTimeout(deadline.current);
      commit();
      setRunning(false);
    }

    deadline.current = window.setTimeout(finish, 900);
    void preloadElectrician().then(sprite => {
      if (finished || !active.current) return;
      window.clearTimeout(deadline.current);
      const dpr = Math.max(2, Math.min(devicePixelRatio || 1, 3));
      canvas.width = 246 * dpr;
      canvas.height = 108 * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setRunning(true);
      let start: number | undefined;
      function tick(now: number) {
        if (!active.current || !ctx) return;
        start ??= now;
        const elapsed = Math.min(now - start, FLAG_SCENE_END);
        drawLanguageFlag(ctx, sprite, target, elapsed);
        if (elapsed >= FLAG_PLANTED) commit();
        if (elapsed === FLAG_SCENE_END) finish();
        else frame.current = requestAnimationFrame(tick);
      }
      frame.current = requestAnimationFrame(tick);
    }).catch(finish);
  }

  return (
    <div className="language-flag" data-planting={running || undefined}>
      <canvas className="language-flag-scene" ref={canvasRef} width="246" height="108" aria-hidden="true" />
      <button type="button" className="language-flag-button" aria-disabled={running}
        aria-label={t('Switch to French', 'Passer en anglais')} onPointerEnter={prime} onFocus={prime} onClick={switchLanguage}>
        <span className="language-flag-pole" aria-hidden="true" />
        <span className="language-flag-fabric" data-language={language} aria-hidden="true" />
        <span className="language-flag-code" aria-hidden="true">{language.toUpperCase()}</span>
      </button>
      <span className="language-flag-status" role="status">{t('English selected', 'Français sélectionné')}</span>
    </div>
  );
}
