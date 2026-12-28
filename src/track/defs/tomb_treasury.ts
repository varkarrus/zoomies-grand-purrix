// TOMB OF BASTET, the way back south along x = EAST: the treasury, the well with the scales of judgement, and the golden wall up into the light.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BALCONY } from './tomb_goddess.ts';
import { bench, queue } from './tomb_art.ts';
import { type Hole, walls } from './tomb_halls.ts';
import { CARN, CREAM, INKY, paint, sunbeam, torch } from './tomb_look.ts';
import { curve, quad, shape } from '../geo.ts';
import * as P from './tomb_plan.ts';

const { F, EAST, TREASURY, WALLZ, TOP, PYR } = P;
const T0 = -108, T1 = -34, WELL: [number, number] = [222, 299], WX: [number, number] = [-122, -46], WATER = F - 9;

/** From the window at the end of the goddess's nose down over the biggest heap of coins. */
export const galleryPts = (): P.Pt[] => {
  const main = curve(P.treasuryPts(), { step: 0.5 }), level = (z: number): number => { let y = 0, d = 1e9; for (const f of main) if (Math.abs(f.pos.z - z) < d) { d = Math.abs(f.pos.z - z); y = f.pos.y; } return y - 0.1; };
  const down: V3[] = [[-39, BALCONY, 441], [-41.5, BALCONY, 428], [-44.5, BALCONY, 416], [-47.8, BALCONY - 1.6, 402], [-50.4, BALCONY - 6.6, 384], [-52.8, F + 12.6, 364], [-55, F + 8, 347], [-56.9, F + 5.7, 336]];
  const beside: [number, number][] = [[-58.3, 328.5], [-59.2, 324], [-60, 320], [-60.9, 316], [-62, 312], [-63.4, 308], [-65, 304]]; // from here on level with the main road, a hand's breadth under its carpet
  return [...down, ...beside.map(([x, z]): V3 => [x, level(z), z])].map((p) => ({ p, w: 5 }));
};

/** The gallery comes down beside the main road, meets it at its own height at z = 328 and slips under the carpet; no kerb there. */
const open = (z: number): number => P.smooth((334 - z) / 5) * P.smooth((z - 301) / 5);
/** `o.gallery`: another golden way from the balcony, high over the coins, which then lie low; `o.west`: holes in the wall to the pillared hall. */
export function treasury(k: TrackKit, o: { gallery?: P.Pt[]; west?: Hole[] } = {}): { way: Road; gallery: Road } {
  const [z0, z1] = TREASURY, h = 42;
  const way = k.road(P.treasuryPts(), { mat: 'runner', thick: 0.5, step: 1.5, only: 'collision' }); k.sweep(P.treasuryPts(), (f) => { const up = Math.max(0, F + 0.05 - f.pos.y); return [[-f.w, up], [f.w, up]]; }, { mat: 'runner', step: 1.5, only: 'visual' }); const joint = (z: number): number => (o.gallery ? 0 : open(z)); // before it climbs it sags a little: the carpet is drawn on top of the floor all the same
  for (const s of [-1, 1]) k.sweep(P.treasuryPts(), (f) => (s > 0 ? [[f.w, -0.3], [f.w, P.mix(0.35, -0.12, joint(f.pos.z))], [f.w + 0.9, P.mix(0.35, -0.12, joint(f.pos.z))], [f.w + 0.9, -1]] : [[-f.w - 0.9, -1], [-f.w - 0.9, 0.35], [-f.w, 0.35], [-f.w, -0.3]]), { mat: 'gold', smooth: false });
  const gal = o.gallery ?? galleryPts(), gallery = k.road(gal, { mat: 'sunFlat', thick: 0.6, side: 'gold', step: 1.5 });
  // coins: they lie against both roads and pile up everywhere else
  const A = way.frames, B = o.gallery ? [] : gallery.frames.filter((f) => f.pos.z < 404);
  const nearest = (F0: typeof A, x: number, z: number): [number, number] => { let d = 1e9, y = 0; for (const f of F0) { const e = Math.hypot(f.pos.x - x, f.pos.z - z); if (e < d) { d = e; y = f.pos.y; } } return [d, y]; };
  const heap = (x: number, z: number): number => {
    const [da, ya] = nearest(A, x, z), [db, yb] = nearest(B, x, z), a = Math.max(0, da - 7.6), b = Math.max(0, db - 4.8); const wa = 1 / (a * a + 0.4), wb = z < 420 ? 1 / (b * b + 0.4) : 0; const base = (ya * wa + yb * wb) / (wa + wb) - 0.55;
    const d = Math.min(a, b), bump = 7 * (0.5 + 0.5 * Math.sin(x * 0.19 + Math.sin(z * 0.11) * 2)) * (0.5 + 0.5 * Math.cos(z * 0.16 + x * 0.05)); const y = base + P.smooth(d / 15) * (bump + d * 0.42) - Math.min(0.5, d * 0.1); return o.gallery ? Math.min(y, F + 9 - 3 * P.smooth((x + 62) / 14) + 0.7 * Math.sin(x * 0.3 + z * 0.21)) : y;
  };
  k.terrain(T0, z0, T1, z1, 3.2, heap, { mat: 'coins', world: false, surf: { type: 'rough', foot: 'metal' } });
  walls(k, [T0, T1], [z0, z1], F, h, 'reliefGreen', { w: o.west, t: { w: 1.4, s: 1.6, n: 1 }, n: [{ at: -71, w: 20, h: 16 }, { at: -41.5, w: 15, y: BALCONY - F, h: 13 }], s: [{ at: EAST, w: 26, y: 0, h: 24, frame: 'gold', frameW: 1.4 }] });
  k.box(T1 - T0 + 6, 2, z1 - z0 + 6, { mat: 'reliefBlue', at: [(T0 + T1) / 2, F + h, (z0 + z1) / 2], world: true });
  for (const [x, z, o] of [[T0 + 0.2, 412, 90], [T0 + 0.2, 380, 90], [T0 + 0.2, 344, 90], [T1 - 0.2, 398, -90], [T1 - 0.2, 352, -90], [T1 - 0.2, 318, -90]] as const) torch(k, [x, F + 22, z], o, { r: 30, i: 1.4 });
  // four stone coffins; their lids lift now and then, and somebody looks out
  for (const [i, [x, z, r]] of ([[-100, 404, 75], [-101, 352, 110], [-42.4, 338, -80], [-94, 322, 60]] as const).entries()) coffin(k, [x, heap(x, z) + 1, z], r, i);
  sunbeam(k, -58, 372, BALCONY - 9.6, h - 16, 3.6);
  return { way, gallery };
}

/** Stone coffin for a cat of importance. About 9 x 16, 7 high. */
function coffin(k: TrackKit, at: V3, rot: number, i: number): void {
  k.group({ at, rot }, () => { k.box(9, 5, 16, { mat: 'relief', world: false }); k.box(9.6, 0.8, 16.6, { mat: 'gold', at: [0, 4.4, 0] }); k.box(8.7, 3, 15.7, { mat: 'block', surf: 'slick', at: [0, -3, 0] }); }); // a plinth: the heap slopes away under it, it hung in the air, and a cat came in from below
  const c = Math.cos((rot * Math.PI) / 180), s = Math.sin((rot * Math.PI) / 180);
  k.mover(`lid${i}`, { motion: (t, p, q) => { const u = ((t * 0.16 + i * 0.37) % 1 + 1) % 1, a = 0.42 * P.smooth(u / 0.08) * (1 - P.smooth((u - 0.34) / 0.05)); const hx = -4.6, wx = hx * c, wz = -hx * s; p.set(at[0] + wx, at[1] + 5.2, at[2] + wz); q.setFromAxisAngle(p.clone().set(-s, 0, -c), -a).multiply(q.clone().setFromAxisAngle(p.clone().set(0, 1, 0), (rot * Math.PI) / 180)); }, build: () => { k.box(9.4, 1.4, 16.4, { mat: 'reliefBlue', at: [4.7, 0, 0] }); k.box(4.4, 1.2, 9, { mat: 'gold', at: [4.7, 1.3, 0], round: 0.5 }); k.ball(2, { mat: 'gold', at: [4.7, 1.6, 6], scale: [1.1, 0.6, 1] }); k.box(7.4, 0.6, 14.4, { mat: '', at: [4.7, 0.4, 0], surf: 'kill', only: 'collision' }); } }); // it comes down on whoever stands on the edge, and then he is inside the lid
  k.deco(() => k.group({ at, rot }, () => { k.ball(2.4, { mat: 'black', at: [0.6, 4.4, 2] }); for (const q of [-1, 1]) { k.cone(0.9, 1.7, { mat: 'black', at: [0.8, 6, 2 + q * 1.4], sides: 4 }); k.ball(0.55, { mat: 'eye', at: [2.7, 4.9, 2 + q * 0.95], scale: [0.5, 1, 1] }); } }));
}

// ------------------------------------------------------------------------------------------------ the well

/** The scales on which hearts are weighed. Cats have used them as stepping stones for four thousand years. Pans: [x, z]; when one goes up the other goes down. */
export const PANS: [number, number][] = [[-63, 259], [-89, 259]]; export const PAN_R = 7.5, PAN_Y = F + 3;
const PIVOT_Y = F + 25, HALF = 13, TILT = 0.13, BEAT = 6.4;
const tilt = (t: number): number => TILT * Math.sin((t / BEAT) * Math.PI * 2);

/** `sunk`: how much deeper the southern doorway is cut, for the Backside, where one comes in by it. */
export function well(k: TrackKit, sunk = 0): Road {
  const [z0, z1] = WELL, h = 38; const way = k.road(P.wellPts(), { mat: 'hallway', side: 'block', thick: 0.8, dome: 0.01, step: 1.5 }); // (the hint of a dome divides it across: whole quads in a falling bend are folded, and the inker takes the folds for steps)
  k.sweep(P.wellPts(), (f) => [[f.w + 0.45, -0.75], [f.w + 0.2, -11], [-f.w - 0.2, -11], [-f.w - 0.45, -0.75]], { mat: 'block', step: 1.5, smooth: false, caps: true }); // its foundation, down into the water
  k.box(1, 1.4, 1.5, { mat: 'gold', at: [EAST + 6.85, F + 2.7, 297.2] });
  catyatids(k, way);
  // both ends of the C are open on the inside, and one long wall leads along the left from the door to the gold: whoever cuts a corner runs over marble along a wall that turns with him
  const part = (a: number, b: number) => way.frames.filter((f) => f.s >= a && f.s <= b), BANK = 3.5, IN = 46.4, OUT = 84, edge = (f: (typeof way.frames)[number], x: number): V3 => [f.pos.x + f.right.x * x, f.pos.y, f.pos.z + f.right.z * x];
  const first = (t: number, y: number): V3 => { const a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; return [-83.2 * a - 97.7 * b - 110 * c, y, 299.4 * a + 291.2 * b + 276.6 * c]; };
  const last = k.curve([edge(way.at(OUT), -8.4), [-92, F, 231.6], [-87, F, 229.6], [-83.4, F, 226.2], [-81.4, F, 221.7]].map((p) => ({ p: [p[0], F, p[2]] as V3 })), { step: 0.25 });
  type Row = { e: V3; a: V3 }; // a place on the edge of the road and the foot of the wall across from it
  const enter = part(0, IN).map((f): Row => ({ e: edge(f, -f.w), a: first(f.s < 29.8 ? (f.s / 29.8) * 0.28 : 0.28 + ((f.s - 29.8) / (IN - 29.8)) * 0.72, f.pos.y) })), leave = part(OUT, 120).map((f): Row => { const q = last.at(((f.s - OUT) / (way.length - OUT)) * last.length).pos; return { e: edge(f, -f.w), a: [q.x, f.pos.y, q.z] }; });
  const apron = shape(), at = (r: Row, u: number): V3 => [P.mix(r.e[0], r.a[0], u), r.e[1], P.mix(r.e[2], r.a[2], u)];
  for (const rows of [enter, leave]) for (let i = 1; i < rows.length; i++) for (let j = 0; j < 4; j++) quad(apron, at(rows[i - 1], j / 4), at(rows[i], j / 4), at(rows[i], (j + 1) / 4), at(rows[i - 1], (j + 1) / 4));
  k.add(apron, { mat: 'hallway', world: true });
  // inlays show where the road itself goes; a real kerb only where there is water behind it
  for (const [a, b] of [[0, 49], [OUT, 120]] as const) k.sweep(part(a, b).map((f) => ({ p: [f.pos.x, f.pos.y, f.pos.z] as V3 })), (f) => { const x = -6.45 - 0.62 * (a ? P.smooth(f.s / 8) : 1 - P.smooth((f.s - 36) / 12)); return [[x, -0.1], [x, 0.06], [-6.4, 0.06], [-6.4, -0.1]]; }, { mat: 'gold', step: 1.5, smooth: false, solid: false });
  for (const [a, b, h] of [[0, 15, 0.4], [101, 120, 0.06]] as const) k.sweep(part(a, b).map((f) => ({ p: [f.pos.x, f.pos.y, f.pos.z] as V3 })), [[6.4, -0.1], [6.4, h], [7.07, h], [7.07, -0.8]], { mat: 'gold', step: 1.5, smooth: false, surf: 'road', solid: h > 0.1 });
  // the outside of the long bend is banked like a bobsled run: whoever comes in too fast rides up the marble instead of into a wall. Nowhere steeper than 50 degrees, or a cat's chest
  // takes it for a wall. An unseen guard gives back those who come up flying; it stands a step behind the rim, because running into a wall stops a cat and flying into one only turns it
  const steep = [...enter.map((r) => ({ p: r.a })), ...part(IN + 1, OUT - 1.4).map((f) => ({ p: edge(f, -8.4) }))], end = k.curve(steep, { step: 1.5 }).length, rim = [...steep, ...leave.map((r) => ({ p: r.a }))], L = k.curve(rim, { step: 1.5 }).length;
  const rise = (s: number): number => P.smooth((s - 5) / 15) * P.smooth((end - s) / 20), top = (s: number): number => 2.6 + (BANK - 2.5) * rise(s) - 1.5 * P.smooth((s - end + 4) / 14);
  k.sweep([...steep, ...leave.slice(0, 3).map((r) => ({ p: r.a }))], (f) => [0, 0.8, 1.7, 2.6, 3.6, 5].map((x): [number, number] => [x, BANK * ((5 - x) / 5) ** 1.6 * rise(f.s) + 0.03]), { mat: 'hallway', step: 1.5, tint: '#e2b9a0' }); // a shade darker: the road is where it is light
  k.sweep(rim, (f) => { const h = top(f.s); return [[-1.6, -12], [-1.6, h], [0, h], [0, -0.6]]; }, { mat: 'block', step: 1.5, smooth: false, caps: true, surf: 'slick' });
  k.sweep(rim, (f) => { const x = -1.5 * P.smooth((L - f.s) / 9); return [[x - 1, 0], [x - 1, 16], [x, 16], [x, 0]]; }, { mat: 'block', only: 'collision', surf: 'slick', step: 1.5, smooth: false, caps: true });
  k.tube(k.curve(rim, { step: 2 }).frames.map((f): V3 => [f.pos.x - f.right.x * 0.85, f.pos.y + top(f.s), f.pos.z - f.right.z * 0.85]), 0.72, { mat: 'gold', sides: 8, step: 3, solid: false });
  // a landing as broad as the way out, right in front of the pan: for those who leap off the scales and for those who take the last bend wide.
  // Water steps lead up to it from under the pan: too short a leap, or one right over the pan, costs a moment and not a swim
  // Its outer edge is a low bank of the same kind; it ends a little inside the golden shaft's wall, because a cat that slides along it must not catch the corner
  const lee: { p: V3 }[] = [{ p: [-56.6, F, 238.2] }, { p: [-57.6, F, 230] }, { p: [-60.2, F, 221.7] }], up = (s: number): number => 2.5 * P.smooth(s / 5), leeTop = (s: number): number => 0.3 + 2.3 * P.smooth(s / 5);
  k.sweep(lee, (f) => [...[-5.2, -4, -2.8, -1.4, 0.1].map((x): [number, number] => [x, 0.02 + up(f.s) * ((x + 5.2) / 5.3) ** 1.6]), [0.1, -0.2]], { mat: 'hallway', step: 1.5, caps: true, tint: '#e2b9a0' }); k.sweep(lee, (f) => [[0, -0.6], [0, leeTop(f.s)], [1.4, leeTop(f.s)], [1.4, -5]], { mat: 'block', step: 1.5, smooth: false, caps: true, surf: 'slick' });
  k.sweep(lee, () => [[1.5, 0], [1.5, 14], [2.5, 14], [2.5, 0]], { mat: 'block', only: 'collision', surf: 'slick', step: 2, smooth: false, caps: true }); k.tube(k.curve(lee, { step: 2 }).frames.map((f): V3 => [f.pos.x + f.right.x * 0.75, f.pos.y + leeTop(f.s), f.pos.z + f.right.z * 0.75]), 0.72, { mat: 'gold', sides: 8, step: 3, solid: false });
  k.extrude([[-72, -238.2], [-55.4, -238.2], [-56.8, -219.8], [-64, -219.8]], 10, { mat: 'block', top: 'hallway', at: [0, F - 5.06, 0], rot: [-90, 0, 0] });
  k.stairs({ mat: 'block', w: 15.8, rise: 9.4, run: 19, steps: 12, at: [-63.4, F - 9.45, 257.1], rot: 180 }); k.box(15.8, 3, 23, { mat: 'block', top: 'floor', at: [-63.4, F - 11.5, 268.2] });
  k.box(WX[1] - WX[0] + 6, 1, z1 - z0 + 6, { mat: 'pool', at: [(WX[0] + WX[1]) / 2, WATER - 1, (z0 + z1) / 2] });
  walls(k, WX, [z0, z1], WATER - 1, h + F - WATER + 1, 'deep', { t: { n: 1.4 }, n: [{ at: EAST, w: 26, y: F - WATER + 1, h: 24 }], s: [{ at: EAST, w: 25, y: F - WATER + 1 - sunk, h: 19 + sunk }] });
  k.box(WX[1] - WX[0] + 8, 2, z1 - z0 + 5, { mat: 'heaven', at: [(WX[0] + WX[1]) / 2, F + h, (z0 + z1 - 1) / 2], world: true });
  k.box(26, 10, 9, { mat: 'block', top: 'hallway', at: [EAST, F - 6.55, 301], world: true }); // sill between treasury and well
  scales(k); devourer(k);
  bench(k, WX[0] + 2.4, 237, 281, F + 9);
  queue(k, WX[0] + 2.4, 283.4, 298.4, F + 9);
  // light comes up from the water
  for (const [x, z] of [[-76, 262], [-104, 230], [-114, 292]] as const) k.light([x, WATER + 5, z], '#54dff0', { radius: 34, intensity: 1.5 });
  for (const [x, z, o] of [[WX[1] - 0.2, 262, -90], [-84, z0 + 0.2, 0]] as const) torch(k, [x, F + 15, z], o, { r: 24, i: 1.3 });
  return way;
}

/** The side of the road that faces the scales: a row of stone cats carries the handrail and watches the weighing. Nobody can cut the bend short through the water, and the view stays open. */
function catyatids(k: TrackKit, way: Road): void {
  for (const back of [0, 1]) k.prop(`catyatid${back}`, () => {
    const S = { mat: 'block' }, face = back ? -1 : 1; // one in six has heard you coming
    k.lathe([[0.6, 0], [0.72, 0.3], [0.56, 0.95], [0.36, 1.35], [0.3, 1.6]], { ...S, sides: 12 }); for (const s of [-1, 1]) { k.ball(0.44, { ...S, at: [s * 0.4, 0.36, 0.02], scale: [0.8, 0.95, 1.2], seg: 10 }); k.ball(0.19, { ...S, at: [s * 0.2, 0.55, 0.5], scale: [1, 3.4, 1], seg: 8 }); k.ball(0.2, { ...S, at: [s * 0.21, 0.12, 0.62], scale: [1, 0.7, 1.4], seg: 8 }); k.cone(0.33, 0.56, { ...S, at: [s * 0.29, 1.93, 0.1], rot: [0, 45, 0], scale: [1, 1, 0.7], sides: 4 }); }
    k.ball(0.5, { ...S, at: [0, 1.7, 0.12], scale: [1.08, 0.88, 0.95], seg: 14 }); k.ball(0.22, { ...S, at: [0, 1.58, 0.12 + face * 0.42], scale: [1.2, 0.8, 0.9], seg: 8 }); k.torus(0.37, 0.085, { mat: 'gold', at: [0, 1.36, 0], seg: 14, sides: 5 });
    for (const s of [-1, 1]) k.ball(0.1, { mat: 'eye', at: [s * 0.2, 1.76, 0.12 + face * 0.44], seg: 6 }); k.ball(0.07, { ...paint(CARN, [0, 1.63, 0.12 + face * 0.63]), seg: 5 });
    k.tube([[0, 0.2, -0.6], [0.4, 0.2, -0.92], [0.46, 0.62, -1.02], [0.18, 0.95, -0.98], [0.34, 1.34, -0.92]], (t) => 0.16 - t * 0.04, { ...S, sides: 7, step: 0.17 });
  });
  const pts = (a: number, b: number) => way.frames.filter((f) => f.s >= a && f.s <= b), at = (f: { pos: { x: number; y: number; z: number }; right: { x: number; z: number } }, x: number, y: number): V3 => [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x], plain = (a: number, b: number) => pts(a, b).map((f) => ({ p: [f.pos.x, f.pos.y, f.pos.z] as V3, w: f.w }));
  k.sweep(plain(14, 102), () => [[6.45, -0.6], [6.45, 0.5], [8.3, 0.5], [8.3, -0.6], [6.7, -3]], { mat: 'block', step: 1.5, smooth: false, caps: true, solid: false });
  k.sweep(plain(11, 102), (f) => { const h = 0.3 + 2.5 * P.smooth(f.s / 6); return [[6.45, -0.6], [6.45, h], [8.3, h], [8.3, -3]]; }, { mat: 'block', only: 'collision', surf: 'slick', step: 1.5, smooth: false, caps: true });
  k.deco(() => { k.tube(pts(15, 101.5).map((f) => at(f, 7.12, 2.5)), 0.27, { mat: 'gold', sides: 8, step: 2.4 }); });
  let i = 0; for (let s = 18; s < 100; s += 3.05) { const f = way.at(s); k.place(`catyatid${i++ % 6 === 4 ? 1 : 0}`, { at: at(f, 7.4, 0.5), rot: (Math.atan2(f.right.x, f.right.z) * 180) / Math.PI, solid: false }); }
  for (const s of [15, 101.5]) { const f = way.at(s), p = at(f, 7.2, 0.4); k.deco(() => { k.cyl(0.5, 2.5, { mat: 'column', at: p, sides: 12 }); k.ball(0.72, { mat: 'gold', at: [p[0], p[1] + 2.9, p[2]], seg: 14 }); }); }
}

function scales(k: TrackKit): void {
  const x0 = (PANS[0][0] + PANS[1][0]) / 2, z = PANS[0][1];
  // the post grows out of the water; the goddess of truth sits on top, and she is a cat as well
  k.cyl(4.6, 3, { mat: 'block', at: [x0, WATER - 0.5, z], sides: 8, flat: true }); k.cyl(2, PIVOT_Y - WATER - 1, { mat: 'column', at: [x0, WATER + 1, z], r2: 1.5, sides: 14 }); k.deco(() => { for (const y of [WATER + 3, F + 6, F + 15, PIVOT_Y - 3.4]) k.cyl(2.2, 0.9, { mat: 'gold', at: [x0, y, z], sides: 14 }); k.ball(2.1, { mat: 'gold', at: [x0, PIVOT_Y + 1.6, z], seg: 14 }); });
  k.mover('beam', { solid: false, motion: (t, p, q) => { p.set(x0, PIVOT_Y, z); q.set(0, 0, Math.sin(tilt(t) / 2), Math.cos(tilt(t) / 2)); }, build: () => { k.tube([[-HALF - 1.6, -0.4, 0], [-HALF, 0, 0], [-6, 1.2, 0], [0, 0.8, 0], [6, 1.2, 0], [HALF, 0, 0], [HALF + 1.6, -0.4, 0]], 0.75, { mat: 'gold', sides: 8 }); for (const s of [-1, 1]) k.ball(1.2, { mat: 'gold', at: [s * HALF, 0, 0], seg: 12 }); } });
  for (const [i, s] of [1, -1].entries()) {
    k.mover(`pan${i}`, { motion: (t, p, q) => { const a = tilt(t); p.set(x0 + s * HALF * Math.cos(a), PAN_Y + s * HALF * Math.sin(a), z); q.identity(); }, build: () => {
      k.lathe([[0, -2.4], [3.4, -2], [6, -1.1], [PAN_R, 0]], { mat: 'gold', sides: 28 }); k.cyl(PAN_R, 0.3, { mat: 'gold', top: 'hallway', at: [0, -0.28, 0], sides: 28 });
      k.deco(() => { const top = PIVOT_Y - PAN_Y; for (const a of [45, 135, 225, 315]) { const c = Math.cos((a * Math.PI) / 180) * (PAN_R - 0.3), d = Math.sin((a * Math.PI) / 180) * (PAN_R - 0.3); k.tube([[c, 0, d], [0, top, 0]], 0.16, { mat: 'bronze', sides: 5, straight: true, step: 30 }); } });
    } });
  }
}

/** She who eats the hearts that are too heavy. She sits where the leap past the scales would come down, has put her napkin on and has waited for four thousand years. */
function devourer(k: TrackKit): void {
  k.group({ at: [-76.7, F, 248.4] }, () => { const S = 'statue';
    k.box(10.4, 7.6, 6.4, { mat: 'relief', at: [0, WATER - F - 0.6, 0] }); k.ball(1, { mat: S, at: [0, 2.6, -0.4], scale: [5.2, 5.4, 3.3], seg: 20 }); k.ball(1, { mat: S, at: [0, 8.4, 0.5], scale: [4, 3.4, 3.2], seg: 18 });
    for (const s of [-1, 1]) { k.cone(1.5, 2.9, { mat: S, at: [s * 2.3, 10.6, 0.2], rot: [0, 45, -s * 12], sides: 4 }); k.ball(1, { mat: S, at: [s * 2, -0.6, 2.7], scale: [1.25, 0.9, 1.6], seg: 12 }); }
    k.deco(() => {
      for (const s of [-1, 1]) { k.ball(1, { mat: 'eye', at: [s * 1.6, 9.1, 3.1], scale: [0.95, 0.7, 0.5], seg: 12 }); k.ball(1, { ...paint(INKY, [s * 1.6, 9.2, 3.5]), scale: [0.22, 0.6, 0.2], seg: 8 }); k.ball(0.9, { mat: S, at: [s * 0.75, 7.4, 3.6], seg: 10 }); }
      k.ball(0.42, { ...paint(CARN, [0, 8.05, 4.3]), seg: 8 }); k.torus(3.5, 0.5, { mat: 'gold', at: [0, 6.5, 0.1], seg: 20, sides: 6, scale: [1.06, 1, 0.84] });
      k.extrude([[-2.5, 6.1], [2.5, 6.1], [0, 0.4]], 0.25, { ...paint(CREAM, [0, 0, 3.15], { rot: [4, 0, 0] }) });
    });
  });
}

// ------------------------------------------------------------------------------------------------ the escape shaft

export function shaft(k: TrackKit): Road {
  const w = 12, r = 16, q = 15, [z1] = WELL; const up = P.shaftPts();
  const road = k.road(up.map((p) => ({ ...p, p: [p.p[0], p.p[1] + p.up![1] * 0.1, p.p[2] + p.up![2] * 0.1] as V3 })), { mat: 'sun', surf: { type: 'sticky', foot: 'metal' }, side: 'goldEdge', thick: 0.5, step: 1 });
  for (const s of [-1, 1]) k.sweep(up.map((p) => ({ ...p, p: [p.p[0], p.p[1] + p.up![1] * 0.18, p.p[2] + p.up![2] * 0.18] as V3 })), (f) => (s > 0 ? [[f.w - 0.8, 0], [f.w, 0]] : [[-f.w, 0], [-f.w + 0.8, 0]]), { mat: 'goldEdge', step: 1, solid: false });
  // the block behind the golden wall, rounded at the foot and at the top
  const o: [number, number][] = [[z1 + 2, F - 0.3]]; for (let i = 0; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); o.push([WALLZ + r - r * Math.sin(a) - 0.25, F + r - r * Math.cos(a) - 0.25]); } for (let i = 0; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); o.push([WALLZ - q + q * Math.cos(a) - 0.25, TOP - q + q * Math.sin(a) - 0.25]); } o.push([172, TOP - 0.25], [172, F - 8], [z1 + 2, F - 8]);
  k.extrude(o.map(([z, y]) => [-z, y]), w * 2 + 2, { mat: 'shaftWall', at: [EAST, 0, 0], rot: 90, surf: 'slick', uvRot: 180 });
  // the walls follow the steps of the pyramid up to the open sky; polished, or cats that miss the gold would hang on beside it
  for (const s of [-1, 1]) { k.box(3, 33 - F, z1 - WALLZ + 5.7, { mat: 'shaftWall', at: [EAST + s * (w + 1.5), F - 1, (z1 + WALLZ) / 2 - 3.15], world: true, id: 0.5, surf: 'slick' }); for (let i = 4; i < 9; i++) { const z = PYR.z - PYR.b + PYR.step * i + 0.3 /* behind the face of the course */; for (const [mat, q] of [['relief', 0.75], ['pyramid', 2.25]] as const) k.box(1.5, PYR.rise, z1 + 3 - z, { mat, at: [EAST + s * (w + q), PYR.rise * i, (z + z1 + 3) / 2], world: true, id: 0.5 }); } }
  for (const s of [-1, 1]) k.deco(() => k.box(1.5, 5, 9.3, { mat: 'relief', at: [EAST + s * (w + 0.75), TOP - 5, 183.33], world: true, id: 0.5 })); // where the road rolls over the edge one looks under the courses
  k.box(w * 2 + 6, 33 - (F + 37), 2.6, { mat: 'shaftWall', at: [EAST, F + 37, z1 - 1.5], world: true, id: 0.5 }); k.box(w * 2 + 6, 39, 2.6, { mat: 'pyramid', at: [EAST, 33, z1 - 1.5], world: true, id: 0.5 }); // above the opening it is seen from the avenue
  for (const s of [-1, 1]) for (const y of [-16, 10]) torch(k, [EAST + s * (w - 0.2), y, 206], -s * 90, { r: 26, i: 1.5 });
  return road;
}
