// Fifty-Foot Kittens, what lies under the paws. A road for cats is seventeen units wide, and that is a hundred and ninety metres: no town has streets like that. So the road is no street at all but whatever happens to lie there, stretch by stretch
// (kaiju_places.ts): an avenue, a roundabout, somebody's neighbourhood, a market, a quay, the stands of a stadium. One unit is eleven metres: a lane is 0.3 wide, a car 0.4 long, a person 0.16 high.
// Whatever stands there is no geometry: every pixel follows its line of sight down to the ground and asks which little box, ball or parasol it meets on the way (`put`, `ball`, `disk`, `car`, `folk`), so it really stands up. Further off, cars melt into
// rivers of light, white on the one side and red on the other, and crowds into grain. When somebody shouts "Cut!" (uWear.x) all of it stands still, because it is glued on.
// There are eight such paints, shared by all roads (PAINTS in kaiju_places.ts); a graphics card takes one to three seconds to compile each of them, so mind what goes into the loop. A new kind of place: a list of strips in STRIPS if it runs along the road, otherwise a piece of paint in SPECIAL (and what stands up in it in STANDS).
import type { Hex } from '../../core/types.ts';
import type { Stretch, What } from './kaiju_places.ts';

/** A colour as the shaders want it: linear light. */
export const lin = (h: Hex, k = 1): string => { const n = parseInt(h.slice(1), 16), c = (v: number) => { v /= 255; return ((v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * k).toFixed(4); }; return `vec3(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const f = (v: number): string => (Number.isInteger(v) ? `${v}.` : String(+v.toFixed(4)));

/** From the middle of the road outwards: where a strip ends, and what it is; `n` of them side by side. The last 0.92 before the kerb are pavement everywhere. */
type Strip = [to: number, what: keyof typeof KIND, n?: number];
const KIND = { plain: 0, lanes: 1, trams: 2, rails: 3, row: 4, trees: 5, walk: 6, kerb: 7, stall: 8, sand: 9, waves: 10, cycle: 11, lawn: 12, cargo: 13, coach: 14, run: 15, planks: 16, cafe: 17, tiles: 18 };
const STRIPS: Partial<Record<What, Strip[]>> = {
  avenue: [[0.42, 'trees'], [1.92, 'lanes', 5], [2.2, 'walk'], [3.1, 'trams', 2], [3.45, 'trees'], [4.65, 'lanes', 4], [4.78, 'kerb'], [5.2, 'walk'], [5.55, 'trees'], [9, 'walk']],
  park: [[0.8, 'lawn'], [1.2, 'trees'], [1.5, 'walk'], [1.9, 'trees'], [2.02, 'kerb'], [3.22, 'lanes', 4], [3.34, 'kerb'], [3.75, 'trees'], [4.2, 'cycle'], [4.6, 'trees'], [5.4, 'lawn'], [9, 'walk']],
  line: [[1.5, 'lanes', 5], [1.66, 'kerb'], [3.34, 'rails', 4], [3.5, 'kerb'], [6.2, 'lanes', 9], [6.4, 'kerb'], [9, 'walk']],
  span: [[0.9, 'rails', 2], [1.06, 'kerb'], [3.46, 'lanes', 8], [3.62, 'kerb'], [6.62, 'lanes', 10], [6.78, 'kerb'], [9, 'walk']],
  toll: [[0.4, 'kerb'], [6.4, 'lanes', 15], [6.6, 'kerb'], [9, 'walk']],
  gate: [[9, 'tiles']],
  quay: [[0.7, 'plain'], [1.6, 'rails', 2], [2.1, 'plain'], [3.2, 'cargo', 4], [3.7, 'plain'], [4.8, 'cargo', 4], [9, 'plain']],
  market: [[0.55, 'tiles'], [1.0, 'stall'], [1.55, 'tiles'], [2.0, 'stall'], [2.55, 'tiles'], [3.0, 'stall'], [3.55, 'tiles'], [4.0, 'stall'], [4.6, 'tiles'], [5.0, 'trees'], [5.3, 'plain'], [5.7, 'row'], [6.1, 'row'], [6.6, 'plain'], [7.0, 'row'], [7.12, 'kerb'], [9, 'walk']],
  marina: [[2.5, 'waves'], [2.9, 'trees'], [3.3, 'cycle'], [3.7, 'trees'], [4.9, 'waves'], [5.3, 'stall'], [9, 'sand']],
  forecourt: [[1.2, 'tiles'], [1.36, 'kerb'], [1.76, 'row'], [2.26, 'plain'], [2.66, 'row'], [3.06, 'row'], [3.56, 'plain'], [3.96, 'row'], [4.36, 'row'], [4.86, 'plain'], [5.26, 'row'], [5.4, 'kerb'], [5.7, 'trees'], [6.0, 'plain'], [7.2, 'coach'], [9, 'walk']],
  track: [[2.4, 'run', 15], [2.52, 'kerb'], [4.1, 'lawn'], [4.22, 'kerb'], [5.0, 'run', 5], [5.12, 'kerb'], [9, 'walk']],
  snacks: [[0.8, 'tiles'], [1.25, 'stall'], [1.6, 'tiles'], [3.1, 'cafe'], [3.45, 'tiles'], [3.9, 'stall'], [4.4, 'tiles'], [6.2, 'cafe'], [9, 'tiles']],
  press: [[0.9, 'plain'], [1.3, 'row'], [2.4, 'plain'], [2.8, 'row'], [3.9, 'plain'], [5.1, 'coach'], [9, 'plain']],
  halt: [[1.5, 'tiles'], [1.66, 'kerb'], [3.34, 'rails', 4], [3.5, 'kerb'], [4.7, 'tiles'], [4.86, 'kerb'], [5.7, 'rails', 2], [5.86, 'kerb'], [9, 'tiles']],
  terminus: [[0.7, 'tiles'], [0.82, 'kerb'], [1.66, 'rails', 2], [1.78, 'kerb'], [1.94, 'tiles'], [2.28, 'rails'], [2.72, 'tiles'], [3.06, 'rails'], [3.7, 'tiles'], [3.82, 'kerb'], [4.66, 'rails', 2], [4.78, 'kerb'], [5.4, 'tiles'], [5.52, 'kerb'], [6.36, 'rails', 2], [6.48, 'kerb'], [9, 'tiles']],
  hall: [[9, 'tiles']],
  mast: [[0.46, 'rails'], [0.58, 'kerb'], [1.5, 'planks'], [1.85, 'trees'], [3.1, 'planks'], [3.5, 'stall'], [4.4, 'planks'], [4.75, 'trees'], [9, 'planks']],
  deck: [[9, 'planks']], studio: [[9, 'plain']],
  pier: [[0.46, 'rails'], [0.6, 'kerb'], [2.4, 'planks'], [2.85, 'stall'], [4.6, 'planks'], [6.0, 'cafe'], [9, 'planks']],
  terrace: [[0.5, 'waves'], [0.62, 'kerb'], [1.9, 'cafe'], [2.3, 'trees'], [4.2, 'tiles'], [4.6, 'trees'], [6.4, 'cafe'], [9, 'tiles']],
};
const ID: What[] = ['avenue', 'park', 'line', 'span', 'toll', 'gate', 'quay', 'market', 'marina', 'forecourt', 'track', 'snacks', 'press', 'halt', 'terminus', 'hall', 'mast', 'deck', 'pier', 'studio', 'terrace', 'cross', 'circus', 'quarter', 'seats', 'roof', 'broken'];
const no = (w: What): string => `${ID.indexOf(w)}.`;

/** One place's strips as a choice between constants (where it begins, how wide one of them is, how many, kind and number): that way the compiler of the graphics card has nothing to think about. */
const strips = (S: Strip[]): string => { let a = 0, id = 1; const rows = S.map(([to, what, n = 1]) => { const v = `vec4(${f(a)}, ${f((to - a) / n)}, ${f(n)}, ${f(KIND[what] * 64 + id)})`; a = to; id += n; return [to, v] as const; }); return rows.map(([to, v], i) => (i < rows.length - 1 ? `d < ${f(to)} ? ${v} : ` : v)).join(''); };

/** Helpers that every paint of the town shares. `uPaws` = where the racers are (w: on the ground), `uSteps` = where each of them came down last (w: seconds ago): see `giants` in StyleSpec. */
export const GIANTS = `
uniform vec4 uPaws[8]; uniform vec4 uSteps[8];
/** What the ground does here: x = the jolt of whoever has just come down beside it, y = the tread of whoever runs past. One look at all eight of them per pixel is enough. */
vec2 quake(vec3 p){ vec2 q = vec2(0.);
  for(int i = 0; i < 8; i++){ vec3 d = p - uSteps[i].xyz; float r = length(d.xz), a = uSteps[i].w - r*.03; q.x = max(q.x, (1. - r/12.)*sin(clamp(a*5.236, 0., 3.1416))*step(abs(d.y), 3.)); q.y = max(q.y, (1. - distance(p, uPaws[i].xyz)/1.7)*uPaws[i].w); }
  return max(q, 0.); }
/** How high something with this number is thrown up. */
float hop(vec2 q, float seed){ return max(q.x*(.22 + .36*seed), q.y*.20*abs(sin(uTime*15. + seed*6.28))); }
/** A line of this half width, never thinner than a pixel, but paler instead. */
float ln(float d, float w, float px){ float W = max(w, px*.6); return smoothstep(W + px*.6, W - px*.6, abs(d))*min(1., w/W); }
/** The box c +- h between the heights z0 and z1, on the line of sight that ends at o and moves by k per unit of height. x: the height at which it is met, or -1; y: 0 = on top, 1 = its side, 2 = front or back. */
vec2 slab(vec2 o, vec2 k, vec2 c, vec2 h, float z0, float z1){ vec2 m = 1./(k + vec2(k.x < 0. ? -1e-4 : 1e-4, k.y < 0. ? -1e-4 : 1e-4)), a = (c - h - o)*m, b = (c + h - o)*m, lo = min(a, b), hi = max(a, b); float t0 = max(max(lo.x, lo.y), z0), t1 = min(min(hi.x, hi.y), z1); return t1 < t0 ? vec2(-1., 0.) : vec2(t1, t1 >= z1 ? 0. : hi.x < hi.y ? 1. : 2.); }
vec3 coat(float h){ return h < .22 ? ${lin('#f4efe9')} : h < .36 ? ${lin('#33304a')} : h < .50 ? ${lin('#c9c6d6')} : h < .62 ? ${lin('#e2503f')} : h < .73 ? ${lin('#3f78c8')} : h < .83 ? ${lin('#ffc83d')} : h < .92 ? ${lin('#4fa88a')} : ${lin('#8a5a9c')}; }
`;

/** Things that stand on the ground without a triangle. P = the point one looks at, K = how far the line of sight moves along the ground per unit of height, TOP = how high up it has met something, TC and TE what that looks like, SH the shadow on the ground, G = size of a pixel, T = time. */
const TOOLS = `
vec2 P, K, SN; float TOP, SH, G, FILM, T; vec3 TC, TE;
/** Stripes, half and half; grey once they are finer than a pixel. w = a pixel, in stripes. */
float bars(float t, float w){ return mix(step(.5, fract(t)), .5, smoothstep(.20, .50, w)); }
float rect_(vec2 p, vec2 h){ vec2 d = (h - abs(p))/max(G, 1e-4) + .5; return clamp(min(d.x, d.y), 0., 1.); }
bool put(vec2 o, vec2 h, float z0, float z1, vec3 c){ if(z0 < .05) SH = max(SH, smoothstep(.07, 0., length(max(abs(P - o - vec2(.02, 0.)) - h, 0.)))); vec2 t = slab(P, K, o, h, z0, z1); if(t.x <= TOP) return false; TOP = t.x; TC = c*(t.y == 0. ? 1.05 : t.y == 1. ? .78 : .62); TE = vec3(0.); return true; }
void ball(vec2 o, float R, float Z, vec3 c){ vec2 w = P - o; SH = max(SH, smoothstep(R*1.3, R*.6, length(w + vec2(.05, -.06)))); float A_ = dot(K, K) + 1., B_ = dot(w, K) - Z, Q = dot(w, w) + Z*Z - R*R, X = B_*B_ - A_*Q; if(X <= 0.) return; float t = (-B_ + sqrt(X))/A_; if(t <= TOP) return; TOP = t; vec3 m = vec3(w + K*t, t - Z)/R; TC = c*(.58 + .34*m.z + .20*step(.42, noise((w + K*t)*26. + o)) + .25*dot(m.xy, SN)); TE = vec3(0.); }
/** A parasol: eight pieces of cloth, a and b in turn. */
void disk(vec2 o, float R, float z, vec3 a, vec3 b){ vec2 w = P + K*z - o; SH = max(SH, .8*smoothstep(R*1.1, R*.7, length(P - o + vec2(.05, -.06)))); float r = length(w); if(z <= TOP || r > R) return; TOP = z; TC = mix(a, b, step(.5, fract(atan(w.y, w.x)*.6366)))*(.90 + .2*dot(w/R, SN)); TC = mix(TC, vec3(1.), step(r, .02)); TE = vec3(0.); }
/** Whatever has wheels: at o, looking along d. Up to 0.1 high it is a car, above that it has rows of windows. j = how high it is in the air, lit = lamps, brake = red ones. */
void car(vec2 o, vec2 d, float len, float wid, float hi, vec3 paint, float j, float lit, float brake){
  vec2 s = vec2(d.y, -d.x), w = P - o, L = vec2(dot(w, s), dot(w, d)), k = vec2(dot(K, s), dot(K, d)), hs = vec2(wid, len*.5); SH = max(SH, smoothstep(.07, .0, length(max(abs(L) - hs, 0.)))*(1. - j));
  vec2 t = slab(L, k, vec2(0.), hs, j + .012, j + hi); if(t.x > TOP){ TOP = t.x; vec2 at = L + k*t.x; float z = t.x - j; TC = paint*(t.y == 0. ? 1.05 : t.y == 1. ? .80 : .66); TE = vec3(0.);
    if(t.y > 0.){ if(z < .03) TC *= .35; if(hi > .2 && z > hi*.42 && z < hi*.82){ float pane = t.y == 1. ? step(.16, fract(at.y/.13)) : 1.; TC = mix(TC, ${lin('#2f2a4a')}, pane); TE = ${lin('#ffdf9a')}*pane*FILM; } }
    else if(hi > .2){ float seg = len > 2.7 ? 1.9 : len > 1.3 ? .84 : .54, u_ = abs(fract(at.y/seg + .5) - .5)*seg; TC = mix(TC*.92, vec3(.86, .84, .92), step(abs(u_ - seg*.28), seg*.07)*step(abs(at.x), wid*.55)); if(len > 1.3) TC *= 1. - .75*step(seg*.5 - .022, u_); }
    if(t.y == 2.){ float lamp = smoothstep(.030, .018, length(vec2(abs(at.x) - wid*.66, z - .045))); TE += (at.y > 0. ? ${lin('#fff2c8')}*3.4 : ${lin('#ff2418')}*(1.5 + 2.5*brake))*lamp*FILM*lit; } }
  if(hi < .1){ t = slab(L, k, vec2(0., -.03), vec2(wid*.86, len*.27), j + hi, j + .128); if(t.x > TOP){ TOP = t.x; TC = t.y == 0. ? paint*1.08 : ${lin('#2a2748')}*(t.y == 1. ? 1.3 : 1.); TE = vec3(0.); } } }
vec3 livery(float r){ return r < .3 ? ${lin('#e2503f')} : r < .55 ? ${lin('#ffc83d')} : r < .8 ? ${lin('#5f8fc0')} : ${lin('#f4efe9')}; }
/** People, one at most in every c.x by c.y: a body, and a head above it. Every column walks its own way at \`go\`; up = how high they jump. */
void folk(vec2 c, float dens, float go, float up){ for(int i = 0; i < 2; i++){ float z = up + (i == 0 ? .05 : .13); if(z <= TOP) continue; vec2 v = P + K*z; float col = floor(v.x/c.x), Y = v.y + (mod(col, 2.)*2. - 1.)*T*go*(.7 + .6*hash11(col)), m = floor(Y/c.y); vec2 r = hash22(vec2(m, col)), o = (vec2(fract(v.x/c.x), fract(Y/c.y)) - .5)*c - (r - .5)*c*.4; if(r.x > dens || length(o*vec2(1., .75)) > (i == 0 ? .028 : .018) + G*.4) continue;
    TOP = z; TE = vec3(0.); TC = i == 0 ? mix(coat(fract(r.y*5.3))*.85, mix(${lin('#3a3458')}, ${lin('#8c7a9c')}, fract(r.y*3.1)), step(.5, fract(r.y*9.7))) : r.y < .3 ? ${lin('#e8b896')} : r.y < .6 ? ${lin('#8a5a40')} : ${lin('#3a2834')}; } }
/** What a town does with a piece of ground where nobody has built. L: 0 a house (or its cellar, once somebody has been there) with gardens in front and behind, 1 park, 2 playground, 3 car park, 4 school yard, 5 football cage, 6 building site, 7 allotments. q = from the middle of it, h = its half size, id = a number of its own. */
vec3 lot(float L, vec2 q, vec2 h, float id, vec3 lawn, vec3 walk){ vec3 c = lawn, w1 = vec3(1.05); float n1 = noise(q*9. + id);
  if(L < .5){ float gi = floor(q.x/.42 + .5), r = hash21(vec2(gi, id*3. + sign(q.y))), hedge = ln((.5 - abs(fract(q.x/.42) - .5 + .0))*.42, .03, G); vec3 ga = r < .55 ? lawn : r < .72 ? ${lin('#8a6250')}*(.8 + .4*bars(q.y/.09, G/.09)) : r < .88 ? walk : mix(lawn, ${lin('#ff8fb8')}, step(.55, n1)); ga = mix(ga, ${lin('#35685a')}, hedge); vec3 pit = ${lin('#7a5450')}*(.7 + .5*n1); vec2 a = (abs(fract(q/vec2(.62, .56) + .5) - .5))*vec2(.62, .56); pit = mix(pit, ${lin('#b9a4a8')}, max(ln(.31 - a.x, .028, G), ln(.28 - a.y, .028, G))); return mix(ga, pit, rect_(q, vec2(.92, .84))); }
  if(L < 1.5){ float way_ = min(abs(q.x*.80 - q.y*.52), abs(q.x*.80 + q.y*.52)), r = length(q*vec2(1., .8)); c = mix(c, ${lin('#e6d3b8')}, max(ln(way_, .045, G), ln(r - .52, .05, G))); c = mix(c, ${lin('#58b4d0')}*(.9 + .3*step(.6, noise(q*14. + T*.6))), clamp((.40 - r)/G + .5, 0., 1.)); return c; }
  if(L < 2.5){ c = ${lin('#ffb45a')}; c = mix(c, ${lin('#5ac0c8')}, clamp((.62 - length(q - vec2(.3, .5)))/G + .5, 0., 1.)); c = mix(c, ${lin('#ff7a9a')}, clamp((.45 - length(q + vec2(.35, .55)))/G + .5, 0., 1.)); c = mix(c, ${lin('#ffe9a8')}, rect_(q - vec2(-.4, .7), vec2(.34, .3))); return c; }
  if(L < 3.5){ c = ${lin('#8a82ac')}; vec2 a = vec2(abs(q.x), q.y); return mix(c, w1, ln((.5 - abs(fract(q.y/.24) - .5))*.24, .008, G)*step(.42, a.x)*.8*step(a.x, .92)); }
  if(L < 4.5){ c = ${lin('#c98a7a')}; vec2 a = abs(q); c = mix(c, w1, max(ln(max(a.x - .62, a.y - .9), .014, G), ln(q.y, .014, G)*step(a.x, .62))*.9); c = mix(c, coat(hash21(floor(q/.16))), rect_(q - vec2(0., .5), vec2(.08, .40))*.9); c = mix(c, w1, ln(length(q) - .2, .014, G)*.9); return c; }
  if(L < 5.5){ c = mix(${lin('#4fae7a')}, ${lin('#5fbe86')}, bars(q.y/.5, G/.5)); vec2 a = abs(q), m = h - .12; c = mix(c, w1, max(ln(max(a.x - m.x, a.y - m.y), .016, G), max(ln(q.y, .014, G), ln(length(q) - .26, .014, G)))); c = mix(c, w1, ln(max(a.x - .34, m.y - .34 - a.y), .014, G)*step(a.y, m.y)); return c; }
  if(L < 6.5){ c = ${lin('#b98a62')}*(.75 + .5*n1); c = mix(c, ${lin('#8d82a4')}, max(ln(abs(q.x) - .5, .05, G), ln(abs(fract(q.y/.7) - .5)*.7 - .3, .04, G))*rect_(q, vec2(.56, .95))); float rim = max(abs(q.x) - h.x + .05, abs(q.y) - h.y + .05); return mix(c, mix(${lin('#ffd23f')}, ${lin('#3a2342')}, bars((q.x + q.y)/.18, G/.18)), ln(rim, .035, G)); }
  vec2 a = q/vec2(.46, .62), m = floor(a); float r = hash21(m + id); c = mix(r < .4 ? ${lin('#8a6250')} : r < .7 ? ${lin('#6fae5a')} : ${lin('#a5b04a')}, ${lin('#4f8a4a')}, bars((r < .5 ? q.x : q.y)/.075, G/.075)*.7); vec2 e = (.5 - abs(fract(a) - .5))*vec2(.46, .62); return mix(c, ${lin('#e6d3b8')}, max(ln(e.x, .025, G), ln(e.y, .025, G))); }
`;

const LAWN = '#5d9470', WALK = '#a995b4', ROAD = '#6d6796', LINE = '#fff4e4';
/** What stands on a piece of ground (see `lot`), as code for the loop in `paint`: there it says which car, box, ball or parasol the line of sight may meet at v. C = the middle of the piece, h_ = its half size, L what it is, id = its number. */
const GROWN = `vec2 q = v - C; if(abs(q.x) < h_.x && abs(q.y) < h_.y){
  if(L < 1.5){ vec2 Z = L < .5 ? vec2(.42, .46) : vec2(.46), m = floor(q/Z), r = hash22(m + id*7.), a = (m + .5)*Z + (r - .5)*.14; if(abs(a.x) < h_.x - .12 && abs(a.y) < h_.y - .1 && r.x < .62 && (L > .5 ? length(a*vec2(1., .8)) > .5 : abs(a.y) > 1.02)){ bl = true; lo = C + a; lr = L < .5 ? .075 : .11 + .05*r.y; lz = lr + .10; lp = mix(${lin('#35685a')}, ${lin('#9aa252')}, r.y); } }
  else if(L < 2.5){ if(i == 0){ bx = true; xo = C + vec2(-.45, -.05); xh = vec2(.05, .30); xz = vec2(0., .22); xp = ${lin('#e2503f')}; } else if(i == 1){ b2 = true; yo = C + vec2(.5, -.55); yh = vec2(.22, .03); yz = vec2(.20, .23); yp = ${lin('#3f78c8')}; } else { dk = true; so = C + vec2(.3, .5); sa = ${lin('#ffd23f')}; sb = ${lin('#ff5a7a')}; } }
  else if(L < 3.5){ float sd = q.x < 0. ? -1. : 1., m = floor(q.y/.24), r = hash21(vec2(m + sd*20., id)); if(r < .85 && abs((m + .5)*.24) < h_.y - .1){ cr = true; co = C + vec2(sd*.66, (m + .5)*.24); cd = vec2(sd, 0.); cs = vec4(.38, .078, .078, 0.); cp = coat(fract(r*9.7)); cl = vec2(0.); } }
  else if(L < 4.5){ cr = true; co = C + vec2(.78, .0); cd = vec2(0., 1.); cs = vec4(1.08, .11, .27, 0.); cp = ${lin('#ffc83d')}; cl = vec2(1., 0.); }
  else if(L > 5.5 && L < 6.5){ if(i < 2){ bx = b2 = true; xo = C + vec2(.35, .3); xh = vec2(.045); xz = vec2(0., .42); yo = C + vec2(.0, .3); yh = vec2(.72, .03); yz = vec2(.38, .43); xp = yp = ${lin('#ffc83d')}; } else { cr = bx = true; xo = C + vec2(-.35, -.4); xh = vec2(.20, .28); xz = vec2(0., .20); xp = ${lin('#d99a7a')}; co = C + vec2(.45, -.75); cd = vec2(.6, .8); cs = vec4(.5, .10, .16, 0.); cp = ${lin('#ffb02f')}; cl = vec2(1., 0.); } }
  else if(L > 6.5){ vec2 m = floor(q/vec2(.46, .62)), r = hash22(m + id*7.); if(r.x < .4){ bx = true; xo = C + (m + vec2(.3, .72))*vec2(.46, .62); xh = vec2(.07, .06); xz = vec2(0., .16); xp = r.y < .5 ? ${lin('#d9705a')} : ${lin('#5ab0c8')}; } } }`;
/** Everything one step of that loop may put there: a car, a box (with stripes: `xs` = their width, along x if positive), a second box, a ball, a parasol. */
const NOTHING = `bool cr = false, bx = false, b2 = false, bl = false, dk = false; vec2 co = vec2(0.), cd = vec2(0., 1.), cl = vec2(1., 0.), xo = vec2(0.), xh = vec2(.1), xz = vec2(0., .1), yo = vec2(0.), yh = vec2(.1), yz = vec2(0., .1), lo = vec2(0.), so = vec2(0.); vec4 cs = vec4(.4, .078, .078, 0.); vec3 cp = vec3(1.), xp = vec3(1.), xq = vec3(1.05), yp = vec3(1.), xe = vec3(0.), ye = vec3(0.), lp = vec3(0.), sa = vec3(1.), sb = vec3(1.); float xs = 0., lr = .1, lz = .2;`;
const MEET = `if(cr) car(co, cd, cs.x, cs.y, cs.z, cp, cs.w, cl.x, cl.y);
      if(bx) if(put(xo, xh, xz.x, xz.y, xp)){ TE = xe; if(xs != 0.) TC *= mix(vec3(1.), xq/max(xp, .02), bars((xs > 0. ? P.x + K.x*TOP : P.y + K.y*TOP)/abs(xs), G/abs(xs))); }
      if(b2) if(put(yo, yh, yz.x, yz.y, yp)) TE = ye;
      if(bl) ball(lo, lr, lz, lp); if(dk) disk(so, .17, .19, sa, sb);`;

/** Letters out of white seats: five wide, six high, the top row first. */
const FONT: Record<string, string> = { M: '10001 11011 10101 10001 10001 10001', E: '11111 10000 11110 10000 10000 11111', O: '01110 10001 10001 10001 10001 01110', W: '10001 10001 10001 10101 11011 10001', Z: '11111 00010 00100 01000 10000 11111', P: '11110 10001 11110 10000 10000 10000', U: '10001 10001 10001 10001 10001 01110', R: '11110 10001 11110 10100 10010 10001', '8': '01110 10001 01110 10001 10001 01110', '0': '01110 10011 10101 10101 11001 01110', ':': '00000 00100 00000 00000 00100 00000' };
const glyph = (c: string): number => parseInt((FONT[c] ?? FONT['O']).replaceAll(' ', ''), 2);

const SPECIAL: Partial<Record<What, string>> = {
  // a street from left to right, with a pavement on both sides and zebra stripes where the lanes of the avenue were
  cross: `{ float w = B - A, r = y - A, u = (r - .32)/.32, nl = floor((w - .64)/.32), i = floor(u); c = road; float ped = 1. - rect_(vec2(0., r - w*.5), vec2(99., nl*.16)); c = mix(c, ${lin(LINE)}, ln((.5 - abs(fract(u) - .5))*.32, .011, py)*mix(step(.45, fract(x/.62)), .5, smoothstep(.10, .3, px))*.85); c = mix(c, ${lin(LINE)}, ln(r - w*.5, .025, py)*.9);
    float z = min(abs(d - 2.6), abs(d - 5.6)); c = mix(c, mix(road, vec3(1.05), bars(r/.088, py/.088)), step(z, .16)*.9); c = mix(c, walk, ped); c = mix(c, ${lin('#8d7f9e')}, ln(abs(r - w*.5) - nl*.16, .02, py)*.8); if(ped > .5) kind = 6.; }`,
  // a roundabout with a fountain; whoever comes from the avenue leaves by the streets to the left and right
  circus: `{ vec2 m = vec2(0., (A + B)*.5), q = P - m; float r = length(q), R0 = (B - A)*.5 - 2., a = atan(q.x, q.y), g = max(px, py), ex = rect_(vec2(0., q.y), vec2(99., .66)); vec3 s = mix(walk, mix(${lin('#e6cfc4')}, ${lin('#b996b4')}, bars(r*1.6 + step(.5, fract(a*3.82))*.5, G*1.6)), .8); c = mix(s, road, max(rect_(vec2(r - R0 - .72, 0.), vec2(.72, 9.)), ex*step(R0, r)));
    c = mix(c, ${lin(LINE)}, max(ln((.5 - abs(fract((r - R0 - .08)/.32) - .5))*.32, .011, g)*step(R0 + .1, r)*step(r, R0 + 1.4)*mix(step(.4, fract(a*R0/.62)), .5, smoothstep(.1, .3, g)), ln(q.y, .02, g)*step(R0 + 1.44, r))*.85); c = mix(c, mix(road, vec3(1.05), bars(q.y/.088, py/.088)), rect_(vec2(d - R0 - 1.75, q.y), vec2(.14, .64)));
    vec3 is = mix(lawn, ${lin('#ff8fb8')}, step(.35, fract(r*1.7))*step(.62, noise(q*8.))*step(.5, fract(a*1.273))); is = mix(is, ${lin('#e6d3b8')}, max(ln(q.x, .06, g), ln(q.y, .06, g))); is = mix(is, ${lin('#fff6ec')}, ln(r - .74, .06, g)); if(r < .7) is = mix(${lin('#4fb8d8')}, vec3(1.2), .55*smoothstep(.35, .75, noise(vec2(a*6., r*9. - T*3.))) + smoothstep(.2, .05, r)); is = mix(is, vec3(1.), ln(r - R0, .03, g)); c = mix(c, is, clamp((R0 - r)/g + .5, 0., 1.)); kind = r < R0 || r > R0 + 1.44 && ex < .5 ? 6. : 0.; }`,
  // somebody's neighbourhood: streets at the pitch of the houses, and on every block where nobody has built something that people need
  quarter: `{ vec2 N, C, h = vec2(1.05, GY*.5 - .33); float L = plot(P, N, C), id = hash21(N + A); yardL = L; vec2 q = P - C, s = h - abs(q), e = vec2(1.25, GY*.5) - abs(q); float in_ = min(s.x, s.y); bool ns = e.x < e.y; float u = ns ? e.x : e.y, v = ns ? q.y : q.x, end_ = ns ? s.y : s.x; c = road*.96;
    c = mix(c, ${lin(LINE)}, ln(u, .012, G)*mix(step(.45, fract(v/.40)), .5, smoothstep(.08, .25, G))*step(.24, end_)*.85); c = mix(c, mix(road, vec3(1.05), bars(ns ? q.x/.08 : q.y/.08, G/.08)), step(.06, end_)*step(end_, .19)*step(u, ns ? .2 : .33)*.8); // a dashed line, and stripes at every corner
    vec3 yard = lot(L, q, h - .10, id, lawn, walk); c = mix(c, walk, clamp(in_/G + .5, 0., 1.)); c = mix(c, yard, clamp((in_ - .10)/G + .5, 0., 1.)); c = mix(c, ${lin('#8d7f9e')}, ln(in_, .014, G)*.8); kind = 0.;
    { vec2 l = vec2(min(abs(s.x), 9.), abs(s.y)); e_ += c*${lin('#ffc27a')}*FILM*(.9*exp(-dot(l, l)*9.) + .10); e_ += ${lin('#ffd890')}*FILM*2.4*smoothstep(.045 + G*.5, .015, length(P + K*.5 - C - sign(P + K*.5 - C)*h)); } }`,
  // a stand: rows of seats, the taken ones and the ones that are part of a letter; steps, dark doors, and a gangway with advertising in the middle
  seats: `{ float len = B - A, bl = floor((y - A)/3.1), as = (.5 - abs(fract((y - A)/3.1) - .5))*3.1, side = x < 0. ? 0. : 1., tb = floor(abs(x)/2.52); vec2 cs = vec2(.105, .078); vec2 bk = vec2(bl, tb + side*5.); float hb = hash21(bk + ARG*9.), g = max(px, py);
    vec3 A0 = ARG < .5 ? ${lin('#ff7a4a')} : ARG < 1.5 ? ${lin('#4a8fd8')} : ${lin('#9a6ad0')}, A1 = ARG < .5 ? ${lin('#e2485a')} : ARG < 1.5 ? ${lin('#3fb0a8')} : ${lin('#e0609a')}; vec3 seat = mix(A0, A1, mod(bl + tb + side, 2.))*(.86 + .2*hb);
    float per = len/WN, li = floor((y - A)/per), ly = (fract((y - A)/per) - .5)*per/(per*.84) + .5, lx_ = x/5.4 + .5; bool letter = false; if(lx_ > 0. && lx_ < 1. && ly > 0. && ly < 1.){ int bit = (5 - int(ly*6.))*5 + int(lx_*5.); letter = ((word(li) >> (29 - bit)) & 1) == 1; } if(letter) seat = vec3(1.0, .97, .90);
    vec2 q = P/cs, m = floor(q); float row = bars(x/cs.x, px/cs.x); vec3 floor_ = mix(${lin('#7d739c')}, seat, .55); vec3 empty_ = mix(floor_, seat, smoothstep(.42, .34, abs(fract(q.y) - .5))*step(.25, fract(q.x))); // empty seats
    float lod = max(log2(g/.026), 0.), a = floor(lod), t = smoothstep(.2, .8, lod - a); vec2 q0 = floor(P/(cs*exp2(a))), q1 = floor(P/(cs*exp2(a + 1.))); float n0 = hash21(q0), n1 = hash21(q1 + 7.), wave = pow(max(sin(y*.30 - T*4.2), 0.), 6.); vec3 grain = mix(mix(seat, coat(n0*.98), .42), mix(seat, coat(n1*.98), .42), t); grain = mix(mix(grain, seat, .35 + .25*smoothstep(1., 4., lod)), seat, letter ? .55 : 0.)*(.92 + .5*wave);
    c = mix(empty_, grain, near ? .25 : 1.); WAVE = wave; SEAT = seat; seatK = letter ? .55 : 0.;
    float st = clamp((.16 - as)/g + .5, 0., 1.); c = mix(c, ${lin('#e9dcec')}*mix(.80, 1.08, bars(d/.11, px/.11)), st); // steps
    { float dy = abs(y - A - (floor((y - A)/6.2) + .5)*6.2), dx = abs(d - 5.6); float mouth = clamp((.62 - max(dx, dy*1.6))/g + .5, 0., 1.), rim = clamp((.72 - max(dx, dy*1.6))/g + .5, 0., 1.); c = mix(c, ${lin('#f4e6ea')}, rim); c = mix(c, mix(${lin('#2c2146')}, ${lin('#ffb060')}, smoothstep(.6, -.6, y - A - (floor((y - A)/6.2) + .5)*6.2)*.55), mouth); if(rim > .5) kind = 7.; } // the door to the snacks
    if(d < .62){ float ad = floor(y/2.4), h1 = hash11(ad + 3.); vec3 a1 = coat(h1), a2 = h1 < .22 ? ${lin('#e2503f')} : vec3(1.03); float u = fract(y/2.4); c = mix(walk*1.1, mix(a1, a2, step(.5, noise(vec2(y*3.3, 7.)))*rect_(vec2((u - .5)*2.4, abs(d - .48) - 0.), vec2(.95, .045))), clamp((.105 - abs(d - .48))/g + .5, 0., 1.)); kind = 6.; }
    else if(st < .5 && kind != 7.) kind = 20.; else kind = 7.; }`,
  // a roof: gravel, and in every field something that has to be somewhere
  roof: `{ vec2 S = vec2(2.9, 2.6), N = floor(P/S + vec2(.5, 0.)), C = (N + vec2(0., .5))*S, q = P - C, s = S*.5 - abs(q); float h = hash21(N + 3.); c = mix(${lin('#9a8fb0')}, ${lin('#b7a8c0')}, noise(P*7.))*(.94 + .1*noise(P*2.)); c = mix(c, ${lin('#7f7498')}, ln(min(s.x, s.y), .03, G)*.8);
    if(h < .26){ vec2 a = q/vec2(.42, .30), m = floor(a), o = (.5 - abs(fract(a) - .5))*vec2(.42, .30); c = mix(c, mix(mix(${lin('#2c3f86')}, ${lin('#5f8fd0')}, .35*hash21(m)), vec3(.9), max(ln(o.x, .014, G), ln(o.y, .014, G))), rect_(q, vec2(1.05, .9))); }
    else if(h < .44) c = mix(c, lot(7., q, S*.5, h, lawn, walk), rect_(q, vec2(1.15, .93)));
    else if(h < .56){ float r = length(q); c = mix(c, ${lin('#5a5480')}, clamp((1.12 - r)/G + .5, 0., 1.)); c = mix(c, vec3(1.05), ln(r - 1., .04, G)); c = mix(c, ${lin('#ffd23f')}, max(rect_(vec2(abs(q.x) - .3, q.y), vec2(.07, .5)), rect_(q, vec2(.3, .07)))); }
    else if(h < .66){ float r = rect_(q, vec2(.95, .7)); c = mix(c, vec3(1.), rect_(q, vec2(1.05, .8))); c = mix(c, ${lin('#4fc0dc')}*(.9 + .3*step(.6, noise(q*9. + T*.5))), r); }
    kind = 0.; }`,
  // where the road ends in the air: cracks, two rows of barriers, police, and behind them everybody who wants to see it
  broken: `{ float z = ARG > 0. ? B - y : y - A; c = road; float cr = min(abs(noise(P*1.7 + 5.) - .5), abs(noise(P*4.3) - .5)*1.4); c = mix(c, base*.25, smoothstep(.045 + G*.8, .012, cr)*smoothstep(2.6, .2, z)); c = mix(c, mix(vec3(1.05), ${lin('#ff5a3a')}, bars((x + y)/.5, G/.5)), clamp((.34 - z)/G + .5, 0., 1.)); c = mix(c, ${lin('#ffc83d')}, ln(z - 4.1, .05, G)); kind = 0.; }`,
};
/** What stands up where: code for the loop in `paint`, which goes up the line of sight in four steps (i, v = the place on the ground below it) and may put one thing of each sort there. */
const STANDS: Partial<Record<What, string>> = {
  cross: `{ float nl = floor((B - A - .64)/.32), l = floor((v.y - A - .32)/.32); if(l >= 0. && l < nl){ float s = l < nl*.5 ? 1. : -1., r0 = hash11(l*7. + A), sp = s*(.9 + 1.1*r0), C = .95 + .6*r0, m = floor((v.x - sp*T)/C); vec2 r = hash22(vec2(m, l + A)); bool bus = C > 1.3 && r.y > .75; co = vec2((m + .5)*C + sp*T, A + .32 + (l + .5)*.32); cr = r.x < .74 && abs(co.x) < EDGE - 1.15; cd = vec2(s, 0.); cs = vec4(bus ? vec3(1.08, .105, .27) : vec3(.40, .078, .078), hop(jolt, r.y)); cp = bus ? livery(fract(r.y*7.)) : coat(fract(r.y*7.3)); } }`,
  circus: `{ vec2 m = vec2(0., (A + B)*.5), w = v - m; float R0 = (B - A)*.5 - 2., r = length(w), l = floor((r - R0 - .08)/.32); if(l >= 0. && l < 4.){ float rc = R0 + .08 + (l + .5)*.32, n1 = floor(6.2832*rc/1.05), da = 6.2832/n1, sp = (.75 + .3*l)/rc, j_ = floor((atan(w.y, w.x) - sp*T)/da), a = (j_ + .5)*da + sp*T; vec2 h = hash22(vec2(mod(j_, n1), l + 3.)), dr = vec2(cos(a), sin(a)); bool bus = l > 2.5 && h.y > .7; cr = h.x < .72; co = m + dr*rc; cd = vec2(-dr.y, dr.x); cs = vec4(bus ? vec3(1., .105, .27) : vec3(.40, .078, .078), hop(jolt, h.y)); cp = bus ? livery(fract(h.y*7.)) : coat(fract(h.y*7.3)); } }`,
  quarter: `if(abs(v.x) < EDGE - 1.1){ vec2 h_ = vec2(1.05, GY*.5 - .33), N, C; float L = plot(v, N, C), id = hash21(N + A); vec2 w = v - C;
      if(abs(w.x) > 1.05 && abs(w.y) < h_.y - .2){ float sd = sign(w.x), m = floor(w.y/.47), r = hash21(vec2(m + sd*9., id*50.)); cr = r < .72; co = C + vec2(sd*1.14, (m + .5)*.47); cd = vec2(0., sd); cs = vec4(.39, .075, .078, hop(jolt, r)); cp = coat(fract(r*17.3)); cl = vec2(step(r, .1), 0.); } // parked
      else if(abs(w.y) > h_.y && abs(w.x) < 1.2){ float sd = sign(w.y), l = step(.165, abs(w.y) - h_.y), sp = l*sd*(.35 + .3*id), C1 = l > .5 ? 1.25 : .47, m = floor((v.x - sp*T)/C1), r = hash21(vec2(m, floor(v.y/GY)*2. + sd + l*40.)); co = vec2((m + .5)*C1 + sp*T, C.y + sd*(h_.y + (l > .5 ? .245 : .09))); cr = r < (l > .5 ? .35 : .6) && abs(co.x) < EDGE - 1.2; cd = vec2(l > .5 ? sd : 1., 0.); cs = vec4(.39, .075, .078, hop(jolt, r)); cp = coat(fract(r*17.3)); cl = vec2(l, 0.); }
      else { h_ -= .1; ${GROWN} } }`,
  roof: `{ vec2 S_ = vec2(2.9, 2.6), N = floor(v/S_ + vec2(.5, 0.)), C = (N + vec2(0., .5))*S_, h_ = S_*.5 - .3; float id = hash21(N + 3.), L = 7.; if(id > .84){ float z = -.7 + float(i)*.45, u = floor((P.x + K.x*.22)/.17), r = hash21(vec2(u, float(i) + id*9.)); bx = b2 = true; b2 = r < .8 && abs((u + .5)*.17 - C.x) < .9; xo = C + vec2(0., z); xh = vec2(.95, .008); xz = vec2(.27, .29); xp = vec3(.9); yo = vec2((u + .5)*.17, C.y + z); yh = vec2(.065, .012); yz = vec2(.15, .27); yp = coat(fract(r*5.)); } // washing
      else if(id > .66){ bx = b2 = dk = true; xo = C + vec2(-.4, .3); xh = vec2(.45, .35); xz = vec2(0., .18); xp = ${lin('#cfc4d8')}; yo = C + vec2(.55, -.4); yh = vec2(.2); yz = vec2(0., .4); yp = ${lin('#c98a5a')}; so = xo; sa = ${lin('#8d82a4')}; sb = ${lin('#5a4a6a')}; } else if(id > .26 && id < .44){ ${GROWN} } }`,
  broken: `{ float dr = ARG > 0. ? 1. : -1., Z = ARG > 0. ? B : A, u = floor(v.x/1.3), r = hash11(u + 4.); bx = true; xo = vec2(0., Z - dr*(i < 2 ? .75 : 2.)); xh = vec2(EDGE - 1.2, .03); xz = vec2(.03, .13); xp = ${lin('#ff5a3a')}; xs = .4;
      co = vec2((u + .5)*1.3, Z - dr*3.); if(abs(co.x) < EDGE - 1.3){ cr = b2 = true; cd = vec2(r < .5 ? 1. : -1., .18); cs = vec4(.42, .085, .078, 0.); cp = r < .5 ? vec3(1.) : ${lin('#3f78c8')}; yo = co; yh = vec2(.05); yz = vec2(.13, .16); yp = ${lin('#4a8fff')}; ye = yp*2.*FILM; if(i == 0) e_ += ${lin('#4a8fff')}*FILM*1.6*smoothstep(.64, .0, length(P - co))*(.35 + .65*step(.5, fract(T*2. + r))); } }`,
  quay: `{ float dr = ARG > 0. ? 1. : -1., Z = ARG > 0. ? B : A; if((Z - v.y)*dr < 2.1){ bx = b2 = true; xo = vec2(0., Z - dr*1.05); xh = vec2(EDGE - 1.2, .04); xz = vec2(.05, .16); xp = ${lin('#ff5a3a')}; xs = .5; yo = vec2((v.x < 0. ? -1. : 1.)*(i < 2 ? .925 : 1.375), Z - dr*1.7); yh = vec2(.14, .10); yz = vec2(0., .18); yp = ${lin('#e2503f')}; } }`,
  toll: `{ float M = (A + B)*.5, u = floor(abs(v.x)/.4); bx = true; b2 = u < 16.; yo = vec2((.4 + u*.4)*(v.x < 0. ? -1. : 1.), M); yh = vec2(.045, .34); yz = vec2(0., .24); yp = ${lin('#fff4e8')}; ye = ${lin('#ffc27a')}*.4*FILM; xo = vec2(0., M); xh = vec2(6.6, .24); xz = vec2(.30, .37); xp = ${lin('#e2503f')}; xs = .8; }`,
  gate: `{ float M = B - 2., u = floor(v.x/1.24 + .5); bx = true; b2 = abs(u) > .5 && abs(u) < 6.; yo = vec2(u*1.24, M); yh = vec2(.34, .30); yz = vec2(0., .34); yp = u*.5 == floor(u*.5) ? ${lin('#ffd23f')} : ${lin('#35b6c0')}; ye = yp*.25*FILM; xo = vec2(0., M); xh = vec2(7.4, .10); xz = vec2(.36, .46); xp = ${lin('#e2485a')}; xs = .62; }`,
  terminus: `{ float dr = ARG > 0. ? 1. : -1., Z = ARG > 0. ? B : A, M = (A + B)*.5; if(Lk.z == 3. && abs(v.y - Z) < .7){ b2 = true; yo = vec2(Lk.x, Z - dr*.35); yh = vec2(.13, .10); yz = vec2(0., .19); yp = ${lin('#e2503f')}; ye = ${lin('#ff4a3a')}*.5*FILM; } if(Lk.z == 18. && Lk.y > .2 && abs(v.x) < EDGE - 1.3){ bx = true; xo = vec2(Lk.x, M); xh = vec2(.13, (B - A)*.5 - 2.); xz = vec2(.36, .40); xp = ${lin('#d9705a')}; xq = xp*1.3; xs = -.6; } }`,
  deck: `{ float sd = v.x < 0. ? -1. : 1.; bx = b2 = true; xo = vec2(sd*(EDGE - 1.6), (floor(v.y/2.2) + .5)*2.2); xh = vec2(.03); xz = vec2(0., .18); xp = ${lin('#5a4a6a')}; yo = xo + vec2(sd*.03, 0.); yh = vec2(.10, .035); yz = vec2(.18, .24); yp = ${lin('#ffc83d')}; }`,
  hall: `{ float u = floor((abs(v.x) - 2.)/.8); if(u >= 0. && u < 6.){ b2 = true; yo = vec2((v.x < 0. ? -1. : 1.)*(2.4 + u*.8), (A + B)*.5); yh = vec2(.26, .16); yz = vec2(0., .22); yp = u*.5 == floor(u*.5) ? ${lin('#35b6c0')} : ${lin('#ffd23f')}; ye = yp*.2*FILM; } }`,
};
/** The people in the stand sit in rows, jump when somebody runs past, and leave their seats where a paw comes down. */
const SITTING = `if(kind == 20.){ vec2 q = quake(wpos)*FILM; if(q.y < .60){ vec2 cs = vec2(.105, .078); float j = max(hop(q, .5), .12*WAVE); for(int i = 0; i < 2; i++){ float z = i == 0 ? .05 : .12; vec2 v = P + K*(z + j), m = floor(v/cs), o = (fract(v/cs) - .5)*cs, r = hash22(m); if(r.x < .90 && length(o*vec2(1., .9)) < (i == 0 ? .034 : .020) + G*.35){ TOP = z; TC = i == 0 ? mix(coat(r.y), SEAT, max(.30, seatK*1.5))*(1. + .4*WAVE) : r.y < .3 ? ${lin('#ffd0a8')} : r.y < .6 ? ${lin('#a06a4a')} : ${lin('#4a3040')}; TE = vec3(0.); } } e_ += vec3(2.)*step(.9992, hash21(floor(P/cs) + floor(T*3.)))*FILM; } }`;

/** Paint for the kinds of strips that are neither road nor lawn. */
const FLOORS: Partial<Record<keyof typeof KIND, string>> = {
  tiles: `c = mix(${lin('#d8c0c4')}, ${lin('#a88fb4')}, mod(floor(x/.36) + floor(y/.36), 2.)*(1. - smoothstep(.08, .25, G)) + .5*smoothstep(.08, .25, G)); c = mix(c, ${lin('#ffd23f')}, ln(S.y - abs(lx) - .05, .022, px)*(PL == ${no('halt')} || PL == ${no('terminus')} ? 1. : 0.));`,
  waves: `c = mix(${lin('#fff4e8')}, ${lin('#5f7fc0')}, mix(step(.5, fract(y/1.1 + .22*sin(x*5.2))), .5, smoothstep(.25, .6, py)));`,
  sand: `c = x*ARG > 0. ? ${lin('#f2d9a4')}*(.92 + .16*noise(uv*vec2(8., 5.))) : mix(${lin('#e6cfc4')}, ${lin('#c79fae')}, bars(y/.5, py/.5)); if(x*ARG > 0.) c = mix(c, mix(${lin('#4fc0dc')}, vec3(1.1), step(.62, noise(vec2(y*2., d*5. - T*.6)))), smoothstep(6.9 + .25*sin(y*1.3 + T*.4), 7.1 + .25*sin(y*1.3 + T*.4), d));`,
  cycle: `c = ${lin('#d96a5a')}*grit; c = mix(c, vec3(1.05), ln(lx, .012, px)*mix(step(.4, fract(y/.5)), .5, smoothstep(.1, .3, py)));`,
  lawn: `c = lawn*mix(.90, 1.12, bars(y/1.6, py/1.6)); c = mix(c, vec3(1.05), ln(length(vec2(lx, (fract(y/6.2) - .5)*6.2)) - S.y*.7, .02, G)*step(${no('track')}, PL + .1));`,
  run: `c = ${lin('#d9523f')}*(.92 + .14*noise(uv*vec2(11., 3.))); c = mix(c, vec3(1.08), ln(S.y - abs(lx), .010, px)*.95); { float z = fract(y/7.) *7.; c = mix(c, vec3(1.08), max(ln(z - .3, .03, py), step(z, 1.)*step(.6, z)*step(abs(lx), .045)*(1. - smoothstep(.03, .08, px)))); }`,
  planks: `{ float b = floor(y/.16), h = hash21(vec2(b, floor(x/1.9 + hash11(b)))); vec3 m = ${lin('#c99a74')}; c = mix(m*(.80 + .36*h), m*.98, smoothstep(.04, .14, py)); c *= 1. - .5*ln((.5 - abs(fract(y/.16) - .5))*.16, .012, py)*(1. - smoothstep(.05, .14, py)); c = mix(c, m*.75, ln(abs(fract(y/4.8) - .5)*4.8 - 2.32, .05, py)); }`,
  cafe: `c = mix(${lin('#e8c9b8')}, ${lin('#cf9fa4')}, bars((x + y)/.5, G/.5));`,
  stall: `c = ${lin('#c9a8a4')}; if(far > 0.) c = mix(c, mix(mix(coat(hash21(vec2(floor(y/.62), own))), vec3(.40, .34, .36), smoothstep(.2, .6, py)), ${lin('#fff4e8')}, .45), far);`,
  cargo: `{ float r = hash21(vec2(floor(y/1.16), own)); c = mix(road*.8, mix(r < .3 ? ${lin('#e8553c')} : r < .5 ? ${lin('#3fa7a0')} : r < .7 ? ${lin('#ffc24d')} : ${lin('#5f7fd0')}, vec3(.40, .34, .36), smoothstep(.4, 1.1, py)), far*.75); }`,
  coach: `c = mix(road, vec3(1.), ln((.5 - abs(fract(y/.36) - .5))*.36, .010, py)*.7); c = mix(c, mix(road, mix(livery(hash11(floor(y/.36))), vec3(.40, .34, .36), smoothstep(.12, .36, py)), .5), far);`,
};

const OVER: Partial<Record<What, string>> = {
  // what the gardeners have made of last night: flower beds
  park: `if(kind == 12. && d < .8){ float D = paw(vec2(x, (fract(y/7. + .5) - .5)*7.)); c = mix(c, ${lin('#7a5a4a')}, clamp((.05 - D)/G + .5, 0., 1.)); c = mix(c, mix(${lin('#ff7aa8')}, ${lin('#ffd76a')}, step(.68, hash21(floor(uv/.07)))*(1. - smoothstep(.02, .07, G)) + .32*smoothstep(.02, .07, G)), clamp(-D/G + .5, 0., 1.)); }`,
  quay: `{ float z = ARG > 0. ? B - y : y - A; c = mix(c, ${lin('#ffc83d')}, ln(abs(d - 5.3), .04, px)); c = mix(c, mix(${lin('#ffd23f')}, ${lin('#3a2342')}, bars((x + y)/.9, G/.9)), clamp((.8 - z)/G + .5, 0., 1.)); if(z < 1.8) kind = 0.; }`,
  toll: `{ float z = abs(y - (A + B)*.5); c = mix(c, vec3(1.05), ln(z - 2.6, .06, py)); }`,
  gate: `{ float z = B - y; c = mix(c, ${lin('#e2485a')}, rect_(vec2(d, z - 3.), vec2(1.2, 9.))); c = mix(c, vec3(1.05), ln(z - .5, .10, py)); c = mix(c, ${lin('#ffd23f')}, ln((.5 - abs(fract(x/.62) - .5))*.62, .02, px)*step(1.6, z)); }`,
  press: `{ c = mix(c, ${lin('#3f3a63')}, kind < .5 ? .6 : 0.); for(int i = 0; i < 3; i++){ float n1 = float(i); c = mix(c, i == 1 ? ${lin('#ff9a3c')} : i == 2 ? ${lin('#35d6d0')} : ${lin('#1c1730')}, ln(x - 3.*sin(y*(.32 + .13*n1) + n1*2.1) - 1.2*n1 + 1., .035, px)); } c = mix(c, vec3(1.), ln(max(abs(d - 5.6) - .5, abs(fract(y/2.2) - .5)*2.2 - .8), .02, G)); }`,
  terminus: `{ float z = ARG > 0. ? B - y : y - A; if(z < .6){ c = tilesC; kind = 6.; } }`,
  hall: `{ float r = length(vec2(x, y - (A + B)*.5)); c = mix(c, ${lin('#c8344a')}, rect_(vec2(x, 0.), vec2(1.1, 9.))); c = mix(c, vec3(1.05), clamp((1.5 - r)/G + .5, 0., 1.)); c = mix(c, ${lin('#3a2342')}, max(ln(r - 1.35, .05, G), max(rect_(vec2(x, y - (A + B)*.5 - .4), vec2(.05, .42)), rect_(vec2(x - .3, y - (A + B)*.5), vec2(.32, .06))))); }`,
  deck: `{ float s1 = fract(y/5.) - .5; float r = abs(s1*5. - (2.6 - d)*.55); c = mix(c, ${lin('#fff4e8')}, clamp((.34 - abs(s1*5. + d*.55))/G + .5, 0., 1.)*step(d, 2.6)); c = mix(c, ${lin('#d9523f')}, ln(d - 3.4, .10, px)); }`,
  studio: `{ c = ${lin('#8f8a98')}*(.90 + .16*noise(uv*vec2(1.3, .7))); vec2 q = (fract(uv/vec2(3.4, 4.2)) - .5)*vec2(3.4, 4.2); float h = hash21(floor(uv/vec2(3.4, 4.2))); c = mix(c, h < .5 ? ${lin('#ffd23f')} : ${lin('#ff5a7a')}, max(rect_(q, vec2(.45, .05)), rect_(q, vec2(.05, .45)))*step(h, .8)); for(int i = 0; i < 2; i++) c = mix(c, i == 0 ? ${lin('#241c34')} : ${lin('#ff9a3c')}, ln(x - 4.*sin(y*(.21 + .1*float(i)) + float(i)*2.), .06, px)); c = mix(c, vec3(1.), ln(d - 5.6, .05, px)*step(.5, fract(y/.9))); kind = 0.; }`,
};
function pars(L: Stretch[], used: Set<What>): string {
  const Q = L.filter((p) => p.what === 'quarter'), auto = (c: string, i: number, j: number): number => (/[1-7]/.test(c) ? +c : c === '.' ? 1 + ((i * 3 + j * 5) % 7) : 0), S = L.filter((p) => p.what === 'seats'), l = (h: Hex): number => +lin(h).slice(5).split(',')[0], open: What[] = ['avenue', 'park', 'span', 'line', 'pier', 'mast', 'halt', 'forecourt', 'terrace', 'roof', 'deck', 'studio'];
  const from = (p: Stretch): number => (open.includes(p.what) && p.from === 0 ? -9 : 0), end = (p: Stretch): number => p.to - p.from + (open.includes(p.what) && p.last ? 9 : 0), table = (n: string, f4: (p: Stretch) => number[]): string => `const vec4 ${n}[${L.length}] = vec4[${L.length}](${L.map((p) => `vec4(${f4(p).map(f).join(', ')})`).join(', ')});`;
  return `${GIANTS}${TOOLS}
const float BLOCK = 12.4; float EDGE, PL, A, B, ARG, SEC, Y0, GY, OD, NC, WN, WAVE, seatK; vec3 SEAT;
${table('PT', (p) => [ID.indexOf(p.what), from(p), end(p), p.arg ?? 0])}
${table('PU', (p) => (p.what === 'quarter' ? [p.edge, Q.indexOf(p) + 10 * Math.floor(p.rows![0].length / 2), p.at! - p.from, (p.step ?? 3.4) + (p.rows![0].length % 2 ? 100 : 0)] : [p.edge, S.indexOf(p), p.word?.length ?? 1, 0]))}
/** Which stretch this is: its tint says so, uv.y begins at 0 on each of them. */
void where(float tint){ int i = ${L.map((p, i) => (i < L.length - 1 ? `tint > ${((l(p.tint) + l(L[i + 1].tint)) / 2).toFixed(5)} ? ${i} : ` : `${i}`)).join('')}; vec4 a = PT[i], b = PU[i]; PL = a.x; A = a.y; B = a.z; ARG = a.w; EDGE = b.x; SEC = mod(b.y, 10.); NC = floor(b.y/10.); Y0 = b.z; WN = b.z; OD = step(50., b.w)*.5; GY = mod(b.w, 100.); }
/** Middle of the lane (or strip) that x lies in, its half width, what it is, and a number of its own (negative on the left: there they come towards one). */
vec4 strip(float x){ float d = abs(x), s = x < 0. ? -1. : 1.; vec4 r = vec4(0., 9., 1., 1.); ${[...used].filter((w) => STRIPS[w]).map((w) => `if(PL == ${no(w)}) r = ${strips(STRIPS[w]!)};`).join('\n  else ')}
  float i = clamp(floor((d - r.x)/r.y), 0., r.z - 1.), k = floor(r.w/64.); return vec4(s*(r.x + (i + .5)*r.y), r.y*.5, k, s*(r.w - k*64. + i)); }
${Q.length ? `/** Which block of a neighbourhood p lies in: N = its number, C = its middle; returns what is on it (see \`lot\`). */
float plot(vec2 p, out vec2 N, out vec2 C){ N = vec2(floor(p.x/2.5 + OD), floor((p.y - Y0)/GY + .5)); C = vec2((N.x + .5 - OD)*2.5, Y0 + N.y*GY); int i = int(N.x + NC), j = int(N.y), n = NC > 2.5 ? 6 : 5, r = -1; if(i < 0 || i >= n || j < 0) return hash21(N + A) < .6 ? 1. : 3.;
  ${Q.map((p, s) => `if(SEC == ${f(s)}){ ${p.rows!.map((row, j) => `${j ? 'else ' : ''}if(j == ${j}) r = ${[...row].reduce((a, c, i) => a + auto(c, i, j) * 8 ** i, 0)};`).join(' ')} }`).join('\n  ')} return r < 0 ? 1. : float((r >> (i*3)) & 7); }` : ''}
${used.has('seats') ? `int word(float i){ int k = int(i); ${S.map((p, s) => `if(SEC == ${f(s)}) return ${[...p.word!].map((c, i, a) => (i < a.length - 1 ? `k == ${i} ? ${glyph(c)} : ` : `${glyph(c)}`)).join('')};`).join(' ')} return 0; }` : ''}
/** Distance to the edge of a paw print of life size that points along the road. */
float paw(vec2 q){ float t = length((q + vec2(0., .16))*vec2(1., 1.25)) - .34; const vec4 a = vec4(-.4362, -.1594, .1594, .4362), b = vec4(.3382, .4812, .4812, .3382); vec4 u = (q.x - a)*1.2, v = q.y - b, w = u*u + v*v; return min(t, sqrt(min(min(w.x, w.y), min(w.z, w.w))) - .15); }
/** The prints of last night, where there is a street: distance to the edge of the nearest one, 9 where nobody has been. */
float dent(vec2 p){ float n = floor(p.y/3.6), sd = mod(n, 2.)*2. - 1.; if(PL > 3.5 || p.y < A + 3. || p.y > B - 3. || hash11(floor(p.y/28.8) + 2.) > .42) return 9.; vec2 q = vec2(p.x - sd*(2.9 + .6*sin(n)), (fract(p.y/3.6) - .5)*3.6); return paw(q); }
`;
}

function paint(used: Set<What>): string {
  const kinds = new Set([...used].flatMap((w) => (STRIPS[w] ?? []).map((s) => s[1]))), has = (...k: (keyof typeof KIND)[]): boolean => k.some((x) => kinds.has(x)), sp = (w: What, T: Partial<Record<What, string>>): string => (T[w] ? `if(PL == ${no(w)}) ${T[w]!.startsWith('{') ? T[w] : `{ ${T[w]} }`}` : ''), all = (T: Partial<Record<What, string>>): string => [...used].map((w) => sp(w, T)).filter(Boolean).join('\n  else ');
  const town = used.has('avenue') || used.has('park');
  return `
  float x = uv.x, y = uv.y, d = abs(x), px = fwidth(x) + 1e-4, py = fwidth(y) + 1e-4; FILM = 1. - uWear.x; T = uWear.x > .5 ? 40. : time; G = max(px, py);
  where(vTint.r); vec3 base = ${lin(ROAD)};
  // the way one looks at the road, in its own directions: K = how far the line of sight moves along it per unit of height
  vec3 da = dFdx(wpos), db = dFdy(wpos); vec2 ua = dFdx(uv), ub = dFdy(uv); vec3 r1 = cross(db, n), r2 = cross(n, da); float det = dot(da, r1); det = abs(det) < 1e-12 ? 1e-12 : det; vec3 U = (r1*ua.x + r2*ub.x)/det, W = (r1*ua.y + r2*ub.y)/det, eye = normalize(cameraPosition - wpos);
  K = vec2(dot(eye, U), dot(eye, W))/max(dot(eye, n), .03); K *= min(1., 4.5/max(length(K), 1e-3)); P = uv; SN = normalize(vec2(dot(uSunDir, U), dot(uSunDir, W)) + 1e-4); TOP = -1.; SH = 0.; TC = vec3(0.); TE = vec3(0.);
  float far = smoothstep(.042, .13, max(py, px*3.)); bool near = far < 1. && d < EDGE + .6; vec4 S = PL < 20.5 ? strip(x) : vec4(x, .1, 0., 0.); float kind = d > EDGE - .92 ? 6. : S.z, lx = x - S.x, own = abs(S.w), side = S.w < 0. ? -1. : 1., grit = .94 + .12*noise(uv*vec2(9., 5.)) - .06*step(.6, noise(uv*vec2(1.3, .5) + 7.)), wayOn = PL < 4.5 ? 1. : 0.;
  vec3 road = base*grit, walk = ${lin(WALK)}*(.93 + .14*hash21(floor(uv/vec2(.11, .16)))*(1. - smoothstep(.02, .06, py))), lawn = ${lin(LAWN)}*(.82 + .36*noise(uv*vec2(7., 6.))), c = road, e_ = vec3(0.); vec2 jolt = near ? quake(wpos)*FILM : vec2(0.);
  ${used.has('terminus') ? `vec3 tilesC = ${lin('#c0a7bc')};` : ''}
  float yardL = 0.; bool out_ = PL < 3.5 && (ARG == 3. || ARG == 1. && side < 0. || ARG == 2. && side > 0.), stuck = PL < 3.5 && (ARG == 1. && side > 0. || ARG == 2. && side < 0.); float lane = PL < 20.5 ? step(.5, kind)*step(kind, 1.5) : 0.;
  if(PL < 20.5){
    ${has('lanes') ? `if(lane > .5){ c *= 1. - .10*smoothstep(.10, .02, abs(abs(lx) - .055)); float edge_ = S.y - abs(lx); c = mix(c, ${lin(LINE)}, ln(edge_, .011, px)*.85*mix(step(.45, fract(y/.62)), .5, smoothstep(.10, .3, py))); }` : ''}
    ${has('trams') ? `if(kind == 2.){ c = lawn; float t = abs(abs(lx) - .066); c = mix(c, ${lin('#5a5470')}, smoothstep(.10 + px, .09, abs(lx))*.55); c = mix(c, vec3(.95, .92, 1.), ln(t, .009, px)); }` : ''}
    ${has('rails') ? `if(kind == 3.){ c = ${lin('#8b7d9a')}*(.85 + .3*hash21(floor(uv*24.))*(1. - smoothstep(.01, .05, py))); c = mix(c, ${lin('#5b4a58')}, step(abs(lx), .12)*step(.5, fract(y/.075))*(1. - smoothstep(.02, .05, py))*.8); c = mix(c, vec3(1.0, .97, 1.05), ln(abs(lx) - .066, .010, px)); }` : ''}
    ${has('row') ? `if(kind == 4.){ c = road*.92; c = mix(c, vec3(1.), ln((.5 - abs(fract(y/.24) - .5))*.24, .008, py)*.7*(1. - far)); c = mix(c, mix(road, mix(coat(hash21(floor(vec2(y/.5, own)))), vec3(.40, .34, .36), smoothstep(.16, .5, py)), .4), far); }` : ''}
    ${has('trees') ? `if(kind == 5.) c = mix(walk, lawn, smoothstep(.02, .0, abs(lx) - S.y + .10)*step(.10, abs(fract(y/3.1) - .5)));` : ''}
    ${(Object.keys(FLOORS) as (keyof typeof KIND)[]).filter((k) => has(k)).map((k) => `if(kind == ${f(KIND[k])}){ ${FLOORS[k]} }`).join('\n    ')}
    if(kind == 6.) c = walk; if(kind == 7.) c = mix(walk, vec3(1.), .25);
    if(kind >= 5. && kind < 7.5 || kind == 2. || kind == 12.) c = mix(c, ${lin('#8d7f9e')}, ln(S.y - abs(lx), .016, px)*step(d, EDGE - 1.)*step(.05, d)*.8); // kerbstones, and the shadow below them
  }
  ${town ? `if(PL < 1.5){ // a street crosses, with zebra stripes as wide as a paw's hair; none of them close to the end of the avenue
    float z = abs(mod(y + BLOCK*.5, BLOCK) - BLOCK*.5), on = step(A + 5., y)*step(y, B - 5.), near_ = (1. - smoothstep(.10, .5, py))*on, in_ = smoothstep(.62 + py, .62, z)*step(d, EDGE - .5); if(d < EDGE - .92) c = mix(c, road, in_*near_*step(1.5, kind)); c = mix(c, ${lin(LINE)}, ln(z - .62, .012, py)*lane*.7*near_);
    float zebra = step(.66, z)*step(z, .92); c = mix(c, mix(road, vec3(1.05), mix(step(.5, fract(x/.088)), .5, smoothstep(.02, .05, px))), zebra*near_*step(d, EDGE - .92)*(lane + step(1.5, kind)*step(kind, 2.5))*.9);
    // at both ends the lanes in the middle go down into a tunnel, under whatever comes next; the outer ones turn off
    float in2 = PL < .5 ? step(.42, d)*step(d, 1.92) : step(2.02, d)*step(d, 3.22), m = PL < .5 ? abs(d - 1.17) : abs(d - 2.62), w2 = PL < .5 ? .75 : .6, zz = min(y - A, B - y); if(in2 > .5 && zz < 1.1){ c = mix(lawn, vec3(1.05), ln(zz - 1.02, .08, py)); kind = 12.; lane = 0.; } else if(in2 > .5 && zz < 4.4) c *= mix(.16, 1., smoothstep(1.1, 4.4, zz)); c = mix(c, vec3(1.), ln(m - w2, .035, px)*step(zz, 4.4)); e_ += ${lin('#ffb060')}*FILM*.9*in2*ln(zz - 1.28, .10, py); }` : ''}
  ${has('lanes') ? `// last night's prints: the asphalt has gone down in one piece, cracked all round, and the roadworks have put up what roadworks put up
  float D = dent(uv), g = G; if(D < 1.2 && d < EDGE - .9){ float slope = (dent(uv + SN*.05) - D)/.05; c = mix(c, road, smoothstep(.34, .28, D)); c *= mix(1., .58 + .10*noise(uv*9.), smoothstep(.02 + g, -.03, D)); c *= 1. + .65*slope*smoothstep(.10, .02, abs(D + .03));
    float cr = min(abs(noise(uv*3.1 + 5.) - .5), abs(noise(uv*7.3) - .5)*1.4); c = mix(c, base*.30, smoothstep(.030 + g*.8, .012, cr)*smoothstep(.75, .0, abs(D))*(1. - smoothstep(.05, .16, g)));
    for(int i = 0; i < 2; i++){ float hh = i == 0 ? .035 : .085; vec2 v = uv + K*hh; float b = dent(v); if(abs(b - .30) < .03 + g*.7) c = mix(c, step(.5, fract((v.x + v.y*.8)*5.5)) > .5 ? ${lin('#ff5a3a')} : vec3(1.05), (1. - smoothstep(.10, .3, g))*(i == 0 ? .7 : 1.)); } }` : ''}
  ${all(OVER) ? `${all(OVER)}` : ''}
  ${all(SPECIAL)}
  if(near){
    int steps = uWear.x > 9. ? 3 : 4; /* a number the compiler does not know: otherwise it writes the loop out four times, and needs half a minute for it */
    for(int i = 0; i < steps; i++){ float h = i == 0 ? .0 : i == 1 ? .08 : i == 2 ? .17 : .30; vec2 v = P + K*h; vec4 Lk = PL < 20.5 ? strip(v.x) : vec4(0.); float k = abs(v.x) > EDGE - .95 ? 0. : Lk.z; ${NOTHING}
      ${has('trees') ? `if(k == 5.){ float C = .46, n0 = Lk.w*7., m = floor(v.y/C); lo = vec2(Lk.x + (hash11(m*5.1 + n0) - .5)*.08, (m + .5)*C + (hash11(m*3.7 + n0) - .5)*.12); bl = !(PL < 1.5 && abs(mod(lo.y + BLOCK*.5, BLOCK) - BLOCK*.5) < 1.) && lo.y > A + .3 && lo.y < B - .3; lr = .10 + .055*hash11(m + n0); lz = lr + .12; lp = mix(${lin('#35685a')}, ${lin('#8a9a52')}, hash11(m*1.7 + n0)); }` : ''}
      ${has('coach') ? `if(k == 14.){ float m = floor(v.y/.36), r = hash21(vec2(m, Lk.w)); co = vec2(Lk.x, (m + .5)*.36); cr = r < .86 && co.y > A + .3 && co.y < B - .3; cd = vec2(Lk.x < 0. ? -1. : 1., 0.); cs = vec4(1.06, .115, .27, hop(jolt, r)); cp = livery(fract(r*7.7)); cl = vec2(step(r, .3), 0.); }` : ''}
      ${has('cargo') ? `if(k == 13.){ float m = floor(v.y/1.16), r = hash21(vec2(m, Lk.w)), r2 = fract(r*37.), r3 = fract(r*91.); xo = yo = vec2(Lk.x, (m + .5)*1.16); float z = ARG > 0. ? B - xo.y : xo.y - A; bx = z > 2.2 && r < .92; b2 = bx && r > .32; xh = yh = vec2(.118, .53); xz = vec2(0., .20); yz = vec2(.21, .41); xp = r2 < .25 ? ${lin('#e8553c')} : r2 < .5 ? ${lin('#3fa7a0')} : r2 < .75 ? ${lin('#ffc24d')} : ${lin('#fff0dc')}; yp = r3 < .3 ? ${lin('#5f7fd0')} : r3 < .55 ? ${lin('#e8553c')} : r3 < .8 ? ${lin('#d977a8')} : ${lin('#ffc24d')}; }` : ''}
      ${has('stall') ? `if(k == 8.){ float C = .62, m = floor(v.y/C); vec2 r = hash22(vec2(m, Lk.w)); xo = yo = vec2(Lk.x, (m + .5)*C); bx = b2 = xo.y > A + .4 && xo.y < B - .4; yh = vec2(Lk.y*.72, .20); yz = vec2(0., .085); yp = r.x < .5 ? ${lin('#8a6a5a')} : ${lin('#a9d3e2')}; xh = vec2(Lk.y*.95, .27); xz = vec2(.165, .20); xp = coat(.3 + r.y*.69); xs = -.13; xe = ${lin('#ffc27a')}*.10*FILM; }` : ''}
      ${has('sand', 'cafe') ? `if(k == 9. || k == 17.){ vec2 m = floor(v/.52), r = hash22(m + 3.); so = (m + .5)*.52 + (r - .5)*.12; dk = r.x < .60 && so.y > A + .4 && so.y < B - .4 && abs(so.x) < (k == 9. ? 6.7 : EDGE - 1.2) && abs(abs(so.x) - abs(Lk.x)) < Lk.y - .12; b2 = dk; yo = so + (k == 9. ? vec2(.24, .02) : vec2(0.)); yh = k == 9. ? vec2(.05, .12) : vec2(.07); yz = vec2(0., k == 9. ? .02 : .07); yp = k == 9. ? coat(fract(r.y*7.)) : vec3(1.); sa = coat(.5 + r.y*.49); sb = vec3(1.05); }` : ''}
      ${has('row') ? `if(k == 4.){ float m = floor(v.y/.24); vec2 r = hash22(vec2(m, Lk.w)); co = vec2(Lk.x, (m + .5)*.24); cr = r.x < .86 && co.y > A + .2 && co.y < B - .2; cd = vec2(Lk.x < 0. ? -1. : 1., 0.); cs = vec4(.38, .078, .078, hop(jolt, r.y)); cp = PL == ${no('press')} ? vec3(1.02) : coat(r.y); cl = vec2(0.); }` : ''}
      ${has('lanes', 'trams', 'rails') ? `if(k > .5 && k < 3.5){ // one car, bus, lorry or tram in each cell of a lane; a lane is quick, or a jam
        float s = Lk.w < 0. ? -1. : 1., n0 = abs(Lk.w)*7. + (s < 0. ? 131. : 0.), r0 = hash11(n0); bool st = PL < 3.5, gone = st && (ARG == 3. || ARG == 1. && s < 0. || ARG == 2. && s > 0.), wait_ = st && (ARG == 1. && s > 0. || ARG == 2. && s < 0.), jam = wait_ || r0 < .24, tiny = PL > 15.5, rest = PL > 4.5 && !tiny;
        float C = k == 2. ? 5.2 : k == 3. ? (tiny ? 7. : 9.) : wait_ ? .50 : jam ? .64 : 1.05 + 1.1*hash11(n0 + 3.), sp = wait_ || k == 3. && (rest || ARG != 0.) ? 0. : s*(k == 2. ? 1.6 : k == 3. ? (tiny ? .5 : 1.6) : jam ? .22 : 1.1 + 1.3*hash11(n0 + 9.)), m = floor((v.y - sp*T + r0*9.)/C); vec2 r = hash22(vec2(m, n0)); float r3 = hash21(vec2(n0, m*1.7));
        bool big = k < 2. && C > 1.5 && r3 > .72; cs = vec4(k == 2. ? vec3(2.5, .115, .30) : k == 3. ? vec3(tiny ? 1.7 : 7.6, .13, .34) : big ? vec3(1.08, .105, .27) : vec3(.36 + .08*r3, .078, .078), k < 3. ? hop(jolt, r3) : 0.); co = vec2(Lk.x + (k < 2. ? (r.y - .5)*.05 : 0.), (m + .5)*C + (r.y - .5)*max(C - cs.x - .1, 0.) + sp*T - r0*9.);
        cp = k == 2. ? (r.y < .5 ? ${lin('#f0c85a')} : ${lin('#e8a08a')}) : k == 3. ? (r.y < .4 ? ${lin('#b9b4c8')} : r.y < .7 ? ${lin('#5f8fc0')} : ${lin('#c85a4a')}) : big ? (r.y < .5 ? ${lin('#e2503f')} : ${lin('#ffc83d')}) : coat(fract(r3*1.37));
        float pad = ${town ? `k < 1.5 && (PL < .5 && abs(Lk.x) < 1.92 || PL == 1.) ? 1.2 : ` : ''}.2, lo_ = max(co.y - cs.x*.5, A + pad), up = min(co.y + cs.x*.5, B - pad - (k == 3. ? .4 : 0.)); co.y = (lo_ + up)*.5; cs.x = up - lo_; // whatever drives out of its stretch goes into the tunnel, or behind something
        cr = !(gone && k < 1.5) && r.x < (k > 1.5 ? .62 : wait_ ? .97 : jam ? .90 : .66) && cs.x > .16 ${has('lanes') ? '&& (k == 2. || dent(co) > .55)' : ''}; cd = vec2(0., s); cl = vec2(1., wait_ ? 1. : 0.);
        if(i == 0 && k < 2. && cr){ vec2 w = P - co; float a = w.y*s - cs.x*.5; e_ += ${lin('#ffe2a0')}*.55*FILM*smoothstep(.0, .06, a)*exp(-a*5.)*smoothstep(.13, .04, abs(w.x)); } }` : ''}
      ${all(STANDS)}
      ${MEET} }
    ${used.has('seats') ? `if(PL == ${no('seats')}) ${SITTING}` : ''}
    { // people. They walk, and where there is something to see they stand in crowds
      vec2 fc = vec2(.105, .13), fg = vec2(.11, hop(jolt, .4)); float dn = .16 + .40*smoothstep(.45, .7, noise(vec2(x*.7, y*.35))); bool on = false;
      if(PL < 20.5 || PL == ${no('cross')}){ on = (kind == 6. || kind == 10. || kind >= 16. || kind == 9.) && d < EDGE - .1; if(PL == ${no('gate')} || PL == ${no('hall')}) dn = .72; if(PL == ${no('halt')} || PL == ${no('terminus')} || PL == ${no('snacks')}) dn += .22; if(PL == ${no('deck')} || PL == ${no('studio')}) dn = .05; ${has('run') ? `if(kind == 15.){ on = true; fc = vec2(.16, .9); dn = .5; fg.x = 1.6; }` : ''} }
      ${used.has('circus') ? `else if(PL == ${no('circus')}){ on = kind == 6.; dn = .34; }` : ''} ${used.has('quarter') ? `else if(PL == ${no('quarter')}){ on = true; fc = vec2(.13, .17); dn = yardL > 1.5 && yardL < 5.5 && yardL != 3. ? .16 : yardL < .5 ? .03 : .07; fg.x = yardL > 4.5 && yardL < 5.5 ? .5 : .09; }` : ''} ${used.has('broken') ? `else if(PL == ${no('broken')}){ on = (ARG > 0. ? B - y : y - A) > 4.2; dn = .8; fg.x = .02; }` : ''} ${used.has('roof') ? `else if(PL == ${no('roof')}){ on = true; dn = .04; }` : ''}
      if(on) folk(fc, dn, fg.x, fg.y); }
  }
  c *= 1. - .52*SH*(1. - far); if(TOP > 0.){ c = mix(TC, c, far); e_ = mix(TE, e_, far); }
  ${has('lanes') ? `// ---- from here on a lane is a string of lights, whose beads grow with the distance
  if(far > 0. && lane > .5 && !out_){ float n0 = own*7. + (side < 0. ? 131. : 0.), r0 = hash11(n0), jam = stuck ? 1. : step(r0, .24), sp = stuck ? 0. : side*(jam > .5 ? .22 : 1.1 + 1.3*hash11(n0 + 9.)), lod = max(log2(py*4.5), 0.), a = floor(lod), t = smoothstep(.25, .75, lod - a), calm = 1. - .72*smoothstep(1.2, 3.2, lod), Y = y - sp*T, s0 = .9*exp2(a), s1 = s0*2.; float m0 = floor(Y/s0), m1 = floor(Y/s1), b0 = step(hash21(vec2(m0, own + side*50.)), .42 + .4*jam)*smoothstep(.5, .2, abs(fract(Y/s0) - .5)), b1 = step(hash21(vec2(m1, own + side*50.)), .42 + .4*jam)*smoothstep(.5, .2, abs(fract(Y/s1) - .5)), bead = mix(.34, mix(b0, b1, t), calm);
    float w = exp(-pow(lx/(S.y*.34 + px*.35), 2.)); vec3 cars = mix(c*.92, coat(hash21(vec2(m0, own)))*.8, .42*bead*w); c = mix(c, cars, far); e_ += (side*dot(eye, W) < 0. ? ${lin('#ff3a24')}*(stuck ? 1.5 : .95) : ${lin('#ffe2a8')}*.80)*w*bead*far*FILM; }` : ''}
  ${has('trees') ? `if(kind == 5.) c = mix(c, ${lin('#5f8f5c')}, .6*far);` : ''}
  ${used.has('cross') || used.has('circus') ? `if(PL == ${no('cross')} && kind != 6.) e_ += ${lin('#ffc080')}*.16*far*FILM;` : ''}
  // ---- street lamps: a string of them hangs over every kerb of a street, half a unit up, with a pool of light below
  if(wayOn > .5){ float gap = 1.1, X = PL < .5 ? 2.06 : PL < 1.5 ? 1.96 : PL < 2.5 ? 1.58 : 1.0, X2 = PL < .5 ? 4.72 : PL < 1.5 ? 3.28 : PL < 2.5 ? 6.3 : 6.7; for(int i = 0; i < 2; i++){ vec2 v = i == 0 ? P : P + K*.5; if(v.y < A + .5 || v.y > B - .5) continue; float xs = abs(abs(v.x) - X) < abs(abs(v.x) - X2) ? X : X2; vec2 o = vec2(abs(v.x) - xs, (fract(v.y/gap) - .5)*gap); float mel = smoothstep(.3, .9, py);
      if(i == 0) e_ += c*${lin('#ffc27a')}*mix(.95*exp(-dot(o, o)*13.), .22*exp(-o.x*o.x*13.), mel)*FILM; else { o.y *= max(dot(eye, n), .12)*1.2; float r = max(.026, px*1.1), dot_ = smoothstep(r*1.5, r*.5, length(vec2(o.x, o.y))); e_ += ${lin('#ffd890')}*mix(dot_*3., smoothstep(r*1.6, 0., abs(o.x))*.55, mel)*FILM*(1. - smoothstep(.10, .3, px)); } } }
  // the edge, so that the road can be read from the other side of town, whatever place it is
  float E = EDGE - d; c = mix(c, ${lin('#ff7a4a')}, smoothstep(.56 + px, .56, E)); c = mix(c, vec3(1.08), smoothstep(.56, .56 + px, E)*smoothstep(.80 + px, .80, E)); e_ *= smoothstep(.5, .6, E);
  albedo = c; emissive += e_;`;
}

export interface Paving { color: string; pars: string; glsl: string }
/** One of the paints of the roads, for the stretches that wear it. */
export function paving(L: Stretch[]): Paving { const used = new Set(L.map((p) => p.what)); return { color: '#ffffff', pars: pars(L, used), glsl: paint(used) }; }
/** For the land (kaiju_look.ts): the tools. */
export const TOWN_PARS = `${GIANTS}${TOOLS}`;
/** Its loop up the line of sight, for whoever writes a paint with these tools: declare v and i, NOTHING, say what may stand there, MEET. */
export { GROWN, MEET, NOTHING };
