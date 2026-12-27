// CIRQUE DU SOMMEIL, part 5: outside at the back. A mattress for cannonballs, and the magician, who saws one assistant into two. Both of them feel fine, and one of them has never been so fast.
import { Quaternion, Vector3 } from 'three';
import type { CatLook, Hex, MotionContext, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { CATHEAD, FISH, HEART, STAR } from '../props/home.ts';
import { arc, CREAM, GOLD, HAT2, INK, LANDING, NAVY, P, PINK, PLUM, RAD, RED, STAGE, TEAL, W, WHITE } from './circus_plan.ts';

/** The ringmaster's brother. They share a tailor, but not the colour. */
export const MAGICIAN: CatLook = {
  size: 1.08, chonk: 0.9, legs: 1.12, head: 1.02, ears: 1.1, earFold: 0, snout: 1, tail: 1.1, tailFluff: 0.8, fluff: 0.15, coat: { pattern: 'tuxedo', base: '#4a4468', second: '#fff8ee', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#8dffb0' }, nose: '#ff9fb4', accessory: 'ringmaster', accessoryColor: '#6a3fc0', accessoryColor2: '#ffd23f',
};
const UP = new Vector3(0, 1, 0), tip = new Quaternion(), XAXIS = new Vector3(1, 0, 0);

/** A top hat as big as a house, on its side: the brim stands across the road, the crown lies behind it. `rot` = the way one runs into it; over the brim of one that is a way in nobody flies. */
export function topHat(k: TrackKit, at: V3, rot: number, o: { r?: number; band?: Hex; way?: 'in' | 'out' } = {}): void {
  const r = o.r ?? 6.6, y = 6; k.group({ at: [at[0], y, at[2]], rot: [0, rot, 0] }, () => { k.deco(() => k.group({ rot: [90, 0, 0] }, () => {
    k.lathe([[r, -0.4], [r + 3.4, -1.2], [r + 5.6, -0.3], [r + 5.9, 0.4], [r + 5.5, 0.9], [r + 3.4, 0.3], [r + 1, 1.2]], P('gloss', '#3a2f58', { sides: 44 })); k.lathe([[r + 1, 1.1], [r + 0.8, 4.6]], P('gloss', o.band ?? RED, { sides: 44 })); k.lathe([[r + 0.8, 4.6], [r + 0.6, 9], [r + 1.5, 17], [r + 1.4, 17.8], [0, 18]], P('gloss', '#3a2f58', { sides: 44 })); k.lathe([[r - 0.4, 3], [r, -0.4]], P('sheen', '#c21f3f', { sides: 44 })); k.torus(r + 1, 0.22, P('gloss', GOLD, { at: [0, 4.7, 0], seg: 44, sides: 6 }));
  })); });
  const c = Math.cos(rot * RAD), s = Math.sin(rot * RAD); for (const q of [-1, 1]) k.blocker(1.6, 12, 18, { at: [at[0] + c * q * (r + 1.2) + s * 9.5, 0, at[2] - s * q * (r + 1.2) + c * 9.5], rot });
  if (o.way !== 'out') k.blocker(2 * r + 4, 12, 1, { at: [at[0] + s * 1.6, y + r - 0.6, at[2] + c * 1.6], rot });
}

const SUITS: [[number, number][], Hex][] = [[HEART, RED], [FISH, INK], [CATHEAD, INK], [STAR, RED]];
/** Giant playing cards, dealt along both sides of the stage. */
export function cards(k: TrackKit): void {
  SUITS.forEach(([s, c], i) => k.prop(`card${i}`, () => { k.box(4.6, 6.6, 0.3, P('gloss', WHITE, { round: 0.14 })); k.extrude(s.map(([a, b]): [number, number] => [a * 1.35, b * 1.35 + 3.3]), 0.1, P('paint', c, { at: [0, 0, 0.2] })); for (const q of [-1, 1]) k.extrude(s.map(([a, b]): [number, number] => [a * 0.42 + q * 1.6, b * 0.42 + 3.3 - q * 2.5]), 0.1, P('paint', c, { at: [0, 0, 0.2] })); k.box(4.1, 6.1, 0.02, P('dotty', PLUM, { at: [0, 0.25, -0.17] })); }));
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 78 + i * 6; k.place(`card${(i * 3 + (q > 0 ? 1 : 0)) % 4}`, { at: [STAGE.x + q * (W + 3.4), 0, z], rot: [-4, -q * 90 + ((i * 37) % 13) - 6, ((i * 53) % 11) - 5], solid: false }); }
  for (const q of [-1, 1]) k.blocker(0.8, 8, 56, { at: [STAGE.x + q * (W + 4), 0, 72], surf: 'slick' });
}

/** Half a box with half a cat in it, who wears it like a coat: legs and all. `q` = +1: the half with the head. Local +z = away from the cut. */
export function halfBox(k: TrackKit, q: number, act: 'run' | 'talk' | 'sleep' = 'run'): void {
  const L = 9.4, H = 7, D = 7.6, skirt = 5.4, y = 0.5, hem = 3;
  k.deco(() => {
    for (const s of [-1, 1]) { k.box(0.5, H, skirt, P('gloss', PLUM, { at: [s * D / 2, y, skirt / 2] })); k.box(0.5, H + y - hem, L - skirt, P('gloss', PLUM, { at: [s * D / 2, hem, (L + skirt) / 2] })); k.box(0.8, 0.7, L + 0.12, P('gloss', GOLD, { at: [s * D / 2, H - 0.2, L / 2] })); k.box(0.84, H + y - hem, 0.8, P('gloss', GOLD, { at: [s * D / 2, hem - 0.06, L] })); k.box(0.8, 0.7, skirt + 0.12, P('gloss', GOLD, { at: [s * D / 2, y - 0.06, skirt / 2] })); for (let i = 0; i < 2; i++) k.extrude(STAR.map(([u, v]): [number, number] => [u * 1.25, v * 1.25]), 0.24, P('gloss', i ? CREAM : GOLD, { at: [s * (D / 2 + 0.3), 4.6, 2.4 + i * 4], rot: [0, 90, i * 20] })); }
    k.box(D + 0.8, 0.6, L + 0.6, P('gloss', '#6f4fb4', { at: [0, H + y, L / 2] })); k.box(D + 0.8, 0.9, 0.8, P('gloss', GOLD, { at: [0, H - 0.3, L] }));
    // where the saw went through: pink, with a heart, and nothing else at all
    k.box(D - 0.5, H, 0.4, P('gloss', '#ff9fc0', { at: [0, y, 0.16] })); k.extrude(HEART.map(([u, v]): [number, number] => [u * 1.9, v * 1.9]), 0.1, P('paint', RED, { at: [0, y + H / 2, -0.06], rot: 180 }));
  });
  k.star(q > 0 ? 'front' : 'rear', 'patches', { at: [0, 0, L - 1.2], rot: q > 0 ? 0 : 180, scale: 3.3, act, mood: 'happy' });
}

/** Matinee: just sawn, both halves waiting for the applause. After that nobody can keep them on the stage; for the gala they come back and take a bow. */
export function sawnInHalf(k: TrackKit): void {
  const bow = (c: MotionContext): number => ease(3, 7, c.finalT), loose = (c: MotionContext): number => (c.leaderLap >= 2 ? 1 - bow(c) : 0);
  for (const q of [1, -1]) k.mover(q > 0 ? 'halfFront' : 'halfRear', {
    solid: false, build: () => halfBox(k, q),
    motion: (t, p, r, c) => { const u = loose(c), a = t * (q > 0 ? 0.62 : 0.79), hop = Math.abs(Math.sin(t * 9 + q)) * 0.5 * u, x = STAGE.x + q * (W + 2.6 + u * 5.4), dx = Math.cos(a) * 2 * u, dz = Math.sin(a) * 21 * u; p.set(x + dx, hop, STAGE.box + 5 + dz); const run = Math.atan2(-Math.sin(a) * 2, Math.cos(a) * 21); r.setFromAxisAngle(UP, u > 0.5 ? run + (q > 0 ? 0 : Math.PI) : q * 150 * RAD); if (bow(c) > 0.5) r.multiply(tip.setFromAxisAngle(XAXIS, 0.13 * (1 + Math.sin(t * 2.4)))); },
  });
  // the saw, on its way to lunch
  k.mover('saw', { solid: false, motion: (t, p, r) => { p.set(STAGE.x + Math.sin(t * 1.5) * 3.4, 15.6 + Math.sin(t * 3) * 0.3, STAGE.box); r.identity(); }, build: () => {
    const teeth: [number, number][] = [[-12, 0.4]]; for (let i = 0; i < 16; i++) teeth.push([-12 + i * 1.4, -1.1], [-11.3 + i * 1.4, 0]); teeth.push([11, 0], [11, 3.6], [-12, 2.2]); k.extrude(teeth, 0.3, P('gloss', '#d5dfea')); k.extrude([[10.6, -0.8], [14.6, -0.4], [15.6, 2.4], [14, 4.8], [10.6, 4.2]], 0.9, P('gloss', ORANGEWOOD, { holes: [[[12, 0.8], [13.6, 1], [14, 2.4], [13.2, 3.4], [12, 3.2]]] }));
  } });
  k.star('magician', MAGICIAN, { at: [STAGE.x, 18.3, STAGE.hat + 0.2], rot: 180, scale: 3.4, act: (_t, c) => (c.finalT > 3 ? 'bow' : 'shout') });
}
const ORANGEWOOD: Hex = '#e08a3c';

/** Two columns, a curtain swept aside, and the name of the act. One runs in under it. */
export function proscenium(k: TrackKit, name = 'THE GREAT PURRSTO', motto = 'saws one cat into two happy cats', /** the way it looks: 180 = north */ rot = 180, /** width of the name */ wide = 27): void {
  const z = 42, x = STAGE.x, f = rot ? -1 : 1; k.group({ at: [x, 0, z], rot }, () => k.deco(() => {
    for (const q of [-1, 1]) { k.box(3.4, 19, 3, P('gloss', PLUM, { at: [q * 14, 0, 0] })); k.box(4.4, 1.4, 4, P('gloss', GOLD, { at: [q * 14, 19, 0] })); k.box(4.4, 1.4, 4, P('gloss', GOLD, { at: [q * 14, 0, 0] })); k.ball(1.9, P('gloss', GOLD, { at: [q * 14, 22, 0], seg: 14 })); k.cloth([q * 12.3, 17.6, 0], [q * 3, 17.4, 0], [q * 10.8, 6, 0], [q * 12.3, 0.6, 0], { mat: 'sheen', tint: '#3e6fd6', folds: 3, wave: 0.6, seg: 12 }); }
    k.box(31, 5.4, 2, P('gloss', PLUM, { at: [0, 17.4, 0.4] })); for (let i = 0; i < 15; i++) k.ball(0.4, P('glow', '#ffe9a0', { at: [-14 + i * 2, 17.9, 1.6], seg: 6 }));
  }));
  k.sign({ at: [x, 20.6, z + f * 1.5], rot, size: [wide, 3], text: name, font: 'display', fg: '#ffe08a', glow: 0.5 });
  k.sign({ at: [x, 15.2, z + f * 1.6], rot, size: [17, 1.7], text: motto, font: 'hand', fg: INK, bg: CREAM, shape: 'round' });
}

/** Where the cannonballs come down. */
function landing(k: TrackKit): void {
  const [x] = LANDING; k.box(26, 0.7, 19, { mat: 'mattress', at: [x + 3, -0.62, 0], surf: 'road' });
  k.group({ at: [x + 33, 1.6, -27], rot: -52, scale: 1.25 /* clear of the way that comes out from under the seats */ }, () => { k.box(13, 5.4, 0.5, P('gloss', WHITE, { at: [0, 2.4, 0], solid: false })); for (const q of [-5, 5]) k.box(0.7, 3, 0.7, P('gloss', RED, { at: [q, 0, 0], solid: false })); k.sign({ at: [0, 6.2, 0.3], size: [12, 2], text: 'CATS LANDED TODAY', font: 'display', fg: RED }); k.sign({ at: [0, 4, 0.3], size: [12, 2.4], text: '412 ON THEIR FEET', font: 'display', fg: INK }); });
  k.prop('bale', () => { k.box(4.4, 2.6, 2.8, P('hay', undefined, { round: 0.3 })); for (const q of [-1.2, 1.2]) k.box(0.16, 2.7, 2.9, P('paint', '#c4543a', { at: [q, -0.02, 0] })); });
  for (const q of arc(STAGE.bend.at, STAGE.bend.r + W + 3, 146, 98, 0, 0, 7)) { const yaw = Math.atan2(q.p[0] - STAGE.bend.at[0], q.p[2] - STAGE.bend.at[1]) / RAD; k.place('bale', { at: q.p, rot: yaw }); if (q.p[0] > 236) k.place('bale', { at: [q.p[0], 2.6, q.p[2]], rot: yaw + 9, scale: 0.94 }); k.spectator([q.p[0], q.p[0] > 236 ? 5 : 2.6, q.p[2]], yaw + 180, { pose: k.rng.pick(['wave', 'sit', 'wave', 'sleep'] as const) }); }
}

export function backLot(k: TrackKit): void {
  k.box(60, 0.5, 78, { mat: 'boards', at: [STAGE.x, -0.48, 78] }); landing(k); proscenium(k); cards(k); sawnInHalf(k); topHat(k, [STAGE.x, 0, STAGE.hat], 0); topHat(k, HAT2, 180, { band: TEAL, way: 'out' });
  // the only part of the audience that is awake: they want to know how it is done
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const at: V3 = [STAGE.x + q * 25 + (i % 2) * q * 3, 0, 48 + i * 7.6]; k.place('bale', { at, rot: q * 90 }); k.spectator([at[0], 2.6, at[2] + 0.9], -q * 90, { pose: i % 3 ? 'sit' : 'wave' }); if (i % 2) k.spectator([at[0], 2.6, at[2] - 1.1], -q * 90, { pose: 'sit' }); }
  k.sign({ at: [STAGE.x, 14.6, STAGE.hat - 1.2], rot: 180, size: [12, 2.4], text: 'NOTHING IN HERE', font: 'display', fg: INK, bg: CREAM, shape: 'round' });
  k.sign({ at: [STAGE.x - 15, 7.6, 45.4], rot: 180, size: [5.4, 1.8], text: 'both halves\nget paid', font: 'hand', fg: INK, bg: PINK, shape: 'round' }); k.light([STAGE.x, 12, STAGE.box], '#ffd9a0', { radius: 30, intensity: 0.8 });
}
