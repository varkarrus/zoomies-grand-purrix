// SECOND BREAKFAST, part 11: the other ways. The dumb waiter (from the hall into the kitchen), a string of sausages (over the sacks and the honey), the gully (straight down after a cheese), the tuns (over the pool), and in the last lap the lodger's back.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CAP, flat, GULLY, inKitchen, JELLY, KITCHEN, SAUSAGES, SHAFT, SPINE, STORE, shell } from './second_plan.ts';
import { deckAt, tunAt } from './second_cellar.ts';
import { BRASS, CREAM, INK, lamp, shelves } from './second_parts.ts';
import type { Roads } from './second_road.ts';

/** The flour store behind the hall, and the shaft of the dumb waiter: sacking on the back of it, so that whoever runs in runs up. */
function waiter(k: TrackKit): void { store(k); shaft(k); }
function store(k: TrackKit): void {
  shell(k, STORE.slice(1), { half: 4.6, skin: 2.4, h: 6, vault: 3.4, floor: 'flour', step: 2, mouth: 4, gaps: [['R', -1, 15]] }); k.box(5, 0.5, 15, { mat: 'oak', at: [-27.2, 10.2, -18.3], rot: 41 });
  k.box(5, 0.5, 15, { mat: 'flour', at: [-26, 2.78, -19.3], rot: 41 }); // the threshold: hall and store meet at an angle
  // on the side away from the traffic the mouth is as wide as a barn: a floor, a ceiling and a slanting wall between hall and store
  k.quad([-30.2, 3.44, -25.1], [-41.4, 3.44, -18.4], [-36.4, 4.02, -28.9], [-36.4, 4.02, -28.9], { mat: 'flour' }); k.quad([-30, 10.4, -25], [-36.6, 11.2, -29], [-42.4, 9.4, -19.6], [-42.4, 9.4, -19.6], { mat: 'oak' });
  k.box(3, 9.6, 13, { mat: 'boards', uvRot: 90, tint: 0.92, at: [-39.95, 2.8, -23.55], rot: -21.2, surf: 'slick' }); k.box(3, 10, 2.4, { mat: 'oak', at: [-22.6, 3, -14.6], rot: -65, surf: 'slick' }); // jambs: the shelves have room behind the wall one runs along, and nobody may get in there from the hall
  const store = k.curve(STORE.slice(1).map((p) => ({ p }))); shelves(k, store, 'R', 4.7, { deep: 2.2, levels: [0.3, 3.4], from: 17, to: 44, goods: [['loaf', 0.8], ['eggs', 0.8], ['crock', 0.7]], step: 2.8 }); for (const s of [12, 34, 54]) { const f = store.at(s).pos; lamp(k, [f.x, f.y + 9, f.z], 1.6, { r: 0.9, light: 16 }); }
}
/** The shaft itself. `down`: for those who fall into it out of the kitchen; then the corner beside its door is somebody else's. */
export function shaft(k: TrackKit, down = false): void {
  const { at, yaw, half, deep, top } = SHAFT, h = top - at[1]; k.group({ at, rot: yaw }, () => {
    k.box(2 * half + 2, 0.6, deep + 2, { mat: 'flour', at: [0, -0.62, 0] });
    k.box(2 * half + 2, h - 0.1, 1.4, { mat: down ? 'boards' : 'sack', surf: down ? 'slick' : undefined, at: [0, 0, deep / 2 + 0.7] }); for (const s of [-1, 1]) k.box(1.2, h + 12, deep + 2.6, { mat: 'boards', tint: 0.86, uvRot: 90, at: [s * (half + 0.6), 0, 0.2], surf: 'slick' });
    k.box(2 * half, h + 12 - 8.6, 1.2, { mat: 'boards', tint: 0.86, uvRot: 90, at: [0, 8.6, -deep / 2 - 0.6], surf: 'slick' }); k.box(2 * half + 2.4, 1, deep + 3, { mat: 'boards', at: [0, h + 11.6, 0] });
    k.deco(() => { for (const s of [-1, 1]) { k.box(0.5, h + 10, 0.5, flat(BRASS, [s * (half - 0.5), 0, -deep / 2 + 0.3])); k.cyl(0.12, h + 8, flat(CREAM, [s * 1.6, 3, -deep / 2 + 0.5], { sides: 5 })); } });
    for (const s of [-1, 1]) k.box(8, 12, 2.4, { mat: 'boards', uvRot: 90, at: [s * (half + 5), -0.5, -deep / 2 - 0.55], surf: 'slick' }); // beside its door
    for (const y of [9.6, 16.4]) k.sign({ at: [0, y, deep / 2 - 0.06], rot: 180, size: [4.6, 1.9], text: y < 10 ? 'DISHES ONLY' : 'STILL ONLY DISHES', font: 'hand', fg: INK, bg: CREAM, border: INK });
  });
  if (!down) k.box(4, 12, 12.4, { mat: 'boards', uvRot: 90, at: [-77.9, 3, 5.55], rot: 12.6, surf: 'slick' }); // from the outer wall to the door post: without it there is a corner that keeps whoever takes the bend too wide
  if (!down) k.boostPad(inKitchen([16.4, 0.12, 19]), KITCHEN.yaw - 28, { w: 4, l: 5 });
  // the tray goes up and down along the front wall, with a pudding on it
  k.mover('dumb waiter', { solid: false, motion: (t, p, q) => { const u = 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 9), a = (yaw * Math.PI) / 180; p.set(at[0] - Math.sin(a) * (deep / 2 - 1.5), at[1] + 11 + 16 * u, at[2] - Math.cos(a) * (deep / 2 - 1.5)); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { k.box(5.4, 0.3, 2.4, { mat: 'gloss', tint: BRASS }); k.cyl(1.5, 0.2, flat('#fffaf0', [0, 0.3, 0], { sides: 14 })); k.lathe([[1.1, 0], [0.95, 0.7], [0.55, 1.3], [0, 1.35]], { ...flat('#ffcf5a', [0, 0.5, 0]), sides: 12 }); k.lathe([[0.72, 1.05], [0.58, 1.36], [0, 1.42]], { ...flat('#a8521f', [0, 0.5, 0]), sides: 12 }); k.ball(0.26, flat('#d8412f', [0, 2.1, 0], { seg: 8 })); } });
}

/** A string of sausages along `line`, hung from the ceiling at some of its points. One can run on it. */
export function hangSausages(k: TrackKit, line: V3[], n: number, hooks: readonly number[]): void {
  const F = G.curve(line.map((p) => ({ p })), { step: 0.5 }), L = F[F.length - 1].s; k.prop('sausage', () => k.deco(() => { k.ball(0.74, { mat: 'gloss', tint: '#c4502f', scale: [1, 0.94, 2.35], seg: 12 }); for (const s of [-1, 1]) k.ball(0.2, flat('#8a3420', [0, 0, s * 1.8], { seg: 5 })); }));
  for (let i = 0; i < n; i++) { const f = F[Math.min(F.length - 1, Math.round((((i + 0.5) / n) * L) / 0.5))], yaw = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, pitch = (-Math.asin(f.tan.y) * 180) / Math.PI; k.place('sausage', { at: [f.pos.x, f.pos.y - 0.66, f.pos.z], rot: [pitch + (i % 2 ? 7 : -7), yaw, 0], tint: i % 3 ? 1 : 1.18 }); }
  k.rail(line);
  for (const i of hooks) { const p = line[i]; const f = F.reduce((a, q) => (Math.hypot(q.pos.x - p[0], q.pos.z - p[2]) < Math.hypot(a.pos.x - p[0], a.pos.z - p[2]) ? q : a)); k.deco(() => { for (const s of [-3.4, 3.4]) k.tube([[p[0], p[1] - 0.4, p[2]], [p[0] + f.right.x * s, p[1] + 6.6, p[2] + f.right.z * s]], 0.08, { ...flat(CREAM, [0, 0, 0]), sides: 4, straight: true }); }); } // in a V: there is room for a cat between
}
/** The sausages over the honey, and one plate of jelly to get up to them. */
function sausages(k: TrackKit): void {
  hangSausages(k, SAUSAGES, 46, [1, 3, 4, 6, 8, 9]);
  k.group({ at: JELLY }, () => { k.cyl(4.2, 0.4, flat('#fffaf0', [0, 0, 0], { sides: 22, r2: 4.5, solid: false })); k.deco(() => k.lathe([[3.5, 0], [3.3, 0.9], [2.9, 1.2], [2.8, 2], [2.3, 2.3], [0, 2.4]], { mat: 'jelly', at: [0, 0.4, 0], sides: 20 })); k.lathe([[4.7, 0], [3.2, 0.9], [0, 1.3]], { mat: 'jelly', sides: 16, only: 'collision', surf: { type: 'bounce', power: 36, foot: 'cloth' } }); /* one sinks in before it throws one up */ });
}

const rail = (points: V3[], w = 2): RouteNode[] => points.map((p) => ({ p, w, rail: true }));
export function ways(k: TrackKit, r: Roads): void {
  waiter(k); sausages(k);
  const [sx, sy, sz] = SHAFT.at, a = (SHAFT.yaw * Math.PI) / 180, d = SHAFT.deep / 2, on = (u: number, y: number): V3 => [sx + Math.sin(a) * u, y, sz + Math.cos(a) * u];
  k.alt('dumb waiter', { from: 'bend', to: 'trough', weight: 0.3, skill: 0.4 }, [...STORE.slice(1).map((p): RouteNode => ({ p, w: 3.2 })), { p: on(d - 0.5, sy), w: 3, climb: true }, { p: on(d + 3, SHAFT.top), w: 3 }, { p: inKitchen([15.6, 0, 19]), w: 3.6 }, { p: inKitchen([9, 0.4, 32]), w: 4 }]);
  k.alt('sausages', { from: 'jelly', to: 'kitchen', weight: 0.3, skill: 0.5 }, [{ p: [JELLY[0] + 9, 6.6, JELLY[2] + 1.6], w: 3 }, { p: [JELLY[0], JELLY[1] + 1.4, JELLY[2]], w: 2.4, air: true }, ...rail(SAUSAGES.slice(1, -1)), { p: SAUSAGES[SAUSAGES.length - 1], w: 2, air: true }, { p: inKitchen([4, 0, 24]), w: 4 }]);
  k.alt('gully', { from: 'swing', to: 'stile', weight: 0.35, skill: 0.2 }, GULLY.slice(1, -1).map((p) => ({ p, w: 4.4 })));
  const tuns: RouteNode[] = [0, 1, 2].flatMap((i): RouteNode[] => [{ p: tunAt(r.cellar, i, -0.7), w: 2 }, { p: tunAt(r.cellar, i, 0.1), w: 2 }, { p: tunAt(r.cellar, i, 0.9), w: 2, jump: i === 2 ? 'hold' : 'tap' }]);
  const land = r.cellar.at(146); k.alt('tuns', { from: 'landing', to: 'cave', weight: 0.25, skill: 0.6 }, [...[50, 58, 66, 74, 82].map((s): RouteNode => ({ p: deckAt(r.cellar, s), w: 3 })), { p: deckAt(r.cellar, 87), w: 2.6, jump: 'tap' }, ...tuns, { p: [land.pos.x + land.right.x * 7, -24, land.pos.z + land.right.z * 7], w: 3.4 }]);
  // the last lap: up his tail, along his back, off the brim of his cap
  k.alt('over its back', { from: 'hoard', to: 'out', when: 'final', instead: true, settle: 4 }, [...SPINE.slice(1).map((p): RouteNode => ({ p, w: 4.6 })), { p: [52, CAP.y, 161], w: 5 }, { p: [CAP.x1 - 0.5, CAP.y, 161], w: 5, air: true }, { p: [CAP.x1 + 24, 0, 161], w: 6 }]);
}
