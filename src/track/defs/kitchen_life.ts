// Breakfast Dash, whatever moves for no good reason, above all the Human.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { curve } from '../geo.ts';
import * as H from '../props/home.ts';
import { BLUE, BUTTER, CREAM, INK, TEAL, TOMATO, WHITE, matte, thin } from './kitchen_room.ts';
import { here } from './kitchen_things.ts';

const RAD = Math.PI / 180, ease = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ------------------------------------------------------------------------------------------------------ the Human

/** Where the slippers go: [foot (0 left, 1 right), how far along, how far to the left, which way they point]. 0.7 s and 14 units a step; numbers are pauses for coffee. */
const WALK: ([0 | 1, number, number, number] | number)[] = [
  [1, 21, -3.4, 0], [0, 35, 3.4, 0], [1, 49, -3.4, 0], [0, 56, 3.4, 0], [1, 57, -3.4, 0], 2.3, [1, 63, 0.4, 90], [0, 49, -3.4, 180], [1, 35, 3.4, 180], [0, 21, -3.4, 180], [1, 7, 3.4, 180], [0, 0, -3.4, 180], [1, -1, 3.4, 180], 1.4, [1, -7, -2.6, 270], [0, 7, 3.4, 360],
];
const STEP = 0.7, HIP = 21;
interface Foot { along: number; side: number; yaw: number; y: number; pitch: number; k: number; toA: number; toS: number; toY: number }
const foot = (): Foot => ({ along: 0, side: 0, yaw: 0, y: 0, pitch: 0, k: 0, toA: 0, toS: 0, toY: 0 });

/** The programme as a function of time: `k` runs 0..1 through a step and is -1 while the foot stands; `sip` runs 0..1 through a pause and is -1 otherwise. */
function walk(): { foot: (t: number, f: 0 | 1, o: Foot) => Foot; sip: (t: number) => number } {
  const S: { f: 0 | 1; t: number; a: [number, number, number]; b: [number, number, number] }[] = [], last: [number, number, number][] = [[7, 3.4, 0], [-7, -2.6, -90]]; let t = 0; const sips: [number, number][] = [];
  for (const w of WALK) { if (typeof w === 'number') { sips.push([t, w]); t += w; continue; } const b: [number, number, number] = [w[1], w[2], w[3]]; S.push({ f: w[0], t, a: last[w[0]], b }); last[w[0]] = b; t += STEP; }
  const period = t, clock = (time: number): number => (((time + 3.7) % period) + period) % period; return {
    sip(time) { const now = clock(time); for (const [t0, d] of sips) if (now > t0 && now < t0 + d) return (now - t0) / d; return -1; },
    foot(time, f, o) {
      const now = clock(time); let cur = S[0], before: [number, number, number] = f ? [-7, -2.6, -90] : [7, 3.4, 0], k = -1;
      for (const s of S) if (s.f === f) { if (now >= s.t + STEP) before = s.b; else if (now >= s.t) { cur = s; k = (now - s.t) / STEP; break; } else break; }
      const a = k < 0 ? before : cur.a, b = k < 0 ? before : cur.b, m = ease(k / 0.8); // the last fifth of a step comes straight down
      o.along = a[0] + (b[0] - a[0]) * m; o.side = a[1] + (b[1] - a[1]) * m; o.yaw = a[2] + (b[2] - a[2]) * m; o.k = k; o.toA = b[0]; o.toS = b[1]; o.toY = b[2];
      o.y = k < 0 ? 0 : k < 0.5 ? 6 * ease(k / 0.5) : 6 * (1 - ((k - 0.5) / 0.5) ** 2); o.pitch = k < 0 ? 0 : k < 0.5 ? 24 * Math.sin(k * 2 * Math.PI) : -9 * Math.sin((k - 0.5) * 2 * Math.PI);
      if (k < 0 && f === 1) for (const [t0, d] of sips) { const q = now - t0 - 0.5; if (q > 0 && q < d - 0.7) o.pitch = -11 * Math.max(0, Math.sin(q * 11)); } // an impatient toe
      return o;
    },
  };
}

/** One tartan slipper, toe toward +z, 10 long. The right one has seen better days. */
function slipper(k: TrackKit, right: boolean): void {
  const sole: [number, number][] = Array.from({ length: 20 }, (_, i): [number, number] => { const a = (i / 20) * Math.PI * 2, s = Math.sin(a); return [Math.cos(a) * (s > 0 ? 2.35 : 1.95 - 0.15 * Math.cos(2 * a)) * (s < 0 ? 0.96 : 1), s * (s > 0 ? 5 : 4.9)]; });
  const plaid = { mat: 'p-home-plaid' }, up = (v: number): number => Math.sqrt(Math.max(0, 1 - v ** 2.4));
  k.extrude(sole.map(([x, z]): [number, number] => [x, -z]), 0.8, matte('#5b3b4e', [0, 0.4, 0], { rot: [-90, 0, 0] })); k.extrude(sole.map(([x, z]): [number, number] => [x * 0.93, -z * 0.95]), 0.5, matte(CREAM, [0, 0.95, 0], { rot: [-90, 0, 0] }));
  k.add(H.sheet(12, 7, (u, v) => { const a = u * Math.PI, s = up(v); return [Math.cos(a) * 2.35 * (0.35 + 0.65 * s) * (v > 0.98 ? 0.2 : 1), 0.7 + 3.1 * Math.sin(a) ** 0.85 * s, 0.1 + 4.9 * v]; }, 8, 6), plaid);
  k.add(H.sheet(14, 1, (u, v) => { const a = Math.PI * (2 - u), z = Math.sin(a) * 4.75; return [Math.cos(a) * (2.02 + v * 0.12), 0.7 + v * (2.15 + 0.1 * (1 + z / 4.75)), z + 0.2]; }, 14, 3), plaid); // the heel, high enough to show what he paid for
  k.add(H.pipe([[-2.35, 2.2, 0.1], [-1.75, 3.2, 0.3], [0, 3.95, 0.4], [1.75, 3.2, 0.3], [2.35, 2.2, 0.1], [2.25, 2.75, -2.4], [1.4, 2.95, -4.2], [0, 3, -4.7], [-1.4, 2.95, -4.2], [-2.25, 2.75, -2.4]], (q) => 0.5 + 0.08 * Math.sin(q * 60), { sides: 6, step: 0.8, closed: true }), matte(WHITE));
  k.ball(1.05, matte(BUTTER, [0, 3.8, 2.4], { seg: 14, id: 0.6 }));
  if (right) { k.ball(1, matte('#ffb9a0', [-0.5, 1.7, 4.35], { seg: 10, scale: [0.95, 0.85, 1.1] })); k.ball(0.5, matte('#ffe0d2', [-0.5, 2.05, 5.05], { seg: 6, scale: [1, 0.7, 0.6] })); k.torus(1.02, 0.17, matte(CREAM, [-0.5, 1.7, 4.4], { rot: [-14, 0, 0], seg: 12, sides: 4 })); }
}

/** His head is still in it. Hides the ends of the legs, 22 wide. */
function sleepyCloud(k: TrackKit): void {
  for (const [x, y, z, r] of [[0, 0, 0, 5.6], [-5.4, -0.4, 0.8, 4.6], [5.2, -0.6, -0.6, 4.7], [-0.6, 0, 4.4, 4], [0.8, -0.3, -4.4, 4.1], [-2, 3.6, -0.4, 4], [3, 3, 0.8, 3.6], [-9, -1.4, 0.2, 2.6], [8.8, -1.5, 0.4, 2.7]]) k.ball(r, matte(WHITE, [x, y, z], { seg: r > 3 ? 18 : 12, squash: 0.84, grad: 0.14, id: 0.5 }));
}

/** What hangs in the air beside the cloud, small enough to hide in it: three Zs, or three notes. Drawn for whoever comes along lane A. */
const PLACE = [[-7.6, 6.4, 1.3], [-10.6, 9.6, 1.75], [-14.8, 13.6, 2.3]] as const;
const zed = (k: TrackKit, i: number): unknown => k.extrude([[-1, 1], [1, 1], [1, 0.52], [-0.3, -0.52], [1, -0.52], [1, -1], [-1, -1], [-1, -0.52], [0.3, 0.52], [-1, 0.52]].map(([u, v]): [number, number] => [u * PLACE[i][2], v * PLACE[i][2]]), 0.7, matte(BLUE, undefined, { rot: [0, 180, i % 2 ? -14 : 10], id: 0.8 }));
function note(k: TrackKit, i: number): void {
  k.group({ rot: [0, 180, i % 2 ? -12 : 9], scale: 0.8 + 0.18 * i }, () => {
    const c = matte([TEAL, TOMATO, BLUE][i], undefined, { id: 0.8 }), two = i === 1, x = two ? 1.6 : 0; for (const q of two ? [x, x - 3.4] : [x]) { k.ball(1, { ...c, at: [q, -1.9, 0], scale: [1.3, 0.95, 0.6], rot: [0, 0, 22], seg: 14 }); k.box(0.45, 4.6, 0.7, { ...c, at: [q + 0.95, -1.7, 0] }); }
    if (two) k.box(3.85, 1.05, 0.7, { ...c, at: [x - 0.75, 1.9, 0] }); else k.extrude([[0.75, 2.9], [0.75, 1.5], [2, 0.6], [2.3, -0.7], [2.75, 0.5], [2.3, 1.8]], 0.7, c);
  });
}

/**
 * THE HUMAN. All that anybody ever sees of him: tartan slippers and pyjama legs, on his way to the coffee and back; the rest is still asleep. Walks 56 units toward +z of the
 * group and returns; a shadow grows where the next slipper will come down, and only then does it hurt. Between steps they are just furniture. On the final lap the coffee works.
 * `evening`: there is no more coffee, so he keeps his rhythm to the end. What he says instead: in his pauses, and on the final lap.
 */
export function human(k: TrackKit, evening?: { pause: string; last: string }): void {
  const awake = !k.hasMat('pyjama'); if (awake) { // a house that brings its own gets the slippers alone: at 3:00 AM he is in bed
    k.mat('pyjama', { color: '#fff6e6', scale: 1, glsl: 'float s = fract(uv.x/18.85*8.), w = fwidth(uv.x)*.4 + .004; albedo = mix(albedo, vec3(.10,.30,.66), smoothstep(w, -w, abs(s - .5) - .2)); albedo = mix(albedo, vec3(.80,.13,.10), smoothstep(w, -w, abs(s - .02) - .03));' }); // eight stripes round a leg of radius 3
    k.mat('gloom', { color: '#3d2a6b', shade: 'unlit', alpha: 0.42, ink: 0 });
  }
  const W = walk(), put = here(k), o = foot(), o2 = foot(), Y = new Vector3(0, 1, 0), hip = new Vector3(), way = new Vector3(), q1 = new Quaternion();
  /** His own time: half as fast again once he is awake. */
  const pace = (t: number, c: MotionContext): number => (awake && !evening ? t + 0.45 * Math.max(0, c.finalT) : t);
  const turn = (q: { set: (x: number, y: number, z: number, w: number) => unknown }, yaw: number, pitch: number): void => { const cy = Math.cos((yaw * RAD) / 2), sy = Math.sin((yaw * RAD) / 2), cp = Math.cos((pitch * RAD) / 2), sp = Math.sin((pitch * RAD) / 2); q.set(cy * sp, sy * cp, -sy * sp, cy * cp); };
  const lift = (f: Foot): number => f.y + Math.abs(Math.sin(f.pitch * RAD)) * 3.4;
  /** Where the legs meet: between the feet, over the one that stands, a little higher with every step. Returns the way he is facing. */
  const hips = (t: number): number => { const L = W.foot(t, 0, o), R = W.foot(t, 1, o2), lean = 0.3 * (Math.sin(Math.max(0, R.k) * Math.PI) - Math.sin(Math.max(0, L.k) * Math.PI)); hip.set(L.side * (0.5 + lean) + R.side * (0.5 - lean), HIP + 0.4 * Math.max(L.y, R.y), L.along * (0.5 + lean) + R.along * (0.5 - lean)); return (L.yaw + R.yaw) / 2; };
  for (const f of [0, 1] as const) {
    k.mover(`slipper${f}`, {
      motion: (t, pos, q, c) => { W.foot(pace(t, c), f, o); pos.set(o.side, lift(o), o.along); turn(q, o.yaw, o.pitch); put(pos, q); },
      hazard: { kind: 'squash', radius: 3.1, offset: [0, 0.4, 0.4], when: (t, c) => { const s = W.foot(pace(t, c), f, o); return s.k > 0.62 && s.y < 4.6; } }, build: () => {
        slipper(k, f === 1); const lens: [number, number][] = [[0, 6], [1.5, 2.8], [2.3, 0], [1.5, -2.8], [0, -6]]; // pointed: whoever runs into it slides past. Whoever lands on it gets a lift.
        k.extrude([...lens, ...lens.slice(1, 4).reverse().map(([x, y]): [number, number] => [-x, y])], 2.8, { mat: 'dark', only: 'collision', rot: [-90, 0, 0], at: [0, 1.6, 0] }); k.cyl(1.7, 12, { mat: 'dark', only: 'collision', at: [0, 2.8, -2.2], sides: 6 });
      },
    });
    if (awake) k.mover(`leg${f}`, { solid: false, motion: (t, pos, q, x) => {
      const yaw = hips(pace(t, x)), F = f ? o2 : o, side = (f ? -2.2 : 2.2), c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD); turn(q1, F.yaw, F.pitch); pos.set(0, 2.5, -2.2).applyQuaternion(q1); pos.x += F.side; pos.y += lift(F); pos.z += F.along;
      way.set(hip.x + side * c, hip.y, hip.z - side * s).sub(pos).normalize(); q.setFromUnitVectors(Y, way).multiply(turned(F.yaw)); put(pos, q);
    }, build: () => { k.lathe([[2.3, 0.3], [2.8, 0], [2.9, 0.9], [2.55, 1.3], [2.75, 2.4], [2.5, 4], [2.8, 5.4], [2.62, 8], [2.85, 13], [3, 18.6]], { mat: 'pyjama', sides: 20 }); } });
    // nothing to see: tells the bots where a foot is, or will be, low enough to matter (a little forward: toes stick out)
    k.mover(`slipperGhost${f}`, { solid: false, avoid: 3.4, motion: (t, pos, q, c) => { W.foot(pace(t, c), f, o); const land = o.k > 0.55, yaw = (land ? o.toY : o.yaw) * RAD; pos.set((land ? o.toS : o.side) + Math.sin(yaw) * 1.6, land || o.y < 3 ? 0.5 : -90, (land ? o.toA : o.along) + Math.cos(yaw) * 1.6); q.set(0, 0, 0, 1); put(pos, q); }, build: () => {} });
    k.mover(`slipperShade${f}`, { solid: false, motion: (t, pos, q, c) => { W.foot(pace(t, c), f, o); pos.set(o.toS, o.k < 0 ? 0.1 : -0.72 + 0.86 * ease(o.k / 0.95), o.toA); turn(q, o.toY, 0); put(pos, q); }, build: () => { k.lathe([[5.4, -0.02], [4.6, 0.2], [3.4, 0.4], [1.8, 0.55], [0, 0.6]], { mat: 'gloom', scale: [0.62, 1, 1.12], sides: 28 }); } });
  }
  if (!awake) return;
  /** Something that comes out of the cloud as `e` goes from 0 to 1, and hides in it otherwise. */
  const beside = (t: number, c: MotionContext, pos: Vector3, q: Quaternion, e: number, x: number, y: number): void => { hips(pace(t, c)); pos.copy(hip); pos.x += x * e; pos.y += y * e; q.set(0, 0, 0, 1); put(pos, q); };
  k.mover('sleepyCloud', { solid: false, motion: (t, pos, q, c) => beside(t, c, pos, q, 1, 0, 0.3 * Math.sin(t * 1.7)), build: () => sleepyCloud(k) });
  PLACE.forEach(([x, y], i) => {
    k.mover(`zed${i}`, { solid: false, castShadow: false, motion: (t, pos, q, c) => beside(t, c, pos, q, 1 - ease((c.finalT - 0.2 * i) / 0.5), x, y + 0.4 * Math.sin(t * 1.7 - i)), build: () => zed(k, i) });
    k.mover(`note${i}`, { solid: false, castShadow: false, motion: (t, pos, q, c) => beside(t, c, pos, q, ease((c.finalT - 0.8 - 0.2 * i) / 0.5), x, y + 1.3 * Math.abs(Math.sin(pace(t, c) * 4.5 + i * 1.57))), build: () => note(k, i) });
  });
  // the coffee, or what one hears of it: jumps out of the cloud in every pause, until there is something better to say
  k.mover('slurp', { solid: false, castShadow: false, motion: (t, pos, q, c) => { const s = c.finalT > 0 ? -1 : W.sip(t); beside(t, c, pos, q, ease((s - 0.2) / 0.12) * (1 - ease((s - 0.82) / 0.12)), -13, 2 + 1.2 * Math.abs(Math.sin(t * 9)) * (s < 0.45 ? 1 : 0)); }, build: () => k.sign({ at: [0, 0, 0], rot: 180, size: [10, 5], text: evening?.pause ?? 'slurp', font: 'display', fg: TOMATO, bg: WHITE, border: INK, shape: 'cloud', double: true }) });
  k.mover('morning', { solid: false, castShadow: false, motion: (t, pos, q, c) => beside(t, c, pos, q, ease((c.finalT - 1.4) / 0.4), -14.5, 0.7 * Math.abs(Math.sin(pace(t, c) * 4.5))), build: () => k.sign({ at: [0, 0, 0], rot: 180, size: [11.5, 6.2], text: evening?.last ?? 'GOOD\nMORNING!', font: 'display', fg: TOMATO, bg: '#ffe08a', border: INK, shape: 'cloud', double: true }) });
}
const YAW = new Quaternion(), turned = (yaw: number): Quaternion => YAW.set(0, Math.sin((yaw * RAD) / 2), 0, Math.cos((yaw * RAD) / 2));

/** Paper flags under a line of points, for whoever has to find that line in a hurry. */
export function bunting(k: TrackKit, points: V3[], gap = 2.6): void {
  const F = curve(points.map((p) => ({ p })), { step: 0.4 }), tints: Hex[] = [TOMATO, BUTTER, TEAL, CREAM, '#ff9cab', '#5e90dc'], every = Math.round(gap / 0.4);
  k.deco(() => { for (let i = Math.round(every / 2), n = 0; i < F.length; i += every, n++) { const f = F[i], yaw = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI + 90; k.add(H.flat([[-0.85, 0], [0, -2], [0.85, 0]]), thin(tints[n % 6], [f.pos.x, f.pos.y - 0.05, f.pos.z], { rot: [((n * 37) % 17) - 8, yaw, (Math.asin(Math.max(-1, Math.min(1, f.tan.y))) * 180) / Math.PI], id: (n % 3) * 0.3 })); } });
}
