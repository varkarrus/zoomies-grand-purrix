// TUMBLE DRY, the climb: up the great steps, through under the bridge, off a ramp of planks, and the storm does the rest: two columns of wind, 46 up, over lane and market into the belfry.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { DOVE } from './washday_high.ts';
import { polar } from './washday_trim.ts';
import { AXIS, GAP } from './washday_low.ts';
import { BELFRY, TOWER } from './washday_top.ts';
import { COLUMNS, FLUME, LIP, PIT, TARPS } from './washday_back_plan.ts';
import { IRON, RAD, WHITE, block, line, mattress, wallAlong, type XZ } from './washday_town.ts';

const W = GAP[1] - GAP[0], MID = (GAP[0] + GAP[1]) / 2;

/** Storm net between two points, hung from posts: nobody and nothing leaves town through here. */
export function net(k: TrackKit, a: XZ, b: XZ, y0: number, y1: number, posts = true, foot = y0): void { // `foot` = its lower edge at b
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 22)), P: V3[] = [[a[0], y0, a[1]], [b[0], foot, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]];
  k.quad(P[0], P[1], P[2], P[3], { mat: 'net', solid: false }); for (const Q of [P, [...P].reverse()]) k.quad(Q[0], Q[1], Q[2], Q[3], { mat: '', only: 'collision', surf: 'slick' });
  k.tube([[a[0], y1, a[1]], [b[0], y1, b[1]]], 0.16, { mat: 'metal', tint: WHITE, solid: false, sides: 4, straight: true });
  if (posts) for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (foot - y0) * t; k.cyl(0.36, y1 - y + 0.6, { mat: 'metal', tint: IRON, at: [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], sides: 7, solid: false }); }
}

/** Steps, court, ramp, the bridge of the first roofs above it, and a yard full of mattresses in which nobody stays. */
export function court(k: TrackKit): void {
  k.stairs({ mat: 'step', at: [MID, 0, 0], w: W, rise: 8, run: 17, steps: 12 }); block(k, GAP, [17, 31], [0, 8], { top: 'cobble' });
  k.wedge(W, LIP.y, LIP.z - 31, { h0: 8, mat: 'stone', top: 'wood', at: [MID, 0, (31 + LIP.z) / 2] });
  block(k, GAP, [31, 78], [-50, -0.05]); block(k, GAP, [LIP.z, 77.4], [-0.05, PIT], { top: 'cobble' }); mattress(k, [GAP[0], GAP[1]], [LIP.z + 0.3, 77], PIT, 40);
  // more of them lean against the wall. Who does not spread his coat sinks through the wind, and used to end nose first on the stones under the carpets
  { const n = 4, w = W / n; for (let i = 0; i < n; i++) k.group({ at: [GAP[0] + w * (i + 0.5), 13.2, 74], rot: [-44 + (i % 2), 0, 0] }, () => k.box(w - 0.25, 0.9, 7.8, { mat: ['bedB', 'bedA', 'bedC'][i % 3], at: [0, -0.9, 0], round: 0.4, surf: { type: 'bounce', power: 46, foot: 'cloth' } })); }
  k.box(W + 1, TARPS[0][0][1] - 8.02, 0.6, { mat: 'stone', at: [MID, 8, 77.6], surf: 'slick' }); k.box(W, 19.2, 0.5, { mat: 'kilimA', at: [MID, 16, 77.1] }); // every carpet in town hangs here out of the rain; it leads to the tarpaulin and nowhere else
  // the bridge: whoever comes along the first roofs crosses here, and nobody falls into somebody else's first corner
  k.sweep(line([-15.4, 22.45, 38], [1.4, 22.95, 38], 7.4), [[-7.4, -1.6], [-7.4, 0], [7.4, 0], [7.4, -1.6], [-7.4, -1.6]], { mat: 'wood', caps: true, smooth: false });
  for (const q of [-1, 1]) wallAlong(k, line([-15.2, 22.45, 38], [1.2, 22.95, 38], 6.4), q, 1.6, true);
  net(k, [GAP[0], 46.7], [GAP[1], 46.7], 21, 72); // above the bridge: the column is not a lift back to the first roofs
  k.zone('current', [2, 24, 38], [100, 9, 17], { dir: [-2.5, 0, 0] }); // up on the first roofs one runs against the wind
  // the arcade is shut on both sides of the court: storm shutters
  for (const [x, z0, z1, h] of [[4.6, 7.9, 31, 12.4], [GAP[0] - 0.4, 17.5, 31, 12.4]]) { k.box(0.9, h, z1 - z0, { mat: 'shut', at: [x, 8, (z0 + z1) / 2], surf: 'slick' }); k.box(1.3, 0.6, z1 - z0 + 0.4, { mat: 'curb', at: [x, 8 + h, (z0 + z1) / 2], surf: 'slick' }); }
}

/** Where the storm nets hang apart from the climb: nobody leaves lane, gardens or flume for a road that comes much later. */
export function nets(k: TrackKit): void {
  net(k, [-40, 77.5], [-19.6, 77.5], 31, 47); net(k, [5.6, 77.5], [49, 77.5], 32, 47); net(k, [-129, 177], [-90, 177], 33, 45.4);
  net(k, [-42.5, 29.8], [-32, 34.8], 19, 25.4, false); // past the chimney on the first roofs, not into it
  net(k, [-46, 13.6], [-46, 31], 20.5, 31); net(k, [-28.2, 121.5], [GAP[0] - 0.4, 121.5], 45, 58);
  net(k, [-103.6, 112.6], [-82, 112.6], 29, 55); net(k, [-83, 114.4], [-27, 114.4], 55, 69); // neither beside Nonna's house nor over its roof is there a way down into the lane
  // on round the dovecote, where this direction is thrown out of the bend
  { const at = (deg: number): XZ => [DOVE[0] + Math.sin(deg * RAD) * 31.4, DOVE[1] + Math.cos(deg * RAD) * 31.4], A = [70, 92, 114, 136, 158, 178]; for (let i = 1; i < A.length; i++) net(k, at(A[i - 1]), at(A[i]), 31.6, 47); }
  // round the belfry, or the shortest way down again would be the way one has come
  { const at = (a: number): XZ => { const q = polar(TOWER, a, 24.6, 0); return [q[0], q[2]]; }; for (const a of [205, 180, 155, 130]) net(k, at(a), at(a - 25), BELFRY, BELFRY + 11.4); }
  const { C, R, w } = FLUME, r = R - w - 1, P: XZ[] = [78, 60, 42, 24, 6, -10, -26].map((a): XZ => [C[0] - Math.sin(a * RAD) * r, C[1] - Math.cos(a * RAD) * r]); for (let i = 1; i < P.length; i++) net(k, P[i - 1], P[i], 20.5, 30);
}

/** The two columns, a lid of quiet air so that they end where the belfry is, nets on both sides, and tarpaulins underneath for those who fall out. */
export function storm(k: TrackKit): void {
  // what lifts can be seen: streaks that wind upward, thin enough to look through
  k.mat('gale', { color: '#eef2ff', shade: 'unlit', alpha: 0.5, double: true, ink: 0, glsl: 'float c = wpos.z < 89. ? 1. : 0., q = atan(wpos.z - mix(118., 64., c), wpos.x + 7.)*3.5014 + wpos.y*.16, r = hash11(mod(floor(q), 22.)*3.7 + 1.), v = fract(wpos.y*(.022 + .012*r) - time*(.6 + .35*r) + r*7.); alpha *= smoothstep(.13 + .1*r, .03, abs(fract(q) - .5))*smoothstep(0., .14, v)*smoothstep(.46, .3, v)*smoothstep(mix(43., 10., c), mix(49., 18., c), wpos.y)*smoothstep(mix(70., 50., c), mix(61., 40., c), wpos.y); if (alpha < .01) discard;' });
  for (const [z, y0, y1] of [[64, 10, 50], [118, 43, 70]]) for (const [r, r2] of [[8.6, 11.6], [4.6, 7.4]]) k.cyl(r, y1 - y0, { mat: 'gale', at: [MID, y0, z], r2, sides: 28, open: true, solid: false });
  for (const [z0, z1, y0, y1, lift] of COLUMNS) k.zone('wind', [MID, (y0 + y1) / 2, (z0 + z1) / 2], [W, y1 - y0, z1 - z0], { dir: [0, 130, 0], power: lift, name: 'updraft' });
  k.zone('wind', [MID, 55, 98], [W + 1, 18, 104], { dir: [0, 20, 0], power: 5 }); k.zone('wind', [MID, 89, 98], [W + 1, 50, 104], { dir: [0, 8, 0], power: 0.5 }); // between and above them the air stands still: whoever is up is up, in every class
  for (const x of [GAP[0] - 0.4, GAP[1] + 0.4]) { // they end on the tarpaulins: lane and market go on underneath
    net(k, [x, 46.7], [x, 77], 31, 72); net(k, [x, 77], [x, 95.3], 35.7, 72, false, 34.6); net(k, [x, 95.3], [x, 120.9], 36.6, 72); net(k, [x, 120.9], [x, 138.9], 42, 72, false, 52); net(k, [x, 138.9], [x, 150.7], 50, 72);
  }
  for (const [[z0, y0], [z1, y1]] of TARPS) k.quad([GAP[1], y0 - 0.3, z0], [GAP[1], y1 - 0.3, z1], [GAP[0], y1 - 0.3, z1], [GAP[0], y0 - 0.3, z0], { mat: '', only: 'collision', surf: 'slick' }); // nobody leaps up through them
  for (const [[z0, y0], [z1, y1]] of TARPS) k.quad([GAP[0], y0, z0], [GAP[0], y1, z1], [GAP[1], y1, z1], [GAP[1], y0, z0], { mat: 'tarp', uvAt: [0, 0] });
  k.boostPad([-11, 46.26, 128], [-29.7, 0, 0], { w: 8, l: 8 }); // on foot it is far enough
  // the end of the pier, for those on foot; and the way past it to the goods lift is boarded up
  k.box(13.8, 9.6, 0.7, { mat: 'ivy', at: [AXIS, BELFRY - 9.8, 150.3] }); for (const [a, b] of [[GAP[0], AXIS - 6.9], [AXIS + 6.9, GAP[1]]]) k.box(b - a, 7.4, 0.5, { mat: 'shut', at: [(a + b) / 2, BELFRY - 9.8, 150.35], surf: 'slick' }); k.box(0.7, 9, 14, { mat: 'shut', at: [-12.9, BELFRY, 157.6], surf: 'slick' }); net(k, [GAP[0] - 0.4, 150.4], [-13.4, 150.4], 58, 72, false);
  for (const [x, u] of [[GAP[0] - 0.4, -13.2], [GAP[1] + 0.4, -0.2]]) net(k, [x, 145.4], [u, 150.2], 50, 56.6, false); // a funnel, so that everybody on the last roof ends at the ivy; and behind it, for those who sink into the corners, something to bounce on
  for (const x of [GAP[0] + 2.4, GAP[1] - 1.9]) k.bouncePad([x, 53.7, 148.7], { r: 2.3, power: 37 });
}

/** Up in the storm. Where cats really are, or the bots lose their way. */
export const upward = (): RouteNode[] => {
  const Y: [number, number][] = [[58, 22], [68, 32.5], [80, 44], [92, 49], [106, 53], [120, 59], [134, 64.4], [146, 63]];
  return [{ p: [AXIS, 8, 18], w: 8 }, { p: [AXIS, 8.1, 30], w: 8 }, { p: [AXIS, LIP.y - 0.4, LIP.z - 1.4], w: 7, jump: 'glide', tag: 'lip' }, ...Y.map(([z, y]): RouteNode => ({ p: [AXIS, y, z], w: 6, air: true })), { p: [AXIS, BELFRY, 158], w: 5, tag: 'belfry' }];
};
/** On foot: a mattress, the carpets, the tarpaulin over the lane, the long roof, the tarpaulin over the market, the last roof, the ivy. */
export const onFoot = (): RouteNode[] => { const at = (z: number, y: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [-12, y, z] as V3, w: 5, ...o }); return [{ p: [AXIS, 14.2, 49.8], w: 5, air: true }, at(63, PIT + 1.8, { jump: 'hold' }), at(76.6, 24, { climb: true }), at(81, 36.2), at(97, 37.9), at(119, 41.7), at(124, 43.9), at(137, 51.3), at(144.5, 55.9), { p: [AXIS, 53.4, 149.6], w: 4, climb: true }]; };
