// BACKYARD BOLT, the carpenter's part: what makes a shed out of a box, a kennel out of another one, and a fortress out of wet sand. What cats run on and bump into stands in garden.ts.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { eyes, plant } from './garden_green.ts';
import { CREAM, RED, SUNNY, flat, gloss, slab } from './garden_looks.ts';
import { bone, gnome, notice, pennant, slipper } from './garden_things.ts';

type P2 = [number, number];

/** Boards along both edges of a gable, scalloped below. The gable is `w` wide at the eaves, `h` high, its peak at y = 0. */
function gingerbread(k: TrackKit, w: number, h: number, o: { at: V3; tint?: Hex; wide?: number }): void {
  const n = Math.round(w * 0.9), b = o.wide ?? 1.3, up: P2[] = [], low: P2[] = []; for (let i = 0; i <= n; i++) { const x = -w / 2 + (w * i) / n, y = -h * Math.abs((2 * x) / w); up.push([x, y + 0.25]); low.push([x, y - b - (i % 2 ? 0.55 : 0)]); }
  k.extrude([...up, ...low.reverse()], 0.45, { ...flat(o.tint ?? CREAM, o.at) });
}

/** The shed: local origin in the middle of its floor, 28 x 34 (z -21..13), eaves at 10, ridge along z at `ridge`. Its door looks along -z, its window along -x. */
export function shedTrim(k: TrackKit, ridge: number): void {
  k.box(28.7, 1.5, 34.7, { mat: 'brick', at: [0, -0.7, -4], world: true }); for (const s of [-1, 1]) for (const z of [-21, 13]) k.box(1.1, 10.8, 1.1, { ...flat(CREAM, [s * 13.9, 0, z]) }); // corners
  k.group({ at: [0, ridge - 0.1, -24.2] }, () => gingerbread(k, 32.6, 7.5, { at: [0, 0, 0] })); k.box(29, 0.7, 0.5, { ...flat(CREAM, [0, 9.6, -21.2]) });
  k.cyl(2.1, 0.5, { ...flat(CREAM, [0, 12.2, -24.1], { rot: [90, 0, 0] }), sides: 16 }); eyes(k, [0, 12.2, -24.5], 180, 1.5); // there is somebody in the roof
  // gutter with a ball in it, down to the water butt
  k.sweep([[-16.4, 9.7, -23.6], [-16.4, 9.9, 13]].map((p) => ({ p: p as V3 })), [[-0.7, 0.5], [-0.62, 0], [0, -0.35], [0.62, 0], [0.7, 0.5]], { ...flat('#7f8fa3'), straight: true, smooth: true }); k.ball(0.75, { ...gloss(SUNNY, [-16.4, 10.6, -2]), seg: 9 });
  k.tube([[-16.4, 9.5, -17.5], [-16.3, 8.2, -17.5], [-14.9, 7.2, -17.5], [-14.9, 5.4, -17.5], [-15.9, 4.7, -17.5]], 0.36, { ...flat('#7f8fa3'), sides: 6, step: 3 });
  k.group({ at: [-16.6, 0, -17.5] }, () => { k.lathe([[1.7, 0], [2.15, 1.6], [2.15, 3], [1.75, 4.5]], { ...flat('#4f7a5a'), sides: 12 }); for (const y of [0.9, 3.4]) k.torus(2.08, 0.13, { ...flat('#3a5a48', [0, y, 0]), seg: 12, sides: 4 }); k.cyl(1.7, 0.1, { mat: 'pond', at: [0, 4.3, 0], sides: 12 }); k.box(0.3, 0.5, 0.7, { ...gloss(SUNNY, [-2.1, 1.1, 0]) }); });
  // a stove pipe: at this time of the year, and nobody lives here
  k.cyl(0.8, 6, { ...flat('#5f6878', [-9.4, 11.4, 3]), sides: 9 }); k.cone(1.5, 1, { ...flat('#5f6878', [-9.4, 17.6, 3]), sides: 9 }); k.cyl(1.35, 0.5, { ...flat('#5f6878', [-9.4, 13, 3]), sides: 9 });
  for (const [x, z, a] of [[-6.2, -9, 4], [-11.8, -14, -6], [6.4, -16, 5]]) k.box(3.4, 0.25, 3, { mat: 'tomatoroof', at: [x, ridge - 0.35 - Math.abs(x) * 0.45, z], rot: [0, a, Math.sign(-x) * 24.2] }); // the spare tiles were a different colour
  // window: a warm workshop, and a plan
  k.group({ at: [-14, 0, -9], rot: -90 }, () => {
    k.group({ at: [0, 0, 0.56] }, () => { k.box(4.2, 2.6, 0.06, { ...flat('#c98a4c', [1.4, 5.9, 0]) }); k.tube([[-0.2, 6.3, 0.06], [0.8, 7.4, 0.06], [1.6, 6.5, 0.06], [2.8, 7.9, 0.06]], 0.09, { ...flat(RED), sides: 4, step: 1.5 }); for (const [x, y] of [[-0.2, 6.3], [2.8, 7.9]]) k.box(0.5, 0.5, 0.1, { ...flat(RED, [x, y - 0.25, 0.04], { rot: [0, 0, 45] }) }); });
    k.box(9.8, 0.8, 1.6, { ...flat(CREAM, [0, 2.9, 0.6]) }); gingerbread(k, 10.6, 1.6, { at: [0, 11.1, 0.7], wide: 0.7 });
    for (const s of [-1, 1]) { k.box(2.6, 6.4, 0.4, { ...flat('#5a9a94', [s * 6.2, 3.2, 0.3]) }); k.sign({ at: [s * 6.2, 6.4, 0.54], size: [1.8, 1.8], icon: 'heart', fg: CREAM }); }
  });
  // door side: tools, boots, a lamp, good advice
  k.group({ at: [0, 0, -21.4], rot: 180 }, () => {
    k.tube([[-7, 9, 0.2], [-7, 9.3, 1.6], [-7, 8.6, 1.9]], 0.16, { ...flat('#4a4560'), sides: 5, step: 1.4 }); k.cyl(0.75, 1.5, { mat: 'indoors', at: [-7, 6.9, 1.9], sides: 7 }); k.cone(1.15, 0.9, { ...flat('#4a4560', [-7, 8.4, 1.9]), sides: 7 }); k.cyl(0.95, 0.25, { ...flat('#4a4560', [-7, 6.7, 1.9]), sides: 7 });
    k.torus(1, 0.24, { ...flat('#8a8296', [0, 9.5, 0.9], { rot: [90, 0, 0] }), seg: 12, sides: 5, arc: 290 }); for (const [x, a] of [[6.6, 8], [7.9, -10]]) k.group({ at: [x, 0, 1.4], rot: a }, () => { k.cyl(0.62, 2.4, { ...gloss('#3f8a5a', [0, 0.4, -0.2]), sides: 8 }); slab(k, 1.15, 0.9, 2, gloss('#3f8a5a', [0, 0, 0.3])); k.torus(0.62, 0.13, { ...flat(SUNNY, [0, 2.8, -0.2]), seg: 8, sides: 4 }); });
  });
  for (const [x, z, hue] of [[-15.6, 0.6, 2], [-15.9, 4.2, 0], [-15.4, 7.6, 1]]) plant(k, 'hollyhock', [x, 0, z], { hue, scale: 0.95 }); for (const [x, hue] of [[9.8, 1], [12.4, 0]]) plant(k, 'hollyhock', [x, 0, -23], { hue, scale: 0.85 }); plant(k, 'daisy', [-16.2, 0, -3.4], { scale: 0.9 }); plant(k, 'poppy', [-16.4, 0, -13.8], { scale: 0.8 }); plant(k, 'grass', [-15, 0, 9]); plant(k, 'grass', [-15.2, 0, -20.6]);
}
/** Whoever sits at that table does not want to be seen: three pointed hats against the light, and now and then one of them ducks. World position of the window. */
export function plotters(k: TrackKit, at: V3): void {
  const hat = (x: number, w: number, h: number): void => { k.extrude([[x - w, 0], [x + w, 0], [x + w * 0.8, 1.1], [x + 0.2, 1.1 + h], [x - w * 0.8, 1.1]], 0.1, { mat: 'dark' }); };
  for (let i = 0; i < 3; i++) k.mover(`plotter ${i}`, { solid: false, motion: (t, p, q) => { const u = (t * (0.13 + i * 0.03) + i * 0.4) % 1, duck = Math.min(1, Math.max(0, Math.min((u - 0.7) / 0.03, (0.93 - u) / 0.05))); p.set(at[0], at[1] - 2.7 * duck + 0.08 * Math.sin(t * 5 + i), at[2] + [-2.7, 0.2, 2.9][i]); q.set(0, -Math.SQRT1_2, 0, Math.SQRT1_2); }, build: () => hat(0, 0.95 - 0.1 * i, 2.1 + 0.35 * i) });
}

/** The kennel: local origin on its floor, 15 wide, 17 deep, door along +z. Walls 9.5 high, ridge at 16.5. */
export function kennelTrim(k: TrackKit): void {
  const wall = { mat: 'barn', world: true }, door: P2[] = [[-4.4, -0.4], [4.4, -0.4]]; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; door.push([Math.cos(a) * 4.4, 4.2 + Math.sin(a) * 4.3]); }
  k.extrude([[-7.5, -0.5], [7.5, -0.5], [7.5, 9.6], [0, 15.6], [-7.5, 9.6]], 1, { ...wall, at: [0, 0, 8], holes: [door] }); k.extrude([[-7.5, -0.5], [7.5, -0.5], [7.5, 9.6], [0, 15.6], [-7.5, 9.6]], 1, { ...wall, at: [0, 0, -8] }); for (const s of [-1, 1]) { k.box(1, 10.1, 15, { ...wall, at: [s * 7, -0.5, 0] }); for (const e of [-1, 1]) k.box(1.1, 10, 1.1, flat(CREAM, [s * 7.3, -0.4, e * 8.3])); }
  k.sweep(Array.from({ length: 7 }, (_, i) => { const u = i / 3 - 1; return { p: [0, 16.7 - 0.8 * (1 - u * u), u * 10.4] as V3 }; }), [[-9.9, -8.1], [-5, -3.9], [0, 0], [5, -3.9], [9.9, -8.1], [9.9, -8.8], [0, -0.8], [-9.9, -8.8], [-9.9, -8.1]], { mat: 'shingle', smooth: false, caps: true }); // years of a big dog on the roof
  gingerbread(k, 19.4, 7.8, { at: [0, 16.4, 10.3] }); k.box(0.5, 0.5, 21, flat(CREAM, [0, 16.05, 0]));
  // the frame of the door has been chewed
  for (const a of [[[4.8, -0.4], [4.8, 2.1]], [[4.8, 3.6], [4.5, 5.8], [3.4, 7.7], [1.7, 8.8]], [[0.4, 9], [-1.7, 8.8], [-3.4, 7.7], [-4.5, 5.8], [-4.8, 4.2]], [[-4.8, 2.9], [-4.8, -0.4]]]) k.tube(a.map(([x, y]): V3 => [x, y, 8.6]), (u) => 0.55 - 0.3 * Math.abs(2 * u - 1) ** 6, { ...flat(CREAM), sides: 6, step: 1.6 });
  // inside: a lamp, a picture of his best friend, and what the family has been looking for
  k.box(13.6, 9.5, 0.4, { mat: 'den', at: [0, 0, 2] }); for (const s of [-1, 1]) k.box(0.3, 9.5, 6, { mat: 'den', at: [s * 6.3, 0, 5] }); k.box(13, 0.3, 6.4, { mat: 'wood', at: [0, -0.2, 5] }); k.box(8.4, 0.35, 1.7, { mat: 'wood', at: [0, 3, 3] });
  for (const [x, a, tint, pom] of [[-2.9, 12, '#ff8fba', '#fffaf0'], [-1, -8, '#4f8fd0', undefined], [1, 6, '#8fce58', SUNNY], [2.9, -14, RED, undefined]] as [number, number, Hex, Hex | undefined][]) slipper(k, { at: [x, 3.35, 3.2], rot: a, tint, pom });
  k.box(3.4, 3, 0.2, flat(SUNNY, [0, 5, 2.3], { rot: [0, 0, -4] })); k.sign({ at: [0, 6.5, 2.44], rot: [0, 0, -4], size: [2.8, 2.4], icon: 'cat', fg: '#3a2f4f', bg: '#ffd7e2' }); k.cyl(0.06, 1.4, { mat: 'dark', at: [2.9, 7.4, 4.4], sides: 4 }); k.ball(0.5, { mat: 'indoors', at: [2.9, 7.1, 4.4], seg: 8 }); k.lathe([[4.6, 0], [4.4, 0.9], [3.6, 0.9], [3.2, 0.3], [0, 0.3]], { mat: 'picnic', at: [0, 0.05, 5.6], sides: 14, scale: [1, 1, 0.62] });
  // his name, on what he likes best
  k.group({ at: [0, 10.9, 10.8], rot: [0, 0, -3] }, () => { bone(k, { at: [0, 0, 0], l: 11 }); k.sign({ at: [0, 0, 0.8], size: [6, 2.2], text: 'TINY', fg: '#a5432f', font: 'hand' }); }); notice(k, { at: [6.9, 0, 11.4], rot: 24, w: 6.6, posts: 1.6, tilt: -3, lines: [['POSTMEN', 1.4], ['WELCOME', 1.4]] });
  // the score, for everybody who comes round the bend
  k.group({ at: [-7.6, 0, 0], rot: -90 }, () => { notice(k, { at: [0, 0.9, 0.2], w: 14, mat: 'dark', tilt: 1.5, lines: [['CATS CHASED:', 1.7, CREAM], ['4312', 1.8, SUNNY], ['CAUGHT: 0', 1.8, '#ff9a7a']] }); });
  k.group({ at: [7.6, 0, 0], rot: 90 }, () => { k.box(6.2, 5.2, 0.3, flat(CREAM, [-1, 3.2, 0.1])); k.box(5, 4, 0.4, { mat: 'indoors', at: [-1, 3.8, 0.12] }); k.box(0.4, 4, 0.6, flat(CREAM, [-1, 3.8, 0.1])); k.box(5, 0.4, 0.6, flat(CREAM, [-1, 5.7, 0.1])); S.flowerBox(k, [-1, 1.6, 0.3], { scale: 0.5 }); k.group({ at: [5.4, 7.6, 0.2] }, () => { k.cyl(0.12, 0.6, { ...flat('#8a8296', [0, 0, 0], { rot: [90, 0, 0] }), sides: 5 }); k.torus(1.15, 0.24, { ...flat(RED, [0, -1.2, 0.35], { rot: [90, 0, 0] }), seg: 14, sides: 5 }); k.cyl(0.6, 0.14, { ...gloss(SUNNY, [0, -2.9, 0.3], { rot: [90, 0, 0] }), sides: 12 }); }); });
}

/** The fortress: origin under its gate, 16 wide, towers at x +-10.6. */
export function castleTrim(k: TrackKit): void {
  for (const e of [-1, 1]) { for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; k.ball(0.62, { ...flat(i % 2 ? CREAM : '#ffb8a0', [Math.cos(a) * 5, 2.6 + Math.sin(a) * 3.7, e * 2.6], { scale: [1, 1, 0.5] }), seg: 7 }); } }
  for (const [x, r, h] of [[10.6, 4.4, 7.4], [-10.6, 4.8, 8.8]]) { for (const y of [0.32, 0.66]) k.torus(r * (1 - y * 0.12), 0.32, { mat: 'sand', at: [x, h * y, 0], seg: 18, sides: 5 }); for (const e of [-1, 1]) { k.extrude([[-0.85, 0], [0.85, 0], [0.85, 1.7], [0, 2.7], [-0.85, 1.7]], 0.3, { mat: 'dark', at: [x, h * 0.42, e * r * 0.93], rot: [e * 4, 0, 0] }); } k.lathe([[r * 0.2, h + 1.2], [r * 0.62, h + 1.2], [r * 0.4, h + 3], [0, h + 4.6]], { mat: 'sand', at: [x, 0, 0], sides: 12 }); }
  pennant(k, { at: [10.6, 11.6, 0], h: 5, tint: '#36b3c4' }); N.starfish(k, [0, 7.6, 2.8], { scale: 0.62, rot: [90, 0, 0], solid: false } as object); N.shell(k, [5.4, 0.3, 5.4], { scale: 0.7, solid: false } as object);
  // the builders have gone in for tea
  k.group({ at: [16.6, 0, 6.4], rot: 30 }, () => { k.lathe([[1.7, 0], [2.3, 3.4], [2.5, 3.4], [2.5, 3.8], [2.2, 3.8], [1.6, 0.4]], { ...gloss(RED), sides: 14 }); k.torus(2.3, 0.16, { ...flat(CREAM, [0, 3.7, 0], { rot: [62, 0, 0] }), seg: 12, sides: 5, arc: 180 }); }); k.group({ at: [14.6, 0.4, 10.6], rot: [-62, 40, 0] }, () => { k.cyl(0.28, 5, { ...gloss(SUNNY), sides: 7 }); k.extrude([[-1.1, 0], [1.1, 0], [1.2, -2], [0, -3.2], [-1.2, -2]], 0.3, gloss(SUNNY)); });
  for (const [x, z, h, s, r] of [[-3, 3.4, RED, 0.5, 20], [3.4, 3.6, '#4f8fd0', 0.46, -20]] as [number, number, Hex, number, number][]) gnome(k, { at: [x + Math.sign(x) * 2.4, 0.15, z], rot: r, scale: s, hat: h });
}
