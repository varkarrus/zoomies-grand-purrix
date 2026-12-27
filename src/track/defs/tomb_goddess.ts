// TOMB OF BASTET, the turning point: the goddess herself. Race round her on the floor, under her through the cat flap, or over her on the golden road.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { CARN, CREAM, GOLD, INKY, TURQ, paint, torch } from './tomb_look.ts';
import { FLOOR, type Hole, walls } from './tomb_halls.ts';
import * as P from './tomb_plan.ts';

const { F, ROOM, VAULT, GOD } = P;
const [GX, GZ] = GOD, X0 = -96, X1 = 22; // the chamber from east to west
export const BALCONY = -20; // height of the landing in front of the window her nose points at
const PLINTH = 7, R = 25;

/** Under the goddess: in at the west side of the plinth, out at the east side. */
export const flapPts = (): P.Pt[] => [...P.arc(-26, 458, 26, 0, 90, () => F + 0.05, 3.4, 7), ...P.arc(-44, 458, 26, 90, 180, () => F + 0.05, 3.4, 7)];

/** `o.windows`: more holes in the south wall. */
export function chamber(k: TrackKit, o: { windows?: Hole[] } = {}): Road {
  const [z0, z1] = ROOM, zm = (z0 + z1) / 2, H = VAULT - F;
  k.box(X1 - X0 + 4, 2, z1 - z0 + 4, { mat: 'floor', at: [(X0 + X1) / 2, F - 2.1, zm], world: true, id: FLOOR });
  // west wall and ceiling in one piece, with fillets wide enough to run up
  const c: [number, number][] = [[-X0, VAULT], [-8, VAULT]]; for (let i = 1; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); c.push([-(8 + 14 * Math.sin(a)), VAULT - 14 + 14 * Math.cos(a)]); } for (const y of [-6, -22]) c.push([-X1, y]); for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); c.push([-(8 + 14 * Math.cos(a)), F + 14 - 14 * Math.sin(a)]); }
  k.sweep([{ p: [0, 0, z0 - 3] }, { p: [0, 0, z1 + 1] }], c.slice(0, 11), { mat: 'heaven', surf: 'slick', step: 8 }); k.sweep([{ p: [0, 0, z0 - 3] }, { p: [0, 0, z1 + 1] }], c.slice(10), { mat: 'reliefBlue', surf: 'slick', step: 8, uvRot: 270 });
  const plug: [number, number][] = [[X1 + 1, F - 0.5]]; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); plug.push([8 + 14.2 * Math.cos(a), F + 14 - 14.2 * Math.sin(a)]); } plug.splice(1, 0, [X1 + 1, F + 14]); plug.push([8, F - 0.5]);
  k.extrude(plug, 2.4, { mat: 'gold', at: [0, 0, z0 - 2.2] }); k.extrude(plug, 1, { mat: 'dark', at: [0, 0, z1 + 0.4] });
  k.box(X1 - X0 + 30, 3, z1 - z0 + 10, { mat: 'dark', at: [(X0 + X1) / 2, VAULT + 0.3, zm] });
  walls(k, [X0, X1 + 10], [z0, z1], F, H, 'tombWall', { skip: 'w', n: [{ at: 0, w: 15, h: 13.5, frame: 'gold', frameW: 1.2 }], s: [{ at: -0.8, w: 46.4, h: 30.3 }, { at: -71, w: 20, h: 16, frame: 'gold', frameW: 1.2 }, { at: -41.5, w: 15, y: BALCONY - F, h: 13, frame: 'gold', frameW: 1.2 }, ...(o.windows ?? [])] });
  // the road round her
  const way = k.road(P.chamberPts(), { mat: 'hallway', thick: 0.1, step: 2 }); for (const s of [-1, 1]) k.sweep(P.chamberPts().map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.04, q.p[2]] as V3 })), (f) => (s > 0 ? [[f.w - 0.1, 0], [f.w + 0.5, 0]] : [[-f.w - 0.5, 0], [-f.w + 0.1, 0]]), { mat: 'gold', step: 2 });
  for (const [x, z, o] of [[-95.8, 461, 90], [-95.8, 499, 90], [-31, 529.8, 180], [-69, 529.8, 180]] as const) torch(k, [x, F + 26, z], o, { r: 25, i: 1.4 });
  // balcony under the window; its corbel is one solid block with a flush front: whoever arrives too low catches it, climbs and vaults over the edge
  k.box(24, 1.6, 15.6, { mat: 'hallway', at: [-41, BALCONY - 1.6, z0 + 7.8], world: true, id: 0.62 }); k.deco(() => k.box(24, 0.1, 15.6, { mat: 'hallway', at: [-41, BALCONY - 0.05, z0 + 7.8], world: true, id: 0.62 })); /* over the end of the gallery, which is as high as the balcony */ k.box(25, 1, 15.6, { mat: 'gold', at: [-41, BALCONY - 2.6, z0 + 7.8] });
  k.extrude([[0, BALCONY - 17], [0, BALCONY - 2.6], [-15.6, BALCONY - 2.6], [-15.6, BALCONY - 9]], 21, { mat: 'block', at: [-41, 0, z0], rot: [0, 90, 0] });
  k.deco(() => { k.box(15.4, 4.8, 0.3, { mat: 'gold', at: [-41, BALCONY - 8.3, z0 + 15.7] }); k.box(14.6, 4, 0.4, { ...paint('#f4e6c4', [-41, BALCONY - 7.9, z0 + 15.75]) }); }); k.sign({ at: [-41, BALCONY - 5.9, z0 + 16.02], size: [13.6, 3], text: 'MIND THE GAP', fg: '#7a2a1c', font: 'serif' }); // read only by those who need it
  return way;
}

/** The golden road: gravity follows gold. It crosses the fillets of the wall at a slant, so its cross-section is bent to hug them. */
export function sunPath(k: TrackKit, pts = P.sunPts(), rims: readonly (readonly [number, number, number])[] = [[1, 33, 82], [-1, 104, 186], [1, 212, 257], [-1, 212, 257]]): Road {
  const turn = k.curve(pts, { step: 1 }).frames.find((f) => f.pos.z > P.SUN_END - 3)!.s;
  /** How far a point is inside the room, measured from the west wall, its fillets, the floor and the ceiling. */
  const inside = (x: number, y: number): number => (x > 8 && y < F + 14 ? 14 - Math.hypot(x - 8, y - F - 14) : x > 8 && y > VAULT - 14 ? 14 - Math.hypot(x - 8, y - VAULT + 14) : Math.min(X1 - x, y - F, VAULT - y));
  const hug = (f: { pos: { x: number; y: number }; right: { x: number; y: number }; s: number }, x: number, lift: number): [number, number] => [x, lift + (f.s < turn ? Math.max(0, -inside(f.pos.x + f.right.x * x, f.pos.y + f.right.y * x)) * 1.04 : 0)];
  const road = k.sweep(pts, (f) => [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => hug(f, t * f.w, 0.16)), { mat: 'sun', surf: { type: 'sticky', foot: 'metal' }, step: 1 });
  for (const s of [-1, 1]) k.sweep(pts, (f) => (s > 0 ? [hug(f, f.w - 0.75, 0.24), hug(f, f.w, 0.26), hug(f, f.w + 0.02, -0.5)] : [hug(f, -f.w - 0.02, -0.5), hug(f, -f.w, 0.26), hug(f, -f.w + 0.75, 0.24)]), { mat: 'goldEdge', step: 1, solid: false });
  for (const s of [-1, 1]) k.sweep(pts, (f) => (s > 0 ? [hug(f, f.w, 0.16), hug(f, f.w + 1.3, 0.16)] : [hug(f, -f.w - 1.3, 0.16), hug(f, -f.w, 0.16)]), { mat: 'sun', surf: { type: 'sticky', foot: 'metal' }, only: 'collision', step: 1 }); // a paw's breadth beyond the edge still holds
  // on the outside of both bends, and on both sides over her head, the gold curls up into a rim: whoever comes too fast leans on it instead of flying off. A slick guard inside it turns a cat gently; it grows out of the ground, so that nobody runs into its end
  for (const [m, a, b] of rims) {
    const part = road.frames.filter((f) => f.s > a && f.s < b).map((f) => ({ p: [f.pos.x, f.pos.y, f.pos.z] as V3, up: [f.up.x, f.up.y, f.up.z] as V3, w: f.w })), len = k.curve(part, { step: 1 }).length;
    const g = (s: number): number => P.smooth(s / 11) * P.smooth((len - s) / 11), sorted = (q: [number, number][]): [number, number][] => (m > 0 ? q : q.reverse());
    const curl = (f: { pos: { x: number; y: number }; right: { x: number; y: number }; s: number; w: number }, d: number, h: number): [number, number] => { const t = Math.max(0.05, g(f.s)), e = hug({ pos: f.pos, right: f.right, s: 0 }, m * (f.w + 0.1 + d * t), 0.12); return [e[0], e[1] + h * t]; };
    k.sweep(part, (f) => sorted([curl(f, 0, 0), curl(f, 0.4, 0.3), curl(f, 0.75, 0.8), curl(f, 1, 1.45), curl(f, 1.5, 1.6), curl(f, 1.9, 1.3), curl(f, 2, -0.6)]), { mat: 'gold', step: 1, solid: false });
    k.sweep(part, (f) => sorted([curl(f, 0.9, 1.5), curl(f, 1.25, 1.75), curl(f, 1.6, 1.5)]), { mat: 'goldEdge', step: 1, solid: false });
    k.sweep(part, (f) => { const e = hug({ pos: f.pos, right: f.right, s: 0 }, m * (f.w + 0.7 + 0.6 * (1 - g(f.s))), 0); const h = 3.8 * g(f.s) - 0.4; return sorted([[e[0], e[1] - 0.5], [e[0], e[1] + h], [e[0] + m, e[1] + h], [e[0] + m, e[1] - 0.5]]); }, { mat: 'gold', surf: 'slick', only: 'collision', step: 1, smooth: false });
  }
  k.sweep(pts.slice(pts.findIndex((q) => q.p[2] > P.SUN_END - 3)), (f) => [[f.w, 0.1], [f.w, -0.7], [-f.w, -0.7], [-f.w, 0.1]], { mat: 'gold', surf: 'slick', step: 1, smooth: false }); // where it stands free
  return road;
}

/** The screen wall between her paws and the south wall. Whoever cuts across behind her tail misses her best side, so the priests built this. It ends just before the balcony: who falls off her nose lands beyond it. */
export function screen(k: TrackKit): void {
  const x = -26.4, z0 = ROOM[0] + 1.2, z1 = 457.2, L = z1 - z0, h = 9.5;
  k.group({ at: [x, F, (z0 + z1) / 2] }, () => {
    k.box(2.4, h, L, { mat: 'reliefBlue', surf: 'slick' }); k.deco(() => { k.box(3, 0.9, L, { mat: 'gold' }); k.box(3.2, 1, L + 0.3, { mat: 'gold', at: [0, h, 0] }); });
    k.box(3.2, 4, L, { mat: 'gold', at: [0, h, 0], only: 'collision', surf: 'slick' });
    k.place('catyatid0', { at: [0, h + 1, 0], rot: 90, scale: 2, solid: false });
    for (const s of [-1, 1]) { k.deco(() => k.box(0.3, 4.6, 15.6, paint(CREAM, [s * 1.3, 2.9, 0]))); k.sign({ at: [s * 1.5, 5.2, 0], rot: s * 90, size: [14.6, 3.9], text: s > 0 ? 'KINDLY WALK ROUND.\nSHE LIKES TO BE ADMIRED' : 'NO. THE OTHER WAY ROUND', fg: '#7a2a1c', font: 'serif' }); }
  });
}

// ------------------------------------------------------------------------------------------------ the statue

/** `turns` gets everything above her neck instead of it standing still: whoever calls builds it where it belongs, local origin and +z as in the group below. */
export function goddess(k: TrackKit, turns?: (build: () => void) => void): Road {
  const flap = plinth(k), S = 'statue', bits: (() => void)[] = [], head = (fn: () => void): void => { if (turns) bits.push(fn); else fn(); };
  // the pillar at her back carries the loop of the golden road
  k.box(13, 40, 8, { mat: 'reliefBlue', at: [GX, VAULT - 40, P.SUN_END + 20.3], world: true });
  k.group({ at: [GX + (GZ - P.GLANCE.z) * Math.sin(P.GLANCE.a), F, P.GLANCE.z + (GZ - P.GLANCE.z) * Math.cos(P.GLANCE.a)], rot: 180 + (P.GLANCE.a * 180) / Math.PI }, () => { // local +z looks south, down the length of the tomb
    // her profile carries the road, so the ridge of the head is swept along it
    const nose = P.profilePts().map((q) => ({ p: [0, q.p[1] - F - 0.45, GZ - q.p[2]] as V3, up: [0, q.up![1], -q.up![2]] as V3, w: 1 }));
    head(() => k.sweep(nose, (f) => { const t = f.s / 52, W = P.mix(12.4, 4.9, P.smooth((t - 0.2) / 0.55)), D = P.mix(14, 2.6, P.smooth((t - 0.25) / 0.7)); return Array.from({ length: 13 }, (_, i): [number, number] => { const a = Math.PI * (1 - i / 12); return [Math.cos(a) * W, -D + D * Math.sin(a) ** 0.5]; }); }, { mat: S, step: 1.5, caps: true }));
    head(() => k.ball(15, { mat: S, at: [0, 27.4, -4.4], scale: [1.04, 1.03, 1.02], seg: 34 }));
    for (const s of [-1, 1]) {
      head(() => { k.ball(7, { mat: S, at: [s * 9, 23.4, 3.4], scale: [1, 0.95, 1], seg: 22 }); k.ball(5.7, { mat: S, at: [s * 4.3, 25, 17.6], scale: [1, 0.84, 1], seg: 22 }); }); // cheeks and whisker pads
      head(() => k.group({ at: [s * 10.6, 38, -5], rot: [-6, s * 14, -s * 12] }, () => { k.cone(7.4, 17, { mat: S, sides: 4, rot: 45, scale: [1, 1, 0.55] }); k.deco(() => k.cone(5, 12.6, { mat: 'gold', sides: 4, rot: 45, at: [0, 0.7, 1.5], scale: [1, 1, 0.55] })); }));
      k.cyl(3.9, 15, { mat: S, at: [s * 5.2, PLINTH, 5.6], r2: 5, sides: 20 }); k.torus(4.3, 0.7, { mat: 'gold', at: [s * 5.2, PLINTH + 5.4, 5.6], rot: [90, 0, 0], seg: 22, sides: 7 }); k.ball(5, { mat: S, at: [s * 5.3, PLINTH + 1.9, 10], scale: [0.98, 0.64, 1.5], seg: 20 }); // straight front legs, paws together
      k.ball(11, { mat: S, at: [s * 11, PLINTH + 8.8, -9.4], scale: [0.9, 0.86, 1.22], seg: 26 }); k.ball(5, { mat: S, at: [s * 14.4, PLINTH + 1.8, 5], scale: [0.95, 0.6, 1.7], seg: 18 }); // haunches
    }
    head(() => k.ball(4.4, { mat: S, at: [0, 21, 15.2], scale: [1.1, 0.8, 1], seg: 18 })); k.lathe([[16, 0], [17, 5], [14.6, 12], [11.6, 18], [10, 24]], { mat: S, at: [0, PLINTH, -6], sides: 30 }); k.ball(9.4, { mat: S, at: [0, PLINTH + 9.5, 3], scale: [1, 1.1, 0.8], seg: 22 });
    head(() => k.deco(() => {
      k.ball(3, { ...paint('#ff8f73', [0, 28.2, 22.8]), scale: [1.25, 0.85, 0.7], seg: 16 }); k.tube([[0, 26.4, 23.9], [0, 24.6, 23.2]], 0.32, { ...paint(INKY, [0, 0, 0]), sides: 5 }); // the nose everybody jumps off, and her smile
      for (const s of [-1, 1]) {
        k.tube([[0, 24.6, 23.2], [s * 2, 22.2, 22.6], [s * 4.8, 21.4, 21.6], [s * 7.6, 22.6, 19.9]], 0.34, { ...paint(INKY, [0, 0, 0]), sides: 5 }); for (const [x, y, z] of [[3.6, 25.8, 23.1], [5.6, 24.4, 22.6], [6.4, 26.6, 22]] as const) k.ball(0.42, { ...paint(INKY, [s * x, y, z]), seg: 6 });
        k.group({ at: [s * 9, 33.4, 6.8], rot: [-12, s * 34, 0] }, () => { // kohl round the eye, the long line to the ear and the falcon's mark below, all gold
          k.ball(1, { ...paint(INKY, [0, 0, 0]), scale: [5.4, 3.7, 2.2], seg: 20 }); k.ball(1, { mat: 'eye', at: [0, 0, 1], scale: [4.5, 2.9, 1.9], seg: 20 }); k.ball(1, { ...paint(INKY, [-s * 0.8, 0, 2.2]), scale: [0.8, 2.6, 0.9], seg: 12 }); k.ball(0.55, { ...paint('#ffffff', [-s * 0.2, 1.3, 3.1]), seg: 8 });
          k.tube([[s * 1.6, -3.1, 1.3], [s * 2.2, -5.2, 0.6], [s * 3.8, -7, 0.2]], (t) => 0.6 * (1 - t * 0.55), { mat: 'gold', sides: 6 }); k.tube([[-s * 3.8, 4.4, 0.6], [0, 5.5, 0.9], [s * 4.4, 4.6, -0.6]], 0.42, { mat: 'gold', sides: 6 });
        });
      }
      const skin = (az: number, el: number): V3 => { const a = az * Math.PI / 180, e = el * Math.PI / 180, R = 15.35; return [Math.sin(a) * Math.cos(e) * R * 1.04, 27.4 + Math.sin(e) * R * 1.03, -4.4 + Math.cos(a) * Math.cos(e) * R * 1.02]; }; for (const s of [-1, 1]) k.tube([[60, 22], [74, 23], [90, 27], [104, 33]].map(([a, e]) => skin(s * a, e)), (t) => 0.66 * (1 - t * 0.6), { mat: 'gold', sides: 6 });
    }));
    k.deco(() => {
      // the broad collar: five smooth bands and a hem of drops
      const bands: [number, number, string][] = [[12, 24.6, GOLD], [13.6, 23, TURQ], [15.4, 21, CARN], [17, 19, CREAM], [18.4, 17, TURQ], [19.4, 15.4, GOLD], [19.8, 14.4, GOLD]]; for (let i = 0; i < bands.length - 1; i++) { const [r0, y0, c] = bands[i], [r1, y1] = bands[i + 1]; k.lathe([[r1, y1], [r0, y0]], { ...paint(c, [0, 0.2, -5]), mat: c === GOLD ? 'gold' : 'plain', rot: [7, 0, 0], sides: 40 }); }
      for (let i = -5; i <= 5; i++) { const a = i * 0.2; k.ball(1.2, { ...paint(i & 1 ? TURQ : CARN, [Math.sin(a) * 20, 13.6 - Math.cos(a) * 19.8 * 0.122, -5 + Math.cos(a) * 19.7]), scale: [0.8, 1.35, 0.8], seg: 9 }); }
      head(() => k.deco(() => {
        k.torus(2.6, 0.55, { mat: 'gold', at: [18, 37, -3.5], rot: [90, 60, 0] }); // one earring, as in the museum
        for (const s of [-1, 1]) for (const q of [-1, 0, 1]) k.tube([[s * 8.6, 25.4 + q, 19], [s * 15.4, 26 + q * 2.3, 18.4], [s * 22, 25 + q * 4.2, 14.5]], (t) => 0.34 * (1 - t * 0.7), { mat: 'gold', sides: 5 });
      }));
      k.tube([[-13, PLINTH + 2.4, -20], [-22.4, PLINTH + 2.2, -8], [-21.5, PLINTH + 2.2, 8], [-12, PLINTH + 2.2, 18.6], [2, PLINTH + 2.2, 19.6]], (t) => 2.3 - t * 0.5, { mat: S, sides: 10 }); k.ball(2.2, { mat: 'gold', at: [2.6, PLINTH + 2.2, 19.5], seg: 14 });
    });
  });
  turns?.(() => { for (const b of bits) b(); });
  return flap;
}

/** Round pedestal with a secret: the passage for the temple cats runs straight through it. */
function plinth(k: TrackKit): Road {
  const h = 5.7, T = 3.5, edge = (r: number, x: number): number => { const cx = x > -26 ? -26 : x < -44 ? -44 : x; const d = r * r - (x - cx) ** 2; return d <= 0 ? -1e9 : 458 + Math.sqrt(d); };
  const ring = Array.from({ length: 96 }, (_, i): [number, number] => { const a = (i / 96) * Math.PI * 2; return [GX + Math.sin(a) * R, GZ + Math.cos(a) * R]; });
  // the outer wall makes room at both ends: that is where a cat drifts to when it turns in too late
  const part = (north: boolean) => { const r = (x: number): number => 26 + (north ? T + 4.2 * (P.smooth((x + 33) / 12) + P.smooth((-37 - x) / 12)) : -T), inside = ring.map((p) => { const e = edge(r(p[0]), p[0]); return north ? p[1] > e : p[1] < e || e < -1e8; }); const n = ring.length; let a = 0; while (!(inside[a] && !inside[(a - 1 + n) % n])) a++; const pts: [number, number][] = []; for (let i = 0; inside[(a + i) % n] && i < n; i++) pts.push(ring[(a + i) % n]); const s = pts[pts.length - 1][0], e = pts[0][0]; for (let i = 1; i < 30; i++) { const x = P.mix(s, e, i / 30); pts.push([x, edge(r(x), x)]); } return pts; };
  for (const north of [true, false]) k.extrude(part(north), h, { mat: 'reliefGreen', at: [0, F + h / 2, 0], rot: [90, 0, 0], surf: 'slick' });
  k.cyl(R + 0.7, PLINTH - h, { mat: 'gold', at: [GX, F + h, GZ], sides: 60, surf: 'road' }); 
  const flap = k.road(flapPts(), { mat: 'runner', surf: 'soft', thick: 0.05, step: 2, only: 'collision' }); // a deep rug: the short way is not the fast one
  k.road(flapPts().map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.05, q.p[2]] as V3 })), { mat: 'runner', thick: 0.1, step: 2, only: 'visual' }); // drawn a little deeper: it lies on the painted border of the road
  for (const s of [-1, 1]) k.light([GX + s * 14, F + 4.4, GZ + 1], '#5fd0ff', { radius: 15, intensity: 1.5 });
  return flap;
}
