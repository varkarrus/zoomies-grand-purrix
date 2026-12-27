// Thunder alley: a street of cloud between two storms that have been arguing for years. They light up before they strike, and whatever they strike is charged for a while: that is the way to use them.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ease } from '../feats.ts';
import { C, flat, lamp, shine } from './cloud_look.ts';
import { pilot } from './cloud_planes.ts';
import * as P from './cloud_plan.ts';
import { cloudRoad, cumulus, curtain, lane, type Puff } from './cloud_puffs.ts';

/** Seconds from one stroke to the next at the same place, how long the cloud glows before it, how long the road stays charged. */
const EVERY = 4.4, WARN = 1, CHARGED = 2.5;
/** Where they strike: steps of the alley, side of the road, seconds behind the first. Each is a little later than the last, so that whoever catches one catches them all. */
const STROKES: [step: number, side: number, late: number][] = [[3, 2.6, 0], [7, -2.6, 0.75], [11, 2.4, 1.6], [14, -2.4, 2.4]];
const after = (t: number, late: number): number => (((t - late) % EVERY) + EVERY) % EVERY;

/** A bolt as a child draws it, from the origin down, `h` long. */
function bolt(k: TrackKit, h: number, w: number): void { const o: [number, number][] = [[0.6, 0], [-0.9, 0], [-1.5, -0.46], [-0.4, -0.42], [-1.2, -0.76], [-0.35, -0.72], [-0.2, -1], [0.85, -0.6], [0.05, -0.62], [1.05, -0.3], [0.1, -0.33]]; for (const z of [0, 90]) k.extrude(o.map(([x, y]) => [x * w, y * h]), 0.35, { mat: 'lamp', tint: '#fff3a0', solid: false, rot: z }); }

/** `back` = for whoever comes down it: the lightning runs with them, the small clouds look at them, and the drummer has gone to bed. */
export function storm(k: TrackKit, back = false): void {
  cloudRoad(k, P.ALLEY, { dark: true }); if (!back) lane(k, P.SHOULDER.map((q) => ({ ...q, y: q.y - 0.12 })), { mat: 'stormlane', under: 'storm' });
  if (!back) { const q = P.ALLEY[0]; curtain(k, q.w * 1.8, 8, [q.x, q.y - 0.3, q.z], q.yaw); }
  const R = k.rng, l: Puff[] = [], A = P.ALLEY, inner = (i: number): boolean => back || i > 2; // the drums are on the right, in the open: no wall of cloud there
  for (let i = 1; i < A.length - 1; i++) { const q = A[i]; for (const side of [1, -1]) { if (side < 0 && inner(i)) { if (i % 2) l.push([...P.at(q, 0, -(q.w + 4), q.y - 6.6), R.range(4, 6)]); continue; } const r = R.range(6, 9.5); l.push([...P.at(q, R.range(-2, 2), side * (q.w + 6 + r * 0.7), q.y + R.range(-3, 3)), r], [...P.at(q, R.range(-3, 3), side * (q.w + 11 + r), q.y + R.range(6, 13)), r * R.range(0.8, 1.3)]); if (i % 3 === 0) l.push([...P.at(q, 0, side * (q.w + 17 + r), q.y + R.range(17, 24)), r * 1.1]); } }
  k.add(cumulus(l, { fine: 0.24 }), { mat: 'storm', solid: false });
  STROKES.forEach(([i, side, behind], n) => {
    const late = back ? STROKES[STROKES.length - 1 - n][2] : behind;
    const q = A[i], lies = q.y + side * Math.sin(q.bank * Math.PI / 180) /* the road leans into the bend */, pad = P.at(q, 0, side, lies + 0.05), next = A[i + 1], dir: V3 = [Math.atan2(q.y - next.y, Math.hypot(next.x - q.x, next.z - q.z)) * 180 / Math.PI, q.yaw, q.bank], high = 17; if (back) { dir[0] *= -1; dir[1] += 180; dir[2] *= -1; } // the small cloud it comes from
    k.add(cumulus([[0, 0, 0, 3], [2.8, -0.4, 0.4, 2.2], [-2.8, -0.3, -0.3, 2.3], [0.4, 1.8, 0.2, 2], [-1.2, 0.4, 1.8, 1.7]]), { mat: 'storm', at: [pad[0], q.y + high, pad[2]], solid: false });
    k.group({ at: [pad[0], q.y + high + 0.4, pad[2]], rot: q.yaw + (back ? 0 : 180) }, () => { for (const x of [-1.1, 1.1]) { k.ball(0.55, flat(C.white, [x, 0.2, 2.75], { solid: false, seg: 10 })); k.ball(0.27, flat(C.ink, [x * 0.9, 0.1, 3.18], { solid: false, seg: 8 })); k.box(1.1, 0.3, 0.3, flat(C.ink, [x, 0.95, 3], { rot: [0, 0, x > 0 ? 22 : -22], solid: false })); } k.tube([[-0.7, -1.2, 2.8], [0, -0.8, 3], [0.7, -1.2, 2.8]], 0.13, flat(C.ink, [0, 0, 0], { solid: false, sides: 5 })); });
    const away = 400; // whatever does not shine just now waits far below
    k.mover(`bolt ${n}`, { solid: false, castShadow: false, motion: (t, p, r) => { const u = after(t, late); p.set(pad[0], q.y + high - 2 - (u < 0.1 || (u > 0.17 && u < 0.27) ? 0 : away), pad[2]); r.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, u * 5); }, build: () => bolt(k, high - 2, 1.9) });
    k.mover(`glow ${n}`, { solid: false, castShadow: false, motion: (t, p) => { const u = EVERY - after(t, late); p.set(pad[0], q.y + high - 3.2 - (u < WARN && (u < 0.5 || Math.floor(u * 9) % 2 === 0) ? 0 : away), pad[2]); }, build: () => { k.ball(1.5, lamp(C.sun, [0, 0, 0], { seg: 12 })); } });
    k.mover(`charge ${n}`, { castShadow: false, motion: (t, p) => { const u = after(t, late); p.set(pad[0], pad[1] - 1.2 * (1 - ease(0, 0.2, u) * (1 - ease(CHARGED, CHARGED + 0.3, u))), pad[2]); } /* it waits just under the road: a pad that jumped there would knock over whoever stands on it */, build: () => { k.boostPad([0, 0, 0], dir, { w: 6, l: 8, power: 1.4, color: '#ffc21f', color2: '#fffbe0' }); } });
    k.torus(3.6, 0.22, { mat: 'flat', tint: '#8f80d8', at: [pad[0], lies + 0.02, pad[2]], solid: false, seg: 26, sides: 5, rot: [dir[0], dir[1], dir[2]] }); // the ring says where, also while nothing glows
  });
  if (!back) drums(k);
}

/** Three drums, a leap apart, between the storms, and the one who beats them. */
function drums(k: TrackKit): void {
  P.DRUMS.forEach((d, i) => {
    const base: V3 = [d.at[0], d.at[1] - 0.3 - d.r * 0.2, d.at[2]]; // the skin bulges by a fifth of its radius
    k.bouncePad(base, { r: d.r, power: d.power, mat: 'skin', rim: 'skin' });
    k.group({ at: base }, () => { k.lathe([[d.r * 0.72, -7], [d.r * 0.96, -4], [d.r * 0.99, -0.1]], { mat: 'flat', tint: C.red, solid: false, sides: 28 }); k.torus(d.r, 0.34, shine(C.gold, [0, 0.1, 0], { solid: false, seg: 36, sides: 7 })); k.torus(d.r * 0.73, 0.34, shine(C.gold, [0, -6.9, 0], { solid: false, seg: 30, sides: 7 })); for (let j = 0; j < 14; j++) { const a = (j / 14) * Math.PI * 2, b = ((j + 0.5) / 14) * Math.PI * 2; for (const e of [b, 2 * a - b]) k.tube([[Math.sin(a) * d.r * 1.01, -0.1, Math.cos(a) * d.r * 1.01], [Math.sin((a + e) / 2) * d.r * 0.96, -3.8, Math.cos((a + e) / 2) * d.r * 0.96], [Math.sin(e) * d.r * 0.76, -6.8, Math.cos(e) * d.r * 0.76]], 0.11, flat(C.cream, [0, 0, 0], { solid: false, sides: 4 })); } });
    const l: Puff[] = []; for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2; l.push([d.at[0] + Math.sin(a) * d.r * 0.8, base[1] - 8.4, d.at[2] + Math.cos(a) * d.r * 0.8, k.rng.range(2.6, 4)]); } k.add(cumulus(l), { mat: 'storm', solid: false });
    k.sign({ at: [d.at[0], d.at[1] + 0.05, d.at[2]], rot: [-90, 0, 0], size: [5, 5], fg: C.red, icon: (['paw', 'fish', 'paw'] as const)[i] });
  });
  // the last beat sends one across the top step instead of along it: beyond lies a pillow, or the fast classes would be thrown over the far side
  { const f0 = 2 * P.STAIRS.run + 1, y = P.FOOT.y + 3 * P.STAIRS.rise, pillow: Puff[] = []; k.blocker(1.4, 14, 30, { at: P.at(P.FOOT, f0 + 13, 11.8, y - 1), rot: P.FOOT.yaw, surf: 'slick' }); for (let f = f0; f < f0 + 28; f += 4) { const r = k.rng.range(3.4, 4.8); pillow.push([...P.at(P.FOOT, f, 11 + r * 0.8, y + r * 0.35), r]); } k.add(cumulus(pillow), { mat: 'cloud', solid: false }); }
  const c = P.from(P.ALLEY[10], 0, -46, P.ALLEY[10].y + 4); k.add(cumulus([[c.x, c.y - 4, c.z, 4.4], [c.x + 4, c.y - 4, c.z, 3.4], [c.x - 4, c.y - 4.2, c.z + 1, 3.6], [c.x, c.y - 6, c.z, 5]], { floor: c.y - 6 }), { mat: 'storm', solid: false });
  k.star('drummer', pilot('void', C.sun, 'headband'), { at: [c.x, c.y + 0.2, c.z], rot: c.yaw + 90, act: 'dance', bpm: 186, scale: 4, mood: 'happy' }); k.sign({ at: P.at(P.SHOULDER[5], 4, -8.4, P.SHOULDER[5].y + 4), rot: P.SHOULDER[5].yaw + 160, size: [6.6, 3], fg: C.cream, bg: C.plum, border: C.sun, shape: 'round', text: 'DO NOT BEAT.\nTHEY BEAT BACK', font: 'hand' }); k.cyl(0.18, 6, flat(C.plum, P.at(P.SHOULDER[5], 4.2, -8.6, P.SHOULDER[5].y - 2.6), { solid: false, sides: 6 }));
}
