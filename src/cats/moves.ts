// Everything that happens off the ground, and everything that happens to a cat against its will.
import { damp } from '../core/math.ts';
import { TAU, clamp, clamp01, crest, easeOut, hump, lerp, ramp, spring, type Actor } from './actor.ts';
import { ANGRY, BLINK, CLAWS, GAZE_X, GAZE_Y, HAPPY, JAW, PUPIL, SLEEPY, TONGUE, WIDE_EYED } from './actor.ts';
import { layTail, loaf, sitUp } from './acts.ts';
import { BEND, BLADES, BP, BR, BW, BX, BY, BZ, DROOP, EARL, EARR, EP, ER, EW, FLEX, FLUFF, FOOT, HR, HW, LEG, LEGS, LEN, LIFT, LIMP, NECK, SQ, TC, TP, TS, TT, TW, TWIST, WAVE, WIDE, X, Y, YAW, Z, type Pose } from './pose.ts';

const tail = (P: Pose, up: number, curl: number, tip: number, left = 0, side = 0, wave = 0): void => { P[TP] = up; P[TC] = curl; P[TT] = tip; P[TW] = left; P[TS] = side; P[WAVE] = wave; };
const ears = (P: Pose, back: number, droop = 0): void => { P[EARL] = P[EARR] = back; P[DROOP] = droop; };

// ------------------------------------------------------------------------------------------------ in the air

/** A leap in three pictures: the long stretch going up, the tuck on top, the reach for the ground. A long fall ends in panic. */
export function leap(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, up = c.up, rise = ramp(up, 1, 17), fall = ramp(-up, 2, 24), tuck = 1 - rise - fall, k = c.tailSide, flail = ramp(c.in.airTime, 0.95, 1.4), tread = fall * ramp(c.in.airTime, 0.35, 0.8), h = c.time * 2.3;
  P[BP] = -0.30 * rise + 0.02 * tuck + 0.10 * fall; P[FLEX] = -0.32 * rise + 0.95 * tuck + 0.10 * fall; P[LEN] = 0.13 * rise - 0.05 * tuck + 0.05 * fall; P[SQ] = 0; P[BY] = u * (0.02 * rise + 0.05 * tuck); P[BZ] = 0.03 * s * rise;
  for (let i = 0; i < 4; i++) {
    const lead = (i % 2 ? -1 : 1) * k * 0.06 * u;
    if (i < 2) c.paw(P, i, 0.01 * s, u * (0.43 * rise + 0.40 * tuck - 0.06 * fall) + lead * rise, u * (0.76 * rise + 0.02 * tuck + 0.44 * fall) + lead, 0.10 * rise + 1.75 * tuck - 0.30 * fall, 0.35 * rise + 2.0 * tuck - 0.40 * fall, 0, 0, 0.15 * tuck);
    else c.paw(P, i, s * (0.02 * rise + 0.05 * tuck), u * (0.03 * rise + 0.36 * tuck + 0.17 * fall) - lead * 0.6 * rise, u * (-0.80 * rise + 0.34 * tuck - 0.20 * fall) + lead, 1.25 * rise + 0.25 * tuck + 0.75 * fall, 1.65 * rise + 0.40 * tuck + 1.05 * fall, 0, 0, 0.10 + 0.25 * tuck);
  }
  P[NECK] = 0.16 * rise + 0.05 * fall; P[EP] = -0.22 * rise + 0.04 * tuck + 0.26 * fall; P[EW] = -0.25 * c.steer; tail(P, 0.10 * rise + 0.65 * tuck + 0.75 * fall, 0.15 * rise + 0.4 * tuck + 0.25 * fall, 0.2, k * (0.25 + 0.2 * tuck + 0.45 * fall) + 0.5 * c.steer, -0.3 * k, 0.10);
  P[BR] = 0.16 * c.steer; P[BEND] = -0.25 * c.steer; ears(P, 0.50 * rise + 0.12 * tuck + 0.18 * fall, 0.1 * fall);
  f[PUPIL] = 0.72 + 0.1 * fall; f[JAW] = 0.22 * rise * (1 - ramp(c.t, 0.12, 0.3)); f[ANGRY] = 0.25 * rise; f[WIDE_EYED] = 0.25 * fall;
  if (tread > 0.01) { // the longer it takes, the harder the paws feel for the ground, and the tail steers
    for (let i = 0; i < 4; i++) { const a = h + (i % 2 ? 0.5 : 0) + (i < 2 ? 0 : 0.3); P[LEGS + i * LEG + Z] += 0.13 * u * tread * crest(a, 0); P[LEGS + i * LEG + Y] += 0.07 * u * tread * (1 + crest(a, 0.25)); P[LEGS + i * LEG + FOOT] += 0.3 * tread * crest(a, 0.3); }
    P[TW] += 0.45 * tread * crest(h, 0.1); P[TP] += 0.30 * tread * crest(h, 0.35); P[BR] += 0.07 * tread * c.drifty(5, 1); P[HW] += 0.08 * tread * crest(h, 0.2); P[EARL] += 0.12 * tread * c.drifty(19, 2); P[EARR] += 0.12 * tread * c.drifty(19, 4);
  }
  if (c.came === 'wallrun' && c.t < 0.4) { // kicked off the wall: the legs on that side are still pushing
    const w = 1 - ramp(c.t, 0.10, 0.4), side = c.wall < 0 ? 1 : -1; P[BR] -= side * 0.35 * w; P[TWIST] += side * 0.45 * w; P[BEND] -= side * 0.35 * w; P[TW] += side * 0.6 * w;
    for (let i = side > 0 ? 0 : 1; i < 4; i += 2) { P[LEGS + i * LEG + X] += side * 0.26 * s * w; P[LEGS + i * LEG + Y] -= 0.16 * u * w * (i > 1 ? 0.4 : 1); }
  }
  if (flail > 0) c.blend(P, flail, paddle);
}

/** Running on nothing at all. */
export function paddle(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, h = c.time * 3.1;
  P[BP] = 0.05 * crest(h, 0); P[FLEX] = 0.1 + 0.2 * crest(h, 0.2); P[LEN] = 0; P[BR] = 0.14 * c.drifty(6, 1); P[BW] = 0.10 * c.drifty(5, 2);
  for (let i = 0; i < 4; i++) { const a = h + (i < 2 ? 0 : 0.25) + (i % 2 ? 0.5 : 0); c.paw(P, i, 0.08 * s, u * (0.16 + 0.16 * crest(a, 0.25)), u * 0.42 * crest(a, 0), 0.5 + 0.8 * crest(a, 0.35), 0.6 + 0.9 * crest(a, 0.35), 0.1, 0, 0.35); }
  P[EP] = 0.05; P[EW] = 0.2 * c.drifty(7, 4); P[ER] = 0.15 * c.drifty(6, 6); tail(P, 0.6 + 0.55 * crest(h, 0), 0.3, 0.2, 0.75 * crest(h, 0.25), 0, 0.1); P[FLUFF] = 0.7; ears(P, 0.6);
  f[WIDE_EYED] = 1; f[PUPIL] = 0.25; f[JAW] = 0.55; f[ANGRY] = -0.8; f[CLAWS] = 1;
}

const flap = (t: number, i: number): number => Math.sin(t * 31 + i * 1.9);
/** The flying squirrel: a pancake with paws, all four of them as far out as they go, and every bean turned to the driver behind, like a cat on a window pane. */
export function glide(c: Actor, P: Pose): void {
  const { u, s, steer } = c, f = c.face, T = c.time, open = 0.3 + 0.7 * spring(c.t / 0.30), bob = c.drifty(3.1, 1);
  P[BP] = -0.36 * open + 0.05 * bob; P[FLEX] = -0.16; P[BR] = 0.12 * steer + 0.05 * c.drifty(2.3, 5); P[BW] = 0; P[BY] = 0.04 * s * bob; P[SQ] = -0.32 * open + 0.014 * flap(T, 0); P[WIDE] = 0.30 * open + 0.022 * flap(T, 1.2); P[LEN] = 0.02 * open; P[BEND] = -0.22 * steer; P[HR] = 0.05 * flap(T, 2);
  for (let i = 0; i < 4; i++) { // limbs spread wide and lifted by the wind, trembling
    const front = i < 2, side = i % 2 ? -1 : 1, bank = side * steer; c.hang(P, i, (front ? 0.60 : 0.58) * u * open + 0.03 * s, ((front ? -0.04 : 0.02) + 0.045 * flap(T, i)) * u * open - 0.05 * u * bank, (front ? 0.20 : -0.40) * u * open + 0.04 * u * bank, front ? -0.05 : 0.10, (front ? -0.20 : 0) + 0.14 * flap(T, i + 3), (front ? 1.75 : 1.95) * open, front ? 0.30 : -0.35);
    P[LEGS + i * LEG + YAW] += side * 1.25 * open; // toes outward, soles to the rear
  }
  P[NECK] = 0.10; P[EP] = 0.02; P[EW] = -0.35 * steer; P[ER] = 0.10 * steer; tail(P, 0.30 + 0.08 * bob, 0.35, 0.35, 0.95 * steer + 0.32 * c.tailSide * (1 - Math.abs(steer)), 0.45 * steer, 0.14); P[FLUFF] = 0.55; ears(P, 0.32 + 0.06 * flap(T, 5), 0.35);
  f[PUPIL] = 0.85; f[WIDE_EYED] = 0.35; f[HAPPY] = 0.2; f[JAW] = 0.13 + 0.05 * flap(T, 6); f[TONGUE] = 0.35; f[GAZE_Y] = -0.4;
}

/** Tricks, 0..3. All of them end where they began: paws down, nose first. */
export function trick(c: Actor, P: Pose): void {
  const k = clamp01(c.in.trick), id = c.in.trickId & 3, { s } = c, f = c.face, turn = TAU * (k - 0.105 * Math.sin(k * TAU)), in_ = hump(k, 0, 0.22, 0.72, 1), way = c.way;
  leap(c, P);
  if (id === 0) { // front flip in a tight tuck
    c.blend(P, in_, tucked); c.spin[0] = turn; P[LIFT] = 0.10 * s * in_;
  } else if (id === 1) { // corkscrew, long and thin
    c.blend(P, in_, arrow); c.spin[2] = turn * way; P[LEN] += 0.10 * in_;
  } else if (id === 2) { // flat spin, paws out, tail trailing
    c.blend(P, in_, star); c.spin[1] = -turn * way; P[TW] = way * 0.9 * in_; P[TS] = way * 0.7 * in_; f[HAPPY] = 0.7;
  } else if (c.turn % 2 === 0) { // absolute calm: a loaf in mid-air
    c.blend(P, in_, hover); f[SLEEPY] = 0.55 * in_; f[HAPPY] = 0.8 * in_; f[BLINK] = in_; P[LIFT] = 0.16 * s * in_; c.spin[2] = 0.10 * Math.sin(k * TAU);
  } else { // no hurry: a paw needs washing
    c.blend(P, in_, wash); f[HAPPY] = 0.9 * in_; f[BLINK] = in_; f[TONGUE] = 1; f[JAW] = 0.22 * in_; P[LIFT] = 0.12 * s * in_;
  }
  if (id < 3) { f[PUPIL] = 0.9; f[ANGRY] = 0; f[JAW] = 0.18 * in_; }
  c.attention = c.moody = 0;
}
function tucked(c: Actor, P: Pose): void {
  const { u, s } = c; P[BP] = 0; P[FLEX] = 1.25; P[LEN] = -0.08; P[BY] = 0.02 * u; P[BEND] = 0; P[BR] = 0; c.front(P, 0, 0.34 * u, -0.10 * u, 1.9, 2.1, 0, 0, 0.2); c.hind(P, 0.03 * s, 0.36 * u, 0.46 * u, 0.10, 0.35, 0, 0, 0.3); P[NECK] = 0.10; P[EP] = 0.75; tail(P, -0.9, -0.9, -0.3); ears(P, 0.6);
}
function arrow(c: Actor, P: Pose): void {
  const { u, s } = c; P[BP] = -0.05; P[FLEX] = -0.20; P[BEND] = 0; P[BR] = 0; for (let i = 0; i < 2; i++) { c.hang(P, i, -0.05 * s, -0.10 * u, 0.55 * u, -0.9, -0.5); c.hang(P, i + 2, -0.06 * s, -0.16 * u, -0.62 * u, 1.5, 1.8); } P[NECK] = 0.18; P[EP] = -0.04; tail(P, 0.05, 0.1, 0); ears(P, 0.8);
}
function star(c: Actor, P: Pose): void {
  const { u, s } = c; P[BP] = 0; P[FLEX] = 0.10; P[BEND] = 0; P[BR] = 0; P[SQ] = -0.08; for (let i = 0; i < 4; i++) c.hang(P, i, 0.36 * u + 0.03 * s, -0.16 * u, (i < 2 ? 0.34 : -0.32) * u, i < 2 ? -0.4 : 0.6, i < 2 ? -0.4 : 0.8, 0.75, i < 2 ? 0.4 : -0.3); P[NECK] = -0.12; P[EP] = -0.10; ears(P, 0.45, 0.3); P[TP] = 0.25; P[TC] = 0.3;
}
/** The loaf keeps its height, and folds its front paws right into the chest: in the air there is no floor to hide them. */
function hover(c: Actor, P: Pose): void { loaf(c, P); lift(P, 0.05 * c.u - P[BY]); for (let i = 0; i < 2; i++) { P[LEGS + i * LEG + Y] += 0.085 * c.s; P[LEGS + i * LEG + Z] += 0.05 * c.s; } ears(P, 0.05); }
function wash(c: Actor, P: Pose): void {
  sitUp(c, P, 0.30); const y = P[BY], k = Math.sin(clamp01(c.in.trick) * TAU * 1.5); P[EW] = 0.30; P[EP] = 0.22 + 0.16 * k; P[ER] = 0.14; c.toHead(P, 0, -0.01 * c.s, (-0.17 - 0.03 * k) * c.s, 0.30 * c.s, 0.3, 0.6, 0, 0.5); lift(P, 0.02 * c.u - y);
}
/** Raises trunk and paws together. */
function lift(P: Pose, y: number): void { P[BY] += y; for (let i = 0; i < 4; i++) P[LEGS + i * LEG + Y] += y; }

// ------------------------------------------------------------------------------------------------ ledges

/**
 * Up and over, k = 0..1. The cat stands on imaginary ground that rises to the ledge (see `place` in anim.ts); the edge comes down past it from `edgeY` above and
 * `edgeZ` ahead. Front paws hook over the edge and stay there, hind legs scrabble at the wall, one heave, the belly goes over, and the hind paws follow.
 */
export function mantle(c: Actor, P: Pose): void {
  const k = c.in.mantle, { u, s, H, edgeY: ey, edgeZ: ez } = c, f = c.face, tall = ramp(ey, 0.45 * u, 1.15 * u), hang = (1 - ramp(k, 0.16, 0.52)) * tall, over = ramp(k, 0.52, 0.96), mid = 1 - hang - over, h = c.time * 7, legs = 1 - over;
  // the trunk: hanging below the edge, then with the chest on it, then where a cat has it
  P[BP] = -1.22 * hang + 0.30 * mid; P[BY] = hang * (ey - 0.74 * u - H) + mid * (Math.max(ey, 0) + 0.50 * u - H) - 0.10 * u * over * (1 - ramp(k, 0.9, 1)); P[BZ] = legs * (ez - s * lerp(0.46, 0.12, ramp(k, 0.30, 0.60))) - 0.10 * s * over * (1 - over); // first up, then in
  P[FLEX] = 0.05 * hang + 0.30 * mid + 0.75 * over * (1 - 0.5 * over); P[LEN] = 0.10 * hang; P[HR] = 0.13 * hang * crest(h, 0.1); P[HW] = 0.12 * hang * crest(h, 0.3); P[BLADES] = 0.5 * mid;
  const step = ramp(k, 0.66, 0.98), elbow = lerp(0.35, 0.65, mid) * (1 - over) + 0.85 * hump(k, 0.02, 0.16, 0.36, 0.56); // elbows out while the shoulders pass the paws
  for (let i = 0; i < 2; i++) { const l = c.rig.legs[i], lift = 0.10 * u * Math.sin(step * Math.PI) * (i ? 1 : 0.7); c.paw(P, i, 0.02 * s * (1 - step), ey + lift, lerp(ez + 0.13 * s - l.ball[2], 0.10 * u, step), lerp(-0.95 * hang - 0.25 * mid, 0, step) + 2 * lift, 1.6 * lift, 0, 0, elbow); }
  for (let i = 2; i < 4; i++) { // on the wall, then up and over it in one hop
    const l = c.rig.legs[i], p = h + (i === 2 ? 0 : 0.5), kick = crest(p, 0), off = Math.max(0, crest(p, 0.45)), wy = lerp(ey - 0.95 * u, ey - 0.62 * u, mid) + 0.17 * u * kick, wz = ez - 0.03 * s - 0.09 * u * off, hop = Math.sin(over * Math.PI);
    c.paw(P, i, 0.05 * s * legs + 0.05 * s * hop, legs * (wy - l.ball[1]) + over * 0.10 * u * (1 - over) + 0.28 * u * hop, legs * (wz - l.ball[2]) + over * lerp(0.42, 0.24, over) * u, -1.35 * legs * (1 - 0.5 * off) + 0.6 * hop, -1.35 * legs * (1 - 0.8 * off) + 0.8 * hop, 0.10, 0, 0.55 * legs + 0.3 * hop);
  }
  P[NECK] = -0.12 * hang + 0.05 * mid; P[EP] = -0.42 * hang - 0.10 * mid + 0.04 * over; tail(P, 0.25 * hang + 0.55 * mid + 0.75 * over, 0.45, 0.3, 0.35 * c.tailSide + 0.3 * hang * crest(h / 2, 0), 0, 0.12); ears(P, 0.55 * hang + 0.35 * mid + 0.15 * over);
  const heave = hump(k, 0.18, 0.35, 0.55, 0.8); f[ANGRY] = 0.45 * heave - 0.25 * hang; f[JAW] = 0.08 + 0.22 * heave; f[PUPIL] = 0.7; f[BLINK] = 0.55 * heave; f[TONGUE] = 0.35; f[GAZE_Y] = 0.4 * hang; f[CLAWS] = 1 - ramp(k, 0.75, 0.95); c.attention = 0.2;
}

/** The Purrfect vault: hands down, legs through, not a hair out of place. */
export function vault(c: Actor, P: Pose): void {
  const { u, s, edgeY: ey, edgeZ: ez, H } = c, f = c.face, k = clamp01(c.t / 0.15), arc = Math.sin(k * Math.PI), rear = 1 - ramp(k, 0.22, 0.72), held = hump(k, 0, 0.42, 0.58, 0.85), on = Math.min(ey, 1.3 * u);
  P[BP] = -0.62 * rear + 0.20 * (1 - rear); P[BY] = rear * Math.max(0, on + 0.46 * u - H) + 0.26 * u * arc; P[BZ] = -0.46 * s * rear; P[FLEX] = 0.10 + 0.95 * arc;
  for (let i = 0; i < 2; i++) { const l = c.rig.legs[i]; c.paw(P, i, 0.02 * s, held * on + 0.06 * u * arc, lerp(0.18 * u, ez + 0.12 * s - l.ball[2], held), lerp(0.1, -0.35, held), 0.1 * (1 - held), 0, 0, 0.3); }
  c.hind(P, 0.10 * s, u * (0.08 + 0.24 * arc) * (1 - 0.6 * k), u * lerp(-0.25, 0.60, ramp(k, 0.05, 0.95)), lerp(0.9, -0.15, k), lerp(1.2, -0.05, k), 0, 0, 0.45); // through between the arms
  P[NECK] = -0.12; P[EP] = -0.14; P[ER] = 0.10; tail(P, 1.15, 0.5, 0.6, 0.35 * c.tailSide, 0.2, 0.05); ears(P, 0.05); f[SLEEPY] = 0.5; f[HAPPY] = 0.45; f[PUPIL] = 0.6;
}

// ------------------------------------------------------------------------------------------------ passengers

/** Shot from a cannon, and rather enjoying it. */
export function fly(c: Actor, P: Pose): void {
  const { u } = c, f = c.face, aim = clamp(-Math.atan2(c.up, Math.max(8, c.v)) * 0.75, -0.9, 0.7), pitch = c.nose = c.t === 0 ? aim : c.nose + (aim - c.nose) * damp(14, c.dt) /* the path is made of short straight pieces */, roll = ramp(c.t, 0.45, 1.05);
  arrow(c, P); for (let i = 0; i < 2; i++) P[LEGS + i * LEG + Y] += 0.03 * u * c.drifty(9, i); P[LEN] = 0.14 * (1 - 0.4 * ramp(c.t, 0.1, 0.5)); c.spin[0] = pitch; c.spin[2] = TAU * roll + 0.16 * c.drifty(2.6, 3); P[WAVE] = 0.2; P[EP] = -0.10; ears(P, 0.95);
  f[HAPPY] = 0.5; f[PUPIL] = 0.95; f[JAW] = 0.35; f[TONGUE] = 0.5; f[WIDE_EYED] = 0.4 * (1 - ramp(c.t, 0.2, 0.6)); c.attention = 0.3;
}

/** The robot vacuum's passenger: bolt upright, eyes on the horizon. Royalty does not hurry. */
export function ride(c: Actor, P: Pose): void {
  const f = c.face, { s, steer } = c; sitUp(c, P, -0.12, 0.10); P[BR] = 0.14 * steer; P[EP] = -0.13; P[EW] = -0.22 * steer + 0.10 * c.drifty(0.7, 1); P[NECK] = -0.12; ears(P, 0); layTail(P, c.tailSide, 2.6); P[BY] += 0.004 * s * c.shiver(0);
  f[SLEEPY] = 0.42; f[HAPPY] = 0.25; f[PUPIL] = 0.45; c.attention = 0.35;
}

/** Fetched back by an unseen hand: limp, dangling by the scruff, not looking anybody in the eye. */
export function fetched(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, swing = 0.10 * Math.sin(c.t * 5) * (1 - ramp(c.t, 0.4, 0.8)), w = 1 - ramp(c.in.stateTime, 1.16, 1.36); P[BP] = -1.02 * w; P[BY] = 0.16 * u * w; P[FLEX] = 0.75 * w; P[BR] = swing; P[LEN] = 0.12 * w; P[BLADES] = 1.4 * w;
  for (let i = 0; i < 4; i++) { const front = i < 2, sway = 0.05 * u * c.drifty(4, i); if (w > 0.002) c.hang(P, i, -0.03 * s, (front ? -0.30 : -0.36) * u, (front ? 0.20 : 0.26) * u + sway, 1.0, front ? 1.3 : 1.1, 0, 0.1); for (let k = 0; k < LEG; k++) P[LEGS + i * LEG + k] *= w; }
  P[NECK] = -0.25; P[EP] = 0.10; P[EW] = 0.25 * c.tailSide; tail(P, -0.35, 1.3, 0.9, 0.1, 0, 0.02); ears(P, 0.45, 0.4); f[ANGRY] = -0.7; f[PUPIL] = 0.75; f[SLEEPY] = 0.25; f[GAZE_X] = 0.6 * c.tailSide; c.attention = c.moody = 0;
}

// ------------------------------------------------------------------------------------------------ mishaps. k = progress 0..1

/** Round and round on the belly, then a good shake of the head. */
export function dizzy(c: Actor, P: Pose): void {
  const k = c.in.stun, { u, s } = c, f = c.face, whirl = easeOut(k / 0.74, 2.4), flat = 1 - ramp(k, 0.70, 0.90), shake = hump(k, 0.72, 0.78, 0.90, 1), way = c.tailSide;
  c.spin[1] = TAU * 2 * whirl * way; P[BY] = -0.30 * u * flat; P[SQ] = -0.06 * flat; P[FLEX] = 0.10 * flat; P[BR] = 0.10 * Math.sin(k * 40) * flat; P[BEND] = -0.35 * way * flat;
  for (let i = 0; i < 4; i++) { const w = c.drifty(8, i * 2); c.paw(P, i, (0.24 + 0.03 * w) * s * flat, (0.03 + 0.03 * w) * u * flat, (i < 2 ? 0.30 : -0.24) * u * flat, (i < 2 ? -0.3 : 0.7) * flat, (i < 2 ? -0.1 : 0.9) * flat, (i < 2 ? 0.5 : -0.4) * flat, 0, (i < 2 ? 0.5 : 0.2) * flat); }
  P[EP] = 0.10 * flat + 0.16 * Math.sin(k * 26) * flat; P[EW] = -0.4 * way * flat; P[ER] = 0.30 * Math.sin(k * 26 + 1.3) * flat + 0.42 * shake * Math.sin(k * 52); tail(P, 0.35 + 0.4 * (1 - flat), 0.1, 0.4, -0.7 * way * flat, -0.6 * way * flat, 0.15); ears(P, 0.5 * flat + 0.4 * shake, 0.7 * flat);
  f[JAW] = 0.22 * flat; f[TONGUE] = 0.7 * flat; f[WIDE_EYED] = 0.4; f[BLINK] = shake; c.eyes = k < 0.76 ? 1 : 0; c.attention = c.moody = 0;
}

/** Cucumber! Straight up, legs like a star, every hair on end. */
export function startled(c: Actor, P: Pose): void {
  const k = c.in.stun * 1.45, { u, s } = c, f = c.face, air = 1 - ramp(k, 0.80, 0.93), first = 1 - ramp(k, 0.03, 0.16), quake = 0.012 * s, low = ramp(k, 0.88, 1.0) * (1 - ramp(k, 1.28, 1.45));
  P[FLEX] = 0.85 * air + 0.35 * low; P[BP] = -0.10 * air; P[SQ] = 0.24 * first * air - 0.10 * low; P[LIFT] = quake * c.shiver(1) * air; P[BX] = quake * c.shiver(4) * air; P[BY] = -0.24 * u * low; c.spin[1] = 0.35 * Math.sin(k * 5) * air; c.spin[2] = 0.12 * Math.sin(k * 7) * air;
  for (let i = 0; i < 4; i++) { const front = i < 2; c.paw(P, i, lerp(0.05 * s, 0.30 * u, air) + quake * c.shiver(i), u * 0.34 * air, (front ? 0.52 : -0.50) * u * air + (front ? 0.10 : 0.06) * u * low, (front ? -0.95 : 1.1) * air, (front ? -0.8 : 1.3) * air, (front ? 0.35 : -0.35) * air, 0.5 * air, front ? 0.3 : -0.2); }
  P[NECK] = -0.20 * air; P[EP] = -0.10 * air + 0.05 * low; P[EW] = 0.75 * low * Math.sin((k - 0.9) * 15); tail(P, lerp(0.6, 1.35, air), 0.10, 0.1, 0.1 * c.shiver(2), 0, 0.03); P[FLUFF] = 1; ears(P, 0.9 * air + 0.5 * low, 0);
  f[WIDE_EYED] = 1; f[PUPIL] = lerp(0.8, 0.08, air); f[JAW] = 0.95 * air * (1 - 0.5 * ramp(k, 0.4, 0.7)); f[ANGRY] = -0.6; f[CLAWS] = air; c.attention = c.moody = 0;
}

/** Flat as a pancake; peeks; pops back up. */
export function flattened(c: Actor, P: Pose): void {
  const k = c.in.stun, { u, s } = c, f = c.face, down = ramp(k, 0, 0.05), pop = clamp01((k - 0.62) / 0.38), flat = down * (1 - ramp(k, 0.62, 0.68)), strain = hump(k, 0.48, 0.60, 0.62, 0.64);
  const wob = pop > 0 ? Math.exp(-5.5 * pop) * Math.cos(pop * 21) : 0; P[SQ] = -0.86 * flat + 0.05 * strain + 0.42 * wob * (1 - flat); P[WIDE] = (0.16 + 0.03 * strain * c.shiver(1)) * flat; P[LEN] = 0.10 * flat; P[LIFT] = pop > 0 ? 0.55 * u * Math.max(0, Math.sin(Math.min(1, pop * 2.1) * Math.PI)) : 0;
  P[BY] = -0.05 * u * flat; for (let i = 0; i < 4; i++) c.paw(P, i, 0.26 * s * flat, 0, (i < 2 ? 0.34 : -0.34) * u * flat, (i < 2 ? 0 : 0.6) * flat, 0, (i < 2 ? 0.5 : -0.4) * flat, 0, (i < 2 ? 0.6 : 0.3) * flat);
  P[NECK] = 0.35 * flat; P[EP] = -0.45 * flat; tail(P, lerp(1.0, -0.10, flat), lerp(0.4, 0.1, flat), 0.3 * (1 - flat), 0.2, 0, 0.05); ears(P, 0.6 * flat + 0.1, 0.8 * flat);
  f[WIDE_EYED] = hump(k, 0.14, 0.18, 0.55, 0.6); f[BLINK] = k < 0.14 ? 1 : hump(k, 0.28, 0.30, 0.31, 0.33) + hump(k, 0.36, 0.38, 0.39, 0.41) + hump(k, 0.56, 0.6, 0.64, 0.7); f[PUPIL] = 0.5; f[GAZE_X] = k < 0.33 ? 0.8 : -0.8; f[GAZE_Y] = 0.4; f[JAW] = 0.25 * hump(k, 0.62, 0.66, 0.75, 0.9); c.attention = c.moody = 0;
}

/** Rolled up in yarn, tumbling along; ends on its paws, somehow. */
export function tangled(c: Actor, P: Pose): void {
  const k = c.in.stun, { u, s } = c, f = c.face, ball = 1 - ramp(k, 0.74, 0.92), roll = easeOut(k / 0.80, 1.7);
  c.spin[0] = TAU * 2 * roll; c.spin[2] = 0.30 * Math.sin(k * 9) * ball; c.spin[1] = 0.35 * Math.sin(k * 7) * ball;
  P[FLEX] = 1.05 * ball; P[BEND] = 0.35 * Math.sin(k * 21) * ball; for (let i = 0; i < 4; i++) { const w = c.drifty(15, i * 1.7) * ball; c.paw(P, i, (-0.02 + 0.03 * w) * s, (0.26 + 0.07 * w) * u * ball, ((i < 2 ? -0.05 : 0.34) + 0.10 * w) * u * ball, (i < 2 ? 1.5 : 0.3) * ball + 0.3 * w, (i < 2 ? 1.6 : 0.5) * ball + 0.3 * w, 0, 0, 0.3 * ball); }
  P[EP] = (0.75 + 0.2 * Math.sin(k * 24)) * ball; P[NECK] = 0.12 * ball; P[ER] = 0.35 * Math.sin(k * 19) * ball + 0.35 * hump(k, 0.86, 0.9, 0.94, 1) * Math.sin(k * 70); tail(P, lerp(0.8, -0.5, ball), 0.3, 0.3, 0.4 * Math.sin(k * 15) * ball, 0, 0.2); ears(P, 0.5 * ball + 0.2, 0.3 * ball);
  P[LIFT] = c.clearance(P) + 0.10 * s * Math.abs(Math.sin(k * 14)) * (1 - k) * ball - 0.06 * u * ball; // yarn gives a little
  f[ANGRY] = -0.5; f[WIDE_EYED] = 0.7 * ball; f[PUPIL] = 0.3 + 0.5 * k; f[JAW] = 0.30 * ball * (0.6 + 0.4 * Math.sin(k * 30)); f[BLINK] = 0; c.attention = c.moody = 0;
}

/** The red dot. MUST. CATCH. Three pounces, each at a slightly different spot, each time nothing under the paws. */
export function pouncing(c: Actor, P: Pose): void {
  const T = c.in.stun * 3.15, n = Math.floor(Math.min(T, 2.999)), k = T >= 3 ? 1 : T - n, { u, s } = c, f = c.face, side = n % 2 ? -1 : 1, end = ramp(T, 2.95, 3.15);
  const ready = n ? ramp(k, 0, 0.17) : 1, wait = ready * (1 - ramp(k, 0.18, 0.28)), air = clamp01((k - 0.20) / 0.44), arc = Math.sin(air * Math.PI), slam = Math.max(1 - ready, ramp(k, 0.56, 0.66)) * (1 - end), peek = hump(k, 0.72, 0.80, 0.93, 1), wig = Math.sin(c.time * 38) * wait * ramp(k, 0.02, 0.1);
  P[LIFT] = 0.66 * u * arc; P[BP] = 0.16 * wait - 0.42 * arc * (1 - air) + 0.42 * arc * air + 0.24 * slam; P[BY] = u * (-0.18 * wait - 0.06 * slam); P[BZ] = u * (-0.12 * wait + 0.10 * slam); P[FLEX] = 0.30 * wait + 0.45 * arc + 0.40 * slam; P[HW] = 0.16 * wig; P[HR] = 0.10 * wig; P[SQ] = -0.10 * hump(k, 0.61, 0.66, 0.68, 0.78);
  c.spin[1] = 0.32 * side * Math.sin(clamp01(k) * Math.PI) * (1 - end); const reach = Math.max(arc, slam, ramp(k, 0.42, 0.64) * (1 - end)); // the paws stay out in front on the way down
  for (let i = 0; i < 2; i++) c.paw(P, i, -0.05 * s * reach, u * (0.30 * arc * (1 - 0.4 * air) + (peek > 0 && i === (side > 0 ? 0 : 1) ? 0.12 * peek : 0)), u * (0.10 * wait + 0.52 * reach), -0.4 * arc * (1 - air) + 0.5 * arc * air, 0.6 * arc * air, 0, 0, 0.25 * wait);
  c.hind(P, 0.03 * s, 0.10 * u * arc, u * (0.14 * wait - 0.34 * arc + 0.06 * slam), 0.10 * wait + 1.0 * arc, 1.3 * arc);
  P[NECK] = 0.12 * wait + 0.10 * slam; P[EP] = 0.10 * wait + 0.35 * arc * air + 0.50 * slam; P[ER] = 0.40 * side * peek; P[EW] = 0.18 * side * peek; tail(P, lerp(0.25, 1.15, Math.max(slam, end)), 0.2, 0.4, 0.4 * Math.sin(c.time * 17) * (wait + slam), 0, 0.2); ears(P, 0.15 * arc);
  f[PUPIL] = 1; f[WIDE_EYED] = 0.7; f[JAW] = 0.10 * slam; f[GAZE_Y] = -0.8 * slam - 0.3; f[ANGRY] = 0.1; f[CLAWS] = reach; c.attention = c.moody = 0;
}

/** Belly first into something hard; peels itself off. */
export function splat(c: Actor, P: Pose): void {
  const k = c.in.stun, { u } = c, f = c.face, flat = ramp(k, 0, 0.08) * (1 - ramp(k, 0.42, 0.72)), shake = hump(k, 0.66, 0.74, 0.88, 1);
  P[SQ] = -0.52 * flat + 0.10 * hump(k, 0.6, 0.72, 0.74, 0.9); P[WIDE] = 0.10 * flat; P[BY] = -0.26 * u * flat; P[BP] = 0.05 * flat; P[FLEX] = -0.10 * flat; for (let i = 0; i < 4; i++) c.paw(P, i, 0.33 * u * flat, 0.02 * u * flat, (i < 2 ? 0.40 : -0.36) * u * flat, (i < 2 ? 0.3 : 0.9) * flat, (i < 2 ? 0.1 : 1.0) * flat, (i < 2 ? 0.6 : -0.6) * flat, 0, 0.5 * flat);
  P[NECK] = 0.20 * flat; P[EP] = 0.10 * flat; P[ER] = 0.38 * shake * Math.sin(k * 62); P[BR] = 0.10 * shake * Math.sin(k * 62 + 0.8); tail(P, lerp(0.9, 0.05, flat), 0.3, 0.2, 0.3 * c.tailSide, 0, 0.05); P[LIMP] = 0.7 * flat; ears(P, 0.4 * flat + 0.4 * shake, 0.8 * flat);
  f[BLINK] = Math.max(flat * (k < 0.3 ? 1 : 0), shake); f[ANGRY] = -0.6 * flat; f[JAW] = 0.12 * flat; f[TONGUE] = 0.9 * flat; f[PUPIL] = 0.5; f[CLAWS] = flat; c.eyes = k > 0.10 && k < 0.42 ? 4 : 0; c.attention = c.moody = 0;
}

/** Nose first into something solid: thrown back on its haunches, ears ringing. */
export function bonked(c: Actor, P: Pose): void {
  const k = c.in.stun, { u, s } = c, f = c.face, back = hump(k, 0, 0.12, 0.30, 0.78), ring = (1 - k) * Math.sin(k * 44);
  P[BP] = -0.42 * back; P[BZ] = -0.20 * s * back; P[BY] = -0.17 * u * back; P[FLEX] = 0.42 * back; P[LEN] = -0.09 * hump(k, 0, 0.06, 0.1, 0.25); c.front(P, 0.05 * s * back, 0.10 * u * hump(k, 0, 0.1, 0.18, 0.4), 0.24 * u * back, -0.5 * back, -0.5 * back); c.hind(P, 0.06 * s * back, 0, 0.26 * u * back, -0.35 * back, -0.1 * back, 0.1, 0, 0.3 * back);
  P[NECK] = -0.35 * back; P[EP] = -0.42 * back + 0.10 * ring; P[ER] = 0.30 * ring; tail(P, 0.7, 0.3, 0.4, 0.3 * c.tailSide, 0, 0.1); ears(P, 0.75 * back + 0.15 * ring, 0.3 * back); f[BLINK] = hump(k, 0, 0.04, 0.35, 0.55); f[ANGRY] = -0.4; f[JAW] = 0.18 * back; c.eyes = k > 0.42 && k < 0.85 ? 1 : 0; c.attention = c.moody = 0;
}
