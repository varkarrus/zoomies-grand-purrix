// HOMEROOM STRETCH, part 7: Neko High. Shoe lockers, stairs, a corridor, the experiment in the science room and what it has done to the roof, and the clock that says how late it is.
import { Quaternion } from 'three';
import type { BoardWords, Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { goldfishBowl } from '../props/home.ts';
import { BUTTER, CREAM, flat, GREEN, INK, LAND_X, NAVY, PINK, RED, SCHOOL, SPIN, TEAL, TOAST, YELLOW, Y } from './homeroom_plan.ts';
import { LEAP, LIFT } from './homeroom_road.ts';

const { x0, x1, z0, z1, lane1, lane2, stairs, lab } = SCHOOL, H = Y.hill, U = Y.upper, R = Y.roof;

/** The landing at the top of the stairs ends at this wall. */
export const LANDING_X = 45;

function schoolPaints(k: TrackKit, lit = false): void {
  // cream walls, and windows in long rows; the science room shows by its colour
  k.mat('facade', { color: '#fff1d8', glsl: `float gx = fract(uv.x/7.), gy = (wpos.y - 26.)/13., f = fract(gy); albedo *= .97 + .05*noise(uv*.2); float win = step(.3, f)*step(f, .78)*step(.08, gx)*step(gx, .92), bar = step(.03, abs(gx - .5))*step(.018, abs(f - .62));
    vec3 sky = mix(vec3(.30,.52,.78), vec3(.62,.86,.96), f*.7 + .4*step(.5, fract((uv.x + wpos.y)*.09))); vec3 cur = mix(vec3(1.,.93,.80), vec3(.98,.76,.82), step(.5, hash21(vec2(floor(uv.x/7.), floor(gy)))));
    albedo = mix(albedo, bar > .5 ? mix(sky, cur, .75*step(gx, .08 + .22*hash21(vec2(floor(uv.x/7.), floor(gy) + 7.)))) : vec3(1.), win); albedo = mix(albedo, vec3(.42,.60,.55), step(.93, f)); ${lit ? 'float late = win*step(.45, hash21(vec2(floor(uv.x/7.), floor(gy) + 3.))); albedo = mix(albedo, vec3(1.,.80,.45), late*.8); emissive += vec3(1.,.66,.28)*.55*late;' : ''}` });
  k.mat('hall', { color: '#ffffff', spec: 0.3, foot: 'wood', glsl: `float d = min(abs(wpos.z + 98.), abs(wpos.z + 130.)), row = floor(uv.y/1.1), plank = hash21(vec2(row, floor(uv.x/9. + hash21(vec2(row, 2.))))); albedo = vec3(.90,.64,.38)*(.9 + .16*plank)*(1. - .16*step(fract(uv.y/1.1), .06));
    albedo = mix(albedo, vec3(.98,.98,.95), step(7.1, d)*step(d, 7.5)); albedo = mix(albedo, vec3(.35,.70,.52), step(7.5, d)*step(d, 8.4));
    #ifdef CEL
    { // the morning lies on the floor in the shape of the windows, four panes each
      float z = wpos.z + (wpos.z > -114. ? 98. : 130.), q = (wpos.x - z*1.04)/12.5, f = abs(fract(q) - .5)*12.5, e = fwidth(z)*.8 + .02, g = abs(z + .4);
      gGap = smoothstep(3.3 + e, 3.3 - e, f)*smoothstep(4.6 + e, 4.6 - e, g)*smoothstep(.16 - e, .16 + e, f)*smoothstep(.16 - e, .16 + e, g)*step(-74., wpos.x);
    }
    #endif
    ` });
  k.mat('lockers', { color: '#ffffff', glsl: `vec2 g = uv/vec2(2.6, 2.1), c = floor(g), q = fract(g); float h = hash21(c); albedo = mix(vec3(.55,.76,.90), vec3(.97,.86,.68), step(.84, h)); albedo *= 1. - .35*(1. - step(.06, q.x)*step(q.x, .94)*step(.08, q.y)*step(q.y, .93)); albedo = mix(albedo, vec3(1.), step(length(q - vec2(.8, .5)), .07)); albedo = mix(albedo, vec3(1.,.55,.7), step(.955, h)*step(abs(q.x - .5), .22)*step(abs(q.y - .45), .2)); ` });
  k.mat('steam', { color: '#ffffff', shade: 'glow', emissive: 0.15, alpha: 0.7, ink: 0, scale: 1, glsl: 'float rim = abs(dot(normalize(cameraPosition - wpos), n)), f = fbm(vec2(uv.x*.3 + sin(uv.y*.4 - time*1.2)*.3, uv.y*.16 - time*.6)); alpha *= smoothstep(.2, .9, rim)*smoothstep(.4, .7, f)*smoothstep(16., 6., uv.y)*smoothstep(0., 1.5, uv.y);' });
  k.mat('board', { color: '#3f7f64', glsl: 'albedo *= .92 + .16*fbm(uv*vec2(.5, .16));' });
}

function shell(k: TrackKit, down = false): void {
  const w = x1 - x0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, wall = { mat: 'facade', t: 1.2, y: H - 0.5, h: R - H + 0.44 } as const;
  k.wall([x0, z1], [x1, z1], wall); k.wall([x1, z0], [x0, z0], wall); k.wall([x1, z1], [x1, z0], wall); k.wall([x0, z0], [x0, z1], { ...wall, openings: [{ at: lane1 - z0, w: 15, h: 11, frame: 'paint', frameW: 1.2 }] });
  // floors; the stairwell and the science room go through
  k.box(w, 1, z1 - z0, { mat: 'hall', at: [xm, H - 0.96, zm] });
  const slabOf = (a: number, b: number, c: number, d: number, y: number, mat: string, bottom = 'paint') => k.box(b - a, 1, d - c, { mat, bottom, at: [(a + b) / 2, y - 1, (c + d) / 2] });
  slabOf(x0, stairs[0], z0, z1, U, 'hall'); slabOf(stairs[0], stairs[1], z0, lane1 - 9, U, 'hall'); slabOf(stairs[1], x1, z0, z1, U, 'hall');
  // the roof, with the hole the experiment has made
  const [hx0, hx1, hz0, hz1] = [-74, -34, -132, -92]; slabOf(hx1, x1, z0 - 1, z1 + 1, R, 'paving', 'paint'); slabOf(x0 - 1, hx0, z0 - 1, z1 + 1, R, 'paving'); slabOf(hx0, hx1, z0 - 1, hz0, R, 'paving'); slabOf(hx0, hx1, hz1, z1 + 1, R, 'paving');
  k.deco(() => { for (const [x, z, a, b, r] of ([[hx0, -112, 7, 40, 24], [hx1, -112, 7, 40, -24], [-54, hz0, 40, 7, 0], [-54, hz1, 40, 7, 0]] as const).filter(([x]) => !down || x !== hx1 /* there one goes in */)) k.box(a, 0.4, b, { mat: 'glass', at: [x, R + 1.6, z], rot: [z === hz0 ? -30 : z === hz1 ? 30 : 0, 0, r] }); });
  // the core between the two lanes, two floors of class rooms
  k.box(stairs[1] - lab - 0.2, U - H - 1, 14, { mat: 'wall', tint: CREAM, at: [(stairs[1] + lab) / 2, H, (lane1 + lane2) / 2] });
}

function ground(k: TrackKit): void { // shoe lockers left and right, and a few in the way
  const y = H + 0.04; k.box(42, 8.4, 1.6, { mat: 'lockers', at: [-54, y, lane1 + 8.6] }); for (const [x, w] of [[-66, 18], [-40, 14]]) k.box(w, 8.4, 1.6, { mat: 'lockers', at: [x, y, lane1 - 8.6] });
  k.box(x1 - x0, U - H - 1, 1, { mat: 'wall', tint: '#cfe8dc', at: [(x0 + x1) / 2, H, lane1 - 9.6] });
  k.stairs({ mat: 'paving', w: 17, rise: U - H, run: stairs[1] - stairs[0], at: [stairs[0], H, lane1], rot: 90, steps: 17 }); k.box(1, 60, 17.6, { mat: 'wall', tint: CREAM, at: [stairs[1] + 0.6, H - 47.1, lane1], solid: false, scale: [1, 1, 1] });
}

function corridor(k: TrackKit): void {
  const xm = (stairs[1] + lab) / 2, L = stairs[1] - lab; k.box(L, R - U - 1, 1, { mat: 'wall', tint: CREAM, at: [xm, U, lane2 + 8.4] }); k.box(1, R - U - 1, 24, { mat: 'wall', tint: CREAM, at: [lab, U, -110] }); k.box(1, R - U - 11, 16.4, { mat: 'wall', tint: CREAM, at: [lab, U + 10, lane2 - 0.3] });
  k.sign({ at: [lab - 0.56, U + 19.6, -110], rot: -90, size: [20, 7], text: 'THE HOLE IS NEW\nplease use it', fg: '#fff3dc', bg: TEAL, border: YELLOW }); // seen by whoever is on the way out through it
  // the class pet stands where everybody would cut the corner
  k.box(11, 4.4, 2.4, { mat: 'wood', tint: '#c98d5c', at: [stairs[1] + 5.6, U, (lane1 + lane2) / 2] }); k.blocker(11, 16, 2.4, { at: [stairs[1] + 5.6, U + 4.4, (lane1 + lane2) / 2] }); for (const x of [7.6, 12.4, 17.4]) goldfishBowl(k, [x + 1.6, U + 4.4, (lane1 + lane2) / 2], { scale: 1.1, rot: 90, sign: x > 17, color: x > 12 ? '#ff8a3c' : RED });
  k.box(1, R - U - 1, z1 - z0, { mat: 'wall', tint: '#cfe8dc', at: [LANDING_X + 0.5, U, (z0 + z1) / 2] });
}

// ----------------------------------------------------------------------------------------------------------- the experiment

const RAY = new Quaternion(), TILT = new Quaternion();
/** Toast lands butter side down, a cat lands on her feet. Somebody has tied the one to the other and now neither can. She turns about her own long axis, faster on the last lap. Without her there is no draught either: `spins` false leaves the machine alone in the room. */
export function experiment(k: TrackKit, spins = true): void {
  const [sx, sy, sz] = SPIN; if (spins) k.mover('spinner', { solid: false, motion: (t, p, q, c) => { const fast = c.finalT >= 0 ? 1.5 : 1, a = t * 13 * fast; p.set(sx, sy + Math.sin(t * 1.7) * 0.8, sz); RAY.set(0, Math.sin(t * 0.25), 0, Math.cos(t * 0.25)); TILT.set(Math.sin(Math.PI / 4), 0, 0, Math.cos(Math.PI / 4)); q.copy(RAY).multiply(TILT).multiply(LONG.set(0, Math.sin(a / 2), 0, Math.cos(a / 2))); },
    build: () => { k.star('spin', 'student5', { at: [0, -3.4, 0], scale: 3, act: 'float', mood: 'panic', watch: false }); k.group({ at: [0, 0.4, -2.6], rot: [90, 0, 0] }, () => toast(k, 2.2)); for (const y of [-0.6, 1]) k.torus(1.9, 0.14, flat(RED, [0, y, -0.7], { seg: 14, sides: 5 })); } });
  if (spins) k.deco(() => { // coils, tubes, a circle of chalk and tape, and a machine that hums
    k.torus(8, 0.3, { mat: 'glow', tint: '#8ff2ea', at: [sx, U + 0.1, sz], sides: 5, seg: 40 }); k.torus(10.4, 0.16, { mat: 'glow', tint: YELLOW, at: [sx, U + 0.1, sz], sides: 5, seg: 40 });
    k.cyl(6, R - U + 6, { mat: 'draught', at: [sx, U, sz], open: true, sides: 24, r2: 11 });
  });
  k.box(8, 5, 5, { mat: 'steel', tint: '#7f8fb8', at: [-70, U, -92.5] }); k.deco(() => { k.cyl(1.4, 7, { mat: 'steel', tint: '#d98f4a', at: [-71.6, U + 5, -92.5], sides: 14 }); k.ball(2.2, { mat: 'steel', tint: '#dfe6f8', at: [-71.6, U + 13, -92.5] }); k.cyl(1, 3, { mat: 'glow', tint: '#8fffb8', at: [-67.6, U + 5, -92.5], sides: 12 }); });
  if (spins) k.zone('cannon', [-60, U + 4, -114], [24, 10, 50], { path: LIFT, power: 2.2 }); if (spins) k.light([sx, sy, sz], '#a8fff0', { intensity: 1.4, radius: 30, flicker: 'pulse' });
}
const LONG = new Quaternion();
/** A slice of toast, buttered, `s` to the middle of its edge, lying on y = 0. */
export function toast(k: TrackKit, s: number): void { const o: [number, number][] = [[-s * 0.86, -s], [s * 0.86, -s], [s * 0.9, s * 0.3], [s * 1.08, s * 0.62], [s * 0.8, s * 1.02], [0, s * 1.12], [-s * 0.8, s * 1.02], [-s * 1.08, s * 0.62], [-s * 0.9, s * 0.3]]; k.extrude(o, s * 0.34, flat('#b8713a', [0, s * 0.17, 0], { rot: [-90, 0, 0] })); k.extrude(o.map(([x, y]): [number, number] => [x * 0.86, y * 0.86]), s * 0.36, flat(TOAST, [0, s * 0.19, 0], { rot: [-90, 0, 0] })); k.box(s * 0.7, s * 0.16, s * 0.6, { mat: 'gloss', tint: BUTTER, at: [0.1 * s, s * 0.36, 0], rot: 12, round: 0.1 }); }

// ------------------------------------------------------------------------------------------------------------------ the roof

function roof(k: TrackKit, down = false): void {
  // chain-link all round, open where the board is
  const y = R, post = (x: number, z: number) => k.cyl(0.3, 6, flat(GREEN, [x, y, z], { sides: 6 })); const run = (a: V3, b: V3) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 9)); k.deco(() => { for (let i = 0; i <= n; i++) post(a[0] + ((b[0] - a[0]) * i) / n, a[2] + ((b[2] - a[2]) * i) / n); k.quad(a, b, [b[0], y + 5.6, b[2]], [a[0], y + 5.6, a[2]], { mat: 'mesh' }); }); k.blocker(L, 9, 0.6, { at: [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2], rot: (Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180) / Math.PI }); };
  const e = 0.4; run([x0, y, z0 + e], [x1, y, z0 + e]); run([x1 - e, y, z0], [x1 - e, y, z1 - 6]); run([-34, y, z1 - e], [-12.4, y, z1 - e]); run([12.4, y, z1 - e], [LAND_X - 9, y, z1 - e]); // the clock tower fills the gap
  if (down) return; // the way in through the roof has a paint and a direction of its own
  // the way over the roof, painted by the same people as the one to school, and the board everybody leaps from
  k.road([[-31, R + 0.02, -106], [-8, R + 0.02, -107], [12, R + 0.02, -107], [25, R + 0.02, -104.6], [35, R + 0.02, -99], [42, R + 0.02, -92.4]].map((p) => ({ p: p as V3, w: 8 })), { mat: 'road', thick: 0.05 });
  k.box(15, 0.5, 9, { mat: 'hazard', at: [LEAP[0], R - 0.44, z1 - 1], surf: 'ramp' }); k.boostPad([LAND_X - 5.4, R + 0.03, -96.5], 42, { w: 7, l: 8 });
}

/** The clock tower. 8:24 on the first lap, 8:27 on the second; on the last its long hand is on its way to half past. */
export const CLOCK: V3 = [0, 54, z1 + 7.6];
const NEWS = [{ big: 'GOOD MORNING', small: 'the gate shuts at 8:30' }, { big: '3 MINUTES', small: 'walk fast. do not run.' }, { big: 'RUN', small: 'the gate is moving' }, { big: 'OH. IT IS SUNDAY', small: 'sorry' }];
/** What the clock and the board under it say. `minute` may go past 60. */
export interface Hour { hour: number; minute: (x: { leaderLap: number; finalT: number }) => number; news: (x: { leaderLap: number; finalT: number; pace?: number }) => BoardWords }
const MORNING: Hour = {
  hour: 8, minute: (x) => (x.finalT >= 0 ? 29 + Math.min(1, x.finalT / 21) : x.leaderLap >= 2 ? 27 : 24),
  news: (x) => (x.finalT >= 0 ? (x.finalT * (x.pace ?? 1) < 24 ? NEWS[2] : NEWS[3]) : x.leaderLap >= 2 ? NEWS[1] : NEWS[0]),
};
export function clock(k: TrackKit, { hour, minute, news }: Hour = MORNING): void {
  const [cx, cy, cz] = CLOCK; k.box(24, R - H + 7, 8, { mat: 'wall', tint: '#ffe3c2', at: [cx, H, z1 + 3.6], grad: 0.1 }); k.box(26, 1.4, 10, flat(TEAL, [cx, R + 7, z1 + 3.6]));
  // what the school has to say to those who look up
  k.board({ at: [cx, H + 13.4, cz + 0.3], size: [21, 5.4], fg: '#ffd84a', small: '#8ff2ea', bg: '#2a2458', glow: 0.25, words: (_t, x) => news(x) });
  k.deco(() => { for (const q of [-1, 1]) { k.cone(6, 10, { mat: 'tiled', tint: '#46727c', at: [cx + q * 7.6, R + 8.4, z1 + 3.4], sides: 4, rot: 45 }); k.cone(3.4, 6, flat(PINK, [cx + q * 7.6, R + 8.6, z1 + 6], { sides: 4, rot: 45 })); }
    k.cyl(10.4, 1, { mat: 'paint', tint: NAVY, at: [cx, cy, cz + 0.4], rot: [90, 0, 0], sides: 36 }); k.cyl(9.4, 1, { mat: 'glow', tint: '#fff0cc', at: [cx, cy, cz + 0.7], rot: [90, 0, 0], sides: 36 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(0.7, i % 3 ? 1.2 : 2.4, 0.3, flat(INK, [cx + Math.sin(a) * 7.9, cy + Math.cos(a) * 7.9 - (i % 3 ? 0.6 : 1.2), cz + 1.75], {})); } });
  const hand = (name: string, len: number, w: number, c: Hex, angle: (t: number, x: { leaderLap: number; finalT: number }) => number, z: number) => k.mover(name, { solid: false, castShadow: false, motion: (t, p, q, x) => { p.set(cx, cy, cz + z); const a = -angle(t, x); q.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => { k.box(w, len, 0.24, flat(c, [0, -len * 0.16, 0])); k.cyl(w * 0.9, 0.3, flat(c, [0, 0, -0.1], { rot: [90, 0, 0], sides: 12 })); } });
  hand('minute', 8.6, 0.8, INK, (_t, x) => (minute(x) / 60) * Math.PI * 2, 2.1); hand('hour', 5.6, 1.2, INK, (_t, x) => ((hour + minute(x) / 60) / 12) * Math.PI * 2, 1.8); hand('second', 9, 0.32, RED, (t) => (Math.floor(t * 2) / 60) * Math.PI * 2, 2.4);
}

/** `lit`: somebody is still there, behind every second window. `hour`: what the clock and the board under it say. `down`: one comes in through the hole in the roof instead of going out by it, so there is no board to leap from and no pane in the way. */
export function school(k: TrackKit, o: { spins?: boolean; hour?: Hour; lit?: boolean; down?: boolean } = {}): void {
  schoolPaints(k, o.lit); k.mat('draught', { color: '#b8fff2', shade: 'holo', alpha: 0.3, double: true, glsl: 'float a = fract(uv.x*.16 + uv.y*.05 - time*1.3); alpha *= smoothstep(.0, .3, a)*smoothstep(.62, .35, a)*(.25 + .75*noise(vec2(uv.x*.6, uv.y*.1 - time*3.)));' });
  shell(k, o.down); ground(k); corridor(k); experiment(k, o.spins); roof(k, o.down); clock(k, o.hour);
}
