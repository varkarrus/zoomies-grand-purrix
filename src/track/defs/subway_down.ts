// MIND THE CAT, part 11: dressing below ground. Platform 1 with its one-cat band, the dark with everything that looks back, and Litter Square, where somebody very old is waiting for the sifting to be over.
import type { Hex, V3 } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';
import * as SP from '../props/street.ts';
import { BED, line, onLine, along, yawAt } from './subway_line.ts';
import { block, mainOff, sandY, SQ } from './subway_places.ts';
import { catHead } from './subway_people.ts';
import { BLUE, CREAM, GINGER, GREEN, INK, NAVY, PLUM, RED, TEAL, WELLS, YELLOW } from './subway_look.ts';
import { BRASS, clock, framed, globe, hanging, IRON, P, palm, ribbon, signal, WARM } from './subway_parts.ts';

/** Station on the line: a white ring on the road, as on the map, and its name to run over. `yaw` = the way everybody runs. */
export function stop(k: TrackKit, at: V3, yaw: number, r: number, name: string, c: Hex, o: { text?: boolean } = {}): void {
  const disc = (rr: number, y: number, col: Hex): void => void k.cyl(rr, 0.02, { mat: 'road2', tint: col, at: [at[0], at[1] + y, at[2]], sides: 40 }); k.deco(() => { disc(r, 0.07, NAVY); disc(r - 0.3, 0.085, '#fffaf0'); disc(r - 1.35, 0.1, c); disc(r - 1.65, 0.115, '#fff0d2'); });
  k.sign({ at: [at[0], at[1] + 0.17, at[2]], rot: [-90, yaw - 180, 0], size: [r * 1.05, r * 1.05], icon: 'paw', fg: c }); if (o.text === false) return;
  const a = (yaw * Math.PI) / 180, d = r + 2.1; k.sign({ at: [at[0] + Math.sin(a) * d, at[1] + 0.12, at[2] + Math.cos(a) * d], rot: [-90, yaw - 180, 0], size: [r * 1.9, 2.5], text: name, font: 'display', fg: NAVY });
}

// ------------------------------------------------------------------------------------------------ platform 1

export function purrsCross(k: TrackKit): void {
  // enamel signs up on the far wall, for those who travel by roof
  ([[-29.5, RED, 'SEE IT. BAT IT.\nSORTED.'], [-44.5, BLUE, 'KEEP YOUR TAIL\nCLEAR OF THE DOORS'], [-59.5, YELLOW, 'IF IT FITS,\nPLEASE SIT'], [-74.5, TEAL, 'LOST? GOOD.\nEXPLORE.'], [-89.5, PLUM, 'NINE OUT OF TEN CATS\nARE ON THE TRACK'], [-104.5, GREEN, 'FISH AND NAP\nZONES 1 TO 9']] as [number, Hex, string][]).forEach(([z, c, t]) => framed(k, [-7.3, 13.2, z], -90, 11, 5.4, c, c === YELLOW ? NAVY : '#fff8e6', t, undefined, CREAM));
  const X = -68.35, Z = -117.98; stop(k, [-50, 0, -16.5], 180, 5, 'PURRS CROSS', RED);
  // the bundle runs on along the wall, past the end wall and into the dark
  ribbon(k, [[X, 11, -18], [X, 11, -60], [X, 11, Z + 0.1]], { straight: true, step: 60 }); ribbon(k, [[X - 0.1, 11, Z], [-66, 11, Z], [-60, 8.7, Z], [-55.6, 8.7, Z]], { step: 1.5 });
  for (let i = 0; i < 5; i++) { const z = -44.5 - i * 15; if (i < 4) globe(k, [-59.4, 17, z], 8.6, 1.15); if (i < 3) globe(k, [-41.4, 18.4, z], 11, 1.15); } // none in front of what is written on the far wall
  for (const z of [-29.5]) globe(k, [-59.4, 17, z], 8.6, 1.15);
  // the portal: a mouse hole, if you ask a cat
  const arch = (r: number, top: number, n = 26): [number, number][] => Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = -1 + (2 * i) / n; return [-30.2 + t * r, 11.6 + (top - 11.6) * (1 - Math.abs(t) ** 2.6) ** (1 / 2.6)]; });
  k.deco(() => {
    const inn = arch(24.95, 19.2), out = arch(27.6, 21.6); for (let i = 0; i < 26; i++) k.extrude([inn[i], inn[i + 1], out[i + 1], out[i]], 1.5, { mat: 'gloss', tint: i % 2 ? CREAM : RED, at: [0, 0, Z + 0.5] });
    for (const s of [-1, 1]) { const x0 = -30.2 + s * 24.95, x1 = -30.2 + s * 27.6; if (s < 0) for (let i = 0; i < 4; i++) block(k, x1, x0, i * 2.9, i * 2.9 + 2.9, Z - 0.3, Z + 1.25, { mat: 'gloss', tint: i % 2 ? CREAM : RED }); else block(k, x0, x1, BED, 11.6, Z - 0.3, Z + 1.25, { mat: 'gloss', tint: CREAM }); }
    // over it: the name of the place in gold on blue, and what time it is
    block(k, -52.5, -8.5, 22.4, 25.6, Z - 0.2, Z + 0.35, { mat: 'gloss', tint: NAVY }); block(k, -52.8, -8.2, 22.1, 22.4, Z - 0.2, Z + 0.5, P(YELLOW)); block(k, -52.8, -8.2, 25.6, 25.9, Z - 0.2, Z + 0.5, P(YELLOW));
  });
  k.sign({ at: [-30.5, 24, Z + 0.38], size: [42, 2.5], text: 'TRAINS TO LUNCH AND POSSIBLY BACK', font: 'display', fg: '#ffe08a' }); clock(k, [-30.5, 28.2, Z + 0.9], 0, 2.2, { rim: RED });
  // friendly advice, with a demonstration
  k.deco(() => { k.box(11, 8.4, 0.4, { mat: 'gloss', tint: INK, at: [-62.3, 13.4, Z + 0.3], round: 0.18 }); for (const s of [-1, 1]) { k.cyl(1.62, 0.2, { ...P(GINGER), at: [-62.3 + s * 2.3, 19.2, Z + 0.45], rot: [90, 0, 0], sides: 24 }); k.cyl(1.3, 0.3, { mat: 'eye', uvAt: [100, 0], at: [-62.3 + s * 2.3, 19.2, Z + 0.5], rot: [90, 0, 0], sides: 24 }); } });
  k.sign({ at: [-62.3, 15.5, Z + 0.54], size: [10, 3.6], text: 'DARK AHEAD\nWIDEN PUPILS', font: 'display', fg: '#ffcf4a' });
  signal(k, [-54.7, 16.6, Z + 1.6], 0, '#6dff9a', { off: '#6a3040', s: 0.9 });
  hanging(k, [-50, 17.4, -66.5], 0, 13, 2.2, 'MIND THE GAP. IT MINDS YOU.', { bg: BLUE, rod: 12, back: 'THE GAP SAYS HELLO' });
  // the train is open: somebody has to say so
  hanging(k, [-41, 10.8, -48], 0, 9.4, 3.4, 'HOP IN.\nIT WILL NOT STOP', { bg: GREEN, rod: 17, back: 'YOU HOPPED OFF' }); for (const [x, z] of [[-45.4, -30.5], [-42.4, -33.8], [-39.4, -37.1]]) k.sign({ at: [x, 0.13, z], rot: [-90, -42, 0], size: [3.4, 3.4], icon: 'chevrons', fg: GREEN });
  // seats, plants, and a mirror nobody can pass
  for (const z of [-42, -93.6]) palm(k, [-66.6, 0, z], 0.95, z < -60 ? TEAL : BLUE); for (const [z, c] of [[-23, RED], [-62, TEAL]] as [number, Hex][]) framed(k, [-68.2, 1.9, z], 90, 5.6, 6.6, c, '#fff8e6', z < -60 ? 'BE THE\nTUNNEL' : 'WET FOOD\nDRY WIT', z < -60 ? 'moon' : 'fish');
  busker(k, [-61.6, 0, -112.6], 12);
}

/** One cat, one drum, one accordion, no sheet music. */
function busker(k: TrackKit, at: V3, yaw: number): void {
  const [x, y, z] = at, a = (yaw * Math.PI) / 360, fur: Hex = '#2f2b45';
  k.deco(() => k.group({ at, rot: yaw }, () => {
    k.cyl(3.4, 0.06, { ...P(PLUM), at: [0, 0.02, 0.3], sides: 28 }); k.cyl(3, 0.05, { ...P(YELLOW), at: [0, 0.05, 0.3], sides: 28 }); k.cyl(2.7, 0.05, { ...P(PLUM), at: [0, 0.07, 0.3], sides: 28 });
    k.cyl(1, 0.12, { ...P(NAVY), at: [2.5, 0.08, 2.4], sides: 16 }); k.cyl(0.6, 0.75, { ...P(NAVY), at: [2.5, 0.08, 2.4], sides: 14, open: true }); k.ball(0.32, { ...P(GINGER), at: [2.5, 0.75, 2.4], scale: [1.5, 0.7, 0.6], rot: [0, 30, 70], seg: 9 }); for (const [dx, dz] of [[0.2, 0.3], [-0.3, 0]]) k.cyl(0.22, 0.4, { mat: 'steel', tint: '#d9dee8', at: [2.5 + dx, 0.4, 2.4 + dz], sides: 9 });
    k.box(3.2, 2.2, 1.6, { ...P('#8a5038'), at: [-3.6, 0, -0.6], round: 0.12 }); k.cyl(0.72, 0.1, { ...P(INK), at: [-3.6, 1.1, 0.22], rot: [90, 0, 0], sides: 16 }); // his amplifier is a suitcase
    k.box(2.6, 3, 0.16, { ...P(CREAM), at: [4.2, 0.3, 0.2], rot: [-10, -24, 0] }); for (const s of [-1, 1]) k.box(0.14, 3.3, 0.14, { ...P('#8a5038'), at: [4.2 + s * 0.9, 0, s > 0 ? 0.5 : -0.2], rot: [-10, 0, 0] });
  }));
  k.group({ at, rot: yaw }, () => k.sign({ at: [4.18, 1.95, 0.02], rot: [-10, -24, 0], size: [2.4, 2.4], text: 'REQUESTS:\nNO', font: 'hand', fg: RED }));
  k.mover('busker', { solid: false, motion: (t, p, q) => { const b = Math.sin(t * 5.2), r = b * 0.06; p.set(x, y + Math.abs(b) * 0.22, z); q.set(Math.sin(a) * Math.sin(r / 2), Math.sin(a) * Math.cos(r / 2), Math.cos(a) * Math.sin(r / 2), Math.cos(a) * Math.cos(r / 2)); }, build: () => {
    k.lathe([[1.15, 0.3], [1.5, 1.2], [1.3, 2.6], [0.85, 3.7], [0.3, 4]], { ...P(fur), sides: 14 }); k.ball(1.05, { ...P(CREAM), at: [0, 1.9, 0.62], scale: [0.95, 1.35, 0.8], seg: 12 }); for (const s of [-1, 1]) k.ball(0.62, { ...P(CREAM), at: [s * 0.75, 0.3, 0.7], scale: [0.9, 0.6, 1.5], seg: 9 });
    catHead(k, [0, 4.75, 0.15], 1.18, fur, { muzzle: CREAM, eye: '#ffd84a' }); k.ball(0.95, { ...P(RED), at: [0.25, 5.75, -0.05], squash: 0.42, seg: 12 }); k.box(0.12, 0.3, 0.12, { ...P(RED), at: [0.25, 6.1, -0.05] });
    for (let i = 0; i < 9; i++) k.box(0.22, 1.7 - (i % 2) * 0.22, 1.1, { ...P(i % 2 ? CREAM : RED), at: [-0.88 + i * 0.22, 1.7, 1.75], rot: [0, (i - 4) * -4, 0] }); for (const s of [-1, 1]) { k.box(0.7, 2, 1.25, { mat: 'gloss', tint: RED, at: [s * 1.4, 1.56, 1.6], rot: [0, s * -18, 0], round: 0.12 }); for (let j = 0; j < 5; j++) k.box(0.3, 0.22, 0.1, { ...P(j % 2 ? INK : '#fffdf4'), at: [s * 1.42, 1.75 + j * 0.34, 2.28], rot: [0, s * -18, 0] }); k.tube([[s * 0.95, 3.2, 0.2], [s * 1.9, 2.7, 0.8], [s * 1.95, 2.5, 1.7]], 0.3, { ...P(fur), sides: 7, step: 0.4 }); k.ball(0.36, { ...P(CREAM), at: [s * 1.92, 2.5, 1.8], seg: 8 }); }
    k.cyl(1.85, 1.2, { ...P(TEAL), at: [0, 2.7, -1.1], rot: [90, 0, 0], sides: 22 }); for (const w of [0, 1.1]) k.torus(1.85, 0.13, { mat: 'gloss', tint: BRASS, at: [0, 2.7, -1.05 + w], rot: [90, 0, 0], seg: 24, sides: 5 }); for (const s of [-1, 1]) k.cyl(0.95, 0.06, { mat: 'gloss', tint: BRASS, at: [s * 0.55, 6.9, -0.5], rot: [0, 0, s * 62], sides: 16 }); k.box(0.12, 2.6, 0.12, { ...P(INK), at: [0, 4.4, -0.9] });
    k.tube([[0, 0.6, -1.2], [-0.8, 0.4, -2.2], [-1.9, 1, -2.4], [-2.1, 2.2, -2]], (s) => 0.24 - s * 0.08, { ...P(fur), sides: 7, step: 0.4 });
  } });
}

// ------------------------------------------------------------------------------------------------ the dark

/** What lives along a tunnel: `a` = offset of its left wall. Where there is a `hole`, the wall belongs to the Scratch Line. */
export function dark(k: TrackKit, u0: number, u1: number, a: number, first: number, hole?: readonly [number, number]): void {
  const L = u1 - u0, on = (u: number, off: number, y: number, rot: Rot, fn: () => void): void => onLine(k, u, () => k.group({ at: [-off, y, 0], rot }, fn));
  ribbon(k, along(u0, u1, a + 0.05, 9.05, 6), { h: 0.62, gap: 0.16, step: 6 }); // it glows a little: it has been staring at lamps since 1931
  k.deco(() => { for (let i = 0; i < 4; i++) k.sweep(along(u0, u1, a + 1.1 + i * 0.42, 13.1 + i * 0.42, 5).map((p, j) => ({ p: [p[0], p[1] - (j % 2) * 0.34, p[2]] as V3 })), [[-0.13, 0], [-0.09, 0.2], [0.09, 0.2], [0.13, 0]], { ...P([INK, RED, INK, TEAL][i]), step: 5 }); });
  for (let u = u0 + 16; u < u1 - 1; u += 16) on(u, a, 7.4, -90, () => k.place('cage', { at: [0, 0, 0.05], scale: 1.15, solid: false }));
  for (let i = 0; i * 5.2 < L - 2; i++) for (const s of [-1, 1]) { const u = u0 + 2 + i * 5.2; if (hole && u > hole[0] - 1 && u < hole[1] + 1) continue; k.place('stud', { at: line(u, mainOff(u) + s * 6.05, 0.02), rot: yawAt(u) + 180 + s * 6, scale: 1.15, solid: false }); }
  const nook = [[11, 10.9], [27, 12], [37, 10.4], [59, 11.4]]; nook.forEach(([d, y], i) => { if (d < L - 3) onLine(k, u0 + d, () => k.group({ at: [-a - 0.9, y, 0] }, () => { k.deco(() => k.box(2.4, 0.25, 1.7, { mat: 'steel', tint: '#6f7bb0', at: [0, -0.2, 0] })); k.place('stud', { at: [0, 0, 0], rot: 180 - 14 + (i % 2) * 8, scale: 2.7, solid: false }); })); });
  // the other railway company: front doors, letter box, one bicycle
  const doors: [number, string][] = [[12.2, 'RATS'], [28, 'MICE'], [44.8, 'NO CATS'], [60.4, 'TO LET']]; doors.forEach(([d, text], i) => { if (d > L - 3 || hole) return; onLine(k, u0 + d, () => k.group({ at: [-a - 0.02, 0, 0], rot: -90 }, () => { k.deco(() => {
    k.extrude([[-1.25, 0], [1.25, 0], [1.25, 1.9], [0.8, 2.75], [-0.8, 2.75], [-1.25, 1.9]], 0.3, P('#ffd98f')); k.extrude([[-0.95, 0], [0.95, 0], [0.95, 1.8], [0.6, 2.45], [-0.6, 2.45], [-0.95, 1.8]], 0.4, P([RED, GREEN, PLUM, BLUE][(i + first) % 4])); k.ball(0.12, { mat: 'gloss', tint: BRASS, at: [0.6, 1.1, 0.24], seg: 6 }); k.cyl(0.3, 0.1, { mat: 'glow', tint: '#ffe9a0', at: [0, 1.72, 0.18], rot: [90, 0, 0], sides: 10 }); k.box(2.2, 0.16, 1, { ...P('#8a5038'), at: [0, 0.02, 0.7] }); k.box(1.15, 1.05, 0.2, { mat: 'glow', tint: '#ffd070', at: [2.6, 0.9, 0.06] }); k.box(1.4, 1.3, 0.12, { ...P('#fff0d0'), at: [2.6, 0.78, 0.05] }); k.box(0.1, 1.05, 0.24, { ...P('#fff0d0'), at: [2.6, 0.9, 0.08] });
  }); k.sign({ at: [0, 3.3, 0.2], size: [2.6, 0.8], text, font: 'display', fg: CREAM, bg: NAVY }); })); });
  // signals, all of them in a good mood
  const sig: [number, Hex, string][] = [[17.5, '#6dff9a', 'GO'], [hole ? 27.6 : 33.4, '#ffcf4a', 'GO ANYWAY'], [49.5, '#ff5a4a', 'ALSO GO']]; for (const [d, c, text] of sig) if (d < L - 2) onLine(k, u0 + d, () => k.group({ at: hole ? [11.5, 4.7, 0] : [-a - 1.6, 5.4, 0], rot: 180 }, () => { signal(k, [0, 0, 0], 0, c, { s: 0.86, post: hole ? 3.7 : 0 }); if (!hole) k.deco(() => k.box(1.6, 0.3, 0.3, { ...P(IRON), at: [-1.2, 0, -0.3] })); k.sign({ at: [0, -2.4, 0.42], size: [3, 1.1], text, font: 'display', fg: CREAM, bg: INK }); }));
}

export function tunnels(k: TrackKit, one: [number, number, number], two: [number, number, number], hole: readonly [number, number]): void {
  dark(k, one[0], one[1], one[2], 0, hole); dark(k, two[0], two[1], two[2], 2);
}

// ------------------------------------------------------------------------------------------------ Litter Square

function castle(k: TrackKit, at: V3, s: number, flag: Hex, rot = 0): void {
  k.deco(() => k.group({ at, scale: s, rot }, () => { const c = { mat: 'stone', tint: '#f6d08c' as Hex }, tower = (x: number, z: number, r: number, h: number): void => { k.cyl(r * 1.12, h, { ...c, at: [x, -0.4, z], r2: r, sides: 12 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; k.box(r * 0.42, 0.42, r * 0.42, { ...c, at: [x + Math.sin(a) * r * 0.78, h - 0.45, z + Math.cos(a) * r * 0.78], rot: (i / 6) * 360 }); } };
    tower(0, 0, 1.15, 3.2); for (const [x, z] of [[-1.9, 1.3], [1.9, 1.3], [0, -2]]) tower(x, z, 0.72, 1.9); for (const [x, z, r] of [[0, 1.5, 0], [-1.1, -0.5, 58], [1.1, -0.5, -58]]) k.box(3, 1.3, 0.6, { ...c, at: [x, -0.3, z], rot: r }); k.extrude([[-0.42, 0], [0.42, 0], [0.42, 0.6], [0, 1], [-0.42, 0.6]], 0.08, { ...P('#8a5a34'), at: [0, 0, 1.82] });
    k.box(0.09, 2.2, 0.09, { ...P('#fffaf0'), at: [0, 2.7, 0] }); k.extrude([[0, 0], [1.5, 0.45], [0, 0.9]], 0.06, { ...P(flag), at: [0.05, 3.9, 0] });
  })); }

export function litter(k: TrackKit): void {
  stop(k, line(206, mainOff(206), 0.05), yawAt(206) + 12, 4.4, '', '#b98a6a', { text: false });
  const sand = (u: number, off: number, d = 0): V3 => line(u, off, sandY(u, off) + d);
  castle(k, sand(201, -44), 1.2, RED, 20); castle(k, sand(256, -49.6), 1.1, BLUE, -30); castle(k, sand(272, -46), 1.5, YELLOW, 60); castle(k, sand(233, -26.6), 0.95, GREEN, 40); castle(k, sand(253, -27), 1.2, RED, 10);
  k.deco(() => { const [x, y, z] = sand(206, -47.6); k.cyl(0.85, 1.5, { mat: 'gloss', tint: RED, at: [x, y - 0.1, z], r2: 1.15, sides: 14, rot: [0, 0, 14] }); k.box(0.24, 2.6, 0.24, { ...P(YELLOW), at: [x + 2, y - 0.3, z + 1], rot: [0, 0, -20] }); });
  // the old wall: three faded lines, faded advice, and lamps that went out one by one
  ribbon(k, along(SQ.u0 + 0.5, SQ.u1 - 0.5, -63.9, 4, 8), { colors: ['#5f78b8', '#c2a05a', '#b0605c'], h: 0.8, step: 8 });
  const ad = (u: number, bg: Hex, fg: Hex, text: string, icon: 'fish' | 'milk' | 'moon' | 'yarn'): void => onLine(k, u, () => k.group({ at: [62.2, 10.4, 0], rot: [0, -90, 0] }, () => k.group({ rot: [-14, 0, 0] }, () => framed(k, [0, 0, 0], 0, 9, 8.4, bg, fg, text, icon, '#7a5a3a')))); ad(191.5, '#d8b98a', '#5a3a4a', 'BATHS?\nNEVER AGAIN. 1931', 'milk'); ad(218, '#a8635c', '#ffe9c0', 'THE FUTURE\nIS TUNA', 'fish'); ad(246, '#5f7f86', '#ffe9c0', 'SLEEP. NOW\nIN COLOUR', 'moon'); ad(262, '#d8b98a', '#5a3a4a', 'STRING\nSTILL A PENNY', 'yarn'); ad(290, '#8a6a92', '#ffe9c0', 'SMOKED\nMACKEREL ONLY', 'fish');
  for (const [u, off, t] of [[203, -40, 9], [232, -30, -14], [262, -40, 20], [286, -34, -8]]) chandelier(k, line(u, off, 27.6), t);
  // gratings in the pavement, far above: this is where the sun gets in
  k.deco(() => { for (const [u, off, l] of WELLS) onLine(k, u, () => { k.box(l + 1, 0.5, l + 1, { ...P(IRON), at: [-off, 27.1, 0] }); k.box(l, 0.2, l, { mat: 'glow', tint: '#fff3cf', at: [-off, 27, 0] }); for (let i = 0; i < 6; i++) k.box(0.3, 0.3, l, { ...P(INK), at: [-off - l / 2 + (i + 0.5) * (l / 6), 26.8, 0] });
    for (const [dx, dz, r] of [[0, 0, 20], [0, 0, 110]]) k.group({ at: [-off + dx, 0, dz], rot: r }, () => { const h = 26, w = l * 0.52; k.quad([-w - 1.6, 0.6, 0], [w + 1.6, 0.6, 0], [w, h, 0], [-w, h, 0], { mat: 'beam' }); }); }); });
  onLine(k, SQ.u1 - 0.2, () => { framed(k, [49, 12.5, -0.4], 180, 15, 8.4, '#caa77a', '#4a3350', 'LITTER SQUARE\nCOME IN, SCRATCH, LEAVE', 'cat', '#7a5a3a'); });
  // whoever is asleep under the sand would like to stay there
  for (const [u, off, r] of [[242, -50, 30], [277, -43, -40], [196, -45, 10]]) { const [x, y, z] = sand(u, off); k.deco(() => k.group({ at: [x, y, z], rot: yawAt(u) + 180 + r }, () => { const f: Hex = r > 0 ? GINGER : r < -20 ? '#8f93a8' : '#fff3d6'; catHead(k, [0, 0.55, 0], 1.25, f, { asleep: true }); for (const s of [-1, 1]) k.ball(0.42, { ...P('#fff8e6'), at: [s * 0.8, 0.1, 1.1], scale: [1, 0.7, 1.3], seg: 9 }); k.tube([[2.2, -0.3, -1.6], [2.6, 1.1, -1.7], [2.3, 2, -1.5]], 0.22, { ...P(f), sides: 7, step: 0.5 }); })); k.sign({ at: [x, y + 2, z], rot: yawAt(u) + 180, size: [2, 0.9], text: 'z z z', font: 'hand', fg: CREAM }); }
}
function chandelier(k: TrackKit, at: V3, tilt: number): void {
  k.deco(() => k.group({ at, rot: [tilt * 0.4, tilt * 7, tilt] }, () => { k.box(0.14, 3.6, 0.14, { mat: 'gloss', tint: '#a8803c', at: [0, -3.6, 0] }); k.torus(2.4, 0.16, { mat: 'gloss', tint: '#a8803c', at: [0, -3.8, 0], seg: 22, sides: 5 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, x = Math.sin(a) * 2.4, z = Math.cos(a) * 2.4; k.tube([[0, -2.6, 0], [x * 0.5, -3.3, z * 0.5], [x, -3.8, z]], 0.07, { mat: 'gloss', tint: '#a8803c', sides: 5, step: 0.8 }); if (i !== 2) k.ball(0.45, { ...(i % 3 === 0 ? { mat: 'glow', tint: WARM } : P('#d8d0dc')), at: [x, -3.35, z], seg: 9 }); } }));
}
