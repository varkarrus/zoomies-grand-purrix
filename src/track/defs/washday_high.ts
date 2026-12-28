// WASHDAY HEIGHTS, part 3: the upper town. Washing lane (y 28), carpet bend, market (y 24..37), Nonna's flat (y 41), roof terraces with the flying laundry baskets (y 40).
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { AXIS, GAP } from './washday_low.ts';
import { CREAM, GOLD, IRON, LEMON, MINT, OCHRE, PEACH, RAD, ROSE, SKY, WHITE, arc, block, house, line, mattress, sheet, street, tag, type XZ } from './washday_town.ts';

export const DOVE: XZ = [48, 108];
/** Her floor; the window sill is at the same height. */
export const NONNA = 41;

// --------------------------------------------------------------------------------------------------------- washing lane

export function lane(k: TrackKit, back = false): RouteNode[] { // `back`: the pads point the other way
  street(k, [{ p: [-54, 26, 86], w: 8 }, { p: [-20, 27.2, 86], w: 8 }, { p: [16, 28.8, 86], w: 8 }, { p: [43.4, 29.84, 86], w: 8 }], { thick: 14 });
  // south side: low, so that one looks out over the first roofs to the sea; their walls are smooth, nobody climbs up here from below
  house(k, [-40, GAP[0]], [46, 77.2], [6, 32], { tint: OCHRE, foot: 8.5, roof: 'x', rise: 3.6, over: 0.6, surf: 'slick' }); house(k, [GAP[1], 49], [46, 77.2], [6, 33], { tint: PEACH, foot: 9.5, mat: 'facadeB', roof: 'x', rise: 3.6, over: 0.6, surf: 'slick' });
  // north side: tall
  house(k, [-92, -58], [95.4, 112.3], [10, 43], { tint: LEMON, foot: 7, roof: 'x', rise: 4 }); house(k, [-58, -28], [95.4, 112.6], [10, 45], { tint: WHITE, foot: 9, mat: 'facadeB', roof: 'x', rise: 4, over: 0.6 }); house(k, [-28, GAP[0]], [95.4, 121], [10, 46.4], { tint: SKY, foot: 11, roof: 'x', rise: 4.5, over: 0.4 });
  house(k, [GAP[1], 44], [95.4, 121], [10, 44], { tint: ROSE, foot: 11, roof: 'x', rise: 4.5, over: 0.4, surf: 'slick' }); // smooth above the carpets, here and on the dovecote: whoever climbs them comes down again
  // over the axis one long roof slopes toward the steps
  const w = GAP[1] - GAP[0], cx = (GAP[0] + GAP[1]) / 2; house(k, GAP, [95.4, 121], [10, 36.4], { tint: CREAM, foot: 4, roof: 'none', surf: 'slick' }); k.wedge(w, 5.6, 26, { h0: 1.2, mat: 'wall', top: 'tileRun', at: [cx, 36.4, 108.2] });
  for (const z of [111, 101]) k.boostPad([AXIS, 37.6 + (z - 95.2) * 0.169, z], back ? [-9.6, 0, 0] : [9.6, 180, 0], { w: 7, l: 7 }); if (!back) k.boostPad([1, 28.19, 91], [-2.5, 80, 0], { w: 4.6, l: 7 }); // the last one is for those who mean to run along the carpets
  k.box(5, 2.2, 1.2, { mat: 'wall', at: [GAP[0] + 2.5, 27.2, 77.6] }); k.box(5, 2.2, 1.2, { mat: 'wall', at: [GAP[1] - 2.5, 27.9, 77.6] });
  // the wash: high enough to run under with the camera, low enough to look out from under
  const dyes = [SKY, ROSE, WHITE, LEMON, MINT, PEACH]; [[-39.4, -49], [-33, -22], [-19.4, -19.5], [5.4, 18], [39, 25], [39, 52]].forEach(([a, b], i) => { const y = [39.4, 40.1, 40.7, 40.7, 42.2, 43][i]; sheet(k, [a, y, 76.9], [b, y, 95.2], 6 + (i % 3), dyes[i], i % 2 ? [0.08, 0.5] : [0.5, 0.92]); });
  for (const [x, y0, y1] of [[-39.4, 31.8, 39.7], [-33, 31.8, 40.4], [24, 32.8, 38.9], [39, 32.8, 43.3]]) { k.cyl(0.22, y1 - y0, { mat: 'metal', tint: IRON, at: [x, y0, 76.9], sides: 6, solid: false }); k.ball(0.42, { mat: 'metal', tint: GOLD, at: [x, y1 + 0.2, 76.9], solid: false, seg: 8 }); } // masts on the eaves
  return [{ p: [-40, 26.5, 86], w: 7.5 }, { p: [-20, 27.2, 86], w: 7.5 }, { p: [0, 28, 86], w: 7.5 }, { p: [16, 28.8, 86], w: 7.5 }, { p: [32, 29.4, 86], w: 7.5 }, { p: [48, 30, 86], w: 7.5 }];
}

/** The second washing line: over the steps, along the carpets, round the dovecote. */
export const LINE2: V3[] = [[-1, 33.4, 86.4], [6, 34.4, 88.8], [14, 35.6, 92], [22, 36.5, 93.4], [34, 36.8, 93.6], ...arc(DOVE, 14.4, 90, -66, 37.2, 37.6, 1, 6).map((q) => q.p)];
/** Round the dovecote, whose wall is hung with every kilim in town. */
export function carpetBend(k: TrackKit): RouteNode[] {
  const [x, z] = DOVE, P = arc(DOVE, 22, 90, -90, 30, 31, 8); street(k, [{ p: [43, 29.8, 86], w: 8 }, ...P, { p: [42, 31, 130], w: 8 }], { thick: 2.4, parapet: 'L' });
  k.cyl(13.4, 62, { mat: 'wall', tint: WHITE, at: [x, -10, z], sides: 28, grad: 0.1, surf: 'slick' }); k.cone(15.5, 11, { mat: 'tile', at: [x, 52, z], sides: 28 });
  for (let i = 0; i < 7; i++) { const a = (200 - i * 38) * RAD, r = 24; k.cyl(2.6, 74, { mat: 'stone', at: [x + Math.sin(a) * r, SEAFOOT, z + Math.cos(a) * r], sides: 10 }); }
  // carpets out for beating: a woolly wall from the last houses round to the market, with the second washing line along its top
  const hang = (pts: { p: V3 }[], h: number, mat: string) => k.sweep(pts, [[0, -h], [0, 0]], { mat, smooth: true, uvRot: 0 });
  k.box(36, 9.4, 1, { mat: 'wall', tint: ROSE, at: [31, 28, 95] }); hang([{ p: [12, 36.2, 94.3] }, { p: [30, 36.6, 94.3] }, { p: [48, 37, 94.3] }], 7.4, 'kilimA');
  hang(arc(DOVE, 13.7, 90, -92, 37, 37.4, 1, 6), 7, 'kilimB'); k.rail(LINE2, { mat: 'metal', tint: WHITE, r: 0.2, sides: 6 });
  // nets and sheets on the outer wall: whoever comes in too fast stays in town
  const post = (a: number, y: number, r = 31.4): V3 => [x + Math.sin(a * RAD) * r, y, z + Math.cos(a * RAD) * r], A = [7, 28, 49, 70]; for (const a of A) { k.cyl(0.35, 11.6, { mat: 'metal', tint: IRON, at: post(a, 31), sides: 8 }); k.ball(0.6, { mat: 'metal', tint: GOLD, at: post(a, 42.8), seg: 8 }); }
  for (let i = 0; i < 3; i++) { const a = post(A[i], 41.6), b = post(A[i + 1], 41.6), m = (A[i] + A[i + 1]) / 2, c = post(m, 33, 30.9); k.quad([b[0], 33, b[2]], [a[0], 33, a[2]], a, b, { mat: 'net', solid: false }); k.box(11.6, 8.8, 0.5, { mat: '', only: 'collision', at: c, rot: m, surf: 'slick' }); sheet(k, post(A[i], 41.8, 30.8), post(A[i + 1], 41.8, 30.8), 6.4 + (i % 2), [SKY, LEMON, ROSE][i], [0.08, 0.92], ['linenB', 'linenC', 'linenA'][i]); }
  return P.slice(1);
}
const SEAFOOT = -46;

// -------------------------------------------------------------------------------------------------------------- market

/** One storey down from the bend; the way across is over the stalls. Whoever falls between them lands on the mattresses. */
export function market(k: TrackKit): RouteNode[] {
  block(k, [-28, 42], [121, 140], [-20, 23.5], { top: 'cobble' }); block(k, [40, 48], [122, 138], [-20, 30.9]);
  house(k, [-28, 14], [139, 151], [20, 52], { tint: PEACH, foot: 23.5, roof: 'x', rise: 4, over: 0.4, surf: 'slick' }); house(k, [14, 52], [139, 151], [20, 48], { tint: MINT, foot: 23.5, mat: 'facadeB', roof: 'x', rise: 4, over: 0.6, surf: 'slick' });
  // one long flight of awnings without a slot between them: whoever overshoots one lands on the next
  const awning = (x0: number, x1: number, y0: number, y1: number, mat: string, z0 = 122.3) => {
    k.cloth([x1, y1, 137.7], [x0, y0, 137.7], [x0, y0, z0], [x1, y1, z0], { mat, at: [0, 0, 0], sag: 0, seg: 6 });
    for (const [x, y] of [[x0 + 0.6, y0], [x1 - 0.6, y1]]) for (const z of [123, 137]) k.box(0.7, y - 23.6, 0.7, { mat: 'wood', at: [x, 23.5, z] });
  };
  awning(25.2, 41, 28.5, 28.3, 'awnRed'); awning(5.6, 24.8, 31, 28.8, 'awnBlue'); awning(-27.2, 5.2, 34.8, 31.2, 'awnGold', 121.1); // the last one reaches to the wall of the long roof and throws up whoever left the belfry too slowly
  k.bouncePad([-14, 23.5, 130], { r: 5, power: 40 }); k.box(1, 17.4, 17, { mat: 'ivy', at: [-27.8, 23.5, 130] }); // for those who fell between the stalls: up the ivy under her window
  return [{ p: [43, 31, 130], w: 7, air: true }, { p: [31, 28.4, 130], w: 6.5, jump: 'hold' }, { p: [-1, 31.9, 130], w: 6.5, jump: 'hold' }];
}

/** In through the window, past the television, out over the balcony. She does not wake up. */
export function nonna(k: TrackKit): RouteNode[] {
  const X0 = -82, X1 = -28, Z0 = 114, Z1 = 146, H = 14; block(k, [X0, X1], [Z0, Z1], [0, NONNA], { mat: 'facade', top: 'wood', tint: OCHRE });
  const wall = { mat: 'wall', tint: '#ffe0b0' as const, h: H, y: NONNA, t: 1.2 };
  k.wall([X1, Z0], [X1, Z1], { ...wall, openings: [{ at: 130 - Z0, w: 17, y: 0, h: 11, frame: 'curb', frameW: 1 }] }); k.wall([X0, Z1], [X0, Z0], { ...wall, openings: [{ at: Z1 - 130, w: 15, y: 0, h: H, frame: 'curb', frameW: 1 }] }); // open to the ceiling: a leap with a feather must not end at the lintel
  k.wall([X0, Z0], [X1, Z0], wall); k.wall([X1, Z1], [X0, Z1], wall); k.box(X1 - X0, 1, Z1 - Z0, { mat: 'wall', at: [(X0 + X1) / 2, NONNA + H, 130] });
  k.prism(34, 8, 58, { mat: 'wall', top: 'tile', at: [(X0 + X1) / 2, NONNA + H + 1, 130], rot: 90 });
  k.box(50, 0.12, 10, { mat: 'kilimA', at: [-55, NONNA, 130], surf: 'road', uvRot: 90 });
  k.box(8, 1, 18, { mat: 'curb', at: [X0 - 4, NONNA - 1, 130] }); // balcony
  k.light([-55, NONNA + 11, 130], '#ffd9a0', { radius: 40, intensity: 1 });
  // below the balcony, and everywhere else one could fall: MATERASSI, wholesale
  block(k, [-104, -82], [100, 150], [-30, 29], { top: 'cobble' }); mattress(k, [-103, -83], [112, 149], 29);
  return [{ p: [-33, NONNA, 130], w: 5.5 }, { p: [-55, NONNA + 0.1, 130], w: 5.5 }, { p: [-78, NONNA + 0.1, 130], w: 5 }, { p: [-85.2, NONNA, 130], w: 5, jump: 'hold' }];
}

// ------------------------------------------------------------------------------------------------------- roof terraces

/** Flat white roofs around a courtyard, and between them a street with a lorry full of mattresses. */
export function terraces(k: TrackKit): RouteNode[] {
  const C1: XZ = [-116, 156], C2: XZ = [-116, 198], a = arc(C1, 26, 270, 360, 38, 39, 8), b = arc(C2, 26, 0, 90, 39, 40, 8), o = { mat: 'terrace', side: 'wall', curb: 'curb', curbH: 0.9, curbW: 1.2, thick: 3 };
  k.road([{ p: [-104, 38, 130], w: 11 }, { p: [-110, 38, 130], w: 10 }, ...a, { p: [-142, 40, 174], w: 8 }], o); k.road([{ p: [-142, 39, 187], w: 8 }, ...b, { p: [-103, 40, 224], w: 8 }], { ...o, thick: 5.2 }); // down to the roof below: nobody squeezes in under it
  block(k, [-172, -104], [112, 174], [-30, 34.4], { top: 'wall', mat: 'facade', tint: WHITE }); block(k, [-172, -114], [187, 250], [-30, 35.6], { top: 'wall', mat: 'facadeB', tint: CREAM }); block(k, [-114, -103], [206, 242], [-30, 36.8], { top: 'wall', mat: 'facadeB', tint: CREAM });
  k.box(58, 58, 13, { mat: 'stone', top: 'cobble', at: [-143, -30, 180.5] }); mattress(k, [-166, -115], [174.5, 186.5], 28); k.blocker(51, 1.6, 13, { at: [-140.5, 28, 180.5], surf: { type: 'bounce', power: 46, foot: 'cloth' } }); /* from wall to wall: whoever slid down the far one dropped into the crack, and into the mattress */ block(k, [-114, -103], [174, 206], [-30, 38.6], { top: 'garden' });
  k.sweep([...arc(C2, 26, 30, 90, 39.33, 40, 1), { p: [-103.6, 40, 224] as V3, w: 1 }], [[-9.45, -5.4], [-9.45, 0.72], [-9.1, 0.72]], { mat: 'ivy', smooth: false }); // whoever drops between the baskets runs up the inside of the bend
  { // whoever flies off the second bend lands on the roof beside it, and the parapet leads round to the mule track under the ridge
    const rim = [...line([-153.4, 35.5, 187.1], [-151.9, 35.5, 207], 1, 2), /* aslant: straight on, it left 1.4 beside the road, and whoever squeezed along there ended up inside the parapet */ ...arc(C2, 41.5, 30, 80, 35.5, 35.5, 1), ...line([-116, 37.2, 239.5], [-110.96, 38.8, 237.7], 1, 2), { p: [-105.99, 39, 238.2] as V3, w: 1 }]; /* the end lies inside the wall of the mule track: no gap */ k.quad([-122.5, 35.55, 231.6], [-122.5, 35.55, 240], [-109.6, 39.2, 238.3], [-109.2, 38.66, 232], { mat: 'mule', world: true });
    k.sweep(rim, [[-0.45, 0], [-0.45, 1.7], [0.45, 1.7], [0.45, 0]], { mat: 'curb', smooth: false, caps: true }); k.sweep(rim, [[-0.42, 1.5], [-0.42, 21]], { mat: '', only: 'collision', surf: 'slick' });
  }
  return [{ p: [-111, 38, 130], w: 9 }, ...a.slice(1), { p: [-142, 39.8, 169], w: 7 }, { p: [-142, 40, 172.5], w: 7, jump: 'hold' }, { p: [-142, 39, 196], w: 7.5 }, ...b.slice(1), { p: [-104, 40, 224], w: 6 }];
}

/** Laundry in transit: two big baskets on pulleys, up and down between the terrace and the ridge. */
export const BASKETS: V3[] = [[-125, 41.7, 183], [-111, 44, 205.5]]; // on a curve: whoever leaves the second one already looks along the roofs
export function baskets(k: TrackKit): void {
  BASKETS.forEach((b, i) => {
    k.mover(`basket${i}`, { motion: (t, p, q) => { p.set(b[0], b[1] + Math.sin(t * 1.3 + i * 0.5) * 0.8, b[2]); q.set(0, 0, 0, 1); }, build: () => { if (i) k.boostPad([1.7, 0, 1.4], 50, { w: 5, l: 6 }); k.cyl(6.2, 2.6, { mat: 'wicker', top: 'linenA', at: [0, -2.6, 0], r2: 8, sides: 20, solid: false }); k.cyl(6.2, 2.6, { mat: '', only: 'collision', at: [0, -2.6, 0], r2: 8, sides: 16, open: true }); k.lathe([[8, 0], [0, 0]], { mat: '', only: 'collision', at: [0, 0, 0], sides: 16, surf: { type: 'soft', foot: 'cloth', oneWay: true } }); /* no bottom, no lid from below: nobody gets caught inside */ k.torus(8, 0.42, { mat: 'wicker', at: [0, -0.1, 0], seg: 28, sides: 6, solid: false });
      k.box(0.2, 17, 0.2, { mat: 'metal', tint: WHITE, at: [0, 9, 0], solid: false }); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 1.449; k.tube([[Math.sin(a) * 7.8, 0, Math.cos(a) * 7.8], [0, 9, 0]], 0.12, { mat: 'metal', tint: WHITE, solid: false, straight: true, sides: 4 }); }
      [ROSE, LEMON, SKY, MINT, PEACH, WHITE].forEach((c, j) => { const a = (i ? 0.84 : 0.5) + (j < 3 ? 1 : -1) * Math.PI / 2 + (j % 3 - 1) * 0.36; k.ball(1.5 - 0.2 * (j % 2), { mat: j % 2 ? 'linenC' : 'paint', tint: c, at: [Math.sin(a) * 6.7, 0.1, Math.cos(a) * 6.7], solid: false, seg: 10, scale: [1.15, 0.6, 1] }); }); } });
    // the pulley runs on a rope from the belfry, which has not been told
    const e: V3 = [-176, 61, i ? 223.6 : 190.8], f: V3 = [-13.5, 75.6, i ? 183 : 178], m: V3 = [b[0], b[1] + 23.6, b[2]]; k.tube([e, m, f], 0.14, { mat: 'metal', tint: WHITE, solid: false, straight: true, sides: 4 }); k.cyl(0.4, 62, { mat: 'metal', tint: IRON, at: [e[0], -0.5, e[2]], sides: 8 }); k.cyl(0.9, 0.5, { mat: 'metal', tint: GOLD, at: [m[0], m[1], m[2]], rot: [90, i ? 14 : 4.5, 0], sides: 14, solid: false });
  });
}

/** The upper town in order; flags already set. */
export function highRoute(k: TrackKit): RouteNode[] {
  baskets(k); const l = lane(k), c = carpetBend(k), m = market(k), n = nonna(k), t = terraces(k);
  tag(l, 0, 'lane'); tag(l, 2, 'axis'); tag(m, 0, 'market'); tag(m, 1, 'stall1'); tag(n, 0, 'nonna'); tag(t, 0, 'terrace'); tag(t, 5, 'west');
  return [...l, ...c, ...m, ...n, ...t];
}
