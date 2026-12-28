// TIME FLIES. A museum at night, a hole in time in its big clock, and one valley three times over: long, long ago, today, and the day after tomorrow.
//
// Every lap is a road of its own (k.laps), and the finish line is a gate that three stones have been holding open since before there were numbers:
//   run-up  the great hall, under the ribs of a long-neck, into the clock
//   lap 1   log, tar, up the tail and the neck of the same long-neck, round the crater, down the cooled lava in front of runaway wheels, through the cave where the cats hide
//   lap 2   over the lake, round the cat rock, half-pipe, climbing wall, out through the big telescope, market, Underground
//   lap 3   boulevard, between the ears of the cat rock, glass lift, Best Human in Show, two long glides, the garage of the vacuum cleaners, and home through the back door
// time_plan.ts   where everything is, the same numbers for all three ages        time_roads.ts   what one runs on        time_land.ts   the land under it
// time_shapes.ts   rock, tree, gate and mound, which have been there all along   time_beasts.ts   dinosaurs and people    time_look.ts   four lights, all paints
// time_stone.ts, time_park.ts, time_future.ts, time_museum.ts   the four places   time_life.ts   items, kibble, sounds, flyover
import type { RouteNode, TrackDef } from '../../core/types.ts';
import * as F from '../feats.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { AT, BOATS, CRATER, ERAS, FUTURE, GATE, HALL, JETTY, PARK, SLABS, STONE, beds, ground, node, type Era } from './time_plan.ts';
import { futureRoad, hallRoad, parkRoad, stoneRoad } from './time_roads.ts';
import { land } from './time_land.ts';
import { STYLE, clock, paints } from './time_look.ts';
import { BELLY, bellyTrail, stoneAge } from './time_stone.ts';
import { BACK, concreteWay, swanWay, today } from './time_park.ts';
import { EXPRESS, expressLane, tomorrow } from './time_future.ts';
import { museum } from './time_museum.ts';
import { breakables, flight, pickups, sounds } from './time_life.ts';

const THREE = { ...INFO.time, laps: 3 };

export const track: TrackDef = {
  info: THREE,
  build() {
    const k = new TrackKit(THREE, STYLE); paints(k); for (const b of beds) b.length = 0;
    const inside = <R>(era: number, fn: () => R): R => { let r!: R; k.group({ at: AT[era] }, () => { r = fn(); }); return r; };
    // the roads first: the land is made to fit them
    const hall = hallRoad(k), stone = inside(STONE, () => stoneRoad(k)), park = inside(PARK, () => parkRoad(k)), future = inside(FUTURE, () => futureRoad(k));
    inside(STONE, () => bellyTrail(k)); inside(PARK, () => { concreteWay(k); swanWay(k); }); inside(FUTURE, () => expressLane(k));
    for (const e of ERAS) inside(e, () => land(k, e));
    museum(k); inside(STONE, () => stoneAge(k, stone.neck)); inside(PARK, () => today(k)); inside(FUTURE, () => tomorrow(k, future.lift)); pickups(k); breakables(k); sounds(k);

    // four holes in time: the clock, the gate, the gate, and the gate again, which this time leads home. In and out stand a step apart, back to back
    const gate = (era: number, side: 1 | -1): F.Door => ({ at: [AT[era][0] + GATE.x + side, AT[era][1], AT[era][2] + GATE.z], rot: -90 }), hole = { w: GATE.w - 1, h: GATE.h - 1, round: true };
    const p1 = F.portal(k, { at: [0, 0, HALL.end] }, gate(STONE, -1), hole), p2 = F.portal(k, gate(STONE, 1), gate(PARK, -1), hole), p3 = F.portal(k, gate(PARK, 1), gate(FUTURE, -1), hole), p4 = F.portal(k, gate(FUTURE, 1), { at: [0, 0, HALL.back + 3] }, hole);
    const lap = (n: RouteNode[]): RouteNode[] => n.slice(1, -1);
    k.start([0, 0, 0], 0);
    k.main([...hall.out, ...p1, ...lap(stone.nodes), p2[0], { ...p2[1], tag: 'today' }, ...lap(park), p3[0], { ...p3[1], tag: 'tomorrow' }, ...lap(future.nodes), ...p4, ...hall.back]); k.laps('today', 'tomorrow', 1);

    const at = (era: Era, x: number, y: number, z: number, w: number, more: Partial<RouteNode> = {}): RouteNode => node(AT[era][0] + x, AT[era][1] + y, AT[era][2] + z, w, more), low = (x: number, z: number, w: number): RouteNode => at(STONE, x, ground(STONE, x, z) + 0.45, z, w);
    // under him instead of over him: whoever misses the tail gets there anyway. Up the vines beside his chin, not below it: the camera needs the room
    k.alt('belly', { from: 'tail', to: 'rim', weight: 0.35, skill: 0 }, [...BELLY.slice(1).map(([x, z]) => low(x, z, 4.5)), at(STONE, 24.8, 15, -97, 5, { climb: true }), at(STONE, 31, 46, -98, 5)]);
    // across the crater, on what floats
    k.alt('crater', { from: 'rim', to: 'slide', weight: 0.35, skill: 0.55 }, [at(STONE, 53, 46, -105, 4, { jump: 'hold' }), ...SLABS.map(([x, , z]) => at(STONE, x + 2, CRATER.lava + 1.9, z, 4, { jump: 'hold' })), at(STONE, 116, 46, -93, 5)]);
    // two swans for hire
    k.alt('swans', { from: 'shore', to: 'ashore', weight: 0.35, skill: 0.4 }, [...JETTY[0].map(([x, z, y], i) => at(PARK, x, y!, z, 4, i === 2 ? { jump: 'hold' } : {})), ...BOATS.map(([x, y, z], i) => at(PARK, x + 0.4, y, z - 5 * i, 3.6, i ? { jump: 'tap' } : {})), ...JETTY[1].map(([x, z, y]) => at(PARK, x, y!, z - 2, 4))]);
    // over the back of his likeness, and up the wall beside the climbers
    k.alt('dippy', { from: 'skate', to: 'top', weight: 0.4, skill: 0.1 }, [...BACK.slice(1).map(([x, z, y, w]) => at(PARK, x, y!, z, w!)), at(PARK, 24.8, 15, -96.4, 4, { climb: true }), at(PARK, 31, 46, -98.6, 5)]);
    // up against the traffic
    k.alt('express', { from: 'lane', to: 'boulevard', weight: 0.35, skill: 0.5 }, EXPRESS.map(([x, z, y, w]) => at(FUTURE, x, y!, z, w!)));

    k.killBelow(-20).flyover(...flight()); const t = k.finish(); clock.run = t.runUp = HALL.end; clock.home = t.routes[0].length - t.laps![1] - 80; return t;
  },
};
