// Silent Pill, part 7: the ward, the laundry chute, and the cellar that is on no drawing.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Pipe } from '../feats.ts';
import * as H from '../props/home.ts';
import type { TrackKit } from '../kit.ts';
import { footing } from './tube_ends.ts';
import type { Footing } from './tube_ends.ts';
import { AMBER, BLOOD_ORANGE, BOTTLE, DARK, gloss, INK, lamp, matte, metal, RED, STEEL_, vec, WHITE, YELLOW } from './vet_look.ts';
import { band, plate, scrawl, shell, studs, tubes } from './vet_parts.ts';
import { CAGES, CELLAR, CHUTE, DOWN, HATCH, HOLE, SHAFT, STACK, WARD } from './vet_plan.ts';
import type { Lane } from './vet_plan.ts';

const Z = new Vector3(0, 0, 1);
/** Through the middle of the washing: the machine that has been left open. */
export const WASH = { x0: 171.8, x1: 179.2 } as const;
/** The beds one may not jump on: whoever drops down between them and the cages is thrown back up, now from this one, now from that. */
export const BEDS: readonly { at: V3; yaw: number }[] = [{ at: [126.6, 5, 38], yaw: 8 }, { at: [126.8, 5, 55], yaw: -4 }, { at: [124, 5, 71.6], yaw: -4 }];

/** `ceil: null` = no ceiling, `trap: false` = the hole in the floor stays shut (both for the Backside). */
export function ward(k: TrackKit, o: { ceil?: string | null; trap?: boolean } = {}): void {
  const R = WARD, y = -0.14;
  // the floor, with a piece that is only there for two laps
  const slab = (x0: number, x1: number, z0: number, z1: number): void => { k.box(x1 - x0, 1.9, z1 - z0, { mat: 'lino', bottom: 'abyss', at: [(x0 + x1) / 2, y - 1.9, (z0 + z1) / 2] }); };
  slab(R.x0 - 2, HOLE.x0, R.z0 - 2, R.z1 + 2); const S = SHAFT; slab(HOLE.x1, R.x1 + 2, R.z0 - 2, S.z0); slab(S.x1, R.x1 + 2, S.z0, S.z1); slab(HOLE.x0, R.x1 + 2, S.z1, R.z1 + 2); slab(HOLE.x0, HOLE.x1, HOLE.z1, S.z0); slab(HOLE.x0, S.x0, S.z0, S.z1);
  // the room behind the other door. From in here it is a box with one small window, and nobody has the key
  for (const z of [S.z0 - 0.7, S.z1 + 0.7]) k.wall([R.x0, z], [S.x1 + 1.4, z], { mat: 'slabwall', h: S.h, t: 1.6, y: -1.9 }); k.wall([S.x1 + 0.7, S.z0], [S.x1 + 0.7, S.z1], { mat: 'slabwall', h: S.h, t: 1.6, y: -1.9 }); k.box(S.x1 + 1.4 - R.x0, 1.2, S.z1 - S.z0 + 2.8, { mat: 'slabwall', at: [(S.x1 + 1.4 + R.x0) / 2, S.h - 1.9, (S.z0 + S.z1) / 2], surf: 'slick' });
  k.box(9, 4, 0.5, { ...lamp('#ff5a2a', [78, 9, S.z0 - 1.6]), solid: false }); k.deco(() => { for (let i = 0; i < 5; i++) k.box(0.5, 4.4, 0.4, { ...metal('#3a2a2a', [74.4 + i * 1.8, 8.8, S.z0 - 1.9]) }); }); plate(k, 'QUARANTINE\nDO NOT LISTEN AT THE WALL', [78, 15.6, S.z0 - 1.5], 180, [20, 4.4], { fg: RED }); slab(HOLE.x0, HOLE.x1, R.z0 - 2, HOLE.z0);
  if (o.trap === false) slab(HOLE.x0, HOLE.x1, HOLE.z0, HOLE.z1); else k.mover('trapdoor', { motion: (_t, p, q, c) => { const f = Math.max(0, c.finalT - 1.2); p.set((HOLE.x0 + HOLE.x1) / 2, y - 1.9 - Math.min(60, 22 * f * f), (HOLE.z0 + HOLE.z1) / 2); q.set(Math.sin(0.35 * Math.min(1, f)), 0, 0, Math.cos(0.35 * Math.min(1, f))); }, build: () => { k.box(HOLE.x1 - HOLE.x0 - 0.1, 1.9, HOLE.z1 - HOLE.z0 - 0.1, { mat: 'lino' }); } });
  shell(k, R, { wall: 'tiled', tint: '#dfe6ee', ceil: o.ceil, w: [{ c: 54, w: 22.4, h: 18, frame: null }], n: [{ c: 106, w: 14.8, h: 11, y: 39.8, frame: null }], s: [{ c: 108, w: 26, h: 27, y: 0, frame: null }] });
  tubes(k, [[78, R.h, 30], [78, R.h, 74], [106, R.h, 52], [138, R.h, 30], [138, R.h, 74]], 0, 18); for (const [x, z] of [[84, 24], [106, 50], [140, 40], [106, 86]]) k.light([x, 46, z], '#eef6ff', { radius: 58, intensity: 0.95 });
  // everything south of the cages is linen
  for (const [x0, x1] of [[R.x0, 91], [119.7, R.x1]]) { k.box(x1 - x0, 34, 26, { mat: 'gloss', tint: '#a8c4cf', at: [(x0 + x1) / 2, y, 101], surf: 'slick' }); k.deco(() => { const n = Math.round((x1 - x0) / 12), w = (x1 - x0) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { k.box(w - 1, 10, 0.5, { ...gloss('#c4dae2', [x0 + (i + 0.5) * w, 0.6 + j * 11, 87.8]), round: 0.3 }); k.box(0.7, 2.4, 0.7, metal('#e8d8a0', [x0 + (i + 0.5) * w + (w / 2 - 1.6), 4.6 + j * 11, 87.4])); } }); k.blocker(x1 - x0, 24, 26, { at: [(x0 + x1) / 2, 33, 101] }); }
}

/** A cage: bars, a blanket, somebody in it. Its front looks at +z. */
function cage(k: TrackKit, i: number): void { k.place('cage', { at: [0, 0, 0], solid: false, tint: [1, 0.92, 1.05][i % 3] }); }
/** `back` = one comes out of the mouth: the cushions beside it would only stand in the way. */
/** `up`: another mattress, for those who come from below (the Backside); then there are no cushions beside the mouth either. */
export function cages(k: TrackKit, up: Lane | null = null): void {
  k.prop('cage', () => k.deco(() => { k.box(11.6, 10.6, 0.3, matte('#3a4450', [0, 0, -2.9])); k.box(12, 0.9, 3.2, { ...metal('#d4dee0', [0, -0.1, -1.4]) }); k.box(12, 0.9, 3.2, { ...metal('#d4dee0', [0, 9.9, -1.4]) }); for (const s of [-1, 1]) k.box(0.9, 10, 3.2, metal('#d4dee0', [s * 5.5, 0.4, -1.45])); for (let j = 0; j < 9; j++) k.cyl(0.17, 9.4, { ...metal('#eef4f4', [-4.4 + j * 1.1, 0.7, 0]), sides: 5 }); k.box(9.6, 0.3, 0.3, metal('#eef4f4', [0, 6.4, 0.1])); k.box(8.6, 0.8, 2, { mat: 'wool', tint: '#c88aa0', at: [0, 0.8, -1.4], round: 0.3 }); k.box(3.2, 2, 0.3, matte('#fbf6e2', [3, 7.2, 0.35])); }), { shadow: false });
  const cx = STACK.pts[0].p[0]; k.box(18.4, CAGES - 1, 40, { mat: 'gloss', tint: '#56646e', at: [cx, 0, 44], surf: 'slick' }); k.box(25.3, 1.1, 41.4, { mat: 'shelf', at: [cx, CAGES - 1.2, 44] }); k.blocker(25, CAGES - 1.2, 41, { at: [cx, -0.1, 44] });
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const at: V3 = [cx + s * 12.3, 0.1 + j * 10.5, 31 + i * 13]; k.group({ at, rot: s * 90 }, () => { cage(k, i + j); k.spectator([(i - 1) * 0.8, 1.5, -1.5], 0, { pose: (['loaf', 'sit', 'sleep', 'wave'] as const)[(i * 2 + j + (s > 0 ? 1 : 0)) % 4] }); }); }
  for (let i = 0; i < 2; i++) k.group({ at: [cx - 6.2 + i * 12.4, 11, 23.4], rot: 180 }, () => { cage(k, i); k.spectator([0, 1.5, -1.5], 0, { pose: i ? 'sit' : 'loaf' }); });
  // from the cages down to the hatch: somebody's mattress
  k.road((up ?? STACK).pts.map((q) => ({ p: q.p, w: q.w })), { mat: 'mattress', thick: 0.14, step: 2 }); k.box(20, HATCH - 0.6, 13, { mat: 'gloss', tint: '#56646e', at: [cx, -0.1, 71.2], surf: 'slick' }); k.group({ at: [cx, HATCH - 0.4, 64.6] }, () => k.wedge(17, CAGES - HATCH + (up ? 0.75 : 0), 19.6, { mat: 'gloss', tint: '#8f9fb0', at: [0, -0.55, 9.4], rot: 180, h0: up ? 0.5 : 0, surf: 'slick' }));
  k.box(29, 1.1, 10.8, { mat: 'shelf', at: [cx, HATCH - 1.15, 82.8] }); k.box(28, HATCH - 1.2, 10.4, { mat: 'gloss', tint: '#56646e', at: [cx, -0.1, 82.8], surf: 'slick' });
  k.box(27.9, HATCH - 1.25, 13, { mat: 'gloss', tint: '#56646e', at: [cx, -0.1, 71.1], surf: 'slick' });
  // it is wider at the end, and whoever has ended up on the floor finds a post on either side
  for (const s of [-1, 1]) { k.box(8, HATCH - 1.1, 6.4, { mat: 'gloss', tint: '#56646e', at: [cx + s * 18.4, -0.1, 84.9], surf: 'slick' }); k.box(8.4, 1.1, 7, { mat: 'shelf', at: [cx + s * 18.75, HATCH - 1.15, 84.6] }); k.box(8, HATCH - 0.4, 0.7, { mat: 'sisal', at: [cx + s * 18.4, -0.1, 81.4] }); }
  // and nobody who comes from the beds runs into the wall beside the mouth: a cushion on either side leads in
  if (!up) for (const s of [-1, 1]) k.extrude([[s * 8.9, -88.1], [s * 23, -83.2], [s * 23, -88.1]], 11, { mat: 'gloss', tint: '#d4e6ea', at: [cx, HATCH + 5.4, 0], rot: [-90, 0, 0], surf: 'slick' });
  // the beds: a frame, a mattress, and a sign that has never helped
  for (const [i, { at: [bx, by, bz], yaw }] of BEDS.entries()) k.group({ at: [bx, 0, bz], rot: yaw }, () => { const w = i === 2 ? 18 : 14.4; k.box(w, 3.4, 15.6, { mat: 'mattress', at: [0, by - 3.4, 0], round: 1, surf: { type: 'bounce', power: 41, foot: 'cloth' } }); k.box(w + 0.6, 0.8, 16, { ...metal(STEEL_, [0, 1.2, 0]), surf: 'slick' }); for (const s of [-1, 1]) for (const f of [-1, 1]) k.cyl(0.5, 1.4, { ...metal(STEEL_, [s * 6.4, -0.1, f * 7]), sides: 8 }); if (!i) k.wedge(13.6, by - 0.7, 8, { mat: 'mattress', at: [0, -0.14, -11.6], h0: 0.1, surf: 'road' }); });
  plate(k, 'NO JUMPING\nON THE BEDS', [WARD.x1 - 0.15, 16, 60], -90, [18, 7], { fg: RED }); plate(k, 'PATIENTS', [cx, 37.2, WARD.z0 + 0.15], 0, [16, 3.2], { fg: WHITE, bg: BOTTLE }); plate(k, 'LAUNDRY\n(and cats)', [cx, 40, WARD.z1 - 0.15], 180, [16, 6], { fg: WHITE, bg: BOTTLE });
  for (let i = 0; i < 3; i++) hospitalBed(k, [156 + (i % 2) * 5, 0, 16 + i * 26], i === 1 ? 84 : 96, ['#8fb8d8', '#d8a8b8', '#a8d0b0'][i]);
  hospitalBed(k, [70, 0, 80], 92, '#c8b0d8'); plate(k, 'SHE DOES THIS BEFORE BREAKFAST', [WARD.x0 + 0.15, 27, 80], 90, [22, 3], { fg: INK, bg: '#e8dcf0', font: 'hand' });
}
export function hospitalBed(k: TrackKit, at: V3, rot: number, blanket: Hex): void {
  k.group({ at, rot }, () => { k.box(9, 1, 19, { ...metal(STEEL_, [0, 3.2, 0]) }); k.box(8.4, 1.6, 18, { mat: 'wool', tint: '#f6f4ec', at: [0, 4.1, 0], round: 0.5 }); k.box(8.8, 1.2, 10, { mat: 'wool', tint: blanket, at: [0, 5, 3.6], round: 0.4 }); k.box(6, 1.5, 4, { mat: 'wool', tint: '#ffffff', at: [0, 5.4, -6.4], round: 0.6 }); for (const [z, h] of [[-9.6, 9], [9.6, 7]]) { k.box(9.4, 0.7, 0.7, metal('#eef4f4', [0, h - 0.7, z])); for (const s of [-1, 0, 1]) k.box(0.6, h, 0.6, metal('#eef4f4', [s * 4.3, -0.1, z])); } });
}

/** Down with the washing. One can run all the way round in there; the sheets that hang from the walls cannot. */
export function chute(k: TrackKit, along: V3[] = CHUTE, foot?: Footing): Pipe {
  const P = F.pipe(k, { along, r: 10, mat: 'chute', sides: 26, surf: foot && { type: 'slick', foot: 'metal' }, box: [[93.4, CELLAR - 1, 89], [140, 40, 158]], power: 1 }); if (foot) footing(k, P, foot); const wide = foot ? 0.6 : 0; // where one comes out, no rim to stumble over
  k.torus(10.4, 1.1, { mat: 'gloss', tint: YELLOW, at: [along[0][0], along[0][1], 87.9], rot: [90, 0, 0], seg: 32, sides: 8, solid: false });
  k.extrude([[-15, HATCH - 1], [15, HATCH - 1], [15, WARD.h], [-15, WARD.h]], 0.8, { mat: 'tiled', tint: '#dfe6ee', at: [along[0][0], 0, 88], surf: 'slick', holes: [Array.from({ length: 24 }, (_, i): [number, number] => { const a = (-i / 24) * Math.PI * 2; return [Math.sin(a) * (9.9 + wide), Math.max(HATCH + 0.02, along[0][1] + Math.cos(a) * (9.85 + wide))]; })] });
  // somebody's socks
  const things: [number, number, Hex, number][] = [[26, 120, '#ff7f96', 2.2], [31, -100, '#6fd0e8', 2.4], [40, 160, '#ffd23f', 2.1], [46, 70, '#f4f0e4', 2.6], [52, -150, '#9a7ae0', 2.2], [60, 110, '#7ad6a0', 2.4], [66, -80, '#ff9a4a', 2.2]];
  for (const [s, deg, c, r] of things) { const q = P.at(s, deg); k.group({ at: q.at, rot: q.rot }, () => { k.ball(1, { mat: 'wool', tint: c, scale: [r, r * 0.55, r * 1.4], seg: 12, solid: false }); k.ball(1, { mat: 'wool', tint: c, scale: [r * 0.6, r * 0.5, r * 0.8], at: [r * 0.7, r * 0.4, r * 1.1], seg: 10, solid: false }); }); }
  for (const s of [14, 34, 54, 72]) { const q = P.at(s, 180, 1); k.light(q.at, s < 40 ? '#f4ffe8' : '#ff7a3a', { radius: 22, intensity: 1.2 }); const e = P.at(s, 180); k.group({ at: e.at, rot: e.rot }, () => k.torus(1.6, 0.4, { ...lamp(s < 40 ? '#f8ffe8' : '#ff8a4a', [0, 0.1, 0]), seg: 14, sides: 6, solid: false })); }
  return P;
}

// ----------------------------------------------------------------------------------------------- the cellar

export function cellar(k: TrackKit): void {
  const y = CELLAR, x0 = 142, x1 = 214, z0 = 126, z1 = 212, h = -y - 2.2, tall = 26; // under the laundry it goes up into the building
  k.box(x1 - x0 + 20, 2, z1 - z0 + 4, { mat: 'under', at: [(x0 + x1) / 2 - 8, y - 2.14, (z0 + z1) / 2] });
  k.wall([148, z0], [x1, z0], { mat: 'rust', h: tall, t: 2, y }); k.wall([x1, z0], [x1, 160], { mat: 'rust', h: tall, t: 2, y }); k.wall([x1, 160], [x1, z1], { mat: 'rust', h, t: 2, y }); k.box(x1 - 146, 1.4, 35, { mat: 'rust', at: [(x1 + 148) / 2, y + tall, 143] }); k.wall([148, 160.6], [x1, 160.6], { mat: 'rust', h: tall - h, t: 1.4, y: y + h }); k.wall([x0 - 8, z1], [x1, z1], { mat: 'rust', h, t: 2, y }); k.wall([152, 157.6], [152, 186.4], { mat: 'rust', h: h - 0.1, t: 2, y });
  k.extrude([[-17, 0], [17, 0], [17, tall], [-17, tall]], 1.4, { mat: 'rust', at: [157, y, 143], rot: 90, holes: [Array.from({ length: 25 }, (_, i): [number, number] => { const a = (-i / 24) * Math.PI * 2; return [-3 + Math.sin(a) * 9.9, Math.max(0.05, 10 + Math.cos(a) * 9.9)]; }).slice(0, 24)] }); k.torus(10.3, 0.9, { mat: 'gloss', tint: YELLOW, at: [158.2, y + 10, 146], rot: [90, 90, 0], seg: 30, sides: 7, solid: false }); k.wall([152, 157.6], [140, 157.6], { mat: 'rust', h: h - 0.1, t: 2, y });
  band(k, DOWN, 'slab', 0, DOWN.marks.get('ramp')!, { thick: 0.2 }); studs(k, DOWN, { every: 9, off: 11.3, from: 0.02, to: 0.86, lift: -0.1, free: [[175.5, y, 157.5], [175.5, y, 186.5]] });
  // in the middle of the bend: the washing. It has been going round since 1973
  const W = WASH, at = (x: number, w: number): void => { k.box(w, h, 26.8, { mat: 'rust', at: [x, y, 172] }); }; at((152.4 + W.x0) / 2, W.x0 - 152.4); k.box(W.x1 - W.x0 + 0.2, h - 11, 23.4, { mat: 'rust', at: [(W.x0 + W.x1) / 2, y + 11, 172] });
  k.extrude(Array.from({ length: 13 }, (_, i): [number, number] => { const t = (-1 + i / 6) * Math.asin(10.8 / 14.3); return [170 + 14.3 * Math.cos(t), 14.3 * Math.sin(t)]; }), h, { mat: 'rust', at: [0, y + h / 2, 172], rot: [-90, 0, 0], id: 0.6 }); for (const s of [-1, 1]) k.extrude([[183.72, s * 4.02], [181.5, s * 12.1], [W.x1 + 0.05, s * 12.1], [W.x1 + 0.05, s * 9.4]], h, { mat: 'rust', at: [0, y + h / 2, 172], rot: [-90, 0, 0], id: 0.6 }); // as far out as the machine's front, or whoever hugs the bend is caught behind it
  // one of the machines has been left open, and it goes right through
  for (const s of [-1, 1]) { const z = 172 + s * 12.6; k.extrude([[-6, 0], [6, 0], [6, 13], [-6, 13]], 1.6, { mat: 'gloss', tint: '#e8dcc0', at: [(W.x0 + W.x1) / 2, y - 0.16, z + s * 0.2], holes: [[[-3.6, 0.04], [3.6, 0.04], [3.6, 8], [2.4, 10], [0, 10.7], [-2.4, 10], [-3.6, 8]]], surf: 'slick' }); k.torus(5.4, 0.9, { ...metal('#ffcf7a', [(W.x0 + W.x1) / 2, y + 4.5, z + s * 1.4]), rot: [90, 0, 0], seg: 26, sides: 7, solid: false }); }
  k.mover('drum', { solid: false, castShadow: false, motion: (t, p, q) => { p.set((W.x0 + W.x1) / 2, y + 4.6, 172); q.setFromAxisAngle(Z, t * 3.1); }, build: () => { k.cyl(5.9, 17, { mat: 'drum', at: [0, 0, -8.5], rot: [90, 0, 0], sides: 20, open: true }); } }); k.box(W.x1 - W.x0, 0.24, 26, { mat: 'suds2', at: [(W.x0 + W.x1) / 2, y - 0.12, 172] }); k.light([(W.x0 + W.x1) / 2, y + 7, 172], '#8fe0ff', { radius: 18, intensity: 1.4 });
  k.prop('washer', () => { k.box(12.4, 13, 3, { mat: 'gloss', tint: '#d8d2c4', at: [0, 0, 0], round: 0.6 }); k.deco(() => { k.torus(4.1, 0.8, { ...metal('#eef4f4', [0, 6, 1.7]), rot: [90, 0, 0], seg: 24, sides: 8 }); k.cyl(3.6, 0.3, { mat: 'porthole', at: [0, 6, 1.5], rot: [90, 0, 0], sides: 24 }); k.box(10.4, 1.5, 0.3, matte('#5a4a4c', [0, 11, 1.6])); for (let i = 0; i < 3; i++) k.ball(0.45, { ...lamp([RED, AMBER, '#7dff9a'][i], [2 + i * 1.3, 11.8, 1.8]), seg: 7 }); }); });
  for (const x of [158.6, 165.6]) { k.place('washer', { at: [x, y - 0.15, 157.5], rot: 180, scale: [0.56, 0.9, 1] }); k.place('washer', { at: [x, y - 0.15, 186.5], scale: [0.56, 0.9, 1] }); }
  // the wall of letters: somebody would like to say something, and it takes a while
  k.box(0.6, 12.4, 46, { mat: 'letters', at: [x1 - 1.2, y + 1.4, 169], solid: false });
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((c, i) => { const row = Math.floor(i / 9), col = i % 9; k.sign({ at: [x1 - 1.56, y + 10.4 - row * 3.8, 148 + 21 - 19 + col * 4.75], rot: -90, size: [2.6, 2.6], text: c, fg: '#1a1014', font: 'brush' }); });
  // the fan in the wall, with the light behind it
  k.box(0.8, 13, 13, { ...lamp('#ff5a2a', [164, y + 1, z1 - 1.3], { rot: 90 }), solid: false }); k.torus(6.4, 0.9, { ...metal('#8a5a44', [164, y + 7.4, z1 - 1.8]), rot: [90, 0, 0], seg: 26, sides: 7, solid: false }); k.mover('cellarfan', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(164, y + 7.4, z1 - 2.2); const a = t * 1.7; q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => blades(k, 6, 5) }); k.light([164, y + 7, z1 - 8], '#ff6a2a', { radius: 26, intensity: 1.5, flicker: 'pulse' });
  // the boiler, which has a cold
  k.extrude([[214, -126], [184, -126], ...Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 12) * Math.PI * 0.5, r = 29.6 - 7.1 * Math.sin(2 * a); return [184 + r * Math.sin(a), r * Math.cos(a) - 156.6]; })], tall, { mat: 'rust', at: [0, y + tall / 2, 0], rot: [-90, 0, 0] }); // the corner is cut off, for those who come out of the chute too fast: any deeper, and they count as lost
  k.group({ at: [202.7, y, 137.9] }, () => { k.cyl(6.6, 12, { ...metal('#b86a4a', [0, 0.4, 0]), sides: 22, solid: false }); k.ball(6.6, { ...metal('#b86a4a', [0, 12.4, 0]), part: 0.5, squash: 0.4, seg: 20, solid: false }); k.deco(() => { for (const yy of [3, 9.6]) k.torus(6.7, 0.35, { ...metal('#6a3a30', [0, yy, 0]), seg: 24, sides: 6 }); for (const s of [-1, 1]) k.ball(1.15, { ...lamp('#ffd84a', [-4.2 + s * 2.1 * 0.7, 9, 4.6 + s * 2.1 * 0.7]), seg: 12 }); k.box(4.6, 1.8, 1, { ...lamp(BLOOD_ORANGE, [-4.6, 4.6, 4.6]), rot: -45, round: 0.5 }); k.tube([[0, 13, 0], [-3, 14.2, 3], [-12, 14, 4], [-30, 14, 3]], 1.2, { ...metal('#8a5a44'), sides: 9 }); }); }); k.light([193, y + 8, 146], '#ff9a4a', { radius: 24, intensity: 1.4, flicker: 'candle' });
  k.light([170, y + 11, 148], '#ff7a3a', { radius: 24, intensity: 1 }); k.light([206, y + 10, 172], '#ffb46a', { radius: 24, intensity: 1.1 });
  for (const [x, z] of [[164, 149], [190, 150], [200, 176], [186, 200]]) k.deco(() => { k.cyl(0.1, 3, { ...matte(DARK, [x, -5.4, z]), sides: 4 }); k.ball(0.8, { ...lamp('#ffcf7a', [x, -5.9, z]), seg: 9 }); });
  scrawl(k, 'THIS CELLAR IS NOT ON THE PLAN', [x0 + 46, y + 12.6, z0 + 1.1], 0, [34, 2.6], '#ffb46a', 'brush');
  lair(k); lost(k);
}
export function blades(k: TrackKit, r: number, n: number): void { k.deco(() => { k.ball(r * 0.2, { ...metal('#7a4a3a'), seg: 12 }); for (let i = 0; i < n; i++) k.group({ rot: [0, 0, (i * 360) / n] }, () => k.box(r * 0.42, r * 0.84, 0.4, { ...metal('#6a3e34', [r * 0.08, r * 0.12, 0]), rot: [0, 24, 6] })); }); }
/** Where he lives. An armchair, a lamp, and forty-one toy mice. */
function lair(k: TrackKit): void {
  const y = CELLAR; k.group({ at: [201, y, 205], rot: -132 }, () => { H.armchair(k, [0, 0, 0], { color: '#8a3a44', cloth: 'plaid' }); H.floorLamp(k, [-9, 0, 0], { color: '#ffcf7a', light: false }); H.toyMouse(k, [6.6, 0, 3], { rot: 30 }); H.toyMouse(k, [8, 0, 0], { rot: 200 }); H.toyMouse(k, [7, 1.1, 1.4], { rot: 80 }); });
  k.light([197, y + 11, 201], '#ffcf8a', { radius: 19, intensity: 1.3 }); plate(k, 'HOME SWEET HOME', [203, y + 11, 210.9], 180, [13, 3], { fg: '#7a2a2a', bg: '#f4e2c0', font: 'hand' });
}
/** What was left in the waiting room over the years, and is not asked for: a striped jumper, a glove with four brushes, a mask for an ice sport, clippers with a pull cord, a puzzle cube. */
function lost(k: TrackKit): void {
  k.group({ at: [182, CELLAR, 209.6], rot: 180, scale: 0.85 }, () => {
    k.box(24, 0.8, 4.4, { mat: 'planks', tint: '#b08a5a', at: [0, 5.6, 0], solid: false }); for (const s of [-1, 1]) k.box(0.9, 6, 4, { mat: 'planks', tint: '#8a6a44', at: [s * 11, 0, 0], solid: false }); plate(k, 'LOST PROPERTY\n(please. somebody.)', [0, 12.4, -1.2], 0, [14, 3.6], { fg: INK, bg: '#ffe08a', font: 'hand' }); k.light([0, 11, 6], '#ffd0a0', { radius: 17, intensity: 1.1 });
    k.deco(() => {
      for (let i = 0; i < 6; i++) { const c = i % 2 ? '#3f7a4a' : '#e0b040', w = 3.4 - 0.12 * i; k.box(w, 0.62, 1.7, { ...matte(c, [-8.4, 6.4 + i * 0.6, 0]), round: 0.2 }); if (i > 2) for (const s of [-1, 1]) k.box(1.1, 0.6, 1.4, { ...matte(c, [-8.4 + s * (2.1 + (5 - i) * 0.28), 6.4 + i * 0.6, 0]), round: 0.2 }); }
      k.box(1.9, 1.5, 0.9, { ...matte('#7a4a34', [-3.4, 6.4, 0]), round: 0.3 }); for (let i = 0; i < 4; i++) { k.cyl(0.17, 1.9, { ...metal(STEEL_, [-4.1 + i * 0.47, 7.8, 0]), sides: 6 }); k.box(0.42, 1, 0.8, { ...matte(WHITE, [-4.1 + i * 0.47, 8.7, 0.2]) }); }
      k.group({ at: [0.8, 8.3, 0.2], rot: [-12, 0, 0] }, () => { k.ball(1.7, { ...gloss('#f4ecd8', [0, 0, 0]), scale: [0.92, 1.1, 0.4], seg: 18 }); for (const s of [-1, 1]) { k.cone(0.55, 1.1, { ...gloss('#f4ecd8', [s * 0.95, 1.35, 0]), sides: 4 }); k.ball(0.36, { ...matte(INK, [s * 0.6, 0.25, 0.6]), scale: [1, 0.8, 0.4], seg: 10 }); for (let i = 0; i < 3; i++) k.ball(0.11, { ...matte(INK, [s * (0.3 + 0.32 * i), -0.7 - 0.14 * (i % 2), 0.55]), seg: 6 }); } k.box(0.24, 0.9, 0.12, { ...gloss(RED, [0, 0.75, 0.62]) }); });
      k.box(3.2, 1.8, 1.7, { ...gloss('#ff8a2a', [5, 6.4, 0]), round: 0.3 }); k.box(2.6, 0.7, 0.4, { ...metal('#dfe8ea', [7.6, 6.9, 0]) }); for (let i = 0; i < 6; i++) k.cone(0.2, 0.5, { ...metal('#dfe8ea', [6.6 + i * 0.42, 7.5, 0]), sides: 4 }); k.torus(0.45, 0.1, { ...matte(INK, [3.6, 8.5, 0.4]), rot: [90, 0, 0], seg: 10, sides: 5 });
      k.box(1.5, 1.5, 1.5, { ...metal('#ffd46a', [10.2, 6.4, 0]), rot: 24 }); k.torus(0.42, 0.07, { ...matte('#6a3a1a', [10.5, 7.2, 0.72]), rot: [90, 0, 24], seg: 12, sides: 4 });
    });
  });
}
/** Materials only this part needs. */
export function belowPaints(k: TrackKit): void {
  k.mat('mattress', { color: '#ffffff', scale: 1, foot: 'cloth', glsl: `vec2 q = wpos.xz*.32; float st = smoothstep(.03, .0, abs(fract(q.x) - .5) - .16), bt = smoothstep(.13, .10, length((fract(q*.5) - .5)*2.)); vec3 c = mix(${vec('#ece4cc')}, ${vec('#7fa8c8')}, st*.75); c *= .86 + .18*smoothstep(.0, .22, abs(fract(q.y*.5) - .5)); c = mix(c, ${vec('#4f7698')}, bt*.7); float a = abs(uv.x), w = fwidth(uv.x) + .02; albedo *= c; emissive += albedo*mix(vec3(.13), vec3(.30,.14,.08), uWear.x); albedo = mix(albedo, albedo*${vec('#e09a70')}, uWear.x*.8);` });
  k.mat('chute', { color: '#c8d6da', scale: 1, spec: 0.6, foot: 'metal', surf: 'sticky', glsl: `vec2 q = vec2(uv.x*.2, uv.y/7.); float seam = smoothstep(.03, .0, abs(fract(q.y) - .5) - .012), rv = smoothstep(.16, .10, length(vec2(fract(uv.x*.5) - .5, (fract(q.y) - .56)*7.))); float dn = smoothstep(18., -14., wpos.y); vec3 c = mix(${vec('#dce8ea')}, ${vec('#c06a44')}, dn); c *= .84 + .24*noise(vec2(uv.x*1.3, uv.y*.12)); c = mix(c, c*.45, seam); c = mix(c, c*1.3, rv*.6); float ch = abs(fract(uv.y/14. - time*.9) - .5); float bottom = 1.; c = mix(c, ${vec('#fff0b0')}, .30*smoothstep(.10, .06, ch)*bottom); albedo = c; emissive = c*mix(.22, .30, dn) + ${vec('#ffcf6a')}*.10*smoothstep(.10, .06, ch);` });
  k.mat('drum', { color: '#ffffff', double: true, ink: 0, glsl: `float h = smoothstep(.30, .22, length(fract(vec2(uv.x*.62, uv.y*.62)) - .5)); albedo = mix(${vec('#cfe0e6')}, ${vec('#3a5a70')}, h); emissive = albedo*.34; float sock = step(.62, noise(vec2(uv.x*.22, uv.y*.16) + 7.)); albedo = mix(albedo, mix(${vec('#ff7f96')}, ${vec('#ffd23f')}, step(.5, noise(vec2(uv.y*.2, 3.)))), sock*.8); emissive = mix(emissive, albedo*.4, sock);` });
  k.mat('suds2', { color: '#d8f4ff', surf: { type: 'puddle', foot: 'water' }, foot: 'water', glsl: `float n = noise(wpos.xz*.7 + time*.4); albedo = mix(${vec('#8fd0ea')}, ${vec('#ffffff')}, smoothstep(.45, .7, n)); emissive = albedo*.3;` });
  k.mat('under', { color: '#ffffff', foot: 'metal', surf: { type: 'rough', foot: 'metal' }, glsl: `float gx = abs(fract(wpos.x*.31) - .5), gz = abs(fract(wpos.z*.31) - .5), gw = fwidth(wpos.x)*.31 + .002, m = 1. - smoothstep(.09, .09 + gw, min(gx, gz)); vec3 low = mix(${vec('#1a0709')}, ${vec('#a8301a')}, .7*smoothstep(.4, .95, noise(wpos.xz*.06 + vec2(time*.09, -time*.05)))); albedo *= mix(low, ${vec('#7a4636')}, m); emissive += low*.7*(1. - m);` });
  k.mat('porthole', { color: '#ffffff', shade: 'glow', emissive: 0.6, ink: 0.6, glsl: `vec2 q = vec2(abs(n.x) > abs(n.z) ? wpos.z : wpos.x, wpos.y + 11.); vec2 id = vec2(floor(q.x/6.6), 0.); float t = time*(2.1 + hash21(id)); q.x = mod(q.x + 100., 13.2) - 6.6; float r = length(q), a = atan(q.y, q.x) + t; float s = noise(vec2(a*1.3 + 9.*hash21(id), r*.8)); vec3 c = mix(${vec('#3a6a8a')}, ${vec('#ff8a9a')}, smoothstep(.4, .6, s)); c = mix(c, ${vec('#ffd84a')}, smoothstep(.62, .7, noise(vec2(a*2., r + 5.)))); albedo = c; emissive = c*.55;` });
  // f, e, e, d, m, e. Then a pause, and once more, in case nobody was looking
  k.mat('letters', { color: '#ffffff', foot: 'paper', glsl: `float u = wpos.z - 150., v = wpos.y + 6.6; vec2 g = vec2(u/4.75 + .5, -v/3.8 + .5), id = floor(g), f = fract(g) - .5; float i = id.x + id.y*9., st = mod(floor(time*1.25), 9.); float want = st < 1. ? 5. : st < 3. ? 4. : st < 4. ? 3. : st < 5. ? 12. : st < 6. ? 4. : -1.; vec3 paper = ${vec('#c8a878')}*(.72 + .3*noise(vec2(u*.5, v*.7))); vec2 b = f*vec2(4.75, 3.8) - vec2(0., -1.45); float wire = smoothstep(.10, .04, abs(f.y*3.8 + 1.75 + .22*cos(f.x*6.28))), lampOn = step(abs(i - want), .5)*step(.12, fract(time*1.25))*step(id.y, 2.), l = length(b*vec2(1., 1.)); vec3 hue = mix(${vec('#ff5a5a')}, mix(${vec('#ffd84a')}, ${vec('#6fd0ff')}, step(.66, hash21(id + 4.))), step(.33, hash21(id + 4.))); albedo = mix(paper, vec3(.03), wire); albedo = mix(albedo, hue, smoothstep(.5, .42, l)); emissive = paper*.12 + hue*(.18*smoothstep(.5, .42, l) + lampOn*(2.6*smoothstep(.55, .40, l) + .9*exp(-l*1.1)));` });
}
