// BRAIN FREEZE. Too much, too fast, no regrets.
import type { TrackDef } from '../../core/types.ts';
import * as G from '../geo.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as B from './ice_back_plan.ts';
import { bottle, deckPad, dock, gallery, hatch, inLoft, loft, luge, steps, straw, top } from './ice_back_road.ts';
import { back } from './ice_back_dress.ts';
import { game } from './ice_back_game.ts';
import { surfers, wave } from './ice_back_wave.ts';
import { ways } from './ice_back_ways.ts';
import { cavern, kerb, land, lane } from './ice_land.ts';
import { mats, STYLE, WHERE } from './ice_back_look.ts';
import { C } from './ice_look.ts';
import * as P from './ice_plan.ts';
import { penguins } from './ice_penguins.ts';
import { fish } from './ice_cave.ts';
import { iceberg, lake, plates, walrus } from './ice_shore.ts';
import { naptilus } from './ice_sub.ts';
import { bigWaffle, scoop, SCOOP, terrace } from './ice_sundae.ts';
const { Y, Z, SUB } = P, { STRAW, GERALD } = B;

export const info = INFO['ice-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STYLE); mats(k);
    const inside = (x: number, y: number, z: number): boolean => B.inStraw(x, y, z) < STRAW.r + 1.4 || (y > -2 && Math.hypot(x - P.CHIMNEY.x, z - P.CHIMNEY.z) < STRAW.r + STRAW.lip - 1); land(k, inside); cavern(k, (x, y, z) => inside(x, y, z) || inLoft(x, y, z)); loft(k);
    lane(k, B.HOME, { mat: 'waferRoad', thick: 3 }); k.road([P.WOOD[0], { p: [148, 6, -11.4], w: 8 }], { mat: 'sorbet', tint: C.rasp, surf: 'road' }); lane(k, P.WOOD, { mat: 'sorbet', tint: C.rasp }); lane(k, P.BEND, { mat: 'sorbet', tint: C.mango });
    for (const side of [-1, 1] as const) { kerb(k, B.HOME, { side, mat: 'cream', from: 2 }); kerb(k, P.WOOD, { side, mat: 'cream', from: 2, to: k.curve(P.WOOD).length - 4 }); kerb(k, P.BEND, { side, mat: 'cream', from: side < 0 ? 26 : 8, to: side < 0 ? 92 : undefined, taper: side < 0 ? 16 : undefined, rise: side < 0 ? 6 : undefined }); }
    k.add(G.sweep(k.curve(P.BEND).frames.filter((f) => f.s > 14), (f) => [[-f.w - 3.6, -9], [-f.w - 1.4, -0.7], [f.w + 1.4, -0.7], [f.w + 3.6, -9]]), { mat: 'snow', surf: 'slick' });
    k.road([{ p: [290, Y.nose, Z], w: 8.5 }, { p: [SUB.at[0] + 1.4, Y.nose + 0.03, Z], w: 8 }], { mat: 'sorbet', tint: '#ff8f9f', surf: 'road' });
    penguins(k); const S = straw(k); gallery(k); fish(k, true); dock(k); luge(k); bottle(k); steps(k); top(k); naptilus(k, { at: SUB.at, yaw: SUB.yaw, pitch: SUB.pitch, back: true }); hatch(k);
    for (const f of [128, 92, 56, 20]) deckPad(k, f, -1.5, { w: 5, l: 7 });
    lake(k, true); iceberg(k); plates(k); walrus(k, GERALD, { sign: false }); scoop(k, SCOOP.vanilla.at, SCOOP.vanilla.r, { mat: 'vanilla' }); scoop(k, SCOOP.rasp.at, SCOOP.rasp.r, { tint: C.rasp }); scoop(k, SCOOP.mint.at, SCOOP.mint.r, { tint: C.mint }); bigWaffle(k, true); terrace(k, false);
    wave(k); back(k); surfers(k); ways(k, S); game(k, S); k.start(P.LINE, -90, { width: 13 }); k.killBelow(-120);
    const t = k.finish(), R = t.routes[0].samples, s = (f: (q: (typeof R)[number]) => boolean, from = 0): number => R.find((q) => q.s > from && f(q))!.s; WHERE.straw = s((q) => q.pos.y < -6); WHERE.boat = s((q) => q.pos.x > SUB.at[0] - SUB.l * 0.9 && q.pos.y > -36, WHERE.straw); WHERE.air = s((q) => q.pos.x > SUB.at[0] - 9 && q.pos.y > 10, WHERE.boat); return t;
  },
};
