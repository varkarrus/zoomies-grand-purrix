// FISHBONE HARBOR, the container yard: who ships what, who looks into your suitcase, and the box that must stay shut.
import { Quaternion, Vector3 } from 'three';
import { lerp, mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { puss, walker } from './harbor_cast.ts';
import { ARROW, C, ease, flat, ghost, hoop, lay, shiny, strip, words } from './harbor_paint.ts';
import { PALLET, RISE, STACKS, STEP, YARD } from './harbor_shore.ts';
import { gull } from './harbor_small.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0), RAD = Math.PI / 180, G0 = 0.135;
const RED: Hex = '#c8473c', INK: Hex = '#2c4a72';

export function dressYard(k: TrackKit): void {
  customs(k); cargo(k); ground(k); beast(k); hands(k); corners(k);
}

/** Everybody has something to declare. */
function customs(k: TrackKit): void {
  const x = -58.6; k.deco(() => {
    for (const z of [209.2, 226.9]) { for (let i = 0; i < 6; i++) k.cyl(0.62, 1.7, flat(i & 1 ? C.white : C.red, [x, i * 1.7, z], { sides: 9 })); k.ball(0.8, { mat: 'lamp', tint: z > 220 ? '#8fe08a' : '#ff8a6a', at: [x, 10.8, z], seg: 9 }); }
    k.box(0.9, 3, 19.6, flat(C.navy, [x, 6.9, 218.05])); for (const h of [6.7, 9.7]) k.box(1.2, 0.4, 20, flat(C.rope, [x, h, 218.05]));
    // the barrier, up since 1953
    k.group({ at: [x + 0.5, 1.2, 227.6], rot: [0, 0, 0] }, () => { k.box(1.2, 2.4, 1.2, flat(C.navy, [0, -1.2, 0])); k.group({ rot: [16, 0, 0] }, () => { for (let i = 0; i < 6; i++) k.box(0.42, 1.7, 0.42, flat(i & 1 ? C.red : C.white, [0, i * 1.7 - 0.6, 0])); k.box(1, 1.5, 1.1, flat(C.iron, [0, -1.9, 0])); }); });
    k.sign({ at: [-58.05, 8.45, 218.05], rot: 90, size: [15.6, 2.4], text: 'PAWSPORT CONTROL', fg: C.cream }); k.sign({ at: [-59.15, 8.45, 218.05], rot: -90, size: [15.6, 2.1], text: 'YOU MAY NOW LICK IT OFF', fg: C.cream });
    k.group({ at: [-63.4, 0, 230.2], rot: 118 }, () => { // the booth
      k.box(5.4, 7.6, 4.6, { mat: 'plank', tint: '#9fd8cf', at: [0, 0, -2.4], world: true }); k.box(4.2, 3.7, 0.3, flat(C.white, [0, 3, -0.05])); k.box(3.5, 3.1, 0.36, flat('#4a4460', [0, 3.3, -0.03])); k.box(5, 0.3, 1.8, flat(C.wood, [0, 2.8, 0.5])); k.cyl(4.3, 2, { ...flat(C.red, [0, 7.6, -2.4], { r2: 0.3, sides: 4, rot: 45 }) }); k.box(5.9, 0.4, 5.1, flat(C.white, [0, 7.4, -2.4]));
      puss(k, [-0.4, 1.5, 0.05], { scale: [0.52, 0.52, 0.3], fur: '#b7a7b4', pale: '#f4ece8', dark: '#6b5c70', coat: C.navy, hat: 'captain', eyes: 'shut' }); k.box(1.3, 0.22, 0.9, flat(C.red, [1.5, 3.1, 0.8], { rot: 14 })); k.sign({ at: [0, 6.2, 0.2], size: [4.6, 0.9], text: 'ANYTHING TO DECLARE?', fg: C.cream, bg: C.navy }); for (let i = 0; i < 5; i++) k.box(1, 0.16, 0.8, flat([C.red, C.teal, C.navy, C.rope, C.coral][i], [-1.9, 3.1 + i * 0.17, 0.8], { rot: i * 9 }));
    });
    k.sign({ at: [-55.9, 3.6, 227.6], rot: 96, size: [3.4, 3.6], text: 'NAPS\nCREAM\nREGRETS', fg: C.dark, bg: C.cream, border: C.red, font: 'hand' }); k.box(0.3, 3.4, 0.3, flat(C.white, [-56.1, 0, 227.6]));
  });
  S.suitcase(k, [-57.2, 0, 229.6], { n: 3, scale: 0.36, rot: 80, solid: false }); S.suitcase(k, [-66.8, 0, 228.6], { n: 2, scale: 0.36, rot: 30, solid: false }); k.spectator([-55.4, 0, 230], 100, { pose: 'sit', coat: 8 });
  // stamp, stamp, stamp: his paw knows the way without him
  let at: V3 = [0, 0, 0]; k.group({ at: [-63.4, 0, 230.2], rot: 118 }, () => { at = k.toWorld([1.5, 0, 0.8]); }); k.mover('stamp', { solid: false, motion: (t, p, q) => { const u = mod(t, 1.5) / 1.5; p.set(at[0], 3.35 + (u < 0.16 ? 1.5 * (1 - u / 0.16) : u < 0.3 ? 0 : 1.5 * ease(0.3, 0.8, u)), at[2]); q.setFromAxisAngle(UP, 118 * RAD); }, build: () => { k.cyl(0.42, 0.34, flat(C.red, [0, 0, 0], { sides: 9 })); k.cyl(0.16, 0.8, flat(C.wood, [0, 0.3, 0], { sides: 6 })); k.ball(0.42, flat(C.cream, [0, 1.2, 0], { seg: 8 })); k.tube([[0, 1.3, 0], [-0.4, 1.5, -0.7], [-1.1, 1.2, -1.5]], 0.36, flat(C.navy, [0, 0, 0], { sides: 6 })); } });
}

/** One wall of boxes along the road, and what is written on it. */
function cargo(k: TrackKit): void {
  const put = (text: string, x: number, y: number, z: number, rot: number, w: number, h: number, fg: Hex, font?: 'display' | 'hand' | 'serif' | 'brush'): void => { k.sign({ at: [x, y, z], rot, size: [w, h], text, fg, font }); }; const row = 233.12, X = [-64, -87, -110, -133, -156];
  put('CATARGO', X[0] + 2, 4.9, row, 180, 15.5, 4.2, RED); k.sign({ at: [X[0] - 8.2, 4.9, row], rot: 180, size: [3.8, 3.4], icon: 'fish', fg: RED });
  put('NOT FISH', X[0], 14.2, row, 180, 17, 5, '#fff0d6'); put('PURRCEL SERVICE', X[1], 5.8, row, 180, 18, 3, '#fff0d6'); put('WE BRING IT. YOU SIT IN IT', X[1], 2.9, row, 180, 17, 1.3, '#ffd9a8'); put('NINE LIVES LINES', X[1], 15.4, row, 180, 18.6, 3.2, '#fff0d6'); put('(SIX LEFT)', X[1], 11.9, row, 180, 8, 1.7, '#cfe8dc');
  put('HAIRBALLS', X[2], 6, row, 180, 14.4, 3.2, INK); put('ASSORTED', X[2], 2.8, row, 180, 8, 1.7, INK); put('CARDBOARD BOXES', X[2], 15.4, row, 180, 18.4, 3, INK); put('(EMPTY. PERFECT)', X[2], 12, row, 180, 13, 1.9, INK);
  put('THINGS PUSHED', X[3], 6.4, row, 180, 15.4, 2.7, '#fff0d6'); put('OFF TABLES', X[3], 3.2, row, 180, 11.6, 2.5, '#fff0d6'); put('SUNBEAMS', X[3], 15.6, row, 180, 15, 3.6, '#ffe27a'); put('STORE ON FLOOR', X[3], 12, row, 180, 11.5, 1.7, '#cfe0ea'); k.sign({ at: [X[3] + 9, 15.6, row], rot: 180, size: [2.6, 2.6], icon: 'star', fg: '#ffe27a' });
  put('MICE', X[4] + 2, 5.8, row, 180, 9, 3.6, '#fff0d6'); put('(CLOCKWORK)', X[4] + 2, 2.6, row, 180, 10, 1.7, '#cfe8dc'); put('FRAGILE EGO', X[4], 14.2, row, 180, 17, 3.8, RED);
  const [cx, , cz] = STACKS.c, f = cz + 4.42; put('TOM CAT FREIGHT', cx, 6, f, 0, 18, 2.8, '#fff0d6'); put('SLOWLY, WITH A LOOK', cx, 3, f, 0, 13, 1.5, '#ffd9b8'); put('HEAVY (CAT INSIDE)', cx, 11.8, f, 0, 17, 2.4, '#fff0d6'); // the third stack, seen from the bend
  put('ONE (1) SOCK', STACKS.b[0] + 1, 7.4, 209, 0, 12, 1.9, '#e8f0f6');
}

function ground(k: TrackKit): void {
  strip(k, STEP.pts, 0, 5, 'paws', '#a08a84'); strip(k, YARD.pts, 0, 5, 'paws', '#a08a84'); strip(k, RISE.pts.slice(0, 11), 0, 5, 'paws', '#a08a84');
  const skid = (pts: V3[], off: number, w: number): void => { k.sweep(pts.map(([x, y, z]) => ({ p: [x, y + 0.03, z] as V3 })), [[off - w, 0], [off + w, 0]], { mat: 'mark', tint: '#93858c', solid: false, step: 3 }); }; const Y = YARD.pts.map((b) => b.p); // somebody took the bend late, somebody took it later
  skid(Y.slice(1, 8), -2.2, 0.2); skid(Y.slice(1, 8), -0.9, 0.2); skid(Y.slice(3, 9), -5.4, 0.17); skid(Y.slice(3, 9), -4.3, 0.17);
  k.deco(() => { k.box(1.5, 0.08, 15.4, { mat: 'warn', at: [-114, 6.1, 218] }); }); lay(k, ARROW(6, 9), [-104.5, 6.135, 218], -90, RED); words(k, 'TAIL OK?', [-143, G0, 218], -90, [13, 5.4], RED);
  lay(k, ARROW(4.6, 8.4), [-163.4, G0, 211.6], -127, '#fff6e4'); lay(k, ARROW(4.6, 8.4), [-176.6, G0, 203.4], -106, '#fff6e4');
  // where the sun gets in: every cat in the harbour has worn this place smooth
  k.group({ at: [-211.4, 6.72, 202], rot: [0, 0, -20.4] }, () => { hoop(k, 0, 3.4, [0, 0, 0], '#ffd98a'); hoop(k, 3.7, 4.4, [0, 0.01, 0], '#f0a040'); words(k, 'LAST WARM SPOT', [6.8, 0.01, 0], -90, [13.6, 3.2], RED); });
  // bays along the water, numbered by somebody who was interrupted
  k.deco(() => { for (let i = 0; i < 6; i++) k.box(0.4, 0.05, 13, flat('#ece4ea', [-116 - i * 7, 0, 176.6])); }); (['7', '8', '9', 'LIVES', 'NAP'] as const).forEach((t, i) => words(k, t, [-119.5 - i * 7, 0.09, 172.8], 180, [t.length > 1 ? 5.6 : 3, 2.8], '#ece4ea'));
}

/** Every cat knows what is in there. The chains are not for show. */
function beast(k: TrackKit): void {
  const at: V3 = [-178.9, 2.45 + 9.4, 224.8], yaw = 53.13 * RAD, Q = new Quaternion().setFromAxisAngle(UP, yaw), e = new Quaternion(), ax = new Vector3(0, 0, 1);
  const fit = (t: number): number => { const u = mod(t, 5.2); return u < 1.5 ? Math.sin((u / 1.5) * Math.PI) : u > 2.3 && u < 2.7 ? 0.7 : 0; }; // it wakes, it throws itself against the door, it waits
  k.mover('beast', { solid: false, motion: (t, p, q) => { const f = fit(t); p.set(at[0], at[1] + Math.abs(Math.sin(t * 23)) * 0.34 * f, at[2]); q.copy(Q).multiply(e.setFromAxisAngle(ax, Math.sin(t * 31) * 0.02 * f)); }, build: () => {
    const v: Hex = '#7a5a8c'; k.box(8.7, 9.2, 21.7, { mat: 'box', tint: v, at: [0, 0.1, 0], top: 'box' }); for (const q of LR) { for (const g of LR) k.box(0.7, 9.4, 0.7, flat('#5d4470', [q * 4.2, 0, g * 10.65])); for (const y of [0, 8.8]) k.box(0.6, 0.6, 22, flat('#5d4470', [q * 4.25, y, 0])); } for (const g of LR) for (const y of [0, 8.8]) k.box(9, 0.6, 0.6, flat('#5d4470', [0, y, g * 10.7]));
    k.box(0.1, 1.2, 21, { mat: 'warn', at: [4.4, 7.3, 0] }); k.box(0.1, 1.2, 21, { mat: 'warn', at: [4.4, 0.8, 0] }); k.sign({ at: [4.5, 5.4, 1.4], rot: 90, size: [13, 2.9], text: 'DANGER', fg: '#ffe27a' }); k.sign({ at: [4.5, 3, 1.4], rot: 90, size: [16, 1.7], text: 'VACUUM CLEANER', fg: C.cream });
    // chains, crossed; a padlock the size of a cat
    const link = (a: V3, b: V3): void => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.86); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, dy = b[1] - a[1], dz = b[2] - a[2]; k.torus(0.5, 0.15, shiny(C.steel, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], { seg: 7, sides: 4, rot: [(-Math.atan2(dy, dz) / RAD), 0, i & 1 ? 90 : 0], scale: [0.72, 1, 1.12] })); } };
    link([4.8, 9.2, -10], [4.8, 0.4, -4.4]); link([4.8, 9.2, -4.4], [4.8, 0.4, -10]); k.box(0.8, 1.7, 2, shiny(C.rope, [5, 3.9, -7.2])); k.torus(0.66, 0.2, shiny(C.steel, [5, 5.6, -7.2], { rot: [0, 0, 90], seg: 12, sides: 5 }));
    k.cyl(0.7, 0.3, flat(C.dark, [2, 9.4, 8.6], { sides: 9 })); k.ball(0.8, { mat: 'lamp', tint: '#ffa63f', at: [2, 10.1, 8.6], seg: 9 }); k.cyl(1.5, 0.5, flat(C.dark, [1.6, 9.2, -6.8], { sides: 12 })); // the hatch it has got open
    const hose = (t: number): V3 => { const a = Math.PI * t; return [1.6 + 2.3 * (1 - Math.cos(a)), 9.6 + 3.3 * Math.sin(a), -6.8]; }; for (let i = 0; i < 13; i++) { const p = hose(i / 13), n = hose((i + 1) / 13); k.tube([p, n], i & 1 ? 0.86 : 0.7, flat(i & 1 ? '#54506a' : '#3c3650', [0, 0, 0], { sides: 9 })); }
  } });
  // and the part of it that is already out: it looks left, it looks right, it breathes in
  const joint = new Vector3(6.2, 9.7, -6.8).applyAxisAngle(UP, yaw), e2 = new Quaternion(); k.mover('nozzle', { solid: false, motion: (t, p, q) => { p.set(at[0] + joint.x, at[1] + joint.y, at[2] + joint.z); q.copy(Q).multiply(e.setFromAxisAngle(ax, 0.16 + Math.sin(t * 0.9) * 0.13)).multiply(e2.setFromAxisAngle(new Vector3(1, 0, 0), Math.sin(t * 0.63) * 0.34 + Math.sin(t * 2.9) * 0.05)); }, build: () => {
    k.ball(0.95, flat('#54506a', [0, 0, 0], { seg: 10 })); for (let i = 0; i < 5; i++) k.cyl(i & 1 ? 0.7 : 0.86, 0.8, flat(i & 1 ? '#3c3650' : '#54506a', [0, -0.9 - i * 0.8, 0], { sides: 9 })); k.cyl(0.42, 5, shiny(C.steel, [0, -9, 0], { sides: 9 })); k.cyl(0.6, 0.8, shiny(C.red, [0, -6.2, 0], { sides: 9 })); k.box(1.9, 1.1, 5, shiny(C.red, [0.3, -10, 0], { round: 0.35 })); k.box(1.5, 0.5, 4.5, flat(C.dark, [0.3, -10.4, 0])); for (let i = 0; i < 6; i++) k.box(1.2, 0.5, 0.18, flat(C.cream, [0.3, -10.8, -2 + i * 0.8]));
  } });
  k.light([at[0] + 7, at[1] + 9, at[2] - 4], '#ff9a4a', { radius: 17, intensity: 1, flicker: 'pulse' });
  // the plug. The socket. A gap of one paw
  k.group({ at: [-176.05, 2.45, 220.95], rot: 143.13 }, () => { k.deco(() => { k.box(2, 2.2, 0.3, flat(C.cream, [9.2, 1.4, 0])); k.box(1.3, 1.3, 0.2, flat(C.white, [9.2, 1.7, 0.2])); for (const q of LR) k.box(0.2, 0.42, 0.1, flat(C.dark, [9.2 + q * 0.27, 2.1, 0.34])); k.sign({ at: [9.2, 4.6, 0.1], size: [3.2, 1.6], text: 'DO NOT', fg: C.cream, bg: C.red }); k.tube([[8.4, 9.5, 0.5], [8, 7.4, 0.9], [8.2, 5.6, 0.7], [7.6, 4.2, 0.9]], 0.16, flat(C.dark, [0, 0, 0], { sides: 5 })); }); });
  let plug: V3 = at; k.group({ at: [-176.05, 2.45, 220.95], rot: 143.13 }, () => { plug = k.toWorld([7.6, 4.2, 0.9]); }); k.mover('plug', { solid: false, motion: (t, p, q) => { p.set(...plug); q.setFromAxisAngle(UP, 143.13 * RAD).multiply(e.setFromAxisAngle(ax, Math.sin(t * 1.7) * 0.22)); }, build: () => { k.tube([[0, 0, 0], [0, -0.9, 0]], 0.15, flat(C.dark, [0, 0, 0], { sides: 5, straight: true })); k.cyl(0.42, 0.8, flat(C.white, [0, -1.7, 0], { r2: 0.3, sides: 8 })); for (const q of LR) k.box(0.13, 0.55, 0.1, shiny(C.rope, [q * 0.2, -2.2, 0])); } });
}

/** Up on the boxes: work is being carried. */
function hands(k: TrackKit): void {
  const T = 52, a = -72, b = -148, q0 = -90; k.mover('plank', { solid: false, motion: (t, p, q) => { const u = mod(t + 4, T); let x: number, yaw: number; if (u < 23) { x = lerp(a, b, u / 23); yaw = q0; } else if (u < 26) { x = b; yaw = q0 - 180 * ease(23, 26, u); } else if (u < 49) { x = lerp(b, a, (u - 26) / 23); yaw = q0 - 180; } else { x = a; yaw = q0 - 180 - 180 * ease(49, 52, u); } p.set(x, 18.8 + Math.abs(Math.sin(t * 5.2)) * 0.16, 235.8); q.setFromAxisAngle(UP, yaw * RAD); }, build: () => {
    walker(k, [0, 0, 5.6], { fur: '#e8954a', hat: 'helmet', scale: 0.62, stride: 1 }); walker(k, [0, 0, -6], { fur: '#4d4658', pale: '#c9bfd2', dark: '#2f2a3c', hat: 'helmet', hatColor: C.white, scale: 0.62, stride: -1, eyes: 'shut' }); k.box(1.5, 0.34, 16.6, flat(C.honey, [0, 4, -1]));
    puss(k, [0, 4.3, -0.8], { fur: '#f4efe6', pale: '#ffffff', dark: '#b9aa9a', scale: [0.46, 0.4, 0.46], eyes: 'shut', rot: 90 }); // he is supervising
  } });
  // the bird on the crane is one as well
  k.group({ at: [PALLET[0] + 7, 39.4, 175.6], rot: 60 }, () => k.deco(() => { const w: Hex = '#fbf6f2', g: Hex = '#5a5670'; k.cyl(0.16, 4.4, flat(g, [0, 0, 0], { sides: 5 })); k.tube([[0.5, 4.4, 0], [0.9, 2.8, 0.7], [0.3, 2.4, -0.5]], 0.15, flat(g, [0, 0, 0], { sides: 5 })); k.ball(1.7, flat(w, [0, 5.4, -0.2], { scale: [0.8, 0.78, 1.35], seg: 12 })); k.ball(1.1, flat(g, [0, 5.3, -2.3], { scale: [0.8, 0.8, 1.1], rot: [24, 0, 0], seg: 8 })); k.tube([[0, 6, 1.4], [0, 7.6, 2.4], [0, 9.2, 1.6], [0, 10.4, 2.2]], (t) => 0.5 - 0.2 * t, flat(w, [0, 0, 0], { sides: 7 })); k.ball(0.62, flat(w, [0, 10.7, 2.4], { seg: 9 })); k.ball(0.42, flat(C.red, [0, 11.1, 2.2], { scale: [1, 0.6, 1], seg: 7 })); k.cone(0.26, 2.3, flat(C.honey, [0, 10.6, 2.8], { rot: [96, 0, 0], sides: 6 })); for (const q of LR) k.ball(0.13, flat(C.dark, [q * 0.5, 10.8, 2.75], { seg: 5 })); }));
  k.sign({ at: [PALLET[0] + 7.2, 31.6, 177], rot: 90, size: [8.6, 5], text: 'ALSO\nA CRANE', fg: C.dark, bg: C.cream, border: C.red }); for (const z of [174, 180]) k.box(0.2, 2.6, 0.2, flat(C.dark, [PALLET[0] + 7, 33.8, z], ghost));
  // somebody is asleep in the load; the load goes on
  k.spectator([-63.4, 4.75, 208.2], 60, { pose: 'loaf', coat: 7 }); k.spectator([-98, 18.9, 236], 160, { pose: 'wave' }); k.spectator([-160, 18.9, 184], 60, { pose: 'sit', coat: 11 });
}

/** Clutter where nobody runs. */
function corners(k: TrackKit): void {
  S.cableDrum(k, [-66, 0, 198], { scale: 0.42, solid: false }); S.cableDrum(k, [-113, 0, 206.4], { scale: 0.42, rot: 40, solid: false }); S.barrel(k, [-88, 0, 196.4], { kind: 'oil', color: C.teal, scale: 0.44, solid: false }); S.barrel(k, [-90.8, 0, 197], { kind: 'oil', color: C.red, scale: 0.44, solid: false }); S.pallet(k, [-81, 0, 196], { n: 4, scale: 0.42, rot: 8, solid: false });
  for (const [x, z, s] of [[-146.6, 230.4, 0.5], [-149, 230.8, 0.36], [-120, 230.9, 0.42]] as const) k.group({ at: [x, 0, z], rot: x * 7 }, () => { k.box(9 * s, 7.4 * s, 8 * s, { mat: 'paint', tint: '#d9a56a', at: [0, 0, 0], solid: false }); k.deco(() => { k.box(9.1 * s, 7.5 * s, 1.3 * s, flat('#efd0a0', [0, 0, 0])); for (const q of LR) { k.box(9 * s, 0.12, 3 * s, flat('#e2b27a', [0, 7.5 * s, q * 5.2 * s], { rot: [q * 24, 0, 0] })); k.sign({ at: [q * 1.7 * s, 4.6 * s, -4.06 * s], rot: 180, size: [q > 0 ? 0.1 : 6.4 * s, 3.4 * s], text: 'EXPENSIVE\nTOY', fg: '#8a4a34', font: 'brush' }); } }); }); k.spectator([-146.6, 3.7, 230.4], 150, { pose: 'loaf', coat: 4 }); // the box was delivered; the contents were thrown away
  S.streetLamp(k, [-118.4, 0, 231.2], { style: 'swan', scale: 0.36, rot: 180, solid: false, light: false }); S.streetLamp(k, [-164.8, 2.45, 238], { scale: 0.36, solid: false, light: false });
  S.stringLights(k, [-53.4, 11.4, 231.6], [-58.6, 10.8, 226.9], { scale: 0.36, light: false }); S.toolBox(k, [-168, 2.45, 231.4], { scale: 0.42, rot: 30, solid: false }); gull(k, [-151, 14.3, 194.4], { rot: 100, seed: 3 }); gull(k, [-184.6, 21.3, 219.6], { rot: 130, seed: 6 });
  // the ramp to the hall: posts with lamps, and a last word of advice
  k.deco(() => { for (const [x, y] of [[-205, 5.9]] as const) for (const q of LR) { k.box(0.5, 4.6, 0.5, flat(C.navy, [x, y, 202 + q * 9.3])); k.ball(0.7, { mat: 'lamp', tint: '#bfe9ff', at: [x, y + 5, 202 + q * 9.3], seg: 9 }); } });
  k.group({ at: [-228.6, 12.4, 212], rot: 78 }, () => k.deco(() => { for (const q of LR) k.box(0.4, 3.6, 0.4, flat(C.white, [q * 2.6, -0.6, 0])); k.sign({ at: [0, 4.2, 0.24], size: [7, 3.4], text: 'NO LICKING\nTHE WALLS', fg: C.cream, bg: C.red, border: C.cream }); }))
}
