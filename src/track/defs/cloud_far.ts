// Everything around the road that is only there to be looked at: the sea of clouds far below, towers of cloud on the horizon, and fleets of small ones that sail by.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { cumulus, heap, LIKE, scaled, type Puff } from './cloud_puffs.ts';
import * as P from './cloud_plan.ts';

/** How high the sea of clouds stands: the hill of the bean farm looks out of it like an island. */
export const SEA = -6;

const swell = (x: number, z: number): number => 7 * Math.sin(x * 0.021 + 1.3 * Math.sin(z * 0.013)) * Math.cos(z * 0.024 + 0.8 * Math.sin(x * 0.011)) + 3.4 * Math.sin(x * 0.061 + z * 0.043) * Math.sin(z * 0.057 - x * 0.02);

export function sea(k: TrackKit): void {
  const mid: V3 = [70, 0, 120], hill = (x: number, z: number): number => Math.max(0, 1 - Math.hypot(x - P.TRUNK.x - 25, z - P.TRUNK.z + 20) / 150);
  k.deco(() => { k.terrain(mid[0] - 1300, mid[2] - 1300, mid[0] + 1300, mid[2] + 1300, 26, (x, z) => SEA - 5 + swell(x, z) * (1 - 0.6 * hill(x, z)), { mat: 'sea' }); });
  // heads of cloud that stand up from it: near ones among the road's legs, and a ring of towers on the horizon
  const near: Puff[] = [], far: Puff[] = [], R = k.rng;
  for (const [x, z, s] of [[60, 120, 1], [150, 130, 0.8], [20, 90, 0.7], [-20, 280, 1.2], [90, 330, 1.3], [320, 200, 0.9], [330, 40, 1.2], [180, -80, 1.3], [60, -130, 1.6], [-140, 20, 1.2], [-190, 150, 1.5], [-60, 110, 0.8], [360, 320, 1.4], [250, 380, 1.2]]) near.push(...scaled(heap(R, 90, 34, 46, 7), s, [x, SEA - 9, z]));
  for (let i = 0; i < 17; i++) { const a = (i / 17) * Math.PI * 2 + R.range(-0.12, 0.12), d = R.range(560, 900), h = R.range(90, 210), x = mid[0] + Math.sin(a) * d, z = mid[2] + Math.cos(a) * d, c = Math.cos(a), s = Math.sin(a); for (const [u, v, w, r] of heap(R, R.range(220, 420), h, 90, 7)) far.push([x + u * c + w * s, SEA - 14 + v, z - u * s + w * c, r]); }
  k.add(cumulus(near, { floor: SEA - 12, fine: 0.24 }), { mat: 'far', solid: false }); k.add(cumulus(far, { floor: SEA - 16, soft: 6, fine: 0.24 }), { mat: 'far', solid: false });
}

/** Small clouds under way with the wind, at all heights. Those on the wind's side come round again when nobody can see them any more: far out, in the haze. The wind goes to -x: whatever has a nose (+x) is turned round to go nose first, the ball of wool leaves its thread behind. */
export function fleet(k: TrackKit): void {
  const from = -420, to = 560, span = to - from, kinds: [Puff[] | null, number][] = [[LIKE.fish, 1.5], [null, 1], [LIKE.mouse, 1.5], [null, 1.3], [LIKE.cat, 1.4], [null, 0.8], [LIKE.yarn, 1.4], [null, 1.1]];
  const at: [y: number, z: number, x: number, v: number][] = [[142, -150, 90, 5], [40, 130, 260, 6], [58, 330, 140, 5.5], [100, 120, 40, 7], [108, 330, -150, 4.6], [28, -40, 60, 6.4], [128, 210, 330, 5], [66, 145, -60, 6]];
  kinds.forEach(([shape, s], i) => {
    const [y, z, x0, v] = at[i], puffs = shape ? scaled(shape, s) : heap(k.rng, 46 * s, 15 * s, 18 * s, 7);
    k.mover(`fair cloud ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { let x = x0 - from - t * v; x -= Math.floor(x / span) * span; p.set(from + x, y + 1.6 * Math.sin(t * 0.3 + i * 1.7), z); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, shape === LIKE.yarn ? 0 : Math.PI); }, build: () => { k.add(cumulus(puffs), { mat: 'cloud' }); } });
  });
}
