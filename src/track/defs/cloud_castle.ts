// The castle of cloud: the courtyard with the runway, the wall and the towers behind it, the last bend home.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import { C, flat, lamp, shine } from './cloud_look.ts';
import { cloudRoad, cumulus, lane, type Puff } from './cloud_puffs.ts';
import * as P from './cloud_plan.ts';

const { COURT } = P, Y = COURT.y;
/** The courtyard: x from .. to, z from .. to. Its north side is the wall of the castle. */
export const YARD = { x0: -62, x1: P.BALCONY, z0: -16, z1: 19, wall: 12 };

/** A round tower with a pointed hat, a collar of battlements, windows on the side that looks along `face` and a flag on top. */
export function tower(k: TrackKit, at: V3, r: number, h: number, o: { hat?: Hex; face?: number; flag?: Hex; windows?: number; hatH?: number } = {}): void {
  const hat = o.hat ?? C.pink, H = o.hatH ?? r * 2.3;
  k.group({ at, rot: o.face ?? 0 }, () => {
    k.cyl(r, h, { mat: 'stone', r2: r * 0.93, sides: 22, surf: 'slick' }); k.cyl(r * 0.95, 1.6, { mat: 'stone', at: [0, h - 0.2, 0], r2: r * 1.2, sides: 22, solid: false }); k.cyl(r * 1.2, 2, { mat: 'stone', at: [0, h + 1.4, 0], sides: 22, solid: false });
    k.torus(r * 1.21, 0.28, shine(C.gold, [0, h + 1.5, 0], { solid: false, seg: 26, sides: 6 })); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; k.box(r * 0.42, 1.5, 0.9, { mat: 'stone', at: [Math.sin(a) * r * 1.12, h + 3.3, Math.cos(a) * r * 1.12], rot: a * 180 / Math.PI, solid: false }); }
    k.lathe([[r * 1.06, 0], [r * 0.98, 0.7], [r * 0.62, H * 0.36], [r * 0.3, H * 0.7], [0.25, H]], { mat: 'roof', tint: hat, at: [0, h + 3.2, 0], sides: 22, solid: false }); k.ball(r * 0.13 + 0.25, shine(C.gold, [0, h + 3.3 + H, 0], { solid: false, seg: 10 }));
    if (o.flag) k.group({ at: [0, h + 3.4 + H, 0] }, () => { k.cyl(0.14, 5.4, shine(C.gold, [0, 0, 0], { solid: false, sides: 6 })); k.cloth([0.1, 5.2, 0], [4.6, 4.2, 0], [4.4, 3.4, 0], [0.1, 2.6, 0], { mat: 'cloth', tint: o.flag, solid: false, wave: 0.5, seg: 6 }); });
    const n = o.windows ?? 2; for (let i = 0; i < n; i++) window(k, [0, h * (0.36 + 0.44 * i / Math.max(1, n - 1)), r * 0.975], r * 0.3);
  });
}
/** A pointed window with a warm light behind it. Faces +z. */
export function window(k: TrackKit, at: V3, w: number): void {
  const arch = (s: number): [number, number][] => [[-w * s, 0], [w * s, 0], [w * s, w * 1.5 * s], [w * 0.62 * s, w * 2.3 * s], [0, w * 2.8 * s], [-w * 0.62 * s, w * 2.3 * s], [-w * s, w * 1.5 * s]];
  k.group({ at }, () => { k.extrude(arch(1.28), 0.5, shine(C.gold, [0, -w * 0.3, 0], { solid: false })); k.extrude(arch(1), 0.5, k.hasMat('pane') ? { mat: 'pane', at: [0, 0, 0.12], solid: false } : flat('#5a6fc4', [0, 0, 0.12], { solid: false })); /* on the Backside somebody has lit the lamps */ k.box(0.16, w * 2.4, 0.2, shine(C.gold, [0, 0, 0.45], { solid: false })); k.box(w * 2, 0.16, 0.2, shine(C.gold, [0, w * 1.2, 0.45], { solid: false })); });
}
/** A wall with battlements from a to b ([x, z]), standing on `y`. */
export function rampart(k: TrackKit, a: [number, number], b: [number, number], y: number, h: number, t = 2.4): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI, n = Math.round(L / 4.4);
  k.group({ at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: yaw }, () => { k.box(L, h, t, { mat: 'stone', surf: 'slick' }); k.box(L, 0.7, t + 0.9, { mat: 'stone', at: [0, h - 0.4, 0], solid: false }); for (let i = 0; i < n; i++) k.box(L / n * 0.56, 1.9, t + 0.5, { mat: 'stone', at: [(i + 0.5) / n * L - L / 2, h + 0.3, 0], solid: false }); });
}

/** The gate over the finish line: two turrets and a garland of flags between them, high enough for any leap. */
function gate(k: TrackKit): void {
  for (const q of [-1, 1]) tower(k, [0, Y, q * 14.4], 2.5, 13, { hat: q < 0 ? C.sky : C.pink, face: -90, flag: q < 0 ? C.pink : C.sky, windows: 1 });
  k.group({ at: [0, Y + 11.4, 0] }, () => {
    k.tube(Array.from({ length: 13 }, (_, i): V3 => { const u = i / 6 - 1; return [0, 3.4 * (1 - u * u) - 0.4, u * 12.6]; }), 1.15, { mat: 'cloud', solid: false, sides: 12 });
    const l: Puff[] = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; l.push([k.rng.range(-0.5, 0.5), 3.4 * (1 - u * u) - 0.4 + k.rng.range(-0.3, 0.5), u * 12.4, k.rng.range(1.3, 2.1)]); } k.add(cumulus(l), { mat: 'cloud', solid: false });
  });
  for (const q of [-1, 1]) k.sign({ at: [q * 2.35, Y + 14.3, 0], rot: q * 90, size: [15, 3.2], fg: C.ink, bg: C.cream, border: C.gold, shape: 'round', font: 'display', text: 'CLOUD NINE' });
}

export function castle(k: TrackKit): void {
  const { x0, x1, z0, z1, wall } = YARD, R = k.rng;
  // the floor: tiles in the colours of sweets, and the runway across them, a hand higher
  k.box(x1 - x0 - 9, 2, z1 - z0, { mat: 'court', at: [(x0 + 9 + x1) / 2, Y - 2, (z0 + z1) / 2] }); k.box(9, 2, 23, { mat: 'court', at: [x0 + 4.5, Y - 2, z0 + 11.5] }); k.box(9, 2, 12, { mat: 'court', at: [x0 + 4.5, Y - 2.4, z1 - 6] }); // the corner where the last bend comes in lies a little lower: it used to cut through the edge of the road
  lane(k, [-47, -30, -10, 10, 30, 50, x1 - 0.2].map((x) => ({ x, y: Y + 0.3, z: 0, w: x < -46 ? 9 : 9.6 })), { mat: 'lane', thick: 0.5 });
  // what it stands on: a cloud as big as a town
  const l: Puff[] = []; for (let x = x0 - 2; x < x1 - 4; x += R.range(5, 8.5)) { const r = R.range(3, 6.4); l.push([x, Y + 0.9 - r * 0.86, z1 + r * 0.62, r]); if (R.next() < 0.6) l.push([x + 2, Y - r * 1.4, z1 + r * 1.3, r * 0.8]); }
  for (const z of [-12, -3, 5, 13]) l.push([x1 - 1.4, Y - 5.6 + R.range(-0.6, 0), z, R.range(4, 5)]); for (const z of [-15, 26]) l.push([x1 - 3, Y - 2, z, 4.6]);
  for (let i = 0; i < 40; i++) { const u = R.next(), r = 7 + 11 * R.next(); l.push([R.range(-62, 58) * (1 - u * 0.34), Y - 1.6 - r - u * 30, R.range(-66, 16) * (1 - u * 0.4) - 8 * u, r]); }
  for (const [x, z] of [[-72, -30], [-78, -52], [-60, -74], [-30, -82], [6, -92], [44, -92], [76, -74], [80, -48], [74, -26]]) { const r = R.range(11, 16); l.push([x, Y - r * 0.62, z, r], [x * 1.08, Y - r * 0.2, z + 4, r * 0.6]); }
  k.add(cumulus(l.map(([x, y, z, r]): Puff => [x, Math.abs(x + 33) < 8.5 + r * 0.8 && z > 8 ? Math.min(y, Y - 4 - r) : y, z, r]) /* there her tail comes in, and a heap of cloud on the way looks like a wall */, { fine: 0.22 }), { mat: 'cloud', solid: false }); k.box(118, 2, 44, { mat: 'stone', at: [0, Y - 2.2, -39], solid: false });
  // the wall, and behind it the part of the castle that is a castle
  rampart(k, [x0 + 4, z0 - 2], [x1 - 6, z0 - 2], Y, wall);
  tower(k, [x0 + 2, Y, z0 - 3], 5.2, 24, { hat: C.lilac, flag: C.sun }); tower(k, [x1 - 5, Y - 4, z0 - 3], 4.6, 25, { hat: C.sky, flag: C.pink, face: 30 });
  tower(k, [-36, Y - 1, -46], 9.5, 50, { hat: C.pink, flag: C.sun, windows: 4, face: 6 }); tower(k, [-17, Y - 1, -37], 6, 34, { hat: C.sky, windows: 3, flag: C.pink, face: 10 }); tower(k, [-54, Y - 1, -36], 5, 31, { hat: C.sky, windows: 3 }); tower(k, [-31, Y + 30, -33.5], 2.4, 11, { hat: C.sun, windows: 1 });
  k.box(30, 25, 20, { mat: 'stone', at: [-35, Y - 1, -34], solid: false }); k.prism(32, 9, 22, { mat: 'roof', tint: C.pink, at: [-35, Y + 24, -34], solid: false }); k.ball(4.4, shine(C.gold, [-35, Y + 28, -23.4], { solid: false, scale: [1, 1, 0.12] })); k.ball(3.8, flat(C.cream, [-35, Y + 28, -23.1], { solid: false, scale: [1, 1, 0.12] }));
  for (const [a, h] of [[0, 2.9], [90, 2]] as const) k.group({ at: [-35, Y + 28, -22.5], rot: [0, 0, a] }, () => { k.box(0.35, h, 0.2, flat(C.ink, [0, 0, 0], { solid: false })); }); // always nine: that is what the place is called after
  for (const x of [-46, -35, -24]) window(k, [x, Y + 14.5, -23.9], 1.7);
  { const s = G.shape(), z = z1 - 0.3; for (const [x, y, d] of [[-47, 0, 0], [-19, 0, 0], [-44, -2.2, 5.5], [-22, -2.2, 5.5]] as const) G.vert(s, x, Y + y, z + d, 0, 0.93, 0.37, x, d); s.i.push(0, 2, 3, 0, 3, 1); k.add(s, { mat: 'court', surf: 'road' }); } // where the tail comes in on the last lap: whoever runs a little on its side shall not end up under the floor
  // the garden side: a balustrade of small clouds, lanterns, trees like lollipops
  for (let x = x0 + 6; x < x1 - 6; x += 10.5) { if (Math.abs(x) > 5 && Math.abs(x + 35) > 7 /* her tail comes in here */) { k.cyl(0.55, 3.4, { mat: 'stone', at: [x, Y, z1 - 2.6], r2: 0.4, sides: 10 }); k.ball(0.95, lamp(C.sun, [x, Y + 4.1, z1 - 2.6], { seg: 12 })); } }
  for (const [x, z, h, c] of [[5, 14.8, 7, C.mint], [-53, 14.2, 8.5, C.pink] /* not further on: from the tail one sees her face there */, [-12, 14.6, 6.4, C.mint], [16, 14.8, 7.4, C.pink], [33, 14.2, 8.6, C.mint], [-7, -13.4, 7, C.pink], [-20, -13.4, 6, C.mint], [46, -13.6, 6.4, C.mint]] as const) { k.cyl(0.42, h * 0.6, flat(C.wood, [x, Y, z], { sides: 8 })); k.ball(h * 0.3, { mat: 'shrub', tint: c, at: [x, Y + h * 0.72, z], solid: false, seg: 14 }); k.ball(h * 0.2, { mat: 'shrub', tint: c, at: [x + 0.5, Y + h * 1.02, z], solid: false, seg: 12 }); }
  gate(k); cloudRoad(k, P.HOME, { size: 2.6, skip: (i, q) => i > 9 || (i > 3 && q < 0) });
  // outside the last bend the courtyard goes on for a bit, with a bank of cloud behind it: whoever comes off the last drum too wide used to land beside the road
  { const s = G.shape(), xs: [number, number][] = [[-86, 117.9], [-78, 118.05], [-70, 118.3], [-63, 119.75], [-61.8, Y]]; xs.forEach(([x, y], i) => { const [a, b] = [xs[Math.max(0, i - 1)], xs[Math.min(xs.length - 1, i + 1)]], u = (b[1] - a[1]) / (b[0] - a[0]), m = Math.hypot(1, u); for (const z of [-17, 7]) G.vert(s, x, y, z, -u / m, 1 / m, 0, x, z); if (i) { const p = i * 2 - 2; s.i.push(p, p + 1, p + 3, p, p + 3, p + 2); } }); k.add(s, { mat: 'court', surf: 'road' });
    k.blocker(23, 9, 1, { at: [-74.5, 117, -17.4], surf: 'slick' }); k.blocker(1, 9, 18.5, { at: [-63.5, 117, -14.4], rot: 69, surf: 'slick' }); /* the second one leads past the foot of the round tower, where one got stuck */ const p: Puff[] = [[-64.6, 118, 16.6, 3.6], [-60.4, 118.4, 21, 3.4], [-68.5, 118.6, -18.6, 3.1], [-64, 119.2, -17, 3.2], [-59.6, 119.9, -15.2, 2.9], [-56.2, 119.8, -13.4, 1.9]]; /* the first two hide the corner of the courtyard on the other side */ for (let x = -87; x < -66; x += 4) { const r = R.range(3.4, 4.6); p.push([x, 119 - r * 0.2, -18.6 - r * 0.4, r], [x + 1.5, 115.4, -17, r * 0.9]); } for (let z = -13; z < 8; z += 5) p.push([-87.4, 116.6, z, 3.6]); k.add(cumulus(p), { mat: 'cloud', solid: false }); }
  // on the other side, inside the clouds at the corner: whoever comes off the last drum too low runs along the side of the top step and off its end, and slipped in under the tiles there. A slope nobody sees takes him up onto them, and what gets in all the same is fetched at once
  { const s = G.shape(), xs: [number, number][] = [[-69.5, 116], [-66.5, 117.2], [-64, 118.5], [-62.7, 119.15], [-61.9, 119.5]]; xs.forEach(([x, y], i) => { for (const z of [8, 21]) G.vert(s, x, y, z, -0.42, 0.91, 0, x, z); if (i) { const p = i * 2 - 2; s.i.push(p, p + 1, p + 3, p, p + 3, p + 2); } }); k.add(s, { mat: '', only: 'collision', surf: 'road' }); k.blocker(6.6, 0.1, 8.5, { at: [-57.4, 117.72, 13.4], surf: 'kill' }); }
}

/** The three giant steps in front of the last bend, and the drum-roll of small ones for whoever sees them for the first time. */
export function steps(k: TrackKit): void {
  for (let i = 1; i <= P.STAIRS.n; i++) {
    const y = P.FOOT.y + i * P.STAIRS.rise, c = P.from(P.FOOT, (i - 1) * P.STAIRS.run, 0, y), end = P.from(c, P.STAIRS.run + (i === P.STAIRS.n ? 0 : 3));
    lane(k, [c, P.from(c, 7), P.from(c, 14), end].map((q) => ({ ...q, w: 10 })), { mat: 'lane', thick: 0.6 }); k.box(19.6, P.STAIRS.rise + 0.4, P.STAIRS.run, { mat: 'rope', tint: '#ffb3c8', at: P.at(c, P.STAIRS.run / 2 + 0.25, 0, y - P.STAIRS.rise - 1), rot: c.yaw }); // a little behind the edge of the tread: two faces in one plane would fight
    const l: Puff[] = []; for (const q of [-1, 1]) for (let f = 1; f < P.STAIRS.run + 2; f += 4.6) { const r = k.rng.range(2.4, 3.8); l.push([...P.at(c, f, q * (10 + r * 0.6), y + 0.8 - r * 0.8), r]); } for (let j = 0; j < 4; j++) { const r = k.rng.range(5, 8); l.push([...P.at(c, 4 + j * 5, k.rng.range(-5, 5), y - P.STAIRS.rise - 1 - r * 0.8), r]); }
    k.add(cumulus(l), { mat: 'cloud', solid: false });
  }
}
