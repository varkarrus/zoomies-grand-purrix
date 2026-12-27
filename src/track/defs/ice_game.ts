// PURRMAFROST: everything one can pick up, knock over or hear. Built last, because it hangs on the roads of all the other files.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock } from '../props/knockables.ts';
import { free } from './ice_cave.ts';
import { at } from './ice_land.ts';
import { C, flat, sorbet } from './ice_look.ts';
import { crowd, penguin } from './ice_penguins.ts';
import * as P from './ice_plan.ts';
import { CHERRY, LID, OVER } from './ice_sundae.ts';

const { Y, Z, HIM } = P, RAD = Math.PI / 180;
/** A row of item boxes across a road, `s` units along it. */
export const boxes = (k: TrackKit, stops: P.Stop[], s: number, count = 5, gap = 2.6): void => { const f = k.curve(stops).at(s); k.items([f.pos.x, f.pos.y, f.pos.z], Math.atan2(f.tan.x, f.tan.z) / RAD, { count, gap }); };
/** A point beside the middle of a road (+ = right). */
export const beside = (k: TrackKit, stops: P.Stop[], s: number, x: number, up = 0): V3 => { const f = k.curve(stops).at(s); return [f.pos.x + f.right.x * x, f.pos.y + f.right.y * x + up, f.pos.z + f.right.z * x]; };

export function game(k: TrackKit): void { pickings(k); breakables(k); onlookers(k); noises(k); shots(k); }

function pickings(k: TrackKit): void {
  boxes(k, P.TERRACE, 62); boxes(k, P.BEND, 58); k.items([52, Y.cave, Z], -90, { count: 5, gap: 2.8 }); boxes(k, P.GALLERY, 246); boxes(k, P.ESCAPE, 56, 3);
  k.items([LID.at[0] - 1, Y.top, LID.at[2] + 1.5], 130, { count: 3, gap: 2.8 }); boxes(k, P.SLIDE, 70, 3, 2.2); k.items([22, P.spine(22), Z], -90, { count: 2, gap: 2 }); k.items(P.sub(66, P.CHUTE.side, P.chuteUp(66)), -90, { count: 1 });
  // up the waffle, round the scoop, and over the top
  k.kibble([[P.WAFFLE.x - 1.5, 10.4, Z], [P.WAFFLE.x - 1.5, 19.4, Z]], 4, 0); k.kibble([16, 24, 32, 40].map((s) => beside(k, P.TERRACE, s, -4)), 4); k.kibble([OVER[0], OVER[1]].map((p): V3 => [p[0], Y.crest, p[2]]), 3); k.kibble([[CHERRY[0] + 5, 57, CHERRY[2]], [CHERRY[0] + 20, 63, CHERRY[2] + 0.4], [CHERRY[0] + 42, 61, CHERRY[2] + 2], [CHERRY[0] + 70, 54, CHERRY[2] + 5]], 6, 0);
  k.kibble([8, 24, 40].map((s) => beside(k, P.WOOD, s, 3.4)), 4); k.kibble([34, 62, 92, 122].map((s) => beside(k, P.SLIDE, s, 0)), 5); k.kibble([84, 96, 108].map((s) => beside(k, P.BEND, s, 5.4)), 4);
  k.kibble([20, 50, 80, 110].map((f) => P.sub(f, P.CHUTE.side, P.chuteUp(f))), 5); k.kibble([P.sub(SUB_END + 4, 0, 5), [101, -53, Z], [84, -56, Z]], 3, 0); k.kibble([[60, P.spine(60), Z], [36, P.spine(36), Z], [2, P.spine(2), Z]], 5); k.kibble([[24, Y.cave, Z - 5], [-4, Y.cave, Z - 5]], 4);
  k.kibble([116, 128, 140, 152].map((s) => beside(k, P.GALLERY, s, 5)), 4); k.kibble([18, 36, 54].map((s) => beside(k, P.ESCAPE, s, 0)), 4); const c = P.CHIMNEY; k.kibble([[c.x, -46, c.z], [c.x, -20, c.z], [c.x, 4, c.z]], 6, 0);
}
const SUB_END = P.SUB.l;

/** What can be knocked over here and nowhere else. */
export function kinds(k: TrackKit): void {
  // a traffic cone, as they understand it here
  k.knockKind('cornet', { radius: 0.7, height: 2.1, sound: 'paper', build: () => { k.cyl(0.85, 1.9, { mat: 'wafer', at: [0, 0.05, 0], r2: 0.1, sides: 10 }); k.cyl(1, 0.16, { mat: 'wafer', sides: 10 }); k.cyl(0.62, 0.42, { mat: 'drift', at: [0, 0.6, 0], r2: 0.44, sides: 10 }); } });
  k.knockKind('tub', { radius: 0.62, height: 1.25, sound: 'plastic', build: () => { k.cyl(0.5, 0.95, { ...flat('#ffffff'), r2: 0.64, sides: 12 }); k.cyl(0.6, 0.3, { ...flat(C.rasp, [0, 0.36, 0]), r2: 0.635, sides: 12 }); k.ball(0.56, sorbet('#ffffff', [0, 0.98, 0], { seg: 9 })); k.box(0.16, 1.1, 0.06, flat(C.stick, [0.22, 0.9, 0], { rot: [0, 0, -18] })); } });
  k.knockKind('skittle', { radius: 0.66, height: 1.9, sound: 'wood', build: () => k.group({ scale: 0.55 }, () => penguin(k)) });
  k.knockKind('snowball', { radius: 0.7, height: 1.1, sound: 'soft', build: () => { k.ball(0.66, { mat: 'drift', at: [0, 0.5, 0], seg: 9 }); for (const q of [-1, 1]) { k.cone(0.16, 0.36, { mat: 'drift', at: [q * 0.3, 0.98, 0], sides: 5 }); k.ball(0.07, flat(C.ink, [q * 0.2, 0.62, 0.6], { seg: 5 })); } } });
}

function breakables(k: TrackKit): void {
  kinds(k);
  for (const x of [-140, -128, -104, -92, -80]) for (const q of [-1, 1]) if (x !== -128 || q > 0) k.knock('cornet', [x, P.snow(x, Z + q * 12.4) + 0.1, Z + q * 12.4]); for (const [s, x] of [[44, 6.6], [50, 6.7], [56, 6.6], [88, 6.5], [94, 6.5], [100, 6.6]]) k.knock('tub', beside(k, P.TERRACE, s, x), { color: k.rng.pick([C.rasp, C.mint, C.mango]) }); for (const [s, x] of [[50, -6.4], [58, -6.5], [66, -6.4]]) k.knock('tub', beside(k, P.TERRACE, s, x));
  // on the ice, next to the front door: ten pins, and a road that points at them
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) k.knock('skittle', [272.6 + r * 1.9, Y.lake, -18.2 + (i - r / 2) * 2.1], { rot: -90 }); for (const [s, x] of [[30, 6.2], [36, 6.4], [68, -6.3], [74, -6.4]]) k.knock('cornet', beside(k, P.WOOD, s, x));
  for (const [f, x, n] of [[24, -4.4, 'mug'], [40, -4.4, 'mug'], [66, -4.6, 'plate'], [92, -4.7, 'goblet'], [104, -5, 'mug'], [108, -4.8, 'bottle'], [130, -4.6, 'can'], [133, -5, 'can']] as [number, number, 'mug'][]) knock(k, n, P.sub(f, x, P.subFloor(f)), { scale: 1.3 });
  for (const s of [178, 196, 214, 262, 290, 312]) k.knock('snowball', beside(k, P.GALLERY, s, (s % 4 ? -1 : 1) * 6.6)); for (const s of [30, 44, 66]) knock(k, 'pot', beside(k, P.ESCAPE, s, s % 4 ? 5 : -5), { scale: 1.4 });
}

/** The museum has visitors, the rafts have passengers, and the fish has a tenant. */
function onlookers(k: TrackKit): void {
  for (const [x, z, y] of [[-66.4, 0.6, -80], [-88, 6.2, 60], [-112, -37.4, 200], [-150, -56.6, -10], [-184.6, -7, 100]]) k.spectator([x, P.floor(x, z) + 0.2, z], y, { pose: k.rng.pick(['sit', 'wave']) }); for (const [x, z, y] of [[-62.6, -11.4, -60], [-90, 18.4, 100], [-141, -57.4, 0], [40, 57.6, 180], [12, 58.4, 190], [28, 21.6, 0], [58, 20.8, 10]]) crowd(k, [x, P.floor(x, z), z], y, 0.95);
  k.deco(() => { for (const [x, z, r] of [[-42, -16, 20], [66, 50, 200], [62, 64, 120], [-20, -46, 60], [84, 16, 300]]) { k.box(7.6, 0.8, 5.4, { mat: 'wafer', at: [x, Y.pool - 0.1, z], rot: r }); k.ball(1.1, { mat: 'cream', at: [x + 2, Y.pool + 0.7, z], scale: [1, 0.7, 1], seg: 8 }); } }); for (const [x, z, y] of [[-42.6, -16, 200], [65, 50, 20], [83.2, 16, 280]]) k.spectator([x, Y.pool + 0.75, z], y, { pose: 'loaf' }); for (const [x, z, y] of [[61, 64, 200], [-21, -46, 30]]) crowd(k, [x, Y.pool + 0.7, z], y, 0.9);
  for (const [s, x, y] of [[20, -10.4, 90], [27, -11.6, 100], [34, -10.6, 110]]) { const p = beside(k, P.WOOD, s, x); crowd(k, at(p[0], p[2]), 180 - y * 0.2); } k.spectator(at(214, -3.6, 0.1), 220, { pose: 'sit' }); k.spectator(at(309, 48.4, 0.1), 170, { pose: 'wave' });
}

function noises(k: TrackKit): void {
  const hear = (name: string, p: V3, size: V3, o: { when?: (t: number, c: Parameters<typeof free>[1]) => boolean } = {}): void => { k.zone('trigger', p, size, { name: `sfx:${name}`, ...o }); };
  hear('creak', [P.SUB.at[0] + 6, Y.nose + 4, Z], [6, 10, 20]); hear('sonar', P.sub(46, 0, 4), [8, 20, 20]); hear('organSting', P.sub(74, 0, 4), [6, 20, 20]); hear('cannon', P.sub(P.CHUTE.to - 3, P.CHUTE.side, 5), [5, 6, 6]); hear('whoosh', [CHERRY[0] - 1, Y.top + 2, CHERRY[2]], [8, 8, 9]); hear('monsterYawn', [P.WALRUS[0] + 8, P.WALRUS[1] + 2, P.WALRUS[2]], [8, 8, 12]);
  hear('iceCrack', [238, Y.lake + 3, P.LAKE.z], [8, 8, 26], { when: (_t, c) => c.finalT >= 0 }); hear('iceCrack', [-74, Y.cave + 6, 32], [30, 16, 34], { when: (t, c) => free(t, c) > -1 }); hear('whoosh', [P.HIM.wall - 8, Y.cave + 5, Z], [6, 12, 14], { when: (_t, c) => c.finalT >= 0 });
  k.zone('reverb', P.sub(76, 0, 6), [150, 80, 26], { power: 0.35, name: 'tunnel' }); k.zone('reverb', [36, -50, 30], [170, 50, 110], { power: 0.9, name: 'cavern' }); k.zone('reverb', [-150, -58, 0], [200, 34, 130], { power: 0.7, name: 'cavern' });
}

function shots(k: TrackKit): void {
  k.flyover({ from: [150, 74, 118], to: [96, 60, 96], lookFrom: [40, 24, 0], lookTo: [40, 30, -6], dur: 3.6 }, { from: [352, 33, 58], to: [314, 27, 41], lookFrom: [280, 22, 30], lookTo: [262, 24, Z], dur: 3.2 }, { from: [98, -33, 45], to: [-31, -47, 41.5], lookFrom: [22, -62, 38], lookTo: [HIM.x, Y.cave + 5, HIM.z], dur: 3.8 }, { from: [-170, 26, 20], to: [-138, 12.5, 33], lookFrom: [-112, 12, 50], lookTo: [-60, 14, Z], dur: 3.4 });
}
