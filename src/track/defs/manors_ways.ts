// Bad Manors, part 9: the ways through the house.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { PORTRAIT } from './manors_hall.ts';
import { LAID } from './manors_ball.ts';
import { BALCONY, BALL, BANK, CAPE, CHIM, CLIMB, DANCE, DOWN, HALL, LAMPS, LAND, LEAP, LOFT, OVER, PANTRY, OVERYAW, PIVOT, REACH, ROOM, SCENE, SILL, SWING, TABLE, YARD, ZL } from './manors_plan.ts';

const RAD = Math.PI / 180;
const stairTop = (s: number): V3 => [PIVOT[0] + s * REACH * Math.sin(SWING * RAD), LAND, PIVOT[2] + REACH * Math.cos(SWING * RAD)];

export function ways(k: TrackKit): void {
  const back0 = ROOM.hall[3] - 0.6, ball = F.portal(k, { at: [PORTRAIT, LAND, back0] }, { at: [BALCONY[0] - 1.2, LAND, BALCONY[2]], rot: 90 }, { w: 9.4, h: 9.4, mat: 'oils' });
  const into = F.portal(k, { at: [-PORTRAIT, LAND, back0] }, { at: [-14, LAND, 296] }, { w: 9.4, h: 9.4, mat: 'oils' }), from = SCENE.pts[SCENE.pts.length - 1].p, onto = F.portal(k, { at: from }, { at: OVER, rot: OVERYAW }, { w: 9.4, h: 9.4, mat: 'oils' });
  // whoever comes in from the side and only brushes past a picture is drawn in as well: a second gate stands a cat's length in front of each
  F.portal(k, { at: [PORTRAIT, LAND, back0 - 2.2] }, { at: [BALCONY[0] - 1.2, LAND, BALCONY[2]], rot: 90 }, { w: 12, h: 14, mat: null }); F.portal(k, { at: [-PORTRAIT, LAND, back0 - 2.2] }, { at: [-14, LAND, 296] }, { w: 12, h: 14, mat: null });
  F.portal(k, { at: [from[0], from[1], from[2] - 2.6] }, { at: OVER, rot: OVERYAW }, { w: 16, h: 16, mat: null }); // the way out of the landscape is generous too: leapers used to land on the frame
  const top = stairTop(1), yard = YARD.nodes(k, 9), down = DOWN.nodes(k), climb = CLIMB.nodes(k), dance = DANCE.nodes(k);
  climb[climb.length - 1].jump = 'hold';
  k.main([
    ...yard.slice(0, -1), { p: [0, 0, BANK + 2], w: 6 }, { p: [0, 0, 135], w: 6 }, { p: [0, 0, SILL + 2], w: 6 }, { p: [0, HALL, 172], w: 6.5, tag: 'hall' }, { p: [0, HALL, 192], w: 7 }, { p: [0, HALL, PIVOT[2]], w: 4, tag: 'stairs' },
    { p: [top[0] / 2, (HALL + LAND) / 2, (PIVOT[2] + top[2]) / 2], w: 4 }, { p: top, w: 4 }, { p: [13.4, LAND, 264], w: 4 }, ...ball, { p: [54, LAND, BALCONY[2]], w: 5, air: true, tag: 'balcony' }, ...dance,
    { p: [107, BALL, 138], w: 5.5, tag: 'dining' }, { p: [107, TABLE, LAID.z1 - 1], w: 6 }, { p: [107, TABLE, 90], w: 6, tag: 'table' }, { p: [107, TABLE, 68], w: 6, tag: 'tableEnd' }, { p: [107, TABLE, LAID.z0 + 0.5], w: 6, air: true }, ...climb,
    { p: [59, LOFT, ZL], w: 6, tag: 'loft' }, { p: [38, LOFT, ZL], w: 7 }, { p: [14, LOFT, ZL], w: 7, tag: 'blades' }, { p: [LEAP + 1, LOFT, ZL], w: 7, jump: 'glide' }, ...down,
  ]);

  // -- the other ways
  k.alt('painting', { from: 'stairs', to: 'table', weight: 0.5 }, [{ p: [2.4, (HALL + LAND) / 2, PIVOT[2] + 21], w: 3 }, { p: [5, LAND, PIVOT[2] + 42.4], w: 3 }, { p: [0.6, LAND, PIVOT[2] + 46.6], w: 3.5 }, { p: [-7, LAND, PIVOT[2] + 51.4], w: 4 }, { p: [-12, LAND, PIVOT[2] + 56], w: 3.5 }, { p: [-13.6, LAND, PIVOT[2] + 60], w: 3 }, ...into, ...SCENE.nodes(k).slice(1, -1).map(({ tag: _, ...q }) => q), ...onto.map((q) => ({ ...q, air: true })), { p: [109, TABLE, 111], w: 5 }]);
  const [A, B] = LAMPS; k.alt('chandeliers', { from: 'balcony', to: 'table', weight: 0.35, skill: 0.5 }, [{ p: [55, LAND, 209], w: 3, jump: 'hold' }, { p: [A[0], A[1], A[2]], w: 3 }, { p: [A[0] + 5, A[1], A[2] - 5.6], w: 3, jump: 'hold' }, { p: [B[0], B[1], B[2]], w: 3 }, { p: [B[0] + 4, B[1], B[2] - 6.4], w: 3, jump: 'hold' }, { p: [105, BALL + 8, 148], w: 4 }, { p: [107, BALL + 8, 139.5], w: 4, air: true }, { p: [107, TABLE, 117], w: 5 }]);
  k.alt('underTable', { from: 'door', to: 'tower', weight: 0.2 }, [{ p: [100, BALL, 137], w: 3 }, { p: [99, BALL, 124], w: 3 }, { p: [104, BALL, 112], w: 4 }, { p: [107, BALL, 98], w: 4.5 }, { p: [107, BALL, 70], w: 4.5 }, { p: [107, BALL, 48], w: 5 }]);
  // up the chimney: back wall, breast, back wall, breast, and over the edge onto the pantry roof
  const { x, back, breast } = CHIM, kick = (y: number, y2: number, far: boolean): RouteNode[] => { const z = far ? breast - 0.6 : back + 0.6; return [{ p: [x, y, z], climb: true, w: 2.5 }, { p: [x, y2, z], jump: 'hold', w: 2.5 }]; };
  k.alt('chimney', { from: 'tableEnd', to: 'high', weight: 0.3, skill: 0.6 }, [{ p: [110, TABLE, LAID.z0 + 1], w: 4, air: true }, { p: [119, BALL, 40], w: 4 }, { p: [x, BALL, 29], w: 3, jump: 'hold' }, ...kick(17.5, 20.6, false), ...kick(23.4, 24.6, true), ...kick(27.6, 28.8, false), ...kick(31.8, 33, true), { p: [x, 36, back + 0.6], climb: true, w: 2.5 }, ...PANTRY.nodes(k, 6).slice(0, -1)]);
  k.alt('cape', { from: 'vigil', to: 'up', when: 'final', weight: 0.8, skill: 0.2 }, [...CAPE.map((q, i): RouteNode => ({ p: q.p, w: q.w - 1.4, ...(i === CAPE.length - 1 ? { jump: 'hold' as const } : {}) }))]);
}
