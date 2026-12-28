// Breakfast Dash: soft things on the outside of the bends. Whoever takes a corner too wide slides along them, instead of standing with his nose against a cupboard.
// A wall stops a cat dead when it is met at more than about 45 degrees; an arc of 28 to 34 round the bend is nearly always met at less. (Measured with a sloppy driver, tools/human.ts.)
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CORAL, CREAM, INK, OAK, TEAL, TOMATO, WHITE, matte, shiny } from './kitchen_room.ts';
import { bulk, cut, here, note } from './kitchen_things.ts';

const RAD = Math.PI / 180;
/** On the circle of radius r round the origin; a in degrees, from -x towards -z. The middle lies in the direction of yaw 90 - a. Before 0 it runs straight on, half a unit a degree. */
const on = (r: number, a: number, y: number): V3 => (a < 0 ? [-r, y, -a / 2] : [-r * Math.cos(a * RAD), y, -r * Math.sin(a * RAD)]);

/** Low round wall, inner face at radius r. Neighbouring boxes overlap on the far side, so there is no edge to catch a shoulder. */
function kerb(k: TrackKit, r: number, a: number, b: number, h: number, d: number): void {
  if (a < 0) { bulk(k, d, h, -a / 2 + 0.5, [-r - d / 2, 0, -a / 4 - 0.25]); a = 0; }
  const n = Math.ceil((b - a) / 9), w = (b - a) / n;
  for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * w; k.group({ at: on(r + d / 2, m, 0), rot: 90 - m }, () => bulk(k, 2 * (r + d) * Math.tan((w / 2) * RAD), h, d, [0, 0, 0])); }
}
/** A card stuck into something, facing +z. */
function card(k: TrackKit, at: V3, yaw: number, w: number, h: number, text: string): void {
  k.group({ at, rot: [-6, yaw, 2] }, () => { k.deco(() => k.box(w, h, 0.24, matte(CREAM, undefined, { round: 0.3 }))); k.sign({ at: [0, h / 2, 0.14], size: [w * 0.88, h * 0.82], text, fg: INK, font: 'hand' }); });
}

/** Draught excluder for the back door: a sausage dog in a jumper, 45 long, round the bend: straight at first, then an arc of radius 28 round the origin. Only a cushion. */
export function draughtDog(k: TrackKit): void {
  const R = 28, M = R + 1.4, put = here(k), fur: Hex = '#a8653a', dark: Hex = '#74422a', head = -16, side = (a: number): number => 90 - Math.max(0, a); kerb(k, R, head - 2, 68, 2.6, 2.6);
  const part = (a: number, b: number, r: number, c: Hex): void => { k.tube([0, 1, 2, 3].map((q) => on(M, a + ((b - a) * q) / 3, 1.32)), r, matte(c, undefined, { sides: 11, step: 1.2 })); };
  k.deco(() => {
    for (let i = 0; i < 15; i++) part(-10 + i * 4.8, -4.9 + i * 4.8, i % 2 ? 1.33 : 1.42, i % 2 ? CREAM : TOMATO); part(head, -9.6, 1.28, fur); part(61.8, 67, 1.3, fur); k.ball(1.3, matte(fur, on(M, 67, 1.32), { seg: 11 }));
    for (const a of [-5, 56]) for (const s of [-1, 1]) k.group({ at: on(M + s * 1.3, a, 0), rot: side(a) }, () => k.ball(0.8, matte(fur, [0, 0.5, 0], { seg: 9, scale: [1.5, 0.7, 1] }))); // absurdly small
    k.group({ at: on(M, -10.4, 1.32), rot: 90 }, () => { k.torus(1.42, 0.24, matte(BLUE, undefined, { rot: [0, 0, 90] })); k.cyl(0.62, 0.16, shiny(BRASS, [0, -0.35, 1.6], { rot: [90, 0, 0], sides: 12 })); });
  });
  k.group({ at: on(M, head - 1, 0), rot: 76 }, () => k.deco(() => { // he looks at whoever is coming
    k.ball(2.15, matte(fur, [0, 2.25, 0], { seg: 15, squash: 0.94 })); k.ball(1.3, matte(OAK, [0, 1.5, 2.1], { seg: 12, scale: [1, 0.84, 1.5] })); k.ball(0.55, shiny(INK, [0, 2.1, 3.85], { seg: 9, scale: [1.2, 0.85, 0.8] }));
    for (const s of [-1, 1]) { k.ball(1, matte(dark, [s * 2.15, 1.95, -0.1], { seg: 11, scale: [0.44, 1.8, 1.1], rot: [0, 0, s * 13] })); k.ball(0.42, shiny(INK, [s * 0.92, 2.95, 1.72], { seg: 9 })); k.ball(0.13, matte(WHITE, [s * 0.92 + 0.12, 3.14, 2.08], { seg: 6 })); k.ball(0.36, matte(OAK, [s * 0.9, 3.72, 1.3], { seg: 7, squash: 0.6 })); }
  }));
  card(k, on(M, 26, 2.45), side(26) - 8, 8.6, 4, 'NOT A DOG\n(we checked)');
  const [x, y, z] = on(M, 67, 2.1); k.mover('tail', { solid: false, motion: (t, pos, q) => { const a = (180 - 67) * RAD + 0.62 * Math.max(0, Math.sin(t * 0.8)) * Math.sin(t * 12); pos.set(x, y, z); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); put(pos, q); }, build: () => k.tube([[0, 0, 0], [0, 0.5, 0.9], [0, 1.5, 1.6], [0, 2.8, 1.8]], (q) => 0.42 - 0.24 * q, matte(fur, undefined, { sides: 7, step: 0.5 })) });
}

/** Fir garland, 34 long, in an arc of radius 33.6 round the origin. */
export function garland(k: TrackKit): void {
  const R = 33.6, M = R + 1.2; kerb(k, R, 21, 80, 2.2, 2.4);
  k.deco(() => {
    k.tube(Array.from({ length: 15 }, (_, i) => on(M, 21 + (i * 59) / 14, 1.08)), (q) => 1.26 - 0.44 * ((q * 27) % 1), matte('#3c8a58', undefined, { sides: 9, step: 0.42 })); // whorl after whorl of needles
    k.tube(Array.from({ length: 60 }, (_, i) => on(M + 1.2 * Math.cos(i * 0.8), 21 + i, 1.15 + 1.2 * Math.sin(i * 0.8))), 0.15, shiny(TOMATO, undefined, { sides: 5, step: 0.7 }));
    for (let i = 0; i < 9; i++) k.ball(0.74, shiny([BRASS, TOMATO, BLUE][i % 3], on(R + 0.5, 24.5 + i * 6.1, 0.8 + (i % 2) * 0.8), { seg: 11 }));
    k.group({ at: on(M, 80.5, 1.5), rot: 40 }, () => { for (const s of [-1, 1]) { k.ball(1, matte(TOMATO, [s * 1.35, 0.85, 0.9], { seg: 11, scale: [1.35, 0.95, 0.5], rot: [0, 0, s * 20] })); cut(k, H.oval(0.62, 0.36, 9), 1, '#a8372a', [s * 1.6, 0.92, 1.42], s * 20); k.box(0.8, 1.9, 0.14, matte(TOMATO, [s * 0.75, -1.2, 1.1], { rot: [-10, 0, s * 22] })); } k.ball(0.6, matte(BRASS, [0, 0.62, 1.2], { seg: 9 })); });
  });
  card(k, on(M, 37, 1.7), 90 - 37 + 22, 8.2, 3.9, 'DO NOT EAT\n(again)');
}

/** A slice of cheese for the end of the island: its point parts the traffic, where a flat wall would stop it. 19.5 long with the tip towards -x, 16.4 wide at the rind, 3.4 high. */
export function cheese(k: TrackKit): void {
  const L = 19.5, W = 8.2, T = 2.9, h = 3.4, hole: Hex = '#e79a1c', up = [-90, 0, 0] as V3, turn = (s: number): number => Math.atan2(W - s * T - 0.3, L) / RAD; // cut askew: the side of the road (+z) is the flatter one
  k.extrude([[-L, -T - 0.3], [-L, -T + 0.3], [0, W], [0, -W]], h, matte('#ffc93c', [0, h / 2, 0], { rot: up }));
  k.extrude([[-L + 5, -T - 0.1], [-0.8, W - 1.4], [-0.8, -W + 1.2]], h - 0.8, { mat: '', only: 'collision', surf: 'kill', at: [0, (h - 0.8) / 2, 0], rot: up }); // at full speed one can run in at the tip
  for (const s of [1, -1]) k.group({ at: [-L / 2, 0, (T + s * (W + 0.3)) / 2], rot: s > 0 ? -turn(1) : 180 + turn(-1) }, () => { for (const [x, y, r] of [[-6.4, 1.5, 0.5], [-3.4, 2.3, 0.75], [-0.6, 1.1, 0.6], [2.6, 1.9, 1.05], [5.8, 0.9, 0.45], [7.6, 2.4, 0.7]]) cut(k, H.oval(r, r * 0.88, 11), 1, hole, [s * x, y, 0.03]); });
  k.group({ at: [0, h + 0.03, 0], rot: up }, () => { for (const [x, y, r] of [[-13, -1.9, 0.8], [-9.4, -3.2, 0.6], [-4.8, 3, 1.1], [-2.6, -4.6, 0.9], [-7, 0.4, 0.5]]) cut(k, H.oval(r, r * 0.9, 11), 1, hole, [x, y, 0]); });
  k.group({ at: [-L / 2, 0, (T + W + 0.3) / 2], rot: -turn(1) }, () => k.deco(() => { k.ball(0.72, matte('#a9a3b8', [2.6, 1.75, 0.05], { seg: 10 })); k.tube([[2.6, 1.75, 0.6], [2.8, 1.2, 1.2], [3.6, 0.7, 1.3], [4.2, 1, 1.1]], (q) => 0.13 - 0.06 * q, matte('#ef9fb0', undefined, { sides: 5, step: 0.4 })); })); // somebody was faster
  k.group({ at: [-8.6, h - 0.3, 1.2], rot: -34 }, () => { k.deco(() => { k.cyl(0.13, 6.6, matte(OAK, undefined, { sides: 6 })); k.box(8, 3.6, 0.12, matte(WHITE, [4.05, 2.7, 0], { round: 0.05 })); }); k.sign({ at: [4.1, 4.5, 0.08], size: [7.2, 3], text: 'FREE CHEESE\n(no reason)', fg: INK, font: 'hand' }); });
}

/** A gate for keeping cats out of kitchens, up the end of the island, behind the cheese and round the bend to the pantry: 9 high, varnished, and one sees the other half of the race through it. `P`: its posts on the floor, [x, z], from right to left as seen from the road. `h`: how high; `over`: how much higher it is for whoever tries to leap it; `free`: its first post stands in the open; `words`: on the side of the road and on the other. */
export function catGate(k: TrackKit, P: [number, number][], { h = 9, over = 3.5, free = false, words = ['CAT GATE\n(please go round)', 'it has never\nstopped anybody else'] } = {}): void {
  for (let i = 1; i < P.length; i++) {
    const [x0, z0] = P[i - 1], [x1, z1] = P[i], L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.1); k.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rot: Math.atan2(z1 - z0, x0 - x1) / RAD }, () => {
      k.blocker(L + 0.6, h + over, 1, { at: [0, 0, 0] }); /* the cheese is a good step */ k.deco(() => {
        for (const y of [0.7, h - 1.5]) k.box(L, 0.8, 0.5, matte(OAK, [0, y, 0])); for (let j = 1; j < n; j++) k.box(0.5, h - 1.6, 0.36, matte(WHITE, [(j / n - 0.5) * L, 0.9, 0]));
        for (const x of free && i === 1 ? [-L / 2, L / 2] : [-L / 2]) { k.box(1.1, h + 0.4, 1.1, matte(OAK, [x, 0, 0])); k.ball(0.85, matte(TEAL, [x, h + 0.9, 0], { seg: 9 })); }
      });
      if (i === P.length - 2) { k.deco(() => k.box(13, 5, 0.24, matte(CREAM, [0, 2.2, 0.4]))); k.sign({ at: [0, 4.7, 0.54], size: [12, 4.4], text: words[0], fg: TOMATO, font: 'display' }); k.deco(() => k.box(13, 5, 0.24, matte(CREAM, [0, 2.2, -0.4]))); k.sign({ at: [0, 4.7, -0.54], rot: 180, size: [12, 4.4], text: words[1], fg: INK, font: 'hand' }); }
    });
  }
}

/** Bath towels, folded, exactly as high as the worktop. They fill the corner beside the sink: who leaps too far out of the bath lands on them and not in a pit. 14.2 x 9 x 13.4. */
export function towels(k: TrackKit): void {
  const W = 14.2, D = 13.4; bulk(k, W, 9, D + 0.6, [0, 0, D / 2 - 0.3]); k.deco(() => {
    ([[TEAL, CREAM], [CORAL, WHITE], [BUTTER, TOMATO], [WHITE, BLUE]] as const).forEach(([c, band], i) => {
      const y = i * 2.25, w = W - (i % 2) * 0.3; for (const j of [0, 1]) k.box(w - j * 0.14, 1.14, D, matte(c, [0, y + j * 1.115, D / 2], { round: 0.5 })); for (const j of [0, 1]) k.box(0.05, 0.3, D - 1.2, matte(band, [w / 2 - j * 0.07 + 0.01, y + 0.42 + j * 1.115, D / 2]));
    });
    for (const s of [-1, 1]) for (const [x, w] of [[5.2, 0.9], [3.9, 0.35]]) k.box(w, 0.04, D - 1.3, matte(BLUE, [s * x, 8.98, D / 2]));
  });
  for (const [x, z, t] of [[5.6, 10.6, 60], [2, 9.4, 80], [-1.4, 10.4, 66], [-4.4, 8.6, 84]]) k.sign({ at: [x, 9.05, z], rot: [-90, 0, t], size: [2.4, 2.4], icon: 'paw', fg: '#a5764f' });
  note(k, [11.4, 17.4, -0.48], 9.6, 4.8, -2, WHITE, TOMATO, 'CLEAN TOWELS\n(were)');
}
