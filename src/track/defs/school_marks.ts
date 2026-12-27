// KITTEN SCHOOL, part 15: what the pupils have left on the house. Races in wax crayon along the walls, claws in the bends, a hole in the shape of somebody, and the chart that hangs above it.
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, oval, paint, stroke, type P2 } from '../props/home.ts';
import { curved } from './school_chalk.ts';
import { C } from './school_look.ts';
import { LANE1, LANE4, ROAD_A, ROAD_B, ROOM, type Pt } from './school_plan.ts';

const { x0, x1, z: Z } = ROOM, YELLOW: Hex = '#ffe04a', PINK: Hex = '#ef5f86', BLUE: Hex = '#3f74dd', WHITE: Hex = '#fffdf2', AMBER: Hex = '#ff9a3d';
const wax = (c: Hex, at?: V3, o: Partial<Prim> = {}): Prim => ({ mat: 'wax', tint: c, at, solid: false, ...o });
/** Wax on wax: each colour lies a little higher than the one before, so that lines may cross. */
const LAYERS = [YELLOW, AMBER, PINK, BLUE, WHITE];
/** One go with a crayon. */
const scrawl = (k: TrackKit, pts: P2[], c: Hex, w = 0.6, z = 0): void => { k.add(stroke(curved(pts, 6), w), wax(c, [0, 0, z + LAYERS.indexOf(c) * 0.03], { id: 0.35 })); };
const said = (k: TrackKit, x: number, y: number, text: string, c: Hex, w = 5, tilt = 0): void => { k.sign({ at: [x, y, 0.1], rot: [0, 0, tilt], size: [w, 2.6], text, font: 'hand', fg: c }); };
const ring = (x: number, y: number, r: number, n = 11): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = 0.6 + (i / n) * 6.5; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.95]; });
/** A fish in one line, looking left or right. */
const fish = (k: TrackKit, x: number, y: number, s: number, c: Hex, dir: 1 | -1 = 1): void => { k.group({ at: [x, y, 0.02], scale: [s * dir, s, 1] }, () => { k.add(stroke(curved([[-2.4, 1], [-1.4, 0.1], [0.4, -1], [2.1, -0.4], [2.6, 0.2], [1.8, 0.9], [0.3, 1.2], [-1.4, 0], [-2.5, -1.1], [-2.3, 0], [-2.5, 1.1]], 5), 0.34), wax(c)); }); };

/** Along the skirting, as fast as they could, with the crayon on the wall. Every wall is drawn from left to right, the way the road goes. */
function crayonLines(k: TrackKit): void {
  // lane 1: all the way from the corner to the teacher, over everything that hung in the way
  k.group({ at: [0, 0, -Z + 0.14] }, () => k.deco(() => {
    scrawl(k, [[-140, 3.2], [-133, 8.8], [-126, 4.4], [-119, 9.6], [-111, 5], [-104, 9], [-99.5, 3], [-96.5, 10.6], [-93, 3], [-89.5, 10.8], [-86, 3.2], [-81, 6.8], [-72, 5], [-60, 5.6], [-50, 4.2], [-42, 4.6], [-34, 3.4], [-26, 4], [-18, 8], [-12.4, 10.6], [-8.4, 8.4], [-11, 5], [-15.6, 6.8], [-13, 10.6], [-5, 9.6], [2, 5], [9, 3.8], [16, 6.4], [22, 10.2], [26.4, 8.8], [29.6, 4.4]], YELLOW, 0.66);
    scrawl(k, [[36.4, 3.2], [43, 2.9], [50, 6], [58, 9.8], [66, 8.4], [73, 10.6], [80, 6], [86, 3.4], [92, 5], [97, 9], [100.5, 10.9], [104, 8.4], [101.6, 4.8], [97.4, 6.6], [99.6, 10.6], [107, 9.8], [113, 5], [119, 4], [126, 8.4], [132, 10], [136.6, 6.6], [138.4, 3.4]], YELLOW, 0.66);
    // what else came to mind: the sun, dinner, a cat, and how often there has been dinner
    scrawl(k, ring(-117, 5.2, 1.7), AMBER, 0.46); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2; scrawl(k, [[-117 + Math.cos(a) * 2.5, 5.2 + Math.sin(a) * 2.4], [-117 + Math.cos(a) * 3.6, 5.2 + Math.sin(a) * 3.4]], AMBER, 0.4); }
    fish(k, 88, 8.6, 1.35, PINK); for (let i = 0; i < 4; i++) scrawl(k, [[118 + i * 1.1, 9.8], [117.8 + i * 1.1, 11.6 - (i % 2) * 0.2]], WHITE, 0.34); scrawl(k, [[116.8, 10], [122.4, 11.3]], WHITE, 0.34);
    // the word NO is no more
    scrawl(k, [[28.2, 7.2], [30.2, 4.6], [30.9, 8.8], [31.7, 4.4], [32.5, 9], [33.2, 4.4], [34, 8.9], [34.7, 4.8], [36.2, 3.4]], YELLOW, 0.56, 0.95);
  }));
  k.spectator([138.2, 0, -89.4], -62, { pose: 'sit', coat: 5 }); k.place('crayon', { at: [136.6, 0.5, -90.6], rot: [90, 18, 0], scale: 0.8, tint: YELLOW, solid: false });

  // the gable behind lane 1 and 2: a line that takes the radiators like a hurdler. Here x is the z of the world
  k.group({ at: [x1 - 0.14, 0, 0], rot: -90 }, () => k.deco(() => {
    scrawl(k, [[-29, 4], [-20, 3], [-12, 4.4], [-4, 2.8], [0.6, 6.4], [8, 11], [14.6, 6.2], [16, 2.8], [17.4, 6.4], [24, 11.2], [30.6, 6.4], [32, 2.8], [33.4, 6.4], [40, 11], [47, 6], [52, 3]], AMBER, 0.62);
    for (const x of [1.4, 17.6, 33.6]) for (const s of [0, 1, 2]) scrawl(k, [[x - 1.6 - s * 0.7, 4.4 + s * 1.3], [x - 3 - s * 0.6, 3.6 + s * 1.3]], WHITE, 0.3);
  }));

  // lane 2: two at once, for a fish. Here x runs against the x of the world
  k.group({ at: [0, 0, Z - 0.14], rot: 180 }, () => {
    k.deco(() => {
      for (const [x, c] of [[-122, PINK], [-122, BLUE]] as const) { const y = c === PINK ? 9 : 5; scrawl(k, [[x, y + 1], [x, y - 1]], c, 0.4); }
      scrawl(k, [[-121, 9], [-112, 9.6], [-104, 8], [-96, 10.6], [-86, 7], [-76, 4], [-64, 6], [-52, 10.4], [-40, 8.6], [-28, 5], [-16, 4], [-4, 8], [8, 10.6], [20, 8], [32, 4.4], [44, 5], [56, 9.6], [66, 10], [76, 6.4], [86, 4], [93, 6], [97.5, 7.6]], PINK, 0.62);
      scrawl(k, [[-121, 5], [-112, 4], [-104, 6], [-96, 4], [-86, 8.6], [-76, 10.4], [-64, 9], [-52, 5], [-40, 4], [-28, 8.8], [-16, 10.4], [-4, 6], [8, 4], [20, 5.4], [32, 9.8], [44, 10.4], [56, 5.4], [66, 4], [76, 9.4], [86, 10.4], [93, 8.2], [97.5, 6.4]], BLUE, 0.62);
      // and then they were both on the same bit of wall
      for (const [c, p, q] of [[BLUE, 0.4, 5], [PINK, 1.9, 7]] as const) scrawl(k, Array.from({ length: 25 }, (_, i): P2 => { const a = i * 0.86 + p, r = 2 + 1.7 * Math.abs(Math.sin(i * q)); return [102 + Math.cos(a) * r * 1.15, 7 + Math.sin(a) * r]; }), c, 0.42, 0.01);
      for (const [x, y, s, c] of [[96.4, 11, 0.95, YELLOW], [107.6, 10.6, 1.15, YELLOW], [108, 3.8, 0.8, YELLOW]] as const) k.add(stroke([...H.STAR, H.STAR[0]].map(([a, b]): P2 => [x + a * s, y + b * s]), 0.32), wax(c, [0, 0, 0.02]));
      scrawl(k, [[106.6, 7], [112, 9.8], [117, 6], [121, 9.4], [125, 6.4], [128.6, 7.4]], PINK, 0.62); scrawl(k, [[104.6, 3.8], [109.6, 2.8], [113, 4], [114.6, 5.4], [113.4, 6], [112.6, 4.8], [114, 3.8], [116.6, 3.6]], BLUE, 0.62);
      fish(k, 133.4, 7.2, 1.5, AMBER, -1);
    });
    said(k, -126.4, 9.2, 'me', PINK, 5); said(k, -126.8, 5, 'you', BLUE, 5); said(k, 97.4, 3.6, 'ow', PINK, 3.6, 12); said(k, 111.6, 11.2, 'ow', BLUE, 3.6, -10); said(k, 133.6, 10.8, 'mine', PINK, 5.4, 4); said(k, 119, 3.7, 'zz', BLUE, 3.4);
  });
}

/** Two back paws, three claws each, wherever the lesson was understood. */
function clawMarks(k: TrackKit): void {
  const dark: Hex = '#3b4f9e', on = (pts: P2[], w: number, c: Hex, y: number): void => { k.add(stroke(pts.map(([x, z]): P2 => [x, -z]), w), wax(c, [0, y, 0], { rot: [-90, 0, 0] })); };
  const bend = (road: Pt[], from: P2, to: P2, w: number, seed: number): void => {
    const F = k.curve(road.map((q) => ({ p: q.p })), { step: 1.6 }).frames, near = ([x, z]: P2): number => F.reduce((b, f, i) => (Math.hypot(f.pos.x - x, f.pos.z - z) < Math.hypot(F[b].pos.x - x, F[b].pos.z - z) ? i : b), 0), a = near(from), b = near(to);
    for (const paw of [-1, 1]) for (const claw of [-1, 0, 1]) { const cut = 2 + ((seed + paw * 2 + claw + 9) % 4), pts: P2[] = []; for (let i = a + cut; i <= b - cut; i++) { const u = (i - a) / (b - a), o = w * (1.9 * Math.sin(u * Math.PI) - 1) + paw * 1.05 + claw * 0.42 + 0.12 * Math.sin(i * 0.9 + seed); pts.push([F[i].pos.x + F[i].right.x * o, F[i].pos.z + F[i].right.z * o]); } on(pts, 0.24, dark, 0.13); }
  };
  k.deco(() => {
    bend(ROAD_A, [92, LANE1], [131, -51], 3.6, 1); bend(ROAD_A, [131.6, 30], [104, 65], 3.4, 2); bend(ROAD_B, [-90, 76], [-96, 13], 3.4, 3); bend(ROAD_A, [-78, LANE4], [-80, LANE1], 3.4, 5);
    // one of them had not been listening
    for (const paw of [-1.7, 1.7]) for (const claw of [-1, 0, 1]) on(Array.from({ length: 17 }, (_, i): P2 => [-97 - i * 2.9 - (claw === 0 ? 0.6 : 0), LANE4 + 0.8 + paw + claw * 0.5 + 0.35 * Math.sin(i * 0.8 + paw) * (i / 16)]), 0.34, i4(claw), 0.14);
  });
}
const i4 = (c: number): Hex => (c ? '#4a3a63' : '#40325a');

/** Where that one went. Under the chart, so that everybody can compare. */
function hole(k: TrackKit): void {
  const half: P2[] = [[0, 9.5], [0.9, 9.6], [1.9, 11.4], [2.5, 9.4], [2.6, 8.2], [2, 7.2], [2.5, 6.7], [4.4, 8], [5.6, 9.1], [6.5, 9], [6.6, 8], [5.6, 6.9], [3.6, 5.3], [3, 4.2], [3.2, 3.2], [4.6, 2.3], [6, 1.7], [6.5, 0.8], [5.8, 0.1], [4.6, 0.4], [2.4, 1.5], [1, 1.1], [0, 1]];
  const loop = H.mirror(half), cat = curved([...loop, loop[0]], 3).slice(0, -1), n = cat.length, area = cat.reduce((s, p, i) => { const q = cat[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  const out = (d: (i: number) => number): P2[] => cat.map((p, i): P2 => { const a = cat[(i + n - 1) % n], b = cat[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((area * (b[1] - a[1])) / l) * d(i), p[1] - ((area * (b[0] - a[0])) / l) * d(i)]; });
  const z = LANE4 + 0.8; k.group({ at: [x0 + 0.1, 1.9, z], rot: 90 }, () => {
    k.deco(() => {
      k.add(H.flat(out((i) => 0.5 + 0.34 * ((i * 7) % 3))), paint('#fff1d6', [0, 0, 0.1])); k.add(H.flat(out((i) => 0.12 + 0.1 * (i % 2))), paint('#3a2944', [0, 0, 0.16])); k.add(H.flat(grow(cat, 0.93, 0.93, 0, 0.5)), paint('#22172f', [0, 0, 0.2]));
      k.add(stroke(curved([[2.4, 2.2], [4.6, 2.9], [7.2, 3], [8.6, 4.6], [8, 6.2]], 4), 1), paint('#22172f', [0, 0, 0.18])); // even the tail
      for (const p of [[[-6.6, 9.4], [-7.8, 10], [-8.3, 9.6], [-9.8, 10.6]], [[6.7, 9.3], [7.6, 9.4], [8.2, 10.4], [9.2, 10.3]], [[-6.7, 0.9], [-8, 1.5], [-8.6, 1.1], [-10.2, 1.9]], [[-3.4, 4], [-4.8, 4.3], [-5.3, 3.8], [-6.9, 4.5]], [[0.2, 9.8], [0.6, 10.4], [0.2, 10.9]]] as P2[][]) k.add(stroke(p, 0.3), paint('#3f6d70', [0, 0, 0.08]));
      k.group({ at: [-8.2, 10.1, 0.14], rot: [0, 0, 42] }, () => { k.box(4, 1.3, 0.14, { ...paint('#f1bf92', [0, -0.65, 0]), round: 0.06 }); k.box(1.3, 1, 0.2, paint('#fbe0c2', [0, -0.5, 0.02])); }); // that will do
      for (let i = 0; i < 9; i++) { const s = 0.35 + ((i * 5) % 4) * 0.17; k.box(s * 1.3, s, s, { ...paint(i % 3 ? '#fff1d6' : '#8fd0c6', [((i * 37) % 13) - 6.4, -1.9, 1.5 + ((i * 11) % 5) * 0.7]), rot: [0, i * 47, 0] }); }
    });
    k.sign({ at: [11.4, 6.6, 0.2], rot: [0, 0, -4], size: [7, 2.8], text: 'please knock', font: 'hand', fg: C.ink, bg: '#fff8e2', border: C.rasp });
  });
  // it is let now
  k.mover('lodgers', { solid: false, motion: (t, p, q) => { const u = (t * 0.13) % 1, up = u < 0.06 ? u / 0.06 : u < 0.7 ? 1 : u < 0.74 ? 1 - (u - 0.7) / 0.04 : 0, blink = Math.abs(((t * 0.61) % 1) - 0.5) < 0.03; p.set(x0 + (up > 0.02 && !blink ? 0.36 : -0.6), 5.4 + 1.2 * up, z + 0.35 * Math.sin(t * 0.8)); q.set(0, Math.SQRT1_2, 0, Math.SQRT1_2); }, build: () => { for (const [x, y, s] of [[-1.1, 0, 1], [1.4, -0.7, 0.72]]) for (const e of [-1, 1]) { k.add(H.flat(oval(0.42 * s, 0.5 * s, 12)), H.lamp('#ffe98a', [x + e * 0.55 * s, y, 0])); k.add(H.flat(oval(0.2 * s, 0.3 * s, 9)), paint(C.ink, [x + e * 0.5 * s, y - 0.04, 0.05])); } } });
}

const cog = (r: number, n: number): P2[] => Array.from({ length: n * 4 }, (_, i): P2 => { const a = ((i + 0.5) / (n * 4)) * 6.2832, q = i % 4 === 1 || i % 4 === 2 ? r : r * 0.76; return [Math.cos(a) * q, Math.sin(a) * q]; });
/** The chart at the end of the glide: everything there is to know. The works are visible, and running. */
function chart(k: TrackKit): void {
  const at: V3 = [x0 + 0.6, 14.6, LANE4 - 3]; k.group({ at, rot: 90 }, () => {
    const fur = '#f3a049', dark = '#dd7c30', body: P2[] = [[0.2, 17.4], [-3.8, 14.8], [-7, 10.8], [-8.6, 6.4], [-7.8, 3.2], [-4.6, 2], [-0.6, 1.9], [2, 1.9], [2.9, 2.9], [2.2, 4], [3.8, 4.5], [4.3, 3.2], [4.5, 1.9], [7.3, 1.9], [8, 2.9], [7.4, 4.6], [7.9, 8.4], [8.6, 12], [7.4, 16.4]];
    const skin = curved([...body, body[0]], 5), window = Array.from({ length: 26 }, (_, i): P2 => { const a = (i / 26) * 6.2832; return [0.5 + Math.cos(a) * (5.5 + 0.25 * Math.sin(a * 5)), 8.8 + Math.sin(a) * (4.8 + 0.25 * Math.cos(a * 4))]; }), HX = 3.6, HY = 19.8;
    k.deco(() => {
      k.box(46, 29, 0.25, paint('#fff4d8')); for (const y of [-0.5, 28.8]) { k.cyl(0.8, 49, paint(C.timber, [-24.5, y, 0.2], { rot: [0, 0, -90], sides: 10 })); for (const s of [-1, 1]) k.ball(1.1, H.metal(H.GOLD, [s * 24.8, y, 0.2], { seg: 8 })); } for (const [w, h, x, y] of [[43, 0.25, 0, 0.9], [43, 0.25, 0, 27.7], [0.25, 26.9, -21.4, 0.9], [0.25, 26.9, 21.4, 0.9]]) k.box(w, h, 0.1, paint(C.rasp, [x, y, 0.12]));
      const tail = curved([[-7, 4.6], [-11.4, 6], [-14.9, 9], [-14.6, 13], [-11.9, 14.2], [-10.7, 12.2]], 6); k.add(stroke(tail, 3.6), paint(C.ink, [0, 0, 0.16])); k.add(stroke(tail, 2.7), paint(fur, [0, 0, 0.2]));
      k.add(H.flat(skin.slice(0, -1)), paint(fur, [0, 0, 0.24])); k.add(stroke(skin, 0.62), paint(C.ink, [0, 0, 0.28])); for (const p of [[[-4.6, 13.6], [-3.4, 12.8], [-2.6, 13.4]], [[-7.2, 9.8], [-6, 9.2], [-5.4, 9.8]], [[-8, 6.2], [-6.8, 5.9], [-6, 6.4]]] as P2[][]) k.add(stroke(curved(p), 0.9), paint(dark, [0, 0, 0.27]));
      // the works
      k.add(H.flat(window), paint('#fff9e8', [0, 0, 0.3])); k.add(stroke([...window, window[0]], 0.34), paint(C.rasp, [0, 0, 0.34]));
      for (const [y, s] of [[5.6, 1], [4.7, -1]] as const) k.add(stroke(Array.from({ length: 11 }, (_, i): P2 => [-2.4 + i * 0.56, y + s * (i % 2 ? -0.5 : 0.35)]), 0.34), paint('#6d6580', [0, 0, 0.36])); // the trap
      k.group({ at: [-3, 7, 0.36], rot: [0, 0, 24] }, () => { k.add(stroke([[-1.3, 0], [0, 0], [1.5, 0]], 0.26), paint('#7d8fb5')); for (const x of [-0.8, -0.2, 0.4]) k.add(stroke([[x, -0.6], [x + 0.14, 0], [x, 0.6]], 0.2), paint('#7d8fb5')); k.add(H.flat([[1, 0], [1.7, 0.6], [2.3, 0], [1.7, -0.6]]), paint('#7d8fb5')); k.add(H.flat([[-1.2, 0], [-2, 0.6], [-1.8, 0], [-2, -0.6]]), paint('#7d8fb5')); }); // Tuesday
      k.group({ at: [4, 7, 0.36], rot: [0, 0, -12] }, () => { k.add(H.flat([[-0.6, 1.4], [0.6, 1.4], [0.6, 0.1], [1.5, -0.4], [1.3, -1.1], [-0.4, -1], [-0.6, -0.4]]), paint(C.rasp)); for (const y of [0.4, 0.95]) k.box(1.2, 0.26, 0.02, paint(C.cream, [0, y, 0.02])); }); // Wednesday
      // the head, with what is in it
      k.add(H.flat(grow(H.CATHEAD, 4.75, 4.75, HX, HY)), paint(C.ink, [0, 0, 0.38], { id: 0.45 })); k.add(H.flat(grow(H.CATHEAD, 4.35, 4.35, HX, HY)), paint(fur, [0, 0, 0.42], { id: 0.45 })); for (const s of [-1, 1]) k.add(H.flat([[HX + s * 1.9, HY + 2.9], [HX + s * 3.4, HY + 2.3], [HX + s * 3, HY + 3.9]]), paint('#ffb9a8', [0, 0, 0.45]));
      H.decals(k, H.face('smug', { whiskers: true }), [HX, HY - 1.7, 0.46], { scale: 3.5 });
      const brain = oval(2.05, 1.15, 18).map(([x, y]): P2 => [x + HX, y + HY + 1.75]); k.add(H.flat(brain), paint('#fff9e8', [0, 0, 0.5])); k.add(stroke([...brain, brain[0]], 0.24), paint(C.rasp, [0, 0, 0.53])); k.add(H.flat(oval(1, 0.5, 14).map(([x, y]): P2 => [x + HX - 0.1, y + HY + 1.45])), paint('#a7a3bd', [0, 0, 0.54])); k.add(H.flat(grow(H.CATHEAD, 0.48, 0.44, HX + 0.7, HY + 1.75)), paint('#a7a3bd', [0, 0, 0.56], { id: 0.45 }));
    });
    const note = (text: string, x: number, y: number, to: P2[], w = 11): void => { k.sign({ at: [x, y, 0.6], size: [w, 2.7], text, font: 'hand', fg: C.ink }); k.deco(() => k.add(stroke([[x + Math.sign(to[0][0] - x) * (w / 2 + 0.3), y], ...to], 0.24), paint(C.rasp, [0, 0, 0.62]))); };
    k.sign({ at: [-11.8, 24.6, 0.5], size: [18, 4.4], text: 'THE CAT', font: 'display', fg: C.rasp }); k.sign({ at: [-12, 20.8, 0.5], size: [15, 2.1], text: '(opened for cleaning)', font: 'hand', fg: C.ink });
    note('ears: ignore you', 15.6, 25.2, [[7, 23.4]]); note('brain: asleep', 15.8, 21.8, [[9, 21.6], [5.6, 21.5]], 10); note('nose: cold', 15.8, 18, [[10, 18.4], [4.4, 18.4]], 8.4); note('purr: automatic', 15.6, 13, [[9, 12], [3.3, 9.9]], 11); note('tummy: a trap', 15.6, 8.6, [[9.6, 8], [6, 5.8], [3.6, 5.2]], 10); note('paws: just washed', 14.8, 3, [[8.2, 2.7]], 11.6); note('tail: has opinions', -14.2, 17.7, [[-7.8, 16.6], [-10.6, 14.6]], 12); note('bottom: always up', -14.6, 2.6, [[-7.6, 3.2]], 11);
  });
  for (const [i, [x, y, r, n, w, c, a0]] of ([[-0.9, 10.4, 2.1, 11, 1.1, C.teal, 0], [2.15, 8.5, 1.55, 8, -1.5125, C.sun, 0.12]] as [number, number, number, number, number, Hex, number][]).entries()) k.mover(`purr${i}`, { solid: false, motion: (t, p, q) => { const a = a0 + t * w, s = Math.sin(a / 2), c2 = Math.cos(a / 2); p.set(at[0] + 0.98, at[1] + y, at[2] - x); q.set(Math.SQRT1_2 * s, Math.SQRT1_2 * c2, Math.SQRT1_2 * s, Math.SQRT1_2 * c2); }, build: () => { k.add(H.flat(cog(r * 1.1, n)), paint(C.ink)); k.add(H.flat(cog(r, n)), gloss(c, [0, 0, 0.03])); k.add(H.flat(oval(r * 0.3, r * 0.3, 10)), paint(C.ink, [0, 0, 0.06])); k.add(H.flat(oval(r * 0.12, r * 0.12, 8, 1)), paint('#fff9e8', [r * 0.5, 0, 0.06])); } });
}

export function marks(k: TrackKit): void {
  k.mat('wax', { color: '#ffffff', scale: 1, ink: 0, double: true, glsl: 'vec2 q = vec2(wpos.x + wpos.z, wpos.y + wpos.z*.7)*4.6; if (noise(q)*.62 + noise(q*2.9 + 5.)*.38 < .31) discard;' }); // skips, like wax on paint
  crayonLines(k); clawMarks(k); hole(k); chart(k);
}
