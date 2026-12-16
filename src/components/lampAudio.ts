// A dry impact excites a few short-lived resonances in the wood and brass.
// Keep these sounds local and brief, with no network request on first pull.
function sample(ctx: AudioContext, duration: number, modes: number[][]) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let noise = 0, low = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate;
    const previous = noise;
    noise += (Math.random() * 2 - 1 - noise) * .36;
    low += (noise - low) * .19;
    let value = 0;
    if (modes.length) {
      value = (noise + previous) * .55 * Math.exp(-t * 420) + low * 1.05 * Math.exp(-t * 120);
      for (const [hz, level, decay] of modes) {
        value += Math.sin(2 * Math.PI * hz * t) * level * Math.exp(-t * decay);
      }
    } else {
      // Overlapping grains of filtered noise give the braid a continuous rasp.
      const fiber = .75 + .25 * Math.sin(2 * Math.PI * 85 * t);
      value = (low + noise * .18) * fiber * Math.sin(Math.PI * t / duration) ** 2;
    }
    data[i] = Math.tanh(value) * Math.min(1, t * 4800, (duration - t) * 400);
  }
  return buffer;
}

export function createLampAudio() {
  const ctx = new AudioContext({ latencyHint: 'interactive' });
  const cord = sample(ctx, .075, []);
  const wood = sample(ctx, .095, [[176, .52, 82], [343, .31, 106], [694, .2, 145], [1240, .17, 245]]);
  const catchClick = sample(ctx, .12, [[783, .29, 175], [2130, .16, 132], [3570, .085, 109]]);
  let lastRub = -1;

  function play(buffer: AudioBuffer, volume: number, pitch: number, delay = 0) {
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = pitch * (.97 + Math.random() * .06);
    gain.gain.value = volume;
    source.connect(gain).connect(ctx.destination);
    source.start(ctx.currentTime + delay);
  }

  return {
    wake() {
      if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    },
    rub(speed: number) {
      if (ctx.currentTime - lastRub < .026 || speed < 10) return;
      lastRub = ctx.currentTime;
      const amount = Math.min(1, speed / 480);
      play(cord, .013 + amount * .035, .66 + amount * .42);
    },
    latch() {
      play(catchClick, .105, 1.12);
      play(wood, .09, 1.32, .008);
    },
    switchLamp(on: boolean) {
      play(wood, .22, on ? 1.08 : .91);
      play(catchClick, .15, on ? 1 : .84, .014);
      play(wood, .058, 1.18, .027);
      play(cord, .038, 1.06, .016);
    },
    returnStop(strength: number) {
      play(wood, .105 * strength, .82);
      play(catchClick, .055 * strength, .73, .009);
    },
    dispose() { void ctx.close().catch(() => {}); },
  };
}
