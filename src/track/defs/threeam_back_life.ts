// 2:59 AM, who and what is up: a clock that counts the wrong way, a cat whose mug will not break, a kitchen's worth of drops on their way home, and the old gang of the night.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as H from '../props/home.ts';
import { drifters, moon, neon, redDot, slippers, sock, type Way } from './threeam_life.ts';
import { ease } from './threeam_plan.ts';
import { M, type NightKit } from './threeam_back_look.ts';
import { still } from './threeam_back_plan.ts';

const UP = new Vector3(0, 1, 0), roll = new Quaternion(), Z = new Vector3(0, 0, 1);

/** 2:59 and some seconds, and every one of them has been here before. When only one lap is left it cannot decide. */
const FACES = Array.from({ length: 60 }, (_, i) => ({ big: `2:59:${String(i).padStart(2, '0')}`, small: 'local time, roughly' })), STUCK = { big: '2:59:59', small: 'do not touch. thinking' }, BLINK = { big: '2 59 59', small: 'do not touch. thinking' };
const shows = (t: number, c: MotionContext): { big: string; small: string } => (c.finalT >= 0 ? ((c.finalT * 1.5) % 1 < 0.62 ? STUCK : BLINK) : FACES[59 - (Math.floor(Math.max(0, t)) % 60)]);
function alarm(k: NightKit, at: V3, yaw: number, w: number): void {
  const h = w * 0.36; k.group({ at, rot: yaw }, () => {
    k.deco(() => { k.box(w + 2, h + 2, 2.4, { mat: 'handblack', at: [0, -h / 2 - 1, -1.5], round: 0.7 }); k.box(w * 0.3, 0.7, 1.2, { mat: 'glowRed', at: [0, h / 2 + 1, -1.4], round: 0.2 }); for (const s of [-1, 1]) k.cyl(0.4, 1.4, { mat: 'handblack', at: [s * w * 0.36, -h / 2 - 2.2, -1.5], sides: 8 }); });
    k.board({ at: [0, 0, 0], size: [w, h], fg: M.led, bg: '#1a0406', small: '#ff9a7a', glow: 0.7, words: shows });
  }); k.light([at[0] + Math.sin((yaw * Math.PI) / 180) * 5, at[1], at[2] + Math.cos((yaw * Math.PI) / 180) * 5], '#ff3a24', { intensity: 0.9, radius: 26 });
}

/** She pushes it, it falls, up, and is on the table again before she has turned round. It was more fun in the old days. */
function mug(k: NightKit, at: V3, yaw: number, high: number, name: string, late: number): void {
  const T = 5.2; k.group({ at, rot: yaw }, () => {
    k.box(9, 1, 7, { mat: 'timber', at: [0, high - 1, 0], round: 0.25 }); k.deco(() => { for (const x of [-3.6, 3.6]) for (const z of [-2.6, 2.6]) k.cyl(0.5, high - 1, { mat: 'timber', at: [x, 0, z], sides: 8, r2: 0.38 }); }); k.spectator([-1.9, high, 0.2], yaw + 14, { coat: late ? 3 : 7, pose: 'sit' });
  });
  const c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180), out = (x: number, y: number, p: Vector3): void => { p.set(at[0] + c * x + s * 1.2, at[1] + y, at[2] - s * x + c * 1.2); };
  k.mover(name, { solid: false, motion: (t, p, q, ctx) => {
    const x = (((still(t, ctx, T, 0.52) + late) % T) + T) % T; let px = 2.2, y = high, a = 0;
    if (x < 1.4) px = 2.2; else if (x < 1.9) px = 2.2 + 3.2 * ease((x - 1.4) / 0.5); else { const u = x - 1.9; px = 5.4 + u * 1.4; y = high + 17 * u * u; a = u * 1.7; } if (y > high + 90) y = -4000;
    out(px, y, p); q.setFromAxisAngle(UP, (yaw * Math.PI) / 180).multiply(roll.setFromAxisAngle(Z, -a));
  }, build: () => H.mug(k, [0, 0, 0], { scale: 1.7, style: 'face' }) });
}

/** Drops that have been spilt long ago and are going back. On the last lap they hang. */
function drops(k: NightKit): void {
  const P: V3[] = [[42, -30, 40], [30, -24, 96], [96, -18, 60], [-20, -30, 60], [6, -30, 20], [58, -30, -10]];
  P.forEach(([x, y, z], i) => k.mover(`drops${i}`, { solid: false, motion: (t, p, q, c) => { const u = ((still(t, c) * (0.05 + i * 0.006) + i * 0.29) % 1 + 1) % 1; p.set(x + Math.sin(i * 4 + u * 9) * 3, y + u * 110, z); q.setFromAxisAngle(UP, i + u * 3); }, build: () => { for (let j = 0; j < 7; j++) k.ball(0.5 + ((j * 5) % 4) * 0.34, { mat: 'milk', at: [Math.sin(j * 2.4) * 7, j * 3.1 - 9, Math.cos(j * 2.4) * 7], scale: [1, 1.35, 1], seg: 10 }); } }));
}

export function nightlife(k: NightKit, way: Way[]): void {
  moon(k); redDot(k, way); slippers(k); sock(k); drifters(k); neon(k);
  k.mine(() => { alarm(k, [-147.6, 27.5, -76], 90, 21); alarm(k, [147.6, 27, -40], -90, 19); mug(k, [-59.5, 0, -94.4], 0, 6.4, 'mug59', 0); mug(k, [52, 0, -95], 0, 6.4, 'mug60', 2.4); drops(k); });
}
