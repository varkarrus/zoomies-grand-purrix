// Behind the Scenes (Backside of Fifty-Foot Kittens): the houses were stunt houses. The film runs in reverse, at night, in the hall where it was made.
// THE LAP, 1290 units: out of the projector and up what there is of the bay bridge - a leap to the doormat of the piece that is missing, which hangs from the ceiling, and 24 up it - the runway and a quarter of a turn round the mast -
// one long glide over Broadcasting House and down to the elevated line - over the hole - down the terraces round King Adorah, who is having tea - round the marina - over the dry dock - round the fish market and home.
// OTHER WAYS: 'studio' (straight on at the bend: through the gate, over the buffet, up the green cloth, through the hole in the sky and over planks to the roof of Broadcasting House), 'camera' (the cable of the flying
// camera across the stadium), 'timber' (over the tall house, which is asleep), 'drydock' (down the slipway and out by way of the stunt cushion); the last three only until the last lap.
// THE LAST LAP: morning. The tall house gets up and the camera is put away, but the three houses beside the line stand up ('roofs'), and two of the crew push a piece of the night aside: a ramp out of the bend leads through
// the gap in the sky ('gap'). Neither closes the main road. Whatever lies in this film gets up when the leader comes: that is kaiju_fall.ts with its clock turned round (`rewind` in kaiju_back_ways.ts).
// The numbers are in kaiju_back_plan.ts; what is odd on purpose and what is delicate in docs/issues/kaiju-b.md.
import { overhead } from './kaiju_air.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import type { TrackDef } from '../../core/types.ts';
import { adorah, battery, fido, meowthra, redDot } from './kaiju_beasts.ts';
import { building, cityProps, Ground, kerbside, rows } from './kaiju_city.ts';
import { toys } from './kaiju_life.ts';
import { fair } from './kaiju_quarter.ts';
import { ground, onShore } from './kaiju_road.ts';
import { airTraffic, bigBridge, clouds, harbour, kiss, marina, market, pylons, stadium, station } from './kaiju_sets.ts';
import { studio } from './kaiju_studio.ts';
import { paints, STYLE } from './kaiju_back_look.ts';
import { audience, extras, goodies, noises, notices } from './kaiju_back_life.ts';
import { ramp, SKY } from './kaiju_back_plan.ts';
import { roads } from './kaiju_back_road.ts';
import { backdrop, cloth, crew, lamps, lost, projector, stuntHouses, wetPaint } from './kaiju_back_set.ts';
import { camera, dock, plywood, rewind, roofs, routes, tallHouse } from './kaiju_back_ways.ts';

/** Holes: x, y, z, radius. */
const CHEESE = [[-229.6, 1.6, 134], [-229.6, 3.6, 133.4], [-229.6, 1.2, 138.4], [-246.4, 1.8, 134.6], [-246.4, 4, 133.2], [-246.4, 1.1, 138.8]].map(([x, y, z], i) => [x, y, z, 0.6 + 0.25 * (i % 3)]);
export const track: TrackDef = {
  info: INFO['kaiju-b'],
  build() {
    const k = new TrackKit(INFO['kaiju-b'], STYLE); paints(k); cityProps(k);
    ground(k); cloth(k); const R = roads(k); dock(k); tallHouse(k, (w, h, d, i) => building(k, [0, 0, -d / 2], w, h, d, i * 3, { mat: 'tower' })); roofs(k, (w, h, d, i) => building(k, [0, 0, 0], d, h, w, i * 3, { mat: 'tower', bare: true })); camera(k); plywood(k); routes(k, R);
    // where no house may stand: the roads, the other ways, the lane of the last glide, and whatever has its place already
    const Q = new Ground(onShore); for (const r of [R.bay, R.town, R.bowl, R.rise, R.east]) Q.road(r); for (const q of ramp) Q.keep(q.p[0], q.p[2], 8); for (let i = 0; i <= 14; i++) Q.keep(2 - i * 3, 141 + i * 2.7, 9); for (let z = 80; z > -64; z -= 4) Q.keep(65.5, z, 8); for (let z = 122; z > 70; z -= 4) Q.keep(58, z, 12);
    for (const [x, z, r] of [[78, 20, 8], [-107, 190.5, 8], [110, -126, 63], [46, 149, 17], [96, 114, 24], [96, 96, 14], [100, 130, 13], [14, 196, 6.5], [14, 164, 6.5], [-25, 169, 6]]) Q.keep(x, z, r);
    stuntHouses(k, Q, [[R.bay, 150, -1, 15, '#ffc2a4', 'I DO MY OWN\nSTUNTS', false], [R.bay, 92, -1, 17, '#a9d3e2', 'WAS THAT\nMY CUE?', true], [R.town, 60, -1, 16, '#f5a6b4', 'AND... UP', false], [R.town, 108, -1, 18, '#a6dcc4', 'MY GOOD SIDE\nIS THE BACK', true], [R.town, 164, -1, 14, '#ffe0a0', 'AGAIN?', false]]);
    rows(k, Q, R.bay, { to: R.bay.length - 4 }); rows(k, Q, R.town, { seed: 40 }); for (const r of [R.bay, R.town]) kerbside(k, r, { trees: true, crowds: true }); for (const r of [R.west, R.east, R.ring, R.planks]) kerbside(k, r, { every: 9 }); kerbside(k, R.rise, { every: 9, from: 40 }); kerbside(k, R.floor, { every: 11, from: 42 });
    const t0 = 604; adorah(k, [t0, t0 + R.bowl.length], { at: 0, turn: 285, words: ['TEA?', 'ZIP!', 'CAKE'] }); meowthra(k, -1); fido(k, -1); battery(k, 'east', [-28, 0, 170.2], 0, 3); redDot(k);
    kiss(k, { from: 52, turn: (s) => rewind(s, 3) }); market(k); harbour(k); marina(k); stadium(k); pylons(k, [R.west, R.east]); station(k, 17); bigBridge(k); clouds(k, [-96] /* it hung in front of the best view of the lap */); airTraffic(k, { way: -1, r: 46, high: 80 }); overhead(k); toys(k, { boulevard: R.bay, downtown: R.town, bridge: R.rise }); fair(k, R.bowl, 1);
    studio(k, { doors: [[SKY.z - SKY.w / 2 - 1, SKY.z + SKY.w / 2 + 11], [160, 196]], back: true }); k.box(17, 6.7, 0.4, { mat: 'canvas', at: [-238, -0.1, 131.9] });
    // a wedge of cheese, the way one gets up on a table
    k.wedge(17, 7.6, 14.6, { mat: 'paint', tint: '#ffcf4a', at: [-238, -0.1, 139], rot: 180, surf: 'road' }); for (const [x, y, z, r] of CHEESE) k.ball(r, { mat: 'paint', tint: '#d99a22', at: [x, y, z], seg: 9, solid: false });
    wetPaint(k); projector(k); backdrop(k); lamps(k); lost(k); crew(k); extras(k, R); notices(k); audience(k); noises(k); k.zone('camera', [-20, 40, 20], [620, 220, 620], { cam: { height: 0.8, fov: 1.05 } }); goodies(k); k.killBelow(-30);
    return k.finish();
  },
};
