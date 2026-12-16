const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));

// All strands start inside the 5px brass ferrule. Keep length, shade and curl
// stable between frames so the thread highlights travel with the tassel.
const silk = ['#351a0e', '#542912', '#7a4224', '#46200e', '#a35d32', '#562b17', '#d49459'];
const strands = Array.from({ length: 84 }, (_, i) => {
  const side = (i * 37 % 83) / 41 - 1;
  return {
    side,
    length: 31.5 - 1.8 * side * side + Math.sin(i * 17) * 1.35,
    curl: Math.sin(i * 7.3),
    color: i < 42 ? silk[i % 4] : silk[i % silk.length],
    width: i < 42 ? 1.05 : .25 + (i % 4) * .07,
  };
});

function makeTassel(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  ctx.setTransform(3, 0, 0, 3, 114, 3);
  ctx.lineCap = 'round';
  canvas.dataset.ready = '';
  return (bend: number, lift: number, spread: number) => {
    ctx.clearRect(-38, -1, 76, 44);
    for (const { side, length, curl, color, width } of strands) {
      const root = side * 2;
      const tip = -2.4 + side * (6.7 + spread) + bend * (1 + .09 * curl);
      const height = length + lift * (1 + .18 * curl) - (tip - root) ** 2 / 70;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(root, 0);
      ctx.bezierCurveTo(root + curl * .4, 9, root + (tip - root) * .55 + curl, height * .7, tip, height);
      ctx.stroke();
    }
  };
}

export function createLampMotion(pull: HTMLElement, canvas: HTMLCanvasElement, onStop: (strength: number) => void) {
  const draw = makeTassel(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let angle = 0, extension = 0, angularSpeed = 0, speed = 0;
  let tilt = 0, tiltSpeed = 0, bend = 0, bendSpeed = 0, spread = 0;
  let held = false, gripDepth = 0, impact = 0;
  let frame = 0, previous = 0, lastInput = 0;

  function paint() {
    pull.style.transform = `rotate(${-angle}rad)`;
    pull.style.setProperty('--extension', `${extension}px`);
    pull.style.setProperty('--tilt', `${tilt}rad`);
    draw(bend, clamp(-speed * .004, 2), spread);
  }

  function rest() {
    if (!held) angle = extension = 0;
    speed = angularSpeed = tilt = tiltSpeed = bend = bendSpeed = spread = impact = 0;
    paint();
  }

  // The tag hangs from the bead. The silk trails that joint, fans out as the
  // cord recoils, and gathers when held near the tips.
  function step(dt: number) {
    if (!held) {
      angularSpeed -= (145 * Math.sin(angle) + 7.6 * angularSpeed) * dt;
      angle += angularSpeed * dt;
      speed -= (760 * extension + 34 * speed) * dt;
      extension += speed * dt;
      if (extension < 0) {
        if (impact) onStop(impact);
        impact = 0;
        extension = 0;
        speed *= -.32;
      }
    } else {
      angularSpeed *= Math.exp(-24 * dt);
      speed *= Math.exp(-24 * dt);
    }
    const lag = held ? 1 - gripDepth : 1;
    const targetTilt = clamp((angle * .42 + angularSpeed * .039) * lag, .38);
    tiltSpeed += ((targetTilt - tilt) * 430 - tiltSpeed * 15) * dt;
    tilt += tiltSpeed * dt;
    const targetBend = clamp(((tilt - angle) * 19 - (angularSpeed - tiltSpeed) * 2.4) * lag, 14);
    bendSpeed += ((targetBend - bend) * 540 - bendSpeed * 13) * dt;
    bend = clamp(bend + bendSpeed * dt, 16);
    const fan = held ? -gripDepth * 3.4 : Math.min(4.8, Math.abs(speed) * .009 + Math.abs(angularSpeed) * .42);
    spread += (fan - spread) * (1 - Math.exp(-23 * dt));
  }

  function animate(now: number) {
    frame = 0;
    if (reduced.matches || (!held && now - lastInput > 1700)) {
      rest();
      return;
    }
    // Substeps keep the fast spring stable across slow frames and view transitions.
    let elapsed = Math.min((now - previous) / 1000, .064);
    previous = now;
    while (elapsed > 0) {
      const dt = Math.min(elapsed, 1 / 120);
      step(dt);
      elapsed -= dt;
    }
    paint();
    if (!held || now - lastInput < 750) frame = requestAnimationFrame(animate);
  }

  function wake() {
    lastInput = performance.now();
    if (!frame && !reduced.matches) {
      previous = lastInput;
      frame = requestAnimationFrame(animate);
    }
  }

  rest();
  return {
    hold(radius: number) {
      held = true;
      impact = angularSpeed = speed = 0;
      gripDepth = Math.min(1, Math.max(0, (radius - extension - 43) / 35));
      wake();
      return { angle, extension };
    },
    move(nextAngle: number, nextExtension: number) {
      const dt = Math.max(8, performance.now() - lastInput) / 1000;
      angularSpeed = clamp((nextAngle - angle) / dt, 9);
      speed = clamp((nextExtension - extension) / dt, 680);
      angle = nextAngle;
      extension = nextExtension;
      wake();
      paint();
    },
    release(tap: boolean, cancelled = false) {
      held = false;
      impact = cancelled ? 0 : tap ? .7 : Math.min(1, extension / 32);
      if (tap) {
        speed = 990;
        angularSpeed = 1.55;
      } else {
        speed = clamp(speed * .24, 120);
        angularSpeed = clamp(angularSpeed * .55, 4);
      }
      bendSpeed += 115 * impact;
      if (reduced.matches) rest();
      else wake();
    },
    nudge(direction: number) {
      if (reduced.matches) return;
      if (!held) angularSpeed += direction * .6;
      tiltSpeed += direction * 1.2;
      bendSpeed -= direction * 83;
      wake();
    },
    dispose() { cancelAnimationFrame(frame); },
  };
}
