// MIDNIGHT AQUARIUM. After closing time: water below, beside and above, and a skeleton to run along.
//
// The plan (+x is left when one faces +z; aquarium_plan.ts holds the numbers, change them there and everything moves along). Lap 1266.
//   0-70      entrance hall, floor y 0, heading +z            carpet, half-width 8.6; the whale hangs overhead, the lap comes back along it
//   70-105    through the jaws of Megalodon, down to y -10
//   105-273   glass tunnel: left r48, long right r44 round sleeping Otto, left r40         walls and ceiling are road, too
//   273-460   jellyfish hall: half a turn left r60, three flights and two landings, up to y 34; a column of water splits each landing
//   460-690   terrace y 34 round the open tank: leap the channel (z 195..183), right r36, left r24, in over the hall's big window
//   690-820   leap onto the whale: tail, gap, gangway between the ribs, out through the mouth (y 33 -> 21), heading -z
//   820-965   penguin bowl: ice chute right r40, bowling lane heading +x (y 3), the kindergarten crossing twice
//   965-1115  touch pool: boardwalk, one long right r38
//   1115-1200 exit through the gift shop: an S through the shelves, then left r26 onto the start straight
// Other ways through (seconds a good bot gains at 150 cc; more in the slower classes): glass 1.4, lanterns 3, catwalk 1 (early laps) or Otto's arm .4 (last lap),
// lunch .8 (a rail over the corner of the tank), backbone .4, floor .5 (for whoever fell), turtles .6, shelves .7; and the high line 2.2: springboard, catwalk, fairy lights, whale's back, skull, cliff, without touching the ground.
// Nets for those who miss: scratching board and balcony at the last lantern, sandbar between the turtles, the hall floor under the whale.
// Where things live: _plan numbers, _halls floors and walls, _look paint; then one file of furniture per place: _lobby and _meg (hall), _deep, _fish and _otto (tank), _jelly, _front (terrace, harbour), _rim (lunch line, Bruno, signposts),
// _polar, _beach (touch pool), _shop; _sets what is left over, _life what moves on or near the road, _goodies what racers collect.
// Last lap: Otto taps the glass, turns red, surfaces; two arms slap the terrace, one replaces the catwalk, one rocks the whale, one waves the flag.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import type { Road } from '../kit.ts';
import { belugas, garden, tankLife } from './aquarium_fish.ts';
import { beach } from './aquarium_beach.ts';
import { deep } from './aquarium_deep.ts';
import { front } from './aquarium_front.ts';
import { goodies } from './aquarium_goodies.ts';
import { STYLE, mats } from './aquarium_look.ts';
import { BOARD, CATWALK, CHANNEL, CLIFF, LINE, SHELF, STAFF, TOYRAMP, bowl, drum, hall, lay, onGlass, pool, shop, tank, terrace, tunnel } from './aquarium_halls.ts';
import { JELLIES, jellies, planetarium } from './aquarium_jelly.ts';
import { TURTLES, catwalk, missing, penguins, turtles, whale } from './aquarium_life.ts';
import { lobby } from './aquarium_lobby.ts';
import { BRIDGE, bridge, escape, otto } from './aquarium_otto.ts';
import { RIM, TERRACE, TUBE } from './aquarium_plan.ts';
import { polar } from './aquarium_polar.ts';
import { LUNCH, bruno, lunchLine, signposts } from './aquarium_rim.ts';
import { bowlSet, hallSet, jellySet, poolSet, terraceSet } from './aquarium_sets.ts';
import { shopSet } from './aquarium_shop.ts';

/** Route nodes along part of a road. */
const pick = (r: Road, s0: number, s1: number, every: number, extra: Partial<RouteNode> = {}): RouteNode[] => { const n = Math.max(1, Math.round((s1 - s0) / every)); return Array.from({ length: n + 1 }, (_, i) => { const f = r.at(s0 + ((s1 - s0) * i) / n); return { p: [f.pos.x, f.pos.y, f.pos.z] as V3, w: f.w, ...extra }; }); };
/** Touch down before the middle of each stone, leave after it: bots need a moment of solid ground to see a landing. */
const hops = (P: V3[], near = 2.4, r = near, go: Partial<RouteNode> = { air: true }): RouteNode[] => P.slice(1, -1).flatMap((p, i): RouteNode[] => { const a = P[i], b = P[i + 2], q = (from: V3, to: V3, d: number): V3 => { const l = Math.hypot(to[0] - from[0], to[2] - from[2]); return [p[0] + ((to[0] - from[0]) / l) * d, p[1] - 0.2, p[2] + ((to[2] - from[2]) / l) * d]; }; return [{ p: q(a, p, -near), w: 3.5 }, { p: q(p, b, r), w: 3.5, ...go }]; });
const tag = (n: RouteNode[], i: number, t: string): RouteNode[] => { n.at(i)!.tag = t; return n; };

export const track: TrackDef = {
  info: INFO.aquarium,
  build() {
    const k = new TrackKit(INFO.aquarium, STYLE); mats(k);
    const { home, dive } = hall(k); tank(k); const tube = tunnel(k), ramp = drum(k), rim = terrace(k), { chute, lane } = bowl(k), walk = pool(k), gift = shop(k);
    whale(k); jellies(k); turtles(k); penguins(k); catwalk(k); otto(k); bridge(k); escape(k);
    hallSet(k); tankLife(k); garden(k, (x, z) => { let d = 1e9; for (let s = 0; s < tube.length; s += 6) { const p = tube.at(s).pos; d = Math.min(d, Math.hypot(p.x - x, p.z - z)); } return d; }); jellySet(k, ramp); terraceSet(k); belugas(k); bowlSet(k); poolSet(k); shopSet(k); lobby(k); missing(k); front(k); planetarium(k); deep(k, tube); polar(k); beach(k); lunchLine(k); bruno(k); signposts(k, tube);
    const rimAt = (z: number) => TERRACE.pts[0].p[2] - z, X = TERRACE.pts[0].p[0];
    k.start([0, 0.1, 0], 0, { width: 10 });
    k.main([
      ...pick(home, 16, 72, 14), ...tag(pick(dive, 8, 35, 9), -1, 'jaws'), ...tag(tag(pick(tube, 3, tube.length - 3, 9), -1, 'pond'), -2, 'fork'), ...tag(pick(ramp, 5, ramp.length - 2, 9), -2, 'top'),
      ...tag(tag(pick(rim, 6, rimAt(CHANNEL.z1 + 18), 8), 0, 'rim'), 2, 'landed'), { p: [X, RIM + 0.9, CHANNEL.z1 + 1.4], w: 6, jump: 'hold' }, { p: [X, RIM, CHANNEL.z0 - 8], w: 6, tag: 'deck' }, ...tag(pick(rim, rimAt(CHANNEL.z0 - 18), rim.length - 7, 8.5), -1, 'balcony'),
      { p: [0, RIM, 67.4], w: 4, jump: 'hold', tag: 'edge' }, { p: [0, 32.7, 44], w: 2.6 }, { p: [0, 32.1, 32], w: 3, tag: 'tail' }, { p: [0, 31.4, 19.1], w: 3.2, air: true },
      { p: [0, 25.2, 10.4], w: 3.4 }, { p: [0, 24, -9], w: 3.6 }, { p: [0, 22.5, -30], w: 3.6 }, { p: [0, 20.7, -46], w: 3.4 }, { p: [0, 21, -56.9], w: 2.4, air: true, tag: 'mouth' },
      ...pick(chute, 8, chute.length - 2, 7), ...tag(tag(tag(pick(lane, 6, lane.length - 2, 8), 1, 'lane'), 3, 'mid lane'), -3, 'end'), ...tag(tag(pick(walk, 2, walk.length - 2, 7.5).map((n) => ({ ...n, w: n.w! - 1.4 })), 0, 'pool'), -2, 'exit'), ...tag(pick(gift.shop, 0, gift.shop.length - 2, 10), 0, 'shop'), ...pick(gift.last, 4, gift.last.length - 1, 7), ...pick(home, 2, 8, 6),
    ]);
    // ------------------------------------------------------------------------------------------ other ways through
    // 1. up the side of the tunnel, along the inside of the long bend, over the ceiling and down the other wall
    const glass = (s: number, a: number): { n: RouteNode; f: V3 } => { const f = tube.at(s), g = onGlass(a), P = (x: number, y: number): V3 => [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x]; const u = P(...g.up); return { n: { p: P(...g.at), w: 3, up: [u[0] - f.pos.x, u[1] - f.pos.y, u[2] - f.pos.z] }, f: [f.tan.x, 0, f.tan.z] }; };
    const G: [number, number][] = [[21, -26], [31, -6], [42, 8], [56, 12], [70, 12], [84, 12], [98, 16], [109, 40], [119, 72], [129, 108], [139, 146], [150, 172], [160, 194]];
    k.alt('glass', { from: 'jaws', to: 'pond', weight: 0.5, skill: 0.35 }, [{ p: [tube.at(10).pos.x - 3.5, TUBE, tube.at(10).pos.z], w: 3.5 }, ...G.map(([s, a]) => glass(s, a).n), { p: [tube.at(171).pos.x + 3, TUBE, tube.at(171).pos.z], w: 4 }]);
    for (const s of [50, 90]) for (const a of [-7.5, 7.5, 22.5]) { const g = glass(s, a); k.boostPad(g.n.p, lay(g.f, g.n.up!), { w: 2.4, l: 6 }); }
    // 2. from lantern to lantern, up the middle of the jellyfish hall
    const land: V3 = [70, RIM, 232.6]; k.alt('lanterns', { from: 'fork', to: 'landed', weight: 0.4, skill: 0.5 }, [{ p: [-46, TUBE, 229], w: 5 }, { p: [-44.1, TUBE, 233.6], w: 4.5 }, { p: [-41.6, TUBE, 237.6], w: 4 }, { p: [-38.4, TUBE, 241.2], w: 4 }, { p: [-34, TUBE, 245.5], w: 3.8, jump: 'hold' }, ...hops([[-34, TUBE, 245.5], ...JELLIES, land], 4, 3.4), { p: [72.6, RIM, 229], w: 5 }]);
    // 3. springboard and catwalk, while there is a catwalk
    const B = BOARD.at, over = (P: V3[], w: number, to: V3[] = []): RouteNode[] => [{ p: [69, RIM, 226], w: 4 }, { p: [B[0] + 2.6, RIM, B[2] + 5.6], w: 3 }, { p: [B[0], B[1] + 0.2, B[2]], w: 2.4, air: true }, ...P.map((p, i): RouteNode => ({ p, w, air: i === P.length - 1 })), ...to.map((p): RouteNode => ({ p, w: 4.5 })), { p: [1, RIM, 82.5], w: 4 }];
    k.alt('catwalk', { from: 'rim', to: 'balcony', weight: 0.4, skill: 0.4, when: 'early' }, over([[47.4, RIM + 6, 178.6], ...CATWALK.slice(2).map((q) => q.p)], 2.6));
    // 4. on the last lap one of Otto's arms lies there instead
    k.alt('arm', { from: 'rim', to: 'balcony', weight: 0.5, skill: 0.4, when: 'final', settle: 13 }, over([[46.6, 40.3, 179], ...BRIDGE.slice(1)], 2, [[5.6, RIM, 101.5], [1.6, RIM, 93]]));
    const whaleback: RouteNode[] = [{ p: [0, 35.2, -4], w: 2.3 }, { p: [0, 35.3, -26], w: 2.4 }, { p: [0, 35.7, -34], w: 3 }, { p: [0, 34.4, -43], w: 2.6 }, { p: [0, 32.2, -51], w: 2.4 }, { p: [0, 30, -58.2], w: 2, jump: 'hold' }, { p: [17.5, 16.6, -87], w: 3 }, ...CLIFF.slice(2, 4).map((q): RouteNode => ({ p: q.p, w: 2.6 })), { p: [45, 11.9, -105], w: 2.6, jump: 'hold' }, { p: [72, 3.4, -117], w: 5 }];
    // 5. up on the whale's back, down its nose, and along the penguins' diving cliff
    k.alt('backbone', { from: 'tail', to: 'mid lane', weight: 0.45, skill: 0.45 }, [{ p: [0, 31.6, 22.6], w: 2.6, jump: 'hold' }, { p: [0, 35.2, 5], w: 2.2 }, ...whaleback]);
    // and the high line: catwalk, fairy lights, whale, cliff, without once touching the ground
    k.alt('highline', { from: 'rim', to: 'mid lane', weight: 0.2, skill: 0.75, when: 'early' }, [...over([[47.4, RIM + 6, 178.6], ...CATWALK.slice(2, -1).map((q) => q.p)], 2.6).slice(0, -2), { p: [6.4, RIM + 6, 106], w: 2.5 }, { p: [3.6, RIM + 6, 95.6], w: 2, jump: 'tap' }, { p: LINE[1], w: 1, rail: true }, { p: LINE[2], w: 1, rail: true }, { p: LINE[3], w: 1, rail: true }, { p: [1.4, 36.5, 14], w: 1.5, air: true }, { p: [0, 35.2, 9.6], w: 2.2 }, { p: [0, 35.2, 4], w: 2.2 }, ...whaleback]);
    // 6. along the sharks' lunch line, over the corner of the tank
    k.alt('lunch', { from: 'deck', to: 'balcony', weight: 0.4, skill: 0.4, when: 'early' }, [{ p: [71, RIM, 168], w: 3 }, { p: [67.7, RIM, 161.6], w: 2, jump: 'tap' }, ...LUNCH.slice(1, -1).map((p): RouteNode => ({ p, w: 1, rail: true })), { p: LUNCH[LUNCH.length - 1], w: 1.5, air: true }, { p: [9.5, RIM, 99.4], w: 4.5 }]);
    // 7. down to the floor of the hall, the moving walkway, and the staff door
    k.alt('floor', { from: 'balcony', to: 'lane', weight: 0.15 }, [{ p: [-5, RIM, 68], w: 4, jump: 'hold' }, { p: [-10.4, RIM + 2, 52], w: 4, air: true }, { p: [-16.5, RIM - 8, 34], w: 4, air: true }, { p: [-21.4, 0, 19], w: 5 }, { p: [-23, 0.14, 4], w: 3.2 }, { p: [-23, 0.14, -24], w: 3.2 }, { p: [-23, 0.14, -48], w: 3.2 }, { p: [-23, 0.14, -62], w: 3.6 }, { p: [-21, 0, -72], w: 4 }, { p: [-14, 0, -84], w: 5 }, ...STAFF.slice(0, 5).map((q): RouteNode => ({ p: q.p, w: q.w - 0.6 }))]);
    // 8. turtles
    const [T0, T1] = TURTLES; k.alt('turtles', { from: 'mid lane', to: 'shop', weight: 0.4, skill: 0.4 }, [{ p: [92, 3.2, -120], w: 5 }, { p: [100, 3.1, -121.9], w: 3.8 }, { p: [107, 3, -121], w: 3.8 }, { p: [113, 2.8, -118.3], w: 3.6 }, { p: [117.6, 2.7, -114.7], w: 3.4 }, { p: [120, 2.6, -112.4], w: 3, jump: 'hold' }, { p: [T0[0] - 1, 1, T0[2] - 2.8], w: 3.6 }, { p: [T0[0], 0.6, T0[2] + 5], w: 3.6, jump: 'tap' }, { p: [T1[0] + 0.4, 1, T1[2] - 2.6], w: 3.6 }, { p: [T1[0] - 1.8, 0.7, T1[2] + 4.2], w: 3.6, jump: 'tap' }, { p: [121.4, 0.6, -44.8], w: 5 }]);
    // 9. up the toy ramp, along the long shelf, and out through the window
    const lip = TOYRAMP.lip; k.alt('shelves', { from: 'exit', to: 0.013, weight: 0.4, skill: 0.3 }, [{ p: [115, 0.6, -40.8], w: 4.5 }, { p: [109, 0.3, -36.8], w: 4 }, { p: [103.4, 0, -32.6], w: 2.8 }, { p: [lip[0] + 0.6, lip[1] - 0.2, lip[2] - 0.2], w: 2.6, jump: 'hold' }, { p: [70, SHELF.y, SHELF.z + 0.4], w: 2.6 }, { p: [60, SHELF.y, SHELF.z + 0.6], w: 2.6 }, { p: [45.4, SHELF.y - 0.5, SHELF.z + 1.2], w: 2.6, air: true }, { p: [30, 0, -20], w: 4 }, { p: [18, 0, -14], w: 4.5 }, { p: [8.6, 0.1, -5.4], w: 4.5 }, { p: [3.4, 0.1, 5], w: 5 }]);
    goodies(k, { tube, ramp, rim, chute, lane, walk });
    k.killBelow(-40);
    return k.finish();
  },
};
