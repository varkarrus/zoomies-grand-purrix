// HOMEROOM STRETCH, part 12: the little park behind the garden wall, the verge at the toast corner, and what stands along the streets one starts and lands in.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { BENDS, flat, GREY, INK, LAND_X, LINE_Z, PINK, RED, ROSE, SHOP_X, SKY, slab, TEAL, W, WHITE, YELLOW, type XZ } from './homeroom_plan.ts';
import { sakura } from './homeroom_river.ts';
import { WALL } from './homeroom_ways.ts';

/** A dense hedge right behind the wall: from there nobody gets over into the street one lands in. */
function behindTheWall(k: TrackKit): void {
  const back = WALL.map(([x, z], i): V3 => { const a = WALL[Math.max(0, i - 1)], b = WALL[Math.min(WALL.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [x - (dz / l) * 2.7, 0, z + (dx / l) * 2.7]; }), line = [[12.6, 0, 80] as V3, [13.4, 0, 66] as V3, ...back, [58.4, 0, 16.6] as V3].map((p) => ({ p }));
  k.sweep(line, [[-1.5, 0], [-1.6, 6], [-0.6, 7.4], [0.6, 7.4], [1.6, 6], [1.5, 0]], { mat: 'hedge', surf: 'slick', caps: true }); k.sweep(line, [[0, 6], [0, 10.5]], { mat: '', only: 'collision', surf: 'slick' }); k.sweep(line, [[0, 10.5], [0, 6]], { mat: '', only: 'collision', surf: 'slick' });
}

function verge(k: TrackKit): void { // the inside of the toast corner: a tree, tulips, a box for letters
  sakura(k, 15, 0, 34, 1, 0.8); for (const [x, z] of [[20, 27], [24, 25], [29, 25.6], [34, 24], [12.6, 40]] as XZ[]) N.tulip(k, [x, 0, z], { scale: 0.5 }); N.bush(k, [22, 0, 31], { scale: 0.36 }); N.bush(k, [36, 0, 25], { scale: 0.3 }); S.postBox(k, [11.4, 0, 45], { rot: -90, scale: 0.4 });
  const c = BENDS.toast.at; slab(k, [...Array.from({ length: 12 }, (_, i): XZ => { const a = ((-90 - i * 8) * Math.PI) / 180; return [c[0] + 17 * Math.sin(a), c[1] + 17 * Math.cos(a)]; }), [40, 17.4], [47, 20.5], [38, 27.6], [27, 35], [16.4, 42.6], [11.6, 49], [9.4, 49]], -0.2, 0.07, { mat: 'lawn' });
}

function playground(k: TrackKit): void {
  slab(k, [[17.4, 78], [35, 78], [35, 38], [27, 44], [18.6, 54]], -0.2, 0.08, { mat: 'court' }); k.deco(() => { for (let i = 0; i < 9; i++) k.cyl(0.24, 1.4, flat(i % 2 ? YELLOW : SKY, [35.2, 0, 78 - i * 4.6], { sides: 6 })); });
  // a slide like an elephant that wishes to be a cat
  k.group({ at: [27, 0, 57], rot: 35 }, () => { k.ball(3.6, { mat: 'gloss', tint: PINK, at: [0, 4, 0], squash: 0.9 }); k.quad([-1.3, 0.3, 9.4], [1.3, 0.3, 9.4], [1.3, 4.6, 2.4], [-1.3, 4.6, 2.4], { mat: 'sheen', tint: SKY, surf: 'ramp' }); k.deco(() => { for (const q of [-1, 1]) { k.box(0.4, 0.8, 8.4, { mat: 'gloss', tint: ROSE, at: [q * 1.5, 2.3, 6], rot: [31, 0, 0] }); k.cone(1.3, 2.2, { mat: 'gloss', tint: PINK, at: [q * 2.1, 6.6, 0], rot: [0, 0, -q * 16], sides: 8 }); k.ball(0.45, flat(INK, [q * 1.2, 5.4, 2.9], { seg: 8 })); k.cyl(0.8, 3, { mat: 'gloss', tint: PINK, at: [q * 1.8, 0, -1.4], sides: 8 }); } }); });
  // swings, one of them still going
  const sx = 27, sz = 70; k.deco(() => { for (const q of [-1, 1]) for (const e of [-1, 1]) k.tube([[sx + q * 5, 0, sz + e * 2.4], [sx + q * 5, 7, sz]], 0.24, { mat: 'gloss', tint: YELLOW, sides: 6, straight: true, step: 9 }); k.tube([[sx - 5.4, 7, sz], [sx + 5.4, 7, sz]], 0.26, { mat: 'gloss', tint: YELLOW, sides: 6, straight: true, step: 11 }); for (const q of [-1, 1]) k.cyl(0.05, 5.6, flat(GREY, [sx + 2.4 + q * 0.8, 1.3, sz], { sides: 4 })); k.box(2, 0.24, 0.9, flat(RED, [sx + 2.4, 1.1, sz])); });
  k.mover('swing', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(sx - 2.4, 7, sz); const a = 0.42 * Math.sin(t * 2.1) / 2; q.set(Math.sin(a), 0, 0, Math.cos(a)); }, build: () => { for (const q of [-1, 1]) k.cyl(0.05, 5.6, flat(GREY, [q * 0.8, -5.7, 0], { sides: 4 })); k.box(2, 0.24, 0.9, flat(SKY, [0, -5.9, 0])); } });
}

/** What the road itself has to say, in letters as long as only roads write them. */
function markings(k: TrackKit, back = false): void {
  const zebra = (x: number, z: number): void => { for (let i = 0; i < 6; i++) k.box(1.1, 0.04, 4.6, { mat: 'paint', tint: WHITE, at: [x - 5.5 + i * 2.2, 0.05, z], solid: false }); }; zebra(0, 50); zebra(SHOP_X, -26.4);
  const say = (at: V3, yaw: number, w: number, l: number, text: string): void => { k.sign({ at, rot: [-90, yaw, 0], size: [w, l], text, fg: WHITE }); }; if (back) return; say([-1.6, 0.1, 73], 0, 8.6, 10, 'LATE\nZONE'); say([SHOP_X, 0.1, -97.6], 0, 9, 9, 'STOP\nor fly'); say([LAND_X, 0.1, 86], 180, 10, 11, 'LAND\nHERE');
}
/** Along the start street and the street one lands in: what people put in front of their houses. */
function streets(k: TrackKit, start: number | null, back = false): void {
  // the name of the place, over the street one lands in: over the start it would only hide behind the banner of the race
  const at: V3 = [LAND_X, 0, 112]; for (const q of [-1, 1]) { k.cyl(0.6, 13, { mat: 'gloss', tint: ROSE, at: [at[0] + q * 9.4, 0, at[2]], sides: 10 }); k.deco(() => k.ball(1, { mat: 'glow', tint: '#fff0c0', at: [at[0] + q * 9.4, 13.6, at[2]], seg: 10 })); } k.sign({ at: [at[0], 11.6, at[2]], rot: 180, size: [18.4, 3.6], text: back ? 'GOOD NIGHT' : 'HOMEROOM STRETCH', fg: WHITE, bg: ROSE, border: WHITE }); k.sign({ at: [at[0], 11.6, at[2] + 0.4], size: [18.4, 3.6], text: back ? 'LAST BELL' : '8:30 SHARP', fg: WHITE, bg: ROSE, border: WHITE });
  k.mat('finish', { tex: 'checker', color: '#fffaf2', color2: '#31224e', scale: 3.2 }); if (start !== null) k.box(2 * W - 3.4, 0.04, 3, { mat: 'finish', at: [0, 0.05, start] });
  S.bicycle(k, [-9.3, 0, 69], { rot: 80, scale: 0.4 }); S.scooter(k, [-9.2, 0, 45.4], { rot: 184, scale: 0.36, color: RED }); S.vendingMachine(k, [9.9, 0, 110], { rot: -90, scale: 0.36, color: TEAL, text: 'SOUP' }); S.flowerBox(k, [-9.6, 0, 116], { rot: 90, scale: 0.4 }); S.litterBin(k, [-9.4, 0, 94], { scale: 0.4 }); S.postBox(k, [53.6, 0, 80], { rot: -90, scale: 0.4 }); S.bicycle(k, [55.8, 0, 107], { rot: 96, scale: 0.4, color: SKY }); S.vendingMachine(k, [54.6, 0, 54], { rot: -90, scale: 0.36, color: RED, text: 'COLA' });
  for (const [x, z, r] of [[LAND_X + 9, 70, -90], [LAND_X + 9.2, 122, -90], [-10, 131, 60]] as const) N.bush(k, [x + 1.4, 0, z], { scale: 0.3, rot: r }); if (!back) { S.trafficCone(k, [38.4, 0.06, 37.6], { scale: 0.4 }); S.trafficCone(k, [44, 0.06, 36.4], { scale: 0.4 }); S.trafficCone(k, [49.6, 0.06, 37.6], { scale: 0.4 }); S.roadBarrier(k, [44, 0.06, 34.4], { scale: 0.42, w: 34, text: 'PLEASE LAND FURTHER ON' }); }
  S.washingLine(k, [57, 16, 79], [57, 16, 104], { clothes: 6, scale: 0.42 }); k.sign({ at: [LAND_X - 8.9, 5, 64], rot: 20, size: [4.4, 4.4], text: '30\npaws', fg: INK, bg: WHITE, border: RED, shape: 'circle' }); k.cyl(0.2, 3.2, flat(GREY, [LAND_X - 9, 0, 63.8], { sides: 6 }));
}

/** The bend by the sea, where nobody has time to look at the sea. */
function seafront(k: TrackKit, back = false): void {
  for (const [x, r] of [[-4, 14], [22, 0], [48, -12]] as const) { S.bench(k, [x, 0, 163.4], { rot: r, scale: 0.44, color: TEAL }); } for (const x of [-22, 9, 35, 66]) S.streetLamp(k, [x, 0, 165], { scale: 0.36, style: 'swan', lit: false });
  for (const [x, z] of [[-14, 171], [3, 171], [29, 171], [54, 171], [57, 171]] as XZ[]) S.bird(k, [x, 1.4, z], { kind: 'gull', scale: 0.5, rot: x * 9 }); S.marketUmbrella(k, [72, 0, 156], { scale: 0.5, colors: [ROSE, WHITE] }); S.foodStall(k, [-30, 0, 158], { rot: 160, scale: 0.42, colors: [SKY, WHITE], text: 'SHAVED ICE' });
  k.sign({ at: [22, 5.4, 150.8], rot: 180, size: [9, 3], icon: back ? 'arrowL' : 'arrowR', fg: WHITE, bg: ROSE, border: WHITE }); k.sign({ at: [22, 9, 151], rot: 180, size: [13, 3.4], text: back ? 'FORGOT YOUR\nHOMEWORK?' : 'SCHOOL. NOT SEA.', fg: WHITE, bg: '#4a6f5c', border: WHITE }); k.deco(() => { for (const q of [-1, 1]) k.cyl(0.24, 10.4, flat(GREY, [22 + q * 4, 0, 151.4], { sides: 6 })); });
  sakura(k, -38, 0, 146, 3, 0.8); sakura(k, 84, 0, 152, 4, 0.8);
}

/** `start`: where along the start street the line is, or null for a race that begins somewhere else. `back`: the words are for those who run the other way. */
export function park(k: TrackKit, start: number | null = LINE_Z, o: { back?: boolean } = {}): void { behindTheWall(k); verge(k); playground(k); streets(k, start, o.back); markings(k, o.back); seafront(k, o.back); }
