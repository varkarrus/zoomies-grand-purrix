// Silent Pill, part 3: what several rooms need. Shells with doors in them, painted roads, ceiling lights, cat's eyes, labels.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Opening, TrackKit } from '../kit.ts';
import { BOTTLE, DARK, INK, lamp, matte, metal, WHITE } from './vet_look.ts';
import type { Lane, Room } from './vet_plan.ts';

/** A door or a window in a wall: `c` = its middle (x in the walls north and south, z in the others). */
export interface Gap { c: number; w: number; h: number; y?: number; frame?: string | null }
export interface ShellOptions { wall?: string; tint?: Hex | number; ceil?: string | null; n?: Gap[] | null; s?: Gap[] | null; e?: Gap[] | null; w?: Gap[] | null; t?: number; base?: number }
/** Four walls, `t` = two units thick, on `base`, and a ceiling. null = there is no wall on that side. North is -z. */
export function shell(k: TrackKit, R: Room, o: ShellOptions = {}): void {
  const T = o.t ?? 2, base = o.base ?? 0, wall = (a: [number, number], b: [number, number], gaps: Gap[] | null | undefined, from: number, dir: number): void => { if (gaps === null) return; const openings: Opening[] = (gaps ?? []).map((g) => ({ at: (g.c - from) * dir, w: g.w, h: g.h, y: g.y ?? 0, frame: g.frame === null ? undefined : g.frame ?? 'frame', frameW: 0.9 })); k.wall(a, b, { mat: o.wall ?? 'clinic', tint: o.tint, h: R.h, t: T, y: base, openings }); };
  wall([R.x0 - T, R.z0 - T / 2], [R.x1 + T, R.z0 - T / 2], o.n, R.x0 - T, 1); wall([R.x0 - T, R.z1 + T / 2], [R.x1 + T, R.z1 + T / 2], o.s, R.x0 - T, 1);
  wall([R.x0 - T / 2, R.z0], [R.x0 - T / 2, R.z1], o.w, R.z0, 1); wall([R.x1 + T / 2, R.z0], [R.x1 + T / 2, R.z1], o.e, R.z0, 1);
  if (o.ceil !== null) k.box(R.x1 - R.x0 + 2 * T, 1.5, R.z1 - R.z0 + 2 * T, { mat: o.ceil ?? 'ceiling', at: [(R.x0 + R.x1) / 2, base + R.h, (R.z0 + R.z1) / 2] });
}
export const floor = (k: TrackKit, R: Room, mat = 'lino', y = -0.14): void => { k.box(R.x1 - R.x0 + 4, 1.4, R.z1 - R.z0 + 4, { mat, at: [(R.x0 + R.x1) / 2, y - 1.4, (R.z0 + R.z1) / 2] }); };

/** The lit band one runs on. `cut` = only between these two marks. */
export function band(k: TrackKit, L: Lane, mat: string, a = 0, b = L.pts.length - 1, o: { thick?: number; side?: string; lift?: number } = {}): void { k.road(L.pts.slice(a, b + 1).map((q) => ({ p: [q.p[0], q.p[1] + (o.lift ?? 0), q.p[2]] as V3, w: q.w })), { mat, thick: o.thick ?? 0.12, side: o.side, step: 2 }); }

/** Fluorescent tubes under a ceiling, in a tin hood. */
export function tubes(k: TrackKit, at: V3[], rot = 0, len = 13): void {
  k.prop('tube', () => { k.box(3.4, 0.5, 14, { ...metal('#dfe6df'), solid: false, at: [0, -0.5, 0] }); for (const s of [-1, 1]) k.cyl(0.42, 13, { mat: 'tube', at: [s * 0.9, -0.95, -6.5], rot: [90, 0, 0], sides: 8, solid: false }); }, { shadow: false });
  for (const p of at) k.place('tube', { at: p, rot, scale: [1, 1, len / 13] });
}

/** Cat's eyes: the studs in the road are what the name says. They blink, and after the siren they are orange. None of them sits within 7 units of a place in `free` (a way in). */
export function studs(k: TrackKit, L: Lane, o: { every?: number; off?: number; from?: number; to?: number; both?: boolean; lift?: number; free?: V3[] } = {}): void {
  k.prop('stud', () => { k.add(G.roundBox(1.9, 0.85, 1.1, 0.3), { ...matte(DARK), solid: false }); for (const s of [-1, 1]) { k.ball(0.36, { mat: 'eyes', at: [s * 0.44, 0.62, -0.42], seg: 8, solid: false }); k.cone(0.26, 0.5, { ...matte(DARK), at: [s * 0.62, 0.78, 0.05], sides: 4, solid: false }); } }, { shadow: false });
  for (const s of o.both === false ? [1] : [-1, 1]) for (const q of L.beside(k, s * (o.off ?? 10), o.every ?? 9, o.from, o.to)) if (!o.free?.some((p) => Math.hypot(p[0] - q.at[0], p[2] - q.at[2]) < 7)) k.place('stud', { at: [q.at[0], q.at[1] + (o.lift ?? 0), q.at[2]], rot: q.yaw, solid: false });
}

/** A plate with words on it, screwed to a wall. */
export function plate(k: TrackKit, text: string, at: V3, rot: number | V3, size: [number, number], o: { fg?: Hex; bg?: Hex; font?: 'display' | 'hand' | 'serif' | 'pixel' | 'brush'; glow?: number; border?: Hex; shape?: 'rect' | 'round' } = {}): void { k.sign({ at, rot, size, text, fg: o.fg ?? BOTTLE, bg: o.bg ?? WHITE, border: o.border ?? o.fg ?? BOTTLE, font: o.font ?? 'display', shape: o.shape ?? 'round', ...(o.glow ? { glow: o.glow } : {}) }); }
/** Written straight onto the wall. */
export const scrawl = (k: TrackKit, text: string, at: V3, rot: number, size: [number, number], fg: Hex = INK, font: 'hand' | 'brush' = 'hand'): void => { k.sign({ at, rot, size, text, fg, font }); };
/** What a board says now: one line after the other, `every` seconds each. The clock also runs before the start, and backwards then. */
export const inTurn = <T>(lines: readonly T[], t: number, every: number): T => lines[((Math.floor(t / every) % lines.length) + lines.length) % lines.length];
/** A point of light somebody can see: the lamp itself. */
export const bulb = (k: TrackKit, at: V3, tint: Hex, r = 0.5): void => { k.ball(r, { ...lamp(tint, at), seg: 10, solid: false }); };
