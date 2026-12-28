// LAST BELL, part 2: the climb where the glide was (footbridge, bath house, boiler, gym mat, banner), the slide through the hole in the roof, and the way everybody goes.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BANNER, BATH, BRIDGE, LANE, LINE_Z, MAT, RING, SLIDE } from './homeroom_back_plan.ts';
import { arc, flat, GREEN, HILL_EDGE, HOME_X, INK, NAVY, net, RED, SCHOOL, sheets, SKY, slab, TEAL, W, WHITE, WOOD, Y } from './homeroom_plan.ts';

const U = 0.06, { lane1, lane2, stairs } = SCHOOL, H = Y.hill, F2 = Y.upper, R = Y.roof;

/** Pedestrians are asked to use it. This evening they do. */
export function footbridge(k: TrackKit): void {
  k.boostPad([LANE, U + 0.04, LINE_Z - 5], 180, { w: 7, l: 6 });
  const { z0, z1, z2, y, w } = BRIDGE, run = z0 - z1, L = z1 - z2, e = w / 2;
  k.stairs({ mat: 'deck', w, rise: y, run, at: [LANE, U, z0], rot: 180, steps: 20 }); k.box(w, 1, L, { mat: 'deck', at: [LANE, y - 0.94, (z1 + z2) / 2] }); k.box(1.6, y - 1, 1.6, { mat: 'steel', tint: GREEN, at: [LANE, 0, 20], surf: 'slick' }); /* it stands beside the garden wall: nobody climbs it by mistake */ k.box(w + 1, 0.9, 1.4, { mat: 'steel', tint: GREEN, at: [LANE, y - 1.8, 20] });
  for (const q of [-1, 1]) {
    const x = LANE + q * (e + 0.2), foot: V3 = [x, 0, z0], head: V3 = [x, y, z1], end: V3 = [x, y, z2]; // green sides a cat cannot see over and a rail on top
    k.quad([x, 0.1, z0], [x, y, z1], [x, y + 2.6, z1], [x, 2.7, z0], { mat: 'sheen', tint: '#58b48a', surf: 'slick' }); k.box(0.4, 3.4, L, { mat: 'sheen', tint: '#58b48a', at: [x, y - 0.9, (z1 + z2) / 2], surf: 'slick' });
    k.deco(() => { k.tube([[x, 2.8, z0], [x, y + 2.7, z1], [x, y + 2.7, z2]], 0.32, { mat: 'steel', tint: '#e8f4ec', straight: true, sides: 6, step: 40 }); for (let i = 0; i <= 10; i++) { const f = i / 10; k.box(0.6, 2.6, 0.5, { mat: 'steel', tint: '#e8f4ec', at: [x, y * f + 0.1, z0 - run * f] }); } });
    net(k, [foot, head, end].map(([a, b, c]): V3 => [a, b + 2.6, c]), 4);
    for (const q of [-1, 1]) { const at: V3 = [LANE + q * 10.4, 0, z0 + 2.6]; k.box(9, 5, 1.4, { mat: 'hedge', at, rot: q * -45, surf: 'slick' }); } // and a hedge that shows the way in
    // nobody gets in beside the stairs; in the west the garden wall passes under the bridge, and whoever rides on it needs room
    const gap = q < 0 ? 4 : 0; k.box(5.4, 6.4, run - 2 - gap, { mat: 'hedge', at: [LANE + q * (e + 3.1), 0, z0 - (run - gap) / 2 - 1], surf: 'slick' });
  }
  k.sign({ at: [LANE, y - 1.35, 20.78], size: [w - 1, 0.84], text: 'SCHOOL CROSSING', fg: WHITE });
  k.sign({ at: [LANE - e - 0.7, 6.2, z0 + 0.6], size: [4.6, 4.6], icon: 'paw', fg: WHITE, bg: SKY, border: WHITE, shape: 'circle' }); k.sign({ at: [LANE + e + 3.6, 6.2, z0 + 0.6], size: [4.6, 4.6], text: 'USE THE\nBRIDGE', fg: WHITE, bg: SKY, border: WHITE, shape: 'circle' }); for (const x of [LANE - e - 0.7, LANE + e + 3.6]) k.cyl(0.22, 6, flat('#e8f4ec', [x, 0, z0 + 0.4], { sides: 6 }));
}

/** Beside the climb. The home stretch and its garden wall lead through below, a leap from the wall ends at 11. The house in the east stands so close to the power line that one landed on its roof. */
export function under(k: TrackKit): void {
  const y = 12.6, z = HILL_EDGE + 0.6, { z1 } = BRIDGE;
  sheets(k, [[49, 74, z, z1 - 0.6, y], [LANE + BRIDGE.w / 2 + 1, 57, z1 - 0.6, 52, y], [57, 76, 29.5, 52.5, y, 11.4], [76, 88, -14, 28, 17], [61, 64.6, -140, z, 30], [-36, 14, z, -22, -0.4, 0.7], [64.6, 94, -76, z, 30] /* over the roofs of the shops one may run. No further north: there the rocket comes down */]);
  slab(k, [[34, 38], [43, 31.6], [52, 24.6], [58.4, 19], [56.4, 28], [56.4, 44], [34, 44]], -1, 0.25, { mat: '', only: 'collision', surf: 'kill' }); // the corner under the end of the bridge, hedge on one side and houses on the other. Not on the front: there people come down here who were a little short, and run on
}

/** Downstairs people wash, upstairs they pretend that it is a mountain spring. The boiler has one hatch, and it is in the way. */
export function bathHouse(k: TrackKit): void {
  const { x0, x1, z0, z1, y, hatch } = BATH, w = x1 - x0, d = z1 - z0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, e = BRIDGE.w / 2;
  k.box(w, y - 0.5, d, { mat: 'wall', tint: '#ffe6c8', at: [xm, 0, zm], grad: 0.14 }); k.box(0.8, y - 0.5, 14.5, { mat: 'wall', tint: '#ffe6c8', at: [x1 + 0.35, 0, z0 + 7.25], grad: 0.14 }); /* no crack towards the neighbours: who ran along their wall ended up inside the hill */ k.box(w + 1, 0.56, d + 0.3, { mat: 'deck', at: [xm, y - 0.5, zm - 0.15] }); k.box(w + 1.6, 1, 0.8, flat(TEAL, [xm, y - 1.1, z1 + 0.3]));
  // the front, seen from the road below
  k.deco(() => { for (let i = 0; i < 5; i++) k.box(3.2, 3.6, 0.2, flat(i % 2 ? NAVY : '#3d4f8c', [21 + i * 3.3, 4.6, z1 + 0.5])); k.box(17, 0.4, 0.5, { mat: 'wood', tint: WOOD, at: [27.6, 8.2, z1 + 0.5] }); k.box(16, 4.6, 0.3, { mat: 'glow', tint: '#ffd58a', at: [27.6, 0, z1 + 0.14] }); for (const x of [40, 48]) k.box(6, 4, 0.3, { mat: 'glow', tint: '#ffd58a', at: [x, 5, z1 + 0.14] }); });
  k.sign({ at: [27.6, 10.6, z1 + 0.7], size: [15, 3], text: 'NEKO BATHS', fg: WHITE, bg: '#2f6aa8', border: WHITE });
  // upstairs: railings, two pools with a rim, and somebody in each of them
  for (const [a, b] of [[[x0, z1], [LANE - e - 0.4, z1]], [[LANE + e + 0.4, z1], [x1, z1]], [[x0, z1], [x0, z0]], [[x1, z1], [x1, z0]]] as [number, number][][]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), at: V3 = [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], along = a[0] === b[0]; k.box(along ? 0.7 : L, 3, along ? L : 0.7, { mat: 'wood', tint: '#c98d5c', at }); }
  const pool = (cx: number, cz: number, pw: number, pd: number): void => {
    for (const q of [-1, 1]) { k.box(pw + 1.6, 1.3, 0.8, { mat: 'retain', at: [cx, y, cz + q * (pd / 2 + 0.4)] }); k.box(0.8, 1.3, pd, { mat: 'retain', at: [cx + q * (pw / 2 + 0.4), y, cz] }); } k.box(pw, 0.9, pd, { mat: 'bathwater', at: [cx, y, cz] }); // hot: feet only
    k.deco(() => { k.cyl(Math.min(pw, pd) * 0.42, 15, { mat: 'mist', at: [cx, y + 1, cz], r2: Math.min(pw, pd) * 0.62, open: true, sides: 14 }); });
  };
  pool(26, -22, 14, 20); pool(26, -39, 14, 6);
  for (const [px, pz, r] of [[22, -16, 80], [29.6, -20, 120], [23, -27, 60], [30.6, -29, 100], [24, -39, 70]] as const) { k.spectator([px, y + 0.1, pz], r, { pose: 'sit' }); k.deco(() => k.box(0.9, 0.24, 0.7, flat(WHITE, [px, y + 2.36, pz], { rot: r }))); }
  k.sign({ at: [35.8, y + 4.6, -10.4], rot: 28, size: [5.6, 3.4], text: 'HOT WATER\n(sorry)', fg: INK, bg: '#fff0c4', border: RED }); k.cyl(0.2, 3.2, flat(WOOD, [35.8, y, -10.6], { sides: 6 }));
  // the lane: pale paint like the road, and the hatch
  k.box(BRIDGE.w - 1, 0.05, BRIDGE.z2 - hatch[1] - 1, { mat: 'chalk', at: [LANE, y + 0.06, (BRIDGE.z2 + hatch[1] + 1) / 2], tint: '#e8d8d4' });
  const L = hatch[1] - hatch[0], hz = (hatch[0] + hatch[1]) / 2; k.box(BRIDGE.w, 0.34, L, { mat: 'hazard', at: [LANE, y + 0.06, hz], surf: { type: 'bounce', power: 44, foot: 'metal' } }); k.box(BRIDGE.w - 2.4, 0.36, L - 2.4, { mat: 'steel', tint: '#8f8fae', at: [LANE, y + 0.1, hz], surf: { type: 'bounce', power: 44, foot: 'metal' } });
  k.deco(() => { for (let i = 0; i < 6; i++) k.box(BRIDGE.w - 3.4, 0.1, 0.5, flat(INK, [LANE, y + 0.45, hatch[0] + 2.2 + i * 1.1])); k.cyl(4.4, 17, { mat: 'mist', at: [LANE, y + 0.4, hz], r2: 7, open: true, sides: 16 }); });
  // the chimney the morning had already, with its letters
  k.deco(() => { k.cyl(2, 27, { r2: 1.5, mat: 'gloss', tint: '#c9604a', at: [20.4, y, -8.6], sides: 12 }); k.cyl(1.7, 1.2, { mat: 'gloss', tint: WHITE, at: [20.4, y + 26.4, -8.6], sides: 12 }); k.cyl(1.8, 15, { r2: 6, mat: 'mist', at: [20.4, y + 27.4, -8.6], sides: 12, open: true }); }); k.sign({ at: [22.7, y + 15, -8.6], rot: 60, size: [3, 14], text: 'B\nA\nT\nH', fg: WHITE, bg: '#2f6aa8', border: WHITE });
  // whoever does not make it over the edge finds the wall of the hill hung with mats
  k.box(BRIDGE.w + 4, H - y, 0.6, { mat: 'sisal', at: [LANE, y, HILL_EDGE + 0.3] });
}

/** The playing field, as far as one lands on it, and what hangs down the wall behind it. */
export function wall(k: TrackKit): void {
  const [m0, m1] = MAT, { w, z } = BANNER; k.box(15, 0.05, 28, { mat: 'chalk', tint: '#2f7f92', at: [LANE, H + 0.02, -60] }); /* the running track's own blue: one sees from the bath house where one is going to land */
  for (const [dz, text] of [[-50, 'FAR'], [-60, 'FURTHER'], [-70, 'SHOW-OFF']] as const) { k.box(15, 0.04, 0.5, { mat: 'chalk', at: [LANE, H + 0.08, dz + 3] }); k.sign({ at: [LANE, H + 0.13, dz], rot: [-90, 0, 0], size: [12, 3.6], text, fg: WHITE }); }
  k.boostPad([LANE, H + 0.1, -76.4], 180, { w: 8, l: 5 });
  k.box(w + 1, 0.5, m1 - m0, { mat: 'awnBlue', at: [LANE, H + 0.02, (m0 + m1) / 2], surf: { type: 'bounce', power: 42, foot: 'cloth' } }); k.box(w + 2.4, 0.3, m1 - m0 + 1.4, { mat: 'paint', tint: NAVY, at: [LANE, H + 0.02, (m0 + m1) / 2], surf: { type: 'bounce', power: 42, foot: 'cloth' } });
  k.box(w, R - H - 0.44, 0.5, { mat: 'banner', at: [LANE, H + 0.44, z + 0.25] }); k.box(w, 0.06, 4, { mat: 'banner', at: [LANE, R + 0.01, z - 1.5] }); k.box(w + 1, 0.7, 0.9, { mat: 'wood', tint: WOOD, at: [LANE, H + 0.5, z + 0.3], solid: false });
  k.sign({ at: [LANE, H + 26.4, z + 0.56], size: [11.4, 18], text: 'WELL\nDONE\nNAPPING\nCLUB', font: 'brush', fg: '#fff3d0' }); k.sign({ at: [LANE, H + 8.6, z + 0.56], size: [11.4, 7], text: '2ND PLACE\n(slept in)', font: 'brush', fg: '#ffd84a' });
}

/** The way over the roof garden, and the slide for emergencies, among which dinner counts. */
export function slide(k: TrackKit): Road {
  k.road([[41, R + 0.02, -93], [36, R + 0.02, -100], [25, R + 0.02, -105], [12, R + 0.02, -106.6], [-8, R + 0.02, -106.4], [-24, R + 0.02, -102.6]].map((p) => ({ p: p as V3, w: 8 })), { mat: 'road', thick: 0.05 });
  // a box hedge where the way turns: whoever comes over the edge too fast slides along it instead of across the whole roof
  k.box(21, 5.6, 1.6, { mat: 'hedge', at: [45.6, R, -103.6], rot: -44, surf: 'slick' }); k.sign({ at: [44.4, R + 4.6, -102.4], rot: -45, size: [6, 2.6], icon: 'arrowL', fg: WHITE, bg: RED, border: WHITE });
  const inRing = (p: V3): boolean => p[1] < 60 && p[1] > 42, pts = SLIDE.map((p) => ({ p, w: 5.2, bank: inRing(p) ? 13 : 0 })), road = k.road(pts, { mat: 'chute', thick: 0.7, side: 'gloss', tint: 1, step: 1.2 });
  const rim = SLIDE.slice(1, -1).map((p) => ({ p, bank: inRing(p) ? 13 : 0 })); for (const q of [-1, 1]) { const o: [number, number][] = [[5.1, -0.7], [5.1, 1.2], [5.5, 1.8], [6, 1.8], [6.4, 1.2], [6.4, -0.7], [5.1, -0.7]]; k.sweep(rim, q > 0 ? o : o.map(([x, v]): [number, number] => [-x, v]).reverse(), { mat: 'gloss', tint: '#ff7a2a', caps: true, surf: 'slick' }); }
  k.deco(() => { for (const [i, x, z] of [[6, -69, -108], [8, -69, -124], [4, -46, -104]] as const) { const p = SLIDE[i]; k.cyl(0.5, p[1] - F2 - 0.7, { mat: 'steel', tint: '#dfe6f8', at: [x, F2, z], sides: 8 }); } });
  // glass on the outer rim, up to the ceiling: a cat that came down too hard ran out over it and stood on top
  for (let a = -10; a >= -180; a -= 17) { const w = (a * Math.PI) / 180, [cx, cz] = RING.at, o = RING.r + 5.4; k.box(6.4, 9, 0.24, { mat: 'glass', at: [cx + o * Math.sin(w), RING.y0 + ((RING.y0 - RING.y1) * a) / 180 + 1.2, cz + o * Math.cos(w)], rot: a, surf: 'slick' }); }
  k.blocker(0.4, 24, 50, { at: [SCHOOL.x0, F2 + 0.5, -114], surf: 'kill' }); // the wall behind it is hollow, and between the two it is narrow enough to be pushed in
  // green wire round the hole, so that it stays the only way down
  const { x0, z0, z1 } = SCHOOL; net(k, [[x0 + 0.4, R, z0], [x0 + 0.4, R, z1 - 0.4], [-34, R, z1 - 0.4]], 7, GREEN);
  // nobody runs along the wall over the stairs: it ends in the gallery on the other side, and that has no way out
  k.blocker(78, 23, 0.5, { at: [5, H + 3, z1 - 0.65], surf: 'slick' });
  k.sign({ at: [-29.6, R + 5.4, -93], rot: 112, size: [9, 4.4], text: 'EVACUATION SLIDE\nNOT FOR FUN', fg: WHITE, bg: RED, border: WHITE }); k.cyl(0.24, 3.4, flat(INK, [-29.8, R, -93], { sides: 6 })); k.sign({ at: [-29.6, R + 2.4, -93], rot: 112, size: [6, 1.6], text: 'ok, a little', font: 'hand', fg: INK, bg: '#ffe27a' });
  return road;
}

export function mainRoute(town: Road, bank: Road, chute: Road): RouteNode[] {
  const all = town.nodes(12, { w: W - 0.6 }), from = all.findIndex((n) => n.p[2] > LINE_Z && Math.abs(n.p[0] - HOME_X) < 0.5), late = all.slice(from), home = all.slice(0, from);
  late.unshift({ p: [HOME_X, U, LINE_Z], w: W - 0.6, tag: 'line' }); late.splice(late.findIndex((n) => Math.abs(n.p[0] - LANE) < 0.5 && n.p[2] < 80));
  const tag = (list: RouteNode[], name: string, near: V3): void => { let b = Infinity, n = list[0]; for (const q of list) { const d = (q.p[0] - near[0]) ** 2 + (q.p[1] - near[1]) ** 2 + (q.p[2] - near[2]) ** 2; if (d < b) { b = d; n = q; } } n.tag = name; };
  tag(late, 'land', [LANE, U, 104]); tag(home, 'rails', [84, U, -114]); tag(home, 'station', [84, U, -96]); tag(home, 'shops', [84, U, -34]); tag(home, 'home', [HOME_X, U, 84]);
  const { z0, z1, y } = BRIDGE, [h0, h1] = BATH.hatch, x = LANE;
  const up: RouteNode[] = [
    { p: [x, U, z0 + 2], w: 6, tag: 'stairs' }, { p: [x, y / 2 + U, (z0 + z1) / 2], w: 6 }, { p: [x, y + U, z1 - 1], w: 6, tag: 'bridge' }, { p: [x, y + U, 10], w: 6 }, { p: [x, y + U, -8], w: 6, tag: 'bath' }, { p: [x, y + 0.4, h1 - 1], w: 5.6, air: true },
    { p: [x, 28.6, (h0 + HILL_EDGE) / 2 - 3], w: 6, air: true }, { p: [x, H + 0.07, -62], w: 6.4, tag: 'field' }, { p: [x, H + 0.5, MAT[1] - 1], w: 6, air: true }, { p: [x, 37.6, BANNER.z + 1.1], w: 5, climb: true, tag: 'banner' }, { p: [x, R + 0.07, -88.6], w: 6 } /* the wall ends here, for the bots too */, { p: [x, R + 0.07, -94], w: 6, tag: 'top' },
  ];
  const roof: RouteNode[] = [{ p: [36, R + 0.07, -100], w: 6.4 }, { p: [25, R + 0.07, -105], w: 7, tag: 'roof' }, { p: [10, R + 0.07, -106.6], w: 7 }, { p: [-8, R + 0.07, -106.4], w: 7, tag: 'hole' }];
  const inside: RouteNode[] = [
    { p: [-20, F2, lane2], w: 6.5, tag: 'corridor' }, { p: [0, F2, lane2], w: 6.5, tag: 'landing' }, ...arc([17, (lane1 + lane2) / 2], 16, 180, 0, F2, F2, 4).map((p) => ({ p, w: 6.2, slow: 0.9 })), { p: [stairs[1] - 1, F2, lane1 - 1], w: 5.6, tag: 'down' }, { p: [stairs[0] - 2, H + 0.04, lane1 - 1.4], w: 5.6 }, { p: [-54, H + 0.04, lane1 - 1.4], w: 5.6 }, { p: [SCHOOL.x0, H + 0.04, lane1 - 1], w: 5.6, tag: 'door' }, { p: [-91, H + 0.04, lane1], w: 7, tag: 'yard' },
  ];
  const hill = bank.nodes(12, { w: W - 0.6 }); tag(hill, 'gate', [-120, H, -98]); tag(hill, 'foot', [-94, 5, -178]); tag(hill, 'river', [-20, 3, -178]); tag(hill, 'bend', [50, 3, -176]); hill.pop();
  return [...late, ...up, ...roof, ...chute.nodes(8, { w: 4.4, slow: 0.88 }), ...inside, ...hill, ...home];
}
