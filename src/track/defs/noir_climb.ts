// Raining Cats, part 7: up. The alley, the wall of the rope merchant, the fire escape, the highest roof and the leap from it; the slot between two walls for those who like to kick; and the yard behind the kitchen for those who come down early.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { ASH, COAL, gloss, INK, lamp, matte, PALE, SILVER, SLATE, SOOT, STEEL, TAXI, thin, WHITE, wood } from './noir_look.ts';
import { ALLEY, beside, FLIGHT, LEAP, LINE_A, LINE_B, NEXT, ROPE, SLOT, WASHING, YARD, type Step, type Walk } from './noir_plan.ts';
import { barrier, cliff, house, lampPost, lip, railing, row, shaft, street } from './noir_town.ts';

/** How high the water stands in the back yards. */
export const YARDS = 5.5;

export function climb(k: TrackKit): void {
  alley(k); slot(k); flight(k); roofs(k); yard(k);
  // what one falls into: yards full of rain
  k.quad([-190, YARDS, -18], [34, YARDS, -18], [34, YARDS, -196], [-190, YARDS, -196], { mat: 'water', surf: 'water' });
}

export function alley(k: TrackKit): void {
  const x = ROPE.x, z = ROPE.z, P = [...ALLEY.pts, { p: [x, 3.5, z] as V3, w: 7.5 }]; street(k, P, { w: 11, mat: 'lane' }); cliff(k, P, 1, 11); barrier(k, [x + 11.6, P[0].p[2] + 2], [x + 11.6, SLOT.z + 5], -2, 46, 1); barrier(k, [x + 11.6, SLOT.z - 5], [x + 11.6, z + 1], -2, 46, 1); k.blocker(1, 40, 10, { at: [x + 11.6, 10.5, SLOT.z] });
  row(k, ALLEY.pts, 1, 11.4, { every: 5, base: -1, min: 44, max: 58 });
  // the rope merchant: his wares hang down the front of his house, and claws are welcome
  k.box(22, ROPE.top + 4, z - ROPE.back, { mat: 'brick', tint: STEEL, top: 'tar', at: [x, -4, (z + ROPE.back) / 2], surf: 'road' }); k.box(14, 13.7, 0.5, { mat: 'sisal', at: [x, 3.2, z + 0.25], surf: 'scratch' }); k.box(14, 0.2, 2.6, { mat: 'sisal', at: [x, ROPE.top - 0.06, z - 1.1], surf: 'road' });
  k.deco(() => { for (const q of [-1, 1]) { k.box(1, 14, 1.2, matte(SOOT, [x + q * 7.5, 3, z + 0.3])); for (let i = 0; i < 6; i++) k.torus(1, 0.3, matte(PALE, [x + q * 9.3, 4.6 + i * 2.1, z + 0.4], { rot: [90, 0, 0], seg: 12, sides: 5 })); } for (let i = -2; i <= 2; i++) k.box(0.18, 13.6, 0.16, matte(ASH, [x + i * 2.8, 3.2, z + 0.56])); });
  k.group({ at: [x, ROPE.top + 7.2, z - 1.4] }, () => { k.deco(() => { k.box(21, 4.4, 0.8, matte(INK, [0, 0, 0])); for (const q of [-9.6, 9.6]) k.box(0.7, 7.4, 0.7, matte(SOOT, [q, -7.2, 0])); }); k.sign({ at: [0, 2.6, 0.5], size: [19.6, 2.4], text: 'KNOTT & SONS, ROPE', font: 'serif', fg: PALE, glow: 0.7 }); k.sign({ at: [0, 0.85, 0.5], size: [15, 1.3], text: 'claws welcome. up you come', font: 'hand', fg: ASH }); });
  k.light([x, 9, z + 6], '#fff2dc', { intensity: 1.7, radius: 24 }); shaft(k, [x, 3.6, z + 5.4], 24, 1, 5);
  lampPost(k, [x - 10, 2.2, 14], 90); lampPost(k, [x + 10, 2.6, 20], -90); S.dumpster(k, [x - 8.6, 2.9, 0], { scale: 0.42, rot: 90, color: SLATE }); S.binBags(k, [x - 8.8, 2.6, 7], { scale: 0.4 }); S.fireEscape(k, [x - 11, 12, 6], { scale: 0.42, rot: 90, color: SOOT });
}

/** Between the walls. A doorway in the right side of the alley, a slot six units wide behind it, and a lot of sky. */
/** `down` = one comes over the roof and drops in, from the washing line `wire`, whose points run from this roof outwards; `rail` = all of the line, in the direction of the race. */
export function slot(k: TrackKit, o: { down?: boolean; wire?: readonly V3[]; rail?: V3[] } = {}): void {
  const { down = false, wire = WASHING } = o, { x0, x1, z, y, top } = SLOT, xa = ROPE.x + 11; k.box(x1 - xa + 4, 1.4, 11, { mat: 'paving', at: [(x1 + xa) / 2 + 1, y - 1.75, z], id: 0.2, world: true }); k.wedge(11, 0.6, 6, { mat: 'paving', at: [xa + 1.5, y - 0.66, z], rot: 90 });
  const brick = { mat: 'brick', tint: SILVER } as const; for (const q of [-1, 1]) k.box(x0 - xa - 1.1, 60, 6, { ...brick, tint: ASH, at: [(x0 + xa) / 2 - 0.55, -2, z + q * 7.6], surf: 'slick' }); k.box(1.4, 56, 9, { ...brick, at: [x0 - 0.7, y + 5.8, z], ...(down ? { surf: 'slick' } : {}) }); // the near wall begins above the doorway
  k.box(32, top + 4, 34, { ...brick, top: 'tar', at: [x1 + 16, -4, z - 4] }); for (const q of [-1, 1]) k.box(x1 - x0 + 2, 56, 2, { ...brick, tint: ASH, at: [(x0 + x1) / 2, 0, z + q * 5.6], surf: 'slick' });
  k.deco(() => { for (let i = 0; i < 7; i++) { const s = i % 2, yy = y + 4 + i * 4.2; for (const q of [-1, 1]) k.box(0.1, 0.5, 2, lamp(PALE, [s ? x0 + 0.06 : x1 - 0.06, yy + 0.7, z + q * 0.75], { rot: [(down ? -q : q) * 42, 0, 0] })); } }); // chevrons, left, right, left
  k.sign({ at: [xa - 0.05, y + 7.4, z], rot: -90, size: [9, 1.9], text: down ? 'NO WAY IN' : 'NO WAY UP', font: 'serif', fg: PALE, bg: INK, border: STEEL }); k.light([(x0 + x1) / 2, y + 4, z], '#fff2dc', { intensity: 1.4, radius: 16 }); k.light([(x0 + x1) / 2, y + 22, z], '#fff2dc', { intensity: 1.2, radius: 16 });
  // over the roof and onto the line
  const [ax, ay, az] = LINE_A; k.boostPad([x1 + 8, top, z - 5.6], down ? -48 : 132, { w: 4, l: 5, color: '#ffc21a', color2: '#fffbe6' }); k.deco(() => { k.box(0.6, 4.6, 0.6, wood(PALE, [ax - 0.9, ay - 1.1, az + 1.4])); if (down) return; k.box(0.5, 4.4, 0.5, wood(PALE, [LINE_B[0] + 0.4, NEXT.y, LINE_B[2] + 2.6])); k.box(0.4, 0.4, 3, wood(PALE, [LINE_B[0] + 0.4, NEXT.y + 1.9, LINE_B[2] + 1.3])); });
  if (o.rail) { const [ex, ey, ez] = o.rail[o.rail.length - 1]; k.deco(() => { k.cyl(0.14, 1.6, gloss(SOOT, [ex, ey - 1.5, ez], { sides: 6 })); k.ball(0.34, gloss(PALE, [ex, ey, ez], { seg: 7 })); }); } // a peg to tie its lower end to
  k.rail(o.rail ?? WASHING, { r: 0.16, mat: 'gloss', tint: PALE }); const [cx, cy, cz] = wire[2]; if (!down) k.deco(() => { for (const d of [-3.4, 0]) k.tube([[cx, cy - 0.2, cz], [NEXT.x0 + 0.4, cy - 5 + d, NEXT.z + 8.4]], 0.3, gloss(SOOT, undefined, { sides: 6 })); });
  // two clothes horses that let nobody out except onto the line
  const wash = [SILVER, WHITE, ASH, PALE], R = k.curve(wire.map((p) => ({ p }))), away = (s: number, d: number): V3 => { const f = R.at(s); return [f.pos.x - f.tan.z * d, top, f.pos.z + f.tan.x * d]; }; for (const q of [-1, 1]) {
    const a = away(1.5, q * 7.4), b = away(11, q * 1.9); barrier(k, [a[0], a[2]], [b[0], b[2]], top, top + 6, 0.4); k.deco(() => { for (const c of [a, b]) k.box(0.3, 4.2, 0.3, wood(PALE, c)); for (const h of [4, 2.2]) k.cloth([a[0], top + h, a[2]], [b[0], top + h, b[2]], [b[0], top + h - 1.7, b[2]], [a[0], top + h - 1.7, a[2]], thin(h > 3 ? SILVER : ASH, undefined, { wave: 0.15, seg: 6 })); });
  }
  k.deco(() => { for (let i = 1; i < 17; i++) { const f = R.at((R.length * i) / 17.5), t = f.tan, h = 1.6 + (i % 3) * 0.5; k.cloth([f.pos.x - t.x * 1.3, f.pos.y - 0.1, f.pos.z - t.z * 1.3], [f.pos.x + t.x * 1.3, f.pos.y - 0.1, f.pos.z + t.z * 1.3], [f.pos.x + t.x * 1.2, f.pos.y - h - 1, f.pos.z + t.z * 1.2], [f.pos.x - t.x * 1.2, f.pos.y - h - 1, f.pos.z - t.z * 1.2], thin(wash[i % 4], undefined, { wave: 0.2, seg: 3 })); } }); k.sign({ at: [x1 + 9, top + 3.6, z - 14], rot: down ? 60 : 140, size: [9, 1.8], text: down ? 'DRY. (IT IS A MIRACLE)' : 'DRYING (SINCE MAY)', font: 'hand', fg: INK, bg: PALE });
}

/** The fire escape: two flights of iron on stilts, with the whole city on the right-hand side. */
/** Along `W`. `back` = one comes down it and runs on over the roof, so nothing marks an edge. */
export function flight(k: TrackKit, W: Walk = FLIGHT, back = false): void {
  const P = W.pts, up = W.part('bell', 'roofs'), wide = P.map((q) => ({ p: q.p, w: q.w + 0.6 })); k.road(wide, { mat: 'grate', side: 'gloss', tint: 1, thick: 0.7 }); k.deco(() => k.road(P.map((q) => ({ p: [q.p[0], q.p[1] + 0.05, q.p[2]], w: 5.4 })), { mat: 'deck', thick: 0 }));
  railing(k, up, -1, 8.2, { wall: 3 }); cliff(k, P, 1, 8.4, { low: -3, high: 30 }); row(k, up, 1, 9, { every: 7, base: 0, min: 62, max: 80 });
  k.deco(() => { for (const side of [-1, 1] as const) for (const q of beside(up, side * 7.6, 5, 1)) { k.box(0.8, q.at[1] - YARDS, 0.8, matte(SOOT, [q.at[0], YARDS - 0.8, q.at[2]])); } for (const q of beside(up, 0, 5, 1)) k.box(15, 0.8, 0.5, matte(COAL, [q.at[0], q.at[1] - 1.5, q.at[2]], { rot: q.yaw })); beside(up, 0).forEach((q, i) => { if (i > 1 && Math.abs(q.at[1] - up[i - 1].p[1]) > 0.4) k.box(11, 0.16, 0.3, lamp('#c9ced8', [q.at[0], q.at[1] + 0.05, q.at[2]], { rot: q.yaw })); }); });
  // the end of the roof and the start of the stairs, with stripes on the edge
  if (!back) lip(k, [ROPE.x, ROPE.top, ROPE.back], 180, 8); const t: Step[] = [{ p: [ROPE.x, ROPE.top, ROPE.z - 3], w: 8 }, { p: [ROPE.x, ROPE.top, ROPE.back + 1], w: 8 }]; k.deco(() => k.road(t.map((q) => ({ p: [q.p[0], q.p[1] + 0.05, q.p[2]], w: 5.4 })), { mat: 'deck', thick: 0 }));
  barrier(k, [ROPE.x - 11, ROPE.z], [ROPE.x - 11, ROPE.back - 13], 0, 50, 1); barrier(k, [ROPE.x + 11.4, ROPE.z], [ROPE.x + 11.4, ROPE.back], 0, 54, 1.4); for (let i = 0; i < 2; i++) house(k, [ROPE.x - 11.3, 0, -22 - i * 24], 90, { w: 24, h: 50 + i * 6, d: 14 }); house(k, [ROPE.x + 11.6, 0, -35], -90, { w: 26, h: 52, d: 14, mat: 'houseB', crown: 1 });
  S.ventPipe(k, [ROPE.x - 8.6, ROPE.top, -26], { scale: 0.5, color: SLATE }); k.box(5.4, 5.6, 3, { mat: 'brick', tint: ASH, at: [ROPE.x + 8.4, ROPE.top, -30] }); k.deco(() => { k.box(6, 0.4, 3.6, matte(SILVER, [ROPE.x + 8.4, ROPE.top + 5.6, -30])); for (const q of [-1.6, 0, 1.6]) k.cyl(0.6, 1.5, matte(SOOT, [ROPE.x + 8.4 + q, ROPE.top + 6, -30], { sides: 8, r2: 0.5 })); }); S.airCon(k, [ROPE.x + 8.4, ROPE.top, -44], { scale: 0.42, mount: 'roof', color: SLATE, ribbons: false });
}

/** The highest roof, the edge with the best view in town, and the roof across the street. */
/** `back` = the leap goes the other way: no stripes on its edge, no skylight where the washing line begins. */
export function roofs(k: TrackKit, back = false): void {
  const [x, y, z] = LEAP, w = 9; k.box(26, 2, 17, { mat: 'tar', at: [x - 13, y - 2.75, z] }); k.box(25.6, 36, 16.6, { mat: 'houseB', at: [x - 13, y - 38.7, z], solid: false }); if (!back) lip(k, [x, y, z], 90, 8);
  railing(k, FLIGHT.part('roofs', 'leap'), -1, 8.2, { wall: 3 }); const wn = NEXT.x1 - NEXT.x0; k.box(wn, NEXT.y + 4, w * 2, { mat: 'houseA', top: 'tar', at: [(NEXT.x0 + NEXT.x1) / 2, -4, z], surf: 'slick' }); k.box(wn, 0.05, 11, { mat: 'deck', at: [(NEXT.x0 + NEXT.x1) / 2, NEXT.y, z] }); // landing: duckboards on the tar
  k.box(0.5, 13.4, 11, { mat: 'sisal', at: [NEXT.x0 - 0.25, NEXT.y - 13.5, z], surf: 'scratch' }); // for those who leapt too late: up the mat, and nobody has seen anything
  k.box(wn, 0.12, w * 2 - 0.4, { mat: '', only: 'collision', at: [(NEXT.x0 + NEXT.x1) / 2, NEXT.y - 0.07, z] });
  k.deco(() => { for (const q of [-1, 1]) k.box(wn, 1, 0.8, matte(SLATE, [(NEXT.x0 + NEXT.x1) / 2, NEXT.y, z + q * (w - 0.2)])); }); if (!back) S.skylight(k, [NEXT.x1 - 5, NEXT.y, z + 14], { scale: 0.5, lit: true, color: SLATE }); /* nothing higher here: one reads the name of the club over this roof while leaping */ k.box(11, NEXT.y + 4, 10, { mat: 'houseA', at: [NEXT.x1 - 5, -4, z + 14], surf: 'slick' });
  barrier(k, [x + 3, z + 20], [NEXT.x0 - 2, z + 20], 0, back ? 32 : 44, 1); k.group({ at: [x - 9, y, z - 9.6] }, () => { k.deco(() => { k.box(9, 6, 7, matte(COAL, [0, 0, 0])); k.box(2.8, 4.8, 0.3, gloss(INK, [1, 0, 3.6])); k.ball(0.45, lamp('#fff1cf', [1, 5.4, 3.8], { seg: 6 })); }); });
}

/** The yard behind the kitchen of the club. Everything that is thrown away in this town lands here, softly. */
export function yard(k: TrackKit, back = false): void {
  const P = YARD.part('yard', 'kitchen'), [x, y, z] = YARD.at('yard'); k.box(27, 2, 24, { mat: 'paving', at: [x, y - 2.1, z + 2], id: 0.22, world: true }); street(k, P, { w: 7, mat: 'lane', thick: 14 }); const S2 = beside(YARD.part('bins', 'kitchen'), -3.4).map((q): Step => ({ p: [q.at[0], q.at[1] - 0.03, q.at[2]], w: 10.4 })); street(k, S2, { w: 10.4, paint: false }); // wide enough for those who overshoot the edge by a lot
  cliff(k, P.slice(3), 1, 7.2, { low: -3, high: 40 }); cliff(k, YARD.part('bins', 'kitchen').slice(3), -1, 13.6, { low: -3, high: 9 });
  k.box(17, 2, 17, { mat: 'paving', at: [NEXT.x1 - 13, YARD.at('bins')[1] - 2.2, NEXT.z - 17.6], id: 0.22, world: true }); // behind the corner of the house next door
  if (!back) k.group({ at: [NEXT.x0 - 6.45, YARD.at('bins')[1], NEXT.z - 6], rot: 205 }, () => { k.blocker(14, 7, 0.6, { at: [0, 7.2, 0] }); k.deco(() => { k.box(13, 6.8, 0.4, wood(ASH, [0, 7.3, 0])); for (const q of [-5, 5]) k.box(0.5, 14, 0.5, matte(SOOT, [q, 0, -0.4])); }); k.sign({ at: [0, 12.2, 0.3], size: [11, 2.6], text: 'DELIVERIES', font: 'serif', fg: PALE, bg: INK, border: STEEL }); k.sign({ at: [0, 9.2, 0.3], size: [8, 2.6], icon: 'arrowL', fg: TAXI, glow: 0.8 }); });
  // going up, the edge of the yard would be a kerb right across the way: it gets a slope
  if (back) { const ex = x + 13.5, ez = z - 10; k.terrain(ex - 8, ez - 4.6, ex + 4.6, ez + 5.4, 0.7, (px, pz) => y - 0.15 - Math.hypot(Math.max(0, px - ex), Math.max(0, ez - pz)) * 0.24, { mat: 'paving', id: 0.22 }); }
  k.deco(() => { k.box(27, 17, 24, { mat: 'brick', tint: SLATE, at: [x, y - 19.2, z + 2] }); beside(YARD.part('bins', 'kitchen').slice(3), -13.7, 2).forEach((q, i) => k.box(0.4 + (i % 2) * 0.16, 5 + (i % 3) * 0.3, 6.4, wood(STEEL, [q.at[0], q.at[1] - 0.4, q.at[2]], { rot: q.yaw }))); });
  row(k, YARD.part('bins', 'kitchen'), 1, 7.6, { every: 8, base: 0, min: 40, max: 56 }); for (const [dx, dz, r] of back ? [[-7, 7, 3.4], [6, 8, 3]] : [[-7, 5, 3.4], [5, -3, 3], [-6, -5, 3]]) { k.ball(r, matte(COAL, [x + dx, y - 1.4, z + dz], { seg: 9, squash: 0.7 })); k.cone(0.6, 0.9, matte(COAL, [x + dx, y + r * 0.7 - 1.6, z + dz], { sides: 6 })); }
  for (const q of beside(YARD.part('bins', 'kitchen'), 5.8, 9, 3)) lampPost(k, q.at, q.yaw - 90, { h: 9, reach: 2.4 }); k.sign({ at: [-8, 24, -158.6], size: [16, 2.2], text: 'STAFF, FISH & FUGITIVES', font: 'serif', fg: PALE, bg: INK, border: STEEL });
}
