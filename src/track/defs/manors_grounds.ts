// Bad Manors, part 3: out of doors. The graveyard on its causeway, the tomato soup in the moat, the drawbridge that claps, and the front of the house, which is a face.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { AMBER, BRASS, CREAM, CRIMSON, GOLD, INK, IRON, MOSS, PALE, STONE, gloss, lamp, masonry, matte, stare, thin } from './manors_look.ts';
import { BALL, BANK, DOWN, HALL, LEAF, ROOM, SILL, SOUP, TOWER, YARD, beside, clap } from './manors_plan.ts';
import { ghost, portrait } from './manors_folk.ts';
import { arc, bat, candles, flat, gothic, grave, noodle, post, pumpkin, railings, tree, web } from './manors_things.ts';

/** Half the width of the causeway, and where it begins in the south. */
export const ISLE = 18, SOUTH = -46;
const RAD = Math.PI / 180;

/** Soup wherever one could fall out of doors, and hills all round it. `back` here and below = the Backside, where one comes from the house: whatever looks at the road or can be read is turned round. */
export function land(k: TrackKit, back = false): void {
  for (const [x0, x1, z0, z1] of [[-86, 150, -32, 154], [-86, -11, SOUTH, -32], [11, 150, SOUTH, -32]]) k.quad([x0, SOUP, z1], [x1, SOUP, z1], [x1, SOUP, z0], [x0, SOUP, z0], { mat: 'soup' });
  k.terrain(-520, -420, 520, 620, 26, (x, z) => { if (x > -160 && x < 62 && z > -150 && z < -64) return -40; /* the crypt is dug into it */ const d = Math.hypot((x - 20) / 1.25, (z - 60) / 1.1); return -7 + 74 * Math.max(0, Math.min(1, (d - 210) / 190)) ** 1.6 + 7 * Math.sin(x * 0.021 + z * 0.013) * Math.min(1, Math.max(0, (d - 180) / 60)); }, { mat: 'grass', tint: '#7f8fc9', solid: false });
  soup(k, back);
}

/** What swims in it. The croutons are as big as sofas, and the noodles have something to say. */
export function soup(k: TrackKit, back = false): void {
  const bob = (name: string, ph: number, list: [number, number, number][], extra?: () => void): void => { k.mover(name, { motion: (t, p, q) => { p.set(0, 0.28 * Math.sin(t * 1.3 + ph), 0); q.identity(); }, solid: false, build: () => k.deco(() => { for (const [x, z, s] of list) k.box(3.4 * s, 2.2 * s, 3 * s, matte('#d8964a', [x, SOUP - 0.9 * s, z], { rot: [7, x * 31 + z * 17, 6], round: 0.35 * s })); extra?.(); }) }); };
  bob('croutonsA', 0, [[-27, 22, 1.2], [-36, 34, 1.7], [-49, 12, 1.4], [-24, 97, 1], [-58, 76, 2], [27, 44, 1.1], [30, 88, 1.3], [-30, -14, 1.3], [-70, 40, 1.6]], () => { if (back) [...'BYE!'].forEach((c, i) => noodle(k, [-59 + i * 9.4, SOUP + 0.5, 60 - i * 1.6], c, 10, { rot: [66, 4 + i * 5, 6 - i * 4] })); else [...'BOO!'].forEach((c, i) => noodle(k, [-31 - i * 9.4, SOUP + 0.5, 88 - i * 1.6], c, 10, { rot: [66, 184 + i * 5, 6 - i * 4] })); });
  bob('croutonsB', 2.1, [[-44, 52, 1.5], [-23, 62, 1], [-62, 104, 1.8], [-30, 118, 1.3], [26, 14, 1.4], [28, 112, 1.2], [-54, -8, 1.6], [-76, 88, 1.4]], () => { for (const [x, z, a] of [[-26, 45, 20], [-40, 20, 130], [27, 66, 70], [-64, 60, 200]]) for (let i = 0; i < 3; i++) k.ball(1.4, matte(MOSS, [x + Math.cos((a + i * 38) * RAD) * 2, SOUP, z + Math.sin((a + i * 38) * RAD) * 2], { seg: 8, scale: [1.3, 0.14, 0.6], rot: a + i * 38 })); });
  // the spoon somebody left in it, a good forty units of silver
  k.deco(() => k.group({ at: [-50, SOUP - 3, 134], rot: [-24, -36, -16] }, () => { k.ball(6, gloss('#c9cfe8', [0, 3, 0], { seg: 18, scale: [1, 1.35, 0.32] })); k.tube([[0, 9, 0], [0, 16, -0.6], [0, 30, 0], [0, 40, 1.2]], (t) => 0.9 + 0.5 * t, gloss('#c9cfe8', undefined, { sides: 8, step: 3 })); k.ball(2.4, gloss('#c9cfe8', [0, 41, 1.2], { seg: 10, scale: [1, 1.2, 0.5] })); for (const s of [-1, 1]) k.cone(0.9, 2, gloss('#c9cfe8', [s * 1.3, 43, 1.2], { sides: 6 })); }));
}

const EPITAPHS = ['TOM\n1881-85  1885-91\n1891-97  1897-04\n1904  1905-12\n1912-19  1919-26\n1926-39', 'I TOLD YOU\nI WAS HUNGRY', 'CURIOSITY.', 'BACK IN\n5 MINUTES', 'HERE LIES MITTENS.\nAND LIES.\nAND LIES.', '9 OF 9', 'IT WAS\nTHE CUCUMBER', 'JUST\nRESTING', 'NOT HERE.\nTRY THE SOFA', 'LANDED ON\nHIS FEET', 'BELOVED\nOPENER OF CANS', 'FELL OFF.\nPUSHED, ACTUALLY'];

export function graveyard(k: TrackKit, back = false): void {
  const cut = -28, thin = back ? 0.09 : undefined; k.box(ISLE * 2, 5.94, BANK - 2 - cut, { mat: 'stone', tint: PALE, top: 'grass', at: [0, -6, (BANK - 2 + cut) / 2] });
  for (const s of [-1, 1]) k.box(ISLE - 11, 5.94, cut - SOUTH, { mat: 'stone', tint: PALE, top: 'grass', at: [s * (ISLE + 11) / 2, -6, (cut + SOUTH) / 2] }); // the road comes up out of the ground between these two
  k.box(17, 6, 5, { mat: 'stone', tint: PALE, at: [0, -6.02, BANK - 2.6] });
  k.road([...DOWN.pts.slice(-7).map(({ p }) => ({ p, w: 8 })), ...YARD.pts], { mat: 'path', side: 'stone', thick: 0.4, curb: 'stone', curbH: 0.34, curbW: 0.8 });
  // lanterns along both kerbs: at full speed they are the road
  for (const s of [-1, 1]) beside(YARD.pts, s * 9.9, 4, 1).forEach(({ at, yaw }, i) => { if (at[2] < BANK - 3) post(k, at, { rot: yaw + s * 90 + 180 }); if (i % 2 === 0 && at[2] < 90) k.light([at[0], 4, at[2]], '#ffb45a', { intensity: 0.8, radius: 15, flicker: 'candle' }); });
  for (const s of [-1, 1]) { railings(k, [s * (ISLE - 0.4), -0.06, SOUTH + 1], [s * (ISLE - 0.4), -0.06, BANK - 3], thin); railings(k, [s * 11.3, -0.06, SOUTH + 1], [s * 11.3, -0.06, cut - 4], thin); }
  // the residents
  const road = YARD.pts.map((q) => q.p), clear = (x: number, z: number): boolean => road.every((p) => Math.hypot(p[0] - x, p[2] - z) > 11.6); let n = 0, e = 0;
  for (let z = -26; z < BANK - 6; z += 6.4) for (const s of [-1, 1]) { const x = s * (13.2 + k.rng.range(0, 2.4)), kind = [0, 1, 4, 2, 0, 3, 1][n % 7]; if (!clear(x, z) || (back && s < 0 && z > -21 && z < -3)) continue; /* the way back needs the room for a bed */ const lean = k.rng.range(-7, 7), rot = (back ? 0 : 180) + (back ? -s : s) * k.rng.range(4, 26); grave(k, kind, [x, -0.06, z], { rot, lean, scale: k.rng.range(0.92, 1.25), tint: n % 3 ? PALE : '#c9b8e0' }); if ((kind === 0 || kind === 1) && e < EPITAPHS.length && z > 6) k.deco(() => k.group({ at: [x, -0.06, z], rot: [lean, rot, lean * 0.6] }, () => k.sign({ at: [0, kind ? 2 : 2.1, 0.42], size: [2.4, 2.2], text: EPITAPHS[e++], fg: '#3a2f5a', font: 'serif' }))); n++; }
  for (const [x, z, s, i] of [[16.4, -20, 1, 0], [-16.2, 12, 1.15, 1], [16.2, 31, 0.9, 1], [-16.6, 58, 1, 0], [16.4, 66, 1.2, 0], [-16, 98, 0.9, 1], [16.2, 104, 1.05, 1]]) tree(k, i, [x, -0.1, z], { rot: 180 + x * 4, scale: s });
  for (const [x, z, s] of [[10.6, 9, 1.1], [-10.9, 17.4, 0.8], [-12.2, 18.6, 1.3], [-10.8, 75, 1.2], [11.2, 88, 0.9], [12.6, 90, 1.4], [-11.2, 108, 1.1]]) pumpkin(k, [x, -0.06, z], { rot: (back ? 0 : 180) - Math.sign(x) * 24, scale: s });
  gate(k, back); resident(k, back); welcome(k, back);
}

/** Over the starting line: the name of the house in wrought iron, and two who are paid to sit still. */
export function gate(k: TrackKit, back = false): void {
  for (const s of [-1, 1]) { k.box(2.6, 12.4, 2.6, { ...masonry(PALE, [s * 11, -0.1, 3]), grad: 0.3 }); k.deco(() => { k.box(3.3, 0.7, 3.3, matte(PALE, [s * 11, 12.3, 3])); k.group({ at: [s * 11, 13, 3], rot: back ? -s * 14 : 180 - s * 14 }, () => { k.lathe([[1.1, 0], [1.2, 0.7], [0.75, 2], [0.5, 2.4]], matte('#8f86c9', undefined, { sides: 10 })); k.ball(0.95, matte('#8f86c9', [0, 3, 0.15], { seg: 10 })); for (const q of [-1, 1]) { k.cone(0.36, 0.9, matte('#8f86c9', [q * 0.52, 3.6, 0.1], { sides: 5 })); k.ball(0.16, stare(AMBER, [q * 0.36, 3.15, 0.98], { seg: 6 })); k.add(flat([[0, 0], [q * 2.4, 1.4], [q * 2, 0.4], [q * 1.4, 0.3], [q * 1.1, -0.4]], 0.16), matte('#7a72b8', [q * 0.6, 1.5, -0.5], { rot: [0, q * -24, 0] })); } }); }); }
  k.deco(() => {
    const A = (r: number): V3[] => Array.from({ length: 15 }, (_, i): V3 => { const a = (180 - i * (180 / 14)) * RAD; return [Math.cos(a) * 9.8, 12 + Math.sin(a) * r, 3]; }); k.tube(A(5.6), 0.26, gloss(IRON, undefined, { sides: 6, step: 2 })); k.tube(A(1.6), 0.26, gloss(IRON, undefined, { sides: 6, step: 2 })); for (let i = 1; i < 14; i++) { const a = (180 - i * (180 / 14)) * RAD, x = Math.cos(a) * 9.8, y0 = 12 + Math.sin(a) * 1.6, y1 = 12 + Math.sin(a) * 5.6; k.cone(0.2, 1, gloss(IRON, [x, y1, 3], { sides: 4 })); if (Math.abs(x) > 8) k.box(0.16, y1 - y0, 0.16, gloss(IRON, [x, y0, 3])); }
    if (back) { k.sign({ at: [0, 15.4, 3.2], size: [17, 3], text: 'GOOD MOURNING', fg: '#ffe9b8', bg: '#7a2a5a', border: GOLD, font: 'display', shape: 'shield', glow: 0.5 }); k.sign({ at: [0, 12.9, 3.25], size: [7, 1.2], text: 'PLEASE COME AGAIN. AT NIGHT.', fg: '#fff0d8', font: 'serif' }); } else k.sign({ at: [0, 15.4, 2.8], rot: 180, size: [15.4, 3], text: 'BAD MANORS', fg: '#ffd98a', bg: '#2a1c48', border: GOLD, font: 'display', shape: 'shield', glow: 0.5 }); if (!back) k.sign({ at: [0, 12.9, 2.75], rot: 180, size: [7, 1.2], text: 'EST. 1431 · 1477 · 1503 …', fg: '#e8dcff', font: 'serif' });
  });
  web(k, [9.6, 12.3, 3], 3, { rot: 180 });
}

/** Everybody here has nine lives and most are between two of them. This one would like some more. */
function resident(k: TrackKit, back = false): void {
  const [x, z] = [-13.4, 37]; k.deco(() => { k.box(4.6, 0.2, 6.6, matte('#2f2038', [x, -0.1, z])); for (let i = 0; i < 9; i++) k.ball(1, { mat: 'earth', at: [x + 3 * Math.cos(i * 40 * RAD), 0, z + 4 * Math.sin(i * 40 * RAD)], seg: 7, squash: 0.6 }); });
  k.mover('more', { motion: (t, p, q) => { const u = (t % 5) / 5, up = Math.min(1, Math.max(0, Math.sin(u * Math.PI * 2) * 3)); p.set(x, -5 + 5 * up, z); q.set(0, 0, Math.sin(0.06 * Math.sin(t * 9) * up), 1).normalize(); }, solid: false, build: () => k.group(back ? { rot: 180 } : {}, () => k.deco(() => {
    k.tube([[0, 0, 0], [0.1, 2, 0], [0, 4, -0.2]], (t) => 0.75 - 0.15 * t, matte('#9fd0a0', undefined, { sides: 8, step: 0.8 })); k.torus(0.72, 0.18, matte(CREAM, [0.05, 2.2, 0], { seg: 10, sides: 4, rot: [8, 0, 4] })); for (const [a, b] of [[-0.6, 4.4], [0, 4.7], [0.6, 4.4]]) k.ball(0.42, matte('#9fd0a0', [a, b, -0.2], { seg: 8 }));
    k.lathe([[1, 4.8], [1.6, 5.9], [1.4, 5.9], [0.9, 5.1], [0, 5]], gloss(CRIMSON, [0, 0, -0.2], { sides: 14 })); k.sign({ at: [0, 5.4, -1.62], rot: [14, 180, 0], size: [1.9, 0.8], text: 'MORE?', fg: CREAM, font: 'hand' });
  })) });
}
/** Two of the staff wait at the kerb. They have been told to look frightening; one of them is waving. */
function welcome(k: TrackKit, back = false): void {
  const at: [number, number, number, 'maid' | 'garden' | 'top', 'up' | 'out'][] = [[-13.8, 26, 150, 'maid', 'up'], [13.6, 47, 205, 'garden', 'out'], [14, 80, 200, 'top', 'up']];
  k.mover('staff', { motion: (t, p, q) => { p.set(0, 0.6 + 0.5 * Math.sin(t * 1.6), 0); q.identity(); }, solid: false, castShadow: false, build: () => { for (const [x, z, rot, hat, arms] of at) ghost(k, [x, 0, z], { rot: back ? 180 - rot : rot, scale: 1.35, hat, arms, mood: 'smile' }); } });
}

/** Two leaves with a hinge each. When they come down they applaud. */
export function drawbridge(k: TrackKit): void {
  const TILT = 20 * RAD;
  for (const s of [1, -1]) k.mover(s > 0 ? 'leafA' : 'leafB', { motion: (t, p, q) => { p.set(0, 0, s > 0 ? BANK : SILL); q.set(Math.sin((-s * TILT * clap(t)) / 2), 0, 0, Math.cos((-s * TILT * clap(t)) / 2)); }, build: () => {
    k.box(15, 0.9, LEAF - 0.04, { mat: 'oak', at: [0, -0.9, (s * LEAF) / 2], surf: { type: 'ramp', foot: 'wood' } });
    for (const x of [-7.9, 7.9]) k.box(0.8, 1.5, LEAF - 0.04, gloss(IRON, [x, -1, (s * LEAF) / 2]));
    k.deco(() => { for (const x of [-7.9, 7.9]) for (let i = 1; i < 5; i++) k.ball(0.34, lamp(AMBER, [x, 0.75, s * i * 3.6], { seg: 6 })); // a paw on the end of each: this is what claps
      const z = s * (LEAF - 4.4); k.cyl(2.6, 0.05, matte('#ffe9b8', [0, 0.02, z - s * 0.8], { sides: 18, scale: [1.15, 1, 0.9] })); for (const [x, d] of [[-3, 1.6], [-1.1, 3], [1.1, 3], [3, 1.6]]) k.cyl(0.95, 0.05, matte('#ffe9b8', [x, 0.02, z + s * d], { sides: 12 })); });
  } });
  k.box(17, 6, 5, { mat: 'stone', tint: PALE, at: [0, -6.02, SILL + 2.5] });
}

/** The front of the house: two windows for eyes, two roofs for ears, and a gate that has been showing its teeth since 1431. */
export function front(k: TrackKit): void {
  const y = -6, t = 14, z0 = SILL + 3, z = z0 + t / 2, R = 8.6; gateway(k, z0);
  k.wall([48, z], [-48, z], { mat: 'stone', tint: STONE, y, h: 62, t, openings: [{ at: 48, w: 16.1, y: 6, h: 15.1 }], grad: 0.35 });
  k.stairs({ w: 16, rise: HALL, run: 12.1, mat: 'flags', at: [0, 0, SILL + 2] }); // up to where the floor of the hall begins, exactly: a slow cat stops at the smallest edge
  for (const s of [-1, 1]) {
    k.box(26, 66, 18, { mat: 'stone', tint: STONE, at: [s * 33, -6, z], grad: 0.35 });
    k.deco(() => {
      k.extrude([[-15.5, 0], [15.5, 0], [s * 6, 38]], 20, { mat: 'slate', at: [s * 33, 60, z] }); k.add(flat([[-8.5, 1.6], [8.5, 1.6], [s * 4.4, 24]], 0.5), lamp('#ff8fb0', [s * 33, 60, z0 - 2.9])); k.box(30, 1.6, 21, matte(PALE, [s * 33, 59.4, z]));
      // the eye: a rose window with a slit in it
      k.cyl(R + 2.6, 5.6, matte(PALE, [s * 18, 36, z0 + 1.2], { rot: [-90, 0, 0], sides: 32 })); k.cyl(R, 0.5, stare('#ffd45a', [s * 18, 36, z0 - 4.3], { rot: [-90, 0, 0], sides: 32 })); k.torus(R + 0.4, 0.8, matte('#c9c0ea', [s * 18, 36, z0 - 4.6], { rot: [90, 0, 0], seg: 32, sides: 6 }));
      for (let i = 0; i < 8; i++) k.box(0.34, R - 5.4, 0.3, matte('#8a5a3a', [s * 18 + Math.sin(i * 45 * RAD) * 5.4, 36 + Math.cos(i * 45 * RAD) * 5.4, z0 - 4.9], { rot: [0, 0, -i * 45] }));
      k.box(23, 2.6, 7, { mat: 'slate', at: [s * 18.6, 45.4, z0 - 3.4], rot: [16, 0, s * 13] });
      // whiskers, two banners, windows in the cheeks, and light under the chin
      for (const [y1, y2] of [[25, 29.5], [23, 23.5], [21, 17.6]]) k.tube([[s * 6.5, y1, z0 - 0.6], [s * 18, (y1 + y2) / 2 + 0.9, z0 - 4], [s * 32, y2, z0 - 5.4]], (q) => 0.42 - 0.26 * q, matte('#fff6e0', undefined, { sides: 6, step: 4 }));
      for (const x of [27.5, 38.5]) gothic(k, [s * x, 2, z0 - 2.1], { rot: 180, w: 6, h: 11, pane: x > 30 ? '#ffb45a' : '#ffcf73', cat: x > 30 });
      k.cloth([s * 45, 27, z0 - 2.6], [s * 38, 27, z0 - 2.6], [s * 38, 13.5, z0 - 2.8], [s * 45, 13.5, z0 - 2.8], { ...thin(CRIMSON), wave: 0.4, folds: 2, seg: 8 });
      k.lathe([[0.4, 0], [1.1, 1.4], [0.9, 1.8]], gloss(BRASS, [s * 10.2, 7.4, z0 - 1.4], { sides: 8 })); for (let i = 0; i < 3; i++) k.lathe([[0.1, 0], [0.8 - i * 0.2, 0.8], [0.4, 2], [0.02, 3.2 - i * 0.5]], lamp(['#ff8a3a', '#ffb45a', '#fff0c0'][i], [s * 10.2, 8.8, z0 - 1.4 - i * 0.12], { sides: 7 }));
      k.cone(1.35, 5, lamp('#d9cfc0', [s * 4.6, 15.2, z0 + 0.6], { sides: 10, rot: [180, 0, 0] })); for (const q of [1.7, 7]) k.cone(0.75, 2.2, lamp('#d9cfc0', [s * q, 15.2, z0 + 0.6], { sides: 8, rot: [180, 0, 0] }));
    }); k.light([s * 11, 10, z0 - 5], '#ff9a4a', { intensity: 1.3, radius: 20, flicker: 'candle' });
  }
  k.deco(() => {
    k.add(flat([...arc(-2.2, 1, 1.4, 90, 200, 4), ...arc(0, -1.2, 1.1, 215, 325, 4), ...arc(2.2, 1, 1.4, -20, 90, 4)], 1.6), lamp('#ff86a8', [0, 25.6, z0 - 0.7])); const lip = { ...matte('#3a2f6a'), sides: 6, step: 1.2 }; k.tube([[0, 23.6, z0 - 0.4], [0, 20.8, z0 - 0.5]], 0.5, lip); for (const s of [-1, 1]) k.tube([[0, 20.9, z0 - 0.5], [s * 2.6, 18.9, z0 - 0.6], [s * 6, 18.4, z0 - 0.6], [s * 9.4, 20, z0 - 0.5], [s * 10.6, 22, z0 - 0.4]], 0.5, lip);
    k.sign({ at: [0, 16.6, z0 - 0.12], rot: 180, size: [13, 1.7], text: 'PLEASE WIPE ALL PAWS', fg: '#ffe9b8', font: 'serif' });
    for (let i = -4; i <= 4; i++) if (Math.abs(i * 4.6) < 19) k.box(2.6, 3, 3, masonry(PALE, [i * 4.6, 56, z0 + 1.5])); k.prism(40, 14, 13, { mat: 'slate', at: [0, 56, z + 1], rot: 90 });
  });
  k.mover('pupils', { motion: (t, p, q) => { const v = t / 2.6 + 7, g = Math.floor(v), look = [0, -3, 2.4, 0, 3, -1.4, 0][g % 7], was = [0, -3, 2.4, 0, 3, -1.4, 0][(g + 6) % 7], u = Math.min(1, (v % 1) * 7); p.set(was + (look - was) * u * u * (3 - 2 * u), 0, 0); q.identity(); }, solid: false, castShadow: false, build: () => k.deco(() => { for (const s of [-1, 1]) { k.ball(1, matte(INK, [s * 18, 36, z0 - 4.9], { seg: 16, scale: [1.7, 7, 0.5] })); k.ball(0.8, lamp('#ffffff', [s * 18 + 2.6, 39, z0 - 5.1], { seg: 8, scale: [1, 1.2, 0.4] })); } }) });
}

/** Between the teeth: banners, a light in every corner, and the first two of the family, who look one over. */
function gateway(k: TrackKit, z0: number): void {
  for (const s of [-1, 1]) { k.deco(() => {
    for (const z of [z0 + 2.4, z0 + 11.4]) { k.cloth([s * 7.75, 13.4, z - 1.5], [s * 7.75, 13.4, z + 1.5], [s * 7.65, 5.6, z + 1.5], [s * 7.65, 5.6, z - 1.5], { ...thin(CRIMSON), wave: 0.2, folds: 2, seg: 6 }); k.cyl(0.16, 3.8, gloss(BRASS, [s * 7.6, 13.4, z - 1.9], { rot: [90, 0, 0], sides: 6 })); }
    portrait(k, s > 0 ? 1 : 3, [s * 7.9, 6.4, z0 + 6.9], 4.4, { rot: -s * 90 });
  }); candles(k, [s * 7, HALL, z0 + 13], { scale: 1.2 }); }
  k.light([0, 10, z0 + 8], '#ffb45a', { intensity: 1.5, radius: 18, flicker: 'candle' });
}

/** Everything the house is made of on the outside, as far as nobody has a room in it. */
export function shell(k: TrackKit): void {
  const { ball, dining, wing } = ROOM, base = -6, st = { mat: 'stone', tint: STONE, grad: 0.3 } as const, cellar = BALL - base - 1;
  k.box(86, 100, 150, { ...st, at: [-17, base, 276 + 76], solid: false }); // behind the hall, for whoever looks down from the glide
  k.box(ball[1] - ball[0] + 6, cellar, ball[3] - ball[2] + 6, { ...st, at: [(ball[0] + ball[1]) / 2, base, (ball[2] + ball[3]) / 2] });
  k.box(dining[1] - dining[0] + 6, cellar, 124, { ...st, at: [(dining[0] + dining[1]) / 2, base, 82] });
  k.box(1.6, 64, 26, { ...st, at: [37.2, base, 154] }); // where the ballroom shows between the wing and the hall
  k.box(37.5, 46 - base, 114, { ...st, at: [54.75, base, 85] }); k.box(14, 46 - base, 28 - wing[2], { ...st, at: [43, base, (28 + wing[2]) / 2] }); // the west wing, kept clear of the round tower
  k.deco(() => {
    k.prism(40, 16, 116, { mat: 'slate', at: [54.75, 46, 85] }); k.prism(17, 10, 42, { mat: 'slate', at: [43, 46, 7] }); k.prism(94, 26, 58, { mat: 'slate', at: [82, 58.6, 186] }); k.prism(58, 20, 122, { mat: 'slate', at: [107, 58.6, 82] });
    // the wing looks down on the graveyard with two rows of windows, and not all of them are empty
    for (let i = 0; i < 9; i++) for (const y of [4, 25]) gothic(k, [35.9, y, -4 + i * 17], { rot: -90, w: 6.4, h: y > 9 ? 13 : 14, pane: (i * 7 + y) % 5 < 2 ? '#3f3a86' : '#ffb95a', cat: (i * 3 + y) % 4 === 0 }); for (let i = 0; i < 9; i++) k.box(2.4, 40, 2, { ...st, at: [35, base, 4.5 + i * 17] });
    for (const z of [30, 66, 104]) { k.box(4, 13, 4, { ...st, at: [44, 50, z] }); for (const q of [-0.9, 0.9]) k.cyl(0.6, 2, matte('#b06a5a', [44 + q, 63, z], { sides: 7 })); }
    // the hat of the bell tower, with ears of its own
    const [x, , z] = TOWER; k.cone(37, 52, { mat: 'slate', at: [x, 96, z], sides: 28 }); for (const s of [-1, 1]) k.cone(8, 24, { mat: 'slate', at: [x - 14, 96, z + s * 23], sides: 5 }); k.torus(32.6, 1.4, matte(PALE, [x, 95.4, z], { seg: 36, sides: 6 })); for (const y of [30, 62]) k.torus(32, 0.8, matte(PALE, [x, y, z], { seg: 36, sides: 5 }));
    for (const a of [150, 180, 210, 240, 270]) for (const y of [8, 36, 70]) if (!(y === 36 && a > 200)) gothic(k, [x + Math.cos(a * RAD) * 31.7, y, z + Math.sin(a * RAD) * 31.7], { rot: 90 - a, w: 5, h: 12, pane: (a / 30 + y) % 3 < 1.4 ? '#ffb95a' : '#3f3a86', cat: a === 180 });
  });
  for (const [i, r, y, n] of [[0, 30, 74, 7], [1, 17, 48, 5]]) k.mover(`bats${i}`, { motion: (t, p, q) => { const a = t * (i ? -0.5 : 0.36); p.set(Math.cos(a) * 14, y + 3 * Math.sin(t * 0.9 + i), 132 + Math.sin(a) * 10); q.set(0, Math.sin(-a / 2), 0, Math.cos(-a / 2)); }, solid: false, castShadow: false, build: () => { for (let j = 0; j < n; j++) { const a = (j / n) * 5 + i; bat(k, [Math.cos(a) * r * (0.6 + 0.09 * j), ((j * 37) % 11) - 5, Math.sin(a) * r * 0.5], 1.5 + ((j * 13) % 5) * 0.2, 0.2 + (j % 3) * 0.5); } } });
}
