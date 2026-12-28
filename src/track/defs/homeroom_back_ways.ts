// LAST BELL, part 3: the other ways, in the order one meets them, and the big one that only goes off on the last lap.
import type { RouteNode, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { BARGE, FLIGHT, POWER } from './homeroom_back_plan.ts';
import { STEPS_X, TERRACES } from './homeroom_hill.ts';
import { arc, flat, INK, net, RED, TEAL, WHITE, Y, YELLOW } from './homeroom_plan.ts';
import { JETTY, WIRE } from './homeroom_river.ts';
import { SUSHI } from './homeroom_shops.ts';
import { WALL, WALL_H, wallTop } from './homeroom_ways.ts';

const rail = (points: V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true })), U = 0.06, H = Y.hill, F2 = Y.upper, R = Y.roof;

/** Somebody has tied the power line down beside the vending machine, so that it does not blow away. */
function power(k: TrackKit): void {
  k.rail(POWER, { r: 0.18, mat: 'steel', tint: '#ffd84a' }); k.box(2.2, 1, 2.2, { mat: 'hazard', at: [49.4, 0, 96] });
  k.deco(() => { for (const [x, y, z, side, y0] of [[58.8, 49, -32, 5, 0], [53.4, 22.4, 37, 2.6, 0], [51.8, 65.8, -83, 5, R]] as const) { const h = y - y0; for (const q of [-1, 1]) k.tube([[x + side + q * 2.6, y0, z], [x + side + q * 0.7, y + 3.4, z]], 0.42, { mat: 'steel', tint: '#9aa3c0', sides: 5, straight: true, step: 20 }); for (let j = 1; j < h / 9; j++) { const f = (j * 9) / h; k.box(5.2 - 3.6 * f, 0.4, 0.4, { mat: 'steel', tint: '#9aa3c0', at: [x + side, y0 + j * 9, z] }); } k.box(side + 4, 0.45, 0.45, { mat: 'steel', tint: '#9aa3c0', at: [x + side / 2, y + 2.4, z] }); k.box(0.2, 2.4, 0.2, flat(INK, [x, y + 0.1, z])); for (const q of [-1, 1]) k.cone(0.8, 1.6, flat(YELLOW, [x + side + q * 1.1, y + 3.2, z], { sides: 5 })); } });
  const L = POWER; k.alt('power', { from: 'land', to: 'top', weight: 0.3, skill: 0.5 }, [{ p: [46, U, 108], w: 4, jump: 'tap' }, ...rail(L.slice(1, -1)), { p: L[L.length - 1], w: 2, air: true }]);
}

/** Straight through the hole, past the one with the toast, and the Fan Club does the rest. */
function drop(k: TrackKit): void {
  k.zone('cannon', [-52.5, F2 + 8, -116], [17, 16, 14], { path: [[-46, F2 + 3, -121], [-38, F2 + 2.4, -127], [-28, F2 + 0.4, -130]], power: 1.3 });
  k.zone('cannon', [-55, F2 + 2.2, -106.5], [37, 4.4, 33], { path: [[-50, F2 + 5, -118], [-40, F2 + 3, -127], [-28, F2 + 0.4, -130]], power: 1.3 }); // and for whoever comes down beside the slide: from the floor in there one saw no way out
  k.alt('drop', { from: 'hole', to: 'corridor', weight: 0.25, skill: 0.3 }, [{ p: [-20, R + U, -110], w: 4 }, { p: [-33.4, R + U, -113.6], w: 4, air: true }, { p: [-51, 52, -115.4], w: 5, air: true }, { p: [-38, F2 + 2.4, -127], w: 4, air: true }, { p: [-28, F2, -130], w: 5 }]);
}

/** Forty years of trousers have polished it. */
export const BANISTER: V3[] = [[11, 40.1, -102.6], [5, 40.2, -102.8], [-2, 37.9, -103], [-17, 33.3, -103.2], [-32, 28.7, -103.2], [-44, 27.4, -103], [-60, 27.4, -102.8], [-76, 27.4, -102.4], [-88, 27.4, -101.8]];
function banister(k: TrackKit): void {
  k.rail(BANISTER, { r: 0.3, mat: 'gloss', tint: '#ffb84a' }); k.deco(() => { for (const [x, y, z] of BANISTER) { const low = x > 9 ? F2 : x < -32 ? H : H + (13 * (x + 32)) / 42; if (y - low > 0.5 && x !== 5) k.cyl(0.16, y - low, flat(WHITE, [x, low, z], { sides: 6 })); } });
  k.alt('banister', { from: 'landing', to: 'gate', weight: 0.35, skill: 0.4 }, [{ p: [18, F2, -130], w: 5 }, ...arc([17, -114.8], 14, 150, 20, F2, F2, 3).map((p): RouteNode => ({ p, w: 4.4, slow: 0.88 })), { p: [17.4, F2, -102], w: 3.4, jump: 'tap' }, ...rail(BANISTER.slice(1, -1)), { p: BANISTER[BANISTER.length - 1], w: 2, air: true }, { p: [-97, H + 0.05, -100.4], w: 5 }]); k.boostPad([-107.4, H + 0.06, -99.6], -90, { w: 5, l: 5 });
}

/** Out over the hedge and down the garden steps: they were too steep this morning, and they still are. */
function hedge(k: TrackKit): void {
  const z = -109.6; k.box(12.9, 3.2, 1.8, { mat: 'hedge', at: [STEPS_X, H, z], surf: 'road' }); k.sign({ at: [STEPS_X, H + 5.4, z + 0.4], size: [9, 3], text: 'NOT AN EXIT', fg: WHITE, bg: RED, border: WHITE }); k.deco(() => { for (const q of [-1, 1]) k.cyl(0.22, 5, flat(INK, [STEPS_X + q * 3.6, H, z], { sides: 6 })); });
  k.box(0.8, 7, 14, { mat: 'hedge', at: [STEPS_X - 7, H, -113], surf: 'slick' }); // whoever leaps too far still comes down on the steps
  const t = TERRACES, step = (i: number): RouteNode[] => [{ p: [STEPS_X, t[i][1], t[i][0] + 1.4], w: 4.4, air: true }, { p: [STEPS_X, i ? t[i - 1][1] : 5.6, i ? t[i][0] - 9 : -171], w: 4.4 }];
  // whoever comes down too fast ends in something soft instead of the river
  k.box(20, 5.8, 2.2, { mat: 'hedge', at: [STEPS_X, 2.6, -188.4], rot: 2, surf: 'slick' }); k.blocker(19, 4.6, 1.2, { at: [STEPS_X, 3, -188.4], rot: 2, surf: 'kill' }); net(k, [[STEPS_X - 9.8, 8.2, -188.06], [STEPS_X + 9.8, 8.2, -188.74]], 5);
  k.alt('hedge', { from: 'door', to: 'foot', weight: 0.35, skill: 0.4 }, [{ p: [-86, H, -98], w: 5 }, { p: [-96, H, -101.6], w: 4.4, slow: 0.85, jump: 'hold' }, { p: [STEPS_X, H, -116], w: 4.4 }, ...step(3), ...step(2), ...step(1), ...step(0)]);
}

/** A picnic parasol, upside down. From there it is one hop to the wire of the tram. */
function wire(k: TrackKit): void {
  const at: V3 = [-81, 4.4, -172.6]; k.bouncePad(at, { r: 2.6, power: 41 }); // at the very edge: nobody wants to land on it by accident
  const W2 = [...WIRE].reverse();
  k.alt('wire', { from: 'foot', to: 'station', weight: 0.35, skill: 0.55 }, [{ p: [-90, 4.8, -175.2], w: 3 }, { p: [at[0], at[1] + 0.6, at[2]], w: 2.2, air: true }, { p: [-47, 16, -166.6], w: 2, rail: true }, ...rail(W2.slice(2, -1)), { p: W2[W2.length - 1], w: 2, air: true }, { p: [74.4, U, -100], w: 3 }]);
}

function jetty(k: TrackKit): void {
  const p = [...JETTY.points].reverse(); k.alt('jetty', { from: 'foot', to: 'bend', weight: 0.25, skill: 0, when: 'early' /* later there is a barge in front of it */ }, [{ p: [-82, 3.9, -185], w: 4.4 }, { p: [-72, 0.1, -195.4], w: 3.4 }, ...p.map((q) => ({ p: [q[0], JETTY.y, q[2]] as V3, w: 3.4 })), { p: [36, 3.06, -182], w: 5 }]); k.road([[-89, 4.3, -185], [-84, 2.8, -187.4], [-78, 0.5, -192], [-71, -0.1, -196.6], [-62, JETTY.y + 0.05, -200.8]].map((q) => ({ p: q as V3, w: 5 })), { mat: 'wood', tint: '#e8b884', thick: 0.5 }); k.boostPad([-10, JETTY.y + 0.05, -205.1], 90, { w: 5.6, l: 6 });
  // one comes down at an angle, and fast: a plank on its edge for those who have not turned yet
  for (const [x, z, l, r] of [[-51.9, -208.6, 15, 14.3], [-34, -210.7, 21.4, 1.6]] as const) { k.box(l, 3.4, 0.5, { mat: 'wood', tint: '#e8b884', at: [x, JETTY.y, z], rot: r, surf: 'slick' }); }
}

/** The folding screen at the end of the belt: every fold turns a little further, so that one slides along it instead of running into it. */
const SCREEN = [[62.1, -69], [64.2, -62], [66.2, -55.6], [68.9, -50], [72.6, -45.2]] as const;
function sushi(k: TrackKit): void {
  const { x, belt: [a, b], top } = SUSHI; 
  // whoever comes off the belt too fast is shown out by a folding screen
  SCREEN.slice(1).forEach(([x1, z1], i) => { const [x0, z0] = SCREEN[i], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, rot = (-Math.atan2(dz, dx) * 180) / Math.PI, words = [, 'PAY HERE', 'COME BACK\nHUNGRY'][i];
    k.box(l + 0.2, 6, 0.5, { mat: 'gloss', tint: i % 2 ? '#ffd98a' : '#ff9d7a', at: [mx, 0.1, mz], rot, surf: 'slick' });
    if (words) k.sign({ at: [mx + (0.3 * dz) / l, 3.7, mz - (0.3 * dx) / l], rot: rot + 180, size: [5.6, 2.8], text: words, fg: WHITE, bg: i === 1 ? RED : TEAL, border: WHITE }); });
  k.alt('sushi', { from: 'rails', to: 'shops', weight: 0.3, skill: 0.2 }, [{ p: [82.4, U, -106], w: 4 }, { p: [78.4, U, -99], w: 3.6 }, { p: [73.6, 0.12, -92.4], w: 3 }, { p: [69.2, 0.14, -86], w: 3 }, { p: [66.6, 0.14, b - 2], w: 3 }, { p: [65.7, top, b + 5], w: 2.6 }, { p: [66.8, top, a - 14], w: 2.6, slow: 0.78 }, { p: [68.6, top, a - 6], w: 2, slow: 0.72 }, { p: [71, 0.8, -55.6], w: 2, slow: 0.8 }, { p: [73.4, 0.14, -50.6], w: 2.6 }, { p: [79, U, -42], w: 4 }]);
}

function garden(k: TrackKit): void {
  wallTop(k); const h = WALL_H; k.wedge(6, h, 11.4, { mat: 'hazard', at: [58.3, 0, 12.7], rot: -45, surf: 'ramp' });
  // and a hedge beside it that bends with the road: whoever runs wide slides along it, past the foot of the ramp, and is not caught behind it
  for (const [x, z, w, d, r, h2] of [[61.6, 16, 3, 11, -45, 5], [77.9, 7.2, 7.4, 1.4, 48, 5], [73.4, 10.7, 6.4, 1.4, 25, 5], [68, 11.8, 6.6, 1.4, -2, 5], [96.6, -14, 15.4, 1.4, 51, 4.6] /* this one keeps people out from behind the parked cars */] as const) { k.box(w, h2, d, { mat: 'hedge', at: [x, 0, z], rot: r, surf: 'slick' }); } k.sign({ at: [72.6, 4.6, 11.4], rot: 165, size: [6, 2.6], icon: 'arrowR', fg: WHITE, bg: RED, border: WHITE }); const top = [...WALL].reverse();
  k.alt('walls', { from: 'shops', to: 'home', weight: 0.35, skill: 0.35 }, [{ p: [79, U, -9], w: 6 }, { p: [69, U, 1.6], w: 4 }, { p: [61.6, 0.2, 8.4], w: 2.2 }, { p: [54.4, h, 16.4], w: 1.8, air: true }, ...rail(top.slice(1, -1).map(([x, z]): V3 => [x, h + 0.4, z])), { p: [top[top.length - 1][0], h + 0.4, top[top.length - 1][1]], w: 2, air: true }, { p: [3.4, U, 76], w: 5 }]);
}

/** Seconds into the last lap until the barge has moored. */
const MOORED = 8;
/** The big one. It was meant for eight o'clock. */
function rocket(k: TrackKit): void {
  const { away, here } = BARGE; k.mover('barge', { motion: (t, p, q, c) => { const f = ease(0, MOORED, c.finalT * (c.pace ?? 1)); p.set(away[0] + (here[0] - away[0]) * f, away[1] + 0.12 * Math.sin(t * 1.1) * (1 - f), away[2] + (here[2] - away[2]) * f); const a = (0.5 * (1 - f)) / 2; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => {
    k.box(26, 2.4, 11, { mat: 'wood', tint: '#c98d5c', at: [0, -1, 0] }); k.box(27, 0.5, 12, flat(RED, [0, 0.6, 0])); k.box(25, 0.3, 10, { mat: 'deck', at: [0, 1.18, 0] });
    k.group({ at: [9, 1.4, 0], rot: [0, 0, -52] }, () => { k.cyl(2.6, 13, { mat: 'gloss', tint: RED, sides: 16, solid: false }); k.cone(3.2, 5, { mat: 'gloss', tint: YELLOW, at: [0, 13, 0], sides: 16, solid: false }); for (const y of [2.4, 6.4, 10.4]) k.cyl(2.7, 1.2, { mat: 'gloss', tint: WHITE, at: [0, y, 0], sides: 16, solid: false }); });
    for (const q of [-1, 1]) for (const x of [-10, -3]) { k.cyl(0.2, 6, flat(INK, [x, 1.4, q * 5], { sides: 6, solid: false })); k.ball(1, { mat: 'glow', tint: '#ff9a4a', at: [x, 7.6, q * 5], seg: 10, solid: false }); }
    k.sign({ at: [-3, 0.4, 6.06], size: [16, 1.9], text: 'THE BIG ONE. STAND BACK.', fg: WHITE, bg: RED, border: YELLOW }); k.sign({ at: [-3, 0.4, -6.06], rot: 180, size: [16, 1.9], text: 'THE BIG ONE. STAND BACK.', fg: WHITE, bg: RED, border: YELLOW });
  } });
  const [x, , z] = here; k.zone('cannon', [x + 6, 3.4, z], [12, 9, 13], { path: FLIGHT, power: (c) => 4.1 / (c.pace ?? 1) ** 2.2 /* worth it at every speed */, when: (_t, c) => c.finalT * (c.pace ?? 1) > MOORED }); k.zone('trigger', [x, 3, z], [28, 9, 16], { name: 'sfx:cannon', when: (_t, c) => c.finalT * (c.pace ?? 1) > MOORED });
  k.alt('rocket', { from: 'foot', to: 'shops', weight: 0.6, skill: 0, when: 'final', settle: MOORED + 1 }, [{ p: [-86, 4.2, -184.4], w: 4 }, { p: [-76, 0.2, -195], w: 4 }, { p: [x + 2, Y.river + 1.4, z + 1], w: 4, air: true }, ...FLIGHT.map((p) => ({ p, w: 5, air: true })), { p: [82, U, -62], w: 6 }]);
}

export function ways(k: TrackKit): void { power(k); drop(k); banister(k); hedge(k); wire(k); jetty(k); sushi(k); garden(k); rocket(k); }
