// Silent Pill, part 6: the treatment room. The scales, the cold table, the bath somebody forgot to turn off, the medicine cabinet, and the way into the duct.
import { Quaternion, Vector3 } from 'three';
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { BOTTLE, CREAM, DARK, gloss, INK, JADE, lamp, matte, metal, MINT, PILL, RED, SKY, STEEL_, vec, WHITE, YELLOW } from './vet_look.ts';
import { bulb, floor, inTurn, plate, shell, tubes } from './vet_parts.ts';
import { DUCT, SCALES, SHELF, SHELF1, SHELF2, STEEL, TABLE, TOP, TREAT } from './vet_plan.ts';

/** The level of the bath water, and the two rubber ducks one can cross it on. The second one squeaks, and throws. */
export const BATH = 3, DUCKS: readonly { at: V3; rot: number }[] = [{ at: [-87.4, BATH, -80.8], rot: 8 }, { at: [-84.6, BATH, -56.6], rot: 22 }];
/** The curtain of the bath, from the table to its pelmet, and the pole from there right across the room to the top of the cabinet. */
export const CURTAIN = { x: -119, z: -112, top: 27 } as const;
export const RAIL: V3[] = [[-109.9, CURTAIN.top - 0.35, -88.9], [-103.4, 26.9, -79.8], [-93, 28.4, -71], [-78, 31, -62], [-62, 33.8, -52], [-46, 36.2, -42.4], [-32, 37.9, -34.4], [-22, 38.5, -30.8], [-13, 38.7, -30]];
/** Up there the wall is padded: one comes off it like a ball off a cushion, and lands where the pole begins. */
const CUSHION = { at: [-126.4, CURTAIN.top, CURTAIN.z] as V3, from: -90, turn: 125 };

/** `ceil: null` = the room has no ceiling (the Backside comes in through it). */
export function treat(k: TrackKit, o: { ceil?: string | null } = {}): void {
  const R = TREAT; floor(k, R, 'lino', -0.14);
  shell(k, R, { wall: 'tiled', tint: '#e4efe6', t: 1, ceil: o.ceil, e: [{ c: -112, w: 28, h: 24, frame: null }, { c: -30, w: 14.6, h: 11, y: TOP - 0.2, frame: null }] });
  tubes(k, [[-20, R.h, -112], [-60, R.h, -112], [-100, R.h, -100], [-100, R.h, -52], [-60, R.h, -48], [-24, R.h, -48], [-60, R.h, -80]], 90, 16); for (const [x, z] of [[-24, -110], [-78, -104], [-104, -58], [-52, -44], [-10, -46]]) k.light([x, 44, z], '#f2ffe8', { radius: 56, intensity: 0.95 });
  k.light([-24, 12, -112], '#ff5a48', { radius: 24, intensity: 0.8 });
}

/** Everybody has to. The needle swings, the board says it out loud, and then the spring lets go. */
/** `spring: false` = nobody is thrown anywhere. */
export function scales(k: TrackKit, o: { spring?: boolean } = {}): void {
  const [x, , z] = SCALES; k.road([{ p: [-7, 0, z], w: 9 }, { p: [x - 1.5, 0.5, z], w: 9 }], { mat: 'line', thick: 0.6, straight: true, step: 4 });
  k.box(11, 0.9, 19, { ...metal('#e8efec', [x - 7, 0.1, z]), surf: o.spring === false ? undefined : { type: 'bounce', power: 36, foot: 'metal' }, round: 0.3 }); k.deco(() => { for (const s of [-1, 1]) { k.box(9.6, 0.12, 0.7, { ...lamp(RED, [x - 7, 1, z + s * 8.6]) }); k.box(0.7, 0.12, 17.8, { ...lamp(RED, [x - 7 + s * 4.6, 1, z]) }); for (const f of [-1, 1]) k.ball(1.7, { ...matte('#5a6a70', [x - 7 + s * 1.7, 1, z + f * 2.4]), scale: [1.25, 0.06, 0.62], seg: 14 }); } });
  // walls of the weighing booth
  k.box(56, 5, 1.6, { mat: 'gloss', tint: '#9fc9b4', at: [-13, -0.14, -101], surf: 'slick' }); k.box(56, 10, 0.6, { mat: 'glass', at: [-13, 4.8, -101] }); k.box(56, 1, 1.4, { ...metal(STEEL_, [-13, 14.6, -101]), surf: 'slick' }); k.blocker(56, 14, 1.4, { at: [-13, 15, -101] });
  k.box(48, 13, 9.4, { mat: 'gloss', tint: '#8fbfa8', at: [-17, -0.14, -127], surf: 'slick', round: 0.4 }); k.deco(() => { for (let i = 0; i < 5; i++) { k.box(8.6, 10.6, 0.5, { ...gloss('#b4dcc8', [-37 + i * 9.6 + 0.6, 1, -122.2]), round: 0.3 }); k.ball(0.5, { ...metal('#e8d8a0', [-34 + i * 9.6 + 0.6, 6, -121.7]), seg: 8 }); } });
  // the dial
  k.group({ at: DIAL, rot: 90 }, () => { for (const s of [-1, 1]) k.box(0.9, TREAT.h - DIAL[1] - 6, 0.9, { ...metal(STEEL_, [s * 4, 6, -1]) }); k.cyl(7, 2, { ...gloss(CREAM, [0, 0, -1]), rot: [90, 0, 0], sides: 32 }); k.deco(() => { k.torus(7, 0.7, { ...metal('#e0c070', [0, 0, 1.1]), rot: [90, 0, 0], seg: 32, sides: 8 }); for (let i = 0; i < 9; i++) { const a = -2.2 + (i * 4.4) / 8; k.box(0.4, 1.4, 0.3, { ...matte(i > 5 ? RED : INK, [Math.sin(a) * 5.4, Math.cos(a) * 5.4 - 0.2, 1.1]), rot: [0, 0, (-a * 180) / Math.PI] }); } }); });
  k.mover('needle', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(DIAL[0] + 1.5, DIAL[1], DIAL[2]); const a = 1.5 + 0.7 * Math.sin(t * 2.1) + 0.24 * Math.sin(t * 7.3); q.setFromAxisAngle(FORWARD, -a).premultiply(EAST); }, build: () => { k.box(0.55, 6, 0.3, { ...matte(RED, [0, -0.8, 0]) }); k.ball(0.8, { ...matte(INK, [0, 0, 0]), seg: 10 }); } });
  k.board({ at: [DIAL[0] + 0.6, DIAL[1] + 11.6, DIAL[2]], rot: 90, size: [26, 6.4], fg: '#ffd84a', bg: '#1c1a22', small: '#ff9a8a', glow: 1.1, words: (t) => inTurn(WEIGHTS, t, 2.6) }); k.box(28, 8.4, 0.8, { ...matte(DARK, [DIAL[0], DIAL[1] + 7.4, DIAL[2]], { rot: 90 }), solid: false });
  plate(k, 'NEXT!', [-13, 10, -100.1], 0, [10, 4], { fg: WHITE, bg: RED });
}
const DIAL: V3 = [-47, 29, -112], FORWARD = new Vector3(0, 0, 1), EAST = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2);
const WEIGHTS = [{ big: '4.2 KG', small: 'OF WHICH FLUFF: 3.9' }, { big: 'OH DEAR.', small: 'a little more than last time' }, { big: '6.8 KG', small: 'big-boned, are we' }, { big: '1 CAT', small: 'exactly' }, { big: 'ONE AT A TIME', small: 'that means you' }, { big: '7.1 KG', small: 'we do not have to tell anybody' }, { big: 'STAND STILL', small: 'please. PLEASE' }];

/** Cold. It is always cold. */
export function table(k: TrackKit): void {
  k.matLike('steeltop', 'metal', { scale: 1, foot: 'metal', glsl: `float a = abs(uv.x), w = fwidth(uv.x) + .02, wy = fwidth(uv.y) + .02; float s = noise(vec2(uv.x*3., uv.y*.35)), t = floor(uv.y + .5), L = mod(t, 10.) < .5 ? 1.9 : mod(t, 5.) < .5 ? 1.3 : .75; albedo = ${vec('#c9d9dd')}*(.80 + .26*s); albedo = mix(albedo, ${vec('#2f4a52')}, smoothstep(.10 + wy, .10, abs(uv.y - t))*smoothstep(8.1 - L - w, 8.1 - L, a)*step(a, 8.1)*smoothstep(1.2, .3, wy)); albedo = mix(albedo, ${vec('#5fc4a4')}, smoothstep(w, -w, abs(a - 6.) - .34)); albedo = mix(albedo, ${vec('#f8ffff')}, .5*smoothstep(.25, .0, abs(fract(uv.x*.09 + uv.y*.05) - .5) - .12)); emissive += albedo*mix(vec3(.17), vec3(.30,.14,.08), uWear.x); albedo = mix(albedo, albedo*${vec('#e09a70')}, uWear.x*.8);` });
  const P = STEEL.pts.map((q) => ({ p: q.p, w: q.w + 0.6 })); P.push({ p: [-114, TABLE, -61.4], w: 7.6 }); k.road(P, { mat: 'steeltop', thick: 0.9, side: 'metal', step: 2 });
  for (const s of [-1, 1]) k.sweep(P, (f) => { const u = s * (f.w - 0.7), r: [number, number][] = [[u, -8.4], [u, -0.9]]; return s < 0 ? r : [...r]; }, { mat: 'tableside', tint: '#a9c9bc', smooth: false, step: 3 });
  // glass where one might slide off: all along the outside of the bend, and on the inside once the ducks are behind one
  const G = P.slice(STEEL.marks.get('table')! - 1); for (const [s, a] of [[1, 9], [-1, 4]] as const) { const Q = G.slice(a); k.sweep(Q, (f) => { const u = s * (f.w + 0.1), r: [number, number][] = [[u, -0.8], [u, 3], [u + s * 0.4, 3], [u + s * 0.4, -0.8]]; return s > 0 ? r : r.reverse(); }, { mat: 'glass', step: 2, smooth: false }); k.sweep(Q, (f) => { const u = s * (f.w + 0.3); return [[u - 0.4, 3], [u - 0.4, 3.5], [u + 0.4, 3.5], [u + 0.4, 3]]; }, { mat: 'metal', tint: '#eef4f4', step: 2, smooth: false, solid: false }); }
  k.box(1.4, 7.6, 18, { mat: 'gloss', tint: '#ffcf7a', at: [-41.7, -0.3, -112] }); k.box(1.4, 1, 19.4, { ...metal('#f4faf8', [-41.6, TABLE - 1.05, -112]) });
  plate(k, 'COLD?  YES.', [-41.02, 4, -112], 90, [13, 3.4], { fg: SKY, bg: '#24303a' });
  // north of it: a splashback with everything a vet needs
  k.box(76, 9.4, 11, { mat: 'gloss', tint: '#8fbfa8', at: [-79, -0.14, -126.6], surf: 'slick' }); k.group({ at: [-66, 9.4, -125] }, () => {
    k.group({ at: [0, 1.4, 0], rot: [0, 0, 90] }, () => thermometer(k, 26)); for (const x of [-8, 8]) k.box(2, 1.2, 4, { mat: 'gloss', tint: JADE, at: [x - 1, 0, 0] });
  }); plate(k, 'THERMOMETER\n(don’t ask)', [-66, 16.5, -131.8], 0, [14, 4.6], { fg: RED });
  // the picture of somebody's inside, on the light box
  k.box(30, 20, 1, { ...matte(DARK, [-72, 20, -131.6]), solid: false }); k.box(28, 18, 0.5, { ...lamp('#4f8fc8', [-72, 21, -130.9]), solid: false }); xray(k, [-72, 29, -130.5]); plate(k, 'IT’S ONLY A HAIRBALL', [-72, 42.4, -131.8], 0, [20, 3], { fg: INK, bg: '#d8f0ff' });
}
/** The instrument itself, `L` long, lying along its x (bulb at y = 0). */
export function thermometer(k: TrackKit, L: number): void {
  k.deco(() => { k.cyl(1.35, L, { mat: 'glass', at: [0, -L / 2 + 1, 0], sides: 14 }); k.ball(1.9, { ...lamp('#ff2a3a', [0, -L / 2 + 0.4, 0]), seg: 14 }); k.cyl(0.62, L * 0.62, { ...lamp('#ff3a48', [0, -L / 2 + 1, 0]), sides: 9 }); k.ball(1.5, { ...gloss(SKY, [0, L / 2 + 0.8, 0]), seg: 12 }); for (let i = 0; i < 12; i++) k.box(i % 3 ? 0.9 : 1.6, 0.18, 0.2, { ...matte(INK, [0.4, -L / 2 + 5 + (i * (L - 8)) / 12, 1.3]) }); k.cyl(1.5, 2, { ...metal('#e8f0f0', [0, -L / 2 + 1.4, 0]), sides: 14 }); });
}
/** A cat from the side, bones only, and in the middle something round that is smiling. */
function xray(k: TrackKit, at: V3): void {
  const bone = (a: V3, b: V3, r = 0.42): void => { k.tube([a, b], r, { ...lamp('#e8f8ff'), sides: 6, straight: true, step: 30 }); };
  k.group({ at }, () => k.deco(() => {
    k.tube([[-9.6, 4.6, 0], [-7.6, 5.6, 0], [-5, 3, 0], [0, 3.4, 0], [5, 2.6, 0]], 0.5, { ...lamp('#e8f8ff'), sides: 6, step: 1.2 }); k.ball(2.5, { ...lamp('#dff4ff', [7.6, 3.6, 0]), seg: 14, squash: 0.85 }); for (const s of [0, 1]) k.cone(0.8, 2, { ...lamp('#dff4ff', [6.7 + s * 1.9, 5.4, 0]), sides: 4 }); k.ball(0.6, { ...matte('#2f6fa8', [8.3, 3.9, 2.2]), seg: 8 });
    for (let i = 0; i < 6; i++) k.torus(2.5, 0.22, { ...lamp('#cfeaff', [-3.6 + i * 1.5, 1, 0]), rot: [90, 0, 0], scale: [0.3, 1, 0.9 + 0.12 * Math.sin(i)], seg: 14, sides: 5 }); for (const x of [-5.4, -4.2, 3.6, 4.8]) { bone([x, 2.2, 0], [x - 0.8, -1.8, 0]); bone([x - 0.8, -1.8, 0], [x + 0.2, -5.4, 0]); bone([x + 0.2, -5.4, 0], [x + 1.6, -5.6, 0], 0.34); }
    k.ball(1.7, { ...matte('#1f3f6a', [0, 0.6, 0.9]), seg: 14 }); for (const s of [-1, 1]) k.ball(0.3, { ...lamp('#ffffff', [s * 0.6, 1.1, 2.4]), seg: 6 }); k.torus(0.7, 0.13, { ...lamp('#ffffff', [0, 0.4, 2.35]), rot: [90, 0, 0], arc: Math.PI, seg: 8, sides: 4 });
  }));
}

/** The bath: it has been running since this morning. There are ducks. One of them has a fin. */
/** `pole: false` = without the pole across the room. */
export function bath(k: TrackKit, o: { pole?: boolean } = {}): RouteNode[] {
  const [x0, x1, z0, z1] = [TREAT.x0, TREAT.x1, -101, -38];
  k.mat('suds', { color: '#bfe8e4', shade: 'water', scale: 9, spec: 0.7, ink: 0.4, surf: 'water', foot: 'water', glsl: `vec2 q = wpos.xz*.10; float n = noise(q + vec2(time*.10, time*.06)) + .5*noise(q*2.4 - time*.12), f = smoothstep(.86, .98, n), b = smoothstep(.10, .0, abs(n - .72)); vec3 c = mix(${vec('#5fb8b4')}, ${vec('#d8fff4')}, .45*f + .3*b); c = mix(c, ${vec('#ffffff')}, step(.76, noise(wpos.xz*.55 + time*.05))*.55); c = mix(c, mix(${vec('#0f2a22')}, ${vec('#6fd08a')}, .6*f + .4*b), uWear.x); albedo = c; emissive = c*(.24 + .2*uWear.x);` });
  k.quad([x0, BATH, z1 + 18], [x1, BATH, z1 + 18], [x1, BATH, z0], [x0, BATH, z0], { mat: 'suds' });
  // the tub at the end of the table, and its curtain
  const C = CURTAIN; k.box(28, 7.6, 15, { mat: 'gloss', tint: '#f4f6ee', at: [-105.8, -0.14, C.z - 2], round: 1.2, surf: 'slick' }); k.box(29, 1.1, 5.4, { ...gloss('#ffffff', [-105, 6.95, C.z + 6]), round: 0.4 }); k.box(29, 1.1, 2, { ...gloss('#ffffff', [-105, 6.95, C.z - 10]), round: 0.4 });
  k.box(26, 0.2, 13, { mat: 'suds', at: [-106, 7.4, C.z - 2.4], surf: { type: 'puddle', foot: 'water' } }); k.box(28, 0.7, 5.6, { mat: 'planks', tint: '#c89a68', at: [-106, TABLE - 0.66, C.z] }); plate(k, 'BATH', [-103, 11.6, -121], 0, [9, 3.2], { fg: WHITE, bg: SKY });
  k.mat('drape', { color: '#dff2ee', double: true, scale: 1, surf: { type: 'scratch', foot: 'cloth' }, glsl: `vec2 p = vec2(wpos.z + 112., wpos.y - 8.); float fold = .5 + .5*sin(p.x*1.9 + .5*sin(p.y*.2)); vec2 q = p*.24; q.x += .5*mod(floor(q.y), 2.); vec2 c = fract(q) - .5; float body = length(c*vec2(1.5, 2.7) - vec2(.05, 0.)) - .28, tail = max(abs(c.y) - (-.10 - c.x)*.9, abs(c.x + .24) - .10), w = fwidth(q.x) + .01; albedo *= .84 + .2*fold; albedo = mix(albedo, ${vec('#6fc0cc')}, .6*smoothstep(w, -w, min(body, tail)));
    float a = .22*sin(time*1.4) + .5; vec2 e = vec2(5.4, 6.), d = vec2(-sin(a), cos(a)), r = p - e; float along = dot(r, d), side = dot(r, vec2(d.y, -d.x)); float arm = max(abs(side) - 1.05 + .02*along, abs(along - 4.) - 5.), hand = length(r - d*9.) - 1.7; vec2 g = r - d*9.; float gs = g.x*.94 + g.y*.34, gu = -g.x*.34 + g.y*.94; float brush = max(abs(gs + 2.6) - 5.2, abs(gu - .9) - .7), hair = max(abs(gs + 5.2) - 2.7, abs(gu + 1.) - 1.5*(.75 + .25*step(.5, fract(gs*1.7)))); float sh = min(min(arm, hand), min(brush, hair)); float head = length((p - vec2(8.4, 7.4))*vec2(1., .85)) - 3.3; sh = min(sh, head); albedo = mix(albedo, ${vec('#3f6a74')}, .72*smoothstep(.35, -.35, sh)*(.8 + .2*fold)); emissive += albedo*.22; albedo = mix(albedo, albedo*${vec('#e0785a')}, .85*uWear.x);` });
  k.box(0.8, C.top - TABLE + 0.6, 24, { mat: 'drape', at: [C.x - 0.4, TABLE - 1, C.z], solid: true }); k.box(11, 1, 30, { mat: 'planks', tint: '#e8dcc0', at: [-124.6, C.top - 1, C.z + 1] }); k.box(0.9, 2.8, 30, { mat: 'gloss', tint: JADE, at: [C.x - 0.05, C.top - 3.4, C.z + 1], surf: 'scratch' });
  const kick = F.kickTurn(k, { ...CUSHION, w: 15, h: 9, mat: 'sponge' }); k.group({ at: [-116.1, C.top - 0.05, -97.6], rot: kick.out }, () => { k.box(15, 1, 21, { mat: 'planks', tint: '#e8dcc0', at: [0, -1, 0] }); k.box(15.6, 1, 0.8, { mat: 'gloss', tint: JADE, at: [0, -1.1, 10.2], surf: 'slick' }); k.deco(() => { for (const s of [-1, 1]) for (const f of [-1, 1]) k.cyl(0.22, TREAT.h - C.top, { ...metal(STEEL_, [s * 7, 0, f * 9.4]), sides: 6 }); }); });
  if (o.pole !== false) { k.rail(RAIL, { mat: 'metal', tint: '#f0f4ee', r: 0.34 }); k.deco(() => { for (const i of [1, 3, 5, 7]) { const [x, y, z] = RAIL[i]; k.cyl(0.24, TREAT.h - y, { ...metal(STEEL_, [x, y, z]), sides: 6 }); } for (const [x, y, z] of RAIL.slice(2, 7)) k.torus(0.9, 0.16, { ...metal('#e8d8a0', [x, y - 0.2, z]), rot: [90, 53, 0], seg: 10, sides: 4 }); }); }
  // the taps, and who left them on
  k.deco(() => { k.tube([[-94, 10, -124.6], [-94, 13, -124], [-94, 13.4, -120], [-94, 11.4, -118.8]], 1, { ...metal('#f0d890'), sides: 10 }); k.cyl(0.55, 4, { mat: 'suds', at: [-94, 7.4, -118.8], sides: 8 }); });
  for (const [i, { at: [x, y, z], rot }] of DUCKS.entries()) F.float(k, `duck${i}`, { at: [x, y - 2, z], level: () => y, draft: 0.6 * i, bob: 0.3, phase: i * 2, rot, build: () => duck(k, i) });
  // round and round goes the fin
  k.mover('fin', { solid: false, motion: (t, p, q) => { const a = t * 0.42; p.set(-30 + 22 * Math.cos(a), BATH - 0.2 + 0.3 * Math.sin(t * 2), -70 + 17 * Math.sin(a)); q.setFromAxisAngle(UP, -a); }, build: () => { k.extrude([[-3.2, -1], [3.4, -1], [2.6, 1.8], [2.9, 5.2], [0.6, 4.4], [-1.6, 2]], 0.7, { ...matte('#5a6f7c', [0, 0, -0.35]), rot: 90 }); k.ball(1, { ...matte(YELLOW, [0, -0.9, -3.6]), scale: [2.2, 1.4, 1.5], seg: 12 }); } });
  plate(k, 'NO DIVING.\nTHERE IS SOMETHING IN HERE\n(soap)', [-8, 9, -39.05 + 0.6], 180, [22, 7], { fg: RED, bg: '#f4ecd6' }); plate(k, 'YOU’RE GOING TO NEED\nA BIGGER TOWEL', [-30, 12, -37.95], 180, [22, 5], { fg: BOTTLE, bg: MINT }); return kick.nodes;
}
/** A rubber duck to stand on, looking the way it lies. */
function duck(k: TrackKit, i: number): void {
  k.group({ scale: i ? [1.3, 1.1, 1.5] : [1.2, 1, 1.3] }, () => duckShape(k, i)); if (i) ring(k);
}
/** The one that throws cannot swim. Her rubber ring throws as well: the first duck bobs, and whoever comes off it low used to run into this one's side. A little harder than her back, because it begins further down. */
function ring(k: TrackKit): void {
  const at = (a: number, x: number, z: number, y: number): V3 => [Math.sin(a) * x, y, Math.cos(a) * z], n = 28, band = (x0: number, z0: number, y0: number, x1: number, z1: number, y1: number, power: number): void => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; k.quad(at(a, x1, z1, y1), at(b, x1, z1, y1), at(b, x0, z0, y0), at(a, x0, z0, y0), { mat: '', only: 'collision', surf: { type: 'bounce', power, foot: 'cloth' } }); } };
  band(6.1, 10.55, 3.74, 7.1, 12, 3.3, 48); band(7.1, 12, 3.3, 8.6, 13.5, 2, 50);
  for (let i = 0; i < 10; i++) k.tube(Array.from({ length: 5 }, (_, j) => at(((i + j / 4) / 10) * Math.PI * 2, 6.95, 11.95, 2.42)), 1.35, { ...gloss(i % 2 ? WHITE : RED, [0, 0, 0]), sides: 12, step: 1.2, solid: false });
}
function duckShape(k: TrackKit, i: number): void {
  const y = i ? '#ffcf3a' : '#ffd95a'; k.ball(1, { ...gloss(y, [0, 0.6, 0]), scale: [5.6, 3, 8.4], seg: 20, surf: { type: 'road', foot: 'cloth' }, solid: false }); k.cyl(i ? 4.7 : 5.2, 1.4, { ...gloss(y, [0, 2, 0]), scale: [1, 1, 1.5], sides: 18, only: 'collision', surf: i ? { type: 'bounce', power: 48, foot: 'cloth' } : { type: 'road', foot: 'cloth' } }); if (i) k.torus(2.6, 0.5, { ...lamp(RED, [0, 3.45, 0]), seg: 20, sides: 6, solid: false }); k.cyl(4.4, 0.24, { ...gloss('#fff0b0', [0, 3.3, 0]), scale: [1, 1, 1.5], sides: 18, solid: false });
  k.deco(() => { k.ball(2.5, { ...gloss(y, [-6.4, 4.4, 4.4]), seg: 14 }); k.cone(1, 1.9, { ...gloss('#ff8a3a', [-6.8, 4.1, 6.6]), rot: [90, 0, 0], sides: 8, scale: [1.3, 1, 0.6] }); for (const s of [-1, 1]) k.ball(0.42, { ...matte(INK, [-6.4 + s * 1.15, 5.1, 6.4]), seg: 7 }); k.cone(1.6, 3, { ...gloss(y, [0, 1.6, -7.6]), rot: [-58, 0, 0], sides: 8 }); });
}
const UP = new Vector3(0, 1, 0);

// ------------------------------------------------------------------------------------------ the medicine cabinet

/** A bottle of pills: glass one can see the pills in, a white lid, a label. `h` = how tall. */
export function pills(k: TrackKit, at: V3, h: number, tint: Hex, text: string, o: { rot?: number; lid?: Hex; solid?: boolean } = {}): void {
  const r = h * 0.36; k.group({ at, rot: o.rot ?? 0 }, () => { k.cyl(r, h * 0.8, { ...gloss(tint, [0, 0, 0]), sides: 18, surf: 'slick', solid: o.solid }); k.cyl(r * 0.82, h * 0.07, { ...gloss(tint, [0, h * 0.8, 0]), sides: 18, solid: false }); k.cyl(r * 0.95, h * 0.17, { ...gloss(o.lid ?? '#f8f8f2', [0, h * 0.85, 0]), sides: 14, flat: true, surf: 'slick', solid: o.solid }); k.cyl(r * 1.015, h * 0.42, { ...matte('#fbf6e2', [0, h * 0.18, 0]), sides: 18, solid: false, open: true }); });
  const a = ((o.rot ?? 0) * Math.PI) / 180; k.sign({ at: [at[0] + Math.sin(a) * r * 1.03, at[1] + h * 0.39, at[2] + Math.cos(a) * r * 1.03], rot: o.rot ?? 0, size: [r * 1.5, h * 0.3], text, fg: INK, font: 'display' });
}
/** `popped: true` = the blister pack has been used up: it is flat, and nothing throws anybody. */
export function cabinet(k: TrackKit, o: { popped?: boolean } = {}): void {
  k.mat('shelf', { color: '#ffffff', scale: 1, foot: 'tile', spec: 0.4, glsl: `vec2 q = wpos.xz; vec2 g = q/3.2, c = floor(g), f = fract(g) - .5, wf = fwidth(g) + .001; float ch = mod(c.x + c.y, 2.), d = length(f*vec2(1., 1.15) + vec2(0., .10)) - .15; for (int i = 0; i < 3; i++) d = min(d, length(f - vec2((float(i) - 1.)*.20, .15 + .06*(1. - abs(float(i) - 1.)))) - .075); albedo = mix(${vec('#f6ecc8')}, ${vec('#ecdca6')}, ch)*(.92 + .10*noise(q*.4)); albedo = mix(albedo, ${vec('#d9b86c')}, ch*smoothstep(wf.x, -wf.x, d)*.8); emissive += albedo*mix(vec3(.15), vec3(.30,.14,.08), uWear.x); albedo = mix(albedo, albedo*${vec('#e09a70')}, uWear.x*.8);` }); k.matLike('cabside', 'gloss', { color: '#7fb39c', surf: 'slick' });
  // first shelf: along the west wall, round the corner, along the south wall
  k.box(29, SHELF1 - 1, 40.9, { mat: 'cabside', at: [-115.5, -0.1, -40.95], top: 'cabside' }); k.box(39, SHELF1 - 1, 17, { mat: 'cabside', at: [-81.5, -0.1, -29.5] });
  k.box(29.8, 1.1, 41.4, { mat: 'shelf', at: [-115.1, SHELF1 - 1.1, -40.8] }); k.box(38.7, 1.1, 17.8, { mat: 'shelf', at: [-80.85, SHELF1 - 1.1, -29.9] }); k.box(27, SHELF1 - TABLE - 1, 0.9, { mat: 'gloss', tint: '#ffcf7a', at: [-114.6, TABLE - 0.1, -61.7] }); // the step up: it has to be climbable, unlike all the rest
  // the last corner of it, cut round, so that nobody ends up in it
  for (const [x, z, r] of [[-124, -27, 135]] as const) k.box(16, 24, 8, { mat: 'cabside', at: [x, SHELF1, z], rot: r });
  k.group({ at: [-121.1, SHELF1, -29.9], rot: 135 }, () => { k.box(11.6, 20.4, 0.5, { ...matte('#fbf6e2', [0, 1.6, 0.1]), solid: false }); k.box(12.6, 21.4, 0.3, { ...matte(BOTTLE, [0, 1.1, 0]), solid: false }); for (const [t, y, h] of [['E', 18.4, 5], ['A T', 13.7, 3.6], ['T U N A', 10, 2.5], ['A L L  O F  I T', 7.2, 1.7], ['closer. closer. too close', 5.2, 1.1]] as const) k.sign({ at: [0, y, 0.72], size: [10.6, h], text: t, fg: INK, font: 'serif' }); k.sign({ at: [0, 3, 0.72], size: [8.4, 1.5], text: 'EYE TEST', fg: RED, font: 'display' }); });
  // the blister pack: eight pills, and every one of them goes pop
  const [bx, , bz] = SHELF.end; if (!o.popped) k.box(13, 0.7, 13.4, { ...metal('#eef2f4', [bx + 3.4, SHELF1, bz]), surf: { type: 'bounce', power: 34, foot: 'metal' }, round: 0.2 }); if (!o.popped) for (const i of [0, 1]) for (const j of [0, 1, 2]) k.ball(2.2, { mat: 'gloss', tint: [PILL, '#ffd23f', '#6fd0e8'][(i + j) % 3], at: [bx + 0.3 + i * 6.2, SHELF1 + 0.55, bz - 4.3 + j * 4.3], part: 0.5, squash: 0.5, seg: 14, surf: { type: 'bounce', power: 34, foot: 'cloth' } });
  // second shelf, the post, and the top
  k.box(78, SHELF2 - 1, 17, { mat: 'cabside', at: [-23, -0.1, -29.5] }); k.box(54, 1.1, 17.8, { mat: 'shelf', at: [-35.2, SHELF2 - 1.1, -29.9] }); k.box(1, SHELF2 - SHELF1 - 1, 17.4, { mat: 'gloss', tint: '#ffcf7a', at: [-61.8, SHELF1 - 0.1, -29.6] });
  k.box(40, 12, 0.7, { mat: 'gloss', tint: '#ffcf7a', at: [-41.6, SHELF2 - 13.2, -38.2] }); k.box(36, SHELF1 - BATH + 0.4, 0.7, { mat: 'gloss', tint: '#ffcf7a', at: [-81.4, BATH - 1.4, -38.6] }); // and whoever does not quite make it from the duck gets hold of this
  k.box(24, 4.1, 0.4, { mat: 'glass', at: [-20, SHELF2 - 0.1, -38.4] }); k.box(24, 0.5, 0.8, { ...metal('#eef4f4', [-20, SHELF2 + 4, -38.4]), solid: false });
  k.box(1.2, TOP - SHELF2 - 0.5, 14, { mat: 'sisal', at: [-7.9, SHELF2, -30] }); k.box(22, TOP - SHELF2 - 1.1, 17, { mat: 'cabside', at: [4, SHELF2, -29.5] }); k.box(23, 1.1, 17.8, { mat: 'shelf', at: [3.6, TOP - 1.1, -29.9] });
  for (const z of [-37.6, -22.4]) k.box(2, TOP - SHELF2 + 5, 1.6, { mat: 'gloss', tint: '#8a5a3a', at: [-7.6, SHELF2, z], surf: 'slick' });
  plate(k, 'SCRATCHING POST\nDISPLAY ONLY. DO NOT.', [-8.75, TOP + 7.2, -30], -90, [15, 4.2], { fg: RED }); k.box(1, 5, 16, { mat: 'gloss', tint: '#8a5a3a', at: [-8, TOP + 4.8, -30], solid: false }); for (const z of [-37.6, -22.4]) k.box(1.4, 6, 1.2, { mat: 'gloss', tint: '#8a5a3a', at: [-7.6, TOP + 4, z], solid: false });
  // the back of the cabinet, up to the ceiling: more shelves, and more medicine than anybody can take
  k.box(142, 1, 7, { mat: 'cabside', at: [-59, 45, -24.6] }); k.box(142, 8, 0.6, { mat: 'cabside', at: [-59, 46, -21.6], solid: false });
  const row: [number, number, Hex, string][] = [[-120, 6.4, '#ff7f96', 'HICC-\nUPS'], [-110, 7, '#6fd0e8', 'DIGNITY\n(sold out)'], [-99, 5.6, '#ffd23f', 'PURR\nFORTE'], [-88, 7.4, '#9a7ae0', 'NINTH LIFE\n(last one)'], [-77, 6, '#7ad6a0', 'CATNIP\n500 mg'], [-65, 7, '#ff9a4a', 'WORMS\n(pro)'], [-54, 6, '#f8f0d8', 'PLACEBO\n(tuna)'], [-43, 7.2, '#e85a6a', 'COURAGE\nexternal use'], [-31, 6, '#5ab0e0', 'SIT. STAY.\n(for dogs)'], [-20, 7, '#ffd23f', 'CURIOSITY\n(careful)'], [-9, 6.2, '#b9a4dc', 'NAPS\n20 h']];
  for (const [x, h, tint, text] of row) pills(k, [x, 46, -25.4], h, tint, text, { rot: 180, solid: false });
  // what stands on the shelves one runs along: along the wall, never in the way
  for (const [x, y, h, tint, text] of [[-104, SHELF1, 7, '#ff9a4a', 'ANTI-\nWOOF'], [-55, SHELF2, 9, '#7ad6a0', 'HAIRBALLS\nto go'], [-46.6, SHELF2, 7, '#ff7f96', 'LOVE\n1 x daily'], [-24, SHELF2, 10, '#9a7ae0', 'MEOW-\nLOX'], [-15.4, SHELF2, 6.6, '#ffd23f', 'HUSH']] as const) pills(k, [x, y, y === SHELF1 ? -23.4 : -23.2], h, tint, text, { rot: 180 });
  for (const [z, h, tint, text] of [[-54, 7, '#6fd0e8', 'VERY\nBITTER'], [-46, 8, '#e85a6a', 'JUST\nONE']] as const) pills(k, [-127, SHELF1, z], h, tint, text, { rot: 90 });
  for (const x of [-98, -58, -34]) bulb(k, [x, 44.4, -27], '#fff0c0', 0.7); k.light([-92, 26, -34], '#fff0c8', { radius: 30, intensity: 0.8 }); k.light([-34, 34, -34], '#fff0c8', { radius: 30, intensity: 0.8 });
}

// ------------------------------------------------------------------------------------------------- the air duct

/** `back: true` = the pad pushes the other way. */
export function duct(k: TrackKit, o: { back?: boolean } = {}): void {
  const P = DUCT.pts.map((q) => ({ p: q.p, w: q.w })), T = P.slice(4), W = 7.2, H = 10.6;
  k.road(P.slice(3), { mat: 'ductfloor', thick: 0.12, step: 2 }); k.box(12, 0.12, 13, { mat: 'ductfloor', at: [3.4, TOP - 0.02, -30] });
  k.sweep(T, [[W, -0.6], [W, H], [-W, H], [-W, -0.6]], { mat: 'duct', smooth: false, step: 3 }); k.sweep(T, [[-W, -0.4], [W, -0.4]], { mat: 'duct', step: 3 });
  // ribs, slats of light, and what lives up here
  const R = k.curve(T, { step: 1 }), n = Math.floor(R.length / 9); k.prop('slat', () => k.deco(() => { k.box(0.2, 5.4, 6.6, matte('#20303a')); for (let i = 0; i < 4; i++) k.box(0.35, 0.7, 6, { mat: 'tube', at: [0.12, 0.7 + i * 1.2, 0], rot: [0, 0, 18] }); }), { shadow: false });
  for (let i = 0; i <= n; i++) { const f = R.at(Math.min(R.length - 0.5, i * 9 + 1)), yaw = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI; k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: yaw }, () => { k.deco(() => { for (const s of [-1, 1]) k.box(0.6, H, 1.1, { mat: 'duct', tint: '#a9b8ba', at: [s * (W - 0.2), 0, 0] }); k.box(2 * W - 0.2, 0.6, 1.3, { mat: 'duct', tint: '#a9b8ba', at: [0, H - 0.55, 0] }); }); for (const s of [-1, 1]) if ((i + (s > 0 ? 0 : 1)) % 2) k.place('slat', { at: [s * (W - 0.12), 2.4, 4.6], rot: s > 0 ? 180 : 0, solid: false }); }); }
  for (const u of [0.12, 0.42, 0.7, 0.95]) { const f = R.at(R.length * u); k.light([f.pos.x, f.pos.y + 7, f.pos.z], '#e8ffe0', { radius: 22, intensity: 1 }); }
  k.boostPad([DUCT.pts[12].p[0] + 4, DUCT.pts[12].p[1] + 0.24, DUCT.pts[12].p[2]], o.back ? [1.8, -98, 0] : [-1.8, 82, 0], { w: 6, l: 7 });
  const [ex, ey, ez] = DUCT.end; k.box(16, 1.2, 1, { mat: 'gloss', tint: YELLOW, at: [ex, ey - 1.26, ez + 0.6] });
}
