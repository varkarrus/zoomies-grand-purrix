// Nine-Volt Alley: everything down in the streets that is not a house. Market, alley, taxi street, and the level above it.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as S from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { cab } from './alley_cab.ts';
import { arc, block, E, N, neon, node, P, S as SOUTH, W, wet } from './alley_city.ts';

const K = 0.4; // size of the street furniture

/** The painted lane: a ribbon a hair above the ground, with two glowing lines. Pink = the race, cyan = another way. */
export function lane(k: TrackKit, pts: { p: V3; w?: number }[], mat = 'lane'): void {
  const side = mat === 'laneSide'; // it lies on the main lane where it branches off; a main lane under 7.6 would lose its pink lines, 7.3 from the middle
  k.road(pts.map((q) => ({ p: [q.p[0], q.p[1] + (side ? 0.09 : 0.07), q.p[2]] as V3, w: side ? q.w : Math.max(q.w ?? 0, 7.6) })), { mat, thick: 0, solid: false });
}

// --------------------------------------------------------------------------------------------- taxi street

/** Slow taxis: run up the back, over the roof and on, or pass between them. They come out of one tunnel and vanish in the other. */
export const TAXIS = 5, TAXI_V = 10.5, TAXI_LANES = [-153.6, -146.6];
export function taxis(k: TrackKit, west = false): void {
  const L = 268;
  for (let i = 0; i < TAXIS; i++) k.mover(`taxi${i}`, {
    avoid: 2.6, motion: (t, p, q) => { const s = (((t * TAXI_V + (i * L) / TAXIS + (west ? 32 : 20)) % L) + L) % L; p.set(west ? s - 40 : 228 - s, 0, TAXI_LANES[i % 2]); q.setFromAxisAngle(UP, west ? Math.PI / 2 : -Math.PI / 2); },
    build: () => {
      k.group({ rot: -90 }, () => cab(k, i));
      k.deco(() => { k.box(2.4, 1.1, 1, { mat: 'taxiLamp', at: [0, 5.2, 1.6] }); for (const x of [-0.8, 0.8]) k.cone(0.45, 0.8, { mat: 'taxiLamp', at: [x, 6.2, 1.6], sides: 5 }); });
      k.sign({ at: [0, 5.75, 1.08], rot: SOUTH, size: [2.2, 0.8], text: 'TAXI', fg: '#3a1420' }); k.items([0, 5.2, -0.9], 0, { count: 1, lift: 1.3 }); if (i % 2) k.light([0, 3, 11], '#ffe2a8', { radius: 16, intensity: 0.9 });
    },
  });
  // the tunnels
  for (const [u, rot] of [[-211.9, 0], [19.9, 1]] as const) { const q = rot ? -1 : 1; k.box(0.2, 8.4, 22, { mat: 'dark', at: P(u, 0, -149), solid: false }); k.deco(() => neon(k, [P(u + q * 0.3, 0, -160), P(u + q * 0.3, 8.6, -160), P(u + q * 0.3, 8.6, -138), P(u + q * 0.3, 0, -138)], 'amber', 0.25)); k.sign({ at: P(u + q * 0.25, 10.2, -149), rot: rot ? W : E, size: [15, 2.4], text: rot ? 'DOGTOWN' : 'CATNIP HEIGHTS', fg: '#ffd27a', glow: 1.3 }); }
}
const UP = new Vector3(0, 1, 0);

/** Steam blows out of the gratings in turn; a cat that glides through it is carried up to the gallery. */
export const GALLERY = 11, VENTS = [-134, -104, -74], VENT_V = -140.3, GUST = 2.6;
/** Whoever runs past at full speed and finds one asleep will find the next one awake. */
const phase = (t: number, i: number): number => ((((t - i * (30 / 32 + GUST / 2)) / GUST) % 1) + 1) % 1, OPEN = [0.82, 0.62, 0.62];
export const blows = (t: number, i: number): boolean => phase(t, i) < OPEN[i];
export function steam(k: TrackKit): void {
  for (const [i, u] of VENTS.entries()) {
    const l = i ? 7.3 : 10.6, box: [number, number][] = [[-l, -2.8], [l, -2.8], [l, 2.8], [-l, 2.8], [-l, -2.8]]; // the first is the longest: the fast ones are over it in half a second
    k.box(l * 2, 0.12, 5.4, { mat: 'grate', at: P(u, 0, VENT_V), solid: false }); neon(k, box.map(([a, b]) => P(u + a, 0.15, VENT_V + b)), 'cyan', 0.14);
    k.zone('wind', P(u, i ? 6 : 5, i ? VENT_V - 0.9 : VENT_V), i ? [14, 12, 5.2] : [24, 10, 7], { dir: [0, 110, 0], power: i ? 14 : 11, when: (t) => blows(t, i) }); // no higher and no wider: one gust is enough, a second would carry the cat over the roofs
    const jets = i ? [-4.6, 0, 4.6] : [-8, -2.8, 2.6, 8];
    k.mover(`steam${i}`, { solid: false, motion: (t, p, q) => { const c = phase(t, i), on = Math.min(1, c / 0.06) * Math.min(1, Math.max(0, (OPEN[i] + 0.06 - c) / 0.06)); p.set(-u, -17 * (1 - on), VENT_V); q.identity(); }, build: () => { for (const [n, x] of jets.entries()) k.cyl(1.95 + (n % 2) * 0.2, 17, { r2: 3.9 + (n % 2) * 0.4, mat: 'steam', at: [x, 0, n % 2 ? 0.4 : -0.1], sides: 12, open: true }); } });
    k.sign({ at: P(u - (i ? 10.5 : 24), 0.16, VENT_V), rot: [-90, W, 0], size: [5, 4], icon: 'arrowU', fg: '#2fe6ee', glow: 1.2 });
  }
}

/** The gallery along the first floor, round the corner and down into the market. */
export const galleryNodes = (w: number) => [node(-116, GALLERY, -136, w), node(-96, GALLERY, -136, w), node(-72, GALLERY, -136, w), node(-60, 10, -136, w), ...arc(-42, -118, 18, 180, 90, 0, w, 4).map((n, i) => ({ ...n, p: [n.p[0], [7.4, 5.9, 4.4, 2.9, 1.5][i], n.p[2]] as V3 })), node(-21.5, 0.35, -110, w), node(-16, 0, -103.5, w)];
export function gallery(k: TrackKit): void {
  const path = galleryNodes(3.7).map((n) => ({ p: n.p, w: 3.7 })); path[0].p = P(-120, 10.2, -136.4); // a lip to catch whoever comes up a little short
  k.road(path.slice(0, -1), { mat: 'grate', side: 'iron', thick: 0.7 });
  const F = k.curve(path).frames, edge = (q: number, up: number, a: number, b: number): V3[] => F.filter((f, i) => i % 2 === 0 && f.s >= a && f.s <= b).map((f) => [f.pos.x + f.right.x * f.w * q, f.pos.y + up, f.pos.z + f.right.z * f.w * q]);
  neon(k, edge(1, 0.1, 68, 100), 'cyan', 0.14, false); /* no railing in the bend: that is where people come flying off the roofs */ for (const [a, b] of [[0, 9], [27, 38], [58, 69], [99, 170]]) { neon(k, edge(1, 1.35, a, b), 'cyan', 0.16, false); k.tube(edge(1, 0.7, a, b), 0.4, { mat: 'iron', sides: 6 }); } neon(k, edge(-1, 0.35, 90, 170), 'cyan', 0.14, false);
  for (const u of [-114, -94, -84, -60]) k.cyl(0.5, u < -70 ? GALLERY - 0.6 : 7, { mat: 'steel', at: P(u, 0, -138.4), sides: 8 });
  // lanterns under it, front doors and washing along it
  for (let u = -114; u < -70; u += 13) S.paperLantern(k, P(u, GALLERY - 0.7, -138.9), { scale: K * 0.8, kind: 'round', color: u % 2 ? '#ff5a4d' : '#ffb03a' });
}

/** KARAOKE (yowling only): a glass box on the roof next to the bar. */
export const DECK = 18, ROOM = { u0: -142, u1: -100, v0: -128, v1: -103, h: 12 };
export function karaoke(k: TrackKit): void {
  const { u0, u1, v0, v1, h } = ROOM, y = DECK;
  block(k, u0, u1, y, y + 0.12, v0, v1, { mat: 'disco', world: true });
  k.wall([-u0, v0], [-u0, v1], { mat: 'plum', h, t: 1, y, openings: [{ at: -115.5 - v0, w: 21, h: h - 0.6, frame: 'cyan', frameW: 0.4 }] /* wide: people arrive by air */ }); k.wall([-u1, v0], [-u1, v1], { mat: 'plum', h, t: 1, y, openings: [{ at: -115.5 - v0, w: 21, h: h - 0.6, frame: 'cyan', frameW: 0.4 }] /* so do they on the Backside, at this end. Doors up to the ceiling: a lintel is something to hang on */ });
  k.wall([-u0, v0], [-u1, v0], { mat: 'plum', h, t: 1, y, openings: [{ at: 21, w: 34, y: 2.5, h: 7, frame: 'pink', frameW: 0.3 }] }); k.wall([-u0, v1], [-u1, v1], { mat: 'plum', h, t: 1, y });
  block(k, u0 - 1, u1 + 1, y + h, y + h + 1, v0 - 1, v1 + 1, { mat: 'plain', top: 'tar' }); neon(k, [P(u0 - 1, y + h + 0.5, v0 - 1.1), P(u1 + 1, y + h + 0.5, v0 - 1.1)], 'pink', 0.25);
  k.sign({ at: P(-121, y + h + 5, v0 - 0.4), rot: SOUTH, size: [40, 7.4], text: 'KARAOKE', font: 'display', fg: '#ff4f9a', bg: '#2a1240', border: '#ff4f9a', glow: 2.2 }); k.sign({ at: P(-121, y + h - 1.4, v0 - 0.8), rot: SOUTH, size: [24, 2.6], text: '(YOWLING ONLY)', font: 'hand', fg: '#7be8ff', glow: 1.6 });
  k.sign({ at: P(u0 - 0.8, y + h + 1.5, -115.5), rot: E, size: [22, 6], text: 'KARAOKE\n(yowling only)', font: 'display', fg: '#ff4f9a', bg: '#2a1240', border: '#2fe6ee', glow: 2 });
  // stage, singer, words to yowl along with
  block(k, -130, -112, y, y + 1, v1 - 5.5, v1 - 0.5, { mat: 'lacquer' }); k.spectator(P(-121, y + 1, v1 - 3), SOUTH, { pose: 'wave', coat: 5 }); k.cyl(0.12, 2.6, { mat: 'iron', at: P(-121, y + 1, v1 - 4.6), solid: false }); k.ball(0.35, { mat: 'gold', at: P(-121, y + 3.7, v1 - 4.6), solid: false });
  k.sign({ at: P(-121, y + 7.6, v1 - 0.6), rot: SOUTH, size: [15, 5], text: 'MEOW MEOW\nMEEEOOOOOW', font: 'display', fg: '#ffe14d', bg: '#3a1f7a', border: '#2fe6ee', glow: 0.6 });
  for (const u of [-136, -128, -113, -106]) k.spectator(P(u, y + 0.1, v0 + 2.4), N, {});
  k.mover('discoBall', { solid: false, motion: (t, p, q) => { p.set(121, y + h - 2.6, -115); q.setFromAxisAngle(UP, t * 1.1); }, build: () => { k.ball(1.7, { mat: 'mirror', seg: 14 }); k.cyl(0.08, 1.4, { mat: 'iron', at: [0, 1.6, 0] }); } });
  k.light(P(-121, y + 8, -115), '#ff5fb0', { radius: 34, intensity: 1.8, flicker: 'disco' }); k.light(P(-121, y + 6, v0 - 5), '#ff5fb0', { radius: 26, intensity: 1 });
}

// -------------------------------------------------------------------------------------------- market, alley

export const LINE = -72; // the start line
export function market(k: TrackKit): void {
  k.box(17, 0.1, 3.2, { mat: 'finish', at: P(0, 0.02, LINE), solid: false });
  const goods = ['fish', 'noodles', 'yarn', 'fruit', 'fish', 'cheese'] as const; let n = 0;
  for (const q of [-1, 1]) { for (const v of [-60, -47, -34]) S.foodStall(k, P(q * 18.5, 0, v), { rot: q * 90, scale: K, goods: goods[n++ % 6], bouncy: true, light: n % 3 === 0 }); for (const v of [-54, -40.5]) S.marketUmbrella(k, P(q * 30, 0, v), { scale: K * 1.1, bouncy: true, seed: n++ }); for (const v of [-60, -47]) S.foodStall(k, P(q * 43, 0, v), { rot: q * 90, scale: K, goods: goods[n++ % 6], light: false }); }
  for (const v of [-124, -110]) S.foodStall(k, P(23.5, 0, v), { rot: 90, scale: K, goods: goods[n++ % 6], light: v === -110 });
  // lanterns lead the eye to the bridge
  for (const q of [-1, 1]) for (const [a, b] of [[-71, -56], [-56, -41.5], [-41.5, -27]]) { S.cable(k, P(q * 11.4, 13.5, a), P(q * 11.4, 13.5, b), { sag: 1 }); for (let i = 0; i < 4; i++) { const x = (i + 0.5) / 4; S.paperLantern(k, P(q * 11.4, 13.4 - 4 * x * (1 - x), a + (b - a) * x), { scale: K, kind: i % 2 ? 'cat' : 'round', color: q > 0 === (i % 2 > 0) ? '#ff5a4d' : '#ffb03a' }); } }
  for (const q of [-1, 1]) for (const v of [-56, -41.5, -27]) { k.cyl(0.28, 14, { mat: 'lacquer', at: P(q * 11.4, 0, v), sides: 8 }); }
  for (const [u, v] of [[-11, -72], [11, -52], [-11, -34]]) k.light(P(u, 11, v), '#ff9a4d', { radius: 30, intensity: 1.2, flicker: 'candle' });
  k.sign({ at: P(0, 29, -96.8), rot: SOUTH, size: [32, 7], text: 'NINE-VOLT ALLEY', font: 'display', fg: '#ff4f9a', bg: '#1a1038', border: '#2fe6ee', glow: 2 });
}

export function alley(k: TrackKit): void {
  // a puddle from wall to wall, and a scratching board to run past it on
  block(k, 48, 75, 0.02, 0.1, 80, 100.9, { mat: 'puddle', only: 'collision' }); k.quad(P(48, 0.11, 80), P(75, 0.11, 80), P(75, 0.11, 100.9), P(48, 0.11, 100.9), { mat: 'puddle', only: 'visual' }); block(k, 38, 79, 1.4, 11, 100, 100.95, { mat: 'sisal', uvRot: 90 });
  for (const y of [1.4, 11]) neon(k, [P(38, y, 99.9), P(79, y, 99.9)], 'cyan', 0.18); k.sign({ at: P(58, 6.4, 99.92), rot: SOUTH, size: [17, 4.4], text: 'SCRATCH HERE', font: 'brush', fg: '#7a2a2a' });
}

export function streetMats(k: TrackKit): void {
  k.mat('taxiLamp', { color: '#ffb84d', shade: 'glow', emissive: 0.75, ink: 0.6 }); k.mat('taxi', { color: '#ffb52e', spec: 0.7, emissive: 0.1 }); k.mat('taxiCheck', { tex: 'checker', color: '#fff1dc', color2: '#2a1a3c', color3: '#2a1a3c', scale: 4 }); k.mat('glassLit', { color: '#5a3f8c', spec: 1, emissive: 0.25 });
  k.mat('steam', { color: '#cfc6ff', shade: 'glow', emissive: 0.2, alpha: 0.55, ink: 0, scale: 1, glsl: 'vec3 to = cameraPosition - wpos; float rim = abs(dot(normalize(to), n)), f = fbm(vec2(uv.x*.34 + noise(vec2(uv.y*.3 - time*2., 4.))*.8, uv.y*.15 - time*1.9)); alpha *= smoothstep(.15, .85, rim)*smoothstep(.4, .68, f)*smoothstep(17., 8., uv.y)*smoothstep(0., 2., uv.y)*smoothstep(5., 26., length(to));' });
  k.mat('plum', { tex: 'panelling', color: '#6a2f7a', color2: '#3c1a52', scale: 9, emissive: 0.08 }); k.mat('mirror', { tex: 'tiles', color: '#f4e9ff', color2: '#8a6fd0', color3: '#ffffff', scale: 1.6, spec: 1, emissive: 0.5 });
  k.mat('disco', { color: '#8a5cff', scale: 1, emissive: 0.5, glsl: 'vec2 c = floor(uv/3.2), g = abs(fract(uv/3.2) - .5); vec3 col = hsv2rgb(vec3(hash21(c + floor(time*2.2)*.37)*.35 + .72, .75, 1.)); float in_ = step(max(g.x, g.y), .46); albedo = col*.5*in_ + .05; emissive = col*in_*(.35 + .5*hash21(c + 7. + floor(time*2.2)));' });
  k.mat('finish', { tex: 'checker', color: '#fff1dc', color2: '#2a1a3c', color3: '#fff1dc', scale: 4.3, emissive: 0.15 }); k.mat('puddle', { color: '#3b2f70', ink: 0, alpha: 0.72, surf: 'puddle', glsl: 'float in_ = min(min(-wpos.x - 48., 75. + wpos.x), min(wpos.z - 80., 100.9 - wpos.z) + 1.5) - 5.*noise(wpos.xz*.17) - 1.2*noise(wpos.xz*.7), shore = smoothstep(.3, .7, in_); vec2 pw = wpos.xz + vec2(noise(wpos.xz*.5), noise(wpos.zx*.5))*.7; float ring = 0.; for (int i = 0; i < 3; i++) { vec2 g = pw*.21 + float(i)*3.7, id = floor(g), c = fract(g) - .5 - (vec2(hash21(id + 1.), hash21(id + 9.)) - .5)*.5; float t = fract(time*.9 + hash21(id + 5.)); ring += smoothstep(.05, .0, abs(length(c) - t*.42))*(1. - t); } ' + wet(1.5) + ' albedo += ring*vec3(.3, .24, .5); emissive += ring*vec3(.16, .11, .27) + vec3(.3, .2, .5)*smoothstep(.75, 0., abs(in_ - .75)); alpha *= shore;' });
}
