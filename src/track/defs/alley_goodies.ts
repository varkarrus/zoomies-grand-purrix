// Nine-Volt Alley: item boxes, kibble, boost pads and the tour before the race. Kibble marks the lines worth finding: along walls, up shafts, over roofs.
// Ten of them are full speed, so the race itself has that many before the first other way splits off: what a short cut gains must come from the cutting.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { arc, BLOCK, climb, E, FLIGHTS, N, P, RAILS, ROOF, S, SHAFT, TOP, W } from './alley_city.ts';
import { HAT, HATS, HOOD } from './alley_bar.ts';
import { backV, backY, bridgeY, crest, CREST, WIRE } from './alley_fish.ts';
import { DECK, GALLERY, LINE, VENTS, VENT_V } from './alley_street.ts';

export function goodies(k: TrackKit): void {
  const line = (n: number, lift: number, ...p: [number, number, number][]) => k.kibble(p.map(([u, y, v]): V3 => P(u, y, v)), n, lift);
  const one = (u: number, y: number, v: number) => k.kibble([P(u, y, v), P(u, y + 1, v)], 1, 0);
  // rows across the race, single ones where only the bold come by (every taxi carries one on its roof)
  k.items(P(-2.6, 0, 40), N, { gap: 2.8 }); k.items(P(260, ROOF, 47), S, { gap: 2.7 }); k.items(P(-137, TOP, 0), W, { count: 3, gap: 3 }); k.items(P(-156, 0, -150.2), E, { gap: 2.8 });
  k.items(P(152, 0, 83.5), E, { count: 2, gap: 3 }); k.items(P(84, BLOCK, 66.2), E, { count: 2, gap: 3 }); k.items(P(-88, 12, 19), W, { count: 1 }); k.items(P(HATS[1], HAT, -15.5), W, { count: 1, lift: 1.4 }); k.items(P(-121, DECK, -115), E, { count: 2, gap: 3 }); k.items(P(-198.8, RAILS + 3.5, -89.6), S, { count: 1 }); k.items(P(-96, GALLERY, -136), E, { count: 2, gap: 2.4 });
  // the race
  line(4, 0.8, [0, bridgeY(-13), -13], [0, bridgeY(0), 0], [0, bridgeY(13), 13]); for (const [i, v] of [[0, 97], [1, 83.2], [2, 97]]) line(4, 0.8, ...[8, 15, 22, 29].map((d): [number, number, number] => [FLIGHTS[i].u + d, FLIGHTS[i].y + climb(d), v]));
  line(3, 0, [126.5, 14, 91.2], [133.5, 15.8, 89.1]); line(3, 0, [187.5, 25, 89.1], [194.5, 26.8, 91.1]); line(5, 0, [184.5, 40, -0.5], [178, 43.3, -0.9], [171.5, 44.4, -1.4], [165, 43.4, -2.2], [158.5, 40, -3]); // where to leap, and how far it goes
  k.kibble(arc(232, 66.5, 22.6, 35, 90, ROOF, 1, 5).map((n) => n.p), 5); line(3, 0.8, [143, 32, -3.6], [132, 32, -2.5], [120, 32, 0]); line(3, 2.2, [84, 33.4, 0], [76, 34.4, 0], [68, 33.4, 0]); line(4, 0.8, ...[-34, -42, -50, -57].map((u): [number, number, number] => [u, backY(u), backV(u)]));
  line(6, 0.8, [-100, TOP, 1.4], [-112, TOP, 0.5], [-126, TOP, -2.6]); line(5, 0.8, [-198, TOP, -35], [-198, TOP, -45], [-198.6, TOP, -54]); line(4, 0.8, [-12, 0, -140.6], [-3, 0, -130], [0, 0, -118]); line(6, 0.8, [0, 0, LINE + 8], [0, 0, LINE + 34]); k.kibble(arc(23, 64, 23.5, 300, 350, 0, 1, 4).map((n) => n.p), 4);
  // off the race: scratching board, shaft, paw, cat's roof
  line(6, 0.4, [48, 5.2, 98.9], [61, 6.6, 98.9], [75, 5.6, 98.9]); for (let i = 0; i < 6; i++) one(SHAFT.u, 10 + i * 4.3, SHAFT.a + (i % 2 ? SHAFT.gap - 1.2 : 1.2)); line(3, 0, [20.6, 13, 23], [21.2, 18, 30], [21.8, 18, 37]); line(4, 0.8, [40, BLOCK, 60.4], [58, BLOCK, 64], [74, BLOCK, 66]);
  // the crest of the fin, the slide and both hoardings, the wire and the hats
  line(9, 1.1, ...CREST.slice(1).map((u): [number, number, number] => [u, backY(u) + crest(u), backV(u)])); line(4, 0.9, [118, 30, 18.5], [104, 25.8, 20], [94, 24.4, 22]); line(7, 0, [74, 22.6, 24.3], [56, 23.6, 24.3], [38, 22.4, 24.3]); line(5, 0, [-28, 13, 24.3], [-42, 13.8, 24.3], [-56, 12.8, 24.3]);
  k.kibble(WIRE.slice(3), 8, 0.9); for (const u of [HATS[0], HATS[2]]) one(u, HAT + 1.2, -15.5);
  // the wok, the karaoke bar, the steam and the gallery
  line(4, 0.8, [-189.5, HOOD.y, -23.5], [-196, HOOD.y, -30], [-200, HOOD.y, -38]); line(4, 0, [-190, 26, -64], [-187, 28, -71], [-183.4, 25, -79]); line(4, 0.8, [-138, DECK, -113.4], [-106, DECK, -116.6]); line(4, 0.8, [-200.2, 26, -63.5], [-200.2, 32, -73], [-200, 33.4, -80.5]); /* up there? */ for (const u of VENTS.slice(0, 2)) line(3, 0, [u, 4, VENT_V], [u, 11, VENT_V]); line(5, 0.8, [-88, GALLERY, -136], [-70, GALLERY - 0.4, -136]);

  // one for the race, before the leap onto the fish; every other way up here has its own, and so have the shaft and the gallery
  k.boostPad(P(31.4, 0.07, 94.5), -70, { w: 6.4, l: 5 }); /* at the scratching board: the first wall-run of the cup has to feel good */ k.boostPad(P(114, 32, 0), W, { w: 7 }); k.boostPad([-106, 28.25, 19.4], [11.9, W, 0], { w: 5 }); k.boostPad(P(-98, 12, 17.4), 98, { w: 5, l: 5 }); k.boostPad(P(115.5, 32, -8.2), 106, { w: 4.4, l: 6 }); k.boostPad(P(-200.2, HOOD.y, -42), S, { w: 6.5, l: 6 }); k.boostPad(P(98, 0.07, 83.7), E, { w: 5 }); k.boostPad(P(147, 0.07, 83.5), E, { w: 5 }); k.boostPad(P(221.2, ROOF, 20.6), 160, { w: 6, l: 6 }); k.boostPad(P(89, BLOCK + 0.07, 65.8), E, { w: 5 }); k.boostPad(P(-90, GALLERY + 0.12, -136), E, { w: 5, l: 6 }); k.boostPad(P(-152, DECK + 0.09, -111), -103, { w: 5 });

  k.flyover(
    { from: P(3, 14, -147), to: P(8, 12, -98), lookFrom: P(0, 25, -60), lookTo: P(0, 24, 0), dur: 4.5 }, // the name of the place, and under it the fish
    { from: P(289, 56, 60), to: P(238, 41, 4), lookFrom: P(262, 46, -26), lookTo: P(110, 37, 0), dur: 4.2 },
    { from: P(96, 41, 0), to: P(-30, 43.5, 3), lookFrom: P(30, 33, 0), lookTo: P(-112, 22, -2), dur: 4.4 },
    { from: P(-196, 13, -120), to: P(-96, 13, -152), lookFrom: P(-150, 5, -152), lookTo: P(-20, 8, -140), dur: 3.8 },
  );
}
