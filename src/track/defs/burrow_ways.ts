// BACKYARD BURROW: the routes, for bots, for the map and for the paw that brings people back.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { Pipe } from '../feats.ts';
import type { Awning } from './burrow_awning.ts';
import type { TrackKit } from '../kit.ts';
import { BRIDGE, CARTS, CHUTE, CRUST, FOSSIL, ISLE, LAKE, FALL, MOLE, NURSERY, PANTRY, POST, SEAM, SHAFT, SPINE, TRESTLE, TUBE, TUBEWAY, VEIN, nodes } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';
import { FLIGHT } from './burrow_shaft.ts';
import { homeNodes } from './burrow_lawn.ts';
import { HAT, gloss } from './burrow_look.ts';
import { boost } from './garden.ts';
import { EDGE, at, off, widthAt } from './garden_plan.ts';

const tag = (N: RouteNode[], at: number, name: string): RouteNode[] => { N[at < 0 ? N.length + at : at].tag = name; return N; };
/** Up the wall of the ants' tube and along its ceiling: where that way runs. It comes down on the awning. */
const round = (s: number): number => -180 * ease(4, 40, s);
export function ways(k: TrackKit, tube: Pipe, roof: Awning): void {
  const P: RouteNode[] = [];
  for (const s of [0, 12, 24, 36, 48, 58]) P.push({ p: off(s, 0), w: widthAt(s) - 1.5, ...(s === 48 ? { tag: 'patio' } : {}) });
  P.push({ p: off(EDGE - 2, 0, 1.2), w: 5.5, jump: 'tap' }, { p: [-6, 3, 22], w: 5, air: true });
  P.push(...tag(nodes(CHUTE, 24), 0, 'hole')); P.push(...tag(nodes(FOSSIL, 10, FOSSIL.len - 3), 0, 'bones')); P[P.length - 1].jump = 'tap'; P.push({ p: [74, -36, 126], w: 5, air: true });
  P.push(...tag(nodes(NURSERY, 14, NURSERY.len - 4), 0, 'eggs'), ...tag(tube.nodes({ from: 4, to: tube.length - 4, w: 7 }).map((n, i) => (i ? n : { ...n, w: 6 })), 0, 'tube'), ...tag(tag(nodes(PANTRY, 6, PANTRY.len - 2), 0, 'sugar'), 5, 'landed')); P[P.length - 1].jump = 'tap'; P[P.length - 3].tag = 'ledge'; P.push({ p: [64, -56, -38], w: 6, air: true });
  P.push(...tag(nodes(TRESTLE, 14), 0, 'trestle'), ...tag(nodes(SEAM, 8), 0, 'seam'), ...tag(tag(nodes(LAKE, 8, LAKE.len - 15), 0, 'lake'), 6, 'causeway'), { p: [SHAFT.x - 3, SHAFT.foot, SHAFT.z - 0.8], w: 5, tag: 'geyser', air: true });
  for (const p of FLIGHT) P.push({ p, w: 5, air: true });
  const H = homeNodes(1036); H[0].tag = 'grass'; P.push(...H); k.main(P); others(k, tube, roof);
}

/** The other ways. */
function others(k: TrackKit, tube: Pipe, roof: Awning): void {
  const N = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
  // left off the patio, in at somebody's front door, out on the old cat's back
  k.alt('mole', { from: 'patio', to: 'eggs', weight: 0.4, skill: 0.45 }, [N([18, 5, 36], 3.6, { jump: 'tap' }), N([0, 1.5, 49], 4, { air: true }), ...nodes(MOLE, 6, MOLE.len - 4, { every: 9 }), ...nodes(SPINE, 2, SPINE.len - 3, { every: 10, w: 2 }), N([44, -21.4, 126], 2, { jump: 'tap' }), N([70, -28, 126], 4, { air: true })]);
  // up the wall of the tube, along its ceiling, where it is quiet, and down the awning at the end of it
  k.alt('ceiling', { from: 'tube', to: 'landed', weight: 0.4, skill: 0.35 }, [...tube.nodes({ from: 8, to: tube.length - 2, w: 3.4, every: 7, deg: round }), ...roof.nodes({ from: 5, to: 53, low: 2 })]);
  // from cart to cart
  k.alt('carts', { from: 'ledge', to: 'seam', weight: 0.4, skill: 0.4 }, [N([90, -51, -41], 5), N([77, -51, -43.5], 3.4, { jump: 'hold' }), N([60, -56, -48], 4, { air: true }), ...[44, 26, 8, -8, -24, -40, -56].map((x) => N([x, CARTS.y, CARTS.z], 2.4)), N([-66, CARTS.y, CARTS.z + 1.6], 2.4, { jump: 'tap' }), N([-78, -74, -38], 4, { air: true })]);
  // up the post and through the hole in the net
  k.alt('airshaft', { from: 'trestle', to: 'causeway', weight: 0.4, skill: 0.4 }, [N([6, -73.1, -28], 5), N([-20, POST.y0 + 0.5, -26.8], 4), N([POST.x + 13, POST.y0 + 0.2, -20.5], 3.4, { jump: 'hold' }), N([POST.x + 0.6, -68, POST.z], 3, { climb: true }), N([POST.x - 5, POST.top, POST.z], 3), N([POST.x - 14, POST.top, POST.z + 0.8], 3), N([POST.x - 23, POST.top, POST.z + 4], 3), N([POST.x - 28, POST.top, POST.z + 9.6], 3, { jump: 'tap' }), N([-74, -62, 4], 5, { air: true }), N([-75, -92, 18], 6, { air: true }), ...nodes(ISLE, 14, ISLE.len - 6, { every: 10, w: 7 })]);
  // along the vein
  k.alt('vein', { from: 'seam', to: 'lake', weight: 0.5, skill: 0.3 }, [...nodes(SEAM, 16, VEIN.from, { right: 4, w: 3.4 }), N(SEAM.off(VEIN.from + 8, 6), 3, { jump: 'tap' }), ...[20, 32].map((s) => N(SEAM.off(VEIN.from + s, VEIN.right - 0.5, 4.4), 2, { wall: 'R' })), N(SEAM.off(VEIN.from + 48, VEIN.right - 0.5, 4), 2, { wall: 'R', jump: 'tap' }), N(SEAM.off(VEIN.from + 80, -2), 4), N(SEAM.off(VEIN.from + 104, -1), 5)]);
  // over the crust, as long as there is any
  k.alt('crust', { from: 'lake', to: 'geyser', weight: 0.45, skill: 0.4, when: 'early' }, [N(LAKE.off(22, 3), 4), N(LAKE.off(33, 5), 3, { jump: 'tap' }), ...CRUST.flatMap(([x, y, z]) => [N([x - 3, y, z], 5), N([x + 6.5, y, z + 0.6], 4, { jump: 'tap' })]), N([42, -124, 77.6], 5)]);
  // and over what the ants have put there instead
  k.alt('bridge', { from: 'lake', to: 'geyser', weight: 0.5, skill: 0.25, when: 'final' }, [N(LAKE.off(22, 3), 5), ...nodes(BRIDGE, 3, BRIDGE.len - 2, { every: 10, w: 3.4 })]);
}

/** Catnip that fell off a cart, or was dug up on the way: four puddles of it, all on the main road, which is the long way round. */
export function spills(k: TrackKit): void { for (const [L, s, r] of [[CHUTE, 94, 3], [CHUTE, 176, -3], [SEAM, 10, -2], [SEAM, 126, -3.4]] as [Lane, number, number][]) boost(k, L.way(s, s + 9, 3, undefined, r), 2.6);
  // and the hole is a slide: the ground helps
  const n = 12, from = 54, len = (CHUTE.len - 4 - from) / n; for (let i = 0; i < n; i++) { const a = from + i * len, m = a + len / 2; k.zone('current', CHUTE.off(m, 0, 2), [17, 5, len * 1.15], { rot: CHUTE.yaw(m), path: [CHUTE.off(a), CHUTE.off(m), CHUTE.off(a + len)], power: 3 }); } }
/** Boxes, kibble, and the three pictures before the start. */
export function goodies(k: TrackKit, tube: Pipe, roof: Awning): void {
  const row = (L: Lane, s: number, o: { right?: number; count?: number; gap?: number } = {}): void => { k.items(L.off(s, o.right ?? 0), L.yaw(s), { count: o.count, gap: o.gap ?? 2.9 }); }, line = (L: Lane, a: number, b: number, r0: number, r1: number, n: number, lift = 0.8): void => { k.kibble([0, 0.25, 0.5, 0.75, 1].map((u) => L.off(a + (b - a) * u, r0 + (r1 - r0) * u)), n, lift); };
  k.items(off(22, 0), -90, { gap: 2.9 }); row(FOSSIL, 20); row(PANTRY, 74, { gap: 2.7 }); row(SEAM, 146); k.items(off(1096, 0), at(1096).yaw, { gap: 2.8 }); row(MOLE, 58, { count: 2, gap: 2.6 }); for (const x of [10, -40]) k.items([x, CARTS.y, CARTS.z], -90, { count: 1 });
  line(CHUTE, 56, 92, 3, -5, 9); line(CHUTE, 120, 160, -5, 4, 9); line(FOSSIL, 38, 74, 0, 0, 8); line(NURSERY, 26, 78, 4.2, 4.2, 10); line(PANTRY, 62, 84, 4.2, 4.2, 6); line(TRESTLE, 40, 80, -3, 3, 8); line(SEAM, 30, 70, -4.5, -4.5, 8); line(LAKE, 30, 62, -3, 0, 7); line(LAKE, 84, 118, 0, 3, 8);
  line(MOLE, 24, 50, 0, 0, 6); line(SPINE, 6, 64, 0, 0, 10); line(SEAM, VEIN.from + 12, VEIN.from + 76, VEIN.right - 0.8, VEIN.right - 0.8, 12, 5); line(ISLE, 10, 44, 0, 0, 7); k.kibble([[36, CARTS.y, CARTS.z], [-58, CARTS.y, CARTS.z]], 12); for (const [x, y, z] of CRUST) k.kibble([[x - 5, y, z - 0.4], [x + 5, y, z + 0.4]], 3, 2.5);
  for (let i = 0; i < 9; i++) { const s = 22 + i * 7.6, q = tube.at(s, round(s), 1); k.kibble([q.at, q.at], 1, 0); } for (const s of [6, 24, 31]) { const q = roof.at(s, 0, 1); k.kibble([q.at, q.at], 1, 0); }
  k.flyover({ from: [18, 17, 45], to: [-3, 13, 48], lookFrom: [-14, 6, 0], lookTo: [-30, -4, 14], dur: 3 }, { from: [70, -45, -37], to: [2, -61, -20], lookFrom: [-50, -78, -34], lookTo: [-62, -72, -34], dur: 3.4 }, { from: [-58, -104, 36], to: [16, -113, 46], lookFrom: [10, -124, 62], lookTo: [62, -113, 84], dur: 3 });
}

/** The road the ants take on the last lap: ours, from the eggs to the water. */
export function exodus(): { len: number; at(s: number): { p: V3; yaw: number } } {
  const R = [NURSERY, TUBEWAY, PANTRY, FALL, TRESTLE, SEAM, LAKE], ends = R.map((_, i) => R.slice(0, i + 1).reduce((s, L) => s + L.len, 0)); return { len: ends[ends.length - 1] - 12, at: (s) => { let i = 0; while (i < R.length - 1 && s > ends[i]) i++; const u = s - (i ? ends[i - 1] : 0); return { p: R[i].off(u, R[i] === PANTRY ? -4 * ease(2, 14, u) * (1 - ease(46, 62, u)) /* not through the awning */ : 0), yaw: R[i].yaw(u) }; } };
}

/** What one hears, how big it sounds, and two places where one had better see where one is going to land. */
export function sounds(k: TrackKit): void {
  const say = (sound: string, at: V3, size: V3, rot = 0, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', at, size, { rot, name: `sfx:${sound}`, when }); }, early = (_t: number, c: MotionContext): boolean => c.finalT < 0, late = (_t: number, c: MotionContext): boolean => c.finalT >= 0;
  say('dogBark', [2, 7, 22], [8, 18, 24], 0, early); say('whoosh', CHUTE.off(50, 0, 5), [22, 14, 8], CHUTE.yaw(50)); say('creak', TRESTLE.off(8, 0, 4), [20, 16, 6], TRESTLE.yaw(8)); say('crowd', [66, -52, -38], [10, 26, 22]); say('steam', LAKE.off(LAKE.len - 34, 0, 4), [20, 16, 6], LAKE.yaw(LAKE.len - 34)); say('geyser', [SHAFT.x, SHAFT.foot + 9, SHAFT.z], [20, 20, 20]);
  say('bell', NURSERY.off(6, 0, 4), [22, 16, 6], NURSERY.yaw(6), late); say('monsterYawn', FOSSIL.off(52, 0, 5), [20, 14, 5], 90, early); say('stamp', [CARTS.x0 - 26, CARTS.y + 5, CARTS.z], [8, 12, 9]); say('crossingBell', [CARTS.x0 - 60, CARTS.y + 5, CARTS.z], [8, 12, 9]); say('iceCrack', LAKE.off(24, 0, 4), [20, 16, 6], LAKE.yaw(24), late); say('dogBark', [SHAFT.x + 14, 20, SHAFT.z], [16, 30, 26], 0, late);
  k.zone('reverb', CHUTE.off(100, 0, 0), [130, 44, 150], { power: 0.3, name: 'burrow' }); k.zone('reverb', [11, -22, 127], [112, 34, 60], { power: 0.45, name: 'museum' }); k.zone('reverb', [130, -28, 127], [104, 36, 74], { power: 0.35, name: 'nest' }); k.zone('reverb', [TUBE.a[0], TUBE.a[1] - 3, 46], [24, 30, 100], { power: 0.6, name: 'tube' }); k.zone('reverb', [140, -36, -30], [86, 34, 74], { power: 0.35, name: 'pantry' });
  k.zone('reverb', [-3, -76, 16], [190, 108, 182], { power: 0.6, name: 'cavern' }); k.zone('reverb', [-126, -88, 16], [56, 50, 112], { power: 0.45, name: 'seam' });
  k.zone('camera', [66, -56, -38], [26, 34, 30], { cam: { pitch: 7, fov: 1.08, dist: 1.1 } }); k.zone('camera', [-74, -84, 10], [40, 64, 34], { cam: { pitch: 9, fov: 1.08, dist: 1.1 } }); k.zone('camera', [SHAFT.x + 14, 16, SHAFT.z], [30, 26, 34], { cam: { pitch: 6, fov: 1.05, dist: 1.1 } });
}

/** What stands about loose, a paw's width from the best line. */
export function clutter(k: TrackKit): void {
  k.knockKind('lump', { radius: 1.05, height: 1.9, sound: 'ceramic', build: () => { k.box(1.9, 1.9, 1.9, { mat: 'lump' }); } }); k.knockKind('exhibit', { radius: 0.8, height: 3.2, sound: 'wood', build: () => { k.cyl(0.9, 0.35, { mat: 'fossil', sides: 9 }); k.cyl(0.26, 2.4, { mat: 'fossil', at: [0, 0.3, 0], sides: 6 }); for (const y of [0.6, 2.7]) for (const s of [-1, 1]) k.ball(0.36, { mat: 'fossil', at: [s * 0.3, y, 0], seg: 7 }); } });
  k.knockKind('hard hat', { radius: 1, height: 1.1, sound: 'plastic', build: () => { k.cyl(1.15, 0.14, { ...gloss(HAT), sides: 12 }); k.ball(0.88, { ...gloss(HAT, [0, 0.08, 0]), part: 0.5, seg: 10 }); } }); k.knockKind('bucket', { radius: 0.9, height: 1.7, sound: 'metal', build: () => { k.lathe([[0.62, 0], [0.86, 1.5], [0.95, 1.55]], { mat: 'iron', sides: 11 }); k.ball(0.74, { mat: 'nip', at: [0, 1.15, 0], part: 0.5, seg: 6 }); } });
  const row = (kind: string, L: Lane, list: [number, number][]): void => { for (const [s, r] of list) k.knock(kind, L.off(s, r, 0.04), { rot: s * 37 }); };
  row('exhibit', FOSSIL, [[26, 6.3], [32, -6.3], [46, 5.8], [50, 6.6], [58, -5.9], [63, -6.4]]); row('lump', PANTRY, [[14, -6], [17, -6.9], [22, -6.4], [44, -6.6], [47, -7.4], [62, -6.8], [70, 6.6]]); row('hard hat', SEAM, [[30, -6.8], [33, -6.2], [63, -6.8], [66, -6.3], [92, -6.8], [112, -6.4]]); row('bucket', TRESTLE, [[22, -7], [58, 6.4], [62, 6.9], [98, -6.2], [128, 6.2]]);
}
