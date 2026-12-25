// KITTEN SCHOOL, part 2: the paint box. Colours, materials, and the things drawn with carpet, chalk and crayons.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { gloss, paint, ready } from '../props/home.ts';
import { ROOM, type Pt } from './school_plan.ts';

export const C = { cream: '#fff3da', white: '#fffaf0', rasp: '#d9486e', teal: '#2f9c97', mint: '#8fd3c4', sun: '#ffc94f', orange: '#f08a3c', blue: '#4f7fd0', leaf: '#6fb554', ink: '#3a2944', beech: '#f2cd94', timber: '#a2683f', lilac: '#b39be0', sky: '#8cc8ea', chalk: '#fffdf2' } as const satisfies Record<string, Hex>;
export const TOYS: Hex[] = [C.rasp, C.sun, C.teal, C.orange, C.blue, C.leaf, C.lilac];

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#7288ab', mid: '#b7c6d8', bottom: '#8e9db3', clouds: { color: '#cfd9e5', shadow: '#7c8caa', amount: 0.95, style: 'streaks' } },
  fog: { color: '#a99ac0', near: 150, far: 760, max: 0.34 },
  // the "sun" is the wet daylight that falls through the roof windows; `shadow` is the colour of the whole rest of the room, and the lamps are what makes it warm
  sun: { dir: [0.14, 0.93, -0.3], color: '#d3e4ff', intensity: 1.2, shadow: '#7c7198', shadowStrength: 0.86 },
  ambient: { sky: '#ffdcb4', ground: '#c98c74', intensity: 0.55 },
  shade: { steps: 3, softness: 0.06, wobble: 0.14, rim: 0.35, rimColor: '#ffd9a6', ao: 0.6 },
  bloom: { strength: 0.45, threshold: 0.95, radius: 0.7 },
  grade: { exposure: 1.02, contrast: 1.05, saturation: 1.1, temperature: 0.02, vignette: 0.28 },
  ambientFx: [{ kind: 'dust', amount: 0.6, color: '#ffe2ac' }],
};

/** A colour as the shader wants it. */
export const vec = (h: Hex): string => { const n = parseInt(h.slice(1), 16), f = (v: number): string => ((v / 255) ** 2.2).toFixed(3); return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** One paw print around the origin, toes toward +y, about .3 wide: signed distance. */
const PAW = (q: string): string => `min(length((${q} - vec2(0., -.045))*vec2(1., 1.18)) - .08, min(min(length(${q} - vec2(-.1, .04)), length(${q} - vec2(.1, .04))) - .032, min(length(${q} - vec2(-.037, .092)), length(${q} - vec2(.037, .092))) - .036))`;

/**
 * The road: the town carpet every child has had. Blue street with paw prints for a centre line, green edges with trees, ponds and houses seen from above.
 * U across in units from the middle, V along the way in units.
 */
const TOWN = `float a = abs(uv.x), w = fwidth(uv.x) + .03, wy = fwidth(uv.y) + .03, br = dot(albedo, vec3(1.))/3.; vec3 grass = ${vec('#8fd05f')}, cream = ${vec('#fff6dc')}, c = grass;
  float cell = floor(uv.y/6.), side = sign(uv.x), h = hash21(vec2(cell, side*3. + 5.)), g = hash21(vec2(cell, side*7. + 11.)); vec2 q = vec2(a - 9.75, fract(uv.y/6.)*6. - 3. + (g - .5)*1.6);
  if (h < .42) { c = mix(c, ${vec('#4c9a4a')}, smoothstep(w, -w, length(q) - 1.2)); c = mix(c, ${vec('#6dbb55')}, smoothstep(w, -w, length(q + vec2(.25, -.3)) - .7)); }
  else if (h < .78) { vec2 b = abs(q); vec3 roof = g < .33 ? ${vec('#e4574f')} : g < .66 ? ${vec('#f0913a')} : ${vec('#c9507c')}; c = mix(c, q.x < 0. ? roof : roof*.72, smoothstep(w, -w, max(b.x - 1.15, b.y - 1.45))); c = mix(c, cream, smoothstep(w, -w, max(abs(q.x + .55) - .2, abs(q.y - .6) - .2))); }
  else if (h < .9) c = mix(c, ${vec('#5cb6e6')}, smoothstep(w, -w, length(q*vec2(1., .72)) - 1.15));
  else { vec2 b = abs(fract(q*1.4) - .5); c = mix(c, g < .5 ? cream : ${vec('#ffd34d')}, smoothstep(w*1.4, -w, length(b) - .2)*step(length(q), 1.5)); }
  vec3 tar = ${vec('#5d79c0')}; tar *= .97 + .05*step(.5, noise(wpos.xz*.5)); float road = smoothstep(w, -w, a - 7.7); c = mix(c, tar, road);
  c = mix(c, cream, .5*road*smoothstep(w, -w, abs(a - 4.2) - .16)*smoothstep(-wy, wy, 1.5 - abs(fract(uv.y/10.) - .5)*10.));
  c = mix(c, cream, smoothstep(w, -w, abs(a - 7.75) - .3));
  float z = mod(uv.y, 132.); if (z < 6.) c = mix(c, cream, road*smoothstep(-w, w, .27 - abs(fract(uv.x/2.2 + .5) - .5)*.98)*step(a, 7.));
  else { float k = floor(uv.y/5.); vec2 p = vec2(uv.x - .42*(mod(k, 2.)*2. - 1.), fract(uv.y/5.)*5. - 2.5)/5.4; c = mix(c, cream, smoothstep(w/5., -w/5., ${PAW('p')})); }
  c = mix(c, cream, smoothstep(w, -w, abs(a - 11.25) - .28)); c = mix(c, ${vec('#d9486e')}, smoothstep(w, -w, abs(a - 11.25) - .12)*step(fract(uv.y/1.6), .6));
  float rib = fract(uv.y*2.2); c *= 1. - .06*smoothstep(.3, .1, abs(rib - .5))*smoothstep(.35, .1, fwidth(uv.y)); albedo = c*br;`;

/** Street markings in chalk, for wherever the road runs over furniture. U is -1 .. 1 across, V in units. */
const CHALK = `float a = abs(uv.x), w = fwidth(uv.x) + .006, d = min(abs(a - .93) - .022, 9.); float k = floor(uv.y/5.); vec2 p = vec2(uv.x*vTint.x*20. - .42*(mod(k, 2.)*2. - 1.), fract(uv.y/5.)*5. - 2.5)/5.4;
  float m = max(smoothstep(w, -w, d), smoothstep(.02, -.02, ${PAW('p')})); m *= .72 + .5*noise(vec2(uv.x*40., uv.y*3.)); if (m < .42) discard; albedo = ${vec('#fffdf0')};`;

/** Rain on the roof windows. In the two round ones: the roofs of the town, and somebody else who is at home. Painted by place in the room, so that it always runs downhill. */
const RAIN = `bool gable = abs(wpos.x - 9.) > 140.; vec2 p = gable ? vec2(wpos.z, wpos.y) : vec2(wpos.x, wpos.y*1.6); float cloud = fbm(vec2(p.x*.035 + time*.04, p.y*.05)); vec3 c = mix(${vec('#8ea6c6')}, ${vec('#dbe7f2')}, smoothstep(.2, .8, cloud));
  if (gable) { float w = .12, z = p.x + (wpos.x > 0. ? 0. : 4.6); vec2 k = vec2(floor(z/7.4), fract(z/7.4)*7.4 - 3.7); float g = hash21(vec2(k.x, 2.)), top = 57. + 4.*g - abs(k.y)*(.5 + .5*hash21(vec2(k.x, 6.))); c = mix(c, ${vec('#a3b2cb')}, smoothstep(-w, w, top + 3. - p.y));
    z += 3.1; k = vec2(floor(z/8.8), fract(z/8.8)*8.8 - 4.4); g = hash21(vec2(k.x, 4.)); top = 53.4 + 3.*g - max(0., abs(k.y) - 1.2)*.8; float roof = smoothstep(-w, w, top - p.y), pot = smoothstep(w, -w, max(abs(k.y - 2.2) - .7, abs(p.y - top) - 3.2)); c = mix(c, ${vec('#6d7fa3')}, max(roof, pot));
    vec2 q = abs(vec2(k.y + .8, p.y - 50.9)); c = mix(c, g > .45 ? ${vec('#ffd982')} : ${vec('#8fa0c0')}, smoothstep(w, -w, max(q.x - .85, q.y - 1.05))*smoothstep(-w, w, min(q.x, q.y) - .12)); }
  vec2 b = p*1.15, id = floor(b); float h = hash21(id), bead = smoothstep(.03, -.05, length(fract(b) - .5 - .5*(vec2(hash21(id + 3.), hash21(id + 9.)) - .5)) - .05 - .16*h*h)*step(.35, hash21(id + floor(time*.35 + h*5.)*.37));
  float col = floor(p.x*.72), m = hash21(vec2(col, 1.)), run = fract(p.y*(.045 + .03*m) + time*(.10 + .16*m) + m*7.), wob = .16*sin(p.y*.8 + m*40.) + .07*sin(p.y*2.3 + m*9.), x = abs(fract(p.x*.72) - .5 - wob*.8); // a drop, and the wet way it leaves behind
  float trail = smoothstep(.13, .05, x)*smoothstep(.0, .012, run)*smoothstep(.62, .03, run), head = smoothstep(.2, .1, length(vec2(x, (run - .012)*9.)));
  c = mix(c, ${vec('#f7fbff')}, max(bead*.7, max(trail*.55, head))); albedo = c;`;

/** The same rain as it falls through the glass, onto whatever lies in the light: follows the light back to the roof, and darkens the runs a little. Goes to the end of a floor's glsl. */
const WET = (() => {
  const [x, y, z] = STYLE.sun!.dir as V3, l = Math.hypot(x, y, z), d = [x / l, y / l, z / l], k = (ROOM.ridge - ROOM.low) / ROOM.z, f = (v: number): string => v.toFixed(4);
  return `{ float sd = wpos.z < 20. ? -1. : 1., tt = (${f(ROOM.low + ROOM.z * k)} - sd*wpos.z*${f(k)} - wpos.y)/(${f(d[1])} + sd*${f(d[2] * k)}); vec3 hit = wpos + tt*vec3(${f(d[0])}, ${f(d[1])}, ${f(d[2])}); vec2 rp = vec2(hit.x, hit.y*1.6);
  float cc = floor(rp.x*.36), mm = hash21(vec2(cc, 1.)), rr = fract(rp.y*(.03 + .02*mm) + time*(.12 + .2*mm) + mm*7.), xx = abs(fract(rp.x*.36) - .5 - .2*sin(rp.y*.5 + mm*40.)); albedo *= 1. - .2*smoothstep(.2, .05, xx)*smoothstep(0., .02, rr)*smoothstep(.7, .05, rr) + .12*smoothstep(.55, .75, noise(rp*.55 + vec2(0., time*.9))); }`;
})();

const BALLS = `vec2 q = wpos.xz/1.9; vec2 g = floor(q); float d = 9.; vec2 id = g; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 n0 = g + vec2(i, j), o = vec2(hash21(n0), hash21(n0 + 7.3)); float e = length(q - n0 - .2 - .6*o); if (e < d) { d = e; id = n0; } }
  float h = hash21(id + 1.7); vec3 c = h < .2 ? ${vec('#e4455f')} : h < .4 ? ${vec('#ffcb3d')} : h < .6 ? ${vec('#38b3a6')} : h < .8 ? ${vec('#4f8ae0')} : ${vec('#f58b3a')}; albedo = c*mix(1.12, .55, smoothstep(.2, .62, d));`;

const SLEEPERS = `float a = abs(uv.x), w = fwidth(uv.x) + .02, wy = fwidth(uv.y) + .02, s = abs(fract(uv.y/3.4) - .5)*3.4; vec3 c = albedo*${vec('#f6d9a8')}; c = mix(c, ${vec('#c98a55')}, smoothstep(wy, -wy, s - .7)*step(a, 4.5)); c = mix(c, ${vec('#8b5433')}, smoothstep(w, -w, abs(a - 2.7) - .34)); c = mix(c, ${vec('#fff3da')}, smoothstep(w, -w, abs(a - 2.7) - .16)); albedo = c;`;

/** Light that can be seen: added to what is behind it. Below 100 lamplight in dusty air (cones, 20 high), from 100 shafts of sun, from 200 the patches they leave on the floor. */
const LIGHT = `float v = uv.y, x = uv.x; if (v < 90.) { v /= 20.; alpha = .2*smoothstep(0., .5, v)*(.35 + .65*v)*smoothstep(.04, .8, abs(dot(normalize(n), normalize(cameraPosition - wpos)))); }
  else if (v < 190.) { v -= 100.; alpha = .2*smoothstep(0., .3, x)*smoothstep(1., .7, x)*smoothstep(0., .12, v)*(1. - .55*v)*(.84 + .16*sin(x*23. + time*.5)); }
  else { v -= 200.; vec2 q = abs(vec2(x, v) - .5); float bar = max(smoothstep(.035, .02, q.x), max(smoothstep(.02, .012, abs(v - .33)), smoothstep(.02, .012, abs(v - .66)))); alpha = .54*smoothstep(.5, .45, max(q.x, q.y))*(1. - .85*bar); }`;

export function materials(k: TrackKit): void {
  ready(k);
  // the room
  k.mat('floor', { tex: 'planks', color: '#e2ad6c', color2: '#ae7644', scale: 34, glsl: WET }); k.mat('wall', { tex: 'wallpaper', color: '#fbe3ab', color2: '#efc777', color3: '#e27c93', scale: 15 });
  k.mat('panel', { tex: 'panelling', color: '#8fd0c6', color2: '#66aaa4', scale: 13 }); k.mat('boards', { tex: 'planks', color: '#d9b28a', color2: '#a87b56', scale: 38 }); k.mat('timber', { tex: 'planks', color: '#b27a4c', color2: '#7f4e34', scale: 22 });
  k.mat('rain', { color: '#c5d2e2', shade: 'glow', emissive: 0.2, scale: 1, glsl: RAIN });
  k.mat('frame', { color: '#b7a7b4', shade: 'unlit' });
  k.mat('light', { color: '#ffd38a', shade: 'holo', alpha: 1, double: true, ink: 0, scale: 1, glsl: LIGHT });
  k.mat('slate', { color: '#3d6a60', scale: 1, glsl: 'float s = fbm(uv*vec2(.16, .5)) + .4*fbm(uv*.9 + 7.); albedo *= .9 + .34*s;' });
  // the road
  k.mat('town', { color: '#ffffff', scale: 1, glsl: TOWN + WET, foot: 'carpet' }); k.mat('chalk', { color: '#ffffff', scale: 1, ink: 0, glsl: CHALK });
  // toys and furniture
  k.mat('sisal', { tex: 'sisal', color: '#eac387', color2: '#bd8d50', surf: 'scratch' }); k.mat('plush', { tex: 'carpet', color: '#5fbcb0', color2: '#8fd8c8', scale: 6 });
  k.mat('hammock', { tex: 'stripes', color: '#e0587c', color2: '#fff1d8', scale: 11, double: true, surf: { type: 'soft', foot: 'cloth' } }); k.mat('balls', { color: '#ffffff', scale: 1, glsl: BALLS, surf: { type: 'rough', foot: 'cloth' } });
  k.mat('chestwood', { tex: 'planks', color: '#d98d4c', color2: '#9a5a30', scale: 11 }); k.mat('books', { tex: 'books', color: '#c9516a', color2: '#b27a4c', color3: '#ffd873', scale: 22 });
  k.mat('siding', { tex: 'planks', color: '#f5a9b8', color2: '#dc8399', scale: 9 }); k.mat('tiles', { tex: 'shingles', color: '#5b86cf', color2: '#355a9c', scale: 9 }); k.mat('track', { color: '#ffffff', scale: 1, glsl: SLEEPERS, surf: { type: 'soft', foot: 'wood' } }); /* sleepers: bumpy to run on, the railing is quicker */ k.mat('red', { color: C.rasp, spec: 0.3 }); k.mat('beech', { color: C.beech }); k.mat('snow', { tex: 'snow', color: '#f6fbff', color2: '#b9d2ee', scale: 14 }); k.mat('page', { tex: 'notebook', color: '#fff8e4', color2: '#a9cbe6', color3: '#f0a0ae', scale: 9, double: true });
}

// ------------------------------------------------------------------------------------------------ carpet and chalk

/** Lays the town carpet along the points. Drawn only: paws feel the floor beneath. */
export function carpet(k: TrackKit, pts: Pt[], lift = 0.08, half = 11.6): void {
  k.deco(() => { const F = k.curve(pts.map((q) => ({ p: [q.p[0], q.p[1] + lift, q.p[2]] as V3 })), { step: 2 }).frames; k.add(G.sweep(F, [[-half, 0], [half, 0]], { smooth: true }), { mat: 'town', id: 0.31 }); });
}
/** Street markings in chalk along the points, as wide as the road is there. */
export function chalkRoad(k: TrackKit, pts: Pt[], lift = 0.07): void {
  k.deco(() => { const F = k.curve(pts.map((q) => ({ p: [q.p[0], q.p[1] + lift, q.p[2]] as V3, w: q.w })), { step: 1 }).frames, s = G.sweep(F, (f) => [[-f.w, 0], [f.w, 0]], { smooth: true }), W = Math.max(...pts.map((q) => q.w)); for (let i = 0; i < s.uv.length; i += 2) s.uv[i] = Math.sign(s.uv[i]); k.add(s, { mat: 'chalk', tint: W / 20, id: 0.31 }); });
}

// ------------------------------------------------------------------------------------------------ toys that things are built from

/** A toy brick with studs. `y0` lets it sit on another one. */
export function brick(k: TrackKit, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: Hex, studs = true): void {
  k.box(x1 - x0, y1 - y0, z1 - z0, { ...gloss(c), at: [(x0 + x1) / 2, y0, (z0 + z1) / 2] }); if (!studs) return;
  k.prop('stud', () => k.cyl(0.95, 0.26, gloss('#ffffff', undefined, { sides: 12, solid: false })), { shadow: false });
  const nx = Math.max(1, Math.round((x1 - x0) / 3.6)), nz = Math.max(1, Math.round((z1 - z0) / 3.6)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.place('stud', { at: [x0 + ((i + 0.5) * (x1 - x0)) / nx, y1, z0 + ((j + 0.5) * (z1 - z0)) / nz], tint: c, solid: false });
}
/** A wooden alphabet block, `s` wide, a letter on each side. */
export function letterBlock(k: TrackKit, at: V3, s: number, letter: string, c: Hex, rot = 0): void {
  k.group({ at, rot }, () => { k.box(s, s, s, { ...paint(C.beech), round: s * 0.05 }); for (const a of [0, 90, 180, 270]) k.group({ rot: a }, () => { k.deco(() => k.box(s * 0.8, s * 0.8, 0.12, paint(c, [0, s * 0.1, s / 2]))); k.sign({ at: [0, s / 2, s / 2 + 0.16], size: [s * 0.66, s * 0.66], text: letter, font: 'display', fg: C.cream }); }); });
}
/** A fence of crayons between points on the ground: a wall for paws, but not for eyes. Nobody can leap over it. */
export function crayons(k: TrackKit, pts: [number, number][], y = 0, o: { every?: number; h?: number } = {}): void {
  k.prop('crayon', () => { k.cyl(0.62, 2.7, paint('#ffffff', undefined, { sides: 7, solid: false })); k.cyl(0.66, 0.5, paint(C.ink, [0, 0.5, 0], { sides: 7, solid: false, open: true })); k.cyl(0.62, 0.9, paint('#ffffff', [0, 2.7, 0], { sides: 7, r2: 0.16, solid: false })); });
  let n = 0; const every = o.every ?? 1.75; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(L / every)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; k.place('crayon', { at: [ax + (bx - ax) * t, y, az + (bz - az) * t], tint: TOYS[(n * 3 + (n >> 2)) % TOYS.length], scale: [1, 0.86 + ((n * 37) % 11) * 0.028, 1], solid: false }); n++; } k.blocker(1.2, o.h ?? 12, L + 0.8, { at: [(ax + bx) / 2, y, (az + bz) / 2], rot: (Math.atan2(bx - ax, bz - az) * 180) / Math.PI }); }
}
/** An invisible railing along points in the air, so that nobody falls off the furniture in the first lesson. */
export function guard(k: TrackKit, pts: V3[], h = 5): void {
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], up = (p: V3): V3 => [p[0], p[1] + h, p[2]]; k.quad(a, b, up(b), up(a), { mat: 'red', only: 'collision', surf: 'slick' }); k.quad(b, a, up(a), up(b), { mat: 'red', only: 'collision', surf: 'slick' }); }
}
