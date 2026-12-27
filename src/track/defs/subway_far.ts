// MIND THE CAT, part 4: Kneading Junction with the gap, The Tube, the works corridor, the fan. The street is in subway_street.ts.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { AX2, BED, beat, DECK, PORTAL1, STREET, TB, uz } from './subway_line.ts';
import { block, blockBut, BLUE, CREAM, NAVY, P, rails, RED, TOP, YELLOW } from './subway_places.ts';

const GREEN: Hex = '#3f9e5f';
/** The way back (corridor, shaft) runs toward +z at this x. */
export const RX = 65;

// ------------------------------------------------------------------------------------------------- 4 Kneading Junction

export const KJ = { z0: -322, z1: -470, x0: -38, rx: -18, ramp0: -375, ramp1: -423, zb: -445, gap: [17.5, 29.5] as const };
/** Centre line of the bridge: right turn, straight across both tracks, right turn. The gap in the straight is as wide as the express below it. */
export const bridge = (): { a: V3[]; b: V3[] } => {
  const { rx, zb, gap } = KJ, arc = (cx: number, r: number, from: number): V3[] => [0, 1, 2, 3, 4].map((i): V3 => { const t = ((from + i * 22.5) * Math.PI) / 180; return [cx - Math.cos(t) * r, DECK, zb + r - Math.sin(t) * r]; });
  return { a: [[rx, DECK, zb + 22], ...arc(rx + 20, 20, 0), [10, DECK, zb], [gap[0], DECK, zb]], b: [[gap[1], DECK, zb], [37, DECK, zb], ...arc(RX - 22, 22, 90), [RX, DECK, -411], [RX, DECK, -400]] };
};
/** A piece of the bridge: glass on the outside, a kerb on the inside. */
export function deck(k: TrackKit, pts: V3[], glass = true): void {
  const F = pts.map((p) => ({ p, w: 9.4 })); k.road(F, { mat: 'floor', side: 'plasterSolid', thick: 1.3, step: 2.5 });
  if (glass) k.sweep(F, [[-9.5, 0], [-9.5, 3.4], [-9.1, 3.4], [-9.1, 0]], { mat: 'glass', surf: 'slick', step: 3 }); if (glass) k.deco(() => k.sweep(F, [[-9.7, 3.3], [-9.7, 3.7], [-8.9, 3.7], [-8.9, 3.3]], { mat: 'steel', tint: '#dfe5ee', step: 3 })); k.sweep(F, [[9.1, 0], [9.1, 1], [9.7, 1], [9.7, 0]], { mat: 'paint', tint: YELLOW, step: 3 });
}
/** `own`: somebody else builds the bridge and the wall behind it. */
export function junction(k: TrackKit, own = false): void {
  const { z0, z1, x0 } = KJ, W: Prim = { mat: 'metro' }, S: Prim = { ...W, surf: 'slick' }, T = 44, E = RX + 26;
  block(k, x0, -0.7, BED, 0, z1, z0, { mat: 'floor' }); block(k, -0.72, -0.06, -0.4, -0.02, z1, z0, P(NAVY)); k.deco(() => { for (const [a, b] of [[z1, -434], [KJ.ramp0, z0]]) block(k, -1.3, -0.7, 0, 0.05, a, b, P('#ffffff')); block(k, -2.7, -1.5, 0, 0.06, KJ.ramp0, z0, { mat: 'tactile' }); });
  block(k, -0.7, E, BED - 1, BED, z1 - 70, z0, { mat: 'ballast' }); block(k, RX - 8, E, BED - 1, BED, -400, -376, { mat: 'ballast', only: 'collision' }); k.deco(() => rails(k, uz(z0), PORTAL1 + 60));
  // walls: left, far end with the portals, right; entrance wall over the tunnel mouths
  block(k, x0 - 1.5, x0, BED, T, z1, z0, W); if (!own) { block(k, x0, -1, BED, T, z1 - 1.5, z1, S); block(k, -1, 29.7, 13, T, z1 - 1.5, z1, S); block(k, 29.7, E, BED, T, z1 - 1.5, z1, S); } block(k, E, E + 1.5, BED, T, z1, -376, S);
  block(k, 29.7, 31.2, BED, T, -400, z0, S); for (const [a, b, c, d] of [[x0, -31.4, 0, T], [-24.6, -21.5, 0, T], [-31.4, -24.6, 0, 1.2], [-31.4, -24.6, 8, T]]) blockBut(k, a, b, c, d, z0, z0 + 1.5, W, b === -21.5 ? { x1: 0.06 } : {}); /* round the pharaohs' door */ blockBut(k, -21.5, 31.2, TOP, T, z0, z0 + 1.5, { ...W, surf: 'slick' }, { y0: -0.06 });
  block(k, 29.7, RX - 8, BED, T, -401.5, -400, S); block(k, RX - 8, RX + 8.5, 29, T, -401.5, -400, S); block(k, RX - 8, RX + 8.5, BED, DECK - 1.3, -401.5, -400, S); block(k, RX + 8.5, E, DECK + 12, T, -401.5, -400, S); block(k, x0 - 1.5, E + 1.5, T, T + 1.5, z1, z0, { mat: 'plaster', tint: '#f2ecdf' });
  k.deco(() => { block(k, x0, x0 + 0.2, 0, 0.8, z1, z0, P(NAVY)); });
  // hidden ends of the line
  k.deco(() => { block(k, -2, -1, BED, 13, z1 - 70, z1 - 30, { mat: 'tunnel' }); block(k, -2, -1, BED, 13, z1 - 14, z1 - 1.5, { mat: 'tunnel' }); block(k, -2, -1, 9.5, 13, z1 - 30, z1 - 14, { mat: 'tunnel' }); block(k, 29.7, 30.7, BED, 13, z1 - 70, z1 - 1.5, { mat: 'tunnel' }); block(k, -2, 30.7, 13, 14, z1 - 70, z1 - 1.5, { mat: 'tunnel' }); });
  // ramp up beside the track, and the landing it leads to
  k.wedge(28.3, DECK, KJ.ramp0 - KJ.ramp1, { mat: 'floor', at: [-14.85, 0, (KJ.ramp0 + KJ.ramp1) / 2], rot: 180 }); blockBut(k, -29, -0.7, 0, DECK, -434, KJ.ramp1, { mat: 'floor' }, { y1: -0.05 }); k.box(0.6, 1, 50, { mat: 'hazard', at: [-1.1, DECK / 2, (KJ.ramp0 + KJ.ramp1) / 2], rot: [16.26, 0, 0], solid: false });
  if (!own) {
    const B = bridge(), zb = KJ.zb; deck(k, B.a); deck(k, B.b);
    for (const [x, s] of [[KJ.gap[0] - 0.9, -1], [KJ.gap[1] + 0.9, 1]]) k.box(1.8, 0.12, 18.6, { mat: 'hazard', at: [x, DECK, zb], solid: false }), k.box(0.5, 2.2, 18.6, { mat: 'hazard', at: [x - s * 0.75, DECK - 2.2, zb], solid: false });
    k.sign({ at: [KJ.gap[0] - 4.4, DECK + 0.14, zb], rot: [-90, -90, 0], size: [15, 3.8], text: 'MIND THE GAP', font: 'display', fg: '#fff8e6', bg: NAVY });
  }
  k.deco(() => { for (const [x, z] of [[-14, -443], [14.5, -453.5], [33, -453.5], [55, -444], [RX - 9, -428], [RX + 9, -416]]) k.cyl(1.2, DECK - BED - 1, { mat: 'metro', at: [x, BED, z], sides: 14 }); });
  k.deco(() => { for (let i = 0; i < 7; i++) { const z = z0 - 14 - i * 21.5, x1 = z > -401 ? 29.7 : E; k.box(x1 - x0, 1.6, 1.6, { ...P(i % 2 ? GREEN : NAVY), at: [(x0 + x1) / 2, T - 1.6, z] }); for (const x of i % 2 ? [-27, -4] : i < 5 ? [-16, 9] : [-31, 34]) { k.cyl(0.14, 7, { ...P(NAVY), at: [x, T - 7.5, z], sides: 5 }); k.cone(2.6, 1.8, { ...P(GREEN), at: [x, T - 8.6, z], sides: 14 }); k.ball(1.1, { mat: 'glow', tint: '#ffedb8', at: [x, T - 8.7, z], seg: 12 }); } } });
  catClock(k, [14.5, 29, z1 + 0.6]);
}

/** The station clock: a cat with rolling eyes and a pendulum tail. */
function catClock(k: TrackKit, at: V3): void {
  k.deco(() => k.group({ at }, () => {
    k.ball(8, { ...P('#2b2744'), scale: [1, 1, 0.18], seg: 30 }); for (const x of [-1, 1]) { k.extrude([[-2.6, 0], [2.6, 0], [x * 1.6, 5.2]], 1, { ...P('#2b2744'), at: [x * 4.6, 5.4, 0], rot: [0, 0, -x * 16] }); k.cyl(2.2, 0.4, { mat: 'glow', tint: '#fffbe0', at: [x * 3, 3, 1.1], rot: [90, 0, 0], sides: 24 }); }
    k.cyl(3.6, 0.4, { mat: 'glow', tint: '#fff6d8', at: [0, -3.4, 0.9], rot: [90, 0, 0], sides: 32 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(0.3, 0.7, 0.2, { ...P(NAVY), at: [Math.sin(a) * 3, -3.7 + Math.cos(a) * 3, 1.35] }); } k.box(0.3, 2.4, 0.2, { ...P(RED), at: [0, -3.4, 1.5], rot: [0, 0, 40] }); k.box(0.36, 1.7, 0.2, { ...P(NAVY), at: [0, -3.4, 1.5], rot: [0, 0, -75] });
  }));
  k.mover('clock-eyes', { solid: false, motion: (t, p, q) => { p.set(at[0] + beat(t, 2) * 0.95, at[1] + 3, at[2] + 1.6); q.identity(); }, build: () => { for (const x of [-3, 3]) k.cyl(0.85, 0.3, { ...P('#2b2140'), at: [x, 0, 0], rot: [90, 0, 0], sides: 16 }); } });
  k.mover('clock-tail', { solid: false, motion: (t, p, q) => { p.set(at[0], at[1] - 7.4, at[2] + 0.8); const a = beat(t, 2) * 0.2; q.set(0, 0, Math.sin(a), Math.cos(a)); }, build: () => { k.tube([[0, 0, 0], [0, -4.5, 0], [0.8, -8, 0], [2.6, -9.4, 0], [3.8, -8, 0]], (s) => 0.95 - s * 0.35, { ...P('#2b2744'), sides: 9 }); } });
}

// ---------------------------------------------------------------------------------------------------------- The Tube

const BX = AX2 + TB;
/** Pneumatic post for cats: from the roof of line B, high over the gap, down into the corridor. */
export const TUBE = { center: [BX, 11.4, -398] as V3, size: [11, 6.4, 7] as V3, power: 3.6, path: [[BX, 11.6, -404], [BX, 16.5, -414], [BX + 1.3, 23.5, -425], [29.6, 29.5, -436], [37, 33, -444], [46.5, 34.4, -447.5], [56, 34, -445.5], [63.5, 32, -438], [66.8, 29.4, -428.5], [66.4, 27, -419], [65.6, 25.2, -411]] as V3[] };
export function theTube(k: TrackKit): void {
  const pts = [[BX, 11.4, -397] as V3, ...TUBE.path]; k.deco(() => {
    k.tube(pts, 2.7, { mat: 'tubeGlass', sides: 16, step: 2.2 }); const F = G.curve(pts.map((p) => ({ p })), { step: 6 }); F.forEach((f, i) => { const yaw = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, pitch = (-Math.asin(f.tan.y) * 180) / Math.PI; k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: [pitch, yaw, 0] }, () => k.torus(2.85, i % 3 ? 0.22 : 0.42, { mat: 'gloss', tint: i % 3 ? '#e9b04a' : RED, rot: [90, 0, 0], seg: 24, sides: 6 })); });
    // the mouth, wide open over line B
    k.group({ at: [BX, 11.4, -394.5] }, () => { k.lathe([[2.7, 0], [3.1, 1.2], [4.4, 3], [5.2, 3.6]], { mat: 'gloss', tint: '#e9b04a', rot: [90, 0, 0], sides: 28 }); k.lathe([[5.2, 3.6], [4.3, 3], [3, 1.2], [2.6, 0]], { mat: 'gloss', tint: '#f3c868', rot: [90, 0, 0], sides: 28 }); });
    for (const [x, y, z] of [[BX + 1.3, 26, -425], [46.5, 37, -447.5], [66.5, 30.5, -423]]) k.cyl(0.3, 44 - y, { mat: 'steel', tint: '#aab4cc', at: [x, y, z], sides: 6 });
  });
  k.zone('cannon', TUBE.center, TUBE.size, { path: TUBE.path, power: TUBE.power });
}

// ---------------------------------------------------------------------------------------- 5 maintenance corridor and shaft

export const COR = { x0: RX - 18, x1: RX + 24, z0: -400, z1: -300, top: 31, shaft: -266 };
/** The rats come up here: a wall of sisal from the track bed. */
export const CLIMB = { x: RX + 15, z: -378 };
export function corridor(k: TrackKit, zE = COR.shaft, curb = true): void {
  const { x0, x1, z0, z1, top } = COR, W: Prim = { mat: 'works' }; const nx = RX + 8.5;
  block(k, x0 - 2, nx, DECK - 1.5, DECK, z0, zE, { mat: 'grate', bottom: 'plasterSolid' }); block(k, nx, x1 + 1, DECK - 1.5, DECK, CLIMB.z, zE, { mat: 'grate' }); // the notch is where the rats' climb comes up
  block(k, x0 - 2, x0, DECK, top + 1.5, z0, z1, W); block(k, x1, x1 + 2, DECK - 1.5, top + 1.5, z0, z1, { ...W, surf: 'slick' }); // walls end above the ceiling, or cats climb into it
  block(k, x0 - 2, x1 + 2, top, top + 1.5, z0, z1, { mat: 'works', tint: '#a9a4c8' });
  blockBut(k, x0 - 2, RX - 10, DECK, STREET, z1, zE, W, { y1: -2 }); blockBut(k, RX + 10, x1 + 2, DECK, STREET, z1, zE, W, { y1: -2 }); blockBut(k, x0 - 2, x1 + 2, DECK, STREET, zE, zE + 1.5, W, { y1: -2 }); blockBut(k, RX - 10, RX + 10, top, STREET, z1 - 1.5, z1, W, { y0: 1.5, y1: -2 }); // the shaft, up to the underside of the pavement
  for (const [a, b] of [[[x1, z1 - 22], [RX + 10, z1 - 0.4]], [[x0, z1 - 16], [RX - 10, z1 - 0.4]]] as [[number, number], [number, number]][]) k.wall(a, b, { ...W, y: DECK - 0.1, h: top - DECK + 1.5, t: 0.8, surf: 'slick' }); // slanted, so that nobody ends in a corner beside the fan
  block(k, x1, x1 + 2, BED, DECK - 1.5, z0, CLIMB.z + 1.4, { mat: 'metro', surf: 'slick' }); // closes the way up inside the wall
  blockBut(k, nx, x1, BED, DECK, CLIMB.z - 0.05, CLIMB.z + 1.4, { mat: 'sisal' }, { y1: -0.05 }); if (curb) block(k, nx - 0.8, nx, DECK, DECK + 0.7, z0, CLIMB.z, { mat: 'hazard' }); block(k, nx - 1.5, nx, BED, DECK - 1.5, z0, CLIMB.z + 2, { mat: 'metro' }); block(k, nx - 1.5, x1 + 2, BED, DECK - 1.5, CLIMB.z + 1, CLIMB.z + 2.5, W);
}
/** Main line through the corridor: a slalom round the boiler and the pump. */
export const slalom = (): V3[] => [[0, -398], [2.6, -389], [6.6, -378], [7.4, -368], [5, -356], [-0.8, -343], [-7.5, -331], [-9.5, -321], [-7, -311], [-2, -303]].map(([x, z]): V3 => [RX + x, DECK, z]);
export function machines(k: TrackKit, main = true): void {
  const tank = (x: number, z: number, r: number, h: number, c: Hex) => { k.cyl(r + 0.6, 0.8, { ...P(NAVY), at: [x, DECK, z], sides: 28 }); k.cyl(r, h, { mat: 'gloss', tint: c, at: [x, DECK, z], sides: 28, surf: 'slick' }); k.deco(() => { k.ball(r, { mat: 'gloss', tint: c, at: [x, DECK + h, z], part: 0.5, squash: 0.45, seg: 28 }); for (const y of [2, h - 1]) k.torus(r + 0.1, 0.35, { ...P(YELLOW), at: [x, DECK + y, z], seg: 30, sides: 5 }); }); };
  tank(RX - 6.8, -367, 6, 9.5, RED); tank(RX + 4.5, -322, 6, 7.5, '#2c9a98');
  k.deco(() => { // the boiler purrs. Its gauges say so
    const face = (x: number, z: number, r: number, y: number, c: Hex) => { for (const s of [-1, 1]) { k.group({ at: [x + s * 2.2, DECK + y, z - r * 0.93], rot: 180 - s * 21 }, () => { k.cyl(1.45, 0.5, { ...P(NAVY), rot: [90, 0, 0], sides: 20 }); k.cyl(1.2, 0.56, { mat: 'glow', tint: '#fff6d8', rot: [90, 0, 0], sides: 20 }); k.box(0.24, 1.1, 0.12, { ...P(RED), at: [0, 0, 0.6], rot: [0, 0, s * 38] }); k.cyl(0.26, 0.16, { ...P(NAVY), at: [0, 0, 0.58], rot: [90, 0, 0], sides: 8 }); for (const w of [-0.5, 0.35]) k.tube([[-s * 0.6, w - 2, 0.2], [-s * 2.2, w * 1.5 - 2, 0.6], [-s * 3.6, w * 2.6 - 2.1, 0.2]], 0.12, { ...P(CREAM), sides: 5, step: 0.8 }); }); k.cone(2, 4, { mat: 'gloss', tint: c, at: [x + s * 3.2, DECK + y + 3.6, z - 1.5], rot: [0, 45, -s * 14], sides: 4 }); } k.ball(0.55, { ...P('#ff8fa3'), at: [x, DECK + y - 1.9, z - r - 0.1], scale: [1.3, 0.8, 0.8], seg: 10 }); };
    face(RX - 6.8, -367, 6, 6.4, RED); face(RX + 4.5, -322, 6, 5, '#2c9a98');
    const run = (x: number, y: number, r: number, c: Hex, drop: number) => { k.tube([[x, y, COR.z0 + 1], [x, y, -372], [x, y - drop, -364], [x, y - drop, -334], [x, y, -326], [x, y, COR.z1 - 1]], r, { mat: 'gloss', tint: c, sides: 10, step: 3, straight: false }); for (const z of [-392, -350, -309]) k.torus(r + 0.12, 0.22, { ...P(NAVY), at: [x, z === -350 ? y - drop : y, z], rot: [90, 0, 0], seg: 14, sides: 5 }); };
    run(COR.x0 + 1.4, DECK + 9.5, 1, '#3f9e5f', 3.5); run(COR.x0 + 1.1, DECK + 12.4, 0.7, YELLOW, 3.2); run(COR.x0 + 1.5, DECK + 4.2, 0.8, BLUE, 1.6); run(COR.x1 - 1.3, DECK + 11.6, 1.1, RED, -1.6); run(COR.x1 - 1.1, DECK + 8.6, 0.7, CREAM, 2);
    for (const [y, z] of [[7.4, -386], [6, -318]]) k.group({ at: [COR.x0 + 2.6, DECK + y, z], rot: 90 }, () => { k.torus(1.3, 0.24, { ...P(RED), rot: [90, 0, 0], seg: 18, sides: 6 }); for (const a of [0, 60, 120]) k.box(2.4, 0.22, 0.22, { ...P(RED), at: [0, 0, 0], rot: [0, 0, a] }); });
    // the big duct overhead, and bulkhead lamps
    k.box(7, 3, 92, { mat: 'steel', tint: '#9fb0c6', at: [RX + 1, COR.top - 3.4, -350] }); for (const z of [-392, -374, -356, -338, -320]) { k.box(7.6, 3.5, 0.6, { ...P(NAVY), at: [RX + 1, COR.top - 3.6, z] }); k.box(4, 0.3, 2.2, { mat: 'glow', tint: '#ffe0a0', at: [RX + 1, COR.top - 3.7, z + 8] }); }
  });
  for (const z of [-384, -348, -312]) k.light([RX + 1, COR.top - 6, z], '#ffe0a8', { intensity: 1.1, radius: 34 });
  if (!main) return;
  // the hot-water main: a ramp up to its flange, then run along it over everybody's heads
  const x = RX + PX; k.wedge(6.4, 3.4, 10, { mat: 'boards', at: [x, DECK, -355] }); k.box(6.4, 3.4, 4, { mat: 'boards', at: [x, DECK, -348] }); for (const s of [-1, 1]) k.box(0.5, 1.2, 3.4, { mat: 'hazard', at: [x + s * 2.2, DECK + 3.4, -347.7], rot: -s * 22 });
  k.rail(PIPES, { mat: 'gloss', tint: '#ffb52e', r: 0.55, sides: 10 }); k.boostPad([x, DECK + 1.72, -355], [-18.8, 0, 0], { w: 4.6, l: 6.5 });
}
const PX = 14.4;
export const PIPES: V3[] = [[PX, 2.6, -346.6], [PX, 3.4, -341], [PX - 0.4, 5.8, -334], [13, 8.2, -326], [10.4, 10, -317], [6, 11, -308.5], [1, 11.4, -301]].map(([x, y, z]): V3 => [RX + x, DECK + y, z]);

/** The big fan and the grating it blows cats through. */
export const FAN = { center: [RX, DECK + 4, -291] as V3, size: [20, 9, 12] as V3, path: [[RX, 32, -285], [RX, 50, -279], [RX - 0.5, 62, -268], [RX - 1.5, 62.5, -254], [RX - 3, STREET + 0.4, -236]] as V3[], power: 1.65 };
export function fanShaft(k: TrackKit): void {
  // the way out is up
  k.deco(() => { k.box(13, 8.4, 0.4, { ...P('#3f9e5f'), at: [RX, DECK + 7.4, COR.shaft - 0.3] }); k.box(14, 9.4, 0.3, { ...P(CREAM), at: [RX, DECK + 6.9, COR.shaft - 0.15] }); }); k.sign({ at: [RX + 3.3, DECK + 11.6, COR.shaft - 0.6], rot: 180, size: [5.6, 6.6], icon: 'arrowU', fg: '#fff8e6' }); k.sign({ at: [RX - 2.9, DECK + 11.6, COR.shaft - 0.6], rot: 180, size: [6.2, 5], text: 'WAY\nOUT', font: 'display', fg: '#fff8e6' }); k.light([RX, DECK + 12, -276], '#dff5ff', { intensity: 1.2, radius: 30 });
  const c: V3 = [RX, DECK + 0.1, -290]; k.deco(() => { k.torus(9.4, 0.7, { mat: 'hazard', at: c, seg: 40, sides: 6 }); });
  k.mover('fan', { solid: false, motion: (t, p, q) => { p.set(c[0], DECK + 0.25, c[2]); const a = t * 5; q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { k.cyl(2, 0.6, { ...P(RED), sides: 18 }); for (let i = 0; i < 6; i++) k.group({ rot: i * 60 }, () => k.box(2.6, 0.2, 7.2, { ...P(i % 2 ? YELLOW : CREAM), at: [0, 0.1, 5.3], rot: [0, 0, 16] })); } });
  for (const [s, r] of [[-1, 62], [1, -62]]) k.deco(() => k.group({ at: [RX + s * 10, STREET, -279], rot: [0, 0, r] }, () => k.box(10, 0.4, 26, { mat: 'grate', at: [s < 0 ? 5 : -5, 0, 0] })));
  k.zone('cannon', FAN.center, FAN.size, { path: FAN.path, power: FAN.power }); k.zone('cannon', [RX, DECK + 13.5, -291], [20, 9, 12], { path: FAN.path.slice(1), power: 1.15 }); // whoever comes in high, along the pipe, is through sooner
}
