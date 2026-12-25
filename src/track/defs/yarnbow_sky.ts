// The sky of Yarnbow Road, painted by a shader: spilled milk that has become a galaxy, two nebulae that really exist (the Cat's Paw and the Cat's Eye), and a red dwarf that behaves
// like a laser pointer. Colours are linear light. Directions: x = left on the map, z = up the map; the glide after the corkscrew looks toward (-0.14, z -0.99).
import type { V3 } from '../../core/types.ts';

/** The spilled milk is a spiral on a tilted disc: direction of its middle, how flat it lies, how far it is turned. The outer arm begins where the saucer pours. */
const GC: V3 = [-0.116, -0.56, -0.82], FLAT = 1.6, TURN = -5.164;
/** Direction in which the middle of that arm is seen, `r` = distance from the core (1.45 = where it begins). */
export function milkyArm(r: number): V3 {
  const th = -(4.3 * Math.log(r + 0.05) + TURN) / 2, x = r * Math.cos(th), y = (r * Math.sin(th)) / FLAT, a = -(0.94 * x - 0.34 * y), b = 0.34 * x + 0.94 * y, l = Math.hypot(GC[0], GC[2]), u: V3 = [GC[2] / l, 0, -GC[0] / l], v: V3 = [GC[1] * u[2], GC[2] * u[0] - GC[0] * u[2], -GC[1] * u[0]];
  const d: V3 = [GC[0] + u[0] * a + v[0] * b, GC[1] + v[1] * b, GC[2] + u[2] * a + v[2] * b], n = Math.hypot(...d); return [d[0] / n, d[1] / n, d[2] / n];
}

const STARS = (cells: string, share: string, size: string, bright: string): string => /* glsl */ `
  { vec3 p = dir*${cells}, id = floor(p), f = fract(p)-.5; float h = hash31(id); if(h > 1.-${share}){ float a = fract(h*917.3), tw = .62+.38*sin(time*(.7+3.*a)+h*900.); vec3 o = (vec3(fract(h*131.),fract(h*293.),fract(h*437.))-.5)*.5; float d = length(f-o), r = ${size}*(.6+.8*a);
    vec3 tint = a < .3 ? vec3(1.,.62,.84) : a < .55 ? vec3(.62,.80,1.) : vec3(1.,.95,.84); col += tint*smoothstep(r, r*.25, d)*tw*${bright}; } }`;

/** Where the road climbs the pole there is nothing ahead but sky: exactly there hangs a grin. `up` is up for those who are climbing. */
const [GRIN, GRIN_R, GRIN_U] = ((): string[] => { const a = (102 * Math.PI) / 180, e = (72.5 * Math.PI) / 180, v = (...p: number[]): string => `vec3(${p.map((x) => x.toFixed(4)).join(',')})`; return [v(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), v(-Math.cos(a), 0, Math.sin(a)), v(-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a))]; })();

export const SKY = /* glsl */ `
  float y = dir.y; vec3 col = mix(vec3(.009,.004,.050), vec3(.036,.009,.118), smoothstep(-.95,.05,y)); col = mix(col, vec3(.009,.007,.066), smoothstep(.10,.75,y));
  // clouds of gas: magenta with a hot core and threads of light in it, teal where it thins out
  vec3 w = dir*1.9 + .75*vec3(noise3(dir*2.7), noise3(dir*2.7+9.), noise3(dir*2.7+19.)); float n = fbm3(w), m = fbm3(w*1.7+31.), t3 = fbm3(w*3.1+5.), gas = smoothstep(.42,.78,n), vein = pow(1.-abs(2.*t3-1.), 7.);
  col += mix(vec3(.22,.016,.34), vec3(.95,.07,.42), gas)*gas*gas*(.42+1.15*vein); col += vec3(1.,.48,.30)*smoothstep(.64,.84,n)*vein*.42; col += mix(vec3(.010,.10,.34), vec3(.03,.42,.52), vein)*smoothstep(.46,.80,m)*(1.-gas*.7)*(.38+.75*vein); col *= .62+.62*smoothstep(.28,.70,t3);
  ${STARS('74.', '.070', '.18', '1.35')}
  ${STARS('150.', '(.035+.10*gas)', '.25', '.60')}
  // sparkles with four points
  { vec3 id = floor(dir*9.); float h = hash31(id+3.); if(h > .74){ vec3 P = id+.5+(vec3(fract(h*71.),fract(h*173.),fract(h*311.))-.5)*.2; if(abs(length(P)-9.) < .3){ vec3 c = normalize(P), u = normalize(cross(vec3(0.,1.,0.), c)), v = cross(c, u); vec2 q = vec2(dot(dir,u), dot(dir,v))*76.; float s = .55+.45*sin(time*1.7+h*600.); q /= .5+.75*s*fract(h*57.)+.25; float g = exp(-abs(q.x*q.y)*9.)*smoothstep(1.5,0.,length(q)); col += vec3(1.,.93,.80)*g*1.1; } } }
  vec3 cream = vec3(1.05,.93,.74), shade = vec3(.62,.42,.80);
  // a river of milk around the whole sky, thin and full of stars
  { vec3 nb = normalize(vec3(.955,.12,-.28)); float d = dot(dir,nb) + (noise3(dir*2.6+40.)-.5)*.22; float b = smoothstep(.20,.0,abs(d)), g = fbm3(dir*7.+60.), lane = smoothstep(.055,.0,abs(d+.03+(g-.5)*.16)); col = mix(col, vec3(.030,.010,.080), lane*b*.75); col += mix(vec3(.30,.20,.95), vec3(1.10,.80,.86), smoothstep(.40,.78,g))*b*b*(.07+.46*smoothstep(.38,.80,g))*(1.-.85*lane); vec3 p = dir*120., id = floor(p); float h = hash31(id+70.); if(h > 1.-.26*b) col += cream*smoothstep(.32,.05,length(fract(p)-.5))*(.35+.6*fract(h*53.))*(1.-.6*lane); }
  // the spill: a galaxy with two thick arms and drops
  { vec3 gc = normalize(vec3(${GC.join(',')})); float k = dot(dir,gc); if(k > .12){ vec3 u = normalize(cross(vec3(0.,1.,0.), gc)), v = cross(gc,u); vec2 p = vec2(dot(dir,u), dot(dir,v))/k; p.x = -p.x; p = mat2(.94,-.34,.34,.94)*p; vec2 q = p*vec2(1.,${FLAT.toFixed(2)}); float r = length(q), th = atan(q.y,q.x);
    float wob = (noise(q*5.+3.)-.5)*.42 + (noise(q*13.)-.5)*.14, a = th*2. + log(r+.05)*4.3 + ${TURN} + wob; float arm = .5+.5*cos(a), thick = arm - .24 - .75*smoothstep(.05,1.55,r) + wob*.25*smoothstep(1.4,.7,r); thick -= .10*smoothstep(1.25,1.60,r); thick = max(thick, 1.1-r*3.6);
    float edge = smoothstep(.0,.022,thick), body = smoothstep(.05,.075,thick + .05*cos(a+1.1)); vec3 milk = mix(shade, cream, body); milk += cream*.35*smoothstep(.20,.235,thick)*(1.-smoothstep(.27,.30,thick)); { float curl = sin(a*2. + log(r+.06)*9. + noise(q*3.)*2.); milk = mix(milk, mix(shade,cream,.55), smoothstep(.93,.985,curl)*smoothstep(.12,.30,thick)*.75); float fold = .5+.5*sin(a + log(r+.06)*5.2 + noise(q*2.6)*2.6); milk = mix(milk*vec3(.86,.77,.93), milk, smoothstep(.10,.62,fold)); milk += vec3(.16,.15,.13)*smoothstep(.86,.97,fold)*body; }
    // breakfast: stars of cereal float in it and turn slowly, those too close to the shore are left out (k0: how deep the milk is in the middle of one)
    if(thick > .10){ vec2 c = q*6.4, id = floor(c), z = fract(c)-.5; float h = hash21(id+23.); if(h > .52){ vec2 o = (vec2(fract(h*41.),fract(h*83.))-.5)*.44, qc = (id+.5+o)/6.4; z -= o; float rc = length(qc), wc = (noise(qc*5.+3.)-.5)*.42 + (noise(qc*13.)-.5)*.14, k0 = .26+.5*cos(atan(qc.y,qc.x)*2. + log(rc+.05)*4.3 + ${TURN} + wc) - .75*smoothstep(.05,1.55,rc) + wc*.25*smoothstep(1.4,.7,rc) - .10*smoothstep(1.25,1.60,rc);
      float R = .15+.07*fract(h*57.), t0 = h*50. + time*.22*(h > .76 ? 1. : -1.), in_ = step(.24, max(k0, 1.1-rc*3.6)); vec2 z2 = z+vec2(-.022,.040);
      float s = length(z) - R*(.76+.24*cos(5.*atan(z.y,z.x)+t0*5.)), s2 = length(z2) - R*(.76+.24*cos(5.*atan(z2.y,z2.x)+t0*5.)), g = fract(h*311.); vec3 tint = g < .3 ? vec3(1.,.66,.14) : g < .55 ? vec3(1.,.36,.55) : g < .8 ? vec3(.34,.62,1.) : vec3(.42,.86,.50);
      milk = mix(milk, shade*.92, smoothstep(.030,-.020,s2)*.60*in_); milk = mix(milk, tint*(.86+.30*smoothstep(-.02,-.09,s)), smoothstep(.012,-.012,s)*in_); } }
    col += vec3(.60,.36,.72)*.34*exp(-r*2.1)*(1.-edge); col = mix(col, milk*mix(1.,.80,smoothstep(.2,1.3,r)), edge);
    vec2 c = p*8.5, id = floor(c), f = fract(c)-.5; float h = hash21(id+11.), dr = length(f-(vec2(fract(h*37.),fract(h*91.))-.5)*.5), rr = .07+.20*fract(h*53.); if(h > .56 && r > .35 && r < 1.9){ float e = smoothstep(rr,rr-.04,dr)*(1.-edge); col = mix(col, mix(shade,cream,smoothstep(rr*.55,rr*.4,length(f-(vec2(fract(h*37.),fract(h*91.))-.5)*.5+vec2(.03,-.04)))*.8+.2), e); }
  } }
  // the Cat's Paw nebula
  { vec3 c = normalize(vec3(-.90,.20,.18)); float k = dot(dir,c); if(k > .5){ vec3 u = normalize(cross(vec3(0.,1.,0.), c)), v = cross(c,u); vec2 p = vec2(dot(dir,u), dot(dir,v))/k*4.4; p += (vec2(noise(p*2.4), noise(p*2.4+7.))-.5)*.30; p = mat2(.95,.31,-.31,.95)*p;
    float d = length((p-vec2(0.,-.30))*vec2(.92,1.12))-.40; d = min(d, length((p-vec2(-.60,.12))*vec2(1.15,.9))-.20); d = min(d, length((p-vec2(-.23,.50))*vec2(1.15,.9))-.215); d = min(d, length((p-vec2(.23,.50))*vec2(1.15,.9))-.215); d = min(d, length((p-vec2(.60,.12))*vec2(1.15,.9))-.20);
    float g = smoothstep(.16,-.14,d); col = mix(col, col*.35, g*.8); col += (vec3(1.,.13,.40)*g*.95 + vec3(1.,.62,.66)*smoothstep(.05,.0,abs(d))*.42)*(.45+.9*noise(p*5.)); } }
  // the Cat's Eye nebula: shells of gas round a slit; it blinks
  { vec3 c = normalize(vec3(.93,.30,.36)); float k = dot(dir,c); if(k > .7){ vec3 u = normalize(cross(vec3(0.,1.,0.), c)), v = cross(c,u); vec2 p = vec2(dot(dir,u), dot(dir,v))/k*6.6; float open = 1.-.96*smoothstep(.965,.985,sin(time*.42)*.5+.5); vec2 q = vec2(p.x, p.y/max(open,.05)); float r = length(q);
    float lid = 1.-smoothstep(.86,1.02,length(vec2(q.x*.80, q.y*1.45))), ring = .5+.5*cos(r*26.-time*.5+noise(q*4.)*3.); vec3 g = mix(vec3(.10,.85,.62), vec3(.95,.80,.20), smoothstep(.7,.15,r)); float slit = smoothstep(.03,-.03,abs(q.x)-.17*sqrt(max(0.,1.-q.y*q.y*2.2)));
    col = mix(col, g*(.42+.30*ring)*(1.-.94*slit), lid*.92); col += vec3(.25,.75,.85)*exp(-abs(r-1.12)*7.)*.16*open; col += vec3(1.)*smoothstep(.10,.05,length(q-vec2(-.26,.28)))*lid; } }
  // at first it is only a crescent moon lying on its back. Then it has teeth, then eyes, for a moment there is a whole cat; in the end the grin is left over
  { float k = dot(dir,${GRIN}); if(k > .84){ vec2 p = vec2(dot(dir,${GRIN_R}), dot(dir,${GRIN_U}))/k*3.3; p.y += .03*sin(time*.8); float ph = fract(time*.078), cat = smoothstep(.22,.36,ph)*smoothstep(.90,.74,ph), look = smoothstep(.06,.11,ph)*smoothstep(.97,.92,ph)*(1.-.96*smoothstep(.985,.995,.5+.5*sin(time*1.7)));
    vec2 w2 = p + (vec2(noise(p*3.), noise(p*3.+9.))-.5)*.05; float ax = abs(w2.x), dust = .45+.75*noise(p*26.);
    // the cat: a round head, two ears, stripes and whiskers, all of it only dust
    float head = length((w2-vec2(0.,.20))*vec2(.90,1.))-1.12, ear = max(dot(vec2(ax,w2.y)-vec2(.98,1.02), vec2(.93,.36)), dot(vec2(ax,w2.y)-vec2(.30,1.20), vec2(-.72,.69))); ear = max(ear, .55-w2.y); head = min(head, ear);
    float str = 0.; for(int i = 0; i < 3; i++){ float fi = float(i); str = max(str, smoothstep(.055,.02,abs(ax-.17*fi-.02*sin(w2.y*9.)))*smoothstep(.62+.05*fi,.74,w2.y)*smoothstep(1.24-.08*fi,1.02,w2.y)); vec2 q = vec2(ax-1.24, w2.y-.36+.27*fi); str = max(str, smoothstep(.050,.015,abs(q.y+.25*q.x))*smoothstep(-.42,-.30,q.x)); }
    float inside = smoothstep(.02,-.05,head); col = mix(col, vec3(.10,.012,.20), inside*cat*.62); col += (vec3(.85,.20,.78)*str*inside*dust*.75 + vec3(.80,.45,1.)*(smoothstep(.030,.004,abs(head))*.55 + exp(-abs(head)*9.)*.20)*dust)*cat;
    for(int i = 0; i < 3; i++){ float fi = float(i); vec2 q = vec2(ax-.62, w2.y+.02+.10*fi); q.y -= q.x*(.16-.15*fi) + q.x*q.x*.05; col += vec3(1.,.90,.80)*smoothstep(.012,.003,abs(q.y))*smoothstep(0.,.10,q.x)*smoothstep(1.20,.70,q.x)*.5*cat; }
    { vec2 q = vec2(abs(p.x), p.y+.06); float nose = max(q.x*.80+(-q.y)*.60-.055, q.y-.035); col = mix(col, vec3(1.,.30,.50), smoothstep(.012,-.006,nose)*cat); }
    // the eyes
    { vec2 e = vec2(abs(p.x)-.44, p.y-.36); e = vec2(e.x*.97 - e.y*.24, e.x*.24 + e.y*.97); float al = max(length(e-vec2(0.,-.13*look-.02))-.30, length(e-vec2(0.,.13*look+.02))-.30) + .30*(1.-look)*.6, in_ = smoothstep(.012,-.010,al)*step(.02,look), r = length(e*vec2(1.,1.25)); vec3 g = mix(vec3(1.,.86,.12), vec3(.14,.86,.34), smoothstep(.04,.26,r)); vec2 z = e-vec2(.030*sin(time*.6)*sign(p.x), -.03); g *= 1.-.95*smoothstep(.012,-.012,abs(z.x)-.052*sqrt(max(0.,1.-z.y*z.y*30.))); g += vec3(1.)*smoothstep(.030,.015,length(e-vec2(-.07*sign(p.x),.07))); col = mix(col, g*.95, in_); col += vec3(.45,.95,.25)*exp(-max(al,0.)*13.)*.22*look; }
    // the grin
    { float d = max(length(p-vec2(0.,.50))-1.15, 1.36-length(p-vec2(0.,1.02))), a = atan(p.x, .76-p.y), z = abs(fract(a*6.+.25)-.5)*2., tooth = abs(length(p-vec2(0.,.76))-1.255 + (z-.5)*.20*max(0.,1.-p.x*p.x*.85)); vec3 milk = vec3(1.02,.93,.76)*(.80+.24*smoothstep(-.62,-.30,p.y)); milk = mix(vec3(.24,.07,.36), milk, smoothstep(.006,.020,tooth)); col = mix(col, milk, smoothstep(.010,-.012,d)); col += vec3(1.,.62,.72)*exp(-max(d,0.)*9.)*.30; }
  } }
  // shooting stars. If you look closely they are fish
  for(int j = 0; j < 2; j++){ float T = time*(j == 0 ? .23 : .157) + float(j)*.5, i = floor(T) + float(j)*50., f = fract(T)*(j == 0 ? 4.4 : 6.4); if(f < 1.){ vec3 c = normalize(vec3(hash21(vec2(i,1.))-.5, .06+.42*hash21(vec2(i,2.)), hash21(vec2(i,5.))-.5)); float k = dot(dir,c); if(k > .5){
    vec3 u = normalize(cross(vec3(0.,1.,0.), c)), v = cross(c,u); float an = -.5+hash21(vec2(i,9.))*.7, sg = hash21(vec2(i,12.)) < .5 ? -1. : 1.; vec2 p = vec2(dot(dir,u)*sg, dot(dir,v))/k; p = vec2(cos(an)*p.x - sin(an)*p.y, sin(an)*p.x + cos(an)*p.y); p.x -= mix(-.75,.75,f); p.y += p.x*p.x*.12;
    float in_ = smoothstep(0.,.12,f)*smoothstep(1.,.75,f), fish = min(length(p*vec2(1.,2.1))-.017, max(abs(p.y)-(-p.x-.008)*.62, abs(p.x+.022)-.011)); float tail = p.x < 0. ? exp(p.x*5.5)*smoothstep(.0085*(1.+p.x), .0, abs(p.y+.0016*sin(p.x*120.+time*9.))) : 0.;
    col += (vec3(1.,.72,.34)*smoothstep(.0022,-.001,fish)*1.5 + vec3(1.,.80,.55)*tail*.75 + vec3(1.,.55,.25)*exp(-max(fish,0.)*60.)*.30)*in_; } } }
  // the red dwarf: rests, trembles, darts away
  { float t = floor(time*.45), f = smoothstep(.0,.10,fract(time*.45)); vec2 a = vec2(hash21(vec2(t,3.)),hash21(vec2(t,8.))), b = vec2(hash21(vec2(t+1.,3.)),hash21(vec2(t+1.,8.))); vec2 o = mix(a,b,f) + .012*vec2(sin(time*31.),cos(time*27.)); vec3 c = normalize(vec3(-.42+.34*o.x, .16+.20*o.y, 1.)); float d = acos(clamp(dot(dir,c),-1.,1.)); col += vec3(1.,.03,.05)*(smoothstep(.0085,.0055,d)*3.2 + exp(-d*46.)*.62); }
  return col;`;
