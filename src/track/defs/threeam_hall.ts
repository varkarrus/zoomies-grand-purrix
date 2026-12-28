// 3:00 AM, the hallway with no end. The carpet knows where down is. The hallway has forgotten.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import * as H from '../props/home.ts';
import { matte } from './kitchen_room.ts';
import { N, rugRoad, strip, tassels } from './threeam_look.ts';
import { HALL, facing, hallPen, hallRoll } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, h = HALL.half, c = HALL.cove, IN = h - c;
/** Turns a point of the upright cross-section (from its middle) with the hallway. */
const spin = ([x, y]: P2, a: number): P2 => { const s = Math.sin(a * RAD), q = Math.cos(a * RAD); return [x * q + y * s, -x * s + y * q]; };
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 4): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
/** The upright cross-section, floor first, then up the right side, along the ceiling and down the left. */
const RING: P2[] = [[-IN, -h], ...arc(IN, -IN, c, -90, 0), ...arc(IN, IN, c, 0, 90), ...arc(-IN, IN, c, 90, 180), ...arc(-IN, -IN, c, 180, 270)];
/** How high the hallway's own surface is, `x` to the right of the middle of the road, when it has rolled over by `a`. */
function under(x: number, a: number): number { let y = Infinity; for (let i = 0; i < RING.length - 1; i++) { const p = spin(RING[i], a), q = spin(RING[i + 1], a); if ((p[0] - x) * (q[0] - x) <= 0 && Math.abs(p[0] - q[0]) > 1e-6) y = Math.min(y, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])); } return y + h; }
/** The carpet lies on whatever is at the bottom, hangs across the corners, and never rises faster than one in three along the way. */
const drape = (f: Frame, x: number): number => { let y = -Infinity; for (let d = -12; d <= 12; d += 1.5) y = Math.max(y, under(x, hallRoll(f.s + d)) - Math.abs(d) / 3); const q = 1; return y > q ? y : y < -q ? 0 : (y + q) ** 2 / (4 * q); };

/** Its hems fall steeply to whatever is below, so that nobody ends up under it. They never climb a wall: that would be a step in somebody's way. */
const hem = (f: Frame, x: number): number => { const e = Math.abs(x) - 6.5; if (e <= 0) return drape(f, x); const edge = drape(f, Math.sign(x) * 6.5); return Math.min(edge, Math.max(under(x, hallRoll(f.s)) - 0.3, edge - e * 0.75)); };

/** The open door: the corridor bends left, straight ahead somebody has left it ajar. */
export const DOOR = { from: 30.5, to: 43.5, h: 17 };
/** Between these two places the hallway rolls over. */
const TURNS: [number, number] = [34, 116];
let road: Road; export const hallRoad = (): Road => road;
/** A place in the hallway: `s` along it, `x` / `y` from its middle as if it stood upright. */
export function spot(s: number, x: number, y: number): { p: V3; right: V3; up: V3; tan: V3 } {
  const f = road.at(s), a = hallRoll(s), v = (q: P2): V3 => { const [r, u] = spin(q, a); return [f.right.x * r + f.up.x * u, f.right.y * r + f.up.y * u, f.right.z * r + f.up.z * u]; }, d = v([x, y]);
  return { p: [f.pos.x + d[0] + f.up.x * h, f.pos.y + d[1] + f.up.y * h, f.pos.z + d[2] + f.up.z * h], right: v([1, 0]), up: v([0, 1]), tan: [f.tan.x, f.tan.y, f.tan.z] };
}
const neg = (v: V3): V3 => [-v[0], -v[1], -v[2]];

/** Door number whatever: a white frame, two panels, a brass knob. On a wall, facing +z, 8.6 x 15.4. */
function doorProp(k: TrackKit): void {
  k.prop('hall-door', () => k.deco(() => {
    for (const q of [-1, 1]) k.box(0.8, 15.2, 0.5, matte('#efe4ff', [q * 4.3, 0, 0.25])); k.box(9.4, 0.8, 0.5, matte('#efe4ff', [0, 15.2, 0.25]));
    k.box(7.8, 15.2, 0.22, { mat: 'doorpaint', at: [0, 0, 0.11] }); for (const [y, l] of [[1, 5.4], [7.6, 6.6]]) for (const q of [-1, 1]) k.box(2.9, l, 0.12, { mat: 'doorpaint', at: [q * 1.8, y, 0.24], tint: 0.8 }); k.ball(0.42, { mat: 'glowGold', at: [3.1, 6.9, 0.5], seg: 8 });
  }));
}
/** A cat of the family, in oils. Only the eyes are fresh. 5.4 x 6.6, facing +z. */
function portraitProp(k: TrackKit): void {
  k.mat('watch', { color: '#ffffff', shade: 'glow', emissive: 0.5, scale: 1, ink: 0.5, glsl: 'vec3 dx = dFdx(wpos), dy = dFdy(wpos); vec2 ux = dFdx(uv), uy = dFdy(uv); float det = ux.x*uy.y - ux.y*uy.x; vec3 T = normalize((dx*uy.y - dy*ux.y)*sign(det)), B = normalize((dy*ux.x - dx*uy.x)*sign(det)), ev = normalize(cameraPosition - wpos); vec2 lk = vec2(dot(ev, T), dot(ev, B)); float p = length((uv - lk*.46)*vec2(1.9, 1.)); if (length(uv) > 1.) discard; albedo = mix(vTint, vec3(.01,.0,.03), smoothstep(.56, .5, p)); emissive = albedo*.9;' });
  k.prop('hall-portrait', () => k.deco(() => {
    k.box(5.4, 6.6, 0.4, { mat: 'p-home-metal', tint: '#ffb84a', at: [0, -3.3, 0.2] }); k.box(4.4, 5.6, 0.2, matte('#ffffff', [0, -2.8, 0.36], { tint: '#3a2a78' })); k.add(H.flat(H.CATHEAD.map(([x, y]): P2 => [x * 1.55, y * 1.55])), matte('#ffffff', [0, 0, 0.5])); k.add(H.flat([[-2.1, -2.75], [2.1, -2.75], [1.3, -1], [-1.3, -1]]), matte('#ffffff', [0, 0, 0.48], { tint: '#b9a6e8' })); k.add(H.flat([[-0.18, -0.16], [0.18, -0.16], [0, -0.38]]), matte('#ff7fb0', [0, 0, 0.54]));
    for (const q of [-1, 1]) { const s = G.shape(); G.quad(s, [q * 0.62 - 0.4, 0.02, 0.55], [q * 0.62 + 0.4, 0.02, 0.55], [q * 0.62 + 0.4, 0.82, 0.55], [q * 0.62 - 0.4, 0.82, 0.55], [-1, -1, 1, 1]); k.add(s, { mat: 'watch', tint: '#ffe27a' }); }
  }));
}

/** Is this place where the carpet lies? Then nothing may stick out of it. */
const trodden = (s: number, p: V3, near: number, high: number): boolean => { const f = road.at(s), d = [p[0] - f.pos.x, p[1] - f.pos.y, p[2] - f.pos.z]; return Math.abs(d[0] * f.right.x + d[1] * f.right.y + d[2] * f.right.z) < near && d[0] * f.up.x + d[1] * f.up.y + d[2] * f.up.z < high; };
/** Everything on its walls, at `s`; side 1 = right, -1 = left. */
function hang(k: TrackKit, prop: string, s: number, side: 1 | -1, y: number, tint?: Hex): void { const q = spot(s, side * (h - 0.02), y - h), z = side > 0 ? neg(q.right) : q.right, up = road.at(s).up; if (z[0] * up.x + z[1] * up.y + z[2] * up.z > 0.42) return; k.place(prop, { at: q.p, rot: facing(z, q.up), tint, solid: false }); }

export function hallway(k: TrackKit): void {
  road = k.curve(hallPen().spots.map((q) => ({ p: q.p, w: q.w })), { step: 1.5 }); const F = road.frames, L = road.length;
  k.mat('hallwall', { tex: 'wallpaper', color: '#6d4fc0', color2: '#55389f', color3: '#ff6fb4', scale: 11 }); k.mat('hallfloor', { tex: 'planks', color: '#8a62c8', color2: '#4d2f92', scale: 15 }); k.mat('hallceil', { color: '#a994ea' }); k.mat('hallpanel', { tex: 'panelling', color: '#33708c', color2: '#20496a', scale: 13 }); k.mat('doorpaint', { color: '#ffffff', spec: 0.3 }); k.mat('lath', { tex: 'planks', color: '#5a3d9c', color2: '#2d1a5c', scale: 6 });
  // inside: one band after the other, all the way round
  const band = (pts: P2[], mat: string, from = 0, to = L, o: Partial<Prim> = {}, out = 0): void => { for (const [a, b] of [[0, TURNS[0]], TURNS, [TURNS[1], L]]) if (Math.min(b, to) - Math.max(a, from) > 0.5) piece(pts, mat, Math.max(a, from), Math.min(b, to), a === TURNS[0] ? { ...o, surf: 'slick' } : o, out); }; // where it turns over, nobody shall run up the walls
  const piece = (pts: P2[], mat: string, from: number, to: number, o: Partial<Prim>, out: number): void => { const A = F.filter((f) => f.s >= from - 0.76 && f.s <= to + 0.76); if (A.length < 2) return; const grow = ([x, y]: P2): P2 => { const m = Math.max(Math.abs(x), Math.abs(y)); return [x * (1 + out / m), y * (1 + out / m)]; }; const s = G.sweep(A, (f) => (out ? [...pts].reverse() : pts).map((q) => { const [x, y] = spin(out ? grow(q) : q, hallRoll(f.s)); return [x, y + h]; }), { smooth: true }); for (let i = 1; i < s.uv.length; i += 2) s.uv[i] += A[0].s; k.add(s, { mat, uvRot: 90, id: 0.5, ...o }); };
  const all = (pts: P2[], mat: string, o: Partial<Prim> = {}): void => band(pts, mat, 0, L, o), holes: [number, number][] = [[0, DOOR.from], [DOOR.to, L]];
  all([[-IN, -h], [IN, -h]], 'hallfloor', { uvRot: 0, id: 0.52 }); all([[IN, h], [-IN, h]], 'hallceil', { id: 0.51 }); all(arc(IN, IN, c, 0, 90), 'hallceil', { id: 0.51 }); all(arc(-IN, IN, c, 90, 180), 'hallceil', { id: 0.51 }); all([...arc(-IN, -IN, c, 180, 270)], 'hallpanel');
  const side = (q: 1 | -1, y0: number, y1: number, mat: string, o: Partial<Prim> = {}): void => { const p: P2[] = q > 0 ? [[h, y0], [h, y1]] : [[-h, y1], [-h, y0]]; if (q > 0 && y0 < DOOR.h - h) { for (const [a, b] of holes) band(p, mat, a, b, o); if (y1 > DOOR.h - h) band([[h, DOOR.h - h], [h, y1]], mat, DOOR.from, DOOR.to, o); } else all(p, mat, o); };
  for (const [a, b] of holes) band(arc(IN, -IN, c, -90, 0), 'hallpanel', a, b); band([[IN, -h], [h + 0.4, -h]], 'hallfloor', DOOR.from, DOOR.to, { uvRot: 0 });
  for (const q of [1, -1] as const) { side(q, -IN, -2.6, 'hallpanel'); side(q, -2.6, -2.1, 'glowMint', { surf: 'road' }); side(q, -2.1, 5.2, 'hallwall'); side(q, 5.2, 5.6, 'glowPink', { surf: 'road' }); side(q, 5.6, IN, 'hallwall'); }
  // outside: lath and plaster
  const half1 = RING.slice(0, 11), half2 = RING.slice(10); band(half2, 'lath', 0, L, { surf: 'slick', id: 0.56 }, 2); for (const [a, b] of holes) band(half1, 'lath', a, b, { surf: 'slick', id: 0.56 }, a ? 1.1 : 2); band([[h, DOOR.h - h], ...RING.slice(6, 11)], 'lath', DOOR.from, DOOR.to, { surf: 'slick', id: 0.56 }, 2); band([[-IN, -h], [h, -h]], 'lath', DOOR.from, DOOR.to, { surf: 'slick', id: 0.56 }, 2);
  // both ends are framed
  const rim = (f: Frame, pts: P2[], wide: number, ahead: boolean, o: Partial<Prim> = {}): void => { const a = hallRoll(f.s), P = pts.map((q) => spin(q, a)), out = pts.map(([x, y]) => { const m = Math.max(Math.abs(x), Math.abs(y)); return spin([x * (1 + wide / m), y * (1 + wide / m)], a); }), s = G.shape(), V = ([x, y]: P2): V3 => [f.pos.x + f.right.x * x + f.up.x * (y + h), f.pos.y + f.right.y * x + f.up.y * (y + h), f.pos.z + f.right.z * x + f.up.z * (y + h)]; for (let j = 0; j < P.length - 1; j++) { const A = V(P[j]), B = V(P[j + 1]), C = V(out[j + 1]), D = V(out[j]); if (ahead) G.quad(s, A, B, C, D); else G.quad(s, A, D, C, B); } k.add(s, { mat: 'glowPale', surf: 'road', ...o }); };
  rim(F[0], RING, 1.5, false); rim(F[F.length - 1], RING, 1.5, true);
  // and the posts of the open door: whoever could not decide between left and right ran in between paper and lath
  { const post: P2[] = [...arc(IN, -IN, c, -90, 0), [h, DOOR.h - h]]; rim(F.find((f) => f.s >= DOOR.to - 0.76)!, post, 1.1, false, { surf: 'slick' }); rim(F.filter((f) => f.s <= DOOR.from + 0.76).pop()!, post, 2, true, { surf: 'slick' }); }

  // the carpet: always at the bottom, whatever that happens to be
  k.add(strip(F, 7.8, 0.1, 18, hem), { mat: 'rug', surf: 'road', only: 'collision' }); k.add(strip(k.curve(hallPen().spots.map((q) => ({ p: q.p, w: q.w })), { step: 0.75 }).frames, 6.5, 0.1, 28, drape), { mat: 'rug', tint: N.pink, only: 'visual', id: 0.31 }); k.deco(() => { for (const q of [-1, 1]) k.add(G.sweep(F, (f) => { const y = drape(f, q * 6.5) + 0.1, p: P2[] = [[q * 6.5, y], [q * 8.1, y - 1.9]]; return q > 0 ? p : p.reverse(); }), { mat: 'rugback', id: 0.31 }); }); tassels(k, F[F.length - 1], 6.5, 1, 0.1);
  // the branch out of the open door
  rugRoad(k, branch(), { tint: '#ff5fa8', ends: 2 });

  doorProp(k); portraitProp(k); const paint: Hex[] = ['#3fb8b0', '#ff5f9e', '#ffb03a', '#7f6bff', '#54d6c0', '#ff7a5c'], coat: Hex[] = ['#ff9a4a', '#cfc4e8', '#5a4a86', '#fff1de', '#8f7bd0', '#e8b878'];
  let n = 0; for (let s = 7; s < L - 6; s += 12.6) { n++; for (const q of [1, -1] as const) { if (q > 0 && s > DOOR.from - 6 && s < DOOR.to + 6) continue; hang(k, 'hall-door', s + (q > 0 ? 0 : 3), q, 0.05, paint[(n * 5 + q) % 6]); hang(k, 'hall-portrait', s + (q > 0 ? 6.3 : 9.3), q, 11.4, coat[(n * 7 + q + 1) % 6]); } }
  k.prop('hall-lamp', () => k.deco(() => { k.cyl(0.28, 1.6, { mat: 'p-home-metal', tint: '#ffb84a', at: [0, -1.6, 0], sides: 8 }); k.ball(1.15, { mat: 'glowPale', at: [0, -2.5, 0], seg: 12 }); k.cyl(0.9, 0.3, { mat: 'p-home-metal', tint: '#ffb84a', at: [0, -0.3, 0], sides: 12 }); }));
  for (let s = 5; s < L - 3; s += 10.5) for (const q of [-1, 1]) { const g = spot(s, q * 6.9, h); if (trodden(s, g.p, 9.5, 6)) continue; k.place('hall-lamp', { at: g.p, rot: facing(g.tan, g.up), solid: false }); }
  for (const [s, col] of [[8, N.pink], [40, '#c9a0ff'], [68, N.mint], [98, N.pink], [124, '#c9e4ff']] as [number, Hex][]) { const g = spot(s, 0, 4); k.light(g.p, col, { intensity: 1.25, radius: 30, flicker: s === 68 ? 'neon' : undefined }); }
  ajar(k); facade(k);
}

/** Out of the open door and round to the fallen fridge door. */
export function branch(): { p: V3; w: number }[] {
  // slightly to the right at once, away from the hallway's outer wall, then the bend
  const y0 = spot(37.2, h, -h).p[1], o: { p: V3; w: number }[] = [{ p: [110.8, y0 - 0.1, 78.4], w: 4 }, { p: [109.6, y0, 84], w: 4 }, { p: [108.35, y0 + 0.5, 90], w: 4 }], c0: V3 = [107.1 - 20 * Math.cos(12 * RAD), 0, 95.9 - 20 * Math.sin(12 * RAD)];
  for (let i = 0; i <= 5; i++) { const a = (12 + i * 12.6) * RAD; o.push({ p: [c0[0] + Math.cos(a) * 20, y0 + 1.2 + i * 0.66, c0[2] + Math.sin(a) * 20], w: 4 }); } return o;
}

/** The door leaf itself, blown outward and still trembling. */
function ajar(k: TrackKit): void {
  const g = spot(DOOR.from + 0.4, h + 0.8, -h), up = new Vector3(...g.up), base = Math.atan2(g.tan[0], g.tan[2]) - 1.57 - 1.95;
  k.mover('ajar', { motion: (t, p, q) => { p.set(...g.p); q.setFromAxisAngle(up, base + 0.07 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 7.1)); }, solid: false, build: () => { k.box(11.6, 16.4, 0.7, { mat: 'doorpaint', tint: '#ffb03a', at: [5.8, 0.2, 0] }); for (const z of [-0.45, 0.45]) { for (const [y, l] of [[1, 6], [8.2, 7]]) for (const x of [3.1, 8.5]) k.box(4.3, l, 0.14, { mat: 'doorpaint', tint: '#d9862c', at: [x, y, z] }); k.ball(0.6, { mat: 'glowGold', at: [10.6, 7.4, z * 1.7], seg: 8 }); } } });
}

/** The mouth: a piece of kitchen wall with a doorway, and nothing behind it but the hallway. */
function facade(k: TrackKit): void {
  const [x, y, z] = HALL.at, hole = RING.map(([a, b]): P2 => [a, b + h]), W: P2[] = [[-19, -3], [19, -3], [19, 14], [16.5, 19], [17.6, 24.2], [9, 23.4], [2, 24.6], [-7, 23], [-15, 24.4], [-19, 19]];
  // drawn, the frame lines the hole and the wall keeps clear of it: its edge is where the walls of the hallway begin
  const drawn = (m: number): P2[] => hole.map(([a, b]) => [a * m, (b - h) * m + h]);
  for (const [cut, only] of [[hole, 'collision'], [drawn(1.004), 'visual']] as const) k.extrude(W, 1.2, { mat: 'hallwall', at: [x, y, z - 0.7], holes: [cut], surf: 'road', id: 0.57, only }); k.deco(() => { for (const q of [-1, 1]) { k.box(8.6, 6.8, 0.4, { mat: 'hallpanel', at: [x + q * 14.6, y, z - 1.5] }); k.box(8.6, 0.6, 0.7, { mat: 'glowMint', at: [x + q * 14.6, y + 6.8, z - 1.6] }); } });
  k.extrude(drawn(1.13), 1, { mat: 'glowPale', at: [x, y, z - 1], holes: [drawn(0.996)], solid: false }); k.sign({ at: [x, y + 21.6, z - 1.5], rot: 180, size: [13, 2.4], text: 'bathroom ->', fg: N.lilac, font: 'hand' });
}
