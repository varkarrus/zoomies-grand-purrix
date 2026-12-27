// Breakfast Dash, the dining corner: the table (a road on top, a road underneath), its chairs, and the ramps on and off it: a cookbook and an ironing board.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CLOTH, CORAL, CREAM, DEEP, INK, STEEL, TABLE, TEAL, TOMATO, WHITE, lamp, matte, runnerRug, shiny, steel } from './kitchen_room.ts';
import { catFace, egg, steam } from './kitchen_things.ts';

const LOVE = Array.from({ length: 28 }, (_, i): [number, number] => { const t = ((i + 0.5) / 14) * Math.PI; return [1.7 * Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.106]; });
/** A broad, patient chair with a cat's ears; faces +z. The seat is 4 high: a step up for anybody with a table to visit. */
export function chair(k: TrackKit, c: Hex, o: { w?: number; d?: number; y?: number; seat?: Hex; soft?: boolean } = {}): void {
  const w = o.w ?? 12, d = o.d ?? 11, y = o.y ?? 4, h = w / 2, B = y + 9;
  k.box(w, 1, d, { ...matte(c, [0, y - 1, 0], { round: 0.4 }) }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.62, y - 0.8, matte(c, [x * (h - 1), 0, z * (d / 2 - 1.1)], { r2: 0.85, sides: 8 }));
  k.extrude([[-h, 0], [h, 0], [h, B - y - 1.6], [h - 0.5, B - y + 2.6], [h - 3.6, B - y], [-h + 3.6, B - y], [-h + 0.5, B - y + 2.6], [-h, B - y - 1.6]], 0.9, { ...matte(c, [0, y, -d / 2 + 0.6]), solid: false, holes: [LOVE.map(([a, b]): [number, number] => [a, b + (B - y) * 0.55])] }); k.box(w, B - y, 0.9, { mat: 'trim', at: [0, y, -d / 2 + 0.6], only: 'collision' });
  // `soft`: a proper cushion for cats that come running up a ramp from -x. Its edge bends in small steps: over a sharp crest a fast cat flies right across the seat and has nothing to jump from
  if (o.soft) k.extrude([[-h, 0], [h - 0.3, 0], [h - 0.7, 0.3], [h - 1.6, 0.42], [-h + 3.2, 0.42], [-h + 1.6, 0.28]], d - 1.1, { mat: 'cover', at: [0, y, 0.55], surf: 'road' });
  else k.deco(() => k.box(w - 1.4, 0.35, d - 2, matte(o.seat ?? CREAM, [0, y - 0.1, 0.4], { round: 0.17 })));
}

/** A cookbook leaning on something 4 high: 10 wide, 15 long, rises toward +z. `back`: to be read on the way down. */
export function cookbook(k: TrackKit, back = false): void {
  const a = Math.atan2(4, 14.4), L = 14.4 / Math.cos(a); k.wedge(10, 4, 14.4, { mat: 'trim', at: [0, 0, 7.2], only: 'collision' });
  k.group({ rot: [(-a * 180) / Math.PI, 0, 0] }, () => {
    k.deco(() => { k.box(10, 0.3, L + 0.4, matte(TEAL, [0, -0.3, L / 2], { round: 0.1 })); k.box(9.4, 1.1, L - 0.3, matte('#fff3d8', [0.2, -1.4, L / 2])); k.box(10, 0.3, L + 0.4, matte(TEAL, [0, -1.7, L / 2], { round: 0.1 })); k.box(0.5, 1.7, L + 0.4, matte(DEEP, [-4.95, -1.7, L / 2], { round: 0.2 })); k.box(8.6, 0.06, 5.4, matte(BUTTER, [0.2, 0, L - 3.6])); });
    k.sign({ at: [0.2, 0.09, L - 3.6], rot: [-90, back ? 0 : 180, 0], size: [8, 4.6], text: 'COOKING\nFOR CATS', fg: TOMATO, font: 'display' }); k.sign({ at: [0.2, 0.05, 2.4], rot: [-90, back ? 0 : 180, 0], size: [7.4, 1.5], text: '(for. not with.)', fg: CREAM, font: 'hand' });
  });
}

/** The ironing board: 34 long, a bridge toward +z whose far end is the nose. Its top is 7.5 high. The iron is resting. `back`: the paws walk toward -z. */
export function ironing(k: TrackKit, back = false): void {
  const L = 34, W = 6.6, Y = 7.5, out: [number, number][] = [[-W / 2, 0], [W / 2, 0], [W / 2, 20], [W / 2 - 0.5, 26], [W / 2 - 1.4, 31], [0.9, L], [-0.9, L], [-W / 2 + 1.4, 31], [-W / 2 + 0.5, 26], [-W / 2, 20]];
  k.extrude(out.map(([x, z]): [number, number] => [x, -z]), 0.8, { mat: 'cover', at: [0, Y - 0.4, 0], rot: [-90, 0, 0], surf: 'road' });
  for (const z of [5, 26]) { k.cyl(0.4, Y - 0.8, steel(STEEL, [0, 0, z], { sides: 8 })); k.deco(() => k.box(6.4, 0.7, 0.9, steel(STEEL, [0, 0, z], { round: 0.3 }))); } // the feet reach to the foot of the cat ramp: nobody is to trip over them
  k.deco(() => {
    k.extrude(out.map(([x, z]): [number, number] => [x * 1.02, -z * 1.005 + 0.1]), 0.3, matte(CREAM, [0, Y - 0.9, 0], { rot: [-90, 0, 0] })); for (let i = 0; i < 3; i++) k.sign({ at: [0, Y + 0.03, 6 + i * 9], rot: [-90, back ? 0 : 180, 0], size: [3, 3], icon: 'paw', fg: WHITE });
    k.box(4.4, 0.25, 4.6, steel(STEEL, [5.4, Y - 0.5, 3.4])); for (const z of [1.6, 5.2]) k.box(2.4, 0.2, 0.3, steel(STEEL, [3.8, Y - 0.7, z]));
    k.group({ at: [5.4, Y - 0.2, 3.4], rot: 200, scale: 1.25 }, () => { // the iron
      const sole: [number, number][] = [[-1.35, -1.7], [1.35, -1.7], [1.3, 0.2], [0.8, 1.5], [0, 2.3], [-0.8, 1.5], [-1.3, 0.2]]; k.extrude(sole.map(([x, z]): [number, number] => [x, -z]), 0.35, steel('#e8eef4', [0, 0.18, 0], { rot: [-90, 0, 0] })); k.extrude(sole.map(([x, z]): [number, number] => [x * 0.88, -z * 0.88]), 0.9, shiny(TOMATO, [0, 0.8, 0], { rot: [-90, 0, 0] }));
      k.add(H.pipe([[0, 1.1, 1.1], [0, 2.1, 0.8], [0, 2.3, -0.6], [0, 1.2, -1.3]], 0.3, { sides: 7 }), matte(INK)); k.cyl(0.4, 0.2, matte(CREAM, [0, 1.22, 0.55], { sides: 10 }));
    });
    k.add(H.pipe([[5.2, Y + 1.2, 1.6], [6.6, Y - 1, 0.4], [6.8, 3, -0.6], [5.4, 0.3, -2], [1, 0.25, -3]], 0.12, { sides: 5 }), matte(INK));
  });
  steam(k, [5.4, Y + 1.2, 4.6], 2.6, 6);
}

/** Table leg with a knitted sock, because of the floor. */
function leg(k: TrackKit, x: number, z: number, h: number, c: Hex): void {
  k.cyl(1.3, h, { mat: 'woodFlat', at: [x, 0, z], sides: 8, only: 'collision' });
  k.deco(() => { k.lathe([[0.75, 0], [0.85, 2.4], [1.15, 3.1], [0.95, 3.5], [1.3, 4.7], [1.05, 5.2], [1.45, 5.5], [1.45, h]], { mat: 'woodFlat', at: [x, 0, z], sides: 12 }); for (let i = 0; i < 5; i++) k.lathe([[0.7, 0], [1.16 + (i === 0 ? 0.18 : 0), 0.04], [1.2 + (i === 0 ? 0.12 : 0), 0.5]], matte(i % 2 ? CREAM : c, [x, i * 0.5, z], { sides: 12, id: 0.2 })); k.lathe([[1.2, 0], [1.42, 0.1], [1.42, 0.6], [1.1, 0.7]], matte(c, [x, 2.45, z], { sides: 12 })); });
}

/** The newspaper, propped up: 13 x 9.6, faces +z. */
export function newspaper(k: TrackKit): void {
  k.group({ rot: [-13, 0, 0] }, () => {
    k.deco(() => {
      k.box(13, 9.6, 0.24, matte('#f8f0dc', undefined)); k.box(12, 0.1, 0.05, matte(INK, [0, 7.55, 0.14])); k.box(12, 0.06, 0.05, matte(INK, [0, 7.35, 0.14])); k.box(4.9, 3.5, 0.05, matte('#9dc3d6', [-3.4, 0.6, 0.14])); catFace(k, [-3.4, 2.1, 0.18], 1.35, '#ff9a4a');
      for (let i = 0; i < 9; i++) for (const x of [1.1, 4.4]) k.box(2.9 - ((i * 7 + x) % 3) * 0.35, 0.14, 0.04, matte('#a99bb0', [x - ((i * 7 + x) % 3) * 0.17, 0.75 + i * 0.38, 0.14], { id: 0.5 }));
    });
    k.sign({ at: [0, 8.55, 0.16], size: [10.6, 1.4], text: 'THE DAILY PURR', fg: INK, font: 'serif' }); k.sign({ at: [0, 5.8, 0.16], size: [12.2, 2.9], text: 'LOCAL CAT DENIES\nEVERYTHING', fg: INK, font: 'display' });
  });
}

/** An egg in a cup, in a hat. */
function eggCup(k: TrackKit, at: V3, mood: number, c: Hex, turn: number): void {
  k.group({ at, rot: turn, scale: 1.45 }, () => {
    k.lathe([[0, 0], [0.75, 0], [0.7, 0.15], [0.28, 0.4], [0.28, 0.7], [0.85, 1.2], [1.02, 1.75], [0.9, 1.75], [0.6, 1.1]], shiny(WHITE, undefined, { sides: 14 })); k.lathe([[0.99, 0], [1.03, 0.22], [0.95, 0.24]], shiny(BLUE, [0, 1.42, 0], { sides: 14 })); egg(k, [0, 1, 0], mood, '#ffdcb8');
    k.lathe([[0.9, 0], [0.98, 0.12], [0.96, 0.4], [0.86, 0.42], [0.62, 0.95], [0.25, 1.25], [0, 1.3]], matte(c, [0, 2.55, 0], { sides: 14 })); k.ball(0.3, matte(CREAM, [0, 3.95, 0], { seg: 8 }));
  });
}

/** Everything edible. The road across stays clear; `y` 0 is the table top. */
function breakfast(k: TrackKit): void {
  const mat = (x: number, z: number, turn: number, w = 13, d = 9): void => { k.box(w, 0.12, d, { mat: 'p-home-gingham', at: [x, 0, z], rot: turn }); };
  k.deco(() => {
    // left of the road: the big still life, seen from the chair on
    H.teapot(k, [125.4, 0, 31], { style: 'dots', color: BLUE, scale: 3.6, rot: 205 }); k.group({ at: [122.4, 0, 22.5], rot: 190 }, () => newspaper(k));
    k.group({ at: [112.6, 0, 36.6], rot: 250 }, () => { // toast, in its rack
      k.box(10.4, 0.4, 3.4, steel(STEEL, [0, 0.4, 0], { round: 0.15 })); for (const x of [-1, 1]) k.ball(0.45, steel(BRASS, [x * 4.6, 0.4, 0], { seg: 8 })); for (let i = 0; i < 6; i++) k.add(H.pipe([[-4.6 + i * 1.84, 0.6, -1.4], [-4.6 + i * 1.84, 3, -1.2], [-4.6 + i * 1.84, 4, 0], [-4.6 + i * 1.84, 3, 1.2], [-4.6 + i * 1.84, 0.6, 1.4]], 0.13, { sides: 5 }), steel(STEEL)); k.add(H.pipe([[-0.92, 4.5, 0], [-0.5, 5.4, 0], [0.5, 5.4, 0], [0.92, 4.5, 0]], 0.16, { sides: 5 }), steel(STEEL));
      for (let i = 0; i < 5; i++) if (i !== 3) H.toast(k, [-3.7 + i * 1.84, 0.7, 0], { on: 'plain', standing: true, scale: 1.75, rot: 90 });
    });
    H.jar(k, [118.4, 0, 40], { kind: 'jam', color: '#c2395a', scale: 2.9, rot: 170 }); H.jar(k, [123.2, 0, 41.4], { kind: 'honey', scale: 2.7, rot: 200 }); H.glass(k, [130.8, 0, 39.4], { fill: 'juice', straw: true, scale: 2.9 }); H.basket(k, [130.4, 0, 19], { fill: 'empty', r: 3.4 }); for (let i = 0; i < 4; i++) croissant(k, [130.4 + Math.cos(i * 1.7) * 1.4, 2.1 + (i % 2) * 0.8, 19 + Math.sin(i * 1.7) * 1.3], i * 67, 1.5);
    eggCup(k, [114.6, 0, 26.8], 1, TOMATO, 200); eggCup(k, [111.6, 0, 30.6], 0, TEAL, 215); eggCup(k, [118, 0, 29.8], 2, BUTTER, 185);
    // right of it: father's place. The plate is smiling
    mat(99.4, -21, 8, 15, 12); H.plate(k, [99.4, 0.1, -21], { style: 'rim', color: BLUE, scale: 4.1 }); H.friedEgg(k, [97.7, 0.75, -22.4], { scale: 1.5 }); H.friedEgg(k, [101.3, 0.75, -22.2], { scale: 1.45, rot: 70 }); k.add(H.pipe([[96.6, 1.2, -19.6], [98, 1.2, -18.1], [99.6, 1.25, -17.7], [101.2, 1.2, -18.2], [102.5, 1.2, -19.8]], (q) => 0.62 - 0.3 * Math.abs(q * 2 - 1) ** 6, { sides: 8 }), shiny('#c9603c'));
    H.cutlery(k, [93.4, 0.1, -20.4], { kind: 'fork', scale: 3.4, rot: 8 }); H.cutlery(k, [105.6, 0.1, -21.8], { kind: 'knife', scale: 3.4, rot: 6 });
    H.mug(k, [96.2, 0, -8.6], { style: 'plain', color: CREAM, fill: 'coffee', scale: 3.9, rot: -40 });
    // far side: mother, and a guest who has left his spoon in
    mat(128.4, -8, -90, 13, 10); H.bowl(k, [127.6, 0.1, -8], { color: TOMATO, fill: 'cereal', scale: 3.2 }); H.cutlery(k, [130.6, 2.4, -10.8], { kind: 'spoon', scale: 3.2, rot: [38, -128, 0] }); H.glass(k, [131.4, 0, -1.4], { fill: 'milk', scale: 2.8 }); mat(96.4, 17, 90, 12, 9); H.plate(k, [96.4, 0.1, 17], { style: 'fish', color: TEAL, scale: 3.1 }); croissant(k, [96.4, 0.8, 17], 40, 2);
    H.bowl(k, [129.6, 0, -29], { color: BLUE, fill: 'fruit', scale: 3.4 }); H.saltPepper(k, [112.5, 0, -33.4], { scale: 2.6, rot: 20 }); // salt and pepper are the gate posts
    k.box(5.4, 0.3, 3.6, shiny(WHITE, [94.6, 0, 1.4], { round: 0.14, rot: 14 })); k.box(3.8, 1.5, 2.2, matte(BUTTER, [94.6, 0.3, 1.4], { round: 0.25, rot: 14 })); // butter, with the marks of a rough little tongue
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 3 + ((i * 7) % 5) * 1.6; k.ball(0.16 + (i % 3) * 0.07, matte(i % 2 ? '#c98a4a' : '#e8b878', [112.6 + Math.cos(a) * r, 0.1, 36 + Math.sin(a) * r * 0.6], { seg: 5 })); }
  });
  k.sign({ at: [98.76, 2.2, -11.66], rot: 140, size: [3.4, 2.1], text: 'WORLD\'S\nOKAYEST\nHUMAN', fg: TOMATO, font: 'display' }); k.sign({ at: [94.9, 0.9, -0.4], rot: [-24, 194, 0], size: [5, 1.6], text: 'was like this when I got here', fg: INK, bg: WHITE, font: 'hand' });
  steam(k, [96.2, 3.7, -8.6], 3.4, 8); steam(k, [121.3, 4.6, 27.2], 2.4, 6);
}
/** Golden, 3 long, folded round itself. */
function croissant(k: TrackKit, at: V3, turn: number, scale: number): void {
  k.prop('k-croissant', () => { for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.3, r = 0.62 - Math.abs(i - 3) * 0.13; k.ball(r, matte(i % 2 ? '#e09a48' : '#eeb460', [Math.sin(a) * 1.35, r * 0.82, 1 - Math.cos(a) * 1.35], { seg: 8, scale: [0.72, 0.9, 1.05], rot: [0, (a * 180) / Math.PI, 0], id: i * 0.1 })); } });
  k.place('k-croissant', { at, rot: turn, scale });
}

/** The dining table, 44 x 82 and 7.6 high: a road on top, a road underneath, and fairy lights for those who like it under there. `meal`: what is on it instead of breakfast, for traffic toward -z. */
export function table(k: TrackKit, meal?: (k: TrackKit) => void): void {
  const X = 113, Z = 5, U = TABLE - 1.1; k.box(82, 1.1, 44, { mat: 'wood', at: [X, U, Z], rot: 90 });
  [[-1, -1, TOMATO], [1, -1, TEAL], [-1, 1, BLUE], [1, 1, CORAL]].forEach(([sx, sz, c]) => leg(k, X + (sx as number) * 19.5, Z + (sz as number) * 38, U, c as Hex));
  for (const z of [-16, 22]) { k.box(7, 1, 3.4, { mat: 'woodFlat', at: [X, 0, z], round: 0.4 }); k.cyl(1.5, U, { mat: 'woodFlat', at: [X, 0, z], sides: 10 }); }
  k.deco(() => {
    for (const s of [-1, 1]) { k.box(1, 1.3, 78, { mat: 'timber', at: [X + s * 19.8, U - 1.3, Z], uvRot: 90 }); k.box(39, 1.3, 1, { mat: 'timber', at: [X, U - 1.3, Z + s * 38.6] }); } k.box(2, 0.7, 40, { mat: 'timber', at: [X, U - 0.7, 3], uvRot: 90 });
    // the club room: lights on a string, along both sides and round the pedestals
    const bulbs: Hex[] = ['#ffd45c', '#ff8a6b', '#7fe0d0', '#ffc0d8', '#ffe9a8']; let n = 0; const string = (a: V3, b: V3): void => {
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.max(1, Math.round(L / 9)); for (let i = 0; i < m; i++) { const p = (q: number): V3 => { const f = (i + q) / m; return [a[0] + (b[0] - a[0]) * f, U - 0.15 - 1.15 * 4 * q * (1 - q), a[2] + (b[2] - a[2]) * f]; }; k.add(H.pipe([p(0), p(0.25), p(0.5), p(0.75), p(1)], 0.05, { sides: 4, step: 1.2 }), matte(INK)); for (const q of [0.08, 0.3, 0.52, 0.74, 0.96]) { const v = p(q); k.ball(0.27, lamp(bulbs[n++ % 5], [v[0], v[1] - 0.3, v[2]], { seg: 10, scale: [1, 1.35, 1] })); } }
    };
    string([X - 18.4, 0, Z - 37], [X - 18.4, 0, Z + 37]); string([X + 18.4, 0, Z - 37], [X + 18.4, 0, Z + 37]); string([X - 18.4, 0, Z - 37], [X, 0, -16]); string([X, 0, -16], [X + 18.4, 0, 6]); string([X + 18.4, 0, Z + 37], [X, 0, 22]); string([X, 0, 22], [X - 18.4, 0, 6]);
  });
  k.light([X - 8, 4.6, -12], '#ffc46a', { intensity: 1, radius: 24 }); k.light([X + 6, 4.6, 24], '#ffc46a', { intensity: 1, radius: 24 });
  const way: V3[] = [[122.2, TABLE, -35.4], [121, TABLE, -24], [116.7, TABLE, -12], [111, TABLE, 4], [104.5, TABLE, 22.7], [99.4, TABLE, 37], [97, TABLE, 45.4]]; runnerRug(k, CLOTH, 4.6, meal ? way.reverse() : way, { fringe: false });
  k.group({ at: [0, TABLE, 0] }, () => (meal ?? breakfast)(k)); H.pendantLamp(k, [X + 8, 48, 10], { drop: 5.6, style: 'enamel', color: TEAL, scale: 3.8, light: false }); k.light([X + 6, 20, 10], '#ffd48a', { intensity: 0.8, radius: 26 });
}
