// MIDNIGHT AQUARIUM: everything that swims for its own pleasure. Nothing here is solid.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import { turn } from './aquarium_life.ts';
import { C, flat, shine } from './aquarium_look.ts';
import { SEABED, WATER } from './aquarium_plan.ts';

const RAD = Math.PI / 180, TAU = Math.PI * 2;
type P2 = [number, number];

interface Fishy { /** nose to tail */ L: number; R: number; top: Hex; belly?: Hex; fin?: Hex; eye?: number; slim?: number; tail?: number; dorsal?: number; pec?: number; /** whales beat their tails up and down */ flat?: boolean; seg?: number }
/** Anything with fins, nose to +z. The eyes follow the cat. */
export function fishy(k: TrackKit, o: Fishy): void {
  const { L, R } = o, slim = o.slim ?? 0.8, n = o.seg ?? 9, fin = o.fin ?? o.top, S = { solid: false }; const prof = Array.from({ length: n + 1 }, (_, i): P2 => { const u = i / n; return [i === 0 ? R * 0.12 : i === n ? 0 : R * Math.sin(Math.PI * (0.06 + u * 0.94)) ** 0.7 * (0.35 + 0.65 * Math.min(1, u * 2.1)), (u - 0.5) * L]; });
  k.lathe(prof, { ...shine(o.top, [0, 0, 0], { rot: [90, 0, 0], scale: [slim, 1, 1], ...S }), sides: n + 3 }); if (o.belly) k.ball(R, shine(o.belly, [0, -R * 0.2, L * 0.05], { scale: [slim * 0.94, 0.84, (L * 0.39) / R], seg: n + 1, ...S }));
  const T = (o.tail ?? 1) * R; k.group({ at: [0, 0, -L * 0.47], rot: o.flat ? [0, 0, 90] : 0 }, () => k.add(G.extrude([[-0.3 * T, 0.16 * T], [0.95 * T, 1.15 * T], [0.6 * T, 0], [0.95 * T, -1.15 * T], [-0.3 * T, -0.16 * T]], R * 0.12), flat(fin, [0, 0, 0], { rot: [0, 90, 0], ...S })));
  const D = (o.dorsal ?? 0) * R; if (D) k.add(G.extrude([[-0.7 * D, -0.2 * D], [0.55 * D, 1.1 * D], [0.75 * D, 0.95 * D], [0.6 * D, -0.2 * D]], R * 0.14), flat(fin, [0, R * 0.86, -L * 0.02], { rot: [0, 90, 0], ...S }));
  const P = (o.pec ?? 0.8) * R; if (P) for (const q of [-1, 1]) k.group({ at: [q * R * slim * 0.75, -R * 0.35, L * 0.12], rot: [0, 0, q * -24] }, () => k.add(G.extrude(([[0, 0.35 * P], [1.5 * P, -0.55 * P], [1.35 * P, -0.95 * P], [0, -0.45 * P]] as P2[]).map(([x, y]): P2 => [q * x, y]), R * 0.1), flat(fin, [0, 0, 0], { rot: [90, 0, 0], ...S })));
  const e = o.eye ?? R * 0.24; if (e) for (const q of [-1, 1]) k.ball(e, { mat: 'eye', at: [q * (R * slim * 0.93 - e * 0.45), R * 0.2, L * 0.27], seg: n + 1, solid: false });
}

/** Lets something swim an oval: half-axes a (x) and b (z), rising and sinking by h, once round in T seconds. */
export function round(k: TrackKit, name: string, o: { c: V3; a: number; b: number; h?: number; T: number; phase?: number; dir?: number; bank?: number; wag?: number }, build: () => void): void {
  const d = o.dir ?? 1, h = o.h ?? 0, p0 = o.phase ?? 0; k.mover(name, { solid: false, motion: (t, p, q) => { const u = (d * t * TAU) / o.T + p0; const s = Math.sin(u), c = Math.cos(u), dx = o.a * c * d, dz = -o.b * s * d, dy = 2 * h * Math.cos(2 * u + p0) * d; p.set(o.c[0] + o.a * s, o.c[1] + h * Math.sin(2 * u + p0), o.c[2] + o.b * c); turn(q, -Math.atan2(dy, Math.hypot(dx, dz)) / RAD, Math.atan2(dx, dz) / RAD + (o.wag ?? 3) * Math.sin(t * 3 + p0), -d * (o.bank ?? 8)); }, build });
}

/** A manta ray. From below they all look delighted, and below is where we are. */
function ray(k: TrackKit, top: Hex, spots: Hex): void {
  const half: P2[] = [[0, 3.4], [1, 3.1], [1.6, 3.9], [2, 2.9], [4.4, 1.2], [7, -1.6], [6.6, -2.1], [3.4, -1.6], [1.4, -2.9], [0, -3.2]], o: P2[] = [...half, ...half.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])], S = { solid: false };
  k.add(G.extrude(o, 0.35), shine(top, [0, 0.1, 0], { rot: [90, 0, 0], ...S })); k.add(G.extrude(o.map(([x, y]): P2 => [x * 0.95, y * 0.95]), 0.3), flat(C.white, [0, -0.16, 0], { rot: [90, 0, 0], ...S })); k.ball(1.7, shine(top, [0, 0.2, 0.3], { scale: [1, 0.55, 1.6], seg: 12, ...S })); k.ball(1.6, flat(C.white, [0, -0.2, 0.4], { scale: [1, 0.4, 1.5], seg: 12, ...S }));
  k.tube([[0, 0.1, -2.6], [0.1, 0.3, -5.5], [-0.2, 0.2, -9]], (v) => 0.24 - 0.2 * v, { ...flat(top), sides: 5, solid: false }); for (const q of [-1, 1]) { k.ball(0.42, { mat: 'eye', at: [q * 1.75, 0.35, 2.5], seg: 10, ...S }); k.ball(0.17, flat('#39406a', [q * 0.62, -0.78, 2], { seg: 7, ...S })); for (const [x, z] of [[2.6, 0.2], [4.2, -0.6], [3, -1]] as P2[]) k.cyl(0.32, 0.08, { ...flat(spots, [q * x, 0.27, z], S), sides: 9 }); }
  k.tube([[-0.75, -0.72, 1.35], [-0.35, -0.86, 1], [0.35, -0.86, 1], [0.75, -0.72, 1.35]], 0.085, { ...flat('#39406a'), sides: 5, solid: false });
}

/** Everybody in this shoal looks at you. All of them. */
function shoal(k: TrackKit, n: number, c: Hex, c2: Hex, s: number, wide: V3): void { for (let i = 0; i < n; i++) { const p: V3 = [k.rng.range(-1, 1) * wide[0], k.rng.range(-1, 1) * wide[1], k.rng.range(-1, 1) * wide[2]]; k.group({ at: p, rot: [0, k.rng.range(-8, 8), 0], scale: k.rng.range(0.8, 1.15) }, () => fishy(k, { L: 2.3 * s, R: 0.72 * s, slim: 0.55, top: i % 4 ? c : c2, fin: c2, eye: 0.3 * s, pec: 0, dorsal: 0.8, seg: 6 })); } }

/** Gerald's cousin the great white, on duty above the tunnel. */
export const shark = (k: TrackKit, L: number, c: Hex = '#5f7f9f'): void => { fishy(k, { L, R: L * 0.135, slim: 0.86, top: c, belly: '#e7f1f7', dorsal: 0.95, pec: 1.1, tail: 1.05, eye: L * 0.026, seg: 11 }); const r = L * 0.135; k.tube([[-r * 0.5, -r * 0.42, L * 0.33], [-r * 0.25, -r * 0.55, L * 0.375], [r * 0.25, -r * 0.55, L * 0.375], [r * 0.5, -r * 0.42, L * 0.33]], r * 0.05, { ...flat('#26354d'), sides: 5, solid: false }); };

export function tankLife(k: TrackKit): void {
  pretender(k);
  round(k, 'ray', { c: [-16, 12.5, 152], a: 27, b: 45, h: 1.2, T: 26, bank: 16 }, () => ray(k, '#3d5fa8', C.aqua)); round(k, 'ray2', { c: [-14, 9.5, 168], a: 33, b: 38, h: 1.4, T: 31, phase: 2.7, dir: -1, bank: 14 }, () => ray(k, '#6a4bb0', C.pink));
  round(k, 'shark', { c: [-8, 17, 150], a: 40, b: 49, h: 2, T: 33, phase: 4.4, bank: 10 }, () => shark(k, 15)); round(k, 'shoal', { c: [6, 4, 150], a: 11, b: 40, h: 2, T: 24, phase: 1 }, () => shoal(k, 13, '#ffb23f', '#ff7a45', 1, [3.6, 2.6, 5])); round(k, 'shoal2', { c: [-46, 6, 130], a: 9, b: 24, h: 2.4, T: 19, dir: -1 }, () => shoal(k, 11, '#ff7fb4', '#8f7bff', 1.15, [3, 3, 4.6]));
  // something very large, mostly a shadow. It has always been there. Nobody at the desk knows about it.
  round(k, 'the big one', { c: [52, 12.5, 166], a: 13, b: 46, h: 3, T: 64, phase: 0.6, bank: 6, wag: 1.5 }, () => fishy(k, { L: 42, R: 6.4, slim: 0.9, top: '#16406b', belly: '#2b6d95', tail: 1.3, pec: 1.3, flat: true, eye: 0.9, seg: 12 }));
  // fins going round and round at the foot of the terrace
  [[0, 1], [1.9, 1], [4.1, -1]].forEach(([ph, d], i) => round(k, `fin${i}`, { c: [30 + i * 3, WATER - 1.15, 168 - i * 9], a: 28 - i * 2, b: 42 - i * 5, T: 17 + i * 4, phase: ph, dir: d, bank: 0 }, () => shark(k, 9.5, i === 1 ? '#7e6fb0' : '#5f7f9f')));
}

/** Two belugas in the channel. They have never seen anybody jump that badly. */
export function belugas(k: TrackKit): void {
  for (const [x, z, y, ph] of [[66.8, 189.4, 200, 0], [80.6, 188.8, 160, 2.2], [90.4, 190, 215, 4]]) k.mover(`beluga${x}`, { solid: false, motion: (t, p, q) => { const u = Math.sin(t * 1.15 + ph); p.set(x, WATER + 0.6 + 0.9 * u, z); turn(q, -62 + 6 * u, y - 180 + 14 * Math.sin(t * 0.6 + ph), 5 * Math.sin(t * 0.9 + ph)); }, build: () => { fishy(k, { L: 9, R: 1.75, slim: 0.95, top: '#f1f6fb', belly: '#ffffff', fin: '#d5e2ee', flat: true, pec: 0.9, eye: 0 }); k.ball(1.15, shine('#f7fbff', [0, 0.75, 3], { seg: 14, solid: false })); for (const q of [-1, 1]) k.ball(0.32, { mat: 'eye', at: [q * 0.92, 0.62, 3.5], seg: 10, solid: false }); k.tube([[-0.62, -0.5, 3.9], [-0.3, -0.72, 4.25], [0.3, -0.72, 4.25], [0.62, -0.5, 3.9]], 0.07, { ...flat('#5a6b86'), sides: 5, solid: false }); } });
}

/** Gerald. Actual size. */
export function gerald(k: TrackKit, at: V3, r: number): void {
  k.mover('gerald', { solid: false, motion: (t, p, q) => { const u = t * 0.42, w = 0.5 + 0.5 * Math.sin(t * 0.19); p.set(at[0] + Math.sin(u) * r * (0.35 + 0.5 * w), at[1] + 9 + 3.5 * Math.sin(t * 0.23), at[2] + Math.cos(u) * r * (0.35 + 0.5 * w)); turn(q, 4 * Math.sin(t * 2), u / RAD + 90, 0); }, build: () => fishy(k, { L: 1.5, R: 0.46, slim: 0.6, top: '#ffa02e', fin: '#ff7a2a', eye: 0.2, dorsal: 0.9, seg: 7 }) });
}

/** What grows on the sea bed: kelp to run between, coral, and rocks to hide behind. Kept clear of the tube. */
export function garden(k: TrackKit, clear: (x: number, z: number) => number): void {
  const leaf = (H: number, W: number, ph: number): P2[] => { const side = (q: number): P2[] => Array.from({ length: 8 }, (_, i): P2 => { const v = i / 7, w = W * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.12))) * (1 - v ** 4) * (0.82 + 0.18 * Math.sin(v * 23 + q)); return [Math.sin(v * 5.5 + ph) * W * 1.5 * v + q * w, v * H]; }); return [...side(1), ...side(-1).reverse()]; };
  const kelp = (x: number, z: number, h: number): void => { const n = 3 + k.rng.int(0, 2); for (let i = 0; i < n; i++) k.add(G.extrude(leaf(h * k.rng.range(0.55, 1), k.rng.range(0.7, 1.15), k.rng.range(0, 6)), 0.2), { mat: 'kelp', at: [x + k.rng.range(-2.2, 2.2), SEABED - 1.4, z + k.rng.range(-2.2, 2.2)], rot: k.rng.range(0, 180), solid: false, tint: k.rng.pick(['#ffffff', '#d7f0c0', '#a8e0d0', '#ffe3b0']) }); };
  const rock = (x: number, z: number, s: number): void => { k.ball(s, { mat: 'rock', at: [x, SEABED - 0.6, z], scale: [1.3, k.rng.range(0.5, 0.9), 1], rot: k.rng.range(0, 180), seg: 7 }); for (let i = 0; i < 3; i++) { const a = k.rng.range(0, TAU), r = s * k.rng.range(0.4, 1), c = k.rng.pick([C.coral, C.pink, C.gold, C.violet, '#5fe0b0']), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, b = s * k.rng.range(0.32, 0.55); if (i === 0) for (let j = 0; j < 5; j++) k.tube([[px, SEABED + s * 0.2, pz], [px + Math.sin(j * 1.3) * b, SEABED + s * 0.4 + b * 1.3, pz + Math.cos(j * 1.3) * b], [px + Math.sin(j * 1.3 + 0.4) * b * 1.7, SEABED + s * 0.4 + b * k.rng.range(2, 3), pz + Math.cos(j * 1.3 + 0.4) * b * 1.7]], (v) => b * (0.24 - 0.1 * v), { ...flat(c), sides: 5, step: 2.2, solid: false }); else k.ball(b, flat(c, [px, SEABED + s * 0.35, pz], { scale: [1, 0.7, 1], seg: 9, solid: false })); } };
  let n = 0; for (let i = 0; i < 400 && n < 46; i++) { const x = k.rng.range(-62, 40), z = k.rng.range(95, 231), d = clear(x, z); if (d < 14 || d > 34 || Math.hypot(x + 22.5, z - 153) < 40 || Math.hypot(x + 13.5, z - 219) < 17 || Math.hypot(x + 55, z - 196) < 17 || Math.hypot(x - 54, z - 191) < 20 || Math.abs((x - 20) * 0.77 - (z - 150) * 0.64) < 7 && z > 150) continue; /* kept clear for the furniture, and for a good look at Catlantis */ n++; if (n % 3) kelp(x, z, k.rng.range(12, 27)); else rock(x, z, k.rng.range(2.4, 5)); }
}

/** Lane 1 is for sharks. He asked at the desk, and nobody said how strict they are about it. When the octopus comes out he remembers an appointment. */
function pretender(k: TrackKit): void {
  const fur = '#ff9d4a', dark = '#d9691f', card = '#d9a566';
  k.mover('definitely a shark', { solid: false, motion: (t, p, q, c) => { const u = c.finalT <= 0 ? 0 : Math.min(1, c.finalT / 1.6); p.set(5 + 2.6 * Math.sin(t * 0.37), WATER - 0.5 + 0.2 * Math.sin(t * 1.7) - 26 * u * u, 121.4 + 1.2 * Math.cos(t * 0.29)); turn(q, 4 * Math.sin(t * 1.7), 166 + 9 * Math.sin(t * 0.37 + 1), 3 * Math.sin(t * 1.1)); }, build: () => {
    k.ball(2.3, flat(fur, [0, -0.7, -3.4], { scale: [0.85, 0.8, 1.8], seg: 12 })); k.tube([[0, 0, -7], [0.3, 1.4, -8.3], [0, 3, -8.2]], (v) => 0.45 - 0.12 * v, { ...flat(dark), sides: 7 }); for (const q of [-1, 1]) k.tube([[q * 1.5, -0.2, 0.2], [q * 2.6, 0.2, 1.4], [q * 2.4, -0.3, 2.8]], 0.5, { ...flat(fur), sides: 7 });
    // the head, turned towards the audience
    k.group({ at: [0, 1.5, 0.6], rot: -34 }, () => { k.ball(1.95, flat(fur, [0, 0, 0], { scale: [1.08, 0.95, 0.95], seg: 15 })); for (const q of [-1, 1]) { k.cone(0.85, 1.6, { ...flat(fur, [q * 1.15, 1.25, 0], { rot: [0, 0, q * -20], scale: [1, 1, 0.55] }), sides: 4 }); k.ball(0.62, flat('#fff3df', [q * 0.42, -0.62, 1.62], { seg: 9 })); k.torus(0.62, 0.2, { ...flat('#ffd23f', [q * 0.74, 0.3, 1.62], { rot: [90, q * 14, 0] }), seg: 14, sides: 6 }); k.ball(0.56, { mat: 'eye', at: [q * 0.72, 0.3, 1.48], seg: 12 }); } k.torus(1.98, 0.16, { ...flat('#2c4a86', [0, 0.32, 0]), seg: 20, sides: 5 }); k.ball(0.26, flat('#ff7f93', [0, -0.3, 2.05], { scale: [1.3, 0.8, 0.7], seg: 7 })); k.tube([[1.1, -0.95, 1.75], [2.05, -0.75, 0.9], [2.2, 1.2, 0.4], [2.3, 3.4, 0.1]], 0.24, { ...flat(C.coral), sides: 7 }); k.cyl(0.3, 0.8, { ...flat('#ffd23f', [2.3, 3.1, 0.12]), sides: 8 }); });
    // cardboard, string, and a great deal of confidence
    k.add(G.extrude([[3, 0], [1.9, 2.5], [0.2, 4.9], [-2.1, 6.6], [-1.9, 4.2], [-2.5, 2], [-2.7, 0]], 0.22), flat(card, [0, 0.7, -4.6], { rot: -90 })); k.sign({ at: [-0.17, 2.25, -4.65], rot: -90, size: [4.5, 2], text: 'SHARK', font: 'brush', fg: C.ink }); k.sign({ at: [0.17, 2.25, -4.65], rot: 90, size: [4.5, 2], text: 'SHARK', font: 'brush', fg: C.ink }); for (const z of [-2.6, -5.6]) k.torus(z < -5 ? 1.7 : 2, 0.12, { ...flat('#fff3df', [0, -0.4, z], { rot: [90, 0, 0] }), seg: 18, sides: 4 });
    for (const [r, w] of [[3.6, 0.13], [4.9, 0.09]]) k.torus(r, w, { ...flat('#dff8ff', [0, 0.52, -2.2], { scale: [0.85, 0.5, 1.45] }), seg: 26, sides: 4 });
  } });
}
