// Unplugged, part 2: the fish without electricity. It has gone to sleep where it hangs, with its mouth open, and its breath carries off whoever leaps at it. One runs through
// the whole animal, past what else it has swallowed, and comes out on top, in front of the tail.
import { Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { node, P, TOP } from './alley_city.ts';
import { backV, backY, depth, face, fan, halfW, smooth, surge, TAIL, veil } from './alley_fish.ts';

/** The roof of the fish is open between these two: that is the way out. */
const HATCH: [number, number] = [35, 53], NOSE = -62;
const FLOOR: [number, number][] = [[-62, 22.6], [-54, 21.6], [-44, 20.6], [-30, 19.9], [-10, 20.2], [6, 21.4], [18, 23.4], [28, 25.8], [38, 28.3], [46, 30.4], [53, 31.35]];
/** What one stands on in there: tongue, belly, and up toward the tail. */
export const floorY = (u: number): number => { if (u >= 53) return backY(u); let i = 1; while (i < FLOOR.length - 1 && FLOOR[i][0] < u) i++; const [a, y0] = FLOOR[i - 1], [b, y1] = FLOOR[i], x = Math.min(1, Math.max(0, (u - a) / (b - a))); return y0 + (y1 - y0) * (x * 0.55 + smooth(x) * 0.45); };
/** The front's body, a little fatter where the mouth is. */
const yawn = (u: number): number => smooth((-u - 40) / 20), W = (u: number): number => halfW(u) + 2.2 * yawn(u), D = (u: number): number => Math.max(depth(u), 11 * smooth((-u - 20) / 20)), belly = (u: number): number => Math.min(2.6, D(u) * 0.2);

export function sleeper(k: TrackKit): void {
  const us = (a: number, b: number, d = 3): number[] => { const n = Math.ceil(Math.abs(b - a) / d); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); }, path = (a: number, b: number) => us(a, b).map((u) => ({ p: P(u, backY(u), backV(u)), w: W(u) }));
  const uOf = (x: number): number => -x;
  // back, flanks and belly; from the tail to the nose, like the front's, so that the scales lie the same way
  k.road(path(TAIL, HATCH[1]), { mat: 'fishBack', thick: 0, uvAt: [0, 0] }); k.road(path(HATCH[0], NOSE), { mat: 'fishBack', thick: 0, uvAt: [0, TAIL - HATCH[0]] });
  const skin = (a: number, b: number, at: number) => k.sweep(path(a, b), (q) => { const u = uOf(q.pos.x), d = D(u), w = q.w, e = belly(u); return [[w, 0], [w + e * 0.8, -d * 0.16], [w + e, -d * 0.38], [w + e * 0.55, -d * 0.62], [w * 0.62, -d * 0.88], [0, -d], [-w * 0.62, -d * 0.88], [-w - e * 0.55, -d * 0.62], [-w - e, -d * 0.38], [-w - e * 0.8, -d * 0.16], [-w, 0]]; }, { mat: 'fishSide', uvAt: [0, at] });
  skin(TAIL, HATCH[1], 0); skin(HATCH[1], NOSE, TAIL - HATCH[1]);
  // inside: floor, walls and the vault of the back, one closed tube up to the way out, and a trench after that
  // (narrower between the eyes, or one would see them from behind)
  const inner = (u: number): { f: number; t: number; w: number; e: number } => ({ f: floorY(u) - backY(u), t: -0.7, w: W(u) - 0.35, e: belly(u) * 0.8 * (1 - smooth((10 - Math.abs(u + 45.5)) / 4.5)) });
  const ring = (u: number): [number, number][] => { const { f, t, w, e } = inner(u); return [[-w, f], [-w - e, f + (t - f) * 0.4], [-w - e * 0.5, f + (t - f) * 0.75], [-w * 0.7, t], [w * 0.7, t], [w + e * 0.5, f + (t - f) * 0.75], [w + e, f + (t - f) * 0.4], [w, f]]; };
  k.road(us(NOSE, HATCH[1]).map((u) => ({ p: P(u, floorY(u), backV(u)), w: W(u) - 0.05 })), { mat: 'tongue', thick: 0 });
  k.sweep(path(NOSE, HATCH[0]), (q) => ring(uOf(q.pos.x)), { mat: 'gullet', surf: 'slick' });
  for (const q of [-1, 1]) { const U = us(HATCH[0], HATCH[1] - 1, 2.5); for (let i = 1; i < U.length; i++) { const at = (u: number, y: number): V3 => P(u, y, backV(u) + q * (W(u) - 0.3)), a = U[i - 1], b = U[i], c = [at(a, floorY(a) - 0.1), at(b, floorY(b) - 0.1), at(b, backY(b)), at(a, backY(a))] as const; if (q < 0) k.quad(c[0], c[1], c[2], c[3], { mat: 'gullet', surf: 'slick' }); else k.quad(c[1], c[0], c[3], c[2], { mat: 'gullet', surf: 'slick' }); } }
  // kerbs along the tail and round the way out; tubes along the flanks
  for (const q of [-1, 1]) { k.tube(us(TAIL, HATCH[0] - 2).map((u) => P(u, backY(u) + 0.45, backV(u) + q * (W(u) - 0.15))), 0.48, { mat: 'orange', sides: 7 }); k.tube(us(HATCH[0] - 2, NOSE).map((u) => P(u, backY(u) + 0.3, backV(u) + q * (W(u) - 0.15))), 0.4, { mat: 'orange', sides: 7 }); k.tube(us(TAIL, NOSE).map((u) => P(u, backY(u) - D(u) * 0.42, backV(u) + q * (W(u) + belly(u) + 0.1))), 0.2, { mat: 'pink', solid: false, sides: 6 }); }
  k.tube([-1, -0.5, 0, 0.5, 1].map((q) => P(HATCH[0], backY(HATCH[0]) + 0.35, backV(HATCH[0]) + q * W(HATCH[0]))), 0.55, { mat: 'orange', sides: 7 });
  // ribs
  k.deco(() => { for (let u = -50; u <= 30; u += 10) { const y = backY(u), v = backV(u); k.tube(ring(u).map(([a, b]) => P(u, y + b, v + a * 0.97)), 0.34, { mat: 'bone', sides: 6, step: 1.4 }); } });
  // the mouth, wide open, and the lips round it
  { const u = NOSE, y0 = floorY(u), y1 = backY(u), v = backV(u), cy = (y0 + y1) / 2 - 0.2, h = (y1 - y0) / 2 + 0.9, w = W(u) + 0.9; k.torus(1, 0.17, { mat: 'coral', at: P(u - 0.4, cy, v), rot: [0, 0, 90], scale: [h, 5.2, w], seg: 30, sides: 8, solid: false });
    // gums: from the lips to behind the place where throat and tongue begin
    const R = ring(u), hem = [...R, [0, R[0][1]] as [number, number]].flatMap(([a, b], n, all) => { const [c, d] = all[(n + 1) % all.length]; return [0, 1 / 3, 2 / 3].map((x): [V3, V3] => { const z = a + (c - a) * x, y = b + (d - b) * x + y1, l = Math.hypot(z / w, (y - cy) / h) || 1; return [P(u + 0.9, cy + (y - cy) * 1.05, v + z * 1.05), P(u - 0.3, cy + (y - cy) / l, v + z / l)]; }); });
    k.deco(() => { for (let n = 0; n < hem.length; n++) { const [a, b] = hem[n], [c, d] = hem[(n + 1) % hem.length]; k.quad(a, c, d, b, { mat: 'gullet' }); } }); }
  // the lobes of the tail and the fins hang in the draught; when the power is back it dreams that it swims
  const c = Math.PI / 180, hinge = new Vector3(0, 1, 0);
  for (const [q, lo, hi, len, rays] of [[-1, 84, 57, 29, 5], [1, 84, 54, 30, 5], [-1, 34, -58, 16.5, 8], [1, 30, -72, 11.5, 7]] as const) k.mover(`lobe${q}${lo}`, { solid: false, castShadow: false, motion: (t, p, r, x) => { const s = surge(x.finalT - 9); p.set(-60, 28.6, 0); r.setFromAxisAngle(hinge, (0.03 + 0.2 * s) * Math.sin(t * (0.8 + 1.7 * s) + q * 0.4)); }, build: () => k.group({ at: [60, -28.6, 0] }, () => veil(k, (x, b) => { const w = b - 0.5, L = len * x * (1 + 0.16 * Math.cos(b * 5) - 0.1 * w * w), g = (lo + (hi - lo) * (0.5 + w * (0.35 + 0.65 * x ** 0.6))) * c, curl = Math.sin(x * 3.1 + b * 4.2) * 1.5 * x; return P(57 + 25 * x ** 1.25 - 5 * x * x * Math.abs(w) + curl, 28.6 + L * Math.sin(g) + curl * 0.4, q * (7.6 + L * Math.cos(g) + 1.2 * x)); }, rays, 'pink', 'orange', 0.42)) });
  for (const q of [-1, 1]) {
    const u = -20, root = P(u, backY(u) - 8, backV(u) + q * (W(u) + 1.9)); k.mover(`fin${q}`, { solid: false, castShadow: false, motion: (t, p, r, x) => { const s = surge(x.finalT - 9), a = q * ((18 + 14 * (1 - s)) * c + (3 + 27 * s) * c * Math.sin(t * (0.9 + 1.6 * s))); p.set(...root); r.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => veil(k, (x, b) => { const g = -0.3 + b * 1.75 * (0.45 + 0.55 * x), L = x * (17.5 - 5 * b * b); return [Math.sin(g) * L, -1.5 * x - b * 3.4 * x + Math.sin(x * 3 + b * 5) * 0.9 * x, q * Math.cos(g) * L]; }, 7, 'cyan', 'violet', 0.24, 'veilCool') });
    fan(k, P(16, backY(16) - 13.2, backV(16) + q * 3), Array.from({ length: 5 }, (_, j) => P(20 + j * 2.6, backY(16) - 21 + j * 1.6, backV(16) + q * (6.5 - j * 0.6))), 'cyan', 'violet', 0.16);
  }
  k.deco(() => veil(k, (x, b) => { const u = 22 - b * 46 + x * 7, a = 1 - Math.abs(b - 0.45) * 0.9; return P(u, backY(u) + 0.2 + x * 8.4 * a, backV(u) + Math.sin(b * 5 + x * 2) * 0.8 * x); }, 9, 'pink', 'orange', 0.24)); // the dorsal fin; nobody runs along it today
  k.deco(() => { for (const [u, a] of [[26, 60], [4, 30], [-24, -60]]) for (const q of [-1, 1]) k.tube([P(u, backY(u) + 0.5, backV(u) + q * (W(u) - 0.2)), P(a, 57, q * 26)], 0.13, { mat: 'iron', sides: 5 }); });
  face(k, 0); face(k, 1); lids(k);
  for (const u of [58, 22, -10, -44]) k.light(P(u, backY(u) - 14, -4), u > 0 ? '#ff7a3d' : '#ff4f8f', { radius: 40, intensity: 1.5, flicker: 'neon' });
}

/** It sleeps. When its tubes come back on, it opens one eye, and then thinks better of it. */
function lids(k: TrackKit): void {
  const u = -45.5, w = halfW(u) + 1.5, y = backY(u) - 3.6, v = backV(u);
  for (const q of [-1, 1]) k.mover(`lid${q}`, { solid: false, castShadow: false, motion: (_t, p, r, c) => { const s = c.finalT - 11, open = q > 0 && s > 0 ? smooth(s / 0.5) * smooth((7 - s) / 1.5) * 0.8 : 0; p.set(-u, y + open * 4.4, v + q * (w + 1.2)); r.identity(); }, build: () => { k.ball(3.75, { mat: 'fishLid', scale: [1, 1, 0.5], seg: 18 }); k.tube([[-3.3, -1.3, q * 1.15], [0, -2.1, q * 1.75], [3.3, -1.3, q * 1.15]], 0.22, { mat: 'dark', sides: 5, step: 0.8 }); } });
}

// ------------------------------------------------------------------------------------------------ the breath

/** From the sill of the bar into the throat. It would work without leaping, but nobody has the nerve to find out. */
const GULP: V3[] = [P(-70, 24.6, 0.2), P(-64, 26, -0.2), P(-58, 25, -0.6), P(-51, 22.6, -1.2), P(-47, 21, -1.6)];
export function breath(k: TrackKit): void {
  k.zone('cannon', P(-72.4, 21.6, 0), [7, 13, 28], { path: GULP, power: 0.72 }); k.zone('trigger', P(-78, 24, 0), [8, 10, 18], { name: 'sfx:whoosh' });
  // you can see what it breathes: draught, bubbles, and leaves off the pond
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 4.5 + (i % 3) * 2.2, dy = Math.cos(a) * r * 0.8, dv = Math.sin(a) * r; k.mover(`draught${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const x = ((t * 0.9 + i * 0.37) % 1 + 1) % 1, s = 1 - x * 0.62; p.set(80 - x * 22, 25.8 + dy * s, dv * s); q.identity(); }, build: () => { if (i % 3 === 2) k.ball(0.32, { mat: 'leaf', scale: [1.8, 0.25, 1], seg: 6 }); else k.tube([[2.6, dy * 0.07, dv * 0.07], [0, 0, 0], [-2.6, -dy * 0.07, -dv * 0.07]], (x) => 0.1 * Math.sin(Math.PI * Math.min(0.95, Math.max(0.05, x))), { mat: 'draught', sides: 4, step: 1.3 }); } }); }
}

/** From the window through the fish and off its tail. */
export const fishNodes = (): RouteNode[] => [node(-90, TOP, 0, 6, { tag: 'window' }), node(-78.6, TOP, 0, 6, { jump: 'hold' }), ...GULP.map((p) => ({ p, w: 4, air: true })), ...[-41, -30, -18, -6, 6, 17, 27, 37, 47].map((u, i) => node(u, floorY(u), backV(u), 3.8, i === 3 ? { tag: 'belly' } : {})), node(57, backY(57), backV(57), 5), node(66, backY(66), 1, 6), node(73, backY(73), 0.4, 6.5, { jump: 'hold' })];

export function fishPaints(k: TrackKit): void {
  k.mat('gullet', { color: '#a8485e', scale: 1, double: true, glsl: `float breathe = .5 + .5*sin(time*1.25 - wpos.x*.045), rib = smoothstep(.2, .5, abs(fract(wpos.x*.1) - .5)), vein = smoothstep(.62, .7, fbm(wpos.xz*vec2(.12, .3) + wpos.y*.22)); albedo = mix(vec3(.52, .17, .27), vec3(.78, .32, .36), rib); albedo = mix(albedo, vec3(.42, .1, .3), vein*.6); emissive = vec3(1., .36, .2)*(.05 + .07*breathe*rib) + vec3(1., .4, .55)*uWear.x*.12;` });
  k.mat('tongue', { color: '#e2707f', scale: 1, spec: 0.5, surf: { type: 'road', foot: 'cloth' }, glsl: 'float mid = smoothstep(.35, .1, abs(uv.x)), bud = smoothstep(.3, .2, length(fract(uv*.55 + vec2(0., .5*mod(floor(uv.x*.55), 2.))) - .5)); albedo = mix(vec3(.92, .43, .49), vec3(.98, .58, .6), bud*.6); albedo *= 1. - .35*mid; float a = abs(abs(uv.x) - 3.3); albedo = mix(albedo, vec3(1., .82, .6), smoothstep(.22, .12, a)); emissive = albedo*.1;' });
  k.mat('bone', { color: '#ffe6cf', emissive: 0.12 }); k.mat('fishLid', { color: '#b8587a', spec: 0.3 }); k.mat('draught', { color: '#cfe4ff', shade: 'glow', emissive: 0.1, alpha: 0.5, ink: 0 });
}
