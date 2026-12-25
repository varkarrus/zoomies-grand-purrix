// Scaffold Scramble: what is really being built here. Three sisal columns, carpeted storeys, a cubby hole with round doors.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { arcPoints, runner, screen, Sticks, truss } from './scaffold_parts.ts';
import { crossing, H, P1, P2, P3, POST_H, POST_R } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';

export const R1A = 26, R3 = 29, R1B = 26; // platform radii
/** Where the road meets the platforms, as distances along the way up. */
export const rims = (U: Plan): { in1: number; out1: number; in3: number; out3: number; in1b: number; out1b: number } => { const a = U.at; return { in1: crossing(U, P1, 0, R1A, a.h1e - 20, a.p1a), out1: a.p1a + 16, in3: a.gap3 - 1, out3: a.p3b + 3, in1b: crossing(U, P1, 0, R1B, a.p1b - 60, a.p1b), out1b: a.p1b + 11 }; };

/** One storey: a round platform in plush with a padded rim, left open where a road crosses it. */
function storey(k: TrackKit, x: number, z: number, r: number, y: number, mat: string, pads: [number, number][]): void {
  k.lathe([[0.02, -2.4], [r - 1.2, -2.4], [r - 0.3, -1.9], [r, -1], [r, -0.04], [0.02, -0.04]], { mat, at: [x, y, z], sides: 60 });
  k.torus(r - 0.9, 0.5, { mat: 'plushCream', at: [x, y - 2.2, z], seg: 60, sides: 6, solid: false });
  for (const [a0, a1] of pads) { const P = arcPoints(x, y + 0.25, z, r - 0.55, a0, a1); k.tube(P, 0.62, { mat: 'orange', sides: 8, step: 2, solid: false }); if (a1 - a0 < 359) for (const e of [P[0], P[P.length - 1]]) k.ball(0.95, { mat: 'plushCream', at: e, seg: 10, solid: false }); }
}

/** A floor number on a brass plate, facing out from a post. */
function plate(k: TrackKit, x: number, z: number, y: number, yaw: number): void { const a = (yaw * Math.PI) / 180, r = POST_R + 0.35; k.sign({ at: [x + Math.sin(a) * r, y, z + Math.cos(a) * r], rot: yaw, size: [5, 5], text: String(Math.round(y / 2.8)), fg: '#fff3d6', bg: '#6a3f86', border: '#ffc23a', shape: 'circle', font: 'display' }); }

export function tree(k: TrackKit, U: Plan): void {
  const a = U.at, m = rims(U);
  // the base board every cat tree stands on, under what the neighbours take for a building
  k.box(214, 3, 66, { mat: 'plushPlum', at: [0, -0.2, 2], round: 1.4, surf: 'kill' }); // nobody has any business down there
  for (const x of [P1, P2, P3]) { k.cyl(POST_R, POST_H, { mat: 'sisal', at: [x, 0, 0], sides: 30 }); k.torus(POST_R + 0.2, 0.9, { mat: 'plushCream', at: [x, 3.2, 0], sides: 8, solid: false }); k.cyl(POST_R + 0.5, 1.4, { mat: 'plushCream', at: [x, POST_H, 0], sides: 30 }); }
  storey(k, P1, 0, R1A, H.p1, 'plushTeal', [[-112, 84]]); storey(k, P3, 0, R3, H.p3, 'plushRose', [[40, 206]]); storey(k, P1, 0, R1B, H.q1, 'plushPlum', [[93, 251]]);
  runner(k, U, m.in1, m.out1, 'runner', '#3f8f94'); runner(k, U, m.in3 + 1, m.out3, 'runner', '#c25a78'); runner(k, U, m.in1b, m.out1b, 'runner', '#7f52a4');
  screen(k, arcPoints(P3, H.p3, 0, R3 - 0.3, 190, 40, 10), 3.8, 'mesh'); // the outside of the second corner, sixty up
  // collars and perches: whoever climbs a post for the view gets the view, not a shortcut
  k.lathe([[POST_R, -3], [13.2, -2.6], [14, -1.8], [14, -0.6], [13.4, 0], [POST_R, 0]], { mat: 'plushRose', at: [P2, 0, 0], sides: 40 }); k.lathe([[POST_R, -3], [13.2, -2.6], [14, -1.8], [14, -0.6], [13.4, 0], [POST_R, 0]], { mat: 'plushTeal', at: [P2, U.h(a.p2b - 12) - 1.6, 0], sides: 40 });
  storey(k, P3, 0, 17, 97, 'plushTeal', [[0, 360]]); storey(k, P2, 0, 14, 108, 'plushCream', [[0, 360]]); storey(k, P1, 0, 13, 113, 'plushRose', [[0, 360]]);
  for (const [x, y, yaw] of [[P1, 49, 215], [P2, 60, 60], [P3, 69, 250], [P3, 72, 30], [P2, 84, 160], [P1, 92, 40], [P2, 96, 200], [P1, 104, 185], [P3, 88, 200]] as const) plate(k, x, 0, y, yaw);
  cubby(k, U);
}

/** The cubby hole on the middle post. The road goes in at one round door and out at the other. */
function cubby(k: TrackKit, U: Plan): void {
  const a = U.at, z0 = 2.6, z1 = 29.4, zc = (z0 + z1) / 2, W = 26, D = z1 - z0, y0 = 41.4, y1 = 71;
  const sAt = (x: number): number => { let s = a.gap1; while (U.pose(s).x < x) s += 0.1; return s; };
  for (const q of [-1, 1]) {
    const x = (q * W) / 2, s = sAt(x), f = U.p(s), door: [number, number][] = Array.from({ length: 30 }, (_, i) => { const t = (i / 30) * Math.PI * 2; return [-(f[2] - 1 - zc) + Math.cos(t) * 10, f[1] - y0 + 5 + Math.sin(t) * 10]; });
    k.group({ at: [x, y0, zc], rot: 90 }, () => { k.extrude([[-D / 2, 0], [D / 2, 0], [D / 2, y1 - y0], [-D / 2, y1 - y0]], 1.4, { mat: 'plushPlum', holes: [door] }); const ring = door.map(([u, v]): V3 => [u, v, q * 0.8]); k.tube(ring, 0.85, { mat: 'plushCream', closed: true, sides: 8, step: 2, solid: false }); });
  }
  k.box(W, y1 - y0, 1.4, { mat: 'plushPlum', at: [0, y0, z1] }); for (const q of [-1, 1]) k.box(5.4, y1 - y0, 1.4, { mat: 'plushPlum', at: [q * 10.3, y0, z0] }); k.box(W + 1.4, 1.6, D + 1.4, { mat: 'plushPlum', at: [0, y1 - 0.8, zc], round: 0.7 }); k.box(W + 1.4, 1.6, D + 1.4, { mat: 'plushPlum', at: [0, y0 - 0.8, zc], round: 0.7 });
  const near = (x: number, z: number): number => { let b = 1e9, bs = 0; for (let s = a.p2a - 22; s < a.p2a + 22; s += 0.25) { const q = U.pose(s), d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < b) { b = d; bs = s; } } return bs; }; k.terrain(-W / 2 + 0.6, z0 + 0.6, W / 2 - 0.6, z1 - 0.6, 1.3, (x, z) => U.h(near(x, z)) - 0.14, { mat: 'plushRose' }); // carpet from wall to wall, or cats vanish beside the road
  // ears: it is that kind of cubby hole
  for (const z of [z0 + 3.4, z1 - 3.4]) { k.group({ at: [-W / 2 + 2.4, y1 + 0.4, z] }, () => { k.prism(6.4, 6.6, 3, { mat: 'plushPlum', rot: 90 }); k.prism(4, 4.4, 0.5, { mat: 'plushRose', rot: 90, at: [-1.6, 0.3, 0], solid: false }); }); }
  k.light([0, 64, zc], '#ffd08a', { intensity: 1.5, radius: 26 });
}

/** Steel across the top of the three posts; the trolley with the drifting beam runs along it. */
export function gantry(k: TrackKit, z: number): void {
  truss(k, [P1 - 6, POST_H + 2, z], [P3 + 6, POST_H + 2, z], 4, 4.5, 'oxide', { bay: 6, r: 0.4 }); const T = new Sticks(); for (const x of [P1, P2, P3]) { k.box(2.4, 2.4, z + 4, { mat: 'oxide', at: [x, POST_H + 0.4, z / 2 + 1], solid: false }); T.add([x, POST_H - 10, POST_R], [x, POST_H + 1, z - 2], 0.5); } T.done(k, 'oxide');
}
