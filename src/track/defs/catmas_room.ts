// THE NIGHT BEFORE CATMAS, part 3: the living room and its furniture. One function per place; all sizes come from catmas_plan.ts.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { bow, bulb, dozer, gloss, hem, lights, paint, strip } from './catmas_look.ts';
import { arc, BLANKET, C, CUSHIONS, FAIRY, HEARTH, LANE, LEDGE, MANTEL, ROOM, SCARF, SEAT, SETTLE, SHELF, SILL, SKIS, SOFA, TABLE, TOP, TRACKS, UNDER, WINDOWS, type Pt } from './catmas_plan.ts';

export function shell(k: TrackKit): void {
  const { x0, x1, z0, z1, h } = ROOM, W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, P = 34;
  k.box(W, 1, D, { mat: 'parquet', at: [cx, -1, cz], world: true, id: 0.05 });
  // walls and ceiling have only an inside, so that they never stand in the way of a camera; what stops the cats are the blocks behind them
  const wall = (a: V3, b: V3) => { const up = (y: number, p: V3): V3 => [p[0], y, p[2]]; k.quad(a, b, up(P, b), up(P, a), { mat: 'panel', world: true, id: 0.12, solid: false }); k.quad(up(P, a), up(P, b), up(h, b), up(h, a), { mat: 'wall', world: true, id: 0.16, solid: false }); };
  wall([x0, 0, z0], [x1, 0, z0]); wall([x0, 0, z1], [x0, 0, z0]); wall([x1, 0, z0], [x1, 0, z1]); k.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], { mat: 'ceiling', solid: false, id: 0.2 }); // beams, stars and pictures: see _decor
  for (const [x, z, w, d] of [[cx, z0 - 2, W + 8, 4], [x0 - 2, cz, 4, D], [x1 + 2, cz, 4, D]]) k.blocker(w, h, d, { at: [x, 0, z] });
  k.deco(() => { for (const y of [P, h - 5.06 /* below the beams, which are just as high */]) { k.box(W, y === P ? 1.6 : 5, 1.6, { mat: 'white', at: [cx, y, z0 + 0.8] }); for (const x of [x0 + 0.8, x1 - 0.8]) k.box(1.6, y === P ? 1.6 : 5, D, { mat: 'white', at: [x, y, cz] }); } });
}

/** Three tall windows, two of them open a hand's breadth, the seat in front of them and the snowy ledge behind. */
export function windows(k: TrackKit): void {
  const { x0, x1, z1, h } = ROOM, H = 62, open = 30;
  k.wall([x0, z1 + 0.6], [x1, z1 + 0.6], { mat: 'wall', h, t: 1.2, id: 0.16, openings: WINDOWS.map(([a, b]) => ({ at: (a + b) / 2 - x0, w: b - a, y: SILL - 0.6, h: H + 1.2 })) }); // the frames cover the edge
  WINDOWS.forEach(([a, b], i) => {
    const c = (a + b) / 2, w = b - a, y0 = i === 1 ? SILL : SILL + open; k.box(w + 5, 1.2, 3.3, { mat: 'white', at: [c, SILL - 1.2, z1 - 0.45] });
    k.quad([a, y0, z1 + 0.6], [b, y0, z1 + 0.6], [b, SILL + H, z1 + 0.6], [a, SILL + H, z1 + 0.6], { mat: 'pane', solid: false }); k.blocker(w, SILL + H - y0, 0.6, { at: [c, y0, z1 + 0.6] });
    k.deco(() => { for (const x of [a - 1, b + 1]) k.box(2.4, H + 2, 3, { mat: 'white', at: [x, SILL - 0.5, z1 + 0.4] }); k.box(w + 6, 3, 3.6, { mat: 'white', at: [c, SILL + H, z1 + 0.4] }); k.box(1.1, SILL + H - y0, 1.2, { mat: 'white', at: [c, y0, z1 + 0.6] }); for (const y of [y0, SILL + open + 15]) k.box(w, y === y0 && i !== 1 ? 1.8 : 1.1, 1.4, { mat: 'white', at: [c, y, z1 + 0.6] }); });
  });
  // curtains
  k.deco(() => { for (const [a, b] of [[60, 88], [-46, -74]]) k.cloth([a, 92, 126], [b, 92, 126], [b, 14, 127], [a, 14, 127], { mat: 'curtain', wave: 1.5, folds: 4, seg: 22 }); k.cyl(0.9, 172, { ...gloss(C.gold), at: [93, 92.5, 126], rot: [0, 0, 90] }); });
  // the seat
  const { x0: a, x1: b, z0, y } = SEAT, w = b - a, c = (a + b) / 2; k.box(w - 0.1, y - 1.6, z1 - z0, { mat: 'panel', at: [c, 0, (z0 + z1) / 2], world: true }); k.box(w, 1.6, z1 - z0, { mat: 'sofa', at: [c, y - 1.6, (z0 + z1) / 2], round: 0.7 });
  // ten books make the stairs up to it, and ten more the landing
  k.stairs({ w: 11, rise: y, run: 40, steps: 10, at: [106, 0, 107.4], rot: -90, mat: 'letter' }); k.box(14, y - 0.1, 12, { mat: 'letter', at: [59, 0, 107.9] });
  k.deco(() => { for (let i = 0; i < 10; i++) { const m = ['wrap0', 'wrap1', 'wrap2', 'wrap4'][i % 4], t = 1.44 * i + 0.35, X = 106 - 4 * i; k.box(4.3, 0.24, 11.6, { mat: m, at: [X - 1.9, t - 0.12, 107.4] }); if (i) k.box(0.4, 0.3, 11.6, { mat: m, at: [X + 0.1, t - 1.32, 107.4] }); k.box(14.7, 0.3, 12.7, { mat: ['wrap1', 'wrap2', 'wrap0', 'wrap4'][i % 4], at: [59, 1.44 * i + 1.16, 107.9], rot: i < 9 ? ((i * 7) % 5) - 2 : 0 }); } });
  // outside: a ledge full of snow, and a good way down
  const L = 126, lx = 7; k.box(L, 6, LEDGE.z1 - z1 - 1.2, { mat: 'snow', at: [lx, LEDGE.y - 6, (LEDGE.z1 + z1 + 1.2) / 2], world: true }); for (let i = 0; i < 9; i++) k.ball(4.6, { mat: 'snow', at: [lx - 58 + i * 14.5, LEDGE.y - 1.6, LEDGE.z1 + 0.6], squash: 0.75, seg: 10, scale: [1.9, 1, 0.8] });
  k.box(L, 40, 1, { mat: 'brick', at: [lx, LEDGE.y - 46, z1 + 1.8], world: true, solid: false });
}

/** Fireplace, bookcases to both sides of it, and one long shelf over everything. */
export function fireplace(k: TrackKit): void {
  const { x0, x1, y, front } = MANTEL, z0 = ROOM.z0, OX = 36, OY = 19.5, zc = (z0 + front) / 2, D = front - z0;
  k.box(x1 - x0 + 2, 1.8, D, { mat: 'white', at: [(x0 + x1) / 2, y - 1.8, zc], round: 0.5 });
  for (const [a, b] of [[x0 + 1, -46], [46, x1 - 1]]) { const c = (a + b) / 2, w = b - a; k.box(w, y - 1.8, D - 3, { mat: 'wood', at: [c, 0, zc - 1.5], world: true }); k.quad([a + 2, 1.5, front - 2.9], [b - 2, 1.5, front - 2.9], [b - 2, y - 3, front - 2.9], [a + 2, y - 3, front - 2.9], { mat: 'books', solid: false, uvAt: [a, 0] }); }
  for (const s of [-1, 1]) { k.box(10, y - 1.8, D - 1, { mat: 'stone', at: [s * 41, 0, zc - 0.5], world: true }); k.deco(() => { k.box(11.4, 2.4, D, { mat: 'stone', at: [s * 41, 0, zc] }); for (const x of [-3, 0, 3]) k.box(1.7, 17, 0.7, { mat: 'stone', tint: 0.72, at: [s * 41 + x, 4.4, front - 0.9] }); k.box(11, 1.6, D - 0.2, { mat: 'stone', at: [s * 41, 22.6, zc - 0.1] }); }); }
  k.box(OX * 2, y - 1.8 - OY, D - 1, { mat: 'stone', at: [0, OY, zc - 0.5], world: true }); k.deco(() => { k.box(OX * 2 + 1, 1, 1.4, { mat: 'hearth', at: [0, OY - 0.6, front - 1.2] }); });
  // the hole: bricks, glowing logs and the fire itself
  k.box(OX * 2, OY, 1.6, { mat: 'brick', at: [0, 0, z0 + 1] }); k.box(OX * 2 + 6, 1.1, D + 16, { mat: 'hearth', at: [0, 0, zc + 8], world: true });
  k.deco(() => { for (const [x, z, r] of [[-8, -120, 12], [7, -117, -9], [-1, -112, 3], [1, -124, -4]]) k.cyl(2.5, 26, { mat: 'ember', at: [x + 13, 3.4, z], rot: [0, r, 90], sides: 9 }); for (let i = 0; i < 5; i++) k.box(1, 5, 1.2, paint(C.ink, { at: [-16 + i * 8, 1, -108] })); k.box(36, 1, 1.2, paint(C.ink, { at: [0, 5, -108] })); });
}
/** What lights the room. The fire goes out on the last lap (see boots), and then the moon has the place to itself. */
export function glow(k: TrackKit): void {
  const out = (ctx: MotionContext): number => { const u = Math.min(1, Math.max(0, (ctx.finalT - 4) / 5)); return u * u; };
  k.mover('firelight', { solid: false, motion: (_t, p, _q, ctx) => { p.set(0, -320 * out(ctx), 0); }, build: () => { k.light([0, 16, -94], '#ffb16b', { intensity: 1.34, radius: 205, flicker: 'candle' }); k.light([0, 7, -92], '#ff8a34', { intensity: 0.8, radius: 52, flicker: 'candle' }); } });
  k.mover('moonlight', { solid: false, motion: (_t, p, _q, ctx) => { p.set(0, -320 * (1 - out(ctx)), 0); }, build: () => { k.light([10, 60, 96], '#5f86ff', { intensity: 1.15, radius: 230 }); } });
  k.light([-88, 34, 56], '#ffcf7a', { intensity: 1, radius: 58 }); k.light([158, 27, 20], '#ffcb98', { intensity: 1.05, radius: 56 }); k.light([-142, 42, -64], '#ffb066', { intensity: 0.9, radius: 58 });
}
/** The fire is a mover, because on the last lap somebody needs the chimney. */
export function fire(k: TrackKit): void {
  k.mover('fire', { solid: false, motion: (t, p, q, ctx) => { const d = Math.min(1, Math.max(0, (ctx.finalT - 4) / 5)); p.set(0, 1.4 - d * 17, -116); q.set(0, Math.sin(t * 0.7) * 0.03, 0, 1).normalize(); }, build: () => { for (const [z, w, r] of [[0, 34, 0], [-5, 28, 8], [5, 26, -7]]) k.quad([-w / 2, 0, z], [w / 2, 0, z + r * 0.12], [w / 2, 17, z], [-w / 2, 17, z], { mat: 'flame', uvAt: [z * 7, 0] }); } });
}

/** Sofa: comes with a cat, asleep, exactly in the middle. Everybody goes round. */
export function sofa(k: TrackKit, runner: Pt[] = [{ p: [SOFA.x1 - 1, SOFA.y, -112.8], w: 8 }, ...CUSHIONS]): void {
  const { x0, x1, z0, z1, y } = SOFA, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  k.box(w, y - 3, d, { mat: 'sofa', at: [cx, 0, cz], solid: false }); k.blocker(w, y, d, { at: [cx, 0, cz], surf: 'road' }); k.deco(() => { for (let i = 0; i < 3; i++) k.box(w, 3.2, d / 3 - 0.3, { mat: 'sofa', at: [cx, y - 3.2, z0 + (d / 3) * (i + 0.5)], round: 1.1, tint: 1.12 }); });
  for (const z of [z0 - 5, z1 + 5]) { k.box(w + 10, 21, 10, { mat: 'sofa', at: [cx - 3, 0, z], round: 3 }); } k.box(12, 38, d + 20.2, { mat: 'sofa', at: [x0 - 6, 0, cz], round: 4 });
  // a scratching mat for the sofa's sake, good as new, and the sofa beside it. Also the way back up for somebody who fell off the zip line
  if (!k.hasMat('clawed')) k.mat('clawed', { tex: 'clawmarks', color: '#2f5a8c', color2: '#efe2c6', scale: 10 }); k.box(27, 20.8, 0.8, { mat: 'sisal', at: [-131.5, 0, z1 + 10.2] }); k.deco(() => { k.box(33, 15, 0.3, { mat: 'clawed', at: [-162, 2.4, z1 + 10] }); for (const s of [-1, 1]) k.box(0.7, 20.9, 1.1, { mat: 'felt', at: [-131.5 + s * 13.4, 0, z1 + 10.2] }); });
  k.sign({ at: [-131.5, 15.5, z1 + 10.8], rot: [0, 0, -3], size: [15, 6], text: 'SCRATCH THIS.\nNot the sofa.', font: 'hand', fg: C.ink, bg: C.cream, border: C.red });
  strip(k, runner, 'throw', { lights: false }); /* it begins at the very edge: this is what one aims at from the shelf */ k.cyl(12.6, 14, { mat: '', only: 'collision', at: [-140, y, -87], sides: 14, surf: 'slick' }); dozer(k, 'snooze', [-140, y, -87], 45, 1, '#e8944a', '#b9571f', { hat: C.red, foot: [-4.4, 1.4, -10.4] });
  // cushions, all of them scratched. Each leans on a stuffed corner that slopes down to the runner: whatever comes down behind a cushion comes out again. The small one at the end keeps cats out of the corner beside it
  for (const [m, px, pz, r, s, w, deep] of [['plaid', -169.6, -110.3, 44, 15, 25, 15], ['wrap4', -173.4, -99, 74, 12, 11.6, 7], ['throw', -170.2, -61.9, 128, 15, 14.6, 15], ['wrap1', -173.6, -73.6, 100, 11.5, 11, 6], ['scarf', -156.6, -117.6, 12, 13, 12.6, 5], ['wrap4', -146.7, -120.8, 25.5, 9, 8, 1]] as [string, number, number, number, number, number, number][]) {
    k.box(s, s, 4.6, { mat: m, at: [px, y - 0.4, pz], rot: [-13, r, 0], round: 1.9, surf: 'slick' }); const h0 = s * 0.98; k.group({ at: [px, y, pz], rot: r + 180 }, () => k.wedge(w, h0 + deep * 0.6, deep, { h0, mat: 'sofa', at: [0, 0, 1.6 + deep / 2] }));
  }
}
/** High-backed fireside settle: its seat catches everybody who comes down from the stockings. */
export function settle(k: TrackKit): void {
  const { x0, x1, z0, z1, y, back } = SETTLE, w = x1 - x0, cx = (x0 + x1) / 2; k.box(w, y, z1 - z0, { mat: 'wood', at: [cx, 0, (z0 + z1) / 2], world: true }); k.box(w, back - y, 2.4, { mat: 'wood', at: [cx, y, z1 - 1.2], world: true });
  k.deco(() => { k.box(w + 1, 1.6, 3.8, { mat: 'polish', at: [cx, back, z1 - 1.2] }); for (let i = 0; i < 5; i++) k.box(10, 14, 0.5, { mat: 'panel', at: [x0 + 7 + i * 13, y + 3, z1 + 0.2] });
    // the seat side: a carpet with a gold edge to run on, cushions along the back
    for (const [x, m, s, t] of [[-109, 'plaid', 12, -4], [-96.6, 'wrap4', 10.6, 5], [-85.4, 'scarf', 12.4, -2], [-73, 'wrap1', 11, 6], [-61, 'throw', 12, -5]] as [number, string, number, number][]) k.box(s, s, 3.8, { mat: m, at: [x, y - 0.2, z1 - 4.6], rot: [-15, 180, t], round: 1.7 }); });
  strip(k, [{ p: [x1 - 3, y, -91], w: 4.4 }, { p: [-84, y, -90], w: 4.6 }, { p: [-104, y, -90.6], w: 4.8 }, { p: [x0 + 1, y, -92.4], w: 4.6 }], 'felt', { lights: false });
}

/** Armchair facing west, and the plaid blanket that turns it into a road. */
export function armchair(k: TrackKit): void {
  k.box(34, 8.2, 32, { mat: 'chair', at: [103, 0, -22], round: 1.5, surf: { type: 'bounce', power: 36 } }); /* good springs: whoever flies out of the bend is back on the blanket at once */ for (const z of [-41.8, -2]) k.box(36, 12.6, 9.6, { mat: 'chair', at: [104, 0, z], round: 2.4 }); k.box(12, 38, 49, { mat: 'chair', at: [122, 0, -22], round: 3.5 });
  k.deco(() => { for (const z of [-44, 0]) for (const x of [87, 124]) k.cyl(1.6, 2, gloss(C.gold, { at: [x, 0, z] })); });
  k.cyl(6, 3.2, { mat: 'chair', at: [77.5, 0, -23.6], sides: 18, r2: 5.6 }); // footstool under the blanket
  k.road(BLANKET, { mat: 'plaid', side: 'plaid', thick: 1.1, curb: 'gold', curbH: 0.35, curbW: 0.5 }); hem(k, BLANKET, -1, 'cuff', (p) => p[1] > 2.4);
}
/** Skis. Somebody has wrapped them, more or less. */
export function skis(k: TrackKit): void {
  k.box(13, 0.8, 13, { mat: 'wrap5', at: [91.4, MANTEL.y - 0.82, -96.2], rot: 45, surf: 'road' }); k.deco(() => k.torus(0.9, 0.3, { mat: 'gold', at: [85.4, MANTEL.y + 0.1, -90.4], seg: 14, sides: 5 })); // a gift tag fills the inside of the corner
  hem(k, SKIS, -1, 'cuff', ([, , z]) => z < -85.5 && z > -89.5);
  for (const s of [-1, 1]) { const x = 100 + s * 3.69, ski = (y: number, z: number, w = 3.69) => ({ p: [x, y, z] as V3, w }); k.road([ski(19.72, -49), ski(20.3, -51), ski(22.4, -62), ski(25.15, -76), ski(28.1, -92), ski(28.1, -100)], { mat: s > 0 ? 'wrap3' : 'wrap1', side: 'gold', thick: 0.9, surf: 'road' });
    k.deco(() => k.road([ski(27.85, -95.4, 3.6), ski(28.07, -100, 3.6), ski(28.21, -103, 3.6), ski(28.21, -109, 3.6), ski(28.21, -114.6, 3.6), ski(28.5, -120, 3.6), ski(30.6, -126.4, 3.3), ski(35.4, -131.6, 2.4), ski(40, -134, 1.4), ski(44, -135, 0.4)], { mat: s > 0 ? 'wrap3' : 'wrap1', side: 'gold', thick: 0.6 })); }
  // the poles that belong to them, crossed over the road; from there the cable of the fairy lights hangs on a clothes peg
  const [px, py, pz] = FAIRY[FAIRY.length - 1]; k.deco(() => {
    for (const s of [-1, 1]) { const at = (u: number): V3 => [px + s * (8.4 - 12 * u), 19.4 + 19.6 * u, -48.6 - 7.2 * u + s * 0.4]; k.tube([at(0), at(1)], 0.34, gloss('#d3d9ee', { sides: 7, step: 60 })); k.tube([at(0.84), at(1.02)], 0.62, gloss('#2c2a3c', { sides: 8, step: 60 })); k.tube([at(0.8), at(0.84)], 0.7, gloss(s > 0 ? C.red : C.green, { sides: 8, step: 60 })); const [bx, by, bz] = at(0.1); k.torus(1.5, 0.2, gloss('#2c2a3c', { at: [bx, by, bz], rot: [0, 0, s * 31], seg: 14, sides: 5 })); for (const a of [0, 90]) k.box(3, 0.16, 0.3, gloss('#2c2a3c', { at: [bx, by - 0.1, bz], rot: [0, a, s * 31] })); }
    k.curve(FAIRY.map((p) => ({ p })), { step: 4.4 }).frames.forEach((f, i) => { if (i) bulb(k, [f.pos.x, f.pos.y - 0.95, f.pos.z], i, 0.56, 9); });
    k.tube([[px, 33.2, pz - 0.6], [px, py + 2, pz]], 0.12, paint(C.cream, { sides: 4, step: 9 })); k.torus(0.9, 0.2, paint(C.cream, { at: [px, 33.4, -53.6], rot: [90, 0, 0], seg: 10, sides: 4 })); for (const s of [-1, 1]) k.box(0.5, 3.4, s > 0 ? 0.9 : 0.82, { mat: 'wood', at: [px + s * 0.34, py - 0.9, pz], rot: [0, 0, s * 5] });
  });
}

/** Coffee table with Santa's supper. */
export function table(k: TrackKit, top: Pt[] = TOP): void {
  const { x0, x1, z0, z1, y } = TABLE, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; k.box(w, 1.7, d, { mat: 'polish', at: [cx, y - 1.7, cz], round: 0.6 }); k.deco(() => k.box(w - 6, 1.6, d - 6, { mat: 'wood', at: [cx, y - 3.2, cz] }));
  for (const [x, z] of [[x0 + 4, z0 + 5], [x1 - 5, z0 + 5], [x1 - 5, z1 - 5], [x0 + 24, z1 - 4]]) k.cyl(1.7, y - 1.6, { mat: 'polish', at: [x, 0, z], r2: 2.6, sides: 12 });
  strip(k, top, 'letter', { lights: false, lift: 0.13 }); // on top of the cloth
}
/** `turned`: knitted from the other end, for those who come down it. */
export function scarf(k: TrackKit, turned = false): void {
  const way: (Pt & { bank?: number })[] = [...SCARF.map((q, i) => ({ ...q, bank: i > 1 && i < SCARF.length - 2 ? 5 : 0 })), { p: [-56, 13.05, 9], w: 7.6 }]; if (turned) way.reverse().forEach((q) => { q.bank = -(q.bank ?? 0); });
  k.road(way, { mat: 'scarf', side: 'scarf', thick: 1, only: 'collision' }); k.road(way.map((q) => (q.p[1] > 12 ? { ...q, p: [q.p[0], q.p[1] + 0.04, q.p[2]] as V3 } : q)), { mat: 'scarf', side: 'scarf', thick: 1, only: 'visual' }); /* drawn on top of the tablecloth */ hem(k, SCARF, 1, 'cuff', ([x, y, z]) => y > 1.4 && (x < TABLE.x0 - 1 || z > TABLE.z1 + 1));
  // books hold it up
  SCARF.forEach((q, i) => { if (i % 2 || q.p[1] < 2.5 || i > SCARF.length - 3) return; const a = (Math.atan2(q.p[0] + 60, Math.min(0, q.p[2] - 39)) * 180) / Math.PI; k.group({ at: [q.p[0], 0, q.p[2]], rot: a }, () => { const n = Math.max(1, Math.round((q.p[1] - 2.1) / 2.6)), h = (q.p[1] - 2.1) / n; for (let j = 0; j < n; j++) k.box(10.5 - (j % 2), h, 8 + (j % 3), { mat: `wrap${(i + j) % 3}`, at: [0, h * j, 0], rot: (j % 3) * 5 - 5 }); }); });
}

/** The road on the floor, on the shelf and between the rails: wrapping paper with a runway of fairy lights, for whoever may be landing tonight. */
export function roads(k: TrackKit): void {
  const home: Pt[] = [{ p: [-112, 0, -62], w: 9 }, { p: [-90, 0, -62], w: 9 }]; strip(k, [...home, ...HEARTH, { p: [157, 0, 9], w: 8 }], 'paper', { skip: (p) => p[0] > 158 && p[2] > -43 && p[2] < -24 }); // a gap in the lights: here one turns off to the jack-in-the-box
  strip(k, [{ p: [131.8, 0, 94.9], w: 8 }, ...LANE, { p: SCARF[0].p, w: 7.8 }], 'paper', { skip: (p) => (p[0] > 78 && p[0] < 126 && p[2] < 90) || (p[0] > 51 && p[0] < 124 && p[2] > 99) || (p[0] > -55 && p[0] < -36 && p[2] < 90) }); /* the carpet to the tree lies there, the books to the window begin, and the runner that leads under the table */
  strip(k, [{ p: [-31, 0, 90.6], w: 0.6 }, { p: [-35, 0, 90.2], w: 2.4 }, { p: [-42, 0, 87.6], w: 3.8 }, { p: [-49.4, 0, 82.8], w: 4.4 }, { p: [-56, 0, 76.4], w: 4.6 }], 'felt', { lift: 0.09, skip: (p) => p[2] > 86 || p[2] < 79 }); strip(k, UNDER.slice(4).map((p) => ({ p, w: 4.6 })), 'felt'); k.cyl(1, 0.35, { mat: '', only: 'collision', at: [-64, 0, 60], scale: [15, 1, 25], rot: 14, sides: 34, surf: { type: 'soft', foot: 'carpet' } }); strip(k, [{ p: [10, 0, -8.4], w: 7 }, ...TRACKS, { p: [63, 0, -23.4], w: 7 }], 'paper'); strip(k, [...SKIS.slice(3), ...SHELF.slice(0, -2), { p: [-92, 28, -113], w: 8 }], 'felt', { lights: false });
  lights(k, [{ p: [84, 28, -99.4], w: 0 }, { p: [40, 28, -98.6], w: 0 }, { p: [0, 28, -98.8], w: 0 }, { p: [-50, 28, -98.6], w: 0 }, { p: [-102, 28, -98.8], w: 0 }], { every: 4.6, r: 0.62 });
}
export function gate(k: TrackKit): void {
  k.deco(() => { for (const z of [-74, -50]) { k.tube([[-62, 0, z], [-62, 12, z], [-62, 21, z], [-62, 25.5, z < -62 ? z + 3 : z - 3], [-62, 24, z < -62 ? z + 7 : z - 7]], 1.2, { mat: 'wrap3', sides: 10 }); const Z = z < -62 ? z + 2.4 : z - 2.4; k.torus(3.1, 1.1, { mat: 'needles', at: [-63.4, 8.8, Z], rot: [0, 0, 90], seg: 18, sides: 7 }); for (let i = 0; i < 7; i++) k.ball(0.55, gloss([C.red, C.gold][i % 2], { at: [-64.4, 8.8 + 3.1 * Math.cos(i * 0.9), Z + 3.1 * Math.sin(i * 0.9)], seg: 6 })); k.group({ at: [-64.3, 5.8, Z], rot: [0, 0, 90] }, () => bow(k, [0, 0, 0], 2.1, C.red)); } k.tube([[-62, 25, -70], [-62, 20.4, -62], [-62, 25, -54]], 0.2, paint('#1c4a38')); for (let i = 0; i < 9; i++) { const u = i / 8, x = u * 2 - 1; bulb(k, [-62, 20.4 + 4.4 * x * x - 0.6, -70 + 16 * u], i, 0.7); } });
  k.sign({ at: [-62.4, 16.4, -62], rot: -90, size: [15, 5], text: 'SANTA, PLEASE LAND HERE', font: 'hand', fg: C.cream, bg: C.red, border: C.gold, shape: 'round', double: true });
}

/** Every light in the house hangs on this one socket. */
export function socket(k: TrackKit): void {
  k.group({ at: [ROOM.x1 - 0.2, 12, -91], rot: -90 }, () => { k.deco(() => {
    k.box(23, 21, 1.4, { mat: 'white', at: [0, 0, 0], round: 0.6 }); for (const y of [5.4, 15]) { k.cyl(3.6, 0.5, { ...gloss('#cbb9a4'), at: [0, y, 0.7], rot: [90, 0, 0], sides: 18 }); for (const s of [-1, 1]) k.cyl(0.55, 0.3, paint(C.ink, { at: [s * 1.5, y, 1.2], rot: [90, 0, 0], sides: 8 })); }
    const block = (w: number, h: number, d: number, x: number, y: number, z: number, c = '#f7efe2'): void => { k.box(w, h, d, gloss(c as '#f7efe2', { at: [x, y, z], round: 0.5 })); }; block(7, 7, 4, 0, 11.6, 2.6); block(16, 5, 4, 1, 12.6, 6.4); block(5, 15, 4, -6, 7, 10.2); block(13, 5, 4, 5, 13.4, 10.4, '#e9e4f2'); block(5, 13, 4, 10, 11, 14); block(9, 4.6, 4, -7, 17.6, 14, '#e9e4f2');
    const plugs: [number, number, number, number, number][] = [[-10, 20, 17, -46, 1], [-4, 20, 17, 40, 0], [10, 22, 17, 58, 2], [10, 17, 17, 34, 3], [10, 13, 17, 26, 4], [-6, 19, 13, -30, 2], [-6, 9.6, 13, -22, 0], [2, 15.6, 13, 12, 3], [6.4, 15.6, 13, 18, 1], [-6, 14, 13, -38, 4]];
    plugs.forEach(([x, y, z, far, c]) => { k.cyl(1.25, 2.4, gloss(['#1c4a38', C.red, C.gold, C.blue, C.cream][c] as '#ffffff', { at: [x, y, z], rot: [90, 0, 0], sides: 9 })); k.tube([[x, y, z + 2], [x + far * 0.06, y - 1, z + 4.4], [x + far * 0.22, y * 0.4 - 5, z + 2.4], [x + far * 0.5, -11.5, z - 4 + c * 1.2], [x + far, -11.6, 3 + c * 1.6]], 0.34, paint(['#1c4a38', '#7a2230', '#1c4a38', '#26345e', '#1c4a38'][c] as '#ffffff', { sides: 5, step: 2.4 } as object)); });
  }); k.sign({ at: [1, 31, 0.7], rot: [0, 0, 4], size: [19, 7], text: 'one more\nwon\'t hurt', font: 'hand', fg: C.ink, bg: '#fff3b0' }); k.light([0, 16, 20], '#8fd0ff', { intensity: 1.3, radius: 26, flicker: 'neon' }); });
}
