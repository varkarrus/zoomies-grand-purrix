// CURSE YOU LATER: what is new to drive on. The sand that runs against you and the gold beside it, the east wall, the head that turns, the hole in the wall, the priests' passage, the raft of yarn.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { ballOfYarn } from './tomb_curse.ts';
import * as G from './tomb_goddess.ts';
import * as I from './tomb_halls.ts';
import { CREAM, paint, torch } from './tomb_look.ts';
import * as B from './tomb_back_plan.ts';
import * as P from './tomb_plan.ts';

const { F, GOD, GLANCE, VAULT } = P;
const STICKY = { type: 'sticky', foot: 'metal' } as const;
const v3 = (p: { x: number; y: number; z: number }): V3 => [p.x, p.y, p.z];

// ------------------------------------------------------------------------------------------------ the slide, upwards

export function climb(k: TrackKit): Road {
  const open = (s: number): boolean => s > B.GAP[0] && s < B.GAP[1];
  const bed = I.slide(k, { open, left: 20, bed: (trough) => {
    const road = k.sweep(P.slidePts(), trough, { mat: 'slide', only: 'visual' }), fr = road.frames, n = 24;
    for (let i = 0; i < n; i++) { // the sand runs downhill, whichever way that is just there
      const a = Math.floor((i * (fr.length - 1)) / n), b = Math.floor(((i + 1) * (fr.length - 1)) / n), part = fr.slice(a, b + 1), mid = part[part.length >> 1], v = B.drift(mid.s);
      k.sweep(part.map((f) => ({ p: v3(f.pos), up: v3(f.up), w: f.w })), (f) => trough({ s: f.s + part[0].s }), { mat: 'slide', only: 'collision', step: 1.5, surf: { type: 'road', foot: 'sand', push: [mid.tan.x * v, mid.tan.y * v, mid.tan.z * v] } });
    }
    return road;
  } });
  k.wall([-13, 98.6], [-8, P.DOOR + 0.4], { mat: 'block', surf: 'slick', t: 1, h: 10, y: -3 }); // from the strip to the door: nobody meets the door post head-on
  return bed;
}

const BANK = [[0, 0], [4, 0], [5.4, 0.1], [7, 0.4], [9.4, 1.6], [11.2, 3.8], [12.1, 6.7]] as const, L = 173;
/** How high the slide's bank is, `x` out from its middle at the front's distance `s`: the same trough as in tomb_halls. */
function bank(x: number, s: number): number { let i = 1; while (i < BANK.length - 1 && BANK[i][0] < x) i++; const [a, b] = [BANK[i - 1], BANK[i]]; return P.mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])) * P.smooth((s - 2) / 26) * P.smooth((L - s) / 20); }

/** The strips: gold lies on the sloping banks like a ribbon, flat at both ends, and what is gold holds a cat. */
export function strips(k: TrackKit, bed: Road): Road[] {
  return B.STRIPS.map(({ from, to, m }) => {
    const fr = bed.frames.filter((f) => f.s >= from && f.s <= to).reverse(); // in driving order
    const pts = fr.map((f): P.Pt => {
      const u = P.smooth(Math.min(f.s - from, to - f.s) / 24), ax = P.mix(3.4, 9.2, u), bx = P.mix(8.6, 12.05, u), a = [ax, bank(ax, f.s) + 0.02], b = [bx, bank(bx, f.s) + 0.02], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const at = (q: 'x' | 'y' | 'z'): number => f.pos[q] + f.right[q] * m * (x + nx * 0.2) + f.up[q] * (y + ny * 0.2), up = (q: 'x' | 'y' | 'z'): number => f.right[q] * m * nx + f.up[q] * ny; return { p: [at('x'), at('y'), at('z')], up: [up('x'), up('y'), up('z')], w: l / 2 };
    });
    const road = k.sweep(pts, (f) => [[-f.w, 0], [f.w, 0]], { mat: 'sun', surf: STICKY, step: 1.5 });
    for (const s of [-1, 1]) k.sweep(pts, (f) => (s > 0 ? [[f.w - 0.5, 0.07], [f.w, 0.07], [f.w, -0.5]] : [[-f.w, -0.5], [-f.w, 0.07], [-f.w + 0.5, 0.07]]), { mat: 'goldEdge', step: 1.5, solid: false });
    k.sweep(pts, (f) => [[-f.w - 0.8, 0], [f.w + 0.8, 0]], { mat: 'sun', surf: STICKY, only: 'collision', step: 1.5 });
    return road;
  });
}

/** Where the balls roll: she lets them fall from under her chin, in at the door between her paws, down the middle of the slide, and at the bottom through a hole in the wall, for good. */
export function yarn(k: TrackKit): void {
  const { r, every, count, speed } = B.YARN, z = B.DRAIN.z, slide = k.curve(P.slidePts(), { step: 9 }).frames.filter((f) => f.s > 12 && f.s < 150).map((f): V3 => [f.pos.x - f.right.x * 3.2, f.pos.y - f.right.y * 3.2, f.pos.z - f.right.z * 3.2]); // always on the east side: the other one belongs to those who come off the upper strip, or out of the priests' passage
  const way = k.curve([[3.9, 25, 69], [3.9, 14, 69.4], [3.9, 3.4, 71], [3.9, 0, 77], [3.8, -0.7, 92], ...slide, [-6.4, F + 1.7, 215], [-9, F + 0.4, 226], [-12, F, z - 2.5], [-20, F, z], [-34, F, z]].map((p) => ({ p: p as V3 })), { step: 1 });
  const pos = way.frames.map((f) => f.pos), L = way.length, land = way.frames.find((f) => f.pos.z > 76)!.s, side = new Vector3(), Y = new Vector3(0, 1, 0), a = new Vector3(), period = Math.max(every * count, L / speed + 0.5);
  const place = (s: number, p: Vector3): number => { const x = (Math.max(0, Math.min(L - 0.01, s)) / L) * (pos.length - 1), j = Math.min(pos.length - 2, Math.floor(x)); p.lerpVectors(pos[j], pos[j + 1], x - j); return j; }, at = (t: number, i: number): number => ((((t + 4.3 /* or in every first lap one of them meets whoever comes off the lower strip */ + (i * period) / count) % period) + period) % period) * speed;
  for (let i = 0; i < count; i++) {
    k.mover(`yarn${i}`, { solid: false, hazard: { kind: 'squash', radius: r - 0.3 }, build: () => ballOfYarn(k, r), motion: (t, p, q) => { const s = at(t, i); if (s >= L) { p.set(0, F - 90, 80); q.identity(); return; } const j = place(s, p); side.set(pos[j + 1].z - pos[j].z, 0, pos[j].x - pos[j + 1].x).normalize(); q.setFromAxisAngle(side, s / r); p.y += r + 0.1; } });
    k.mover(`yarnShade${i}`, { solid: false, build: () => { k.cyl(3.5, 0.03, { mat: 'shade', at: [0, 0, 0], sides: 20 }); }, motion: (t, p, q) => { const s = at(t, i); if (s >= L) { p.set(0, F - 90, 80); q.identity(); return; } const j = place(s, p); if (s < land) { p.y = 0.12; q.identity(); return; } a.copy(pos[j + 1]).sub(pos[j]).normalize(); q.setFromUnitVectors(Y, a.multiplyScalar(-a.y).add(Y).normalize()); p.y += 0.24; } });
  }
  // behind the hole: a short passage into the dark
  const x0 = -15.4, w = B.DRAIN.w, h = B.DRAIN.h; k.box(26, 1.4, w, { mat: 'floor', at: [x0 - 13, F - 1.45, z], world: true }); for (const s of [-1, 1]) k.box(26, h + 1, 1.5, { mat: 'dark', at: [x0 - 13, F - 1, z + s * (w / 2 + 0.75)] }); k.box(26, 1.5, w + 3, { mat: 'dark', at: [x0 - 13, F + h, z] }); k.box(1.5, h, w, { mat: 'black', at: [x0 - 25.4, F, z] });
  k.blocker(1, h, w, { at: [x0 - 2, F, z] }); // for balls only
  k.deco(() => { k.box(0.4, 3, 12, paint(CREAM, [-12.1, F + h + 1.6, z])); }); k.sign({ at: [-11.86, F + h + 3.1, z], rot: 90, size: [11, 2.4], text: 'LOST YARN', fg: '#7a2a1c', font: 'serif' });
}

// ------------------------------------------------------------------------------------------------ over the goddess

/** The front's golden road on the other wall, and the wall that goes with it. */
export function eastWall(k: TrackKit): Road {
  const [z0, z1] = P.ROOM, c: [number, number][] = [[-8, VAULT - 0.05]]; for (let i = 1; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); c.push([-(8 + 14 * Math.sin(a)), VAULT - 14 + 14 * Math.cos(a)]); } for (const y of [-6, -22]) c.push([-22, y]); for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); c.push([-(8 + 14 * Math.cos(a)), F + 14.02 - 14 * Math.sin(a)]); }
  const plug: [number, number][] = [[23, F - 0.5], [23, F + 14]]; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); plug.push([8 + 14.2 * Math.cos(a), F + 14 - 14.2 * Math.sin(a)]); } plug.push([8, F - 0.5]);
  const pts = B.crownPts();
  k.group({ at: [B.OVER, 0, 0], scale: [-1, 1, 1] }, () => {
    k.sweep([{ p: [0, 0, z0 + 0.4] }, { p: [0, 0, z1 - 0.2] }], c.slice(0, 10), { mat: 'heaven', surf: 'slick', step: 8 }); k.sweep([{ p: [0, 0, z0 + 0.4] }, { p: [0, 0, z1 - 0.2] }], c.slice(9), { mat: 'reliefBlue', surf: 'slick', step: 8, uvRot: 270 }); k.extrude(plug, 0.7, { mat: 'gold', at: [0, 0, z0 + 0.4] });
    G.sunPath(k, pts, [[1, 14, 62], [-1, 98, 182]]);
  });
  return k.curve(pts.map(B.over), { step: 1 });
}

/** She turns her head on the last lap, and the road over her face turns with it. */
export function turningHead(k: TrackKit, build: () => void): void {
  const Y = new Vector3(0, 1, 0), face = P.profilePts().map((q): P.Pt => ({ p: [0, q.p[1] - F, GLANCE.z - q.p[2]], up: [0, q.up![1], -q.up![2]], w: q.w })); face.unshift({ p: [0, face[0].p[1], 0.4], up: [0, 1, 0], w: 4.8 });
  k.mover('head', { motion: (_t, p, q, c) => { p.set(GLANCE.x, F, GLANCE.z); q.setFromAxisAngle(Y, Math.PI + GLANCE.a + B.TURN * B.turned(c)); }, build: () => {
    k.group({ at: [0, 0, GLANCE.z - GOD[1]] }, build);
    k.sweep(face, (f) => [[-f.w, 0.16], [0, 0.16], [f.w, 0.16]], { mat: 'sun', surf: STICKY, step: 1 }); k.sweep(face, (f) => [[f.w, 0.1], [f.w, -0.7], [-f.w, -0.7], [-f.w, 0.1]], { mat: 'gold', surf: 'slick', step: 1, smooth: false });
    const L = k.curve(face, { step: 1 }).length, g = (s: number): number => P.smooth((s - 5) / 9) * P.smooth((L - s) / 9);
    /** How far the rim has to go down, `x` from the middle, to stand on the ridge of her head as `goddess` sweeps it: there was room for a cat between the two, and from there in under the road. */
    const down = (s: number, x: number): number => { const t = (s - 5.6) / 52, W = P.mix(12.4, 4.9, P.smooth((t - 0.2) / 0.55)), D = P.mix(14, 2.6, P.smooth((t - 0.25) / 0.7)); return x < W ? Math.max(-4, -0.9 - D + D * (1 - (x / W) ** 2) ** 0.25) : -0.5; };
    for (const s of [-1, 1]) {
      k.sweep(face, (f) => (s > 0 ? [[f.w - 0.75, 0.24], [f.w, 0.26], [f.w + 0.02, -0.5]] : [[-f.w - 0.02, -0.5], [-f.w, 0.26], [-f.w + 0.75, 0.24]]), { mat: 'goldEdge', step: 1, solid: false }); k.sweep(face, (f) => (s > 0 ? [[f.w, 0.16], [f.w + 1.3, 0.16]] : [[-f.w - 1.3, 0.16], [-f.w, 0.16]]), { mat: 'sun', surf: STICKY, only: 'collision', step: 1 });
      const rim = (f: { w: number; s: number }): [number, number][] => { const u = Math.max(0.05, g(f.s)), q = ([[0.1, 0.12], [0.5, 0.5], [0.95, 1.5], [1.5, 1.7], [1.95, 1.3], [2.05, -0.5]] as const).map(([d, h]): [number, number] => [s * (f.w + d * u), h * u]); return s > 0 ? q : q.reverse(); }; k.sweep(face, rim, { mat: 'gold', step: 1, solid: false });
      k.sweep(face, (f) => { const x = f.w + 0.7 + 0.6 * (1 - g(f.s)), h = 3.8 * g(f.s) - 0.4, q: [number, number][] = [[s * x, -0.5], [s * x, h], [s * (x + 1), h], [s * (x + 1), down(f.s, x + 1)]]; return s > 0 ? q : q.reverse(); }, { mat: 'gold', surf: 'slick', only: 'collision', step: 1, smooth: false });
    }
  } });
  // the joint: a golden disc on the crown of her head, on which it all turns
  k.cyl(6.2, 0.5, { mat: 'sun', at: [GLANCE.x, P.HEAD - 0.28, GLANCE.z], sides: 40, surf: STICKY }); k.torus(6.2, 0.3, { mat: 'goldEdge', at: [GLANCE.x, P.HEAD + 0.05, GLANCE.z], rot: [90, 0, 0], seg: 40, sides: 6, solid: false });
}

/** Laps one and two: from the balcony by way of a hole in the wall. It was a very small hole when they put the scaffolding up. */
export function breach(k: TrackKit): void {
  const { z, w, y, h } = B.BREACH, spill = B.spillPts(), way = k.curve(spill, { step: 1 });
  // the rest of the wall round the hole, broken; and what came down
  k.deco(() => { for (let i = 0; i < 22; i++) { const t = (i / 22) * Math.PI * 2, s = k.rng.range(2.2, 3.6), oz = Math.sign(Math.cos(t)) * Math.min(1, Math.abs(Math.cos(t)) * 1.3) * (w / 2 + 0.3), oy = Math.sign(Math.sin(t)) * Math.min(1, Math.abs(Math.sin(t)) * 1.3) * (h / 2 + 0.3); k.box(3.4 + (i % 7) * 0.13, s, s, { mat: 'block', at: [-32.5, F + y + h / 2 + oy - s / 2, z + oz], rot: [i * 37, 0, 0] }); } });
  for (const s of [60, 82, 100]) { const f = way.at(s), H = f.pos.y - 0.7 - F; k.cyl(1.1, H, { mat: 'column', at: [f.pos.x, F, f.pos.z], sides: 12 }); }
  for (const s of [-1, 1]) k.sweep(spill.slice(2, -2), (f) => [[s * (f.w + 0.25), -0.5], [s * (f.w + 0.25), 3]], { mat: 'gold', surf: 'slick', only: 'collision', step: 1.5 }); // higher than it looks: from here one falls into the middle of the hall, off every road
  for (const s of [-1, 1]) k.sweep(spill.slice(2, -1), (f) => (s > 0 ? [[f.w - 0.1, -0.5], [f.w - 0.1, 0.55], [f.w + 0.6, 0.55], [f.w + 0.6, -0.8]] : [[-f.w - 0.6, -0.8], [-f.w - 0.6, 0.55], [-f.w + 0.1, 0.55], [-f.w + 0.1, -0.5]]), { mat: 'gold', surf: 'slick', step: 1.5, smooth: false, caps: true });
}

// ------------------------------------------------------------------------------------------------ the priests' passage

/** The other window. For two laps it is shut. */
export function loft(k: TrackKit): Road {
  const pts = B.loftPts(), z0 = P.ROOM[0], h = 11, road = k.road(pts, { mat: 'sunFlat', thick: 0.6, side: 'gold', step: 2 });
  const tube = pts.filter((q) => q.p[2] < z0 + 1 && q.p[2] > 199); tube[0] = { ...tube[0], p: [B.SILL, B.LOFT, z0 + 0.4], w: 6.4 }; tube.push({ p: [-31.2, B.LOFT - 7.7, 199], w: 5 });
  for (const s of [-1, 1]) { k.sweep(tube, (f) => { const x = f.w + 0.3; return s > 0 ? [[x, -0.7], [x, 7]] : [[-x, 7], [-x, -0.7]]; }, { mat: 'loft', surf: 'slick', step: 3, uvRot: s > 0 ? 90 : 270 }); k.sweep(tube, (f) => (s > 0 ? [[f.w - 0.5, 0.05], [f.w, 0.05]] : [[-f.w, 0.05], [-f.w + 0.5, 0.05]]), { mat: 'goldEdge', step: 3, solid: false }); }
  k.sweep(tube, (f) => { const x = f.w + 0.3; return [[x, 7], [x * 0.75, 9.4], [0, h], [-x * 0.75, 9.4], [-x, 7]].map(([a, b]): [number, number] => [a, b]); }, { mat: 'heaven', surf: 'slick', step: 3 });
  // where it breaks through into the slide
  for (const [p, q] of [[[-36.9, 200], [-36.9, 192.4]], [[-20.8, 206.6], [-25.9, 200]]] as [[number, number], [number, number]][]) k.wall(p, q, { mat: 'loft', surf: 'slick', t: 1.2, h: 30, y: -38 });
  k.box(16, 5, 1, { mat: 'loft', surf: 'slick', at: [-31, -13, 198.7] }); k.wall([-46.6, 204], [-46.6, 146], { mat: 'loft', surf: 'slick', t: 1, h: 36, y: -38 }); k.box(24, 1, 62, { mat: 'dark', at: [-35, -4, 174] }); // and what stands behind the seams
  const fr = k.curve(P.slidePts(), { step: 1 }).frames, [g0, g1] = B.GAP, part = (a: number, b: number): P.Pt[] => fr.filter((q) => q.s >= a && q.s <= b).map((q) => ({ p: v3(q.pos), up: v3(q.up), w: 12 + 5 * P.smooth((q.s - g0) / 15) })), whole = part(g0 - 1, g1 + 1);
  k.sweep(whole, (q) => [[11.9, 6.3], [q.w, 6.6]], { mat: 'slide', surf: { type: 'road', foot: 'sand' }, step: 1.5 }); k.sweep(whole, (q) => [[q.w, 19], [5.9, 15.9]], { mat: 'heaven', surf: 'slick', step: 3 }); k.sweep(part(g0 - 1, g0 + 17), (q) => [[q.w, 6.4], [q.w, 19.2]], { mat: 'vaultWall', surf: 'slick', step: 2, uvRot: 90 });
  // the sill sticks out over the chamber; its front goes down flush, so that whoever arrives too low gets hold of it
  k.box(14, 1.4, 11, { mat: 'hallway', at: [B.SILL + 0.4, B.LOFT - 1.5, z0 + 5.4], world: true }); k.extrude([[0, B.LOFT - 12], [0, B.LOFT - 1.5], [-10.9, B.LOFT - 1.5], [-10.9, B.LOFT - 6]], 13, { mat: 'block', at: [B.SILL + 0.4, 0, z0], rot: [0, 90, 0] });
  k.box(17, 2.1, 3, { mat: 'relief', at: [B.SILL, B.LOFT - 2.1, z0 - 1.5], world: true });
  const f = k.curve(pts, { step: 1 }); for (const s of [40, 90, 140, 190]) { const q = f.at(s); torch(k, [q.pos.x + q.right.x * (q.w + 0.2), q.pos.y + 5.4, q.pos.z + q.right.z * (q.w + 0.2)], (Math.atan2(-q.right.x, -q.right.z) * 180) / Math.PI, { r: 24, i: 1.2 }); }
  // the shutter goes up when she looks at it
  k.mover('shutter', { motion: (_t, p, q, c) => { p.set(B.SILL, B.LOFT + 13.5 * (c.finalT < 0 ? 0 : P.smooth((c.finalT - 0.6) / 1.8)), z0 + 0.9); q.identity(); }, build: () => {
    k.box(14.4, 12.6, 1, { mat: 'relief', surf: 'slick', at: [0, -0.1, 0] }); k.deco(() => { for (const y of [0.4, 11.4]) k.box(14.6, 0.8, 1.3, { mat: 'gold', at: [0, y, 0] }); k.box(12, 3.6, 0.3, paint(CREAM, [0, 4.4, 0.6])); }); k.sign({ at: [0, 6.2, 0.8], size: [11.4, 3.2], text: 'CLOSED\nFOR ETERNITY', fg: '#7a2a1c', font: 'serif' });
  } });
  return road;
}

// ------------------------------------------------------------------------------------------------ the raft of yarn

/** All the yarn she ever lost turns up in the well, one ball behind the other, and rolls along under whoever is quick enough. */
export function raft(k: TrackKit): void {
  const { x, z0, z1, r, gap, speed, top } = B.RAFT, n = Math.round((z1 - z0 + 16) / gap), L = n * gap, Y = top - r, X1 = new Vector3(1, 0, 0), zig = (i: number): number => (i & 1 ? 1.1 : -1.1);
  const at = (t: number, i: number): number => ((((t * speed + i * gap) % L) + L) % L) - 8, high = (d: number): number => Y - 11 * (1 - P.smooth((d + 8) / 9)) - 11 * P.smooth((d - (z1 - z0) + 1) / 9);
  for (let i = 0; i < n; i++) {
    k.mover(`raft${i}`, { solid: false, build: () => ballOfYarn(k, r), motion: (t, p, q) => { const d = at(t, i); p.set(x + zig(i), high(d), z0 + d); q.setFromAxisAngle(X1, d / r); } });
    k.mover(`raftTop${i}`, { motion: (t, p, q) => { const d = at(t, i); p.set(x + zig(i), high(d) + r, z0 + d); q.identity(); }, build: () => { k.lathe([[r * 1.12, -1.5], [r * 0.78, -0.75], [2, -0.12], [0, 0]], { mat: 'yarnStone', only: 'collision', sides: 14, surf: { type: 'road', foot: 'cloth' } }); } });
  }
  // an apron up to the sill, for whoever was in the air when it was time to leap from the last ball
  k.sweep([[292.6, F + 0.5], [298.2, F + 3.7], [300.8, F + 3.74]].map(([z, y]) => ({ p: [x, y, z] as V3 })), () => [[-9.4, -0.4], [-9.4, 0], [6, 0], [6, -0.4]], { mat: 'gold', surf: { type: 'road', foot: 'stone' }, step: 6, caps: true });
  k.wall([x + 9.4, 288.6], [x + 5.2, 299.6], { mat: 'relief', surf: 'slick', t: 0.8, h: 11, y: F - 2 }); // and a wing that leads those who come wide back to the door
  k.deco(() => k.box(0.4, 2.6, 0.16, { mat: 'gold', at: [-60.2, F - 0.3, 221.64] })); // on the end of the bank that one now drives towards
  // they come out from under the landing and go home under the sill
  k.deco(() => { for (const [z, s] of [[238.35, 1], [296.35, -1]] as const) { k.box(12.6, 9, 0.3, { mat: 'black', at: [x, F - 9.4, z] }); for (const e of [-1, 1]) k.box(1, 9.1, 0.7, { mat: 'gold', at: [x + e * 6.6, F - 9.4, z + s * 0.1] }); k.box(14.2, 1, 0.8, { mat: 'gold', at: [x, F - 0.95, z + s * 0.1] }); } });
}
