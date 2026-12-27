// The second half of Yarnbow Road: loop and corkscrew, the glide, the ring, the planet with the pole, the cat's cradle. Returns the main line of every place and
// adds the other ways through. The scenery that goes with it is in yarnbow_sights.ts. With `back` the same places are laid out for those who come the other way: line and pads
// are turned round, and other ways through are left to the Backside.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, CHIN_Y, DIP, DRIFT, flight, HOLE, HOOK, HOOK_UP, lean, LINK_Y, LIP_Y, LOOP_Y, M, POLE_L, POLE_R, POLE_TOP, POLE_UP, REACH, SAT, tilt } from './yarnbow_plan.ts';
import { add, arc, chain, clamp, cos, crumbs, ease, from, glide, hem, keys, mix, off, pad, path, PURL, sin, slim, turn } from './yarnbow_shapes.ts';
import type { Alt, Pt } from './yarnbow_shapes.ts';

/** Where the stream of stars carries whoever leaps into it on the Backside: `left` of the middle at the start, at some distances before the edge of the road. */
const climb = (left: number, d: number[]): RouteNode[] => d.map((x) => ({ p: from(at(M.land - 6 - x), keys([[0, 73], [27, 83], [52, 95], [76, 95]])(x), 0, left * (1 - ease(x / 70)), 0), w: 4, air: true }));
/** Where the great glide begins. */
const LIP = from(at(M.lip), LIP_Y, -2.2, 0, -0.6);
const RAINBOW = { mat: 'rainbow', under: 'purl' }, D = Math.PI / 180;

// ----------------------------------------------------------------------------------------------------- loop, corkscrew, launch
/** The end of the road curls up: height at a distance from the corkscrew. */
const curl = keys([[0, 0], [4.4, 0.25], [9, 0.8], [14, 1.9], [20, 3.8], [25, 5.7]]);
export const lastWool = (d: number): Pt => ({ p: from(at(M.curl), LINK_Y + HOOK_UP, d, 0, curl(d)), w: 7.2 + (d - 4.4) * 0.03 });
export function loopAndHook(k: TrackKit, back = false): RouteNode[] {
  // the loop opens like a spiral: radius 20 at the foot, 11.5 at the end, so it lets go 12 higher than it began and nobody can hop across
  const o = at(M.loop), q = at(M.hook), c = at(M.curl), Y = LINK_Y + HOOK_UP, w = 7.2, R = 9;
  const run = chain([
    { len: 6, fn: (t) => ({ p: from(o, LOOP_Y, -6 + 6 * t, 0, 0), w }) },
    { len: 101, fn: (t) => { const a = 360 * t; return { p: from(o, LOOP_Y, 16 * sin(a) + 4.5 * (sin(a / 2) + sin(1.5 * a) / 3), DRIFT * ease(t), 16 * (1 - cos(a)) + 4.5 * (4 / 3 - cos(a / 2) - cos(1.5 * a) / 3)), w, up: turn(o, -sin(a), 0, cos(a)) }; } },
    { len: 8, fn: (t) => ({ p: from(q, LINK_Y, -8 + 8 * t, 0, 0), w }) },
    // once around the crochet hook
    { len: 106, fn: (t) => { const a = 360 * glide(t, 0.32); return { p: from(q, LINK_Y, HOOK * t, R * sin(a), HOOK_UP * glide(t, 0.25) + R - R * cos(a)), w: w + 1.3 * ease((t - 0.08) / 0.14) * ease((1 - t) / 0.2), up: turn(q, 0, -sin(a), cos(a)) }; } },
    { len: 4.4, fn: (t) => ({ p: from(c, Y, 4.4 * t, 0, curl(4.4 * t)), w }) },
  ]);
  const r = path(k, run.fn, 0, run.length, { ...RAINBOW, surf: 'sticky', step: 1.2, ends: 'none' });
  if (back) { hem(k, r, 82, r.length, -1, YARN[0], { r: 0.6, up: 7, down: 7 }); hem(k, r, 78, 210, 1, YARN[6], { r: 0.6, up: 7, down: 7 }); crumbs(k, r, 134, 194, 6, -1.2); crumbs(k, r, 34, 70, 5); const inner = keys([[134, 1], [156, 3.2], [186, 3], [214, 0]]), n = slim(r.nodes(3, r.length - 1, 5.5), 1.2); n.forEach((q, i) => { const s = 3 + ((r.length - 4) * i) / (n.length - 1); q.p = off(r.at(s), -inner(s)); if (s > 100) q.w = 2.6; }); return n.reverse(); }
  // the end of the road: it curls up a little and frays
  const e = path(k, lastWool, 4.4, 20, { ...RAINBOW, surf: 'ramp', ends: 'end' });
  const air = (d: number): RouteNode => ({ p: flight(d), w: 5, air: true });
  // bots aim at a point ahead, and on the inside of a cylinder that point is always too near to them sideways: the line leads them back to the middle
  const inner = keys([[160, 0], [192, 3], [222, 3.2], [238, 1]]), turnRound = slim(r.nodes(5, r.length - 3, 5.5), 1.2); turnRound.forEach((n, i) => { const s = 5 + ((r.length - 8) * i) / (turnRound.length - 1); n.p = off(r.at(s), -inner(s)); if (s > 106) n.w = 2.6; }); // and where the line is this narrow they do not try to drift
  hem(k, r, 82, r.length, -1, YARN[0], { r: 0.6, up: 7, down: 0 }); hem(k, e, 0, 13, -1, YARN[0], { r: 0.6, up: 0, down: 9 }); hem(k, r, 116, 206, 1, YARN[6], { r: 0.6, up: 7 }); // falling off upside down teaches nobody anything: red wool along the left edge, violet along the right
  crumbs(k, r, 40, 74, 5); crumbs(k, r, 134, 194, 6, -1.2);
  return [...turnRound, ...slim(e.nodes(3.5, 12, 4.5), 1.4).map((n, i) => (i ? n : { ...n, tag: 'edge' })), { p: LIP, w: 4.6, jump: 'glide' }, ...[10, 20, 32, 44, 58, 72, 86, 98].map(air)];
}

// --------------------------------------------------------------------------------------------------------------- the rings
export function ring(k: TrackKit, alts: Alt[], back = false): RouteNode[] {
  const W = keys([[M.land, 9.5], [M.ring + 6, 9.3], [M.ring + 30, 9.3], [M.ringEnd - 4, 9], [M.pole - 5, 8]]), O = keys([[M.ring - 4, 0], [M.ring + 24, 1.7], [M.ringEnd - 4, 1.6], [M.pole - 8, 0]]) /* wider on the outside, where cats run who still have the boost of their landing */, B = keys([[M.ring - 6, 0], [M.ring + 20, 14], [M.pole - 42, 14], [M.pole - 18, 0]]);
  const c = path(k, (s): Pt => { const [x, , z] = from(at(s), 0, 0, O(s), 0); return { p: [x, s > M.ringEnd ? CHIN_Y : tilt(x, z), z], w: W(s), bank: B(s) }; }, M.land - 6, M.pole - 5, { mat: 'ring', under: 'purl', ends: 'start' });
  // CATSINI: whoever takes off from the right half of the ramp and keeps right comes down on the inner ring, which is narrow and has two pads; back across the gap at its end
  { const R = 37.6, end = back ? 80 : 64 /* longer for those who enter there */, a0 = Math.atan2(at(M.ring).x - SAT[0], at(M.ring).z - SAT[2]) / D, P = (deg: number, r = R, up = 0): V3 => { const x = SAT[0] + r * sin(a0 - deg), z = SAT[2] + r * cos(a0 - deg); return [x, tilt(x, z) - 0.6 + up, z]; }, wide = keys([[-6, 4.4], [18, 3.3], [62, 3.3], [80, 4.6]]);
    const inner = path(k, (d) => ({ p: P(d), w: wide(d), bank: 12 }), -8, end, { mat: 'ring', under: 'purl' }), N = (d: number, x: Partial<RouteNode> = {}): RouteNode => ({ p: P(d), w: wide(d) - 0.7, ...x }); for (const t of [0.42, 0.8]) pad(k, inner, inner.length * t, 0, { w: 3.8, power: back ? 0.8 : t < 0.5 ? 1.1 : 1.6, back }); crumbs(k, inner, inner.length * 0.48, inner.length * 0.74, 4);
    // loose wool fills the division: whoever drifts over the inner edge of the road is slowed down and not lost
    k.add(G.sweep(c.frames.filter((f) => f.s > M.ring - M.land - 1 && f.s < M.ringEnd - M.land + 6), (f) => { const deg = a0 - Math.atan2(f.pos.x - SAT[0], f.pos.z - SAT[2]) / D, d = clamp(deg * D * R, -8, end), e = P(deg, R + wide(d) * cos(12), wide(d) * sin(12) - 0.12), v = [e[0] - f.pos.x, e[1] - f.pos.y, e[2] - f.pos.z]; return [[f.w - 0.1, -0.12], [Math.max(f.w + 0.2, v[0] * f.right.x + v[1] * f.right.y + v[2] * f.right.z), v[0] * f.up.x + v[1] * f.up.y + v[2] * f.up.z]]; }, { smooth: true }), { mat: 'purl', tint: PURL, surf: 'rough' });
    const b = P(79, 47.8, 0.5);
    // the other way round: over the wool onto the inner ring, and out of its end straight into the stream of stars
    if (back) alts.push({ name: 'catsini', from: 'ringout', to: 'sill', weight: 0.35, skill: 0.4, nodes: [{ p: P(86, 48.5, 0.5), w: 3 }, { p: P(80, 45, 0.3), w: 3 }, { p: P(73, 40.4, 0.2), w: 2.8 }, N(66), N(56), N(46), N(36), N(26), N(16), N(6), { ...N(-6), jump: 'glide' }, ...climb(-9, [20, 40, 60])] });
    else alts.push({ name: 'catsini', from: 'edge', to: 'ringout', weight: 0.4, skill: 0.4, nodes: [{ p: from(at(M.lip), LIP_Y, -7, -2.6, -2.1), w: 3.4 }, { p: from(at(M.lip), LIP_Y, -2.2, -3.4, -0.6), w: 3, jump: 'glide' }, ...[10, 20, 32, 44, 58, 72, 86, 98].map((d): RouteNode => ({ p: flight(d, -3.9 - d * 0.1), w: 4, air: true })), N(5), N(16), N(26), N(36), N(46), N(54), { ...N(end - 4), jump: 'tap' }, ...arc(P(end - 4), b, 2, 2), { p: b, w: 3 }] }); }
  hem(k, c, M.ring - M.land + 6, c.length - 0.5, -1, '#ffd0a0', { down: 0 }); // the outside of the bend, where everybody arrives with the boost of the landing; the thread to the moth hole takes over from it
  const line = slim(c.nodes(back ? 22 : 17, c.length - 2, 9), 1.5); return back ? line.reverse() : line;
}

// ------------------------------------------------------------------------------------------------------------- over the pole
export function planet(k: TrackKit, alts: Alt[], back = false): RouteNode[] {
  const o = at(M.pole), half = POLE_L / 2, r = REACH - DIP, w = 6.5, T = POLE_TOP, dip = DIP * T * D, cap = 2 * r * T * D;
  const way = chain([
    { len: 5, fn: (t) => ({ p: from(o, CHIN_Y, -5 + 5 * t, 0, 0), w: mix(8, w, ease(t)) }) }, // narrower from here: the thread to the moth hole passes on the left
    { len: dip, fn: (t) => ({ p: from(o, CHIN_Y, DIP * sin(T * t), 0, DIP - DIP * cos(T * t)), w, up: turn(o, -sin(T * t), 0, cos(T * t)) }) },
    { len: cap, fn: (t) => { const a = T - 2 * T * t; return { p: from(o, CHIN_Y, half - r * sin(a), 0, POLE_UP + r * cos(a)), w, up: turn(o, -sin(a), 0, cos(a)) }; } },
    { len: dip, fn: (t) => { const a = T * (1 - t); return { p: from(o, CHIN_Y, POLE_L - DIP * sin(a), 0, DIP - DIP * cos(a)), w, up: turn(o, sin(a), 0, cos(a)) }; } },
  ]);
  const road = path(k, way.fn, 0, way.length, { ...RAINBOW, surf: 'sticky', step: 1.2, ends: 'none' });
  // the ball itself: everything on it is down, wherever you stand. Around the moth hole it has no surface
  const c = from(o, CHIN_Y, half, 0, POLE_UP), H = HOLE, a = from(o, CHIN_Y, half, H.left, H.up), d = turn(o, 1, 0, 0), ball = G.sphere(POLE_R, { seg: 64 }), near = (x: number, y: number, z: number): number => { const u = [x + c[0] - a[0], y + c[1] - a[1], z + c[2] - a[2]], t = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; return Math.hypot(u[0] - d[0] * t, u[1] - d[1] * t, u[2] - d[2] * t); };
  k.add(ball, { mat: 'pole', at: c, solid: false }); const col = G.shape(); col.p = ball.p; col.n = ball.n; col.uv = ball.uv; for (let i = 0; i < ball.i.length; i += 3) { const [p, q, s] = [ball.i[i] * 3, ball.i[i + 1] * 3, ball.i[i + 2] * 3], m = (e: number): number => (ball.p[p + e] + ball.p[q + e] + ball.p[s + e]) / 3; if (near(m(0), m(1), m(2)) > H.r + 1.3) col.i.push(ball.i[i], ball.i[i + 1], ball.i[i + 2]); } k.add(col, { mat: '', only: 'collision', at: c, surf: 'sticky' });
  // MOTH HOLE: a thread leads straight through
  const side = keys([[-12, 4.6], [-6, 5.4], [18, 10.9], [24, 11], [68, 11], [74, 10.9], [98, 5], [103, 4.4]]), low = keys([[-12, -0.5], [-6, -0.2], [2, -0.2], [11, 0], [80, 0], [90, -0.2], [98, -0.2], [104, -0.5]]); // its edge must not stick out of the main road
  const full = Math.sqrt(H.r ** 2 - H.up ** 2), roomy = keys([[9, 2.7], [18.5, full], [half * 2 - 18.5, full], [half * 2 - 9, 2.7]]); // inside, the floor reaches from wall to wall: nobody can slip down beside it
  const hole = path(k, (s) => ({ p: from(o, CHIN_Y, s, side(s), low(s)), w: roomy(s) }), -9, 101, { ...RAINBOW, band: 1, cordR: 0.24, thick: 0.5 }); for (const [a, b, q, up, down] of [[2.5, 29.5, -1, 0, 0], [back ? 20 : 13 /* whoever comes down from the pole must not run into its slant */, 29.5, 1, 5, 0], [81, 106, -1, 0, 0], [81, 92, 1, 0, 5]] as [number, number, 1 | -1, number, number][]) hem(k, hole, (a * hole.length) / 110, (b * hole.length) / 110, q, '#ffa63d', { r: 0.6, up, down }); // a gutter into the hole and out of it
  const n = 30, half2 = Math.sqrt(POLE_R ** 2 - H.left ** 2 - (POLE_UP - H.up) ** 2);
  const wall = G.sweep(G.curve([-1, 1].map((q) => ({ p: from(o, CHIN_Y, half + q * (half2 + 1.6), H.left, H.up) })), { step: 3 }), () => Array.from({ length: n + 1 }, (_, i): [number, number] => [-H.r * sin((i * 360) / n), H.r * cos((i * 360) / n)]), { smooth: true }); k.add(wall, { mat: 'inside', surf: 'slick' }); // seen from inside
  for (const q of [-1, 1]) k.tube(Array.from({ length: 26 }, (_, i): V3 => { const a = (i / 26) * 360, x = H.left + (H.r + 0.15) * sin(a), y = H.up + (H.r + 0.15) * cos(a), z = Math.sqrt(Math.max(0, POLE_R ** 2 - x * x - (y - POLE_UP) ** 2)); return from(o, CHIN_Y, half + q * z + k.rng.range(-0.25, 0.25), x + k.rng.range(-0.12, 0.12), y + k.rng.range(-0.12, 0.12)); }), 0.55, { mat: 'strand', tint: '#1d9c92', closed: true, sides: 7, solid: false });
  if (back) k.zone('wind', from(o, CHIN_Y, half - 6, 0, POLE_UP + r + 1), [22, 22, 74], { rot: o.yaw, dir: [0, -150, 0], name: 'over the pole' }); // whoever gets off a roomba on the steep climb would sail clean over the planet and past the ring
  k.zone('reverb', from(o, CHIN_Y, half, H.left, H.up), [2 * H.r, 2 * H.r, 2 * half2], { rot: o.yaw, power: 0.8, name: 'moth hole' });
  const through: RouteNode[] = [{ p: from(o, CHIN_Y, -25, 0.6, 0.3), w: 4 }, { p: from(o, CHIN_Y, -15, 3.2, 0), w: 3.2 }, ...Array.from({ length: 13 }, (_, i): RouteNode => { const s = -5 + i * 8.6; return { p: from(o, CHIN_Y, s, side(s), low(s)), w: 2.5 }; })];
  alts.push(back ? { name: 'moth', from: 'chin', to: 'ringend', weight: 0.45, skill: 0.3, nodes: through.reverse() } : { name: 'moth', from: 'ringend', to: 'chin', weight: 0.45, skill: 0.3, nodes: through });
  k.items(from(o, CHIN_Y, half, 0, POLE_UP + r), o.yaw, { gap: 2.4 }); crumbs(k, road, road.length * 0.6, road.length * 0.8, 5); crumbs(k, hole, 34, 70, 5);
  const line = slim(road.nodes(5, road.length - 1, 6), 1.3); return back ? line.reverse() : line;
}

// ------------------------------------------------------------------------------------------------------------- cat's cradle
export function cradleSpan(k: TrackKit, alts: Alt[], back = false): RouteNode[] {
  const SWAY = 5.5; // no more: the string has to stay above the road, so that whoever slips off it is still in the race. Three long waves: in shorter ones a drift carries cats over the edge
  const a = M.pole + POLE_L, b = M.jowl, W = keys([[a, 6.5], [a + 9, 8.3], [b, 8.6]]), high = (s: number): number => mix(CHIN_Y, 58, ease((s - a) / (b - a))), share = (s: number): number => clamp((s - M.cradle) / (b - M.cradle), 0, 1);
  const P = (s: number): V3 => { const t = share(s); return from(at(s), high(s), 0, SWAY * Math.sin(t * Math.PI * 3) * ease(Math.min(t, 1 - t) * 6), 0); }, n = 36, L = lean(Array.from({ length: n + 1 }, (_, i): Pt => ({ p: P(mix(a, b, i / n)) })), 12), bank = keys(L.map((p, i) => [mix(a, b, i / n), p.bank ?? 0]));
  const c = path(k, (s) => ({ p: P(s), w: W(s), bank: bank(s) }), a, b, { ...RAINBOW, ends: 'none' });
  // THE STRING: the road sways from side to side, the string goes straight on
  const s0 = M.cradle + 9, s1 = b - 13, line = (s: number, up = 0): V3 => { const t = (s - s0) / (s1 - s0); return from(at(s), high(s), 0, 0.6 * Math.sin(t * 9), 0.85 + 1.5 * Math.sin(Math.PI * clamp(t, 0, 1)) + up); }, m = 24; k.rail(Array.from({ length: m + 1 }, (_, i) => line(mix(s0, s1, i / m))), { r: 0.34, mat: 'string', tint: YARN[2], sides: 9 });
  k.kibble(Array.from({ length: 9 }, (_, i) => line(mix(s0 + 12, s1 - 8, i / 8), 1.3)), 7, 0);
  const hop = from(at(s0 - 7), high(s0 - 7), 0, 1.2, 0), on = (i: number): V3 => line(mix(s0 + 1.5, s1, i / 15), 0.34);
  if (back) alts.push({ name: 'string', from: 'jowl', to: 'chin', weight: 0.4, skill: 0.4, nodes: [{ p: P(s1 + 14), w: 3.6 }, { p: P(s1 + 6.5), w: 2.4, jump: 'tap' }, ...Array.from({ length: 16 }, (_, i): RouteNode => ({ p: on(15 - i), w: 1, ...(i === 15 ? { air: true } : { rail: true }) })), { p: hop, w: 4 }] });
  else alts.push({ name: 'string', from: 'chin', to: 'jowl', weight: 0.4, skill: 0.4, nodes: [{ p: from(at(s0 - 18), high(s0 - 18), 0, 0.6, 0), w: 3.6 }, { p: hop, w: 2.4, jump: 'tap' }, ...Array.from({ length: 16 }, (_, i): RouteNode => ({ p: line(mix(s0 + 1.5, s1, i / 15), 0.34), w: 1, ...(i === 15 ? { air: true } : { rail: true }) })), { p: P(s1 + 8), w: 4 }] });
  const way = slim(c.nodes(6, c.length - 4, 9), 1.4); return back ? way.reverse() : way;
}
