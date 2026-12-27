// Getaway Cat, new things to run on: bamboo that throws, ears one can reach from the wrong side, a slide round the outside of the drum tower, drums to dive onto, floors that spring up.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { HATCH, LEAF, TRAPS } from './dojo_castle.ts';
import { board, ease, kerb, RED, taiko, Y } from './dojo_kit.ts';
import { LONG_ROOF, tri } from './dojo_roofs.ts';
import { DON, DON_POWER, DOOR, SLIDE, STEM, stemLean, stemPhase } from './dojo_back_plan.ts';

const RIGHT = new Vector3(1, 0, 0), RAD = Math.PI / 180;

/** THE SPRINGY BAMBOO. Six stems at the foot of the moon tower bow to the paw mark one after the other. Sit on a tip, hold on, and it throws you up to where the front throws itself down. */
export function catapult(k: TrackKit): void {
  const { x, z, r, n, beat, hold } = STEM, at = (i: number): number => (((i * 5) % n) - (n - 1) / 2) * 1.5; // neighbours in time are not neighbours in space
  k.prop('knot', () => { k.cyl(1.05, 0.36, { mat: 'stemRing', sides: 8, solid: false }); }, { shadow: false });
  for (let i = 0; i < n; i++) {
    const dx = at(i), down = (t: number): boolean => stemPhase(t, i) < beat, motion = (t: number, p: Vector3, q: Quaternion): void => { p.set(x + dx, 0, z); q.setFromAxisAngle(RIGHT, stemLean(stemPhase(t, i)) * RAD); };
    const line = (u: number): V3 => [0, r * u, 6.4 * Math.sin(u * Math.PI) * (1 - 0.25 * u)];
    // two on every stem, side by side; and whoever comes by some other way still gets a seat in the middle
    for (const s of [-1, 1]) k.mover(`seat${i}${s}`, { solid: false, castShadow: false, motion, build: () => {}, carry: { seat: [s * 1.2, r, 0.3], hold, radius: 5, offset: [s * 4.4 - dx, r - 4, 1.4], when: down } });
    k.mover(`stem${i}`, { solid: false, motion, carry: { seat: [0, r - 1.2, 0.5], hold, radius: 13, offset: [-dx, r - 16.5, 1.4], when: down }, build: () => {
      for (let j = 0; j < 8; j++) { const a = j / 8, b = (j + 1) / 8, m = (a + b) / 2; k.tube([line(a), line(m), line(b)], 1.05 - 0.62 * m, { mat: 'stem', sides: 7, step: 2.2, tint: j % 2 ? '#d9e8b0' : '#ffffff', solid: false }); const [px, py, pz] = line(b); k.ball(1.22 - 0.62 * b, { mat: 'stemRing', at: [px, py, pz], squash: 0.3, seg: 7, solid: false }); }
      for (let j = 0; j < 11; j++) { const u = 0.5 + j * 0.048; k.group({ at: line(u), rot: j * 137.5 }, () => { for (const s of [-0.5, 0.5]) { const L = 5.2 - u * 1.6, f = G.shape(); G.quad(f, [0, 0, 0], [0.75, -L * 0.2 + s, L * 0.45], [0, -L * 0.5 + s, L], [-0.75, -L * 0.2 + s, L * 0.45]); k.add(f, { mat: 'leaf', solid: false, rot: s * 40, tint: j % 2 ? 1.25 : 0.95 }); } }); }
      k.box(5, 0.16, 1.9, { mat: 'paddle', at: [0, r - 0.2, 0.2], rot: [90, 0, 0], solid: false });
    } });
  }
  // the fence at their feet: whoever has just been hit by something is not picked up at once, and waits here
  k.blocker(30, 9, 1, { at: [x - 1, 0, -57.4] }); for (let i = 0; i < 9; i++) k.cyl(0.5, 3.4 + (i % 2) * 0.5, { mat: 'stem', at: [x - 13 + i * 3, 0.2, -57], sides: 7, solid: false }); for (const y of [1.4, 2.8]) k.box(28, 0.5, 0.4, { mat: 'rope', at: [x - 1, y, -56.7], solid: false });
}

/** Up over the lip, in at one ear and out at the other. In this direction both are higher than where one comes from: a kicker before each, and claw marks below for those who fall short. */
export function kickers(k: TrackKit): void {
  const ramp = (x: number, y: number, h: number, l: number, w: number): void => { k.wedge(w, h, l, { mat: 'springboard', at: [x + l / 2, y, 7.2], rot: -90, surf: 'ramp' }); for (const s of [-1, 1]) k.box(l + 0.2, 0.3, 0.5, { mat: 'lacquer', at: [x + l / 2, y + h / 2 + 0.08, 7.2 + s * (w / 2 - 0.3)], rot: [0, 0, (-Math.atan2(h, l) * 180) / Math.PI], solid: false }); };
  ramp(55.6, 25.9, 2.4, 9.4, 12.4); ramp(-37.6, Y.attic + 0.02, 2, 9.4, 9.6);
  k.box(0.6, 11.8, 11, { mat: 'sisal', at: [38.3, 16, 7.2] }); k.box(0.6, 13.6, 13.4, { mat: 'sisal', at: [-55.6, 15.6, 7] });
}

/** THE SLIDE. The guards take the stairs. There are no stairs: down the outside of the tower on polished boards, with the whole sea of mist to look at, and in again along the wrong side of the paper. */
export function slide(k: TrackKit): void {
  k.road(SLIDE.slice(1), { mat: 'chute', thick: 0.6, side: 'timber', id: 0.61 }); k.road(DOOR, { mat: 'hinoki', thick: 0, solid: false, id: 0.61 });
  const c = k.curve(SLIDE.slice(1), { step: 1 }), F = c.frames, side = (q: number, from: (z: number, x: number) => boolean): { p: V3 }[] => F.filter((f, i) => i % 3 === 0 && from(f.pos.z, f.pos.x)).map((f) => ({ p: f.pos.clone().addScaledVector(f.right, q * (f.w + 0.15)).toArray() as V3 }));
  // railings: on the outside all the way round, on the inside where the tower's wall leaves a gap
  const bar = (line: { p: V3 }[], h: number): void => { k.sweep(line, [[-0.25, h], [0.25, h], [0.25, -0.4], [-0.25, -0.4], [-0.25, h]], { mat: 'lacquer', smooth: false, step: 3, surf: 'slick' }); };
  bar([{ p: [-169.7, 34.2, 25.2] }, ...side(1, (z, x) => !(x > -138 && z > 190))], 2.6); bar(side(-1, (z) => z > 50 && z < 150), 1.7);
  for (let s = 26; s < c.length - 20; s += 11) { const f = c.at(s); for (const q of [-4.4, 4.4]) { const p = f.pos.clone().addScaledVector(f.right, q), y0 = p.x < -177 || p.z > 205 ? -9 : 4; if (p.y - 0.8 - y0 > 1) k.cyl(0.5, p.y - 0.8 - y0, { mat: 'timber', at: [p.x, y0, p.z], sides: 7, solid: false }); } }
  // where it leaves the terrace: a corner of boards between the two, and the painted edges of the terrace, with a gap to go through
  const corner = G.shape(); tri(corner, [-169.4, 34.3, 24.8], [-175.7, 33.84, 31.3], [-170.4, 33.84, 34.4]); k.add(corner, { mat: 'chute', world: true });
  const edge = (pts: typeof LONG_ROOF, q: number): void => { k.sweep(pts, (f) => { const x = q * (f.w - 1); return [[x - 0.17, 0.05], [x + 0.17, 0.05]]; }, { mat: 'lacquer', smooth: false, step: 2, solid: false }); }, T = k.curve(LONG_ROOF.slice(0, 13), { step: 2 }).frames.map((f) => ({ p: f.pos.toArray() as V3, w: f.w, bank: Math.asin(-f.right.y) / RAD, z: f.pos.z, x: f.pos.x }));
  edge(T, 1); edge(T.filter((f) => f.z > 46), -1); edge(T.filter((f) => f.z < 27.5), -1);
  // and an invisible one above it, from the bend of the long roof on: with everything lit one takes off there and lands in the moat
  for (const f of k.curve([...[...LONG_ROOF.slice(5, 9)].reverse(), ...SLIDE], { step: 5 }).frames) if (!(f.pos.x > -138 && f.pos.z > 190)) { const p = f.pos.clone().addScaledVector(f.right, f.w + 0.9); k.blocker(0.5, 13, 6.4, { at: [p.x, p.y - 0.5, p.z], rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI }); }
  // windows with neighbours who have seen everything, and will say so if asked
  for (let i = 0; i < 4; i++) { const x = -58 - i * 12, y = 5 + Math.max(0, i - 2) * 1.4; k.box(7.4, 5.4, 0.5, { mat: 'timber', at: [x, y - 0.5, 204.9], solid: false }); k.box(6.4, 4.4, 0.3, { mat: 'neighbours', at: [x, y, 204.6], solid: false, uvAt: [0, 3.6] }); }
  k.boostPad([-184.6, 25.96, 94.6], [10.2, -1, 0], { w: 7 });
}

/** THE THREE DRUMS. Everybody else takes the slide. DON, DON, DOOON. */
export function drums(k: TrackKit): void {
  DON.forEach(([x, y, z, r], i) => {
    taiko(k, [x, y, z], r, DON_POWER, { rot: 180 }); for (const s of [-1, 1]) for (const dz of [-1, 1]) k.box(12 - r, 1.4, 3, { mat: 'timber', at: [x + s * (6 + r / 2 + 0.4), y, z + dz * r * 0.8], rot: s * dz > 0 ? 45 : -45 }); // no gaps beside them
    k.zone('trigger', [x, y + 3, z], [r * 2, 5, r * 2], { name: ['sfx:knockWood', 'sfx:gong', 'sfx:thunder'][i] });
  });
}

/** What used to drop you into the cellar throws you at the ceiling when you come from the other side: one leaf in each row is always up. */
export function flaps(k: TrackKit): void {
  const LIFT = 15.4 * RAD, up = (t: number, row: number, leaf: number): number => { const b = LEAF.beat, x = (((t + TRAPS[row][2] - leaf * b) % (3 * b)) + 3 * b) % (3 * b); return x < b ? ease(x / 0.3) * (1 - ease((x - b + 0.34) / 0.34)) : x > 3 * b - 0.5 ? 0.03 * Math.max(0, Math.sin((x - 3 * b) * 40)) : 0; };
  TRAPS.forEach(([x0, z0], row) => {
    for (const x of [x0 - 0.3, x0 + LEAF.w * 3 + 0.3]) { const at: V3 = [x, Y.hall - 0.44, z0 + LEAF.l / 2]; k.box(0.6, 0.5, LEAF.l, { mat: 'lacquer', at, only: 'collision' }); k.box(0.7, 0.5, LEAF.l, { mat: 'lacquer', at, only: 'visual' }); }
    k.box(LEAF.w * 3, 0.4, LEAF.l, { mat: 'boards', at: [x0 + LEAF.w * 1.5, Y.hall - 0.62, z0 + LEAF.l / 2], only: 'visual' }); k.blocker(LEAF.w * 3, 0.5, LEAF.l, { at: [x0 + LEAF.w * 1.5, Y.hall - 0.53, z0 + LEAF.l / 2], surf: 'road' });
    for (let i = 0; i < 3; i++) { const at: V3 = [x0 + (i + 0.5) * LEAF.w, Y.hall, z0 + LEAF.l]; k.mover(`flap${row}${i}`, { motion: (t, p, q) => { p.set(...at); q.setFromAxisAngle(RIGHT, LIFT * up(t, row, i)); }, build: () => {
      k.wedge(LEAF.w - 0.1, 3.7, LEAF.l, { mat: 'lacquer', at: [0, 0, -LEAF.l / 2], rot: 180, scale: [1, -1, 1], h0: 0.4, solid: false }); const top = G.shape(), e = LEAF.w / 2 - 0.7; G.quad(top, [-e, 0, 0], [e, 0, 0], [e, 0, -LEAF.l], [-e, 0, -LEAF.l]); k.add(top, { mat: '', only: 'collision', surf: 'ramp' }); // no sides, and a little narrower than it looks: nobody runs into a flap that comes up next to him
      k.box(LEAF.w - 1.2, 0.05, LEAF.l - 1.1, { mat: 'tatami', at: [0, 0, -LEAF.l / 2], solid: false }); k.sign({ at: [0, 0.1, -LEAF.l / 2], rot: [-90, 0, 0], size: [4.6, 4.6], icon: 'arrowU', fg: RED });
    } }); }
  });
  for (const s of [-1, 1]) board(k, [s * 22.6, 23], [s * 9.4, 3.2], Y.hall, 7, 'byobu'); // out of the corners of the hall and through the gate
  // up out of the cellar: a drum below the hatch, and claw marks for whoever has fallen in
  const [x0, x1, z0] = HATCH; taiko(k, [16, Y.cellar, 84], 4.8, 50, { rot: 180 }); k.box(x1 - x0, 16, 0.6, { mat: 'sisal', at: [(x0 + x1) / 2, Y.cellar, z0 - 0.35] }); k.box(1, 15.5, 3, { mat: 'cellarStone', at: [x0 - 0.5, Y.cellar, z0 - 1.6] }); kerb(k, [{ p: [x0 + 0.3, Y.hall, z0 + 18], w: 0.4 }, { p: [x0 + 0.3, Y.hall, z0 + 1], w: 0.4 }], 'lacquer', 0.4, 0.4);
}
