// TOMB OF BASTET: the sacred scarabs. Every evening somebody has to roll the sun back to where it started, and they do it the way their kind does everything: backwards, head down, pushing with the hind legs.
// The sun is hot and bowls you over; the beetle's back is a trampoline. So: aim behind the ball.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CARN, CREAM, INKY, LAPIS, paint } from './tomb_look.ts';
import { landscape } from './tomb_outside.ts';
import * as P from './tomb_plan.ts';

const SUN_R = 2.1, GAP = 4.5, PACE = 6.5; // slow enough to see which way it is going
const BOUNCE = { type: 'bounce', power: 26, foot: 'cloth' } as const;

/** One beetle with its sun. It walks a flat loop over the road, `s` units along the dunes, from `u0` to `u1` (to the right of the middle of the road). */
function scarab(k: TrackKit, name: string, s: number, u0: number, u1: number, start: number): void {
  const road = k.curve(P.dunePts(), { step: 1 }), f = road.at(s), land = landscape(k), mid = (u0 + u1) / 2, half = (u1 - u0) / 2;
  const ground = (x: number, z: number): number => { let d = 1e9, y = 0; for (const q of road.frames) { const e = Math.hypot(x - q.pos.x, z - q.pos.z); if (e < d) { d = e; y = q.pos.y; } } return d < 8.6 ? y : d < 9.5 ? y + 0.35 : land(x, z); };
  const loop = k.curve(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, u = mid + half * Math.cos(a), v = 6.5 * Math.sin(a), x = f.pos.x + f.right.x * u + f.tan.x * v, z = f.pos.z + f.right.z * u + f.tan.z * v; return { p: [x, ground(x, z), z] as V3 }; }), { closed: true, step: 0.8 }).frames.map((q) => q.pos);
  const n = loop.length, L = loop.reduce((a, p, i) => a + p.distanceTo(loop[(i + 1) % n]), 0), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), a = new Vector3(), b = new Vector3(), qa = new Quaternion();
  const place = (d: number, out: Vector3): Vector3 => { const x = ((((d / L) % 1) + 1) % 1) * n, j = Math.floor(x) % n; return out.lerpVectors(loop[j], loop[(j + 1) % n], x - Math.floor(x)); };
  const way = (t: number): number => start * L + PACE * t;
  k.mover(`${name}Sun`, {
    solid: false, hazard: { kind: 'spin', radius: SUN_R - 0.1 },
    motion: (t, p, q) => { const d = way(t); place(d + 0.5, a); place(d - 0.5, b); q.setFromAxisAngle(Y, Math.atan2(a.x - b.x, a.z - b.z)).multiply(qa.setFromAxisAngle(X, d / SUN_R)); place(d, p); p.y += SUN_R; },
    build: () => {
      k.ball(SUN_R, { mat: 'littleSun', seg: 22, rot: 180 });
      k.deco(() => { // a cat's face, and it is not feeling well
        const on = (x: number, y: number, r = SUN_R + 0.02): V3 => [x, y, Math.sqrt(Math.max(0, r * r - x * x - y * y))];
        for (const e of [-1, 1]) {
          k.tube(Array.from({ length: 24 }, (_, i): V3 => { const w = i * 0.62, r = 0.07 + i * 0.0195; return on(e * 0.78 + Math.cos(w) * r, 0.35 + Math.sin(w) * r); }), 0.065, { ...paint(INKY, [0, 0, 0]), sides: 5, step: 0.14 }); // dizzy eyes
          k.cone(0.62, 1.1, { ...paint('#f2701d', [e * 1.05, 1.6, 0.5]), sides: 4, rot: [18, 0, -e * 30] });
          k.ball(0.3, { ...paint('#ff6b4a', on(e * 1.25, -0.35)), scale: [1, 0.7, 0.5], seg: 8 });
        }
        k.tube([[-0.62, -0.62], [-0.36, -0.44], [-0.12, -0.66], [0.12, -0.44], [0.36, -0.66], [0.62, -0.46]].map(([x, y]) => on(x, y)), 0.08, { ...paint(INKY, [0, 0, 0]), sides: 5, step: 0.1 }); k.ball(0.17, { ...paint(CARN, on(0, -0.1)), scale: [1.3, 0.8, 0.8], seg: 8 });
      });
    },
  });
  /** Where the beetle stands: always at the ball, head away from it. */
  const stand = (t: number, p: Vector3, q: Quaternion): number => { const d = way(t); place(d, a); place(d - GAP, p); const y = p.y; b.subVectors(p, a).setY(0).normalize(); p.copy(a).addScaledVector(b, GAP).setY(y); q.setFromAxisAngle(Y, Math.atan2(b.x, b.z)); return t * 17; };
  k.mover(name, {
    avoid: 3, motion: (t, p, q) => { const w = stand(t, p, q); q.multiply(qa.setFromAxisAngle(X, 0.16 + 0.025 * Math.sin(w * 2))).multiply(qa.setFromAxisAngle(Z, 0.05 * Math.sin(w))); p.y += 0.06 * Math.sin(w * 2); },
    build: () => {
      k.cyl(3.9, 1.8, { mat: 'scarabBack', r2: 1.2, sides: 12, scale: [0.88, 1, 1.05], at: [0, -0.5, -0.1], only: 'collision', surf: BOUNCE }); // all round: whoever touches the beetle, bounces
      k.deco(() => {
        k.ball(1, { mat: 'scarabBack', at: [0, 1.05, -0.5], scale: [2.35, 1.65, 2.6], seg: 24 }); k.tube([[0, 1.5, 1.9], [0, 2.45, 0.9], [0, 2.74, -0.5], [0, 2.4, -2], [0, 1.4, -3.05]], 0.13, { mat: 'gold', sides: 6 });
        k.ball(1, { ...paint(LAPIS, [0, 1.05, 1.75]), scale: [2.05, 1.35, 1.25], seg: 18 }); k.tube([[-2.1, 0.9, 1.5], [-1.4, 2.05, 1.35], [0, 2.5, 1.3], [1.4, 2.05, 1.35], [2.1, 0.9, 1.5]], 0.2, { mat: 'gold', sides: 6 });
        k.ball(1, { ...paint('#214d7d', [0, 0.85, 3]), scale: [1.25, 0.8, 0.95], seg: 14 }); for (let i = -2; i <= 2; i++) k.cone(0.27, 0.8, { mat: 'gold', at: [i * 0.42, 0.55, 3.62 - Math.abs(i) * 0.16], rot: [80, i * 16, 0], sides: 5 }); // the shovel
        for (const e of [-1, 1]) { k.ball(0.44, { ...paint('#ffffff', [e * 0.72, 1.62, 3.05]), seg: 10 }); k.ball(0.2, { ...paint(INKY, [e * 0.72, 1.74, 3.4]), seg: 8 }); k.tube([[e * 0.3, 2.05, 3.3], [e * 1.1, 2.3, 3.1]], 0.11, { ...paint(INKY, [0, 0, 0]), sides: 5 }); } // looks determined
      });
    },
  });
  // six legs, three at a time
  for (const e of [0, 1]) k.mover(`${name}Legs${e}`, {
    solid: false, motion: (t, p, q) => { const w = stand(t, p, q) + e * Math.PI; p.y += 0.22 * Math.max(0, Math.sin(w)); q.multiply(qa.setFromAxisAngle(Y, 0.13 * Math.cos(w))); },
    build: () => { const g = e ? 1 : -1, leg = (q: V3[]) => k.tube(q, (u) => 0.27 - 0.12 * u, { ...paint('#1d3f68', [0, 0, 0]), sides: 6, step: 0.5 }); leg([[g * 1.5, 1, 1.8], [g * 2.9, 1.5, 2.6], [g * 3.4, 0, 3.3]]); leg([[-g * 2, 1, 0], [-g * 3.5, 1.7, 0.1], [-g * 4.1, 0, 0.3]]); leg([[g * 1.4, 1.5, -2], [g * 2.3, 3.2, -2.4], [g * 1.15, 3.5, -3.25]]); },
  });
}

export function scarabs(k: TrackKit, sign: { at: V3; rot: number } = { at: [-92.6, 0.4, 60], rot: 14 }): void {
  k.mat('scarabBack', { tex: 'dots', color: '#c94a34', color2: CREAM, scale: 1.7, spec: 0.7, emissive: 0.08 });
  k.mat('littleSun', { color: '#ff8a1e', scale: 1, glsl: 'float lava = noise(uv * 1.3) * .65 + noise(uv * 3.1 + 7.) * .35; albedo = mix(vec3(.8, .16, .03), vec3(1., .42, .05), smoothstep(.3, .66, lava)); emissive += albedo * .3;' });
  scarab(k, 'khepri', 49, -14.5, 9.5, 0); scarab(k, 'khephren', 116, -17, 7.5, 0.55);
  // you have been warned
  k.group(sign, () => {
    k.cyl(0.45, 6, { mat: 'wood', sides: 8 }); k.deco(() => {
      const flat = (x: number, y: number, w: number, h: number, roll = 0) => k.ball(1, { ...paint(INKY, [x, y, 0.34]), scale: [w, h, 0.12], rot: [0, 0, roll], seg: 18 }), line = (q: [number, number][], r = 0.14) => k.tube(q.map(([x, y]): V3 => [x, y, 0.36]), r, { ...paint(INKY, [0, 0, 0]), sides: 5 });
      k.group({ at: [0, 9.6, 0.5] }, () => {
        for (const [w, z, c] of [[6.5, -0.1, INKY], [5.9, 0.02, '#f6bd2f']] as const) k.group({ at: [0, 0, z], rot: [0, 0, 45] }, () => k.box(w, w, 0.5, { ...paint(c, [0, -w / 2, 0]), round: 0.22 }));
        flat(-1.35, 0.35, 1.3, 1.3); flat(1.15, 0.1, 1.45, 0.92, -24); flat(2.42, -0.62, 0.55, 0.45, -24); line([[0.3, 0.3], [0, 1.3], [-0.6, 1.6]]); line([[0.7, -0.5], [0.3, -0.9], [0.2, -1.7]]); line([[1.3, -0.6], [1.2, -1.1], [1.4, -1.7]]); line([[2, -0.8], [2.2, -1.2], [2.6, -1.6]]);
      });
      k.box(5.4, 1.5, 0.4, { ...paint('#fff6df', [0, 3.5, 0.5]), round: 0.12 });
    });
    k.sign({ at: [0, 4.25, 0.72], size: [5, 1.1], text: 'NEXT 4000 YEARS', fg: '#241c3a' });
  });
}
