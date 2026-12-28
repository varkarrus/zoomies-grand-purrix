// MIND THE CAT, part 3: the first half of the lap, one function per place: ticket hall, escalators, platform 1, tunnels, Litter Square. The rest is in subway_far.ts.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, Road, TrackKit } from '../kit.ts';
import { along, AX2, BED, CANYON, EDGE, HALL, line, onLine, TB, U1, uz, yawAt } from './subway_line.ts';
import { BLUE, CREAM, LINES, NAVY, RED, YELLOW } from './subway_look.ts';
import { OFFICE } from './subway_hall.ts';

export { BLUE, YELLOW, CREAM, NAVY, RED } from './subway_look.ts';
export const P = (tint: Hex | number, o: Partial<Prim> = {}): Prim => ({ mat: 'paint', tint, ...o });

// ------------------------------------------------------------------------------------------------------------------ helpers

/** The road. Section `id` (see LINES) decides how wide it is and which colours run down its sides; with a `mat` of its own it only gets plain side lines. Lies on a floor that is already there unless `solid`. */
export function lane(k: TrackKit, pts: V3[], w: number, o: { id?: number; solid?: boolean; color?: Hex; mat?: string; lift?: number; straight?: boolean } = {}): Road {
  const l = o.lift ?? 0.05, p = pts.map((q) => ({ p: [q[0], q[1] + l, q[2]] as V3, w })), r = k.road(p, { mat: o.mat ?? 'road', thick: 0, solid: o.solid ?? false, step: 2.5, straight: o.straight, uvAt: [64 * (o.id ?? 0), 0] });
  const e = o.mat ? 0.55 : 0.28; for (const s of [-1, 1]) k.sweep(p, s < 0 ? [[-w - e, -0.02], [-w, -0.02]] : [[w, -0.02], [w + e, -0.02]], { mat: 'paint', tint: o.color ?? NAVY, solid: false, step: 2.5, straight: o.straight }); return r;
}
/** The road through a tunnel. Follows the rails, not itself, so that the light on it stays under the lamps on the wall. */
export function laneAlong(k: TrackKit, u0: number, u1: number, off: (u: number) => number, start: number): void {
  const w = LINES[2].w, pts = along(u0, u1, 0, 0.09, 10).map((p) => ({ p })), at = (s: number) => off(u0 + s), mid = off(u0); k.sweep(pts, (f) => [[at(f.s) - w, 0], [at(f.s) + w, 0]], { mat: 'road', solid: false, step: 2.5, uvAt: [128 - mid, u0 - start] });
  for (const q of [-1, 1]) k.sweep(pts, (f) => { const a = at(f.s) + q * w, b = a + q * 0.28; return q < 0 ? [[b, -0.02], [a, -0.02]] : [[a, -0.02], [b, -0.02]]; }, { mat: 'paint', tint: NAVY, solid: false, step: 2.5 });
}
/** A surface over part of the railway's own (u, off) space, with any height: platforms, dunes, ramps. */
export function sheet(k: TrackKit, u0: number, u1: number, o0: number, o1: number, nu: number, no: number, h: (u: number, off: number) => number, o: Prim): void {
  const s = G.shape(); const at = (u: number, f: number): V3 => line(u, f, h(u, f));
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= no; j++) { const u = u0 + ((u1 - u0) * i) / nu, f = o0 + ((o1 - o0) * j) / no, p = at(u, f), a = at(u + 0.3, f), b = at(u, f + 0.3); const A = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], B = [b[0] - p[0], b[1] - p[1], b[2] - p[2]]; const n = [B[1] * A[2] - B[2] * A[1], B[2] * A[0] - B[0] * A[2], B[0] * A[1] - B[1] * A[0]], l = Math.hypot(...n) || 1; G.vert(s, ...p, n[0] / l, n[1] / l, n[2] / l, f, u); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < no; j++) { const a = i * (no + 1) + j, b = a + no + 1; s.i.push(a, a + 1, b + 1, a, b + 1, b); } k.add(s, o);
}
/** Our own round sign: a ring with ears and a bar with the name. */
export function roundel(k: TrackKit, at: V3, rot: number, r: number, text: string, o: { ring?: Hex; bar?: Hex; fg?: Hex } = {}): void {
  k.deco(() => k.group({ at, rot }, () => {
    k.cyl(r, 0.5, { mat: 'paint', tint: o.ring ?? YELLOW, at: [0, 0, -0.25], rot: [90, 0, 0], sides: 36 }); k.cyl(r * 0.72, 0.6, { mat: 'paint', tint: CREAM, at: [0, 0, -0.3], rot: [90, 0, 0], sides: 32 });
    for (const x of [-1, 1]) k.extrude([[-r * 0.3, 0], [r * 0.3, 0], [x * r * 0.12, r * 0.55]], 0.5, { mat: 'paint', tint: o.ring ?? YELLOW, at: [x * r * 0.62, r * 0.68, 0], rot: [0, 0, -x * 24] });
    k.box(r * 2.7, r * 0.62, 0.9, { mat: 'paint', tint: o.bar ?? BLUE, at: [0, -r * 0.31, 0] });
  }));
  k.group({ at, rot }, () => k.sign({ at: [0, 0, 0.52], size: [r * 2.6, r * 0.56], text, font: 'display', fg: o.fg ?? '#fff8e6' }));
}
/** Row of windows, doors or pillars: calls fn(i, t) for n places from a to b. */
export const row = (a: number, b: number, n: number, fn: (x: number, i: number) => void): void => { for (let i = 0; i < n; i++) fn(n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1), i); };
/** Axis-aligned box from corner to corner. */
export const block = (k: TrackKit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: Prim): void => void k.box(x1 - x0, y1 - y0, z1 - z0, { ...o, at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], world: o.world ?? true });
type Faces = Partial<Record<'x0' | 'x1' | 'y0' | 'y1' | 'z0' | 'z1', number>>;
/** A solid block of which some faces are drawn elsewhere (`to`: by how much), because another surface lies in the same plane and the two would flicker. */
export const blockBut = (k: TrackKit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: Prim, to: Faces): void => {
  block(k, x0, x1, y0, y1, z0, z1, { ...o, only: 'collision' }); block(k, x0 + (to.x0 ?? 0), x1 + (to.x1 ?? 0), y0 + (to.y0 ?? 0), y1 + (to.y1 ?? 0), z0 + (to.z0 ?? 0), z1 + (to.z1 ?? 0), { ...o, only: 'visual' });
};

// -------------------------------------------------------------------------------------------------- 1 ticket hall (y 40)

export const GLASS_Y = 59;
/** Gable roof of glass over a rectangle, ridge along z. */
function glassRoof(k: TrackKit, x0: number, x1: number, z0: number, z1: number, rise: number, bay: number): void {
  const y = GLASS_Y, m = (x0 + x1) / 2, L = z1 - z0, zc = (z0 + z1) / 2, half = (x1 - x0) / 2, run = Math.hypot(half, rise), tilt = (Math.atan2(rise, half) * 180) / Math.PI;
  k.deco(() => {
    for (const s of [-1, 1]) { const a: V3 = [m + s * half, y, z0], b: V3 = [m + s * half, y, z1], c: V3 = [m, y + rise, z1], d: V3 = [m, y + rise, z0]; k.quad(...(s > 0 ? [b, a, d, c] : [a, b, c, d]) as [V3, V3, V3, V3], { mat: 'glass' }); }
    const n = Math.round(L / bay); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) k.box(run + 0.6, 1, 0.9, { ...P(CREAM), at: [m + s * half / 2, y + rise / 2 - 0.5, z0 + (L * i) / n], rot: [0, 0, -s * tilt] });
    for (const f of [0, 0.36, 0.7]) for (const s of [-1, 1]) k.box(0.7, 0.8, L, { ...P(BLUE), at: [m + s * half * (1 - f), y + rise * f - 0.5, zc] }); k.box(1.4, 1.4, L, { ...P(BLUE), at: [m, y + rise - 0.9, zc] });
  });
}

export function ticketHall(k: TrackKit): void {
  const H = HALL, top = GLASS_Y; const wall: Prim = { mat: 'metro' };
  block(k, -16, 16.5, H - 2, H, -50.5, 106.5, { mat: 'floor', bottom: 'plaster' }); block(k, -69, -16, H - 2, H, 62, 106.5, { mat: 'floor', bottom: 'plaster' }); block(k, -64.5, -35.5, H - 2, H, 59.8, 62, { mat: 'floor', bottom: 'plaster' });
  k.wall([16.5, -51], [16.5, 107], { ...wall, h: top - H, y: H, t: 1.5, openings: OFFICE.desks.map(([z]) => ({ at: z + 51, w: OFFICE.w, y: OFFICE.y0, h: OFFICE.h })) }); k.wall([-69, 107], [16.5, 107], { ...wall, h: top - H, y: H, t: 1.5, surf: 'slick' }); k.wall([-69, 62], [-69, 107], { ...wall, h: top - H, y: H, t: 1.5, surf: 'slick' }); roundCorner(k);
  k.wall([-16.5, -51], [-16.5, 62], { ...wall, h: top - H, y: H, t: 1.5, openings: [13, 31, 49, 67, 85, 103].map((at) => ({ at, w: 11, y: 3.4, h: 11, frame: 'plaster', frameW: 0.7 })) });
  k.deco(() => { // skirting, window glass
    for (const [x0, x1, z0, z1] of [[15.55, 15.8, -50, 106], [-68, 16, 106, 106.2], [-68.2, -68, 62, 106], [-15.75, -15.5, -50, 62]]) block(k, x0, x1, H, H + 0.9, z0, z1, P(NAVY));
    for (const at of [13, 31, 49, 67, 85, 103]) { k.box(0.3, 11, 11, { mat: 'glass', at: [-16.5, H + 3.4, -51 + at] }); k.box(0.6, 11, 0.5, { ...P(CREAM), at: [-16.5, H + 3.4, -51 + at] }); k.box(0.6, 0.5, 11, { ...P(CREAM), at: [-16.5, H + 10.4, -51 + at] }); }
  });
  k.blocker(1.5, 12, 112, { at: [-16.5, H + 3, 6] });
  glassRoof(k, -17, 17, -51.5, 107.5, 8.5, 12); glassRoof(k, -69.5, -16, -16, 107.5, 13, 12);
  // map of the network on the far wall: a fish skeleton, naturally
  networkMap(k, [-4, H + 1.2, 105.9], 180, 1);
}

/** Outside of the U-turn: the wall itself leads round to the escalators, so whoever overshoots slides on in the right direction. `turn` 0 = straight on from the middle of the turn, 90 = at the escalators. */
export const cornerAt = (turn: number, inside = 0.5): { p: V3; yaw: number } => { const a = (turn * Math.PI) / 180, r = 40 - inside; return { p: [-25 - Math.sin(a) * r, HALL, 72 + Math.cos(a) * r], yaw: 180 - turn }; };
function roundCorner(k: TrackKit): void {
  const F = [...[30, 40, 50, 60, 70, 80, 90].map((t) => cornerAt(t, 0).p), [-65, HALL, 61.6] as V3].map((p) => ({ p })), ring = (y: number, h: number, t: number): [number, number][] => [[-t, y], [-t, y + h], [t, y + h], [t, y]];
  k.sweep(F, ring(-0.1, GLASS_Y - HALL, 0.5), { mat: 'metro', surf: 'slick', step: 3, uvRot: 90 }); k.deco(() => { k.sweep(F, ring(0, 0.9, 0.7), { ...P(NAVY), step: 3 }); });
  for (const t of [37, 61]) { const { p, yaw } = cornerAt(t, 0.9); k.group({ at: [p[0], HALL + 6.6, p[2]], rot: yaw }, () => { k.deco(() => k.cyl(2.7, 0.24, { ...P(BLUE), rot: [90, 0, 0], sides: 26 })); k.sign({ at: [0, 0, 0.34], size: [3.6, 3.6], icon: 'arrowR', fg: '#fff8e6' }); }); }
  const { p, yaw } = cornerAt(49, 1.6); k.sign({ at: [p[0], HALL + 6.6, p[2]], rot: yaw, size: [9.4, 3], text: 'ALL TRAINS', font: 'display', fg: '#fff8e6', bg: BLUE });
}

/** The network: four lines, one fish. Local space: x across, y up, faces +z. */
export function networkMap(k: TrackKit, at: V3, rot: number, s: number): void {
  k.group({ at, rot, scale: s }, () => k.deco(() => {
    k.box(36, 13, 0.3, P('#fffaf0')); k.box(37, 0.7, 0.6, { ...P(BLUE), at: [0, 13, 0] }); k.box(37, 0.7, 0.6, { ...P(BLUE), at: [0, -0.7, 0] });
    k.box(23, 0.8, 0.2, { ...P(RED), at: [-1, 5.8, 0.25] }); for (let i = 0; i < 6; i++) { const x = -10 + i * 3.7, h = 4.6 - Math.abs(i - 3) * 0.55, c = [YELLOW, BLUE, '#3f9e5f'][i % 3] as Hex; for (const q of [-1, 1]) { k.tube([[x, 6.2, 0.3], [x - 1.5, 6.2 + (q * h) / 2, 0.3], [x - 2.1, 6.2 + q * h, 0.3]], 0.3, { ...P(c), sides: 6 }); k.cyl(0.55, 0.3, { ...P('#ffffff'), at: [x - 2.1, 6.2 + q * h, 0.3], rot: [90, 0, 0], sides: 12 }); } k.cyl(0.62, 0.3, { ...P('#ffffff'), at: [x, 6.2, 0.35], rot: [90, 0, 0], sides: 12 }); }
    k.extrude([[10, 9.4], [12.5, 10], [16.5, 6.6], [16, 5.4], [12.5, 2.6], [10, 3.2]], 0.3, { ...P(RED), at: [0, 0, 0.25] }); k.cyl(0.8, 0.3, { ...P('#ffffff'), at: [13.3, 7.6, 0.3], rot: [90, 0, 0], sides: 14 }); k.cyl(0.4, 0.3, { ...P(NAVY), at: [13.3, 7.6, 0.45], rot: [90, 0, 0], sides: 10 });
    k.extrude([[-12, 6.2], [-16.5, 10.6], [-15, 6.2], [-16.5, 1.8]], 0.3, { ...P(RED), at: [0, 0, 0.25] });
  }));
}

/** Cats may squeeze through or hop over. The cabinets have sloping noses, so nobody ever bangs a head. */
export function turnstiles(k: TrackKit, z: number): void {
  const nose = (x: number, zc: number, rot: number) => k.wedge(1.5, 2.9, 4, { ...P('#dfe5ee'), at: [x, HALL, zc], rot });
  for (const x of [-14.6, -8.7, -2.9, 2.9, 8.7, 14.6]) {
    k.box(1.5, 2.9, 5, { mat: 'steel', tint: '#dfe5ee', at: [x, HALL, z], top: 'gate' }); nose(x, z - 4.5, 0); nose(x, z + 4.5, 180);
    k.deco(() => { k.box(1.56, 0.5, 5.02, { ...P(YELLOW), at: [x, HALL + 1.9, z] }); k.box(0.5, 0.5, 0.2, { mat: 'glow', tint: '#7dff9a', at: [x, HALL + 2.1, z - 2.55] }); });
    if (x < 14) k.deco(() => { for (const s of [-1, 1]) k.box(1.7, 1.5, 0.16, { mat: 'flap', at: [x + 2.9 + s * 1.05, HALL + 1.95, z], rot: s * 14 }); });
  }
}

/** The U-turn swings about the milk bar (subway_hall.ts); beside it a balcony over the void. */
export function bend(k: TrackKit): void {
  // glass balustrades where the floor ends
  for (const [x0, x1] of [[-68, -64.2], [-35.8, -16]]) { k.box(x1 - x0, 4.4, 0.4, { mat: 'glass', surf: 'slick', at: [(x0 + x1) / 2, HALL, 62.4] }); k.box(x1 - x0, 0.4, 0.8, { mat: 'steel', tint: '#dfe5ee', at: [(x0 + x1) / 2, HALL + 4.4, 62.4] }); }
}

// ---------------------------------------------------------------------------------------- 2 escalators and platform 1 (y 0)

export const ESC = { z0: 60, z1: -10, x: [-59, -50, -41] as const, w: 7.8 };
const slopeLen = Math.hypot(70, 40);
/** Height of the escalators at z. */
export const escY = (z: number): number => Math.min(HALL, Math.max(0, ((z - ESC.z1) / (ESC.z0 - ESC.z1)) * HALL));

export function escalators(k: TrackKit): void {
  const push = (v: number): V3 => [0, (40 / slopeLen) * v, (70 / slopeLen) * v];
  const strip = (x: number, v: number) => k.quad([x + ESC.w / 2, 0, ESC.z1], [x - ESC.w / 2, 0, ESC.z1], [x - ESC.w / 2, HALL, ESC.z0], [x + ESC.w / 2, HALL, ESC.z0], { mat: 'steps', tint: v ? '#dbe6f2' : '#ffe3b4', surf: v ? { type: 'road', push: push(v), foot: 'metal' } : { type: 'road', foot: 'metal' } });
  strip(ESC.x[0], 7); strip(ESC.x[1], 0); strip(ESC.x[2], -8); // the picture runs just as fast: see 'steps'
  // the body underneath, a little lower than the steps
  k.wedge(29, 39, 68, { mat: 'plaster', tint: '#7f8cba', at: [-50, -0.6, 24.4], solid: false });
  // outer walls rise out of the floor; between the escalators only a low rounded divider, so lanes can be changed on the way down
  const path = (x: number, h: number, z: number) => [[z, HALL, 0.03], [ESC.z0, HALL, h * 0.35], [50, escY(50), h], [25, escY(25), h], [0, escY(0), h], [-9.5, 0.3, h * 0.9], [-15, 0, 0.03]].map(([q, y, w]) => ({ p: [x, y, q] as V3, w }));
  for (const x of [-63.9, -36.1]) { const pts = path(x, 2.8, 65); k.sweep(pts, (f) => [[-0.5, -0.4], [-0.5, f.w], [0.5, f.w], [0.5, -0.4]], { mat: 'paint', tint: '#cfd9ea', step: 2 }); k.deco(() => k.sweep(pts, (f) => [[-0.62, f.w - 0.1], [-0.62, f.w + 0.3], [0.62, f.w + 0.3], [0.62, f.w - 0.1]], { mat: 'paint', tint: NAVY, step: 2 })); }
  for (const x of [-54.5, -45.5]) k.sweep(path(x, 0.75, 61), (f) => [[-1.1, -0.05], [-0.55, f.w], [0.55, f.w], [1.1, -0.05]], { mat: 'paint', tint: NAVY, step: 2, smooth: false });
  k.deco(() => { for (let z = 56; z > 24; z -= 7) k.cyl(0.16, RAILH, { mat: 'steel', tint: '#dfe5ee', at: [-54.5, escY(z) + 0.6, z], sides: 6 }); });
}
/** Height of the golden handrail above the steps: out of reach for cats who merely tumble over the edge. */
const RAILH = 3.7;
/** The golden handrail. It does not stop where the escalator stops. */
export const HANDRAIL: V3[] = [[-54.5, escY(57.5) + RAILH + 0.2, 57.5], [-54.5, escY(48) + RAILH, 48], [-54.5, escY(36) + RAILH, 36], [-54.3, escY(25) + RAILH, 25], [-52.4, 19.4, 13], [-47.6, 15.7, 1], [-41.6, 13.2, -11], [-36, 11.8, -23], [-32.4, 11.2, -34], [-31, 11.2, -44], [-30.7, 11.2, -51]];

export function bigHall(k: TrackKit): void {
  const W: Prim = { mat: 'metro' };
  // shell of the escalator hall
  block(k, -70, -68.5, BED, GLASS_Y, -16, 62, W); block(k, -6.5, -5, BED, 38, -118, 62, W);
  block(k, -70, -37.5, BED, 38, 62, 63.5, W); block(k, -37.5, -5, 14, 38, 62, 63.5, W); block(k, -7, -5, BED, 14, 62, 63.5, W);
  block(k, -70, -15, 30, GLASS_Y, -17, -14.96, { mat: 'mural', surf: 'slick' }); // the wall over the platform's vault, seen all the way down
  // platform 1: floor, white edge, tactile strip, and the slope down to the tracks at its far end
  block(k, -70, -41.5, BED, 0, -118, -10, { mat: 'floor' }); block(k, -41.5, -36.7, BED, 0, -100, -10, { mat: 'floor' }); k.wedge(4.8, -BED, 18, { mat: 'boards', at: [-39.1, BED, -109] });
  k.deco(() => { block(k, -37.3, -36.7, 0, 0.05, -100, -10, P('#ffffff')); block(k, -38.7, -37.5, 0, 0.06, -100, -10, { mat: 'tactile' }); });
  k.box(0.6, 0.7, 18, { mat: 'hazard', at: [-41.8, 0, -109] }); block(k, -36.72, -36.06, -0.4, -0.02, -100, -10, P(NAVY)); // a rubber lip: nobody has to mind this gap
  // the vault over the platform: ribs, lamps, line colours
  const arch: [number, number][] = [[63.5, 14], [62.6, 20], [58, 25.5], [50, 28.8], [31, 30.4], [12, 28.8], [4, 25.5], [-0.6, 20], [-1.5, 14]]; // offsets from x = -70, seen from below
  for (const a of [arch, [...arch].reverse()]) k.sweep([{ p: [-70, 0, -16] }, { p: [-70, 0, -60] }, { p: [-70, 0, -118.5] }], a, { mat: 'metro', step: 14, solid: false, uvRot: 90 }); /* both sides: from the top of the escalators one looks onto it */ k.blocker(66, 1, 104, { at: [-38, 30, -67] });
  // its two corners beside the wall above: without them the sky shows underground
  k.extrude([...arch.slice(4).reverse(), [31, 31.2], [-1.5, 31.2]], 1, { mat: 'mural', world: true, surf: 'slick', at: [-70, 0, -15.52] }); k.extrude([...arch.slice(0, 5).reverse(), [64.5, 14], [64.5, 31.2], [31, 31.2]], 1, { mat: 'mural', world: true, surf: 'slick', at: [-70, 0, -15.52] });
  k.deco(() => { row(-22, -112, 7, (z, i) => { k.sweep([{ p: [-70, 0, z + 0.8] }, { p: [-70, 0, z - 0.8] }], arch.map(([x, y]): [number, number] => [x + (31 - x) * 0.02, y - 0.5]), { mat: 'paint', tint: i % 2 ? BLUE : YELLOW, step: 2 }); }); });
  block(k, -72, -68.5, BED, 14.5, -118, -16, W);
  k.deco(() => block(k, -68.5, -68.3, 0, 0.8, -118, -10, P(NAVY)));
  // end wall with the ways into the tunnel
  for (const c of [[[-56, 11.4], [-47.4, 20], [-56, 20]], [[-4.8, 11], [-4.8, 20], [-14.2, 20]]] as [number, number][][]) k.extrude(c, 0.3, { mat: 'metro', surf: 'slick', at: [0, 0, -117.85] }); // the corners the tunnel's arch leaves open
  block(k, -72, -55.4, BED, 31, -120, -118, W); blockBut(k, -55.4, -5, TOP, 31, -120, -118, { ...W, surf: 'slick' }, { y0: -0.06 }); block(k, -56, -7, TOP - 0.6, TOP + 0.4, -117.9, -117.6, P(YELLOW));
  // track bed under the whole hall, and on behind the start portal
  blockBut(k, -41.5, -5, BED - 1, BED, -118, 100, { mat: 'ballast' }, { y1: -0.05 }); /* under the ballast of the tunnel, where the two overlap at the bend */ k.deco(() => { rails(k, -100, U1); });
}

/** Rails and sleepers of both tracks between two places. */
export function rails(k: TrackKit, u0: number, u1: number): void {
  for (const off of [0, TB]) for (const g of [-4, 4]) k.sweep(along(u0, u1, off + g, BED + 0.55, 14).map((p) => ({ p })), [[-0.25, -0.5], [-0.25, 0], [0.25, 0], [0.25, -0.5]], { mat: 'steel', tint: '#b9c3d6', step: 7, solid: false });
  for (let u = u0 + 3; u < u1; u += 5) for (const off of [0, TB]) k.place('sleeper', { at: line(u, off, BED), rot: yawAt(u), solid: false });
}

// ------------------------------------------------------------------------------------------------------------ 3 the tunnels

/** Underside of the tunnel roofs: high enough to leap from train to train below it. */
export const TOP = 19.5;
/** A length of tunnel: service walkway on the left at platform height, the two tracks 4.6 lower. In the `hole` there is no floor, only planks that lead out of it again (`back`: for those who run the other way). */
export function tunnel(k: TrackKit, u0: number, u1: number, walk: [number, number], hole?: readonly [number, number], back = false): void {
  const run = (from: number, to: number) => along(from, to, 0, 0, 10).map((p) => ({ p })), pts = run(u0, u1); const [a, b] = walk, shell = (d: number): [number, number][] => [[EDGE - d, BED], [EDGE - d, 12 - d * 0.5], [EDGE - 7.5 - d * 0.5, TOP - d], [a + 7.5 + d * 0.5, TOP - d], [a + d, 12 - d * 0.5], [a + d, 0]];
  for (const q of hole ? [run(u0, hole[0]), run(hole[1], u1)] : [pts]) { k.sweep(q, [[a, 0], [b, 0]], { mat: 'walk', tint: '#5267cc', step: 6 }); k.sweep(q, [[b, 0], [b, BED]], { mat: 'tunnel', step: 6, uvRot: 90 }); } k.sweep(pts, [[b, BED], [EDGE, BED]], { mat: 'ballast', step: 6 });
  if (hole) { const [h0, h1] = hole, q = run(h0, h1), up = h1 - 7.6; k.sweep(q, [[a, 0], [a, BED], [b, BED]], { mat: 'tunnel', step: 6, uvRot: 90, smooth: false }); if (back) { const lo = h0 + 7.6; onLine(k, h1, () => block(k, -b, -a, BED, -0.03, 0, 1, { mat: 'tunnel', world: false })); sheet(k, h0 - 0.2, lo, a + 0.05, b - 0.05, 4, 5, (u) => BED + ((lo - u) / 7.8) * -BED, { mat: 'boards' }); k.quad(line(h0 - 0.2, b - 0.05, BED), line(lo, b - 0.05, BED), line(h0 - 0.2, b - 0.05, 0), line(h0 - 0.2, b - 0.05, 0), { mat: 'wood' }); } else { onLine(k, h0, () => block(k, -b, -a, BED, -0.03, -1, 0, { mat: 'tunnel', world: false })); sheet(k, up, h1 + 0.2, a + 0.05, b - 0.05, 4, 5, (u) => BED + ((u - up) / (h1 + 0.2 - up)) * -BED, { mat: 'boards' }); k.quad(line(up, b - 0.05, BED), line(h1 + 0.2, b - 0.05, BED), line(h1 + 0.2, b - 0.05, 0), line(h1 + 0.2, b - 0.05, 0), { mat: 'wood' }); } }
  const S = shell(0); k.sweep(pts, S.slice(0, 3), { mat: 'tunnel', surf: 'slick', step: 6, uvRot: 90 }); k.sweep(pts, S.slice(2), { mat: 'tunnel', step: 6, uvRot: 90 }); k.deco(() => { rails(k, u0, u1); });
  k.deco(() => { for (let u = u0 + 8; u < u1 - 2; u += 16) { k.sweep(along(u - 0.7, u + 0.7, 0, 0, 1).map((p) => ({ p })), shell(0.4), { mat: 'paint', tint: '#262c5c', step: 1 }); } });
}

/** Litter Square, closed since 1931: the platform has silted up. The road swings round an old carriage, or goes straight over it. */
export const SQ = { u0: 184, u1: 296, wagon: 241, off: -16.4, roof: 6 };
/** Sideways position of the main road along the line in the tunnel and in Litter Square. */
export const mainOff = (u: number): number => -17.75 - (u > 178 && u < 302 ? 11 * (1 - Math.cos(((u - 178) / 124) * Math.PI * 2)) : 0);
/** Where the sphinx sits, and how far it is turned towards the mouth of the tunnel. */
export const SPHINX = { u: 226, off: -54.7, yaw: 42 };
const FX = -Math.cos((SPHINX.yaw * Math.PI) / 180), FO = Math.sin((SPHINX.yaw * Math.PI) / 180), smooth = (c: number): number => { const q = Math.min(1, Math.max(0, c)); return q * q * (3 - 2 * q); };
export const sandY = (u: number, off: number): number => {
  const du = u - SPHINX.u, dv = off - SPHINX.off, swept = Math.max(smooth((Math.abs(du * FO - dv * FX) - 5) / 4), smooth((-1 - du * FX - dv * FO) / 4)); // nobody litters the way up to it
  const c0 = Math.min(1, Math.max(0, (Math.abs(off - mainOff(u)) - 8) / 7.5)), clear = c0 * c0 * (3 - 2 * c0), edge = Math.min(1, Math.max(0, (-off - 11) / 3)); // flat where the road runs and beside the tracks
  const r0 = SQ.wagon - 37, r1 = SQ.wagon - 17, ramp = Math.abs(off - SQ.off) < 5.2 && u < r1 + 1 && u > r0 ? Math.min(1, (u - r0) / (r1 - r0)) * (SQ.roof - 0.9) * Math.min(1, (5.2 - Math.abs(off - SQ.off)) / 0.8) : 0;
  const dune = (off < mainOff(u) ? 1 : 0.35) * clear * edge * (3.2 + 2.6 * Math.sin(u * 0.085 + off * 0.11) + 1.4 * Math.sin(u * 0.21 - off * 0.17)) + (off < -48 ? (-48 - off) * 0.55 : 0); return Math.max(ramp, dune * swept * Math.min(1, (u - SQ.u0) / 8, (SQ.u1 - u) / 8));
};
export function litterSquare(k: TrackKit): void {
  const { u0, u1 } = SQ; sheet(k, u0, u1, -64, -11, 56, 53, sandY, { mat: 'sand' }); const pts = along(u0, u1, 0, 0, 10).map((p) => ({ p }));
  k.sweep(pts, [[-11, 0], [-11, BED]], { mat: 'tunnel', step: 6, uvRot: 90 }); k.sweep(pts, [[-11, BED], [EDGE, BED]], { mat: 'ballast', step: 6 }); k.sweep(pts, [[EDGE, BED], [EDGE, 12], [EDGE - 7.5, TOP]], { mat: 'ghost', surf: 'slick', step: 6, uvRot: 90 }); k.sweep(pts, [[EDGE - 7.5, TOP], [2, 22], [-14, 27], [-44, 28], [-60, 20], [-64, 6], [-64, -1]], { mat: 'ghost', step: 6, uvRot: 90 }); k.deco(() => { rails(k, u0, u1); });
  for (const [u, s] of [[u0, 1], [u1, -1]]) onLine(k, u, () => { block(k, 25, 66, -1, 28, s > 0 ? -1.5 : 0, s > 0 ? 0 : 1.5, { mat: 'ghost', world: false }); blockBut(k, -24, 25, TOP, 28, s > 0 ? -1.5 : 0, s > 0 ? 0 : 1.5, { mat: 'ghost', world: false, surf: 'slick' }, { y0: -0.06 }); });
  k.road([line(SQ.wagon - 38, SQ.off, 0), line(SQ.wagon - 17.3, SQ.off, SQ.roof)].map((p) => ({ p, w: 4.4 })), { mat: 'boards', thick: 0.35, side: 'wood', straight: true, step: 4 });
  // old number nine
  onLine(k, SQ.wagon, () => k.group({ at: [-SQ.off, 0, 0] }, () => {
    k.box(9.6, SQ.roof + 0.6, 34, { mat: 'rust', at: [0, -1, 0], surf: 'slick', solid: true }); k.box(10.4, 0.5, 35, { mat: 'boards', at: [0, SQ.roof - 0.5, 0] }); k.deco(() => { for (const x of [-4.85, 4.85]) for (let j = 0; j < 5; j++) k.box(0.2, 2.2, 4.4, { ...P('#2b2d4e'), at: [x, 1.9, -13 + j * 6.5] }); });
  }));
}

// ------------------------------------------------------------------------------------------------ the rats' way, below

/** The rats' cable: starts right where the platform ends, a paw's breadth below its edge, follows the foot of the walkway, slips under train A and comes out beyond train B. */
export const CABLE = (): V3[] => [[-39.1, -0.55, -100.6], [-39.1, -1.3, -105], [-39.1, -2.7, -112], ...along(120, 284, -9.2, BED + 1.1, 11), line(296, -7.6, BED + 0.8), line(308, -4, BED + 0.45), line(320, -1, BED + 0.4), [AX2, BED + 0.4, -328], [AX2, BED + 0.4, -350], [AX2, BED + 0.4, -372], [6.6, BED + 0.4, -385], [10.5, BED + 0.4, -396], [17.5, BED + 0.4, -404.5], [26.5, BED + 0.5, -409], [36, BED + 0.8, -410]];
export function ratRun(k: TrackKit): void { k.rail(CABLE(), { mat: 'gloss', tint: '#ffb52e', r: 0.3, sides: 7 }); k.deco(() => { for (let u = 126; u < 290; u += 10) onLine(k, u, () => k.box(1.9, 0.35, 0.5, { mat: 'steel', tint: '#8f97ad', at: [10, BED + 0.8, 0] })); }); }

/** The canyon: a walkway between the two trains, from the start portal to the junction, where it dips down to the rats. Whoever misses the leap from roof to roof lands here and races on. */
export const CAN = { u1: uz(-378), len: 17, w: 2.75 }, DRIFTS = [206, 240, 274];
export function canyon(k: TrackKit): void {
  const w = CAN.w, a = along(-60, CAN.u1, CANYON, 0, 10).map((p) => ({ p })), b = [line(CAN.u1, CANYON, 0), line(CAN.u1 + CAN.len, CANYON, BED)].map((p) => ({ p }));
  for (const [pts, straight] of [[a, false], [b, true]] as const) { k.sweep(pts, [[-w, 0], [w, 0]], { mat: 'walk', step: 5, straight }); k.sweep(pts, [[w, 0], [w, BED]], { mat: 'tunnel', step: 6, straight, uvRot: 90, uvAt: [2, 0] }); { const side: [number, number][] = [[-w, BED], [-w, 0]], o = { mat: 'tunnel', step: 6, straight, uvRot: 90, uvAt: [2, 0] as [number, number] }; if (straight) { k.sweep(pts, side, { ...o, only: 'collision' }); k.sweep(pts, side.map(([x, y]) => [x + 0.06, y]), { ...o, only: 'visual' }); } else k.sweep(pts, side, o); } /* at the kink the ramp's side hides behind the canyon's */ for (const x of [-1, 1]) k.sweep(pts, x < 0 ? [[-w, 0.03], [-w + 0.5, 0.03]] : [[w - 0.5, 0.03], [w, 0.03]], { ...P(YELLOW), solid: false, step: 5, straight }); }
  k.sweep(along(-66, CAN.u1, CANYON, BED + 0.2, 10).map((p) => ({ p })), [[-w + 0.3, 0], [w - 0.3, 0]], { mat: '', only: 'collision', surf: 'kill', step: 6 }); // it is hollow, open at the end under the street, and a train can press somebody in through its side
  // sand from Litter Square has drifted in: hop over the three drifts, or wade through
  for (const u of DRIFTS) k.sweep(along(u - 6.5, u + 6.5, CANYON, (x) => 0.04 + 1.3 * Math.cos((((x - u) / 6.5) * Math.PI) / 2) ** 2, 1.3).map((p) => ({ p })), [[-w, 0], [w, 0]], { mat: 'sand', surf: { type: 'rough', foot: 'grass' }, step: 1.3 });
}
