// SECOND BREAKFAST, part 3: things there are several of. Round windows and round doors, beams bent like ribs, lamps, wheels of cheese, tins of golden sardines, and a way to hang all that on the wall of a passage.
import type { Hex, V3 } from '../../core/types.ts';
import { type Frame, sweep } from '../geo.ts';
export { gliding } from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { flat, RAD } from './second_plan.ts';

export const OAK: Hex = '#8a5230', DARK: Hex = '#5f3620', BRASS: Hex = '#ffc84a', CREAM: Hex = '#fff3d8', INK: Hex = '#4a2a20', GREEN: Hex = '#2f8f5a', RED: Hex = '#d8412f', HONEYED: Hex = '#ffb52e';

/** The colours flowers come in; there is a prop `blooms <colour>` of each. */
export const BLOOM: Hex[] = ['#ff6a5a', '#ffd23a', '#ff9ac0', '#fff4e0', '#b58af0'];

/** A spot on the wall of a passage: `s` along it, on that side, `off` from its middle and `y` over its floor; turned so that its front (+z) looks into the passage. */
export function onWall(road: Road, s: number, side: 'L' | 'R', off: number, y = 0): { at: V3; rot: number } {
  const f = road.at(s), d = side === 'R' ? 1 : -1, x = f.right.x * d, z = f.right.z * d, l = Math.hypot(x, z) || 1; return { at: [f.pos.x + (x / l) * off, f.pos.y + y, f.pos.z + (z / l) * off], rot: Math.atan2(-x, -z) / RAD };
}
/** Places at even distances along one side of a passage, as if it were a road of its own: shelves do not overlap on the inside of a bend. */
export function spaced(road: Road, side: 'L' | 'R', off: number, step: number, from = 0, to = Infinity): { at: V3; rot: number; s: number }[] {
  const d = side === 'R' ? off : -off, spot = (f: Frame): V3 => [f.pos.x + f.right.x * d, f.pos.y, f.pos.z + f.right.z * d], out: { at: V3; rot: number; s: number }[] = []; let gone = step / 2, last: V3 | null = null;
  for (const f of road.frames) { const p = spot(f); if (last) gone += Math.hypot(p[0] - last[0], p[2] - last[2]); last = p; if (gone >= step && f.s >= from && f.s <= to) { gone -= step; const e = side === 'R' ? 1 : -1; out.push({ at: p, rot: Math.atan2(-f.right.x * e, -f.right.z * e) / RAD, s: f.s }); } } return out;
}

/** A ring of wood, and the panes in it; looks towards +z, its middle at `at`. */
export function roundWindow(k: TrackKit, at: V3, r: number, o: { rot?: number; glass?: Hex; frame?: Hex; deep?: number; panes?: boolean } = {}): void {
  k.group({ at, rot: o.rot }, () => k.deco(() => {
    k.torus(r, r * 0.13, { ...flat(o.frame ?? OAK, [0, 0, 0]), rot: [90, 0, 0], seg: 26, sides: 6, scale: [1, o.deep ?? 1.6, 1] }); k.cyl(r, 0.2, { mat: 'glow', tint: o.glass ?? '#ffe08a', at: [0, 0, -0.1], rot: [90, 0, 0], sides: 26 });
    if (o.panes !== false) { k.box(r * 2, r * 0.1, 0.34, flat(o.frame ?? OAK, [0, -r * 0.05, 0.14])); k.box(r * 0.1, r * 2, 0.36, flat(o.frame ?? OAK, [0, -r, 0.14])); }
  }));
}
/** A round door in a wall, shut: boards, a brass knob right in the middle, a name on it. */
export function roundDoor(k: TrackKit, at: V3, r: number, o: { rot?: number; color?: Hex; text?: string } = {}): void {
  k.group({ at, rot: o.rot }, () => {
    k.deco(() => { k.torus(r, r * 0.12, { ...flat(DARK, [0, r, 0]), rot: [90, 0, 0], seg: 28, sides: 6, scale: [1, 1.8, 1] }); k.cyl(r, 0.4, { mat: 'gloss', tint: o.color ?? GREEN, at: [0, r, -0.1], rot: [90, 0, 0], sides: 28 }); for (const x of [-0.55, 0, 0.55]) k.box(0.14, 2 * r * Math.sqrt(1 - x * x) - 0.3, 0.12, flat(INK, [x * r, r * (1 - Math.sqrt(1 - x * x)) + 0.15, 0.3])); k.ball(r * 0.13, { mat: 'gloss', tint: BRASS, at: [0, r, 0.5], seg: 10 }); });
    if (o.text) k.sign({ at: [0, r * 1.46, 0.46], size: [r * 1.35, r * 0.42], text: o.text, font: 'hand', fg: INK, bg: CREAM, border: INK });
  });
}
/** Beams bent like the ribs of a boat, across a passage at every one of these distances. */
export function ribs(k: TrackKit, road: Road, at: number[], half: number, h: number, vault: number, o: { mat?: string; w?: number; tint?: Hex } = {}): void {
  k.deco(() => { for (const s of at) { const { at: p } = onWall(road, s, 'R', 0), f = road.at(s), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD, w = o.w ?? 0.55; k.group({ at: p, rot: yaw }, () => { const arc = Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI; return [Math.cos(a) * (half - w * 0.4), h + Math.sin(a) * (vault - w * 0.4), 0]; }); k.tube([[half - w * 0.4, 0, 0], ...arc, [w * 0.4 - half, 0, 0]], w, { mat: o.mat ?? 'oak', tint: o.tint, sides: 6, step: 2 }); }); } });
}
/** A lamp nobody has lit yet: the middle of its glass, how large that is, and how far it would shine. */
export interface Unlit { at: V3; r: number; light: number }
const dark = new WeakMap<TrackKit, Unlit[]>();
/** From here on lamps are hung up without being lit, until it is called with `false`. Gives back the list of them, for whoever lights them later. */
export function lampsOut(k: TrackKit, out: boolean): Unlit[] { const list = dark.get(k) ?? []; if (out) dark.set(k, list); else dark.delete(k); return list; }
/** A lamp on a chain, hanging from `at`: a brass bowl with honey-coloured light in it. */
export function lamp(k: TrackKit, at: V3, drop: number, o: { r?: number; light?: number } = {}): void {
  const r = o.r ?? 1.3, unlit = dark.get(k); k.deco(() => { k.cyl(0.09, drop, flat(DARK, [at[0], at[1] - drop, at[2]], { sides: 5 })); k.lathe([[r, 0], [r * 1.1, r * 0.35], [r * 0.5, r * 0.95], [r * 0.12, r * 1.15]], { mat: 'gloss', tint: BRASS, at: [at[0], at[1] - drop - r * 0.5, at[2]], sides: 12 }); k.ball(r * 0.72, { ...(unlit ? { mat: 'gloss', tint: '#7d78a6' } : { mat: 'glow', tint: '#ffe39a' }), at: [at[0], at[1] - drop - r * 0.45, at[2]], seg: 10 }); }); if (unlit) unlit.push({ at: k.toWorld([at[0], at[1] - drop - r * 0.45, at[2]]), r: r * 0.72, light: o.light ?? 22 }); else if (o.light !== 0) k.light([at[0], at[1] - drop - r - 0.6, at[2]], '#ffc46a', { intensity: 0.62, radius: o.light ?? 22 });
}
/** A wheel of cheese, lying on its side as if it wanted to roll away towards +z. Its middle is at `at`. */
export function wheel(k: TrackKit, at: V3, r: number, o: { rot?: V3; rind?: Hex; w?: number; solid?: boolean; plain?: boolean } = {}): void {
  const w = o.w ?? r * 0.8; k.group({ at, rot: o.rot }, () => k.group({ rot: [0, 0, 90] }, () => {
    k.cyl(r, w, { ...flat(o.rind ?? '#d8412f', [0, -w / 2, 0]), sides: 22, solid: o.solid }); k.deco(() => { k.cyl(r + 0.04, w * 0.34, { ...flat('#fff0c8', [0, -w * 0.17, 0]), sides: 22, open: true }); for (const y of [-w / 2 - 0.08, w / 2 - 0.02]) k.cyl(r * 0.86, 0.1, flat('#ffd35a', [0, y, 0], { sides: 22 }));
      if (!o.plain) for (const [a, d, q] of [[0.4, 0.5, 0.2], [1.9, 0.6, 0.14], [3.1, 0.35, 0.17], [4.2, 0.62, 0.2], [5.3, 0.4, 0.12]]) for (const y of [-w / 2 - 0.13, w / 2 + 0.03]) k.cyl(r * q, 0.1, flat('#d9952a', [Math.sin(a) * r * d, y, Math.cos(a) * r * d], { sides: 9 })); });
  }));
}
/** The props of the house that stand about by the dozen. Called once, before anything is placed. */
/** Planks along one side of a passage and what stands on them. `off` = how far from the middle the shelves begin, `goods` = names of props with their scale. */
export function shelves(k: TrackKit, road: Road, side: 'L' | 'R', off: number, o: { deep?: number; levels: number[]; from?: number; to?: number; goods: readonly (readonly [string, number])[]; step?: number }): void {
  const deep = o.deep ?? 3.6, d = side === 'R' ? 1 : -1, F = road.frames.filter((f) => f.s >= (o.from ?? 0) && f.s <= (o.to ?? Infinity));
  k.deco(() => {
    for (const y of o.levels) for (const [a, b, h] of [[off, off + deep, 0], [off, off + 0.01, -0.5]] as const) k.add(sweep(F, () => { const p: [number, number][] = h ? [[d * a, y + h], [d * b, y]] : [[d * a, y], [d * b, y]]; return (d > 0) === !h ? p : p.reverse(); }, { smooth: true }), { mat: 'shelf' });
    for (const q of spaced(road, side, off + deep / 2, 11, o.from, o.to)) k.group({ at: q.at, rot: q.rot }, () => k.box(0.7, o.levels[o.levels.length - 1] + 4.4, deep, { mat: 'oak' }));
  });
  for (const y of o.levels) for (const q of spaced(road, side, off + deep * 0.5, o.step ?? 3.5, o.from, o.to)) { const [name, s] = k.rng.pick(o.goods); k.place(name, { at: [q.at[0], q.at[1] + y, q.at[2]], rot: q.rot + k.rng.range(-14, 14), scale: s * k.rng.range(0.9, 1.1) }); }
}
/** `plain`: everything a little less round, and what is small throws no shadow of its own (by moonlight nobody misses either, and there is a lot of it). */
export function props(k: TrackKit, plain = false): void {
  const small = { shadow: !plain }, n = (round: number): number => (plain ? Math.ceil(round * 0.7) : round);
  // a tin of golden sardines, as large as a cat, with its key; and one that lies open with its lid rolled up
  const tin = (open: boolean): void => { k.lathe([[0, 0], [1, 0], [1.1, 0.12], [1.1, 0.78], [1, 0.9], [0, 0.9]], { mat: 'gold', scale: [1.62, 1, 1.05], rot: 0, sides: n(12) }); if (open) { k.box(2.7, 0.1, 1.6, flat('#a8661a', [0.1, 0.86, 0])); for (const z of [-0.5, 0, 0.5]) k.ball(0.32, { ...flat('#ffe08a', [0.1, 0.95, z]), scale: [3.4, 0.6, 0.8], seg: n(7) }); k.cyl(0.4, 1.7, { mat: 'gold', at: [-1.35, 1.2, -0.85], rot: [90, 0, 0], sides: n(9) }); } else { k.box(2.5, 0.08, 1.4, flat('#c43a2f', [0, 0.88, 0])); k.ball(0.34, { ...flat('#ffe9b0', [-0.12, 0.95, 0]), scale: [2, 0.3, 0.9], seg: n(6), part: 0.5 }); k.cone(0.34, 0.6, { ...flat('#ffe9b0', [0.95, 0.95, 0]), rot: [0, 0, 90], scale: [1, 1, 0.4], sides: 5 }); k.torus(0.34, 0.09, { mat: 'gold', at: [-1.9, 0.75, 0.2], rot: [90, 0, 0], seg: n(7), sides: 3 }); } };
  k.prop('tin', () => k.deco(() => tin(false)), small); k.prop('open tin', () => k.deco(() => tin(true)), small);
  k.prop('stack', () => { for (const [y, r] of [[0, 4], [0.92, -9], [1.84, 6]]) k.group({ at: [0, y, 0], rot: r }, () => tin(false)); }, small);
  // what stands on the shelves, two to four high
  const jam = (name: string, c: Hex, lid: Hex): void => { k.prop(name, () => k.deco(() => { k.lathe([[0, 0], [1.05, 0], [1.2, 0.25], [1.2, 2], [0.86, 2.3], [0, 2.3]], { mat: 'gloss', tint: c, sides: n(12) }); k.lathe([[0.95, 0], [1.02, 0.1], [0.9, 0.55], [0, 0.72]], { ...flat(lid, [0, 2.26, 0]), sides: n(12) }); k.box(1.1, 0.95, 0.1, flat(CREAM, [0, 0.62, 1.12])); k.ball(0.26, flat(c, [0, 1.1, 1.16], { seg: n(6) })); }), small); };
  jam('jam', '#c92f3f', '#fff3d8'); jam('marmalade', '#ff9a24', '#3f9f8a'); jam('pickles', '#6f9f3a', '#d8412f'); jam('plums', '#7a3f8f', '#ffc84a');
  k.prop('honey', () => k.deco(() => { k.lathe([[0, 0], [1.5, 0], [1.95, 0.5], [2.05, 1.5], [1.85, 2.6], [1.3, 3.2], [1.3, 3.5], [0, 3.5]], { mat: 'amber', sides: n(16) }); k.lathe([[1.5, 0], [1.6, 0.14], [1.45, 0.75], [0.3, 1.05], [0, 1.05]], { ...flat('#e2412f', [0, 3.42, 0]), sides: n(14) }); k.box(2, 1.3, 0.2, flat(CREAM, [0, 0.95, 1.92])); k.ball(0.4, { ...flat('#ffc531', [0, 1.6, 2.04]), scale: [1.3, 0.9, 0.4], seg: n(8) }); k.box(0.16, 0.66, 0.1, flat(INK, [0.12, 1.27, 2.2])); }), small);
  k.prop('crock', () => k.deco(() => { k.lathe([[0, 0], [1.1, 0], [1.5, 0.7], [1.5, 1.9], [1.1, 2.4], [1.2, 2.6], [0, 2.6]], { mat: 'gloss', tint: '#eaf0fa', sides: n(14) }); k.lathe([[1.53, 1], [1.53, 1.3]], { ...flat('#3f6fd0', [0, 0, 0]), sides: n(14) }); k.ball(0.8, { ...flat('#c98a4a', [0, 2.6, 0]), squash: 0.6, seg: n(10) }); }), small);
  k.prop('pie', () => k.deco(() => { k.lathe([[0, 0], [1.4, 0], [1.9, 0.8], [1.72, 0.85]], { mat: 'gloss', tint: '#dfe6f2', sides: n(16) }); k.ball(1.75, { ...flat('#e8a24a', [0, 0.75, 0]), squash: 0.5, seg: n(14), part: 0.5 }); for (let i = 0; i < 9; i++) k.ball(0.3, flat('#d98a32', [Math.sin(i * 0.7) * 1.7, 0.86, Math.cos(i * 0.7) * 1.7], { seg: n(6) })); for (const a of [0, 60, 120]) k.box(0.18, 0.1, 1, flat('#9a4f1f', [0, 1.56, 0], { rot: a })); }), small);
  k.prop('ham', () => k.deco(() => { k.ball(1.5, { ...flat('#e8748a', [0, 1.35, 0]), scale: [1.25, 0.95, 1], seg: n(14) }); k.ball(1.42, { ...flat('#c9864a', [-0.5, 1.45, 0]), scale: [1.2, 0.98, 1.03], seg: n(14) }); k.cyl(0.24, 1.4, flat('#fff3d8', [1.6, 1.6, 0], { rot: [0, 0, -70], sides: n(7) })); for (const z of [-0.26, 0.26]) k.ball(0.32, flat('#fff3d8', [2.95, 2.1, z], { seg: n(7) })); }), small);
  k.prop('loaf', () => k.deco(() => { k.ball(1, { ...flat('#d98f42', [0, 0.72, 0]), scale: [1.9, 0.85, 1], seg: n(12) }); for (const x of [-0.9, 0, 0.9]) k.box(0.2, 0.1, 1.1, flat('#ffe0a8', [x, 1.5 - Math.abs(x) * 0.12, 0], { rot: 24 })); }), small);
  k.prop('cake', () => k.deco(() => { k.cyl(1.8, 0.14, flat('#fffaf0', [0, 0.7, 0], { sides: n(16) })); k.cone(0.7, 0.8, flat('#fffaf0', [0, 0, 0], { sides: n(10) })); k.cyl(1.4, 1.3, flat('#a8623a', [0, 0.84, 0], { sides: n(16) })); k.cyl(1.46, 0.42, flat('#ffb3c4', [0, 1.9, 0], { sides: n(16) })); for (let i = 0; i < 6; i++) k.ball(0.24, { mat: 'gloss', tint: '#d8203a', at: [Math.sin(i * 1.047) * 1.05, 2.42, Math.cos(i * 1.047) * 1.05], seg: n(6) }); }), small);
  k.prop('bottle', () => k.deco(() => { k.lathe([[0, 0], [0.75, 0], [0.8, 0.2], [0.8, 2.1], [0.3, 2.9], [0.3, 3.7], [0, 3.7]], { mat: 'gloss', tint: '#4f9f6a', sides: n(10) }); k.cyl(0.22, 0.4, flat('#d9a86a', [0, 3.66, 0], { sides: n(7) })); k.box(1, 1, 0.1, flat(CREAM, [0, 0.7, 0.76])); }), small);
  k.prop('eggs', () => k.deco(() => { k.lathe([[0, 0], [1.2, 0], [1.7, 1], [1.5, 1]], { ...flat('#c98f4a', [0, 0, 0]), sides: n(12) }); for (const [x, z, y] of [[0, 0, 1.2], [0.8, 0.2, 1], [-0.7, 0.5, 1], [-0.4, -0.8, 1], [0.5, -0.7, 1.05], [0.2, 0.9, 1]]) k.ball(0.5, { ...flat('#fff0dc', [x, y, z]), scale: [1, 1.25, 1], seg: n(8) }); }), small);
  k.prop('cheese', () => k.group({ at: [0, 0.8, 0], rot: [0, 0, 90] }, () => wheel(k, [0, 0, 0], 1.7, { w: 1.6, plain })), small);
  k.prop('plate', () => k.deco(() => { k.cyl(1.5, 0.16, { mat: 'gloss', tint: '#fffaf0', r2: 1.7, sides: n(18) }); k.cyl(1.1, 0.04, flat('#7fb0e0', [0, 0.16, 0], { sides: n(18) })); k.cyl(0.95, 0.05, flat('#fffaf0', [0, 0.17, 0], { sides: n(18) })); }), small);
  k.prop('pan', () => k.deco(() => { k.lathe([[0, 0], [1.6, 0], [1.9, 0.7], [1.76, 0.7], [1.5, 0.14], [0, 0.14]], { mat: 'gloss', tint: '#d9774a', sides: n(16) }); k.box(3, 0.16, 0.4, { ...flat('#4a4452', [3.2, 0.5, 0]) }); }), small);
  // a posy, a clump of grass, a stone for the edge of a bed
  k.prop('daisies', () => k.deco(() => { for (const [x, z, h] of [[0, 0, 1.5], [0.8, 0.4, 1.1], [-0.6, 0.6, 1.2], [0.2, -0.8, 0.9]]) { k.cyl(0.05, h, flat('#4f9a42', [x, 0, z], { sides: 3, open: true })); k.cone(0.42, 0.1, flat('#fffaf0', [x, h, z], { sides: 7, rot: [14, x * 90, 0] })); k.cone(0.16, 0.12, flat('#ffc531', [x, h + 0.08, z], { sides: n(6) })); } }), { shadow: false });
  for (const c of BLOOM) k.prop(`blooms ${c}`, () => k.deco(() => { k.ball(1.2, { mat: 'leaf', tint: '#6aa84f', at: [0, 0.6, 0], squash: 0.7, seg: n(8), part: 0.7 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.25 + 0.13 * i; k.ball(0.38, flat(c, [Math.sin(a) * r, 1.45 - r * 0.45, Math.cos(a) * r], { seg: 5 })); } }), small);
  k.prop('shrub', () => k.deco(() => { for (const [x, y, z, r] of [[0, 0.7, 0, 1.5], [1.2, 0.5, 0.4, 1.1], [-1.1, 0.5, 0.5, 1.2], [0.2, 1.5, -0.2, 1]]) k.ball(r, { mat: 'leaf', at: [x, y, z], seg: n(7) }); }));
  k.prop('tree', () => { k.cyl(0.8, 6, { mat: 'oak', at: [0, -0.8, 0], r2: 0.55, sides: n(7), solid: false }); k.deco(() => { for (const [x, y, z, r] of [[0, 8, 0, 3.6], [2.4, 6.6, 0.6, 2.4], [-2.3, 6.8, 0.8, 2.6], [0.3, 10.4, -0.4, 2.6], [0.4, 7, -2.2, 2.4]]) k.ball(r, { mat: 'leaf', at: [x, y, z], seg: n(8) }); }); });
  k.prop('kerb', () => k.ball(1, { ...flat('#ffffff', [0, 0, 0]), squash: 0.6, seg: 8, part: 0.55, solid: false }));
}
