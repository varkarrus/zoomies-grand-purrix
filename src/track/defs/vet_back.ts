// SECOND OPINION, the Backside of Silent Pill.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as E from './vet_back_home.ts';
import * as L from './vet_back_life.ts';
import { dimmed, NIGHT, nightPaints } from './vet_back_look.ts';
import * as R from './vet_back_road.ts';
import { DRIPS, floorOf, HOLE, SHAFT_UP, STACK_UP, WALL_X } from './vet_back_plan.ts';
import { shots, things } from './vet_back_things.ts';
import { ways } from './vet_back_ways.ts';
import * as B from './vet_below.ts';
import * as W from './vet_front.ts';
import { floater, ninth, nurse, reception } from './vet_life.ts';
import { LINE } from './vet_plan.ts';
import * as T from './vet_treat.ts';
import * as Y from './vet_yard.ts';

export const track: TrackDef = {
  info: INFO['vet-b'], gate: 'line',
  build() {
    const k = new TrackKit(INFO['vet-b'], NIGHT); nightPaints(k); B.belowPaints(k); R.roadPaints(k);
    const out = { c: WALL_X, w: HOLE.w, h: HOLE.h, frame: null };
    dimmed(k, 0.8, () => { Y.ground(k, { free: [[-4, 0, 164], [8, 0, 163], [16, 0, 163]] }); Y.carrier(k); Y.front(k, { hole: { x: WALL_X, w: HOLE.w, h: HOLE.h }, bye: 'OH. YOU MAY GO.' }); Y.lot(k); });
    dimmed(k, 0.5, () => {
      W.waiting(k, { south: [{ c: -78, w: 20, h: 17, frame: null }, { c: -98, w: 14, h: 12, y: 12, frame: null }, { c: -42, w: 20, h: 13, y: 12, frame: null }, out] }); W.seats(k, { aside: true }); W.desk(k, { back: true }); W.walls(k, { exam: 'NO ENTRY' }); W.doors(k, { swap: false }); W.corridor(k, { back: true }); W.nook(k);
      T.treat(k, { ceil: null }); T.scales(k, { spring: false }); T.table(k); T.bath(k, { pole: false }); T.cabinet(k, { popped: true }); T.duct(k, { back: true }); B.ward(k, { ceil: null, trap: false }); B.cages(k, STACK_UP);
    });
    const chute = B.chute(k, SHAFT_UP, { from: 46, to: 1, turn: 0.6, floor: floorOf }); B.cellar(k);
    R.funnel(k); R.crankBed(k); R.roofs(k); R.ruler(k); R.flex(k); R.samples(k); R.lift(k); R.tiles(k); k.rail(DRIPS, { mat: 'metal', tint: '#eef4ee', r: 0.32 });
    R.screens(k); E.wall(k); E.found(k);
    L.searcher(k); L.watch(k); L.sleepers(k); L.laundry(k, chute); L.aloft(k); L.town(k); L.posters(k); L.lights(k); reception(k); floater(k); ninth(k, { back: true }); nurse(k, 'Nurse 1', [-6, 0, -126], -20, { phase: 0.3 }); nurse(k, 'Nurse 2', [24, 0, 99], 200, { phase: 1.7 });
    k.start(LINE, 90, { width: 12 }); ways(k, chute); things(k, chute); shots(k); return k.killBelow(-70).finish();
  },
};
