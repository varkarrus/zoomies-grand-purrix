// FISHBONE HARBOR, FROSTY PAWS ICE & FISH from closer by: what is frozen into the walls, who works here, and what they do to pass the time.
import { Quaternion, Vector3 } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { arm, puss } from './harbor_cast.ts';
import { C, ease, flat, hoop, shiny, words } from './harbor_paint.ts';
import { BELT, HALL, bendYaw, onBend } from './harbor_works.ts';
import { icicles } from './harbor_small.ts';

const LR = [-1, 1] as const, UP = new Vector3(0, 1, 0), F = HALL.y;
const RED: Hex = '#c8473c', INK: Hex = '#2c5a86', FROZEN: Hex = '#5aa7d2';

export function dressHall(k: TrackKit): void {
  k.mat('frost', { color: '#c9f0fd', shade: 'glass', alpha: 0.3, ink: 0.7, glsl: 'float s = fract((uv.x + uv.y)*.085); alpha += .42*step(s, .09) + .3*step(abs(s - .16), .022); alpha += .4*smoothstep(.70, .80, noise(uv*.55 + 3.));' });
  facade(k); floor(k); frozen(k); line(k); stamped(k); shop(k); landing(k); overhead(k);
}

// ------------------------------------------------------------------------------------------------------------------ outside

/** The wall one runs toward for ten seconds. Local x runs to the right of whoever comes up the ramp. */
function facade(k: TrackKit): void {
  const on = (z: number, y: number, fn: () => void): void => k.group({ at: [HALL.x0 + 0.72, y, z], rot: 90 }, () => k.deco(fn));
  on(202, 0, () => { k.box(19.6, 3.3, 0.3, flat(C.cream, [0, 23.4, 0])); k.sign({ at: [0, 25.05, 0.2], size: [18.6, 2.9], text: 'CLOSE THE DOOR.\nWERE YOU BORN IN A BOX?', fg: RED }); k.box(48, 0.8, 1.9, { mat: 'white', at: [-4, 33.9, 1.1], round: 0.35 }); });
  icicles(k, [HALL.x0 + 2, 27, 206], { len: 46, h: 2.6, scale: 1, rot: 90 }); icicles(k, [HALL.x0 + 1.6, 21.9, 202], { len: 44, h: 5, scale: 0.42, rot: 90 });
  // the thermometer: they had to add a piece at the bottom
  on(222.6, 13.2, () => { k.box(5, 12.6, 0.4, flat(C.white, [0, 0, 0], { round: 0.5 })); k.box(4.4, 12, 0.3, flat(C.cream, [0, 0.3, 0.14])); k.cyl(0.44, 9.4, flat('#ffffff', [1, 1.9, 0.5], { sides: 9 })); k.ball(1, shiny(C.red, [1, 1.7, 0.5], { seg: 11, scale: [1, 1, 0.6] })); k.box(0.5, 0.9, 0.5, flat(C.red, [1, 2.4, 0.75])); for (let i = 0; i < 9; i++) k.box(i % 4 ? 0.5 : 0.9, 0.12, 0.1, flat(C.dark, [0, 3.2 + i, 0.32])); k.sign({ at: [-1.2, 11.2, 0.34], size: [1.7, 1.2], text: '+9', fg: C.dark }); k.sign({ at: [-1.2, 7.2, 0.34], size: [1.2, 1.2], text: '0', fg: C.dark }); k.sign({ at: [-1, 3.2, 0.34], size: [2.3, 1.7], text: '-9\nLIVES', fg: RED }); });
  on(189.2, 13.2, () => { k.box(4.6, 5.4, 0.2, flat('#ffe9b8', [0, 0, 0], { rot: [0, 0, 3] })); k.sign({ at: [0.02, 2.8, 0.14], rot: [0, 0, 3], size: [4.2, 4.6], text: 'NOW\nHIRING:\nWARM\nCATS', fg: C.dark, font: 'hand' }); });
  // pipes that have not been defrosted since they were put there; fans that see to it
  S.pipeRun(k, [[-242.6, 33.4, 236.6], [-242.6, 25, 236.6], [-242.6, 25, 229], [-242.6, 12, 229]], { r: 0.8, color: '#8fb8cc', color2: C.rope, solid: false }); S.pipeRun(k, [[-242.8, 33.4, 176], [-242.8, 17, 176], [-242.8, 17, 169], [-242.8, 6, 169]], { r: 0.7, color: '#8fb8cc', color2: C.rope, solid: false }); icicles(k, [-242.6, 24.3, 232.8], { len: 16, h: 5, scale: 0.42, rot: 90 }); S.valveWheel(k, [-241.6, 12, 233.6], { scale: 0.4, rot: 90, solid: false });
  for (const [z, y] of [[163, 25], [235, 18]] as const) { on(z, y, () => { k.torus(3, 0.55, shiny('#6f93a8', [0, 0, 0.5], { rot: [90, 0, 0], seg: 20, sides: 6 })); k.cyl(2.9, 0.1, flat('#2c3f58', [0, 0, 0.1], { rot: [90, 0, 0], sides: 18 })); for (const a of [0, 90]) k.box(6, 0.24, 0.24, shiny(C.rope, [0, 0, 1.1], { rot: [0, 0, a + 45] })); }); k.mover('fan', { solid: false, motion: (t, p, q) => { p.set(HALL.x0 + 1.3, y, z); q.setFromAxisAngle(UP, Math.PI / 2).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), t * (z > 200 ? 5.2 : -4.1))); }, build: () => { for (let i = 0; i < 5; i++) k.group({ rot: [0, 0, i * 72] }, () => k.extrude([[-0.3, 0.3], [0.3, 0.3], [1.3, 2.1], [0.6, 2.7], [-0.5, 2.5]], 0.16, shiny('#cfe6ef', [0, 0, 0]))); k.ball(0.6, shiny(C.red, [0, 0, 0.1], { seg: 8 })); } }); }
  // the trade mark turns above it all: one cube, one fish, one regret
  k.deco(() => { k.cyl(3.2, 0.8, shiny(C.red, [-239.4, 34.6, 206], { sides: 18 })); for (const z of [203, 209]) k.box(4, 0.7, 0.7, flat(C.iron, [-241.6, 34.2, z])); }); k.mover('cube', { solid: false, motion: (t, p, q) => { p.set(-239.4, 35.5, 206); q.setFromAxisAngle(UP, t * 0.6); }, build: () => { surprised(k, [0, 4.4, 0], 1, 1); for (const q of LR) for (const g of LR) for (const [x, y, z, w, h, d] of [[q * 4.2, 0, g * 4.2, 0.5, 9, 0.5], [0, q > 0 ? 8.6 : 0, g * 4.2, 8.6, 0.5, 0.5], [g * 4.2, q > 0 ? 8.6 : 0, 0, 0.5, 0.5, 8.6]] as const) k.box(w, h, d, { mat: 'iceBlock', at: [x, y, z] }); k.box(8.2, 8.6, 8.2, { mat: 'frost', at: [0, 0.2, 0] }); } });
  // the mat: last warning before the ice
  k.deco(() => { k.box(6.6, 0.12, 13, flat('#c8473c', [-238.2, HALL.y + 0.04, 202])); k.box(5.8, 0.12, 12.2, flat('#8a5140', [-238.2, HALL.y + 0.06, 202])); }); words(k, 'SLIPPERS\nADVISED', [-238.2, HALL.y + 0.2, 202], -90, [10.6, 5], C.cream);
}

/** A fish who had other plans. Side view, both eyes on you. */
function surprised(k: TrackKit, at: V3, s: number, deep: number, tint: Hex = '#ef7430'): void {
  k.group({ at, scale: [s, s, s * deep] }, () => { k.ball(1.9, flat(tint, [0, 0, 0], { scale: [1.35, 1, 0.55], seg: 12 })); k.extrude([[-2.1, 0], [-3.9, 1.7], [-3.4, 0], [-3.9, -1.7]], 0.4, flat(tint, [0, 0, 0])); k.extrude([[-0.9, 1.6], [0.9, 1.75], [0.2, 2.8], [-1.1, 2.6]], 0.3, flat('#c9603a', [0, 0, 0])); k.torus(0.5, 0.2, flat('#c9603a', [2.55, -0.4, 0.1], { rot: [90, 60, 0], seg: 10, sides: 5 })); for (const [x, y] of [[0.7, 0.62], [1.85, 0.72]] as const) { k.ball(0.62, flat(C.white, [x, y, 0.72], { scale: [1, 1.1, 0.6], seg: 10 })); k.ball(0.2, flat(C.dark, [x + 0.08, y, 1.08], { seg: 6 })); } k.tube([[-0.5, 0.9, 0.95], [-0.8, 0, 1.05], [-0.5, -0.9, 0.95]], 0.09, flat('#c9603a', [0, 0, 0], { sides: 4 })); });
}

// ------------------------------------------------------------------------------------------------------------------- inside

function floor(k: TrackKit): void {
  // curling. Cats have always known how
  const c: V3 = [-280, F + 0.03, 194]; for (const [r0, r1, t] of [[5.2, 6.8, '#3f8fcb'], [2.4, 3.9, '#dd6a62'], [0, 1, '#f4fcff']] as const) hoop(k, r0, r1, c, t); words(k, 'CURL UP', [-266.6, F + 0.03, 202.4], -104, [11, 4.8], '#dd6a62');
  // the stones are where the last game was left; whoever touches one has lost
  for (const [name, tint] of [['stoneRed', C.red], ['stoneGold', C.rope]] as const) k.knockKind(name, { radius: 1.1, height: 1.7, sound: 'ceramic', build: () => { k.cyl(1.15, 0.75, shiny('#8d93a8', [0, 0, 0], { sides: 14 })); k.cyl(0.95, 0.24, shiny(tint, [0, 0.75, 0], { sides: 14 })); k.tube([[0, 0.9, -0.4], [0, 1.5, -0.4], [0, 1.6, 0.1], [0, 1.5, 0.7]], 0.17, shiny(C.dark, [0, 0, 0], { sides: 6 })); } });
  for (const [x, z, i] of [[-265.4, 192.6, 0], [-270.6, 187.4, 1], [-289, 186, 0], [-267.6, 194.6, 1], [-277.4, 187, 0]] as const) k.knock(i ? 'stoneGold' : 'stoneRed', [x, F + 0.12, z], { rot: x * 9 });
}

/** A window into the ice: `z0` = how far its back lies behind the face. Nothing sticks out more than a whisker. */
function pane(k: TrackKit, at: V3, yaw: number, w: number, h: number, z0: number, text: string, draw: () => void): void {
  k.group({ at, rot: yaw }, () => k.deco(() => {
    k.box(w, h, 0.1, flat(FROZEN, [0, 0, z0])); k.group({ at: [0, 0, z0 + 0.12] }, draw); k.quad([-w / 2, 0, z0 + 0.62], [w / 2, 0, z0 + 0.62], [w / 2, h, z0 + 0.62], [-w / 2, h, z0 + 0.62], { mat: 'frost' });
    for (const q of LR) { k.box(0.5, h + 0.8, 0.62, { mat: 'iceBlock', at: [q * w / 2, -0.4, z0 + 0.3] }); k.box(w, 0.5, 0.62, { mat: 'iceBlock', at: [0, q > 0 ? h - 0.1 : -0.4, z0 + 0.3] }); } if (text) k.sign({ at: [0, -1.15, z0 + 0.36], size: [w, 1.15], text, fg: INK, font: 'hand' });
  }));
}

/** Found while cutting. Left where they were: it seemed rude to ask. */
function frozen(k: TrackKit): void {
  const face = (deg: number, y: number, w: number, h: number, text: string, draw: () => void): void => pane(k, onBend(deg, 0, y), bendYaw(deg), w, h, -0.62, text, draw);
  face(7.4, 2.4, 8.4, 5.8, 'HE WAS ABOUT TO SAY SOMETHING', () => surprised(k, [0.4, 2.8, 0.1], 1, 0.34));
  face(25, 9.6, 6.2, 3.9, '', () => k.group({ at: [0, 0.1, 0], scale: [0.66, 0.66, 0.2] }, () => { k.cyl(1.2, 3.4, flat('#7a4a34', [-0.7, 1.7, 0], { r2: 1.35, sides: 11 })); k.ball(1.3, flat('#7a4a34', [0.6, 1.3, 0], { scale: [1.5, 0.72, 1], seg: 11 })); k.box(4.2, 0.4, 2, flat(C.dark, [0.4, 0.2, 0])); k.cyl(1.45, 0.5, flat(C.honey, [-0.7, 4.8, 0], { sides: 11 })); k.ball(0.7, flat(C.teal, [-0.7, 5.4, 0.4], { seg: 8 })); k.ball(0.26, flat(C.white, [-0.5, 5.6, 1.3], { seg: 6 })); }));
  face(55, 9.6, 6.2, 3.9, '', () => k.group({ at: [0, 0.1, 0], scale: [0.78, 0.78, 0.2] }, () => { k.ball(2.2, flat('#a9a6bb', [0, 1.4, 0], { scale: [1.15, 0.8, 1], part: 0.5, seg: 12 })); k.ball(1.1, flat('#a9a6bb', [2, 2, 0], { seg: 10 })); for (const x of [1.4, 2.5]) k.ball(0.62, flat('#f0a8b4', [x, 3.1, 0], { seg: 8 })); k.ball(0.22, flat(C.dark, [2.4, 2.2, 1.1], { seg: 6 })); k.ball(0.24, flat(C.pink, [3.05, 1.8, 0.2], { seg: 6 })); k.tube([[-2.4, 1.7, 0], [-3, 2.8, 0], [-2.5, 3.8, 0], [-3, 4.6, 0]], 0.16, flat(C.rope, [0, 0, 0], { sides: 5 })); }));
  // the corners beside the way out
  pane(k, [-310.1, HALL.loft + 1.6, 69.3], 42.8, 13, 8.8, 0.04, 'GRANDPA. DO NOT THAW', () => {
    puss(k, [0.2, -4.1, 0.05], { scale: [1.44, 1.44, 0.13], fur: '#c08a4e', pale: '#f1d7a8', dark: '#6b4030', eyes: 'open', look: [0.5, 0.1] }); for (const q of LR) { k.cone(0.52, 3.1, flat('#fffdf4', [0.2 + q * 1.2, 2.95, 0.46], { rot: [0, 0, 180], sides: 6, scale: [1, 1, 0.3] })); for (const [x, y, r] of [[3.7, 3.4, 1], [4, 5.2, 0.9], [3.3, 1.7, 1]] as const) k.cone(r, 2.2, flat('#8a5a38', [0.2 + q * x, y + 0.8, 0.05], { rot: [0, 0, -q * 112], sides: 4, scale: [1, 1, 0.14] })); }
  });
  pane(k, [-276.6, HALL.loft + 1.6, 70.5], -62.1, 9.4, 8, 0.04, 'WAKE ME IN SPRING', () => { puss(k, [-1.2, 0.2, 0.05], { scale: [0.86, 0.86, 0.12], fur: '#9aa3b8', pale: '#f2f4fa', dark: '#5b6480', eyes: 'shut', scarf: C.red, hat: 'wool', hatColor: C.teal }); k.group({ at: [3, 0.5, 0.1], scale: [1, 1, 0.24] }, () => { k.cyl(1.25, 0.8, flat(C.red, [0, 1.6, -0.4], { rot: [90, 0, 0], sides: 14 })); k.cyl(1, 0.2, flat(C.cream, [0, 1.6, 0.4], { rot: [90, 0, 0], sides: 14 })); for (const q of LR) k.ball(0.55, flat(C.rope, [q * 0.8, 3, 0], { seg: 8 })); k.box(0.14, 0.8, 0.1, flat(C.dark, [0, 1.6, 0.7])); k.box(0.6, 0.14, 0.1, flat(C.dark, [0.25, 1.55, 0.7])); }); });
}

/** Along the wall: tins go by, one of them looks back. */
function line(k: TrackKit): void {
  const x = -313.2, y = F + 3.4, z0 = 158.4, z1 = 119.4, V = 3, GAP = 3.9, n = 10; k.deco(() => {
    k.box(3.4, 0.5, z0 - z1, flat('#37506b', [x, y, (z0 + z1) / 2])); for (const q of LR) k.box(0.24, 0.8, z0 - z1, shiny(C.steel, [x + q * 1.7, y, (z0 + z1) / 2]));
    k.box(6.4, 4.6, 5, shiny(C.teal, [x, y, 158.6], { round: 0.5 })); k.box(3.2, 3.2, 0.4, flat(C.dark, [x, y + 0.4, 156])); k.cone(2.6, 3.4, shiny(C.rope, [x, y + 7.6, 158.6], { rot: [180, 0, 0], sides: 14 })); k.box(4.8, 4.2, 0.5, shiny(C.rope, [x, y, 120.2])); k.box(3.2, 3.2, 0.3, flat(C.dark, [x, y + 0.4, 120.5])); k.sign({ at: [x + 3.24, y + 2.4, 158.6], rot: 90, size: [4.4, 1.5], text: 'FISH IN', fg: C.cream });
    // three pipes, one leak
    for (const [px, pz, c] of [[-318.8, 116, C.teal], [-316.2, 112.6, C.red], [-318.8, 109, C.steel]] as const) { k.cyl(0.9, 15.4, shiny(c, [px, F + 7, pz], { sides: 10 })); for (const h of [8.4, 14, 19.6]) k.cyl(1.12, 0.6, shiny(C.rope, [px, F + h, pz], { sides: 10 })); } k.torus(1.3, 0.24, shiny(C.red, [-315.1, F + 11.4, 112.6], { rot: [0, 0, 90], seg: 14, sides: 5 })); k.box(0.3, 0.3, 2.4, shiny(C.red, [-315.1, F + 11.4, 112.6]));
    k.group({ at: [-315.2, F + 7, 119], rot: 16 }, () => { for (const q of LR) k.box(0.5, 6, 0.5, flat(C.iron, [q * 5.6, 0, -0.3])); k.box(12.6, 5, 0.4, flat(C.white, [0, 1.6, 0])); k.box(12, 4.4, 0.44, flat(C.navy, [0, 1.9, 0])); k.sign({ at: [-1.3, 4.1, 0.26], size: [8.6, 3.2], text: 'DAYS SINCE LAST\nSTAMPED CAT', fg: C.cream }); k.box(2.8, 3.4, 0.3, flat(C.cream, [4.2, 2.4, 0.2])); k.sign({ at: [4.2, 4.1, 0.4], size: [2.4, 3], text: '0', fg: RED }); });
  });
  k.mover('tins', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, y + 0.5, z0 - 3.4 - mod(t * V, GAP)); q.identity(); }, build: () => { for (let i = 0; i < n - 1; i++) { const z = -i * GAP, r = 1.12; k.cyl(r, 1.7, shiny(C.red, [0, 0, z], { sides: 14 })); k.cyl(r * 1.02, 0.7, flat(C.cream, [0, 0.5, z], { sides: 14 })); k.cyl(r * 1.05, 0.14, shiny(C.steel, [0, 1.62, z], { sides: 14 })); k.sign({ at: [r + 0.05, 0.86, z], rot: 90, size: [1.1, 0.6], icon: 'fish', fg: C.navy }); } } });
  const lap = GAP * 12; k.mover('stowaway', { solid: false, motion: (t, p, q) => { p.set(x, y + 0.5, z0 - 1 - mod(t * V + 2.4, lap)); q.setFromAxisAngle(UP, Math.PI * 0.42 + Math.sin(t * 0.8) * 0.4); if (p.z < z1 + 0.4) p.y -= 30; }, build: () => { k.cyl(1.36, 1.9, shiny(C.teal, [0, 0, 0], { sides: 14 })); k.cyl(1.4, 0.7, flat(C.cream, [0, 0.6, 0], { sides: 14 })); puss(k, [0, -1.1, 0], { scale: 0.56, body: false, fur: '#e8954a', eyes: 'wide', look: [0.4, 0] }); k.cyl(1.2, 0.14, shiny(C.steel, [0, 3.1, -1.4], { rot: [-70, 0, 0], sides: 14 })); } }); // the lid did not fit any more
  // quality control: every third one is not good enough to sell
  puss(k, [-318, y - 0.2, 147.4], { rot: 84, scale: [0.86, 0.72, 0.86], fur: '#f4efe6', pale: '#ffffff', dark: '#b9aa9a', coat: C.white, hat: 'fur', eyes: 'shut', scarf: C.coral }); k.deco(() => { for (let i = 0; i < 9; i++) k.cyl(0.85, 0.5, shiny(i % 2 ? C.steel : '#c8d6de', [-318.6 + (i % 3) * 0.3, y + Math.floor(i / 3) * 0.5, 142.8 - (i % 3) * 1.9], { sides: 11 })); k.box(0.3, 4, 0.3, flat(C.wood, [-316.6, y, 151.4])); }); k.sign({ at: [-316.4, y + 4.4, 151.4], rot: 58, size: [6.6, 2.6], text: 'QUALITY CONTROL\nONE FOR YOU, ONE FOR ME', fg: C.dark, bg: C.cream, border: C.red });
  k.mover('taster', { solid: false, motion: (t, p, q) => { const u = mod(t * V, GAP * 3) / (GAP * 3), s = ease(0, 0.16, u) * (1 - ease(0.3, 0.55, u)); p.set(-316.4 + s * 1.7, y + 3.4 - s * 1.1, 146.2); q.setFromAxisAngle(new Vector3(0, 0, 1), 0.5 - s * 0.7); }, build: () => arm(k, [[-1.4, 0.2, 0.3], [0, 0.4, 0], [1.6, 0, 0]], C.white, '#ffffff', 0.46) });
}

/** Everything near the presses has been labelled. The presses are proud of it. */
function stamped(k: TrackKit): void {
  k.deco(() => { for (const [i, z] of [[0, 143], [1, 127]] as const) { const top = F + 11.6;
    k.cyl(1.5, 3.4, shiny(C.steel, [BELT.x - 2.7, top, z], { sides: 14 })); k.cyl(1.75, 0.6, shiny(C.rope, [BELT.x - 2.7, top + 1.4, z], { sides: 14 })); k.ball(1.5, shiny(C.steel, [BELT.x - 2.7, top + 3.4, z], { part: 0.5, squash: 0.5, seg: 12 })); k.tube([[BELT.x - 1.2, top + 2.4, z], [BELT.x + 1.6, top + 3.2, z], [BELT.x + 3.4, top + 1.4, z], [BELT.x + 3.6, top - 0.2, z]], 0.4, shiny(C.red, [0, 0, 0], { sides: 7 }));
    for (const q of LR) { k.box(0.86, 2.2, 1.66, { mat: 'warn', at: [BELT.x + q * 5.75, F + 1.2, z] }); k.box(1.6, 1, 2.4, shiny('#3c4a66', [BELT.x + q * 5.75, F, z])); // and it looks at you while it does it
      k.ball(1.02, { mat: 'lamp', tint: i ? '#ffd35e' : '#ffb06a', at: [BELT.x + q * 2.1 + 0.6, top + 0.55, z + 1.2], scale: [1, 1, 0.5], seg: 12 }); k.ball(0.36, flat(C.dark, [BELT.x + q * 2.1 + 0.9, top + 0.35, z + 1.72], { scale: [1, 1.2, 0.5], seg: 7 })); k.box(2.5, 0.7, 1.4, shiny('#3c4a66', [BELT.x + q * 2.1 + 0.6, top + 1.05, z + 1.05], { rot: [0, 0, q * (i ? 9 : 17)] })); } } });
  const mark = (text: string, at: V3, rot: number | V3, w: number): void => { k.group({ at, rot }, () => { k.sign({ at: [0, 0, 0], size: [w * 0.88, w * 0.24], text, fg: '#d8503f' }); k.deco(() => { for (const q of LR) { k.box(w, w * 0.02, 0.05, flat('#d8503f', [0, q * w * 0.15 - w * 0.01, 0])); k.box(w * 0.02, w * 0.3, 0.05, flat('#d8503f', [q * w * 0.49, -w * 0.15, 0])); } }); }); };
  k.sign({ at: [-256.2, F + 7.2, 171.75], rot: [-8, 22, 9], size: [3.4, 1.1], text: 'FRAGILE', fg: '#d8503f', bg: C.cream, border: '#d8503f' }); k.sign({ at: [HALL.xb + 0.9, 18.4, 99], rot: 90, size: [60, 8.4], text: 'FROSTY PAWS', fg: '#eef5f0' }); for (const [z, text] of [[128, 'MIND THE TUNA'], [84, 'THIS IS THE SHORT CUT']] as const) { k.deco(() => k.box(8.7, 2, 0.24, flat(C.navy, [-276, HALL.loft + 7, z]))); k.sign({ at: [-276, HALL.loft + 8, z + 0.16], size: [7.7, 1.4], text, fg: C.cream }); } // the ice cat, round its neck; and the wall that the lighthouse looks at
  mark('DELICIOUS', [-310.5, F + 2.1, 151.6], [0, 90, -7], 6.4); mark('FRAGILE', [-310.5, F + 1.7, 135.4], [0, 90, 5], 5.4); mark('DELICIOUS', [-267.8, F + 6.05, 130.4], [0, -41.5, -5], 5); mark('DELICIOUS', [-298.6, F + 0.7, 146], [0, 90, 0], 3); mark('FRAGILE', [-262.1, F + 3.6, 151.95], [0, -54.2, 6], 4.6);
  // somebody packs, somebody counts, nobody is in a hurry
  k.deco(() => { k.box(9, 2.4, 4, { mat: 'plank', tint: '#d9b48a', at: [-270.6, F, 143.6], rot: 90, world: true }); }); puss(k, [-270.2, F + 2.4, 146.4], { rot: -78, scale: 0.6, fur: '#4d4658', pale: '#c9bfd2', dark: '#2f2a3c', coat: C.coral, hat: 'fur' }); puss(k, [-270.2, F + 2.4, 140.6], { rot: -96, scale: 0.6, fur: '#e8b06a', pale: '#fff0da', coat: C.teal, hat: 'fur', hatColor: '#a98f7a', eyes: 'shut' });
  k.mover('packer', { solid: false, motion: (t, p, q) => { const u = mod(t * 0.9, 1), s = Math.sin(u * Math.PI); p.set(-272.2, F + 4.3 + s * 1.4, 145.4 - ease(0.1, 0.9, u) * 3.6); q.setFromAxisAngle(new Vector3(1, 0, 0), u * Math.PI * 2); }, build: () => { k.ball(0.62, flat(C.blue, [0, 0, 0], { scale: [0.7, 0.8, 2], seg: 9 })); k.extrude([[0, 0.1], [0.9, 0.7], [0.7, 0], [0.9, -0.7]], 0.14, flat(C.blue, [0, 0, -1.1], { rot: 90 })); } }); // a fish goes over, and over, and over
}

/** Exit through gift shop. */
function shop(k: TrackKit): void {
  k.group({ at: [-252.6, F + 5.4, 162.6], rot: -54.2 }, () => { k.deco(() => {
    k.box(14, 3, 1.6, { mat: 'plank', tint: '#f0a08a', at: [0, 0, 0], world: true }); k.box(14.6, 0.34, 2.2, flat(C.white, [0, 3, 0])); k.box(14, 9.6, 0.5, { mat: 'plank', tint: '#8fd0c8', at: [0, 0, -4.6], world: true }); for (const q of LR) k.box(0.6, 9.6, 0.6, flat(C.white, [q * 6.9, 0, 0.4])); for (const h of [4.2, 6.8]) k.box(12.6, 0.26, 1.6, flat(C.wood, [0, h, -3.7]));
    for (let i = 0; i < 7; i++) { const x = -5.4 + i * 1.8; k.cyl(0.62, 0.36, flat([C.red, C.navy, C.rope][i % 3], [x, 4.46, -3.6], { sides: 9 })); k.ball(0.66, shiny('#d9f4fc', [x, 5.4, -3.6], { seg: 9 })); k.ball(0.3, flat(C.coral, [x, 5.3, -3.05], { scale: [1.3, 0.8, 0.5], seg: 6 })); } for (let i = 0; i < 5; i++) k.group({ at: [-4.8 + i * 2.4, 7.9, -3.5], rot: i * 24 - 40 }, () => { k.ball(0.7, flat([C.blue, C.pink, C.rope][i % 3], [0, 0, 0], { scale: [1.5, 0.95, 0.6], seg: 8 })); k.extrude([[-0.9, 0], [-1.7, 0.6], [-1.7, -0.6]], 0.2, flat([C.blue, C.pink, C.rope][i % 3], [0, 0, 0])); k.ball(0.14, flat(C.dark, [0.6, 0.15, 0.4], { seg: 5 })); });
    for (const [x, t, c] of [[-4.9, 'I SLID', C.red], [4.9, 'I FELL', C.navy]] as const) { k.extrude([[-1.1, -1.7], [1.1, -1.7], [1.1, 0.3], [1.9, 0], [2.2, 0.8], [1, 1.6], [0.4, 1.4], [-0.4, 1.4], [-1, 1.6], [-2.2, 0.8], [-1.9, 0], [-1.1, 0.3]], 0.2, flat(C.white, [x, 6.4, 0.9])); k.sign({ at: [x, 6.1, 1.04], size: [2, 1], text: t, fg: c }); }
    k.ball(1.5, { mat: 'white', at: [2.4, 3.3, 0], part: 0.5, squash: 0.7, seg: 12 }); k.sign({ at: [2.4, 2.2, 0.84], size: [3.6, 1], text: 'SNOW, USED: 2', fg: C.dark, bg: C.cream }); k.sign({ at: [-3, 2, 0.84], size: [5.2, 1.2], text: 'TOUCHED? BOUGHT', fg: C.cream, bg: C.red });
    k.box(13, 2.6, 0.4, flat(C.navy, [0, 11.2, 0.3])); k.box(13.6, 0.4, 0.6, flat(C.rope, [0, 13.7, 0.3])); k.box(13.6, 0.4, 0.6, flat(C.rope, [0, 11, 0.3])); k.sign({ at: [0, 12.5, 0.54], size: [11.4, 2.1], text: 'GIFT SHOP', fg: '#ffe9b8', glow: 1.2 });
  }); S.awning(k, [0, 8.9, -0.2], { w: 33, d: 7, scale: 0.42, colors: [C.coral, C.cream], solid: false }); puss(k, [-0.7, 0.3, -1.9], { scale: 0.62, fur: '#f0d2a0', pale: '#fffaf0', dark: '#a0764a', coat: C.navy, hat: 'fur', eyes: 'open', look: [0.4, 0.2] }); });
}

/** Where the lift ends: somebody has been waiting there for a bus. */
function landing(k: TrackKit): void {
  const y = HALL.loft; k.group({ at: [-300.9, y, 77], rot: 30 }, () => k.deco(() => { // a long way from home
    k.ball(1.9, flat('#2f3a58', [0, 2.6, 0], { scale: [1, 1.36, 0.94], seg: 14 })); k.ball(1.6, flat(C.white, [0, 2.4, 0.55], { scale: [0.88, 1.28, 0.86], seg: 12 })); k.ball(1.2, flat('#2f3a58', [0, 5.7, 0.1], { seg: 12 })); k.ball(0.95, flat(C.white, [0, 5.55, 0.46], { scale: [0.95, 0.82, 0.8], seg: 10 })); k.cone(0.4, 1.2, flat('#f0a040', [0, 5.4, 1.1], { rot: [96, 0, 0], sides: 6 })); for (const q of LR) { k.ball(0.2, flat(C.dark, [q * 0.44, 5.95, 1.1], { seg: 6 })); k.ball(0.6, flat('#f0a040', [q * 0.8, 0.2, 0.9], { scale: [0.8, 0.34, 1.3], seg: 7 })); } k.torus(1.05, 0.34, flat(C.red, [0, 4.75, 0.1], { seg: 12, sides: 6 })); k.box(0.7, 2, 0.24, flat(C.red, [0.7, 2.7, 1.5], { rot: [8, 0, -8] }));
    k.ball(0.8, flat('#2f3a58', [-1.9, 2.8, 0.4], { scale: [0.4, 1.5, 0.8], rot: [0, 0, 24], seg: 8 })); k.ball(0.8, flat('#2f3a58', [2, 3.6, 0.6], { scale: [0.4, 1.5, 0.8], rot: [-20, 0, 118], seg: 8 })); k.box(0.24, 6.4, 0.24, flat(C.wood, [3.1, 0.6, 1])); k.box(4.6, 2.5, 0.2, flat(C.cream, [3.1, 6.2, 1.1], { rot: [0, 0, -4] })); k.sign({ at: [3.1, 7.45, 1.24], rot: [0, 0, -4], size: [4.2, 2.1], text: 'SOUTH\nPOLE?', fg: C.dark, font: 'hand' });
    k.box(2.6, 1.9, 1.1, flat('#a0563c', [-3.4, 0, 0.8], { rot: 12, round: 0.2 })); k.torus(0.5, 0.12, flat(C.dark, [-3.4, 1.95, 0.8], { rot: [90, 12, 0], arc: 180, seg: 8, sides: 4 }));
  }));
  k.group({ at: [-282, y, 62.4], rot: -22 }, () => k.deco(() => { k.box(0.4, 5.4, 0.4, flat(C.white, [0, 0, 0])); k.box(5, 2.6, 0.3, flat(C.navy, [0, 4.6, 0.1])); k.sign({ at: [0, 5.9, 0.3], size: [4.6, 2.2], text: 'NO.\nQUAY', icon: 'arrowR', fg: C.cream }); }));
  N.snowPile(k, [-306.6, y, 76.6], { w: 13, scale: 0.4, solid: false });
  k.deco(() => { for (const q of LR) { k.box(1.2, 13, 0.9, { mat: 'warn', at: [-290 + q * 9.7, y, 59.2] }); } }); icicles(k, [-290, y + 12.5, 59.6], { len: 40, h: 5, scale: 0.42 });
}

function overhead(k: TrackKit): void {
  k.deco(() => { for (const [x, y, z] of [[-262, 31, 214], [-300, 30, 205], [-305, 30, 160], [-285, 30, 128], [-292, 31, 88]] as const) { k.cyl(0.12, HALL.top - y, flat(C.dark, [x, y, z], { sides: 4 })); k.cyl(2.4, 1.3, shiny('#5b8aa8', [x, y - 0.6, z], { r2: 0.5, sides: 14 })); k.ball(1, { mat: 'lamp', tint: '#d6f6ff', at: [x, y - 0.6, z], seg: 10 }); } });
  for (const [x, z, len] of [[-300, 204, 60], [-270, 204, 40], [-303, 182, 60], [-296, 94, 50], [-292, 72, 60]] as const) icicles(k, [x, 32.1, z + 0.6], { len, h: 6, scale: 0.42 });
  // posters for the staff, on the machine wall beside the lift
  k.sign({ at: [-280.42, HALL.loft - 2.6, 107], rot: -90, size: [8.4, 2.6], text: 'THINK WARM THOUGHTS', fg: INK, bg: C.cream, border: C.red })
}
