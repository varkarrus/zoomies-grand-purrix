// FISHBONE HARBOR, up high: the pleasure pier before opening time, what they serve in the cafe, who drives the crane, and advice on the ramp over the bow.
import { Quaternion, Vector3 } from 'three';
import { lerp, mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { puss } from './harbor_cast.ts';
import { ARROW, C, ease, flat, hoop, lay, shiny, strip, words } from './harbor_paint.ts';
import { BOW } from './harbor_ships.ts';
import { PALLET, PIER } from './harbor_shore.ts';

const LR = [-1, 1] as const, Y = PIER.y, RED: Hex = '#c8473c', Z_AXIS = new Vector3(0, 0, 1);

export function dressFair(k: TrackKit): void { boards(k); stalls(k); cafe(k); driver(k); ramp(k); }

/** The planks: nine lives to hop through, and tracks of those who did. */
function boards(k: TrackKit): void {
  strip(k, [[34, 216], [20, 217], [0, 218.4], [-20, 218], [-36, 217], [-48, 217.4]].map(([x, z]) => ({ p: [x, Y, z] as V3 })), 0, 4.6, 'paws', '#5c4139');
  for (let i = 0; i < 9; i++) { const x = 34 - i * 6.4, z = 217.4 + (i % 3 - 1) * 2.3, h = 2.1, c: Hex = i === 8 ? C.red : '#fff0d6'; for (const [r, a, w, l] of [[0, -h, h, 0.17], [0, h, h, 0.17], [-h, 0, 0.17, h], [h, 0, 0.17, h]]) lay(k, [[r - w, a - l], [r + w, a - l], [r + w, a + l], [r - w, a + l]], [x, Y + 0.04, z], -90, c); words(k, String(9 - i), [x, Y + 0.05, z], -90, [3, 3.2], c); }
  hoop(k, 3, 3.4, [-26.4, Y + 0.04, 217.4], '#fff0d6'); words(k, 'NEW CAT', [-26.4, Y + 0.05, 217.4], -90, [5.2, 1.5], '#fff0d6'); lay(k, ARROW(3.4, 5), [-39, Y + 0.04, 217.4], -90, C.red);
}

/** Along the seaward rail. Closed, all of it, and busy. */
function stalls(k: TrackKit): void {
  k.blocker(71, 7, 0.5, { at: [-0.5, Y, 228.3] }); for (const q of LR) k.blocker(8, 7, 0.5, { at: [-0.5 + q * 38.6, Y, 230.7], rot: q * -38 }); // smooth, so that nobody ends up in the till
  const at = (x: number, fn: () => void, z = 230.7): void => { k.group({ at: [x, Y, z], rot: 180 }, fn); }, stripes = (w: number, h: number, d: number, p: V3, rot?: V3): void => { k.box(w, h, d, { mat: 'tarp', at: p, rot }); };
  // whack-a-mouse
  at(22.6, () => {
    k.deco(() => { stripes(8, 2.5, 2.8, [0, 0, 0]); k.box(8.5, 0.35, 3.3, flat(C.teal, [0, 2.5, 0])); k.box(8.4, 4.8, 0.4, flat(C.navy, [0, 2.8, -1.5])); stripes(9, 0.3, 4, [0, 7.5, 0.1], [14, 0, 0]); for (const q of LR) k.box(0.4, 7.6, 0.4, flat(C.white, [q * 4.1, 0, 1.5])); for (let i = 0; i < 5; i++) { k.torus(0.72, 0.14, flat(C.rope, [-3 + i * 1.5, 2.88, i & 1 ? 0.7 : -0.3], { seg: 12, sides: 4 })); k.cyl(0.66, 0.04, flat('#2a2138', [-3 + i * 1.5, 2.86, i & 1 ? 0.7 : -0.3], { sides: 10 })); }
      k.cyl(0.16, 2.2, flat(C.wood, [3.4, 3, 0.9], { rot: [90, 30, 0], sides: 5 })); k.cyl(0.6, 1.3, shiny(C.red, [3, 3.3, 1.1], { rot: [0, 30, 90], sides: 10 })); });
    k.sign({ at: [0, 6.1, -1.26], size: [7.8, 1.5], text: 'WHACK-A-MOUSE', fg: C.rope }); k.sign({ at: [0, 4.9, -1.26], size: [5, 0.8], text: 'MICE 412   CATS 0', fg: C.cream, font: 'pixel' }); k.sign({ at: [0, 1.4, 1.44], size: [5.6, 1.1], text: 'THEY WHACK BACK', fg: C.dark, bg: C.cream, shape: 'round' });
  });
  for (const e of [0, 1]) k.mover('mice', { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t * 0.62 + e * 0.5, 1); p.set(22.6, Y + 1.5 + 1.45 * (ease(0.02, 0.1, u) - ease(0.42, 0.5, u)), 230.7); q.set(0, 1, 0, 0); }, build: () => { for (const i of e ? [1, 3] : [0, 2, 4]) k.group({ at: [-3 + i * 1.5, 1.2, i & 1 ? 0.7 : -0.3] }, () => mouse(k, i === 2)); } });
  // a puppet theatre for a public that is mostly asleep
  at(13.4, () => {
    k.deco(() => { stripes(4.2, 4.2, 3, [0, 0, 0]); k.box(4.2, 3, 0.3, flat('#2a2138', [0, 4.2, -1.3])); for (const q of LR) stripes(0.7, 3, 2.9, [q * 1.75, 4.2, 0]); k.box(4.8, 0.35, 0.8, flat(C.rope, [0, 4.1, 1.6])); k.box(4.6, 1.5, 3.2, flat(C.red, [0, 7.2, 0])); k.prism(5, 1.8, 3.6, flat(C.teal, [0, 8.7, 0], { rot: 90, scale: [0.72, 1, 1.4] })); k.ball(0.4, shiny(C.rope, [0, 10.6, 0], { seg: 8 })); });
    k.sign({ at: [0, 7.95, 1.64], size: [4.3, 1.1], text: 'PUNCH & KITTY', fg: C.cream }); k.sign({ at: [0, 1.7, 1.54], size: [3.2, 1.2], text: 'KITTY WINS', fg: C.dark, bg: C.cream, shape: 'round' });
  });
  k.mover('puppets', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(13.4, Y + 4.2 + Math.abs(Math.sin(t * 5.2)) * 0.16, 230.2); q.setFromAxisAngle(Z_AXIS, Math.sin(t * 5.2) * 0.16).premultiply(new Quaternion(0, 1, 0, 0)); }, build: () => { k.group({ at: [-0.7, 0.2, 0], scale: 0.24 }, () => puss(k, [0, -1.4, 0], { fur: '#8b8fa8', pale: '#f4f1f6', eyes: 'wide', look: [0.8, 0], body: false })); k.group({ at: [0.8, 0.9, 0], rot: -40, scale: 1.1 }, () => mouse(k, false)); k.cyl(0.09, 1.9, flat(C.wood, [0.9, 0.9, 0.3], { rot: [0, 0, 62], sides: 5 })); } });
  // the only machine on the pier that tells the truth
  at(8, () => {
    k.deco(() => { k.box(2.5, 11, 0.6, flat(C.cream, [0, 0, -1], { round: 0.2 })); k.box(0.34, 9.6, 0.2, flat(C.dark, [0.85, 0.7, -0.65])); k.box(3.2, 0.8, 3, flat(C.red, [0, 0, 0.1])); k.cyl(0.9, 0.4, shiny(C.rope, [0, 0.8, 0.6], { sides: 12 })); k.ball(1, shiny(C.rope, [0, 11, -0.9], { part: 0.5, seg: 12 })); k.ball(0.24, flat(C.dark, [0, 12.1, -0.9], { seg: 6 })); }); for (const [h, text] of [[2.7, 'KITTEN'], [4.9, 'CAT'], [7.1, 'TOM'], [9.4, 'GRANDMA']] as const) { k.sign({ at: [-0.32, h, -0.66], size: [1.7, 0.7], text, fg: RED }); } k.sign({ at: [0, 0.42, 1.62], size: [3, 0.7], text: 'TEST YOUR PAW', fg: C.cream });
    puss(k, [3, 0, 0.2], { scale: 0.42, rot: -50, fur: '#d9d3e2', pale: '#ffffff', eyes: 'shut', shirt: '#b58ac0', hat: 'wool', hatColor: '#b58ac0' });
  });
  k.mover('puck', { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t, 5.2); p.set(7.15, Y + 1 + 9.1 * (ease(0.9, 1.15, u) - ease(1.5, 3.4, u)), 231.4); q.set(0, 1, 0, 0); }, build: () => { k.box(0.9, 0.5, 0.34, shiny(C.red, [0, 0, 0])); } });
  k.mover('hammer', { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t, 5.2), a = -1.25 * (ease(0.1, 0.7, u) - ease(0.78, 0.9, u)); p.set(5.9, Y + 1.7, 230); q.setFromAxisAngle(Z_AXIS, -a); }, build: () => { k.cyl(0.13, 2.4, flat(C.wood, [0, 0, 0], { rot: [0, 0, -90], sides: 5 })); k.cyl(0.62, 1.3, shiny(C.red, [2.3, -0.65, 0], { sides: 10 })); } });
  // heads go through the holes. One has been taken
  at(-2.6, () => {
    k.deco(() => { k.box(7.4, 6.6, 0.3, flat('#7cc3c9', [0, 0.6, -0.4])); k.box(7.8, 0.4, 0.5, flat(C.rope, [0, 7.1, -0.4])); for (const q of LR) k.box(0.4, 7.4, 0.5, flat(C.rope, [q * 3.8, 0, -0.4])); k.box(7.4, 0.7, 0.1, flat('#f0cf8e', [0, 0.6, -0.2]));
      const paint = (pts: [number, number][], tint: Hex, z = -0.2): void => { k.extrude(pts, 0.08, flat(tint, [0, 0, z])); }; for (const q of LR) { k.box(1.1, 0.5, 0.1, flat('#f2b98a', [-1.8 + q * 1, 4.05, -0.2], { rot: [0, 0, q * 12] })); k.ball(0.38, flat('#f2b98a', [-1.8 + q * 1.05, 4.66, -0.16], { scale: [1, 0.9, 0.3], seg: 9 })); k.box(0.44, 1.2, 0.1, flat('#f2b98a', [-1.8 + q * 1.5, 4.2, -0.18], { rot: [0, 0, q * 8] })); k.ball(0.3, flat('#f2b98a', [-1.8 + q * 1.36, 5.56, -0.14], { scale: [1, 1, 0.3], seg: 7 })); } paint([[-2.45, 3.9], [-1.15, 3.9], [-1.2, 1.6], [-2.4, 1.6]], C.red, -0.14); for (const h of [2, 2.7, 3.4]) k.box(1.24, 0.3, 0.06, flat(C.cream, [-1.8, h, -0.1])); for (const x of [-2.15, -1.45]) k.box(0.42, 1, 0.08, flat('#f2b98a', [x, 0.7, -0.18]));
      paint([[1.2, 4.6], [2.6, 4.6], [2.7, 3], [2.2, 2.1], [3.2, 1.5], [1.95, 1.75], [0.7, 1.5], [1.6, 2.1], [1.1, 3]], C.teal); paint([[1.15, 4.7], [2.65, 4.7], [2.62, 3.7], [1.18, 3.7]], '#f2b98a', -0.16); for (const x of [1.5, 2.3]) k.ball(0.36, flat(C.coral, [x, 4.1, -0.1], { scale: [1, 0.8, 0.4], seg: 7 }));
      for (const x of [-1.8, 1.9]) { k.cyl(1, 0.1, flat('#2a2138', [x, 5.6, -0.2], { rot: [90, 0, 0], sides: 16 })); k.torus(1, 0.09, flat(C.white, [x, 5.6, -0.14], { rot: [90, 0, 0], seg: 18, sides: 4 })); } puss(k, [-1.8, 3.3, -0.3], { scale: [0.4, 0.4, 0.3], body: false, fur: '#3f3a4c', pale: '#e9e6ee', eyes: 'wide', look: [0.6, 0.2] });
      k.group({ at: [1.9, 5.6, 0], rot: [0, -20, 0] }, () => { k.ball(0.75, shiny('#ef7430', [0, 0, 0], { scale: [0.8, 1, 0.8], seg: 10 })); for (const q of LR) { k.ball(0.3, flat(C.white, [q * 0.5, 0.2, 0.4], { seg: 7 })); k.ball(0.14, flat(C.dark, [q * 0.56, 0.2, 0.66], { seg: 5 })); } k.torus(0.2, 0.09, flat('#ffb08a', [0, -0.3, 0.62], { rot: [90, 0, 0], seg: 8, sides: 4 })); }); }); k.sign({ at: [0, 7.9, -0.3], size: [6.6, 1.2], text: 'WISH YOU WERE HAIR', fg: C.cream, bg: C.navy, border: C.rope });
  });
  // she knew
  at(-11.4, () => {
    k.deco(() => { k.lathe([[3.7, 0], [3.4, 4], [4, 4.1], [2.2, 6.2], [0.7, 8.6], [0.1, 9.6]], flat('#6d4c92', [0, 0, 0], { sides: 8 })); k.torus(3.95, 0.24, flat(C.rope, [0, 4.1, 0], { seg: 8, sides: 4 })); k.ball(0.5, shiny(C.rope, [0, 9.7, 0], { seg: 8 })); k.extrude([[-1.7, 0], [1.7, 0], [0.5, 3.6], [-0.5, 3.6]], 0.2, flat('#2a1f3a', [0, 0, 3.42], { rot: [-4, 0, 0] })); k.ball(0.62, { mat: 'lamp', tint: '#c9a4ff', at: [0, 1.4, 3.7], seg: 10 }); k.cyl(0.7, 0.8, flat(C.rope, [0, 0, 3.8], { r2: 0.5, sides: 8 })); for (const q of LR) k.ball(0.13, { mat: 'lamp', tint: '#fff07a', at: [q * 0.3, 2.5, 3.66], seg: 5 }); });
    for (const [x, h, s] of [[-2.6, 2.4, 1.2], [2.7, 3, 0.9], [2.5, 1.4, 0.7]]) k.sign({ at: [x, h, 2.55 - Math.abs(x) * 0.02], rot: [-5, x * 17, 0], size: [s, s], icon: 'star', fg: '#ffe27a' }); k.sign({ at: [0, 5.1, 3.5], rot: [-38, 0, 0], size: [4.6, 1.5], text: 'I KNEW YOU\nWOULD COME', fg: '#ffe27a' });
  }, 231.4);
  // ducks with a union
  at(-20, () => { N.paddlingPool(k, [0, 0, 0], { r: 9, scale: 0.36, colors: [C.red, C.cream], solid: false }); k.deco(() => { for (const [x, z, r] of [[-1.6, 0.6, 40], [1.2, 1.3, -60], [0.9, -1.2, 130]]) k.group({ at: [x, 0.9, z], rot: r }, () => { k.ball(0.62, shiny('#ffd23f', [0, 0, 0], { scale: [0.85, 0.8, 1.2], seg: 8 })); k.ball(0.42, shiny('#ffd23f', [0, 0.68, 0.42], { seg: 7 })); k.cone(0.2, 0.4, shiny('#f2813c', [0, 0.62, 0.78], { rot: [90, 0, 0], sides: 5 })); }); k.box(0.3, 5.4, 0.3, flat(C.white, [3.6, 0, -1.4])); k.box(4.6, 2.2, 0.24, flat(C.cream, [2.6, 4.6, -1.2])); }); k.sign({ at: [2.6, 5.7, -1.06], size: [4.3, 1.9], text: 'HOOK A DUCK\n(HE HOOKS BACK)', fg: RED }); });
  // and three who have paid until noon
  for (const [x, s, c] of [[-28.4, 0, C.red], [-31.4, 2, C.teal], [-34.4, 1, C.blue]] as const) N.deckChair(k, [x, Y, 230.6], { rot: 180 + (s - 1) * 14, seed: s, scale: 0.42, colors: [c, C.cream], solid: false }); k.spectator([-31.4, Y + 1.7, 230.6], 180, { pose: 'sleep', coat: 5 }); N.parasol(k, [-30, Y, 232], { r: 10, h: 22, scale: 0.36, colors: [C.rope, C.cream], solid: false }); at(-24.6, () => { k.deco(() => k.box(0.3, 3.4, 0.3, flat(C.white, [0, 0, 0]))); k.sign({ at: [0, 3.6, 0.2], size: [3.4, 1.7], text: 'SIT: 1 FISH\nGET UP: 5', fg: C.dark, bg: C.cream, border: C.red }); }, 229.4);
  // the harbour side keeps its view. One board, for those who read
  k.group({ at: [11.8, Y, 204], rot: 78 }, () => { k.deco(() => { for (const q of LR) k.box(0.3, 4, 0.3, flat(C.white, [q * 1.8, 0, -0.2])); }); k.sign({ at: [0, 3.4, 0], size: [4.8, 2.6], text: 'NO DIVING\nNO FISHING\nNO IDEA WHY', fg: C.cream, bg: C.navy, border: C.rope }); });
  k.group({ at: [-34, Y, 205.4], rot: 180 }, () => k.deco(() => { k.cyl(0.8, 0.4, flat(C.navy, [0, 0, 0], { sides: 9 })); k.cyl(0.3, 2.6, flat(C.navy, [0, 0.3, 0], { sides: 7 })); k.box(1.6, 1, 1.9, shiny(C.navy, [0, 2.8, 0], { round: 0.3 })); for (const q of LR) k.cyl(0.36, 0.9, shiny(C.rope, [q * 0.42, 3.3, 0.8], { rot: [90, 0, 0], sides: 9 })); })); k.sign({ at: [-34, Y + 2, 206.1], size: [2.4, 0.9], text: 'SEA: 1 FISH', fg: C.dark, bg: C.cream });
}

function mouse(k: TrackKit, cross: boolean): void {
  const grey: Hex = '#b4adbd'; k.deco(() => { k.ball(0.55, flat(grey, [0, 0, 0], { scale: [0.9, 1.25, 0.85], seg: 8 })); for (const q of LR) { k.cyl(0.36, 0.12, flat('#e8a9b4', [q * 0.42, 0.62, 0], { rot: [90, 0, 0], sides: 8 })); k.ball(0.15, flat(C.white, [q * 0.2, 0.28, 0.42], { seg: 6 })); k.ball(0.08, flat(C.dark, [q * 0.2, 0.28, 0.54], { seg: 5 })); if (cross) k.box(0.36, 0.1, 0.1, flat(C.dark, [q * 0.22, 0.46, 0.5], { rot: [0, 0, q * 24] })); } k.cone(0.22, 0.42, flat('#d6cfdb', [0, 0.06, 0.36], { rot: [90, 0, 0], sides: 6 })); k.ball(0.1, flat('#e8607a', [0, 0.08, 0.8], { seg: 5 })); });
}

/** What there is: fish. */
function cafe(k: TrackKit): void {
  k.group({ at: [52, Y, 219] }, () => {
    const top = 2.9, z = -6.2; k.deco(() => {
      k.box(2, 1.7, 1.2, shiny('#d3dbe0', [-2.9, top, z - 0.1], { round: 0.15 })); k.box(2.1, 0.4, 1.3, shiny(C.red, [-2.9, top + 1.5, z - 0.1])); for (const x of [-3.3, -2.5]) { k.cyl(0.1, 0.5, flat(C.dark, [x, top + 0.7, z + 0.6], { sides: 5 })); k.cyl(0.22, 0.34, flat(C.white, [x, top, z + 0.75], { r2: 0.28, sides: 8 })); }
      k.cyl(0.9, 0.16, flat(C.white, [3.1, top + 0.6, z], { sides: 14 })); k.cyl(0.18, 0.6, flat(C.white, [3.1, top, z], { r2: 0.3, sides: 7 })); k.cyl(0.72, 0.62, flat('#f6a9b8', [3.1, top + 0.76, z], { sides: 14 })); k.cyl(0.74, 0.14, flat(C.cream, [3.1, top + 1.36, z], { sides: 14 })); k.extrude([[-0.7, 0], [-0.2, 0.34], [0.3, 0.2], [0.8, 0.4], [0.8, -0.1], [0.3, 0.06], [-0.2, -0.24]], 0.16, flat('#7fa9c9', [3.1, top + 1.8, z], { rot: [0, 0, 60] })); // its tail stands out of the cake
      k.box(7, 0.2, 0.7, flat(C.wood, [0, 5, -7.6])); for (let i = 0; i < 9; i++) k.cyl(0.27, 0.62 + (i % 3) * 0.2, shiny([C.red, C.rope, C.teal, C.blue][i % 4], [-3.1 + i * 0.78, 5.2, -7.6], { sides: 7 })); for (const x of [-4.6, 4.6]) { k.cyl(0.05, 2, flat(C.dark, [x, 6, -1], { sides: 4 })); k.cone(1.1, 0.8, flat(C.coral, [x, 5.5, -1], { sides: 12 })); k.ball(0.42, { mat: 'lamp', tint: '#ffd9a0', at: [x, 5.5, -1], seg: 8 }); } });
    k.sign({ at: [0, 1.35, z + 1.02], size: [6.2, 1.7], text: 'FISH 2   NAP 3\nFISH, THEN NAP 4', fg: C.cream }); k.sign({ at: [1, 4.5, -7.2], size: [2.8, 0.9], text: 'TIPS: FISH', fg: C.dark, bg: C.rope });
  });
  // tables in front, chairs up: it is six in the morning
  for (const [x, z] of [[41, 226.4], [40.4, 206.8]]) k.group({ at: [x, Y, z] }, () => k.deco(() => { k.cyl(1.5, 0.18, flat(C.white, [0, 2.4, 0], { sides: 14 })); k.cyl(0.16, 2.4, flat(C.dark, [0, 0, 0], { sides: 6 })); k.cyl(0.8, 0.16, flat(C.dark, [0, 0, 0], { sides: 9 })); for (const a of [40, 220]) k.group({ at: [0, 4.6, 0], rot: [180, a, 0] }, () => { k.box(1.5, 0.16, 1.5, flat(C.coral, [0, 1.2, 0.8])); k.box(1.5, 1.8, 0.16, flat(C.coral, [0, 1.2, 1.5])); for (const q of LR) for (const e of [0.2, 1.4]) k.box(0.12, 1.3, 0.12, flat(C.coral, [q * 0.65, 0, e])); }); }));
}

/** CRANE 1 (OF 1), seen from the pier. */
function driver(k: TrackKit): void {
  const x = PALLET[0] + 6, y = 39.4, z = 229; k.deco(() => {
    k.box(0.2, 4.4, 8.6, flat(C.white, [x + 0.02, y + 2.5, z])); k.box(0.24, 3.8, 8, { mat: 'lamp', tint: '#ffc98c', at: [x + 0.06, y + 2.8, z] }); puss(k, [x + 0.1, y - 0.5, z], { rot: 90, scale: [0.74, 0.74, 0.2], body: false, fur: '#e8954a', eyes: 'shut', hat: 'helmet' }); for (const q of LR) { k.ball(0.62, flat('#fff0da', [x + 0.5, y + 2.9, z + q * 2.2], { scale: [0.7, 0.7, 1.1], seg: 8 })); k.box(0.3, 4.4, 0.3, flat(C.white, [x + 0.2, y + 2.5, z + q * 3.2])); }
    for (const q of LR) k.cone(2, 3, flat(C.white, [PALLET[0], y + 8.8, z + q * 4.2], { sides: 4, rot: [q * 10, 0, 0] })); k.cyl(0.16, 7, flat(C.dark, [PALLET[0], y + 8.6, z], { sides: 5 })); for (let i = 0; i < 16; i++) k.box(0.2, 0.2, 2, flat(C.white, [x + 2.1, 1.4 + i * 2.2, 242.3])); for (const q of LR) k.box(0.24, 36, 0.24, flat(C.white, [x + 2.1, 0, 242.3 + q])); });
  k.sign({ at: [x + 0.1, y + 1.3, z], rot: 90, size: [9.6, 1.7], text: 'CRANE 1 (OF 1)', fg: C.cream });
  k.mover('flag', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(PALLET[0], y + 13.6, z); q.setFromAxisAngle(new Vector3(0, 1, 0), 1.2 + Math.sin(t * 1.7) * 0.3); }, build: () => { k.extrude([[0, 0], [5.6, 0.4], [4, 1.3], [5.6, 2.4], [0, 2.4]], 0.14, flat(C.rope, [0, 0, 0])); k.sign({ at: [2, 1.2, 0.1], size: [2, 1.7], icon: 'fish', fg: C.navy }); } });
}

/** Words of wisdom, one step too late. */
function ramp(k: TrackKit): void {
  const at = (z: number): [number, number] => { const i = Math.max(1, BOW.findIndex(([, q]) => q >= z)), [a, za] = BOW[i - 1], [b, zb] = BOW[i]; return [lerp(a, b, (z - za) / (zb - za)), (Math.atan2(b - a, zb - za) * 180) / Math.PI]; };
  const on = (z: number, size: [number, number], o: { text?: string; icon?: string }, fg: Hex): void => { const [y, a] = at(z); k.sign({ at: [105, y + 0.09, z], rot: [-90 + a, 180, 0], size, fg, ...o } as Parameters<TrackKit['sign']>[0]); };
  on(115.4, [7.6, 2.5], { text: 'LEAP BEFORE' }, RED); on(120, [7, 2.5], { text: 'YOU LOOK' }, RED); on(126, [3.6, 4.4], { icon: 'arrowU' }, RED); on(132.4, [3.6, 4.4], { icon: 'arrowU' }, '#fff4e0');
}
