import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as B from './vet_below.ts';
import * as W from './vet_front.ts';
import * as L from './vet_life.ts';
import { paints, STYLE } from './vet_look.ts';
import * as O from './vet_other.ts';
import { LINE } from './vet_plan.ts';
import { shots, things } from './vet_things.ts';
import * as T from './vet_treat.ts';
import { ways } from './vet_ways.ts';
import * as Y from './vet_yard.ts';

export const track: TrackDef = {
  info: INFO.vet, gate: 'line',
  build() {
    const k = new TrackKit(INFO.vet, STYLE); paints(k); B.belowPaints(k); O.otherPaints(k);
    Y.ground(k); Y.carrier(k); Y.front(k); Y.lot(k);
    W.waiting(k); W.seats(k); W.desk(k); W.walls(k); W.doors(k); W.corridor(k); W.nook(k); W.squeaker(k);
    T.treat(k); T.scales(k); T.table(k); const cushion = T.bath(k); T.cabinet(k); T.duct(k);
    B.ward(k); B.cages(k); const chute = B.chute(k); B.cellar(k); O.other(k);
    L.patrol(k); L.twins(k); L.telly(k); L.mascot(k); L.reception(k); L.floater(k); L.lurker(k); L.ninth(k); L.giant(k); L.barrier(k); L.relief(k); L.gifts(k);
    L.nurse(k, 'Nurse 1', [-6, 0, -126], -20, { phase: 0.3 }); L.nurse(k, 'Nurse 2', [-38, 12.9, -127], 30, { phase: 1.7 }); L.nurse(k, 'Nurse 3', [150, 0, 78], -140, { phase: 3.1 }); L.nurse(k, 'Nurse 4', [82, 0, 24], 60, { phase: 0.8 }); L.nurse(k, 'Nurse 5', [163, -17, 131.5], 40, { phase: 2.3 });
    k.start(LINE, -90, { width: 12 }); ways(k, chute, cushion);
    things(k); shots(k); return k.killBelow(-70).finish();
  },
};
