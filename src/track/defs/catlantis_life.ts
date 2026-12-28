// CATLANTIS, who and what lives there: swimmers, singers, sleepers and onlookers, boxes and kibble, things to knock over, currents, sounds, and what the last lap brings.
import type { CatLook, Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { crab, fish, jellyfish, roam, seagull, starfish, treasureChest } from '../props/nature.ts';
import { crate } from '../props/street.ts';
import { BACK, fishPads } from './catlantis_city.ts';
import { C, flat, shine } from './catlantis_look.ts';
import * as B from './catlantis_parts.ts';
import * as P from './catlantis_plan.ts';
import { inFrame, rays } from './catlantis_sea.ts';
const { E, EDGE, BOW, GEYSER, KELP, SPLASH, STREET, Y } = P, W = P.WALL, deck = P.WRECK.gap;

const LOOK: CatLook = { size: 1, chonk: 1, legs: 1, head: 1, ears: 1, earFold: 0, snout: 1, tail: 1, tailFluff: 1, fluff: 0.3, coat: { pattern: 'tabby', base: '#e8a45c', second: '#b86f34', belly: '#fff3da' }, eyes: { left: '#7fd06a' }, nose: '#ff8f9c' };
/** The band on the promenade: a samba needs a drum, a bigger drum, and somebody who dances. */
const BAND: CatLook[] = [{ ...LOOK, chonk: 1.3, size: 1.1, coat: { pattern: 'tuxedo', base: '#33343f', second: '#ffffff', belly: '#ffffff', socks: '#ffffff' }, accessory: 'bowtie', accessoryColor: '#ffd23f' }, { ...LOOK, size: 0.92, coat: { pattern: 'calico', base: '#fff6ea', second: '#f29a4a', third: '#4a4040', belly: '#ffffff' }, accessory: 'scarf', accessoryColor: '#3fb56a' }, { ...LOOK, legs: 1.15, coat: { pattern: 'rosettes', base: '#f4c56a', second: '#9a5f2a', belly: '#fff3da' }, accessory: 'pearls', accessoryColor: '#ff5f9a' }];
const LIFEGUARD: CatLook = { ...LOOK, size: 1.05, legs: 1.1, coat: { pattern: 'solid', base: '#f0b46a', second: '#d08a3c', belly: '#ffe9c4' }, accessory: 'goggles', accessoryColor: '#ee4b4b', eyes: { left: '#4fa8d8' } };

// ------------------------------------------------------------------------------------------------------ on land

/** `signs: false` = without the two boards that only help whoever comes from the start. */
export function beachLife(k: TrackKit, o: { signs?: boolean } = {}): void {
  const x0 = SPLASH.x + P.START; k.group({ at: [x0 + 26, Y.prom, -14.5], rot: 0 }, () => {
    k.box(13, 0.7, 6, flat('#d98a4a', [0, 0, 0], { round: 0.2 })); for (const [i, r, h, c] of [[0, 1.5, 2.1, '#ee4b4b'], [1, 1, 1.5, '#2f8f5a']] as [number, number, number, Hex][]) { k.cyl(r, h, shine(c, [-3.4 + i * 3.3, 0.7, 1.7], { sides: 16, solid: false })); k.cyl(r * 1.05, 0.2, flat('#fff8ea', [-3.4 + i * 3.3, 0.7 + h, 1.7], { sides: 16, solid: false })); }
    BAND.forEach((who, i) => k.star(`band${i}`, who, { at: [-3.4 + i * 3.4, 0.7, i === 2 ? 0.6 : 0], act: 'dance', mood: 'happy', watch: i === 2 }));
  });
  // the lifeguard: asleep until the last lap makes a wave
  k.group({ at: [44, P.ground(44, 24) - 0.3, 24], rot: 30 }, () => { for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) k.tube([[x * 1.5, 0, z * 1.5], [x, 9, z]], 0.3, flat('#fff8ea', [0, 0, 0], { sides: 6, solid: false })); k.box(5.6, 0.5, 5.6, flat(C.red, [0, 9, 0])); k.box(5.6, 3, 0.4, flat('#fff8ea', [0, 9.5, -2.6], { solid: false })); k.prism(7, 2, 7, flat(C.red, [0, 14.6, 0], { solid: false })); for (const x of [-2.6, 2.6]) k.box(0.3, 5.4, 0.3, flat('#fff8ea', [x, 9.4, -2.4], { solid: false })); k.sign({ at: [0, 11, -2.36], size: [4.4, 1.6], text: 'LIFE x9', font: 'display', fg: C.red }); k.star('lifeguard', LIFEGUARD, { at: [0, 9.5, 0], act: (_t, c) => (c.finalT < 0 ? 'sleep' : c.finalT < 12 ? 'shout' : 'lose') }); });
  for (const [x, z, yaw, pose] of [[-88, 26, 200, 'loaf'], [-62, 25, 170, 'sleep'], [-12, 28, 190, 'loaf'], [30, 27, 200, 'sleep'], [-160, -13, 20, 'wave'], [-122, -13, 0, 'sit'], [-46, -13, 10, 'sit'], [6, -13, -10, 'wave'], [40, -13, 0, 'loaf']] as const) k.spectator([x, z > 0 ? P.ground(x, z) + 0.1 : Y.prom, z], yaw, { pose, coat: [0, 5, 4, 9, 3, 11, 2][Math.abs(x) % 7] });
  const s = P.CASTLES[12], q = P.from(s, 0, 27); for (const [x, z] of [[-9, 6], [0, 9], [9, 6]]) k.spectator([q.x + x, q.y + 8.2, q.z + z], s.yaw - 90, {});
  crab(k, [70, P.ground(70, 24) + 0.05, 24], { scale: 0.5, rot: 40 }); crab(k, [112, P.ground(112, 44) + 0.05, 44], { scale: 0.42, rot: -60, seed: 2 }); for (const [i, p] of ([[-52, 9.2, 13.2], [22, 9.2, 13.2], [-112, 9.2, 13.2]] as V3[]).entries()) seagull(k, [p[0], Y.prom + 0.2, p[2]], { scale: 0.42, rot: 160 + i * 40, seed: i, loot: i === 1 ? 'cone' : 'fish' }); roam(k, [40, 34, 60], { r: 60, d: 34, h: 5, time: 22, seed: 3 }, () => { for (const [i, p] of ([[0, 0, 0], [5, 1, -6], [-6, 0.5, -7]] as V3[]).entries()) seagull(k, p, { scale: 0.5, fly: true, seed: i, loot: 'none' }); });
  // things on the low wall and at the feet of the huts that would look better on the ground
  for (const x of [-140, -58, -34, 12, 48]) knockRow(k, ['glass', 'bottle', 'fruit', 'can'], [x - 4, Y.prom + 0.2, 14.2], [x + 4, Y.prom + 0.2, 14.2], 4, { scale: 1.5, seed: Math.abs(x) }); for (const i of [4, 9, 13]) { const e = P.CASTLES[i]; for (const side of [-1, 1]) { const w = P.from(e, 2, side * (e.w - 0.6)); knock(k, i === 9 ? 'jar' : 'pot', [w.x, e.y + 0.05, w.z], { scale: 1.7, seed: i + side }); } }
  if (o.signs === false) return;
  k.sign({ at: [70, Y.prom + 5, -13.6], rot: -24, size: [7.6, 2.2], text: 'TO THE SEA', font: 'display', fg: C.navy, bg: C.sun, shape: 'arrow', double: true }); k.box(0.4, 5, 0.4, flat('#fff8ea', [70, Y.prom, -13.8], { solid: false })); k.sign({ at: [58, Y.prom + 4.4, 15.4], rot: 180, size: [6.6, 2.4], text: 'PARASOLS:\nPLEASE BOUNCE', font: 'hand', fg: '#ffffff', bg: C.coral, shape: 'round', double: true }); k.box(0.3, 4, 0.3, flat('#fff8ea', [58, Y.prom - 2, 15.5], { solid: false }));
}

/** A row of hotels a long way behind the huts, so that the coast goes on. */
export function skyline(k: TrackKit): void {
  const cols: Hex[] = ['#ffd6c2', '#fff0c4', '#cfeee0', '#d3e4ff', '#f6d2e6', '#fff8ea']; k.deco(() => { for (let i = 0; i < 17; i++) { const x = -300 + i * 33 + ((i * 37) % 11), h = 20 + ((i * 53) % 34), w = 18 + ((i * 29) % 9), z = -84 - ((i * 41) % 30); k.box(w, h, 15, { mat: 'hotel', tint: cols[i % 6], at: [x, 0, z], top: 'flat' }); k.box(w + 1.4, 1.2, 16.4, flat('#ffffff', [x, h, z])); if (i % 3 === 0) k.box(w * 0.3, 4, 4, flat(cols[(i + 2) % 6], [x + 3, h + 1, z])); if (i % 4 === 1) for (const q of [-1, 1]) k.cone(2, 5, flat(cols[(i + 3) % 6], [x + q * (w * 0.32), h + 1, z], { sides: 4 })); } });
}

// ----------------------------------------------------------------------------------------------------- under water

export function seaLife(k: TrackKit): void {
  const loop = (s: P.Spot, f: number, side: number, r: number, y: number, n = 8): V3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return P.at(s, f + Math.cos(a) * r, side + Math.sin(a) * r, y + Math.sin(a * 2) * 1.6); });
  // the mercats: larger than any cat, as people who never have to walk are
  k.star('coralie', 'mercat1', { path: loop(E, P.PLAZA.z, 0, 21, Y.bed + 9), closed: true, speed: 10, scale: 2.4 }); k.star('finn', 'mercat3', { path: loop(E, P.PLAZA.z, 0, 27, Y.bed + 17).reverse(), closed: true, speed: 11, scale: 2.6 });
  k.star('marina', 'mercat2', { path: [P.at(EDGE, 34, 15, -35), P.at(EDGE, 60, 14, -34), P.at(EDGE, 88, 13, -35), P.at(EDGE, 120, 12, -37), P.at(EDGE, 134, -2, -34), P.at(EDGE, 112, -14, -34), P.at(EDGE, 60, -15, -33), P.at(EDGE, 24, -8, -22), P.at(EDGE, 18, 8, -24)], closed: true, speed: 15, scale: 2.2 });
  // two of the guard at the foot of the temple. They were given forks
  for (const [i, who] of (['mercat3', 'mercat2'] as const).entries()) k.group({ at: P.at(E, W - 9, (i ? -1 : 1) * 12.5, Y.bed), rot: E.yaw + 180 }, () => { const q = i ? -1 : 1; k.cyl(3.1, 1.6, { mat: 'marble', at: [0, 0, 0], sides: 14, r2: 2.8 }); k.star(`guard${i}`, who, { at: [0, 1.6, 0], rot: q * 52, scale: 2.8, watch: true, act: (_t, c) => (c.leaderLap < 2 ? 'sit' : c.finalT < 0 ? 'win' : 'dance') }); k.group({ at: [-q * 3, 0.6, 1], rot: [0, 0, 0] }, () => { k.cyl(0.18, 6.6, shine(C.gold, [0, 0, 0], { sides: 6, solid: false })); k.box(1.5, 0.3, 0.3, shine(C.gold, [0, 6.6, 0], { solid: false })); for (const x of [-0.6, 0, 0.6]) k.cone(0.16, 1.8, shine(C.gold, [x, 6.8, 0], { sides: 5, solid: false })); }); });
  // shopkeepers of the lower town, before the only two shops there are
  for (const [i, side, who] of [[5, 1, 'mercat2'], [11, -1, 'mercat1']] as const) { const q = STREET[i]; k.star(`shop${i}`, who, { at: P.at(q, 9, side * (q.w + 1.8), Y.bed + 1), rot: q.yaw + 180 + side * 40, scale: 2, watch: true, act: (_t, c) => (c.finalT < 0 ? (side > 0 ? 'shout' : 'sit') : 'wave') }); k.ball(2, { mat: 'reef', at: P.at(q, 9, side * (q.w + 1.8), Y.bed), scale: [1, 0.55, 1], seg: 10, solid: false }); }
  // from the second lap on somebody has understood that these are visitors
  k.mover('welcome', { solid: false, castShadow: false, build: () => { k.box(25, 3.4, 0.3, { mat: 'flat', tint: C.pink, solid: false }); k.sign({ at: [0, 1.7, -0.2], rot: 180, size: [22, 2.6], text: 'DRY CATS WELCOME', font: 'display', fg: '#ffffff' }); for (const q of [-1, 1]) k.sign({ at: [q * 11.5, 1.7, -0.21], rot: 180, size: [1.6, 1.6], icon: 'fish', fg: C.sun }); }, motion: (t, pos, quat, c) => { const a = P.from(EDGE, 15, 0); pos.set(a.x, c.leaderLap < 2 ? -400 : Y.hall + 15 + Math.sin(t * 0.9) * 0.4, a.z); const h = (EDGE.yaw * Math.PI) / 360; quat.set(0, Math.sin(h), 0, Math.cos(h)); } });
  for (const q of [-1, 1]) k.star(`usher${q}`, q < 0 ? 'mercat1' : 'mercat3', { at: P.at(EDGE, 15, q * 14.4, Y.hall + 14.6), rot: EDGE.yaw + 180, act: 'wave', mood: 'happy', scale: 2.2, when: (_t, c) => c.leaderLap >= 2 });
  // two sirens on a rock at the edge, who try it on everybody and get it wrong
  for (const [i, who] of (['mercat2', 'mercat1'] as const).entries()) k.star(`siren${i}`, who, { at: P.at(EDGE, -6, 16 + i * 5, Y.hall + 2.3), rot: EDGE.yaw - 90, act: (_t, c) => (c.finalT < 0 ? 'sing' : 'wave'), mood: 'happy', scale: 1.8 }); const r = P.at(EDGE, -6, 19, Y.hall); k.ball(6, { mat: 'reef', at: r, scale: [1, 0.42, 0.8], seg: 12, solid: false });
  // guests in bells: at the plaza, over the wall, on the court, in the town
  for (const [s, f, side, y, turn, n] of [[E, 112, 34, Y.bed, 90, 4], [E, 160, -33, Y.bed, -90, 3], [E, W + 5.5, 21.2, Y.hall, 180, 3], [E, W + 5.5, -21.2, Y.hall, 180, 3], [E, 262, 34, Y.hall, 90, 4], [STREET[9], 0, -9.4, Y.bed, -90, 2]] as [P.Spot, number, number, number, number, number][]) B.bell(k, { at: P.at(s, f, side, y), rot: s.yaw - turn, n });
  // traffic
  k.mover('catfish', { solid: false, castShadow: false, build: () => B.catfish(k), motion: (t, pos, quat) => { const u = (t / 34) * Math.PI * 2, c = P.from(EDGE, 118 + Math.cos(u) * 34, Math.sin(u) * 92), d = P.from(EDGE, 118 + Math.cos(u + 0.02) * 34, Math.sin(u + 0.02) * 92); pos.set(c.x, -14.5 + Math.sin(t * 0.4) * 1.6, c.z); const a = Math.atan2(d.x - c.x, d.z - c.z) / 2; quat.set(0, Math.sin(a), 0, Math.cos(a)); } });
  const school = (at: V3, o: { r: number; time: number; seed: number }, n: number): void => roam(k, at, { ...o, d: o.r * 0.7, h: 2 }, () => { for (let i = 0; i < n; i++) fish(k, [((i * 37) % 9) - 4, ((i * 23) % 5) - 2, -((i * 17) % 13)], { kind: 'reef', scale: 0.34, seed: (o.seed + i) % 3 }); });
  school(P.at(E, 96, 22, -40), { r: 16, time: 15, seed: 1 }, 9); school(P.at(E, 178, -24, -38), { r: 14, time: 13, seed: 2 }, 8); school(P.at(BOW, 70, -30, -36), { r: 20, time: 17, seed: 3 }, 10); school(P.at(GEYSER, -60, 8, -34), { r: 15, time: 14, seed: 4 }, 8);
  for (const [i, p] of [P.at(E, 74, 28, -30), P.at(E, 116, -36, -26), P.at(E, 172, 32, -27), P.at(E, 286, -40, -14), P.at(E, 292, 44, -12), P.at(EDGE, 66, 24, -28), P.at(EDGE, 60, -58, -30), P.at(BOW, 90, 4, -24), P.at(EDGE, 150, -10, -23)].entries()) roam(k, p, { r: 5, d: 4, h: 3.4, time: 19 + i, seed: i + 20 }, () => jellyfish(k, [0, 0, 0], { scale: 0.62 + (i % 3) * 0.16, seed: i }));
  // cargo, treasure, and what the wreck was really carrying
  inFrame(k, EDGE, () => { treasureChest(k, [6.6, Y.deck, deck + 26], { scale: 0.42, rot: -70, open: true }); crate(k, [6.7, Y.deck, deck + 17], { scale: 0.42, rot: 12, icon: 'fish' }); crate(k, [6.4, Y.deck, deck + 21], { scale: 0.36, rot: -20 }); crate(k, [-6.2, Y.deck - 9.4, deck + 16], { scale: 0.42, rot: 8, icon: 'fish' }); crate(k, [6.1, Y.deck - 9.4, deck + 30], { scale: 0.42, rot: -9 }); treasureChest(k, [-6, Y.deck - 9.4, deck + 36], { scale: 0.42, rot: 80, open: true, seed: 1 });
    k.sign({ at: [0, Y.deck - 1.9, deck + 5], rot: 180, size: [9, 1.9], text: "DAVY JONES' LITTER", font: 'hand', fg: '#fff3da', bg: '#7a4f36', shape: 'rect', double: true }); k.group({ at: [4.3, Y.deck - 9.4, deck + 11], rot: 30 }, () => { k.tube([[0, 0.8, 0], [0, 4, -2]], 0.22, shine('#7fd0ff', [0, 0, 0], { sides: 7, solid: false })); k.box(2, 0.3, 2.2, shine('#7fd0ff', [0, 0.5, 0.8], { solid: false })); }); });
  for (const [i, p] of [P.at(EDGE, 27 + 24, 8.2, Y.deck + 0.1), P.at(E, 126, 24, Y.bed + 0.1), P.at(E, 170, -19, Y.bed + 0.1)].entries()) starfish(k, p, { scale: 0.6, rot: i * 70, seed: i });
  inFrame(k, E, () => { for (const [x, z] of [[9.4, W + 10], [-9.4, W + 22], [9.4, W + 34], [-9.4, W + 34]]) { knock(k, 'vase', [x, Y.hall, z], { scale: 2.1, seed: Math.abs(Math.round(x * 3 + z)) }); knock(k, 'goblet', [x * 0.94, Y.hall, z + 2.4], { scale: 1.8, seed: z }); } for (const [x, z] of [[-7, P.NAVE + 16], [2, P.NAVE + 31], [-20, P.NAVE + 36], [-32, P.NAVE + 36]]) knock(k, 'figurine', [x, Y.hall, z], { scale: 2, seed: Math.abs(z + x) }); });
  for (let i = 4; i < STREET.length - 7; i += 3) { const q = P.from(STREET[i], 3, (i % 2 ? 1 : -1) * 5.6); knock(k, i % 4 ? 'pot' : 'vase', [q.x, Y.bed + 0.05, q.z], { scale: 2, seed: i }); }
  k.sign({ at: P.at(EDGE, -26, -19.4, Y.hall + 5.2), rot: EDGE.yaw + 180, size: [7.4, 2.8], text: 'FORK IN THE ROAD', font: 'hand', fg: C.navy, bg: C.sun, shape: 'arrow', double: true }); k.box(0.4, 5, 0.4, flat('#fff8ea', P.at(EDGE, -26.2, -19.4, Y.hall), { solid: false })); k.sign({ at: P.at(EDGE, -4, -27, Y.hall + 3.8), rot: EDGE.yaw + 180, size: [6, 2], text: 'LOWER TOWN', font: 'hand', fg: '#ffffff', bg: '#2f7f9c', shape: 'arrow', double: true }); k.box(0.3, 3.4, 0.3, flat('#fff8ea', P.at(EDGE, -4, -27, Y.hall), { solid: false }));
  const s = (o: P.Spot, f: number, side: number): [number, number] => { const q = P.from(o, f, side); return [q.x, q.z]; };
  rays(k, [{ at: s(E, 88, 14), yaw: E.yaw + 20, w: 16, h: 50 }, { at: s(E, 104, -24), yaw: E.yaw - 30, w: 22, h: 50 }, { at: s(E, 146, 22), yaw: E.yaw + 10, w: 20, h: 50 }, { at: s(E, 176, -20), yaw: E.yaw - 12, w: 18, h: 50 }, { at: s(E, 256, 20), yaw: E.yaw + 24, w: 22, h: 35 }, { at: s(E, 284, -10), yaw: E.yaw, w: 34, h: 34 }, { at: s(EDGE, 24, 8), yaw: EDGE.yaw + 14, w: 16, h: 48 }, { at: s(EDGE, 74, -8), yaw: EDGE.yaw - 20, w: 22, h: 44 }, { at: s(BOW, 44, 10), yaw: EDGE.yaw + 10, w: 18, h: 50 }, { at: s(KELP[9], 0, 8), yaw: KELP[9].yaw + 20, w: 20, h: 50 }, { at: s(KELP[13], 0, -6), yaw: KELP[13].yaw - 20, w: 22, h: 50 }, { at: s(KELP[17], 0, 10), yaw: KELP[17].yaw + 12, w: 18, h: 48 }, { at: s(STREET[6], 0, 4), yaw: STREET[6].yaw, w: 18, h: 50 }, { at: s(STREET[13], 0, -6), yaw: STREET[13].yaw + 24, w: 20, h: 50 }]);
}

// -------------------------------------------------------------------------------------------------- the last lap

/** Seconds into the last lap at which the wave stands over the road between the two sand gates. */
const SURGE = 4;
/** The wave: it rises out of the bay while the leader is still on the promenade, bends over the road and stays. One runs through its barrel, and it pushes. */
export function wave(k: TrackKit): void {
  const S = P.CASTLES.slice(7, P.CASTLES.length - 6), up = (c: { finalT: number }): number => (c.finalT < 0 ? 0 : F.ease(0.4, SURGE, c.finalT)); k.mover('wave', { castShadow: false, build: () => {
    const R = 15, arc = (u: number): [number, number] => { const a = (-18 + u * 196) * (Math.PI / 180), r = R * (1 - 0.12 * u); return [Math.cos(a) * r * 0.92, 5 + Math.sin(a) * r * 0.86]; }; k.sweep(S.map((q) => ({ p: P.p3(q) })), Array.from({ length: 15 }, (_, i) => arc(i / 14)), { mat: 'barrel', solid: false, step: 4 });
    for (const [i, q] of S.entries()) { const [x, y] = arc(0.98), a = P.from(q, 0, -x); for (let j = 0; j < 3; j++) k.ball(0.8 + ((i + j) % 3) * 0.35, { mat: 'foam', at: P.at(a, j * 3 - 3, ((i * 7 + j * 5) % 5) * 0.4 - 1, q.y + y + ((j * 3) % 4) * 0.3), seg: 12, solid: false }); }
    const t = P.from(S[3], 0, 0); k.group({ at: [t.x, t.y + 18.6, t.z], rot: [8, t.yaw, 10] }, () => { const o: [number, number][] = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; o.push([Math.sin(a) * 1.1, Math.cos(a) * 4]); } k.extrude(o, 0.35, shine('#ffd23f', [0, 0, 0], { rot: [90, 0, 0], solid: false })); k.star('surfer', { ...LOOK, coat: { pattern: 'tuxedo', base: '#3b3f52', second: '#ffffff', belly: '#ffffff', socks: '#ffffff' }, accessory: 'goggles', accessoryColor: '#ff5f9a' }, { at: [0, 0.2, 0], rot: 60, act: 'win', scale: 1.5, when: (_t, c) => c.finalT >= 0 }); });
  }, motion: (t, pos, quat, c) => { const u = up(c); pos.set((1 - u) * -26, (1 - u) * -26 + Math.sin(t * 1.7) * 0.35 * u, (1 - u) * 4); quat.identity(); } });
  for (let i = 1; i < S.length; i += 2) { const q = S[i]; k.zone('current', [q.x, q.y + 4, q.z], [q.w * 2 + 4, 12, 19], { rot: q.yaw, dir: [Math.sin((q.yaw * Math.PI) / 180) * 8, 0, Math.cos((q.yaw * Math.PI) / 180) * 8], when: (_t, c) => c.finalT > SURGE }); }
}

// ------------------------------------------------------------------------------------------------------ the game

export function game(k: TrackKit): void {
  const row = (s: P.Spot, f: number, side: number, y: number, count: number, gap = 2.8): void => { k.items(P.at(s, f, side, y), s.yaw, { count, gap }); };
  row(SPLASH, P.START + 66, 0, Y.prom, 5); row(P.PIER[2], 0, 0, P.PIER[2].y, 4, 2.6); row(E, 226, 0, Y.hall, 5); row(E, W + 22, 0, Y.roof, 3); row(KELP[6], 0, 0, KELP[6].y, 5); row(STREET[10], 0, 0, Y.bed, 3, 2.6);
  const e = (f: number, side: number, y: number): V3 => P.at(E, f, side, y), d = (f: number, side: number, y: number): V3 => P.at(EDGE, f, side, y);
  k.kibble([[SPLASH.x + 40, Y.prom, 4], [SPLASH.x + 62, Y.prom, 4]], 4); k.kibble([[-10, Y.prom, -5], [14, Y.prom, -5]], 4); k.kibble([[80, 11.5, 39], [86, 14.5, 47], [92, 11.5, 55]], 3); k.kibble([[101, 11.5, 65], [107, 14.5, 72], [113, 11.5, 79]], 3); k.kibble([[122, 11.5, 90], [126, 14.5, 98], [130, 11.5, 106]], 3);
  k.kibble([P.p3(P.CASTLES[9]), P.p3(P.CASTLES[11]), P.p3(P.CASTLES[13])], 4); k.kibble([e(8, 0, 13), e(24, 0, 14), e(40, 0, 6)], 4); k.kibble([e(104, -9, Y.bed), e(P.PLAZA.z, -14, Y.bed), e(164, -9, Y.bed)], 5); k.kibble([e(114, 0, -17), e(134, 0, -10), e(162, 0, -7)], 5); k.kibble([e(P.NAVE + 15, -8, Y.roof), e(P.NAVE + 21, -28, Y.roof), e(P.NAVE + 21, -44, Y.roof)], 4);
  k.kibble([d(40, 0, Y.deck - 9.4), d(82, 0, Y.deck - 9.4)], 5); k.kibble([d(80, -9, Y.deck + 14), d(110, -26, Y.deck + 7), d(150, -46, Y.deck)], 5); k.kibble([STREET[5], STREET[7], STREET[9]].map((q) => P.p3(q)), 4); k.kibble([STREET[14], STREET[16], STREET[18]].map((q) => P.p3(q)), 3); k.kibble([P.p3(KELP[11]), P.p3(KELP[12]), P.p3(KELP[13])], 4);
  k.boostPad(d(deck + 42, 1.4, Y.deck + 0.03), EDGE.yaw, { w: 5, l: 7 }); k.boostPad(d(deck + 8, 0, Y.deck - 9.1), EDGE.yaw, { w: 5, l: 7 }); k.boostPad(d(deck + 44.2, -4.6, Y.deck + 15.03), EDGE.yaw - 22, { w: 3.6, l: 3.4 });
  k.boostPad(e(W + 36, 0, Y.roof + 0.03), E.yaw, { w: 5, l: 7 }); k.boostPad(P.at(STREET[13], 0, 0, STREET[13].y + 0.04), STREET[13].yaw, { w: 5, l: 7 });
  for (const i of [6, 13]) { const c = P.CASTLES[i]; k.boostPad([c.x, c.y + 0.03, c.z], c.yaw, { w: 6, l: 7 }); }
  // over the fish: the first arrows are what one sees from the bow, and the way along it is as long as the one through it, so it has to be quicker
  fishPads(k, 1); k.kibble([BACK[6], BACK[8], BACK[10]], 5); k.items(BACK[7], KELP[4].yaw, { count: 2, gap: 2.6 });
  // the water in the forest is on its way to the geyser
  for (let i = 5; i < KELP.length - 1; i += 2) { const q = KELP[i], a = (q.yaw * Math.PI) / 180; k.zone('current', [q.x, q.y + 6, q.z], [q.w * 2 + 6, 14, 19], { rot: q.yaw, dir: [Math.sin(a) * 4, 0, Math.cos(a) * 4] }); }
  // what one hears
  k.zone('trigger', e(P.WAND.z - 3, 0, P.WAND.y), [30, 34, 6], { rot: E.yaw, name: 'sfx:bubbleIn' }); k.zone('trigger', P.at(GEYSER, -17, 0, GEYSER.y + 5), [30, 16, 5], { rot: GEYSER.yaw, name: 'sfx:geyser' }); k.zone('trigger', e(70, 0, -26), [60, 30, 8], { rot: E.yaw, name: 'sfx:sonar' }); const g = P.CASTLES[5]; k.zone('trigger', [g.x, g.y + 5, g.z], [26, 14, 6], { rot: g.yaw, name: 'sfx:flood', when: (_t, c) => c.finalT > 0 }); k.zone('trigger', e(P.NAVE - 6, 0, Y.hall + 5), [28, 12, 5], { rot: E.yaw, name: 'sfx:monsterYawn', when: (_t, c) => c.leaderLap === 2 }); k.zone('trigger', d(-30, 0, Y.hall + 6), [40, 16, 8], { rot: EDGE.yaw, name: 'sfx:gong', when: (_t, c) => c.finalT > 0 });
  // cameras: further back for the leap and for the hall
  k.zone('camera', e(40, 0, -10), [60, 90, 70], { rot: E.yaw, cam: { dist: 1.25, height: 1.1, fov: 1.06 } }); k.zone('camera', e(P.NAVE + 20, 0, Y.hall + 6), [70, 15, 66], { rot: E.yaw, cam: { dist: 1.12, height: 0.9, pitch: 0.06 } });
  k.flyover({ from: [-190, 26, 60], to: [40, 22, 70], lookFrom: [-20, 4, 0], lookTo: [100, 14, 210], dur: 3.6 }, { from: P.at(E, 60, 26, -20), to: P.at(E, 176, 14, -30), lookFrom: P.at(E, 150, 0, -44), lookTo: P.at(E, 312, 0, -14), dur: 3.8 }, { from: P.at(EDGE, -4, 30, -22), to: P.at(EDGE, 60, 34, -20), lookFrom: P.at(EDGE, 60, 0, -40), lookTo: P.at(EDGE, 190, -50, -40), dur: 3.2 }, { from: [-150, 24, 26], to: [-112, 11, 8], lookFrom: [-60, 6, 0], lookTo: [-60, 7, -2], dur: 3.2 });
}
