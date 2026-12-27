// FISHBONE HARBOR, life aboard the PURRSEVERANCE. She has not left port in eleven years; the crew has not noticed.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as S from '../props/street.ts';
import { arm, puss } from './harbor_cast.ts';
import { C, flat, shiny, strip } from './harbor_paint.ts';
import { TRAWLER } from './harbor_ships.ts';

const LR = [-1, 1] as const, FWD = new Vector3(0, 0, 1), SIDE = new Vector3(1, 0, 0), Q = new Quaternion(), X = TRAWLER.x;

/** Port is +x (the town side, on your left as you run toward the bow). */
export function dressDeck(k: TrackKit): void { k.group({ at: [X, 0, 0] }, () => { cabins(k); stern(k); foredeck(k); aloft(k); }); movers(k); }

/** What you see through the hatches of the passage: smooth walls to run along, and rooms behind them. */
function cabins(k: TrackKit): void {
  const y = 6, warm: Hex = '#f7d7a6', wall = { mat: 'paint', tint: '#fbf2e2', h: 7.5, t: 0.5, y, solid: false } as const;
  k.deco(() => {
    for (const q of LR) { k.box(0.6, 8.95, 24, { ...flat('#fff9ee', [q * 13.1, y, 92]), grad: 0.1, id: 0.36 }); for (const e of [80.3, 103.7]) k.box(7.6, 8.95, 0.6, { ...flat('#fff9ee', [q * 9.6, y, e]), grad: 0.1, id: 0.36 }); k.box(0.12, 1.3, 23, flat(C.teal, [q * 5.76, y, 92])); k.box(0.16, 0.18, 23, flat(C.rope, [q * 5.74, y + 1.3, 92])); }
    k.box(5, 0.06, 23.4, { mat: 'carpet', at: [0, y + 0.02, 92], world: true });
  });
  k.wall([5.8, 104], [5.8, 80], { ...wall, openings: [{ at: 14.6, w: 11.4, y: 2.5, h: 4, frame: 'edge', frameW: 0.35 }] }); k.wall([-5.8, 80], [-5.8, 104], { ...wall, openings: [{ at: 16.2, w: 11.4, y: 0.7, h: 6, frame: 'edge', frameW: 0.35 }] });
  k.deco(() => {
    // the galley: z 83.7 to 95.1
    const z = 89.4; k.box(0.3, 7.4, 12, flat(warm, [11.9, y, z])); for (const e of LR) k.box(6, 7.4, 0.3, flat('#eec48e', [9, y, z + e * 5.9])); k.box(6.2, 0.3, 12, flat('#e0b27c', [9, y + 6.9, z])); k.box(1.9, 0.3, 11.4, flat(C.wood, [6.6, y + 2.45, z])); k.box(1.3, 2.4, 11.4, flat(C.teal, [6.7, y, z])); k.box(1.6, 0.25, 11, flat(C.wood, [11, y + 4.4, z])); k.box(1.6, 0.25, 11, flat(C.wood, [11, y + 2.4, z]));
    puss(k, [9.1, y + 0.6, z - 0.6], { rot: -90, scale: 0.66, fur: '#f4efe6', pale: '#ffffff', dark: '#b9aa9a', hat: 'chef', eyes: 'shut', coat: '#ffffff', scarf: C.red }); arm(k, [[8, y + 3, z + 0.6], [7.2, y + 3.4, z + 1.4], [6.9, y + 3.6, z + 2.1]], '#ffffff', '#ffffff', 0.32);
    k.cyl(1.05, 1.2, shiny(C.iron, [6.7, y + 2.75, z + 2.7], { r2: 1.15, sides: 14 })); k.cyl(1.02, 0.1, flat('#f0a45e', [6.7, y + 3.85, z + 2.7], { sides: 14 })); k.extrude([[0, 0], [0.8, 0.7], [0.5, 0], [0.8, -0.7]], 0.14, flat('#4b93b3', [6.7, y + 4.4, z + 3], { rot: [0, 90, 90] })); // today's special, tail first
    for (const [e, c] of [[-4.6, C.red], [-3.6, C.cream], [4.8, C.blue]] as const) H.mug(k, [6.5, y + 2.75, z + e], { scale: 0.3, color: c, solid: false }); H.jar(k, [6.6, y + 2.75, z - 2.4], { scale: 0.26, solid: false }); for (let i = 0; i < 7; i++) k.cyl(0.42, 0.9 + (i % 3) * 0.3, shiny([C.rope, C.coral, C.mint, C.cream][i % 4], [11, y + (i % 2 ? 4.65 : 2.65), z - 4.6 + i * 1.5], { sides: 9 }));
    k.sign({ at: [11.72, y + 5.9, z + 2.6], rot: -90, size: [4.6, 1.7], text: 'MENU: FISH. ALSO FISH', fg: C.cream, bg: '#3b4a4a', font: 'hand' });
    // three oilskins and nobody in them
    for (const e of [97, 99.2, 101.4]) { k.box(0.16, 0.16, 0.5, flat(C.dark, [5.6, y + 5.4, e])); k.extrude([[-0.75, -3.2], [0.75, -3.2], [0.62, -0.7], [1.05, -2], [1.35, -1.8], [0.5, 0], [-0.5, 0], [-1.35, -1.8], [-1.05, -2], [-0.62, -0.7]], 0.22, shiny(e === 99.2 ? C.rope : '#f2c544', [5.55, y + 5.2, e], { rot: [0, -90, 0] })); k.ball(0.62, shiny(e === 99.2 ? C.rope : '#f2c544', [5.5, y + 5.3, e], { part: 0.5, squash: 0.7, seg: 9 })); }
    // the cabin: z 90.5 to 101.9. Two bunks, three cats
    const b = 96.2; k.box(0.3, 7.4, 12, flat('#8fb7b4', [-11.9, y, b])); for (const e of LR) k.box(6, 7.4, 0.3, flat('#7fa8a8', [-9, y, b + e * 5.9])); k.box(6.2, 0.3, 12, flat('#6f9698', [-9, y + 6.9, b])); k.box(6, 0.1, 12, flat(C.wood, [-9, y, b]));
    for (const [h, cover] of [[0.9, C.red], [3.9, C.navy]] as const) { k.box(4, 0.4, 10.8, flat(C.wood, [-9.6, y + h, b])); k.box(3.7, 0.55, 10.4, flat(C.cream, [-9.6, y + h + 0.4, b], { round: 0.2 })); k.box(3.9, 0.6, 5.6, flat(cover, [-9.6, y + h + 0.62, b + 2.2], { round: 0.28 })); k.box(0.12, 0.5, 5.6, flat(C.cream, [-7.62, y + h + 0.68, b + 2.2])); k.box(0.24, 0.8, 11, flat(C.honey, [-7.5, y + h - 0.1, b])); } for (const e of LR) k.box(0.4, 7, 0.4, flat(C.honey, [-7.5, y, b + e * 5.4]));
    k.ball(0.95, flat('#ffe9cf', [-7.35, y + 4.95, b + 4.5], { scale: [1.1, 0.5, 0.62], seg: 9 })); k.tube([[-8, y + 5.1, b + 3.4], [-7.3, y + 5, b + 3.3], [-7, y + 3.6, b + 3.2], [-7.1, y + 3, b + 3.5]], 0.24, flat('#e8954a', [0, 0, 0], { sides: 6 })); // one paw and a tail over the edge
    k.sign({ at: [-11.7, y + 3.1, b - 3.4], rot: 90, size: [3.6, 1.3], text: 'NIGHT SHIFT', fg: C.cream, bg: C.navy, border: C.rope }); k.group({ at: [-11.7, y + 5.7, b - 1], rot: 90 }, () => { k.torus(0.8, 0.16, shiny(C.rope, [0, 0, 0], { rot: [90, 0, 0], seg: 14, sides: 5 })); k.cyl(0.72, 0.1, { mat: 'lamp', tint: '#ffcf8a', at: [0, 0, 0], rot: [90, 0, 0], sides: 14 }); });
    // the chart, and where they think they are
    k.box(0.2, 3.7, 5.6, flat(C.wood, [-5.6, y + 2, 84.6])); k.sign({ at: [-5.48, y + 3.9, 84.6], rot: 90, size: [5, 3.2], text: 'HERE BE\nHERRING', fg: '#8a4a34', bg: '#f3deb4', font: 'serif' });
    // overhead: pipes, and a lamp that swings although nothing else does
    k.tube([[4.6, y + 7, 80.4], [4.6, y + 7, 103.6]], 0.22, shiny(C.red, [0, 0, 0], { sides: 6, straight: true })); k.tube([[-4.4, y + 7.05, 80.4], [-4.4, y + 7.05, 103.6]], 0.3, shiny(C.steel, [0, 0, 0], { sides: 7, straight: true })); for (const e of [84, 92, 100]) k.cyl(0.42, 0.4, shiny(C.rope, [-4.4, y + 7.05, e], { rot: [90, 0, 0], sides: 9 }));
  });
  for (const [h, e, coat] of [[1.4, 93.4, 5], [4.45, 93.2, 8]] as const) k.spectator([-9.4, 6 + h, e], 90, { coat, pose: 'sleep' });
}

/** Aft: the catch, the drum, and a hatch full of ice and somebody. */
function stern(k: TrackKit): void {
  const y = 6; strip(k, [{ p: [0, y + 0.02, 56] }, { p: [0, y + 0.02, 80] }], 0, 5, 'paws', '#a9723c', 6);
  k.deco(() => {
    // the fish hatch, open
    k.box(5.2, 0.5, 6.2, flat('#dff2f6', [9.8, y + 1.5, 74])); const r = k.rng; for (let i = 0; i < 9; i++) { const x = 9.8 + r.range(-2, 2), z = 74 + r.range(-2.5, 2.5); k.ball(1, shiny(r.pick(['#4b93b3', '#e58f8a', '#6fa8b8', '#d9b25a']), [x, y + 2.1, z], { scale: [0.36, 0.3, 1.1], rot: [r.range(-14, 14), r.range(0, 360), 0], seg: 9 })); } for (let i = 0; i < 6; i++) k.box(0.7, 0.6, 0.7, { mat: 'iceBlock', at: [9.8 + r.range(-2.2, 2.2), y + 1.9, 74 + r.range(-2.6, 2.6)], rot: [r.range(-30, 30), r.range(0, 90), 0] }); k.box(0.3, 6, 7.2, flat(C.pine, [13, y + 1.5, 74], { rot: [0, 0, -8] })); k.sign({ at: [12.75, y + 4.8, 74], rot: [0, -90, 0], size: [5.4, 2.2], text: 'CREW ONLY\n(AND FISH)', fg: C.cream }); k.sign({ at: [9.7, y + 5.6, 79.86], rot: 180, size: [5.6, 4.2], text: 'SHIP\'S RULES\n1. NO DOGS\n2. SEE 1', fg: C.dark, bg: C.cream, border: C.red });
    // on the bulwark
    for (const [x, z] of [[13.4, 62], [13.6, 68.6]]) { k.torus(1.15, 0.36, flat(C.cream, [x - 0.45, y + 1.5, z], { rot: [0, 0, 90], seg: 18, sides: 7 })); for (let i = 0; i < 4; i++) k.torus(1.15, 0.4, flat(C.red, [x - 0.45, y + 1.5, z], { rot: [i * 90 + 20, 0, 90], arc: 40, seg: 5, sides: 7 })); }
    k.cyl(0.9, 1.5, shiny(C.steel, [-11.6, y, 74.6], { r2: 1.1, sides: 12 })); k.ball(0.85, flat('#6fa8b8', [-11.6, y + 1.5, 74.6], { part: 0.5, squash: 0.5, seg: 10 })); k.tube([[-13.2, y + 0.2, 76.2], [-11.9, y + 3, 75.2], [-11.4, y + 5.4, 74.9]], 0.13, flat(C.wood, [0, 0, 0], { sides: 5 })); // swabbing the deck: tomorrow
    for (const [x, z] of [[-13, 53.6], [13, 58]]) k.cyl(0.42, 1.5, shiny(C.dark, [x, y, z], { sides: 9, r2: 0.55 }));
  });
  k.spectator([9.2, y + 2.05, 76.2], -110, { coat: 6, pose: 'sleep' });
}

function foredeck(k: TrackKit): void {
  const y = 6.2; strip(k, [{ p: [0, 6.02, 104] }, { p: [0, 6.34, 111.4] }], 0, 4.4, 'paws', '#a9723c', 4);
  k.deco(() => {
    for (const q of LR) { k.box(1.2, 1, 1, flat(C.red, [q * 5.15, 6.2, 111.8])); k.ball(0.42, shiny(C.rope, [q * 5.15, 7.4, 111.8], { seg: 8 })); } // where the ramp begins
    // bell, anchor, and the seat of whoever is on watch
    for (const q of LR) k.box(0.3, 4.6, 0.3, flat(C.rope, [-9.2 + q * 1.2, 6.8, 124.6])); k.box(3, 0.35, 0.4, flat(C.rope, [-9.2, 11.3, 124.6])); k.lathe([[0.1, 0], [0.5, -0.2], [0.7, -1.1], [1.15, -1.9], [1, -2], [0, -1.6]], shiny(C.rope, [-9.2, 11.2, 124.6], { sides: 14 }));
    S.anchor(k, [-10.6, 6.6, 116.4], { scale: 0.34, rot: [-14, 64, 0], solid: false }); for (let i = 0; i < 9; i++) k.torus(0.34, 0.1, shiny(C.iron, [-10.6 + i * 0.42, 6.8, 118.2 + Math.sin(i) * 0.5], { rot: [i & 1 ? 90 : 0, i * 20, 0], seg: 8, sides: 4 }));
    // everything the winch has ever pulled up
    k.torus(1.75, 0.32, flat(C.honey, [7.4, 8.7, 115.5], { rot: [0, 0, 90], seg: 16, sides: 5 })); for (const x of [-1.3, 1.3]) k.cyl(1.7, 1.7, flat('#c98a45', [7.4 + x - 0.85, 8.7, 115.5], { rot: [0, 0, -90], sides: 14 })); k.ball(0.6, shiny(C.red, [10.6, 9.4, 115.5], { seg: 8 })); k.tube([[10.2, 8.7, 115.5], [10.4, 9.4, 115.5]], 0.14, flat(C.dark, [0, 0, 0], { sides: 4, straight: true }));
    k.cyl(0.9, 0.9, shiny('#8a4a34', [6.9, y + 0.5, 122.6], { sides: 9, r2: 0.7, rot: [0, 30, 0] })); k.ball(0.62, shiny('#8a4a34', [6.9, y + 0.7, 123.5], { scale: [0.85, 0.7, 1.4], seg: 8 })); // a boot
    S.crate(k, [-10.8, y, 107.4], { scale: 0.38, w: 9, h: 8, d: 9, icon: 'fish', rot: 14, solid: false }); S.barrel(k, [11, y, 121], { scale: 0.4, solid: false });
  });
  k.spectator([-10.8, y + 3.1, 107.4], 60, { coat: 11, pose: 'sit' }); // the look-out looks at you
}

/** Flags from the gallows over the wheelhouse to the mast and down to the bow; smoke; and a skipper. */
function aloft(k: TrackKit): void {
  const c: Hex[] = [C.red, C.cream, C.blue, C.rope, C.teal, '#ffffff']; S.bunting(k, [2, 21.4, 58], [5, 27, 90.4], { scale: 0.5, sag: 3.4, colors: c }); S.bunting(k, [5, 31, 91], [9.4, 42, 107], { scale: 0.5, sag: 2, colors: c }); S.bunting(k, [9.4, 44, 107], [2, 13, 137.4], { scale: 0.55, sag: 4, colors: c });
  k.deco(() => {
    for (let i = 0; i < 3; i++) k.group({ at: [8.6 - i * 1.2, 24 + i * 3.4, 83.4 + i * 2.2], rot: -90 + i * 20, scale: [1.3, 1.5, 1] }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint: '#e9dcd6' }));
    // out of the window on the free side of the roof: he has seen cats run past before
    puss(k, [-2.2, 15.7, 93.4], { rot: -90, scale: 0.62, fur: '#5f5a72', pale: '#d9d3e2', dark: '#3a3350', hat: 'sou', eyes: 'open', look: [-0.8, -0.6], coat: C.rope }); arm(k, [[-2.6, 18, 91.9], [-3.6, 17.7, 92], [-3.7, 17.9, 93]], C.rope, '#d9d3e2', 0.34); k.box(0.5, 0.5, 4.4, flat(C.white, [-2.6, 17.6, 93]));
    // on the roof, out of the way: a deck chair, a radio, a plant that gets watered with sea water and says nothing
    H.plant(k, [11.6, 15, 101.6], { scale: 0.36, solid: false }); k.box(1.8, 1.2, 0.9, shiny(C.red, [11.6, 15, 88.6], { round: 0.2 })); k.cyl(0.36, 0.1, flat(C.cream, [11.2, 15.6, 89.08], { rot: [90, 0, 0], sides: 10 })); k.tube([[12.2, 16.2, 88.6], [12.9, 18.2, 88.4]], 0.05, flat(C.steel, [0, 0, 0], { sides: 3, straight: true }));
    for (const q of LR) k.cyl(0.6, 1.6, shiny(C.white, [q * 13, 15, 81.4], { sides: 10 }));
  });
}

function movers(k: TrackKit): void {
  // the catch: about forty fish and one who climbed in to count them
  k.mover('catch', { solid: false, motion: (t, p, q) => { p.set(X + 7.4, 20.6, 57.4); q.setFromAxisAngle(FWD, Math.sin(t * 0.9) * 0.07).multiply(Q.setFromAxisAngle(SIDE, Math.sin(t * 0.7 + 1) * 0.05)); }, build: () => {
    const r = k.rng, at: V3 = [0, -6.6, 0]; k.tube([[0, 0, 0], [0, -3.4, 0]], 0.13, flat(C.dark, [0, 0, 0], { sides: 4, straight: true })); k.ball(2.9, { mat: 'net', at, scale: [1, 1.12, 1], seg: 18 }); k.cone(1.5, 2.2, { mat: 'net', at: [0, -4.6, 0], sides: 10 }); k.torus(0.5, 0.2, flat(C.rope, [0, -3.5, 0], { seg: 10, sides: 5 }));
    for (let i = 0; i < 26; i++) { const a = i * 2.4, h = 1 - (i + 0.5) / 13, s = Math.sqrt(Math.max(0, 1 - h * h)); if (s * Math.cos(a) < -0.55 && Math.abs(h) < 0.5) continue; k.ball(1, shiny(['#4b93b3', '#e58f8a', '#7fb3bd', '#e0b65a'][i % 4], [Math.sin(a) * s * 2.1, at[1] + h * 2.3, Math.cos(a) * s * 2.1], { scale: [0.5, 0.42, 1.25], rot: [r.range(-50, 50), r.range(0, 360), 0], seg: 8 })); }
    puss(k, [0, at[1] - 3.6, 0.3], { rot: 180, scale: 0.6, body: false, fur: '#e9b98a', pale: '#fff4e2', dark: '#a8683a', eyes: 'open', look: [0, -0.7] });
  } });
  k.mover('shipslamp', { solid: false, motion: (t, p, q) => { p.set(X, 13.4, 90); q.setFromAxisAngle(FWD, Math.sin(t * 1.5) * 0.24); }, build: () => { k.tube([[0, 0, 0], [0, -1.1, 0]], 0.06, flat(C.dark, [0, 0, 0], { sides: 3, straight: true })); k.cyl(0.62, 0.3, shiny(C.rope, [0, -1.3, 0], { r2: 0.2, sides: 10 })); k.ball(0.5, { mat: 'lamp', tint: '#ffd68a', at: [0, -1.6, 0], seg: 10 }); k.cyl(0.6, 0.14, shiny(C.rope, [0, -2.2, 0], { sides: 10 })); } });
}
