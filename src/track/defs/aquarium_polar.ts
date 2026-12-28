// MIDNIGHT AQUARIUM: the penguins' hall. A painted polar night, a village on the slopes, and everybody who ended up at the wrong pole.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { C, bone, flat, lamp, shine } from './aquarium_look.ts';
import { HALL, POLAR, STAFF } from './aquarium_halls.ts';
import { chick, penguin, turn } from './aquarium_life.ts';
import { round } from './aquarium_fish.ts';
import { CHUTE, LANE } from './aquarium_plan.ts';

const RAD = Math.PI / 180, ORANGE: Hex = '#ff9b3d', DARK: Hex = '#1c2544';
type P2 = [number, number];
const ss = (x: number): number => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** The staff's path to the herring: dug through the snow, never to be snowed in. */
const DUG: P2[] = [[-23, -60], [-21, -72], [-14, -84], ...STAFF.slice(0, 3).map((q): P2 => [q.p[0], q.p[2]])];
const away = (x: number, z: number): number => { let d = 1e9; for (let i = 1; i < DUG.length; i++) { const [a, b] = [DUG[i - 1], DUG[i]], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); d = Math.min(d, Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t)); } return d; };
/** How deep the snow lies: nothing under the slide, slopes up to the walls. */
const snowY = (x: number, z: number): number => { const r = Math.hypot(Math.min(0, x - 40), Math.min(0, z + 78)), u = ss((away(x, z) - 6.5) / 8); return -0.6 + u * (4.6 * ss((r - 53) / 7) + 11 * ss((r - 60) / 25) + (r > 56 ? 0.8 * Math.sin(x * 0.21) * Math.cos(z * 0.17) : 0)); };

export function polar(k: TrackKit): void { backdrop(k); slopes(k); village(k); wrongPole(k); mammoth(k); skiJump(k); race(k); crowd(k); batCave(k); }

/** The back of the entrance hall gets the same painted night as the other walls. */
function backdrop(k: TrackKit): void { const { x0, z1, h } = POLAR; k.wall([HALL.x, z1 - 0.4], [x0, z1 - 0.4], { mat: 'polar', h, t: 0.3, openings: [{ at: 46, w: 27, y: 8.4, h: 34.2 }, { at: 69, w: 13.4, h: 10.2 }], solid: false }); }

function slopes(k: TrackKit): void {
  k.terrain(POLAR.x0, POLAR.z0, 42, POLAR.z1, 3, snowY, { mat: 'snow' });
  { const g = (POLAR.z1 - POLAR.z0) / Math.round((POLAR.z1 - POLAR.z0) / 3), rim = [0, 1, 2, 3].map((i): P2 => [POLAR.z0 + i * g, snowY(41.85, POLAR.z0 + i * g) - 0.03]); k.add(G.extrude([[POLAR.z0, -0.4], ...rim, [POLAR.z0 + 4 * g, -0.4]], 0.24), { mat: 'snow', world: true, at: [41.85, 0, 0], rot: -90 }); } // the slope ends here with an open edge, and whoever fell off the lane walked in under the snow
  k.deco(() => {
    // a bank behind the lip of the slide, for the audience
    k.sweep(CHUTE.pts, (f) => [[-f.w - 9.2, -3.2], [-f.w - 8, 3.1], [-f.w - 6, 3.7], [-f.w - 2.9, 3.6]], { mat: 'snow', step: 2 });
    // gates on the outside, so that one can see round the corner before one gets there
    const path = k.curve(CHUTE.pts); for (let s = 5, i = 0; s < path.length - 6; s += 9, i++) { const f = path.at(s), x = -(f.w + 3.3), p: V3 = [f.pos.x + f.right.x * x, f.pos.y + 3.4, f.pos.z + f.right.z * x], yaw = Math.atan2(f.right.x, f.right.z) / RAD; if (i % 2) { k.group({ at: p, rot: yaw - 24 }, () => { for (const q of [-1.9, 1.9]) k.cyl(0.16, 4.4, { ...flat('#dcecf4', [q, 0, 0]), sides: 6 }); k.box(5, 2.8, 0.3, flat(C.red, [0, 2.4, 0])); k.sign({ at: [0, 3.8, 0.18], size: [4.6, 2.4], icon: 'chevrons', fg: C.cream, bg: C.red }); }); } else { k.cyl(0.14, 6, { ...flat(i % 4 ? C.navy : C.red, p), sides: 6 }); k.add(G.extrude([[0, 0], [2.6, 0.9], [0, 1.8]], 0.08), flat(i % 4 ? '#3f7fd6' : C.coral, [p[0], p[1] + 4, p[2]], { rot: yaw - 40 })); } }
    // spires of ice in the corners
    for (const [x, z, r, h] of [[-42, -138, 6, 34], [-37.5, -139.5, 4, 23], [-43.5, -84, 4.4, 26], [-43, -77, 3, 17], [39, -139, 3.4, 18], [43.4, -137, 2.4, 12], [9, -140.4, 3, 20]] as [number, number, number, number][]) { k.cyl(r, h, { mat: 'iceWall', at: [x, snowY(x, z) - 1, z], r2: r * 0.2, sides: 6, flat: true, tint: '#cfe9ff' }); k.cyl(r * 0.6, h * 0.55, { mat: 'iceWall', at: [x + r * 0.9, snowY(x, z) - 1, z + r * 0.5], r2: r * 0.12, sides: 5, flat: true, tint: '#e9f7ff' }); }
  });
}

/** Penguinopolis, population 41 and one duck. */
function village(k: TrackKit): void {
  k.prop('igloo', () => {
    k.ball(4, { mat: 'snow', seg: 16, part: 0.5, squash: 0.86, solid: false }); for (const [y, r] of [[0.9, 3.96], [1.9, 3.5], [2.75, 2.45]] as P2[]) k.torus(r, 0.07, { ...flat('#8fb9dc', [0, y, 0]), seg: 20, sides: 4 }); k.cyl(1.7, 3, { mat: 'snow', at: [0, 0.1, 2.4], rot: [90, 0, 0], sides: 12, solid: false }); k.cyl(1.25, 0.2, { ...lamp('#ffcf7a', [0, 0.2, 5.36], { rot: [90, 0, 0] }), sides: 12 }); k.torus(1.55, 0.16, { ...flat('#c97b4a', [0, 0.2, 5.4], { rot: [90, 0, 0] }), seg: 14, sides: 5 });
    for (const a of [-58, 58]) k.group({ rot: a }, () => { k.cyl(0.62, 0.2, { ...lamp('#ffcf7a', [0, 1.7, 3.5], { rot: [70, 0, 0] }), sides: 9 }); }); k.cyl(0.42, 1.8, { ...flat('#c9573f', [-1.4, 2.7, -0.6]), sides: 8 }); k.cyl(0.6, 0.3, { ...flat(DARK, [-1.4, 4.4, -0.6]), sides: 8 });
  });
  const homes: [number, number, number, number][] = [[-36, -127, 1.45, 60], [-24, -135, 1.2, 25], [-37, -111, 1.2, 80], [-26, -119, 1.05, 45], [-38, -95, 1.25, 100], [-33, -80, 1, 120], [13, -135.5, 0.95, 10], [-14, -138, 0.8, 0]]; k.deco(() => {
    for (const [x, z, s, r] of homes) k.place('igloo', { at: [x, snowY(x, z) - 0.6, z], rot: r, scale: s, solid: false });
    for (const [a, b] of [[0, 3], [2, 4], [1, 7], [3, 2]] as P2[]) { const p = homes[a], q = homes[b], up = (h: [number, number, number, number]): V3 => [h[0], snowY(h[0], h[1]) + h[2] * 3.6 + 1.4, h[1]]; S.stringLights(k, up(p), up(q), { count: 9, sag: 2, scale: 0.8, colors: ['#ffd98a', '#ff9f7a', '#8ff4ee'] }); }
    k.group({ at: [-19, snowY(-19, -109), -109], rot: 62 }, () => { for (const x of [-3.6, 3.6]) k.cyl(0.24, 5, { ...flat(C.wood, [x, -0.4, 0]), sides: 6 }); k.box(9.6, 3.6, 0.4, { mat: 'plank', at: [0, 2.6, 0] }); k.sign({ at: [0, 4.4, 0.24], size: [9, 3.1], text: 'PENGUINOPOLIS\nPOP. 41 + A DUCK', fg: C.ink, bg: C.cream }); for (let i = 0; i < 4; i++) k.ball(0.8, { mat: 'snow', at: [-3.6 + i * 2.5, 6.3, 0], scale: [1.7, 0.6, 0.8], seg: 7, solid: false }); }); N.rubberDuck(k, [-14.6, snowY(-14.6, -109.5), -109.5], { rot: 75, scale: 0.62, seed: 1 });
    for (const [x, z, r, n] of [[-30, -121.5, 60, 0], [-32, -118, 40, 1], [-20, -128, 20, 0], [-31, -103, 80, 0], [-33, -106, 60, 1], [-18, -121, 40, 0], [-28, -90, 100, 0], [-6, -139, 0, 1], [18, -139, 0, 0]] as [number, number, number, number][]) k.place(n ? 'penguin scarf' : 'penguin', { at: [x, snowY(x, z), z], rot: r, scale: 1.05, solid: false });
  });
}

/** He followed the signs. All of them. */
function wrongPole(k: TrackKit): void {
  const x = 23.5, z = -134.2, y = snowY(x, z) + 6.4; k.deco(() => {
    k.ball(12, { mat: 'snow', at: [x + 1.6, y - 6.2, z], scale: [1.25, 0.52, 0.62], seg: 16, solid: false });
    k.group({ at: [x + 8.4, y - 0.8, z + 0.6], rot: 10 }, () => { for (let i = 0; i < 9; i++) k.cyl(0.55, 1.5, { ...shine(i % 2 ? C.cream : C.red, [0, i * 1.5, 0]), sides: 12 }); k.ball(1.25, shine('#ffcf4a', [0, 14.4, 0], { seg: 14 })); k.torus(0.8, 0.24, { ...shine('#ffcf4a', [0, 0.4, 0]), seg: 14, sides: 5 }); k.box(9, 2.7, 0.3, flat(C.cream, [0.4, 9.4, 0.7])); k.sign({ at: [0.4, 10.75, 0.88], size: [8.6, 2.4], text: 'SOUTH POLE', fg: '#a3283c', border: C.red }); });
    k.group({ at: [x - 1.6, y - 0.3, z + 1.2], rot: 10, scale: 1.3 }, () => { const fur = flat('#f4efe0'), s = { solid: false };
      for (const q of [-1, 1]) { k.ball(1.35, { ...fur, at: [q * 1.45, 1.1, 0.2], scale: [1, 1.25, 1.1], seg: 10, ...s }); k.ball(1.1, { ...fur, at: [q * 1.55, 0.45, 1.1], scale: [1, 0.55, 1.5], seg: 9, ...s }); k.box(1.9, 0.24, 2.7, flat(C.coral, [q * 1.55, -0.1, 1.2])); }
      k.ball(3, { ...fur, at: [0, 3.6, 0], scale: [1, 1.1, 0.9], seg: 16, ...s }); k.lathe([[3.12, -1.7], [3.2, 0], [2.7, 1.9], [1.5, 3.2]], { ...shine('#ff5f6a', [0, 4.2, 0], { scale: [1, 1, 0.92] }), sides: 18 }); for (let i = 0; i < 13; i++) { const a = -80 + (i * 47) % 160, h = 3 + ((i * 1.31) % 3.4), r = 3.2 - Math.max(0, h - 4.2) * 0.38; k.group({ at: [Math.sin(a * RAD) * r, h, Math.cos(a * RAD) * r * 0.92], rot: a }, () => { for (let j = 0; j < 5; j++) k.ball(0.3, flat(i % 2 ? '#fff0b0' : '#7fe6df', [Math.sin(j * 1.257) * 0.33, Math.cos(j * 1.257) * 0.33, 0.04], { seg: 6, scale: [1, 1, 0.4] })); k.ball(0.18, flat('#ff9a3d', [0, 0, 0.14], { seg: 5 })); }); }
      k.ball(2.05, { ...fur, at: [0, 8.6, 0.2], seg: 16, scale: [1.05, 0.95, 1], ...s }); k.ball(1.05, { ...fur, at: [0, 8, 1.9], scale: [1.1, 0.8, 1.05], seg: 10, ...s }); k.ball(0.46, shine('#241c2c', [0, 8.35, 2.8], { scale: [1.3, 0.85, 0.7], seg: 8 })); for (const q of [-1, 1]) { k.ball(0.72, { ...fur, at: [q * 1.6, 10.1, 0], scale: [1, 1, 0.6], seg: 9, ...s }); k.ball(0.4, flat('#e8a9a0', [q * 1.6, 10.1, 0.32], { scale: [1, 1, 0.5], seg: 7 })); k.ball(0.5, { mat: 'eye', at: [q * 0.78, 9.1, 1.72], seg: 12 }); k.tube([[q * 0.35, 9.95, 1.95], [q * 1.2, 10.05 + 0.2, 1.7]], 0.1, { ...flat('#6b5f55'), sides: 4 }); }
      k.cyl(2.5, 0.24, { ...flat('#ffdf8a', [0, 10.15, 0]), sides: 16 }); k.cyl(1.5, 1.2, { ...flat('#ffdf8a', [0, 10.2, 0]), r2: 1.25, sides: 14 }); k.torus(1.46, 0.16, { ...flat(C.coral, [0, 10.55, 0]), seg: 14, sides: 5 });
      // the map is the other way up
      k.tube([[-2.7, 5.8, 0.4], [-3.4, 4.8, 2], [-1.7, 5.2, 3.4]], 0.72, { ...fur, sides: 8, ...s }); k.tube([[2.7, 5.8, 0.4], [3.4, 4.8, 2], [1.7, 5.2, 3.4]], 0.72, { ...fur, sides: 8, ...s }); k.quad([-2.3, 4.6, 4.1], [2.3, 4.6, 4.1], [2.2, 7.2, 3.3], [-2.2, 7.2, 3.3], { mat: 'beach' }); k.sign({ at: [0, 5.95, 3.86], rot: [-17, 0, 180], size: [4.2, 2.4], text: 'NORTH POLE', fg: '#2a5e98', bg: '#ffeebd' }); k.box(1.5, 1, 0.7, flat(DARK, [0.9, 3.3, 3])); k.cyl(0.36, 0.5, { ...shine('#7d8fb0', [0.9, 3.8, 3.3], { rot: [90, 0, 0] }), sides: 10 });
      k.sign({ at: [-6.4, 12, 0.4], size: [6.6, 3.4], text: 'IS THIS\nHAWAII?', fg: C.ink, bg: '#ffffff', shape: 'cloud' }); });
    S.suitcase(k, [x + 4.2, y - 0.4, z + 3.4], { rot: 30, scale: 0.62, n: 3, seed: 2 });
  });
}

/** Brain freeze, about 12 000 BC. The penguins have a hair dryer and a plan. */
function mammoth(k: TrackKit): void {
  const x = -6.5, z = -128, y = snowY(x, z) + 4.6; k.deco(() => k.box(38, 9, 18, { mat: 'snow', at: [x + 2, y - 8.8, z], rot: 14, round: 1.6 })); k.group({ at: [x, y, z], rot: 14, scale: 1.08 }, () => k.deco(() => {
    const fur: Hex = '#e0823f', dk: Hex = '#a4502b', f = (at: V3, o = {}) => flat(fur, at, { solid: false, ...o });
    for (const [px, pz] of [[-6, 2.2], [-5.4, -2.4], [1.6, 2.4], [1.2, -2.4]] as P2[]) { k.cyl(1.7, 7, { ...f([px, 1.2, pz]), r2: 2, sides: 10 }); for (let i = 0; i < 3; i++) k.ball(0.42, flat('#e8d3a8', [px - 0.6 + i * 0.6, 1.5, pz + 1.6], { seg: 6 })); }
    k.ball(6, f([-2.2, 10.4, 0], { scale: [1.18, 0.96, 0.82], seg: 18 })); k.ball(4.2, f([0.6, 13, 0], { scale: [1, 0.95, 0.85], seg: 14 })); for (let i = 0; i < 22; i++) { const q = i % 2 ? 1 : -1, u = i / 22; k.cone(0.9, 3.2 + (i % 3), { ...flat(i % 3 ? fur : dk, [-8.4 + u * 12, 7.4 - 0.6 * Math.sin(u * 9), q * (3.6 - Math.abs(u - 0.5) * 2)], { rot: [180, 0, 0] }), sides: 5 }); }
    k.ball(3.9, f([6, 13.4, 0], { scale: [1, 1.1, 0.95], seg: 16 })); k.ball(2.4, f([5.6, 17, 0], { scale: [1.05, 0.9, 0.95], seg: 12 })); for (let i = 0; i < 9; i++) k.cone(0.5, 2.2, { ...flat(dk, [4.2 + (i % 3) * 1.2, 18, -1.2 + Math.floor(i / 3) * 1.2], { rot: [-20 + i * 5, 0, 24 - (i % 3) * 22] }), sides: 4 });
    for (const q of [-1, 1]) { k.ball(2, flat(dk, [4.2, 14, q * 3.6], { scale: [1, 1.25, 0.3], rot: [0, q * 24, 0], seg: 10 })); k.ball(0.95, { mat: 'eye', at: [8.6, 14.9, q * 1.7], seg: 14 }); k.tube([[7.6, 11.4, q * 1.7], [10.4, 8.2, q * 3], [13.2, 8.4, q * 3.2], [14, 11.4, q * 2.3]], (v) => 0.72 - 0.5 * v, { ...bone(), sides: 8 }); }
    k.tube([[9.2, 13, 0], [11, 10, 0], [11.4, 6.6, 0], [13, 5.2, 0], [14.2, 6.8, 0]], (v) => 1.35 - 0.7 * v, { ...f([0, 0, 0]), sides: 10 }); k.cone(0.9, 2.4, { ...flat('#e9b26a', [14.2, 8.6, 0], { rot: [180, 0, 0] }), sides: 10 }); k.ball(1.1, flat('#ff9ccb', [14.2, 9, 0], { seg: 10 })); k.ball(0.85, flat('#fff3d9', [14.2, 10.2, 0], { seg: 9 })); // the culprit
    k.box(31, 21.5, 12.6, { mat: 'tankglass', at: [2.6, 0.4, 0] }); const e = (a: V3, b: V3): void => { k.tube([a, b], 0.2, { ...flat('#e9fbff'), sides: 5, straight: true, step: 99 }); }; const [a, b, c, d] = [-12.9, 18.1, 6.3, 21.9]; for (const q of [-1, 1]) { e([a, d, q * c], [b, d, q * c]); e([a, 0, q * c], [a, d, q * c]); e([b, 0, q * c], [b, d, q * c]); } for (const X of [a, b]) e([X, d, -c], [X, d, c]); for (const P of [[[-9, 19, 6.4], [-5, 15.4, 6.4], [-6.4, 12.4, 6.4]], [[13, 3, 6.4], [15.4, 6, 6.4], [17.4, 5.4, 6.4]], [[-11, 5, 6.4], [-8.6, 7, 6.4]]] as V3[][]) k.tube(P, 0.12, { ...flat('#f4ffff'), sides: 4, straight: true }); for (let i = 0; i < 6; i++) k.ball(2, { mat: 'snow', at: [-10.5 + i * 5.2, 21.9, -2 + (i % 3) * 2], scale: [1.8, 0.5, 1.4], seg: 8, solid: false });
    k.group({ at: [-7.6, 14.4, 6.9], rot: [0, 0, 4] }, () => { k.box(9, 5.4, 0.3, flat(C.navy, [0, 0, 0])); k.sign({ at: [0, 2.7, 0.2], size: [8.5, 4.9], text: 'BRAIN FREEZE\n12,000 BC\nDO NOT DEFROST', fg: C.ink, bg: C.cream, border: C.red }); });
    k.group({ at: [9, 0.4, 10.6], rot: 200 }, () => { k.group({ scale: 1.25 }, () => penguin(k, { scarf: C.pink })); k.group({ at: [1.7, 3.2, 1.3], rot: [0, -20, 0], scale: 1.3 }, () => { k.cyl(0.62, 1.9, { ...shine('#ff6fa8', [0, 0, -0.7], { rot: [90, 0, 0] }), sides: 12 }); k.box(0.42, 1.5, 0.5, shine('#d9487f', [0, -1.3, -0.3])); k.ball(0.62, shine('#d9487f', [0, 0, -0.7], { seg: 9 })); k.cyl(0.4, 0.3, { ...lamp('#ff9a3d', [0, 0, 1.15], { rot: [90, 0, 0] }), sides: 10 }); }); }); k.tube([[8.4, 2.4, 10], [7, 0.8, 11.4], [3, 0.6, 12], [-2, 0.7, 10.6], [-13, 0.6, 9]], 0.12, { ...flat(DARK), sides: 4 });
  }));
}

/** Once every eight seconds a penguin flies. It is worth the wait. */
function skiJump(k: TrackKit): void {
  const A: V3 = [-43.4, 38.5, -119], L: V3 = [-22, 25.4, -108.5], E: V3 = [53, 5.6, -83], yaw = Math.atan2(L[0] - A[0], L[2] - A[2]) / RAD, fly = Math.atan2(E[0] - L[0], E[2] - L[2]) / RAD; k.deco(() => {
    k.road([{ p: A, w: 2.2 }, { p: [-38, 33, -116.4], w: 2.2 }, { p: [-30, 26.4, -112.4], w: 2.2 }, { p: [-25, 25, -110], w: 2.2 }, { p: L, w: 2.2 }], { mat: 'snow', side: 'flat', tint: '#ffffff', thick: 0.7, curb: 'flat', curbH: 0.8, curbW: 0.25 });
    for (const u of [0.06, 0.36, 0.66, 0.95]) { const x = A[0] + (L[0] - A[0]) * u, z = A[2] + (L[2] - A[2]) * u, top = (u < 0.2 ? 38 : u < 0.5 ? 30.2 : u < 0.8 ? 25.4 : 24.4) - 0.6, g = snowY(x, z) - 1, dx = Math.cos(yaw * RAD) * 2, dz = -Math.sin(yaw * RAD) * 2; for (const q of [-1, 1]) k.tube([[x + dx * q * 1.5, g, z + dz * q * 1.5], [x + dx * q, top, z + dz * q]], 0.34, { ...flat(C.red), sides: 5, straight: true, step: 99 }); for (let h = g + 5; h < top - 3; h += 7) { k.tube([[x - dx * 1.4, h, z - dz * 1.4], [x + dx * 1.3, h + 4, z + dz * 1.3]], 0.18, { ...flat(C.cream), sides: 4, straight: true, step: 99 }); } }
    k.group({ at: [L[0] - 1.6, L[1] + 0.6, L[2] - 0.8], rot: yaw }, () => { for (const q of [-1, 1]) k.cyl(0.18, 5.6, { ...flat(C.navy, [q * 3, -0.6, 0]), sides: 6 }); k.box(8.2, 2.2, 0.3, flat(C.navy, [0, 4.6, 0])); k.sign({ at: [0, 5.7, -0.2], rot: 180, size: [7.8, 1.9], text: 'FLIGHTLESS CLUB', fg: C.gold, bg: C.navy }); k.sign({ at: [0, 5.7, 0.2], size: [7.8, 1.9], text: 'FLIGHTLESS CLUB', fg: C.gold, bg: C.navy }); });
    for (const [i, p] of ([[-43, 39, -121.4], [-44.2, 36.6, -115.6]] as V3[]).entries()) { k.box(3, 0.4, 3, flat(C.red, [p[0], p[1] - 0.4, p[2]])); k.place(i ? 'penguin' : 'penguin scarf', { at: p, rot: 60, scale: 0.95, solid: false }); }
    // where it ends. The feet belong to number 7
    k.ball(8.6, { mat: 'snow', at: [54.5, -0.4, -82], scale: [1.2, 0.62, 1], seg: 14, solid: false }); for (const q of [-1, 1]) { k.cyl(0.24, 1.7, { ...flat(ORANGE, [54.5 + q * 0.7, 4.4, -83], { rot: [-12, 0, q * -14] }), sides: 6 }); k.box(1.1, 0.26, 1.8, flat(ORANGE, [54.5 + q * 1.1, 6, -82.8], { rot: [-24, 0, q * -20] })); } k.cyl(0.12, 6, { ...flat(DARK, [58.5, 3.4, -86]), sides: 5 }); k.box(3.6, 1.9, 0.1, flat(C.gold, [60.3, 7.4, -86])); k.sign({ at: [60.3, 8.35, -86.1], rot: 180, size: [3.4, 1.7], text: 'RECORD', fg: C.ink, bg: C.gold });
    // the jury
    k.group({ at: [66, 0, -88.6], rot: 232 }, () => { k.box(15, 5.4, 4, { mat: 'snow', at: [0, 0, -2.6] }); k.box(13, 8, 1.2, flat('#a3283c', [0, 0, 0.6])); k.box(13.6, 0.5, 2, flat(C.cream, [0, 8, 0.6])); k.sign({ at: [0, 6.2, 1.24], size: [9, 2.2], text: 'JURY', font: 'serif', fg: C.gold, bg: '#a3283c' }); for (const [i, t] of ['10', '10', '2 1/2'].entries()) { k.place(i === 2 ? 'penguin scarf' : 'penguin', { at: [-4.4 + i * 4.4, 5.4, -2], rot: 0, scale: 1.25, solid: false }); k.cyl(0.12, 4.4, { ...flat(C.wood, [-3 + i * 4.4, 7.4, -0.2]), sides: 5 }); k.box(3, 2.3, 0.2, flat(C.cream, [-3 + i * 4.4, 11, -0.2])); k.sign({ at: [-3 + i * 4.4, 12.15, -0.08], size: [2.8, 2.1], text: t, fg: i === 2 ? C.red : C.ink }); } });
  });
  k.mover('it flies', { solid: false, motion: (t, p, q) => { const T = 8, u = ((t % T) + T) % T; if (u < 1.3) { const v = (u / 1.3) ** 2; p.set(A[0] + (L[0] - A[0]) * v, A[1] + (L[1] - A[1]) * (1 - (1 - v) ** 1.9) + 0.4, A[2] + (L[2] - A[2]) * v); turn(q, 66, yaw, 3 * Math.sin(t * 20)); } else if (u < 4.9) { const v = (u - 1.3) / 3.6; p.set(L[0] + (E[0] - L[0]) * v, L[1] + (E[1] - L[1]) * v + 56 * v * (1 - v), L[2] + (E[2] - L[2]) * v); turn(q, 62 + 62 * v, fly, (v < 0.55 ? 6 : 26) * Math.sin(t * (v < 0.55 ? 9 : 22))); } else p.set(0, -400, 0); }, build: () => k.group({ scale: 1.25, at: [0, -1.6, 0] }, () => { penguin(k, { scarf: C.red }); for (const s of [-1, 1]) { k.torus(0.3, 0.1, { ...flat(DARK, [s * 0.33, 3.28, 0.56], { rot: [90, 0, 0] }), seg: 10, sides: 5 }); k.box(0.4, 0.14, 6, shine(s > 0 ? C.coral : C.aqua, [s * 0.5, -0.16, 0.6], { rot: [90, 0, 0] })); k.add(G.extrude([[0, 0.3], [2.6, 0.9], [2.2, -0.5], [0, -0.5]].map(([x, y]): P2 => [x * s, y]), 0.16), flat(DARK, [s * 0.9, 2, 0])); } k.sign({ at: [0, 1.7, 1.24], size: [1.3, 0.9], text: '7', fg: C.ink }); }) });
}

/** Behind the glass beside the lane: they swim at exactly our speed, until they do not. */
function race(k: TrackKit): void {
  const x0 = 43, x1 = 109, z0 = LANE.z - 22.8, z1 = LANE.z - 11.7, y = 17.5; k.deco(() => {
    k.quad([x0, 0, z0], [x1, 0, z0], [x1, y, z0], [x0, y, z0], { mat: 'deep' }); k.quad([x0, 0, z1], [x0, 0, z0], [x0, y, z0], [x0, y, z1], { mat: 'deep' }); k.quad([x1, 0, z0], [x1, 0, z1], [x1, y, z1], [x1, y, z0], { mat: 'deep' }); k.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { mat: 'skin' }); k.box(x1 - x0, 0.2, z1 - z0, { mat: 'pondwater', at: [(x0 + x1) / 2, y + 0.15, (z0 + z1) / 2] }); k.box(x1 - x0, 1, z1 - z0, flat('#5f9ec4', [(x0 + x1) / 2, 1.5, (z0 + z1) / 2]));
    for (const [x, r, h] of [[52, 5, 13], [74, 3.4, 7], [101, 5, 15.4]] as V3[]) { k.cyl(r, h, { mat: 'iceWall', at: [x, 2, z0 + 2.6], r2: r * 0.4, sides: 6, flat: true, tint: '#bfe6ff' }); } for (const x of [59.5, 76, 92.5]) k.box(0.7, 15, 0.7, flat(C.steel, [x, 2.6, z1 + 0.3]));
    k.box(34, 3.4, 0.6, flat('#12233f', [76, 18.9, z1 + 0.5])); k.sign({ at: [76, 20.6, z1 + 0.85], size: [33, 2.9], text: 'RACE A PENGUIN! (BRING A HANDKERCHIEF)', fg: C.gold, bg: '#12233f' });
  });
  const swimmer = (c: Hex): void => { k.lathe([[0.12, 2.5], [0.5, 2.1], [0.62, 1.6], [0.78, 0.7], [1, -0.5], [0.8, -1.7], [0.2, -2.4]], { ...shine(DARK, [0, 0, 0], { rot: [90, 0, 0] }), sides: 12 }); k.ball(0.9, flat(C.white, [0, -0.28, -0.4], { scale: [0.94, 0.85, 1.9], seg: 10 })); k.cone(0.2, 0.8, { ...flat(ORANGE, [0, 0, 2.4], { rot: [90, 0, 0] }), sides: 6 }); for (const q of [-1, 1]) { k.ball(0.2, { mat: 'eye', at: [q * 0.46, 0.2, 1.9], seg: 8 }); k.add(G.extrude([[0, 0.5], [2.2, -0.6], [2, -1.1], [0, -0.5]].map(([x, z]): P2 => [x * q, z]), 0.16), flat(DARK, [q * 0.8, 0, 0.5], { rot: [90, 0, 0] })); k.box(0.5, 0.14, 0.9, flat(ORANGE, [q * 0.36, 0, -2.8])); } k.torus(0.66, 0.17, { ...flat(c, [0, 0, 1.4], { rot: [90, 0, 0] }), seg: 12, sides: 5 }); for (let i = 0; i < 7; i++) k.ball(0.3 - i * 0.03, lamp('#d9f6ff', [Math.sin(i * 2.1) * 0.5, 0.2 + i * 0.16, -3.6 - i * 1.1], { seg: 6 })); };
  for (const [i, [ph, T, h, c]] of ([[0, 5.1, 9, C.red], [2.2, 5.6, 6.2, C.gold], [4.1, 4.7, 12, C.aqua]] as [number, number, number, Hex][]).entries()) round(k, `racer${i}`, { c: [76, h, (z0 + z1) / 2], a: 27.5, b: 3.5, h: 1.6, T, phase: ph, bank: 30, wag: 5 }, () => swimmer(c));
}

function crowd(k: TrackKit): void {
  k.prop('chick', () => k.deco(() => chick(k))); const path = k.curve(CHUTE.pts); k.deco(() => {
    for (let s = 9, i = 0; s < path.length - 4; s += 2.55, i++) { if ((i * 7) % 11 === 3 || i % 4 === 1 && i % 3) continue; const f = path.at(s), x = -(f.w + 5 + (i % 3) * 1.1); k.place(i % 5 === 2 ? 'penguin scarf' : 'penguin', { at: [f.pos.x + f.right.x * x, f.pos.y + 3.5, f.pos.z + f.right.z * x], rot: Math.atan2(f.right.x, f.right.z) / RAD - 14 + ((i * 37) % 30), scale: 0.95 + ((i * 13) % 5) * 0.06, solid: false }); }
    for (let i = 0; i < 9; i++) k.place('chick', { at: [70.4 + i * 4.1, 5.4, LANE.z + 9.9], rot: 180 + ((i * 31) % 40) - 20, scale: 1.05, solid: false });
    for (const [x, w, t, c] of [[78, 17, 'FLY? NO. BOWL? YES.', C.coral], [98, 12, 'GO NUMBER 7!', C.gold]] as [number, number, string, Hex][]) { for (const q of [-1, 1]) k.cyl(0.16, 9.6, { ...flat(C.wood, [x + (q * w) / 2, 5, LANE.z + 17.4]), sides: 5 }); k.box(w, 2.6, 0.14, flat(c, [x, 11.8, LANE.z + 17.4])); k.sign({ at: [x, 13.1, LANE.z + 17.3], rot: 180, size: [w - 0.4, 2.4], text: t, font: 'brush', fg: C.ink, bg: c }); }
    for (const [x, z] of [[59, LANE.z - 9.4], [87, LANE.z - 9.4]] as P2[]) k.group({ at: [x, 3.1, z], rot: -78 }, () => { k.cyl(0.16, 6.4, { ...flat(C.steel), sides: 6 }); k.sign({ at: [0, 5, 0.2], size: [3.4, 3.2], icon: 'warning', fg: C.ink, bg: C.gold }); k.sign({ at: [0, 2.8, 0.2], size: [3.6, 1.2], text: 'TINY FEET', fg: C.ink, bg: C.cream }); });
  });
  for (const x of [54, 64.6]) N.icicles(k, [x, 17.8, LANE.z - 10.4], { len: 9, h: 2.6, scale: 0.9, solid: false });
}

/** Below the slide, where the staff walk. The real bats are on holiday. */
function batCave(k: TrackKit): void {
  const path = k.curve(CHUTE.pts), F = path.frames, under: P2[] = [[-10.6, 4.2], [-9.6, 1.7], [-8, -0.7], [-5.6, -1.2], [5.6, -1.2], [8, -0.7], [9.6, 1.7], [10.6, 4.2]];
  /** Height of the ice above a place on the ground. */
  const roof = (x: number, z: number): number => { let y = 12, best = 1e9; for (const f of F) { const dx = x - f.pos.x, dz = z - f.pos.z, along = Math.abs(dx * f.tan.x + dz * f.tan.z), a = dx * f.right.x + dz * f.right.z; if (along > best || Math.abs(a) > 10.5) continue; best = along; let i = 1; while (i < 7 && under[i][0] < a) i++; const [x0, y0] = under[i - 1], [x1, y1] = under[i]; y = f.pos.y + f.right.y * a + f.up.y * (y0 + ((y1 - y0) * (a - x0)) / (x1 - x0)); } return y; };
  const H0: P2 = [4.4, -96.2], yaw = 117, across: P2 = [Math.cos(yaw * RAD), -Math.sin(yaw * RAD)], on: P2 = [Math.sin(yaw * RAD), Math.cos(yaw * RAD)], spot = (a: number, b: number): V3 => { const x = H0[0] - across[0] * a + on[0] * b, z = H0[1] - across[1] * a + on[1] * b; return [x, roof(x, z) + 0.12, z]; };
  k.deco(() => {
    for (const [i, a, b] of [[0, -7, 0], [1, -4.7, 0.3], [2, -2.4, 0], [3, 0, 0.4], [5, 4.8, 0.2], [6, -5.6, 6.5], [7, -3, 6.2], [8, 2.2, 6.4], [9, 4.6, 6.6]] as V3[]) k.place(i % 4 === 1 ? 'penguin scarf' : 'penguin', { at: spot(a, b), rot: [180, yaw + ((i * 37) % 26) - 13, ((i * 13) % 9) - 4], scale: 0.92, solid: false });
    for (const [a, b] of [[1.7, 0.2], [2.9, 0.5], [-0.6, 6.2]] as P2[]) k.place('chick', { at: spot(a, b), rot: [180, yaw + a * 9, 0], scale: 1.05, solid: false });
    // the board at the mouth of the cave, and the note about tonight's cast
    k.group({ at: [-3.6, 6.9, -91.6], rot: yaw + 186 }, () => { for (const q of [-3.4, 3.4]) { const w = (yaw + 186) * RAD, up = roof(-3.6 + q * Math.cos(w), -91.6 - q * Math.sin(w)) - 6.9 - 2.4; if (up > 0.1) k.cyl(0.1, up, { ...flat(C.navy, [q, 2.4, 0]), sides: 5 }); } k.box(9.4, 2.8, 0.4, { mat: 'plank', at: [0, 0, 0] }); k.sign({ at: [0, 1.4, 0.24], size: [8.8, 2.4], text: 'BAT CAVE', fg: C.gold, bg: '#1b1636', border: C.gold }); k.group({ at: [1.9, -1.15, 0.12], rot: [0, 0, -3] }, () => { k.box(5.6, 1.4, 0.1, flat(C.cream)); k.sign({ at: [0, 0.7, 0.1], size: [5.4, 1.3], text: 'TONIGHT: PENGUINS', font: 'brush', fg: C.red, bg: C.cream }); }); });
    for (const [a, b, c] of [[-8.6, 3, '#ffcf7a'], [7.4, 3.4, '#ffcf7a'], [-1, 10.4, '#8ff4ee']] as [number, number, Hex][]) { const p = spot(a, b); k.cyl(0.06, 1.7, { ...flat(DARK, [p[0], p[1] - 1.7, p[2]]), sides: 4 }); k.ball(0.62, lamp(c, [p[0], p[1] - 2.1, p[2]], { seg: 10 })); }
  });
  for (const [s, x] of [[25, -5.7], [31, -5.8], [37, -5.7]] as P2[]) { const f = path.at(s); N.icicles(k, [f.pos.x + f.right.x * x, f.pos.y + f.right.y * x - 1.1, f.pos.z + f.right.z * x], { rot: Math.atan2(f.right.x, f.right.z) / RAD, len: 6, h: 1.9, scale: 0.8, solid: false }); }
  // number 7 has not got the hang of it
  const h = spot(7.4, -0.4), low = 2.5; k.mover('bat number 7', { solid: false, motion: (t, p, q) => { const u = ((t % 9) + 9) % 9; const fall = Math.min(1, Math.max(0, (u - 4) / 0.62)), lift = ss((u - 7.6) / 1.4), y = h[1] + (low - h[1]) * (fall * fall) * (1 - lift); p.set(h[0], y, h[2]); turn(q, 180, yaw, u > 4.6 && u < 7.6 ? 9 * Math.sin(t * 17) : 2 * Math.sin(t * 1.7)); }, build: () => k.group({ scale: 0.92 }, () => penguin(k, { scarf: C.red })) });
}
