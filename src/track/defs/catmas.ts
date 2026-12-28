// THE NIGHT BEFORE CATMAS (Nine Lives Cup, 4). 11:58 pm in a living room where the tree is a mountain.
//
// The lap, 1340 units (compass: north = +z = the windows; on map pictures east is LEFT). Numbers in catmas_plan.ts, distances in brackets:
//   1 HEARTH     z -62, eastwards past the fire, a picture book to leap off, wide right-hander R 35 round the armchair, a cat asleep in the open box straight ahead (0, fast)
//   2 CANYON     x 156, northwards: through a present on its side, up the lids, leap over a box of baubles, slide R 30 (203, tricky)
//   3 LANE       z 95, westwards under the windows; three ways at once (390), a roll of wrapping paper, a set of snowman skittles (fast)
//   4 WEST       right-hand U-turn R 30 inside the advent calendar, up the scarf to the coffee table, y 0 -> 13 (530, drift)
//   5 TABLE      y 13, over the letter to Santa, off the edge, down between the rails of the toy train (716, calm, then a drop)
//   6 ARMCHAIR   up the plaid blanket R 28, y 0 -> 20, over the skis that bridge the hearth straight, y 28 (818, climb)
//   7 MANTEL     z -113, westwards: nutcrackers, snow globe, candles, cards (943, tricky)
//   8 SOFA       leap down to y 13, left-hand U-turn R 25 round a sleeping cat, off the edge, through the gate (1128, drift)
// Other ways, each 0.5 to 2.5 s quicker:
//   story     (62 -> 152) up the page of the picture book, a leap and a somersault instead of the boost pad
//   ribbons   (203 -> 390) jack-in-the-box at the canyon mouth, box top y 11, satin ribbon (rail) down to the lane, lets go just before the fork: saves the leap and the bend
//   star      (390 -> 1268, not on the last lap) garland road up THE TREE, 3.1 turns to y 96, straight off under the star, zip line in a landing pattern to the sofa
//   last      the same way for a player who climbs on the last lap: the tree throws him clear, beside the trunk
//   window    (359 -> 753) books, window seat, out on the snowy ledge, back in, bounce and glide over the stable to the table
//   under     (530 -> 818) the inside line, signposted, on a red runner: over the sheepskin, under the table, out between its legs: short, dark, no climb
//   lights    (716 -> 906) fairy lights (rail) from the table over the tracks to the skis
//   stockings (891 -> 1208) off the skis to the left on a knitted strip, wall-run along the stockings, settle, sofa
//   trunk     (716 -> 1015, last lap) table, biggest present, up the ribbon on the fallen trunk; its tip whips everybody round the corner onto the mantel
// LAST LAP: the first cat to come round the west corner (trigger 'tree', z 69) sets the tree off, or 38 s do. It creaks, falls from left to right across the view
// of everybody on the table, and lies on the mantel 4.3 s later. The lane and the hearth straight pass under it. Whoever is still up there is thrown clear. The notice beside the fork comes down on its strings and shuts the way up.
// Safety nets, all of them toys: woollen hems on the inside of high bends, baubles in a box under every gap, bubble wrap behind the row of presents.
// Files: _plan (numbers, how the tree falls), _look (paints, bows, sleeping cats), _room (furniture, roads), _tree (tree, zip, train), _things (toys and set pieces), _life (what one collects, knocks over and is watched by), _decor (walls, ceiling, windows), _toys (whatever is lying about), _outside (snow, village, sleigh).
import type { RouteNode, TrackData, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { mats, STYLE } from './catmas_look.ts';
import { BOOK, CRASH, FAIRY, gone, garland, KNIT, lap, MANTEL, ribbon, T, TABLE, TURNS, UNDER, fallen } from './catmas_plan.ts';
import { armchair, fire, fireplace, gate, glow, roads, scarf, settle, shell, skis, socket, sofa, table, windows } from './catmas_room.ts';
import { globe } from './catmas_globe.ts';
import { BIG, bigPresent, book, boots, calendar, canyon, cards, clock, JACK, jack, nutcrackers, openBox, paperRoll, presents, row, SATIN, shelfLife, sign, stable, stockings, supper } from './catmas_things.ts';
import { clutter, crowd, crumbs } from './catmas_life.ts';
import { outside } from './catmas_outside.ts';
import { clockwork, floorLife, guides, knitting, mantelTrim, plane, robot, rocker, seatLife, settleBack, snowman, tableTop, teddy } from './catmas_toys.ts';
import { beams, ceiling, chains, chandelier, dressing, flakes, portrait, walls } from './catmas_decor.ts';
import { ENTRY, LEAVE, spiral, train, tree, ZIP, zip } from './catmas_tree.ts';

const n = (x: number, y: number, z: number, w = 4, more: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...more });
const up = (p: V3): V3 => [p[0] + T[0], p[1] + T[1], p[2] + T[2]];
const wire = (P: V3[]): RouteNode[] => P.map((p) => ({ p: [p[0], p[1] + 0.25, p[2]], w: 1, rail: true }));

const climb = (a: number, b: number): RouteNode[] => spiral(a, b, undefined, 8).map((q): RouteNode => ({ p: up(q.p), w: q.w - 1 }));

function ways(k: TrackKit): void {
  k.main(lap());
  k.alt('story', { from: 'story', to: 'hearth', weight: 0.3, skill: 0.2 }, [n(11, 0, -65, 4), n(23.4, 0.2, BOOK.z, 2.6), n(40, 3.3, BOOK.z, 2.6, { jump: 'hold' }), n(77, 0, -64.6, 5)]);
  k.alt('ribbons', { from: 'mouth', to: 'fork', weight: 0.4, skill: 0.35 }, [n(152, 0, -47.2, 5), n(160.6, 0, -38.6, 5), n(168, 0, -28.4), n(173, 0.2, -18.4), n(JACK[0], 1.8, JACK[2], 3, { air: true }), n(175, 13.4, 9, 3, { air: true }), n(174.8, 11, 32, 4), n(174, 11, 43, 3), ...wire(SATIN.slice(0, -1)), n(139.6, 3.8, 87.4, 2, { air: true })]);
  const star = [...ENTRY.slice(3).map((e, i) => ({ p: e.p, w: i < 3 ? 1.8 : e.w - 1 })) /* close together until they are between the ropes */, ...climb(0, TURNS), ...LEAVE.slice(0, 2).map((q) => ({ p: up(q.p), w: q.w - 1.4 })), ...wire(ZIP.slice(0, -1)), n(...ZIP[ZIP.length - 1], 3, { air: true })];
  k.alt('star', { from: 'fork', to: 'home', weight: 0.55, skill: 0.3, when: 'early' }, star);
  k.alt('last', { from: 'fork', to: 'home', weight: 0, skill: 2 }, star.map((q) => ({ ...q }))); // the same way for somebody who climbs on the last lap, sign or no sign: no bot is that silly
  k.alt('window', { from: 'bay', to: 'edge', weight: 0.3, skill: 0.4 }, [n(138, 0.6, 95.4, 5), n(127, 0, 101.4, 5), n(116, 0, 105.6, 5), n(106, 0, 107.3, 4), n(84, 7.7, 107.4, 4), n(66, 13.8, 107.4, 4), n(57, 14.4, 112.5, 4), n(47.6, 14.4, 122, 4), n(39, 15, 132.4, 4), n(26, 15, 139.6, 5), n(8, 15, 140.4, 5), n(-8, 15, 139.4, 5), n(-19, 15, 134.6, 4), n(-26.4, 14.9, 126.6, 4), n(-29.6, 14.4, 118, 4), n(-30.4, 14.9, 109.4, 3, { air: true, jump: 'glide' }), n(-29.6, 13, 27, 6), n(-27.4, 13, 15.4, 6), n(-20, 13, 5.4, 6)]);
  k.alt('under', { from: 'west', to: 'chair', weight: 0.35, skill: 0.2 }, [...UNDER.map((p) => n(p[0], 0, p[2], 4.4)), n(26, 0, -14.6, 5)]);
  k.alt('lights', { from: 'table', to: 'skis', weight: 0.35, skill: 0.5 }, [n(-26, 13, -1.4, 4), n(-14, 13, -9.6, 3), ...wire(FAIRY.slice(0, -1)), n(100, 27.6, -53, 2, { air: true })]);
  k.alt('stockings', { from: 'bridge', to: 'sofa', weight: 0.4, skill: 0.45 }, [n(97.2, 23.6, -68, 4), n(95, 24.9, -75, 3.5, { air: true }), ...KNIT.slice(2, -1).map((q, i, L): RouteNode => ({ p: q.p, w: q.w - 0.8, ...(i === L.length - 1 ? { jump: 'tap' } : {}) })), n(61, 22.4, -94.4, 2, { wall: 'R' }), n(-42, 22, -94.6, 2, { air: true }), n(-62, 14, -91, 4), n(-84, 14, -89.6, 4), n(-104, 14, -90.8, 5), n(-116, 13.6, -94, 4), n(-126, 13, -101.6, 4), n(-138, 13, -109, 5)]);
  k.alt('trunk', { from: 'table', to: 'mantel', weight: 0.8, skill: 0.15, when: 'final', settle: 8 }, [n(-22, 13, 8.6, 5), n(-3, 13, 12.4, 4, { jump: 'hold' }), n(23, 13, 13, 4), n(32, 13, 11, 4), n(39, 13, 6.6, 3), n(45, 13, 1, 3), ...[29, 38, 50, 62, 74, 86, 98, 110, 120.6].map((h, i, a): RouteNode => ({ p: fallen(ribbon(h)), w: 2.6, ...(i === a.length - 1 ? { air: true } : {}) })), n(46, 44, -111, 3, { air: true }), n(30, 28, -113, 5)]);
}

/** What the tree does with its guests on the last lap: it throws whoever read the sign and climbed up anyway, and once it lies, its tip whips everybody round the corner onto the shelf (the wall behind it is too near for a turn at that speed). */
function thrown(k: TrackKit): void {
  k.zone('cannon', [57, 44, -100], [14, 17, 8], { path: [[56, 43.6, -104.6], [49, 45.4, -110.6], [39.5, 39, -113.2], [30, 28.7, -113.2]], power: 1.15, when: (t, ctx) => gone(t, ctx) > CRASH + 1 });
  const path: V3[] = [[44, 74, 86], [43, 100, 76], [42, 95, 57], [42, 60, 35], [44.4, 30, 16], [46.9, 15, 1.4]], go = (t: number, ctx: Parameters<typeof gone>[1]): boolean => { const s = gone(t, ctx); return s > 1.1 && s < 1.9; };
  k.zone('cannon', [50.5, 31, 31.5], [101, 56, 103], { path, power: 4.4, when: go }); k.zone('cannon', [45, 92, 24], [58, 66, 58], { path, power: 4.4, when: go });
  for (const [c, s] of [[[-84, 14, 69], [60, 30, 5]], [[-30, 20, 123], [30, 22, 6]], [[45, 45.5, 51], [30, 8, 16]]] as [V3, V3][]) k.zone('trigger', c, s, { name: 'tree' });
}

export const track: TrackDef = {
  info: INFO.catmas,
  build(): TrackData {
    const k = new TrackKit(INFO.catmas, STYLE); mats(k);
    shell(k); windows(k); outside(k); fireplace(k); glow(k); fire(k); sofa(k); settle(k); armchair(k); skis(k); table(k); scarf(k); roads(k); gate(k); socket(k); openBox(k); cards(k);
    ceiling(k); chandelier(k); chains(k); flakes(k); walls(k); portrait(k); beams(k); dressing(k);
    teddy(k); robot(k); rocker(k); snowman(k); plane(k); clockwork(k); settleBack(k); knitting(k); floorLife(k); tableTop(k); seatLife(k); mantelTrim(k); guides(k);
    canyon(k); jack(k); presents(k); row(k); bigPresent(k); paperRoll(k); calendar(k); stable(k); nutcrackers(k); globe(k); clock(k); stockings(k); boots(k); book(k); shelfLife(k); supper(k); sign(k);
    tree(k); zip(k); train(k); k.rail(SATIN, { mat: 'gold', r: 0.3, sides: 6 }); k.rail(FAIRY, { mat: 'gold', r: 0.22, sides: 6 });
    k.bouncePad([-30.4, 14.4, 109.6], { r: 4.6, power: 44 });
    k.road([...KNIT, { p: [66.5, 21.3, -92.5], w: 2.6 }], { mat: 'scarf', side: 'scarf', thick: 0.8 }); // the way out to the stockings

    k.start([-62, 0, -62], 90, { width: 12 });
    k.items([14, 0, -62], 90, { count: 6 }); k.items([68, 0.2, 95], -90, { count: 5 }); k.items([-44, TABLE.y, 7.4], -98, { count: 5 }); k.items([68, MANTEL.y, MANTEL.lane], -90, { count: 5 }); k.items([4, 15, 140.4], -90, { count: 3 });
    k.boostPad([64, 0, -62], 90, { w: 7 }); k.boostPad([58, 0, 95], -90, { w: 7 }); k.boostPad([-92, MANTEL.y, MANTEL.lane], -90, { w: 7 }); k.boostPad([16, 15, 140.4], -90, { w: 6 }); k.boostPad([116, 0, 105.4], -73, { w: 6 }); k.boostPad([174.6, 11.08, 36], -3, { w: 6 }); k.boostPad([163.6, 0, -34.8], 38, { w: 6 }); k.boostPad([-84, 14.05, -89.6], -90, { w: 6 }); k.boostPad([-24, 0, 1.5], 103, { w: 6 }); k.boostPad([-11.6, TABLE.y + 0.08, -10.6], 117, { w: 4.6 }); k.boostPad([29.6, BIG.h + 0.12, 12], 118, { w: 6 });
    ways(k); thrown(k); crumbs(k); clutter(k); crowd(k); k.killBelow(-24);
    k.flyover({ from: [-34, 118, 84], to: [-62, 52, 74], lookFrom: [45, 112, 22], lookTo: [38, 40, 20], dur: 4 }, { from: [104, 41, -84], to: [16, 37, -96], lookFrom: [20, 30, -112], lookTo: [-46, 32, -114], dur: 3.6 }, { from: [34, 20, -46], to: [-93, 9, -57], lookFrom: [-12, 18, -100], lookTo: [-44, 8, -63.4], dur: 3.8 });
    const track = k.finish(); restSpots(track); return track;
  },
};

/** The garland is a mover, but it stands still on the laps on which one may climb it: good enough to be set down on. Not so on `last`: there the paw has to look whether it still hangs. */
function restSpots(track: TrackData): void {
  for (const r of track.routes) if (r.id === 'star') r.samples.forEach((q, i) => { q.safe ||= !(q.flags & 31) && q.pos.y < garland(TURNS)[1] - 0.5 && !r.samples.slice(i + 1, i + 8).some((a) => a.flags & 31); });
}
