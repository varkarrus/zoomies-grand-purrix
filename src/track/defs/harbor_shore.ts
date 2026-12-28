// FISHBONE HARBOR, part 3: the shore. Quay and market, landing stage, the pier (one road under it, one on top), container yard and crane.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { cushion } from '../props/home.ts';
import * as S from '../props/street.ts';
import { C, W, Way, beside, flat, ghost, hill, shiny } from './harbor_paint.ts';
import { BOAT, BOATS } from './harbor_ships.ts';

const LR = [-1, 1] as const;

// ------------------------------------------------------------------------------------------------------------ the roads

/** Quay: over the line at x 0, through the market, right-hand bend to the gangplank. */
export const QUAY = new Way([-108, 0.1, 0], 90, 13).go(48, { w: 10, step: 12 }).go(140).turn(25, 90, { w: 8.4 }).go(3);
export const PLANK = new Way([105, 0.1, 27.5], 0, 7).go(27.5, { y: 6.02, w: 6.6, soft: 0.36 });
/** Landing stage, round to the right, and the walk under the pier, winding between the piles. */
export const STAGE = new Way([105, -2.9, 158.5], 0, 11.4).go(31.5, { w: 9.4 }).turn(28, 90, { w: 9 }).go(17, { w: 8.4 });
export const WALK = new Way([60, -2.9, 218], -90, 8.4).turn(60, 14).turn(60, -28, { y: -1.6 }).turn(60, 14).turn(60, 14).turn(60, -28, { y: 0 }).turn(60, 14);
/** Up the containers, a leap, an S on the ground, and the long ramp to the ice hall. */
export const STEP = new Way([-56, 0.1, 218], -90, 8).go(27, { y: 6.1, soft: 0.3 }).go(32, { step: 16 });
export const YARD = new Way([-122, 0.1, 218], -90, 9.4).go(23, { w: 8.6 }).turn(30, 43).turn(30, -43).go(5);
export const RISE = new Way([-186, 0.1, 202], -90, 8.4).go(48, { y: 12.05, soft: 0.34 }).go(10);

// --------------------------------------------------------------------------------------------------------- quay and town

export function quay(k: TrackKit): void {
  k.box(242, 12, 74, { mat: 'quay', top: 'cobble', at: [7, -12, -24], world: true }); k.box(42, 12, 15.5, { mat: 'quay', top: 'cobble', at: [107, -12, 20.7], world: true }); k.box(8, 12, 23, { mat: 'quay', top: 'cobble', at: [132, -12, -1.5], world: true }); // x -114..128, z -61..13; corner to z 28; what the harbour master stands on
  k.road(QUAY.pts, { mat: 'flags', side: 'edge', thick: 0.25, curb: 'edge', curbH: 0.05, curbW: 0.7 });
  // coping stones along the water, and what ships are tied to
  k.box(202, 0.7, 1.6, flat('#cfc7c4', [-13, 0, 12.3])); for (const x of [-105, -47, -28, 24, 58, 82]) S.bollard(k, [x, 0.7, 12.3], { kind: 'dock', scale: 0.42, rope: true });
  k.road(PLANK.pts, { mat: 'plank', side: 'timber', thick: 0.8, curb: 'timber', curbH: 0.45, curbW: 0.5 });
  for (const q of LR) k.blocker(0.4, 13, 26, { at: [105 + q * 7.5, -1, 40.4] }); // its ropes hold
  k.deco(() => { for (const q of LR) { const p = PLANK.pts.map((b): V3 => [b.p[0] + q * (b.w + 0.3), b.p[1] + 3, b.p[2]]); k.tube(p, 0.2, { mat: 'sisal', sides: 6 }); for (const [x, y, z] of p) k.cyl(0.28, 3.4, flat(C.white, [x, y - 3.2, z], { sides: 6 })); } });
  for (const q of LR) k.blocker(0.5, 5, 28, { at: [105 + q * 7.4, 3, 41], rot: [-12, 0, 0] }); // the rope is there to be leant on
}

/** Fish market: crates and lobster pots shoulder to shoulder on both sides of the start straight. */
export function market(k: TrackKit): void {
  k.prop('pot', () => { // lobster pot
    k.box(4.2, 0.4, 2.8, flat(C.wood, [0, 0, 0])); k.cyl(1.4, 4, { mat: 'net', at: [-2, 0.5, 0], rot: [0, 0, -90], solid: false, sides: 10 }); for (const x of [-1.9, 0, 1.9]) k.torus(1.42, 0.15, { ...flat(C.honey, [x, 0.5, 0]), rot: [0, 0, 90], seg: 10, sides: 3, solid: false }); k.box(4, 1.8, 2.4, { mat: '', only: 'collision', at: [0, 0, 0] } as never);
  });
  const r = k.rng; let i = 0;
  // water side: a wall of crates and pots with gaps to look through
  for (let x = 23.2; x < 84; x += 4.6, i++) { if (x > 28 && x < 64) continue; const n = [2, 3, 1, 2, 3, 2][i % 6]; for (let j = 0; j < n; j++) if ((i + j) % 3 === 0 && j === n - 1) k.place('pot', { at: [x, j * 2.6, 11.2], rot: r.range(-8, 8) }); else S.crate(k, [x, j * 2.6, 11.2], { w: 11, h: 6.6, d: 8, scale: 0.4, rot: r.range(-5, 5), fill: j === n - 1 ? 'fish' : undefined, icon: 'fish', seed: i * 3 + j }); }
  // town side: stalls
  const stalls: [number, 'fish' | 'cheese' | 'yarn' | 'fruit', string][] = [[17, 'fish', 'FRESH FISH'], [30, 'fish', 'LESS FRESH FISH'], [43, 'yarn', 'BAIT (STRING)'], [56, 'fish', 'FISH AGAIN'], [69, 'cheese', 'MOUSE BAIT']];
  for (const [x, goods, text] of stalls) S.foodStall(k, [x, 0, -15.6], { goods, text, scale: 0.44, light: x % 2 === 1 });
  for (const x of [23.5, 36.5, 49.5, 62.5]) { for (let j = 0; j < 2; j++) S.crate(k, [x, j * 2.8, -14.9], { w: 9, h: 7, d: 9, scale: 0.4, rot: r.range(-9, 9), icon: 'fish', fill: j ? 'fish' : undefined, seed: Math.round(x) + j }); } // level with the counters: nothing in front of the signs
}

/** Start and finish: the harbour's own weighing scales, big enough for a tuna. */
export function gantry(k: TrackKit): void {
  for (const q of LR) { k.box(2.6, 1.4, 2.6, { mat: 'stone', tint: '#e9dccd', at: [0, 0, q * 12.6] }); k.cyl(0.85, 14, { ...shiny(C.teal, [0, 1.4, q * 12.6]), r2: 0.6, sides: 12 }); k.ball(1.1, shiny(C.rope, [0, 16, q * 12.6])); }
  k.deco(() => { k.box(1.2, 1.4, 25.4, shiny(C.teal, [0, 14, 0])); k.box(1.4, 0.4, 25.6, shiny(C.rope, [0, 15.4, 0])); k.cyl(3.4, 1.6, { ...shiny(C.white, [-0.8, 14.7, 0]), rot: [0, 0, -90], sides: 28 }); k.torus(3.4, 0.4, { ...shiny(C.rope, [-0.8, 14.7, 0]), rot: [0, 0, 90] }); });
  k.sign({ at: [-1, 14.9, 0], rot: -90, size: [5.6, 5.6], icon: 'fish', fg: C.red }); k.box(0.3, 3, 14.6, flat(C.navy, [-0.4, 8.1, 0], ghost)); for (const q of LR) k.box(0.2, 3.4, 0.2, flat(C.dark, [-0.4, 11, q * 6.4], ghost)); k.sign({ at: [-0.68, 9.6, 0], rot: -90, size: [15, 3.2], text: "TODAY'S SPECIAL: YES", fg: C.cream, bg: C.navy, border: C.rope, shape: 'round' }); k.sign({ at: [-0.12, 9.6, 0], rot: 90, size: [15, 3.2], text: 'TOMORROW: ALSO YES', fg: C.cream, bg: C.navy, border: C.rope, shape: 'round' }); k.sign({ at: [0.86, 14.9, 0], rot: 90, size: [5.6, 5.6], icon: 'paw', fg: C.teal });
  k.mover('scales', { solid: false, motion: (t, p, q) => { p.set(0, 17.6, 0); const a = Math.sin(t * 0.9) * 0.05; q.set(Math.sin(a), 0, 0, Math.cos(a)); }, build: () => { k.box(0.8, 0.8, 21, shiny(C.rope, [0, 0, 0])); for (const q of LR) { for (const [x, z] of [[-1.6, 0], [1.6, 0], [0, 1.6], [0, -1.6]]) k.tube([[0, 0.2, q * 10], [x, -4.2, q * 10 + z]], 0.07, flat(C.dark, [0, 0, 0], { sides: 3, straight: true })); k.lathe([[0.3, -5], [2, -4.7], [2.5, -4.1]], shiny(C.rope, [0, 0, q * 10], { sides: 18 })); } } });
  k.box(2.6, 0.06, 19.4, { mat: 'chequer', at: [0, 0.1, 0], world: true });
}

/** Houses along the harbour front, more of them up the hill behind, and the harbour master's at the end of the straight. */
export function town(k: TrackKit): void {
  const front: [number, number, number, Hex, string?][] = [[-98, 24, 3, '#f3a98f'], [-73, 22, 2, '#f7e2b0', 'NETS & KNOTS'], [-49, 22, 3, '#8fc2bd'], [-26, 20, 3, '#f0b2a8'], [-2, 24, 2, '#f8ecd4', 'THE SALTY PAW'], [90, 22, 2, '#f7e2b0', 'CHIPS (NO FISH)']];
  front.forEach(([x, w, floors, color, shop], i) => S.house(k, [x, 0, -27], { w, d: 16, floors, color, shop, ridge: i % 2 ? 'x' : 'z', seed: i ? 11 + i * 7 : 10, lit: 0.6, ...(i ? {} : { mural: 'arrowR' as const }) })); // the first one shows a bare gable to whoever comes flying in
  marketHall(k, 44, -27.9); // the stalls lean on it: no lane behind them in which to get lost
  // the gaps between the houses lead nowhere, and say so
  const gaps: [number, number, string?][] = [[-85, 2.8], [-61, 2.8, 'NOT A\nSHORT CUT'], [-37, 2.8, 'NOR IS\nTHIS'], [-15, 2.8], [11.5, 3.8, 'STILL\nNO'], [77, 4.6, 'JUST\nBINS']];
  gaps.forEach(([x, w, text], i) => { const h = 7 + (i & 1); k.box(w, h, 0.5, { mat: 'timber', tint: '#cfe0d6', at: [x, 0, -19.4], surf: 'slick' }); k.box(w + 0.2, 0.4, 0.8, flat(C.white, [x, h, -19.4], ghost)); if (text) k.sign({ at: [x, 4.6, -19.12], size: [w * 0.68, w * 0.68], text, fg: C.cream, bg: C.red, border: C.cream, shape: 'round' }); });
  k.box(251, 9, 30, { mat: 'quay', top: 'cobble', at: [9.5, 0, -62], world: true }); k.box(247, 20, 40, { mat: 'quay', top: 'cobble', at: [16.5, 0, -96], world: true });
  const wall: Hex[] = ['#f3c0a4', '#f6dcb4', '#a9cfc6', '#efb0a4', '#d9d3e2', '#f7ead2']; for (let i = 0; i < 9; i++) S.house(k, [-104 + i * 27, 9, -60 + (i % 3) * 2], { w: 21, d: 16, floors: 2 + (i % 2), color: wall[i % 6], ridge: i % 3 ? 'z' : 'x', seed: 40 + i, lit: 0.5 }); for (let i = 0; i < 8; i++) S.house(k, [-92 + i * 31, 20, -92], { w: 23, d: 16, floors: 2 + ((i + 1) % 2), color: wall[(i + 3) % 6], ridge: 'z', seed: 70 + i, lit: 0.45 });
  // harbour master: stands across the corner, watches the whole straight, and points. Whoever runs wide slides along his front
  k.group({ at: [113.6, 0, -8.6], rot: -45 }, () => {
    S.house(k, [0, 0, 0], { w: 34, d: 16, floors: 3, color: '#f8ecd4', roofColor: '#3f7f86', ridge: 'x', seed: 5, lit: 0.7, shutters: C.teal }); k.box(34.2, 11.4, 0.3, { mat: '', only: 'collision', at: [0, 0, 8.1], surf: 'slick' });
    k.box(27, 4.8, 0.5, flat(C.navy, [0, 9.9, 8.7], ghost)); k.sign({ at: [-4.6, 12.3, 9], size: [16.4, 4], text: 'ALL ABOARD', fg: C.cream, bg: C.red, border: C.cream, shape: 'round' }); k.sign({ at: [8.6, 12.3, 9], size: [8.6, 4], icon: 'chevrons', fg: C.navy, bg: C.rope, border: C.navy });
  });
}
function marketHall(k: TrackKit, x: number, z: number): void {
  k.box(62, 13, 18, { mat: 'plaster', tint: '#f6d9b8', at: [x, 0, z], world: true }); k.prism(20.4, 8, 64, { mat: 'roof', at: [x, 13, z], rot: 90 }); k.deco(() => { for (let i = 0; i < 6; i++) { const u = x - 25 + i * 10; k.box(7, 9, 0.5, flat(C.pine, [u, 0, z + 9.1])); k.cyl(3.5, 0.5, { ...flat(C.pine, [u, 9, z + 8.86]), rot: [90, 0, 0], arc: 360, sides: 20 }); k.box(5.8, 8, 0.4, { mat: 'lamp', tint: '#e9a35e', at: [u, 0.4, z + 9.3] }); for (const q of LR) k.box(0.3, 11.5, 0.3, flat(C.pine, [u + q * 1.1, 0, z + 9.5])); } k.box(63, 0.8, 1.2, flat(C.white, [x, 12.6, z + 9.3])); });
  k.sign({ at: [x, 16.6, z + 8.4], rot: [-38, 0, 0], size: [34, 4.4], text: 'FISH MARKET', fg: C.cream, font: 'display' });
}

/** Stone causeway from the lighthouse rock to the quay: whoever does not fly far enough comes down here and runs the rest. */
export function causeway(k: TrackKit): void {
  k.box(56, 4.4, 15, { mat: 'quay', top: 'stoneway', at: [-142, -6, 0], world: true }); k.wedge(15, 6.4, 14, { mat: 'quay', top: 'stoneway', h0: 4.4, at: [-107, -6.3, 0], rot: 90 });
}

// ------------------------------------------------------------------------------------------------------------- the pier

export const PIER = { x0: 64, x1: -50, z0: 202, z1: 234, y: 11 } as const;

export function stage(k: TrackKit): void {
  const y = -3; for (const [x, z, w, d] of [[106, 171, 32, 27], [106, 198.5, 32, 25], [106, 223.5, 32, 24], [76, 218.5, 27.4, 32]]) { k.box(w, 1.3, d, { mat: 'timber', at: [x, y - 1.3, z], world: true }); k.box(w - 2, 1.4, d - 2, flat('#c9553f', [x, y - 2.7, z], ghost)); }
  k.box(9, 1.2, 9, { mat: 'timber', at: [88.8, y - 1.25, 201], rot: 45 }); // softens the inside corner
  // drawn a finger's breadth lower at its end, where a corner of it lies in the plane of the next road
  const road = { mat: 'plank', side: 'edge', thick: 0.2 } as const, n = STAGE.pts.length - 1; k.road(STAGE.pts, { ...road, only: 'collision', curb: 'edge', curbH: 0.05, curbW: 0.7 }); k.road(STAGE.pts.map((b, i) => (i < n ? b : { ...b, p: [b.p[0], b.p[1] - 0.05, b.p[2]] as V3 })), { ...road, only: 'visual' });
  boards(k, [77, y, 190], 40.5, [-12, -30, -48, -66]);
  for (const [x, z, rot] of [[117.5, 172, -90], [117.5, 184, -90], [98, 231, 180]] as const) S.fishingNet(k, [x, y, z], { kind: 'rack', scale: 0.42, rot }); for (const [x, z] of [[92.4, 161], [119.4, 233], [62.8, 203.6]]) S.streetLamp(k, [x, y, z], { scale: 0.36 }); S.barrel(k, [118, y, 165.5], { scale: 0.42 }); S.crate(k, [118.4, y, 191.4], { scale: 0.42, fill: 'fish', rot: 9 }); S.ropeCoil(k, [93.2, y, 164.6], { scale: 0.42 });
  // a gate of flags over the landing: from the bow you see nothing else of what is to come
  for (const x of [92.6, 117.4]) { k.cyl(0.75, 28, { ...flat(C.white, [x, y, 167.4]), r2: 0.5, sides: 10 }); for (let h = 5; h < 26; h += 7) k.cyl(0.82 - h * 0.009, 3, flat(C.red, [x, y + h, 167.4], { sides: 10, solid: false })); k.ball(1.1, { ...shiny(C.rope, [x, y + 28.4, 167.4]), solid: false }); }
  S.bunting(k, [92.6, y + 26.6, 167.4], [117.4, y + 26.6, 167.4], { kind: 'fish', scale: 0.62, sag: 2.6 }); k.box(12.4, 3.2, 0.4, flat(C.navy, [105, y + 24.6, 167.6], ghost)); k.sign({ at: [105, y + 26.2, 167.36], rot: 180, size: [11.8, 2.8], text: 'MIND THE GAP', fg: C.cream, bg: C.navy, border: C.cream }); k.sign({ at: [105, y + 26.2, 167.84], size: [11.8, 2.8], text: 'GAP: MINDED', fg: C.cream, bg: C.navy, border: C.cream });
  // tyres and rope round the outside of the bend
  for (let i = 0; i < 9; i++) k.torus(1.5, 0.65, { ...flat('#4a4560', [122.3, y - 0.6, 164 + i * 8]), rot: [0, 0, 90], solid: false, seg: 13, sides: 5 }); k.box(1, 1.9, 74, flat(C.white, [121.6, y, 198])); k.box(60, 1.9, 1, flat(C.white, [92, y, 235.2]));
}

/** `dock` = where the boats land. At low tide (the Backside) none do. */
export function pier(k: TrackKit, o: { dock?: boolean } = {}): void {
  const { x0, x1, z0, z1, y } = PIER, L = x0 - x1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = k.rng;
  k.box(L, 1.2, z1 - z0, { mat: 'timber', at: [cx, y - 1.2, cz], world: true }); k.deco(() => {
    k.box(L - 0.6, 0.2, z1 - z0 - 0.6, { mat: 'gloom', at: [cx, y - 1.42, cz], world: true }); for (const z of [205, 212, 224, 231]) k.box(L, 1.1, 0.9, flat('#46374a', [cx, y - 2.5, z]));
    for (let x = x1 + 5; x < x0 - 1; x += 4.5) k.box(0.26, 0.1, z1 - z0 - 2, { mat: 'slit', at: [x, y - 1.5, cz] }); // daylight between the boards
  });
  // the walk, and a bank of shingle on both sides of it
  k.road(WALK.pts, { mat: 'walk', side: 'timber', thick: 0.7, curb: 'edge', curbH: 0.05, curbW: 0.6 });
  const mid = (x: number): Way['pts'][number] => WALK.pts.reduce((a, b) => (Math.abs(b.p[0] - x) < Math.abs(a.p[0] - x) ? b : a)); k.terrain(x1 - 6, 203, x0 - 4, 233, 3, (x, z) => { const m = mid(x), d = Math.abs(z - m.p[2]) - m.w; return m.p[1] - 0.45 - Math.max(0, d) * 0.62 + Math.sin(x * 0.7 + z) * 0.12 * Math.min(1, Math.max(0, d)); }, { mat: 'shingle' });
  // piles, barnacled to the high-water mark
  k.prop('pile', () => { k.cyl(1.15, 17, { mat: 'timber', at: [0, 0, 0], sides: 9 }); k.cyl(1.4, 6.2, { ...flat('#8f8a86', [0, 0, 0]), r2: 1.22, sides: 9, solid: false }); k.torus(1.25, 0.2, { ...flat('#6f8f5f', [0, 6.2, 0]), seg: 9, sides: 3, solid: false }); for (let i = 0; i < 7; i++) { const a = i * 2.4; k.cyl(0.32, 0.3, { ...flat('#e9dccb', [Math.sin(a) * 1.3, 1.6 + i * 0.7, Math.cos(a) * 1.3]), r2: 0.14, sides: 4, open: true, rot: [90, (a * 180) / Math.PI, 0], solid: false }); } });
  for (let x = x0 - 2, i = 0; x >= x1; x -= 12.4, i++) for (const z of [204.6, 231.4]) { if (z < 210 && [4, 5, 6, 9].includes(i)) continue; k.place('pile', { at: [x, -7, z], rot: r.range(0, 360) }); }
  for (const x of [43, 31, 19]) k.place('pile', { at: [x, -7, 226], rot: x * 9 });
  if (o.dock ?? true) dock(k); crabs(k);
  // sun through the boards: it comes in low from behind and points the way
  k.deco(() => { for (let i = 0; i < 13; i++) { const x = 66 - i * 8.2, z = 214 + ((i * 7) % 16), a: V3 = [x, y - 1.5, z], d: V3 = [-16.8, -10, -10.2]; for (const e of [[0, 0, 2], [0, 2, 0]] as V3[]) k.quad(a, [a[0] + e[0], a[1] - e[1], a[2] + e[2]], [a[0] + e[0] + d[0], a[1] - e[1] + d[1], a[2] + e[2] + d[2]], [a[0] + d[0], a[1] + d[1], a[2] + d[2]], { mat: 'shaft' }); } });
  for (const x of [40, 4, -30]) { k.light([x, 6.4, 218], '#ffb870', { radius: 19, intensity: 0.9 }); k.deco(() => { k.cyl(0.08, 2, flat(C.dark, [x, 6.8, 218], { sides: 4 })); k.cyl(1.1, 0.7, flat(C.red, [x, 6.6, 218], { r2: 0.3, sides: 12 })); k.ball(0.55, { mat: 'lamp', tint: '#ffd08a', at: [x, 6.4, 218] }); }); }
  top(k);
}

/** Where the boats land: a low dock at the side of the walk, under a wide gate in the piles. */
function dock(k: TrackKit): void {
  const y = -1.8; k.box(42, 1, 9, { mat: 'plank', at: [-4, y - 1, 210.4], world: true }); k.box(42.6, 0.5, 0.6, flat(C.rope, [-4, y - 0.52, 205.8], ghost));
  const [b, yaw] = BOATS[2]; k.group({ at: [b[0], 0, b[2]], rot: yaw }, () => { const z = BOAT.L / 2; k.wedge(8.6, 1.2, 3.6, { mat: 'plank', at: [0, -2.92, z - 0.7] }); k.box(8.6, 1.2, 7, { mat: 'plank', at: [0, -2.92, z + 4.6] }); k.box(9.2, 0.9, 11, { mat: 'timber', at: [0, -3.85, z + 3], solid: false }); }); // a float slides in under the last bow: no step, no gap
  for (const x of [17.6, -24.8]) { k.cyl(1.5, 17, { ...flat(C.white, [x, -6.6, 204]), sides: 12 }); k.cyl(1.7, 3, { ...flat(C.red, [x, -1.4, 204]), sides: 12, solid: false }); k.ball(1.3, { mat: 'lamp', tint: '#ffd98a', at: [x, 6.4, 202.2] }); k.light([x, 6, 200.6], '#ffc27a', { radius: 14, intensity: 0.9 }); }
  k.box(43, 2.4, 1.3, flat(C.red, [-3.6, 8.3, 202.9], ghost)); k.sign({ at: [-3.6, 9.5, 202.2], rot: 180, size: [34, 2.1], text: 'BOATS LAND HERE. SO DO CATS', fg: C.cream });
}

/** The middle of the walk at this x. */
export const onWalk = (x: number): V3 => { const P = WALK.pts; for (let i = 1; i < P.length; i++) if (P[i].p[0] <= x) { const a = P[i - 1].p, b = P[i].p, t = (a[0] - x) / (a[0] - b[0]); return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return P[P.length - 1].p; };

/** They go sideways, they go to and fro, and they have right of way. Each keeps to its own half of the walk, so there is always a way past: left, then right. */
function crabs(k: TrackKit): void {
  [[45, 0, -1], [-4, 1.6, 1]].forEach(([x, ph, side], i) => {
    const [, y, z] = onWalk(x), go = (t: number): number => Math.sin(Math.sin(t * 1.4 + ph) * 1.5); // scuttles across, waits at the side, scuttles back
    k.mover('crab', { solid: false, motion: (t, p, q) => { const s = go(t), v = Math.abs(go(t + 0.05) - go(t - 0.05)) * 10; p.set(x, y + 0.1 + Math.abs(Math.sin(t * 17)) * 0.16 * Math.min(1, v * 1.4), z + side * 5.2 + s * 2.7); q.set(0, Math.SQRT1_2, 0, Math.SQRT1_2); }, hazard: { kind: 'spin', radius: 1.35, offset: [0, 0.8, 0] }, build: () => {
      const red = i ? '#e8743c' : C.red; k.ball(1.5, shiny(red, [0, 1.25, 0], { scale: [1.25, 0.66, 0.95] })); k.ball(1.3, flat('#ffd9b0', [0, 1, 0.12], { scale: [1.2, 0.6, 0.98] }));
      for (const q of LR) { k.cyl(0.12, 0.9, flat(red, [q * 0.5, 1.9, 0.9], { sides: 5 })); k.ball(0.36, flat(C.white, [q * 0.5, 2.9, 0.95])); k.ball(0.17, flat(C.dark, [q * 0.5 + 0.05, 2.95, 1.25])); k.tube([[q * 1.6, 1.2, 0.7], [q * 2.7, 1.6, 1.4], [q * 2.6, 2.4, 1.9]], 0.26, shiny(red, [0, 0, 0], { sides: 6 })); k.ball(0.85, shiny(red, [q * 2.5, 3, 2], { scale: [0.8, 1.2, 0.55] })); k.cone(0.34, 1.1, flat(C.cream, [q * 2.2, 3.6, 2], { sides: 5, rot: [0, 0, q * 16] })); k.cone(0.3, 0.9, flat(C.cream, [q * 2.9, 3.6, 2], { sides: 5, rot: [0, 0, -q * 16] })); for (const e of [-0.8, -0.2, 0.4]) k.tube([[q * 1.4, 1.1, e], [q * 2.5, 1.7, e * 1.5], [q * 3, 0, e * 2]], 0.18, flat(red, [0, 0, 0], { sides: 4 })); }
    } });
  });
  // the sign that warns of them stands where the walk goes in under the pier
  k.group({ at: [61.5, -3, 207.2], rot: 90 }, () => { k.box(0.6, 7.4, 0.6, flat(C.white, [0, 0, 0])); k.sign({ at: [0, 6.2, 0.4], size: [6.4, 3.4], text: 'CRABS\n(SIDEWAYS)', fg: C.dark, bg: C.rope, border: C.cream, shape: 'round' }); });
}

/** Arrow boards round the outside of a bend: `c` = its centre, `R` = how far out, at these headings of the road (degrees, right-hand bends). */
export function boards(k: TrackKit, c: V3, R: number, headings: number[], o: { solid?: boolean } = {}, turn = -14): void {
  for (const h of headings) { const a = (h * Math.PI) / 180; k.group({ at: [c[0] + Math.cos(a) * R, c[1], c[2] - Math.sin(a) * R], rot: h + 180 + turn }, () => { for (const q of LR) k.box(0.5, 2.4, 0.5, flat(C.white, [q * 2.2, 0, -0.3], o)); k.box(7, 3.9, 0.4, flat(C.white, [0, 1.6, -0.2], o)); k.sign({ at: [0, 3.55, 0.06], size: [6.5, 3.4], icon: 'chevrons', fg: C.dark, bg: C.rope }); }); }
}

/** On top: a pleasure pier before opening time. */
function top(k: TrackKit): void {
  const { x0, x1, z0, z1, y } = PIER; const rail = (z: number, from: number, to: number) => { const L = from - to, cx = (from + to) / 2; k.blocker(L, 4, 0.4, { at: [cx, y, z] }); k.deco(() => { for (const h of [1.1, 2.2]) k.box(L, 0.28, 0.28, flat(C.white, [cx, y + h, z])); for (let x = to; x <= from + 0.1; x += L / Math.max(1, Math.round(L / 4.4))) k.box(0.36, 2.6, 0.36, flat(C.white, [x, y, z])); }); };
  rail(z1 - 0.5, x0, x1 + 8); rail(z0 + 0.5, 63, 52); rail(z0 + 0.5, 32, 13); rail(z0 + 0.5, -20, x1 + 8); // gaps where the wire and the whale deliver cats
  // a cafe on the seaward end, open on two sides: whoever gets up here from the landing stage with a feather runs straight through
  k.group({ at: [52, y, 219] }, () => {
    for (let i = 0; i < 8; i++) k.group({ rot: i * 45 }, () => {
      if (i === 2 || i === 6) { for (const q of LR) k.box(0.8, 7, 0.9, { ...flat(C.coral, [q * 3.55, 0, 8.4]), surf: 'slick' }); k.box(7.7, 1.2, 1, flat(C.coral, [0, 6.9, 8.4])); return; }
      k.box(7.6, 8, 0.6, flat('#f6e3c4', [0, 0, 8.4])); k.deco(() => { for (const [z, t] of [[8.75, 0.4], [8.05, 0.16]]) { k.box(4.6, 5, t, flat(C.coral, [0, 1.2, z])); k.box(3.6, 4, t + 0.1, { mat: 'lamp', tint: '#ffc98a', at: [0, 1.6, z] }); k.box(0.3, 4.2, t + 0.3, flat(C.coral, [0, 1.6, z])); } });
    });
    k.box(7.6, 2.6, 1.8, { ...flat(C.teal, [0, 0, -6.3]), surf: 'slick' }); k.box(8.2, 0.3, 2.2, flat(C.white, [0, 2.6, -6.2])); k.extrude([[-7.1, 4.2], [7.1, 4.2], [3.4, 7.9], [-3.4, 7.9]], 0.5, { mat: 'timber', at: [0, 0.25, 0], rot: [90, 0, 0] }); k.box(17, 0.08, 4.6, { mat: 'carpet', at: [0, 0, 0], solid: false }); k.light([0, 6, 0], '#ffbf78', { radius: 14, intensity: 1.2 });
    for (const [text, z, rot] of [['TODAY\'S NAP: YES', -8.02, 0], ['DO NOT DISTURB', 8.02, 180]] as const) k.sign({ at: [0, 6.9, z], rot, size: [6.6, 1.4], text, fg: C.cream, bg: C.navy, border: C.rope });
    [[-3.6, 5.4, -45], [0, 6.2, 0], [3.6, 5.4, 45]].forEach(([x, z, rot], i) => { cushion(k, [x, 0.5, z], { size: 2.7, rot, seed: 3 + i * 2, solid: false }); k.spectator([x, 1.22, z], 180 + rot + i * 16, { pose: 'sleep', coat: [1, 6, 3][i] }); }); k.spectator([1.6, 2.9, -6.3], 0, { pose: 'loaf', coat: 0 }); // the cook
    k.cyl(11.4, 0.9, { ...flat(C.white, [0, 8, 0]), sides: 8, flat: true, rot: 22.5 }); k.lathe([[10.6, 0], [10.2, 1.4], [8.4, 4], [5.4, 6.4], [2.4, 7.8], [1, 9.6], [0.5, 12.4], [0.05, 14.5]], { ...flat(C.teal, [0, 8.9, 0]), sides: 24 }); k.ball(0.8, shiny(C.rope, [0, 23.4, 0]));
  });
  for (const q of LR) { k.sign({ at: [52 + q * 10.9, y + 10.2, 219], rot: q * 90, size: [9.6, 2.4], text: q < 0 ? 'FISH & NAPS' : 'RUN-INS WELCOME', fg: C.cream, bg: C.red, border: C.rope, shape: 'round' }); for (const z of [-3.4, 3.4]) k.box(0.3, 1.4, 0.3, flat(C.white, [52 + q * 10.7, y + 8.7, 219 + z], ghost)); }
  for (const x of [30, 4, -22, -44]) for (const z of [z0 + 2, z1 - 2]) { if (z < 210 && (x === 30 || x === 4)) continue; S.streetLamp(k, [x, y, z], { scale: 0.36, light: z > 220 }); }
  k.box(0.4, 9.7, 0.4, flat(C.white, [43, y, z1 - 2], ghost)); k.ball(0.45, flat(C.rope, [43, y + 9.9, z1 - 2], ghost)); // holds the end of the fairy lights
  for (const [a, b] of [[40, 4], [4, -22], [-22, -44]]) S.stringLights(k, [a === 40 ? 43 : a, y + 9.6, z1 - 2], [b, y + 9.6, z1 - 2], { scale: 0.42 });
}

// ------------------------------------------------------------------------------------------------- container yard and crane

/** Shipping containers. `full` = 9.4 high, `low` = 4.7; both 9 wide, 22 long (along z). */
export function containerProps(k: TrackKit): void {
  const make = (h: number, L: number) => () => {
    k.box(8.7, h - 0.2, L - 0.3, { mat: 'box', at: [0, 0.1, 0], top: 'box' }); k.deco(() => { const t = '#d9d3d0'; for (const q of LR) { for (const e of LR) k.box(0.7, h, 0.7, flat(t, [q * 4.2, 0, e * (L / 2 - 0.35)])); for (const y of [0, h - 0.6]) k.box(0.6, 0.6, L, flat(t, [q * 4.25, y, 0])); } for (const e of LR) { for (const y of [0, h - 0.6]) k.box(9, 0.6, 0.6, flat(t, [0, y, e * (L / 2 - 0.3)])); } for (const x of [-2.9, -1.2, 1.2, 2.9]) k.box(0.24, h - 1, 0.24, flat('#b9b3b6', [x, 0.5, L / 2 + 0.02]));
      // doors at one end; iron corners that a crane can hold
      const e = L / 2; k.box(0.16, h - 1.2, 0.1, flat('#6a5f70', [0, 0.6, e + 0.02])); for (const x of [-2.05, 2.05]) { k.box(1.5, 0.28, 0.24, flat('#fff6ea', [x, h * 0.42, e + 0.12])); k.box(0.34, 0.8, 0.3, flat('#6a5f70', [x + 0.6, h * 0.42 - 0.3, e + 0.1])); } k.box(1.3, 0.9, 0.06, flat('#fffaf0', [-2.05, h * 0.66, e + 0.02])); for (const y of [0.2, 0.45]) k.box(0.9, 0.09, 0.06, flat('#6a5f70', [-2.05, h * 0.66 + y, e + 0.05]));
      for (const q of LR) for (const g of LR) for (const y of [-0.02, h - 0.88]) k.box(0.96, 0.9, 0.96, flat('#a89fa8', [q * 4.12, y, g * (e - 0.4)]));
    });
  };
  k.prop('full', make(9.4, 22)); k.prop('low', make(4.7, 22)); k.prop('long', make(9.4, 44));
}
export const PAINT: Hex[] = ['#e2604a', '#3f9391', '#f0b441', '#4f7fae', '#f3e4c8', '#c9553f', '#7fb39a'];

/** Swings a load of fish across, back and forth between the stacks: always within reach, better with good timing. 19 long, so that every speed class lands on it with a run-up. */
export const PALLET: V3 = [-130.4, 10.6, 197]; export const LOAD = { L: 19, w: 12.6 } as const;
/** Where the high road stands: two steps, the pallet, a third stack, then the hoist rail to the hall's upper window. */
export const STACKS = { a: [-73, 4.7, 204.5] as V3, b: [-99, 9.4, 204.5] as V3, c: [-157, 14.1, 191] as V3 };
/** Two bounces up the giant's stairs: on the ground, and on the first box. */
export const HOPS = [{ at: [-51.6, 0.05, 208] as V3, power: 25.5 }, { at: [-76.4, 4.7, 204.5] as V3, power: 27 }];
export const HOIST: V3[] = [[-160, 14.25, 191.2], [-168.5, 14.2, 190.7], [-176, 14.35, 190.1], [-191, 16.3, 189], [-216, 19.5, 186.6], [-247, 21.7, 184.4]]; // level where it leaves the box: cats catch it by running off the edge

/** `hoist` = the rail between the hall's upper window and the third stack; `hops` = with the two bounces up the giant's stairs. */
export function yard(k: TrackKit, { hoist = HOIST, hops = true }: { hoist?: V3[]; hops?: boolean } = {}): void {
  containerProps(k); const box = (kind: 'full' | 'low' | 'long', x: number, y: number, z: number, c: number, rot = 90) => k.place(kind, { at: [x, y, z], rot, tint: PAINT[((c % 7) + 7) % 7] });
  const quay = { mat: 'quay', top: 'yard', world: true } as const, end = WALK.pts[WALK.pts.length - 1].p[0]; k.box(144, 12, 88, { ...quay, at: [-121, -12, 211], only: 'collision' }); // x -49..-193, z 167..255
  k.box(end + 193, 12, 88, { ...quay, at: [(end - 193) / 2, -12, 211], only: 'visual' }); k.box(-49 - end, 11.95, 88, { ...quay, at: [(end - 49) / 2, -12, 211], only: 'visual' }); // a finger's breadth lower where the walk from under the pier runs out onto it
  // main road: up, over, down, S
  k.road(STEP.pts, { mat: 'concrete', side: 'edgeRed', thick: 0.6, curb: 'edge', curbH: 0.06, curbW: 0.6 }); k.road(YARD.pts, { mat: 'concrete', side: 'edge', thick: 0.2, curb: 'edge', curbH: 0.05, curbW: 0.7 }); k.road(RISE.pts, { mat: 'concrete', side: 'quay', thick: 18, curb: 'paint', curbH: 1.5, curbW: 1.2 });
  for (const x of [-94, -116 + 11]) for (const q of LR) k.place('low', { at: [x + 0.4, 0, 218 + q * 4.5], rot: 90, scale: [1, 1.17, 1], tint: PAINT[x === -94 ? (q > 0 ? 0 : 1) : q > 0 ? 3 : 2] });
  k.box(26, 5, 16, { mat: 'quay', at: [-70, -5, 218], world: true }); k.add(wedgeFill(), { mat: 'edgeRed', at: [0, 0, 0] });
  // giant stairs beside it
  k.place('low', { at: STACKS.a.map((v, i) => (i === 1 ? 0 : v)) as V3, rot: 90, tint: PAINT[2] }); box('full', STACKS.b[0] + 1, 0, STACKS.b[2], 3); box('full', STACKS.c[0], 0, STACKS.c[2], 5); k.place('low', { at: [STACKS.c[0], 9.4, STACKS.c[2]], rot: 90, tint: PAINT[0] }); box('full', STACKS.c[0] + 0, 0, STACKS.c[2] - 9.2, 1); box('full', STACKS.c[0] - 4, 9.4, STACKS.c[2] - 9.2, 6);
  // boing, boing: ship's fenders with a cloth over them, so that the giant's stairs are climbed without a stop. Boxes fill the crack between the steps
  if (hops) for (const { at, power } of HOPS) { k.bouncePad(at, { r: 3.8, power }); k.torus(4.05, 0.6, { ...flat(C.iron, [at[0], at[1] + 0.2, at[2]]), seg: 24, sides: 8, solid: false }); for (let i = 0; i < 6; i++) k.group({ at, rot: i * 60 }, () => k.torus(0.72, 0.13, { mat: 'sisal', at: [0, 0.2, 4.05], rot: [90, 90, 0], seg: 10, sides: 5, solid: false })); }
  // a steel plate over the corner between walk and quay: half the run-up to the first fender led into that hole. Its top is a finger's breadth above the walk's kerb, or the yellow paint comes through
  if (hops) { k.extrude([[-49.4, -200.6], [-41.5, -202.6], [-37.6, -207.4], [-41.6, -209.4], [-49.4, -210.6]], 0.4, { ...flat(C.iron, [0, -0.08, 0]), rot: [-90, 0, 0], surf: 'road' }); k.deco(() => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if (i < 4 + Math.min(j, 2)) k.box(0.9, 0.05, 0.16, { ...flat('#6f7f8f', [-48.4 + i * 1.6, 0.12, 202.6 + j * 1.6]), rot: (i + j) % 2 ? 45 : -45 }); }); }
  for (const z of [202.4, 206.6]) k.box(2.8, 4.3, 4, { mat: 'timber', at: [-85.5, 0, z] });
  // a cargo net over the face of the third stack: whoever leaps short climbs the rest
  const [cx, cy, cz] = STACKS.c; k.box(0.5, cy - 0.3, 8.4, { mat: 'sisal', at: [cx + 11.1, 0, cz] }); k.deco(() => { for (const z of LR) k.box(0.7, cy, 0.5, flat(C.red, [cx + 11.15, 0, cz + z * 4.35])); k.tube([[cx + 11.3, cy + 0.1, cz - 4.4], [cx + 11.5, cy - 0.35, cz], [cx + 11.3, cy + 0.1, cz + 4.4]], 0.32, { mat: 'sisal', sides: 6 }); });
  // walls of boxes round the yard
  const r = k.rng; for (let i = 0; i < 6; i++) { const x = -64 - i * 23, n = [1, 2, 3, 2, 3, 2][i]; for (let j = 0; j < n; j++) box('full', x + r.range(-0.6, 0.6), j * 9.4, 247 + r.range(-0.4, 0.4), i * 3 + j * 2); if (i < 5) for (const j of [0, 1]) box('full', x, j * 9.4, 237.6, j ? i : i + 4); }
  k.blocker(114, 18.8, 0.6, { at: [-110, 0, 233.4] }); // flush with their fronts: no nose fits between two boxes
  fenders(k); crane(k, hoist);
}
/** Loading platform in the outer corner of the S, its edge hung with old tyres: whoever is late for the bend slides along them and is back on the road. */
function fenders(k: TrackKit): void {
  const line = (off: number): [number, number][] => beside(YARD.pts.map((b) => b.p), -off).slice(4, 10).map(([x, , z]): [number, number] => [x, z]), h = 2.45, back: [number, number][] = [[-193, 211.3], [-193, 242.8], [-166.8, 242.8], [-166.8, 233.4]];
  const slab = (pts: [number, number][], o: object) => k.extrude(pts, h, { at: [0, h / 2, 0], rot: [90, 0, 0], ...o } as never);
  slab([[-151, 233.4], ...line(14.9), [-187.8, 213.8], [-187.8, 211.3], ...back], { mat: 'yard', solid: false }); slab([[-149.5, 233.4], ...line(12).slice(0, 5), [-186.1, 210.2], [-186.5, 211.3], ...back], { mat: '', only: 'collision', surf: 'slick' }); // ends inside the ramp's curb: nothing to catch on
  const T: [number, number][] = [[-151, 232], ...line(13.5).slice(0, 5), [-185.4, 212.7]]; let left = 0; // one stack every three units along the line
  for (let i = 0, n = 0; i + 1 < T.length; i++) { const [x0, z0] = T[i], [x1, z1] = T[i + 1], L = Math.hypot(x1 - x0, z1 - z0); let s = left; for (; s < L; s += 2.98, n++) S.tyreStack(k, [x0 + ((x1 - x0) * s) / L, 0, z0 + ((z1 - z0) * s) / L], { n: 3, scale: 0.42, colors: n % 3 === 1 ? [C.red] : n % 3 === 2 ? [C.white] : ['#5a4a72'], solid: false, seed: n }); left = s - L; }
  k.group({ at: [-178.9, h, 224.8], rot: 53.13 }, () => { k.place('full', { at: [0, 0, 0], tint: PAINT[2] }); }); k.group({ at: [-169.4, h, 234], rot: 18 }, () => { k.box(5.6, 8.6, 0.2, { mat: 'net', at: [0, 0, 0], solid: false }); for (const q of LR) k.box(0.4, 9, 0.4, flat(C.rope, [q * 2.8, 0, 0], ghost)); k.blocker(6, 16, 0.5, { at: [0, 0, 0] }); }); // a net where there is nothing to see
  k.group({ at: [-176.05, h, 220.95], rot: 143.13 }, () => { k.sign({ at: [0, 5.7, 0.1], size: [15, 5], icon: 'chevrons', fg: C.dark, bg: C.rope }); k.sign({ at: [0, 1.7, 0.1], size: [10, 1.7], text: 'SOFT CORNER', fg: C.cream }); });
}
/** Fills the triangle under the first ramp, so that nothing wedges there. */
function wedgeFill() { const s = { p: [] as number[], n: [] as number[], uv: [] as number[], i: [] as number[] }; const N = 8; for (const q of LR) for (let i = 0; i < N; i++) { const a = -56 - (27 * i) / N, b = -56 - (27 * (i + 1)) / N, ya = 6 * hill(i / N, 0.3), yb = 6 * hill((i + 1) / N, 0.3), z = 218 + q * 8.8, o = s.p.length / 3; s.p.push(a, 0, z, b, 0, z, b, yb, z, a, ya, z); for (let j = 0; j < 4; j++) s.n.push(0, 0, q); s.uv.push(0, 0, 3, 0, 3, yb, 0, ya); if (q > 0) s.i.push(o, o + 2, o + 1, o, o + 3, o + 2); else s.i.push(o, o + 1, o + 2, o, o + 2, o + 3); } return s; }

function crane(k: TrackKit, hoist: V3[]): void {
  const X = PALLET[0], y = 36; k.deco(() => { // a portal on four legs over the leap, rails along the beam for the trolley
    for (const z of [184, 242.3]) for (const x of [-7, 7]) { k.box(2, y, 2, { mat: 'girder', at: [X + x, 0, z], uvRot: 90 }); if (z < 200) k.box(3.4, 1.6, 5, flat(C.iron, [X + x, 0, z])); } for (const z of [184, 242.3]) { k.box(15.9, 2, 1.8, { mat: 'girder', at: [X, 20, z] }); k.box(15.9, 2, 1.8, { mat: 'girder', at: [X, y - 2, z] }); }
    for (const x of [-7, 7]) k.box(2, 3.4, 78, { mat: 'girder', at: [X + x, y, 209.5], uvRot: 90 }); for (const z of [172, 247]) k.box(15.9, 3, 2, { mat: 'girder', at: [X, y + 0.05, z] }); k.box(12, 8, 11, flat(C.red, [X, y + 3.4, 229])); k.box(12.4, 3, 7, shiny('#5f93a6', [X, y + 6, 226.6])); k.box(13, 0.8, 12, flat(C.white, [X, y + 11.4, 229]));
  });
  for (const z of [184, 242.3]) for (const x of [-7, 7]) k.blocker(3, 24, 4, { at: [X + x, 0, z], surf: 'road' });
  for (const q of LR) { k.box(0.4, 4.4, 32, flat(C.red, [X + q * 8.2, y - 0.5, 209])); k.sign({ at: [X + q * 8.45, y + 1.7, 209], rot: q * 90, size: [31, 3.8], text: 'MIND YOUR TAIL', fg: C.cream }); }
  k.mover('pallet', { motion: (t, p, q) => { const s = Math.sin(t * 1.05); p.set(PALLET[0], PALLET[1] + Math.sin(t * 2.1) * 0.25, PALLET[2] + s * 4.6); const a = Math.cos(t * 1.05) * -0.035; q.set(Math.sin(a), 0, 0, Math.cos(a)); }, build: () => {
    const { L, w } = LOAD; k.box(L, 1.2, w, { mat: 'plank', at: [0, -1.2, 0] }); k.box(L + 0.2, 0.5, w + 0.2, flat(C.red, [0, -1.3, 0], ghost)); k.deco(() => { for (const x of LR) for (const z of LR) k.tube([[x * (L / 2 - 0.3), -0.4, z * (w / 2 - 0.2)], [x * 1.2, 17, z * 1.2]], 0.13, flat(C.dark, [0, 0, 0], { sides: 4, straight: true })); k.box(3.6, 1.2, 3.6, shiny(C.rope, [0, 16.6, 0])); k.cyl(0.2, 9, flat(C.dark, [0, 17.6, 0], { sides: 5 })); k.box(11, 1.6, 4, flat(C.iron, [0, 25.6, 0])); });
  } });
  // the hoist rail to the hall
  k.rail(hoist, { mat: 'edge', r: 0.3, sides: 6 }); k.deco(() => { for (const i of [3, 4]) { const [x, h, z] = hoist[i]; k.box(1, h + 2, 1, { mat: 'girder', at: [x, W - 1, z - 3.4], uvRot: 90 }); k.box(1, 1, 4.4, flat(C.rope, [x, h - 0.9, z - 1.8])); } });
}
