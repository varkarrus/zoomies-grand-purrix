// CATLANTIS, the parts: everything big that stands on the beach or under water, one function each, built round its own origin and facing +z. Nothing in here knows where it is,
// so the Backside can put the same things elsewhere (places: catlantis_plan.ts, paints: catlantis_look.ts).
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, lamp, leaf, shine } from './catlantis_look.ts';

const RAD = Math.PI / 180, sin = (d: number): number => Math.sin(d * RAD), cos = (d: number): number => Math.cos(d * RAD);
type Place = { at: V3; rot?: number };
export const put = (k: TrackKit, o: Place, fn: () => void): void => k.group({ at: o.at, rot: o.rot ?? 0 }, fn);

/** A sheet of nu x nv patches through fn(u, v), u and v from 0 to 1. `flip` turns its face round. */
export function sheet(nu: number, nv: number, fn: (u: number, v: number) => V3, o: { flip?: boolean; size?: [number, number] } = {}): Shape {
  const s = G.shape(), [su, sv] = o.size ?? [1, 1], q = o.flip ? -1 : 1, e = 1e-3, d = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = fn(u, v), x = Math.min(0.98, Math.max(0.02, u)), y = Math.min(0.98, Math.max(0.02, v)), a = d(fn(x + e, y), fn(x - e, y)), b = d(fn(x, y + e), fn(x, y - e)), /* measured a little inside: at a pole there is nothing to measure */ n: V3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = (Math.hypot(...n) || 1) * q;
    G.vert(s, ...p, n[0] / l, n[1] / l, n[2] / l, u * su, v * sv);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; if (o.flip) s.i.push(a, b + 1, a + 1, a, b, b + 1); else s.i.push(a, a + 1, b + 1, a, b + 1, b); }
  return s;
}
/** A round pane standing upright; its texture coordinates run from 0 to 1 across it. */
export function pane(r: number, n = 40): Shape { const s = G.shape(), c = G.vert(s, 0, 0, 0, 0, 0, 1, 0.5, 0.5); for (let i = 0; i <= n; i++) { const a = (i / n) * 360; G.vert(s, sin(a) * r, cos(a) * r, 0, 0, 0, 1, 0.5 + sin(a) / 2, 0.5 + cos(a) / 2); if (i) s.i.push(c, c + i + 1, c + i); } return s; }

// ---------------------------------------------------------------------------------------------------- the beach

/** The giant bubble wand, seen from the middle of its ring (the way through is +z): grooved ring, the film in it, the handle down into the sea. */
export function wand(k: TrackKit, o: Place & { r?: number; handle?: number }): void {
  const r = o.r ?? 13.5; put(k, o, () => {
    k.torus(r + 0.7, 1.15, shine('#ff6fa8', [0, 0, 0], { rot: [90, 0, 0], seg: 48, sides: 10, solid: false }));
    for (let i = 0; i < 40; i++) k.group({ rot: [0, 0, i * 9] }, () => k.box(0.55, 1.1, 2.9, shine('#ff8fbd', [0, r + 1.1, 0], { solid: false }))); // the grooves that hold the soap
    k.add(pane(r), { mat: 'film', solid: false }); const h = o.handle ?? 60;
    k.cyl(1.25, h, shine('#ff6fa8', [0, -r - 1.6 - h, 0], { r2: 1.5, sides: 14 })); k.cyl(2.3, 2.4, shine('#ffd23f', [0, -r - 3.6, 0], { sides: 16 })); k.ball(1.5, shine('#ff8fbd', [0, r + 2.6, 0], { seg: 14, solid: false }));
    for (const q of [-1, 1]) k.group({ at: [q * 0.95, r + 3.4, 0], rot: [0, 0, -q * 24] }, () => k.cone(0.75, 1.5, shine('#ff8fbd', [0, 0, 0], { sides: 4, solid: false }))); // it is a cat's bubble wand
  });
}

/** Bubbles that drift from `a` to `b` and begin again; each on its own time. Let both ends lie where nobody looks, or far away. */
export function drifting(k: TrackKit, name: string, list: readonly { a: V3; b: V3; r: number; time: number; from?: number }[]): void {
  list.forEach((b, i) => k.mover(`${name}${i}`, { solid: false, castShadow: false, build: () => k.ball(b.r, { mat: 'bubble', seg: 22, solid: false }), motion: (t, pos, quat) => {
    const w = (((t + (b.from ?? 0)) / b.time) % 1 + 1) % 1; pos.set(b.a[0] + (b.b[0] - b.a[0]) * w + Math.sin(t * 0.7 + i) * b.r * 0.5, b.a[1] + (b.b[1] - b.a[1]) * w + Math.sin(t * 1.1 + i * 2) * b.r * 0.35, b.a[2] + (b.b[2] - b.a[2]) * w + Math.cos(t * 0.6 + i) * b.r * 0.5);
    quat.set(Math.sin(t * 0.3 + i) * 0.2, 0, Math.cos(t * 0.23 + i) * 0.2, 1).normalize();
  } }));
}

/** One tower of a sandcastle, straight out of the bucket. */
export function sandTower(k: TrackKit, at: V3, o: { r?: number; h?: number; flag?: Hex; roof?: boolean; solid?: boolean } = {}): void {
  const r = o.r ?? 3, h = o.h ?? 8, solid = o.solid ?? true; k.group({ at }, () => {
    k.lathe([[r * 1.16, 0], [r * 1.12, h * 0.06], [r * 1.04, h * 0.09], [r * 0.93, h * 0.8], [r * 1.08, h * 0.86], [r * 1.08, h], [r * 0.8, h], [r * 0.8, h - 0.4], [0, h - 0.4]], { mat: 'castle', sides: 14, solid, id: 0.62 });
    if (o.roof) k.cone(r * 0.82, r * 1.7, { mat: 'castle', at: [0, h - 0.5, 0], sides: 12, solid: false, id: 0.66, tint: 0.93 }); else for (let i = 0; i < 6; i++) k.group({ rot: i * 60 }, () => k.box(r * 0.5, r * 0.36, r * 0.26, { mat: 'castle', at: [0, h - 0.02, r * 0.94], solid: false, id: 0.62 }));
    for (const a of [20, 150, 265]) k.group({ rot: a }, () => k.extrude([[-0.13 * r, 0], [0.13 * r, 0], [0.13 * r, 0.34 * r], [0, 0.5 * r], [-0.13 * r, 0.34 * r]], 0.12, { mat: 'flat', tint: '#8a5f36', at: [0, h * 0.5, r * 0.985], solid: false }));
    if (o.flag) { const y = o.roof ? h + r * 1.1 : h - 0.4; k.cyl(0.1, 3.4, flat(C.drift, [0, y, 0], { sides: 5, solid: false })); k.cloth([0, y + 3.4, 0], [2.3, y + 3.1, 0], [2.3, y + 1.9, 0], [0, y + 2, 0], leaf(o.flag, [0, 0, 0], { wave: 0.25, seg: 5 })); }
  });
}
/** A wall of sand with battlements between two places ([x, z]) on the ground `y`. */
export function sandWall(k: TrackKit, a: [number, number], b: [number, number], o: { h?: number; y?: number; t?: number } = {}): void {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), h = o.h ?? 3.4, t = o.t ?? 1.8; k.group({ at: [a[0], o.y ?? 0, a[1]], rot: Math.atan2(dx, dz) / RAD }, () => {
    k.box(t, h + 0.6, l, { mat: 'castle', at: [0, -0.6, l / 2], id: 0.62, round: 0.25 }); const n = Math.max(1, Math.round(l / 2.7)); for (let i = 0; i < n; i++) k.box(t * 0.96, 0.95, (l / n) * 0.55, { mat: 'castle', at: [0, h - 0.05, (l / n) * (i + 0.5)], solid: false, id: 0.62 });
  });
}
/** A gate one runs through (+z): two towers and an arch, `w` wide inside. */
export function sandGate(k: TrackKit, o: Place & { w?: number; h?: number; flags?: [Hex, Hex]; words?: string }): void {
  const w = o.w ?? 19, h = o.h ?? 11, f = o.flags ?? [C.red, C.blue]; put(k, o, () => {
    for (const q of [-1, 1]) sandTower(k, [q * (w / 2 + 3), -0.5, 0], { r: 3.4, h: h + 3, flag: f[q > 0 ? 1 : 0], roof: true });
    const arch: [number, number][] = [[-w / 2 - 1.5, h - 5], [-w / 2 - 1.5, h + 2.2]]; const n = 9, step = (w + 3) / n; for (let i = 0; i < n; i++) { const x = -w / 2 - 1.5 + i * step; if (i % 2) arch.push([x, h + 1.1], [x + step, h + 1.1]); else arch.push([x, h + 2.2], [x + step, h + 2.2]); }
    arch.push([w / 2 + 1.5, h - 5]); for (let i = 0; i <= 12; i++) { const a = 90 - i * 15; arch.push([(sin(a) * w) / 2, h - 5 + cos(a) * 4.2]); } k.extrude(arch, 2.6, { mat: 'castle', id: 0.62 });
    if (o.words) for (const q of [1, -1]) k.sign({ at: [0, h + 0.45, q * 1.36], rot: q > 0 ? 0 : 180, size: [w * 0.62, 1.7], text: o.words, font: 'hand', fg: '#8a5f36' });
  });
}

/** A beach hut: planks in two colours, a gable, a door with a porthole, a step. */
export function hut(k: TrackKit, o: Place & { color: Hex; w?: number; h?: number; d?: number; words?: string; open?: boolean }): void {
  const w = o.w ?? 7, h = o.h ?? 8, d = o.d ?? 8, n = 7, pw = w / n; put(k, o, () => {
    k.blocker(w, h + 3, d, {}); k.box(w + 0.8, 0.5, d + 1.6, flat(C.wood, [0, 0, 0.3], { solid: false }));
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * pw, top = h + 3.6 * (1 - Math.abs(x) / (w / 2 + 0.2)); k.box(pw, top - 0.5, d, flat(i % 2 ? '#fff8ea' : o.color, [x, 0.5, 0], { solid: false, id: 0.3 })); }
    for (const q of [-1, 1]) k.group({ at: [q * (w / 4 + 0.35), h + 1.95, 0.2], rot: [0, 0, -q * (Math.atan2(3.9, w / 2 + 0.4) / RAD)] }, () => k.box(Math.hypot(w / 2 + 0.9, 3.9), 0.4, d + 1.6, flat(o.color, [0, 0, 0], { solid: false })));
    k.box(w * 0.42, h * 0.72, 0.3, flat(o.open ? '#5a4636' : C.cream, [0, 0.5, d / 2 + 0.05], { solid: false })); k.torus(0.7, 0.16, flat(o.color, [0, h * 0.62, d / 2 + 0.2], { rot: [90, 0, 0], seg: 14, sides: 5, solid: false })); k.ball(0.2, shine(C.gold, [w * 0.14, h * 0.36, d / 2 + 0.35], { seg: 8, solid: false }));
    k.box(w * 0.55, 0.45, 1.6, flat('#fff8ea', [0, 0, d / 2 + 1.2], { solid: false })); if (o.words) k.sign({ at: [0, h + 0.7, d / 2 + 0.12], size: [w * 0.66, 1.2], text: o.words, font: 'hand', fg: C.navy, bg: C.cream, shape: 'round' });
  });
}

/** The pier: planks on posts along these places, ropes at its sides; the first `from` and the last `open` units have none. */
export function pier(k: TrackKit, path: readonly { x: number; y: number; z: number; yaw: number; w: number }[], o: { depth?: number; open?: number; from?: number } = {}): void {
  const w = path[0].w, s0 = o.from ?? 6, road = k.road(path.map((q) => ({ p: [q.x, q.y, q.z] as V3, w: q.w })), { mat: 'deck', thick: 0.9 }), L = road.length, end = L - (o.open ?? 12);
  for (let s = s0; s < L; s += 12) { const f = road.at(s), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD; k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: yaw }, () => { for (const q of [-1, 1]) { const high = s < end ? 3.2 : 0.7; k.cyl(0.62, high + (o.depth ?? 26), { mat: 'flat', tint: C.drift, at: [q * (w + 0.55), -(o.depth ?? 26), 0], sides: 9 }); k.ball(0.72, flat('#fff8ea', [q * (w + 0.55), high, 0], { seg: 9, squash: 0.6, solid: false })); } k.box(w * 2 + 1.6, 0.8, 0.8, flat(C.drift, [0, -1.7, 0], { solid: false })); }); }
  const rope: V3[][] = [[], []]; for (let s = s0; s <= end; s += 12) for (const [j, q] of [-1, 1].entries()) { const f = road.at(s), g = road.at(Math.min(L, s + 6)); rope[j].push([f.pos.x + f.right.x * q * (w + 0.55), f.pos.y + 2.9, f.pos.z + f.right.z * q * (w + 0.55)]); if (s + 12 <= end) rope[j].push([g.pos.x + g.right.x * q * (w + 0.55), g.pos.y + 2.05, g.pos.z + g.right.z * q * (w + 0.55)]); }
  for (const r of rope) k.tube(r, 0.17, flat(C.rope, [0, 0, 0], { sides: 5, solid: false })); const a = road.at(s0), b = road.at(end); for (const q of [-1, 1]) k.group({ at: [(a.pos.x + b.pos.x) / 2 + a.right.x * q * (w + 0.7), (a.pos.y + b.pos.y) / 2 - 3, (a.pos.z + b.pos.z) / 2 + a.right.z * q * (w + 0.7)], rot: Math.atan2(a.tan.x, a.tan.z) / RAD }, () => k.blocker(0.6, 10, end - s0, {}));
}

// ------------------------------------------------------------------------------------------------------ the sea

/** A temple column that is also a scratching post: marble foot and head, sisal in between. `h` high in all. */
export function column(k: TrackKit, at: V3, o: { h?: number; r?: number; sisal?: boolean; broken?: boolean } = {}): void {
  const h = o.h ?? 16, r = o.r ?? 1.5, top = o.broken ? h * 0.5 : h; k.group({ at }, () => {
    k.box(r * 2.9, 0.8, r * 2.9, { mat: 'marble', solid: false }); k.lathe([[r * 1.35, 0.8], [r * 1.35, 1.2], [r * 1.05, 1.7]], { mat: 'marble', sides: 14, solid: false }); k.cyl(r, top - (o.broken ? 1.6 : 3.2), { mat: o.sisal === false ? 'marble' : 'sisal', at: [0, 1.6, 0], r2: r * 0.9, sides: 14 });
    if (!o.broken) { k.lathe([[r * 0.95, h - 1.7], [r * 1.3, h - 0.9]], { mat: 'marble', sides: 14, solid: false }); for (const q of [-1, 1]) k.group({ at: [q * r * 1.28, h - 1.2, 0], rot: [90, 0, 0] }, () => k.cyl(0.55, r * 2.5, { mat: 'marble', at: [0, -r * 1.25, 0], sides: 10, solid: false })); k.box(r * 2.9, 0.9, r * 2.9, { mat: 'marble', at: [0, h - 0.9, 0], solid: false }); }
  });
}

/** The fork of the god of the sea: it stands on the end of its handle and looks +z; when it lies, its -z side is up and its prongs are ramps. */
export function fork(k: TrackKit, o: { length?: number; mat?: string } = {}): void {
  const s = (o.length ?? 128) / 128, mat = o.mat ?? 'gold', up: V3 = [0, 0, -1], bar = (P: [number, number, number, number][], thick: number): void => { k.road(P.map(([x, y, z, w]) => ({ p: [x * s, y * s, z * s] as V3, w: w * s, up })), { mat, thick: thick * s, step: 3 }); };
  bar([[0, 1, 0, 4.6], [0, 14, 0, 4.4], [0, 40, 0, 3.8], [0, 66, 0, 3.6], [0, 82, 0, 4.4]], 2.6); bar([[0, 80, 0, 4.2], [0, 87, 0.3, 8.6], [0, 93, 0.4, 11.2], [0, 98, 0.3, 11.6]], 2.4);
  for (const x of [-9.4, -3.13, 3.13, 9.4]) bar([[x, 97, 0.3, 2.2], [x, 108, 0, 2.15], [x, 119, -1.2, 2], [x, 128, -4, 1.5]], 2);
  k.group({ scale: s }, () => { k.ball(5.4, { mat, at: [0, 2.5, 1.2], scale: [1, 1, 0.42], seg: 20, solid: false }); for (const y of [12, 16, 62, 66]) k.box(9.6, 0.9, 3.5, { mat, at: [0, y, 1.2], solid: false, tint: 0.86 }); });
}

/** The stalks of a kelp forest with leaves to both sides, from the ground up. All in one paint that sways. */
export function kelp(k: TrackKit, at: V3, o: { h?: number; seed?: number; tint?: Hex } = {}): void {
  const h = o.h ?? 40, v = Math.abs(Math.round(o.seed ?? 0)) % 4, name = `kelp${v}`; if (!k.hasProp(name)) k.prop(name, () => {
    const c = ['#4f9a4a', '#6aa83c', '#3f8a5c', '#8fa838'][v], P = (t: number): V3 => [Math.sin(t * 5 + v * 2) * 1.5 * t, t * 40, Math.cos(t * 4 + v) * 1.4 * t]; k.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(P), (t) => 0.42 - t * 0.2, leaf(c, [0, 0, 0], { sides: 5, step: 4 }));
    for (let i = 1; i < 15; i++) { const t = i / 15, p = P(t), a = i * 137 + v * 40, l = 6.4 - t * 2; k.group({ at: p, rot: [0, a, 0] }, () => { k.add(sheet(1, 3, (u, w) => [(u - 0.5) * 1.9 * Math.sin(Math.PI * Math.min(1, w * 0.92 + 0.08)), Math.sin(w * 2.6) * 1.5, 0.3 + w * l]), leaf(i % 3 ? c : '#a5c24a', [0, 0, 0])); if (i % 3 === 0) k.ball(0.55, leaf('#c9b03c', [0, 0.3, 0.5], { seg: 7 })); }); }
  });
  k.place(name, { at, rot: (o.seed ?? 0) * 77, scale: [1, h / 40, 1], tint: o.tint, solid: false });
}

/** A house of the lower town, for people who like to swim out of the window: a big shell or a jar, a door, round windows that glow at night. */
export function house(k: TrackKit, o: Place & { kind: 'shell' | 'jar' | 'tower'; color: Hex; size?: number; words?: string }): void {
  const s = o.size ?? 1; k.group({ at: o.at, rot: o.rot ?? 0, scale: s }, () => {
    const eye = (at: V3, rot: V3, r = 0.9): void => k.group({ at, rot }, () => { k.torus(r, 0.24, flat(C.cream, [0, 0, 0], { rot: [90, 0, 0], seg: 16, sides: 6, solid: false })); k.add(pane(r, 14), lamp('#ffd27a', [0, 0, 0.02])); });
    const door = (z: number, w = 2.6, h = 4): void => { const P: [number, number][] = [[-w / 2, 0], [w / 2, 0], [w / 2, h - w / 2]]; for (let i = 1; i < 6; i++) P.push([cos(i * 36 - 18) * (w / 2), h - w / 2 + (sin(i * 36 - 18) * w) / 2]); P.push([-w / 2, h - w / 2]); k.extrude(P, 0.4, flat('#2f5f86', [0, 0, z], { solid: false })); k.extrude(P.map(([x, y]) => [x * 1.22, y * 1.1]), 0.3, flat(C.cream, [0, 0, z - 0.1], { solid: false })); };
    if (o.kind === 'jar') { k.lathe([[2.6, 0], [4.6, 2.4], [5.4, 5.6], [4.8, 8.6], [2.6, 10.6], [2.2, 11.8], [3, 12.6], [2.4, 12.6], [2.2, 12.2], [0, 12.2]], { mat: 'flat', tint: o.color, sides: 18, solid: false }); k.lathe([[5.1, 0], [5.4, 5.6], [4.8, 8.6], [2.6, 10.6], [2.2, 11.8], [3, 12.6], [2.4, 12.6], [2.2, 12.2], [0, 12.2]], { mat: 'flat', only: 'collision', sides: 18 }); /* upright at its foot and shut at the top: a body that leans over people lets them in */ for (const [y, r] of [[4.2, 5.24], [7, 5.3]]) k.torus(r, 0.3, flat(C.cream, [0, y, 0], { seg: 26, sides: 5, solid: false })); door(5.1, 2.6, 3.8); eye([3.6, 8.4, 3.1], [0, 49, 0], 0.8); eye([-3.6, 8.4, 3.1], [0, -49, 0], 0.8); for (const q of [-1, 1]) k.torus(1.7, 0.42, flat(o.color, [q * 3.7, 10, 0], { rot: [90, 0, 0], seg: 16, sides: 6, solid: false })); }
    else if (o.kind === 'tower') { let y = 0; for (const [r, h] of [[4.4, 6], [3.6, 5], [2.8, 4.4], [1.9, 3.6]]) { k.cyl(r, h, { mat: 'marble', at: [0, y, 0], r2: r * 0.94, sides: 18 }); k.cyl(r * 1.12, 0.6, flat(o.color, [0, y + h - 0.3, 0], { sides: 18, solid: false })); for (const a of [0, 120, 240]) eye([sin(a + y * 9) * r * 0.98, y + h * 0.6, cos(a + y * 9) * r * 0.98], [0, a + y * 9, 0], 0.62); y += h; } k.cone(2.5, 5, flat(o.color, [0, y, 0], { sides: 12, solid: false })); k.ball(0.6, shine(C.gold, [0, y + 5.2, 0], { seg: 10, solid: false })); door(4.35, 2.4, 3.8); }
    else { k.add(sheet(28, 7, (u, v) => { const a = u * 360, rib = 1 + 0.055 * Math.cos(u * Math.PI * 2 * 14) * (1 - v * 0.5); return [sin(a) * cos(v * 90) * 6.4 * rib, sin(v * 90) * 6.6, cos(a) * cos(v * 90) * 5.6 * rib]; }, { size: [30, 8] }), { mat: 'shine', tint: o.color, solid: false }); k.cyl(5.8, 5, { mat: 'flat', only: 'collision', r2: 3, sides: 12 }); door(5.6, 3, 4.4); eye([4.2, 3.4, 4], [0, 46, 0]); eye([-4.2, 3.4, 4], [0, -46, 0]); }
    if (o.words) k.sign({ at: [0, 5.3, 6.4], size: [5.2, 1.5], text: o.words, font: 'hand', fg: C.navy, bg: C.cream, shape: 'round', double: true });
  });
}

/** A glass bell full of air on a brass foot, for those who came to watch and did not leap through anything. Room for `n` cats side by side. */
export function bell(k: TrackKit, o: Place & { n?: number }): void { const n = o.n ?? 3, r = 1.5 + n * 0.95; put(k, o, () => { k.cyl(r + 0.5, 0.8, shine(C.brass, [0, 0, 0], { sides: 24 })); k.ball(r, { mat: 'bubble', at: [0, 0.8, 0], part: 0.56, seg: 26, solid: false }); k.torus(r + 0.1, 0.28, shine(C.gold, [0, 0.9, 0], { seg: 28, sides: 6, solid: false })); for (let i = 0; i < n; i++) k.spectator([(i - (n - 1) / 2) * 1.8, 0.8, 0.2], 0, {}); k.tube([[0, 0.4, -r], [0, 3, -r - 1.6], [0.4, 14, -r - 1.2], [0, 26, -r - 2]], 0.22, flat(C.cream, [0, 0, 0], { sides: 5, solid: false })); }); }

/** What the hull of the wreck is like at `u` (0 = broken stern, 1 = stem): half the beam at the deck, and how deep the keel is. */
const beam = (u: number): number => 8.9 * (1 - Math.max(0, (u - 0.62) / 0.38) ** 2.2 * 0.72), keel = (u: number): number => 9.6 - 1.2 * Math.max(0, u - 0.7);
/**
 * The wreck of the Catty Sark: a deck to run on (y = 0, from z = 0 to `length`), a hull one can run through underneath from the broken stern to the hole in her bow,
 * a mast of sisal beside the way (`mast`: its place on the deck), a crow's nest on it.
 */
export function wreck(k: TrackKit, o: { length?: number; mast?: [number, number]; nest?: number } = {}): void {
  const L = o.length ?? 64, [mx, mz] = o.mast ?? [-4.6, 42], nest = o.nest ?? 15, rib = (u: number, v: number, off = 0): V3 => { const b = beam(u) - off, d = keel(u) - off, a = v * 180 - 90; return [sin(a) * (b + 0.9 * cos(a)), 0.4 - Math.max(0, cos(a)) ** 0.62 * d, u * L]; };
  k.road([{ p: [0, 0, 0], w: 8.6 }, { p: [0, 0, L * 0.35], w: 8.6 }, { p: [0, 0, L * 0.64], w: 8.5 }, { p: [0, 0, L * 0.85], w: 6.4 }, { p: [0, 0, L], w: 4.9 }], { mat: 'hull', thick: 0.8, step: 4 });
  k.road([{ p: [0, -10.2, -4], w: 5.6 }, { p: [0, -9.4, 4], w: 5.6 }, { p: [0, -9.4, L * 0.86], w: 4.6 }, { p: [0, -10.2, L + 3], w: 3.6 }], { mat: 'sand', thick: 0.7, step: 4 }); // a floor of litter; whoever finds it knows what to do
  // her sides, seen from outside and from inside; two jagged holes: on her left where the reef came in, and in her bow where one comes out
  const hole = (u: number, v: number): boolean => Math.hypot((u - 0.34) * 7.4, (v - 0.86) * 5.4) + 0.16 * Math.sin(u * 60 + v * 31) < 0.62 || (u > 0.9 + 0.03 * Math.sin(v * 40) && Math.abs(v - 0.5) < 0.36); for (const inside of [false, true]) { const nu = 22, nv = 12, s = sheet(nv, nu, (v, u) => rib(u, v, inside ? 0.35 : 0), { flip: !inside, size: [26, L] }), i: number[] = []; for (let t = 0; t < s.i.length; t += 3) { const q = Math.floor(t / 6), v = (q % nv) / nv, u = Math.floor(q / nv) / nu; if (!hole(u, v)) i.push(s.i[t], s.i[t + 1], s.i[t + 2]); } k.add({ ...s, i }, { mat: 'hull', tint: inside ? 0.72 : 1, id: inside ? 0.2 : 0.35, solid: false }); }
  for (const q of [-1, 1]) { k.group({ at: [q * 7.6, -9, L * 0.32] }, () => k.blocker(1.4, 9, L * 0.62, {})); k.tube([0, 0.3, 0.55, 0.75, 0.9, 1].map((u) => [q * (beam(u) + 0.25), 0.35, u * L] as V3), 0.5, flat('#d9a066', [0, 0, 0], { sides: 6, solid: false })); k.tube([0, 0.3, 0.55, 0.75, 0.9, 1].map((u) => [q * (beam(u) + 0.75), -2.6, u * L] as V3), 0.42, flat(C.gold, [0, 0, 0], { sides: 6, solid: false }));
    for (let i = 0; i < 9; i++) { const u = 0.04 + i * 0.105; if (q < 0 || i !== 3) k.box(0.5, 2.1, 0.5, flat('#d9a066', [q * (beam(u) + 0.15), 0.2, u * L], { solid: false })); } k.tube([0.04, 0.25].map((u) => [q * (beam(u) + 0.15), 2.3, u * L] as V3), 0.3, flat('#b87a4a', [0, 0, 0], { sides: 5, solid: false })); k.tube([0.46, 0.67, 0.88].map((u) => [q * (beam(u) + 0.15), 2.3, u * L] as V3), 0.3, flat('#b87a4a', [0, 0, 0], { sides: 5, solid: false })); }
  for (let i = 1; i < 9; i++) { const u = i / 9.4; for (const q of [-1, 1]) k.tube([0.5, 0.66, 0.82, 0.96].map((v) => rib(u, q > 0 ? v : 1 - v, 0.5)), 0.42, flat('#7a4f36', [0, 0, 0], { sides: 5, solid: false })); }
  // two masts: the broken one, and the one with claw marks
  k.cyl(1.9, nest - 0.12, { mat: 'sisal', at: [mx, 0, mz], sides: 16, solid: false }); k.box(5.8, nest - 0.06, 1.3, { mat: 'sisal', at: [mx, 0, mz - 1.2] }); for (const y of [3.4, 10]) k.sign({ at: [mx, y, mz - 1.88], rot: 180, size: [2.6, 2.6], icon: y < 5 ? 'paw' : 'arrowU', fg: '#fff3da' }); /* the scratching board nailed to it: a round mast alone throws off whoever is not exactly in the middle */ k.cyl(1.95, 0.7, shine(C.gold, [mx, 0.4, mz], { r2: 2.1, sides: 14, solid: false })); k.group({ at: [mx, nest - 1.4, mz] }, () => { k.box(5.6, 1, 4.4, { mat: 'hull', at: [0, 0.4, 2], round: 0.4 }); for (const e of [-1, 1]) k.group({ at: [e * 1.4, -1.8, 1.4], rot: [-34, 0, e * 20] }, () => k.box(0.4, 2.4, 0.4, flat('#d9a066', [0, 0, 0], { solid: false }))); for (const [x, z] of [[-2.6, -0.2], [-2.6, 1.8], [-2.6, 3.8], [2.6, 3.8], [2.6, 1.8], [2.6, -0.2]]) k.cyl(0.2, 1.7, flat('#d9a066', [x, 1.3, z], { sides: 6, solid: false })); for (const e of [-1, 1]) k.box(0.3, 0.3, 4.4, flat('#d9a066', [e * 2.6, 2.9, 1.8], { solid: false })); });
  k.group({ at: [mx, nest + 0.2, mz] }, () => { k.cyl(0.5, 9, flat('#b87a4a', [0, 0, -1.2], { r2: 0.3, sides: 8, solid: false })); k.cloth([0, 8.8, -1.2], [0, 8.6, -7], [0, 4.8, -7.2], [0, 5, -1.2], leaf('#22305a', [0, 0, 0], { wave: 0.7, seg: 8 })); for (const q of [-1, 1]) k.sign({ at: [q * 0.35, 6.7, -4], rot: q > 0 ? 90 : -90, size: [3, 3], icon: 'cat', fg: '#ffffff' }); });
  k.group({ at: [mx + 0.2, 0, mz] }, () => k.group({ at: [0, 10.4, 0], rot: [0, 0, 90] }, () => k.cyl(0.5, 17, flat('#b87a4a', [0, -8.5, 0], { r2: 0.4, sides: 8, solid: false })))); k.cloth([mx - 8, 10.2, mz + 0.4], [mx + 8, 10.2, mz + 0.4], [mx + 6.4, 4.6, mz + 2.2], [mx - 7.4, 5.8, mz + 1.6], leaf('#f3ead2', [0, 0, 0], { sag: 0.8, wave: 0.6, seg: 12 }));
  k.group({ at: [7.4, 0, 9], rot: [0, 0, -9] }, () => { k.cyl(1, 5.4, flat('#b87a4a', [0, 0, 0], { r2: 0.95, sides: 10 })); for (let i = 0; i < 6; i++) k.cone(0.4, 2 + (i % 3) * 0.7, flat('#d9a066', [sin(i * 60) * 0.6, 5.2, cos(i * 60) * 0.7], { sides: 4, solid: false })); });
  k.group({ at: [0, -2.4, L - 1], rot: [8, 0, 0] }, () => k.group({ rot: [90, 0, 0] }, () => k.cyl(0.8, 9, flat('#b87a4a', [0, -1, 0], { r2: 0.35, sides: 8, solid: false })))); // the bowsprit hangs, below the feet of those who leap off
}

/** The geyser that sends everybody home: a rim of warm stone and, `when` it feels like it, a pillar of water, `h` high. */
export function geyser(k: TrackKit, at: V3, o: { r?: number; h?: number } = {}): void {
  const r = o.r ?? 8, h = o.h ?? 56; k.group({ at }, () => {
    k.add(sheet(26, 5, (u, v) => { const a = u * 360, w = r * (1.75 - v * 0.75) * (1 + 0.05 * Math.sin(u * 44)); return [sin(a) * w, 1.25 * Math.sin(v * Math.PI * 0.62) - 0.45, cos(a) * w]; }, { size: [40, 8] }), { mat: 'flat', tint: '#ffb27a', solid: false });
    for (let i = 0; i < 12; i++) k.ball(1.1 + (i % 3) * 0.35, flat(['#ff8f6b', '#ffd08a', '#ff7fa0'][i % 3], [sin(i * 30) * r * 1.16, 0.3, cos(i * 30) * r * 1.16], { seg: 9, squash: 0.8, solid: false })); k.cyl(r, 0.1, { mat: 'foam', at: [0, 0.5, 0], sides: 26, solid: false });
  });
  for (const [i, q] of [1, 0.66].entries()) k.mover(`geyser${i}`, { solid: false, castShadow: false, build: () => k.lathe([[r * q * 0.92, 0], [r * q * 0.66, h * 0.12], [r * q * 0.6, h * 0.6], [r * q * 0.8, h * 0.9], [r * q * 1.25, h]], { mat: 'jet', sides: 22, solid: false }), motion: (t, pos, quat) => { pos.set(at[0], at[1] + 0.6 + Math.sin(t * 5 + i * 2) * 0.5, at[2]); quat.set(0, Math.sin(t * (i ? -0.8 : 0.6)), 0, Math.cos(t * (i ? -0.8 : 0.6))); } });
}

/** A whale of a catfish: slow, huge, whiskers like bridge cables, a fringe of a tail. Built `s` times three units long... it swims towards +z. */
export function catfish(k: TrackKit, o: { color?: Hex; belly?: Hex } = {}): void {
  const c = o.color ?? '#4a7fc0', b = o.belly ?? '#dff2f4', body = (u: number, v: number): V3 => { const a = u * 360, z = v * 2 - 1, w = Math.sqrt(Math.max(0, 1 - Math.abs(z) ** 2.4)) * (1 - 0.42 * Math.max(0, -z)); return [sin(a) * w * 9, cos(a) * w * (cos(a) > 0 ? 7 : 6), z * 22]; };
  k.add(sheet(24, 18, body, { flip: true }), { mat: 'skin', tint: c, solid: false, id: 0.5 }); k.ball(1, { mat: 'skin', tint: b, at: [0, -2.1, 5], scale: [8, 4.7, 15.6], seg: 22, solid: false, id: 0.5 });
  for (const q of [-1, 1]) {
    k.group({ at: [q * 4.6, 5.6, 14], rot: [0, 0, -q * 24] }, () => k.cone(2.4, 5, { mat: 'skin', tint: c, sides: 4, solid: false })); k.ball(1.5, flat('#ffffff', [q * 6, 1.7, 15.6], { seg: 14, solid: false })); k.ball(0.95, flat('#1b2a4a', [q * 6.75, 1.8, 16.4], { seg: 12, solid: false }));
    for (const [i, r] of [0.2, -4, -8].entries()) k.tube([[q * 4, -1.6 - i * 0.5, 19], [q * 10, -1 - i * 1.6, 22 - i * 2], [q * 17, r - 1, 18 - i * 5]], (t) => 0.42 - t * 0.3, flat('#eafcff', [0, 0, 0], { sides: 5, solid: false }));
    k.add(sheet(6, 4, (u, v) => [q * (7 + v * 12), -2.5 - v * 4 + Math.sin(u * 3) * 0.8, 6 - u * (8 - v * 2) - v * 7]), { mat: 'leaf', tint: c, solid: false });
  }
  k.group({ at: [0, 0, -21] }, () => { for (const q of [-1, 1]) k.add(sheet(6, 4, (u, v) => [Math.sin(v * 2) * 0.6, q * v * (4 + 7 * u), -u * 11 - v * 3]), { mat: 'leaf', tint: c, solid: false }); }); k.add(sheet(8, 3, (u, v) => [0, 6 + v * 5 * Math.sin(Math.PI * (0.15 + u * 0.8)), 6 - u * 17 - v * 4]), { mat: 'leaf', tint: c, solid: false });
  k.ball(1.1, flat('#ff8fb4', [0, 0.4, 22], { seg: 10, squash: 0.7, solid: false }));
}

/** The skeleton of a fish as long as a street, lying along the way (`spine`, one step for every pair of ribs): in through the open mouth in front of the first of them and out under the tail. `r` = how far the ribs
 *  reach to the sides, `h` = how high the spine hangs, `face` = where the skull looks away from. Ribs, teeth and fins can be run through; the top of the skull and the back carry, see `fishBack`. */
export function fishbone(k: TrackKit, spine: readonly Bone[], o: Fish = {}): void {
  const r = o.r ?? 13, h = o.h ?? 18, bone = (at: V3 = [0, 0, 0], e: Record<string, unknown> = {}): ReturnType<typeof flat> => ({ mat: 'flat', tint: o.tint ?? '#fff1d6', at, solid: false, id: 0.55, ...e }), n = spine.length;
  k.tube(spine.map((q) => [q.x, q.y + h, q.z] as V3), (u) => 1.25 - u * 0.6, bone([0, 0, 0], { sides: 9 }));
  for (const [i, q] of spine.entries()) k.group({ at: [q.x, q.y, q.z], rot: q.yaw }, () => { const s = 1 - (i / n) * 0.3; // ribs, vertebrae, and the fin on its back: two rows of spikes that lean outwards, a railing for whoever runs between them
    k.cyl(1.8 * s, 1.9, bone([0, h, -0.95], { rot: [90, 0, 0], sides: 10 })); for (const e of [-1, 1]) for (const z of i ? [0, -4.5] : [0]) k.tube([[e * 3, h + 1.1, z], [e * 4.6, h + 3 * s, z - 0.8], [e * 5.7, h + 5.6 * s, z - 3]], (u) => 0.5 * s * (1 - u * 0.75), bone([0, 0, 0], { sides: 6 })); if (i === n - 1) return;
    for (const e of [-1, 1]) { k.tube([[0, h, 0], [e * r * 0.52, h * 0.97, 0.2], [e * r * 0.94, h * 0.66, 1], [e * r * 1.02, h * 0.3, 2.2], [e * r * 0.86, -1.2, 3.8]], (u) => 0.95 * s * (1 - u * 0.5), bone([0, 0, 0], { sides: 7 })); k.ball(1.25 * s, bone([e * 1.6, h - 0.2, 0], { seg: 8 })); }
  });
  { const q = spine[n - 1]; k.group({ at: [q.x, q.y + h + 1, q.z], rot: q.yaw }, () => { for (const e of [-1, 1]) for (const [a, l] of [[22, 12], [40, 14], [58, 11]] as const) k.tube([[0, 0, 2], [e * sin(a) * l * 0.5, e * 0.4, 2 + cos(a) * l * 0.5], [e * sin(a) * l, e * 1.4, 2 + cos(a) * l]], (u) => 0.8 - u * 0.45, bone([0, 0, 0], { sides: 6 })); }); } // the tail lies flat, like an open hand
  // what one runs on: a plate of bone every three units, each with a note of its own, and one smooth strip through the tops of them. Its edges are turned up, and at the neck it opens like a funnel
  const line = fishBack(spine, o).slice(SNOUT).map((p, i) => ({ p, w: BACK + [4.4, 3, 1][i] || BACK })); k.sweep(line, (f) => [[-f.w - 0.6, 1.05], [-f.w, 0], [f.w, 0], [f.w + 0.6, 1.05]], { mat: '', only: 'collision', smooth: false, surf: { type: 'road', foot: 'keys' } });
  for (const f of G.curve(line, { step: 3 })) k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: [-Math.asin(f.tan.y) / RAD, Math.atan2(f.tan.x, f.tan.z) / RAD, 0] }, () => { k.box(f.w * 2 + 0.3, 1.1, 2.5, bone([0, -1.12, 0], { round: 0.35 })); for (const e of [-1, 1]) k.box(0.7, 1.7, 2.3, bone([e * (f.w + 0.55), -0.75, 0], { rot: [0, 0, -e * 24], round: 0.3 })); });
  // the skull looks back the way one comes from: a roof of bone that opens towards the snout, eye holes, teeth
  const q = spine[0], open = (v: number, e = 0): number => { const a = 104 - 40 * v ** 1.3; return e && e === o.cheek ? Math.min(a, 104 - 26 * Math.min(1, v / 0.3) ** 0.7) : a; }, at = (a: number, v: number, off = 0): V3 => { const w = (r + 1.2) * (1 - 0.3 * v * v) - off; return [sin(a) * w, 3 + cos(a) * (crest(h, v) - off - 3), 1 + v * SKULL]; }, skull = (u: number, v: number, off = 0): V3 => at((u * 2 - 1) * open(v, Math.sign(u - 0.5)), v, off);
  k.group({ at: [q.x, q.y, q.z], rot: (o.face ?? q.yaw) + 180 }, () => {
    for (const inside of [false, true]) k.add(sheet(26, 12, (u, v) => skull(u, v, inside ? 0.9 : 0), { flip: !inside, size: [40, SKULL] }), bone([0, 0, 0], inside ? { tint: '#d9c3a2' } : {})); const edge = (u: number): V3[] => [0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => skull(u, v, 0.45));
    k.add(sheet(8, 12, (u, v) => at((u * 2 - 1) * 40, v), { flip: true }), { mat: '', only: 'collision', surf: { type: 'road', foot: 'wood' } });
    for (const u of [0, 1]) k.tube(edge(u), 0.62, bone([0, 0, 0], { sides: 7 })); for (const v of [0, 1]) k.tube(Array.from({ length: 17 }, (_, i) => skull(i / 16, v, 0.45)), v ? 0.85 : 0.65, bone([0, 0, 0], { sides: 7 }));
    for (let i = 0; i < 9; i++) { const [x, y, z] = skull(0.06 + i * 0.11, 1, 0.45), a = (0.06 + i * 0.11 - 0.5) * 2 * open(1); k.group({ at: [x, y, z], rot: [180, 0, a * 0.55] }, () => k.cone(0.8, 2.2 + (i % 2) * 0.8, bone([0, 0, 0], { tint: '#ffffff', sides: 6 }))); }
    for (const e of [-1, 1]) { const [x, y, z] = skull(0.5 + e * 0.28, 0.5); k.group({ at: [x, y, z], rot: [0, e * 52, 0] }, () => { k.group({ rot: [-22, 0, 0] }, () => { k.torus(3.1, 0.75, bone([0, 0, 0.3], { rot: [90, 0, 0], seg: 22, sides: 7 })); k.ball(3, flat('#17325c', [0, 0, -0.7], { scale: [1, 1, 0.5], seg: 16, solid: false })); k.ball(0.75, lamp('#ffe58a', [e * -0.7, 0.5, 0.9], { seg: 10 })); }); }); }
  });
}
interface Bone { x: number; y: number; z: number; yaw: number }
/** `cheek`: on this side of the skull (1 = its left) the bone ends higher up, for a way that leaves through there. */
interface Fish { r?: number; h?: number; tint?: Hex; face?: number; cheek?: 1 | -1 }
/** Length of the skull, half the width of the back, and how many places of `fishBack` lie on the skull before the strip begins. */
const SKULL = 30, BACK = 3, SNOUT = 4;
/** How high the way over the skull is, from the neck (v = 0) to the lip (1): low enough there for a leap at half weight, and so evenly round that nobody who runs up it at half weight takes off again. */
const crown = (h: number, v: number): number => h + 1.9 - 2.3 * v - 4.8 * v * v;
const crest = (h: number, v: number): number => crown(h, v) - 0.6 * Math.max(0, 1 - v / 0.4); // the bone itself, a little lower where the plates lie on it
/** The way over the fish: from the lip up over the skull, along the back and to the end of the tail. The strip on the back begins at index 4. */
export function fishBack(spine: readonly Bone[], o: Fish = {}): V3[] {
  const h = o.h ?? 18, q = spine[0], a = o.face ?? q.yaw, e = spine[spine.length - 1], on = (v: number, y: number): V3 => [q.x - sin(a) * (1 + v * SKULL), q.y + y, q.z - cos(a) * (1 + v * SKULL)];
  return [...[1, 0.86, 0.7, 0.55, 0.42, 0.2].map((v) => on(v, crown(h, v))), ...spine.map((b): V3 => [b.x, b.y + h + 1.9, b.z]), [e.x + sin(e.yaw) * 6, e.y + h + 1.9, e.z + cos(e.yaw) * 6]];
}

/** A clam that keeps a light on: a pearl between two shells, beside a way. Its hinge is behind it (-z). */
export function clam(k: TrackKit, at: V3, o: { rot?: number; scale?: number; seed?: number } = {}): void {
  const c = ['#ff9fb4', '#ffb27a', '#b7a4f2'][(o.seed ?? 0) % 3], name = `clam${(o.seed ?? 0) % 3}`; if (!k.hasProp(name)) k.prop(name, () => {
    const half = (flip: boolean): Shape => sheet(14, 4, (u, v) => { const a = 180 * u, w = v * (1 + 0.06 * Math.cos(u * Math.PI * 14)); return [cos(a) * w * 1.7, Math.sin(v * Math.PI) * 0.12 + (1 - v * v) * 0.55, sin(a) * w * 1.9]; }, { flip, size: [6, 2] });
    for (const [x, tint] of [[8, c], [-64, c]] as const) k.group({ at: [0, 0.35, -0.9], rot: [x, 0, 0] }, () => { k.add(half(false), { mat: 'leaf', tint, solid: false }); k.add(half(true), { mat: 'leaf', tint: '#fff3ea', at: [0, x > 0 ? 0.08 : -0.08, 0], solid: false }); });
    k.ball(0.55, lamp('#fff6d8', [0, 1.2, 0.2], { seg: 12 }));
  });
  k.place(name, { at, rot: o.rot ?? 0, scale: o.scale ?? 1, solid: false });
}

/** The front of a house that was cut out of the rock: steps, four columns, a gable, a dark door and somebody's light in two windows. The rock begins behind it. `body` = how wide it is behind the steps. */
export function facade(k: TrackKit, o: Place & { size?: number; icon?: 'fish' | 'yarn' | 'paw' | 'cat'; lit?: boolean; body?: number }): void {
  k.group({ at: o.at, rot: o.rot ?? 0, scale: o.size ?? 1 }, () => {
    k.box(o.body ?? 23, 17, 22, { mat: 'marble', at: [0, -1, -11.4], tint: 0.86, id: 0.31 }); for (let i = 0; i < 3; i++) k.box(23 - i * 1.6, 0.8, 7.4 - i * 1.7, { mat: 'marble', at: [0, i * 0.8 - 1, 2.4 - i * 0.6], id: 0.3 + i * 0.07 });
    for (const x of [-8.8, -3.6, 3.6, 8.8]) column(k, [x, 1.2, 1.4], { h: 13.6, r: 0.95, sisal: false }); k.box(22, 1.7, 5, { mat: 'marble', at: [0, 14.7, 0.6], solid: false, id: 0.44 });
    k.extrude([[-12, 0], [12, 0], [0, 6.4]], 4.8, { mat: 'marble', at: [0, 16.3, 0.6], solid: false, id: 0.52 }); k.extrude([[-8.4, 0], [8.4, 0], [0, 4.4]], 0.3, flat('#6fb6c4', [0, 16.9, 3.1], { solid: false })); k.sign({ at: [0, 18.4, 3.36], size: [2.7, 2.7], icon: o.icon ?? 'fish', fg: C.gold });
    k.box(4.4, 9.4, 0.5, flat('#173f63', [0, 1.4, -0.3], { solid: false })); k.box(5.6, 0.7, 0.9, { mat: 'marble', at: [0, 10.8, -0.1], solid: false }); for (const x of [-6.2, 6.2]) { k.box(2, 3.4, 0.4, o.lit === false ? flat('#173f63', [x, 5.6, -0.25], { solid: false }) : lamp('#ffd27a', [x, 5.6, -0.25])); k.box(2.9, 0.5, 0.8, { mat: 'marble', at: [x, 5, -0.1], solid: false }); k.box(0.24, 3.4, 0.2, flat('#fff3da', [x, 5.6, 0.02], { solid: false })); }
  });
}

/** Somebody else who came to the beach and lay down: a cat of wet sand, as long as a bus, with shells for eyes. Looks +z. */
export function sandCat(k: TrackKit, o: Place & { size?: number }): void {
  const m = { mat: 'castle', id: 0.62 }; k.group({ at: o.at, rot: o.rot ?? 0, scale: o.size ?? 1 }, () => {
    k.ball(8, { ...m, at: [0, 0.4, -5], scale: [1, 0.86, 1.5], seg: 22, part: 0.56 }); k.ball(5.4, { ...m, at: [0, 6.4, 6.4], scale: [1.14, 0.95, 0.95], seg: 20 }); k.ball(1.9, { ...m, at: [-1.3, 5, 11.1], scale: [1, 0.75, 0.7], seg: 10 }); k.ball(1.9, { ...m, at: [1.3, 5, 11.1], scale: [1, 0.75, 0.7], seg: 10 }); k.ball(0.75, flat('#d8736a', [0, 6.3, 11.7], { seg: 8, squash: 0.7, solid: false }));
    for (const q of [-1, 1]) { k.group({ at: [q * 3.3, 9.8, 5.8], rot: [0, 0, -q * 18] }, () => k.cone(2.1, 4.2, { ...m, sides: 10 })); k.ball(2.4, { ...m, at: [q * 3.2, 0.6, 11], scale: [1, 0.75, 1.6], seg: 12 }); k.tube([-1, -0.5, 0, 0.5, 1].map((u) => [q * 2.6 + u * 1.3, 7.6 - (1 - u * u) * 0.8, 6.4 + 5.35 * Math.sqrt(1 - ((q * 2.6 + u * 1.3) / 6.2) ** 2)] as V3), 0.2, flat('#6d4526', [0, 0, 0], { sides: 5, solid: false })); for (const a of [-0.5, 0.5]) k.tube([[q * 3.4, 5.6 + a * 0.4, 10.6], [q * 7.4, 5.8 + a * 2, 10.2]], 0.12, flat(C.drift, [0, 0, 0], { sides: 4, solid: false })); }
    k.tube([[6.6, 1, -12], [10.4, 1.2, -5], [9.6, 1.1, 2.4], [6.2, 0.9, 7]], (u) => 1.9 - u * 0.5, { ...m, sides: 9 });
  });
}
