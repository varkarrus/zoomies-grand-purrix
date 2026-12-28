// CATLANTIS, under water: the plaza, the temple of Purrseidon with his court, the wreck, the lower town and the kelp forest.
import type { CatLook, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import { anemone, coral, seaweed } from '../props/nature.ts';
import { C, lamp, shine } from './catlantis_look.ts';
import * as B from './catlantis_parts.ts';
import * as P from './catlantis_plan.ts';
import { inFrame } from './catlantis_sea.ts';
const { E, EDGE, BOW, GOD, GEYSER, KELP, STREET, WRECK, Y } = P, W = P.WALL;

/** When the fork comes down on the last lap: it leans, thinks about it, and falls. Seconds since the leader began that lap. */
export const TOPPLE = { from: 1.5, till: 6.5 };

/** The god of the sea: blue as deep water, as big as a cathedral, and just as easy to wake. */
export const PURRSEIDON: CatLook = { size: 1.1, chonk: 1.35, legs: 0.8, head: 1.12, ears: 1.15, earFold: 0, snout: 0.8, tail: 1.2, tailFluff: 1.5, fluff: 1, coat: { pattern: 'points', base: '#bfe6ea', second: '#2f7f9c', third: '#7fc8d0', belly: '#f2fff8' }, eyes: { left: '#ffd23f', sleepy: 0.35 }, nose: '#ff8f9c', accessory: 'pearls', accessoryColor: '#fff3da', accessoryColor2: '#ffc83d' };

/** `air: false` = only what stands there, without what rises and blows. */
export function plaza(k: TrackKit, o: { air?: boolean } = {}): void {
  inFrame(k, E, () => k.group({ at: [0, Y.bed, P.PLAZA.z] }, () => {
    k.cyl(P.PLAZA.r, 0.3, { mat: 'mosaic', at: [0, -0.2, 0], sides: 48, id: 0.5 }); for (let i = 0; i < 16; i++) { const a = i * 22.5 + 11.25; if (Math.abs(((a + 90) % 180) - 90) > 24) k.group({ rot: a }, () => { if (i % 2) B.column(k, [0, 0, P.PLAZA.r + 2.4], { h: 12, r: 1.2, broken: i % 4 === 1 }); else k.box(5, 1.5, 2, { mat: 'marble', at: [0, 0, P.PLAZA.r + 1.8], round: 0.3 }); }); }
    // the fountain: air instead of water, for that is what is rare down here
    k.lathe([[5.4, 0], [5.6, 1.1], [5, 1.5], [4.6, 0.9], [1.2, 0.8], [1, 3], [2.9, 4], [3, 4.5], [0.5, 4.1]], { mat: 'marble', sides: 24 }); k.cyl(4.8, 0.1, { mat: 'foam', at: [0, 0.95, 0], sides: 22, solid: false }); k.group({ at: [0, 4.3, 0] }, () => { k.ball(1.5, shine(C.gold, [0, 1.2, 0], { seg: 14, solid: false })); for (const q of [-1, 1]) k.group({ at: [q * 0.9, 2.3, 0], rot: [0, 0, -q * 24] }, () => k.cone(0.6, 1.2, shine(C.gold, [0, 0, 0], { sides: 4, solid: false }))); });
  }));
  if (o.air !== false) fountain(k);
}

/** The air that comes out of the fountain, and what it does. */
export function fountain(k: TrackKit): void {
  const [x, , z] = P.at(E, P.PLAZA.z); B.drifting(k, 'stream', Array.from({ length: 7 }, (_, i) => ({ a: [x + Math.sin(i * 2.4) * 3, Y.bed + 4, z + Math.cos(i * 2.4) * 3] as V3, b: [x + Math.sin(i * 1.7) * 9, 3, z + Math.cos(i * 1.7) * 9] as V3, r: 1.1 + (i % 3) * 0.7, time: 6.5, from: i * 0.93 })));
  // ... and it lifts whoever glides over it on to the roof, but not back out of the sea: its top lies thirteen units under water
  k.zone('wind', P.at(E, P.PLAZA.z, 0, -28.5), [34, 31, 52], { rot: E.yaw, dir: [0, 70, 0], power: 9 });
  // a bubble that lands on the sea does not float about on it: it is swallowed. (Nobody should have to look at the water from above while their cat is under it)
  k.zone('wind', P.at(E, 58, 0, -1.8), [90, 5.6, 76], { rot: E.yaw, dir: [0, -150, 0] });
}

/** `base: false` = without the platform it stands on and the wall one climbs. `beam`: half the width of the beam over the bend, for those who come flying; its columns are bare then, or whoever misses it runs round and round them. */
export function temple(k: TrackKit, o: { base?: boolean; beam?: number } = {}): void {
  const h = Y.hall - Y.bed, base = o.base !== false; inFrame(k, E, () => {
    // the platform, and the wall one climbs: sisal between two mighty columns
    if (base) { k.box(18, h, 40, { mat: 'marble', at: [-19, Y.bed, W + 20] }); k.box(18, h, 40, { mat: 'marble', at: [19, Y.bed, W + 20] }); k.box(20, h, 39.6, { mat: 'marble', at: [0, Y.bed, W + 20.2] }); k.box(112, h, 90, { mat: 'marble', at: [0, Y.bed, W + 85] });
    k.box(20, h - 0.1, 0.6, { mat: 'sisal', at: [0, Y.bed, W + 0.1], id: 0.7 }); for (let i = 0; i < 9; i++) k.cyl(1.12, h - 0.3, { mat: 'sisal', at: [(i - 4) * 2.24, Y.bed, W - 0.2], scale: [1, 1, 0.22], sides: 12, solid: false, id: 0.7 }); } // fluted, as a column should be
    for (const q of [-1, 1]) { k.box(5, 2.2, 3, { mat: 'marble', at: [q * 13.4, Y.bed, W - 1.6], round: 0.3 }); k.torus(1.5, 0.5, shine(C.gold, [q * 13.4, Y.bed + 9, W - 0.6], { rot: [90, 0, 0], seg: 20, sides: 8, solid: false })); k.group({ at: [q * 13.4, Y.bed + 2.2, W - 1.8] }, () => { k.lathe([[0.7, 0], [1.6, 0.6], [1.9, 1.6], [1.6, 2]], shine(C.gold, [0, 0, 0], { sides: 14, solid: false })); k.ball(1.1, lamp('#7ff0e0', [0, 2.2, 0], { seg: 10 })); }); }
    k.box(56.6, 1, 1.2, { mat: 'marble', at: [0, Y.hall - 1, W - 0.4], only: 'visual', tint: 1.08 }); // the lip of the platform, over the claws of whoever arrives
    // walls beside the hall, higher than a leap under water: the way goes past the god, not over the side. What he has done is written on them
    for (const q of [-1, 1]) { k.box(1.2, 12.6, 41, { mat: 'marble', at: [q * 27.3, Y.hall, W + 20.5] }); k.box(2.2, 0.9, 42, { mat: 'marble', at: [q * 27.3, Y.hall + 12.6, W + 20.5], tint: 1.08 }); k.box(1.8, 1.2, 41.6, { mat: 'marble', at: [q * 27.3, Y.hall, W + 20.5], tint: 0.94, solid: false });
      for (const [i, icon] of (['fish', 'yarn', 'paw', 'skull', 'cat'] as const).entries()) for (const face of [-1, 1]) k.sign({ at: [q * 27.3 + face * 0.64, Y.hall + 6.6, W + 5 + i * 7.8], rot: face * 90, size: [5.2, 5.2], icon, fg: '#d99a2b' }); }
    // the hall
    k.quad([5.4, Y.hall + 0.05, W + 1], [-5.4, Y.hall + 0.05, W + 1], [-5.4, Y.hall + 0.05, P.NAVE], [5.4, Y.hall + 0.05, P.NAVE], { mat: 'road', solid: false, id: 0.5, world: true });
    for (let i = 0; i < 4; i++) for (const q of [-1, 1]) B.column(k, [q * 12.4, Y.hall, W + 4 + i * 12], { h: 14.6, r: 1.6 });
    k.box(31, 1.6, P.NAVE - W + 1, { mat: 'marble', at: [0, Y.roof - 1.6, (W + P.NAVE) / 2], id: 0.42 }); for (const q of [-1, 1]) { k.box(1.4, 1.5, P.NAVE - W + 1, { mat: 'marble', at: [q * 14.8, Y.roof, (W + P.NAVE) / 2], tint: 1.06 }); k.group({ at: [q * 14.6, Y.roof + 1.5, W + 1], rot: 180 }, () => { k.ball(1.1, shine(C.gold, [0, 1.6, 0], { seg: 12, solid: false })); k.cone(1.5, 2.2, shine(C.gold, [0, 0, 0], { sides: 12, solid: false })); for (const e of [-1, 1]) k.group({ at: [e * 0.65, 2.3, 0], rot: [0, 0, -e * 24] }, () => k.cone(0.45, 0.9, shine(C.gold, [0, 0, 0], { sides: 4, solid: false }))); }); }
    k.box(32, 3.6, 1.4, { mat: 'marble', at: [0, Y.roof - 4.8, W + 0.4], tint: 1.05 }); k.sign({ at: [0, Y.roof - 3, W - 0.36], rot: 180, size: [25, 2.7], text: 'PURRSEIDON', font: 'serif', fg: '#d99a2b' }); for (const q of [-1, 1]) k.sign({ at: [q * 14, Y.roof - 3, W - 0.36], rot: 180, size: [2.4, 2.4], icon: 'fish', fg: '#d99a2b' });
    if (base) { k.sign({ at: [0, Y.bed + 7.5, W - 0.62], rot: 180, size: [3.4, 3.4], icon: 'paw', fg: '#fff3da' }); k.sign({ at: [0, Y.bed + 12, W - 0.62], rot: 180, size: [3.4, 3.4], icon: 'arrowU', fg: '#fff3da' }); }
    // his court: a floor of rays round the cushion
    k.cyl(13.5, 2.4, { mat: 'plush', at: [0, Y.hall, P.NAVE + P.BEND + 44], sides: 30, surf: 'soft' }); k.torus(13.5, 0.9, shine(C.gold, [0, Y.hall + 1.2, P.NAVE + P.BEND + 44], { seg: 40, sides: 8, solid: false })); k.blocker(20, 44, 18, { at: [0, Y.hall, P.NAVE + P.BEND + 45] });
    for (const [x, z] of [[24, 290], [-24, 292], [40, 268], [40, 246], [38, 314], [-40, 314]] as const) B.column(k, [x, Y.hall, z], { h: x > 30 ? 20 : 17, r: 1.8, broken: z === 268 || x === -40, sisal: z !== 246 });
  });
  k.road(P.COURT.map((q) => ({ p: [q.x, Y.hall + 0.06, q.z] as V3, w: 6 })).concat([{ p: P.at(EDGE, -14, 0, Y.hall + 0.06), w: 6 }, { p: P.at(EDGE, -0.4, 0, Y.hall + 0.06), w: 6 }]), { mat: 'road', thick: 0.05, world: true });
  // over the bend, on its inner side: the beam somebody forgot to take away with the rest of the roof
  const beam = [P.at(E, P.NAVE - 3, 0, Y.roof + 0.05), P.at(E, P.NAVE + 6, -1.5, Y.roof + 0.05), P.at(E, P.NAVE + 15, -8, Y.roof + 0.05), P.at(E, P.NAVE + 20.5, -18, Y.roof + 0.05), P.at(E, P.NAVE + 21, -30, Y.roof + 0.05), P.at(E, P.NAVE + 21, -47, Y.roof + 0.05)]; k.road(beam.map((p, i) => ({ p, w: i ? o.beam ?? 3 : 5 })), { mat: 'marble', thick: 1.8 });
  inFrame(k, E, () => { for (const [x, z] of [[-14.5, P.NAVE + 16], [-31, P.NAVE + 19], [-45, P.NAVE + 19]] as const) B.column(k, [x, Y.hall, z], { h: 14.2, r: 1.5, sisal: !o.beam }); });
}

/** The fork in the road. It stands in the court until the last lap; then he taps it. */
export function theFork(k: TrackKit): number {
  const { foot } = P.FORK, down = 92.6; return k.mover('fork', {
    build: () => { B.fork(k, { length: P.FORK.length }); for (const y of [30, 72]) k.group({ at: [0, y, 0], rot: [-90, 0, 0] }, () => k.boostPad([0, 0.02, 0], 0, { w: 5.4, l: 8, color: '#ff8f3a', color2: '#fff3c0' })); },
    motion: (_t, pos, quat, ctx) => { // until then its flat side looks at the beach, where everybody should see what it is; it turns as it goes over
      const t = ctx.finalT, u = t < 0 ? 0 : Math.max(0, Math.min(1, (t - TOPPLE.from) / (TOPPLE.till - TOPPLE.from))), lean = u < 1 ? down * u ** 2.6 : down - Math.max(0, 2.4 * Math.sin((t - TOPPLE.till) * 7) * Math.exp(-(t - TOPPLE.till) * 2.4)); pos.set(foot.x, foot.y, foot.z); rotQuat([lean, foot.yaw - 55 * (1 - ease(0.3, TOPPLE.from + 1.6, t)), 0], quat); },
  });
}

export function ship(k: TrackKit): void { inFrame(k, EDGE, () => k.group({ at: [0, Y.deck, WRECK.gap] }, () => { B.wreck(k, { length: WRECK.length }); k.sign({ at: [0, -2.2, -0.12], rot: 180, size: [10, 1.7], text: 'CATTY SARK', font: 'serif', fg: C.gold }); })); }

/** The lower town along the street, its doors to the road. */
export function town(k: TrackKit): void {
  k.road(STREET.slice(0, -4).map((q) => ({ p: [q.x, q.y, q.z] as V3, w: 4.6 })), { mat: 'road', thick: 0.7, world: true });
  const kinds = ['shell', 'jar', 'tower', 'shell', 'jar', 'shell', 'tower', 'jar'] as const, colors = ['#ff9fb4', '#ffb25a', '#7fd0c0', '#b7a4f2', '#ff8a70', '#ffd76a', '#6fb8ee', '#f49ac8']; let n = 0;
  for (let i = 3; i < STREET.length - 6; i += 2) { const q = STREET[i], side = n % 2 ? 1 : -1, s = 1 + (n % 3) * 0.12, off = q.w + 6.6 + (n % 3); const at = P.from(q, 0, side * off); B.house(k, { at: [at.x, Y.bed - 0.3, at.z], rot: q.yaw - side * 90, kind: kinds[n % 8], color: colors[(n * 3) % 8], size: s, words: n === 1 ? 'FISH' : n === 4 ? 'NO FISH' : undefined }); n++; }
}

/** Houses in the rock: as far out from the way as the rock begins there, their faces to the way. */
export const CUT = ([[E, 128, 30, 1, 'fish'], [E, 116, -30, 1.1, 'yarn'], [KELP[10], 0, 14, 1.1, 'cat'], [KELP[15], 0, 14, 1, 'paw'], [KELP[16], 4, -14, 1.2, 'fish'], [BOW, 6, 12, 0.9, 'yarn', false]] as [P.Spot, number, number, number, 'fish' | 'yarn' | 'paw' | 'cat', boolean?][]).map(([s, f, side, size, icon, lit]) => {
  const q = Math.sign(side); let d = Math.abs(side); while (d < 90 && P.reefAt(P.from(s, f, q * d).x, P.from(s, f, q * d).z) < 1.5) d += 1; const p = P.from(s, f, q * d); return { at: { x: p.x, y: P.ground(p.x, p.z) > s.y + 8 ? s.y : Math.min(s.y, P.ground(p.x, p.z)), z: p.z, yaw: s.yaw - q * 90 }, size, icon, lit };
});

/** The forest: stalks on both sides of the way, close enough to make a tunnel of the bends, never on the road; and small life at their feet. */
export function forest(k: TrackKit): void {
  const flown = (x: number, z: number): boolean => { for (const [a, b] of [[P.from(EDGE, 100, -56), P.from(EDGE, 214, -72)], [P.from(EDGE, 100, -20), P.from(EDGE, 205, -67)]]) for (let u = 0; u <= 1; u += 0.05) if (Math.hypot(a.x + (b.x - a.x) * u - x, a.z + (b.z - a.z) * u - z) < 6.5) return true; return false; }; // nobody wants leaves in the face at the end of a long leap
  for (let i = 1, n = 0; i < KELP.length - 1; i++) for (const side of [-1, 1]) for (const out of [2.6, 8]) { n++; if (out < 5 && i < P.BONES.tail) continue; /* there the bones make the tunnel */ const q = P.from(KELP[i], ((n * 37) % 7) - 3, side * (KELP[i].w + out + ((n * 53) % 5) * 0.6)); if (Math.hypot(q.x - GEYSER.x, q.z - GEYSER.z) > 20 && STREET.every((t) => Math.hypot(q.x - t.x, q.z - t.z) > 8.5) && KELP.every((t) => Math.hypot(q.x - t.x, q.z - t.z) > t.w + 1.8) && !flown(q.x, q.z) && CUT.every((c) => { const v = P.from(c.at, 9); return Math.hypot(q.x - v.x, q.z - v.z) > 11; })) B.kelp(k, [q.x, P.ground(q.x, q.z) - 0.4, q.z], { h: 34 + ((n * 29) % 13), seed: n }); }
}

const FISH = KELP.slice(P.BONES.neck, P.BONES.tail + 1), LOOK = { face: KELP[1].yaw };
/** Over the fish, from its lip to the end of its tail (index 4 = where its back begins). */
export const BACK: V3[] = B.fishBack(FISH, LOOK);
/** Arrows on the fish, on its forehead and along its back; `dir` 1 = towards the tail, -1 = towards the mouth. */
export function fishPads(k: TrackKit, dir: 1 | -1): void {
  for (const [i, w] of dir > 0 ? [[2, 6], [7, 3.6], [13, 3.6]] : [[13, 3.6], [10, 3.6], [6, 3.6]]) { const [a, b] = dir > 0 ? [BACK[i], BACK[i + 1]] : [BACK[i], BACK[i - 1]], d = b.map((x, j) => x - a[j]); k.boostPad([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.06, (a[2] + b[2]) / 2], [(-Math.atan2(d[1], Math.hypot(d[0], d[2])) * 180) / Math.PI, (Math.atan2(d[0], d[2]) * 180) / Math.PI, 0], { w, l: i === 2 ? 5 : 6 }); }
}
/** The big fishbone over the first bend of the forest. Somebody has had dinner here, and it was not one of us. */
/** `cheek` as in `fishbone`. */
export const bones = (k: TrackKit, cheek?: 1 | -1): void => { 
  B.fishbone(k, FISH, { ...LOOK, cheek }); const q = KELP[0], at = P.at(q, 2, -13.5, P.ground(...((s: V3): [number, number] => [s[0], s[2]])(P.at(q, 2, -13.5)))); // it stands in a museum, more or less
  k.group({ at, rot: q.yaw + 196 }, () => { for (const e of [-1, 1]) k.cyl(0.3, 7, shine(C.brass, [e * 3.6, -0.3, -0.2], { sides: 8, solid: false })); k.sign({ at: [0, 5.2, 0.1], size: [9.4, 4], text: 'PLEASE DO NOT\nLICK THE BONES', font: 'serif', fg: '#fff3da', bg: '#2f5f86', shape: 'rect', double: true }); });
};

/** Older parts of the city, cut out of the rock round the plaza, over the lower town and beside the forest; and clams that keep a light on along the ways in the sand. `body` as in `facade`: for a track that shows the backs of the houses. */
export function oldTown(k: TrackKit, o: { body?: number } = {}): void {
  for (const c of CUT) B.facade(k, { body: o.body, at: P.p3(c.at), rot: c.at.yaw, size: c.size, icon: c.icon, lit: c.lit });
  let n = 0; for (const t of P.WET.slice(0, 3)) { let s = 7; for (let i = 1; i < t.to.length; i++) { const a = t.to[i - 1], b = t.to[i], l = Math.hypot(b.x - a.x, b.z - a.z), yaw = (Math.atan2(b.x - a.x, b.z - a.z) * 180) / Math.PI; for (; s < l; s += 15) { const q = P.from({ ...a, yaw }, s); for (const e of [-1, 1]) { const c = P.from(q, 0, e * (t.half + 2.1)); if (Math.hypot(c.x - GEYSER.x, c.z - GEYSER.z) > 16) B.clam(k, [c.x, P.ground(c.x, c.z) - 0.1, c.z], { rot: yaw - e * 90, scale: 1.35, seed: n++ }); } } s -= l; } }
}

/** Coral, weed and anemones wherever the reef meets the sand; brighter and closer beside the road. */
export function garden(k: TrackKit): void {
  const put = (s: P.Spot, f: number, side: number, n: number): void => { const q = P.from(s, f, side), y = P.ground(q.x, q.z) - 0.2, at: V3 = [q.x, y, q.z], o = { rot: n * 61, seed: n }; if (n % 5 === 4) seaweed(k, at, { ...o, scale: 0.8, h: 14 }); else if (n % 5 === 2) anemone(k, at, { ...o, scale: 0.9 }); else coral(k, at, { ...o, scale: 0.75 + (n % 3) * 0.2, kind: (['branch', 'fan', 'brain', 'tube'] as const)[(n * 7) % 4], solid: false }); };
  let n = 0; for (const [f, side] of [[60, 27], [68, -30], [84, 31], [90, -36], [104, 38], [112, -40], [150, 37], [160, -38], [176, 30], [184, -33], [190, 24], [190, -24], [74, 33], [98, -33], [168, 34], [120, 41]] as const) put(E, f, side, n++);
  for (const [f, side] of [[24, 14], [40, 14], [62, 13], [84, 12], [30, -13], [48, -14], [98, 15], [108, -14]] as const) put(EDGE, f, side, n++);
  for (let i = 2; i < STREET.length - 2; i += 3) put(STREET[i], 0, (i % 2 ? 1 : -1) * 8.4, n++); for (const a of [40, 100, 160, 210, 320]) put({ ...GEYSER, yaw: a }, 17, 0, n++);
}

export const god = (k: TrackKit): void => { k.group({ at: [GOD.x, 0, GOD.z], rot: E.yaw + 180 }, () => k.star('purrseidon', PURRSEIDON, { at: [0, Y.hall + 2, 0], scale: 27, lod: 0, act: (_t, ctx) => (ctx.leaderLap < 2 ? 'loaf' : ctx.finalT >= 0 && ctx.finalT < 9 ? 'point' : 'sit') })); };
