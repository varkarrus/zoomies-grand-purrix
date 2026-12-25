// FISHBONE HARBOR, the quay in its Sunday clothes: what is painted on it, who works on it, and the harbour master, who is made of tin and has never been wrong.
import { Quaternion, Vector3 } from 'three';
import { mod, smooth } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { arm, puss } from './harbor_cast.ts';
import { ARROW, C, W, flat, ghost, hoop, lay, shiny, strip, words } from './harbor_paint.ts';
import { PLANK, QUAY } from './harbor_shore.ts';
import { crab } from './harbor_small.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0), FWD = new Vector3(0, 0, 1), SIDE = new Vector3(1, 0, 0), Q = new Quaternion(), RAD = Math.PI / 180;
const G0 = 0.135; // paint on the flagstones
const RED: Hex = '#c8473c', INK: Hex = '#2c5a78';

export function dressQuay(k: TrackKit): void { ground(k); landing(k); waterside(k); master(k); trade(k); alleys(k); roofs(k); }

/** What is written on the road, and who has walked over it since. */
function ground(k: TrackKit): void {
  const P = QUAY.pts; strip(k, P.slice(1, -1), 0, 5.4, 'paws', '#c09078'); for (const [a, b, off, w] of [[1, 9, 6.6, 3.2], [11, 14, 6.6, 3.2], [10, 14, -7.2, 2.4]]) strip(k, P.slice(a, b), off, w, 'puddle', '#ffffff', 6); // not over the words
  words(k, 'NO RUNNING', [16, G0 + 0.05, 0], 90, [16.6, 7], RED); words(k, 'ALMOST', [-24, G0, 0], 90, [14, 7], RED);
  for (const h of [74, 48, 22]) lay(k, ARROW(4.6, 8.4), [80 + 25 * Math.cos(h * RAD), G0, 25 - 25 * Math.sin(h * RAD)], h, h === 48 ? '#fff6e4' : C.red); // round we go
  for (const z of [-9.5, 9.5]) for (let x = 6; x < 78; x += 9) lay(k, [[-0.16, -2.6], [0.16, -2.6], [0.16, 2.6], [-0.16, 2.6]], [x, G0, z], 90, '#fff6e4');
  strip(k, PLANK.pts, 0, 5, 'paws', '#c79a68'); for (const b of PLANK.pts.slice(1)) k.box(b.w * 2 - 0.6, 0.09, 0.42, flat('#c79a5c', [b.p[0], b.p[1] + 0.02, b.p[2] - 2.4], ghost)); // battens, for wet paws
  S.manhole(k, [57, 0.1, 4.4], { scale: 0.42, solid: false }); S.manhole(k, [-12, 0.1, -9.2], { scale: 0.42, open: true, solid: false }); S.manhole(k, [-70, 0.1, 5], { scale: 0.42, solid: false });
}

/** Where cats fall out of the sky: a target, two rows of lamps, a windsock, and a wall that would rather not be involved. */
function landing(k: TrackKit): void {
  const x = -84; hoop(k, 5.6, 7, [x, G0, 0], C.red); hoop(k, 3, 4.3, [x, G0, 0], '#fff6e4'); hoop(k, 0, 1.7, [x, G0, 0], C.red); words(k, 'LAND HERE', [x - 14.5, G0, 0], 90, [16.6, 7], RED); for (const d of [12, 18]) lay(k, ARROW(4, 5), [x + d, G0, 0], 90, d === 12 ? C.red : '#fff6e4');
  for (let i = 0; i < 7; i++) for (const z of [-11.6, 11.2]) { const at: V3 = [-107 + i * 8, 0.1, z]; k.cyl(0.42, 0.5, flat(C.dark, at, { sides: 8, solid: false })); k.ball(0.4, { mat: 'lamp', tint: i & 1 ? '#ffcf6a' : '#ff9a72', at: [at[0], 0.62, z], solid: false, seg: 8, part: 0.6 }); }
  // the gable of the first house
  k.sign({ at: [-110.62, 26, -26.8], rot: -90, size: [14.6, 7.6], text: 'NOT THE\nRUNWAY', fg: INK });
  // fish windsock
  k.cyl(0.3, 15, flat(C.white, [-111.4, 0, 11.4], { r2: 0.2, sides: 7, solid: false })); k.ball(0.5, shiny(C.rope, [-111.4, 15.2, 11.4], ghost));
  k.mover('windsock', { solid: false, motion: (t, p, q) => { p.set(-111.4, 14, 11.4); q.setFromAxisAngle(UP, (152 + Math.sin(t * 0.7) * 16) * RAD).multiply(Q.setFromAxisAngle(SIDE, 0.16 + Math.sin(t * 2.3) * 0.07)); }, build: () => {
    const r = [0.95, 1.3, 1.36, 1.12, 0.8, 0.5, 0.3], cols: Hex[] = [C.red, C.cream, C.red, C.cream, C.red, C.cream]; k.torus(1, 0.12, flat(C.dark, [0, 0, 0.9], { rot: [90, 0, 0], seg: 14, sides: 5 })); for (let i = 0; i < 6; i++) k.cyl(r[i], 1.5, { mat: 'cloth', tint: cols[i], at: [0, -i * 0.12, 0.9 + i * 1.5], rot: [90 + i * 3, 0, 0], r2: r[i + 1], sides: 12, open: true });
    for (const q of LR) { k.ball(0.42, flat(C.white, [q * 1.12, 0.35, 2.1], { scale: [0.4, 1, 1], seg: 8 })); k.ball(0.22, flat(C.dark, [q * 1.26, 0.35, 2.15], { scale: [0.4, 1, 1], seg: 7 })); } k.extrude([[0, 0], [1.6, 1.7], [1.1, 0], [1.6, -1.7]], 0.1, { mat: 'cloth', tint: C.red, at: [0, -0.9, 9.6], rot: [0, -90, 0] });
  } });
}

/** Everything a harbour keeps between its road and its water, in no particular order. */
function waterside(k: TrackKit): void {
  const y = 0.7, z = 12.3; for (const x of [-94, -64, -37, -9]) S.streetLamp(k, [x, 0.5, 12.6], { scale: 0.4, style: 'swan', solid: false, light: x === -64 || x === -9 });
  k.prop('stockfish', () => { // fish on a washing line, which is what stockfish is
    for (const q of LR) { for (const e of LR) k.tube([[q * 4.4, 0, e * 1.1], [q * 4.4, 6.4, -e * 0.25]], 0.17, flat(C.wood, [0, 0, 0], { sides: 5, straight: true })); } for (const [h, d] of [[5.9, 0.32], [5.9, -0.32], [4.1, 0.75], [4.1, -0.75]]) k.tube([[-5, h, d], [5, h, d]], 0.12, flat(C.honey, [0, 0, 0], { sides: 5, straight: true }));
    const r = k.rng; for (let i = 0; i < 16; i++) { const low = i & 1, x = -4 + (i >> 1) * 1.14 + r.range(-0.1, 0.1), h = low ? 4 : 5.8, d = low ? 0.85 : 0.42, L = r.range(1.9, 2.5); k.extrude([[-0.12, 0], [0.12, 0], [0.5, -L * 0.38], [0.34, -L * 0.8], [0, -L], [-0.34, -L * 0.8], [-0.5, -L * 0.38]], 0.1, flat(r.pick(['#d9cdb8', '#c7b9a6', '#e6dcc6', '#b7a694']), [x, h, d], { rot: [r.range(-6, 6), r.range(-24, 24), 0] })); }
  });
  for (const [x, rot] of [[-71, 0], [-16.5, 0], [-103.5, 0]] as const) k.place('stockfish', { at: [x, y, z + 0.1], rot, scale: 0.95, solid: false });
  S.fishingNet(k, [-55.5, y, z], { kind: 'rack', scale: 0.42, solid: false }); S.fishingNet(k, [92, 0, 12.6], { kind: 'heap', scale: 0.42, solid: false, color: '#c9803c' });
  S.lifebuoy(k, [-30.6, 0, 12.4], { stand: true, scale: 0.42, text: 'S.O.S.', solid: false }); for (const [x, j, r] of [[-42.4, 0, 4], [-42.2, 1, -5], [-38.4, 0, 9], [-20.8, 0, -7], [6.4, 0, 6]]) k.place('pot', { at: [x, 0.7 + j * 2.5, 12.2], rot: r, scale: 0.92, solid: false }); for (const x of [-34, 61]) S.ropeCoil(k, [x, 0.7, 12.2], { scale: 0.36, solid: false });
  S.barrel(k, [-24.6, 0.6, 12.4], { scale: 0.38, solid: false }); S.crate(k, [-6, 0.6, 12.4], { scale: 0.34, w: 10, d: 7, h: 7, fill: 'fish', solid: false }); S.crate(k, [-12.4, 0.6, 12.4], { scale: 0.34, w: 10, d: 7, h: 9, fill: 'bottles', solid: false }); crab(k, [-26.8, 0.7, 12.2], { rot: -120 });
  // below the edge: tyres, a ladder, dinghies nose to tail
  for (let x = -108; x < 80; x += 11.5) k.torus(1.25, 0.55, flat('#4a4560', [x, -2, 13.5], { rot: [90, 0, 0], seg: 13, sides: 5, solid: false })); for (const x of [-88, -34]) k.deco(() => { for (const q of LR) k.box(0.22, 7, 0.22, flat(C.rope, [x + q * 0.8, -6, 13.4])); for (let i = 0; i < 6; i++) k.box(1.6, 0.18, 0.2, flat(C.rope, [x, -4.6 + i, 13.45])); });
  for (const [x, dz, rot, c, c2, text] of [[-97, 4.6, 84, C.red, C.cream, 'BOAT'], [-73, 4.4, 94, C.teal, C.rope, 'SMALLER BOAT'], [-50, 4.8, 88, C.rope, C.navy, 'BOAT-ISH'], [-27, 5, 97, C.blue, C.cream, 'NOT A BATH'], [-4, 4.6, 86, C.coral, C.pine, 'TUB']] as const) S.rowBoat(k, [x, W - 0.3, 13 + dz], { scale: 0.42, rot, color: c, color2: c2, text, tilt: 3, solid: false });
  seal(k, [-48.5, y, 12.3]);
}

/** Has seen your landing. */
function seal(k: TrackKit, at: V3): void {
  const grey: Hex = '#6f7f99', pale: Hex = '#a9b4c6'; k.group({ at, rot: -90 }, () => k.deco(() => { // looks along -x, toward whoever comes in
    k.tube([[0, 0.8, -3.6], [0, 1.1, -1.4], [0, 2, 0.3], [0, 3.6, 1], [0, 4.5, 1.3]], (t) => 0.5 + 1.05 * Math.sin(Math.PI * Math.min(1, t * 1.12 + 0.06)) ** 0.8 * (1 - t * 0.35), shiny(grey, [0, 0, 0], { sides: 12 })); k.ball(1.12, shiny(grey, [0, 4.9, 1.7], { scale: [1, 0.95, 1.12], seg: 14 })); k.ball(0.62, shiny(pale, [0, 4.6, 2.6], { scale: [1.3, 0.8, 0.8], seg: 10 })); k.ball(0.2, flat(C.dark, [0, 4.9, 3.1], { seg: 6 }));
    for (const q of LR) { k.ball(0.24, shiny(C.dark, [q * 0.62, 5.3, 2.42], { seg: 8 })); k.ball(0.07, { mat: 'lamp', tint: '#ffffff', at: [q * 0.66, 5.4, 2.62], seg: 5 }); k.ball(0.9, shiny(grey, [q * 0.8, 0.5, -4.2], { scale: [0.7, 0.16, 1.1], rot: [0, q * -28, 0], seg: 9 })); for (const h of [0, 1]) k.tube([[q * 0.5, 4.6 - h * 0.12, 3], [q * 1.7, 4.8 - h * 0.5, 2.9]], 0.035, flat(C.white, [0, 0, 0], { sides: 3, straight: true })); }
    k.cyl(0.95, 0.35, flat(C.navy, [0, 5.75, 1.45], { sides: 12, rot: [-10, 0, 0] })); k.ball(0.7, shiny(C.dark, [0, 5.78, 2.3], { scale: [1, 0.14, 0.7], seg: 9 })); // an official
  }));
  const base = new Quaternion().setFromAxisAngle(UP, -90 * RAD); for (const q of LR) k.mover('clap', { solid: false, motion: (t, p, o) => { const u = mod(t, 5.2), c = u < 1.9 ? Math.abs(Math.sin(u * 9.9)) : 0.55; p.set(at[0] - 1, at[1] + 2.5, at[2] + q * 0.95); o.copy(base).multiply(Q.setFromAxisAngle(UP, -q * (0.15 + 0.65 * c))); }, build: () => k.ball(1.3, shiny(grey, [q * 0.2, -0.3, 1], { scale: [0.36, 0.15, 1.15], rot: [18, 0, 0], seg: 9 })) }); // applauds now and then
  k.group({ at: [at[0] + 4.6, 0, at[2]], rot: -72 }, () => { k.box(0.4, 5.4, 0.4, flat(C.white, [0, 0, 0], ghost)); k.sign({ at: [0, 4.7, 0.3], size: [5.4, 2.7], text: 'SEAL OF\nAPPROVAL', fg: C.navy, bg: C.cream, border: C.rope, shape: 'round' }); });
}

/** The harbour master: tin, twice as large as life, on a balcony over ALL ABOARD. He raises an arm, and the whole harbour turns right. */
function master(k: TrackKit): void {
  const at: V3 = [113.6, 0, -8.6], turn = -45; k.group({ at, rot: turn }, () => k.deco(() => {
    k.box(15, 0.7, 5.4, flat(C.white, [-2, 15.1, 11.2])); k.box(15.4, 0.35, 5.8, flat(C.teal, [-2, 14.8, 11.2])); for (const x of [-8.4, -2, 4.4]) k.wedge(0.7, 2.6, 4.2, flat(C.teal, [x, 12.4, 10.6]));
    for (let i = 0; i < 11; i++) k.box(0.22, 2.4, 0.22, flat(C.white, [-9.3 + i * 1.46, 15.8, 13.7])); for (const q of LR) for (const z of [9.6, 11.6]) k.box(0.22, 2.4, 0.22, flat(C.white, [-2 + q * 7.3, 15.8, z])); k.box(15, 0.35, 0.45, flat(C.red, [-2, 18.1, 13.7])); for (const q of LR) k.box(0.45, 0.35, 5, flat(C.red, [-2 + q * 7.3, 18.1, 11.3]));
    k.box(9.6, 11.4, 0.5, flat(C.navy, [-2, 15.4, 8.5])); for (const q of LR) k.box(4.6, 10.8, 0.4, flat(C.red, [-2 + q * 7, 15.6, 9.4], { rot: [0, -q * 52, 0] })); // his doors stand open
    puss(k, [-2, 15.7, 11], { scale: 1.12, fur: '#9aa3b8', pale: '#f4f0ea', dark: '#6b7390', coat: C.navy, shirt: '#40528a', beard: '#fff8ec', hat: 'captain', hatColor: '#24335a', eyes: 'open', look: [1, -0.4], scarf: C.red });
    arm(k, [[-4.1, 19.4, 11.4], [-5.8, 17.9, 12.6], [-5, 18.6, 13.8]], C.navy); k.cyl(0.42, 2.6, shiny(C.rope, [-4.9, 18.9, 13.4], { rot: [58, 24, 0], r2: 0.6, sides: 10 })); // spyglass
    // on the roof: his bell, and a vane
    k.box(5, 5.4, 5, flat(C.white, [0, 36.4, 0.2])); k.box(5.8, 0.5, 5.8, flat(C.teal, [0, 41.6, 0.2])); for (let i = 0; i < 4; i++) k.group({ at: [0, 0, 0.2], rot: i * 90 }, () => { k.box(2.8, 3.4, 0.2, flat(C.navy, [0, 37.5, 2.45])); }); k.cone(4.3, 4.6, flat('#3f7f86', [0, 42.1, 0.2], { sides: 4, rot: 45 })); S.weatherVane(k, [0, 46.2, 0.2], { scale: 0.42, turn: true });
  }));
  const base = new Quaternion().setFromAxisAngle(UP, turn * RAD), P = new Vector3(0.3, 19.6, 11.6).applyQuaternion(base);
  k.mover('pointing', { solid: false, motion: (t, p, q) => { const u = mod(t, 4.4) / 4.4, up = u < 0.12 ? smooth(u / 0.12) : u < 0.78 ? 1 + 0.06 * Math.sin(t * 9) : 1 - smooth((u - 0.78) / 0.14); p.set(at[0] + P.x, at[1] + P.y, at[2] + P.z); q.copy(base).multiply(Q.setFromAxisAngle(FWD, -1.15 + 1.3 * up)); }, build: () => { arm(k, [[0, 0, 0], [2.6, 0.1, 0.5], [5.4, 0.3, 0.7]], C.navy, C.white, 0.72); k.deco(() => { k.torus(0.76, 0.22, shiny(C.rope, [4.6, 0.25, 0.66], { rot: [0, 0, 90], seg: 12, sides: 5 })); k.tube([[6, 0.4, 0.8], [7.7, 0.5, 0.9]], 0.36, flat(C.white, [0, 0, 0], { sides: 6 })); }); } });
}

/** Who sells what, and how it is delivered. */
function trade(k: TrackKit): void {
  for (const [x, coat, pose] of [[17, 9, 'sit'], [30, 4, 'loaf'], [43, 7, 'wave'], [56, 1, 'sit'], [69, 11, 'sit']] as const) { k.box(3.4, 1.5, 2.4, flat(C.wood, [x + 1.2, 0, -17.2], ghost)); k.spectator([x + 1.2, 1.5, -17.2], 0, { coat, pose }); }
  // two of them throw a fish across the road all day long. Nobody remembers why
  const a: V3 = [33.4, 3.2, -11.6], b: V3 = [31, 3.6, 11.4]; k.spectator([33.4, 0, -12.4], 0, { coat: 3, pose: 'wave' }); S.crate(k, [30.8, 0, 11.7], { scale: 0.4, w: 9, h: 5.6, d: 8, icon: 'fish', solid: false }); k.spectator([30.8, 2.3, 11.6], 180, { coat: 10, pose: 'wave' });
  k.mover('thrown', { solid: false, motion: (t, p, q) => { const T = 3.4, u = mod(t, T * 2), back = u > T, f = Math.min(1, (u - (back ? T : 0)) / 1.25), g = back ? 1 - f : f; p.set(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g + 21 * g * (1 - g), a[2] + (b[2] - a[2]) * g); q.setFromAxisAngle(SIDE, (back ? -1 : 1) * f * Math.PI * 4 + 0.4); }, build: () => { k.ball(1, shiny('#4b93b3', [0, 0, 0], { scale: [0.55, 0.62, 1.7], seg: 12 })); k.ball(0.9, shiny('#eaf1ee', [0, -0.12, 0.05], { scale: [0.5, 0.56, 1.7], seg: 10 })); k.extrude([[0, 0], [1.5, 1.1], [1, 0], [1.5, -1.1]], 0.16, flat('#2f6f92', [0, 0, -1.4], { rot: [0, 90, 0] })); for (const q of LR) { k.ball(0.26, flat(C.white, [q * 0.42, 0.2, 1.1], { seg: 7 })); k.ball(0.13, flat(C.dark, [q * 0.58, 0.22, 1.18], { seg: 6 })); } } });
  // small print
  const board = (x: number, z: number, rot: number, text: string, fg: Hex = C.cream): void => k.group({ at: [x, 0, z], rot }, () => k.deco(() => { for (const e of LR) k.box(2.8, 3.7, 0.16, flat(C.wood, [0, 0, e * 0.55], { rot: [e * -12, 0, 0] })); k.box(2.4, 2.9, 0.12, flat('#3b4a4a', [0, 0.55, 0.66], { rot: [-12, 0, 0] })); k.sign({ at: [0, 2, 0.5], rot: [-12, 0, 0], size: [2.3, 2.6], text, fg, font: 'hand' }); }));
  board(23.4, -11.9, -40, 'BUY ONE,\nGET\nSTARED AT'); board(49.6, -11.7, -44, 'COD\nTODAY.\nODD\nTOMORROW'); board(62.6, -11.8, -44, 'NO\nTASTING.\nNO\nLICKING'); board(9.6, -13.4, -36, 'SOUP OF\nTHE DAY:\nMILK');
  // a queue where there is nothing to be had
  for (const [x, z, y, p] of [[84.4, -15.6, 60, 'sit'], [81.6, -14.2, 70, 'loaf'], [78.8, -13.4, 74, 'sit']] as const) k.spectator([x, 0, z], y, { pose: p }); S.barrel(k, [97.6, 0, -16.4], { scale: 0.42, solid: false }); S.crate(k, [100.4, 0, -14.4], { scale: 0.4, fill: 'oranges', solid: false });
  octopus(k, [73.2, 0, 11]);
  // in front of THE SALTY PAW and the net shop
  for (const [x, z] of [[-7.6, -15.6], [3.8, -15.8]]) { S.cafeTable(k, [x, 0, z], { scale: 0.4, cloth: C.red, setting: 'fish', solid: false }); for (const q of LR) S.cafeChair(k, [x + q * 3.2, 0, z], { scale: 0.4, rot: -q * 90, solid: false }); }
  S.fishingNet(k, [-73, 4.2, -18.3], { kind: 'wall', scale: 0.42, w: 34, solid: false }); S.anchor(k, [-81.6, 0, -17.4], { scale: 0.42, rot: 14, solid: false }); S.ropeCoil(k, [-65.4, 0, -17.2], { scale: 0.5, solid: false }); S.barrel(k, [-67.6, 0, -17.6], { scale: 0.42, solid: false }); S.fishingNet(k, [-69.8, 0, -16.8], { kind: 'heap', scale: 0.4, solid: false });
  S.postBox(k, [-48, 0, -17.4], { scale: 0.42, solid: false }); S.bicycle(k, [-53, 0, -17.6], { scale: 0.42, rot: 80, solid: false }); S.bench(k, [-93.4, 0, -16.6], { scale: 0.42, solid: false }); k.spectator([-94.6, 2, -16.6], 10, { pose: 'sleep' }); S.phoneBooth(k, [-104.6, 0, -15.8], { scale: 0.42, rot: 30, solid: false, text: 'MEOWS' });
  for (const [x, icon, text, shape] of [[-85.6, 'yarn', 'YARN', 'round'], [-37, 'fish', 'FISH', 'fish'], [12.6, 'milk', 'BAR', 'mug']] as const) S.hangingSign(k, [x, 11.6, -18.4], { scale: 0.5, icon, text, shape, rot: 90, solid: false });
}

/** Came with the crate. */
function octopus(k: TrackKit, at: V3): void {
  const c: Hex = '#d9637a'; k.group({ at: [at[0], 5.2, at[2]], rot: 180 }, () => k.deco(() => {
    k.ball(1.75, shiny(c, [0, 2.6, -0.3], { scale: [1, 1.22, 0.95], seg: 14 })); k.ball(1.5, shiny(c, [0, 1, 0.1], { scale: [1.15, 0.75, 1], seg: 12 })); for (const q of LR) { k.ball(0.52, flat(C.white, [q * 0.72, 1.9, 1.25], { seg: 9 })); k.box(0.62, 0.15, 0.2, flat(C.dark, [q * 0.72, 1.86, 1.72])); k.box(1.1, 0.34, 0.5, flat('#b94b66', [q * 0.74, 2.28, 1.3], { rot: [0, 0, -q * 10] })); } k.tube([[-0.4, 1.05, 1.62], [0, 0.95, 1.7], [0.4, 1.12, 1.6]], 0.09, flat('#8a2f4a', [0, 0, 0], { sides: 4 }));
    const T: V3[][] = [[[-1, 0.6, 0.8], [-2, 0.9, 1.5], [-2.3, -0.8, 1.9], [-1.8, -2.1, 2]], [[-0.3, 0.4, 1.2], [-0.5, 0.6, 2], [-0.7, -1, 2.2], [0, -1.7, 2.3]], [[0.6, 0.5, 1.1], [1, 0.8, 1.9], [1.3, -0.7, 2.1], [0.9, -1.6, 2.3]], [[1.2, 0.8, 0.4], [2.4, 1.6, 0.9], [3.1, 0.2, 1.4], [2.7, -1.6, 1.8]]]; for (const p of T) k.tube(p, (t) => 0.42 - 0.27 * t, shiny(c, [0, 0, 0], { sides: 7 }));
  }));
  k.mover('tentacle', { solid: false, motion: (t, p, q) => { p.set(at[0] - 1.6, 6.6, at[2] - 0.7); q.setFromAxisAngle(UP, Math.PI).multiply(Q.setFromAxisAngle(FWD, Math.sin(t * 2.6) * 0.16)); }, build: () => { k.tube([[0, 0, 0], [1.1, 0.5, 0.3], [1.9, 1.8, 0.5], [1.5, 3.3, 0.5]], (t) => 0.42 - 0.2 * t, shiny(c, [0, 0, 0], { sides: 7 })); k.box(0.2, 1.2, 0.2, flat(C.wood, [1.5, 3, 0.5])); k.sign({ at: [1.5, 5, 0.62], size: [4.6, 2.3], text: 'NOT\nFOR SALE', fg: C.dark, bg: C.cream, border: C.red }); k.box(4.7, 2.4, 0.16, flat(C.wood, [1.5, 3.8, 0.48])); } });
}

/** There are no shortcuts here. Somebody checked. */
function alleys(k: TrackKit): void {
  const x = -61, y = 8.2, z = -19.2, fur: Hex = '#f0994a', dark: Hex = '#b9622f';
  k.deco(() => { k.ball(1.75, flat(fur, [x, y + 0.5, z], { scale: [1, 0.92, 1.15], seg: 14 })); for (const h of [-0.5, 0.35]) k.torus(1.6, 0.2, flat(dark, [x, y + 0.5, z + h], { rot: [90, 0, 0], seg: 16, sides: 5, scale: [1.02, 1, 0.94] })); });
  for (const s of LR) k.mover('kick', { solid: false, motion: (t, p, q) => { const u = mod(t, 3.1); p.set(x + s * 0.85, y + 0.1, z + 0.9); q.setFromAxisAngle(SIDE, u < 1.5 ? Math.sin(u * 17 + s) * 0.42 : 0.05 * s); }, build: () => { k.ball(0.95, flat(fur, [0, 0, 0], { seg: 9, scale: [0.85, 1, 1] })); k.tube([[0, 0, 0.3], [0, -1.5, 0.75], [0, -2.6, 0.6]], 0.5, flat(fur, [0, 0, 0], { sides: 7 })); k.ball(0.6, flat('#ffe9cf', [0, -2.9, 0.85], { scale: [0.9, 0.75, 1.25], seg: 8 })); } });
  k.mover('stucktail', { solid: false, motion: (t, p, q) => { p.set(x, y + 1.2, z + 1.3); q.setFromAxisAngle(FWD, Math.sin(t * 3.1) * 0.3); }, build: () => k.tube([[0, 0, 0], [0.3, 1.4, 0.5], [-0.2, 2.9, 0.4], [0.5, 4.2, 0.5]], (t) => 0.42 - 0.1 * t, flat(fur, [0, 0, 0], { sides: 7 })) });
}

/** Up there: smoke, washing, a belfry on the market hall. */
function roofs(k: TrackKit): void {
  const [x, y, z] = [44, 20.4, -27.9]; k.group({ at: [x, y, z] }, () => k.deco(() => {
    k.box(7, 5, 7, { mat: 'plaster', tint: '#f6d9b8', at: [0, -1.2, 0], world: true }); k.box(7.8, 0.6, 7.8, flat(C.white, [0, 3.6, 0])); for (const a of LR) for (const b of LR) k.box(0.7, 5, 0.7, flat(C.white, [a * 3, 4, b * 3])); k.box(7.8, 0.6, 7.8, flat(C.white, [0, 8.8, 0])); k.cone(5.6, 6, { mat: 'roof', at: [0, 9.3, 0], sides: 4, rot: 45 }); S.weatherVane(k, [0, 15, 0], { scale: 0.5, turn: true });
    k.cyl(2.1, 0.3, flat(C.white, [0, 1.4, 3.5], { rot: [90, 0, 0], sides: 24 })); for (const [r, L] of [[-62, 1.7], [118, 1.2]]) k.box(0.22, L, 0.14, flat(C.dark, [0, 1.4, 3.86], { rot: [0, 0, r] })); for (let i = 0; i < 12; i++) k.box(0.14, 0.34, 0.1, flat(C.red, [Math.sin(i * 30 * RAD) * 1.75, 1.4 + Math.cos(i * 30 * RAD) * 1.75, 3.82], { rot: [0, 0, -i * 30] }));
  }));
  k.mover('marketbell', { solid: false, motion: (t, p, q) => { p.set(x, y + 8.6, z); q.setFromAxisAngle(FWD, Math.sin(t * 2.2) * 0.34); }, build: () => { k.lathe([[0.2, -0.5], [0.9, -1], [1.2, -2.4], [1.9, -3.6], [1.7, -3.7], [0, -3.2]], shiny(C.rope, [0, 0, 0], { sides: 16 })); k.ball(0.5, shiny(C.dark, [0, -3.7, 0], { seg: 8 })); } });
  const L: [V3, V3, number][] = [[[-96, 18.4, -18.2], [-85.6, 17.6, -18.2], 5], [[-60, 17.4, -18.2], [-44, 18, -18.2], 7], [[-36, 18.6, -18.2], [-19, 17.8, -18.2], 6]]; L.forEach(([a, b, n], i) => S.washingLine(k, a, b, { scale: 0.42, clothes: n, seed: i + 2 }));
  const puff = (at: V3, s: number, tint: Hex): void => k.group({ at, rot: -78, scale: [s, s * 1.5, s] }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint, solid: false })); for (const [px, py, pz, s] of [[-78, 26, -31, 1.5], [-20, 38, -62, 2.4], [31, 39, -64, 2.2], [84, 28, -31, 1.5], [-70, 39, -66, 2]] as const) puff([px, py, pz], s, '#ffe6d2');
}
