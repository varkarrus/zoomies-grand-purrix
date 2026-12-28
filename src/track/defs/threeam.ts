// 3:00 AM. The kitchen of Breakfast Dash, as a cat sees it at three in the morning.
//
// The lap: 1476 units. s = way from the line, yaw 0 = +z, 90 = +x, L / R = which way it bends. Every number is in threeam_plan.ts, every place has its file. What hangs on walls, stands about and is only there to be seen: threeam_dress.ts.
//    s     where                          heading                     height        what
//    0     line (-45, -78)                90                          0             the old straight to x 66, the old first corner: 100, L 90             _start
//  185     the floor falls away (104, -25)  0                         0 > 4         leap, plate A (106, 1.5, 1), leap, plate B (111, 3.8, 34)             _start
//  256     hallway with no end (112, 44)  0, L 30 R 40, R 120 R 40    4 > 20        rolls over by 180 on the way, the carpet stays down                   _hall
//  376     fridge (42 .. -46, 136)        -90, gentle S               20            ham, bottles, the vault 54 high; out through half a grapefruit        _fridge
//  505     clock (-90, 164)               L 266 R 28, then 180        12            leap onto XII, round to III, a sock, alarm clocks                     _clock
//  700     bell (-57, 135)                180                         12 > 6        under the clock's broken piece, through the bell                      _clock
//  735     island on its edge (-57, 107)  180, gentle S               6 > 34        the rug turns up = +y > -x, over the island's edge > +y               _gravity
//  861     toaster (-54, -19)             180 > -90, in the air       34 > 51 > 27  1.5 s of flight                                                       _gravity
//  930     bed, pillow, bowl (-152, -9)   -90                         27 > 31 > 23  past the feet, off the pillow, into the food bowl, half empty         _bed
// 1016     cupboard (-196, -30)           R 90 R 22, then 180         22            the vacuum cleaner stands straight ahead and lunges every 3.4 s       _cupboard
// 1095     sink (-241, -94)               L 270, R 46 > 20            20 > -12      a galaxy; whoever falls into it comes out of the pipe as well         _sink
// 1295     waste pipe (-225 .. -176)      90                          -9 > 0        pad, doorstep, cat flap at x -151, home                               _sink
// Fast: straight, nave, island, bed, pipe. Tricky: plates, clock and sock, vacuum cleaner, sink. Calm: hallway, bell.
//
// Side ways, their length against that of the road, and what they gain a lap at 150 cc (three laps, a good driver):
//  table 299 / 320, 1.0 s: straight on at the first corner; cookbook, jelly on a chair, table, glide (a kettle's steam lifts the short ones)     doors 145 / 174, 0.9 s: out of the open door, up the fridge's fallen one, narrow
//  shelf 259 / 308, 1.5 s: jelly, gallery, fishbone, through the middle of the window, down the cable    three 72 / 159, 1.0 s: along the clock's hands, no railing; `five` instead on the last lap: 104, 1.2 s
//  worktop 201 / 221, 1.2 s: jelly behind the bell, falling up onto the worktop overhead, off its end in a barrel roll and straight onto the bed   hose 165 / 144, 0.8 s: under the vacuum cleaner while it breathes in
//  chain 151 / 200, 0.9 s: a small jump onto the chain of the plug, through the middle of the galaxy
//  wallpaper 126 / 122, 0.9 s: off the kitchen floor onto the wall on the left, along its scratching rope over the hole, a kick into the hallway; who slips off lands on a board beside the plates    _wall
//
// Last lap: the pieces drift together again, plates close the two gaps, the hour hand moves to five, it gets light all round.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { PILLOW, bed, onBed } from './threeam_bed.ts';
import { GULP, HOOD, cupboard } from './threeam_cupboard.ts';
import { clock, ringPts } from './threeam_clock.ts';
import { dress } from './threeam_dress.ts';
import { CABLE, FALLEN, FISHBONE, HAM, JELLY, fridge } from './threeam_fridge.ts';
import { goodies } from './threeam_goodies.ts';
import { LEAPJELLY, gravity, onWorktop, rolling } from './threeam_gravity.ts';
import { branch, hallRoad, hallway } from './threeam_hall.ts';
import { life } from './threeam_life.ts';
import { STYLE, nightMats } from './threeam_look.ts';
import { BOWL, HALL, KITCHEN, PIPE, PLATES, TOAST, TUMBLE, DIAL, Pen, cupPen, islandPts, node, nodesOf, outPts, pipePts, sinkAt, sinkPts, twistPts } from './threeam_plan.ts';
import { chain, sink } from './threeam_sink.ts';
import { onTable, start } from './threeam_start.ts';
import { wallWay, wallpaper } from './threeam_wall.ts';

export const track: TrackDef = {
  info: INFO.threeam,
  build() {
    const k = new TrackKit(INFO.threeam, STYLE); nightMats(k); start(k); hallway(k); fridge(k); clock(k); gravity(k); bed(k); cupboard(k); sink(k);
    k.start([-45, 0, -78], 90, { width: 12 }); goodies(k); dress(k); wallpaper(k);

    const [A, B] = PLATES, up = (q: { p: V3; w: number; up?: V3 }, x: Partial<RouteNode> = {}): RouteNode => ({ p: q.p, w: q.w, ...(q.up && q.up[1] < 0.995 ? { up: q.up } : {}), ...x }), ring = ringPts(), out = outPts(), tw = twistPts(), cup = cupPen().spots;
    const lap: RouteNode[] = [
      ...KITCHEN.map(([p, w], i) => node(p, w, i === 3 ? { tag: 'dining' } : i === 6 ? { tag: 'corner' } : {})), node([104.6, 0, -23], 6, { jump: 'hold' }), node([105.6, A.at[1] - 0.45, -5], 6), node([107.4, A.at[1] + 0.5, 12], 6, { jump: 'hold' }), node([110.4, B.at[1], 29], 6), node([HALL.at[0], HALL.at[1], HALL.at[2]], 6, { tag: 'hall' }),
      ...hallRoad().nodes(8).slice(1).map((q, i) => (i === 3 ? { ...q, tag: 'inside' } : q)), ...HAM.slice(0, -1).map((p, i) => node(p, 6, i === 0 ? { tag: 'fridge' } : i === 2 ? { tag: 'nave' } : {})), node([-46, 20, 136], 6, { jump: 'hold', tag: 'lip' }), node([-78, 12, 136.2], 6, { tag: 'clock' }),
      ...ring.slice(2).map((q) => node(q.p, 6)), ...out.slice(1).map((q, i) => node(q.p, q.w, i === 1 ? { tag: 'three' } : i === 2 ? { tag: 'under' } : i === 3 ? { tag: 'bell' } : {})), ...tw.slice(1).map((q) => up(q)), ...islandPts(1, -72, 6).slice(1).map((q) => up(q)), ...islandPts(-76, -88, 6).map((q) => up(q)),
      node([-53.5, TOAST.at[1], -10], 6, { tag: 'toaster' }), node([-53.5, TOAST.at[1], -16.6], 6, { air: true }), ...TOAST.path.slice(1, -1).map((p) => node(p, 5, { air: true })), node(onBed(21, 0, 0.1), 5, { tag: 'bed' }), node(onBed(28, 0, 0.1), 5), node(onBed(34, 0, 0.1), 5), node(onBed(PILLOW.t - 4.4, 0, 0.8), 5, { air: true }), node([-131, 33.6, BOWL.at[2]], 5, { air: true }), node([BOWL.at[0] + 1, BOWL.at[1] + 0.6, BOWL.at[2]], 7, { tag: 'bowl' }),
      node([BOWL.at[0] - 10, BOWL.at[1] + 0.8, BOWL.at[2]], 7), node([BOWL.at[0] - 19, BOWL.at[1] + 1.5, BOWL.at[2]], 6, { tag: 'gate' }), ...nodesOf(cup.filter((q) => q.s > 28)), ...sinkPts().slice(1).map((q, i) => node(q.p, 6.4, i === 0 ? { tag: 'sink' } : i === 7 ? { tag: 'stream' } : {})),
      ...pipePts().slice(1).map((q, i) => node(q.p, 5.6, i === 0 ? { tag: 'pipe' } : {})), node([PIPE.end + 8, 0, -78], 7), node([-151.5, 0, -78], 8), node([-120, 0, -78], 9), node([-84, 0, -78], 9),
    ];
    k.main(lap); const tilt = new Map(sinkPts().map((q) => [q.p.join(), q.bank])); life(k, lap.map((q) => ({ ...q, bank: tilt.get(q.p.join()) })));
    const rail = (P: V3[], lift = 0.3): RouteNode[] => P.map((p) => node([p[0], p[1] + lift, p[2]], 1, { rail: true }));
    // over the table, off its far edge, and down onto the fallen fridge door
    k.alt('table', { from: 'dining', to: 'nave', weight: 0.5, skill: 0.35 }, [
      node([84, 0, -79.5], 5), node([98, 0, -76.5], 4), node([107.5, 0, -71.5], 4), node([113, 0, -66], 3), node([119.3, 4, -53.8], 3), node([121.4, 4.9, -48.8], 3, { air: true }), node(onTable(119.4, -17, 0.1), 4), node(onTable(116, -9, 0.1), 4), node(onTable(111, 4, 0.1), 4), node(onTable(104.5, 22.7, 0.1), 4), node(onTable(98.8, 38.6, 0.1), 3, { jump: 'glide' }),
      node([58, 20.1, 124], 5), node([51, 20, 133], 5), node([39, 20, 135], 5),
    ]);
    // the floor has gone, the wall has not: along the wallpaper from the corner straight into the hallway
    k.alt('wallpaper', { from: 'corner', to: 'inside', weight: 0.45, skill: 0.25 }, wallWay());
    // the hallway bends left, the open door is straight ahead
    k.alt('doors', { from: 'hall', to: 'nave', weight: 0.4, skill: 0.2 }, [node([112, 5.1, 52], 4), node([112, 6.4, 64], 3.4), node([111.5, 7.4, 73], 3), ...branch().slice(1).map((q) => node(q.p, 3)), ...FALLEN.slice(1, -1).map((p) => node(p, 4)), node([54, 20.1, 120], 4), node([41, 20, 125], 5)]);
    // jelly, gallery, fishbone, out through the middle of the window and down the fridge's own cable
    k.alt('shelf', { from: 'fridge', to: 'under', weight: 0.4, skill: 0.5 }, [node([53, 20, 132], 4), node([43, 20, 125.4], 3.4), node([JELLY[0] + 2, JELLY[1] + 0.6, JELLY[2] + 0.4], 3, { air: true }), node([-6, 30, 120.8], 3.4), node(FISHBONE[0], 3), ...FISHBONE.slice(1, 4).map((p) => node(p, 2)), ...rail([[-48.4, 31.1, 136], ...CABLE.slice(1, -1)]), node(CABLE[CABLE.length - 1], 1.5, { air: true }), node([-61.4, 11.2, 154], 3)]);
    // three o'clock: in along the minute hand, out along the hour hand. Six o'clock on the last lap
    const [cx, cy, cz] = DIAL.c, H = 0.32, T = 14, in12 = new Pen([cx + T, cy, cz - 28], -90, 3.4).turn(T, 90, cy + H, 2.8, 5), past = new Pen([cx, cy + H, cz - T], 0, 2.8).turn(T, 90, cy + H, 2.8, 5).go(5, cy + H).turn(T, 90, cy, 3, 5);
    k.alt('three', { from: 'clock', to: 'three', weight: 0.35, skill: 0.6, when: 'early' }, nodesOf([...in12.spots.slice(1), ...past.spots.slice(1)]));
    k.alt('five', { from: 'clock', to: 'three', weight: 0.6, skill: 0.2, when: 'final', settle: 6 }, nodesOf([...in12.spots.slice(1), ...new Pen([cx, cy + H, cz - 7], 0, 2.8).turn(24, 30, cy + H, 2.8, 5).go(9, cy + H).turn(13, 150, cy, 3, 5).spots]));
    // off the jelly and up: the worktop overhead has its own idea of down. Off its end one rolls over once and lands on the bed like everybody else
    const over = (x: number, z: number, o: Partial<RouteNode> = {}): RouteNode => node(onWorktop(x, z), 3, { up: [0, -1, 0], ...o });
    k.alt('worktop', { from: 'bell', to: 'bed', weight: 0.35, skill: 0.55 }, [node([-61.2, 5.9, 127.6], 3), node([-65.2, 5.9, 121.6], 3), node([-67.6, 5.8, 115.4], 3), node([LEAPJELLY[0], LEAPJELLY[1] + 0.7, LEAPJELLY[2]], 3, { air: true }), over(46, 90.3), over(32, 90.6), over(18, 90.8), over(4, 91.1), over(-7, 91.4, { air: true }), ...rolling([TUMBLE.from, ...TUMBLE.path.slice(0, -1)], -1, 1)]);
    // swallowed whole: under the hood while it breathes in
    k.alt('hose', { from: 'gate', to: 'stream', weight: 0.4, skill: 0.4 }, [node([-177, 23, -12], 5, { slow: 0.85 }), node([-183.2, 22.2, -20], 4, { slow: 0.85 }), node([-187.4, 22, -30], 3.4), node([HOOD[0], 22, HOOD[2] + 4], 3, { air: true }), ...GULP.slice(0, -1).map((p) => node(p, 3, { air: true })), node([-212, 14.2, -125.4], 5)]);
    // the chain of the plug. Whoever flies toward it cuts the corner a little: the first places to aim at lie outside of it
    const C = chain(), { x: sx, z: sz } = sinkAt(), wide = (p: V3, i: number): V3 => { const q = 1 + ([1.6, 0.5][i] ?? 0) / Math.hypot(p[0] - sx, p[2] - sz); return [sx + (p[0] - sx) * q, p[1], sz + (p[2] - sz) * q]; }; k.alt('chain', { from: 'sink', to: 'pipe', weight: 0.35, skill: 0.5 }, [node([-195.7, 20.8, -78], 5), node([-196.6, 20.2, -85], 4), node([-198.2, 19.4, -92.5], 3, { jump: 'tap' }), ...rail(C.slice(2, -1).map(wide), 0), node(C[C.length - 1], 2), node([C[C.length - 1][0] + 7, C[C.length - 1][1] - 1, C[C.length - 1][2]], 3)]);
    return k.killBelow(-34).finish();
  },
};
