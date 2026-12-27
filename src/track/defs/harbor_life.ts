// FISHBONE HARBOR, part 5: who lives here. Gulls that will not move, a pelican who saw nothing, two kinds of angler, a liner called CATNAP; and all that leads the way or falls over.
import { Quaternion, Vector3 } from 'three';
import { lerp } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { C, W, beside, flat, ghost, shiny } from './harbor_paint.ts';
import { BOATS, onBoat, since } from './harbor_ships.ts';
import { HOPS, PALLET, PIER, STACKS, onWalk } from './harbor_shore.ts';
import { BELT, CHUTE, HALL, POSTS, RAMP, STONES, TOWER, ZIP, onBend } from './harbor_works.ts';
import { gull } from './harbor_small.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0), RAD = Math.PI / 180;

export function life(k: TrackKit): void {
  gulls(k); pelican(k, [118.6, 0, 24.4], 282); anglers(k); liner(k); parade(k); scents(k); audience(k); breakables(k); echoes(k); noises(k);
}

// ------------------------------------------------------------------------------------------------------------------ gulls

/** They were here first. */
function gulls(k: TrackKit): void {
  const sit = (at: V3, rot: number, seed: number, scale = 0.3): void => gull(k, at, { rot, seed, scale });
  for (const [z, r, i] of [[-8.6, -96, 0], [-5.4, -70, 2], [7.2, -110, 1]] as const) sit([0, 15.6, z], r, i); // over the start, to see who is late
  for (const [x, h, z, r, i] of [[92.6, 26.4, 167.4, 160, 2], [117.4, 26.4, 167.4, 200, 0], [101.6, 25, 167.6, 186, 1], [61.5, 4.5, 207.2, 90, 2], [24, PIER.y + 2.7, 202.5, 96, 0], [21.6, PIER.y + 2.7, 202.5, 84, 2], [17, PIER.y + 2.7, 202.5, 120, 1], [-34, PIER.y + 2.7, 233.5, 100, 2], [PIER.x1 + 9, PIER.y + 2.7, 202.5, 70, 0]] as const) sit([x, h, z], r, i);
  STONES.forEach(([x, z, , h], i) => { if (i !== 1) sit([x, 2 + h + 0.2, z], i < 3 ? -110 + i * 26 : i > 5 ? -60 : 20 + i * 30, i, 0.34); });
  // the one in the road
  const x = -23, z = -11.4; N.seagull(k, [x, 0, z], { rot: -72, seed: 1, scale: 0.42, solid: false }); S.roadBarrier(k, [x - 15, 0, z + 0.4], { scale: 0.36, rot: -90, text: 'GULL\nAHEAD' }); for (const [a, b] of [[-3, 2.4], [3, 2.4], [-3.2, -2], [3.2, -2]]) S.trafficCone(k, [x + a, b > 0 ? 0.02 : 0, z + b], { scale: 0.34, knock: true });
  k.group({ at: [x + 4.6, 0, z - 1.6], rot: -80 }, () => { k.box(0.4, 5, 0.4, flat(C.white, [0, 0, 0])); k.sign({ at: [0, 4.6, 0.3], size: [6.4, 2.6], text: 'HE WAS\nHERE FIRST', fg: C.dark, bg: C.cream, border: C.red, shape: 'round' }); });
  // and those who do move, in circles
  for (const [cx, cy, cz, R, w, n] of [[6, 27, 176, 34, 0.32, 3], [TOWER.x, 47, TOWER.z, 37, -0.26, 3]] as const) k.mover('gulls', { solid: false, motion: (t, p, q) => { p.set(cx, cy + Math.sin(t * 0.5) * 1.6, cz); q.setFromAxisAngle(UP, t * w); }, build: () => { for (let i = 0; i < n; i++) { const a = (i * 100 + 20) * RAD, r = R - i * 5; k.group({ at: [Math.sin(a) * r, i * 3.2, Math.cos(a) * r], rot: [0, (a / RAD) + (w > 0 ? 90 : -90), w > 0 ? 14 : -14] }, () => gull(k, [0, 0, 0], { fly: true, scale: 0.36, seed: i })); } } });
}

// --------------------------------------------------------------------------------------------------------------- the pelican

/** Sits where the gangplank begins. There is a notice about a missing cat beside him, and a tail in his beak. */
function pelican(k: TrackKit, at: V3, rot: number): void {
  const white: Hex = '#fff6ea', beak: Hex = '#f7a63c', wing: Hex = '#8ea5c6'; let tail: V3 = at;
  k.group({ at, rot }, () => {
    k.cyl(1.7, 2.2, { mat: 'timber', at: [0, 0, 0], sides: 10 }); k.torus(1.66, 0.28, { ...flat(C.rope, [0, 1.5, 0]), solid: false });
    k.group({ at: [0, 2.2, 0], scale: 0.95 }, () => k.deco(() => {
      for (const q of LR) { k.cyl(0.17, 1.3, flat(beak, [q * 0.6, 0, 0], { sides: 6 })); k.box(0.9, 0.18, 1.3, flat(beak, [q * 0.6, 0, 0.35])); k.ball(1.7, flat(wing, [q * 1.3, 2.9, -0.5], { scale: [0.42, 0.75, 1.35], rot: [-14, 0, 0] })); }
      k.ball(2, flat(white, [0, 2.7, 0], { scale: [0.95, 0.95, 1.3] })); k.ball(1, flat(wing, [0, 2.9, -2.8], { scale: [0.9, 0.35, 1] }));
      k.tube([[0, 3.2, 1.6], [0, 4.9, 2.7], [0, 6.3, 2.3], [0, 7, 2.2]], (t) => 1.05 - 0.4 * t, flat(white, [0, 0, 0], { sides: 10 })); k.ball(1.12, flat(white, [0, 7.3, 2.3], { scale: [0.95, 1, 1.1] })); k.cone(0.4, 1.3, flat(white, [0, 7.7, 1.5], { rot: [-70, 0, 0], sides: 6 }));
      k.ball(1, shiny(beak, [0, 7.05, 5.7], { scale: [0.66, 0.24, 3.3], rot: [7, 0, 0] })); k.ball(1.6, shiny('#ef8557', [0, 5.8, 4.4], { scale: [0.9, 1.12, 1.4], rot: [12, 0, 0] })); k.ball(0.8, shiny('#ef8557', [0.7, 5.3, 5], { scale: [1, 1, 1] })); // a bag with an elbow in it
      for (const q of LR) { k.ball(0.42, flat(C.white, [q * 0.8, 7.75, 2.9])); k.ball(0.2, flat(C.dark, [q * 0.98, 8.02, 3.04])); k.box(0.7, 0.14, 0.3, flat(C.dark, [q * 0.92, 8.35, 2.9], { rot: [0, q * 40, q * 24] })); } // looks at the sky and whistles
      tail = k.toWorld([0.62, 6.7, 6.1]);
    }));
  });
  k.mover('tail', { solid: false, motion: (t, p, q) => { const u = ((t % 4.6) + 4.6) % 4.6, a = Math.sin(t * 2.1) * 0.28 + (u < 0.7 ? Math.sin(u * 27) * 0.4 * (1 - u / 0.7) : 0); p.set(...tail); q.setFromAxisAngle(UP, rot * RAD).multiply(new Quaternion(0, 0, Math.sin(a / 2), Math.cos(a / 2))); }, build: () => {
    const pt = (t: number): V3 => [Math.sin(t * 4.4) * 0.8 * t + t * 0.9, t * 4.4, 0.5 * t]; for (let i = 0; i < 7; i++) k.tube([pt(i / 7), pt((i + 0.5) / 7), pt((i + 1) / 7)], 0.42 - i * 0.018, flat(i & 1 ? '#7a4a34' : '#e8893c', [0, 0, 0], { sides: 8 })); k.ball(0.32, flat('#7a4a34', pt(1)));
  } });
  k.group({ at: [at[0] + 5, 0, at[2] - 4], rot: 226 }, () => {
    for (const q of LR) k.box(0.5, 8.2, 0.5, flat(C.wood, [q * 2.6, 0, -0.15])); k.box(6, 5.8, 0.3, flat(C.honey, [0, 2.5, 0])); k.box(5, 5.2, 0.1, flat(C.cream, [0, 2.8, 0.2])); k.sign({ at: [0, 7.2, 0.3], size: [4.6, 1.2], text: 'MISSING', fg: C.red }); k.sign({ at: [0, 5.2, 0.3], size: [2.6, 2.6], icon: 'cat', fg: '#e8893c' }); k.sign({ at: [0, 3.4, 0.3], size: [4.4, 0.9], text: 'STRIPY TAIL', fg: C.dark, font: 'hand' });
  });
}

// ----------------------------------------------------------------------------------------------------------- the two anglers

/** Beside the start: a cat fishing for a fish that is fishing for the cat. */
function anglers(k: TrackKit): void {
  const cat: V3 = [17.4, 0.7, 12.2], fish: V3 = [24, W, 20], [x, , z] = cat; const yaw = Math.atan2(cat[0] - fish[0], cat[2] - fish[2]);
  k.spectator(cat, 26, { coat: 2, pose: 'sit' }); k.box(1.9, 0.5, 1.9, { mat: 'cloth', tint: C.teal, at: [x, 0.45, z], solid: false }); S.barrel(k, [x + 2.7, 0, 11.4], { scale: 0.3, seed: 1 });
  k.deco(() => { const tip: V3 = [x - 2.4, 6.2, z + 7]; k.tube([[x - 0.4, 1.5, z + 0.8], [x - 1.1, 4.6, z + 3.8], tip], (t) => 0.15 - 0.1 * t, flat(C.wood, [0, 0, 0], { sides: 6 })); k.tube([tip, [x - 2.5, W, z + 7.6]], 0.045, flat(C.dark, [0, 0, 0], { sides: 3, straight: true })); });
  k.mover('angler', { solid: false, motion: (t, p, q) => { p.set(fish[0], W + Math.sin(t * 1.1) * 0.35, fish[2]); q.setFromAxisAngle(UP, yaw + Math.sin(t * 0.7) * 0.05); }, build: () => {
    const skin: Hex = '#4b93b3', tip: V3 = [0.2, 9.4, 7.6]; k.ball(2.6, flat(skin, [0, 3, 0], { scale: [1.02, 1.75, 0.95] })); k.ball(2.3, flat('#ffe6c8', [0, 2.6, 0.66], { scale: [0.9, 1.6, 0.86] })); k.torus(3.1, 0.24, { ...flat('#e9f4f2', [0, 0.12, 0]), seg: 20, sides: 5 });
    for (const q of LR) { k.ball(0.95, flat(C.white, [q * 1.35, 5.4, 1.62])); k.ball(0.46, flat(C.dark, [q * 1.2, 5.3, 2.42])); k.ball(0.14, flat(C.white, [q * 1.08, 5.52, 2.84])); k.ball(1, flat('#e8893c', [q * 2.7, 2.9, 0.7], { scale: [0.75, 0.3, 1.2], rot: [-30, 0, q * -24] })); }
    k.extrude([[0, 0], [2.6, 2.4], [2.2, 4.6], [0, 3.2], [-2.2, 4.6], [-2.6, 2.4]], 0.5, flat('#e8893c', [0, -0.6, -4.6], { rot: [-16, 0, 0] })); for (const q of LR) k.torus(1.5, 0.12, { ...flat('#2f6f92', [q * 2.05, 3.5, 0.2]), arc: 150, rot: [0, 0, q * 90 - 75], scale: [0.7, 1, 1], seg: 12, sides: 4 }); // tail and gills
    k.torus(0.85, 0.26, { ...shiny(C.coral, [0, 3.7, 2.62]), scale: [1.25, 1, 0.62], rot: [82, 0, 0], seg: 16, sides: 6 }); // a mouth that has done this before
    k.cyl(2.9, 0.3, { ...shiny(C.rope, [0, 6.35, -0.2]), rot: [-9, 0, 0], r2: 2.7, sides: 20 }); k.ball(1.95, { ...shiny(C.rope, [0, 6.5, -0.25]), part: 0.5, rot: [-9, 0, 0] }); // sou'wester
    k.tube([[2.6, 3.1, 1.3], [1.7, 7, 5.4], tip], (t) => 0.17 - 0.11 * t, flat(C.wood, [0, 0, 0], { sides: 6 })); k.tube([tip, [0.2, 7.3, 7.8]], 0.05, flat(C.dark, [0, 0, 0], { sides: 3, straight: true }));
    k.ball(0.95, flat(C.red, [0.2, 6.5, 7.8])); for (const [a, b] of [[20, 30], [-50, 10], [70, -40]]) k.torus(0.93, 0.09, { ...flat('#ff9a84', [0.2, 6.5, 7.8]), rot: [a, b, 0], seg: 16, sides: 4 }); k.tube([[0.2, 5.6, 7.8], [0.6, 4.8, 8], [0, 4.2, 7.8]], 0.07, flat(C.red, [0, 0, 0], { sides: 4 }));
  } });
}

// ------------------------------------------------------------------------------------------------------------- S.S. CATNAP

/** Passes far out in the haze, straight ahead of whoever comes out of the ice hall. */
function liner(k: TrackKit): void {
  k.mat('ports', { color: '#fff4e2', glsl: 'vec2 q = fract(vec2(uv.x/3.4, uv.y/5.2)) - .5; float w = step(abs(q.x), .27)*step(abs(q.y - .04), .2); float on = step(.3, hash21(floor(vec2(uv.x/3.4, uv.y/5.2)))); albedo = mix(albedo, mix(vec3(.35,.48,.58), vec3(1.,.8,.45), on), w); emissive = vec3(1.,.7,.34)*w*on*.8;' });
  k.mover('liner', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-352 + t * 1.3, W + Math.sin(t * 0.4) * 0.5, -268); q.set(0, 0, 0, 1); }, build: () => {
    k.extrude([[-66, -2], [58, -2], [74, 15], [70, 15.6], [-70, 13.6], [-72, 8]], 20, flat(C.navy, [0, 0, 0])); k.extrude([[-71.6, 9.4], [69.6, 11.4], [72.4, 13.4], [-72, 11.4]], 20.4, flat(C.red, [0, 0, 0]));
    for (const [w, h, y, x] of [[112, 5.2, 14, -6], [96, 5.2, 19.2, -8], [74, 5.2, 24.4, -8], [22, 5.2, 29.6, 16]]) { k.box(w, h, 17 - (y - 14) * 0.3, { mat: 'ports', at: [x, y, 0], world: true }); k.box(w + 2, 0.6, 18.4 - (y - 14) * 0.3, flat(C.white, [x, y + h - 0.3, 0])); }
    for (const x of [-30, -6]) { k.cyl(5, 15, { ...flat(C.red, [x, 29.6, 0]), sides: 20 }); k.cyl(5.1, 4, { ...flat(C.white, [x, 36, 0]), sides: 20 }); k.cyl(5.15, 3, { ...flat(C.dark, [x, 42, 0]), sides: 20 }); for (const q of LR) k.cone(2.4, 5, { ...flat(C.dark, [x + q * 2.7, 44.4, 0]), rot: [0, 0, -q * 12], sides: 5 }); for (const q of LR) k.ball(0.9, flat(C.lamp, [x + q * 1.9, 39, 4.7])); }
    k.box(0.8, 22, 0.8, flat(C.white, [44, 15, 0])); k.tube([[72, 15, 0], [44, 36, 0], [12, 35, 0]], 0.18, flat(C.dark, [0, 0, 0], { sides: 3, straight: true })); k.sign({ at: [48, 7.6, 10.4], size: [30, 4.6], text: 'S.S. CATNAP', fg: C.cream, font: 'serif' });
    // it snores
    const Z: [number, number][] = [[-1, 1], [1, 1], [1, 0.55], [-0.2, -0.55], [1, -0.55], [1, -1], [-1, -1], [-1, -0.55], [0.2, 0.55], [-1, 0.55]]; for (const [x, y, s] of [[-12, 52, 2.6], [-19, 60, 3.8], [-29, 71, 5.4]]) k.group({ at: [x, y, 0], scale: s, rot: [0, 0, 8] }, () => k.extrude(Z.slice().reverse(), 0.5, flat('#fff3e2', [0, 0, 0])));
  } });
}

// ------------------------------------------------------------------------------------------------------- the tuna parade

/** Round and round under the roof of the ice hall, against you over the main road, with you over the fast belt: nine tunas, and one that has been chosen. */
function parade(k: TrackKit): void {
  const xa = -306, xb = -287, za = 104, zb = 186, R = (xb - xa) / 2, cx = (xa + xb) / 2, y = HALL.top - 2.6, side = zb - za, bend = Math.PI * R, L = 2 * (side + bend), n = 10;
  const at = (s0: number): [number, number, number] => { // x, z and heading, s units along the chain
    let s = ((s0 % L) + L) % L; if (s < side) return [xb, za + s, 0]; s -= side; if (s < bend) return [cx + Math.cos(s / R) * R, zb + Math.sin(s / R) * R, -s / R];
    s -= bend; return s < side ? [xa, zb - s, -Math.PI] : [cx - Math.cos((s - side) / R) * R, za - Math.sin((s - side) / R) * R, -Math.PI - (s - side) / R];
  };
  k.prop('tuna', () => { // hangs from the origin by its tail, seen from the side by whoever it comes toward
    const blue: Hex = '#46769f', silver: Hex = '#e8f0f2', fin: Hex = '#335a7f'; k.torus(0.42, 0.13, { ...shiny(C.steel, [0, -0.1, 0]), rot: [90, 0, 0], seg: 12, sides: 5 }); k.cyl(0.1, 1.6, shiny(C.steel, [0, -1.7, 0], { sides: 5 }));
    k.extrude([[-1.9, -0.9], [-0.9, -1.75], [-0.3, -2.6], [0.3, -2.6], [0.9, -1.75], [1.9, -0.9], [0.9, -1.3], [0, -1.7], [-0.9, -1.3]].reverse() as [number, number][], 0.2, flat(fin, [0, 0, 0]));
    k.ball(1, shiny(blue, [0, -4.75, 0], { scale: [1.24, 2.75, 0.86], seg: 11 })); k.ball(1, shiny(silver, [0.3, -4.85, 0], { scale: [1.06, 2.58, 0.88], seg: 10 }));
    k.extrude([[-1, -4.9], [-2.1, -3.1], [-0.9, -3.7]].reverse() as [number, number][], 0.16, flat('#f0b93f', [0, 0, 0])); k.extrude([[1.1, -4.3], [2, -2.9], [0.9, -3.4]], 0.16, flat('#f0b93f', [0, 0, 0]));
    for (const q of LR) { for (const h of [-2.75, -3.05]) k.cone(0.12, 0.42, flat('#f0b93f', [q * 0.52, h, 0], { rot: [0, 0, -q * 70], sides: 4 })); k.ball(0.33, flat(C.white, [0.1, -6.2, q * 0.6], { seg: 7 })); k.ball(0.17, flat(C.dark, [0.12, -6.24, q * 0.86], { seg: 5 })); k.ball(0.8, flat(fin, [0.42, -5.1, q * 0.88], { scale: [0.34, 0.95, 0.12], rot: [0, 0, 24], seg: 7 })); }
    k.tube([[0.2, -7.42, 0.2], [0.62, -7.02, 0.44], [0.86, -6.74, 0.34]], 0.07, flat(fin, [0, 0, 0], { sides: 4 }));
  });
  k.tube(Array.from({ length: 60 }, (_, i): V3 => { const [x, z] = at((i / 60) * L); return [x, y + 0.15, z]; }), 0.3, { ...shiny(C.rope, [0, 0, 0]), sides: 6, closed: true, solid: false });
  k.deco(() => { for (const z of [106, 128, 150, 172]) for (const x of [xa, xb]) k.box(0.5, 2, 0.5, flat(C.iron, [x, y + 0.3, z])); });
  for (let i = 0; i < n; i++) k.mover('tuna', { solid: false, castShadow: false, motion: (t, p, q) => { const [x, z, a] = at(t * 4.4 + (i * L) / n); p.set(x, y, z); q.setFromAxisAngle(UP, a).multiply(new Quaternion(Math.sin(0.04 * Math.sin(t * 1.9 + i * 2)), 0, Math.sin(0.05 * Math.sin(t * 1.4 + i * 1.3)), 1).normalize()); }, build: () => { k.place('tuna', { at: [0, 0, 0] }); if (i === 3) hugger(k); } });
}
/** Has found the one. Will not be talked out of it. */
function hugger(k: TrackKit): void {
  const fur: Hex = '#f0994a', pale: Hex = '#ffe9cf', dark: Hex = '#b9622f'; k.ball(1, flat(fur, [1.75, -4.9, 0.1], { scale: [0.92, 1.5, 0.95] })); k.ball(0.98, flat(fur, [1.62, -2.95, 0.5], { scale: [1.12, 0.96, 0.98] })); k.ball(0.55, flat(pale, [1.5, -3.25, 1.2], { scale: [1.15, 0.75, 0.6] }));
  for (const q of LR) {
    k.cone(0.42, 0.85, flat(fur, [1.62 + q * 0.66, -2.35, 0.45], { rot: [0, 0, -q * 16], sides: 4 })); k.tube([[1.62 + q * 0.42 - 0.24, -2.86, 1.42], [1.62 + q * 0.42, -2.72, 1.47], [1.62 + q * 0.42 + 0.24, -2.86, 1.42]], 0.07, flat(C.dark, [0, 0, 0], { sides: 4 })); // eyes shut, smiling
    k.tube([[1.5, -4, q * 0.7], [0.4, -3.8, q * 1.18], [-0.9, -4, q * 0.95]], 0.36, flat(fur, [0, 0, 0], { sides: 7 })); k.ball(0.42, flat(pale, [-1, -4.02, q * 0.9])); k.tube([[1.7, -5.9, q * 0.6], [0.6, -6.1, q * 1.05], [-0.4, -5.8, q * 1]], 0.4, flat(fur, [0, 0, 0], { sides: 7 })); k.ball(0.45, flat(pale, [-0.5, -5.78, q * 0.98]));
  }
  k.ball(0.13, flat(C.pink, [1.5, -3.02, 1.52])); for (const x of [-0.3, 0, 0.3]) k.box(0.13, 0.5, 0.12, flat(dark, [1.62 + x, -2.35, 1.12 - Math.abs(x) * 0.3], { rot: [-38, 0, 0] })); for (const [h, r] of [[-4, 0.84], [-4.7, 0.99], [-5.4, 0.96]]) k.ball(r, flat(dark, [1.84, h, 0.1], { scale: [0.94, 0.13, 0.97] }));
  k.tube([[2.1, -6, 0], [2.7, -7, 0.1], [2.5, -8.3, 0.1], [3.2, -9, 0.2]], (t) => 0.3 - 0.1 * t, flat(fur, [0, 0, 0], { sides: 7 }));
  for (const q of LR) { k.box(4, 1.7, 0.14, flat(C.cream, [0, -1.95, q * 0.3])); k.sign({ at: [0, -1.1, q * 0.4], rot: q > 0 ? 0 : 180, size: [3.8, 1.6], text: 'MINE', fg: C.red, bg: C.cream, border: C.red }); }
}

// ------------------------------------------------------------------------------------------------------------ what it smells of

/** Everything smells incredible. Fresh is pink; less fresh is green. */
function scents(k: TrackKit): void {
  k.mat('scent', { color: '#ffffff', shade: 'glass', alpha: 0.85, double: true, ink: 0, glsl: 'float y = uv.y/9., c = 1.6 + (.2 + .95*y)*sin(uv.y*.95 - time*1.8 + wpos.x*.9 + wpos.z*.3), d = abs(uv.x - c), r = mix(.46,.13,y); alpha *= smoothstep(r, r*.6, d)*smoothstep(0.,.1,y)*smoothstep(1.,.5,y); if(alpha < .02) discard; emissive = albedo*.35;' });
  const wisp = (at: V3, tint: Hex, scale = 0.8, rot = -62): void => { k.group({ at, rot, scale }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint, solid: false })); }; // turned toward those who come running
  for (const x of [23.5, 49.5, 62.5, 76]) { wisp([x - 0.9, 5.4, -14.4], '#ff9db0'); wisp([x + 1, 5.6, -14.9], '#ffb8a0', 0.66); }
  for (const [x, z, s] of [[26.4, -11.8, 1.1], [29.6, -11.4, 1.4], [33, -11.8, 1.2], [36.6, -12.2, 0.9]]) wisp([x, 4.4, z], '#9ed04f', s); // LESS FRESH FISH
  wisp([68, 4.6, -11.8], '#ffd766', 0.9); wisp([71, 4.6, -11.8], '#ffd766', 0.7);
}

// --------------------------------------------------------------------------------------------------- those who came to watch

function audience(k: TrackKit): void {
  const see = (at: V3, yaw: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave', coat?: number): void => { k.spectator(at, yaw, { pose, coat }); };
  see([24.4, 0, -10.6], -60, 'wave'); see([37.6, 0, -10.2], -40, 'sit'); see([49.6, 5.6, -14.9], -30, 'loaf'); see([62.2, 5.6, -14.9], -30, 'sit'); see([-6, 0, -12.8], 60, 'wave'); see([-9.4, 0, -12.4], 70, 'sit'); // the quay
  see([95.2, 0, 24.6], 150, 'sit'); see([92, 0, 17.4], 160, 'sleep'); // by the gangplank
  see([113.6, 14.98, 84], 200, 'sleep', 0); see([114.4, 14.98, 96.6], 190, 'loaf'); // on the roof of the deckhouse
  see([118.8, -1.1, 206], -110, 'sit'); see([104, -1.1, 235.2], 180, 'wave'); see([84, -1.1, 235.2], 170, 'loaf'); // round the landing stage
  see([-70, 18.8, 234.8], 160, 'sit'); see([-104, 18.8, 234.8], 150, 'wave'); see([-128, 18.8, 235], 120, 'loaf'); see([-183.4, 11.85, 220.2], 110, 'sit'); // on the boxes
  see([-315, HALL.y + 7, 112], 70, 'sit'); see([-315, HALL.y + 7, 96], 80, 'sleep'); see([-271, HALL.y + 7, 104], -90, 'wave'); // packing takes breaks
  see([-226, 2, -9.6], -30, 'wave'); see([-233, 2, -13], -20, 'sit'); see([-214.2, 2, 20.6], 216, 'loaf'); see([-189.8, 5.05, 7.5], 235, 'sleep', 3); // on the rock, and one who did roll in the catnip
  see([-88, 0, -13], -70, 'wave'); see([-84.4, 0, -13.4], -80, 'sit'); // where cats fall out of the sky
}

// ------------------------------------------------------------------------------------------------ whatever stands too near an edge

function breakables(k: TrackKit): void {
  knockRow(k, ['can', 'fruit', 'can', 'bottle'], [-62, 0.1, -7.7], [-50, 0.1, -7.7], 5); knockRow(k, ['bottle', 'can', 'bowl'], [66, 0.1, -7.2], [76, 0.1, -6.6], 4);
  for (const [x, z, n] of [[100, 84, 'mug'], [109.9, 88.6, 'bottle'], [100, 95, 'bowl'], [109.9, 99.4, 'mug']] as const) knock(k, n, [x, 6, z]); // the crew's breakfast
  for (const [z, look] of [[85, 1], [88.4, 0], [97, 2]] as const) knock(k, 'figurine', [93, 15, z], { look });
  for (const x of [52, 32, 8, -14, -30]) { const [, y, z] = onWalk(x), q = x % 4 ? 1 : -1; knock(k, x > 0 ? 'lantern' : 'jar', [x, y, z + q * 6.7], { look: 0 }); }
  knockRow(k, ['plate', 'glass', 'plate', 'bowl'], [-1, PIER.y, 213.4], [-13, PIER.y, 213.4], 5); // somebody's picnic
  knockRow(k, ['can'], [STACKS.a[0] + 4, STACKS.a[1], 208.2], [STACKS.a[0] - 6, STACKS.a[1], 208.2], 4); knockRow(k, ['can', 'can', 'jar'], [-276.4, HALL.loft, 128], [-275.6, HALL.loft, 101], 4); // right down the middle of the loft
  const y = POSTS[0].y; knock(k, 'vase', [-207.6, y, 10], { look: 0 }); knock(k, 'pot', [-205.6, y, 9.8], { look: 0 }); knock(k, 'vase', [-203.6, y, 10], { look: 1 }); knock(k, 'pot', [-206.8, y, 18], { look: 1 }); knock(k, 'vase', [-204.4, y, 18.2], { look: 2 }); // the keeper's collection
  for (const q of LR) knock(k, 'lantern', [-212.4, 2.1, 0.4 + q * 6.4], { look: 0 }); knockRow(k, ['fruit', 'bottle', 'fruit'], [-78, 0.1, -6.6], [-70, 0.1, -6.6], 3);
}

/** Things that are heard once, by whoever comes past. */
function noises(k: TrackKit): void {
  const ring = (sound: string, center: V3, size: V3): void => { k.zone('trigger', center, size, { name: `sfx:${sound}` }); };
  ring('bell', [105, 11, 122], [13, 10, 8]); ring('creak', [PALLET[0], 13, PALLET[2]], [20, 8, 26]); ring('crowd', [CHUTE.pts[8].p[0], 13, CHUTE.pts[8].p[2]], [26, 16, 26]); ring('gong', [-190, 38, 0], [8, 9, 16]); // all aboard; the pallet; the jury; the fog bell in the lamp room
  // the whale: first one only feels it, then the sea comes down again, then she breathes out
  for (const [sound, a] of [['thunder', 0], ['splash', 1.5], ['steam', 2.5]] as const) k.zone('trigger', [40, 14, 100], [230, 70, 290], { name: `sfx:${sound}`, when: (t, c) => { const s = since(t, c); return s > a && s < a + 0.8; } });
}

/** Rooms sound like rooms. */
function echoes(k: TrackKit): void {
  k.zone('reverb', [105, 10, 92], [12, 9, 25], { power: 0.45, name: 'deckhouse' }); k.zone('reverb', [7, 4, 218], [114, 13.6, 32], { power: 0.6, name: 'pier' }); k.zone('reverb', [-283, 23, 149], [78, 22, 182], { power: 0.9, name: 'hall' }); k.zone('reverb', [TOWER.x + 16, 14, TOWER.z - 2], [28, 26, 46], { power: 0.6, name: 'gallery' });
}

// ------------------------------------------------------------------------------------------------------------------ the scent

/** Kibble lies where a clever cat would go. */
export function kibble(k: TrackKit, line: V3[]): void {
  const arc = (a: V3, b: V3, up: number): V3[] => [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + up, (a[2] + b[2]) / 2], b];
  k.kibble([[40, 0.1, 3], [45.6, 0.7, 6], [51, 3.3, 11]], 3).kibble(arc([54, 5, 14], [72, 5.6, 34], 3.4), 4).kibble(arc([84.4, 4.6, 47.6], [95, 6.4, 59.6], 2.8), 3); // over the barge
  k.kibble([[96, 8.4, 78.3], [96, 13.6, 78.3]], 3, 0).kibble(line.slice(2), 5, 0.9); // up the net and down the wire
  BOATS.forEach((_, i) => k.kibble([onBoat(i, -3), onBoat(i, 5)], 2)); // from boat to boat
  k.kibble([[45, 3.4], [22, 0.5], [-4, -3.4], [-24, 0]].map(([x, off]): V3 => { const p = onWalk(x); return [x, p[1], p[2] + off]; }), 5); // round the crabs
  const [h0, h1] = HOPS; k.kibble([[h0.at[0] - 1, 3, h0.at[2]], [-58, 8.4, 206.4], [-65, 7.4, 204.8]], 3).kibble([[h1.at[0] - 1, 7.6, h1.at[2]], [-83, 13.6, 204.3], [-90, 12.4, 204]], 3); // boing, boing
  k.kibble([30, 38, 46, 54, 62].map((a) => onBend(a, 1.1, 4.9)), 5, 0); // along the sisal
  k.kibble(arc([-290, HALL.y, 149], [-290, HALL.y, 121], 3.6), 4).kibble([[BELT.x - 2.4, BELT.y, 150], [BELT.x - 2.4, BELT.y, 122]], 3); // over one belt, along the other
  k.kibble(beside(CHUTE.pts.slice(5, -3).map((b) => b.p), -4.4), 5, 1.4); // high on the outside of the bend
  k.kibble([[POSTS[0].x - 0.9, 6, POSTS[0].z], [POSTS[0].x - 0.9, 14.6, POSTS[0].z]], 3, 0).kibble(ZIP.slice(1), 5, 0.9); // the keeper's way
  k.kibble(beside(RAMP.pts.slice(-9, -3).map((b) => b.p), -2.6), 3).kibble([[-168, 36.6, 0], [-146, 29, 0], [-120, 17, 0], [-98, 6.6, 0]], 6, 0); // follow these, and you are home
}

/** Encouragement on the outer wall of the spiral, for whoever climbs it: how far along the ramp (0..1), and what it says. */
export function encouragement(k: TrackKit): void {
  const P = RAMP.pts; for (const [u, text, w] of [[0.5, 'HALFWAY', 6.4], [0.62, 'HALFWAY (REALLY)', 9], [0.75, 'DO NOT LOOK DOWN', 9], [0.88, 'YOU LOOKED', 7.4]] as const) {
    const f = u * (P.length - 1), i = Math.floor(f), a = P[i], b = P[i + 1], t = f - i, dx = b.p[0] - a.p[0], dz = b.p[2] - a.p[2], l = Math.hypot(dx, dz), out = a.w + 0.4; const x = lerp(a.p[0], b.p[0], t) - (dz / l) * out, z = lerp(a.p[2], b.p[2], t) + (dx / l) * out, y = lerp(a.p[1], b.p[1], t);
    k.group({ at: [x, y + 0.6, z], rot: Math.atan2(-dx, -dz) / RAD - 14 }, () => { k.box(0.6, 5.2, 0.6, flat(C.white, [0, 0, 0], ghost)); k.ball(0.55, flat(C.red, [0, 5.4, 0], ghost)); k.box(w + 0.5, 2.5, 0.3, flat(C.wood, [w / 2 + 0.4, 2.2, 0.1], ghost)); k.tube([[0, 0.7, 0], [w * 0.55, 2.3, 0]], 0.16, flat(C.white, [0, 0, 0], { solid: false, sides: 5, straight: true })); k.sign({ at: [w / 2 + 0.4, 3.45, 0.3], size: [w, 2], text, fg: C.dark, bg: C.cream, border: C.red, font: 'hand' }); }); // on an arm that reaches out over the wall
    if (u < 0.8) gull(k, [x + (dx / l) * 6, y + 2.4, z + (dz / l) * 6], { rot: Math.atan2(-dx, -dz) / RAD - 40, scale: 0.28 });
  }
}
