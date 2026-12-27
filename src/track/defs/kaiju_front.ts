// Fifty-Foot Kittens, the fronts of the houses at the measure of the town: a storey is 0.27 high, and a cat looks in at the fifth floor. One paint does all of them; what kind of house it is, and who is at home, comes from its colour and its number.
// Every front has things of three sizes on it: windows; bays, balconies, stairwells and whole floors that are lit or dark together; and sections with cornices that break up a long wall. Whatever gets finer than a pixel melts into the next larger size:
// panes into floors, floors into patches of light. After "Cut!" (uWear.x) the light is yellow paint.
import { GIANTS, lin } from './kaiju_ground.ts';

const HOUSE = `${GIANTS}
/** Half the street wakes up when somebody comes down beside it. */
float wake(vec3 p){ float w = 0.; for(int i = 0; i < 8; i++){ float a = uSteps[i].w; if(a < 6.) w = max(w, smoothstep(17., 5., distance(p, uSteps[i].xyz))*smoothstep(.1, .5, a)*smoothstep(6., 3., a)); } return w; }
float soft(float d, float w){ return clamp(d/max(w, 1e-4) + .5, 0., 1.); }
/** A rectangle: how far in from its edges. */
float rect(vec2 p, vec2 h, vec2 w){ return soft(h.x - abs(p.x), w.x)*soft(h.y - abs(p.y), w.y); }
`;

/** `kind` -1 = whatever the colour says: 0 flats, 1 offices in ribbons, 2 piers from top to bottom, 3 glass, 4 balconies, 5 old houses with shutters. */
const FRONT = (kind: number): string => `
  float seed = fract(sin(dot(floor(vTint*31. + .5), vec3(12.9898, 78.233, 37.719)))*4375.85), no = floor(vId*89.) + ${kind < 0 ? 0 : kind}.*7., film = 1. - uWear.x; vec3 wall = albedo; vec2 w = fwidth(uv) + 1e-5; float g = max(w.x, w.y);
  if(vObjN.y > .5){ // a roof: gravel, a border, and whatever hums
    vec2 q = uv/.46, m = floor(q), o = (fract(q) - .5)*.46; float h = hash21(m + no), fade = smoothstep(.03, .10, g); vec3 r = mix(${lin('#6f6690')}, wall*.7, .35)*(.86 + .28*noise(uv*vec2(5., 4.))); float box_ = rect(o, vec2(.07 + .10*fract(h*7.), .05 + .10*fract(h*13.)), w)*step(.62, h); r = mix(r, r*.6, rect(o - vec2(.03, -.03), vec2(.09 + .10*fract(h*7.), .07 + .10*fract(h*13.)), w)*step(.62, h)*(1. - fade)); r = mix(r, mix(${lin('#d9d0e4')}, ${lin('#8fb87a')}, step(.90, h)), box_*(1. - .6*fade)); albedo = r;
  } else {
    float kind = ${kind < 0 ? 'floor(seed*4.999)' : `${kind}.`}, H = .27, bw = kind < .5 ? .20 : kind < 1.5 ? .15 : kind < 2.5 ? .16 : kind < 3.5 ? .155 : kind < 4.5 ? .32 : .22; vec2 pane = kind < .5 ? vec2(.055, .075) : kind < 1.5 ? vec2(.068, .078) : kind < 2.5 ? vec2(.045, .092) : kind < 3.5 ? vec2(.072, .104) : kind < 4.5 ? vec2(.105, .090) : vec2(.045, .078);
    float sw = 1.5 + 1.7*fract(seed*17.3), sx = uv.x/sw + .5, sec = floor(sx), ss = (fract(sx) - .5)*sw, sh = hash21(vec2(sec, no + seed*50.)); // sections of a long wall: each has windows of its own kind, and some have been painted since
    if(kind != 2.) pane *= sh < .30 ? vec2(1.32, 1.) : sh < .62 ? vec2(1.) : vec2(.80, 1.18);
    float i = floor(uv.x/bw), j = floor(uv.y/H); vec2 o = vec2((fract(uv.x/bw) - .5)*bw, (fract(uv.y/H) - .52)*H);
    float fl = hash21(vec2(j, no + sec*3.)), office = step(.5, kind)*step(kind, 3.5), part = step(.0, (ss/sw + .5 - fract(fl*7.3))*(fract(fl*31.) - .5)), rate = office > .5 ? (fl < .34 ? .93 : fl < .62 ? .07 : mix(.12, .88, part)) : .30 + .28*fl; rate = max(rate*mix(.75, 1.15, sh), .85*wake(wpos));
    float r1 = hash21(vec2(i + no*3., j*1.7 + seed*9.)), r2 = hash21(vec2(i*1.3 + 5., j + no*5.)), on = step(r1, rate);
    vec3 lamp = r2 < .52 ? ${lin('#ffc866')} : r2 < .78 ? ${lin('#ffe6ae')} : r2 < .88 ? ${lin('#ff9f5a')} : r2 < .95 ? ${lin('#9fd4ff')} : ${lin('#ff8fb8')}; if(office > .5) lamp = mix(${lin('#ffe2a4')}, ${lin('#ffd078')}, fl);
    // what an unlit pane shows is the sky behind one's back
    vec3 eye = normalize(cameraPosition - wpos), R = reflect(-eye, n); vec3 glass = mix(${lin('#4a4578')}, mix(uFogColor, ${lin('#8a62b0')}, smoothstep(.0, .5, R.y)), (kind == 3. ? .50 : .20) + .3*pow(1. - abs(dot(eye, n)), 3.)*step(0., R.y));
    // the wall: sections stand forward or back, a cornice every few floors, stripes of brick or concrete
    vec3 c = mix(wall, mix(${lin('#f3e6e2')}, wall.gbr, .30), step(.62, sh)*.55)*(.76 + .34*fract(sh*3.7)); float every = 7. + floor(6.*fract(seed*31.)), band = abs(uv.y - H*every*floor(uv.y/(H*every) + .5)); float groove = smoothstep(.10 + w.x, .03, sw*.5 - abs(ss)); 
    if(kind == 2.){ float at = abs(fract(uv.x/(bw*3.)) - .5)*bw*3., pier = smoothstep(bw*1.5 - .055 - w.x, bw*1.5 - .055 + w.x, at); c = mix(c*.74, c*1.12, pier); } // piers
    if(kind == 3.) c = mix(${lin('#5d5a86')}, wall, .35);
    vec3 e = vec3(0.); float pn = rect(o, pane, w), special = 0.;
    float gx = max(w.x/bw, w.y/H), fine = 1. - smoothstep(.20, .46, gx), mid_ = 1. - smoothstep(.34, .72, w.y/H);
    { // near: every window has somebody of its own behind it
      vec3 q = mix(glass, glass*.7, step(.0, o.y - pane.y*.2)); float blind = step(.45, r2)*step(pane.y*(1. - 1.5*fract(r2*9.)), o.y); vec3 room = lamp*(.46 + .40*fract(r2*23.) + .34*smoothstep(-pane.y*.6, pane.y, o.y)); room *= mix(1., .62, blind); float body = step(.80, r1/max(rate, .01))*step(length((o - vec2(.02*(r2 - .5), -pane.y*.75))*vec2(1., .55)), .034); room = mix(room, room*.12, body*step(kind, .5) + body*step(4.5, kind));
      vec3 near_ = mix(q, mix(${lin('#ffd070')}, lamp*.6, film), on), nearE = room*on*film*.98; float bar = max(ln(o.x, .006, w.x), 0.)*(kind < 3.5 ? 1. : .4); near_ = mix(near_, c*.75, bar*.7); nearE *= 1. - .75*bar;
      vec3 cw = c; cw = mix(cw, c*1.22, rect(o + vec2(0., pane.y + .014), vec2(pane.x + .014, .010), w)*(kind < .5 || kind > 4.5 ? 1. : 0.)); cw = mix(cw, c*.66, rect(o - vec2(0., pane.y + .008), vec2(pane.x + .004, .008), w)*(kind < 2.5 ? .8 : 0.));
      if(kind > 4.5) cw = mix(cw, mix(wall, ${lin('#8a4a5a')}, .55 + .3*sh), rect(vec2(abs(o.x) - pane.x - .020, o.y), vec2(.016, pane.y), w)); // shutters
      cw = mix(cw, near_, pn); nearE *= pn;
      // balconies: a slab, a rail, and on some of them washing
      float bal = kind == 4. ? 1. : kind < .5 ? step(.40, sh)*step(abs(ss), bw*1.02) : 0.; if(bal > .5){ float rail_ = rect(o + vec2(0., H*.52 - .055), vec2(bw*.46, .048), w); cw = mix(cw, mix(${lin('#fff4e8')}, wall*.8, .3 + .3*step(.5, fract(o.x/.022))*(1. - smoothstep(.008, .02, w.x))), rail_); nearE *= 1. - rail_*.9; float wash = rect(o + vec2(.03, H*.52 - .105), vec2(.045, .022), w)*step(.72, r2); cw = mix(cw, coat(fract(r1*17.)), wash); nearE *= 1. - wash; }
      float cover = pane.x*pane.y*4./(bw*H);
      // further off: floors, lit or dark
      float row_ = soft(pane.y - abs(o.y), w.y), wide = min(pane.x*2./bw, 1.); vec3 midC = mix(c, mix(glass, lamp*.55, rate*.7), row_*wide*mix(.55, 1., step(r1, rate))), midE = lamp*film*(.52 + .42*fract(r2*23.))*row_*wide*mix(rate, mix(step(r1, rate), rate, .5), 1. - smoothstep(.34, .60, w.x/bw));
      // and in the end patches of light, two units high
      vec2 P = vec2(uv.x/(1.3 + sw*.5), uv.y/1.9) + no*.37; float patch_ = noise(P)*.7 + .3*noise(P*2.1); vec3 endC = mix(c, glass, cover*.6), endE = mix(${lin('#ffcf80')}, ${lin('#ffb46a')}, sh)*film*cover*mix(.10, .80, smoothstep(.25, .8, patch_)); float blur_ = smoothstep(.5, 1.4, g); endE = mix(endE, ${lin('#ffc87a')}*film*cover*.42, blur_);
      { float b2 = kind == 4. ? .7 : kind < .5 ? step(.40, sh)*soft(bw*1.5 - abs(ss), w.x) : 0.; midC = mix(midC, mix(${lin('#fff4e8')}, wall*.8, .5), b2*.75*soft(-.02 - o.y, w.y)); midE *= 1. - .75*b2*soft(-.02 - o.y, w.y); } c = mix(mix(endC, midC, mid_), cw, fine); e = mix(mix(endE, midE, mid_), nearE, fine); special = bal; }
    // a stairwell: a strip of light from the door to the roof
    if(kind < .5 || kind == 2. || kind > 4.5){ float st = step(sh, .40)*soft(.036 - abs(ss), w.x)*step(.45, uv.y); c = mix(c, ${lin('#ffe9c0')}, st*.8); e = mix(e, ${lin('#ffd89a')}*.8*film*(.8 + .2*step(.5, fract(uv.y/H*2.))), st*min(1., .036/w.x)); }
    // office floors with a plant on them, cornices
    { float belt = soft(.030 - band, w.y)*min(1., .06/w.y); c = mix(c, wall*1.18, belt); e *= 1. - belt; float plant = step(3.5, every)*step(office, 1.5)*office*step(mod(j, every), .5)*step(1., j); c = mix(c, wall*mix(.45, .62, step(.5, fract(uv.y/.036))*(1. - smoothstep(.01, .03, w.y))), plant); e *= 1. - plant; }
    c *= 1. - .42*groove; c *= mix(.80, 1., smoothstep(.0, 1.4, uv.y));
    // on the street side: shops, their awnings, their names in neon
    if(wpos.y < 1.2 && uv.y < .46){ float a = floor(uv.x/.46), u = (fract(uv.x/.46) - .5)*.46, h = hash21(vec2(a, no + 3.)), melt = smoothstep(.03, .10, g); vec3 neon = h < .3 ? ${lin('#ff4f8a')} : h < .55 ? ${lin('#35d6d0')} : h < .8 ? ${lin('#ffb02f')} : ${lin('#8f7bff')}; vec3 sC = wall*.55, sE = vec3(0.); float shop = rect(vec2(u, uv.y - .13), vec2(.19, .11), w); vec3 light_ = mix(${lin('#ffdf9a')}, ${lin('#fff3d8')}, fract(h*7.)); float goods = step(.42, noise(vec2(uv.x*42., uv.y*30.))); sC = mix(sC, light_*.8, shop); sE = light_*shop*(.62 + .42*goods)*film;
      float awn = rect(vec2(u, uv.y - .275), vec2(.21, .035), w); sC = mix(sC, mix(coat(fract(h*3.7)), vec3(1.05), step(.5, fract(uv.x/.07))), awn*step(.35, h)); sE *= 1. - awn*step(.35, h)*.9; float sign_ = rect(vec2(u, uv.y - .365), vec2(.12 + .07*fract(h*5.), .028), w)*(.55 + .45*step(.4, noise(vec2(uv.x*60., 2.)))); sC = mix(sC, neon, sign_); sE += neon*sign_*1.5*film; c = mix(sC, wall*.6 + light_*.15, melt); e = mix(sE, light_*.42*film, melt); }
    // the street throws some of its light back up
    e += c*${lin('#ffb27a')}*.55*exp(-max(wpos.y, 0.)*.85)*film*step(wpos.y, 12.);
    albedo = c; emissive += e; }`;

export interface Facade { color: string; pars: string; glsl: string; scale: number }
export const facade = (kind = -1, color = '#efe7ee'): Facade => ({ color, scale: 1, pars: HOUSE, glsl: FRONT(kind) });
