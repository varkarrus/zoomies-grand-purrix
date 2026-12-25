// Quiet, Please!, part 7: what the Librarian has to say about all this, and what a race needs besides a road.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { BRASS, CREAM, DARK, INK, IRON, PAPER, RED, WINE, gloss, metal, notice } from './library_hall.ts';
import { AWAY, BANISTER, BREATH, SPRING, onPlane } from './library_ways.ts';
import { CHAIRS } from './library_rooms.ts';
import { SPINES } from './library_things.ts';
import { ARM, DESK, GAL, LUSTRE, TABLE, TOPS, X0, X1 } from './library_plan.ts';
import { DIAL } from './library_works.ts';

const RAD = Math.PI / 180, smooth = (x: number): number => { const y = x < 0 ? 0 : x > 1 ? 1 : x; return y * y * (3 - 2 * y); };

/** Along the road: her patience, from the first corner to the last. */
export function notices(k: TrackKit): void {
  // 1: the banner over the line, built with the bridge. 2: at the first corner, still polite
  notice(k, [117.6, 11.3, -4.6], -78, 'Quiet, please.', [13, 4.4], { post: 1.4 });
  // 3: across the canyon
  k.deco(() => k.box(1.2, 1, 14, gloss(DARK, [21, TOPS - 0.6, 52.6]))); notice(k, [21, 16.6, 52.8], 90, 'QUIET, PLEASE!', [11.4, 3.8], { chain: 4.6 });
  // 4: one word at a time, up the stairs
  ([[88, 'I', 5, 'YES,'], [131, 'SAID', 7.4, 'YOU'], [170, 'QUIET!', 10, 'please']] as const).forEach(([a, text, w, back]) => { // the last one hangs almost flat on the wall, there is no room for more
    const s = Math.sin(a * RAD), c = Math.cos(a * RAD), y = 2.5 + (a / 245) * 21.5, last = text === 'QUIET!', r = last ? 26.3 : 27.3, n: V3 = last ? [-0.2, 0, -1] : [c + 0.45 * s, 0, -s + 0.45 * c]; notice(k, [-65 - s * r, y + 7.6, 68 - c * r], Math.atan2(n[0], n[2]) / RAD, text, [w, 3.6], { post: 2.6, bg: last ? RED : WINE, back });
  });
  // 5: over the way into the gallery
  k.deco(() => { const arch: V3[] = Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI; return [-41 - Math.cos(a) * 12.4, GAL + 3 + Math.sin(a) * 13, -41]; }); k.tube(arch, 0.45, metal(IRON, undefined, { sides: 7 })); k.tube(arch.map(([x, y, z]): V3 => [-41 + (x + 41) * 0.9, GAL + 3 + (y - GAL - 3) * 0.88, z]), 0.24, metal(BRASS, undefined, { sides: 6 })); }); notice(k, [-42.6, GAL + 11.4, -40.8], 0, 'SHHH!', [11, 4.6], { bg: RED, double: true });
  // 6: out in the evening air
  notice(k, [50.4, GAL + 8.4, -101], -84, 'QUIET\nOUT HERE TOO', [9, 4.6], { post: 2.2 }); notice(k, [82.6, GAL + 7.6, -88], -80, 'COME BACK IN\nTHIS INSTANT', [11, 4.4], { post: 1.4, bg: RED });
  // 7 and 8: about time
  notice(k, [X1 - 0.5, GAL + 18.6, -62], -90, 'ONLY THE CLOCK\nMAY TICK', [17, 5]); notice(k, [210.2, GAL + 8, -65], -90, 'TIME FLIES.\nCATS DO NOT.', [17, 6.4]);
  // 9: a whisper, over the end of the table
  notice(k, [-50.5, TABLE + 9, -56], 90, 'I CAN HEAR YOU.', [14, 3], { chain: 5 });
  // each short cut has been thought of
  notice(k, [-26, 6.2, 22], -112, 'NO CATS\nON THE DESK', [6.8, 4], { post: 3.6, back: 'GET\nDOWN.' }); notice(k, [11.8, 10.6, 68.9], 78, 'DRAWERS ARE\nNOT STAIRS', [6.6, 3.8], { post: 8.4, back: 'STILL\nNOT STAIRS' }); notice(k, [80, 14, 83.3], 180, 'WALLS ARE\nNOT FLOORS', [7.6, 4.2]);
  notice(k, [-34.9, GAL + 6.4, 42.8], -14, 'DO NOT JUMP ON\nTHE CHANDELIER', [6.6, 3.2], { post: 3, back: 'WHAT DID\nI JUST SAY?' }); notice(k, [13.4, 5.6, -45.6], 62, 'NOT UNDER THE\nTABLE EITHER', [6.4, 3], { post: 2.6 });
  notice(k, [-72.4, 4.4, -72], 35, 'BACK IN 5 MINUTES.\nI CAN STILL HEAR YOU.', [7.6, 2.6], { fg: INK, bg: PAPER, font: 'hand', post: 1.8 });
  // 10: her portrait, and what she has written under it. On the last lap she thinks better of it
  k.mover('surrender', { solid: false, motion: (_t, p, q, c) => { const a = smooth((c.finalT - 1) / 1.2) * Math.PI; p.set(-124, 12.2, -45.9); const h = 36 * RAD, x = Math.sin(a / 2), w = Math.cos(a / 2); q.set(w * 0 + x * Math.cos(h), w * Math.sin(h), -x * Math.sin(h), w * Math.cos(h)); }, build: () => {
    k.box(20, 9, 0.6, gloss(DARK, [0, -4.5, 0])); k.box(19.2, 8.2, 0.76, metal(BRASS, [0, -4.1, 0])); k.sign({ at: [0, 0, 0.42], size: [18.4, 7.4], text: 'I GIVE UP.', fg: INK, bg: PAPER, font: 'hand' }); k.sign({ at: [0, 0, -0.42], rot: [180, 0, 0], size: [18.4, 7.4], text: 'OH, FINE.\nRUN!', fg: CREAM, bg: RED, font: 'display' });
  } });
  k.deco(() => { k.box(9, 1.6, 0.3, metal(BRASS, [X0 + 0.5, 19, -41], { rot: 90 })); }); k.sign({ at: [X0 + 0.7, 19.8, -41], rot: 90, size: [8.6, 1.3], text: 'THE LIBRARIAN', fg: INK, font: 'serif' });
}

/** Boxes, biscuits, chevrons, an audience, and something to knock over. */
export function treats(k: TrackKit): void {
  // five rows, about 260 apart; the short cuts that skip one have to live with it. Three more in the quiet room
  k.items([70, 0, 0], 90, { count: 5 }); k.items([-40, 0, 48], -90, { count: 4 }); k.items([-19, GAL, -62], 90, { count: 4 }); k.items([197.1, GAL, -41.6], 20, { count: 4 }); k.items([-17, TABLE, -56], -90, { count: 4 }); k.items([72, GAL, -58.2], 94, { count: 3 });
  k.boostPad([-9, 0.1, 48], -90, { w: 6 }); k.boostPad([-45, 24.92, 61.5], [-6.4, 180, 0], { w: 6 }); k.boostPad([-45, GAL + 0.1, 4], 180, { w: 6 }); k.boostPad([108.6, GAL + 0.1, -62], 90, { w: 6 });
  // biscuits, wherever something is worth finding
  k.kibble([[-29, 0, 7.4], [-20, 0.6, 12], [-10, 3.4, 13.4]], 4); k.kibble([[25, DESK, 14.5], [46, DESK, 13.4]], 3); k.kibble([[76, 0, 59], [40, 0, 59]], 5);
  k.kibble([[4.4, 4, 60], [4.4, 21, 60]], 4, 0); k.kibble([[-6, TOPS, 62.7], [-23, TOPS, 62.7]], 3);
  for (const [x, y] of [[3, 6], [-8, 12], [-17, 18], [-29, 24]]) k.kibble([[x, y, 77.5], [x - 0.1, y, 77.5]], 1); k.kibble(SPINES.map(([x, y]): V3 => [x, y, 82.4]), 4, 0.6);
  k.kibble(ARM.part('arm', 'tip').slice(4).map((q) => q.p), 3); k.kibble([[LUSTRE[0] - 3, LUSTRE[1], LUSTRE[2] + 4], [LUSTRE[0] + 2, LUSTRE[1], LUSTRE[2] - 2], [LUSTRE[0] + 5, LUSTRE[1], LUSTRE[2] - 9]], 3); k.kibble([[24, GAL, -41], [31, GAL, -49], [44, GAL, -55]], 3); k.kibble([[88, GAL, -59.4], [104, GAL, -61.4]], 3);
  k.kibble([[SPRING[0] - 8, 38, 8.6], [DIAL[0], 52, 1.2]], 3, 0); k.kibble([...BREATH, onPlane(0, -10, 1.2)], 5, 0.4); k.kibble([onPlane(0, 2), onPlane(0, 10)], 2, 1.2); k.kibble(AWAY.slice(0, 4), 4, 0.6); k.kibble(BANISTER.slice(1, 9), 6, 1.3);
  k.kibble([[104, 0, 11], [111.5, 0, 24], [111.6, 0, 46]], 4); k.kibble([[42, GAL, -90.2], [58, GAL, -90]], 3); k.kibble([[-16, 0, -56], [-28, 0, -56]], 2); k.kibble([[-105, 0, -40], [-110.4, 0, -28], [-105, 0, -16]], 3);
  // the hall answers, the clock answers differently
  k.zone('reverb', [0, 48, 9], [256, 104, 176], { name: 'cathedral', power: 1 }); k.zone('reverb', [170.5, 58, -29], [82, 66, 94], { name: 'hall', power: 0.8 });
  // the audience, most of it asleep
  const seat = (x: number, y: number, z: number, yaw: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave', coat?: number) => k.spectator([x, y, z], yaw, { pose, coat });
  seat(10.5, DESK, 21, -100, 'wave'); seat(15, DESK, 21.4, -150, 'sit'); for (const [x, z, r] of [[30, 41, 175], [8, 41, 170], [-14, 41, 160]]) seat(x, TOPS, z - 0.8, r - 180, x > 0 ? 'sit' : 'loaf'); seat(66, TOPS, 86, 190, 'wave'); seat(94, TOPS, 86, 200, 'sit'); seat(-10, TOPS, 86.4, 180, 'loaf');
  for (const [x, z, r] of CHAIRS) seat(x, GAL + 4.8, z, r, 'sleep'); seat(117.5, 11.2, -4, 12, 'sleep'); seat(-108, 0.1, 70, 110, 'sleep'); seat(-107, 0.1, 61, 60, 'loaf');
  seat(-28, GAL + 3.4, -41, 0, 'wave'); seat(-20, GAL + 3.4, -41, 10, 'sit'); seat(66, GAL + 3.4, -41, 0, 'sit'); seat(40, GAL + 3.45, -100.2, 0, 'loaf');
  // whatever stands near an edge is there for a reason
  knockRow(k, ['pencils', 'book', 'candle', 'mug', 'scroll'], [-17, TABLE, -49.2], [-40, TABLE, -49.2], 5, { rot: 180 }); knockRow(k, ['book', 'mug', 'pencils', 'figurine'], [-3, TABLE, -62.8], [-48, TABLE, -62.8], 7, { rot: 0 }); knockRow(k, ['scroll', 'pencils', 'clock', 'book'], [24, DESK, 21.2], [46, DESK, 21.2], 4, { rot: 180 }); knockRow(k, ['vase', 'book', 'candle'], [-16, GAL, -72.4], [-6, GAL, -72.4], 3, { rot: 0 });
  knock(k, 'goblet', [49, GAL, -48], { scale: 1.3 }); knock(k, 'mug', [-60, 0, -66], { scale: 1.4 }); knock(k, 'figurine', [2, 0, 26], { scale: 1.6 });
  // in through the window; out through the clock, past the hub and the pendulum's rod; and down to the line
  k.flyover(
    { from: [3, 72, -205], to: [17, 47.4, -46], lookFrom: [24, 62, -60], lookTo: [-6, 27, 24], dur: 4 },
    { from: [153, 57.5, 11], to: [96, 51, 2], lookFrom: [110, 52, 3], lookTo: [-40, 14, 2], dur: 3.6 },
    { from: [-117, 31, 3], to: [-76, 8, 5], lookFrom: [-62, 17, -4], lookTo: [-46, 9, 0], dur: 3.6 },
  );
}
