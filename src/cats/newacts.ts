// Victory poses of their own for the four who come with "There and Cat Again".
import { ANGRY, BLINK, HAPPY, JAW, PUPIL, SLEEPY, hump, mod, ramp, type Actor } from './actor.ts';
import { layTail } from './acts.ts';
import { BEND, BP, BR, BW, BX, BY, DROOP, EARL, EARR, EP, ER, EW, FLEX, LAY, LEG, LEGS, NECK, SQ, TS, TT, TW, TWIST, X, type Pose } from './pose.ts';

/** Puts a paw at a place, in body sizes from the point on the floor below the middle of the cat; x outward. */
export function paw(c: Actor, P: Pose, i: number, x: number, y: number, z: number, foot = 0, toes = 0, yaw = 0, roll = 0, knee = 0): void {
  const l = c.rig.legs[i], s = c.s, side = i % 2 ? -1 : 1; c.paw(P, i, 0, y * s - l.ball[1], z * s - l.ball[2], foot, toes, yaw, roll, knee); P[LEGS + i * LEG + X] = side * x * s - l.ball[0];
}

/** After a photo: most of the time she is a little princess. She has won, and now she sits on the floor like somebody who has had a long day, one hind leg in the air, her tail laid out where everybody can admire it, and looks at you. */
export function princess(c: Actor, P: Pose): void {
  const { s } = c, f = c.face, breath = Math.sin(c.time * 1.6), t = c.t, wiggle = hump(mod(t, 5.2), 2.6, 2.75, 3.3, 3.5) * Math.sin(c.time * 15), slow = hump(mod(t, 6.4), 3.9, 4.3, 4.7, 5.2);
  P[BP] = -1.16 + 0.012 * breath; P[FLEX] = 0.34; P[BR] = 0; P[BW] = 0; P[BEND] = 0.10; P[SQ] = 0.010 * breath; c.seatAt(P, 0.80 * c.seat, -0.20 * s); P[BX] += 0;
  paw(c, P, 2, 0.235, 0.62 + 0.01 * breath, 0.17, -2.45 + 0.10 * wiggle, -1.75 + 0.35 * wiggle, 0.30, 0, 0.75);
  paw(c, P, 3, 0.52, 0.15, 0.20, -1.95, -1.50, 1.0, 0, 0.55);
  paw(c, P, 0, 0.035, 0.30, 0.235, 0.75, 0.85, -0.75, 0, 0.35);
  paw(c, P, 1, 0.34, 0.035, 0.0, 0.10, 0, 0.55, 0, 0.35);
  P[NECK] = 0.02; P[EP] = 0.03 + 0.03 * slow; P[EW] = 0.05 * c.drifty(0.3, 2); P[ER] = 0.07; P[EARL] = P[EARR] = 0.02; P[DROOP] = 0.04;
  layTail(P, 1, 1.35, 0.015); P[TW] = 2.55; P[TT] = 0.25 * Math.max(0, c.drifty(1.3, 3));
  f[ANGRY] = 0.52; f[SLEEPY] = 0.42; f[BLINK] = slow; f[HAPPY] = 0; f[PUPIL] = 0.52; f[JAW] = 0; c.attention = 0.6; c.moody = 0.2 * ramp(t, 0, 1);
}

/** On her side next to somebody, belly towards them, both paws round the hand that has been lent to her (game/affection.ts). It is not given back before she says so. */
export function cuddle(c: Actor, P: Pose): void {
  const { s, u, rig } = c, f = c.face, t = c.t, hold = ramp(t, 1.9, 2.7) * (1 - ramp(t, 10.1, 10.7)), breath = Math.sin(c.time * 1.5), knead = hold * Math.sin(c.time * 2.6);
  P[BR] = 1.5; P[BY] = Math.max(0.17 * s, 0.2 * s * rig.anatomy.width) - c.H; P[BX] = -0.1 * s; P[FLEX] = 0.42; P[BEND] = 0.42; P[TWIST] = 0.1; P[SQ] = 0.012 + 0.022 * breath;
  const at = [0.60 - 0.02 * knead, 0.40, 0.15, 0.56, 0.10 + 0.012 * knead, 0.20, 0.52, 0.34, -0.20, 0.46, 0.05, -0.30], up = 1 - hold; // forelegs: over the hand and under it
  for (let i = 0; i < 4; i++) { const x = at[i * 3] * u + 0.1 * s, y = at[i * 3 + 1] * s + (i === 0 ? 0.2 * up * s : 0), z = at[i * 3 + 2] * s, l = rig.legs[i]; c.paw(P, i, 0, y - l.ball[1], z - l.ball[2], i === 0 ? 0.5 * hold : 0, i === 0 ? 0.5 * hold : 0, 0.25, 1.25, 0.2); P[LEGS + i * LEG + X] = x - l.ball[0]; }
  P[NECK] = 0.16; P[EP] = 0.16 + 0.02 * breath; P[EW] = 0.86 - 0.12 * hold; P[ER] = 0.92; P[LAY] = 1; P[TW] = -0.5; P[TS] = 0.9 + 0.3 * Math.sin(c.time * 0.6); P[TT] = 0.3 * Math.max(0, Math.sin(c.time * 0.8));
  f[HAPPY] = 0.75 * hold; f[SLEEPY] = 0.35; f[BLINK] = 0; f[PUPIL] = 0.8; f[JAW] = 0; f[ANGRY] = 0; c.attention = 0.5 * (1 - hold); c.moody = 0;
}
