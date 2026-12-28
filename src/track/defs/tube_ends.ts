// Where a pipe with gravity of its own lets go. Whoever ran along its ceiling used to come out of it upside down, two storeys above a road that bends away. So over its last stretch down turns to where the floor is:
// those on the ceiling roll down one side of it while there are still walls round them, and are on their feet before they are outside. Whoever is on the floor hardly notices.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { lerp, smooth } from '../../core/math.ts';
import type { SurfSpec, SurfType, V3 } from '../../core/types.ts';
import { toRot } from '../feats.ts';
import type { Pipe } from '../feats.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';

const V = (p: V3): Vector3 => new Vector3(...p), A = (p: Vector3): V3 => [p.x, p.y, p.z];
/** Along the pipe, its own distances, either way round; `to` well beyond its end, or its own gravity takes hold again there. `turn` = which share of that the turn takes. */
export interface Footing { from: number; to: number; turn?: number; /** Where its floor is, in degrees round it, if that is not where the pipe's own up began. */ floor?: (s: number) => number }
/** The skin there must be slick, or one runs along the wall and out at the end of it. */
export function footing(k: TrackKit, P: Pick<Pipe, 'r' | 'at'>, o: Footing): void {
  const len = Math.abs(o.to - o.from), dir = Math.sign(o.to - o.from), { r } = P, h = r + 0.8, turn = len * (o.turn ?? 0.5), m = Math.ceil(turn / 5), n = m + Math.ceil((len - turn) / 6);
  for (let i = 0; i < n; i++) {
    const l = i < m ? turn / m : (len - turn) / (n - m), s = o.from + dir * (i < m ? (i + 0.5) * l : turn + (i - m + 0.5) * l), deg = o.floor?.(s) ?? 0, q = P.at(s, deg), mid = V(P.at(s, deg, r).at), up = V(q.up), side = V(P.at(s, deg + 90).up), t = (i + 1) / m, put = (x: number, y: number): V3 => A(mid.clone().addScaledVector(side, x).addScaledVector(up, y));
    const zone = (x: number, y: number, w: number, tall: number, tx: number, ty: number): void => { k.zone('gravity', put(x, y), [w, tall, l + 1.2], { rot: q.rot, at: k.toWorld(put(tx, ty)), out: true }); };
    if (t >= 1) { zone(0, 0, 2 * h, 2 * h, 0, 300); continue; }
    // up is towards a point. For those on the floor it rises from the middle line; for those on the ceiling it swings round, on the other side, so that they tip over away from it: never all at once, or one stands inside the wall
    const a = Math.PI * (1 - t), far = lerp(r, 0.6 * r, Math.sin(a)) * (1 + 4 * Math.max(0, t - 0.5) ** 2), x = Math.sin(a) * far, y = r + Math.cos(a) * far;
    zone(0, -h / 2, 2 * h, h, 0, y); for (const e of [-1, 1]) zone(e * h / 2, h / 2, h, h, -e * x, y);
  }
}

/** The same for something round that is no pipe but was swept along its floor. */
export const round = (F: readonly Frame[], r: number): Pick<Pipe, 'r' | 'at'> => ({ r, at: (s, deg = 0, lift = 0) => {
  const f = F[Math.max(0, Math.min(F.length - 1, Math.round((s - F[0].s) / (F[1].s - F[0].s))))], a = (deg * Math.PI) / 180, up = f.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.right, -Math.sin(a)), z = f.tan.clone();
  return { at: A(f.pos.clone().addScaledVector(f.up, r).addScaledVector(f.tan, s - f.s).addScaledVector(up, lift - r)), up: A(up), rot: toRot(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up.clone().cross(z), up, z))) };
} });

/** From the mouth on, a trough of glass that begins as wide as the pipe and ends as wide as the road: whoever comes out halfway up the wall is led back in. `road`: its frames from the mouth onwards. */
export function trough(k: TrackKit, road: readonly Frame[], o: { r: number; len: number; mat: string; h?: number; surf?: SurfType | SurfSpec }): void {
  const s0 = road[0].s, list = road.filter((f) => Math.abs(f.s - s0) <= o.len), h = o.h ?? 0.8 * o.r;
  k.add(G.sweep(list, (f): [number, number][] => { const t = smooth(Math.abs(f.s - s0) / o.len), w = lerp(o.r + 0.3, f.w + 0.5, t), y = lerp(h, 0.4 * h, t); return [[-w - 0.25, -0.5], [-w - 0.25, y], [-w, y], [-w, -0.07], [w, -0.07], [w, y], [w + 0.25, y], [w + 0.25, -0.5]]; }, { closed: false, caps: true }), { mat: o.mat, surf: o.surf ?? 'slick' });
}
