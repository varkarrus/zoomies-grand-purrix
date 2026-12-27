// How somebody runs who has two legs and would rather nobody noticed.
//
// She has watched cats and does her best: left hand with the right foot, hips far too high, elbows stiff, knees out to the sides, about twice as many steps as anybody else, and above
// it all a face as if this were the most natural thing in the world. Now and then she looks over her shoulder to see whether anybody has caught on.
import { ANGRY, GAZE_X, HAPPY, JAW, PUPIL, SLEEPY, TAU, TONGUE, WIDE_EYED, clamp01, crest, hump, lerp, mod, ramp, type Actor } from './actor.ts';
import { run } from './gait.ts';
import { paw } from './newacts.ts';
import { BEND, BP, BR, BW, BX, BY, BZ, CHANNELS, DROOP, EARL, EARR, EP, ER, EW, FLEX, FOOT, HP, HR, HW, KNEE, LEG, LEGS, LEN, LIFT, LIMP, NECK, SQ, STEADY, TC, TOES, TP, TS, TT, TW, TWIST, WAVE, X, Y, YAW, Z, type Pose } from './pose.ts';

export const isBiped = (c: Actor): boolean => c.rig.anatomy.look.quirks?.includes('biped') ?? false;

/** Short, quick and crosswise, however fast it goes. To be called after `chooseStride`. */
export function scuttleStride(c: Actor): void {
  const S = c.stride, g = S.gallop, reach = [0, 1, 2, 3].map((i) => S.ahead[i]); S.length *= lerp(lerp(1, 0.56, g), 1.12, ramp(c.zoom, 0.15, 0.75));
  for (let i = 0; i < 4; i++) { S.onGround[i] = Math.min(0.56, (reach[i] * 0.92) / S.length); S.ahead[i] = S.onGround[i] * S.length; }
  S.to[2] = 0; S.to[3] = 0.5; S.to[0] = lerp(0.25, 0.5, S.trot); S.to[1] = lerp(0.75, 1, S.trot);
}

/** 0..1: is she looking back at the moment? For a second and a half, every now and then. */
export const peek = (c: Actor): number => { const t = mod(c.time + 2.0, 7.4); return hump(t, 0.0, 0.28, 1.55, 1.95) * clamp01(c.sp * 1.6 - 0.4) * (1 - clamp01(Math.abs(c.steer) * 1.4)); };

export function scuttle(c: Actor, P: Pose): void {
  run(c, P); const S = c.stride, { u, s, ph, boost, zoom, steer } = c, g = S.gallop, m = S.move, f = c.face, a = crest(ph, 0.02), two = crest(2 * ph, 0.12), turn = steer * clamp01(c.sp * 1.2) * m;
  // the back of a person does not fold: it is a table top that somebody carries across the room in a hurry
  P[FLEX] = -0.16 * m + 0.035 * g * two; P[BP] = 0.13 * m + 0.10 * g * m + 0.030 * g * two; P[LIFT] = 0.030 * u * g * Math.max(0, two); P[LEN] = 0; P[SQ] = 0.014 * g * two; P[BZ] = -0.02 * s * m;
  P[BY] = u * (0.012 * m + g * (0.028 + 0.034 * two)); P[BX] = 0.030 * s * m * a;
  P[HR] = 0.16 * m * a; P[HW] = 0.17 * m * crest(ph, 0.16); P[TWIST] = -0.15 * m * a; P[BEND] = 0.11 * m * crest(ph, 0.16) - 0.36 * turn; P[BR] = 0.24 * turn; P[BW] = -0.06 * turn + 0.03 * g * crest(ph, 0.3);
  for (let i = 0; i < 4; i++) {
    const hind = i > 1, b = LEGS + i * LEG, side = i % 2 ? -1 : 1, at = mod(ph - S.at[i], 1), D = S.onGround[i], swing = at < D ? 0 : (at - D) / (1 - D), ahead = S.ahead[i] * (hind ? 0.52 : 0.55), behind = ahead - S.ahead[i], z = P[b + Z] / Math.max(0.05, m);
    if (at >= D) P[b + Z] = m * (z > ahead ? ahead + (z - ahead) * 0.30 : z < behind ? behind + (z - behind) * (hind ? 0.62 : 0.25) : z); // no flying reach: hands and feet go straight back to work
    if (hind) { P[b + KNEE] += 0.62 * m; P[b + X] += side * 0.060 * s * m; P[b + YAW] += side * 0.30 * m; P[b + Y] *= 1.12; } // feet land outside the hands, toes turned out
    else { P[b + KNEE] = 0.30 * m; P[b + X] += side * 0.004 * s * m; P[b + YAW] -= side * 0.12 * m; P[b + Y] *= 0.86; const cock = hump(swing, 0.52, 0.74, 0.90, 1); P[b + FOOT] = lerp(P[b + FOOT], -0.62, cock * m); P[b + TOES] = lerp(P[b + TOES], -0.75, cock * m); } // fingers up, then slap
  }
  // and the head sails along as if it had nothing to do with any of this
  const back = peek(c); P[NECK] = -0.20 * m - 0.05 * g - 0.10 * boost; P[EP] = 0.02 + 0.015 * g * two; P[ER] = 0.055 * m * crest(ph, 0.2) + 0.08 * turn; P[EW] = -0.32 * turn;
  P[EW] += 1.52 * back; P[EP] += 0.10 * back; P[ER] -= 0.14 * back; P[BEND] += 0.42 * back; P[TWIST] += 0.10 * back; P[NECK] += 0.10 * back;
  P[EARL] = P[EARR] = 0.04 + 0.30 * boost; f[ANGRY] = 0; f[SLEEPY] = 0.52 - 0.25 * boost; f[PUPIL] = 0.5; f[JAW] = 0; f[HAPPY] = 0.18 + 0.22 * back; f[GAZE_X] += 0.75 * back;
  if (zoom > 0.01) c.blend(P, ramp(zoom, 0.15, 0.75), sprint);
}

/** One foot of a sprinter over one stride: [when, how far ahead of the hips, how high, pitch of the foot]. Down under the body, heel to the seat, knee up, and out. */
const STEP: readonly [number, number, number, number][] = [[0, 0.22, 0.052, 0], [0.20, -0.16, 0.052, 0.10], [0.36, -0.44, 0.075, 0.85], [0.50, -0.60, 0.40, 1.75], [0.65, -0.16, 0.53, 1.15], [0.80, 0.34, 0.56, 0.15], [0.92, 0.42, 0.26, -0.35], [1, 0.22, 0.052, 0]];
const step = (q: number, k: number): number => { let i = 0; while (i < STEP.length - 2 && STEP[i + 1][0] <= q) i++; const a = STEP[i], b = STEP[i + 1], t = (q - a[0]) / (b[0] - a[0]); return lerp(a[k], b[k], t * t * (3 - 2 * t) * 0.5 + t * 0.5); };

/** The Zoomies are too much for her: she forgets the whole act, gets up and runs the way she really can, like somebody who once won a medal for it. */
export function sprint(c: Actor, P: Pose): void {
  const { s, u, ph } = c, f = c.face, a = crest(ph, 0.09), two = crest(2 * ph, 0.02), turn = c.steer * clamp01(c.sp * 1.2); for (let i = 0; i < LEGS; i++) P[i] = 0;
  P[BP] = -1.13 + 0.02 * two; P[FLEX] = 0.12; P[HW] = 0.20 * a; P[TWIST] = 0; P[BEND] = -0.10 * a; P[BR] = 0.22 * turn; P[LIFT] = 0.075 * u * Math.max(0, two); P[BX] = 0;
  const hips = -0.30; c.seatAt(P, (0.80 + 0.03 * two) * s, hips * s);
  for (let i = 0; i < 2; i++) {
    const q = mod(ph + (i ? 0.5 : 0), 1); paw(c, P, 2 + i, 0.105, step(q, 2), hips + step(q, 1), step(q, 3), q > 0.2 && q < 0.42 ? -0.5 : 0, 0.04, 0, 0.10);
    const k = 0.5 - 0.5 * Math.cos((q - 0.84) * TAU); c.hang(P, i, lerp(0.185, 0.085, k) * s, lerp(0.15, -0.335, k) * s, lerp(-0.31, 0.035, k * k) * s, lerp(1.25, 1.05, k), 0.10, 0, lerp(0.35, 0.6, k)); // elbows at right angles, hands from the hip to the chin, each with the other side's leg
  }
  P[NECK] = 0.16; P[EP] = 0.02; P[ER] = 0.05 * a; P[EW] = -0.30 * turn; P[EARL] = P[EARR] = 0.80; f[WIDE_EYED] = 0.15; f[SLEEPY] = 0; f[ANGRY] = 0.75; f[HAPPY] = 0; f[JAW] = 0.34 + 0.08 * two; f[TONGUE] = 0; f[PUPIL] = 0.25; f[GAZE_X] = 0;
}

/** Her tail is pinned on. It does what gravity says. */
export function pinned(c: Actor, P: Pose): void { const fast = clamp01(c.v / 30); P[TP] = Math.max(-1.35, lerp(-1.45, -0.42, fast) - P[BP] - P[HP] + 0.5 * P[FLEX]); P[TC] = 0; P[TT] = 0; P[TW] = 0; P[TS] = 0; P[WAVE] = 0.10 * fast; P[STEADY] = 0; P[LIMP] = 1 - 0.55 * fast; }

/** Victory. She gets up on her hind legs and cheers, as one does. Then it dawns on her that cats don't. */
export function caught(c: Actor, P: Pose): void {
  const { s } = c, f = c.face, t = mod(c.t, 9.2), breath = Math.sin(c.time * 1.7), up = ramp(t, 0.35, 0.95) * (1 - ramp(t, 4.3, 5.2)), cheer = ramp(t, 0.7, 1.1) * (1 - ramp(t, 2.55, 2.75)), frozen = hump(t, 2.5, 2.7, 4.2, 4.6), hop = cheer * Math.abs(Math.sin((t - 0.7) * TAU * 1.05)), smug = ramp(t, 5.3, 6.0) * (1 - ramp(t, 8.8, 9.2));
  // on all fours, one hand forward: this is how it is supposed to look
  P[BP] = 0.06; P[FLEX] = -0.08 + 0.01 * breath; P[BY] = 0; P[NECK] = -0.24; P[EP] = 0; P[EW] = 0.45 * smug * Math.sin((t - 5.3) * 1.5); P[ER] = 0.10 * smug; for (let i = 0; i < 4; i++) c.paw(P, i, i > 1 ? 0.03 * s : 0, 0, i === 0 ? 0.05 * s : 0, 0, 0, i > 1 ? 0.25 : -0.1, 0, i > 1 ? 0.5 : 0.25);
  f[SLEEPY] = 0.55; f[HAPPY] = 0.2 + 0.25 * smug; f[PUPIL] = 0.5; f[GAZE_X] += 0.35;
  c.blend(P, up, (_c, Q) => {
    Q[BP] = -1.46 + 0.04 * Math.sin(t * 6.6) * cheer; Q[FLEX] = 0.06; Q[BR] = 0.08 * cheer * Math.sin((t - 0.7) * TAU * 1.05); Q[NECK] = 0.10; Q[SQ] = 0.03 * hop; c.seatAt(Q, (0.83 + 0.02 * hop) * s, -0.10 * s); Q[LIFT] = 0.16 * s * hop;
    paw(c, Q, 2, 0.150, 0.052, 0.02, 0.10, 0, 0.30, 0, 0.15); paw(c, Q, 3, 0.150, 0.052, -0.02, 0.10, 0, 0.30, 0, 0.15);
    const down = 1 - cheer; for (let i = 0; i < 2; i++) { const w = Math.sin(t * 13 + i * 2.4) * cheer; c.hang(Q, i, lerp(0.30, 0.12, down) * s + 0.04 * s * w, lerp(-0.02, -0.21, down) * s, lerp(0.40, -0.06, down) * s, lerp(-1.2, 1.75, down), lerp(-0.6, 0.45, down), 0, lerp(0.7, 0.5, down)); } // arms up; then as if she had been holding them like that all along
    const look = frozen * Math.sin(ramp(t, 2.9, 4.1) * TAU); Q[EW] = 0.95 * look; Q[EP] = 0.05 - 0.12 * cheer; Q[ER] = 0.12 * cheer * Math.sin(t * 6.6);
  });
  f[JAW] = Math.max(f[JAW], 0.75 * cheer); f[HAPPY] = lerp(f[HAPPY], 0.85, cheer); f[WIDE_EYED] = Math.max(f[WIDE_EYED], frozen); f[SLEEPY] *= 1 - Math.max(cheer, frozen); f[PUPIL] = lerp(f[PUPIL], 0.12, frozen); f[GAZE_X] = lerp(f[GAZE_X], 0.9 * Math.sin(ramp(t, 2.75, 4.0) * TAU), frozen);
  P[EARL] = P[EARR] = 0.05 + 0.55 * frozen; c.attention = 0; c.moody = 0;
}

/** In a box (game/unboxing.ts). Upright, arms at her sides, entirely at her ease. What she does there is somebody else's business: they move her up and down. */
export function boxed(c: Actor, P: Pose): void {
  const { s } = c, f = c.face, breath = Math.sin(c.time * 1.5); P[BP] = -1.47; P[FLEX] = 0.06 + 0.012 * breath; P[NECK] = 0.10; P[EP] = 0.03; c.seatAt(P, 0.83 * s, -0.10 * s);
  paw(c, P, 2, 0.150, 0.052, 0.02, 0.10, 0, 0.30, 0, 0.15); paw(c, P, 3, 0.150, 0.052, -0.02, 0.10, 0, 0.30, 0, 0.15); for (let i = 0; i < 2; i++) c.hang(P, i, 0.085 * s, -0.235 * s, -0.045 * s, 1.62, 0.25, 0, 0.35);
  P[EARL] = P[EARR] = 0.04; f[SLEEPY] = 0.55; f[HAPPY] = 0.18; f[PUPIL] = 0.5; f[JAW] = 0; c.attention = 0; c.moody = 0; c.earsFree = 0;
}
