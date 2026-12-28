// LATE RETURNS: the Backside of Quiet, Please! Two minutes to nine, and everybody brings their books back at once. The hall, the furniture and the measurements are the front's (library_*.ts); what is new is in library_back_*.ts.
//
//   s     place                                       at (x, y, z)        shape
//   0     start under the bridge, westwards           -45, 0, 0           43 straight, then 180 right round the poet, r 28
//   139   the pile of returns, up to the table        -78 to -52, -56     lap one: up to 3, leap to 8. One delivery later 5.4, on the last lap a staircase
//   180   reading table, a book as a ramp             -52 to 12, 8, -56   gap 16, landing 11 high; who falls short climbs the sisal
//   240   grand staircase, up                         35 to 126, 11 to 26 an S, r 42
//   400   the clock, the wheel turning along          168, 26, -31        180 left, r 31
//   540   out of the window, along the ledge          46 to -19, 26, -90  S-bend of 50 degrees, 55 more of the ledge than on the front, 90 left, r 26
//   745   in again, over the bridge                   -45, 26, -64 to 33  straight, 98
//   845   on top of the shelves                       -18 to 78, 24.5, 60 90 left, r 27; a gap of 15 half-way
//   980   down the map of the world, round the globe  82, 24.5 to 0, 35   180 left, r 26, its outer edge curled up
//   1070  home past the issue desk                    70 to -45, 0, 0
//
// Other ways (from, to; seconds won at skill .95, 150 cc):
//   dictionary  55..385    pounce on A: thrown to the gallery, balcony, along the glass on the window cleaner's plank   0.7
//   stairlift   200..385   the banister carries passengers in both directions                                           0.8
//   mice        755..1125  off the inside of the bend into the canyon, home through the mouse street (not on the last lap)  even
//   drawers     845..1125  the catalogue as a flight of giant steps: safe and slow, with boxes at the bottom            -1.0
//   returns     1075..1200 the belt on the issue desk                                                                   -0.1
//   trolley     755..1125  last lap only: the librarian's trolleys, an endless train of them, where the low road was    0.2
//
// Files: _plan (the lap as numbers), _road (new pieces of road, nets), _ways (the other ways and what moves on them), _dress (night, notices, boxes, audience, flyover).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { arrivals, bookcases, fireside, portraits, quietRoom } from './library_rooms.ts';
import { bank, paints, roofs, shafts, shelf, shell } from './library_hall.ts';
import { GAL, IN, TOPS } from './library_plan.ts';
import { bridge, bust, catalogue, desk, exhibits, gallery, globe, hollowShelf, ledge, readingTable, spiral, town } from './library_things.ts';
import { banister, chandelier, ladder, ropes, shoes, stamp } from './library_ways.ts';
import { clockDress, floorDress, hangings, subjects, terrace, tops } from './library_dress.ts';
import { clockFace, clockworks } from './library_works.ts';
import { BACKIN, lap } from './library_back_plan.ts';
import { carpets, gangway, lesson, map, nets, pile, stairs, west } from './library_back_road.ts';
import { MOONLIT, NIGHT, NINE, moonshine, notices, treats } from './library_back_dress.ts';
import { belt, dictionary, plank, trolleys, ways } from './library_back_ways.ts';

export const info = INFO['library-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, NIGHT);
    paints(k, MOONLIT); moonshine(k); const open = [BACKIN, IN];
    k.mat('cover', { color: '#2f6f8a', foot: 'paper' }); k.mat('finish', { tex: 'checker', color: '#fff1d0', color2: '#3a2433', scale: 6 }); k.mat('stoneT', { color: '#dcc4a2', foot: 'stone' }); k.mat('shade', { color: '#2aa677', shade: 'glass', alpha: 0.72, emissive: 0.5, emissiveColor: '#1f9a68', double: true }); k.mat('lens', { color: '#dff3ff', shade: 'glass', alpha: 0.22 });
    k.mat('sisal', { tex: 'sisal', color: '#d8ab6c', color2: '#a9743f', scale: 5, foot: 'cloth' }); k.mat('facade', { tex: 'windows', color: '#d8a37c', color2: '#ffd98a', color3: '#6d4a4a' }); k.mat('tiles', { tex: 'rooftiles', color: '#b2523f', color2: '#6d3038', scale: 7 });
    k.matLike('runner46', 'runner', { scale: 9.2 }); k.mat('hazard', { color: '#4a3b46', foot: 'wood' });
    shell(k, open, GAL - 0.06); roofs(k); shafts(k, open); town(k);
    bridge(k, { front: false }); globe(k, false); desk(k, false); spiral(k); gallery(k, false); ledge(k, -66, open); clockFace(k, NINE, 0.06); clockworks(k, -1); readingTable(k, true); exhibits(k); bust(k, 57, true);
    shelf(k, -28, 2.4, 54.5, 63.5, TOPS, { trim: 0.12, books: 'booksG', back: 'booksR', ends: true }); shelf(k, -28, 46, 33.5, 41.5, TOPS, { trim: 0.12, books: 'booksR', back: 'booksG', ends: true }); shelf(k, 37, 46, 41.5, 54.5, TOPS, { trim: 0.12, books: 'booksG', along: 'z' });
    bank(k, [[1.8, 41.6], [37.3, 50.65]], TOPS, { trim: 0.12, books: ['booksB'], d: 4, fill: [[37.4, 41.2]] }); shelf(k, 36.4, 118, 84, 92, TOPS, { trim: 0.12, books: 'booksR', back: 'booksB', ends: true }); hollowShelf(k, 0.06); catalogue(k, true);
    bank(k, [[125.1, 45], [122.2, 55.4], [116.4, 68], [114.6, 79.4]], 7.5, { books: ['booksB', 'booksG', 'booksR'], d: 1.6, fill: [[125.1, 62], [121, 71.5]] }); // the trolleys arrive faster than anybody next door
    pile(k); lesson(k); stairs(k); west(k); gangway(k); map(k); carpets(k); nets(k);
    dictionary(k); plank(k); belt(k); trolleys(k); banister(k, [120, GAL + 6, -15.4]); stamp(k, 38, 20, 0.46); chandelier(k); ladder(k, 'ladderB', { x: -101, z: 91.5, side: -1, reach: 13, period: 14, phase: 2 }); ropes(k);
    bookcases(k); portraits(k); fireside(k); quietRoom(k, false); arrivals(k, [-76, 0, 27], 112, 'LATE ARRIVALS');
    ladder(k, 'ladderC', { x: 98, z: 84, side: -1, reach: 7.5, period: 8, net: 18 }); shoes(k, [-66, 0, 45], 35); notices(k); treats(k); tops(k, false); subjects(k); hangings(k); terrace(k); clockDress(k); floorDress(k, false);
    k.start([-45, 0, 0], 270, { width: 12 }); k.main(lap(k)); ways(k);
    return k.killBelow(-20).finish();
  },
};
