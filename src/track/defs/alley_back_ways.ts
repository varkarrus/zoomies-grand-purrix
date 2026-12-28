// Unplugged, part 4: the other ways. Over the roofs to the hatch, along the dead power line, below the fish, head first off the high roofs, down the washing line,
// across the lap of the lucky cat, and the fan that throws everybody up to the bar as soon as it has power again.
import { Quaternion, Vector3 } from 'three';
import type { Motion, RouteNode, V3 } from '../../core/types.ts';
import { arc, block, BLOCK, E, N, neon, node, P, ROOF, S, TOP, W } from './alley_city.ts';
import { BENCH, HAT, HATS } from './alley_bar.ts';
import { netY } from './alley_fish.ts';
import { DECK, galleryNodes, lane } from './alley_street.ts';
import { power } from './alley_back_dark.ts';
import type { DarkKit } from './alley_back_dark.ts';

const fly = (u: number, y: number, v: number, w = 4): RouteNode => node(u, y, v, w, { air: true });
/** A rice cake to bounce on. */
function cake(k: DarkKit, at: V3, r: number, mat: string): void { k.lathe([[5.9, 0], [5.7, 0.5], [4.9, 1.05], [3.4, 1.5], [1.6, 1.75], [0, 1.8]].map(([a, b]) => [(a * r) / 5.9, b] as [number, number]), { mat, at, sides: 26 }); k.ball(1, { mat: 'coral', part: 0.5, squash: 0.4, at: [at[0], at[1] + 1.75, at[2]], solid: false }); }

// ------------------------------------------------------------------------------------------------ over the roofs

/** The gangway: from the roof next to the karaoke bar down to the street, inside the bend. From up there a leap ends in the wall opposite. */
const WIDE = 2.8;
export const GANG: RouteNode[] = [node(-148.6, DECK + 0.03, -126, WIDE), node(-155.6, DECK + 0.03, -131.8, WIDE, { slow: 0.86 }), ...([[172, 19.5, 14.8], [192, 20, 10.6], [211, 20.4, 6.6], [229, 20.8, 2.9], [244, 21.2, 0.06]] as const).map(([a, r, y]) => arc(-166, -118, r, a, a, y, WIDE, 1)[0])];
function gangway(k: DarkKit): void {
  k.road(GANG.map((n) => ({ p: n.p, w: n.w })), { mat: 'boards', side: 'boards', thick: 0.5 });
  const F = k.curve(GANG.map((n) => ({ p: n.p, w: n.w }))).frames.filter((f, i, all) => f.pos.y > 1.2 && (i % 3 === 0 || all[i + 3]?.pos.y <= 1.2)), rim = F.map((f): V3 => { const q = Math.sign(f.right.x * (f.pos.x - 166) + f.right.z * (f.pos.z + 118)) || 1; return [f.pos.x + f.right.x * q * f.w, f.pos.y, f.pos.z + f.right.z * q * f.w]; });
  for (let i = 1; i < rim.length; i++) { const a = rim[i - 1], b = rim[i]; k.quad([b[0], 0, b[2]], [a[0], 0, a[2]], [a[0], a[1] + 4, a[2]], [b[0], b[1] + 4, b[2]], { mat: 'wire' }); if (i % 2) k.cyl(0.16, a[1] + 4.2, { mat: 'iron', at: [a[0], 0, a[2]], solid: false, sides: 5 }); }
  k.tube(rim.map((q): V3 => [q[0], q[1] + 4, q[2]]), 0.16, { mat: 'iron', solid: false, sides: 5 });
  k.road([P(-143.4, DECK + 0.08, -118.6), P(-146.6, DECK + 0.08, -122), P(-150.4, DECK + 0.08, -127.4)].map((p) => ({ p, w: 5 })), { mat: 'laneDeck', thick: 0, solid: false });
}
/** Up the gallery, off an awning onto the roofs, in at one door of the karaoke bar, past the singer, out at the other, and down a gangway round the inside of the bend. */
function roofs(k: DarkKit): void {
  gangway(k); k.boostPad(P(-189, 0.09, -115.4), N - 10, { w: 4.4, l: 5.4 }); k.box(2.4, 3.4, 9, { mat: 'boards', surf: 'slick', at: P(-26.9, 0, -112), rot: -4 }); // no gap between the gallery and the house to run into
  k.bouncePad(P(-70, 10.98, -136), { r: 3, power: 39 });
  // whoever comes up here comes fast and turning, so today there is wire along the outside of the bend
  const edge: V3[] = [P(-14.4, 0, -107.6), P(-18.4, 0.3, -112.6), ...galleryNodes(3).slice(4, 9).reverse().map((n): V3 => [42 + ((n.p[0] - 42) * 21.7) / 18, n.p[1], -118 + ((n.p[2] + 118) * 21.7) / 18]).slice(0, -1), P(-44, 7.6, -139), P(-62, 10.2, -139)];
  const rim = k.curve(edge.map((q) => ({ p: q }))).frames.map((f): V3 => [f.pos.x, f.pos.y, f.pos.z]); for (let i = 1; i < rim.length; i++) { const a = rim[i - 1], b = rim[i]; k.quad(b, a, [a[0], a[1] + 4, a[2]], [b[0], b[1] + 4, b[2]], { mat: 'wire' }); } k.tube(rim.map((q): V3 => [q[0], q[1] + 4, q[2]]), 0.16, { mat: 'iron', solid: false, sides: 5 }); for (let i = 0; i < rim.length; i += 5) k.cyl(0.16, 4.2, { mat: 'iron', at: rim[i], solid: false, sides: 5 });
  const up = galleryNodes(3.2).reverse().slice(1); // the front's gallery, from the market up
  k.alt('roofs', { from: 'off', to: 'landing', weight: 0.4, skill: 0.35 }, [node(-4, 0, -91, 4), node(-10.4, 0, -97, 3), node(-16, 0, -102.6, 3), ...up.filter((n) => n.p[0] < 65), node(-69.6, 11, -136, 2.6, { air: true }), fly(-78, 20, -133.4), fly(-90, 24.6, -127), fly(-100, 22.4, -120), node(-107, DECK, -116.4, 4), node(-113, DECK, -118.4, 4), node(-121, DECK, -118.6, 4), node(-132, DECK, -118.4, 4), node(-143, DECK, -120.4, 4), ...GANG, arc(-166, -118, 22.6, 262, 262, 0, 6, 1)[0], node(-191.6, 0, -110.5, 6)]);
}

// ------------------------------------------------------------------------------------------------ the power line

/** The front's power line, begun a little earlier, above the last hat, and hanging down over the tin roofs at the other end. */
export const DEAD: V3[] = [P(-98, 33.6, -15.6), P(-90, 34.4, -15.5), P(-75.5, 36, -15), P(-44, 35.4, -16.3), P(8, 36, -17), P(56, 37.3, -17.2), P(76, 38, -16.4), P(94, 38.2, -13), P(114, 36.8, -9.6), P(133, 35, -7.4)];
/** Where it is only mostly dead: it crackles for a second, then it bites, briefly. One can leap over it. */
const FIZZ = P(30, 36.75, -17.1), spit = (t: number): number => { const c = (((t + 4.6) / 7.5) % 1 + 1) % 1; return c < 0.776 ? 0 : c < 0.92 ? 0.35 : c < 0.968 ? 1 : 0; };
function powerLine(k: DarkKit): void {
  k.rail(DEAD, { mat: 'cable', r: 0.17 }); cake(k, P(-168.6, TOP - 0.5, 5.6), 3, 'dango');
  k.mover('fizz', { solid: false, castShadow: false, motion: (t, p, q) => { const s = spit(t), z = Math.floor(t * 17); p.set(FIZZ[0], s ? FIZZ[1] + (s < 1 ? 0.1 : 0.4) : -900, FIZZ[2]); const a = z * 2.4; q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, hazard: { kind: 'spin', radius: 0.9, when: (t) => spit(t) === 1 }, build: () => { for (let i = 0; i < 5; i++) { const a = i * 2.51, r = 0.9 + (i % 3) * 0.5; k.tube([[0, 0, 0], [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.6 + 0.3, 0.3], [Math.cos(a) * r, Math.sin(a) * r, -0.2]], 0.08, { mat: 'spark', sides: 4, straight: true, step: 5 }); } k.ball(0.3, { mat: 'spark', seg: 8 }); } });
  k.boostPad(P(142.4, 32.02, -6.9), E + 8, { w: 4.6, l: 6, power: 1.6 }); // where the line lets go of you; beside the way of those who come through the fish
  const rail = (p: V3) => ({ p: [p[0], p[1] + 0.17, p[2]] as V3, w: 1, rail: true });
  k.alt('wire', { from: 'corner0', to: 'spring', weight: 0.35, skill: 0.5 }, [...arc(-176, -22, 24, 292, 345, TOP, 3.6, 3), node(-176, TOP, 4, 3), node(-169.4, TOP + 1, 5.3, 2.2, { air: true }), fly(-157, 33.6, -5), fly(-149, 36, -11), node(-139, HAT + 0.3, -14.6, 3, { air: true }), node(HATS[1] + 3, HAT + 0.3, -15.5, 3, { air: true }), node(HATS[0] + 1, HAT + 0.3, -15.5, 3, { air: true }), ...DEAD.slice(2, -1).map(rail), { ...rail(DEAD[DEAD.length - 1]), rail: false, air: true }, node(145, 32, -6, 5), node(153, 32, -4.4, 5)]);
}

// ------------------------------------------------------------------------------------------------ below the fish

/** Out by the side window, along one hoarding, over the cat net, along the other one, and up the lean-to. */
function low(k: DarkKit): void {
  k.box(8.2, 16.4, 0.8, { mat: 'sisal', at: P(24.4, 12, 27), rot: -20.4 }); // slanting, so that nobody runs into the end of the board
  // somebody is drying a bed sheet on the cat net, pulled tight: nothing on the pond has more spring
  k.quad(P(-15.5, netY(18) + 0.12, 18), P(14.4, netY(18) + 0.12, 18), P(14.4, netY(25.4) + 0.12, 25.4), P(-15.5, netY(25.4) + 0.12, 25.4), { mat: 'sheet' });
  // and the duvet cover next to it, for whoever comes too fast for the sheet
  k.quad(P(15.6, 8.3, 20.4), P(37, 7.4, 20.4), P(37, 7.2, 25.1), P(15.6, 8.1, 25.1), { mat: 'sheet' }); k.deco(() => { for (const [u, v] of [[15.6, 20.4], [37, 20.4]]) k.cyl(0.22, 11.5, { mat: 'boards', at: P(u, -2.6, v), sides: 6 }); k.tube([P(15.6, 8.4, 20.4), P(37, 7.5, 20.4)], 0.12, { mat: 'rope', straight: true, step: 30, sides: 5 }); });
  block(k, 85.6, 86, 9, 23.9, 12, 25.2, { mat: 'sisal' }); for (const v of [12.2, 25]) neon(k, [P(85.5, 9, v), P(85.5, 23.8, v)], 'cyan', 0.18);
  block(k, -121.95, -114.4, BENCH, TOP - 0.08, 8.1, 8.7, { mat: 'sisal' }); // the front's mat, up to the board: whoever slips off the counter here is back on it at once
  k.wedge(7, TOP - BENCH, 20, { mat: 'boards', at: P(-104.4, BENCH, 11.1), rot: E + 204 }); k.box(7, TOP - BENCH - 0.05, 0.3, { mat: 'sisal', at: P(-113.7, BENCH, 7), rot: E + 24 }); // a serving board leans on the counter: a leap down to the bench would end behind the bench
  k.boostPad(P(100, 26.98, 19), [-12, E, 0], { w: 5 }); k.boostPad(P(-90.5, BENCH + 0.02, 17.2), E + 24, { w: 5, l: 5 });
  k.alt('billboard', { from: 'counter', to: 'tin', weight: 0.35, skill: 0.4 }, [node(-126, TOP, 1, 4), node(-114, TOP, 6.6, 3), node(-104.4, 16, 11, 3), node(-95, BENCH, 15.2, 3.2), node(-88, BENCH, 18.2, 3.4), node(-81, BENCH, 21, 3.4, { jump: 'hold' }), node(-68, 14.6, 24.5, 2, { wall: 'L' }), node(-34, 14.4, 24.5, 2, { jump: 'tap' }), node(2, netY(21.8), 21.8, 3, { air: true }), node(17, 19.6, 22, 3, { air: true }), node(31, 18.6, 22.4, 3, { air: true }), node(44, 17.6, 24.4, 2, { wall: 'L' }), node(78, 18.6, 24.4, 2, { jump: 'hold' }), node(85, 20.4, 21.4, 3, { climb: true }), node(89, 24.6, 20, 3), node(105, 28, 18.5, 4), node(121, 31.4, 15, 4), node(130, 32, 7, 5)]);
}

// ------------------------------------------------------------------------------------------------ head first

/** Off the inside of the high roofs into the courtyard, where the front has its shaft, and home through the street below the stairs. */
function dive(k: DarkKit): void {
  k.box(15, 1.3, 20, { mat: 'ticking', at: P(222, 0, 60), round: 0.5 }); for (const x of [-4.2, 4.2]) k.box(6.4, 1, 4, { mat: 'pillow', at: P(222 + x, 1.1, 53), round: 0.45, rot: x * 1.4, solid: false });
  k.alt('dive', { from: 'spring', to: 'fork', weight: 0.4, skill: 0.4 }, [node(170.6, 34.1, 1, 4, { jump: 'hold' }), fly(181, 39.4, 2.6), fly(191, 40.2, 5), fly(200, 37.2, 8.6), node(207.4, ROOF, 13, 4), node(213, ROOF, 20, 4), node(216.6, ROOF, 27.4, 4, { air: true }), fly(219.6, 25, 42), fly(221.2, 12, 52), node(222, 1.3, 61, 4), ...arc(204, 65.5, 18, 62, 0, 0, 4, 3), node(190, 0, 83.5, 4), node(150, 0, 83.5, 4), node(100, 0, 83.5, 4), node(85, 0, 86, 4)]);
  lane(k, [node(222, 0, 70, 4.6), ...arc(204, 65.5, 18, 66, 0, 0, 4.6, 4), node(190, 0, 83.5, 4.6), node(150, 0, 83.5, 4.6), node(104, 0, 83.5, 4.6), node(91, 0, 84.1, 4.6), node(83.2, 0, 86, 4.6)], 'laneSide');
}

/** The washing line from the roof down to the corner of the hotel. */
export const LINEN: V3[] = [P(233, 37, 90.6), P(222, 36, 90), P(200, 32.4, 90), P(176, 28, 90), P(150, 21, 90), P(122, 15.6, 90), P(96, 9, 90), P(74, 4, 89.6), P(62, 2.4, 89)];
function washing(k: DarkKit): void {
  k.rail(LINEN, { mat: 'rope', r: 0.13 }); const rail = (p: V3, i: number): RouteNode => ({ p: [p[0], p[1] + 0.13, p[2]], w: 1, ...(i < LINEN.length - 2 ? { rail: true } : { air: true }) });
  k.alt('washing', { from: 'cinema', to: 'hotel', weight: 0.3, skill: 0.45 }, [node(260, ROOF, 58, 5), ...arc(232, 66.5, 26, 90, 25, ROOF, 4, 3), node(238, ROOF, 91, 3, { jump: 'hold' }), ...LINEN.slice(1).map(rail), node(50, 0, 89, 4)]);
}

/** Off the stairs onto the roof the lucky cat lives on, and over its cat net onto the home straight. */
function lap(k: DarkKit): void {
  k.wedge(5, 2.2, 7, { mat: 'boards', at: P(141, 11, 80.6), rot: W + 14, surf: 'ramp' });
  k.group({ at: P(141, 11, 80.6), rot: W + 14 }, () => { k.quad([-3.75, 0, 0], [-5, 0, 3.5], [-2.5, 2.2, 3.5], [-2.5, 0, -3.5], { mat: 'boards' }); k.quad([-3.75, 1.1, 3.5], [-5, 0, 3.5], [-2.5, 0, 3.5], [-2.5, 2.2, 3.5], { mat: 'boards' }); }); // whoever comes across from the stairs runs up its flank
  k.alt('lap', { from: 'flight2', to: 'market', weight: 0.4, skill: 0.4 }, [node(153, 12.7, 83, 3.4), node(146, 11, 81.6, 2.6), node(138, 13, 79.9, 2.6, { jump: 'hold' }), fly(130, 17.4, 78), node(120, BLOCK, 73, 4), node(104, BLOCK, 67, 5), node(76, BLOCK, 66, 5), node(42, BLOCK, 61, 4), node(29, BLOCK, 53, 3.5), node(21, BLOCK, 40, 3.5), node(17, BLOCK, 27.4, 3.4, { air: true }), fly(9, netY(6), 6), fly(3, netY(-14), -14, 4), node(0, 0, -36, 5)]);
}

/** Along the scratching board on the hotel's side, past the puddle, as on the front. */
function board(k: DarkKit): void { k.boostPad(P(80.8, 0.09, 97.3), W, { w: 3.6, l: 4.4 }); k.alt('scratch', { from: 'flight1', to: 'hotel', weight: 0.4, skill: 0.25 }, [node(92, 3, 96.6, 4), node(79, 0, 97.4, 3, { jump: 'hold' }), node(72, 4.6, 99.3, 2, { wall: 'R' }), node(42, 5, 99.3, 2, { jump: 'hold' }), node(28, 0, 94.6, 5)]); }

// ------------------------------------------------------------------------------------------------ the fan

/** The extractor fan of the noodle bar lies in the road in front of the shaft. For two laps it is a grating with somebody asleep on it. Then the power comes back. */
export const FAN = { u: -198, v: -93, r: 6.4 }, FLIGHT: V3[] = [P(-198, 10, -91), P(-198, 20.5, -86.4), P(-198, 27.4, -80), P(-198, 29.6, -73.6), P(-198.2, 27, -66), P(-198.3, 22.4, -58.4), P(-198.3, 20.4, -55)];
const UP = new Vector3(0, 1, 0), spin = new Quaternion();
/** The share of the last lap's DAWN at which this street gets its light. */
const HERE = 0.17;
function fan(k: DarkKit): void {
  const { u, v, r } = FAN; k.deco(() => { k.torus(r, 0.34, { mat: 'steelTrain', at: P(u, 0.1, v), scale: [1, 0.5, 1], seg: 34, sides: 6 }); k.cyl(r, 0.06, { mat: 'pit', at: P(u, 0.09, v), sides: 34 }); for (const q of [-1, 0, 1]) { k.box(0.24, 0.12, r * 2 * Math.sqrt(1 - (q * 0.5) ** 2), { mat: 'steelTrain', at: P(u + q * r * 0.5, 0.42, v) }); k.box(r * 2 * Math.sqrt(1 - (q * 0.5) ** 2), 0.12, 0.24, { mat: 'steelTrain', at: P(u, 0.36, v + q * r * 0.5) }); } });
  k.mover('blades', { solid: false, castShadow: false, motion: (t, p, q, c) => { const s = c.finalT - HERE * 27; p.set(-u, 0.2, v); q.copy(spin.setFromAxisAngle(UP, s < 0 ? 0.4 : 0.4 + (s < 2 ? s * s * 4 : 16 + (s - 2) * 16))); }, build: () => { for (let i = 0; i < 5; i++) k.group({ rot: i * 72 }, () => k.box(2.1, 0.1, r - 1, { mat: 'blade', at: [0.5, i * 0.02, r / 2 + 0.2] })); k.cyl(1.1, 0.24, { mat: 'steelTrain', sides: 14 }); } });
  k.mover('gust', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(-u, c.finalT > HERE * 27 + 1 ? 0.3 : -900, v); q.setFromAxisAngle(UP, t * 5); }, build: () => { for (const x of [0, 1, 2]) k.cyl(3 + x * 1.1, 16, { r2: 3.6 + x * 1.6, mat: 'steam', at: [0, 0, 0], rot: x * 50, sides: 14, open: true }); } });
  const on = (t: number, c: { finalT: number }): boolean => c.finalT > HERE * 27 + 0.6;
  k.zone('cannon', P(u, 2.4, v), [r * 1.7, 5, r * 1.7], { path: FLIGHT, power: 1.12, when: on }); k.zone('trigger', P(u, 3, v - 6), [16, 6, 8], { name: 'sfx:geyser', when: on });
  k.alt('fan', { from: 'landing', to: 'stove', when: 'final', instead: true, settle: HERE * 27 + 1 }, [node(u, 0, v - 4, 5), node(u, 1, v, 5, { air: true }), ...FLIGHT.map((p) => ({ p, w: 5, air: true })), node(-198.2, TOP, -46, 5)]);
}

// ------------------------------------------------------------------------------------------------ signs in the road

/** Signs that came down in the storm that cut the power. For two laps one runs over them; when the current reaches them they do what a sign with arrows on it says. */
export const FALLEN: [u: number, y: number, v: number, yaw: number, share: number, text: string][] = [
  [-76, 0.09, -152.4, W, 0.09, 'NEW'], [-124, 0.09, -148, W, 0.13, 'OPEN'], [-198, 0.09, -112, N, 0.16, 'EAT'], [-133, TOP, -1, E, 0.25, 'SOUP'], [-88, TOP, 0.4, E, 0.28, 'FISH'], [112, 32, 0, E, 0.5, 'HOT'], [238, ROOF + 0.09, 1.6, E - 20, 0.6, 'LIVE'], [260, ROOF + 0.09, 58, N, 0.64, 'MILK'], [198, 22, 94, W, 0.72, 'PURR'], [140, 11, 87, W, 0.78, 'NAPS'], [40, 0.09, 90, W, 0.84, 'YARN'], [-2.6, 0.09, 40, S, 0.88, 'HOME'], [0, 0.09, -36, S, 0.92, '9 V'],
];
function fallen(k: DarkKit): void {
  for (const [i, [u, y, v, yaw, share, text]] of FALLEN.entries()) {
    const flip = (on: boolean): Motion => (t, p, q, c) => { p.set(-u, power(share, t, c) === on ? y : -900, v); q.identity(); }, write = { font: 'display' as const, text };
    k.mover(`fallen${i}`, { solid: false, castShadow: false, motion: flip(false), build: () => k.own({ ...write, at: [0, 0.06, 0], rot: [-90, yaw + 180, 0], size: [6.6, 4.2], fg: '#77809f', bg: '#232743', border: '#5b648a' }) });
    k.mover(`sign${i}`, { castShadow: false, motion: flip(true), build: () => { const c = i % 2 ? '#ff3d8b' : '#ffa63d'; k.boostPad([0, 0.08, 0], yaw, { w: 7.4, l: 6, color: c, color2: '#fff1dc' }); k.light([0, 2.6, 0], c, { radius: 20, intensity: 1.4, look: 'any' }); k.group({ rot: yaw }, () => { k.own({ ...write, at: [0, 0.1, 5], rot: [-90, 180, 0], size: [7, 2.6], fg: c, bg: '#1a0f38', border: c, glow: 1.8 }); k.deco(() => { for (const q of [-1, 1]) { k.box(0.24, 0.24, 6.2, { mat: 'spark2', at: [q * 3.9, 0.06, 0] }); k.box(8, 0.24, 0.24, { mat: 'spark2', at: [0, 0.06, q * 3.2] }); } }); }); } });
  }
}

export function wayPaints(k: DarkKit): void {
  k.mat('dango', { color: '#ffd9e2', spec: 0.35, emissive: 0.3, surf: { type: 'bounce', power: 43, foot: 'cloth' } }); k.mat('cable', { color: '#39406b', spec: 0.4 }); k.mat('rope', { color: '#e8dcc4' }); k.mat('sheet', { tex: 'checker', color: '#fff6e2', color2: '#f7b6a8', scale: 5, double: true, surf: { type: 'bounce', power: 37, foot: 'cloth' } }); k.mat('pit', { color: '#0b0f22' }); k.mat('wire', { color: '#8d97c4', double: true, ink: 0, surf: 'slick', glsl: 'vec2 c = abs(fract(vec2(uv.x + uv.y, uv.x - uv.y)*.8) - .5); if (max(c.x, c.y) < .44) discard;' }); k.mat('blade', { color: '#8d97b8', spec: 0.5 });
  k.matLike('spark2', 'spark', { color: '#ffd9a0', emissive: 1.2 });
}

export function ways(k: DarkKit): void {
  roofs(k); powerLine(k); low(k); dive(k); washing(k); lap(k); board(k); fan(k); fallen(k);
}
