// MIND THE CAT, part 5: what makes it rush hour. Signal beams over the express, Lost Property, the rats' station, the Calico Line, commuters, boards that flip in the last lap.
import type { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as SP from '../props/street.ts';
import { BED, beat, DECK, HALL, line, onLine, STREET, TB, yawAt } from './subway_line.ts';
import { block, BLUE, cornerAt, CREAM, escY, lane, NAVY, P, RED, roundel, row, sandY, SQ, YELLOW } from './subway_places.ts';
import { KJ, RX } from './subway_far.ts';
import { HUMANS } from './subway_people.ts';

const RAD = Math.PI / 180;

// ------------------------------------------------------------------------------------------------ over the express

/** On the roof of line B: brushes to hop over, high beams to stay down for. The train carries you towards them. The brushes are low enough to step onto: nobody can be pinned against one. */
export const HOP = [208, 262, 352], STAY = [166, 296];
export function gantries(k: TrackKit): void {
  for (const u of HOP) onLine(k, u, () => k.group({ at: [-TB, 0, 0] }, () => { // hangs between the ears of the train
    const top = u < SQ.u1 ? 20 : 24; k.box(6.2, 0.86, 2.6, { mat: 'sisal', surf: { type: 'rough', foot: 'grass' }, at: [0, 8.46, 0] }); k.deco(() => { for (const z of [-1.36, 1.36]) k.box(6.6, 0.42, 0.3, { mat: 'hazard', at: [0, 8.86, z] }); });
    k.deco(() => { for (const x of [-2.9, 2.9]) k.box(0.3, top - 9.2, 0.3, { mat: 'steel', tint: '#aab4cc', at: [x, 9.2, 0] }); k.box(6.8, 2, 0.5, { ...P(NAVY), at: [0, 12.6, 0] }); for (const x of [-2.6, 2.6]) k.ball(0.45, { mat: 'glow', tint: '#6dff9a', at: [x, 13.6, -0.35], seg: 10 }); if (u > SQ.u1) k.box(12, 0.8, 0.8, { mat: 'steel', tint: '#8f97ad', at: [-1.5, top, 0] }); });
    k.sign({ at: [0, 13.6, -0.3], rot: 180, size: [3.8, 1.7], text: 'HOP', font: 'display', fg: '#6dff9a', glow: 0.6 });
  }));
  for (const u of STAY) onLine(k, u, () => k.group({ at: [-TB, 0, 0] }, () => { // reaches in from the wall
    k.box(12.4, 1.1, 0.9, { mat: 'hazard', at: [0, 11.55, 0] }); k.deco(() => { k.box(6.8, 2, 0.5, { ...P(NAVY), at: [0, 12.7, 0] }); for (const x of [-2.6, 2.6]) k.ball(0.45, { mat: 'glow', tint: '#ff5a4a', at: [x, 13.7, -0.35], seg: 10 }); });
    k.sign({ at: [0, 13.7, -0.3], rot: 180, size: [4.2, 1.6], text: "DON'T", font: 'display', fg: '#ff7a66', glow: 0.6 });
  }));
}

// ------------------------------------------------------------------------------------------------ you missed your stop

/** Whoever stays on a train to the end is sorted, and handed out again at Lost Property: up a chute behind the end wall, out of the hatch, past the clock's nose and down onto the bridge. */
export const MISSED = { center: [14.3, 4.2, -482] as V3, size: [30, 17.4, 8] as V3, power: 2.3, path: [[5, 3, -485], [-4, 2.6, -491], [-14, 6, -494.5], [-21.6, 13, -491], [-23, 20.5, -482], [-19.5, 26, -471], [-11, 29.4, -463], [3, 30.4, -455.5], [19, 29, -450], [35, 25.4, -443.5], [49, 20.4, -434.5], [58.6, 16.4, -424.5], [64, DECK + 0.2, -414.5]] as V3[] };
const HATCH = MISSED.path[5];
export function lostProperty(k: TrackKit): void {
  const z = KJ.z1, m = MISSED.path; k.zone('cannon', MISSED.center, MISSED.size, { path: m, power: MISSED.power });
  k.deco(() => {
    // the sorting hall, and everything anybody ever left on a train
    const trough = Array.from({ length: 11 }, (_, i): [number, number] => { const q = Math.PI + (i / 10) * Math.PI; return [Math.cos(q) * 3.2, 1 + Math.sin(q) * 3.2]; }); k.sweep([[-1.4, 1.8, -489.6] as V3, ...m.slice(2, 5), [HATCH[0] - 0.2, HATCH[1], z - 0.2] as V3].map((p) => ({ p })), trough, { mat: 'rust', tint: '#ffd9b0', step: 2 }); for (const p of m.slice(2, 5)) k.box(1, p[1] - BED - 3.4, 1, { mat: 'steel', tint: '#8f97ad', at: [p[0], BED, p[2]] });
    const W = { mat: 'ghost', tint: '#c9b8d8' }, X0 = -44, X1 = -2, B = z - 1.5; block(k, X0, X1, BED - 1, BED + 0.1, -512, B, { mat: 'boards' }); block(k, X0, X1, 37, 38, -512, B, W); block(k, X0, X1, BED, 37, -513, -512, W); block(k, X0 - 1, X0, BED, 37, -512, B, W); block(k, X1, X1 + 1, 13, 37, -512, B, W);
    const hx = HATCH[0], by = B - 0.2; block(k, X0, hx - 3.4, BED, 37, by, B, W); block(k, hx + 3.4, X1, BED, 37, by, B, W); block(k, hx - 3.4, hx + 3.4, BED, HATCH[1] - 3.4, by, B, W); block(k, hx - 3.4, hx + 3.4, HATCH[1] + 3.6, 37, by, B, W);
    const shelves = (at: V3, rot: number, n: number, humans: boolean) => k.group({ at, rot }, () => { for (let r = 0; r < 5; r++) { const y = r * 6.6; k.box(n * 7, 0.5, 5.4, { mat: 'wood', at: [0, y, 0] }); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 7, w = (i * 3 + r * 5) % 7; if (r < 4 && i < n - 1) k.box(0.5, 6.6, 0.5, { mat: 'wood', at: [x + 3.5, y, 2.2] });
      if (humans && (r === 1 || r === 2)) k.place(`sitter${(i + r * 2) % 4}`, { at: [x, y + 0.5, 0.6] }); else if (w < 3) SP.suitcase(k, [x, y + 0.5, 0], { scale: 0.42, n: 1 + w, rot: w * 9, solid: false }); else if (w < 5) for (let j = 0; j < 3; j++) k.group({ at: [x - 1.6 + j * 1.5, y + 0.5, 0.2], rot: [0, 0, j * 7 - 8] }, () => { k.cone(0.55, 3.4, { ...P([RED, BLUE, '#3f9e5f'][(i + j) % 3]), at: [0, 0.6, 0], sides: 8 }); k.cyl(0.1, 4.6, { ...P('#5a4030'), sides: 5 }); }); else { k.cyl(1.5, 1.9, { ...P(NAVY), at: [x, y + 0.5, 0], sides: 14 }); k.cyl(2.3, 0.2, { ...P(NAVY), at: [x, y + 0.5, 0], sides: 16 }); } } } });
    shelves([X0 + 3, BED + 2, -493], 90, 5, true); shelves([-20, BED + 2, -509], 0, 4, false);
    // the hatch in the wall of the junction, between shelves of single gloves
    k.group({ at: [hx, HATCH[1], z] }, () => { k.cyl(3.7, 0.1, { ...P('#3a2c4a'), at: [0, 0, 0.02], rot: [90, 0, 0], sides: 24 }); k.torus(3.9, 0.75, { mat: 'gloss', tint: '#e9b04a', rot: [90, 0, 0], seg: 28, sides: 7 }); for (const s of [-1, 1]) k.box(3.4, 6.6, 0.25, { mat: 'flap', at: [s * 4.6, -3.3, 1.7], rot: s * 62 }); });
    const col: Hex[] = [RED, BLUE, YELLOW, '#3f9e5f', '#8a4a9e', '#f08a4a']; for (const x0 of [hx - 16.6, hx + 6.7]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
      const x = x0 + i * 3.3, y = 19 + r * 4.6; k.box(3.1, 4.3, 0.5, { mat: 'wood', at: [x, y - 0.3, z + 0.2] }); k.box(2.6, 3.8, 0.1, { ...P('#3a2c4a'), at: [x, y - 0.05, z + 0.5] });
      const c = col[(i * 2 + r * 3 + (x0 > hx ? 1 : 0)) % 6]; k.place('glove', { at: [x, y + 0.6, z + 0.8], rot: [0, 0, ((i * 5 + r * 3) % 7) * 6 - 18], scale: 1.08, tint: c, solid: false });
    }
    k.box(37, 3.6, 0.6, { ...P(BLUE), at: [hx, 32.8, z + 0.3] });
  });
  k.sign({ at: [HATCH[0], 34.6, z + 0.7], size: [33, 3], text: 'LOST PROPERTY', font: 'display', fg: '#fff8e6' }); k.sign({ at: [HATCH[0] + 11.7, 17.4, z + 0.55], size: [13, 1.3], text: 'SINGLE GLOVES ONLY', font: 'display', fg: NAVY });
  k.sign({ at: [-39.6, BED + 15.9, -493], rot: 90, size: [16, 2], text: 'LOST HUMANS', font: 'display', fg: '#fff8e6', bg: RED }); k.sign({ at: [-20, BED + 22.4, -506.1], size: [15, 1.8], text: 'UMBRELLAS A TO B', font: 'display', fg: '#fff8e6', bg: BLUE });
  k.light([HATCH[0], 28, z + 7], '#ffd98a', { intensity: 1, radius: 26 }); k.light([-22, 10, -484], '#ffd08a', { intensity: 1.5, radius: 38 }); k.light([-24, 26, -498], '#ffd08a', { intensity: 1.2, radius: 34 });
}

// ------------------------------------------------------------------------------------------------ the rat race

const RAT_COATS: Hex[] = ['#8d8aa0', '#6f6a86', '#a58f86', '#c9c3cf'];
/** A commuter of the other kind: one unit high, always late, never without luggage. */
function rat(k: TrackKit, i: number): void {
  k.prop(`rat${i}`, () => k.deco(() => {
    const c = RAT_COATS[i], b = ['#a8612f', '#4d67ab', '#5f7f6a', RED][i] as Hex; k.lathe([[0.42, 0], [0.5, 0.45], [0.34, 1], [0.1, 1.2]], { ...P(c), sides: 10 }); k.ball(0.36, { ...P(c), at: [0, 1.28, 0.12], scale: [0.95, 0.9, 1.25], seg: 9 }); k.ball(0.1, { ...P('#ff8fa3'), at: [0, 1.24, 0.6], seg: 6 });
    for (const x of [-1, 1]) { k.cyl(0.24, 0.08, { ...P('#ffb3bf'), at: [x * 0.3, 1.6, 0], rot: [80, 0, -x * 20], sides: 10 }); k.ball(0.06, { ...P('#2b2140'), at: [x * 0.17, 1.38, 0.5], seg: 5 }); }
    k.tube([[0, 0.12, -0.4], [0.1, 0.1, -0.9], [-0.15, 0.25, -1.3], [0.1, 0.5, -1.6]], (t) => 0.08 - t * 0.05, { ...P('#ffb3bf'), sides: 5, step: 0.25 }); k.box(0.3, 0.62, 0.8, { ...P(b), at: [0.68, 0, 0.1], round: 0.08 }); k.tube([[0.4, 0.8, 0.1], [0.68, 0.62, 0.1]], 0.08, { ...P(c), sides: 5 });
    if (i % 2 === 0) { k.cyl(0.3, 0.26, { ...P(NAVY), at: [0, 1.52, 0.05], sides: 10 }); k.cyl(0.44, 0.05, { ...P(NAVY), at: [0, 1.52, 0.05], sides: 12 }); }
  }));
}
/** The way of the rats under the junction, from the end of the cable to the wall of sisal. */
export const cellarPath = (): V3[] => [[21, BED, -405.5], [30, BED, -410], [44, BED, -411.5], [63, BED, -411], [73.5, BED, -408], [79.6, BED, -400.5], [81, BED, -391], [80.5, BED, -381]];
/** Under the bridge the ballast is heaped up towards the walls: whoever falls down there, or takes the corner too wide, rolls back onto the path. */
export const heapY = (x: number, z: number): number => {
  const s = (v: number): number => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); }, soft = (v: number): number => (v > 0 ? (v * v) / (v + 4) : 0);
  return BED + Math.max(0.32 * soft(Math.hypot(x - 64, z + 394) - 22) * s((x - 72) / 8) * s((-398 - z) / 8), 0.18 * soft(-429 - z) * s((x - 32) / 12));
};
function heap(k: TrackKit): void {
  const s = G.shape(), X = 31, Z = -470, D = 3, nx = 20, nz = 24, h = (x: number, z: number): number => { const y = heapY(x, z); return y < BED + 0.02 ? BED - 0.1 : y; };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = X + i * D, z = Z + j * D, a = heapY(x + 0.4, z) - heapY(x - 0.4, z), b = heapY(x, z + 0.4) - heapY(x, z - 0.4), l = Math.hypot(a, 0.8, b); G.vert(s, x, h(x, z), z, -a / l, 0.8 / l, -b / l, x, z); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = X + i * D, z = Z + j * D; if (Math.max(h(x, z), h(x + D, z), h(x, z + D), h(x + D, z + D)) < BED) continue; const a = i * (nz + 1) + j, b = a + nz + 1; s.i.push(a, a + 1, b + 1, a, b + 1, b); } k.add(s, { mat: 'ballast' });
}
export function ratRace(k: TrackKit, way = cellarPath()): void {
  for (let i = 0; i < 4; i++) rat(k, i); lane(k, way, 3.6, { id: 5 });
  // their platform, their benches, their trains
  k.box(40, 0.85, 7, { mat: 'floor', at: [53, BED, -421.5] }); k.deco(() => { k.box(40, 0.06, 0.7, { mat: 'tactile', at: [53, BED + 0.85, -418.6] }); k.box(40, 0.05, 0.25, { ...P('#ffffff'), at: [53, BED + 0.85, -418.1] }); });
  k.box(41, 4.2, 0.8, { mat: 'metro', at: [53, BED + 6.8, -425.2] }); k.deco(() => block(k, 32.5, 73.5, BED + 6.5, BED + 7, -425.8, -424.6, P(YELLOW))); for (let i = 0; i < 6; i++) k.cyl(0.5, 6.8, { ...P(BLUE), at: [33 + i * 8, BED, -425.2], sides: 10, surf: 'slick' }); k.wedge(40, 0.85, 5, { mat: 'floor', at: [53, BED, -427.5] }); // on thin posts: whoever fell off the bridge gets out this way
  heap(k);
  roundel(k, [53, BED + 9, -424.6], 0, 1.9, 'RAT RACE', { ring: YELLOW, bar: RED });
  k.sign({ at: [43, BED + 9.1, -424.8], size: [8, 2.4], text: 'MIND THE\nCHEESE', font: 'display', fg: NAVY, bg: '#fff8e6' }); k.sign({ at: [63, BED + 9.1, -424.8], size: [8, 2.4], text: 'THE NEXT TRAIN\nIS SMALL', font: 'display', fg: NAVY, bg: '#fff8e6' });
  const queue = (x0: number, x1: number, n: number, z: number, seed: number) => row(x0, x1, n, (x, i) => k.place(`rat${(i * 3 + seed) % 4}`, { at: [x + ((i * 7 + seed) % 5) * 0.16, 0, z + ((i * 5 + seed) % 4) * 0.5], rot: ((i * 53 + seed * 31) % 90) - 45, scale: 1.05 + ((i + seed) % 3) * 0.12 }));
  k.group({ at: [0, BED + 0.85, 0] }, () => { queue(35, 72, 13, -420.6, 1); queue(37, 70, 9, -422.6, 2); });
  k.mover('rats', { solid: false, motion: (t, p, q) => { p.set(0, BED + 0.85 + Math.abs(beat(t, 0.9)) * 0.5, 0); q.identity(); }, build: () => { queue(36, 71, 8, -419.6, 0); } }); // the impatient ones
  // up the sisal: see from afar where it goes
  k.deco(() => { const cx = RX + 15; for (const s of [-1, 1]) k.box(0.9, 17.5, 0.5, { mat: 'hazard', at: [cx + s * 6, BED, -379.7] }); }); k.sign({ at: [RX + 15, DECK - 4.4, -379.75], rot: 180, size: [9.5, 2.4], text: 'WAY UP', font: 'display', fg: '#fff8e6', bg: '#3f9e5f' }); k.sign({ at: [RX + 15, DECK - 8.6, -379.75], rot: 180, size: [4.4, 4.4], icon: 'arrowU', fg: '#fff8e6' });
  k.light([53, 3, -417], '#ffd08a', { intensity: 1.2, radius: 26 }); k.light([80, 6, -388], '#bff0c8', { intensity: 1.1, radius: 26 }); k.light([27, 2, -409], '#ffd08a', { intensity: 0.9, radius: 20 });
}

// ------------------------------------------------------------------------------------------------ the Calico Line

/** A viaduct behind the bridge. It opens in the last lap: a train as high as the cats, right behind the glass. */
export function calico(k: TrackKit): void {
  const z = -462, y = DECK - 1; block(k, KJ.x0, RX + 26, y - 1.4, y - 0.4, z - 4.2, z + 4.2, { mat: 'plasterSolid' }); k.deco(() => { for (const s of [-1.6, 1.6]) block(k, KJ.x0, RX + 26, y - 0.4, y, z + s - 0.2, z + s + 0.2, { mat: 'steel', tint: '#b9c3d6' }); block(k, KJ.x0, RX + 26, y - 1.4, y - 0.2, z + 4.2, z + 4.5, P('#f08a3c')); for (const x of [-24, -3.4, 14.3, 32, 50, 68]) k.cyl(1, y - 1.4 - (x < -1 ? 0 : BED), { mat: 'metro', at: [x, x < -1 ? 0 : BED, z], sides: 12 }); });
  for (const [x, r] of [[KJ.x0 + 0.1, 90], [RX + 25.9, -90]] as [number, number][]) k.deco(() => k.group({ at: [x, y - 0.4, z], rot: r }, () => { k.extrude([[-4.6, 0], [4.6, 0], [4.6, 6], [2.8, 8.6], [-2.8, 8.6], [-4.6, 6]], 0.5, { ...P(NAVY) }); k.extrude([[-5.4, 0], [5.4, 0], [5.4, 6.4], [3.2, 9.6], [-3.2, 9.6], [-5.4, 6.4]], 0.36, { ...P('#f08a3c'), at: [0, 0, -0.08] }); }));
  k.sign({ at: [44, y - 0.85, z + 4.56], size: [22, 1], text: 'CALICO LINE   OPENING ANY LIFE NOW', font: 'display', fg: '#fff8e6' });
  const N = 3, L = 27; k.mover('calico', { solid: false, motion: (t, p, q, c) => { const s = c.finalT < 1 ? -1 : ((c.finalT - 1) * 46) % 330; p.set(-150 + s, s < 0 ? -90 : y, z); q.identity(); }, build: () => {
    for (let i = 0; i < N; i++) k.group({ at: [-i * (L + 1), 0, 0] }, () => {
      k.box(L, 6.6, 6.6, { ...P(CREAM), at: [0, 0.5, 0], round: 0.6 }); for (const [x, w, c, h] of [[-8, 8, '#f08a3c', 4.4], [5, 6, '#4a3b45', 3.2], [11, 4, '#f08a3c', 5.8]] as [number, number, Hex, number][]) k.box(w, h, 6.72, { ...P(c), at: [x, 0.6 + (i % 2) * (6 - h), 0], round: 0.5 });
      for (let j = 0; j < 5; j++) for (const s of [-1, 1]) k.box(3.3, 2.2, 0.1, { mat: 'glow', tint: '#fff0b8', at: [-10 + j * 5, 3.4, s * 3.4] }); k.box(L + 1, 0.8, 5, { ...P('#3d3f66'), at: [0, 0, 0] });
      if (i === 0) { k.box(0.4, 5.8, 6, { ...P(CREAM), at: [L / 2 + 0.2, 0.8, 0], round: 0.3 }); for (const s of [-1, 1]) { k.cone(1.3, 2.6, { ...P(s < 0 ? '#f08a3c' : '#4a3b45'), at: [L / 2 - 0.4, 6.8, s * 2.2], sides: 4 }); k.ball(0.8, { mat: 'glow', tint: '#d9ffb0', at: [L / 2 + 0.4, 5, s * 1.7], seg: 12 }); } k.ball(0.45, { ...P('#ff7f97'), at: [L / 2 + 0.6, 3.6, 0], seg: 8 }); }
      if (i === N - 1) k.tube([[-L / 2, 3, 0], [-L / 2 - 4, 5, 0], [-L / 2 - 7, 9, 0], [-L / 2 - 6, 12, 0]], (q) => 0.9 - q * 0.4, { ...P('#4a3b45'), sides: 8 });
    });
  } });
}

// ------------------------------------------------------------------------------------------------ boards

/** A board on hangers. In the last lap it turns over, and the news is bad. */
export function board(k: TrackKit, name: string, at: V3, rot: number, w: number, h: number, now: string, late: string, hang: number): void {
  const [x, y, z] = at, yaw = rot * RAD; k.deco(() => k.group({ at, rot }, () => { for (const s of [-1, 1]) { k.box(0.35, hang, 0.35, { mat: 'steel', tint: '#aab4cc', at: [s * (w / 2 + 0.7), 0, 0] }); k.box(1, 1, 1, { ...P(NAVY), at: [s * (w / 2 + 0.7), -0.5, 0] }); } }));
  const turn = (_t: number, p: Vector3, q: Quaternion, c: MotionContext): void => { const f = Math.min(1, Math.max(0, (c.finalT - 0.4) / 0.9)), a = f * f * (3 - 2 * f) * Math.PI * 0.5; p.set(x, y, z); const sy = Math.sin(yaw / 2), cy = Math.cos(yaw / 2), sx = Math.sin(a), cx = Math.cos(a); q.set(cy * sx, sy * cx, -sy * sx, cy * cx); };
  k.mover(`board-${name}`, { solid: false, motion: turn, build: () => {
    k.box(w, h, 0.5, { ...P('#232848'), at: [0, -h / 2, 0], round: 0.2 }); k.box(w + 0.4, 0.5, 0.6, { ...P(YELLOW), at: [0, h / 2 - 0.1, 0] }); k.box(w + 0.4, 0.5, 0.6, { ...P(RED), at: [0, -h / 2 - 0.4, 0] }); k.sign({ at: [0, 0, 0.3], size: [w - 1, h - 0.7], text: now, font: 'pixel', fg: '#ffcf4a', glow: 0.5 });
  } });
  k.mover(`late-${name}`, { solid: false, motion: (t, p, q, c) => { turn(t, p, q, c); if (!(c.finalT > 0.4)) p.y = -90; }, build: () => { // nobody should read the back of a board before its time
    k.sign({ at: [0, 0, -0.3], rot: [180, 0, 0], size: [w - (h > 3 ? 5 : 1), h - 0.7], text: late, font: 'pixel', fg: '#ff6a4a', glow: 0.8 }); if (h > 3) for (const s of [-1, 1]) k.ball(0.95, { mat: 'beacon', at: [s * (w / 2 - 1.3), 0, -0.3], scale: [1, 1, 0.5], seg: 12 });
  } });
}
export function boards(k: TrackKit): void {
  board(k, 'hall', [0, HALL + 16, 52], 180, 25, 5.4, 'NEXT  LUNCH          1 min\nTHEN  SECOND LUNCH   2 min', 'DELAYS\n(CAT ON LINE)', 7);
  board(k, 'stairs', [-50, HALL + 12.6, 58.5], 0, 24, 4.6, 'PLATFORM 1   ALL TRAINS\nTHIS WAY DOWN', 'DELAYS (CAT ON LINE)\nPLEASE RUN', 10);
  board(k, 'one', [-51, 15.6, -40], 0, 22, 4.4, 'THIS TRAIN IS FOR:  LUNCH', 'THIS TRAIN IS\nVERY LATE', 13);
  board(k, 'two', [KJ.rx, 22, -372], 0, 24, 4.8, 'THIS TRAIN DOES NOT STOP.\nNEITHER DO CATS.', 'DELAYS\n(CAT ON LINE)', 22);
  board(k, 'way', [RX, DECK + 13.4, -398.5], 180, 15, 2.6, 'WORKS.  MOSTLY.', 'EVEN THIS IS LATE', 2);
}

// ------------------------------------------------------------------------------------------------ commuters

/** People on their way: `n` of them on an endless walk along `path`. The `late` ones only set out once the last lap has begun. */
function stream(k: TrackKit, name: string, path: V3[], v: number, n: number, late: boolean, first: number): void {
  const at = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2])); const L = at[at.length - 1];
  for (let i = 0; i < n; i++) k.mover(`${name}${i}`, { avoid: 1.8, motion: (t, p, q, c) => {
    const s = (((t * v + (i * L) / n) % L) + L) % L; if (late && !(c.finalT >= s / v)) { p.set(path[0][0], -70, path[0][2]); q.identity(); return; }
    let j = 1; while (j < path.length - 1 && at[j] < s) j++; const f = (s - at[j - 1]) / (at[j] - at[j - 1]), a = path[j - 1], b = path[j], up = b[1] !== a[1]; p.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + (up ? 0 : Math.abs(beat(t, 1.1, i * 0.3)) * 0.3), a[2] + (b[2] - a[2]) * f);
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), r = up ? 0 : beat(t, 1.1, i * 0.3) * 0.03; q.set(Math.sin(r) * Math.sin(yaw / 2), Math.sin(yaw / 2) * Math.cos(r), Math.sin(r) * Math.cos(yaw / 2), Math.cos(yaw / 2) * Math.cos(r));
  }, build: () => { k.place(`commuter${(i * 5 + first) % HUMANS}`, { at: [0, 0, 0] }); } });
}
export function crowd(k: TrackKit): void {
  const up: V3[] = [[-73, 0, -36], [-66, 0, -30], [-61.9, 0, -18], [-61.9, 0, -10], [-61.9, HALL, 60], [-61.9, HALL, 71], [-63.3, HALL, 87]], on: V3[] = [[-73, 0, -36], [-65, 0, -42], [-63, 0, -56], [-63.4, 0, -92], [-66, 0, -103], [-73, 0, -107]];
  stream(k, 'riser', up, 7, 4, false, 0); stream(k, 'late', up, 7, 5, true, 3); stream(k, 'hurry', on, 9.5, 5, true, 1);
  const door = (at: V3, rot: number, text: string) => { k.deco(() => k.group({ at, rot }, () => { k.extrude([[-3.9, 0], [3.9, 0], [3.9, 8.6], [2.4, 10.4], [-2.4, 10.4], [-3.9, 8.6]], 0.24, P('#fffaf0')); k.extrude([[-3.2, 0], [3.2, 0], [3.2, 8.3], [2, 9.7], [-2, 9.7], [-3.2, 8.3]], 0.34, P('#1f2444')); })); k.group({ at, rot }, () => k.sign({ at: [0, 11.6, 0.3], size: [7.4, 1.5], text, font: 'display', fg: '#fff8e6', bg: BLUE })); };
  door([-68.45, 0, -36], 90, 'WAY OUT'); door([-68.45, 0, -107], 90, 'NO WAY OUT'); { const { p, yaw } = cornerAt(73, 0.75); door(p, yaw, 'EXIT'); }
  // waiting. The strip x -57..-43 is the road; beyond z -30 the edge stays free: for boarding, and for the rats' way down
  const spots: [number, number, number, number][] = [[-65.5, -14, 60, 0], [-63.6, -21, 100, 3], [-66.8, -47, 80, 2], [-66, -52, 150, 1], [-64.6, -63, 95, 4], [-67, -68, 60, 5], [-66.4, -77, 100, 0], [-64.8, -84, 20, 6], [-67, -96, 80, 2], [-40.2, -15, 60, 1], [-39.6, -21, 90, 4], [-40.4, -26, 40, 2], [-63.8, -100, 100, 7]];
  for (const [x, z, r, i] of spots) k.place(`commuter${i}`, { at: [x, 0, z], rot: r });
  for (const [x, z, r, i] of [[-35, -331, 90, 1], [-34, -338, 60, 2], [-33.4, -345, -160, 0], [-32.4, -357.4, -30, 5], [-35, -366, 90, 6], [-4.2, -363, -90, 4], [-4, -369, -80, 1]]) k.place(`commuter${i}`, { at: [x, 0, z], rot: r });
  for (const [x, z, r, i] of [[-9.5, 26, 40, 2], [10.6, 18, -60, 7], [12, 66, -150, 0], [9.8, 84, 200, 4], [-13, 102, 160, 5], [-31.5, 103, 170, 3], [13, -8.6, 90, 6], [13, -20, 90, 4]]) k.place(`commuter${i}`, { at: [x, HALL, z], rot: r });
}

// ------------------------------------------------------------------------------------------------ furniture, big pieces only

export function furniture(k: TrackKit): void {
  const s = 0.42, bench = (x: number, y: number, z: number, rot: number) => SP.bench(k, [x, y, z], { rot, scale: s, color: BLUE });
  for (const z of [-26, -57, -73, -90]) bench(-66.8, 0, z, 90); for (const [z, c] of [[-17.5, RED], [-100, '#2c9a98']] as [number, Hex][]) SP.vendingMachine(k, [-66.4, 0, z], { rot: 90, scale: 0.5, color: c });
  for (const z of [-340, -362]) bench(-36.2, 0, z, 90); SP.vendingMachine(k, [-35.8, 0, -326.5], { rot: 90, scale: 0.5, color: YELLOW });
  for (const [x, z] of [[-13.6, 34], [13.6, 34], [13.4, 74]] as [number, number][]) bench(x, HALL, z, x < 0 ? 90 : -90); SP.vendingMachine(k, [13.8, HALL, 92], { rot: -90, scale: 0.5, color: RED });
  for (const [x, y, z, n, r] of [[-40.6, 0, -18.5, 2, 20], [-64, 0, -87.4, 3, 80], [-33.5, 0, -334.5, 3, 40], [-10.2, HALL, 22, 2, 30], [13.2, HALL, 98.4, 4, 80], [10.6, HALL, 70, 1, 60]] as [number, number, number, number, number][]) SP.suitcase(k, [x, y, z], { rot: r, scale: 0.42, n });
  // names of the stations, in the bends and on the long walls
  for (const z of [-29, -66, -97.5]) roundel(k, [-68.2, 7, z], 90, 2.5, 'PURRS CROSS', { ring: RED }); for (const z of [-331.5, -370]) roundel(k, [KJ.x0 + 0.4, 7.4, z], 90, 2.5, 'KNEADING JCT', { ring: '#3f9e5f', bar: NAVY });
  k.sign({ at: [-40.1, 0.09, -58], rot: [-90, 0, 0], size: [2.6, 13], text: 'M\nI\nN\nD\n \nT\nH\nE\n \nC\nA\nT', font: 'display', fg: YELLOW });
  k.sign({ at: [-50, HALL + 0.12, 63.4], rot: [-90, 0, 0], size: [7.4, 2], text: 'OUT OF ORDER (NAPPING)', font: 'display', fg: NAVY });
}

/** Something in a frame: a colour, a picture, a few words. */
function poster(k: TrackKit, at: V3, rot: number, w: number, h: number, bg: Hex, fg: Hex, text: string, icon?: Parameters<TrackKit['sign']>[0]['icon']): void {
  k.group({ at, rot }, () => { k.deco(() => { k.box(w + 0.7, h + 0.7, 0.24, P(NAVY)); k.box(w, h, 0.34, { ...P(bg), at: [0, 0.35, 0] }); }); if (icon) k.sign({ at: [0, h * 0.64 + 0.35, 0.24], size: [Math.min(w, h) * 0.62, Math.min(w, h) * 0.62], icon, fg }); k.sign({ at: [0, icon ? h * 0.17 + 0.35 : h / 2 + 0.35, 0.24], size: [w * 0.9, icon ? h * 0.27 : h * 0.86], text, font: 'display', fg }); });
}
export function posters(k: TrackKit): void {
  const x = -68.25; // platform 1, and the framed ones that slide past beside the escalators
  poster(k, [x, 1.6, -47], 90, 9, 8, '#f08a3c', '#fff8e6', 'UNATTENDED BAGGAGE\nWILL BE SAT ON', 'cat'); poster(k, [x, 1.6, -81.5], 90, 9, 8, '#3f9e5f', '#fff8e6', 'SEATS ARE FOR HUMANS\nCARRYING CATS', 'heart');
  const ads: [Hex, Hex, string, 'fish' | 'milk' | 'yarn' | 'moon' | 'bell' | 'paw'][] = [[RED, '#fff8e6', 'SARDINES!', 'fish'], [CREAM, NAVY, 'MILK.', 'milk'], ['#8a4a9e', '#ffe08a', 'CATS\nTHE MUSICAL', 'moon'], [YELLOW, NAVY, 'STRING', 'yarn'], ['#2c9a98', '#fff8e6', 'NO BELLS', 'bell'], [BLUE, '#fff8e6', 'KEEP LEFT\nPAW FIRST', 'paw'], ['#f08a3c', '#fff8e6', 'SARDINES\nAGAIN', 'fish']];
  for (let i = 0; i < 7; i++) { const z = 53 - i * 8.6, [bg, fg, t, icon] = ads[i]; poster(k, [x, escY(z) + 3.4, z], 90, 4.8, 6, bg, fg, t, icon); }
  // Litter Square, as it was
  for (const u of [204, 278]) onLine(k, u, () => roundel(k, [63.2, 13.5, 0], -90, 4.2, 'LITTER SQUARE', { ring: '#b98a6a', bar: '#5f6fa8', fg: '#d8d2e0' })); onLine(k, SQ.u1 - 0.2, () => k.sign({ at: [35, 16.4, -1.2], rot: 180, size: [15, 5], text: 'CLOSED FOR\nSIFTING', font: 'display', fg: '#ffe9c0', bg: '#5a3a4a' }));
}

/** Left behind by the last cleaning crew: a litter scoop, handle down in the dune. */
export function scoop(k: TrackKit): void {
  onLine(k, 271, () => k.group({ at: [56.5, sandY(271, -56.5) + 1, 0], rot: [0, 214, -11] }, () => k.group({ rot: [-14, 0, 0] }, () => k.deco(() => {
    const c: Prim = { mat: 'gloss', tint: '#3fb0c4' }; for (let i = 0; i < 6; i++) k.box(1, 9.4, 0.8, { ...c, at: [-5 + i * 2, 1, 0] }); k.box(12.4, 1.5, 0.9, { ...c, at: [0, 9.8, 0], round: 0.3 }); k.box(12.4, 1.8, 0.9, { ...c, at: [0, 0, 0] }); k.box(12.4, 0.9, 4, { ...c, at: [0, 0, 1.6] });
    for (const x of [-6.1, 6.1]) k.extrude([[0, 0], [0, 10.6], [-0.9, 10.6], [-3.6, 0]], 0.8, { ...c, at: [x, 0, 0], rot: 90 }); k.box(3, 9, 1.1, { ...c, at: [0, -8.6, -0.1], round: 0.4 }); k.box(1.4, 6, 1.3, { ...P(CREAM), at: [0, -6.6, -0.1], round: 0.3 });
  }))));
}

/** The station piano. It says PLAY ME, and there is only one way a cat plays the piano. */
export function piano(k: TrackKit): void {
  const at: V3 = [-35.6, 0, -351], rot = 90, W = 9, pink: Hex = '#ff9db0', wood: Hex = '#f2c230';
  k.group({ at, rot }, () => {
    k.box(W, 5.8, 2.6, { ...P(wood), at: [0, 0, 0], round: 0.18 }); k.box(W, 0.5, 2.2, { ...P(wood), at: [0, 2.5, 2.2], round: 0.12 });
    k.deco(() => {
      k.box(W + 0.5, 0.4, 3, { ...P(NAVY), at: [0, 5.8, 0.1] }); for (const s of [-1, 1]) { k.box(0.5, 3.4, 2.1, { ...P(wood), at: [s * (W / 2 - 0.25), 0, 2.2], round: 0.12 }); k.box(0.62, 0.5, 2.5, { ...P(NAVY), at: [s * (W / 2 - 0.25), 0, 2.1] }); k.extrude([[-1.3, 0], [1.3, 0], [s * 0.7, 2.2]], 0.5, { ...P(wood), at: [s * 3.2, 6.1, 0.3] }); k.extrude([[-0.7, 0], [0.7, 0], [s * 0.38, 1.3]], 0.54, { ...P(pink), at: [s * 3.2, 6.2, 0.33] }); }
      k.box(W - 1.2, 0.12, 1.5, { ...P('#fffdf4'), at: [0, 3, 2.35] }); const n = 21, w = (W - 1.2) / n; for (let i = 1; i < n; i++) { k.box(0.05, 0.13, 1.5, { ...P('#8d8aa0'), at: [-(W - 1.2) / 2 + i * w, 3, 2.35] }); if (![0, 3].includes(i % 7)) k.box(w * 0.55, 0.22, 0.9, { ...P('#2b2744'), at: [-(W - 1.2) / 2 + i * w, 3.02, 2.05] }); }
      for (const [x, y, r] of [[-2.6, 4.6, 0.42], [2.5, 4.4, 0.36], [0.4, 1.3, 0.5]]) { k.cyl(r, 0.06, { ...P(pink), at: [x, y, 1.32], rot: [90, 0, 0], sides: 14 }); for (let j = 0; j < 4; j++) k.cyl(r * 0.36, 0.06, { ...P(pink), at: [x + (j - 1.5) * r * 0.72, y + r * (j % 3 ? 1.35 : 1.05), 1.32], rot: [90, 0, 0], sides: 9 }); }
      k.box(2.2, 1.6, 0.08, { mat: 'news', at: [0.2, 3.75, 1.45], rot: [-9, 0, 0] }); k.cyl(1.1, 1.5, { ...P(RED), at: [-0.6, 0, 5.1], sides: 16 }); k.cyl(1.25, 0.35, { mat: 'seat', at: [-0.6, 1.5, 5.1], sides: 16 }); // sheet music, and a stool nobody needs
      k.cyl(1.05, 0.16, { ...P(NAVY), at: [4.6, 0, 6], sides: 18 }); k.cyl(0.62, 0.8, { ...P(NAVY), at: [4.6, 0, 6], sides: 16 }); for (const [x, z] of [[3.4, 7], [5.4, 7.4], [4.2, 7.8]]) k.cyl(0.42, 0.34, { mat: 'steel', tint: '#d9dee8', at: [x, 0, z], sides: 12 }); // hat, and the takings: three tins
    });
    k.sign({ at: [0, 8.9, 0], size: [8.4, 1.7], text: 'PLEASE WALK ON ME', font: 'display', fg: NAVY, bg: '#fff8e6', shape: 'rect' });
  });
  k.mover('pianist', { solid: false, motion: (t, p, q) => { // up the scale, down the scale
    const f = ((t / 6) % 1 + 1) % 1, back = f > 0.5, s = back ? 2 - f * 2 : f * 2, x = (s - 0.5) * (W - 3); p.set(at[0] + 2.35, 3.12 + Math.abs(beat(t, 0.55)) * 0.16, at[2] - x); const yaw = back ? 0 : Math.PI, r = beat(t, 0.55) * 0.05; q.set(Math.sin(r / 2) * Math.cos(yaw / 2), Math.sin(yaw / 2) * Math.cos(r / 2), -Math.sin(yaw / 2) * Math.sin(r / 2), Math.cos(yaw / 2) * Math.cos(r / 2));
  }, build: () => k.group({ scale: 1.25 }, () => {
    const c: Hex = '#3d3a55'; k.ball(0.42, { ...P(c), at: [0, 0.72, 0], scale: [0.86, 0.92, 1.75], seg: 12 }); k.ball(0.4, { ...P(c), at: [0, 1.22, 0.78], scale: [1.08, 0.95, 0.95], seg: 12 }); k.ball(0.2, { ...P(CREAM), at: [0, 1.1, 1.08], scale: [1.2, 0.8, 0.7], seg: 8 }); k.ball(0.07, { ...P('#ff8fa3'), at: [0, 1.18, 1.22], seg: 6 });
    for (const x of [-1, 1]) { k.cone(0.17, 0.4, { ...P(c), at: [x * 0.24, 1.5, 0.74], rot: [0, 45, -x * 12], sides: 4 }); k.ball(0.075, { mat: 'glow', tint: '#d9ffb0', at: [x * 0.17, 1.27, 1.12], seg: 7 }); for (const z of [-0.5, 0.45]) { k.cyl(0.12, 0.55, { ...P(c), at: [x * 0.22, 0.04, z], sides: 7 }); k.ball(0.15, { ...P(CREAM), at: [x * 0.22, 0.09, z + 0.05], seg: 7 }); } }
    k.tube([[0, 0.8, -0.7], [0, 1.1, -1.1], [0, 1.6, -1.2], [0, 1.95, -1]], (s) => 0.13 - s * 0.05, { ...P(c), sides: 7, step: 0.3 });
  }) });
  for (let i = 0; i < 4; i++) k.mover(`note${i}`, { solid: false, motion: (t, p, q) => { const f = ((t / 3.2 + i / 4) % 1 + 1) % 1; p.set(at[0] + 2.6 + f * 2.5, f < 0.02 ? -50 : 6.4 + f * 8, at[2] + (i - 1.5) * 1.7 + Math.sin(f * 7 + i) * 0.8); const a = Math.PI / 4 + Math.sin(f * 9 + i) * 0.1; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => { // big enough to be seen from the ramp
    const c = P([RED, BLUE, '#3f9e5f', '#8a4a9e'][i]); k.ball(0.55, { ...c, at: [-0.5, 0, 0], scale: [1.2, 0.85, 0.5], seg: 10 }); k.box(0.2, 2.2, 0.2, { ...c, at: [0, 0.1, 0] }); if (i % 2) { k.ball(0.55, { ...c, at: [1, 0.25, 0], scale: [1.2, 0.85, 0.5], seg: 10 }); k.box(0.2, 2.1, 0.2, { ...c, at: [1.5, 0.35, 0] }); k.box(1.7, 0.45, 0.24, { ...c, at: [0.75, 2.05, 0], rot: [0, 0, 5] }); } else k.box(0.9, 0.35, 0.2, { ...c, at: [0.4, 1.9, 0], rot: [0, 0, -30] });
  } });
  k.light([-30, 9, -351], '#ffd98a', { intensity: 1, radius: 20 });
}

/** Out of service since 1931. In the last lap they need every carriage they can get. */
export function numberNine(k: TrackKit): void {
  const p = line(SQ.wagon, SQ.off), a = (yawAt(SQ.wagon) * RAD) / 2; k.mover('nine', { solid: false, motion: (_t, pos, q, c) => { const on = c.finalT > 1 && !(c.finalT < 2.4 && Math.sin(c.finalT * 21) > 0.2); pos.set(p[0], on ? 0 : -60, p[2]); q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => { // flickers, then holds
    for (const x of [-4.93, 4.93]) for (let j = 0; j < 5; j++) { k.box(0.1, 2, 4.1, { mat: 'glow', tint: '#ffd98a', at: [x, 2, -13 + j * 6.5] }); if (j % 2 === 0) { k.box(0.08, 1.06, 1.3, { ...P('#5b4a6e'), at: [x * 1.012, 2.04, -13.4 + j * 6.5] }); for (const s of [-1, 1]) k.box(0.08, 0.5, 0.36, { ...P('#5b4a6e'), at: [x * 1.012, 3, -13.4 + j * 6.5 + s * 0.42] }); } }
    for (const x of [-2.8, 2.8]) k.cyl(0.9, 0.24, { mat: 'glow', tint: '#fff6d0', at: [x, 3.9, -17.1], rot: [90, 0, 0], sides: 18 });
  } });
  onLine(k, SQ.wagon, () => k.group({ at: [-SQ.off, 0, 0] }, () => { k.sign({ at: [4.95, 4.95, -2], rot: 90, size: [9, 1], text: 'No. 9', font: 'serif', fg: '#ffd9a0' }); }));
}

/** Cats who came to watch, and cats who live here. */
export function audience(k: TrackKit): void {
  const on = (x: number, y: number, z: number, yaw: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave', coat: number) => void k.spectator([x, y, z], yaw, { pose, coat });
  for (const [a, pose, c] of [[8, 'sit', 3], [62, 'wave', 5], [118, 'sit', 0], [160, 'loaf', 8]] as [number, 'sit', number][]) on(-25 + 8.4 * Math.cos(a * RAD), HALL + 3.9, 72 + 8.4 * Math.sin(a * RAD), 90 - a, pose, c); // on the kiosk
  on(-66.9, 9.6, -17.5, 90, 'loaf', 6); on(-66.7, 1.95, -26.8, 90, 'sit', 2); on(-66.7, 1.95, -88.7, 90, 'sleep', 10); // platform 1
  on(11.2, STREET + 3, -79, -90, 'sit', 4); on(11.2, STREET + 3, -65, -90, 'wave', 9); on(-11.2, STREET + 3, -72, 90, 'loaf', 1); on(8, 77.6, -51.9, 180, 'sleep', 11); // round the stairs and up on the station
  for (const [u, off, pose, c] of [[233, -48.6, 'sit', 1], [270, -45, 'loaf', 5]] as [number, number, 'sit', number][]) { const q = line(u, off, sandY(u, off)); on(q[0], q[1], q[2], yawAt(u) - 90, pose, c); } // it is still a litter tray
  on(HATCH[0] + 9, 36.5, KJ.z1 + 0.5, 0, 'loaf', 3); on(-36.2, 1.95, -361.4, 90, 'wave', 6); on(RX - 6.8, DECK + 12.2, -367, 180, 'sleep', 0); // lost, waiting, and warm
}
