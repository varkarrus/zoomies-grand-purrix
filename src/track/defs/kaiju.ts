// Fifty-Foot Kittens (Spotlight Cup): nobody calls them tiny now.
// THE LAP, 1392 units: under the gate of Small Town and along the boulevard, between two towers that have waited long enough (kiss) - left round the fish market - through the harbour and over the dry dock -
// downtown, round the marina, where a tower gives up in the second lap - round King Adorah on the terraces of the stadium, 0 to 14 - the elevated line, with a hole in it that Mecha-Fido's ball bounces through -
// up the front of Broadcasting House, 14 to 34, which is sisal like the post on its roof - once and a quarter round the post, 34 to 60 - off the runway and across the bay to the half of the bridge that is there - home.
// OTHER WAYS: 'drydock' (over the floor of the dock), 'timber' (over the tall house, once the first leap of the race has shaken it down; it lies until the race is over), 'roofs' (three roofs, as long as they stand:
// they fall over at "Cut!"), 'post' (straight up the post), 'cable' (down the bridge on its cable, until "Cut!").
// THE LAST LAP: "Cut!" The lights go on (look 'studio'), the sky is a canvas wall and has a door in it. 'sky' stands in for the main road: door, green cloth, buffet, gate. 'crew' is for those who land on the bridge
// because they always have: a gangway takes them through the small door. The bridge is closed only when everybody who was on it has got home (CLOSED in kaiju_plan.ts).
// The numbers are in kaiju_plan.ts, what falls in kaiju_fall.ts and kaiju_ways.ts, the houses one runs through and the towers one pushes over in kaiju_quarter.ts, what is odd on purpose and what is delicate in docs/issues/kaiju.md.
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import type { TrackDef } from '../../core/types.ts';
import { overhead } from './kaiju_air.ts';
import { adorah, battery, fido, meowthra, redDot } from './kaiju_beasts.ts';
import { building, cityProps, Ground, kerbside, rows } from './kaiju_city.ts';
import { audience, noises, notices, toys } from './kaiju_life.ts';
import { materials, STYLE } from './kaiju_look.ts';
import { goodies, routes } from './kaiju_race.ts';
import { eyeLevel, fair, nervous, quarters } from './kaiju_quarter.ts';
import { ground, meets, onShore, roads } from './kaiju_road.ts';
import { airTraffic, bigBridge, clouds, harbour, kiss, marina, market, pylons, stadium, station, topplers } from './kaiju_sets.ts';
import { lightsOn, startGate, studio } from './kaiju_studio.ts';
import { canvas } from './kaiju_wall.ts';
import { altRoutes, cable, dock, dominoes, postTop, roofs, wayHome } from './kaiju_ways.ts';

export const track: TrackDef = {
  info: INFO.kaiju,
  build() {
    const k = new TrackKit(INFO.kaiju, STYLE); materials(k); cityProps(k);
    ground(k); canvas(k); const R = roads(k); routes(k, R); dock(k); const f = (w: number, h: number, d: number, i: number) => building(k, [0, 0, -d / 2], w, h, d, i * 3, { mat: 'tower' }); dominoes(k, f); roofs(k, (w, h, d, i) => building(k, [0, 0, 0], d, h, w, i * 3, { mat: 'tower', bare: true })); postTop(k); cable(k); altRoutes(k, wayHome(k));
    const G = new Ground(onShore); for (const r of [R.boulevard, R.downtown, R.terraces, R.bridge, R.lineA]) G.road(r); for (let z = 80; z > -46; z -= 4) G.keep(66, z, 8); building(k, [76.9, -0.12, 37], 6.2, 11, 14.6, 5, { mat: 'tower', hue: '#f5a6b4' }); building(k, [77.6, -0.12, 20.5], 7.4, 12.5, 17, 2, { mat: 'tower', hue: '#a9d3e2' }); G.keep(78, 20, 9); G.keep(85.5, 33, 5); G.keep(-107, 190.5, 8); building(k, [-126, -0.12, 156.5], 10, 13, 19, 1, { mat: 'tower', hue: '#c9b6ec' }); for (let z = 122; z > 74; z -= 4) G.keep(58, z, 12); G.keep(110, -126, 63); G.keep(46, 149, 17); G.keep(96, 114, 24); G.keep(96, 96, 14); G.keep(100, 130, 13); G.keep(14, 196, 6.5); G.keep(14, 164, 6.5); G.keep(-25, 169, 6); G.keep(83, 189, 6); G.keep(142, 2, 6);
    nervous(k, G, [[R.boulevard, 97, 1, 13, '#ffc2a4', 'DO NOT LEAN'], [R.boulevard, 152, 1, 16, '#a9d3e2', 'I AM FINE'], [R.downtown, 104, 1, 15, '#f5a6b4', 'WET PAINT'], [R.downtown, 160, 1, 17, '#a6dcc4', 'PLEASE BREATHE\nTHE OTHER WAY'], [R.downtown, 214, 1, 12, '#ffe0a0', 'NEXT!']]);
    rows(k, G, R.boulevard, { from: -4 }); rows(k, G, R.downtown, { seed: 40 }); for (const r of [R.boulevard, R.downtown]) kerbside(k, r, { trees: true, crowds: true }); kerbside(k, R.lineA, { every: 9, sides: [-1] }); kerbside(k, R.lineA, { every: 9, sides: [1], to: 36 }); kerbside(k, R.lineA, { every: 9, sides: [1], from: 58 }); kerbside(k, R.lineB, { every: 9 }); kerbside(k, R.bridge, { every: 9, to: meets(R.bridge, 1) - 2 }); kerbside(k, R.bridge, { every: 9, from: meets(R.bridge, 1) + 2, sides: [-1] }); kerbside(k, R.spiral, { every: 9 });
    const t0 = R.boulevard.length - 58 + 16.5 + R.downtown.length; adorah(k, [t0, t0 + R.terraces.length]); meowthra(k); fido(k); battery(k, 'east', [-28, 0, 170.2], 0, 3); redDot(k);
    kiss(k); market(k); harbour(k); marina(k); stadium(k); pylons(k, [R.lineA, R.lineB]); station(k); bigBridge(k); clouds(k); airTraffic(k); overhead(k); topplers(k); toys(k, R); quarters(k, R); fair(k, R.terraces); eyeLevel(k, R.spiral); notices(k); audience(k); noises(k); startGate(k); lightsOn(k); studio(k);
    k.zone('camera', [28, 40, 20], [520, 200, 620], { cam: { height: 0.8, fov: 1.05 } }); // one looks at the town from the shoulder of a giant, not from a helicopter
    goodies(k); k.killBelow(-30);
    return k.finish();
  },
};
