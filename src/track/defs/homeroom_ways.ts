// HOMEROOM STRETCH, part 9: the other ways, from low to high. Garden wall, sushi belt, wire over the blossoms, jetty, forgotten steps, power line.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { STEPS_X, TERRACES } from './homeroom_hill.ts';
import { flat, INK, LAND_X, SCHOOL, WHITE, Y, YELLOW, type XZ } from './homeroom_plan.ts';
import { JETTY, STATION, WIRE } from './homeroom_river.ts';
import { SUSHI } from './homeroom_shops.ts';

/** The wall between the start street and the park: [x, z] along its top. It cuts the corner where breakfast happens. */
export const WALL: XZ[] = [[10.9, 58.6], [13.4, 51.5], [19, 44.5], [28.5, 37.6], [40, 30], [49, 22.8], [54, 17.6]], WALL_H = 4.2;
/** The cable from the roof of the school to the street one lands in. */
export const LINE: V3[] = [[49, Y.roof + 0.3, -101.5], [53.6, Y.roof + 0.5, -94], [56.6, Y.roof - 0.6, -83], [58.6, 58.6, -62], [59, 47.6, -32], [57.4, 36, 4], [53, 25, 38], [47.4, 16.4, 64]];

const rail = (points: V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true }));

/** The wall itself, with the rail along its top. */
export function wallTop(k: TrackKit): void {
  const h = WALL_H; k.sweep(WALL.map(([x, z]) => ({ p: [x, 0, z] as V3 })), [[-0.55, 0], [-0.55, h], [-0.9, h], [-0.9, h + 0.36], [0.9, h + 0.36], [0.9, h], [0.55, h], [0.55, 0]], { mat: 'block' });
  k.rail(WALL.map(([x, z]): V3 => [x, h + 0.4, z]), { r: 0.12, mat: 'gloss', tint: '#8d6fc0' });
}
function garden(k: TrackKit): void {
  const h = WALL_H; wallTop(k); k.wedge(5.6, h, 11.4, { mat: 'hazard', at: [7.9, 0, 65], rot: 156, surf: 'ramp' });
  k.alt('walls', { from: 'line', to: 'shops', weight: 0.35, skill: 0.35 }, [{ p: [0.8, 0.06, 84], w: 4 }, { p: [5.4, 0.06, 70.6], w: 2.4 }, { p: [10.2, h, 60], w: 1.8, air: true }, ...rail(WALL.slice(1, -1).map(([x, z]): V3 => [x, h + 0.4, z])), { p: [54, h + 0.4, 17.6], w: 2, air: true }, { p: [68, 0.06, 3.6], w: 6 }, { p: [79, 0.06, -9], w: 6.5 }]);
}

function sushi(k: TrackKit): void {
  const { x, belt: [a, b], top } = SUSHI; k.alt('sushi', { from: 'shops', to: 'crossing', weight: 0.35, skill: 0.1 }, [{ p: [80, 0.06, -38], w: 4 }, { p: [73.8, 0.14, -47.4], w: 3 }, { p: [68.4, 0.14, -53], w: 3 }, { p: [x, top, a - 4], w: 2.8 }, { p: [x, top, b + 3], w: 2.8 }, { p: [67.4, 0.14, b - 5], w: 3.2, slow: 0.9 }, { p: [71.4, 0.12, b - 12], w: 3, slow: 0.85 }, { p: [80, 0.06, b - 24], w: 3.4 }]);
}

function wire(k: TrackKit): void {
  const { ramp, step } = STATION; k.alt('wire', { from: 'station', to: 'steps', weight: 0.35, skill: 0.55 }, [{ p: [77.4, 0.06, -92], w: 3.5 }, { p: [ramp.x, 0.1, ramp.z], w: 2.2 }, { p: [ramp.x, step, ramp.z - 11.4], w: 2.2, jump: 'tap' }, ...rail(WIRE.slice(1, -1)), { p: WIRE[WIRE.length - 1], w: 2, air: true }, { p: [-76, 11.6, -176.4], w: 4, air: true }, { p: [-88, 5, -179.6], w: 6 }]);
}

function jetty(k: TrackKit): void {
  const p = JETTY.points; k.alt('jetty', { from: 'river', to: 'foot' /* past the place where the hedge steps branch off: nobody has to turn round for them */, weight: 0.25, skill: 0 }, [{ p: [36, 3.06, -181], w: 5 }, { p: [22.6, -0.3, -195.6], w: 4 }, ...p.slice(1).map((q) => ({ p: [q[0], JETTY.y, q[2]] as V3, w: 3.6 })), { p: [JETTY.ring[0], -0.6, JETTY.ring[2]], w: 3.6, air: true }, { p: [-80, 7, -192.6], w: 5, air: true }, { p: [-95, 5, -182], w: 6 }]);
}

function steps(k: TrackKit): void {
  const up = TERRACES.flatMap(([z, y], i): RouteNode[] => [{ p: [STEPS_X, i ? TERRACES[i - 1][1] : 5.6, z - 5.6], w: 4.6, jump: 'hold' }, { p: [STEPS_X, y, z + 2.4], w: 4.6 }]);
  k.alt('hedge', { from: 'steps', to: 'door', weight: 0.35, skill: 0.4 }, [{ p: [-96, 5.1, -174.6], w: 5 }, ...up, { p: [-97.6, Y.hill, -109], w: 4.6 }, { p: [-92, Y.hill, SCHOOL.lane1 - 1.6], w: 5 }]);
  k.sign({ at: [STEPS_X + 9.6, 11.4, -168.2], rot: 180, size: [6, 3], text: 'SHORT WAY\n(steep)', fg: WHITE, bg: '#5a8f62', border: WHITE }); k.cyl(0.25, 5.4, flat(INK, [STEPS_X + 9.6, 4.6, -167.6], { sides: 6 }));
}

function power(k: TrackKit): void {
  k.rail(LINE, { r: 0.16, mat: 'steel', tint: '#6d7698' });
  // pylons that hold it, each with two ears
  k.deco(() => { for (const [i, y0] of [[1, Y.roof], [4, 0], [6, 0]] as const) { const [x, y, z] = LINE[i], h = y - y0, side = i === 4 ? 5 : i > 4 ? 2.4 : 3; for (const q of [-1, 1]) k.tube([[x + side + q * 2.6, y0, z], [x + side + q * 0.7, y + 3.4, z]], 0.42, { mat: 'steel', tint: '#9aa3c0', sides: 5, straight: true, step: 20 }); for (let j = 1; j < h / 9; j++) { const f = (j * 9) / h; k.box(5.2 - 3.6 * f, 0.4, 0.4, { mat: 'steel', tint: '#9aa3c0', at: [x + side, y0 + j * 9, z] }); } k.box(side + 4, 0.45, 0.45, { mat: 'steel', tint: '#9aa3c0', at: [x + side / 2, y + 2.4, z] }); k.box(0.2, 2.4, 0.2, flat(INK, [x, y + 0.1, z])); for (const q of [-1, 1]) k.cone(0.8, 1.6, flat(YELLOW, [x + side + q * 1.1, y + 3.2, z], { sides: 5 })); } });
  const L = LINE; k.alt('power', { from: 'roof', to: 'down', weight: 0.35, skill: 0.5 }, [{ p: [0, 65.06, -108], w: 6 }, { p: [22, 65.06, -110.4], w: 6 }, { p: [34, 65.06, -110.6], w: 5 }, { p: [43.4, 65.06, -107.4], w: 3, jump: 'tap' }, ...rail(L.slice(1, -1)), { p: L[L.length - 1], w: 2, air: true }, { p: [LAND_X + 1, 7, 82], w: 5, air: true }, { p: [LAND_X, 0.06, 92], w: 6.5 }]);
}

export function ways(k: TrackKit): void { garden(k); sushi(k); wire(k); jetty(k); steps(k); power(k); }
