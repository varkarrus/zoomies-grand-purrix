// Everything that goes in cycles: walking, trotting, the gallop, and the scramble along walls, up walls and along rails.
//
// The phase `ph` counts strides and advances with the DISTANCE travelled. A paw on the ground moves straight back exactly as fast
// as the ground does, so it never slides; what changes with speed is how long a stride is and how small a part of it a paw spends
// on the ground. A fast cat is mostly in the air.
import { clamp, clamp01, crest, hump, lerp, mod, ramp, type Actor } from './actor.ts';
import { ANGRY, CLAWS, GAZE_Y, HAPPY, JAW, PUPIL, SLEEPY, TONGUE, WIDE_EYED } from './actor.ts';
import { BEND, BP, BR, BW, BX, BY, BZ, EARL, EARR, EP, ER, EW, FLEX, FLUFF, FOOT, HP, HR, HW, KNEE, LEG, LEGS, LEN, LIFT, NECK, ROLL, SQ, STEADY, TC, TOES, TP, TS, TT, TW, TWIST, WAVE, X, Y, YAW, Z, type Pose } from './pose.ts';

// ------------------------------------------------------------------------------------------------ paths

/** A smooth curve through rows [t, along, up, foot pitch, toe pitch]. `along`: +1 = where the paw lands, -1 = where it leaves the ground. */
interface Path { t: number[]; v: number[][]; m: number[][] }
function path(rows: number[][], enter = 0, leave = 0): Path {
  const t = rows.map((r) => r[0]), v = rows.map((r) => r.slice(1)), n = rows.length;
  return { t, v, m: v.map((r, i) => r.map((_, c) => (i === 0 ? (c ? 0.5 * (v[1][c] - v[0][c]) / (t[1] - t[0]) : enter) : i === n - 1 ? (c ? 0 : leave) : (v[i + 1][c] - v[i - 1][c]) / (t[i + 1] - t[i - 1])))) };
}
const AT = [0, 0, 0, 0];
function follow(p: Path, x: number): void {
  let i = 0; while (i < p.t.length - 2 && x > p.t[i + 1]) i++;
  const h = p.t[i + 1] - p.t[i], s = clamp01((x - p.t[i]) / h), s2 = s * s, s3 = s2 * s, a = p.v[i], b = p.v[i + 1], m = p.m[i], n = p.m[i + 1];
  for (let c = 0; c < 4; c++) AT[c] = (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * m[c] + (3 * s2 - 2 * s3) * b[c] + (s3 - s2) * h * n[c];
}

// hind paws: push off, kick out behind with the soles showing, fold, swing through under the belly and reach past the front paws
const HIND_RUN = path([[0, -1, 0, 0.85, 0.40], [0.17, -1.42, 0.23, 1.35, 1.75], [0.38, -1.12, 0.31, 1.25, 1.60], [0.62, 0.00, 0.10, 0.45, 0.75], [0.84, 1.28, 0.15, -0.45, -0.40], [1, 1, 0, -0.20, -0.10]], -3.2, -3);
// front paws: pull through, fold up under the chest, then fly far ahead
const FORE_RUN = path([[0, -1, 0, 0.60, 0.45], [0.17, -1.40, 0.16, 1.45, 1.90], [0.38, -0.95, 0.27, 1.75, 2.15], [0.60, 0.45, 0.35, 0.80, 0.80], [0.80, 1.72, 0.40, -0.55, -0.35], [1, 1, 0, -0.30, -0.12]], -3.2, -5);
const HIND_WALK = path([[0, -1, 0, 0.70, 0.35], [0.25, -1.00, 0.08, 1.05, 1.00], [0.55, -0.05, 0.12, 0.55, 0.45], [0.84, 1.02, 0.06, -0.12, -0.22], [1, 1, 0, -0.10, 0]], -1.2, -0.8);
const FORE_WALK = path([[0, -1, 0, 0.45, 0.35], [0.25, -0.95, 0.10, 1.10, 1.20], [0.55, 0.10, 0.17, 0.90, 0.90], [0.84, 1.08, 0.08, -0.20, -0.30], [1, 1, 0, -0.12, 0]], -1.2, -0.8);
// on the ground: [t, -, -, foot, toes]: land, take the weight, roll over the toes
const HIND_STEP = path([[0, 0, 0, -0.20, -0.10], [0.25, 0, 0, -0.05, 0], [0.6, 0, 0, 0.25, 0], [1, 0, 0, 0.85, 0.40]]);
const FORE_STEP = path([[0, 0, 0, -0.30, -0.12], [0.25, 0, 0, -0.08, 0], [0.6, 0, 0, 0.10, 0], [1, 0, 0, 0.60, 0.45]]);

/**
 * Where a paw is at phase `at` of its own cycle (0 = touches down), in AT: forward of the middle of its step, up, foot, toes.
 * It stands for the part `D` of the cycle and lands `a` ahead, leaves `b` behind the middle. `run` 0 = walking style, 1 = galloping; `wild` = how far a running paw flies beyond.
 */
function step(hind: boolean, at: number, D: number, a: number, b: number, run: number, wild = 1): boolean {
  if (at < D) { const t = at / D; follow(hind ? HIND_STEP : FORE_STEP, t); AT[0] = a - (a + b) * t; const soft = 0.6 + 0.4 * run; AT[2] *= soft; AT[3] *= soft; return true; }
  const t = (at - D) / (1 - D), soft = 1 - run; let z = 0, y = 0, f = 0, o = 0;
  if (run > 0) { follow(hind ? HIND_RUN : FORE_RUN, t); z = (AT[0] > 1 ? 1 + (AT[0] - 1) * wild : AT[0] < -1 ? (AT[0] + 1) * wild - 1 : AT[0]) * run; y = AT[1] * run; f = AT[2] * run; o = AT[3] * run; }
  if (soft > 0) { follow(hind ? HIND_WALK : FORE_WALK, t); z += AT[0] * soft; y += AT[1] * soft; f += AT[2] * soft; o += AT[3] * soft; }
  AT[0] = z < 0 ? z * b : z * a; AT[1] = y; AT[2] = f; AT[3] = o; return false;
}

/** Chooses the stride for the present speed: how long, and which leg should go when. */
export function chooseStride(c: Actor): void {
  const S = c.stride, n = c.v / Math.sqrt(c.u), leg = c.u ** 0.85; // small cats break into a gallop sooner
  S.trot = ramp(n, 3, 6.5); S.gallop = ramp(n, 8.5, 13.5); S.move = ramp(c.v, 0.05, 1.3);
  S.length = leg * (0.62 + 0.235 * n + 0.105 * Math.max(0, n - 14)) * (1 - 0.10 * c.boost) * (1 - 0.18 * c.zoom) * (1 - 0.10 * c.stub); // flat out a cat lopes, about three strides a second: any faster and nobody can see how beautifully it does it
  const g = S.gallop, wild = 0.03 * c.zoom, hind = c.u * lerp(lerp(0.62, 0.80, S.trot), 1.12, g) * (1 + 0.08 * c.boost), fore = c.u * lerp(lerp(0.58, 0.74, S.trot), 0.96, g) * (1 + 0.06 * c.boost);
  for (let i = 0; i < 4; i++) { const reach = i < 2 ? fore : hind; S.onGround[i] = Math.min(0.64, reach / S.length); S.ahead[i] = S.onGround[i] * S.length; }
  // walk: hind left, front left, hind right, front right. Trot: diagonals together. Gallop: both hind paws, both front paws, round in a circle
  S.to[2] = 0; S.to[3] = lerp(0.5, 0.11 + wild, g); S.to[0] = lerp(lerp(0.25, 0.5, S.trot), 0.62 + wild, g); S.to[1] = lerp(lerp(0.75, 1, S.trot), 0.5, g);
}
/** From one gait to another, legs change their turn while they are in the air, by hurrying or by taking their time. Any other way a cat that sets off in a hurry would skate and skip. */
export function changeStep(c: Actor, turns: number, dt: number, atOnce: boolean): void {
  const S = c.stride; for (let i = 0; i < 4; i++) { const d = S.to[i] - S.at[i]; if (atOnce || S.move < 0.1) S.at[i] += d; else if (d !== 0 && mod(c.ph - S.at[i], 1) > S.onGround[i]) S.at[i] += clamp(d, -1.8 * dt, 0.5 * Math.abs(turns)); }
}

/** All four paws of an ordinary stride. `move` scales it down to standing; `lift` how high it goes. */
function paws(c: Actor, P: Pose, move: number, lift: number, out = 0): void {
  const S = c.stride, { u, s } = c, stub = c.stub * S.gallop, hop = 0.10 * s * stub * (0.5 - 0.5 * crest(2 * c.ph, 0.25));
  for (let i = 0; i < 4; i++) {
    const hind = i > 1, D = S.onGround[i], reach = S.ahead[i] * (1 - 0.12 * stub), a = reach * (hind ? 0.52 : 0.55), at = mod(c.ph - S.at[i], 1), down = step(hind, at, D * (1 - 0.12 * stub), a, reach - a, S.gallop, 1 - 0.45 * stub), side = i % 2 ? -1 : 1, b = LEGS + i * LEG;
    const swing = down ? 0 : clamp01((at - D) / (1 - D)), l = c.rig.legs[i];
    P[b + Z] = AT[0] * move; P[b + FOOT] = AT[2] * move; P[b + TOES] = AT[3] * move;
    // the toes may point down, but not into the ground; and no paw folds up so far that the leg would turn inside out
    P[b + Y] = (Math.max(AT[1] * u * lift * (1 - 0.4 * stub * hump(swing, 0.2, 0.42, 0.66, 0.85)), Math.max(0, Math.sin(Math.min(1.5, AT[3])) * l.lenToes - 0.012 * s)) + (down ? 0 : hop * hump(swing, 0, 0.25, 0.75, 1))) * move;
    // paws run closer to the middle the faster it goes; hind paws swing out to pass the front ones
    const wide = out * s + (hind ? 0.055 * S.gallop * hump(swing, 0.5, 0.72, 0.92, 1) * s : -0.02 * S.gallop * s * hump(swing, 0.1, 0.3, 0.5, 0.7)) - 0.16 * Math.abs(l.ball[0]) * S.move;
    P[b + X] = side * wide; P[b + KNEE] = hind ? 0.10 + 0.15 * S.gallop * hump(swing, 0.45, 0.7, 0.9, 1) : 0.06 + 0.10 * S.gallop * hump(swing, 0.15, 0.4, 0.5, 0.75);
  }
}

// ------------------------------------------------------------------------------------------------ on the ground

/** Walking to flat out, straight ahead or round a bend. */
export function run(c: Actor, P: Pose): void {
  const S = c.stride, { u, s, ph, boost, zoom, steer } = c, g = S.gallop, m = S.move, trot = S.trot * (1 - g), walk = (1 - S.trot) * m, sp = clamp(c.sp, 0, 1.4), wild = 1 + 0.22 * zoom + 0.10 * boost, stub = c.stub, f = c.face;
  paws(c, P, m, (0.85 + 0.15 * g) * (1 - 0.18 * boost + 0.15 * zoom));

  // the spine is the engine: it folds up while the hind legs come through and lets go when they push
  const beat = crest(ph, 0.91), flat = 1 - 0.45 * boost; P[FLEX] = g * (0.17 + 0.14 * stub + (0.70 + 0.12 * sp) * (1 - 0.32 * stub) * wild * beat + 0.13 * crest(2 * ph, 1.86)) + trot * 0.05 * crest(2 * ph, 0.2);
  P[BY] = u * (g * (-0.055 - 0.050 * boost + flat * (0.078 * crest(ph, 0.36) + 0.022 * crest(2 * ph, 0.72))) + trot * (0.028 * -crest(2 * ph, 0.2) - 0.02) + walk * (0.012 * crest(2 * ph, 0.3) - 0.025));
  // one bounce per stride: the push of the hind paws throws the whole cat, legs and all, into a long leap, and only while nobody is on the ground may the paws come along
  const off = S.at[3] + S.onGround[3], long = mod(S.at[1] - off, 1), t = mod(ph - off, 1) / Math.max(0.05, long);
  if (long < 0.45 && t < 1) { const leap = g * g * 0.13 * u * flat * (1 - stub) * Math.sin(t * Math.PI) ** 2; P[LIFT] += leap; P[BY] -= 0.75 * leap; }
  P[BP] = g * (0.01 - 0.115 * flat * wild * crest(ph, 0.30)) - 0.10 * c.push; P[LEN] = g * (0.055 * crest(ph, 0.40) + 0.05 * boost) * (1 - 0.8 * stub); P[BZ] = g * 0.035 * s * crest(ph, 0.42) - 0.03 * s * c.push;
  if (stub > 0) { const hop = -crest(2 * ph, 0.25); P[BY] += g * stub * s * flat * (0.055 + 0.075 * hop); P[SQ] = g * stub * (0.055 * hop - 0.01); } // short legs bounce where long ones reach: squashed on the ground, stretched above it
  // hips roll over the leg that carries them: what the camera behind sees most of
  const sway = crest(ph, 0.02); P[HR] = -g * 0.10 * wild * crest(ph, 0.12) + (walk * 0.10 + trot * 0.07) * -crest(ph, 0.30); P[HW] = g * 0.07 * crest(ph, 0.2) + (walk * 0.10 + trot * 0.05) * sway; P[BX] = (walk * 0.022 + trot * 0.008) * s * crest(ph, 0.55);
  P[BEND] = (walk * 0.12 + trot * 0.08) * -sway + g * 0.05 * crest(ph, 0.45); P[TWIST] = g * 0.10 * crest(ph, 0.62) + walk * 0.05 * crest(ph, 0.55);

  // into the bend: lean, curl round it, swing the tail out
  const turn = steer * clamp01(sp * 1.2) * m; P[BR] = 0.30 * turn; P[BEND] -= 0.52 * turn; P[BW] = -0.08 * turn; P[EW] = -0.38 * turn; P[ER] = 0.08 * turn;
  for (let i = 0; i < 4; i++) P[LEGS + i * LEG + X] += 0.045 * s * turn;

  // the head is carried level, a little late and a little less than everything else moves
  P[NECK] = g * (0.05 + 0.10 * crest(ph, 0.38) + 0.20 * boost) - 0.06 * (1 - g) * m; P[EP] = g * (0.045 * crest(ph, 0.74) + 0.03) + walk * 0.03 * crest(2 * ph, 0.45);
  P[TP] = lerp(0.95 - 0.25 * trot, 0.98 - 0.72 * c.bush - 0.40 * (1 - 0.6 * c.bush) * boost + 0.15 * crest(ph, 0.62), g); P[STEADY] = 0.9 * g; P[TC] = lerp(0.35, 0.10 - 0.15 * boost, g); P[TT] = lerp(-0.45, 0.10, g); // the tail stays out of the pelvis' business
  P[TW] = c.tailSide * lerp(0.35, 0.42 + 0.46 * c.bush, g) * (1 - 0.8 * Math.abs(turn)) + 0.75 * turn; P[TS] = -c.tailSide * lerp(0.7, 0.55 - 0.62 * c.bush, g) * (1 - Math.abs(turn)) - 0.5 * turn; P[WAVE] = lerp(0.05, 0.17, g);
  P[EARL] = P[EARR] = m * (0.10 + 0.32 * clamp01(sp)) + 0.55 * boost; P[EARL] += 0.18 * turn; P[EARR] -= 0.18 * turn;
  f[PUPIL] = 0.62 + 0.14 * clamp01(sp) + 0.24 * boost; f[ANGRY] = 0.22 * clamp01(sp) + 0.25 * boost; f[JAW] = 0.10 * boost;
  if (zoom > 0.01) deranged(c, P, zoom); if (c.dir < 0.5) backward(c, P, 0.5 - 0.5 * c.dir);
}

/** The Zoomies: nobody is at the wheel. */
function deranged(c: Actor, P: Pose, w: number): void {
  const { s, ph } = c, f = c.face, weave = c.drifty(5.2, 1);
  P[BW] += w * 0.24 * weave; P[BR] += w * 0.13 * c.drifty(6.1, 4); P[BEND] += w * 0.40 * c.drifty(5.2, 0.4); P[EW] -= w * 0.18 * weave; P[ER] += w * 0.24 * c.drifty(3.7, 8); P[BY] += w * 0.03 * s * Math.abs(c.drifty(9, 2));
  P[TP] = lerp(P[TP], 1.05, w); P[TC] = lerp(P[TC], -1.0 + 0.3 * crest(ph, 0.3), w); P[TT] = lerp(P[TT], 1.7, w); P[TW] = lerp(P[TW], 0.80 * c.tailSide, w) + w * 0.35 * crest(ph * 2, 0); P[FLUFF] = w; P[WAVE] += 0.10 * w; // straight up, with a kink
  P[EARL] = lerp(P[EARL], 0.55 + 0.35 * c.drifty(7, 3), w); P[EARR] = lerp(P[EARR], 0.55 - 0.35 * c.drifty(7, 3), w);
  f[PUPIL] = lerp(f[PUPIL], 1, w); f[WIDE_EYED] = w; f[ANGRY] *= 1 - w; f[JAW] = lerp(f[JAW], 0.42 + 0.12 * crest(ph, 0.4), w); f[TONGUE] = 0.9 * w; f[HAPPY] = 0.25 * w;
}

/** Backing out of something, with as much dignity as can be found. */
function backward(c: Actor, P: Pose, w: number): void {
  const { u } = c, f = c.face; P[BY] -= 0.07 * u * w; P[BP] -= 0.10 * w; P[HW] += 0.10 * w * crest(c.ph * 2, 0); P[NECK] -= 0.10 * w; P[EP] += 0.10 * w; P[EW] = lerp(P[EW], -0.55 * c.tailSide + 0.35 * c.drifty(1.7, 2), w); P[EARL] = P[EARR] = lerp(P[EARL], 0.55, w); P[TP] = lerp(P[TP], 0.15, w); P[TC] = lerp(P[TC], 0.1, w); f[ANGRY] = lerp(f[ANGRY], 0.45, w);
}

const toward = (f: Float64Array, k: number, to: number, w: number): void => { f[k] += (to - f[k]) * w; };

/**
 * All claws out. The seat goes down, four legs brace themselves, everything loose keeps going (so the tail stands bolt upright), and the whole
 * cat swings half round, for the sake of the camera behind it: seen exactly from the back, a cat that brakes looks like one that sits.
 */
export function brake(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, shake = 0.010 * s * c.shiver(1) * clamp01(c.v / 12), fish = c.drifty(7, 1), yaw = -c.swing * 0.6, C = Math.cos(yaw), S = Math.sin(yaw);
  P[BP] = -0.22; P[BY] = -0.24 * u + shake; P[BZ] = -0.12 * s; P[BW] = yaw + 0.05 * fish; P[BR] = 0.08 * c.swing; P[FLEX] = 0.40; P[HP] = 0; P[HR] = 0.03 * c.shiver(3) + 0.05 * fish; P[HW] = 0.08 * fish; P[TWIST] = 0; P[BEND] = -0.25 * yaw; P[LEN] = -0.05; P[SQ] = -0.03;
  c.front(P, 0.12 * s, 0, 0.42 * u, -0.35, -0.12, 0.20, 0, 0.20); c.hind(P, 0.16 * s, 0, 0.42 * u, -0.45, -0.08, 0.30, 0, 0.55); P[LEGS + Z] += 0.05 * u + shake; P[LEGS + LEG + Z] -= 0.05 * u - shake;
  for (let i = 0; i < 4; i++) { const b = LEGS + i * LEG, l = c.rig.legs[i].ball, x = l[0] + P[b + X], z = l[2] + P[b + Z]; P[b + X] = x * C + z * S - l[0]; P[b + Z] = z * C - x * S - l[2]; P[b + YAW] += yaw; } // the paws go round with the rest
  P[NECK] = -0.22; P[EP] = 0.06; P[EW] = -0.85 * yaw - 0.2 * c.steer; P[TP] = 1.95; P[TC] = 0.20; P[TT] = 0.35; P[TW] = -0.25 * fish; P[TS] = 0; P[WAVE] = 0.06; P[FLUFF] = Math.max(P[FLUFF], 0.35); P[EARL] = P[EARR] = 0.7;
  toward(f, ANGRY, 0.1, c.brake); toward(f, WIDE_EYED, 0.55, c.brake); toward(f, PUPIL, 0.35, c.brake); toward(f, JAW, 0.16, c.brake); f[CLAWS] = c.brake;
}

/** The claw-drift. The game has already turned the root into the bend; here the hind end swings out and the outside legs hold on. */
export function skid(c: Actor, P: Pose): void {
  const { u, s, tier } = c, d = c.drift, hot = clamp01(tier / 3), f = c.face, h = c.scrabble, shake = (0.004 + 0.008 * hot) * s; // d > 0: drifting right, the left legs are outside
  P[BR] = d * (0.30 + 0.10 * hot); P[BW] = -d * (0.10 + 0.13 * hot); P[BY] = -(0.17 + 0.05 * hot) * u + shake * c.shiver(1); P[BP] = 0.03; P[BX] = d * 0.05 * s + shake * c.shiver(5); P[BZ] = 0.02 * s;
  P[BEND] = -d * (0.62 + 0.16 * hot); P[TWIST] = d * 0.14; P[FLEX] = 0.24 + 0.07 * crest(h, 0.2); P[HR] = 0.05 * crest(h, 0) * d; P[HW] = 0.05 * crest(h, 0.4); P[HP] = 0; P[LEN] = 0.03 * hot;
  for (let i = 0; i < 4; i++) {
    const hind = i > 1, o = ramp(i % 2 ? -d : d, -0.45, 0.45), p = mod(h + (hind ? 0 : 0.5) + 0.3 * (1 - o), 1), hop = hump(p, 0, 0.28, 0.34, 0.68), slip = crest(p, 0.3); // o = 1: an outside leg, and something in between while one drift turns into the opposite one
    // outside: braced far out, skating, now and then clawing for more grip. Inside: folded under the body, scrabbling
    const x = lerp(-0.02 * s, (hind ? 0.30 : 0.26) * s + 0.05 * hot * s - 0.03 * s * (1 - slip), o), y = u * hop * lerp(0.12, 0.07 * hop, o), z = u * lerp((hind ? 0.16 : -0.02) + 0.15 * slip, (hind ? -0.10 - 0.06 * hot : 0.20) + 0.07 * slip, o);
    c.paw(P, i, x, y, z, lerp(0.05 + 0.65 * hop, hind ? 0.10 + 0.4 * hop : -0.10 + 0.5 * hop, o), hop * lerp(0.9, 0.5, o), o * (hind ? 0.10 : 0.20), 0, lerp(0.35, -0.10, o));
    P[LEGS + i * LEG + ROLL] = 0; P[LEGS + i * LEG + YAW] += d * 0.12;
  }
  P[NECK] = 0.02; P[EP] = 0.05; P[EW] = -d * (0.42 + 0.10 * hot); P[ER] = d * 0.10; // eyes on the exit
  P[TP] = 0.62 + 0.10 * hot; P[TC] = 0.15; P[TT] = 0.35; P[TW] = d * (0.75 + 0.15 * hot); P[TS] = -d * 0.45; P[WAVE] = 0.13 + 0.16 * hot; P[FLUFF] = 0.12 * hot;
  P[EARL] = 0.45 + 0.3 * hot + 0.2 * d; P[EARR] = 0.45 + 0.3 * hot - 0.2 * d;
  f[ANGRY] = 0.45 + 0.35 * hot; f[PUPIL] = 0.55 + 0.35 * hot; f[JAW] = 0.05 + 0.13 * hot; f[CLAWS] = Math.max(f[CLAWS], c.drifting * (0.65 + 0.35 * hot));
}

// ------------------------------------------------------------------------------------------------ on walls and rails

/**
 * Along a wall. The root's up leans 60 degrees out from the vertical, so the wall is a plane that passes under the paws and rises by 30
 * degrees on the wall's side: that is where the paws go, and the body presses itself against it.
 */
export function wallRun(c: Actor, P: Pose): void {
  const { u, s, ph } = c, side = c.in.wallSide < 0 ? 1 : -1, tilt = 0.52, slope = Math.tan(tilt), f = c.face, late = ramp(c.t, 0.9, 1.7), wild = 1 + 0.2 * late; // side +1: the wall is on the left
  paws(c, P, 1, 0.60, 0.055); P[FLEX] = 0.12 + 0.56 * wild * crest(ph, 0.91); P[BP] = 0.02 - 0.09 * crest(ph, 0.30); P[LEN] = 0.05 * crest(ph, 0.40); P[BZ] = 0.03 * s * crest(ph, 0.42);
  P[BY] = u * (-0.12 + 0.035 * -crest(2 * ph, 0.25)) + 0.09 * s * c.stub; P[BR] = side * tilt * 0.70; P[BX] = -side * 0.02 * s; P[BW] = side * (0.10 + 0.05 * crest(ph, 0.3)); P[HR] = -0.10 * crest(ph, 0.12); P[HW] = 0.06 * crest(ph, 0.2) - 0.12 * late * side; P[TWIST] = 0.10 * crest(ph, 0.62);
  for (let i = 0; i < 4; i++) { const b = LEGS + i * LEG, x = c.rig.legs[i].ball[0] + P[b + X]; P[b + Y] += side * slope * x; P[b + ROLL] = side * tilt; P[b + X] += -side * 0.02 * s; }
  P[NECK] = 0.08; P[EP] = -0.03; P[EW] = side * 0.10; P[ER] = -side * 0.38; // the head tries to stay upright
  P[TP] = 0.35 + 0.1 * crest(ph, 0.12); P[TC] = 0.3; P[TT] = 0.3; P[TW] = -side * (0.55 + 0.25 * late); P[TS] = side * 0.5; P[WAVE] = 0.16; P[EARL] = P[EARR] = 0.55; f[PUPIL] = 0.8; f[ANGRY] = 0.35; f[JAW] = 0.08 + 0.15 * late; f[WIDE_EYED] = 0.35 * late; f[CLAWS] = late;
}

/** Straight up. The root lies on the wall: its forward is up, its up points away from the wall. */
export function climb(c: Actor, P: Pose): void {
  const { u, s, ph } = c, f = c.face, D = Math.min(0.40, (1.12 * u) / climbStride(c)), reach = Math.max(0.35, D * climbStride(c)), tired = 1 - ramp(c.in.climbSpeed, 2, 12);
  for (let i = 0; i < 4; i++) { // diagonal pairs; hooked claws, elbows and knees out
    const hind = i > 1, at = mod(ph - (i === 0 || i === 3 ? 0 : 0.5) - (hind ? 0.06 : 0), 1), down = step(hind, at, D, reach * 0.62, reach * 0.38, 0.25), b = LEGS + i * LEG, z0 = hind ? 0.02 * u : 0.16 * u;
    c.paw(P, i, (hind ? 0.15 : 0.09) * s, Math.max(0, AT[1] * u * (hind ? 0.55 : 0.9)), z0 + AT[0], hind ? -0.45 + AT[2] * 0.95 : AT[2] * 0.8, hind ? -0.25 + AT[3] : AT[3] * 0.8, hind ? 0.30 : 0.12, 0, hind ? 0.75 : 0.65); if (down) P[b + TOES] = Math.min(P[b + TOES], 0.05);
  }
  const reachL = crest(ph, 0.9); P[BY] = u * (-0.22 + 0.02 * crest(2 * ph, 0.1)); P[BEND] = -0.26 * reachL; P[TWIST] = 0.16 * reachL; P[HW] = 0.13 * reachL; P[HR] = 0.12 * reachL; P[BX] = 0.025 * s * reachL; P[FLEX] = 0.05 + 0.10 * crest(2 * ph, 0.2); P[BZ] = 0.03 * s * crest(2 * ph, 0.1); P[BP] = -0.04; P[LEN] = 0.05;
  P[NECK] = -0.22; P[EP] = -0.50; P[EW] = 0.12 * reachL; P[TP] = -0.05; P[TC] = 0.25; P[TT] = 0.35; P[TW] = 0.30 * -reachL; P[TS] = 0.35 * reachL; P[WAVE] = 0.12; P[EARL] = P[EARR] = 0.40 + 0.2 * tired;
  f[PUPIL] = 0.75; f[ANGRY] = 0.30; f[GAZE_Y] = 0.7; f[JAW] = 0.10 + 0.22 * tired; f[WIDE_EYED] = 0.35 * tired; f[TONGUE] = 0.3 * tired; f[CLAWS] = 1;
}
export const climbStride = (c: Actor): number => c.u ** 0.85 * (0.95 + 0.135 * Math.abs(c.v)); // long bounds when fast: quicker steps than these would only flicker

/** Sliding back down with all claws out, staring at whoever is to blame. */
export function slide(c: Actor, P: Pose): void {
  const { u, s } = c, f = c.face, k = c.tailSide, buzz = 0.008 * s, look = ramp(c.t, 0.12, 0.4);
  c.front(P, 0.13 * s, 0, 0.52 * u, 0.10, 0.10, 0.10, 0, 0.55); c.hind(P, 0.20 * s, 0, 0.10 * u, 0.15, 0.05, 0.35, 0, 0.85); for (let i = 0; i < 4; i++) { P[LEGS + i * LEG + Z] += buzz * c.shiver(i * 1.7) + 0.03 * u * c.drifty(6, i * 2); }
  P[BY] = -0.30 * u + buzz * c.shiver(9); P[BZ] = -0.10 * s; P[LEN] = 0.12; P[FLEX] = -0.05; P[HR] = 0.07 * c.drifty(7, 1); P[BEND] = -0.25 * k * look; P[NECK] = -0.12; P[EP] = -0.34; P[EW] = -k * 1.05 * look; P[ER] = k * 0.10 * look;
  P[TP] = 0.25; P[TC] = 0.5; P[TT] = 0.5; P[TW] = 0.6 * k; P[WAVE] = 0.22; P[FLUFF] = 0.35; P[EARL] = P[EARR] = 0.85; f[ANGRY] = 0.55; f[SLEEPY] = 0.30; f[PUPIL] = 0.35; f[JAW] = 0.05; f[CLAWS] = 1; c.attention = 0.25;
}

/** Along a rail: a trot on tiptoe, one paw in front of the other, the tail for a balancing pole. */
export function rail(c: Actor, P: Pose): void {
  const { u, s, ph } = c, f = c.face, L = railStride(c), reach = 0.72 * u, D = Math.min(0.6, reach / L);
  // now and then it nearly goes wrong
  const w = c.drifty(2.3, 3), slip = Math.sign(w) * ramp(Math.abs(w), 0.35, 0.9), quick = 0.06 * Math.sin(c.time * 23) * Math.abs(slip);
  for (let i = 0; i < 4; i++) { const hind = i > 1, at = mod(ph - (i === 0 || i === 3 ? 0 : 0.5), 1); step(hind, at, D, reach * 0.5, reach * 0.5, 0.15); const l = c.rig.legs[i]; c.paw(P, i, 0.012 * s - Math.abs(l.ball[0]), Math.max(0, AT[1] * u * 1.35), AT[0], AT[2] * 0.9 + 0.12, AT[3] * 0.9, 0, 0, hind ? 0.12 : 0.05); }
  P[BY] = u * (0.015 + 0.030 * -crest(2 * ph, 0.2)); P[BR] = 0.20 * slip + quick; P[BX] = -0.05 * s * slip; P[TWIST] = -0.12 * slip; P[FLEX] = 0.10 + 0.05 * crest(2 * ph, 0.2); P[BEND] = 0.10 * crest(ph, 0) + 0.12 * slip; P[HR] = 0.07 * -crest(ph, 0.3); P[HW] = 0.06 * crest(ph, 0);
  P[NECK] = -0.14; P[EP] = 0.10; P[ER] = -0.10 * slip; P[TP] = 1.42; P[TC] = 0.12; P[TT] = -0.25; P[TW] = 0.30 * c.tailSide - 0.85 * slip - 0.25 * c.steer + 3 * quick; P[TS] = -0.25 * slip; P[WAVE] = 0.05; P[EARL] = 0.10 + 0.3 * clamp01(slip); P[EARR] = 0.10 + 0.3 * clamp01(-slip);
  f[PUPIL] = 0.8; f[WIDE_EYED] = 0.25 + 0.35 * Math.abs(slip); f[ANGRY] = -0.15; f[JAW] = 0.04; f[TONGUE] = 0.45; f[GAZE_Y] = -0.25;
}
export const railStride = (c: Actor): number => c.u ** 0.85 * (1.0 + 0.125 * c.v);
