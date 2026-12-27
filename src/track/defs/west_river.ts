// ONCE UPON A TAIL, part 6: the river, which is a puddle the first time, a stream the second, and a flood by the time everybody believes him. The road through it is a raft of logs: it swims.
import { Euler } from 'three';
import type { MotionContext } from '../../core/types.ts';
import { clamp01, lerp } from '../../core/math.ts';
import { curve } from '../geo.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { RIVER, W, Y } from './west_plan.ts';

/** How far the raft is lifted in the flood. */
export const LIFT = 6.4;
/** The surface of the water: nearly nothing, ankle deep, and then the last lap. */
export const level = (_t: number, c: MotionContext): number => { const f = Math.max(0, c.finalT) * (c.pace ?? 1), low = Y.bed + 0.12 + 0.55 * clamp01(c.leaderLap - 1); return c.finalT < 0 ? low : lerp(low, Y.bed + LIFT + 0.5, F.ease(0.5, 12, f)); };
/** How much higher than at rest the raft lies. */
export const lifted = (t: number, c: MotionContext): number => Math.max(0, level(t, c) - Y.bed - 0.5);
/** The gangway: from here (hinged to the road) down to the end of the raft. */
const HINGE = { z: -1.2, y: -2.5, long: 29.6 };

/** `sink`: how far the raft goes down into the bed once there is no water left to carry it. */
export function river(k: TrackKit, sink = 0): void {
  // a puddle one can stand in, and under the ground, until it is its turn, the river one cannot
  const at: [number, number] = [43, -50], size: [number, number] = [108, 112]; F.water(k, 'puddle', { at, size, level: (t, c) => Math.min(level(t, c), Y.bed + 0.67), mat: 'water', deep: false }); F.water(k, 'river', { at, size, level: (t, c) => (c.finalT < 0 ? -60 : level(t, c)), mat: 'water' });
  const P = curve(RIVER.map((p) => ({ p })), { step: 0.5 }), len = P[P.length - 1].s, n = 11, each = len / n, e = new Euler();
  for (let i = 0; i < n; i++) { const f = P[Math.round(((i + 0.5) / n) * (P.length - 1))], yaw = Math.atan2(f.tan.x, f.tan.z), bend = i > 2 && i < 8;
    k.mover(`raft${i}`, { motion: (t, p, q, c) => { const h = lifted(t, c), b = Math.min(1, h / 2); p.set(f.pos.x, Y.bed + h + b * 0.16 * Math.sin(t * 1.6 + i * 0.9) - sink * (1 - b), f.pos.z); q.setFromEuler(e.set(b * 0.008 * Math.sin(t * 1.3 + i), yaw, b * 0.012 * Math.sin(t * 1.1 + i * 2), 'YXZ')); }, build: () => raft(k, each + (bend ? 5 : i ? 2 : 15), (i % 2) * 0.03) }); }
  k.mover('gangway', { motion: (t, p, q, c) => { p.set(81, HINGE.y, HINGE.z); const drop = HINGE.y - (Y.bed + 0.9 + lifted(t, c)); q.setFromEuler(e.set(-Math.asin(Math.max(-0.3, Math.min(0.6, drop / HINGE.long))), 0, 0, 'YXZ')); }, build: () => { k.box(W * 2 - 2.4, 0.6, HINGE.long, { mat: 'planks', at: [0, -0.6, -HINGE.long / 2] }); } });
}

/** Boards on logs. Neighbours overlap, one a hair lower than the other, so that no bend opens a gap. */
function raft(k: TrackKit, long: number, low: number): void { k.box(W * 2 - 1.6, 0.9, long, { mat: 'planks', at: [0, -low, 0], uvRot: 90 }); k.deco(() => { for (const q of [-1, 1]) k.tube([[q * (W - 0.9), 0.62, -long / 2 + 0.6], [q * (W - 0.9), 0.62, long / 2 - 0.6]], 0.62 - low * 2, { mat: 'beam', at: [0, -low, 0], sides: 7, straight: true, step: 40 }); }); }
