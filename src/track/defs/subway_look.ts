// MIND THE CAT, part 7: how it looks. Light, and every surface. The road is a line on the network map: cream terrazzo between bold coloured stripes, a new colour for every part of the
// line. Down below nothing is lit evenly: walls, floors and road know where the lamps hang (always the same few formulas), so there are pools of light to run through without a single real lamp.
import type { DeepPartial, Hex, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { line } from './subway_line.ts';

export const BLUE: Hex = '#2f6fd6', YELLOW: Hex = '#f2c230', CREAM: Hex = '#fff3d6', NAVY: Hex = '#28305e', RED: Hex = '#e2503f', GREEN: Hex = '#3f9e5f', TEAL: Hex = '#2c9a98', GINGER: Hex = '#f08a3c', PLUM: Hex = '#8a4a9e', PINK: Hex = '#ff9db0', INK: Hex = '#2b2744';

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#5cb3ea', mid: '#ffeccb', bottom: '#cfd9ee', clouds: { color: '#ffffff', shadow: '#d9cfe8', amount: 0.45, style: 'puffy' } },
  fog: { color: '#7584c4', near: 130, far: 760, max: 0.68 },
  sun: { dir: [0.45, 0.78, 0.36], color: '#fff0cf', intensity: 0.88, shadow: '#5560b4', shadowStrength: 0.6 },
  ambient: { sky: '#e6ecff', ground: '#c7a894', intensity: 0.55 },
  grade: { exposure: 1.02, contrast: 1.07, saturation: 1.1, vignette: 0.24 }, bloom: { strength: 0.42, threshold: 0.98 },
  ambientFx: [{ kind: 'dust', amount: 0.55, color: '#ffe9b8' }],
};

/** A colour as the shaders want it: linear light. */
export const lin = (h: Hex, k = 1): string => { const n = parseInt(h.slice(1), 16), c = (v: number) => { v /= 255; return ((v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * k).toFixed(4); }; return `vec3(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; };

/**
 * Hand-made glazed tiles in running bond, `w` by `h` units (turn the uv by 90 degrees on sweeps). Every tile sits a little askew, so the lamps break up into sparkles that run along the wall
 * as one passes. Far away it all calms down to a plain colour. Leaves behind: near (1 close, 0 far), gr (grout), r (random per tile), cell.
 */
const glaze = (w: number, h: number, shine = 1): string => `
  vec2 T = vec2(${w.toFixed(3)}, ${h.toFixed(3)}), q = uv/T, fw = fwidth(uv) + 1e-4; q.x += .5*mod(floor(q.y), 2.);
  vec2 cell = floor(q), c = fract(q), e = min(c, 1. - c)*T; float r = hash21(cell), near = smoothstep(.6, .16, max(fw.x/T.x, fw.y/T.y)); vec3 ground = albedo;
  albedo *= mix(.965, .945 + .085*r, near); float rim = smoothstep(.2, .08, (1. - c.y)*T.y) - .9*smoothstep(.17, .06, c.y*T.y); albedo *= 1. + .13*rim*near;
  vec2 g = 1. - smoothstep(vec2(.02), vec2(.045) + fw, e); float gr = max(g.x, g.y)*near; albedo = mix(albedo, ground*vec3(.70,.70,.76) + .03, gr);
  vec3 mir = reflect(normalize(wpos - cameraPosition), normalize(n + (vec3(r, fract(r*17.3), fract(r*71.9)) - .5)*.2)); float glint = (smoothstep(.27, .31, mir.y)*smoothstep(.41, .37, mir.y) + .5*smoothstep(.52, .55, mir.y)*smoothstep(.62, .59, mir.y))*near*(1. - gr)*${shine.toFixed(2)};
`;

/** Where the lamps are. d = distance along the line to the nearest one. */
export const every = (x: string, step: number): string => `(abs(fract(${x}/${step.toFixed(2)} + .5) - .5)*${step.toFixed(2)})`;

/** Widths and colours of the road by section number (see `lane`): half width, edge stripe, second stripe. */
export const LINES: { w: number; a: Hex; b: Hex }[] = [
  { w: 7.5, a: RED, b: BLUE }, // 0 Purrs Cross, ticket hall
  { w: 6.6, a: RED, b: BLUE }, // 1 platform 1
  { w: 5.6, a: YELLOW, b: '#ffffff' }, // 2 tunnels
  { w: 7, a: GREEN, b: YELLOW }, // 3 Kneading Junction
  { w: 5.6, a: TEAL, b: YELLOW }, // 4 the works
  { w: 3.6, a: RED, b: YELLOW }, // 5 the rats
];
const pick = (get: (l: (typeof LINES)[number]) => string): string => LINES.reduceRight((s, l, i) => (s ? `id < ${i}.5 ? ${get(l)} : ${s}` : get(l)), '');

const ROAD = `
  float id = floor(uv.x/64. + .5), x = uv.x - id*64., y = uv.y, W = ${pick((l) => l.w.toFixed(2))}, d = abs(x), px = fwidth(x) + .008, py = fwidth(y) + .008, dark = step(1.5, id)*step(id, 2.5);
  vec3 A = ${pick((l) => lin(l.a))}, B = ${pick((l) => lin(l.b))}, base = albedo;
  // terrazzo: two sizes of chips, brass joints
  float near = smoothstep(.5, .1, max(px, py)*1.5); vec2 p = vec2(x, y)*1.7;
  for(int i = 0; i < 2; i++){ vec2 c = floor(p), q = fract(p) - .5; float h = hash21(c + float(i)*19.), s = .1 + .17*fract(h*37.); q += (vec2(fract(h*13.7), fract(h*71.3)) - .5)*.44; float k = max(abs(q.x*.86 + q.y*.5), abs(q.y*.9 - q.x*.44)), m = smoothstep(s, s - .05, k)*step(.3, h)*near*(1. - dark*.7);
    vec3 chip = h < .52 ? vec3(.93,.62,.45) : h < .72 ? vec3(.66,.72,.86) : h < .88 ? vec3(1.08,1.05,1.) : vec3(.72,.55,.5); albedo = mix(albedo, base*chip, m*.46); p = mat2(.8,.6,-.6,.8)*p*1.75 + 5.3; }
  albedo *= 1.03 - .1*fbm(vec2(x, y)*.13) + .05*exp(-x*x*.09); // worn pale where everybody runs
  float jy = abs(fract(y/9.) - .5)*9., jx = d; albedo = mix(albedo, base*vec3(.86,.7,.42), near*max(smoothstep(.05 + py, .03, abs(jy - 4.5)), smoothstep(.05 + px, .03, jx))*.75*(1. - dark));
  // a trail of paws, now on the left, now on the right
  { float n = floor(y/1.7), sd = mod(n, 2.)*2. - 1., cx = 1.9*sin(n*.053 + id*2.) + sd*.42; vec2 q = vec2(x - cx, (fract(y/1.7) - .5)*1.7); float pad = length((q + vec2(0., .13))*vec2(1., 1.25)) - .2, toes = 9.; for(int i = 0; i < 4; i++){ float a = (float(i) - 1.5)*.52; toes = min(toes, length((q - vec2(sin(a)*.36, cos(a)*.33 - .04))*vec2(1.2, 1.)) - .085); }
    albedo = mix(albedo, albedo*vec3(.8,.7,.68), smoothstep(px + .02, 0., min(pad, toes))*near*step(.35, hash21(vec2(floor(y/41.), id)))*.8); }
  // the line itself, down both sides, and arrows that say which way it goes
  float e = W - d, sa = smoothstep(1.12 + px, 1.12, e), sb = smoothstep(1.36, 1.36 + px, e)*smoothstep(1.72 + px, 1.72, e); albedo = mix(albedo, B*1.02, sb); albedo = mix(albedo, A, sa*(.97 - .1*fbm(vec2(x*2., y*.6))));
  { float c = mod(y, 22.) - 11. + d*.62, ar = smoothstep(.42 + py, .42, abs(c))*smoothstep(1.7 + px, 1.7, d); albedo = mix(albedo, A, ar*.85*(1. - dark)); }
  // light
  if(id < .5) emissive += albedo*.03;
  else if(id < 1.5){ float l = ${every('(wpos.z + 29.5)', 15)}; emissive += albedo*vec3(.42,.31,.14)*(.3 + exp(-l*l*.045 - x*x*.02)); }
  else if(dark > .5){ float l = ${every('y', 16)}; float pool = exp(-l*l*.05 - (x + 6.)*(x + 6.)*.012); albedo *= .42 + .4*pool; emissive += albedo*vec3(1.25,.84,.36)*pool + vec3(.05,.04,.03)*sa; }
  else if(id < 3.5) emissive += albedo*vec3(.27,.23,.12);
  else if(id < 4.5){ float l = ${every('(wpos.z + 384.)', 18)}; emissive += albedo*vec3(.36,.27,.12)*(.35 + exp(-l*l*.035)); }
  else emissive += albedo*vec3(.4,.28,.1)*.8;
`;

/** Where the sun falls through the pavement into Litter Square: u, sideways offset, size, and the same place in x and z. */
export const WELLS = ([[219, -48, 7], [252, -51, 6], [277, -50, 6]] as [number, number, number][]).map(([u, off, r]): [number, number, number, [number, number]] => { const p = line(u, off); return [u, off, r, [p[0], p[2]]]; });

/** Everything has one of these surfaces. Plain colours are all 'paint' or one of its shinier brothers, tinted. */
export function mats(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff' }); k.mat('gloss', { color: '#ffffff', spec: 0.5 }); k.mat('steel', { color: '#ffffff', spec: 0.8, foot: 'metal' }); k.mat('glow', { color: '#ffffff', shade: 'glow', emissive: 0.6 }); k.mat('beacon', { color: '#ff9a2e', shade: 'glow', emissive: 0.9, glsl: 'float b = step(.5, fract(time*1.7)); albedo *= .35 + .75*b; emissive *= b;' });
  k.mat('tubeGlass', { color: '#9fe6ff', shade: 'glass', alpha: 0.34 }); k.mat('glass', { color: '#cfeef6', shade: 'glass', alpha: 0.22, double: true, surf: 'slick' }); k.mat('flap', { color: '#ff9aa8', shade: 'glass', alpha: 0.5, double: true });
  // floors: the road is always the light, warm one
  k.mat('road', { color: '#fbe5c0', spec: 0.22, foot: 'tile', glsl: ROAD });
  k.mat('floor', { tex: 'tiles', color: '#a9b8d6', color2: '#8797bd', color3: '#98a8cb', scale: 16, spec: 0.25 });
  k.mat('walk', { tex: 'concrete', color: '#e8cfa6', color2: '#c0a27c', color3: '#cfae84', scale: 12 }); k.mat('boards', { tex: 'planks', color: '#f4c27c', color2: '#a86a3c', scale: 7 }); k.mat('stairs', { color: '#ffe9c4', foot: 'tile', glsl: 'float q = (-52. - wpos.z)/2.1111, b = floor(q + .5), m = mod(b, 7.), on = step(.5, b)*step(b, 17.5)*step(.5, m)*step(.5, abs(m - 3.))*step(40.1, wpos.y), w = abs(q - b); albedo = mix(albedo, vec3(.045, .05, .13), on*step(w, .3)*step(wpos.x, 1.2)); albedo += on*step(w, .19)*step(wpos.x, .7)*vec3(.05, .055, .1)*step(.5, n.y);' }); k.mat('tactile', { tex: 'dots', color: '#f2c230', color2: '#ffe27a', scale: 2.4 }); k.mat('pave', { tex: 'cobble', color: '#8f96c4', color2: '#646a9c', scale: 6 }); k.mat('slates', { tex: 'rooftiles', color: '#ffffff', color2: '#b9a9b4', scale: 5 });
  // Tabby Road wears its name: ginger stripes reach in from both edges and leave the middle pale
  k.mat('tabby', { tex: 'asphalt', color: '#f8deb0', color2: '#d0a878', color3: '#eac892', scale: 11, glsl: 'vec2 q = uv*11.; float d = abs(q.x), y = q.y/2.9 + d*.2, e = 1.6 + 2.8*hash21(vec2(floor(y), step(0., q.x))), h = .4*smoothstep(e, 7.4, d); albedo = mix(albedo, albedo*vec3(1., .6, .3), smoothstep(h + .05, h - .02, abs(fract(y) - .5))*step(e, d)*.9);' }); k.mat('ballast', { tex: 'gravel', color: '#4a4f7a', color2: '#2a2d50', scale: 7 });
  k.mat('sand', { color: '#ffcf78', surf: 'soft', glsl: `vec2 p = wpos.xz, f2 = fwidth(p); float fw = max(f2.x, f2.y), near = smoothstep(.6, .14, fw), h = fbm(p*.11), da = length(p - vec2(${WELLS[0][3].map((v) => v.toFixed(1)).join()})), db = length(p - vec2(${WELLS[1][3].map((v) => v.toFixed(1)).join()}));
    float f = da < 15. ? da : db < 8.5 ? db : dot(p, vec2(.38,.92)) + 2.4*sin(p.x*.15) + 3.4*h, s = sin(f*4.6); albedo *= mix(1., .84 + .2*smoothstep(-.55, .45, s), near)*(.92 + .16*h);                         // raked by a very patient cat
    vec2 gc = floor(p*2.6), gq = fract(p*2.6) - .5; float g = hash21(gc), fine = smoothstep(.2, .05, fw); gq -= (vec2(fract(g*17.), fract(g*53.)) - .5)*.6; albedo *= 1. + fine*smoothstep(.13, .1, length(gq))*(g < .16 ? .24 : g > .8 ? -.2 : 0.);
    float sun = 0.; ${WELLS.map(([, , r, [x, z]]) => `sun = max(sun, smoothstep(${(r * 0.62 + 1.6).toFixed(1)}, ${(r * 0.62 - 0.4).toFixed(1)}, length(p - vec2(${x.toFixed(1)}, ${z.toFixed(1)}))));`).join(' ')} albedo *= .86 + .2*sun; emissive += albedo*vec3(.62,.42,.14)*(.42 + 1.05*sun);` });
  k.mat('stone', { color: '#ffffff', glsl: 'float h = fbm3(wpos*.45), y = wpos.y*.62 + .35*h, near = smoothstep(.4, .1, fwidth(y)); albedo *= .86 + .24*h; albedo *= 1. - .22*near*smoothstep(.06, .02, abs(fract(y) - .5)); emissive += albedo*vec3(.5,.34,.12)*(.3 + .7*smoothstep(-.3, .9, n.y));' });
  k.mat('road2', { color: '#ffffff', emissive: 0.1, foot: 'tile' }); k.mat('sisal', { tex: 'sisal', color: '#e0b878', color2: '#b98a4c', surf: 'scratch' }); k.mat('grate', { tex: 'grate', color: '#7d88b0', color2: '#2c3058', scale: 5, double: true }); 
  // walls
  k.mat('metro', { color: '#fff1d4', spec: 0.3, foot: 'tile', glsl: `${glaze(1.5, 0.75)}
    float lamp = 0.; if(wpos.z < -299.){ lamp = .7; float top = wpos.x < -37. ? mix(12.5, 24.5, clamp((-374. - wpos.z)/52., 0., 1.)) : 24.5, fy = wpos.y - top - 5.2; // Kneading Junction: green up to the line, and above it a shoal
      if(wpos.y < top) albedo *= vec3(.085,.42,.30); else if(abs(fy) < 1.25){ float c = floor(uv.x/5.4), m = mod(c, 3.); vec2 p = vec2(uv.x - (c + .5)*5.4, fy); float f = min(length(p*vec2(.62,1.15)) - .92, max(abs(p.y) - (p.x - .95)*.82, p.x - 2.1)); if(f < 0. && length(p - vec2(-.72,.16)) > .15) albedo = (m < .5 ? ${lin(GREEN)} : m < 1.5 ? ${lin(YELLOW)} : ${lin(RED)})*(.9 + .2*r)*(1. - .3*gr); } } else if(wpos.y < 31. && wpos.z < -11.5){ float d = ${every('(wpos.z + 29.5)', 15)}; lamp = .3 + .75*exp(-d*d*.05 - (wpos.y - 10.)*(wpos.y - 10.)*.012); }
    emissive += albedo*(vec3(.30,.23,.11)*lamp + vec3(.34,.30,.22)*glint);` });
  // the cat over platform 1, in tiles of 0.8: every tile takes the colour of the picture at its middle
  k.mat('mural', { color: '#ffffff', spec: 0.3, foot: 'tile', glsl: `
    vec2 w = vec2(wpos.x + 39., wpos.y), T = vec2(.8), q = w/T, fw = fwidth(w) + 1e-4, cell = floor(q), e = min(fract(q), 1. - fract(q))*T, p = (cell + .5)*T; float r = hash21(cell), near = smoothstep(.7, .2, max(fw.x, fw.y)/.8), x = abs(p.x), y = p.y;
    float ang = atan(p.y - 40., p.x), top = 53.5 - .0125*p.x*p.x + .4*sin(p.x*.9), mouth = 14. + 16.4*pow(max(0., 1. - pow(min(1., x/32.5), 2.6)), .3846);
    vec3 fur = ${lin(GINGER)}, dark = ${lin('#c9602a')}, ink = ${lin(INK)}, cream = ${lin('#fff3d6')}, col = mix(${lin('#2f6fd6')}, ${lin('#28408f')}, step(.5, fract(ang*7.64)));           // rays behind the head
    float ear = max((y - 60.5) + abs(x - 19.5)*1.55*(x < 19.5 ? 1. : 1.9), 44. - y), ei = max((y - 57.4) + abs(x - 19.3)*1.9*(x < 19.3 ? 1. : 1.9), 47. - y), hd = y - top; if(min(ear, hd) < 1.) col = ink; if(min(ear, hd) < 0.) col = fur; if(ei < 0. && hd > -1.) col = ${lin('#ff9db0')};
    if(hd < 0.){ float f = abs(p.x - 5.2*floor(p.x/5.2 + .5)); if(x < 8. && y > 47.2 + x*.25 && f < 1.35*smoothstep(46.5, 53., y)) col = dark;                                               // tabby marks on the forehead, and on the cheeks
      float s = x - 17.5; for(int i = 0; i < 4; i++){ float c = 47. - float(i)*4.6 - s*.12; if(s > 3.4 - float(i)*.4 && abs(y - c) < .25 + .075*s) col = dark; }
      if(length((p - vec2(sign(p.x)*12.2, 44.2))) < 7.9) col = cream;
      float m = y - mouth; if(m < 5.2 + 2.4*smoothstep(12., 0., x)) col = cream; if(x < .9 && m < 6.5) col = ink; for(int i = 0; i < 3; i++) if(length(p - vec2(sign(p.x)*(7.5 + float(i)*3.1), mouth + 3.3 - .3*float(i))) < .62) col = ink; }
    albedo = col*mix(1., .88 + .24*r, near); vec2 g = 1. - smoothstep(vec2(.03), vec2(.06) + fw, e); float gr = max(g.x, g.y)*near; albedo = mix(albedo, albedo*.6 + .035, gr);
    vec3 mir = reflect(normalize(wpos - cameraPosition), normalize(n + (vec3(r, fract(r*17.3), fract(r*71.9)) - .5)*.22)); emissive += albedo*(vec3(.24,.19,.12) + .5*smoothstep(.3, .34, mir.y)*smoothstep(.46, .42, mir.y)*near);` });
  // eyes: 0 the cat over the platform, 1 the pair on the sign at the tunnel (they show how it is done)
  k.mat('eye', { color: '#ffffff', shade: 'glow', emissive: 0.15, glsl: `float k = floor(uv.x/100. + .5); vec2 p = vec2(uv.x - k*100., uv.y)*(k > .5 ? 4.3 : 1.); float t = time + k*3., ang = atan(p.y, p.x), open = k > .5 ? smoothstep(.15, .5, fract(t*.3))*smoothstep(1., .9, fract(t*.3)) : .3 + .3*sin(t*.7);
    vec2 look = k > .5 ? vec2(0.) : vec2(1.5*sin(t*.5)*smoothstep(.15, .6, abs(sin(t*.5))), -.9 + .4*sin(t*.31)), q = p - look; float i = length(p - look*.4);
    vec3 c = mix(vec3(1.,.95,.22), vec3(.28,.72,.12), smoothstep(1.2, 5.4, i))*(.82 + .36*noise(vec2(ang*8. + 40., i*.5))); c *= smoothstep(5.7, 5.2, length(p))*.5 + .5; float wd = mix(.75, 3.5, open), pu = abs(q.x)/wd + pow(abs(q.y)/4.1, 2.); c = mix(vec3(.012,.008,.03), c, smoothstep(.94, 1.06, pu)); c += smoothstep(1.15, 1., length(p - vec2(-1.8, 2.2))) + .6*smoothstep(.6, .5, length(p - vec2(1.5, -1.7)));
    float b = fract(t/6.7), shut = k > .5 ? 0. : smoothstep(0., .014, b)*smoothstep(.045, .028, b), up = mix(6., -.7, shut) - .03*p.x*p.x, lo = mix(-6., -.9, shut) - .03*p.x*p.x; if(p.y > up || p.y < lo) c = ${lin(GINGER, 0.8)}; if(shut > .05 && abs(p.y - up) < .28) c = vec3(.02,.01,.04); albedo = c;` });
  // light you can see: sheets of sunshine, glows round lamps
  const facing = 'float nv = abs(dot(n, normalize(cameraPosition - wpos))), far = distance(cameraPosition, wpos); alpha /= .35 + .65*pow(1. - nv, 1.5);';
  k.mat('shaft', { color: '#ffe7a8', shade: 'holo', alpha: 0.2, double: true, glsl: `${facing} alpha *= smoothstep(.02, .3, nv)*smoothstep(3., 15., far)*smoothstep(0., 9., uv.y)*smoothstep(0., 1.4, uv.x)*smoothstep(8.6, 7.2, uv.x)*(.6 + .7*noise(vec2(uv.x*.9, uv.y*.12 - time*.12)));` });
  k.mat('beam', { color: '#ffe0a0', shade: 'holo', alpha: 0.17, double: true, glsl: `${facing} alpha *= smoothstep(.05, .4, nv)*smoothstep(3., 14., far)*smoothstep(0., 9., uv.y)*smoothstep(0., 2.6, uv.x)*smoothstep(9.8, 7., uv.x)*(.55 + .8*noise(vec2(uv.x*1.3 + time*.05, uv.y*.09 - time*.1)));` });
  k.mat('steam', { color: '#ffffff', shade: 'unlit', alpha: 0.6, double: true, glsl: 'vec2 p = vec2(uv.x/3.92 - .5, uv.y/7.); float s = .1 + .44*p.y, m = fbm(vec2(p.x*3., p.y*3.4 - time*1.7)); alpha *= smoothstep(s, s*.3, abs(p.x + (m - .5)*.5*p.y))*smoothstep(0., .05, p.y)*smoothstep(1., .3, p.y)*(.35 + m);' });
  k.mat('climb', { color: '#ffd23a', shade: 'glow', emissive: 0.1, glsl: 'float f = fract(time*.8 - floor(uv.y/10. + .5)/6.); albedo *= .2 + 1.5*exp(-f*4.);' });
  k.mat('halo', { color: '#ffffff', shade: 'holo', alpha: 0.55, double: true, glsl: `${facing} float r = min(1., length(uv)/.95); alpha *= (1. - r)*(1. - r)*smoothstep(0., .25, nv)*smoothstep(1., 6., far);` });
  k.mat('plaster', { color: '#ffffff' }); k.mat('plasterSolid', { color: '#8f9ac0' }); k.mat('wood', { tex: 'planks', color: '#c98048', color2: '#8c4f2c', scale: 9 });
  // the dark: a lamp every 16 units, and between them only what the next one lets you guess
  k.mat('tunnel', { color: '#5562a8', foot: 'tile', glsl: `float s = uv.x, l = ${every('uv.x', 16)}; ${glaze(2.4, 1.1, 0.6)}
    float y = wpos.y - 7.4, pool = exp(-l*l*.06 - y*y*.05), spill = exp(-l*l*.02 - y*y*.011); albedo *= .17 + .4*spill; vec3 warm = vec3(1.,.56,.2)*(pool*.5 + spill*.085)*(.85 + .3*r*near)*(1. - .35*gr) + vec3(1.,.72,.35)*glint*.2*spill;
    // somewhere behind you a cat is chasing a rat past a lamp
    vec2 p = vec2(mod(s - time*25., 74.) - 37., wpos.y - .5); if(abs(p.x) < 17. && p.y > -.5 && p.y < 13.){ float w = time*13., d = 9.;
      #define SEG(a, b, ra) { vec2 pa = p - (a), ba = (b) - (a); d = min(d, length(pa - ba*clamp(dot(pa, ba)/dot(ba, ba), 0., 1.)) - (ra)); }
      float bob = .35*sin(w); vec2 o = vec2(-1.5, bob); SEG(vec2(-10.5,5.) + o, vec2(-3.,5.5) + o, 1.75) SEG(vec2(-1.3,7.7) + o, vec2(-.6,7.7) + o, 1.75) SEG(vec2(-2.4,9.) + o, vec2(-2.7,10.6) + o, .32) SEG(vec2(-.2,9.) + o, vec2(.3,10.7) + o, .32) SEG(vec2(-12.,5.6) + o, vec2(-14.6,8.8 + bob) + o, .42)
      for(int i = 0; i < 4; i++){ float k = float(i), a = .95*sin(w + k*1.7 + step(1.5, k)*2.2); vec2 h = vec2(i < 2 ? -10.4 : -3.6, 4.6) + o; SEG(h, h + vec2(sin(a), -cos(a))*4., .52) }
      vec2 q = vec2(9.5, .5*abs(sin(w*1.3))); SEG(vec2(0.,1.7) + q, vec2(2.1,1.9) + q, .95) SEG(vec2(3.3,2.6) + q, vec2(4.1,2.4) + q, .6) SEG(vec2(3.,3.5) + q, vec2(3.,3.5) + q + .01, .5) SEG(vec2(-1.,1.6) + q, vec2(-4.,2.6 + .4*sin(w)) + q, .13) SEG(vec2(.2,1.) + q, vec2(.2 + .8*sin(w*1.3),0.) + q, .22) SEG(vec2(2.,1.) + q, vec2(2. - .8*sin(w*1.3),0.) + q, .22) SEG(vec2(4.6,1.) + q, vec2(5.6,1.) + q, .5)
      float sh = smoothstep(.25, -.05, d); albedo *= 1. - .75*sh; warm *= 1. - .82*sh; }
    emissive += warm;` });
  k.mat('ghost', { color: '#7f7dba', glsl: `${glaze(1.5, 0.75, 0.4)} float h = fbm(wpos.xz*.07 + wpos.y*.05), low = exp(-max(0., wpos.y - 1.)*.1); albedo *= .5 + .42*h; if(hash21(cell + 7.) > .972) albedo *= mix(1., .55, near); emissive += albedo*vec3(.85,.5,.16)*low + vec3(.3,.22,.12)*glint*.5;` });
  k.mat('rust', { tex: 'corrugated', color: '#b8674a', color2: '#7d3f3a', scale: 8, double: true }); k.mat('works', { tex: 'metalplate', color: '#5f8f9f', color3: '#c9713f', scale: 14 });  k.mat('hazard', { tex: 'hazard', color: '#f2c230', color2: '#2b2744', scale: 3 });
  k.mat('facade', { tex: 'windows', color: '#ffffff', color2: '#ffe08a', color3: '#fff8ea', scale: 40 }); k.mat('facade2', { tex: 'shutters', color: '#ffffff', color2: '#ffe08a', color3: '#7fb0c9', scale: 34 }); k.mat('news', { tex: 'newspaper', color: '#fff8e8', color2: '#6a6480', scale: 3 });
  // moving things
  const step = `float v = wpos.x < -54.5 ? -3.333 : wpos.x > -45.5 ? 3.81 : 0.; float q = fract(uv.y/2.1 + time*v); albedo *= mix(.6, 1., smoothstep(0., .1, q)); if(q > .86) albedo = mix(vec3(1.,.72,.1), albedo, step(.97, q)); albedo *= .92 + .08*step(.5, fract(uv.x*1.6));`;
  k.mat('steps', { color: '#ffffff', spec: 0.3, glsl: step });
  k.mat('trainFloor', { tex: 'planks', color: '#ffd79a', color2: '#d99a58', scale: 9 }); k.mat('roofRun', { color: '#ffffff', foot: 'metal', glsl: `vec2 p = uv; float n = 1. - smoothstep(.06, .3, fwidth(p.x)), d = abs(p.x), s = abs(fract(p.y/5.6 + .5) - .5)*5.6;
    albedo *= .95 + .07*noise(p*vec2(1.6, .35)); if(d > 2.42) albedo = mix(${lin(YELLOW)}, ${lin(NAVY)}, step(.62, fract(p.y/2.8)))*.95; else if(d > 2.3) albedo *= .62; albedo *= 1. - .3*n*smoothstep(.1, .03, s);
    float c = abs(fract((p.y - d*.55)/11.2) - .5)*11.2; if(d < 1.15 && c < .34) albedo = mix(albedo, albedo*vec3(.62,.66,.86), .8); // chevrons, for those who are in doubt which way a train goes
    vec2 q = vec2(d - 2.05, s - .32); albedo *= 1. - .35*n*smoothstep(.15, .08, length(q));` }); k.mat('seat', { tex: 'plaid', color: '#3f6fc4', color2: '#f2a23c', color3: '#fff0c4', scale: 3 }); k.mat('gate', { color: '#7ee0a0', surf: { type: 'boost', power: 0.5 } });
}
