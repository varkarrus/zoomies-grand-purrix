// FISHBONE HARBOR. Pink dawn over a working harbour: one long machine of moving things, and a lighthouse you see from everywhere before you climb it.
// 3.6 units per metre. Water at -5. On the map +z is up and +x is to the LEFT.
//
// The lap, about 1320 units, all right-hand bends but the last:
//   s    0  FISH MARKET quay, start (0, 0) heading +x, 105 units straight, y 0
//      105  bend R25, up the gangplank, y 0 to 6; TRAWLER (105, 6, 52..138): deck, through the deckhouse, off the bow at y 11
//      245  leap, down to the LANDING STAGE (y -3), bend R28 (centre 77, 190)
//      320  under the PIER, heading -x along z 218, winding, y -3 to 0, two crabs going sideways
//      440  over the CONTAINERS (y 6), leap under the crane, S-bend R30, ramp to y 12
//      650  ICE HALL: ice bend R32 (centre -258, 170; its outside is a wall, see onBend), leap the belt that comes at you, ride the one that lifts you to y 20
//      840  bobsleigh CHUTE, bend R40, y 20 to 4
//      925  LIGHTHOUSE rock, tower at (-195, -22): the only left-hander, a full turn R22, y 2 to 34, first half indoors
//     1125  glide home, 96 units, over a causeway for those who fall short; 85 units of quay to the line
// Fast: quay, ship, glide. Tricky: pier, hall. Calm: the spiral. Numbers that carry it: a leap is 27 long and 4.3 high, a glide off y 35 more than 130 long.
// More ways, each ending near where the next begins ("the gull's road"):
//   smack     off the quay corner over a bobbing barge onto the trawler       rigging   up the net, over the deckhouse, down three wires to the top of the pier
//   boats     three rowing boats from the bow to a dock under the pier        stacks    two bounces up the containers, the swinging pallet, the hoist, the loft
//   belt      the wide line on the ice, then a belt with two stamps on it     cattree   the keeper's scratching post, two climbs instead of the spiral, and his wire home
//   icewall   sisal round the outside of the ice bend: run along it, kick off over the belt
//   whale     FINAL LAP: she surfaces where the boats lay as the first cat comes aboard the trawler; run along her back, and she blows you onto the pier
//
// Files: harbor_look (sky, light, water), harbor_paint (colours, helpers), harbor_ships (all that floats), harbor_shore (quay, pier, yard), harbor_works (ice hall, chute, lighthouse), harbor_life (creatures, kibble, things to knock over).
// What makes it a place, one file a stretch: harbor_quay, harbor_deck, harbor_stage (landing stage, under the pier), harbor_fair (on the pier), harbor_yard, harbor_hall, harbor_rock, harbor_sea.
// harbor_cast (sitting cats), harbor_small (gulls, crabs, icicles). harbor_lite makes round shapes with no more corners than their size deserves.
import type { Hex, RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { dressDeck } from './harbor_deck.ts';
import { dressFair } from './harbor_fair.ts';
import { dressHall } from './harbor_hall.ts';
import { encouragement, kibble, life } from './harbor_life.ts';
import { thrifty } from './harbor_lite.ts';
import { STYLE } from './harbor_look.ts';
import { dressQuay } from './harbor_quay.ts';
import { W, Way, beside, flat, paints } from './harbor_paint.ts';
import { sea } from './harbor_sea.ts';
import { BOAT, BOATS, BOW, HATCH, PLANKTO, TRAWLER, WHALE, WHALE_BACK, barge, buoys, moored, onBoat, rowingBoats, smack, trawler, whale } from './harbor_ships.ts';
import { dressRock } from './harbor_rock.ts';
import { dressStage } from './harbor_stage.ts';
import { HOIST, HOPS, PALLET, PIER, PLANK, QUAY, RISE, STAGE, STEP, WALK, YARD, causeway, gantry, market, pier, quay, stage, town, yard } from './harbor_shore.ts';
import { CHUTE, LOFT, POSTS, RAMP, ZIP, chute, hall, lighthouse, onBend } from './harbor_works.ts';
import { dressYard } from './harbor_yard.ts';

const ICE = new Way([-244, 12.12, 202], -90, 8).go(14).turn(32, 90, { w: 9 }).go(21, { w: 7.6 });
/** The fast lane: the wide line through the same bend, onto the belt. */
const WIDE = new Way([-250, 12.12, 202], -90, 8).go(12).turn(43, 90, { w: 7.6, step: 10 });
const keep = (w: Way, narrow: number, f: (p: V3) => boolean, extra: Partial<RouteNode> = {}): RouteNode[] => w.nodes(narrow, extra).filter((n) => f(n.p));
/** Names a stretch of the lap: the first node for which `f` holds gets the tag. */
const tag = (list: RouteNode[], name: string, f: (p: V3) => boolean): RouteNode[] => { const n = list.find((q) => !q.tag && f(q.p)); if (n) n.tag = name; return list; };

export const track: TrackDef = {
  info: INFO.harbor,
  build() {
    const k = thrifty(new TrackKit(INFO.harbor, STYLE)); paints(k);
    k.box(2400, 1, 2400, { mat: 'water', at: [0, W - 1, 100], world: true });
    quay(k); town(k); market(k); gantry(k); causeway(k); trawler(k); stage(k); pier(k); yard(k); hall(k); chute(k); lighthouse(k); rowingBoats(k); whale(k);
    // the barge across the corner of the quay, and the ramp of fish boxes that leads to her
    moored(k, BARGE, 42.4, { solid: true }, () => barge(k)); k.group({ at: [48, 0, 8.2], rot: 46 }, () => { k.wedge(12, 3.4, 11, { mat: 'ramp', at: [0, 0, -0.5] }); k.box(12.6, 0.5, 0.5, flat('#e0523f', [0, 3.1, 5.1])); });
    const boats: [V3, number, Hex, Hex][] = [[[-20, W + 0.2, 34], 78, '#e0523f', '#fff0d6'], [[-62, W + 0.2, 52], 100, '#2f8a8c', '#efc15a'], [[28, W + 0.2, 76], -60, '#f0b441', '#3a3350'], [[-104, W + 0.2, 96], 40, '#33456f', '#f0826a'], [[156, W + 0.2, 120], 10, '#e0523f', '#efc15a']]; for (const [p, yaw, hull, trim] of boats) moored(k, p, yaw, {}, () => smack(k, { hull, trim }));
    buoys(k, [[140, 60], [132, 150], [58, 100], [-6, 118], [-52, 150], [-130, 130], [-140, 34], [-120, -26], [-96, 40], [0, 160]]);

    life(k); encouragement(k); dressQuay(k); dressDeck(k); dressStage(k); dressYard(k); dressHall(k); dressRock(k); dressFair(k); sea(k); routes(k); racing(k);
    return k.killBelow(-20).flyover(
      { from: [250, 46, 150], to: [150, 26, 210], lookFrom: [40, 0, 60], lookTo: [-30, 6, 150], dur: 3.6 }, { from: [-90, 62, 120], to: [-120, 44, 60], lookFrom: [-195, 24, -22], lookTo: [-195, 34, -22], dur: 3.4 }, { from: [70, 16, 44], to: [7, 8, 3.4], lookFrom: [0, 4, -10], lookTo: [66, 4, -5], dur: 3.4 },
    ).finish();
  },
};

const BARGE: V3 = [77.1, W + 0.2, 39.6];

/** The top of a leap from a to b. Routes that follow the arc keep hold of their cats when another route passes close by. */
const over = (a: V3, b: V3): RouteNode => ({ p: [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 3.4, (a[2] + b[2]) / 2], w: 2.4, air: true });

function routes(k: TrackKit): void {
  const quayOut = tag(tag(keep(QUAY, 1.6, (p) => p[0] > 8), 'corner', (p) => p[0] > 20), 'bend', (p) => p[0] > 78), deck = TRAWLER.deck, stageIn = keep(STAGE, 1.6, (p) => p[2] > 188);
  for (const n of quayOut) if (n.p[0] > 70 && n.p[2] < 6) n.w! += 1; // the same in front of the shops
  const walk = tag(tag(WALK.nodes(1.7), 'pier', (p) => p[0] < -20), 'pierEnd', (p) => p[0] < -30), step = keep(STEP, 1.6, (p) => p[0] < -58); step[step.length - 1] = { p: [-112.6, 6.1, 218], w: 6, jump: 'hold' }; tag(step, 'boxes', (p) => p[0] < -92);
  const yardN = keep(YARD, 1.6, (p) => p[0] < -148 && p[0] > -185), rise = RISE.nodes(1.8), ice = tag(ICE.nodes(1.8), 'door', (p) => p[0] < -243); ice[ice.length - 1].jump = 'hold';
  const slide = tag(tag(CHUTE.nodes(1.4), 'slide', (p) => p[2] < 48), 'lip', (p) => p[0] > -256 && p[2] < 2); const ramp = tag(RAMP.nodes(1.5), 'crown', (p) => p[1] > 32.4); ramp[ramp.length - 1].jump = 'glide'; ramp[ramp.length - 1].tag = 'launch';
  k.main([
    { p: [0, 0.1, 0], w: 8 }, ...quayOut, ...PLANK.nodes(1.4).slice(1), { p: [105, deck, 62], w: 5.4, tag: 'stern' }, { p: [105, deck, 72], w: 5.4 }, { p: [105, deck, 80], w: 4.4 }, { p: [105, deck, 92], w: 4.4, tag: 'house' }, { p: [105, deck + 0.05, 104.5], w: 4.6 },
    ...BOW.map(([y, z], i): RouteNode => ({ p: [105, y, z - 0.6], w: 3.4, ...(i === BOW.length - 1 ? { jump: 'hold' as const } : {}) })), { p: [105, -2.9, 183], w: 8 }, ...stageIn, ...walk, ...step,
    { p: [-141, 0.1, 218], w: 7.4, tag: 'yard' }, ...yardN, ...rise, ...ice, { p: [-290, 12.12, 121.6], w: 6.4 }, { p: [-290, 12.12, 116], w: 6.4 }, { p: [-290, 16, 98], w: 6.4 }, { p: [-290, 20.05, 79.4], w: 6.4, tag: 'landing' }, { p: [-290, 20.05, 68], w: 6.4 }, ...slide, { p: [-243.4, 3.7, 0], w: 7 },
    { p: [-237.5, 2.1, 0.3], w: 7 }, { p: [-228, 2.1, 0.5], w: 7 }, { p: [-216, 2.1, 0.4], w: 6.6 }, ...ramp, { p: [-84, 0.1, 0], w: 10, tag: 'home' }, { p: [-66, 0.1, 0], w: 9 }, ...tag(keep(QUAY, 0.5, (p) => p[0] > -60 && p[0] < -8), 'quay', (p) => p[0] > -36), // wide: the pavement along the houses still counts as here
  ]);
  const top = PIER.y, out: RouteNode[] = [{ p: [4, top, 216], w: 6 }, { p: [-20, top, 218], w: 7 }, { p: [-38, top, 218], w: 6 }, { p: [-49, top, 218], w: 5, jump: 'hold' }, { p: [-80, 6, 218], w: 6 }]; // along the top of the pier and off its end
  k.alt('smack', { from: 'corner', to: 'house', weight: 0.4, skill: 0.4 }, [{ p: [37, 0.1, 1.6], w: 4 }, { p: [45.6, 0.7, 6], w: 2.4 }, { p: [51.4, 3.3, 11.4], w: 2.4, jump: 'hold' }, { p: [76.6, W + 0.2 + HATCH, 39], w: 2.6 }, { p: [82.6, W + 0.2 + HATCH, 45.6], w: 2.6, jump: 'hold' }, { p: [97, deck, 62], w: 3 }, { p: [101.6, deck, 71], w: 4 }, { p: [104, deck, 80], w: 4 }]);
  k.alt('rigging', { from: 'stern', to: 'boxes', weight: 0.4, skill: 0.5 }, [{ p: [99.5, deck, 68.5], w: 3 }, { p: [96, deck, 78.6], w: 2.4, climb: true }, { p: [96, 15, 82], w: 3 }, { p: [96.2, 15, 88], w: 3 }, { p: LINE[0], w: 1, rail: true }, ...LINE.slice(1, -1).map((p): RouteNode => ({ p: [p[0], p[1] + 0.2, p[2]], w: 1, rail: true })), { p: LINE[LINE.length - 1], w: 1, air: true }, { p: [26.2, top, 215.2], w: 5 }, { p: [8, top, 217.4], w: 6 }, ...out.slice(1)]);
  const [e0, e1] = PLANKTO, ashore: RouteNode[] = [{ p: [102.6, deck, 101], w: 3 }, { p: e0, w: 2.2 }, { p: [e1[0] + 0.6, e1[1] - 0.05, e1[2] - 0.9], w: 2, jump: 'hold' }]; // out by the starboard door
  k.alt('boats', { from: 'house', to: 'pier', weight: 0.5, skill: 0.35, when: 'early' }, [...ashore, ...BOATS.flatMap((_, i): RouteNode[] => { const h = BOAT.L / 2, land = onBoat(i, 6 - h); return [over(i ? onBoat(i - 1, h) : PLANKTO[1], land), { p: land, w: 3 }, { p: onBoat(i, h - 3), w: 3, ...(i < 2 ? { jump: 'hold' as const } : {}) }]; }), { p: [-1.2, -1.6, 208.4], w: 4 }, { p: [-12, -1.6, 213.6], w: 4 }]);
  const back = (z: number): V3 => { const a = (WHALE.yaw * Math.PI) / 180; return [WHALE.at[0] + Math.sin(a) * z, W + WHALE_BACK(z), WHALE.at[2] + Math.cos(a) * z]; };
  k.alt('whale', { from: 'house', to: 'boxes', weight: 0.9, when: 'final', settle: 2.5 }, [...ashore, over(PLANKTO[1], back(-25)), { p: back(-25), w: 3 }, { p: back(-6), w: 3 }, { p: back(12), w: 3 }, { p: back(WHALE.blow - 1), w: 2.4, air: true }, ...([[24.5, 9.2, 187.4], [16, 14.8, 192], [8, 15.8, 197.4], [0.6, 14.8, 204.2]] as V3[]).map((p): RouteNode => ({ p, w: 3, air: true })), { p: [-8, top, 211.6], w: 5 }, // the line is the flight as it really goes
     ...out.slice(1)]);
  const [a, b] = POSTS;
  k.alt('stacks', { from: 'pierEnd', to: 'slide', weight: 0.35, skill: 0.55 }, [{ p: [-41, 0, 212], w: 4 }, { p: [HOPS[0].at[0], 0.6, HOPS[0].at[2]], w: 2.8, air: true }, { p: [-59, 5.4, 206], w: 2.6, air: true }, { p: [-69.4, 4.7, 204.5], w: 2.6 }, { p: [HOPS[1].at[0], 5.4, HOPS[1].at[2]], w: 2.6, air: true }, { p: [-86.4, 10.8, 204.2], w: 2.6, air: true }, { p: [-97, 9.4, 203.4], w: 3 }, { p: [-106.5, 9.4, 201], w: 3, jump: 'hold' }, { p: [PALLET[0] + 4.4, PALLET[1], 197], w: 3 }, { p: [PALLET[0] - 6.6, PALLET[1], 195], w: 3, jump: 'hold' }, { p: [-153, 14.1, 191.2], w: 3 },
    { p: HOIST[0], w: 1, rail: true }, ...HOIST.slice(1, -1).map(([x, y, z]): RouteNode => ({ p: [x, y + 0.2, z], w: 1, rail: true })), { p: HOIST[HOIST.length - 1], w: 1, air: true }, { p: [-253, 20.06, 183.4], w: 2.6 }, ...LOFT.nodes(0.9).filter((n) => n.p[2] < 180 && n.p[2] > 90), { p: [-276.6, 20.05, 84], w: 2.6 }, { p: [-280, 20.05, 73], w: 3 }, { p: [-284, 20.05, 62], w: 4 }]);
  k.alt('belt', { from: 'door', to: 'landing', weight: 0.45, skill: 0.4 }, [...WIDE.nodes(4.4).slice(2, -1), { p: [-303.6, 12.4, 158], w: 2.6 }, { p: [-302.7, 12.5, 147], w: 2.5 }, { p: [-302.7, 12.5, 133], w: 2.5 }, { p: [-302.7, 12.5, 119], w: 2.7 }, { p: [-300.4, 13.6, 108], w: 3 }, { p: [-295.6, 16.2, 97], w: 4 }, { p: [-291.4, 18.8, 85.6], w: 5 }]);
  const onBelt = ([[-303, 12.5, 150], [-302.7, 12.5, 133], [-302.7, 12.5, 119]] as V3[]).map((p): RouteNode => ({ p, w: 2.5 }));
  k.alt('icewall', { from: 'door', to: 'landing', weight: 0.5, skill: 0.35 }, [{ p: [-254, 12.12, 205.4], w: 2.6 }, { p: [-264, 12.12, 205.8], w: 2.6, jump: 'hold' }, ...[28, 38, 48, 58].map((a): RouteNode => ({ p: onBend(a, 1, 4), w: 2, wall: 'L' })), { p: onBend(67, 1, 4), w: 2, wall: 'L', jump: 'hold' }, ...onBelt, { p: [-300.4, 13.6, 108], w: 3 }, { p: [-295.6, 16.2, 97], w: 4 }, { p: [-291.4, 18.8, 85.6], w: 5 }]);
  k.alt('cattree', { from: 'lip', to: 'quay', weight: 0.4, skill: 0.5 }, [{ p: [-233, 2, 5], w: 3.4 }, { p: [-224, 2, 7.8], w: 3 }, { p: [a.x - 0.5, 2, a.z - 1.2], w: 2.8, climb: true }, { p: [a.x + 3.4, a.y, a.z + 1.4], w: 2.8 }, { p: [b.x - 1, a.y, 14.2], w: 2, climb: true }, { p: [b.x + 3, b.y, 14.2], w: 2 }, { p: [ZIP[0][0] - 2.4, b.y, 14.2], w: 1.6 }, { p: ZIP[0], w: 1, rail: true }, ...ZIP.slice(1, -1).map((p): RouteNode => ({ p: [p[0], p[1] + 0.2, p[2]], w: 1, rail: true })), { p: ZIP[ZIP.length - 1], w: 1, air: true }, { p: [-71, 0.1, 9.4], w: 3 }, { p: [-54, 0.1, 6], w: 5 }]);
}

/** The line from the roof of the deckhouse down to the top of the pier. */
export const LINE: V3[] = [[96.4, 15.2, 92], [96.3, 15.2, 104.4], [95.8, 15, 114], [94, 14.9, 122.4], [79, 14, 150], [61, 13.2, 182], [48.4, 12.8, 203], [42, 12.7, 208.6], [32, 12.4, 213.4]];

function racing(k: TrackKit): void {
  for (const q of [-1, 0, 1]) k.rail(beside(LINE, q * 1.8), { mat: 'edge', r: 0.17, sides: 5 }); // three lines side by side: whoever runs off the roof catches one
  k.start([-2, 0.1, 0], 90, { width: 13 });
  k.items([40, 0.1, 0], 90, { count: 5, gap: 3 }); k.items([68, -2.9, 218], -90, { count: 5, gap: 2.8 }); k.items([-172, 0.1, 206], -65, { count: 4, gap: 3 }); k.items([-290, 12.1, 164], 180, { count: 5, gap: 2.8 }); k.items([-222, 2.1, 0.4], 90, { count: 4, gap: 3 }); k.items([-46, 0.1, 0], 90, { count: 6, gap: 3 });
  k.items([-14, PIER.y, 218], -90, { count: 3 }); k.items([95.6, 15, 93], 0, { count: 2 });
  k.boostPad([-190, 0.1, 202], -90, { w: 7 }); 
  k.sweep(k.curve(RISE.pts, { step: 1 }).frames.filter((f) => f.pos.x > -194.4).map((f) => ({ p: [f.pos.x, f.pos.y + 0.09, f.pos.z] as V3 })), [[-3.5, 0], [3.5, 0]], { mat: 'boost', uvAt: [2, 0], only: 'visual', step: 1 }); // the pad lies under the foot of the ramp; its stripes go on where one can see them
  k.boostPad([-186, 34.9, 0], [-5.3, 90, 0], { w: 7 });
  kibble(k, LINE);
}
