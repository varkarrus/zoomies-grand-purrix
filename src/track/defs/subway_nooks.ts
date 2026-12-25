// MIND THE CAT, part 16: nooks. A very old wall painting in Litter Square, the street where the rats live, and what lies on the floor between two places.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BED, DECK, HALL, onLine, STREET } from './subway_line.ts';
import { mainOff, SQ } from './subway_places.ts';
import { COR, KJ, RX } from './subway_far.ts';
import { BLUE, CREAM, GREEN, INK, NAVY, RED, TEAL, YELLOW } from './subway_look.ts';
import { framed, hanging, P, WARM } from './subway_parts.ts';

type Pt = [number, number];

/** Some things about this line have not changed since the Bronze Age. */
export function customerService(k: TrackKit): void {
  const GOLD: Hex = '#e8b23a', SKIN: Hex = '#b9603a';
  onLine(k, SQ.u1, () => k.group({ at: [37, 4.4, -0.2], rot: 180 }, () => k.deco(() => {
    const cut = (o: Pt[], c: Hex, z: number, d = 0.14): void => { k.extrude(o, d, { ...P(c), at: [0, 0, z] }); };
    // the plaster it is painted on: worn at the edges, as it should be
    cut([[-14.2, -3.4], [11.2, -3.4], [11.4, 1.2], [11, 2.6], [11.3, 6.9], [10.2, 7.7], [-6.4, 7.6], [-7.2, 7.1], [-13.4, 7.5], [-14.4, 6.2], [-13.9, 3]], '#dcb67c', 0, 0.3);
    k.box(25, 0.5, 0.1, { ...P(BLUE), at: [-1.4, -0.75, 0.16] }); k.box(25, 0.18, 0.12, { ...P(GOLD), at: [-1.4, -0.95, 0.17] }); k.box(24.2, 0.2, 0.1, { ...P(RED), at: [-1.6, 6.5, 0.16] }); for (let i = 0; i < 24; i++) k.prism(0.8, 0.5, 0.1, { ...P(i % 2 ? BLUE : GOLD), at: [-13.1 + i, 6.75, 0.17] });
    // the customer
    k.group({ at: [6.6, 0, 0.2] }, () => {
      k.box(4.6, 1.3, 0.12, { ...P(BLUE), at: [0.3, -0.5, 0] }); for (let i = 0; i < 4; i++) k.box(0.5, 1.02, 0.16, { ...P(i % 2 ? RED : GOLD), at: [-1.3 + i * 1.08, -0.36, 0] });
      k.group({ at: [0, 0.8, 0], scale: [0.92, 0.92, 1] }, () => {
        cut([[-1.6, 0], [-1.6, 0.3], [-1.05, 0.5], [-0.95, 2.4], [-1.15, 3.2], [-0.8, 4.05], [-1.3, 4.25], [-1.8, 4.5], [-1.72, 4.85], [-1.2, 5.25], [-1.08, 5.35], [-0.92, 6.35], [-0.35, 5.45], [-0.08, 5], [0.05, 4.3], [0.75, 3.3], [1.25, 2.2], [1.45, 1.2], [1.42, 0.42], [2.2, 0.4], [2.6, 0.8], [2.5, 1.7], [2.72, 1.95], [2.98, 1.6], [3.05, 0.7], [2.55, 0]], INK, 0.06);
        cut([[-1.18, 3.55], [-0.98, 3.95], [0.22, 4.12], [0.44, 3.6]], GOLD, 0.16, 0.1); cut([[-1.5, 4.72], [-1.15, 4.95], [-0.72, 4.82], [-0.5, 4.9], [-0.75, 4.66], [-1.1, 4.58]], '#8dff4a', 0.16, 0.08); k.ball(0.1, { ...P(INK), at: [-1.08, 4.76, 0.22], scale: [0.7, 1.4, 0.6], seg: 6 }); k.torus(0.16, 0.045, { ...P(GOLD), at: [-0.45, 5.3, 0.18], rot: [90, 0, 0], seg: 8, sides: 4 });
      });
    });
    // and the staff
    const kneel = (x: number): void => k.group({ at: [x, -0.45, 0.2] }, () => {
      cut([[-1.55, 0], [1.4, 0], [1.58, 0.35], [1.3, 0.78], [-0.2, 0.95], [-1.2, 0.9], [-1.8, 0.45]], SKIN, 0); cut([[-1.15, 0.72], [0.8, 0.68], [0.5, 1.75], [-0.55, 1.8], [-1.22, 1.2]], CREAM, 0.07); cut([[-0.48, 1.6], [0.45, 1.6], [0.78, 2.8], [-0.78, 2.8]], SKIN, 0.03); cut([[0.5, 2.85], [2.4, 2.72], [2.5, 2.46], [0.62, 2.36]], SKIN, 0.09); cut([[0.45, 2.25], [1.5, 1.95], [2.42, 2.36], [2.3, 2.56], [1.4, 2.28], [0.55, 2.55]], '#a65432', 0.05);
      cut([[-0.35, 2.78], [0.2, 2.78], [0.3, 3.06], [0.56, 3.12], [0.5, 3.32], [0.7, 3.48], [0.5, 3.68], [0.45, 4.1], [-0.35, 4.1]], SKIN, 0.05); cut([[-0.85, 2.75], [-0.28, 2.75], [-0.12, 3.3], [0.06, 3.86], [0.56, 3.9], [0.46, 4.26], [0, 4.46], [-0.55, 4.3], [-0.85, 3.7]], NAVY, 0.1); cut([[-0.74, 2.84], [0.74, 2.84], [0.4, 2.46], [-0.4, 2.46]], TEAL, 0.12, 0.08); k.ball(0.1, { ...P(INK), at: [0.28, 3.55, 0.14], scale: [1.7, 0.8, 0.4], seg: 6 });
    });
    kneel(1.2); kneel(-4.4); kneel(-10);
    cut([[2.7, 2.72], [4.5, 2.72], [4.1, 2.05], [3.1, 2.05]].map(([x, y]): Pt => [x, y + 0.2]), CREAM, 0.26); k.sign({ at: [3.6, 3.75, 0.24], size: [2, 1.7], icon: 'fish', fg: '#1f7f86' }); // fish
    cut([[-2.7, 2.2], [-1.2, 2.2], [-1.2, 3.2], [-0.85, 3.7], [-1.3, 3.3], [-2.6, 3.3], [-3.05, 3.7], [-2.7, 3.2]], '#a8682f', 0.26); // a box. A good one
    k.box(1.5, 0.26, 0.14, { ...P(NAVY), at: [-7, 1.98, 0.28], rot: [0, 0, 8] }); k.box(0.24, 0.26, 0.18, { ...P(RED), at: [-6.2, 2.1, 0.28] }); // something with a red light
    k.sign({ at: [-4.8, 5.4, 0.2], size: [16.2, 1.5], text: 'CUSTOMER SERVICE, 1300 BC', font: 'display', fg: '#5a3626' }); for (let i = 0; i < 8; i++) k.sign({ at: [-12.6 + i * 3.2, -2.1, 0.2], size: [1.5, 1.3], icon: i % 2 ? 'paw' : 'fish', fg: '#8a4a2a' });
  })));
  // it still works
  const at: V3[] = []; onLine(k, SQ.u1, () => { at.push(k.toWorld([34.6, 9.4, -0.75]), k.toWorld([33.6, 9.4, -0.75])); }); const onDot = (p: { set(x: number, y: number, z: number): unknown }, a: number, y: number): void => { const [m, n] = at; p.set(m[0] + (n[0] - m[0]) * a, m[1] + y, m[2] + (n[2] - m[2]) * a); };
  k.mover('dot', { solid: false, motion: (t, p, q) => { onDot(p, 2.2 * Math.sin(t * 0.9) + 1.6 * Math.sin(t * 2.3), 1.1 * Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.1)); q.set(0, 0, 0, 1); }, build: () => k.ball(0.24, { mat: 'glow', tint: '#ff4a4a', seg: 8 }) });
}

/** Below the edge of Litter Square, where only those who take the cable come by. */
export function ratTown(k: TrackKit): void {
  const X = 10.98, homes: [string, Hex][] = [['RAT AND\nBREAKFAST', RED], ['THE\nCHEDDAR\nARMS', GREEN], ['RATS', BLUE], ['TO LET\n(SMALL)', YELLOW], ['NO CATS\nPLEASE', TEAL]];
  k.deco(() => {
    for (let u = 188; u < 282; u += 3.1) onLine(k, u, () => { for (const y of [-3.3, -1.7]) if (k.rng.next() < 0.62) k.group({ at: [X, y, k.rng.next() - 0.5], rot: -90 }, () => { const lit = k.rng.next() < 0.7; k.box(0.74, 0.9, 0.1, P(CREAM)); k.box(0.52, 0.66, 0.14, { mat: lit ? 'glow' : 'paint', tint: lit ? WARM : '#20244a', at: [0, 0.12, 0] }); if (k.rng.next() < 0.35) k.box(0.8, 0.2, 0.36, { ...P('#3f9e5f'), at: [0, -0.16, 0.14] }); }); });
    homes.forEach(([text, c], i) => onLine(k, 193 + i * 18.4, () => {
      k.group({ at: [X, BED + 0.1, 0], rot: -90 }, () => { k.box(1.3, 1.9, 0.12, P(CREAM)); k.box(0.96, 1.66, 0.2, P(c)); k.ball(0.07, { ...P('#ffd24a'), at: [0.32, 0.8, 0.14], seg: 5 }); k.box(1.5, 0.14, 0.7, { ...P('#8f97ad'), at: [0, 0, 0.3] }); k.ball(0.17, { mat: 'glow', tint: WARM, at: [0, 2.2, 0.2], seg: 7 }); });
      k.box(1.3, 0.08, 0.08, { ...P(INK), at: [X - 0.62, -0.12, -0.9] }); k.sign({ at: [X - 0.68, -0.92, -0.9], rot: 180, size: [1.16, 1.44], text, font: 'display', fg: c === YELLOW ? NAVY : '#fff8e6', bg: c, double: true });
    }));
    // washing day
    for (const u of [205, 224, 243, 262]) onLine(k, u, () => { k.box(0.05, 0.05, 5, { ...P(CREAM), at: [X - 0.3, -0.72, 0] }); for (let i = 0; i < 6; i++) k.box(0.05, i % 3 === 1 ? 0.66 : 0.4, i % 2 ? 0.3 : 0.52, { ...P([RED, CREAM, TEAL, YELLOW][(i + u) % 4]), at: [X - 0.3, i % 3 === 1 ? -1.36 : -1.1, -2 + i * 0.8] }); });
  });
}

/** Chalk on the cobbles where the fan sets everybody down: hopscotch, one square for each life. It ends the way it should. */
export function chalk(k: TrackKit): void {
  const x0 = RX - 3, y = STREET + 0.05, d = 2.7, W: Hex[] = ['#fff6e2', '#ffc6d2', '#ffe9a0', '#bfe6ff'], flat = (z: number): [number, number, number] => [-90, -180 + z, 0]; let n = 0;
  [[0], [0], [0], [-1, 1], [0], [-1, 1], [0]].forEach((row, i) => { const z = -260.4 + i * d; for (const c of row) {
    const x = x0 - c * 1.35, last = i === 6, w = last ? 4.6 : 2.6, tint = W[(i + (c > 0 ? 1 : 0)) % 4], tilt = k.rng.next() * 2.4 - 1.2; n++;
    k.deco(() => k.group({ at: [x, y, z], rot: tilt }, () => { for (const s of [-1, 1]) { k.box(0.17, 0.02, d + 0.1, { mat: 'paint', tint, at: [(s * w) / 2, 0, 0] }); k.box(w + 0.1, 0.02, 0.17, { mat: 'paint', tint, at: [0, 0, (s * d) / 2] }); } }));
    k.sign({ at: [x, y + 0.03, z], rot: flat(tilt), size: last ? [3.9, 1.9] : [1.7, 2], text: last ? 'NAP' : String(n), font: 'hand', fg: tint });
  } });
  for (const [x, z, text, fg] of [[x0 + 8.6, -247, 'LANDED FINE', W[0]], [x0 - 8.4, -252, 'ME TOO', W[1]]] as const) { k.sign({ at: [x, y + 0.03, z], rot: flat(x > x0 ? 8 : -6), size: [3.8, 3.8], icon: 'cat', fg }); k.sign({ at: [x, y + 0.03, z - 2.7], rot: flat(x > x0 ? 8 : -6), size: [5, 1.2], text, font: 'hand', fg }); }
}

/** Where one floor ends and the next begins: something to cross. */
export function thresholds(k: TrackKit): void {
  const strip = (u: number, w: number, d: number, y: number): void => onLine(k, u, () => k.box(w, 0.07, d, { mat: 'hazard', at: [-mainOff(u), y, 0] }));
  k.deco(() => {
    strip(118.2, 13.8, 0.9, 0.04); strip(184, 13.4, 1.8, 0.06); strip(296, 13.4, 1.4, 0.06);
    // at the foot of the stairs
    k.box(13, 0.09, 5, { ...P(NAVY), at: [0, HALL, -49.4] }); k.box(12.2, 0.12, 4.2, { mat: 'sisal', at: [0, HALL, -49.4] });
  });
  k.sign({ at: [0, HALL + 0.15, -49.4], rot: [-90, -180, 0], size: [10.4, 2.1], text: 'WIPE ALL FOUR', font: 'display', fg: '#4a2f2a' });
  // on the ramp, where everybody else is told to walk
  const s = Math.atan2(DECK, KJ.ramp0 - KJ.ramp1); k.group({ at: [KJ.rx, DECK * 0.52, KJ.ramp0 + (KJ.ramp1 - KJ.ramp0) * 0.52], rot: [(-s * 180) / Math.PI, 180, 0] }, () => k.sign({ at: [0, 0.16, 0], rot: [-90, -180, 0], size: [9, 5], text: 'NO\nWALKING', font: 'display', fg: '#3a9a5c' }));
}

/** Up the ramp, one sign at a time. The wrong sides are for those who look back. */
export function oneByOne(k: TrackKit): void {
  const all: [string, string, Hex, Hex][] = [['DO NOT\nREAD', 'EITHER', RED, '#fff8e6'], ['THESE\nSIGNS', 'HERE', YELLOW, NAVY], ['WHILE\nRUNNING', 'TO SEE', BLUE, '#fff8e6'], ['TOO\nLATE', 'NOTHING', '#fff8e6', RED]];
  all.forEach(([text, back, bg, fg], i) => { const z = -382.4 - i * 12.2, y = (DECK * (KJ.ramp0 - z)) / (KJ.ramp0 - KJ.ramp1) + 7.9, x = KJ.x0 + 4.9;
    hanging(k, [x, y, z], 0, 6.4, 3.5, text, { bg, fg, back }); k.deco(() => { k.box(8.1, 0.34, 0.34, { ...P(NAVY), at: [KJ.x0 + 4.1, y + 1.75, z] }); k.box(0.5, 1.5, 0.7, { ...P(YELLOW), at: [KJ.x0 + 0.25, y + 1.2, z] }); k.ball(0.32, { ...P(YELLOW), at: [KJ.x0 + 8.2, y + 1.92, z], seg: 8 }); });
  });
}

/** The two slanted walls before the fan. They are honest about the fan. */
export function fanClub(k: TrackKit): void {
  const Y = DECK, H = 6.2, on = (x: number, z: number, yaw: number, fn: () => void): void => { const a = (yaw * Math.PI) / 180; k.group({ at: [x + Math.sin(a) * 0.45, Y, z + Math.cos(a) * 0.45], rot: yaw }, fn); };
  on(82, -311.2, -123, () => {
    framed(k, [4.35, 4, 0], 0, 4.7, H, '#fff3dc', NAVY, 'BEFORE', 'cat', YELLOW); framed(k, [9.95, 4, 0], 0, 4.7, H, '#fff3dc', NAVY, '', undefined, YELLOW); k.sign({ at: [9.95, 4.35 + H * 0.17, 0.24], size: [4.23, H * 0.27], text: 'AFTER', font: 'display', fg: NAVY });
    // the same cat
    k.deco(() => k.group({ at: [9.95, 4.35 + H * 0.62, 0.2], scale: [0.78, 0.78, 1] }, () => {
      const N = 21; k.extrude(Array.from({ length: N * 2 }, (_, i): Pt => { const a = (i / (N * 2)) * Math.PI * 2, r = i % 2 ? 1.5 : 2.32 + 0.22 * Math.sin(i * 2.7); return [Math.cos(a) * r, Math.sin(a) * r * 0.96]; }), 0.16, P(NAVY));
      for (const s of [-1, 1]) { k.extrude(([[0.5, 1.2], [1.75, 0.9], [1.7, 2.75]] as Pt[]).map(([x, y]): Pt => [x * s, y]).sort((a, b) => (s > 0 ? 0 : 1) || a[0] - b[0]), 0.18, P(NAVY)); k.ball(0.62, { ...P('#ffd24a'), at: [s * 0.72, 0.15, 0.1], scale: [1, 1, 0.24], seg: 10 }); k.ball(0.17, { ...P(INK), at: [s * 0.72, 0.15, 0.26], scale: [1, 1, 0.3], seg: 6 }); }
      k.box(0.46, 0.24, 0.2, { ...P('#ff8fa3'), at: [0, -0.72, 0.06] });
    }));
  });
  on(51, -308.2, 117, () => {
    k.deco(() => { k.box(11.4, 5.4, 0.3, { mat: 'gloss', tint: '#fff3dc', at: [0, 4.4, 0], round: 0.12 }); for (const y of [4.7, 9.35]) k.box(10.8, 0.16, 0.36, { ...P(RED), at: [0, y, 0] }); });
    k.deco(() => { k.cyl(1.5, 0.1, { ...P('#bcd9e6'), at: [-3.9, 7.95, 0.14], rot: [90, 0, 0], sides: 20 }); k.torus(1.5, 0.13, { ...P(NAVY), at: [-3.9, 7.95, 0.3], rot: [90, 0, 0], seg: 20, sides: 5 }); }); k.sign({ at: [1.6, 7.75, 0.2], size: [6.9, 2.4], text: 'FAN CLUB', font: 'display', fg: RED }); k.sign({ at: [0, 5.55, 0.2], size: [10, 1.1], text: 'MEETINGS ARE BRIEF', font: 'display', fg: NAVY });
  });
  // the president
  const p0 = k.toWorld([51 + 0.891 * 0.82 + 0.454 * 3.9, Y + 7.95, -308.2 - 0.454 * 0.82 + 0.891 * 3.9]), h = (117 * Math.PI) / 360; k.mover('president', { solid: false, motion: (t, p, q) => { const a = t * 3.1; p.set(p0[0], p0[1], p0[2]); q.set(Math.sin(h) * Math.sin(a), Math.sin(h) * Math.cos(a), Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a)); }, build: () => { for (let i = 0; i < 3; i++) k.group({ rot: [0, 0, i * 120] }, () => k.extrude([[-0.16, 0.2], [0.2, 0.16], [0.68, 0.54], [0.75, 0.98], [0.44, 1.24], [0.04, 1.19], [-0.18, 0.78]], 0.1, P(RED))); k.ball(0.32, { ...P(YELLOW), at: [0, 0, 0.05], scale: [1, 1, 0.6], seg: 8 }); } });
  // warning lights that warn of nothing, left and right of the way out
  k.deco(() => { for (const s of [-1, 1]) { k.box(1.1, 0.45, 1.1, { ...P(INK), at: [RX + s * 8.5, Y + 14.2, COR.shaft - 0.7] }); k.ball(0.75, { mat: 'beacon', at: [RX + s * 8.5, Y + 14.8, COR.shaft - 0.8], seg: 10 }); } });
}
