// What cats do when they are not racing: menus, podiums, the start line.
import { TAU, clamp, hump, lerp, mod, ramp, type Actor } from './actor.ts';
import { ANGRY, BLINK, BLUSH, CLAWS, HAPPY, JAW, PUPIL, SLEEPY, TONGUE, WIDE_EYED, WINK } from './actor.ts';
import { BEND, BLADES, BP, BR, BW, BX, BY, BZ, DROOP, EARL, EARR, EP, ER, EW, FLEX, FOOT, HR, HW, J, KNEE, LAY, LEG, LEGS, LEN, LIFT, NECK, ROLL, SQ, TC, TOES, TP, TS, TT, TW, TWIST, WAVE, X, Y, YAW, Z, type Pose } from './pose.ts';
import { BONE } from './rig.ts';

const tail = (P: Pose, up: number, curl: number, tip: number, left = 0, side = 0, wave = 0): void => { P[TP] = up; P[TC] = curl; P[TT] = tip; P[TW] = left; P[TS] = side; P[WAVE] = wave; };
const FLATFOOT = -0.98; // the whole hind foot on the floor, hock and all

/** Lays the tail on the floor behind the cat and round its left (way 1) or right side (-1). */
export function layTail(P: Pose, way: number, wrap = 2.2, wave = 0.02): void { P[LAY] = 1; P[TP] = -0.35; P[TC] = 0.35; P[TT] = 0; P[TW] = 0.18 * way; P[TS] = wrap * way; P[WAVE] = wave; }

/** Standing around: weight from one side to the other, a look here, a look there. */
export function idle(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, lean = c.drifty(0.62, 1), breath = Math.sin(c.time * 2.1), k = c.tailSide;
  P[BX] = 0.030 * s * lean; P[BR] = -0.03 * lean; P[HR] = 0.07 * lean; P[HW] = 0.05 * lean; P[BEND] = 0.10 * c.drifty(0.4, 3); P[BY] = u * (-0.012 + 0.006 * breath); P[SQ] = 0.008 * breath; P[FLEX] = 0.05; P[BZ] = 0.012 * s * c.drifty(0.5, 7);
  c.front(P, 0, 0, 0.01 * u); c.paw(P, 3, 0, 0, -0.07 * u, 0.12); c.paw(P, 2, 0, 0, 0.05 * u, -0.06);
  P[NECK] = -0.05; P[EP] = 0.02 + 0.05 * c.drifty(0.5, 5); P[EW] = 0.30 * c.drifty(0.43, 2) * Math.abs(c.drifty(0.29, 9)); P[ER] = 0.09 * c.drifty(0.7, 4); tail(P, 1.02 + 0.10 * c.drifty(0.9, 2), 0.25, -0.55 + 0.25 * c.drifty(1.1, 6), k * 0.55 + 0.30 * c.drifty(0.8, 0), -k * 0.95 + 0.25 * c.drifty(1.3, 4), 0.06); P[EARL] = P[EARR] = 0.03; f[PUPIL] = 0.68;
}

/** Sitting. `slouch` bends the back, `chest` lifts it higher. Ends with hips, front paws and hind paws where they belong for every build. */
export function sitUp(c: Actor, P: Pose, slouch = 0.22, chest = 0): void {
  const { u, s } = c, hipY = 0.96 * c.seat, stand = c.H * 1.02 + 0.10 * u + chest * u, span = 0.69 * s, pitch = Math.asin(Math.min(0.80, Math.max(0.2, (stand - hipY) / span)));
  P[BP] = -pitch - 0.02; P[FLEX] = slouch; P[BW] = P[BR] = 0; P[LEN] = 0; P[BX] = 0; c.seatAt(P, hipY, -0.31 * s); c.propUp(P, 0.035 * s, 0.03 * u);
  for (let i = 2; i < 4; i++) c.paw(P, i, 0.055 * s + 0.03 * s * c.round, -0.004 * s, 0.31 * s, FLATFOOT, -0.02, 0.22, 0, 0.42);
  P[NECK] = -0.10; P[EP] = 0;
}

export function sit(c: Actor, P: Pose): void {
  const f = c.face, breath = Math.sin(c.time * 1.9), k = c.tailSide; sitUp(c, P, 0.24 + 0.02 * breath); P[SQ] = 0.008 * breath; P[EW] = 0.32 * c.drifty(0.41, 2); P[EP] = 0.02 + 0.04 * c.drifty(0.5, 5); P[ER] = 0.10 * c.drifty(0.6, 4); P[BEND] = 0.08 * c.drifty(0.4, 1);
  // tail round the paws, its tip beating time
  layTail(P, k, 2.3 + 0.10 * c.drifty(1.2, 1)); P[TT] = 0.40 * Math.max(0, c.drifty(1.9, 3)); f[PUPIL] = 0.66;
}

/** The loaf: no legs, no worries. */
export function loaf(c: Actor, P: Pose): void {
  const { s, H } = c, f = c.face, breath = Math.sin(c.time * 1.5), k = c.tailSide, down = c.belly * 0.93 - H;
  P[BP] = -0.05; P[FLEX] = 0.34; P[SQ] = 0.012 * breath; P[BY] = down; P[BZ] = 0; P[LEN] = -0.04; P[BLADES] = -0.4;
  c.front(P, -0.045 * s, 0.045 * s, -0.15 * s, 1.5, 1.6, -0.15, 0, 0.10); c.hind(P, 0.035 * s, 0, 0.17 * s, FLATFOOT, 0, 0.12, 0, 0.35); P[NECK] = -0.10; P[EP] = 0.06 + 0.02 * breath; P[EW] = 0.12 * c.drifty(0.3, 2); P[ER] = 0.05 * c.drifty(0.4, 3);
  layTail(P, k, 2.5); P[EARL] = P[EARR] = 0.02; f[SLEEPY] = 0.42; f[HAPPY] = 0.35; f[PUPIL] = 0.6;
}

/**
 * Ready... steady... the butt wiggle. Chest on the floor, rump in the air, a head that does not move at all; two slow swings to find the balance, a pause to think it over,
 * a furious burst - and then nothing, only the tip of the tail, for the last third of a second before the pounce (the race lets go at 2.7 s). Held for longer, it starts again.
 */
export function wiggle(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, t = c.t < 2.7 ? c.t : 0.2 + mod(c.t - 2.7, 2.5), nimble = 1.12 - 0.30 * c.round, slow = hump(t, 0.12, 0.38, 1.02, 1.22), fast = hump(t, 1.36, 1.50, 2.22, 2.38), w = slow + 0.86 * fast, frozen = ramp(t, 2.26, 2.42) * (1 - ramp(t, 2.68, 2.72)), down = ramp(c.t, 0, 0.30);
  const a = TAU * (t < 1.29 ? 2.05 * (t - 0.14) : (4.4 * (t - 1.36) + 0.9 * (t - 1.36) ** 2) * nimble), S = Math.sin(a), late = Math.sin(a - 1.0), A = 0.245 * w; // S > 0: the rump is on the left
  const drop = Math.min(0.20 * u, Math.max(0.05 * u, c.H - 0.96 * c.belly - 0.07 * s)); // round ones have less far to go
  P[BP] = (0.26 - 0.05 * frozen) * down; P[BY] = -drop * down - 0.045 * u * frozen - 0.022 * u * w * Math.cos(2 * a); P[BZ] = (-0.03 - 0.05 * frozen) * s; P[FLEX] = -0.10 + 0.22 * frozen; P[LEN] = 0.03 - 0.05 * frozen; P[BLADES] = 0.9 * down;
  P[BW] = -A * S; P[BX] = 0.50 * s * A * S + 0.0035 * s * frozen * c.shiver(1); P[HW] = -0.95 * A * S; P[HR] = 1.25 * A * S; // the head stays, everything behind it swings: out, up and round
  c.front(P, 0.035 * s, 0, 0.17 * u, -0.05, 0, 0.10, 0, 0.55); for (let i = 2; i < 4; i++) { const step = Math.max(0, (i === 2 ? -1 : 1) * S) ** 1.4 * w; c.paw(P, i, 0.045 * s, 0.11 * u * step, (0.09 + 0.03 * frozen) * u, 0.08 + 0.5 * step, 0.45 * step, 0.12, 0, 0.26); } // the hind paws tread in turn
  P[NECK] = 0.24 * down; P[EP] = -0.05; tail(P, -0.02 + 0.10 * w, 0.16, 0.30 + 0.35 * late * w + 0.9 * frozen * Math.max(0, Math.sin(t * 26)), -0.50 * w * late + 0.10 * c.tailSide, -0.55 * w * late, 0.03 + 0.05 * w); P[EARL] = P[EARR] = 0.04 + 0.10 * frozen; P[DROOP] = -0.08;
  f[PUPIL] = lerp(0.6, 1, ramp(t, 0.1, 1.3)); f[ANGRY] = 0.22 * down; f[WIDE_EYED] = 0.45 * ramp(t, 1.0, 1.35) + 0.25 * frozen; f[JAW] = 0.10 * hump(t, 1.08, 1.14, 1.30, 1.38) * Math.max(0, Math.sin(t * 60)); f[CLAWS] = ramp(t, 1.3, 1.6); c.attention = 0.35; // (the pause is for chattering at the prey)
}

/** How high fist i (0 left, 1 right) goes in a beat of the winner's dance. */
const fist = (beat: number, i: number): number => { const n = beat % 8; return n === 6 ? 0.45 : n > 3 || n % 2 === i ? 1 : 0; };

/** The winner's dance, on hind legs. Eight beats: four fists in the air, a double pump, a pirouette, a pose. */
export function win(c: Actor, P: Pose): void {
  const { u, s, rig } = c, f = c.face, beat = c.t * 2.15, bar = mod(beat, 8), half = mod(beat, 1), hop = Math.abs(Math.sin(beat * Math.PI)), dip = 1 - hop, up = ramp(c.t, 0, 0.35), sway = Math.sin(beat * Math.PI), spinning = bar >= 6 && bar < 7;
  const legB = rig.legs[2], stand = (legB.lenUpper + legB.lenLower) * 0.80 + 0.12 * u + legB.ball[1], lean = -1.24 * up; // hip height on hind legs
  P[BP] = lean + 0.07 * dip; P[FLEX] = 0.10; P[BR] = -0.11 * sway * up; P[HR] = 0.16 * sway * up; P[TWIST] = -0.12 * sway * up; P[BEND] = 0.10 * sway; c.seatAt(P, lerp(rig.rest[BONE.hips].y, stand + (0.05 * hop - 0.05) * u, up), -0.20 * s * up - 0.37 * s * (1 - up)); P[BX] += 0.05 * s * sway * up;
  P[SQ] = (0.05 * hop - 0.055 * dip) * up; P[LIFT] = 0.05 * u * Math.max(0, hop - 0.6) * up; if (spinning) { c.spin[1] = TAU * ramp(half, 0, 0.96); P[LIFT] += 0.18 * u * Math.sin(half * Math.PI); }
  for (let i = 2; i < 4; i++) { const tread = Math.max(0, (i === 2 ? 1 : -1) * sway) * 0.10; c.paw(P, i, 0.05 * s, tread * u, 0.20 * s * up, 0.10 + 2.0 * tread, 2.2 * tread, 0.25, 0, 0.35); }
  // arms: one up, one on the hip, change; both; out for the pirouette; both again
  const n = Math.floor(bar), change = ramp(half, 0, 0.32), pump = 0.74 + 0.26 * Math.cos(half * TAU), out = lerp(0.31, 0.42, spinning ? change : n === 7 ? 1 - change : 0);
  for (let i = 0; i < 2; i++) { const high = lerp(beat < 1 ? 0 : fist(n + 7, i), fist(n, i), change) * pump; c.hang(P, i, lerp(0.05, out, high) * s, lerp(-0.34, -0.10, high) * u, lerp(0.16, 0.56, high) * u, lerp(0.8, -0.8, high), lerp(1.2, -0.5, high), 0.35 * high, 0.45); }
  P[NECK] = 0.02; P[EP] = -0.10 - 0.10 * hop; P[ER] = 0.20 * sway; P[EW] = 0.12 * sway; tail(P, 1.35 * up, 0.5, 0.3, 0.35 * sway, 0.3 * sway, 0.06); P[EARL] = P[EARR] = 0.04 + 0.16 * dip;
  f[HAPPY] = 1; f[BLINK] = bar >= 7 || bar < 4 ? 1 : 0; f[JAW] = 0.34 + 0.14 * hop; f[TONGUE] = 0.35; f[PUPIL] = 0.85; f[BLUSH] = 0.9; c.attention = 0.5;
}

/** Where the legs lie after the flop: outward, up, forward. */
const FLOP = [0.40, 0.20, 0.10, 0.33, 0.045, 0.30, 0.42, 0.18, -0.04, 0.38, 0.045, -0.24];
/** Defeat: flops over and glares. The tail has opinions. */
export function lose(c: Actor, P: Pose): void {
  const { u, s, rig } = c, f = c.face, t = c.t, fall = ramp(t, 0.35, 0.72), sag = ramp(t, 0, 0.3) * (1 - fall), k = c.tailSide < 0 ? 1 : -1, breath = Math.sin(c.time * 1.4), thump = Math.max(0, Math.sin(c.time * 3.3)) ** 3, half = Math.max(0.17 * s, 0.20 * s * rig.anatomy.width);
  P[BR] = k * (1.36 * fall - 0.10 * sag); P[BY] = lerp(-0.12 * u * sag, half - c.H, fall) + 0.004 * s * breath; P[BX] = -k * 0.10 * s * fall; P[FLEX] = 0.25 * fall + 0.2 * sag; P[BEND] = 0.30 * k * fall; P[TWIST] = -0.30 * k * fall; P[SQ] = 0.012 * breath - 0.10 * hump(t, 0.62, 0.72, 0.76, 1.0);
  for (let j = 0; j < 4; j++) { const i = k > 0 ? j : j ^ 1, l = rig.legs[i], b = LEGS + i * LEG; P[b + X] = lerp(0, k * (FLOP[j * 3] * u + 0.10 * s) - l.ball[0], fall); P[b + Y] = lerp(0, FLOP[j * 3 + 1] * s - l.ball[1] + 0.02 * s, fall); P[b + Z] = lerp(0, FLOP[j * 3 + 2] * s, fall); P[b + ROLL] = 1.25 * k * fall; P[b + YAW] = 0.25 * k * fall; P[b + KNEE] = 0.1; }
  P[NECK] = -0.28 * fall; P[EP] = 0.16 * sag + 0.04 * fall; P[EW] = k * 0.75 * fall; P[ER] = k * 0.42 * fall; tail(P, lerp(0.5, -0.05, fall), 0.10, 0.2 + 0.9 * thump, -0.35 * k, k * (0.4 + 0.5 * thump), 0.03); P[EARL] = P[EARR] = 0.55; P[DROOP] = 0.2; f[ANGRY] = 0.75; f[SLEEPY] = 0.45; f[PUPIL] = 0.30; f[JAW] = 0; c.attention = 0.8;
}

/** Washing: long licks along a raised paw, then the paw goes over the ear; a glance round to see who is watching. */
export function groom(c: Actor, P: Pose): void {
  const { s } = c, f = c.face, t = mod(c.t, 7.2), lick = 1 - ramp(t, 3.5, 3.8) + ramp(t, 6.9, 7.2), rub = hump(t, 3.5, 3.9, 5.7, 6.0), look = hump(t, 5.8, 6.1, 6.8, 7.1), w = Math.sin(c.t * 11.5), r = c.t * 7.2;
  sitUp(c, P, 0.40); P[BEND] = 0.10; P[BR] = -0.03; P[EW] = 0.34 * lick + 0.10 * rub - 0.35 * look; P[EP] = (0.26 + 0.15 * w) * lick + (0.38 + 0.10 * Math.sin(r)) * rub - 0.03 * look; P[ER] = 0.16 * lick + (0.42 + 0.06 * Math.cos(r)) * rub; P[NECK] = 0.02 * lick;
  // the paw: before the mouth, or circling from behind the ear down over the eye
  const mx = 0.02 * lick + (0.21 + 0.03 * Math.cos(r)) * rub + 0.06 * look, my = (-0.115 - 0.035 * w) * lick + (0.16 + 0.12 * Math.sin(r)) * rub - 0.22 * look, mz = 0.335 * lick + (0.26 + 0.05 * Math.sin(r + 0.8)) * rub + 0.30 * look; c.toHead(P, 0, mx * s, my * s, mz * s, 0.1 * lick - 0.2 * rub + 0.9 * look, 0.55 * lick + 0.5 * rub + 1.1 * look, -0.5 * rub, 0.55 + 0.3 * rub);
  layTail(P, -1, 2.2 + 0.1 * c.drifty(1.2, 1)); P[TT] = 0.3 * Math.max(0, c.drifty(1.7, 1)); P[EARL] = 0.35 * rub; P[EARR] = 0.08; P[DROOP] = 0.35 * rub;
  f[BLINK] = Math.max(lick, rub); f[HAPPY] = 0.9 * Math.max(lick, rub); f[JAW] = 0.24 * lick; f[TONGUE] = lick; f[PUPIL] = 0.5; f[SLEEPY] = 0.2 * look; c.attention = 0.9 * look;
}

/** Curled up, nose under tail. */
export function sleep(c: Actor, P: Pose): void {
  const { s, H } = c, f = c.face, breath = Math.sin(c.time * 1.25), k = -c.tailSide, down = c.belly * 0.86 - H, dream = Math.max(0, c.drifty(0.9, 5) - 0.55) * Math.sin(c.time * 21);
  P[BP] = 0.02; P[BY] = down + 0.004 * s * breath; P[BR] = 0.16 * k; P[FLEX] = 0.42; P[BEND] = 1.75 * k; P[SQ] = 0.030 * breath; P[BZ] = -0.05 * s; P[LEN] = -0.05; P[BLADES] = -0.4;
  // front paws folded under the chin, hind paws tucked in toward them
  c.solver.frames(P); const S = c.solver, hx = S.p[J.head * 3], hz = S.p[J.head * 3 + 2]; for (let i = 0; i < 4; i++) { const l = c.rig.legs[i], b = LEGS + i * LEG, front = i < 2, sock = i * 3; const x = front ? lerp(S.sockets[sock], hx, 0.55) + k * 0.02 * s : S.sockets[sock] + k * (0.14 + (l.side === k ? 0.02 : 0)) * s, z = front ? lerp(S.sockets[sock + 2], hz, 0.55) + (l.side === k ? 0 : 0.05) * s : S.sockets[sock + 2] + 0.16 * s; P[b + X] = x - l.ball[0]; P[b + Y] = 0.004 * s; P[b + Z] = z - l.ball[2] + 0.02 * s * dream; P[b + FOOT] = front ? 0.2 : FLATFOOT; P[b + TOES] = 0; P[b + YAW] = k * (front ? 1.2 : 0.7); P[b + KNEE] = 0.35; }
  P[NECK] = 0.50; P[EP] = 0.18 + 0.01 * breath; P[EW] = 1.55 * k; P[ER] = 0.30 * k; layTail(P, k, 2.3, 0.01); P[TW] = 1.0 * k; P[EARL] = 0.10 + 0.5 * Math.max(0, dream); P[EARR] = 0.10; f[BLINK] = 1; f[HAPPY] = 0.35; f[SLEEPY] = 1; f[JAW] = 0; c.attention = 0; c.earsFree = 0.4;
}

/** Hello! Or, for the lucky cat, the gesture that brings customers. */
export function wave(c: Actor, P: Pose): void {
  const f = c.face, up = ramp(c.t, 0, 0.35), w = Math.sin(c.t * 13), lucky = c.rig.anatomy.look.quirks?.includes('smile') ?? false; sitUp(c, P, 0.12); P[BR] = -0.05 * up; P[TWIST] = 0.10 * up; P[EP] = -0.05; P[ER] = -0.14 * up + 0.03 * w; P[EW] = 0.06;
  if (up > 0.01) { // as far out as it takes to be seen beside the head: short arms go sideways, long ones up
    const b = LEGS, l = c.rig.legs[0], S = c.solver, arm = (l.lenUpper + l.lenLower + l.lenFoot) * 0.97, x0 = P[b + X], y0 = P[b + Y], z0 = P[b + Z]; S.frames(P); const out = clamp((1.30 * c.rig.headRadius - S.sockets[0]) / arm, 0.25, 0.85), high = Math.sqrt(1 - out * out - 0.09), w1 = lucky ? 0 : 0.17 * w;
    c.paw(P, 0, S.sockets[0] + arm * (out + w1 * high) - l.ball[0], S.sockets[1] + arm * (high - w1 * out) - l.ball[1], S.sockets[2] + arm * (0.30 + (lucky ? 0.12 * w : 0)) - l.ball[2], lucky ? -0.5 + 0.8 * w : -1.2, lucky ? 0.1 + 1.0 * w : -1.3, 0, -out + 0.3 * w1, 0.5); P[b + X] = lerp(x0, P[b + X], up); P[b + Y] = lerp(y0, P[b + Y], up); P[b + Z] = lerp(z0, P[b + Z], up); P[b + FOOT] *= up; P[b + TOES] *= up; P[b + ROLL] *= up;
  }
  layTail(P, c.tailSide, 2.1); P[TT] = 0.3 + 0.25 * w; f[HAPPY] = 0.85; f[JAW] = 0.26 * hump(mod(c.t, 2.4), 0.1, 0.2, 0.55, 0.75); f[PUPIL] = 0.8; f[BLUSH] = 0.6; f[WINK] = hump(mod(c.t, 4.8), 1.5, 1.58, 1.9, 2.0);
}
