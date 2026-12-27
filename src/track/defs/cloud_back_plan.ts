// SILVER LINING, the plan: every place of the Backside that the front has not got, and the breath of the one who sleeps. The rest is in cloud_plan.ts, read backwards.
import type { V3 } from '../../core/types.ts';
import * as P from './cloud_plan.ts';

/** The same place, looked at by whoever comes the other way. */
export const turned = (s: P.Spot): P.Spot => P.face(s, 180);

// ------------------------------------------------------------------------------------------------------ her breath

/** One breath: four bars of "Forty Winks per Minute" (6/8 at 158), two in and two out. */
export const BREATH = 4 * 3 * 60 / 158;
/** 0 = lungs full, 1 = in the middle of a snore, over and over. */
export const breath = (t: number): number => 0.5 - 0.5 * Math.cos((t / BREATH) * Math.PI * 2);
/** How hard a snore pushes ahead, on top of the lift that is always there. */
export const GUST = 11;
/** Seconds into the last lap: she turns over, the great snore begins, everybody goes with it. Whoever leads is among the aeroplanes then. */
export const ROLL = { from: 0.8, to: 5.5, snore: 9, ready: 11 };

/** A draught that carries whoever is in the air from the first of these points to the last, never higher than its line. `most` = how fast one rises at 150 cc, `push` = how hard it blows ahead, `firm` = over how many of its first stretches it also lifts somebody who has not spread out, `gusts` = one feels in it whether she breathes in or out. */
export interface Draught { along: V3[]; half: number; most: number; push?: number; firm?: number; gusts?: boolean }

// ---------------------------------------------------------------------------------------------- down from the castle

/** Her tail. She lies behind the castle, and it lies in two bends over the wall and down to the lower end of thunder alley. Points of its middle line from the root to the tip. */
export const TAIL = { r: 6.5, along: [[-33, 114.6, 15], [-42, 112.8, 30], [-37, 111.4, 52], [-25, 110, 70], [-21, 108.6, 90], [-34, 107, 108], [-56, 106, 113], [-82, 104.8, 107], [-106, 103.6, 115], [-117, 102.4, 138], [-103, 101.6, 157]] as V3[] };

/** The other way down the stalk: a tendril wound once and a quarter round it, from the leaf on top to the path at its foot. */
export const SLIDE = ((): V3[] => {
  const { x, z } = P.TRUNK, top = P.CROWN.y, a0 = -38, a1 = 405, out: V3[] = [[177.4, top + 1.7, 286.4], [184.4, top + 1.6, 290.6]];
  for (let i = 0; i <= 30; i++) { const u = i / 30, a = (a0 + (a1 - a0) * u) * Math.PI / 180, r = 16.4; out.push([x + Math.sin(a) * r, top + 0.4 - (P.COIL.up - 3) * (u < 0.1 ? u * u * 5 : u > 0.9 ? 1 - (1 - u) * (1 - u) * 5 - 0.1 : u - 0.05) / 0.9, z + Math.cos(a) * r]); }
  return [...out, [219.5, P.FARM + 3, 286.2], [226, P.FARM + 2.4, 279.7]];
})();
/** From its foot back to the bean rows. */
export const FOOTPATH: V3[] = [[216, 12, 289], [226, 12, 279], [235, 12, 269.6], [243, 12, 261.6], [252, 12, 256]];

// ------------------------------------------------------------------------------------------------ up to the castle

/** The rainbow by night, from the farm up to the back door of the bank. */
export const MOONBOW: P.Step[] = [...P.RAINBOW].reverse().map((q) => ({ ...q, yaw: q.yaw + 180, bank: -q.bank }));
/** From the bean rows to the place where the post comes down, and up again. */
export const LANE: V3[] = [[203, 12, 252.5], [211, 12, 249.8], [217, 12, 243], [219.6, 12, 233], [218.4, 12, 220], [216.6, 12, 209], [217.2, 12, 199.6], [219.9, 12, 191.4], [226, 12, 185]];
/** ... and from the foot of the tendril, for whoever has slid down it on the last lap. */
export const SIDEWAY: V3[] = [[235, 12, 269.6], [243, 12, 261.6], [249, 12, 252], [250.5, 12, 241], [246.5, 12, 230], [238, 12, 220], [227.5, 12, 211], [220.5, 12, 201], [219.9, 12, 191.4]];
export const SILK: P.Spot = { ...P.DROP.field, yaw: 135 };
/** The mail plane has turned round: it is on its way home. */
export const MAIL: P.Spot = { x: 153, y: 94, z: 6.8, yaw: 266 };
/** Where one leaves the forecourt of the bank. */
export const LIP: P.Spot = P.from(turned(P.BANK), 31.8);
export const LOST = P.walk({ x: 196, y: 72, z: 7, yaw: 266 }, 9, [{ go: 20, w: 11 }, { go: 44, w: 11.5 }, { go: 10, w: 9 }], 7);
export const NOSE: P.Spot = P.from(MAIL, P.DECK.nose);
export const BALCONY: P.Spot = { ...P.COURT, x: P.BALCONY, yaw: 270 };

/** From the bank to the post, from the post to the balcony. */
export const FIRST: Draught = { along: [P.at(LIP, -3, 0, 60), P.at(LIP, 12, 0, 76), P.at(LIP, 26, 3, 96.6), P.at(LIP, 40, 8, 97), P.at(MAIL, P.DECK.tail + 3, 0, 96)], half: 17, most: 27, gusts: true };
export const SECOND: Draught = { along: [P.at(NOSE, -4, 0, 95), P.at(NOSE, 14, 0, 108), P.at(NOSE, 32, 0, 122.6), P.at(NOSE, 58, 0, 122.6)], half: 17, most: 25, gusts: true };
/** RETURN TO SENDER: from the farm in a wide bend to the left over the roof of the bank and down onto the post from behind. */
const OVER: V3[] = [[227, 13, 184], [252, 36, 170], [274, 60, 148], [284, 80, 120]];
export const RETURNS: Draught = { along: [...OVER, [282, 97, 96], [270, 103, 68], [250, 103, 43], [226, 101, 24], [201, 98, 12]], half: 26, most: 26, firm: 3 };
/** What the snore has pulled out of her bed: something soft in the middle of the way up. The second one only comes along on the last lap. */
export const PILLOWS: { at: V3; yaw: number; r: number }[] = [{ at: [275, 48, 147], yaw: 140, r: 9 }, { at: [150, 112, 7.5], yaw: 266, r: 9 }];
/** A small aeroplane below the second draught, a stepping stone for whoever misses a breath: as far ahead as a slow cat gets by a leap alone. */
export const STONE = { at: P.at(NOSE, 43, -1, 89.5), chord: 14 };
/** The great snore of the last lap: from the farm all the way home. */
export const SNORE: Draught = { along: [...OVER, [282, 99, 96], [270, 110, 68], [250, 111, 43], [226, 111, 24], [196, 112, 12], [172, 113, 9], [146, 126, 7], [110, 126, 4], [74, 124, 1.5]], half: 25, most: 34, firm: 3, push: 9 };

/** Where she sleeps: the middle of her head, on the wall of the castle, her nose over the abyss. */
export const HEAD: V3 = [24, 146, -47];
/** Where the storm begins and ends, along this lap. */
export const STORMY: [number, number] = [150, 292];
/** The upper hem of the banner, which the first aeroplane has taken in: from beside its wing down to the leaves. */
export const ROPE: V3[] = [[44.6, 81.1, 220.9], [60, 81.3, 222.2], [80, 80.2, 222.8], [106, 78.4, 229], [134, 75.8, 238], [158, 73.2, 245.6], [167, 72.8, 248.4]];
