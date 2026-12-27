// Fifty-Foot Kittens, small things: whatever may be run over, what the town has to say about it, who sits and watches, and what one hears.
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import { paint, tank } from './kaiju_beasts.ts';
import { building, clod, slices } from './kaiju_city.ts';
import { hoarding } from './kaiju_sets.ts';
import { BRIDGE, DOCK, HOUSE, STADIUM } from './kaiju_plan.ts';

/** Toys: they weigh nothing if one is fifty feet tall. The blocks of flats count as mugs, that is only fair. */
export function toys(k: TrackKit, R: { boulevard: Road; downtown: Road; bridge: Road }): void {
  const plate = (w: number, d: number): void => { k.box(w, 0.05, d, paint('#6f6488', [0, 0, 0])); clod(k, w, d); };
  k.knockKind('mug block of flats', { build: () => { plate(1.7, 1.6); building(k, [0, 0.04, -0.1], 1.4, 2.7, 0.7, 3, { hue: '#ffc2a4' }); building(k, [0.38, 0.04, 0.5], 0.62, 1.35, 0.5, 6, { hue: '#a9d3e2' }); building(k, [-0.4, 0.04, 0.5], 0.6, 0.8, 0.5, 9, { hue: '#ffe0a0' }); }, radius: 0.85, height: 2.9, sound: 'wood' }).knockKind('mug office', { build: () => { plate(1.8, 1.6); building(k, [0, 0.04, 0], 1.3, 3.5, 1.1, 6, { hue: '#a6dcc4' }); slices(k, [0, 0.04, 0.55], 0, 1.25, 2.4, 3, { wide: 0.6, low: 0.4, out: 0.16 }); }, radius: 0.9, height: 3.6, sound: 'wood' });
  // trams, buses and lorries: as long as a paw is wide
  const wagon = (x: number, z: number, L: number, w: number, h: number, body: Hex, roof: Hex): void => { k.box(w, h, L, paint(body, [x, 0.07, z])); k.box(w + 0.012, h * 0.34, L * 0.94, paint('#ffe9b0', [x, 0.07 + h * 0.46, z])); k.box(w * 0.7, 0.025, L * 0.6, paint(roof, [x, 0.07 + h, z])); for (const s of [-1, 1]) k.box(w * 0.9, 0.07, L * 0.14, paint('#33284a', [x, 0.03, z + s * L * 0.32])); };
  k.knockKind('tram', { build: () => { plate(1.5, 3.4); for (const x of [-0.42, 0.42]) for (const [n, z] of [[0, -0.86], [1, 0.02], [2, 0.9]]) wagon(x, z, 0.84, 0.25, 0.3, x < 0 ? '#ffc24d' : '#5f8fd0', '#b8aecb'); for (let i = 0; i < 6; i++) k.box(0.02, 0.42, 0.02, paint('#5a4a6a', [0, 0.05, -1.25 + i * 0.5])); k.box(0.46, 0.03, 2.8, paint('#fff4e8', [0, 0.46, 0])); }, radius: 0.9, height: 1.3, sound: 'metal' });
  k.knockKind('car', { build: () => { k.box(0.24, 0.3, 0.98, { mat: 'paint', at: [0, 0.09, -0.22], solid: false }); for (let i = 0; i < 6; i++) k.box(0.25, 0.28, 0.02, { mat: 'paint', tint: '#efe6f4', at: [0, 0.1, -0.62 + i * 0.16], solid: false }); k.box(0.23, 0.27, 0.26, paint('#fff4e8', [0, 0.07, 0.48])); k.box(0.235, 0.1, 0.1, paint('#4d3a6a', [0, 0.2, 0.58])); for (const z of [-0.55, -0.35, 0.2, 0.52]) k.box(0.26, 0.08, 0.1, paint('#33284a', [0, 0.02, z])); }, radius: 0.55, height: 0.7, sound: 'plastic' });
  k.knockKind('bus', { build: () => { plate(1.3, 1.5); for (const [x, c] of [[-0.42, '#e2503f'], [0, '#ffc24d'], [0.42, '#e2503f']] as const) { wagon(x, 0, 1.1, 0.22, 0.36, c, c); k.box(0.225, 0.07, 1.02, paint('#4d3a6a', [x, 0.16, 0])); } }, radius: 0.7, height: 1.3, sound: 'metal' });
  k.knockKind('water tower', { build: () => { for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(0.1, 1.2, 0.1, paint('#8a6a5a', [x * 0.36, 0, z * 0.36])); k.cyl(0.62, 1, { ...paint('#c98a5a', [0, 1.1, 0]), sides: 9 }); k.cone(0.74, 0.6, { ...paint('#8c4a4a', [0, 2.1, 0]), sides: 9 }); }, radius: 0.65, height: 2.6, sound: 'wood' }).knockKind('tank', { build: () => { for (const [x, z] of [[-0.42, 0.3], [0.42, 0.36], [0, -0.42]]) k.group({ at: [x, 0, z], scale: 0.36 }, () => tank(k)); }, radius: 0.95, height: 1.1, sound: 'metal' });
  const put = (r: Road, s: number, side: number, kind: string, o: { turn?: number; color?: Hex } = {}): void => { const f = r.at(s); k.knock(kind, [f.pos.x + f.right.x * side, f.pos.y + 0.03, f.pos.z + f.right.z * side], { rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI + (o.turn ?? 0), color: o.color }); }, C: Hex[] = ['#ff7a5a', '#5ab0c8', '#ffd46a', '#fff3e0', '#8a5ab0', '#6fbf8a'];
  const B = R.boulevard, D = R.downtown, G = R.bridge, end = B.length;
  put(B, 92, -6.6, 'tram'); put(B, 97, 6.4, 'mug block of flats', { turn: 90 }); put(B, 100.5, 6.8, 'mug office', { turn: 90 }); put(B, 108, -5.4, 'tank', { turn: 180 }); put(B, 111, -2.4, 'tank', { turn: 180 }); put(B, 108.6, 5.8, 'tank', { turn: 180 });
  for (let i = 0; i < 6; i++) put(B, 140 + i * 5.2, i % 2 ? 5.6 : -6.2, i % 3 === 2 ? 'bus' : 'car', { color: i % 3 === 2 ? undefined : C[i] }); put(B, end - 22, 6.4, 'mug block of flats', { turn: -90 }); put(B, end - 18, 6.6, 'mug office', { turn: -90 }); put(B, end - 26, -6.6, 'water tower');
  for (const [s, u, kind] of [[26, 6.2, 'mug office'], [31, 6.4, 'mug block of flats'], [36, -6.4, 'bus'], [52, -6.2, 'car'], [57, -6, 'car'], [64, 6.6, 'water tower'], [84, 6.4, 'tram'], [96, 6.2, 'mug block of flats'], [101, 6.5, 'mug block of flats'], [112, -6.3, 'car'], [118, -5.7, 'bus'], [134, 6.2, 'mug office'], [150, -6, 'tram'], [165, 6.2, 'car'], [170, 5.4, 'car']] as const) if (s < D.length - 4) put(D, s, u, kind, { turn: kind.startsWith('mug') ? (u > 0 ? -90 : 90) : 0, color: kind === 'car' ? C[s % 6] : undefined });
  for (const [s, u, kind] of [[58, -5.4, 'car'], [66, 5.8, 'car'], [74, -6.2, 'bus'], [84, 5, 'car'], [104, -5.8, 'car']] as const) if (s < G.length - 4) put(G, s, u, kind, { turn: 180, color: kind === 'car' ? C[s % 6] : undefined });
  for (const [x, z, y] of [[-116, -62, 34], [-116, -56, 34], [-172, -112, 34], [-124, -118, 34]]) k.knock('water tower', [x, y, z]);
}

/** Paper, paint and good advice. `half` = where the kerb is. */
export function notices(k: TrackKit): void {
  const say = (x: number, z: number, rot: number, text: string, o: Parameters<typeof hoarding>[4] = {}): void => hoarding(k, [x, -0.1, z], rot, text, o);
  say(-30, 193, -112, 'NOBODY CALLS THEM\nTINY NOW', { w: 11, h: 4.6, up: 3.4, bg: '#ffd23f', fg: '#3a2342' }); say(-34, 167.6, -66, 'CARDBOARD INSURANCE\nwe fold, so you need not', { w: 11, h: 3.8, up: 3.4, font: 'hand', bg: '#fff4dc' });
  say(-2, 191.8, -112, 'EVACUATION ROUTE:\nUP', { w: 7, h: 3.4, up: 3.2, bg: '#2f9e6f', fg: '#ffffff' }); say(-6, 168.8, -68, 'HONK IF SAT ON', { w: 7, h: 2.2, up: 3.2, font: 'hand', bg: '#ffe0ea' });
  say(87.2, 139, -34, 'BIG STEP', { w: 7, h: 3, up: 3, bg: '#ffd23f' }); say(65.2, 88, 28, 'DAYS WITHOUT\nA PAW: 0', { w: 6.4, h: 3.2, up: 3, bg: '#2c5d9e', fg: '#ffffff' }); k.sign({ at: [76, -2.1, DOCK.to + 0.52], rot: 0, size: [15, 2.3], text: 'MIND THE DOCK', font: 'display', fg: '#ffffff', bg: '#c8432e' });
  k.sign({ at: [76.9, 8, 44.5], rot: 0, size: [5.6, 2.9], text: 'SHORT CUT\n(was a house)', font: 'hand', fg: '#3a2342', bg: '#ffd23f' }); k.sign({ at: [76.9, 4.7, 44.5], rot: 0, size: [5.6, 3], icon: 'arrowL', fg: '#ffffff', bg: '#2f9e6f', glow: 0.7 });
  say(85.5, 33.5, -9, 'PLEASE DO NOT FEED\nTHE KITTENS (again)', { w: 9, h: 3.4, up: 3, font: 'hand', bg: '#fff4dc' }); say(118, -43, -40, 'MY CAR IS\nUNDER HER', { w: 8, h: 4, up: 3.4, font: 'hand', bg: '#fff4dc' });
  say(90, -92, 26, 'TODAY: KING ADORAH\n(she was not asked)', { w: 10, h: 3.8, up: 4, bg: '#4a2f6a', fg: '#ffd23f', glow: 0.5 });
  k.sign({ at: [BRIDGE.x, 57.2, 78.9], rot: 180, size: [17, 3.2], text: 'BAY BRIDGE  (some of it)', font: 'serif', fg: '#fff4dc', bg: '#8c2f38' }); k.sign({ at: [BRIDGE.x, 37.1, 120.9], rot: 180, size: [16, 2.6], text: 'MIND THE CARS. THEY MIND YOU', font: 'hand', fg: '#3a2342', bg: '#fff4dc' });
  say(-96, 192.4, -120, 'MY SISTER SAID\nTHEY WERE TINY', { w: 11, h: 4.6, up: 5.2, font: 'hand', bg: '#ffe0ea' }); say(-82, 168, -62, 'she has said sorry', { w: 7, h: 1.9, up: 3.4, font: 'hand', bg: '#fff4dc' });
}
/** Cats who came for the view. They are as large as we are, so the town had to move over. */
export function audience(k: TrackKit): void {
  const S: [number, number, number, number, number, 'sit' | 'loaf' | 'sleep' | 'wave'][] = [[22, 5.3, 149, 90, 2, 'loaf'], [86.2, 0, 82, -120, 4, 'sleep'], [130.1, 0, 29.9, -122, 7, 'sit'], [134.5, 0, 20.9, -110, 1, 'wave'], [116, 0, -34, -60, 9, 'loaf'], [62, 0, -64, 90, 3, 'sit'], [60, 0, -73, 90, 6, 'wave'], [-113, 34, -46, 180, 5, 'sit'], [-119, 34, -44, 200, 10, 'wave'], [-174, 34, -98, 70, 8, 'sleep'], [-170, 34, -118, 40, 0, 'loaf']];
  for (const [x, y, z, r, c, pose] of S) k.spectator([x, y, z], r, { coat: c, pose }); for (const a of [-150, -182, -214, -246, -290, -322]) { const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180); k.spectator([STADIUM.x + 58.5 * s, 22, STADIUM.z + 58.5 * c], a + 180, { pose: a % 4 ? 'sit' : 'wave' }); }
}
export function noises(k: TrackKit): void {
  const at = (name: string, x: V3, size: V3, when: (t: number, c: Parameters<typeof F.since>[1]) => boolean = () => true): void => { k.zone('trigger', x, size, { name: `sfx:${name}`, when }); };
  at('siren', [-20, 4, 180], [16, 12, 24], (_t, c) => c.leaderLap === 1); at('dinosaur', [76, 6, -92], [22, 14, 10], (_t, c) => c.finalT < 0); at('dogBark', [-24, 18, -76], [12, 12, 20], (_t, c) => c.finalT < 0); at('crossingBell', [70, 18, -92], [8, 12, 18]); at('flyby', [BRIDGE.x, 56, 6], [60, 60, 14], (_t, c) => c.finalT < 0); at('giantStep', [HOUSE.x0 - 14, 38, -92], [10, 12, 24]);
}
