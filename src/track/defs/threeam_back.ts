// 2:59 AM. The Backside of 3:00 AM. It has not happened yet: the clock runs backwards, and what is dropped falls up.
//
// The lap (1367 units, 35 s at 150 cc): over the start line the other way, out of the cat flap, down the waste pipe, up the jet in the middle of the filling sink and in at the cupboard's back door, past the vacuum, over the mountain in the bowl,
// onto the bed and off it again (it is not a cat bed), up the kicked-off blanket and in one long bend to the right onto the kitchen island, over its edge and along it, through the bell, round the clock by the clock, off the minute hand onto the bell and in at the fridge's window, down the
// endless hallway, over the two plates, home.
// Other ways: up the stream in the sink; down the inside of the blanket to the foot that kicks into falling up, over the worktop overhead; along the second hand; up the fridge's cable; through the kettle's steam onto the table; over the fallen fridge door; along the wallpaper.
// Last lap: it gets stuck at 2:59:59. Everything stands still, also the milk, from the fridge down to the kitchen.
// Files: _back_plan (numbers, how time runs), _back_look (the kit that recolours, turns round and winds back what the front builds, light), _back_road (what is new to drive on), _back_ways (other ways, boxes, kibble), _back_life (who is up).
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { bed } from './threeam_bed.ts';
import * as C from './threeam_clock.ts';
import * as K from './threeam_cupboard.ts';
import { dress } from './threeam_dress.ts';
import { HAM, fridge } from './threeam_fridge.ts';
import * as V from './threeam_gravity.ts';
import { hallRoad, hallway } from './threeam_hall.ts';
import { nightMats, rugRoad } from './threeam_look.ts';
import { FRIDGE, HALL, KITCHEN, PLATES, cupPen, node, nodesOf, outPts, sinkPts, twistPts } from './threeam_plan.ts';
import * as S from './threeam_sink.ts';
import * as T from './threeam_start.ts';
import { wallpaper } from './threeam_wall.ts';
import { NightKit, STYLE, repaint } from './threeam_back_look.ts';
import * as B from './threeam_back_plan.ts';
import { nightlife } from './threeam_back_life.ts';
import * as R from './threeam_back_road.ts';
import * as W from './threeam_back_ways.ts';
import { clutter, crowd } from './threeam_goodies.ts';

export const info = INFO['threeam-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new NightKit(info, STYLE); nightMats(k); T.tiles(k); T.shell(k); k.mend = (o) => (o.mat === 'trim' && o.at?.[1] === 0 ? { ...o, at: [o.at[0], -0.08, o.at[2]] } : o); T.flats(k, B.apart); k.mend = (o) => o; T.pieces(k, B.apart); T.memories(k, { rot: -90, text: 'BREAKFAST?\nEVEN LESS.' }); T.squares(k);
    k.drop = (kind) => kind === 'wind'; hallway(k); k.mend = (o) => (o.mat === 'enamel' && o.only === 'visual' && o.at?.[1] === FRIDGE.y - 1.4 ? { ...o, at: [o.at[0] + 0.3, o.at[1], o.at[2]] } : o); fridge(k, B.TAIL); k.mend = (o) => o; k.drop = () => false; k.mine(() => R.paints(k));
    C.face(k); C.hours(k); C.works(k, false, [-22, 197]); C.glass(k, 32, 168, false); C.bell(k); rugRoad(k, outPts(), { ends: 0 }); k.mine(() => { R.hands(k); R.springboard(k); });
    V.side(k, [...twistPts(), ...B.islandPts(1, -68)], [...B.BLANKET].reverse()); k.mend = (o) => (o.mat === 'blockEdge' ? { ...o, scale: 0.996 } : o); V.overhead(k, [...B.UPTHERE].reverse(), [], 42); k.mend = (o) => o; V.upstairs(k, false); R.toast(k); bed(k, { at: B.FEET, y: 1.4, kick: R.kick });
    K.kib(k); K.bowl(k); k.mine(() => { R.mountain(k); R.skirting(k); R.bolster(k); R.blanket(k); R.net(k); R.flights(k); }); K.spill(k); K.room(k, false); k.mend = (o) => (o.mat === 'chromeg' && Math.abs(o.at?.[0] ?? 0) === 6.2 ? { ...o, at: [o.at![0] * 1.03, o.at![1], o.at![2]] } : o); K.vacuum(k); k.mend = (o) => o; S.mats(k); S.basin(k, { push: -17, middle: (at) => k.mine(() => R.fill(k, at)) }); S.cereal(k); k.taken = (at) => at[0] < -206 && at[1] < -8; S.pipe(k, [...B.pipe].reverse()); k.taken = () => false; S.doorstep; k.mat('flapglass', { color: '#4dffd2', shade: 'glass', alpha: 0.4, emissive: 0.35, double: true }); S.doorstep(k); k.mine(() => R.jet(k));
    R.farTable(k); wallpaper(k); k.mine(() => { R.milk(k); R.bannister(k); R.cords(k); }); dress(k);
    repaint(k); k.start([-45, 0, -78], -90, { width: 12 });

    const [A, Bp] = PLATES, up = (q: { p: V3; w: number; up?: V3 }, x: Partial<RouteNode> = {}): RouteNode => ({ p: q.p, w: q.w, ...(q.up && q.up[1] < 0.995 ? { up: q.up } : {}), ...x }), back = <X>(a: X[]): X[] => [...a].reverse(), air = (P: V3[], w = 5): RouteNode[] => P.map((p) => node(p, w, { air: true }));
    const ring = back(C.ringPts().slice(2)), hall = back(hallRoad().nodes(8));
    const lap: RouteNode[] = [
      node([-45, 0, -78], 9), node([-84, 0, -78], 9), node([-120, 0, -78], 9), node([-151.5, 0, -78], 8), node([-168, 0, -78], 7), ...B.pipe.slice(0, -1).map((q) => node(q.p, 5.4)), node(B.toJet[0].p, 5.4, { tag: 'mouth' }), ...B.toJet.slice(1, -1).map((q) => node(q.p, 5.4)), node(B.toJet[4].p, 5.4, { air: true }), ...air(B.JET.path.slice(0, -1)),
      node(B.JET.path[B.JET.path.length - 1], 6, { air: true }), node([-196, 22, -66], 6, { tag: 'door' }), ...back(nodesOf(cupPen().spots.filter((q) => q.s > 14 && q.s < 90))), node([-166, 23.2, -9], 7, { tag: 'bowl' }), ...B.HEAP.slice(0, -1).map((q) => node(q.p, 6)), node(B.HEAP[4].p, 6, { jump: 'hold' }), ...B.BLANKET.slice(1, -1).map((q, i) => up(q, i ? {} : { tag: 'bed' })),
      ...back(B.islandPts(1, -68, 6).slice(1)).map((q, i) => up(q, i ? {} : { tag: 'island' })), ...back(twistPts()).map((q, i) => up(q)),
      ...back(outPts().slice(0, -1)).map((q, i) => node(q.p, q.w, i === 1 ? { tag: 'bell' } : i === 5 ? { tag: 'three' } : {})), ...ring.map((q) => node(q.p, 6)), node([-77.6, 12, 136], 5, { tag: 'twelve' }), node(B.BOARD[1], 3.6, { jump: 'hold' }), node(B.GONG, 4, { air: true }), node([-27, 20, 135.4], 6, { tag: 'nave' }),
      ...back(HAM).slice(2).map((p, i) => node(p, 6, i === 2 ? { tag: 'ham' } : i === 3 ? { tag: 'porch' } : {})), ...hall.slice(0, -1).map((q, i) => (i === hall.length - 4 ? { ...q, tag: 'inside' } : q)), node(HALL.at, 6, { tag: 'hall' }), node([111, Bp.at[1] + 0.1, 36], 6), node([109.6, Bp.at[1] - 0.3, 26.6], 6, { jump: 'tap' }), node([107.6, A.at[1] + 0.3, 11], 6), node([105.6, A.at[1] - 0.4, -9], 6, { jump: 'tap' }), node([104.6, 0, -26], 6),
      ...back(KITCHEN.slice(1)).map(([p, w], i) => node(p, w, i === 0 ? { tag: 'corner' } : i === 3 ? { tag: 'dining' } : {})),
    ];
    k.main(lap); nightlife(k, lap); W.ways(k); k.mine(() => W.goodies(k)); clutter(k); k.taken = ([x, y, z]) => x > 76 && x < 96 && y < 14 && z > -20 && z < 44; crowd(k, k.curve(sinkPts(), { step: 1.5 })); k.taken = () => false;
    return k.killBelow(-34).finish();
  },
};
