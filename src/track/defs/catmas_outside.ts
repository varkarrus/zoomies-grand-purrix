// THE NIGHT BEFORE CATMAS, part 9: the world outside the window. A village on a hill, up to its ears in snow, and somebody who is running a little late.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { bulb, gloss, paint } from './catmas_look.ts';
import { BULBS, C, LEDGE, ROOM, SILL, WINDOWS } from './catmas_plan.ts';

const DOWN = -92, UP = new Vector3(0, 1, 0), roll = new Quaternion(), SIDE = new Vector3(0, 0, 1);
/** Hills: x, z, radius, height above the valley. Everything out there stands on them. */
const HILLS: [number, number, number, number][] = [[70, 455, 235, 118], [-215, 500, 250, 142], [300, 560, 240, 128], [20, 790, 420, 205]];
const ground = (x: number, z: number): number => HILLS.reduce((y, [a, b, r, h]) => { const d = 1 - ((x - a) ** 2 + (z - b) ** 2) / (r * r); return d > 0 ? Math.max(y, DOWN + h * Math.sqrt(d)) : y; }, DOWN);

export function outside(k: TrackKit, santa = true): void {
  // three curtains of snow, the nearest with flakes one can tell apart
  k.mat('flakes', { color: '#ffffff', shade: 'glow', emissive: 0.1, ink: 0, double: true, glsl: 'vec2 c = vec2(uv.x + sin(uv.y*.12 + time*.5)*1.2, uv.y + time*7.)/5.6; vec2 g = floor(c); vec2 h = hash22(g); vec2 q = fract(c) - .22 - .56*h; float a = atan(q.y, q.x) + time*(h.x - .5)*2.; float d = length(q)*(1.15 + .42*cos(a*6.)); if(h.y > .82 || d > .035 + .055*h.x*h.x) discard;' });
  const white = { mat: 'snow', tint: '#b4c2f2' as Hex };
  k.deco(() => {
    k.box(1700, 2, 900, { mat: 'snow', at: [0, DOWN - 2, 600], world: true, tint: '#8794d6' }); for (const [x, z, r, h] of HILLS) k.ball(r, { ...white, at: [x, DOWN, z], scale: [1, h / r, 1], seg: 34 });
    const walls: Hex[] = ['#8a5a68', '#5f6b9c', '#a0785a', '#6d5a8c', '#4f7a86', '#93606a']; let n = 0;
    for (const [x, z, s] of [[-250, 330, 1.2], [-205, 345, 1], [-168, 322, 1.1], [-132, 352, 0.95], [-222, 385, 1.05], [-180, 392, 1.1], [-140, 400, 1], [-262, 430, 1.1], [-30, 318, 1.15], [6, 296, 1], [44, 306, 1.1], [128, 300, 1.05], [166, 318, 1.15], [-14, 356, 1], [22, 344, 1.05], [142, 350, 1], [184, 368, 1.05], [214, 402, 1], [-52, 372, 1], [262, 420, 1.1], [300, 392, 1.15], [340, 430, 1], [-96, 300, 1], [100, 268, 0.95], [-60, 262, 1.05]] as V3[]) {
      const i = n++, w = 22, h = 15 + ((i * 5) % 4) * 3; k.group({ at: [x, ground(x, z) - 4, z], rot: ((i * 47) % 50) - 25, scale: s }, () => {
        k.box(w, h + 4, 18, paint(walls[i % 6])); k.prism(w + 5, 13, 22, { ...white, at: [0, h + 4, 0], rot: i % 2 ? 90 : 0 }); k.box(3.4, 10, 3.4, paint('#6d4650', { at: [w * 0.28, h + 9, 0] })); k.box(4.4, 1.4, 4.4, { ...white, at: [w * 0.28, h + 19, 0] });
        for (let c = 0; c < 3; c++) for (let r = 0; r < (h > 19 ? 2 : 1); r++) if ((i + c * 2 + r) % 4) k.box(3.4, 4.4, 0.6, { mat: 'warm', at: [(c - 1) * 6.4, 7.5 + r * 8, -9.1] }); k.box(4, 7.6, 0.6, paint('#4a2b36', { at: [(i % 3 - 1) * 6.4, 4, -9.2] }));
      });
    }
    // firs, a few of them with a hat of snow
    for (let i = 0; i < 46; i++) { const x = -320 + ((i * 97) % 690), z = 262 + ((i * 61) % 210), y = ground(x, z); if (y < DOWN + 4 || (Math.abs(x - 78) < 34 && z < 420)) continue; const s = 0.8 + ((i * 13) % 5) * 0.16; k.group({ at: [x, y - 2, z], scale: s }, () => { for (let r = 0; r < 3; r++) k.cone(8.4 - r * 2.2, 12, { mat: r === 2 && i % 3 ? 'snow' : 'needles', tint: '#8fb4c4', at: [0, 2 + r * 6.4, 0], sides: 7 }); }); }
    // the church, right under the moon, and the lamps on the way up to it
    const cx = 78, cz = 372, y = ground(cx, cz) - 3; k.group({ at: [cx, y, cz], rot: 8 }, () => {
      const stone = '#8c86b4' as Hex; k.box(24, 62, 24, paint(stone)); k.box(28, 3, 28, { ...white, at: [0, 62, 0] }); k.box(20, 15, 20, paint(stone, { at: [0, 65, 0] })); for (const x of [-4.4, 4.4]) k.box(4.6, 9.6, 0.6, { mat: 'warm', at: [x, 67.6, -10.2] }); k.cone(17, 46, { ...white, at: [0, 80, 0], sides: 4, rot: 45 }); k.ball(1.8, gloss(C.gold, { at: [0, 127, 0], seg: 8 })); k.extrude([[-4, 0], [-1, 1.7], [2, 1.2], [4.4, 2.6], [4, 0], [4.4, -2.6], [2, -1.2], [-1, -1.7]], 0.6, gloss(C.gold, { at: [0, 131, 0] })); // the weathercock is a fish
      k.cyl(7, 0.8, { mat: 'warm', at: [0, 48, -12.2], rot: [90, 0, 0], sides: 20 }); k.box(0.9, 5.6, 0.4, paint(C.ink, { at: [-0.6, 48, -13], rot: [0, 0, 8] })); k.box(1.2, 3.8, 0.4, paint(C.ink, { at: [0, 48, -13], rot: [0, 0, 1] })); for (const [x, h] of [[0, 30], [-6, 27], [6, 27]]) k.box(3.8, h * 0.44, 0.6, { mat: 'warm', at: [x, 14, -12.2] });
      k.box(28, 30, 54, paint(stone, { at: [0, 0, 38] })); k.prism(34, 21, 56, { ...white, at: [0, 30, 38] }); for (const s of [-1, 1]) for (const z of [22, 36, 50]) k.box(0.6, 15, 4.4, { mat: 'warm', at: [s * 14.1, 8, z] });
    });
    for (let i = 0; i < 15; i++) { const u = i / 14, x = -8 + u * 82 + Math.sin(u * 9) * 17, z = 236 + u * 116, h = ground(x, z); k.cyl(0.5, 9, paint(C.ink, { at: [x, h - 1, z], sides: 5 })); k.ball(2, { mat: 'lamp', tint: '#ffcf7a', at: [x, h + 9, z], seg: 7 }); }
    // everybody out there has a tree as well. Nobody has climbed it
    const tx = 24, tz = 262, ty = ground(tx, tz) - 2; for (let r = 0; r < 4; r++) k.cone(16 - r * 3.4, 19, { mat: 'needles', at: [tx, ty + 4 + r * 10.4, tz], sides: 10 }); for (let i = 0; i < 34; i++) { const u = i / 34, a = i * 2.4, r = 14.6 * (1 - u) + 1; bulb(k, [tx + Math.sin(a) * r, ty + 7 + u * 41, tz + Math.cos(a) * r], i, 1.15); } k.ball(3, { mat: 'lamp', tint: '#ffe08a', at: [tx, ty + 56, tz], seg: 9 });
    for (const [z, d] of [[153, 0], [168, 3], [190, 8]]) k.quad([-90, -30, z + d], [110, -30, z + d], [110, 110, z + d], [-90, 110, z + d], { mat: 'flakes', uvAt: [z, z * 2] });
  });
  facade(k); if (santa) sleigh(k);
}

/** The house from outside: bricks, shutters with a cat cut out of them, icicles, and a robin who has a scarf. */
function facade(k: TrackKit): void {
  const z = ROOM.z1 + 1.5, top = 122, y0 = LEDGE.y - 1; k.deco(() => {
    const wall = (a: number, b: number, y: number, h: number): void => { k.box(b - a, h, 0.8, { mat: 'brick', at: [(a + b) / 2, y, z + 0.2], world: true, tint: '#c9c0e2' }); }; const E = [-92, ...[...WINDOWS].reverse().flat(), 108]; for (let i = 0; i < E.length; i += 2) wall(E[i] + (i ? 2.4 : 0), E[i + 1] - (i < E.length - 2 ? 2.4 : 0), y0, SILL + 62 - y0); wall(-92, 108, SILL + 64, top - SILL - 64);
    k.box(208, 3, 9, { mat: 'white', at: [8, top - 3, z + 3.6] }); k.box(210, 3.4, 9.6, { mat: 'snow', at: [8, top, z + 4.7] });
    for (let i = 0; i < 46; i++) k.cone(0.9 + ((i * 7) % 4) * 0.2, 4 + ((i * 13) % 7) * 1.5, { mat: 'milk', tint: '#bcd2ff', at: [-90 + i * 4.35, top - 2.6, z + 7], rot: [180, 0, 0], sides: 5 });
    for (const [a, b] of WINDOWS) { k.box(b - a + 7, 1.8, 3.4, { mat: 'snow', at: [(a + b) / 2, SILL + 65, z + 1.6] }); for (let i = 0; i < 7; i++) k.cone(0.55, 2.2 + ((i * 5) % 4) * 0.9, { mat: 'milk', tint: '#bcd2ff', at: [a - 1 + i * 5, SILL + 65.2, z + 2.6], rot: [180, 0, 0], sides: 4 }); for (const [x, s] of [[a - 2.6, -1], [b + 2.6, 1]]) k.group({ at: [x, SILL, z + 1], rot: s * -9 }, () => { for (const y of [0, 32]) { k.box(3.2, 29.6, 0.7, paint(C.green, { at: [s * 1.7, y, 0] })); k.box(1.6, 24, 0.9, paint('#2c8a5a', { at: [s * 1.7, y + 2.8, 0] })); k.extrude([[-1.1, 1.2], [-0.8, -0.3], [0, -0.7], [0.8, -0.3], [1.1, 1.2], [0.5, 0.75], [-0.5, 0.75]], 1.1, { mat: 'warm', at: [s * 1.7, y + 20, 0] }); } }); }
    // the robin
    k.group({ at: [32, LEDGE.y, 146.4], rot: 210, scale: 1.25 }, () => { k.ball(1.7, paint('#8a6a4c', { at: [0, 1.9, 0], seg: 12, scale: [0.95, 0.95, 1.2] })); k.ball(1.3, paint('#e8553c', { at: [0, 1.9, 0.9], seg: 10 })); k.ball(1.1, paint('#8a6a4c', { at: [0, 3.8, 0.4], seg: 10 })); k.cone(0.26, 0.9, paint(C.gold, { at: [0, 3.8, 1.3], rot: [90, 0, 0], sides: 5 })); for (const s of [-1, 1]) { k.ball(0.17, paint(C.ink, { at: [s * 0.5, 4.1, 1.25], seg: 5 })); k.cyl(0.1, 0.7, paint(C.ink, { at: [s * 0.5, 0, 0.3], sides: 4 })); } k.torus(1.05, 0.34, { mat: 'scarf', at: [0, 3, 0.3], seg: 12, sides: 5 }); k.box(1.1, 0.24, 2.4, paint('#6f5238', { at: [0, 2.2, -2.2], rot: [-18, 0, 0] })); });
  });
}

/** He crosses the moon every three quarters of a minute, looking for the right chimney. On the last lap he finds it, and that is why there are boots in the fireplace. */
function sleigh(k: TrackKit): void {
  const dark: Hex = '#191338', at = new Vector3(), to = new Vector3(), every = 46; const path = (u: number, p: Vector3): void => { p.set(330 - u * 640, 84 + 34 * Math.sin(u * Math.PI) + 3 * Math.sin(u * 26), 430); }, land = (u: number, p: Vector3): void => { p.set(250 - 240 * u, 96 + 92 * u * u, 430 - 330 * u); };
  k.mover('sleigh', { solid: false, motion: (t, p, q, ctx) => { const home = ctx.finalT >= 0, f = home ? land : path, u = home ? Math.min(1, ctx.finalT / 15) : ((((t + 9) / every) % 1) + 1) % 1; f(u, at); f(u + 0.004, to); p.copy(at); if (home && u >= 1) p.y = -400; to.sub(at).normalize(); q.setFromAxisAngle(UP, Math.atan2(-to.z, to.x)).multiply(roll.setFromAxisAngle(SIDE, Math.asin(to.y))); }, build: () => {
    const paintIt = paint(dark, { id: 0.9 }), leap: [number, number][] = [[-3.4, 1.6], [-4.2, 2.9], [-3.6, 3], [-2.8, 2.2], [0.6, 2.4], [2, 3.4], [2, 4.6], [2.6, 3.9], [3.4, 4], [3.9, 4.6], [4, 3.4], [4.7, 2.9], [3.4, 2.3], [2.7, 1.4], [4.4, 0.5], [4, 0], [2, 0.8], [-1.6, 0.8], [-3.4, -0.8], [-4, -0.5], [-2.6, 0.9]];
    for (let i = 0; i < 4; i++) k.group({ at: [16 + i * 11.4, i % 2 ? 0.9 : -0.3, (i % 2) * 1.6], rot: [0, 0, i % 2 ? 7 : -3], scale: 1.12 }, () => { k.extrude(leap, 1.6, paintIt); for (const s of [-1, 1]) k.tube([[2.6, 4.2, s * 0.4], [2.2, 6, s * 1.1], [3.2, 7.4, s * 1.3]], 0.22, { ...paintIt, sides: 3 }); }); k.ball(0.9, { mat: 'lamp', tint: BULBS[0], at: [55.6, 4.4, 1.6], seg: 7 }); // reindeer are not to be had for love or money. These are cats with branches on
    k.tube([[7, 4, 0], [22, 3, 0], [50, 3.6, 0]], 0.16, { ...paintIt, sides: 3 }); k.extrude([[-9, 1.4], [-10, 9], [-8.6, 9.4], [-6.4, 4.6], [3.6, 4.4], [6, 7.4], [7.4, 7], [6.4, 1.4]], 6, paintIt); k.tube([[-11, 0, 2.6], [7, -0.3, 2.6], [10, 1.4, 2.6], [9, 3.4, 2.6]], 0.4, { ...paintIt, sides: 4 }); k.ball(4.4, { ...paintIt, at: [-5.6, 9.6, 0], seg: 10 });
    k.ball(3, { ...paintIt, at: [0.4, 7.4, 0], seg: 10 }); k.ball(2.1, { ...paintIt, at: [0.8, 11.6, 0], seg: 10 }); for (const s of [-1, 1]) k.cone(0.8, 1.9, { ...paintIt, at: [0.8, 12.8, s * 1.1], sides: 4 }); k.cone(1.7, 3.6, { ...paintIt, at: [0.2, 13, 0], rot: [0, 0, 34], sides: 7 }); k.ball(0.7, { ...paintIt, at: [-1.9, 15.8, 0], seg: 6 });
  } });
}
