// TIME FLIES, shapes that every age shares: the cat rock, the old tree, the gate, and the brushes for all of it. `era` changes what has become of them.
import type { Hex, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as G from '../geo.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { FUTURE, GATE, PARK, ROCK, STONE, TREE, type Era } from './time_plan.ts';

export interface More extends Partial<Prim> { sides?: number; seg?: number; part?: number; squash?: number; r2?: number; round?: number; arc?: number; open?: boolean; flat?: boolean; straight?: boolean; closed?: boolean; step?: number; double?: boolean }
type Brush = (tint?: Hex | number, at?: V3, o?: More) => Prim & More;
const brush = (mat: string): Brush => (tint, at, o) => ({ mat, tint, at, step: 1.6, ...o });
/** Three white paints that take their colour from `tint`: matte, shiny, and lit from inside. Nearly everything small is one of them, which costs three draw calls. */
export const flat = brush('flat'), shiny = brush('shiny'), glow = brush('glow'), cloth = brush('cloth'), stone = brush('stone'), puff = brush('puff');
export const INK: Hex = '#2a1f3d', BONE: Hex = '#f6ead0', WHITE: Hex = '#fffaf0', RED: Hex = '#e8503f', GOLD: Hex = '#ffc23c', TEAL: Hex = '#3aa6a0', PINK: Hex = '#ff7eb6', CYAN: Hex = '#46e4ff', LILAC: Hex = '#a48cff';

/** Two round eyes on something big. `at` = between them; they look along +z. */
export function eyes(k: TrackKit, at: V3, gap: number, r: number, o: { rot?: Rot; ball?: Hex; iris?: Hex; lid?: Hex; down?: number } = {}): void {
  k.group({ at, rot: o.rot }, () => { for (const q of [-1, 1]) { k.ball(r, shiny(o.ball ?? WHITE, [q * gap / 2, 0, 0], { seg: 11 })); k.ball(r * 0.62, flat(o.iris ?? INK, [q * gap / 2, 0, r * 0.52], { seg: 9 })); k.ball(r * 0.22, glow(WHITE, [q * gap / 2 + r * 0.2, r * 0.28, r * 1.02], { seg: 5 })); if (o.lid) k.ball(r * 1.12, flat(o.lid, [q * gap / 2, 0, -r * 0.06], { seg: 12, part: 0.5, rot: [-(o.down ?? 20), 0, 0] })); } });
}

/** A line of small stitches, footprints or studs. */
export const along = (a: V3, b: V3, n: number, fn: (p: V3, i: number) => void): void => { for (let i = 0; i < n; i++) { const t = n < 2 ? 0 : i / (n - 1); fn([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], i); } };

// ------------------------------------------------------------------------------------------------- the cat rock

/** A rock the shape of a sitting cat. The wind made it, or somebody with a lot of time. It looks towards -x, and the road of the day after tomorrow passes between its ears (y 38). */
export function catRock(k: TrackKit, era: Era, stones = 9): void {
  k.group({ at: [ROCK.x, -1, ROCK.z] }, () => {
    const r = (rad: number, at: V3, scale: V3, o: More = {}): void => { k.ball(rad, { ...stone(era === FUTURE ? '#d8d4ea' : undefined, at, { seg: 9, ...o }), scale, surf: { type: 'slick', foot: 'stone' } }); };
    r(17, [6, 9, 0], [1.05, 0.95, 0.92]); r(13, [-5, 14, 0], [0.86, 1.15, 0.86], { rot: [0, 40, 0] }); r(11.6, [-7, 26, 0], [0.98, 0.92, 1.06], { rot: [0, 17, 0] }); // haunches, chest, head
    k.cyl(1, 8, { mat: '', only: 'collision', surf: 'slick', at: [6, -2, 0], scale: [16.4, 1, 14.4], sides: 18 }); k.cyl(8.2, 8, { mat: '', only: 'collision', surf: 'slick', at: [-5, -2, 0], sides: 14 }); // both upright below, or one slips under the bulge and through it into the rock
    for (const q of [-1, 1]) { k.cone(5.2, 12.5, { ...stone(era === FUTURE ? '#d8d4ea' : undefined, [-5, 32.5, q * 9.6], { sides: 5, rot: [q * 9, 20 * q, 0] }), surf: { type: 'slick', foot: 'stone' } }); r(5, [-15, 3, q * 6], [1.5, 0.8, 0.9]); } // ears, front paws
    k.tube([[20, 2, 8], [16, 2.6, 17], [4, 2.4, 20], [-9, 2.2, 16.5], [-13, 3, 13]], (t) => 3.6 - t * 1.4, { ...stone(era === FUTURE ? '#d8d4ea' : 0.94, undefined, { sides: 7 }) }); // tail, round to the paws
    // a face that everybody has added something to: soot, then the parks department, then light
    const ink = era === STONE ? '#7a3a28' : era === PARK ? '#5a4a58' : CYAN, on = era === FUTURE ? glow : flat;
    for (const q of [-1, 1]) { k.torus(1.7, 0.36, { ...on(ink, [-18.2, 27.4, q * 4.6], { seg: 12, sides: 5, arc: 180, rot: [0, q * 20 - 90, 90] }), solid: false }); for (let i = 0; i < 3; i++) k.tube([[-18.2, 24.4 - i * 1.3, q * 5.6], [-16.6, 24.9 - i * 1.7, q * 11.4]], 0.26, { ...on(ink, undefined, { sides: 4 }), solid: false }); }
    k.add(tri(1.8), { ...on(era === STONE ? '#c4543a' : PINK, [-19.2, 24.8, 0], { rot: [0, -90, 0] }), solid: false });
    const g = new Rng(`rock${era}`); if (era !== FUTURE) for (let i = 0; i < stones; i++) rock(k, [-22 + g.range(-3, 3) + i * 6, 0.2, (i % 2 ? 1 : -1) * g.range(19, 23)], { scale: g.range(0.45, 0.8), rot: i * 70, seed: i });
  });
}
/** A flat triangle, point down, looking along +z. */
const tri = (s: number): G.Shape => G.extrude([[-s, s * 0.7], [0, -s], [s, s * 0.7]], 0.5);

// ------------------------------------------------------------------------------------------------- the old tree

/** The same tree beside the gate for forty thousand years: a sapling with a fence of bones, the biggest one in the park, and the last one there is. It has always had this bend. */
export function oldTree(k: TrackKit, era: Era): void {
  const s = [0.42, 1.15, 1.25][era]; k.group({ at: [TREE.x, 0, TREE.z], scale: s }, () => {
    k.tube([[0, -1, 0], [0.6, 5, 0.2], [3.6, 9, 0.6], [3.4, 13.6, 0.4], [-0.6, 17.4, 0], [-0.4, 23, 0]], (t) => 3 - t * 1.7 + (t < 0.12 ? (0.12 - t) * 14 : 0), { mat: 'bark', sides: 9, step: 1.4 });
    for (const [x, y, z, a, b, c] of [[2.6, 13, 0.4, 11, 17.4, 3], [-0.6, 17, 0, -9, 21, -4], [-0.4, 19, 0, 1, 23, 9]] as const) k.tube([[x, y, z], [(x + a) / 2, y + 2, (z + c) / 2], [a, b, c]], (t) => 1.1 - t * 0.6, { mat: 'bark', sides: 6 });
    const leaf = era === STONE ? '#9ccb52' : era === PARK ? '#7cc25a' : '#8fe8b8'; // a crown like a heart, both halves of it
    for (const [x, y, z, r] of [[-7, 27, 0, 8.6], [7.4, 27.4, 0.6, 8.8], [0, 23, 5.4, 6.6], [0.4, 22.6, -5.6, 6.4], [0, 19.6, 0, 6.4], [12.4, 21.6, 2.4, 4.6], [-10.6, 22, -4, 4.4]] as const) k.ball(r, { mat: 'crown', at: [x, y, z], tint: leaf, seg: 11, scale: [1, 0.86, 0.94], solid: false });
    if (era === PARK) { // the swing, and the two who have carved it
      k.deco(() => { for (const q of [-1, 1]) k.tube([[8.6 + q * 1.3, 16.6, 2.4], [8.6 + q * 1.3, 4.4, 2.4]], 0.12, flat('#e8d8b0', undefined, { sides: 4, straight: true, step: 9 })); k.box(3.4, 0.35, 1.4, flat('#c4834a', [8.6, 4.2, 2.4])); }); k.sign({ at: [0.2, 6.6, 3], rot: [0, 0, 6], size: [2.4, 2.4], icon: 'heart', fg: '#5a3a28' });
    }
  });
  k.group({ at: [TREE.x, 0, TREE.z] }, () => {
    if (era === STONE) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; k.deco(() => bone(k, [Math.sin(a) * 4, 0, Math.cos(a) * 4], 3.4, [6 * Math.cos(a * 3), i * 40, 6])); }
    if (era === FUTURE) { // under glass, with a rope round it
      k.cyl(16.5, 1.2, { mat: 'white', at: [0, -0.4, 0], sides: 30 }); k.cyl(15.6, 26, { mat: 'glass', at: [0, 0.8, 0], sides: 30, open: true, solid: false }); k.ball(15.6, { mat: 'glass', at: [0, 26.8, 0], seg: 24, part: 0.5, solid: false }); k.torus(15.8, 0.35, glow(CYAN, [0, 0.95, 0], { seg: 36, sides: 6, solid: false })); k.torus(15.7, 0.3, { ...shiny('#e8ecf8', [0, 26.8, 0], { seg: 36, sides: 6 }), solid: false }); k.blocker(23, 34, 23, { at: [0, 0, 0] });
      k.sign({ at: [0, 4, 14.8], size: [9.4, 3.8], text: 'TREE\n(THE ONE)', font: 'pixel', fg: '#4a3f8a', bg: '#f4f6ff', border: '#46e4ff', shape: 'round' });
    }
  });
}
export function bone(k: TrackKit, at: V3, len: number, rot: Rot = 0): void { k.group({ at, rot }, () => { k.cyl(0.24 * Math.sqrt(len), len, flat(BONE, [0, 0, 0], { sides: 5 })); for (const y of [0, len]) for (const q of [-1, 1]) k.ball(0.36 * Math.sqrt(len), flat(BONE, [q * 0.26 * Math.sqrt(len), y, 0], { seg: 5 })); }); }

/** One leaf of a fern (`cut` 1: teeth down to the spine) or of a palm (0.5: a blade with notches). It starts at the origin and grows along +z, `rise` degrees up at first, and `droop` degrees further down at its tip. */
function feather(l: number, w: number, n: number, rise: number, droop: number, cut = 1): G.Shape {
  const s = G.shape(), way = [[0, 0, rise]]; for (let i = 0; i < n * 2; i++) { const [y, z, a] = way[i], b = (a - droop / (n * 4)) / 57.3; way.push([y + Math.sin(b) * l / (n * 2), z + Math.cos(b) * l / (n * 2), a - droop / (n * 2)]); }
  for (let i = 0; i < n; i++) { const p = way[i * 2], q = way[i * 2 + 2], t = Math.min(n * 2, i * 2 + 3), m = way[t], half = w / 2 * Math.sin(Math.PI * (0.16 + 0.8 * (i / (n - 1)))) ** 0.7, c = Math.cos(p[2] / 57.3), u = Math.sin(p[2] / 57.3);
    for (const e of [-1, 1]) { const b = s.p.length / 3; if (cut < 1) { const r = half * (1 - cut); for (const v of [[0, p[0], p[1]], [e * r, p[0] - r * 0.24, p[1]], [e * r, q[0] - r * 0.24, q[1]], [0, q[0], q[1]], [e * half, m[0] - half * 0.24, m[1]]]) G.vert(s, v[0], v[1], v[2], e * -0.24, c, -u, v[0], v[2]); for (const t3 of [[0, 1, 2], [0, 2, 3], [1, 4, 2]]) s.i.push(...(e > 0 ? [b + t3[0], b + t3[2], b + t3[1]] : [b + t3[0], b + t3[1], b + t3[2]])); continue; } for (const v of [[0, p[0], p[1]], [e * half, m[0] - half * 0.24, m[1]], [0, q[0], q[1]]]) G.vert(s, v[0], v[1], v[2], e * -0.24, c, -u, v[0], v[2]); s.i.push(...(e > 0 ? [b, b + 2, b + 1] : [b, b + 1, b + 2])); } }
  return s;
}
export interface Wild { scale?: number; rot?: number; seed?: number; color?: Hex; solid?: boolean }
/** Ferns, palms and stones for an age that is made of them: a tenth of what the garden's own ones cost, and a hundred of them around the road. */
export function fern(k: TrackKit, at: V3, o: Wild = {}): void { const v = (o.seed ?? 0) % 3, c = o.color ?? '#6fa848', key = `fern${v}${c}`; k.prop(key, () => k.deco(() => { const g = new Rng(key), n = 8 + v; for (let i = 0; i < n; i++) { const young = i % 3 === 2; k.add(feather(young ? 5 : g.range(6.8, 8.2), young ? 2.2 : 3.2, young ? 7 : 11, young ? 84 : g.range(62, 72), young ? 60 : g.range(92, 116)), { mat: 'leaf', tint: young ? '#c4dc62' : c, at: [0, 0, 0], rot: i * 360 / n + g.range(-12, 12) }); } })); k.place(key, { at, scale: o.scale, rot: o.rot, solid: false }); }
export function palm(k: TrackKit, at: V3, o: Wild = {}): void {
  const v = (o.seed ?? 0) % 3, lean = [9, 5, 13][v], H = [44, 38, 48][v], key = `palm${v}`; k.prop(key, () => { const g = new Rng(key), x = (t: number): number => lean * t * t, top: V3 = [lean, H, 0];
    k.deco(() => { for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, dx = x(b) - x(a); k.cyl(1.5 - a * 0.6, Math.hypot(dx, H / 6) + 0.4, { mat: 'bark', tint: i % 2 ? '#ffe0b8' : '#e8c090', at: [x(a), H * a - 0.2, 0], rot: [0, 0, Math.atan2(dx, H / 6) * -57.3], r2: 2 - a * 0.7, sides: 7, open: true }); }
      for (let i = 0; i < 14; i++) { const high = i > 8; k.add(feather(high ? 13 : g.range(19, 23), high ? 5 : 8, high ? 4 : 6, high ? 70 : g.range(28, 48), high ? 80 : g.range(104, 132), 0.45), { mat: 'leaf', tint: high ? '#c3dc5c' : (['#7cbf4c', '#62ad50', '#93cc4e'] as Hex[])[i % 3], at: top, rot: high ? 20 + i * 72 : i * 40 + g.range(-7, 7) }); }
      for (const [i, a] of [0.3, 2.3, 4.4].entries()) k.group({ at: [top[0] + Math.sin(a) * 2, top[1] - 1.8 - i * 0.3, Math.cos(a) * 2], rot: a * 57.3 }, () => { k.ball(1.8, flat(i ? '#8f5c3c' : '#a56c43', [0, 0, 0], { seg: 6 })); for (const [ex, ey] of [[-0.6, 0.4], [0.6, 0.4], [0, -0.4]]) k.ball(0.32, flat(INK, [ex, ey, 1.5], { seg: 3, scale: [1, 1, 0.5] })); }); }); // coconuts are always surprised
    k.cyl(1.5, H, { mat: 'bark', at: [lean * 0.3, 0, 0], sides: 6, only: 'collision' }); }); k.place(key, { at, scale: o.scale, rot: o.rot, solid: o.solid });
}
export function rock(k: TrackKit, at: V3, o: Wild = {}): void { const v = (o.seed ?? 0) % 4, c = o.color ?? '#e2d6dc', key = `rock${v}${c}`; k.prop(key, () => { const h = [2.4, 3.4, 2.9, 4.2][v]; k.ball(3, { ...stone(c, [0, h * 0.5, 0], { seg: 8 }), scale: [1, h / 3.4, 0.86], rot: v * 40 }); k.deco(() => { k.ball(1.4, { ...stone(c, [2.4, 0.5, 1.2], { seg: 6 }), rot: 30 }); if (v % 2) k.ball(2.1, { mat: 'crown', tint: '#a8cc70', at: [0.2, h * 1.02, 0], seg: 7, scale: [1, 0.4, 0.8] }); }); }); k.place(key, { at, scale: o.scale, rot: o.rot, solid: o.solid }); }

/** Trees for the slopes, where nobody comes near: a trunk and three balls, or a trunk and seven leaves. */
export function farTree(k: TrackKit, at: V3, scale: number, rot: number, leaf: Hex): void { const key = `far${leaf}`; k.prop(key, () => k.deco(() => { k.cone(2.2, 12, flat('#8a5a3c', [0, -1, 0], { sides: 5 })); for (const [x, y, z, r] of [[0, 15, 0, 6.4], [-4.4, 11.4, 1, 4.4], [4, 11, -1.4, 4.8]] as const) k.ball(r, { mat: 'crown', tint: leaf, at: [x, y, z], seg: 6 }); })); k.place(key, { at, scale, rot, solid: false }); }
export function farPine(k: TrackKit, at: V3, scale: number, rot: number): void { k.prop('far pine', () => k.deco(() => { k.cone(1.8, 9, flat('#7a5038', [0, -1, 0], { sides: 5 })); for (const [y, r, h] of [[4, 7.6, 11], [10, 6.2, 11], [17, 4.6, 11]] as const) k.cone(r, h, { mat: 'crown', tint: y === 10 ? '#5f9450' : '#4f8448', at: [0, y, 0], sides: 8, rot: y * 9 }); })); k.place('far pine', { at, scale, rot, solid: false }); }
export function farPalm(k: TrackKit, at: V3, scale: number, rot: number): void { k.prop('far palm', () => k.deco(() => { k.tube([[0, -1, 0], [1, 8, 0], [3, 17, 0]], (t) => 1.2 - t * 0.5, flat('#a8703c', undefined, { sides: 5, straight: true, step: 9 })); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, s = Math.sin(a), c = Math.cos(a); k.quad([3 + c * 0.9, 17.4, -s * 0.9], [3 + s * 4.6, 18.6, c * 4.6], [3 + s * 10 + c, 13.4, c * 10 - s], [3 + s * 4.6 + c * 2.6, 18, c * 4.6 - s * 2.6], { mat: 'cloth', tint: i % 2 ? '#7cae3c' : '#5f9a48' }); } })); k.place('far palm', { at, scale, rot, solid: false }); }

/** The three who sit in the last bend, on the inside, where one would otherwise leap across from the mouth of the hollow: three boulders somebody saw ears on, three clipped hedges, three charging posts. */
export function threeSitters(k: TrackKit, era: Era): void {
  for (const [i, [x, z]] of ([[137.2, 127.6], [132.4, 133.4], [126.2, 138.2]] as const).entries()) k.group({ at: [x, -0.8, z], rot: 48 - i * 10 }, () => { const h = [8.8, 9.6, 8.4][i] + (era === PARK ? 3 : 0); /* one comes high out of the station, off its tiled wall */
    if (era === STONE) k.ball(4, { ...stone('#c8a498', [0, h * 0.42, 0], { seg: 8 }), scale: [1, h * 0.145, 0.8], surf: 'slick' }); else if (era === PARK) k.box(6.8, h, 5, { mat: 'crown', tint: '#6cb050', at: [0, 0, 0], round: 0.8, surf: 'slick' }); else { k.box(6.8, h, 5, { mat: 'white', at: [0, 0, 0], round: 0.8, surf: 'slick' }); k.deco(() => k.box(6.9, 0.4, 5.1, glow([CYAN, PINK, LILAC][i], [0, 2, 0]))); }
    const face = (yaw: number, z: number): void => k.group({ at: [0, h, 0], rot: yaw }, () => k.deco(() => { for (const q of [-1, 1]) { k.ball(0.62, { ...(era === PARK ? flat(WHITE) : glow(CYAN)), at: [q * 1.35, -2.6, z], seg: 7, scale: [1, i === 1 ? 0.35 : 1.2, 0.4] }); k.tube([[0, -4, z + 0.12], [q * 0.5, -4.6, z + 0.12], [q * 1.1, -4.3, z + 0.12]], 0.1, flat(era === PARK ? WHITE : INK, undefined, { sides: 3, straight: true, step: 9 })); } k.ball(0.4, flat(PINK, [0, -3.7, z + 0.05], { seg: 6, scale: [1.2, 0.8, 0.5] })); }));
    if (era !== STONE) { face(0, 2.45); if (i === 0) face(90, 3.35); } // to the road, and the first of them to those who come out of the hollow
    for (const q of [-1, 1]) k.cone(1.1, 2.4, { ...(era === STONE ? stone('#c8a498') : era === PARK ? { mat: 'crown', tint: '#7cc25a' } : { mat: 'white' }), at: [q * (era === STONE ? 1.6 : 2.1), h - (era === STONE ? 1.2 : 0.3), 0], sides: 5, solid: false }); });
}

// ----------------------------------------------------------------------------------------------------- the gate

/** Three stones with a hole in time between them. Later somebody has put railings round it, and still later rings. Built round the threshold, one runs through along -x. */
export function gate(k: TrackKit, era: Era): void {
  const half = GATE.w / 2, h = GATE.h, tint = era === FUTURE ? '#d8d4ea' : undefined;
  k.group({ at: [GATE.x, 0, GATE.z], rot: -90 }, () => {
    for (const q of [-1, 1]) { k.box(5.6, h + 2.4, 5.4, { ...stone(tint, [q * (half + 3.4), -1.4, 0], { round: 0.9, rot: [0, q * 4, q * -1.6] }), surf: 'slick' }); }
    k.box(GATE.w + 15.5, 4.6, 6, { ...stone(tint, [0.6, h + 0.6, 0], { round: 1, rot: [0, 1.5, 1.4] }), surf: 'slick' });
    // paws of everybody who has touched it
    if (era !== FUTURE) for (const [x, y, c] of [[-10.6, 4, '#b8482e'], [-11.6, 6.6, '#7a3a28'], [-10, 8, '#d8883a'], [10.4, 5, '#7a3a28'], [11.6, 7.4, '#b8482e'], [10.8, 9.2, '#d8883a']] as const) for (const z of [2.85, -2.85]) k.sign({ at: [x, y, z * 1.02], rot: z > 0 ? 0 : 180, size: [2, 2], icon: 'paw', fg: c });
    if (era === PARK) k.deco(() => { // roses, a clock, and a plate nobody reads
      const g = new Rng('roses'); for (let i = 0; i < 26; i++) { const t = i / 25, x = (t - 0.5) * (GATE.w + 17), y = h + 5.4 + Math.sin(t * Math.PI) * 1.2; k.ball(g.range(0.9, 1.5), { mat: 'crown', at: [x, y, g.range(-1.6, 1.6)], tint: '#6cb050', seg: 7 }); if (i % 2) k.ball(0.75, flat(['#ff7a9a', '#fff0d8', '#ffb0c0'][i % 3], [x + 0.4, y + 0.6, (i % 4 > 1 ? 1 : -1) * 2], { seg: 7 })); }
      for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const x = q * (half + 8 + i * 1.7); k.cyl(0.18, 6.4, flat('#2f5a4a', [x, 0, 0], { sides: 6 })); k.cone(0.4, 1, shiny(GOLD, [x, 6.4, 0], { sides: 6 })); if (i === 3) for (const y of [1.2, 5.4]) k.box(12, 0.34, 0.3, flat('#2f5a4a', [x, y, 0])); }
      k.sign({ at: [-9.9, 2.6, 2.9], size: [4, 1.8], text: 'VERY OLD.\nPLEASE LICK\nSOMETHING ELSE', font: 'serif', fg: '#4a3a30', bg: '#e8c870', border: '#8a6420' });
    });
    if (era === FUTURE) k.deco(() => { for (const [R, y, z] of [[13.4, 7, 0], [15.6, 7, -1.6], [15.6, 7, 1.6]] as const) k.torus(R, 0.5, { ...(z ? glow(z > 0 ? CYAN : PINK) : { mat: 'white' }), at: [0, y, z], rot: [90, 0, 0], seg: 48, sides: 7 }); });
    if (era === STONE) k.deco(() => { for (const q of [-1, 1]) { k.cyl(0.5, 7, { mat: 'bark', at: [q * 14.6, 0, 3], sides: 6 }); k.cone(1.1, 0.9, flat('#8a5a3c', [q * 14.6, 6.6, 3], { sides: 8, rot: [180, 0, 0] })); k.ball(1.25, glow('#ffb040', [q * 14.6, 8, 3], { seg: 8, scale: [0.8, 1.35, 0.8] })); k.ball(0.8, glow('#ffe88a', [q * 14.6, 7.8, 3], { seg: 7, scale: [0.8, 1.2, 0.8] })); } });
  });
  if (era === STONE) for (const q of [-1, 1]) k.light([3 * -1, 8, GATE.z + q * 14.6], '#ff9a3c', { radius: 20, intensity: 1.1, flicker: 'candle' });
}

// ----------------------------------------------------------------------------------------------------- the mound

/** The rocky hump in the east, hollow for as long as anybody remembers. `way` = middle line of the hollow on the floor; half = room to both sides; `skin` and `lining` = outside and inside. */
export function hollow(k: TrackKit, way: { p: V3 }[], o: { half?: number; high?: number; thick?: number; skin: Prim & More; lining: Prim & More; lumps?: number; seed?: string }): void {
  const half = o.half ?? 10, high = o.high ?? 12.5, th = o.thick ?? 6, n = 14, arch = (a: number, b: number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (i / n); return [-Math.cos(t) * a, Math.max(-3, Math.sin(t) ** 0.72 * b - (i === 0 || i === n ? 3 : 0))]; });
  const inner = arch(half, high), outer = arch(half + th, high + th * 0.8);
  k.sweep(way, [...inner].reverse(), { ...o.lining, smooth: true, step: 3, surf: 'slick' }); k.sweep(way, outer, { ...o.skin, smooth: true, step: 3, surf: 'slick' });
  // the two mouths: a collar between inside and outside
  const F = k.curve(way, { step: 3 }).frames; for (const [f, s] of [[F[0], -1], [F[F.length - 1], 1]] as const) { const yaw = Math.atan2(f.tan.x, f.tan.z) * 180 / Math.PI + (s < 0 ? 180 : 0); k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: yaw }, () => { for (let i = 0; i < n; i++) { const [a, b, c, d] = [inner[i], outer[i], outer[i + 1], inner[i + 1]]; k.quad([a[0], a[1], 0], [d[0], d[1], 0], [c[0], c[1], 0], [b[0], b[1], 0], { ...o.skin, double: undefined, surf: 'slick' } as Prim); } }); }
  const g = new Rng(o.seed ?? 'lumps'); for (let i = 0; i < (o.lumps ?? 0); i++) { const f = F[Math.floor(g.range(0.06, 0.94) * F.length)], a = g.range(0.12, 0.88) * Math.PI, R = half + th, x = -Math.cos(a) * R, y = Math.sin(a) ** 0.72 * (high + th * 0.8); k.ball(g.range(2.6, th * 0.8), { ...o.skin, at: [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x], seg: 7, scale: [1, g.range(0.6, 0.95), 1.1], rot: g.range(0, 360), surf: 'slick' }); }
}
