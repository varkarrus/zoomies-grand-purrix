// QUIET, PLEASE! A cathedral of a library at dusk; 10 units per metre, and exaggerated.
//
// One room, 254 long (x) and 174 deep (z), raced at three heights: marble 0, table tops 8, gallery 26. The red carpet is the road; every green carpet is something the notices forbid, and faster.
//
//   s     place                                       at (x, y, z)        shape
//   0     start on the marble, east past the desk     -45, 0, 0           128 straight, 9 wide to either side
//   128   round the great globe                       82, 0, 36           180 right, r 36
//   242   the stacks: ladders, tomes overhead         82, 0, 72           S-bend of 50 degrees, r 25, between two canyons, 5.8 to 6.5 wide
//   386   iron spiral up to the shelf tops            -65, 0 to 24, 68    270 left, r 20
//   494   bridge across the nave, gallery             -45, 26, 68 to -36  straight, then 90 right, r 26
//   641   out of a window, along the ledge, back in   46, 26, -90         two S-bends of 50 degrees, r 26 inside and 34 outside
//   803   into the clock, round the turning wheel     168, 26, -31        180 right, r 31; the wheel carries you
//   941   under the pendulum, grand staircase         126 to 35, 26 to 11 an S down, r 42
//   1105  leap onto the reading table, leap off       12 to -52, 8, -56   gap 19, table 64, gap 28 going down
//   1216  round the bust of the poet, home            -88, 0, -28         180 left, r 28
//   1355  start line
//
// The outsides of all bends are bookcases or railings that lie at less than 44 degrees to whoever runs wide: one glances off. Steeper than that is a bump and costs a second.
//
// Other ways (from, to; seconds won at skill .95, 150 cc):
//   desk        0..126     up the scratch front of the issue desk, under the OVERDUE stamp                    0.6
//   mice        186..330   door marked STAFF ONLY: a street inside a hollow shelf, cuts the S-bend            1.0
//   drawers     216..510   up an open book, along the spines, off that wall onto the first catalogue drawer, three climbs, no spiral  1.2
//   shelves     276..528   up the sisal scratching board (a clean vault at the top carries you through the dust), straight onto the bridge  1.9
//   chandelier  516..804   leap onto the lamp as it swings, off again to the other gallery: no window        1.7
//   cuckoo      918..1246  mainspring in the clock, out through the dial between the hands, one long flight by way of the paper plane  1.1
//   banister    942..1147  rail down the grand staircase and far out over the table                          1.2
//   staff       186..528  mice and shelves in one go: the street points straight at the board                      4.2
//   flock       942..1367  last lap only: the clock strikes, the books fly down off the top shelf and are a road to the finish line  1.9
//
// Files: _plan (measurements, the lap as numbers), _hall (paints, shell, furniture parts), _things (big things, in road order), _works (dial and clock), _ways (movers and the eight other ways),
// _rooms (pictures, fire, corners), _dress (lamps, busts, banners, whatever makes it lived in), _race (notices, items, kibble, zones, flyover).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { paints, roofs, shafts, shell } from './library_hall.ts';
import { GAL, HOME, SUN, TOP, UP } from './library_plan.ts';
import { notices, treats } from './library_race.ts';
import { clockDress, floorDress, hangings, subjects, terrace, tops } from './library_dress.ts';
import { arrivals, bookcases, fireside, portraits, quietRoom } from './library_rooms.ts';
import { bridge, bust, carpets, desk, exhibits, fines, gallery, globe, ledge, readingTable, spiral, stacks, staircase, town, verses } from './library_things.ts';
import { banister, chandelier, flock, ladder, mainspring, nets, paperPlane, ropes, shhh, shoes, stamp, ways } from './library_ways.ts';
import { clockFace, clockworks } from './library_works.ts';

export const track: TrackDef = {
  info: INFO.library,
  build() {
    const k = new TrackKit(INFO.library, {
      sky: { top: '#3f5aa0', mid: '#ffb56a', bottom: '#d98a5e', clouds: { color: '#ffdcae', shadow: '#c9788a', amount: 0.5, style: 'streaks' }, disc: { dir: SUN, size: 0.07, color: '#fff2c4', glow: 0.8, kind: 'sun' } }, fog: { color: '#e9a96a', near: 160, far: 800, max: 0.4 },
      sun: { dir: SUN, color: '#ffc26a', intensity: 1.35, shadow: '#574a98', shadowStrength: 0.78 }, ambient: { sky: '#f8e0c2', ground: '#a07f96', intensity: 0.43 },
      shade: { hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.2 }, ambientFx: [{ kind: 'dust', amount: 0.8, color: '#ffe0a0' }],
    });
    paints(k);
    k.mat('cover', { color: '#2f6f8a', foot: 'paper' }); k.mat('finish', { tex: 'checker', color: '#fff1d0', color2: '#3a2433', scale: 6 }); k.mat('stoneT', { color: '#dcc4a2', foot: 'stone' }); k.mat('shade', { color: '#2aa677', shade: 'glass', alpha: 0.72, emissive: 0.5, emissiveColor: '#1f9a68', double: true }); k.mat('lens', { color: '#dff3ff', shade: 'glass', alpha: 0.22 });
    k.mat('sisal', { tex: 'sisal', color: '#d8ab6c', color2: '#a9743f', scale: 5, foot: 'cloth' }); k.mat('facade', { tex: 'windows', color: '#d8a37c', color2: '#ffd98a', color3: '#6d4a4a' }); k.mat('tiles', { tex: 'rooftiles', color: '#b2523f', color2: '#6d3038', scale: 7 });
    shell(k, undefined, GAL - 0.06); roofs(k); shafts(k); town(k);
    bridge(k); globe(k); desk(k); stacks(k); spiral(k); gallery(k); ledge(k); clockFace(k, undefined, 0.06); clockworks(k); staircase(k); readingTable(k); exhibits(k); bust(k, 118, true); verses(k); fines(k); carpets(k);
    stamp(k, 38, 17.5, 0.46); chandelier(k); ladder(k, 'ladderA', { x: -17, z: 54.5, side: -1, reach: 7, period: 8 }); ladder(k, 'ladderB', { x: -101, z: 91.5, side: -1, reach: 13, period: 14, phase: 2 }); ladder(k, 'ladderC', { x: 98, z: 84, side: -1, reach: 7.5, period: 8, net: 18 }); mainspring(k); shhh(k); paperPlane(k); banister(k); shoes(k, [-66, 0, -69], 35); flock(k); nets(k); ropes(k);
    bookcases(k); portraits(k); fireside(k); arrivals(k, [-17, 0, -30.5], -60); quietRoom(k); notices(k); treats(k);
    tops(k); subjects(k); hangings(k); terrace(k); clockDress(k); floorDress(k);

    k.start([-45, 0, 0], 90, { width: 12 });
    const up = UP.nodes(k), top = TOP.nodes(k), home = HOME.nodes(k); up[up.length - 1].jump = 'hold'; top[top.length - 1].air = true; home.pop();
    k.main([...up, ...top, ...home]);
    ways(k);
    return k.killBelow(-20).finish();
  },
};
