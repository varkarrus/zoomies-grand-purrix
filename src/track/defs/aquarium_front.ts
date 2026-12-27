// MIDNIGHT AQUARIUM: the outside. The front of the building and its roofline, the harbour, and what stands about on the terrace after six.
import type { Hex, V3 } from '../../core/types.ts';
import type { Opening, TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import * as N from '../props/nature.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { CHANNEL, EAST, HALL, OUT } from './aquarium_halls.ts';
import { turn } from './aquarium_life.ts';
import { round } from './aquarium_fish.ts';
import { shell } from './aquarium_lobby.ts';
import { RIM } from './aquarium_plan.ts';

const RAD = Math.PI / 180, BRASS: Hex = '#e8ac45', STONE: Hex = '#cfe6e2';
type P2 = [number, number];

export function front(k: TrackKit): void { k.prop('shell', () => shell(k)); skin(k); roofline(k); merCat(k); railing(k); stands(k); deck(k); harbour(k); liner(k); roofs(k); }

/** Glazed brick over everything that is only a wall from the inside. */
function skin(k: TrackKit): void {
  const W = (a: P2, b: P2, y: number, h: number, openings: Opening[] = []): void => { k.wall(a, b, { mat: 'front', h, y, t: 0.3, openings, solid: false }); }, X = HALL.x + 2.5;
  W([X, 90.35], [-X, 90.35], 33.9, 29.3, [{ at: X - 3, w: 34.6, h: 21.2 }]); W([X, -9], [X, 90.3], 0, 63.2); W([X, -67], [X, -9], 18, 45.2); W([-X, 90.3], [-X, -67], 0, 63.2); W([X, -66.8], [109, -66.8], 17, 29.4); W([X, -7.8], [109, -7.8], 0, 18); W([109, -22.8], [181.4, -22.8], 0, 29); W([181.4, -22.8], [181.4, -143], 0, 29);
  // the door is a window, and somebody propped it open with a mackerel: brass round it, and an awning for the moonlight
  k.deco(() => { for (const q of [-1, 1]) { k.cyl(1.5, 20, { ...flat(STONE, [3 + q * 17.6, RIM, 91.2]), sides: 12, flat: true }); k.torus(1.6, 0.26, { ...shine(BRASS, [3 + q * 17.6, RIM + 0.8, 91.2]), seg: 14, sides: 5 }); k.place('shell', { at: [3 + q * 17.6, RIM + 19.6, 91.6], scale: 0.72, solid: false }); } });
}

function roofline(k: TrackKit): void {
  const X = HALL.x + 2.6, y = 63.1; k.deco(() => {
    k.box(X * 2 + 3, 1.5, 3, flat(STONE, [0, y, 90.4])); k.box(3, 1.5, 158, flat(STONE, [X + 0.2, y, 12])); k.box(X * 2 + 2.4, 0.3, 3.4, lamp('#ffd98a', [0, y - 0.4, 90.6])); k.box(3.4, 0.3, 157, lamp('#ffd98a', [X + 0.4, y - 0.4, 12]));
    for (let x = -32; x <= 32; x += 8) if (Math.abs(x) > 17) k.place('shell', { at: [x, y + 1.4, 90.2], scale: 0.7, solid: false }); for (let z = 76; z > -66; z -= 9.4) k.place('shell', { at: [X, y + 1.4, z], rot: 90, scale: 0.7, solid: false });
    // a stepped gable for the lady of the house
    for (const [w, h, y0, d] of [[34, 3, y + 1.4, 5], [27, 2.8, y + 4.4, 4.6], [19, 2.6, y + 7.2, 4.2]]) { k.box(w, h, d, flat(STONE, [0, y0, 88.6])); k.box(w + 0.7, 0.4, d + 0.7, shine(BRASS, [0, y0 + h - 0.2, 88.6])); }
    // turrets like bathing tents
    for (const q of [-1, 1]) k.group({ at: [q * 42, y, 85] }, () => {
      k.cyl(6.2, 11, { ...flat('#a9cfcf', [0, 0, 0], { grad: 0.3 }), sides: 20 }); for (const [r, h] of [[6.5, 1.2], [6.6, 10.4]] as P2[]) k.torus(r, 0.35, { ...shine(BRASS, [0, h, 0]), seg: 24, sides: 5 });
      for (let i = 0; i < 9; i++) k.group({ rot: -40 + i * 40 }, () => { k.box(1.9, 4.6, 0.5, lamp(i % 3 === 1 ? '#5fd6df' : '#ffc46a', [0, 3, 6.05])); k.cyl(0.95, 0.5, { ...lamp(i % 3 === 1 ? '#5fd6df' : '#ffc46a', [0, 7.6, 5.8], { rot: [90, 0, 0] }), sides: 12 }); k.box(0.22, 5.4, 0.2, flat('#25506f', [0, 3, 6.4])); });
      for (let i = 0; i < 14; i++) k.lathe([[7.3, 0], [7.7, 1], [7.3, 3.2], [5.6, 6], [3.2, 8], [1.5, 9.6], [0.6, 11.6], [0, 11.9]], { ...(i % 2 ? shine('#2aa79f') : flat('#fff0d2')), at: [0, 10.8, 0], rot: (i * 360) / 14, arc: 360 / 14, sides: 2 });
      k.ball(0.8, shine(BRASS, [0, 23, 0], { seg: 10 })); k.cyl(0.14, 7, { ...shine(BRASS, [0, 23, 0]), sides: 6 });
    });
  });
  for (const q of [-1, 1]) k.mover(`vane${q}`, { solid: false, motion: (t, p, r) => { p.set(q * 42, y + 28.4, 85); turn(r, 0, 60 + 38 * Math.sin(t * 0.31 + q) + 14 * Math.sin(t * 1.1 + q * 2), 0); }, build: () => { k.extrude([[3.4, 0.1], [2.4, 1], [0.2, 1.3], [-1.6, 0.5], [-3.4, 1.7], [-2.8, 0], [-3.4, -1.7], [-1.6, -0.5], [0.2, -1.2], [2.4, -0.9]], 0.3, shine(BRASS)); } });
  // the letters have bulbs round them, and every other one is always out of step
  const bulbs: V3[] = []; for (let x = -32.5; x <= 32.6; x += 2.6) for (const h of [53.55, 61.55]) bulbs.push([x, h, 91.35]); for (let h = 55.4; h < 61; h += 2.1) for (const x of [-32.9, 32.9]) bulbs.push([x, h, 91.35]);
  k.deco(() => { for (const b of bulbs) k.ball(0.36, flat('#6b4a2c', b, { seg: 6 })); }); for (const j of [0, 1]) k.mover(`marquee${j}`, { solid: false, motion: (t, p) => { p.set(0, Math.floor(t * 2.2 + 100) % 2 === j ? 0 : -3000, 0); }, build: () => { bulbs.forEach((b, i) => { if (i % 4 >> 1 === j) k.ball(0.42, lamp('#ffe7a8', b, { seg: 7 })); }); } });
}

/** Patron saint of the house, gilded, beckoning. When the cats come out on the terrace she sits right in the moon. */
function merCat(k: TrackKit): void {
  const g = shine('#ffc552'), d = shine('#c98a2e'), at: V3 = [0, 72.6, 88.6]; k.group({ at, rot: 27 }, () => k.deco(() => {
    for (const [x, z, r] of [[0, 0, 3.4], [3.4, 0.4, 2.4], [-3, 0.6, 2.2], [6, -0.2, 1.7]] as V3[]) k.ball(r, { ...d, at: [x, 0, z], scale: [1.25, 0.6, 1], seg: 10 });
    k.tube([[0, 5.4, 0], [0.6, 3.6, 1.3], [3, 2.6, 2.1], [6.2, 2.9, 1.2], [8.2, 5.4, 0.2], [7.8, 8.4, -0.4]], (v) => 2.15 - 1.65 * v, { ...g, sides: 12, step: 0.8 }); for (let i = 0; i < 6; i++) k.torus(1.5 - i * 0.14, 0.16, { ...d, at: [[1.4, 3.1, 1.7], [2.7, 2.65, 2.05], [4, 2.55, 2], [5.4, 2.7, 1.55], [6.7, 3.4, 1], [7.8, 4.6, 0.4]][i] as V3, rot: [0, 0, [64, 78, 88, 100, 122, 146][i]], seg: 14, sides: 5 });
    k.extrude([[0, -0.6], [1.5, 0.6], [3.6, 3.2], [1.9, 3.1], [0.2, 1.7], [-1.4, 3.3], [-3.2, 3.6], [-1.6, 0.8]], 0.4, { ...g, at: [7.7, 8.6, -0.4], rot: [0, 10, 4] });
    k.ball(1, { ...g, at: [0, 7.4, 0], scale: [2, 3, 1.7], seg: 14 }); k.ball(1, { ...g, at: [0, 5.2, 0.3], scale: [2.2, 1.6, 1.9], seg: 12 }); k.ball(2.5, { ...g, at: [0, 11.8, 0.3], scale: [1.14, 0.94, 1], seg: 18 }); for (const q of [-1, 1]) { k.cone(1.05, 2.4, { ...g, at: [q * 1.65, 13.4, 0.1], rot: [0, 45, q * -16], sides: 4 }); k.ball(0.72, { ...g, at: [q * 0.55, 11.2, 2.5], seg: 9 }); k.tube([[q * 0.55, 12.3, 2.7], [q * 1.1, 11.95, 2.62], [q * 1.65, 12.25, 2.25]], 0.13, { ...flat('#6b3f1c'), sides: 5 }); for (const y of [-0.2, 0.25]) k.tube([[q * 1, 11.2 + y, 2.8], [q * 4, 11.1 + y * 3, 2.4]], 0.07, { ...d, sides: 4, straight: true }); }
    k.ball(0.32, { ...flat('#8a3d2a'), at: [0, 11.6, 3], seg: 7 }); k.torus(1.9, 0.3, { ...shine(C.red, [0, 9.7, 0.1]), seg: 18, sides: 6 }); k.ball(0.6, { ...g, at: [0, 9.3, 1.95], seg: 9 }); for (let i = 0; i < 5; i++) k.cone(0.34, 1.3 + (i === 2 ? 0.6 : 0), { ...shine('#fff0b8'), at: [-1 + i * 0.5, 14, 0.4 - Math.abs(i - 2) * 0.12], rot: [0, 0, 16 - i * 8], sides: 4 });
    k.tube([[-1.5, 8.8, 0.1], [-3.4, 8, 0.8], [-4.4, 8.9, 1.1]], 0.72, { ...g, sides: 8 }); k.tube([[-4.4, 1.2, 1.1], [-4.4, 16, 1.1]], 0.22, { ...d, sides: 7, straight: true }); k.tube([[-6.2, 18.6, 1.1], [-5.9, 16.2, 1.1], [-4.4, 15.4, 1.1], [-2.9, 16.2, 1.1], [-2.6, 18.6, 1.1]], 0.22, { ...d, sides: 6 }); k.cone(0.4, 1.4, { ...d, at: [-4.4, 18, 1.1], sides: 4 }); k.tube([[-4.4, 15.6, 1.1], [-4.4, 18.2, 1.1]], 0.2, { ...d, sides: 5, straight: true }); for (const x of [-6.2, -2.6]) k.cone(0.4, 1.4, { ...d, at: [x, 18.4, 1.1], sides: 4 });
  }));
  k.mover('beckoning paw', { solid: false, motion: (t, p, q) => { p.set(at[0] + 1.8 * Math.cos(27 * RAD), at[1] + 8.8, at[2] - 1.8 * Math.sin(27 * RAD)); turn(q, 24 + 24 * Math.sin(t * 1.9), 27, -12); }, build: () => { k.tube([[0, 0, 0], [0.7, 1.6, 0.4], [0.6, 3.6, 0.5]], 0.74, { ...g, sides: 8 }); k.ball(0.98, { ...g, at: [0.6, 4.3, 0.6], seg: 10 }); } });
}

/** A ship's railing instead of a parapet, so that one can see the harbour. (The bodies that stop a cat are where they always were.) */
function railing(k: TrackKit): void {
  const y = RIM - 0.06, run = (a: P2, b: P2): void => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 6.5), rot = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD, m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; k.box(1.5, 0.7, l, flat(STONE, [m[0], y, m[1]], { rot })); for (const [h, r] of [[1.5, 0.11], [2.25, 0.11], [3.1, 0.24]] as P2[]) k.tube([[a[0], y + h, a[1]], [b[0], y + h, b[1]]], r, { ...(r > 0.2 ? shine(BRASS) : flat('#dcecf4')), sides: 6, straight: true, step: 99 }); for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; k.cyl(0.24, 3.1, { ...flat('#dcecf4', [x, y, z]), sides: 7 }); if (i % 3 === 0) k.ball(0.42, shine(BRASS, [x, y + 3.45, z], { seg: 8 })); } };
  k.deco(() => { run([OUT - 0.8, 235.6], [OUT - 0.8, CHANNEL.z1 + 0.6]); run([OUT - 0.8, CHANNEL.z0 - 0.6], [OUT - 0.8, 90.9]); run([OUT - 0.8, 90.9], [HALL.x + 3, 90.9]); for (const [p, r] of [[[73, y + 0.7, 91.6], 0], [[OUT - 1.6, y + 0.7, 104], -90], [[OUT - 1.6, y + 0.7, 140.6], -90]] as [V3, number][]) S.lifebuoy(k, p, { rot: r, scale: 0.36, stand: false }); });
  // telescopes for looking at the lighthouse, which looks back
  for (const [x, z, r] of [[92.6, 122, 78], [92.6, 131, 100], [60, 94, 190]] as V3[]) k.group({ at: [x, y, z], rot: r }, () => k.deco(() => { k.cyl(0.7, 0.3, { ...flat(C.navy), sides: 10 }); k.cyl(0.22, 2.7, { ...flat(C.navy), sides: 7 }); k.group({ at: [0, 3.2, 0], rot: [-9, 0, 0] }, () => { k.cyl(0.62, 2.7, { ...shine(BRASS, [0, 0, -1.2], { rot: [90, 0, 0] }), sides: 12 }); k.cyl(0.74, 0.5, { ...flat(C.navy, [0, 0, 1.3], { rot: [90, 0, 0] }), sides: 12 }); k.box(0.5, 0.6, 0.6, flat(C.red, [0, -0.95, 0])); }); }));
}

/** Seats for the seal show. The seal has cancelled. */
function stands(k: TrackKit): void {
  k.deco(() => {
    for (const [z0, z1] of [[146, 178], [200, 228]] as P2[]) { const l = z1 - z0, c = (z0 + z1) / 2; for (let i = 0; i < 3; i++) { const x = 86.8 + i * 3.1, t = RIM - 0.05 + 1.7 * (i + 1); k.box(2.3, 0.14, l - 0.6, { mat: 'board', at: [x - 0.1, t - 0.02, c] }); k.box(0.12, 0.3, l + 0.1, shine(BRASS, [x - 1.6, t - 0.27, c])); k.sign({ at: [x - 1.62, t - 0.92, z0 + 2.4], rot: -90, size: [1.6, 1.2], text: 'ABC'[i], fg: C.cream }); k.box(3.2, 0.16, 0.9, lamp('#ffcf7a', [x, t - 1.62, z0 - 0.3])); } }
    k.sign({ at: [85.17, RIM + 0.8, 162], rot: -90, size: [21, 1.35], text: 'SPLASH ZONE: ROWS A TO C. ROWS D TO Z: ASK THE SEAL', fg: C.cream }); k.sign({ at: [85.17, RIM + 0.8, 215], rot: -90, size: [13, 1.3], text: 'NO SEALS UNDER THE SEATS', fg: C.cream });
    for (const [x, y, z, r] of [[87.2, 1.7, 154, 20], [90.4, 3.4, 168, 60], [87.4, 1.7, 165.6, 10], [90.2, 3.4, 212, 40], [87.2, 1.7, 223, 80]] as [number, number, number, number][]) { k.group({ at: [x, RIM + y, z], rot: r }, () => { k.cyl(0.42, 1.1, { mat: 'board', r2: 0.58, sides: 8 }); for (let i = 0; i < 6; i++) k.ball(0.24, flat('#ffe9a8', [Math.sin(i * 1.05) * 0.32, 1.14 + (i % 2) * 0.12, Math.cos(i * 1.05) * 0.32], { seg: 5 })); }); }
    // popcorn, or something that looks like it
    k.group({ at: [90, RIM - 0.05, 138.4], rot: -76 }, () => {
      k.box(4.6, 2.7, 3, shine(C.red, [0, 1, 0])); k.box(4.8, 0.3, 3.2, shine(BRASS, [0, 3.7, 0])); for (const x of [-2.1, 2.1]) for (const z of [-1.3, 1.3]) k.box(0.24, 3.6, 0.24, shine(BRASS, [x, 4, z])); k.box(4.2, 3.4, 2.6, { mat: 'tankglass', at: [0, 4, 0] }); for (let i = 0; i < 26; i++) k.ball(0.42, flat(['#ffeeb0', '#fff6da', '#ffdc83'][i % 3], [-1.7 + ((i * 1.37) % 3.4), 4.3 + Math.floor(i / 13) * 0.5 + (i % 5) * 0.05, -0.9 + ((i * 0.83) % 1.9)], { seg: 5 }));
      k.box(5.4, 0.4, 3.8, shine(C.red, [0, 7.6, 0])); k.prism(5.4, 1.6, 3.8, { ...flat(C.cream, [0, 8, 0]) }); k.sign({ at: [0, 2.4, 1.56], size: [4, 1.7], text: 'POPKRILL', fg: C.cream }); k.box(5, 0.24, 0.2, lamp('#ffe2a0', [0, 7.4, 1.75])); for (const x of [-2.5, 2.5]) { k.torus(1.15, 0.16, { ...flat(C.navy, [x, 1.2, 0], { rot: [0, 0, 90] }), seg: 18, sides: 5 }); for (let i = 0; i < 4; i++) k.box(0.12, 2.2, 0.12, flat(BRASS, [x, 1.2, 0], { rot: [i * 45, 0, 0] })); } for (const x of [-1.6, 1.6]) k.tube([[x, 3.2, -1.5], [x, 3.4, -3], [x, 3.1, -3.4]], 0.13, { ...flat(C.wood), sides: 5 }); });
  });
}

function deck(k: TrackKit): void {
  const y = RIM - 0.06; k.deco(() => {
    // swimming lanes, clearly marked
    for (const [z, a, b] of [[179, '1', 'SHARKS'], [172, '2', 'BIGGER SHARKS'], [165, '3', 'BEGINNERS']] as [number, string, string][]) k.group({ at: [EAST + 1.1, y, z], rot: 38 }, () => { k.cyl(0.16, 1.4, { ...flat(STONE), sides: 6 }); k.box(3.8, 2.4, 0.3, flat(C.navy, [0, 1.3, 0], { rot: [-8, 0, 0] })); k.sign({ at: [0, 2.5, 0.2], rot: [-8, 0, 0], size: [3.5, 2.1], text: `LANE ${a}:\n${b}`, fg: C.cream, border: C.aqua, shape: 'round' }); });
    // the last corner before the window: it goes in there. Really
    k.group({ at: [-18.4, y, 103.4], rot: 78 }, () => { for (const x of [-3.6, 3.6]) k.cyl(0.24, 4, { ...flat(STONE, [x, 0, 0]), sides: 7 }); k.box(10.6, 5.2, 0.7, flat('#a8326a', [0, 3.4, 0])); for (const h of [3.3, 8.5]) k.box(11, 0.3, 1, lamp(C.pink, [0, h, 0])); k.sign({ at: [0, 6, 0.4], size: [9.6, 4.4], icon: 'arrowR', fg: C.cream }); k.sign({ at: [0, 10, 0.1], size: [8, 1.9], text: 'STAFF AND CATS', fg: C.ink, bg: C.gold, shape: 'round' }); });
    // supper, had anybody stayed
    S.foodStall(k, [-47.5, y, 104.6], { rot: 90, scale: 0.46, goods: 'fish', text: 'FISH & FISH', colors: [C.coral, C.cream] }); for (const [x, z, s, c] of [[-31, 97.6, 0, C.gold], [-38, 111, 1, C.pink], [-27.6, 110.4, 2, C.aqua]] as [number, number, number, Hex][]) { S.cafeTable(k, [x, y, z], { scale: 0.42, seed: s, setting: s === 1 ? 'fish' : 'coffee' }); k.group({ at: [x, y, z] }, () => { k.cyl(0.16, 9.4, { ...flat(STONE), sides: 6 }); k.lathe([[0.2, 0], [1, 0.5], [0.8, 3], [0.3, 5], [0, 5.3]], { ...flat(c, [0, 4.2, 0]), sides: 8 }); }); for (const a of [40 + s * 30, 190 + s * 50]) S.cafeChair(k, [x + Math.sin(a * RAD) * 3.4, y, z + Math.cos(a * RAD) * 3.4], { rot: a + 180, scale: 0.42, seed: s }); }
    // notices. Nobody reads notices
    const poster = (x: number, w: number, h: number, y0: number, text: string, fg: Hex, bg: Hex, tilt = 0, icon?: 'fish' | 'cat' | 'moon'): void => { k.box(w + 0.6, h + 0.6, 0.2, flat(STONE, [x, y0 - 0.3, 90.62], { rot: [0, 0, tilt] })); if (icon) k.sign({ at: [x, y0 + h * 0.68, 90.78], rot: [0, 0, tilt], size: [w, h * 0.62], icon, fg, bg }); k.sign({ at: [x, y0 + h * (icon ? 0.19 : 0.5), 90.78], rot: [0, 0, tilt], size: [w, h * (icon ? 0.36 : 1)], text, fg, bg }); };
    poster(-20.4, 5, 6.6, RIM + 1.6, 'OPEN\n9 TO 6\n(IN THEORY)', C.ink, C.cream); poster(-27.4, 5.4, 6.8, RIM + 1.4, 'MISSING: GLOVES.\nEIGHT. ALL LEFT', C.cream, '#7a2f63', 2); poster(-34.6, 5, 6.6, RIM + 1.7, 'OUR FISH ARE\nHAPPY TO SEE YOU', C.ink, C.aqua, -1.5, 'fish'); poster(-41.4, 4.6, 6.4, RIM + 1.6, 'NIGHT TOURS\nCANCELLED', C.cream, C.navy, 1, 'moon'); poster(25.4, 4.6, 6, RIM + 1.4, 'NO CATS', C.red, C.cream, -1, 'cat');
    // flower tubs with what grows here, and somebody's bicycle
    for (const [x, z] of [[22.6, 92.6], [46.6, 93], [-15.8, 92.8], [80.6, 95.6]] as P2[]) { k.cyl(1.3, 1.5, { ...shine('#c9573f', [x, y, z]), r2: 1.7, sides: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.tube([[x, y + 1.3, z], [x + Math.sin(a) * 0.8, y + 2.6, z + Math.cos(a) * 0.8], [x + Math.sin(a + 0.5) * 1.7, y + 3.2 + (i % 3) * 0.4, z + Math.cos(a + 0.5) * 1.7]], (v) => 0.26 - 0.16 * v, { ...flat([C.coral, C.pink, '#5fd0a8'][i % 3]), sides: 5, step: 1 }); } }
    S.bicycle(k, [36.4, y, 92.6], { rot: 96, scale: 0.42 }); for (const [p, r] of [[[95.1, RIM + 3.2, 113], 200], [[95.1, RIM + 3.2, 118], 260], [[62, RIM + 3.2, 90.9], 150], [[45.4, RIM + 11.4, 93.4], 40], [[80, RIM + 11.4, 124], 300], [[-46, RIM + 11, 104], 100]] as [V3, number][]) S.bird(k, p, { kind: 'gull', scale: 0.52, rot: r });
    for (const [a, b] of [[[80, RIM + 9.2, 124], [66, RIM + 9.2, 104]], [[66, RIM + 9.2, 104], [44, RIM + 9.2, 93.4]], [[83.6, RIM + 9.2, 180], [83.6, RIM + 9.2, 160]], [[83.6, RIM + 9.2, 231], [83.6, RIM + 9.2, 198.5]]] as [V3, V3][]) S.bunting(k, a, b, { kind: 'fish', scale: 0.42, sag: 1.6 });
    for (const [x, z, r] of [[88.6, 101, 220], [84.4, 98.4, 200]] as V3[]) N.deckChair(k, [x, y, z], { rot: r, scale: 0.46, colors: [C.coral, C.cream] });
  });
  // things the evening shift forgot, right where a cat takes the corner
  k.knockKind('bucket', { radius: 0.75, height: 1.7, sound: 'metal', build: () => { k.cyl(0.6, 1.4, { ...shine('#ee5b4f'), r2: 0.8, sides: 12, open: true }); k.cyl(0.71, 0.42, { ...flat('#fff3d9', [0, 0.5, 0]), r2: 0.77, sides: 12, open: true }); k.cyl(0.74, 0.1, { ...flat('#bff2f0', [0, 1.1, 0]), sides: 12 }); for (let i = 0; i < 3; i++) k.extrude([[0, 0], [0.24, 0.5], [0.1, 1], [0.34, 1.5], [0, 1.3], [-0.34, 1.5], [-0.1, 1], [-0.24, 0.5]], 0.16, { ...shine(['#ffc04f', '#58c8d6', '#ff9ccb'][i], [-0.3 + i * 0.3, 0.6, 0], { rot: [0, i * 50, -16 + i * 16] }) }); k.torus(0.8, 0.06, { ...shine(C.moon, [0, 1.38, 0]), seg: 12, sides: 4 }); } });
  for (const [x, z] of [[79.8, 116.4], [77.6, 113], [74.6, 110], [71, 107.4], [27.4, 95], [23.8, 95.2]] as P2[]) k.knock('bucket', [x, RIM - 0.05, z]);
}

function harbour(k: TrackKit): void {
  const y = -4.5; k.deco(() => {
    for (const [a, b, c, d] of [[97, -700, 760, 700], [-700, -700, 97, 57], [-700, 57, -67, 700], [-67, 313, 97, 700]]) k.quad([a, y, d], [c, y, d], [c, y, b], [a, y, b], { mat: 'water' });
    // the pier, and at the end of it what everybody really came for
    for (let i = 0; i < 9; i++) { k.box(12, 1.4, 17.4, flat('#5a4a5e', [214, 1.6, 60 - i * 18])); for (const q of [-1, 1]) k.cyl(0.9, 9, { ...flat('#3b3350', [214 + q * 5, -6, 60 - i * 18]), sides: 6 }); for (const q of [-1, 1]) k.ball(0.8, lamp('#ffdf9c', [214 + q * 5.6, 7, 60 - i * 18], { seg: 7 })); }
    for (const q of [-1, 1]) for (const s of [-1, 1]) k.tube([[206 + q * 4, 2, -4 + s * 17], [206 + q * 2, 47, -4]], 0.9, { ...flat('#bcd2ea'), sides: 6, straight: true, step: 99 }); k.box(20, 6, 26, flat('#a8326a', [206, 2, -4])); k.box(20.6, 0.6, 26.6, lamp(C.pink, [206, 8, -4]));
    // masts of boats that are asleep
    for (const [x, z, h, c] of [[126, 60, 34, C.red], [139, 78, 41, C.teal], [150, 40, 30, C.gold], [118, 24, 37, C.navy], [160, 84, 33, C.coral]] as [number, number, number, Hex][]) { k.ball(4, { ...shine(c, [x, y + 1.2, z]), scale: [0.9, 0.8, 2.6], seg: 10 }); k.box(3.4, 2, 6, flat(C.cream, [x, y + 3.6, z - 1])); k.cyl(0.32, h, { ...flat('#dcc9a8', [x, y + 3, z + 1.6]), sides: 6 }); k.tube([[x, y + 9, z + 1.6], [x, y + 9.4, z - 7.6]], 0.55, { ...flat(C.cream), sides: 6, straight: true }); k.ball(0.62, lamp('#fff0c0', [x, y + 3 + h, z + 1.6], { seg: 7 })); }
  });
  // the wheel: sixteen lanterns, no queue
  k.mover('ferris wheel', { solid: false, motion: (t, p, q) => { p.set(206, 47, -4); turn(q, 0, 58, t * 5); }, build: () => { const cs: Hex[] = [C.gold, C.pink, C.aqua, C.coral]; for (const z of [-2.4, 2.4]) { k.torus(30, 0.5, { ...flat('#dfeafc', [0, 0, z], { rot: [90, 0, 0] }), seg: 48, sides: 5 }); k.torus(17, 0.35, { ...flat('#9fb8dc', [0, 0, z], { rot: [90, 0, 0] }), seg: 32, sides: 5 }); } for (let i = 0; i < 16; i++) { const a = i * 22.5 * RAD, c = Math.cos(a), s = Math.sin(a); for (const z of [-2.4, 2.4]) k.tube([[0, 0, z * 1.6], [c * 30, s * 30, z]], 0.26, { ...flat('#b9cdea'), sides: 4, straight: true, step: 99 }); k.ball(2.5, lamp(cs[i % 4], [c * 31.4, s * 31.4, 0], { seg: 10 })); for (const u of [0.35, 0.55, 0.75]) k.ball(0.55, lamp('#ffe9b0', [c * 30 * u, s * 30 * u, 3], { seg: 5 })); } for (let i = 0; i < 48; i++) { const a = i * 7.5 * RAD; k.ball(0.6, lamp(cs[(i + 1) % 4], [Math.cos(a) * 30, Math.sin(a) * 30, 3.1], { seg: 5 })); } k.cyl(3, 9, { ...shine(C.pink, [0, 0, -4.5], { rot: [90, 0, 0] }), sides: 16 }); k.sign({ at: [0, 0, 4.7], size: [4.4, 4.4], icon: 'cat', fg: C.cream }); } });
  round(k, 'ferry', { c: [345, y, 20], a: 90, b: 210, T: 210, phase: 3.6, bank: 0, wag: 0 }, () => { k.box(15, 9, 50, flat('#1d3357')); k.wedge(15, 9, 12, { ...flat('#1d3357', [0, 0, 31]), rot: 180 }); k.box(15.4, 1, 50.4, flat(C.coral, [0, 6.4, 0])); k.box(12.6, 6, 40, flat('#e9f1f7', [0, 9, -2])); k.box(10, 5, 26, flat('#e9f1f7', [0, 15, 0])); for (const q of [-1, 1]) { for (let i = 0; i < 12; i++) k.box(0.3, 2.4, 1.9, lamp('#ffd68a', [q * 6.35, 11, -19 + i * 3.2])); for (let i = 0; i < 7; i++) k.box(0.3, 2, 2, lamp('#ffd68a', [q * 5.05, 16.6, -9.6 + i * 3.2])); } k.cyl(2.6, 9, { ...flat(C.coral, [0, 20, -4]), sides: 12 }); k.cyl(2.7, 2, { ...flat(C.cream, [0, 24, -4]), sides: 12 }); for (const q of [-1, 1]) k.cone(1.2, 2.6, { ...flat(C.coral, [q * 1.4, 28.6, -4]), sides: 4 }); k.cyl(0.3, 12, { ...flat(C.moon, [0, 20, 10]), sides: 5 }); k.ball(0.8, lamp('#ff5a4d', [0, 32.4, 10], { seg: 6 })); });
}

/** Out to sea, where the terrace turns west: the night cruise to nowhere in particular. */
function liner(k: TrackKit): void {
  k.mover('night cruise', { solid: false, motion: (t, p, q) => { p.set(-158, -4.6 + 0.6 * Math.sin(t * 0.45), 236 + 16 * Math.sin(t * 0.021 + 0.4)); turn(q, 0.8 * Math.sin(t * 0.45 + 1), 104, 0.6 * Math.sin(t * 0.32)); }, build: () => k.group({ scale: 1.3 }, () => {
    const W = '#f1ecdf', N1 = '#1b2b54', R = '#d8475a', win = '#ffd98a'; k.extrude([[-80, 17], [-66, 0], [66, 0], [75, 7], [78, 16], [46, 13.4], [-44, 13.4]], 20, flat(N1, [0, 0, -10])); k.extrude([[-67.4, 1.6], [-66, 0], [66, 0], [68, 1.6], [69.4, 3], [-68.6, 3]], 20.4, flat(R, [0, 0, -10.2])); k.extrude([[-80.2, 17.4], [-79.4, 16], [-44, 12.6], [46, 12.6], [77.6, 15], [78.2, 16.4], [46, 13.8], [-44, 13.8]], 20.4, flat(W, [0, 0, -10.2]));
    for (const [w, h, d, y, x] of [[104, 6, 15, 13.4, 2], [80, 6, 13, 19.4, 4], [54, 5, 11, 25.4, 6], [15, 5.4, 12.4, 25.4, -32]]) { k.box(w, h, d, flat(W, [x, y, 0])); k.box(w + 1.6, 0.5, d + 1.4, flat(R, [x, y + h - 0.2, 0])); for (let i = 0; i < Math.floor(w / 4.2); i++) if ((i * 7 + y) % 11 > 1) k.box(2.1, 2.2, 0.3, lamp(win, [x - w / 2 + 3 + i * 4.2, y + 1.8, d / 2])); }
    for (let i = 0; i < 17; i++) k.cyl(0.95, 0.3, { ...lamp(win, [-8 + i * 4.3, 7.4, 10], { rot: [90, 0, 0] }), sides: 9 }); k.sign({ at: [-36, 7.6, 10.15], size: [42, 6.4], text: 'S.S. SARDINE', font: 'serif', fg: W });
    for (const [i, x] of [-14, 8, 30].entries()) k.group({ at: [x, 30, 0], rot: [0, 0, 5] }, () => { k.cyl(4.2, 14, { ...flat(R), sides: 14 }); k.cyl(4.35, 3, { ...flat(W, [0, 6, 0]), sides: 14 }); k.cyl(4.4, 2.4, { ...flat('#20263f', [0, 11.8, 0]), sides: 14 }); for (const q of [-1, 1]) k.cone(1.9, 3.6, { ...flat('#20263f', [q * 2.3, 14, 0], { rot: [0, 45, q * -8] }), sides: 4 }); if (i === 0) for (const q of [-1, 1]) k.ball(0.8, lamp('#ffe7a8', [q * 1.6, 9.7, 4], { seg: 8 })); });
    for (const x of [-52, 58]) k.cyl(0.5, 34, { ...flat(W, [x, 13, 0]), sides: 5 }); for (let i = 0; i <= 30; i++) { const u = i / 30, a = [-78, -52, 58, 76], y = [17, 47, 47, 17], j = u < 0.2 ? 0 : u < 0.8 ? 1 : 2, v = j === 0 ? u / 0.2 : j === 1 ? (u - 0.2) / 0.6 : (u - 0.8) / 0.2; k.ball(0.75, lamp(['#ffe7a8', '#ff9ccb', '#8ff4ee'][i % 3], [a[j] + (a[j + 1] - a[j]) * v, y[j] + (y[j + 1] - y[j]) * v - (j === 1 ? 5 : 1.5) * 4 * v * (1 - v) * 0.5, 0], { seg: 5 })); }
    k.ball(2.2, { mat: 'eye', at: [-66, 11.6, 9.4], seg: 12, solid: false }); k.tube([[-74, 8, 9], [-71, 6.6, 10], [-66, 7.4, 10.2]], 0.35, { ...flat(W), sides: 4 });
  }) });
}

/** What one sees over the railing: the roofs of the shop, the penguins' hall and the paddling pool. */
function roofs(k: TrackKit): void {
  k.deco(() => {
    // the bill that hangs exactly where the terrace points
    k.group({ at: [76, 32, -65.8] }, () => { k.box(58, 13.4, 1, flat('#10294d')); for (const h of [-0.3, 13.2]) k.box(59, 0.6, 1.6, lamp('#7dffc9', [0, h, 0])); k.box(43, 11.4, 0.3, lamp('#8ff0d8', [6, 1, 0.5])); k.sign({ at: [6, 8.7, 0.72], size: [42, 7], text: 'PENGUINS!', fg: '#0e2244' }); k.sign({ at: [6, 3, 0.72], size: [40, 3.6], text: 'THEY HAVE SEEN YOU TOO', fg: '#a3283c' }); k.group({ at: [-22.5, 0.6, 1], scale: 3.1 }, () => { k.lathe([[0.75, 0], [1.05, 0.35], [1.12, 1.3], [0.9, 2.3], [0.62, 2.8], [0.62, 3.2], [0.42, 3.55], [0, 3.68]], { ...flat('#1c2544'), sides: 14 }); k.lathe([[0.62, 0.12], [0.86, 0.45], [0.93, 1.3], [0.7, 2.2], [0.3, 2.6], [0, 2.65]], { ...flat(C.white, [0, 0, 0.3]), sides: 12 }); k.cone(0.2, 0.75, { ...flat('#ff9b3d', [0, 3.1, 0.5], { rot: [96, 0, 0] }), sides: 6 }); for (const q of [-1, 1]) k.ball(0.2, { mat: 'eye', at: [q * 0.33, 3.28, 0.5], seg: 10 }); }); });
    // warm skylights, a tank, and washing
    k.box(62, 0.6, 60, flat('#2a4a6e', [78, 17.5, -38])); k.box(73, 0.8, 120, flat('#23415f', [144.6, 28.6, -83])); for (const [x, z, r] of [[62, -20, 0], [84, -24, 0], [98, -46, 90]] as V3[]) S.skylight(k, [x, 18, z], { rot: r, scale: 0.62, lit: true }); for (const [x, z] of [[130, -40], [152, -62], [134, -88]] as P2[]) { k.ball(8, lamp('#ffd9a0', [x, 28.6, z], { part: 0.5, squash: 0.6, seg: 16 })); k.torus(8, 0.5, { ...flat(STONE, [x, 29.2, z]), seg: 20, sides: 5 }); for (const a of [0, 60, 120]) k.torus(8.05, 0.24, { ...flat(STONE, [x, 28.6, z], { rot: [90, a, 0], scale: [1, 1, 0.6] }), seg: 24, sides: 4 }); }
    S.waterTank(k, [66, 18, -52], { scale: 0.5, text: 'FISH\n(SPARE)' }); S.airCon(k, [100, 18, -16], { mount: 'roof', scale: 0.7 }); S.ventPipe(k, [74, 18, -14], { kind: 'turbine', scale: 0.7 }); S.chimneyPots(k, [118, 29, -30], { scale: 0.6 }); S.weatherVane(k, [120, 29, -52], { scale: 0.6 });
    // the yard: tomorrow's breakfast has arrived
    k.box(62, 4.6, 99, flat('#39506e', [79, -5, 41])); S.van(k, [84, -0.4, 62], { rot: 200, scale: 0.6, text: 'FISH, MOSTLY', color: C.cream, color2: C.coral, topper: 'fish' }); for (const [x, z, r] of [[72, 58, 20], [70, 66, 60], [77, 70, 10]] as V3[]) S.crate(k, [x, -0.4, z], { rot: r, scale: 0.5, fill: 'fish', w: 9, h: 5, d: 7 }); for (const [x, z] of [[60, 40], [98, 30], [98, 78], [60, 80]] as P2[]) { k.cyl(0.4, 13, { ...flat(C.navy, [x, -0.4, z]), sides: 7 }); k.ball(1.4, lamp('#ffdf9c', [x, 13.4, z], { seg: 10 })); k.cyl(8, 0.05, { ...lamp('#6b6a72', [x, -0.36, z]), sides: 20 }); }
  });
}
