// Good Mourning, part 4: the road, and the ways beside it.
import type { RouteNode } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { LAID } from './manors_ball.ts';
import { LIFT } from './manors_crypt.ts';
import { DOOR, PORTRAIT } from './manors_hall.ts';
import { BALCONY, BALL, BANK, CRYPT, DOWN, GREEN, HALL, LAMPS, LAND, LOFT, OVER, OVERYAW, ROOM, SCENE, SILL, STEPS, TABLE, YARD, ZL } from './manors_plan.ts';
import { CARPET, FLOOR, INSIDE, RAFTERS, ROPE, SPOT, TRAY, TRELLIS, along, edge } from './manors_back_plan.ts';

export function ways(k: TrackKit, vine: F.Pipe): void {
  const face = ROOM.hall[3] - 0.6, oils = { w: 9.4, h: 9.4, mat: 'views' }, air = { w: 12, h: 14, mat: null };
  const home = F.portal(k, { at: [BALCONY[0] - 0.75, LAND, BALCONY[2]], rot: -90 }, { at: [PORTRAIT, LAND, face], rot: 180 }, oils), end = SCENE.pts[SCENE.pts.length - 1].p;
  const into = F.portal(k, { at: OVER, rot: OVERYAW + 180 }, { at: end, rot: 180 }, oils), out = F.portal(k, { at: [-14, LAND, 296], rot: 180 }, { at: [-PORTRAIT, LAND, face], rot: 180 }, oils);
  // second, larger gates a cat's length in front of each, for whoever only brushes past the frame
  F.portal(k, { at: [BALCONY[0] + 1, LAND, BALCONY[2] - 1], rot: -90 }, { at: [PORTRAIT + 1, LAND, face], rot: 180 }, { w: 14, h: 14, mat: null }); F.portal(k, { at: [OVER[0] - 1.2, OVER[1] - 2, OVER[2] - 1.9], rot: OVERYAW + 180 }, { at: end, rot: 180 }, air); F.portal(k, { at: [-14, LAND, 298.4], rot: 180 }, { at: [-PORTRAIT, LAND, face], rot: 180 }, { ...air, w: 18 });

  const cellar = along(k, [...DOWN.pts].reverse(), 7, { bed: [-10, -11, -104], nave: [-48, -12, -108], stair: DOWN.at('roots'), landing: DOWN.at('landing') });
  const stem = vine.nodes({ from: 20, to: vine.length - 6, every: 8, w: 3.6, deg: (s) => 26 * Math.sin((s / vine.length) * Math.PI * 2) }), down = along(k, INSIDE, 8, { half: SPOT, well: [107, BALL, 8] }), carpet = along(k, CARPET, 9), yard = along(k, [...YARD.pts].reverse(), 9);
  k.main([
    { p: [0, 0, 0], w: 8, tag: 'line' }, ...cellar, { p: [-82, 18, ZL + 0.6], w: 7, tag: 'vine' }, ...stem.map(({ p, up, w }): RouteNode => ({ p, up, w })),
    ...RAFTERS.map((p, i): RouteNode => ({ p, w: i ? 7 : 6, ...(i === 1 ? { tag: 'loft' } : i === 2 ? { tag: 'blades' } : {}) })), { p: [64.6, LOFT, ZL], w: 6, air: true }, { p: [82, STEPS, ZL], w: 6 }, ...down, { p: [107, BALL, 39], w: 5, tag: 'dining' },
    { p: [107, TABLE, LAID.z0 + 1], w: 5.5, tag: 'table' }, { p: [107, TABLE, 88], w: 6 }, { p: [107, TABLE, 106], w: 6, tag: 'dessert' }, { p: [107, TABLE, LAID.z1 - 0.6], w: 6, air: true }, { p: [107, BALL, 141], w: 5, tag: 'door' }, { p: [107, BALL, 150], w: 5.5, tag: 'floor' }, ...carpet.slice(1, -1),
    { p: [BALCONY[0] + 7, LAND, BALCONY[2]], w: 5, tag: 'balcony' }, ...home, { p: edge(1), w: 4, air: true, tag: 'edge' }, { p: FLOOR(1), w: 5, tag: 'hall' }, { p: [7.6, HALL, 203], w: 5 }, { p: [1.6, HALL, 188], w: 6 }, { p: [0, HALL, 176], w: 6.5, tag: 'gate' }, { p: [0, 0, SILL + 4], w: 6 }, { p: [0, 0, SILL - 5], w: 6 }, { p: [0, 0, 134], w: 6 }, { p: [0, 0, BANK + 2], w: 6, tag: 'bridge' }, ...yard.slice(0, -1),
  ]);

  // -- the other ways
  const climb: RouteNode[] = [{ p: [TRELLIS.x - 22, GREEN, TRELLIS.z - 1.6], w: 4 }, { p: [TRELLIS.x - 1, GREEN + 9.6, TRELLIS.z], w: 4, climb: true }, { p: [TRELLIS.x + 2.6, LOFT, TRELLIS.z], w: 3 }, { p: [-4, LOFT, -32], w: 4 }];
  k.alt('trellis', { from: 'landing', to: 'loft', weight: 0.35, skill: 0.4 }, [{ p: [-83, 18, -31.5], w: 4 }, { p: [-74, 18, -37.6], w: 3.5 }, { p: [-64, 18, -41], w: 3.5 }, { p: [-50, 18, -39.6], w: 4 }, ...climb]);
  k.alt('rope', { from: 'blades', to: 'half', weight: 0.4, skill: 0.35 }, [{ p: [50, LOFT, -25], w: 3.5 }, { p: [58, LOFT, -23], w: 3 }, { p: [64.8, LOFT, -21.8], w: 2, air: true }, ...ROPE.slice(1).map((p): RouteNode => ({ p, rail: true, w: 1 }))]);
  k.alt('country', { from: 'table', to: 'gate', weight: 0.4 }, [{ p: [110, TABLE, 96], w: 4 }, { p: [112.4, TABLE, 111.6], w: 2.5, air: true }, { ...into[0], air: true }, ...into.slice(1), ...along(k, [...SCENE.pts].reverse(), 7).slice(1, -1), ...out, { p: edge(-1), w: 4, air: true }, { p: FLOOR(-1), w: 5 }, { p: [-7.6, HALL, 203], w: 5 }, { p: [-1.6, HALL, 188], w: 5 }]);
  const [A, B] = LAMPS; k.alt('chandeliers', { from: 'dessert', to: 'balcony', weight: 0.35, skill: 0.5 }, [{ p: [107, TABLE, LAID.z1 - 1.4], w: 4, jump: 'hold' }, { p: [107, BALL + 8, 143], w: 4 }, { p: [105.6, BALL + 8, 146.8], w: 3, jump: 'tap' }, { p: [B[0], B[1], B[2]], w: 3 }, { p: [B[0] - 4.4, B[1], B[2] + 5], w: 3, air: true }, { p: TRAY, w: 3 }, { p: [TRAY[0] - 3.4, TRAY[1], TRAY[2] + 6], w: 3, air: true }, { p: [A[0], A[1], A[2]], w: 3 }, { p: [A[0] - 5, A[1], A[2] + 5.4], w: 3, jump: 'tap' }, { p: [58.6, LAND, 205.4], w: 3 }, { p: [52, LAND, 210], w: 4 }]);
  k.alt('waxed', { from: 'floor', to: 'edge', weight: 0.05 }, [{ p: [103, BALL, 168], w: 5 }, { p: [96, BALL, 186], w: 5 }, { p: [86, BALL, 199], w: 5 }, { p: [75, BALL, 203.6], w: 4 }, { p: [68, BALL, 204.6], w: 3, air: true }, { p: [58, LAND, 205.6], w: 3 }, { p: [BALCONY[0] + 5, LAND, 208.6], w: 3 }, ...home.map((n, i): RouteNode => ({ ...n, p: i ? [n.p[0] + 3.4, n.p[1], n.p[2]] : [n.p[0], n.p[1], n.p[2] - 3.4] }))]);
  k.alt('lift', { from: 'bed', to: 'loft', when: 'final', settle: 2.5, weight: 0.8, skill: 0.1 }, [{ p: [-24, CRYPT, -110], w: 5 }, { p: [-38, CRYPT, -109.4], w: 5 }, { p: [-48.6, CRYPT, -104.6], w: 4 }, { p: [LIFT.x + 1.2, CRYPT, -95], w: 3.5 }, { p: [LIFT.x, CRYPT, -88], w: 3.5 }, { p: [LIFT.x, CRYPT, -80], w: 3.5 }, { p: [LIFT.x, CRYPT, -66.2], w: 3.5, climb: true }, { p: [LIFT.x, GREEN, -63], w: 3.5 }, { p: [LIFT.x + 0.6, GREEN, -52], w: 3.5 }, { p: [-50, GREEN, -43], w: 4 }, ...climb]);
  k.alt('held door', { from: 'floor', to: 'gate', when: 'final', settle: 4, weight: 0.8, skill: 0.1 }, [{ p: [101, BALL, 160], w: 5 }, { p: [84, BALL, 171], w: 5 }, { p: [62, BALL, 188], w: 5 }, { p: [48, BALL, DOOR.z - 0.6], w: 4 }, { p: [36, BALL, DOOR.z - 1], w: 3.5, air: true }, { p: [9, HALL, 187], w: 5 }]);
}
