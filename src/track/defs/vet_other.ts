// Silent Pill, part 8: the other side. For two laps only its light comes in under a door. On the last one the way home leads through it: bridges of grating round the shaft
// the lift hangs in, nothing on the outside, and at the end a fan that blows everybody up through the floor of the ward.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { BLOOD_ORANGE, lamp, metal, vec, YELLOW } from './vet_look.ts';
import { band, scrawl, studs } from './vet_parts.ts';
import { blades } from './vet_below.ts';
import { DEEP, FAN, HOLE, OTHER, UPWARDS, VOID, WARD } from './vet_plan.ts';

const Z = new Vector3(0, 0, 1);
export function other(k: TrackKit): void {
  const R = VOID, low = -R.h, base = low;
  // the dark it all hangs in; its ceiling is the floor of the building
  k.wall([R.x0 - 2, R.z0 - 1], [R.x1 + 2, R.z0 - 1], { mat: 'abyss', h: R.h - 0.2, t: 2, y: base }); k.wall([R.x0 - 2, R.z1 + 1], [R.x1 + 2, R.z1 + 1], { mat: 'abyss', h: R.h - 0.2, t: 2, y: base }); k.wall([R.x1 + 1, R.z0], [R.x1 + 1, R.z1], { mat: 'abyss', h: R.h - 0.2, t: 2, y: base }); k.wall([R.x0 - 0.7, R.z0], [R.x0 - 0.7, R.z1], { mat: 'abyss', h: R.h - 0.3, t: 1, y: base });
  k.box(R.x1 - R.x0 + 4, 1.6, WARD.z0 - R.z0 - 2, { mat: 'abyss', at: [(R.x0 + R.x1) / 2, -1.8, (WARD.z0 - 2 + R.z0) / 2] }); k.box(WARD.x1 - R.x0 + 12, 1, 5, { mat: 'abyss', at: [(R.x0 + R.x1) / 2, -1.2, 75.6] });
  for (const [x0, x1] of [[R.x0 + 2, WARD.x0 - 2], [WARD.x1 + 2, R.x1 + 2]]) k.box(x1 - x0, 1.6, R.z1 - WARD.z0 + 2, { mat: 'abyss', at: [(x0 + x1) / 2, x0 < 60 && x1 < 60 ? 17.4 : -1.8, (R.z1 + WARD.z0) / 2] });
  k.box(R.x1 - R.x0, 1, R.z1 - R.z0, { mat: 'glowpit', at: [(R.x0 + R.x1) / 2, low - 1, (R.z0 + R.z1) / 2], surf: 'kill' });
  // the threshold of the other door, and then nothing
  k.box(9, 1.2, 24, { mat: 'metal', tint: '#c88a5a', at: [55.6, -1.24, 54] }); k.deco(() => { for (const s of [-1, 1]) k.box(9, 1.4, 1, { mat: 'hazard', at: [55.6, -0.1, 54 + s * 11.6] }); });
  for (const s of [-1, 1]) k.wall([51.9, 54 + s * 12.4], [60, 54 + s * 12.4], { mat: 'rust', h: 19, t: 1.4, y: -1.2 });
  k.sign({ at: [92.8, 5.4, 54], rot: -90, size: [20, 9.4], text: 'WATCH YOUR STEP.\nTHERE ISN’T ONE.', fg: '#ffd84a', bg: '#2a0f0c', border: '#ff6a2a', font: 'display', shape: 'round', glow: 1.2 });
  // the bridges
  band(k, OTHER, 'bridge', 0, OTHER.pts.length - 1, { thick: 0.9, side: 'metal' }); const P = OTHER.pts.map((q) => ({ p: q.p, w: q.w })); for (const s of [-1, 1]) k.sweep(P, (f) => { const u = s * (f.w - 0.2), r: [number, number][] = [[u, -0.1], [u + s * 0.7, 0.85], [u + s * 1.3, 0.85], [u + s * 1.3, -1.6]]; return s > 0 ? r : r.reverse(); }, { mat: 'metal', tint: '#d8825a', smooth: false, step: 3 });
  studs(k, OTHER, { every: 11, off: 11, both: true, from: 0.03, to: 0.97 });
  const C = k.curve(OTHER.pts, { step: 1 }); k.deco(() => { for (let i = 0; i < 15; i++) { const f = C.at((C.length * (i + 0.5)) / 15), yaw = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI; k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: yaw }, () => { k.box(20, 1.4, 1.6, { ...metal('#7a4636', [0, -2.4, 0]) }); for (const s of [-1, 1]) if (s < 0 || i % 2) k.cyl(0.28, 19.6, { ...metal('#a86a4e', [s * 10.6, -2, 0]), sides: 5 }); }); } });
  // on the inside: the wall of the shaft. A strip of it is worn smooth by somebody who was in a hurry
  k.sweep(P, [[-10.9, 19.4], [-10.9, -26]], { mat: 'rust', step: 3 }); k.sweep(P, [[-10.5, 6.6], [-10.5, 2.2]], { mat: 'vein', step: 3 });
  // cages on chains that go up and down, very slowly
  for (let i = 0; i < 5; i++) { const at: V3 = [[132, 0, 66], [172, 0, 34], [172, 0, -36], [178, 0, -96], [92, 0, -128]][i] as V3; k.mover(`hanging${i}`, { solid: false, motion: (t, p, q) => { p.set(at[0], DEEP + 1 + 2.4 * Math.sin(t * 0.4 + i * 1.9), at[2]); q.setFromAxisAngle(UP, 0.3 * Math.sin(t * 0.7 + i)); }, build: () => { k.cyl(0.24, 5.6, { ...metal('#8a5a44', [0, 11, 0]), sides: 5 }); k.box(9, 0.8, 9, metal('#9a5f46')); k.box(9, 0.8, 9, metal('#9a5f46', [0, 10.4, 0])); for (let j = 0; j < 12; j++) { const a = (j / 12) * Math.PI * 2; k.cyl(0.2, 10, { ...metal('#b8785a', [Math.max(-4.2, Math.min(4.2, Math.sin(a) * 6)), 0.6, Math.max(-4.2, Math.min(4.2, Math.cos(a) * 6))]), sides: 5 }); } for (const s of [-1, 1]) k.ball(0.6, { ...lamp('#ffd84a', [s * 1.2, 5, 2.4]), seg: 8 }); } }); }
  // the fan: under the ward, big as a carousel
  const [fx, fy, fz] = FAN; k.torus(16, 1.8, { ...metal('#c87a4e', [fx, fy + 1.6, fz]), seg: 36, sides: 8, solid: false }); k.cyl(15, 0.5, { mat: 'glowpit', at: [fx, fy - 5, fz], sides: 30, surf: 'road', solid: false });
  k.mover('bigfan', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(fx, fy, fz); q.setFromAxisAngle(Z, t * 5.2); q.premultiply(LIE); }, build: () => blades(k, 15, 7) });
  k.zone('cannon', [fx, DEEP + 8, fz - 3], [30, 34, 19], { path: UPWARDS, power: 1.9 }); k.zone('trigger', [fx, DEEP + 4, fz - 18], [20, 12, 10], { name: 'sfx:steam' });
  k.mat('draught', { color: '#ffb48a', shade: 'glass', alpha: 0.16, double: true, ink: 0, glsl: `float a = fract(wpos.y*.05 - time*1.6 + .3*noise(vec2(atan(wpos.z - 12., wpos.x - 66.)*4., 1.))); alpha *= smoothstep(.0, .5, a)*smoothstep(1., .6, a)*smoothstep(2., -14., wpos.y)*uWear.x; emissive += ${vec('#ff9a5a')}*.5;` });
  k.cyl(13, 24, { mat: 'draught', at: [fx, fy + 3, fz], open: true, sides: 24, r2: 10, solid: false });
  k.light([fx, fy + 6, fz], '#ff5a2a', { radius: 44, intensity: 2 }); for (const [x, z] of [[78, 56], [128, 58], [160, 10], [160, -60], [112, -104], [66, -60]]) k.light([x, DEEP + 10, z], '#ff8a4a', { radius: 40, intensity: 1.5 });
  // the hole in the floor has a rim one can see from below
  k.deco(() => { for (const [x, z, w, d] of [[(HOLE.x0 + HOLE.x1) / 2, HOLE.z0 - 0.4, HOLE.x1 - HOLE.x0 + 2, 1], [(HOLE.x0 + HOLE.x1) / 2, HOLE.z1 + 0.4, HOLE.x1 - HOLE.x0 + 2, 1], [HOLE.x0 - 0.4, (HOLE.z0 + HOLE.z1) / 2, 1, HOLE.z1 - HOLE.z0], [HOLE.x1 + 0.4, (HOLE.z0 + HOLE.z1) / 2, 1, HOLE.z1 - HOLE.z0]]) k.box(w, 0.5, d, { mat: 'hazard', at: [x, -2.6, z] }); });
  scrawl(k, 'THERE WAS A DOOR HERE.\nIT IS A CAT FLAP NOW.', [VOID.x1 - 0.2, DEEP + 13, 0], -90, [44, 9], '#ffb46a', 'brush'); scrawl(k, 'FAN CLUB  ↑', [66, DEEP + 12, 73.6], 180, [20, 5], '#ffb46a', 'brush');
}
const UP = new Vector3(0, 1, 0);
const LIE = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
export function otherPaints(k: TrackKit): void {
  k.mat('hazard', { tex: 'hazard', color: YELLOW, color2: '#2a1a1c', scale: 4 }); k.matLike('vein', 'cork', { color: BLOOD_ORANGE, surf: F.VEIN, shade: 'glow', scale: 1, glsl: `float c = wpos.y + ${(-DEEP - 4.4).toFixed(1)}, w = fwidth(uv.y) + fwidth(c) + .02, a = fract((uv.y + abs(c)*.9)/7. - time*1.1), ar = smoothstep(.0, w*.2, a)*smoothstep(.34, .34 - w*.2, a), rim = smoothstep(1.95 - w, 1.95, abs(c)); vec3 worn = mix(${vec('#7a3a20')}, ${vec('#a85a30')}, noise(vec2(uv.y*.5, c*3.))); albedo = mix(worn, ${vec('#ffc45a')}, max(ar, rim*.8)); emissive = albedo*mix(.22, .8, max(ar, rim*.6));` });
  k.mat('glowpit', { color: '#ffffff', shade: 'glow', emissive: 1, ink: 0, glsl: `float n = fbm(wpos.xz*.035 + vec2(time*.05, -time*.03)), m = noise(wpos.xz*.09 - time*.12); albedo = mix(${vec('#2a0706')}, ${vec('#ff6a24')}, smoothstep(.35, .8, n)*.8 + .2*m*m); emissive = albedo*.9;` });
}
