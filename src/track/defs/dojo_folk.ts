// Shadowpaw Keep: who lives here. Ninja cats who are quite sure that nobody can see them, armour with ears, daruma to bowl over, and the board over the finish line.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { HALL, polar, SPIN } from './dojo_castle.ts';
import { CREAM, ease, GOLD, INDIGO, RED, sheet, STAGE, torii, Y } from './dojo_kit.ts';

const UP = new Vector3(0, 1, 0), RIGHT = new Vector3(1, 0, 0);
export const LINE_Z = -75;

/** The finish: chequers under the vermilion gate, and between its beams a board that turns over when the gong sounds. */
/** `back`: to be read by those who come from the other side. */
export function finish(k: TrackKit, back = false): void {
  k.mat('chequer', { tex: 'checker', color: '#fff4dc', color2: '#2a3160', scale: 6, emissive: 0.08 }); torii(k, [0, 0, LINE_Z], 0, 22, 17, false);
  k.box(18, 0.06, 3, { mat: 'chequer', at: [0, 0.15, LINE_Z], world: true, solid: false });
  const turn = (hide: (f: number) => boolean) => (_t: number, p: Vector3, q: Quaternion, c: { finalT: number }): void => { p.set(0, hide(c.finalT) ? -400 : 15.86, LINE_Z); q.setFromAxisAngle(RIGHT, Math.PI * ease(c.finalT * 0.8)); };
  k.mover('finishboard', { solid: false, motion: turn(() => false), build: () => { k.box(20.4, 2.3, 0.5, { mat: 'black', at: [0, -1.15, 0] }); for (const s of [-1, 1]) k.cyl(0.3, 1.2, { mat: 'gold', at: [s * 10.2, 0, 0], rot: [0, 0, s * -90], sides: 8 }); } });
  const say = (text: string, fg: string, bg: string) => k.sign({ at: [0, 0, back ? 0.32 : -0.32], rot: back ? 0 : 180, size: [19.6, 2.1], text, font: 'brush', fg, bg, border: GOLD }); // each only while it is needed: nobody should read the other one from behind
  k.mover('finishname', { solid: false, motion: turn((f) => f > 1.1), build: () => say('SHADOWPAW KEEP', CREAM, INDIGO) }); k.mover('finishword', { solid: false, motion: turn((f) => f < 0.1), build: () => k.group({ rot: [180, 0, 0] }, () => say('F  I  N  I  S  H', RED, CREAM)) });
}

/** A curved patch on the front of a ball: eye slits and faces. Angles in radians. */
function patch(k: TrackKit, c: V3, r: number, squash: number, yaw: number, p0: number, p1: number, mat: string): void {
  const s = G.shape(); sheet(s, 8, 3, (u, v) => { const a = (u - 0.5) * 2 * yaw, b = p0 + (p1 - p0) * v; return [c[0] + r * Math.sin(a) * Math.cos(b), c[1] + r * squash * Math.sin(b), c[2] + r * Math.cos(a) * Math.cos(b)]; }, (u, v) => [u, v]); k.add(s, { mat, solid: false });
}

function ninjas(k: TrackKit, spin: number, turn: number): void {
  k.mat('hood', { color: '#3a4a8c' }); k.mat('scarf', { color: RED, double: true, sway: 0.09, surf: 'ghost' }); const N = { mat: 'hood', solid: false } as const;
  const head = (at: V3): void => {
    k.ball(0.74, { ...N, at, squash: 0.88, seg: 14 }); for (const s of [-1, 1]) k.cone(0.32, 0.78, { ...N, at: [at[0] + s * 0.42, at[1] + 0.36, at[2] - 0.04], rot: [0, 0, s * -17], sides: 6 }); patch(k, at, 0.765, 0.88, 0.98, 0, 0.52, 'skin');
    for (const s of [-1, 1]) { k.ball(0.17, { mat: 'lamp', at: [at[0] + s * 0.27, at[1] + 0.15, at[2] + 0.66], seg: 8, solid: false }); k.ball(0.075, { mat: 'pupil', at: [at[0] + s * 0.24, at[1] + 0.15, at[2] + 0.81], seg: 6, solid: false }); k.box(0.44, 0.13, 0.12, { ...N, at: [at[0] + s * 0.28, at[1] + 0.27, at[2] + 0.68], rot: [0, 0, s * 20] }); } // frowning: this is serious work
    k.torus(0.5, 0.17, { mat: 'scarf', at: [at[0], at[1] - 0.6, at[2] - 0.12], sides: 6, seg: 12, solid: false });
    for (const [x, y, z] of [[1.5, 0.35, -2.4], [0.5, -0.05, -2.8]]) k.cloth([at[0] - 0.22, at[1] - 0.5, at[2] - 0.5], [at[0] + 0.24, at[1] - 0.62, at[2] - 0.5], [at[0] + x + 0.4, at[1] + y - 0.35, at[2] + z], [at[0] + x - 0.1, at[1] + y, at[2] + z], { mat: 'scarf', wave: 0.22, folds: 1.6, seg: 6, solid: false });
  };
  k.prop('ninja', () => { // arms crossed, sword on the back. The sword used to be a herring
    k.lathe([[0, 0], [0.62, 0.04], [0.8, 0.5], [0.68, 1.1], [0.42, 1.56], [0, 1.7]], { ...N, sides: 12 }); head([0, 2.1, 0.1]);
    for (const s of [-1, 1]) { k.ball(0.28, { ...N, at: [s * 0.36, 0.14, 0.62], squash: 0.62, seg: 8 }); k.tube([[s * 0.58, 1.36, 0.1], [s * 0.6, 1, 0.55], [s * -0.2, 1.08 + s * 0.06, 0.8]], 0.19, { ...N, sides: 6, step: 0.3 }); }
    k.tube([[0, 0.2, -0.6], [0.2, 0.3, -1.3], [0.5, 1, -1.5], [0.35, 1.6, -1.2]], 0.15, { ...N, sides: 6, step: 0.35 });
    k.tube([[-0.85, 0.7, -0.72], [0.95, 2.7, -0.72]], 0.07, { mat: 'muzzle', sides: 5, straight: true, step: 9, solid: false }); for (let i = 0; i < 5; i++) { const t = 0.2 + i * 0.15; k.box(0.62 - i * 0.07, 0.07, 0.07, { mat: 'muzzle', at: [-0.85 + 1.8 * t, 0.7 + 2 * t, -0.72], rot: [0, 0, -42], solid: false }); } k.extrude([[0, 0], [-0.36, 0.56], [0, 0.4], [0.36, 0.56]], 0.08, { mat: 'muzzle', at: [0.92, 2.66, -0.72], rot: [0, 0, -42], solid: false });
  });
  k.prop('ninjaLow', () => { // flat on a beam, looking down at you
    k.ball(0.78, { ...N, at: [0, 0.82, -0.7], scale: [0.86, 0.86, 1.3], seg: 12 }); head([0, 1, 0.72]); for (const s of [-1, 1]) { k.tube([[s * 0.42, 0.8, -0.1], [s * 0.62, 0.24, 0.5], [s * 0.5, 0.12, 1.1]], 0.2, { ...N, sides: 6, step: 0.35 }); k.ball(0.42, { ...N, at: [s * 0.55, 0.38, -1.1], squash: 0.9, seg: 8 }); }
    k.tube([[0, 0.8, -1.6], [0, 1.3, -2.1], [0.2, 2.1, -2.2], [0.5, 2.6, -1.9]], 0.15, { ...N, sides: 6, step: 0.4 });
  });
  const stand = (at: V3, rot: number, s = 1.5) => k.place('ninja', { at, rot: rot + turn, scale: s, solid: false }), low = (at: V3, rot: number, s = 1.5) => k.place('ninjaLow', { at, rot: rot + turn, scale: s, solid: false }), hang = (at: V3, rot: number, s = 1.35) => k.place('ninja', { at, rot: [180, rot + turn, 0], scale: s, solid: false });
  stand([0, 19.2, LINE_Z], 180, 1.7); stand([-8.4, 14.2, 35.6], 180); low([4.8, 15, 117.8], 180); low([-3.6, 15, 117.8], 172); // on the gate, over the scroll, over the way to the stage
  for (const [x, z] of [[9.5, 34], [-12, 76], [6, 90], [13, 104]]) hang([x, 24, z], 0); for (const [x, z] of [[-90, 191], [-126, 191], [-114, 180.5]]) hang([x, 16.95, z], -90); // like bats, under the beams
  for (const x of [122, 146]) stand([x, 41, -34], 0, 1.7);
  k.mover('watchers', { solid: false, motion: (t, p, q) => { p.set(STAGE.x, Y.hall + 15.2, STAGE.z); q.setFromAxisAngle(UP, -spin * t); }, build: () => { stand([6.4, 0, 0], 0); low([-5.6, 0, 0], 180); } });
}

/** A suit of armour for a cat of rank, sitting on its own box. */
function armour(k: TrackKit): void {
  k.prop('yoroi', () => {
    const o = { solid: false } as const; k.box(3.4, 1.7, 2.6, { mat: 'black' }); k.box(3.5, 0.24, 2.7, { mat: 'gold', at: [0, 1.5, 0], ...o }); for (const x of [-1.7, 1.7]) for (const z of [-1.3, 1.3]) k.box(0.3, 1.78, 0.3, { mat: 'gold', at: [x, 0, z], ...o });
    for (let i = 0; i < 4; i++) { k.cyl(1.62 - i * 0.13, 0.4, { mat: i % 2 ? 'gold' : 'lacquer', at: [0, 1.75 + i * 0.4, 0], r2: 1.52 - i * 0.13, sides: 12, scale: [1, 1, 0.8], ...o }); k.cyl(1.16 + i * 0.05, 0.42, { mat: i % 2 ? 'noren' : 'lacquer', at: [0, 3.35 + i * 0.42, 0], r2: 1.2 + i * 0.05, sides: 12, scale: [1, 1, 0.78], ...o }); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(1.24 + i * 0.08, 0.44, 0.24, { mat: i % 2 ? 'gold' : 'lacquer', at: [s * (1.72 + i * 0.13), 4.6 - i * 0.42, 0], rot: [0, 90, s * 17], ...o });
    k.ball(0.92, { mat: 'black', at: [0, 5.85, 0], squash: 0.95, seg: 12, ...o }); patch(k, [0, 5.75, 0.02], 0.97, 0.95, 0.85, -0.62, -0.02, 'lacquer'); patch(k, [0, 5.75, 0.02], 0.98, 0.95, 0.7, 0.05, 0.3, 'pupil'); for (const s of [-1, 1]) k.ball(0.13, { mat: 'lamp', at: [s * 0.36, 5.92, 0.9], seg: 6, ...o }); // is somebody in there?
    k.lathe([[1.75, 5.5], [1.35, 6.05], [1.1, 6.3]], { mat: 'lacquer', sides: 14, ...o }); k.ball(1.08, { mat: 'black', at: [0, 6.3, 0], part: 0.5, seg: 14, ...o }); k.torus(1.08, 0.12, { mat: 'gold', at: [0, 6.3, 0], sides: 6, seg: 18, ...o });
    for (const s of [-1, 1]) { k.cone(0.44, 1.05, { mat: 'black', at: [s * 0.62, 6.95, -0.1], rot: [0, 0, s * -20], sides: 6, ...o }); k.cone(0.26, 0.6, { mat: 'pink', at: [s * 0.64, 7.05, 0.1], rot: [0, 0, s * -20], sides: 5, ...o }); }
    k.extrude([[0, 0.2], [0.9, 0.7], [1.5, 1.7], [1.2, 2.5], [1.15, 1.75], [0.7, 1.05], [0, 0.72], [-0.7, 1.05], [-1.15, 1.75], [-1.2, 2.5], [-1.5, 1.7], [-0.9, 0.7]], 0.14, { mat: 'gold', at: [0, 6.2, 1.02], rot: [-8, 0, 0], ...o });
    for (const s of [-1, 1]) for (const y of [0.1, -0.12]) k.tube([[s * 0.4, 5.42, 0.95], [s * 1.5, 5.42 + y * 2.2, 0.8]], 0.035, { mat: 'muzzle', sides: 4, straight: true, step: 9, ...o });
  });
  const y = Y.hall; for (const [x, z, r] of [[19.2, 13, -90], [19.2, 21.6, -90], [19.2, 42, -90], [-19.6, 13, 90], [-19.6, 26, 90], [-20.4, 72, 90], [-16.8, 110.4, 146], [14.4, 113.4, 190]]) k.place('yoroi', { at: [x, y, z], rot: r, scale: 1.12 });
}

/** Daruma: make a wish, paint one eye; when it comes true, paint the other one. Everybody here is still waiting for the second eye. */
function daruma(k: TrackKit, turn: number): void {
  k.knockKind('daruma', { radius: 0.9, height: 1.8, sound: 'paper', build: () => {
    k.lathe([[0, 0], [0.52, 0.03], [0.9, 0.5], [0.95, 0.92], [0.74, 1.42], [0.36, 1.68], [0, 1.74]], { mat: 'lacquer', sides: 16 }); for (const s of [-1, 1]) k.cone(0.26, 0.56, { mat: 'lacquer', at: [s * 0.44, 1.42, 0], rot: [0, 0, s * -22], sides: 6 }); patch(k, [0, 0.9, 0.05], 0.95, 0.9, 0.72, -0.18, 0.62, 'skin');
    k.ball(0.17, { mat: 'pupil', at: [0.3, 1.2, 0.86], seg: 7 }); k.torus(0.17, 0.035, { mat: 'pupil', at: [-0.3, 1.2, 0.87], rot: [74, -16, 0], sides: 4, seg: 10 }); k.ball(0.09, { mat: 'nose', at: [0, 1, 1], seg: 6 }); for (const s of [-1, 1]) k.box(0.4, 0.09, 0.08, { mat: 'pupil', at: [s * 0.32, 1.42, 0.78], rot: [0, 0, s * 18] }); for (const x of [-0.24, 0, 0.24]) k.box(0.07, 0.42, 0.06, { mat: 'gold', at: [x, 0.2, 0.86 - Math.abs(x) * 0.3], rot: [-14, 0, 0] });
  } });
  const put = (at: V3, rot: number) => k.knock('daruma', at, { rot: rot + turn }), y = Y.hall, hall = k.curve(HALL.map((p) => ({ p, w: 7.4 })), { step: 1 });
  for (const [z, side] of [[17, 1], [19.4, 1], [21.8, 1], [50, -1], [52.4, -1], [54.8, -1], [109, -1], [111.4, -1], [128, 1], [130.4, 1]]) { const f = hall.frames.find((q) => q.pos.z >= z)!; put([f.pos.x + f.right.x * side * 6.6, y + 0.04, z], 180 - side * 20); } // on the edges of the mats
  for (const x of [-86, -88.6, -91.2, -103, -105.6, -108.2, -130, -132.6]) put([x, y + 0.05, 192.4], 110); /* none where cats leap for the mat */ for (const a of [104, 112, 120, 150, 158]) put(polar(-140, 162, 30, a, y + 0.05), 186 - a);
  for (const x of [-22, -19.4, 8, 10.6, 13.2]) put([x, Y.attic + 0.05, 11.9], -110); for (const a of [70, 64, 58, 34, 28]) put(polar(108, -19, 31.4, a, 28 + (90 - a) * 0.0267 + 0.7), -a);
}

/** `back`: the stage turns the other way, and the daruma look at those who come from there. */
export function folk(k: TrackKit, back = false): void { ninjas(k, back ? -SPIN : SPIN, back ? 180 : 0); armour(k); daruma(k, back ? 180 : 0); }
