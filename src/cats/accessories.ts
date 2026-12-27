// What the cast wears. Every builder tailors its piece to the cat it is given by probing the body's distance field, so the same
// scarf fits a sphynx and a maine coon. Anything that hangs loose is a row of extra bones the animator can swing (see `Dangle`
// in visual.ts); everything else follows the skin or sits on one bone.
// Note for whoever adds one: the game is seen from behind and above. Each piece needs something to show at the nape or the back.
import * as THREE from 'three';
import type { CatLook, V3 } from '../core/types.ts';
import { angel, type PuppetMaker } from './angel.ts';
import { costume } from './costume.ts';
import { OWN, Sewing, frame, place, spin, type ChainSpec, type ExtraBone, type Frame, type Kit, type Skin } from './kit.ts';
import { PART, cartons, earFrame, spineSkin, vadd, vcross, vdot, vmix, vnorm, vsub, type CatBody } from './mesh.ts';
import { BONE } from './rig.ts';
import { STAGE } from './starkit.ts';

const on = (bone: number): Skin => [bone, 1];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------------------------------- shared tailoring

/** Blends two skins; keeps the four strongest bones. */
function mixSkin(a: Skin, b: Skin, t: number): Skin {
  const m = new Map<number, number>();
  for (const [s, k] of [[a, 1 - t], [b, t]] as const) for (let i = 0; i < s.length; i += 2) m.set(s[i], (m.get(s[i]) ?? 0) + s[i + 1] * k);
  const top = [...m].sort((p, q) => q[1] - p[1]).slice(0, 4), sum = top.reduce((n, e) => n + e[1], 0);
  return top.flatMap(([bone, w]) => [bone, w / sum]);
}

/** A smooth curve through all points, resampled to n + 1 of them (uniform in the point index, so t still maps onto bones). */
function curve(pts: V3[], n: number): V3[] {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n).toArray() as V3);
}

const collar = (s: Sewing, t: number, w: number, th: number) => { const N = s.neck(t); return s.strap(s.loop(N.c, N.throat, N.left, th, s.n(30)), w, th); };

/** A frame on the neck at `angle` (0 throat, pi/2 the cat's left, pi nape): z points away from the neck, y toward the head. */
function onNeck(s: Sewing, t: number, angle: number, off: number): Frame {
  const N = s.neck(t), c = Math.cos(angle), d = vadd([N.throat[0] * c, N.throat[1] * c, N.throat[2] * c], N.left, Math.sin(angle)); return frame(s.neckPoint(t, angle, off), d, N.axis);
}

/** Two plump loops and a knot in the xy plane of a frame. */
function bow(s: Sewing, F: Frame, w: number, h: number): void {
  const at = [0.05, 0.22, 0.45, 0.70, 0.90, 1.0], high = [0.30, 0.46, 0.76, 0.98, 1.0, 0.72], deep = [0.30, 0.42, 0.52, 0.46, 0.28, 0.08], pick = (a: number[], t: number) => a[Math.round(t * (a.length - 1))];
  for (const side of [1, -1]) s.sweep(at.map((t) => place(F, side * w * t, h * 0.16 * t * t, h * (0.30 + 0.10 * t))), F.y, (t) => [pick(high, t) * h, pick(deep, t) * h], s.n(10), { kit: (t, u) => [pick(at, t), Math.cos(u * Math.PI * 2), -1] });
  s.sweep([-0.16, -0.08, 0, 0.08, 0.16].map((x) => place(F, x * w * 1.25, 0, h * 0.42)), F.y, (t) => [h * 0.44 * Math.sin(Math.PI * (0.18 + 0.64 * t)) ** 0.5, h * 0.40 * Math.sin(Math.PI * (0.18 + 0.64 * t)) ** 0.5], s.n(8));
}

/** A strip of cloth hanging along a chain of bones. `half(t)` = half its width. */
function streamer(s: Sewing, rest: V3[], bones: (t: number) => Skin, side: V3, half: (t: number) => number, th: number, kit: (t: number, u: number, len: number) => Kit, per = 3): V3[] {
  const path = curve(rest, (rest.length - 1) * s.n(per)); let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(...vsub(path[i], path[i - 1]));
  s.sweep(path, side, (t) => [half(t), th], s.n(8), { kit: (t, u) => kit(t, u, len), skin: (t) => bones(t) });
  return path;
}

/** Lays a path on the body: from `p`, `n` steps of `step`, each settling `off` above the skin. */
function trail(s: Sewing, p: V3, step: V3, n: number, off: number): V3[] {
  const out = [p]; for (let i = 0; i < n; i++) out.push(s.drape(vadd(out[i], step), off)); return out;
}

/** Star with five points, counter-clockwise. */
const star = (r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i & 1 ? r * 0.50 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const disc = (r: number, n: number, sy = 1): [number, number][] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r * sy]; });

/** A little brass jingle bell hanging from `top`. */
function jingle(s: Sewing, top: V3, r: number, color: THREE.ColorRepresentation, parent: number): void {
  const swing = s.chain('bell', parent, [top, vadd(top, [0, -2.2 * r, 0])], 1)(0.5), c = vadd(top, [0, -1.25 * r, 0]);
  s.paint(color, 'metal', swing).ball(c, r, s.n(14), (u, v) => { const t = v * Math.PI, a = u * Math.PI * 2; return [Math.cos(a) * Math.sin(t), -Math.cos(t), 2]; });
  s.lathe(frame(vadd(top, [0, 0.02 * r, 0]), [1, 0, 0]), [[0.42 * r, -0.10 * r], [0.42 * r, 0.10 * r], [0.24 * r, 0.10 * r], [0.24 * r, -0.10 * r], [0.42 * r, -0.10 * r]], s.n(8));
}

// ---------------------------------------------------------------------------------------------- the wardrobe

type Maker = (s: Sewing, c1: THREE.Color, c2: THREE.Color) => void;

/** Tied at the throat, its triangle falls over the shoulders like a tiny cape. */
const bandana: Maker = (s, c1) => {
  const N = s.neck(0.20), n = s.n(28), ring = s.loop(N.c, N.throat, N.left, 0.016, n), girth = ring.reduce((l, r, i) => l + Math.hypot(...vsub(ring[(i + 1) % n].p, r.p)), 0);
  s.paint(c1, 'print', null).sweep(ring.map((r) => r.p), N.axis, () => [0.040, 0.026], s.n(8), { loop: true, kit: (t, u) => [t * girth, u * 0.21, 1] });
  // the cape: rows run from the rolled edge to the tip, the last half swings
  const span = 1.32, L = 0.44, tip = s.drape([0, N.c[1] + 0.1, N.c[2] - 0.16 - L], 0.030), at = (a: number) => s.neckPoint(0.16, a, 0.018), nape = at(Math.PI), W = girth * span / (Math.PI * 2);
  const mid = s.drape(vmix(nape, tip, 0.42), 0.03), knee = s.drape(vmix(nape, tip, 0.72), 0.03), flap = s.chain('bandana', BONE.chest, [mid, knee, tip], 0.45, true), cols = Array.from({ length: s.n(12) + 1 }, (_, i) => at(Math.PI + (i / s.n(12) * 2 - 1) * span));
  const swing = (v: number, p: V3): Skin => mixSkin(s.bodySkin(p), flap((v - 0.42) / 0.58), sstep(0.36, 0.62, v));
  s.sheet(s.n(12), s.n(9), (u, v) => {
    const x = (u * 2 - 1) * (1 - v), f = (x + 1) / 2 * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(f)), p = vadd(vmix(cols[i], cols[i + 1], f - i), vsub(tip, nape), v);
    return s.drape(p, 0.016 + 0.018 * sstep(0, 0.5, v) + 0.010 * Math.cos(x * 8.5) * (1 - v * v)); // soft folds spread from the knot
  }, { kit: (u, v) => { const x = (u * 2 - 1) * (1 - v) * W; return [x, v * L, (W * (1 - v) - Math.abs(x)) * L / Math.hypot(L, W)]; }, skin: (_u, v, p) => swing(v, p) });
  const K = onNeck(s, 0.20, 0, 0.034); s.paint(c1, 'print', on(BONE.neck)).sweep([-0.045, -0.02, 0.02, 0.045].map((x) => place(K, x, 0, 0.010)), K.y, (t) => [0.040 * (0.7 + 0.3 * Math.sin(t * Math.PI)), 0.034], s.n(8), { kit: (t, u) => [t * 0.09, u * 0.2, 1] });
  for (const side of [1, -1]) s.sweep([place(K, side * 0.02, -0.01, 0.012), place(K, side * 0.075, -0.060, 0.022), place(K, side * 0.115, -0.135, 0.016)], K.x, (t) => [[0.022, 0.044, 0.002][Math.round(t * 2)], 0.010], s.n(6), { kit: (t, u) => [t * 0.16, u * 0.1, 1] });
};

const bowtie: Maker = (s, c1) => {
  s.paint(c1, 'cloth', null); collar(s, 0.34, 0.032, 0.020);
  bow(s.paint(c1, 'cloth', on(BONE.neck)), onNeck(s, 0.30, 0, 0.012), 0.165, 0.088);
  const B = onNeck(s, 0.34, Math.PI, 0.022); s.paint('#ffd76a', 'metal', on(BONE.neck)).slab(B, [[-0.036, -0.042], [0.036, -0.042], [0.036, 0.042], [-0.036, 0.042]], 0.018, 0.006, (x, y, f) => [x, y, f * 0]); // the clasp every rental tie has
  s.paint(c1, 'cloth').slab({ ...B, o: vadd(B.o, B.z, 0.004) }, [[-0.018, -0.026], [0.018, -0.026], [0.018, 0.026], [-0.018, 0.026]], 0.020, 0.004, () => [0, 0, 0]);
};

/** Red cord with a big bow at the nape and a brass bell under the chin. */
const bell: Maker = (s, c1, c2) => {
  s.paint(c1, 'cloth', null); collar(s, 0.34, 0.034, 0.024);
  const B = onNeck(s, 0.30, Math.PI, 0.016); s.paint(c1, 'cloth', on(BONE.neck)); bow(s, B, 0.200, 0.092);
  for (const side of [1, -1]) {
    const from = place(B, side * 0.022, -0.02, 0.035), rest = [from, ...trail(s, from, [side * -0.060, -0.02, -0.105], 2, 0.026).slice(1)], bones = s.chain(side > 0 ? 'ribbonR' : 'ribbonL', BONE.chest, rest, 0.9, true);
    streamer(s, rest, bones, [1, 0, side * -0.5], (t) => 0.020 + 0.030 * t, 0.008, (t, u) => [0.35 + t * 0.6, Math.cos(u * 6.283), 0]);
  }
  jingle(s, s.neckPoint(0.32, 0, 0.036), 0.070, c2, BONE.neck);
};

const moon: Maker = (s, c1, c2) => {
  s.paint(c1, 'cloth', null); collar(s, 0.36, 0.030, 0.022);
  s.paint(c2, 'glow', on(BONE.neck)); // stars all the way round: the only thing you see of Void at night, besides the eyes
  for (let i = 1; i < 8; i++) { const F = onNeck(s, 0.36, (i / 8) * Math.PI * 2, 0.024); s.slab(spin(F, i * 0.7), star(0.036), 0.018, 0.005, () => [i, 0, 0]); }
  const top = s.neckPoint(0.36, 0, 0.034), swing = s.chain('moon', BONE.neck, [top, vadd(top, [0, -0.17, 0.01])], 1)(0.5), n = s.n(12), R = 0.080, a0 = 0.62, pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI * 2 - 2 * a0); pts.push([Math.cos(a) * R, Math.sin(a) * R]); }
  const ex = Math.cos(a0) * R, ey = Math.sin(a0) * R, cx = 0.052, r2 = Math.hypot(ex - cx, ey), b0 = Math.atan2(ey, ex - cx); for (let i = 1; i < n; i++) { const b = Math.PI * 2 - b0 - (i / n) * (Math.PI * 2 - 2 * b0); pts.push([cx + Math.cos(b) * r2, Math.sin(b) * r2]); }
  s.paint(c2, 'glow', swing).slab(spin(frame(vadd(top, [0, -0.095, 0.022]), [0, 0.12, 1]), 0.55), pts, 0.034, 0.010, () => [0, 0, 0]);
  s.paint('#ffd76a', 'metal', swing).lathe(frame(vadd(top, [0, -0.012, 0.012]), [1, 0, 0]), [[0.022, -0.005], [0.022, 0.005], [0.012, 0.005], [0.012, -0.005], [0.022, -0.005]], s.n(8));
};

/** A string of pearls at equal distances along a loop. */
function string(s: Sewing, c: V3, e1: V3, e2: V3, r: number, off: number): V3[] {
  const fine = s.loop(c, e1, e2, off, 72).map((q) => q.p), len = fine.map((p, i) => Math.hypot(...vsub(fine[(i + 1) % 72], p))), total = len.reduce((a, b) => a + b, 0), n = Math.round(total / (r * 2.02)), out: V3[] = [];
  for (let k = 0, i = 0, run = 0; k < n; k++) { const want = ((k + 0.5) / n) * total; while (run + len[i] < want) run += len[i++]; out.push(vmix(fine[i], fine[(i + 1) % 72], (want - run) / len[i])); }
  for (const p of out) { s.paint('#ffffff', 'pearl', s.bodySkin(p)); s.ball(p, r, s.n(9)); }
  return out;
}

const pearls: Maker = (s, _c1, c2) => {
  const N = s.neck(0.42), low = vnorm([0, -0.80, 0.60]); string(s, N.c, N.throat, N.left, 0.036, 0.020);
  string(s, vadd(s.neck(0.12).c, [0, 0.01, 0]), low, [1, 0, 0], 0.042, 0.022);
  const jewel = (F: Frame, r: number, skin: Skin) => { // violet cut stone in a gold setting
    s.paint('#ffd76a', 'metal', skin).lathe(F, [[0, -0.2 * r], [1.25 * r, -0.2 * r], [1.38 * r, 0.10 * r], [1.10 * r, 0.42 * r], [0.9 * r, 0.40 * r]], s.n(12));
    s.paint(c2, 'gloss', skin).lathe(F, [[1.04 * r, 0.24 * r], [0.94 * r, 0.52 * r], [0.52 * r, 0.80 * r], [0, 0.84 * r]], 8);
  };
  jewel(onNeck(s, 0.40, Math.PI, 0.022), 0.052, on(BONE.neck)); // the clasp, for those who only ever see her from behind
  const top = s.loop(vadd(s.neck(0.12).c, [0, 0.01, 0]), low, [1, 0, 0], 0.050, 1)[0].p, swing = s.chain('pendant', BONE.chest, [top, vadd(top, [0, -0.16, 0.03])], 0.8)(0.5); jewel(frame(vadd(top, [0, -0.070, 0.014]), [0, 0.1, 1]), 0.062, swing);
};

/** Hand-knitted, three metres long, twice round the neck with both ends flying. */
const scarf: Maker = (s, c1) => {
  const st = 0.030, wrap = (t: number, tilt: number, off: number, r: [number, number]) => {
    const N = s.neck(t), n = s.n(30), e1 = vnorm(vadd(N.throat, N.axis, tilt)), ring = s.loop(N.c, e1, N.left, off, n), girth = ring.reduce((l, q, i) => l + Math.hypot(...vsub(ring[(i + 1) % n].p, q.p)), 0), rows = Math.round(girth / st / 11) * 11;
    s.sweep(ring.map((q) => q.p), N.axis, () => r, s.n(9), { loop: true, kit: (q, u) => [u * 11, q * rows, 1] });
  };
  s.paint(c1, 'knit', null); wrap(0.10, -0.10, 0.034, [0.074, 0.050]); wrap(0.55, 0.12, 0.040, [0.066, 0.046]);
  const K = onNeck(s, 0.30, Math.PI - 0.55, 0.075); s.paint(c1, 'knit', on(BONE.neck)).ball(K.o, [0.082, 0.070, 0.074], s.n(10), (u, v) => [u * 11, v * 6 + 4, 1]);
  const ends: [string, V3, number, number][] = [['scarfL', [0.090, -0.055, -0.125], 4, 0.070], ['scarfR', [-0.045, -0.005, -0.150], 3, 0.066]]; // one over the shoulder, one down the back
  for (const [name, step, bones, w] of ends) {
    const from = vadd(K.o, [step[0] * 0.3, 0.012, -0.03]), rest = trail(s, from, step, bones, 0.052), skin = s.chain(name, BONE.chest, rest, 1), side = vnorm(vcross([0, 1, 0], step));
    s.paint(c1, 'knit', on(BONE.neck)); const path = streamer(s, rest, skin, side, (t) => w * (0.72 + 0.28 * sstep(0, 0.25, t)), 0.018, (t, u, len) => [Math.cos(u * 6.283) * 4.5 + 5, t * len / st + 5, 1]);
    const end = path[path.length - 1], dir = vnorm(vsub(end, path[path.length - 2])), tail = skin(1); s.paint(c1, 'cloth', tail);
    for (let i = 0; i < 5; i++) { const o = vadd(end, side, (i / 2 - 1) * w * 0.86); s.sweep([vadd(o, dir, -0.012), vadd(o, dir, 0.035), vadd(vadd(o, dir, 0.078), side, (i / 2 - 1) * 0.012)], side, (t) => [[0.010, 0.014, 0.009][Math.round(t * 2)], 0.010], 4, { kit: () => [0, 0, 0] }); } // fringe
  }
};

/** The jumper is cut from the cat's own skin mesh, puffed out a little; the shader trims it cleanly at the hems. It hangs from the trunk alone: the hind legs move beneath it. */
const sweater: Maker = (s, c1, c2) => {
  const g = s.body.geometry, P = g.attributes.position.array, M = g.attributes.normal.array, part = g.attributes.aPart.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, I = g.index!.array, k = 1 / s.a.sizeK;
  const N = s.neck(0.34), Y = s.a.trunkY, cuff = s.a.joints.lowerFL[1] - 0.105, map = new Map<number, number>(); s.paint(c1, 'sweater');
  const thigh = (v: number): number => { let w = 0; for (let e = 0; e < 4; e++) { const b = SI[v * 4 + e]; if (b >= BONE.upperBL && b <= BONE.toesBR) w += SW[v * 4 + e]; } return w; };
  const hem = (v: number): number => { // distance to the nearest edge: negative = bare skin. Long over the back, where the others see it, and cut away under the belly
    const x = P[v * 3] * k, y = P[v * 3 + 1] * k, z = P[v * 3 + 2] * k, waist = z + 0.115 + 0.225 * sstep(Y - 0.06, Y + 0.17, y), neck = -vdot(vsub([x, y, z], N.c), N.axis); return Math.min(waist, neck, z > 0 ? y - cuff : 1, (0.62 - thigh(v)) * 0.16);
  };
  const take = (v: number): number => {
    let i = map.get(v); if (i !== undefined) return i;
    const d = hem(v), off = 0.026 * sstep(-0.02, 0.022, d), skin: number[] = [], rest = 1 - thigh(v); for (let e = 0; e < 4; e++) { const b = SI[v * 4 + e], w = SW[v * 4 + e]; if (w > 0 && !(b >= BONE.upperBL && b <= BONE.toesBR)) skin.push(b, w / rest); } if (!skin.length) skin.push(BONE.hips, 1);
    i = s.v([P[v * 3] * k + M[v * 3] * off, P[v * 3 + 1] * k + M[v * 3 + 1] * off, P[v * 3 + 2] * k + M[v * 3 + 2] * off], [d, part[v * 4 + 1], 0], skin); for (let e = 0; e < 3; e++) s.nrm[i * 3 + e] = M[v * 3 + e]; map.set(v, i); return i;
  };
  for (let t = 0; t < I.length; t += 3) {
    const q = [I[t], I[t + 1], I[t + 2]]; if (q.some((v) => part[v * 4] !== PART.fur || part[v * 4 + 3] > 0.6) || Math.max(...q.map(hem)) < 0) continue;
    s.tri(take(q[0]), take(q[1]), take(q[2]));
  }
  const n = s.n(30), C = s.neck(0.36), ring = s.loop(C.c, C.throat, C.left, 0.018, n); // rolled neck
  s.paint(c2, 'knit', null).sweep(ring.map((r) => r.p), C.axis, () => [0.052, 0.036], s.n(9), { loop: true, kit: (t, u) => [t * 64, u * 9, 2] });
};

/** Leather flying goggles, pushed up on the brow where they can look cool without covering the best part of her. */
const goggles: Maker = (s, c1, c2) => {
  const H = s.a.headK, c = s.h(0, 0.070, -0.02); s.paint(c1, 'leather', on(BONE.head)); s.strap(s.brow((a) => 0.30 + 0.50 * Math.cos(a) ** 3 * (a < 1.57 || a > 4.71 ? 1 : 0) - 0.12 * sstep(0.4, 1, Math.abs(Math.sin(a))), 0.018 * H, s.n(38)), 0.030 * H, 0.020 * H);
  for (const side of [1, -1]) {
    const from = vadd(c, [side * 0.100 * H, 0.155 * H, 0.21 * H], 1), p = s.drape(from, 0.0), z = vnorm(vadd(s.normalAt(p), [0, 0.05, 0.75])), F = frame(vadd(p, z, 0.012 * H), z), r = 0.098 * H;
    s.paint(c1, 'leather').lathe(F, [[r * 0.92, -0.055 * H], [r * 1.10, -0.030 * H], [r * 1.12, 0.012 * H], [r * 1.0, 0.024 * H]], s.n(18), (u, v) => [v * 0.4, u * 0.5, 0]);
    s.paint('#e9b04a', 'metal').lathe(F, [[r * 1.06, 0.016 * H], [r * 1.10, 0.032 * H], [r * 1.02, 0.046 * H], [r * 0.86, 0.044 * H], [r * 0.82, 0.030 * H]], s.n(18));
    s.paint(c2, 'lens').lathe(F, [[r * 0.86, 0.034 * H], [r * 0.55, 0.050 * H], [r * 0.25, 0.056 * H], [0, 0.058 * H]], s.n(18), (u, v) => { const q = [0.86, 0.55, 0.25, 0][Math.round(v * 3)], a = u * Math.PI * 2; return [Math.cos(a) * q, Math.sin(a) * q, 0]; });
  }
  const B = s.drape(s.h(0, 0.235, 0.20), 0.030 * H); s.paint('#e9b04a', 'metal').sweep([[-0.026, 0, 0], [0, 0.006, 0.006], [0.026, 0, 0]].map((q) => vadd(B, q as V3, H)), [0, 1, 0], () => [0.013 * H, 0.010 * H], s.n(6));
};

/** He was a loaf before the bread, too. */
const toast: Maker = (s, c1) => {
  const H = s.a.headK, n = s.n(44), z = 0.085, c = s.h(0, -0.015, z), hole = s.loop(c, [1, 0, 0], [0, 1, 0], -0.010, n), T = 0.120 * H, skin = on(BONE.head);
  const crust = (a: number): V3 => { // outline of a tin loaf: square foot, two round shoulders
    const cx = Math.cos(a), sy = Math.sin(a), e = 5, r = 1 / (Math.abs(cx / 0.480) ** e + Math.abs(sy / (sy > 0 ? 0.410 : 0.400)) ** e) ** (1 / e), top = sstep(0.55, 0.95, sy), wide = 1 + 0.055 * sstep(0.05, 0.6, sy) * sstep(1, 0.6, sy) * 1.2;
    return s.h(cx * r * wide, -0.015 + sy * r - 0.040 * top * Math.exp(-((cx / 0.20) ** 2)), z);
  };
  const outer = Array.from({ length: n }, (_, i) => crust((i / n) * Math.PI * 2)), inner = hole.map((q) => q.p), prof: [number, number, number][] = [[0, 0.40, 0], [0.12, 0.50, 0], [0.5, 0.49, 0], [0.86, 0.47, 0], [0.975, 0.36, 0], [1, 0, 0], [0.975, -0.36, 0], [0.86, -0.47, 0], [0.5, -0.49, 0], [0.12, -0.50, 0], [0, -0.40, 0]]; // across, depth
  s.paint(c1, 'bread', skin).sheet(n, prof.length - 1, (u, v) => { const i = Math.round(u * n) % n, q = prof[Math.round(v * (prof.length - 1))]; return vadd(vmix(inner[i], outer[i], q[0]), [0, 0, 1], q[1] * T); }, { wrap: true, flip: true, kit: (_u, v) => { const q = prof[Math.round(v * (prof.length - 1))]; return [q[0], q[1], q[0] > 0.97 ? 1 : 0]; } });
  const B = s.h(0.30, 0.275, z + 0.060 / H * 1.1); // a pat of butter, melting where he cannot reach it
  s.paint('#ffe680', 'gloss', skin).slab(spin(frame(B, [0, 0.05, 1]), 0.22), [[-0.052 * H, -0.044 * H], [0.052 * H, -0.044 * H], [0.052 * H, 0.044 * H], [-0.052 * H, 0.044 * H]], 0.040 * H, 0.010 * H, () => [0, 0, 0]);
  s.paint('#ffd44f', 'gloss', skin).ball(vadd(B, [0.004 * H, -0.010 * H, 0.002]), [0.080 * H, 0.066 * H, 0.012 * H], s.n(16)); // the pool it stands in, and two drips on their way down
  const drip = [[-0.040, 0.020, -0.014], [-0.060, 0.017, 0], [-0.060, 0.0125, 0.003, 0.5], [-0.060, 0.0165, 0.003, 0.9], [-0.064, 0.0165, 0.003, 1], [-0.073, 0.0105, 0.003, 1], [-0.077, 0.001, 0.003, 1]]; // y, radius, z, how much of its length
  for (const [x, len, w] of [[-0.030, 0.062, 1], [0.034, 0.028, 0.8]]) s.sweep(drip.map(([y, , dz, l = 0]) => vadd(B, [x * H, (y - l * len) * H, dz])), [1, 0, 0], (t) => { const r = drip[Math.round(t * 6)][1] * w * H; return [r, Math.min(r, 0.012 * H)]; }, s.n(8));
};

/** Six bright gores, a button and a propeller that means business. */
const propeller: Maker = (s, c1, c2) => {
  const H = s.a.headK, c = s.h(0, 0.02, -0.015), axis = vnorm([0, 1, -0.10]), F = frame(c, axis, [0, 0, -1]), n = s.n(24), m = s.n(7), skin = on(BONE.head);
  const shell = (phi: number, th: number, off: number): V3 => { const d = vadd(vadd([axis[0] * Math.cos(phi), axis[1] * Math.cos(phi), axis[2] * Math.cos(phi)], F.x, Math.sin(phi) * Math.cos(th)), F.y, Math.sin(phi) * Math.sin(th)); return s.f.raycast(vadd(c, d, 1), [-d[0], -d[1], -d[2]], off) ?? vadd(c, d, 0.3); };
  const edge = 0.92; s.paint('#ffffff', 'gores', skin).sheet(n, m, (u, v) => shell(edge * v, u * Math.PI * 2, 0.012 + 0.030 * H * (1 - v ** 2.5)), { wrap: true, flip: true, kit: (u) => [u, 0, 0] });
  s.paint(c1, 'cloth', skin).sweep(Array.from({ length: n }, (_, i) => shell(edge, (i / n) * Math.PI * 2, 0.012)), axis, () => [0.024 * H, 0.018 * H], s.n(7), { loop: true }); // band
  const top = shell(0, 0, 0.040 * H), hub = vadd(top, axis, 0.062 * H); s.paint(c1, 'gloss', skin).sweep([vadd(top, axis, -0.02), hub], F.x, () => [0.010 * H, 0.010 * H], s.n(6));
  s.spinner = s.chain('propeller', BONE.head, [hub, vadd(hub, axis, 0.03)], 0) && s.chains[s.chains.length - 1].first; const rot = on(s.spinner);
  s.paint(c1, 'gloss', rot).ball(hub, [0.026 * H, 0.024 * H, 0.026 * H], s.n(8));
  for (const side of [1, -1]) s.paint(side > 0 ? c2 : '#3fa7e0', 'gloss', rot).sweep([0.01, 0.05, 0.11, 0.17, 0.205].map((r) => vadd(hub, [side * r * H, 0.004, 0])), (t) => vnorm([0, 0.34 * side * (1 - t * 0.5), 1]), (t) => [[0.014, 0.034, 0.050, 0.046, 0.016][Math.round(t * 4)] * H, 0.0075 * H], s.n(8));
};

/** For concentration. Mostly for the two ends streaming behind her. */
const headband: Maker = (s, c1, c2) => {
  const H = s.a.headK; s.paint(c1, 'cloth', on(BONE.head)); const ring = s.strap(s.brow((a) => 0.30 + 0.22 * Math.cos(a) - 0.14 * Math.sin(a) ** 2, 0.016 * H, s.n(38)), 0.050 * H, 0.020 * H), nape = ring[Math.round(ring.length / 2)];
  const K = frame(vadd(nape.p, nape.d, 0.022 * H), nape.d); s.ball(K.o, [0.066 * H, 0.056 * H, 0.044 * H], s.n(9));
  s.paint(c2, 'cloth').slab(frame(vadd(ring[0].p, ring[0].d, 0.012 * H), ring[0].d), disc(0.040 * H, s.n(14)), 0.018 * H, 0.004, () => [0, 0, 0]);
  for (const side of [1, -1]) {
    const step: V3 = [side * 0.055, side > 0 ? -0.085 : -0.120, -0.165], rest = [K.o]; for (let i = 0; i < 3; i++) rest.push(vadd(rest[i], [step[0] * (1 - 0.2 * i), step[1] * (1 - 0.35 * i), step[2]]));
    const bones = s.chain(side > 0 ? 'bandL' : 'bandR', BONE.head, rest, 1, true); s.paint(c1, 'cloth');
    streamer(s, rest, bones, vnorm([1, 0.45 * side, 0]), (t) => (0.028 + 0.040 * sstep(0, 0.6, t)) * H, 0.008, (t, _u, len) => [0.2, 0.2, Math.max(0.001, (1 - t) * len - 0.018)]);
  }
};

const eyepatch: Maker = (s, c1, c2) => {
  const H = s.a.headK, skin = on(BONE.head); s.paint(c1, 'leather', skin); s.strap(s.brow((a) => 0.30 + 0.34 * Math.sin(a + 0.42), 0.012 * H, s.n(40)), 0.019 * H, 0.014 * H);
  // the patch: a leather shield with a rolled edge, domed over whatever is left under there
  const p = s.drape(s.h(-0.146, 0.000, 0.27), 0), z = vnorm(vadd(s.normalAt(p), [0, 0, 0.8])), F = frame(p, z), n = s.n(22), R = 0.118 * H;
  const rim = (a: number, r: number): V3 => { const x = Math.cos(a) * r * R, y = (Math.sin(a) > 0 ? Math.sin(a) * 0.90 : Math.sin(a) * 1.02) * r * R; return s.f.raycast(vadd(place(F, x, y, 0), z, 0.3 * H), [-z[0], -z[1], -z[2]]) ?? place(F, x, y, 0); };
  const prof: [number, number][] = [[1.05, -0.012], [1.07, 0.012], [1.0, 0.026], [0.90, 0.026], [0.70, 0.034], [0.38, 0.040], [0, 0.042]];
  s.sheet(n, prof.length - 1, (u, v) => { const q = prof[Math.round(v * (prof.length - 1))]; return vadd(rim(u * Math.PI * 2, q[0]), z, q[1] * H); }, { wrap: true, kit: (u, v) => { const r = prof[Math.round(v * (prof.length - 1))][0], a = u * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 1]; } });
  // a gold ring in the good ear, and a rag at the neck: both from the same fish market
  const E = earFrame(s.a), hoop = vadd(vadd(vadd(E.base, E.up, E.height * 0.34), E.side, E.half * 0.80), E.front, -0.050); s.paint('#ffcf4d', 'metal', on(BONE.earL)).sweep(Array.from({ length: s.n(12) }, (_, i, ) => { const a = (i / s.n(12)) * Math.PI * 2; return vadd(vadd(hoop, E.side, Math.cos(a) * 0.044 + 0.018), [0, 1, 0], Math.sin(a) * 0.048 - 0.030); }), E.front, () => [0.0095, 0.0095], 6, { loop: true });
  s.paint(c2, 'cloth', null); const N = s.neck(0.26), m = s.n(26), ring = s.loop(N.c, N.throat, N.left, 0.012, m); s.sweep(ring.map((q) => q.p), N.axis, (t) => [0.034 + 0.008 * Math.sin(t * 40), 0.024], s.n(7), { loop: true, kit: (t, u) => [t, u, 0] });
  const K = onNeck(s, 0.26, Math.PI - 0.35, 0.030), tails: [V3, number][] = [[[0.070, -0.010, -0.115], 0.050], [[-0.035, -0.012, -0.100], 0.044]]; s.paint(c2, 'cloth', on(BONE.neck)).ball(K.o, [0.044, 0.040, 0.044], s.n(8));
  tails.forEach(([step, w], i) => { const rest = trail(s, K.o, step, 2, 0.026), bones = s.chain(`rag${i}`, BONE.chest, rest, 0.9, true); s.paint(c2, 'cloth'); streamer(s, rest, bones, vnorm(vcross([0, 1, 0], step)), (t) => w * (0.45 + 0.55 * Math.sin(Math.min(1, t * 1.5) * 1.57)) * (t > 0.95 ? 0.35 : 1), 0.008, () => [0, 0, 0]); });
};

/** Red silk, gold thread, one gold coin worth ten million ryo. */
const luckybib: Maker = (s, c1, c2) => {
  s.paint(c1, 'cloth', null); collar(s, 0.36, 0.034, 0.026);
  const span = 1.05, L = 0.215, nu = s.n(34), nv = s.n(9), T = 0.30, drop = vnorm([0, -1, 0.35]), scallop = (x: number) => Math.sqrt(Math.max(0, 1 - x * x)) * (0.90 + 0.10 * Math.abs(Math.sin((x + 1) * Math.PI * 2.5)));
  s.sheet(nu, nv, (u, v) => { const x = u * 2 - 1, p = s.neckPoint(T, x * span, 0.02); return s.drape(vadd(p, drop, v * L * scallop(x)), 0.024 + 0.005 * Math.cos(x * 15.7) * v); }, { kit: (u, v) => [u, v, Math.max(0.002, (1 - v) * L * scallop(u * 2 - 1) + 0.002)] });
  const B = onNeck(s, 0.33, Math.PI, 0.018); s.paint(c1, 'cloth', on(BONE.neck)); bow(s, B, 0.170, 0.085);
  const top = s.neckPoint(0.33, 0, 0.042), swing = s.chain('coin', BONE.neck, [top, vadd(top, [0, -0.24, 0.05])], 0.7)(0.5), down = vnorm([0, -1, 0.22]); // ten million ryo
  s.paint(c2, 'metal', swing).slab(frame(vadd(top, down, 0.135), [0, 0.22, 1]), disc(0.086, s.n(24), 1.42), 0.032, 0.010, (x, y, f) => [x * 0.74, y * 0.74, f > 0 ? 1 : 0]);
  s.lathe(frame(vadd(top, down, 0.006), [1, 0, 0]), [[0.026, -0.007], [0.026, 0.007], [0.014, 0.007], [0.014, -0.007], [0.026, -0.007]], s.n(9));
};

/** Holding him together since the last delivery. */
const tape: Maker = (s, c1) => {
  const Y = s.a.trunkY, parcel = s.a.look.quirks?.includes('paper') ?? false; s.paint(c1, 'tape', null);
  if (parcel) { // a proper parcel: once round the middle, once over the lid from end to end, and the head has been taped shut as well
    const { trunk: { c, r }, head: K } = cartons(s.a), spine = spineSkin(s.a), up = 0.010, X = r[0] + up, T = c[1] + r[1] + up, B = c[1] - r[1] - up, z0 = c[2] - r[2] - up, z1 = c[2] + r[2] + up;
    const band = (P: V3[], side: V3, half: number, wrap: boolean, up = 1, skin = spine): void => {
      const along = [0]; for (let i = 1; i <= P.length; i++) along.push(along[i - 1] + Math.hypot(...vsub(P[i % P.length], P[i - 1])));
      const n = wrap ? P.length : P.length - 1; s.sheet(n, 1, (u, v) => vadd(P[Math.round(u * n) % P.length], side, (v * 2 - 1) * half), { kit: (u, v) => [(v * 2 - 1) * up, along[Math.round(u * n)], half], skin: (_u, _v, p) => skin(p[2]) });
    };
    band([[X, B, -0.02], [X, T, -0.02], [-X, T, -0.02], [-X, B, -0.02]], [0, 0, 1], 0.070, true); s.paint(c1, 'tape', null);
    const rows = s.n(8), lid = Array.from({ length: rows + 1 }, (_, i): V3 => [0, T + 0.004, z0 + ((z1 - z0) * i) / rows]); band([[0, c[1] - 0.06, z1], ...lid.reverse(), [0, c[1] + 0.10, z0]], [1, 0, 0], 0.062, false, -1); s.paint(c1, 'tape', null);
    const top = K.c[1] + K.r[1] + up, front = K.c[2] + K.r[2] + up, back = K.c[2] - K.r[2] - up; band([[0, top - 0.050, front], [0, top, front], [0, top, back], [0, top - 0.150, back]], [1, 0, 0], 0.046, false, -1, () => on(BONE.head));
  } else {
    s.strap(s.loop([0, Y, -0.075], [0, -1, 0.05], [1, 0, 0], 0.026, s.n(40)), 0.066, 0.012, 0.066); // round the middle, clear of the corners
    const N = s.neck(0.05), e1 = vnorm(vadd(N.throat, [0, -0.55, 0])); s.strap(s.loop(vadd(N.c, [0, 0, -0.03]), e1, vnorm([1, 0.22, 0]), 0.012, s.n(36)), 0.058, 0.012, 0.058);
  }
  const patch = (o: V3, along: V3, half: number, len: number, skin: Skin | null) => { // a loose strip smoothed onto the card, one end lifting
    const z = s.normalAt(o), a = vnorm(vadd(along, z, -vdot(along, z))), b = vcross(z, a); s.paint(c1, 'tape', skin);
    s.sheet(s.n(8), 2, (u, v) => s.drape(vadd(vadd(o, a, (u - 0.5) * len), b, (v - 0.5) * 2 * half), 0.012 + 0.030 * sstep(0.80, 1, u)), { kit: (u, v) => [v * 2 - 1, u * len + 0.02, half] });
  };
  if (!parcel) { patch(s.drape(s.h(-0.10, 0.27, 0.05), 0), [0.8, 0, 0.6], 0.040, 0.26, on(BONE.head)); patch(s.drape([0.20, Y - 0.05, -0.36], 0), [0, 1, 0.35], 0.045, 0.22, null); }
  // the shipping label, where the driver behind can read it
  const o = s.drape([parcel ? 0.158 : -0.035, Y + 0.24, -0.375], 0), z = s.normalAt(o), F = spin(frame(o, z, [0, 0.3, 1]), parcel ? 0.10 : 0.16), w = parcel ? 0.092 : 0.120, h = parcel ? 0.070 : 0.088; s.paint('#ffffff', 'label', null);
  s.sheet(s.n(8), s.n(6), (u, v) => s.drape(place(F, (u * 2 - 1) * w, (v * 2 - 1) * h, 0.02), 0.013), { kit: (u, v) => [u * 2 - 1, v * 2 - 1, 0] });
};

/** One is supposed to look at both states through it. Pinned to a stiff collar by a chain. */
const monocle: Maker = (s, c1, c2) => {
  const H = s.a.headK, p = s.drape(s.h(0.146, -0.002, 0.27), 0), z = vnorm(vadd(s.normalAt(p), [0, 0, 0.9])), F = frame(vadd(p, z, 0.034 * H), z), R = 0.118 * H, n = s.n(24);
  s.paint(c1, 'metal', on(BONE.head)).sweep(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return place(F, Math.cos(a) * R, Math.sin(a) * R, 0); }), z, () => [0.013 * H, 0.012 * H], s.n(7), { loop: true });
  s.paint(c2, 'cloth', null); collar(s, 0.34, 0.046, 0.026); // starched
  s.paint('#fdfbf5', 'cloth', on(BONE.neck)); bow(s, onNeck(s, 0.30, 0, 0.020), 0.130, 0.066); // white tie: there was a prize
  const from = place(F, Math.cos(-0.7) * R, Math.sin(-0.7) * R, 0), to = s.neckPoint(0.34, 1.05, 0.036), rest = [from, vadd(vmix(from, to, 0.42), [0.055, -0.045, 0.045]), to], links = s.n(13), path = curve(rest, links); s.paint(c1, 'metal');
  path.forEach((q, i) => { const t = i / links; s.skin = mixSkin(on(BONE.head), on(BONE.neck), sstep(0.35, 0.95, t)); s.ball(q, [0.0105, 0.0105, 0.0105], 5); });
  const B = onNeck(s, 0.34, Math.PI, 0.028); s.paint(c1, 'metal', on(BONE.neck)).slab(B, disc(0.024, s.n(12)), 0.016, 0.004, () => [0, 0, 0]);
};

/** It orbits. Nobody asked it to. */
const ring: Maker = (s) => {
  const { trunkY: Y } = s.a, c: V3 = [0, Y + 0.02, -0.02], r0 = 0.60, r1 = 0.90, up = vnorm([0.20, 1, 0.10]), F = frame(c, up, [0, 0, -1]); s.chain('ring', BONE.body, [c, vadd(c, [0, 0.1, 0])], 0); s.spinner = s.chains[0].first;
  s.paint('#ffffff', 'ring', on(s.spinner)).sheet(s.n(64), 1, (u, v) => { const a = u * Math.PI * 2, r = r0 + (r1 - r0) * v; return place(F, Math.cos(a) * r, Math.sin(a) * r, 0); }, { wrap: true, flip: true, kit: (u, v) => [v, u * Math.PI * 2, 0] });
};

const WARDROBE: Record<string, Maker> = { bandana, bowtie, bell, moon, pearls, scarf, sweater, goggles, toast, propeller, headband, eyepatch, luckybib, tape, monocle, ring, angel, costume };
export const ACCESSORIES = Object.keys(WARDROBE);

/** A finished piece, ready to share between all cats of the same shape: its two colours are the wearer's business. */
export interface Outfit { geometry: THREE.BufferGeometry; /** What of it is still there in a cardboard box. */ limbs: THREE.BufferGeometry | null; extra: ExtraBone[]; chains: ChainSpec[]; spinner: number; puppet: PuppetMaker | null; cape: boolean; kitA: THREE.Vector4; vertices: number; ms: number }

/** Tailors the accessory of a look to its body, and leaves it with the body. Characters wear several: 'uniform-skirt+glasses'. */
export function outfitFor(look: CatLook, body: CatBody, lod: 0 | 1): Outfit | null {
  const makers = (look.accessory ?? '').split('+').map((name) => WARDROBE[name] ?? STAGE[name]).filter(Boolean); if (!makers.length) return null;
  let o = body.fitted.get(look.accessory!) as Outfit | undefined;
  if (!o) {
    const start = performance.now(), s = new Sewing(body, lod), J = body.anatomy.joints; for (const make of makers) { s.skin = null; make(s, OWN[0], OWN[1]); }
    const geometry = s.build(look.size); geometry.boundingSphere = body.geometry.boundingSphere!.clone();
    let limbs: THREE.BufferGeometry | null = null; if (s.limbs.length) { limbs = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(geometry.attributes)) limbs.setAttribute(k, a); limbs.setIndex(new THREE.BufferAttribute(Uint32Array.from(s.limbs.flatMap(([from, to]) => s.idx.slice(from, to))), 1)); limbs.boundingSphere = geometry.boundingSphere!.clone(); body.fitted.set(`${look.accessory} limbs`, { geometry: limbs }); }
    o = { geometry, limbs, extra: s.extra, chains: s.chains, spinner: s.spinner, puppet: s.puppet, cape: s.cape, kitA: new THREE.Vector4(look.size, body.anatomy.trunkY, J.lowerFL[0], J.lowerFL[2]), vertices: s.count, ms: performance.now() - start };
    body.fitted.set(look.accessory!, o);
  }
  return o;
}
