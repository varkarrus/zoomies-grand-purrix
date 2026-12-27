// Quiet, Please!, part 2: the paints and the building: hall, vault, windows, and the way stairs, railings and shelves are made.
import type { Hex, SurfSpec, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, Road, Rot, TrackKit } from '../kit.ts';
import { BAY, CEIL, GAL, IN, NAVE, OUT, SUN, X0, X1, ZN, ZS, bay } from './library_plan.ts';
import type { Step } from './library_plan.ts';

// ------------------------------------------------------------------------------------------------- paint box

export const BURGUNDY = '#8f2a3e', WINE = '#6c1830', GOLD = '#f0b84a', BRASS = '#d99a38', CREAM = '#fbebc9', PAPER = '#fff1d0', STONE = '#dcc4a2', LIGHTSTONE = '#f1d7a2', SAND = '#c9a883', WALNUT = '#7d4a33', DARK = '#4a2a2a', OAK = '#dc9d58', IRON = '#3a3850', GREEN = '#1f8f68', MOSS = '#2f6b57', NIGHT = '#263566', INK = '#2c1c36', RED = '#d8432f', TEAL = '#2b7f86', PLUM = '#71406f', MUSTARD = '#c9892f';
export const BINDINGS: readonly Hex[] = ['#a83a3c', '#2f7463', '#c8903c', '#3f5a92', '#71406f', '#b5613a', '#efe0bd', '#4f7a45', '#8f2f45', '#2b7f86'];

interface Extra { sides?: number; seg?: number; step?: number; arc?: number; open?: boolean; flat?: boolean; r2?: number; part?: number; squash?: number; straight?: boolean; closed?: boolean; round?: number }
export type Paint = (tint?: Hex | number, at?: V3, o?: Partial<Prim> & Extra) => Prim & Extra;
const brush = (mat: string): Paint => (tint, at, o) => ({ mat, tint, at, ...o });
/** White paints that take their colour from the tint: whatever has no texture shares a handful of draw calls. */
export const matte = brush('paint'), ashlar = brush('masonry'), gloss = brush('gloss'), metal = brush('metal'), lamp = brush('lamp'), thin = brush('thin');

/** A colour as the shader wants it. */
export const vec = (h: Hex): string => { const n = parseInt(h.slice(1), 16), f = (v: number): string => ((v / 255) ** 2.2).toFixed(3); return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** One paw print around the origin, toes toward +y, about .3 wide: signed distance. */
export const PAW = (q: string): string => `min(length((${q} - vec2(0., -.045))*vec2(1., 1.18)) - .08, min(min(length(${q} - vec2(-.1, .04)), length(${q} - vec2(.1, .04))) - .032, min(length(${q} - vec2(-.037, .092)), length(${q} - vec2(.037, .092))) - .036))`;
/** The road: a stair carpet with gold braid along its edges and paw prints that walk the way you should go. U across (-.5 .. .5), V along, one print per tile. */
const carpet = (field: Hex, dark: Hex, edge: Hex, gold: Hex): string => `float a = abs(uv.x), w = fwidth(uv.y) + .003, k = abs(fract(uv.y*6.) - .5), far = smoothstep(.10, .02, w);
  vec2 g = vec2(uv.x*4., uv.y*2.); float og = abs(abs(fract(g.x) - .5) - .25*(1. + .92*cos(6.2832*g.y))); vec2 d = vec2(fract(g.x + .5*floor(2.*fract(g.y + .25))) - .5, (fract(2.*(g.y + .25)) - .5)*.9); float leaf = min(og - .035, max(length(d*vec2(1.5, 1.)) - .2, .06 - length(d*vec2(1.5, 1.))));
  vec3 c = mix(${vec(field)}, ${vec(dark)}, smoothstep(.03 + w, -w, leaf)*far*.75); c = mix(c, ${vec(edge)}, smoothstep(-w, w, a - .37)); c = mix(c, ${vec(gold)}, smoothstep(w, -w, abs(a - .385) - .010)); c = mix(c, ${vec(gold)}, smoothstep(w, -w, abs(a - .478) - .020));
  c = mix(c, ${vec(gold)}, smoothstep(w, -w, abs(a - .425) + k*.09 - .024)); vec2 q = vec2(uv.x - .13*(mod(floor(uv.y), 2.)*2. - 1.), fract(uv.y) - .5)*.95; float paw = ${PAW('q')}; c = mix(c, ${vec(field)}, smoothstep(w, -w, paw - .02)); c = mix(c, ${vec(gold)}, smoothstep(w, -w, paw));
  float rib = fract(uv.y*30.); c *= 1. - .08*smoothstep(.25, .1, abs(rib - .5))*smoothstep(.03, .008, w); albedo *= c;`;

export const ON_CARPET: SurfSpec = { type: 'road', foot: 'carpet' };

/** The light on the masonry is painted into it; whoever wants another time of day passes other paint. Dusk: honey where the lamps are, violet up under the vault, a warm pool round every lamp of the north aisle. Only indoors; outside the evening sun sees to it. */
export const DUSK = `if (wpos.x > ${X0 - 0.3} && wpos.x < 214.5 && wpos.z > ${ZS - 0.3} && wpos.z < ${ZN + 0.3}) { albedo *= mix(vec3(1.10, .97, .74), vec3(.50, .50, .84), smoothstep(16., 86., wpos.y));
    vec2 q = vec2((fract((wpos.x - (${X0}))/${BAY} + .5) - .5)*${BAY}, wpos.y - 39.); emissive += vec3(1., .56, .20)*.20*exp(-dot(q, q)*.011)*smoothstep(${ZN - 3.5}, ${ZN - 0.5}, wpos.z); }`;

export function paints(k: TrackKit, mood = DUSK): void {
  k.mat('paint', { color: '#ffffff', foot: 'wood' }); k.mat('gloss', { color: '#ffffff', spec: 0.5, foot: 'wood' }); k.mat('metal', { color: '#ffffff', spec: 0.95, foot: 'metal' }); k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 0.7 }); k.mat('thin', { color: '#ffffff', double: true, foot: 'paper' });
  // the building
  k.mat('marble', { tex: 'marble', color: '#f4dba6', color2: '#c99d68', color3: '#b0875a', scale: 28, spec: 0.35, glsl: `vec2 q = abs(fract(uv*2. + .5) - .5); float d = q.x + q.y, w = fwidth(d); albedo = mix(albedo, ${vec('#7c3140')}*(.8 + .4*noise(uv*9.)), smoothstep(w, -w, d - .15)); albedo = mix(albedo, albedo*.7, smoothstep(w, -w, abs(d - .165) - .012));` });
  k.mat('slab', { tex: 'marble', color: '#eecf98', color2: '#c99d68', color3: '#b0875a', scale: 22, spec: 0.3 });
  k.mat('parquet', { tex: 'parquet', color: '#a2623c', color2: '#58302a', scale: 17, spec: 0.2 }); k.mat('planks', { tex: 'planks', color: '#8f5a3b', color2: '#452624', scale: 22 }); k.mat('oak', { tex: 'planks', color: '#dfa05a', color2: '#a8683c', scale: 20, spec: 0.2 });
  k.mat('panel', { tex: 'panelling', color: '#7d4a33', color2: '#43262a', scale: 10 }); k.mat('coffer', { tex: 'panelling', color: '#6a4236', color2: '#38202a', scale: 16 }); k.mat('iron', { color: IRON, spec: 0.7, foot: 'metal' }); k.mat('tread', { tex: 'metalplate', color: '#5a5670', scale: 7, spec: 0.6, foot: 'metal' });
  k.mat('stone', { color: '#dcc09a', scale: 1, foot: 'stone', glsl: `float row = floor(uv.y/4.2), x = uv.x/11. + mod(row, 2.)*.5 + hash11(row)*.2; vec2 f = vec2(fract(x)*11., fract(uv.y/4.2)*4.2); float e = min(min(f.x, 11. - f.x), min(f.y, 4.2 - f.y)), w = fwidth(uv.x) + fwidth(uv.y);
    albedo *= 1. + (hash21(vec2(floor(x), row)) - .5)*.20*smoothstep(1.2, .3, w); albedo *= 1. - .24*smoothstep(.08 + w, .03, e)*smoothstep(.9, .2, w); ${mood}` }); k.mat('masonry', { color: '#ffffff', foot: 'stone', glsl: mood });
  k.mat('vault', { color: '#ffffff', scale: 1, ink: 0.3, glsl: `vec2 p = uv/7.; vec2 id = floor(p), f = fract(p) - .5; float h = hash21(id); f -= (hash22(id) - .5)*.45; float an = atan(f.y, f.x) + h*6.28, r = length(f), five = cos(floor(.5 + an/1.2566)*1.2566 - an)*r; float st = smoothstep(.012, -.012, mix(five, r, .35) - mix(.03, .085, h*h));
    vec3 c = mix(${vec('#2b3c74')}, ${vec('#1d2a58')}, noise(uv*.05)); c = mix(c, ${vec(GOLD)}, st*step(.25, h)); albedo *= c; emissive += ${vec(GOLD)}*st*step(.25, h)*.35 + ${vec('#2b3c74')}*.25;` });
  // books: three moods, so that no two rows look alike
  k.mat('booksR', { tex: 'books', color: '#a23a3c', color2: '#6b3f2f', color3: '#f0c060', scale: 8.4 }); k.mat('booksG', { tex: 'books', color: '#2f7463', color2: '#6b3f2f', color3: '#f0c060', scale: 8.4 }); k.mat('booksB', { tex: 'books', color: '#bd8438', color2: '#6b3f2f', color3: '#fff0c0', scale: 8.4 });
  k.mat('drawers', { color: '#8a5636', scale: 1, foot: 'wood', glsl: `vec2 p = vec2(uv.x/4.4, uv.y/3.), f = fract(p), id = floor(p); vec2 e = min(f, 1. - f)*vec2(4.4, 3.); float d = min(e.x, e.y), w = fwidth(uv.x) + fwidth(uv.y); float near = smoothstep(1.2, .25, w); albedo *= 1. + (hash21(id) - .5)*.22 + .05*sin(uv.y*5. + noise(uv*vec2(.4, 3.))*9.)*near; albedo *= 1. - .62*smoothstep(.12 + w, .05, d)*near; albedo *= 1. + .25*smoothstep(.10, .0, abs(d - .28))*near;
    vec2 c = (f - .5)*vec2(4.4, 3.); float card = max(abs(c.x) - 1.05, abs(c.y - .35) - .42), rim = card - .14, knob = length(c - vec2(0., -.75)) - .24; albedo = mix(albedo, ${vec(BRASS)}, smoothstep(w, -w, min(rim, knob))*near); albedo = mix(albedo, ${vec('#fff1d0')}, smoothstep(w, -w, card)*near); albedo = mix(albedo, ${vec(INK)}, smoothstep(w, -w, max(abs(c.y - .35) - .09, abs(c.x + .1*hash21(id + 3.)) - .4 - .35*hash21(id)))*near*.8);` });
  k.mat('cards', { color: '#f3e2bb', scale: 1, foot: 'paper', glsl: `float r = uv.y*3., f = fract(r), w = fwidth(r); float h = hash21(vec2(floor(r), 1.)); albedo *= .86 + .14*smoothstep(.02, .3 + w, f) + (h - .5)*.08; float tab = step(.86, hash21(vec2(floor(r), floor(uv.x*.6 + h*4.)))); albedo = mix(albedo, h < .5 ? ${vec('#d8623f')} : ${vec('#4f8f86')}, tab*smoothstep(1.5, .3, w)*.85);` });
  k.mat('pages', { color: '#efdcb2', scale: 1, foot: 'paper', glsl: `float x = uv.x*1.25, id = floor(x + .3*sin(floor(x)*2.7)), h1 = hash11(id*1.7 + 3.), top = 4.6 + 2.2*h1, w = fwidth(uv.x) + fwidth(uv.y); float f = fract(x + .3*sin(floor(x)*2.7)); vec3 board = mix(${vec('#8f2f45')}, ${vec('#2f6f62')}, step(.5, hash11(id*3.1))); albedo *= .82 + .18*smoothstep(-.4, 1., sin(uv.x*46.)); albedo = mix(albedo, board, smoothstep(.10, .06, min(f, 1. - f))); float over = smoothstep(top - w, top + w, uv.y); albedo = mix(albedo, ${vec('#3a2130')}, over); emissive += ${vec('#ffb45a')}*over*.55*step(.45, h1);` });
  // the road
  for (const [name, scale] of [['runner', 12], ['ring', (Math.PI * 62) / 16]] as const) k.mat(name, { color: '#ffffff', scale, foot: 'carpet', surf: ON_CARPET, glsl: carpet(BURGUNDY, '#74203a', '#4a1a34', GOLD) }); // the second one comes out even once round the wheel
   for (const w of [3, 4.5, 6]) k.mat(`green${w}`, { color: '#ffffff', scale: w * 2, foot: 'cloth', surf: { type: 'road', foot: 'cloth' }, glsl: carpet('#236650', '#1a5044', '#123c38', GOLD) });
  k.mat('sheet', { color: '#fbf0d6', scale: 1, foot: 'paper', double: true, glsl: `float r = uv.y*1.35, w = fwidth(r), h = hash21(vec2(floor(uv.x*.42 + hash11(floor(r))*3.), floor(r))); albedo = mix(albedo, ${vec('#6b5560')}, smoothstep(w, -w, abs(fract(r) - .5) - .1)*step(.14, h)*(.35 + .4*noise(uv*vec2(5., 2.))));` });
  // what lies on top of every shelf. Somebody small has been through it before
  k.mat('dust', { color: '#d3c3b0', scale: 1, foot: 'sand', surf: { type: 'rough', foot: 'sand' }, glsl: `float n = noise(uv*.8)*.6 + noise(uv*2.6)*.4; albedo *= .84 + .24*n; float t = -uv.x/1.5, sd = mod(floor(t), 2.)*2. - 1.; vec2 q = vec2(uv.y - 57. - .7*sin(uv.x*.3) - sd*.4, (fract(t) - .5)*1.5)/2.7; float w = fwidth(q.x) + .008, paw = ${PAW('q')}; albedo = mix(albedo, ${vec('#8d684f')}, smoothstep(w, -w, paw)*.8);` });
  // light
  k.mat('pane', { color: '#ffd38a', shade: 'glass', alpha: 0.5, scale: 1, ink: 0, glsl: `vec2 p = vec2(uv.x + uv.y*.62, uv.x - uv.y*.62)/3.4, id = floor(p), f = abs(fract(p) - .5); float h = hash21(id), lead = smoothstep(.44, .47, max(f.x, f.y)); vec3 c = h < .5 ? vec3(1.,.62,.20) : h < .8 ? vec3(1.,.80,.42) : h < .9 ? vec3(.95,.26,.16) : vec3(.20,.55,.50); albedo = mix(c, vec3(.05,.03,.06), lead); emissive = c*(1. - lead)*.75; alpha = mix(alpha, .95, lead);` });
  k.mat('beam', { color: '#ffc870', shade: 'holo', alpha: 0.42, scale: 1, double: true, glsl: 'alpha *= smoothstep(10., 46., distance(wpos, cameraPosition))*smoothstep(0., .16, uv.x)*smoothstep(1., .84, uv.x)*mix(.10, 1., uv.y)*(.30 + 1.2*noise(vec2(uv.x*11. + wpos.x*.02, time*.04)));' });
}

// ------------------------------------------------------------------------------------------------ gothic bits

/** Outline of a pointed window: `w` wide, `h` high, upright up to `s`. Starts at its left foot. */
export function lancet(w: number, h: number, s: number, x = 0, y = 0, n = 7): [number, number][] {
  const H = h - s, c = (H * H - (w * w) / 4) / w, R = c + w / 2, a1 = Math.acos(-c / R), L: [number, number][] = [[-w / 2, 0]]; for (let i = 0; i <= n; i++) { const a = Math.PI - ((Math.PI - a1) * i) / n; L.push([c + R * Math.cos(a), s + R * Math.sin(a)]); }
  return [...L, ...L.slice(0, -1).reverse().map(([u, v]): [number, number] => [-u, v])].map(([u, v]) => [u + x, v + y]);
}
/** Depressed arch for the wide spans: hardly pointed at all. */
export function broad(w: number, h: number, s: number, n = 24): [number, number][] { const o: [number, number][] = [[-w / 2, 0]]; for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1; o.push([(t * w) / 2, s + (h - s) * (0.8 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.2 * (1 - Math.abs(t)))]); } o.push([w / 2, 0]); return o; }

/** Stone rib that follows an outline, in the plane of the group. */
const rib = (k: TrackKit, L: [number, number][], r: number, c: Hex = LIGHTSTONE, z = 0): void => { k.tube(L.map(([x, y]): V3 => [x, y, z]), r, ashlar(c, undefined, { sides: 6, straight: true, solid: false, step: 2 })); };

/** One bay of an outer wall, centred on x = 0, facing +z: masonry with a window in it. `sill` 0 = no window. `open`: no glass, wide, a way out. */
function wallBay(k: TrackKit, w: number, o: { sill?: number; ww?: number; top?: number; open?: boolean } = {}): void {
  const sill = o.sill ?? 0, ww = o.ww ?? 15, top = o.top ?? 71, out: [number, number][] = [[-w / 2, 0], [w / 2, 0], [w / 2, CEIL + 4], [-w / 2, CEIL + 4]], win = lancet(ww, top - sill, top - sill - ww * 0.95, 0, sill);
  k.extrude(out, 3, { mat: 'stone', at: [0, 0, -1.5], world: true, id: 0.21, holes: sill ? [win] : undefined }); if (!sill) return;
  k.deco(() => {
    rib(k, win, 0.75, LIGHTSTONE, 0.1); if (o.open) { rib(k, win, 0.6, LIGHTSTONE, -3); return; }
    k.extrude(win, 0.12, { mat: 'pane', at: [0, 0, -1.6] }); const h = top - sill, s = h - ww * 0.95;
    for (const x of [-ww / 6, ww / 6]) k.box(0.55, s + ww * 0.42, 0.8, ashlar(LIGHTSTONE, [x, sill, -1.4])); for (const y of [0.33, 0.66]) k.box(ww, 0.45, 0.6, ashlar(LIGHTSTONE, [0, sill + s * y, -1.4])); k.torus(ww * 0.2, 0.32, ashlar(LIGHTSTONE, [0, sill + s + ww * 0.42, -1.4], { rot: [90, 0, 0], seg: 16, sides: 5 }));
    k.box(ww + 3, 1, 2.4, ashlar(LIGHTSTONE, [0, sill - 0.94, 0.6]));
  });
}

/** Clustered pier with a base and a capital. */
function pier(k: TrackKit, x: number, z: number): void {
  k.cyl(3.4, 46, { mat: 'paint', only: 'collision', at: [x, 0, z], sides: 12 });
  k.deco(() => {
    k.cyl(2.6, 46, ashlar(STONE, [x, 0, z], { sides: 14 })); for (let i = 0; i < 4; i++) k.cyl(0.95, 46, ashlar('#ead6b2', [x + Math.sin((i * Math.PI) / 2) * 2.8, 0, z + Math.cos((i * Math.PI) / 2) * 2.8], { sides: 8 }));
    k.lathe([[4.6, 0], [4.6, 1.4], [4, 2], [4, 2.6], [3.5, 3.2]], ashlar('#ead6b2', [x, 0, z], { sides: 14 })); k.lathe([[3.4, 0], [3.8, 0.6], [3.5, 1.4], [4.4, 3], [5, 3.4], [5, 4.4]], ashlar(LIGHTSTONE, [x, 42, z], { sides: 14 }));
  });
}

/** The great hall: nave, two aisles, walls with windows, an arcade on either side, and a painted vault. `ways`: the south windows that stand open. */
export function shell(k: TrackKit, ways: readonly number[] = [OUT, IN], sill = GAL): void { // `sill`: the masonry under the open windows; a little lower than the ledge, and the two do not flicker
  const L = X1 - X0, cx = (X0 + X1) / 2, floor = (mat: string, z0: number, z1: number, x0 = X0, x1 = X1) => k.box(x1 - x0, 2, z1 - z0, { mat, at: [(x0 + x1) / 2, -2, (z0 + z1) / 2], world: true, id: 0.33 });
  floor('marble', -NAVE, NAVE); floor('parquet', NAVE, ZN); floor('parquet', ZS, -NAVE);
  k.deco(() => { for (const z of [-NAVE, NAVE]) k.quad([X0, 0.03, z + 2.5], [X1, 0.03, z + 2.5], [X1, 0.03, z - 2.5], [X0, 0.03, z - 2.5], { mat: 'slab', world: true, id: 0.33 }); });
  // outer walls: south (two windows are doors for cats), north, west, and the east wall with the doors of the clock left out
  for (let i = 0; i < 8; i++) {
    k.group({ at: [bay(i), 0, ZS] }, () => wallBay(k, BAY, ways.includes(i) ? { sill, ww: 28.4, top: 71, open: true } : { sill: 38 }));
    k.group({ at: [bay(i), 0, ZN], rot: 180 }, () => wallBay(k, BAY, { sill: 40 }));
  }
  k.group({ at: [X0, 0, 0], rot: 90 }, () => wallBay(k, 60, { sill: 16, ww: 34, top: 74 })); k.group({ at: [X0, 0, (ZN + 30) / 2 + 1.5], rot: 90 }, () => wallBay(k, ZN - 27)); k.group({ at: [X0, 0, (ZS - 30) / 2 - 1.5], rot: 90 }, () => wallBay(k, -27 - ZS));
  // arcades: a broad arch over three bays at either end, two pointed ones between them
  for (const z of [-NAVE, NAVE]) {
    for (const x of [bay(3) - BAY / 2, bay(3) + BAY / 2, bay(4) + BAY / 2]) pier(k, x, z);
    k.deco(() => {
      const span = (x0: number, x1: number, arch: [number, number][]) => { const w = x1 - x0, out: [number, number][] = [[-w / 2, 44], [-w / 2, CEIL + 2], [w / 2, CEIL + 2], [w / 2, 44], ...arch.slice(1, -1).reverse()]; k.extrude(out, 3, { mat: 'stone', at: [(x0 + x1) / 2, 0, z], world: true, id: 0.22 }); for (const q of [-1.6, 1.6]) k.group({ at: [(x0 + x1) / 2, 0, z + q] }, () => rib(k, arch.slice(1, -1), 0.7)); };
      const a = bay(3) - BAY / 2; span(X0, a, broad(BAY * 3 - 5, 65, 46)); span(a, a + BAY, lancet(BAY - 6, 64, 46)); span(a + BAY, a + BAY * 2, lancet(BAY - 6, 64, 46)); span(a + BAY * 2, X1, broad(BAY * 3 - 5, 65, 46));
      k.box(L, 1.4, 4.4, ashlar(LIGHTSTONE, [cx, 67, z]));
    });
  }
  k.deco(() => {
    // the painted vault with its ribs, and coffered ceilings over the aisles
    const prof: [number, number][] = lancet(NAVE * 2 - 3, 98, 68, 0, 0, 9).slice(1, -1).reverse(); k.sweep([{ p: [X0, 0, 0] }, { p: [cx, 0, 0] }, { p: [X1, 0, 0] }], prof, { mat: 'vault', id: 0.4, step: 8, straight: true });
    for (let i = 0; i <= 8; i++) k.group({ at: [X0 + BAY * i, 0, 0], rot: 90 }, () => rib(k, lancet(NAVE * 2 - 3.5, 97.4, 68, 0, 0, 9).slice(1, -1), 0.9, '#ead6b2')); k.box(L, 1.2, 2, matte(GOLD, [cx, 96.4, 0]));
    for (const [z0, z1] of [[ZS - 1.6, -NAVE], [NAVE, ZN + 1.6]]) { k.box(L + 1, 3, z1 - z0, { mat: 'coffer', at: [cx, CEIL, (z0 + z1) / 2], world: true, id: 0.41 }); for (let i = 0; i <= 8; i++) k.box(2, 3, z1 - z0, matte(DARK, [X0 + BAY * i, CEIL - 3, (z0 + z1) / 2])); }
    k.box(L + 8, 3, NAVE * 2 + 8, matte(DARK, [cx, 101, 0])); k.box(3, 24, NAVE * 2 + 6, { mat: 'stone', at: [X0 - 1.5, CEIL + 4, 0], world: true, id: 0.21 }); // keep the sky out
  });
}

/** What the town sees of it: slates, a row of round windows with the light on, and stone cats where other churches have gargoyles. */
export function roofs(k: TrackKit): void {
  const L = X1 - X0, cx = (X0 + X1) / 2; k.mat('slates', { tex: 'rooftiles', color: '#6d6699', color2: '#443a68', scale: 9 });
  k.prop('gargoyle', () => { const s = (at: V3, o = {}) => matte(LIGHTSTONE, at, { id: 0.3, ...o }); k.ball(2.2, s([0, 2, -0.3], { scale: [0.86, 1.15, 1], seg: 14 })); k.ball(1.75, s([0, 5.1, 0.9], { scale: [1.1, 0.95, 1], seg: 14 })); for (const q of [-1, 1]) { k.cone(0.8, 1.7, s([q * 1.05, 6.2, 0.7], { sides: 7, rot: [0, 0, -q * 14] })); k.cyl(0.62, 3, s([q * 0.85, 0, 1.6], { sides: 8 })); k.ball(0.26, matte(INK, [q * 0.68, 5.2, 2.5], { seg: 6 })); } k.tube([[0.4, 0.5, -2.2], [2.6, 0.4, -1.6], [3, 0.2, 0.8], [2.3, -1.6, 1.6]], 0.42, s([0, 0, 0], { sides: 6 })); });
  k.deco(() => {
    for (const q of [-1, 1]) {
      const eave = q < 0 ? 3 - ZS + 3 : ZN + 6, foot = NAVE + 3.4; k.extrude([[eave, 79], [foot, 94], [foot, 92.6], [eave, 77.6]], L + 6.4, { mat: 'slates', at: [cx - 0.8, 0, 0], rot: q < 0 ? 90 : -90, world: true }); k.box(L + 9, 1.8, 2.8, matte(LIGHTSTONE, [cx, 76.6, q * (eave - 1.6)]));
      k.box(L + 2, 14, 2, { mat: 'stone', at: [cx, 91, q * (NAVE + 2.6)], world: true }); k.box(L + 9, 1.3, 2.4, matte(LIGHTSTONE, [cx, 104.4, q * (NAVE + 4.4)]));
      for (let i = 0; i < 8; i++) { k.cyl(3, 0.3, lamp('#ffcf7a', [bay(i), 98.6, q * (NAVE + 3.7)], { rot: [90, 0, 0], sides: 18 })); k.torus(3.1, 0.55, matte(LIGHTSTONE, [bay(i), 98.6, q * (NAVE + 3.8)], { rot: [90, 0, 0], seg: 20, sides: 6 })); }
    }
    k.extrude([[NAVE + 6, 105], [0, 141], [-NAVE - 6, 105]], L + 8, { mat: 'slates', at: [cx, 0, 0], rot: 90, world: true }); k.box(L + 9, 1, 1.2, metal(GOLD, [cx, 140.6, 0])); for (let i = 0; i <= 16; i++) k.ball(0.9, metal(GOLD, [X0 - 3 + (i * (L + 6)) / 16, 142.4, 0], { seg: 7 }));
    k.extrude([[52, 91], [0, 124], [-52, 91]], 89, { mat: 'slates', at: [X1 + 3.4 + 44.5, 0, -29], rot: 90, world: true });
    for (let i = 0; i <= 8; i++) k.place('gargoyle', { at: [X0 + BAY * i, 78.4, ZS - 4.4], rot: 180 });
    k.box(L + 6, 62, ZN - ZS + 6, { mat: 'stone', at: [cx, -64.4, (ZN + ZS) / 2], world: true, id: 0.21 }); k.box(90, 85, 100, { mat: 'stone', at: [X1 + 47, -64.4, -29], world: true, id: 0.21 }); k.box(L + 8, 2, 2, matte(LIGHTSTONE, [cx, -3, ZS - 3.4]));
  });
}

/** Shafts of dusty light from every south window down to the marble. */
export function shafts(k: TrackKit, ways: readonly number[] = [OUT, IN]): void {
  const dx = -SUN[0] / SUN[1], dz = -SUN[2] / SUN[1]; const sheet = (a: V3, b: V3, y: number) => { const down = (p: V3): V3 => [p[0] + dx * (p[1] - y), y, p[2] + dz * (p[1] - y)], s = G.shape(); G.quad(s, down(a), down(b), b, a, [0, 0, 1, 1]); k.add(s, { mat: 'beam', solid: false }); };
  for (let i = 0; i < 8; i++) { const x = bay(i), open = ways.includes(i), w = open ? 24 : 13; for (const y of open ? [44, 52, 60] : [52, 59, 65]) sheet([x - w / 2, y, ZS], [x + w / 2, y, ZS], 0.05); }
}

// ------------------------------------------------------------------------------------- roads, stairs, railings

/** The burgundy carpet along a path. Drawn only: cats feel the floor beneath it. */
export function runner(k: TrackKit, path: Step[], o: { w?: number; lift?: number; mat?: string } = {}): Road {
  let R!: Road; const lift = o.lift ?? 0.08, w = o.w ?? 6; k.deco(() => { R = k.road(path.map((q) => ({ p: [q.p[0], q.p[1] + lift, q.p[2]] as V3, w })), { mat: o.mat ?? 'runner', thick: 0, step: 2, id: 0.31 }); }); return R;
}

/** A staircase along any path: real steps with a real stair carpet to look at, a smooth ramp to run on. Flat stretches become landings. */
export function flight(k: TrackKit, path: Step[], o: { w: number; mat: string; side: string; rise?: number; thick?: number; runner?: string | false; nose?: Hex; grad?: number }): Road {
  const w = o.w, thick = o.thick ?? 1.2, R = k.road(path.map((q) => ({ p: q.p, w })), { mat: 'paint', only: 'collision', thick, step: 2 }), F = G.curve(path.map((q) => ({ p: q.p })), { step: 0.75 }), n = F.length, y0 = F[0].pos.y, y1 = F[n - 1].pos.y, m = Math.max(1, Math.round(Math.abs(y1 - y0) / (o.rise ?? 0.6))), up = y1 > y0 ? 1 : -1;
  const cut = [0]; let j = 0; for (let i = 0; i < m; i++) { const h = y0 + ((y1 - y0) * (i + 0.5)) / m; while (j < n - 1 && (F[j].pos.y - h) * up < 0) j++; cut.push(j); } cut.push(n - 1); // where one tread ends and the next begins
  const top = G.shape(), side = G.shape(), rug = G.shape(), nose = G.shape(); let v = 0; const P = (i: number, x: number, y: number, fwd = 0): V3 => { const f = F[i], t = f.tan, l = Math.hypot(t.x, t.z) || 1; return [f.pos.x + f.right.x * x + (t.x / l) * fwd, y, f.pos.z + f.right.z * x + (t.z / l) * fwd]; };
  for (let i = 0; i <= m; i++) {
    const h = y0 + ((y1 - y0) * i) / m, a = cut[i], b = cut[i + 1], steps = Math.max(1, Math.round((b - a) / 4)); if (b <= a) continue;
    for (let s = 0; s < steps; s++) {
      const p = a + Math.round(((b - a) * s) / steps), q = a + Math.round(((b - a) * (s + 1)) / steps), d = F[q].s - F[p].s; G.quad(top, P(p, -w, h), P(p, w, h), P(q, w, h), P(q, -w, h), [-w, F[p].s, w, F[q].s]);
      for (const x of [-w, w]) { const lo = (z: number) => F[z].pos.y - thick, A = x > 0 ? p : q, B = x > 0 ? q : p; G.quad(side, P(A, x, lo(A)), P(B, x, lo(B)), P(B, x, h), P(A, x, h), [F[A].s, lo(A), F[B].s, h]); }
      if (o.runner !== false) { G.quad(rug, P(p, -6, h + 0.09), P(p, 6, h + 0.09), P(q, 6, h + 0.09), P(q, -6, h + 0.09), [-6, v, 6, v + d]); v += d; }
    }
    if (i < m) { // the riser at the end of this tread
      const g = y0 + ((y1 - y0) * (i + 1)) / m, r = Math.abs(g - h), lo = Math.min(g, h), hi = Math.max(g, h); const face = (s: G.Shape, x: number, f: number, uv?: boolean) => { if (up > 0) G.quad(s, P(b, -x, lo, -f), P(b, x, lo, -f), P(b, x, hi + (uv ? 0.09 : 0), -f), P(b, -x, hi + (uv ? 0.09 : 0), -f), uv ? [-x, v, x, v + r] : undefined); else G.quad(s, P(b, x, lo, f), P(b, -x, lo, f), P(b, -x, hi + (uv ? 0.09 : 0), f), P(b, x, hi + (uv ? 0.09 : 0), f), uv ? [x, v + r, -x, v] : undefined); };
      face(side, w, 0); if (o.runner !== false) { face(rug, 6, 0.09, true); v += r; }
      if (o.nose && o.runner !== false) { const g0 = up > 0 ? 0 : -0.36, g1 = g0 + 0.36; G.quad(nose, P(b, -6, hi + 0.12, g0), P(b, 6, hi + 0.12, g0), P(b, 6, hi + 0.12, g1), P(b, -6, hi + 0.12, g1)); } // gold braid on the carpet, step by step: that is what speed looks like
      if (o.nose) for (const x of [-1, 1]) { const f = up > 0 ? -0.12 : 0.12, A = P(b, up > 0 ? (x > 0 ? 6.1 : -w) : x > 0 ? w : -6.1, hi - 0.16, f), B = P(b, up > 0 ? (x > 0 ? w : -6.1) : x > 0 ? 6.1 : -w, hi - 0.16, f); G.quad(nose, A, B, [B[0], hi + 0.03, B[2]], [A[0], hi + 0.03, A[2]]); }
    }
  }
  k.deco(() => {
    k.add(top, { mat: o.mat, id: 0.3 }); k.add(side, { mat: o.side, id: 0.36 }); if (o.runner !== false) k.add(rug, { mat: o.runner ?? 'runner', id: 0.31 }); if (o.nose) k.add(nose, metal(o.nose, undefined, { id: 0.32 }));
    k.sweep(path, [[w, -thick], [-w, -thick]], { mat: o.side, step: 3 });
  });
  return R;
}

/** Points beside a path: `x` to the right of it, `y` above. */
export function beside(k: TrackKit, path: Step[], x: number, y = 0, every = 2): V3[] { return k.curve(path, { step: every }).frames.map((f): V3 => { const l = Math.hypot(f.right.x, f.right.z) || 1; return [f.pos.x + (f.right.x / l) * x, f.pos.y + y, f.pos.z + (f.right.z / l) * x]; }); }

/** Low railing: a handrail on turned balusters. Keeps cats in, unless they leap. Its line is given at floor height. */
export function railing(k: TrackKit, line: V3[], o: { h?: number; wood?: Hex; post?: Hex; gap?: number; ends?: boolean; iron?: boolean; solid?: boolean; ball?: Hex } = {}): void {
  const h = o.h ?? 3, post = o.post ?? LIGHTSTONE, name = o.iron ? `bar${h}` : `baluster${h}`; if (line.length < 2) return;
  k.prop(name, () => { if (o.iron) { k.box(0.26, h - 0.3, 0.26, metal('#ffffff')); k.torus(0.55, 0.11, metal('#ffffff', [0, h * 0.58, 0], { rot: [90, 0, 0], seg: 8, sides: 4 })); } else k.lathe([[0.5, 0], [0.5, 0.3], [0.24, 0.55], [0.5, h * 0.36], [0.2, h * 0.72], [0.42, h - 0.45], [0.42, h - 0.2]], matte('#ffffff', undefined, { sides: 7 })); });
  const F = G.curve(line.map((p) => ({ p })), { step: 0.5 }), L = F[F.length - 1].s, every = o.iron ? 1.7 : 1.9, n = Math.max(1, Math.round(L / every)), at = (s: number) => F[Math.min(F.length - 1, Math.round(s / (L / (F.length - 1))))];
  k.deco(() => {
    for (let i = 0; i < n; i++) { const f = at(((i + 0.5) * L) / n); k.place(name, { at: [f.pos.x, f.pos.y, f.pos.z], rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, tint: post }); }
    k.sweep(line.map((p) => ({ p })), [[-0.55, h - 0.2], [-0.62, h + 0.1], [-0.35, h + 0.42], [0.35, h + 0.42], [0.62, h + 0.1], [0.55, h - 0.2], [-0.55, h - 0.2]], { ...gloss(o.wood ?? WALNUT), step: 2, caps: true }); if (!o.iron) k.sweep(line.map((p) => ({ p })), [[-0.6, 0], [-0.6, 0.34], [0.6, 0.34], [0.6, 0]], { ...matte(post), step: 2.5, caps: true });
    const big = Math.max(1, Math.round(L / 17)); for (let i = 0; i <= big; i++) { if (o.ends === false && (i === 0 || i === big)) continue; const f = at((i * L) / big); k.box(1.5, h + 0.7, 1.5, matte(o.iron ? IRON : post, [f.pos.x, f.pos.y - 0.1, f.pos.z], { rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI })); k.ball(0.75, metal(o.ball ?? BRASS, [f.pos.x, f.pos.y + h + 1.15, f.pos.z], { seg: 10 })); }
  });
  if (o.solid !== false) k.sweep(line.map((p) => ({ p })), [[-0.3, -0.3], [-0.3, h + 0.4], [0.3, h + 0.4], [0.3, -0.3]], { mat: 'paint', only: 'collision', surf: 'slick', step: 2 });
}

// --------------------------------------------------------------------------------------------------- shelves

/** A free-standing bookcase, books on both long sides (and at the ends if asked). A box in x and z, `h` high. `trim`: how far below the top the paint with the books ends; the usual 0.12 clears the board on top. */
export function shelf(k: TrackKit, x0: number, x1: number, z0: number, z1: number, h: number, o: { books?: string; back?: string; ends?: boolean; y?: number; cornice?: number; along?: 'x' | 'z'; solid?: boolean; surf?: SurfSpec; hollow?: number; trim?: number } = {}): void {
  const y = o.y ?? 0, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, books = o.books ?? 'booksR', b2 = o.back ?? books, along = o.along ?? 'x', c = o.cornice ?? 0.9;
  if (o.solid !== false) k.box(w, h, d, { mat: 'planks', only: 'collision', at: [cx, y, cz], surf: o.surf });
  k.deco(() => {
    const f = (s: G.Shape, m: string) => k.add(s, { mat: m, id: 0.55, uvAt: [0, -y - 1.2] }), Q = (a: V3, b: V3, u0: number, u1: number, m: string) => { const s = G.shape(); const e = h - (o.trim ?? 0.12); G.quad(s, a, b, [b[0], y + e, b[2]], [a[0], y + e, a[2]], [u0, y, u1, y + e]); f(s, m); }; const ends = o.ends ? books : 'panel', hole = o.hollow ?? 0; // a hollow one runs along x and has somebody else's end boards
    Q([x0, y, z1], [x1, y, z1], x0, x1, along === 'x' ? books : ends); Q([x1, y, z0], [x0, y, z0], -x1, -x0, along === 'x' ? b2 : ends); if (!hole) { Q([x1, y, z1], [x1, y, z0], -z1, -z0, along === 'z' ? books : ends); Q([x0, y, z0], [x0, y, z1], z0, z1, along === 'z' ? b2 : ends); } k.box(w, 0.1, d, { mat: 'planks', at: [cx, y + h - 0.1, cz], world: true });
    if (hole) for (const q of [-1, 1]) k.box(w + c, 1.1, 0.7 + c / 2, matte(DARK, [cx, y, cz + q * (d / 2 - 0.35 + c / 4)])); else k.box(w + c, 1.1, d + c, matte(DARK, [cx, y, cz])); k.box(w + c * 1.5, 0.8, d + c * 1.5, matte(WALNUT, [cx, y + h - 0.85, cz])); k.box(w + c * 0.8, 0.6, d + c * 0.8, matte(DARK, [cx, y + h - 1.45, cz]));
    const len = along === 'x' ? w : d, n = Math.max(1, Math.round(len / 11)); for (let i = 0; i <= n; i++) { const t = -len / 2 + (len * i) / n; if (hole) { k.box(1, h - 0.5 - hole, d + 0.5, matte(WALNUT, [cx + t, y + hole, cz])); for (const q of [-1, 1]) k.box(1, hole, 0.95, matte(WALNUT, [cx + t, y, cz + q * (d / 2 - 0.225)])); } else if (along === 'x') k.box(1, h - 1, d + 0.5, matte(WALNUT, [cx + t, y + 0.5, cz])); else k.box(w + 0.5, h - 1, 1, matte(WALNUT, [cx, y + 0.5, cz + t])); }
  });
}

/** An upright block on any ground plan ([x, z] corners). */
export function slab(k: TrackKit, plan: [number, number][], y: number, h: number, o: Prim): void { k.extrude(plan.map(([x, z]) => [x, -z]), h, { ...o, at: [0, y + h / 2, 0], rot: [-90, 0, 0] }); }

/** Bookcases shoulder to shoulder along a line of [x, z] points, fronts to its right: the outsides of the bends. Whoever runs wide has to meet books at less than 44 degrees
 *  and be led along them (any steeper is a bump), so: no gap, no niche, and nothing sticks out. `fill` goes on behind the line and closes whatever is left there. */
export function bank(k: TrackKit, line: [number, number][], h: number, o: { books: string[]; d?: number; y?: number; trim?: number; fill: [number, number][] }): void {
  const d = o.d ?? 3.5, y = o.y ?? 0, out: [number, number][] = line.map(([x, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x + ((b[1] - a[1]) / L) * d * 0.5, z - ((b[0] - a[0]) / L) * d * 0.5]; });
  for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; k.group({ at: [a[0], y, a[1]], rot: (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI }, () => shelf(k, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), -d, 0, h + (i % 2) * 0.06, { books: o.books[(i - 1) % o.books.length], trim: o.trim })); }
  slab(k, [...out.reverse(), ...o.fill], y, h - 0.5, { mat: 'planks', world: true });
}

/** A notice on a brass-edged board that hangs from two chains or stands on its own. */
export function notice(k: TrackKit, at: V3, rot: Rot, text: string, size: [number, number], o: { fg?: Hex; bg?: Hex; chain?: number; font?: 'display' | 'hand' | 'serif' | 'brush'; double?: boolean; back?: string; board?: Hex; post?: number } = {}): void {
  k.group({ at, rot }, () => k.deco(() => {
    const [w, h] = size; k.box(w + 0.9, h + 0.9, 0.5, gloss(o.board ?? DARK, [0, -h / 2 - 0.45, 0])); k.box(w + 0.35, h + 0.35, 0.62, metal(BRASS, [0, -h / 2 - 0.175, 0]));
    k.sign({ at: [0, 0, 0.36], size: [w, h], text, fg: o.fg ?? CREAM, bg: o.bg ?? WINE, font: o.font ?? 'serif' }); if (o.double || o.back || o.post || o.chain) k.sign({ at: [0, 0, -0.36], rot: 180, size: [w, h], text: o.back ?? text, fg: o.fg ?? CREAM, bg: o.bg ?? WINE, font: o.font ?? 'serif' });
    if (o.chain) for (const x of [-w * 0.38, w * 0.38]) k.cyl(0.14, o.chain, metal(BRASS, [x, h / 2 + 0.4, 0], { sides: 5 })); if (o.post) for (const x of [-w * 0.34, w * 0.34]) k.box(0.6, o.post, 0.45, gloss(DARK, [x, -h / 2 - 0.4 - o.post, 0]));
  }));
}
