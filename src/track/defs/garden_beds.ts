// BACKYARD BOLT: what grows and what was built: greenhouse shelves, vegetable beds, the fork in the lane, the treehouse, the shed, gates and notices.
import { Euler } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { foliage } from './garden_green.ts';
import { CREAM, RED, SUNNY, TERRA, flat, gloss, slab } from './garden_looks.ts';
import { shaft } from './garden_edges.ts';
import { GLASS, at, ground, heightAt, off } from './garden_plan.ts';
import { notice } from './garden_things.ts';

const TEAL = '#4fb0a4', BUTTER = '#ffe08a', RAD = Math.PI / 180, E = new Euler();

// ---------------------------------------------------------------------------------------------------- greenhouse

/** `shelf` = height of the staging. The right-hand staging is a road: everything on it keeps to the glass. */
export function greenhousePlants(k: TrackKit, shelf: number): void {
  k.prop('tomato', () => { // a cane, some leaves, six tomatoes
    k.cyl(0.13, 7.6, { ...flat('#c9a060'), sides: 5 }); foliage(k, 7.8, 13, 1.7, { seed: 1, from: 0.2 }); for (let i = 0; i < 6; i++) { const a = i * 2.4 + 1.2; k.ball(0.5, gloss(i % 3 === 2 ? '#ffb040' : RED, [1.05 * Math.sin(a), 2.1 + i * 0.85, 1.05 * Math.cos(a)], { seg: 6 })); } k.cyl(0.85, 1.3, { ...flat(TERRA), r2: 1.15, sides: 9 });
  });
  k.prop('seedtray', () => { k.box(6, 0.7, 3.2, { mat: 'wood' }); k.box(5.6, 0.2, 2.8, { mat: 'soil', at: [0, 0.6, 0] }); for (let i = 0; i < 8; i++) for (const s of [-0.32, 0.32]) k.ball(0.3, { mat: 'leaf', at: [-2.4 + (i % 4) * 1.6 + s, 1.1, i < 4 ? -0.7 : 0.7], seg: 5, squash: 0.45, tint: '#8fd05a' }); });
  const q = at((GLASS[0] + GLASS[1]) / 2), L = GLASS[1] - GLASS[0]; k.group({ at: [q.x, 0, q.z], rot: q.yaw }, () => {
    for (let i = 0; i < 9; i++) { const z = -L / 2 + 4 + i * 6; k.place('tomato', { at: [16.4, shelf, z], rot: i * 40, scale: 0.95 + 0.1 * (i % 3), solid: false }); k.place('tomato', { at: [-16.9, shelf, z + 1.5], rot: i * 70, scale: 0.98, solid: false }); if (i % 3 !== 1) k.place('seedtray', { at: [10.8, shelf, z], rot: 90, solid: false }); }
    k.deco(() => {
      for (const [x, z, s] of [[13, -20, 0], [13.6, -3, 1]]) N.cactus(k, [x, shelf, z], { scale: 0.62, seed: s, kind: (['tall', 'barrel'] as const)[s], rot: -90, bloom: '#ff7fae' }); N.flowerPot(k, [12, shelf, 6], { scale: 0.9, plant: 'tulip' }); N.flowerPot(k, [11.8, shelf, 21], { scale: 0.9, plant: 'fern' }); N.wateringCan(k, [12, shelf, -11], { scale: 0.7, rot: -100, color: RED }); N.lantern(k, [13, shelf, 25], { scale: 0.7, kind: 'storm' });
      for (let i = 0; i < 5; i++) { const z = -L / 2 + 8 + i * 10, x = i % 2 ? 4 : -4; k.cyl(0.05, 5, { ...flat('#c9a060', [x, 16, z]), sides: 4 }); k.lathe([[0.4, 14.4], [1.4, 15.2], [1.7, 16.2]], { ...flat(i % 2 ? TERRA : TEAL, [x, 0, z]), sides: 12 }); N.vines(k, [x, 16.4, z], { len: 6, w: 3.4, bloom: i % 2 ? '#ffd0e0' : '#fff0c8', scale: 0.72, seed: i }); }
    });
    notice(k, { at: [0, 13.9, -L / 2 - 0.6], rot: 180, w: 17, tilt: 1.4, lines: [['PLEASE KNOCK', 1.7, '#4f8a56'], ['EVERYTHING OVER', 1.7, '#4f8a56']] }); notice(k, { at: [10.1, shelf, 9.4], rot: 205, w: 4.6, posts: 0.9, tilt: -3, lines: [['DO NOT FEED', 0.7, RED], ['AUDREY', 1, '#4a3048'], ['(again)', 0.6]] });
  });
  audrey(k, off((GLASS[0] + GLASS[1]) / 2 + 13.5, -12.4, shelf), q.yaw + 215); for (const [s, r] of [[343, 2], [356, -2], [369, 3], [382, -1]]) shaft(k, off(s, r), 6, 26);
  k.spectator(off(GLASS[0] + 33.5, -12.4, shelf + 0.05), q.yaw + 180, { pose: 'sleep', coat: 5 });
}

/** She was a cutting last week. Pot, stem, and a head that leans out over the road and shuts now and then. */
function audrey(k: TrackKit, at: V3, yaw: number): void {
  k.group({ at, rot: yaw }, () => k.deco(() => { k.lathe([[1.7, 0], [2.3, 2.4], [2.6, 2.4], [2.6, 3.1], [2.2, 3.1]], { ...flat(TERRA), sides: 14 }); k.tube([[0, 2.6, 0], [0.4, 5, -1], [0, 7.6, -0.6], [0, 8.6, 1.4]], (u) => 0.62 - 0.12 * u, { ...gloss('#5fae4a'), sides: 7, step: 1.4 }); for (const a of [40, 160, 280]) k.ball(1.9, gloss('#5fae4a', [Math.sin(a * RAD) * 1.9, 3.5, Math.cos(a * RAD) * 1.9], { scale: [0.42, 0.14, 1], rot: [-24, a, 0], seg: 8 })); }));
  const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD), base: V3 = [at[0] + s * 1.6, at[1] + 8.8, at[2] + c * 1.6]; for (const up of [1, -1]) k.mover(`audrey ${up}`, { solid: false, motion: (t, p, q) => { const u = mod(t, 6.5), bite = u < 0.16 ? 1 - u / 0.16 : u < 0.5 ? 0 : Math.min(1, (u - 0.5) / 1.6), open = 5 + 31 * bite; p.set(base[0], base[1] + 0.35 * Math.sin(t * 1.4), base[2]); q.setFromEuler(E.set((-up * open + 6 * Math.sin(t * 1.4) - 6) * RAD, yaw * RAD + 0.12 * Math.sin(t * 0.8), 0, 'YXZ')); }, build: () => {
    k.group({ scale: [1, up, 1] }, () => { k.ball(2.5, { ...gloss('#6fc04f', [0, 0, 2.1], { scale: [0.95, 0.72, 1.1] }), part: 0.5, seg: 16 }); k.cyl(2.3, 0.1, flat('#e84f6a', [0, 0.02, 2.1], { rot: [180, 0, 0], sides: 16, scale: [0.95, 1, 1.1] })); for (let i = 0; i < 9; i++) { const a = (-100 + i * 25) * RAD; k.cone(0.24, 0.85, flat(CREAM, [2.25 * Math.sin(a), 0, 2.1 + 2.6 * Math.cos(a)], { rot: [180, 0, 0], sides: 4 })); } if (up > 0) for (const [x, z, r] of [[-1, 1.4, 0.45], [0.9, 2.2, 0.6], [-0.3, 3.2, 0.35]]) k.ball(r, flat('#d9484f', [x, 1.62 - 0.1 * z, z], { scale: [1, 0.4, 1], seg: 7 })); });
  } });
}

// ------------------------------------------------------------------------------------------------ the kitchen garden

/** A raised bed: sleepers round a heap of earth, planted in rows along x. */
function plot(k: TrackKit, x: number, z: number, w: number, d: number, rot: number, plant: (row: number, z: number) => void, rows = 2): void {
  k.group({ at: [x, ground(x, z), z], rot }, () => { for (const s of [-1, 1]) { k.box(w + 1.4, 1.5, 0.8, { mat: 'sleeper', at: [0, -0.2, (s * d) / 2] }); k.box(0.8, 1.5, d - 0.8, { mat: 'sleeper', at: [(s * (w + 0.6)) / 2, -0.2, 0] }); } k.box(w, 1.1, d, { mat: 'soil', at: [0, -0.1, 0], world: true }); k.group({ at: [0, 1, 0] }, () => k.deco(() => { for (let r = 0; r < rows; r++) plant(r, -d / 2 + (d * (r + 0.5)) / rows); })); });
}

export function kitchenGardenPlants(k: TrackKit): void {
  const label = (x: number, z: number, rot: number, text: string, w = 5) => k.group({ at: [x, ground(x, z), z], rot }, () => { k.box(0.35, 3.4, 0.2, { mat: 'wood', solid: false }); k.box(w, 2.2, 0.3, { mat: 'cap', at: [0, 2.6, 0.1], rot: [0, 0, 3], solid: false }); k.sign({ at: [0, 3.7, 0.3], rot: [0, 0, 3], size: [w - 0.6, 1.9], text, fg: '#7a3b2e', font: 'hand' }); });
  // between lane and hedge
  plot(k, -116, 192, 20, 10, 8, (r, z) => { for (const x of [-5, 5]) N.cabbages(k, [x, 0, z], { len: 10, scale: 0.95, seed: r }); }); plot(k, -30, 191, 26, 11, -4, (r, z) => { for (const x of [-6.5, 6.5]) (r ? N.cabbages : N.carrots)(k, [x, 0, z], { len: 13, scale: 0.92, seed: r }); });
  plot(k, 3, 192, 26, 11, 0, (r, z) => { for (const x of [-6.5, 6.5]) N.carrots(k, [x, 0, z], { len: 13, scale: 0.95, seed: r }); }); plot(k, 8, 212, 24, 12, 6, (r, z) => { for (let i = 0; i < 4; i++) N.pumpkin(k, [-9 + i * 6 + r * 1.5, 0, z], { scale: 0.62 + 0.1 * ((i + r) % 3), seed: i + r, rot: i * 80, face: false }); });
  label(-20, 198.4, -62, 'CARROTS\n(allegedly)'); label(16, 198.6, -60, 'MORE\nCARROTS'); label(21.4, 219, -62, 'PUMPKINS\n(they know)', 6);
  // between lane and fence: sunflowers on tiptoe, looking for the sun and finding us
  for (let i = 0; i < 12; i++) { const x = -88 + i * 8.4; const z = i > 1 && i < 6 ? 243 : 244.6; N.sunflower(k, [x, ground(x, z), z], { scale: 0.5 + 0.05 * ((i * 7) % 3), rot: 172 + ((i * 37) % 20), seed: i % 3, mood: (['happy', 'wow', 'smug', 'happy', 'sleep', 'wow'] as const)[i % 6], solid: false }); }
  plot(k, -62, 233, 24, 12, 10, (r, z) => { for (let i = 0; i < 4; i++) N.strawberry(k, [-9 + i * 6, 0, z], { scale: 0.98, seed: i + r, rot: i * 70 }); }); label(-74, 226, -70, 'MINE');
  // the bean canes carry beans
  k.prop('bean', () => { foliage(k, 9.4, 15, 1.7, { seed: 2, from: 0, wide: 0.7 }); for (let i = 0; i < 4; i++) k.ball(0.36, { ...gloss('#ff6f7f', [i % 2 ? 0.7 : -0.6, 1.4 + i * 2.1, 0.5]), seg: 5 }); });
}

/** Leaves up the canes of the bean tunnel, one plant per pole. */
export function beans(k: TrackKit, s: number): void { const q = at(s); k.group({ at: [q.x, heightAt(s), q.z], rot: q.yaw }, () => { for (const d of [-1, 1]) if (d > 0 || s < 688) k.place('bean', { at: [9.6 * d, 0.6, 0.2], rot: [0, 90 + s * 31, d * 33], solid: false }); }); }

/** The fork: a scarecrow who points three ways at once, to nobody's surprise a cat. */
export function scarecrow(k: TrackKit, [x, z] = [62.6, 224.6], yaw = -68): void {
  const plank = (px: number, py: number, w: number, text: string, icon: 'arrowL' | 'arrowR' | 'arrowU', c: Hex, back: string) => { slab(k, w, 2.3, 0.4, { ...flat(c, [px, py, 0.9]), solid: false }); k.sign({ at: [px, py + 1.15, 0.66], rot: 180, size: [w - 2, 1.9], text: back, fg: '#4a3048', font: 'hand' }); k.sign({ at: [px + (icon === 'arrowL' ? 1 : icon === 'arrowR' ? -1 : 0.9), py + 1.15, 1.16], size: [w - 2.6, 1.8], text, fg: '#4a3048', font: 'hand' }); k.sign({ at: [icon === 'arrowL' ? px - w / 2 + 1.1 : icon === 'arrowR' ? px + w / 2 - 1.1 : px - w / 2 + 1.1, py + 1.15, 1.16], size: [1.7, 1.7], icon, fg: RED }); };
  k.cyl(0.5, 12, { mat: 'wood', at: [x, 3.6, z], sides: 7, solid: false }); k.group({ at: [x, 8, z], rot: yaw }, () => {
    k.cyl(0.45, 9.5, { mat: 'wood', sides: 7, solid: false }); k.cyl(0.35, 10, { mat: 'wood', at: [5, 7.2, 0], rot: [0, 0, 90], sides: 7, solid: false }); k.cloth([-3.4, 8, 0.5], [3.4, 8, 0.5], [2.6, 3.2, 0.8], [-2.6, 3.2, 0.8], { mat: 'cloth', tint: '#e9785c', folds: 3, wave: 0.4, seg: 8 }); k.ball(2.2, { mat: 'sack', at: [0, 10.9, 0], seg: 14, scale: [1.05, 0.95, 1], solid: false }); for (const s of [-1, 1]) { k.cone(0.9, 1.7, { mat: 'sack', at: [s * 1.35, 12.2, 0], rot: [0, 0, -s * 20], sides: 5, solid: false }); k.cyl(0.42, 0.2, { ...gloss('#3a2f4f', [s * 0.85, 11.2, 2]), rot: [84, s * 18, 0], sides: 10, solid: false }); for (let i = 0; i < 3; i++) k.box(2, 0.12, 0.12, { ...flat('#c9a060', [s * 2.5, 10.2 + i * 0.35, 1.3], { rot: [0, 0, s * (i - 1) * 12] }), solid: false }); }
    k.cone(2.9, 2.15, { ...flat('#e9c46a', [0, 12.42, 0]), sides: 14, solid: false }); k.cyl(3.6, 0.25, { ...flat('#d9b050', [0, 12.3, 0]), sides: 18, solid: false }); k.torus(0.5, 0.14, { ...flat('#ff7f92', [0, 10.7, 2.15]), rot: [90, 0, 0], arc: 360, seg: 10, sides: 5, solid: false });
  });
  if (x === 62.6) k.group({ at: [x, 4, z], rot: yaw }, () => { plank(-1.5, 8.6, 8.4, 'ROUND', 'arrowL', CREAM, 'YOU ARE'); plank(-0.2, 5.9, 8, 'BOING', 'arrowU', '#bfe6dc', 'GOING'); plank(0.5, 3.2, 8.4, 'ALONG', 'arrowR', BUTTER, 'HOME'); }); // one above the other: whoever comes off the trampoline flies past on the right. Only true where he usually stands
  k.deco(() => { S.crate(k, [46, 4, 247.4], { scale: 0.5, rot: 12 }); S.sack(k, [39.4, 4, 247.6], { scale: 0.36 }); S.sack(k, [42, 4, 248], { scale: 0.5, rot: 50 }); N.rake(k, [30, 4, 248.8], { scale: 0.55, seed: 1 }); N.leafPile(k, [8, 4, 246.4], { scale: 0.62, seed: 1 }); });
  N.fenceRun(k, [[14, 3.9, 251.4], [23, 3.9, 250.6], [31.6, 3.9, 248], [38, 3.9, 249.4], [46, 3.9, 250.8], [58, 3.9, 251.4]], { h: 5, color: '#fff3dc', seed: 2 });
  // it leads whoever is too far right onto the plank; whoever is too far left slides past crate and barrow towards the trampoline
  for (const P of [[[20, 251], [31.6, 247.8], [46, 250.9]], [[37, 243.4], [46, 244.4], [58, 245.6], [64, 250]]]) for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]]; k.blocker(0.4, 5, Math.hypot(b[0] - a[0], b[1] - a[1]), { at: [(a[0] + b[0]) / 2, 3, (a[1] + b[1]) / 2], rot: (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI }); }
}

// ----------------------------------------------------------------------------------------------------- treehouse

/** The hut on the deck; local axes: -x = where the trampoline throws you in from, corner (+x, -z) = where the washing line starts. `line` = that line. */
export function treehouse(k: TrackKit, deck: V3, yaw: number, line: V3[]): void {
  k.group({ at: deck, rot: yaw }, () => {
    k.group({ at: [8.4, 0, 8.6] }, () => {
      k.box(12.4, 8.4, 11, { mat: 'fence', world: true }); k.prism(13.6, 6, 15, { mat: 'tomatoroof', at: [0, 8.4, 0], rot: 90 }); for (const s of [-1, 1]) for (const e of [-1, 1]) k.box(0.9, 8.4, 0.9, { ...flat(CREAM, [s * 6.2, 0, e * 5.5]), solid: false });
      k.group({ at: [-6.2, 0, 0], rot: -90 }, () => { k.deco(() => { slab(k, 4.6, 6.4, 0.5, flat(TEAL, [2.4, 0, 0.1])); k.box(3.8, 3.8, 0.5, flat(CREAM, [-2.6, 2.6, 0.1])); k.box(3, 3, 0.6, { mat: 'indoors', at: [-2.6, 3, 0.15] }); k.box(0.3, 3, 0.8, flat(CREAM, [-2.6, 3, 0.15])); k.box(3, 0.3, 0.8, flat(CREAM, [-2.6, 4.35, 0.15])); }); k.box(8.4, 2.9, 0.4, { ...flat('#c98f58', [0, 8.7, 1.4], { rot: [0, 0, 3] }), solid: false }); k.sign({ at: [0, 10.15, 1.64], rot: [0, 0, 3], size: [7.8, 2.5], text: 'NO DOGS', fg: CREAM, font: 'display' }); k.sign({ at: [2.4, 4.4, 0.42], size: [2, 2], icon: 'paw', fg: CREAM }); });
      k.deco(() => { k.cyl(0.2, 9, { ...flat(CREAM, [4, 13, 0]), sides: 6 }); k.cloth([4, 21.6, 0], [9.6, 21, 0], [9.6, 17.6, 0], [4, 18, 0], { mat: 'cloth', tint: '#4a4560', folds: 1.5, wave: 0.5, seg: 8 }); }); k.sign({ at: [6.7, 19.7, 0.56], size: [3.4, 3], icon: 'skull', fg: CREAM, double: true });
    });
    // railing: yellow and cream by turns, open where one flies in and where one leaves
    const rail = (a: [number, number], b: [number, number]) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let i = 0; i <= n; i++) k.cyl(0.28, 3.2, { ...flat(i % 2 ? CREAM : BUTTER, [a[0] + ((b[0] - a[0]) * i) / n, 0, a[1] + ((b[1] - a[1]) * i) / n]), sides: 6, solid: false }); k.tube([[a[0], 3.2, a[1]], [b[0], 3.2, b[1]]], 0.24, { mat: 'wood', straight: true, sides: 6, solid: false, step: 99 }); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.blocker(0.4, 6, L, { at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot: (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI }); };
    rail([-14.6, -14.6], [9, -14.6]); rail([14.6, -8], [14.6, 2.6]); rail([-14.6, 14.6], [1.6, 14.6]);
    // what the crew has carried up here
    k.deco(() => {
      k.group({ at: [-3.4, 0, -12.6] }, () => { k.cyl(1.35, 6.4, { mat: 'bark', top: 'logend', bottom: 'logend', at: [3.2, 1.35, 0], rot: [0, 0, 90], sides: 10 }); k.cyl(1.3, 0.5, { ...flat('#2f4f8f', [-1.5, 2.6, 0]), sides: 10 }); k.cyl(1.2, 0.8, { ...flat(CREAM, [-1.5, 3.1, 0]), r2: 1.5, sides: 10 }); k.box(1.3, 0.12, 0.8, flat('#2f4f8f', [-1.5, 2.6, 1.3])); }); k.sign({ at: [-2.4, 1.4, -11.16], size: [5, 1.7], text: "CAPTAIN'S LOG", fg: '#fff6df', font: 'serif' });
      k.group({ at: [-10.4, 0, -11.4], rot: 150 }, () => { for (const a of [0, 120, 240]) k.tube([[0, 4.4, 0], [1.7 * Math.sin(a * RAD), 0, 1.7 * Math.cos(a * RAD)]], 0.16, { mat: 'wood', straight: true, sides: 4, step: 99 }); k.cyl(0.42, 4, { ...gloss('#e8a94a', [0, 4.7, -1.7], { rot: [80, 0, 0] }), r2: 0.62, sides: 9 }); k.cyl(0.66, 0.4, { ...gloss('#5f6878', [0, 5.4, 2.1], { rot: [80, 0, 0] }), sides: 9 }); }); // he has it trained on the dog
      k.group({ at: [-7, 0, 11.4], rot: 84 }, () => { k.box(3.6, 0.7, 8, { mat: 'picnic', at: [0, 0, 0], round: 0.3 }); k.box(3, 0.9, 1.9, flat('#fffaf0', [0, 0.5, 3], { round: 0.35 })); }); for (const [i, c] of [RED, TEAL, SUNNY, '#a98be0'].entries()) k.box(1.7, 0.16, 2.3, flat(c, [-1.4, i * 0.17, 11.4], { rot: i * 23 })); k.cyl(0.9, 1.5, { ...gloss('#4f8fd0', [-0.6, 0, 13.4]), sides: 11 }); k.cyl(0.96, 0.3, { ...gloss('#c9ced8', [-0.6, 1.5, 13.4]), sides: 11 });
    });
    // a net under the edge, for those who bounced too late: claws hold in it
    k.quad([-15.2, -7.5, -12], [-15.2, -7.5, 12], [-15.05, -0.1, 12], [-15.05, -0.1, -12], { mat: 'net', surf: 'scratch' });
    k.deco(() => { for (const [x, z] of [[-12, -12], [-12, 12], [12, -11]]) k.tube([[x, -1, z], [x * 0.75 + 4, -9, z * 0.62 + 3], [14, -14, 9]], 0.55, { mat: 'wood', straight: true, sides: 7, step: 12.3 }); N.lantern(k, [13.4, 7.8, 1.2], { scale: 0.5, kind: 'paper', color: '#ffb84a' }); N.beachBall(k, [-10, 0, 12], { scale: 0.42 }); });
  });
  S.bunting(k, [deck[0] - 9, deck[1] + 11, deck[2] + 10], [deck[0] + 14, deck[1] + 9, deck[2] - 15], { scale: 0.55, kind: 'cats', colors: [RED, SUNNY, TEAL, CREAM], sag: 2.4 } as object);
  if (!line.length) return; // laundry hangs under the line, high enough for everybody
  const lay = (a: V3, b: V3, items: ('boxers' | 'socks' | 'breton' | 'catJumper' | 'towel' | 'plush' | 'dress')[]) => S.washingLine(k, a, b, { scale: 0.4, items, sag: 0.02, rail: false } as object); lay(line[0], line[1], ['boxers', 'socks']); lay(line[1], line[2], ['breton', 'plush', 'catJumper', 'towel']);
  const e = line[line.length - 1]; k.tube([e, [88.4, 6.2, 138], [87.6, 11.6, 127]], 0.12, { mat: 'chalk', sides: 5, solid: false, step: 2 }); k.cyl(0.55, 13, { mat: 'wood', at: [87.6, -0.5, 126.6], sides: 8 }); k.box(6, 0.6, 0.6, { mat: 'wood', at: [87.6, 11.2, 126.6], rot: 80 });
}

// ---------------------------------------------------------------------------------------------- shed, gates, notices

export function shedDoor(k: TrackKit, shed: V3): void {
  k.group({ at: [shed[0], 0, shed[2] - 21], rot: 180 }, () => { k.deco(() => { k.box(11, 9, 0.6, { mat: 'wood', at: [0, 0, 0.2] }); for (const s of [-1, 1]) { k.box(5, 8.4, 0.4, flat('#5a9a94', [s * 2.6, 0, 0.6])); k.tube([[s * 0.5, 0.8, 0.8], [s * 4.7, 7.4, 0.8]], 0.35, { ...flat(CREAM), straight: true, sides: 4, step: 99 }); k.box(5, 0.7, 0.3, flat(CREAM, [s * 2.6, 0.4, 0.9])); k.box(5, 0.7, 0.3, flat(CREAM, [s * 2.6, 7.2, 0.9])); } N.birdhouse(k, [-9.4, 7, 0.6], { pole: false, scale: 0.6, color: RED }); N.rake(k, [9.6, 0, 0.9], { scale: 0.62, seed: 1, rot: [-6, 0, 0], kind: 'spade' }); N.flowerPot(k, [-8.4, 0, 2], { scale: 1, plant: 'fern' }); N.flowerPot(k, [-11, 0, 2.2], { scale: 0.8, plant: 'daisy' }); }); k.box(9, 2.6, 0.3, { mat: 'cap', at: [0, 10.2, 0.5], solid: false }); k.sign({ at: [0, 11.5, 0.7], size: [8.4, 2.2], text: 'NO DOGS HERE EITHER', fg: '#7a3b2e', font: 'hand' }); });
  k.group({ at: [shed[0] - 14, 0, shed[2] - 9], rot: -90 }, () => k.deco(() => { k.box(9, 5.8, 0.6, flat(CREAM, [0, 3.4, 0.1])); k.box(7.8, 4.6, 0.7, { mat: 'indoors', at: [0, 4, 0.15] }); k.box(0.5, 4.6, 0.9, flat(CREAM, [0, 4, 0.2])); k.box(7.8, 0.5, 0.9, flat(CREAM, [0, 6.1, 0.2])); S.flowerBox(k, [0, 1.6, 0.4], { scale: 0.7 }); }));
}

/** Gates where the fence is open: go on, hop. And the notice everybody in the street has had an opinion about. */
export function gates(k: TrackKit): void {
  const gate = (x: number, z: number, rot: number) => k.group({ at: [x, ground(x, z), z], rot }, () => { N.picketFence(k, [0, 0, 0], { len: 13, h: 7, color: '#fff3dc' }); for (const s of [-1, 1]) k.box(1.4, 8.6, 1.4, { mat: 'post', at: [s * 7, -0.4, 0], solid: false }); }); gate(-52.5, 250, 180); gate(167, 104.5, -90);
  k.group({ at: [165.9, 3.6, 66.5], rot: [0, -90, 0] }, () => { k.deco(() => { k.box(17, 9.4, 0.5, { mat: 'cap', at: [0, -2.4, 0], rot: [0, 0, -2] }); for (const s of [-1, 1]) k.cyl(0.35, 0.3, { ...gloss('#8a8296', [s * 7.6, 5.8 - s * 0.26, 0.2]), rot: [90, 0, 0], sides: 8 }); k.box(6.4, 0.5, 0.2, { ...flat(RED, [-4.2, 0.35, 0.5], { rot: [0, 0, 6] }) }); }); k.sign({ at: [0, 4.4, 0.3], rot: [0, 0, -2], size: [15.4, 3], text: 'BEWARE OF THE', fg: '#4a3048', font: 'serif' }); k.sign({ at: [-4.2, 0.6, 0.32], rot: [0, 0, -2], size: [6.4, 3.6], text: 'DOG', fg: '#4a3048', font: 'serif' }); k.sign({ at: [3.9, 0.2, 0.34], rot: [0, 0, 7], size: [8, 4.4], text: 'CATS', fg: RED, font: 'hand' }); });
}

/** Arrows where a bend hides what comes next, the railway station at the oak, and the small belongings of the dog. */
export function signposts(k: TrackKit, back = false): void {
  const turn = (at: V3, rot: number, icon: 'arrowL' | 'arrowR') => k.group({ at, rot }, () => { k.box(15.4, 4.8, 0.4, { mat: 'cap', solid: false }); for (const s of [-1, 0, 1]) k.sign({ at: [s * 4.7, 2.4, 0.24], size: [4, 3.4], icon, fg: RED }); });
  if (!back) { turn([-195.4, 2.4, 19], 90, 'arrowL'); turn([-173.6, 5.4, 225.2], 126.4, 'arrowL'); turn([143.2, 8.2, 17.4], -15, 'arrowL');
  const b = off(775, 12.4), y = ground(b[0], b[2]); k.group({ at: [b[0], y, b[2]], rot: at(752).yaw + 180 }, () => { for (const s of [-3.4, 3.4]) k.cyl(0.35, 7.4, { mat: 'wood', at: [s, -0.6, 0], sides: 7, solid: false }); slab(k, 10, 2.7, 0.4, { ...flat('#3f6fc0', [0, 4, 0.3]), solid: false }); k.box(9.4, 2.1, 0.44, { ...flat(CREAM, [0, 4.3, 0.32]), solid: false }); k.sign({ at: [-0.7, 5.35, 0.58], size: [7.6, 1.7], text: 'BRANCH LINE', fg: '#2f4f8f', font: 'display' }); k.sign({ at: [3.8, 5.35, 0.58], size: [1.7, 1.7], icon: 'arrowR', fg: RED }); });
  }
  // a tap on the house, a hose to the sprinkler, a puddle nobody owns up to
  k.tube([[8, 1.4, 41], [6, 0.3, 44], [0, 0.3, 50], [-8, 0.3, 45.6], [-13, 0.3, 53], [-17.4, 0.4, 59.4]], 0.34, { mat: 'gloss', tint: '#4fae62', sides: 6, solid: false, step: 1.7 });
  // supper and dessert
  k.lathe([[2.3, 0], [3.1, 0], [2.6, 1.7], [2.2, 1.7], [1.9, 0.7], [0, 0.7]], { ...gloss('#4f8fd0', [83.4, 0, 103]), sides: 20 }); k.deco(() => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.42 * Math.sqrt(i); k.ball(0.42, { ...flat(i % 3 ? '#a8683c' : '#c4844e', [83.4 + r * Math.sin(a), 1.5 + 0.5 * (1 - r / 1.8), 103 + r * Math.cos(a)]), seg: 6 }); } });
  k.group({ at: [83, 0.75, 121.4], rot: 35 }, () => { k.cyl(0.62, 4.4, { ...flat(CREAM, [-2.2, 0, 0], { rot: [0, 0, -90] }), sides: 9 }); for (const s of [-1, 1]) for (const e of [-1, 1]) k.ball(0.95, { ...flat(CREAM, [s * 2.5, 0, e * 0.72]), seg: 10 }); });
}

/** Flower borders along the last two bends: lavender in front, everything else behind it, all of it low enough to see over. */
export function borders(k: TrackKit): void {
  for (const [a, b, side] of [[907, 943, -1], [1014, 1050, 1]]) {
    const P = Array.from({ length: 7 }, (_, i): V3 => { const p = off(a + ((b - a) * i) / 6, side * 13.4); return [p[0], ground(p[0], p[2]) + 0.12, p[2]]; }); k.road(P.map((p, i) => ({ p, w: i % 6 ? 2.3 : 1.2 })), { mat: 'soil', thick: 0.5 });
    k.deco(() => { for (let i = 0, n = Math.floor((b - a) / 1.9); i < n; i++) { const s = a + 1.4 + i * 1.9, at2 = (r: number): V3 => { const p = off(s, side * r); return [p[0], ground(p[0], p[2]) + 0.1, p[2]]; }, o = { seed: i % 3, rot: i * 67, scale: 0.36 }; if (i % 2) N.lavender(k, at2(12.1), { len: 4, scale: 0.42, seed: i % 3, rot: at(s).yaw + 90 }); const q = at2(13.9 + 0.5 * Math.sin(i * 2.1)); [() => N.tulip(k, q, { ...o, color: '#ff7f92' }), () => N.daisy(k, q, o), () => N.poppy(k, q, { ...o, color: RED }), () => N.tulip(k, q, { ...o, color: SUNNY }), () => N.roseBush(k, q, { ...o, scale: 0.3 })][i % 5](); } });
  }
}
