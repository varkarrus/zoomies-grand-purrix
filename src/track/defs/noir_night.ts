// Raining Cats, part 12: what goes on in this town at night. Signs, spouts, steam, trains, a rowing boat, fish that are out for a walk, and every noise that somebody makes when nobody is looking.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { ASH, COAL, gloss, INK, lamp, matte, PALE, SILVER, SLATE, SOOT, STEEL, thin, WHITE, wood } from './noir_look.ts';
import { ALLEY, basin, beside, CLUB, FLIGHT, IN, LANE, LEAP, NEXT, rain, RAD, ROPE, SLOT, STREET } from './noir_plan.ts';
import { CROSS, type Reel } from './noir_street.ts';

const UP = new Vector3(0, 1, 0), tilt = new Quaternion(), X = new Vector3(1, 0, 0);

/** A sign that hangs across the pavement, letter below letter, `h` high; read from both ends of the street. `yaw` = the way the street runs. */
export function blade(k: TrackKit, at: V3, yaw: number, text: string, h = 14): void {
  const n = text.length, s = h / n; k.group({ at, rot: yaw }, () => { k.deco(() => { k.box(s * 1.05, h + 0.8, 0.7, matte(INK, [0, -0.4, 0])); for (const y of [0.2, h - 0.6]) k.box(3, 0.3, 0.3, gloss(STEEL, [0, y, 0])); for (const q of [-1, 1]) k.box(0.14, h + 0.6, 0.9, gloss(PALE, [q * s * 0.56, -0.3, 0])); }); [...text].forEach((c, i) => { for (const q of [0, 180]) k.sign({ at: [0, h - s * (i + 0.5), q ? -0.42 : 0.42], rot: q, size: [s * 0.95, s * 0.95], text: c, font: 'display', fg: WHITE, glow: 1.1 }); }); });
}
/** Water that shoots over an edge, from `a` along to `b`, down by `drop`. It is only seen when it rains hard. `out` = how far it jumps. */
export function spout(k: TrackKit, a: V3, b: V3, drop: number, out: [number, number]): void {
  const mid: V3 = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], w = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2, l = Math.hypot(...out) || 1, up: V3 = [out[0] / l, 0.4, out[1] / l]; k.deco(() => k.road([0, 0.25, 0.55, 1].map((t) => ({ p: [mid[0] + out[0] * Math.sqrt(t), mid[1] - drop * t, mid[2] + out[1] * Math.sqrt(t)], w, up })), { mat: 'stream', thick: 0, step: 1.5 }));
}
/** A lid in the road with the breath of the underworld over it. */
export function steam(k: TrackKit, at: V3, i: number, big = 0): void {
  if (!big) S.manhole(k, at, { scale: 0.42, color: STEEL }); const s = 1 + big; for (let j = 0; j < 3; j++) k.mover(`steam${i}-${j}`, { solid: false, castShadow: false, motion: (t, p, q) => { const x = (t * 0.45 + j / 3 + i * 0.21) % 1; p.set(at[0] + Math.sin(x * 5 + i) * 0.7 * s, at[1] - 1 + x * 6.5 * s, at[2] + x * 1.6 * s); q.setFromAxisAngle(UP, x * 2 + j); if (x > 0.96) p.y = -9000; }, build: () => { k.ball(1.3 * s, { mat: 'steam', at: [0, 0, 0], seg: 14 }); k.ball(0.95 * s, { mat: 'steam', at: [0.8 * s, 0.9 * s, 0.3], seg: 12 }); } });
}

/** The best known advertisement in town hangs where the fire escape turns: a mug two floors high, and it really steams. */
function hotMilk(k: TrackKit): void {
  const at: V3 = [-120, 42, -142.3]; k.group({ at }, () => {
    k.deco(() => { k.box(23, 11, 0.7, matte(INK, [0, 0, -0.2])); for (const y of [-0.3, 11]) k.box(24, 0.5, 1.2, gloss(STEEL, [0, y, 0])); for (const x of [-11.6, 11.6]) k.box(0.5, 11.6, 1.2, gloss(STEEL, [x, -0.2, 0])); k.lathe([[2.5, 0], [2.9, 0.5], [3.1, 5.8], [3.3, 6.2], [2.8, 6.2], [2.7, 5.4]], gloss(SILVER, [-7.6, 1.6, 0.4], { sides: 22 })); k.cyl(2.75, 0.1, lamp(WHITE, [-7.6, 7.1, 0.4], { sides: 22 })); k.torus(1.6, 0.4, gloss(SILVER, [-10.6, 4.7, 0.8], { rot: [90, 0, 0], seg: 16, sides: 7 })); });
    k.sign({ at: [4.7, 7.6, 0.25], size: [12.4, 4.2], text: 'HOT MILK', font: 'display', fg: WHITE, glow: 1.4 }); k.sign({ at: [4.7, 3, 0.25], size: [12.2, 2], text: 'good to the last lap', font: 'hand', fg: PALE });
  }); steam(k, [at[0] - 7.6, at[1] + 8.4, at[2] + 1.6], 5, 0.7);
}

export function night(k: TrackKit): void {
  const south = STREET.part('south', 'gate'), first = STREET.part('line', 'corner'), put = (P: typeof south, d: number, i: number, y: number, text: string, h?: number): void => { const q = beside(P, d)[Math.min(i, P.length - 1)]; blade(k, [q.at[0], q.at[1] + y, q.at[2]], q.yaw, text, h); };
  put(first, 12.2, 8, 11, 'HOTEL', 15); put(first, -12.4, 4, 11, 'BAR', 9); put(south, 12.2, 6, 11, 'LIVER', 13); put(south, 12.2, 26, 11, 'COFFEE', 14); put(south, -12.2, 21, 11, 'BILLIARDS', 19); put(LANE.part('arch', 'rise'), -12.3, 4, 10.5, 'JAZZ', 12); put(LANE.part('low', 'fish'), -12.3, 8, 11, 'ROOMS', 14); put(ALLEY.pts, 9.6, 5, 12, 'NOODLES', 15);
  // three signs on the way up, each prouder than the last
  blade(k, [ROPE.x - 9.4, ROPE.top + 6, -33], 180, 'HIGH', 9); put(FLIGHT.part('bell', 'landing'), 9.3, 9, 7, 'HIGHER', 13); put(FLIGHT.part('landing', 'roofs'), 9.3, 8, 7, 'HIGHEST', 14); hotMilk(k);
  // spouts: over the edge of the railway, off the viaduct, down the corners of the alley
  for (const x of [199, 206, 231]) spout(k, [x - 1.8, 16.4, -17.8], [x + 1.8, 16.4, -17.8], 14, [0, -3.4]); const [ax, ay] = LANE.at('arch'); for (const z of [47.6, 70.4]) spout(k, [ax - 1.4, ay + 12.6, z - 1.6], [ax - 1.4, ay + 12.6, z + 1.6], 12.4, [3.6, 0]); spout(k, [ROPE.x - 10.4, 19, 9], [ROPE.x - 10.4, 19, 12], 16.4, [3.2, 0]); spout(k, [LEAP[0] - 1, LEAP[1] - 1, LEAP[2] + 6], [LEAP[0] - 1, LEAP[1] - 1, LEAP[2] + 8.4], 37, [7, 0]); spout(k, [NEXT.x0, NEXT.y - 1, NEXT.z + 5], [NEXT.x0, NEXT.y - 1, NEXT.z + 8.6], 28, [-5, 0]);
  [[205.4, 3.9, -72], [218.2, 2.2, 2], [196, 4, -115]].forEach((p, i) => steam(k, p as V3, i)); steam(k, [LANE.at('fish')[0] + 6, LANE.at('fish')[1], 54.6], 3); steam(k, [ALLEY.at('alley')[0] + 5.6, 2.4, 18], 4);
  papers(k); harbourLife(k); searchlight(k); goods(k);
  // up on the roofs, where the pigeons hold their meetings
  for (const [x, z, y] of [[NEXT.x0 + 2, NEXT.z + 8.8, NEXT.y + 1], [NEXT.x0 + 4.4, NEXT.z + 8.8, NEXT.y + 1], [ROPE.x + 6.4, ROPE.z - 0.6, ROPE.top], [ROPE.x + 7.6, ROPE.z - 1.4, ROPE.top], [SLOT.x1 + 20, SLOT.z - 12, SLOT.top]] as const) S.bird(k, [x, y, z], { kind: 'pigeon', scale: 0.55, rot: k.rng.range(0, 360) }); S.skylight(k, [SLOT.x1 + 22, SLOT.top, SLOT.z + 2], { scale: 0.5, lit: true, color: SLATE }); S.ventPipe(k, [SLOT.x1 + 14, SLOT.top, SLOT.z + 5], { scale: 0.5, kind: 'mushroom', color: SLATE });
  S.phoneBooth(k, [beside(south, 11.8)[17].at[0], beside(south, 11.8)[17].at[1], beside(south, 11.8)[17].at[2]], { scale: 0.42, rot: -90, color: SLATE, text: 'WRONG No.' }); S.fireHydrant(k, [beside(south, 9.6)[5].at[0], 4, beside(south, 9.6)[5].at[2]], { scale: 0.42, color: SILVER }); S.litterBin(k, [first[14].p[0], 4, -112.6], { scale: 0.42, color: SLATE }); S.binBags(k, [LANE.at('market')[0] + 4, LANE.at('market')[1], 70], { scale: 0.42 }); S.crate(k, [LANE.at('fish')[0] - 2, LANE.at('fish')[1], 70.6], { scale: 0.42, color: SILVER, icon: 'fish' }); S.barrel(k, [LANE.at('fish')[0] - 6, LANE.at('fish')[1], 70.8], { scale: 0.42, color: SLATE, color2: STEEL });
  noises(k);
}

/** The paper boy. The headlines are always right, because they are always about the weather. */
export function papers(k: TrackKit, o: { head?: Reel; back?: boolean } = {}): void {
  const q = beside(STREET.part('south', 'gate'), 11.2)[13], head = o.head ?? [{ big: 'RAIN', small: 'the daily mews' }, { big: 'MORE RAIN', small: 'the daily mews, late edition' }, { big: 'SEE YESTERDAY', small: 'the daily mews, floating edition' }]; k.group({ at: q.at, rot: q.yaw + (o.back ? 0 : 180) }, () => {
    k.deco(() => { k.box(5.6, 3, 2.6, wood(ASH, [0, 0, 0])); for (let i = 0; i < 4; i++) k.box(1.1, 0.5, 1.6, matte(PALE, [-2 + i * 1.35, 3, 0.2])); k.box(6.2, 0.3, 3.6, matte(SOOT, [0, 7.6, 0.2])); for (const x of [-2.7, 2.7]) k.box(0.25, 4.8, 0.25, matte(INK, [x, 3, -0.9])); k.box(6, 2.6, 0.2, matte(INK, [0, 5, -0.9])); });
    k.board({ at: [0, 6.3, -0.76], size: [5.6, 2.2], words: (_t: number, c: MotionContext) => head[c.finalT >= 0 ? 2 : Math.max(0, Math.min(1, c.leaderLap - 1))], fg: INK, bg: '#f6f2e4', small: SOOT, glow: 0.45 });
  }); const s = beside(STREET.part('south', 'gate'), 10.4)[11]; k.star('paperboy', { size: 0.8, chonk: 1, legs: 1, head: 1.3, ears: 1.1, earFold: 0, snout: 0.9, tail: 0.9, tailFluff: 0.9, fluff: 0.3, coat: { pattern: 'bicolor', base: '#8d919c', second: '#f2f2f4', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#d8d4c0' }, nose: '#5a5058', quirks: ['upright', 'cowlick'], accessory: 'scarf', accessoryColor: '#2c2f38', accessoryColor2: '#c3c7d0' }, { at: o.back ? beside(STREET.part('south', 'gate'), 10.4)[15].at : s.at, rot: s.yaw + (o.back ? -20 : 160), scale: 1.5, act: 'shout' });
}

/** On the water: two who have the harbour to themselves, a tug, and flying fish on their way home from work. */
function harbourLife(k: TrackKit): void {
  F.float(k, 'lovers', { at: [150, -7.6, 152], level: basin, draft: 0.1, bob: 0.3, path: [[153, -7.6, 151.2], [144, -7.6, 150.4], [137, -7.6, 150.8], [134, -7.6, 153.6], [137, -7.6, 156.4], [144, -7.6, 156.8], [153, -7.6, 156.6], [156, -7.6, 154]], speed: 1.6, build: () => { S.rowBoat(k, [0, -0.5, 0], { scale: 0.42, color: PALE, color2: SLATE, text: 'US' }); k.deco(() => { k.cyl(0.06, 3.4, gloss(STEEL, [0, 0.6, 0], { sides: 5 })); k.cone(2.4, 1, thin(SILVER, [0, 3.8, 0], { sides: 10 })); for (const [z, c, r] of [[-0.8, INK, 0], [0.8, PALE, 180]] as const) k.group({ at: [0, 0.4, z], rot: r }, () => { k.ball(0.62, gloss(c, [0, 0.5, 0], { seg: 9, scale: [0.9, 1.1, 0.9] })); k.ball(0.5, gloss(c, [0, 1.42, 0.1], { seg: 9 })); for (const q of [-1, 1]) k.cone(0.2, 0.36, gloss(c, [q * 0.27, 1.76, 0.1], { sides: 5 })); }); }); } });
  F.float(k, 'tug', { at: [40, -7, 150], level: basin, draft: 0.2, bob: 0.25, path: [[-57, -7, 152.6], [0, -7, 151.8], [60, -7, 151.2], [110, -7, 151.4], [120, -7, 152.8], [123.6, -7, 156.2], [120, -7, 159.2], [115, -7, 157], [107, -7, 152.4], [98, -7, 151.8], [40, -7, 151.8], [30, -7, 152.6], [16, -7, 157], [-10, -7, 159.4], [-57, -7, 159.4], [-60.4, -7, 156]], speed: 5, build: () => { k.box(5.4, 2.4, 12, gloss(INK, [0, -0.8, 0], { round: 1 })); k.box(4, 3, 5, gloss(PALE, [0, 1.6, 1], { round: 0.3 })); k.cyl(0.9, 4, gloss(SOOT, [0, 1.6, -3], { sides: 10 })); k.cyl(0.95, 0.8, gloss(PALE, [0, 4.4, -3], { sides: 10 })); k.box(3, 1, 0.2, lamp('#fff1cf', [0, 3.2, 3.5])); for (const z of [-4, 0, 4]) for (const q of [-1, 1]) k.torus(0.7, 0.28, matte(COAL, [q * 2.8, 0.6, z], { rot: [0, 0, 90], seg: 10, sides: 5 })); } });
  for (let i = 0; i < 5; i++) { const x = [140, 62, 20, -26, -70][i], every = 4.4 + i * 0.7; k.mover(`fish${i}`, { solid: false, motion: (t, p, q, c) => { const u = ((t + i * 1.7) % every) / 1.5, y = basin(t, c); if (u > 1) { p.set(0, -9000, 0); return; } p.set(x + (i % 2 ? 9 : -9) * (u - 0.5), y - 1 + 26 * u * (1 - u), 119 + i * 0.7); q.setFromAxisAngle(UP, (i % 2 ? 90 : -90) * RAD).multiply(tilt.setFromAxisAngle(X, (u - 0.5) * 2.3)); }, build: () => { k.ball(0.8, gloss(SILVER, [0, 0, 0], { seg: 9, scale: [0.42, 0.75, 1.6] })); k.cone(0.7, 1.1, gloss(STEEL, [0, 0, -1.9], { sides: 4, rot: [90, 0, 0], scale: [0.25, 1, 1] })); k.box(1.1, 0.12, 1.1, matte(INK, [0, 0.6, 0.5])); k.cyl(0.42, 0.6, matte(INK, [0, 0.66, 0.5], { sides: 10 })); } }); }
  for (const [x, z] of [[176, 150], [6, 165], [-40, 108]] as const) F.float(k, `buoy${x}`, { at: [x, -7, z], level: basin, draft: 0, bob: 0.35, build: () => { k.cyl(1.5, 1.6, gloss(SLATE, [0, -0.7, 0], { sides: 10 })); k.cone(1, 3.4, gloss(STEEL, [0, 0.9, 0], { sides: 8 })); k.ball(0.4, lamp(WHITE, [0, 4.5, 0], { seg: 7 })); } });
}

/** One of the lights that look for the canary. It stands on a roof beside the leap; it has not found anything yet, although it has been close. */
export function searchlight(k: TrackKit): void {
  const at: V3 = [LEAP[0] - 17.4, LEAP[1] - 0.7, LEAP[2] + 7]; k.deco(() => { k.cyl(1.5, 1, gloss(SOOT, at, { sides: 12 })); k.box(0.4, 2.4, 0.4, gloss(SOOT, [at[0] - 1.5, at[1] + 1, at[2]])); k.box(0.4, 2.4, 0.4, gloss(SOOT, [at[0] + 1.5, at[1] + 1, at[2]])); });
  k.mover('searchlight', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(at[0], at[1] + 3, at[2]); q.setFromAxisAngle(UP, 1.9 + Math.sin(t * 0.37) * 0.9).multiply(tilt.setFromAxisAngle(X, -0.62 + Math.sin(t * 0.53) * 0.16)); }, build: () => { k.cyl(1.35, 2.2, gloss(COAL, [0, 0, -1.2], { sides: 14, rot: [90, 0, 0] })); k.cyl(1.2, 0.2, lamp(WHITE, [0, 0, 1.05], { sides: 14, rot: [90, 0, 0] })); k.cyl(1.2, 95, { mat: 'beam', at: [0, 0, 1.2], rot: [90, 0, 0], r2: 8, sides: 16, open: true }); } });
}

/** The goods train on the viaduct: coal, crates, and one car that is only for umbrellas. */
export function goods(k: TrackKit, lift = 0): void {
  const [ax, ay] = LANE.at('arch'), x = ax - 8, y = ay + 13 + lift; k.deco(() => { for (const q of [-1.7, 1.7]) k.box(0.3, 0.3, 48, gloss(PALE, [x + q, y, 64])); }); for (let i = 0; i < 5; i++) k.mover(`goods${i}`, { solid: false, motion: (t, p, q) => { const u = ((t + 7) * 15) % 260 - i * 11.4; p.set(x, u > 4 && u < 92 ? y + 0.4 : -9000, 26 + u * 0.8); q.identity(); }, build: () => { k.box(4.6, 1, 10.4, matte(INK, [0, 0.4, 0])); if (!i) { k.box(4.2, 4, 9.6, gloss(SOOT, [0, 1.2, 0], { round: 0.6 })); k.ball(0.55, lamp(WHITE, [0, 3, 4.9], { seg: 8 })); } else if (i % 2) { k.box(4.4, 2, 10, matte(SLATE, [0, 1.2, 0])); for (let j = 0; j < 4; j++) k.ball(1.6, matte(INK, [0, 3, -3.6 + j * 2.4], { seg: 6, squash: 0.6 })); } else { k.box(4.4, 4.2, 10, wood(ASH, [0, 1.2, 0])); } } });
if (lift) return; const w = beside(LANE.part('arch', 'rise'), 13.8)[19]; k.sign({ at: [w.at[0], w.at[1] + 6, w.at[2]], rot: w.yaw - 90, size: [22, 2], text: 'IF YOU CAN READ THIS IT IS NOT LAP THREE', font: 'serif', fg: PALE, bg: INK, border: STEEL });
}

function noises(k: TrackKit): void {
  const last = (_t: number, c: MotionContext): boolean => c.finalT >= 0, dry = (_t: number, c: MotionContext): boolean => c.finalT < 0, wet = (t: number, c: MotionContext): boolean => rain(t, c) > 0.4, on = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', at, size, { name: `sfx:${name}`, when }); }, [ax, ay] = LANE.at('arch');
  on('carHorn', [212, 7, CROSS - 26], [24, 12, 5], dry); on('train', [214, 7, -30], [28, 12, 5]); on('creak', [220, 6, 12], [28, 14, 5], dry); on('flood', [220, 6, 10], [28, 14, 5], last); on('siren', [150, 8, -122], [6, 14, 28], (t) => t > 20); on('train', [ax + 22, ay + 4, 59], [5, 14, 28]); on('goose', [150, 4, 128], [6, 14, 50], last); on('trainWhistle', [40, 4, 128], [6, 14, 50], last);
  on('thunder', [FLIGHT.at('landing')[0], 38, -132], [12, 16, 24], wet); on('songbird', [ALLEY.at('alley')[0], 6, 22], [22, 12, 5]); on('steam', [LANE.at('rise')[0], -4, 64], [5, 14, 28]); on('crowd', [IN[0] + 6, 12, IN[2]], [5, 12, 30]); on('lastNote', [CLUB.at('band')[0] - 8, 10, IN[2]], [5, 10, 16]); on('whoosh', [ROPE.x, ROPE.top + 3, ROPE.back + 4], [22, 10, 5], wet);
}
