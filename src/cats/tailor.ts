// How clothes for characters are made. Two ways: `cut` takes a piece of the cat's own skin, moves it outward and trims it along a line (shirts, trousers, boots, plates of
// metal), and `Panels` hangs a ring of cloth from a waist or a neck and lets thighs and arms push it aside (skirts, coat tails, ponchos, capes).
import * as THREE from 'three';
import type { V3 } from '../core/types.ts';
import { TAU, type Actor } from './actor.ts';
import type { Puppet, PuppetMaker } from './angel.ts';
import type { Kit, Sewing, Skin, Stuff } from './kit.ts';
import { PART, vadd, vdot, vmix, vnorm, vsub } from './mesh.ts';
import { BONE, BONE_NAMES, type BoneName } from './rig.ts';

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const step01 = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export type Colour = THREE.ColorRepresentation;

/** A corner of the skin, and all that a tailor may want to know about it. */
export interface Spot {
  p: V3; n: V3; skin: Skin;
  /** How much of it is arm, leg, tail and head, 0..1. */
  arm: number; leg: number; tail: number; head: number;
  /** How far down the arm or the leg it is, from the shoulder or the hip; `reach` says where elbow, wrist, knee and ankle are. */
  down: number;
}
const share = (skin: Skin, from: BoneName, to: BoneName): number => { let w = 0; for (let i = 0; i < skin.length; i += 2) if (skin[i] >= BONE[from] && skin[i] <= BONE[to]) w += skin[i + 1]; return w; };

/** Lengths along the limbs of a body. */
export function reach(s: Sewing): { elbow: number; wrist: number; knee: number; ankle: number } {
  const J = s.a.joints, d = (a: BoneName, b: BoneName): number => Math.hypot(...vsub(J[a], J[b])), elbow = d('upperFL', 'lowerFL'), knee = d('upperBL', 'lowerBL'); return { elbow, wrist: elbow + d('lowerFL', 'footFL'), knee, ankle: knee + d('lowerBL', 'footBL') };
}

const known = new WeakMap<Sewing, Spot[]>();
function spotsOf(s: Sewing): Spot[] {
  const had = known.get(s); if (had) return had;
  const g = s.body.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, k = 1 / s.a.sizeK, J = s.a.joints, R = reach(s);
  const along = (p: V3, a: V3, b: V3): number => vdot(vsub(p, a), vnorm(vsub(b, a)));
  const list = Array.from({ length: g.attributes.position.count }, (_, v): Spot => {
    const p: V3 = [P[v * 3] * k, P[v * 3 + 1] * k, P[v * 3 + 2] * k], skin: Skin = []; for (let e = 0; e < 4; e++) if (SW[v * 4 + e] > 0) skin.push(SI[v * 4 + e], SW[v * 4 + e]);
    const L = p[0] >= 0 ? 'L' : 'R', w = (n: string): number => { const b = BONE[`${n}${L}` as BoneName]; let x = 0; for (let e = 0; e < skin.length; e += 2) if (skin[e] === b) x += skin[e + 1]; return x; }, j = (n: string): V3 => J[`${n}${L}` as BoneName];
    const limb = (e: 'F' | 'B', l1: number, l2: number): number => { const u = w(`upper${e}`), l = w(`lower${e}`), f = w(`foot${e}`) + w(`toes${e}`), sum = u + l + f; return sum < 0.02 ? 0 : (u * along(p, j(`upper${e}`), j(`lower${e}`)) + l * (l1 + along(p, j(`lower${e}`), j(`foot${e}`))) + f * (l2 + 0.06)) / sum; };
    const arm = share(skin, 'upperFL', 'toesFR'), leg = share(skin, 'upperBL', 'toesBR');
    return { p, n: [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]], skin, arm, leg, tail: share(skin, 'tail0', 'tail7'), head: share(skin, 'head', 'earR'), down: arm > leg ? limb('F', R.elbow, R.wrist) : limb('B', R.knee, R.ankle) };
  }); known.set(s, list); return list;
}

/** Cuts a piece out of the skin wherever `at` is above zero: it says how far a spot is from the nearest hem. `off` = how far from the body; `trim` = a hem in the wearer's second colour; `head` = may go over the head. */
export function cut(s: Sewing, color: Colour, o: { off: number | ((q: Spot) => number); at: (q: Spot) => number; stuff?: Stuff; trim?: boolean; head?: boolean; kit?: (q: Spot, d: number) => Kit }): void {
  const g = s.body.geometry, part = g.attributes.aPart.array, I = g.index!.array, S = spotsOf(s), map = new Map<number, number>(), far = new Map<number, number>(); s.paint(color, o.stuff ?? 'cloth', null);
  const hem = (v: number): number => { let d = far.get(v); if (d === undefined) far.set(v, (d = o.at(S[v]))); return d; };
  const put = (q: Spot, d: number): number => { const off = (typeof o.off === 'number' ? o.off : o.off(q)) * (0.7 + 0.3 * step01(0, 0.03, d)), i = s.v(vadd(q.p, q.n, off), o.kit?.(q, d) ?? (o.stuff === 'leather' ? [0, 0, 0] : [q.p[0] * 3, q.p[2] * 3, o.trim ? Math.max(d, 1e-4) : 0]), q.skin); for (let e = 0; e < 3; e++) s.nrm[i * 3 + e] = q.n[e]; return i; };
  const take = (v: number): number => { let i = map.get(v); if (i === undefined) map.set(v, (i = put(S[v], hem(v)))); return i; };
  const between = (a: number, b: number): number => { // where the hem crosses an edge
    if (a > b) return between(b, a); const key = -1 - (a * S.length + b); let i = map.get(key); if (i !== undefined) return i;
    const A = S[a], B = S[b], t = hem(a) / (hem(a) - hem(b)), w = new Map<number, number>(); for (const [q, k] of [[A, 1 - t], [B, t]] as const) for (let e = 0; e < q.skin.length; e += 2) w.set(q.skin[e], (w.get(q.skin[e]) ?? 0) + q.skin[e + 1] * k);
    const best = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = best.reduce((x, y) => x + y[1], 0);
    i = put({ ...A, p: vmix(A.p, B.p, t), n: vnorm(vmix(A.n, B.n, t)), skin: best.flatMap(([bone, x]) => [bone, x / sum]), down: mix(A.down, B.down, t) }, 0); map.set(key, i); return i;
  };
  for (let t = 0; t < I.length; t += 3) {
    const q = [I[t], I[t + 1], I[t + 2]]; if (q.some((v) => part[v * 4] !== PART.fur || part[v * 4 + 2] < -0.01 || (!o.head && S[v].head > 0.6))) continue;
    const poly: number[] = []; for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3], da = hem(a), db = hem(b); if (da > 0) poly.push(take(a)); if (da > 0 !== db > 0) poly.push(between(a, b)); }
    for (let e = 2; e < poly.length; e++) s.tri(poly[0], poly[e - 1], poly[e]);
  }
}

// The upright cat in its bones' own space is on all fours: what will be up is +z there, what will be in front is -y.
export interface Stance { up: V3; front: V3 }
export const TALL: Stance = { up: [0, 0, 1], front: [0, -1, 0] };
/** The same for the trunk of a cat of the usual build on its hind legs. */
export const RAISED: Stance = { up: vnorm([0, 0.31, 0.95]), front: vnorm([0, -0.95, 0.31]) };

export interface PanelsAt {
  /** The middle of the ring it hangs from, and how wide that is to the side and to the front. */
  at: V3; r: [number, number]; stance?: Stance; bone: 'hips' | 'chest';
  long: number;
  /** How much wider it is at the hem. */
  flare: number;
  /** Half of the gap in front, in radians: 0 = closed. */
  open?: number;
  /** What is under it and pushes: thighs or arms. */
  limbs: 'B' | 'F'; push?: number;
  pleats?: number; scallop?: [number, number]; n?: number;
  /** The colour of the inside, if it is another one. */
  lining?: Colour; /** How far behind the outside it is. */ thick?: number; stuff?: Stuff; trim?: boolean; /** 0..1: hangs in folds, more of them toward the hem. */ folds?: number;
  /** Longer behind (+) or in front (-). */
  train?: number;
}

/** Hangs a ring of cloth. */
export function hang(s: Sewing, color: Colour, o: PanelsAt): void {
  const { up, front } = o.stance ?? TALL, n = o.n ?? 8, open = o.open ?? 0, first = BONE_NAMES.length + s.extra.length, parent = BONE[o.bone], wrap = open === 0, name = `panel${first}_`;
  const way = (a: number): V3 => vadd([Math.sin(a), 0, 0], front, Math.cos(a)), top = (a: number): V3 => vadd(vadd(o.at, [1, 0, 0], Math.sin(a) * o.r[0]), front, Math.cos(a) * o.r[1]);
  const angle = (i: number): number => (wrap ? (i / n) * TAU : open + ((TAU - 2 * open) * i) / (n - 1)); for (let i = 0; i < n; i++) s.extra.push({ name: name + i, parent, rest: top(angle(i)) });
  const skin = (u: number, v: number): Skin => { const x = u * (wrap ? n : n - 1), i = Math.floor(Math.min(x, wrap ? n - 1e-6 : n - 1 - 1e-6)), f = step01(0, 1, x - i), w = step01(0, 0.22, v); return [first + i, w * (1 - f), first + ((i + 1) % n), w * f, parent, 1 - w].filter((_, k, all) => all[k | 1] > 1e-3); };
  const cols = s.n(o.pleats ? o.pleats * 4 : 36), rows = s.n(o.scallop ? 10 : 7);
  const at = (u: number, v: number, inside: number): V3 => {
    const a = wrap ? u * TAU : open + (TAU - 2 * open) * u, fold = (o.pleats ? 0.022 * (Math.abs(((u * o.pleats) % 1) * 2 - 1) * 2 - 1) : 0) * (0.3 + v) + (o.folds ?? 0) * 0.05 * v * Math.sin(a * 7 + 0.6 * Math.sin(a * 3));
    const bite = o.scallop ? o.scallop[1] * Math.abs(Math.sin(u * o.scallop[0] * Math.PI)) : 0, L = (o.long + (o.train ?? 0) * (0.5 - 0.5 * Math.cos(a)) - bite) * v; return vadd(vadd(top(a), way(a), o.flare * v ** 0.8 + fold - inside), up, -L);
  };
  s.paint(color, o.stuff ?? 'cloth').sheet(cols, rows, (u, v) => at(u, v, 0), { wrap, skin, kit: (u, v) => (o.stuff === 'print' ? [u * TAU * (o.r[0] + o.flare * v), v * o.long, (1 - v) * o.long] : [u * 9, v * 2, o.trim ? Math.max(1e-4, (1 - v) * o.long) : 0]) });
  if (o.lining) s.paint(o.lining, 'cloth').sheet(cols, rows, (u, v) => at(u, v * 0.995, o.thick ?? 0.014), { wrap, flip: true, skin });
  const lean = Math.atan2(o.flare, o.long); also(s, (bones) => new Panels(bones, name, Array.from({ length: n }, (_, i) => way(angle(i))), up, o.limbs, lean, o.push ?? 1));
}

/** One puppet more for whoever wears this. */
export function also(s: Sewing, make: PuppetMaker): void {
  const before = s.puppet; s.puppet = before ? (...a) => { const one = before(...a), two = make(...a); return { move: (...m) => { one.move(...m); two.move(...m); } }; } : make;
}

const V = new THREE.Vector3(), AXIS = new THREE.Vector3(), DOWN = new THREE.Vector3();
/** Each panel swings about the edge it hangs from: away from the limb below it, out in a pirouette, back when there is nothing to hold it up. */
class Panels implements Puppet {
  private panels: { b: THREE.Bone; way: THREE.Vector3; axis: THREE.Vector3; x: number; v: number }[]; private limbs: { b: THREE.Bone; rest: THREE.Vector3 }[]; private up: THREE.Vector3; private lean: number; private push: number; private spun = 0;
  constructor(bones: THREE.Bone[], name: string, ways: V3[], up: V3, limbs: 'B' | 'F', lean: number, push: number) {
    this.up = new THREE.Vector3(...up); this.lean = lean; this.push = push; const get = (n: string): THREE.Bone => bones.find((b) => b.name === n)!;
    this.panels = ways.map((w, i) => { const way = new THREE.Vector3(...w); return { b: get(name + i), way, axis: new THREE.Vector3().crossVectors(this.up, way).negate().normalize(), x: 0, v: 0 }; });
    this.limbs = (['L', 'R'] as const).map((side) => ({ b: get(`upper${limbs}${side}`), rest: get(`lower${limbs}${side}`).position.clone().normalize() }));
  }
  move(dt: number, c: Actor): void {
    const twirl = dt > 1e-4 ? Math.min(1, Math.abs(c.spin[1] - this.spun) / dt / 9) : 0; this.spun = c.spin[1]; const wind = Math.min(1, c.v / 26), k = Math.min(dt, 0.05);
    for (const p of this.panels) {
      let to = 0.55 * twirl; DOWN.copy(this.up).negate();
      for (const l of this.limbs) { V.copy(l.rest).applyQuaternion(l.b.quaternion); const down = V.dot(DOWN); AXIS.copy(V).addScaledVector(DOWN, -down); const out = AXIS.length(); if (out < 1e-3) continue; const toward = Math.max(0, AXIS.dot(p.way) / out); to = Math.max(to, this.push * Math.min(1.5, Math.atan2(out, down)) * toward - this.lean); }
      to += wind * (0.10 - 0.16 * p.way.dot(FRONT) * (this.up.z > 0.99 ? 1 : 0.5)) + 0.05 * wind * Math.sin(c.time * 19 + p.way.x * 3);
      if (dt < 1e-5) p.x = to; else { p.v += ((to - p.x) * 260 - p.v * 19) * k; p.x += p.v * k; } p.b.quaternion.setFromAxisAngle(p.axis, Math.max(-0.25, Math.min(1.6, p.x)));
    }
  }
}
const FRONT = new THREE.Vector3(0, -1, 0);
