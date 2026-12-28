// Good Mourning, part 3: the new bits of road. The great vine with the terrace under it, the bell rope, breakfast, the carpet over the waxed floor, and the door he holds.
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { LAID } from './manors_ball.ts';
import { LIFT } from './manors_crypt.ts';
import { ghost } from './manors_folk.ts';
import { DOOR, runner } from './manors_hall.ts';
import { AMBER, CREAM, GOLD, PALE, STONE, gloss, lamp, matte } from './manors_look.ts';
import type { P2 } from './manors_things.ts';
import { BALCONY, BALL, CRYPT, GREEN, HALL, LAND, LOFT, STEPS, TABLE, TOWER, ZL, beside } from './manors_plan.ts';
import { CARPET, DESCENT, ROPE, RS, STEM, TERRACE, TRAY, TRELLIS } from './manors_back_plan.ts';

/** Where the vine begins to pull at one's paws, and where it lets go again (x). */
const GRIP = [-73, -13.4] as const, REACH = 3.4, RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);

export function vine(k: TrackKit): F.Pipe {
  const pipe = F.pipe(k, { along: STEM, r: RS, outside: true, box: [[-90, 11, -26], [-89.9, 11.1, -25.9]] });
  // its skin is drawn here, because the pipe's own faces inwards
  const n = 24, ring = Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * RS, Math.cos(a) * RS]; }); k.add(G.sweep(G.curve(STEM.map((q) => ({ p: q })), { step: 1.5 }), ring, { smooth: true }), { mat: 'stem' });
  // the pull comes in short lengths that lie close about the stem, so that whoever walks underneath keeps his feet on the terrace
  const q = new Quaternion(), m = new Matrix4(), step = 7; for (let s = 0; s < pipe.length - 1; s += step) {
    const mid = (i: number): Vector3 => { const c = pipe.at(Math.min(pipe.length, i), 0); return new Vector3(...c.at).addScaledVector(new Vector3(...c.up), -RS); }, a = mid(s), b = mid(s + step); if (a.x < GRIP[0] || b.x > GRIP[1] + 4) continue;
    const t = b.clone().sub(a), l = t.length(); t.normalize(); const right = new Vector3(0, 1, 0).cross(t).normalize(), up = t.clone().cross(right); m.makeBasis(right, up, t); q.setFromRotationMatrix(m); const c = a.clone().add(b).multiplyScalar(0.5), size = 2 * (RS + REACH);
    k.zone('gravity', [c.x, c.y, c.z], [a.x < -68 ? 10.8 : size /* narrower at the foot: it held those who stood beside it in the corner in front of the planter */, size, l + 3], { axis: [a.toArray() as V3, b.toArray() as V3], out: false, rot: F.toRot(q) });
  }
  morningGlories(k, pipe);
  return pipe;
}

/** Leaves and flowers along both flanks of the vine, clear of where one runs: they rush past, and that is what makes it a climb. */
function morningGlories(k: TrackKit, pipe: F.Pipe): void {
  const leaf: P2[] = [[0, 0], [1.7, 0.7], [2.5, 2.2], [1.6, 4.2], [0, 6], [-1.6, 4.2], [-2.5, 2.2], [-1.7, 0.7]];
  k.prop('vineleaf', () => k.deco(() => { k.extrude(leaf, 0.22, matte('#3f9a5a', [0, 0.5, 0], { rot: [24, 0, 0] })); k.extrude([[-0.14, 0], [0.14, 0], [0.05, 5.2], [-0.05, 5.2]], 0.34, matte('#bfe890', [0, 0.6, 0], { rot: [24, 0, 0] })); k.cyl(0.26, 1.4, matte('#3f8a50', [0, -0.5, 0], { sides: 6 })); }));
  ['#7a6cff', '#ff7ab4'].forEach((c, i) => k.prop(`glory${i}`, () => k.deco(() => { k.lathe([[0.3, -0.4], [0.42, 1.2], [1, 2.1], [2.3, 2.8]], matte(c, undefined, { sides: 10 })); k.lathe([[2.3, 2.8], [1, 2.25]], matte(c, undefined, { sides: 10 })); k.lathe([[1, 2.25], [0.3, 1.5], [0, 1.4]], matte('#fff4c8', undefined, { sides: 10 })); })));
  for (let i = 0, s = 24; s < pipe.length - 9; i++, s += 6.5) for (const side of [-1, 1]) {
    const flower = (i + (side > 0 ? 1 : 0)) % 2 === 0, q = pipe.at(s + side * 1.2, side * (flower ? 64 : 84)); if (side < 0 && q.at[0] > -34) continue; // the trellis stands there
    k.place(flower ? `glory${(i >> 1) % 2}` : 'vineleaf', { at: q.at, rot: q.rot, scale: 0.9 + 0.22 * ((i * 7) % 3) });
  }
}

export function terrace(k: TrackKit): void {
  const [x0, x1, z0, z1] = TERRACE, w = x1 - x0, l = z1 - z0; k.box(w, 3, l, { mat: 'stone', tint: STONE, top: 'flags', at: [(x0 + x1) / 2, GREEN - 3.03, (z0 + z1) / 2] });
  for (const [z, w, d] of [[-32, 8, 8], [-17.2, 22, 5.6]]) k.box(w, 2.6, d, { mat: 'stone', tint: PALE, top: 'grass', at: [-68 + w / 2, GREEN - 0.1, z], surf: 'slick' }); // planters on both sides of where the vine comes out of the ground; they go right up to it, or a cat fits into the crack between them and stays there
  k.box(20.8, 2.6, 2, { mat: 'stone', tint: PALE, top: 'grass', at: [-50, GREEN - 0.1, -33], rot: -11, surf: 'slick' }); k.box(9.6, 2.4, 1.6, { mat: 'stone', tint: PALE, top: 'grass', at: [-71.5, GREEN - 0.1, -17.6], rot: 22, surf: 'slick' }); // a third turns whoever comes out of the lift towards the trellis, and a slanting one leads on to the vine
  k.box(5.9, LOFT - GREEN + 2, 33, { mat: 'stone', tint: STONE, top: 'flags', at: [TRELLIS.x + 3, GREEN - 2.02, -30.5] }); k.box(0.7, LOFT - GREEN + 0.02, 17.2, { mat: 'sisal', at: [TRELLIS.x - 0.3, GREEN, TRELLIS.z - 3.6] }); k.wedge(TRELLIS.w, 10, 21, { mat: 'oak', at: [TRELLIS.x - 10.9, GREEN, TRELLIS.z], rot: 90, surf: 'road' });
  for (const s of [-1, 1]) k.box(14.6, 11, 1.2, { mat: 'stone', tint: STONE, at: [-10, LOFT - 1.5, ZL + s * 14], rot: s * 51, surf: 'slick' }); // a buttress on both sides of the way in, or the quick ones run up the end of the wall
  k.box(5.9, LOFT - GREEN + 2, 5, { mat: 'stone', tint: STONE, top: 'flags', at: [TRELLIS.x + 3, GREEN - 2.02, -11.52] }); k.box(0.7, LOFT - GREEN + 0.02, 6.6, { mat: 'sisal', at: [TRELLIS.x - 0.3, GREEN, -12.5] }); // and a second way up for whoever has slipped off the vine to the right
  const rail = (a: number, b: number, z: number): void => { k.box(b - a, 2.6, 1, { mat: 'stone', tint: PALE, at: [(a + b) / 2, GREEN - 0.1, z], surf: 'slick' }); }, gap = LIFT.w / 2 + 0.4; rail(x0, x1, z1 - 0.6); rail(x0, LIFT.x - gap, z0 + 0.6); rail(LIFT.x + gap, x1, z0 + 0.6); // open where the lift shaft comes in
}

export function rope(k: TrackKit): void {
  // at the foot of the stair one goes out by an archway: the wall above it must not be climbed, and a panel with a sloping lid closes the pocket beside it
  k.sweep(Array.from({ length: 13 }, (_, i) => { const a = (4 + i * 5.2) * RAD; return { p: [TOWER[0] + 27.6 * Math.cos(a), BALL + 12, TOWER[2] + 27.6 * Math.sin(a)] as V3 }; }), [[-0.15, 0], [0.15, 0], [0.15, 7.6], [-0.15, 7.6]], { mat: 'paint', only: 'collision', smooth: false, surf: 'slick' });
  k.box(21.4, 5, 0.8, { mat: 'panel', at: [92.6, BALL, 16.5], rot: 53.1, surf: 'slick' }); const lid = G.shape(), tip: V3 = [99, BALL + 4.8, 8]; G.quad(lid, [86, BALL + 11, 25.2], [99, BALL + 11, 25.2], tip, tip, [0, 0, 1, 1]); k.add(lid, { mat: 'panel', surf: 'slick' });
  // whoever has fallen into the well must not run in under the stair, where it gets lower and lower
  const low = beside(DESCENT.filter(({ p }) => p[1] > BALL + 0.4 && p[1] < BALL + 12), -6.7); k.sweep(low.map((q) => ({ p: q.at })), [[-0.3, -12.5], [0.3, -12.5], [0.3, -0.2], [-0.3, -0.2]], { mat: 'stone', tint: PALE, smooth: false, surf: 'slick' });
  { const [x, y, z] = low[0].at, a = Math.atan2(z - TOWER[2], x - TOWER[0]), r = Math.hypot(x - TOWER[0], z - TOWER[2]) + 7.2; k.box(14.6, y - BALL - 0.6, 0.8, { mat: 'stone', tint: PALE, at: [TOWER[0] + r * Math.cos(a), BALL, TOWER[2] + r * Math.sin(a)], rot: -a / RAD, surf: 'slick' }); }
  k.rail(ROPE, { mat: 'paint', r: 0.3, tint: '#e8c08a' });
  // bars along the upper half of the stair: whoever wants to go down through the middle takes the rope, instead of diving on to the lower half
  for (const z of [ZL - 10, ZL + 10.4]) k.box(9.4, 4.4, 0.8, { mat: 'stone', tint: PALE, at: [60.4, LOFT - 0.6, z], surf: 'slick' });
  k.box(0.8, 5, 14, { mat: 'stone', tint: PALE, at: [65.1, STEPS - 0.2, ZL], surf: 'slick' }); // nor back underneath the loft
  const edge: V3[] = [[65.8, STEPS, ZL + 3.9], [72, STEPS, ZL + 4.2], [78, STEPS, ZL + 5.8], ...beside(DESCENT.filter(({ p }) => p[1] > 35.5 && p[0] > 82), -6.7).map((q) => q.at)], top = (h: number): V3[] => edge.map(([x, y, z]): V3 => [x, y + h, z]);
  k.sweep(edge.map((p) => ({ p })), [[-0.15, 0], [0.15, 0], [0.15, 9], [-0.15, 9]], { mat: 'paint', only: 'collision', smooth: false, surf: 'slick' }); k.deco(() => { for (const h of [2.6, 8.8]) k.tube(top(h), 0.18, gloss('#3a3048', undefined, { sides: 6 })); let d = 9; edge.forEach(([x, y, z], i) => { if (i) d += Math.hypot(x - edge[i - 1][0], z - edge[i - 1][2]); if (d < 1.8) return; d = 0; k.cyl(0.13, 9.2, gloss('#3a3048', [x, y, z], { sides: 5 })); k.cone(0.34, 0.9, gloss(GOLD, [x, y + 9.1, z], { sides: 5 })); }); });
}

/** The well of the tower is full of wool, for the knitting that rolls about upstairs. Whoever falls in is lifted out and put back at once, because from down there the only way on would be a shortcut. */
export function wool(k: TrackKit): void {
  const y = BALL + 0.7, s = G.shape(), p = (deg: number): V3 => [TOWER[0] + 29.7 * Math.cos(deg * RAD), y, TOWER[2] + 29.7 * Math.sin(deg * RAD)], c: V3 = [TOWER[0], y, TOWER[2]], from = 66, to = 294, n = 20;
  for (let i = 0; i < n; i++) { const a = p(from + ((to - from) * (i + 1)) / n), b = p(from + ((to - from) * i) / n); G.quad(s, a, b, c, c, [0, 0, 1, 1]); }
  G.quad(s, p(from), p(to), c, c, [0, 0, 1, 1]); k.add(s, { mat: 'paint', tint: '#c2305a', surf: { type: 'kill' } }); const [ex, , ez] = p(from), end = p(to)[2]; k.box(0.8, 0.9, ez - end, { mat: 'panel', at: [ex + 0.4, BALL, (ez + end) / 2] });
  k.deco(() => { for (let i = 0; i < 26; i++) { const a = (70 + ((i * 97) % 205)) * RAD, r = 8 + ((i * 53) % 17), R = 1.5 + (i % 3) * 0.7, at: V3 = [TOWER[0] + r * Math.cos(a), y - 0.4, TOWER[2] + r * Math.sin(a)], col = ['#e8487a', '#ffb347', '#7a6cff', '#8fd8c0'][i % 4]; k.ball(R, matte(col, at, { seg: 10 })); for (const q of [20, 80, 140]) k.torus(R, 0.1, matte('#fff0e0', at, { rot: [q, q * 2, 0], seg: 14, sides: 3 })); } });
}

/** One more cheese board, at the end where one gets on now. */
export function breakfast(k: TrackKit): void { k.wedge(10, TABLE - BALL, 15.4, { mat: 'oak', at: [107, BALL, LAID.z0 - 7.6], surf: 'road' }); k.bouncePad([112.4, TABLE, 114.6], { r: 2.5, power: 33, mat: 'jelly', rim: 'gloss' }); }

/** The carpet; the sofa beside it, for those who came off; a cupboard under the balcony and the end of the carpet, so that nobody ends up behind there; and a gallery on both sides for whoever takes the last bend too wide. */
export function carpet(k: TrackKit): void { k.box(7.2, 0.9, 11, { mat: 'jelly', at: [66.2, BALL, 205.3], round: 0.3, surf: { type: 'bounce', power: 31 } }); k.box(14.6, 4.7, 13.6, { mat: 'panel', at: [BALCONY[0] + 6.4, BALL, BALCONY[2]], surf: 'slick' }); k.box(17, 4.4, 5.6, { mat: 'panel', at: [65, BALL, BALCONY[2]], surf: 'slick' }); k.box(36, LAND - BALL - 0.1, 11.4, { mat: 'panel', top: 'flags', at: [58, BALL, 222.4] }); k.box(20, LAND - BALL - 0.1, 4.6, { mat: 'panel', top: 'flags', at: [50.1, BALL, 204.9] }); k.box(0.4, LAND - BALL - 0.12, 8.2, { mat: 'sisal', at: [76.2, BALL, 223.6] }); k.box(0.4, LAND - BALL - 0.12, 2.8, { mat: 'panel', at: [76.2, BALL, 218.1], surf: 'slick' }); /* not under the edge of the carpet, where one would hit one's head */ k.road(CARPET, { mat: 'carpet', side: 'paint', tint: '#ffffff', thick: 0.35, surf: { type: 'road', foot: 'carpet' } }); }

/** Where one comes down in the hall, out of either picture, a carpet is waiting and leads to the gate. The corners behind the suits of armour are walled off at a slant, which turns whoever comes flying out of the ballroom towards the gate. */
export function welcome(k: TrackKit): void { for (const s of [-1, 1]) k.box(18, 15, 0.8, { mat: 'stone', tint: STONE, at: [s * 14.8, HALL, 175.1], rot: s * -46.3, surf: 'slick' }); for (const s of [-1, 1]) runner(k, [[13, 236], [13, 224], [12.2, 214], [10.2, 207], [6.6, 200.5], [4.6, 196.4]].map(([x, z]) => ({ p: [s * x, HALL, z] as V3 })), 7, s > 0 ? 0.09 : 0.14); }

/** Breakfast in bed, on its way up: a tray as large as a dance floor, and the third step between the two chandeliers. */
export function tray(k: TrackKit): void {
  const [x, y, z] = TRAY; k.cyl(7.6, 0.7, { mat: 'gloss', tint: '#cfd4ea', at: [x, y - 0.7, z], sides: 28, surf: 'road' }); k.box(0.4, LAND - BALL - 0.12, 4.4, { mat: 'sisal', at: [60.2, BALL, 204.9] }); // and a scratching board below the gallery
  k.deco(() => { k.torus(7.6, 0.4, gloss('#e8ecff', [x, y, z], { seg: 32, sides: 6 })); for (const [a, r] of [[95, 5.8], [225, 6]] as const) { const p: V3 = [x + r * Math.sin(a * RAD), y, z + r * Math.cos(a * RAD)]; k.lathe([[0.7, 0], [0.8, 0.5], [0.3, 1.1], [0.62, 1.5], [0.5, 2]], gloss(CREAM, p, { sides: 12 })); k.ball(0.55, matte('#ffb347', [p[0], p[1] + 1.8, p[2]], { seg: 9 })); } });
  k.mover('waiters', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, y - 10.2 + 0.25 * Math.sin(t * 2.1), z); q.identity(); }, build: () => { for (const s of [-1, 1]) ghost(k, [s * 3.4, 0, s * -1], { rot: 140 + s * 20, scale: 2.2, arms: 'up', hat: 'maid', mood: 'smile' }); } });
}

/** The door between the ballroom and the hall. It is shut, and nobody has the key but him. */
export function door(k: TrackKit): void {
  k.box(6, 1.2, DOOR.w, { mat: 'panel', top: 'flags', at: [37, BALL - 1.23, DOOR.z] }); for (const s of [-1, 1]) k.box(4.4, DOOR.h + 1, 0.8, { mat: 'panel', at: [37, BALL, DOOR.z + s * (DOOR.w / 2 + 0.34)] }); k.box(4.4, 1, DOOR.w, { mat: 'panel', at: [37, BALL + DOOR.h - 0.06, DOOR.z] });
  k.mover('door', { motion: (_t, p, r, c) => { p.set(41.2, BALL, DOOR.z + DOOR.w / 2); r.setFromAxisAngle(UP, 1.75 * F.ease(0.6, 2.2, c.finalT)); }, build: () => { k.box(0.6, DOOR.h, DOOR.w - 0.1, { mat: 'panel', at: [0, 0, -DOOR.w / 2] }); } });
}

/** The old kitchen lift. The lift has not come since 1884, so one climbs the shaft: from the crypt straight up to the terrace, behind the second door he holds. */
export function lift(k: TrackKit): void {
  const { x, w, h } = LIFT, z0 = -90.6, z1 = -74.5, z2 = -65.4, st = { mat: 'stone', tint: PALE } as const, lamps = (y: number): void => { for (const s of [-1, 1]) k.deco(() => k.ball(0.4, lamp(AMBER, [x + s * (w / 2 - 0.3), y, z2 - 4.4], { seg: 7 }))); };
  k.box(w + 2.6, 2, z2 - z0 + 1, { mat: 'flags', at: [x, CRYPT - 2.02, (z0 + z2) / 2] }); for (const s of [-1, 1]) { k.box(1.5, h + 1.5, z1 - z0, { ...st, at: [x + s * (w / 2 + 0.79), CRYPT, (z0 + z1) / 2], surf: 'slick' }); k.box(1.5, GREEN - CRYPT + 9, z2 - z1 + 1.5, { ...st, at: [x + s * (w / 2 + 0.85), CRYPT, (z1 + z2) / 2 + 0.75], surf: 'slick' }); }
  k.box(w + 2.6, 1.5, z1 - z0, { ...st, at: [x, CRYPT + h - 0.05, (z0 + z1) / 2] }); k.box(w + 0.4, GREEN - CRYPT - h + 8.8, 1.5, { ...st, at: [x, CRYPT + h + 0.05, z1 - 0.4], surf: 'slick' });
  k.box(w + 2.6, GREEN - CRYPT, TERRACE[2] - z2, { ...st, top: 'flags', at: [x, CRYPT - 0.05, (z2 + TERRACE[2]) / 2] }); k.box(w - 0.2, GREEN - CRYPT - 0.07, 0.5, { mat: 'sisal', at: [x, CRYPT, z2 - 0.2] });
  for (const s of [-1, 1]) k.box(1, 2.6, TERRACE[2] - z2 - 1.5, { ...st, at: [x + s * (w / 2 + 0.9), GREEN - 0.1, (z2 + 1.5 + TERRACE[2]) / 2], surf: 'slick' });
  k.deco(() => { k.prism(w + 5, 5, z2 - z1 + 5, { mat: 'slate', at: [x, GREEN + 9, (z1 + z2) / 2], rot: 0 }); k.sign({ at: [x, CRYPT + h - 1.5, z2 - 0.6], rot: 180, size: [6, 1.8], text: 'LIFT IS LATE', fg: '#3a2410', bg: CREAM, font: 'hand' }); }); for (const y of [CRYPT + 5, CRYPT + 14, CRYPT + 23]) lamps(y); k.light([x, CRYPT + 6, z1 - 4], '#ffcf8a', { intensity: 1.3, radius: 18 }); k.light([x, GREEN - 6, z1 + 4], '#ffcf8a', { intensity: 1.3, radius: 18 });
  // and upstairs a sill across the way out until the lift is due, or whoever takes the bend to the trellis wide runs in there and falls down the shaft
  k.mover('liftgate', { motion: (_t, p, _r, c) => { p.set(x, GREEN - 0.1 - 2.75 * F.ease(0.3, 1.8, c.finalT), TERRACE[2] + 0.6); }, build: () => k.box(w + 0.8, 2.6, 0.8, { ...st, surf: 'slick' }) });
  k.mover('liftdoor', { motion: (_t, p, r, c) => { p.set(x - w / 2, CRYPT, -90.6); r.setFromAxisAngle(UP, 1.9 * F.ease(0.3, 1.8, c.finalT)); }, build: () => { k.box(w - 0.06, h - 0.1, 0.7, { mat: 'oak', at: [w / 2, 0.02, 0] }); k.deco(() => { k.box(w - 0.6, 0.6, 1, matte('#8a5a48', [w / 2, 2, 0])); k.box(w - 0.6, 0.6, 1, matte('#8a5a48', [w / 2, 6.4, 0])); }); k.sign({ at: [w / 2, 4.7, -0.42], rot: 180, size: [6, 1.6], text: 'STAFF AND N. ONLY', fg: '#3a2410', bg: '#e8c25a', font: 'serif' }); } });
}
