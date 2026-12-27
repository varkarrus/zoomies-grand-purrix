// FEEDING TIME, who is in the house: what the front has put up already, and the visitors. They are fish. They have paid.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { beach } from './aquarium_beach.ts';
import { deep } from './aquarium_deep.ts';
import { belugas, fishy, garden, tankLife } from './aquarium_fish.ts';
import { front } from './aquarium_front.ts';
import { planetarium } from './aquarium_jelly.ts';
import { missing, penguins } from './aquarium_life.ts';
import { lobby } from './aquarium_lobby.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { RAMP, RIM } from './aquarium_plan.ts';
import { polar } from './aquarium_polar.ts';
import { bruno } from './aquarium_rim.ts';
import { bowlSet, hallSet, jellySet, poolSet, terraceSet } from './aquarium_sets.ts';
import { shopSet } from './aquarium_shop.ts';
import { PIER } from './aquarium_back_plan.ts';

const UP = new Vector3(0, 1, 0), RAD = Math.PI / 180;

/** The front's furniture. Whoever calls this turns it round (aquarium_back_face.ts). */
export function dress(k: TrackKit, tube: Road): void {
  hallSet(k, { gates: [-34, -29, 14, 19] }); tankLife(k); garden(k, (x, z) => { let d = 1e9; for (let s = 0; s < tube.length; s += 6) { const p = tube.at(s).pos; d = Math.min(d, Math.hypot(p.x - x, p.z - z)); } return d; });
  jellySet(k, k.curve(RAMP.pts)); terraceSet(k); belugas(k); bowlSet(k); poolSet(k); shopSet(k); lobby(k); missing(k); front(k); planetarium(k); deep(k, tube); polar(k); beach(k); bruno(k); penguins(k);
}

/** A visitor: a fish in a bowl of its own water, in rubber boots. Origin = the floor, looking along +z. */
function visitor(k: TrackKit, i: number, top: Hex, belly: Hex, boots: Hex): void {
  for (const q of [-1, 1]) { k.cyl(0.34, 1.15, { ...shine(boots, [q * 0.55, 0.1, 0]), r2: 0.42, sides: 7, solid: false }); k.ball(0.42, { ...shine(boots, [q * 0.55, 0.3, 0.28]), scale: [0.9, 0.75, 1.4], seg: 6, solid: false }); }
  k.cyl(1, 0.3, { ...shine(C.gold, [0, 1.2, 0]), r2: 0.85, sides: 14, solid: false }); k.ball(1.55, { mat: 'bowl', at: [0, 2.75, 0], seg: 12, solid: false }); k.torus(0.86, 0.09, { ...flat(C.white, [0, 4.02, 0]), seg: 12, sides: 4, solid: false });
  k.group({ at: [0, 2.72, 0], rot: i % 2 ? -8 : 10 }, () => fishy(k, { L: 2.1, R: 0.62, top, belly, dorsal: 1, eye: 0.2, seg: 6 }));
  if (i === 0) { k.box(0.62, 0.44, 0.34, { ...flat(C.ink, [0, 1.75, 1.62]), solid: false }); k.cyl(0.17, 0.24, { ...shine(C.steel, [0, 1.97, 1.78], { rot: [90, 0, 0] }), sides: 9, solid: false }); }
  if (i === 1) { k.cone(0.9, 0.7, { ...flat('#e9c46a', [0, 4.05, 0]), sides: 12, solid: false }); k.cyl(1.35, 0.08, { ...flat('#e9c46a', [0, 4.03, 0]), sides: 16, solid: false }); }
  if (i === 2) { k.box(1.5, 1, 0.06, { ...flat(C.cream, [0, 1.75, 1.7], { rot: [-24, 0, 0] }), solid: false }); }
}

/** A day out: in the queue, along the pier, on the stands of the seal show, at the edge of everything. */
export function life(k: TrackKit): void {
  const KIND: [Hex, Hex, Hex][] = [['#ff9a3d', '#fff0d2', C.red], ['#4f7fe0', '#dff3ff', C.gold], ['#ef6fa8', '#ffe6f0', C.teal], ['#57c28a', '#f2ffe0', C.coral]];
  KIND.forEach(([a, b, c], i) => k.prop(`visitor${i}`, () => visitor(k, i, a, b, c)));
  let n = 0; const stand = (at: V3, rot: number, s = 1): void => { k.place(`visitor${n % 4}`, { at, rot: rot + ((n * 53) % 30) - 15, scale: s * (0.9 + ((n * 7) % 5) * 0.06), solid: false }); n++; };
  // hall: the queue along the start, families by the window to the big tank
  for (let i = 0; i < 7; i++) stand([13.4 + (i % 2) * 0.9, 0, 12 + i * 4.4], 262); for (const [x, z, r] of [[-12.6, 30, 90], [-13.4, 34, 96], [31, 82, 190], [35, 83, 175], [29.6, 78, 200], [-37, 78, 160], [-40, 30, 90]] as V3[]) stand([x, 0, z], r);
  // the shop, seen from the carpet
  for (const [x, z, r] of [[56, -56, 20], [81, -29.6 - 9, 200], [101, -54, 330]] as V3[]) stand([x, 0, z], r, 0.95);
  // pier: they lean on the rail and look at the turtles
  const pier = k.curve(PIER.pts); for (const s of [30, 35, 47, 61, 66, 71, 88]) { const f = pier.at(s), x = f.w - 0.5; stand([f.pos.x - f.right.x * x, f.pos.y + 0.02, f.pos.z - f.right.z * x], Math.atan2(f.right.x, f.right.z) / RAD, 0.86); }
  // the stands: the seal is off, so they watch us
  for (const [z0, z1] of [[147, 177], [201, 227]]) for (let r = 0; r < 3; r++) for (let z = z0 + (r % 2) * 1.8; z < z1; z += 6.4) if ((n + r) % 6 === 4) n++; else stand([87.2 + r * 3.1, RIM + 1.66 * (r + 1), z], 268);
  for (const [x, z, r] of [[90, 108, 300], [86, 100, 315], [52, 93.6, 10], [57, 94.4, 350], [-8, 92.8, 60]] as V3[]) stand([x, RIM, z], r);
  k.sign({ at: [-6.1, RIM + 6, 107.9], rot: 180, size: [7, 3.4], text: 'FEEDING TIME.\nMIND THE BUCKET', fg: C.ink, bg: C.gold, border: C.ink }); k.spectator([-12, RIM, 103], 130, { pose: 'wave' }); k.spectator([-14.4, RIM, 106], 120);
  // a guided tour, in single file, round the back of the hall
  k.mover('guided tour', { solid: false, motion: (t, p, q) => { const u = Math.sin(t * 0.13), d = Math.cos(t * 0.13) >= 0 ? 1 : -1; p.set(-37.6, 0.1 * Math.abs(Math.sin(t * 5)), 8 + 26 * u); q.setFromAxisAngle(UP, d > 0 ? 0 : Math.PI); }, build: () => { for (let i = 0; i < 4; i++) k.group({ at: [0, 0, -i * 3.4] }, () => visitor(k, i === 0 ? 3 : i - 1, ...KIND[(i + 3) % 4])); k.cyl(0.06, 3.6, { ...flat(C.wood, [1.4, 1.6, 0.4]), sides: 5, solid: false }); k.cone(0.7, 1.6, { ...flat(C.red, [1.4, 5, 0.4]), sides: 8, solid: false }); } });
  // daylight falls in through the roof
  k.deco(() => { for (const [x, z, w] of [[-20, -30, 9], [14, 4, 12], [-4, 44, 10], [26, -44, 7]] as V3[]) { const dx = -31, dz = 29, y = 61; k.quad([x, y, z], [x + w, y, z], [x + w + dx, 0.2, z + dz], [x + dx, 0.2, z + dz], { mat: 'sunbeam' }); } });
  // words that are only true today
  k.sign({ at: [45.7, 19.8, -40.6], rot: -90, size: [22, 3], text: 'ENTRANCE THROUGH THE GIFT SHOP', fg: C.cream, bg: C.coral });
  k.sign({ at: [110.7, 21.4, -118], rot: 90, size: [24, 3.6], text: 'PENGUIN BOWL', fg: C.gold, bg: '#12233f', glow: 0.4 });
  // the notice by Meg: it was 412 yesterday
  k.group({ at: [21, 0, 62], rot: 200 }, () => { for (const q of [-3.4, 3.4]) k.cyl(0.24, 5, { ...flat(C.steel, [q, 0, 0]), sides: 7 }); k.box(10.4, 6.6, 0.4, flat(C.ink, [0, 4.6, 0])); k.sign({ at: [0, 9.2, 0.24], size: [9.6, 3], text: 'DAYS SINCE THE LAST\nOCTOPUS ESCAPE', fg: C.cream }); });
  for (const last of [false, true]) k.mover(last ? 'days: none' : 'days: one', { solid: false, motion: (_t, p, q, c) => { const on = c.finalT > 0.2 === last, a = 200 * RAD; p.set(21 + 0.24 * Math.sin(a), on ? 6.3 : -3000, 62 + 0.24 * Math.cos(a)); q.setFromAxisAngle(UP, a); }, build: () => { k.box(4, 3, 0.1, lamp(last ? C.red : C.green, [0, -1.5, 0])); k.sign({ at: [0, 0, 0.08], size: [3.6, 2.7], text: last ? '0' : '1', fg: C.white }); } });
}
