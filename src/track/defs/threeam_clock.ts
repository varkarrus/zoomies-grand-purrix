// 3:00 AM, the clock. It lies on its back and has stopped at three, but nobody has told its hands.
import { Vector3 } from 'three';
import type { Hex, SurfSpec, SurfType, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { N, rugRoad, runner } from './threeam_look.ts';
import { BELL, DIAL, HOURS, brim, dawn, dial, ease, mix, outPts } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), { c: C, R, inner: IN, outer: OUT, hub: HUB, from: A0, to: A1 } = DIAL, SPAN = A1 - A0;
/** Kit rotation for ring shapes that begin at XII + `a` and run round with us. */
const turn = (a: number): number => a + 180;

/** The dial, with the piece between three and twelve o'clock broken out. */
export function face(k: TrackKit): void {
  k.mat('dialface', { color: '#efe2ff', spec: 0.35, scale: 1, glsl: `vec2 q = wpos.xz - vec2(${C[0].toFixed(1)}, ${C[2].toFixed(1)}); float d = length(q), an = atan(-q.x, -q.y)/6.28318*60.; float m = abs(fract(an + .5) - .5), w = fwidth(an) + .02, mark = smoothstep(.10 + w, .10, m)*step(37.2, d)*step(d, 39.); float five = abs(fract(an/5. + .5) - .5)*5.; mark = max(mark, smoothstep(.34 + w, .34, five)*step(34.6, d)*step(d, 39.)); float qtr = abs(fract(an/15. + .5) - .5)*15.; mark = max(mark, smoothstep(.62 + w, .62, qtr)*step(33.6, d)*step(d, 39.)); vec3 glow = vec3(.08,1.,.62); albedo = mix(albedo*(.62 + .38*smoothstep(19., 38., d)), glow, mark); emissive += glow*mark*.75;` });
  k.mat('clockred', { color: '#e8265f', spec: 0.8 }); k.mat('brass', { color: '#ffc04a', spec: 1, shade: 'glow', emissive: 0.12 }); k.mat('handblack', { color: '#2a1450', spec: 0.6 });
  const at = C, rot = turn(A0), arc = SPAN; const top = G.shape(), under = G.shape(), n = 80, ang = (i: number): number => A0 + (SPAN * i) / n; for (let i = 0; i < n; i++) { const a = ang(i), b = ang(i + 1), P = (q: number, r: number, y = 0): V3 => dial(q, r, y); G.quad(top, P(a, IN), P(a, brim(a)), P(b, brim(b)), P(b, IN)); G.quad(under, P(a, brim(a), -2.4), P(a, IN, -2.4), P(b, IN, -2.4), P(b, brim(b), -2.4)); G.quad(under, P(a, IN, -2.4), P(a, IN), P(b, IN), P(b, IN, -2.4)); G.quad(under, P(a, brim(a)), P(a, brim(a), -2.4), P(b, brim(b), -2.4), P(b, brim(b))); } k.add(top, { mat: 'dialface', id: 0.41 }); k.add(under, { mat: 'clockred', id: 0.42 });
  const edge = (out: number, y: number): V3[] => [...Array.from({ length: 41 }, (_, i) => { const a = A0 + (SPAN * i) / 40; return dial(a, brim(a) + out, y); }), [-50.5 - (0.6 - out), C[1] + y - 0.9, 151], [-49.8 - (0.6 - out), C[1] + y - 3.1, 146.4]]; /* bent outward at the end, along the way to the bell */ k.tube(edge(0.6, 1), 1.7, { mat: 'clockred', sides: 8, step: 3, surf: 'slick' }) /* its top is just out of reach: nobody shall haul themselves over it and fall off behind */; k.tube(edge(-0.7, 0.2), 0.5, { mat: 'brass', sides: 6, step: 3 }); k.torus(IN + 0.3, 0.45, { mat: 'brass', at: [C[0], C[1] - 0.1, C[2]], rot, arc, seg: 60, sides: 6, solid: false });
  for (const [a, q] of [[A0, 1], [A1, -1]] as const) { const s = G.shape(), V = (r: number, y: number): V3 => dial(a, r, y); if (q > 0) G.quad(s, V(IN, -2.4), V(OUT, -2.4), V(OUT, 0), V(IN, 0)); else G.quad(s, V(OUT, -2.4), V(IN, -2.4), V(IN, 0), V(OUT, 0)); k.add(s, { mat: 'clockred', id: 0.43 }); }
  // the way round
  runner(k, ringPts(), { ends: 1, lift: 0.07 });
  // one ear, and the works
  k.deco(() => { k.group({ at: dial(33, 49.5, -1.6), rot: [-90, 0, 0] }, () => k.group({ rot: [0, 0, 33] }, () => { k.extrude([[-9, -4], [9, -4], [7.4, 7], [1.2, 15], [-1.2, 15], [-7.4, 7]], 2.4, { mat: 'clockred' }); k.add(H.flat([[-5.4, -2], [5.4, -2], [4.2, 6], [0, 12], [-4.2, 6]]), { mat: 'glowPink', at: [0, 0, 1.3] }); })); });
}
export const ringPts = (): { p: V3; w: number }[] => [{ p: [-70.4, C[1], 136.6] as V3, w: 6 }, { p: [-80, C[1], 136.1] as V3, w: 6 }, ...Array.from({ length: 18 }, (_, i) => ({ p: dial(2 + (i * 266) / 17), w: 6 }))];

/** A cog, `n` teeth, lying flat. */
function cog(k: TrackKit, r: number, n: number, t: number, mat: string): void {
  const o: P2[] = []; for (let i = 0; i < n; i++) for (const [d, q] of [[0, 0.86], [0.22, 0.86], [0.32, 1], [0.68, 1], [0.78, 0.86]]) { const a = ((i + d) / n) * Math.PI * 2; o.push([Math.cos(a) * r * q, Math.sin(a) * r * q]); }
  const holes: P2[][] = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, c = r * 0.5; holes.push(Array.from({ length: 10 }, (_, j): P2 => { const b = (j / 10) * Math.PI * 2; return [Math.cos(a) * c + Math.cos(b) * r * 0.17, Math.sin(a) * c + Math.sin(b) * r * 0.17]; })); }
  k.extrude(o, t, { mat, rot: [-90, 0, 0], holes });
}

export function works(k: TrackKit, hands = true, landings = [45, 193]): void {
  k.lathe([[2.4, -26], [2.4, -3], [HUB, -2.2], [HUB, 0.25], [2.4, 0.25], [2, 0.9], [0, 1.1]], { mat: 'clockred', at: C, sides: 36, id: 0.44 }); k.deco(() => k.torus(HUB - 0.3, 0.4, { mat: 'brass', at: [C[0], C[1] + 0.2, C[2]], sides: 6, seg: 40 }));
  const cogs: [number, number, number, number, number, string, number][] = [[-9, 9, 11.4, 16, -7, 'brass', 0.5], [10, 6.5, 9, 12, -9.5, 'glowPink', -0.66], [-3, -11, 10.4, 14, -11, 'glowMint', 0.42], [12, -9, 6.4, 9, -6.5, 'brass', -0.9]];
  cogs.forEach(([x, z, r, n, y, mat, w], i) => k.mover(`cog${i}`, { solid: false, motion: (t, p, q) => { p.set(C[0] + x, C[1] + y, C[2] + z); const s = t * w * 1.6; q.setFromAxisAngle(UP, (Math.floor(s) + Math.min(1, (s - Math.floor(s)) * 3)) * 0.35); }, build: () => cog(k, r, n, 1.4, mat) }));
  // two of them have come up to road level: whoever is too fast for the turn along the minute hand, or for the one after it, lands on them instead of in the works
  for (const [i, a] of landings.entries()) k.mover(`landing${i}`, { motion: (t, p, q) => { p.set(...dial(a, 14.6, -1.45)); const s = t * 0.8 + i * 0.5; q.setFromAxisAngle(UP, (Math.floor(s) + ease((s - Math.floor(s)) * 3)) * (i ? -0.3 : 0.3)); }, build: () => { cog(k, 8.6, 12, 1.4, 'brass'); k.cyl(8, 1.36, { mat: 'handblack', surf: { type: 'road', foot: 'metal' }, sides: 24 }); k.torus(7.1, 0.16, { mat: 'glowMint', at: [0, 1.42, 0], sides: 4, seg: 36, solid: false }); } });
  if (!hands) return;
  // Hands. Local -z points along them, so that yaw 0 is XII; the kit's yaw runs with our angle.
  const hand = (name: string, len: number, w: number, at: (t: number, final: number) => number): void => { k.mover(name, { motion: (t, p, q, c) => { p.set(C[0], C[1] + 0.3, C[2]); q.setFromAxisAngle(UP, at(t, dawn(c, 0.5, 4)) * RAD); }, build: () => { k.extrude([[-w, 7], [w, 7], [w, len - 1.2], [0, len + 1.4], [-w, len - 1.2]], 0.8, { mat: 'handblack', rot: [-90, 0, 0], at: [0, -0.4, 0], surf: 'road' }); k.deco(() => { for (const q of [-1, 1]) k.box(0.45, 0.35, len - 8.4, { mat: 'glowMint', at: [q * (w - 0.2), -0.12, -(len + 6) / 2] }); k.box(1.5, 0.12, len - 11, { mat: 'glowPink', at: [0, 0, -(len + 6.6) / 2] }); }); } }); };
  const nerves = (t: number, f: number): number => { const s = t * 1.5, n = Math.floor(s), x = s - n; return Math.sin(x * 26) * Math.exp(-x * 5) * f; };
  hand('minute', IN + 1.4, 3.4, (t) => nerves(t, 1.6)); hand('hour', IN + 1, 3.6, (t, f) => mix(270, 210, f) + nerves(t + 0.33, 1.4) * (1 - f));
  // the second hand still tries: a jump forward, and half of it back again
  k.mover('second', { solid: false, motion: (t, p, q) => { const n = Math.floor(t), x = t - n, a = n * 6 + (x < 0.12 ? (x / 0.12) * 9 : 9 - 3 * Math.min(1, (x - 0.12) / 0.2)); p.set(C[0], C[1] + 6.4, C[2]); q.setFromAxisAngle(UP, (a + 40) * RAD); }, build: () => { k.box(0.7, 0.5, 48, { mat: 'glowRed', at: [0, 0, -14] }); k.cyl(1.5, 1.1, { mat: 'glowRed', at: [0, -0.2, 0], sides: 16 }); k.torus(2.6, 0.45, { mat: 'glowRed', at: [0, 0.25, -R - 6], sides: 6, seg: 18 }); k.cyl(0.35, 6, { mat: 'clockred', at: [0, -6, 0], sides: 8 }); } });
}

/** The collar bell. The way out runs through it, and whoever falls short of the clock comes back up. */
export function bell(k: TrackKit): void {
  k.mat('bell', { color: '#f09a1c', color2: '#8a4a12', spec: 1, scale: 1, double: true, surf: { type: 'bounce', power: 30, foot: 'metal' }, glsl: `float a = uv.x/${BELL.r}, t = uv.y/${BELL.r}, da = min(abs(a - 1.5708), abs(a - 4.7124)), slit = min(max(da - .035, abs(t - 2.05) - .42), min(length(vec2(da, t - 1.62)), length(vec2(da, t - 2.47))) - .10); albedo *= mix(.55, 1.15, smoothstep(2.6, .3, t)); albedo = mix(albedo, vec3(1.,.86,.45), smoothstep(.03, .0, abs(t - .42) - .02)*.7); albedo *= smoothstep(-.012, .012, slit);` }); const r = BELL.r, patch = (t0: number, t1: number, a0: number, a1: number, nt: number, na: number, surf?: SurfType | SurfSpec): void => { const s = G.shape(); for (let j = 0; j <= nt; j++) for (let i = 0; i <= na; i++) { const t = (t0 + ((t1 - t0) * j) / nt) * RAD, a = (a0 + ((a1 - a0) * i) / na) * RAD, n: V3 = [Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)]; G.vert(s, n[0] * r, n[1] * r, n[2] * r, ...n, a * r, t * r); } for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; s.i.push(a, b, b + 1, a, b + 1, a + 1); } k.add(s, { mat: 'bell', at: BELL.at, id: 0.45, ...(surf ? { surf } : {}) }); };
  patch(0, 25, 0, 360, 3, 32); patch(25, 47, 36, 324, 3, 26) /* the way in comes down from the clock, it needs a higher door */; patch(47, 128, 36, 144, 8, 12, 'slick'); patch(47, 128, 265, 324, 8, 7, 'slick') /* and the way out a wider one on the left, for those who want the jelly */; patch(128, 180, 0, 360, 5, 32, { type: 'bounce', power: 42, foot: 'metal' }) /* enough to come back up to the road */;
  k.deco(() => { const P = (t: number, a: number, q = r + 0.1): V3 => [BELL.at[0] + Math.sin(t * RAD) * Math.sin(a * RAD) * q, BELL.at[1] + Math.cos(t * RAD) * q, BELL.at[2] + Math.sin(t * RAD) * Math.cos(a * RAD) * q]; for (const [a, b, top] of [[-36, 36, 25], [144, 265, 47]]) { const m = (q: number): number => mix(a, b, q); k.tube([P(top, a), P(top, m(0.25)), P(top, m(0.5)), P(top, m(0.75)), P(top, b), P(top < 47 ? 47 : 60, b), P(70, b), P(100, b), P(128, b), P(128, m(0.75)), P(128, m(0.5)), P(128, m(0.25)), P(128, a), P(100, a), P(70, a), P(top < 47 ? 47 : 60, a)], 0.55, { mat: 'brass', closed: true, sides: 6, step: 2 }); } for (const [a, b] of [[36, 144], [265, 324]]) k.tube([0, 0.25, 0.5, 0.75, 1].map((q) => P(86, mix(a, b, q))), 0.5, { mat: 'brass', sides: 6, step: 2 }); });
  k.light([BELL.at[0], BELL.at[1] + 5, BELL.at[2]], '#ffb84a', { intensity: 0.7, radius: 24 });
}

/** One numeral, standing, `h` high, built of bars; it faces +z. */
function numeral(k: TrackKit, text: string, h: number, mat: string): void {
  const W: Record<string, number> = { I: 2.1, V: 5.4, X: 5.6 }, w = [...text].reduce((a, c) => a + W[c], 0), bar = (x: number, lean: number, l = h): void => { const z = Math.sign(lean) * 0.03; k.box(1.5, l, 1.5, { mat: 'handblack', at: [x, (h - l) / 2, z], rot: [0, 0, lean] }); k.box(0.62, l - 1.2, 0.3, { mat, at: [x, (h - l) / 2 + 0.6, 0.86 + z], rot: [0, 0, lean] }); }; // where two of them cross, one lies in front
  let x = -w / 2; for (const c of text) { const m = x + W[c] / 2; if (c === 'I') bar(m, 0); else { const a = Math.atan2(W[c] * (c === 'V' ? 0.36 : 0.66), h) / RAD, half = Math.sin(a * RAD) * h * 0.5; if (c === 'V') { k.group({ at: [m, 0, 0] }, () => { bar(0.3, -a); bar(-0.3, a); }); } else for (const q of [-1, 1]) k.group({ at: [m - q * half, 0, 0] }, () => bar(0, -q * a, h / Math.cos(a * RAD))); } x += W[c]; }
  k.box(w + 0.8, 0.9, 2, { mat: 'handblack', at: [0, -0.5, 0] }); k.box(w + 0.8, 0.9, 2, { mat: 'handblack', at: [0, h - 0.3, 0] });
}
export function hours(k: TrackKit): void {
  k.deco(() => { for (const [a, t] of HOURS) k.group({ at: dial(a, brim(a) + 4.6, -0.4), rot: [a % 360 === 330 ? -9 : -4, a, 0] }, () => numeral(k, t, 9.5, a === 270 ? 'glowRed' : 'glowMint')); });
  // the two came off with the broken piece and has been turning ever since
  k.mover('two', { solid: false, motion: (t, p, q) => { p.set(C[0] + 52, C[1] + 10 + Math.sin(t * 0.7) * 1.5, C[2] + 30); q.setFromAxisAngle(new Vector3(0.3, 0.9, 0.3).normalize(), t * 0.5); }, build: () => numeral(k, 'II', 9.5, 'glowPink') });
  // it used to be the kind of clock that is a cat
  k.mover('tail', { solid: false, motion: (t, p, q) => { p.set(...dial(180, 41, -4)); q.setFromAxisAngle(new Vector3(0, 0, 1), Math.sin(t * Math.PI) * 0.42); }, build: () => { k.tube([[0, 2, 0], [0, -8, 0], [1.5, -18, 0], [4.5, -27, 0], [5, -35, 0], [1, -39, 0], [-3.4, -36.4, 0]], (u) => 2.3 - 0.7 * u, { mat: 'handblack', sides: 10, step: 3 }); k.ball(1.65, { mat: 'glowPale', at: [-3.6, -36.2, 0], seg: 12 }); } });
}

/** The glass burst when the clock fell. What is left of it stands round the works, from XI round to VI, so that the road goes round them and not over them;
 *  two large splinters still hang in the air beside the way over from the fridge, where a leap to one side would come down half a clock further on. */
export function glass(k: TrackKit, a0 = 32, a1 = 183, both = true): void {
  k.mat('crystal', { color: '#9fe4ff', shade: 'glass', alpha: 0.26, emissive: 0.22, emissiveColor: '#6fd0ff', spec: 1, surf: 'slick', foot: 'glass' });
  const splinter = (P: P2[], thick: number, solid: boolean, line = 0.13): void => { k.extrude(P, thick, { mat: 'crystal', solid }); k.deco(() => P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; k.tube([[x, y, 0], [u, v, 0]], line, { mat: 'glowIce', straight: true, sides: 4, step: 30 }); })); };
  const r = IN + 0.5, n = 10, jag = [[4.8, 6.6, 5.2, 7.4], [7.2, 5.4, 6.9, 4.9], [5, 5.6, 8.2, 6], [6.1, 7.7, 5.1, 5.7]];
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / n, w = r * Math.tan(((a1 - a0) / n / 2) * RAD) - 0.12, h = jag[(i * 3) % 4]; k.group({ at: dial(a, r, 0), rot: [i % 2 ? 3 : -3, a, 0] }, () => splinter([[-w, -0.1], [w, -0.1], [w, h[0]], [w * 0.3, h[1]], [-w * 0.35, h[2]], [-w, h[3]]], 0.3, false, 0.08)); }
  const F = k.curve(Array.from({ length: 24 }, (_, i) => ({ p: dial(a0 + ((a1 - a0) * i) / 23, r) })), { step: 3 }).frames; k.add(G.sweep(F, [[-0.25, -0.2], [-0.25, 8.4], [0.25, 8.4], [0.25, -0.2]], { caps: true }), { mat: 'crystal', only: 'collision', surf: 'slick' });
  k.group({ at: [-49.3, 21, 127.2], rot: [0, 26, 3] }, () => splinter([[-4.2, -1.6], [-0.8, -6.6], [2.8, -5.2], [3.8, 0], [3, 8], [-0.4, 11], [-4, 6.6]], 0.5, true)); // right beside the window: further out it hangs over the bell, and whoever bounces off that flies past there
  if (both) k.group({ at: [-62.5, 23, 149.5], rot: [0, -32, -5] }, () => splinter([[-8, -1], [-3.4, -5.6], [3, -4.8], [8.4, -2.6], [6.6, 5.4], [1.4, 9.2], [-5.6, 6.2]], 0.5, true));
}

export function clock(k: TrackKit): void {
  face(k); hours(k); works(k); glass(k); bell(k); rugRoad(k, outPts(), { ends: 0 });
  k.light(dial(70, 30, 12), N.mint, { intensity: 1.1, radius: 44 }); k.light(dial(180, 30, 12), N.pink, { intensity: 1.1, radius: 44 }); k.light([C[0], C[1] - 4, C[2]], '#ffb84a' as Hex, { intensity: 1.2, radius: 30, flicker: 'pulse' });
}
