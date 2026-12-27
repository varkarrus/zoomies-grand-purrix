// THE SHOW MUST GO WRONG, part 2: the lap. The front's road the other way round as far as the stage door; then up through the cabinet and over the lighting bridge, which are new; then the
// band's bend, the hoop, the wires, the elephant and ring one, downwards.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { BRIDGE, CABINET, HOOPS, wireMid } from './circus_back_plan.ts';
import { bend, CURTAIN_X, DECK, ELEPHANT, HAT2, HOME, HOOP, KICK1, KICK2, LANE_Z, LINE_Z, n, POLES, RAD, RING1, STAGE, TURN, W, WIRE, Y } from './circus_plan.ts';

/** The wooden floors in the tent, with the sisal on the sides from which one comes here. */
export function backDecks(k: TrackKit): void {
  const box = (x0: number, x1: number, z0: number, z1: number, y: number, t = 1.2): void => { k.box(Math.abs(x1 - x0), t, z1 - z0, { mat: 'deck', at: [(x0 + x1) / 2, y - t, (z0 + z1) / 2] }); }, z = LANE_Z;
  box(80, CURTAIN_X - 14, z - 10, z + 10, Y.stage); box(CURTAIN_X, WIRE.x0 - 0.5, z - 10, z + 18, Y.wire); k.box(0.8, Y.wire - Y.stage - 1.26, 20, { mat: 'stripe', tint: '#c21f3f', at: [CURTAIN_X - 0.42, Y.stage, z], surf: 'slick' });
  box(WIRE.x1 + 0.5, HOOP.edge, z - 9, z + 18, Y.wire); k.wedge(10, 1.8, 7, { mat: 'deck', tint: '#ffd25a', at: [HOOP.land - 4.4, Y.west, z], rot: 90, surf: 'ramp' });
  for (const zz of [z - WIRE.gap, z, z + WIRE.gap]) k.rail([[WIRE.x1, Y.wire - 0.1, zz], [wireMid, Y.wire - 1.5, zz], [WIRE.x0, Y.wire - 0.1, zz]], { mat: 'gloss', tint: '#ffe08a', r: 0.17 });
  // whoever falls into a net climbs out of it on the far side
  for (const [x, w, zz] of [[HOOP.edge - 0.3, 27, z + 4.5], [WIRE.x0 - 0.7, 28, z + 4]] as const) k.box(0.8, Y.wire - Y.net + 0.94, w, { mat: 'sisal', at: [x, Y.net - 1, zz] });
  const [cx] = TURN.at; box(HOOP.land, cx - 2, z - 9, z + 9, Y.west); box(-70, cx - 2, 7, 25, Y.west); k.extrude(Array.from({ length: 21 }, (_, i): [number, number] => { const t = (94.6 + i * 8.54) * RAD; return [Math.cos(t) * 25, Math.sin(t) * 25]; }), 1.2, { mat: 'deck', at: [cx, Y.west - 0.6, TURN.at[1]], rot: [-90, 0, 0] });
  // under the leap off the bridge, for those who only walked off it
  k.blocker(26, 0.6, 26, { at: [-57, Y.net - 0.6, 15], surf: { type: 'bounce', power: 45 } }); k.quad([-70, Y.net, 28], [-44, Y.net, 28], [-44, Y.net, 2], [-70, Y.net, 2], { mat: 'net', tint: '#fffaf0', solid: false }); k.box(0.8, Y.west - Y.net + 0.94, 18, { mat: 'sisal', at: [-69.7, Y.net - 1, 16] });
  const [px, pz] = POLES[3]; k.cyl(1.5, Y.crown - Y.west - 4.6, { mat: 'slick', tint: '#e2324c', at: [px, Y.west + 4.6, pz], sides: 14 });
}

export type Kicks = { first: ReturnType<typeof F.kickTurn>; second: ReturnType<typeof F.kickTurn> };
export function backRoute(k: TrackKit): { main: RouteNode[]; kick: Kicks } {
  const [cx, cz] = RING1.at, z = LANE_Z, E = ELEPHANT, C = CABINET, B = BRIDGE;
  const hats = F.portal(k, { at: HAT2, rot: 180 }, { at: [STAGE.x, 0, STAGE.hat], rot: 180 }, { w: 13, h: 12, round: true });
  const first = F.kickTurn(k, { at: KICK2, from: 180, turn: 90, mat: 'kickglass', w: 16, h: 10 }), second = F.kickTurn(k, { at: KICK1, from: 270, turn: -90, mat: 'kickglass', w: 16, h: 10, road: 5 });
  const main: RouteNode[] = [
    n([0, 0, LINE_Z], W), n([0, 0, 203], W), ...bend([HOME.x1, HOME.z - HOME.r], HOME.r, 90, 0, 0, 0, W, 5).slice(1), n([-51, 0, HOME.z], W), ...bend([KICK2[0] + HOME.r, HOME.z - HOME.r], HOME.r, 0, -90, 0, 0, W, 5).slice(0, -1), n([KICK2[0], 0, 203], 6.5, { tag: 'mouth' }),
    ...first.nodes.slice(0, -1), ...second.nodes.slice(0, -1), n([HAT2[0], 0, 132], 6), ...hats, n([STAGE.x, 0, 88], 7, { tag: 'stage' }), n([STAGE.x, 0, 62], W), n([STAGE.x, 0, 42], W), ...bend(STAGE.bend.at, STAGE.bend.r, 90, 180, 0, 0, W, 5).map((q, i) => (i === 0 ? { ...q, tag: 'bend' } : q)),
    n([206, 0, 0], W, { tag: 'yard' }), n([184, 0, 0], 7.5), n([164, 0, 0], 7), n([C.x + 9, 0, 0], 6), n([C.x + 0.8, 0, 0], 5.5, { climb: true }), n([C.x - 4, C.top, 0], 5, { tag: 'lid' }), n([C.back, C.top, 0], 5),
    ...B.from.slice(1, -1).map((q, i) => n(q.p, B.w - 1, i === 2 ? { tag: 'bridge' } : {})), n([15.4, 50, 21.9], B.w - 1, { jump: 'hold' }), n([-4, 48.5, 22], B.w - 1), ...B.to.slice(1, -1).map((q) => n(q.p, B.w - 1)), n([-59.4, 41.7, 17], B.w - 1, { air: true, tag: 'brink' }),
    n([-79, Y.west, 16], 6), n([-90, Y.west, 16], 6.5), ...bend(TURN.at, TURN.r, 360, 180, Y.west, Y.west, 6.5, 6), n([-87, Y.west, z], 6), n([HOOP.land - 8.4, Y.west + 0.2, z], 4.5, { tag: 'hoop' }), n([HOOPS.ramp + 0.5, HOOPS.y, z], 4.2, { jump: 'hold' }), n([HOOP.edge + 4, Y.wire, z], 5, { tag: 'perch' }),
    n([WIRE.x1 - 0.2, Y.wire, z], 3.4, { rail: true }), n([wireMid, Y.wire - 1.4, z], 3.4, { rail: true }), n([WIRE.x0 + 1, Y.wire, z], 4, { tag: 'platform' }), n([CURTAIN_X - 0.8, Y.wire, z], 5, { air: true }),
    n([E.rump + 7, E.back, z], 3.4), n([E.head, E.back, z - 0.6], 3, { air: true, tag: 'trunk' }), n([97, 14.7, z + 2.2], 5.5), ...bend(RING1.at, RING1.r, 155, 0, 12.9, 4, DECK - 1, 8).map((q, i) => (i === 3 ? { ...q, tag: 'lions' } : q)),
    n([cx - 18, 2.2, cz + RING1.r], DECK - 1), n([48, 0.5, cz + RING1.r], DECK - 1), ...bend([30, 78], 30, -180, -90, 0, 0, 7.5, 4).slice(1), n([0, 0, 96], W, { tag: 'door' }), n([0, 0, 126], W, { tag: 'plaza' }), n([0, 0, 152], W),
  ];
  return { main, kick: { first, second } };
}
