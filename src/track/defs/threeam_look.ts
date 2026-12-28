// 3:00 AM, the paint box: ultraviolet dark, hot pink, toxic mint. The kitchen's own paints are mixed again, the road is a rug that glows.
import type { DeepPartial, Hex, StyleSpec, SurfType, V3 } from '../../core/types.ts';
import type { Prim, Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import type { Frame, Shape } from '../geo.ts';
import { kitchenMats } from './kitchen.ts';

export const N = {
  void: '#0b0318', ink: '#1a0b33', plum: '#2c1458', violet: '#5b35c9', lilac: '#b79bff', pale: '#e9dcff', pink: '#ff2e88', rose: '#ff7fbd', blush: '#ffc2e2', mint: '#4dffd2', teal: '#1f9d93', deep: '#123f55', gold: '#ffc84a', amber: '#ff9a3a', red: '#ff2036', ice: '#cfeeff', cream: '#fff1de',
} satisfies Record<string, Hex>;

export const c3 = (h: Hex): string => { const n = parseInt(h.slice(1), 16), f = (v: number): string => ((v / 255) ** 2.2).toFixed(3); return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
export const PAW = (q: string): string => `min(length((${q} - vec2(0., -.045))*vec2(1., 1.18)) - .08, min(min(length(${q} - vec2(-.1, .04)), length(${q} - vec2(.1, .04))) - .032, min(length(${q} - vec2(-.037, .092)), length(${q} - vec2(.037, .092))) - .036))`;

/** One eye in a cell: `q` -1..1, `op` 0 shut .. 1 open, `lk` where it looks (-1..1). x = lid line, y = white, z = pupil. */
const EYE = `vec3 eye(vec2 q, float op, vec2 lk){ float lid = (1. - q.x*q.x)*.62*op, in_ = smoothstep(.06, -.02, abs(q.y) - lid)*step(abs(q.x), 1.); float shut = smoothstep(.10, .03, abs(q.y + (1. - q.x*q.x)*.16))*step(abs(q.x), .95)*(1. - smoothstep(.05, .2, op)); float pu = smoothstep(.05, -.05, length((q - lk*vec2(.42,.2))*vec2(2.1, .95)) - .42); return vec3(shut, in_, pu*in_); }`;

/** Pairs of eyes, opening and closing, all over the night. Every pair keeps its own hours. */
export const NIGHT_SKY = `float y = dir.y; vec3 col = base;
  float neb = noise3(dir*2.3 + 4.)*.6 + noise3(dir*5.1)*.3 + noise3(dir*11.)*.1; col += vec3(.30,.03,.34)*smoothstep(.46,.78,neb)*.55 + vec3(.0,.20,.22)*smoothstep(.56,.86,noise3(dir*1.7 + 9.))*.5;
  float an = atan(dir.z, dir.x), v = asin(clamp(y,-1.,1.)), cv = cos(v);
  for (int i = 2; i >= 0; i--) { float fi = float(i), nc = i == 0 ? 11. : i == 1 ? 24. : 47., asp = .56; float cx = an/6.28318*nc, ci = mod(floor(cx), nc); vec2 g = vec2(cx, v*nc/(6.28318*asp) + 9.*hash21(vec2(ci, fi*13. + 2.))), id = vec2(ci, floor(g.y)), f = vec2(fract(g.x), fract(g.y)) - .5; float h = hash21(id + fi*31.), h2 = hash21(id + 7.7 + fi);
    if (h > .60 - .06*fi && cv > .3) { float sz = mix(.20, .47, h2*h2)*cv, hw = .88*sz/cv; vec2 o = (vec2(hash21(id + 3.1), hash21(id + 5.3)) - .5)*vec2(max(0., .96 - 2.*hw), max(0., .94 - .42*sz/asp)); vec2 p = vec2((f.x - o.x)*cv, (f.y - o.y)*asp)/sz; float t = fract(time*(.04 + .05*h2) + h*17.), op = smoothstep(0., .02, t)*smoothstep(.70, .67, t); op *= 1. - .95*step(.965, fract(time*.31 + h*9.)); float px = abs(p.x) - .52; vec2 q = vec2(px/.38, (p.y - abs(px)*.05 + (abs(p.x) - .52)*.10)/.185); float e = (1. - q.x*q.x)*op; float in_ = smoothstep(.12, -.06, abs(q.y) - e)*step(abs(q.x), 1.);
      vec2 look = vec2(.34*sin(time*.4 + h*30.), 0.); float pu = smoothstep(.14, -.02, length((vec2(q.x, q.y) - look)*vec2(2.7, .5)) - .42), h3 = hash21(id + 11.); vec3 ec = h3 < .42 ? vec3(.30,1.,.72) : h3 < .72 ? vec3(1.,.80,.22) : h3 < .95 ? vec3(1.,.30,.62) : vec3(1.,.08,.06); col = mix(col, ec*(1.05 - .32*fi)*(1. - pu*.97), in_*(.96 - .22*fi)); } }
  return col;`;

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#050110', mid: '#1c0838', bottom: '#0a0220', stars: { amount: 0.5, color: '#b7a0ff', twinkle: 0.8 }, glsl: NIGHT_SKY },
  fog: { color: '#1d0a3e', near: 110, far: 640, max: 0.82 },
  sun: { dir: [-0.42, 0.78, 0.46], color: '#8fa8ff', intensity: 0.62, shadow: '#160640', shadowStrength: 0.62 },
  ambient: { sky: '#7f63ff', ground: '#c0308f', intensity: 0.62 },
  shade: { steps: 3, softness: 0.1, wobble: 0.25, hatchStrength: 0.12, rim: 0.7, rimColor: '#59ffd9', ao: 0.7 },
  ink: { color: '#b14dff', width: 1.5, strength: 0.95, glow: 0.35, fadeNear: 70, fadeFar: 420 },
  bloom: { strength: 0.95, threshold: 0.82, radius: 0.8 },
  grade: { exposure: 1.1, contrast: 1.08, saturation: 1.18, temperature: -0.1, tint: '#ffffff', vignette: 0.38, paper: 0.1, grain: 0.05, chroma: 0.32 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#d9c2ff' }],
};

/** Far away the night's rim light turns everything flat into milk. This takes the share `q` of it back. */
export const DRY = (q: number): string => `{ float fr = 1. - max(dot(n, normalize(cameraPosition - wpos)), 0.); emissive -= uRimColor*(smoothstep(.62, .74, fr*(.55 + .45*n.y))*uHatch.w*${q.toFixed(2)})*(albedo*.6 + .4); }`;
/** A small woven fish, swimming towards +x, one long. */
const FISH = (q: string): string => `min(length((${q} - vec2(.08, 0.))*vec2(1., 1.9)) - .31, max(max(-.47 - ${q}.x, ${q}.x + .17), abs(${q}.y) - (-${q}.x - .13)*.85))`;
/**
 * The road: a kilim. Arrows, tone in tone, all point the way it goes; paws walk along it, fish swim along its hems, and every eighth piece has the time on it.
 * The tint is the ground of the rug, `br` the brush strokes the engine has already laid on. Whatever is finer than a few pixels fades into its mean.
 */
export const RUG = `float br = dot(albedo, vec3(1.))/max(dot(vTint, vec3(1.)), 1e-3); vec3 field = vTint, c; float a = abs(uv.x), fw = fwidth(uv.y), w = fw + .003, near = smoothstep(.030, .008, fw), mid = smoothstep(.10, .03, fw), zig = abs(fract(uv.y*7.) - .5)*.045;
  vec3 edge = ${c3(N.mint)}, paw = ${c3(N.blush)}, rose = ${c3(N.rose)}, deep = mix(field*.34, vec3(.085,.004,.20), .55);
  float v = uv.y + a*.85, sv = abs(fract(v*3.) - .5), sw = w*3.; c = mix(field, deep, mix(.42, smoothstep(.26 - sw, .26 + sw, sv), mid)*.50); c = mix(c, rose, smoothstep(sw + .016, .004, abs(sv - .26))*mid*.26);
  c = mix(c, deep, smoothstep(w, -w, abs(fract(uv.x*9.) - .5)/9. + sv/3. - .023)*near*.60);
  vec2 q = vec2(uv.x - .12*(mod(floor(uv.y), 2.)*2. - 1.), fract(uv.y) - .5); float pd = smoothstep(w, -w, ${PAW('q')}); c = mix(c, paw, pd);
  vec2 m = vec2(uv.x, mod(uv.y, 8.) - 4.); float md = length(m), dial = smoothstep(w, -w, md - .345); if (md < .36) { float an = atan(m.x, m.y)*1.90986, hand = min(max(abs(m.x) - .013, abs(m.y - .115) - .135), max(abs(m.y) - .013, abs(m.x - .075) - .090)), tick = max(abs(md - .285) - .020, abs(fract(an + .5) - .5)*md*.5236 - .009); vec3 d = mix(deep*.55, edge, max(smoothstep(w, -w, abs(md - .330) - .012), smoothstep(w, -w, tick))); d = mix(d, paw, smoothstep(w, -w, min(hand, md - .024))); c = mix(c, d, dial); pd = max(pd, dial*.4); }
  float e0 = smoothstep(-w, w, a - .366 - zig), e1 = smoothstep(-w, w, a - .396 - zig), e2 = smoothstep(-w, w, a - .470); c = mix(c, edge, e0); vec2 f = vec2(fract(uv.y*7. + .5) - .5, (a - .443)*7.); vec3 hem = mix(deep*.7, rose, smoothstep(w*7., -w*7., (${FISH('f')} + .02))*near); c = mix(c, hem, e1); c = mix(c, edge, e2); float lit = e0*(1. - e1) + e2;
  float rib = fract(uv.y*30.); c *= 1. - .10*smoothstep(.25, .1, abs(rib - .5))*near;
  albedo = c*br; emissive += c*(.26 + .34*lit + .25*pd); ${DRY(.56)}`;

/** The dark versions of everything the kitchen is painted with, and the new paints. */
export function nightMats(k: TrackKit): void {
  kitchenMats(k);
  k.matLike('floor', 'floor', { color: '#cbb8ff', color2: '#4a35a0', color3: '#24135c', spec: 0.7, glsl: DRY(0.42) });
  k.mat('wall', { tex: 'wallpaper', color: '#8f77d6', color2: '#6f57b8', color3: '#ff5fa8', scale: 15 }); k.matLike('wainscot', 'wainscot', { color: '#3f7f96', color2: '#2b5a78' }); k.mat('trim', { color: '#cdbcff' }); k.matLike('ceiling', 'ceiling', { color: '#8e7ad0' });
  k.matLike('runner', 'runner', { color: '#ffffff', scale: 1, glsl: RUG });
  k.mat('rug', { color: '#ffffff', scale: 1, glsl: RUG, foot: 'cloth' }); k.mat('rugback', { color: '#5a1450', foot: 'cloth' });
  // light without lamps
  for (const [n, c, e] of [['glowMint', N.mint, 1.15], ['glowPink', N.pink, 1.1], ['glowGold', N.gold, 0.9], ['glowRed', '#ff1030', 0.25], ['glowPale', '#efe6ff', 0.75], ['glowIce', '#bfe9ff', 0.8], ['glowAmber', N.amber, 1.0]] as [string, Hex, number][]) k.mat(n, { color: c, shade: 'glow', emissive: e, ink: 0.4 });
  k.mat('dusk', { color: '#3a2470' }); k.mat('nightwood', { tex: 'planks', color: '#7a5ac0', color2: '#4a2f8c', scale: 12 }); k.mat('dark', { color: '#1c1036' });
  k.mat('sisal', { tex: 'sisal', color: '#c9a2e8', color2: '#8a5cc0', surf: 'scratch' }); k.mat('jelly', { color: '#ff3f9a', shade: 'glass', alpha: 0.72, emissive: 0.35, emissiveColor: '#ff2e88', spec: 1, surf: { type: 'bounce', power: 34, foot: 'cloth' } });
}

// ------------------------------------------------------------------------------------------------------------- rugs

/** A strip along frames, `u` -.5 .. .5 across and one tile as long as the strip is wide. `h` = height above the frames at a lateral place. */
export function strip(F: Frame[], w: number | ((f: Frame) => number), lift = 0, across = 1, h?: (f: Frame, x: number) => number): Shape {
  const s = G.shape(), W = (f: Frame): number => (typeof w === 'number' ? w : w(f)), mean = F.reduce((a, f) => a + W(f), 0) / F.length, n = across + 1;
  for (const [i, f] of F.entries()) { const q = W(f), A = F[Math.max(0, i - 1)], B = F[Math.min(F.length - 1, i + 1)]; for (let j = 0; j < n; j++) { const u = j / across - 0.5, x = u * 2 * q, y = lift + (h ? h(f, x) : 0); let nx = f.up.x, ny = f.up.y, nz = f.up.z; if (h) { const d = (h(f, x + 0.6) - h(f, x - 0.6)) / 1.2, e = (h(B, x) - h(A, x)) / (B.s - A.s), l = Math.hypot(1, d, e); nx = (f.up.x - f.right.x * d - f.tan.x * e) / l; ny = (f.up.y - f.right.y * d - f.tan.y * e) / l; nz = (f.up.z - f.right.z * d - f.tan.z * e) / l; } G.vert(s, f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y, nx, ny, nz, u, f.s / (2 * mean)); } }
  for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < across; j++) { const a = i * n + j, b = a + n; s.i.push(a, a + 1, b + 1, a, b + 1, b); }
  return s;
}

/** Tassels at one end of a rug (`q` -1 at the start, 1 at the end), slightly ruffled. */
export function tassels(k: TrackKit, f: Frame, w: number, q: 1 | -1, lift = 0.06, tint: Hex = N.mint): void {
  const n = Math.round(w * 2.4), s = G.shape(); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * 2 * w, l = 1.5 + ((i * 53) % 7) * 0.09, lean = (((i * 37) % 11) - 5) * 0.055, at = (r: number, a: number): V3 => [f.pos.x + f.right.x * r + f.tan.x * a * q + f.up.x * lift, f.pos.y + f.right.y * r + f.tan.y * a * q + f.up.y * lift, f.pos.z + f.right.z * r + f.tan.z * a * q + f.up.z * lift]; const a = at(x - 0.12, 0), b = at(x + 0.12, 0), c = at(x + lean + 0.26, l), d = at(x + lean - 0.26, l); if (q > 0) G.quad(s, a, b, c, d); else G.quad(s, b, a, d, c); }
  k.deco(() => k.add(s, { mat: 'p-home-sheer', tint, id: 0.32 }));
}

export interface RugOptions { surf?: SurfType; tint?: Hex; thick?: number; step?: number; ends?: 0 | 1 | 2 | 3; mat?: string; back?: string; curb?: boolean; after?: Road }
/** A rug that is a road: solid, thick, free in the air if need be. Returns its path (route nodes!). `ends`: 1 = tassels at the start, 2 = at the end, 3 = both. `after`: it goes on where that one ends, without a seam, also in a bend. */
export function rugRoad(k: TrackKit, pts: { p: V3; w?: number; up?: V3; bank?: number }[], o: RugOptions = {}): Road {
  const R = k.curve(pts, { step: o.step ?? 1.5 }), F = R.frames, th = o.thick ?? 0.7, surf = o.surf ?? 'road', side: Partial<Prim> = { surf: surf === 'sticky' ? 'slick' : 'road' }, mean = (r: Road): number => r.frames.reduce((a, f) => a + f.w, 0) / r.frames.length;
  const a = o.after, e0 = a?.frames[a.frames.length - 1], from = a && e0 ? (e0.s / mean(a)) * mean(R) : 0; if (e0) { F[0].right.copy(e0.right); F[0].up.copy(e0.up); }
  k.add(strip(from ? F.map((f) => ({ ...f, s: f.s + from })) : F, (f) => f.w), { mat: o.mat ?? 'rug', tint: o.tint ?? N.pink, surf, id: 0.31 });
  if (th > 0) k.add(G.sweep(F, (f) => [[f.w, 0], [f.w, -th], [-f.w, -th], [-f.w, 0]], { caps: true }), { mat: o.back ?? 'rugback', ...side, id: 0.36 });
  const e = o.ends ?? 0; if (e & 1) tassels(k, F[0], F[0].w, -1); if (e & 2) tassels(k, F[F.length - 1], F[F.length - 1].w, 1); return R;
}
/** A rug lying on something: drawn only. */
export function runner(k: TrackKit, pts: { p: V3; w?: number; up?: V3 }[], o: { tint?: Hex; lift?: number; ends?: 0 | 1 | 2 | 3; mat?: string; step?: number } = {}): Road {
  const R = k.curve(pts, { step: o.step ?? 2 }), F = R.frames; k.deco(() => k.add(strip(F, (f) => f.w, o.lift ?? 0.08), { mat: o.mat ?? 'rug', tint: o.tint ?? N.pink, id: 0.31 })); const e = o.ends ?? 0; if (e & 1) tassels(k, F[0], F[0].w, -1, o.lift); if (e & 2) tassels(k, F[F.length - 1], F[F.length - 1].w, 1, o.lift); return R;
}

/** Runs `fn` with some of the kit's methods replaced, for pieces of the kitchen that must be cut, relabelled or re-surfaced on their way in here. */
export function patched(k: TrackKit, p: Partial<Record<'add' | 'place' | 'sign' | 'light' | 'mover' | 'prop' | 'spectator' | 'knockKind', (orig: (...a: never[]) => unknown, ...a: never[]) => unknown>>, fn: () => void): void {
  const K = k as unknown as Record<string, (...a: never[]) => unknown>, names = Object.keys(p) as (keyof typeof p)[]; for (const n of names) { const orig = K[n].bind(k) as (...a: never[]) => unknown; K[n] = (...a: never[]) => p[n]!(orig, ...a); }
  try { fn(); } finally { for (const n of names) delete K[n]; }
}
