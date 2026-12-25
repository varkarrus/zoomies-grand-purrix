// Nine-Volt Alley: soft shapes. Whatever is round and alive (people, crabs, cats the size of a house) is a field of blended balls and cones, the way the
// racers are made, and gets its skin once. Model at the size of a cat (1 to 3 units) and scale up when you add it: the skin is fitted in steps of that order.
import { Field, gridLines, mirrorLines, surfaceNets } from '../../cats/sdf.ts';
import type { V3 } from '../../core/types.ts';
import type { Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';

/**
 * Skins a field. It has to be the same left and right (x = 0 in the middle); with `half` only the side with x > 0 stays, for things that stand
 * well clear of the middle. The texture coordinates are x and y (or what `map` makes of a place), so that spots stay where they are when the thing moves.
 */
export function clay(fill: (f: Field) => void, lo: V3, hi: V3, step: number, half = false, map = (x: number, y: number, _z: number): [number, number] => [x, y]): Shape {
  const f = new Field(); fill(f); const m = surfaceNets(f, mirrorLines(hi[0], () => step), gridLines(lo[1], hi[1], () => step), gridLines(lo[2], hi[2], () => step), 2, step * 0.35);
  const p = Array.from(m.pos), uv: number[] = []; for (let i = 0; i < p.length; i += 3) uv.push(...map(p[i], p[i + 1], p[i + 2]));
  let i = Array.from(m.index); if (half) { const keep: number[] = []; for (let q = 0; q < i.length; q += 3) if (p[i[q] * 3] > 0) keep.push(i[q], i[q + 1], i[q + 2]); i = keep; }
  return { p, n: Array.from(m.nrm), uv, i };
}

/** Plain paint and plain light that take their colour from `tint`: a hundred small things, one material. */
export function clayMats(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff', spec: 0.35 }); k.mat('matt', { color: '#ffffff' }); k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 1.25, ink: 0.4 }); k.mat('dim', { color: '#ffffff', shade: 'glow', emissive: 0.45, ink: 0.7 });
}

/** A cat sitting up, for places where the real audience cannot go: aboard things that move. About 2.6 high, looks along +z. Coat by `tint`. */
export function sitter(k: TrackKit, at: V3, rot: number, tint: string, scale = 1): void {
  k.prop('sitter', () => k.add(clay((f) => {
    f.ellipsoid([0, 0.5, -0.08], [0.46, 0.52, 0.44]).ellipsoid([0, 1.02, 0.08], [0.33, 0.42, 0.3], { k: 0.2 }).ellipsoid([0, 1.62, 0.2], [0.5, 0.42, 0.4], { k: 0.1 });
    for (const q of [-1, 1]) f.cone([q * 0.3, 1.88, 0.16], [q * 0.4, 2.2, 0.14], 0.17, 0.04, { k: 0.08 }).cone([q * 0.17, 0.85, 0.3], [q * 0.17, 0.12, 0.42], 0.13, 0.13, { k: 0.08 }).ellipsoid([q * 0.12, 1.5, 0.55], [0.13, 0.1, 0.1], { k: 0.06 });
  }, [-0.8, -0.1, -0.8], [0.8, 2.4, 0.9], 0.105), { mat: 'paint', solid: false }));
  k.place('sitter', { at, rot, scale, tint: tint as '#ffffff', solid: false });
}

/** A line of a face: an arch (closed eyes) or, with `turn: 180`, a smile. It lies in the plane that `yaw` looks out of; `deep` bends its ends back round a cheek. */
export function arch(k: TrackKit, at: V3, r: number, thick: number, o: { mat?: string; yaw?: number; turn?: number; deep?: number } = {}): void {
  k.group({ at, rot: [0, o.yaw ?? 0, o.turn ?? 0] }, () => k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r * 0.8, -(o.deep ?? 0) * Math.cos(a) ** 2]; }), thick, { mat: o.mat ?? 'dark', sides: 6, step: r * 0.35, solid: false }));
}
