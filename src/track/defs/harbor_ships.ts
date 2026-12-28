// FISHBONE HARBOR, part 2: everything that floats. The trawler PURRSEVERANCE (moored for good, cats race over her), a smack, rowing boats, buoys, and a whale.
import { Quaternion, Vector3 } from 'three';
import { clamp01, lerp, smooth } from '../../core/math.ts';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { C, W, flat, ghost, shiny, skin, through } from './harbor_paint.ts';

const LR = [-1, 1] as const;
type Line = (z: number) => number;

/** Lines of a ship: half beam at deck and at the water, and the height of the deck, all along z. `half` = how wide she is at any height. */
interface Lines { z0: number; z1: number; hb: Line; hw: Line; deck: Line; low: number; rim: Line }
const half = (L: Lines, z: number, y: number): number => { const t = clamp01((y - L.low) / (L.deck(z) + L.rim(z) - L.low)); return L.hw(z) + (L.hb(z) - L.hw(z)) * t ** 0.62; };

/** One painted band of a ship's side between two heights. `off` pushes it out a little, for wales and stripes. */
function band(k: TrackKit, L: Lines, y0: Line, y1: Line, tint: Hex, o: { off?: number; from?: number; to?: number; side?: -1 | 1; inside?: boolean; solid?: boolean; mat?: string } = {}): void {
  const { off = 0, from = L.z0, to = L.z1 } = o;
  for (const q of o.side ? [o.side] : LR) k.add(skin((u, v) => { const z = lerp(from, to, u), y = lerp(y0(z), y1(z), v); return [q * Math.max(0.02, half(L, z, y) + off), y, z]; }, Math.max(3, Math.round((to - from) / 3.4)), 2, (q > 0) !== !!o.inside), { mat: o.mat ?? 'paint', tint, solid: o.solid ?? true, id: 0.31 });
}
function deckOf(k: TrackKit, L: Lines, mat: string, inset = 0.4): void { k.add(skin((u, v) => { const z = lerp(L.z0, L.z1 - 0.3, v); return [(u * 2 - 1) * Math.max(0.05, L.hb(z) - inset), L.deck(z), z]; }, 7, 22, true), { mat, world: true }); }
/** Bulwark with a cap to sit on: outside, inside and the rail along its top. */
function bulwark(k: TrackKit, L: Lines, from: number, to: number, side: -1 | 1, tint: Hex): void {
  const top: Line = (z) => L.deck(z) + L.rim(z); band(k, L, (z) => L.deck(z) - 0.1, top, tint, { from, to, side }); band(k, L, L.deck, top, tint, { from, to, side, inside: true, off: -0.55 });
  const n = Math.max(3, Math.round((to - from) / 3.4)), pts = Array.from({ length: n + 1 }, (_, i): V3 => { const z = lerp(from, to, i / n); return [side * Math.max(0, half(L, z, top(z)) - 0.27), top(z) + 0.05, z]; }); k.tube(pts, 0.42, { mat: 'paint', tint: C.honey, sides: 6, step: 3.4 });
}

export const TRAWLER = { x: 105, z0: 52, z1: 138.5, deck: 6, roof: 15 } as const;

/** 86 units of herring trawler. `boats` = with the plank and the board that lead to them. `keel` = how far down her bottom goes, for days without water: without it one walks in underneath and is inside her. Local x = world x - 105, so port (+x) is the town side and starboard (-x) looks over the basin. */
export function trawler(k: TrackKit, o: { boats?: boolean; keel?: number } = {}): void {
  const L: Lines = {
    z0: 52, z1: 138.5, low: W - 1, rim: through([[52, 2.5], [110, 2.5], [124, 1.5], [138.5, 0.7]]), hb: through([[52, 12.6], [60, 13.7], [70, 14], [100, 14], [109, 13.4], [118, 11.4], [126, 8.4], [133, 4.7], [138.5, 0.3]]),
    hw: through([[52, 10], [60, 11.6], [70, 12.6], [100, 12.2], [109, 9.8], [118, 6.6], [126, 3.7], [133, 1.3], [138.5, 0.1]]), deck: through([[52, 6], [104, 6], [112, 6.4], [122, 7.2], [138.5, 8.7]]),
  };
  k.group({ at: [TRAWLER.x, 0, 0] }, () => {
    const d = L.deck; band(k, L, () => W - 1, () => W + 1.1, C.red); band(k, L, () => W + 1.1, () => W + 1.8, C.white, { off: 0.04 }); band(k, L, () => W + 1.8, (z) => d(z) - 1, C.teal); band(k, L, (z) => d(z) - 1, (z) => d(z) - 0.1, C.white, { off: 0.12 });
    deckOf(k, L, 'deck'); k.add(skin((u, v) => { const x = (1 - u * 2) * half(L, 52, lerp(W - 1, 6, v)), y = lerp(W - 1, Math.abs(x) < 7.6 ? 5.5 : 6, v); return [x, y, 52]; }, 12, 3), { mat: 'paint', tint: C.teal, only: 'visual' }); // looks lower in the middle, where the gangplank comes in
    k.add(skin((u, v) => { const y = lerp(W - 1, 6, v); return [(1 - u * 2) * half(L, 52, y), y, 52]; }, 6, 3), { mat: 'paint', only: 'collision' });
    if (o.keel !== undefined) { const y = o.keel, up = W + 1.1; for (const q of LR) k.add(skin((u, v) => { const z = lerp(L.z0, L.z1, u); return [q * Math.max(0.02, half(L, z, up) + 0.02), lerp(y, up, v), z]; }, 25, 2, q > 0), { mat: 'paint', tint: C.red }); /* plumb: under a side that leans out a cat steps up into the ship */ k.add(skin((u, v) => [(1 - u * 2) * half(L, 52, up), lerp(y, W - 0.95, v), 52], 6, 2), { mat: 'paint', tint: C.red }); k.cyl(0.5, W + 1.1 - y, flat(C.red, [0, y, 138.2], { sides: 10 })); k.cyl(0.5, 7.4 - W, flat(C.teal, [0, W + 1.1, 138.2], { sides: 10 })); }
    bulwark(k, L, 52, 138.3, 1, C.pine); bulwark(k, L, 74.4, 106, -1, C.pine); bulwark(k, L, 122.4, 138.3, -1, C.pine); // two gaps to starboard: in from the smack, out to the boats
    for (const q of LR) k.box(q > 0 ? 4.6 : 1.9, 2.5, 0.7, flat(C.pine, [q > 0 ? 10.2 : -8.85, 6, 52.3])); // stern, open in the middle, and at the corner where cats fly in from the barge
    const boats = o.boats ?? true; deckhouse(k, boats); gallows(k); bow(k, boats); for (const q of LR) k.sweep(Array.from({ length: 24 }, (_, i) => { const z = q < 0 ? lerp(52, 138, i / 23) : lerp(138, 52, i / 23); return { p: [q * half(L, z, W), W + 0.08, z] as V3 }; }), [[0, 0], [2.2, 0]], { mat: 'foam', solid: false, step: 5 });
  });
}

/** The ramp over the bow, [height, z]; and the plank to the boats, from and to. */
export const BOW: [number, number][] = [[6.5, 112], [7.1, 119], [8.2, 125.5], [9.6, 131], [11, 135.6]]; export const PLANKTO: [V3, V3] = [[98.2, 6.35, 107.2], [89.5, 7.1, 120]];

/** Full-width superstructure: a passage straight through (its walls are smooth blocks; the cabins one sees in them are drawn in harbor_deck), a net to climb on the starboard side, and the wheelhouse on top. */
function deckhouse(k: TrackKit, boats: boolean): void {
  const R = TRAWLER.roof, z = 92, len = 24; const wall = C.white;
  for (const q of LR) k.box(7.6, 9, len, { ...flat(wall, [q * 9.6, 6, z]), only: 'collision' }); k.box(27.6, 1, len + 1.4, { mat: 'deck', at: [0, R - 1, z], world: true }); k.box(11.8, 0.5, len, flat(C.shell, [0, 13.5, z], ghost)); // roof and lining
  k.deco(() => {
    k.box(28.2, 0.7, 0.4, flat(C.red, [0, 13.5, 79.7])); k.box(28.2, 0.7, 0.5, flat(C.red, [0, 13.5, 104.3]));
    for (const e of [79.9, 104.1]) { k.box(0.8, 7.6, 0.6, flat(C.red, [-5.9, 6, e], { id: 0.35 })); k.box(0.8, 7.6, 0.6, flat(C.red, [5.9, 6, e], { id: 0.35 })); k.box(12.4, 0.8, 0.6, flat(C.red, [0, 13, e], { id: 0.35 })); }
    for (const q of LR) for (const e of [84, 92, 100]) { k.group({ at: [q * 13.45, 10.6, e], rot: q * 90 }, () => { k.torus(1.25, 0.22, { ...shiny(C.rope, [0, 0, 0]), rot: [90, 0, 0] }); k.cyl(1.15, 0.12, { mat: 'lamp', tint: '#ffcf8a', at: [0, 0, 0], rot: [90, 0, 0] }); }); }
  });
  k.light([0, 12.4, 86], '#ffc27a', { radius: 15, intensity: 1.1 }); k.light([0, 12.4, 99], '#ffc27a', { radius: 15, intensity: 1.1 });
  // the net, starboard: claws welcome
  k.box(7.4, 9, 0.5, { mat: 'sisal', at: [-9.6, 6, 79.7] }); k.deco(() => { k.tube([[-13.4, 15.2, 79.3], [-9.6, 14.7, 79.3], [-5.9, 15.2, 79.3]], 0.35, { mat: 'sisal' }); for (const x of [-13, -9.6, -6.2]) k.ball(0.7, flat(C.red, [x, 15, 79.1])); });
  // wheelhouse, to port, so that the roof stays free to starboard
  const X = 5, w = 15, y = R; k.box(w, 7.4, 13, { ...flat(C.white, [X, y, 93]), only: 'collision', surf: 'slick' });
  k.deco(() => {
    k.box(w, 3, 13, flat(C.white, [X, y, 93])); k.box(w - 0.6, 3, 12.4, shiny('#5f93a6', [X, y + 3, 93])); k.box(w + 1.6, 0.9, 15, flat(C.red, [X, y + 6.2, 93.4])); k.box(w + 1.8, 0.4, 15.2, flat(C.white, [X, y + 7, 93.4]));
    for (let i = 0; i < 6; i++) for (const e of [86.7, 99.3]) k.box(0.5, 3.3, 0.3, flat(C.white, [X - w / 2 + 0.3 + i * 2.88, y + 3, e])); for (let i = 0; i < 5; i++) for (const q of LR) k.box(0.3, 3.3, 0.5, flat(C.white, [X + q * (w / 2 - 0.15), y + 3, 87 + i * 3]));
    // funnel with the owner's mark
    k.cyl(2.9, 9, { ...flat(C.red, [8.6, y, 83.4]), r2: 2.6, sides: 18 }); k.cyl(2.75, 1.6, { ...flat(C.dark, [8.6, y + 8.4, 83.4]), r2: 2.6, sides: 18 }); k.cyl(3, 1.4, { ...flat(C.white, [8.6, y + 4.4, 83.4]), sides: 18 });
    k.cyl(0.3, 9, flat(C.white, [X, y + 7.4, 91])); k.box(6, 0.3, 0.3, flat(C.white, [X, y + 12, 91])); k.ball(0.5, { mat: 'lamp', tint: '#ffd98a', at: [X, y + 16.6, 91] });
  });
  if (boats) departures(k);
  k.sign({ at: [8.6, y + 5.1, 80.3], rot: 180, size: [3, 3], icon: 'fish', fg: C.navy }); k.mover('radar', { solid: false, motion: (t, p, q) => { p.set(TRAWLER.x + X, y + 13.2, 91); q.setFromAxisAngle(UP, t * 2.2); }, build: () => { k.box(5, 0.8, 0.5, flat(C.white, [0, 0, 0])); } });
}
const UP = new Vector3(0, 1, 0);

/** Read by everybody, every lap, on the way into the deckhouse. On the last one it comes true; and the sign over the plank to starboard says where. */
function departures(k: TrackKit): void {
  const y = TRAWLER.roof, z = 80.3, X = TRAWLER.x;
  k.deco(() => { k.box(11.6, 2.3, 0.5, flat(C.navy, [0, y + 3, z])); for (const h of [0.3, 2.9, 5.2]) k.box(12, 0.3, 0.8, flat(C.rope, [0, y + h, z])); for (const q of LR) { k.box(0.5, 5.4, 0.7, flat(C.rope, [q * 5.8, y, z])); k.ball(0.5, { mat: 'lamp', tint: '#ffcf6a', at: [q * 5.8, y + 5.9, z] }); } });
  k.sign({ at: [0, y + 4.18, z - 0.3], rot: 180, size: [10.6, 1.9], text: 'NEXT WHALE', fg: C.cream });
  flipper(k, 'board', [X, y + 1.75, z], 180, [10.6, 2.1], ['DELAYED', C.rope], ['BOARDING', '#8ff0b0']);
  // the gate to the plank
  const [a, b] = PLANKTO, yaw = (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI + 180, at: V3 = [a[0] - 0.5, TRAWLER.deck + 5.35, a[2] + 1.3]; // low enough to leave the wires overhead alone
  k.group({ at: [at[0] - X, TRAWLER.deck, at[2]], rot: yaw }, () => k.deco(() => { for (const q of LR) { k.cyl(0.24, 6.7, flat(C.white, [q * 3.5, 0, 0], { sides: 7 })); k.cyl(0.28, 1.6, flat(C.red, [q * 3.5, 2.4, 0], { sides: 7 })); k.ball(0.42, { mat: 'lamp', tint: '#ffcf6a', at: [q * 3.5, 6.9, 0] }); } }));
  flipper(k, 'gate', at, yaw, [6.4, 1.9], ['BOATS', C.rope], ['WHALE', '#8ff0b0']);
}
/** A flap with two sides, turning on its long axis: `now` until the whale comes, `then` from that moment on. Now and again it shivers, as if there were news. */
function flipper(k: TrackKit, name: string, at: V3, yaw: number, [w, h]: [number, number], now: [string, Hex], then: [string, Hex]): void {
  const base = new Quaternion().setFromAxisAngle(UP, (yaw * Math.PI) / 180);
  k.mover(name, { solid: false, motion: (t, p, q, c) => { const s = since(t, c), n = ((t % 6.5) + 6.5) % 6.5; p.set(...at); q.copy(base).multiply(Q.setFromAxisAngle(SIDE, s < 0 ? (n < 0.8 ? Math.sin(n * 24) * 0.16 * (1 - n / 0.8) : 0) : smooth(s / 1.4) * Math.PI * 5)); }, build: () => {
    k.box(w, h, 0.3, flat(C.dark, [0, -h / 2, 0])); k.sign({ at: [0, 0, 0.2], size: [w - 0.4, h - 0.4], text: now[0], fg: now[1] }); k.sign({ at: [0, 0, -0.2], rot: [180, 0, 0], size: [w - 0.4, h - 0.4], text: then[0], fg: then[1] });
  } });
}

/** The A-frame over the stern, net drum, hatch, and the foremast with its derrick: the ship's outline against the fog. */
function gallows(k: TrackKit): void {
  const pole = (a: V3, b: V3, r: number, t: Hex) => k.tube([a, b], r, { ...flat(t, [0, 0, 0]), sides: 8, straight: true });
  for (const q of LR) pole([q * 9.2, 6, 53.4], [q * 8.6, 21, 57.5], 0.6, C.rope); k.box(18.7, 1.2, 1.4, flat(C.rope, [0, 20.6, 57.5], ghost)); // close beside the gangplank, clear of the flight from the barge
  k.deco(() => { for (const q of LR) pole([q * 8.7, 21, 57.6], [q * 8.6, 15, 80], 0.12, C.dark); for (const x of [-6, 0, 6]) { pole([x, 20.6, 57.5], [x, 18.6, 57.5], 0.12, C.dark); k.cyl(1, 0.5, { ...shiny(C.red, [x, 18.2, 57.25]), rot: [90, 0, 0] }); } });
  // net drum and fish hatch, both to port
  k.group({ at: [9.6, 8.6, 66] }, () => { k.cyl(1.2, 6, { mat: 'gloss', at: [-3, 0, 0], rot: [0, 0, -90], only: 'collision' }); k.cyl(2, 4.6, { mat: 'net', at: [-2.3, 0, 0], rot: [0, 0, -90], solid: false }); k.cyl(1.9, 4.6, { ...flat('#c98a45', [-2.3, 0, 0]), rot: [0, 0, -90] }); for (const x of [-3, 3]) k.cyl(2.9, 0.4, { ...shiny(C.red, [x, 0, 0]), rot: [0, 0, -90] }); for (const x of [-3.2, 3.2]) k.box(0.7, 3, 2.4, flat(C.iron, [x, -2.6, 0])); });
  k.box(6, 1.6, 7, flat(C.pine, [9.8, 6, 74])); S.crate(k, [10, 7.6, 74], { scale: 0.42, fill: 'fish', rot: 12 }); S.ropeCoil(k, [-12, 6, 77.4], { scale: 0.42 }); S.barrel(k, [-12.4, 6, 71.6], { scale: 0.42 }); S.barrel(k, [-12.4, 6, 69], { scale: 0.42, kind: 'oil' });
}
function bow(k: TrackKit, boats: boolean): void {
  const pole = (a: V3, b: V3, r: number, t: Hex) => k.tube([a, b], r, { ...flat(t, [0, 0, 0]), sides: 8, straight: true });
  k.cyl(0.9, 40, { ...flat(C.honey, [9.4, 6, 107]), r2: 0.45, sides: 10 }); k.cyl(2, 1.8, { ...flat(C.white, [9.4, 33, 107]), r2: 2.4, open: true, solid: false, mat: 'cloth' });
  k.deco(() => { pole([9.4, 9, 107], [4, 24, 123], 0.4, C.honey); pole([9.4, 42, 107], [4, 24, 123], 0.08, C.dark); pole([4, 24, 123], [4, 18, 123], 0.08, C.dark); for (const [x, y, z] of [[13.2, 8.6, 100], [12.6, 8.8, 114], [6.4, 9.4, 131], [-13, 8.6, 104]] as V3[]) pole([9.4, 44, 107], [x, y, z], 0.1, C.dark); });
  k.group({ at: [7.4, 7, 115.5] }, () => { k.cyl(1.4, 5, { ...shiny(C.iron, [-2.5, 1.7, 0]), rot: [0, 0, -90] }); for (const x of [-2.6, 0, 2.6]) k.cyl(1.9, 0.5, { ...shiny(C.red, [x - 0.25, 1.7, 0]), rot: [0, 0, -90] }); k.box(6, 0.8, 3, flat(C.iron, [0, -0.6, 0])); });
  // the way off: planks laid over the bow, high enough to look over the rail
  k.road(BOW.map(([y, z]) => ({ p: [0, y, z] as V3, w: 4.8 })), { mat: 'ramp', thick: 0.7, curb: 'paint', curbH: 0.35 });
  k.deco(() => { for (const q of LR) for (const [y, z] of [BOW[2], BOW[3], [BOW[4][0], BOW[4][1] - 1]]) k.box(0.5, y - 6.4, 0.5, flat(C.bark, [q * 4.5, 6, z])); });
  // and a plank to starboard, for whoever has seen the boats
  const [a, b] = PLANKTO; if (boats) k.road([{ p: [a[0] - 105, a[1], a[2]], w: 2.9 }, { p: [(a[0] + b[0]) / 2 - 105, (a[1] + b[1]) / 2 + 0.05, (a[2] + b[2]) / 2], w: 2.9 }, { p: [b[0] - 105, b[1], b[2]], w: 2.9 }], { mat: 'ramp', thick: 0.5, surf: 'road', curb: 'paint', curbH: 0.2, curbW: 0.35, straight: true });
  for (const q of LR) k.sign({ at: [q * 11.6, 4.2, 117.5], rot: [0, q * 69, 0], size: [15, 2.6], text: 'PURRSEVERANCE', fg: C.cream, font: 'serif' });
}

/** Small fishing boat: 26 long, bow +z, with a flat cabin roof `roof` above her own waterline. */
export function smack(k: TrackKit, o: { hull: Hex; trim: Hex; roof?: number; mast?: boolean }): void {
  const roof = o.roof ?? 9, L: Lines = { z0: -12, z1: 14, low: -1, rim: () => 1.3, hb: through([[-12, 4.2], [-6, 5.2], [3, 5.2], [9, 3.6], [14, 0.2]]), hw: through([[-12, 3], [-6, 4.4], [3, 4.2], [9, 2], [14, 0.1]]), deck: through([[-12, 2.6], [2, 2.5], [14, 4]]) };
  band(k, L, () => -1, () => 0.5, C.red); band(k, L, () => 0.5, (z) => L.deck(z) + 1.3, o.hull); band(k, L, (z) => L.deck(z) + 0.7, (z) => L.deck(z) + 1.32, o.trim, { off: 0.1, solid: false }); band(k, L, L.deck, (z) => L.deck(z) + 1.3, o.trim, { inside: true, off: -0.4 });
  deckOf(k, L, 'deck', 0.2); k.add(skin((u, v) => { const y = lerp(-1, 3.9, v); return [(1 - u * 2) * half(L, -12, y), y, -12]; }, 3, 2), flat(o.hull, [0, 0, 0]));
  const h = roof - 2.5; for (const only of ['collision', 'visual'] as const) k.box(7.4, only === 'visual' ? h - 0.3 : h, 11, flat(C.cream, [0, 2.5, -3], { only })); /* the walls end inside the roof */ k.box(8.8, 0.6, 13, { mat: 'deck', at: [0, roof - 0.6, -3], world: true }); k.deco(() => { k.box(9, 0.5, 13.2, flat(o.trim, [0, roof - 1, -3])); for (const q of LR) for (const z of [-6, 0]) k.box(0.2, 2.2, 3.4, shiny('#5f93a6', [q * 3.75, 5, z])); k.box(4.6, 2.2, 0.2, shiny('#5f93a6', [0, 5, 2.55])); });
  if (o.mast ?? true) k.deco(() => { k.cyl(0.4, 24, { ...flat(C.honey, [0, 3, 6]), r2: 0.2, sides: 7 }); k.tube([[0, 26, 6], [0, 5, 13.6]], 0.07, { ...flat(C.dark, [0, 0, 0]), sides: 3, straight: true }); k.tube([[0, 26, 6], [0, roof, -9]], 0.07, { ...flat(C.dark, [0, 0, 0]), sides: 3, straight: true }); });
}

/** Fish barge, 33 long with a flat hatch to land on (`HATCH` above the water, 22 x 8.6): the way across the corner of the harbour. */
export const HATCH = 8.6;
export function barge(k: TrackKit): void {
  const L: Lines = { z0: -14, z1: 19, low: -1, rim: () => 1.1, hb: through([[-14, 5.4], [-8, 6.4], [8, 6.4], [14, 4.6], [19, 0.3]]), hw: through([[-14, 4.6], [-8, 5.6], [8, 5.6], [14, 3.2], [19, 0.1]]), deck: through([[-14, 5.6], [6, 5.6], [19, 6.6]]) };
  band(k, L, () => -1, () => 0.9, C.red); band(k, L, () => 0.9, (z) => L.deck(z) + 1.1, C.navy); band(k, L, (z) => L.deck(z) + 0.4, (z) => L.deck(z) + 1.12, C.rope, { off: 0.1, solid: false }); band(k, L, L.deck, (z) => L.deck(z) + 1.1, C.rope, { inside: true, off: -0.4 });
  deckOf(k, L, 'deck', 0.2); k.add(skin((u, v) => { const y = lerp(-1, 6.7, v); return [(1 - u * 2) * half(L, -14, y), y, -14]; }, 3, 2), flat(C.navy, [0, 0, 0]));
  k.box(8, HATCH - 5.7, 21.4, flat(C.pine, [0, 5.4, 0])); k.box(8.8, 0.5, 22, { mat: 'tarp', at: [0, HATCH - 0.5, 0], uvRot: 90 }); k.deco(() => { for (const z of [-9, -3, 3, 9]) for (const q of LR) k.box(0.3, 1.6, 0.8, flat(C.rope, [q * 4.42, HATCH - 1.8, z])); });
  for (const q of LR) k.sign({ at: [q * 5.7, 3.1, 12.6], rot: [0, q * 74, 0], size: [9, 1.8], text: 'THE CODFATHER', fg: C.cream, font: 'serif' });
  k.sign({ at: [0, 4.6, -14.06], rot: 180, size: [8.6, 1.7], text: 'THE CODFATHER', fg: C.cream, font: 'serif' }); k.sign({ at: [0, 3.2, -14.06], rot: 180, size: [7, 0.8], text: 'LEAVE THE BUN. TAKE THE COD', fg: C.rope });
  k.deco(() => { for (const x of [-3, 0, 3]) k.torus(0.95, 0.4, flat(C.dark, [x, 1.3, -14.3], { rot: [90, 0, 0], seg: 12, sides: 5 })); for (const q of LR) k.ball(0.5, { mat: 'lamp', tint: '#ffcf6a', at: [q * 5, 7, -14], seg: 8 }); });
  // a second chance in the bow, for whoever lands past the hatch or runs off its end: boing, and up onto the trawler
  const nose = [11.6, 13, 14.5, 16, 17.3, 18.4].map((z): [number, number] => [Math.max(0.3, L.hb(z) - 0.75), z]); k.bouncePad([0, 6.45, 13.8], { r: 3, power: 30 }); k.extrude([...nose, ...nose.map(([x, z]): [number, number] => [-x, z]).reverse()], 1.1, { mat: 'bounceTop', at: [0, 6.5, 0], rot: [90, 0, 0], surf: { type: 'bounce', power: 30 } });
}

/** Moored somewhere in the mist, riding the swell. */
export function moored(k: TrackKit, at: V3, yaw: number, o: { solid?: boolean }, build: () => void): void {
  const h = at[0] * 0.13 + at[2] * 0.21; const q0 = new Quaternion().setFromAxisAngle(UP, (yaw * Math.PI) / 180), q1 = new Quaternion();
  k.mover('moored', { solid: o.solid ?? false, motion: (t, p, q) => { p.set(at[0], at[1] + Math.sin(t * 0.8 + h) * 0.3, at[2]); q.copy(q0).multiply(q1.setFromAxisAngle(FWD, Math.sin(t * 0.6 + h) * 0.03)); }, build });
}
const FWD = new Vector3(0, 0, 1), SIDE = new Vector3(1, 0, 0);

// ------------------------------------------------------------------------------------- rowing boats, and what lies under them

/** The way across the basin, from the trawler's side to the dock under the pier: three launches on a gentle curve, 22 long and 15 apart, so that every speed class
 *  lands with room for the next leap. Where they lie, and which way they point. */
export const BOATS: [V3, number][] = [[[69, -2.6, 146.5], -39], [[43.8, -2.6, 173.5], -47], [[15.1, -2.1, 196.8], -55]];
export const BOAT = { L: 22, w: 4.8 } as const;
/** A spot on boat i, `z` units from her middle toward the bow. */
export const onBoat = (i: number, z: number): V3 => { const [p, yaw] = BOATS[i], a = (yaw * Math.PI) / 180; return [p[0] + Math.sin(a) * z, p[1], p[2] + Math.cos(a) * z]; };
export const WHALE = { at: [52.8, W, 163.4] as V3, yaw: -46, blow: 32 } as const;
/** She comes up when the first cat of the final lap leaves the quay (trigger zone 'whale'), so that cats on deck see it happen; at the latest after PATIENCE seconds. */
const PATIENCE = 11, RISE = 2.1;
/** Seconds since she started to rise, or -1. */
export const since = (t: number, c: MotionContext): number => (c.finalT < 0 ? -1 : Math.max(c.fired?.whale === undefined ? -1 : t - c.fired.whale, c.finalT - PATIENCE));
const risen = (t: number, c: MotionContext): number => smooth(since(t, c) / RISE);
const yawQ = new Quaternion().setFromAxisAngle(UP, (WHALE.yaw * Math.PI) / 180), Q = new Quaternion(), P = new Vector3();

/** Three boats tied across the basin, covered up for the night: stepping stones. On the last lap two drift aside, and the third finds herself on top. */
export function rowingBoats(k: TrackKit): void {
  const looks: [Hex, string][] = [[C.red, 'S.S. NAP'], [C.teal, 'KNOT TODAY'], [C.blue, 'OAR ELSE']]; const right = new Vector3(1, 0, 0).applyQuaternion(yawQ);
  BOATS.forEach(([b, yaw], i) => { const own = new Quaternion().setFromAxisAngle(UP, (yaw * Math.PI) / 180); k.mover(`boat${i}`, {
    motion: (t, p, q, c) => {
      const u = risen(t, c), h = i * 1.9, away = i === 2 ? 0 : (i & 1 ? 18 : -20) * u; p.set(b[0], b[1] + Math.sin(t * 1.2 + h) * 0.35, b[2]).addScaledVector(right, away); q.copy(own).multiply(Q.setFromAxisAngle(UP, (i & 1 ? 0.5 : -0.4) * u)).multiply(Q.setFromAxisAngle(FWD, Math.sin(t * 1.0 + h) * 0.025)).multiply(Q.setFromAxisAngle(SIDE, Math.sin(t * 0.8 + h) * 0.015));
      if (i === 2 && u > 0) { P.set(0, WHALE_BACK(40.5) - 0.4, 40.5).applyQuaternion(yawQ).add(P2.set(...WHALE.at)); P.y += (u - 1) * 24; if (P.y > p.y) p.y = P.y; p.x = lerp(p.x, P.x, u); p.z = lerp(p.z, P.z, u); q.multiply(Q.setFromAxisAngle(SIDE, -0.18 * u)); } // the last one ends up on her nose
    },
    build: () => {
      launch(k, ...looks[i]); if (i < 2) lifeRing(k, BOAT.L / 2);
    },
  }); });
}
/** One of them, covered up. Her origin is where cats stand. */
export function launch(k: TrackKit, color: Hex, text: string): void {
  const { L, w } = BOAT; k.group({ at: [0, -4.75, -0.9] }, () => { S.rowBoat(k, [0, -0.1, 0], { scale: 0.92, color: color, text: text, tilt: 0, solid: false }); }); // origin = where cats stand
  const h = L / 2; k.extrude([[-w, -h], [w, -h], [w, h - 6], [w * 0.72, h], [-w * 0.72, h], [-w, h - 6]], 2.4, { mat: 'paint', at: [0, -1.3, 0], rot: [90, 0, 0], only: 'collision', surf: { type: 'road', foot: 'cloth' } }); // in one piece: a wall inside would look like a ledge to falling cats
  // a tarpaulin pulled tight over everything, narrower at the bow
  const wide = (z: number): number => lerp(w + 0.1, w * 0.62, smooth((z - 3.5) / 7.5)); k.add(skin((u, v) => { const z = (v - 0.5) * (L + 0.4), e = Math.max(Math.abs(u - 0.5) * 2, Math.abs(v - 0.5) * 2); return [(u * 2 - 1) * wide(z) * (e > 0.99 ? 1.03 : 1), (e > 0.99 ? -1.5 : e > 0.84 ? -0.14 : 0) + Math.sin(v * 25) * 0.05, z]; }, 12, 18, true), { mat: 'tarp', solid: false });
}
const P2 = new Vector3();
/** A rubber ring on a line in front of a bow at `z`: whoever leaps too far, or not at all, hops on to the next boat. */
export function lifeRing(k: TrackKit, z: number): void {
  k.group({ at: [0, -1.85, z + 5.6] }, () => {
    k.bouncePad([0, -0.3, 0], { r: 3.3, power: 19 }); k.cyl(4.1, 0.9, { mat: '', only: 'collision', at: [0, -0.45, 0], surf: { type: 'bounce', power: 19 } });
    k.torus(3.6, 0.72, { ...flat(C.cream, [0, 0, 0]), seg: 28, sides: 9, solid: false }); for (let q = 0; q < 4; q++) k.torus(3.6, 0.77, { ...flat(C.red, [0, 0, 0]), rot: [0, q * 90 + 22, 0], arc: 46, seg: 6, sides: 9, solid: false });
    k.tube([[0, 1.5, -6], [0, 0.1, -5], [0, 0.35, -4.1]], 0.13, { mat: 'sisal', sides: 5, solid: false });
  });
}

/** Height of her back above the water at `z` along her body (nose +z), once she lies still. */
export const WHALE_BACK = through([[-54, -2.5], [-48, 0.7], [-39, 2.2], [-26, 3], [-8, 3.8], [14, 4.4], [30, 4.3], [40, 3], [46, 0.4], [49, -3]]);
const girth = through([[-54, 0.8], [-48, 3.4], [-39, 5.2], [-24, 7.6], [0, 9.8], [22, 10.6], [36, 9], [44, 5.4], [49, 0.6]]);

/** LAST LAP: she comes up under the rowing boats, blows, and stays to watch. Her back leads from the trawler to the pier; the blowhole throws you onto it. */
/** Her tail, curled round to starboard: seen from the deck, right beside the plank, and out of everybody's way. */
const TAIL: V3 = [-15.8, -2.2, -38.3];
export function whale(k: TrackKit): void {
  k.zone('trigger', [86, 10, 34], [64, 44, 14], { name: 'whale' });
  const place = (t: number, p: Vector3, q: Quaternion, c: MotionContext, drop = 0): void => { const u = risen(t, c), s = since(t, c) - RISE; p.set(...WHALE.at); p.y += (u - 1) * 24 + Math.sin(t * 0.9) * 0.25 * u - drop + (s > 0 ? Math.sin(s * 3.4) * Math.exp(-s * 1.5) * 0.9 : 0); q.copy(yawQ).multiply(Q.setFromAxisAngle(SIDE, (1 - u) * -0.22)); };
  const sec = (z: number, a: number): V3 => { const top = WHALE_BACK(z), low = Math.min(top - 1, -9 + Math.abs(z) * 0.06), g = girth(z), s = Math.sin(a), c = Math.cos(a), e = (x: number, n: number) => Math.sign(x) * Math.abs(x) ** n; const mid = lerp(low, top, 0.42); return [g * e(s, 0.8), c > 0 ? mid + (top - mid) * e(c, 0.62) : mid + (mid - low) * c, z]; };
  k.mover('whale', {
    motion: (t, p, q, c) => place(t, p, q, c),
    build: () => {
      const back = skin((u, v) => sec(lerp(-54, 49, v), (u - 0.5) * Math.PI * 1.24), 16, 30, true), wideAt = back.uv[16 * 2]; for (let i = 0; i < back.uv.length; i += 2) back.uv[i] -= wideAt / 2; k.add(back, { mat: 'whale' }); k.add(skin((u, v) => sec(lerp(-54, 49, v), Math.PI * 0.62 + u * Math.PI * 0.76), 10, 24, true), flat('#f1e4dc', [0, 0, 0], ghost));
      k.deco(() => {
        for (const q of LR) {
          k.group({ at: [q * 9.3, 0.4, 31], rot: [0, q * 76, 0] }, () => { k.ball(1.25, shiny('#fffaf0', [0, 0, 0], { scale: [1.25, 1, 0.5] })); k.ball(0.72, shiny('#2a2140', [0.1, 0, 0.42], { scale: [1, 1, 0.6] })); k.ball(0.22, { mat: 'lamp', tint: '#ffffff', at: [0.35, 0.3, 0.8] }); k.box(3.4, 0.9, 1.1, { ...flat('#4f6f86', [0, 0.7, 0.05]), round: 0.35 }); });
          k.tube([[q * 9.2, -2.6, 26], [q * 8.8, -2.2, 36], [q * 5.6, -2.6, 45], [0, -2.9, 49.3]], 0.22, flat('#3c566c', [0, 0, 0], { sides: 5 }));
          k.add(skin((u, v) => [q * (8.6 + v * 13), -2.8 - v * 1.2 + Math.sin(u * Math.PI) * 0.5, 12 - v * 12 + (u - 0.5) * (8 - v * 6)], 5, 6, q < 0), flat('#5d8099', [0, 0, 0])); k.add(skin((u, v) => [q * (8.6 + v * 13), -3 - v * 1.2, 12 - v * 12 + (u - 0.5) * (8 - v * 6)], 5, 6, q > 0), flat('#f1e4dc', [0, 0, 0]));
        }
        const r = k.rng; for (let i = 0; i < 26; i++) { const z = r.range(-20, 42), a = r.range(0.75, 1.35) * r.pick([-1, 1]), p = sec(z, a); k.cyl(r.range(0.35, 0.8), 0.45, { ...flat('#efe2cf', p), r2: 0.2, sides: 7, rot: [0, 0, -Math.sign(p[0]) * 52] }); }
      });
      // what one writes on a whale. And what one should have written
      const on = (z: number, size: [number, number], o: { text?: string; icon?: string }, fg: Hex, up = 0.1): void => { k.sign({ at: [0, WHALE_BACK(z) + up, z], rot: [-90 + (Math.atan2(WHALE_BACK(z + 1) - WHALE_BACK(z - 1), 2) * 180) / Math.PI, 180, 0], size, fg, ...o } as Parameters<TrackKit['sign']>[0]); };
      on(-27, [7.6, 2.4], { text: 'WHALECOME' }, '#f6ece2'); on(-22.8, [5.6, 1.9], { text: 'ABOARD' }, '#f6ece2'); on(-7, [7, 7.4], { icon: 'heart' }, C.coral); on(-6.6, [4.4, 1.7], { text: 'MUM' }, '#fff6e8', 0.16); on(7, [3.4, 2.2], { text: 'AH' }, '#35566b'); on(13.4, [5.4, 2.8], { text: 'AAH' }, '#35566b'); on(21, [8, 3.6], { text: 'AAAH' }, '#35566b');
      k.group({ at: [-6.6, WHALE_BACK(-14) - 1.6, -14], rot: 180 }, () => { k.deco(() => k.box(0.24, 4, 0.24, flat(C.white, [0, 0, 0], { rot: [0, 0, -9] }))); k.sign({ at: [0.5, 3.9, 0.2], rot: [0, 0, -9], size: [3.6, 1.7], text: 'NOT AN\nISLAND', fg: C.dark, bg: C.cream, border: C.red }); });
      const y = WHALE_BACK(WHALE.blow); k.cyl(4, 0.7, { mat: 'blow', at: [0, y - 0.25, WHALE.blow], r2: 3.4, sides: 20, surf: { type: 'bounce', power: 43 } }); k.torus(3.8, 0.5, { ...flat('#4f6f86', [0, y + 0.1, WHALE.blow]), solid: false });
    },
  });
  // the tail stands out of the water right beside the plank and waves: this way
  k.mover('fluke', { solid: false, motion: (t, p, q, c) => { place(t, p, q, c, 0); P.set(...TAIL).applyQuaternion(q); p.add(P); q.multiply(Q.setFromAxisAngle(SIDE, 1.2 + Math.sin(t * 1.9) * 0.2)); }, build: () => k.group({ scale: [0.86, 1, 1.12] }, () => {
    k.tube([[0, -2, 7], [0, 0, 0], [0, 0, -5], [0, 0, -8.6]], (s) => 2.8 - s * s * 2.7, flat('#5d8099', [0, 0, 0], { sides: 12 })); // ends inside the flukes, or it stands in the notch like a spike
    for (const q of LR) for (const [e, tint, wide, lift, a, b] of [[1, '#5d8099', 1, 0, 0, 1], [-1, '#4f6f86', 1, 0, 0, 1], [-1, '#f1e4dc', 0.72, 0.07, 0.07, 0.88]] as const) k.add(skin((u, w) => { const v = lerp(a, b, w); return [q * v * 12, e * (0.35 * (1 - v) + lift), -6 - Math.sin(v * 1.9) * 5 + (u - 0.5) * (7.4 * (1 - v ** 1.6) + 0.4) * (wide - (wide < 1 ? 0.1 * Math.cos(w * 26) * w : 0))]; }, 4, wide < 1 ? 14 : 8, (q > 0) !== (e > 0)), flat(tint, [0, 0, 0]));
  }) });
  // foam where the water meets her
  k.mover('foam', { solid: false, motion: (t, p, q, c) => { p.set(WHALE.at[0], W + 0.09 - 2 * (1 - smooth((risen(t, c) - 0.8) / 0.2)), WHALE.at[2]); q.copy(yawQ); }, build: () => {
    const line = (z: number): number => { let a = 0, b = Math.PI; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (sec(z, m)[1] > 0) a = m; else b = m; } return Math.abs(sec(z, a)[0]); };
    for (const q of LR) k.add(skin((u, v) => { const z = lerp(-49.4, 47, u); return [q * (line(z) - 0.6 + v * (2 + Math.sin(u * 47 + q) * 0.7 + Math.sin(u * 19) * 0.4)), 0, z]; }, 60, 1, q < 0), flat('#f7fdf4', [0, 0, 0]));
    k.cyl(4, 0.02, flat('#f7fdf4', [TAIL[0], 0, TAIL[2]], { sides: 14 })); k.cyl(5.6, 0.01, flat('#cfe6d8', [TAIL[0], 0, TAIL[2]], { sides: 14 }));
  } });
  // and she blows: a fountain that comes and goes
  k.mover('spout', { solid: false, castShadow: false, motion: (t, p, q, c) => { place(t, p, q, c); const s = since(t, c), a = ((t * 0.42) % 1 + 1) % 1, up = s < RISE + 0.8 ? smooth(s / 0.7) : a < 0.12 ? smooth(a / 0.12) : 1 - smooth((a - 0.12) / 0.5); P.set(0, WHALE_BACK(WHALE.blow) - 17 * (1 - up), WHALE.blow).applyQuaternion(q); p.add(P); q.setFromAxisAngle(UP, t * 3); }, build: () => {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); k.tube([[s * 0.4, 0, c * 0.4], [s * 1, 8, c * 1], [s * 2.6, 13, c * 2.6], [s * 5, 13.5, c * 5], [s * 6.4, 9.5, c * 6.4]], (u) => 0.75 - u * 0.4, { mat: 'spray', sides: 6 }); }
  } });
}

// ----------------------------------------------------------------------------------------------------------------- buoys

export function buoys(k: TrackKit, list: [number, number][]): void { list.forEach(([x, z], i) => S.buoy(k, [x, W - 0.2, z], { bob: true, scale: 0.42, color: i % 3 === 2 ? C.rope : C.red, rot: i * 70 })); }

