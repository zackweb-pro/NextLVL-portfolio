const unit = (n: number) => Math.max(0, Math.min(n, 1));
const ease = (n: number) => unit(n) ** 2 * (3 - 2 * unit(n));

export function runTypewriter(stage: HTMLElement, stack: HTMLElement, progress: number, finish: () => void) {
  const page = stage.querySelector<HTMLElement>('.machine-page')!;
  const keys = new Map(Array.from(stage.querySelectorAll<SVGGElement>('[data-key]'), key => [key.dataset.key, key]));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const typing = 5500;
  const duration = typing + 1780;
  let end = 0;
  const lines = Array.from(page.querySelectorAll<SVGTextElement>('[data-type]'), element => {
    const text = element.textContent || '';
    const x = element.x.baseVal[0].value;
    const y = element.y.baseVal[0].value;
    const pitch = parseFloat(getComputedStyle(element).fontSize) * .6;
    const start = end + 165;
    const beat = y < 70 ? 58 : 23;
    end = start + text.length * beat;
    return { element, text, x, y, pitch, start, end, beat };
  });
  let priorKey: SVGGElement | undefined;

  function render(elapsed: number) {
    // Both translations use the same clock, including when switching mid-print.
    const time = unit(elapsed / typing) * end;
    const after = elapsed - typing;
    const lineIndex = lines.findIndex(line => line.end >= time);
    const line = lines[lineIndex];
    const previous = lines[lineIndex - 1];
    const step = Math.max(0, (time - line.start) / line.beat);
    const column = Math.min(line.text.length, Math.floor(step));
    const returning = ease(1 + (time - line.start) / 165);
    const char = line.text[column]?.normalize('NFD')[0].toUpperCase();
    const key = step && after < 0 ? keys.get(char) : undefined;
    if (priorKey !== key) {
      priorKey?.removeAttribute('data-down');
      key?.setAttribute('data-down', '');
      priorKey = key;
    }
    for (const row of lines) {
      const visible = time >= row.end ? row.text : row === line ? row.text.slice(0, column) : '';
      if (row.element.textContent !== visible) row.element.textContent = visible;
    }

    // The brass bar crosses the 720 × 810 stage at y=386. Feed each line
    // up just past it while the carriage advances and returns with the sheet.
    const lastX = previous ? previous.x + previous.text.length * previous.pitch : 180;
    const printX = line.x + column * line.pitch;
    const head = lastX + (printX - lastX) * returning;
    const shift = (180 - head) * .19 * (1 - ease(after / 230));
    const baseline = previous ? previous.y + (line.y - previous.y) * returning : line.y;
    const feed = (368 - baseline) * (1 - ease(after / 240));
    stage.style.setProperty('--travel', `${shift / 7.2}%`);

    const rip = ease((after - 450) / 390);
    const fly = ease((after - 840) / 940);
    const lift = Math.sin(Math.PI * fly);
    const bend = Math.sin(rip * Math.PI);
    const angle = (-5 * rip - 5 * bend) * (1 - fly) + 2 * fly + 9 * lift;
    let dx = 0, dy = 0, zoom = 1;
    if (fly) {
      // On narrow layouts the destination moves below the keyboard.
      const origin = stage.getBoundingClientRect();
      const dest = stack.getBoundingClientRect();
      dx = (dest.x + dest.width / 2 - origin.x - origin.width / 2) * fly;
      dy = (dest.y + dest.height / 2 - origin.y - 190 * origin.width / 720) * fly;
      zoom += (stack.offsetWidth / (origin.width / 2) - 1) * fly;
    }
    const x = shift - 15 * rip * (1 - fly) + 45 * lift;
    // Peel from the right, keeping the left corner against the guide until release.
    const y = feed - (34 * rip + 12 * bend) * (1 - fly) - 52 * lift;
    page.style.transform = `translate(${dx}px, ${dy}px) translate(${x / 3.6}%, ${y / 3.8}%) rotate(${angle}deg) scale(${zoom + lift * .09}) skewX(${bend * -3}deg)`;
    page.style.clipPath = `inset(0 0 ${feed / 3.8}% 0)`;
    stage.toggleAttribute('data-delivering', rip > 0);
  }

  let paused = false;
  let last = 0;
  let elapsed = progress * duration;
  let request = 0;
  const visible = new Set<Element>();
  function tick(now: number) {
    if (last) elapsed += Math.min(64, now - last);
    last = now;
    if (elapsed >= duration) return finish();
    render(elapsed);
    request = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = 0;
    if (motion.matches) finish();
    else if (visible.size && !paused && !document.hidden) request = requestAnimationFrame(tick);
  }
  render(elapsed);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  });
  observer.observe(stage);
  observer.observe(stack);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return {
    pause(value: boolean) { paused = value; sync(); },
    dispose() {
      for (const row of lines) row.element.textContent = row.text;
      priorKey?.removeAttribute('data-down');
      stage.removeAttribute('data-delivering');
      stage.style.removeProperty('--travel');
      observer.disconnect();
      cancelAnimationFrame(request);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      return unit(elapsed / duration);
    },
  };
}
