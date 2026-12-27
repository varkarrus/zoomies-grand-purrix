// CIRQUE DU SOMMEIL, part 2: the lap, and the ways beside it that are nothing but road.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import { arc, bend, CANNON, CURTAIN_X, DECK, FLIGHT, HAT2, HOME, HOOP, KICK1, KICK2, LANDING, LANE_Z, LINE_Z, n, RAD, RING1, STAGE, TURN, W, WIRE, Y, type Pt } from './circus_plan.ts';

/** Out of the hall, round by the fence and up to the finish line. Drawn from its beginning to its end. */
export const homeLine = (off = 0): Pt[] => { const { z, r, x1 } = HOME, x0 = KICK2[0], c0: [number, number] = [x0 + r, z - r], c1: [number, number] = [x1, z - r]; return [{ p: [x0 - off, 0, 196] }, ...arc(c0, r + off, -90, 0, 0, 0, 7), ...arc(c1, r + off, 0, 90, 0, 0, 7), { p: [off, 0, LINE_Z + 12] }]; };
/** From the finish line through the door, then to the right and up round ring one, to the feet of the elephant. */
export const spiral = (): Pt[] => { const [cx, cz] = RING1.at, r = RING1.r; return [{ p: [36, 0, cz + r] }, { p: [cx - 24, 1.6, cz + r] }, ...arc(RING1.at, r, 0, 180, 4, Y.stage - 0.6, 10), { p: [cx - 10, Y.stage, cz - r] }]; };

/** `line` = the paint of the lines along both sides. */
export function roads(k: TrackKit, line = 'paint'): { home: Road; spiral: Road } {
  const edge = (pts: Pt[], w: number): void => { for (const q of [-1, 1]) k.sweep(pts, (_f) => (q < 0 ? [[-w, 0.06], [-w + 1.1, 0.06]] : [[w - 1.1, 0.06], [w, 0.06]]), { mat: line, solid: false, step: 2 }); };
  const flat = (pts: Pt[], w: number): Road => { const r = k.road(pts.map((q) => ({ ...q, w })), { mat: 'sawdust', thick: 0, step: 2 }); edge(pts, w); return r; };
  const home = flat(homeLine().filter((q) => q.p[2] > 212 || q.p[0] > -60).map((q) => ({ ...q, p: [q.p[0], 0.05, q.p[2]] as V3 })), W); // a little higher than the floor of the hall and the alley, which it runs over
  flat([{ p: [0, 0, LINE_Z + 14] }, { p: [0, 0, 130] }, { p: [0, 0, 78] }, ...arc([30, 78], 30, -90, -180, 0, 0, 6).slice(1), { p: [44, 0, 48] }], W);
  const up = k.road(spiral().map((q) => ({ ...q, w: DECK })), { mat: 'deck', thick: 1, step: 2 }); edge(spiral(), DECK);
  flat([{ p: [196, 0, 0] }, ...arc(STAGE.bend.at, STAGE.bend.r, 180, 90, 0, 0, 7), { p: [STAGE.x, 0, STAGE.hat + 6] }], W);
  return { home, spiral: up };
}

/** The wooden floors in the tent: the elephant's stage, a platform at each end of the wire, and the deck round the last pole. */
export function decks(k: TrackKit): void {
  const box = (x0: number, x1: number, z0: number, z1: number, y: number, t = 1.2): void => { k.box(Math.abs(x1 - x0), t, z1 - z0, { mat: 'deck', at: [(x0 + x1) / 2, y - t, (z0 + z1) / 2] }); }, z = LANE_Z;
  box(80, CURTAIN_X - 14, z - 10, z + 10, Y.stage); box(CURTAIN_X, WIRE.x0 - 0.5, z - 10, z + 18, Y.wire); k.box(0.8, Y.wire - Y.stage - 0.06, 20, { mat: 'sisal', at: [CURTAIN_X - 0.1, Y.stage, z] });
  box(WIRE.x1 + 0.5, HOOP.edge, z - 9, z + 18, Y.wire); k.wedge(10, 1.8, 7, { mat: 'deck', tint: '#ffd25a', at: [(HOOP.ramp + HOOP.edge) / 2, Y.wire, z], rot: -90, surf: 'ramp' });
  for (const zz of [z - WIRE.gap, z, z + WIRE.gap, WIRE.far]) { const m = (WIRE.x0 + WIRE.x1) / 2; k.rail([[WIRE.x0, Y.wire - 0.1, zz], [m, Y.wire - 1.5, zz], [WIRE.x1, Y.wire - 0.1, zz]], { mat: 'gloss', tint: zz === WIRE.far ? '#7fb2ff' : '#ffe08a', r: 0.17 }); }
  box(HOOP.land, TURN.at[0] - 2, z - 9, z + 9, Y.west); box(CANNON.x + 14, TURN.at[0] - 2, 7, 25, Y.west); k.extrude(Array.from({ length: 21 }, (_, i): [number, number] => { const t = (94.6 + i * 8.54) * RAD; return [Math.cos(t) * 25, Math.sin(t) * 25]; }), 1.2, { mat: 'deck', at: [TURN.at[0], Y.west - 0.6, TURN.at[1]], rot: [-90, 0, 0] }); k.cyl(4, Y.nest - Y.west - 1, { mat: 'slick', tint: '#e2324c', at: [TURN.at[0] - 3, Y.west, 0] });
}

export function mainRoute(k: TrackKit): { main: RouteNode[]; kick: { first: ReturnType<typeof F.kickTurn>; second: ReturnType<typeof F.kickTurn> } } {
  const z = LANE_Z, y = Y.stage, [cx, cz] = RING1.at;
  const hats = F.portal(k, { at: [STAGE.x, 0, STAGE.hat], rot: 0 }, { at: HAT2, rot: 0 }, { w: 13, h: 12, round: true });
  const first = F.kickTurn(k, { at: KICK1, from: 0, turn: 90, mat: 'mirror', w: 16, h: 10 }), second = F.kickTurn(k, { at: KICK2, from: 90, turn: -90, mat: 'mirror', w: 16, h: 10, road: 5 });
  k.zone('cannon', [CANNON.x + 2.5, Y.west + 4, CANNON.z], [5, 9, 15], { path: FLIGHT, power: 3.5 });
  const main: RouteNode[] = [
    n([0, 0, LINE_Z], W), n([0, 0, 150], W), n([0, 0, 126], W, { tag: 'plaza' }), n([0, 0, 96], W, { tag: 'door' }), n([0, 0, 78], 7.5), ...bend([30, 78], 30, -90, -180, 0, 0, 7.5, 4).slice(1), n([48, 0.5, cz + RING1.r], DECK - 1),
    n([cx - 18, 2.2, cz + RING1.r], DECK - 1), ...bend(RING1.at, RING1.r, 0, 180, 4, y - 0.6, DECK - 1, 9).map((q, i) => (i === 7 ? { ...q, tag: 'trunk' } : q)), n([84, y, z + 3.4], 5), n([70, y, z + 3.6], 5), n([56, y, z + 1], 5), n([CURTAIN_X + 1.2, y, z], DECK - 1, { climb: true }),
    n([CURTAIN_X - 3.4, Y.wire, z], 6, { tag: 'platform' }), n([WIRE.x0 + 0.2, Y.wire, z], 3.4, { rail: true }), n([(WIRE.x0 + WIRE.x1) / 2, Y.wire - 1.4, z], 3.4, { rail: true }), n([WIRE.x1 - 1, Y.wire, z], 4, { tag: 'perch' }),
    n([HOOP.edge + 0.6, Y.wire + 1.7, z], 4.5, { jump: 'hold' }), n([HOOP.land - 5, Y.west, z], 6), n([-86, Y.west, z], 6.5), ...bend(TURN.at, TURN.r, 180, 360, Y.west, Y.west, 6.5, 6), n([CANNON.x + 1, Y.west, CANNON.z], 5, { air: true, tag: 'cannon' }),
    ...FLIGHT.slice(1, -1).map((p) => n(p, 6, { air: true })), n([LANDING[0] + 3, 0, 0], W, { tag: 'landing' }), n([226, 0, 0], W), ...bend(STAGE.bend.at, STAGE.bend.r, 180, 90, 0, 0, W, 5).slice(1), n([STAGE.x, 0, 50], W, { tag: 'stage' }), n([STAGE.x, 0, 78], 7),
    ...hats, n([HAT2[0], 0, 126], 6, { tag: 'mirrors' }), n([HAT2[0], 0, 142], 6, { tag: 'kick1' }), ...first.nodes.slice(0, -1).map((q, i) => (i === 3 ? { ...q, tag: 'between' } : q)), ...second.nodes.slice(0, -1), n([KICK2[0], 0, 200], 7, { tag: 'out' }),
    ...bend([KICK2[0] + HOME.r, HOME.z - HOME.r], HOME.r, -90, 0, 0, 0, W, 5).slice(1).map((q, i) => (i === 0 ? { ...q, tag: 'home' } : q)), n([-58, 0, HOME.z], W), ...bend([HOME.x1, HOME.z - HOME.r], HOME.r, 0, 90, 0, 0, W, 5).slice(0, -1), n([0, 0, 203], W),
  ];
  return { main, kick: { first, second } };
}
