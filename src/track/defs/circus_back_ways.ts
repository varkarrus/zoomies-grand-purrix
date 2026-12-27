// THE SHOW MUST GO WRONG, part 4: the other ways, what lies on the roads, and what fetches whoever falls off them.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { COATS, east, GUN, HAY_Z, LIFT, levitation, SHOT_BACK } from './circus_back_plan.ts';
import { CURTAIN_X, HOME, LANE_Z, n, P, RING1, SNEAK, STAGE, TURN, WIRE, Y, type Pt } from './circus_plan.ts';
import { sneak } from './circus_ways.ts';

/** Sawdust from the yard through the stage door to the foot of the cabinet, and behind the hay to the levitation act. */
export function nightRoads(k: TrackKit): void {
  const flat = (pts: Pt[], w: number, y = 0.05): void => { k.road(pts.map((q) => ({ p: [q.p[0], y, q.p[2]] as V3, w: q.w ?? w })), { mat: 'sawdust', thick: 0, step: 2 }); for (const q of [-1, 1]) k.sweep(pts, () => (q < 0 ? [[-w, y + 0.05], [-w + 0.9, y + 0.05]] : [[w - 0.9, y + 0.05], [w, y + 0.05]]), { mat: 'line', solid: false, step: 2 }); };
  flat([{ p: [198, 0, 0] }, { p: [170, 0, 0] }, { p: [143, 0, 0] }], 7.4); flat([{ p: [224, 0, -18.4] }, ...floorLine().slice(2)], 6.6, 0.07); k.road(sneak().map((q) => ({ p: [q.p[0], q.p[1] + 0.02, q.p[2]] as V3, w: q.w! + 1 })), { mat: 'sawdust', thick: 0, step: 2 });
}

/** Up the hay, up the wagon, into the cannon. It has been turned round, and there is still that hole. */
export function shotBack(k: TrackKit): void {
  const G = GUN; k.zone('cannon', [G.x - 2, G.y + 4, G.z], [5, 9, 9], { path: SHOT_BACK, power: (c) => 2.8 / (c.pace ?? 1) });
  k.box(G.deck - G.x + 7, 0.9, 11, { mat: 'deck', at: [(G.deck + G.x - 7) / 2, G.y - 0.9, G.z] }); k.box(0.9, G.y - 0.9, 11, { mat: 'sisal', at: [G.deck - 0.45, 0, G.z] }); k.box(G.deck - G.x + 5.6, G.y - 1.3, 10, P('slick', '#5b3f9a', { at: [(G.deck + G.x - 7.6) / 2, 0, G.z] }));
  k.alt('cannon', { from: 'bend', to: 'bridge', weight: 0.4, skill: 0.4 }, [n([250, 0, 24], 6), n([236, 0, 21.4], 5), n([G.deck + 0.9, 0, G.z], 4, { climb: true }), n([G.deck - 4, G.y, G.z], 4), n([G.x - 1, G.y, G.z], 4, { air: true }), ...SHOT_BACK.slice(0, -1).map((p) => n(p, 5, { air: true })), n([79, 49.7, 7], 4.4)]);
}

/** The front's way under the audience, homewards. */
export function underTheSeatsBack(k: TrackKit): void {
  const S = sneak(); k.alt('under', { from: 'bend', to: 'plaza', weight: 0.35, skill: 0 }, [n([250, 0, 9], 7), n([234, 0, -13], 7), n([206, 0, -28], 6), n([174, 0, -43], SNEAK.w), n([154, 0, -53], SNEAK.w), ...S.slice(3, -4).reverse(), n([-30, 0, 83.4], SNEAK.w), n([-22.4, 0, 95.4], 5), n([-14, 0, 107], 6), n([-6, 0, 116.6], 7)]);
}

/** Off ring one with a leap, and home over a row of winter coats. */
export function coats(k: TrackKit): void {
  const { r, y, w } = COATS, on = (deg: number): V3 => { const [x, z] = east(r, deg); return [x, y, z]; }, row: V3[] = [on(30), on(22), on(14), on(6), [82, y, r], [70, y, r], [58, y, r], [48.5, y, r]];
  k.road([{ p: [34, 0.04, 69.4], w: 7 }, { p: [18, 0.04, 77], w: 7 }, { p: [5, 0.04, 92], w: 7 }], { mat: 'sawdust', thick: 0, step: 2 }); // where one comes down
  k.road([{ p: [120.6, 7.5, 35], w: 4 }, { p: [119.8, 8, 40], w: 4 }, { p: [118.4, 8.7, 45.4], w: 4 }], { mat: 'deck', tint: '#ffd25a', thick: 0.7, step: 1.5 }); k.road(row.map((p) => ({ p, w })), { mat: 'coats', thick: 0.7, step: 2 });
  k.alt('coats', { from: 'lions', to: 'plaza', weight: 0.4, skill: 0.3 }, [n([119.4, 8.2, 28], 4), n([120, 8, 38], 3.6), n([118.5, 8.6, 44.6], 3.4, { jump: 'tap' }), n([109, y, 61.6], w - 0.8), ...row.slice(2, -1).map((p) => n(p, w - 0.8)), n([49.4, y, r], w - 0.8, { air: true }), n([27, 0, 71], 6), n([8, 0, 88], 7)]);
}

/** Beside the wires, and beside the bridge: bounced as far as the sisal, and up. */
export function intoTheNets(k: TrackKit): void {
  const z = LANE_Z + 2; k.alt('net', { from: 'perch', to: 'platform', weight: 0.1, skill: 0 }, [n([WIRE.x1 - 0.6, Y.wire, z], 4, { air: true }), n([-18, Y.net, z], 6, { air: true }), n([0, Y.net + 15, z], 6, { air: true }), n([WIRE.x0 - 1.4, 33, z], 5, { climb: true }), n([WIRE.x0 + 3, Y.wire, z], 4)]);
}

/** From the bend to the back door, past the police line, along behind the hay, to the levitation act. */
export const floorLine = (): Pt[] => [{ p: [250, 0, 9] }, { p: [234, 0, -13] }, { p: [206, 0, -28] }, { p: [174, 0, -42.6] }, { p: [156, 0, -45] }, { p: [130, 0, -43.2] }, { p: [98, 0, -45.8] }, { p: [60, 0, HAY_Z] }, { p: [20, 0, HAY_Z] }, { p: [-20, 0, HAY_Z] }, { p: [-52, 0, HAY_Z] }, { p: [-72, 0, HAY_Z - 1.4] }];
export function floor(k: TrackKit): void {
  const L = floorLine().map(({ p }): RouteNode => n(p, 6)), up = levitation(), [cx, cz] = LIFT.at; k.zone('cannon', [cx + 4, 4, cz - LIFT.r + 1], [6, 9, 15], { path: up, power: 2.3, when: (_t, c) => c.finalT >= 0 });
  k.alt('hay', { from: 'bend', to: 'hoop', when: 'final', settle: 4, weight: 0.75, skill: 0 }, [...L, n([cx + 5, 0, cz - LIFT.r], 5, { air: true }), ...up.slice(0, -1).map((p) => n(p, 5, { air: true })), n(up[up.length - 1], 5)]);
  // the arms that fetch whoever falls off the show. Behind the hay they are there for two laps only
  const arms = (x0: number, x1: number, z0: number, z1: number): void => { k.blocker(x1 - x0, 1, z1 - z0, { at: [(x0 + x1) / 2, 0.1, (z0 + z1) / 2], surf: 'kill' }); };
  arms(-143, 15, -37, 42); arms(15, 62, -37, 33); arms(62, 128, -37, -22); arms(127, 134, -37, 44); arms(-128, -98, -57, -37);
  k.mover('arms', { castShadow: false, motion: (_t, p, q, c) => { p.set(0, -12 * F.ease(0, 2, c.finalT), 0); q.identity(); }, build: () => { k.blocker(232, 1, 22, { at: [18, 0.12, -48], surf: 'kill' }); k.blocker(2, 9, 15, { at: [140, 0, -45], rot: -24, surf: 'slick' }); } });
  for (const q of [-1, 1]) k.blocker(36, 12, 0.6, { at: [165.6, 0, q * 9.8], rot: 0, surf: 'slick' }); // scenery on both sides of the stage door
  for (const q of [-1, 1]) k.blocker(9, 12, 0.6, { at: [145, 0, q * 9], rot: q * 24, surf: 'slick' });
  k.blocker(33, 12, 0.6, { at: [159.8, 0, -28.6], rot: 21, surf: 'slick' });
}

/** Item boxes, kibble, pads. */
export function nightGoodies(k: TrackKit): void {
  const z = LANE_Z, [cx, cz] = RING1.at;
  k.items([-50, 0, HOME.z], -90, { count: 6, gap: 2.4 }); k.items([STAGE.x, 0, 74], 180, { count: 6, gap: 2.4 }); k.items([40, 50, 19.6], -80, { count: 4, gap: 2.4 }); k.items([TURN.at[0] - 14.6, Y.west, 0], 180, { count: 4, gap: 2.4 }); k.items([cx + 32, 9, cz], 0, { count: 5, gap: 2.2 }); k.items([0, 0, 110], 0, { count: 6, gap: 2.5 });
  k.boostPad([-14, 0.07, 236.4], -98, { w: 7, l: 6 }); k.boostPad([STAGE.x, 0.05, 92], 180, { w: 7, l: 6 }); k.boostPad([188, 0.1, 0], -90, { w: 7, l: 6 }); k.boostPad([-9, 48.4, 21.8], [-3, -92, 0], { w: 6, l: 6 }); k.boostPad([62, 50.05, 13.4], -72, { w: 6, l: 6 }); k.boostPad([60.6, 32.46, z], 90, { w: 6, l: 5 }); k.boostPad([70, 2.3, cz + RING1.r], [6, -90, 0], { w: 7, l: 6 });
  k.kibble([[-104, 0, 214], [-102, 0, 200], [-102, 0, 184]], 5); k.kibble([[-116, 1.6, 168], [-124, 1, 168]], 3); k.kibble([[-150, 1.6, 154], [-150, 1, 146]], 3); k.kibble([[256, 0, 58], [254, 0, 26], [240, 0, 8], [222, 0, 1]], 7); k.kibble([[143, 6, 0], [143, 28, 0]], 6);
  k.kibble([[14, 53, 22], [6, 55.4, 22], [-2, 52, 22]], 4); k.kibble([[-66, 41, 16.4], [-74, 36, 16]], 3); for (const e of [-1, 1]) k.kibble([[WIRE.x1 + 6, Y.wire - 0.5, z + e * WIRE.gap], [WIRE.x0 - 5, Y.wire - 0.4, z + e * WIRE.gap]], 4); k.kibble([[CURTAIN_X - 4, Y.wire, z], [50, 32.4, z], [60, 32.4, z]], 5);
  k.kibble([[111, COATS.y, 59], [100, COATS.y, 64.6], [84, COATS.y, 65.9], [56, COATS.y, 65.9]], 7); k.kibble([[238, 0, 21.4], [GUN.deck - 3, GUN.y, GUN.z], [GUN.x + 2, GUN.y, GUN.z]], 5); k.kibble([[36, 0, 49], [16, 0, 56], [4, 0, 70]], 5); k.kibble([[-28, 0, 86.4], [-22.4, 0, 95.4], [-13, 0, 108.4]], 4);
  for (const [x, zz, r] of [[118, -44.2, -92], [66, -46.4, -90], [6, -47, -90], [-44, -47, -90]] as const) k.boostPad([x, 0.12, zz], r, { w: 7, l: 6 }); for (const [x, zz, r] of [[102, 64.4, -77], [74, COATS.r, -90], [56, COATS.r, -90]] as const) k.boostPad([x, COATS.y + 0.05, zz], r, { w: 6.6, l: 6 });
}
