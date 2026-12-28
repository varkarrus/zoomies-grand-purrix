// MIDNIGHT AQUARIUM, the paints: palette, light, and the shader snippets that make everything look lit through water.
import type { DeepPartial, Hex, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';

export const C = {
  black: '#070d1c', ink: '#0d1b36', navy: '#173458', blue: '#24588a', steel: '#6f8fae', teal: '#1d7c86', aqua: '#58e6d6', foam: '#d8fbf5', moon: '#c4dcff', white: '#f3f8ff',
  violet: '#7c62e6', lilac: '#cdb9ff', pink: '#ff74b8', coral: '#ff7f63', red: '#d9414b', gold: '#f5bd4f', cream: '#fff0d2', bone: '#eee2c6', boneDark: '#b9a98b', ice: '#d3efff', wood: '#c98f58', woodDark: '#7d5236', sand: '#e6cd9c', exit: '#3dff9a', green: '#3f9d6b', kelp: '#2f7a55',
} satisfies Record<string, Hex>;

/** Low over the roof: when the cats come out on the terrace, it hangs right behind the big sign. */
export const MOON: V3 = [-0.46, 0.33, -0.82];
const f = (x: number): string => x.toFixed(4);

// ---------------------------------------------------------------------------------------------------- shader hooks

/** Moving light from the water: bright veins wherever two drifting noise fields agree. `k` strength, `s` size of the net. */
export const caustics = (k: number, s = 0.17, tint: V3 = [0.42, 0.95, 1]): string => `{ vec2 cq = (abs(n.y) > .5 ? wpos.xz : vec2(wpos.x + wpos.z, wpos.y*.8))*${f(s)}; float ca = noise(cq + vec2(time*.17, time*.12)), cb = noise(cq*1.31 - vec2(time*.14, -time*.1) + 17.); float cc = 1. - smoothstep(0., .13, abs(ca - cb)); emissive += (albedo*.8 + .06)*vec3(${tint.map(f).join(',')})*cc*cc*${f(k)}; }`;

/** The far side of the big tank: no wall to be seen, only water getting darker, slanting light and the net on the sand. */
const DEEP = `float dh = clamp((wpos.y + 19.)/50., 0., 1.); vec3 dc = mix(vec3(.002,.014,.045), vec3(.012,.15,.27), dh*dh*.8 + dh*.2);
  float ds = noise(vec2((wpos.x + wpos.z)*.07 + wpos.y*.06, time*.06))*.6 + noise(vec2((wpos.x - wpos.z)*.19 + wpos.y*.1, time*.09 + 5.))*.4; dc += vec3(.03,.26,.34)*smoothstep(.5,.85,ds)*dh*.55; albedo = dc*(.6 + .4*luma(albedo));`;

/** The surface seen from below: a restless net of moonlight. */
const SKIN = `vec2 sq = wpos.xz*.11; float sa = noise(sq + time*.13) , sb = noise(sq*1.4 - time*.11 + 9.), sc = noise(sq*2.6 + vec2(time*.2,-time*.17)); float sn = 1. - smoothstep(0., .16, abs(sa - sb)); albedo = mix(vec3(.02,.17,.27), vec3(.45,.95,1.), sn*sn*.75 + smoothstep(.72,.95,sc)*.25);`;

/** Still water at night: a slow dark swell and a few faint lines (the ready-made water foams too much for a tank). */
const NIGHT = `{ vec2 nq = wpos.xz; float na = noise(nq*.13 + vec2(time*.14, time*.09)), nb = noise(nq*.31 - vec2(time*.19, -time*.11)), nl = smoothstep(.055, .012, abs(na - nb))*smoothstep(.35, .75, noise(nq*.05 + vec2(3., time*.05))); albedo = mix(albedo*.62, albedo*1.25, smoothstep(.25, .75, na)); albedo = mix(albedo, albedo*1.6 + vec3(.10,.22,.28), nl*.6); emissive += albedo*.12; }`;

/** What the lanterns leave on the pond below them. */
const MIRROR = `{ vec2 mq = wpos.xz + (vec2(noise(wpos.xz*.4 + time*.5), noise(wpos.xz*.4 + 9. - time*.4)) - .5)*7.; vec3 mc = vec3(1.,.28,.62)*exp(-length(mq - vec2(-14.5, 264.2))/9.) + vec3(.48,.36,1.)*exp(-length(mq - vec2(20., 261.3))/10.) + vec3(1.,.28,.62)*exp(-length(mq - vec2(49.6, 251.6))/9.); emissive += mc*.75; }`;

/** Moon path on the open water. */
const GLITTER = `{ vec3 gv = normalize(cameraPosition - wpos); vec2 gq = wpos.xz*.55; vec3 gn = normalize(vec3((noise(gq + time*.7) - .5)*.55, 1., (noise(gq + 31. - time*.6) - .5)*.55)); float gs = max(dot(reflect(-gv, gn), normalize(vec3(${MOON.map(f).join(',')}))), 0.); emissive += vec3(1.,.95,.8)*(pow(gs, 110.)*1.5 + pow(gs, 16.)*.07); }`;

/** Googly eyes: whatever way the animal is turned, the pupil finds the cat (well: the camera). `slot` gives octopuses their letter-box pupils. */
export const watching = (slot = false): string => `{ vec3 ev = normalize(cameraPosition - wpos), ex = normalize(cross(vec3(0.,1.,0.), ev)), ey = cross(ev, ex); vec2 ep = vec2(dot(n, ex), dot(n, ey)); float ew = dot(n, ev) > 0. ? ${slot ? 'length(max(abs(ep) - vec2(.36,.02), 0.)) - .11' : 'length(ep) - .46'} : 1.; float ei = length(ep) - ${slot ? '.72' : '.66'}; albedo = mix(albedo, albedo*vec3(.95,.62,.2), smoothstep(.02,-.02, ei)*${slot ? '1.' : '0.'}); albedo = mix(albedo, vec3(.012,.014,.03), smoothstep(.02,-.02, ew)); emissive += vec3(1.)*smoothstep(.13,.1, length(ep - vec2(-.2,.24)))*step(0., dot(n, ev))*.9; }`;

/** Skin of a dreaming octopus: clouds of colour that wander over it, white rims round the suckers left to the paint. */
const CHROMA = `{ vec3 op = vObj*.16; float ow = noise3(op + vec3(0., time*.22, 0.)), ob = noise3(op*3.1 + 7.); vec3 oc = mix(albedo, albedo*vec3(1.25,.5,1.5), smoothstep(.42,.62,ow)); oc = mix(oc, vec3(1.,.72,.5), smoothstep(.62,.8,ow)*.55); albedo = oc*(.72 + .5*smoothstep(.35,.6,ob)); emissive += oc*(.16 + .34*smoothstep(.55,.75,ow)); }`;

/** A paper lantern in the shape of a jellyfish: brightest at the crown, breathing. */
const LANTERN = `{ float lq = length(n.xz)/max(n.y, .001)/.45, s = n.y > .02 ? lq/sqrt(1. + lq*lq) : 1., a = atan(n.x, n.z)/6.28319; vec3 deep = albedo*vec3(.60,.40,.78), pale = mix(albedo, vec3(1.,.94,.97), .6), c;
  if (n.y > -.05) { c = mix(pale, albedo, smoothstep(0., .6, s)); c = mix(c, deep, smoothstep(.45, .95, s)*.62); c = mix(c, pale, smoothstep(.2, .05, abs(fract(a*16.) - .5))*smoothstep(.36, .62, s)*.42);
    float k4 = (fract(a*4.) - .5)*1.5708; vec2 p = s*vec2(cos(k4), sin(k4)) - vec2(.29, 0.); c = mix(c, vec3(1.,.95,.78), smoothstep(.036, .02, abs(length(p) - .12))); vec2 fr = vec2(a*36., s*10.), fi = floor(fr); c = mix(c, pale, step(.66, s)*step(hash21(fi), .55)*smoothstep(.34, .24, length((fract(fr) - .5)*vec2(1.1, 1.)))*.75); }
  else c = mix(deep*.8, albedo*.7, .5 + .5*cos(a*6.28319*16.));
  albedo = c*(.80 + .16*sin(time*2.1 + wpos.x*.09 + wpos.z*.06)); }`;

/** Northern lights, projected on the ceiling of the polar hall for the benefit of the penguins. */
const LIGHTS = `float sum = 0.; for(int i=0;i<3;i++){ float fi = float(i); float ax = aq.x*1.6 + aq.y*(.5 + .3*fi) + fi*2.1; float path = noise(vec2(ax*1.3 + time*.05, fi*7.))*1.5 + .35*sin(ax*2.4 + time*.17 + fi); float d = aq.y*1.7 + 1.1*fi - path*1.1; float ray = .55 + .45*noise(vec2(ax*17. + time*.35, fi)); sum += exp(-abs(fract(d*.42) - .5)*9.)*ray*(1. - .2*fi); } vec3 ac = mix(vec3(.08,1.,.55), vec3(.6,.2,1.), noise(aq*2.3 + time*.04)); vec3 sky = vec3(.004,.010,.032) + ac*sum*.75;`;
const AURORA = `{ vec2 aq = wpos.xz*.021; ${LIGHTS} albedo = sky; vec2 st = floor(wpos.xz*1.1); albedo += vec3(.8,.9,1.)*step(.985, hash21(st))*smoothstep(.5,.1,length(fract(wpos.xz*1.1) - .5)); }`;

/** Dark shapes gliding under the ice. */
const UNDER = `{ vec2 iq = wpos.xz; if (iq.x < 46. && n.y > .3) { vec2 cq = vec2(min(0., iq.x - 40.), min(0., iq.y + 78.)); float r = length(cq), a = iq.x < 40. && iq.y < -78. ? atan(-cq.x, -cq.y)*40. : iq.x + iq.y; for (int i = 0; i < 2; i++) { float fi = float(i), d = r - 38.4 - fi*4.4 - 1.1*sin(a*.055 + fi*2.); albedo = mix(albedo, albedo*1.13 + .02, smoothstep(.95, .7, abs(d))*.8); albedo *= 1. - .17*smoothstep(.13, .04, abs(abs(d) - .92)); vec2 fl = vec2(abs(d) - 1.75, (fract(a/2.6 + fi*.3) - .5)*2.6 - .5*(abs(d) - 1.75)); albedo *= 1. - .16*smoothstep(1., .7, length(fl/vec2(.5,.2))); } } float sh = 0.; for(int i=0;i<3;i++){ float fi = float(i); vec2 c = vec2(76. + 34.*sin(time*(.31 + fi*.07) + fi*2.), -112. + 16.*cos(time*(.27 + fi*.05) + fi*4.)); vec2 dv = iq - c; vec2 hd = normalize(vec2(34.*(.31 + fi*.07)*cos(time*(.31 + fi*.07) + fi*2.), -16.*(.27 + fi*.05)*sin(time*(.27 + fi*.05) + fi*4.))); vec2 l = vec2(dot(dv, hd), dot(dv, vec2(-hd.y, hd.x))); sh = max(sh, smoothstep(1., .55, length(l/vec2(3.2,1.15)))); } albedo = mix(albedo, vec3(.10,.24,.42), sh*.55); }`;

/** The slide from below: old ice in layers, lit from above, with bubbles, cracks, and whoever was not quick enough in the last ice age. */
const FROZEN = `{ vec3 o = wpos; float up = clamp((o.y - 3.)/14., 0., 1.); vec3 c = mix(vec3(.05,.20,.46), vec3(.22,.62,.86), .25 + .75*up); float lay = o.y*.62 + 1.5*noise3(o*.13) + .35*noise3(o*.7); c = mix(c, c*1.35 + vec3(.03,.06,.08), smoothstep(.32, .5, fract(lay))*smoothstep(1., .62, fract(lay))*.75); c *= .86 + .3*noise3(o*.33 + 4.);
  vec2 fp = uv/8.6, fi = floor(fp); float fh = hash21(fi + 3.), ft = fh*6.28; vec2 q = (fract(fp) - .5)*8.6 + (hash22(fi) - .5)*1.6; q = mat2(cos(ft), -sin(ft), sin(ft), cos(ft))*q; float d; if (fh < .62) { float hl = 1.25*smoothstep(-2.2, 1.3, q.x)*step(q.x, 1.4); d = min(max(abs(q.y) - .1, abs(q.x) - 2.2), max(abs(fract(q.x*1.7 + abs(q.y)*.9) - .5) - .17, max(abs(q.y) - hl, abs(q.x + .3) - 1.7))); vec2 h = q - vec2(2.05, 0.); d = min(d, max(max(abs(h.y) - .95 + h.x*.55, -h.x - .55), .2 - length(h - vec2(.05, .28)))); d = min(d, max(abs(abs(q.y) - (-q.x - 2.05)*.95) - .16, max(q.x + 2.05, -q.x - 3.1))); } else { float r = length(q); d = max(r - 1.9, .13 - abs(fract(log(max(r, .05))*1.55 - atan(q.y, q.x)*.1592) - .5)*.9); d = min(d, max(abs(fract(atan(q.y, q.x)*3.6) - .5) - .12, max(r - 1.9, .9 - r))); }
  c = mix(c, vec3(.03,.12,.32), smoothstep(.09, -.06, d)*.62*step(.18, fract(fh*7.7))); float cr = abs(noise3(o*vec3(.27,.5,.27) + 7.) + .14*(noise3(o*1.6) - .5) - .5); c = mix(c, vec3(.78,.95,1.), smoothstep(.010, .003, cr)*.7); c = mix(c, vec3(.75,.94,1.), smoothstep(.80, .84, noise3(o*2.4))*.55); albedo = c; emissive = c*(.30 + .30*up); }`;

/** Coordinates on an upright wall: along it, and up. */
const WALL = `vec3 wt = normalize(cross(vec3(0.,1.,0.), n) + vec3(1e-4, 0., 0.)); vec2 wq = vec2(dot(wpos, wt), wpos.y);`;

/** The great hall: glazed tiles below, panelling, a frieze of running waves, and above it a painted sea whose rows of waves slide to and fro like in a toy theatre, under gold stars and all phases of the moon. */
const THEATRE = `if (abs(n.y) < .5) { ${WALL} float x = wq.x, y = wq.y; vec3 gold = vec3(.66,.42,.13); float br = .86 + .26*noise(wq*vec2(.7,2.1)) ;
  if (y > 17.) { vec3 m = mix(vec3(.050,.125,.24), vec3(.016,.034,.11), smoothstep(34., 60., y));
    vec2 sg = vec2(x, y)/4.6, si = floor(sg), sf = fract(sg) - .5 + (hash22(si) - .5)*.55; float sh = hash21(si + 3.), sr = (.10 + .17*sh); float sd = abs(sf.x) + abs(sf.y) + 5.*min(abs(sf.x), abs(sf.y)); m = mix(m, gold*1.15, step(.42, sh)*smoothstep(sr*1.25, sr, sd)*step(37., y));
    vec2 mp = vec2((fract(x/15.) - .5)*15., y - 53.); float ph = (mod(floor(x/15.), 8.) - 3.5)/3.5, md = length(mp) - 2.7, ms = length(mp - vec2(sign(ph)*mix(5.6, .9, abs(ph)), 0.)) - 2.7; m = mix(m, vec3(.012,.026,.08), smoothstep(.75, .65, md)); m = mix(m, vec3(.92,.80,.50), smoothstep(.06,-.06, md)*smoothstep(-.06,.06, ms)); m = mix(m, gold, smoothstep(.12,.04, abs(md - .72)));
    for (int i = 0; i < 7; i++) { float fi = float(i), W = 11. - fi*.35, off = 1.9*sin(time*(.32 + .05*fi) + fi*2.4) + mod(fi, 2.)*W*.5; float cx = (fract((x + off)/W) - .5)*W, yy = y - (37. - fi*3.5) - .5*sin(time*.5 + fi*1.3); float d = length(vec2(cx, yy*1.08))/6.2;
      if (d < 1.) { float dp = fi/6.; vec3 a = mix(vec3(.055,.27,.36), vec3(.020,.085,.20), dp), b = mix(vec3(.10,.42,.50), vec3(.030,.13,.27), dp); vec3 c = mix(a, b, step(.5, fract(d*3.02 + .02))); c = mix(c, i < 2 ? vec3(.62,.86,.86) : vec3(.22,.46,.55), smoothstep(.885,.90,d)); c = mix(c, gold, smoothstep(.028,.016, abs(d - .865))); m = c*(.72 + .34*d); } }
    float fy = (y - 17.)/2.5; if (fy < 1.) { vec2 fc = vec2(fract(x/2.5) - .5, fy - .5); float fr = length(fc); m = mix(vec3(.018,.05,.13), gold, step(.18, sin(atan(fc.y, -fc.x) - fr*13.))*step(fr, .40)); m = mix(m, gold*1.2, step(.5 - .09, abs(fc.y))); }
    albedo = m*br; }
  else if (y < 3.4) { vec2 tq = vec2(x/1.7, y/1.7), tf = abs(fract(tq) - .5); float th = hash21(floor(tq)); albedo = mix(vec3(.020,.135,.16), vec3(.035,.21,.23), th)*br; albedo = mix(albedo, vec3(.006,.02,.05), step(.45, max(tf.x, tf.y))); albedo = mix(albedo, gold, step(3.05, y)); } }`;

/** The outside: glazed bricks in seaside stripes, and rows of arched windows. Somebody is always working late, and most of them are cats. */
const FRONT = `if (abs(n.y) < .5) { ${WALL} float x = wq.x, y = wq.y; vec3 c = albedo*mix(vec3(1.), vec3(.42,.62,.78), step(.5, fract(y/7.2))); c = mix(c, vec3(.80,.52,.18), step(abs(fract(y/7.2) - .5), .022)); c *= .62 + .38*smoothstep(33., 40., y)*smoothstep(56., 40., y) + .2*step(y, 33.);
  if (abs(n.x) > .5 || wpos.z < 0.) { vec2 g = vec2(x/11., (y - 3.)/14.4), id = floor(g), f = (fract(g) - vec2(.5, .42))*vec2(11., 14.4); float h = hash21(id + 5.), d = max(abs(f.x) - 2.4, max(-f.y - 3.8, f.y - 2.4)); d = min(d, max(length(f - vec2(0., 2.4)) - 2.4, 2.4 - f.y)); c = mix(c, vec3(.75,.80,.80), step(d, .55)); vec3 glow = h < .36 ? vec3(1.,.70,.30) : h < .62 ? vec3(.16,.66,.74) : vec3(.02,.05,.12); glow *= .72 + .3*smoothstep(-3.8, 4., f.y); float bars = max(step(abs(f.x), .13), step(abs(f.y - .6), .13));
    float hc = hash21(id + 19.); vec2 q = f - vec2((hc - .5)*2.2, -3.8); float cat = min(length((q - vec2(0., .8))*vec2(1., .72)) - .78, length(q - vec2(0., 2.05)) - .62); cat = min(cat, max(abs(abs(q.x) - .36) - .2 + (q.y - 2.4)*.36, max(2.3 - q.y, q.y - 3.))); glow = mix(glow, vec3(.012,.016,.05), step(cat, 0.)*step(hc, .62)); glow = mix(glow, vec3(.70,.95,.35), step(length(vec2(abs(q.x) - .23, q.y - 2.1)), .1)*step(hc, .62)*step(.04, fract(time*.21 + hc*7.)));
    float in1 = step(d, 0.); albedo = mix(c, glow, in1); albedo = mix(albedo, vec3(.10,.20,.30), in1*bars); emissive += glow*in1*(1. - bars)*(h < .62 ? .55 : .0); }
  else albedo = c; }`;

/** The jellyfish hall: a starry night with a current in it. Strokes follow a stream that curls round its stars; `a` runs round the half drum. */
const STARRY = `{ vec2 sp = wpos.xz - vec2(13.1, 236.9); float a = sp.y < 4.5 ? wpos.x + 109. : atan(sp.x, sp.y)*69.4; vec2 q = vec2(a, wpos.y + max(0., 69.4 - length(sp))*step(58.2, wpos.y)); vec2 G = vec2(27., 21.), g = q/G, i0 = floor(g); float near = 9., ha = 0., ang = 0., psi = q.y*.62 + 2.2*noise(q*.035 + 7.) + 1.3*noise(q*vec2(.05,.12));
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 id = i0 + vec2(float(i), float(j)), h = hash22(id + 3.); vec2 d = (g - id - .5 - (h - .5)*.6)*G; float r = 4.2 + 4.6*h.x, l = length(d)/r; psi += (h.y > .5 ? 1. : -1.)*r*1.15*exp(-l*l*.8); if (l < near) { near = l; ha = h.y; ang = atan(d.y, d.x); } }
  psi += (ha > .5 ? -1. : 1.)*time*.16; psi *= 1.7; float lane = floor(psi), f = fract(psi), in1 = step(near, 1.2), al = mix(q.x*.21, (ang/6.28319 + .5)*floor(5. + near*10.), in1) + hash11(lane*1.7)*5.; al -= time*(.05 + .07*hash11(lane + 9.))*(1. - in1); float cut = fract(al), dash = hash21(vec2(lane, floor(al))), w = fwidth(psi); float edge = smoothstep(0., .3 + w, f)*smoothstep(1., .7 - w, f)*smoothstep(0., .12, cut)*smoothstep(1., .88, cut);
  vec3 c = dash < .34 ? vec3(.10,.07,.30) : dash < .62 ? vec3(.15,.10,.40) : dash < .82 ? vec3(.09,.14,.44) : dash < .94 ? vec3(.07,.24,.46) : vec3(.27,.16,.54); vec3 hot = ha < .3 ? vec3(1.,.55,.80) : ha < .62 ? vec3(1.,.80,.42) : vec3(.42,.92,.95); float halo = exp(-near*near*1.9); c = mix(c, hot*(.5 + .5*dash), halo*.85); c = mix(c*.62, c, edge); c = mix(c, hot*1.25, smoothstep(.27, .2, near));
  c = mix(c, vec3(.13,.09,.36), smoothstep(.35, .9, w)); albedo = c; emissive += c*(.22 + .5*halo); }`;

/** The polar hall is a diorama: the northern lights fold down from the ceiling behind four ranges of painted mountains. (South, they say. It says so on the pole.) */
const POLE = `if (abs(n.y) < .5) { ${WALL} float dn = 46. - wpos.y; vec2 aq = (wpos.xz + (abs(n.z) > .5 ? vec2(0., -sign(n.z)*dn) : vec2(-sign(n.x)*dn, 0.)))*.021; ${LIGHTS} vec2 stq = wq*.8, st = floor(stq); sky += vec3(.03,.09,.17)*smoothstep(46., 12., wpos.y) + vec3(.8,.9,1.)*step(.975, hash21(st))*smoothstep(.5,.1,length(fract(stq) - .5)); vec3 c = sky; float own = 1.;
  for (int i = 0; i < 4; i++) { float fi = float(i), x = wq.x*(.034 + .012*fi) + fi*31.7, tri = 1. - abs(fract(x) - .5)*2., h1 = hash11(floor(x) + fi*7.), rd = 27. - fi*7.2 + (9.5 - fi*1.4)*(tri*(.55 + .75*h1) + .22*(1. - abs(fract(x*3.1) - .5)*2.)) + .8*noise(vec2(wq.x*.7, fi)); float m = smoothstep(-.06, .06, rd - wq.y); float side = step(.5, fract(x) + (rd - wq.y)*.018*(noise(vec2(wq.x*.22, wq.y*.3 + fi*5.)) - .3)); vec3 far = mix(vec3(.04,.11,.27), vec3(.10,.25,.47), fi/3.), snowy = mix(vec3(.14,.29,.52), vec3(.36,.60,.82), fi/3.); vec3 mc = mix(snowy, mix(far, snowy, .32), side); mc = mix(mc, far*.85, smoothstep(.45,.6, noise(vec2(wq.x*.3 + fi*9., wq.y*.55)))*smoothstep(3., 9., rd - wq.y)*.7); mc += ac*.05*smoothstep(6., 0., rd - wq.y); c = mix(c, mc, m); own = mix(own, .30 + .06*fi, m); }
  albedo = c; emissive = c*mix(.25, 1., own); }`;

/** The tunnel's gangway: painted fish say which way, and thirty years of wet paws say the same. */
const GANGWAY = `if (n.y > .5) { vec2 r = uv*5.; float wear = noise(r*1.6)*.55 + noise(r*.4 + 3.)*.45;
  float fy = (fract(r.y/36.) - .5)*36., u = (fy + 3.)/10., hw = u > 0. ? 1.75*sin(3.14159*pow(clamp(u, 0., 1.), .8)) : 0.; float tail = max(abs(r.x) - (-1.6 - fy)*.42, -7.6 + (1.9 - abs(r.x))*1.5 - fy), fd = min(abs(r.x) - hw, tail); fd = max(fd, .34 - length(vec2(r.x - .5, (fy - 4.)*.5))); albedo = mix(albedo, vec3(.72,.92,.92), smoothstep(.06, -.05, fd)*(.55 + .35*smoothstep(.2, .5, wear)));
  for (int i = 0; i < 2; i++) { float fi = float(i)*2. - 1.; vec2 q = vec2(r.x - fi*3.5 - .6*sin(r.y*.07 + fi), r.y/2.1 + fi*.25); float id = floor(q.y), sd = mod(id, 2.)*2. - 1.; q = vec2(q.x - sd*.4, (fract(q.y) - .5)*2.1); float d = length(q*vec2(1., 1.2) + vec2(0., .14)) - .34; for (int j = 0; j < 4; j++) { float a = (float(j) - 1.5)*.55; d = min(d, length(q - vec2(sin(a)*.52, .16 + cos(a)*.4)) - .13); } albedo = mix(albedo, albedo*1.45 + vec3(.03,.06,.07), smoothstep(.05, -.03, d)*.8*step(.2, hash11(id + fi*50.))); } }`;

/** The herring conveyors: slats, and fresh fish on their way to forty-one penguins. (One belt is a box and one a road: the first line gives both the same coordinates, running with the belt.) */
const HERRING = `if (n.y > .5) { vec2 r = wpos.x < -15. && wpos.z > -66. ? vec2(wpos.x + 23., -wpos.z) : vec2(uv.x, uv.y + 8.*time)*1.6; r.y -= 14.*time; albedo *= 1. - .45*smoothstep(.40, .47, abs(fract(r.y/2.1) - .5));
  for (int i = 0; i < 2; i++) { float fi = float(i)*2. - 1.; vec2 q = vec2(r.x*fi - 1.75, r.y/3.7 + fi*.27); float id = floor(q.y), h = hash11(id*1.7 + fi*40.), h2 = hash11(id*3.1 + fi*17.); if (h > .82) continue; q = vec2(q.x - (h2 - .5)*1.1, (fract(q.y) - .5)*3.7); float a = (h2 - .5)*1.5; q = mat2(cos(a), -sin(a), sin(a), cos(a))*q;
    if (h < .1) { float sr = length(q), sd = sr - .62 - .34*cos(atan(q.x, q.y)*5.); albedo = mix(albedo, mix(vec3(1.,.42,.30), vec3(1.,.70,.45), smoothstep(.12, .04, abs(sr - .3))), smoothstep(.05, -.04, sd)); continue; }
    float bd = length(q*vec2(1.75, .8)) - 1., td = max(abs(q.x) - (-q.y - .95)*.85, -q.y - 1.75), d = min(bd*.6, td); vec3 fc = mix(vec3(.80,.90,.96), vec3(.18,.36,.56), smoothstep(-.12, .12, q.x)); fc = mix(fc, fc*.72, step(.55, fract(q.y*2.4 + abs(q.x)))*step(bd, -.12)); albedo = mix(albedo, vec3(.02,.05,.12), smoothstep(.13, .04, d)*.8); albedo = mix(albedo, fc, smoothstep(.03, -.03, d)); vec2 e = q - vec2(-.12, .74); albedo = mix(albedo, vec3(1.), smoothstep(.17, .13, length(e))); albedo = mix(albedo, vec3(.02), smoothstep(.10, .06, length(e))); } }`;

/** The carpet: a dark border with gold lines and running waves, a woven crest every so often, and the dust of a day's visitors. */
const CARPET = `if (n.y > .4) { vec2 r = uv*3.6; float e = abs(r.x); vec3 gold = vec3(.95,.62,.26), wine = vec3(.34,.07,.15); albedo = mix(albedo, wine*(.85 + .3*noise(r*3.)), smoothstep(5.98, 6.02, e)); vec2 wv = vec2(fract(r.y/1.5) - .5, (e - 6.62)/1.5); float wl = length(wv);
  float gl = max(1. - smoothstep(.09, .13, abs(e - 6.)), max(1. - smoothstep(.05, .08, abs(e - 7.22)), step(.15, sin(atan(wv.y, wv.x) - wl*15.))*step(wl, .30)*step(.07, wl))); albedo = mix(albedo, gold, gl*step(6., e + .14)*step(e, 7.32));
  vec2 p = vec2(r.x, (fract(r.y/44.) - .5)*44.); float pl = length(p); if (pl < 3.7) { vec3 cc = mix(gold, wine*.8, smoothstep(3.42, 3.38, pl)); cc = mix(cc, gold, smoothstep(.1, .06, abs(pl - 2.98))); vec2 h = p - vec2(0., -.25); float hd = length(h*vec2(.92, 1.12)) - 1.42; vec2 ea = vec2(abs(h.x) - .92, h.y - 1.0); hd = min(hd, max(abs(ea.x)*1.6 + ea.y - 1.05, -ea.y - .5)); vec2 ey = vec2(abs(h.x) - .55, h.y - .18); hd = max(hd, .27 - length(ey*vec2(1.25, 1.))); hd = max(hd, .17 - length((h - vec2(0., -.34))*vec2(1., 1.4))); cc = mix(cc, gold, smoothstep(.05, -.04, hd)); cc = mix(cc, wine*.8, smoothstep(.05, .0, abs(length(vec2(abs(h.x) - .26, h.y + .46)) - .26) - .035)*step(h.y, -.46)); albedo = mix(albedo, cc, smoothstep(3.68, 3.6, pl)); }
  float dust = noise(r*vec2(.5, .12))*smoothstep(4.6, 1., abs(e - 1.2)); albedo = mix(albedo, albedo*1.12 + vec3(.04,.03,.02), smoothstep(.45, .8, dust));
  for (int i = 0; i < 2; i++) { float fi = float(i)*2. - 1.; vec2 q = vec2(r.x - fi*2.9 - .7*sin(r.y*.09 + fi*2.), r.y/2.2 + fi*.3); float id = floor(q.y), sd = mod(id, 2.)*2. - 1.; q = vec2(q.x - sd*.42, (fract(q.y) - .5)*2.2); float d = length(q*vec2(1., 1.2) + vec2(0., .14)) - .33; for (int j = 0; j < 4; j++) { float a = (float(j) - 1.5)*.55; d = min(d, length(q - vec2(sin(a)*.5, .15 + cos(a)*.38)) - .12); } albedo = mix(albedo, albedo*1.22 + vec3(.10,.07,.05), smoothstep(.05, -.03, d)*.7*step(.35, hash11(floor(id/9.) + fi*50.))); } }`;

/** Old bone (in the mover's own space, because the whale swings): pores, hairline cracks, a brown stain in the hollows, and on top a path polished by a hundred years of paws. */
const BONE = `{ vec3 o = vObj; float g = fbm3(o*.42); albedo *= mix(vec3(.80,.70,.58), vec3(1.08,1.04,.98), smoothstep(.28, .62, g)); float grain = noise3(o*vec3(2.6, 2.6, .55)); albedo *= .93 + .13*grain; albedo = mix(albedo, albedo*vec3(.60,.50,.42), smoothstep(.76, .82, noise3(o*vec3(7.5,7.5,4.6) + 5.))*smoothstep(.35, .6, noise3(o*.5 + 8.))*.8);
  float cr = abs(noise3(o*vec3(.5, .5, .3) + 11.) + .16*(noise3(o*2.3) - .5) + .05*(noise3(o*7.) - .5) - .5); albedo = mix(albedo, albedo*vec3(.42,.33,.30), smoothstep(.010, .003, cr)*smoothstep(.46, .60, noise3(o*.23 + 3.))*.9);
  if (n.y > .75) { albedo = mix(albedo, albedo*1.10 + vec3(.05,.045,.03), smoothstep(2.6, .4, abs(o.x))); for (int i = 0; i < 2; i++) { float fi = float(i)*2. - 1.; vec2 q = vec2(o.x - fi*1.35 - .35*sin(o.z*.21 + fi), -o.z/1.9 + fi*.3); float id = floor(q.y), sd = mod(id, 2.)*2. - 1.; q = vec2(q.x - sd*.36, (fract(q.y) - .5)*1.9); float d = length(q*vec2(1., 1.2) + vec2(0., .12)) - .27; for (int j = 0; j < 4; j++) { float a = (float(j) - 1.5)*.55; d = min(d, length(q - vec2(sin(a)*.42, .13 + cos(a)*.32)) - .105); } albedo = mix(albedo, albedo*vec3(.66,.57,.52), smoothstep(.04, -.03, d)*.85*step(.25, hash11(floor(id/7.) + fi*50.))); } } }`;

/** Meg's tongue: taste buds, a groove down the middle, and the prints of everybody who came this way. */
const TONGUE = `{ vec2 tp = wpos.xz; float te = abs(tp.x), dn = smoothstep(56., 98., tp.y); vec3 tc = mix(vec3(.90,.30,.40), vec3(.55,.12,.30), dn); vec2 tq = tp*vec2(1.05,.95), ti = floor(tq), tf = fract(tq) - .5 - (hash22(ti) - .5)*.44; float td = length(tf), tr = .15 + .15*hash21(ti + 7.);
  tc *= .92 + .16*noise(tp*.5); tc = mix(tc, tc*.74, smoothstep(tr + .09, tr, td)); tc = mix(tc, tc*1.42 + vec3(.05,.03,.03), smoothstep(tr, tr - .07, td)); tc *= 1. - .5*smoothstep(.75, 0., te); tc = mix(tc, tc*1.22, smoothstep(.7, 1.1, te)*smoothstep(2.4, 1.1, te));
  for (int i = 0; i < 2; i++) { float fi = float(i)*2. - 1.; vec2 q = vec2(tp.x - fi*3.1 - .5*sin(tp.y*.13 + fi), tp.y/2.3 + fi*.3); float id = floor(q.y), sd = mod(id, 2.)*2. - 1.; q = vec2(q.x - sd*.5, (fract(q.y) - .5)*2.3); float d = length(q*vec2(1., 1.2) + vec2(0., .14)) - .38; for (int j = 0; j < 4; j++) { float a = (float(j) - 1.5)*.55; d = min(d, length(q - vec2(sin(a)*.58, .18 + cos(a)*.44)) - .15); } tc = mix(tc, vec3(1.,.66,.62)*(1. - .4*dn), smoothstep(.05, -.03, d)*.75); } albedo = tc; }`;

/** Mosaic let into the floor of the hall: running waves along the carpet, and a sea monster's worth of rings round the ticket desk. */
const MOSAIC = `if (n.y > .5) { vec3 mg = vec3(.60,.40,.14), mt = vec3(.05,.34,.38); float e = abs(wpos.x) - 9.9, in1 = step(0., e)*step(e, 2.7)*step(-15., wpos.z)*step(wpos.z, 57.); vec2 fc = vec2(fract(wpos.z/2.7) - .5, e/2.7 - .5); float fr = length(fc); vec3 mc = mix(mt*.32, mix(mt, vec3(.42,.72,.72), step(.24, fr)), step(.1, sin(atan(fc.y, fc.x) - fr*13.))*step(fr, .41)); mc = mix(mc, mg, step(.43, abs(fc.y)));
  vec2 dq = wpos.xz - vec2(29., 30.); float dr = length(dq), da = atan(dq.x, dq.y); float in2 = step(9.4, dr)*step(dr, 15.); vec3 rc = mix(mt*.35, mg, step(.2, sin(da*24. + dr*2.2))*step(abs(dr - 12.2), 1.1)); rc = mix(rc, vec3(.55,.80,.78), step(.72, sin(da*36.))*step(abs(dr - 10.3), .42)); rc = mix(rc, mg, max(step(abs(dr - 9.6), .2), max(step(abs(dr - 11.), .12), max(step(abs(dr - 13.4), .12), step(abs(dr - 14.8), .2))))); rc = mix(rc, vec3(.75,.22,.20), step(.0, sin(da*18.))*step(abs(dr - 14.1), .5));
  vec2 tt = floor(wpos.xz*2.2); float tz = .72 + .5*hash21(tt); vec2 tg = abs(fract(wpos.xz*2.2) - .5); float gr = step(.43, max(tg.x, tg.y)); albedo = mix(albedo, mc*tz*(1. - .55*gr), in1); albedo = mix(albedo, rc*tz*(1. - .55*gr), in2*(1. - in1));
  vec2 kq = wpos.xz - vec2(28.4, -18.6); float kr = length(kq); if (kr < 8.6) { vec2 ka = abs(kq); if (ka.y > ka.x) ka = ka.yx; vec2 kd = abs(mat2(.7071,.7071,-.7071,.7071)*kq), kd0 = mat2(.7071,.7071,-.7071,.7071)*kq; if (kd.y > kd.x) kd = kd.yx; float big = dot(ka - vec2(6.4, 0.), vec2(.243, .970)), small = dot(kd - vec2(4.6, 0.), vec2(.301, .954));
    vec3 kc = mix(mt*.38, mt*1.15, step(.25, fract(kr*.55 + .12*sin(atan(kq.y, kq.x)*16.)))); kc = mix(kc, kq.x*kq.y*(abs(kq.x) - abs(kq.y)) > 0. ? vec3(.62,.86,.84) : vec3(.16,.42,.52), 0.); kc = mix(kc, kd0.x*kd0.y*(abs(kd0.x) - abs(kd0.y)) > 0. ? vec3(.70,.24,.30) : vec3(.42,.10,.22), step(small, 0.)); kc = mix(kc, kq.x*kq.y*(abs(kq.x) - abs(kq.y)) > 0. ? vec3(.92,.86,.70) : mg*1.25, step(big, 0.)); kc = mix(kc, mt*.3, step(kr, 1.55)); vec2 kp = kq*vec2(-1., -1.); float pd = length(kp*vec2(1., 1.2) + vec2(0., .32)) - .56; for (int j = 0; j < 4; j++) { float a = (float(j) - 1.5)*.6; pd = min(pd, length(kp - vec2(sin(a)*.95, -.05 + cos(a)*.85)) - .24); } kc = mix(kc, vec3(.95,.88,.72), step(pd, 0.)); kc = mix(kc, mg, max(step(abs(kr - 1.6), .14), max(step(abs(kr - 6.75), .16), step(abs(kr - 8.35), .2)))); kc = mix(kc, vec3(.95,.88,.72), step(.35, sin(atan(kq.y, kq.x)*28.))*step(abs(kr - 7.5), .42)); albedo = mix(albedo, kc*tz*(1. - .55*gr), step(kr, 8.55)); } }`;

/** A lit tank behind glass, full of fish. They swim about their business, but every eye follows the cat. */
const SWIM = `{ ${WALL} float wr = noise(vec2(wq.x*.12 + wq.y*.22, time*.12)); vec3 wc = mix(vec3(.012,.09,.2), vec3(.03,.40,.52), .35 + .5*wr); vec3 lk = normalize(cameraPosition - wpos); vec2 look = vec2(dot(lk, wt), lk.y);
  for (int i = 0; i < 4; i++) { float fi = float(i), dir = mod(fi, 2.)*2. - 1., W = 7.5 + fi*1.7, H = 3.6; float x = wq.x*dir - time*(1.1 + .45*fi) + fi*13.7, y = wq.y + fi*1.9; vec2 id = vec2(floor(x/W), floor(y/H) + fi*31.); float h = hash21(id), h2 = hash21(id + 7.3); if (h < .38) continue;
    float s = .5 + .75*h2; vec2 p = vec2((fract(x/W) - .5)*W, (fract(y/H) - .5)*H + (h2 - .5)*1.1 + .2*sin(time*1.7 + h*40.)); float body = length(p/vec2(1.12*s, .62*s)) - 1.; float tail = max(abs(p.y) - (-p.x - .7*s)*.8, max(p.x + .8*s, -p.x - 1.75*s)); float d = min(body, tail/s);
    vec3 fc = h2 < .25 ? vec3(1.,.42,.30) : h2 < .5 ? vec3(1.,.72,.24) : h2 < .75 ? vec3(1.,.38,.66) : vec3(.42,.95,.86); fc *= .72 + .4*smoothstep(-.5*s, .4*s, p.y); fc = mix(fc, fc*.45, step(.5, fract(p.x/s*1.6 + .2))*step(body, 0.)*step(h, .7)); float far = fi < 2. ? .55 : .12; fc = mix(fc, wc, far);
    wc = mix(wc, fc, smoothstep(.07, -.03, d)); vec2 e = p - vec2(.6*s, .14*s); wc = mix(wc, vec3(1.), smoothstep(.27*s, .22*s, length(e))*(1. - far*.6)); vec2 pu = e - vec2(look.x*dir, look.y)*.13*s; wc = mix(wc, vec3(.01,.02,.05), smoothstep(.15*s, .11*s, length(pu))); }
  albedo = wc*1.25; }`;

/** Painted on the ramp of the jellyfish hall: one very long arm, curling the way up. Suckers shrink toward the tip. (Centre and radius of the ramp as in the plan.) */
const ARM = `{ vec2 rp = wpos.xz - vec2(13.1, 236.9); float ra = atan(rp.y, -rp.x)/3.14159, rl = ra*188.5, hw = mix(4.4, .9, clamp(ra, 0., 1.)), dd = (length(rp) - 59.4 - 3.6*sin(rl*.066 + .6)*smoothstep(0., .12, ra))/hw, ad = abs(dd);
  if (n.y > .5 && ra > .008 && ra < .995) { float rd = length(rp) - 59.4, be = 7.6 - abs(rd); vec3 nc = vec3(.17,.12,.46); albedo *= vec3(.86,.84,.98);
    float jr = rl - 14.7, jk = floor(jr/47.6 + .5), js = mod(jk, 2.) < .5 ? -1. : 1.; vec2 jp = vec2(rd - js*3.9, jr - jk*47.6); float jd = max(length(jp*vec2(1.,1.12)) - 2.35, -.35 + .22*sin(jp.x*5.2) - jp.y); for (int i = 0; i < 4; i++) { float fi = float(i) - 1.5; jd = min(jd, max(abs(jp.x - fi*1.05 - .3*sin(jp.y*1.7 + fi*2.)) - .17 - .03*jp.y, max(jp.y, -4.4 - jp.y - .5*fi*fi*-1.))); } jd = max(jd, .3 - length(vec2(abs(jp.x) - .8, jp.y - .75))); albedo = mix(albedo, nc*1.9, smoothstep(.06, -.05, jd)*.8);
    float bw = 1.25 + .38*sin(rl*1.05); albedo = mix(albedo, nc, smoothstep(.07, -.07, be - bw)); albedo = mix(albedo, vec3(.55,.92,1.), smoothstep(.09, .03, abs(be - bw - .22))*.8); vec2 bs = vec2(fract(rl*.1671 + .25) - .5, 0.)*5.984; bs.y = be - .82; albedo = mix(albedo, vec3(1.,.86,.55), smoothstep(.05, -.04, abs(bs.x)*abs(bs.y)*7. + max(abs(bs.x), abs(bs.y)) - .42));
    albedo = mix(albedo, albedo*vec3(.62,.58,.95), smoothstep(1.5, 1.05, ad)*.55); float inside = smoothstep(1.03, .97, ad); vec3 ac = mix(vec3(.98,.33,.42), vec3(.80,.18,.44), smoothstep(-.9, 1., dd)); ac = mix(ac, ac*.72, step(.93, ad)); ac *= .9 + .2*noise(wpos.xz*1.7);
    float sl = -log(hw)*53.86/.82, si = floor(sl), sf = fract(sl) - .5; vec2 sk = vec2(sf*.82, ad - .44)*hw; float sr = length(sk)/hw; ac = mix(ac, vec3(1.,.80,.70), smoothstep(.35,.33,sr)); ac = mix(ac, vec3(.66,.12,.34), smoothstep(.20,.18,sr)); albedo = mix(albedo, ac, inside); } }`;

/** Light from the lighthouse: nothing at the rim of the cone, nothing at its far end. */
const BEAM = `{ vec3 bv = normalize(cameraPosition - wpos); float be = abs(dot(n, bv)); alpha *= be*be*smoothstep(76., 6., length(vObj)); }`;

/** Bubbles rising in a column of water. */
const BUBBLES = `{ float ba = atan(n.x, n.z)*3.2; vec3 bc = mix(vec3(.05,.42,.62), vec3(.25,.95,.95), .5 + .5*sin(wpos.y*.35 - time*1.4)); for (int i = 0; i < 3; i++) { float fi = float(i); vec2 bq = vec2(ba*(1. + fi*.35), (wpos.y - time*(3. + 1.7*fi))*(.5 + .14*fi)); vec2 id = floor(bq); vec2 bf = fract(bq) - .5 + (hash22(id + fi*9.) - .5)*.45; float r = .12 + .2*hash21(id + 3.*fi); float l = length(bf); bc += vec3(.8,1.,1.)*(smoothstep(r, r*.7, l) - .75*smoothstep(r*.72, r*.45, l)); } albedo = bc; }`;

/** The touch pool's mural: a sunny beach, painted by class 2b. */
/** Glow-in-the-dark stars, stuck to the ceiling by somebody with a ladder and a free afternoon. */
const STICKERS = `{ vec2 sq = wpos.xz/6.2, si = floor(sq); vec2 sf = fract(sq) - .5 + (hash22(si) - .5)*.42; float sh = hash21(si + 4.), sa = atan(sf.x, sf.y) + sh*6.28, sr = (.13 + .13*sh)*(.72 + .28*cos(sa*5.)); float sl = length(sf), son = step(.3, hash21(si + 11.)); emissive += vec3(.62,1.,.55)*son*(smoothstep(sr, sr - .03, sl)*.85 + .16*exp(-sl*7.)); }`;
const BEACH = `{ ${WALL} vec2 bw = wq + (vec2(noise(wq*.8), noise(wq*.8 + 9.)) - .5)*.5; vec3 bc = mix(vec3(1.,.86,.56), vec3(.36,.74,.96), smoothstep(7., 20., bw.y)); float cl = noise(vec2(bw.x*.085, bw.y*.2))*.65 + noise(vec2(bw.x*.24, bw.y*.5))*.35; bc = mix(bc, vec3(1.,.98,.94), smoothstep(.57,.61,cl)*step(13., bw.y));
  float sea = 7.6 + .3*sin(bw.x*.7); float in1 = step(bw.y, sea); bc = mix(bc, vec3(.13,.52,.76), in1); bc = mix(bc, vec3(.75,.95,.98), in1*step(.8, fract((bw.y + .35*sin(bw.x*1.1))/1.45))); 
  bc = mix(bc, vec3(.97,.83,.5), step(bw.y, 2.9 + .7*sin(bw.x*.17))); bc *= .93 + .12*noise(vec2(bw.x*.35 + bw.y*.9, bw.y*2.2 - bw.x*.5)); albedo = bc*.72; emissive += bc*.30; }`;

/** The harbour town across the water. Somebody is always up. */
const TOWN = `{ ${WALL} vec2 tq = vec2(wq.x/2.6, wq.y/3.4), ti = floor(tq), tf = fract(tq); float th = hash21(ti + floor(vObj.xz*.0)); float on = step(.66, th)*step(.24, tf.x)*step(tf.x, .76)*step(.25, tf.y)*step(tf.y, .8)*step(abs(n.y), .5); on *= step(.02, fract(th*97. + floor(time*.13 + th*9.)*.37)); albedo = mix(vec3(.022,.05,.13), vec3(.05,.12,.25), clamp(wpos.y*.012, 0., 1.)); albedo = mix(albedo, th > .93 ? vec3(1.,.55,.75) : th > .85 ? vec3(.65,.95,1.) : vec3(1.,.78,.42), on); }`;

/** The sky's own touches: a cool halo and long thin clouds that catch the moonlight, and the seas of this moon, which nobody at the observatory wants to talk about. */
const SKY = `vec3 md = normalize(vec3(${MOON.map(f).join(',')})), tx = normalize(cross(vec3(0.,1.,0.), md)), ty = cross(md, tx); float ma = acos(clamp(dot(dir, md), -1., 1.)); vec2 q = vec2(dot(dir, tx), dot(dir, ty))/sin(.15); q *= mat2(.96,.28,-.28,.96); float disc = smoothstep(1., .97, length(q)); vec3 c = base;
  float paw = length((q - vec2(0.,-.24))*vec2(1.,1.18)) - .33 + .05*noise(q*5.); paw = min(paw, length((q - vec2(-.44,.12))*vec2(1.25,1.)) - .17); paw = min(paw, length((q - vec2(-.16,.42))*vec2(1.25,1.)) - .19); paw = min(paw, length((q - vec2(.18,.42))*vec2(1.25,1.)) - .19); paw = min(paw, length((q - vec2(.45,.1))*vec2(1.25,1.)) - .17);
  c = mix(c, c*vec3(.80,.80,.84), disc*smoothstep(.045,-.045, paw)); c += vec3(.10,.24,.40)*exp(-max(ma - .15, 0.)*4.2)*(1. - disc);
  vec2 h = normalize(dir.xz + vec2(1e-5)); float u = dot(h, normalize(vec2(md.z, -md.x))), w = dot(h, normalize(md.xz)); float cl = fbm(vec2(u*3.1 + w*1.3 + time*.004, dir.y*30. + u*1.7)); cl = smoothstep(.50,.66,cl)*smoothstep(.03,.12,dir.y)*smoothstep(.62,.28,dir.y);
  c = mix(c, mix(vec3(.045,.10,.24), vec3(.80,.86,.92), exp(-ma*3.6)), cl*.62); c += vec3(.10,.16,.20)*smoothstep(.16,0.,abs(dir.y))*(.6 + .4*u); return c;`;

// ------------------------------------------------------------------------------------------------------- materials

export function mats(k: TrackKit): void {
  // plain paint: one colourless pot each, tinted piece by piece (they all share one draw call)
  k.mat('flat', { color: '#ffffff' }); k.mat('shine', { color: '#ffffff', spec: 0.55 }); k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 0.9 }); k.mat('slick', { color: '#ffffff', surf: 'slick' });
  // the building
  k.mat('wall', { tex: 'panelling', color: C.navy, color2: C.ink, scale: 15, glsl: THEATRE + caustics(0.55, 0.12) });
  k.mat('floor', { tex: 'terrazzo', color: '#1b3c63', color2: '#2f6a94', color3: '#58a9b8', scale: 4.5, spec: 0.35, glsl: MOSAIC + caustics(0.75) });
  k.mat('runner', { tex: 'carpet', color: '#e8604f', color2: '#ffb05e', scale: 3.6, glsl: CARPET + caustics(0.35) }); // the way through, wherever people would walk
  k.mat('pane', { color: '#8fe6ff', shade: 'glass', alpha: 0.1, double: true }); k.mat('sky', { color: '#a8c9ff', shade: 'glass', alpha: 0.07, double: true, surf: 'slick' });
  // the tank
  k.mat('deep', { color: '#ffffff', shade: 'unlit', ink: 0, glsl: DEEP }); k.mat('skin', { color: '#6fe8ff', shade: 'glow', emissive: 0.25, ink: 0, glsl: SKIN });
  k.mat('seabed', { tex: 'sand', color: '#4a7f92', color2: '#2f5d78', scale: 12, glsl: caustics(1.5, 0.13) });
  k.mat('water', { color: '#10467a', spec: 0.3, ink: 0.5, surf: 'water', glsl: NIGHT + GLITTER }); k.mat('pondwater', { color: '#1f93b8', spec: 0.3, ink: 0.5, surf: 'water', glsl: NIGHT + MIRROR });
  k.mat('glass', { color: '#7fe4ff', shade: 'glass', alpha: 0.09, double: true, surf: 'sticky', foot: 'glass' });
  k.mat('walkway', { tex: 'metalplate', color: '#9fb9c9', scale: 5, spec: 0.2, glsl: GANGWAY + caustics(0.9) });
  k.mat('front', { tex: 'brick', color: '#a9d3d2', color2: '#5e8f9c', scale: 5, spec: 0.3, glsl: FRONT });
  // rotunda and terrace
  k.mat('ramp', { tex: 'terrazzo', color: '#d9cdf2', color2: '#ff8fc4', color3: '#8f7bff', scale: 3.6, glsl: ARM }); k.mat('plum', { color: '#3b2a78', glsl: STARRY });
  k.mat('deck', { tex: 'tiles', color: '#b9d9e0', color2: '#6d9db3', color3: '#3f86a8', scale: 7.5, spec: 0.5 }); k.mat('deckDark', { tex: 'tiles', color: '#5f8aa3', color2: '#3b6480', scale: 7.5, spec: 0.4 });
  k.mat('plumfloor', { tex: 'terrazzo', color: '#3a2a74', color2: '#c06bd0', color3: '#7a6bf0', scale: 9, spec: 0.3 });
  k.mat('board', { tex: 'stripes', color: '#fff6df', color2: C.coral, scale: 3 }); k.mat('grate', { tex: 'metalplate', color: '#e6c06a', color2: '#b98d3f', scale: 4, spec: 0.3 }); k.mat('belt', { tex: 'stripes', color: '#54779a', color2: '#456485', scale: 1.6, spec: 0.2, scroll: [0, -8], glsl: HERRING }); k.mat('frozen', { color: '#ffffff', spec: 0.35, glsl: FROZEN });
  k.mat('sisal', { tex: 'sisal', color: '#d99ac0', color2: '#8a4f94', scale: 5, surf: 'scratch', double: true });  k.mat('boostramp', { tex: 'hazard', color: C.gold, color2: '#2a2348', scale: 5, surf: 'ramp' });
  // bones, ice, planks, shop
  k.mat('bone', { color: '#ffe0a6', spec: 0.12, glsl: BONE }); k.mat('ice', { tex: 'ice', color: '#93cdf0', color2: '#4f97cf', color3: '#6fb6e4', scale: 14, spec: 0.5, surf: 'ice', glsl: UNDER }); k.mat('snow', { tex: 'snow', color: '#eef7ff', color2: '#b7d3ee', surf: 'road' });
  k.mat('snowSide', { color: '#b9dcf2' }); k.mat('iceWall', { tex: 'rock', color: '#5b8fc6', color2: '#335f9c', scale: 18, surf: 'slick' });
  k.mat('tongue', { color: '#ffffff', spec: 0.5, glsl: TONGUE }); k.mat('paper', { color: '#ffffff', emissive: 0.34 }); k.mat('polar', { color: '#ffffff', ink: 0.3, surf: 'slick', glsl: POLE }); k.mat('stickers', { color: '#2a3f86', ink: 0.4, glsl: STICKERS }); k.mat('aurora', { color: '#ffffff', shade: 'glow', emissive: 0.35, ink: 0, glsl: AURORA });
  k.mat('shallow', { tex: 'sand', color: '#9be6ea', color2: '#5cc4d8', scale: 5, surf: 'puddle', spec: 0.4, glsl: caustics(1.3, 0.3) }); k.mat('plank', { tex: 'planks', color: '#d9a064', color2: '#8a5a38', scale: 6 }); k.mat('sand', { tex: 'sand', color: C.sand, color2: '#c9a873', glsl: caustics(0.5) }); k.mat('rock', { tex: 'rock', color: '#5d7f93', color2: '#39576d' });
  k.mat('shopfloor', { tex: 'checker', color: '#ffe9c4', color2: '#f7b7a3', color3: '#e59c86', scale: 8, spec: 0.3, emissive: 0.06 }); k.mat('shopwall', { tex: 'stripes', color: '#fff1d6', color2: '#ffc9a0', scale: 9, emissive: 0.16 });
  // pictures that move
  k.mat('swim', { color: '#ffffff', shade: 'unlit', ink: 0.4, glsl: SWIM }); k.mat('bubbles', { color: '#ffffff', shade: 'glow', emissive: 0.3, ink: 0.6, glsl: BUBBLES }); k.mat('beach', { color: '#ffffff', glsl: BEACH }); k.mat('town', { color: '#ffffff', shade: 'unlit', ink: 0, glsl: TOWN });
  k.mat('wet', { color: '#3b2418', shade: 'glass', alpha: 0.4, ink: 0 }); k.mat('chalk', { color: '#fff7ea', ink: 0 }); k.mat('tankglass', { color: '#9feaff', shade: 'glass', alpha: 0.1 }); k.mat('tankwater', { color: '#1d8fb4', shade: 'glass', alpha: 0.34 }); k.mat('beam', { color: '#ffeab0', shade: 'glow', emissive: 0.1, alpha: 0.26, double: true, ink: 0, glsl: BEAM }); k.mat('beachball', { tex: 'stripes', color: '#fff6e6', color2: '#ff6f61', scale: 3 });
  k.mat('kelp', { color: '#3f9a63', double: true, sway: 0.03, glsl: caustics(0.5, 0.2) });
  k.mat('flagcloth', { tex: 'checker', color: '#fff7e6', color2: '#141a33', color3: '#141a33', scale: 5.6, double: true, sway: 0.05 });
  k.mat('finish', { tex: 'checker', color: '#fff7e6', color2: '#20263f', color3: '#20263f', scale: 4 });
  // the animals
  k.mat('eye', { color: '#fdfcf2', spec: 0.6, ink: 1, glsl: watching() }); k.mat('ottoEye', { color: '#ffd98a', spec: 0.6, glsl: watching(true) });
  k.mat('octo', { color: '#ff6a5c', spec: 0.3, surf: 'road', glsl: CHROMA }); k.mat('octoPale', { color: '#8d6fd6', spec: 0.3, glsl: CHROMA });
  k.mat('jellyPink', { color: '#ff7cc4', shade: 'glow', emissive: 0.75, ink: 0.6, glsl: LANTERN }); k.mat('jellyViolet', { color: '#9d86ff', shade: 'glow', emissive: 0.75, ink: 0.6, glsl: LANTERN }); k.mat('ribbon', { color: '#ffb8e4', shade: 'glow', emissive: 0.35, double: true, alpha: 0.55, sway: 0.03 });
}

/** What a shape may be asked for besides its paint. */
interface Form { round?: number; seg?: number; sides?: number; part?: number; squash?: number; r2?: number; arc?: number; open?: boolean }
type Opt = Partial<Prim> & Form;
/** Paint shorthands: `flat('#hex', [x, y, z])`. */
export const flat = (tint: Hex, at?: V3, o: Opt = {}): Prim & Form => ({ mat: 'flat', tint, at, ...o });
export const shine = (tint: Hex, at?: V3, o: Opt = {}): Prim & Form => ({ mat: 'shine', tint, at, ...o });
export const lamp = (tint: Hex, at?: V3, o: Opt = {}): Prim & Form => ({ mat: 'lamp', tint, at, solid: false, ...o });
export const bone = (at?: V3, o: Opt = {}): Prim & Form => ({ mat: 'bone', at, ...o });

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#050a22', mid: '#1b3f74', bottom: '#081428', stars: { amount: 0.9, color: '#e4edff', twinkle: 0.7 }, disc: { dir: MOON, size: 0.15, color: '#fff3d0', glow: 0.42, kind: 'moon' }, clouds: { color: '#3a5f9a', shadow: '#1a3364', amount: 0.32, speed: 0.6, style: 'puffy' }, glsl: SKY },
  fog: { color: '#0f3a63', near: 70, far: 430, max: 0.82 },
  sun: { dir: [-0.3, 0.86, -0.42], color: '#a9caff', intensity: 0.8, shadow: '#141c56', shadowStrength: 0.6 },
  ambient: { sky: '#86b2ec', ground: '#3f4f9c', intensity: 0.78 },
  shade: { steps: 3, softness: 0.06, hatch: 'halftone', hatchStrength: 0.14, rim: 0.55, rimColor: '#8fefff', ao: 0.55, brush: 0.75 },
  ink: { color: '#060a20', width: 1.7, strength: 0.9, fadeNear: 80, fadeFar: 330 },
  bloom: { strength: 0.65, threshold: 0.92, radius: 0.8 },
  grade: { exposure: 1.06, contrast: 1.05, saturation: 1.14, temperature: -0.12, vignette: 0.3, paper: 0.28 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#bfefff' }],
};
