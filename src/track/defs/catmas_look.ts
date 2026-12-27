// THE NIGHT BEFORE CATMAS, part 2: paints and light, and the small things that are used all over the room.
import { Quaternion, Vector3 } from 'three';
import type { DeepPartial, Hex, MotionContext, StyleSpec, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { BULBS, C, type Pt } from './catmas_plan.ts';

/**
 * 11:58 pm. The moon comes in through three windows and nowhere else, so it is the "sun" here, strong and very blue. What the walls keep from it is lit by the
 * colour of the shadows, and that is the colour of a room with a fire in it: warm. Orange against blue, wherever one looks.
 */
export const STYLE: DeepPartial<StyleSpec> = {
  sky: {
    top: '#060b29', mid: '#3a57b4', bottom: '#22306e', stars: { amount: 0.8, color: '#fff3cf', twinkle: 0.6 }, disc: { dir: [0.2, 0.235, 0.95], size: 0.075, color: '#fff4d0', glow: 0.8, kind: 'moon' },
    // thin clouds that the moon shines through, and a green breath of northern light
    glsl: `float h = max(dir.y, 0.); vec2 q = dir.xz/(h + .22); float c = fbm(q*1.3 + vec2(time*.01, 0.)); base += vec3(.10,.13,.24)*smoothstep(.45,.8,c)*smoothstep(.0,.16,h);
      float w = sin(q.x*1.6 + fbm(q*.7 + time*.02)*5.); base += vec3(.03,.22,.17)*smoothstep(.55,1.,w)*smoothstep(.12,.34,h)*smoothstep(.95,.4,h); return base;`,
  },
  fog: { color: '#2b2148', near: 170, far: 760, max: 0.42 },
  sun: { dir: [0.17, 0.5, 0.85], color: '#86a9ff', intensity: 1.5, shadow: '#a47656', shadowStrength: 0.88 },
  ambient: { sky: '#8a8cc0', ground: '#d89a5c', intensity: 0.6 },
  shade: { steps: 3, softness: 0.06, wobble: 0.14, hatch: 'stipple', hatchScale: 6, hatchStrength: 0.1, rim: 0.4, rimColor: '#ffcf9a', ao: 0.65, brush: 0.6 },
  ink: { color: '#170c2c', width: 1.6, strength: 0.85, wobble: 0.9, boil: 5, fadeNear: 110, fadeFar: 460 },
  bloom: { strength: 0.6, threshold: 0.95, radius: 0.75 },
  grade: { exposure: 1.08, contrast: 1.07, saturation: 1.12, temperature: 0.03, vignette: 0.3, paper: 0.22, grain: 0.02 },
  ambientFx: [{ kind: 'dust', amount: 0.6, color: '#ffd9a0' }],
  wind: { dir: [0.4, 0, 1], strength: 0.4 },
};

/** Tongues of flame on an upright sheet: uv in units, `H` high. Everything outside the flame is thrown away. */
const FLAME = (H: number): string => `float fy = uv.y/${H.toFixed(1)}; float fn = fbm(vec2(uv.x*.16, uv.y*.1 - time*1.5)) + .5*noise(vec2(uv.x*.42 + 7., uv.y*.24 - time*2.6)); float fl = fn*1.25 - fy*1.5 - .12; if(fl < .1) discard; vec3 fc = mix(vec3(1.,.22,.03), vec3(1.,.62,.12), smoothstep(.14,.42,fl)); fc = mix(fc, vec3(1.,.93,.6), smoothstep(.42,.8,fl)); albedo = fc; emissive += fc*.9;`;

/**
 * What is printed on the road: candy stripes along both edges, snowflakes and stars in between, and the paws of everybody who came this way before.
 * The uv says where one is (see printed()): below 10 it is the way in from the edge, around 30 it is the way from the middle.
 */
const PRINT = `
vec2 p = uv*13.; float aa = max(fwidth(p.x), fwidth(p.y)), far = smoothstep(.3, 1.8, aa);
if(p.x < 10.){
  float s = abs(fract((p.y + p.x*1.3)/2.8) - .5)*2., red = mix(smoothstep(.5 - aa, .5 + aa, s), .5, far); albedo = mix(vec3(.92,.8,.62), vec3(.56,.018,.04), red)*(.86 + .2*noise(p*vec2(1.2,.35)));
  albedo = mix(albedo, vec3(.95,.52,.08), smoothstep(1.2 - aa*.5, 1.2 + aa*.5, p.x)); emissive = albedo*.15;
} else {
  float x = p.x - 30.; vec2 g = vec2(x, p.y)/6.4; g.y += .5*mod(floor(g.x), 2.); vec2 id = floor(g), h = hash22(id + 3.), f = (fract(g) - .5)*6.4 + (h - .5)*2.; float kind = hash21(id + 9.);
  float r = length(f), phi = .5236 - abs(mod(atan(f.y, f.x) + h.x*3., 1.0472) - .5236), R = 1.15 + .55*h.y; vec2 s = r*vec2(cos(phi), sin(phi));
  float d = max(s.y - .085, s.x - R); d = min(d, max(abs((s.x - R*.42)*.766 - s.y*.643) - .07, s.y - R*.34)); d = min(d, max(abs((s.x - R*.72)*.766 - s.y*.643) - .06, s.y - R*.2));
  if(kind > .5) d = (pow(abs(f.x), .55) + pow(abs(f.y), .55) - .95)*.6; if(kind > .84) d = r - .22;
  albedo = mix(albedo, vec3(.95,.82,.62), smoothstep(aa*.7, -aa*.7, d)*.42*(1. - far));
  float row = floor(p.y/1.7), sd = mod(row, 2.)*2. - 1.; vec2 q = vec2(x - sd*.75 - 1.8*sin(row*.13), p.y - (row + .5)*1.7)/.56; q.x = abs(q.x);
  float t = min(length(q - vec2(0.,-.3))*.9 - .42, min(length(q - vec2(.24,.42)) - .2, length(q - vec2(.62,.1)) - .18));
  albedo *= 1. + .1*smoothstep(4., 1.4, abs(x - 1.8*sin(p.y*.0765))); albedo *= 1. - .45*smoothstep(aa*1.6, -aa*1.6, t)*(1. - far)*smoothstep(.38, .5, noise(vec2(row*.045, 3.)));
}`;
/** Fleece: every lock is a little spiral, and between the locks it is dark. */
const CURLS = `
vec2 g = uv*5./1.55; g.x += .5*mod(floor(g.y), 2.); vec2 id = floor(g), h = hash22(id + 11.), f = fract(g) - .5 + (h - .5)*.22; float r = length(f)*2.1, a = atan(f.y, f.x)/6.2832*(h.x > .5 ? 1. : -1.), aa = fwidth(uv.x)*7.;
float s = abs(fract(r*1.7 + a + h.y) - .5)*2.; float line = (1. - smoothstep(.1 + aa, .34 + aa, s))*smoothstep(1.25, .8, r); albedo *= 1. - (.24*line + .2*smoothstep(.85, 1.35, r))*(1. - smoothstep(.25, 1.1, aa));`;
/** Glass balls: the three windows on one side, the fire on the other, whatever their own colour is. */
const MIRROR = `
vec3 r = reflect(normalize(wpos - cameraPosition), n); float f = 1. - abs(dot(r, n)); vec3 e = mix(vec3(.16,.06,.03), vec3(.03,.05,.14), smoothstep(-.5,.5,r.z));
if(r.z > .08){ vec2 w = r.xy/r.z; float cx = fract((w.x + .16)/.34); e += vec3(.42,.62,1.2)*step(-.9,w.x)*step(w.x,.2)*step(-.34,w.y)*step(w.y,.5)*step(.16,cx)*step(.035,abs(cx - .58))*step(.03,abs(w.y - .06)); }
if(r.z < -.08){ vec2 w = r.xy/-r.z - vec2(-.3,-.3); e += vec3(1.7,.55,.1)*smoothstep(.42,.05,length(w*vec2(1.,1.4))); }
albedo *= .82; emissive += e*mix(albedo*1.6 + .1, vec3(1.), .35 + .4*f);`;
/** A lamp is white hot in the middle, and no two of them twinkle together. */
const LAMP = 'float c = abs(dot(n, normalize(cameraPosition - wpos))), tw = .86 + .16*sin(time*2.2 + wpos.x*.9 + wpos.z*1.3 + wpos.y*.7); albedo = mix(albedo*.92, vec3(1.15,1.1,.98), smoothstep(.7,.99,c)*.72)*tw;';

export function mats(k: TrackKit): void {
  k.mat('flat', { color: C.white }); k.mat('shiny', { color: C.white, spec: 0.55 }); k.mat('lamp', { color: C.white, shade: 'glow', emissive: 0.7, ink: 0.35, glsl: LAMP }); k.mat('warm', { color: '#ffd68a', shade: 'glow', emissive: 0.35, ink: 0.5 });
  k.mat('parquet', { tex: 'parquet', color: '#8a5638', color2: '#5b3428', scale: 11, spec: 0.12 }); k.mat('wall', { tex: 'wallpaper', color: '#234a50', color2: '#2f6166', color3: '#c79f4c', scale: 30 }); k.mat('panel', { tex: 'panelling', color: '#6d4031', color2: '#40242a', scale: 17 });
  k.mat('ceiling', { color: '#474c86' }); k.mat('wood', { tex: 'planks', color: '#7d4a32', color2: '#4a2a28', scale: 16 }); k.mat('polish', { color: '#6a3626', spec: 0.5 }); k.mat('white', { color: '#f5e4cb', spec: 0.12 });
  k.mat('brick', { tex: 'brick', color: '#8d4a3a', color2: '#3c2434', scale: 13 }); k.mat('stone', { tex: 'marble', color: '#a4826f', color2: '#c4a48a', color3: '#75565a', scale: 15 }); k.mat('hearth', { tex: 'marble', color: '#6d6a86', color2: '#8f8cab', color3: '#45425e', scale: 16 }); k.mat('books', { tex: 'books', color: '#8c3b3b', color2: '#5a3226', color3: C.gold, scale: 24 });
  // what one runs on: always the lightest or the reddest thing in sight
  k.mat('paper', { tex: 'paper', color: '#d8bc94', scale: 13, emissive: 0.07, ink: 0.12, glsl: PRINT }); k.mat('bauble', { color: C.white, spec: 0.7, glsl: MIRROR }); k.mat('felt', { tex: 'carpet', color: '#a81f33', color2: C.gold, scale: 7, emissive: 0.1 }); k.mat('plaid', { tex: 'plaid', color: '#c22a35', color2: '#1f6a4a', color3: '#ffd98a', scale: 9, emissive: 0.08 });
  k.mat('scarf', { tex: 'knit', color: '#d8323c', color2: C.cream, color3: C.cream, scale: 7.5, emissive: 0.1 }); k.mat('throw', { tex: 'knit', color: '#fbe3c0', color2: '#d8323c', color3: '#2d7d54', scale: 9, emissive: 0.05 }); k.mat('tinsel', { tex: 'carpet', color: '#c81f30', color2: C.gold, scale: 6, emissive: 0.16 });
  k.mat('letter', { tex: 'notebook', color: '#fff6e2', color2: '#b9c6e8', color3: '#e88a8a', scale: 16, emissive: 0.1 }); k.mat('gold', { color: C.gold, spec: 0.7, emissive: 0.14 }); k.mat('fringe', { color: C.gold, spec: 0.8, emissive: 0.16, glsl: 'float tn = noise(uv*vec2(5., 2.6) + 3.); albedo *= .55 + .75*tn; emissive += vec3(.5,.36,.1)*smoothstep(.78,.96,tn + .12*sin(time*3. + uv.x*4.));' }); k.mat('fleece', { color: '#fff1da', scale: 5, glsl: CURLS }); k.mat('snow', { tex: 'snow', color: C.snow, color2: '#a9c0f0', scale: 14, surf: 'road' });
  // upholstery
  k.mat('sofa', { tex: 'leather', color: '#2c5f96', color2: '#d9a53c', scale: 11 }); k.mat('chair', { tex: 'leather', color: '#8c2f38', color2: '#5c1c2c', scale: 11, spec: 0.2 }); k.mat('curtain', { tex: 'stripes', color: '#a32036', color2: '#8c1830', scale: 12, double: true });
  // paper for presents
  k.mat('wrap0', { tex: 'giftwrap', color: '#c9283a', color2: C.gold, color3: C.cream, scale: 13 }); k.mat('wrap1', { tex: 'giftwrap', color: '#1f7a55', color2: C.cream, color3: '#ff5f5f', scale: 13 }); k.mat('wrap2', { tex: 'giftwrap', color: '#2f58a8', color2: C.snow, color3: C.gold, scale: 13 });
  k.mat('wrap3', { tex: 'stripes', color: C.cream, color2: '#d8323c', scale: 12 }); k.mat('wrap4', { tex: 'dots', color: '#6a4bb0', color2: '#ffd98a', color3: '#4d358c', scale: 12 }); k.mat('wrap5', { tex: 'cardboard', color: '#c99a62', color2: '#8c5f3a', scale: 16 });
  k.mat('wrapRoll', { tex: 'giftwrap', color: '#e8c46a', color2: '#c9283a', color3: '#1f7a55', scale: 13, double: true, emissive: 0.08 });
  // the tree
  k.mat('needles', { tex: 'pine', color: '#2f8456', color2: '#63b878', color3: '#123d38', scale: 13, double: true }); k.mat('bark', { tex: 'bark', color: '#7a5138', color2: '#4a2c28', scale: 9, surf: 'slick' }); k.mat('sisal', { tex: 'sisal', color: '#e0b56c', color2: '#a87838', scale: 7, surf: 'scratch' });
  k.mat('tips', { tex: 'pine', color: '#5fae62', color2: '#d6efa6', color3: '#2b7a50', scale: 13, double: true });
  // the ribbon on the trunk: chevrons that point at the star, and, once the tree lies, at the mantelpiece
  k.mat('satin', { color: C.gold, spec: 0.75, emissive: 0.14, glsl: 'float ax = abs(uv.x); float cv = fract((uv.y + ax*.95)/8.5); float gl = max(smoothstep(2.95,3.05,ax), smoothstep(.08,.12,cv)*(1.-smoothstep(.38,.42,cv))*(1.-smoothstep(2.35,2.45,ax))); albedo = mix(vec3(.6,.035,.075), albedo, gl); albedo *= .92 + .16*noise(vec2(uv.x*.5, uv.y*.12)); emissive *= .35 + .65*gl;' });
  k.mat('stocking', { tex: 'knit', color: '#d8323c', color2: C.cream, color3: C.gold, scale: 9 }); k.mat('knitsock', { tex: 'knit', color: '#4a86d8', color2: C.cream, color3: '#e8424f', scale: 6 }); k.mat('cuff', { tex: 'snow', color: C.white, color2: '#d5def5', scale: 7 });
  k.mat('glass', { color: '#cfe6ff', shade: 'glass', alpha: 0.16, spec: 1, ink: 0.7 }); k.mat('pane', { color: '#9fc0ff', shade: 'glass', alpha: 0.12, spec: 0.6, ink: 0.4 }); k.mat('milk', { color: '#fffaf0', spec: 0.3 });
  // light one can see: added to the picture, never sorted
  k.mat('beam', { color: '#9db6ff', shade: 'holo', alpha: 0.13, double: true, ink: 0, glsl: 'alpha *= sin(3.1416*clamp(uv.x,0.,1.))*(1.-smoothstep(.1,1.,uv.y))*(.55+.75*noise(vec2(uv.x*5., uv.y*2.6 - time*.05)));' });
  k.mat('spill', { color: '#ffb45a', shade: 'holo', alpha: 0.5, double: true, ink: 0, glsl: 'alpha *= pow(1. - clamp(uv.y, 0., 1.), 1.3)*smoothstep(0.,.16,uv.x)*smoothstep(1.,.84,uv.x);' });
  k.mat('halo', { color: '#ffd98a', shade: 'holo', alpha: 1, double: true, ink: 0, glsl: 'float r = length(uv), a = atan(uv.y, uv.x); alpha *= pow(max(0., 1. - r), 2.4)*(.8 + .25*sin(a*10. + time*.5)*smoothstep(.15,.5,r));' });
  k.mat('flame', { color: C.fire, shade: 'glow', emissive: 0.6, double: true, ink: 0, glsl: FLAME(17) }); k.mat('ember', { color: '#ff5a1e', shade: 'glow', emissive: 0.5, ink: 0, glsl: 'float g = noise(uv*1.3 + time*.35); albedo = mix(vec3(.12,.03,.05), vec3(1.,.36,.06), smoothstep(.35,.8,g)); emissive += albedo*.6;' });
}

/** What any of the kit's shapes can be told besides its material (each shape reads only its own). */
type Shape = Partial<Prim> & { round?: number; seg?: number; part?: number; squash?: number; sides?: number; arc?: number; r2?: number; h0?: number; open?: boolean; flat?: boolean; closed?: boolean; step?: number; straight?: boolean };
/** Any flat colour. */
export const paint = (tint: Hex, o: Shape = {}): Prim & Shape => ({ mat: 'flat', tint, ...o });
export const gloss = (tint: Hex, o: Shape = {}): Prim & Shape => ({ mat: 'shiny', tint, ...o });
/** Christmas tree balls. */
export const glass = (tint: Hex, o: Shape = {}): Prim & Shape => ({ mat: 'bauble', tint, ...o });

/** One fairy light: a drop of coloured light. `seg` 12 where cats run past it, 6 is round enough anywhere else. */
export function bulb(k: TrackKit, at: V3, i: number, r = 0.55, seg = 6): void { k.ball(r, { mat: 'lamp', tint: BULBS[((i % 5) + 5) % 5], at, seg, squash: 1.3, solid: false, id: 0.6 }); }

/** A cable with fairy lights along points, `off` to the right of them. */
export function lights(k: TrackKit, P: Pt[], o: { off?: (w: number) => number; every?: number; y?: number; r?: number; skip?: (p: V3) => boolean } = {}): void {
  const y = o.y ?? 0.35, path = k.curve(P, { step: 1.5 }).frames, off = o.off ?? ((w) => w), every = o.every ?? 5; const L: V3[] = path.map((f) => [f.pos.x + f.right.x * off(f.w), f.pos.y + y * 0.4 + f.right.y * off(f.w), f.pos.z + f.right.z * off(f.w)]);
  let run: V3[] = []; const lay = (): void => { if (run.length > 1) k.tube(run, 0.13, paint('#1c4a38', { solid: false, id: 0.31, sides: 4, step: 2.4 } as object)); run = []; }; L.forEach((p, i) => { if (o.skip?.(p)) lay(); else if (i % 3 === 0 || i === L.length - 1) run.push(p); }); lay();
  let last = -every, n = 0; path.forEach((f, i) => { if (f.s - last >= every && !o.skip?.(L[i])) { last = f.s; bulb(k, [L[i][0], L[i][1] + y * 0.6, L[i][2]], n++, o.r, 12); } });
}

/** The top of a road, printed: a candy-striped edge, paper, a candy-striped edge. It only lies there; what holds the cats is underneath. */
export function printed(k: TrackKit, P: Pt[], lift = 0.06): void {
  const s = G.shape(), F = k.curve(P).frames, B = 1.5;
  for (const f of F) for (const [x, u] of [[-f.w, 0], [B - f.w, B], [B - f.w, 30 + B - f.w], [f.w - B, 30 + f.w - B], [f.w - B, B], [f.w, 0]]) G.vert(s, f.pos.x + f.right.x * x + f.up.x * lift, f.pos.y + f.right.y * x + f.up.y * lift, f.pos.z + f.right.z * x + f.up.z * lift, f.up.x, f.up.y, f.up.z, u, f.s);
  for (let i = 0; i < F.length - 1; i++) for (const j of [0, 2, 4]) { const a = i * 6 + j; s.i.push(a, a + 1, a + 7, a, a + 7, a + 6); }
  k.add(s, { mat: 'paper', solid: false, id: 0.42 });
}
/** A road of printed paper that carries: golden board below, paper on top. */
export function board(k: TrackKit, P: Pt[], thick: number): void { k.road(P, { mat: 'gold', thick, surf: { type: 'road', foot: 'paper' } }); printed(k, P, 0.05); }

/** A narrow band along both sides of something flat, `x0` to `x1` in from the edge. */
export function trim(k: TrackKit, P: Pt[], x0: number, x1: number, o: Prim, lift = 0.12): void {
  for (const q of [-1, 1]) k.sweep(P.map((e) => ({ p: [e.p[0], e.p[1] + lift, e.p[2]] as V3, w: e.w })), (f) => (q < 0 ? [[-f.w + x0, 0], [-f.w + x1, 0]] : [[f.w - x1, 0], [f.w - x0, 0]]), { solid: false, id: 0.43, ...o });
}

/** Something rolled out on something flat, with lights on both sides like a runway. */
export function strip(k: TrackKit, P: Pt[], mat = 'paper', o: { lights?: boolean; lift?: number; skip?: (p: V3) => boolean } = {}): void {
  const up = o.lift ?? 0.06; if (mat === 'paper') printed(k, P, up); else k.road(P.map((q) => ({ p: [q.p[0], q.p[1] + up, q.p[2]] as V3, w: q.w })), { mat, thick: 0, solid: false, id: 0.42 });
  if (mat === 'felt') { trim(k, P, 0.1, 0.55, { mat: 'gold' }, up + 0.03); trim(k, P, 0.95, 1.15, { mat: 'gold' }, up + 0.03); }
  if (o.lights !== false) for (const s of [-1, 1]) lights(k, P, { off: (w) => s * (w + 0.5), every: 6, skip: o.skip });
}

/**
 * A rope of tinsel or of fir: its cross-section is a star that turns as it goes, so that every flat catches the light differently.
 * `r` may change along the way (0..1).
 */
export function rope(k: TrackKit, P: V3[], r: number | ((u: number) => number), mat: string, o: { spikes?: number; step?: number; deep?: number; twist?: number; closed?: boolean; tint?: Hex; id?: number } = {}): void {
  const F = G.curve(P.map((p) => ({ p })), { step: o.step ?? 1.7, closed: o.closed }), n = 2 * (o.spikes ?? 5), deep = o.deep ?? 0.5, tw = o.twist ?? 0.34, s = G.shape(), L = F[F.length - 1].s || 1, c = o.closed ? F.length : F.length - 1;
  const at = (i: number, j: number): V3 => { const f = F[i % F.length], a = (j / n) * Math.PI * 2 + i * tw, R = (typeof r === 'number' ? r : r(f.s / L)) * (j % 2 ? deep : 1 + 0.2 * Math.sin(i * 2.4 + j * 1.9)), x = Math.cos(a) * R, y = Math.sin(a) * R; return [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y]; };
  for (let i = 0; i < c; i++) for (let j = 0; j < n; j++) G.quad(s, at(i, j + 1), at(i, j), at(i + 1, j), at(i + 1, j + 1));
  k.add(s, { mat, tint: o.tint, solid: false, id: o.id ?? 0.77 });
}

/** A fat woollen roll along one edge of a road (`side` 1 = right, -1 = left), with something behind it that really holds: drifting cats lean on it instead of dropping off the inside of a bend. */
export function hem(k: TrackKit, P: Pt[], side: 1 | -1, mat: string, ok: (p: V3) => boolean = () => true): void {
  const F = k.curve(P).frames, s = G.shape(), at = (i: number, x: number, y: number): V3 => { const f = F[i], d = side * (f.w + x); return [f.pos.x + f.right.x * d + f.up.x * y, f.pos.y + f.right.y * d + f.up.y * y, f.pos.z + f.right.z * d + f.up.z * y]; };
  for (let i = 0; i < F.length - 1; i++) { if (!ok(at(i, 0, 0)) || !ok(at(i + 1, 0, 0))) continue; for (const [x0, y0, x1, y1] of [[-0.2, -0.4, 0, 2.2], [0, 2.2, 1, 2.2], [1, 2.2, 1, -0.9]]) { const q = [at(i, x0, y0), at(i + 1, x0, y0), at(i + 1, x1, y1), at(i, x1, y1)]; if (side > 0) G.quad(s, q[1], q[0], q[3], q[2]); else G.quad(s, q[0], q[1], q[2], q[3]); } }
  k.add(s, { mat, surf: 'slick', only: 'collision' }); const T = F.map((_, i) => at(i, 0.75, 0.75)).filter((p, i) => (i % 2 === 0 || i === F.length - 1) && ok(p)); if (T.length > 1) k.tube(T, 1.05, { mat, sides: 8, step: 3, solid: false, id: 0.66 });
}

/** A candy cane along points: four stripes that wind round it, one turn in `turn` units. */
export function cane(k: TrackKit, P: V3[], r: number, turn = r * 5): void {
  const F = G.curve(P.map((p) => ({ p })), { step: Math.max(0.24, turn / 12) }), n = r < 0.3 ? 4 : 8, S = [G.shape(), G.shape()], L = F.length - 1;
  for (let i = 1; i < F.length; i++) { F[i].right.copy(F[i - 1].right).addScaledVector(F[i].tan, -F[i - 1].right.dot(F[i].tan)).normalize(); F[i].up.crossVectors(F[i].right, F[i].tan).normalize(); }
  const put = (s: G.Shape, i: number, j: number): void => { const f = F[i], a = (j / n) * Math.PI * 2 + (f.s / turn) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), x = f.right.x * c + f.up.x * q, y = f.right.y * c + f.up.y * q, z = f.right.z * c + f.up.z * q; G.vert(s, f.pos.x + x * r, f.pos.y + y * r, f.pos.z + z * r, x, y, z, j * r, f.s); };
  for (let i = 0; i < L; i++) for (let j = 0; j < n; j++) { const s = S[(j >> 1) % 2], b = s.p.length / 3; put(s, i, j); put(s, i, j + 1); put(s, i + 1, j + 1); put(s, i + 1, j); s.i.push(b, b + 2, b + 1, b, b + 3, b + 2); }
  for (const i of [0, L]) for (let j = 0; j < n; j++) { const s = S[(j >> 1) % 2], b = s.p.length / 3, f = F[i], q = i ? 1 : -1; G.vert(s, f.pos.x, f.pos.y, f.pos.z, f.tan.x * q, f.tan.y * q, f.tan.z * q, 0, 0); put(s, i, j); put(s, i, j + 1); if (q > 0) s.i.push(b, b + 2, b + 1); else s.i.push(b, b + 1, b + 2); }
  k.add(S[0], gloss('#d3202f', { solid: false, id: 0.58 })); k.add(S[1], gloss(C.icing, { solid: false, id: 0.58 }));
}

/** Tinsel: a rope with thousands of loose ends, all of them glittering. */
export function tinsel(k: TrackKit, P: V3[], r: number, mat = 'fringe'): void {
  rope(k, P, r, mat, { spikes: 4, step: 2.1, deep: 0.62, twist: 0.6 }); const s = G.shape(), F = G.curve(P.map((p) => ({ p })), { step: 0.34 });
  F.forEach((f, i) => { const a = i * 2.4, l = r * (1.35 + 0.35 * Math.sin(i * 5.3)), c = Math.cos(a), q = Math.sin(a), d: V3 = [f.right.x * c + f.up.x * q, f.right.y * c + f.up.y * q, f.right.z * c + f.up.z * q], w = 0.17, lean = 0.5 * Math.sin(i * 1.7);
    const A: V3 = [f.pos.x + d[0] * r * 0.6 - f.tan.x * w, f.pos.y + d[1] * r * 0.6 - f.tan.y * w, f.pos.z + d[2] * r * 0.6 - f.tan.z * w], B: V3 = [A[0] + f.tan.x * 2 * w, A[1] + f.tan.y * 2 * w, A[2] + f.tan.z * 2 * w], T: V3 = [f.pos.x + d[0] * l + f.tan.x * lean, f.pos.y + d[1] * l + f.tan.y * lean, f.pos.z + d[2] * l + f.tan.z * lean];
    const b = s.p.length / 3; for (const [e, v] of [[A, 0], [B, 0], [T, 1]] as [V3, number][]) G.vert(s, e[0], e[1], e[2], d[0], d[1], d[2], i * 0.7, v); s.i.push(b, b + 1, b + 2, b, b + 2, b + 1); });
  k.add(s, { mat, solid: false, id: 0.77 });
}

/** A present standing on its base: box, ribbon both ways, and a bow. `mat` 0..5 picks the paper. */
export function present(k: TrackKit, at: V3, size: V3, o: { wrap?: number; ribbon?: Hex; rot?: number; bow?: boolean; surf?: Prim['surf']; solid?: boolean } = {}): void {
  const [w, h, d] = size, rb = o.ribbon ?? C.gold, t = Math.min(w, d) * 0.13; k.group({ at, rot: o.rot ?? 0 }, () => {
    k.box(w, h, d, { mat: `wrap${o.wrap ?? 0}`, surf: o.surf ?? 'slick', solid: o.solid });
    k.deco(() => { k.box(t, h + 0.12, d + 0.24, gloss(rb, { id: 0.7 })); k.box(w + 0.24, h + 0.12, t, gloss(rb, { id: 0.71 })); if (o.bow !== false) bow(k, [0, h, 0], Math.min(6, t * 2.2), rb); });
  });
}
/** Tabby marks: pointed strokes that lie on an ellipsoid round `c` with half-axes `R`. Each one is a run of directions from the middle, `w` radians wide at its thickest. */
function strokes(k: TrackKit, c: V3, R: V3, L: { dir: (u: number) => V3; w: number }[], o: Prim): void {
  const s = G.shape(), n = 9, a = new Vector3(), b = new Vector3(), side = new Vector3(), m = new Vector3(), put = (d: Vector3, u: number, v: number): void => { d.normalize(); m.set(d.x / R[0], d.y / R[1], d.z / R[2]).normalize(); G.vert(s, c[0] + d.x * R[0] + m.x * 0.16, c[1] + d.y * R[1] + m.y * 0.16, c[2] + d.z * R[2] + m.z * 0.16, m.x, m.y, m.z, u, v); };
  for (const { dir, w } of L) { const q = s.p.length / 3; for (let i = 0; i <= n; i++) { const u = i / n; a.set(...dir(u)).normalize(); b.set(...dir(u + 0.01)).normalize().sub(a); side.crossVectors(a, b).normalize().multiplyScalar(w * Math.sqrt(1 - u * 0.995) * (0.55 + 0.45 * Math.min(1, u * 4))); put(b.copy(a).add(side), 0, u); put(b.copy(a).sub(side), 1, u); if (i < n) s.i.push(q + i * 2, q + i * 2 + 1, q + i * 2 + 3, q + i * 2, q + i * 2 + 3, q + i * 2 + 2); } }
  k.add(s, { ...o, solid: false });
}
/** A very large cat, asleep, curled up nose to tail, about 27 across. It breathes, it snores a little, and if a hind paw sticks out of the heap, that one runs in its dreams. Local +z is where the face is. */
export function dozer(k: TrackKit, name: string, at: V3, rot: number, scale: number, fur: Hex, dark: Hex, o: { bow?: Hex; hat?: Hex; foot?: V3; /** Taken up or let down as a whole. */ lift?: (t: number, ctx: MotionContext) => number } = {}): void {
  const breath = (t: number): number => at[1] + (Math.sin(t * 1.35) - 1) * 0.28 * scale, coat = (p: object = {}): Prim => paint(fur, { id: 0.31, ...p }), mark = (p: object = {}): Prim => paint(dark, { id: 0.31, ...p }), bean = '#ff9fb4', D = Math.PI / 180;
  k.mover(name, { solid: false, motion: (t, p, _q, c) => { p.set(at[0], breath(t) + (o.lift?.(t, c) ?? 0), at[2]); }, build: () => k.group({ rot, scale }, () => {
    const body: V3 = [0, 3.6, -1], R: V3 = [12.5, 9, 12.5]; k.ball(12.5, coat({ at: body, squash: 0.72, seg: 26 }));
    // a line down the back, and ribs of a darker colour on either side of it
    const rib = (q: number, e: number, to: number) => (u: number): V3 => { const b = (6 + u * to) * D, g = (e + 14 * u * u) * D; return [q * Math.sin(b), Math.cos(b) * Math.sin(g), Math.cos(b) * Math.cos(g)]; };
    strokes(k, body, R, [{ dir: (u) => { const g = (48 + u * 112) * D; return [0, Math.sin(g), Math.cos(g)]; }, w: 0.1 }, ...[-1, 1].flatMap((q) => [[58, 62], [78, 72], [98, 76], [118, 76], [136, 66], [152, 50]].map(([e, to]) => ({ dir: rib(q, e, to), w: 0.075 })))], mark());
    for (const q of [-1, 1]) { const h: V3 = [q * 7.6, 2.7, -5.6], r: V3 = [6.3, 5.7, 6.3]; k.ball(6.3, coat({ at: h, squash: 0.9, seg: 18, id: 0.36 })); strokes(k, h, r, [70, 40, 10].map((e) => ({ dir: (u: number): V3 => { const g = e * D, b = (-34 + u * 96) * D; return [q * (Math.sin(b) * 0.75 + 0.5 * Math.cos(b) * Math.cos(g)), Math.sin(g) * Math.cos(b), -Math.cos(g) * Math.cos(b)]; }, w: 0.12 })), mark({ id: 0.36 })); } // haunches
    // tail: from the back all the way round to the paws
    const tail = (g: number): V3 => { const r = 11.5 - 4.5 * Math.max(0, (g - 140) / 45) ** 1.6; return [Math.sin(g * D) * r, 1.9, Math.cos(g * D) * r - 0.4]; }, thick = (u: number): number => 2.7 - 0.8 * u, turn = (u: number): number => 185 - 221 * u; k.tube(Array.from({ length: 13 }, (_, i) => tail(turn(i / 12))), thick, coat({ sides: 10, step: 2.6, id: 0.4 })); k.ball(2.05, mark({ at: tail(-36), seg: 12, id: 0.4 }));
    for (const u of [0.3, 0.44, 0.58, 0.72, 0.85, 0.95]) k.tube([tail(turn(u - 0.022)), tail(turn(u + 0.022))], thick(u) + 0.1, mark({ sides: 10, step: 3, id: 0.4 }));
    k.group({ at: [3.6, 5, 9.6], rot: [6, 14, -9] }, () => {
      k.ball(6.4, coat({ squash: 0.84, seg: 18, id: 0.45 })); strokes(k, [0, 0, 0], [6.4, 5.4, 6.4], [[0, 0], [-15, -5], [15, 5]].map(([a, b]) => ({ dir: (u: number): V3 => { const g = (102 - u * 46) * D; return [Math.sin((a + b * u) * D) * 0.9, Math.sin(g), Math.cos(g)]; }, w: 0.075 })), mark({ id: 0.45 }));
      strokes(k, [0, 0, 0], [6.4, 5.4, 6.4], [-1, 1].flatMap((q) => [8, -12].map((e) => ({ dir: (u: number): V3 => { const b = (96 - u * 38) * D; return [q * Math.sin(b), Math.sin(e * D), Math.cos(b)]; }, w: 0.06 }))), mark({ id: 0.45 }));
      for (const s of [-1, 1]) { k.cone(2.1, 4.2, coat({ at: [s * 3.5, 3.6, 0.2], rot: [0, 0, -s * 16], sides: 5, id: 0.45 })); k.cone(1.2, 2.6, paint(bean, { at: [s * 3.5, 3.8, 1], rot: [0, 0, -s * 16], sides: 4 })); k.torus(1.15, 0.2, paint(C.ink, { at: [s * 2.5, 0.9, 5.3], rot: [82, s * 24, 0], arc: 170, seg: 9, sides: 4 })); k.ball(1.75, paint(C.cream, { at: [s * 1.15, -1.5, 5.2], squash: 0.78, seg: 10 })); for (const j of [-1, 0, 1]) k.tube([[s * 1.8, -1.4 + j * 0.3, 6.3], [s * 6.6, -1.2 + j * 1.3, 6.4]], 0.07, paint(C.cream, { sides: 3 } as object)); }
      k.ball(0.62, paint('#ff7f9a', { at: [0, -0.5, 6.7], squash: 0.75, seg: 8 }));
      if (o.hat) k.group({ at: [-1.6, 3.9, -0.9], rot: [-10, 0, 20] }, () => { k.tube([[0, 0.2, 0], [0.1, 2.6, 0], [0.9, 5, 0], [2.7, 6.6, 0.2], [4.8, 6.6, 0.5]], (u) => 3.1 * Math.pow(1 - u * 0.96, 0.8), gloss(o.hat as Hex, { sides: 12, step: 1.2 })); k.torus(3.05, 0.95, { mat: 'snow', at: [0, 0.4, 0], seg: 16, sides: 7 }); k.ball(1.25, { mat: 'snow', at: [5.1, 6.4, 0.5], seg: 10 }); });
    });
    for (const s of [0, 1]) k.ball(2.3, paint(C.cream, { at: [-3.6 + s * 3.6, 1.4, 11.4 + s * 0.6], squash: 0.7, seg: 10 })); if (o.bow) bow(k, [-1, 9.6, 1.6], 4.4, o.bow);
  }) });
  if (o.foot) { const [fx, fy, fz] = o.foot, y = new Vector3(0, 1, 0), hip = new Vector3(fx, fy, fz).multiplyScalar(scale).applyAxisAngle(y, rot * D), aim = new Quaternion().setFromAxisAngle(y, rot * D), kick = new Quaternion(), X = new Vector3(1, 0, 0);
    k.mover(`${name}foot`, { solid: false, motion: (t, p, q) => { const c = ((t % 6.5) + 6.5) % 6.5, run = c < 1.5 ? Math.sin((c / 1.5) * Math.PI) * Math.sin(t * 21) : 0; p.set(at[0] + hip.x, breath(t) + hip.y, at[2] + hip.z); q.copy(aim).multiply(kick.setFromAxisAngle(X, run * 0.2)); }, build: () => k.group({ scale }, () => {
      k.tube([[0, 0.6, 1.5], [0, 0.3, -1.2], [0, 0.5, -3.4]], (u) => 2.4 - 0.7 * u, coat({ sides: 10, step: 1.4, id: 0.5 })); for (const z of [-0.6, -2.2]) k.torus(z < -1 ? 1.86 : 2.2, 0.16, mark({ at: [0, 0.36, z], rot: [90, 0, 0], seg: 14, sides: 4, id: 0.5 })); k.ball(1.95, paint(C.cream, { at: [0, 1.25, -3.9], scale: [1, 1, 0.62], seg: 14, id: 0.55 }));
      k.ball(0.95, paint(bean, { at: [0, 0.8, -4.95], scale: [1.05, 0.8, 0.3], seg: 11 })); for (const [bx, by, r] of [[-1.42, 2.35, 0.72], [-0.52, 3.05, 0.82], [0.52, 3.05, 0.82], [1.42, 2.35, 0.72]]) { k.ball(r, paint(C.cream, { at: [bx, by, -4.1], scale: [1, 1.12, 0.9], seg: 10, id: 0.55 })); k.ball(r * 0.56, paint(bean, { at: [bx, by - 0.05, -4.1 - r * 0.78], scale: [0.86, 1.05, 0.36], seg: 8 })); } }) }); }
  // z, z and z, each a little larger than the one before
  const a = (rot * Math.PI) / 180, nose: V3 = [at[0] + (3.6 * Math.cos(a) + 13 * Math.sin(a)) * scale, at[1] + 10 * scale, at[2] + (-3.6 * Math.sin(a) + 13 * Math.cos(a)) * scale]; for (let i = 0; i < 3; i++) k.mover(`${name}z${i}`, { solid: false, motion: (t, p, q, c) => { const u = (((t * 0.42 - i / 3) % 1) + 1) % 1, h = (i + u) * 3.4 * scale; p.set(nose[0] + Math.sin(h * 0.5) * 1.6, nose[1] + h + (o.lift?.(t, c) ?? 0), nose[2] + Math.cos(h * 0.5) * 1.6); q.setFromAxisAngle(UPWARD, a + Math.sin(t + i) * 0.3); }, build: () => { const r = (0.9 + i * 0.45) * scale; for (const y of [-1, 1]) k.box(r * 2, r * 0.46, r * 0.4, { mat: 'warm', at: [0, y * r - r * 0.23, 0] }); k.box(r * 2.5, r * 0.46, r * 0.4, { mat: 'warm', at: [0, -r * 0.2, 0], rot: [0, 0, 45] }); } });
}
const UPWARD = new Vector3(0, 1, 0);

/** A bow for walls and wreaths: flat, facing +z, `r` from the knot to the end of a loop. */
export function knot(k: TrackKit, at: V3, r: number, tint: Hex): void {
  k.group({ at, scale: r }, () => k.deco(() => { for (const s of [-1, 1]) { k.extrude([[0, 0.12], [s * 0.5, 0.5], [s * 0.92, 0.46], [s * 1.02, 0.08], [s * 0.88, -0.3], [s * 0.46, -0.26], [0, -0.12]], 0.3, gloss(tint, { id: 0.7 })); k.extrude([[0, 0], [s * 0.24, -0.1], [s * 0.72, -1.2], [s * 0.42, -1.12], [s * 0.24, -1.34]], 0.16, gloss(tint, { id: 0.71 })); } k.ball(0.21, gloss(tint, { at: [0, 0, 0.1], seg: 7, id: 0.72 })); }));
}
export function bow(k: TrackKit, at: V3, r: number, tint: Hex): void { k.group({ at }, () => k.deco(() => { for (const a of [20, 160, 250, 310, 90]) k.torus(r * 0.52, r * 0.085, { ...gloss(tint), scale: [1, 3, 1], at: [Math.sin((a * Math.PI) / 180) * r * 0.55, r * 0.42, Math.cos((a * Math.PI) / 180) * r * 0.55], rot: [62, a + 90, 0], seg: 10, sides: 4 }); k.ball(r * 0.26, { ...gloss(tint), at: [0, r * 0.35, 0], seg: 8 }); for (const a of [215, -40]) k.box(r * 0.36, r * 0.05, r * 1.15, { ...gloss(tint), at: [Math.sin((a * Math.PI) / 180) * r * 0.8, 0.02, Math.cos((a * Math.PI) / 180) * r * 0.8], rot: [0, a, 0] }); })); }
