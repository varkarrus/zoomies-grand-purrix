// PURRMAFROST: the ice-cream van that broke down here in a very cold winter and has not looked back.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { free } from './ice_cave.ts';
import { at } from './ice_land.ts';
import { C, flat, lamp, shine, sorbet } from './ice_look.ts';
import { crowd, penguin, slider } from './ice_penguins.ts';
import * as P from './ice_plan.ts';

const { Y, Z } = P, UP = new Vector3(0, 1, 0);
/** A cone with something in it: point down, `h` the height of the wafer, the point at the origin of `at`. */
export function icecream(k: TrackKit, o: { at: V3; rot?: V3; h: number; r: number; scoops: Hex[]; vanilla?: boolean }): void {
  k.group({ at: o.at, rot: o.rot ?? [0, 0, 0] }, () => { k.cyl(0.12 * o.r, o.h, { mat: 'wafer', r2: o.r, sides: 16 }); k.torus(o.r, o.r * 0.13, { mat: 'wafer', at: [0, o.h, 0], seg: 18, sides: 6 }); let y = o.h + o.r * 0.3; o.scoops.forEach((c, i) => { const r = o.r * (0.98 - i * 0.12); k.ball(r, { ...(o.vanilla && i === 0 ? { mat: 'vanilla' } : sorbet(c)), at: [0, y + r * 0.35, 0], seg: 18, id: 0.2 + i * 0.13 }); for (let j = 0; j < 9; j++) { const a = j * 0.698; k.ball(r * 0.26, { ...(o.vanilla && i === 0 ? { mat: 'vanilla' } : sorbet(c)), at: [Math.cos(a) * r * 0.84, y + r * 0.02, Math.sin(a) * r * 0.84], scale: [1, 0.7, 1], seg: 8, id: 0.2 + i * 0.13 }); } y += r * 1.25; }); });
}

export function stand(k: TrackKit): void { gate(k); van(k); company(k); thermometer(k); tiers(k); puddles(k); crater(k); k.deco(() => oddities(k)); }

/** Two cones and a line of flags: this is where one starts. */
export function gate(k: TrackKit, x = P.LINE[0] + 6, text = 'PURRMAFROST'): void {
  const w = 12.6; for (const [q, scoops] of [[-1, [C.mint, C.lemon]], [1, [C.rasp, C.mango]]] as [number, Hex[]][]) { icecream(k, { at: [x, Y.stand - 2.2, Z + q * w], h: 14, r: 3.7, scoops }); k.ball(4.2, { mat: 'drift', at: [x, Y.stand - 0.6, Z + q * (w + 0.8)], scale: [1.15, 0.42, 1], seg: 14 }); }
  k.deco(() => { k.box(0.5, 4.8, 21.6, flat(C.white, [x, Y.stand + 13.4, Z], { round: 0.2 })); for (let i = 0; i < 19; i++) k.cone(0.55, 1.5 + (i % 3) * 0.7, { mat: 'cream', at: [x, Y.stand + 13.5, Z - 10.2 + i * 1.13], rot: [180, 0, 0], sides: 7 }); }); // the banner has frozen stiff, and drips
  for (const q of [-1, 1]) k.sign({ at: [x + q * 0.29, Y.stand + 15.9, Z], rot: q * 90, size: [20, 4], text, fg: C.navy, bg: C.pale, border: C.rasp });
  k.deco(() => k.quad([P.LINE[0] - 1.5, Y.stand + 0.05, Z - 10], [P.LINE[0] - 1.5, Y.stand + 0.05, Z + 10], [P.LINE[0] + 1.5, Y.stand + 0.05, Z + 10], [P.LINE[0] + 1.5, Y.stand + 0.05, Z - 10], { mat: 'line' }));
}

/** Looks at the road over its counter. Long since part of the landscape. */
export function van(k: TrackKit, menu = 'TODAY\nVANILLA\nTUNA\nVANILLA TUNA', turn = 196): void {
  k.group({ at: [-124, Y.stand - 0.9, 63.5], rot: [0, 180, 3] }, () => {
    k.box(22, 9.6, 9, { ...flat(C.cream, [0, 1.6, 0]), round: 1.4 }); k.box(6.4, 5.6, 8.6, { ...flat(C.rasp, [13.2, 1.6, 0]), round: 1.2 }); k.box(22.2, 1.5, 9.2, { ...flat(C.rasp, [0, 3.4, 0]), round: 0.4 });
    k.deco(() => {
      for (const x of [-6.8, 12]) for (const z of [-4.4, 4.4]) { k.cyl(1.9, 1, { ...flat('#3a3f5a', [x, 1.8, z - 0.5], { rot: [90, 0, 0] }), sides: 18 }); k.cyl(1, 1.1, { ...shine(C.steel, [x, 1.8, z - 0.55], { rot: [90, 0, 0] }), sides: 14 }); }
      k.box(11.4, 4.6, 0.3, flat('#7a4a5a', [-2.6, 5.4, 4.45])); k.box(12.6, 0.5, 2.2, { mat: 'wafer', at: [-2.6, 5, 5.1] }); k.group({ at: [-2.6, 10.2, 4.5], rot: [24, 0, 0] }, () => k.box(12.6, 0.26, 4.4, { mat: 'awning', at: [0, 0, 2.2] })); for (let i = 0; i < 12; i++) k.cone(0.24, 1 + (i % 4) * 0.5, { mat: 'crystal', tint: '#b8f2ff', at: [-8.4 + i * 1.06, 8.6, 8.4], rot: [180, 0, 0], sides: 6 });
      for (const [x, c] of [[-7.4, C.vanilla], [-5.8, C.rasp], [-4.2, C.mint], [-2.6, C.mango]] as [number, Hex][]) { k.cyl(0.62, 0.8, { ...flat(C.white, [x, 5.5, 4.9]), sides: 12 }); k.ball(0.56, sorbet(c, [x, 6.35, 4.9], { seg: 10 })); }
      k.box(5.6, 2.6, 0.3, shine('#a8dff4', [14.8, 4.6, 0], { rot: 90 })); k.box(3.2, 2.4, 0.2, shine('#a8dff4', [13.4, 4.6, 4.35])); for (const z of [-3, 3]) k.ball(0.72, lamp('#fff2b8', [16.4, 3.2, z], { seg: 12 }));
      k.ball(6, { mat: 'drift', at: [15.4, 0.6, 1], scale: [1, 0.45, 1.25], seg: 14 }); k.ball(5, { mat: 'drift', at: [-11, 0.4, -1], scale: [1.1, 0.5, 1.3], seg: 14 }); k.box(20, 0.9, 8, { mat: 'drift', at: [-0.4, 11, 0], round: 0.44 });
      // the loudspeaker plays the same tune since 1979
      k.cyl(0.4, 1.8, { ...shine(C.steel, [8, 11.4, 1.6], { rot: [70, 40, 0] }), r2: 1.2, sides: 12 });
    });
    icecream(k, { at: [-1.6, 9.4, -0.6], rot: [0, 0, -9], h: 9.4, r: 3.5, scoops: [C.vanilla, C.rasp], vanilla: true }); k.group({ at: [-1.8, 6.1, 3.2], rot: [0, 0, 0] }, () => k.deco(() => penguin(k, { paper: true, scarf: C.rasp })));
  });
  k.sign({ at: [-117.4, Y.stand + 9.4, 59.05], rot: [0, 180, 3], size: [6.4, 2], text: 'PAWSICLES', fg: C.rasp, font: 'brush' });
  k.group({ at: [-106.6, Y.stand - 1, 55.6], rot: turn }, () => { for (const x of [-3, 3]) k.box(0.5, 11, 0.5, flat(C.stick, [x, 0, 0])); k.box(7.4, 7.6, 0.4, flat(C.navy, [0, 3.6, 0.2], { round: 0.15 })); k.sign({ at: [0, 7.4, 0.44], size: [6.9, 7], text: menu, fg: C.cream, font: 'hand' }); });
}

/** Whoever is waiting, whoever has got one, whoever has finished and is thinking about another. */
export function company(k: TrackKit, day = true): void {
  penguinsAt(k, [[-126.6, 56.2, 0], [-129.6, 55.4, 74], [-132.4, 55.8, 82], [-135.2, 55.2, 80], [-138.2, 55.9, 88], [-141, 55.2, 84], [-144, 56, 86]]); for (const [x, z, y] of [[-117, 55.4, -30], [-114.4, 57.6, -120]] as number[][]) crowd(k, at(x, z), y);
  k.spectator(at(-147, 55.4, 0.1), 84, { pose: 'sit' }); k.spectator(at(-150, 56, 0.1), 88, { pose: 'wave' });
  // the beach. The sun is out, after all
  for (const [x, z, y] of [[-146, 66, 168], [-151.6, 65, 176], [-157, 66.4, 190]]) { const p = at(x, z); k.group({ at: p, rot: y }, () => { k.box(2.6, 0.3, 3, { ...flat(C.rasp, [0, 1, 0.4]), rot: [8, 0, 0] }); k.box(2.6, 0.3, 3.4, { ...flat(C.cream, [0, 1.7, -1.9]), rot: [44, 0, 0] }); for (const q of [-1.2, 1.2]) { k.box(0.24, 2, 0.24, { ...flat(C.stick, [q, 0, 1]), rot: [-24, 0, 0] }); k.box(0.24, 2, 0.24, { ...flat(C.stick, [q, 0, -0.8]), rot: [24, 0, 0] }); } }); k.place('penguin shades', { at: [p[0], p[1] + 0.95, p[2]], rot: [-28, y, 0], solid: false }); }
  k.deco(() => { const p = at(-151.4, 71); k.cyl(0.24, 9, { ...flat(C.stick, p), sides: 7 }); k.cyl(6, 2.6, { mat: 'awning', at: [p[0], p[1] + 7.4, p[2]], r2: 0.2, sides: 10, open: true, flat: true }); });
  if (!day) return;
  // on the last lap somebody at the counter has waited longer than all of them together
  k.star('at last', 'nyanderthal2', { at: [-126, Y.stand, 54], rot: -160, scale: 3.3, act: 'eat', mood: 'happy', lod: 0, when: (t, c) => free(t, c) > 7 }); k.sign({ at: [-131.8, Y.stand + 5.4, 58.2], rot: 180, size: [5.6, 1.7], text: 'NO CLUBS', fg: C.white, bg: C.red });
}
const penguinsAt = (k: TrackKit, list: number[][]): void => { for (const [x, z, y] of list) crowd(k, at(x, z), y); };

/** Says what the last lap does to all this. */
export function thermometer(k: TrackKit, marks = ['BRRR', 'MILD', 'DRIP'], turn = -118): void {
  const [x, z] = [-88, 55], y = P.snow(x, z) - 1; k.group({ at: [x, y, z], rot: turn }, () => {
    k.box(6, 21, 1.2, { ...flat(C.cream), round: 0.6 }); k.deco(() => { k.box(1.9, 14.6, 0.3, flat('#dfeaf6', [0.6, 4.6, 0.6], { round: 0.15 })); k.ball(1.9, shine(C.cherry, [0.6, 4, 0.7], { scale: [1, 1, 0.6], seg: 16 })); for (let i = 0; i < 8; i++) k.box(0.9, 0.16, 0.1, flat(C.ink, [-1.1, 6.6 + i * 1.6, 0.66])); });
    k.sign({ at: [-0.1, 8, 0.75], size: [4.8, 1.3], text: `${marks[0]}     `, fg: C.navy }); k.sign({ at: [-0.1, 12.6, 0.75], size: [4.8, 1.3], text: `${marks[1]}     `, fg: C.navy }); k.sign({ at: [-0.1, 17.2, 0.75], size: [4.8, 1.3], text: `${marks[2]}     `, fg: C.cherry });
  });
  k.mover('mercury', { solid: false, motion: (_t, p, q, c) => { const m = c.leaderLap >= 2 ? 0.5 : 0, u = c.finalT < 0 ? m : m + (1 - m) * Math.min(1, c.finalT / 7); p.set(x + Math.sin(turn * RAD) * 0.62 + Math.cos(turn * RAD) * 0.6, y - 7.4 + 9.6 * u * u * (3 - 2 * u), z + Math.cos(turn * RAD) * 0.62 - Math.sin(turn * RAD) * 0.6); q.setFromAxisAngle(UP, turn * RAD); }, build: () => k.box(1, 14.8, 0.46, shine(C.cherry, [0, 0, 0], { round: 0.2 })) });
}
const RAD = Math.PI / 180;

/** What drips off the two big cones on the last lap ends up on the road, and one slides on it. */
export function puddles(k: TrackKit): void {
  for (const [i, [x, z, r]] of [[-163, 36.4, 3.8], [-146, 44, 3.4], [-131, 36, 3.2], [-103, 43.6, 3.6]].entries()) k.mover(`puddle${i}`, { motion: (_t, p, q, c) => { const u = c.finalT < 0 ? 0 : Math.min(1, c.finalT); p.set(x, Y.stand - 1.2 + 0.76 * u, z); q.identity(); }, build: () => { for (const [dx, dz, s] of [[0, 0, 1], [r * 0.8, r * 0.25, 0.55], [-r * 0.6, -r * 0.5, 0.6]]) k.cyl(r * s, 0.5, { mat: 'melt', surf: 'ice', at: [dx, s === 1 ? 0.035 : 0, dz], sides: 22 }); } });
}

/** Seats cut into the snow on the other side. */
export function tiers(k: TrackKit): void {
  for (let i = 0; i < 3; i++) { const z = 25.4 - i * 4, y = Y.stand + 1.5 + i * 2.3; k.box(44, 12, 4.2, { mat: 'drift', at: [-124, y - 12, z] }); k.deco(() => k.box(44, 0.3, 1.6, { mat: 'wafer', at: [-124, y - 0.1, z + 1.1] })); for (let x = -144; x < -103; x += 2.9) { const r = k.rng.range(0, 1); if (r < 0.34) k.spectator([x, y + 0.2, z + 0.7], k.rng.range(-20, 20)); else if (r < 0.86) crowd(k, [x, y + 0.2, z + 0.6], 0, 0.9); } }
}

/** The mouth of the chimney: everybody comes out here once a lap. */
function crater(k: TrackKit): void {
  const c = P.CHIMNEY; k.torus(c.r + 2.6, 3, { mat: 'drift', at: [c.x, 5.1, c.z], seg: 36, sides: 10 }); k.torus(c.r + 0.2, 0.9, { mat: 'iceWall', at: [c.x, 7.6, c.z], seg: 36, sides: 8 }); k.deco(() => k.cyl(c.r - 1.6, 26, { mat: 'steam', at: [c.x, 5, c.z], r2: c.r + 3, sides: 22, open: true }));
  // some of them lie round the edge all day and look down, to see who is coming
  k.prop('lookout', () => slider(k)); for (let i = 0; i < 8; i++) { const a = i * 45 + 14 + (i % 3) * 7, r = c.r + 0.4; k.place('lookout', { at: [c.x + Math.sin(a * RAD) * r, 8.1, c.z + Math.cos(a * RAD) * r], rot: [16, a + 180, 0], scale: 1.15 - (i % 3) * 0.12, solid: false }); }
  k.sign({ at: [-199, Y.stand + 4.8, 51.6], rot: 118, size: [9, 4.6], text: 'OLD FURFUL\nERUPTS HOURLY', fg: C.ink, bg: C.cream, border: C.teal, font: 'hand' }); k.box(0.6, 7, 0.6, flat(C.stick, [-199.2, Y.stand - 1.6, 51.8])); for (let i = 0; i < 6; i++) crowd(k, at(-196 + i * 3.1, 54.5 + (i % 2) * 2), 205 + i * 6);
}

/** An igloo, a row of refrigerators, and three cats made of snow. */
export function oddities(k: TrackKit): void {
  for (const [x, z, y, r] of [[-172, 64, 190, 6.6], [-186, 20, 20, 5.8]]) { const p = at(x, z, -0.8); k.group({ at: p, rot: y }, () => { k.ball(r, { mat: 'igloo', part: 0.5, seg: 22 }); k.cyl(r * 0.42, r * 0.8, { mat: 'igloo', at: [0, r * 0.16, r * 0.62], rot: [90, 0, 0], sides: 16 }); k.cyl(r * 0.3, 0.1, { ...flat('#243a78', [0, r * 0.16, r * 0.62 + r * 0.8]), rot: [90, 0, 0], sides: 14 }); }); }
  k.group({ at: at(-168, 26, -0.4), rot: 6 }, () => { for (let i = 0; i < 3; i++) k.group({ at: [i * 4.1, 0, (i % 2) * 0.8], rot: i * 5 - 4 }, () => { k.box(3.5, 6.6, 3, { ...shine([C.mint, C.rasp, C.mango][i]), round: 0.5 }); k.box(3.2, 0.12, 0.2, flat(C.ink, [0, 4.3, 1.5])); for (const y of [4.8, 2.6]) k.box(0.24, 1.3, 0.3, shine(C.steel, [-1.2, y, 1.6])); }); });
  k.sign({ at: [at(-164, 26)[0], at(-164, 26)[1] + 8.2, 27.2], rot: 4, size: [10, 2.4], text: 'FRIDGES! KEEP WARM!', fg: C.white, bg: C.navy }); crowd(k, at(-157.5, 27), 20);
  for (const [x, z, y, s] of [[-96, 27.4, 40, 1.2], [-77, 53.4, 200, 1.5], [-184, 53, 170, 1.1]]) { const p = at(x, z); k.group({ at: p, rot: y, scale: s }, () => snowcat(k)); }
}
/** Three balls, two ears, one fish. */
export function snowcat(k: TrackKit): void {
  k.ball(1.7, { mat: 'drift', at: [0, 1.2, 0], seg: 14 }); k.ball(1.2, { mat: 'drift', at: [0, 3.2, 0], seg: 12 }); k.ball(0.95, { mat: 'drift', at: [0, 4.8, 0], seg: 12 }); for (const q of [-1, 1]) { k.cone(0.34, 0.8, { mat: 'drift', at: [q * 0.5, 5.4, 0], sides: 6 }); k.ball(0.13, flat(C.ink, [q * 0.34, 5, 0.86], { seg: 6 })); k.tube([[q * 1, 3.6, 0], [q * 2.2, 4.5, 0.3]], 0.1, { ...flat('#6b4426'), sides: 5 }); }
  k.cone(0.2, 0.9, { ...flat(C.mango, [0, 4.72, 0.8], { rot: [90, 0, 0] }), sides: 7 }); k.torus(0.86, 0.22, { ...flat(C.teal, [0, 4.02, 0]), seg: 14, sides: 6 });
}
