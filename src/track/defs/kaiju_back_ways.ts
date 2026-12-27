// Behind the Scenes, the way round: the main road, and the others: through the studio, along the camera cable, over the tallest house in town, over the cushion in the dock, and on the last lap the roofs and the gap in the sky.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { BRIDGE, DOCK, FINISH, HOLE, HOUSE, PILE, TOWER } from './kaiju_plan.ts';
import { CAMERA, LIP, PIECE, ramp, REST, TOUCH } from './kaiju_back_plan.ts';
import type { Roads } from './kaiju_back_road.ts';
import { cut, dust, hinged, type Since } from './kaiju_fall.ts';
import { roofTop, ROOFS } from './kaiju_ways.ts';

const RAD = Math.PI / 180;
/** The film in reverse: what `woken` starts has lain there all the time, and takes `dur` seconds to stand up again. Pass it to whatever kaiju_fall.ts lets fall. */
export const rewind = (woken: Since, dur: number): Since => (t, c) => { const x = woken(t, c); return x < 0 ? 99 : x > dur ? -1 : dur - x; };

/** The drying dock, with a slipway to run down and a cushion to bounce out of. */
export function dock(k: TrackKit): void {
  const { from, to, floor } = DOCK, x0 = 48, x1 = 68, end = 80, d = from - to;
  k.box(56, 2, d + 2, { mat: 'under', world: true, at: [76, floor - 2, (from + to) / 2] }); for (const x of [x0 - 1, 105]) k.box(2.4, 5.7, d + 1, { mat: 'steel', at: [x, floor, (from + to) / 2] });
  k.wedge(x1 - x0, -floor - 0.1, to - end, { mat: 'under', world: true, at: [(x0 + x1) / 2, floor, (to + end) / 2], rot: 180 });
  for (const z of [88, 99]) { const y = floor + ((to - z) / (to - end)) * -floor; k.boostPad([58, y + 0.02, z], [12, 0, 0], { w: 7, l: 6 }); }
  k.box(37, 5.4, 0.4, { mat: 'sisal', at: [86, floor, from - 0.2] }); // for those who jumped short
  k.bouncePad([58.5, floor, 111], { r: 5, power: 30 });
}

/** The tallest house in town, on its face. Until the last lap it is a road; then somebody calls "Places, please". */
export function tallHouse(k: TrackKit, face: (w: number, h: number, d: number, i: number) => void): void {
  const s = rewind(cut(REST.up), 3.6), lean = Math.atan2(TOWER.thick, PILE.from - TOWER.foot) / RAD, z = [42.3, 34, 25, 16];
  z.forEach((p, i) => { const d = (PILE.from - p) * Math.sin(lean * RAD) - (i % 2) * 0.12, h = [8.6, 9, 9, 9.4][i]; hinged(k, `domino${i}`, { at: [TOWER.x, -0.1, p], yaw: 180, angle: 90 - lean, since: s, delay: 0.2 + i * 0.22, dur: 0.55, build: () => face(12 - i * 0.12, h, d, i) }); });
  hinged(k, 'tower', { at: [TOWER.x, -0.1, TOWER.foot], yaw: 180, angle: 90, since: s, delay: 1.05, dur: 1.3, build: () => { face(TOWER.w, TOWER.h, TOWER.thick, 4); k.boostPad([0, 28, -TOWER.thick - 0.02], [90, 0, 180], { w: 6, l: 7 }); } });
  k.mover('timber-floor', { castShadow: false, motion: (_t, p, q, c) => { q.identity(); p.set(TOWER.x, c.finalT < REST.up ? 0.03 : -900, 0); }, build: () => { k.blocker(TOWER.w, 0.6, TOWER.foot - TOWER.tip, { at: [0, TOWER.thick - 0.7, (TOWER.foot + TOWER.tip) / 2], surf: 'road' }); k.add(G.wedge(TOWER.w, TOWER.thick - 0.1, PILE.from - TOWER.foot, 0), { mat: '', only: 'collision', at: [0, 0, (PILE.from + TOWER.foot) / 2], rot: 180, surf: 'road' }); } });
  // a flat of plywood leans against its hat, so that one can simply run up; it is taken away before the house wakes
  k.mover('flat', { motion: (_t, p, q, c) => { q.identity(); p.set(TOWER.x, c.finalT < 0 ? -0.1 : -0.1 + 70 * F.ease(4.5, 8.5, c.finalT), 0); }, build: () => { k.wedge(12, TOWER.thick + 0.1, 15, { mat: 'wood', at: [0, 0, TOWER.tip - 7.62], surf: 'road' }); k.boostPad([0, TOWER.thick * 0.5 + 0.06, TOWER.tip - 7.4], [-Math.atan2(TOWER.thick + 0.1, 15) / RAD, 0, 0], { w: 6, l: 6 }); } });
  dust(k, 'dust-tower', { at: [TOWER.x, 0, TOWER.tip - 6], since: s, delay: 0.4, size: 4.4, n: 7, spread: [11, 0, 6], life: 3 });
}

/** Three houses beside the line. They lie on their backs for two laps; when the leader begins the last one they get up, and their roofs are a road. */
export function roofs(k: TrackKit, house: (w: number, h: number, d: number, i: number) => void): void {
  ROOFS.forEach(([a0, b, y, z0], i) => { const a = a0 + 5, w = [19, 25, 27][i], z = z0 - [2, 3, 5.8][i]; hinged( /* wide ones: one comes down on them from a long glide, and not always straight */k, `roof${i}`, { at: [(a + b) / 2, -5, z - w / 2], yaw: 180, angle: 84, since: rewind(cut(0.5 + (2 - i) * 0.8), 2.2), dur: 1.9, sway: 0.25, sink: 3, build: () => { k.group({ at: [0, 0, -w / 2], rot: -90 }, () => { house(a - b, y + 5, w, i); roofTop(k, w, a - b, y + 5, i, true); k.boostPad([[-3.5, -5, -7.3][i], y + 5.03, 6], 0, { w: 9, l: 7, power: 1.35 }); /* where they run: nearer the line than the middle is */ }); } }); });
}

/** The cable of the flying camera. */
export function camera(k: TrackKit): void {
  k.mover('camera cable', { solid: false, castShadow: false, motion: (_t, p, q, c) => { q.identity(); p.set(0, c.finalT < 0 ? 0 : 70 * F.ease(4, 9, c.finalT), 0); }, build: () => { k.rail(CAMERA, { mat: 'rope', r: 0.26 }); const e = CAMERA[CAMERA.length - 1]; k.tube([e, [84.4, 7.6, -139], [86.6, 9.4, -136.4]], 0.26, { mat: 'rope', sides: 6, solid: false }); k.box(0.8, 10.4, 0.8, { mat: 'steel', at: [86.8, 0, -136], solid: false }); } });
}
/** The ramp out of the bend. It is let down from the ceiling when the last lap begins. */
export function plywood(k: TrackKit): void {
  k.mover('plywood', { motion: (_t, p, q, c) => { q.identity(); p.set(0, c.finalT < 0 ? -900 : 70 * (1 - F.ease(1, 4.4, c.finalT)), 0); }, build: () => { k.road(ramp, { mat: 'wood', side: 'wood', thick: 0.35, curb: 'kerb', curbH: 0.35, curbW: 0.5 }); for (const s of [-1, 1]) for (let i = 5; i < ramp.length; i++) { const [a, b] = [ramp[i - 1].p, ramp[i].p], d = Math.hypot(b[0] - a[0], b[2] - a[2]), w = ramp[i].w! + 0.7; k.blocker(0.5, 1.6, d, { at: [(a[0] + b[0]) / 2 + (s * w * (b[2] - a[2])) / d, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - (s * w * (b[0] - a[0])) / d], rot: Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD, surf: 'slick' }); } } }); // nobody slips off its edge into the dock
}

export function routes(k: TrackKit, R: Roads): void {
  const n = (x: number, y: number, z: number, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...o });
  const near = (N: RouteNode[], p: V3, tag: string): void => { N.reduce((a, b) => (Math.hypot(b.p[0] - p[0], b.p[1] - p[1], b.p[2] - p[2]) < Math.hypot(a.p[0] - p[0], a.p[1] - p[1], a.p[2] - p[2]) ? b : a)).tag = tag; };
  const Y = R.bay.nodes(12), U = R.rise.nodes(9), S = R.ring.nodes(7), W = R.west.nodes(12), E = R.east.nodes(12), O = R.bowl.nodes(9), T = R.town.nodes(9), i0 = Y.findIndex((q) => q.p[0] < FINISH[0] - 4);
  near(W, [-52, 14, -84], 'line'); near(E, [84, 14, -92], 'cable'); near(E, [66, 14, -89.6], 'boxes'); near(O, [77, 0.4, -133], 'low'); near(T, [76, 0, -86], 'square'); near(T, [76, 0, 78], 'fork'); near(T, [88, 0, 47], 'bend'); near(Y, [71, 0, 164], 'market'); near(Y, [-44, 0, 180], 'home');
  k.main([{ p: FINISH, w: 9 }, ...Y.slice(i0, -1), ...U.slice(1, -1).map((q, i): RouteNode => (i === 0 ? { ...q, tag: 'gate' } : q)), n(BRIDGE.x, 35.9, 33, 8, { jump: 'hold' }), n(-152, 39, PIECE.from + 1.4, 7, { climb: true }), n(-153, 60, PIECE.from - 5, 7), n(PIECE.x, 60, -6, 7), n(-155, 60, PIECE.to + 0.8, 7, { jump: 'hold' }), n(-157, 60, -47, 7),
    ...S.slice(2, -2), n(LIP.x + 0.3, LIP.y + 1.5, -92, 7, { jump: 'hold', tag: 'mast' }), n(-62, 14, -87.4, 7), ...W.filter((q) => q.p[0] > -56 && q.p[0] < HOLE.to - 6), n(HOLE.to - 0.4, 15.2, -74, 7, { jump: 'hold' }), n(HOLE.from + 6, 13.3, -74.6, 7), ...E.filter((q) => q.p[0] > 18).slice(0, -1), ...O.slice(1, -1), ...T.slice(1, -1).filter((q) => q.p[2] < DOCK.to - 9 || q.p[0] > 84), n(DOCK.x, 0, DOCK.to - 1, 8, { jump: 'hold', tag: 'dock' }), n(DOCK.x, 0, DOCK.from + 5, 8), ...Y.filter((q) => q.p[2] > DOCK.from + 9 && q.p[0] > FINISH[0] + 6)]);

  const L = R.floor.nodes(10), C = R.cloth.nodes(10), P = R.planks.nodes(10);
  k.alt('studio', { from: 'gate', to: 'line', weight: 0.45, skill: 0 }, [...L.filter((q) => q.p[0] < -140).slice(0, -1), n(-237.6, 0.1, 146.6, 6), n(-238, 7.5, 131, 5), n(-238, 7.5, 108, 5), ...C.slice(0, -1), ...P.slice(0, -1), n(-163, 34, -61, 7), n(-149, 34, -92, 7), n(-128, 34, -97, 7), n(HOUSE.x0 - 0.8, 34, -94, 7, { air: true }), n(-76, 14, -90, 7)]);
  k.alt('camera', { from: 'boxes', to: 'low', when: 'early', weight: 0.35, skill: 0.4 }, [n(76, 14, -93.6, 4), n(80.6, 14, -93.9, 2.5, { jump: 'tap' }), ...CAMERA.slice(1, -1).map((p) => n(p[0], p[1] + 0.3, p[2], 1.5, { rail: true })), n(79, 0.6, -143, 6)]);
  k.alt('timber', { from: 'square', to: 'fork', when: 'early', weight: 0.4, skill: 0.25 }, [n(70, 0, -70, 6), n(TOWER.x + 0.4, 0, TOWER.tip - 16, 5), n(TOWER.x, 6.9, TOWER.tip + 1, 4.5), n(TOWER.x, 6.9, -20, 4.5), n(TOWER.x, 6.9, 7, 4.5), n(TOWER.x, 3.6, 26, 4.5), n(TOWER.x, 0, 47, 5), n(67, 0, 58, 5)]);
  k.alt('drydock', { from: 'bend', to: 'market', when: 'early', weight: 0.2, skill: 0 }, [n(79.4, 0, 59, 6), n(68.6, 0, 71, 6), n(61, -0.6, 83, 6), n(58, -3.4, 96, 6), n(58.4, -4.9, 111, 4, { air: true }), n(62, 0, 134, 5), n(68, 0, 146, 5)]);
  k.alt('roofs', { from: 'mast', to: 'cable', when: 'final', settle: 4, weight: 0.5, skill: 0.3 }, [n(LIP.x + 0.3, LIP.y + 1.5, -92, 7, { jump: 'hold' }), n(-99, 59, -95, 6, { air: true }), n(-86, 51, -99, 6, { air: true }), n(-75, 37, -102, 6, { air: true }), ...ROOFS.slice().reverse().flatMap(([a, b, y, z], i): RouteNode[] => [i ? n(b + 8, y, z + 1.5, 5) : n(b + 20, y + 0.4, z + 4.4, 5), n(a + 4.2, y, z + 2, 4.5, { jump: 'tap' })]), n(66, 14, -102.6, 5), n(77, 14, -98, 5)]);
  k.alt('gap', { from: 'bend', to: 'home', when: 'final', settle: 5, weight: 0.8, skill: 0 }, [...ramp.slice(1, -1).map((q) => n(q.p[0], q.p[1], q.p[2], 5)), n(23.2, 10.5, 120.9, 5, { jump: 'glide' }), n(TOUCH[0], TOUCH[1], TOUCH[2], 7)]);
}
