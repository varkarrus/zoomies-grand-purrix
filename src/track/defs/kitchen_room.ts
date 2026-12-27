// Breakfast Dash, the room: the paint box, the walls, the light that falls in, and the rugs that are the road.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Opening, Prim, TrackKit } from '../kit.ts';
import { ready } from '../props/home.ts';

export const TOP = 9; // worktops and island
export const TABLE = 7.6;
export const SHELF = 24;
export const SILL = 11.5;
export const CEIL = 48;

// ------------------------------------------------------------------------------------------------- paint box

export const CREAM = '#fff3da', WHITE = '#fffaf0', TOMATO = '#e4553f', CORAL = '#ff8a6b', TEAL = '#2f979c', DEEP = '#24707c', SAGE = '#8fc7b8', DUCK = '#a9d6dc', BLUE = '#4f86d0', BRASS = '#f2b43c', BUTTER = '#ffd873', INK = '#3a2944', OAK = '#e6b27a', WOOD = '#c4834a', WALNUT = '#8b5433', STEEL = '#c9d7e6', PULP = '#cdbfd9', LEAF = '#62ab4b', CLOTH = '#fff8ea';

interface Extra { sides?: number; seg?: number; step?: number; arc?: number; open?: boolean; flat?: boolean; r2?: number; part?: number; squash?: number; straight?: boolean; closed?: boolean; round?: number }
export type Paint = (tint?: Hex | number, at?: V3, o?: Partial<Prim> & Extra) => Prim & Extra;
const brush = (mat: string): Paint => (tint, at, o) => ({ mat: `p-home-${mat}`, tint, at, ...o });
/** White paints that take their colour from the tint: whatever is untextured shares one draw call, however colourful it is. */
export const matte = brush('paint'), shiny = brush('gloss'), steel = brush('metal'), lamp = brush('lamp'), thin = brush('sheer'), hot = brush('flame');

/** A colour as the shader wants it. */
const vec = (h: Hex): string => { const n = parseInt(h.slice(1), 16), f = (v: number): string => ((v / 255) ** 2.2).toFixed(3); return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/** One paw print around the origin, toes toward +y, about .3 wide: signed distance. */
const PAW = (q: string): string => `min(length((${q} - vec2(0., -.045))*vec2(1., 1.18)) - .08, min(min(length(${q} - vec2(-.1, .04)), length(${q} - vec2(.1, .04))) - .032, min(length(${q} - vec2(-.037, .092)), length(${q} - vec2(.037, .092))) - .036))`;
/** What the rug shaders share: the tint is the ground of the rug, `br` the brush strokes that the engine has already laid on. */
const DYED = 'float br = dot(albedo, vec3(1.))/dot(vTint, vec3(1.)); vec3 field = vTint, c;';
/** Woven runner, one material for all of them: the border goes with the ground (red-yellow, coral-teal, mustard-petrol, cream-blue). U across (-.5 .. .5), V along the way you should go: paws walk there, one per tile, and the weave is
 *  tone on tone arrows that point there. Both turn into plain colour before they could flicker. */
const RUNNER = `${DYED} float g = field.g, a = abs(uv.x), wu = fwidth(uv.x) + .001, wv = fwidth(uv.y) + .001;
  vec3 paw = g > .6 ? ${vec(BLUE)} : ${vec('#fff1d0')}, edge = g > .6 ? paw : g > .27 ? ${vec(DEEP)} : g > .14 ? ${vec('#2f8f96')} : ${vec('#ffcf5e')};
  float p = (uv.y + a*.62)*5., w = (wv + wu*.62)*5., arrows = smoothstep(-w, w, abs(fract(p) - .5) - .25); c = field*(1.035 - .105*mix(arrows, .5, smoothstep(.12, .45, w)));
  c = mix(c, paw, smoothstep(wu, -wu, abs(a - .357) - .0055));
  float tooth = abs(fract(uv.y*8.) - .5)*2., t = wu/.062 + wv*16.; c = mix(c, edge, smoothstep(-t, t, (a - .381)/.062 - tooth)); c = mix(c, edge, smoothstep(-wu, wu, a - .443)); c = mix(c, paw, smoothstep(-wu, wu, a - .464));
  vec2 q = vec2(uv.x - .1*(mod(floor(uv.y), 2.)*2. - 1.), fract(uv.y) - .5); float d = ${PAW('q')}; w = min(fwidth(d), .04); c = mix(c, paw, smoothstep(w, -w, d)); albedo = c*br;`;
/** Round braided rug, UV in world units: coils of rag, and between radius 14 and 29 the band with the paws, walking anticlockwise. The stitches of neighbouring coils lean against each other: arrows again. */
const COIL = ((): string => { const r0 = 14, r1 = 29, mid = (r0 + r1) / 2, wide = r1 - r0, n = 2 * Math.round((mid * Math.PI) / wide) /* even, or the paws limp where the angle jumps */; return `${DYED} float d = length(uv), an = atan(uv.y, uv.x), w = fwidth(d) + .004, ring = floor(d/1.5), f = fract(d/1.5), rag = mod(ring, 5.), dye = mod((rag < 1. ? 0. : rag - 1.) + (field.g > .27 ? 2. : 0.), 3.);
  c = abs(rag - 1.) < .5 || rag > 3.5 ? ${vec('#fff1d0')} /* always next to the band */ : dye < .5 ? ${vec(TOMATO)} : dye < 1.5 ? ${vec('#f3b23e')} : ${vec('#2f8f96')};
  if(d > ${r0}. && d < ${r1}.) c = field;
  float near = smoothstep(.5, .15, w), st = fract(an/6.28318*floor(6.28318*(ring + .5)*1.5/2.9) + (f - .5)*.52*(mod(ring, 2.)*2. - 1.)), sw = w*.8;
  c *= 1. + near*(.035 - .08*smoothstep(-sw, sw, abs(st - .5) - .25)); c *= 1. - near*.16*smoothstep(.05 + w, .05, min(f, 1. - f));
  if(d > ${r0}. && d < ${r1}.){ float al = an/6.28318*${n}.; vec2 q = vec2((d - ${mid.toFixed(1)})/${wide}. - .1*(mod(floor(al), 2.)*2. - 1.), fract(al) - .5); float pw = w/${wide}. + .002; c = mix(c, ${vec('#fff1d0')}, smoothstep(pw, -pw, ${PAW('q')})); }
  albedo = c*br;`; })();

/** Everything the kitchen is painted with. 3:00 AM reuses these names with other colours. */
export function kitchenMats(k: TrackKit): void {
  ready(k); // the paints of the ready-made props
  // shell
  k.mat('floor', { tex: 'checker', color: '#fdf0d4', color2: '#a3cfd6', color3: '#86aab8', scale: 28, spec: 0.25 });
  k.mat('wall', { tex: 'wallpaper', color: '#ffe7ae', color2: '#f8d488', color3: '#f0936c', scale: 15 }); k.mat('wainscot', { tex: 'panelling', color: '#86bdb2', color2: '#5f9d96', scale: 14 });
  k.mat('tiles', { tex: 'tiles', color: '#fffaf0', color2: '#a9c3d2', color3: '#4f86d0', scale: 13, spec: 0.35 }); k.mat('trim', { color: '#fff7e6' }); k.mat('ceiling', { color: '#fff4dc', scale: 1, glsl: 'float v = uv.y/5.2, w = fwidth(v), f = abs(fract(v) - .5); albedo *= .95 + .07*hash21(vec2(floor(v), 3.)) + .02*sin(uv.x*.13 + floor(v)*2.); albedo *= 1. - .30*smoothstep(.5 - .022 - w, .5 - .022 + w, f);' });
  k.mat('beam', { color: '#fff3c6', shade: 'holo', alpha: 0.13, scale: 1, double: true, glsl: 'alpha *= smoothstep(0., .14, uv.x)*smoothstep(1., .86, uv.x)*mix(.25, 1., uv.y)*(.35 + 1.1*noise(vec2(uv.x*13. + wpos.x*.02, time*.05)));' });
  // furniture
  k.mat('cabinet', { color: '#f6efdc' }); k.mat('kick', { color: '#4a4468' });
  k.mat('block', { tex: 'planks', color: '#eebb78', color2: '#bd7f48', scale: 14 }); k.mat('blockEdge', { color: '#d8934a' });
  k.mat('wood', { tex: 'planks', color: '#c98a55', color2: '#8c5533', scale: 9 }); k.mat('timber', { tex: 'planks', color: '#b57a4c', color2: '#7f4e34', scale: 22 }); k.mat('woodFlat', { color: '#c98048' });
  k.mat('sisal', { tex: 'sisal', color: '#e6bf80', color2: '#b98a4c', surf: 'scratch' }); k.mat('metal', { color: '#cfd8e3', spec: 0.9 }); k.mat('chrome', { color: '#e9f0f7', spec: 1, surf: 'slick' }); k.mat('dark', { color: '#3a3352' });
  k.mat('towel', { tex: 'stripes', color: '#fffaf0', color2: '#5d93d6', scale: 9, double: true, sway: 0.012 });
  // breakfast
  k.mat('milk', { color: '#fffaf0', spec: 0.5, scale: 1, surf: { type: 'puddle', foot: 'water' }, glsl: 'vec2 q = wpos.xz; float m = 3.1*(noise(q*.07 + vec2(time*.05, 0.)) + .5*noise(q*.16 - vec2(0., time*.07))), f = abs(fract(m) - .5), w = fwidth(m); albedo *= mix(vec3(1.), vec3(.66,.79,.95), .85*smoothstep(.05 + w, .05, f)*smoothstep(.42, .56, noise(q*.1 + 9.)));' }); k.mat('cereal', { color: '#f0a63c', surf: 'soft', scale: 1, glsl: 'float q = noise(uv*1.7) + .5*noise(uv*4.1); albedo *= mix(vec3(1.), vec3(.74,.5,.3), smoothstep(.98, 1.03, q)*.7); albedo = mix(albedo, vec3(1.,.82,.5), smoothstep(.42, .37, q)*.6);' }); k.mat('foam', { color: '#d3e8f8', spec: 0.3, scale: 1, surf: { type: 'bounce', power: 25 }, glsl: 'float d = 9.; vec3 m = abs(n); vec2 p = m.y > .55 ? wpos.xz : m.x > m.z ? wpos.zy + 5. : wpos.xy + 11., g = floor(p*.62); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 c = g + vec2(i,j), o = vec2(hash21(c), hash21(c + 7.3)); d = min(d, abs(length(p*.62 - c - .15 - .7*o) - .2 - .28*hash21(c + 3.1))); } float w = fwidth(p.x)*.62; albedo *= mix(vec3(.5,.72,.95), vec3(1.), smoothstep(.02, .035 + w, d));' });
  k.mat('pour', { color: '#fffaf0', spec: 0.4, double: true, scale: 1, glsl: 'float s = noise(vec2(uv.x*9., uv.y*2.2 + time*2.6))*.6 + noise(vec2(uv.x*23., uv.y*4. + time*4.))*.4; albedo *= mix(vec3(.72,.83,.95), vec3(1.), smoothstep(.34, .46, s));' });
  // the road: rugs, a ramp, tea towels
  k.mat('runner', { color: '#ffffff', scale: 1, glsl: RUNNER }); k.mat('coil', { color: '#ffffff', scale: 1, glsl: COIL });
  k.mat('cover', { tex: 'gingham', color: '#5d93d6', color2: '#fffaf0', scale: 5, foot: 'cloth' });
  k.mat('ramp', { tex: 'carpet', color: '#f0874a', color2: '#ffc46a', surf: 'road' });
  // outside
  k.mat('soil', { tex: 'dirt', color: '#b67c52', color2: '#7f4f33', scale: 9 }); k.mat('trail', { color: '#ffffff', scale: 1, glsl: `if (uv.y < .1 + 1.7*uv.x*uv.x + .16*noise(vec2(uv.x*7., 3.)) || abs(uv.x) > .495 - .07*noise(vec2(uv.y*2.6, sign(uv.x)*4.))) discard; /* trodden, not cut */ vec2 q = vec2(uv.x - .13*(mod(floor(uv.y), 2.)*2. - 1.), fract(uv.y) - .5); float w = fwidth(uv.y) + .004; vec3 c = mix(${vec('#d9a372')}, ${vec('#cd9260')}, step(.52, noise(wpos.xz*.8))); c = mix(c, ${vec('#a86b44')}, smoothstep(w, -w, ${PAW('q')})); albedo *= c;` }); k.mat('planter', { color: '#e8734a' });
  k.mat('lawn', { tex: 'grass', color: '#9bd45f', color2: '#6fb84e', color3: '#fff3a8', scale: 34, surf: 'kill' }); k.mat('facade', { tex: 'brick', color: '#e79a76', color2: '#f6dfc4', scale: 15 });
}

// ------------------------------------------------------------------------------------------------- the shell

/** The sun: every beam, patch and shadow in the room follows from this. */
export const SUN: V3 = [-0.4, 0.56, 0.73];
interface Pane { x: number; w: number; y: number; h: number; open?: boolean }
export const WINDOWS: Pane[] = [{ x: 113.5, w: 44, y: 15, h: 22 }, { x: 57.5, w: 34, y: 15, h: 22 }, { x: -34, w: 28, y: SILL, h: 26, open: true }, { x: -111, w: 34, y: SILL, h: 26, open: true }]; // the last one is wider toward the flower box: cats turn in there, and their cameras need room
/** Roof windows between the beams: [x0, x1, z0, z1]. The northern row lights the start straight, the others lane A, the table and lane B. */
const ROOFLIGHTS: [number, number, number, number][] = [[-107, -67, -27, -5], [-49, -9, -27, -5], [9, 49, -27, -5], [64, 110, -27, -5], [-107, -67, 48, 82], [-49, -9, 20, 56], [9, 49, 48, 82], [64, 110, 48, 82]];
/** Openings of the window wall, as distances along it. */
const openings = (frame?: string): Opening[] => WINDOWS.map((o) => ({ at: 151.5 - o.x, w: o.w, y: o.y, h: o.h, frame, frameW: 1.6 }));

/** Room shell. Window wall at z = 100, ceiling at 48. */
export function room(k: TrackKit): void {
  k.box(300, 2, 200, { mat: 'floor', at: [0, -2, 0], world: true });
  const wall = (a: [number, number], b: [number, number], o: Opening[] = []) => k.wall(a, b, { mat: 'wall', h: CEIL, t: 3, openings: o });
  wall([151.5, 101.5], [-151.5, 101.5], openings('trim')); wall([-151.5, 101.5], [-151.5, -101.5]); wall([-151.5, -101.5], [151.5, -101.5]); wall([151.5, -101.5], [151.5, 101.5]);
  k.deco(() => {
    // blue and white tiles behind the worktop, up to a picture rail and round the windows
    let x = 150; for (const o of [...WINDOWS, { x: -150, w: 0, y: 0, h: 0 }]) { const to = o.x + o.w / 2; k.box(x - to - 1.4, 13, 0.4, { mat: 'tiles', at: [(x + to) / 2, TOP, 99.9], world: true, id: 0.5 }); if (o.w) k.box(o.w + 3, o.y - TOP - 1, 0.4, { mat: 'tiles', at: [o.x, TOP, 99.9], world: true, id: 0.5 }); k.box(x - to - 2.6, 0.7, 0.9, { mat: 'trim', at: [(x + to) / 2, TOP + 13, 99.8] }); x = o.x - o.w / 2; }
    for (const o of WINDOWS) if (!o.open) { k.box(o.w, o.h, 0.3, { mat: 'p-home-glass', surf: 'slick', at: [o.x, o.y, 101.5] }); for (const f of [-1, 1]) k.box(0.9, o.h, 1, { mat: 'trim', at: [o.x + (f * o.w) / 6, o.y, 101.4] }); k.box(o.w, 0.9, 1, { mat: 'trim', at: [o.x, o.y + o.h * 0.62, 101.4] }); k.box(o.w + 6, 1.1, 5, { mat: 'trim', at: [o.x, o.y - 1.1, 98.8], round: 0.3 }); }
    // wainscot round the three walls you race past, dado rail, skirting, cornice
    for (const [w, px, pz, r] of [[300, 0, -99.7, 0], [200, 149.7, 0, 90], [200, -149.7, 0, 90]]) { k.box(w, 13, 0.6, { mat: 'wainscot', at: [px, 0, pz], rot: r }); k.box(w, 0.9, 1.4, { mat: 'trim', at: [px, 13, pz], rot: r }); k.box(w, 1.6, 1.3, { mat: 'trim', at: [px, 0, pz], rot: r }); }
    for (const [w, px, pz, r] of [[300, 0, -99, 0], [300, 0, 99, 0], [200, 149, 0, 90], [200, -149, 0, 90]]) { k.box(w, 1.2, 1.6, { mat: 'trim', at: [px, CEIL - 5.4, pz], rot: r }); k.box(w, 1.6, 2.6, { mat: 'trim', at: [px, CEIL - 1.6, pz], rot: r }); }
    roof(k);
  });
}

/** Ceiling boards with holes for the roof windows, their glazing bars, and the beams between them. */
function roof(k: TrackKit): void {
  const zs = [-100, 100, ...ROOFLIGHTS.flatMap((r) => [r[2], r[3]])].sort((a, b) => a - b);
  for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i], z1 = zs[i + 1]; if (z1 - z0 < 0.01) continue; let x = -150; const piece = (to: number) => { if (to - x > 0.01) k.box(to - x, 3, z1 - z0, { mat: 'ceiling', at: [(x + to) / 2, CEIL, (z0 + z1) / 2], world: true, id: 0.4 }); };
    for (const r of ROOFLIGHTS.filter((q) => q[2] < z1 - 0.01 && q[3] > z0 + 0.01).sort((a, b) => a[0] - b[0])) { piece(r[0]); x = r[1]; } piece(150);
  }
  for (const [x0, x1, z0, z1] of ROOFLIGHTS) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, y = CEIL + 1.4; for (const s of [-1, 1]) { k.box(w + 3.4, 0.7, 1.6, { mat: 'trim', at: [cx, CEIL - 0.6, cz + s * (d / 2 + 0.7)] }); k.box(1.6, 0.7, d, { mat: 'trim', at: [cx + s * (w / 2 + 0.7), CEIL - 0.6, cz] }); }
    const nx = Math.round(w / 10), nz = Math.round(d / 11); for (let i = 1; i < nx; i++) k.box(0.9, 1, d, { mat: 'trim', at: [x0 + (w * i) / nx, y, cz] }); for (let i = 1; i < nz; i++) k.box(w, 1, 0.9, { mat: 'trim', at: [cx, y, z0 + (d * i) / nz] });
  }
  for (let i = -2; i <= 2; i++) k.box(200, 4, 5, { mat: 'timber', at: [i * 58, CEIL - 4, 0], rot: 90 });
}

/** Light you can see: soft sheets from every window and roof window down to the floor, along `sun`. */
export function sunbeams(k: TrackKit, sun: V3 = SUN, mat = 'beam'): void {
  const dx = -sun[0] / sun[1], dz = -sun[2] / sun[1]; const sheet = (a: V3, b: V3) => { const down = (p: V3): V3 => [p[0] + dx * p[1], 0.05, p[2] + dz * p[1]], s = G.shape(); G.quad(s, down(a), down(b), b, a, [0, 0, 1, 1]); k.add(s, { mat, solid: false }); };
  for (const [x0, x1, z0, z1] of ROOFLIGHTS) { for (const f of [0.15, 0.5, 0.85]) sheet([x0 + (x1 - x0) * f, CEIL, z0], [x0 + (x1 - x0) * f, CEIL, z1]); for (const f of [0.3, 0.7]) sheet([x0, CEIL, z0 + (z1 - z0) * f], [x1, CEIL, z0 + (z1 - z0) * f]); }
  for (const o of WINDOWS) for (const f of [0.2, 0.5, 0.8]) sheet([o.x - o.w / 2, o.y + o.h * f, 100], [o.x + o.w / 2, o.y + o.h * f, 100]);
}

// -------------------------------------------------------------------------------------------------- the road

/** A runner rug along points on the floor ([x, z] or [x, y, z]), `w` = half its width, fringed at both ends. Drawn only: cats feel the floor beneath. */
export function runnerRug(k: TrackKit, ground: Hex, w: number, points: (V3 | [number, number])[], o: { mat?: string; fringe?: boolean; lift?: number; tassel?: Hex } = {}): void {
  const lift = o.lift ?? 0.07, P = points.map((p) => ({ p: (p.length === 2 ? [p[0], lift, p[1]] : [p[0], p[1] + lift, p[2]]) as V3 }));
  k.deco(() => {
    const F = k.curve(P, { step: 2 }).frames, rug = G.sweep(F, [[-w, 0], [w, 0]], { smooth: true }); for (let i = 0; i < rug.uv.length; i++) rug.uv[i] /= 2 * w; // a tile is as long as the rug is wide
    k.add(rug, { mat: o.mat ?? 'runner', tint: ground, id: 0.31 }); if (o.fringe === false) return; const n = Math.round(w * 2.4), s = G.shape();
    for (const [f, q] of [[F[0], -1], [F[F.length - 1], 1]] as const) for (let i = 0; i < n; i++) { // tassels, slightly ruffled
      const x = ((i + 0.5) / n - 0.5) * 2 * w, l = 1.5 + ((i * 53) % 7) * 0.09, lean = (((i * 37) % 11) - 5) * 0.055, at = (r: number, a: number): V3 => [f.pos.x + f.right.x * r + f.tan.x * a * q, f.pos.y - 0.02, f.pos.z + f.right.z * r + f.tan.z * a * q];
      const a = at(x - 0.12, 0), b = at(x + 0.12, 0), c = at(x + lean + 0.26, l), d = at(x + lean - 0.26, l); if (q > 0) G.quad(s, a, b, c, d); else G.quad(s, b, a, d, c);
    }
    k.add(s, matte(o.tassel ?? '#fff1d0', undefined, { id: 0.32 }));
  });
}
/** A round braided rug for a corner; `turn` 1 = the paws walk anticlockwise seen from above, -1 = clockwise. */
export function roundRug(k: TrackKit, ground: Hex, at: V3, r: number, turn: 1 | -1 = 1): void { k.deco(() => { k.cyl(r, 0.05, { mat: 'coil', tint: ground, at, sides: 72, scale: [turn, 1, 1] }); }); }
/** Chequers across the road, one unit each, centred on `at`; `long` along x. */
export function chequers(k: TrackKit, at: V3, long: number, wide: number): void {
  const s = [G.shape(), G.shape()]; for (let i = 0; i < long; i++) for (let j = 0; j < wide; j++) { const x = i - long / 2, z = j - wide / 2; G.quad(s[(i + j) & 1], [x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z]); }
  k.deco(() => { k.add(s[0], matte('#3a3352', at, { id: 0.33 })); k.add(s[1], matte('#fff6e4', at, { id: 0.33 })); });
}
