// WALKIES, the new road: the scratching post, the big slide, the mud, the pond and the way round it, the step up to the patio.
import type { V3 } from '../../core/types.ts';
import { sweep, curve } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { MUD } from './garden.ts';
import { legs } from './garden_perches.ts';
import { BLUE, CREAM, RED, SUNNY, TERRA, flat, gloss } from './garden_looks.ts';
import { ground, off, way } from './garden_plan.ts';
import { BLANKET, BRIDGE, DRIFTS, POND, POST, ROUND, SLIPPERY, fromPost } from './garden_back_plan.ts';
import type { Strip } from './garden_back_plan.ts';
import { notice } from './garden_things.ts';

/** A slide with red cheeks. `arrows` run down it. */
export function slide(k: TrackKit, P: Strip, o: { left?: [number, number]; right?: [number, number] } = {}): void {
  k.road(P, { mat: 'slide', side: 'gloss', thick: 0.5 }); const F = curve(P, { step: 1.5 }), L = F[F.length - 1].s;
  for (const [s, gap] of [[1, o.right], [-1, o.left]] as const) for (const [a, b] of gap ? [[0, gap[0] * L], [gap[1] * L, L]] : [[0, L]]) { const part = F.filter((f) => f.s >= a - 0.01 && f.s <= b + 0.01); if (part.length > 1) k.add(sweep(part, (f) => { const h = 1.1 * Math.min(1, 0.05 + (f.s - part[0].s) / 1.5); return [[s * f.w - 0.25, -0.3], [s * f.w - 0.25, h], [s * f.w + 0.25, h], [s * f.w + 0.25, -0.3]]; }, { smooth: false }), { mat: 'gloss', tint: RED, surf: 'slick' }); }
}

/** As high as the treehouse, and the only door it has. Everybody but one can use it. */
export function post(k: TrackKit): void {
  const { h, w, d } = POST; k.group({ at: fromPost(0, 0), rot: POST.yaw }, () => {
    k.box(w, h, d, { mat: 'sisal', top: 'carpet', at: [0, 0, d / 2] }); k.box(w + 9, 1, 12, { mat: 'carpet', at: [0, -0.62, 3.4], round: 0.4 });
    k.deco(() => { for (const s of [-1, 1]) { k.cyl(0.8, h + 0.1, { mat: 'post', at: [s * (w / 2), 0, 0.5], sides: 9 }); k.ball(1.25, { mat: 'post', at: [s * (w / 2), h + 0.9, 0.5], seg: 10 }); } for (const y of [0.9, h - 0.6]) k.box(w + 0.8, 1, 0.5, { mat: 'carpet', at: [0, y - 0.5, -0.05] }); });
    // arrows that somebody has scratched into it, and what hangs from it
    for (const y of [6, 11, 16]) k.sign({ at: [0, y, -0.12], rot: 180, size: [5, 4.4], icon: 'arrowU', fg: '#7a4a2a' });
    k.deco(() => { k.tube([[w / 2 + 2.6, h - 3, 1], [w / 2 + 0.6, h - 1.4, 1]], 0.22, { mat: 'wood', straight: true, sides: 5 }); }); k.mover('bobble', { solid: false, motion: (t, p, q) => { p.set(...fromPost(1, h - 3, w / 2 + 2.6)); q.set(Math.sin(0.12 * Math.sin(t * 1.9)), 0, Math.sin(0.09 * Math.sin(t * 2.6)), 1).normalize(); }, build: () => { k.cyl(0.09, 6, { mat: 'chalk', at: [0, -6, 0], sides: 4 }); k.ball(1.3, { ...gloss('#ff7fb0', [0, -7, 0]), seg: 12 }); } });
  });
  k.road(BRIDGE, { mat: 'deck', side: 'cap', thick: 0.5 }); k.deco(() => { for (const s of [-1, 1]) { const F = curve(BRIDGE, { step: 3 }); k.tube(F.map((f): V3 => [f.pos.x + f.right.x * s * f.w, f.pos.y + 2.2, f.pos.z + f.right.z * s * f.w]), 0.16, { mat: 'chalk', sides: 5 }); F.forEach((f, i) => { if (i % 2 === 0) k.cyl(0.2, 2.4, { mat: 'post', at: [f.pos.x + f.right.x * s * f.w, f.pos.y - 0.2, f.pos.z + f.right.z * s * f.w], sides: 5 }); }); } });
  k.sweep(BRIDGE, (f) => [[-f.w, 0], [-f.w, 2.2]], { mat: '', only: 'collision', surf: 'slick' }); k.sweep(BRIDGE, (f) => [[f.w, 2.2], [f.w, 0]], { mat: '', only: 'collision', surf: 'slick' });
  // the house rules hang beside it, at the height of whom they concern
  notice(k, { at: fromPost(-1.6, 0, 13), rot: POST.yaw + 172, w: 9.6, posts: 5.4, tilt: 2, lines: [['NO DOGS', 2, RED, 'display'], ['(he can read this.', 1], ['he sulks.)', 1]] });
}

/** Seen from this side the cold frames are walls. Somebody has leant a board against each: the slow half of the way up. The other half is what he has dug out of them, tipped against the wood: whoever leaps too late runs up that. */
export function planks(k: TrackKit): void {
  for (const [s, right] of [[589, 4], [545, -4]] as const) {
    k.road([{ p: off(s + 31, right, 0.02), w: 3.4 }, { p: off(s + 24, right, 2.1), w: 3.4 }, { p: off(s + 20.2, right, 3.12), w: 3.4 }, { p: off(s + 18, right, 3), w: 3.4 }], { mat: 'deck', side: 'cap', thick: 0.4 });
    const H = ([[27.6, -0.25], [25.6, 0.75], [23, 2.1], [21.2, 2.95], [20.3, 3.14], [19.4, 2.9]] as const).map(([d, up]) => ({ p: off(s + d, -right, up) })), low = off(s + 24, 0)[1];
    k.sweep(H, (f) => { const h = f.pos.y - low + 0.5; return [[-5 - 0.25 * h, -h], [-4.4, -0.32], [-2.2, 0], [2.2, 0], [4.4, -0.32], [5 + 0.25 * h, -h]]; }, { mat: 'soil', step: 1 });
  }
}

/** From the deck into the yard in one go. */
export function chute(k: TrackKit): void { slide(k, SLIPPERY, { right: [0.33, 0.66] }); legs(k, SLIPPERY, [1, 2, 4], 0.5); }

/** The road round the paddling pool after bath night: what came out of the pool with him is still here. */
export function mud(k: TrackKit): void {
  const P = way(MUD[0] - 5, MUD[1] + 3), bog: Strip = P.map(({ p, w }, i) => ({ p: [p[0], ground(p[0], p[2]) + 0.42, p[2]], w: w + 1.4 + 1.2 * Math.sin(i * 1.7) })), F = curve(bog, { step: 3 });
  k.add(sweep(F, (f) => [[-f.w, 0], [f.w, 0]]), { mat: 'mud', solid: false });
  // it holds everybody by the paws: a little against us, piece by piece round the bend. Near its ends our own road shares the ground with it, and stays firm
  for (let i = 0; i < F.length - 1; i += 4) { if (F[i].s < 16 || F[i].s > F[F.length - 1].s - 26) continue; const part = F.slice(i, i + 5), { tan } = part[part.length >> 1]; k.add(sweep(part, (f) => [[-f.w, 0], [f.w, 0]]), { mat: 'mud', only: 'collision', surf: { type: 'rough', foot: 'dirt', push: [tan.x * 7, 0, tan.z * 7] } }); }
  // what is left of the bath stands in drifts, first on one side, then on the other
  for (const [s, right] of DRIFTS) { const [x, , z] = off(s, right); k.ball(4.6, { mat: 'foam', at: [x, ground(x, z), z], scale: [1, 0.8, 1], seg: 14, surf: 'slick' }); k.deco(() => { for (let i = 0; i < 7; i++) k.ball(1.6 + 0.9 * ((i * 0.618) % 1), { mat: 'foam', at: [x + 3.8 * Math.sin(i * 0.9), ground(x, z) + 0.5 + 0.5 * i, z + 3.8 * Math.cos(i * 0.9)], seg: 9 }); }); }
  // foam, his footprints as wide as we are long, and a warning that comes too late
  k.deco(() => { for (let i = 0; i < 26; i++) { const q = P[Math.floor((0.2 + 0.58 * ((i * 0.618) % 1)) * P.length)], a = i * 2.4, r = 3 + 6 * ((i * 0.37) % 1), x = q.p[0] + r * Math.cos(a), z = q.p[2] + r * Math.sin(a); k.ball(0.7 + 0.9 * ((i * 0.73) % 1), { mat: 'foam', at: [x, ground(x, z) + 0.3, z], squash: 0.7, seg: 8 }); } });
  P.forEach((q, i) => { if (i % 2 && i > P.length * 0.18 && i < P.length * 0.8) k.sign({ at: [q.p[0] + (i % 4 < 2 ? 2.6 : -2.6), ground(q.p[0], q.p[2]) + 0.5, q.p[2]], rot: [-90, i * 23, 0], size: [5, 5], icon: 'paw', fg: '#4f3324' }); });
  notice(k, { at: [-90.6, 0, 71.4], rot: 222, w: 9.4, posts: 2.2, tilt: -3, lines: [['BATH NIGHT', 1.6, BLUE, 'display'], ['he lost. so did the', 1], ['bathroom.', 1]] });
}

/** An oval pond with a rim of stones, reeds and lilies. One can wade through it. One will not enjoy it. */
export function pond(k: TrackKit): void {
  const { at: [x, z], a, b } = POND, on = (u: number, r: number, y: number): V3 => [x + a * r * Math.sin(u), y, z + b * r * Math.cos(u)], ring = Array.from({ length: 40 }, (_, i) => (i / 40) * 2 * Math.PI);
  k.cyl(1, 0.5, { mat: 'lake', at: [x, 0.05, z], scale: [a, 1, b], sides: 48 }); k.road(ring.map((u) => ({ p: on(u, 1.02, 0.36), w: 1.5 })), { mat: 'soil', dome: 0.3, thick: 0.6, closed: true, step: 3 });
  k.deco(() => { for (const [i, u] of ring.entries()) { const r = 1.02 + 0.03 * Math.sin(i * 2.7); k.ball(1.3 + 0.5 * Math.sin(i * 1.9), { mat: 'pebble', at: on(u, r, 0.4), scale: [1.3, 0.62, 1], seg: 8 }); }
    for (let i = 0; i < 9; i++) { const p = on(i * 2.1, 0.3 + 0.5 * ((i * 0.618) % 1), 0.6); if (Math.abs((p[0] + 52) * 0.42 + (p[2] - 72.6) * 0.9) < 9) continue; k.cyl(1.9 + 0.5 * Math.sin(i), 0.12, { ...flat('#3f9a62', p), sides: 12 }); if (i % 2) k.lathe([[0.2, 0], [1.1, 0.5], [0.9, 1.1], [0.2, 0.6]], { ...flat(i % 4 === 1 ? '#ffc4dc' : CREAM, [p[0], p[1] + 0.1, p[2]]), sides: 8 }); }
    for (const [u0, n] of [[0.4, 9], [5.6, 8], [3.7, 6]] as const) for (let i = 0; i < n; i++) { const p = on(u0 + i * 0.05, 0.97 + 0.05 * (i % 3), 0.3), h = 5 + 2.4 * ((i * 0.618) % 1); k.cyl(0.14, h, { ...flat('#5f9a4a', p, { rot: [4 - (i % 5) * 2, i * 50, 0] }), sides: 4 }); if (i % 2) k.cyl(0.42, 1.8, { ...flat('#7a4a30', [p[0], p[1] + h - 0.6, p[2]]), sides: 7 }); } });
}

const BOXES: Strip = ([[-57, 23.6], [-46, 16.8], [-37, 12.4], [-24, 10.6], [-9, 10.7], [8.4, 11.3]] as const).map(([x, z]) => ({ p: [x, 0, z], w: 1 }));
const ROW: Strip = ([[8.6, 10.6], [22, 11], [36, 11.4]] as const).map(([x, z]) => ({ p: [x, 5, z], w: 1 }));
/** Mown out of the lawn this afternoon, because the old road is not what it was. */
export function lawnRoad(k: TrackKit): void {
  k.road(BLANKET, { mat: 'blanket', thick: 0.3, side: 'blanket' }); k.sign({ at: [-16.4, 0.27, 43], rot: [-90, 338, 0], size: [6.4, 3], text: 'MINE', fg: '#fff3df', font: 'hand' });
  k.road(ROUND, { mat: 'mown', thick: 0.6, curb: 'chalk', curbH: 0.06, curbW: 0.9, step: 2 });
  // whoever comes out of the last bend too fast meets a row of flower boxes and not the paddling pool
  k.sweep(BOXES, (): [number, number][] => [[-0.9, -0.5], [-0.9, 2.4], [0.9, 2.4], [0.9, -0.5]], { mat: 'wood', surf: 'slick', step: 4 }); k.sweep(BOXES, (): [number, number][] => [[-0.9, 0], [-0.9, 17], [0.95, 17], [0.95, 0]], { mat: '', only: 'collision', surf: 'slick', step: 4 });
  k.deco(() => { for (let i = 0; i < 15; i++) { const x = -35 + i * 3, z = x < -24 ? 12 : x < -6 ? 10.7 : 11.1, tint = ['#ff7f9f', '#ffd45a', '#c58aff'][i % 3]; k.ball(1.1, { ...flat('#3f8a55', [x, 2.7, z]), seg: 7 }); k.ball(0.62, { ...flat(tint, [x + 0.5, 3.6, z + 0.5]), seg: 7 }); k.ball(0.5, { ...flat(tint, [x - 0.6, 3.4, z - 0.2]), seg: 6 }); } });
  // and up there more of them, or one lands among the deck chairs and runs along the house past the finish
  k.sweep(ROW, (): [number, number][] => [[-0.9, -0.2], [-0.9, 1.9], [0.9, 1.9], [0.9, -0.2]], { mat: 'cap', surf: 'slick', step: 4 }); k.sweep(ROW, (): [number, number][] => [[-0.9, 0], [-0.9, 12], [0.95, 12], [0.95, 0]], { mat: '', only: 'collision', surf: 'slick', step: 4 }); k.deco(() => { for (let i = 0; i < 9; i++) { const x = 10 + i * 3, z = 10.7 + i * 0.09; k.ball(1.05, { ...flat('#3f8a55', [x, 7.1, z]), seg: 7 }); k.ball(0.6, { ...flat(['#ffd45a', '#ff7f9f', '#c58aff'][i % 3], [x + 0.4, 8, z + 0.4]), seg: 7 }); } });
  // garden torches on the outside of the bend: the light goes round with the road
  const F = curve(ROUND, { step: 2 }); for (const s of [58, 84, 110, 136, 162, 188]) { const f = F[Math.round(s / 2)], x = f.pos.x + f.right.x * 11, z = f.pos.z + f.right.z * 11; torch(k, [x, ground(x, z), z]); }
}
export function torch(k: TrackKit, [x, y, z]: V3): void { k.deco(() => { k.cyl(0.3, 6.4, { mat: 'wood', at: [x, y, z], sides: 6 }); k.lathe([[0.5, 6], [1, 6.6], [1, 7.6], [0.7, 7.8]], { ...flat(TERRA, [x, y, z]), sides: 8 }); k.cone(0.72, 2.2, { mat: 'flame', at: [x, y + 7.5, z], sides: 7 }); }); k.light([x, y + 8.6, z], '#ffb35a', { intensity: 1.1, radius: 24, flicker: 'candle' }); }

/** A sun lounger's mattress in front of the patio: five up, no stairs. */
export function step(k: TrackKit): void {
  const P: Strip = [{ p: [-8.6, 0.1, 22], w: 10.2 }, { p: [-6.4, 0.95, 22], w: 10.4 }, { p: [-2, 1.4, 22], w: 10.4 }, { p: [4, 1.5, 22], w: 10.4 }, { p: [7.6, 1.2, 22], w: 10.2 }]; k.road(P, { mat: 'mattress', thick: 1.2, side: 'mattress', surf: { type: 'bounce', power: 31, foot: 'cloth' } });
  k.sweep(P, (f) => [[f.w - 0.05, -0.02], [f.w + 2.5, -f.pos.y - 0.5]], { mat: 'mattress', surf: { type: 'bounce', power: 31, foot: 'cloth' } }); // its cover hangs down on the side where one comes off the dog, or that edge would be a step of a cat's height. No harder than the top: with 34 the fast ones came over the flower boxes
  k.deco(() => { k.tube([[-6.4, 1, 11.7], [2, 1.6, 11.7], [7.6, 1.3, 11.7]], 0.3, { ...flat(CREAM), sides: 6 }); k.tube([[-6.4, 1, 32.3], [2, 1.6, 32.3], [7.6, 1.3, 32.3]], 0.3, { ...flat(CREAM), sides: 6 }); });
  k.box(1, 5, 23, { mat: 'sisal', at: [7.6, 0, 22.4] }); N.lantern(k, [9.4, 5, 11.6], { scale: 0.55, kind: 'paper', color: SUNNY }); N.lantern(k, [9.4, 5, 32.4], { scale: 0.55, kind: 'paper', color: SUNNY });
}

/** The front comes up here and lands on this corner. From this side it was an open door down onto the lawn, straight to the kennel: so the balustrade goes on round it to the ramp. */
export function corner(k: TrackKit): void {
  const X = 111.2, Z = 42.4, END = 33.6; k.box(X - 102.5, 0.9, 2.2, { mat: 'chalk', at: [(X + 102.5) / 2, 8, Z] }); k.box(2.2, 0.9, Z - END, { mat: 'chalk', at: [X, 8.02, (Z + END) / 2] });
  for (const z of [Z, END]) { k.box(3.4, 4.6, 3.4, { mat: 'brick', at: [X, 5, z], world: true }); k.cyl(1.5, 2.4, { ...flat(TERRA, [X, 9.6, z]), r2: 2.1, sides: 14 }); k.ball(2.6, { mat: 'crown', at: [X, 13.2, z], seg: 12, solid: false }); }
  for (const p of [[103.6, Z], [106.2, Z], [108.8, Z], [X, 39.6], [X, 37.4]]) k.cyl(0.55, 3, { ...flat(TERRA, [p[0], 5, p[1]]), sides: 8, solid: false });
  k.blocker(X - 101, 14, 2.4, { at: [(X + 103) / 2, 5, Z] }); k.blocker(2.4, 14, Z - END + 3, { at: [X, 5, (Z + END) / 2] });
}

/** Somebody has put up a windbreak between the castle and the road: along the wall of the tower one could leap right across the sandpit and leave out the whole bend. */
export function windbreak(k: TrackKit): void {
  const P: Strip = ([[-164.6, 48.6], [-167.4, 44.6], [-168.2, 40.4], [-167.4, 36.4], [-165.6, 33.6]] as const).map(([x, z]) => ({ p: [x, 0, z], w: 1 }));
  k.sweep(P, (): [number, number][] => [[-0.12, 0.7], [-0.12, 4.6], [0.12, 4.6], [0.12, 0.7]], { mat: 'mattress', solid: false, step: 2 }); k.deco(() => { for (const { p } of P) k.cyl(0.28, 5.4, { mat: 'wood', at: p, sides: 6 }); });
  k.sweep(P, (): [number, number][] => [[-0.4, 0], [-0.4, 16], [0.4, 16], [0.4, 0]], { mat: '', only: 'collision', surf: 'slick', step: 2 });
  k.blocker(26, 26, 1, { at: [-152, 0, 56.5], rot: -48 }); k.blocker(1, 26, 8.4, { at: [-147.8, 0, 67.7], rot: -65 }); // nor over the castle, nor over the topiary between it and the greenhouse
}
