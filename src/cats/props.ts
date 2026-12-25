// What happens to cats: the Cone of Shame, a cardboard box, a robot vacuum and a lot of yarn. Built once per look, on demand.
import * as THREE from 'three';
import type { V3 } from '../core/types.ts';
import { Sewing, frame, place, type Frame, type Kit } from './kit.ts';
import { vadd, vcross, vmix, vnorm, vsub, type CatBody } from './mesh.ts';
import { BONE, type Anatomy } from './rig.ts';

const memo = new Map<string, unknown>();
/** Props are shared by all cats with the same look. */
function once<T>(kind: string, body: CatBody, make: (s: Sewing) => T): T {
  const key = `${kind}|${JSON.stringify(body.anatomy.look)}`; let v = memo.get(key) as T | undefined; if (v === undefined) memo.set(key, (v = make(new Sewing(body, 0)))); return v;
}
/** Moves a finished geometry so that `o` (unscaled) becomes its origin: it can then hang from a bone or be scaled in place. */
function around(g: THREE.BufferGeometry, o: V3, k: number): THREE.BufferGeometry { g.translate(-o[0] * k, -o[1] * k, -o[2] * k); g.computeBoundingSphere(); return g; }
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rect = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// ----------------------------------------------------------------------------------------- the cone of shame

/** Clear plastic and its padded rims, both relative to the head bone; and where the collar is, which way the cone opens, how long and how wide it is. */
export interface Cone { plastic: THREE.BufferGeometry; trim: THREE.BufferGeometry; collar: THREE.Vector3; axis: THREE.Vector3; length: number; radius: number }

export const coneOfShame = (body: CatBody): Cone => once('cone', body, (s) => {
  const { headK: H, joints: J, sizeK: k } = s.a, F = frame(s.h(0, -0.10, -0.27), [0, 0.20, 1]), r0 = 0.245 * H + 0.04 * s.a.look.fluff, L = 0.62 * H, r1 = Math.max(0.60 * H, Math.min(0.74 * H, F.o[1] + F.z[1] * L - 0.12)), at = (t: number, off = 0): [number, number] => [r0 + (r1 - r0) * t ** 0.96 + off, L * t];
  s.paint('#ffffff', 'cloth', [BONE.head, 1]).lathe(F, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => at(t)), 36);
  const plastic = around(s.build(k), J.head, k), t = new Sewing(body, 0); t.skin = [BONE.head, 1];
  const hoop = (r: number, z: number, n: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return place(F, Math.cos(a) * r, Math.sin(a) * r, z); });
  t.paint('#8fd0ff', 'gloss').sweep(hoop(r1, L, 40), F.z, () => [0.020 * H, 0.013 * H], 7, { loop: true });
  t.paint('#ff8fb0', 'cloth').sweep(hoop(r0, 0, 30), F.z, () => [0.034 * H, 0.030 * H], 8, { loop: true, kit: (q, u) => [q, u, 0] });
  // the seam: an overlap with three snap fasteners, low on the cat's right where vets always put it
  const a = -2.15, dir = (q: number, off: number): V3 => { const [r, z] = at(q, off); return place(F, Math.cos(a) * r, Math.sin(a) * r, z); }, side: V3 = place({ ...F, o: [0, 0, 0] }, -Math.sin(a), Math.cos(a), 0);
  t.paint('#c9e8ff', 'gloss').sweep([0.03, 0.35, 0.68, 0.98].map((q) => dir(q, 0.006)), side, () => [0.011 * H, 0.004 * H], 6);
  const out = vnorm(vadd(place({ ...F, o: [0, 0, 0] }, Math.cos(a), Math.sin(a), 0), F.z, -0.55));
  t.paint('#ffffff', 'gloss'); for (const q of [0.22, 0.5, 0.78]) t.lathe(frame(dir(q, 0.012), out), [[0.019 * H, 0], [0.019 * H, 0.008 * H], [0.012 * H, 0.013 * H], [0, 0.013 * H]], 10);
  // the clinic's sticker, for the traffic behind
  const up = Math.PI / 2, [sr, sz] = at(0.50, 0.010), N = vnorm(vadd(F.y, F.z, -0.66)), S = frame(place(F, Math.cos(up) * sr, Math.sin(up) * sr, sz), N, F.z), arm = 0.030 * H, len = 0.078 * H;
  t.paint('#ffffff', 'gloss').lathe(S, [[0.118 * H, -0.004], [0.118 * H, 0.004], [0.112 * H, 0.007], [0, 0.007]], 24);
  t.paint('#ff5d7e', 'gloss').slab({ ...S, o: vadd(S.o, S.z, 0.009) }, [[-arm, -len], [arm, -len], [arm, -arm], [len, -arm], [len, arm], [arm, arm], [arm, len], [-arm, len], [-arm, arm], [-len, arm], [-len, -arm], [-arm, -arm]], 0.010, 0.003, () => [0, 0, 0]);
  return { plastic, trim: around(t.build(k), J.head, k), collar: new THREE.Vector3(...vsub(F.o, J.head)).multiplyScalar(k), axis: new THREE.Vector3(...F.z), length: L * k, radius: (r1 + 0.02 * H) * k };
});

// --------------------------------------------------------------------------------------- the cardboard box

/** How a cat folds itself into a box, in root space units: where the walls are and how far the head is pulled in. */
export interface BoxFit { geometry: THREE.BufferGeometry; headShift: THREE.Vector3; textY: number }

export const cardboardBox = (body: CatBody): BoxFit => once('box', body, (s) => {
  const a: Anatomy = s.a, { headK: H, sizeK: k, width: C, girth: G, trunkY: Y, look } = a, dy = -0.16 * H, dz = -0.30;
  const W = Math.max(0.350 * H + 0.075 * look.fluff, 0.310 * C) + 0.075, zB = Math.min(a.tailRoot[2], -0.355 - 0.255 * G) - 0.05, zF = a.head[2] + dz + 0.300 * H, top = a.head[1] + dy + 0.300 * H, bot = Math.max(0.19, Y - 0.17), mid = (top + bot) / 2, T = 0.024;
  const c: V3 = [0, mid, (zB + zF) / 2], h = top - bot, L = zF - zB, tan = '#cfa06a';
  // walls lean a little: nothing in a cat's world is square
  const panel = (o: V3, z: V3, up: V3, w: number, hh: number, tag: number) => { const F: Frame = frame(o, z, up); s.slab(F, rect(-w / 2, -hh / 2, w / 2, hh / 2), T, 0.005, (x, y, f): Kit => [x, y, f > 0 ? tag : f < 0 ? 2 : 1]); };
  s.paint(tan, 'card', [BONE.body, 1]); panel([0, mid, zB], [0.03, 0, -1], [0, 1, 0], W * 2, h, 4);
  s.paint(tan, 'card'); panel([W, mid, c[2]], [1, 0.05, 0.02], [0, 1, 0], L, h, 5);
  s.paint(tan, 'card'); panel([-W, mid, c[2]], [-1, 0.06, 0], [0, 1, 0], L, h, 5);
  s.paint(tan, 'card'); panel([0, top, c[2]], [0, 1, 0.015], [0, 0, 1], W * 2 + T, L + T, 6);
  // the front has a slit to look through, dark behind
  const ey = a.head[1] + dy, sw = 0.300 * H, sh = 0.128 * H, FF = frame([0, 0, zF], [0, 0, 1]), strip = (x0: number, y0: number, x1: number, y1: number) => s.slab(FF, rect(x0, y0, x1, y1), T, 0.004, (x, y, f): Kit => [x, y, f > 0 ? 3 : f < 0 ? 2 : 1]);
  s.paint(tan, 'card'); strip(-W, bot, W, ey - sh); strip(-W, ey + sh, W, top); strip(-W, ey - sh, -sw, ey + sh); strip(sw, ey - sh, W, ey + sh);
  s.paint('#171022', 'glow').sheet(1, 1, (u, v) => [(u * 2 - 1) * (W - T), bot + 0.02 + (h - 0.04) * v, zF - 0.26 * H], {});
  // flaps hang open at the bottom, no two at the same angle
  const flap = (o: V3, out: V3, w: number, len: number, splay: number) => { const z = vnorm(vadd(out, [0, 1, 0], Math.tan(splay))), F = frame(o, z, [0, 1, 0]); s.paint(tan, 'card'); s.slab(F, rect(-w / 2, -len, w / 2, 0.01), T * 0.8, 0.004, (x, y, f): Kit => [x, y, f > 0 ? 3 : f < 0 ? 2 : 1]); };
  const fl = Math.min(0.16, bot * 0.42); flap([0, bot, zB], [0, 0, -1], W * 1.94, fl, 0.42); flap([0, bot, zF], [0, 0, 1], W * 1.92, fl, 0.62); flap([W, bot, c[2]], [1, 0, 0], L * 0.96, fl, 0.50); flap([-W, bot, c[2]], [-1, 0, 0], L * 0.97, fl, 0.34);
  // tape hanging over the edge at the back, and a hole for the tail
  s.paint('#d9a95c', 'gloss').sheet(4, 6, (u, v) => [(u * 2 - 1) * 0.075, v < 0.5 ? top + T * 0.62 : top + T * 0.62 - (v - 0.5) * 2 * h * 0.20, v < 0.5 ? zB - T * 0.62 + (0.5 - v) * 0.2 : zB - T * 0.65 - 0.004], { flip: true });
  const hole = a.tailRoot[1] + 0.02; s.paint('#3a2430', 'cloth').sheet(20, 1, (u, v) => { const an = u * Math.PI * 2, r = v * (0.115 + 0.030 * look.tailFluff) * (1 + 0.10 * Math.sin(an * 5)); return [Math.cos(an) * r, hole + Math.sin(an) * r, zB - T * 0.62]; }, { wrap: true });
  for (const side of [1, -1]) s.sheet(16, 1, (u, v) => { const an = u * Math.PI * 2, r = v * (1 + 0.12 * Math.sin(an * 5 + side)); return [side * 0.205 * H + Math.cos(an) * r * 0.150 * H, top + T * 0.62, a.head[2] + dz - 0.035 * H + Math.sin(an) * r * 0.085 * H]; }, { wrap: true, flip: true });
  const geometry = around(s.build(k), a.joints.body, k);
  return { geometry, headShift: new THREE.Vector3(0, dy, dz).multiplyScalar(k), textY: (hole - 0.115 - 0.030 * look.tailFluff + bot) / 2 - mid - 0.045 }; // the writing goes between the tail and the lower edge
});

// ------------------------------------------------------------------------------------------ the robot vacuum

/** Height of the deck the cat stands on. */
export const ROOMBA_DECK = 0.27;

/** Dustin, the robot vacuum. Same machine for everybody; +z forward, wheels on the ground. */
export const robotVacuum = (body: CatBody): { hull: THREE.BufferGeometry; brush: THREE.BufferGeometry; brushAt: V3 } => {
  const have = memo.get('roomba') as ReturnType<typeof robotVacuum> | undefined; if (have) return have;
  const s = new Sewing(body, 0), up = frame([0, 0, 0], [0, 1, 0], [0, 0, 1]), R = 0.86, D = ROOMBA_DECK; s.skin = [0, 1];
  s.paint('#f7f3ea', 'gloss').lathe(up, [[0, 0.055], [0.70, 0.055], [0.79, 0.075], [R, 0.125], [R, 0.200], [R - 0.03, 0.240], [R - 0.10, D - 0.006], [R - 0.14, D]], 48);
  s.paint('#3fbfa8', 'gloss').lathe(up, [[R - 0.14, D], [R - 0.155, D + 0.010], [R - 0.225, D + 0.010], [R - 0.24, D]], 48);
  s.paint('#e6ebf4', 'gloss').lathe(up, [[R - 0.24, D], [0.30, D + 0.002], [0, D + 0.002]], 40);
  // bumper: a soft dark lip round the front, with the closest thing it has to a face
  const bump = (a: number, y: number, off: number): V3 => [Math.sin(a) * (R + off), y, Math.cos(a) * (R + off)], A = 1.75, prof: [number, number][] = [[0.085, -0.02], [0.095, 0.030], [0.150, 0.046], [0.205, 0.038], [0.225, -0.01]];
  s.paint('#3d4560', 'gloss').sheet(34, prof.length - 1, (u, v) => { const q = prof[Math.round(v * (prof.length - 1))], a = (u * 2 - 1) * A, e = Math.min(1, (1 - Math.abs(u * 2 - 1)) * 14); return bump(a, q[0] + (0.15 - q[0]) * (1 - e) * 0.5, q[1] * e - 0.02 * (1 - e)); }, {});
  for (const side of [1, -1]) { // ^ ^
    s.paint('#7dffea', 'glow').sweep([-0.055, -0.028, 0, 0.028, 0.055].map((x) => bump(side * 0.19 + x / R, 0.138 + 0.036 * (1 - (x / 0.055) ** 2), 0.050)), [0, 1, 0], () => [0.013, 0.006], 6);
  }
  s.paint('#7dffea', 'glow').sweep([-0.04, -0.02, 0, 0.02, 0.04].map((x) => bump(x / R, 0.128 - 0.016 * (1 - (x / 0.04) ** 2), 0.050)), [0, 1, 0], () => [0.008, 0.006], 6);
  // rear deck: power button that breathes, dust bin latch, tail lights
  s.paint('#3d4560', 'gloss').lathe(frame([0, D, -0.56], [0, 1, 0], [0, 0, 1]), [[0.092, 0], [0.092, 0.018], [0.076, 0.026], [0.070, 0.022]], 24);
  s.paint('#8dff6a', 'glow').lathe(frame([0, D, -0.56], [0, 1, 0], [0, 0, 1]), [[0.072, 0.020], [0.050, 0.030], [0, 0.033]], 20, () => [0, 0, 0]);
  for (const side of [1, -1]) s.paint('#ff4d6d', 'glow').sweep([-0.05, 0, 0.05].map((x) => { const a = Math.PI + side * 0.42 + x; return bump(a, 0.165, 0.004); }), [0, 1, 0], (t) => [[0.012, 0.020, 0.012][Math.round(t * 2)], 0.012], 7, { kit: () => [side * 3, 0, 0] });
  s.paint('#3d4560', 'gloss').sweep([-0.14, -0.07, 0, 0.07, 0.14].map((x) => bump(Math.PI + x, 0.162, 0.002)), [0, 1, 0], () => [0.030, 0.010], 6);
  // a paw print sticker: this one belongs to the cat now
  s.paint('#ff8fb0', 'gloss'); for (const [x, z, r] of [[0, 0, 0.052], [-0.052, 0.050, 0.021], [-0.018, 0.080, 0.022], [0.022, 0.080, 0.022], [0.055, 0.048, 0.021]]) s.lathe(frame([0.40 + x, D + 0.003, -0.36 + z], [0, 1, 0], [0, 0, 1]), [[r, 0], [r, 0.003], [0, 0.004]], 12);
  s.paint('#2a2f42', 'gloss'); for (const side of [1, -1]) s.lathe(frame([side * 0.50 - 0.04, 0.062, 0], [1, 0, 0]), [[0, 0], [0.062, 0], [0.062, 0.08], [0, 0.08]], 14);
  const hull = s.build(1), b = new Sewing(body, 0); b.skin = [0, 1]; b.paint('#3d4560', 'gloss').lathe(up, [[0, 0.020], [0.050, 0.020], [0.050, 0.050], [0, 0.060]], 10); // side brush: three springy arms
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; for (const w of [-0.16, 0, 0.16]) b.paint(w ? '#ffd23f' : '#ff9f43', 'cloth').sweep([0.04, 0.14, 0.24].map((r, j): V3 => [Math.cos(a + w * j * 0.6 - 0.18 * j) * r, 0.030 - 0.010 * j, Math.sin(a + w * j * 0.6 - 0.18 * j) * r]), [0, 1, 0], (t) => [0.009 - 0.003 * t, 0.009 - 0.003 * t], 4, { kit: () => [0, 0, 0] }); }
  const out = { hull, brush: b.build(1), brushAt: [-0.66, 0, 0.56] as V3 }; hull.computeBoundingSphere(); out.brush.computeBoundingSphere(); memo.set('roomba', out); return out;
};

// ------------------------------------------------------------------------------------------------ the yarn

/** Loops of wool wound round trunk, neck and head, following the skin; k.z = when each stretch appears as the cat is wrapped up. */
export const yarnTangle = (body: CatBody): THREE.BufferGeometry => once('yarn', body, (s) => {
  const Y = s.a.trunkY, C = s.a.width, r = 0.021, wool = '#ff4f7b', n = 34, turns = 9, rnd = (i: number) => { const x = Math.sin(i * 91.7 + 3.1) * 4375.85; return x - Math.floor(x); };
  let len = 0, i = 0; const lay = (ring: V3[]) => { const k = i++, skins = ring.map((p) => s.bodySkin(p)); s.paint(wool, 'yarn', null); s.sweep(ring, [0, 0, 1], () => [r, r], 6, { loop: true, skin: (t) => skins[Math.round(t * n) % n], kit: (t, u) => [u, len + t * 1.6, (k + t) / (turns + 4)] }); len += 1.6; }; // a strand bends as one
  s.fitTo('trunk'); for (let t = 0; t < turns; t++) {
    const c: V3 = [0, Y + 0.01, 0.30 - 0.68 * (t / (turns - 1))], tz = (rnd(t) - 0.5) * 1.3, tx = (rnd(t + 20) - 0.5) * 0.9; lay(s.lasso(c, vnorm([0, 1, tz]), vnorm([1, 0, tx]), r * (0.6 + 1.6 * rnd(t + 40)), n));
  }
  const J = s.a.joints; s.fitTo('leg'); lay(s.lasso([0, J.lowerFL[1] * 0.80, J.lowerFL[2] + 0.02], [0, 0.10, 1], [1, 0.16, 0], r * 0.8, n)); lay(s.lasso([0, J.footBL[1] * 1.12, J.footBL[2] + 0.05], [0, -0.1, 1], [1, -0.14, 0], r * 0.8, n)); s.fitTo(null); // hobbled, front and back
  lay(s.brow((a) => 0.30 + 0.42 * Math.sin(a + 0.9), r * 0.8, n).map((q) => q.p)); lay(s.brow((a) => -1.02 - 0.12 * Math.sin(a + 0.2) + 1.15 * sstep(0.9, 2.6, Math.abs(((a + Math.PI) % (Math.PI * 2)) - Math.PI)), r * 0.9, n).map((q) => q.p)); // over the brow and under the chin: the eyes have to stay free to look appalled
  // what is left of the ball sits on the cat's back, looking pleased
  const o = s.drape([0.04, Y + 0.3, -0.16], 0.10), R = 0.145, skin = s.bodySkin(o), wind = (e1: V3, e2: V3, w: number) => {
    s.paint(wool, 'yarn', skin); s.sweep(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return vadd(vadd(o, e1, Math.cos(a) * R * w), e2, Math.sin(a) * R * w); }), vcross(e1, e2), () => [0.030, 0.016], 5, { loop: true, kit: (t, u) => [u, t * 0.9, 0.2] });
  };
  s.paint(wool, 'yarn', skin).ball(o, R * 0.97, 14, (u, v) => [v * 3, u * 2, 0.2]); wind([1, 0, 0], [0, 1, 0], 1); wind([0.7, 0, 0.7], vnorm([0.2, 1, -0.2]), 1.02); wind(vnorm([1, 0.5, 0]), [0, 0, 1], 1.03); wind(vnorm([1, -0.6, 0.2]), vnorm([0.1, 0.3, 1]), 1.0);
  const from = s.drape([-0.16 * C, Y + 0.12, 0.1], 0.03), over = s.drape([-0.30 * C, Y - 0.05, 0.02], 0.06), end: V3 = [-0.36 * C, Math.max(0.08, Y - 0.34), -0.10]; // a loose end
  s.paint(wool, 'yarn', s.bodySkin(from)); s.sweep(Array.from({ length: 9 }, (_, i) => { const t = i / 4, q = t < 1 ? vmix(from, over, t) : vmix(over, end, t - 1); return vadd(q, [Math.sin(t * 4.5), 0, Math.cos(t * 4.5)], 0.03); }), [0, 0, 1], () => [r, r], 6, { kit: (t, u) => [u, t * 0.6, 0.95] });
  return s.build(s.a.sizeK);
});
