// Fifty-Foot Kittens, light and paint. Two pictures: an evening out of an old monster film, and the studio it was made in. The change comes when somebody shouts "Cut!".
import type { DeepPartial, Hex, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { facade } from './kaiju_front.ts';
import { GIANTS, lin, MEET, NOTHING, paving, TOWN_PARS } from './kaiju_ground.ts';
import { FRONT, PAINTS, stretches, type TownPlan } from './kaiju_places.ts';

export { lin };
export const HAZE: Hex = '#ffc49a';

/**
 * The evening sky, as a function of where one looks: `dir` in, `S` out. The dome paints it at infinity; the canvas wall round the city (WALL in kaiju_plan.ts) paints exactly the same thing
 * a stone's throw away, so that nobody sees it is there. Three banks of cumulus stand on the horizon, the way a backdrop painter does them: from the back to the front, light on top.
 */
const EVENING = `
  float y = dir.y, an = atan(dir.z, -dir.x) + 3.14159265, round_ = min(an, 6.2831853 - an);
  float br = (noise(vec2(round_*7., y*22. + 9.)) - .5)*.05;
  vec3 S = mix(${lin('#ffd9a0')}, ${lin('#ff9f7c')}, smoothstep(.0, .16, y + br)); S = mix(S, ${lin('#b873ac')}, smoothstep(.12, .44, y + br)); S = mix(S, ${lin('#4a4f9f')}, smoothstep(.36, .92, y + br*2.));
  vec3 sd = normalize(vec3(-.60, .245, .76)); float sa = acos(clamp(dot(dir, sd), -1., 1.)); S += ${lin('#ff9a4a')}*(.42*exp(-sa*5.2) + .10*smoothstep(.27, .26, sa + br*.3)); S = mix(S, ${lin('#fff3c4', 1.35)}, smoothstep(.112, .108, sa));
  { float st = noise(vec2(round_*2.6 + 4., y*30.)); S = mix(S, ${lin('#ffc7ae')}, .62*smoothstep(.62, .80, st)*smoothstep(.20, .32, y)*smoothstep(.72, .42, y)); }
  for(int L = 0; L < 3; L++){
    float fl = float(L), cells = 17. + 9.*fl, a = an/6.2831853*cells, c0 = floor(a), top = .028, next = .028, side = 0.; // where two puffs meet neither the outline nor the shade may jump
    for(int j = -1; j <= 1; j++) for(int m = 0; m < 2; m++){ float c = c0 + float(j), id = mod(c, cells) + fl*60. + float(m)*230. + 1.; float h = hash11(id*1.73), g = hash11(id*3.17 + 2.), R = m == 0 ? .62 + .36*g : .34 + .22*g, x = (a - c - .5 - (h - .5)*.8)/R;
      if(abs(x) < 1.){ float big = hash11(floor(mod(c, cells)/3.)*7.7 + fl*31. + 5.), t = (.022 + (.10 + .16*big*big)*(m == 0 ? .55 + .45*g : 1.02*g)*(1. - .30*fl))*sqrt(1. - x*x); if(t > top){ next = top; top = t; side = x; } else next = max(next, t); } }
    side *= smoothstep(0., .03, top - next);
    top += (abs(noise(vec2(round_*38., fl*9. + 3.))*2. - 1.) - .5)*.012; float in_ = smoothstep(.0025, -.0025, y - top), lit = smoothstep(.075, .02, top - y + .018*side);
    vec3 cl = L == 0 ? mix(${lin('#d98fae')}, ${lin('#ffe2c0')}, lit) : L == 1 ? mix(${lin('#e08c98')}, ${lin('#ffd0a8')}, lit) : mix(${lin('#c97fa6')}, ${lin('#ffb797')}, lit);
    cl = mix(${lin(HAZE)}, cl, smoothstep(-.01, .075, y)); S = mix(S, cl, in_*(y > 0. ? 1. : 0.));
  }
  if(y < 0.) S = mix(${lin(HAZE)}, ${lin('#6f86ad')}, smoothstep(-.03, -.5, y));`;

/** What is over a city when the film is over: a dark hall, trusses, and rows of lamps. */
const HALL = `
  vec3 H = mix(${lin('#4c4657')}, ${lin('#211d2b')}, smoothstep(.0, .5, dir.y));
  if(dir.y > .02){ vec2 q = dir.xz/dir.y*2.2 + 60.; vec2 f = abs(fract(q) - .5), w = fwidth(q)*1.2 + .035; float beam = max(smoothstep(w.x, w.x*.5, f.x), smoothstep(w.y, w.y*.5, f.y)); H = mix(H, ${lin('#15121d')}, beam*.8*smoothstep(.05, .2, dir.y));
    vec2 g = fract(q*1. + .5) - .5; float lamp = length(g*vec2(1., 1.8)); H += ${lin('#fff2cf')}*(2.6*smoothstep(.10, .07, lamp) + .30*exp(-lamp*7.))*step(.45, hash21(floor(q + .5)))*smoothstep(.10, .3, dir.y); }`;

export const STYLE: DeepPartial<StyleSpec> = {
  giants: 1,
  sky: { top: '#4a4f9f', mid: HAZE, bottom: '#6f86ad', glsl: `vec3 col; { ${EVENING} col = S; } if(uWear.x > 0.){ ${HALL} col = mix(col, H, uWear.x); } return col;` },
  fog: { color: HAZE, near: 60, far: 540, max: 0.9, height: 4, heightFade: 60 }, // it begins close, and the lower half of the town lies deeper in it: so the far towers are pale and tall
  sun: { dir: [-0.56, 0.52, 0.62], color: '#ffc890', intensity: 0.86, shadow: '#4a46a4', shadowStrength: 0.66 }, ambient: { sky: '#d3c0ec', ground: '#a07fae', intensity: 0.47 },
  shade: { hatch: 'halftone', hatchScale: 6, hatchStrength: 0.24, rim: 0.42, rimColor: '#ffe6bf', ao: 0.5, brush: 0.55 }, ink: { color: '#2c1d42', width: 1.6, fadeNear: 70, fadeFar: 300 },
  bloom: { strength: 0.45, threshold: 0.98 }, grade: { exposure: 1.03, contrast: 1.07, saturation: 1.12, vignette: 0.3, grain: 0.03, chroma: 0.25 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#ffe0b0' }],
  looks: { studio: {
    fog: { color: '#5a5266', near: 200, far: 900, max: 0.7, heightFade: 0 }, sun: { dir: [0.28, 0.9, 0.34], color: '#fff6e4', intensity: 0.86, shadow: '#5a5f8c', shadowStrength: 0.62 }, ambient: { sky: '#eef0ff', ground: '#b9a6a0', intensity: 0.6 },
    grade: { exposure: 1.04, contrast: 1.03, saturation: 1.02, vignette: 0.14, grain: 0, chroma: 0 }, bloom: { strength: 0.3 },
  } },
  wear: (c) => (c.finalT >= 0 ? 'studio' : ''), fade: 0.9,
};

/** The bay from four hundred metres up: short waves in long rows across the wind, and the sun in them. `foot` = how large a pixel is there. The canvas wall goes on with it below its horizon, so that nobody sees where the water ends and the paint begins. */
const SEA_PAINT = `vec3 bay(vec2 p, vec3 dir, float foot){
  float lod = max(log2(max(foot, 1e-4)*24.), 0.), a = floor(lod), t = smoothstep(.2, .8, lod - a), calm = 1./(1. + lod*.45), T = uTime; vec2 s0 = p*exp2(-a), s1 = s0*.5, wind = T*vec2(.10, .34);
  vec2 A = vec2(noise(s0*vec2(1.1, 3.6) + wind*2.), noise(s0*vec2(3.1, 7.) - wind*3.)), B = vec2(noise(s1*vec2(1.1, 3.6) + wind*2.), noise(s1*vec2(3.1, 7.) - wind*3.)), w = mix(A, B, t); float big = noise(p*.045 + 3.)*.6 + noise(p*vec2(.12, .3) + T*.05)*.4;
  vec3 c = mix(${lin('#3f6288')}, ${lin('#5b8fa6')}, big); c = mix(c, c*.76, smoothstep(.45, .75, w.x)*calm); float dusk = max(smoothstep(.08, .35, dot(uFogColor, vec3(.3, .55, .15))), uWear.x); c *= mix(.42, 1., dusk); c = mix(c, uFogColor*.95, .55*pow(1. - min(abs(dir.y), 1.), 5.));
  float crest = smoothstep(.70, .80, w.x*.55 + w.y*.45); c = mix(c, vec3(.96, .94, 1.)*mix(.6, 1., dusk), crest*.75*calm + .03); vec2 to = normalize(uSunDir.xz), d = normalize(dir.xz + 1e-5); c += mix(vec3(.55, .75, 1.), ${lin('#ffcf8a')}, dusk)*pow(max(dot(to, d), 0.), 24.)*smoothstep(.50, .70, w.y)*.7; return c; }`;
const LAGOON = `
  vec2 sea = cameraPosition.xz + dir.xz/max(-dir.y, .004)*(cameraPosition.y + 6.4); vec3 lagoon = bay(sea, dir, max(length(dFdx(sea)), length(dFdy(sea)))*uPx);
  float away = (cameraPosition.y + 6.4)/max(-dir.y, .004), lf = clamp((away - uFog.x)/(uFog.y - uFog.x), 0., 1.); lf = 1. - (1. - lf)*(1. - lf); if(uFogHeightFade > 0.) lf = max(lf, clamp((uFog.w + 6.4)/uFogHeightFade, 0., 1.)*smoothstep(10., 60., away)); lagoon = mix(lagoon, uFogColor, min(1., min(lf, uFog.z)*mix(1., 1./uFog.z, smoothstep(.5, 1., lf))));`;

/** The canvas. In the film it is exactly the sky behind it (fog is taken out again beforehand); under the lamps it is cloth on frames, with seams, runs of paint and pools of light. */
const CANVAS = `
  float d = distance(wpos, cameraPosition), f = clamp((d - uFog.x)/max(uFog.y - uFog.x, .01), 0., 1.); f = 1. - (1. - f)*(1. - f); if(uFogHeightFade > 0.) f = max(f, clamp((uFog.w - wpos.y)/uFogHeightFade, 0., 1.)*smoothstep(10., 60., d)); f = min(f, uFog.z); vec3 W = vec3(0.);
  if(uWear.x < 1.){ vec3 dir = normalize(wpos - cameraPosition); ${EVENING} W = S; ${LAGOON} if(dir.y < 0.) W = lagoon; }
  if(uWear.x > 0.){ vec3 dir = normalize(wpos - vec3(-20., 6., 20.)); ${EVENING}
    float strokes = noise(vec2(uv.x*.9, uv.y*5.)) - .5; vec3 P = floor(S*9. + .5 + strokes*.7)/9.*(.94 + .12*noise(uv*vec2(.3, 1.6)));
    vec2 pan = abs(fract(uv/vec2(30., 32.)) - .5)*vec2(30., 32.); float seam = max(smoothstep(.34, .12, 15. - pan.x), smoothstep(.34, .12, 16. - pan.y)); P *= 1. - .42*seam; P *= 1. + .10*smoothstep(1.4, .4, 15. - pan.x)*(1. - seam);
    float drip = noise(vec2(uv.x*2.3, 3.)); P = mix(P, P*.80, smoothstep(.74, .80, drip)*smoothstep(26., 8., uv.y + 18.*noise(vec2(uv.x*2.3, 40.))));
    float pool = .74 + .40*exp(-pow(abs(fract(uv.x/60. + .25) - .5)*4.4, 2.) - pow((uv.y - 46.)/34., 2.)); P = mix(P*pool, ${lin('#5a5266')}, smoothstep(80., 100., uv.y)*.55);
    W = mix(W, P, uWear.x); }
  if(cameraPosition.x < -206.) W = mix(${lin('#d9c6a8')}, ${lin('#bca888')}, .5 + .5*sin(uv.x*3.)*sin(uv.y*3.))*(.55 + .25*smoothstep(0., 60., uv.y)); // from behind: cloth
  albedo = (W - uFogColor*f)/(1. - f);`;

/** The kerbs of cats are embankments four metres high, with lodgings in them: two rows of small windows all along the road, and people who walk on top. */
export const QUAY = `
  float py = fwidth(uv.y) + 1e-4, up = step(.6, n.y), film = 1. - uWear.x, melt = smoothstep(.035, .10, py); if(up < .5){ vec2 q = uv/vec2(.15, .25), m = floor(q.yx), o = (fract(q) - .5)*vec2(.15, .25); q = uv.yx/vec2(.15, .25); m = floor(q); o = (fract(q) - .5)*vec2(.15, .25); float hut = floor(uv.y/1.4), hh = hash11(hut), pane = smoothstep(.034 + py*.5, .034 - py*.5, abs(o.x))*smoothstep(.060, .050, abs(o.y)), lit = step(hash21(m), .10 + .45*hh);
    albedo *= mix(.80, .98, hh)*mix(1., .8, step(abs(fract(uv.y/1.4) - .5)*1.4, .0)); vec3 glow = ${lin('#ffc468')}; albedo = mix(albedo, mix(${lin('#6a5a86')}, glow, lit*film), pane*(1. - melt)*.85); albedo = mix(albedo, albedo*.86, melt); emissive += glow*film*mix(pane*lit*.75, .12, melt)*step(abs(n.y), .6);
    if(length(wpos.xz - vec2(110., -126.)) < 45. && abs(n.y) < .6){ // sixteen high round the pitch: piers, a gallery at every fourth storey, and what is lit behind it, which is still there when the windows are not
      float ax = fwidth(uv.y) + 1e-4, ay = fwidth(wpos.y) + 1e-4, v = (fract(wpos.y/1.08) - .5)*1.08, u = (.5 - abs(fract(uv.y/2.8) - .5))*2.8, W1 = max(.05, ay*.6), W2 = max(.10, ax*.6); albedo *= 1. - .34*smoothstep(W1 + ay*.6, W1 - ay*.6, abs(v))*.05/W1; albedo = mix(albedo, vec3(.92, .80, .76), .55*smoothstep(W2 + ax*.6, W2 - ax*.6, u)*.10/W2);
      float room = hash21(vec2(floor(uv.y/2.8), floor(wpos.y/1.08))); emissive += glow*film*.30*step(.55, room)*melt*smoothstep(.40, .26, abs(v))*step(.2, u)/(1. + ay*3.); albedo *= mix(1., .80 + .2*room, melt); } }
  else { albedo *= mix(.92 + .08*step(.02, abs(fract(uv.y/.5) - .5)*.5), 1., melt); vec2 q = vec2(uv.x/.11, (uv.y + (mod(floor(uv.x/.11), 2.)*2. - 1.)*(film > .5 ? time : 40.)*.13)/.15), m = floor(q), o = (fract(q) - .5)*vec2(.11, .15); vec2 r = hash22(m); float g = max(fwidth(uv.x), py), who = step(r.x, .36)*smoothstep(.026 + g*.5, .014, length(o))*(1. - smoothstep(.03, .08, g)); albedo = mix(albedo, r.y < .2 ? ${lin('#e2503f')} : r.y < .4 ? ${lin('#3f78c8')} : r.y < .8 ? ${lin('#33304a')} : ${lin('#a8704a')}, who); }`;

/**
 * Concrete at the measure of the town, for whatever holds something up: quay walls, the dry dock, the flanks of the stands and the underside of the line. Walls have piers every 24 metres, a joint at every storey, a gallery with lit windows at every fourth
 * and a ladder here and there; from below one sees girders and lamps; the floor of the dock has slabs, keel blocks, painted lines and puddles. `along` = the coordinate that runs along the wall; at the cut ends of a road that is the other one than along its sides.
 */
const CONCRETE = (along: string): string => `
  float film = 1. - uWear.x; vec3 C = albedo, c = C;
  if(n.y > .5){ vec2 p = wpos.xz, fw = fwidth(p) + 1e-4; float g = max(fw.x, fw.y), fine = 1. - smoothstep(.05, .18, g); c = C*(.84 + .16*noise(p*.35) + .12*(noise(p*4.) - .5)*fine); vec2 s = (.5 - abs(fract(p/2.2) - .5))*2.2; c = mix(c, C*.62, max(ln(s.x, .02, fw.x), ln(s.y, .02, fw.y)));
    float wet = smoothstep(.60, .66, noise(p*vec2(.30, .55) + 9.)); c = mix(c, mix(${lin('#6f86b8')}, ${lin('#ffc49a')}, .35*film), wet*.55);
    float x = abs(p.x - 76.), kx = x < 3. ? x : abs(x - 6.); c = mix(c, ${lin('#8a5a44')}, clamp((.17 - kx)/fw.x + .5, 0., 1.)*mix(step(.38, fract(p.y/.36)), .62, smoothstep(.09, .18, fw.y))); c = mix(c, ${lin('#ffd23f')}, ln(abs(x - 3.) - .55, .022, fw.x)*.9);
    vec2 q = p/vec2(.16, .22), m = floor(q), r = hash22(m); c = mix(c, r.y < .4 ? ${lin('#ffd23f')} : r.y < .7 ? ${lin('#e2503f')} : ${lin('#33304a')}, step(r.x, .05 + .10*step(abs(x - 3.), .5))*smoothstep(.034 + g*.5, .02, length((fract(q) - .5)*vec2(.16, .22)))*(1. - smoothstep(.03, .08, g))); }
  else if(n.y < -.5){ vec2 w = fwidth(uv) + 1e-4; float a = (fract(uv.y/1.1) - .5)*1.1, b = (fract(uv.x/2.75) - .5)*2.75, beam = max(ln(a, .085, w.y), ln(b, .13, w.x)); c = mix(C*.60, C*.98, beam); vec2 l = vec2((fract(uv.x/2.75 + .5) - .5)*2.75, (fract(uv.y/2.2) - .5)*2.2 - .55); float G = max(w.x, w.y), mel = smoothstep(.10, .45, G); emissive += ${lin('#ffc27a')}*film*mix(2.4*smoothstep(.06 + G*.5, .03, length(l)) + .20*exp(-dot(l, l)*5.), .06, mel); }
  else { float a = ${along}, y = wpos.y; vec2 w = vec2(fwidth(a), fwidth(y)) + 1e-5; float g = max(w.x, w.y), id = floor(a/2.2), u = (fract(a/2.2) - .5)*2.2, h = hash11(id*1.7 + 4.), fine = 1. - smoothstep(.030, .085, g);
    c = C*(.80 + .20*noise(vec2(a*.45, y*.3)) + .08*h); c *= 1. - .35*smoothstep(.55, .8, noise(vec2(a*2.6, y*.12 + id)))*(1. - smoothstep(.1, .3, w.x)); c *= 1. - .22*ln((.5 - abs(fract(y/.27) - .5))*.27, .010, w.y); float pier = clamp((abs(u) - .94)/w.x + .5, 0., 1.); c = mix(c, C*1.16, pier*.8); c *= 1. - .30*ln(abs(u) - .92, .02, w.x);
    float st = floor(y/1.08), v = y - (st + .5)*1.08, k = floor(u/.235 + .5); vec2 o = vec2(u - k*.235, v); float gal = step(abs(k), 3.)*(1. - pier), on = step(hash21(vec2(id*9. + k, st)), .50), pane = clamp((.062 - abs(o.x))/w.x + .5, 0., 1.)*clamp((.085 - abs(o.y) - o.x*o.x*4.*step(0., o.y))/w.y + .5, 0., 1.)*gal, belt = clamp((.02 - abs(v + .16))/w.y + .5, 0., 1.)*min(1., .05/w.y);
    c = mix(c, C*1.22, belt*.7); vec3 lit = ${lin('#ffc468')}; c = mix(c, mix(mix(${lin('#4a4578')}, lit, on*film), C*.92, .0), pane*fine); emissive += lit*film*(pane*on*fine*.85 + (1. - fine)*.10*clamp((.12 - abs(v))/w.y + .5, 0., 1.)*gal*min(1., .24/w.y));
    if(h > .74){ float lx = u - .82 + 1.64*step(.87, h); c = mix(c, ${lin('#ffd23f')}*.8, max(ln(abs(lx) - .032, .008, w.x), step(abs(lx), .032)*mix(step(.6, fract(y/.045)), .4, smoothstep(.01, .03, w.y)))*fine); }
    c = mix(c, ${lin('#4c5a78')}, .7*smoothstep(-5.55, -5.95, y + .08*noise(vec2(a*2., 3.)))); }
  albedo = c;`;
/** The pitch round King Adorah: mown in rings, a touchline, advertising boards, and all the photographers of the town on the safe side of them. There are no flowers in it: they would be as large as a bus. */
const PITCH = `
  vec2 p = wpos.xz - vec2(110., -126.); float film = 1. - uWear.x, r = length(p), a = atan(p.y, p.x), px = max(length(dFdx(wpos.xz)), length(dFdy(wpos.xz))) + 1e-4, arc = a*23.4, T = film > .5 ? time : 20.; vec3 lawn = mix(${lin('#4f9a5c')}, ${lin('#66b46a')}, mix(step(.5, fract(r/1.1)), .5, smoothstep(.2, .55, px)))*(.90 + .20*noise(p*5.)*(1. - smoothstep(.05, .2, px)));
  vec3 c = lawn; if(r < 26.){ vec3 way_ = ${lin('#c98a7a')}; c = mix(c, way_, clamp((r - 22.6)/px + .5, 0., 1.)); c = mix(c, vec3(1.05), max(ln(r - 22.5, .035, px), max(ln(r - 19.2, .022, px), ln(abs(r - 23.0) - .0, .015, px)*.8)));
    float ad = floor(arc/1.1), h = hash11(ad + 3.), melt = smoothstep(.10, .4, px); vec3 board = mix(coat(h), vec3(.80, .60, .62), melt); vec2 u = vec2(fract(arc/1.1) - .5, r - 23.5); board = mix(board, h < .22 ? ${lin('#e2503f')} : vec3(1.05), step(.5, noise(vec2(arc*4.4, 7.)))*step(abs(u.x), .40)*step(abs(u.y), .05)*(1. - melt)); c = mix(c, board, clamp((.11 - abs(u.y))/px + .5, 0., 1.));
    vec2 q = vec2(arc/.14, r/.15), m = floor(q); vec2 n2 = hash22(m); float crowd = r > 23.7 ? .62 : r > 22.7 && r < 23.3 ? .10 : .004, who = step(n2.x, crowd)*smoothstep(.045 + px*.5, .025, length((fract(q) - .5)*vec2(.14, .15))); c = mix(c, mix(coat(fract(n2.y*7.)), vec3(.5, .38, .42), smoothstep(.04, .10, px)), mix(who, crowd*.6, smoothstep(.04, .10, px))); emissive += vec3(1.8)*who*film*step(.992, hash21(m + floor(T*4.)))*step(23.7, r)*(1. - smoothstep(.04, .10, px)); }
  albedo = c;`;

/**
 * The land between the roads, as one sees it from the bridge and from the mast: a town, not a chessboard. Avenues every 25 by 18 with traffic that comes from somewhere; between them quarters of terraces round yards, some of them a park, playing fields or
 * allotments; and four things there is only one of: a canal with barges, a ring road round the car park of the stadium, a railway yard, and containers behind both quays. Houses, trees and cars stand up like those on the roads (`TOOLS` in kaiju_ground.ts).
 */
const TOWN = `
  if(n.y > .5){ P = wpos.xz; vec3 eye = normalize(cameraPosition - wpos), e_ = vec3(0.); K = eye.xz/max(eye.y, .03); K *= min(1., 4.5/max(length(K), 1e-3)); vec2 fw = fwidth(P) + 1e-4; G = max(fw.x, fw.y); FILM = 1. - uWear.x; T = uWear.x > .5 ? 30. : time; SN = normalize(uSunDir.xz + 1e-4); TOP = -1.; SH = 0.; TC = vec3(0.); TE = vec3(0.);
    float far = smoothstep(.05, .13, G); bool near = far < 1.; vec3 road = ${lin('#5f5988')}*(.94 + .12*noise(P*5.)), walk = ${lin('#b3a0bc')}, lawn = ${lin('#5d9470')}*(.82 + .36*noise(P*3.)), c = road;
    vec2 st = P - vec2(110., -126.); float rs = length(st), ring = rs - 64., an = atan(st.y, st.x); vec2 yd = abs(P - vec2(53., -152.)) - vec2(15., 38.), q1 = abs(P - vec2(104., 92.)) - vec2(21., 14.5), q2 = abs(P - vec2(108., 132.)) - vec2(24., 11.); float yard = max(yd.x, yd.y), cont = min(max(q1.x, q1.y), max(q2.x, q2.y));
    bool up = P.y > 114.; float along = up ? P.x : P.y, canal = abs(up ? 204.5 + 2.2*sin(P.x*.055) - P.y : P.x - 156. - 6.*sin(P.y*.045));
    vec2 big = vec2(24.8, 18.4), e = (.5 - abs(fract(P/big) - .5))*big, mid = floor(P/big + .5)*big; bool ns = e.x < e.y, isRing = abs(ring) < 1.1; float u = isRing ? ring : ns ? P.x - mid.x : P.y - mid.y, v_ = isRing ? an*64. : ns ? P.y : P.x, hw = isRing ? .98 : .50;
    vec2 S = big*.5, B2 = floor(P/big)*big, M = floor((P - B2)/S), C0 = B2 + (M + .5)*S, q0 = P - C0; float h = hash21(C0 + 1.7); // four quarters between the avenues, each of its own kind
    vec2 Z = h < .32 ? vec2(4.1, 3.05) : h < .70 ? S/4. : S/vec2(5., 3.), N = floor((P - B2 - M*S)/Z), C = h < .32 ? C0 + floor(q0/Z + .5)*Z : B2 + M*S + (N + .5)*Z, o = P - C, hb = Z*.5 - .30; float id = hash21(C), kind = id < .10 ? 1. : id < .16 ? 3. : id < .20 ? 4. : id < .26 ? 7. : 0., hi = .28 + .55*hash11(id*77.);
    // which of them it is: 0 street, 1 canal, 2 car park of the stadium, 3 railway yard, 4 containers, 5 a park, 6 playing fields, 7 houses
    int what = isRing || e.x < .62 && rs > 64. && yard > 0. && cont > 0. || e.y < .62 && rs > 64. && yard > 0. && cont > 0. ? 0 : rs < 63. ? 2 : canal < 1.9 ? 1 : yard < 0. ? 3 : cont < 0. ? 4 : h < .20 ? 5 : h < .32 ? 6 : 7; float in_ = 0., lk = 0.;
    if(what == 0){ c = mix(c, vec3(1., .95, .88), max(ln(u, .02, G), ln((.5 - abs(fract(u/.32) - .5))*.32, .010, G)*mix(step(.45, fract(v_/.6)), .5, smoothstep(.1, .3, G)))*.8); c = mix(c, walk, clamp((abs(u) - hw)/G + .5, 0., 1.));
      e_ += (u > 0. == ns ? ${lin('#ffd890')} : ${lin('#ff6a3a')})*FILM*.42*far*step(abs(u), hw); vec2 lm = vec2(abs(u) - hw, (fract(v_/1.1) - .5)*1.1); e_ += c*${lin('#ffc27a')}*FILM*mix(.9*exp(-dot(lm, lm)*12.), .30, smoothstep(.2, .7, G)); e_ += ${lin('#ffd890')}*FILM*1.6*smoothstep(.05, .015, length(lm))*(1. - far); }
    else if(what == 1){ c = mix(${lin('#4f86a8')}, ${lin('#8fd0dc')}, smoothstep(.55, .8, noise(P*vec2(2., 3.) + T*.3))*.6)*(.9 + .2*noise(P*.4)); c = mix(c, ${lin('#cdbccb')}, clamp((canal - 1.25)/G + .5, 0., 1.)); c = mix(c, ${lin('#6a5f86')}, ln(canal - 1.25, .05, G)); }
    else if(what == 2){ float k = floor(rs/.46), w = (fract(rs/.46) - .5)*.46, lane = mod(k, 3.), a = an*rs/.24, r = hash21(vec2(k, floor(a))); c = lane < 2. ? road*1.2 : road; c = mix(c, vec3(1.), ln((.5 - abs(fract(a) - .5))*.24, .008, G)*step(lane, 1.5)*.6); float m_ = smoothstep(.10, .28, G); c = mix(c, mix(coat(fract(r*7.)), vec3(.38, .34, .40), m_), mix(step(lane, 1.5)*mix(step(r, .85)*rect_(vec2(w, (fract(a) - .5)*.24), vec2(.19, .078)), .5, far), .33, smoothstep(.35, 1.2, G))); c = mix(c, lawn, clamp((.03 - abs(fract(an*3.8197) - .5))*rs*.26/G + .5, 0., 1.)); } // eleven thousand cars, and all of them know where they stand
    else if(what == 3){ float k = floor(P.x/.46), w = (fract(P.x/.46) - .5)*.46; c = ${lin('#83748f')}*(.85 + .3*noise(P*6.)); c = mix(c, vec3(1.), ln(abs(w) - .066, .010, G)*.8); float m_ = smoothstep(.15, .46, G); if(mod(k, 7.) < .5) c = mix(c, walk*.85, 1. - m_); else c = mix(c, mix(livery(hash21(vec2(floor(P.y/1.5), k))), vec3(.45, .38, .45), m_)*.7, mix(step(.42, hash21(vec2(floor(P.y/12.), k))), .58, m_)*.5*far); }
    else if(what == 4){ vec2 m = floor(P/vec2(1.18, .27)); c = road*1.1; c = mix(c, ${lin('#ffd23f')}, ln((.5 - abs(fract(P.y/2.43) - .5))*2.43 - .27, .02, G)*.6); if(mod(m.y, 9.) > 1.5 && mod(m.x, 7.) > .5) c = mix(c, mix(coat(hash21(m)*.6 + .36), vec3(.55, .42, .42), smoothstep(.10, .30, G)), .7*far); }
    else if(what == 5){ float r = length(q0*vec2(1., 1.25) - vec2(1.6, .4)), w = min(abs(q0.y - 1.6*sin(q0.x*.55)), abs(q0.x + 1.9*sin(q0.y*.5))); c = lawn*mix(.92, 1.1, bars(q0.x/.8, G/.8)); c = mix(c, ${lin('#e6d3b8')}, max(ln(w, .09, G), ln(r - 2.3, .08, G))); c = mix(c, ${lin('#58b4d0')}, clamp((2. - r)/G + .5, 0., 1.)); if(r > 2.4 && hash22(floor(P/.62)).x < .5) c = mix(c, ${lin('#4c7f5c')}, far*.5); }
    else { if(what == 7){ vec2 t = Z*.5 - .19 - abs(o); in_ = min(t.x, t.y); c = mix(road, walk, clamp(in_/G + .5, 0., 1.)); e_ += c*${lin('#ffc27a')}*FILM*.35*exp(-abs(in_)*9.); lk = kind; } else { c = walk; lk = 5.; in_ = min(1.9 - abs(o.x), 1.4 - abs(o.y)); }
      if(lk > .5) c = mix(c, lot(lk, o, what == 7 ? hb : vec2(1.75, 1.25), id, lawn, walk), clamp((in_ - .1)/G + .5, 0., 1.)); else { c = mix(c, lawn, rect_(o, hb)); c = mix(c, mix(hash21(floor(vec2(P.x/.36, C.y + sign(o.y)))) < .55 ? ${lin('#b5604e')} : ${lin('#857a9e')}, ${lin('#a06a72')}, smoothstep(.12, .36, G)), rect_(vec2(o.x, abs(o.y) - hb.y + .21), vec2(hb.x, .21))*far); } }
    if(near){
      int steps = uWear.x > 9. ? 2 : 3; for(int i = 0; i < steps; i++){ vec2 v = P + K*(i == 0 ? 0. : i == 1 ? .12 : .30); ${NOTHING} 
        if(what == 0){ float s = u > 0. ? 1. : -1., l = floor(abs(u)/.32), n1 = l*3. + s + (isRing ? 0. : ns ? mid.x : mid.y), sp = s*(.7 + .8*hash11(n1)), m = floor((v_ - sp*T)/1.05), V = (m + .5)*1.05 + sp*T, U = s*(l + .5)*.32; vec2 r = hash22(vec2(m, n1)), dr = vec2(cos(V/64.), sin(V/64.)); cr = i == 0 && r.x < .6 && abs(u) < hw && canal > 1.6 && rs > 62.; co = isRing ? vec2(110., -126.) + dr*(64. + U) : ns ? vec2(mid.x + U, V) : vec2(V, mid.y + U); cd = (isRing ? vec2(-dr.y, dr.x) : ns ? vec2(0., 1.) : vec2(1., 0.))*s; cp = coat(r.y); }
        else if(what == 1){ float m = floor((along - T*.3)/6.), a = (m + .5)*6. + T*.3, r = hash11(m + 3.); bx = r < .7; xo = up ? vec2(a, 204.5 + 2.2*sin(a*.055)) : vec2(156. + 6.*sin(a*.045), a); xh = up ? vec2(1.1, .2) : vec2(.2, 1.1); xz = vec2(0., .10); xp = coat(r*1.4); }
        else if(what == 3){ float k = floor(v.x/.46), m = floor(v.y/1.5); bx = mod(k, 7.) > .5 && hash21(vec2(floor(v.y/12.), k)) > .42; xo = vec2((k + .5)*.46, (m + .5)*1.5); xh = vec2(.125, .70); xz = vec2(.03, .32); xp = livery(hash21(vec2(m, k)))*.9; }
        else if(what == 4){ vec2 m = floor(v/vec2(1.18, .27)); float r = hash21(m), r2 = hash21(m*1.7 + 5.); bx = mod(m.y, 9.) > 1.5 && mod(m.x, 7.) > .5 && r2 < .93; xo = (m + .5)*vec2(1.18, .27); xh = vec2(.55, .118); xz = vec2(0., .22*(1. + floor(r2*2.6))); xp = r < .2 ? ${lin('#e8553c')} : r < .36 ? ${lin('#3fa7a0')} : r < .52 ? ${lin('#ffc24d')} : r < .68 ? ${lin('#5f7fd0')} : r < .82 ? ${lin('#d977a8')} : ${lin('#fff0dc')}; }
        else if(what == 5){ vec2 m = floor(v/.62), r = hash22(m), a = (m + .5)*.62 + (r - .5)*.2, w = a - C0; bl = r.x < .5 && length(w*vec2(1., 1.25) - vec2(1.6, .4)) > 2.5 && min(abs(w.y - 1.6*sin(w.x*.55)), abs(w.x + 1.9*sin(w.y*.5))) > .25; lo = a; lr = .13 + .07*r.y; lz = .28; lp = mix(${lin('#35685a')}, ${lin('#9aa252')}, r.y); }
        else if(what == 7 && lk < .5){ float sd = i == 0 ? 1. : -1.; bx = i < 2; xo = C + vec2(0., sd*(hb.y - .21)); xh = vec2(hb.x, .21); xz = vec2(0., i == 0 ? hi : hi*.72); bl = i == 2; lo = C; lr = .15; lz = .26; lp = ${lin('#5f8f5c')}; }
        float was = TOP; ${MEET}
        if(what == 7 && bx && TOP > was && !(bl && TOP < 0.)){ vec2 at = P + K*TOP; float r = hash21(vec2(floor(at.x/.36), C.y*3. + float(i))); // terraces: a roof for every house, and somebody at home in every other window
          if(TOP > xz.y - .004) TC = (r < .55 ? ${lin('#c96a52')} : r < .8 ? ${lin('#8d82a8')} : ${lin('#d8c6cc')})*(.80 + .30*step(0., (at.y - xo.y)*SN.y)); else { vec2 a = vec2((at.x + at.y)/.12, TOP/.27), w = fract(a) - .5; float pane = step(abs(w.x), .26)*step(abs(w.y), .30), lit = step(hash21(floor(a) + C), .45); TC *= mix(coat(fract(r*3.))*.5 + .45, ${lin('#f2c9b0')}, .5); TC = mix(TC, ${lin('#4a4578')}, pane*(1. - lit)); TE = ${lin('#ffc866')}*pane*lit*.8*FILM; } } }
      if(what == 1 ? canal > 1.4 : what > 4) folk(vec2(.17), .06, what == 6 ? .4 : .07, 0.); }
    c *= 1. - .5*SH*(1. - far); if(TOP > 0.){ c = mix(TC, c, far); e_ = mix(TE, e_, far); } albedo = c; emissive += e_; }`;
/** Containers, 1.1 by 0.23 by 0.24: a pile of them is a wall of little coloured bricks. */
const CARGO = `
  vec2 s = n.y > .5 ? vec2(1.12, .25) : abs(n.x) > .5 ? vec2(1.12, .25) : vec2(.25, .25), q = (n.y > .5 ? uv.yx : uv)/s, m = floor(q), o = (fract(q) - .5)*s, w = fwidth(uv) + 1e-4; float g = max(w.x, w.y), r = hash21(m + floor(vId*97.)), far = smoothstep(.05, .15, g); vec3 c = r < .2 ? ${lin('#e8553c')} : r < .36 ? ${lin('#3fa7a0')} : r < .52 ? ${lin('#ffc24d')} : r < .68 ? ${lin('#5f7fd0')} : r < .82 ? ${lin('#d977a8')} : ${lin('#fff0dc')};
  c *= .90 + .14*hash21(m*3.1); float rib = step(.5, fract(o.x/.07)); vec3 fine = c*mix(.86, 1., rib); fine *= mix(.45, 1., smoothstep(.004, .012 + g, min(s.x*.5 - abs(o.x), s.y*.5 - abs(o.y)))); albedo = mix(fine, c*.88, far)*mix(vec3(1.), albedo, .25);`;

/** Wings: an eye on each, and a border like an old carpet. uv = place on the wing, in units. */
const WING = `
  vec2 q = uv - vec2(8.6, 1.); float r = length(q*vec2(1., 1.15)); vec3 c = mix(${lin('#f0953c')}, ${lin('#c8432e')}, smoothstep(5., 15., length(uv))); c = mix(c, ${lin('#3a2342')}, smoothstep(5.0, 4.9, r)); c = mix(c, ${lin('#ffe08a')}, smoothstep(4.2, 4.1, r)); c = mix(c, ${lin('#3fa7a0')}, smoothstep(3.0, 2.9, r)); c = mix(c, ${lin('#241733')}, smoothstep(1.5, 1.4, length(q*vec2(2.4, .8))));
  float band = fract(length(uv*vec2(1., .8))/2.2 - .1*sin(uv.y*2.)); c = mix(c, ${lin('#fff0c8')}, step(5.2, r)*smoothstep(.40, .44, band)*smoothstep(.62, .58, band)*.85); albedo = c;`;

/** Things that are no part of a road, but have a paint of the same kind: landing places on roofs, a second skin on the pier. */
const EXTRA: TownPlan = { roof: { edge: 60, places: [{ to: 900, what: 'roof' }] }, landing: { edge: 40, places: [{ to: 900, what: 'deck' }] }, pierskin: { edge: 9, places: [{ to: 900, what: 'pier' }] } };
/** `plan` = which place is where along the roads. The road itself (`street`) has no paint of its own, only a sound; what one sees are the stretches that are laid on it (`pave` in kaiju_road.ts). */
export function materials(k: TrackKit, plan: TownPlan = FRONT): void {
  const L = stretches(plan); for (const m of Object.keys(PAINTS)) k.mat(m, { ...paving(L.filter((s) => s.mat === m)), scale: 1, foot: 'stone' }); for (const [name, p] of Object.entries(EXTRA)) k.mat(name, { ...paving(stretches({ [name]: p })), scale: 1, foot: 'stone' }); k.mat('street', { color: '#6d6796', scale: 1, foot: 'stone' }); k.mat('kerb', { color: '#fff4e4', scale: 1, glsl: QUAY });
  k.mat('under', { color: '#a598c4', scale: 1, pars: GIANTS, glsl: CONCRETE('uv.x') }); k.mat('flank', { color: '#a598c4', scale: 1, pars: GIANTS, glsl: CONCRETE('mix(uv.y, uv.x, step(abs(dFdx(uv.y)*dFdy(wpos.y) - dFdy(uv.y)*dFdx(wpos.y)), .02*(abs(dFdx(uv.y)) + abs(dFdy(uv.y)))*(abs(dFdx(wpos.y)) + abs(dFdy(wpos.y)))))') }); k.mat('pave', { color: '#b7a8c6', scale: 1, pars: TOWN_PARS, glsl: TOWN }); k.mat('sea', { color: '#ffffff', shade: 'unlit', surf: 'water', scale: 1, ink: 0, pars: SEA_PAINT, glsl: 'albedo = bay(wpos.xz, normalize(wpos - cameraPosition), max(length(dFdx(wpos.xz)), length(dFdy(wpos.xz)))*uPx)*mix(1., .86, uWear.x);' });
  k.mat('ray', { color: '#ffe9b8', shade: 'holo', alpha: 0.2, ink: 0, double: true, glsl: 'alpha *= smoothstep(1., .1, clamp(vObj.y/44., 0., 1.))*(1. - uWear.x);' }); k.mat('cargo', { color: '#ffffff', scale: 1, glsl: CARGO });
  k.mat('house', facade()); k.mat('old', facade(5, '#f4e6da')); k.mat('liner', facade(4, '#ffffff')); k.mat('tower', { ...facade(), color: '#f1e9f0' });
  k.mat('tiles', { color: '#d9705a', color2: '#a14a4a', tex: 'rooftiles', scale: 0.55 }); k.mat('sisal', { color: '#e2b878', color2: '#a87a48', tex: 'sisal', surf: 'scratch' }); k.mat('paint', { color: '#ffffff' }); k.mat('glow', { color: '#ffffff', shade: 'glow', emissive: 0.9, ink: 0.5 });
  k.mat('steel', { color: '#e8553c', color2: '#8c2f38', color3: '#f0a08a', tex: 'girder', scale: 1.9 }); k.mat('rope', { color: '#ffcf6a', tex: 'sisal', scale: 2 }); k.mat('dust', { color: '#fff0e0', ink: 0.35 }); k.mat('leaf', { color: '#6fae5a', color2: '#4a8a50', color3: '#a5cf6a', tex: 'hedge', scale: 3 });
  k.mat('green', { color: '#45cf62', scale: 1, glsl: `albedo *= .95 + .09*noise(uv*vec2(.5, .16)); vec2 g = abs(fract(uv/5.) - .5)*5.; float w = fwidth(uv.x) + .01, m = min(max(g.x - .55, g.y - .09), max(g.y - .55, g.x - .09)); albedo = mix(albedo, ${lin('#1c5a3a')}, smoothstep(w, 0., m)*.9);` }); // with the little crosses the computer people ask for
  k.mat('ticking', { color: '#ffffff', scale: 1, pars: GIANTS, glsl: `vec2 p = n.y > .5 ? wpos.xz : vec2(wpos.x + wpos.z, wpos.y); float px = max(length(dFdx(p)), length(dFdy(p))) + 1e-4; vec2 q = (abs(fract(p/2.2) - .5))*2.2; float knot = length(q); albedo *= 1. - .10*ln((.5 - abs(fract(p.x/.55) - .5))*.55, .05, px) - .22*smoothstep(.75, .1, knot); albedo = mix(albedo, ${lin('#ffd23f')}, clamp((.13 - knot)/px + .5, 0., 1.));` }); // mattresses of the studio: of ordinary size, so the buttons are as large as a van
  k.mat('curtain', { color: '#c8344a', color2: '#8c1f3a', tex: 'fabric', double: true }); k.mat('finish', { tex: 'checker', color: '#fffaf0', color2: '#3a2342', scale: 3.4 }); k.mat('wood', { color: '#d9a566', tex: 'planks' }); k.mat('canvas', { color: '#e9d9bd', color2: '#cbb793', tex: 'fabric' }); k.mat('scales', { color: '#f2b63c', color2: '#c27a24', color3: '#ffe59a', tex: 'scales', scale: 3 });
  k.mat('wing', { color: '#ffffff', scale: 1, double: true, glsl: WING }); k.mat('sky', { color: '#ffffff', scale: 1, shade: 'glow', emissive: 0, ink: 0, double: true, pars: SEA_PAINT, glsl: CANVAS }); k.mat('stand', { color: '#b9a4dc', scale: 1, glsl: CROWD }); k.mat('field', { color: '#5fae66', scale: 1, foot: 'grass', pars: GIANTS, glsl: PITCH });
}

/** Rows of seats, all taken: forty thousand of them, and the wave goes round. uv.x = across the rows, uv.y = along them. */
const CROWD = `
  float film = 1. - uWear.x, T = film > .5 ? time : 7., gang = min(abs(fract(uv.y/3.1) - .5)*3.1, 9.), tier = fract(uv.x/3.4), g = max(fwidth(uv.x), fwidth(uv.y)), far = smoothstep(.035, .11, g), wave = smoothstep(.72, 1., sin(uv.y*.16 - T*1.5)); vec2 s = vec2(.115, .085), q = uv/s + vec2(0., T*0.), m = floor(q); float r = hash21(m), bob = (.10 + .30*wave)*abs(sin(T*(3. + 3.*r) + r*40.)); vec2 o = fract(q) - .5;
  vec3 seat = albedo*.55, who = r < .22 ? ${lin('#ff7a5a')} : r < .40 ? ${lin('#ffd46a')} : r < .56 ? ${lin('#5ab0c8')} : r < .74 ? ${lin('#fff3e0')} : r < .9 ? ${lin('#8a5ab0')} : ${lin('#3a3056')}; float in_ = step(r, .94);
  vec3 one = mix(seat, who, in_*smoothstep(.40, .30, length((o + vec2(.12 - bob, 0.))*vec2(1., 1.1)))); one = mix(one, ${lin('#e8b890')}, in_*smoothstep(.20, .14, length(o - vec2(.24 + bob, 0.)))); // from afar the grain of the crowd stays, it only gets coarser with the pixels
  float lod = max(log2(g/.030), 0.), a = floor(lod), t = smoothstep(.2, .8, lod - a); vec2 q0 = floor(uv/(s*exp2(a))), q1 = floor(uv/(s*exp2(a + 1.))); float n0 = hash21(q0), n1 = hash21(q1 + 7.), fan = hash21(floor(uv/vec2(3.4, 3.1))); vec3 c0 = n0 < .3 ? ${lin('#e88a72')} : n0 < .52 ? ${lin('#f0cf8c')} : n0 < .7 ? ${lin('#74a8bc')} : ${lin('#6a5590')}, c1 = n1 < .3 ? ${lin('#e88a72')} : n1 < .52 ? ${lin('#f0cf8c')} : n1 < .7 ? ${lin('#74a8bc')} : ${lin('#6a5590')};
  vec3 mean = mix(mix(c0, c1, t), fan < .3 ? ${lin('#e2705c')} : fan < .5 ? ${lin('#f2dcae')} : ${lin('#9a86b8')}, .45 + .3*smoothstep(1., 4., lod))*(.88 + .42*wave); albedo = mix(one*(1. + .3*wave), mean, far);
  float stairs = smoothstep(.10 + g*.5, .10 - g*.5, gang); albedo = mix(albedo, ${lin('#e9dcec')}*(.82 + .18*step(.5, fract(uv.x/.12))*(1. - far)), stairs); albedo *= mix(.55, 1., smoothstep(.0, .03 + g*.3, abs(tier - .5) - .0 + .02*step(3., g))); float flash = step(.9985, hash21(m + floor(T*3.)))*film*(1. - far); emissive += vec3(1.6)*flash;`;
