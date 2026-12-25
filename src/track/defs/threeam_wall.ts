// 3:00 AM, the wallpaper run. The floor behind the first corner is gone; nobody has told the wall beside it. From the corner into the hallway without a floor.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import { N, PAW, c3 } from './threeam_look.ts';
import { facing, line, node } from './threeam_plan.ts';

type P2 = [number, number];
/** Where its paper is, from the edge of the kitchen to the left doorpost of the hallway: [z, x]. */
const PAPER: P2[] = [[-19.5, 116.2], [-6, 117.4], [16, 119.6], [26, 120.6], [42.4, 121.7]];
/** Its skirting board climbs with the road: [z, y]. */
const FOOT: P2[] = [[-19.5, 0.2], [-12.8, 0.55], [1.5, 1.35], [15.5, 2.1], [24.6, 3.6], [44, 4.05]];
const Z0 = PAPER[0][0], Z1 = PAPER[PAPER.length - 1][0];
/** The rope: from, to, above the skirting board. Above it a line of light, then paper, then where it was torn off. */
const ROPE: P2 = [0.7, 6.9], TOP = 12.6;
/** Who sits up there: it is flat enough in these places. */
const SEATS = [-9, 7, 21];
const foot = (z: number): number => line(FOOT, z), paper = (z: number): number => line(PAPER, z);
const torn = (z: number): number => { const s = Math.sin(z * 12.9898) * 43758.5453; return SEATS.some((q) => Math.abs(q - z) < 2) ? 0 : (s - Math.floor(s)) * 1.9 - 0.3; };
/** A place on the wall: `y` above its skirting board, `d` in front of it. */
const onWall = (z: number, y: number, d = 0): V3 => [paper(z) - d, foot(z) + y, z];

export function wallpaper(k: TrackKit): void {
  // rope, with the tracks of everybody who has found out before. A light runs along it: this way
  k.mat('nightrope', { tex: 'sisal', color: '#ffcf86', color2: '#b8763a', scale: 3, surf: 'scratch', glsl: `float z = wpos.z, y = uv.y*3. - ${((ROPE[1] - ROPE[0]) / 2).toFixed(2)}, i = floor(z/4.6); vec2 q = vec2(y + (mod(i, 2.)*2. - 1.)*1.15, (fract(z/4.6) - .5)*4.6)/9.5;
    float w = fwidth(y)/9.5 + .004, paw = smoothstep(w, -w, ${PAW('q')}), hem = smoothstep(2.72, 2.82, abs(y)), run = pow(fract(z/26. - time*1.1), 6.);
    albedo = mix(albedo, ${c3('#6a1a78')}, paw*.92); albedo = mix(albedo, ${c3(N.pink)}, hem); emissive += albedo*(vec3(.62,.42,.20)*(1. - hem) + vec3(.5)*hem)*(.75 + 1.5*run);` });
  k.mat('curl', { tex: 'wallpaper', color: '#6d4fc0', color2: '#55389f', color3: '#ff6fb4', scale: 11, double: true });
  const R = k.curve(Array.from({ length: 22 }, (_, i) => { const z = Z0 + ((Z1 - Z0) * i) / 21; return { p: [paper(z), 0, z] as V3 }; }), { step: 1.5 }), F = R.frames, sheet = (from: (f: Frame) => P2, to: (f: Frame) => P2, only = F): G.Shape => G.sweep(only, (f) => [from(f), to(f)], { smooth: false });
  const at = (x: number, y: number | ((z: number) => number)) => (f: Frame): P2 => [x, foot(f.pos.z) + (typeof y === 'number' ? y : y(f.pos.z))], top = (z: number): number => TOP + torn(z), T = 1.2;
  k.add(sheet(at(0, ROPE[1]), at(0, ROPE[0])), { mat: 'nightrope', uvRot: 90, id: 0.61 }); k.add(sheet(at(0, ROPE[0]), at(0, -1.8)), { mat: 'hallpanel', uvRot: 90, id: 0.62 }); k.add(sheet(at(0.06, ROPE[1] + 0.5), at(0.06, ROPE[1])), { mat: 'glowMint', surf: 'road' });
  k.add(sheet(at(0, top), at(0, ROPE[1])), { mat: 'hallwall', world: true, id: 0.5 }); k.add(sheet(at(-T, top), at(0, top)), { mat: 'trim', id: 0.63 }); k.add(sheet(at(-T, -1.8), at(-T, top)), { mat: 'lath', uvRot: 90, surf: 'slick', id: 0.56 }); k.add(sheet(at(0, -1.8), at(-T, -1.8)), { mat: 'lath', surf: 'slick', id: 0.56 });
  k.add(sheet(at(0, (z) => TOP + 7 - (z < 0 ? 3 : 0)), at(0, top)), { mat: '', only: 'collision', surf: 'slick' }); // behind it there is nothing, and nobody shall find out by climbing
  // whoever slips off comes down on a floorboard that is still nailed to it, and is back on the road
  const board = F.filter((f) => f.pos.z > -12.8 && f.pos.z < 25); k.add(G.sweep(board, (f) => { const y = foot(f.pos.z); return [[0, y], [3.1, y], [3.1, y - 0.7], [0, y - 0.7]]; }, { smooth: false }), { mat: 'nightwood', uvRot: 90, id: 0.64 });
  for (const f of [board[0], board[board.length - 1]]) k.box(3.1, 0.68, 0.2, { mat: 'nightwood', at: [f.pos.x - 1.55, foot(f.pos.z) - 0.7, f.pos.z], id: 0.64, solid: false });
  k.deco(() => {
    // the near end, where it was torn off the kitchen: a stud, laths, and a frame of light round the way in
    const x = paper(Z0), y = foot(Z0); k.box(T + 0.5, TOP + 1.5, 0.7, { mat: 'nightwood', at: [x + 0.55, y - 1.8, Z0 - 0.2] }); k.box(0.45, ROPE[1] - ROPE[0] + 0.9, 0.5, { mat: 'glowGold', at: [x - 0.2, y + ROPE[0] - 0.2, Z0 - 0.45] }); for (let i = 0; i < 6; i++) k.box(0.3, 0.5, 1.6 + ((i * 5) % 4) * 0.7, { mat: 'lath', at: [x + 0.8, y + 0.2 + i * 2.05, Z0 - 0.9], rot: [((i * 7) % 5) * 4 - 8, ((i * 3) % 5) * 5 - 10, 0] });
    for (const [z, l, a] of [[-15, 5.4, 26], [12, 4.2, 18], [35, 5, 22]] as const) { const p = onWall(z, TOP - 0.4, 0.05); k.cloth([p[0], p[1], z - 1.5], [p[0], p[1], z + 1.5], [p[0] - Math.sin(a * 0.0175) * l - 0.6, p[1] - l, z + 1.1], [p[0] - Math.sin(a * 0.0175) * l, p[1] - l, z - 1.2], { mat: 'curl', wave: 0.25, folds: 1.5, seg: 6 }); }
    // the ancestors watch who runs across their wall
    for (const [i, z] of [-2.5, 14, 29].entries()) k.place('hall-portrait', { at: onWall(z, 10), rot: facing([-1, 0, 0.09], [0, 1, 0]), scale: 0.72, tint: ['#ff9a4a', '#cfc4e8', '#fff1de'][i], solid: false });
    k.tube([[119.4, 12, -20.8], [119.4, 15.2, -20.8]], 0.12, { mat: 'p-home-metal', tint: '#cdbcff', sides: 5 }); k.tube([[126.4, 12, -20.8], [126.4, 15.2, -20.8]], 0.12, { mat: 'p-home-metal', tint: '#cdbcff', sides: 5 }); k.box(10.6, 6.4, 0.4, { mat: 'p-home-gloss', tint: '#ffd64a', at: [122.9, 5.8, -20.8], rot: [0, 0, -2], round: 0.15 });
  });
  k.sign({ at: [122.9, 10.35, -21.05], rot: [0, 180, 2], size: [9.4, 2.6], text: 'FLOOR: CLOSED', fg: '#d0123c', font: 'display' }); k.sign({ at: [122.9, 7.6, -21.05], rot: [0, 180, 2], size: [9.4, 2.9], text: 'WALL: OPEN', fg: '#0f7a4a', font: 'display' });
  // paws up to it, and what they were running on
  for (const [i, [x, z, a]] of ([[104.9, -41.5, 26], [106.9, -38.4, 28], [107.7, -34.8, 27]] as [number, number, number][]).entries()) k.sign({ at: [x + (i % 2 ? 0.5 : -0.2), 0.16, z], rot: [-90, 180 + a, 0], size: [2.9, 2.9], icon: 'paw', fg: '#ffe27a', glow: 0.15 });
  k.boostPad([110.7, 0.1, -29.4], 24, { w: 4.6, power: 1.7 }); k.kibble([onWall(-8, 4.6, 1.1), onWall(8, 4.8, 1.1), onWall(30, 5, 1.1)], 5, 0); for (const z of SEATS) k.spectator([paper(z) + 0.55, foot(z) + TOP, z], -90, { pose: z === 7 ? 'wave' : 'sit' });
}

/** Leap at the end of the kitchen floor, run, kick off, and land in the middle of the carpet inside. */
export const wallWay = (): RouteNode[] => [node([106.6, 0, -38], 4), node([110.6, 0, -30], 3), node([113, 0, -24.4], 3, { jump: 'hold' }), ...[-10, 2, 14, 25].map((z) => node(onWall(z, 3.1, 0.6), 2, { wall: 'L' })), node(onWall(33.5, 3.4, 0.6), 2, { wall: 'L', jump: 'hold' }), node([112, 5.7, 60], 5)];
