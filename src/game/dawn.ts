// The room of the last scene. It is the one behind the menus (studio.ts), only that its windows are real holes with a real morning outside: the sun
// comes in from behind, over the sill, and gets to the cats from the top of the heap downwards. What lies about is loose, so that it can be tidied away.
import * as THREE from 'three';
import { clamp01, lerp } from '../core/math.ts';
import type { Hex, TrackData, V3 } from '../core/types.ts';
import { FRAG_LIB, overlayMaterial, sharedUniforms, VERT_LIB } from '../gfx/fx/shader.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import type { makeStyle } from '../gfx/style.ts';
import { createToonMaterial } from '../gfx/toon.ts';
import type { Shape } from '../track/geo.ts';
import { INFO } from '../track/infos.ts';
import { TrackKit, type Rot } from '../track/kit.ts';
import * as H from '../track/props/home.ts';

/** Height of the window seat. */
export const SEAT = 4.05;
const SILL = 4.35;
/** Something in the room that can be somewhere else in the next moment. */
export interface Thing { p: THREE.Vector3; q: THREE.Quaternion }
const thing = (): Thing => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() });
/** The height of things that are not wanted now. */
export const AWAY = -400;

export type Prize = 'gold' | 'silver' | 'bronze';
const METAL: Record<Prize, { main: Hex; deep: Hex }> = { gold: { main: '#ffcf33', deep: '#ee9416' }, silver: { main: '#dbe4f7', deep: '#98a6cf' }, bronze: { main: '#ec9a5c', deep: '#b55f30' } };
/** The bowl from the stem up to its lip, and from there down again on the inside. */
const BOWL: H.P2[] = [[0.06, 0.4], ...Array.from({ length: 8 }, (_, i): H.P2 => { const a = (0.2 + (0.8 * i) / 7) * (Math.PI / 2); return [0.335 * Math.sin(a), 0.74 - 0.335 * Math.cos(a)]; }), [0.332, 0.89], [0.35, 0.915], [0.35, 0.945], [0.332, 0.96], [0.31, 0.95]], WELL: H.P2[] = [[0.31, 0.95], [0.3, 0.9], [0.29, 0.74], [0.2, 0.56], [0, 0.5]];
/** A plump ear: `w` wide at the root, `h` high, round at the tip. The second one lies on its front, for the pink. */
const earShape = (w: number, h: number): Shape => H.sheet(20, 10, (u, v) => { const a = u * Math.PI * 2; return [(w / 2) * (1 - v ** 1.5) ** 0.75 * Math.sin(a), h * v, 0.24 * w * (1 - v ** 1.8) ** 0.6 * Math.cos(a)]; });
const earInside = (w: number, h: number): Shape => H.sheet(10, 8, (u, v) => { const a = (u - 0.5) * 2, q = 0.06 + 0.7 * v; return [(w / 2) * 0.62 * (1 - v ** 1.7) ** 0.7 * a, h * q, 0.24 * w * (1 - q ** 1.8) ** 0.6 * Math.sqrt(1 - 0.4 * a * a) + 0.004]; });
/** `H.face`, but round where it is looked at from close by. */
const face = (): H.Decal[] => [
  ...[-0.36, 0.36].flatMap((x): H.Decal[] => [[H.flat(H.grow(H.oval(0.13, 0.17, 26), 1, 1, x, 0.24)), H.INK, 0.02], [H.flat(H.grow(H.oval(0.05, 0.05, 14), 1, 1, x + 0.04, 0.3)), '#fff6e4', 0.02]]),
  [H.flat([[-0.1, 0.06], [0.1, 0.06], [0, -0.05]]), H.INK, 0.6], ...[-0.1, 0.1].map((x): H.Decal => [H.stroke(H.arc(x, -0.05, 0.1, 0.11, 180, 360, 12), 0.05), H.INK, 0.02]),
];
/** The cup from the scrapbook, in the round: ears, a face, tails for handles. One unit high, stands on y = 0 and looks at +z. `tails`: by how many degrees those are turned out of the way. */
function cup(k: TrackKit, kind: Prize, main: Hex, deep: Hex, tails = 0): void {
  const m = METAL[kind], n = 48, on: H.Turned = [BOWL, n];
  k.lathe([[0, 0], [0.27, 0], [0.27, 0.03], [0.235, 0.17], [0.2, 0.19], [0, 0.19]], H.gloss(main, undefined, { sides: 40, id: 0.7 })); k.lathe([[0.2, 0.185], [0.16, 0.215], [0.06, 0.25], [0.05, 0.34], [0.085, 0.37], [0.055, 0.41]], H.metal(m.deep, undefined, { sides: 24, id: 0.55 }));
  k.lathe(BOWL, H.metal(m.main, undefined, { sides: n, id: 0.3 })); k.lathe(WELL, H.paint(m.deep, undefined, { sides: n, id: 0.34, grad: 0.55 }));
  for (const q of [-1, 1]) for (const [shape, tint, id] of [[earShape(0.25, 0.27), m.main, 0.3], [earInside(0.25, 0.27), m.deep, 0.38]] as const) k.add(H.wrap(H.warp(shape, (x, y, z) => [x + q * (0.235 + 0.16 * y), 0.915 + y, z]), 0.33), H.metal(tint, undefined, { id }));
  H.decals(k, face(), [0, 0.72, 0], { on, scale: 0.36, lift: 0.008 });
  k.group({ rot: tails }, () => { for (const q of [-1, 1]) k.add(H.pipe(Array.from({ length: 13 }, (_, i): V3 => { const a = (1.12 - 2.24 * (i / 12)) * (Math.PI / 2); return [q * (0.32 + 0.185 * Math.cos(a)), 0.715 + 0.15 * Math.sin(a), 0]; }), (t) => 0.036 + 0.012 * t, { sides: 14, step: 0.02, caps: false }), H.metal(m.main, undefined, { id: 0.45 })); });
  H.decals(k, [[H.flat(H.roundRect(0.17, 0.075, 0.02, 1)), deep]], [0, 0.1, 0.235], { lift: 0.012, rot: [-14, 0, 0] });
}

// ------------------------------------------------------------------------------------------------ the light

/** First light. Sun and ambient are only where it starts from; `Ending.light` moves them. */
const NIGHT = {
  sky: { top: '#20336e', mid: '#33508c', bottom: '#1b2650' }, fog: { color: '#24386f', near: 60, far: 240, max: 0.4 },
  sun: { dir: [-0.4, 0.55, -0.73], color: '#86a8ff', intensity: 0.65, shadow: '#33409c', shadowStrength: 0.72 }, ambient: { sky: '#8fb0ff', ground: '#3a3a90', intensity: 0.34 },
  shade: { hatchStrength: 0.14, rim: 0.5, rimColor: '#9fc0ff', ao: 0.7 }, ink: { width: 1.7, color: '#1c1638' }, grade: { vignette: 0.4, saturation: 1.08, contrast: 1.07, paper: 0.4 }, bloom: { strength: 0.28, threshold: 1.15, radius: 0.8 },
  ambientFx: [{ kind: 'dust', amount: 0.1 }], wind: { dir: [1, 0, 0.3], strength: 0.25 },
} satisfies Parameters<typeof makeStyle>[0];
/** The same room a minute later, as the Human knows it. */
export const DAY = {
  sky: { top: '#58b4ec', mid: '#a9dcf7', bottom: '#eaf7fb' }, fog: { color: '#dff1f7', near: 60, far: 240, max: 0.4 }, sun: { dir: [-0.5, 0.66, 0.72], color: '#fff0cd', intensity: 0.82, shadow: '#7c62b0', shadowStrength: 0.55 }, ambient: { sky: '#fff4e4', ground: '#d9a98e', intensity: 0.46 },
  shade: { hatchStrength: 0.12, rim: 0.5, rimColor: '#ffffff' }, ink: { width: 1.9 }, grade: { vignette: 0.2, saturation: 1.14, contrast: 1.06 }, bloom: { strength: 0.12, threshold: 1.2 },
} satisfies Parameters<typeof makeStyle>[0];

// -------------------------------------------------------------------------------------------------- the room

/** A cushion to lie on: `w` x `h` x `d`, soft all round. */
const bed = (k: TrackKit, at: [number, number, number], w: number, h: number, d: number, t: H.Textile, c: Hex, rot: Rot = 0, trim?: Hex): void => k.group({ at, rot }, () => {
  k.add(H.pillow(w, h, d, 10, 0.08), H.cloth(t, c, undefined, { id: 0.31 })); if (trim) for (const x of [-1, 1]) for (const z of [-1, 1]) k.ball(0.15, H.sheer(trim, [x * w * 0.475, h * 0.46, z * d * 0.475], { seg: 20 }));
});
/** It has been there all night, too, and is not going to say anything. */
const mouse = (k: TrackKit, at: V3, rot = 0): void => H.toyMouse(k, at, { rot, scale: 0.42, color: '#8fc8c0', windup: true });
const GRAPE: Hex = '#5d55b8', CORAL: Hex = '#f08a86', MINT: Hex = '#58a7a0', SAND: Hex = '#f3e3c4', WINE: Hex = '#b9355a';
/** Cushions, boxes and booty, as the night left them. */
function mess(k: TrackKit): void {
  bed(k, [0.5, -0.05, -2.35], 6.4, 0.95, 4.1, 'fabric', GRAPE, 3); // the middle of everything
  bed(k, [0.42, 0.62, -2.3], 3.3, 0.8, 2.6, 'tufted', '#f0b64a', -6, H.CREAM); // and the best place in it
  bed(k, [-2.05, 0.6, -3.75], 2.7, 0.85, 2.1, 'dots', CORAL, [20, 8, 0]); // slid down from somewhere
  bed(k, [-4.4, 0, -3.35], 2.4, 0.75, 2.2, 'knit', MINT, -12);
  bed(k, [6.1, 0, -3.1], 2.7, 0.75, 2.5, 'fabric', SAND, 4, H.GOLD); bed(k, [6.1, 0.62, -3.1], 2.4, 0.75, 2.2, 'fabric', WINE, -9, H.GOLD); // two, or she would feel the seat
  H.cardboardBox(k, [-7.75, 0, -3.3], { w: 2.6, h: 1.5, d: 2.4, pose: 'closed', rot: 8 }); H.cardboardBox(k, [-6.3, 0, -1.35], { w: 1.75, h: 0.62, d: 1.6, pose: 'open', rot: -14 });
  H.yarnBall(k, [3.75, 0, -0.1], { r: 0.36, color: '#ff5f8f', thread: 0 }); mouse(k, [-1.9, 0, 0], 35); tin(k, [2.42, 0, 0.0], -34);
  k.add(H.pipe([[3.98, 0.33, 0.12], [4.12, 0.12, 0.06], [4.4, 0.04, -0.12], [4.9, 0.04, -0.26], [5.4, 0.04, -0.42], [5.7, 0.04, -0.9], [6.2, 0.04, -1.3], [6.9, 0.04, -1.34], [7.5, 0.04, -1.05], [7.9, 0.04, -0.6], [8.35, 0.04, -0.45], [8.8, 0.04, -0.75]], 0.04, { sides: 8, step: 0.08 }), H.paint('#ff5f8f', undefined, { id: 0.47 })); // past the toast and under whoever had it last
}
/** What was in it is a matter for the credits. */
function tin(k: TrackKit, at: V3, rot: number): void {
  const n = 40, wall: H.P2[] = [[0, 0], [0.31, 0], [0.335, 0.02], [0.32, 0.045], [0.32, 0.27], [0.335, 0.295], [0.33, 0.315]], lid = 66 * Math.PI / 180;
  k.group({ at, rot }, () => {
    k.lathe(wall, H.metal('#cfd9ea', undefined, { sides: n, id: 0.52 })); k.lathe([[0.33, 0.315], [0.31, 0.3], [0.305, 0.05], [0, 0.04]], H.paint('#8c93b4', undefined, { sides: n, id: 0.55, grad: 0.5 })); k.lathe([[0.326, 0.06], [0.326, 0.255]], H.paint('#f2b138', undefined, { sides: n, id: 0.57 }));
    H.decals(k, [[H.flat(H.grow(H.FISH, 0.17, 0.15)), '#fff6e4']], [0, 0.158, 0], { on: [[[0.326, 0.06], [0.326, 0.255]], n], rot: 30, lift: 0.006 });
    const back = (x: number, y: number, z: number): V3 => { const q = y + 0.3, a = 1.5 - 1.55 * q; return [x, 0.315 + q * Math.sin(a) + z * Math.cos(a), -0.29 - q * Math.cos(a) + z * Math.sin(a)]; }, disc = (r1: number, r0: number, z: number): Shape => H.warp(H.sheet(36, 5, (u, v) => { const a = -u * Math.PI * 2, r = lerp(r1, r0, v); return [Math.sin(a) * r, Math.cos(a) * r, z]; }), back);
    k.add(disc(0.305, 0, 0), H.sheer('#a9b4cf', undefined, { id: 0.6 })); k.add(disc(0.262, 0.232, 0.008), H.paint('#7f88ad', undefined, { id: 0.61 })); k.add(disc(0.18, 0.156, 0.008), H.paint('#7f88ad', undefined, { id: 0.61 })); // still hanging on at the back, and rolled away
    k.add(H.warp(H.pipe(Array.from({ length: 12 }, (_, i): V3 => [0.055 * Math.sin((i / 12) * Math.PI * 2), 0.185 + 0.075 * Math.cos((i / 12) * Math.PI * 2), 0.03]), 0.016, { sides: 6, step: 0.02, closed: true }), back), H.metal('#e8eefb', undefined, { id: 0.63 }));
  });
}
/** What it always looks like here. Ask anybody. */
function tidy(k: TrackKit): void {
  for (const q of [-1, 1]) { bed(k, [q * 6.0, 0.35, -4.0], 2.9, 0.9, 2.2, 'fabric', GRAPE, [62, 0, 0], H.CREAM); bed(k, [q * 3.2, 0.35, -4.0], 2.5, 0.85, 2.1, 'dots', CORAL, [62, 0, 0]); bed(k, [q * 8.7, 0.35, -4.0], 2.3, 0.8, 2.0, 'knit', MINT, [62, 0, 0]); }
}
/** One length of the window seat, 7.2 wide. They touch, so that no light gets in between, and the stripes run straight on over the edge and from one to the next. */
function cushion(k: TrackKit, x: number): void {
  const W = 3.6, R = 0.34, front = 0.4, up = 1 - R, turn = (R * Math.PI) / 2, back = 6.6 - R, nu = 28, nv = 22, s = H.sheet(1, 1, () => [0, 0, 0]), line: V3[] = []; s.p.length = s.n.length = s.uv.length = s.i.length = 0;
  const way = (j: number): number => (j < 5 ? (up * j) / 5 : j < 15 ? up + (turn * (j - 5)) / 10 : up + turn + (back * (j - 15)) / (nv - 15)); // finer where it goes round the corner
  const at = (l: number): V3 => { if (l < up) return [l, front, 0]; const a = Math.min(1, (l - up) / turn) * (Math.PI / 2); return [up + R * Math.sin(a), front - R + R * Math.cos(a) - Math.max(0, l - up - turn), a]; };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const q = (i / nu) * 2 - 1, e = Math.sign(q) * W * (1 - (1 - Math.abs(q)) ** 2), c = Math.max(0, (Math.abs(e) - W + 0.26) / 0.26), inward = 0.15 * (1 - Math.sqrt(1 - c * c * 0.985)), slope = (Math.sign(e) * c * 0.8) / Math.sqrt(1 - c * c * 0.75), l = way(j), [y, z, a] = at(l), n = Math.hypot(1, slope);
    s.p.push(e, y - inward * Math.sin(a), z - inward * Math.cos(a)); s.n.push(slope / n, Math.sin(a) / n, Math.cos(a) / n); s.uv.push(x + e, l); if (j === 10) line.push([e, y - inward * 0.7, z - inward * 0.7]);
    if (i < nu && j < nv) { const o = j * (nu + 1) + i, d = o + nu + 1; s.i.push(o, o + 1, d + 1, o, d + 1, d); }
  }
  k.group({ at: [x, SEAT - 1, 0] }, () => { k.add(s, { mat: 'seat', id: 0.21 }); k.add(H.pipe(line, 0.05, { sides: 8, step: 0.12, caps: false }), H.paint('#d9682f', undefined, { id: 0.24 })); });
}
/** The near end of a shelf that goes on outside the picture. x = 0 is where it stops, and where other things do. There used to be more mugs. */
function shelf(k: TrackKit): void {
  k.box(9, 0.26, 1.7, { mat: 'wood', at: [4.5, -0.26, 0], round: 0.07 }); k.group({ at: [1.5, -0.26, -0.7], rot: -90 }, () => k.extrude([[0, 0], [1.3, 0], [1.2, -0.24], [0.55, -0.42], [0.24, -1.15], [0, -1.35]], 0.24, H.paint(MINT)));
}
const MUG: H.P2[] = [[0, 0], [0.34, 0], [0.42, 0.025], [0.475, 0.09], [0.51, 0.2], [0.52, 0.36], [0.505, 0.62], [0.478, 0.98], [0.465, 1.012], [0.44, 1.02]];
/** The mug with the heart, turned finer than the ones on the tracks: it is alone in the picture, and everybody looks at it. */
function mug(k: TrackKit): void {
  const n = 44, on: H.Turned = [MUG, n], heart = Array.from({ length: 48 }, (_, i): H.P2 => { const a = (i / 48) * Math.PI * 2; return [Math.sin(a) ** 3 * 0.27, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.0165]; });
  k.lathe(MUG, H.gloss(H.RED, undefined, { sides: n, id: 0.3 })); k.lathe([[0.44, 1.02], [0.418, 1.0], [0.41, 0.9], [0.43, 0.4], [0.36, 0.13], [0, 0.1]], H.gloss(H.CREAM, undefined, { sides: n, id: 0.33, grad: 0.35 })); k.lathe([[0.496, 0.84], [0.4885, 0.95]], H.gloss(H.CREAM, undefined, { sides: n, id: 0.36 }));
  k.add(H.pipe(Array.from({ length: 13 }, (_, i): V3 => { const a = (1.15 - 2.3 * (i / 12)) * (Math.PI / 2); return [0.49 + 0.37 * Math.cos(a), 0.52 + 0.3 * Math.sin(a), 0]; }), 0.088, { sides: 14, step: 0.04, caps: false }), H.gloss(H.CREAM, undefined, { id: 0.45 }));
  for (const a of [0, 180]) H.decals(k, [[H.flat(heart), H.CREAM]], [0, 0.44, 0], { on, rot: a, mat: H.gloss });
}
/** The curtains from the menus, each held back by a band of plain cloth that hangs on a knob. */
function curtains(k: TrackKit, x: number): void {
  const half = 9, h = 17, tie = 0.34, folds = 8, width = (v: number): number => (v > tie ? lerp(half * 0.25, half - 0.1, ((v - tie) / (1 - tie)) ** 0.72) : lerp(half * 0.4, half * 0.25, (v / tie) ** 0.7));
  k.group({ at: [x, 1.5, -6.6] }, () => {
    k.add(H.bar([-half - 0.5, h, 1.2], [half + 0.5, h, 1.2], 0.16, 0.16, 8), H.paint(H.WALNUT));
    for (const q of [-1, 1]) {
      const pt = (u: number, v: number): V3 => { const W = width(v), t = q > 0 ? 1 - u : u, sq = 1 - W / half, amp = 0.18 + 0.22 * (1 - sq) * (1 - v * 0.55); return [q * (half - t * W), lerp(0.35, h - 0.3, v), 1.2 + 0.75 * (1 - v) ** 0.5 + amp * Math.sin(t * folds * Math.PI * 2) + 0.35 * sq * Math.sin(t * Math.PI)]; };
      k.add(H.sheet(folds * 6, 14, pt, half, h), H.cloth('dots', '#f7c65a', undefined, { id: 0.4 }));
      const W = width(tie), y = lerp(0.35, h - 0.3, tie), boxy = (x: number): number => Math.sign(x) * Math.abs(x) ** 0.55; // it goes all the way round, or the folds would come through at the corners; broad in front, and gathered where it hangs on its knob
      k.add(H.sheet(64, 14, (u, v) => { const a = u * Math.PI * 2, s = Math.sin(a), out = q * s, broad = 0.17 + 0.53 * (1 - clamp01((out + 0.25) / 1.25) ** 1.6), puff = 0.09 * Math.sin(v * Math.PI) + 0.028 * Math.sin(v * Math.PI * 6 + 1.4 * out) * (0.5 + 0.5 * out); return [q * (half - W / 2) + boxy(s) * (W / 2 + 0.2 + puff), y + (v - 0.5) * broad + (out > 0 ? 0.4 * out ** 2 : 0.16 * out), 1.92 + boxy(Math.cos(a)) * (0.66 + puff)]; }), H.cloth('fabric', '#2c858d', undefined, { id: 0.43 }));
      k.add(H.bar([q * (half + 0.4), y + 0.4, -0.45], [q * (half + 0.4), y + 0.4, 1.8], 0.07, 0.07, 10), H.metal(H.GOLD)); k.ball(0.2, H.metal(H.GOLD, [q * (half + 0.4), y + 0.2, 1.85], { seg: 20 }));
    }
  });
}

export interface Room { data: TrackData; /** How big the cup is. */ size: number; mess: Thing; tidy: Thing; /** The cup in bed; and later. */ prize: Thing; proof: Thing; mug: Thing; shelf: Thing; toy: Thing; /** One minute to, and seven. */ clocks: [Thing, Thing] }
/** Where the clock hangs: on the middle bar, in front of the morning. */
export const CLOCK = new THREE.Vector3(0, 9.4, -6.42);

export function room(prize: Prize, main: Hex, deep: Hex, size = 0.92): Room {
  const k = new TrackKit({ ...INFO.school, id: 'dawn' }, NIGHT), r: Room = { data: null as unknown as TrackData, size, mess: thing(), tidy: thing(), prize: thing(), proof: thing(), mug: thing(), shelf: thing(), toy: thing(), clocks: [thing(), thing()] };
  const loose = (name: string, t: Thing, build: () => void): void => { k.mover(name, { solid: false, castShadow: true, motion: (_t, p, q) => { p.copy(t.p); q.copy(t.q); }, build }); };
  k.mat('wall', { tex: 'wallpaper', color: '#e9785a', color2: '#f0936f', scale: 1.6 }); k.mat('panel', { tex: 'panelling', color: '#fff0d8', color2: '#f0d6b0' }); k.mat('floor', { tex: 'planks', color: '#b9744a', color2: '#8a4f34' }); k.mat('wood', { color: '#fff0d8' }); k.mat('seat', { tex: 'stripes', color: '#3f86a0', color2: '#f7e7c6', scale: 1.4 }); H.ready(k);

  // ---- what never moves: x = -40..40, the window in the middle
  k.box(110, 1, 60, { mat: 'floor', at: [0, -1, 20] }); k.wall([-55, -7.5], [55, -7.5], { mat: 'wall', h: 34, t: 1, openings: [-25, 0, 25].map((x) => ({ at: 55 + x, w: 14.3, y: SILL + 0.35, h: 12.3 })) }); k.box(110, 3.9, 0.5, { mat: 'panel', at: [0, 0, -6.8] });
  k.box(80, 3, 7, { mat: 'panel', at: [0, 0, -3] }); k.box(80.5, 0.35, 7.6, { mat: 'wood', at: [0, 2.9, -2.9] }); for (let i = -5; i <= 5; i++) cushion(k, i * 7.2); k.box(80, 0.4, 2.4, { mat: 'wood', at: [0, SILL - 0.42, -6.1] });
  for (const x of [-25, 0, 25]) { H.windowFrame(k, [x, SILL, -6.98], { w: 15, h: 13, view: 'none' }); curtains(k, x); }

  loose('mess', r.mess, () => mess(k)); loose('tidy', r.tidy, () => tidy(k)); loose('shelf', r.shelf, () => shelf(k)); loose('mug', r.mug, () => mug(k));
  loose('toy', r.toy, () => mouse(k, [0, 0, 0]));
  loose('prize', r.prize, () => k.group({ scale: size }, () => cup(k, prize, main, deep, 40))); loose('proof', r.proof, () => k.group({ scale: 2.15 }, () => cup(k, prize, main, deep)));
  r.clocks.forEach((t, i) => loose('clock', t, () => H.wallClock(k, [0, 0, 0], { r: 0.66, time: [6 + i, i ? 0 : 59], color: '#e2523f', tail: false })));
  k.mover('pendulum', { solid: false, motion: (t, p, q) => { p.copy(CLOCK).y -= 0.56; p.z += 0.05; q.setFromAxisAngle(Z, Math.sin(t * Math.PI) * 0.32); }, build: () => k.add(H.pipe([[0, 0.07, 0], [0, -0.3, 0], [-0.03, -0.53, 0], [0.07, -0.71, 0], [0.2, -0.7, 0], [0.24, -0.58, 0]], (t) => 0.063 - 0.016 * t, { step: 0.08, sides: 7 }), H.gloss('#e2523f')) });
  r.data = k.start([0, 0.1, 30], 0).main([{ p: [0, 0, 30] }, { p: [10, 0, 34] }, { p: [0, 0, 38] }, { p: [-10, 0, 34] }]).finish(); return r;
}
const Z = new THREE.Vector3(0, 0, 1);

// ----------------------------------------------------------------------------------------------- outside it

const TOWN = /* glsl */ `uniform float uDawn, uDay;
/** One street: how far above its roofs p is (negative: in a house), which house, whether in a window, how far below the eaves. */
vec4 street(vec2 p, float w, float s, float base, float tall){
  vec4 r = vec4(9., 0., 0., 0.);
  for(int k = -1; k <= 1; k++){
    float c = floor(p.x/w) + float(k), a = hash21(vec2(c, s)), b = hash21(vec2(c, s + 5.)), g = hash21(vec2(c, s + 9.)), mid = (c + .5 + (b - .5)*.3)*w, u = p.x - mid, h = w*(.31 + .13*g), wall = base + tall*a, up = w*(.22 + .16*b);
    float flat_ = step(g, .22), over = h + mix(.5, .12, flat_), k1 = 1. - abs(u)/over, roof = wall + mix(up*min(1., k1*(g > .6 ? 1.0 : 1.9)), .3, flat_), e = abs(u) < over ? p.y - roof : 9.;
    if(p.y < wall && abs(u) > h) e = 9.; if(abs(u - h*(b > .5 ? .5 : -.5)) < .36) e = min(e, p.y - wall - up*.75 - 1.1);
    if(e < r.x){ vec2 q = vec2(u/h*1.5, (p.y - wall)/1.9 + .95), f = abs(fract(q + .5) - .5); r = vec4(e, c + s*31., step(f.x, .16)*step(f.y, .27)*step(q.y, .5)*step(abs(q.x), 1.4)*(.01 + hash21(floor(q + .5) + vec2(c*17., s))), wall - p.y); }
  } return r;
}
/** Trees in the gardens: how far p is from the leaves (negative: among them), and how much sky they see there. */
vec2 trees(vec2 p, float w, float s, float base, float r){
  vec2 m = vec2(p.y - base, 0.);
  for(int k = -1; k <= 1; k++){
    float c = floor(p.x/w) + float(k), a = hash21(vec2(c, s)), b = hash21(vec2(c, s + 3.)), q = r*(.62 + .6*b); vec2 u = p - vec2((c + .5 + (a - .5)*.55)*w, base + q*(.15 + .5*a)); u.x /= .82 + .3*a; float e = length(u) - q*(1. + .045*sin(atan(u.y, u.x)*8. + c*3.) + .025*sin(atan(u.y, u.x)*15. + c));
    if(e < m.x) m = vec2(e, dot(u, vec2(-.45, .8))/q);
  } return m;
}`;
const VIEW = /* glsl */ `{
  vec2 p = vWorld.xy; float d = uDawn, h = (p.y - 3.)/46., br = fbm(p*vec2(.05, .16)) - .5;
  vec3 top = mix(vec3(.030,.052,.185), vec3(.230,.300,.640), d), mid = mix(vec3(.055,.100,.310), vec3(1.02,.480,.330), d), low = mix(vec3(.110,.185,.430), vec3(1.45,.930,.400), d);
  float y = clamp(h + br*.16, 0., 1.); vec3 sky = mix(mix(low, mid, smoothstep(.06, .34, y)), top, smoothstep(.24, .85, y));
  vec2 s = p*.52, id = floor(s); float r = hash21(id); if(r > .90){ vec2 q = fract(s) - .5 - (vec2(hash21(id + 7.), hash21(id + 13.)) - .5)*.6; float tw = .7 + .3*sin(uTime*(1. + 2.*fract(r*97.)) + r*400.); sky += vec3(.75,.85,1.)*smoothstep(.10*fract(r*31.) + .06, .0, length(q))*tw*(1. - smoothstep(.0, .55, d))*smoothstep(.1, .5, h); }
  { vec2 m = p - vec2(8.2, 17.6); float disc = smoothstep(1.55, 1.45, length(m))*smoothstep(1.42, 1.56, length(m - vec2(.85, .45))), k = 1. - smoothstep(.05, .5, d); sky = mix(sky, vec3(1.15,1.16,1.02), disc*k); sky += vec3(.20,.28,.50)*exp(-length(m)*.32)*k*.5; }
  // long thin clouds, lit from below when the time comes
  float bank = smoothstep(.52, .66, fbm(vec2(p.x*.022 + uTime*.002, p.y*.20)))*smoothstep(.06, .2, h)*smoothstep(.95, .5, h); sky = mix(sky, mix(vec3(.085,.135,.340), mix(vec3(1.55,.80,.45), vec3(.62,.38,.60), smoothstep(.1, .6, h)), d), bank*.75);
  vec2 sun = vec2(13.5, 3.5 + 9.*d); float sd = length(p - sun); sky += vec3(1.1,.62,.20)*d*(.80*exp(-sd*.085) + .22*smoothstep(26., 24., sd + br*5.)); sky = mix(sky, vec3(2.1,1.65,.90), smoothstep(5.2, 5.0, sd)*smoothstep(.12, .4, d));
  vec3 blue = mix(vec3(.80,.93,1.), vec3(.16,.50,.88), smoothstep(-.05, .75, y)); blue = mix(blue, vec3(1.), smoothstep(.50, .60, fbm(p*vec2(.045, .10) + 3.))*smoothstep(.10, .24, h)*.92); sky = mix(sky, blue, uDay);
  // hills, a church, two streets, gardens: whatever is nearer is darker, and between them lies the mist
  p.y += 3.3; vec3 mist = mix(mix(vec3(.105,.180,.420), vec3(1.30,.760,.420), d), vec3(.84,.94,.95), uDay), gold = vec3(1.5,.80,.30)*d*(1. - uDay)*exp(-abs(p.x - 13.5)*.05); float thick = mix(.8, .35, uDay);
  float hills = 12.8 + 3.0*sin(p.x*.055 + 1.) + 1.3*sin(p.x*.15 + 4.) + br*1.2; vec3 seen = mix(sky, mix(mix(mix(vec3(.066,.115,.320), vec3(.760,.400,.460), d), vec3(.40,.68,.60), uDay), mist, thick*smoothstep(hills, hills - 6., p.y)), smoothstep(.10, -.10, p.y - hills));
  { vec2 c = p - vec2(-12.5, 0.); float e = abs(c.x) < 1.25 ? c.y - 18.4 : 9.; e = min(e, abs(c.x) < 1.6 ? c.y - 18.4 - 5.2*(1. - abs(c.x)/1.6) : 9.); if(c.y < 18.4 && abs(c.x) > 1.25) e = 9.; float dial = length(c - vec2(0., 16.7));
    vec3 stone = mix(mix(vec3(.048,.080,.240), vec3(.470,.255,.400), d), vec3(.84,.74,.66), uDay); stone = mix(stone, mist, thick*smoothstep(17., 9., c.y)); stone += gold*(smoothstep(.75, 1.2, c.x) + .6*smoothstep(-.35, .0, e))*.5; stone = mix(stone, mix(vec3(1.2,.95,.50), vec3(1.), uDay), smoothstep(.78, .70, dial)); stone = mix(stone, vec3(.10,.08,.16), smoothstep(.09, .05, abs(c.x + .02))*step(16.6, c.y)*step(c.y, 17.3) + smoothstep(.10, .06, abs((c.x + .16) + (16.5 - c.y)*-.55))*step(c.y, 16.72)*step(16.32, c.y)); seen = mix(seen, stone, smoothstep(.06, -.06, e)); }
  for(int row = 0; row < 2; row++){
    vec4 q = row == 0 ? street(p, 6.3, 1., 9.4, 3.6) : street(p, 8.6, 2., 7.0, 2.7); float a = hash21(vec2(q.y, 3.)), wake = step(1.01 - mix(.07, .24, d), q.z);
    vec3 tint = row == 0 ? mix(mix(vec3(.046,.078,.235), vec3(.500,.270,.410), d), vec3(.80,.62,.50) + .16*(a - .5), uDay) : mix(mix(vec3(.030,.052,.170), vec3(.300,.165,.315), d), vec3(.93,.80,.62) + .2*(a - .5), uDay); tint *= .92 + .16*a;
    vec3 house = q.w < .06 ? mix(tint*.86, mix(vec3(.72,.28,.20), vec3(.30,.36,.50), step(.5, a)), uDay) : tint; house = mix(house, mist, thick*(row == 0 ? smoothstep(13., 6.5, p.y) : .75*smoothstep(10., 4., p.y))); house += gold*smoothstep(-.30, .0, q.x)*.55; house = mix(house, mix(mix(house*.74, vec3(1.30,.84,.32), wake*(1. - uDay)), vec3(.35,.45,.60), uDay), step(.005, q.z)); seen = mix(seen, house, smoothstep(.05, -.05, q.x));
  }
  for(int row = 0; row < 2; row++){
    vec2 q = row == 0 ? trees(p, 5.2, 21., 5.2, 2.3) : trees(p + vec2(2.2, 0.), 7.4, 33., 3.2, 2.7); float lit = step(.30, q.y + br*.5); vec3 leaf = row == 0 ? mix(mix(vec3(.026,.052,.150), vec3(.230,.150,.250), d), mix(vec3(.24,.52,.36), vec3(.42,.68,.38), lit), uDay) : mix(mix(vec3(.018,.036,.110), vec3(.130,.092,.200), d), mix(vec3(.17,.42,.30), vec3(.30,.57,.32), lit), uDay);
    leaf = mix(leaf, mist, thick*(row == 0 ? .5 : .28)*smoothstep(6.5, 1.5, p.y)); leaf += gold*smoothstep(-.35, .0, q.x)*.4; seen = mix(seen, leaf, smoothstep(.06, -.06, q.x));
  } col = seen; }`;

/** The town: from night (`dawn` 0) to sunrise (1), and what comes after that (`day` 1). Painted on one big sheet, without lines, for it is far away and not awake yet. */
export class Outside {
  readonly mesh: THREE.Mesh; readonly dawn = { value: 0 }; readonly day = { value: 0 };
  constructor() {
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(260, 120), createToonMaterial({ name: 'outside', shade: 'unlit', color: '#ffffff', ink: 0, uniforms: { uDawn: this.dawn, uDay: this.day }, fragmentPars: TOWN, finalHook: VIEW })); this.mesh.position.set(0, 30, -70); this.mesh.name = 'outside';
  }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/** The light on its way through the room, where the window lets it in and nobody is in its way: added up along every line of sight, with the help of the shadow map. */
export class Beams {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; readonly strength = { value: 0 }; private gfx: GfxRenderer;
  constructor(gfx: GfxRenderer) {
    this.gfx = gfx; const u = { ...sharedUniforms(), uBeam: this.strength };
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), overlayMaterial('sunbeams', /* glsl */ `
out vec3 vDir;
${VERT_LIB}
void main(){ vec3 e = vec3(position.x/projectionMatrix[0][0], position.y/projectionMatrix[1][1], -1.); vDir = transpose(mat3(viewMatrix))*e; gl_Position = vec4(position.xy, 0., 1.); }`, /* glsl */ `
precision highp float; precision highp sampler2DShadow;
layout(location = 0) out vec4 oColor;
in vec3 vDir;
uniform vec3 uSunDir, uSunColor; uniform sampler2DShadow uShadow0; uniform mat4 uShadowMat0; uniform float uShadowOn, uBeam;
${FRAG_LIB}
void main(){
  if(uShadowOn < .5) discard; vec3 a = (vec3(-14., 1., -6.6) - cameraPosition)/vDir, b = (vec3(14., 17., 5.) - cameraPosition)/vDir, lo = min(a, b), hi = max(a, b);
  float t0 = max(max(max(lo.x, lo.y), lo.z), .3), t1 = min(min(min(hi.x, hi.y), hi.z), sceneDist(gl_FragCoord.xy/uRes)); if(t1 <= t0) discard;
  float step_ = (t1 - t0)/24., t = t0 + step_*fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), sum = 0.;
  for(int i = 0; i < 24; i++){ vec3 p = cameraPosition + vDir*t; vec4 s = uShadowMat0*vec4(p, 1.); float thin = .55 + .9*noise3(p*vec3(.55, .8, .55) + vec3(uTime*.05, -uTime*.03, 0.)); sum += textureLod(uShadow0, vec3(s.xy, s.z), 0.)*thin*smoothstep(5., -2., p.z)*smoothstep(1., 4., p.y); t += step_; }
  float ahead = max(0., dot(normalize(vDir), uSunDir)); oColor = vec4(uSunColor*sum*step_*length(vDir)*uBeam*(.35 + .65*ahead*ahead*ahead), 0.);
}`, u)); this.mesh.frustumCulled = false; this.mesh.renderOrder = -20; gfx.overlay.add(this.mesh);
  }
  dispose(): void { this.gfx.overlay.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
