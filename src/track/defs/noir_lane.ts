// Raining Cats, part 5: Gutter Lane, the lowest street of the city. Two laps long it is the way to go: down past the fish market, under the goods line and up again. Then it is the way the water goes.
import type { FloodData, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { ASH, COAL, gloss, INK, lamp, matte, PALE, SILVER, SLATE, STEEL, TAXI, thin, WHITE, wood } from './noir_look.ts';
import { beside, drowned, LANE, TOP } from './noir_plan.ts';
import { barrier, cliff, house, lampPost, row, shop, street, stream } from './noir_town.ts';

const P = LANE.pts, at = (tag: string): V3 => LANE.at(tag);

/** `back` = the race comes the other way, and part of the time on top of the water: the lamps stand close to the houses, the bridge is `lift` higher, and nothing says where the forward race would have to go. */
export function lane(k: TrackKit, o: { back?: boolean; lift?: number } = {}): void {
  street(k, P, { w: 14, mat: 'lane', lift: 0.075 }); cliff(k, P, -1, 14, { low: -6, high: 44 });
  // the left side: the wall of the warehouses; past the market it runs straight on and leaves the bend to the sheds
  const down = LANE.part('mouth', 'market').slice(13), on = LANE.part('fish', 'rise'), up = LANE.part('rise', 'top'), [mx, my, mz] = at('market'), [fx, , fz] = at('fish'); cliff(k, down, 1, 14, { low: -6, high: 40 }); barrier(k, [mx + 1, mz + 14], [fx - 1, fz + 14], my - 4, my + 44, 1); cliff(k, on, 1, 14, { low: -6, high: 44 });
  row(k, LANE.part('mouth', 'low').slice(6), -1, 14.4, { every: 7, base: -14, min: 42, max: 52 }); row(k, LANE.part('low', 'rise'), -1, 14.5, { base: -13, min: 36, max: 50 }); row(k, up.slice(0, 26), -1, 14.5, { base: -13, min: 38, max: 50 });
  const lamps = o.back ? -13.8 : -10.4; market(k, o.back); arch(k, o.lift ?? 0, o.back);
  // the far end: up to the alley, past the way that comes from the water
  const x = TOP[0], y = TOP[1]; cliff(k, up.slice(0, 12), 1, 14, { low: -4, high: 46 }); row(k, up.slice(0, 13), 1, 14.6, { every: 6, base: -12, min: 40, max: 52 });
  k.box(32, 1.6, o.back ? 37 : 44, { mat: 'paving', at: [x, y - 1.64, TOP[2] + (o.back ? 17.5 : 21)], id: 0.2, world: true });
  for (const q of beside(LANE.part('low', 'fish'), lamps, 11, 4)) lampPost(k, [q.at[0], q.at[1] - 0.1, q.at[2]], q.yaw + 90); for (const q of beside(LANE.part('arch', 'top'), lamps, 11, 8)) lampPost(k, [q.at[0], q.at[1] - 0.1, q.at[2]], q.yaw + 90);
  // where the two roads meet at the top, one looks at a wall: it says which way
  if (!o.back) k.group({ at: [x - 10.9, y + 1.6, TOP[2] + 33], rot: 90, scale: 1.2 }, () => { k.deco(() => { k.box(27, 11.4, 0.7, matte(INK, [0, 3, -0.3])); for (const h of [2.7, 14.2]) k.box(28, 0.5, 1.1, gloss(STEEL, [0, h, -0.2])); }); for (let i = 0; i < 4; i++) k.sign({ at: [-9.6 + i * 6.4, 5.6, 0.12], size: [5.8, 3.4], icon: 'chevrons', fg: i % 2 ? TAXI : '#a87a00', glow: 1 }); k.sign({ at: [0, 11, 0.12], size: [25, 3.4], text: 'ALL ROOFS', font: 'display', fg: WHITE, glow: 1.3 }); k.sign({ at: [0, 8.2, 0.12], size: [16, 1.2], text: 'no lift. no wings. claws', font: 'hand', fg: PALE }); });
  if (!o.back) { stream(k, LANE.part('low', 'rise'), 0, 2.4); stream(k, up.slice(0, 19), 4.4, 2); stream(k, up.slice(0, 19), -4.4, 2); }
  const fronts = beside(LANE.part('arch', 'rise'), -13.9, 6, 4); ([['HOTEL ESPLANADE', 'no view'], ['CELLAR JAZZ', 'mind the step'], ['BOILER ROOM', 'warm!']] as const).forEach(([name, sub], i) => { const q = fronts[i]; if (q) shop(k, q.at, q.yaw + 90, { name, sub }); });
}

/** The fish market in the inside of the bend: in the dry it is quicker round; when the gutters run, one goes over the roofs. */
export const SHED = { z: 59, x0: 126, x1: 62, top: 3.6 } as const;
function market(k: TrackKit, back = false): void {
  const [, y] = at('market'), { x0, x1, z, top } = SHED, n = 4, w = (x0 - x1) / n; k.group({ at: [0, y, 0] }, () => {
    for (let i = 0; i < n; i++) { const x = x0 - w * (i + 0.5); k.box(w - 0.4, 0.5, 16, { mat: 'deck', at: [x, top - 0.5, z + 6.5], surf: 'road' }); k.blocker(w - 0.6, top - 0.5, 14.4, { at: [x, 0, z + 6.5] }); // right up to the houses: there was a crack behind them once, and cats find cracks
      k.deco(() => { for (const q of [-1, 1]) k.box(0.5, top - 0.1, 0.5, matte(INK, [x + q * (w / 2 - 0.6), 0, z - 1])); k.cloth([x - w / 2 + 0.3, top - 0.3, z - 1.5], [x + w / 2 - 0.3, top - 0.3, z - 1.5], [x + w / 2 - 0.3, top - 1.7, z - 3.4], [x - w / 2 + 0.3, top - 1.7, z - 3.4], thin(i % 2 ? SILVER : SLATE, undefined, { sag: 0.1, wave: 0.12, seg: 6 })); k.box(w - 2.4, 1.3, 2.4, wood(ASH, [x, 0, z - 0.4])); k.box(w - 3, 0.3, 2, matte(WHITE, [x, 1.3, z - 0.4])); for (let j = 0; j < 7; j++) k.ball(0.42, gloss(j % 2 ? SILVER : STEEL, [x - 5 + j * 1.6, 1.75, z - 0.4 + (j % 3 - 1) * 0.5], { seg: 7, scale: [1.7, 0.45, 0.6] })); k.box(w - 3, 0.35, 0.5, lamp('#fff1cf', [x, top - 1, z + 0.4])); }); }
    k.wedge(15, top, 11, { mat: 'planks', tint: WHITE, at: [x0 + 5.5, 0, z + 7], rot: -90 }); k.wedge(15, top, 13, { mat: 'planks', tint: SILVER, at: [x1 - 6.5, 0, z + 7], rot: 90 });
    if (back) k.group({ at: [x1 - 6.5, top / 2, z + 4], rot: [0, 0, 15.5] }, () => k.deco(() => { for (const i of [-1.4, 0, 1.4]) for (const q of [-1, 1]) k.box(4.6, 0.06, 1, matte(TAXI, [i * 2.8, 0.06, q * 1.45], { rot: [0, q * 40, 0] })); })); // from this side it looks like a wall until one is told
    // empty crates at the back keep the way over the roofs near the road: too far from it, a cat counts as lost
    const crate = (x: number, zz: number, h: number, i: number): void => { for (let j = 0; j < 1 + ((i * 7) % 3 > 1 ? 1 : 0); j++) { k.box(2.3, 1.9, 2.1, wood(i % 3 ? ASH : SILVER, [x + j * 0.2, h + j * 1.92, zz], { rot: ((i * 37) % 13) - 6 })); k.box(2.45, 0.3, 2.25, wood(STEEL, [x + j * 0.2, h + j * 1.92 + 0.8, zz], { rot: ((i * 37) % 13) - 6 })); } };
    k.deco(() => { for (let i = 0; i < 25; i++) crate(x0 - 1.6 - i * 2.56, z + 12.6, top, i); for (let i = 0; i < 4; i++) crate(x0 + 1.6 + i * 2.5, z + 12.7 + i * 0.4, top * (1 - (i + 0.4) / 4.4), i + 2); for (let i = 0; i < 4; i++) crate(x1 - 1.8 - i * 2.6, z + 12.7, top * (1 - (i + 0.6) / 5), i + 5); });
  });
  barrier(k, [x0 + 11.4, z + 14.6], [x0, z + 11.6], y - 1, y + 44, 0.6); barrier(k, [x0, z + 11.6], [x1 - 13, z + 11.6], y - 1, y + 44, 0.6); barrier(k, [x1 - 13, z + 11.6], [x1 - 17, z + 14], y - 1, y + 44, 0.6);
  (['COD', 'HADDOCK', 'RED HERRING', 'WITNESSES']).forEach((text, i) => k.sign({ at: [x0 - w * (i + 0.5), y + 4.5, z - 1.4], rot: 180, size: [w - 3, 1.8], text, font: 'serif', fg: PALE, bg: INK, border: STEEL })); k.sign({ at: [(x0 + x1) / 2, y + 12, z + 13.2], rot: 180, size: [44, 5], text: 'FISH MARKET', font: 'serif', fg: PALE, glow: 0.9 });
  for (let i = 0; i < 4; i++) house(k, [120 - i * 17, y - 3, z + 14.4], 180, { w: 17.4, h: 26, d: 12, mat: 'ashlar', crown: 3 });
}

/** The goods line runs over the lane, and over the harbour. Whatever it carries, it carries it late. */
function arch(k: TrackKit, lift: number, back = false): void {
  const [x, y] = at('arch'), X = x - 8, z0 = 40, z1 = 88, top = y + 13 + lift; k.group({ at: [X, 0, 0] }, () => {
    k.box(13, 3.4, z1 - z0, { mat: 'ashlar', at: [0, top - 3.4, (z0 + z1) / 2], surf: 'slick' }); for (const z of [43.4, 74.8]) k.box(13.6, 13 + lift, 4, { mat: 'ashlar', at: [0, y - 2, z], surf: 'slick' }); k.deco(() => { for (const q of [-6.6, 6.6]) { k.box(0.8, 1.6, z1 - z0, matte(SLATE, [q, top, (z0 + z1) / 2])); const n = 11; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; k.box(i % 2 ? 0.7 : 0.9, 1.7, 3.3, matte(i % 2 ? STEEL : SLATE, [q, top - 7.6 + Math.sin(a) * 5.4, 59 + Math.cos(a) * 14])); } } });
  });
  k.sign({ at: [X + (back ? -7.1 : 7.1), top - 0.6, 59], rot: back ? -90 : 90, size: [20, 1.7], text: back ? 'HIGHER BRIDGE. WE LEARNED.' : 'LOW BRIDGE. HIGH TIDE SOON.', font: 'serif', fg: PALE, bg: INK }); for (const z of [52, 66]) k.light([X, y + 7 + lift, z], '#fff2dc', { intensity: 1.2, radius: 20 }); k.deco(() => { for (const z of [52, 59, 66]) k.ball(0.8, lamp('#fff8e6', [X, y + 8.9 + lift, z], { seg: 8 })); });
}

/** The wave of the last lap: it comes in through the gate and drives whoever is still down here up to the alley. What it brings along carries. */
export function wave(k: TrackKit): FloodData {
  const path = LANE.part('mouth', 'top').slice(17, -9).filter((_, i) => i % 3 === 0).map((q): V3 => q.p);
  F.water(k, 'lane-water', { at: [30, 58], size: [380, 32], level: drowned, mat: 'water' }); // whoever is still down here then splashes, and comes up on the floats outside
  return F.flood(k, 'wave', { along: path, half: 9.5, start: 2.4, depth: 3, speed: 21, mat: 'water', foam: 'foam', n: 7, gap: 30, seat: 1.3, float: (i) => driftwood(k, i) });
}
/** Things that float and can be sat on, about 4 across, waterline at 0: an armchair, a bathtub, a double bass, a crate, a hot dog cart, a door. */
export function driftwood(k: TrackKit, i: number): void {
  const n = i % 6; if (n === 0) { k.box(4, 1.2, 4, matte(STEEL, [0, -0.3, 0], { round: 0.4 })); k.deco(() => { k.box(4, 3, 1, matte(SLATE, [0, 0.4, -1.8], { round: 0.4 })); for (const q of [-1.9, 1.9]) k.box(0.9, 1.5, 4, matte(SLATE, [q, 0.4, 0], { round: 0.35 })); }); }
  else if (n === 1) { k.box(2.8, 0.6, 5.4, gloss(WHITE, [0, 0, 0], { round: 0.2 })); k.deco(() => { k.lathe([[0.9, -0.9], [1.5, -0.6], [1.75, 0.9], [1.95, 1.05], [1.7, 1], [1.4, 0]], gloss(WHITE, undefined, { sides: 16, scale: [1, 1, 1.65] })); k.tube([[0, 0.8, 2.7], [0, 2, 2.9], [0, 2.1, 2.3]], 0.14, gloss(SILVER, undefined, { sides: 6 })); }); }
  else if (n === 2) { k.box(3.2, 0.9, 5, matte(COAL, [0, 0, 0], { round: 0.4 })); k.deco(() => { k.ball(1.9, gloss('#4a4d57', [0, 0.3, -1.2], { seg: 12, scale: [1, 0.45, 1.1] })); k.ball(1.4, gloss('#4a4d57', [0, 0.3, 1.2], { seg: 12, scale: [1, 0.5, 1.1] })); k.box(0.5, 0.3, 5, gloss(INK, [0, 1, 3.6])); for (const q of [-0.2, 0, 0.2]) k.box(0.05, 0.05, 7, gloss(PALE, [q, 1.35, 1.6])); k.ball(0.5, gloss(INK, [0, 1.1, 6.2], { seg: 8 })); }); }
  else if (n === 3) { k.box(4, 1.5, 4, wood(SILVER, [0, -0.6, 0])); k.deco(() => { for (const q of [-1.7, 1.7]) k.box(0.5, 1.6, 4.2, wood(ASH, [q, -0.6, 0])); }); }
  else if (n === 4) { k.box(3.4, 1.6, 5, gloss(PALE, [0, -0.6, 0], { round: 0.25 })); k.deco(() => { k.cyl(0.14, 3.6, gloss(STEEL, [0, 0.9, -1.8], { sides: 6 })); k.cone(2.6, 1.2, thin(SILVER, [0, 4.2, -1.8], { sides: 8 })); }); }
  else { k.box(3.4, 0.7, 6, wood(PALE, [0, -0.2, 0])); k.deco(() => { for (const z of [-1.6, 1.4]) k.box(2.3, 0.1, 2.2, wood(ASH, [0, 0.5, z])); k.ball(0.25, gloss(SILVER, [1.2, 0.7, 0.1], { seg: 6 })); }); }
}
