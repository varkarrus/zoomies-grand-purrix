// Dream architecture for PURRSPECTIVE. Clean blocks, round-headed windows, domes, slender towers, and cat ears on everything that has a top.
// Everything stands on y = 0 of the current group and faces its +z. Only the big blocks are solid; whatever sticks out of a wall is scenery.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import type { Pastel } from './purrspective_look.ts';

type P2 = [number, number];
/** Half a circle from right to left over the top. */
export const arc = (r: number, x: number, y: number, n = 8): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = (Math.PI * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
/** Outline of a round-headed opening, from the bottom right round to the bottom left. */
const portal = (w: number, h: number, n: number, y0 = 0): P2[] => [[w / 2, y0], ...arc(w / 2, 0, Math.max(y0 + 0.01, h - w / 2), n), [-w / 2, y0]];

/** A plate in front of a wall: a convex outline, `d` thick, open at the back, where nobody looks. */
export function plate(P: P2[], d: number): Shape {
  const s = G.shape(), n = P.length; P.forEach(([x, y]) => G.vert(s, x, y, d, 0, 0, 1, x, y)); for (let i = 1; i < n - 1; i++) s.i.push(0, i, i + 1); rim(s, P, 0, d, 1); return s;
}
/** The same without its sides: for panes and whatever else lies flat on a wall. */
export function pane(P: P2[], d: number): Shape { const s = G.shape(); P.forEach(([x, y]) => G.vert(s, x, y, d, 0, 0, 1, x, y)); for (let i = 1; i < P.length - 1; i++) s.i.push(0, i, i + 1); return s; }
/** How many pieces a round head is made of. */
const bow = (w: number): number => (w > 3 ? 10 : w > 1.6 ? 8 : 6);
/** The narrow side of an outline between two depths; q = -1 looks inward. `open` = not along the last edge. */
function rim(s: Shape, P: P2[], z0: number, z1: number, q: 1 | -1, open = false): void { P.forEach((a, i) => { if (open && i === P.length - 1) return; const b = P[(i + 1) % P.length]; if (q > 0) G.quad(s, [a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1]); else G.quad(s, [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], [a[0], a[1], z1]); }); }
/** A frame around an opening `w` x `h`: `t` wide, `d` proud of the wall. */
export function band(w: number, h: number, t: number, d: number, n: number): Shape {
  const s = G.shape(), I = portal(w, h, n), O = portal(w + t * 2, h + t, n); for (let i = 1; i < I.length; i++) { const [a, b, c, e] = [I[i - 1], O[i - 1], O[i], I[i]]; G.quad(s, [a[0], a[1], d], [b[0], b[1], d], [c[0], c[1], d], [e[0], e[1], d]); }
  rim(s, O, 0, d, 1, true); rim(s, I, 0, d, -1, true); return s;
}

/** Two pointed ears, `gap` apart, pink inside. The skyline of this place is made of them. */
export function ears(k: TrackKit, at: V3, size: number, gap: number, mat: string, inner = 'roseW', foot = 0): void {
  k.deco(() => { for (const q of [-1, 1]) k.group({ at: [at[0] + q * gap * 0.5, at[1], at[2]], rot: [0, q * 14, q * -11] }, () => {
    k.cone(size * 0.5, size * 1.04, { mat, scale: [1, 1, 0.62], sides: size > 1.2 ? 14 : 8 }); if (inner !== mat && size > 0.5) k.cone(size * 0.32, size * 0.8, { mat: inner, at: [0, foot, size * 0.115], scale: [1, 1, 0.62], sides: 8 });
  }); });
}
/** Half a ball with ears on a ring. `sleep` = it has a face, and its eyes are closed. */
export function dome(k: TrackKit, at: V3, r: number, mat: string, o: { squash?: number; solid?: boolean; sleep?: boolean; ring?: string; far?: boolean } = {}): void {
  const q = o.squash ?? 1; k.ball(r, { mat, at, part: 0.5, squash: q, seg: r > 1.5 && !o.far ? 26 : 18, solid: o.solid }); ears(k, [at[0], at[1] + r * q * 0.7, at[2]], r * 0.66, r * 1.02, mat, mat.startsWith('rose') ? 'milkW' : 'roseW');
  k.deco(() => { if (o.ring) k.torus(r, r * 0.07, { mat: o.ring, at, seg: 28, sides: 6 }); if (o.sleep) sleepy(k, [at[0], at[1] + r * q * 0.36, at[2]], r); });
}
/** Closed eyes, a nose and whiskers on a ball of radius `r`, a little above its middle. */
export function sleepy(k: TrackKit, at: V3, r: number): void {
  for (const q of [-1, 1]) { k.group({ at, rot: [0, q * 27, 0] }, () => k.torus(r * 0.17, r * 0.028, { mat: 'dusk', at: [0, r * 0.1, r * 0.925], rot: [82, 0, 0], arc: 180, seg: 10, sides: 5, scale: [1, 1, 0.8] })); for (const j of [0, 1]) k.group({ at, rot: [0, q * 52, 0] }, () => k.cyl(r * 0.014, r * 0.5, { mat: 'dusk', at: [0, r * (-0.06 - j * 0.12), r * 0.96], rot: [0, 0, q * (j * 14 - 94)], sides: 4 })); }
  k.ball(r * 0.075, { mat: 'roseW', at: [at[0], at[1] - r * 0.04, at[2] + r * 0.95], seg: 8, squash: 0.7 });
}

/** A wall with round-headed openings down to the ground: `at` = centre, `w` = width, `h` = height at the crown. `peaks` = cat ears along the top. */
export function arcade(k: TrackKit, W: number, H: number, depth: number, open: { at: number; w: number; h: number }[], o: { mat: string; peaks?: number; solid?: boolean; trim?: string }): void {
  const P: P2[] = [[-W / 2, 0], [-W / 2, H]];
  if (o.peaks) { const n = Math.max(1, Math.round(W / (o.peaks * 4))), s = W / n; for (let i = 0; i < n; i++) { const x = -W / 2 + s * i, e = o.peaks; P.push([x + e * 0.15, H + e], [x + e * 1.1, H], [x + s - e * 1.1, H], [x + s - e * 0.15, H + e]); if (i < n - 1) P.push([x + s, H]); } }
  const seg = (q: { w: number }): number => Math.min(28, Math.max(14, Math.round(q.w * 1.4))); P.push([W / 2, H], [W / 2, 0]); for (const q of [...open].sort((a, b) => b.at - a.at)) P.push([q.at + q.w / 2, 0], ...arc(q.w / 2, q.at, Math.max(0.01, q.h - q.w / 2), seg(q)), [q.at - q.w / 2, 0]);
  k.extrude(P, depth, { mat: o.mat, solid: o.solid });
  if (o.trim) k.deco(() => { const t = Math.min(0.9, W * 0.012 + 0.35); for (const q of open) for (const f of [0, 180]) k.group({ at: [q.at, 0, 0], rot: f }, () => k.add(band(q.w, q.h, t, 0.22, seg(q)), { mat: o.trim!, at: [0, 0, depth / 2] })); k.box(W + 0.5, 0.5, depth + 0.5, { mat: o.trim!, at: [0, H - 0.9, 0] }); });
}
/** Dark round-headed window or door, a hair proud of the wall it sits on. */
export const opening = (k: TrackKit, at: V3, w: number, h: number, rot = 0, mat = 'dark'): void => { k.add(pane(portal(w, h, bow(w)), 0.06), { mat, at, rot, solid: false }); };

/** Panes that are dark by day. On the last lap somebody comes home and lights the lamps (see `evening`). */
export interface Pane { p: V3; r: V3; u: V3; n: V3; w: number; h: number }
export const PANES: Pane[] = [];
export interface Win { frame?: string; lit?: boolean; cat?: boolean; box?: string; balcony?: string; bare?: boolean }
/** A window set into a frame, with whatever people put there: a sill, flowers, a balcony, themselves. */
export function win(k: TrackKit, at: V3, w: number, h: number, o: Win = {}): void {
  const f = o.frame ?? 'milkW', t = Math.min(0.26, w * 0.2);
  k.group({ at }, () => k.deco(() => {
    if (!o.lit && !o.cat) { const p = k.toWorld([0, 0, 0.05]), to = (x: number, y: number, z: number): V3 => { const q = k.toWorld([x, y, 0.05 + z]); return [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; }; PANES.push({ p, r: to(1, 0, 0), u: to(0, 1, 0), n: to(0, 0, 1), w, h }); }
    k.add(pane(portal(w, h, bow(w)), 0.03), { mat: o.lit ? 'lit' : 'dark' }); k.add(band(w, h, t, 0.16, bow(w)), { mat: f }); if (!o.bare) k.box(w + t * 2 + 0.3, 0.16, 0.42, { mat: f, at: [0, -0.16, 0.18] });
    if (o.cat) looker(k, [0, 0, 0.05], w * 0.62);
    if (o.box) { k.box(w + 0.35, 0.34, 0.42, { mat: 'peachW', at: [0, -0.16, 0.5] }); for (let i = 0; i < 4; i++) k.ball(0.23, { mat: o.box, at: [(i / 3 - 0.5) * w, 0.28 + (i % 2) * 0.08, 0.52], seg: 8 }); }
    if (o.balcony) balcony(k, [0, -0.1, 0], w + 1, 0.95, o.balcony);
  }));
}
/** Somebody who only wants to see who is passing: head and shoulders of a cat in a window. */
export function looker(k: TrackKit, at: V3, w: number): void {
  const r = w * 0.36; k.group({ at }, () => { k.add(pane([[r * 1.25, 0], [r * 1.05, r * 0.7], [0, r * 1.2], [-r * 1.05, r * 0.7], [-r * 1.25, 0]], 0.02), { mat: 'dusk' }); k.add(pane(Array.from({ length: 12 }, (_, i): P2 => [Math.cos(i * 0.5236) * r, r * 1.7 + Math.sin(i * 0.5236) * r * 0.86]), 0.04), { mat: 'dusk' });
    for (const q of [-1, 1]) { k.add(pane(q > 0 ? [[r * 0.95, r * 1.9], [r * 0.86, r * 3], [r * 0.2, r * 2.45]] : [[-r * 0.2, r * 2.45], [-r * 0.86, r * 3], [-r * 0.95, r * 1.9]], 0.04), { mat: 'dusk' }); k.add(pane(Array.from({ length: 7 }, (_, i): P2 => [q * r * 0.4 + Math.cos(i * 0.8976) * r * 0.17, r * 1.75 + Math.sin(i * 0.8976) * r * 0.2]), 0.07), { mat: 'lit' }); } });
}
/** A slab with a row of little posts and a rail, round at the front. */
export function balcony(k: TrackKit, at: V3, w: number, d: number, mat: string): void {
  k.group({ at }, () => k.deco(() => {
    const n = 9, P = (r: number): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = (i / n) * Math.PI; return [Math.cos(a) * w * 0.5 * r, Math.sin(a) ** 0.7 * d * r]; }); k.extrude([...P(1)], 0.2, { mat, rot: [90, 0, 0], at: [0, -0.1, 0] }); k.extrude([...P(0.62)], 0.4, { mat, rot: [90, 0, 0], at: [0, -0.35, 0] });
    P(0.93).forEach(([x, z]) => k.cyl(0.05, 0.62, { mat, at: [x, 0, z], sides: 4, open: true })); k.tube(P(0.93).map(([x, z]): V3 => [x, 0.66, z]), 0.075, { mat, sides: 5, straight: true, step: 0.3 });
  }));
}
/** Rows of windows on a wall `w` wide and `h` high (standing at z = 0, facing +z), starting `y0` above its foot. A few are lit, in a few somebody sits. */
export function facade(k: TrackKit, w: number, h: number, cols: number, rows: number, dw: number, dh: number, y0: number): void {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const at: V3 = [((i + 0.5) / cols - 0.5) * w, y0 + ((h - y0) * j) / rows, 0]; const r = k.rng.next(); win(k, at, dw, dh, { lit: r < 0.12, cat: r > 0.93 }); }
}
/** A round window with ears. */
export function catWindow(k: TrackKit, at: V3, r: number, mat = 'dark', frame = 'milkW'): void {
  k.deco(() => { for (const [q, m, d] of [[1.16, frame, 0.1], [1, mat, 0.16]] as const) { k.cyl(r * q, d, { mat: m, at, rot: [90, 0, 0], sides: 32 }); for (const e of [-1, 1]) k.extrude(e > 0 ? [[0.16 * r * q, 0], [0.96 * r * q, 0], [0.7 * r * q, 1.02 * r * q]] : [[-0.96 * r * q, 0], [-0.16 * r * q, 0], [-0.7 * r * q, 1.02 * r * q]], d, { mat: m, at: [at[0], at[1] + r * 0.58, at[2] + d / 2] }); } });
}
/** A flight of real steps, one closed block under a zigzag. Rises along +x, `w` wide along z; as decoration. */
export function steps(k: TrackKit, run: number, rise: number, w: number, n: number, mat: string, o: { at?: V3; rot?: number; hang?: number } = {}): void {
  const P: P2[] = [[0, 0]]; for (let i = 0; i < n; i++) P.push([(run * i) / n, (rise * (i + 1)) / n], [(run * (i + 1)) / n, (rise * (i + 1)) / n]); if (o.hang) P.push([run, rise - o.hang], [o.hang * (run / rise) * 0.9, 0]); else P.push([run, 0]);
  k.extrude(P, w, { mat, at: o.at, rot: o.rot, solid: false });
}
/** A front door with steps, a canopy with ears, and, like every door here, a cat flap. */
export function door(k: TrackKit, at: V3, w: number, h: number, mat: string, o: { frame?: string; canopy?: string } = {}): void {
  k.group({ at }, () => k.deco(() => {
    k.add(plate(portal(w, h, 10), 0.05), { mat }); k.add(band(w, h, 0.24, 0.2, 10), { mat: o.frame ?? 'milkW' }); k.add(plate(portal(w * 0.4, w * 0.42, 6), 0.1), { mat: 'dusk', at: [0, 0.14, 0] }); k.ball(0.09, { mat: 'sand', at: [w * 0.3, h * 0.45, 0.1], seg: 6 });
    k.box(w + 1.1, 0.16, 1.1, { mat: o.frame ?? 'milkW', at: [0, 0, 0.55] }); if (o.canopy) { k.extrude([[-w * 0.75, 0], [-w * 0.72, 0.62], [-w * 0.28, 0.2], [w * 0.28, 0.2], [w * 0.72, 0.62], [w * 0.75, 0]], 1, { mat: o.canopy, at: [0, h + 0.35, 0.5] }); }
  }));
}
/** A chimney with ears; its smoke goes up, wherever that is for this house. */
export function chimney(k: TrackKit, at: V3, h: number, mat: string, smoke = true): void {
  k.group({ at }, () => k.deco(() => { k.box(0.7, h, 0.7, { mat }); k.box(0.95, 0.2, 0.95, { mat: 'milkW', at: [0, h - 0.2, 0] }); for (const q of [-1, 1]) k.cone(0.2, 0.42, { mat, at: [q * 0.24, h, 0], sides: 4, rot: 45 }); if (smoke) [[0.15, 0.7, 0.24], [0.4, 1.45, 0.36], [0.3, 2.45, 0.5], [0.75, 3.6, 0.38]].forEach(([x, y, r]) => k.ball(r, { mat: 'puff', at: [x, h + y, x * 0.4], seg: 10 })); }));
}
/** Washing on a line between two poles. It hangs toward the feet of whoever lives here. */
export function washing(k: TrackKit, a: V3, b: V3, h: number, n: number): void {
  k.deco(() => {
    const P = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h - 0.7 * 4 * u * (1 - u) * 0.5, a[2] + (b[2] - a[2]) * u], yaw = (Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180) / Math.PI, L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (const p of [a, b]) k.cyl(0.07, h, { mat: 'trunk', at: p, sides: 6 }); k.tube([0, 0.25, 0.5, 0.75, 1].map(P), 0.03, { mat: 'trunk', sides: 4 });
    for (let i = 0; i < n; i++) { const u = (i + 0.7) / (n + 0.4), p = P(u), w = Math.min(1.25, (L / n) * 0.72), t = i % 3, mat = (['milkW', 'roseW', 'skybW', 'sandW', 'mintW'] as const)[(i * 2 + n) % 5]; k.group({ at: [p[0], p[1], p[2]], rot: yaw }, () => { if (t === 0) k.box(w, 1.25, 0.05, { mat, at: [0, -1.27, 0] }); else if (t === 1) k.extrude([[-w / 2, 0], [-w / 2 - 0.2, -0.5], [-w * 0.32, -0.6], [-w * 0.32, -1.3], [w * 0.32, -1.3], [w * 0.32, -0.6], [w / 2 + 0.2, -0.5], [w / 2, 0]], 0.05, { mat }); else for (const q of [-1, 1]) k.extrude([[q * 0.12, 0], [q * 0.42, 0], [q * 0.42, -0.9], [q * 0.12, -0.75]], 0.05, { mat }); }); }
  });
}
/** A paper lantern on a post, or (hook) hanging from one. */
export function lamp(k: TrackKit, at: V3, h: number, mat = 'milkW'): void {
  k.group({ at }, () => k.deco(() => { k.cyl(0.32, 0.18, { mat, sides: 9 }); k.cyl(0.09, h, { mat, sides: 6, open: true }); k.cyl(0.3, 0.12, { mat, at: [0, h, 0], sides: 8 }); k.ball(0.46, { mat: 'lit', at: [0, h + 0.5, 0], seg: 16 }); for (const q of [-1, 1]) k.cone(0.15, 0.36, { mat, at: [q * 0.24, h + 0.82, 0], rot: [0, 0, q * -14], sides: 5 }); }));
}

export interface House { roof?: 'flat' | 'gable' | 'dome' | 'step' | 'court'; door?: boolean; rows?: number; trim?: Pastel; face?: boolean; far?: boolean }
const BLOOM = ['leafRose', 'leafMint', 'leafGold'] as const;
/** A clean block with a cornice, windows on all sides, and one of a few roofs. Slick walls, roofs to run on. `face` = its front looks back at you; `far` = too far away for details. */
export function house(k: TrackKit, w: number, d: number, h: number, mat: Pastel, o: House = {}): void {
  const roof = o.roof ?? 'flat', side = `${mat}W`, trim = o.trim ? `${o.trim}W` : 'milkW', R = k.rng, near = !o.far; k.box(w, h, d, { mat: side, top: mat });
  if (near) k.deco(() => { k.box(w + 0.3, 0.5, d + 0.3, { mat: 'milkW', at: [0, -0.05, 0] }); if (h > 6) k.box(w + 0.24, 0.22, d + 0.24, { mat: 'milkW', at: [0, h * 0.52, 0] }); });
  for (const [L, D, rot] of [[w, d, 0], [d, w, 90], [w, d, 180], [d, w, 270]] as const) k.group({ rot }, () => {
    if (o.face && rot === 0) { portrait(k, L, h, D / 2, trim); return; }
    const n = Math.max(1, Math.floor(L / 3.2)), rows = o.rows ?? Math.max(1, Math.floor(h / 3.4)), front = !!o.door && rot === 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const y = 1.15 + (j * (h - 1)) / rows, x = ((i + 0.5) / n - 0.5) * L; if (y + 1.8 > h - 0.4 || (front && j === 0 && Math.abs(x) < 1.7)) continue; if (!near) { opening(k, [x, y, D / 2], 0.95, 1.9); continue; }
      const q = R.next(); win(k, [x, y, D / 2], 0.92, 1.75, { frame: trim === side ? 'milkW' : trim, lit: q < 0.2, cat: q > 0.86, box: q > 0.5 && q < 0.66 ? BLOOM[Math.floor(q * 50) % 3] : undefined, balcony: j > 0 && q > 0.36 && q < 0.5 ? 'milkW' : undefined });
    }
    if (front) door(k, [0, 0, D / 2], 1.5, Math.min(2.9, h - 0.9), mat === 'rose' || mat === 'peach' ? 'skybW' : 'roseW', { canopy: trim });
  });
  if (roof === 'gable') {
    const rh = Math.min(w, d) * 0.46; k.prism(w + 1, rh, d + 1, { mat: o.trim ?? mat, at: [0, h, 0] }); if (!near) return;
    k.deco(() => { k.box(0.34, 0.26, d + 1.3, { mat: 'milkW', at: [0, h + rh - 0.14, 0] }); for (const q of [-1, 1]) { ears(k, [0, h + rh - 0.1, q * (d / 2 + 0.3)], 0.95, 1, o.trim ?? mat, 'milkW'); k.cyl(0.5, 0.1, { mat: 'dark', at: [0, h + rh * 0.36, q * (d / 2 + 0.52)], rot: [90, 0, 0], sides: 16 }); k.torus(0.55, 0.1, { mat: 'milkW', at: [0, h + rh * 0.36, q * (d / 2 + 0.56)], rot: [90, 0, 0], seg: 16, sides: 5 }); } });
    chimney(k, [w * 0.26, h + rh * 0.2, d * 0.2], rh * 0.72 + 0.5, side); return;
  }
  if (roof === 'dome') {
    const r = Math.min(w, d) * 0.4; k.box(w + 0.6, 0.5, d + 0.6, { mat: trim, top: mat, at: [0, h, 0] }); k.cyl(r * 1.05, 0.7, { mat: `${o.trim ?? mat}W`, at: [0, h + 0.5, 0], sides: 28 }); dome(k, [0, h + 1.2, 0], r, o.trim ?? mat, { ring: 'milkW', sleep: near });
    if (near) k.deco(() => { for (const a of [-1, 1]) for (const b of [-1, 1]) { k.ball(0.32, { mat: 'milkW', at: [a * w * 0.46, h + 0.75, b * d * 0.46], seg: 10 }); } }); return;
  }
  if (roof === 'step') {
    k.box(w * 0.66, h * 0.25, d * 0.66, { mat: side, top: mat, at: [0, h, 0] }); k.box(w * 0.36, h * 0.2, d * 0.36, { mat: side, top: mat, at: [0, h * 1.25, 0] }); ears(k, [0, h * 1.45, 0], w * 0.17, w * 0.24, mat);
    k.deco(() => { k.box(w + 0.35, 0.24, d + 0.35, { mat: trim, at: [0, h - 0.29, 0] }); k.box(w * 0.66 + 0.25, 0.2, d * 0.66 + 0.25, { mat: trim, at: [0, h * 1.25 - 0.25, 0] }); if (!near) return; for (const q of [0, 90, 180, 270]) k.group({ rot: q }, () => { const D = q % 180 ? w : d; steps(k, D * 0.16, h * 0.25, 1.1, 4, 'milkW', { at: [0, h, D * 0.49], rot: 90 }); opening(k, [0, h * 1.25, D * 0.18], 0.6, h * 0.16); }); }); return;
  }
  const b = 0.5, e = 0.7; for (const q of [-1, 1]) { k.box(w + b, e, b, { mat: trim, at: [0, h, q * (d / 2)] }); k.box(b, e, d - b, { mat: trim, at: [q * (w / 2), h, 0] }); }
  if (near) k.deco(() => { for (const x of [-1, 1]) for (const z of [-1, 1]) ears(k, [x * (w / 2), h + e - 0.05, z * (d / 2)], 0.6, 0.55, trim, 'roseW'); });
  if (roof === 'court') { k.box(w * 0.5, 0.06, d * 0.5, { mat: 'still', at: [0, h, 0], solid: false }); if (near) k.deco(() => { for (const q of [-1, 1]) { k.box(w * 0.5 + 0.5, 0.2, 0.25, { mat: 'milkW', at: [0, h, q * (d * 0.25 + 0.12)] }); k.box(0.25, 0.2, d * 0.5, { mat: 'milkW', at: [q * (w * 0.25 + 0.12), h, 0] }); pot(k, [q * w * 0.37, h, q * d * 0.36], 0.8, BLOOM[q > 0 ? 0 : 1]); } k.cyl(0.5, 0.05, { mat: 'leafMint', at: [w * 0.1, h + 0.07, -d * 0.08], arc: 320, sides: 12 }); }); return; }
  if (near) k.deco(() => { // somebody lives on the flat ones: a way up, plants, and the washing
    k.box(w * 0.3, 1.9, d * 0.3, { mat: side, top: mat, at: [-w * 0.27, h, -d * 0.27] }); k.box(w * 0.3 + 0.3, 0.2, d * 0.3 + 0.3, { mat: trim, at: [-w * 0.27, h + 1.9, -d * 0.27] }); opening(k, [-w * 0.27, h, -d * 0.12], 0.8, 1.5); pot(k, [w * 0.36, h, d * 0.34], 0.95, BLOOM[Math.floor(w) % 3]); pot(k, [w * 0.36, h, d * 0.1], 0.7, BLOOM[Math.floor(d) % 3]);
    washing(k, [w * 0.05, h, d * 0.3], [w * 0.05 + 0.01, h, -d * 0.38], 2, 3);
  });
}
/** The front of a house that looks back: round eyes, a nose for a canopy, and one comes in through the mouth. */
function portrait(k: TrackKit, L: number, h: number, z: number, trim: string): void {
  const r = Math.min(L * 0.13, h * 0.17), y = h * 0.62, w = Math.min(2, L * 0.24); k.deco(() => {
    for (const q of [-1, 1]) { const x = q * L * 0.24; k.cyl(r * 1.22, 0.14, { mat: 'milkW', at: [x, y, z], rot: [90, 0, 0], sides: 30 }); k.cyl(r, 0.2, { mat: 'lit', at: [x, y, z], rot: [90, 0, 0], sides: 30 }); k.cyl(r * 0.92, 0.24, { mat: 'dusk', at: [x, y, z], rot: [90, 0, 0], sides: 20, scale: [0.3, 1, 1] }); for (const j of [0, 1, 2]) k.cyl(0.05, L * 0.17, { mat: 'dusk', at: [q * L * 0.27, h * 0.33 - j * 0.42, z + 0.07], rot: [0, 0, q * (j * 8 - 98)], sides: 5 }); }
    k.extrude([[-w * 0.42, 0.55], [w * 0.42, 0.55], [0, 0]], 0.5, { mat: 'roseW', at: [0, h * 0.42, z + 0.1] }); k.box(w + 1, 0.16, 1.1, { mat: 'milkW', at: [0, 0, z + 0.5] }); k.add(plate(portal(w, h * 0.36, 10), 0.05), { mat: 'dusk', at: [0, 0, z] }); k.add(band(w, h * 0.36, 0.22, 0.2, 10), { mat: trim, at: [0, 0, z] }); k.box(w * 0.5, 0.05, 1.4, { mat: 'roseW', at: [0, 0.16, z + 0.75] });
  });
}
/** A plant in a pot with ears. */
export function pot(k: TrackKit, at: V3, s: number, leaf: string): void { k.group({ at, scale: s }, () => k.deco(() => { k.cyl(0.42, 0.62, { mat: 'peachW', r2: 0.52, sides: s > 1.4 ? 16 : 10 }); for (const q of [-1, 1]) k.cone(0.16, 0.3, { mat: 'peachW', at: [q * 0.4, 0.58, 0], sides: 4 }); k.ball(0.62, { mat: leaf, at: [0, 1.15, 0], seg: s > 1.4 ? 20 : s > 0.96 ? 16 : 12, squash: 1.05 }); })); }

/** Slender round tower with rings, a few windows and a domed or pointed cap. `gallery` = a balcony all the way round, `spiral` = steps that wind up its outside. */
export function tower(k: TrackKit, r: number, h: number, mat: Pastel, o: { cap?: 'dome' | 'point' | 'none'; trim?: Pastel; solid?: boolean; windows?: number; gallery?: number; spiral?: [number, number]; far?: boolean } = {}): void {
  const s = { solid: o.solid }, t = `${o.trim ?? mat}W`, n = o.far ? 20 : r > 1.4 ? 28 : 16; k.cyl(r, h, { mat: `${mat}W`, sides: n, ...s }); k.cyl(r * 1.16, r * 0.24, { mat: t, at: [0, h - r * 0.24, 0], sides: n, ...s }); k.deco(() => k.cyl(r * 1.02, r * 0.2, { mat: t, r2: r * 1.15, at: [0, h - r * 0.44, 0], sides: n }));
  for (let i = 0; i < (o.windows ?? 3); i++) { const a = i * 137.5, w = r * 0.42; k.group({ rot: a }, () => { if (o.far) opening(k, [0, h - r * 1.6 - i * r * 1.3, r - 0.04], w, r * 0.95); else win(k, [0, h - r * 1.75 - i * r * 1.3, r - 0.02], w, r * 0.95, { lit: i % 3 === 1, cat: i === 0 && r > 2 }); }); }
  if (o.gallery) k.deco(() => { const y = h * o.gallery!, R = r * 1.42, m = Math.round(R * (o.far ? 1.6 : 5)), thick = o.far ? 2.4 : 1; k.cyl(r, r * 0.3, { mat: t, r2: R, at: [0, y - r * 0.3, 0], sides: n }); k.cyl(R, 0.16, { mat: t, at: [0, y, 0], sides: n }); for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2; k.cyl(0.055 * thick, 0.7 * thick, { mat: t, at: [Math.sin(a) * R * 0.95, y + 0.16, Math.cos(a) * R * 0.95], sides: 4, open: true }); } k.torus(R * 0.95, 0.08 * thick, { mat: t, at: [0, y + 0.18 + 0.7 * thick, 0], seg: n, sides: 4 }); for (const a of [40, 220]) k.group({ rot: a }, () => opening(k, [0, y + 0.16, r - 0.06], r * 0.5, r * 1.05)); });
  if (o.spiral) k.deco(() => { const [y0, y1] = o.spiral!, dy = o.far ? 1.5 : 0.62, m = Math.round((y1 - y0) / dy), w = r * 0.62; for (let i = 0; i < m; i++) k.group({ at: [0, y0 + i * dy, 0], rot: (i * 74 * dy) / Math.max(1.6, r) }, () => k.box(1.85 * dy, dy, w, { mat: t, at: [0, 0, r + w * 0.42] })); });
  if (o.cap === 'point') { k.cone(r * 1.25, r * 2.6, { mat: o.trim ?? mat, at: [0, h, 0], sides: n, ...s }); k.deco(() => { k.ball(r * 0.16, { mat: 'milkW', at: [0, h + r * 2.62, 0], seg: 10 }); ears(k, [0, h + r * 0.75, 0], r * 0.62, r * 1.36, o.trim ?? mat, 'milkW'); }); } else if (o.cap !== 'none') dome(k, [0, h, 0], r * 1.02, o.trim ?? mat, { ...s, ring: o.far ? undefined : 'milkW', far: o.far });
}

/** A hedge along x, too high and too smooth to get over, for places where nobody should go on. The gardener has made neighbours of it. */
export function highHedge(k: TrackKit, L: number, h: number, mat: string, heads = 1): void {
  k.box(L, h, 1.7, { mat }); const n = Math.max(1, Math.round(L / 4.5)); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * L, r = heads * (i % 2 ? 1.7 : 1.35); k.ball(r, { mat, at: [x, h + 0.35 * r, 0], seg: 12, squash: 0.92 }); ears(k, [x, h + r * 0.9, 0], r * 0.78, r, mat, mat); }
}

/** One tree. That is all a courtyard needs. Most of them have ears, some are cypresses, some clipped into balls. */
export function tree(k: TrackKit, h: number, leaf: string, o: { solid?: boolean; kind?: 'cat' | 'cloud' | 'flame' | 'balls' } = {}): void {
  const r = h * 0.3, q8 = h > 7.4 ? 4 : 0, kind = o.kind ?? (['cat', 'cloud', 'cat', 'flame', 'cat', 'balls'] as const)[Math.floor(h * 10 + leaf.length * 3) % 6]; if (o.solid !== false) k.blocker(0.7, h * 0.5, 0.7, {});
  k.deco(() => {
    k.cyl(h * 0.036, h * 0.64, { r2: h * 0.022, mat: 'trunk', sides: 9 }); k.cyl(h * 0.07, h * 0.05, { r2: h * 0.036, mat: 'trunk', sides: 9 });
    if (kind === 'cat') { k.ball(r, { mat: leaf, at: [0, h * 0.68, 0], squash: 0.9, seg: 18 + q8 }); for (const q of [-1, 1]) k.group({ at: [q * r * 0.56, h * 0.68 + r * 0.56, 0], rot: [0, 0, q * -20] }, () => k.lathe([[r * 0.38, 0], [r * 0.3, r * 0.32], [r * 0.14, r * 0.6], [0, r * 0.74]], { mat: leaf, sides: 9 })); }
    else if (kind === 'cloud') { k.ball(r, { mat: leaf, at: [0, h * 0.64, 0], squash: 0.8, seg: 18 + q8 }); k.ball(r * 0.7, { mat: leaf, at: [r * 0.42, h * 0.86, r * 0.1], squash: 0.85, seg: 14 + q8 }); k.ball(r * 0.52, { mat: leaf, at: [-r * 0.66, h * 0.78, r * 0.2], squash: 0.85, seg: 12 + q8 }); }
    else if (kind === 'flame') k.lathe([[0, h * 0.16], [r * 0.4, h * 0.26], [r * 0.5, h * 0.4], [r * 0.42, h * 0.62], [r * 0.22, h * 0.86], [0, h * 1.04]], { mat: leaf, sides: 18 });
    else { for (const [y, q] of [[0.4, 0.72], [0.66, 0.56], [0.86, 0.4]]) k.ball(r * q, { mat: leaf, at: [0, h * y, 0], seg: 14 + q8, squash: 0.92 }); ears(k, [0, h * 0.86 + r * 0.22, 0], r * 0.34, r * 0.42, leaf, leaf); }
  });
}

/** A cat made of porcelain, for all the places where a real one would fall off. `curl` and `loaf` sleep, `sit` watches, `hang` looks down over an edge. About as big as a racer at scale 1. */
export function kitty(k: TrackKit, pose: 'curl' | 'loaf' | 'sit' | 'hang', mat: string, o: { hood?: string } = {}): void {
  const face = (at: V3, tilt: number, awake: boolean) => k.group({ at, rot: [tilt, 0, 0] }, () => {
    k.ball(0.42, { mat, squash: 0.88, seg: 14 }); for (const q of [-1, 1]) { k.group({ at: [q * 0.23, 0.22, 0], rot: [0, 0, q * -16] }, () => k.cone(0.17, 0.36, { mat, sides: 6, scale: [1, 1, 0.6] })); if (awake) k.ball(0.06, { mat: 'dusk', at: [q * 0.16, 0.05, 0.36], seg: 6, squash: 1.3 }); else k.torus(0.085, 0.018, { mat: 'dusk', at: [q * 0.17, 0.05, 0.375], rot: [82, 0, 0], arc: 180, seg: 6, sides: 4 }); }
    k.ball(0.04, { mat: 'roseW', at: [0, -0.05, 0.415], seg: 6 }); if (o.hood) k.lathe([[0.5, -0.3], [0.52, 0.05], [0.36, 0.42], [0, 0.72]], { mat: o.hood, at: [0, 0, -0.1], sides: 24 });
  });
  k.deco(() => {
    if (pose === 'curl') { k.torus(0.42, 0.34, { mat, at: [0, 0.27, 0], seg: 16, sides: 8, scale: [1, 0.85, 1.1] }); k.ball(0.45, { mat, at: [0, 0.3, 0], seg: 10, squash: 0.6 }); k.tube([[-0.5, 0.2, -0.4], [-0.78, 0.16, 0.1], [-0.55, 0.15, 0.62], [-0.1, 0.16, 0.8]], 0.11, { mat, sides: 6, step: 0.3 }); face([0.24, 0.4, 0.5], 22, false); }
    else if (pose === 'loaf') { k.ball(0.55, { mat, at: [0, 0.36, -0.15], seg: 14, squash: 0.72, scale: [1, 1, 1.35] }); k.tube([[0.2, 0.14, -0.85], [0.62, 0.12, -0.5], [0.6, 0.12, 0.1]], 0.1, { mat, sides: 6, step: 0.3 }); face([0, 0.72, 0.48], 4, false); }
    else if (pose === 'sit') { k.lathe([[0, 0], [0.5, 0], [0.56, 0.22], [0.44, 0.62], [0.27, 1], [0, 1.1]], { mat: o.hood ?? mat, sides: o.hood ? 24 : 14 }); for (const q of [-1, 1]) k.ball(0.15, { mat, at: [q * 0.17, 0.08, 0.5], seg: 8, squash: 0.7 }); k.tube([[0.3, 0.1, -0.4], [0.72, 0.1, -0.1], [0.62, 0.1, 0.45]], 0.09, { mat, sides: 6, step: 0.3 }); face([0, 1.3, 0.08], 6, true); }
    else { k.ball(0.5, { mat, at: [0, 0.32, -0.55], seg: 12, squash: 0.7, scale: [1, 1, 1.3] }); for (const q of [-1, 1]) k.tube([[q * 0.26, 0.22, -0.1], [q * 0.3, 0.14, 0.32], [q * 0.3, -0.42, 0.42]], 0.11, { mat, sides: 6, step: 0.25 }); k.tube([[0, 0.2, -1.15], [0.35, 0.16, -1.5], [0.9, 0.14, -1.45]], 0.1, { mat, sides: 6, step: 0.3 }); face([0, 0.36, 0.3], 38, true); }
  });
}

/** On the last lap the lamps go on, house by house. The panes wait inside the walls and come out as the moon opens: one set for every way a wall can face. */
export function evening(k: TrackKit, lit = false): void {
  const sets = new Map<string, Pane[]>(); PANES.forEach((x, i) => { const key = `${x.n.map((c) => c.toFixed(1)).join()} ${i % 2}`; sets.set(key, [...(sets.get(key) ?? []), x]); }); let id = 0;
  for (const S of [...sets.values()].filter((x) => x.length > 2)) {
    const n = S[0].n, wait = 1 + (id % 9) * 0.55, s = G.shape(); for (const { p, r, u, w, h } of S) { const P = portal(w, h, bow(w)), b = s.p.length / 3; for (const [x, y] of P) G.vert(s, p[0] + r[0] * x + u[0] * y, p[1] + r[1] * x + u[1] * y, p[2] + r[2] * x + u[2] * y, ...n, x, y); for (let i = 1; i < P.length - 1; i++) s.i.push(b, b + i, b + i + 1); }
    k.mover(`evening ${id++}`, { solid: false, castShadow: false, motion: (_t, pos, q, ctx) => { const x = lit ? 1 : Math.min(1, Math.max(0, (ctx.finalT - wait) / 0.5)), d = !lit && ctx.finalT < 0 ? -0.4 : 0.4 * (x - 1); pos.set(n[0] * d, n[1] * d, n[2] * d); q.identity(); }, build: () => k.add(s, { mat: 'evening', solid: false }) });
  }
}
