// Raining Cats, part 3: what a city is made of. Houses, shops, lamps, taxis, and invisible walls behind the painted ones, so that nobody can leave the picture.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ASH, COAL, gloss, INK, lamp, matte, neon, PALE, RED, SILVER, SLATE, SOOT, STEEL, TAXI, thin, WHITE, wood } from './noir_look.ts';
import { beside, RAD, type Step } from './noir_plan.ts';

export type Side = 1 | -1; // 1 = left of the way one goes, -1 = right
const FACADES = ['houseA', 'houseB', 'houseC', 'houseA', 'houseB'] as const;

/** Something nobody gets through along one side of a path, `d` from its middle: the fronts of the houses are only painted in front of it. */
export function cliff(k: TrackKit, P: readonly Step[], side: Side, d: number, o: { low?: number; high?: number } = {}): void {
  const { low = -4, high = 46 } = o; k.sweep(P.map((q) => ({ p: q.p })), side > 0 ? [[-d, high], [-d, low]] : [[d, low], [d, high]], { mat: '', only: 'collision', surf: 'slick', step: 3 });
}
/** A street: solid paving as wide as the houses let it be, and on top of it, only as paint, the wet road between its white lines. */
export function street(k: TrackKit, P: readonly Step[], o: { w: number; mat?: string; pave?: string; paint?: boolean; thick?: number; lift?: number }): void {
  k.road(P.map((q) => ({ p: q.p, w: o.w })), { mat: o.pave ?? 'paving', thick: o.thick ?? 1.2, step: 2, id: 0.2, world: true }); if (o.paint !== false) k.road(P.map((q) => ({ p: [q.p[0], q.p[1] + (o.lift ?? 0.05), q.p[2]], w: q.w })), { mat: o.mat ?? 'street', thick: 0, step: 1.5, solid: false, id: 0.21 });
}
/** A stream along a road, only as paint: the shader shows it when it rains hard enough. `off` = how far left of the middle. */
export function stream(k: TrackKit, P: readonly Step[], off: number, w: number, lift = 0.1): void { k.road(beside(P, off).map((q) => ({ p: [q.at[0], q.at[1] + lift, q.at[2]], w })), { mat: 'stream', thick: 0, step: 2, solid: false }); }
/** The same along a straight line on the map. */
export function barrier(k: TrackKit, a: [number, number], b: [number, number], y0: number, y1: number, thick = 2): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.blocker(l, y1 - y0, thick, { at: [(a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2], rot: Math.atan2(a[1] - b[1], b[0] - a[0]) / RAD });
}

export interface HouseOptions { w?: number; h?: number; d?: number; mat?: string; tint?: number; solid?: boolean; crown?: number }
/** One house, its front at the origin looking to +z of `yaw`. A plinth, a front of windows, a cornice, and something on the roof. */
export function house(k: TrackKit, at: V3, yaw: number, o: HouseOptions = {}): void {
  const { w = 24, h = 40, d = 18, solid = false } = o, r = k.rng, mat = o.mat ?? r.pick(FACADES), t = o.tint ?? 0.85 + r.next() * 0.3, crown = o.crown ?? r.int(0, 4), back = Math.abs((at[0] * 5.77 + at[2] * 2.31) % 1) * 0.9; // no two fronts in one plane where they meet
  k.group({ at, rot: yaw }, () => k.group({ at: [0, 0, -back] }, () => {
    k.box(w, h, d, { mat, tint: t, at: [0, 0, -d / 2], solid, surf: 'slick', grad: 0.35 }); k.deco(() => {
      k.box(w + 0.7, 1.1, d + 1, matte(tone(SLATE, t), [0, h - 0.2, -d / 2])); k.box(w + 0.3, 0.6, d + 0.5, matte(tone(COAL, t), [0, h - 3.4, -d / 2]));
      if (crown === 1) tank(k, [w * 0.15, h + 0.8, -d / 2], 1); else if (crown === 2) { k.box(w * 0.55, 7, d * 0.6, { mat, tint: t * 0.9, at: [0, h, -d / 2] }); k.box(w * 0.6, 0.8, d * 0.66, matte(SLATE, [0, h + 7, -d / 2])); k.cyl(0.25, 14, matte(INK, [0, h + 7.5, -d / 2], { r2: 0.08, sides: 5 })); } else if (crown === 3) for (const x of [-0.3, 0.28]) k.box(2.4, 4.5, 2, matte(COAL, [w * x, h + 0.5, -d / 2]));
    });
  }));
}
/** A water tank on four legs, 13 high: every roof in this town has one, and tonight they are all full. */
export function tank(k: TrackKit, at: V3, scale = 1): void {
  if (!k.hasProp('noir-tank')) k.prop('noir-tank', () => k.deco(() => { for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.4, 5, 0.4, matte(INK, [x * 2.2, 0, z * 2.2])); for (const q of [-1, 1]) { k.box(0.25, 6.2, 0.25, matte(INK, [0, -0.2, q * 2.2], { rot: [0, 0, 42] })); k.box(0.25, 6.2, 0.25, matte(INK, [q * 2.2, -0.2, 0], { rot: [42, 0, 0] })); } k.cyl(3.1, 5.6, wood(STEEL, [0, 5, 0], { sides: 12 })); for (const y of [5.8, 7.6, 9.4]) k.torus(3.13, 0.1, matte(INK, [0, y, 0], { seg: 12, sides: 4 })); k.cone(3.6, 2.6, matte(SOOT, [0, 10.6, 0], { sides: 12 })); }));
  k.place('noir-tank', { at, scale });
}
const tone = (c: Hex, k: number): Hex => { const n = parseInt(c.slice(1), 16), f = (s: number): string => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k))).toString(16).padStart(2, '0'); return `#${f(16)}${f(8)}${f(0)}`; };

/** A row of houses along one side of a path. They stand on `base`, whatever the road does, and lean on one another. */
export function row(k: TrackKit, P: readonly Step[], side: Side, d: number, o: { every?: number; base?: number; min?: number; max?: number; skip?: (i: number) => boolean } = {}): { at: V3; yaw: number }[] {
  const { every = 8, min = 34, max = 64 } = o, out: { at: V3; yaw: number }[] = []; let i = 0;
  for (const q of beside(P, side * d, every, every >> 1)) { const n = i++; if (o.skip?.(n)) continue; const y = o.base ?? q.at[1] - 3, yaw = q.yaw - 90 * side; house(k, [q.at[0], y, q.at[2]], yaw, { w: every * 3 + 2.5, h: Math.round(k.rng.range(min, max)), d: 16 }); out.push({ at: q.at, yaw }); }
  return out;
}
/** Fills whatever is left of the map with houses, the taller the further they are from the race. */
export function fill(k: TrackKit, area: [number, number, number, number], keep: readonly { P: readonly Step[]; d: number }[], o: { cell?: number; low?: number; high?: number; except?: (x: number, z: number) => boolean } = {}): void {
  const { cell = 27, low = 40, high = 74 } = o, [x0, z0, x1, z1] = area;
  for (let x = x0 + cell / 2; x < x1; x += cell) for (let z = z0 + cell / 2; z < z1; z += cell) {
    let near = Infinity; for (const { P, d } of keep) for (const q of P) near = Math.min(near, Math.hypot(q.p[0] - x, q.p[2] - z) - d); if (near < cell * 0.68 || o.except?.(x, z)) continue;
    const h = Math.min(high, low + near * 0.35) * k.rng.range(0.72, 1.12), w = cell - 1.5; house(k, [x, -6, z + w / 2], 0, { w, d: w, h: h + 6 });
  }
}

// ----------------------------------------------------------------------------------------------------- shops

/** A shop: a lit window with blinds, a door, an awning and a name. Its front at the origin looks to +z. `w` wide, about 9 high. */
export function shop(k: TrackKit, at: V3, yaw: number, o: { name: string; sub?: string; w?: number; dark?: boolean; awning?: Hex; fg?: Hex; bg?: Hex; font?: 'display' | 'serif' | 'hand' | 'brush' }): void {
  const w = o.w ?? 15, glass = o.dark ? '#3a3f4b' : '#ffffff'; k.group({ at, rot: yaw }, () => {
    k.deco(() => {
      k.box(w, 9.4, 1.2, matte(COAL, [0, 0, 0.1])); k.box(w - 5.4, 4.6, 0.3, { mat: o.dark ? 'gloss' : 'pane', tint: glass, at: [-1.9, 1.5, 0.75] }); k.box(w - 4.8, 0.5, 1.2, matte(STEEL, [-1.9, 1, 0.9])); for (let i = 1; i < 7; i++) k.box(w - 5.4, 0.14, 0.2, matte(SOOT, [-1.9, 3.1 + i * 0.44, 0.98])); // blinds, half down
      k.box(2.6, 5.4, 0.3, matte(SOOT, [w / 2 - 2.2, 0.2, 0.75])); k.box(1.7, 2.6, 0.2, { mat: o.dark ? 'gloss' : 'pane', tint: glass, at: [w / 2 - 2.2, 2.4, 0.9] }); k.box(w + 0.6, 0.5, 1.9, matte(STEEL, [0, 9.2, 0.4])); k.box(w - 1, 2.2, 0.4, matte(o.bg ?? INK, [0, 6.8, 0.8]));
      const c = o.awning ?? ASH; k.prism(1.4, 2.4, w - 4.6, thin(c, [-1.9, 6.1, 1.5], { rot: 90, scale: [1, 0.5, 1] }));
    });
    k.sign({ at: [0, 7.95, 1.12], size: [w - 1.6, 1.9], text: o.name, font: o.font ?? 'serif', fg: o.fg ?? PALE, glow: 0.25 }); if (o.sub) k.sign({ at: [-1.9, 2.5, 1.02], size: [w - 6.4, 1.6], text: o.sub, font: 'hand', fg: o.dark ? PALE : INK });
  });
}

/** An iron lamp with a cone of light in the rain. `reach` = how far its arm hangs over the road. */
export function lampPost(k: TrackKit, at: V3, yaw: number, o: { h?: number; reach?: number; light?: boolean } = {}): void {
  const { h = 12.5, reach = 3 } = o; if (!k.hasProp('noir-lamp')) k.prop('noir-lamp', () => {
    k.deco(() => {
      k.lathe([[1, 0], [1, 0.5], [0.62, 0.9], [0.5, 2.2], [0.7, 2.5], [0.34, 3], [0.24, 12.4]], gloss(INK, undefined, { sides: 8 })); k.tube([[0, 12.2, 0], [0, 13.4, 0.5], [0, 13.7, 1.7], [0, 13, 3]], 0.17, gloss(INK, undefined, { sides: 5 })); k.torus(0.62, 0.1, gloss(INK, [0, 12.2, 0.95], { rot: [0, 0, 90], seg: 10, sides: 4 }));
      k.lathe([[1.5, 0], [1.25, 0.55], [0.35, 1.1]], gloss(SOOT, [0, 12, 3], { sides: 10 })); k.ball(0.75, lamp('#fff8e6', [0, 12, 3], { seg: 8 })); k.add(coneOf(1.1, 5.4, 11.6), { mat: 'beam', at: [0, 0.25, 3] });
    }); k.cyl(0.6, 12, { mat: '', only: 'collision', surf: 'slick', sides: 6 });
  });
  k.place('noir-lamp', { at, rot: yaw, scale: [1, h / 12.5, reach / 3] }); if (o.light !== false) { const a = yaw * RAD; k.light([at[0] + Math.sin(a) * reach, at[1] + h - 2.5, at[2] + Math.cos(a) * reach], '#fff2dc', { intensity: 1.5, radius: 24 }); }
}
/** The side of a cone, open at both ends: light. */
function coneOf(top: number, foot: number, h: number): { p: number[]; n: number[]; uv: number[]; i: number[] } {
  const p: number[] = [], n: number[] = [], uv: number[] = [], i: number[] = []; for (let j = 0; j <= 14; j++) { const a = (j / 14) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); p.push(x * foot, 0, z * foot, x * top, h, z * top); n.push(x, 0, z, x, 0, z); uv.push(j / 14, 0, j / 14, 1); if (j) { const b = j * 2; i.push(b - 2, b, b - 1, b, b + 1, b - 1); } } return { p, n, uv, i };
}
/** Light that falls through something: a tall pale cone from `top` down to `foot`. */
export function shaft(k: TrackKit, at: V3, h: number, top: number, foot: number): void { k.deco(() => k.add(coneOf(top, foot, h), { mat: 'beam', at })); }

// ---------------------------------------------------------------------------------------------------- traffic

/** A taxi of 1941, 11 long and 5 wide; one can walk over its roof (3.7). Nose at +z, wheels on the ground. */
export function taxi(k: TrackKit, o: { body?: Hex; sign?: string } = {}): void {
  const c = o.body ?? TAXI; k.box(4.3, 1.7, 10.2, gloss(c, [0, 0.7, 0], { round: 0.7, id: 0.31 })); k.box(3.9, 1.95, 5.8, gloss(c, [0, 1.75, -0.5], { round: 0.8, id: 0.33 })); k.box(2.5, 1.5, 3.4, gloss(c, [0, 1.15, 3.5], { round: 0.65, id: 0.35 }));
  k.deco(() => {
    for (const x of [-1, 1]) { for (const z of [3.1, -3.3]) { k.ball(1.5, gloss(c, [x * 1.95, 0.9, z], { seg: 10, scale: [0.42, 0.75, 1.15], id: 0.37 })); k.cyl(0.95, 0.6, gloss(INK, [x * 1.95, 0.95, z], { rot: [0, 0, 90 * -x], sides: 12 })); k.cyl(0.45, 0.7, gloss(PALE, [x * 1.98, 0.95, z], { rot: [0, 0, 90 * -x], sides: 8 })); } k.box(0.12, 0.95, 4.4, gloss('#20242e', [x * 1.93, 2.35, -0.5])); for (let i = 0; i < 9; i++) k.box(0.1, 0.32, 0.45, matte(i % 2 ? INK : WHITE, [x * 2.14, 1.5 + (i % 2) * 0.32, -2.4 + i * 0.45])); k.ball(0.5, lamp('#fff7df', [x * 1.25, 1.55, 5.05], { seg: 8 })); k.ball(0.26, neon(undefined, [x * 1.7, 1.35, -5.1], { seg: 6 })); }
    k.box(3.2, 0.95, 0.12, gloss('#20242e', [0, 2.4, 2.38])); k.box(3, 0.8, 0.12, gloss('#20242e', [0, 2.45, -3.38])); for (let i = -2; i < 3; i++) k.box(0.16, 1.2, 0.2, gloss(PALE, [i * 0.38, 0.95, 5.22])); k.box(4.5, 0.35, 0.4, gloss(SILVER, [0, 0.65, 5.4])); k.box(4.5, 0.35, 0.4, gloss(SILVER, [0, 0.65, -5.3]));
    k.box(1.7, 0.75, 0.6, lamp('#fff0b8', [0, 3.6, 1.2], { round: 0.15 }));
  });
}
/** The word on the roof of a taxi, on both sides. For movers and for parked ones alike. */
export function taxiSign(k: TrackKit, at: V3, rot = 0, text = 'TAXI'): void { k.group({ at, rot }, () => { k.sign({ at: [0, 3.98, 1.52], size: [1.6, 0.62], text, font: 'display', fg: INK }); k.sign({ at: [0, 3.98, 0.88], rot: 180, size: [1.6, 0.62], text, font: 'display', fg: INK }); }); }

/** A chain of red or white bulbs; `at` in local space. */
export function bulbs(k: TrackKit, pts: readonly V3[], every: number, c: Hex = RED): void { k.deco(() => { const F = k.curve(pts.map((p) => ({ p }))).frames; let next = 0; for (const f of F) { if (f.s < next) continue; next += every; k.ball(0.28, lamp(c, [f.pos.x, f.pos.y, f.pos.z], { seg: 5 })); } }); }

/** A fence of iron bars with a rail on top, along a path; the bars are only paint in front of an invisible wall. */
export function railing(k: TrackKit, P: readonly Step[], side: Side, d: number, o: { h?: number; wall?: number } = {}): void {
  const { h = 1.7, wall = 3.4 } = o, L = beside(P, side * d); if (L.length < 2) return;
  k.deco(() => { for (const y of [h, h * 0.55]) k.tube(L.map((q) => [q.at[0], q.at[1] + y, q.at[2]]), 0.12, gloss(ASH, undefined, { sides: 4, step: 3 })); for (let i = 0; i < L.length; i++) k.box(0.16, h, 0.16, gloss(STEEL, L[i].at)); }); cliff(k, P, side, d, { low: -1, high: wall });
}
/** Planks over the edge of a roof: where one leaps, everybody can see it. */
export function lip(k: TrackKit, at: V3, yaw: number, w: number): void { k.group({ at, rot: yaw }, () => k.deco(() => { k.box(w * 2, 0.35, 1.6, wood(WHITE, [0, -0.32, -0.8])); for (let i = 0; i < 8; i++) k.box(w / 4, 0.06, 1.6, matte(i % 2 ? INK : TAXI, [-w + (w / 4) * (i + 0.5), 0.035, -0.8])); })); }
