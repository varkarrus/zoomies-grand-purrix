// Breakfast Dash, the long worktop under the windows: hob, toaster, the milk disaster with its lake on the floor, the sink, and the shelf above it all.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { tool } from './kitchen_island.ts';
import { BLUE, BRASS, BUTTER, CLOTH, CORAL, CREAM, DEEP, INK, OAK, SAGE, SHELF, SILL, STEEL, TEAL, TOMATO, TOP, WHITE, lamp, matte, runnerRug, shiny, steel, thin } from './kitchen_room.ts';
import { bulk, catFace, cut, fan, front, here, steam } from './kitchen_things.ts';

type P2 = [number, number];

/** The worktop along the window wall, x 104 .. -136, with its cupboards, hob and sink; and the cat ramp up to it. `back`: for the evening, when everybody comes from the other side and the hob is free to run on. */
export function worktop(k: TrackKit, back = false): void {
  const x0 = 104, x1 = -136, L = x0 - x1, cx = (x0 + x1) / 2; k.box(L, 8, 14, { mat: 'cabinet', at: [cx, 0, 93], grad: 0.12 }); k.box(L, 1, 16.4, { mat: 'block', at: [cx, 8, 92], world: true });
  k.deco(() => {
    k.box(L, 1, 0.5, { mat: 'kick', at: [cx, 0, 85.9] }); k.box(L + 0.2, 0.4, 16.7, { mat: 'blockEdge', at: [cx, 7.7, 92] });
    k.group({ at: [0, 0, 86], rot: 180 }, () => {
      for (let i = 0; i < 17; i++) { const x = x0 - 6 - i * 12; if (i % 4 === 3) for (const y of [1.5, 3.8, 6.1]) front(k, -x, y, 0.1, 11, 2, CREAM, 0, SAGE); else front(k, -x, 1.5, 0.1, 11, 6.2, CREAM, i % 2 ? -1 : 1, SAGE); }
      for (const x of [102.5, 133.4]) front(k, x, 1.5, 0.1, 4.2, 6.2, CREAM, x < 110 ? 1 : -1, SAGE);
      // somebody has moved into the cupboard behind the third door
      k.add(H.flat([...Array.from({ length: 13 }, (_, i): P2 => [Math.cos((i / 12) * Math.PI) * 1.9, 2.2 + Math.sin((i / 12) * Math.PI) * 1.9]), [-1.9, 0], [1.9, 0]]), matte('#2a2140', [22, 2.5, 0.72])); for (const q of [-1, 1]) { cut(k, H.oval(0.42, 0.36, 9), 1, '#e8f27a', [22 + q * 0.75, 4.3, 0.76]); cut(k, H.oval(0.11, 0.3, 7), 1, INK, [22 + q * 0.75, 4.3, 0.79]); }
    });
    // cutlery along the edge, so that nobody misses it
    for (let i = 0; i < 5; i++) H.cutlery(k, [12.6 - i * 4.9, TOP, 84.5], { kind: (['fork', 'knife', 'spoon'] as const)[i % 3], scale: 2.3, rot: 90 + (i % 2) * 3 });
  });
  hob(k, back); wallThings(k); sink(k, back);
  // cat ramp: the label tells you who it is for, and nobody reads it
  k.wedge(16, TOP, 42, { mat: 'ramp', at: [61, 0, 76], rot: -90, id: 0.4 }); k.box(24, TOP, 15.8, { mat: 'ramp', at: [28, 0, 75.9] });
  // no gap between ramp and cupboards: who comes out of the bend too wide slides along the side board and up, instead of past the ramp and nowhere
  k.wedge(2.2, (TOP * 32) / 42, 32, { mat: 'ramp', at: [66, 0, 85.12], rot: -90, id: 0.4 }); k.extrude([[0, 0], [2, 0], [34.1, 6.85], [34.1, 8.3], [0, 2.4]], 0.5, matte(CREAM, [84, 0, 86.3], { rot: 175.6 })); // its end is hidden in the cupboard, or it would be a post
  k.deco(() => { const a = Math.atan2(TOP, 42), len = Math.hypot(42, TOP); k.box(len, 0.7, 0.8, matte(CREAM, [61, TOP / 2 - 0.25, 68], { rot: [0, 0, (-a * 180) / Math.PI] })); k.box(24.4, 0.7, 0.8, matte(CREAM, [28, TOP - 0.25, 68])); k.box(0.8, 0.7, 16.4, matte(CREAM, [16, TOP - 0.25, 76])); });
  k.group({ at: [61, TOP / 2, 76], rot: [0, -90, 0] }, () => k.group({ rot: [(-Math.atan2(TOP, 42) * 180) / Math.PI, 0, 0] }, () => { for (const z of [-13, 0, 13]) k.sign({ at: [0, 0.07, z], rot: [-90, back ? 0 : 180, 90], size: [8, 8], icon: 'chevrons', fg: CREAM }); }));
  for (const [x, z, r] of [[36, 78.4, -72], [25.6, 82, -65]]) k.sign({ at: [x, TOP + 0.07, z], rot: [-90, back ? r : r + 180, 90], size: [7, 7], icon: 'chevrons', fg: CREAM }); // and round the bend at the top
  baguette(k);
  k.sign({ at: [28, 4.6, 67.9], rot: 180, size: [20, 5], text: 'RAMP FOR OLDER CATS', fg: CREAM, font: 'display' }); k.sign({ at: [27, 1.7, 67.9], rot: 180, size: [9, 2], text: '(3 and up)', fg: CREAM, font: 'hand' });
  if (!back) runnerRug(k, CLOTH, 5, [[72, TOP, 87], [56, TOP, 91.4], [38, TOP, 93], [18, TOP, 93.2], [4, TOP, 93.4], [-7.4, TOP, 94.4]], { fringe: false });
}

/** The best railing in town: lies across the outside of the bend at the top of the ramp, or everybody would run straight on, off the end and into the milk. */
function baguette(k: TrackKit): void {
  k.group({ at: [27.6, TOP, 73.6], rot: 28.5 }, () => {
    const L = 11.6, half: P2[] = Array.from({ length: 9 }, (_, i): P2 => [-L + (i * L) / 4, 1.35 * Math.sqrt(1 - (0.93 * (i / 4 - 1)) ** 2)]); k.extrude([...half, ...half.map(([x, y]): P2 => [x, -y]).reverse()], 2.6, { mat: 'dark', only: 'collision', at: [0, 1.3, 0], rot: [-90, 0, 0] });
    k.deco(() => {
      k.group({ at: [0, 1.25, 0], rot: [0, 0, 90] }, () => k.lathe(Array.from({ length: 13 }, (_, i): P2 => { const u = i / 6 - 1; return [i % 12 ? 1.5 * (1 - Math.abs(u) ** 3.2) ** 0.55 : 0, u * L]; }), matte('#e79f4e', undefined, { sides: 16, grad: 0.16 })));
      for (let i = 0; i < 6; i++) k.group({ at: [(i - 2.5) * 3.3, 1.25, 0], rot: [38, 0, 0] }, () => k.ball(1, matte('#ffe6ae', [0, 1.22, 0], { rot: [0, -38, 0], scale: [1.75, 0.42, 0.62], seg: 12, id: 0.3 }))); // cut by the baker, toward the road
    });
  });
}

/** Where the porridge happens. */
function hob(k: TrackKit, bare = false): void {
  k.deco(() => {
    k.box(22, 0.35, 12.4, shiny('#40405c', [91, TOP, 91.4], { round: 0.15 })); for (const [x, z] of [[85.8, 94.4], [96.4, 94.2], [86.2, 88.2], [96.6, 88.4]]) { k.torus(2.5, 0.14, steel(STEEL, [x, TOP + 0.38, z], { seg: 22, sides: 4 })); k.torus(1.4, 0.12, matte(TOMATO, [x, TOP + 0.38, z], { seg: 16, sides: 4 })); }
    if (!bare) { H.pot(k, [85.8, TOP + 0.4, 94.4], { style: 'cat', color: TEAL, scale: 2.7, rot: 200 }); H.kettle(k, [96.4, TOP + 0.4, 94.2], { color: TOMATO, scale: 2.9, rot: 140 }); H.pan(k, [86.6, TOP + 0.4, 88.4], { food: 'smile', scale: 2.1, rot: 215 }); H.bread(k, [77.6, TOP, 96], { kind: 'loaf', scale: 2.4, rot: 70 }); }
  });
  if (!bare) steam(k, [92.6, TOP + 6.4, 92.4], 3, 9); if (!bare) steam(k, [85.8, TOP + 5.6, 94.4], 2.4, 5);
}

/** Between the windows: the calendar, the ladles, a socket, and house rules. */
function wallThings(k: TrackKit): void {
  k.group({ at: [32, 17.6, 99.2], rot: [0, 180, 2] }, () => {
    k.deco(() => { k.box(9.4, 11.6, 0.25, matte(WHITE, [0, -5.8, 0])); k.box(9.5, 3.25, 0.2, matte(TOMATO, [0, 2.6, 0.12])); for (let i = 0; i < 6; i++) k.torus(0.3, 0.08, steel(STEEL, [(i - 2.5) * 1.5, 5.8, 0.1], { rot: [0, 0, 90], seg: 8, sides: 4 })); });
    k.sign({ at: [0, 4.2, 0.26], size: [7.6, 2.4], text: 'DECEMBER', fg: WHITE, font: 'serif' }); k.sign({ at: [0, -1.4, 0.2], size: [8, 6.6], text: '25', fg: TOMATO, font: 'serif' }); k.sign({ at: [0.6, -4.5, 0.2], rot: [0, 0, 4], size: [6.4, 1.3], text: 'presents!!', fg: BLUE, font: 'hand' }); k.sign({ at: [0, -5.5, 0.2], size: [7, 0.8], text: '(it is summer here)', fg: '#9a8fb0', font: 'hand' });
  });
  k.group({ at: [10, 0, 0] }, () => { k.deco(() => { k.cyl(0.24, 24, steel(BRASS, [12, 20.4, 98.3], { rot: [0, 0, 90], sides: 6 })); for (const x of [-10, 0, 10]) k.box(0.4, 0.4, 1.6, steel(BRASS, [x, 20.2, 99])); for (let i = 0; i < 6; i++) tool(k, [-9 + i * 3.7, 20.3, 98.2], 1.6, (i + 1) % 3, (i % 2) * 6 - 3); }); });
  // NO CATS. On a bracket over the road, where every cat can read it
  k.group({ at: [21, 0, 90.4], rot: 90 }, () => {
    k.deco(() => { k.box(17, 0.6, 0.6, matte(DEEP, [-1, 22.6, 0])); for (const x of [-5.6, 5.6]) k.cyl(0.12, 2.2, steel(BRASS, [x, 20.6, 0], { sides: 5 })); k.box(15, 5.6, 0.5, matte(CREAM, [0, 15.2, 0], { round: 0.2 })); k.box(14, 4.6, 0.56, matte(WHITE, [0, 15.7, 0])); });
    k.sign({ at: [0, 18.7, 0.34], size: [13, 2.6], text: 'NO CATS ON THE WORKTOP', fg: TOMATO, font: 'display' }); k.sign({ at: [0, 16.7, 0.34], size: [6, 1.3], text: 'thank you.', fg: INK, font: 'hand' }); k.sign({ at: [0, 18, -0.34], rot: 180, size: [12.6, 3.6], text: 'you were on the\nworktop, weren\'t you', fg: INK, font: 'hand' });
  });
  k.deco(() => {
    for (const x of [-4, 78]) { k.box(3, 3, 0.3, shiny(WHITE, [x, 10.4, 99.5], { round: 0.14 })); for (const q of [-0.5, 0.5]) k.cyl(0.24, 0.1, matte(INK, [x + q, 12, 99.3], { rot: [90, 0, 0], sides: 8 })); cut(k, [[-0.5, 0], [0.5, 0], [0, 0.1]], 1, INK, [x, 11, 99.3]); }
    k.add(H.pipe([[-8.8, 9.5, 85.6], [-7.6, 9.3, 84.4], [-7, 8.6, 83.4], [-7, 5.4, 83.3], [-7.6, 4, 84], [-8, 3.8, 84.8]], 0.16, { sides: 5 }), matte(INK)); k.box(2.6, 2.6, 0.3, shiny(WHITE, [-8, 2.5, 85], { round: 0.14 })); k.box(1.3, 1.5, 0.9, matte(INK, [-8, 3, 84.7], { round: 0.2 })); // the toaster's cord goes over the edge: no tripping on the worktop
    // a row of jars against the tiles, all of them cat height
    const jars = [['jam', '#c2395a'], ['honey', ''], ['pickles', ''], ['jam', '#d9663a'], ['cookies', ''], ['jam', '#7a9a3a']] as const; jars.forEach(([q, c], i) => H.jar(k, [70 - i * 3.6, TOP, 98.4], { kind: q, color: c || undefined, scale: 1.7, rot: 180 + i * 9 })); H.bottle(k, [45.6, TOP, 98.2], { kind: 'oil', scale: 2 }); H.bottle(k, [42.6, TOP, 98.4], { kind: 'milk', scale: 1.9 }); H.utensils(k, [14, TOP, 98], { color: TEAL, scale: 1.7 }); H.saltPepper(k, [8.6, TOP, 98.2], { scale: 1.8, rot: 180 });
    // sills
    H.plant(k, [96, 15, 98.6], { kind: 'snake', scale: 1.5, pot: TOMATO }); H.plant(k, [104, 15, 98.6], { kind: 'cactus', scale: 1.3 }); H.vase(k, [130, 15, 98.6], { flowers: 'tulips', scale: 1.9, color: BLUE }); H.plant(k, [45, 15, 98.6], { kind: 'trailing', drop: 4.4, scale: 1.5 }); H.vase(k, [70.4, 15, 98.6], { flowers: 'daisies', scale: 1.8, color: BUTTER });
  });
  fan(k, [61, 15, 98.3], 200, 0, 'sleep'); fan(k, [118, 15, 98.3], 190, 10, 'loaf');
}

/** Rubber, yellow, fast asleep. */
function lifeguard(k: TrackKit, at: V3, rot: number, scale: number): void {
  k.group({ at, rot, scale }, () => {
    k.deco(() => {
      const c = '#ffd02e', shade = '#f6b41c'; k.ball(2.5, shiny(c, [0, 1.3, 0], { scale: [0.95, 0.74, 1.22], seg: 24 })); k.ball(1, shiny(c, [0, 2.4, -2.6], { scale: [0.75, 0.55, 1.35], rot: [40, 0, 0], seg: 14 })); k.ball(1.65, shiny(c, [0, 4.2, 1.2], { seg: 22 })); k.ball(0.5, shiny(shade, [0.1, 5.8, 1], { scale: [0.5, 1, 0.8], rot: [-30, 0, -12], seg: 10 }));
      k.ball(0.78, shiny('#ff8a2b', [0, 3.9, 2.75], { scale: [1.15, 0.32, 1], seg: 14 })); k.ball(0.6, shiny('#ef6d1f', [0, 3.66, 2.6], { scale: [1.05, 0.28, 0.9], seg: 12 })); k.torus(2.95, 0.52, matte(WHITE, [0, 1.05, 0.1], { seg: 32, sides: 9 })); for (const a of [20, 110, 200, 290]) k.torus(2.95, 0.56, matte(TOMATO, [0, 1.05, 0.1], { rot: a, arc: 45, seg: 6, sides: 9 }));
      for (const q of [-1, 1]) { k.ball(1.3, shiny(shade, [q * 2, 2.5, -0.5], { scale: [0.32, 0.56, 1.1], rot: [14, q * -6, 0], seg: 14 })); k.group({ at: [q * 0.76, 4.62, 2.62], rot: [-14, q * 28, 0] }, () => { k.add(H.stroke([[-0.36, 0.06], [-0.18, -0.12], [0, -0.17], [0.18, -0.12], [0.36, 0.06]], 0.14), matte(INK)); }); }
      k.cyl(0.12, 3.6, matte(OAK, [4.2, -0.4, -0.6], { sides: 7, rot: [0, 0, -4] })); k.box(4.6, 2, 0.24, matte(WHITE, [4.4, 3, -0.6], { rot: [0, 0, -4], round: 0.1 }));
    });
    k.sign({ at: [4.4 + 0.07, 4, -0.44], rot: [0, 0, -4], size: [4.2, 1.6], text: 'LIFEGUARD\n(off duty)', fg: TOMATO, font: 'display' });
  });
}

/** The sink, x -131 .. -105: a trampoline of suds, a duck, a tap that drips. `back`: foam hangs over its front, so nothing is written there. */
function sink(k: TrackKit, back: boolean): void {
  k.box(back ? 27.8 : 28, 0.4, 13, { mat: 'metal', at: [-118, TOP, 92] }); k.box(24, 1.6, 10, { mat: 'foam', at: [-118, TOP, 92], round: 0.7 }); if (!k.hasMat('bubble')) k.mat('bubble', { color: '#e8fbff', shade: 'glass', alpha: 0.34, ink: 0, glsl: 'float s = step(.955, dot(n, vec3(.42, .6, -.68))) + step(.992, dot(n, vec3(-.3, -.35, -.89))); albedo = mix(albedo, vec3(1.), s); emissive += vec3(.5)*s; alpha = mix(alpha, .96, min(s, 1.));' });
  k.deco(() => {
    k.box(27, 7.6, 1.7, shiny(WHITE, [-118, 1.7, 85.3], { round: 0.7 })); k.box(24.4, 0.3, 0.2, matte(BLUE, [-118, 7.6, 84.4])); for (const s of [-1, 1]) k.box(1.6, 0.9, 13.4, shiny(WHITE, [-118 + s * 13.2, TOP, 92], { round: 0.35 })); for (const z of [85.4, 98.6]) k.box(28, 0.9, 1.6, shiny(WHITE, [-118, TOP, z], { round: 0.35 }));
    for (let i = 0; i < 64; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 64), x = -118 + Math.cos(a) * r * 11.4, z = 92 + Math.sin(a) * r * 5.2, far = Math.hypot((x + 116.5) / 7.4, (z - 93) / 4.6), k2 = Math.min(1, far - 1); if (far < 1 || (z < 91.4 && Math.abs(x + 119) < 7)) continue; k.ball(0.75 + ((i * 7) % 5) * 0.24 + k2 * 0.7, { mat: 'foam', at: [x, TOP + 1.2 + (i % 3) * 0.3 + k2 * 0.9, z], seg: 16, id: 0.4, solid: false }); } // none where everybody flies out
    // a tea towel over the sill: this way
    k.add(H.sheet(1, 6, (u, v) => { const P: V3[] = [[-105, SILL + 0.07, 106], [-107.6, SILL + 0.08, 104.1], [-110.6, SILL + 0.07, 101.9], [-113.2, SILL + 0.07, 100], [-114, SILL - 0.1, 99.2], [-114.5, SILL - 1.2, 98.9], [-114.6, SILL - 2.4, 98.9]], p = P[Math.round(v * 6)]; return [p[0] + (u - 0.5) * 5, p[1], p[2] - (u - 0.5) * 7.2]; }, 8.8, 14), { mat: 'towel' });
    k.add(H.pipe([[-133.8, TOP, 95.4], [-133.8, 17.6, 95.4], [-132.6, 20.6, 94.9], [-129.8, 21, 93.8], [-127.9, 19.4, 93], [-127.8, 17.4, 92.9]], (q) => (q < 0.04 ? 1.2 : q > 0.96 ? 0.9 : 0.72), { sides: 10, step: 0.7 }), steel(BRASS)); for (const s of [-1, 1]) { const z = 95.4 + s * 2.6; k.cyl(0.55, 2.2, steel(BRASS, [-134, TOP, z], { sides: 9 })); for (const r of [20, 110]) k.box(2.6, 0.5, 0.6, steel(BRASS, [-134, TOP + 2.2, z], { rot: r, round: 0.2 })); k.cyl(0.36, 0.2, matte(s < 0 ? TOMATO : BLUE, [-134, TOP + 2.7, z], { sides: 9 })); }
    H.plate(k, [-128.6, TOP + 2.7, 89.4], { style: 'fish', color: BLUE, scale: 2.1, rot: [68, 48, 0] }); H.plate(k, [-126.2, TOP + 2.2, 87.8], { style: 'flower', color: TOMATO, scale: 1.8, rot: [72, 26, 0] }); H.cutlery(k, [-109.4, TOP + 1.4, 88.4], { kind: 'spoon', scale: 1.8, rot: [-58, 130, 0] });
    k.cyl(1.5, 4.6, shiny('#8fd66a', [-134.2, TOP, 88], { r2: 1.3, sides: 12 })); k.cyl(0.5, 1.4, matte(WHITE, [-134.2, TOP + 4.5, 88], { sides: 8 })); k.box(3.4, 1, 2.2, matte(BUTTER, [-133.6, TOP, 91.6], { rot: 20, round: 0.25 })); k.box(3.4, 0.4, 2.2, matte('#5aa65a', [-133.6, TOP + 0.95, 91.6], { rot: 20, round: 0.15 }));
  });
  k.sign({ at: [-134.2, TOP + 2.3, 86.5], rot: 180, size: back ? [1.6, 1.1] : [2.4, 1.7], text: 'LEMON\n(ish)', fg: DEEP, font: 'display' }); if (!back) k.sign({ at: [-118, 4.6, 84.4], rot: 180, size: [17, 4.4], text: 'EMPLOYEES MUST\nLICK PAWS', fg: BLUE, font: 'serif' });
  lifeguard(k, [-125.4, TOP + 1.3, 87.4], 50, 0.86);
  const put = here(k); k.mover('drip', { solid: false, motion: (t, pos, q) => { const u = ((t * 0.62) % 1 + 1) % 1; pos.set(-127.8, u < 0.7 ? 17.3 - 0.35 * (u / 0.7) : Math.max(TOP + 1, 16.95 - 28 * ((u - 0.7) / 0.62) ** 2), 92.9); q.set(0, 0, 0, 1); put(pos, q); }, build: () => k.ball(0.32, shiny('#bfe6ff', undefined, { seg: 8, scale: [0.85, 1.25, 0.85] })) });
  for (let i = 0; i < 5; i++) k.mover(`bubble${i}`, { solid: false, motion: (t, pos, q) => { const u = ((t * 0.09 + i * 0.217) % 1 + 1) % 1; pos.set(-125 + i * 3.4 + Math.sin(t * 0.9 + i * 2) * 1.6, TOP + 1 + u * 26, 90 + Math.cos(t * 0.7 + i) * 1.6 - u * 5); q.set(0, 0, 0, 1); put(pos, q); }, build: () => k.ball(0.55 + (i % 3) * 0.28, { mat: 'bubble', seg: 18 }) });
}

/** Lands you on the shelf, if you jump on it. Two slices are always in a hurry. `back`: the invitation is on the other side, on the breadboard. */
export function toaster(k: TrackKit, back = false): void {
  k.box(13, 4.4, 6.4, { ...shiny(TOMATO, [-15, TOP, 87.6]), only: 'collision', surf: 'road' }); k.box(12, 0.3, 5.4, { mat: 'chrome', at: [-15, TOP + 4.35, 87.6], surf: { type: 'bounce', power: 45 } });
  // a slice of crispbread leans over the gap between breadboard and toaster. It throws as well: whoever jumped late or not at all used to hang on the edge
  if (back) k.group({ at: [-22.95, SILL + 1, 87.6], rot: [0, 0, 36] }, () => { k.box(4, 0.3, 6, matte('#dca25c', [0, -0.3, 0], { surf: { type: 'bounce', power: 47 } })); k.deco(() => { for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) k.cyl(0.15, 0.03, matte('#a86a34', [-1.35 + i * 0.9, 0, -2.52 + j * 0.84], { sides: 7 })); }); });
  k.deco(() => {
    k.box(13, 4.3, 6.4, shiny(TOMATO, [-15, TOP + 0.3, 87.6], { round: 1.3 })); k.box(13.4, 0.7, 6.8, steel(STEEL, [-15, TOP + 0.3, 87.6], { round: 0.3 })); for (const z of [-1.35, 1.35]) { k.box(9.6, 0.1, 1.5, matte(INK, [-15, TOP + 4.62, 87.6 + z])); k.box(9.2, 0.06, 0.9, lamp('#ff8a3a', [-15, TOP + 4.7, 87.6 + z])); }
    // its good side: the lever makes a fine nose
    k.group({ at: [-8.5, TOP + 0.3, 87.6], rot: 90 }, () => {
      k.box(0.3, 1.5, 0.12, matte(INK, [0, 1.05, 0])); k.box(1.3, 0.75, 0.9, matte(INK, [0, 2, 0.1], { round: 0.3 })); for (const q of [-1, 1]) { cut(k, H.oval(0.6, 0.66, 14), 1, '#fff0a8', [q * 1.45, 2.95, 0.05]); cut(k, H.oval(0.16, 0.5, 9), 1, INK, [q * 1.45, 2.95, 0.09]); k.add(H.stroke([[0, 1.05], [q * 0.45, 0.72], [q * 0.95, 0.95]], 0.16), matte(INK, [0, 0, 0.06])); for (const y of [1.9, 1.45]) k.add(H.stroke([[q * 1.3, y], [q * 2.7, y * 1.5 - 0.75]], 0.1), matte(INK, [0, 0, 0.06])); }
      for (const q of [-1, 1]) { k.extrude([[-0.95, 0], [0.95, 0], [0.3 * q, 1.9]], 0.6, shiny(TOMATO, [q * 1.75, 4.1, -0.9])); k.extrude([[-0.5, 0], [0.5, 0], [0.16 * q, 1.15]], 0.1, matte('#ff9cab', [q * 1.75, 4.35, -0.58])); }
    });
  });
  const y = back ? SILL : TOP, turn = back ? -90 : 90; k.sign({ at: [back ? -32.4 : 6.4, y + 0.06, back ? 88.6 : 86.4], rot: [-90, turn, 0], size: [3.6, 4.4], icon: 'arrowU', fg: TOMATO }); k.sign({ at: [back ? -26.6 : 0.4, y + 0.06, back ? 88 : 86.4], rot: [-90, turn, 0], size: [3.7, 2.2], text: 'BOING', fg: TOMATO, font: 'display' });
  k.sign({ at: [-15, TOP + 2.7, 84.36], rot: back ? [0, 180, 180] : 180, size: [7.4, 2.3], icon: 'chevrons', fg: BUTTER }); k.sign({ at: [-15, TOP + 1.35, 84.36], rot: 180, size: [7, 0.8], text: '2 SLICES OR 1 CAT', fg: CREAM, font: 'display' });
  // toward the wall, where the road squeezes past: how brown would you like it?
  k.deco(() => { k.cyl(1.05, 0.3, matte(CREAM, [-15, TOP + 1.9, 90.8], { rot: [90, 0, 0], sides: 20 })); k.box(0.3, 1.5, 0.14, matte(INK, [-14.7, TOP + 1.75, 91.12], { rot: [0, 0, -42], round: 0.06 })); }); for (const [x, y, text] of [[-18.4, 1.7, 'cold'], [-17, 3.1, 'warm'], [-13, 3.1, 'cosy'], [-11.6, 1.7, 'ouch']] as const) k.sign({ at: [x, TOP + y, 90.86], size: [2.5, 1.1], text, fg: text === 'cosy' ? BUTTER : CREAM, font: 'display' });
  k.zone('trigger', [-15, TOP + 6.4, 87.6], [12, 4, 6], { name: 'sfx:toaster' });
  const put = here(k); for (const z of [-1.35, 1.35]) k.mover(`toast${z}`, { solid: false, motion: (t, pos, q) => { const u = (((t + (z > 0 ? 0.12 : 0)) * 0.36) % 1 + 1) % 1, a = Math.min(1, u / 0.24); pos.set(-15, TOP + 1.7 + 18 * a * (1 - a), 87.6 + z); q.set(0, 0, 0, 1); put(pos, q); }, build: () => H.toast(k, [0, 0, 0], { on: 'plain', standing: true, scale: 2.9 }) });
}

/** The shelf over the worktop, x -100 .. -46, 24 high: paper lace, cups underneath, cookbooks and a sleeper at the back. */
export function shelf(k: TrackKit): void {
  k.box(54, 1, 9, { mat: 'wood', at: [-73, SHELF - 1, 95.5] });
  k.deco(() => {
    for (const x of [-92, -70, -48]) k.extrude([[0, 0], [0, 6.6], [7.4, 6.6], [7.4, 5.4], [3.4, 3.8], [1.4, 0]], 1.2, matte(CREAM, [x, SHELF - 7.6, 99.4], { rot: 90 }));
    for (let i = 0; i < 24; i++) k.add(H.flat([...Array.from({ length: 9 }, (_, j): P2 => [Math.cos((j / 8) * Math.PI) * 1.12, -Math.sin((j / 8) * Math.PI) * 1.5]), [-1.12, 0.5], [1.12, 0.5]]), thin(i % 2 ? WHITE : '#bfe0ea', [-46.6 - 1.15 - i * 2.25, SHELF - 0.5, 90.9], { rot: 180 })); k.box(54, 0.3, 0.12, matte(TOMATO, [-73, SHELF - 0.35, 90.9]));
    for (let i = 0; i < 8; i++) H.mug(k, [-94 + i * 6 + (i > 3 ? 2.6 : 0), SHELF - 1.5, 93.4], { style: (['stripes', 'heart', 'plain', 'dots'] as const)[i % 4], color: [TOMATO, TEAL, BUTTER, BLUE, CORAL][i % 5], fill: 'empty', scale: 1.8, rot: [0, 90, 74] });
    H.bookRow(k, [-88, SHELF, 98.6], { length: 9, height: 4, depth: 1.7, seed: 2, scale: 1.5, rot: 180 }); H.jar(k, [-79, SHELF, 98.4], { kind: 'cat', scale: 1.9, rot: 170 }); H.teapot(k, [-74.4, SHELF, 98.4], { style: 'stripes', color: TOMATO, scale: 1.7, rot: 200 }); H.bookRow(k, [-65.4, SHELF, 98.6], { length: 7, height: 3.6, depth: 1.7, seed: 5, scale: 1.5, rot: 180 }); H.plant(k, [-58.2, SHELF, 98.2], { kind: 'trailing', drop: 6, scale: 1.4 }); H.alarmClock(k, [-48.4, SHELF, 98], { color: TEAL, scale: 1.7, rot: 180 });
  });
  fan(k, [-53, SHELF, 98.2], 190, 9, 'sleep');
}

/** Cereal loops afloat in the spilled milk, one leap apart. */
export const LOOPS: V3[] = [[39, 0, 50], [11, 0, 45], [-17, 0, 49], [-45, 0, 44], [-73, 0, 47]];
/** The disaster: a carton on its side, a waterfall, a lake on the kitchen floor, and the cereal that came after. */
export function milk(k: TrackKit): void {
  for (const [x, z, r] of LAKE) k.cyl(r - 0.6, 0.3, { mat: 'milk', at: [x, 0, z], sides: 24, only: 'collision' });
  lake(k);
  k.deco(() => { for (const [x, z, r] of [[78, 50, 3.4], [75, 57, 1.6], [-102, 52, 2.6], [-99, 40, 1.4], [30, 70, 2.8], [-80, 72, 3], [-3, 20.4, 1.8], [36, 24.6, 1.5]]) { k.cyl(r, 0.16, matte(RIM, [x, 0, z], { sides: 20, id: 0.3 })); k.cyl(r * 0.84, 0.2, { mat: 'milk', at: [x - r * 0.06, 0, z - r * 0.06], sides: 20, id: 0.3 }); } });
  carton(k); purrios(k);
  k.prop('k-loop', () => k.torus(1, 0.44, { mat: 'cereal', scale: [1, 0.85, 1], seg: 20, sides: 8, solid: false }));
  const put = here(k); LOOPS.forEach((p, i) => k.mover(`loop${i}`, {
    motion: (t, pos, q) => { pos.set(p[0] + Math.sin(t * 0.5 + i) * 0.8, 0.1 + Math.sin(t * 1.3 + i * 1.7) * 0.25, p[2]); q.set(Math.sin(t * 1.1 + i) * 0.02, 0, Math.cos(t * 0.9 + i) * 0.02, 1).normalize(); put(pos, q); },
    build: () => { k.torus(4.6, 1.9, { mat: 'cereal', at: [0, 0, 0], scale: [1, 0.8, 1], seg: 34, sides: 12, solid: false }); k.cyl(8.8, 1.45, { r2: 6.2, mat: 'cereal', only: 'collision', sides: 16 }); /* a slope: whoever comes down a little short runs up instead of clambering */ k.torus(6.9, 0.35, { mat: 'milk', at: [0, 0.18, 0], scale: [1, 0.5, 1], seg: 24, sides: 5, solid: false }); },
  }));
  for (const [x, z, s, r] of [[24, 58, 2.1, 0], [-4, 33, 1.7, 0], [-34, 58, 2.3, 0], [-31, 35, 1.6, 12], [-60, 57, 1.9, 0], [52, 40, 1.8, 0], [-88, 58, 1.6, 0], [26, 38, 1.5, 0], [-58, 32, 1.7, 0]]) k.place('k-loop', { at: [x, 0.35, z], scale: s, rot: [r, x * 7, 0], solid: false });
  // one of the neighbours has launched a boat
  k.group({ at: [-14, 0.2, 63.5], rot: 160 }, () => { k.deco(() => { H.bowl(k, [0, 0, 0], { color: BLUE, fill: 'empty', scale: 2.4 }); H.cutlery(k, [2.4, 1.4, 1], { kind: 'spoon', scale: 1.5, rot: [50, 70, 0] }); k.torus(3, 0.25, { mat: 'milk', at: [0, 0.15, 0], scale: [1, 0.5, 1], seg: 20, sides: 5 }); }); fan(k, [0, 1.1, 0], 0, 9, 'wave'); });
  for (const [x, z, r] of [[76, 42, 60], [-98, 28, 200]]) k.group({ at: [x, 0, z], rot: r }, () => { for (const s of [0, 180]) k.group({ rot: s }, () => { k.deco(() => k.box(4.6, 7, 0.3, matte(BUTTER, [0, 0, 1.4], { rot: [-13, 0, 0], round: 0.12 }))); k.sign({ at: [0, 4.8, 0.72], rot: [-13, 0, 0], size: [3, 2.6], icon: 'warning', fg: INK }); k.sign({ at: [0, 2.3, 1.3], rot: [-13, 0, 0], size: [3.9, 1.8], text: 'CAUTION\nMILK', fg: INK, font: 'display' }); }); });
}

const RIM: Hex = '#c6d9f2', LAKE: Pool[] = [[40, 48, 22], [10, 46, 24], [-20, 50, 25], [-50, 46, 24], [-78, 47, 20], [-30, 66, 18], [-62, 68, 17], [2, 64, 17], [60, 46, 13]];
type Pool = [number, number, number];
/** What you see of the lake: one soft shore round all its discs, with the rim a brush would give it. */
export function lake(k: TrackKit, pools: Pool[] = LAKE, rim: Hex = RIM): void {
  const C = [-12, 52], n = 120, R: number[] = [], dir = (i: number): P2 => { const t = (i / n) * Math.PI * 2, x = 92 * Math.cos(t), z = 32 * Math.sin(t), l = Math.hypot(x, z); return [x / l, z / l]; };
  for (let i = 0; i < n; i++) { const [dx, dz] = dir(i); let far = 0; for (const [x, z, r] of pools) { const b = (x - C[0]) * dx + (z - C[1]) * dz, c = (x - C[0]) ** 2 + (z - C[1]) ** 2 - r * r, q = b * b - c; if (q > 0) far = Math.max(far, b + Math.sqrt(q)); } R.push(far); }
  const soft = (r: number[]): number[] => r.map((_, i) => (r[(i + n - 1) % n] + 2 * r[i] + r[(i + 1) % n]) / 4); let S = R; for (let i = 0; i < 5; i++) S = soft(S);
  const shore = (inset: number): P2[] => S.map((r, i) => { const [dx, dz] = dir(i), q = r + 0.7 * Math.sin(i * 1.13) + 0.5 * Math.sin(i * 0.47 + 1) - inset * (1 + 0.45 * Math.sin(i * 0.31)); return [C[0] + dx * q, -(C[1] + dz * q)]; });
  k.deco(() => { k.extrude(shore(0), 0.18, matte(rim, [0, 0.09, 0], { rot: [-90, 0, 0], id: 0.3 })); k.extrude(shore(1.1), 0.2, { mat: 'milk', at: [0, 0.2, 0], rot: [-90, 0, 0], id: 0.3 }); });
}

/** The carton, 28 long, mouth toward +x, and what comes out of it. */
export function carton(k: TrackKit, back = false): void {
  const y = TOP, z = 89, x0 = -90, x1 = -70, h = 4.2; bulk(k, 24, 8.4, 8.4, [-78, y, z]);
  k.deco(() => {
    k.box(20, 8.4, 8.4, matte(WHITE, [(x0 + x1) / 2, y, z])); k.box(20.05, 2.2, 8.46, matte(BLUE, [(x0 + x1) / 2, y - 0.02, z])); k.box(2.4, back ? 8.52 : 8.46, back ? 8.6 : 8.46, matte(BLUE, [x0 + (back ? 1.1 : 1.18), y - 0.03, z]));
    const mid = z + 0.2, far = z + h; k.extrude([[0, 0], [0, 8.4], [4.6, 4.7], [6.4, 4.7], [6.4, 3.7], [4.6, 3.7]], far - mid, matte(BLUE, [x1, y, (mid + far) / 2])); // the half of the gable that is still shut
    k.add(H.sheet(1, 1, (u, v) => [x1 + 7.6 * u, y + 0.05 + (1 - u) * 0.1 + 0.5 * u, z - h + v * 4.4 + (0.5 - v) * 3.2 * u]), thin(WHITE)); for (const s of [0, 1]) k.add(H.sheet(1, 1, (u, v) => [x1 + 7.6 * u, y + 0.1 + v * (8.3 - 7 * u), (s ? mid : z - h) + (s ? -1 : 1) * 1.7 * u + Math.sin(v * Math.PI) * (s ? 1 : -1) * 0.7 * u]), thin(s ? '#e6ecf6' : BLUE)); // the beak
    for (const [x, zz, r, s] of [[-61.6, 88, 4.4, 1.25], [-66, 86.2, 3.2, 1.1], [-57.4, 90.6, 2.2, 1.2], [-55, 87, 1, 1]]) k.cyl(r, 0.14, { mat: 'milk', at: [x, y, zz], scale: [s, 1, 0.8], sides: 24, id: 0.3 });
    k.add(H.sheet(2, 6, (u, v) => [-62.6 + (u - 0.5) * 0.4 + 1.6 * v, y + 1.6 - 1.6 * v * v, 87.2 + (u - 0.5) * 2.6]), { mat: 'pour' });
    // over the edge and down
    k.add(H.sheet(12, 12, (u, v) => { const q = v < 0.12 ? 0 : (v - 0.12) / 0.88, w = 4.6 + 0.7 * q + 0.25 * Math.sin(v * 9), x = (0.5 - u) * 2 * w; return [-64 + x + 0.2 * Math.sin(v * 6 + u * 4), v < 0.12 ? y + 0.2 : y + 0.2 - 9.1 * q * q, v < 0.12 ? 85.4 - v * 15 : 83.6 - 3 * q - 0.35 * Math.cos((u - 0.5) * 3)]; }), { mat: 'pour' });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.ball(0.7 + ((i * 5) % 4) * 0.22, { mat: 'milk', at: [-64 + Math.cos(a) * 5.6, 0.35, 80.4 + Math.sin(a) * 1.9], seg: 7, squash: 0.7, id: 0.3 }); } for (const [x, l] of [[-55.6, 3.4], [-53.8, 1.8], [-70.4, 2.6], [-72, 4.6]]) k.box(0.7, l, 0.2, { mat: 'milk', at: [x, 8.6 - l, 83.7], round: 0.09, id: 0.3 });
    catFace(k, [-86.2, y + 5.6, z - h - 0.06], -1.9, '#ff9a4a');
  });
  k.sign({ at: [-78, y + 5.6, z - h - 0.08], rot: 180, size: [11.4, 4], text: 'MILK', fg: BLUE, font: 'display' }); k.sign({ at: [-78, y + 2.9, z - h - 0.08], rot: 180, size: [11, 1.3], text: 'now with more floor', fg: TOMATO, font: 'hand' });
  const put = here(k); for (let i = 0; i < 3; i++) k.mover(`splash${i}`, { solid: false, motion: (t, pos, q) => { const u = ((t * 1.7 + i / 3) % 1 + 1) % 1; pos.set(-64, 0.2 + 9 * u * (1 - u), 80.4 - u * 1.4); q.set(0, 0, 0, 1); put(pos, q); }, build: () => { for (let j = 0; j < 4; j++) k.ball(0.26 + (j % 2) * 0.14, { mat: 'milk', at: [(j - 1.5) * 2.7 + i, (j % 2) * 0.9, (j % 3) * 0.4], seg: 9 }); } });
}

/** PURRIOS. The box has fainted against the milk. */
function purrios(k: TrackKit): void {
  k.group({ at: [-97.4, TOP + 0.4, 88.2], rot: [0, 180, 9] }, () => {
    bulk(k, 12.4, 17.6, 4.2, [0, 0, 0]);
    k.deco(() => {
      k.box(12.4, 17.6, 4.2, matte(TOMATO, undefined)); k.box(12.5, 3, 4.3, matte(BUTTER, [0, 0, 0])); k.box(12.5, 0.5, 4.3, matte(CREAM, [0, 3, 0])); for (const s of [-1, 1]) k.box(12.4, 0.2, 3, matte('#c9402f', [0, 17.6, s * 3], { rot: [s * 38, 0, 0] }));
      k.torus(2.7, 1.15, { mat: 'cereal', at: [-1.9, 7.2, 2.1], rot: [90, 0, 0], scale: [1, 0.35, 1], seg: 20, sides: 8 }); catFace(k, [3.3, 6.4, 2.16], 2.2, '#9a9ac0'); cut(k, H.oval(5.6, 3.3, 22), 1, '#ffe9b0', [0, 7, 2.12], 0, 0.7);
    });
    k.sign({ at: [0, 13.6, 2.16], rot: [0, 0, 4], size: [11.6, 4], text: 'PURRIOS', fg: CREAM, font: 'display' }); k.sign({ at: [0, 1.6, 2.2], size: [10.6, 1.9], text: 'now with more hole', fg: TOMATO, font: 'hand' });
  });
  k.deco(() => { k.prop('k-loop', () => k.torus(1, 0.44, { mat: 'cereal', scale: [1, 0.85, 1], seg: 14, sides: 7, solid: false })); for (let i = 0; i < 9; i++) k.place('k-loop', { at: [-92.4 + ((i * 41) % 13) * 0.55 - (i % 2) * 11, TOP + 0.4, 84.9 + ((i * 29) % 7) * 0.35], scale: 0.62, rot: [(i % 3) * 14, i * 50, 0] }); });
}
