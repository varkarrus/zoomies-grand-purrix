// Cardboard Kingdom, upstairs: the top shelf of the bedroom, which is an airport for paper planes; the marble run down from it; and the planes that fly home beside you.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { arc, BLUE, CREAM, GREEN, INK, mix, NAVY, ORANGE, paint, penned, PINK, type Pt, RAD, RED, sat, strut, tape, WHITE, X, Y, YELLOW, Z } from './cardboard_set.ts';

const q1 = new Quaternion(), v1 = new Vector3(), v2 = new Vector3();

/** Height of the runway, and the line it follows along the shelf. */
export const SHELF = { y: 44, z: -150 };
/** Runway: along the shelf, round the corner, and out over the edge on lolly sticks. */
export const RUNWAY: Pt[] = [{ p: [-104, 44, -150], w: 9 }, { p: [-28, 44, -150], w: 9 }, ...arc(-28, -122, 28, 90, 0, 44, 44, 9, 7).slice(1), { p: [0, 44, -105], w: 9 }];

/** `back` = on recycling day everybody comes the other way: no advice to jump, and no more flights. */
export function shelf(k: TrackKit, back = false): void {
  const y = SHELF.y; k.box(176, 2.4, 29, { mat: 'wood', at: [-20, y - 3, -152.5] }); k.deco(() => { for (const x of [-96, -30, 50]) k.extrude([[0, 0], [24, 0], [24, -2.6], [4, -22], [0, -22]], 3, { mat: 'wood', at: [x, y - 3, -167], rot: -90 }); });
  const r = k.road(RUNWAY, { mat: 'road', side: 'flute', thick: 0.6, curb: 'tape', curbH: 0.06, curbW: 0.9 }); penned(k, r.frames, '#c2453c', 1.5); k.box(20.4, 0.6, 13, { mat: 'road', at: [0, y - 0.7, -111.6] });
  // markings: threshold stripes, a dashed middle, and a last piece of advice
  const line = (p: V3, w: number, l: number, rot: number): void => tape(k, [p[0], p[1] + 0.01, p[2]], w, l, rot, WHITE); for (let i = -3; i <= 3; i++) { line([-97, y, -150 + i * 2.2], 1.1, 8, 90); line([i * 2.2, y, -109], 1.1, 6, 0); } for (let s = 22; s < r.length - 14; s += 8.5) { const f = r.at(s); line([f.pos.x, f.pos.y, f.pos.z], 0.6, 4, Math.atan2(f.tan.x, f.tan.z) / RAD); }
  if (!back) k.sign({ at: [-87, y + 0.1, -150], rot: [-90, -90, 0], size: [12, 8], text: '09', font: 'hand', fg: INK }); if (!back) k.sign({ at: [0, y + 0.14, -122.6], rot: [-90, 180, 0], size: [14, 6], text: 'JUMP', font: 'hand', fg: RED });
  k.deco(() => { // lolly-stick scaffold under the overhang, fairy lights along both sides
    for (const [x, z] of [[-9, -107], [9, -107], [-9, -121], [9, -121], [-14, -131]] as const) { strut(k, [x, y - 22, -138.4], [x, y - 0.7, z], 1.3, 0.6); strut(k, [x, y - 6, -138.4], [x, y - 1.2, z], 1.1, 0.5); } for (const z of [-107, -121]) k.box(21, 1.2, 0.7, { mat: 'stick', at: [0, y - 1.9, z] });
    const C = ['#ff7a6a', '#ffd45a', '#7fd0ff', '#9be27a']; r.frames.forEach((f, i) => { if (i % 4 === 0) for (const s of [-1, 1]) { const w = s * 9.9; if (Math.hypot(f.pos.x + f.right.x * w + 38.5, f.pos.z + f.right.z * w + 139.5) > 5.5) /* not where the marble run begins */ k.ball(0.42, { mat: 'lamp', tint: C[(i / 4 + (s > 0 ? 2 : 0)) % 4], at: [f.pos.x + f.right.x * w, y + 0.5, f.pos.z + f.right.z * w], seg: 6 }); } }); for (const s of [-1, 1]) k.add(G.tube(r.frames.filter((_, i) => i % 2 === 0).map((f): V3 => [f.pos.x + f.right.x * s * 9.9, y + 0.12, f.pos.z + f.right.z * s * 9.9]), 0.09, { sides: 4, step: 3 }), paint('#3f7a4c', [0, 0, 0]));
  });
  airport(k, y, back);
}

/** Terminal, tower, wind sock: whatever was in the kitchen bin that week. */
function airport(k: TrackKit, y: number, back: boolean): void {
  k.prop('dart', () => dart(k)); const park = (x: number, z: number, rot: number, tint: string, s = 1): void => { k.place('dart', { at: [x, y + 0.7 * s, z], rot, tint, scale: s, solid: false }); };
  for (const [x, rot, c] of [[-90, 30, '#ffe08a'], [-72, 24, '#bfe0f7'], [-54, 33, '#ffc7d6']] as [number, number, string][]) park(x, -163.4, rot, c, 0.72);
  // a gate to run through, with the sleeping passenger behind it
  for (const z of [-160.6, -139.2]) { k.cyl(1.7, 13, { mat: 'card', at: [-58, y - 0.6, z], sides: 14 }); k.torus(1.8, 0.3, paint(RED, [-58, y + 11.6, z], { seg: 14, sides: 5, solid: false })); } k.box(0.5, 4.6, 23.6, { mat: 'paper', at: [-58, y + 9.4, -149.9], solid: false }); k.sign({ at: [-58.3, y + 11.7, -149.9], rot: -90, size: [22, 4.2], text: 'KAT AIRWAYS', font: 'hand', fg: WHITE, bg: NAVY, border: CREAM }); k.sign({ at: [-57.7, y + 11.7, -149.9], rot: 90, size: [22, 4.2], text: back ? 'KAT AIRWAYS (shut)' : 'WELCUM TO THE SHELF', font: 'hand', fg: INK });
  // control tower: three tins and a jam jar
  k.group({ at: [-38, y - 0.6, -163] }, () => { k.cyl(3, 6, { mat: 'tin', sides: 18 }); k.cyl(3.05, 3.4, paint(RED, [0, 1.3, 0], { sides: 18, solid: false })); k.sign({ at: [0, 3, 3.1], size: [4.8, 2.2], text: 'TOONA', font: 'hand', fg: WHITE }); k.cyl(2.7, 5.4, { mat: 'tin', at: [0, 6, 0], sides: 18, solid: false }); k.cyl(2.75, 3, paint(BLUE, [0, 7.2, 0], { sides: 18, solid: false })); k.cyl(2.5, 3.8, paint('#cfeaf5', [0, 11.4, 0], { sides: 14, solid: false })); k.cyl(2.8, 0.9, paint(YELLOW, [0, 15.2, 0], { sides: 14, solid: false })); k.cyl(0.12, 4, { mat: 'stick', at: [0, 16, 0], sides: 4, solid: false }); k.ball(0.7, { mat: 'lamp', tint: '#ff7a6a', at: [0, 20.2, 0], seg: 7, solid: false }); });
  // departures, luggage, somebody who stamps passports, and what everybody brings home
  k.sign({ at: [-72.4, y + 11.8, -166.4], size: [20, 9.2], text: back ? 'DEPARCHERS\nHOME     packt\nMOON     packt\nBIN      now' : 'DEPARCHERS\nHOME     now\nMOON     shut\nFLOR     1 way only', font: 'hand', fg: '#ffe27a', bg: '#2b2f45', border: CREAM });
  k.deco(() => {
    for (const [x, z, w, h, d, c, r, up] of [[-46.4, -161.6, 5, 3.4, 1.8, RED, 14, 0], [-45.6, -162, 4.4, 3, 1.6, '#3f8f8a', -8, 3.4], [-49.8, -162.4, 3, 4.4, 1.7, ORANGE, 30, 0], [-26.8, -140.6, 4.6, 3, 1.8, BLUE, 200, 0]] as [number, number, number, number, number, string, number, number][]) k.group({ at: [x, y - 0.6 + up, z], rot: r }, () => { k.box(w, h, d, paint(c, [0, 0, 0], { round: 0.25 })); for (const s of [-1, 1]) k.box(0.4, h + 0.05, d + 0.06, paint(CREAM, [s * w * 0.28, 0, 0])); k.torus(0.6, 0.14, paint(INK, [0, h, 0], { rot: [90, 0, 0], seg: 10, sides: 4 })); k.box(1, 0.7, 0.1, paint(YELLOW, [w * 0.05, h * 0.4, d / 2 + 0.03], { rot: [0, 0, 12] })); });
    k.group({ at: [-27.6, y - 0.6, -163.2] }, () => { k.box(6.4, 1.2, 3.6, paint(RED, [0, 0, 0])); k.box(5.8, 1.4, 3, { mat: 'wood', at: [0, 1.2, 0] }); k.lathe([[0.9, 0], [0.7, 1.6], [1.5, 3], [1.7, 4], [1.1, 5], [0, 5.2]], { mat: 'match', at: [0, 2.6, 0], sides: 14 }); });
    // a snow globe with the whole kingdom in it, dragon included
    k.group({ at: [-63, y - 0.6, -163.6] }, () => { k.lathe([[0, 0], [3.7, 0], [3.9, 0.6], [3.3, 2.2], [0, 2.2]], paint('#3d5fa8', [0, 0, 0], { sides: 20 })); k.cyl(3.1, 0.3, paint(WHITE, [0, 2.2, 0], { sides: 18 })); for (const [x, z, h, c] of [[-1.9, -0.6, 1.7, YELLOW], [-0.8, -1.4, 2.4, PINK], [0.6, -1.5, 2, BLUE], [1.8, -0.7, 1.5, RED]] as [number, number, number, string][]) { k.box(1, h, 0.9, paint(c, [x, 2.4, z])); k.prism(1.1, 0.6, 1, paint(WHITE, [x, 2.4 + h, z])); } k.add(G.tube([[-1.9, 2.8, 0.9], [-0.6, 3.2, 1.3], [0.7, 2.8, 0.9], [1.7, 3.3, 1.2]], (u) => 0.32 + 0.2 * u, { sides: 6 }), paint('#4fb064')); k.ball(0.5, paint('#4fb064', [1.9, 3.7, 1.3], { seg: 7 })); for (let i = 0; i < 16; i++) k.ball(0.11, paint(WHITE, [Math.cos(i * 2.4) * (0.6 + (i % 4) * 0.6), 4 + (i % 5) * 0.62, Math.sin(i * 2.4) * (0.6 + (i % 3) * 0.6)], { seg: 4 })); k.ball(3.7, { mat: 'globe', at: [0, 5, 0], seg: 20 }); });
    k.sign({ at: [-63, y + 0.8, -159.7], size: [4.4, 1.2], text: 'GREETINGS', font: 'hand', fg: CREAM });
  });
  k.sign({ at: [-27.6, y + 8.4, -164.4], size: [9.6, 2.6], text: 'PASPORT PLEEZ', font: 'hand', fg: INK, bg: CREAM, border: INK });
  // wind sock: an actual sock
  k.group({ at: [14.6, y - 0.6, -131] }, () => { k.cyl(0.35, 13, { mat: 'tin', sides: 7 }); k.cyl(0.9, 0.5, paint(PINK, [0, 13, 0], { sides: 10, solid: false })); }); k.box(12, 2.4, 10, { mat: 'wood', at: [15, y - 3, -133] });
  k.mover('sock', { solid: false, motion: (t, p, q) => { p.set(14.6, y + 11.6, -131); q.setFromAxisAngle(Y, 0.35 + 0.3 * Math.sin(t * 1.3)).multiply(q1.setFromAxisAngle(X, -0.12 + 0.13 * Math.sin(t * 3.1))); }, build: () => { k.add(G.tube([[0, 0, 0.4], [0, 0, 3], [0, -0.2, 6], [0, -0.8, 8], [0, -0.7, 10.4], [0, -0.4, 11.6]], (u) => 1.25 + 0.25 * Math.sin(u * 5) - 0.35 * u, { sides: 10 }), { mat: 'stripes' }); k.ball(1.1, paint(RED, [0, -0.4, 11.6], { seg: 8 })); } });
  // and the ordinary things that live on a shelf, a hundred times too big
  H.bookRow(k, [-96, y - 0.6, -165.6], { length: 7, height: 4.6, depth: 1.4, scale: 4, solid: false, seed: 3 }); H.bookStack(k, [-16, y - 0.6, -161.6], { scale: 3.4, solid: false, seed: 2 }); H.alarmClock(k, [-5, y - 0.6, -160], { scale: 4.4, rot: -14, solid: false }); H.bookRow(k, [62, y - 0.6, -164.6], { length: 3, height: 5, depth: 1.6, scale: 4.4, solid: false, seed: 5 }); H.yarnBall(k, [8, y - 0.6, -139.8], { r: 0.8, scale: 3, color: '#e2523f', solid: false });
}

/** A paper dart, nose along +z, 12 long. */
function dart(k: TrackKit): void {
  for (const s of [-1, 1]) { k.quad([0, 0, 6.4], [s * 0.4, 0.3, -5.4], [s * 5.4, 1, -5.8], [s * 0.5, 0.2, 4.2], { mat: 'sheet' }); k.quad([0, 0, 6.4], [s * 0.4, 0.3, -5.4], [0, -2.1, -5.4], [0, -0.9, 0], { mat: 'sheet' }); }
}

/** They take off when you do. Every one of them ends in the painted sky, which is made of paper too, and slides down it. */
export function planes(k: TrackKit): void {
  const P: [string, V3[], number][] = [['#ffe08a', [[15, 45, -128], [13, 47, -96], [11, 33, -30], [15, 24, 40], [26, 31, 120], [30, 38, 180]], 0], ['#bfe0f7', [[-22, 45, -134], [-15, 48, -98], [-11, 36, -40], [-16, 23, 20], [-44, 30, 90], [-70, 40, 180]], 2.7], ['#ffc7d6', [[9, 46, -124], [12, 54, -84], [15, 47, -20], [13, 36, 40], [2, 36, 110], [-20, 47, 180]], 5.1]];
  P.forEach(([tint, line, off], i) => { const F = G.curve(line.map((p) => ({ p })), { step: 6 }), n = F.length - 1; k.mover(`plane${i}`, { solid: false, motion: (t, p, q) => {
    const u = (((t + off) / 8) % 1 + 1) % 1, w = sat(u / 0.86) * n, j = Math.min(n - 1, Math.floor(w)); p.copy(F[j].pos).lerp(F[j + 1].pos, w - j); p.y += 1.1 * Math.sin(t * 2 + off); v1.copy(F[j].tan).lerp(F[j + 1].tan, w - j).normalize(); const fall = sat((u - 0.86) / 0.14);
    p.y = mix(p.y, 1, fall * fall); q.setFromAxisAngle(Y, Math.atan2(v1.x, v1.z)).multiply(q1.setFromAxisAngle(X, u > 0.86 ? -1.35 : -Math.asin(v1.y))).multiply(q1.setFromAxisAngle(Z, u > 0.86 ? 0.2 : 0.3 * Math.sin(t * 1.7 + off * 2)));
  }, build: () => k.group({ scale: 0.9 }, () => { for (const s of [-1, 1]) { k.quad([0, 0, 6.4], [s * 0.4, 0.3, -5.4], [s * 5.4, 1, -5.8], [s * 0.5, 0.2, 4.2], { mat: 'sheet', tint }); k.quad([0, 0, 6.4], [s * 0.4, 0.3, -5.4], [0, -2.1, -5.4], [0, -0.9, 0], { mat: 'sheet', tint }); } }) }); });
}

/** Half a pipe of card, in bends, down to the street; the marbles have their own gutter beside it. Its lips grow out of the shelf and are gone again before the street. */
const LIPS = [7, 158];
const RUN: Pt[] = [{ p: [-40.4, 44.05, -143], w: 6 }, { p: [-35, 43.9, -132.6], w: 5.4 }, { p: [-32.4, 41.4, -120], w: 4.4 }, { p: [-34, 36, -106], w: 4.2 }, { p: [-39, 30, -89], w: 4.2 }, { p: [-33, 24, -73], w: 4.2 }, { p: [-23, 17.5, -60], w: 4.2 }, { p: [-17, 10.5, -48], w: 4.2 }, { p: [-12.6, 4.2, -37.5], w: 4.4 }, { p: [-9.4, 0.8, -29], w: 4.4 }, { p: [-7.6, 0.03, -23], w: 4.4 }];
export function marbleRun(k: TrackKit): Road {
  const r = k.sweep(RUN, (f) => Array.from({ length: 12 }, (_, i): [number, number] => { const a = (i / 11) * 2 - 1, lip = 2.4 * sat((LIPS[1] - f.s) / 24) * sat((f.s - LIPS[0]) / 16) + 0.05; return [a * f.w, lip * a * a * a * a]; }), { mat: 'card', surf: 'road' });
  const F = r.frames, off = (f: G.Frame): V3 => [f.pos.x + f.right.x * -7, f.pos.y + 0.5 + 1.3 * Math.sin(f.s * 0.11), f.pos.z + f.right.z * -7], gut = F.filter((f) => f.s > 12 && f.s < r.length - 26);
  k.add(G.sweep(G.curve(gut.filter((_, i) => i % 3 === 0).map((f) => ({ p: off(f) })), { step: 2 }), () => [180, 215, 250, 290, 325, 360].map((a): [number, number] => [Math.cos(a * RAD) * 1.7, Math.sin(a * RAD) * 1.7 + 1.2])), { mat: 'gutter', solid: false });
  k.deco(() => { for (let s = 26; s < r.length - 16; s += 17) { const f = r.at(s), l = Math.hypot(f.right.x, f.right.z), at = (x: number, y: number): V3 => [f.pos.x + (f.right.x / l) * x, y, f.pos.z + (f.right.z / l) * x]; for (const q of [-1, 1]) strut(k, at(q * 5.5, -0.4), at(q * 3.3, f.pos.y - 0.45), 1.1, 0.5); strut(k, at(-5, f.pos.y * 0.45), at(5, f.pos.y * 0.62), 0.9, 0.4); } });
  // three glass marbles that never tire of it
  for (let i = 0; i < 3; i++) k.mover(`marble${i}`, { solid: false, motion: (t, p, q) => { const u = ((t / 4.4 + i / 3) % 1 + 1) % 1, w = (0.25 * u + 0.75 * u * u) * (gut.length - 2), j = Math.floor(w); v1.set(...off(gut[j])); v2.set(...off(gut[j + 1])); p.copy(v1).lerp(v2, w - j); p.y += 1.1; q.setFromAxisAngle(X, w * 0.9); }, build: () => { k.ball(1.45, { mat: 'plastic', tint: ['#7fd0f0', '#a6e08a', '#ff9ab0'][i], seg: 14 }); k.torus(1.05, 0.42, paint([BLUE, GREEN, ORANGE][i], [0, 0, 0], { rot: [0, 0, 70], seg: 14, sides: 5 })); } });
  k.sign({ at: [-41.6, 49, -139.4], rot: -90, size: [11, 3.4], text: 'MARBELS', icon: 'arrowR', font: 'hand', fg: WHITE, bg: RED, border: CREAM }); strut(k, [-41.2, 43.4, -139.4], [-41.2, 50, -139.4]);
  return r;
}
