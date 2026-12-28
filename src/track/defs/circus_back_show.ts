// THE SHOW MUST GO WRONG, part 3: what is new in the circus. The hall of mirrors the other way round, the scene of the crime, the yard with the cannon, the sword cabinet one climbs, the
// lighting bridge, the organ nobody plays, and the one behind the hay.
import { Quaternion, Vector3 } from 'three';
import type { CatLook, Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { FISH, STAR } from '../props/home.ts';
import { BRIDGE, CABINET, GUN, HAY_Z, LIFT, ORGAN } from './circus_back_plan.ts';
import type { Kicks } from './circus_back_road.ts';
import { cards, halfBox, MAGICIAN, proscenium, topHat } from './circus_magic.ts';
import { beam, frames, living, mirrors, nets, shell, trampolineGlass } from './circus_mirrors.ts';
import { arc, BLUE, canvas, CANNON, CREAM, GOLD, HALL, HAT2, HOME, INK, KICK1, KICK2, NAVY, P, PINK, PLUM, RAD, RED, RING1, STAGE, SWING, TEAL, TURN, W, WHITE, Y, type XZ } from './circus_plan.ts';
import { balustrade, cannon, festoon, tub } from './circus_rings.ts';
import { SPREAD } from './circus_tent.ts';

const UP = new Vector3(0, 1, 0), ZAXIS = new Vector3(0, 0, 1), extra = new Quaternion();
const CHALK: Hex = '#f4f2ff', TAPE: Hex = '#ffd23a';

export function nightPaints(k: TrackKit): void {
  k.mat('line', { color: '#fff0c0', shade: 'glow', emissive: 0.42 }); k.mat('coats', { tex: 'plaid', color: '#8a5a7a', color2: '#4a6a9a', color3: '#d0a860', scale: 9, foot: 'cloth' });
  k.mat('kickglass', { color: '#cfe4ff', shade: 'glass', alpha: 0.16, spec: 1, ink: 0.3 }); k.mat('chalk', { color: CHALK, shade: 'glow', emissive: 0.35, glsl: 'if (noise(wpos.xz*3.1) < .2) discard;' });
  // a pair of eyes: open for a few seconds, shut for a moment, each pair in its own time
  k.mat('eyes', { color: '#ffffff', shade: 'glow', emissive: 1, ink: 0, glsl: 'float who = noise(floor(wpos.xz*.12 + .5)*7.3), t = fract(uTime*.17 + who*9.); if (t < .05 || (t > .5 && t < .53) || (who > .62 && t > .7)) discard;' });
}

/** Two eyes in the dark, 1 wide. Nothing else is there. */
export function eyes(k: TrackKit, at: V3, rot: number, s = 1, tint: Hex = '#ffe45a'): void {
  if (!k.hasProp('pair')) k.prop('pair', () => { for (const q of [-1, 1]) { k.ball(0.26, P('eyes', undefined, { at: [q * 0.42, 0, 0], scale: [1, 0.9, 0.3], seg: 10 })); k.box(0.1, 0.36, 0.06, P('paint', '#120818', { at: [q * 0.42, -0.18, 0.09] })); } }, { shadow: false });
  k.place('pair', { at, rot, scale: s, tint, solid: false });
}
/** A chalk line on the floor round something that is no longer there. */
export function chalk(k: TrackKit, line: XZ[], at: V3, rot: number, s: number, open = false): void {
  k.group({ at, rot }, () => k.deco(() => line.forEach(([ax, ay], i) => { if (open && i === line.length - 1) return; const [bx, by] = line[(i + 1) % line.length], dx = (bx - ax) * s, dy = (by - ay) * s; k.box(Math.hypot(dx, dy) + 0.34, 0.02, 0.42, { mat: 'chalk', at: [((ax + bx) / 2) * s, 0, (-(ay + by) / 2) * s], rot: Math.atan2(dy, dx) / RAD }); })));
}
/** Yellow, folded, with a number on it: somebody has been watching films. */
function evidence(k: TrackKit, at: V3, rot: number, no: number): void { k.prism(1.5, 1.7, 0.9, P('gloss', TAPE, { at, rot, solid: false })); k.sign({ at: [at[0] + Math.sin(rot * RAD) * 0.42, at[1] + 0.7, at[2] + Math.cos(rot * RAD) * 0.42], rot: [-28, rot, 0], size: [1, 0.9], text: String(no), font: 'display', fg: INK }); }
/** DO NOT CROSS, from post to post. */
function tape(k: TrackKit, a: V3, b: V3, text = 'CATS DO NOT CROSS'): void {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), rot = Math.atan2(-(b[2] - a[2]), b[0] - a[0]) / RAD, m: V3 = [(a[0] + b[0]) / 2, a[1] + 1.9, (a[2] + b[2]) / 2]; k.deco(() => { for (const p of [a, b]) k.cyl(0.2, 3, P('stripe', RED, { at: p, sides: 7 })); k.box(L, 0.9, 0.08, P('gloss', TAPE, { at: [m[0], m[1] - 0.45, m[2]], rot })); });
  for (const f of [0, 180]) k.sign({ at: [m[0] + Math.sin((rot + f) * RAD) * 0.07, m[1], m[2] + Math.cos((rot + f) * RAD) * 0.07], rot: rot + f, size: [Math.min(L - 0.6, 11), 0.8], text, font: 'display', fg: INK });
}

// ---------------------------------------------------------------------------------------------------------------- the hall

/** A dark, simple room behind a mirror: for the doubles, which run in it. `rot` = where the glass looks; `x0`..`x1` along the glass. */
function behind(k: TrackKit, at: V3, rot: number, x0: number, x1: number, deep: number, h = HALL.h): void {
  k.group({ at, rot }, () => k.deco(() => { const w = x1 - x0, x = (x0 + x1) / 2, z = -0.4 - deep / 2; k.box(w, 0.1, deep, P('dark', undefined, { at: [x, 0.03, z] })); k.box(w, 0.4, deep, P('dark', undefined, { at: [x, h - 0.7, z] })); k.box(w, h, 0.4, P('dark', undefined, { at: [x, 0, z - deep / 2] })); for (const e of [x0, x1]) k.box(0.4, h, deep, P('dark', undefined, { at: [e, 0, z] })); }));
}

/** Two bends by leaping, and the one in the glass leaps first. The front's gaps for the forgetful are closed: from this side the glass itself leads round the corner. */
export function hall(k: TrackKit, kick: Kicks): void {
  const { x0, x1, z0, z1, h } = HALL, [ax, , az] = KICK1, [bx] = KICK2; frames(k); k.box(x1 - x0, 0.4, z1 - z0, { mat: 'hallfloor', at: [(x0 + x1) / 2, -0.4, (z0 + z1) / 2] });
  mirrors(k, [bx - 9, z1], [bx - 9, az + 9]); mirrors(k, [bx + 9, az + 8], [bx + 9, z1], { from: 2 });
  // the doubles come eight units early out of the glass one is about to run at, and are round the corner before their cats
  for (const [w, turn, word, beside] of [[kick.first.wall, 1, 'IT KICKS FIRST', [3.4, 4.8]], [kick.second.wall, -1, 'EVERY TIME', [4.8, 3.4]]] as [Kicks['first']['wall'], number, string, [number, number]][]) { trampolineGlass(k, w, turn, word, beside); behind(k, w.at, w.rot, -14, 20, 19); const q = extra.setFromAxisAngle(UP, w.rot * RAD); k.more.mirrors.push({ at: [w.at[0], 5, w.at[2]], quat: [q.x, q.y, q.z, q.w], half: [26, 5], stretch: [1, 1, 1], lead: 8 }); }
  // across: one mirror in which one is a little ahead
  mirrors(k, [ax + 8, az - 8], [ax + 15, az - 8], { from: 1 }); living(k, [ax + 23, 0, az - 8], 0, 15, [1, 1, 1], 9, 'YOU, SOONER'); behind(k, [ax + 23, 0, az - 8], 0, -8, 8, 17); mirrors(k, [ax + 30.8, az - 8], [bx - 6, az - 8], { from: 3 }); mirrors(k, [bx - 9, az + 9], [ax + 8, az + 9], { from: 3 });
  // the last straight: a mirror that has had enough, and one that is a window. Somebody lives there
  mirrors(k, [ax + 8, z0 + 1], [ax + 8, 126], { from: 1 }); living(k, [ax + 8, 0, 133.6], -90, 14.6, [1.7, 0.55, 1.3], 0, 'YOU, YESTERDAY'); behind(k, [ax + 8, 0, 133.6], -90, -8, 8, 17); mirrors(k, [ax + 8, 141.4], [ax + 8, az - 8], { from: 2 });
  mirrors(k, [ax - 8, az - 5], [ax - 8, 149.4], { from: 2 }); const wz = 142; k.group({ at: [ax - 8, 0, wz], rot: 90 }, () => { k.blocker(16, h + 6, 0.5, { at: [0, 0, -0.45] }); k.deco(() => { k.box(14.6, 11, 0.1, P('kickglass', undefined, { at: [0, 0, -0.1] })); for (const q of [-1, 1]) k.box(0.55, 12, 1.2, P('gloss', GOLD, { at: [q * 7.05, 0, 0] })); k.box(15, h - 11, 1.26, P('gloss', GOLD, { at: [0, 11, 0] })); }); eyes(k, [-3.4, 4.6, -13], 0, 2.6, '#ff8a6a'); eyes(k, [4.6, 2.2, -11], -14, 1.5); k.spectator([0.4, 0, -4.6], 0, { pose: 'wave' }); });
  behind(k, [ax - 8, 0, wz], 90, -8, 8, 16); k.sign({ at: [ax - 7.2, 11.9, wz], rot: 90, size: [13, 1.4], text: 'THIS ONE IS NOT A MIRROR', font: 'display', fg: INK }); mirrors(k, [ax - 8, 134.6], [ax - 8, z0 + 1], { from: 1 });
  nets(k, [[-175, -159.1, 104, 217], [-159.1, -150, 171.5, 179], [-158, -113, 179, 217], [-140, -73, 104, 158], [-100, -91, 158, 163.5], [-91, -73, 158, 217]]);
  beam(k, [[bx, 214], [bx, az + 0.6], [ax + 0.6, az], [ax, 118]]); shell(k); topHat(k, HAT2, 180, { band: TEAL }); balustrade(k, [[-82, 0, 225.6], [-88.6, 0, 221.4], [-95.3, 0, 217.4]]); // round the inner side of the mouth: nobody runs against a tooth k.sign({ at: [ax, 14.8, HAT2[2] + 1.2], size: [12, 2.4], text: 'SOMETHING IN HERE', font: 'display', fg: INK, bg: CREAM, shape: 'round' });
  // the eyes of the big cat are on, and they have noticed
  k.deco(() => { for (const q of [-1, 1]) k.ball(1, P('glow', '#ffe45a', { at: [bx + q * 5.6 + 0.4, 16, z1 + 2.5], scale: [2.5, 2.5, 0.4], seg: 18 })); for (const q of [-1, 1]) k.ball(1, P('gloss', INK, { at: [bx + q * 5.6 + 0.4, 16, z1 + 2.95], scale: [0.62, 2.1, 0.2], seg: 12 })); });
  k.light([bx, 13, z1 + 12], '#ffd060', { radius: 34, intensity: 1.5 }); k.light([bx, 9, 192], '#ff6a9a', { radius: 26, intensity: 0.9 }); k.light([ax + 26, 9, az], '#7fb0ff', { radius: 28, intensity: 1 }); k.light([ax, 9, 138], '#b07aff', { radius: 26, intensity: 1 });
}

// ------------------------------------------------------------------------------------------------------------- outside, east

const TAIL: XZ[] = [[1.1, -12.4], [2.2, -17], [5.4, -20.6], [9.6, -21], [12, -18.4], [11, -16.8], [9.2, -18.4], [6.2, -18], [4.2, -15.4], [3.2, -11.6]];
const says = (lines: [big: string, small: string][]): ((t: number, c: { leaderLap: number; finalT: number }) => { big: string; small: string }) => { const all = lines.map(([big, small]) => ({ big, small })); return (_t, c) => all[c.finalT >= 0 ? 2 : c.leaderLap >= 2 ? 1 : 0]; };

/** The stage: the outline, the numbers, a detective, a magician who does not understand it either, and the front half, which is asking everybody. */
export function crimeScene(k: TrackKit): void {
  const { x, hat } = STAGE; k.box(60, 0.5, 78, { mat: 'boards', at: [x, -0.48, 78] }); topHat(k, [x, 0, hat], 0, { way: 'out' }); cards(k); proscenium(k, 'THE GREAT PURRSTO', 'has never sawn this badly before', 0, 22);
  chalk(k, SPREAD, [x - 1, 0.09, 66], 200, 0.56); chalk(k, TAIL, [x - 1, 0.09, 66], 200, 0.56, true); k.box(15, 0.02, 0.5, { mat: 'chalk', at: [x - 1.6, 0.1, 67.4], rot: 20, solid: false });
  for (const [i, [dx, z]] of ([[-9.6, 82], [9.8, 71], [-9.8, 60], [9.6, 52]] as const).entries()) evidence(k, [x + dx, 0.04, z], dx > 0 ? -30 : 30, i + 1); tape(k, [x - 20, 0, 92], [x - 13, 0, 58]); tape(k, [x + 13, 0, 56], [x + 21, 0, 88]);
  const bale = (at: V3, rot: number): void => { k.place('bale', { at, rot }); }; haybale(k);
  k.star('detective', 'spayed', { at: [x - 12.6, 0, 50], rot: 40, scale: 2.7, act: (t) => (t % 9 < 5 ? 'talk' : 'point') }); k.board({ at: [x - 15.4, 11.2, 47.4], rot: 14, size: [13, 4.4], fg: '#ffe08a', bg: NAVY, small: CREAM, glow: 0.35, words: says([['EVERYBODY IS A SUSPECT', 'the lion has an alibi. it was asleep'], ['NO LIGHT. NO BODY.', 'and somebody has eaten my sandwich'], ['CASE CLOSED', 'follow the paws. bring a blanket']]) }); k.deco(() => { for (const q of [-5, 5]) k.box(0.4, 9.4, 0.4, P('gloss', GOLD, { at: [x - 15.4 + q, 0, 47.2 - q * 0.25] })); });
  k.star('magician', MAGICIAN, { at: [x, 18.3, hat - 0.4], rot: 180, scale: 3.4, act: (_t, c) => (c.finalT > 3 ? 'bow' : 'stand'), mood: 'panic' });
  // the front half stands still for once. The other one cannot
  k.mover('halfFront', { solid: false, build: () => halfBox(k, 1, 'talk'), motion: (t, p, q) => { p.set(x + 15.6, 0.1 + 0.12 * Math.abs(Math.sin(t * 5)), 66); q.setFromAxisAngle(UP, -0.55 + 0.14 * Math.sin(t * 0.8)); } });
  k.board({ at: [x + 18, 12.4, 66], rot: 0, size: [11.6, 4], fg: '#ffe08a', bg: '#3a1740', small: CREAM, glow: 0.35, words: says([['SEEN THE REST OF ME?', 'brown, four socks, answers to nothing'], ['IT HAS THE GOOD LEGS', 'and the tail. i miss the tail'], ['FOUND IT!', 'it says it had a lovely time']]) });
  k.mover('halfRear', { solid: false, build: () => halfBox(k, -1), motion: (t, p, q, c) => { // round and round the yard; at the end it comes home and is one cat with the rest
    const home = F.ease(4, 8, c.finalT), a = t * 0.74, ex = 250 + 21 * Math.sin(a), ez = -28 + 9 * Math.cos(a), hop = Math.abs(Math.sin(t * 9)) * 0.6; p.set(ex + (x + 24 - ex) * home, hop * (1 - home), ez + (66 - ez) * home); q.setFromAxisAngle(UP, (Math.atan2(21 * Math.cos(a), -9 * Math.sin(a)) + Math.PI) * (1 - home) - 0.4 * home); } });
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bale([x + q * 26, 0, 78 + i * 7.6], q * 90); k.spectator([x + 26, 2.6, 86], -90, { pose: 'sit' });
  k.light([x, 13, 66], '#b9a0ff', { radius: 40, intensity: 1.2 }); k.light([x - 12, 9, 52], '#ffd08a', { radius: 24, intensity: 1.2 });
}
function haybale(k: TrackKit): void { if (!k.hasProp('bale')) k.prop('bale', () => { k.box(4.4, 2.6, 2.8, P('hay', undefined, { round: 0.3 })); for (const q of [-1.2, 1.2]) k.box(0.16, 2.7, 2.9, P('paint', '#c4543a', { at: [q, -0.02, 0] })); }); }

/** The mattress, whose cannonballs are all in bed, and the cannon, which somebody has carried outside and turned round. The stage door. */
export function yard(k: TrackKit): void {
  k.sign({ at: [0, 13.8, 93.4], rot: 180, size: [13, 2.8], text: 'WAY OUT', font: 'display', fg: '#9fffc8', bg: '#143a2a', glow: 0.6, border: GOLD, shape: 'round' }); k.sign({ at: [0, 11.6, 93.3], rot: 180, size: [9, 1.3], text: 'if you think so', font: 'hand', fg: INK, bg: CREAM, shape: 'round' });
  k.box(26, 0.7, 19, { mat: 'mattress', at: [214, -0.62, 0], surf: 'road' }); haybale(k); for (const q of arc(STAGE.bend.at, STAGE.bend.r + W + 3, 124, 98, 0, 0, 4)) { const yaw = Math.atan2(q.p[0] - STAGE.bend.at[0], q.p[2] - STAGE.bend.at[1]) / RAD; k.place('bale', { at: q.p, rot: yaw }); k.place('bale', { at: [q.p[0], 2.6, q.p[2]], rot: yaw + 9, scale: 0.94 }); }
  const G = GUN; k.group({ at: [G.x + CANNON.x, G.y - Y.west, G.z + CANNON.z], rot: 180 }, () => cannon(k, ['THIS WAY BACK IN', 'mind the hole. you made it'], false));
  k.deco(() => { for (const e of [-1, 1]) for (const wx of [G.x - 2, G.deck - 4]) { k.cyl(2.6, 0.7, P('gloss', '#ffd25a', { at: [wx, 2.6, G.z + e * 5.4 - 0.35], rot: [90, 0, 0], sides: 18 })); k.ball(0.6, P('gloss', RED, { at: [wx, 2.6, G.z + e * 5.8], seg: 8 })); } for (const e of [-1, 1]) k.box(1.2, G.y + 1.2, 0.8, P('gloss', GOLD, { at: [G.deck - 0.4, 0, G.z + e * 5.8] })); });
  for (const [dx, y, r] of [[3, 0, 90], [3, 0, 90], [2.4, 2.6, 80]] as const) k.place('bale', { at: [G.deck + dx, y, G.z + (y ? 8.4 : 7.6)], rot: r, solid: false });
  k.sign({ at: [G.deck + 0.3, G.y - 2.4, G.z], rot: 90, size: [9, 2], text: 'CLAWS, PLEASE', font: 'display', fg: INK, bg: GOLD, shape: 'round' });
  // the stage door: a hole in the canvas with a frame, a lamp and an opinion
  k.group({ at: [184.6, 0, 0], rot: 90 }, () => { k.deco(() => { for (const q of [-1, 1]) { k.box(1.6, 14, 1.6, P('gloss', PLUM, { at: [q * 10, 0, 0] })); k.ball(1, P('glow', '#ff5a5a', { at: [q * 10, 15, 0], seg: 12 })); } k.box(21.6, 3.4, 1.4, P('gloss', PLUM, { at: [0, 12.6, 0] })); k.box(22.4, 0.5, 1.8, P('gloss', GOLD, { at: [0, 12.3, 0] })); }); k.sign({ at: [0, 14.3, 0.8], size: [17, 2.4], text: 'STAGE DOOR', font: 'display', fg: '#ffe08a', glow: 0.6 }); k.sign({ at: [0, 11.4, 0.9], size: [13, 1.4], text: 'artists, suspects, no cats', font: 'hand', fg: INK, bg: CREAM, shape: 'round' }); });
  // and the back door
  k.board({ at: [178, 13.2, -45.7], rot: 80, size: [13, 4.4], fg: '#ffe08a', bg: '#8a1f3a', small: CREAM, glow: 0.45, words: says([['UNDER THE SEATS', 'it is only dark'], ['UNDER THE SEATS', 'it is very dark'], ['BEHIND THE HAY', 'somebody is snoring']]) }); k.deco(() => { for (const [a, b] of [[[176.9, 15.2, -39.4], [173.2, 21.4, -38.2]], [[179.1, 15.2, -52], [169.4, 21.4, -51]]] as const) k.tube([[...a], [...b]], 0.16, P('gloss', GOLD, { sides: 5, straight: true })); });
  // where the ways part: the sergeant's board, which changes its mind
  const fork: V3 = [210, 7.6, -13.4]; k.board({ at: fork, rot: 44, size: [12.4, 4.4], fg: INK, bg: TAPE, small: INK, words: says([['MOVE ALONG', 'the stage door is this way'], ['STILL NOTHING', 'please panic in one line'], ['NEW CLUE! RIGHT!', 'bring a blanket']]) }); k.group({ at: [fork[0], 0, fork[2]], rot: 44 }, () => k.deco(() => { for (const q of [-4, 4]) k.box(0.4, 7, 0.4, P('stripe', RED, { at: [q, 0, -0.4] })); }));
  k.light([205, 12, 4], '#ff9a6a', { radius: 34, intensity: 1.2 }); k.light([188, 10, -34], '#9fffd0', { radius: 24, intensity: 1 }); for (const [x, y, z, r, s] of [[238, 1.4, -44, 0, 2], [272, 1.2, 8, -90, 1.6], [226, 6, -58, 10, 1.4]] as const) eyes(k, [x, y, z], r, s);
}

// -------------------------------------------------------------------------------------------------------------- the climb

/** The magician's cabinet, thirty-two units of it. Swords go in and out of both sides all night. Between them it is upholstered in sisal, for the claws of the volunteer. */
export function cabinet(k: TrackKit): void {
  const { x, top, back, w } = CABINET, d = x - back; k.box(d - 1.2, top, w + 3, { mat: 'slick', tint: PLUM, at: [(x - 1.2 + back) / 2, 0, 0] }); k.box(1.2, top, w, { mat: 'sisal', at: [x - 0.6, 0, 0] }); k.box(d - 1.2, 0.5, w + 2.96, { mat: 'deck', at: [(x - 1.2 + back) / 2, top - 0.46, 0] });
  for (const q of [-1, 1]) { k.box(1.4, top + 5, 1.6, P('gloss', GOLD, { at: [x - 0.5, 0, q * (w / 2 + 0.8)], surf: 'slick' })); balustrade(k, [[x - 2, top, q * (w / 2 + 1)], [back, top, q * (w / 2 + 1)], [back - 1.6, top, q * (BRIDGE.w + 0.3)]]); }
  k.deco(() => {
    for (const q of [-1, 1]) { // its doors stand wide open and close the way past it
      k.group({ at: [x + 0.2, 0, q * (w / 2 + 1.6)], rot: q * -62 }, () => { k.box(9, top - 2, 0.7, P('gloss', '#6f4fb4', { at: [q * 0 + 4.5, 0, 0] })); k.box(9.4, 0.8, 1, P('gloss', GOLD, { at: [4.5, top - 2.4, 0] })); for (let i = 0; i < 4; i++) k.extrude(STAR.map(([a, b]): XZ => [a * 1.9, b * 1.9]), 0.9, P('gloss', i % 2 ? CREAM : GOLD, { at: [4.5, 5 + i * 7, -0.45] })); });
      k.ball(1.6, P('gloss', GOLD, { at: [x - 0.5, top + 6.2, q * (w / 2 + 0.8)], seg: 12 }));
    }
    for (let i = 0; i < 5; i++) k.extrude([[-2.6, -1.3], [0, 0.8], [2.6, -1.3], [2.6, 0.2], [0, 2.3], [-2.6, 0.2]], 0.1, P('glow', i % 2 ? '#ffb0d0' : '#ffe08a', { at: [x + 0.04, 4 + i * 6, 0], rot: 90 }));
  });
  k.box(1.4, 3.4, w + 1.6, P('gloss', PLUM, { at: [x - 0.5, top + 7, 0], solid: false })); k.sign({ at: [x + 0.3, top + 8.7, 0], rot: 90, size: [13.4, 2.6], text: 'THE SWORD CABINET', font: 'display', fg: '#ffe08a', glow: 0.5 }); k.sign({ at: [x + 0.4, top + 5.9, 0], rot: 90, size: [12, 1.6], text: 'any volunteers? up you go', font: 'hand', fg: INK, bg: CREAM, shape: 'round' });
  for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, y = 5 + i * 4.6; k.mover(`sword${i}`, { solid: false, motion: (t, p, r) => { const u = F.drop(t + i * 0.7, 60, { every: 4, on: 0 }); p.set(x + 1, y, q * (w / 2 - 1.2 + 6 * u)); r.setFromAxisAngle(UP, q > 0 ? 0 : Math.PI); }, build: () => { k.extrude([[-0.45, 0], [0.45, 0], [0.45, 9], [0, 10.6], [-0.45, 9]], 0.16, P('gloss', '#d5dfea', { at: [0, 0, 7.6], rot: [-90, 0, 0] })); k.box(2.6, 0.5, 0.6, P('gloss', GOLD, { at: [0, -0.25, 8] })); k.cyl(0.3, 2.4, P('gloss', RED, { at: [0, 0, 8.4], rot: [90, 0, 0], sides: 8 })); k.ball(0.5, P('gloss', GOLD, { at: [0, 0, 11], seg: 8 })); } }); }
  k.light([x + 10, 14, 0], '#c79fff', { radius: 34, intensity: 1.5 }); k.light([x + 4, top + 4, 0], '#ffd08a', { radius: 26, intensity: 1 });
}

/** Up here are the lamps, and here is where the lamp cat works, who is off sick. Two pieces of a bridge, hung from the canvas; from it one looks down on everything. */
export function bridge(k: TrackKit): void {
  k.prop('lamp', () => { k.cyl(1.3, 2.6, P('gloss', '#4a4468', { at: [0, -2.6, 0], r2: 0.9, sides: 12 })); k.torus(1.35, 0.2, P('gloss', GOLD, { at: [0, -2.6, 0], seg: 14, sides: 5 })); k.cyl(1.1, 0.1, P('glow', undefined, { at: [0, -2.72, 0], sides: 12 })); k.box(0.24, 1.6, 0.24, P('gloss', GOLD, { at: [0, 0, 0] })); }, { shadow: false });
  let n = 0; for (const pts of [BRIDGE.from, BRIDGE.to]) {
    const r = k.road(pts.map((q) => ({ ...q, w: BRIDGE.w })), { mat: 'deck', thick: 0.9, step: 2 }), side = (e: (typeof r.frames)[number], q: number, up = 0): V3 => [e.pos.x + e.right.x * q, e.pos.y + up, e.pos.z + e.right.z * q];
    // ropes, not boards: one should see how far down it is
    for (const q of [-1, 1]) { const foot = r.frames.filter((_, i) => i % 2 === 0).map((e) => side(e, q * (BRIDGE.w + 0.2))); k.sweep(foot.map((p) => ({ p })), [[-0.16, -0.5], [-0.16, 2], [0.16, 2], [0.16, -0.5]], { mat: '', only: 'collision', step: 2.5, smooth: false, surf: 'slick' }); k.deco(() => { for (const h of [0.75, 1.7]) k.tube(foot.map(([x, y, z]): V3 => [x, y + h, z]), h > 1 ? 0.16 : 0.1, P('gloss', h > 1 ? GOLD : CREAM, { sides: 5, step: 4 })); foot.forEach(([x, y, z], i) => { if (i % 3 === 0) k.box(0.3, 1.9, 0.3, P('gloss', q > 0 ? RED : BLUE, { at: [x, y - 0.2, z] })); }); }); }
    r.frames.forEach((e, i) => { if (i % 7 !== 3) return; n++; for (const q of [-1, 1]) { const a = side(e, q * (BRIDGE.w + 0.3), 1.8); k.deco(() => k.tube([a, [a[0], canvas(a[0], a[2]) - 0.4, a[2]]], 0.12, P('paint', CREAM, { sides: 4, straight: true }))); const b = side(e, q * (BRIDGE.w - 0.4), -1); k.place('lamp', { at: b, rot: [q * 14, 0, 0], tint: ['#ff8fb8', '#8fd0ff', '#ffe08a'][(n + (q > 0 ? 1 : 0)) % 3], solid: false }); k.deco(() => k.ball(0.42, P('glow', '#ffe08a', { at: side(e, q * (BRIDGE.w + 0.2), 2.3), seg: 7 }))); } });
  }
  // shafts of light down to the rings, as they were left on
  for (const [x, y, z, tx, tz, c] of [[60, 47, 9, 60, -16, '#ffe08a'], [20, 47, 17, -8, -16, '#ff8fb8'], [-24, 44, 15, -8, 4, '#8fd0ff']] as const) { const dx = tx - x, dz = tz - z, L = Math.hypot(dx, y, dz); k.group({ at: [x, y, z], rot: [Math.atan2(Math.hypot(dx, dz), y) / RAD * -1, Math.atan2(dx, dz) / RAD, 0] }, () => k.deco(() => k.lathe([[1.1, 0], [8.5, -L]], P('beam', c, { sides: 16 })))); }
  // where one leaps
  k.sign({ at: [16.6, 55.2, 27.2], rot: 74, size: [7, 2.6], text: 'MISSING:\nONE BRIDGE', font: 'display', fg: INK, bg: CREAM, border: RED, shape: 'round' }); k.deco(() => k.box(0.4, 5, 0.4, P('gloss', GOLD, { at: [16.4, 50, 28.2] })));
  k.box(4, 0.8, 5, P('coats', undefined, { at: [57, 50, 18.4], rot: 20, solid: false })); k.sign({ at: [54.6, 53.6, 21.2], rot: 90, size: [8.4, 2.2], text: 'the lamp cat is off sick', font: 'hand', fg: INK, bg: CREAM, shape: 'round' });
  puppets(k);
  // trapezes, all by themselves
  for (let i = 0; i < 3; i++) k.mover(`empty${i}`, { solid: false, motion: (t, p, q) => { p.set([-66, -20, 58][i], SWING.y - 4, [-3, -34, -34][i]); q.setFromAxisAngle(ZAXIS, 0.55 * Math.sin(t * 1.15 + i * 2)); }, build: () => { for (const s of [-1, 1]) k.box(0.14, 22, 0.14, P('paint', CREAM, { at: [0, -22, s * 1.4] })); k.box(0.34, 0.34, 3.4, P('gloss', RED, { at: [0, -22, 0] })); } });
  k.light([92, 56, 6], '#ffd08a', { radius: 32, intensity: 1 }); k.light([30, 57, 21], '#ffd08a', { radius: 34, intensity: 1.1 }); k.light([-30, 52, 20], '#8fc0ff', { radius: 32, intensity: 1.1 });
}

/** Somebody in a top hat, a box with a tail, and a saw. Seen against the light it is dreadful. It is made of paper. */
const PUPPETS: XZ[][] = [
  [[1.5, -9], [2.6, -2], [2.2, 3], [3, 5.2], [2, 7], [1.6, 11.4], [3.6, 9.6], [3.4, 15.4], [8, 15.4], [7.8, 9.6], [9.8, 11.4], [9.4, 7], [8.4, 5.2], [9.6, 2], [10, -4], [12.6, -6.4], [13.6, -3.4], [14.6, -3.8], [13.6, -8], [10, -9]],
  [[-11, -11], [-11, -4], [0.8, -4], [0.8, -6], [3.4, -4.6], [3.8, -1.6], [4.9, -1.6], [4.6, -5.6], [0.8, -8], [0.8, -11], [-0.6, -11], [-0.6, -13.4], [-1.6, -13.4], [-1.6, -11], [-8.8, -11], [-8.8, -13.4], [-9.8, -13.4], [-9.8, -11]],
  [[-11.2, -6.4], [-11.6, -4.4], [-12, -2], [-13.2, -3.8], [-14.6, -3.8], [-15.6, -2], [-16.2, -5], [-15.4, -7.8], [-13.4, -8.8], [-11.2, -8]],
];
const PAPERSAW: XZ[] = [[3.4, 3.6], [1.6, 4.6], [-0.4, 3.4], [-10, -5.4], [-8.6, -5.6], [-8.4, -6.4], [-6.6, -5.2], [-6.2, -5.9], [-4.4, -3.8], [-3.8, -4.4], [-2, -2], [-1.4, -2.6], [0.4, 0], [1, -0.4], [3.8, 1.8]];
/** A sheet across the bridge, high up, lit from behind: one runs through below it. */
function puppets(k: TrackKit): void {
  k.mat('spot', { color: '#ffdc94', shade: 'glow', emissive: 0.3, double: true, glsl: 'albedo *= .72 + .28*smoothstep(9., 2.5, length(wpos.yz - vec2(63.8, 12.5)));' });
  const at: V3 = [38, 63.8, 12.5], s = 0.41, w = 9, h = 6.4, cut = (line: XZ[]): XZ[] => line.map(([a, b]) => [a * s, (b - 1) * s]);
  k.group({ at, rot: 90 }, () => k.deco(() => {
    k.box(w * 2, h * 2, 0.06, { mat: 'spot', at: [0, -h, 0] }); for (const q of [-1, 1]) { k.box(w * 2 + 1, 0.6, 0.6, P('gloss', GOLD, { at: [0, q * h - 0.3, 0] })); k.box(0.6, h * 2, 0.5, P('gloss', PLUM, { at: [q * w, -h, 0] })); }
    for (const line of PUPPETS) k.extrude(cut(line), 0.24, P('paint', '#1b0f33'));
  }));
  k.deco(() => { for (const q of [-1, 1]) { const z = at[2] + q * w; k.tube([[at[0], at[1] + h, z], [at[0], canvas(at[0], z) - 0.3, z]], 0.14, P('paint', CREAM, { sides: 4, straight: true })); } });
  k.mover('papersaw', { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = 0.95 * Math.sin(t * 3.4); p.set(at[0], c.finalT < 0 ? at[1] + 0.66 * u : -400, at[2] - 0.75 * u); q.setFromAxisAngle(UP, Math.PI / 2); }, build: () => k.extrude(cut(PAPERSAW), 0.4, P('paint', '#1b0f33')) });
  k.sign({ at: [at[0] + 0.3, at[1] - h - 1.2, at[2]], rot: 90, size: [15, 2], text: 'IT IS ONLY PAPER. PROBABLY.', font: 'display', fg: INK, bg: CREAM, border: GOLD, shape: 'round' });
}

// ------------------------------------------------------------------------------------------------------------- in the rings

/** Where the band sat: its organ, which plays on without anybody, and an outline where the cannon used to be. */
export function organ(k: TrackKit): void {
  const [x, z] = ORGAN; k.group({ at: [x, 0, z], rot: 90 }, () => {
    k.deco(() => {
      k.box(30, 13, 9, P('gloss', '#7d2a55')); k.box(31, 1, 10, P('gloss', GOLD, { at: [0, 13, 0] })); k.box(31, 1.4, 10, P('gloss', GOLD)); k.box(17, 1, 3.4, P('gloss', GOLD, { at: [0, 6, 5.6] })); for (let i = 0; i < 14; i++) { k.box(1, 0.5, 2.6, P('gloss', WHITE, { at: [-7.2 + i * 1.1, 7, 5.8] })); if (i % 7 !== 2 && i % 7 !== 6) k.box(0.5, 0.5, 1.5, P('gloss', INK, { at: [-6.65 + i * 1.1, 7.4, 5.2] })); }
      for (let i = 0; i < 13; i++) { const u = (i - 6) / 6, h = 15 + 11 * Math.cos(u * 2.4) + 2; k.cyl(0.98, h, P('gloss', i % 2 ? GOLD : '#e8b45a', { at: [u * 13.6, 14, -0.6], sides: 12 })); k.cone(0.98, 1.6, P('gloss', GOLD, { at: [u * 13.6, 14 + h, -0.6], sides: 12 })); k.box(1.2, 0.7, 0.3, P('paint', INK, { at: [u * 13.6, 17, 0.35] })); }
      for (const q of [-1, 1]) { k.ball(3.4, P('glow', '#ff8a4a', { at: [q * 10.6, 5.4, 3.4], seg: 18, scale: [1, 1, 0.5] })); k.torus(3.6, 0.5, P('gloss', GOLD, { at: [q * 10.6, 5.4, 4.6], rot: [90, 0, 0], seg: 24, sides: 6 })); for (let j = -1; j < 2; j++) k.box(0.4, 6.6, 0.4, P('gloss', INK, { at: [q * 10.6 + j * 1.8, 2.1, 5.2] })); }
    });
    k.sign({ at: [0, 11, 4.6], size: [16, 2.6], text: 'NOBODY IS PLAYING THIS', font: 'display', fg: '#ffe08a', glow: 0.4 }); k.light([0, 15, 14], '#ff9a5a', { radius: 44, intensity: 1.5, flicker: 'candle' });
  });
  for (let i = 0; i < 4; i++) k.mover(`steam${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = (t * 0.42 + i * 0.25) % 1; p.set(x, 40 - 3 * Math.abs(i - 1.5) + u * 9, z - 9 + i * 6); q.setFromAxisAngle(UP, u * 2 + i); }, build: () => { k.ball(1.7, P('beam', WHITE, { seg: 9 })); k.ball(1.1, P('beam', WHITE, { at: [1.6, 1, 0.4], seg: 8 })); } });
  // where the cannon stood
  const y = Y.west + 0.06; chalk(k, [[-7, -4], [6, -4.6], [6, -2.6], [13, -2.4], [13, 2.4], [6, 2.6], [6, 4.6], [-7, 4]], [CANNON.x - 2, y, 21], 0, 0.62); evidence(k, [CANNON.x + 3, Y.west, 23.4], 90, 5); k.sign({ at: [CANNON.x - 4, Y.west + 6.4, 24.7], rot: 124, size: [10, 2.6], text: 'MISSING: ONE CANNON', font: 'display', fg: INK, bg: CREAM, border: RED, shape: 'round' });
  k.deco(() => { for (let i = 0; i < 7; i++) { const t = (195 + i * 25) * RAD; k.extrude([[-1.7, -1.6], [0, -1.6], [1.8, 0], [0, 1.6], [-1.7, 1.6], [-0.2, 0]].map(([a, b]): XZ => [-a, b]), 0.06, P('paint', i % 2 ? RED : '#ffd25a', { at: [TURN.at[0] + Math.sin(t) * TURN.r, Y.west + 0.03, Math.cos(t) * TURN.r], rot: [-90, t / RAD, 0] })); } });
  festoon(k, [198, 230, 270, 310, 342].map((d): V3 => { const s = d * RAD; return [TURN.at[0] - 2 + Math.sin(s) * 24.6, Y.west, Math.cos(s) * 24.6]; }), 10.4, BLUE, 5); k.light([TURN.at[0], 45, 0], '#ff9fd0', { radius: 40, intensity: 1.2 });
}

/** The parade never went home. It stands where it stopped, under dust sheets, and most of it is asleep. */
export function sheetParade(k: TrackKit): void {
  const r = HOME.r + 16.5, spot = (cx: number, deg: number): { at: V3; rot: number } => ({ at: [cx + Math.sin(deg * RAD) * r, 0, HOME.z - HOME.r + Math.cos(deg * RAD) * r], rot: deg - 90 }), all = [spot(HOME.x1, 82), spot(HOME.x1, 58), spot(HOME.x1, 34), spot(HOME.x1, 9), spot(HOME.x1 - 18, 0), spot(KICK2[0] + HOME.r - 4, -10)];
  all.forEach(({ at, rot }, i) => { k.group({ at, rot }, () => { k.blocker(8, 7, 15, {}); k.deco(() => {
    k.lathe([[8.6, 0.3], [7.4, 2.4], [6.8, 5.8], [0, 6.2]], P('sheen', i % 2 ? '#c9c4ee' : '#dcd6f4', { sides: 4, rot: 45, scale: [0.72, 1, 1.25] })); // the float
    if (i % 3 === 0) { k.lathe([[3, 0], [2.4, 3], [1.7, 4.6], [0, 5.4]], P('sheen', '#dcd6f4', { at: [0, 6, 2], sides: 12 })); for (const q of [-1, 1]) k.cone(0.9, 1.6, P('sheen', '#dcd6f4', { at: [q * 1.1, 10.6, 2], sides: 5 })); }
    else if (i % 3 === 1) { k.ball(3.4, P('sheen', '#c9c4ee', { at: [0, 7, -1], scale: [1, 0.95, 1.5], seg: 14 })); k.tube([[0, 8, 3.6], [0, 7.4, 6.4], [0, 4.4, 8.4]], 1, P('sheen', '#c9c4ee', { sides: 9 })); }
    else for (const q of [-3, 0, 3]) k.lathe([[1.5, 0], [1.1, 1.8], [0, 2.8 + (q ? 0 : 1.4)]], P('sheen', '#dcd6f4', { at: [0, 6, q * 1.4], sides: 9 }));
    for (const z of [-5, 0, 5]) k.tube([[-5.2, 1.4, z], [-5, 4, z + 0.5], [0, 6.36, z], [5, 4, z - 0.5], [5.2, 1.4, z]], 0.12, P('paint', RED, { sides: 4 }));
  }); if (i !== 2) eyes(k, i % 3 === 1 ? [0.4, 8.2, 4.1] : [-4.9, 3.4, i - 3], i % 3 === 1 ? 0 : -90, 1.9, i % 2 ? '#ffe45a' : '#ff9a6a'); }); });
  const s = spot(HOME.x1, 46); k.sign({ at: [s.at[0] - 3, 5, s.at[2] - 3], rot: 46 + 180, size: [12, 3], text: 'PARADE CANCELLED.\nPARADE DOES NOT KNOW', font: 'display', fg: CREAM, bg: RED, border: GOLD, shape: 'round' });
  festoon(k, [88, 60, 32, 4].map((d): V3 => [HOME.x1 + Math.sin(d * RAD) * (HOME.r + W + 1.4), 0, HOME.z - HOME.r + Math.cos(d * RAD) * (HOME.r + W + 1.4)]), 8, PLUM, 6);
}

/** Ring one: the pyramid has gone home, except for the one on top, whom nobody has told. The lions have alibis. The elephant is a suit on a hook. */
export function rings(k: TrackKit): void {
  const [x, z] = RING1.at; let y = 0; for (const [r, h, a, b] of [[19, 8.5, BLUE, CREAM], [14, 8, RED, CREAM], [9.5, 7.5, TEAL, CREAM], [5.6, 6, PLUM, CREAM], [3, 4, RED, GOLD]] as [number, number, Hex, Hex][]) { tub(k, [x, y, z], r, h, a, b); y += h; } k.spectator([x, y, z], 200, { pose: 'sleep' }); k.sign({ at: [x + 14.6, 13.6, z + 9.6], rot: 62, size: [12, 3], text: 'DAY 6. STILL ASLEEP.', font: 'display', fg: INK, bg: CREAM, shape: 'round' });
  const foot = (deg: number, r: number): XZ => [x + Math.sin(deg * RAD) * r, z + Math.cos(deg * RAD) * r], up = (deg: number): number => 4 + (10.4 * deg) / 180; for (const [deg, c, text] of [[104, PLUM, 'THE LION\nHAS AN ALIBI'], [140, TEAL, 'SO HAS\nTHIS ONE']] as const) { const [a, b] = foot(deg, 45), h = up(deg) + 0.4; tub(k, [a, 0, b], 4.4, h, c, CREAM); k.sign({ at: [a, h + 2.6, b], rot: deg + 150, size: [8, 3.4], text, font: 'display', fg: INK, bg: CREAM, border: GOLD, shape: 'round' }); eyes(k, [a - 1, h + 0.7, b], deg + 180, 2.2); }
  festoon(k, [84, 119, 157].map((d): V3 => { const [a, b] = foot(d, 39.9); return [a, up(d), b]; }), 7.4, RED);
  // two hooks and the cables of the suit, up to the canvas
  k.deco(() => { for (const hx of [47, 60]) for (const q of [-7, 7]) k.tube([[hx, 29.5, q - 16], [hx, 36, q - 16], [hx + 1, canvas(hx + 1, q - 16) - 0.4, q - 16]], 0.2, P('gloss', GOLD, { sides: 5, straight: true })); }); eyes(k, [73.2, 27.4, -18.6], 90, 2.4, '#ff7a5a');
  k.sign({ at: [33.6, Y.wire + 5.2, -5.4], rot: -90, size: [10, 2.6], text: 'OVER THE ELEPHANT.\nIT IS EMPTY.', font: 'display', fg: INK, bg: GOLD, shape: 'round' });
  // straight ahead where the road turns off to the way out: two thousand empty places and what they have to say
  k.board({ at: [-15, 8.4, 52], rot: 78, size: [15, 5], fg: '#ffe08a', bg: NAVY, small: CREAM, glow: 0.4, words: says([['1204 WITNESSES', 'all asleep at the time'], ['1203 WITNESSES', 'count again'], ['NOBODY SAW A THING', 'best nap of the season']]) }); k.group({ at: [-15, 0, 52], rot: 78 }, () => k.deco(() => { for (const q of [-6, 6]) k.box(0.5, 8, 0.5, P('gloss', GOLD, { at: [q, 0, -0.5] })); for (let i = 0; i < 3; i++) k.extrude([[1.4, 1.5], [-0.2, 1.5], [-1.6, 0], [-0.2, -1.5], [1.4, -1.5], [0, 0]], 0.2, P('glow', '#ffe08a', { at: [3.4 - i * 3.4, 3.6, 0] })); }));
  chalk(k, FISH.map(([a, b]): XZ => [a, b]), [0, 0.1, 128], 90, 3.4); evidence(k, [-6.6, 0, 134], 20, 6);
  k.light([x + 34, 20, z + 6], '#ffc07a', { radius: 40, intensity: 1.3 }); k.light([56, 40, -16], '#c0a0ff', { radius: 36, intensity: 1.2 }); k.light([-8, 45, -16], '#ff9fc0', { radius: 38, intensity: 1.1 }); k.light([30, 12, 58], '#ffd08a', { radius: 34, intensity: 1.2 });
}

/** He plays the theremin. He has been missing since lap one, he is fine, and he will want to know what all the fuss was about. */
const VICTIM: CatLook = { size: 1.05, chonk: 1.35, legs: 0.9, head: 1.05, ears: 1, earFold: 0, snout: 1, tail: 1.2, tailFluff: 0.9, fluff: 0.7, coat: { pattern: 'tuxedo', base: '#e9e2f4', second: '#ffffff', belly: '#ffffff' }, eyes: { left: '#7fb0ff', sleepy: 0.9 }, nose: '#ff9fb4', accessory: 'bowtie', accessoryColor: '#e2324c' };
/** Behind the hay. For two laps it is dark there; then the spotlight, which has looked everywhere else, stops. */
export function victim(k: TrackKit): void {
  const x = 6, z = HAY_Z - 9.6; haybale(k); for (let i = 0; i < 9; i++) for (let j = 0; j < (i % 3 === 1 ? 3 : 2); j++) k.place('bale', { at: [x + 20 - i * 4.7, j * 2.6, HAY_Z + 9.4 + (j % 2) * 0.3], rot: j * 5 - 4, solid: false });
  k.star('victim', VICTIM, { at: [x, 0.9, z], rot: 40, scale: 3.8, act: 'sleep', when: (_t, c) => c.finalT >= 0 }); k.box(9, 0.9, 5.6, P('hay', undefined, { at: [x, 0, z], round: 0.4, solid: false }));
  k.deco(() => { k.box(3, 3.6, 2, P('gloss', '#8b5433', { at: [x - 7, 0, z - 1] })); k.cyl(0.1, 4, P('gloss', GOLD, { at: [x - 8, 3.6, z - 1], sides: 6 })); k.torus(1, 0.1, P('gloss', GOLD, { at: [x - 5.2, 2.6, z - 1], rot: [90, 0, 0], seg: 14, sides: 5 })); });
  k.board({ at: [x - 9, 9.6, z - 1.4], rot: 62, size: [12, 4], fg: '#ffe08a', bg: '#3a1740', small: CREAM, glow: 0.35, words: says([['JUST HAY', 'nobody is behind it'], ['JUST HAY', 'stop asking'], ['THE VICTIM', 'is asleep. it is that kind of circus']]) });
  k.mover('found', { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = F.ease(0, 3, c.finalT); p.set(x + 30 * (1 - u) * Math.sin(t * 2), c.finalT < 0 ? -400 : 0, z + 1); q.identity(); }, build: () => k.lathe([[1.6, 44], [7.6, 0.2]], P('beam', '#ffe9a0', { sides: 20 })) });
  k.light([x, 12, z + 5], '#ffe0a0', { radius: 30, intensity: 1.8, look: 'found' });
  // the police line falls when the case is closed
  k.mover('line', { solid: false, motion: (_t, p, q, c) => { p.set(141, -7 * F.ease(0, 1.4, c.finalT), -45); q.setFromAxisAngle(UP, 66 * RAD); }, build: () => { for (const [y, r] of [[1.4, 3], [3.2, -4], [5, 2]] as const) k.box(15, 0.9, 0.08, P('gloss', TAPE, { at: [0, y, 0], rot: [0, 0, r] })); for (const e of [-7, 0, 7]) k.box(0.4, 6.4, 0.4, P('stripe', RED, { at: [e, 0, -0.2] })); k.sign({ at: [0, 4.4, 0.2], size: [12, 2.6], text: 'NOTHING TO SEE HERE', font: 'display', fg: INK, bg: CREAM, border: RED, shape: 'round' }); } });
  // the trick that never stops: a wand in the floor, and stars that go up round and round
  const [cx, cz] = LIFT.at; k.deco(() => { k.cyl(0.6, 9, P('gloss', INK, { at: [cx, 0, cz], rot: [0, 0, 9], sides: 10 })); k.cyl(0.64, 2, P('gloss', WHITE, { at: [cx - 1.4, 8.9, cz], rot: [0, 0, 9], sides: 10 })); }); k.sign({ at: [cx + 3, 10.4, cz - 18.5], rot: 58, size: [13, 3], text: 'LEVITATION\nstill going on', font: 'display', fg: '#ffe08a', bg: NAVY, border: GOLD, shape: 'round' });
  k.mover('levitate', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(cx, c.finalT < 0 ? -400 : 0, cz); q.setFromAxisAngle(UP, t * 1.7); }, build: () => { for (let i = 0; i < 26; i++) { const a = i * 0.62, r = 9.4 + (i % 3); k.extrude(STAR.map(([u, v]): XZ => [u * 0.8, v * 0.8]), 0.2, P('glow', [GOLD, PINK, '#9fe0ff'][i % 3], { at: [Math.sin(a) * r, 1 + i * 1.35, Math.cos(a) * r], rot: a / RAD })); } } }); k.light([cx, 14, cz], '#b0a0ff', { radius: 30, intensity: 1.4, look: 'found' });
}

/** Paws that glow in the dark, one after the other along these lines: somebody has walked home this way, and not on all fours. */
export function prints(k: TrackKit, lines: V3[][]): void {
  if (!k.hasProp('print')) k.prop('print', () => { const oval = (a: number, b: number, r: number, s: number): XZ[] => Array.from({ length: 8 }, (_, i): XZ => [a + Math.cos((i / 8) * 6.283) * r, b + Math.sin((i / 8) * 6.283) * s]); k.extrude(oval(0, 0, 0.5, 0.42), 0.03, P('glow', undefined, { rot: [-90, 0, 0] })); for (const t of [-0.55, 0, 0.55]) k.extrude(oval(t, 0.8 - Math.abs(t) * 0.35, 0.2, 0.24), 0.03, P('glow', undefined, { rot: [-90, 0, 0] })); }, { shadow: false });
  for (const L of lines) { let i = 0; for (const f of k.curve(L.map((p) => ({ p })), { step: 3.4 }).frames) { const q = i++ % 2 ? 1 : -1; k.place('print', { at: [f.pos.x + f.right.x * q * 0.9, f.pos.y + 0.14, f.pos.z + f.right.z * q * 0.9], rot: Math.atan2(f.tan.x, f.tan.z) / RAD + 180, scale: 1.35, tint: '#9fffc8', solid: false }); } }
}

