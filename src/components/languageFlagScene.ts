import { drawCat, footfalls, type Point } from './lampElectrician';
import type { Language } from '../language';

const ground = 106;
const post = { x: 222, y: ground };
const liftDistance = 36;
const headerPost = { x: post.x, y: ground - liftDistance };
const entrance = { x: 102, y: ground };
const attackMark = { x: 174, y: ground };
const station = { x: 197, y: ground };
const attackStart = 790;
const impactTime = 1150;
const recover = 1400;
const plantStart = 1780;
export const FLAG_PLANTED = 2340;
const hoistStart = FLAG_PLANTED + 180;
const hoistEnd = hoistStart + 1080;
const leaveStart = hoistEnd + 400;
export const FLAG_SCENE_END = leaveStart + 1200;
const red = '#bb3d3b';
const cream = '#fff5df';
const blue = '#254690';
const clamp = (x: number) => Math.max(0, Math.min(x, 1));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

type Mast = { lift: number; lowerOpacity: number };

function flag(ctx: CanvasRenderingContext2D, position: Point, angle: number, language: Language, time: number, settle: number, mast?: Mast) {
  ctx.save();
  ctx.translate(position.x, position.y);
  ctx.rotate(angle);
  const mastTop = -46 - (mast ? liftDistance : 0);
  const upperBase = mast ? -liftDistance : 0;
  const brass = ctx.createLinearGradient(-1.2, 0, 1.2, 0);
  brass.addColorStop(0, '#6c441f');
  brass.addColorStop(.43, '#d9ad62');
  brass.addColorStop(1, '#8b5c31');
  ctx.fillStyle = brass;
  ctx.fillRect(-1.2, mastTop, 2.4, upperBase - mastTop + 1);
  ctx.beginPath(); ctx.arc(0, mastTop - 1, 2, 0, 2 * Math.PI); ctx.fill();
  if (mast) {
    ctx.save();
    ctx.globalAlpha *= mast.lowerOpacity;
    ctx.fillRect(-1.2, upperBase, 2.4, liftDistance + 1);
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha *= 1 - (mast?.lowerOpacity ?? 0);
  ctx.fillStyle = '#c39152';
  ctx.fillRect(-4.5, upperBase, 9, 2);
  ctx.restore();

  const colors = [blue, cream, red];
  const stripe = 24 / 13;
  for (let x = 0; x < 36; x++) {
    const u = x / 36;
    const y = -43 - (mast?.lift ?? 0) + Math.sin(u * 5.8 - time * .012) * u * (1.2 + settle * 3.7);
    if (language === 'fr') {
      ctx.fillStyle = colors[Math.floor(x / 12)];
      ctx.fillRect(x + 1, y, 1.16, 24);
    } else {
      ctx.fillStyle = red;
      ctx.fillRect(x + 1, y, 1.16, 24);
      ctx.fillStyle = cream;
      for (let n = 1; n < 13; n += 2) ctx.fillRect(x + 1, y + n * stripe, 1.16, stripe);
      if (x < 15) {
        ctx.fillStyle = '#263b68';
        ctx.fillRect(x + 1, y, 1.16, 7 * stripe);
        ctx.fillStyle = cream;
        if (x % 2 === 0) {
          for (let row = x % 4 ? 1 : 0; row < 7; row += 2) ctx.fillRect(x + 1.25, y + 1 + row * 1.65, .65, .65);
        }
      }
    }
    ctx.fillStyle = `rgb(46 20 10 / ${(1 + Math.cos(u * 8 - time * .012)) * .07})`;
    ctx.fillRect(x + 1, y, 1.16, 24);
  }
  ctx.restore();
}

function halyard(ctx: CanvasRenderingContext2D, paw: Point, opacity: number) {
  ctx.save();
  ctx.globalAlpha = opacity * .82;
  ctx.strokeStyle = '#d1a874';
  ctx.lineWidth = .85;
  ctx.beginPath();
  ctx.moveTo(post.x - 1.6, ground - liftDistance - 45);
  ctx.quadraticCurveTo(post.x - 5, paw.y - 12, paw.x, paw.y);
  ctx.quadraticCurveTo(paw.x - 3, paw.y + 14, post.x - 3, ground - 2);
  ctx.stroke();
  ctx.restore();
}

function spark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * .22, y - size * .23);
  ctx.lineTo(x + size * .72, y);
  ctx.lineTo(x + size * .22, y + size * .23);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size * .22, y + size * .23);
  ctx.lineTo(x - size * .72, y);
  ctx.lineTo(x - size * .22, y - size * .23);
  ctx.closePath();
  ctx.fill();
}

function spawn(ctx: CanvasRenderingContext2D, t: number) {
  const strength = Math.sin(Math.PI * t);
  ctx.save();
  ctx.globalAlpha = strength * .62;
  ctx.strokeStyle = '#d7a95e'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(entrance.x, ground - 4, 8 + t * 25, 3 + t * 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffe7b2';
  for (let i = 0; i < 8; i++) {
    const angle = i * 2.4;
    spark(ctx, entrance.x + Math.cos(angle) * (9 + 29 * t), ground - 45 + Math.sin(angle) * (9 + 34 * t), 6 - t * 4);
  }
  ctx.restore();
}

function sword(ctx: CanvasRenderingContext2D, grip: Point, angle: number, flourish: number) {
  ctx.save();
  ctx.translate(grip.x, grip.y);
  if (flourish > 0) {
    ctx.save();
    ctx.strokeStyle = '#ecc885';
    ctx.globalAlpha *= flourish * .64;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 35, angle - .88, angle); ctx.stroke();
    ctx.restore();
  }
  ctx.rotate(angle);
  ctx.fillStyle = '#dce3e1'; ctx.strokeStyle = '#746555'; ctx.lineWidth = .6;
  ctx.beginPath(); ctx.moveTo(3, -1.35); ctx.lineTo(29, -.85); ctx.lineTo(36, 0);
  ctx.lineTo(28, 1.05); ctx.lineTo(3, 1.35); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#cea059'; ctx.fillRect(1, -4, 2.1, 8);
  ctx.fillStyle = '#583929'; ctx.fillRect(-6, -1.15, 7, 2.3);
  ctx.restore();
}

function popProp(ctx: CanvasRenderingContext2D, at: Point) {
  const shell = ctx.createRadialGradient(at.x - 2, at.y - 2, .4, at.x, at.y, 6.5);
  shell.addColorStop(0, '#7c7c86'); shell.addColorStop(1, '#302e39');
  ctx.fillStyle = shell;
  ctx.beginPath(); ctx.arc(at.x, at.y, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd58d'; spark(ctx, at.x, at.y, 3.6);
}

function mushroomPop(ctx: CanvasRenderingContext2D, t: number) {
  const x = post.x + 2;
  const y = ground - 8;
  const swell = ease(t * 3.2);
  const drift = t * 17;
  ctx.save();
  ctx.globalAlpha = (1 - ease((t - .32) / .68)) * swell * .74;
  const vapor = ctx.createLinearGradient(0, y - 65, 0, y + 10);
  vapor.addColorStop(0, '#f5dbab');
  vapor.addColorStop(.56, '#d9a778');
  vapor.addColorStop(1, '#806454');
  ctx.fillStyle = vapor;
  ctx.translate(x, y - drift);
  ctx.scale(.3 + swell * .7, .25 + swell * .57);
  ctx.beginPath();
  const puffs = [[0, -27, 8, 29, 0], [-16, -44, 13, 10, -.25], [0, -48, 18, 14, 0], [16, -44, 13, 11, .25], [0, 1, 26, 5, 0]];
  for (const [px, py, rx, ry, rotation] of puffs) {
    ctx.moveTo(px + rx * Math.cos(rotation), py + rx * Math.sin(rotation));
    ctx.ellipse(px, py, rx, ry, rotation, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = (1 - t) * .75;
  const colors = [blue, cream, red];
  for (let i = 0; i < 12; i++) {
    const direction = i * 2.4;
    ctx.save();
    ctx.translate(x + Math.cos(direction) * (7 + t * 52), y - 25 + Math.sin(direction) * (5 + t * 30) + t * t * 16);
    ctx.rotate(i + t * 4);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-2, -.8, 4, 1.6);
    ctx.restore();
  }
  ctx.restore();
}

export function drawLanguageFlag(ctx: CanvasRenderingContext2D, sprite: HTMLImageElement, language: Language, ms: number) {
  ctx.clearRect(0, 0, 246, 108);
  ctx.save(); ctx.scale(.84, .84);
  const french = language === 'fr';
  const beforeAttack = ms < attackStart;
  const advance = ms >= recover && ms < plantStart;
  const leaving = ms > leaveStart;
  const plant = ease((ms - plantStart) / (FLAG_PLANTED - plantStart));
  const impact = clamp(1 - Math.abs(ms - FLAG_PLANTED) / 280);
  const incoming = clamp((ms - 160) / (attackStart - 160));
  const steps = clamp((ms - recover) / (plantStart - recover));
  const departure = clamp((ms - leaveStart) / (FLAG_SCENE_END - leaveStart));
  const feet = beforeAttack ? footfalls(entrance, attackMark, 6, incoming, 4.5)
    : advance ? footfalls(attackMark, station, 2, steps, 3.8)
    : leaving ? footfalls(station, { x: 324, y: ground }, 13, departure, 5)
    : footfalls(ms < recover ? attackMark : station, ms < recover ? attackMark : station, 1, 1, 0);
  const followThrough = Math.sin(Math.PI * ease((ms - attackStart) / (recover - attackStart)));
  const hip = {
    x: (feet[0].x + feet[1].x) / 2 + 3 * followThrough,
    y: (feet[0].y + feet[1].y) / 2 - 30 + Math.sin(plant * Math.PI) * 4,
  };
  const gait = Math.sin((incoming * 7 + steps * 3 + departure * 14) * Math.PI);
  const platform = ease(ms / 180) * (1 - ease((ms - FLAG_SCENE_END + 420) / 420));
  ctx.fillStyle = '#835b36';
  ctx.globalAlpha = platform * .8;
  ctx.fillRect(73, ground, 229, 1.6);
  ctx.fillStyle = '#b78653'; ctx.fillRect(85, ground + 1.6, 213, .8);
  ctx.globalAlpha = 1;

  if (ms < impactTime) {
    flag(ctx, headerPost, 0, french ? 'en' : 'fr', ms, 0);
  } else if (french && ms < plantStart) {
    const fall = ease((ms - impactTime) / (plantStart - impactTime));
    ctx.save();
    ctx.globalAlpha = 1 - ease((fall - .48) / .52);
    flag(ctx, { x: post.x + fall * 22, y: mix(headerPost.y, ground + 10, fall) }, 1.75 * fall, 'en', ms, fall);
    ctx.restore();
  }

  const windup = ease((ms - attackStart) / 185);
  const strike = ease((ms - impactTime + 150) / 200);
  const ready = ease((ms - recover) / 240);
  const held = 1 - ease((ms - FLAG_PLANTED) / 240);
  const base = { x: mix(hip.x + 25, post.x, plant), y: mix(hip.y + 14, ground, plant) };
  const angle = mix(-.24 + .1 * gait * (1 - plant), 0, plant) + (ms > FLAG_PLANTED ? Math.sin((ms - FLAG_PLANTED) * .04) * .06 * impact : 0);
  const grip = { x: base.x + Math.sin(angle) * 27 - hip.x, y: base.y - Math.cos(angle) * 27 - hip.y };
  const attackHand = { x: 11 - windup * 8 + strike * 16, y: -10 - windup * 13 + strike * 23 };
  const pull = clamp((ms - hoistStart) / (hoistEnd - hoistStart)) * 3;
  const cycle = pull % 1;
  const downward = ease((cycle - .07) / .68);
  const lift = (Math.floor(pull) + downward) * liftDistance / 3;
  const tug = downward * (1 - ease((cycle - .76) / .24));
  const reachRope = ease((ms - FLAG_PLANTED - 70) / 110) * (1 - ease((ms - hoistEnd) / 180));
  const hand = {
    x: mix(attackHand.x, mix(11 + gait * 4, grip.x, held), ready),
    y: mix(attackHand.y, mix(-10, grip.y, held), ready),
  };
  hand.x = mix(hand.x, post.x - 5 - hip.x, reachRope);
  hand.y = mix(hand.y, -24 + 24 * tug, reachRope);
  const handWorld = { x: hip.x + hand.x, y: hip.y + hand.y };
  if (ready > 0) {
    ctx.save(); ctx.globalAlpha = ready;
    const lowerOpacity = 1 - ease((ms - hoistEnd - 100) / 480);
    flag(ctx, base, angle, language, ms, impact + tug * .33, { lift, lowerOpacity });
    halyard(ctx, handWorld, reachRope);
    ctx.restore();
  }
  if (ms < 380) spawn(ctx, ms / 380);
  ctx.save();
  ctx.globalAlpha = ease((ms - 55) / 160);
  if (french && ms < recover + 120) {
    ctx.save(); ctx.globalAlpha *= 1 - ease((ms - recover) / 120);
    sword(ctx, handWorld, -.4 - windup * 1.2 + strike * 1.45, clamp(1 - Math.abs(ms - impactTime) / 125));
    ctx.restore();
  } else if (!french && ms < impactTime) {
    const toss = clamp((ms - impactTime + 230) / 230);
    const balled = { x: mix(handWorld.x + 4, post.x + 2, toss), y: mix(handWorld.y - 3, ground - 10, toss) - 20 * Math.sin(toss * Math.PI) };
    popProp(ctx, balled);
  }
  const profile = ease((ms - hoistEnd - 35) / 190) * (1 - ease((ms - leaveStart + 80) / 130));
  drawCat(ctx, sprite, {
    feet, hip, face: 1, outfit: language, hand,
    farHand: { x: mix(8 + gait * 5, hand.x - 4, reachRope), y: mix(-9, -11 - tug * 9, reachRope) },
    lean: 1.6 + 4 * followThrough, profile,
    headTilt: .035 * gait - .08 * profile + followThrough * .08,
    tailSwing: -.12 + .11 * gait,
  });
  ctx.restore();

  if (!french && ms >= impactTime && ms < impactTime + 700) {
    mushroomPop(ctx, (ms - impactTime) / 700);
  } else if (french && ms >= impactTime && ms < impactTime + 145) {
    const fade = 1 - (ms - impactTime) / 145;
    ctx.save(); ctx.globalAlpha = fade * .67; ctx.fillStyle = '#ffe1a3';
    spark(ctx, headerPost.x, headerPost.y - 8, 8 * fade);
    ctx.restore();
  }
  ctx.restore();
}

