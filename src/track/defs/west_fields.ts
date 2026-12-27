// ONCE UPON A TAIL, part 12: chapter five. Corn, as far as one is allowed to look. Every board in it says OGRE until the cat has been there, and CARABAS from then on.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { leaf, LAP, TALE } from './west_book.ts';
import { CREAM, DARK, GOLD, INK, PURPLE, RED, RUST, WOOD } from './west_look.ts';
import { CORN, fence, FIELDS, flat, page, RANCH_ROAD, U, W } from './west_plan.ts';
import { ground } from './west_land.ts';
import { cactus, poles, post, stone, tuft } from './west_props.ts';

const near = (P: V3[], x: number, z: number): number => { let d = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t)); } return d; };

function corn(k: TrackKit): void {
  k.prop('corn', () => k.deco(() => {
    for (let i = 0; i < 5; i++) { const a = i * 2.5, x = Math.sin(a) * 1.1, z = Math.cos(a) * 1.1, h = 6.2 + (i % 3) * 0.7, lean = (i - 2) * 1.6; k.cyl(0.16, h, { mat: 'leaf', tint: '#8fae3e', at: [x, 0, z], sides: 4, rot: [lean, 0, lean] });
      for (let j = 0; j < 4; j++) { const b = a + j * 2.1, y = 1.3 + j * 1.25, sx = Math.sin(b), cx = Math.cos(b); const g = { mat: 'leaf', tint: j % 2 ? '#a8c24a' : '#7fa03a', at: [0, 0, 0] as V3 }, m: V3 = [x + sx * 1.1, y + 1.7, z + cx * 1.1], v = 0.26; k.quad([x - cx * 0.1, y + 0.1, z + sx * 0.1], [x + cx * 0.1, y + 0.1, z - sx * 0.1], [m[0] + cx * v, m[1], m[2] - sx * v], [m[0] - cx * v, m[1], m[2] + sx * v], g); k.quad([m[0] - cx * v, m[1], m[2] + sx * v], [m[0] + cx * v, m[1], m[2] - sx * v], [x + sx * 2.7 + cx * 0.04, y + 0.9, z + cx * 2.7 - sx * 0.04], [x + sx * 2.7 - cx * 0.04, y + 0.9, z + cx * 2.7 + sx * 0.04], g); }
      k.tube([[x + 0.3, h * 0.5, z + 0.2], [x + 0.55, h * 0.5 + 1.3, z + 0.35]], (t) => 0.36 - 0.2 * t, { mat: 'leaf', tint: '#ffcf3a', at: [0, 0, 0], sides: 5 }); k.cone(0.22, 1.3, { mat: 'leaf', tint: '#e8c078', at: [x, h - 0.1, z], sides: 4 }); }
  }));
  const r = k.rng;
  for (let x = 90; x <= 145; x += 4.6) for (let z = 6; z <= 79; z += 4.6) {
    const px = x + r.range(-0.8, 0.8), pz = z + r.range(-0.8, 0.8); if (near(FIELDS, px, pz) < W + 2.2 || near(CORN, px, pz) < 5.4 || (px < 92 && pz < 30) || px > 146) continue;
    k.place('corn', { at: [px, ground(px, pz) - 0.1, pz], rot: r.range(0, 360), scale: r.range(0.85, 1.12), solid: false });
  }
  // and a strip of it on the far side of the bend
  for (let a = 262; a < 452; a += 6.4) for (const R of [48.5, 53]) { const t = (a * Math.PI) / 180, x = 117 + R * Math.sin(t), z = 44 + R * Math.cos(t); if (z > 92 || (x > 150 && z < 60) || (x < 74 && z < 44)) continue; k.place('corn', { at: [x, ground(x, z) - 0.1, z], rot: r.range(0, 360), scale: r.range(0.9, 1.1), solid: false }); }
}

/** Whose it is: his until the tale has been past. */
function claims(k: TrackKit, back: boolean): void {
  const C: { at: V3; rot: number; s: number; before: string; after: [string, string, string]; w?: number; legs?: number }[] = [
    { at: [102, 4, 21], rot: -150, s: 722, before: 'OGRE’S CORN', after: ['CARABAS’ CORN', 'CARABAS COUNTY', 'CARABAS (all of it)'] },
    { at: [74, 4.2, 72], rot: -132, s: 772, before: 'OGRE’S BEND', after: ['CARABAS’ BEND', 'CARABAS CITY', 'STATE OF CARABAS'] },
    { at: [116, 7, 90.6], rot: -74, legs: 2.8 /* the road is close */, s: 818, before: 'OGRE’S VIEW', after: ['CARABAS’ VIEW', 'CARABAS PARK', 'MOUNT CARABAS'] },
    { at: [158.8, 9.4, 72], rot: -20, s: 862, before: 'OGRE’S STONES', after: ['CARABAS’ STONES', 'CARABAS HILLS', 'PLANET CARABAS'] },
  ];
  for (const [i, c] of C.entries()) { const w = c.w ?? 13, own = { big: c.before }, say = c.after.map((big) => ({ big })), y = ground(c.at[0], c.at[2]), words = (_t: number, x: MotionContext): { big: string } => { for (let l = 3; l >= 1; l--) if (page(x, LAP, c.s - 24, l, 2) > 0.5) return say[l - 1]; return own; };
    k.group({ at: [c.at[0], y, c.at[2]], rot: c.rot + (back ? 180 : 0) }, () => {
      for (const q of [-1, 1]) k.cyl(0.42, 10.4, flat(DARK, [q * (c.legs ?? w / 2 - 1), -0.5, -0.4], { sides: 7 })); k.deco(() => { k.box(w, 4, 0.4, flat(CREAM, [0, 5.6, 0])); k.box(w + 0.6, 0.35, 0.7, flat(DARK, [0, 9.5, 0])); k.box(w * 0.5, 0.26, 0.4, { ...flat(PURPLE, [i % 2 ? -1 : 1, 5.2, 0.1]), rot: [0, 0, 3] }); });
      k.board({ at: [0, 7.6, 0.24], size: [w - 0.8, 3.2], words, fg: i % 2 ? RUST : INK, bg: CREAM, glow: 0.05 });
    }); }
  leaf(k, TALE.fields, { at: [81, 4.6 + U, 47], rot: 0, s: 747, w: 23, clear: 9.4, h: 6.4 });
  // the cat has been here with a brush
  k.star('cat5', 'noname', { at: [101, ground(101, 87.6), 87.6], rot: 200, scale: 2.4, act: 'whip' }); k.group({ at: [104.4, ground(104.4, 87.4), 87.4], rot: 20 }, () => k.deco(() => { k.cyl(1.1, 1.9, flat('#cfd6e0', [0, 0, 0], { sides: 10, r2: 1.25 })); k.cyl(1.1, 0.16, flat(RUST, [0, 1.8, 0], { sides: 10 })); k.tube([[0.3, 1.8, 0], [1.4, 4.4, 0.6]], 0.16, { ...flat(WOOD, [0, 0, 0]), sides: 4 }); }));
  // those who work here say what they were told to say
  for (const [x, z, q, hatC] of [[95, 82, 205, 3], [89.6, 76.8, 225, 8], [129, 85.6, 170, 1], [136.4, 81.8, 160, 10]] as const) { const y = ground(x, z); k.spectator([x, y + 0.05, z], q, { coat: hatC, pose: 'wave' }); }
  // a scare-dog
  k.group({ at: [104, ground(104, 58), 58], rot: 200 }, () => k.deco(() => { k.cyl(0.35, 10, flat(DARK, [0, 0, 0], { sides: 6 })); k.box(8, 0.45, 0.45, flat(DARK, [0, 7.6, 0])); k.cyl(1.5, 3.6, flat(RED, [0, 4.4, 0], { sides: 9, r2: 1.1 })); k.ball(1.6, flat('#d8a868', [0, 10, 0.2], { seg: 10 })); k.ball(0.8, { ...flat('#f0d0a0', [0, 9.6, 1.6], { seg: 8 }), scale: [1, 0.8, 1.2] }); k.ball(0.34, flat(INK, [0, 9.9, 2.5], { seg: 6 })); for (const q of [-1, 1]) { k.ball(0.26, flat(INK, [q * 0.6, 10.5, 1.5], { seg: 6 })); k.box(0.8, 2.6, 0.35, { ...flat('#8a5a3a', [q * 1.75, 8.6, 0.2]), rot: [0, 0, q * 14] }); k.cyl(0.6, 2.6, { ...flat(GOLD, [q * 3.9, 7.8, 0], { sides: 7, r2: 0.35 }), rot: [0, 0, -q * 90] }); } k.tube([[0, 9.1, 2], [0.2, 8.3, 2.3]], 0.28, { ...flat('#ff7f9a', [0, 0, 0]), sides: 5 }); }));
}

/** The road up along the ogre's rock stands on a bank of earth, with posts on its open side. */
function bank(k: TrackKit): void {
  const P = RANCH_ROAD, side = (i: number, d: number): V3 => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); return [P[i][0] + (dz / l) * d, P[i][1], P[i][2] - (dx / l) * d]; };
  k.sweep(P.map((p) => ({ p })), (f) => { const h = f.pos.y - ground(f.pos.x, f.pos.z) + 1; return [[-W - 2.4 - h * 0.62, -h], [-W - 1.2 - h * 0.3, -h * 0.45], [-W - 1.6, -0.5], [-W + 0.4, -0.35], [W - 0.4, -0.35], [W + 1.6, -0.5], [W + 1.2 + h * 0.3, -h * 0.45], [W + 2.4 + h * 0.62, -h]]; }, { mat: 'rock', smooth: false, surf: 'slick' });
  for (let i = 2; i < P.length; i++) poles(k, side(i - 1, W + 0.7), side(i, W + 0.7), { h: 2.6, bay: 7 }); fence(k, [[153 - W - 1, 11.8, 24.2], ...P.slice(1).map((_, i) => side(i + 1, W + 1))], 4, 0.6); // begins right behind the way out of the corn
  k.road([[44, 9.55], [40, 9.85], [36, 10.2], [32, 10.65], [28, 11.1], [24, 11.65], [20, 12.15]].map(([z, y]) => ({ p: [162.2, y - 0.12, z] as V3, w: 1.6 })), { mat: 'road', side: 'earth', thick: 1.6 }); // a verge up to the rock, where whoever comes out of the corn too fast would fall into a ditch
  k.road([[86.6, 2.95, 26.6], [90.6, 4.8, 31.2], [96, 5.35, 34]].map((p) => ({ p: p as V3, w: 4.6 })), { mat: 'road', side: 'earth', thick: 1.6, surf: 'soft' }); // where it goes in
  k.road([[124.6, 7.4, 29.2], [128.6, 7.95, 31.8], [134, 8.7, 36], [141, 9.7, 36.5], [145.6, 10.2, 33.8], [147.6, 10.3, 31.8]].map((p) => ({ p: p as V3, w: 4.4 })), { mat: 'road', side: 'earth', thick: 1.6, surf: 'soft' }); // where the way through the corn comes out
}

/** A rhyme on boards, one line at a time, for the long way up: whoever reads it knows whose house that is. */
function rhyme(k: TrackKit): void {
  for (const [i, text] of ['HE IS NOT MEAN', 'HE IS NOT CRUEL', 'HIS FLOOR IS CLEAN', 'THAT IS THE RULE'].entries()) { const z = 6 - i * 15; post(k, [153 - W - 1.9, 14.6 + ((4 - z) * 3.4) / 24 - 1, z], 24, text, { w: 7.6, h: 2, up: 4.4, bg: i === 3 ? PURPLE : CREAM, fg: i === 3 ? CREAM : INK }); }
}

/** The field is three fields: whoever goes in where the board is comes out where the straw does, and nobody cuts the bend, strays into the corner between the fences or comes out below the ledge road. */
function hedge(k: TrackKit): void {
  for (const line of [[[92.4, 42.4], [104, 42.4], [118, 42.4], [132, 42.4], [144.6, 42.4]], [[103, 27.3], [108.2, 24.6], [115.1, 21.6], [123.9, 23], [129.7, 26.4], [134.5, 30.4], [137.6, 31.8], [140.5, 31.4], [143.6, 29], [144, 24]], [[92.4, 42.4], [92.9, 52.4], [98.7, 62.3], [107.3, 67.9], [117, 69.4], [117, 57], [117, 42.4]]]) { const P = line.map(([x, z]): V3 => [x, ground(x, z), z]); for (let i = 1; i < P.length; i++) poles(k, P[i - 1], P[i], { h: 3 }); fence(k, P, 7, 0.5); }
}

/** `back`: without the rhyme, which only makes sense uphill, and with the boards turned round. */
export function fields(k: TrackKit, back = false): void {
  hedge(k);
  if (!back) rhyme(k); k.road(CORN.slice(2, 6).map((p) => ({ p: [p[0], p[1] + 0.12, p[2]] as V3, w: 4.4 })), { mat: 'hay', side: 'earth', thick: 0.5, surf: 'rough' }); // straw, trodden flat by whoever thought the board was joking, and slow to run on: it saves 75 units of road
  corn(k); claims(k, back); bank(k);
  for (const [x, z, kind, scale] of [[62, 108, 2, 1.1], [142, 100, 0, 1.2]] as const) cactus(k, [x, ground(x, z), z], { kind, scale });
  for (const [x, z] of [[64, 47], [140, 12], [128, 2], [104, -4], [120, -30], [138, -50], [160, 80]] as const) { stone(k, [x, ground(x, z), z], { scale: k.rng.range(0.8, 1.5) }); tuft(k, [x + 4, ground(x + 4, z + 2), z + 2]); }
  post(k, [141, ground(141, 46.5), 46.5], -60, 'KEEP OUT\nOF THE CORN', { w: 7.6, h: 3 }); post(k, [92.6, 4.8, 43.6], -164, 'NOT A\nSHORT CUT', { w: 6.4, h: 3, bg: GOLD, up: 4.4 }); // behind the fence: in front of it, it made a pocket that held cats
}
