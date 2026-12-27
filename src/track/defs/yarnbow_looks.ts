// How Yarnbow Road looks: light and every material. The sky has its own file.
import type { DeepPartial, StyleSpec } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { at, CHIN_Y, HOLE, M, POLE_L } from './yarnbow_plan.ts';
import { from, turn } from './yarnbow_shapes.ts';
import { SKY } from './yarnbow_sky.ts';

export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#1a0f4a', mid: '#4a1f7a', bottom: '#160a3a', glsl: SKY },
  fog: { color: '#2c1466', near: 320, far: 1500, max: 0.42 },
  sun: { dir: [0.35, 0.8, 0.45], color: '#fff0dc', intensity: 0.8, shadow: '#5b3cc0', shadowStrength: 0.5 },
  ambient: { sky: '#cdbcff', ground: '#8a5fd0', intensity: 0.58 },
  ink: { color: '#1b0b3c', width: 1.6, strength: 0.85 },
  bloom: { strength: 0.55, threshold: 0.95, radius: 0.8 },
  grade: { vignette: 0.24, paper: 0.12, saturation: 1.14 },
};

/** The seven yarns, red to violet. */
export const YARN = ['#ff5d6c', '#ff9a3d', '#ffd84a', '#6fd673', '#45bdf0', '#6f7df2', '#d06be8'];

/** A cat drawn in stars and thin lines, seen from its right side; `legs` says where the four paws are. The whole number in front of uv.x tells the cats apart. */
const starCat = (body: string, legs: string): string => /* glsl */ `
  float id = floor(uv.x+.001); vec2 q = (vec2(fract(uv.x+.0005), uv.y)-vec2(.5,.42))*vec2(2.7,2.05); float ph = time*8.2 + id*2.3; vec2 A[20], B[20];
  ${body}
  A[0]=hip; B[0]=mid; A[1]=mid; B[1]=sho; A[2]=sho; B[2]=nek; A[3]=nek; B[3]=hd+vec2(-.13,.10); A[4]=hd+vec2(-.13,.10); B[4]=hd+vec2(-.11,.30); A[5]=B[4]; B[5]=hd+vec2(.01,.17); A[6]=B[5]; B[6]=hd+vec2(.13,.29); A[7]=B[6]; B[7]=hd+vec2(.16,.07); A[8]=B[7]; B[8]=hd+vec2(.10,-.09); A[9]=B[8]; B[9]=nek+vec2(.05,-.12);
  A[10]=hip; B[10]=t1; A[11]=t1; B[11]=t2;
  ${legs}
  float line = 0., star = 0.; for(int i=0;i<20;i++){ vec2 pa = q-A[i], ba = B[i]-A[i]; float h = clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.), d = length(pa-ba*h); line = max(line, smoothstep(.013,.004,d)*.62 + exp(-d*34.)*.16); vec2 s = q-B[i]; float l = length(s), tw = .72+.28*sin(time*3.+float(i)*2.4+id), z = .020+.016*fract(float(i)*.618); star = max(star, smoothstep(z,z*.45,l)*tw + exp(-abs(s.x*s.y)*5200.)*smoothstep(z*4.4,0.,l)*.8*tw); }
  vec3 tint = id < .5 ? vec3(1.,.90,.62) : id < 1.5 ? vec3(.62,.90,1.) : id < 2.5 ? vec3(1.,.66,.86) : vec3(.78,1.,.76); albedo = mix(tint, vec3(1.), clamp(star,0.,1.)*.7); alpha = clamp(line+star, 0., 1.);`;
const RUN = starCat(`float bob = .05*sin(ph), st = .5+.5*sin(ph); vec2 hip = vec2(-.50,.10-bob), mid = vec2(-.06,.17+.05*sin(ph+1.6)), sho = vec2(.36,.12+bob), nek = vec2(.56,.27+bob), hd = vec2(.74,.36+bob*.6), t1 = vec2(-.80,.26+.06*sin(ph-1.)), t2 = vec2(-1.12,.34+.12*sin(ph-2.));`,
  `for(int k=0;k<4;k++){ float f = float(k), front = k<2 ? 1. : 0.; vec2 top = front>.5 ? sho : hip; float a = ph + (front>.5 ? 0. : 3.4) + (k==1||k==3 ? .55 : 0.), sw = sin(a)*.95, li = max(0.,cos(a)); vec2 knee = top + .27*vec2(sin(sw), -cos(sw)) + vec2(front>.5?.03:-.03, 0.); float sw2 = sw + (front>.5 ? -1.1 : 1.0)*li; A[12+k*2] = top; B[12+k*2] = knee; A[13+k*2] = knee; B[13+k*2] = knee + .28*vec2(sin(sw2), -cos(sw2)); }`);
const SIT = starCat(`float br = .012*sin(time*1.6+id); vec2 hip = vec2(-.34,-.42), mid = vec2(-.30,-.02+br), sho = vec2(.06,.22+br), nek = vec2(.14,.42+br), hd = vec2(.22,.56+br+.02*sin(time*.9+id*2.)), t1 = vec2(-.72,-.44), t2 = vec2(-.94+.05*sin(time*1.3+id),-.20);`,
  `A[12]=sho; B[12]=vec2(.17,-.14); A[13]=B[12]; B[13]=vec2(.18,-.50); A[14]=sho+vec2(-.05,-.10); B[14]=vec2(.02,-.18); A[15]=B[14]; B[15]=vec2(.05,-.50); A[16]=hip; B[16]=vec2(-.02,-.30); A[17]=B[16]; B[17]=vec2(-.12,-.50); A[18]=hip; B[18]=vec2(-.12,-.50); A[19]=t2; B[19]=t2+vec2(.03,.16);`);

/** The last straight, from the last bend to the line: there one arrow of light follows close behind the other. */
export const HOME = 'smoothstep(-160.,-138.,wpos.z)*step(wpos.z,1.)*step(150.,abs(wpos.x))*step(52.,wpos.y)*step(wpos.y,76.)';
/** Where stitch (col, row) stands between two arrows: 1 = the tip of the arrow is on it. The tail follows behind. */
const RUNNING = `float home = ${HOME}, run = fract((row + 1.1*abs(col-10.))/mix(104., 26., step(.5,home)) - time*mix(1.12, 3.4, step(.5,home)));`;
/**
 * The road. Dyed deep, so that light can be seen on it: an arrow of light runs ahead along the stitches every two seconds, the stitches round the runner wake up, and a few always glitter.
 * uv counts tiles of 21 x 27 stitches. Each stitch is a V, so its row bends with the distance from the middle of its column: whole stitches light up, never half ones.
 */
const ROAD = /* glsl */ `vec2 st = uv*21.; float col = floor(st.x), row = floor((st.y - 2.23*abs(fract(st.x)-.5) + .474)*1.2857), h = hash21(vec2(col, mod(row, 513.))), h2 = fract(h*57.31), d = distance(wpos, cameraPosition); ${RUNNING}
  vec3 dye = max(mix(vec3(luma(albedo)), albedo, 1.08), 0.); albedo = dye*(.44 + .10*dye);
  float wave = pow(run, mix(15., 3.5, step(.5,home))), on = smoothstep(0., .15, smoothstep(34.,10.,d)*.62 - h2)*smoothstep(3.,9.,d)*(.6+.4*sin(time*5.+h*60.));
  float glint = step(.972, h)*pow(.5+.5*sin(time*(2.+3.*h2) + h*900.), 6.)*smoothstep(120.,40.,d);
  emissive += dye*(.10 + .85*wave + .42*on + 1.5*glint) + vec3(1.,.92,.80)*(.34*pow(run, mix(60., 9., step(.5,home))) + .30*glint);`;
/** Saturn's ring is wool too, but its light goes round like dust: every column of stitches has a spark of its own, and the inner ones are faster. uv counts tiles of 16 x 20 stitches. */
const RING = /* glsl */ `vec2 st = uv*16.; float b = uv.x*9., col = floor(st.x), row = floor((st.y - 2.23*abs(fract(st.x)-.5) + .474)*1.25), h = hash21(vec2(col, mod(row, 511.))), hc = hash11(col*1.7+3.);
  vec3 c = b < 2.2 ? vec3(.86,.05,.20) : b < 4.6 ? vec3(1.,.33,.03) : b < 6. ? vec3(1.,.70,.28) : b < 9.6 ? vec3(.93,.20,.03) : b < 11.4 ? vec3(1.,.70,.28) : b < 14.4 ? vec3(.74,.05,.28) : vec3(1.,.36,.05); vec3 dye = albedo*c; albedo = dye*(.46+.10*dye);
  float run = fract(row/84. + hc - time*(.75+.05*col)), glint = step(.975, h)*pow(.5+.5*sin(time*(2.+3.*hc) + h*900.), 6.); emissive += dye*(.12 + 1.15*pow(run, 11.) + 1.6*glint) + vec3(1.,.86,.62)*(.42*pow(run, 40.) + .35*glint);`;

/** Planets have a little air around them: their edge glows in their own colour, and far away they shine through the haze by themselves. */
const RIM = /* glsl */ `vec3 v = wpos-cameraPosition; float l = length(v), f = 1.-abs(dot(n, v/l)), far = smoothstep(90.,420.,l); albedo = max(mix(vec3(luma(albedo)), albedo, 1.+.35*far), 0.); emissive += albedo*(.06 + .34*far + .9*f*f*f) + vec3(.55,.45,1.)*pow(f,5.)*.45;`;

/** Cats made of night: whatever part of them you look at shows stars behind it. */
const NIGHT = /* glsl */ `vec3 d = normalize(wpos-cameraPosition); float rim = pow(1.-abs(dot(n,d)), 2.4); vec3 p = d*46., id = floor(p); float h = hash31(id), f = length(fract(p)-.5); vec3 p2 = d*96., id2 = floor(p2); float h2 = hash31(id2+5.); float s = h > .90 ? smoothstep(.36,.06,f)*(.55+.45*sin(time*2.2+h*777.)) : 0.; s += h2 > .93 ? smoothstep(.34,.1,length(fract(p2)-.5))*.5 : 0.;
    float g = fbm3(d*5.+vec3(0.,time*.02,0.)); albedo = mix(vec3(.030,.018,.170), vec3(.30,.040,.36), smoothstep(.35,.75,g)); emissive = albedo*.55 + vec3(1.,.93,.80)*s*1.1 + vec3(.62,.42,1.)*rim*.95;`;

/** `turned` gets the text of every shader whose lights run along the road, for a track on which they run the other way. */
export function materials(k: TrackKit, turned = (glsl: string): string => glsl): void {
  k.mat('rainbow', { tex: 'rainbow', color: '#ffffff', foot: 'yarn', glsl: turned(ROAD) });
  k.mat('purl', { tex: 'knit', color: '#ffffff', scale: 9, foot: 'yarn', glsl: 'emissive += albedo*.20;' }); // always tinted, see `knit`
  k.mat('cord', { tex: 'yarn', color: '#fff3d6', scale: 2.2, emissive: 0.42, emissiveColor: '#ffe9c0' });
  k.mat('ring', { tex: 'knit', color: '#ffffff', scale: 9, foot: 'yarn', glsl: turned(RING) });
  // stars on the edges of the road: gold, and they flash when the arrow passes. uv.y counts stitches as on the road
  k.mat('stud', { color: '#ffffff', shade: 'glow', emissive: 0.2, glsl: turned(`float col = 21., row = uv.y*1.9286; ${RUNNING} float w = pow(run, mix(9., 3., step(.5,home))), lit = .62+.5*dot(n, normalize(vec3(.3,.85,.35))); albedo = mix(vec3(1.02,.60,.13)*lit, vec3(1.7,1.42,.92), w);`) });
  k.mat('yarn', { tex: 'yarn', color: '#ffffff', scale: 16, foot: 'yarn', glsl: RIM });
  { const o = at(M.pole), v = (p: number[]): string => `vec3(${p.map((x) => x.toFixed(3)).join(',')})`; // the planet with a moth hole: whatever lies inside the hole is not drawn
    k.mat('pole', { tex: 'yarn', color: '#35c9bd', scale: 16, foot: 'yarn', glsl: `vec3 q = wpos - ${v(from(o, CHIN_Y, POLE_L / 2, HOLE.left, HOLE.up))}, d = ${v(turn(o, 1, 0, 0))}; if(length(q - d*dot(q,d)) < ${HOLE.r.toFixed(2)}) discard;` }); }
  // home: the sea is yarn, the continents are a sleeping cat, a fish and a paw, the poles are cream. It turns slowly
  k.mat('earth', { tex: 'yarn', color: '#4aa8ff', scale: 16, foot: 'yarn', glsl: `float la = asin(clamp(n.y,-1.,1.)), lo = atan(n.x,n.z) + time*.045 - 2.3, c = cos(la), d = 9.; vec2 p, q; float w = (noise(vec2(lo*7.,la*7.))-.5)*.05;
    p = vec2((mod(lo+3.1416,6.2832)-3.1416)*c, la-.05); d = min(d, (length(p*vec2(.66,1.))-.30)); q = p-vec2(.44,.10); d = min(d, length(q)-.21); q = vec2(abs(q.x)-.12, q.y-.17); d = min(d, max(abs(q.x)*1.7+q.y-.17, -q.y-.06)); q = p-vec2(-.30,-.10); d = min(d, max(abs(length(q)-.32)-.06, q.y-.10));
    p = vec2((mod(lo+1.05,6.2832)-3.1416)*c, la+.20); d = min(d, length(p*vec2(.62,1.))-.20); q = p-vec2(-.42,0.); d = min(d, max(abs(q.y)-.20+(q.x+.06)*.9, abs(q.x)-.15));
    p = vec2((mod(lo+5.2,6.2832)-3.1416)*c, la-.18); d = min(d, length((p-vec2(0.,-.14))*vec2(.85,1.))-.20); q = vec2(abs(p.x), p.y); d = min(d, length(q-vec2(.12,.20))-.092); d = min(d, length(q-vec2(.30,.05))-.088);
    d += w; albedo = mix(albedo, albedo*vec3(.62,.80,.82), smoothstep(.10,.02,d)); vec3 land = mix(vec3(.13,.52,.14), vec3(.50,.62,.10), smoothstep(-.05,-.17,d)); albedo = mix(albedo, land*(.35+.9*albedo.b), smoothstep(.012,-.012,d)); albedo = mix(albedo, vec3(1.,.95,.86)*(.5+.6*albedo.b), smoothstep(1.13,1.17,abs(la)+w)); emissive += albedo*.12 + vec3(.20,.50,1.)*pow(1.-abs(dot(n,normalize(wpos-cameraPosition))),4.)*.5;` });
  k.mat('inside', { tex: 'yarn', color: '#2a7f8e', scale: 6, foot: 'yarn', glsl: 'emissive += albedo*vec3(.9,.55,.25);' });
  k.mat('string', { color: '#ffffff', shade: 'glow', emissive: 0.7, foot: 'yarn', glsl: turned('albedo *= .75+.45*smoothstep(.7,1.,sin(uv.y*.7-time*9.));') });
  k.mat('strand', { tex: 'yarn', color: '#ffffff', scale: 2.4, glsl: 'emissive += albedo*.30;' });
  // the letters over the gate exist twice, forwards and backwards. Mirrored tracks turn cameraPosition round in here, the view matrix stays true: together they tell which word can be read
  k.mat('thread', { color: '#ffffff', shade: 'glow', emissive: 0.45, glsl: 'if(uv.y > 5000.) { vec3 eye = -transpose(mat3(viewMatrix))*viewMatrix[3].xyz; if((uv.y < 7000.) != (eye.x*cameraPosition.x > 0.)) discard; }' });
  k.mat('paint', { color: '#ffffff', spec: 0.5 }); k.mat('gift', { tex: 'giftwrap', color: '#c8264f', color2: '#ffd84a', color3: '#fff3d6', scale: 5, glsl: 'emissive += albedo*.22;' });
  k.mat('metal', { color: '#ffffff', spec: 1, glsl: `vec3 v = normalize(wpos-cameraPosition), r = reflect(v,n); float lit = smoothstep(-.7,.8,r.y), gl = smoothstep(.50,.60,r.y)*(1.-smoothstep(.74,.80,r.y)); emissive += albedo*(.10+.26*gl) + vec3(1.,.90,1.)*gl*.20 + vec3(.55,.35,1.)*pow(1.-abs(dot(n,v)),3.)*.30; albedo *= .58+.55*lit;` }); // polished: the sky is reflected in it as one bright stripe
  k.mat('redwall', { tex: 'sisal', color: '#ff5d6c', surf: 'scratch', glsl: 'emissive += albedo*.22;' });
  k.mat('elastic', { tex: 'dots', color: '#ff8a24', color2: '#fff2c9', scale: 3, glsl: `float spot = smoothstep(.45,.75,albedo.b), run = fract(uv.y*.16 - time*1.3); vec3 dye = max(mix(vec3(luma(albedo)), albedo, 1.12), 0.); albedo = dye*mix(.50, .62, spot); emissive += dye*(.10+.30*pow(run,5.)) + vec3(1.,.90,.55)*spot*(.06+.80*pow(run,4.));` }); // the dots light up one after the other: this way, and it bounces
  k.mat('starfur', { color: '#33208f', foot: 'yarn', glsl: NIGHT }); k.mat('starfade', { color: '#33208f', alpha: 0.995, glsl: `${NIGHT} alpha *= smoothstep(-66., -10., wpos.y);` }); // far below they dissolve into the dark
  k.mat('moon', { color: '#fff0c4', glsl: 'float c = noise(uv*.55)*.6+noise(uv*1.4)*.4; albedo *= mix(vec3(.80,.72,.86), vec3(1.), smoothstep(.34,.42,c)); emissive += albedo*.34;' });
  // the little moons of the spectators: one small step for a cat. uv is the arc round a ball of 5, its front at uv.x = 0
  k.mat('dust', { color: '#fff0c4', glsl: `float c = noise(uv*.55)*.6+noise(uv*1.4)*.4; albedo *= mix(vec3(.80,.72,.86), vec3(1.), smoothstep(.34,.42,c)); float u = mod(uv.x+15.708, 31.416)-15.708, s = u/1.7, foot = mod(floor(s),2.)*2.-1.; vec2 p = vec2((fract(s)-.5)*1.7, uv.y-10.3-.20*u-foot*.46);
    float d = length(p*vec2(1.15,.95))-.30; for(int i = 0; i < 4; i++){ float a = -1.02+.68*float(i); d = min(d, length(p-.56*vec2(cos(a), sin(a)))-.145); } albedo *= mix(vec3(1.), vec3(.60,.46,.74), smoothstep(.035,-.025,d)); emissive += albedo*.34;` });
  k.mat('bean', { color: '#ff7fb0', emissive: 0.75, emissiveColor: '#ff5f9e', spec: 0.3, foot: 'cloth' });
  k.mat('milk', { color: '#ffffff', shade: 'glow', alpha: 0.995, glsl: `vec3 V = wpos-cameraPosition; float l = length(V), f = abs(dot(n, V/l)), fo = clamp((l-uFog.x)/(uFog.y-uFog.x),0.,1.); fo = min(1.-(1.-fo)*(1.-fo), uFog.z); vec3 shade = vec3(.62,.42,.80), cream = vec3(1.05,.93,.74);
    albedo = mix(shade, cream, smoothstep(.20,.34,f)); albedo = mix(albedo, shade, .55*smoothstep(-.35,-.75,n.y)*smoothstep(500.,200.,l)) * (.95+.05*sin(uv.y*.05-time*2.)); albedo = (albedo - uFogColor*fo)/(1.-fo); alpha *= uv.x < -.5 ? smoothstep(-1.,-.6,uv.x) : 1.;` }); // as bright as the milk in the sky, so the fog is taken out again. uv.x below -.5: where a stream runs out into the painted sky
  k.mat('china', { color: '#ffffff', spec: 0.6, glsl: 'emissive += albedo*.55;' });
  k.mat('glass', { color: '#cfeaff', shade: 'glow', alpha: 0.5, glsl: `float f = 1.-abs(dot(n, normalize(wpos-cameraPosition))); alpha = .07+.75*pow(f,2.6) + .8*smoothstep(.05,.02,length(vec2(n.x*.6-n.z*.3+.28, n.y-.52)));` });
  // the kitten's eyes: almond that blinks, iris with rays, a wide pupil in which the rainbow road is reflected
  k.mat('eye', { color: '#ffffff', shade: 'glow', emissive: 0.32, glsl: `vec2 p = (uv-.5)*2.; float b = fract(time*.19+.3), shut = smoothstep(0.,.012,b)*smoothstep(.046,.030,b), op = 1.-shut*.96; if(p.x*p.x + p.y*p.y/(op*op) > .97) discard;
    float r = length(p), a = atan(p.y,p.x), rays = .5+.5*sin(a*26.+4.*noise(vec2(a*3.,r*4.))); vec3 c = mix(vec3(.80,1.,.55), vec3(.05,.72,.66), smoothstep(.30,.95,r+.10*rays)); c *= .82+.25*rays; c = mix(c, vec3(.03,.02,.14), smoothstep(.86,.95,r));
    float wide = .50+.10*sin(time*.7), pu = smoothstep(1.,.93,length(p/vec2(wide,.80))); vec3 deep = vec3(.022,.012,.10); vec2 g = p*13.; float h = hash21(floor(g)); deep += vec3(1.,.95,.85)*step(.86,h)*smoothstep(.30,.05,length(fract(g)-.5))*.8;
    float arc = (length(p-vec2(.05,-1.02))-.50)/.045; if(arc > 0. && arc < 7.){ float i = floor(arc); vec3 y = i<1.?vec3(.82,.42,.91):i<2.?vec3(.44,.49,.95):i<3.?vec3(.27,.74,.94):i<4.?vec3(.44,.84,.45):i<5.?vec3(1.,.85,.29):i<6.?vec3(1.,.60,.24):vec3(1.,.36,.42); deep = mix(deep, y, .72*smoothstep(1.05,.55,abs(p.x)*1.6)); }
    c = mix(c, deep, pu); c = mix(c, vec3(1.), smoothstep(.215,.185,length(p-vec2(-.27,.40)))); c = mix(c, vec3(1.), smoothstep(.10,.08,length(p-vec2(.27,-.12)))*.9); albedo *= c;` });
  k.mat('starrun', { color: '#ffffff', shade: 'glow', emissive: 0.9, alpha: 0.99, double: true, glsl: RUN });
  // stars that stream upwards on tall crossed ribbons, each with a tail. The whole number in front of uv.x tells the ribbons apart; uv.y counts units
  k.mat('geyser', { color: '#ffffff', shade: 'glow', emissive: 0.8, alpha: 0.99, double: true, glsl: `float id = floor(uv.x+.001), v = uv.y - time*(15.+9.*hash21(vec2(id,3.7))) + id*17.3, cell = floor(v/7.), c = hash21(vec2(id,cell)), big = .7+.9*fract(c*7.3); vec2 q = vec2((fract(uv.x+.0005)-.5)*2.6 - (c-.5)*1.1, (fract(v/7.)-.72)*7.)/big; float l = length(q);
    float star = smoothstep(.17,.06,l) + exp(-abs(q.x*q.y)*70.)*smoothstep(.85,0.,l)*.9, tail = q.y < 0. ? smoothstep(.09,0.,abs(q.x))*smoothstep(-3.2,0.,q.y)*.42 : 0.; albedo = mix(vec3(1.,.90,.66), vec3(.70,.88,1.), step(.5,fract(c*13.7))); albedo = mix(albedo, vec3(1.), clamp(star,0.,1.)*.6);
    alpha = clamp(star+tail,0.,1.)*step(.22,c)*smoothstep(0.,14.,uv.y)*smoothstep(58.,40.,uv.y);` });
  k.mat('starsit', { color: '#ffffff', shade: 'glow', emissive: 0.6, alpha: 0.99, double: true, glsl: SIT });
}
