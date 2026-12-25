// FISHBONE HARBOR, the landing stage and what lives beyond and below it: houseboats, a shop that sells bait and something else, and the dark under the pier.
import { Quaternion, Vector3 } from 'three';
import { lerp, mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { puss } from './harbor_cast.ts';
import { ARROW, C, W, flat, ghost, hoop, lay, shiny, skin, strip, words } from './harbor_paint.ts';
import { PIER, STAGE, WALK, onWalk } from './harbor_shore.ts';
import { crab, gull } from './harbor_small.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0), SIDE = new Vector3(1, 0, 0), RAD = Math.PI / 180, Y = -3, G0 = -2.865;
const RED: Hex = '#c8473c';

export function dressStage(k: TrackKit): void {
  ground(k); baitShop(k); furniture(k); boats(k); below(k);
}

function ground(k: TrackKit): void {
  strip(k, STAGE.pts.slice(1), 0, 5, 'paws', '#a08470'); strip(k, STAGE.pts.slice(3, 9), 6.4, 2.6, 'puddle', '#ffffff', 5); // after the words, not on them
  hoop(k, 4.2, 5.4, [105, G0, 174.5], RED); hoop(k, 1.7, 2.9, [105, G0, 174.5], '#fff6e4'); words(k, 'NOT BAD', [105, G0, 186.4], 0, [15, 6.6], RED);
  for (const h of [-16, -40, -64]) lay(k, ARROW(4.6, 8.4), [77 + 28 * Math.cos(h * RAD), G0, 190 - 28 * Math.sin(h * RAD)], h, h === -40 ? '#fff6e4' : RED);
}

/** BAIT & SWITCH. You ask for bait. */
function baitShop(k: TrackKit): void {
  k.prop('bobber', () => { k.ball(0.6, flat('#ffffff', [0, 0, 0], { scale: [1, 1.36, 1], seg: 9 })); k.cyl(0.17, 0.5, flat('#e8e0e8', [0, 0.7, 0], { sides: 5 })); k.cyl(0.62, 0.42, flat('#6a5a72', [0, -0.2, 0], { sides: 9, open: true })); });
  const tints: Hex[] = [C.red, C.rope, C.teal, '#ffffff', C.coral, C.blue, C.mint, '#f2c544'];
  k.group({ at: [110.5, Y, 224.5], rot: 225 }, () => {
    k.blocker(29, 9, 0.6, { at: [0, 0, -0.4] }); // across the corner in one piece
    k.deco(() => {
      const red = { mat: 'plank', tint: '#e8705c', world: true } as const; k.box(21, 9.4, 8, { ...red, at: [0, 0, -4.8] }); k.box(21.6, 0.7, 8.6, { mat: 'quay', at: [0, 0, -4.8], world: true }); for (const x of [-10.3, 10.3]) for (const z of [-0.7, -8.9]) k.box(0.7, 9.4, 0.7, flat(C.white, [x, 0, z])); k.prism(10.4, 6.4, 22.6, { ...flat('#3f7f86', [0, 9.4, -4.8]), rot: 90 }); k.box(23, 0.5, 0.6, flat(C.white, [0, 9.2, 0.3]));
      for (const q of LR) { const x = q * 11.45; k.box(0.3, 0.7, 6.8, flat(C.white, [x, 12.35, -2.2], { rot: [50.6, 0, 0] })); k.box(0.3, 0.7, 6.8, flat(C.white, [x, 12.35, -7.4], { rot: [-50.6, 0, 0] })); }
      // the hatch, and who is in it
      k.box(7.4, 4.8, 0.3, flat(C.white, [-1, 2.7, -0.75])); k.box(6.4, 4, 0.34, flat('#4a3a44', [-1, 3.1, -0.7])); k.box(6.2, 0.2, 0.36, { mat: 'lamp', tint: '#ffc98a', at: [-1, 6.8, -0.68] }); k.box(7.8, 0.3, 1.7, flat(C.wood, [-1, 2.8, 0])); S.awning(k, [-1, 7.3, -0.6], { w: 20, d: 7, scale: 0.42, colors: [C.rope, C.cream], solid: false });
      puss(k, [-1.3, 1.5, -0.2], { scale: [0.55, 0.55, 0.3], fur: '#4d4658', pale: '#8f86a0', dark: '#2f2a3c', hat: 'wool', hatColor: C.teal, eyes: 'open', look: [0.9, 0.2] }); k.box(1.2, 1.3, 0.8, flat(C.red, [0.9, 3.1, 0.4])); k.box(1.1, 0.9, 0.7, flat(C.teal, [-3.6, 3.1, 0.35]));
      k.box(16.4, 3.4, 0.4, flat(C.navy, [0, 10.4, 0.1], { rot: [-9, 0, 0] })); k.box(17, 0.4, 0.6, flat(C.rope, [0, 10.1, 0.2])); k.box(17, 0.4, 0.6, flat(C.rope, [0, 13.7, -0.42])); k.sign({ at: [0, 12.1, 0.12], rot: [-9, 0, 0], size: [15.4, 2.9], text: 'BAIT & SWITCH', fg: C.cream });
      for (const [x, w] of [[7.6, 3], [-8.4, 2.6]]) { k.box(w + 0.7, 3.7, 0.2, flat(C.white, [x, 3, -0.75])); k.box(w, 3, 0.26, { mat: 'lamp', tint: '#ffd08a', at: [x, 3.4, -0.74] }); k.box(0.25, 3, 0.4, flat(C.white, [x, 3.4, -0.72])); k.box(w, 0.25, 0.4, flat(C.white, [x, 4.8, -0.72])); }
      const r = k.rng; for (let i = 0; i < 26; i++) { const left = i & 1, x = left ? -5.2 - (i % 6) * 0.98 : 3.6 + (i % 7) * 1.05, y = 2.2 + ((i * 7) % 11) * 0.62 + (Math.abs(x) > 5.9 ? 4.2 : 0) * 0; if ((x > 5.6 && x < 9.6 && y < 7.4) || (x < -6.5 && y < 7.4)) k.place('bobber', { at: [x, 7.9 + (i % 3) * 0.2, 0], tint: tints[i % 8], rot: r.range(0, 90) }); else k.place('bobber', { at: [x, y, 0], tint: tints[i % 8], rot: r.range(0, 90) }); }
      S.barrel(k, [-7.4, 0, 1.2], { scale: 0.4 }); S.barrel(k, [-9.2, 0, 0.9], { scale: 0.4, kind: 'oil', color: C.teal }); k.sign({ at: [-7.4, 2.1, 2.7], size: [2.7, 1.2], text: 'WORMS', fg: C.cream, bg: C.red }); S.crate(k, [6, 0, 1.2], { scale: 0.38, w: 11, h: 7, d: 8, fill: 'yarn' }); for (let i = 0; i < 4; i++) k.tube([[9.4 + i * 0.4, 0, 0.6], [9.8 + i * 0.5, 8.4 + i * 0.5, -0.3]], 0.09, flat(i & 1 ? C.honey : C.dark, [0, 0, 0], { sides: 4, straight: true }));
      // from the roof one catches whatever comes past
      k.tube([[5.4, 15.8, -3.6], [4.6, 19.6, 3.2], [3.8, 20.2, 11]], (t) => 0.17 - 0.1 * t, flat(C.wood, [0, 0, 0], { sides: 5 })); k.tube([[3.8, 20.2, 11], [3.8, 8.4, 11.2]], 0.045, flat(C.cream, [0, 0, 0], { sides: 3, straight: true }));
      k.cyl(0.5, 3, shiny(C.dark, [-8, 13, -5.6], { sides: 9 })); k.cone(0.9, 0.8, shiny(C.dark, [-8, 16.3, -5.6], { sides: 9 })); k.group({ at: [-8, 16.6, -5.6], rot: -40, scale: [0.9, 1.2, 1] }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint: '#ffeedd' }));
    });
    k.spectator([5.6, 15.4, -4.2], 0, { coat: 1, pose: 'sit' });
    k.light([-1, 6.4, 2], '#ffc27a', { radius: 15, intensity: 1.1 });
  });
  const p = new Vector3(3.8, 8.4, 11.2).applyAxisAngle(UP, 225 * RAD); k.mover('lure', { solid: false, motion: (t, o, q) => { o.set(110.5 + p.x, Y + p.y + Math.max(0, Math.sin(t * 1.7)) * 0.8, 224.5 + p.z); q.setFromAxisAngle(UP, t * 1.3); }, build: () => { k.ball(0.5, shiny(C.red, [0, 0, 0], { seg: 9 })); k.ball(0.5, shiny(C.white, [0, -0.12, 0], { seg: 9, scale: [1.02, 0.8, 1.02] })); for (const a of [0, 120, 240]) k.group({ rot: a }, () => k.extrude([[0, 0], [1.1, -1.2], [0.8, -1.9], [0.3, -0.9]], 0.06, { mat: 'cloth', tint: a ? C.rope : C.pink, at: [0, -0.4, 0] })); } });
}

/** Between the road and the rail. */
function furniture(k: TrackKit): void {
  for (const [x, z, rot] of [[119.4, 177.8, -90], [119.6, 200, -90], [84, 233, 180], [70.5, 233, 180]] as const) k.place('stockfish', { at: [x, Y, z], rot, scale: 0.95, solid: false });
  for (const [x, z, j, r] of [[118.6, 194.6, 0, 84], [118.8, 194.4, 1, 96], [119.6, 206.4, 0, 100], [93.6, 174, 0, 20], [93.8, 174.2, 1, 34], [89.4, 233, 0, 4], [89.6, 233, 1, -9], [63.6, 233, 0, 12]]) k.place('pot', { at: [x, Y + j * 2.5, z], rot: r, scale: 0.95, solid: false });
  S.streetLamp(k, [119.4, Y, 170.4], { scale: 0.36, solid: false, light: false }); S.lifebuoy(k, [90.4, Y, 184.8], { stand: true, scale: 0.42, rot: -120, text: 'HELP', solid: false }); S.fishingNet(k, [92.2, Y, 170], { kind: 'heap', scale: 0.42, solid: false }); S.barrel(k, [77.6, Y, 233], { scale: 0.42, solid: false }); S.ropeCoil(k, [98.6, Y, 233.4], { scale: 0.4, solid: false });
  k.group({ at: [91, Y, 191.5], rot: 196 }, () => k.deco(() => { k.box(0.4, 5.4, 0.4, flat(C.white, [0, 0, 0])); k.sign({ at: [0, 5.4, 0.3], size: [4.4, 4], icon: 'warning', fg: C.dark, bg: C.rope, border: C.dark, shape: 'round' }); k.box(4.4, 1.7, 0.2, flat(C.cream, [0, 1.6, 0.16])); k.sign({ at: [0, 2.45, 0.3], size: [4.2, 1.5], text: 'SLIPPERY WHEN FISH', fg: C.dark, bg: C.cream }); }));
  gull(k, [121.6, -1.1, 189], { rot: -80, seed: 4 }); gull(k, [108.4, -1.1, 235.2], { rot: 170, seed: 5 });
  S.stringLights(k, [120.8, Y + 9, 170.4], [120.6, Y + 8.6, 196], { scale: 0.42, light: false }); k.box(0.36, 9, 0.36, flat(C.white, [120.6, Y, 196], ghost));
}

// ------------------------------------------------------------------------------------------------------------ people who live here

interface Home { at: [number, number]; yaw: number; hull: Hex; trim: Hex; wall: Hex; top: 'gable' | 'keel' | 'garden' | 'arc'; roof: Hex; name: string; L?: number }
function boats(k: TrackKit): void {
  const list: Home[] = [
    { at: [131, 176], yaw: 3, hull: C.navy, trim: C.rope, wall: '#ffb3a0', top: 'keel', roof: C.red, name: 'UNSINKABLE' }, { at: [132, 203.5], yaw: -7, hull: '#7a4a5a', trim: C.cream, wall: '#a6e0d4', top: 'garden', roof: C.cream, name: 'STILL FLOATING', L: 24 },
    { at: [101, 246], yaw: 95, hull: C.teal, trim: C.cream, wall: '#ffe0a0', top: 'arc', roof: C.pine, name: 'MORTGAGE', L: 25 }, { at: [72, 247], yaw: 84, hull: C.red, trim: C.cream, wall: '#fff2dc', top: 'gable', roof: '#3f7f86', name: 'NO FIXED ABODE' }, { at: [41, 245], yaw: 93, hull: C.slate, trim: C.rope, wall: '#f5a58e', top: 'keel', roof: C.rope, name: 'THIS WAY UP', L: 24 },
    { at: [152, 226], yaw: -40, hull: '#6b5a78', trim: C.coral, wall: '#cfe0ea', top: 'gable', roof: C.red, name: 'AWAY' }, { at: [86, 272], yaw: 70, hull: '#54627e', trim: C.cream, wall: '#f0c8b8', top: 'arc', roof: '#7a5a72', name: 'FURTHER AWAY' },
  ]; list.forEach((h, i) => houseboat(k, h, i));
  for (const [x, z, rot, c, text] of [[125.4, 189.6, 8, C.coral, 'SHOPPING'], [116.6, 239.4, 78, C.rope, 'TUB II'], [57, 238.4, 98, C.blue, 'KNOT TODAY']] as const) S.rowBoat(k, [x, W - 0.3, z], { scale: 0.42, rot, color: c, text, solid: false });
}
function houseboat(k: TrackKit, o: Home, i: number): void {
  const L = o.L ?? 22, h = L / 2, len = L * 0.56, z0 = -L * 0.12, top = 7.2, wall = { mat: 'plank', tint: o.wall, world: true } as const;
  k.group({ at: [o.at[0], W, o.at[1]], rot: o.yaw }, () => {
    k.deco(() => {
      const plan = (s: number): [number, number][] => ([[-4.1, -h], [4.1, -h], [4.8, -h * 0.4], [4.6, h * 0.45], [3, h * 0.85], [0.7, h], [-0.7, h], [-3, h * 0.85], [-4.6, h * 0.45], [-4.8, -h * 0.4]] as [number, number][]).map(([x, z]) => [x * s, z * (1 + (s - 1) * 0.4)]); const slab = (s: number, d: number, y: number, tint: Hex, mat = 'paint') => k.extrude(plan(s), d, { mat, tint, at: [0, y, 0], rot: [90, 0, 0] });
      slab(1, 3.4, 0.7, o.hull); slab(1.03, 0.55, 2.2, o.trim); k.extrude(plan(0.95), 0.1, { mat: 'deck', at: [0, 2.46, 0], rot: [90, 0, 0] });
      k.box(6.8, 4.7, len, { ...wall, at: [0, 2.5, z0] }); for (const q of LR) { for (let j = 0; j < 3; j++) { const z = z0 + (j - 1) * len * 0.29, on = (i + j + (q > 0 ? 1 : 0)) % 4 !== 1; k.box(0.24, 2.5, 2.3, flat(C.white, [q * 3.44, 3.7, z])); if (on) k.box(0.3, 1.9, 1.7, { mat: 'lamp', tint: '#ffcf80', at: [q * 3.46, 4, z] }); else k.box(0.3, 1.9, 1.7, shiny('#6f9fb4', [q * 3.46, 4, z])); k.box(0.34, 1.9, 0.18, flat(C.white, [q * 3.48, 4, z])); } k.sign({ at: [q * 4.86, 1, z0 + 1], rot: q * 90, size: [L * 0.42, 1.5], text: o.name, fg: C.cream, font: 'serif' }); }
      const fz = z0 + len / 2; k.box(2.2, 3.8, 0.24, flat(C.white, [1.2, 2.5, fz + 0.04])); k.box(1.7, 3.5, 0.3, flat(o.hull, [1.2, 2.5, fz + 0.05])); k.ball(0.14, shiny(C.rope, [1.8, 4.2, fz + 0.24], { seg: 5 })); k.box(1.7, 1.5, 0.3, { mat: 'lamp', tint: '#ffcf80', at: [-1.7, 4.4, fz + 0.02] }); k.box(2, 0.3, 0.6, flat(C.coral, [-1.7, 4, fz + 0.3])); for (let j = 0; j < 4; j++) k.ball(0.36, flat(j & 1 ? C.moss : C.pink, [-2.4 + j * 0.48, 4.5, fz + 0.34], { seg: 6 }));
      if (o.top === 'gable') { k.prism(8.6, 3.6, len + 1.8, flat(o.roof, [0, top, z0])); for (const e of LR) k.box(7.6, 0.4, 0.2, flat(C.white, [0, top - 0.1, z0 + e * (len / 2 + 0.92)])); }
      else if (o.top === 'arc') { const a = Array.from({ length: 11 }, (_, j): [number, number] => { const t = (j / 10) * Math.PI; return [Math.cos(t) * 4.1, Math.sin(t) * 2.6]; }); k.extrude(a, len + 1.6, flat(o.roof, [0, top - 0.1, z0])); k.extrude(a.map(([x, y]): [number, number] => [x * 1.05, y * 1.07]), 0.6, flat(o.trim, [0, top - 0.1, z0 + len / 2 + 0.8])); }
      else if (o.top === 'keel') { // somebody turned another boat over and called it a roof
        const a = len / 2 + 3.4, wide = (u: number): number => 4.9 * Math.max(0.04, 1 - Math.max(0, u - 0.55) ** 2 * 4.7), high = (u: number): number => 3.7 - 1.3 * Math.max(0, u - 0.6) * 2; for (const q of LR) for (const [v0, v1, tint] of [[0, 0.24, o.trim], [0.24, 1, o.roof]] as const) k.add(skin((u, w) => { const v = lerp(v0, v1, w) * Math.PI * 0.5; return [q * wide(u) * Math.cos(v) ** 0.75 * (v0 ? 1 : 1.02), top - 0.35 + high(u) * Math.sin(v), z0 + (u - 0.42) * a * 2]; }, 12, v0 ? 5 : 1, q > 0), flat(tint, [0, 0, 0]));
        k.box(0.4, 0.6, a * 1.5, flat(o.trim, [0, top + 3.1, z0 - 0.3])); const back = z0 - 0.42 * a * 2; k.extrude(Array.from({ length: 11 }, (_, j): [number, number] => { const t = (j / 10) * Math.PI; return [Math.sign(Math.cos(t)) * 4.9 * Math.abs(Math.cos(t)) ** 0.75, 3.7 * Math.sin(t)]; }), 0.3, flat(o.roof, [0, top - 0.35, back])); k.sign({ at: [0, top + 1.3, back - 0.2], rot: [0, 180, 180], size: [6.4, 1.6], text: 'SEA DOG', fg: C.cream, font: 'serif' });
      } else { k.box(7.8, 0.4, len + 1.2, flat(o.roof, [0, top, z0])); for (const q of LR) { k.box(0.18, 0.18, len + 1, flat(C.white, [q * 3.7, top + 1.9, z0])); for (let j = 0; j < 6; j++) k.box(0.16, 1.7, 0.16, flat(C.white, [q * 3.7, top + 0.3, z0 - len / 2 + 0.2 + (j * (len + 0.4)) / 5])); } N.parasol(k, [-0.6, top + 0.4, z0 + 1.5], { scale: 0.3, colors: [C.coral, C.cream] }); N.deckChair(k, [1.6, top + 0.4, z0 + 3], { scale: 0.32, rot: 40 }); for (const [x, z] of [[-2.8, -5], [2.8, -5.2], [-2.8, 5], [2.4, -3]]) { k.cyl(0.62, 0.9, flat(C.coral, [x, top + 0.4, z0 + z], { r2: 0.8, sides: 9 })); k.ball(0.95, flat(x > 0 ? '#6f9f63' : '#8fbf74', [x, top + 1.9, z0 + z], { seg: 8 })); } }
      const cx = 2.1, cz = z0 - len * 0.28, cy = top + (o.top === 'garden' ? 0.2 : 1.4); k.cyl(0.42, 3, shiny(C.dark, [cx, cy, cz], { sides: 8 })); k.cone(0.75, 0.6, shiny(C.dark, [cx, cy + 3.2, cz], { sides: 8 })); if (i !== 1 && i < 6) k.group({ at: [cx, cy + 3.4, cz], rot: -o.yaw - 60 + i * 30, scale: [0.9, 1.3, 1] }, () => k.quad([-1.6, 0, 0], [1.6, 0, 0], [1.6, 9, 0], [-1.6, 9, 0], { mat: 'scent', tint: '#ffeedd' }));
      k.cyl(0.2, 9, flat(C.honey, [0, 2.4, h * 0.72], { r2: 0.12, sides: 6 })); k.ball(0.42, { mat: 'lamp', tint: '#ffcf6a', at: [0, 11.6, h * 0.72], seg: 8 });
    });
    if (i < 5) S.washingLine(k, [0, 10.6, h * 0.72], [0.4, top + 3.2, z0 + len / 2 - 0.4], { scale: 0.34, clothes: 4, seed: i + 5 });
    if (i < 5) k.spectator(o.top === 'garden' ? [-2, top + 0.4, z0 - 1] : [1.4, 2.5, h * 0.52], o.yaw > 60 ? 90 : -90, { pose: (['sit', 'wave', 'loaf', 'wave', 'sleep'] as const)[i] });
  });
}

// ------------------------------------------------------------------------------------------------------------- under the pier

/** Dark, wet, and full of people looking at you. */
function below(k: TrackKit): void {
  const { x0, x1, y } = PIER, r = k.rng; strip(k, WALK.pts.slice(1), 0, 5, 'paws', '#6f5a5e'); strip(k, WALK.pts, 5.6, 3, 'seep', '#ffffff', 4); strip(k, WALK.pts, -5.6, 3, 'seep', '#ffffff', 4);
  k.deco(() => {
    // breakwater of old planks along the open sea: the sun comes through it in slices
    for (let x = x0 - 3; x > x1 + 1; x -= r.range(1.5, 2.1)) { if (r.next() < 0.13) { x -= 1.2; continue; } const w = r.range(0.9, 1.4), top = r.range(6.4, 9.4); k.box(w, top + 7, 0.3, { mat: 'gloom', at: [x, -7, 233.2 + r.range(-0.1, 0.1)], rot: [0, 0, r.range(-1.6, 1.6)], uvRot: 90, uvAt: [r.range(0, 9), r.range(0, 9)] }); } for (const h of [-1, 5]) k.box(x0 - x1 - 4, 0.7, 0.4, flat('#46374a', [(x0 + x1) / 2, h, 232.9]));
    // somebody in the gaps, and up in the beams
    const eyes = (at: V3, yaw: number, s: number, tint: Hex): void => k.group({ at, rot: yaw, scale: s }, () => { for (const q of LR) { k.ball(0.5, { mat: 'lamp', tint, at: [q * 0.72, 0, 0], scale: [1, 0.86, 0.3], seg: 10 }); k.ball(0.17, flat(C.dark, [q * 0.68, 0, 0.13], { scale: [0.7, 2, 0.4], seg: 6 })); } });
    for (const [x, h, z, yaw, s, c] of [[51, 7.2, 230.6, 120, 0.8, '#ffe27a'], [30.4, 8, 209, 60, 0.6, '#b8f59a'], [27, 2.6, 232.6, 140, 0.7, '#ffe27a'], [9, 7.6, 229.6, 120, 0.9, '#ffb66a'], [-14, 7.4, 208, 50, 0.7, '#b8f59a'], [-19, 1.8, 232.7, 130, 0.6, '#ffe27a'], [-36, 7.8, 228, 110, 0.8, '#ffe27a'], [-43, 7.4, 209.6, 60, 0.5, '#ffb66a']] as const) eyes([x, h, z], yaw, s, c);
    // weed hangs from the beams, nets from the weed
    for (let i = 0; i < 22; i++) { const x = 58 - i * 4.8 + r.range(-1, 1), q = i & 1, z = q ? r.range(226.6, 231) : r.range(205.4, 210.6); if (!q && x < 20 && x > -26 && i % 3) continue; N.seaweed(k, [x, y - 2.4, z], { h: r.range(8, 16), scale: 0.4, rot: [180, r.range(0, 360), 0], color: i % 3 ? '#4f7f5a' : '#8f8a3c', solid: false }); }
    for (const [x, z] of [[37, 231.4], [2, 231], [-31, 231.2]]) k.cloth([x - 5, 8, z], [x + 5, 7.4, z - 0.4], [x + 4, 2.4, z - 1], [x - 4.4, 3, z - 0.6], { mat: 'net', tint: '#7f9f93', sag: 1.4, wave: 0.4, seg: 8 }); 
    // what the tide leaves
    N.treasureChest(k, [33.4, -5, 206.4], { scale: 0.36, rot: 24, solid: false }); for (const [x, off, kind] of [[52, 10, 'fan'], [47, -9.6, 'spiral'], [21, 9.8, 'clam'], [-9, 10.2, 'fan'], [-27, -9.8, 'spiral'], [-33, 10, 'clam']] as const) { const p = onWalk(x); N.shell(k, [x, p[1] - 1.3, p[2] + off], { kind, scale: 0.42, solid: false }); }
    for (const [x, h, z, rot] of [[62, -0.6, 206.1, 90], [49.6, 0.4, 229.9, 180], [12.4, 0.6, 229.9, 180], [-24.8, 1, 229.9, 180]] as const) N.starfish(k, [x, h, z], { scale: 0.34, rot: [90, rot, 0], solid: false });
    // the tide table
    k.group({ at: [36.9, 0, 229.6], rot: 180 }, () => { k.box(2.4, 8, 0.24, flat(C.cream, [0, -2.6, 0])); for (let j = 0; j < 7; j++) k.box(j % 2 ? 0.7 : 1.2, 0.16, 0.1, flat(C.dark, [-0.5, -1.8 + j, 0.16])); }); k.sign({ at: [36.9, 6.1, 229.4], rot: 180, size: [4.4, 2], text: 'HIGH TIDE:\nSOON', fg: C.cream, bg: C.red, border: C.cream });
  });
  village(k);
  // through the cracks from above: tails, a line, and a boot that has been biting all morning
  k.mover('tails', { solid: false, motion: (t, p, q) => { p.set(0, y - 1.5, 0); q.setFromAxisAngle(SIDE, Math.sin(t * 2.3) * 0.16); p.z = 215.4; }, build: () => { for (const [x, z, c, c2] of [[24, 0, '#e8954a', '#b9622f'], [20.8, 0.8, '#4d4658', '#4d4658'], [-15, 1, '#f4efe6', '#b9aa9a'], [-18, 0.2, '#9aa3b8', '#6b7390']] as const) for (let j = 0; j < 5; j++) { const f = (u: number): V3 => [x + Math.sin(u * 3.4) * 0.7, -u * 3.5, z + Math.sin(u * 2) * 0.4]; k.tube([f(j / 5), f((j + 0.5) / 5), f((j + 1) / 5)], 0.36 - j * 0.03, flat(j & 1 ? c2 : c, [0, 0, 0], { sides: 7 })); } } });
  k.mover('boot', { solid: false, motion: (t, p, q) => { p.set(46, y - 1.5, 226.6); q.setFromAxisAngle(UP, Math.sin(t * 0.8) * 0.9).multiply(new Quaternion().setFromAxisAngle(SIDE, Math.sin(t * 1.1) * 0.05)); }, build: () => { k.tube([[0, 0, 0], [0, -4.4, 0]], 0.04, flat(C.cream, [0, 0, 0], { sides: 3, straight: true })); k.torus(0.3, 0.07, shiny(C.steel, [0, -4.6, 0], { rot: [90, 0, 0], arc: 260, seg: 9, sides: 4 })); k.cyl(0.75, 1.9, shiny('#7a4a34', [0, -6.6, 0], { r2: 0.82, sides: 9 })); k.ball(0.8, shiny('#7a4a34', [0, -6.6, 0.7], { scale: [0.95, 0.75, 1.6], seg: 10 })); k.cyl(0.84, 0.3, flat(C.honey, [0, -4.9, 0], { sides: 9 })); } });
}

/** They live here. They have a town hall. */
function village(k: TrackKit): void {
  const place = (x: number, off: number): V3 => { const p = onWalk(x); return [x, p[1] - 0.5 - Math.max(0, Math.abs(off) - 8.4) * 0.62, p[2] + off]; };
  k.deco(() => {
    for (const [x, off, h, r, tint, roof, rot] of [[14.6, 10.4, 2.6, 1.3, C.red, 'can', -160], [11.4, 11.6, 3.8, 1.5, C.rope, 'cone', -170], [7.8, 10.6, 2.2, 1.2, C.teal, 'can', 170], [-28.6, 10.4, 3, 1.4, C.coral, 'cone', -160], [-32.2, 11, 2.2, 1.2, C.blue, 'can', 170]] as const) k.group({ at: place(x, off), rot }, () => { // tins with a door in them
      k.cyl(r, h, shiny(tint, [0, 0, 0], { sides: 14 })); k.cyl(r * 1.05, 0.2, shiny(C.steel, [0, h * 0.94, 0], { sides: 14 })); k.cyl(r * 1.02, h * 0.3, flat(C.cream, [0, h * 0.36, 0], { sides: 14 })); if (roof === 'cone') k.cone(r * 1.5, r * 1.3, flat('#8a5a4a', [0, h, 0], { sides: 9 })); else k.cyl(r * 0.96, 0.12, shiny(C.steel, [0, h + r * 0.55, -r * 0.75], { rot: [-58, 0, 0], sides: 14 })); k.box(0.7, 1.1, 0.2, flat(C.dark, [0, 0, r * 0.96])); k.box(0.5, 0.5, 0.2, { mat: 'lamp', tint: '#ffcf80', at: [r * 0.55, h * 0.62, r * 0.82], rot: 32 }); });
    k.sign({ at: [11.4, 2.7, onWalk(11.4)[2] + 9.4], rot: -170, size: [2.6, 0.9], text: 'TOWN HALL', fg: C.dark, bg: C.cream });
  });
  // market day: they hop
  for (const [x, ph] of [[10, 0], [-30, 1.4]] as const) { const at = place(x, 9.4); k.mover('fans', { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t + ph, 1.9); p.set(at[0], at[1] + (u < 1 ? Math.abs(Math.sin(u * Math.PI * 2)) * 0.5 : 0), at[2]); q.setFromAxisAngle(UP, Math.PI); }, build: () => { for (const [dx, dz, s, c] of [[-3, 0, 0.3, '#f2543a'], [-0.4, 0.5, 0.24, '#e8743c'], [2.4, 0.1, 0.3, '#e8559a'], [4.4, 0.4, 0.2, '#f2543a']] as const) crab(k, [dx, 0.35, dz], { scale: s, color: c }); k.box(0.1, 2.2, 0.1, flat(C.wood, [-0.4, 0.4, 0.2])); k.box(2.4, 1, 0.1, flat(C.cream, [-0.4, 2.4, 0.2])); k.sign({ at: [-0.4, 2.9, 0.28], size: [2.3, 0.9], text: ph ? 'LEFT! LEFT!' : 'GO SIDEWAYS', fg: C.red }); } }); }
}

