// What characters on stage do (k.star): on two legs, mostly. The same acts serve both kinds of body: cats of the usual build stand on their hind legs as the
// winner does, those of upright.ts were made for it. All of them go on for as long as nobody says otherwise.
import { ANGRY, BLINK, GAZE_X, GAZE_Y, HAPPY, JAW, PUPIL, SLEEPY, TAU, TONGUE, WIDE_EYED, clamp01, crest, hump, lerp, mod, ramp, smooth, type Actor } from './actor.ts';
import { layTail, sitUp } from './acts.ts';
import { paw } from './newacts.ts';
import { BEND, BP, BR, BW, BX, BZ, CHANNELS, DROOP, EARL, EARR, EP, ER, EW, FLEX, HR, HW, LIFT, LIMP, NECK, SQ, TC, TP, TS, TT, TW, TWIST, WAVE, type Pose } from './pose.ts';
import { sprint } from './scuttle.ts';
import { BONE } from './rig.ts';
import { isUpright } from './upright.ts';

export const isTall = (c: Actor): boolean => isUpright(c.rig.anatomy.look);
const { sin, cos, abs, max, min, floor, PI } = Math;

// ------------------------------------------------------------------------------------------------- standing

/** Gets up on two legs. `lean` forward, `dip` = knees bent (0..1), `sway` to the left with hips and shoulders against each other, `wide` = legs apart. */
function up(c: Actor, P: Pose, lean = 0, dip = 0, sway = 0, wide = 0): void {
  const { s, u, rig } = c, tall = isTall(c), leg = rig.legs[2];
  P[BP] = (tall ? -1.50 : -1.26) + lean; P[FLEX] = tall ? 0.05 : 0.10; P[BR] = -0.10 * sway; P[HR] = 0.17 * sway; P[TWIST] = -0.10 * sway; P[BEND] = 0.08 * sway; P[NECK] = 0.04;
  if (tall) { c.seatAt(P, (0.965 - 0.24 * dip) * s, -0.06 * s - 0.30 * s * lean); P[BX] += 0.050 * s * sway; }
  else { c.seatAt(P, (leg.lenUpper + leg.lenLower) * (0.82 - 0.22 * dip) + 0.12 * u + leg.ball[1], -0.20 * s); P[BX] += 0.05 * s * sway; }
  for (let i = 2; i < 4; i++) foot(c, P, i, 0, 0, 0, wide); P[TP] = tall ? 1.72 - 0.5 * lean : 1.30; P[TC] = 0.55; P[TT] = 0.25; P[TW] = 0.5 * c.tailSide; P[TS] = 0.4 * c.tailSide; P[WAVE] = 0.07;
}
/** A hind foot of somebody who stands: how far off its place, forward and up. `heel` lifts the heel. */
function foot(c: Actor, P: Pose, i: number, ahead = 0, high = 0, heel = 0, wide = 0): void {
  if (isTall(c)) paw(c, P, i, 0.105 + 0.075 * wide, 0.052 + high, 0.045 + ahead, heel, 0, 0.16 + 0.2 * wide, 0, 0.10 + 0.3 * wide); else c.paw(P, i, (0.05 + 0.05 * wide) * c.s, high * c.u, (0.20 + ahead) * c.s, 0.10 + heel, heel, 0.25, 0, 0.35);
}
/** An arm, in lengths of itself from the shoulder: outward, up and ahead, as the chest sees it. The hand goes on where the arm points; `bend` tips it over, `elbow` lifts the elbow outward. */
function arm(c: Actor, P: Pose, i: number, out: number, high: number, ahead: number, bend = 0, elbow = 0.4): void {
  const l = c.rig.legs[i], r = (l.lenUpper + l.lenLower) * 1.10; let way = Math.atan2(ahead, high); if (way < -1.2) way += TAU; c.hang(P, i, out * r, -ahead * r, high * r, way - 0.40 + bend, way + bend * 1.3, 0, elbow);
}
/** Arms that hang and have nothing to do. */
const rest = (c: Actor, P: Pose, i: number, k = 0): void => arm(c, P, i, 0.16, -0.96, 0.10 + k, 0, 0.2);
/** Hand on the hip. */
const akimbo = (c: Actor, P: Pose, i: number): void => arm(c, P, i, 0.24, -0.62, 0.10, -0.5, 1.15);
/** What an arm does between two places. */
function pass(c: Actor, P: Pose, i: number, k: number, a: readonly number[], b: readonly number[]): void { const m = (n: number): number => lerp(a[n] ?? 0, b[n] ?? 0, k); arm(c, P, i, m(0), m(1), m(2), m(3), lerp(a[4] ?? 0.4, b[4] ?? 0.4, k)); }

/** Weight from one leg to the other, a look to the side. */
export function stand(c: Actor, P: Pose): void {
  const lean = c.drifty(0.55, 1), breath = sin(c.time * 1.9); up(c, P, 0.02 * breath, 0.05, 0.75 * lean); P[SQ] = 0.008 * breath; rest(c, P, 0, 0.03 * breath); rest(c, P, 1, 0.05 * c.drifty(0.4, 4));
  P[EW] = 0.28 * c.drifty(0.40, 2); P[EP] = 0.02 + 0.04 * c.drifty(0.5, 5); P[ER] = 0.08 * c.drifty(0.6, 4); P[EARL] = P[EARR] = 0.03; c.face[PUPIL] = 0.66;
}

// ------------------------------------------------------------------------------------------------- walking and running

/** Two legs take longer strides than four, and fewer of them. After `chooseStride`. */
export function uprightStride(c: Actor): void { c.stride.length = c.s * max(0.95, (c.v / c.s) / lerp(1.25, 3.1, ramp(c.v, 1, 15))); for (let i = 0; i < 4; i++) c.stride.at[i] = i % 2 ? 0.5 : 0; }

const STROLL: readonly [number, number, number, number][] = [[0, 0.21, 0, -0.18], [0.10, 0.15, 0, 0], [0.55, -0.20, 0, 0.12], [0.66, -0.24, 0.05, 0.75], [0.82, 0.02, 0.12, 0.35], [0.94, 0.22, 0.05, -0.20], [1, 0.21, 0, -0.18]];
function stroll(c: Actor, P: Pose): void {
  const a = crest(c.ph, 0.06), two = crest(2 * c.ph, 0.1), k = ramp(c.v, 0.2, 2.5); up(c, P, 0.05 * k, 0.05 - 0.05 * two * k, 0.5 * a * k); P[HW] = 0.14 * a * k; P[TWIST] = -0.12 * a * k; P[LIFT] = 0.012 * c.s * two * k;
  for (let i = 0; i < 2; i++) {
    const q = mod(c.ph + (i ? 0.5 : 0), 1); let n = 0; while (n < STROLL.length - 2 && STROLL[n + 1][0] <= q) n++; const A = STROLL[n], B = STROLL[n + 1], t = smooth((q - A[0]) / (B[0] - A[0])); foot(c, P, 2 + i, lerp(A[1], B[1], t) * k, lerp(A[2], B[2], t) * k, lerp(A[3], B[3], t) * k);
    rest(c, P, i, -0.42 * k * cos((q - 0.05) * TAU));
  }
  P[EP] = 0.02; P[ER] = 0.03 * a; P[TS] = 0.5 * c.tailSide; c.face[PUPIL] = 0.62;
}
/** Any pace of somebody with two legs: standing, strolling, and running flat out because the bell is about to ring. */
export function jog(c: Actor, P: Pose): void {
  const fast = ramp(c.v / c.s, 3.4, 7.5), f = c.face; stroll(c, P); c.blend(P, 1 - ramp(c.v, 0.1, 0.8), stand); if (fast < 0.002) return;
  c.blend(P, fast, (_c, Q) => { sprint(c, Q); Q[BP] -= 0.10; Q[TP] = 1.05; Q[TC] = 0.25; Q[TW] = 0.25 * crest(c.ph, 0.2); Q[WAVE] = 0.12; Q[EARL] = Q[EARR] = 0.45; Q[NECK] = 0.10; });
  f[ANGRY] = 0.10 * fast; f[WIDE_EYED] = 0.45 * fast; f[JAW] = 0; f[PUPIL] = lerp(0.62, 0.45, fast);
}

// ------------------------------------------------------------------------------------------------- the show

/** Beats and bars of the music. */
const beatOf = (c: Actor): number => c.in.beat ?? c.t * 2;
const [DOWN, HIP, HIGH, SIDE, FRONT, MIC, HEART, CHIN]: readonly number[][] = [[0.24, -0.85, 0.25, 0, 0.5], [0.24, -0.62, 0.10, -0.5, 1.15], [0.34, 0.92, 0.12, 0, 0.2], [0.92, 0.10, 0.20, 0, 0.2], [0.12, 0.12, 0.92, 0, 0.3], [-0.16, 0.24, 0.50, 0.6, 1.0], [-0.12, -0.18, 0.40, 0.3, 0.9], [0.02, 0.30, 0.42, 0.9, 0.9]];
/** Two bars of a routine, a pose per beat: what the left arm does, and the right. */
const STEPS: readonly (readonly [readonly number[], readonly number[]])[] = [[HIGH, HIP], [HIP, HIGH], [HIGH, HIP], [HIGH, HIGH], [SIDE, HEART], [HEART, SIDE], [CHIN, CHIN], [HIGH, HIGH]];

/** Feet and hips of a dance: a step to each side, knees that give on every beat, a hop at the end of a phrase, and once in four bars all the way round. */
function groove(c: Actor, P: Pose, b: number, k: number): void {
  const half = mod(b, 1), dip = abs(cos(b * PI)), side = sin(b * PI * 0.5 + 0.4), bar = mod(b, 16), turning = bar >= 14 && bar < 15; up(c, P, 0.02, (0.16 + 0.22 * dip) * k, side * k, 0.35 * k);
  for (let i = 0; i < 2; i++) { const lift = max(0, (i ? -1 : 1) * -side) * (1 - dip) * k; foot(c, P, 2 + i, 0.05 * lift, 0.13 * lift, 1.0 * lift, 0.35 * k); }
  P[SQ] = 0.03 * (0.5 - dip) * k; P[LIFT] = 0.05 * c.s * max(0, 1 - dip * 1.6) * k; if (turning) { c.spin[1] = TAU * ramp(half, 0, 0.96); P[LIFT] += 0.10 * c.s * sin(half * PI); }
  P[ER] = 0.16 * side * k; P[EP] = 0.06 * (dip - 0.5) * k; P[TW] = -0.9 * side; P[TS] = -0.7 * side; P[WAVE] = 0.12;
}
const arms = (c: Actor, P: Pose, b: number): void => { const n = floor(mod(b, 8)), was = (n + 7) % 8, k = smooth(min(1, mod(b, 1) * 2.6)); for (let i = 0; i < 2; i++) pass(c, P, i, k, STEPS[was][i], STEPS[n][i]); };

export function dance(c: Actor, P: Pose): void {
  const f = c.face, b = beatOf(c); groove(c, P, b, 1); arms(c, P, b); f[HAPPY] = 0.9; f[JAW] = 0.22 * max(0, sin(b * PI)); f[PUPIL] = 0.8; f[BLINK] = mod(b, 8) >= 7 ? 1 : 0; c.attention = 0.4;
}

/** Sings: the mouth does what the song does (`voice`), one hand at the microphone or thrown out to the hall, and the feet cannot keep still. */
export function sing(c: Actor, P: Pose): void {
  const f = c.face, b = beatOf(c), v = c.in.voice, open = v?.open ?? 0, on = c.in.voice !== undefined && open > 0.02, bar = mod(b, 32); groove(c, P, b, bar < 16 ? 0.62 : 1);
  if (bar < 16) { const k = smooth(clamp01(mod(b, 8) < 4 ? mod(b, 8) * 1.4 : (8 - mod(b, 8)) * 1.4)); pass(c, P, 0, k, [0.30, -0.72, 0.30, 0, 0.6], mod(b, 16) < 8 ? [0.62, 0.42, 0.62, -0.3, 0.3] : [0.50, 0.85, 0.20, 0, 0.2]); arm(c, P, 1, MIC[0], MIC[1], MIC[2], MIC[3], MIC[4]); } else arms(c, P, b);
  P[EP] -= 0.10 * open; P[NECK] = 0.02; f[JAW] = 0.10 * (on ? 1 : 0) + 0.52 * open; f[HAPPY] = lerp(0.85, 0.55, open) + 0.25 * (v?.wide ?? 0); f[PUPIL] = 0.82; f[BLINK] = on && mod(b, 16) > 12 && mod(b, 16) < 14.5 ? 1 : 0; c.attention = 0.35;
}

/** Talks: hands go along with it, and now and then it waits for an answer. Those who sit on the floor hold what they talk to up in one paw (the pale one and its ring). */
export function talk(c: Actor, P: Pose): void {
  const f = c.face, t = mod(c.time, 7.6), other = ramp(t, 4.0, 4.3) * (1 - ramp(t, 7.0, 7.4)), word = max(0, sin(c.time * 11) * sin(c.time * 4.3 + 1)) * (1 - hump(t, 3.5, 3.7, 4.2, 4.4)), n = 0.5 + 0.5 * c.drifty(1.7, 2);
  if (isTall(c)) { up(c, P, 0.04, 0.06, 0.6 * c.drifty(0.7, 3)); arm(c, P, 0, 0.36, -0.28 + 0.30 * n, 0.52, -0.6, 0.5); arm(c, P, 1, 0.34, -0.42 + 0.22 * word, 0.44, -0.6, 0.5); P[EW] = 0.25 * c.drifty(0.5, 5); }
  else {
    sitUp(c, P, 0.52, -0.10); P[BR] = 0.05 * (1 - 2 * other); const s = c.s; c.toHead(P, 0, 0.05 * s, (-0.33 + 0.02 * n) * s, (0.60 + 0.02 * word) * s, -0.2, -0.2, 0, 0.5); c.toHead(P, 1, (0.02 + 0.05 * n) * s, (-0.30 + 0.05 * n) * s, 0.58 * s, 0.3 + 0.4 * n, 0.6, 0.3, 0.7); // one holds it, the other strokes it
    layTail(P, c.tailSide, 2.2); P[EP] = 0.20; P[EW] = lerp(0.24, -0.22, other); P[NECK] = 0.12;
  }
  P[ER] = lerp(0.24, -0.24, other); f[JAW] = 0.34 * word; f[WIDE_EYED] = 0.7 * (1 - other); f[ANGRY] = 0.45 * other; f[SLEEPY] = 0.25 * other; f[HAPPY] = 0.15 * (1 - other); f[PUPIL] = lerp(0.95, 0.35, other); P[EARL] = P[EARR] = 0.35 * other; P[DROOP] = 0.25 * (1 - other); c.attention = 0.25;
}

/** Announces something. */
export function shout(c: Actor, P: Pose): void {
  const f = c.face, t = mod(c.t, 6), out = smooth(ramp(t, 0.2, 1.1)) * (1 - ramp(t, 4.6, 5.4)), loud = hump(t, 0.4, 0.9, 4.0, 4.5), tremble = 0.5 + 0.5 * sin(c.time * 17); up(c, P, -0.10 * out, 0.03, 0.4 * out, 0.4);
  pass(c, P, 0, out, HIP, [0.78, 0.62 + 0.04 * sin(t * 3), 0.30, -0.2, 0.2]); pass(c, P, 1, ramp(t, 1.6, 2.4) * out, HIP, [0.86, 0.30, 0.34, -0.2, 0.2]); P[EP] = -0.16 * out; P[EW] = 0.40 * sin(t * 1.05) * out; f[JAW] = (0.38 + 0.12 * tremble) * loud; f[HAPPY] = 0.5; f[BLINK] = hump(t, 1.4, 1.6, 2.2, 2.5); f[PUPIL] = 0.6; c.attention = 0.3;
}

/** That way! */
export function point(c: Actor, P: Pose): void {
  const jab = hump(mod(c.t, 1.6), 0, 0.12, 0.3, 0.6), k = ramp(c.t, 0, 0.3); up(c, P, 0.06 + 0.04 * jab, 0.06, -0.3, 0.2); pass(c, P, 0, k, DOWN, [0.10, 0.10 + 0.05 * jab, 0.94 + 0.05 * jab, 0, 0.2]); akimbo(c, P, 1); P[EP] = -0.02; c.face[JAW] = 0.20 * jab; c.face[ANGRY] = 0.2; c.face[PUPIL] = 0.5;
}

/** Bows, with one hand on the heart. */
export function bow(c: Actor, P: Pose): void {
  const t = mod(c.t, 5), k = smooth(ramp(t, 0.3, 1.0)) * (1 - smooth(ramp(t, 2.2, 3.0))); up(c, P, 0.72 * k, 0.10 * k, 0, 0.1); pass(c, P, 0, k, DOWN, HEART); pass(c, P, 1, k, DOWN, [0.62, -0.42, -0.30, 0, 0.3]); P[EP] = 0.34 * k; c.face[BLINK] = k > 0.4 ? 1 : 0; c.face[HAPPY] = 0.7; c.attention = 1 - k; P[TP] += 0.4 * k;
}

/** Two fingers to the brim, a small nod, and the look of somebody who does not say much. */
export function tiphat(c: Actor, P: Pose): void {
  const f = c.face, t = mod(c.t, 5.4), k = smooth(ramp(t, 0.5, 0.95)) * (1 - smooth(ramp(t, 2.3, 2.9))), nod = hump(t, 1.0, 1.3, 1.6, 2.1), chew = 0.5 + 0.5 * sin(c.time * 5); up(c, P, -0.02, 0.05, 0.55, 0.55); akimbo(c, P, 1); akimbo(c, P, 0);
  c.blend(P, k, (_c, Q) => { Q[EP] = 0.10 + 0.20 * nod; Q[ER] = -0.10; const s = c.s, H = c.rig.anatomy.headK; c.toHead(Q, 0, 0.37 * H * s, 0.16 * H * s, 0.26 * H * s, -1.0, -0.7, -0.3, 0.9); }); P[EP] += 0.02; P[ER] += 0.06; f[SLEEPY] = 0.30 + 0.25 * nod; f[PUPIL] = 0.45; f[JAW] = 0.04 * chew * (1 - k); f[HAPPY] = 0.25 * k; P[TP] = isTall(c) ? 1.1 : 0.8; P[TC] = 1.0;
}

/** Sits (or stands, on two legs) and eats what it holds: bread, fish, an ice cream. */
export function eat(c: Actor, P: Pose): void {
  const f = c.face, t = mod(c.time, 4.2), bite = hump(t, 0.1, 0.3, 0.4, 0.55) + hump(t, 0.9, 1.1, 1.2, 1.35), chew = ramp(t, 1.4, 1.7) * (1 - ramp(t, 3.7, 4.0)), w = sin(c.time * 13); if (isTall(c)) up(c, P, 0.02, 0.04, 0.3 * c.drifty(0.5, 1)); else { sitUp(c, P, 0.34); layTail(P, c.tailSide, 2.3); }
  const s = c.s, H = c.rig.anatomy.headK, off = 0.10 * chew; for (let i = 0; i < 2; i++) c.toHead(P, i, 0.085 * H * s, (-0.21 - off) * H * s, (0.38 + 0.05 * chew) * H * s, -0.15, 0.1, 0, 0.65); P[EP] = 0.10 + 0.10 * bite; P[ER] = 0.05 * w * chew; f[JAW] = 0.40 * bite + 0.10 * chew * (0.5 + 0.5 * w); f[HAPPY] = 0.75 * chew; f[BLINK] = chew > 0.5 && t < 3.2 ? 1 : 0; f[TONGUE] = hump(t, 3.4, 3.5, 3.8, 3.95); f[PUPIL] = 0.8; c.attention = 0.4;
}

// ------------------------------------------------------------------------------------------------- ghosts

/** Hangs in the air with arms spread, robes and feet trailing. */
export function float(c: Actor, P: Pose): void {
  const { s, u } = c, f = c.face, b = sin(c.time * 1.3), w = c.drifty(0.7, 3); up(c, P, 0.10 + 0.04 * b, 0, 0.5 * w); P[LIFT] = 0.42 * s + 0.09 * s * b;
  for (let i = 0; i < 2; i++) { arm(c, P, i, 0.86, 0.12 + 0.12 * b, 0.42, 0.7 + 0.25 * sin(c.time * 1.9 + i), 0.3); c.hang(P, 2 + i, 0.02 * s, (0.12 + 0.05 * sin(c.time * 1.7 + i * 1.4)) * u, -0.56 * u, 1.9, 2.3, 0, 0.2); }
  P[EP] = 0.06; P[EW] = 0.20 * w; P[ER] = 0.08 * c.drifty(0.5, 1); P[TP] = 0.5; P[TC] = 0.5; P[WAVE] = 0.25; f[JAW] = 0.10 + 0.16 * hump(mod(c.time, 6), 2, 2.6, 3.6, 4.2); f[PUPIL] = 0.42; f[ANGRY] = 0.1;
}
/** Comes down on somebody, or thinks so: stretched out, cape behind, claws ahead. */
export function swoop(c: Actor, P: Pose): void {
  const { s, u } = c, f = c.face, b = sin(c.time * 5); P[BP] = -0.74 + 0.05 * b; P[FLEX] = -0.05; P[LIFT] = 0.30 * s + 0.05 * s * b; P[BR] = 0.30 * c.steer; P[NECK] = -0.10; P[EP] = 0.02;
  for (let i = 0; i < 2; i++) { arm(c, P, i, 0.62, 0.72, 0.40, 0.8 + 0.2 * sin(c.time * 7 + i * 2), 0.5); c.hang(P, 2 + i, 0.02 * s, (0.10 + 0.05 * sin(c.time * 4 + i)) * u, -0.58 * u, 2.3, 2.6, 0, 0.1); } P[TP] = 0.2; P[WAVE] = 0.35; P[EARL] = P[EARR] = 0.4; f[JAW] = 0.42; f[ANGRY] = 0.5; f[PUPIL] = 0.25;
}
/** Out of the casket: flat on the back with crossed arms, stiff as a board up to the vertical, a yawn, and then the arms and the cape open. `at` = the bottom of the casket. Goes on as `float`. */
export function rise(c: Actor, P: Pose): void {
  const f = c.face, t = c.t, k = smooth(ramp(t, 0.8, 3.4)), open = smooth(ramp(t, 4.3, 5.3)), yawn = hump(t, 3.2, 3.6, 4.1, 4.5), shake = 1 - ramp(t, 3.4, 3.7); up(c, P, 0.02, 0.02); c.spin[0] = -(1 - k) * 1.42; P[LIFT] = (-0.42 * (1 - k) + 0.02 * k) * c.s + 0.004 * c.s * shake * k * sin(c.time * 40);
  for (let i = 0; i < 2; i++) arm(c, P, i, -0.30, -0.05 + 0.04 * i, 0.34 + 0.10 * i, 0.8, 0.6); P[TP] = 0.2; P[TC] = 0; c.blend(P, open, float); f[BLINK] = max(1 - ramp(t, 2.6, 2.9), yawn); f[JAW] = max(0.85 * yawn, f[JAW] * open); f[TONGUE] = 0.5 * yawn; f[PUPIL] = 0.45; c.attention = open; c.earsFree = k;
}

// ------------------------------------------------------------------------------------------------- odd jobs

/** For those with a fish's tail: one long wave from the shoulders to the fin, arms along the body, a stroke now and then. */
export function swim(c: Actor, P: Pose): void {
  const { s } = c, f = c.face, w = c.time * lerp(2.6, 7, clamp01(c.sp * 1.4)), pull = hump(mod(c.time, 3.4), 0.2, 0.7, 1.1, 1.8), a = 0.10 + 0.05 * clamp01(c.sp);
  P[BP] = -0.28 * (1 - clamp01(c.sp * 2)) + a * sin(w); P[FLEX] = 0.16 * sin(w - 0.9); P[LIFT] = 0.48 * s + 0.05 * s * sin(w + 1.2); P[BEND] = 0.10 * c.drifty(0.8, 3) - 0.3 * c.steer; P[BR] = 0.2 * c.steer + 0.05 * c.drifty(0.6, 1); P[TP] = -0.10 + 0.55 * sin(w - 1.7); P[TC] = 0.9 * sin(w - 2.5); P[TT] = 1.1 * sin(w - 3.3); P[TW] = 0.5 * c.drifty(0.5, 6);
  for (let i = 0; i < 2; i++) pass(c, P, i, pull, [0.30, -0.72, 0.30, 0, 0.5], [0.62, 0.52, 0.42, 0, 0.3]); c.hind(P, 0, 0, 0); P[NECK] = -0.10; P[EP] = 0.05 * sin(w); P[EW] = 0.25 * c.drifty(0.5, 2); f[HAPPY] = 0.35; f[PUPIL] = 0.75; f[JAW] = 0.06 * pull;
}

/** Caught by the ice in the middle of a good wash: sitting like a sack, one hind leg straight up, tongue out, and an expression of bliss. Nothing here moves. */
export function frozen(c: Actor, P: Pose): void {
  const { s } = c, f = c.face; P[BP] = -1.10; P[FLEX] = 0.34; P[BR] = -0.10; P[BEND] = -0.12; c.seatAt(P, 0.80 * c.seat, -0.20 * s); paw(c, P, 2, 0.50, 0.86, 0.12, -2.45, -1.75, 0.55, 0, 0.75); paw(c, P, 3, 0.36, 0.09, 0.30, -1.2, -0.3, 0.5, 0, 0.6);
  c.hang(P, 0, 0.16 * s, -0.40 * s, 0.10 * s, 0.9, 0.6, 0, 0.7); c.hang(P, 1, 0.20 * s, -0.20 * s, -0.34 * s, 2.2, 1.6, 0, 0.7); P[NECK] = -0.05; P[EW] = 0.42; P[ER] = -0.40; P[EP] = -0.05; P[TP] = 0.7; P[TC] = 0.4; P[TT] = 0.4; P[TW] = 0.6; P[EARL] = 0.6; P[DROOP] = 0.1;
  f[TONGUE] = 1; f[JAW] = 0.34; f[SLEEPY] = 0.35; f[HAPPY] = 0.1; f[PUPIL] = 0.95; f[GAZE_X] = 0.9; f[GAZE_Y] = 0.7; c.attention = 0; c.earsFree = 0; c.moody = 0;
}

/** High noon. The hands stay where one can see them; it is the tail one has to watch. */
export function whip(c: Actor, P: Pose): void {
  const f = c.face, t = mod(c.t, 3.2), wind = ramp(t, 1.2, 1.9) * (1 - ramp(t, 2.0, 2.08)), crack = hump(t, 2.0, 2.08, 2.2, 2.6); up(c, P, 0.05 - 0.10 * wind + 0.12 * crack, 0.10 + 0.12 * crack, 0.3, 0.9); for (let i = 0; i < 2; i++) arm(c, P, i, 0.52, -0.62, 0.26, -0.7 + 0.12 * sin(c.time * 9 + i * 2) * (1 - crack), 0.8);
  P[TP] = 1.5 + 1.5 * wind + 0.7 * crack; P[TC] = 0.4 + 1.5 * wind - 1.4 * crack; P[TT] = 0.3 * sin(c.time * 3) + 2.2 * wind - 1.6 * crack; P[TW] = 1.6 * crack - 0.7 * wind; P[TS] = 0.9 * wind - 1.2 * crack; f[SLEEPY] = 0.45 * (1 - crack); f[ANGRY] = 0.35 + 0.4 * crack; f[PUPIL] = 0.25; P[EP] = 0.05;
}

/** Hands of somebody with more balls than hands; starkit.ts throws the balls. */
export function juggle(c: Actor, P: Pose): void {
  const f = c.face, w = c.time * 6.2; up(c, P, -0.04, 0.10 + 0.06 * sin(w * 2), 0.35 * sin(w * 0.5), 0.3); for (let i = 0; i < 2; i++) { const q = w + (i ? PI : 0); arm(c, P, i, 0.30 + 0.16 * cos(q), -0.26 + 0.20 * sin(q), 0.55, -0.9, 0.5); } P[EP] = -0.26; P[ER] = 0.10 * sin(w * 0.5); P[EW] = 0.12 * sin(w); f[HAPPY] = 0.3; f[PUPIL] = 0.7; f[TONGUE] = 0.5; f[JAW] = 0.10; f[GAZE_Y] = 0.8; c.attention = 0;
}

/** On a pole, arms out, head on the chest. Now and then the head comes up and looks at somebody. A real one would not do that. */
export function hang(c: Actor, P: Pose): void {
  const f = c.face, t = mod(c.time, 11), wake = smooth(ramp(t, 6.2, 6.5)) * (1 - smooth(ramp(t, 9.4, 9.8))), wind = c.drifty(1.1, 2); up(c, P, 0.02, 0, 0.18 * wind); for (let i = 0; i < 2; i++) arm(c, P, i, 0.97, 0.10 + 0.03 * wind * (i ? -1 : 1), 0.04, 1.2, 0.1); foot(c, P, 2, 0, 0.03, 0.5); foot(c, P, 3, 0.03, 0.02, 0.4);
  P[LIFT] = 0.10 * c.s; P[EP] = lerp(0.52, 0.02, wake); P[ER] = lerp(0.30 + 0.05 * wind, 0.10, wake); P[NECK] = 0.20 * (1 - wake); P[TP] = 0.1; P[TC] = 0; P[TW] = P[TS] = 0; P[LIMP] = 0.8; f[BLINK] = 0; f[PUPIL] = lerp(0.15, 0.75, wake); f[WIDE_EYED] = 0.6; f[HAPPY] = 0; c.attention = wake; c.earsFree = wake;
}

/** The robot. Every move stops dead. */
const POSES: readonly (readonly [number, number, number, number, number])[] = [[0, 0, 0, 1, -1], [1, 0, 0.5, -1, 1], [-1, 1, 0.5, 1, 1], [0, 1, 0, -1, -1], [1, 1, -0.5, 1, -1], [-1, 0, -0.5, -1, 1]];
export function robot(c: Actor, P: Pose): void {
  const b = beatOf(c), n = floor(b), k = smooth(min(1, mod(b, 1) * 4)), A = POSES[mod(n - 1, 6)], B = POSES[mod(n, 6)], m = (i: number): number => lerp(A[i], B[i], k), f = c.face; up(c, P, 0, 0.12 * abs(sin(b * PI)), 0, 0.3); P[BW] = 0.35 * m(0); P[BZ] += 0; P[EW] = -0.55 * m(0); P[ER] = 0.12 * m(2);
  for (let i = 0; i < 2; i++) { const h = m(3 + i); arm(c, P, i, 0.42, 0.45 * h - 0.10, 0.62 - 0.3 * abs(h), i ? 0.4 : -0.4, 0.9); } P[TP] = isTall(c) ? 1.7 : 1.3; P[TC] = 0; P[TW] = 0.8 * m(1); P[WAVE] = 0; f[PUPIL] = 0.5; f[JAW] = 0.16 * (mod(n, 4) === 3 ? 1 : 0); c.earsFree = 0; c.attention = 0.2;
}

/** The poses of the roster, for those who would rather stand: hello, hurray, oh no. */
export function greet(c: Actor, P: Pose): void { const k = ramp(c.t, 0, 0.35), w = sin(c.t * 11), f = c.face; up(c, P, -0.02, 0.05, 0.3, 0.1); pass(c, P, 0, k, DOWN, [0.44 + 0.16 * w, 0.84, 0.18, 0, 0.3]); rest(c, P, 1); P[ER] = -0.10; f[HAPPY] = 0.85; f[JAW] = 0.24 * hump(mod(c.t, 2.4), 0.1, 0.2, 0.6, 0.8); f[PUPIL] = 0.8; }
export function mope(c: Actor, P: Pose): void { const k = ramp(c.t, 0.1, 0.8), b = sin(c.time * 1.5); up(c, P, 0.30 * k, 0.12 * k); rest(c, P, 0, 0.10); rest(c, P, 1, 0.10); P[EP] = 0.42 * k; P[NECK] = 0.25 * k; P[SQ] = 0.01 * b; P[TP] = 0.2; P[TC] = 0.3; P[EARL] = P[EARR] = 0.5 * k; P[DROOP] = 0.5 * k; c.face[SLEEPY] = 0.5; c.face[ANGRY] = -0.6; }
/** Sits on an edge, a chair, a box: hips at `at`, legs down in front. */
export function perch(c: Actor, P: Pose): void {
  const { s } = c, b = sin(c.time * 1.8), k = c.drifty(0.8, 2); for (let i = 0; i < CHANNELS; i++) P[i] = 0; P[BP] = -1.42 + 0.01 * b; P[FLEX] = 0.12; c.seatAt(P, 0.16 * s, -0.10 * s); for (let i = 0; i < 2; i++) { const kick = 0.05 * sin(c.time * 2.2 + i * 2.6); paw(c, P, 2 + i, 0.115, -0.22, 0.42 + kick, 0.1 - kick * 2, 0, 0.08, 0, 0.15); arm(c, P, i, 0.18, -0.52, 0.48, 0.1, 0.4); }
  P[NECK] = 0.04; P[EW] = 0.25 * k; P[ER] = 0.08 * c.drifty(0.5, 4); P[TP] = 1.0; P[TC] = 0.4; P[TW] = 0.6; P[WAVE] = 0.08; P[TT] = 0.3; c.face[PUPIL] = 0.66;
}
