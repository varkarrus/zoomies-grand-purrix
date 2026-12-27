// BOXING DAY, part 5: everything else one can run on. The cat tree and the shelf behind it, a cable of fairy lights, the toy train, the window, a satin ribbon, a book, and on the last lap the tree itself.
import { Quaternion, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { gloss, paint } from './catmas_look.ts';
import { C, FAIRY, RAD, type Pt } from './catmas_plan.ts';
import { SATIN } from './catmas_things.ts';
import { ENTRY, spiral } from './catmas_tree.ts';
import { COIL, HOME, leave, LOOP, onRails, PULL, rails, RIDE, standing, TALE, twin } from './catmas_back_plan.ts';

const n = (x: number, y: number, z: number, w = 4, more: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...more });
const wire = (P: V3[]): RouteNode[] => P.map((p) => ({ p: [p[0], p[1] + 0.25, p[2]], w: 1, rail: true }));
/** The lights hang from the ski poles down to the table. In this direction one wants to catch them early: the cable begins a leap above the skis. */
const LIGHTS: V3[] = [[100, 25.7, -62], [100, 26.3, -56], ...[...FAIRY].reverse().slice(1)];
const UPHILL: V3[] = [[133.4, 2.3, 89.3], ...[...SATIN].reverse()];

export function ways(k: TrackKit): void {
  k.rail(LIGHTS, { mat: 'gold', r: 0.22, sides: 6 }); k.rail(UPHILL, { mat: 'gold', r: 0.3, sides: 6 });
  k.alt('cattree', { from: 'post', to: 'shelf', weight: 0.4, skill: 0.3 }, [n(-128, 13, -112.6, 5), n(-115.6, 13, -117.4, 4, { jump: 'hold' }), n(-106.9, 17, -119.6, 3, { climb: true }), n(-100, 28, -121.4, 3), ...[-89, -72, -59].map((x) => n(x, 28, -122.8, 2)), n(-51.8, 28, -119.8, 2.4), n(-45, 28, -115.6, 3), /* along the wall, where the guard does not go; the kibble is where it does */ n(-30, 28.2, -113, 4.6), n(-16, 28, -113, 5), n(0, 28, -114.6, 5), n(18, 28, -119, 4), n(34, 28, -119, 4), n(48, 28, -115.6, 5)]);
  k.alt('lights', { from: 'skis', to: 'table', weight: 0.35, skill: 0.4 }, [n(100, 24.9, -75, 3), n(100, 23.6, -69.4, 2, { jump: 'hold' }), ...wire(LIGHTS.slice(0, -1)), n(-2, 13.1, -13, 2, { air: true }), n(-12, 13, -9.6, 5)]);
  k.alt('train', { from: 'chair', to: 'east', weight: 0.4, skill: 0.25 }, [n(37, 0, -8.6, 4.6), ...LOOP.slice(2, 12).map((p) => n(p[0], 0, p[2], 3.6)), n(-31, 0, 72.6, 4), n(-19, 0, 82, 5), n(-5, 0, 91, 6)]);
  k.alt('window', { from: 'bend', to: 'bay', weight: 0.3, skill: 0.4 }, [n(-69, 0, 96.4, 5, { air: true }), n(-61.5, 0, 101, 2, { air: true }), n(-34, 14.4, 120, 5), n(-26.6, 14.9, 127, 4), n(-19, 15, 134.6, 4), n(-8, 15, 139.4, 5), n(8, 15, 140.4, 5), n(26, 15, 139.6, 5), n(39, 15, 132.4, 4), n(47.6, 14.4, 122, 4), n(57, 14.4, 112.5, 4), n(66, 13.8, 107.8, 4), n(84, 7.7, 107.4, 4), n(106, 0, 107.3, 4), n(116, 0, 105, 5), n(127, 0, 100.4, 5)]);
  k.alt('satin', { from: 'fork', to: 'curl', weight: 0.4, skill: 0.35 }, [n(116, 0, 93.4, 5), n(124.4, 0, 92, 3, { jump: 'hold' }), ...wire(UPHILL.slice(0, -1)), n(173, 11, 47, 3, { air: true }), n(174, 11, 40, 4), n(174.8, 11, 29, 4), n(174.8, 11, 20.6, 4, { jump: 'hold' }), n(172.4, 0, -20, 5), n(167, 0, -33, 5), n(158, 0, -44.6, 5)]);
  k.alt('story', { from: 'page', to: 'line', weight: 0.35, skill: 0.2 }, [n(52, 0, -65.6, 4), n(TALE.x + 7, 0.3, TALE.z, 2.6), n(TALE.x - 7, 3.3, TALE.z, 2.6, { jump: 'hold' }), n(-4, 0, -65, 5), n(-18, 0, -63.6, 6)]);
  const up = (p: V3, w: number): RouteNode => ({ p: standing(p), w });
  k.alt('garland', { from: 'open', to: 'line', weight: 0.75, skill: 0.1, when: 'final', settle: PULL.coil + 1 }, [...twin(ENTRY.slice(3)).map((e, i): RouteNode => ({ p: e.p, w: i < 3 ? 1.8 : e.w - 1 })), ...spiral(0, COIL, undefined, 8).map((q: Pt) => up(q.p, q.w - 1)), up(leave(5), 2.6), up(leave(10), 2.4), ...wire(HOME.slice(0, -1)), n(...HOME[HOME.length - 1], 3, { air: true })]);
}

/** Things that belong to the ways: a parcel of bubble wrap in front of the window, the last page of the book, something soft where the ribbon ends. */
export function helps(k: TrackKit): void {
  k.bouncePad([-59.4, 0, 101.4], { r: 4.4, power: 46 });
  const { x, z, w, h, L } = TALE; k.wedge(w, h, L, { mat: 'letter', at: [x, 0, z], rot: -90, h0: 0.1, surf: 'road' });
  k.boostPad([-80, 28.1, -122.4], 90, { w: 6 }); k.boostPad([-59, 28.1, -122.4], 90, { w: 6 }); k.boostPad([174.4, 11.08, 33], 183, { w: 6 }); k.boostPad([-4, 15, 140], 93, { w: 6 }); k.boostPad([-37, 14.48, 118], 45, { w: 6 }); k.boostPad([111, 0.02, 106.2], 107, { w: 6 }); k.boostPad([50, 14.48, 119.4], 135, { w: 6 }); k.boostPad([2, 28.1, -114.8], 100, { w: 6 }); k.boostPad([162.4, 0, -39.4], 218, { w: 6 });
}

/** Two trains, each half the way round behind the other. Their batteries are new: somebody has put them in, and they run and run. */
export function train(k: TrackKit): void {
  const all = rails().length, w = new Vector3(), Y = new Vector3(0, 1, 0);
  k.deco(() => { const F = rails(); for (const s of [-2, 2]) k.tube(LOOP.map((_, i): V3 => { const f = F[Math.round((i * all) / LOOP.length) % all]; return [f.pos.x + f.right.x * s, 0.42, f.pos.z + f.right.z * s]; }), 0.22, gloss('#8d8aa8', { sides: 5, step: 2.4, closed: true, id: 0.3 })); for (let i = 0; i < all; i += 5) k.box(6, 0.3, 1.3, paint('#5b3a34', { at: [F[i].pos.x, 0.05, F[i].pos.z], rot: Math.atan2(F[i].tan.x, F[i].tan.z) / RAD })); });
  const cars = ['loco', 'coal', 'flat', 'flat', 'flat', 'flat', 'flat', 'ramp'] as const, tint = [C.red, C.red, C.gold, C.blue, C.green, C.gold, C.red, C.green];
  for (const which of [0, 1]) { let behind = 0; cars.forEach((kind, i) => {
    const len = kind === 'loco' ? 13 : kind === 'coal' ? 12 : 11, mid = behind + len / 2 + which * (all - 212); behind += len + 0.9; const color = tint[(i + which * 2) % 8];
    k.mover(`car${which}${i}`, { motion: (t, p, q: Quaternion) => { q.setFromAxisAngle(Y, onRails(t * RIDE.speed - mid, w)); p.copy(w); }, build: () => {
      for (const s of [-1, 1]) for (const d of [-len * 0.3, len * 0.3]) k.cyl(0.78, 0.5, gloss(C.gold, { at: [s * 3.3 + 0.25, 0.78, d], rot: [0, 0, 90], sides: 10, solid: false }));
      if (kind === 'flat') { const y = 0.5 - (i % 2) * 0.06; /* in the bends they push over each other */ k.box(6.4, 0.55, len, { mat: 'flat', tint: color, at: [0, y, 0] }); k.box(5.4, 0.1, len - 1.2, { mat: 'wood', at: [0, y + 0.48, 0], solid: false }); }
      else if (kind === 'ramp') k.wedge(6.2, 0.8, len, { ...gloss(color), at: [0, 0.25, 0], h0: 0.05 });
      else if (kind === 'coal') k.wedge(5.8, 4.2, len, { ...gloss(color), at: [0, 0.8, 0], h0: 0.25 });
      else k.box(5.4, 4.2, len, { mat: '', only: 'collision', at: [0, 0.8, 0] });
      if (kind === 'loco') k.deco(() => { k.box(5.6, 0.9, len, gloss(C.ink, { at: [0, 0.8, 0] })); k.cyl(2.2, 8.6, gloss(which ? C.green : C.red, { at: [0, 3.6, -2.4], rot: [90, 0, 0], sides: 18 })); for (const z of [-1.6, 2, 5.4]) k.torus(2.22, 0.16, gloss(C.gold, { at: [0, 3.6, z], rot: [90, 0, 0], seg: 18, sides: 4 }));
        k.box(5.4, 5.2, 4.2, gloss(which ? C.red : C.green, { at: [0, 1.6, -4.3] })); k.box(6.4, 0.6, 5.2, gloss(C.gold, { at: [0, 6.8, -4.3] })); for (const s of [-1, 1]) k.box(0.2, 2.2, 2.2, { mat: 'warm', at: [s * 2.82, 3.8, -4.3] }); k.cyl(0.8, 2.6, gloss(C.ink, { at: [0, 5.6, 4.4], r2: 1.3, sides: 12 })); k.ball(1, gloss(C.gold, { at: [0, 5.8, 1], seg: 10 })); k.cyl(0.9, 0.5, { mat: 'lamp', tint: '#fff0b0', at: [0, 3.6, 6.2], rot: [90, 0, 0], sides: 12 });
        k.prism(5.4, 1.6, 1.6, gloss(C.gold, { at: [0, 0.5, 6.2] })); k.box(3.4, 2.6, 0.5, gloss('#2b2a38', { at: [0, 2, -6.5] })); for (const s of [-1, 1]) k.cyl(0.7, 0.7, gloss('#d9b26a', { at: [s * 0.8, 2.6, -7], rot: [90, 0, 0], sides: 10 })); }); /* two batteries, at last */
    } });
  }); }
}
