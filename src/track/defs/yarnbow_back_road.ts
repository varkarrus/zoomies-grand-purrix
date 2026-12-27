// The new road of Unravelled: the stream of stars that carries everybody up over the cut thread, the way along the crochet hook, the colours that part twice, and the wave before the finish.
// Everything is laid out in the front's direction, by distance of its plan, and driven towards smaller distances: `r` in the names of helpers means "as the runner sees it".
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { rotQuat } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, BAND, GREEN, HIGH, HOOK, HOOK_UP, LEAN, LINK_Y, M, ROPE, SPLIT, spot, strandAt, tilt, WIDE } from './yarnbow_plan.ts';
import { add, arc, chain, clamp, course, cos, crumbs, ease, frames, from, hem, keys, mix, off, pad, path, PURL, sin, slim, turn, web } from './yarnbow_shapes.ts';
import type { Alt, Course, Pt } from './yarnbow_shapes.ts';

const RAINBOW = { mat: 'rainbow', under: 'purl' };

// ------------------------------------------------------------------------------------------------- up over the cut thread
/** The road ends here, and there it goes on: 76 farther and 24 higher. */
export const EDGE = M.land - 6, SILL = M.curl + 30, SILL_Y = LINK_Y + HOOK_UP;
/** Where the stream carries a cat, `d` units after the edge. */
export const rise = (d: number, left = 0): V3 => from(at(EDGE - d), keys([[0, 65], [8, 69], [16, 75], [27, 83], [40, 91], [52, 95], [64, 97], [76, 95.5], [88, 91.5], [97, 85.5]])(d), 0, left, 0);
export function stream(k: TrackKit): RouteNode[] {
  // what is left of the end of the road: a wide sill, so that nobody has to aim
  const sill = path(k, (s): Pt => ({ p: from(at(s), SILL_Y + 0.9 * ease((s - M.curl - 6) / 18), 0, 0, 0), w: mix(7.2, 11.5, ease((s - M.curl - 4) / 16)) }), M.curl, SILL, { ...RAINBOW, ends: 'end' });
  const u = (s: number): { x: number; z: number; yaw: number; s: number } => at(s), up = (name: string, s: number, y: number, size: V3, lift: number, most: number, ahead = 0): void => { const q = u(s); k.zone('wind', from(q, y, 0, 0, 0), size, { rot: q.yaw, dir: turn(q, -ahead, 0, lift), power: most, name }); };
  up('geyser', EDGE - 22, 26, [62, 100, 56], 150, 22, 10); up('geyser', EDGE - 60, 26, [62, 118, 30], 150, 15, 10); up('geyser', EDGE - 60, 87, [62, 10, 40], 80, 4); // strong below, and just enough to be carried on at the height of the sill
  for (const [d, top, deep, back] of [[63, SILL_Y + 0.5, 25, 45], [84, SILL_Y - 4, 18, 90]]) { const q = u(EDGE - d); k.zone('wind', from(q, (24 + top) / 2, 0, 0, 0), [62, top - 24, deep], { rot: q.yaw, dir: turn(q, back, 0, 60), power: 22, name: 'back into the stream' }); } // whoever was hit on the way up and drifts underneath the sill is blown back to where it goes up
  k.zone('wind', from(u(EDGE - 88), 105, 0, 0, 0), [44, 20, 34], { rot: u(EDGE - 88).yaw, dir: [0, -70, 0], name: 'end of the stream' }); // whoever still flies high over the sill is set down on it, not carried past it
  { const s = G.shape(), n = 54, H = 58; for (let i = 0; i < n; i++) { const o = at(EDGE + 2 - (i * 78) / n), high = i % 3 === 2, b = from(o, (high ? 42 : 20) + k.rng.range(-5, 5), 0, (i % 2 ? 1 : -1) * (high ? k.rng.range(12, 26) : k.rng.range(2, 24)), 0), turned = o.yaw + k.rng.range(-20, 20); for (const y of [turned, turned + 90]) { const x = 1.3 * cos(y), z = -1.3 * sin(y); G.quad(s, [b[0] - x, b[1], b[2] - z], [b[0] + x, b[1], b[2] + z], [b[0] + x, b[1] + H, b[2] + z], [b[0] - x, b[1] + H, b[2] - z], [i + 0.001, 0, i + 0.999, H]); } } k.add(s, { mat: 'geyser', solid: false }); }
  // star rings, one above the other: whoever flies through all of them comes down in the middle of the sill
  ([[16, 0], [31, 1.4], [46, -1.4], [61, 0]] as [number, number][]).forEach(([d, side], i) => {
    const p = rise(d), q = at(EDGE - d), pts = Array.from({ length: 10 }, (_, j): V3 => { const r = j % 2 ? 6 : 9.8; return [r * sin(j * 36), r * cos(j * 36), 0]; }), pitch = [-32, -30, -18, 0][i];
    k.mover(`star ring ${i + 1}`, { solid: false, motion: (t, pos, quat) => { pos.set(p[0] + cos(q.yaw) * side, p[1] + 0.6 + 0.5 * Math.sin(t * 1.1 + i), p[2] - sin(q.yaw) * side); rotQuat([pitch, q.yaw + 180, t * (i % 2 ? -26 : 26)], quat); }, build: () => { for (let j = 0; j < 10; j += 2) { k.tube([pts[j], pts[j + 1], pts[(j + 2) % 10]], 0.42, { mat: 'thread', tint: YARN[[5, 4, 2, 0][i]] as Hex, straight: true, step: 1, sides: 8 }); k.ball(1.05, { mat: 'thread', tint: '#fff6d8', at: pts[j], seg: 20 }); } } });
  });
  k.kibble([8, 20, 32, 44, 56, 68].map((d) => rise(d)), 6, 0.6); { const q = at(EDGE - 24); k.zone('camera', from(q, 82, 0, 0, 0), [60, 50, 70], { rot: q.yaw, cam: { pitch: -5, fov: 1.1, dist: 1.1 } }); }
  const q = at(EDGE); return [...[14, 3].map((f): RouteNode => { const p = from(q, 0, f, 0, 0); return { p: [p[0], tilt(p[0], p[2]), p[2]], w: 6, ...(f < 9 ? { jump: 'glide' as const } : {}) }; }), ...[12, 26, 42, 58, 70].map((d): RouteNode => ({ p: rise(d), w: 6, air: true, ...(d === 42 ? { tag: 'stream' } : {}) })), ...slim(sill.nodes(8, sill.length - 9, 9), 1.6).reverse().map((n, i) => (i ? n : { ...n, tag: 'sill' }))];
}
/** THE CROCHET HOOK, the short way: everybody else winds around it. A springy cushion on the sill throws cats up to its flat grip, and from there they run down the middle. */
export function hook(k: TrackKit, alts: Alt[]): void {
  const o = at(M.hook), P = (z: number, up = 0, left = 0): V3 => from(o, LINK_Y, z, left, 9 + (HOOK_UP * z) / HOOK + 1.15 + up), S = 5.4, c = from(at(M.curl + 15), SILL_Y, 0, S, 0.4);
  k.bouncePad(c, { r: 2.7, power: 37, mat: 'elastic', rim: 'bounceRim' });
  const F = frames((z): Pt => ({ p: P(z, 0.5), w: mix(3, 1.2, ease((74 - z) / 12)) }), 62, 77); k.add(G.sweep(F, (f) => [[-f.w, -0.9], [-f.w, 0], [f.w, 0], [f.w, -0.9]]), { mat: 'strand', tint: '#ffd84a', surf: 'soft' });
  k.rail([P(66, 0.55), P(56), P(46), P(38, -0.2), P(30, -2.2), P(22, -5), P(14, -7.4), P(7, -8.7)], { r: 0.4, mat: 'string', tint: YARN[2] as Hex, sides: 9 }); k.kibble([P(58, 0.9), P(50, 0.9), P(40, 0.9), P(30, -1.2)], 5, 0);
  k.zone('wind', from(o, LINK_Y + 24, 42, 9, 0), [13, 30, 96], { rot: o.yaw, dir: turn(o, 0, -140, 0), name: 'to the hook' }); // whoever was thrown up at an angle, or by accident, is blown towards the middle
  const rail = (z: number, up: number): RouteNode => ({ p: P(z, up + 0.4), w: 1, rail: true });
  alts.push({ name: 'hook', from: 'stream', to: 'hooked', weight: 0.35, skill: 0.35, nodes: [...([[56, 1.6], [70, 3.6]] as [number, number][]).map(([d, side]): RouteNode => ({ p: rise(d, side), w: 3, air: true })), /* a robot that glides comes down ten units after the spot it aims at: on the cushion */ { p: from(at(M.curl + 25), SILL_Y, 0, S, 0.6), w: 2 }, { p: add(c, [0, 0.5, 0]), w: 2, air: true }, { p: P(80, 5.2, 1.6), w: 2, air: true }, { p: P(71, 0.5), w: 1.8 }, rail(63, 0.3), rail(54, 0), rail(44, 0), rail(36, -0.5), rail(28, -2.8), rail(20, -5.6), { ...rail(9, -8.4), rail: undefined, air: true }] });
}

// ------------------------------------------------------------------------------------------------------ the colours part twice
/** The second of the last lap at which the wide knitting is pulled out, for the slowest class: the leader is still far away by then, and everybody else long past. */
const PULL = 17; const gone = (ctx: MotionContext): number => (ctx.finalT < 0 ? 0 : clamp((ctx.finalT * (ctx.pace ?? 1) - PULL) / 6, 0, 1));
/** Who pulls, and where it ends up. */
export const PAWS: V3 = [226, 78, 152];
/** The openings, by distance after the front's split; the runner meets the second one first. How far open the road is, 0..1. */
const HOLES = [[10, 98], [126, 214]], open = (u: number): [number, number] => { for (const [i, [a, b]] of HOLES.entries()) if (u > a && u < b) return [i, ease(Math.min(u - a, b - u) / 34)]; return [0, 0]; };
/** The middle, which is always there. */
const middle = (u: number): Pt => ({ p: spot(SPLIT + u), w: 2.25 + 1.9 * open(u)[1] });
/** Half of the colours: `q` 1 = red, orange and yellow (the runner's right), -1 = blue, indigo and violet. In every opening one half flies over the other. */
export const half = (q: 1 | -1, u: number): Pt => { const [i, o] = open(u), up = q * (i ? 1 : -1); return { p: spot(SPLIT + u, (up > 0 ? 7.5 : -5.5) * o, q * (9 + 7.4 * o)), w: 6.75 - 1.1 * o, bank: 0 }; };
/** Last lap: a single thread of colour `i`, wide apart from its neighbours and at another height. */
const threadUp = [4, -5, 5, 0, -5, 5, -4], thread = (i: number, u: number): Pt => { const n = 3 - i, o = ease(Math.min(u, ROPE - u) / 78), x = clamp((u - 8) / (ROPE - 16), 0, 1); return { p: spot(SPLIT + u, threadUp[i] * o * (0.75 + 0.25 * cos(x * 720)), n * mix(BAND, 10.4, o)), w: Math.min(4.1, mix(BAND, 10.4, o) / 2 - 0.4 * o) }; };

/** Several bands of the rainbow side by side: like a piece of road, with a cord along either edge. */
function bands(k: TrackKit, F: Frame[], first: number, n: number): void {
  const T = 14, top = G.sweep(F, (f) => Array.from({ length: n + 1 }, (_, i): [number, number] => [-f.w + (2 * f.w * i) / n, 0]), { smooth: true }), m = F.length; let v = 0; const V = [v]; for (let i = 1; i < m; i++) { v += (F[i].s - F[i - 1].s) / clamp((F[i].w * 7) / n / 8, 0.6, 2.2); V.push(v); }
  for (let c = 0; c < n; c++) for (let i = 0; i < m; i++) { const b = (c * m * 2 + i * 2) * 2, a = (first + c) / 7; top.uv[b] = (a + 0.004) * T; top.uv[b + 1] = V[i]; top.uv[b + 2] = (a + 1 / 7 - 0.004) * T; top.uv[b + 3] = V[i]; }
  k.add(top, { mat: 'rainbow', only: 'visual', id: 0.31 }); k.add(G.sweep(F, (f) => [-1, -0.33, 0.33, 1].map((x): [number, number] => [x * f.w, 0])), { mat: '', only: 'collision', surf: 'road' });
  k.add(G.sweep(F, (f) => [[f.w, -0.02], [f.w - 0.25, -0.6], [-f.w + 0.25, -0.6], [-f.w, -0.02]]), { mat: 'purl', tint: PURL, id: 0.36, surf: 'slick' });
  for (const q of [-1, 1]) k.add(G.sweep(F, (f) => Array.from({ length: 7 }, (_, i): [number, number] => { const a = -(i / 6) * Math.PI * 2; return [q * (f.w + 0.09) + Math.cos(a) * 0.26, -0.08 + Math.sin(a) * 0.26]; }), { smooth: true }), { mat: 'cord', only: 'visual', id: 0.52 });
}
/** The same course, a little wider where the runner enters it: a hem that begins there comes in from outside, and nobody meets its end. */
const entry = (c: Course): Course => course(c.frames.map((f) => ({ ...f, w: f.w + 0.6 * ease((f.s - c.length + 9) / 9) })));
/** Turns a list that runs with the front's distances into one for the runner. */
const r = (n: RouteNode[]): RouteNode[] => n.reverse();
export function parting(k: TrackKit, alts: Alt[]): RouteNode[] {
  const green = path(k, middle, 0, ROPE, { ...RAINBOW, band: GREEN, repeat: 3, cordR: 0.24, thick: 0.6 }), G0 = frames(middle, 0, ROPE), row = (a: number, b: number, fn: (u: number) => Pt, w: number, every = 11): RouteNode[] => { const n = Math.max(1, Math.round((b - a) / every)); return Array.from({ length: n + 1 }, (_, i) => ({ p: fn(mix(a, b, i / n)).p, w })); };
  for (const q of [1, -1] as const) hem(k, green, 126, 206, q, YARN[GREEN], { r: 0.45, up: 8, down: 8 }); // the long bend, where the roads beside it lie too low and too far away to catch anybody; in the second opening the middle has no railing
  ([1, -1] as const).forEach((q) => { const F = frames((u) => half(q, u), 0, ROPE), name = q > 0 ? 'warm half' : 'cold half', o = PAWS, m = half(q, ROPE / 2).p;
    k.mover(name, { castShadow: false, motion: (t, pos, quat, ctx) => { const x = gone(ctx); if (x >= 1) { pos.set(0, -4000, 0); quat.identity(); return; } const e = x * x; pos.set((o[0] - m[0]) * e * 1.3, 90 * e + 5 * Math.sin(x * 26) * x, (o[2] - m[2]) * e * 1.3); rotQuat([0, 0, 4 * Math.sin(t * 9) * Math.min(1, x * 4)], quat); }, build: () => {
      bands(k, F, q > 0 ? 0 : 4, 3); const c = course(F); if (q > 0) hem(k, entry(c), c.length - 42, c.length - 1, -1, YARN[0], { r: 0.6, up: 8, down: 0 }); // whoever comes out of the bend too wide is still on the road
      if (q > 0) hem(k, c, (c.length * 46) / ROPE, (c.length * 94) / ROPE, 1, YARN[2], { r: 0.5, up: 8, down: 9, flare: 0 }); // the inside of the lower road: whoever still wants to go back to green here would run off underneath it
      for (const [a, b] of HOLES) { // two pads on the long side, one on the short one; and in the corners of every opening the wool still hangs together
        for (const u of q < 0 ? [a + 26, b - 24] : [(a + b) / 2]) pad(k, c, (c.length * u) / ROPE, 0, { w: 4.4, power: 0.9, back: true });
        for (const [x, y, z] of [[a, a + 22, 1], [b - 22, b, -1]]) { const cut = (H: Frame[]): Course => course(H.filter((f) => { const u = (f.s / H[H.length - 1].s) * ROPE; return u >= x && u <= y; }).map((f, j, all) => ({ ...f, s: f.s - all[0].s }))), high = (t: number): number => 3 * ease((z > 0 ? 1 - t : t) * 1.6); web(k, q > 0 ? cut(F) : cut(G0), q > 0 ? cut(G0) : cut(F), high, YARN[q > 0 ? 2 : 4]); }
      }
    } });
    const on = (u: number): RouteNode => { const x = u < 0 ? u : ROPE + u; return { p: spot(SPLIT + x, 0, q * WIDE(SPLIT + x) * 0.57 * (1 - ease((Math.abs(u) - 4) / 46))), w: 3.4 }; }; // on the whole road, before and after
    for (const [i, [a, b]] of HOLES.entries()) { const up = q * (i ? 1 : -1) > 0, first = i === 1; alts.push({ name: `${up ? 'over' : 'under'} ${first ? 'one' : 'two'}`, from: first ? 'knit' : 'second', to: first ? 'between' : 'split', when: 'early', weight: 0.42, skill: 0.1, nodes: [...(first ? [30, 17] : []).map(on), ...r(row(a, b, (u) => (u === a || u === b ? { p: spot(SPLIT + u, 0, q * 6.6), w: 3 } : half(q, u)), 3.4)), ...(first ? [] : [-6, -17, -28, -39, -50]).map(on)] }); k.kibble([0.3, 0.42, 0.54, 0.66].map((t) => half(q, mix(b, a, t)).p), 4, 0.8); }
  });
  // what is left on the last lap: every colour alone. They come up from below while nobody is near
  k.mover('single threads', { castShadow: false, motion: (_t, pos, quat, ctx) => { const x = ctx.finalT < 0 ? 0 : clamp((ctx.finalT * (ctx.pace ?? 1) - PULL - 3) / 4, 0, 1); pos.set(0, x <= 0 ? -4000 : -95 * (1 - ease(x)), 0); quat.identity(); }, build: () => {
    for (let i = 0; i < 7; i++) { if (i === GREEN) continue; const c = path(k, (u) => thread(i, u), 0, ROPE, { ...RAINBOW, band: i, repeat: 3, cordR: 0.24, thick: 0.5 }); for (const u of [[150, 64], [168, 92], [184, 120, 56], [], [176, 116, 52], [186, 140, 94, 46], [190, 152, 112, 72, 34]][i]) pad(k, c, (c.length * u) / ROPE, 0, { w: 3.6, power: i > 3 ? 0.9 : 0.7, back: true }); if (i === 0 || i > 4) hem(k, i ? c : entry(c), (c.length * (i ? 14 : 66)) / ROPE, (c.length * (i ? 205 : ROPE - 1)) / ROPE, -1, YARN[i], { r: 0.45, up: 7, down: i ? 7 : 0 }); if (i === 6) hem(k, c, (c.length * 24) / ROPE, (c.length * 196) / ROPE, 1, YARN[i], { r: 0.45, up: 7, down: 7 }); }
  } });
  for (let i = 0; i < 7; i++) if (i !== GREEN) { const n = 3 - i, home = (u: number, w: number): RouteNode => ({ p: strandAt(i, u, -n * BAND * (WIDE(SPLIT + u) / 15.75) * ease((u < 0 ? -u - 4 : u - ROPE - 4) / 44)), w }); alts.push({ name: ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'][i], from: 'knit', to: 'split', when: 'final', settle: PULL + 9, weight: 0.3, skill: 0.2, nodes: [home(ROPE + 30, 3), home(ROPE + 18, 2.8), home(ROPE + 7, 2.4), ...r(row(4, ROPE - 6, (u) => thread(i, u), 2.3)), home(-6, 2.4), home(-16, 2.6), home(-27, 3), home(-38, 3.4), home(-49, 4)] }); }
  return r(green.nodes(3, green.length - 3, 9).map((n) => ({ ...n, w: clamp(n.w! - 0.9, 1.9, 2.9) })));
}

// ----------------------------------------------------------------------------------------------------- the wave before the finish
/** What used to be the swoop at the start now stands up like a wave: gravity goes with the road, so one simply runs up it. Between these two distances, and this high. */
export const CREST = 46, TOP_Y = 64, FOOT_Y = 28.5;
const R1 = 13, R2 = 15, T = 78, FACE = (TOP_Y - FOOT_Y - (R1 + R2) * (1 - cos(T))) / sin(T); export const FOOT = CREST + (R1 + R2) * sin(T) + FACE * cos(T);
export function wave(k: TrackKit, alts: Alt[]): RouteNode[] {
  const D = Math.PI / 180, P = (f: number, y: number, a: number): Pt => ({ p: from(at(CREST + f), y, 0, 0, 0), w: WIDE(CREST + f), up: turn(at(CREST + f), sin(a), 0, cos(a)) });
  const run = chain([{ len: R1 * T * D, fn: (t) => P(R1 * sin(T * t), TOP_Y - R1 * (1 - cos(T * t)), T * t) }, { len: FACE, fn: (t) => P(R1 * sin(T) + FACE * t * cos(T), TOP_Y - R1 * (1 - cos(T)) - FACE * t * sin(T), T) }, { len: R2 * T * D, fn: (t) => { const a = T * (1 - t); return P(FOOT - CREST - R2 * sin(a), FOOT_Y + R2 * (1 - cos(a)), a); } }]);
  const c = path(k, run.fn, 0, run.length, { ...RAINBOW, surf: 'sticky', step: 1.2, ends: 'none' }); for (const q of [1, -1] as const) hem(k, c, 2, run.length - 1, q, YARN[q > 0 ? 6 : 0], { r: 0.6, up: 6, down: 6 }); crumbs(k, c, run.length - 8, 8, 6, 0);
  // or in one leap: a button on elastic, sewn to the edge of the road, throws cats over the crest
  const s = FOOT + 13, b = from(at(s), FOOT_Y, 0, 5.6, 0.02); k.bouncePad(b, { r: 3, power: 66, mat: 'elastic', rim: 'bounceRim' });
  const land = from(at(CREST - 12), TOP_Y, 0, 3, 0); alts.push({ name: 'button', from: 'foot', to: 'crest', weight: 0.4, skill: 0.25, nodes: [...([[28, 2.2], [18, 4.3], [10, 5.4]] as [number, number][]).map(([f, side]): RouteNode => ({ p: from(at(s + f), FOOT_Y, 0, side, 0), w: 2.6 })), { p: from(at(s + 5), FOOT_Y, 0, 5.6, 0), w: 2.2, air: true }, { p: add(b, [0, 0.4, 0]), w: 2.2, air: true }, ...arc(b, land, 21, 5), { p: land, w: 4 }] });
  k.kibble([0.2, 0.4, 0.6, 0.8].map((t): V3 => [mix(b[0], land[0], t), mix(b[1], land[1], t) + 84 * t * (1 - t), mix(b[2], land[2], t)]), 4, 0);
  return r(slim(c.nodes(2, c.length - 2, 6), 1.8));
}
/** The road on either side of the wave. */
export const level = (s: number): Pt => ({ p: from(at(s), s > CREST - 1 ? Math.max(FOOT_Y, Math.min(HIGH(s), s < M.ear1 ? FOOT_Y : 99)) : s > 14 ? TOP_Y : HIGH(s), 0, 0, 0), w: WIDE(s), bank: s > 0 && s < M.ear1 - 24 ? 0 : LEAN(s) });
