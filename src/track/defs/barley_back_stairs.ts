// MIST OPPORTUNITY, part 5: up and down through the hay. The stairs of bales where the front has its leap, and the dive through the barn.
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BARN, beside, flat, from, KNOLL, TERRACES } from './barley_plan.ts';
import { CHUTE, JETTY, LEDGE, lie, onStairs, PORCH, STAIRS, YAW } from './barley_back_plan.ts';

const CREAM: Hex = '#fff3dc', RED: Hex = '#a8473c', TIMBER: Hex = '#8a6248';

/** The barley of the front, cut, pressed and stacked: three steps of twelve, and before each of them a mattress. Whoever misses it has claws. */
export function stairs(k: TrackKit): void {
  const { faces, tops, half, pad, long } = STAIRS, ends = [faces[1], faces[2], faces[2] + 7], foot = [-2, -2, 18];
  for (const i of [0, 1, 2]) {
    const y = tops[i] + (i > 1 ? 0.2 : 0), len = ends[i] - faces[i]; k.box(2 * half, y - foot[i], len, { mat: 'stack', at: onStairs(faces[i] + len / 2, 0, foot[i]), rot: YAW });
    // the mattress: as wide as the road, so that nobody has to look for it
    const base = i ? tops[i - 1] : 3, at = onStairs(faces[i] - pad + long / 2, 0, base - (i ? 0.02 : 0.5)); k.group({ at, rot: [i ? 0 : -3.4, YAW, 0] }, () => {
      k.box(15, 0.7, long, { mat: 'mattress', round: 0.3, surf: { type: 'bounce', power: 39, foot: 'cloth' } }); for (const s of [-1, 1]) { k.box(0.7, 1.1, long + 0.8, flat('#fff2c9', [s * 7.9, 0, 0], { solid: false })); k.ball(0.6, { mat: 'lamp', tint: '#ffd27a', at: [s * 7.9, 1.6, -long / 2], seg: 8, solid: false }); k.ball(0.6, { mat: 'lamp', tint: '#ffd27a', at: [s * 7.9, 1.6, long / 2], seg: 8, solid: false }); }
    });
    k.sign({ at: onStairs(faces[i] - 0.12, 0, base + 6.6), rot: YAW + 180, size: [5.4, 5.4], icon: 'arrowU', fg: '#ffffff', bg: '#ff7d9c', border: '#fff2c9', shape: 'round' });
    if (i < 2) for (const s of [-1, 1]) {
      for (let q = faces[i] + 1.8, n = 0; q < ends[i] - 1; q += 4.7, n++) { if ((n + i + (s > 0 ? 1 : 0)) % 3) k.place('block', { at: onStairs(q, s * (half - 1.3), tops[i]), rot: YAW + 90 + 5 * Math.sin(q * 3), scale: 1.2, solid: false }); else k.place('bale', { at: onStairs(q, s * (half - 1.5), tops[i]), rot: YAW, scale: 0.74, solid: false }); }
      k.blocker(0.6, 15, ends[i] - faces[i], { at: onStairs((faces[i] + ends[i]) / 2, s * (half - 0.4), tops[i]), rot: YAW });
    }
    for (const s of [-1, 1]) { const p = onStairs(faces[i] + 0.8, s * (half - 1.2), tops[i]); k.cyl(0.18, 3.4, flat(TIMBER, p, { sides: 5, solid: false })); k.ball(0.62, { mat: 'lamp', tint: '#ffc25a', at: [p[0], p[1] + 3.7, p[2]], seg: 8, solid: false }); }
  }
  k.cyl(9.3, 17.6, { mat: 'stone', at: [KNOLL.at[0], 13, KNOLL.at[1]], sides: 12, flat: true }); // the cutting takes the ground from under the windmill, so it stands on a wall
  const s: V3 = onStairs(-13, -16, 0); s[1] = lie(s[0], s[2]); k.group({ at: s, rot: YAW + 168 }, () => { for (const x of [-2.6, 2.6]) k.cyl(0.22, 5.4, flat(TIMBER, [x, -0.6, 0], { sides: 6 })); k.sign({ at: [0, 3.9, 0.3], size: [7.6, 2.6], text: 'LAST YEAR\'S BARLEY.\nBOUNCY.', fg: '#5a3a2c', bg: '#f7dba6', border: '#5a3a2c', double: true }); });
}

/** What the hop pickers have nailed together: a jetty at the end of their road, a longer porch, and a board wherever one road is a little higher than the next. */
export function boards(k: TrackKit, low: Road): void {
  const guard = (at: readonly V3[], up = 13): void => { const p = at.map((q) => ({ p: q })); for (const [a, b] of [[-3, up], [up, -3]]) k.sweep(p, [[0, a], [0, b]], { mat: 'hedge', only: 'collision', surf: 'slick' }); };
  { const p = [...[50, 42, 34].map((s) => beside(low, s, 10.8)[0]), onStairs(-10, -12.4)].map(([x, , z]): { p: V3 } => ({ p: [x, lie(x, z), z] })); guard(p.map((q) => q.p)); const mouth = [onStairs(-20, 15), onStairs(-10, 12.4)].map(([x, , z]): { p: V3 } => ({ p: [x, lie(x, z), z] })); guard([onStairs(-20, 15, 2.6), onStairs(-10, 12.4, 2.6)], 20);
    for (const s of [-1, 1]) guard(([[-10, 12.4], [-4, 10.2], [STAIRS.faces[0] + 1, 10.2]] as const).map(([q, o]) => onStairs(q, s * o, 2.6)), 20); for (const l of [p, mouth]) k.sweep(l, [[-1.2, -2.6], [-1, 2], [-0.5, 2.7], [0.5, 2.7], [1, 2], [1.2, -2.6]], { mat: 'hedge', caps: true, solid: false }); } // hedges on both sides of the last bend: outside for whoever comes over the sheep, who comes fast, inside for whoever cuts it and would end between the bales and the windmill
  k.blocker(1.4, 32, 28, { at: [176.8, 44, 26] }); k.blocker(1.4, 32, 24, { at: [183, 38, 50.8] }); k.blocker(1.4, 32, 23, { at: [191.8, 28, 72.4] }); // from the terraces one looks right down on the roofs, and that is all one does
  k.blocker(24, 1, 27, { at: [116, 13, 76], surf: 'kill' }); // whoever leaps for the flags and misses them would land between barn and brook, where nothing leads out
  const lay = (p: V3[], w: number): void => { k.road(p.map((q) => ({ p: q, w })), { mat: 'wood', side: 'wood', thick: 0.7 }); }; lay(LEDGE, 4.2); for (const [x, y, z] of LEDGE.slice(0, 3)) for (const s of [-1, 1]) k.box(0.7, y - 30.6, 0.7, { mat: 'wood', at: [x + s * 3.4, 30, z + 0.6], solid: false }); k.road(CHUTE.map((q) => ({ p: q, w: 3.8 })), { mat: 'straw', side: 'wood', thick: 0.7 }); lay([[186, 28.9, 98.6], JETTY[0], JETTY[1]], 7);
  const { at, yaw, len, porch, half, top, floor } = BARN, L = (x: number, y: number, z: number): V3 => from(at, yaw, z, -x, y); k.boostPad([187.4, TERRACES[2].y + 0.05, 29], 17, { w: 5, l: 5, power: 0.9 }); k.boostPad([198.4, TERRACES[1].y + 0.05, 56], 20, { w: 5, l: 5, power: 0.7 }); k.box(2 * half - 6, 0.7, PORCH + 0.3, { mat: 'wood', at: L(0, top - floor - 0.76, len + 0.86 + porch + PORCH / 2 - 0.15), rot: yaw });
  for (const s of [-1, 1]) { const p = L(s * 8.4, top - floor, len + porch + PORCH + 0.4); k.cyl(0.2, 4, flat(TIMBER, p, { sides: 6, solid: false })); k.ball(0.62, { mat: 'lamp', tint: '#ffd27a', at: [p[0], p[1] + 4.3, p[2]], seg: 8, solid: false }); const q = from([JETTY[1][0], JETTY[1][1], JETTY[1][2]], 252.6, -0.6, s * 6.4); k.cyl(0.3, 14.4, { mat: 'wood', at: [q[0], q[1] - 4, q[2]], sides: 7, solid: false }); k.ball(0.62, { mat: 'lamp', tint: '#ffd27a', at: [q[0], q[1] + 3.4, q[2] + 0.5], seg: 8, solid: false }); }
  k.sign({ at: from([JETTY[1][0], JETTY[1][1], JETTY[1][2]], 252.6, -0.6, 0, 9.2), rot: 72.6, size: [12.6, 2.4], text: 'CATS THIS WAY', fg: RED, bg: CREAM, border: RED, double: true }); // the other deck in that bend says HAY ONLY
}

/** Inside the barn: hay to dive into, and what whoever put up the signs has to say about it now. */
export function dive(k: TrackKit): void {
  const { at, yaw, len, half, top, floor } = BARN, up = top - floor, L = (x: number, y: number, z: number): V3 => from(at, yaw, z, -x, y);
  k.sign({ at: L(0, up + 6.6, len + 1.24), rot: yaw, size: [13, 2.6], text: 'NO JUMPING INTO THE HAY', fg: RED, bg: CREAM, border: RED }); k.sign({ at: L(0, 15.6, -0.52), rot: yaw, size: [12, 2.4], text: 'WHY DO I PUT UP SIGNS', fg: CREAM, bg: RED, border: CREAM });
  // boards over the outside of the net: whoever fell short of the porch climbed up it as far as the underside of the porch, and hung there
  k.box(2 * half - 2.6, up + 0.2, 0.3, { mat: 'planks', at: L(0, -1, len + 1.08), rot: yaw, surf: 'slick' }); k.sign({ at: L(1.6, 5.2, len + 1.27), rot: yaw, size: [9.6, 3.2], text: 'THE HAY IS\nUPSTAIRS', fg: RED, bg: CREAM, border: RED }); k.sign({ at: L(-5.2, 5.2, len + 1.27), rot: yaw, size: [3.2, 3.2], icon: 'arrowR', fg: CREAM, bg: RED, border: CREAM });
  k.deco(() => k.group({ at, rot: yaw }, () => { for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = 3.4 + i * 1.5; k.ball(1, { mat: 'straw', at: [s * (half - 2.2 + 0.5 * Math.sin(i * 2.3)), 0.2, z], scale: [2.6, 1.7 + 0.6 * Math.sin(i * 1.9), 2.2], seg: 8, id: 0.86 }); } }));
  k.box(15, 0.12, 14, { mat: 'straw', at: L(0, 0.02, 14), rot: yaw, only: 'visual' }); k.boostPad(L(0, 0.05, 2.4), yaw + 180, { w: 8, l: 5, power: 0.9 });
}
