// MIND THE CAT, part 10: dressing for the first third of the lap. Ticket hall, milk bar, and the escalators down into the mouth of a very large cat.
import type { Hex, V3 } from '../../core/types.ts';
import * as SP from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { ESC, block, cornerAt, escY, GLASS_Y, row } from './subway_places.ts';
import { HALL } from './subway_line.ts';
import { BLUE, CREAM, GINGER, GREEN, INK, NAVY, PLUM, RED, TEAL, YELLOW } from './subway_look.ts';
import { BRASS, clock, framed, globe, hanging, IRON, P, palm, ribbon, ropes, sconce, torchere, WARM } from './subway_parts.ts';

const H = HALL, W = 15.75; // floor, and half the clear width of the ticket hall
const RIB = 14.4; // lower edge of the ribbon above the hall floor

// ------------------------------------------------------------------------------------------------ ticket hall

/** Windows of the ticket office: z of their middle, what the blind says, who is on duty. */
const DESKS: [number, string, 'sit' | 'sleep' | 'loaf' | 'wave', number][] = [[-31, 'TICKETS', 'sit', 3], [-19.6, 'MORE TICKETS', 'wave', 7], [-8.2, 'COMPLAINTS', 'loaf', 9], [3.2, 'CLOSED', 'sleep', 1]];
export const OFFICE = { z0: -37.5, z1: 9.7, y0: 3, h: 5.4, w: 7.4, desks: DESKS };

function office(k: TrackKit): void {
  const { z0, z1, y0, h, w } = OFFICE, x = W, zc = (z0 + z1) / 2, L = z1 - z0;
  k.blocker(1.4, 19, L + 1, { at: [x + 0.72, H, zc] }); // the wall has holes now, the way past it has not
  k.deco(() => {
    // the room behind: pigeonholes, a kettle, and the employee of every month
    block(k, x + 8.2, x + 8.6, H, H + 12, z0 - 1, z1 + 1, P('#c9854a')); block(k, x + 0.1, x + 8.4, H + y0 - 0.4, H + y0 - 0.1, z0 - 1, z1 + 1, P('#7a4a30')); block(k, x + 0.1, x + 8.4, H + 11, H + 11.3, z0 - 1, z1 + 1, P('#f6dfb0')); for (const z of [z0 - 1, z1 + 1]) block(k, x + 0.1, x + 8.4, H, H + 12, z - 0.2, z + 0.2, P('#b5723c'));
    for (let i = 0; i < 4; i++) { const z = DESKS[i][0]; globe(k, [x + 4.4, H + 8.6, z], 1.6, 0.7); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) k.box(0.1, 1.1, 1.2, { ...P([CREAM, '#8f5a34', RED, YELLOW, '#8f5a34', TEAL][(r * 5 + c * 7 + i) % 6]), at: [x + 8.1, H + 4 + r * 1.35, z - 2.8 + c * 1.4] }); }
    // the front: panelled wood, brass rail, pilasters, fascia
    block(k, x - 1.1, x, H, H + y0 - 0.35, z0, z1, { mat: 'wood', tint: '#e08a5a' }); block(k, x - 1.5, x + 0.3, H + y0 - 0.35, H + y0 + 0.05, z0 - 0.2, z1 + 0.2, { mat: 'wood', tint: '#ffd9a8' }); block(k, x - 1.2, x, H, H + 0.5, z0 - 0.05, z1 + 0.05, P(NAVY));
    k.tube([[x - 1.75, H + 1.2, z0], [x - 1.75, H + 1.2, z1]], 0.14, { mat: 'gloss', tint: BRASS, sides: 7, straight: true, step: 20 }); row(z0 + 1, z1 - 1, 9, (z) => k.box(0.8, 0.16, 0.16, { mat: 'gloss', tint: BRASS, at: [x - 1.4, H + 1.12, z] }));
    row(z0 + 5.8, z1 - 5.8, 4, (z) => { for (let i = -1; i <= 1; i++) k.box(0.12, 1.5, 2.9, { ...P('#a8562f'), at: [x - 1.12, H + 0.75, z + i * 3.4], round: 0.05 }); });
    const top = y0 + h; block(k, x - 0.9, x, H + top, H + top + 2.4, z0, z1, { mat: 'gloss', tint: BLUE }); block(k, x - 1.3, x, H + top + 2.4, H + top + 2.8, z0 - 0.3, z1 + 0.3, P(YELLOW)); for (const z of [z0 + 0.6, ...DESKS.slice(1).map((d) => d[0] - 5.7), z1 - 0.6]) k.box(0.9, h, 1.5, { mat: 'wood', tint: '#e08a5a', at: [x - 0.4, H + y0, z] });
    for (const [z, , pose] of DESKS) { k.box(0.16, h + 0.1, w + 0.9, { mat: 'glass', at: [x - 0.3, H + y0, z] }); k.cyl(0.9, 0.24, { mat: 'gloss', tint: BRASS, at: [x - 0.52, H + y0 + 1.9, z], rot: [0, 0, 90], sides: 16 }); k.cyl(0.66, 0.3, { ...P(INK), at: [x - 0.5, H + y0 + 1.9, z], rot: [0, 0, 90], sides: 14 }); k.box(0.5, 0.35, 2.6, { ...P(BRASS), at: [x - 1, H + y0, z] }); if (pose === 'sleep') k.box(0.1, 2.1, w + 0.8, { ...P('#f7e2b4'), at: [x - 0.1, H + top - 2.1, z] }); }
  });
  for (const [z, text, pose, coat] of DESKS) { k.spectator([x + 1.5, H + y0, z + (pose === 'loaf' ? 1.6 : -0.2)], -90, { pose, coat }); k.sign({ at: [x - 0.42, H + y0 + h - 0.85, z], rot: -90, size: [w - 0.6, 1.15], text, font: 'display', fg: pose === 'sleep' ? RED : '#fff8e6' }); }
  k.sign({ at: [x - 0.45, H + y0 + 1.1, 5.6], rot: -90, size: [2.6, 1.6], text: 'BACK IN\n9 LIVES', font: 'hand', fg: NAVY, bg: CREAM });
  k.sign({ at: [x - 0.96, H + y0 + h + 1.2, zc], rot: -90, size: [40, 1.9], text: 'TICKETS   HUMANS 2.80   CATS FREE   BOXES HALF PRICE', font: 'display', fg: '#fff8e6' });
}

/** Mosaic paws, fish and roundels along the blind wall behind the turnstiles. */
export function hall(k: TrackKit): void {
  office(k);
  k.deco(() => {
    for (const s of [-1, 1]) block(k, s > 0 ? W - 0.12 : -W, s > 0 ? W + 0.1 : -W + 0.22, H + 0.9, H + 3.1, s > 0 ? 9.9 : -50, s > 0 ? 106 : 62, { mat: 'metro', tint: '#5f8fe0' }); block(k, W - 0.12, W + 0.1, H + 0.9, H + 3.1, -50, -37.7, { mat: 'metro', tint: '#5f8fe0' }); // glazed dado
    for (const [a, b] of [[9.9, 106], [-50, -37.7]]) block(k, W - 0.3, W + 0.1, H + 3.1, H + 3.45, a, b, P(BLUE)); block(k, -W - 0.1, -W + 0.4, H + 3.05, H + 3.4, -50, 62, P(BLUE));
  });
  // the ribbon: both sides of the hall, along the far wall, round the corner, and down
  ribbon(k, [[W - 0.05, H + RIB, -50], [W - 0.05, H + RIB, 105.7]], { straight: true, step: 40 }); ribbon(k, [[-W + 0.05, H + RIB, -50], [-W + 0.05, H + RIB, 62]], { straight: true, step: 40 });
  const c = [32, 40, 50, 60, 70, 80, 90].map((t) => cornerAt(t, 0.72).p), dip = (i: number): number => { const f = Math.min(1, Math.max(0, i / 7)); return RIB - (RIB - 11) * f * f * (3 - 2 * f); };
  ribbon(k, [[W, H + RIB, 105.85], [-20, H + RIB, 105.85], [-34, H + RIB, 105.85], ...c.map((p, i): V3 => [p[0], H + dip(i), p[2]]), [-64.35, H + 11, 67], [-64.35, H + 11, 61.8]], { step: 2 });
  // lamps, clock, banners
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) globe(k, [s * 9.4, H + 14.6, -41 + i * 24 + (i > 2 ? 4 : 0)], 7, 1.05);
  clock(k, [0, H + 14.4, 9], 180, 2.5, { rim: RED, double: true, hang: 8 });
  for (const [z, bg, text, icon] of [[-11, RED, 'MIND\nTHE\nCAT', 'cat'], [25, BLUE, 'STAND\nON THE\nLEFT\nPAW', 'paw'], [43, GREEN, 'NAP\nZONE\nAHEAD', 'moon']] as [number, Hex, string, 'cat'][]) banner(k, [-W + 0.55, H + 3.8, z], 90, 4.6, 9.6, bg, text, icon);
  for (const z of [-29, 7]) sconce(k, [-W + 0.1, H + 9.5, z], 90, 1.15); // on the piers between the windows
  // blind wall beyond the turnstiles: three framed classics and a row of seats
  framed(k, [W - 0.2, H + 4.2, 26], -90, 11, 8, '#f6dfb0', NAVY, 'VISIT LITTER SQUARE\nSOFT. WARM. YOURS.', 'paw', RED); framed(k, [W - 0.2, H + 4.2, 54], -90, 9, 8.6, PLUM, '#ffe08a', 'NIGHT TRAINS\nFOR NIGHT CATS', 'moon'); framed(k, [W - 0.2, H + 4.2, 88], -90, 12, 8, TEAL, '#fff8e6', 'SARDINE CLASS\nTRAVEL TIGHTER', 'fish');
  for (const z of [40, 64.5, 98]) sconce(k, [W - 0.12, H + 8.4, z], -90, 1.15);
  ropes(k, [[10.4, H, -35], [10.4, H, -28], [10.4, H, -21], [10.4, H, -14], [10.4, H, -7], [10.4, H, 0], [10.4, H, 7]]);
  for (const [x, z] of [[13.2, 13.6], [-13.4, -47], [13.4, -47.6], [-13.6, 9.8], [13.6, 103], [-13.8, 57.5], [-61, 103.6]]) palm(k, [x, H, z], 1.05, x > 0 ? '#2f6fd6' : '#c9602a');
  // up in the beams: whoever lives here does not need a ticket
  for (const [x, z, r] of [[-7, -27.5, 40], [-5.4, -27.5, -30], [6.6, 32.5, 120], [-8, 68.5, 80]] as [number, number, number][]) SP.bird(k, [x, GLASS_Y + 8.5 * (1 - Math.abs(x) / 17) - 0.2, z], { rot: r, scale: 0.6, kind: 'pigeon' });
  // sunshine, visibly
  shafts(k);
  // over the turnstiles
  hanging(k, [-8.7, H + 9.4, 38.6], 180, 8.6, 2.2, 'HUMANS PAY', { bg: RED, rod: 8, back: 'HUMANS OWE' }); hanging(k, [0, H + 9.4, 38.6], 180, 7.6, 2.2, 'CATS', { bg: GREEN, rod: 8, icon: 'arrowU', back: 'YOU AGAIN' }); hanging(k, [8.7, H + 9.4, 38.6], 180, 8.6, 2.2, 'HUMANS PAY', { bg: RED, rod: 8, back: 'HUMANS OWE' });
  // spotlit network map, with an honest arrow
  k.deco(() => { for (const x of [-18, -9, 0, 9]) { k.box(0.16, 0.16, 2.6, { ...P(IRON), at: [x - 4, H + 15.6, 104.7] }); k.cyl(0.42, 0.9, { ...P(INK), at: [x - 4, H + 15.3, 103.2], rot: [120, 0, 0], r2: 0.62, sides: 10 }); k.ball(0.5, { mat: 'glow', tint: WARM, at: [x - 4, H + 14.95, 103.5], seg: 8 }); } });
  k.sign({ at: [3.5, H + 2.7, 105.5], rot: 180, size: [9.4, 1.4], text: 'YOU ARE HERE. WHY?', font: 'display', fg: RED });
}

/** Cloth banner on a pole, hanging from the wall. */
export function banner(k: TrackKit, at: V3, rot: number, w: number, h: number, bg: Hex, text: string, icon?: 'cat' | 'paw' | 'fish' | 'moon'): void {
  k.deco(() => k.group({ at, rot }, () => { k.extrude([[-w / 2, 0.9], [0, 0], [w / 2, 0.9], [w / 2, h], [-w / 2, h]], 0.12, P(bg)); k.extrude([[-w / 2 + 0.3, 1.2], [0, 0.42], [w / 2 - 0.3, 1.2], [w / 2 - 0.3, 1.45], [0, 0.7], [-w / 2 + 0.3, 1.45]], 0.16, P('#fff3d6')); k.cyl(0.16, w + 1, { mat: 'gloss', tint: BRASS, at: [-w / 2 - 0.5, h, 0], rot: [0, 0, -90], sides: 7 }); for (const x of [-1, 1]) k.ball(0.28, { mat: 'gloss', tint: BRASS, at: [x * (w / 2 + 0.5), h, 0], seg: 8 }); }));
  k.group({ at, rot }, () => { const m = icon ? w * 0.72 : 0; if (icon) k.sign({ at: [0, h - 0.4 - m / 2, 0.09], size: [m, m], icon, fg: '#fff3d6' }); k.sign({ at: [0, (h - m) / 2 + 0.75, 0.09], size: [w - 0.8, h - m - 2.6], text, font: 'display', fg: '#fff3d6' }); });
}

/** Light through the glass roof, one sheet per bay, along the sun's own direction. */
function shafts(k: TrackKit): void {
  const d: V3 = [-0.45 / 0.78, -1, -0.36 / 0.78], y1 = GLASS_Y + 3, y0 = H + 0.4, n = y1 - y0; k.deco(() => {
    for (let i = 0; i < 11; i++) for (const x of [15, 5.5]) { const z = -40 + i * 12, a: V3 = [x, y1, z], b: V3 = [x, y1, z + 8.6]; if (i % 3 === 2 && x < 9) continue; k.quad([a[0] + d[0] * n, y0, a[2] + d[2] * n], [b[0] + d[0] * n, y0, b[2] + d[2] * n], b, a, { mat: 'shaft' }); }
    for (let i = 0; i < 4; i++) for (const x of [-26, -44]) { const z = 20 + i * 24, m = GLASS_Y + 6 - y0; k.quad([x + d[0] * m, y0, z + d[2] * m], [x + d[0] * m, y0, z + 9 + d[2] * m], [x, y0 + m, z + 9], [x, y0 + m, z], { mat: 'shaft' }); }
  });
}

// ------------------------------------------------------------------------------------------------ the milk bar

/** The kiosk in the middle of the U-turn. */
export function kiosk(k: TrackKit): void {
  const c: V3 = [-25, H, 72], at = (a: number, r: number, y: number): V3 => [c[0] + Math.sin(a) * r, H + y, c[2] + Math.cos(a) * r], D = Math.PI / 180;
  k.cyl(9.5, 3.4, { mat: 'gloss', tint: CREAM, at: c, sides: 36 }); k.cyl(10, 0.45, { mat: 'wood', at: [c[0], H + 3.4, c[2]], sides: 36 });
  k.deco(() => {
    k.cyl(9.62, 0.6, { ...P(NAVY), at: c, sides: 36 }); k.cyl(9.6, 0.34, { ...P(RED), at: [c[0], H + 2.9, c[2]], sides: 36 }); k.torus(10, 0.14, { mat: 'gloss', tint: BRASS, at: [c[0], H + 3.6, c[2]], seg: 48, sides: 5 });
    for (let i = 0; i < 18; i++) { const a = i * 20 * D, p = at(a, 9.56, 0.85); k.box(2.2, 1.8, 0.14, { ...P(i % 2 ? BLUE : '#8fb8f0'), at: p, rot: i * 20, round: 0.06 }); } // quilted front
    // column, shelves of bottles, canopy with a scalloped edge
    k.cyl(3.2, 9.6, { mat: 'metro', at: [c[0], H + 3.4, c[2]], sides: 24 }); for (let r = 0; r < 3; r++) { const y = 4.9 + r * 1.9; k.cyl(4.4, 0.16, { mat: 'wood', at: [c[0], H + y, c[2]], sides: 28 }); for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + r * 0.14, p = at(a, 3.95, y + 0.16), q = (i * 5 + r * 3) % 7; if (q < 4) { k.cyl(0.24, 0.72, { ...P('#fffdf4'), at: p, sides: 8 }); k.cyl(0.12, 0.34, { ...P(q < 2 ? RED : BLUE), at: [p[0], p[1] + 0.72, p[2]], sides: 7 }); } else if (q < 6) k.cyl(0.3, 0.42, { mat: 'gloss', tint: q < 5 ? TEAL : GINGER, at: p, sides: 9 }); } }
    const n = 24, R = 11.4; for (let i = 0; i < n; i++) { const a0 = (i / n) * 360, col = i % 2 ? CREAM : RED; k.group({ at: [c[0], H + 10.6, c[2]], rot: a0 }, () => { k.add(slice(R, 3.4, 2.6, 360 / n), { ...P(col) }); k.box(R * 2 * Math.sin(Math.PI / n) + 0.04, 0.9, 0.12, { ...P(col), at: [0, -0.9, R * Math.cos(Math.PI / n) - 0.02], rot: 0 }); for (const e of [-1, 1]) k.cyl(R * Math.sin(Math.PI / n) / 2, 0.13, { ...P(col), at: [(e * R * Math.sin(Math.PI / n)) / 2, -0.9, R * Math.cos(Math.PI / n) - 0.11], rot: [90, 0, 0], sides: 10 }); }); }
    k.cyl(3.6, 1.1, { ...P(BLUE), at: [c[0], H + 12.9, c[2]], sides: 24 }); for (let i = 0; i < 10; i++) { const p = at(i * 36 * D + 0.2, 7.4, 0); globe(k, [p[0], H + 8.9, p[2]], 1.6, 0.5); }
    // stools, and what is on the counter
    for (let i = 0; i < 8; i++) { const p = at((i * 24 + 6) * D, 12.1, 0); k.cyl(0.75, 0.16, { mat: 'gloss', tint: BRASS, at: p, sides: 12 }); k.cyl(0.14, 2, { mat: 'gloss', tint: BRASS, at: p, sides: 6 }); k.cyl(0.8, 0.4, { ...P(i % 2 ? RED : TEAL), at: [p[0], p[1] + 2, p[2]], sides: 14 }); }
    for (const [a, q] of [[24, 0], [44, 1], [84, 0], [100, 2], [140, 0], [184, 1], [330, 0]]) { const p = at(a * D, 9, 3.85); if (q === 0) { k.cyl(0.34, 0.95, { ...P('#fffdf4'), at: p, r2: 0.4, sides: 10 }); k.tube([[p[0], p[1] + 0.4, p[2]], [p[0] + 0.24, p[1] + 1.6, p[2]]], 0.05, { ...P(RED), sides: 5, straight: true, step: 1 }); } else if (q === 1) { k.cyl(0.95, 0.12, { ...P('#ffffff'), at: p, sides: 16 }); k.ball(0.34, { ...P('#7fa8d9'), at: [p[0], p[1] + 0.28, p[2]], scale: [2, 0.7, 1], seg: 9 }); } else for (let j = 0; j < 4; j++) k.cyl(0.7 - j * 0.06, 0.2, { ...P(j % 2 ? '#8a5038' : CREAM), at: [p[0], p[1] + j * 0.2, p[2]], sides: 14 }); }
  });
  for (let i = 0; i < 5; i++) { const a = 20 + i * 52, p = at(a * D, 3.66, 13.4); k.sign({ at: p, rot: a, size: [4, 0.95], text: i % 2 ? 'FISH' : 'MILK BAR', font: 'display', fg: '#fff8e6' }); }
  for (let i = 0; i < 4; i++) { const a = 8 + i * 46, p = at(a * D, 9.7, 1.75); k.sign({ at: p, rot: a, size: [4.6, 1.3], text: ['MILK', 'MORE MILK', 'WARM MILK', 'NO DOGS'][i], font: 'display', fg: '#fff8e6', bg: RED, shape: 'round' }); }
  // the bottle on the roof goes round. It always has
  k.mover('bottle', { solid: false, motion: (t, p, q) => { p.set(c[0], H + 14, c[2]); const a = t * 0.35; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => k.group({ rot: [0, 0, 9], scale: 0.92 }, () => {
    k.lathe([[0.1, 0], [1.7, 0], [1.85, 0.4], [1.85, 4], [1.5, 5], [0.85, 6], [0.8, 7], [0.95, 7.2], [0.95, 7.5]], { mat: 'gloss', tint: '#fffdf4', sides: 20 }); k.cyl(1, 0.7, { mat: 'gloss', tint: RED, at: [0, 7.4, 0], sides: 18 }); k.cyl(1.9, 1.9, { mat: 'gloss', tint: BLUE, at: [0, 1.4, 0], sides: 20 }); for (const s of [0, 180]) k.group({ rot: s }, () => k.sign({ at: [0, 2.35, 1.95], size: [2.6, 1.5], text: 'MILK', font: 'display', fg: '#fff8e6' }));
  }) });
}
/** One segment of a round tent roof, rising from radius R at y 0 to radius r at height h; centred on +z. */
function slice(R: number, r: number, h: number, deg: number): { p: number[]; n: number[]; uv: number[]; i: number[] } {
  const a = (deg * Math.PI) / 360, s = Math.sin(a), c = Math.cos(a), l = Math.hypot(h, (R - r) * c), ny = ((R - r) * c) / l, nz = h / l; const p = [-s * R, 0, c * R, s * R, 0, c * R, s * r, h, c * r, -s * r, h, c * r]; return { p: [...p, ...p], n: [...Array.from({ length: 4 }, () => [0, ny, nz]).flat(), ...Array.from({ length: 4 }, () => [0, -ny, -nz]).flat()], uv: new Array(16).fill(0), i: [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6] };
}

// ------------------------------------------------------------------------------------------------ the escalator hall

/** Middle of the arch over platform 1. The whole wall above it is a cat, and the arch is its mouth. */
export const MOUTH = { x: -39, z: -14.98 };
/** Height of the arch over its middle, `d` to the side. */
const archY = (d: number): number => 14 + 16.4 * (1 - Math.min(1, Math.abs(d) / 32.5) ** 2.6) ** (1 / 2.6);
export function bigCat(k: TrackKit): void {
  const { x, z } = MOUTH; k.deco(() => {
    for (const s of [-1, 1]) { // roundels for eyes. They look down the escalators, and sometimes they blink
      k.cyl(6.5, 0.7, { mat: 'gloss', tint: INK, at: [x + s * 12.2, 44.2, z], rot: [90, 0, 0], sides: 40 }); k.cyl(5.6, 0.9, { mat: 'eye', at: [x + s * 12.2, 44.2, z], rot: [90, 0, 0], sides: 40 });
    }
    k.ball(3.5, { mat: 'gloss', tint: '#ff8fa3', at: [x, 34.6, z + 0.2], scale: [1.35, 0.82, 0.55], seg: 22 }); for (const s of [-1, 1]) k.ball(0.6, { ...P('#b5506a'), at: [x + s * 1.8, 34, z + 1.7], scale: [1.2, 0.8, 0.5], seg: 9 });
    // lips, and a grin that would do credit to a cat from Cheshire
    const lip = Array.from({ length: 25 }, (_, i): V3 => { const d = -30.5 + (i / 24) * 61; return [x + d, archY(d) + 0.5, z + 0.35]; }); k.tube(lip, 1.15, { mat: 'gloss', tint: INK, sides: 9, step: 2.4 });
    for (let i = 0; i < 17; i++) { const d = -27.2 + i * 3.4, fang = i === 5 || i === 11, h = fang ? 6.6 : 2.5 + (i % 2) * 0.35, w = fang ? 1.75 : 1.62, y = archY(d) + 0.4, lean = (archY(d + 0.6) - archY(d - 0.6)) / 1.2; k.group({ at: [x + d, y, z + 0.2], rot: [0, 0, Math.atan(lean) * 34] }, () => k.extrude(fang ? [[-w, 0], [w, 0], [w * 0.7, -h * 0.55], [0.1, -h], [-w * 0.72, -h * 0.5]] : [[-w, 0], [w, 0], [w * 0.86, -h * 0.8], [w * 0.4, -h], [-w * 0.4, -h], [-w * 0.86, -h * 0.8]], 1, { mat: 'gloss', tint: '#fffaf0' })); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = [21, 23, 19][i], a = [9, -3, -15][i] * s; k.group({ at: [x + s * 7, 35.2 - i * 1.7, z + 0.9], rot: [0, s * -4, a] }, () => k.tube([[0, 0, 0], [s * l * 0.5, 0.9, 0.7], [s * l, 0, 0.4]], (t) => 0.3 - t * 0.17, { ...P('#fffaf0'), sides: 6, step: 2.4 })); }
  });
  k.light([x, 43, z + 16], '#d9ff9a', { intensity: 0.7, radius: 34 });
}

export function escalatorHall(k: TrackKit): void {
  bigCat(k); const X = -68.35, tail = (z: number): V3 => [X, escY(z) + 11, z];
  ribbon(k, [[X, H + 11, 62], [X, H + 11, 60.5], tail(56), tail(44), tail(30), tail(14), tail(0), tail(-7), [X, 11, -11.5], [X, 11, -18]], { step: 2.5 });
  for (let i = 0; i < 6; i++) { const z = 53 - i * 10.4; torchere(k, [-45.5, escY(z) + 0.6, z]); } for (let i = 0; i < 6; i++) { const z = 47.8 - i * 10.4; torchere(k, [-36.1, escY(z) + 2.7, z], 3.6); }
  k.deco(() => {
    // stepped wainscot along the wall: glazed tiles that go down with you
    for (let i = 0; i < 10; i++) { const z = 56.5 - i * 7, y = escY(z - 3.5); block(k, -68.52, -68.36, y - 1.2, y + 2.6, z - 3.5, z + 3.5, { mat: 'metro', tint: '#5f8fe0' }); block(k, -68.52, -68.26, y + 2.6, y + 2.9, z - 3.6, z + 3.6, P(BLUE)); }
    // steel combs and yellow edges at both ends of the machines, and what the engineers left behind
    for (const x of ESC.x) { k.box(ESC.w, 0.07, 1.4, { ...P(YELLOW), at: [x, 0.01, -10.3] }); for (let i = 0; i < 9; i++) k.box(0.3, 0.08, 1.2, { ...P(INK), at: [x - 3.4 + i * 0.85, 0.02, -10.3] }); k.box(ESC.w, 0.06, 1.2, { ...P(YELLOW), at: [x, H + 0.04, 61.1] }); }
    // green for go, red for go anyway
    for (const [x, c] of [[ESC.x[0], RED], [ESC.x[1], YELLOW], [ESC.x[2], GREEN]] as [number, Hex][]) { k.box(5.4, 1.9, 0.4, { mat: 'gloss', tint: INK, at: [x, H + 7.4, 59.4], round: 0.14 }); for (const s of [-1, 1]) k.cyl(0.62, 0.1, { mat: 'glow', tint: c, at: [x + s * 1.9, H + 8.35, 59.62], rot: [90, 0, 0], sides: 14 }); for (const s of [-1, 1]) k.box(0.12, 11, 0.12, { ...P(IRON), at: [x + s * 2, H + 9.3, 59.4] }); }
  });
  k.sign({ at: [ESC.x[0], H + 8.35, 59.63], size: [2.4, 1.2], icon: 'noentry', fg: RED }); k.sign({ at: [ESC.x[1], H + 8.35, 59.63], size: [2.4, 1.3], icon: 'paw', fg: YELLOW }); k.sign({ at: [ESC.x[2], H + 8.35, 59.63], size: [2.4, 1.3], icon: 'arrow', fg: '#7dff9a' });
}
