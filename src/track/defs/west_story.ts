// ONCE UPON A TAIL, part 17: what is told between the scenes. The marquis's stolen clothes over the river, the name on the mountain, what hangs over the ogre's road, and the end of the lion in the sand.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { LAP, popup, telling } from './west_book.ts';
import { BLUE, CREAM, DARK, GOLD, GREEN, INK, PURPLE, RED, RUST, TEAL, WOOD } from './west_look.ts';
import { flat, laneX, RAD, RANCH_ROAD, type XZ } from './west_plan.ts';
import { ground } from './west_land.ts';
import { post } from './west_props.ts';

// ------------------------------------------------------------------------------------------------------------- washing

const CUT = {
  trousers: [[-1.6, 0], [1.6, 0], [2, -5], [0.5, -5], [0, -1.8], [-0.5, -5], [-2, -5]], shirt: [[-1.4, 0], [1.4, 0], [3.3, -1.7], [2.5, -2.7], [1.5, -1.9], [1.6, -4.6], [-1.6, -4.6], [-1.5, -1.9], [-2.5, -2.7], [-3.3, -1.7]],
  sock: [[-0.6, 0], [0.6, 0], [0.6, -2.2], [2, -2.6], [2, -3.5], [-0.6, -3.5]], drawers: [[-1.8, 0], [1.8, 0], [2.1, -2.7], [0.4, -2.3], [0, -1.5], [-0.4, -2.3], [-2.1, -2.7]], cape: [[-1.5, 0], [1.5, 0], [2.6, -4.8], [1.3, -4.3], [0, -4.9], [-1.3, -4.3], [-2.6, -4.8]],
} satisfies Record<string, XZ[]>;
type Piece = [what: keyof typeof CUT, tint: Hex, dots?: Hex];
/** Clothes on a line between two posts. `a`, `b` = the feet of the posts, `h` = how high the line hangs above them, `scale` = whose clothes they are: 1 = a cat's, 3 = an ogre's. */
export function washing(k: TrackKit, a: V3, b: V3, what: Piece[], o: { h: number; scale?: number; posts?: [boolean, boolean] }): void {
  const s = o.scale ?? 1, dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), sag = L * 0.045, ya = a[1] + o.h, yb = b[1] + o.h, P = (t: number): V3 => [a[0] + dx * t, ya + (yb - ya) * t - sag * 4 * t * (1 - t), a[2] + dz * t], rot = Math.atan2(-dz, dx) / RAD;
  k.deco(() => {
    [a, b].forEach((p, i) => { if (o.posts?.[i] ?? true) { k.cyl(0.4 * Math.sqrt(s), o.h + 1, flat(DARK, [p[0], p[1] - 0.5, p[2]], { sides: 7, r2: 0.3 * Math.sqrt(s) })); k.ball(0.55 * Math.sqrt(s), flat(GOLD, [p[0], p[1] + o.h + 0.6, p[2]], { seg: 7 })); } });
    k.tube([0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(P), 0.12 * Math.sqrt(s), { ...flat(CREAM, [0, 0, 0]), sides: 5 });
    what.forEach(([w, tint, dots], i) => { const at = P((i + 1) / (what.length + 1)); k.group({ at: [at[0], at[1] + 0.1, at[2]], rot: [0, rot, i % 2 ? 3 : -3], scale: s }, () => {
      k.extrude(CUT[w] as XZ[], 0.22, { mat: 'leaf', tint, at: [0, 0, -0.11] }); for (const q of [-0.9, 0.9]) k.box(0.22, 0.8, 0.5, flat(WOOD, [w === 'sock' ? q * 0.4 : q, -0.4, 0]));
      if (dots) for (const [x, y] of w === 'drawers' ? [[-1.1, -0.8], [0.2, -0.7], [1.2, -1.5], [-1.4, -1.9]] : [[-0.8, -1], [0.7, -1.6], [-0.6, -2.6], [0.8, -3.4]]) k.cyl(0.3, 0.34, { ...flat(dots, [x, y, -0.17], { sides: 8 }), rot: [90, 0, 0] });
    }); });
  });
}

/** Chapter four. He says thieves have taken his clothes. They hang over the river, all of them, for everybody to see. */
function clothes(k: TrackKit, back: boolean): void {
  washing(k, [38, 0, -106], [38, 3.5, -78.6], [['shirt', CREAM], ['drawers', '#ffffff', RED], ['trousers', BLUE], ['sock', GOLD], ['cape', PURPLE, GOLD]], { h: 12, scale: 1.35 });
  washing(k, [81.4, 0, -90.4], [60.6, 3.5, -69.6], [['sock', RED], ['shirt', TEAL], ['drawers', '#ffffff', PURPLE], ['trousers', RUST]], { h: 12, scale: 1.35 });
  washing(k, [94.4, 4, -30], [69.8, 3.5, -30], [['trousers', GREEN], ['sock', CREAM], ['sock', CREAM], ['shirt', RED, CREAM], ['drawers', GOLD, INK]], { h: 11, scale: 1.35 });
  // how deep it was: a matter of whom one asks
  k.group({ at: [90, -8.4, -20], rot: back ? 8 : 188 }, () => { k.box(3.4, 15, 0.5, flat(CREAM, [0, 0, 0])); k.box(3.8, 0.5, 0.8, flat(RED, [0, 15, 0])); k.deco(() => { for (let i = 0; i < 14; i++) k.box(i % 2 ? 1 : 1.8, 0.16, 0.2, flat(i % 2 ? INK : RED, [(i % 2 ? -1.2 : -0.8) + (back ? 0.05 : 0), 1 + i, 0.26])); }); for (const [y, t] of [[2.6, '3 cm'], [7.6, '3 m'], [12.6, '3 km']] as const) k.sign({ at: [0.4, y, 0.3], size: [2, 0.95], text: t, fg: INK }); });
  post(k, [31, 0, -104.6], -62, 'STOLEN CLOTHES\n(found again)', { w: 9.4, h: 3.2, up: 3 });
}

// ------------------------------------------------------------------------------------------------------------- the name

/** Chapter five. As soon as the tale gets to the fields, somebody puts the marquis's name on the mountain, one letter after the other. */
function name(k: TrackKit): void {
  const text = 'CARABAS', z = 102.6; for (let i = 0; i < text.length; i++) { const x = 128 - i * 8.4, d = i % 2 ? 1.4 : 0; popup(k, `letter${i}`, { at: [x, 26.4 + d * 0.3, z + d], rot: 180 + (i % 3 - 1) * 5, s: 664, delay: i * 5, build: () => {
    k.box(7.4, 10.4, 0.5, flat(CREAM, [0, 1.4, 0])); k.box(8, 0.5, 0.8, flat(RED, [0, 11.6, 0])); k.box(8, 0.5, 0.8, flat(RED, [0, 1.2, 0])); for (const q of [-1, 1]) { k.box(0.5, 12, 0.5, flat(DARK, [q * 2.6, -0.6, -0.5])); k.box(0.4, 10, 0.4, { ...flat(DARK, [q * 2.6, 0, -3.4]), rot: [18, 0, 0] }); }
    k.sign({ at: [0, 6.6, 0.28], size: [7, 9.4], text: text[i], fg: i % 2 ? RUST : INK });
  } }); }
}

/** Those who work in the fields have been told what to say. What else there is to be brought in: sunflowers, and corn by the cart. */
function harvest(k: TrackKit): void {
  k.prop('sunflower', () => k.deco(() => {
    k.tube([[0, 0, 0], [0.3, 4, -0.2], [0, 8, 0]], 0.26, { ...flat('#7fa03a', [0, 0, 0], { sides: 5 }) }); for (const [y, q] of [[2.6, 1], [4.4, -1], [5.8, 1]] as const) k.ball(1.1, { mat: 'leaf', tint: '#8fae3e', at: [q * 1.1, y, 0], seg: 6, scale: [1.2, 0.18, 0.6], rot: [0, 0, q * 28] });
    k.group({ at: [0, 8.4, 0.2], rot: [14, 0, 0] }, () => { for (let i = 0; i < 12; i++) k.group({ rot: [0, 0, i * 30] }, () => k.cone(0.62, 1.9, { ...flat(i % 2 ? '#ffc92e' : '#ffb01e', [0, 1.35, 0], { sides: 4 }) })); k.cyl(1.6, 0.5, { ...flat('#7a4630', [0, 0, -0.1], { sides: 12 }), rot: [90, 0, 0] }); for (const q of [-1, 1]) k.ball(0.2, flat(INK, [q * 0.55, 0.3, 0.45], { seg: 5 })); k.tube([[-0.6, -0.3, 0.45], [0, -0.65, 0.5], [0.6, -0.3, 0.45]], 0.09, { ...flat(INK, [0, 0, 0]), sides: 4 }); });
  }));
  for (const [i, a] of [268, 277, 286, 304, 313, 338, 347, 6, 15, 24, 42, 51, 60, 69].entries()) { const r = 46.6 + (i % 3) * 0.7, x = 117 + r * Math.sin(a * RAD), z = 44 + r * Math.cos(a * RAD); k.place('sunflower', { at: [x, ground(x, z) - 0.2, z], rot: a + 180, scale: 0.85 + (i % 4) * 0.12, solid: false }); }
  // the cart, with a jam of its own
  const at: V3 = [148.6, ground(148.6, 85), 85]; k.group({ at, rot: 48 }, () => {
    k.box(9, 1, 5.4, { mat: 'planks', at: [0, 2.2, 0] }); k.deco(() => { for (const q of [-1, 1]) { k.box(9.4, 2, 0.3, flat(RED, [0, 3, q * 2.7])); for (const x of [-2.6, 2.6]) { k.cyl(1.9, 0.5, { ...flat(DARK, [x, 1.9, q * 3.1 - 0.25], { sides: 14 }), rot: [90, 0, 0] }); k.cyl(1.3, 0.6, { ...flat(GOLD, [x, 1.9, q * 3.1 - 0.3], { sides: 14 }), rot: [90, 0, 0] }); } }
      for (let i = 0; i < 22; i++) k.ball(0.72, { ...flat(i % 3 ? '#ffcf3a' : '#ffb52e', [-3.6 + (i % 7) * 1.2, 4 + Math.floor(i / 7) * 0.85, -1.4 + ((i * 5) % 4) * 0.95], { seg: 6 }), scale: [0.8, 0.8, 1.6] }); });
  });
  k.spectator([at[0] - 1, at[1] + 6.4, at[2]], 220, { pose: 'sleep', coat: 6 }); k.spectator([at[0] - 7, at[1], at[2] + 1.6], 215, { pose: 'wave', coat: 1 });
}

// --------------------------------------------------------------------------------------------------- the ogre's road

const WANTED: [string, string][][] = [
  [['WANTED', 'one cat. Boots.'], ['WANTED', 'one BIG cat. BIG boots.'], ['WANTED', 'EVERY cat. ANY boots.']],
  [['REWARD: 1 FISH', 'he is not generous'], ['REWARD: 10 FISH', 'he is getting cross'], ['REWARD: ALL FISH', 'please, somebody']],
];
/** Chapter six. Boards on beams out of his rock, his washing over the road, and where he has been walking lately. */
function road(k: TrackKit, back: boolean): void {
  for (const [i, [z, y]] of ([[6, 14.3], [-16, 17.4]] as const).entries()) k.group({ at: [159.4, y, z], rot: -7 }, () => {
    k.deco(() => { k.box(13, 0.8, 0.8, flat(DARK, [2.6, 15.6, 0])); for (const q of [-1, 1]) k.box(0.2, 1.6, 0.2, flat(CREAM, [q * 3, 14.2, 0])); k.box(9, 6.6, 0.4, flat(CREAM, [0, 7.8, 0])); k.box(9.4, 0.35, 0.6, flat(RUST, [0, 14.2, 0])); k.box(9.4, 0.35, 0.6, flat(RUST, [0, 7.7, 0])); });
    // who it is they are looking for: two ears, a hat, and a look
    if (i === 0) k.deco(() => k.group({ at: [0, 7.7, back ? -0.3 : 0.3], rot: back ? 180 : 0 }, () => { k.cyl(1.3, 0.12, { ...flat(RUST, [0, 1.3, -0.05], { sides: 14 }), rot: [90, 0, 0] }); for (const q of [-1, 1]) { k.extrude([[q * 0.2, 2.2], [q * 1.3, 1.6], [q * 1.25, 3.1]].sort((a, b) => (q > 0 ? 0 : b[0] - a[0])) as XZ[], 0.12, flat(RUST, [0, 0, 0])); k.ball(0.26, flat('#8fe05a', [q * 0.5, 1.5, 0.1], { seg: 6 })); } k.box(3.6, 0.24, 0.16, flat(INK, [0, 2.2, 0.08])); k.box(1.9, 0.9, 0.16, flat(INK, [0, 2.4, 0.08])); }));
    const say = WANTED[i].map(([big, small]) => ({ big, small })); k.board({ at: [0, i ? 11 : 12.7, back ? -0.24 : 0.24], rot: back ? 180 : 0, size: i ? [8.2, 5.4] : [8.2, 2.5], fg: INK, small: '#a8402c', bg: CREAM, glow: 0.1, words: (_t: number, c: MotionContext) => say[telling(c, 890) - 1] });
  });
  washing(k, [142.4, 17, -33], [166.4, 38, -33], [['sock', PURPLE], ['drawers', CREAM, RED], ['sock', PURPLE]], { h: 22, scale: 3, posts: [true, false] });
  // his letter box, as high as he needs it
  k.group({ at: [155.4, 21, -56.4], rot: back ? 82 : 28 }, () => { k.cyl(0.9, 26, { ...flat(DARK, [0, -20, 0], { sides: 8 }) }); k.deco(() => { k.box(7, 4, 10, flat(PURPLE, [0, 5.6, 0])); k.cyl(3.4, 9.7, { ...flat(PURPLE, [0, 9.6, -4.85], { sides: 18 }), rot: [90, 0, 0] }); k.box(5.4, 0.7, 0.3, flat(INK, [0, 10.6, 5])); k.box(0.4, 4.4, 0.6, flat(GOLD, [3.7, 8, 1])); k.box(0.4, 1.8, 2.6, flat(RED, [3.7, 11, 2])); for (const [x, r, c] of [[-1.2, 9, CREAM], [0.9, -6, '#bfe6ea']] as const) k.box(2.6, 1.8, 0.16, { ...flat(c, [x, 10.4, 5.2]), rot: [0, 0, r] }); }); k.sign({ at: [0, 7.6, 5.06], size: [6.2, 3.4], text: 'OGRE\nNO HEROES', fg: CREAM }); });
  // his boots, printed into the road: he took it in six steps
  const path = k.curve(RANCH_ROAD.map((p) => ({ p })), { step: 1 });
  k.deco(() => { for (let i = 0; i < 6; i++) { const f = path.frames[Math.min(path.frames.length - 1, 5 + i * 11)], q = i % 2 ? 1 : -1, tilt = Math.asin(f.tan.y) / RAD, yaw = Math.atan2(f.tan.x, f.tan.z) / RAD; k.group({ at: [f.pos.x + f.right.x * q * 2.9, f.pos.y + 0.03, f.pos.z + f.right.z * q * 2.9], rot: [-tilt, yaw + q * -7, 0] }, () => { const c = '#b57c50'; for (const [z, w] of [[-0.5, 2], [0.5, 2.5], [1.5, 3.1], [2.5, 3.5], [3.5, 3.3]] as const) k.box(w, 0.05, 0.66, flat(c, [q * (0.1 + z * 0.09), 0, z])); k.cyl(1.4, 0.05, { ...flat(c, [q * 0.5, 0, 4.4], { sides: 14 }), scale: [1, 1, 0.5] }); k.box(2.2, 0.05, 0.8, flat(c, [0, 0, -2])); k.cyl(1.1, 0.05, { ...flat(c, [0, 0, -2.85], { sides: 14 }), scale: [1, 1, 0.45] }); }); } });
}

// ------------------------------------------------------------------------------------------------------------ the end of the lion

/** Chapter eight, seen from the air. The prints of a lion beside the lane; they get smaller with every step, and the last ones go into a hole nobody would look twice at. And pages that have come loose, with what the old one always leaves out. */
function sands(k: TrackKit, back: boolean): void {
  const lie = (x: number, z: number): [number, number] => { const e = 3; return [Math.atan2(ground(x, z - e) - ground(x, z + e), 2 * e) / RAD, Math.atan2(ground(x + e, z) - ground(x - e, z), 2 * e) / RAD]; };
  k.prop('pawprint', () => k.deco(() => { const c: Hex = '#8a4a34'; k.cyl(1, 0.05, { ...flat(c, [0, 0, 0.35], { sides: 12 }), scale: [1.25, 1, 1] }); for (const [x, z] of [[-1.35, -0.75], [-0.5, -1.5], [0.5, -1.5], [1.35, -0.75]] as const) k.cyl(0.44, 0.05, flat(c, [x, 0, z], { sides: 9 })); }));
  let z = back ? 76 : 48 /* on the Backside books and ink lie on the first ones */; for (let i = 0; z < 138; i++) { const t = (z - 48) / 90, s = 3.4 * (1 - t) ** 1.25 + 0.4, x = laneX(z) + 14.6 + (i % 2 ? 1 : -1) * s * 0.95, [a] = lie(x, z); k.place('pawprint', { at: [x, ground(x, z) + 0.09, z], rot: [-a, 180 - 21.5, 0], scale: s, solid: false }); z += 1.4 + s * 1.55; }
  { const hz = 141.5, hx = laneX(hz) + 14.6, y = ground(hx, hz); k.deco(() => { k.ball(3.4, { mat: 'cap', at: [hx, y - 0.6, hz + 1.6], seg: 10, squash: 0.6 }); k.cyl(1.2, 0.5, { ...flat(INK, [hx + 0.4, y + 0.7, hz - 1.55], { sides: 12 }), rot: [66, 0, 0] }); k.torus(1.25, 0.24, { ...flat(CREAM, [hx + 0.4, y + 0.78, hz - 1.5], { seg: 14, sides: 5 }), rot: [-22, 0, 0] }); }); post(k, [hx - 3.4, y, hz - 0.6], 200, 'NOBODY\nIN HERE', { w: 4.2, h: 2, up: 2 }); }
  // loose pages
  for (const [i, [pz, side, turn, big, small]] of ([[back ? 74 : 56, back ? -25 : -21, 8, 'So the lion became a mouse,', 'to show that he could.'], [94, -23, -7, 'And the cat?', 'The cat said: “Boo.”'], [124, -22, 10, 'They lived happily ever after.', 'Even him. He writes sometimes.']] as const).entries()) {
    const x = laneX(pz) + side, [a, b] = lie(x, pz); k.group({ at: [x, ground(x, pz) + 0.7, pz], rot: back ? [a, -21.5 + turn, b] : [-a, 180 - 21.5 + turn, -b] }, () => {
      k.deco(() => { const o = [[-12, -7], [12, -7], [12.4, 6.4], [9, 7.2], [-12, 7]] as XZ[]; k.extrude(o, 0.24, { ...flat(CREAM, [0, 0, 0]), rot: [-90, 0, 0] }); k.box(22, 0.05, 0.24, flat(RED, [0, 0.13, -5.9])); k.box(22, 0.05, 0.24, flat(RED, [0, 0.13, 5.7])); k.box(24, 0.5, 13.6, flat('#e6cf9e', [0.6, -0.75, 0.4], { rot: i * 3 - 4 })); });
      k.board({ at: [0, 0.2, 0], rot: [-90, 0, 0], size: [21.6, 10.4], fg: INK, small: '#a8402c', bg: CREAM, glow: 0.35, words: WORDS(...(back ? LOOSE[i] : [big, small] as [string, string])) });
    });
  }
  // lights along the lane, so that one sees from the roof where it goes
  k.prop('candle', () => k.deco(() => { k.cyl(0.26, 2.6, flat(DARK, [0, -0.3, 0], { sides: 6 })); k.cyl(0.62, 1.2, { mat: 'glow', tint: '#ffd98a', at: [0, 2.2, 0], sides: 7 }); k.cone(0.85, 0.7, flat(RED, [0, 3.4, 0], { sides: 7 })); }));
  for (let c = 73; c < 160; c += 10.6) for (const q of [-1, 1]) { const x = laneX(c) + q * 9.2; if ((c > 148 && q < 0) || (back && q > 0 && c > 120 && c < 142)) continue; /* the way in, and on the Backside the way out to the garland */ k.place('candle', { at: [x, ground(x, c), c], scale: 1.15, solid: false }); }
}
/** The same pages from the other end. They come in the order 124, 94, 56. */
const LOOSE: [string, string][] = [['And the cat? He got the credit.', 'And the boots. Do not ask about the boots.'], ['Boo, said the cat.', 'He says he roared.'], ['They still are, most days.', 'Except when it rains.']];
const WORDS = (big: string, small: string): (() => { big: string; small: string }) => { const w = { big, small }; return () => w; };

/** Between the ogre's roofs, where one looks down on the right: what he had washed for tomorrow. */
function yardline(k: TrackKit): void { washing(k, [226, 38, -6], [252, 38, -14], [['sock', TEAL], ['trousers', '#2f7fd8'], ['drawers', CREAM, PURPLE]], { h: 21, scale: 2.5 }); }

/** `back`: whatever can be read is read by those who come from the other end. */
export function story(k: TrackKit, back = false): void { clothes(k, back); name(k); harvest(k); road(k, back); yardline(k); sands(k, back); }
