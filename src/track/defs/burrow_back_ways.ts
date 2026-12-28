// ANT MISBEHAVIN': the routes, for bots, for the map and for the paw that brings people back.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import { ease } from '../feats.ts';
import type { Awning } from './burrow_awning.ts';
import type { TrackKit } from '../kit.ts';
import { lipNode } from './burrow_back_dive.ts';
import { ASHORE, BATH, BROW, EYE, FLIGHT, GANGWAY, JELLY, LIFT, LOAN, PLANK, ROPE, SPRINGBOARD, SPOUT, TOY, WALL, against, weave } from './burrow_back_plan.ts';
import { CARTS, CHUTE, FOSSIL, ISLE, LAKE, MOLE, NURSERY, PANTRY, SEAM, SHAFT, SPINE, TRESTLE, VEIN, nodes } from './burrow_plan.ts';
import type { Lane } from './burrow_plan.ts';
import { boost } from './garden.ts';
import { START, off } from './garden_plan.ts';

const tag = (N: RouteNode[], at: number, name: string): RouteNode[] => { N[at < 0 ? N.length + at : at].tag = name; return N; };
/** Up the wall of the ants' tube and along its ceiling: where that way runs. It comes down on the awning. */
export const round = (len: number) => (s: number): number => 180 * ease(3, 38, len - s);
/** Past the eggs, on the inside of the bend: the outside of it belongs to the awning. */
const nursery = (): RouteNode[] => against(NURSERY, NURSERY.len - 4, 14).map((n, i) => { const [right, w] = [[0, 6], [1.8, 5.6], [2.8, 5.4], [2.8, 5.4], [2, 5.8]][i] ?? [0, n.w!], s = NURSERY.len - 4 - ((NURSERY.len - 18) * i) / 7; return { ...n, p: NURSERY.off(s, -right), w }; });
export function ways(k: TrackKit, shaft: Pipe, tube: Pipe, roof: Awning): void {
  const P: RouteNode[] = [{ p: [START[0], 5, START[1]], w: 8 }]; for (const s of [1158, 1146, 1135, 1124, 1112, 1100, 1088, 1076, 1064, 1052, 1042]) P.push({ p: off(s, 0), w: 7 });
  P.push({ p: [88, 0, 83.4], w: 6, tag: 'rim' }, ...[22, 45, 68].map((a) => ({ ...lipNode(a), w: 6 }))); P.push(...tag(shaft.nodes({ from: 1, to: shaft.length - 5, w: 3.8, every: 7, deg: weave }), 1, 'dive'));
  P.push(...tag(nodes(BATH, 10, BATH.len - 12), 0, 'bath'), { p: [LIFT.x - 5, BATH.at(0).pos.y, LIFT.z], w: 5, tag: 'lift', air: true }); for (const p of FLIGHT) P.push({ p, w: 5, air: true });
  P.push(...tag(against(LAKE, ASHORE - 8, 8), 0, 'ashore'), ...tag(against(SEAM, SEAM.len - 4, 6), 0, 'seam'), ...tag(tag(against(TRESTLE, TRESTLE.len - 5, 2), 0, 'trestle'), 7, 'planks'));
  P.push({ p: [WALL.x - 0.7, -72, -38], w: 6, climb: true, tag: 'wall' }, { p: [WALL.x + 5, -51, -38], w: 6 }, ...tag(against(PANTRY, PANTRY.len - 14, 6), 0, 'sugar'));
  P.push(...tag(tube.nodes({ from: tube.length - 5, to: 4, w: 7 }).map((n, i) => (i ? n : { ...n, w: 6 })) /* its mouth is narrower than that */, 0, 'tube'), ...tag(tag(tag(nursery(), 0, 'eggs'), -4, 'landed'), -3, 'toys'));
  P.push({ p: [JELLY.x1 - 1, JELLY.y + 0.35, JELLY.z], w: 5, air: true, tag: 'jelly' }, { p: [55, -35.5, 126], w: 4.6, tag: 'mouth' }, ...tag(against(FOSSIL, FOSSIL.len - 26, 6), 0, 'bones'), ...tag(against(CHUTE, CHUTE.len - 8, 24), 0, 'slide'));
  P.push(...tag(nodes(PLANK, 4, PLANK.len - 1), 0, 'plank'), { p: [24, 5, 22], w: 7, tag: 'patio' }, { p: [42, 5, 22], w: 7, tag: 'sheet' }, { p: [60, 5, 22], w: 7 }); k.main(P); others(k, tube, roof);
}
/** The other ways. */
function others(k: TrackKit, tube: Pipe, roof: Awning): void {
  const N = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
  // up the air shaft: off the causeway to the island, up the hawser, through the hole in the net
  k.alt('rope', { from: 'ashore', to: 'planks', weight: 0.4, skill: 0.4 }, [...against(ISLE, ISLE.len - 8, 27, { every: 10 }), N(ISLE.off(17.5, 0, 0.4), 4, { air: true }), N(ISLE.off(11, 0, 1.4), 4, { air: true }), N([-78.6, -106, ROPE.z + 0.6], 4, { climb: true }), N([-79.4, ROPE.y1, -4], 4), ...nodes(GANGWAY, 9, GANGWAY.len - 2, { every: 8 }).map((n, i, L) => (i === L.length - 1 ? { ...n, air: true } : n)), N([-22, -74.2, -28.2], 5)]); k.alt('vein', { from: 'seam', to: 'trestle', weight: 0.4, skill: 0.3 }, [...against(SEAM, SEAM.len - 14, VEIN.to + 2, { right: -4, w: 3.4 }), N(SEAM.off(VEIN.to - 10, 6), 3, { jump: 'tap' }), ...[22, 36].map((s) => N(SEAM.off(VEIN.to - s, VEIN.right - 0.5, 4.4), 2, { wall: 'L' })), N(SEAM.off(VEIN.to - 52, VEIN.right - 0.5, 4), 2, { wall: 'L', jump: 'tap' }), N(SEAM.off(VEIN.to - 82, -1), 4), N(SEAM.off(10, 0), 5)]);
  // the ore train
  k.alt('carts', { from: 'trestle', to: 'sugar', weight: 0.4, skill: 0.4 }, [N([-74, -76.4, -34], 4), N([-61, -75.6, -42.6], 2.6, { air: true }), ...[-34, -18, 0, 18, 36].map((x) => N([x, CARTS.y, CARTS.z], 2.4)), N([54, CARTS.y, CARTS.z + 0.6], 2.4, { jump: 'hold' }), N([WALL.x - 0.6, -66, CARTS.z + 1.6], 3, { climb: true }), N([WALL.x + 5, -51, -48], 4)]);
  // up the wall of the tube, along its ceiling, and down the awning at the end of it
  k.alt('ceiling', { from: 'tube', to: 'landed', weight: 0.4, skill: 0.35 }, [...tube.nodes({ from: tube.length - 8, to: 2, w: 3.4, every: 7, deg: round(tube.length) }), ...roof.nodes({ from: 5, to: 53, low: 2 })]);
  // up the dog's rope toy, along the old cat's back and out at the moles' front door
  k.alt('spine', { from: 'toys', to: 'patio', weight: 0.4, skill: 0.45 }, [N([88, -42.5, 122.6], 4), N([82, -42.3, 120.6], 4), N([TOY.x + 0.6, -42.5, 118.8], 3, { climb: true }), N([TOY.x - 4, TOY.y1, 118.5], 2.6), ...nodes(BROW, 9, BROW.len, { every: 7, w: 2.4 }), ...against(SPINE, 42, 2, { every: 10, w: 2 }), ...against(MOLE, MOLE.len - 6, 9, { every: 9 }), ...nodes(SPRINGBOARD, 1, SPRINGBOARD.len, { every: 7 })]);
  // last lap: the loan has expired
  k.alt('hole', { from: 'mouth', to: 'sheet', weight: 0.6, skill: 0.2, when: 'final', settle: 1 }, [N([45, -36, 122.4], 3), N([37.4, -36, 116], 3), N([28.6, -36, 107.6], 4), N([LOAN.x + 3, -36, LOAN.z + 1], 3, { air: true }), ...SPOUT.map((p) => N(p, 4, { air: true }))]);
}

/** Arrows on the road, all of them our way: [lane, where, how far to the right]. Lanes of the front are run against. */
export function arrows(k: TrackKit): void {
  const pad = (L: Lane, s: number, right: number, back = true, w = 2.6): void => boost(k, (back ? [4.5, 1.5, -1.5, -4.5] : [-4.5, -1.5, 1.5, 4.5]).map((d) => ({ p: L.off(s + d, back ? -right : right) })), w);
  for (const [L, s, r] of [[SEAM, 152, 2.5], [SEAM, 18, -2], [TRESTLE, 60, -2], [TRESTLE, 16, 0], [LAKE, 40, 1], [PANTRY, 88, 0], [FOSSIL, 58, 0], [CHUTE, 196, 2], [CHUTE, 150, -3], [CHUTE, 104, 3], [CHUTE, 62, 0]] as [Lane, number, number][]) pad(L, s, r); pad(BATH, 30, 0, false); pad(BATH, BATH.len - 22, 0, false); pad(MOLE, 62, 0, true, 2); pad(MOLE, 108, 0, true, 2); pad(SPINE, 22, 0, true, 1.4); pad(SEAM, 54, 1.5); pad(SEAM, VEIN.to + 8, -5); pad(SEAM, 24, 5); pad(TRESTLE, 134, -3.6); pad(ISLE, 56, 0); pad(GANGWAY, 40, 0, false, 2.4); pad(PLANK, 12, 0, false);
  boost(k, [4.5, 1.5, -1.5, -4.5].map((d) => ({ p: off(1056 + d, 0) })), 2.8);
}

/** Boxes, kibble, and the three pictures before the start. */
export function goodies(k: TrackKit, shaft: Pipe, tube: Pipe, roof: Awning): void {
  const row = (L: Lane, s: number, o: { right?: number; count?: number; gap?: number; back?: boolean } = {}): void => { k.items(L.off(s, o.right ?? 0), L.yaw(s) + (o.back === false ? 0 : 180), { count: o.count, gap: o.gap ?? 2.8 }); }, line = (L: Lane, a: number, b: number, r0: number, r1: number, n: number, lift = 0.8): void => { k.kibble([0, 0.25, 0.5, 0.75, 1].map((u) => L.off(a + (b - a) * u, r0 + (r1 - r0) * u)), n, lift); };
  k.items(off(1072, 0), 300, { gap: 2.8 }); row(BATH, 62, { gap: 2.7, back: false }); row(SEAM, 34); row(PANTRY, 34); row(CHUTE, 172); row(CHUTE, 40); row(SPINE, 4, { count: 2, gap: 2.2 }); row(ISLE, 40, { count: 3 }); for (const x of [-10, 30]) k.items([x, CARTS.y, CARTS.z], 90, { count: 1 });
  const dot = (P: Pipe, s: number, deg: number): void => { const q = P.at(s, deg, 1); k.kibble([q.at, q.at], 1, 0); }; for (let i = 0; i < 29; i++) dot(shaft, 30 + i * 6.4, weave(30 + i * 6.4)); const turn = round(tube.length); for (let i = 0; i < 12; i++) { const s = tube.length - 18 - i * 6; dot(tube, s, turn(s)); } for (const s of [6, 24, 31]) { const q = roof.at(s, 0, 1); k.kibble([q.at, q.at], 1, 0); }
  line(BATH, 40, 80, 3, 3, 7); line(LAKE, 72, 34, 2, -2, 7); line(SEAM, 140, 116, -4, -4, 5); line(SEAM, VEIN.to - 18, VEIN.to - 48, VEIN.right - 0.8, VEIN.right - 0.8, 7, 5); line(TRESTLE, 130, 96, 3, -3, 7); line(PANTRY, 66, 30, -4.2, -4.2, 8); line(NURSERY, 80, 30, -4.2, -4.2, 9); line(FOSSIL, 60, 14, 0, 0, 8); line(CHUTE, 160, 120, -4, 4, 8); line(CHUTE, 92, 56, 4, -4, 8);
  line(ISLE, 60, 24, 0, 0, 6); k.kibble([[-78.6, -104, ROPE.z + 0.9], [-78.6, -66, ROPE.z + 0.9]], 8, 0); line(GANGWAY, 6, 40, 0, 0, 5); k.kibble([[-22, CARTS.y, CARTS.z], [44, CARTS.y, CARTS.z]], 10); line(SPINE, 50, 6, 0, 0, 8); line(MOLE, 100, 30, 0, 0, 9); k.kibble([[WALL.x - 0.8, -68, -38], [WALL.x - 0.8, -54, -38]], 4, 0);
  k.flyover({ from: [104, 19, 104], to: [92, 24, 98], lookFrom: [76, 0, 86], lookTo: [62, -14, 84], dur: 3.2 }, { from: [2, BATH.at(0).pos.y + 26, 96], to: [-34, BATH.at(0).pos.y + 20, 92], lookFrom: [-14, BATH.at(0).pos.y, 60], lookTo: [6, BATH.at(0).pos.y + 4, 40], dur: 3.2 }, { from: [6, -60, -20], to: [-4, -46, -24], lookFrom: [66, -62, -40], lookTo: [66, -52, -42], dur: 3 });
}

/** What one hears, and how big it sounds. */
export function sounds(k: TrackKit, shaft: Pipe): void {
  const say = (sound: string, at: V3, size: V3, rot = 0, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', at, size, { rot, name: `sfx:${sound}`, when }); }, late = (_t: number, c: MotionContext): boolean => c.finalT >= 0, floor = BATH.at(0).pos.y;
  say('whoosh', [78, 1, 84], [10, 12, 30]); k.zone('trigger', [82, 2, 84], [6, 14, 34], { name: 'my-music:drop' }); // one beat of nothing on the brink
  k.zone('trigger', [SHAFT.x - 6, -162, SHAFT.z], [44, 32, 308], { rot: [90, 0, 0], name: 'fader:filter' }); k.zone('trigger', [EYE.x + 1, -195, EYE.z + 4], [24, 28, 154], { rot: [90, 0, 0], name: 'fader:filter' }); // the deeper, the duller; up the flue it comes back floor by floor. The zones reach further down than anybody goes, so that it never closes
  say('dogBark', CHUTE.off(26, 0, 5), [20, 16, 6], CHUTE.yaw(26)); say('steam', [LIFT.x - 14, floor + 4, LIFT.z], [6, 14, 18]); say('geyser', shaft.at(18).at, [30, 8, 30], 0, late); say('geyser', [LOAN.x + 12, -32, LOAN.z + 4], [10, 10, 14], 0, late); say('bell', [LIFT.x + 1, floor + 6, LIFT.z], [12, 14, 17]); say('crowd', [WALL.x + 6, -48, -38], [6, 10, 24]); say('bounce', [JELLY.x0 + 3, JELLY.y + 3, JELLY.z], [8, 6, 20]); say('stamp', [-20, CARTS.y + 5, CARTS.z], [8, 12, 9]); say('monsterYawn', FOSSIL.off(30, 0, 5), [5, 14, 20]); say('creak', GANGWAY.off(12, 0, 3), [16, 8, 6], GANGWAY.yaw(12));
  k.zone('reverb', [SHAFT.x, -90, SHAFT.z], [34, 176, 34], { power: 0.75, name: 'shaft' }); k.zone('reverb', [-14, floor + 24, 62], [112, 56, 116], { power: 0.7, name: 'spring' }); k.zone('reverb', CHUTE.off(100, 0, 0), [130, 44, 150], { power: 0.3, name: 'burrow' }); k.zone('reverb', [11, -22, 127], [112, 34, 60], { power: 0.45, name: 'museum' }); k.zone('reverb', [130, -28, 127], [104, 36, 74], { power: 0.35, name: 'nest' }); k.zone('reverb', [154, -36, 46], [24, 30, 100], { power: 0.6, name: 'tube' }); k.zone('reverb', [140, -36, -30], [86, 34, 74], { power: 0.35, name: 'pantry' }); k.zone('reverb', [-3, -76, 16], [190, 108, 182], { power: 0.6, name: 'cavern' }); k.zone('reverb', [-126, -88, 16], [56, 50, 112], { power: 0.45, name: 'seam' });
  k.zone('camera', [WALL.x - 12, -62, -38], [26, 22, 26], { cam: { pitch: -5, dist: 1.1 } });
}
