// HOMEROOM STRETCH, part 3: where everybody lives. Houses with tiled roofs, garden walls one can run along, wires overhead, and the corner where breakfast happens to people.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import { flat, GREY, INK, NAVY, PINK, RED, ROSE, SKY, TEAL, WHITE, WOOD, YELLOW } from './homeroom_plan.ts';

// ---------------------------------------------------------------------------------------------------------------- pieces

/** A hipped roof with its eaves on y = 0: `w` by `d`, `h` high, with a ridge along x that is `ridge` long (or a flat top `ridge` by `top`). */
export function hip(k: TrackKit, w: number, d: number, h: number, ridge: number, o: Prim & { top2?: number }): void {
  const s = G.shape(), x = w / 2, z = d / 2, r = ridge / 2, t = (o.top2 ?? 0) / 2, l = Math.hypot(z - t, h), m = Math.hypot(x - r, h);
  G.quad(s, [-x, 0, z], [x, 0, z], [r, h, t], [-r, h, t], [-x, 0, x, l]); G.quad(s, [x, 0, -z], [-x, 0, -z], [-r, h, -t], [r, h, -t], [-x, 0, x, l]);
  G.quad(s, [x, 0, z], [x, 0, -z], [r, h, -t], [r, h, t], [-z, 0, z, m]); G.quad(s, [-x, 0, -z], [-x, 0, z], [-r, h, t], [-r, h, -t], [-z, 0, z, m]);
  if (t > 0) G.quad(s, [-r, h, t], [r, h, t], [r, h, -t], [-r, h, -t]);
  k.add(s, o); k.box(w, 0.5, d, { mat: 'paint', tint: 0.92, at: [(o.at ?? [0, 0, 0])[0], (o.at ?? [0, 0, 0])[1] - 0.5, (o.at ?? [0, 0, 0])[2]] });
}
/** A sliding window in a wall whose face is the plane z = 0: frame, two panes, sill. */
export function pane(k: TrackKit, at: V3, w: number, h: number, o: { frame?: Hex; glass?: Hex; lit?: boolean } = {}): void {
  k.box(w + 0.7, h + 0.7, 0.5, flat(o.frame ?? WHITE, [at[0], at[1] - 0.35, at[2]], { solid: false, id: 0.3 }));
  for (const q of [-1, 1]) k.box(w / 2 - 0.2, h, 0.24, { mat: o.lit ? 'glow' : 'gloss', tint: o.glass ?? (o.lit ? '#ffdf9a' : '#8fc6ea'), at: [at[0] + q * (w / 4), at[1], at[2] + 0.2 + (q > 0 ? 0.12 : 0)], solid: false, id: 0.42 + q * 0.05 });
}

interface Look { wall: Hex; roof: Hex; door: Hex }
const LOOKS: Look[] = [{ wall: '#fff0d8', roof: '#5a78a8', door: WOOD }, { wall: '#ffd9cc', roof: '#46727c', door: '#8a5a3c' }, { wall: '#dff0e4', roof: '#a85a4c', door: TEAL }, { wall: '#f4e6ff', roof: '#56648f', door: ROSE }];

/** Three sorts of houses, four colours each. All look at +z and stand on 22 by 18. `lit`: somebody is at home, behind every window of the first and third colour. */
export function defineHouses(k: TrackKit, lit = false): void {
  LOOKS.forEach((c, i) => {
    const win = (at: V3, w: number, h: number, o: { frame?: Hex } = {}): void => pane(k, at, w, h, { ...o, lit: lit && i % 2 === 0 });
    k.prop(`cottage${i}`, () => { // two floors, a skirt of tiles between them
      k.box(21, 9, 16, { mat: 'wall', tint: c.wall, at: [0, 0, 0], grad: 0.2 }); hip(k, 25, 20.5, 3, 18, { mat: 'tiled', tint: c.roof, at: [0, 8.8, 0], top2: 13 });
      k.box(17, 7.6, 12.6, { mat: 'wall', tint: c.wall, at: [0, 11, 0] }); hip(k, 22, 17.5, 5.6, 9, { mat: 'tiled', tint: c.roof, at: [0, 18.4, 0] });
      for (const q of [-1, 1]) k.cyl(0.55, 1.6, flat(c.roof, [q * 4.4, 23.4, 0], { sides: 6, r2: 0.2, solid: false }));
      k.deco(() => {
        win([-5, 2.2, 8], 6.4, 4.6); k.box(4.2, 7, 0.6, flat(c.door, [4.5, 0, 8])); k.box(6.4, 0.5, 2.4, flat(c.roof, [4.5, 7.4, 8.9])); k.box(0.5, 0.5, 0.4, { mat: 'glow', tint: '#ffe7a0', at: [7.4, 5.4, 8.3] });
        win([-4, 12.8, 6.3], 5, 4); win([4.4, 12.8, 6.3], 5, 4); k.group({ at: [0, 0, 0], rot: 180 }, () => { win([-3.6, 12.8, 6.3], 4.4, 4); win([3.6, 12.8, 6.3], 4.4, 4); win([-6, 2.6, 8], 4.6, 4); k.box(3, 4.4, 1.6, flat('#d8d4e0', [4.6, 0, 8.4])); });
        for (const q of [-1, 1]) k.group({ at: [q * 10.5, 0, 0], rot: q * 90 }, () => win([0, 3, 0], 5, 3.6)); for (const q of [-1, 1]) k.group({ at: [q * 8.5, 0, 0], rot: q * 90 }, () => win([0, 13, 0], 4, 3.4));
        if (i % 2 === 0) { k.box(9, 3.2, 0.3, flat(WHITE, [-4, 11.2, 9.4])); k.box(9, 0.3, 3, flat(WHITE, [-4, 11, 8])); futon(k, [-6, 14.7, 9.5], i ? PINK : '#bfe0ff'); }
      });
    });
    k.prop(`modern${i}`, () => { // two boxes, slightly at odds
      k.box(20, 10, 15, { mat: 'wall', tint: WHITE, at: [0, 0, 0], grad: 0.16 }); k.box(15, 9, 16.5, { mat: 'wall', tint: c.roof, at: [-3.6, 10, 0.6] }); k.box(16, 0.7, 17.5, flat(INK, [-3.6, 19, 0.6])); k.box(6.4, 0.6, 14, flat(GREY, [7, 10, 0]));
      k.deco(() => {
        win([-5, 12.4, 8.9], 7, 4.6, { frame: INK }); win([-4, 2, 7.6], 8, 5.4, { frame: INK }); k.box(4, 7.2, 0.6, flat(c.door, [5.6, 0, 7.6])); k.box(0.5, 9.6, 0.5, flat(INK, [9.4, 0, 9.4])); k.box(5.4, 0.5, 4, flat(INK, [6.9, 9.4, 9]));
        k.group({ at: [0, 0, 0], rot: 180 }, () => { win([4, 12.6, 7.7], 9, 4, { frame: INK }); win([-3, 3, 7.5], 4, 3.6, { frame: INK }); win([5, 3, 7.5], 4, 3.6, { frame: INK }); }); for (let q = 0; q < 6; q++) k.box(0.25, 3, 0.25, flat(INK, [4.2 + q * 1.1, 10.4, 7.2])); k.box(6, 0.3, 0.4, flat(INK, [7, 13.4, 7.2])); k.group({ at: [10, 0, 0], rot: 90 }, () => win([0, 3, 0], 6, 4, { frame: INK })); k.group({ at: [-11.1, 0, 0], rot: -90 }, () => { win([0, 12.6, 0], 5, 4, { frame: INK }); win([0, 3, -1.1], 5, 4, { frame: INK }); });
      });
    });
  });
  // the same house as one sees it from two streets away: no doors, no window bars, no shadow, a quarter of the work
  LOOKS.forEach((c, i) => k.prop(`far${i}`, () => {
    k.box(21, 9, 16, { mat: 'wall', tint: c.wall, grad: 0.2 }); hip(k, 25, 20.5, 3, 18, { mat: 'tiled', tint: c.roof, at: [0, 8.8, 0], top2: 13 }); k.box(17, 7.6, 12.6, { mat: 'wall', tint: c.wall, at: [0, 11, 0] }); hip(k, 22, 17.5, 5.6, 9, { mat: 'tiled', tint: c.roof, at: [0, 18.4, 0] });
    for (const x of [-4, 4.4]) k.box(5, 4, 13.2, { mat: lit && i % 2 === 0 ? 'glow' : 'gloss', tint: lit && i % 2 === 0 ? '#ffdf9a' : '#8fc6ea', at: [x, 12.8, 0], solid: false }); k.box(6.4, 4.6, 16.6, { mat: lit && i % 2 === 0 ? 'glow' : 'gloss', tint: lit && i % 2 === 0 ? '#ffdf9a' : '#8fc6ea', at: [-5, 2.2, 0], solid: false }); k.box(4.2, 7, 16.6, flat(c.door, [4.5, 0, 0], { solid: false }));
  }, { shadow: false }));
  k.prop('flats', () => { // an outside corridor on every floor, one door each
    k.box(44, 30, 14, { mat: 'wall', tint: '#fbe3d2', grad: 0.15 }); k.box(46, 1, 18, flat(TEAL, [0, 30, 1]));
    k.deco(() => { for (let f = 0; f < 3; f++) { k.box(46, 0.6, 3, flat(GREY, [0, f * 10 + 0.1, 8.4])); if (f) k.box(46, 2.6, 0.35, flat(WHITE, [0, f * 10 + 0.6, 9.8])); for (let i = 0; i < 4; i++) { k.box(3.8, 7, 0.4, flat([TEAL, RED, NAVY, YELLOW][(i + f) % 4], [-16.5 + i * 11, f * 10 + 0.7, 7])); pane(k, [-11.4 + i * 11, f * 10 + 3, 7], 4, 3.4, { lit: lit && (i + f) % 3 === 0 }); } }
      futon(k, [8, 13.4, 9.9], '#bfe0ff'); futon(k, [-12, 23.4, 9.9], PINK); k.box(3, 32, 3.4, flat('#e7cbbb', [23, 0, 7.4])); k.cyl(3, 5, flat(SKY, [-14, 31, -1], { sides: 12 })); });
  });
}
function futon(k: TrackKit, at: V3, tint: Hex): void { k.box(4.4, 4.4, 0.5, flat(tint, [at[0], at[1] - 4.2, at[2] + 0.2])); k.box(4.4, 0.4, 1.3, flat(tint, [at[0], at[1], at[2] - 0.2])); }

/** Garden wall of concrete blocks from a to b ([x, z]), `h` high, with a coping one can run on. */
export function gardenWall(k: TrackKit, a: [number, number], b: [number, number], h = 4, rail = false): void {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), at: V3 = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot = (Math.atan2(-dz, dx) * 180) / Math.PI;
  k.box(L, h, 0.9, { mat: 'block', at, rot }); k.box(L + 0.2, 0.4, 1.5, flat('#f4eef2', [at[0], h, at[2]], { rot }));
  if (rail) k.rail([[a[0], h + 0.42, a[1]], [b[0], h + 0.42, b[1]]], { straight: true });
}

/** A pole of concrete with everything on it a street needs: transformer, lamp, sign, wires. Prop 'pole', top crossbar at 23. */
export function definePole(k: TrackKit): void {
  k.prop('pole', () => { k.cyl(0.62, 26, flat('#c9c4cf', [0, 0, 0], { r2: 0.42, sides: 8 })); k.deco(() => {
    k.box(7, 0.4, 0.4, flat('#8d889c', [0, 23, 0])); k.box(5, 0.4, 0.4, flat('#8d889c', [0, 20.6, 0])); for (const q of [-3, -1, 1, 3]) k.cyl(0.25, 0.7, flat(WHITE, [q, 23.4, 0], { sides: 6 })); k.cyl(1.2, 3.4, flat('#a9a6b8', [1.7, 16, 0], { sides: 10 }));
    for (let i = 0; i < 4; i++) k.cyl(0.7, 0.7, flat(i % 2 ? INK : YELLOW, [0, 1.2 + i * 0.7, 0], { sides: 8 })); k.box(3.4, 0.3, 0.5, flat('#8d889c', [-1.6, 13.2, 0])); k.box(1.8, 0.4, 0.8, { mat: 'glow', tint: '#fff2c4', at: [-3.2, 12.9, 0] }); }); });
}
/** Wires that sag from pole to pole ([x, y, z] of the feet; crossbars run across `rot`). */
export function wires(k: TrackKit, feet: V3[], rots: number[]): void {
  k.deco(() => { for (let i = 0; i < feet.length; i++) { k.place('pole', { at: feet[i], rot: rots[i] }); if (!i) continue; for (const q of [-3, 0, 3]) { const P = (j: number): V3 => { const a = (rots[j] * Math.PI) / 180; return [feet[j][0] + Math.cos(a) * q, feet[j][1] + 24, feet[j][2] - Math.sin(a) * q]; }, a = P(i - 1), b = P(i); k.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2.2, (a[2] + b[2]) / 2], b], 0.09, { mat: 'paint', tint: INK, sides: 4, step: 4 }); } } });
}
/** The round mirror at a blind corner. Its face looks along `rot`; what comes round the corner walks about in it (see folk). */
export function cornerMirror(k: TrackKit, at: V3, rot: number): void {
  k.group({ at, rot }, () => { k.cyl(0.4, 9.2, flat('#ff8a2a', [0, 0, -0.8], { sides: 8 })); k.deco(() => {
    k.torus(4, 0.55, { mat: 'gloss', tint: '#ff8a2a', at: [0, 13, 0], rot: [90, 0, 0], seg: 28, sides: 7 }); k.cyl(4, 0.6, flat('#ff8a2a', [0, 13, -1.4], { rot: [90, 0, 0], sides: 24 })); k.box(9.6, 1, 2.2, flat('#ff8a2a', [0, 17.3, 0.2]));
    // the street in it, bent as such mirrors bend it
    k.cyl(3.9, 0.12, { mat: 'gloss', tint: '#a9dcf6', at: [0, 13, -0.8], rot: [90, 0, 0], sides: 24 }); k.cyl(3.86, 0.1, flat('#d9cfe0', [0, 13, -0.66], { rot: [90, 0, 0], sides: 24, arc: 150, scale: [1, 1, 1] })); }); });
  k.sign({ at: [at[0] + Math.sin(rot * Math.PI / 180) * 0.6, 8.2, at[2] + Math.cos(rot * Math.PI / 180) * 0.6], rot, size: [4.2, 2.2], text: 'TOAST!', fg: WHITE, bg: '#ff8a2a', border: WHITE });
}

// -------------------------------------------------------------------------------------------------------------- the town

/** `corner: false`: what stands inside Bakery Bend is somebody else's business. */
export function town(k: TrackKit, o: { lit?: boolean; corner?: boolean } = {}): void {
  defineHouses(k, o.lit); definePole(k);
  const put = (name: string, x: number, z: number, rot: Rot, y = 0) => k.place(name, { at: [x, y, z], rot });
  // the start street: houses look at it over their garden walls
  const west: [string, number][] = [['cottage0', 108], ['modern1', 84], ['cottage2', 60], ['cottage3', 36]]; for (const [n, z] of west) put(n, -23, z, 90);
  const east: [string, number][] = [['cottage1', 114], ['modern3', 91]]; for (const [n, z] of east) put(n, 21, z, -90);
  gardenWall(k, [-10.4, 126], [-10.4, 97]); gardenWall(k, [-10.4, 90], [-10.4, 73]); gardenWall(k, [-10.4, 66], [-10.4, 49]); gardenWall(k, [-10.4, 42], [-10.4, 27]); gardenWall(k, [-10.4, 27], [-20, 27]);
  gardenWall(k, [10.4, 124], [10.4, 104]); gardenWall(k, [10.4, 97], [10.4, 72]);
  gardenWall(k, [31.4, 124], [31.4, 101]); gardenWall(k, [31.4, 95], [31.4, 81]);
  // across the corner: the street goes on to the foot of the hill, and nobody but the pupils uses it
  put('cottage1', -24, 8, 90); put('modern2', -24, -18, 90); if (o.corner !== false) { put('cottage3', 26, -20, 0); put('cottage0', 50, -22, 0); }
  // landing street
  put(o.corner === false ? 'modern1' : 'cottage2', 66, 66, -90); put('modern0', 66, 92, -90); put('cottage1', 66, 118, -90); put('cottage3', 66, 40, -90);
  // behind them, more of it
  for (const [n, x, z, r] of [['flats', -58, 96, 90], ['cottage1', -50, 60, 180], ['cottage2', -52, 30, 90], ['modern3', -52, 2, 90], ['cottage0', -78, 40, 0], ['cottage3', -80, 12, 0], ['modern1', -84, 70, 90], ['cottage2', -88, 104, 90], ['flats', 98, 60, -90], ['cottage0', 96, 104, -90], ['modern2', 96, 20, 0], ['cottage1', 124, 30, 0], ['cottage3', 126, 72, 180], ['modern1', 126, 104, 0], ['cottage2', 96, 132, -90], ['modern0', 124, 136, 180], ['cottage0', -40, 134, 180], ['modern2', -66, 132, 180], ['cottage3', -94, 134, 90], ['flats', 150, 6, -90], ['cottage1', -112, 60, 90], ['modern0', -114, 20, 90], ['cottage0', -118, 98, 90], ['cottage2', 152, 60, -90], ['cottage3', 154, 110, -90]] as [string, number, number, number][]) put(n, x, z, r);
  wires(k, [[-12.6, 0, 128], [-12.6, 0, 94], [-12.6, 0, 46], [-12.6, 0, -4], [-12.6, 0, -34]], [0, 0, 0, 0, 0]); if (o.corner !== false) wires(k, [[12, 0, -4], [38, 0, -4.6], [62, 0, -10]], [90, 90, 60]);
}
