// Nine-Volt Alley: the pond in the middle of the figure eight, and what hangs, sits and beckons above it.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { block, BLOCK, neon, P, S } from './alley_city.ts';
import { arch } from './alley_clay.ts';

const FWD = new Vector3(0, 0, 1);
export const smooth = (x: number): number => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** 0 until the leader starts the last lap, then 1: the power surge. */
export const surge = (finalT: number): number => (finalT < 0 ? 0 : smooth(finalT / 3));

// ---------------------------------------------------------------------------------------------------- the fish

/** The fish's back at rest, from the tail (u 76) to the lips (u -62): height, sideways bend, half-width of the walk, depth of the body below it. */
export const TAIL = 76, LIPS = -62;
export const backY = (u: number): number => 31 + 2.6 * Math.exp(-(((u - 4) / 34) ** 2)) - 1.2 * smooth((-u - 44) / 18);
export const backV = (u: number): number => 3.2 * Math.sin(((u - 6) / 68) * Math.PI);
export const halfW = (u: number): number => (u > 46 ? 4.8 + 5.2 * smooth((u - 46) / 16) : 4.8 + 0.8 * Math.exp(-(((u + 8) / 30) ** 2)) - 0.8 * smooth((-u - 48) / 14));
export const depth = (u: number): number => (u > 40 ? 6.5 - 4.6 * smooth((u - 40) / 24) : u > -20 ? 6.5 + 10 * smooth((40 - u) / 40) : 16.5 * Math.sqrt(1 - ((-u - 20) / 46) ** 2)); // slim tail, round belly, blunt nose

/** Its spine at time t. The middle hangs still (that is where lost cats are put back); tail and head sway, and on the last lap they swim. */
function spine(u: number, t: number, s: number, out: Vector3): Vector3 {
  const tail = smooth((u - 30) / 44), head = smooth((-u - 26) / 36), a = u * 0.062 - t * 2.5;
  return out.set(-u, backY(u) + tail * (0.2 + 1 * s) * Math.cos(a), backV(u) + Math.sin(a) * (tail * (0.9 + 4.3 * s) + head * (0.3 + 1.3 * s)));
}
const rest = (u: number): Vector3 => new Vector3(-u, backY(u), backV(u));

/** Something that moves with the piece of spine between ua (tail side) and ub. Built in world coordinates, as if at rest. */
function onSpine(k: TrackKit, name: string, ua: number, ub: number, build: () => void, solid = true): void {
  const m = rest(ua).add(rest(ub)).multiplyScalar(0.5), d = rest(ub).sub(rest(ua)).normalize(), a = new Vector3(), b = new Vector3();
  k.mover(name, { solid, castShadow: name !== 'tail0', motion: (t, p, q, ctx) => { const s = surge(ctx.finalT); spine(ua, t, s, a); spine(ub, t, s, b); p.copy(a).add(b).multiplyScalar(0.5); q.setFromUnitVectors(d, b.sub(a).normalize()); }, build: () => k.group({ at: [-m.x, -m.y, -m.z] }, build) });
}

/** A length of body: walk on top, scaly flanks, a glowing tube along either edge that doubles as a kerb. */
function flesh(k: TrackKit, ua: number, ub: number, i: number): void {
  const n = Math.max(2, Math.ceil((ua - ub) / 3)), us = Array.from({ length: n + 1 }, (_, j) => ua - ((ua - ub) * j) / n), at: [number, number] = [0, TAIL - ua];
  const pts = us.map((u) => ({ p: P(u, backY(u) - i * 0.012, backV(u)), w: halfW(u) })), F = k.curve(pts).frames, len = F[F.length - 1].s, u = (s: number) => ua - ((ua - ub) * s) / len;
  k.road(pts, { mat: 'fishBack', thick: 0, uvAt: at });
  k.sweep(pts, (f) => { const d = depth(u(f.s)), w = f.w, b = Math.min(2.6, d * 0.2); return [[w, 0], [w + b * 0.8, -d * 0.16], [w + b, -d * 0.38], [w + b * 0.55, -d * 0.62], [w * 0.62, -d * 0.88], [0, -d], [-w * 0.62, -d * 0.88], [-w - b * 0.55, -d * 0.62], [-w - b, -d * 0.38], [-w - b * 0.8, -d * 0.16], [-w, 0]]; }, { mat: 'fishSide', caps: true, uvAt: at });
  k.sweep(pts, (f) => { const d = depth(u(f.s)) + 0.12, w = f.w, b = Math.min(2.6, d * 0.2) + 0.12; return [[w + b * 0.55, -d * 0.62], [w * 0.62, -d * 0.88], [0, -d], [-w * 0.62, -d * 0.88], [-w - b * 0.55, -d * 0.62]]; }, { mat: '', only: 'collision', surf: 'slick' }); // a belly of polished glass: whoever bounces up at it from the net is not to climb in
  for (const q of [-1, 1]) k.tube(us.map((x) => P(x, backY(x) + 0.45, backV(x) + q * (halfW(x) - 0.15))), 0.48, { mat: 'orange', sides: 7, uvAt: at });
  for (const q of [-1, 1]) k.tube(us.map((x) => P(x, backY(x) - depth(x) * 0.42, backV(x) + q * (halfW(x) + Math.min(2.6, depth(x) * 0.2) + 0.1))), 0.2, { mat: 'pink', solid: false, sides: 6 });
}

/** A veil of a fin: glowing skin with a glass tube along every ray and round the scalloped hem. `at(a, b)`: a = 0 at the root, 1 at the hem; b runs across. */
export function veil(k: TrackKit, at: (a: number, b: number) => V3, rays: number, hem: string, ray: string, r: number, skin = 'veil', cols = rays * 5, rows = 6): void {
  const edge = (b: number): number => 0.91 + 0.09 * Math.abs(Math.sin(b * rays * Math.PI)), s = G.shape(), row: number[][] = [];
  for (let j = 0; j <= rows; j++) { row.push([]); for (let i = 0; i <= cols; i++) { const b = i / cols, a = (j / rows) * edge(b), p = at(a, b); row[j].push(G.vert(s, ...p, 0, 0.3, 1, b * rays, j / rows)); if (i && j) { const [o, n] = [row[j - 1], row[j]]; s.i.push(o[i - 1], o[i], n[i], o[i - 1], n[i], n[i - 1]); } } }
  k.deco(() => {
    k.add(s, { mat: skin });
    for (let i = 0; i <= rays; i++) { const b = i / rays, end = i === 0 || i === rays; k.tube(Array.from({ length: 6 }, (_, j) => at((j / 5) * 0.9, b)), (x) => r * (end ? 1 : 0.62) * (1 - 0.35 * x), { mat: end ? hem : ray, sides: 4, step: 4.5 }); }
    k.tube(Array.from({ length: cols + 1 }, (_, i) => at(edge(i / cols), i / cols)), r * 0.9, { mat: hem, sides: 4, step: 1.5 });
  });
}

/** A fan of glass tubes with a glowing skin between them: `root` to the tips, listed from one edge to the other. */
export function fan(k: TrackKit, root: V3, tips: V3[], mat = 'orange', edge = 'pink', r = 0.24): void {
  k.deco(() => {
    const mid = (a: V3, b: V3, x: number, sag: number): V3 => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x - sag, a[2] + (b[2] - a[2]) * x];
    for (const [i, t] of tips.entries()) { k.tube([root, mid(root, t, 0.5, -0.8), t], r * (i % 2 ? 0.7 : 1), { mat: i % 2 ? edge : mat, sides: 6, step: 2.5 }); if (i) { const s = G.shape(), a = G.vert(s, ...root, 0, 0, 1, 0, 0), b = G.vert(s, ...tips[i - 1], 0, 0, 1, i - 1, 1), c = G.vert(s, ...t, 0, 0, 1, i, 1); s.i.push(a, b, c); k.add(s, { mat: 'fin' }); } }
    k.tube(tips, r, { mat: edge, sides: 6, step: 1.5 });
  });
}

/** The dorsal fin is a tunnel of hoops with a rail along the top: this is its height above the back. */
export const crest = (u: number): number => 1.1 + 7.2 * smooth((27 - u) / 30) - 1.6 * smooth((-u - 8) / 18);
export const CREST = [25, 20, 14, 8, 2, -4, -10, -16, -22, -27];

/** The neon fish. */
export function fish(k: TrackKit): void {
  flesh(k, 30.6, -26.6, 6);
  for (const [i, [a, b]] of [[76, 64], [64, 55], [55, 47], [47, 38.5], [38.5, 30]].entries()) onSpine(k, `tail${i}`, a, b, () => {
    flesh(k, a, b - 0.7, i);
    if (!i) for (const [q, lo, hi, len, rays] of [[-1, 84, 57, 29, 5], [1, 84, 54, 30, 5], [-1, 34, -58, 16.5, 8], [1, 30, -72, 11.5, 7]] as const) // a butterfly tail in four lobes: you land in the middle, the power line goes through the notch on the left, and the short one on the right keeps clear of whoever runs along the hoarding
      veil(k, (x, b) => { const c = Math.PI / 180, w = b - 0.5, L = len * x * (1 + 0.16 * Math.cos(b * 5) - 0.1 * w * w), g = (lo + (hi - lo) * (0.5 + w * (0.35 + 0.65 * x ** 0.6))) * c, curl = Math.sin(x * 3.1 + b * 4.2) * 1.5 * x; return P(57 + 25 * x ** 1.25 - 5 * x * x * Math.abs(w) + curl, 28.6 + L * Math.sin(g) + curl * 0.4, q * (7.6 + L * Math.cos(g) + 1.2 * x)); }, rays, 'pink', 'orange', 0.42);
  });
  for (const [i, [a, b]] of [[-26, -38], [-38, -50], [-50, -62]].entries()) onSpine(k, `head${i}`, a, b, () => { flesh(k, a - 0, b - (i < 2 ? 0.7 : 0), 7 + i); face(k, i); });
  // the dorsal fin: run through the hoops, or up the root and along the top
  const r = 28.6, ry = backY(r), rv = backV(r); k.wedge(2.6, 1.25, 5, { mat: 'coral', at: P(r, ry - 0.02, rv), rot: 90 + 6 }); k.sign({ at: P(r - 0.1, ry + 0.7, rv), rot: [-76, -84, 0], size: [2, 3], icon: 'arrowU', fg: '#fff3c8', glow: 0.7 });
  for (const q of [-1.3, 1.3]) neon(k, [P(r + 2.4, ry + 0.02, rv + q + 0.25), P(r - 2.4, ry + 1.2, rv + q - 0.25)], 'orange', 0.09);
  k.rail(CREST.map((u) => P(u, backY(u) + crest(u), backV(u))), { mat: 'orange', r: 0.3 });
  k.deco(() => { for (const [i, u] of CREST.entries()) { if (!i) continue; const h = crest(u), w = halfW(u) - 0.2, y = backY(u), v = backV(u); k.tube(Array.from({ length: 13 }, (_, j) => { const t = (j / 12) * Math.PI; return P(u, y + 0.3 + Math.sin(t) ** 0.7 * (h - 0.3), v - Math.cos(t) * w); }), 0.2, { mat: i % 2 ? 'pink' : 'orange', sides: 6 }); } });
  // side fins that beat, belly fins that do not
  for (const q of [-1, 1]) {
    const u = -20, root = P(u, backY(u) - 8, backV(u) + q * (halfW(u) + 1.9)); const c = Math.PI / 180;
    k.mover(`fin${q}`, { solid: false, castShadow: false, motion: (t, p, r, ctx) => { const s = surge(ctx.finalT), a = q * (18 * c + (6 + 24 * s) * c * Math.sin(t * 2.5)); p.set(...root); r.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => veil(k, (x, b) => { const g = -0.3 + b * 1.75 * (0.45 + 0.55 * x), L = x * (17.5 - 5 * b * b); return [Math.sin(g) * L, -1.5 * x - b * 3.4 * x + Math.sin(x * 3 + b * 5) * 0.9 * x, q * Math.cos(g) * L]; }, 7, 'cyan', 'violet', 0.24, 'veilCool') });
    fan(k, P(16, backY(16) - 13.2, backV(16) + q * 3), Array.from({ length: 5 }, (_, j) => P(20 + j * 2.6, backY(16) - 21 + j * 1.6, backV(16) + q * (6.5 - j * 0.6))), 'cyan', 'violet', 0.16);
  }
  // cables that carry it
  k.deco(() => { for (const [u, a] of [[26, 60], [4, 30], [-24, -60]]) for (const q of [-1, 1]) k.tube([P(u, backY(u) + 0.5, backV(u) + q * (halfW(u) - 0.2)), P(a, 57, q * 26)], 0.13, { mat: 'iron', sides: 5 }); });
  for (const u of [58, 22, -10, -44]) k.light(P(u, backY(u) - 14, -4), u > 0 ? '#ff7a3d' : '#ff4f8f', { radius: 40, intensity: 1.5, flicker: 'neon' });
}

export function face(k: TrackKit, i: number): void {
  k.deco(() => {
    for (const q of [-1, 1]) {
      if (i === 0) for (const r of [1, 0.82]) { const u = -33 - (1 - r) * 8; k.tube(Array.from({ length: 9 }, (_, j) => { const x = j / 8, d = depth(u); return P(u + Math.sin(x * Math.PI) * 4.6 * r, backY(u) - 0.6 - x * d * 0.86, backV(u) + q * (halfW(u) + 0.25 + Math.sin(Math.min(1, x * 1.25) * Math.PI) * Math.min(2.6, d * 0.2) - Math.max(0, x - 0.72) * 9)); }), 0.26 * r, { mat: r === 1 ? 'orange' : 'pink', sides: 6 }); } // gill
      if (i === 1) { const u = -45.5, w = halfW(u) + 1.5, y = backY(u) - 3.6, v = backV(u); k.ball(3.3, { mat: 'china', at: P(u, y, v + q * (w + 0.7)), scale: [1, 1, 0.5], seg: 18 }); k.ball(1.75, { mat: 'dark', at: P(u - 0.6, y, v + q * (w + 1.75)), scale: [1, 1, 0.5], seg: 14 }); k.ball(0.55, { mat: 'white', at: P(u - 1.3, y + 0.8, v + q * (w + 2.5)), seg: 8 }); k.torus(3.6, 0.34, { mat: 'cyan', at: P(u, y, v + q * (w + 1.1)), rot: [90, 0, 0], seg: 26, sides: 6 }); }
      if (i === 2) { k.tube([P(-56, 26.8, backV(-56) + q * 4.4), P(-63.5, 24, q * 7), P(-68, 19.5, q * 9), P(-66.5, 15, q * 11)], (x) => 0.3 - x * 0.16, { mat: 'pink', sides: 6 }); k.tube([P(-58, 26, backV(-58) + q * 2.6), P(-63, 22.5, q * 3.6), P(-64, 18.5, q * 5)], (x) => 0.24 - x * 0.12, { mat: 'orange', sides: 6 }); }
    }
    if (i === 2) { const u = LIPS - 0.3, v = backV(LIPS); k.torus(2.5, 0.75, { mat: 'coral', at: P(u, backY(LIPS) - 3.1, v), rot: [0, 0, 90], scale: [1, 1, 1.15] }); k.cyl(2.2, 0.3, { mat: 'dark', at: P(u + 0.2, backY(LIPS) - 3.1, v), rot: [0, 0, 90] }); }
  });
}

/** Bubbles from its mouth, more and faster ones on the last lap. */
export function bubbles(k: TrackKit): void {
  for (let i = 0; i < 7; i++) {
    const period = 6.5, r = 0.7 + ((i * 37) % 10) * 0.11, off = i * 0.93, side = ((i * 53) % 9) - 4;
    k.mover(`bubble${i}`, { solid: false, motion: (t, p, q, ctx) => { const x = (((t + off) / period) % 1 + 1) % 1, on = i < 3 || ctx.finalT > 0; p.set(65 + x * 7 + Math.sin(t * 1.3 + i) * 0.8, on ? 27.5 + x * x * 34 : -900, -1 + side * x * 1.6); q.identity(); }, build: () => { k.ball(r, { mat: 'bubble', seg: 12 }); k.ball(r * 0.22, { mat: 'white', at: [-r * 0.4, r * 0.45, -r * 0.6], seg: 6 }); } });
  }
}

// --------------------------------------------------------------------------------------------------- the pond

/** The high road: a power line from the tin roof past the fish (wide of its tail) into the bar. */
export const WIRE: V3[] = [P(97, 39.9, -12.2), P(92, 39.6, -13.4), P(76, 38.4, -16.2), P(56, 37.3, -17.2), P(8, 36, -17), P(-44, 35.4, -16.3), P(-75.5, 36.2, -15)];

/** Red moon bridge across the water: the start straight runs over it, right beneath the fish. */
export const bridgeY = (v: number): number => 2.6 * Math.cos((Math.min(26, Math.abs(v)) / 26) * (Math.PI / 2)) ** 2;
export function pond(k: TrackKit, back = false): void {
  net(k); billboards(k, back);
  const pts = Array.from({ length: 14 }, (_, i) => -26 + i * 4).map((v) => ({ p: P(0, bridgeY(v) + 0.02, v), w: 9 }));
  k.road(pts, { mat: 'boards', side: 'lacquer', thick: 1.4 });
  block(k, 8, 13, 2.1, 2.66, -9, 6, { mat: 'boards', world: true }); neon(k, [P(9.5, 2.6, -9), P(13.1, 2.6, -9), P(13.1, 2.6, 6), P(9.5, 2.6, 6)], 'cyan', 0.18); for (const v of [-7, 4]) k.cyl(0.4, 4, { mat: 'lacquer', at: P(12, -1.8, v), sides: 8 });
  for (const q of [-9.3, 9.3]) { // railings, with a gap on the right where the paw comes down
    const rail = (a: number, b: number) => { const L = Array.from({ length: Math.round((b - a) / 4) + 1 }, (_, i) => a + i * 4); k.tube(L.map((v) => P(q, bridgeY(v) + 1.5, v)), 0.32, { mat: 'lacquer' }); k.tube(L.map((v) => P(q, bridgeY(v) + 0.7, v)), 0.32, { mat: 'lacquer' }); neon(k, L.map((v) => P(q, bridgeY(v) + 1.95, v)), 'pink', 0.14, false); for (const v of L) k.box(0.9, 2.6, 0.9, { mat: 'lacquer', at: P(q, bridgeY(v) - 0.4, v) }); };
    if (q < 0) rail(-26, 26); else { rail(-26, -10); rail(6, 26); }
  }
  for (const [u0, u1, v] of [[-74, -9.8, -24.4], [9.8, 84, -24.4], [-13.4, -9.8, 24.4], [9.8, 15, 24.4]]) block(k, u0, u1, 0, 0.9, v - 0.6, v + 0.6, { mat: 'plain' });
}

/** "CAT NET. THIRD ONE THIS YEAR." Stretched over the bridge: whoever falls off the fish bounces on instead of landing on the start straight. */
export const netY = (v: number): number => 8 + 0.085 * (26 - v);
function net(k: TrackKit): void {
  const n = 6; for (let i = 0; i < n; i++) { const v0 = 26 - (i * 44) / n, v1 = 26 - ((i + 1) * 44) / n; k.quad(P(-14.5, netY(v1), v1), P(15, netY(v1), v1), P(15, netY(v0), v0), P(-14.5, netY(v0), v0), { mat: 'net', surf: i < 2 ? undefined : { type: 'bounce', power: 18 } }); } // less spring beneath the belly: a cat on a feather hops along between the two
  const c = [[-14.5, 26], [15, 26], [15, -18], [-14.5, -18]] as const; for (const [i, [u, v]] of c.entries()) { const [a, b] = c[(i + 1) % 4]; k.cyl(0.5, netY(v) + 2, { mat: 'steel', at: P(u, -1.6, v), sides: 8 }); neon(k, [P(u, netY(v), v), P(a, netY(b), b)], 'cyan', 0.16); }
  // and a patch sewn on, for those who come off the first hoarding faster than anybody thought
  k.quad(P(-26, netY(12), 12), P(-14.5, netY(12), 12), P(-14.5, netY(25), 25), P(-26, netY(25), 25), { mat: 'net' }); neon(k, [P(-14.5, netY(25), 25), P(-26, netY(25), 25), P(-26, netY(12), 12), P(-14.5, netY(12), 12)], 'cyan', 0.16); k.cyl(0.5, netY(12) + 2, { mat: 'steel', at: P(-26, -1.6, 12), sides: 8 });
}

/** SCRATCH & WIN: sisal hoardings under the feet of the lucky cat and on the other side of the street. */
export const HOARDINGS = [{ a: 104, b: 28, y0: 12, y1: 28.5 }, { a: -27, b: -74, y0: 5, y1: 18 }];
function billboards(k: TrackKit, back: boolean): void {
  for (const h of HOARDINGS) {
    block(k, h.a, h.b, h.y0, h.y1, 25.2, 26.2, { mat: 'sisal', uvRot: 90 }); const lean = h.a > 0 && !back, top = lean ? 90 : h.a; for (const [u, y] of [[h.a, h.y0], [top, h.y1]]) neon(k, [P(u, y, 25.1), P(h.b, y, 25.1)], 'cyan', 0.18); for (const u of h.a < 0 || lean ? [h.b] : [h.a, h.b]) neon(k, [P(u, h.y0, 25.1), P(u, h.y1, 25.1)], 'cyan', 0.18);
    if (h.a < 0 && !back) { const at = (y: number, r: number): V3[] => Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 1.35; return P(-27 + Math.sin(a) * r, y, 40 - Math.cos(a) * r); }); k.add(G.sweep(G.curve(at(h.y0, 14.8).map((p) => ({ p })), { step: 1.5 }), [[0, h.y1 - h.y0], [0, 0]]), { mat: 'sisal' }); for (const y of [h.y0, h.y1]) neon(k, at(y, 14.95), 'cyan', 0.18, false); } // round the corner of the house, so that nobody runs into its end
    if (lean) { k.extrude([[-125.5, 31.4], [-h.a, 27.3], [-h.a, h.y1], [-top, h.y1], [-125.5, 36]], 1, { mat: 'sisal', uvRot: 90, at: [0, 0, 25.7] }); neon(k, [P(125.5, 36, 25.1), P(top, h.y1, 25.1)], 'cyan', 0.18); } // it goes on up the edge of the lean-to: whoever came down there too wide used to land behind it, at the back of the lucky cat
    const m = (h.a + h.b) / 2; for (const u of [m + 14, m, m - 14]) k.sign({ at: P(u, h.y0 + (h.y1 - h.y0) * 0.4, 25.12), rot: S, size: [6, 2.4], icon: back ? 'arrowR' : 'arrowL', fg: '#19c8dc', glow: 0.25 });
  }
}

/** The giant lucky cat on the corner block. It reaches out over the water and beckons, and its toe beans are as springy as they look: up onto the roof with you. */
export const ARM = { elbow: [30, 33, 16] as V3, wrist: [4.9, -26, 0] as V3, paw: [9.9, -29.2, 0] as V3 }; // the last two as seen from the elbow
export const beckon = (t: number): number => 0.105 * Math.sin(t * 3.7);
export function luckyCat(k: TrackKit): void {
  block(k, 15.2, 27, -1.6, BLOCK - 0.1, 25.75, 26.1, { mat: 'sisal' }); for (const u of [15.2, 27]) neon(k, [P(u, -1.4, 25.7), P(u, BLOCK, 25.7)], 'cyan', 0.18); // who misses the paw can still scratch their way up
  block(k, 33, 59, BLOCK, BLOCK + 4, 26.4, 51, { mat: 'lacquer' }); const C = P(46, BLOCK + 4, 39); k.group({ at: C, rot: 180 }, () => {
    k.lathe([[0, 0], [11.5, 0], [12.6, 4], [11.6, 11], [9, 18], [6.6, 22], [5.6, 23.5]], { mat: 'china', sides: 24 }); k.ball(9.4, { mat: 'china', at: [0, 29, 0.6], scale: [1.08, 0.92, 0.96], seg: 26 });
    k.deco(() => {
      for (const q of [-1, 1]) { k.cone(3.4, 6.4, { mat: 'china', at: [q * 6.2, 34.4, 0.4], rot: [0, 0, q * -20], sides: 10 }); k.cone(2.1, 4.4, { mat: 'coral', at: [q * 6.1, 34.9, 1.7], rot: [6, 0, q * -20], sides: 10 }); arch(k, [q * 3.9, 29.1, 9], 1.9, 0.42, { yaw: q * 24, deep: 0.5 }); for (const y of [27, 26]) k.tube([[q * 5, y, 8.6], [q * 11, y + (y - 26.5) * 0.8, 7.4]], 0.16, { mat: 'dark', sides: 4 }); k.ball(4.4, { mat: 'china', at: [q * 6, 2.6, 9], scale: [0.9, 0.62, 1.2] }); }
      for (const q of [-1, 1]) { k.ball(1.7, { mat: 'coral', at: [q * 6.1, 26.9, 7.35], rot: [8, q * 36, 0], scale: [1.15, 0.72, 0.3], seg: 14 }); arch(k, [q * 1.25, 27.1, 9.9], 1.25, 0.28, { yaw: q * 8, turn: 180, deep: 0.25 }); k.box(1.8, 0.45, 0.4, { mat: 'dark', at: [q * 3.7, 33.1, 8.35], rot: [-24, q * 14, q * 16], round: 0.18 }); }
      k.ball(6.4, { mat: 'paint', tint: '#ff9a4d', at: [5, 32.4, 1.5], scale: [0.95, 0.78, 1], seg: 20 }); k.ball(6, { mat: 'paint', tint: '#5a3f6e', at: [-6.4, 31.6, -2.6], scale: [0.8, 0.9, 1], seg: 18 }); k.ball(6.2, { mat: 'paint', tint: '#ff9a4d', at: [8.3, 9, -2], scale: [0.8, 1.1, 1.05], seg: 18 });
      k.ball(0.9, { mat: 'coral', at: [0, 28, 10], scale: [1.2, 0.8, 0.7] }); k.torus(6.6, 1, { mat: 'lacquer', at: [0, 22.6, 0.2] }); k.ball(1.9, { mat: 'gold', at: [0, 20.6, 7.6] });
      k.cyl(5, 1.2, { mat: 'gold', at: [-1, 11, 11.8], rot: [90, 0, 0], scale: [0.78, 1, 1.15], sides: 24 }); k.tube([[-8, 17, 5], [-7, 12, 11], [-3, 9.5, 13]], 2.4, { mat: 'china', sides: 9 }); k.ball(3, { mat: 'china', at: [-4.2, 9.2, 13], scale: [1.15, 0.95, 0.9], seg: 14 }); // the coin, and the arm that holds it
      k.sign({ at: [0, 11, 13.12], size: [5, 8.4], text: '9\nLIVES', font: 'brush', fg: '#7a3a12' });
    });
  });
  const [eu, ey, ev] = ARM.elbow; k.deco(() => { k.tube([P(39, BLOCK + 21, 35), P(35, BLOCK + 24, 27), P(eu, ey, ev)], (x) => 3 - 0.9 * x, { mat: 'china', sides: 14 }); k.ball(3.2, { mat: 'china', at: P(eu, ey, ev) }); k.torus(2.75, 0.85, { mat: 'lacquer', at: P(eu, ey - 2, ev) }); });
  k.mover('arm', { motion: (t, p, q) => { p.set(-eu, ey, ev); q.setFromAxisAngle(FWD, beckon(t)); }, build: () => {
    k.deco(() => { k.tube([[0, 0, 0], [3.4, -12, 0], ARM.wrist], (x) => 2.2 - 0.5 * x, { mat: 'china', sides: 10 }); k.torus(2.1, 0.5, { mat: 'gold', at: [3.9, -21, 0], rot: [0, 0, 8] }); k.ball(2.1, { mat: 'china', at: [5.9, -27.2, 0], scale: [1.2, 0.9, 1] }); });
    k.group({ at: ARM.paw, rot: 90 }, () => { // toes toward the bridge
      k.lathe([[0, -1.7], [3.6, -1.7], [5.3, -0.6], [5.6, 0.4], [4.9, 1.1], [0, 1.15]], { mat: 'chinaSoft', sides: 22 }); k.lathe([[5.5, 0.5], [7.3, -1.7]], { mat: 'chinaSoft', only: 'collision', sides: 16 }); k.deco(() => { k.ball(2.5, { mat: 'coral', at: [0, 1.1, -0.9], scale: [1.15, 0.25, 0.9] }); for (const [x, z] of [[-3.1, 1.5], [-1.1, 3], [1.1, 3], [3.1, 1.5]]) k.ball(1.05, { mat: 'coral', at: [x, 1.05, z], squash: 0.32 }); });
    });
  } });
}

// ---------------------------------------------------------------------------------------------------- paint

/** Scales drawn one by one (uv in units: across, and along from tail to head), whole ones orange or cream as on a koi. Now and then a tube fails. */
const koi = (line: number, glow: number): string => `
  const float R = 2.5; float d = R*1.66, h = R*.8, on = 0., red = 0., tone = 1.; float j0 = floor((uv.y + R)/h);
  for (int m = 0; m < 4; m++) { float j = j0 - float(m), o = .5*mod(j, 2.); float i = floor(uv.x/d - o + .5) + o; vec2 c = vec2(i*d, j*h); float r = length(uv - c);
    if (r < R) { on = smoothstep(R - .42, R - .16, r); tone = .62 + .38*r/R; red = step(.5, fbm(vec2(abs(c.x)*.045 + 4.3, c.y*.036 + 7.1)) + .05 + .16*smoothstep(120., 134., c.y)); break; } }
  float cell = floor(uv.y/11.5), fail = step(.965, hash21(vec2(cell, floor(time*11.))))*step(.7, hash21(vec2(cell + 3., floor(time*.7))));
  vec3 skin = mix(vec3(.86, .68, .82), vec3(1., .2, .05), red); albedo = skin*tone; vec3 tube = mix(vec3(1., .36, .6), vec3(1., .62, .22), red);
  emissive = (tube*on*${line.toFixed(2)} + skin*tone*${glow.toFixed(2)})*(1. - .85*fail);`;

export function fishMats(k: TrackKit): void {
  k.mat('fishBack', { color: '#ffffff', scale: 1, spec: 0.3, glsl: koi(0.9, 0.12) }); k.mat('fishSide', { color: '#ffffff', scale: 1, spec: 0.5, glsl: koi(1.5, 0.15) });
  k.mat('orange', { color: '#ff7426', shade: 'glow', emissive: 1.35, ink: 0.4 }); k.mat('fin', { color: '#ff5f7a', shade: 'glow', emissive: 0.5, alpha: 0.26, double: true, ink: 0 });
  // skin of the big fins: warm at the root, thin in the middle, bright again at the hem, and a shimmer that runs outward all the time
  for (const [name, a, b] of [['veil', '1., .42, .12', '1., .2, .55'], ['veilCool', '.3, .8, 1.', '.55, .25, 1.']]) k.mat(name, { color: '#ffffff', shade: 'glow', emissive: 0.3, alpha: 0.8, double: true, ink: 0, scale: 1, glsl: `float x = abs(fract(uv.x) - .5), run = .5 + .5*sin(uv.y*9. - time*2.6 + uv.x*1.3); albedo = mix(vec3(${a}), vec3(${b}), smoothstep(.05, .85, uv.y))*(.75 + .35*run*uv.y); alpha *= mix(.95, .42, smoothstep(0., .55, uv.y)) + .38*smoothstep(.55, 1., uv.y) + .25*smoothstep(.36, .5, x);` }); k.mat('bubble', { color: '#a8f4ff', shade: 'glow', emissive: 0.5, alpha: 0.35, ink: 1 });
  k.mat('net', { color: '#a9a0e6', shade: 'glow', emissive: 0.12, double: true, ink: 0, surf: { type: 'bounce', power: 27, foot: 'cloth' }, glsl: 'vec2 c = abs(fract(vec2(wpos.x + wpos.z, wpos.x - wpos.z)*.36) - .5); if (max(c.x, c.y) < .455) discard;' });
  k.mat('chinaSoft', { color: '#fff3e6', spec: 0.6, emissive: 0.1, surf: { type: 'bounce', power: 42, foot: 'cloth' } }); k.mat('china', { color: '#fff3e6', spec: 0.6, emissive: 0.1 }); k.mat('coral', { color: '#ff7f8e', spec: 0.3, emissive: 0.2 }); k.mat('gold', { color: '#ffbe3d', spec: 0.9, emissive: 0.3 });
}
