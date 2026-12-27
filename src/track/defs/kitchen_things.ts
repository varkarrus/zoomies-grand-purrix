// Breakfast Dash, the furniture that cats look up at. Each piece is built around its own origin, faces +z and is put in place with k.group(...).
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CORAL, CREAM, DEEP, INK, LEAF, OAK, PULP, STEEL, TEAL, TOMATO, WALNUT, WHITE, WOOD, lamp, matte, runnerRug, shiny, steel, thin } from './kitchen_room.ts';

type P2 = [number, number];
const RAD = Math.PI / 180;

// ------------------------------------------------------------------------------------------------- little helpers

/** Movers speak world coordinates: this remembers where the current group is, so that a moving piece can be built anywhere. */
export function here(k: TrackKit): (pos: Vector3, quat: Quaternion) => void {
  const v = (p: V3): Vector3 => new Vector3(...k.toWorld(p)), O = v([0, 0, 0]), X = v([1, 0, 0]).sub(O), Y = v([0, 1, 0]).sub(O), s = X.length(); X.normalize(); Y.normalize();
  const Q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(X, Y, new Vector3().crossVectors(X, Y))); return (pos, quat) => { pos.multiplyScalar(s).applyQuaternion(Q).add(O); quat.premultiply(Q); };
}
/** A spectator whose `yaw` turns with the group around it. */
export function fan(k: TrackKit, at: V3, yaw: number, coat: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave' = 'sit'): void { const a = k.toWorld([0, 0, 0]), b = k.toWorld([Math.sin(yaw * RAD), 0, Math.cos(yaw * RAD)]); k.spectator(at, Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD, { coat, pose }); }
/** Something solid where the drawn shapes are only decoration. */
export const bulk = (k: TrackKit, w: number, h: number, d: number, at: V3): void => { k.box(w, h, d, { mat: 'trim', only: 'collision', at }); };
/** A flat shape cut out of paint, on a surface facing +z. */
export const cut = (k: TrackKit, pts: P2[], s: number, tint: Hex, at: V3, turn = 0, id?: number): void => { k.add(H.flat(pts.map(([x, y]): P2 => [x * s, y * s])), matte(tint, at, { rot: [0, 0, turn], id })); };
const line = (k: TrackKit, pts: P2[], w: number, tint: Hex, at: V3, id = 0.02): void => { k.add(H.stroke(pts, w), matte(tint, at, { id })); };

/** The face of a cat as a child would draw it, `s` = half its width. */
export function catFace(k: TrackKit, at: V3, s: number, coat: Hex, ink: Hex = INK): void {
  k.group({ at, scale: [s, s, 1] }, () => {
    cut(k, H.CATHEAD, 1, coat, [0, 0, 0]); for (const q of [-1, 1]) { cut(k, H.oval(0.11, 0.16, 8), 1, ink, [q * 0.38, 0.1, 0.02], 0, 0.02); for (const y of [-0.12, -0.27]) line(k, [[q * 0.5, y], [q * 1.12, y * 1.6 + 0.14]], 0.05, ink, [0, 0, 0.02]); line(k, [[0, -0.24], [q * 0.13, -0.36], [q * 0.28, -0.28]], 0.06, ink, [0, 0, 0.02]); }
    cut(k, [[-0.12, -0.08], [0.12, -0.08], [0, -0.22]], 1, '#e4688a', [0, 0, 0.03]);
  });
}

/** Cupboard door or drawer with a raised panel and a brass knob, on a surface facing +z; `knob` -1 / 1 = side of the knob, 0 = drawer. */
export function front(k: TrackKit, x: number, y: number, z: number, w: number, h: number, tint: Hex, knob: number, tint2?: Hex): void {
  k.box(w, h, 0.5, matte(tint, [x, y, z])); const m = h > 4 ? 1.1 : 0.7; k.box(w - m * 2, h - m * 2, 0.16, matte(tint2 ?? tint, [x, y + m, z + 0.26])); k.box(w - m * 3.2, h - m * 3.2, 0.3, matte(tint2 ?? tint, [x, y + m * 1.6, z + 0.28]));
  if (knob) k.ball(0.5, steel(BRASS, [x + knob * (w / 2 - 0.9), y + h * 0.62, z + 0.75], { seg: 12 })); else { k.box(2.4, 0.5, 0.7, steel(BRASS, [x, y + h / 2 - 0.1, z + 0.6])); k.box(2, 0.6, 0.35, steel('#c98a2c', [x, y + h / 2 - 0.55, z + 0.45])); }
}

/** A sheet of paper under a magnet, on a surface facing +z; `at` is its middle. */
export function note(k: TrackKit, at: V3, w: number, h: number, turn: number, paper: Hex, magnet: Hex, text?: string, fg: Hex = INK, o: { font?: 'hand' | 'display' | 'serif'; size?: P2; dy?: number } = {}): void {
  k.group({ at, rot: [0, 0, turn] }, () => {
    k.deco(() => { k.box(w, h, 0.06, matte(paper, [0, -h / 2, 0])); k.box(w * 0.3, h * 0.16, 0.05, matte(paper, [w * 0.35, -h / 2 - 0.02, 0.12], { rot: [-38, 0, 0], tint: 0.9 })); k.ball(0.62, shiny(magnet, [0, h / 2 - 0.75, 0.15], { seg: 10, squash: 0.55 })); });
    if (text) k.sign({ at: [0, o.dy ?? -0.35, 0.1], size: o.size ?? [w * 0.86, h * 0.72], text, fg, font: o.font ?? 'hand' });
  });
}

// ------------------------------------------------------------------------------------------------------- the start

/** Wisps of steam rising `h` from `at`: two crossed cut-outs that wriggle. */
export function steam(k: TrackKit, at: V3, w: number, h: number): void {
  if (!k.hasMat('steam')) k.mat('steam', { color: '#ffffff', shade: 'unlit', alpha: 0.72, double: true, ink: 0, scale: 1, glsl: 'float q = wpos.x*.7 + wpos.z*.4, x = uv.x - .5 + (.17*sin(uv.y*6.5 - time*1.7 + q) + .05*sin(uv.y*15. - time*2.6))*uv.y, y = uv.y; float a = smoothstep(.17 + .1*y, .02, abs(x))*smoothstep(0., .1, y)*smoothstep(1., .35, y); a *= .45 + .95*noise(vec2(x*7. + q, y*3.4 - time*.8)); alpha *= smoothstep(.27, .33, a);' });
  k.deco(() => { for (const r of [35, 125]) { const s = G.shape(); G.quad(s, [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], [0, 0, 1, 1]); k.add(s, { mat: 'steam', at, rot: r }); } });
}

/** An oval label glued round a jar of radius `r`, on the side that faces -z. */
const label = (k: TrackKit, at: V3, r: number, w: number, h: number, tint: Hex): void => { k.add(H.sheet(28, 3, (u, v) => { const a = u * 2 * Math.PI, t = (w * v * Math.cos(a)) / r; return [Math.sin(t) * r, h * v * Math.sin(a), Math.cos(t) * r]; }), thin(tint, at, { rot: 180, id: 0.4 })); };

/** Two wooden spoons in their storage jars, a string and a clean tea towel. Drive through toward +z. */
export function arch(k: TrackKit, w = 25, text = 'BREAKFAST\nDASH'): void {
  for (const s of [-1, 1]) {
    const x = (s * w) / 2; k.lathe([[0, 0], [3.1, 0], [3.5, 0.5], [3.5, 6.2], [3.15, 6.8], [3.4, 7], [3.4, 7.5], [2.8, 7.5], [2.8, 6]], shiny(CREAM, [x, 0, 0], { sides: 24 }));
    k.deco(() => {
      for (const y of [0.9, 5.3]) k.lathe([[3.5, y], [3.58, y + 0.35], [3.5, y + 0.7]], shiny(BLUE, [x, 0, 0], { sides: 24 })); k.cyl(2.8, 0.2, matte('#f3dfae', [x, 6.5, 0], { sides: 20 }));
      k.group({ at: [x, 5, 0], rot: [0, 0, s * 3] }, () => { k.cyl(0.62, 19, matte(OAK, undefined, { r2: 0.8, sides: 9, id: 0.7 })); k.ball(3, matte(OAK, [0, 21.6, 0], { scale: [1, 1.4, 0.36], seg: 18, id: 0.7 })); k.ball(2.4, matte(WOOD, [0, 21.6, 0], { scale: [1, 1.4, 0.4], seg: 16, id: 0.72 })); });
    });
    // the labels look at the grid, not straight down the track
    k.group({ at: [x, 3.6, 0], rot: s * 26 }, () => { k.deco(() => { label(k, [0, 0, 0], 3.54, 2.6, 1.25, BLUE); label(k, [0, 0, 0], 3.57, 2.35, 1, WHITE); }); k.sign({ at: [0, 0, -3.58], rot: 180, size: [3.1, 1.3], text: s > 0 ? 'FLOUR' : 'KIBBLE', fg: BLUE, bg: WHITE, font: 'display' }); });
  }
  const Y = 20.6, W = 21; k.deco(() => {
    k.tube([[-w / 2 - 0.4, Y + 1.2, 0], [-W / 4, Y + 0.1, 0], [W / 4, Y + 0.1, 0], [w / 2 + 0.4, Y + 1.2, 0]], 0.16, matte(INK, undefined, { sides: 5 }));
    const cloth = (x0: number, x1: number, y0: number, y1: number, tint: Hex, dz: number): void => { k.cloth([x0, y1, dz], [x1, y1, dz], [x1, y0, dz], [x0, y0, dz], { ...thin(tint), sag: 0.25, wave: 0.1, folds: 2, seg: 8 }); };
    cloth(-W / 2, W / 2, 11.4, Y, WHITE, 0); for (const z of [-0.06, 0.06]) for (const [x0, x1, t] of [[-10.1, -9.4, TOMATO], [-9, -8.7, BLUE], [9.4, 10.1, TOMATO], [8.7, 9, BLUE]] as const) cloth(x0, x1, 11.4, Y, t, z);
    for (let i = 0; i < 5; i++) k.box(0.5, 1.5, 0.55, matte([BUTTER, TOMATO, TEAL, BUTTER, TOMATO][i], [(i - 2) * (W / 4 - 0.35), Y - 0.8, 0], { rot: [0, 0, (i % 3) * 5 - 5] }));
  });
  for (const r of [0, 180]) k.sign({ at: [0, 15.9, r ? -0.42 : 0.42], rot: r, size: [16.8, 7.8], text, fg: TOMATO, bg: WHITE, font: 'display' });
}

/** An open egg box, six by two, 16.6 x 6.2 and 1.4 high: the best seats in the house. Colour it with the tint. */
function eggBox(k: TrackKit, at: V3, tint: Hex, turn = 0): void {
  k.prop('k-eggbox', () => {
    k.box(6 * CUP + 1, 0.7, 2 * CUP + 1, matte('#ffffff', undefined, { round: 0.3 })); k.deco(() => {
      for (let i = 0; i < 6; i++) for (const j of [-1, 1]) k.lathe([[0.8, 0.3], [1.18, 1.1], [1.32, 1.5], [1.18, 1.5], [1.02, 0.95], [0, 0.9]], matte('#ffffff', [(i - 2.5) * CUP, 0, (j * CUP) / 2], { sides: 10 }));
      for (let i = 0; i < 7; i++) k.cyl(0.62, 2.1, matte('#ffffff', [(i - 3) * CUP, 0.3, 0], { r2: 0.26, sides: 6 }));
    });
  });
  k.place('k-eggbox', { at, tint, rot: turn });
}
const CUP = 2.6, EGGS: Hex[] = ['#eeb48a', '#fff3e2', '#dd9a70', '#ffd9b8'];
/** An egg with something on its mind (`mood` 0 asleep, 1 worried, 2 delighted, 3 none), 2.5 high. */
export function egg(k: TrackKit, at: V3, mood: number, tint: Hex, turn = 0): void {
  k.prop(`k-egg${mood}`, () => {
    k.lathe([[0, 0], [0.55, 0.1], [0.88, 0.55], [0.95, 1.05], [0.82, 1.65], [0.52, 2.2], [0.24, 2.43], [0, 2.48]], matte('#ffffff', undefined, { sides: 14, solid: false })); if (mood > 2) return;
    const on = (pts: P2[], id = 0.02): void => { k.add(H.wrap(H.flat(pts), 0.95), matte('#4a2c3c', [0, 1.1, 0], { id, solid: false, rot: [-8, 0, 0] })); }, ink = (pts: P2[], w: number): void => { k.add(H.wrap(H.stroke(pts, w), 0.96), matte('#4a2c3c', [0, 1.1, 0], { id: 0.02, solid: false, rot: [-8, 0, 0] })); };
    for (const q of [-1, 1]) { if (mood) on(H.oval(0.1, 0.15, 8).map(([x, y]): P2 => [x + q * 0.34, y + 0.32])); else ink([[q * 0.34 - 0.16, 0.34], [q * 0.34, 0.24], [q * 0.34 + 0.16, 0.34]], 0.07); if (mood === 1) ink([[q * 0.2, 0.68], [q * 0.5, 0.56]], 0.08); }
    if (mood === 1) on(H.oval(0.09, 0.11, 8).map(([x, y]): P2 => [x, y - 0.02])); else ink(mood ? [[-0.22, 0.1], [0, -0.08], [0.22, 0.1]] : [[-0.1, 0.06], [0, 0.02], [0.1, 0.06]], 0.07);
  });
  k.place(`k-egg${mood}`, { at, tint, rot: [0, turn, ((turn * 7) % 13) - 6] });
}

/** Free-range seating: three rows of open egg boxes on stacks of closed ones, 51 wide, 21 deep. Looks toward +z; the lids behind the last row look the other way. */
export function grandstand(k: TrackKit): void {
  const coats = [0, 3, 1, 9, 5, 2, 4, 6, 10, 7, 11, 8], box: Hex[] = ['#ffd873', '#9fd6d2', '#ffa288', '#fff0d2', '#a9c8ef'], pulp: Hex[] = ['#e9dcc6', '#f3e2b8', '#d8dbd2']; let c = 0;
  for (let t = 0; t < 3; t++) for (let b = 0; b < 3; b++) k.group({ at: [(b - 1) * 17 + (t - 1) * 0.7, t * 2.5, -3.2 - t * 6.5], rot: ((t * 5 + b * 3) % 5) * 0.8 - 1.6 }, () => {
    for (let s = 1; s <= t; s++) { const n = (b * 2 + t + s * 3) % 5; k.box(16.4, 2.42, 6, matte(box[n], [((s * 7 + b) % 3) * 0.2 - 0.2, -s * 2.5, 0], { round: 0.45 })); k.deco(() => k.box(16.7, 0.16, 6.3, matte(PULP, [((s * 7 + b) % 3) * 0.2 - 0.2, -s * 2.5 + 1.1, 0]))); if (s === t || t === 2) k.sign({ at: [((s * 7 + b) % 3) * 0.2 - 6 + ((b * 5 + s) % 3) * 5, -s * 2.5 + 1.2, 3.08], size: [3.6, 1.5], text: ['L', 'XL', 'M', 'L', '12'][n], fg: n === 0 || n === 3 ? TOMATO : WHITE, font: 'display' }); }
    eggBox(k, [0, 0, 0], pulp[(b + t) % 3]);
    for (let i = 0; i < 6; i++) for (const j of [-1, 1]) {
      const x = (i - 2.5) * CUP, z = (j * CUP) / 2, n = (i * 7 + (j + 1) * 5 + t * 11 + b * 13) % 17;
      if (j > 0 ? [0, 5, 9].includes(n) : n === 3 && t === 2) { fan(k, [x, 0.95, z], ((i * 37) % 60) - 30, coats[c % 12], c % 3 === 1 ? 'wave' : 'sit'); c++; } else if (n % 3 === 1 || n === 8) egg(k, [x, 0.75, z], j > 0 ? n % 4 : 3, EGGS[(i + t + b) % 4], ((i * 29) % 40) - 20);
    }
  });
  // the lids stand open behind the last row: something to lean on, and the best place for advertising
  for (let b = 0; b < 3; b++) k.group({ at: [(b - 1) * 17 + 0.7, 5, -20.2], rot: [-8, 0, 0] }, () => {
    const tint = [box[0], box[3], box[1]][b]; k.box(16.4, 8.4, 0.9, matte(tint, undefined, { round: 0.4 })); k.sign({ at: [0, 5.1, 0.5], size: [15, 4.6], text: ['FREE', 'RANGE', 'SEATS'][b], fg: [TOMATO, DEEP, WHITE][b], font: 'display' }); k.sign({ at: [0, 4.5, -0.5], rot: 180, size: [14.6, 6], text: ['12 CATS\nlarge', 'FRESH\nDAILY', 'handle\nwith care'][b], fg: [TOMATO, DEEP, WHITE][b], font: b === 1 ? 'display' : 'serif' });
  });
  k.box(50, 5, 1, matte(PULP, [0.7, 0, -20.2])); k.group({ at: [0.7, 0, -20.7], rot: 180 }, () => { // small print
    k.deco(() => { k.box(7.6, 3.8, 0.1, matte(WHITE, [-19.6, 0.6, 0])); for (let i = 0, x = -22.8; i < 15; i++) { const w = [0.14, 0.3, 0.2, 0.42][(i * 7) % 4]; k.box(w, 2.9, 0.06, matte(INK, [x + w / 2, 1.1, 0.05])); x += w + [0.12, 0.26, 0.18][(i * 5) % 3]; } });
    k.sign({ at: [-2.6, 2.5, 0.05], size: [21, 2.4], text: 'best before: lunch', fg: '#5d4a86', font: 'serif' }); k.sign({ at: [17.4, 2.5, 0.05], rot: [0, 0, 180], size: [11.6, 1.9], text: 'THIS WAY UP', fg: '#5d4a86', font: 'display' });
  });
  fan(k, [-12, 13.2, -21.4], 200, 6, 'loaf');
}

/** The road for tomorrow: three rolls tied up in a heap, `L` long, 7.6 wide and 7 high, too smooth to climb. Closes the way from the big round rug to the start straight. A name on each side. */
export function spareRoad(k: TrackKit, L = 21.4, name = 'SPARE ROAD\n(do not nap)', other = 'please do not unroll\nbefore 2027'): void {
  const R = 1.9, back: Hex = '#f3e2b8', pile: Hex = '#ef7a62', at: [number, number, Hex][] = [[R * 0.96, R + 0.02, TEAL], [R * 0.96, -R - 0.02, BLUE], [R * 2.7, 0, TOMATO]]; k.extrude([[-3.8, 0], [3.8, 0], [3.8, 2.8], [2, 7.05], [-2, 7.05], [-3.8, 2.8]], L, { mat: 'block', only: 'collision', surf: 'slick', rot: 90 }); k.blocker(L, 9.4, 2.4, { at: [0, 0, 0] });
  k.deco(() => {
    for (const [y, z, band] of at) {
      const roll = (r: number, l: number, x: number, c: Hex, id = 0): void => { k.cyl(r, l, matte(c, [x - l / 2, y, z], { rot: [0, 0, -90], sides: 16, id })); };
      roll(R, L, 0, back, z / 9 + 0.5); for (const s of [-1, 1]) { roll(R + 0.03, 1.4, s * (L / 2 - 1.9), band, 0.2); for (let i = 0; i < 5; i++) k.add(H.flat(H.oval(R - 0.2 - i * 0.34, R - 0.2 - i * 0.34, 14)), matte(i % 2 ? back : pile, [s * (L / 2 + 0.04 + i * 0.04), y, z], { rot: s * 90, id: 0.3 + i * 0.1 })); }
    }
    for (const s of [-1, 1]) k.tube([[s * (L / 2 - 3.6), 1.2, 3.95], [s * (L / 2 - 3.6), 2.9, 3.8], [s * (L / 2 - 3.6), 6.1, 1.85], [s * (L / 2 - 3.6), 7.12, 0], [s * (L / 2 - 3.6), 6.1, -1.85], [s * (L / 2 - 3.6), 2.9, -3.8], [s * (L / 2 - 3.6), 1.2, -3.95]], 0.16, matte(BLUE, undefined, { sides: 4, step: 1.2 }));
  });
  for (const [s, text] of [[1, name], [-1, other]] as const) k.group({ at: [s * -1.4, 2.5, 0], rot: s > 0 ? 0 : 180 }, () => { k.deco(() => k.box(10.4, 4, 0.22, matte(CREAM, [0, 0, 3.5], { rot: [-24, 0, 0] }))); k.group({ at: [0, 0, 3.5], rot: [-24, 0, 0] }, () => k.sign({ at: [0, 2, 0.13], size: [9.6, 3.5], text, fg: INK, font: 'hand' })); });
  fan(k, [L * 0.22, 7, 0], 62, 9, 'sleep');
}

// ----------------------------------------------------------------------------------------------- along the walls

/** The fridge: two storeys of tomato red, and the entire correspondence of the household on its door. 25 wide, 40 high, 13 deep. */
export function fridge(k: TrackKit): void {
  bulk(k, 25, 40, 14.8, [0, 0, -1.1]);
  k.deco(() => {
    k.box(25, 38.8, 11, shiny(TOMATO, [0, 1.2, -0.7], { round: 2.4, grad: 0.1 })); k.box(23, 1.8, 10, matte(INK, [0, 0, -0.4])); k.box(24.2, 11.4, 1.9, shiny(TOMATO, [0, 27.6, 5.3], { round: 0.95 })); k.box(24.2, 25, 1.9, shiny(TOMATO, [0, 2, 5.3], { round: 0.95 }));
    for (const [y0, y1] of [[29.4, 36.4], [14.5, 24.8]]) k.tube([[-9.9, y0, 6], [-9.9, y0 + 0.4, 7.5], [-9.9, y1 - 0.4, 7.5], [-9.9, y1, 6]], 0.45, steel(STEEL, undefined, { sides: 8 })); k.box(8.4, 1.9, 0.3, steel(STEEL, [6, 35.2, 6.2], { round: 0.14 }));
    // letters from the alphabet set; the rest are under the fridge
    k.box(24.2, 0.35, 0.2, steel(STEEL, [0, 26.9, 5.9]));
  });
  k.sign({ at: [6, 36.15, 6.52], size: [7.2, 1.5], text: 'Purrcold', fg: '#a8323a', font: 'brush' });
  [['M', BUTTER, 6], ['E', '#7fd0e8', -8], ['O', '#8fd66a', 5], ['W', '#ffb0c4', -4]].forEach(([t, c, r], i) => k.sign({ at: [-5.6 + i * 2.5, 31.4 + (i % 2) * 0.5, 6.34], rot: [0, 0, r as number], size: [2.6, 2.9], text: t as string, fg: c as Hex, font: 'display' }));
  // the correspondence
  note(k, [3.6, 21.6, 6.38], 11.4, 8, 4, '#ffe066', TEAL, 'FEED\nTHE CAT', '#d23a34', { font: 'display' });
  note(k, [5.2, 11.4, 6.34], 12.6, 8.6, -3, WHITE, TOMATO, 'DO NOT BELIEVE\nTHE CAT. IT HAS\nBEEN FED.', '#2f4a8a', { size: [9.8, 6.2] });
  note(k, [7.6, 4.9, 6.42], 7, 4, 7, '#ffd0dc', BRASS, 'HAS NOT', '#5a3a2a', { dy: -0.1, size: [4.8, 1.6] }); k.sign({ at: [9.8, 4, 6.56], rot: [0, 0, 16], size: [1.4, 1.4], icon: 'paw', fg: '#5a3a2a' });
  note(k, [-4.7, 10.2, 6.38], 9.6, 11, 5, WHITE, '#8fd66a'); k.group({ at: [-4.7, 10.2, 6.44], rot: [0, 0, 5] }, () => {
    k.deco(() => { cut(k, H.oval(1.3, 1.3, 10), 1, BUTTER, [3, 3.5, 0]); for (let i = 0; i < 6; i++) line(k, [[Math.cos(i) * 1.6, Math.sin(i) * 1.6], [Math.cos(i) * 2.2, Math.sin(i) * 2.2]], 0.16, BUTTER, [3, 3.5, 0]); catFace(k, [-0.4, 0.6, 0.02], 2.9, '#ff9a4a'); line(k, [[-4.2, -2.6], [-1.5, -2.3], [1.5, -2.7], [4.2, -2.4]], 0.3, LEAF, [0, 0, 0.02]); });
    k.sign({ at: [0, -4, 0.06], size: [8, 1.8], text: 'my cat (big)', fg: '#8b4f93', font: 'hand' });
  });
  note(k, [-4.4, 21.5, 6.3], 6.8, 7.6, -6, WHITE, CORAL); k.group({ at: [-4.4, 21.5, 6.36], rot: [0, 0, -6] }, () => { k.deco(() => { k.box(5.8, 4.9, 0.03, matte('#9fd0dc', [0, -1.7, 0])); catFace(k, [0, 0.5, 0.05], 1.9, '#9a9ac0'); }); k.sign({ at: [0, -2.7, 0.07], size: [6.2, 1.3], text: 'staff of the month', fg: INK, font: 'hand' }); });
  // on top: where the good biscuits are, and who guards them
  k.deco(() => { H.basket(k, [-5.6, 40, 0], { fill: 'empty', r: 3.6 }); H.cerealBox(k, [3.6, 40, -1.4], { seed: 1, scale: 1.9, rot: 8 }); H.cerealBox(k, [7.8, 40, -1], { seed: 2, scale: 1.7, rot: -14 }); H.plant(k, [10, 40, 2.6], { kind: 'trailing', drop: 9, scale: 1.5, pot: CREAM }); });
}

/** Welsh dresser with the good blue plates. 57 wide, 39 high, 10 deep. */
export function dresser(k: TrackKit): void {
  bulk(k, 56, 13.6, 10, [0, 0, 0]); bulk(k, 55, 25, 5.4, [0, 13.6, -2.4]);
  k.deco(() => {
    k.box(56, 1.4, 9.4, matte(DEEP, [0, 0, -0.2])); k.box(55, 11.4, 9, matte(TEAL, [0, 1.2, -0.4], { grad: 0.12 })); k.box(57.4, 1.1, 10.8, { mat: 'block', at: [0, 12.5, 0] });
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 13.6; front(k, x, 9.1, 4.2, 12.4, 2.9, TEAL, 0, '#48aeb0'); front(k, x, 1.8, 4.2, 12.4, 6.9, TEAL, i % 2 ? -1 : 1, '#48aeb0'); }
    k.box(53, 24.5, 0.5, matte('#ffe6b0', [0, 13.6, -4.9])); for (let x = -24; x <= 24; x += 4) k.box(0.16, 24, 0.1, matte('#e6c184', [x, 13.6, -4.6])); for (const s of [-1, 1]) k.box(1.2, 24.6, 5.4, matte(TEAL, [s * 27, 13.6, -2.4])); for (const y of [21, 29.2]) { k.box(53, 0.7, 5, { mat: 'block', at: [0, y, -2.5] }); k.box(53, 0.5, 0.3, matte(TEAL, [0, y + 0.7, -0.4])); }
    k.box(56.4, 1.5, 6.4, matte(TEAL, [0, 37.6, -2])); k.box(58, 0.8, 7.4, matte('#48aeb0', [0, 39, -1.8])); k.extrude([[-10, 0], [-8.4, 5], [-4.6, 2], [4.6, 2], [8.4, 5], [10, 0]], 1, matte(TEAL, [0, 39.6, 0.6])); cut(k, H.FISH, 2.4, BRASS, [0, 40.8, 1.15]);
    const kinds = ['fish', 'rim', 'flower', 'rim'] as const; for (const [y, n0] of [[21.7, 0], [29.9, 1]] as const) for (let i = 0; i < 8; i++) { if (y > 25 && i === 5) continue; H.plate(k, [(i - 3.5) * 6.45, y + 2.95, -2.9], { style: kinds[(i + n0) % 4], color: (i + n0) % 3 ? BLUE : '#2f5fa8', scale: 2.3, rot: [80, 0, 0] }); }
    for (let i = 0; i < 11; i++) if (i !== 4) H.mug(k, [(i - 5) * 4.6 + 0.8, 18.6, -1.4], { style: (['plain', 'stripes', 'dots'] as const)[i % 3], color: i % 2 ? BLUE : TOMATO, fill: 'empty', scale: 1.7, rot: [0, 90, 74] });
    H.teapot(k, [-19, 13.6, 0.6], { style: 'stripes', color: BLUE, scale: 2.5, rot: 24 }); H.jar(k, [-10.4, 13.6, -0.6], { kind: 'cookies', scale: 2.2 }); H.jar(k, [22, 13.6, -0.4], { kind: 'jam', color: '#8b3a62', scale: 2.2 }); H.jar(k, [17.6, 13.6, 0.8], { kind: 'jam', color: '#d9663a', scale: 2, rot: 20 }); H.vase(k, [7.6, 13.6, -0.2], { flowers: 'tulips', scale: 1.7, color: CREAM });
  });
  fan(k, [-1.6, 13.6, 1.2], 20, 4, 'loaf');
}

/** A stocking on its hook, 8 high; faces +z. Everybody gets one the size they deserve. */
function stocking(k: TrackKit, at: V3, scale: number, tint: Hex, who: string): void {
  k.group({ at, scale }, () => {
    k.deco(() => {
      k.extrude([[-1.25, 0], [1.25, 0], [1.3, -4.3], [2.7, -5], [3.4, -6], [3, -7.1], [1.9, -7.5], [0, -7.4], [-1.1, -6.7], [-1.35, -5.4]], 0.9, { mat: 'p-home-knit', tint, id: 0.4 }); k.extrude([[2.3, -4.8], [2.8, -4.95], [3.5, -6], [3.1, -7.2], [2.1, -7.6], [1.8, -7.5]], 1, matte(CREAM, undefined, { id: 0.4 })); k.extrude([[-1.45, -5.2], [-0.2, -6], [0.2, -7.5], [-1.2, -6.8]], 1, matte(CREAM, undefined, { id: 0.4 }));
      k.box(3.1, 1.7, 1.5, matte(WHITE, [0, -1.4, 0], { round: 0.4 })); k.torus(0.4, 0.1, matte(WHITE, [-0.9, 0.6, 0], { seg: 10, sides: 4, rot: [90, 0, 0] }));
    });
    k.sign({ at: [0, -0.55, 0.8], size: [2.8 * scale, 1.1 * scale], text: who, fg: INK, font: 'hand' });
  });
}

/** The range in its chimney: something with fish is in the oven. 54 wide, up to the ceiling, 13 deep. */
export function range(k: TrackKit): void {
  bulk(k, 54, 25.5, 12, [0, 0, 0]); k.box(52, 24, 11, { mat: 'wall', at: [0, 24, -0.5], world: true });
  k.deco(() => {
    for (const s of [-1, 1]) k.box(6.4, 25.5, 12.4, { mat: 'facade', tint: 0.93, at: [s * 23.8, 0, 0] }); k.box(42, 25.5, 0.6, { mat: 'tiles', at: [0, 0, -5.6] }); k.box(42, 1, 11, matte('#6a5478', [0, 24.6, -0.4])); k.box(56, 4.4, 14, { mat: 'timber', at: [0, 25, 0.4] }); k.box(58, 0.9, 15.4, matte(WALNUT, [0, 29.4, 0.6]));
    // the range itself
    k.box(39, 1.6, 10, matte(INK, [0, 0, 0])); k.box(40, 11, 10.8, shiny('#fbeecb', [0, 1.4, 0], { round: 0.7 })); k.box(41, 1, 11.6, shiny('#4a4a66', [0, 12.2, 0.1], { round: 0.3 }));
    k.box(15.6, 8.6, 0.9, shiny('#fbeecb', [-10.4, 2.2, 5.4], { round: 0.4 })); k.box(11.6, 5, 0.3, matte(INK, [-10.4, 3.6, 5.85])); k.box(10.6, 4.2, 0.3, lamp('#ff9c3a', [-10.4, 4, 5.95])); for (const [w, h, y] of [[8.4, 3.8, 6.9], [8.4, 3.8, 2.2]]) for (const x of [2.4, 13.4]) k.box(w + 1.4, h, 0.9, shiny('#fbeecb', [x, y, 5.4], { round: 0.35 })); for (const x of [2.4, 13.4]) for (const y of [8.8, 4.1]) k.box(4, 0.5, 0.5, steel(STEEL, [x, y, 6.3], { round: 0.2 }));
    k.box(9.6, 0.25, 0.1, matte(INK, [-10.4, 4.5, 6.3])); k.add(H.flat([...Array.from({ length: 13 }, (_, i): P2 => [Math.cos((i / 12) * Math.PI) * 3.2, Math.sin((i / 12) * Math.PI) * 1.5]), [-2.8, -0.6], [2.8, -0.6]]), matte('#b4562a', [-10.4, 5.4, 6.32])); cut(k, H.FISH, 1.1, '#ffd08a', [-10.4, 6.1, 6.36]);
    k.tube([[-19.4, 11.2, 5.4], [-19.4, 11.2, 7], [19.4, 11.2, 7], [19.4, 11.2, 5.4]], 0.34, steel(STEEL, undefined, { sides: 7, straight: true })); for (const [x, w, m] of [[3.4, 5.4, 'p-home-gingham'], [12.4, 5, 'towel']] as const) { k.cloth([x - w / 2, 11.5, 7.5], [x + w / 2, 11.5, 7.5], [x + w / 2 + 0.2, 4.8, 7.7], [x - w / 2 - 0.2, 4.4, 7.6], { mat: m, wave: 0.18, folds: 2, seg: 8 }); k.cloth([x - w / 2, 11.5, 7.5], [x + w / 2, 11.5, 7.5], [x + w / 2, 8.4, 6.5], [x - w / 2, 8.4, 6.5], { mat: m, seg: 4 }); }
    for (const x of [-12, 12]) { k.cyl(4, 0.3, matte(INK, [x, 13.2, 0], { sides: 22 })); } H.kettle(k, [-12, 13.4, 0], { color: TOMATO, scale: 2.7, rot: -30 }); H.pot(k, [-1.6, 13.2, -0.6], { style: 'soup', color: TEAL, scale: 2.2 }); H.pan(k, [12.4, 13.4, 0.4], { food: 'smile', scale: 1.9, rot: -70 });
    // on the mantel
    k.group({ at: [0, 37.6, 5.1], scale: [1, 1, 1.6] }, () => H.pictureFrame(k, [0, 0, 0], { art: 'king', frame: 'gold', w: 9, h: 12, straight: true })); /* thick paint: one sees him from afar */ H.jar(k, [-22, 30.3, 1.6], { kind: 'cat', scale: 2, rot: 14 }); H.plate(k, [-14, 33.2, -0.4 + 5.6], { style: 'fish', color: BLUE, scale: 2.3, rot: [80, 0, 0] }); H.candle(k, [13, 30.3, 3], { kind: 'candelabra', scale: 1.6, light: false }); H.jar(k, [21.6, 30.3, 2], { kind: 'honey', scale: 2.1 });
    // what a chimney is for: things to bang your head on
    [[-8.4, 1.5], [-3, 1.8], [2.8, 1.35], [8, 1.6]].forEach(([x, s], i) => k.group({ at: [x, 24.6, 3.4], rot: [0, 0, (i % 2) * 5 - 2.5], scale: s }, () => { k.box(0.24, 2.6, 0.12, steel('#e08a52', [0, -2.8, 0])); k.lathe([[0, 0], [1.1, 0.12], [1.3, 0.9], [1.14, 0.9], [0.95, 0.25], [0, 0.18]], steel('#e8925a', [0, -3.9, 0.1], { rot: [90, 0, 0], sides: 16 })); }));
    // last night
    H.plate(k, [6.4, 30.3, 4], { style: 'rim', color: TOMATO, scale: 1.7 }); for (let i = 0; i < 6; i++) k.ball(0.26 + (i % 3) * 0.08, matte('#c98a4a', [5.4 + ((i * 7) % 5) * 0.55, 30.75, 3.2 + ((i * 3) % 4) * 0.5], { seg: 6 })); H.glass(k, [9.8, 30.3, 4.6], { fill: 'milk', scale: 1.5 });
  });
  for (const [x, y, s, c, who] of [[-25.4, 25.6, 1.15, TOMATO, 'BISCUIT'], [-21.6, 25.9, 1.05, TEAL, 'VOID'], [22.6, 25.8, 1.2, BLUE, 'DUCHESS'], [26.4, 25.6, 0.5, TOMATO, 'mouse']] as const) stocking(k, [x, y, 7.7], s, c, who);
  note(k, [13.6, 25.4, 7.7], 10.6, 6.6, 3, WHITE, TEAL, 'SANTA WAS HERE\nso was the cat', TOMATO, { size: [9.6, 4] });
  k.light([-8, 6, 12], '#ffb055', { intensity: 1.5, radius: 30, flicker: 'candle' });
}

/** Clothes horse with arrows on its tea towels: turn right here (`turn` -1 = left). 22 wide. */
export function clothesHorse(k: TrackKit, turn = 1): void {
  bulk(k, 22, 14, 2, [0, 0, 0]);
  k.deco(() => { for (const s of [-1, 1]) for (const z of [-1, 1]) k.group({ at: [s * 11, 0, z * 3], rot: [-z * 11, 0, 0] }, () => { k.cyl(0.42, 15.6, matte(OAK, undefined, { sides: 7 })); }); for (const [y, z] of [[15, 0], [10.4, 1], [5.4, 2]]) for (const s of z ? [-1, 1] : [0]) k.box(23.4, 0.6, 0.6, matte(OAK, [0, y, s * z])); for (const [x, t] of [[-6.9, WHITE], [0, BUTTER], [6.9, WHITE]] as const) k.cloth([x - 3.1, 15.7, 0.5], [x + 3.1, 15.7, 0.5], [x + 3.2, 5.6, 2.8], [x - 3.2, 5.2, 2.8], { ...thin(t), wave: 0.12, folds: 1.5, seg: 8 }); });
  for (const x of [-6.9, 0, 6.9]) k.sign({ at: [x, 10.8, 1.98], rot: [-13, 0, 0], size: [5, 5.6], icon: turn > 0 ? 'arrowR' : 'arrowL', fg: TOMATO });
}

/** Blackboard with the plan for the week. 27 x 19. */
export function menu(k: TrackKit): void {
  k.deco(() => { k.box(27, 19, 0.8, { mat: 'timber', at: [0, 0, 0] }); k.box(24.6, 16.6, 0.3, matte('#3c5550', [0, 1.2, 0.35])); k.box(20, 0.6, 1.6, { mat: 'woodFlat', at: [0, 0.8, 0.9] }); for (const [x, c] of [[-6, WHITE], [-3.8, CORAL], [5, '#9fd8f0']] as const) k.box(1.5, 0.4, 0.4, matte(c, [x, 1.4, 1.2], { rot: x * 4 })); });
  k.sign({ at: [0, 15, 0.7], size: [20, 3], text: 'THIS WEEK', fg: BUTTER, font: 'hand' }); k.sign({ at: [-0.5, 7.4, 0.7], size: [22, 11], text: 'mon  fish\ntue  fish (cold)\nwed  tuna, for a change\nthu  the cat ate it', fg: WHITE, font: 'hand' });
}

/** Open shelves between dining corner and kitchen: 78 long, 41 high, seen from both sides. Somebody is asleep in the cookbooks. */
export function etagere(k: TrackKit): void {
  const L = 78, Y = [0.8, 9.6, 17.6, 25.6, 33.4], bay = (i: number): number => (i - 2.5) * 12.95; k.blocker(L, 41, 3, { at: [0, 0, 0] }); bulk(k, L, 9, 5, [0, 0, 0]);
  k.deco(() => {
    k.box(L, 1, 4.6, matte(DEEP, [0, 0, 0])); k.box(L - 0.6, 8, 4.4, matte('#7fb7c4', [0, 0.8, 0], { grad: 0.12 })); for (let i = 0; i < 6; i++) for (const r of [0, 180]) k.group({ rot: r }, () => front(k, (i - 2.5) * 12.9, 1.3, 2.2, 11.8, 7, '#7fb7c4', i % 2 ? -1 : 1, '#a6d3da'));
    for (const y of [...Y.slice(1), 41]) k.box(L + 1, 0.8, 5.4, { mat: 'block', at: [0, y - 0.8, 0] }); for (let i = 0; i < 7; i++) k.box(0.9, 40.2, 4.8, matte('#eef3ee', [(i - 3) * 12.95, 0, 0]));
    const S = 1.55;
    const put: [number, number, (x: number, y: number) => void][] = [
      [0, 1, (x, y) => H.bookRow(k, [x, y, 0], { length: 7.4, height: 4.4, depth: 3, seed: 1, scale: S })], [1, 1, (x, y) => { H.teapot(k, [x - 2.8, y, 0], { style: 'dots', color: TOMATO, scale: 2 }); H.mug(k, [x + 2.4, y, 0.4], { style: 'heart', color: TEAL, scale: 2 }); }], [2, 1, (x, y) => H.recordPlayer(k, [x, y, 0], { scale: 1.45 })],
      [3, 1, (x, y) => H.bookRow(k, [x, y, 0], { length: 7.4, height: 4.4, depth: 3, seed: 3, scale: S })], [4, 1, (x, y) => { H.goldfishBowl(k, [x - 1.6, y, 0], { scale: 2.1 }); H.bookStack(k, [x + 3.6, y, 0], { n: 4, scale: 1.2 }); }], [5, 1, (x, y) => H.plant(k, [x, y, 0], { kind: 'cactus', scale: 1.5 })],
      [0, 2, (x, y) => { H.plant(k, [x + 2.6, y, 0.6], { kind: 'trailing', drop: 7, scale: 1.6 }); H.jar(k, [x - 2.6, y, 0], { kind: 'pickles', scale: 2.1 }); }], [1, 2, (x, y) => H.bookRow(k, [x, y, 0], { length: 7.4, height: 4, depth: 3, seed: 5, scale: S })], [2, 2, (x, y) => H.bookRow(k, [x - 1, y, 0], { length: 6, height: 4, depth: 3, seed: 0, scale: S })],
      [3, 2, (x, y) => { H.jar(k, [x - 3.4, y, 0], { kind: 'jam', color: '#8b3a62', scale: 2 }); H.jar(k, [x, y, 0.2], { kind: 'jam', color: '#d9663a', scale: 2 }); H.jar(k, [x + 3.4, y, 0], { kind: 'jam', color: LEAF, scale: 2 }); }], [4, 2, (x, y) => H.bookRow(k, [x, y, 0], { length: 7.4, height: 4.2, depth: 3, seed: 2, scale: S })], [5, 2, (x, y) => { H.plant(k, [x, y, 0.6], { kind: 'trailing', drop: 6, scale: 1.7 }); }],
      [0, 3, (x, y) => H.bookRow(k, [x, y, 0], { length: 7.4, height: 4, depth: 3, seed: 4, scale: S })], [1, 3, (x, y) => H.plant(k, [x, y, 0.4], { kind: 'snake', scale: 1.4 })], [2, 3, (x, y) => { H.vase(k, [x - 3, y, 0], { flowers: 'none', scale: 1.8 }); H.figurine(k, [x + 1.6, y, 0], { size: 5.4, color: WHITE }); }], [3, 3, (x, y) => { H.plant(k, [x + 1, y, 0.6], { kind: 'trailing', drop: 8, scale: 1.7 }); }],
      [4, 3, (x, y) => H.bookRow(k, [x, y, 0], { length: 7.4, height: 4, depth: 3, seed: 1, scale: S })], [5, 3, (x, y) => H.alarmClock(k, [x, y, 0.4], { color: TOMATO, scale: 2.4 })],
      [0, 4, (x, y) => H.plant(k, [x, y, 0], { kind: 'monstera', scale: 1.2 })], [1, 4, (x, y) => H.basket(k, [x, y, 0], { fill: 'yarn', r: 2.6 })], [2, 4, (x, y) => H.bookStack(k, [x, y, 0], { n: 5, scale: 1.3 })], [3, 4, (x, y) => H.pot(k, [x, y, 0], { style: 'lid', color: '#f2b43c', scale: 2 })], [4, 4, (x, y) => H.plant(k, [x, y, 0.6], { kind: 'trailing', drop: 9, scale: 1.6 })], [5, 4, (x, y) => H.basket(k, [x, y, 0], { fill: 'laundry', r: 2.6 })],
    ]; for (const [i, j, f] of put) f(bay(i), Y[j]);
  });
  fan(k, [bay(2) + 4.2, Y[2], 0.6], 100, 6, 'sleep');
}
