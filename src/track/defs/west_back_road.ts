// THE TAIL END, part 2: what had to be built so that one can go the other way. Three books up to the ogre's roof, a road to the rim of his rock, his trousers for a ladder out of the river, and a gangplank from the train.
import { Euler } from 'three';
import * as F from '../feats.ts';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, DARK, GOLD, INK } from './west_look.ts';
import { cowboot } from './west_town.ts';
import { along, arc, BEND, DECK, flat, laneX, LEAP, RIVER, START, STATION, U, W, Y } from './west_plan.ts';
import { BOARDS, BOOKS, DOWN_AT, EDGE, GARLAND, GNAWED, N, RIM, RIM_END, riser, stair, topOf, TROUSERS, TUNNEL } from './west_back_plan.ts';
import { LIFT } from './west_river.ts';
import type { Roads } from './west_road.ts';

/** What the backs of the books say, lap by lap. */
const SPINES: [string, string, string][] = [['HAPPILY', 'FAIRLY HAPPILY', 'MOSTLY'], ['EVER', 'MORE OR LESS', 'ALL RIGHT'], ['AFTER', 'AFTERWARDS', 'SINCE THEN'], ['THE END', 'THE END?', 'THE START']];
const CLOTH = ['spineRed', 'spineTeal', 'spinePlum', 'spineRust'];

/** From here on the mouse's pipe climbs through the lid of the first book. A thinner volume lies on top of it. */
const DUCT = 54;

/** Stamped into the covers in gold, the right way up for whoever climbs: a paw, a boot, a crown. */
function stamp(k: TrackKit, i: number, y: number, z: number): void {
  const leaf = (pts: [number, number][]): void => { k.extrude(pts.map(([x, up]): [number, number] => [x, -up]), 0.07, { ...flat(GOLD, [0, y + 0.045, z]), rot: [-90, 0, 0] }); }, dot = (x: number, up: number, r: number, squash = 1): void => { k.cyl(r, 0.07, { ...flat(GOLD, [x, y + 0.01, z + up], { sides: 18 }), scale: [1, 1, squash] }); };
  k.deco(() => {
    if (i === 0) { dot(0, -1.4, 2.5, 0.8); for (const [x, up] of [[-3, 1.1], [-1.1, 2.7], [1.1, 2.7], [3, 1.1]] as const) dot(x, up, 0.95, 1.25); }
    else if (i === 1) { leaf([[-1.6, 4], [1.6, 4], [1.4, -1], [-3.6, -2.2], [-4, -3.4], [1.8, -3.4], [1.8, -2.6], [2, 1]].reverse() as [number, number][]); dot(3, -2.8, 0.6); }
    else { leaf([[-3.6, -2.6], [3.6, -2.6], [4.2, 2.6], [2, 0.4], [0, 3.6], [-2, 0.4], [-4.2, 2.6]]); for (const [x, up] of [[-4.2, 3.2], [0, 4.2], [4.2, 3.2]] as const) dot(x, up, 0.55); }
    for (const q of [-1, 1]) for (const e of [-1, 1]) dot(q * 6.6, e * 5.2, 0.5);
  });
}

/** Each book is one leap and three bounds of the claws high; the title is on its back, which is what one runs at. */
function books(k: TrackKit): void {
  k.group({ at: stair(0, 0), rot: BOOKS.yaw }, () => {
    for (let i = 0; i < 4; i++) {
      const s = riser(i), y0 = i ? topOf(i - 1) : 4, y1 = topOf(i), last = i === 3, h = y1 - topOf(i - 1), half = last ? 7.4 : i ? BOOKS.half - i * 0.7 : 13.6, at = i ? 0 : -6, long = last ? 1.9 : riser(3) + 0.6 - s;
      // the back, bound in cloth that has been climbed before
      if (i) k.box(half * 2, y1 - y0 - (last ? 0.03 : 0.5), last ? 1.9 : 1.5, { mat: CLOTH[i], at: [0, y0, s + (last ? 0.95 : 0.75)] });
      else { const { side, w: gw, h: gh } = GNAWED, l = side - gw / 2, r = side + gw / 2, t = y1 - 0.5, piece = (a: number, b: number, c: number, d: number): void => { k.box(b - a, d - c, 1.5, { mat: CLOTH[0], at: [(a + b) / 2, c, s + 0.75] }); }; piece(-half, l, y0, t); piece(r, half, y0, t); piece(l, r, BOOKS.foot + gh, t); piece(l, r, y0, BOOKS.foot - 0.05); }
      if (!last) {
        stamp(k, i, y1, s + 11.5);
        // the first one is hollow on its left: somebody lives in it
        const leaves = (a: number, b: number, from: number, to: number, up = 0): void => { k.box(b - a, y1 - y0 - 0.9 - up, to - from, { mat: 'pages', at: [(a + b) / 2, y0 + up, (from + to) / 2] }); }, e = s + long - 0.7;
        if (i === 1) { leaves(0.5 - half, 5.6, s + 1.5, e); leaves(5.6, half - 0.5, s + 1.5, DUCT); leaves(5.6, half - 0.5, DUCT, e, 4.4); } else if (i) leaves(0.5 - half, half - 0.5, s + 1.5, e); else { leaves(0.5 - half, 0.4, s + 1.5, 46); leaves(0.5 - half, 2.4, 46, e); leaves(half - 0.8, half - 0.5, s + 1.5, 45); }
        const lid = (a: number, b: number, from: number, to: number): void => { k.box(b - a, 0.5, to - from, { mat: 'cover', tint: ['#ffd9a8', '#c6ece4', '#e8cff4'][i], at: [(a + b) / 2, y1 - 0.5, (from + to) / 2] }); }, w = half + 0.3;
        if (i) lid(-w, w, s - 0.3, s + long); else { lid(-w, w, s - 0.3, DUCT); lid(-w, 3, DUCT, s + long); }
        if (!i) { const c = topOf(1) + 2.2; k.box(10.4, c - y1 - 2.2, 13, { mat: 'spineRust', at: [14.4, y1 + 2.2, DUCT + 6.5] }); k.box(14, 2.4, 0.9, { mat: 'spineRust', at: [12.6, y1 - 0.1, DUCT + 0.45] }); }
        k.deco(() => { for (const q of [-1, 1]) { const l = i || q < 0 ? long - 1 : DUCT - s - 1; k.box(0.5, 0.05, l, { ...flat(GOLD, [q * (half - 1), y1 + 0.02, s + 0.5 + l / 2]) }); } });
      }
      const m = topOf(i - 1) + h * 0.6; k.deco(() => { for (const y of [topOf(i - 1) + 0.7, y1 - 1.3]) k.box(half * 2 + 0.1, 0.35, 0.2, flat(GOLD, [0, y, s - 0.02])); k.box(i ? half * 1.72 : 14, 4.3, 0.14, flat(CREAM, [at, m - 2.15, s - 0.05])); });
      const say = SPINES[i].map((big) => ({ big })); k.board({ at: [at, m, s - 0.16], rot: 180, size: [i ? half * 1.62 : 13.2, 3.9], fg: INK, bg: CREAM, glow: 0.25, words: (_t, c) => say[Math.max(0, Math.min(2, c.leaderLap - 1))] });
    }
  });
}

/** A line of bulbs and little flags; the present it is tied to is the way up. */
function garland(k: TrackKit): void {
  k.rail(GARLAND, { r: 0.17, mat: 'paint', tint: '#5a3a48' });
  k.road(BOARDS.map((p) => ({ p, w: 3.4 })), { mat: 'planks', side: 'beam', thick: 1.2 });
  k.group({ at: stair(0, 13.1, -17.4), rot: BOOKS.yaw }, () => { k.box(6, 6.4, 16, { mat: 'paint', tint: '#e8557a', at: [0, -3.8, 0] }); k.wedge(6, 6.4, 14, { mat: 'planks', at: [0, -3.8, -15] }); k.deco(() => { for (const q of [-1.6, 1.6]) k.box(0.9, 0.06, 16.04, flat(GOLD, [q, 2.6, 0])); }); });
  const P = k.curve(GARLAND.map((p) => ({ p })), { step: 1 }); let n = 0;
  k.deco(() => { for (let s = 5; s < P.length - 2; s += 3.1) { const f = P.at(s), c = ['#ff5d6c', '#ffcf3a', '#4fc8c0', '#b07af0'][n++ % 4]; if (n % 2) k.ball(0.42, { mat: 'glow', tint: c, at: [f.pos.x, f.pos.y - 0.7, f.pos.z], seg: 7 }); else { const yaw = Math.atan2(f.tan.x, f.tan.z) * 180 / Math.PI + 90; k.extrude([[-0.8, 0], [0.8, 0], [0, -1.7]], 0.14, { mat: 'leaf', tint: c, at: [f.pos.x, f.pos.y - 0.15, f.pos.z], rot: yaw }); } } });
  // poles that hold it up, on the outside of the books
  for (const i of [1, 2, 3]) { const g = GARLAND[i]; k.cyl(0.4, g[1] - 4, { ...flat(DARK, [g[0] - 0.8 * Math.cos(BOOKS.yaw * Math.PI / 180), 4, g[2] + 0.8 * Math.sin(BOOKS.yaw * Math.PI / 180)], { sides: 7, r2: 0.3 }), solid: false }); }
}

/** The mouse's front door. Until the last lap it is not one. Behind it a pipe, as in his barn, so that nobody leaves by the pages. */
function door(k: TrackKit): void {
  k.sweep(TUNNEL.map((p) => ({ p })), () => [[-3.6, 6.4], [-4.5, 5.2], [-4.6, 1.4], [-3.6, 0.1], [0, 0], [3.6, 0.1], [4.6, 1.4], [4.5, 5.2], [3.6, 6.4], [0, 6.7], [-3.6, 6.4]], { mat: 'pages' });
  const { side, w, h } = GNAWED, yaw = BOOKS.yaw * Math.PI / 180, at = stair(BOOKS.first, BOOKS.foot, side), e = new Euler();
  k.group({ at: stair(0, 0), rot: BOOKS.yaw }, () => k.deco(() => { for (let i = 0; i < 13; i++) { const a = (i / 12) * Math.PI, x = Math.cos(a) * (w / 2 + 0.2), y = Math.sin(a) * 3 + h - 2.7; k.ball(0.62 + (i % 3) * 0.16, { mat: 'pages', at: [side + x, BOOKS.foot + (i === 0 || i === 12 ? 1.2 : y), BOOKS.first - 0.1], seg: 6 }); } }));
  k.mover('gnawed', { motion: (_t, p, q, c) => { p.set(at[0], at[1] - (c.finalT < 0 ? 0 : F.ease(1, 2.4, c.finalT)) * 9.5, at[2]); q.setFromEuler(e.set(0, yaw, 0)); }, build: () => { k.box(w, h + 0.3, 0.7, { mat: 'spineTeal', at: [0, -0.2, 0.2] }); k.deco(() => k.box(7.4, 3.6, 0.12, flat(CREAM, [0, 1.7, -0.2]))); k.sign({ at: [0, 3.5, -0.3], rot: 180, size: [6.8, 3], text: 'NOBODY HERE\nEITHER', fg: INK }); } });
}

/** Over the top of his rock: a road, a fence on neither side, and nothing at the end of it. */
function rim(k: TrackKit): void {
  k.road(RIM.slice(1).map((p) => ({ p, w: 7.4 })), { mat: 'road', thick: 1.2, side: 'earth' }); k.road(EDGE.slice(1).map((p) => ({ p, w: 4 })), { mat: 'planks', thick: 0.8, side: 'beam' });
}

/** They are his second-best ones. Corduroy: claws hold in it as long as one likes. */
function trousers(k: TrackKit): void {
  const { x, half } = TROUSERS, d = DECK.x1 - x, m = (DECK.x1 + x) / 2, y0 = Y.bed - 0.4, top = Y.deck;
  k.box(-d, top - y0, half * 2, { mat: 'corduroy', at: [m, y0, DECK.z] });
  k.deco(() => {
    k.box(-d + 0.5, 1.9, half * 2 + 0.5, { ...flat('#8a4a2c', [m + 0.1, top - 2.3, DECK.z]) }); k.box(0.5, 2.7, 3.2, flat(GOLD, [x + 0.35, top - 2.7, DECK.z])); k.box(0.55, 1.4, 1.8, flat('#8a4a2c', [x + 0.4, top - 2.05, DECK.z]));
    k.box(0.12, top - y0 - 7.4, 0.8, flat('#123a6a', [x + 0.05, y0, DECK.z])); // between the legs
    for (const q of [-1, 1]) { k.box(0.35, 3.9, 4.6, flat('#4a92e0', [x + 0.12, 0.2, DECK.z + q * 4.9])); k.box(0.4, 0.4, 4.8, flat('#ffe2a0', [x + 0.14, 4, DECK.z + q * 4.9])); k.box(0.7, 3.4, 1.3, flat('#d99a5a', [x + 0.2, top - 2.2, DECK.z + q * 6.6], { rot: 0 })); }
    // a patch, with stitches. He sews himself
    k.box(0.3, 3.2, 3.6, { ...flat('#ffb52e', [x + 0.1, -5.4, DECK.z - 4.6]), rot: [6, 0, 0] });
  });
}

/** What the flood has been hiding: the river's own bed, dry on the last lap only, with everything that has ever been dropped into it. It runs a little downhill of the truth, which is why it is quick. */
function dry(k: TrackKit): void {
  const y = Y.bed + 0.9, P: V3[] = [[TROUSERS.x + 0.2, y, DECK.z], ...RIVER.slice(1, -1).map(([x, , z]): V3 => [x, y, z]), [81, y, -28.2]]; // its end lies under the gangway
  k.road(P.map((p) => ({ p, w: 7.8 })), { mat: 'mud', thick: 1.1, side: 'earth' });
  for (const [x, z, yaw] of [[81, -47, 180], [45, -90, -90], [22, -90, -90]] as const) k.boostPad([x, y + 0.06, z], yaw, { w: 6, l: 5 });
  // the hole the plug belongs to
  k.group({ at: [81, y, -37.6] }, () => k.deco(() => { k.cyl(2.9, 0.06, flat('#d8dfe8', [0, 0.01, 0], { sides: 20 })); k.cyl(2.3, 0.08, flat('#2b2b38', [0, 0.02, 0], { sides: 20 })); for (const r of [0, 90]) k.box(4.5, 0.05, 0.5, flat('#d8dfe8', [0, 0.09, 0], { rot: r })); }));
  // boots, all of them left ones
  for (const [x, z, r, c] of [[74.4, -36, 70, '#c4552f'], [87.4, -50, 200, '#2f9fa8'], [58, -81, 20, '#7a4ab0'], [33, -96.6, 140, '#e2a03a'], [7, -83.6, 250, '#c4552f']] as const) cowboot(k, [x, y - 0.1, z], 0.8, r, c, { spur: false });
}

/** From the roof of the wagon up to the platform. It hangs a hand's breadth over the train, which comes out below it. */
function gangplank(k: TrackKit): void {
  const { x, edge, y } = STATION, z0 = 16.5, y0 = Y.wagon + 0.12;
  k.road([[x, y0, z0], [x, y0 + 0.05, z0 + 1], [x, y + 0.02, edge + 0.6]].map((p) => ({ p: p as V3, w: 5.6 })), { mat: 'planks', side: 'beam', thick: 0.35, straight: true, surf: 'ramp' });
  k.deco(() => { for (const q of [-1, 1]) k.tube([[x + q * 5.6, y0 + 0.2, z0 + 1], [x + q * 6.6, y + 7, edge + 1]], 0.14, { ...flat(CREAM, [0, 0, 0]), sides: 5, straight: true }); for (let i = 0; i < 3; i++) k.box(10.4, 0.05, 0.9, flat(GOLD, [x, y0 + ((y - y0) * (i * 3.6 + 3.2)) / (edge - z0) + 0.1, z0 + 3 + i * 3.6], { rot: [-9.2, 0, 0] })); });
}

/** Boards round the ramp of the platform, down to the ground: whoever falls off there lands beside them and not in the dark underneath, and whoever comes along the rails is led past. */
function skirt(k: TrackKit): void {
  const { x, foot, top, y } = STATION, end = foot - 4, under = (z: number): number => Math.min(y, (y * (foot - z)) / (foot - top)) - 0.9, side = (at: number, from: number): void => { k.extrude([[-end, 0], [-from, 0], [-from, under(from)], ...(from < top ? [[-top, under(top)] as [number, number]] : []), [-end, 0.1]], 0.4, { mat: 'planks', surf: 'slick', at: [at, 0, 0], rot: 90 }); };
  side(x + W - 0.1, 74); side(x - W + 0.1, 58);
  // and slantwise under it, from one side to the other
  k.group({ at: [x, 0, 66], rot: -45 }, () => { k.extrude([[-11.2, 0], [11.2, 0], [11.2, under(74)], [-5.6, under(top)], [-11.2, under(58)]], 0.4, { mat: 'planks', surf: 'slick' }); k.sign({ at: [1, 4, -0.26], rot: 180, size: [13, 3.8], text: 'STILL NOWHERE\nIN PARTICULAR', fg: CREAM }); });
  k.sign({ at: [x + W + 0.16, 2.6, 80], rot: 90, size: [6.6, 2.2], text: 'NO CATS\nUNDER HERE', fg: CREAM });
}

export function newRoads(k: TrackKit): void { books(k); door(k); garland(k); rim(k); trousers(k); dry(k); skirt(k); gangplank(k); }

export function mainRoute(r: Roads): RouteNode[] {
  const tag = (list: RouteNode[], name: string, near: V3): void => { let b = Infinity, n = list[0]; for (const q of list) { const d = Math.hypot(q.p[0] - near[0], (q.p[1] - near[1]) * 0.5, q.p[2] - near[2]); if (d < b) { b = d; n = q; } } n.tag = name; };
  const all = r.town.nodes(12, { w: W - 0.8 }), cut = all.findIndex((n) => n.p[0] < START.line && n.p[2] > START.z - 1), up = all.slice(0, cut).reverse(), home = all.slice(cut).reverse();
  if (up[0].p[0] - START.line < 6) up.shift(); up.unshift({ p: [START.line, U, START.z], w: W - 0.8, tag: 'line' }); while (up[up.length - 1].p[2] < 78) up.pop(); tag(up, 'dune', [laneX(142), 0, 142]);
  const climbs: RouteNode[] = []; for (let i = 0; i < 4; i++) { const s = riser(i), y = topOf(i - 1), t = topOf(i), w = i < 3 ? 7 : 6; climbs.push(N(stair(s - 8.5, y, i ? 0 : -3.4), w, { jump: 'hold', ...(i ? {} : { tag: 'books' }) }), N(stair(s - 0.7, y + 4.2, i ? 0 : -3.4), w, { climb: true }), N(i < 3 ? stair(s + 4.5, t, i ? 0 : -2) : [LEAP[0] + 0.5, LEAP[1], LEAP[2] - 4], w, i < 3 ? {} : { tag: 'roof' })); }
  const tiles = r.roof.nodes(10, { w: 6.4 }).reverse().filter((n) => n.p[0] > 215 && n.p[2] < -6); tag(tiles, 'tiles', [236, 47, -53]);
  const rimway = RIM.slice(1).map((p) => N(p, 6.4)); rimway[0].tag = 'yard'; rimway[2].tag = 'edge'; rimway[3].tag = 'over'; Object.assign(rimway[rimway.length - 1], { p: [RIM_END[0] + 0.3, RIM_END[1], RIM_END[2] - 1], jump: 'glide', tag: 'rim' });
  const y = (x: number): number => 4.6 + U + (5 * (x - 81)) / 72, bend = arc([117, 44], 36, DOWN_AT, -90, 0, 0, 7).map(([x, , z]): V3 => [x, y(x), z]), D = bend[0], air = (t: number, h: number): RouteNode => N([RIM_END[0] + (D[0] - RIM_END[0]) * t, h, RIM_END[2] + (D[2] - RIM_END[2]) * t], 7, { air: true });
  const fields = [air(0.3, 38), air(0.55, 32), air(0.78, 22), ...along(bend, { w: 6 /* the inside of the bend, away from the bank */ })]; fields[3].tag = 'landing'; fields[3].w = 8; tag(fields, 'apex', [117, 7, 80]); tag(fields, 'corn', [81, 4.6, 44]);
  const bank: RouteNode[] = [N([81, 4, 32], 7), N([81, 2, 18], 7, { tag: 'bank' }), N([81, -2.4, 0], 7), N([81, Y.bed + 0.9 + LIFT, -16], 6.4), N([81, Y.bed + 0.9 + LIFT, -30], 6.4)];
  const river = along(RIVER.slice(1, -1).reverse(), { w: 6.6 }).filter((n) => n.p[0] > 30).map((n) => ({ ...n, p: [n.p[0], Y.bed + 0.9 + LIFT, n.p[2]] as V3 })); tag(river, 'river', [70, 0, -80]);
  const deck: RouteNode[] = [N([TROUSERS.x + 9, Y.bed + 0.9 + LIFT, DECK.z], 6.4, { jump: 'hold', tag: 'trousers' }), N([TROUSERS.x + 0.7, 1.4, DECK.z], 6, { climb: true }), N([TROUSERS.x - 4.4, Y.deck, DECK.z], 7, { tag: 'deck' }), N([DECK.x0 + 20, Y.deck, DECK.z], 7), N([DECK.x0 + 5, Y.deck, DECK.z], 6, { tag: 'plank' })];
  const train: RouteNode[] = [...along(arc(BEND.at, BEND.r, 186, 270, Y.wagon, Y.wagon, 7), { w: 4.4 }), N([STATION.x, Y.wagon, -8], 4.4, { tag: 'train' }), N([STATION.x, Y.wagon, 6], 4.4), N([STATION.x, Y.wagon + 0.1, 16.8], 4.6), N([STATION.x, STATION.y, STATION.edge + 3], 5.4, { tag: 'platform' }), N([STATION.x, STATION.y, 48], 6.6), N([STATION.x, STATION.y, STATION.top - 1], 7), N([STATION.x, STATION.y * 0.5, (STATION.foot + STATION.top) / 2], 7), N([STATION.x, 0.2, STATION.foot], 7, { tag: 'foot' })];
  home.shift(); tag(home, 'street', [-88, U, 138]); tag(home, 'boot', [-60, U, 155]); tag(home, 'mill', [30, U, START.z]); if (home[home.length - 1].p[0] > START.line - 6) home.pop();
  return [...up, ...climbs, ...tiles, ...rimway, ...fields, ...bank, ...river, ...deck, ...train, ...home];
}
