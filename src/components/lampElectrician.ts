// All scene coordinates are relative to the ceiling fitting. The feet, hands,
// screwdriver and ladder share this coordinate system, including during a resize.
export const repairBeats = [
  { name: 'broken', ms: 420, stillMs: 160 },
  { name: 'walking-in', ms: 2680, stillMs: 280 },
  { name: 'setting-down', ms: 960, stillMs: 240 },
  { name: 'climbing', ms: 2020, stillMs: 350 },
  { name: 'working', ms: 1840, stillMs: 500 },
  { name: 'checking', ms: 460, stillMs: 200 },
  { name: 'staring', ms: 1580, stillMs: 1040 },
  { name: 'descending', ms: 1900, stillMs: 350 },
  { name: 'packing', ms: 980, stillMs: 240 },
  { name: 'walking-out', ms: 2480, stillMs: 280 },
] as const;
type Beat = typeof repairBeats[number]['name'];
export type RepairPhase = Beat | 'idle';
export type Point = { x: number; y: number };
type Feet = [Point, Point];
type Pen = CanvasRenderingContext2D;
const ground = 211;
const hinge = { x: 50, y: 116 };
const home = { x: 88, y: ground };
const top = { x: 54, y: ground - 84 };
const approach = { x: -186, y: ground };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const unit = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => { const t = unit(n); return t * t * (3 - 2 * t); };
const between = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
let sheet: Promise<HTMLImageElement> | undefined;
export function preloadElectrician() {
  if (!sheet) {
    const image = new Image();
    image.src = '/assets/lamp-electrician.webp';
    sheet = image.decode().then(() => image).catch(error => { sheet = undefined; throw error; });
  }
  return sheet;
}

// One paw stays planted while the other swings. The last step brings both
// paws onto the same rung before the cat reaches for his tool.
export function footfalls(start: Point, end: Point, strides: number, time: number, lift: number): Feet {
  const step = Math.min(strides, Math.floor(time * (strides + 1)));
  const u = unit(time * (strides + 1) - step);
  function paw(side: number) {
    const last = Math.max(0, step - (step + 1 - side) % 2);
    const point = between(start, end, Math.min(last, strides) / strides);
    if (step % 2 === side) {
      const next = between(start, end, Math.min(step + 1, strides) / strides);
      point.x = mix(point.x, next.x, smooth(u));
      point.y = mix(point.y, next.y, smooth(u)) - Math.sin(Math.PI * u) * lift;
    }
    point.x += side ? 3 : -3;
    return point;
  }
  return [paw(0), paw(1)];
}

function plank(ctx: Pen, a: Point, b: Point, width: number, face: string) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  ctx.fillStyle = '#5a3925';
  ctx.fillRect(0, -width / 2, length, width);
  ctx.fillStyle = face;
  ctx.fillRect(.5, -width / 2 + .5, length - 1, width - 1.6);
  ctx.fillStyle = '#e3bf8a';
  ctx.fillRect(1, -width / 2 + .55, length - 2, .65);
  ctx.fillStyle = '#724729';
  ctx.fillRect(length * .12, .15, length * .52, .45);
  ctx.restore();
}

function ladder(ctx: Pen, position: Point, angle: number, spread: number) {
  ctx.save();
  ctx.translate(position.x, position.y);
  ctx.rotate(angle);
  const rear = -32 * spread - 2;
  const front = 34 * spread + 2;
  for (const side of [-10, 10]) {
    plank(ctx, { x: side, y: 0 }, { x: side + rear, y: 95 }, 4.4, '#916c49');
  }
  plank(ctx, { x: rear * .68 - 10, y: 65 }, { x: rear * .68 + 10, y: 65 }, 3.5, '#96734f');
  plank(ctx, { x: rear * .53 + 10, y: 50 }, { x: front * .57 + 10, y: 54 }, 1.9, '#b6a079');
  for (const side of [-10, 10]) {
    plank(ctx, { x: side, y: 0 }, { x: side + front, y: 95 }, 5, '#b08454');
  }
  for (let rung = 1; rung <= 4; rung++) {
    const y = ground - rung * 21 - hinge.y;
    const x = front * y / 95;
    plank(ctx, { x: x - 12, y: y + 1.6 }, { x: x + 12, y: y + 1.6 }, 4.2, '#d1a575');
  }
  plank(ctx, { x: -13, y: 0 }, { x: 13, y: 0 }, 5.5, '#bc9566');
  for (const x of [-10, 10]) {
    ctx.fillStyle = '#664730'; ctx.beginPath(); ctx.arc(x, .7, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#efcf8c'; ctx.beginPath(); ctx.arc(x - .2, .3, .85, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function ledge(ctx: Pen, reveal: number) {
  const end = mix(-175, 145, smooth(reveal));
  const wood = ctx.createLinearGradient(0, ground, 0, ground + 5);
  wood.addColorStop(0, '#d2ad79'); wood.addColorStop(.4, '#a57a4c'); wood.addColorStop(.6, '#65452e'); wood.addColorStop(1, '#916c49');
  ctx.fillStyle = wood;
  ctx.beginPath(); ctx.roundRect(-176, ground, end + 176, 5, 2); ctx.fill();
  ctx.fillStyle = '#896341';
  ctx.beginPath(); ctx.moveTo(end - 6, ground + 5); ctx.lineTo(end - 26, ground + 12);
  ctx.lineTo(end - 29, ground + 5); ctx.fill();
}

// Each atlas cell is tightly registered at its joint, so rotating a limb
// keeps its sleeve attached and places the paw on the requested contact point.
function part(ctx: Pen, sprite: HTMLImageElement, index: number, x: number, y: number, width: number, height: number) {
  ctx.drawImage(sprite, (index % 3) * 192 + 2, Math.floor(index / 3) * 192 + 2, 188, 188, x, y, width, height);
}
function limb(ctx: Pen, sprite: HTMLImageElement, index: number, from: Point, to: Point, width: number, pivot = .5) {
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(to.y - from.y, to.x - from.x) - Math.PI / 2);
  part(ctx, sprite, index, -width * pivot, -3, width, Math.hypot(to.x - from.x, to.y - from.y) + 4);
  ctx.restore();
}
function arm(ctx: Pen, sprite: HTMLImageElement, shoulder: Point, paw: Point) {
  const dx = paw.x - shoulder.x, dy = paw.y - shoulder.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.sqrt(Math.max(0, 15 ** 2 - (d / 2) ** 2));
  const elbow = { x: (paw.x + shoulder.x) / 2 - dy * bend / d, y: (paw.y + shoulder.y) / 2 + dx * bend / d };
  // The cream sleeve and striped forearm meet at the elbow. Flexing here
  // preserves the paw's size even when the load is held tight to his chest.
  function segment(a: Point, b: Point, start: number, rows: number, width: number) {
    ctx.save(); ctx.translate(a.x, a.y);
    ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2);
    ctx.drawImage(sprite, 2, 194 + start, 188, rows, -width / 2, -2.7, width, Math.hypot(b.x - a.x, b.y - a.y) + 4);
    ctx.restore();
  }
  segment(elbow, paw, 79, 109, 9.5);
  segment(shoulder, elbow, 0, 92, 10.5);
}
function leg(ctx: Pen, sprite: HTMLImageElement, hip: Point, foot: Point) {
  const dx = foot.x - hip.x, dy = foot.y - hip.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.sqrt(Math.max(2, 17.5 ** 2 - (d / 2) ** 2));
  const knee = { x: (hip.x + foot.x) / 2 + dy / d * bend, y: (hip.y + foot.y) / 2 - dx / d * bend };
  limb(ctx, sprite, 5, knee, foot, 10, .32);
  limb(ctx, sprite, 4, hip, knee, 10.5);
}

type Outfit = 'fr' | 'en';

function drawCoat(ctx: Pen, outfit: Outfit, lean: number) {
  ctx.save();
  ctx.translate(lean, -22);
  ctx.beginPath();
  ctx.moveTo(-9, -10); ctx.quadraticCurveTo(-13, -4, -10, 14);
  ctx.quadraticCurveTo(0, 17, 10, 13); ctx.lineTo(11, 0);
  ctx.quadraticCurveTo(10, -8, 5, -12); ctx.closePath();
  ctx.fillStyle = outfit === 'fr' ? '#273652' : '#66513a';
  ctx.fill();
  ctx.strokeStyle = '#352c27'; ctx.lineWidth = .65; ctx.stroke();
  if (outfit === 'fr') {
    ctx.fillStyle = '#e5d5ae';
    ctx.beginPath(); ctx.moveTo(-4, -11); ctx.lineTo(6, -11); ctx.lineTo(5, 8); ctx.lineTo(-2, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9e3935';
    ctx.fillRect(-6, -13, 12, 4); ctx.fillRect(-11, -8, 4, 3); ctx.fillRect(7, -9, 4, 3);
    ctx.fillStyle = '#c69650';
    for (let y = -5; y < 9; y += 4) {
      ctx.fillRect(-3, y, 1.4, 1.4); ctx.fillRect(4, y, 1.4, 1.4);
    }
  } else {
    ctx.fillStyle = '#e1c7a0';
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(7, -11); ctx.lineTo(0, -2);
    ctx.lineTo(-2, 5); ctx.lineTo(-3, -5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b88d56'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 14); ctx.moveTo(3, 6); ctx.lineTo(8, 5); ctx.stroke();
    ctx.fillStyle = '#b85044';
    ctx.fillRect(-8, 0, 4, 3);
    ctx.fillStyle = '#f4e6cd'; ctx.fillRect(-8, 1, 4, 1); ctx.fillStyle = '#334368'; ctx.fillRect(-8, 0, 1.7, 1.5);
  }
  ctx.restore();
}

function drawHat(ctx: Pen, outfit: Outfit) {
  ctx.save();
  ctx.rotate(outfit === 'fr' ? -.08 : .08);
  const felt = ctx.createLinearGradient(0, -32, 0, -17);
  felt.addColorStop(0, outfit === 'fr' ? '#37415a' : '#aa8053');
  felt.addColorStop(1, outfit === 'fr' ? '#151927' : '#503928');
  ctx.fillStyle = felt;
  if (outfit === 'fr') {
    ctx.beginPath(); ctx.moveTo(-17, -22); ctx.quadraticCurveTo(-12, -24, -8, -32);
    ctx.quadraticCurveTo(0, -39, 8, -31); ctx.quadraticCurveTo(11, -24, 17, -23);
    ctx.quadraticCurveTo(16, -18, 0, -18); ctx.quadraticCurveTo(-15, -17, -17, -22);
    ctx.fill(); ctx.strokeStyle = '#be9860'; ctx.lineWidth = .75; ctx.stroke();
    ctx.beginPath(); ctx.arc(4, -25, 2.5, 0, Math.PI * 2); ctx.fillStyle = '#b2463b'; ctx.fill();
    ctx.beginPath(); ctx.arc(4, -25, 1.65, 0, Math.PI * 2); ctx.fillStyle = '#eae1c6'; ctx.fill();
    ctx.beginPath(); ctx.arc(4, -25, .9, 0, Math.PI * 2); ctx.fillStyle = '#394b82'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(-1, -24, 12.5, 6.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-11, -25, 3, 10);
    ctx.fillStyle = '#342d28'; ctx.fillRect(-11, -23, 22, 2.5);
    for (const x of [1, 9]) {
      ctx.beginPath(); ctx.ellipse(x, -21.7, 4, 2.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#43515a'; ctx.fill(); ctx.strokeStyle = '#d4b085'; ctx.lineWidth = .8; ctx.stroke();
    }
  }
  ctx.restore();
}

type CatPose = {
  feet: Feet; hip: Point; face: number; hand: Point; farHand: Point;
  lean: number; profile: number; headTilt: number; tailSwing: number;
  outfit?: Outfit; tool?: { opacity: number; angle: number };
};

export function drawCat(ctx: Pen, sprite: HTMLImageElement, pose: CatPose) {
  const { feet, hip, face, hand, farHand, lean, profile, headTilt, tailSwing, outfit, tool } = pose;
  const local = (p: Point) => ({ x: (p.x - hip.x) * face, y: p.y - hip.y });
  ctx.save(); ctx.translate(hip.x, hip.y); ctx.scale(face, 1);
  limb(ctx, sprite, 3, { x: 6, y: -26 }, farHand, 8);
  leg(ctx, sprite, { x: 3, y: -2 }, local(feet[1]));
  ctx.save(); ctx.translate(-8, -4); ctx.rotate(tailSwing);
  part(ctx, sprite, 6, -24, -12, 26, 17); ctx.restore();
  leg(ctx, sprite, { x: -3, y: -1 }, local(feet[0]));
  part(ctx, sprite, 2, -12 + lean, -37, 25, 41);
  if (outfit) drawCoat(ctx, outfit, lean);
  ctx.save(); ctx.translate(lean + 1, -33); ctx.rotate(headTilt);
  if (profile < 1) part(ctx, sprite, 0, -15, -29, 30, 33);
  if (profile > 0) { ctx.globalAlpha = profile; part(ctx, sprite, 1, -14.5, -29, 29, 32); }
  if (outfit) { ctx.globalAlpha = 1; drawHat(ctx, outfit); }
  ctx.restore();
  if (tool && tool.opacity > 0) {
    ctx.save(); ctx.translate(hand.x, hand.y); ctx.rotate(tool.angle); ctx.globalAlpha = tool.opacity;
    part(ctx, sprite, 7, -4, -2.8, 30, 6); ctx.restore();
  }
  arm(ctx, sprite, { x: lean - 5, y: -25 }, hand);
  ctx.restore();
}
export function drawRepair(ctx: Pen, sprite: HTMLImageElement, beat: Beat, t: number) {
  ctx.clearRect(-175, 0, 370, 232);
  const entering = beat === 'walking-in', exiting = beat === 'walking-out';
  const setting = beat === 'setting-down', packing = beat === 'packing';
  const climbing = beat === 'climbing', descending = beat === 'descending';
  ledge(ctx, beat === 'broken' ? t : exiting ? (1 - t) / .25 : 1);
  if (beat === 'broken') return;

  let feet: Feet;
  if (entering) feet = footfalls(approach, home, 18, t, 5.8);
  else if (exiting) feet = footfalls(home, approach, 18, t, 6);
  else if (climbing) feet = footfalls(home, top, 4, t, 7);
  else if (descending) feet = footfalls(top, home, 4, t, 6);
  else feet = footfalls(setting || packing ? home : top, setting || packing ? home : top, 1, 1, 0);

  const hip = { x: (feet[0].x + feet[1].x) / 2, y: (feet[0].y + feet[1].y) / 2 - 30 };
  const setup = setting ? t : packing ? 1 - t : entering || exiting ? 0 : 1;
  const face = entering || (setting && t < .25) ? 1 : -1;
  const upright = smooth(setup / .74);
  const spread = smooth((setup - .51) / .49);
  const angle = (1 - upright) * 1.45;
  const carryFacing = setting ? 1 - 2 * smooth((t - .08) / .35) : face;
  const gripOnRail = 10 + spread * 17;
  const grip = { x: mix(hip.x + carryFacing * 17, hinge.x + gripOnRail, upright), y: mix(hip.y - 12, hinge.y + 48, upright) };
  const joint = spread === 1 ? hinge : {
    x: grip.x - Math.cos(angle) * gripOnRail + Math.sin(angle) * 48,
    y: grip.y - Math.sin(angle) * gripOnRail - Math.cos(angle) * 48,
  };
  const carrying = entering || exiting || setting || packing;
  ladder(ctx, joint, angle, spread);

  // Draw the actor in facing-local coordinates. The planted feet and ladder
  // contact above stay in world coordinates when he turns around.
  const local = (p: Point) => ({ x: (p.x - hip.x) * face, y: p.y - hip.y });
  let profile = 0;
  if (beat === 'staring') profile = smooth(t / .16);
  if (descending) profile = 1 - smooth(t / .10);
  if (setting) profile = smooth(1 - Math.abs(t - .25) / .12);
  const stride = entering || exiting ? Math.sin(t * 19 * Math.PI) : Math.sin(t * 5 * Math.PI);
  const tighten = beat === 'working' ? Math.sin(t * Math.PI * 6) * smooth(t / .23) : 0;
  const lean = entering || exiting ? 2 : climbing || descending ? 2.3 : tighten * .8;
  const rest = { x: 14, y: -13 };
  let hand = rest;
  let tool = 0;
  let toolAngle = -.96;
  if (carrying) {
    hand = local(grip);
  } else if (climbing || descending) {
    const up = climbing ? t : 1 - t;
    const reachY = Math.max(hinge.y + 2, hip.y - 31 - 4 * stride);
    const rail = local({ x: hinge.x + 11 + (reachY - hinge.y) * 36 / 95, y: reachY });
    hand = between(local({ x: hinge.x + 27, y: hinge.y + 48 }), rail, smooth(up / .15));
    hand = between(hand, rest, smooth((up - .62) / .38));
    if (descending) tool = 1 - smooth(t / .12);
  } else {
    const reach = beat === 'working' ? smooth(t / .29) : beat === 'checking' ? 1 - smooth(t) : 0;
    tool = beat === 'working' ? smooth(t / .12) : 1;
    toolAngle = mix(-.96, -.86 + tighten * .055, reach);
    // The tip terminates inside the displaced brass fitting.
    const contact = local({ x: 9, y: 30 });
    const length = 26 - tighten * .8;
    hand = between(rest, { x: contact.x - Math.cos(toolAngle) * length, y: contact.y - Math.sin(toolAngle) * length }, reach);
  }
  drawCat(ctx, sprite, {
    feet, hip, face, hand, lean, profile,
    farHand: { x: 7 + (carrying ? stride * 6 : 4), y: -6 },
    headTilt: profile * -.09 + tighten * -.025 + (entering || exiting ? .035 * stride : 0),
    tailSwing: (entering || exiting ? .11 * stride : .04 * Math.sin(t * Math.PI * 2)) - .1,
    tool: { opacity: tool, angle: toolAngle },
  });
}
