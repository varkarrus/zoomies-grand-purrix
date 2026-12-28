// LOW TIDE. The Backside of Fishbone Harbour: dusk, the sea has gone out through a plug, and the road runs the other way. Night falls lap by lap.
//
// THE LAP (heights in brackets)
//   quay to the rock, two LEDGES with sisal (10 and 17), the KEEPER'S ROPE (38), down round the lighthouse on what was the climb this morning, across to the CHUTE and up it (20)
//   ice hall: a glide over the lift that runs up against you (red), down to the belt that carries you on (teal, 12), round the bend, down the ramp to the yard (0), leap onto the boxes (6), under the pier, landing stage (-3)
//   up the ANCHOR CHAIN onto the trawler (9), through the wheelhouse, down the gangway, home past the market
// OTHER WAYS (from .. to)
//   wire     the front's wire home is the wire out: quay to the top of the lighthouse
//   icewall  sisal and a boosting vein on the wall of the hall's bend
//   loft     off the top of the chute into the loft, down the hoist, over the stacks (14, 9, 5) to the pier
//   wires    a bounce from the boxes onto the pier (11), its wires onto the roof of the wheelhouse
//   barge    off the trawler's stern onto a houseboat and up the quay
//   floor    laps 1 and 2: through the gate in the landing stage and straight over the harbour floor, up the slipway
// LAST LAP  the plug goes back in. The floor is gone, the rowing boats swim and are the road ('boats'); whoever is still down there is lifted.
// FILES  harbor_back_plan: numbers, the tide.  _road: what is new to drive on, fences.  _ways: the other ways.  _face: turns round what the front puts up.
//        _look: dusk, night, mud.  _floor: what the sea has left.  _goodies: pads, boxes, kibble.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { dressDeck } from './harbor_deck.ts';
import { dressFair } from './harbor_fair.ts';
import { dressHall } from './harbor_hall.ts';
import { life } from './harbor_life.ts';
import { dressQuay } from './harbor_quay.ts';
import { dressRock } from './harbor_rock.ts';
import { sea } from './harbor_sea.ts';
import { dressStage } from './harbor_stage.ts';
import { dressYard } from './harbor_yard.ts';
import { thrifty } from './harbor_lite.ts';
import { STYLE, dusk } from './harbor_back_look.ts';
import { Way, paints } from './harbor_paint.ts';
import { BOW, TRAWLER, trawler } from './harbor_ships.ts';
import { PLANK, QUAY, RISE, STAGE, STEP, WALK, YARD, causeway, gantry, market, pier, quay, stage, town, yard } from './harbor_shore.ts';
import { CHUTE, HALL, RAMP, chute, hall, lighthouse } from './harbor_works.ts';
import { CHAIN, DOWN, LEDGES, ROPE, turned } from './harbor_back_plan.ts';
import { boats, carpet, chain, fences, floor, ledges } from './harbor_back_road.ts';
import { ways } from './harbor_back_ways.ts';
import { aboutFace } from './harbor_back_face.ts';
import { harbourFloor } from './harbor_back_floor.ts';
import { goodies } from './harbor_back_goodies.ts';

export const info = INFO['harbor-b'];
const ICE = new Way([-244, 12.12, 202], -90, 8).go(14).turn(32, 90, { w: 9 }).go(21, { w: 7.6 });
const tag = (list: RouteNode[], name: string, f: (p: V3) => boolean): RouteNode[] => { const n = list.find((q) => !q.tag && f(q.p)); if (n) n.tag = name; return list; };
const lift = (list: V3[], w = 1): RouteNode[] => list.map((p) => ({ p: [p[0], p[1] + 0.2, p[2]] as V3, w, rail: true }));

function routes(k: TrackKit): void {
  const deck = TRAWLER.deck, [a, b] = LEDGES;
  const out = tag(turned(QUAY, 1.6, (p) => p[0] < -2 && p[0] > -104), 'wire', (p) => p[0] < -30);
  const spin = turned(RAMP, 1.6, (p) => !(p[0] > -194.5 && p[1] > 33.9));
  const slide = tag(turned(CHUTE, 1.4), 'crest', (p) => p[2] > 46);
  const ice = turned(ICE, 1.8, (p) => p[2] > 156);
  const yardN = turned(YARD, 1.6, (p) => p[0] < -148 && p[0] > -185);
  const step = turned(STEP, 1.6, (p) => p[0] < -58);
  step[0] = { p: [-111.6, 6.1, 218], w: 6 };
  const walk = turned(WALK, 1.7), stageN = turned(STAGE, 1.6, (p) => p[2] > 160 && p[0] > 62);
  k.main([
    { p: [0, 0.1, 0], w: 8 }, ...out, { p: [-104, 0.1, 0], w: 8 }, { p: [-112.6, 0.1, 0], w: 7, jump: 'hold' }, { p: [a.x0 + 0.6, 2, 0], w: 5, climb: true }, { p: [a.x0 - 4, a.y, 0], w: 5.4 }, { p: [b.x0 + 6.6, a.y, 0], w: 5, jump: 'hold' }, { p: [b.x0 + 0.6, 10, 0], w: 5, climb: true }, { p: [b.x0 - 4, b.y, 0], w: 5 }, 
    ...lift(ROPE.slice(0, -1)), { p: ROPE[ROPE.length - 1], w: 1, air: true }, { p: [-195, 34.4, 0], w: 5, tag: 'top' }, ...spin, { p: [-222, 2.1, 0.4], w: 7 }, { p: [-236, 2.1, 0.4], w: 7 }, { p: [-243.4, 3.7, 0], w: 7 },
    ...slide, { p: [-290, 20.05, 68], w: 6.4 }, { p: [-290, 20.05, 78], w: 6.4, jump: 'glide' }, { p: [-290, 12.12, 146], w: 6.4, tag: 'belts' }, ...tag(ice, 'door', (p) => p[0] > -262),
    ...tag(turned(RISE, 1.8), 'rise', (p) => p[0] > -216), ...tag(yardN, 'yard', () => true), { p: [-141, 0.1, 218], w: 7.4 }, { p: [-124.6, 0.1, 218], w: 6, jump: 'hold' }, ...tag(step, 'boxes', (p) => p[0] > -104), ...tag(tag(walk, 'dock', (p) => p[0] > 57), 'under', (p) => p[0] > -34), { p: [66, -2.9, 218], w: 6.7, tag: 'pier' }, ...stageN,
    ...lift(CHAIN.slice(0, -1)), { p: CHAIN[CHAIN.length - 1], w: 1.2, air: true }, { p: [105, BOW[2][0] + 0.2, BOW[2][1] - 0.6], w: 3.4 }, { p: [105, BOW[0][0], BOW[0][1] - 0.6], w: 4 }, { p: [105, deck, 104], w: 4.6 }, { p: [105, deck, 92], w: 4.4 }, { p: [105, deck, 84], w: 4.4, tag: 'house' }, { p: [105, deck, 70], w: 5.4, tag: 'stern' }, { p: [105, deck, 62], w: 5.4 },
    ...tag(turned(PLANK, 1.4).slice(0, -1), 'plank', (p) => p[2] < 46), ...tag(tag(turned(QUAY, 1.6, (p) => p[0] > 3), 'home', (p) => p[0] < 40), 'line', (p) => p[0] < 24),
  ]);
}

export const track: TrackDef = {
  info,
  build() {
    const kit = new TrackKit(info, STYLE), k = thrifty(kit); paints(k); dusk(k);
    kit.matLike('beltBack', 'beltBack', { color: '#3f98a0', color2: '#ffe27a' }); for (const m of ['beltGo', 'beltLift']) kit.matLike(m, m, { color: '#c25a55', color2: '#ffd9b8' }); // all three run on as on the front, so what came at you there carries you here. Teal is with you, red against you, on both sides
    aboutFace(kit, () => {
      quay(k); town(k); market(k); gantry(k); causeway(k); trawler(k, { boats: false, keel: -10 }); stage(k); pier(k, { dock: false }); yard(k, { hoist: DOWN, hops: false }); hall(k); chute(k); lighthouse(k, { zip: false });
      life(k); dressQuay(k); dressDeck(k); dressStage(k); dressYard(k); dressHall(k); dressRock(k); dressFair(k); sea(k);
    });
    k.deco(() => k.cyl(0.32, 8, { mat: 'paint', tint: '#fff6e4', at: [-111.4, 0, 13.1], sides: 7 })); // the windsock's mast stands on this
    for (const [z, text] of [[128, 'THE TUNA MINDS'], [84, 'STILL THE SHORT CUT']] as const) k.sign({ at: [-276, HALL.loft + 8, z - 0.16], rot: 180, size: [7.7, 1.4], text, fg: '#fff2dc' }); // the backs of two boards in the loft
    ledges(k); floor(k); chain(k); carpet(k); boats(k); fences(k); harbourFloor(k);
    routes(k); ways(k); goodies(k); k.start([-2, 0.1, 0], -90, { width: 13 });
    return k.killBelow(-20).flyover(
      { from: [44, 34, 20], to: [22, 9, 66], lookFrom: [20, -9, 118], lookTo: [60, -6, 190], dur: 3.6 }, { from: [-64, 24, 62], to: [-104, 48, 52], lookFrom: [-160, 14, 0], lookTo: [-195, 36, -14], dur: 3.4 }, { from: [66, 18, 40], to: [13, 7.6, 3.4], lookFrom: [0, 4, 0], lookTo: [-60, 6, -2], dur: 3.4 },
    ).finish();
  },
};

