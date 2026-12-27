// The wardrobe of the characters (stars.ts): what they wear is what tells them apart at racing distance, so every piece has one shape and one colour that can be read from
// forty units away. Pieces can be worn together: 'uniform-skirt+glasses+breakfast'. How cloth is cut and hung is in tailor.ts.
import * as THREE from 'three';
import type { V3 } from '../core/types.ts';
import { TAU, type Actor } from './actor.ts';
import { frame, place, spin, type Frame, type Kit, type Sewing, type Skin } from './kit.ts';
import { tailProfile, vadd, vcross, vmix, vnorm, vsub } from './mesh.ts';
import { BONE, BONE_NAMES, TAIL_BONES, type BoneName } from './rig.ts';
import { RAISED, TALL, also, cut, hang, reach, type Colour, type Spot, type Stance } from './tailor.ts';
import { isUpright } from './upright.ts';

type Maker = (s: Sewing, c1: Colour, c2: Colour) => void;
const on = (bone: number): Skin => [bone, 1], HEAD = on(BONE.head), CHEST = on(BONE.chest), HIPS = on(BONE.hips);
const { sin, cos, abs, min, max, sign, PI } = Math;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Nothing engraved, stitched or printed on it. */
const plain = (): Kit => [0, 0, 0];
const CREAM = '#fff4e2', INK = '#241c2c', GOLD = '#e8b440', STRAW = '#e8c25a';

// ------------------------------------------------------------------------------------------------- basics for upright bodies

/** Where things are on a trunk that will stand up: heights along it (+z in the bones' own space). */
const NECK = 0.33, WAIST = -0.20;
const stance = (s: Sewing): Stance => (isUpright(s.a.look) ? TALL : RAISED);
const tailless = (q: Spot): number => (0.35 - q.tail) * 0.15;
/** How far below the edge of the collar a spot is; `t` = how high up the neck that edge runs, `v` = how deep it dips in front. */
const under = (s: Sewing, t: number, v = 0): ((q: Spot) => number) => { const N = s.neck(t); return (q) => { const d = vsub(q.p, N.c), front = max(0, -q.n[1] * 0.6 + 0.4), side = abs(q.p[0]); return -(d[0] * N.axis[0] + d[1] * N.axis[1] + d[2] * N.axis[2]) - v * front * max(0, 1 - side / (0.55 * v + 0.02)); }; };
/** Two sleeves (or none), a trunk down to `hem`. `sleeve` in arm lengths: 1 = to the wrist. */
function shirt(s: Sewing, c: Colour, o: { hem?: number; sleeve?: number; neck?: number; dip?: number; off?: number; open?: number; trim?: boolean; stuff?: 'cloth' | 'leather' | 'print' | 'gloss' | 'sweater' } = {}): void {
  const R = reach(s), long = (o.sleeve ?? 1) * R.wrist, top = under(s, o.neck ?? 0.12, o.dip ?? 0), hem = o.hem ?? WAIST - 0.03;
  cut(s, c, { off: (q) => (o.off ?? 0.014) + 0.012 * q.arm, stuff: o.stuff, trim: o.trim, at: (q) => min(q.arm > 0.25 ? long - q.down : q.p[2] - hem, top(q), q.arm < 0.6 && o.open && q.n[1] < 0.2 ? abs(q.p[0]) - o.open : 1, (0.28 - q.leg) * 0.3) });
}
/** `leg` in leg lengths: 0.5 = to the knee, 1 = to the ankle. */
function trousers(s: Sewing, c: Colour, leg = 1, off = 0.014, wide = 0.012): void { const R = reach(s); cut(s, c, { off: (q) => off + wide * min(1, q.leg * 1.3), at: (q) => min(q.leg > 0.25 ? leg * R.ankle - q.down : 1, (0.3 - q.arm) * 0.3, tailless(q), WAIST + 0.03 + 0.5 * q.leg - q.p[2]) }); }
/** Shoes, or boots up to `top` (leg lengths, 1 = at the ankle), with a sole. */
function shoes(s: Sewing, c: Colour, top = 1.02, off = 0.018, sole: Colour = INK): void {
  const R = reach(s), from = top * R.ankle; cut(s, c, { off: (q) => off + 0.008 * max(0, -q.n[1]), stuff: 'leather', at: (q) => (q.leg > 0.5 ? q.down - from : -1) });
  for (const L of ['L', 'R'] as const) { const b = s.a.joints[`toesB${L}` as BoneName]; s.paint(sole, 'leather', on(BONE[`toesB${L}` as BoneName])).slab(frame([b[0], 0.004, b[2] + 0.035], [0, 1, 0], [0, 0, 1]), oval(0.094 + off, 0.150 + off, s.n(18)), 0.024, 0.006, plain); }
}
function gloves(s: Sewing, c: Colour, from = 0.95, off = 0.014): void { const R = reach(s); cut(s, c, { off, at: (q) => (q.arm > 0.5 ? q.down - from * R.wrist : -1) }); }
const oval = (a: number, b: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => [cos((i / n) * TAU) * a, sin((i / n) * TAU) * b]);
/** A belt round the waist. */
function belt(s: Sewing, c: Colour, z = WAIST, w = 0.024, off = 0.022): void { s.paint(c, 'leather', [BONE.hips, 0.6, BONE.spine1, 0.4]).fitTo('trunk'); s.strap(s.loop([0, s.a.trunkY - 0.01, z], [0, -1, 0], [1, 0, 0], off, s.n(28)), w, 0.014); s.fitTo(null); }
/** A frame on the front of the trunk: y up, z toward whoever looks. `side` to the left. */
function front(s: Sewing, side: number, z: number, off: number): Frame { s.fitTo('trunk'); const p = s.exit([side, s.a.trunkY - 0.02, z], [0, -1, 0], off); const F = frame(p, vnorm(vmix(s.normalAt(p), [0, -1, 0], 0.5)), [0, 0, 1]); s.fitTo(null); return F; }
const back = (s: Sewing, side: number, z: number, off: number): Frame => { const p = s.exit([side, s.a.trunkY, z], [0, 1, 0], off); return frame(p, vnorm(vmix(s.normalAt(p), [0, 1, 0], 0.5)), [0, 0, 1]); };
/** Sits where it sits, in one piece, however the skin below it bends. */
const stay = (s: Sewing, F: Frame): Skin => s.bodySkin(F.o);
/** Buttons down the front. */
function buttons(s: Sewing, c: Colour, side: number, from: number, to: number, n: number, off: number, r = 0.016): void { for (let i = 0; i < n; i++) { const F = front(s, side, mix(from, to, n > 1 ? i / (n - 1) : 0), off); s.paint(c, 'gloss', stay(s, F)).slab(F, oval(r, r, s.n(10)), 0.012, 0.004, plain); } }
/** A collar that lies on the shoulders: `wide` across, longer behind for sailors. */
function collar(s: Sewing, c: Colour, wide: number, behind = 0, tipIn = 0): void {
  const n = s.n(28); s.paint(c, 'cloth', null).sheet(n, 3, (u, v) => { const a = (u - 0.5) * 1.84 * PI + PI, t = 0.20 - (wide + behind * max(0, -cos(a)) ** 0.5) * v, d = s.neckPoint(max(-0.1, t), a, 0.026); if (t >= -0.1) return d; const out: V3 = [d[0] * (1 + 0.5 * v), d[1], d[2] + (t + 0.1) * 0.5]; return s.drape([out[0] * (1 - tipIn * v), out[1], out[2]], 0.030); });
}
/** A bow or a cravat at the throat. */
function ribbon(s: Sewing, c: Colour, w = 0.10, z = 0.215): void {
  const F = front(s, 0, z, 0.030); s.paint(c, 'cloth', CHEST); for (const k of [1, -1]) { s.slab(spin(F, 0), [[0, 0], [k * w, w * 0.55], [k * w, -w * 0.45]].map(([x, y]) => [x, y] as [number, number])[k > 0 ? 'slice' : 'reverse'](), 0.026, 0.006, plain); const G = spin(F, k * 0.35); s.slab(G, [[-0.022, 0], [-0.034, -w * 1.5], [0, -w * 1.25], [0.034, -w * 1.5], [0.022, 0]], 0.014, 0.004, plain); }
  s.ball(F.o, [0.026, 0.026, 0.026], s.n(9));
}
/** A tie. */
function tie(s: Sewing, c: Colour, long = 0.27): void { const F = front(s, 0, 0.225, 0.030), G = front(s, 0, 0.225 - long, 0.026), y = vnorm(vsub(F.o, G.o)), T: Frame = { o: F.o, y, x: vnorm(vcross(y, F.z)), z: vnorm(vcross(vnorm(vcross(y, F.z)), y)) }; s.paint(c, 'cloth', CHEST).slab(T, [[0.020, 0.012], [-0.020, 0.012], [-0.014, -0.03], [-0.036, -long * 0.82], [0, -long], [0.036, -long * 0.82], [0.014, -0.03]], 0.016, 0.005, plain); }

// ------------------------------------------------------------------------------------------------- hats and faces

/** The skin of the face at `x`, `y` (head space), `off` in front of it. */
function face(s: Sewing, x: number, y: number, off = 0): V3 { s.fitTo('head'); const p = s.exit(s.h(x, y, 0), [0, 0, 1], off); s.fitTo(null); return p; }
/** Something thin that sticks out of the corner of the mouth. */
function chew(s: Sewing, x: number, y: number, long: number, r: number): V3 { const p = face(s, x, y, -0.02), q = vadd(p, vnorm([0.45 * sign(x), -0.22, 1]), long); s.sweep([p, vadd(vmix(p, q, 0.5), [0, -0.012, 0]), q], [0, 1, 0], () => [r, r], 5); return q; }

/** A hat's place: `y` up from the middle of the head, tipped back by `tip` and to the side by `roll`. */
const crown = (s: Sewing, y: number, tip = -0.12, roll = 0, z = -0.02): Frame => frame(s.h(0.10 * roll, y, z), vnorm([roll, 1, tip]), [0, 0, 1]);
/** A brim: `dip` = curls down (+) or up (-) at the sides, `front` = down in front. */
function brim(s: Sewing, F: Frame, r0: number, r1: number, up: (a: number) => number, th = 0.014, ragged = 0): void {
  const H = s.a.headK; for (const k of [1, -1]) s.sheet(s.n(36), 4, (u, v) => { const a = u * TAU, r = mix(r0, r1 * (1 + ragged * sin(a * 11) * sin(a * 5 + 1)), v) * H; return place(F, sin(a) * r, cos(a) * r, (up(a) * v * v) * H + k * th * 0.5 * (1 - v * 0.6)); }, { wrap: true, flip: k > 0 });
}
const glasses = (s: Sewing, c: Colour, r = 0.108, dark?: Colour): void => {
  for (const k of [1, -1]) { const F = frame(face(s, k * 0.150, 0.0, 0.040), vnorm([k * 0.46, 0.02, 1])), H = s.a.headK; s.paint(c, 'gloss', HEAD).sweep(Array.from({ length: s.n(20) }, (_, i) => { const a = (i / s.n(20)) * TAU; return place(F, cos(a) * r * H, sin(a) * r * 0.94 * H, 0); }), F.z, () => [0.010 * H, 0.010 * H], 5, { loop: true }); if (dark) s.paint(dark, 'gloss').slab(F, oval(r * H, r * 0.94 * H, s.n(16)), 0.012, 0.004, plain); s.paint(c, 'gloss').sweep([place(F, k * r * H, 0.01, 0), s.h(k * 0.325, 0.03, 0.16), s.h(k * 0.335, 0.03, 0.02)], [0, 1, 0], () => [0.010, 0.007], 5); }
  s.paint(c, 'gloss').sweep([face(s, -0.050, 0.015, 0.05), face(s, 0, 0.02, 0.045), face(s, 0.050, 0.015, 0.05)], [0, 1, 0], () => [0.009, 0.009], 5);
};
const moustache = (s: Sewing, c: Colour, w: number, curl: number): void => { for (const k of [1, -1]) s.paint(c, 'hair', HEAD).sweep([...[[0.004, -0.098], [0.05, -0.112], [0.10, -0.110], [0.15, -0.095]].map(([x, y]) => face(s, k * x, y, 0.012)), vadd(face(s, k * 0.17, -0.09, 0.02), [k * w * 0.35, curl * 0.5, 0]), vadd(face(s, k * 0.17, -0.09, 0.02), [k * w * 0.55, curl * 1.4, 0.01])], [0, 0, 1], (t) => [0.016 * (1 - t) ** 0.6 + 0.003, 0.021 * (1 - t) ** 0.6 + 0.003], 6); };

// ------------------------------------------------------------------------------------------------- the lord

/** A cape with a collar like two wings, a jewel, and two teeth. It is the cape that people see first, so there is a lot of it. */
const lord: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY, st = stance(s), { up, front: fr } = st, at: V3 = vadd([0, Y + 0.02, 0.36], up, 0.02), wide = 1.50; s.cape = true;
  hang(s, c1, { at, r: [0.29, 0.29], stance: st, bone: 'chest', long: 1.24, flare: 0.50, thick: 0.035, open: 0.95, limbs: 'F', push: 0.55, scallop: [8, 0.17], folds: 1, n: 8, lining: c2, train: 0.10 });
  const way = (a: number): V3 => vadd([sin(a), 0, 0], fr, cos(a)); for (const [inside, c] of [[0, c1], [1, c2]] as const) s.paint(c, 'cloth', CHEST).sheet(s.n(28), 6, (u, v) => { const a = wide + (TAU - 2 * wide) * u, tip = 0.60 + 0.40 * max(abs(sin(a * 1.0 + PI / 2 + PI / 2)) ** 3, 0.55), r = 0.28 + 0.36 * v ** 0.9 - 0.022 * inside; return vadd(vadd(at, way(a), r), up, 0.60 * tip * v); }, { flip: inside === 1 });
  s.paint(c1, 'cloth', CHEST).sweep(Array.from({ length: s.n(26) }, (_, i) => { const a = wide - 0.05 + (TAU - 2 * wide + 0.1) * (i / (s.n(26) - 1)); return vadd(vadd(at, way(a), 0.31), up, 0.05); }), up, (t) => { const e = 0.25 + 0.75 * sin(PI * t) ** 0.4; return [0.125 * e, 0.065 * e]; }, s.n(8)); // a roll where the two meet
  s.paint(GOLD, 'metal', CHEST).ball(vadd(vadd(at, fr, 0.25), up, 0.0), [0.055, 0.055, 0.055], s.n(12)); s.paint(c2, 'gloss').ball(vadd(vadd(at, fr, 0.29), up, 0.0), [0.036, 0.036, 0.036], s.n(10));
  for (const k of [1, -1]) s.paint('#ffffff', 'gloss', HEAD).lathe(frame(face(s, k * 0.058, -0.125, -0.012), [k * 0.05, -1, 0.10], [0, 0, 1]), [[0, -0.01], [0.021, 0], [0.013, 0.045], [0, 0.085]], s.n(8));
};

// ------------------------------------------------------------------------------------------------- number 09

const DIGITS = { 0: [[-1, 1], [1, 1], [1, -1], [-1, -1], [-1, 1]], 9: [[1, 0.05], [-1, 0.05], [-1, 1], [1, 1], [1, -1], [-1, -1]] } as const;
function digits(s: Sewing, F: Frame, text: readonly (0 | 9)[], h: number, w: number): void { text.forEach((d, i) => { const x0 = (i - (text.length - 1) / 2) * h * 1.35, pts = DIGITS[d]; for (let k = 0; k + 1 < pts.length; k++) { const a = place(F, x0 + pts[k][0] * h * 0.42, pts[k][1] * h, 0), b = place(F, x0 + pts[k + 1][0] * h * 0.42, pts[k + 1][1] * h, 0), e = vnorm(vsub(b, a)); s.sweep([vadd(a, e, -w), vadd(b, e, w)], F.z, () => [0.012, w], 4); } }); }

/** The second of her two tails does what the first does, the other way round, and both keep apart. */
class Twin { private pairs: [THREE.Bone, THREE.Bone][]; private apart = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.52); private other = this.apart.clone().invert();
  constructor(bones: THREE.Bone[]) { const get = (n: string): THREE.Bone => bones.find((b) => b.name === n)!; this.pairs = Array.from({ length: TAIL_BONES }, (_, i) => [get(`tail${i}`), get(`twin${i}`)]); }
  move(): void { for (let i = 0; i < this.pairs.length; i++) { const [a, b] = this.pairs[i], q = a.quaternion; b.quaternion.set(q.x, -q.y, -q.z, q.w); if (i === 0) { a.quaternion.premultiply(this.apart); b.quaternion.premultiply(this.other); } } }
}
const popstar: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY, H = s.a.headK, pink = '#ff3f6c';
  trousers(s, c1, 0.34, 0.012, 0.006); shirt(s, CREAM, { sleeve: 0.10, neck: 0.22, hem: WAIST - 0.02 }); // shorts, and a blouse over them
  cut(s, c1, { off: 0.022, at: (q) => min((0.25 - q.arm) * 0.4, q.p[2] - WAIST + 0.04, 0.125 - q.p[2] - 0.35 * abs(q.p[0]), (0.28 - q.leg) * 0.3) }); // a bodice
  hang(s, c1, { at: [0, Y - 0.01, WAIST], r: [0.150, 0.132], bone: 'hips', long: 0.35, flare: 0.21, limbs: 'B', pleats: 14, lining: pink }); hang(s, CREAM, { at: [0, Y - 0.01, WAIST], r: [0.136, 0.118], bone: 'hips', long: 0.40, flare: 0.155, limbs: 'B', scallop: [22, 0.03] });
  belt(s, c2, WAIST + 0.01, 0.030, 0.026); collar(s, pink, 0.24, 0.10); ribbon(s, c2, 0.095);
  const R = reach(s); cut(s, c1, { off: (q) => 0.020 + 0.050 * max(0, (q.down - R.elbow) / R.elbow), at: (q) => (q.arm > 0.4 ? min(q.down - 0.56 * R.wrist, 0.98 * R.wrist - q.down) : -1) }); // sleeves of their own, wide at the hand, with a cherry edge
  cut(s, pink, { off: (q) => 0.022 + 0.052 * max(0, (q.down - R.elbow) / R.elbow), at: (q) => (q.arm > 0.4 ? min(q.down - 0.90 * R.wrist, 0.995 * R.wrist - q.down) : -1) });
  cut(s, CREAM, { off: 0.008, at: (q) => (q.leg > 0.5 ? q.down - 0.60 * R.ankle : -1) }); shoes(s, pink, 0.90, 0.022, c2); // long socks and boots
  s.paint(c2, 'gloss', CHEST); digits(s, back(s, 0, 0.03, 0.036), [0, 9], 0.062, 0.011); 
  const n = s.n(24), band: V3[] = Array.from({ length: n + 1 }, (_, i) => { const a = mix(-1.62, 1.62, i / n); return s.h(sin(a) * 0.350, 0.01 + cos(a) * 0.350, -0.01); }); s.paint(c1, 'gloss', HEAD).sweep(band, [0, 0, 1], () => [0.034 * H, 0.020 * H], 8); // headphones, with a microphone
  for (const k of [1, -1]) { const F = frame(s.h(k * 0.340, 0.0, -0.01), [k, 0, 0.05]); s.paint(c1, 'gloss').lathe(F, [[0, -0.05], [0.115 * H, -0.05], [0.120 * H, 0.03], [0.095 * H, 0.05], [0, 0.05]], s.n(18)); s.paint(c2, 'glow').lathe(F, [[0.085 * H, 0.045], [0.080 * H, 0.066], [0, 0.066]], s.n(16)); }
  s.paint(INK, 'gloss').sweep([s.h(-0.35, -0.06, 0.03), s.h(-0.31, -0.17, 0.20), face(s, -0.13, -0.17, 0.06)], [0, 1, 0], () => [0.010, 0.010], 5); s.paint(pink, 'gloss').ball(face(s, -0.12, -0.17, 0.065), 0.030, s.n(9));
  const t0 = s.a.tailRoot, seg = s.a.tailLen / TAIL_BONES, first = BONE_NAMES.length + s.extra.length, P = tailProfile(s.a.look); for (let i = 0; i < TAIL_BONES; i++) s.extra.push({ name: `twin${i}`, parent: i ? first + i - 1 : BONE.hips, rest: [t0[0], t0[1], t0[2] - i * seg] });
  const m = s.n(26), path: V3[] = Array.from({ length: m + 1 }, (_, i) => [t0[0], t0[1], t0[2] + 0.04 - (s.a.tailLen + 0.10) * (i / m)]), skin = (from: number, to: number) => (t: number): Skin => { const x = mix(from, to, t) * TAIL_BONES - 0.5, i = max(0, min(TAIL_BONES - 2, Math.floor(x))), f = min(1, max(0, x - i)); return [first + i, 1 - f, first + i + 1, f]; }, cutAt = Math.round(m * 0.72);
  const fat = (t: number): number => (t > 0.96 ? 0.35 : 1) * P(min(1, t)) * 0.82 + 0.004; s.paint('#ff4f7d', 'hair').sweep(path.slice(0, cutAt + 1), [1, 0, 0], (t) => [fat(t * cutAt / m), fat(t * cutAt / m)], s.n(10), { skin: skin(0, cutAt / m) }); s.paint('#fff6ef', 'hair').sweep(path.slice(cutAt), [1, 0, 0], (t) => [fat(mix(cutAt / m, 1, t)), fat(mix(cutAt / m, 1, t))], s.n(10), { skin: skin(cutAt / m, 1) });
  also(s, (bones) => new Twin(bones));
};

// ------------------------------------------------------------------------------------------------- the west

/** Boots four sizes too large (they are the point of him), a hat, a poncho, two spray bottles. */
const gunslinger: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY, H = s.a.headK, brown = '#6a3a22', R = reach(s);
  cut(s, brown, { off: (q) => 0.030 + 0.045 * max(0, 1 - (q.down - 0.62 * R.ankle) / (0.20 * R.ankle)), stuff: 'leather', at: (q) => (q.leg > 0.5 ? q.down - 0.60 * R.ankle : -1) });
  for (const L of ['L', 'R'] as const) { // the foot of each boot: long, pointed, turned up at the toe, with a heel and a spur
    const b = s.a.joints[`toesB${L}` as BoneName], T = on(BONE[`toesB${L}` as BoneName]), A = on(BONE[`footB${L}` as BoneName]), an = s.a.joints[`footB${L}` as BoneName]; s.paint(brown, 'leather', T).sweep([[0, 0.085, -0.08], [0, 0.088, 0.02], [0, 0.078, 0.14], [0, 0.066, 0.24], [0, 0.075, 0.31], [0, 0.095, 0.35]].map((p) => vadd(b, [p[0], p[1] - b[1], p[2]])), [1, 0, 0], (t) => [mix(0.108, 0.016, t ** 2.4), mix(0.084, 0.016, t ** 1.6)], s.n(12));
    s.paint(c2, 'leather', T).slab(frame([b[0], 0.010, b[2] + 0.10], [0, 1, 0], [0, 0, 1]), [[0.10, -0.12], [0.112, 0.05], [0.06, 0.19], [0, 0.245], [-0.06, 0.19], [-0.112, 0.05], [-0.10, -0.12]], 0.026, 0.006, plain); s.paint(INK, 'leather', A).slab(frame([an[0], 0.035, an[2] + 0.02], [0, 1, 0], [0, 0, 1]), oval(0.062, 0.062, s.n(12)), 0.09, 0.008, plain);
    s.paint(GOLD, 'metal', A).slab(frame([an[0], 0.11, an[2] - 0.125], [1, 0, 0]), Array.from({ length: 12 }, (_, i) => { const r = i & 1 ? 0.022 : 0.050, a = (i / 12) * TAU; return [cos(a) * r, sin(a) * r] as [number, number]; }), 0.014, 0.003, plain); s.sweep([[-0.06, 0], [-0.05, -0.10], [0, -0.125], [0.05, -0.10], [0.06, 0]].map(([x, z]): V3 => [an[0] + x, 0.115, an[2] + z]), [0, 1, 0], () => [0.012, 0.008], 5);
  }
  belt(s, brown, WAIST - 0.09, 0.028, 0.030); s.paint(GOLD, 'metal', HIPS).slab(front(s, 0, WAIST - 0.09, 0.048), [[0.042, 0.032], [-0.042, 0.032], [-0.042, -0.032], [0.042, -0.032]], 0.016, 0.006, plain);
  for (const k of [1, -1]) { const F: Frame = frame([k * 0.235 * s.a.width, Y - 0.03, WAIST - 0.17], [0, 0, 1], [0, 1, 0]); s.paint(brown, 'leather', HIPS).lathe(F, [[0.050, -0.085], [0.066, -0.07], [0.068, 0.02], [0.060, 0.025]], s.n(12)); s.paint(k > 0 ? '#58c8e8' : '#8fdc6a', 'gloss').lathe(F, [[0.052, -0.06], [0.054, 0.035], [0.026, 0.075], [0.024, 0.10], [0, 0.10]], s.n(12)); s.paint('#f4f4f8', 'gloss').sweep([vadd(F.o, [0, 0.03, 0.115]), vadd(F.o, [0, -0.075, 0.118])], [1, 0, 0], () => [0.026, 0.020], 6); s.paint('#ff5a4a', 'gloss').sweep([vadd(F.o, [0, -0.028, 0.10]), vadd(F.o, [0, -0.044, 0.045])], [1, 0, 0], () => [0.012, 0.009], 5); }
  const P = { at: [0, Y + 0.005, 0.335] as V3, r: [0.095, 0.105] as [number, number], bone: 'chest' as const, limbs: 'F' as const, n: 10, push: 0.85 }; hang(s, c1, { ...P, long: 0.44, flare: 0.30, lining: '#7c2c20', folds: 0.6 }); // a poncho in three stripes, one inside the other
  for (const [a, b, c] of [[0.40, 0.355, c2], [0.33, 0.30, '#3a5a6a'], [0.275, 0.225, c2]] as const) stripe(s, c, P, a, b, 0.44, 0.30);
  s.paint('#c8a878', 'cloth', null).strap(s.loop(s.neck(0.30).c, s.neck(0.30).throat, [1, 0, 0], 0.012, s.n(20)), 0.045, 0.020);
  const F = crown(s, 0.225, -0.20, 0.05, -0.04), hat = '#7a5232'; s.paint(hat, 'leather', HEAD); brim(s, F, 0.17, 0.47, (a) => 0.16 * abs(sin(a)) ** 2.2 - 0.075 * abs(cos(a)) ** 2, 0.022);
  s.sheet(s.n(24), 6, (u, v) => { const a = u * TAU, dent = 1 - 0.30 * max(0, cos(a)) * v ** 3, r = mix(0.205, 0.150, v ** 1.5) * H * dent * (v > 0.98 ? 0.25 : 1); return place(F, sin(a) * r, cos(a) * r * 1.12, (0.205 * min(1, v * 1.12) - (v > 0.98 ? 0.045 : 0) - 0.02 * abs(sin(a)) * v) * H); }, { wrap: true }); s.paint(INK, 'leather').sheet(s.n(24), 1, (u, v) => { const a = u * TAU, r = mix(0.214, 0.205, v) * H; return place(F, sin(a) * r, cos(a) * r * 1.12, mix(0.012, 0.058, v) * H); }, { wrap: true }); // the hat
  s.paint(STRAW, 'cloth').ball(chew(s, 0.10, -0.150, 0.21, 0.008), [0.018, 0.014, 0.032], 7); // a stalk of grass to chew on
};
/** A stripe on a hanging ring of cloth, moving with it. Goes right after `hang` of the ring it belongs to: it uses its bones. */
function stripe(s: Sewing, c: Colour, o: { at: V3; r: [number, number]; n: number; bone: 'hips' | 'chest' }, from: number, to: number, long: number, flare: number): void {
  const n = o.n, first = BONE_NAMES.length + s.extra.length - n, parent = BONE[o.bone]; s.paint(c, 'cloth').sheet(s.n(36), 2, (u, v) => { const a = u * TAU, L = mix(from, to, v), k = L / long, r = flare * k ** 0.8 + 0.012, fold = 0.6 * 0.05 * k * sin(a * 7 + 0.6 * sin(a * 3)); return [sin(a) * (o.r[0] + r + fold), o.at[1] - cos(a) * (o.r[1] + r + fold), o.at[2] - L + 0.004]; }, { wrap: true, flip: true, skin: (u, v) => { const x = u * n, i = Math.floor(min(x, n - 1e-6)), f = x - i, k = f * f * (3 - 2 * f), w = min(1, mix(from, to, v) / long / 0.22), W = w * w * (3 - 2 * w); return [first + i, W * (1 - k), first + ((i + 1) % n), W * k, parent, 1 - W].filter((_, e, all) => all[e | 1] > 1e-3); } });
}

// ------------------------------------------------------------------------------------------------- the ice age

/** A skin over one shoulder, a tooth on a string, a brow that meets in the middle, and a club on his back. */
const pelt = (c: Colour, c2: Colour, short: boolean): Maker => (s) => {
  const Y = s.a.trunkY, H = s.a.headK, zig = (a: number): number => 0.030 * abs(sin(a * 9)); cut(s, c, { off: 0.050, stuff: 'leather', at: (q) => min((0.45 - q.arm) * 0.35, (0.75 - q.leg) * 0.3, tailless(q), q.p[2] + (short ? 0.24 : 0.36) - zig(Math.atan2(q.p[0], q.p[1] - Y)), 0.24 - q.p[2] - 0.55 * q.p[0] * (q.n[1] > -0.2 ? 1 : 0.6)) });
  for (const [x, z, r] of [[0.10, 0.02, 0.040], [-0.09, -0.10, 0.048], [0.02, -0.20, 0.036], [-0.05, 0.10, 0.030], [0.13, -0.15, 0.030]] as const) { const F = back(s, x, z, 0.054); s.paint(c2, 'leather', stay(s, F)).slab(F, Array.from({ length: s.n(9) }, (_, i) => { const a = (i / s.n(9)) * TAU, k = r * (1 + 0.22 * sin(a * 3 + x * 30)); return [cos(a) * k, sin(a) * k] as [number, number]; }), 0.010, 0.003, plain); }
};
const tooth: Maker = (s) => { s.paint('#6a4a30', 'leather', null).strap(s.loop(s.neck(0.16).c, s.neck(0.16).throat, [1, 0, 0], 0.016, s.n(26)), 0.010, 0.010); for (const [a, k] of [[0, 1.5], [0.42, 0.85], [-0.42, 0.85]] as const) { const p = s.neckPoint(0.10, a, 0.040); s.paint('#fff2d4', 'gloss', CHEST).lathe(frame(p, vnorm([sin(a) * 0.3, -1, 0.35]), [0, 0, 1]), [[0, -0.02], [0.022 * k, -0.012], [0.019 * k, 0.03 * k], [0, 0.075 * k]], s.n(8)); } };
const heavyBrow = (s: Sewing, c: Colour): void => { s.paint(c, 'hair', HEAD).sweep(Array.from({ length: s.n(20) }, (_, i) => { const x = mix(-0.265, 0.265, i / (s.n(20) - 1)), y = 0.128 - 0.9 * max(0, abs(x) - 0.12) ** 1.5 - 0.022 * max(0, 1 - abs(x) / 0.05); return face(s, x, y, -0.004); }), [0, 0, 1], (t) => { const e = sin(PI * (0.10 + 0.80 * t)) ** 0.5 * s.a.headK; return [0.050 * e, 0.052 * e]; }, s.n(9)); };
const club: Maker = (s) => { const Y = s.a.trunkY, F = back(s, 0, 0.02, 0.10), a = vadd(F.o, [0.24, 0.015, -0.34]), b = vadd(F.o, [-0.26, 0.05, 0.40]); s.paint('#8a5a34', 'leather', CHEST).sweep(Array.from({ length: 8 }, (_, i) => vmix(a, b, i / 7)), [0, 1, 0], (t) => { const r = 0.030 + 0.072 * t ** 1.7 * (t > 0.97 ? 0.75 : 1); return [r, r]; }, s.n(10)); s.paint('#d8d4c8', 'gloss'); for (const [t, e] of [[0.72, 1], [0.86, -1], [0.80, 0.2]] as const) { const p = vmix(a, b, t); s.lathe(frame(vadd(p, [0, 0.085, 0.02 * e]), vnorm([0.4 * e, 1, 0.2 * e])), [[0.024, -0.02], [0, 0.055]], 7); } };
const caveman: Maker = (s, c1, c2) => { pelt(c1, c2, false)(s, c1, c2); tooth(s, c1, c2); heavyBrow(s, '#7d4626'); club(s, c1, c2); };
const cavewoman: Maker = (s, c1, c2) => { pelt(c1, '#5a3a24', true)(s, c1, c2); const a = s.h(-0.13, 0.33, 0.05), b = s.h(0.13, 0.36, 0.05), d = vnorm(vsub(b, a)); s.paint(c2, 'gloss', HEAD).sweep([a, b], [0, 0, 1], () => [0.017, 0.017], 7); for (const [p, k] of [[a, -1], [b, 1]] as const) for (const e of [1, -1]) s.ball(vadd(vadd(p, d, k * 0.012), [0, 0, 1], e * 0.022), 0.028, 7); }; // a bone in the hair
/** It took forty thousand years, and it was worth it. */
const icecream: Maker = (s) => { const b = s.a.joints.toesFL, F = frame(vadd(b, [-0.075, 0.05, 0.075]), [0, 1, 0], [0, 0, 1]); s.paint('#d89a4a', 'bread', on(BONE.toesFL)).lathe(F, [[0, -0.20], [0.072, 0.040], [0.078, 0.055], [0, 0.055]], s.n(12)); s.paint('#ffb8cc', 'gloss').ball(vadd(F.o, [0, 0.100, 0]), 0.090, s.n(12)); s.paint('#fff2d8', 'gloss').ball(vadd(F.o, [0, 0.210, 0]), 0.075, s.n(12)); s.paint('#e8283c', 'gloss').ball(vadd(F.o, [0, 0.295, 0]), 0.030, s.n(8)); };

// ------------------------------------------------------------------------------------------------- class 2-B

const uniform = (skirt: boolean): Maker => (s, c1, c2) => {
  const Y = s.a.trunkY; if (skirt) hang(s, c1, { at: [0, Y - 0.01, WAIST], r: [0.146, 0.128], bone: 'hips', long: 0.53, flare: 0.15, limbs: 'B', pleats: 12, lining: c1 }); else trousers(s, c1, 1.0, 0.016, 0.020); belt(s, skirt ? c1 : INK, WAIST + 0.01, 0.032, 0.026);
  shirt(s, CREAM, { hem: WAIST - 0.02, sleeve: skirt ? 0.96 : 0.44, neck: 0.18 }); const R = reach(s); if (skirt) cut(s, c1, { off: 0.034, at: (q) => (q.arm > 0.4 ? min(q.down - 0.84 * R.wrist, 0.98 * R.wrist - q.down) : -1) });
  if (skirt) { collar(s, c1, 0.30, 0.42, -0.1); ribbon(s, c2, 0.090); } else { collar(s, CREAM, 0.18); tie(s, c2); }
  cut(s, skirt ? c1 : CREAM, { off: 0.008, at: (q) => (q.leg > 0.5 ? q.down - (skirt ? 0.62 : 0.86) * R.ankle : -1) }); shoes(s, '#5a3228', 1.0, 0.018);
  const B = back(s, 0, -0.02, 0.105), w = 0.125, h = 0.155; s.paint(skirt ? '#8a3a30' : '#2a2a34', 'leather', CHEST).slab(B, [[w, -h], [w + 0.012, 0.02], [w * 0.9, h], [-w * 0.9, h], [-w - 0.012, 0.02], [-w, -h]], 0.13, 0.026, plain); s.slab({ ...B, o: place(B, 0, 0.062, 0.068) }, [[w * 0.98, -0.07], [w * 0.94, 0.085], [-w * 0.94, 0.085], [-w * 0.98, -0.07]], 0.024, 0.010, plain); s.paint(GOLD, 'metal').slab({ ...B, o: place(B, 0, -0.008, 0.082) }, [[0.02, -0.018], [0.02, 0.018], [-0.02, 0.018], [-0.02, -0.018]], 0.014, 0.004, plain); // the bag they all wear on their backs: this is what one sees while overtaking
};
/** A slice of toast between the teeth. */
const breakfast: Maker = (s) => { const H = s.a.headK, z = vnorm([0.10, 0.90, 0.34]), w = 0.118 * H, h = 0.125 * H, F = spin(frame(vadd(face(s, 0.01, -0.145), [0.01, -0.01, h * 0.72]), z, [0, 0, 1]), 0.12); const slice: [number, number][] = [[w * 0.86, -h], [w * 0.90, h * 0.30], [w * 1.08, h * 0.55], [w * 0.98, h * 0.95], [w * 0.45, h * 1.12], [-w * 0.45, h * 1.12], [-w * 0.98, h * 0.95], [-w * 1.08, h * 0.55], [-w * 0.90, h * 0.30], [-w * 0.86, -h]]; s.paint('#c8843c', 'gloss', HEAD).slab(F, slice, 0.034 * H, 0.008, plain); s.paint('#ffe2a0', 'gloss').slab(F, slice.map(([x, y]) => [x * 0.84, y * 0.84]), 0.042 * H, 0.004, plain); s.paint('#fff6b0', 'gloss').slab({ ...F, o: place(F, 0.012, 0.01, 0.022 * H) }, [[0.028, -0.024], [0.028, 0.024], [-0.028, 0.024], [-0.028, -0.024]], 0.018, 0.005, plain); };

// ------------------------------------------------------------------------------------------------- the sea

/** Scales from the ribs down, a tail fin, a fin on each forearm and one on the head. */
const fishtail: Maker = (s, c1, c2) => {
  const J = s.a.joints, t0 = s.a.tailRoot, end = t0[2] - s.a.tailLen, P = tailProfile(s.a.look), R = reach(s), z0 = -0.02, Y = s.a.trunkY;
  cut(s, c1, { off: 0.012, stuff: 'gloss', at: (q) => min(z0 + 0.018 * sin(Math.atan2(q.p[0], q.p[1] - Y) * 8) - q.p[2], (0.4 - q.arm) * 0.3) });
  s.paint(c2, 'gloss', null); for (let i = 0; i < 11; i++) { const t = i / 11, z = mix(z0 - 0.10, end + 0.12, t), up = z > t0[2] ? s.exit([0, Y, z], [0, 1, 0], 0.012)[1] : t0[1] + P((t0[2] - z) / s.a.tailLen) + 0.012, r = mix(0.052, 0.024, t); s.slab(frame([0, up + 0.004, z], [0, 1, 0.1], [0, 0, 1]), [[r, r * 0.6], [-r, r * 0.6], [-r * 0.8, -r * 0.5], [0, -r], [r * 0.8, -r * 0.5]], 0.014, 0.004, plain); for (const k of [1, -1]) if (i < 7) { const p = z > t0[2] ? s.exit([0, Y, z - 0.03], vnorm([k * 0.75, 0.66, 0]), 0.012) : vadd([0, t0[1], z - 0.03], vnorm([k * 0.75, 0.66, 0]), P((t0[2] - z + 0.03) / s.a.tailLen) + 0.012); s.slab(frame(p, vnorm([k * 0.75, 0.66, 0.05]), [0, 0, 1]), [[r, r * 0.6], [-r, r * 0.6], [-r * 0.8, -r * 0.5], [0, -r], [r * 0.8, -r * 0.5]], 0.014, 0.004, plain); } }
  const fin = (F: Frame, w: number, h: number, ribs: number, skin: Skin): void => { const n = s.n(ribs * 4); for (const k of [1, -1]) s.paint(c2, 'gloss', skin).sheet(n, 3, (u, v) => { const a = (u - 0.5) * 2, r = h * (1 - 0.12 * abs(sin(u * ribs * PI))) * v; return place(F, a * w * v, r * (0.72 + 0.28 * abs(a) ** 1.5), k * 0.010 * (1 - v) + 0.010 * k * abs(cos(u * ribs * PI)) * (1 - v)); }, { flip: k > 0 }); };
  const last = on(BONE[`tail${TAIL_BONES - 1}` as BoneName]); fin(frame([0, t0[1], end + 0.10], [0, 1, 0], [0, 0, -1]), 0.36, 0.40, 9, last); s.paint(c1, 'gloss', last); for (const k of [1, -1]) s.sweep([[0, 0, 0.12], [0.10, 0, -0.03], [0.22, 0, -0.20], [0.33, 0, -0.31]].map((p) => vadd([0, t0[1], end], [p[0] * k, 0, p[2]])), [0, 1, 0], (t) => [0.026 * (1 - t) + 0.006, 0.05 * (1 - t) + 0.008], 6);
  for (const L of ['L', 'R'] as const) { const k = L === 'L' ? 1 : -1, w = J[`footF${L}` as BoneName]; fin(frame(vadd(vmix(J[`lowerF${L}` as BoneName], w, 0.6), [k * 0.02, 0, -0.01]), [k, 0, 0], [0, 0.35, -1]), 0.07, 0.15, 4, on(BONE[`lowerF${L}` as BoneName])); } fin(frame(s.h(0, 0.27, -0.08), [1, 0, 0], [0, 1, -0.6]), 0.15, 0.17, 5, HEAD);
};

// ------------------------------------------------------------------------------------------------- the circus

const tophat = (s: Sewing, c: Colour, band: Colour, F: Frame, k = 1): void => { const H = s.a.headK * k; s.paint(c, 'gloss', HEAD); brim(s, F, 0.15 * k, 0.29 * k, (a) => 0.055 * abs(sin(a)) ** 2, 0.022); s.lathe(F, [[0.188 * H, 0], [0.176 * H, 0.10 * H], [0.198 * H, 0.30 * H], [0.190 * H, 0.318 * H], [0, 0.318 * H]], s.n(20)); s.paint(band, 'cloth').lathe(F, [[0.196 * H, 0.008], [0.186 * H, 0.075 * H]], s.n(20)); };
const ringmaster: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY; trousers(s, CREAM, 0.8, 0.012, 0.008); shoes(s, INK, 0.62, 0.026); shirt(s, CREAM, { neck: 0.25, sleeve: 0.9, off: 0.008 }); cut(s, c2, { off: 0.018, at: (q) => min((0.2 - q.arm) * 0.4, q.p[2] - WAIST + 0.04, (0.3 - q.leg) * 0.3, 0.14 - q.p[2], q.n[1] < 0 ? 0.14 - abs(q.p[0]) : -1) });
  shirt(s, c1, { hem: WAIST - 0.01, sleeve: 0.94, neck: 0.10, off: 0.030, open: 0.075 }); hang(s, c1, { at: [0, Y - 0.005, WAIST + 0.01], r: [0.175, 0.158], bone: 'hips', long: 0.62, flare: 0.13, open: 1.25, limbs: 'B', lining: INK, n: 6 }); ribbon(s, INK, 0.085);
  for (const k of [1, -1]) { buttons(s, c2, k * 0.105, 0.10, -0.14, 3, 0.044, 0.019); const j = s.a.joints[k > 0 ? 'upperFL' : 'upperFR'], F = frame(vadd(j, [k * 0.03, 0.055, 0.10]), [k * 0.35, 0.1, 1], [0, 1, 0]); s.paint(c2, 'metal', on(k > 0 ? BONE.scapL : BONE.scapR)).lathe(F, [[0.105, -0.02], [0.098, 0.02], [0, 0.034]], s.n(16)); }
  gloves(s, CREAM); moustache(s, INK, 0.16, 0.07); tophat(s, INK, c1, crown(s, 0.245, -0.18, 0.10, -0.04), 1.08);
};
/** Balls: three, in the air as long as he juggles, and in nobody's way otherwise. */
class Balls { private b: THREE.Bone[]; private size: number; constructor(bones: THREE.Bone[], size: number) { this.b = bones.filter((x) => x.name.startsWith('ball')); this.size = size; }
  move(_dt: number, c: Actor, act: string): void { const up = act === 'juggle'; for (let i = 0; i < this.b.length; i++) { const b = this.b[i]; b.scale.setScalar(up ? 1 : 1e-3); if (!up) continue; const n = c.time * 1.974 * (2 / 3) + i * (2 / 3), k = Math.floor(n), f = n - k, side = k & 1 ? -1 : 1; b.position.set(this.size * side * 0.30 * (1 - 2 * f), this.size * (0.98 + 4 * 0.98 * f * (1 - f)), this.size * 0.56); } } }
const clown: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY, H = s.a.headK, R = reach(s); // one piece, one colour to the left and one to the right, much too wide
  for (const [k, c] of [[1, c1], [-1, c2]] as const) { cut(s, c, { off: (q) => 0.030 + 0.055 * sin(PI * min(1, max(0, (q.leg > 0.25 ? q.down / R.ankle : 0)))) * min(1, q.leg * 1.3), at: (q) => min(q.leg > 0.25 ? 0.95 * R.ankle - q.down : q.p[2] + 0.6, q.p[0] * k + 0.012, tailless(q), (0.3 - q.arm) * 0.3, NECK - 0.02 - q.p[2]) }); cut(s, k > 0 ? c2 : c1, { off: (q) => 0.030 + 0.040 * sin(PI * min(1, max(0, q.down / R.wrist))), at: (q) => (q.arm > 0.3 ? min(0.93 * R.wrist - q.down, q.p[0] * k) : (q.arm - 0.3) * 0.3) }); }
  for (const z of [0.12, -0.02, -0.16]) { const F = front(s, 0, z, 0.058); s.paint(CREAM, 'yarn', stay(s, F)).ball(F.o, 0.044, s.n(10)); }
  const ruff = (F: Frame, r0: number, r1: number, n: number, skin: Skin, c: Colour): void => { for (const k of [1, -1]) s.paint(c, 'cloth', skin).sheet(s.n(n * 4), 2, (u, v) => { const a = u * TAU, r = mix(r0, r1, v); return place(F, cos(a) * r, sin(a) * r, 0.032 * v * cos(a * n) + k * 0.006); }, { wrap: true, flip: k < 0 }); }; const N = s.neck(0.26); ruff(frame(N.c, N.axis, [0, -1, 0]), 0.09, 0.27, 11, on(BONE.neck), CREAM);
  for (const L of ['L', 'R'] as const) { const b = s.a.joints[`toesB${L}` as BoneName], T = on(BONE[`toesB${L}` as BoneName]); s.paint('#e8283c', 'gloss', T).sweep([[0, 0.07, -0.18], [0, 0.085, -0.06], [0, 0.08, 0.08], [0, 0.095, 0.20], [0, 0.10, 0.30], [0, 0.095, 0.36]].map((p) => vadd(b, [p[0], p[1] - b[1], p[2]])), [1, 0, 0], (t) => { const e = 0.085 + 0.055 * sin(PI * max(0, t * 1.35 - 0.38)); return [e * (t > 0.98 ? 0.5 : 1), (e * 0.82) * (t > 0.98 ? 0.5 : 1)]; }, s.n(12)); s.paint(CREAM, 'leather').slab(frame([b[0], 0.006, b[2] + 0.08], [0, 1, 0], [0, 0, 1]), oval(0.115, 0.29, s.n(16)), 0.026, 0.006, plain); }
  gloves(s, '#ffffff', 0.92, 0.022); s.paint('#ff2f3f', 'gloss', HEAD).ball(face(s, 0, -0.055, 0.020), 0.062 * H, s.n(12)); for (const k of [1, -1]) { s.paint(k > 0 ? c1 : c2, 'yarn'); for (const [x, y, z, r] of [[0.335, 0.06, -0.06, 0.115], [0.355, -0.05, -0.02, 0.095], [0.30, 0.14, -0.13, 0.085]] as const) s.ball(s.h(k * x, y, z), r * H, s.n(10)); }
  const F = crown(s, 0.27, 0.02, 0.22, 0.02); s.paint(c1, 'cloth', HEAD).lathe(F, [[0.115 * H, 0], [0.012, 0.30 * H]], s.n(16)); s.paint(CREAM, 'yarn'); for (const t of [0.02, 0.30]) s.ball(place(F, 0, t < 0.1 ? 0.10 * H : 0, t * H), t < 0.1 ? 0.034 : 0.046, s.n(9));
  if (!s.extra.some((e) => e.name.startsWith('ball'))) { const first = BONE_NAMES.length + s.extra.length; for (let i = 0; i < 3; i++) { s.extra.push({ name: `ball${i}`, parent: BONE.root, rest: [0, 1, 0.4] }); s.paint(['#ffd23f', '#ff5a8a', '#4ad0a0'][i], 'gloss', on(first + i)).ball([0, 1, 0.4], 0.072, s.n(12)); } also(s, (bones, size) => new Balls(bones, size)); }
};

// ------------------------------------------------------------------------------------------------- the rest of the cast

/** Trench coat, collar up, hat down. It rains wherever he goes. */
const detective: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY, H = s.a.headK, st = TALL; trousers(s, c2, 1, 0.012, 0.014); shoes(s, INK); shirt(s, CREAM, { neck: 0.2, sleeve: 0.4 }); tie(s, '#7a2a30', 0.2); shirt(s, c1, { hem: WAIST - 0.02, neck: 0.06, dip: 0.13, off: 0.034, sleeve: 0.98 }); hang(s, c1, { at: [0, Y - 0.005, WAIST], r: [0.178, 0.162], bone: 'hips', long: 0.70, flare: 0.17, open: 0.14, limbs: 'B', lining: '#8a7448', folds: 0.5, n: 9 });
  belt(s, c2, WAIST, 0.030, 0.050); s.paint(GOLD, 'metal', HIPS).slab(front(s, 0.03, WAIST, 0.066), [[0.034, 0.034], [-0.034, 0.034], [-0.034, -0.034], [0.034, -0.034]], 0.014, 0.005, plain); for (const k of [1, -1]) buttons(s, c2, k * 0.065, 0.06, -0.10, 2, 0.050, 0.018);
  for (const inside of [0, 1]) s.paint(c1, 'cloth', CHEST).sheet(s.n(26), 4, (u, v) => { const a = 0.55 + (TAU - 1.1) * u, r = 0.125 + 0.085 * v - 0.010 * inside; return vadd(vadd([sin(a) * r, Y + 0.01, 0.27], st.front, cos(a) * r), st.up, v * (0.19 + 0.05 * cos(a))); }, { flip: inside === 1 }); // the collar
  const F = crown(s, 0.215, 0.04, -0.10, -0.01), hat = '#5a4c3c'; s.paint(hat, 'cloth', HEAD); brim(s, F, 0.17, 0.385, (a) => 0.075 * max(0, -cos(a)) - 0.085 * max(0, cos(a)) ** 2, 0.020); s.sheet(s.n(24), 6, (u, v) => { const a = u * TAU, r = mix(0.208, 0.150, v ** 1.6) * H * (1 - 0.32 * max(0, cos(a)) * v ** 2) * (v > 0.98 ? 0.2 : 1); return place(F, sin(a) * r, cos(a) * r * 1.14, (0.195 * min(1, v * 1.12) - (v > 0.98 ? 0.05 : 0)) * H); }, { wrap: true }); s.paint(INK, 'cloth').sheet(s.n(24), 1, (u, v) => { const a = u * TAU, r = mix(0.217, 0.209, v) * H; return place(F, sin(a) * r, cos(a) * r * 1.14, mix(0.010, 0.066, v) * H); }, { wrap: true });
  s.paint('#e85a8a', 'gloss', HEAD).ball(chew(s, 0.10, -0.150, 0.10, 0.008), 0.030, s.n(8)); // a lollipop; he is trying to give up catnip
};
const antenna: Maker = (s, c1, c2) => {
  const H = s.a.headK; s.paint(c1, 'metal', HEAD).lathe(frame(s.h(0, 0.275, 0), [0, 1, -0.1]), [[0.075 * H, 0], [0.066 * H, 0.035], [0.014, 0.045], [0.011, 0.20], [0, 0.20]], s.n(12)); s.paint(c2, 'glow').ball(s.h(0, 0.275 + 0.225 / H, -0.022), 0.046, s.n(10)); // aerial, ears, a lamp on the chest, bolts
  for (const k of [1, -1]) { const F = frame(s.h(k * 0.330, 0.01, -0.02), [k, 0, 0]); s.paint(c1, 'metal', HEAD).lathe(F, [[0.105 * H, -0.05], [0.105 * H, 0.012], [0.080 * H, 0.030], [0, 0.030]], s.n(8)); s.paint(c2, 'glow').lathe(F, [[0.045 * H, 0.026], [0.038 * H, 0.042], [0, 0.042]], s.n(10)); }
  s.paint(c1, 'metal', null).strap(s.loop(s.neck(0.18).c, s.neck(0.18).throat, [1, 0, 0], 0.014, s.n(26)), 0.042, 0.022); const P = s.neckPoint(-0.05, 0, 0.0), F = frame(vadd(P, [0, -0.06, 0.02]), vnorm([0, -0.35, 1])); s.paint(c1, 'metal', CHEST).slab(F, oval(0.090, 0.090, s.n(16)), 0.05, 0.010, plain); s.paint(c2, 'glow').slab({ ...F, o: place(F, 0, 0, 0.024) }, oval(0.058, 0.058, s.n(14)), 0.024, 0.008, plain);
  const B = back(s, 0, -0.04, 0.028); s.paint(c1, 'metal', null).slab(B, [[0.10, -0.13], [0.10, 0.13], [-0.10, 0.13], [-0.10, -0.13]], 0.045, 0.012, plain); s.paint(c2, 'glow'); for (const [x, y] of [[0.045, 0.07], [0, 0.07], [-0.045, 0.07]] as const) s.slab({ ...B, o: place(B, x, y, 0.022) }, oval(0.016, 0.016, s.n(8)), 0.018, 0.004, plain); s.paint(INK, 'gloss').slab({ ...B, o: place(B, 0, -0.035, 0.022) }, [[0.066, -0.05], [0.066, 0.05], [-0.066, 0.05], [-0.066, -0.05]], 0.012, 0.004, plain);
};
/** One ring of fried squid. It answers him, he says. */
const squidring: Maker = (s, c1, c2) => {
  const b = s.a.joints.toesFL, F = frame(vadd(b, [-0.02, 0.155, 0.075]), [0.25, 0.10, 1], [0, 1, 0]), n = s.n(26), skin = on(BONE.toesFL); s.paint(c1, 'bread', skin).sweep(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = 0.100 + 0.006 * sin(a * 5); return place(F, cos(a) * r, sin(a) * r, 0); }), F.z, (t) => { const k = 1 + 0.12 * sin(t * TAU * 7) * sin(t * TAU * 3); return [0.036 * k, 0.034 * k]; }, s.n(9), { loop: true });
  s.paint(c2, 'bread'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.10; s.ball(place(F, cos(a) * r, sin(a) * r, 0.032), 0.012, 5); } const zig = (a: number): number => 0.035 * abs(sin(a * 6)); cut(s, '#a89a80', { off: 0.016, at: (q) => min(-0.18 - q.p[2] + zig(Math.atan2(q.p[0], q.p[1] - s.a.trunkY)), tailless(q), 0.20 * reach(s).ankle + zig(q.p[2] * 9) - (q.leg > 0.2 ? q.down : 0)) });
};
const scarecrow: Maker = (s, c1, c2) => {
  const Y = s.a.trunkY, H = s.a.headK, R = reach(s), wood = '#7a5a3e'; s.paint(wood, 'leather', CHEST).sweep([[-0.98, 0.10, 0.262], [-0.3, 0.115, 0.268], [0.4, 0.11, 0.262], [0.98, 0.10, 0.272]].map(([x, y, z]): V3 => [x, Y + y, z]), [0, 1, 0], () => [0.036, 0.036], s.n(7)); s.sweep([[0, 0.19, -1.0], [0.012, 0.185, -0.3], [0, 0.175, 0.44]].map(([x, y, z]): V3 => [x, Y + y, z]), [0, 1, 0], (t) => [0.046 - 0.008 * t, 0.046 - 0.008 * t], s.n(7));
  trousers(s, '#4a5a78', 0.86, 0.022, 0.030); shirt(s, c2, { sleeve: 0.86, off: 0.026, stuff: 'cloth', neck: 0.14, hem: -0.30 }); for (const [x, z, r] of [[0.07, 0.06, 0.044], [-0.07, -0.08, 0.040]] as const) { const F = front(s, x, z, 0.036); s.paint(STRAW, 'cloth', stay(s, F)).slab(F, [[r, -r], [r, r * 0.9], [-r, r], [-r * 0.9, -r]], 0.012, 0.004, plain); } belt(s, '#c8a868', WAIST + 0.01, 0.026, 0.034);
  const tuft = (o: V3, d: V3, n: number, len: number, w: number, skin: Skin): void => { s.paint(STRAW, 'gloss', skin); const F = frame(o, d); for (let i = 0; i < n; i++) { const a = i * 2.399, k = 0.35 + 0.65 * ((i * 0.618) % 1), r = w * k, base = place(F, cos(a) * r, sin(a) * r, 0); s.sweep([base, place(F, cos(a) * r * 1.9, sin(a) * r * 1.9, len * (0.7 + 0.5 * ((i * 0.37) % 1)))], F.x, (t) => [0.011 * (1 - 0.6 * t), 0.007], 4); } };
  for (const L of ['L', 'R'] as const) { const J = (n: string): V3 => s.a.joints[`${n}${L}` as BoneName], e = J('lowerF'), w = J('footF'), kn = J('lowerB'), an = J('footB'); tuft(vmix(e, w, 0.72), vnorm(vsub(w, e)), 11, 0.15, 0.052, on(BONE[`lowerF${L}` as BoneName])); tuft(vmix(kn, an, 0.72), vnorm(vsub(an, kn)), 11, 0.13, 0.060, on(BONE[`lowerB${L}` as BoneName])); }
  const N = s.neck(0.12); tuft(N.c, N.axis, 15, 0.10, 0.10, CHEST); tuft(s.h(0, 0.22, 0), [0, -0.2, 1], 9, 0.20, 0.13, HEAD); const F = crown(s, 0.225, -0.10, -0.08, -0.02); s.paint(c1, 'cloth', HEAD); brim(s, F, 0.17, 0.44, (a) => 0.05 * sin(a * 2 + 1) - 0.06, 0.020, 0.10); s.sheet(s.n(20), 7, (u, v) => { const a = u * TAU, r = mix(0.215, 0.02, v ** 1.3) * H; return place(F, sin(a) * r + 0.10 * v ** 3, cos(a) * r - 0.06 * v ** 3, (0.36 * v - 0.12 * v ** 4) * H); }, { wrap: true }); s.paint(c2, 'cloth').sheet(s.n(20), 1, (u, v) => { const a = u * TAU, r = 0.214 * H; return place(F, sin(a) * r, cos(a) * r, mix(0.012, 0.062, v) * H); }, { wrap: true });
  s.paint(INK, 'cloth', HEAD); for (let i = -2; i <= 2; i++) { const p = face(s, i * 0.052, -0.160 + 0.010 * i * i, 0.004); s.sweep([vadd(p, [0, 0.022, 0]), vadd(p, [0, -0.022, 0])], [1, 0, 0], () => [0.007, 0.007], 4); } // the mouth is only sewn on
};

export const STAGE: Readonly<Record<string, Maker>> = { lord, popstar, gunslinger, caveman, cavewoman, icecream, 'uniform-skirt': uniform(true), 'uniform-trousers': uniform(false), glasses: (s, _c1, c2) => glasses(s, c2), breakfast, fishtail, ringmaster, clown, detective, antenna, squidring, scarecrow };
