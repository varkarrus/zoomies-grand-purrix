// Shadowpaw Keep: paint box and building blocks. Roofs with lifted corners, drums, gates, lanterns, painted screens, bamboo, pines.
import { Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';

type P2 = [number, number];

/** Floors of the castle. */
export const Y = { court: 0, hall: 4, cellar: -12, two: 14, three: 24, attic: 28, roof: 34 } as const;
/** Middle of the revolving stage, and the radius of the road round it. */
export const STAGE = { x: -28, z: 158, r: 28, disc: 37, room: 45 } as const;

export const INK = '#1a2140', INDIGO = '#22406b', BLUE = '#3d6596', PALE = '#9dbdcf', RED = '#d8412f', CREAM = '#efe3c2', GOLD = '#e9b44a', PINE = '#2f6355', DARK = '#4a2c2c', WOOD = '#8a5636', HINOKI = '#f3d7a2';

/** Stones in the raked gravel: x, z and how far the rings reach. */
export const STONES: [number, number, number][] = [[-19, -52, 9], [25, -66, 11], [-20, -104, 10], [22, -122, 9], [-19, -150, 8], [27, -24, 8]];

/** The mat on the paper wall, for running along: from x0 to x1, between y0 and y1; z = its face. */
export const MAT = { x0: -58, x1: -126, y0: 4.9, y1: 10.1, z: 194.1 } as const;

/** Cats' shadows running along lit paper: a wall that runs along x, the cats heading for -x. Where the mat hangs, its upper edge is their road. */
export const SHADOWS = `
  float dark = 0.;
  for (int i = 0; i < 4; i++) {
    float f = float(i), x = mod(wpos.x + 30.*time + f*21. + 5.*sin(f*2.1 + time*.7), 84.) - 42., up = smoothstep(${(MAT.x1 - 9).toFixed(1)}, ${(MAT.x1 - 1).toFixed(1)}, wpos.x - x), size = mix(2.1, 1.8, up) + .4*hash21(vec2(f, 3.));
    vec2 p = vec2(-x, wpos.y - mix(4.2, ${(MAT.y1 + 0.15).toFixed(2)}, up))/size; float gait = time*13. + f*2., hop = pow(max(0., sin(time*1.3 + f*1.7)), 6.)*mix(1.3, .35, up); p.y -= hop + .06*sin(gait);
    float d = length((p - vec2(0., 1.))/vec2(1.3, .5)) - 1.; d = min(d*.5, length(p - vec2(1.45, 1.62)) - .46);
    vec2 e = p - vec2(1.45, 1.95); d = min(d, max(abs(abs(e.x) - .27) + e.y*.45 - .3, -e.y));
    vec2 q = p - vec2(-1.2, 1.15); float a = clamp(-q.x/1.5, 0., 1.); d = min(d, max(abs(q.y - a*a*1.3 - .12*sin(gait*.5 + a*4.)) - .13, max(q.x, -q.x - 1.5)));
    for (int l = 0; l < 4; l++) { float s = l < 2 ? .95 : -.95, w = sin(gait + float(l)*2.4)*.75; float h = clamp((1. - p.y)/1., 0., 1.); d = min(d, max(abs(p.x - s - w*h) - .13, max(p.y - 1.1, -p.y))); }
    dark = max(dark, smoothstep(.05, -.03, d));
  }
  albedo = mix(albedo, vec3(.035, .025, .07), dark*.96); emissive *= 1. - .98*dark;`;

/** Rope mat with red hems and gold cord, and the paws of everybody who has run along it. */
const WALLROAD = `
  float s = abs(n.z) > .5 ? ${MAT.x0.toFixed(1)} - wpos.x : wpos.z, y = wpos.y - ${((MAT.y0 + MAT.y1) / 2).toFixed(2)}, a = abs(y), k = floor(s/3.3); vec2 p = vec2(y + (mod(k, 2.) < .5 ? .72 : -.72), mod(s, 3.3) - 1.65)/1.45;
  float d = length((p + vec2(0., .2))*vec2(1., 1.22)) - .4; for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; d = min(d, length((p - vec2(f*.31, .5 - .075*f*f))*vec2(1.2, 1.)) - .165); }
  albedo = mix(albedo, vec3(.52, .035, .02), smoothstep(.03, -.03, d)); vec2 q = vec2(s*.23 + y*.12, y*.5), c = floor(q), g = fract(q) - .5; float cl = abs(fract(g.x*9.) - .5)*step(abs(g.x), .22)*step(abs(g.y), .3)*step(hash21(c + 5.), .22); albedo *= 1. - .5*smoothstep(.3, .42, cl);
  albedo = mix(albedo, vec3(.62, .05, .025), smoothstep(1.98, 2.03, a)); albedo = mix(albedo, vec3(.8, .43, .06), smoothstep(.09, .05, abs(a - 1.98))); emissive += albedo*.42;`;

/** Raked gravel: straight furrows, and rings round every stone. */
const RAKED = `
  const vec3 S[${STONES.length}] = vec3[${STONES.length}](${STONES.map((s) => `vec3(${s.map((x) => x.toFixed(1)).join(',')})`).join(',')});
  float v = wpos.x; for (int i = 0; i < ${STONES.length}; i++) { float r = length(wpos.xz - S[i].xy); if (r < S[i].z) v = r; }
  float aa = fwidth(v/1.25), f = abs(fract(v/1.25) - .5)*2., g = mix(smoothstep(.12, .5, f), .72, smoothstep(.2, .7, aa));
  albedo = mix(albedo*vec3(.55, .62, .82), albedo, g);`;

/** Somebody has walked straight across the rings, four paws at a time; and petals lie where the cherry trees stand. */
const CULPRIT = `
  { const vec2 A = vec2(-37., -76.), B = vec2(-10.5, -119.); vec2 e = normalize(B - A), q = wpos.xz - A; float u = dot(q, e), w = dot(q, vec2(-e.y, e.x)) + .8*sin(u*.13);
    if (u > 0. && u < length(B - A) && abs(w) < 1.6) { float s = floor(u/1.9), m = mod(s, 2.) < .5 ? -.55 : .55; vec2 p = vec2(w - m, mod(u, 1.9) - .85); float d = length((p + vec2(0., .2))*vec2(1., 1.2)) - .4; for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; d = min(d, length(p - vec2(f*.33, .46 - .08*f*f)) - .16); } albedo *= mix(1., .42, smoothstep(.05, -.04, d)); }
    const vec4 T[4] = vec4[4](vec4(-26., -70., 14., 0.), vec4(31., -44., 13., 0.), vec4(25., -153., 14., 0.), vec4(-27., -156., 14., 0.)); float near = 0.; for (int i = 0; i < 4; i++) near = max(near, 1. - length(wpos.xz - T[i].xy)/T[i].z);
    vec2 g = wpos.xz*1.15, c = floor(g); float h = hash21(c); vec2 o = fract(g) - .5 - .28*vec2(sin(h*40.), cos(h*57.)); float a = h*6.283; o = mat2(cos(a), -sin(a), sin(a), cos(a))*o; if (h < near*.95 + .035) albedo = mix(albedo, vec3(.92, .50, .52), smoothstep(.03, -.02, length(o*vec2(1., 1.7)) - .24)); }`;

/** The front of the castle is a tabby: stripes from the cheeks inwards, and the lie of the fur in short strokes. */
const TABBY = `
  if (n.z < -.6 && wpos.y < 41.) {
    vec2 p = vec2(abs(wpos.x), wpos.y); float t = 0.; for (int i = 0; i < 4; i++) { float f = float(i), x0 = 25.5 - 1.6*f + f*f*.7, y = 8.5 + f*4.6 + 1.1*sin(p.x*.2 + f) - (p.x - 30.)*.2; t = max(t, smoothstep(.12, -.12, abs(p.y - y) - 1.05*smoothstep(x0, x0 + 8., p.x))); }
    for (int i = 0; i < 2; i++) { float f = float(i), x = 18.4 + f*4.2 + (p.y - 33.)*.28; t = max(t, smoothstep(.12, -.12, abs(p.x - x) - .95*smoothstep(29.2, 33., p.y)*smoothstep(39.5, 36., p.y))); }
    vec2 q = vec2(p.x*.8 + p.y*.18, p.y*.42 + .5*mod(floor(p.x*.8 + p.y*.18), 2.)), c = floor(q), g = fract(q); float h = hash21(c), l = smoothstep(.09, .03, abs(g.x - .5 - (g.y - .5)*.35*(h - .5)))*smoothstep(.08, .3, g.y)*smoothstep(.92, .6, g.y)*step(.42, h);
    albedo = mix(albedo, vec3(.012, .02, .075), t*.86); albedo = mix(albedo, albedo*2.1 + vec3(.004, .008, .02), l*.55);
  }`;

/** Gold leaf in squares, clouds of paler gold, and an ink painting on top. */
const leafGold = (ink: string): string => `
  vec2 c = floor(uv*vec2(8., 6.)); albedo *= .9 + .16*hash21(c) + .06*noise(uv*40.); float mist = smoothstep(.52, .6, noise(uv*vec2(2.2, 5.) + 7.)); albedo = mix(albedo, vec3(1., .86, .5), mist*.55); emissive = albedo*.3;
  vec3 dark = vec3(.05, .07, .16); ${ink}`;

/** Three big breaking waves with foam claws. */
const WAVE = `for (int i = 0; i < 3; i++) { float f = float(i), x = uv.x*3.1 + f*.37, h = .16 + .2*f*.6 + .22*pow(.5 + .5*sin(x*2.6 + sin(x*1.3)), 2.); float y = uv.y - .62 + f*.22; float d = y - h + .16; float in1 = smoothstep(.006, -.006, d); vec3 col = mix(vec3(.13, .25, .45), vec3(.42, .62, .72), step(.5, fract((d*9. + sin(x*5.)*.3)))); col = mix(col, vec3(.96, .93, .84), smoothstep(-.06, -.02, d + .025*sin(x*31.))); albedo = mix(albedo, col, in1); emissive = mix(emissive, col*.3, in1); }`;
/** The mountain, snow on top. */
const FUJI = `float x = abs(uv.x - .5), top = .8 - 1.25*pow(x, .72)*.86; float m = smoothstep(.006, -.006, uv.y - top), snow = step(.6 + .05*sin(uv.x*70.) + .03*sin(uv.x*31.), uv.y); vec3 col = mix(vec3(.17, .32, .5), vec3(.97, .94, .86), snow); albedo = mix(albedo, col, m); emissive = mix(emissive, col*.3, m); float sun = smoothstep(.09, .083, length((uv - vec2(.8, .78))*vec2(1.5, 1.))); albedo = mix(albedo, vec3(.8, .17, .1), sun); emissive = mix(emissive, vec3(.8, .17, .1)*.35, sun);`;
/** Bamboo in four strokes. */
const STEMS = `for (int i = 0; i < 5; i++) { float f = float(i), x = .12 + f*.2 + .03*sin(f*5.) + .03*uv.y; float w = .017 + .008*hash21(vec2(f, 1.)); float seg = smoothstep(.0, .03, abs(fract(uv.y*3.5 + f*.37) - .5) - .015); float s = smoothstep(w, w - .006, abs(uv.x - x))*seg; vec2 q = vec2((uv.x - x)*1.5, uv.y); q = mod(q + vec2(.0, f*.13), vec2(1., .31)) - vec2(.07, .2); float leaf = smoothstep(.02, .0, abs(q.y + q.x*1.3) - .016 + abs(q.x)*.12)*step(0., q.x)*step(q.x, .16)*step(.35, uv.y); float d = max(s, leaf); albedo = mix(albedo, mix(vec3(.12, .3, .26), dark, .25), d); emissive *= 1. - d; }`;

/** Those that hang where people run through them: dojo_paper.ts adds the holes. */
export const PAINTINGS = { byobuFuji: leafGold(FUJI), stageWave: `uv.y *= 2.06; ${leafGold(WAVE)}`, stageFuji: `uv.y *= 2.06; ${leafGold(FUJI)}`, stageStems: `uv.y *= 2.06; ${leafGold(STEMS)}` } as const;
/** The five walls of the revolving stage, a fifth of a turn apart. */
export const STAGE_WALLS = ['stageWave', 'stageFuji', 'stageStems', 'stageWave', 'stageFuji'] as const;

/** The castle's eyes: amber, darker towards the rim, streaked like tiger's eye, with a wet highlight. The pupil is a mover. */
const IRIS = `
  float r = length(uv), a = atan(uv.y, uv.x); vec3 c = mix(vec3(1., .86, .38), vec3(1., .62, .14), smoothstep(.15, .7, r)); c = mix(c, vec3(.78, .22, .05), smoothstep(.62, .98, r)); c *= .84 + .3*noise(vec2(a*7., r*2.4));
  float hi = smoothstep(.15, .13, length((uv - vec2(.42, .46))*vec2(1., 1.25))); c = mix(c, vec3(1., .98, .9), hi); albedo = c; emissive = c*1.05;`;

/** The kite: the face of a very serious actor cat, brushed on paper. uv in units, nose of the kite at +y. */
const KITE = `
  vec2 p = vec2(abs(uv.x), uv.y); vec3 blue = vec3(.035, .075, .22), red = vec3(.68, .075, .035); vec3 c = albedo;
  float ear = max(abs(p.x - 6.) - (12.6 - uv.y)*.55, 4.5 - uv.y); c = mix(c, blue, smoothstep(.1, -.1, ear)); c = mix(c, blue, smoothstep(.1, -.1, uv.y*-1. + 6.6 - .06*p.x*p.x - max(0., 2.6 - p.x)*1.3));
  vec2 e = p - vec2(4.3, 1.4); e = mat2(.94, .34, -.34, .94)*e; float eye = length(e*vec2(.42, 1.)) - 1.15; c = mix(c, red, smoothstep(.1, -.1, eye - .75)*step(-.2, e.y)); c = mix(c, vec3(1., .85, .35), smoothstep(.08, -.08, eye)); c = mix(c, blue, smoothstep(.08, -.08, length(e*vec2(1.6, .8)) - .85)); c = mix(c, blue, smoothstep(.16, .06, abs(eye)));
  for (int i = 0; i < 3; i++) { float f = float(i), x = p.x - 5.2 - .5*f, y = uv.y + 3.2 + f*1.9 + x*x*.045 - x*(.1 - .16*f); c = mix(c, red, smoothstep(.08, -.08, abs(y) - .62*smoothstep(-.2, 1.2, x)*smoothstep(5.6, 2., x))); }
  c = mix(c, red, smoothstep(.08, -.08, max(abs(p.x) - .9 - (uv.y + 2.)*.5, abs(uv.y + 1.6) - .75))); float mouth = abs(uv.y + 4.6 + .9*cos(p.x*1.15)*step(p.x, 4.2)) - .16; c = mix(c, blue, smoothstep(.08, -.08, max(mouth, p.x - 4.2)));
  c = mix(c, blue, smoothstep(.5, .3, min(10.4 - p.x, (15. - abs(uv.y) - p.x*.77)*.8))); albedo = c; emissive = c*.12;`;

/** Neighbours behind their windows along the gallery (one every 12 units from x -52 on): somebody always knows somebody who saw a ninja. They duck when they are noticed. */
const NEIGHBOURS = `
  float i = floor((-wpos.x - 52.)/12.), pair = mod(i, 2.), dark = 0.; vec2 p = vec2(mod(-wpos.x - 52., 12.) - 6., wpos.y - 5. - max(0., i - 2.)*1.4);
  for (int c = 0; c < 2; c++) {
    float f = float(c), h = hash21(vec2(i + 3., f)), s = f > .5 ? .74 : 1.02; if (f > pair) break;
    vec2 q = (p - vec2(pair*(f > .5 ? 1.75 : -1.1) + .22*sin(time*1.1 + h*6.), -3.4*smoothstep(.8, .95, sin(time*.8 + h*9. + f))))/s; float tilt = .16*sin(time*1.7 + h*5.); q.x += tilt*(q.y - 1.);
    float d = length((q - vec2(0., 1.95))/vec2(1.3, 1.02)) - 1.; vec2 e = q - vec2(0., 2.5); d = min(d, max(abs(abs(e.x) - .8) + e.y*.5 - .52, -e.y)); d = min(d, length((q - vec2(0., -.5))/vec2(1.6, 1.9)) - 1.);
    d = min(d, max(length((q - vec2(1.75, 1.1))/vec2(.5, .42)) - 1., q.y - 1.3) + step(.5, f)); // holding a cup of tea
    dark = max(dark, smoothstep(.07, -.04, d)); }
  albedo = mix(albedo, vec3(.035, .025, .07), dark*.96); emissive *= 1. - .98*dark;`;

/** Scutes: hexagons on a turtle's back, seen from above. */
const SHELL = `
  vec2 p = wpos.xz/3.6; vec2 r = vec2(1., 1.732), h = r*.5, a = mod(p, r) - h, b = mod(p - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b; vec2 q = abs(g); float e = max(dot(q, normalize(vec2(1., 1.732))), q.x);
  albedo = mix(albedo*1.12, albedo*.62, smoothstep(.40, .455, e)); albedo = mix(albedo, albedo*1.2, smoothstep(.02, -.02, abs(fract(e*6.) - .5) - .12)*step(e, .4)*.6);`;

/** Veins of a water-lily leaf, from the middle outwards, each forking once. */
const LILY = `
  float r = length(uv)/8.4, a = atan(uv.y, uv.x)*2.2282, f = r > .55 ? 2. : 1., v = abs(fract(a*f + .5) - .5)/f*r*3.77; albedo *= 1.12 - .3*r*r; albedo = mix(albedo*1.45 + vec3(.05, .05, 0.), albedo, smoothstep(.06, .17, v + .06*r));`;

/** Oiled paper on 24 ribs, uv = the view from above, 8 in radius. The usual pattern is called snake's eye; here it is a cat's. */
const WAGASA = `
  vec2 q = uv/8.; float r = length(q), rib = abs(fract(atan(q.x, q.y)*3.8197 + .5) - .5)*r; vec3 ink = vec3(.05, .06, .14), cream = vec3(.95, .86, .66); vec3 c = albedo;
  c = mix(c, cream, smoothstep(.62, .605, r)); c = mix(c, vec3(.93, .60, .10), smoothstep(.5, .485, r)); c = mix(c, ink, smoothstep(.02, -.01, abs(r - .5) - .012)); c = mix(c, ink, smoothstep(.02, -.02, length(q*vec2(5.2, 1.)) - .44)); c = mix(c, ink, smoothstep(.945, .96, r)); c = mix(c, ink, smoothstep(.075, .06, r));
  albedo = c*mix(.74, 1.06, smoothstep(.004, .03, rib)); emissive = c*.1;`;

/** The dragon that climbs the wall of the drum tower is a cat with a very long body. In units: u from the corner along the wall, v up from the floor. */
const LONGCAT = `
  if (abs(n.x) > .7) {
    vec2 p = vec2(176. - wpos.z, wpos.y - 4.); vec3 ink = vec3(.035, .05, .16), body = vec3(.92, .84, .66), tabby = vec3(.80, .30, .07), gold = vec3(.90, .58, .13); vec3 c = albedo; float hit = 0.;
    for (int i = 0; i < 9; i++) { float f = float(i); vec2 q = p - vec2(4. + f*12.6 + 3.*sin(f*2.4), i < 4 ? 6.5 + 3.*sin(f*4.1) + f*4. : 12.5 + 5.*fract(f*.63) + (i > 6 ? 9. : 0.)); float L = 3.6 + 2.6*fract(f*.41); float d = length(vec2(max(abs(q.x) - L, 0.), q.y)) - .62; d = min(d, length(vec2(max(abs(q.x - 2.2) - L*.7, 0.), q.y + 1.24)) - .62); c = mix(c, gold*.75, smoothstep(.06, -.06, d)*.8); } // mist in gold bars
    float a = (p.x - 23.)*.0952, f = 7.5 + .21*p.x + 6.5*sin(a), sl = .21 + .6188*cos(a), q = (p.y - f)/sqrt(1. + sl*sl) + .11*sin(p.x*2.3) + .09*sin(p.x*.9 + 1.), w = 2.5*smoothstep(-1., 13., p.x)*(1. - .25*smoothstep(70., 88., p.x)) + .35, d = max(abs(q) - w, max(1.5 - p.x, p.x - 88.));
    for (int i = 0; i < 4; i++) { float u = 15. + float(i)*21., v = 7.5 + .21*u + 6.5*sin((u - 23.)*.0952) - 1.6; vec2 m = p - vec2(u, v), e = vec2(2.8, -2.6); float h = clamp(dot(m, e)/dot(e, e), 0., 1.); d = min(d, length(m - e*h) - .8); d = min(d, length((m - e - vec2(.5, 0.))*vec2(.8, 1.)) - 1.05); }
    vec2 h = p - vec2(89.6, 24.2); float hd = length(h*vec2(.92, 1.05)) - 3.3; vec2 e = vec2(abs(h.x) - 1.9, h.y - 2.1); hd = min(hd, max(e.y - 2.7 + abs(e.x - .2)*1.9, -.8 - e.y)); d = min(d, hd);
    c = mix(c, body, smoothstep(.08, -.08, d)); float st = smoothstep(.02, -.02, abs(fract(p.x*.27 + .04*sin(p.y*1.3)) - .5) - .19*sqrt(max(0., .35 + .8*q/w)))*step(-.44, q/w)*step(p.x, 85.); c = mix(c, tabby, st); c = mix(c, tabby, smoothstep(.1, -.1, max(hd + .3, max(abs(abs(h.x) - .9) - .32, 1.3 - h.y)))); c = mix(c, ink, smoothstep(.32, .14, abs(d + .1)));
    vec2 y = vec2(abs(h.x) - 1.45, h.y - .15); c = mix(c, vec3(1., .8, .2), smoothstep(.06, -.06, length(y*vec2(.9, 1.15)) - .85)); c = mix(c, ink, smoothstep(.06, -.06, length(y*vec2(2.6, 1.)) - .72)); c = mix(c, ink, smoothstep(.1, 0., abs(length(vec2(abs(h.x) - .62, h.y + 1.25)) - .62) - .06)*step(h.y, -1.25)); c = mix(c, tabby, smoothstep(.06, -.06, length((h + vec2(0., .95))*vec2(.8, 1.2)) - .38));
    vec2 r = p - vec2(98.4, 25.4); float b = length(r) - 2.3; vec3 yarn = mix(vec3(.75, .12, .06), vec3(.95, .35, .2), smoothstep(.1, -.1, abs(fract((r.x*.8 + r.y*.5 + .5*sin(r.y*1.4))*1.1) - .5) - .16)); c = mix(c, yarn, smoothstep(.08, -.08, b)); c = mix(c, ink, smoothstep(.3, .14, abs(b + .08))); // the flaming pearl every dragon is after
    albedo = c; emissive = c*.16;
  }`;

/** A crest for banners: a paw between two bars. In units, the banner is 2.8 wide and 9.6 high. */
const CREST = `
  vec2 p = vec2(uv.x - 1.4, uv.y - 5.4); float d = length((p + vec2(0., .28))*vec2(1., 1.2)) - .62; for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; d = min(d, length((p - vec2(f*.52, .62 - .16*abs(f)*abs(f)))*vec2(1.2, 1.)) - .27); }
  d = min(d, abs(uv.y - 8.6) - .3); d = min(d, abs(uv.y - 1.9) - .16); d = min(d, abs(uv.y - 1.3) - .16); albedo = mix(albedo, vec3(.93, .85, .67), smoothstep(.04, -.04, d));`;

export function dojoMats(k: TrackKit): void {
  // roads: always the lightest, warmest thing in sight, and a little lit from within so that they glow through the shade indoors
  k.mat('path', { tex: 'stoneblocks', color: '#fdebc2', color2: '#d9bb88', scale: 11, emissive: 0.16 }); k.mat('kerb', { color: '#8d93a8' });
  k.mat('raked', { color: '#b9c4d2', surf: { type: 'soft', foot: 'sand' }, glsl: RAKED + CULPRIT });
  k.mat('tongue', { color: '#e2543f', emissive: 0.16, foot: 'carpet', glsl: 'float x = (wpos.z < -38. ? length(wpos.xz - vec2(0., -38.)) : abs(wpos.x))/8.; albedo *= 1. - .32*smoothstep(.06, .025, abs(wpos.x)/8.)*step(-41., wpos.z); albedo = mix(albedo, vec3(1., .78, .5), smoothstep(.85, .865, x)*smoothstep(.94, .925, x)); vec2 q = vec2(wpos.x/1.5, wpos.z/1.9); float far = smoothstep(.45, .14, fwidth(q.y)); q.x += .5*mod(floor(q.y), 2.); vec2 f = (fract(q) - vec2(.5, .42))*vec2(1.5, 1.2); float on = far*smoothstep(.13, .15, x)*smoothstep(.8, .76, x)*step(-36.1, wpos.z), up = smoothstep(.27, .22, length(f)); albedo *= 1. - .2*on*smoothstep(.27, .22, length(f + vec2(0., .13)))*(1. - up); albedo += albedo*.2*on*up;' }); // a cat's tongue has little hooks, all pointing home
  k.mat('tatami', { tex: 'tatami', color: '#f0e3a2', color2: '#d8412f', scale: 9, emissive: 0.3 });
  k.mat('hinoki', { tex: 'planks', color: '#ffdfa6', color2: '#d39a5c', scale: 12, emissive: 0.28 }); k.mat('boards', { tex: 'planks', color: '#8f5b3f', color2: '#5b3429', scale: 12 });
  k.mat('ridge', { tex: 'planks', color: '#f7dcae', color2: '#c9975f', scale: 11, emissive: 0.1 }); k.mat('goldroad', { tex: 'planks', color: '#ffd35c', color2: '#d08a2c', scale: 11, emissive: 0.34 }); k.mat('earth', { tex: 'dirt', color: '#f6d6a0', color2: '#c99f66', scale: 9, emissive: 0.15 });
  // timber, plaster, tiles, stone
  k.mat('timber', { color: DARK }); k.mat('vat', { tex: 'planks', color: '#cf9660', color2: '#84502f', scale: 9, emissive: 0.06 }); k.mat('timberLight', { color: WOOD }); k.mat('trunk', { tex: 'bark', color: '#9a6243', color2: '#6b3d2e', scale: 7 }); k.mat('trunkTop', { tex: 'planks', color: '#f6c987', color2: '#c98a4e', scale: 9, emissive: 0.3 });
  k.mat('lacquer', { color: RED, spec: 0.35 }); k.mat('lacquerDark', { color: '#8f2a2c', spec: 0.3 }); k.mat('gold', { color: GOLD, spec: 0.6, emissive: 0.18 }); k.mat('black', { color: '#2a2740', spec: 0.25 });
  k.mat('plaster', { tex: 'plaster', color: '#f3e8cd', color3: '#e6d6b2', scale: 14 }); k.mat('panel', { tex: 'planks', color: '#5d3b3a', color2: '#3b2430', scale: 9 }); k.mat('wall', { tex: 'panelling', color: '#7c4a3a', color2: '#54302c', scale: 11 });
  k.mat('face', { tex: 'planks', color: '#3b4d80', color2: '#2b3966', scale: 16, glsl: TABBY }); k.mat('muzzle', { color: '#f6ead0' }); k.mat('pink', { color: '#eb9d92' }); k.mat('innerear', { color: '#bf7a83', shade: 'unlit' }); k.mat('cheek', { tex: 'rooftiles', color: '#f8edd4', color2: '#cdb892', color3: '#ffffff', scale: 5 }); k.mat('mouse', { color: '#cfd3e4' }); k.mat('nose', { color: '#ef6a5a', spec: 0.5, surf: { type: 'bounce', power: 27, foot: 'cloth' } });
  k.mat('tile', { tex: 'rooftiles', color: '#4a6d9e', color2: '#27426e', color3: '#7ea3c4', scale: 6 }); k.mat('tileDark', { color: '#22365c' }); k.mat('eave', { tex: 'planks', color: '#c99a6a', color2: '#8a5b3d', scale: 6 });
  k.mat('stone', { tex: 'stoneblocks', color: '#a7abb4', color2: '#6b7290', color3: '#7d9a7e', scale: 13 }); k.mat('cellarStone', { tex: 'stoneblocks', color: '#7e7d99', color2: '#4d4b70', scale: 12 }); k.mat('rock', { color: '#7d8799' });
  // cloth, paper, rope
  k.mat('shoji', { tex: 'shoji', color: '#ffe3ab', color2: '#5a3230', scale: 10, emissive: 0.75, surf: 'slick' }); k.mat('neighbours', { tex: 'shoji', color: '#ffe0a0', color2: '#5a3230', scale: 9, emissive: 0.95, surf: 'slick', glsl: NEIGHBOURS }); k.mat('shadows', { tex: 'shoji', color: '#ffe0a0', color2: '#5a3230', scale: 12, emissive: 0.95, surf: 'slick', glsl: SHADOWS });
  k.mat('noren', { color: INDIGO, double: true, surf: 'ghost' }); k.mat('blaze', { color: '#f6ead0', double: true, surf: 'ghost', sway: 0.03 }); k.mat('sisal', { tex: 'sisal', color: '#e0b878', color2: '#b98a4c', surf: 'scratch' }); k.mat('wallroad', { tex: 'sisal', color: '#ffd894', color2: '#c98f4c', scale: 4, surf: 'scratch', glsl: WALLROAD }); k.mat('rope', { tex: 'sisal', color: '#ead0a0', color2: '#a87c48', scale: 1.6 });
  k.mat('byobu', { color: '#e8bf62', scale: 1, glsl: leafGold(STEMS), surf: 'slick' }); k.mat('byobuWave', { color: '#e8bf62', scale: 1, glsl: leafGold(WAVE), surf: 'slick' }); k.mat('byobuFuji', { color: '#e8bf62', scale: 1, glsl: PAINTINGS.byobuFuji, surf: 'slick' });
  // the same paintings across the walls of the revolving stage, 26 wide and 12.6 high
  for (const name of STAGE_WALLS) if (!k.hasMat(name)) k.mat(name, { color: '#e8bf62', scale: 26, glsl: PAINTINGS[name], surf: 'ghost' });
  k.mat('skin', { color: '#f8ead0', emissive: 0.12 });
  // lamps
  k.mat('lamp', { color: '#ffd68a', shade: 'glow', emissive: 1.1 }); k.mat('lampRed', { color: '#ff7a52', shade: 'glow', emissive: 0.8 }); k.mat('lampOff', { color: '#d9c49a' }); k.mat('eye', { color: '#ffd257', shade: 'glow', emissive: 1, double: true, scale: 5, surf: 'ghost', glsl: IRIS }); k.mat('pupil', { color: '#0b0a1c', surf: 'ghost' });
  k.mat('kite', { color: '#fbf1d8', scale: 1, emissive: 0.12, foot: 'cloth', glsl: KITE }); k.mat('ribbon', { color: RED, double: true, surf: 'ghost' }); k.mat('whisker', { color: '#ffe9b0', spec: 0.6, emissive: 0.35 });
  k.mat('crown', { color: '#b8d868', emissive: 0.1, surf: { type: 'bounce', power: 26, foot: 'grass' } }); k.matLike('dragonwall', 'panel', { glsl: LONGCAT }); k.mat('cushion', { color: '#31558f', foot: 'cloth' }); k.mat('wagasa', { color: '#d8412f', double: true, glsl: WAGASA, surf: { type: 'bounce', power: 36, foot: 'cloth' } }); for (const [name, color] of [['noboriRed', RED], ['noboriBlue', INDIGO], ['noboriGold', '#d99a2b']] as const) k.mat(name, { color, double: true, surf: 'ghost', scale: 1, sway: 0.03, glsl: CREST });
  k.mat('oldstone', { tex: 'plaster', color: '#a9afc0', color3: '#7f8f92', scale: 17 }); k.mat('shell', { color: '#7fa878', emissive: 0.1, scale: 1, glsl: SHELL }); k.mat('shellRim', { color: '#e3d29a', emissive: 0.1 }); k.mat('turtle', { color: '#a9c47c', emissive: 0.06 });
  // garden
  k.mat('lily', { color: '#4f9468', scale: 1, emissive: 0.05, glsl: LILY }); k.mat('lilyRim', { color: '#d9e39a' }); k.mat('feather', { color: '#fff6e2', emissive: 0.35 }); k.mat('lotus', { color: '#f2a9b4', emissive: 0.1 }); k.mat('lotusIn', { color: '#ffd98a', emissive: 0.25 });
  k.mat('moss', { tex: 'grass', color: '#5f8f68', color2: '#3f6f5b', color3: '#a9c58a', scale: 12, surf: 'soft' }); k.mat('water', { shade: 'water', color: '#2f6f94', color2: '#cfeee4', scale: 14, surf: 'water' });
  k.mat('stem', { color: '#9fc573', foot: 'wood' }); k.mat('stemRing', { color: '#dfe6a6' }); k.mat('cut', { color: '#fbf0c4', emissive: 0.15, double: true }); k.mat('leaf', { color: '#5d9b63', double: true, sway: 0.02 }); k.mat('needle', { color: '#2f6b57' }); k.mat('bark', { tex: 'bark', color: '#7a5548', color2: '#4e3436', scale: 5 }); k.mat('blossom', { color: '#f3b7b4' });
}

// ------------------------------------------------------------------------------------------------- shapes

/** A grid of smooth quads: fn(u, v) with u to the right and v upwards as seen from the front. */
export function sheet(s: Shape, nu: number, nv: number, fn: (u: number, v: number) => V3, uv: (u: number, v: number) => P2, back = false): void {
  const b = s.p.length / 3, a = new Vector3(), c = new Vector3(), e = 0.01, d = (o: Vector3, p: V3, q: V3) => o.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, w = Math.min(v, 0.97), p = fn(u, v); d(a, fn(Math.min(1, u + e), w), fn(Math.max(0, u - e), w)); d(c, fn(u, Math.min(1, w + e)), fn(u, Math.max(0, w - e))); a.cross(c).normalize(); if (back) a.negate();
    G.vert(s, p[0], p[1], p[2], a.x, a.y, a.z, ...uv(u, v));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = b + j * (nu + 1) + i, r = q + nu + 1; if (back) s.i.push(q, r + 1, q + 1, q, r, r + 1); else s.i.push(q, q + 1, r + 1, q, r + 1, r); }
}

interface SlopeOpts { sag?: number; lift?: number; nu?: number; nv?: number; dy?: number; to?: number; back?: boolean; only?: 'x' | 'z'; flare?: number }
/** Four slopes from a w0 x d0 rectangle up to a w1 x d1 one. `sag` hollows them like a temple roof, `flare` like a castle's stone base, `lift` turns the lower corners up. */
export function slopes(s: Shape, w0: number, d0: number, w1: number, d1: number, h: number, o: SlopeOpts = {}): Shape {
  for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if ((o.only === 'x' && !ox) || (o.only === 'z' && ox)) continue; const r0 = (ox ? w0 : d0) / 2, r1 = (ox ? w1 : d1) / 2, a0 = (ox ? d0 : w0) / 2, a1 = (ox ? d1 : w1) / 2, L = Math.hypot(r0 - r1, h), to = o.to ?? 1, sag = o.sag ?? 0, flare = o.flare ?? 0;
    const along = (u: number, v: number) => (2 * u - 1) * (a0 + (a1 - a0) * v);
    sheet(s, o.nu ?? 8, o.nv ?? 5, (u, q) => { const v = q * to, g = v + flare * v * (1 - v), t = along(u, g), out = r0 + (r1 - r0) * g, y = (o.dy ?? 0) + h * (v - sag * v * (1 - v)) + (o.lift ?? 0) * Math.abs(2 * u - 1) ** 3 * (1 - v) ** 2; return [ox * out + oz * t, y, oz * out - ox * t]; }, (u, q) => [along(u, q * to), q * to * L], o.back);
  }
  return s;
}

export interface RoofOpts { at: V3; rot?: Rot; w: number; d: number; h: number; cut?: number; lift?: number; sag?: number; th?: number; tile?: string; trim?: string; fish?: number; solid?: boolean; ridge?: boolean }
/** Castle roof: hipped, hollow slopes, turned-up corners, a heavy ridge along z and golden fish at its ends. Eaves at `at`. */
export function castleRoof(k: TrackKit, o: RoofOpts): void {
  const { w, d, h } = o, cut = o.cut ?? w * 0.42, r = Math.max(0.2, d - 2 * cut), lift = o.lift ?? 1.8, sag = o.sag ?? 0.42, th = o.th ?? 0.9, solid = o.solid ?? true, P: Partial<Prim> = { solid };
  k.group({ at: o.at, rot: o.rot }, () => {
    k.add(slopes(G.shape(), w, d, 0.02, r, h, { sag, lift }), { mat: o.tile ?? 'tile', ...P });
    const rim = G.shape(); for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const R = (ox ? w : d) / 2, A = (ox ? d : w) / 2; sheet(rim, 8, 1, (u, v) => { const t = (2 * u - 1) * A; return [ox * R + oz * t, lift * Math.abs(2 * u - 1) ** 3 - th * (1 - v), oz * R - ox * t]; }, (u, v) => [u * 2 * A, v * th]); }
    slopes(rim, w, d, 0.02, r, h, { sag, lift, dy: -th, nv: 4, back: true }); k.add(rim, { mat: o.trim ?? 'eave', ...P });
    if (o.ridge === false) return; k.box(1.5, 1.5, r + 1.6, { mat: 'tileDark', at: [0, h - 0.5, 0], ...P });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.tube(Array.from({ length: 6 }, (_, i): V3 => { const v = i / 5; return [(sx * w * (1 - v)) / 2, h * (v - sag * v * (1 - v)) + lift * (1 - v) ** 2 + 0.25, sz * (d / 2 + (r / 2 - d / 2) * v)]; }), 0.55, { mat: 'tileDark', sides: 6, step: 2.4, solid: false });
    if (o.fish) for (const sz of [-1, 1]) goldFish(k, [0, h + 0.9, (sz * r) / 2], sz > 0 ? 0 : 180, o.fish);
  });
}

/** Saddle roof along z: hollow slopes, plaster gables with a barge board. Eaves at `at`. */
export function gableRoof(k: TrackKit, o: RoofOpts & { over?: number; gable?: string; board?: string; open?: boolean }): void {
  const { w, d, h } = o, sag = o.sag ?? 0.3, th = o.th ?? 0.8, over = o.over ?? 2.2, S = { sag, only: 'x', nu: 2, nv: 6 } as const, solid = o.solid ?? true; const y = (v: number) => h * (v - sag * v * (1 - v));
  k.group({ at: o.at, rot: o.rot }, () => {
    k.add(slopes(G.shape(), w, d, 0.02, d, h, S), { mat: o.tile ?? 'tile', solid }); k.add(slopes(G.shape(), w, d, 0.02, d, h, { ...S, dy: -th, back: true }), { mat: o.trim ?? 'eave', solid });
    for (const sx of [-1, 1]) k.box(0.4, th + 0.3, d, { mat: 'tileDark', at: [sx * (w / 2 - 0.1), -th, 0], solid }); k.box(1.6, 1.7, d + 0.8, { mat: 'tileDark', at: [0, h - 0.7, 0], solid });
    const up = (dy: number, i0: number): P2[] => Array.from({ length: 13 }, (_, i): P2 => { const x = (i / 6 - 1) * i0; return [x * (w / 2), y(1 - Math.abs(x)) + dy]; });
    for (const sz of [-1, 1]) {
      k.extrude([...up(0.15, 1), ...up(-th - 0.7, 1).reverse()], 0.5, { mat: o.board ?? 'gold', at: [0, 0, sz * (d / 2 + 0.05)], solid: false });
      if (!o.open) k.extrude([...up(-th * 0.5, 0.94), [w * 0.47, -0.1], [-w * 0.47, -0.1]], 0.6, { mat: o.gable ?? 'plaster', at: [0, 0, sz * (d / 2 - over)], solid });
    }
    if (o.fish) for (const sz of [-1, 1]) goldFish(k, [0, h + 0.8, sz * (d / 2 - 0.6)], sz > 0 ? 0 : 180, o.fish);
  });
}

/** Shachihoko: the golden carp standing on its head at the end of a ridge. Looks outward along +z. */
export function goldFish(k: TrackKit, at: V3, rot: Rot, scale = 1): void {
  k.prop('shachi', () => {
    k.tube([[0, 0.5, -0.9], [0, 0.9, 0.3], [0, 2, 0.8], [0, 3.4, 0.2], [0, 4.4, -0.6]], (t) => 0.95 * (1 - t) ** 0.8 + 0.12, { mat: 'gold', sides: 8, step: 0.6, solid: false });
    k.extrude([[0, 0], [-1.6, 1.9], [-0.5, 1.3], [0, 2.3], [0.5, 1.3], [1.6, 1.9]], 0.25, { mat: 'gold', at: [0, 4.1, -0.5], rot: [-18, 0, 0], solid: false });
    for (const s of [-1, 1]) { k.extrude([[0, 0], [s * 1.5, 0.9], [s * 0.4, 1.1]], 0.2, { mat: 'gold', at: [s * 0.6, 0.9, 0.2], solid: false }); k.ball(0.2, { mat: 'black', at: [s * 0.62, 0.95, -0.7], seg: 6, solid: false }); }
  }); k.place('shachi', { at, rot, scale });
}

/** Dry-stone castle base with a hollow curve; w x d is its top. */
export function stoneBase(k: TrackKit, at: V3, w: number, d: number, h: number, spread = h * 0.35, o: Partial<Prim> = {}): void { k.add(slopes(G.shape(), w + spread * 2, d + spread * 2, w, d, h, { flare: 0.55, nu: 2, nv: 5 }), { mat: 'stone', at, world: true, surf: 'slick', ...o }); }

/** A floor slab from x0..x1, z0..z1 with rectangular holes [x0, x1, z0, z1]. `y` is its top. */
export function slab(k: TrackKit, x0: number, x1: number, z0: number, z1: number, y: number, th: number, holes: [number, number, number, number][], o: Omit<Prim, 'at'>): void {
  const zs = [...new Set([z0, z1, ...holes.flatMap((h) => [h[2], h[3]])])].filter((z) => z >= z0 && z <= z1).sort((a, b) => a - b); const id = 0.37;
  for (let i = 0; i < zs.length - 1; i++) {
    const a = zs[i], b = zs[i + 1]; let x = x0; const piece = (to: number) => { if (to - x > 0.01) k.box(to - x, th, b - a, { world: true, id, ...o, at: [(x + to) / 2, y - th, (a + b) / 2] }); };
    for (const h of holes.filter((q) => q[2] < b - 0.01 && q[3] > a + 0.01).sort((p, q) => p[0] - q[0])) { piece(h[0]); x = h[1]; } piece(x1);
  }
}

// ------------------------------------------------------------------------------------------- set dressing with a job

/** Taiko lying on its back: lacquer rim, gold studs, a paw painted on the skin. Bounces. The sloping cushion round it lets even a cat that has just been hit creep up onto the skin. */
export function taiko(k: TrackKit, at: V3, r: number, power: number, o: { h?: number; rot?: number } = {}): void {
  const h = o.h ?? 0.8, surf = { type: 'bounce', power, foot: 'cloth' } as const; k.group({ at, rot: o.rot }, () => {
    k.cyl(r, h, { mat: 'lacquer', surf, sides: 28 }); k.cyl(r + 2.2, h - 0.12, { mat: 'cushion', r2: r - 0.1, sides: 28 }); k.cyl(r * 0.9, 0.08, { mat: 'skin', at: [0, h, 0], surf, sides: 28 }); k.sign({ at: [0, h + 0.12, 0], rot: [-90, 0, 0], size: [r * 1.25, r * 1.25], icon: 'paw', fg: RED });
    k.prop('stud', () => { k.ball(0.3, { mat: 'gold', seg: 6, part: 0.5, solid: false }); }, { shadow: false }); const n = Math.round(r * 3.2); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.place('stud', { at: [Math.sin(a) * r * 0.95, h, Math.cos(a) * r * 0.95], solid: false }); }
  });
}

/** Paper umbrella put out to dry, its rim at y 0. Bounces. */
export function wagasa(k: TrackKit, at: V3): void {
  const f = G.shape(), R = 8, H = 3.2, n = 24, P = (i: number): V3 => [Math.sin((i / n) * Math.PI * 2) * R, 0, Math.cos((i / n) * Math.PI * 2) * R]; G.vert(f, 0, H, 0, 0, 1, 0, 0, 0); for (let i = 0; i <= n; i++) { const p = P(i); G.vert(f, ...p, p[0] / 21.5, 0.93, p[2] / 21.5, p[0], p[2]); if (i) f.i.push(0, i, i + 1); }
  k.group({ at }, () => { k.add(f, { mat: 'wagasa' }); k.cyl(0.35, H + 3.2, { mat: 'timber', at: [0, -3.2, 0], sides: 7, solid: false }); k.ball(0.5, { mat: 'black', at: [0, H + 0.1, 0], seg: 8, solid: false }); });
}

/** A tall banner on a pole, for the outside of a bend: it says how sharp the bend is long before the road does. `kind` 0 red, 1 blue, 2 gold. */
export function nobori(k: TrackKit, at: V3, rot: number, kind: number, scale = 1): void {
  const mat = ['noboriRed', 'noboriBlue', 'noboriGold'][kind % 3]; k.prop(mat, () => { k.cyl(0.2, 13.6, { mat: 'timber', sides: 6, solid: false }); k.box(3.4, 0.24, 0.24, { mat: 'timber', at: [1.5, 13, 0], solid: false }); k.ball(0.36, { mat: 'gold', at: [0, 13.8, 0], seg: 7, solid: false }); k.cloth([0.25, 13, 0], [3.05, 13, 0], [3.05, 3.4, 0], [0.25, 3.4, 0], { mat, wave: 0.22, folds: 1, seg: 6, solid: false }); }); k.place(mat, { at, rot, scale, solid: false });
}

/** Vermilion gate across a road that runs along z; `w` between the posts. */
export function torii(k: TrackKit, at: V3, rot: number, w: number, h: number, tablet = true): void {
  k.group({ at, rot }, () => {
    for (const s of [-1, 1]) { k.cyl(1.15, h, { mat: 'lacquer', at: [s * (w / 2 + 1.1), 0, 0], r2: 0.95, sides: 14 }); k.cyl(1.5, 1.6, { mat: 'black', at: [s * (w / 2 + 1.1), 0, 0], sides: 14 }); }
    const W = w / 2 + 5.5, lin = (y: number, up: number): { p: V3 }[] => Array.from({ length: 9 }, (_, i) => { const x = i / 4 - 1; return { p: [x * W, y + up * x * x, 0] }; });
    k.sweep(lin(h + 0.2, 1.6), [[-0.9, 1.3], [0.9, 1.3], [0.8, 0], [-0.8, 0], [-0.9, 1.3]], { mat: 'lacquer', smooth: false, caps: true, solid: false, step: 2 }); k.sweep(lin(h + 1.5, 1.7), [[-1.3, 0.7], [1.3, 0.7], [1.2, 0], [-1.2, 0], [-1.3, 0.7]], { mat: 'black', smooth: false, caps: true, solid: false, step: 2 });
    k.box(w + 6, 1.1, 1, { mat: 'lacquer', at: [0, h - 3.6, 0], solid: false }); if (tablet) k.box(3, 3.3, 0.7, { mat: 'black', at: [0, h - 2.8, 0], solid: false });
  });
}

/** Everything that lights up when the gong sounds on the final lap. */
export const lanternSpots: { at: V3; s: number }[] = [];
/** Round paper lantern hanging from `at`. Dark until the final lap (`lit` ones always burn). */
export function lantern(k: TrackKit, at: V3, s = 1, lit = false): void {
  const shape = (mat: string) => { k.lathe([[0.45, -2.5], [0.9, -2.15], [1.12, -1.5], [1.12, -1], [0.9, -0.4], [0.45, -0.1]], { mat, sides: 10, solid: false }); for (const y of [-2.62, -0.14]) k.cyl(0.5, 0.18, { mat: 'black', at: [0, y, 0], sides: 8, solid: false }); };
  k.prop('chochinOff', () => shape('lampOff')); k.prop('chochinOn', () => shape('lampRed')); k.place(lit ? 'chochinOn' : 'chochinOff', { at, scale: s, solid: false }); if (!lit) lanternSpots.push({ at: k.toWorld(at), s });
}

/** Stone lantern. With ears, naturally. */
export function stoneLantern(k: TrackKit, at: V3, rot = 0, s = 1): void {
  k.prop('toro', () => {
    k.cyl(1.3, 0.7, { mat: 'rock', sides: 6 }); k.cyl(0.55, 2.6, { mat: 'rock', at: [0, 0.7, 0], sides: 8, r2: 0.48 }); k.cyl(1.05, 0.5, { mat: 'rock', at: [0, 3.2, 0], r2: 1.25, sides: 6 }); k.box(1.3, 1.25, 1.3, { mat: 'lamp', at: [0, 3.7, 0], solid: false });
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(0.28, 1.3, 0.28, { mat: 'rock', at: [x * 0.68, 3.7, z * 0.68], solid: false }); k.add(slopes(G.shape(), 3.2, 3.2, 0.7, 0.7, 1.1, { sag: 0.5, lift: 0.35, nu: 4, nv: 3 }), { mat: 'rock', at: [0, 4.95, 0], solid: false });
    for (const x of [-1, 1]) k.cone(0.42, 1, { mat: 'rock', at: [x * 0.5, 5.9, 0], sides: 4, solid: false }); k.box(3.2, 0.2, 3.2, { mat: 'rock', at: [0, 4.9, 0], solid: false });
  }); k.place('toro', { at, rot, scale: s });
}

/** Folding screen, `n` leaves, standing along local x and facing -z. */
export function byobu(k: TrackKit, at: V3, rot: number, w: number, h: number, mat = 'byobu', n = 4): void {
  const p = w / n, a = 16, c = p / Math.cos((a * Math.PI) / 180); k.group({ at, rot }, () => {
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * p - w / 2, s = i % 2 ? 1 : -1; k.group({ at: [x, 0, 0], rot: s * a }, () => {
      const f = G.shape(); G.quad(f, [c / 2, 0.35, -0.2], [-c / 2, 0.35, -0.2], [-c / 2, h - 0.2, -0.2], [c / 2, h - 0.2, -0.2], [1 - (i + 1) / n, 0, 1 - i / n, 1]); // painted on both sides
      G.quad(f, [-c / 2, 0.35, 0.2], [c / 2, 0.35, 0.2], [c / 2, h - 0.2, 0.2], [-c / 2, h - 0.2, 0.2], [i / n, 0, (i + 1) / n, 1]); k.add(f, { mat, solid: false }); k.box(c, h, 0.26, { mat: 'black', solid: false }); }); }
    k.blocker(w, h, p * Math.tan((a * Math.PI) / 180) + 0.26, {}); // cats slide along it and do not catch in the folds
  });
}

/** A flat painted board standing on the slant from a to b: turns whoever runs into it. */
export function board(k: TrackKit, a: P2, b: P2, y: number, h: number, mat: string): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.group({ at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI }, () => {
    k.box(L, h, 0.3, { mat: 'black', surf: 'slick' }); for (const z of [-0.17, 0.17]) { const f = G.shape(), q = (z > 0 ? -1 : 1) * (L / 2 - 0.15); G.quad(f, [q, 0.3, z], [-q, 0.3, z], [-q, h - 0.3, z], [q, h - 0.3, z], [0, 0, 1, 1]); k.add(f, { mat, solid: false }); }
  });
}

/** Split shop curtain across a doorway: hangs from `at` (middle of its top edge), cats run right through. */
export function noren(k: TrackKit, at: V3, rot: number, w: number, h: number, n = 4, mat = 'noren', sign?: string): void {
  k.group({ at, rot }, () => { const p = w / n; k.deco(() => { k.tube([[-w / 2 - 0.6, 0, 0], [w / 2 + 0.6, 0, 0]], 0.2, { mat: 'timberLight', sides: 6 }); for (let i = 0; i < n; i++) { const x = -w / 2 + i * p; k.cloth([x + p - 0.12, 0, 0], [x + 0.12, 0, 0], [x + 0.12, -h, 0], [x + p - 0.12, -h, 0], { mat, wave: 0.16, folds: 1.5, seg: 5, tint: i % 2 ? 1.12 : 1 }); } }); if (sign) k.sign({ at: [0, -h * 0.5, -0.4], rot: 180, size: [w * 0.5, h * 0.7], text: sign, fg: CREAM, font: 'brush' }); });
}

// ------------------------------------------------------------------------------------------------- plants

/** One bamboo stem with rings and a few sprays of leaves. */
export function bambooKind(k: TrackKit): void {
  for (let v = 0; v < 3; v++) k.prop(`bamboo${v}`, () => {
    const H = [46, 38, 54][v], r = [1, 0.8, 1.15][v], N = 8, x = (t: number) => t * t * [2.4, 3.4, 1.4][v];
    for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, rr = r * (1 - a * 0.55); k.tube([[x(a), a * H, 0], [x(b), b * H, 0]], rr, { mat: 'stem', sides: 7, straight: true, step: 99, solid: false, tint: i % 2 ? '#d9e8b0' : '#ffffff' }); k.cyl(rr * 1.18, 0.45, { mat: 'stemRing', at: [x(b), b * H - 0.2, 0], sides: 7, solid: false }); }
    k.cyl(r, H * 0.6, { mat: 'stem', sides: 7, only: 'collision', surf: 'slick' }); // too smooth to cling to: there is nothing up there but time to lose
    for (let i = 0; i < 9; i++) { const t = 0.42 + (i / 9) * 0.58, a = i * 137.5; k.group({ at: [x(t), t * H, 0], rot: a }, () => { for (const s of [-0.5, 0.35, 1.1]) { const L = 5.5 - t * 1.5, f = G.shape(); G.quad(f, [0, 0, 0], [0.75, -L * 0.28 + s, L * 0.45], [0, -L * 0.62 + s, L], [-0.75, -L * 0.28 + s, L * 0.45]); k.add(f, { mat: 'leaf', solid: false, rot: s * 38, tint: [1, 1.25, 0.85][(i + (s > 0 ? 1 : 0)) % 3] }); } }); }
  });
}
export function bamboo(k: TrackKit, x: number, z: number, y = 0, v = 0, rot = 0, s = 1): void { k.place(`bamboo${v}`, { at: [x, y - 0.3, z], rot, scale: s }); }

/** Pine as printed on a tea tin: a bent trunk and flat green clouds. */
export function pine(k: TrackKit, at: V3, rot = 0, s = 1): void {
  k.prop('matsu', () => {
    k.tube([[0, -0.5, 0], [1.2, 4, 0.2], [-0.8, 9, 0], [1.6, 14, -0.5], [0.4, 18, 0]], (t) => 1.3 * (1 - t * 0.7), { mat: 'bark', sides: 7, step: 2.4 }); k.tube([[-0.6, 8.6, 0], [-4, 10.5, 1], [-7, 11, 1]], 0.45, { mat: 'bark', sides: 5, step: 2, solid: false }); k.tube([[0.9, 12, 0], [4.5, 13, -1.4], [7, 13.3, -2]], 0.4, { mat: 'bark', sides: 5, step: 2, solid: false });
    for (const [x, y, z, r, q] of [[-6.6, 11.6, 1, 4.6, 1], [7, 13.9, -2, 4.2, 0], [0.5, 18.6, 0, 5.2, 1], [-2.6, 15.4, -3, 3.6, 0], [2.6, 9.4, 3, 3.2, 1]] as const) k.ball(r, { mat: 'needle', at: [x, y, z], squash: 0.34, seg: 11, solid: false, tint: q ? '#ffffff' : '#c4e0c0' });
  }); k.place('matsu', { at, rot, scale: s });
}

/** Cherry tree in flower. */
export function cherry(k: TrackKit, at: V3, rot = 0, s = 1): void {
  k.prop('sakura', () => {
    k.tube([[0, -0.5, 0], [0.8, 4, 0], [-0.6, 8, 0.4]], (t) => 1.25 * (1 - t * 0.5), { mat: 'bark', sides: 7, step: 2 }); for (const [x, z] of [[5, 2], [-5.5, 1], [0, -5]]) k.tube([[-0.4, 7.4, 0.3], [x * 0.55, 10.4, z * 0.55], [x, 12.4, z]], 0.45, { mat: 'bark', sides: 5, step: 2.4, solid: false });
    for (const [x, y, z, r, q] of [[5.4, 13.4, 2, 4.2, 0], [-5.8, 13, 1, 4.4, 1], [0, 13.2, -5.4, 4, 0], [0, 16.4, 0, 5, 1], [2.6, 12, 5, 3, 1]] as const) k.ball(r, { mat: 'blossom', at: [x, y, z], squash: 0.66, seg: 11, solid: false, tint: q ? '#ffffff' : '#ffe2da' });
  }); k.place('sakura', { at, rot, scale: s });
}

/** A low kerb along one or both sides of a road (-1 = left, 1 = right as you drive). */
export function kerb(k: TrackKit, line: { p: V3; w: number; bank?: number }[], mat: string, h: number, w: number, sides = [-1, 1]): void {
  for (const q of sides) k.sweep(line, (f) => { const x = q * f.w, r: P2[] = [[x - q * 0.02, -0.12], [x - q * 0.02, h], [x + q * w, h], [x + q * w, -0.5]]; return q > 0 ? r : r.reverse(); }, { mat, smooth: false, caps: true, surf: 'road', step: 2 });
}

/** A leaf of the giant water lily, 8.4 in radius, its top at y 0. `cut`: how near the slit comes to the middle. */
export function lilyLeaf(k: TrackKit, cut: number): void {
  const R = 8.4, edge = Array.from({ length: 29 }, (_, i): P2 => { const a = 0.24 + (i / 28) * (Math.PI * 2 - 0.48); return [R * Math.cos(a), R * Math.sin(a)]; }), all: P2[] = [[cut, 0], ...edge];
  k.extrude(all, 0.4, { mat: 'lily', at: [0, -0.2, 0], rot: [-90, 0, 0], solid: false }); k.tube([...all, all[0]].map(([x, y]): V3 => [x, 0.06, -y]), 0.24, { mat: 'lilyRim', sides: 5, step: 1.6, solid: false });
}

/** Nodes along a flight from a to b, where cats really fly: launch speed `up`, arms spread from the top on if `glide`, bent towards `via`. */
export function flight(a: V3, b: V3, up: number, o: { glide?: boolean; via?: V3; speed?: number } = {}): RouteNode[] {
  const m = o.via ?? [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], at = (u: number): P2 => [0, 2].map((i) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * m[i] + u * u * b[i]) as P2, S = [0]; for (let i = 1; i <= 40; i++) S.push(S[i - 1] + Math.hypot(at(i / 40)[0] - at((i - 1) / 40)[0], at(i / 40)[1] - at((i - 1) / 40)[1]));
  const y = (s: number) => { const t = s / (o.speed ?? 32), top = up / 56; if (!o.glide || t < top) return a[1] + up * t - 28 * t * t; const q = t - top; return a[1] + (up * up) / 112 - (q < 0.56 ? 7.6 * q * q : 8.5 * q - 2.38); };
  const n = Math.max(2, Math.round(S[40] / 9)), off = b[1] - y(S[40]); return Array.from({ length: n - 1 }, (_, i) => { const u = (i + 1) / n, s = S[Math.round(u * 40)], q = at(u); return { p: [q[0], y(s) + off * u ** 3, q[1]] as V3, w: 2, air: true }; });
}

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const ease = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
