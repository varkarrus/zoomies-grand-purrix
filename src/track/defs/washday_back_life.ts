// TUMBLE DRY, who is still out: the start line, everybody taking the washing in, Nonna at her rope, the cave of the lost socks, notices of the Mayor; then what the race needs: items, kibble, things to knock over, zones, flyover.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { knockRow } from '../props/knockables.ts';
import * as N from '../props/nature.ts';
import { DRAIN, seaAt } from './washday_back_plan.ts';
import { PULLED } from './washday_back_ways.ts';
import { dressHigh } from './washday_dress_high.ts';
import { santaGatta, seafront, stairway, washers } from './washday_dress_low.ts';
import { dressNave } from './washday_dress_nave.ts';
import { belfry, donkey, gardens, inside, outside } from './washday_dress_top.ts';
import { NONNA } from './washday_high.ts';
import { board, lowerTown, nonnaAtHome, paint, pitch, roofLife, shirt, square, steam, terraceLife, underfoot } from './washday_life.ts';
import { AXIS, CHURCH } from './washday_low.ts';
import { BELFRY, onRidge } from './washday_top.ts';
import { trims } from './washday_trim.ts';
import { BLUE, GOLD, GREEN, INK, IRON, LEMON, MINT, PEACH, RED, ROSE, SKY, WHITE, YELLOW, flat, pose, sheet } from './washday_town.ts';

export function life(k: TrackKit): void {
  paint(k); trims(k); k.deco(() => { seafront(k); santaGatta(k); stairway(k, true); washers(k); }); dressHigh(k); k.deco(() => { gardens(k); donkey(k); outside(k); inside(k); belfry(k, true); }); dressNave(k);
  startLine(k); square(k); lowerTown(k); nonnaAtHome(k, true); terraceLife(k); roofLife(k); pitch(k); steam(k); underfoot(k, true);
  pulling(k); swept(k); carriers(k); cave(k); mayor(k); lamps(k); race(k);
}

/** The same shirts, other letters: whoever drives toward the lighthouse can read them. */
function startLine(k: TrackKit): void {
  const X = 49.5; for (const z of [-48, -20.8]) { k.cyl(0.42, 15.6, { mat: 'metal', tint: IRON, at: [X, 0, z], sides: 10 }); k.cyl(1, 0.8, { mat: 'curb', at: [X, 0, z], sides: 12 }); k.ball(0.8, flat(GOLD, [X, 16, z])); }
  k.tube([[X, 15, -48], [X, 14.1, -41], [X, 13.8, -34.4], [X, 14.1, -27.8], [X, 15, -20.8]], 0.09, { mat: 'metal', tint: WHITE, solid: false, sides: 5 }); k.box(2.6, 0.03, 18, { mat: 'chequer', at: [X + 0.5, 0.075, -34.2] });
  [...'TUMBLE DRY'].forEach((c, i) => { if (c === ' ') return; const z = -22.6 - i * 2.62, y = 13.8 + ((z + 34.4) / 13.6) ** 2 * 0.95; k.group({ at: [X, y, z], rot: 14 * Math.sin(i * 1.9) }, () => shirt(k, [0, 0, 0], [RED, YELLOW, SKY, WHITE, MINT, ROSE, '', BLUE, LEMON, RED][i] as Hex, c, [WHITE, INK, INK, RED, INK, INK, '', WHITE, INK, WHITE][i] as Hex, 90)); }); // the wind has them
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Nonna on her balcony, hauling. The socks come in at exactly the speed of a cat on a rail. */
function pulling(k: TrackKit): void {
  const P = PULLED, D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); const L = D[D.length - 1], n = 9, tints: Hex[] = [RED, WHITE, BLUE, YELLOW, ROSE, GREEN, WHITE, '#8a6fd0', RED];
  for (let j = 0; j < n; j++) k.mover(`sock on the line ${j}`, { solid: false, castShadow: false, motion: (t, p, q) => {
    const s = (t * 36 + (j * L) / n) % L; let i = 1; while (i < P.length - 1 && D[i] < s) i++; const u = (s - D[i - 1]) / (D[i] - D[i - 1]), a = P[i - 1], b = P[i]; p.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 0.2, lerp(a[2], b[2], u)); pose(q, Math.atan2(b[0] - a[0], b[2] - a[2]), 0.5 + 0.18 * Math.sin(t * 11 + j)); }, build: () => sock(k, tints[j], 1.25) });
  const at: V3 = [-85.6, NONNA, 135.2]; k.cyl(0.3, 5.4, { mat: 'metal', tint: IRON, at: [-84.4, NONNA, 132.2], sides: 8, solid: false }); k.torus(1.1, 0.24, { mat: 'metal', tint: GOLD, at: [-84.4, NONNA + 4.9, 131.6], rot: [90, 0, 0], seg: 18, solid: false }); H.basket(k, [-83.6, NONNA, 138], { scale: 0.7, fill: 'laundry', solid: false });
  k.mover('nonna', { solid: false, motion: (t, p, q) => { const u = Math.sin(t * 5.2); p.set(at[0] + 0.25 * u, at[1], at[2]); pose(q, -2.2, -0.16 + 0.14 * u); }, build: () => k.group({ at: [0, 0, 0], scale: 1.3 }, () => {
    const V = '#5b4a86', Z = '#ffd5b4', R = '#e6e2ee'; for (const s of [-1, 1]) k.ball(0.42, flat(RED, [s * 0.5, 0.25, 0.3], { scale: [0.85, 0.6, 1.4] })); k.cone(1.55, 3.2, { ...flat(V, [0, 0.35, 0]), sides: 14 }); k.box(1.5, 1.9, 0.2, flat('#fff3e0', [0, 0.8, 0.95], { rot: [-20, 0, 0] })); k.ball(1.05, flat(V, [0, 3.1, 0], { scale: [1.05, 1.05, 0.9] })); k.cone(1.4, 1.5, { mat: 'linenC', tint: ROSE, at: [0, 2.9, 0], sides: 14 });
    for (const s of [-1, 1]) { k.tube([[s * 0.95, 3.5, 0.1], [s * 1.15, 3.1, 1], [s * 0.3, 3.3, 2]], 0.28, { mat: 'paint', tint: V, sides: 7 }); k.ball(0.27, flat(Z, [s * 0.3, 3.35, 2.1])); }
    k.group({ at: [0, 4.5, 0.15], rot: [-6, 0, 0] }, () => { k.ball(0.8, flat(Z, [0, 0.2, 0.1])); k.ball(0.84, flat(R, [0, 0.34, -0.13])); k.ball(0.42, flat(R, [0, 1.12, -0.42])); k.ball(0.17, flat('#ffb79a', [0, 0.1, 0.92])); k.box(0.42, 0.09, 0.08, flat('#7a3a48', [0, -0.24, 0.84])); for (const s of [-1, 1]) { k.torus(0.24, 0.04, flat(GOLD, [s * 0.3, 0.22, 0.88], { rot: [90, 0, 0] })); k.ball(0.11, flat(INK, [s * 0.3, 0.22, 0.86])); k.box(0.42, 0.08, 0.08, flat(R, [s * 0.32, 0.56, 0.86], { rot: [0, 0, s * -20] })); } });
  }) });
}
/** One sock, hung by its hem at the origin. */
const sock = (k: TrackKit, tint: Hex, s = 1): void => k.group({ at: [0, 0, 0], rot: [0, 90, 0], scale: s }, () => { k.extrude([[-0.42, 0], [-0.42, -1.5], [-0.3, -2.15], [0.2, -2.3], [1.05, -2.25], [1.2, -1.85], [0.95, -1.5], [0.42, -1.3], [0.42, 0]], 0.26, { ...flat(tint, [0, 0, -0.13]) }); k.box(0.92, 0.36, 0.34, { ...flat(tint === WHITE ? RED : WHITE, [0, -0.42, 0]) }); });

/** What the storm has already taken: round and round, up out of the court, over the roofs and gone. Always at the rim, never in the way. */
function swept(k: TrackKit): void {
  const n = 7; for (let j = 0; j < n; j++) k.mover(`swept ${j}`, { solid: false, castShadow: false, motion: (t, p, q) => {
    const u = ((t + 5.6) / 5.6 + j / n) % 1, a = j * 2.3 + u * 15; p.set(-7 + 10.9 * Math.cos(a), 10 + 63 * u ** 0.8 + 700 * Math.max(0, u - 0.9), 63 + 72 * u + 9 * Math.sin(a)); pose(q, a * 1.3, 0.8 * Math.sin(t * 3 + j), 0.9 * Math.sin(t * 2.3 + j * 2)); }, build: () => {
    if (j === 2) { k.cone(3.2, 1.5, { ...flat(RED, [0, 0, 0]), sides: 8 }); k.cyl(0.12, 4, { mat: 'wood', at: [0, -2.6, 0], sides: 6 }); k.torus(0.45, 0.12, { mat: 'wood', at: [0.45, -2.6, 0], rot: [90, 0, 0], seg: 10, sides: 5 }); } // somebody's umbrella
    else if (j === 5) { k.cyl(2, 0.16, { mat: 'wicker', at: [0, 0, 0], sides: 16 }); k.cyl(1, 1, { mat: 'wicker', at: [0, 0.1, 0], r2: 0.8, sides: 12 }); k.cyl(1.06, 0.3, { ...flat(BLUE, [0, 0.12, 0]), sides: 12 }); } // and hat
    else sock(k, [RED, YELLOW, WHITE, BLUE, ROSE, WHITE, MINT][j], 1.5); } });
}

/** Cats with more washing than they can see over, there and back, along the edges of the road. */
function carriers(k: TrackKit): void {
  const run = (name: string, a: V3, b: V3, sec: number, coat: Hex, load: Hex[]): void => { const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); k.mover(name, { solid: false, motion: (t, p, q) => {
    const u = ((t / sec) % 2 + 2) % 2, f = u < 1 ? u : 2 - u; p.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f) + Math.abs(Math.sin(t * 9)) * 0.45, lerp(a[2], b[2], f)); pose(q, yaw + (u < 1 ? 0 : Math.PI), 0.1, 0.07 * Math.sin(t * 9)); }, build: () => {
    H.catFigure(k, coat, { size: 4.2, mood: 'shock', n: 9 }); for (const [i, c] of load.entries()) k.box(3 - i * 0.24, 0.62, 2.2 - i * 0.14, { ...flat(c, [0.12 * Math.sin(i * 2.4), 1.7 + i * 0.6, 1.9], { rot: [0, i * 13, 0] }), round: 0.2 }); } }); };
  run('carrier sea', [66, 0, -47.4], [122, 0, -47.4], 5.2, '#f2a65a', [WHITE, ROSE, SKY, LEMON, WHITE]); run('carrier square', [-38, 0, 3.6], [-16, 0, 5.4], 2.4, '#8f8fa8', [MINT, WHITE, PEACH]); run('carrier lane', [-50, 26.2, 79.2], [-24, 27.1, 79.2], 3, '#fff3e0', [SKY, LEMON, SKY, RED]); run('carrier terrace', [-131.6, 34.6, 186], [-131.6, 34.6, 176], 1.6, '#6f5a78', [WHITE, BLUE]);
}

/** Every sock anybody has ever lost is down here. */
function cave(k: TrackKit): void {
  const { y, z, x0, x1, w } = DRAIN, tints: Hex[] = [RED, WHITE, BLUE, YELLOW, ROSE, GREEN, MINT, '#8a6fd0', PEACH];
  k.prop('calza', () => sock(k, WHITE)); const drop = (at: V3, rot: [number, number, number], i: number, s = 1): void => void k.place('calza', { at, rot, tint: tints[i % 9], scale: s, solid: false });
  k.deco(() => {
    // the door of the machine
    k.torus(8.9, 0.9, { mat: 'metal', tint: '#dfe6f2', at: [-46.9, y + 8.4, z], rot: [0, 0, 90], seg: 36, sides: 10 }); k.torus(7.7, 0.35, { ...flat('#3a4468', [-47.4, y + 8.4, z], { rot: [0, 0, 90] }), seg: 36, sides: 6 }); k.group({ at: [-46.6, y + 18.2, z], rot: 270 }, () => { k.box(15, 3.4, 0.7, { ...flat('#eef2fa', [0, -0.2, 0]), round: 0.2 }); k.cyl(1.2, 0.6, { mat: 'metal', tint: '#c4cee0', at: [5.3, 1.5, 0.3], rot: [90, 0, 0], sides: 18 }); k.box(0.24, 1, 0.2, flat(RED, [5.3, 1.6, 0.95])); k.sign({ at: [-1.6, 1.5, 0.4], size: [9.6, 2.4], text: 'TUMBLE DRY', fg: '#2a5cc0', font: 'display' }); });
    // heaps in both gutters, garlands under the vault
    for (let h = 0; h < 14; h++) { const X = -12 + h * 11.8, s = h % 2 ? 1 : -1, n = 7 + (h * 5) % 5; k.ball(1.9, { ...flat(tints[h % 9], [X, y - 0.5, z + s * (w - 0.5)], { scale: [1.7, 0.75, 0.55] }), seg: 9 }); for (let i = 0; i < n; i++) { const a = i * 2.4; drop([X + 2.6 * Math.cos(a) * Math.sqrt(i / n), y + 1.5 - (1.1 * i) / n, z + s * (w - 0.6 - 0.7 * Math.abs(Math.sin(a)))], [70 + 30 * Math.sin(i * 3), i * 77, 0], h + i, 0.95); } }
    for (let g = 0; g < 6; g++) { const X = 4 + g * 26; k.tube([[X, y + 8.9, z - 4.6], [X, y + 8.4, z], [X, y + 8.9, z + 4.6]], 0.07, { mat: 'metal', tint: WHITE, sides: 4, step: 3 }); for (let i = 0; i < 6; i++) { const u = -3.6 + i * 1.44; drop([X, y + 8.42 + u * u * 0.024, z + u], [0, 90, 8 * Math.sin(i * 2 + g)], g * 2 + i, 0.66); } }
    for (const [X, t, c] of [[17, 'LOST SOCKS', '#c0405a'], [69, 'STILL LOST SOCKS', '#c0405a'], [121, 'FOUND: ONE CAT', '#2f8f5a']] as [number, string, Hex][]) k.group({ at: [X, y + 7, z], rot: 270 }, () => { k.box(8.4, 1.9, 0.2, { mat: 'wood', at: [0, -0.95, -0.14] }); k.sign({ at: [0, 0, 0.02], size: [8, 1.5], text: t, fg: c, bg: '#fff6de', font: 'hand' }); });
    for (const X of [0, 33, 66, 99, 132]) for (const s of [-1, 1]) { k.box(0.5, 0.2, 0.5, { mat: 'metal', tint: IRON, at: [X, y + 5.6, z + s * 6.1] }); k.ball(0.62, { mat: 'lamp', at: [X, y + 5.1, z + s * 6], seg: 8 }); }
  });
  for (const X of [-20, 16, 49, 82, 115, 146]) k.light([X, y + 5, z], '#ffcf8a', { radius: 26, intensity: 1 });
  // a regatta in the gutter; it has been going round for some time
  for (const [i, s] of [-1, 1].entries()) k.mover(`ducks ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = (t * 13 + i * 90) % (x1 - x0 - 8); p.set(x0 + 4 + u, y + 0.1 + 0.12 * Math.sin(t * 4), z + s * 5.7); pose(q, 0, 0.06 * Math.sin(t * 3)); }, build: () => { for (let j = 0; j < 3; j++) N.rubberDuck(k, [j * -3.4, 0, 0.5 * Math.sin(j * 2)], { scale: 0.5, rot: 90 }); } });
}

/** He has cancelled it. */
function mayor(k: TrackKit): void {
  const say = (at: V3, rot: number, w: number, h: number, text: string, post = 0): void => board(k, at, rot, w, h, text, post, false);
  say([-7.2, 24.6, 30.5], 180, 12.6, 4, 'STORM CANCELLED.\nThe Mayor'); say([AXIS + 9.2, 61.6, 151], 180, 6, 2.7, 'NO FLYING EITHER.\nThe Mayor', 9); say([-73.6, 25.6, 53.4], 20, 5.4, 2.7, 'NO SLIDING.\nThe Mayor', 3.4); say([DRAIN.x1 - 1.4, DRAIN.y + 8.4, DRAIN.z], 270, 8.4, 2.5, 'AND STAY OUT.\nThe Mayor'); say([AXIS + 14.2, 3.7, -50.2], 0, 8.4, 3.4, 'THOSE UP THERE\nARE NOT MINE.\nThe Mayor');
  // they are up there, where the wind is strongest
  k.mover('underpants', { solid: false, motion: (t, p, q) => { p.set(AXIS + 8.4 * Math.sin(t * 0.9), 70 + 2.4 * Math.sin(t * 1.7), 118 + 9 * Math.cos(t * 0.9)); const a = t * 1.3, r = 0.5 * Math.sin(t * 2.1); q.set(Math.sin(r) * Math.cos(a), Math.sin(a) * Math.cos(r), 0, Math.cos(a) * Math.cos(r)); q.normalize(); }, build: () => {
    for (const s of [-1, 1]) for (const f of [-1, 1]) k.quad([s * 5.6, 0, 0.1], [0, 0, 1.2 * f], [0, -4, 1.2 * f], [s * 6.2, -4.2, 0.1], { mat: 'hearts', solid: false }); for (const s of [-1, 1]) for (const f of [-1, 1]) k.quad([s * 6.2, -4.2, 0.1], [0, -4, 1.2 * f], [s * 1.2, -8, 1.1 * f], [s * 7, -7.6, 0.1], { mat: 'hearts', solid: false }); k.box(11.4, 0.9, 1.6, { mat: 'paint', tint: RED, at: [0, -0.9, 0], solid: false }); } });
}

/** Somebody has turned the lights on, at a quarter to twelve. */
function lamps(k: TrackKit): void {
  for (const [at, c, r] of [[[AXIS, 14, 12], '#ffcf8a', 26], [[-34, 33, 92], '#ffc47a', 24], [[24, 35, 92], '#ffc47a', 24], [[8, 40, 130], '#ffd9a0', 28], [[-40, NONNA + 9, 130], '#ffd9a0', 26], [[-58, 28, 62], '#a8e0ff', 24], [[64, 24, 40], '#ffc47a', 24], [[CHURCH[0], 16, CHURCH[1]], '#ffb86a', 34]] as [V3, Hex, number][]) k.light(at, c, { radius: r, intensity: 0.9 });
  for (const a of [104, 132, 160, 188, 216, 244]) { const p = seaAt(a, 7.4); k.cyl(0.22, 7, { mat: 'metal', tint: IRON, at: p, sides: 6, solid: false }); k.ball(0.8, { mat: 'lamp', at: [p[0], p[1] + 7, p[2]], solid: false, seg: 8 }); }
  for (const a of [118, 202]) { const p = seaAt(a, 6); k.light([p[0], p[1] + 6, p[2]], '#ffcf8a', { radius: 26, intensity: 0.9 }); }
  for (const z of [6, 22, 40]) for (const x of [-18.3, 4.3]) { const y = z < 17 ? 4 : z < 31 ? 8 : 11.4; k.cyl(0.16, 5, { mat: 'metal', tint: IRON, at: [x, y, z], sides: 6, solid: false }); k.ball(0.66, { mat: 'lamp', at: [x, y + 5.2, z], solid: false, seg: 8 }); }
  for (const [a, b] of [[[-40, 41.6, 76.9], [-19.6, 42, 76.9]], [[5.6, 42.4, 76.9], [49, 43, 76.9]]] as [V3, V3][]) sheet(k, a, b, 5, WHITE, [0.2, 0.7], 'linenA');
}

function race(k: TrackKit): void {
  const { y, z } = DRAIN;
  // items: tower, terrace, lane, drain; and something for everybody who takes the trouble
  k.items([27.3, 55.9, 174.7], 0, { count: 4, gap: 2.4 }); k.items([-142, 39.3, 152], 0); k.items([-34, 26.7, 86], 90); k.items([88, y, z], 90, { count: 4, gap: 2.6 });
  k.items([-6.8, 22.75, 38], 270, { count: 3, gap: 2.4 }); k.items([103.2, 8.6, -2], 5, { count: 2 }); k.items([-12, 38.6, 101], 0, { count: 2, gap: 4 }); k.items([PULLED[5][0], PULLED[5][1], PULLED[5][2]], 0, { count: 1, lift: 1.4 });
  // kibble: this way, and up there
  k.kibble([[AXIS, 9.6, 22], [AXIS, 14.6, 46]], 4); k.kibble([[AXIS, 23, 58], [AXIS, 45, 80], [AXIS, 54, 106], [AXIS, 64.6, 134]], 7, 0.4); k.kibble([onRidge(129, 51.4), onRidge(126, 52.4), onRidge(123, 51.4)], 3, 0.4); k.kibble([[-103, 48, 224], [-113, 43.6, 224]], 3); k.kibble([[-142, 41.6, 188], [-142, 43.6, 181], [-142, 42.6, 174]], 3, 0.4);
  k.kibble([[-33, 43, 130], [-26, 41.6, 130], [-19, 38, 130]], 3, 0.3); k.kibble([[-6, 40, 130], [2, 41, 130], [10, 38, 130]], 3, 0.3); k.kibble([[-85, 18, 44], [-77, 8, 30], [-66, -1, 22.6]], 5, 0.6); k.kibble([[8, y + 0.4, z - 3], [54, y + 0.4, z + 3]], 5); k.kibble([seaAt(140, -3), seaAt(176, -3), seaAt(212, -3)], 5, 0.8);
  k.kibble(PULLED.slice(2, 9), 6, 0.9); k.kibble([[-28, 22.6, 38], [-15, 24, 38]], 3, 0.6); k.kibble([[24, 23, 30], [36, 17.6, 26], [52, 17, 25]], 4, 0.6); k.kibble([[97, 8.6, 24], [103, 8.8, 0], [101, 9, -12]], 4); k.kibble([[-12, 37.4, 90], [-12, 42.6, 120]], 4, 0.6);
  // things that would rather be on the ground
  k.knockKind('calzaTonda', { radius: 0.75, height: 1.1, sound: 'soft', build: () => { k.ball(0.72, { ...flat(WHITE, [0, 0.6, 0], { scale: [1, 0.82, 1] }), seg: 9 }); k.torus(0.5, 0.17, { ...flat(RED, [0, 0.95, 0], { rot: [14, 0, 0] }), seg: 12, sides: 5 }); } }); // two socks who have found each other
  for (const [x, d] of [[-4, 2.4], [1, -1.6], [27, 0.6], [33, -3.4], [37, 3.4], [71, -0.8], [77, 3], [108, -2.6], [112, 1.8], [134, 0], [139, -3.4]]) k.knock('calzaTonda', [x, y + 0.03, z + d], { rot: x * 31, scale: 1.1 });
  knockRow(k, ['pot', 'plant', 'bottle'], [-17.4, 8.05, 20], [-17.4, 8.05, 29], 4, { rot: 0, scale: 1.2 }); knockRow(k, ['lantern', 'pot'], [-84, NONNA, 123], [-88.6, NONNA, 123], 2, { scale: 1.1 });
  k.zone('reverb', [60, y + 5, z], [204, 12, 16]); k.zone('reverb', [CHURCH[0], 17, CHURCH[1]], [51, 18, 51]); k.zone('reverb', [-55, NONNA + 7, 130], [54, 14, 32]); k.zone('reverb', [10, BELFRY - 2, 175], [44, 18, 44]);
  k.zone('camera', [-55, NONNA + 7, 130], [54, 14, 32], { cam: { dist: 0.86, height: 0.85 } }); k.zone('camera', [CHURCH[0], 17, CHURCH[1]], [48, 17, 48], { cam: { dist: 0.9, height: 0.9 } }); k.zone('camera', [60, y + 5, z], [204, 12, 16], { cam: { dist: 0.92, height: 0.9, fov: 1.06 } }); k.zone('camera', [AXIS, 52, 98], [26, 60, 96], { cam: { dist: 1.2, height: 1.1, fov: 1.06 } });
  k.zone('trigger', [AXIS, 14, 44], [24, 12, 6], { name: 'sfx:thunder' }); k.zone('trigger', [AXIS, 40, 74], [24, 40, 6], { name: 'sfx:whoosh' }); k.zone('trigger', [-85, 18, 45], [13, 12, 6], { name: 'sfx:flood' }); k.zone('trigger', [156, y + 4, z], [6, 10, 16], { name: 'sfx:thunder' });
  k.flyover({ from: [-120, 58, -150], to: [-30, 24, -84], lookFrom: [0, 40, 60], lookTo: [-7, 44, 90], dur: 3.8 }, { from: [8, 78, 210], to: [-56, 60, 200], lookFrom: [-24, 50, 196], lookTo: [-140, 38, 190], dur: 3.4 }, { from: [190, 22, -70], to: [84, 9, -38], lookFrom: [172, -8, 0], lookTo: [44, 4, -34], dur: 4 });
}

