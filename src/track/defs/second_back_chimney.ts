// MIDNIGHT SNACK, part 4: the way up the chimney. A gangway of planks somebody has knocked together round it, so that the late delivery can go in by the back; a rope down its front for those who would rather use their claws;
// a mouth that swallows whoever comes near it; and what the chimney has to say about all this.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { DIVE, LINK, MOUTH, PLANKS, POST, RAMP } from './second_back_plan.ts';
import { beside, fence, flat, FLUE, ground, inKitchen, KITCHEN, RAD, RANGE } from './second_plan.ts';
import { CREAM, gliding, INK, RED } from './second_parts.ts';

const { x: X, z: Z, r: R, y1: BRIM } = FLUE;
/** A place round the chimney: in which direction from its middle (degrees), how far out. */
const round = (deg: number, off: number, y = 0): V3 => [X + Math.sin(deg * RAD) * off, y, Z + Math.cos(deg * RAD) * off];
/** Where one comes from: behind the chimney, as seen from the kitchen. */
const BEHIND_IT = KITCHEN.yaw;

export function chimney(k: TrackKit, meadow: Road): void { const planked = planks(k, meadow); rope(k, planked); mouth(k); opinions(k); corners(k); }

/** The gangway: deck, kerbs, a railing of ropes on both sides, lanterns, and a trestle under it as soon as the hill falls away. */
function planks(k: TrackKit, meadow: Road): V3 {
  const { w, free, right, room } = PLANKS, tilt = (i: number): number => [0, 0, 0, 0, 0, 0, 0, -1, -2, -3, -3, -3, -3, -4, -6, -7, -7, -7, -7, -7, -7, -7, -7, -7, -6, -3, 0, 0][i];
  const road = k.road(RAMP.map((p, i) => ({ p, w: w[i], bank: tilt(i) })), { mat: 'deck', side: 'oak', thick: 0.7 }), L = road.length, F = road.frames, part = (from: number, to = L): G.Frame[] => F.filter((f) => f.s >= from && f.s <= to), start = (side: number): number => (side > 0 ? right : free);
  const edge = (f: G.Frame, off: number, y: number): V3 => [f.pos.x + f.right.x * off + f.up.x * y, f.pos.y + f.right.y * off + f.up.y * y, f.pos.z + f.right.z * off + f.up.z * y];
  for (const q of [-1, 1]) {
    const from = start(q), E = part(from), rim = (P: [number, number][]) => (f: G.Frame): [number, number][] => (q > 0 ? P.map(([x, y]): [number, number] => [f.w + x, y]) : P.map(([x, y]): [number, number] => [-f.w - x, y]).reverse());
    k.add(G.sweep(E, rim([[-0.03, -0.1], [-0.03, 0.4], [0.55, 0.4], [0.55, -0.8]]), { caps: true }), { mat: 'pale', surf: 'road' });
    // what holds is a sheet as high as the posts and a bit; one slides along it
    k.add(G.sweep(E, rim([[0.25, -0.6], [0.25, 7.5]])), { mat: 'oak', surf: 'slick', only: 'collision' });
    const n = Math.round((L - from - 1) / 6.4), post = (i: number): G.Frame => road.at(from + 0.5 + ((L - from - 1) * i) / n);
    k.deco(() => {
      for (let i = 0; i <= n; i++) { const f = post(i), lit = q > 0 ? i % 3 === 0 : i === 0 || i === n; k.tube([edge(f, q * (f.w + 0.26), -0.7), edge(f, q * (f.w + 0.26), lit ? 5 : 4.4)], 0.24, { mat: 'oak', sides: 6, straight: true, step: 40 }); if (lit) k.ball(0.62, { mat: 'glow', tint: '#ffd98a', at: edge(f, q * (f.w + 0.26), 5.5), seg: 9 }); }
      // three ropes, hanging through a little from post to post
      for (const y of [1.6, 2.8, 4]) k.tube(Array.from({ length: 2 * n + 1 }, (_, i): V3 => { const f = road.at(from + 0.5 + ((L - from - 1) * i) / (2 * n)); return edge(f, q * (f.w + 0.26), i % 2 ? y - 0.3 : y); }), 0.12, { ...flat(CREAM, [0, 0, 0]), sides: 4, step: 3.2 });
    });
    if (q > 0) for (let i = 0; i <= n; i += 6) k.light(edge(post(i), post(i).w - 1.4, 5), '#ffc46a', { intensity: 0.9, radius: 22 });
    // where it lies low there are boards down to the grass
    k.add(G.sweep(part(from, 69), (f) => { const p = edge(f, q * (f.w + 0.1), 0), d = Math.min(-1, ground(p[0], p[2]) - f.pos.y - 1.4); return rim([[0.1, d], [0.1, -0.5]])(f); }), { mat: 'crate', surf: 'slick' });
  }
  // the trestle
  const bents = Array.from({ length: 12 }, (_, i) => road.at(73 + i * 8.6)), legs = bents.map((f) => [-1, 1].map((q): [V3, V3] => { const top = edge(f, q * (f.w - 1.4), -0.6), foot = edge(f, q * (f.w - 0.2), 0); return [top, [foot[0], ground(foot[0], foot[2]) - 0.6, foot[2]]]; })), mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  k.deco(() => {
    const beam = (a: V3, b: V3, r = 0.24): void => { k.tube([a, b], r, { mat: 'oak', sides: 5, straight: true, step: 40 }); };
    legs.forEach(([l, r], i) => {
      const high = l[0][1] - l[1][1], storeys = Math.max(1, Math.round(high / 9)); beam(l[1], l[0], 0.42); beam(r[1], r[0], 0.42);
      for (let j = 0; j < storeys; j++) { const u = j / storeys, v = (j + 1) / storeys; beam(mix(l[0], l[1], v - 0.04), mix(r[0], r[1], v - 0.04)); beam(mix(l[0], l[1], u), mix(r[0], r[1], v - 0.04), 0.16); beam(mix(r[0], r[1], u), mix(l[0], l[1], v - 0.04), 0.16); if (i) for (const s of [0, 1]) beam(mix(...legs[i - 1][s], (i + j) % 2 ? u : v), mix(...legs[i][s], (i + j) % 2 ? v : u), 0.16); }
    });
  });
  // boards on the outer rail say which way the great bend goes, each turned to who comes from 20 units before it
  for (const d of [101, 110, 131, 143]) { const f = road.at(d), g = road.at(d - 20); k.deco(() => k.tube([edge(f, f.w + 0.5, -0.6), edge(f, f.w + 0.5, 6.9)], 0.18, { mat: 'oak', sides: 5, straight: true, step: 40 })); k.sign({ at: edge(f, f.w + 0.2, 6.1), rot: Math.atan2(g.pos.x - f.pos.x, g.pos.z - f.pos.z) / RAD, size: [4.2, 2.5], icon: 'arrowL', fg: RED, bg: CREAM, border: RED }); }
  // outside the bend somebody has a seat with a view
  { const f = road.at(120), yaw = Math.atan2(-f.right.x, -f.right.z) / RAD, at = edge(f, f.w + 3.6, -1.2), foot = edge(f, f.w + 0.8, 0); k.deco(() => { k.box(7, 0.5, 5.4, { mat: 'crate', at, rot: yaw }); for (const s of [-2.8, 2.8]) k.tube([[at[0] + f.tan.x * s + f.right.x * 2, at[1], at[2] + f.tan.z * s + f.right.z * 2], [foot[0] + f.tan.x * s, at[1] - 7, foot[2] + f.tan.z * s]], 0.26, { mat: 'oak', sides: 5, straight: true, step: 40 }); });
    k.spectator([at[0] - f.tan.x * 1.6, at[1] + 0.5, at[2] - f.tan.z * 1.6], yaw + 200, { pose: 'sit' }); k.spectator([at[0] + f.tan.x * 1.7, at[1] + 0.5, at[2] + f.tan.z * 1.7], yaw, { pose: 'wave' }); }
  // the wall along the path comes in to where the railing begins, so that nobody runs into the end of either; and between the two ways there is a notice
  const wing = [0, 6, 12, 18, 24].map((d): V3 => beside(meadow, room - d, -13.4 + 2.4 * (d / 24) ** 1.3)[0]); k.sweep(wing.map((p) => ({ p })), [[-1, -1.6], [-0.9, 2.3], [0.9, 2.3], [1, -1.6]], { mat: 'stone', surf: 'slick', step: 2, caps: true }); fence(k, wing.map(([x, y, z]) => [x, y - 0.5, z]), 22);
  const f = road.at(free + 2.4), foot = edge(f, -f.w - 0.95, 0), arm = (off: number, y: number): V3 => edge(f, -f.w - off, y); k.deco(() => { k.tube([[foot[0], ground(foot[0], foot[2]) - 0.4, foot[2]], arm(0.95, 10.4)], 0.34, { mat: 'oak', sides: 6, straight: true, step: 40 }); k.tube([arm(0.4, 9.7), arm(7.3, 9.7)], 0.22, { mat: 'oak', sides: 6, straight: true, step: 40 }); k.tube([arm(1, 7.6), arm(3.2, 9.6)], 0.16, { mat: 'oak', sides: 5, straight: true, step: 40 }); for (const o of [2.2, 6.2]) k.tube([arm(o, 9.7), arm(o, 8.8)], 0.08, { ...flat(CREAM, [0, 0, 0]), sides: 4, straight: true, step: 40 }); });
  k.sign({ at: arm(4.2, 7.7), rot: Math.atan2(-f.tan.x, -f.tan.z) / RAD, size: [6, 2.5], text: 'DELIVERIES\nround the back', font: 'hand', fg: INK, bg: CREAM, border: INK, double: true });
  const l = road.at(free); return edge(l, -l.w - 0.26, 0);
}

/** A railing of ropes over the grass: posts, three ropes, and what holds. */
function ropes(k: TrackKit, points: V3[]): void {
  const F = G.curve(points.map((p) => ({ p })), { straight: true, step: 1 }), L = F[F.length - 1].s, n = Math.max(1, Math.round(L / 6.4)), at = gliding(F), spot = (s: number, y: number): V3 => { const { x, z } = at(s).pos; return [x, ground(x, z) + y, z]; };
  k.deco(() => { for (let i = 0; i <= n; i++) k.tube([spot((L * i) / n, -0.6), spot((L * i) / n, 4.4)], 0.24, { mat: 'oak', sides: 6, straight: true, step: 40 }); for (const y of [1.6, 2.8, 4]) k.tube(Array.from({ length: 2 * n + 1 }, (_, i) => spot((L * i) / (2 * n), i % 2 ? y - 0.3 : y)), 0.12, { ...flat(CREAM, [0, 0, 0]), sides: 4, step: 3.2 }); });
  fence(k, points.map(([x, y, z]) => [x, y - 1, z]), 13, 0.5);
}

/** The path goes on to the front of the chimney, and there hangs a rope as wide as a road: somebody has always wanted one that size. */
function rope(k: TrackKit, planked: V3): void {
  k.road(LINK.map((p, i) => ({ p, w: [9, 8.6, 6, 5.6, 5.6][i] })), { mat: 'mown', side: 'soil', thick: 3 });
  const { yaw, face, w, y0, top } = POST, at = (u: number, off = 0, y = 0): V3 => { const a = yaw * RAD; return [X - Math.sin(a) * u - Math.cos(a) * off, y, Z - Math.cos(a) * u + Math.sin(a) * off]; };
  k.box(w, top - y0, 2.5, { mat: 'sack', at: at(face - 1.25, 0, y0), rot: yaw, top: 'stone' });
  // paw marks lead up it, there is a pale edge to aim at with a lantern at either end, and a toy hangs from it, as there should
  k.deco(() => { k.group({ at: at(face, 0, top - 0.9), rot: yaw + 180 }, () => k.box(w + 0.1, 0.95, 0.24, { mat: 'pale', at: [0, 0, 0] })); for (const s of [-1, 1]) { const [px, , pz] = at(face - 1.4, s * (w / 2 - 0.8)); k.cyl(0.3, 1.2, flat('#5f3620', [px, top, pz], { sides: 6 })); k.ball(0.75, { mat: 'glow', tint: '#ffd98a', at: [px, top + 1.7, pz], seg: 8 }); } });
  { const [lx, , lz] = at(face + 2.5); k.light([lx, top + 1, lz], '#ffc46a', { intensity: 1, radius: 24 }); }
  for (let i = 0; i < 5; i++) k.sign({ at: at(face + 0.08, i % 2 ? 1.7 : -1.7, 81.6 + i * 2.5), rot: yaw + 180, size: [2.7, 2.7], icon: 'paw', fg: '#fff3d8' });
  const arm = at(face - 1.5, -w / 2 - 3.4, top - 0.4), root = at(face - 1.5, 0.4 - w / 2, top - 0.4); k.deco(() => k.tube([root, arm], 0.24, { mat: 'oak', sides: 6, straight: true, step: 40 }));
  k.mover('toy', { solid: false, motion: (t, p, q) => { p.set(...arm); q.set(0.16 * Math.sin(t * 1.7), 0, 0.12 * Math.sin(t * 1.3), 1).normalize(); }, build: () => k.deco(() => { k.cyl(0.07, 5, flat('#fff3d8', [0, -5, 0], { sides: 4 })); k.ball(1.5, { ...flat('#ff6a9a', [0, -6.2, 0]), seg: 12 }); for (const y of [-0.7, 0.7]) k.torus(1.3, 0.16, { ...flat('#ffd23a', [0, -6.2 + y, 0]), seg: 14, sides: 4 }); }) });
  // ropes on both sides lead up to it; behind the stones, under the planks, there is nothing to do and no way back up: whoever drops down there is fetched as soon as he touches the grass
  const [lx, , lz] = at(face - 1, -w / 2 - 0.3), [rx, , rz] = at(face - 1, w / 2 + 0.3); for (const P of [[[46, -66], [55, -64.4], [64.4, -58.4], [71.4, -50], [lx, lz]], [[planked[0], planked[2]], [rx, rz]]]) ropes(k, P.map(([x, z]): V3 => [x, ground(x, z), z]));
  { const s = G.heightfield(48, -46, 118, 14, 3, (x, z) => ground(x, z) + 0.35), keep: number[] = [], side = (x: number, z: number): number => (rx - planked[0]) * (z - planked[2]) - (rz - planked[2]) * (x - planked[0]); /* only on the far side of the right-hand rope and of the face of the rope */
    for (let i = 0; i < s.i.length; i += 3) { const x = (s.p[3 * s.i[i]] + s.p[3 * s.i[i + 1]] + s.p[3 * s.i[i + 2]]) / 3, z = (s.p[3 * s.i[i] + 2] + s.p[3 * s.i[i + 1] + 2] + s.p[3 * s.i[i + 2] + 2]) / 3, u = (X - x) * Math.sin(yaw * RAD) + (Z - z) * Math.cos(yaw * RAD), off = Math.hypot(x - X, z - Z); if (off > R && u < face - 2.6 && (x > rx + 4 || side(x, z) > 9)) keep.push(s.i[i], s.i[i + 1], s.i[i + 2]); }
    s.i = keep; k.add(s, { mat: '', only: 'collision', surf: 'kill' }); }
}

/** The top of the stack: a hood against the wind on the far side, so that one sees from the planks where they end, and a draught that takes crumbs along, and cats. */
function mouth(k: TrackKit): void {
  const far = BEHIND_IT + 180, F = G.curve(Array.from({ length: 11 }, (_, i) => ({ p: round(far + 52 - i * 10.4, R + 1.5, BRIM + 0.6) })), { step: 1.4 }), h = (f: G.Frame): number => 4.4 + 4.6 * Math.sin((Math.PI * f.s) / F[F.length - 1].s);
  k.add(G.sweep(F, (f) => [[-0.5, 0], [-0.5, h(f)], [0.5, h(f)], [0.5, 0]], { caps: true }), { mat: 'brick', surf: 'slick' }); k.add(G.sweep(F.map((f, i) => (i && i < F.length - 1 ? f : { ...f, pos: f.pos.clone().addScaledVector(f.tan, i ? 0.25 : -0.25) })), (f) => [[-0.8, h(f) - 0.1], [-0.8, h(f) + 0.7], [0.8, h(f) + 0.7], [0.8, h(f) - 0.1]], { caps: true }), { mat: 'pale', solid: false });
  k.sign({ at: round(far, R + 0.1, BRIM + 5.6), rot: BEHIND_IT, size: [7.4, 3.9], text: 'OH, COME IN\nTHEN', font: 'display', fg: INK, bg: CREAM, border: INK }); { const [x, , z] = round(far, 3); k.light([x, BRIM + 6, z], '#ffb45a', { intensity: 1.3, radius: 20 }); }
  // crumbs, a leaf, a napkin: up along the stones from the grass, over the brim and down
  const bits: [number, Hex, number][] = [[170, '#ffd35a', 0.34], [20, '#fff6e4', 0.4], [150, '#ff9a5a', 0.3], [345, '#ffd35a', 0.38], [75, '#c8e08a', 0.36]]; bits.forEach(([a, c, r], i) => k.mover(`draught${i}`, { solid: false, castShadow: false, motion: (t, p, q) => {
    const u = (((t / 2.6 + i * 0.27) % 1) + 1) % 1, up = Math.min(1, u / 0.62), v = Math.max(0, (u - 0.62) / 0.38), [x, , z] = round(a + 70 * u + 150 * v, R + 3.4 - 1.2 * up - 9.6 * Math.sin((v * Math.PI) / 2)); p.set(x, 73 + (BRIM + 3 - 73) * up * (2 - up) + 6 * v - 38 * v * v, z); q.set(Math.sin(t * 3 + i), Math.cos(t * 2.3 + i), 0.4, 1).normalize();
  }, build: () => { k.box(r * 2.4, r * 0.4, r * 2, flat(c, [0, 0, 0])); } }));
  k.zone('cannon', [X, (MOUTH.y0 + MOUTH.y1) / 2, Z], [2 * MOUTH.half, MOUTH.y1 - MOUTH.y0, 2 * MOUTH.half], { rot: BEHIND_IT, path: DIVE, power: 1.4 });
}

/** What the chimney has to say to visitors, on the way round it and, for those who do not listen, inside. */
function opinions(k: TrackKit): void {
  for (const [deg, y, text, bg, size] of [[262, 89.4, 'DELIVERIES:\nFRONT DOOR', CREAM, [7.4, 3]], [303, 90, 'NOT A\nFRONT DOOR', '#ffe08a', [6.6, 3]], [344, 90.4, 'STILL NOT A\nFRONT DOOR', CREAM, [7.4, 3]]] as [number, number, string, Hex, [number, number]][]) k.sign({ at: round(deg, R + 1.8, y), rot: deg, size, text, font: 'hand', fg: INK, bg, border: INK });
  for (const [y, text] of [[78, 'WE SAID\nFRONT DOOR'], [60, 'MIND THE KETTLE\nit is asleep']] as const) k.sign({ at: round(BEHIND_IT + 180, R - 1.7, y), rot: [-52, BEHIND_IT, 0], size: [9, 3], text, font: 'hand', fg: INK, bg: CREAM, border: INK });
  for (const y of [84, 68, 54]) k.light([X, y, Z], '#ffa85a', { intensity: 1, radius: 20 });
}

/** The back corners of the range are bricked up aslant: behind the pots one would be stuck. */
function corners(k: TrackKit): void {
  for (const [x0, z0, x1, z1] of [[-24.4, 158, -14.6, 149.4], [24.4, 156, 13.4, 147.4]]) { const a = inKitchen([x0, RANGE.top, z0]), b = inKitchen([x1, RANGE.top, z1]), c = inKitchen([x1 * 1.12, RANGE.top, z1 - 5]); k.wall([a[0], a[2]], [b[0], b[2]], { mat: 'brick', h: 7, y: a[1], t: 1.4, surf: 'slick' }); k.wall([b[0], b[2]], [c[0], c[2]], { mat: 'brick', h: 7, y: a[1], t: 1.4, surf: 'slick' }); }
}
