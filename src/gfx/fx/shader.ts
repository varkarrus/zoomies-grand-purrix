// GLSL of the effects: particles, trails and ambient particles share the same ink, halftone, light and depth rules,
// so everything looks as if it came out of the same pen as the world.
import * as THREE from 'three';
import { G } from '../toon.ts';
import { SCENE_DEPTH } from '../renderer.ts';
import { GLSL_NOISE, MAX_LIGHTS } from '../shaderlib.ts';
import { getAtlas, LETTER0, PROC0 } from './sprites.ts';
import type { StyleSpec } from '../../core/types.ts';

/** Particles per row of the texture that holds their records. */
export const ROW = 64;
export const FACE = { cam: 0, streak: 1, flat: 2, tumble: 3, stand: 4, fly: 5 } as const;
/** Bits of a particle's mode, above the three of its FACE. */
export const M = {
  VIEW: 8, // motion happens in the plane of the screen (x right, y up)
  LIT: 16, // painted colour lit by the world; otherwise it shines by itself
  INK: 32, // times 0 none, 1 thin, 2 full, 3 backing plate of a letter
  EXIT: 128, // times 0 shrink, 1 erode, 2 halftone, 3 fade
  ADD: 512, // light added to the picture
  VOL: 1024, // a ball of smoke, not a card: meets the ground in a curve
  FLIP: 2048,
  PIVOT: 4096, // grows from its base instead of its middle
  GLASSY: 8192, // see-through fill
  FRAMES3: 16384, // cycles through 3 or 4 neighbouring drawings
  FRAMES4: 32768,
  TWINKLE: 65536,
  DRAPE: 131072, // a ring on the ground: follows whatever lies under it
  STUCK: 262144, // travels with something, so its own speed is all there is to see
  BACK: 524288, // a backdrop behind the cat, whole like a halo on an icon: the ground does not cut it off
  LINEAR: 1048576, // changes its size at a steady speed instead of bursting out
  BRIGHT: 2097152, // lit, but keeps its colours in the dark
} as const;

const ink = { uInkCol: { value: new THREE.Color() }, uInkP: { value: new THREE.Vector4() } };

/** Everything the effect shaders share. Referenced, never copied: the renderer writes `G` once per view. */
export const sharedUniforms = (): Record<string, THREE.IUniform> => ({
  uTime: G.uTime, uRes: G.uRes, uPx: G.uPx, uSunDir: G.uSunDir, uSunColor: G.uSunColor, uShadowColor: G.uShadowColor, uShadowStrength: G.uShadowStrength,
  uAmbSky: G.uAmbSky, uAmbGround: G.uAmbGround, uHatch: G.uHatch, uFogColor: G.uFogColor, uFog: G.uFog, uFogHeightFade: G.uFogHeightFade, uWind: G.uWind,
  uShadow0: G.uShadow0, uShadowMat0: G.uShadowMat0, uShadowOn: G.uShadowOn, uLightCount: G.uLightCount, uLightPos: G.uLightPos, uLightCol: G.uLightCol,
  uSceneDepth: SCENE_DEPTH.uSceneDepth, uSceneCam: SCENE_DEPTH.uSceneCam, uAtlas: { value: getAtlas() }, ...ink,
});

/** Takes over the pen of the current track. */
export function setInk(s: StyleSpec): void {
  ink.uInkCol.value.set(s.ink.color);
  ink.uInkP.value.set(Math.max(1.1, s.ink.width) * Math.min(1, s.ink.strength * 1.1), s.ink.boil, s.ink.wobble, s.ink.fadeNear ?? 90);
}

export const VERT_LIB = /* glsl */ `
uniform vec2 uRes; uniform float uPx, uTime;
uniform vec3 uSunDir, uSunColor, uShadowColor, uAmbSky, uAmbGround, uWind; uniform float uShadowStrength;
uniform highp sampler2DShadow uShadow0; uniform mat4 uShadowMat0; uniform float uShadowOn;
uniform int uLightCount; uniform vec4 uLightPos[${MAX_LIGHTS}]; uniform vec3 uLightCol[${MAX_LIGHTS}];
uniform vec4 uFog; uniform float uFogHeightFade;
float h1(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
vec3 unpackRgb(float v){ vec3 c = vec3(floor(v/65536.), floor(mod(v, 65536.)/256.), mod(v, 256.))/255.; return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }
vec3 rotAxis(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v*c + cross(k, v)*s + k*dot(k, v)*(1.-c); }
/** Turns a tumbling card a little toward the viewer when it would only be seen edge-on: it flips instead of vanishing. */
void faceMe(inout vec3 X, inout vec3 Y, out vec3 n, vec3 toCam){ n = cross(X, Y); float f = dot(n, toCam), k = max(0., .42 - abs(f)); n = normalize(n + toCam*(f < 0. ? -k : k)*1.15); X = normalize(X - n*dot(X, n)); Y = cross(n, X); }
vec3 anyPerp(vec3 n){ return normalize(cross(n, abs(n.y) < .9 ? vec3(0.,1.,0.) : vec3(1.,0.,0.))); }
float fogAt(vec3 wp){ float d = distance(wp, cameraPosition); float f = clamp((d - uFog.x)/max(uFog.y - uFog.x, .01), 0., 1.); f = 1.-(1.-f)*(1.-f);
  if(uFogHeightFade > 0.) f = max(f, clamp((uFog.w - wp.y)/uFogHeightFade, 0., 1.)*smoothstep(10., 60., d)); return min(f, uFog.z); }
/** Light and shadow colour of something small floating at wp: the same two tones the world is painted with. */
void lightAt(vec3 wp, out vec3 lit, out vec3 shd){
  vec3 hemi = mix(uAmbGround, uAmbSky, .72); lit = hemi + uSunColor; float l = dot(lit, vec3(.2126,.7152,.0722));
  shd = mix(lit, uShadowColor*l*1.15 + hemi*.25, uShadowStrength*.85);
  if(uShadowOn > .5){ vec4 a = uShadowMat0*vec4(wp, 1.); if(all(greaterThan(a.xy, vec2(.01))) && all(lessThan(a.xy, vec2(.99))) && a.z < 1.) lit = mix(mix(lit, shd, .72), lit, texture(uShadow0, vec3(a.xy, a.z - .0004))); }
  vec3 add = vec3(0.); for(int i=0;i<${MAX_LIGHTS};i++){ if(i >= uLightCount) break; float k = max(0., 1. - distance(uLightPos[i].xyz, wp)/uLightPos[i].w); add += uLightCol[i]*k*k; }
  lit += add*.85; shd += add*.45;
  float m = dot(lit, vec3(.2126,.7152,.0722)), k = smoothstep(.75, .2, m), up = max(1., .36/max(m, .01)); // an effect has to be readable in the dark: it never sinks as deep as the world, nor takes on all of its tint
  lit = mix(lit, vec3(m), .2 + .2*k)*up; shd = mix(shd, vec3(dot(shd, vec3(.2126,.7152,.0722))), .1 + .2*k)*up;
}
`;

export const FRAG_LIB = /* glsl */ `
uniform vec2 uRes; uniform float uPx, uTime; uniform vec4 uHatch;
uniform vec3 uInkCol; uniform vec4 uInkP; // width, boil, wobble, distance at which lines thin out
uniform vec3 uFogColor; uniform sampler2D uSceneDepth; uniform vec4 uSceneCam;
${GLSL_NOISE}
float sceneDist(vec2 uv){ float d = textureLod(uSceneDepth, uv, 0.).r; return (uSceneCam.x*uSceneCam.y)/(uSceneCam.y - d*(uSceneCam.y - uSceneCam.x)); }
/** Printed tone: covers \`amount\` (0..1) of the paper with dots, or with strokes on tracks that hatch their shadows. */
float tone(float amount){
  amount = clamp(amount, 0., 1.); float s = max(uHatch.y*1.25, 7.5)*uPx; vec2 q = mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/s;
  if(uHatch.x > 1.5 && uHatch.x < 3.5){ float l = abs(fract(q.x + noise(q*.4)*.4) - .5)*2.; return smoothstep(amount + .12, amount - .12, l + .0001)*step(.002, amount); }
  float r = sqrt(amount)*.76; return smoothstep(r + .09, r - .09, length(fract(q) - .5))*step(.002, amount);
}
float sat(float x){ return clamp(x, 0., 1.); }
float inkWidth(float z){ return uInkP.x*uPx*mix(.5, 1., clamp(uInkP.w*.55/max(z, 1.), 0., 1.)); }
`;

export const PARTICLE_VERT = /* glsl */ `
precision highp float; precision highp int;
in vec4 aAt; in vec2 aRec; // where its group is and how big that is; which record, how old
uniform highp sampler2D uRecords; vec4 i0, i1, i2, i3, i4, i5, i6, i7;
out vec2 vP; out vec3 vWp; out float vZ;
flat out vec4 vA; // sprite, seed, exit progress, life fraction
flat out vec4 vB; // size in pixels, size in world units, alpha, fog
flat out int vMode; flat out vec3 vCol1, vCol2, vLit, vShd, vCen, vTx, vTy, vNr;
uniform sampler2D uSceneDepth; uniform vec4 uSceneCam;
uniform vec3 uCamVel;
${VERT_LIB}
float travel(float k, float t){ return k > .001 ? (1. - exp(-k*t))/k : t; }
/** Where the particle is t seconds after its birth, relative to the centre of its burst. Bounces are solved exactly. */
vec3 motion(float t, out float rest){
  vec3 up = i3.xyz; float g = i4.x, k = i4.y, e = travel(k, t); vec3 p = i1.xyz + i2.xyz*e; rest = 1e3;
  if(i4.z >= 0. && g > 0.){
    float h = max(dot(i1.xyz, up) - i4.z, 0.), vy = dot(i2.xyz, up), tt = t, y = 0.;
    float hit0 = (vy + sqrt(vy*vy + 2.*g*h))/g, v1 = abs(vy - g*hit0)*.42; rest = hit0 + 2.*v1/g*1.6;
    for(int i=0;i<4;i++){ float hit = (vy + sqrt(vy*vy + 2.*g*h))/g; if(tt < hit){ y = h + vy*tt - .5*g*tt*tt; break; } tt -= hit; vy = abs(vy - g*hit)*.42; h = 0.; }
    p += up*(y + i4.z - dot(p, up));
  } else p -= up*(k > .001 ? g*(t - e)/k : .5*g*t*t);
  if(i3.w != 0.) p = rotAxis(p, up, i3.w*travel(k*.6, t));
  if(i4.w != 0.){ vec3 a = anyPerp(up), b = cross(up, a); float w = 2.4 + 2.6*i2.w, ph = i2.w*41.; p += (a*sin(w*t + ph) + b*cos(w*.81*t + ph*1.7))*i4.w*smoothstep(0., .5, t); }
  return p;
}
/** The ground that can be seen at four places around something flat: how far sideways, how far toward the camera, how high, and whether it may be ground at all. x, y: the places; o, a, b: middle and directions on the screen; e: where the eye is. Four at a time, or the shader takes twice as long to compile. */
mat4 ground(vec4 x, vec4 y, vec4 o, vec4 a, vec4 b, vec3 e){
  vec4 w = o.w + a.w*x + b.w*y, u = (o.x + a.x*x + b.x*y)/w, v = (o.y + a.y*x + b.y*y)/w;
  vec4 d = vec4(textureLod(uSceneDepth, vec2(u.x, v.x)*.5 + .5, 0.).r, textureLod(uSceneDepth, vec2(u.y, v.y)*.5 + .5, 0.).r, textureLod(uSceneDepth, vec2(u.z, v.z)*.5 + .5, 0.).r, textureLod(uSceneDepth, vec2(u.w, v.w)*.5 + .5, 0.).r);
  vec4 t = (uSceneCam.x*uSceneCam.y)/(uSceneCam.y - d*(uSceneCam.y - uSceneCam.x))/w, h = e.z*(1. - t);
  return mat4(e.x + (x - e.x)*t, e.y + (y - e.y)*t, h, step(.3, w)*step(abs(u), vec4(1.))*step(abs(v), vec4(1.))*step(-.8, h)*step(h, vec4(1.2)));
}
/** The plane through eight places, each counting as much as w and v say: how high it is in the middle, how much it rises sideways and toward the camera. */
vec3 plane(mat4 p, mat4 q, vec4 w, vec4 v){
  const vec4 I = vec4(1.); vec4 a = p[0]*w, b = p[1]*w, c = q[0]*v, d = q[1]*v; float x = dot(a, I) + dot(c, I), y = dot(b, I) + dot(d, I), xy = dot(a, p[1]) + dot(c, q[1]);
  return inverse(mat3(dot(w, I) + dot(v, I) + 1e-3, x, y, x, dot(a, p[0]) + dot(c, q[0]) + 1e-3, xy, y, xy, dot(b, p[1]) + dot(d, q[1]) + 1e-3))*vec3(dot(w, p[2]) + dot(v, q[2]), dot(a, p[2]) + dot(c, q[2]), dot(b, p[2]) + dot(d, q[2]));
}
/** Lays something flat on the ground that can be seen around it: the game knows where up is, not how a ramp leans, and left to the pixels a ring tears where the ground starts to rise. Places that do not fit (a neighbour, a kerb) lose their say; with fewer than five that agree, or thin air below, all stays as it was. */
void settle(inout vec3 cen, inout vec3 n, vec3 toCam){
  vec3 A = normalize(cross(n, toCam) + 1e-5), C = cross(A, n), e = (cameraPosition - cen)*mat3(A, C, n); mat4 V = projectionMatrix*viewMatrix; vec4 o = V*vec4(cen, 1.), a = V*vec4(A, 0.), b = V*vec4(C, 0.);
  mat4 p = ground(vec4(.7, -.7, 1.15, -1.15), vec4(1.2, 1.2, .1, .1), o, a, b, e), q = ground(vec4(1.3, -1.3, 1.7, -1.7), vec4(-.9, -.9, .6, .6), o, a, b, e); // around the cat, never behind it
  vec3 k = plane(p, q, p[3], q[3]); vec4 f, g;
  for(int i=0;i<4;i++){ f = (k.x + k.y*p[0] + k.z*p[1] - p[2])*10.; g = (k.x + k.y*q[0] + k.z*q[1] - q[2])*10.; f *= f; g *= g; if(i < 3) k = plane(p, q, p[3]/(1. + f*f), q[3]/(1. + g*g)); }
  float agree = dot(p[3], smoothstep(4., 1., f)) + dot(q[3], smoothstep(4., 1., g));
  float trust = smoothstep(4., 5., agree)*smoothstep(-.5, -.35, k.x)*smoothstep(1., .8, k.x)*smoothstep(.75, .6, length(k.yz)); // running up a ramp a ring may get below the ground, but one high above it belongs in the air
  cen += n*k.x*trust; n = normalize(n - (A*k.y + C*k.z)*trust);
}
void main(){
  int k_ = int(aRec.x + .5); ivec2 at = ivec2((k_ % ${ROW})*8, k_/${ROW});
  i0 = texelFetch(uRecords, at, 0); i1 = texelFetch(uRecords, at + ivec2(1, 0), 0); i2 = texelFetch(uRecords, at + ivec2(2, 0), 0); i3 = texelFetch(uRecords, at + ivec2(3, 0), 0);
  i4 = texelFetch(uRecords, at + ivec2(4, 0), 0); i5 = texelFetch(uRecords, at + ivec2(5, 0), 0); i6 = texelFetch(uRecords, at + ivec2(6, 0), 0); i7 = texelFetch(uRecords, at + ivec2(7, 0), 0);
  i0.xyz = i0.xyz*aAt.w + aAt.xyz; i1.xyz *= aAt.w; i5.xy *= aAt.w;
  float age = aRec.y, life = i1.w, u = clamp(age/life, 0., 1.), seed = i2.w; int m = int(i6.w + .5), face = m & 7; int ex = (m >> 7) & 3;
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), B = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  bool inView = (m & ${M.VIEW}) != 0; mat3 S = inView ? mat3(R, U, B) : mat3(1.);
  float rest; vec3 rel = motion(age, rest), cen = i0.xyz + S*rel;

  float attack = floor(i5.w)*.001, ef = fract(i5.w), x = ef > 0. ? clamp((u - 1. + ef)/ef, 0., 1.) : 0.;
  float q = min((age + .016)/(attack + .016), 1.) - 1.; float pop = 1. + 2.7*q*q*q + 1.7*q*q;
  float s = mix(i5.x, i5.y, (m & ${M.LINEAR}) != 0 ? u : 1. - pow(1. - u, 2.4))*pop; if(ex == 0) s *= 1. - x*x;
  if((m & ${M.TWINKLE}) != 0) s *= .55 + .45*sin(age*17. + seed*60.);
  float turn = i6.x + i6.y*travel(i4.y, min(age, rest)); vec3 axis = S*i3.xyz;

  vec3 X, Y; vec2 c = position.xy, half_ = vec2(s*.5); float sp = i6.z; bool atlas = sp < ${PROC0}.; vec3 toCam = normalize(cameraPosition - cen); vec3 nr = B;
  float cs = cos(turn), sn = sin(turn);
  if(face == ${FACE.streak}){ // from where it was to where it is: long when fast, bent by gravity, born as a point. Only part of the speed of the camera counts, or sparks would turn into spears
    float r2, t0 = max(age - i5.z, 0.); vec3 tail_ = i0.xyz + S*motion(t0, r2); if((m & ${M.STUCK}) == 0) tail_ += uCamVel*(age - t0)*.4; vec3 d = cen - tail_; float l = length(d); X = l > 1e-4 ? d/l : R; Y = normalize(cross(toCam, X) + 1e-5); cen = (cen + tail_)*.5; half_.x = l*.5 + s*.5;
  } else if(face == ${FACE.flat}){ nr = axis; if((m & ${M.DRAPE}) != 0) settle(cen, nr, toCam); vec3 a = anyPerp(nr), b = cross(nr, a); X = a*cs + b*sn; Y = b*cs - a*sn; half_.y *= i5.z;
  } else if(face == ${FACE.tumble}){
    vec3 k = normalize(vec3(h1(seed*91.7) - .5, h1(seed*37.3) - .5, h1(seed*71.1) - .5) + 1e-3); X = rotAxis(anyPerp(k), k, turn); Y = cross(normalize(k + X*.35), X); Y = normalize(Y - X*dot(X, Y));
    if(rest < 900.){ float f = smoothstep(rest*.8, rest, age); X = normalize(mix(X, X - axis*dot(X, axis), f) + 1e-4); Y = normalize(mix(Y, cross(axis, X), f)); }
    faceMe(X, Y, nr, toCam); half_.y *= i5.z;
  } else if(face == ${FACE.stand}){ Y = axis; X = normalize(cross(Y, toCam) + 1e-5); half_.y *= i5.z;
  } else if(face == ${FACE.cam}){ X = R*cs + U*sn; Y = U*cs - R*sn; half_.y *= i5.z;
  } else { // fly: points where it is going, but never straight at the viewer
    float r2; Y = normalize(S*(motion(age + .008, r2) - motion(max(age - .008, 0.), r2)) + 1e-5); float along = dot(Y, toCam); vec3 e = Y - toCam*along;
    if(dot(e, e) < .3) Y = normalize(e + U*.02)*.55 + toCam*(along < 0. ? -.835 : .835); if(i5.z > 0.) Y = -Y; X = normalize(cross(Y, toCam)); half_.y *= abs(i5.z);
  }

  float z = -(viewMatrix*vec4(cen, 1.)).z; if(face == ${FACE.streak}){ s = min(s, max(z, .3)*.034); half_.y = s*.5; } // sparks that fly past the camera stay sparks
  if((m & ${M.VOL}) != 0) x = max(x, smoothstep(2.6 + s, 1.1 + s*.5, z)); // a cloud is eaten away before it can block the view
  float ppu = projectionMatrix[1][1]/max(z, .05)*uRes.y*.5, px = s*ppu; float big = face == ${FACE.streak} ? half_.x : s, alpha = mod(i7.w, 2.)*((m & ${M.VIEW + M.BACK}) != 0 ? smoothstep(1.3 + .4*big, 2.8 + .5*big, z) : smoothstep(.7 + .35*big, 2.2 + .6*big, z)); // the bigger, the sooner it makes way for the camera
  float grow = px > .01 ? max(1., 1.3/px) : 1.; if(face == ${FACE.streak}) half_.y *= grow; else half_ *= grow; alpha /= grow; px *= grow;
  float margin = face == ${FACE.streak} ? 1. : atlas ? 1.33333 : 1.25; vec2 pc = c*margin; if(face == ${FACE.streak}) pc.x = c.x*(1. + .5/max(half_.x*ppu, 1.));
  vec2 o = pc*half_; if((m & ${M.PIVOT}) != 0) o.y += half_.y*.94;
  vec3 wp = cen + X*o.x + Y*o.y;
  vP = pc; if((m & ${M.FLIP}) != 0) vP.x = -vP.x;
  if((m & ${M.FRAMES3}) != 0) sp += mod(floor(age*16. + seed*3.), 3.); if((m & ${M.FRAMES4}) != 0) sp += mod(floor(age*11. + seed*4.), 4.);
  if(age < 0. || age >= life || s <= 0. || alpha < .004) wp = cameraPosition + B*10.; // behind the camera: clipped

  vCol1 = unpackRgb(i7.x); vCol2 = unpackRgb(i7.y);
  if((m & ${M.LIT}) != 0){
    lightAt(cen, vLit, vShd); if((m & ${M.BRIGHT}) != 0){ vLit = max(vLit, vec3(.9)); vShd = max(vShd, vec3(.66)); } vLit *= i7.z; vShd *= i7.z;
    if(face == ${FACE.tumble}){ float back = dot(nr, toCam); if(back < 0.){ vCol1 = mix(vCol1, vCol2, .8); nr = -nr; } float t = .35 + .65*smoothstep(-.12, .12, dot(nr, uSunDir)); vLit = mix(vShd, vLit, t); vShd = mix(vShd, vLit, .35); }
  } else { vLit = vec3(i7.z); vShd = vec3(i7.z*.62); // light is hot in its core and keeps its colour at the rim, or everything would burn out to white
    int pr = int(sp) - ${PROC0}; if(pr < 0 || pr == 1 || pr == 2 || pr == 5 || pr == 7 || pr == 8 || pr == 11) vCol1 *= min(1., 1.18/i7.z); }
  vA = vec4(sp, seed, x, u); vB = vec4(px, s, alpha, fogAt(cen)); vMode = m; vCen = cen; vTx = X/max(half_.x, 1e-4); vTy = Y/max(half_.y, 1e-4); vNr = nr;
  vWp = wp; vec4 mv = viewMatrix*vec4(wp, 1.); vZ = -mv.z - floor(i7.w*.5)*.1; if((m & ${M.BACK}) != 0){ vNr = axis; vTx = vec3(-mv.z); } gl_Position = projectionMatrix*mv;
}
`;

export const PARTICLE_FRAG = /* glsl */ `
precision highp float; precision highp int;
layout(location = 0) out vec4 oColor;
in vec2 vP; in vec3 vWp; in float vZ;
flat in vec4 vA; flat in vec4 vB; flat in int vMode; flat in vec3 vCol1, vCol2, vLit, vShd, vCen, vTx, vTy, vNr;
uniform sampler2D uAtlas;
${FRAG_LIB}
void main(){
  int m = vMode, face = m & 7, inkMode = (m >> 5) & 3, ex = (m >> 7) & 3; int sp = int(vA.x + .5); float seed = vA.y, x = vA.z, u = vA.w, px = vB.x, size = vB.y, alpha = vB.z;
  vec2 p = vP; float sz = sceneDist(gl_FragCoord.xy/uRes), fz = vZ, dz;
  if((m & ${M.DRAPE}) != 0){ // drapes over bumps and steps, and floats on where the ground drops away
    vec3 S = cameraPosition + (vWp - cameraPosition)*(sz/vZ) - vCen; vec2 q = vec2(dot(S, vTx), dot(S, vTy)); float h = dot(S, vNr), tol = .08 + .4*max(0., .5*size*length(q) - .8); // further out the road may curve, close by it would climb up the legs of the cat
    if(h > -.12){ if(h > tol) discard; // little room below: where one half of a ring lies and the other floats, its front shows twice
      p = q; if((m & ${M.FLIP}) != 0) p.x = -p.x; if(max(abs(p.x), abs(p.y)) > 1.34) discard; } dz = 1.;
  } else {
    if((m & ${M.VOL}) != 0) fz -= sqrt(max(0., 1. - dot(p, p)))*size*.36; dz = sz - fz;
    if((m & ${M.BACK}) != 0){ vec3 S = cameraPosition + (vWp - cameraPosition)*(sz/vTx.x) - vCen; vec3 n = cross(dFdx(S), dFdy(S)); if(dz < 1. && dot(S, vNr) < -.33 && abs(dot(n, vNr)) > .7*length(n)) dz = 1.; } // low and level: that is the ground, not the cat, and may be painted over
    if(dz < -.02) discard;
  }

  // the drawing trembles in time with the ink of the world
  float beat = floor(uTime*uInkP.y), pp = px/uPx; vec2 wq = p*max(pp/60., 1.7) + seed*37. + beat*7.7;
  vec2 boil = (vec2(noise(wq), noise(wq + 19.)) - .5)*min(uInkP.z*4.6/max(pp, 1.), .085); if(face != ${FACE.streak}) p += boil;

  float g = 96./px; // drawing units (1/96 of the size) per pixel
  float d = -1e3, sh = -1e3, ln = -1e3, ac = -1e3, ac0 = 0., a = 1.; float r = length(p), meet = smoothstep(0., clamp(size*.22, .1, .8), dz); // printed light thins out toward the surface that cuts it
  if(sp < ${PROC0}){
    vec2 c = vec2(p.x, -p.y)*48. + 64.; if(any(lessThan(c, vec2(.75))) || any(greaterThan(c, vec2(127.25)))) discard;
    vec2 cell = vec2(float(sp % 16), float(sp / 16)); vec4 t = (textureLod(uAtlas, (cell*128. + c)/vec2(2048., 1024.), clamp(log2(g), 0., 3.)) - .5)*32.;
    d = t.r; sh = t.g; ln = t.b; ac = t.a;
    if(face == ${FACE.tumble} || face == ${FACE.flat} || face == ${FACE.fly}) g = clamp(length(vec2(dFdx(d), dFdy(d))), g, g*5.);
  } else if(sp == ${PROC0}){ // glow: light printed in halftone
    float f = pow(sat(1. - r), 1.25)*meet; f *= ex == 1 ? smoothstep(x*1.15 - .3, x*1.15, r) : 1. - x; a = max(tone(f*1.15), smoothstep(.62, .8, f)); d = 1e3;
  } else if(sp == ${PROC0 + 1}){ // ring: one turn of a brush that runs out of paint as it grows, and finally breaks up
    float n = noise(p/max(r, .01)*1.9 + seed*50.); float th = mix(.38, .02, pow(u, .6))*(.62 + .76*n) - .09*smoothstep(.55, 1., u)*(1.3 - n); float rc = 1. - max(th, 0.)*.5; d = (th*.5 - abs(r - rc))*48.; ac = min((rc - r - th*.1)*48., d);
  } else if(sp == ${PROC0 + 2}){ // four-point sparkle: hyperbolic arms, needle-thin at the tips; may leave by opening like an iris
    vec2 b = abs(p); float k = mix(.4, .27, x), m1 = max(b.x, b.y), f = pow(pow(b.x, k) + pow(b.y, k), 1./k); d = (1. - f)*24.; ac = (.6 - f)*24.;
    if(ex == 1){ float hole = 1.02*x*(2. - x); d = min(d, (f - hole)*24.); ac = min((mix(.6, .93, x) - f)*24., (f - hole)*24.); }
    a = sat(pow(max(1. - pow(m1, k), 0.), 1./k)*px*.55 - .1); g = max(length(vec2(dFdx(d), dFdy(d))), 1e-3);
  } else if(sp == ${PROC0 + 3}){ // sunburst: alternating rays that dissolve into dots
    float n = 9., b = (atan(p.y, p.x)/6.2831853 + seed)*n; float id = mod(floor(b), n), w = abs(fract(b) - .5)*2.; float len = .72 + .28*h2(id + seed*9.);
    a = step(.0, 1. - r)*max(tone((1. - r/len)*1.5*(1. - x)*meet), smoothstep(.75, .55, r/len + x + 1. - meet)); d = min((.5 + .1*h2(id*3.) - w)*r*24., (len - r)*48.);
  } else if(sp == ${PROC0 + 4}){ // manga impact lines: needles that point at the middle and fly outward
    float n = 30., b = atan(p.y, p.x)/6.2831853*n + seed*n; float id = mod(floor(b), n), h = h2(id + floor(seed*90.)), h3 = h2(id*2.3 + 5.); float r0 = mix(.18 + .25*h, .72 + .2*h, sqrt(u)), r1 = min(1., r0 + (.30 + .42*h3)*(1. - x*.8));
    float s = sat((r - r0)/max(r1 - r0, .001)); float hw = (.012 + .035*h3)*pow(s, .8)*(1. - x)*step(r, r1); d = (hw - abs(fract(b) - .5)/n*6.2831853*r)*48.; if(h < .18 || s <= 0. || r > r1) d = -1e3;
  } else if(sp == ${PROC0 + 5}){ // streak: comet with a hot head
    float s = p.x*.5 + .5; float h = pow(sat(s), .75)*sqrt(sat(1. - pow(sat((s - .8)/.2), 2.))); d = (h*.96 - abs(p.y))*48.; ac = (h*.3*smoothstep(.25, .7, s) - abs(p.y))*48.; ac0 = h*.7;
  } else if(sp == ${PROC0 + 6}){ // dash: a flick of the pen
    float s = p.x*.5 + .5; float h = pow(sat(4.*s*(1. - s)), 1.25)*(.6 + .5*s); d = (h - abs(p.y))*48.; if(face != ${FACE.streak}) g = max(g, length(vec2(dFdx(d), dFdy(d))));
  } else if(sp == ${PROC0 + 7}){ // jagged shock ring
    float n = 19., b = (atan(p.y, p.x)/6.2831853 + .5)*n; float id = mod(floor(b), n), f = abs(fract(b) - .5)*2.; float h = h2(id + floor(seed*50.)), nx = h2(mod(id + 1., n) + floor(seed*50.)); float amp = mix(.10, .27, h);
    float ro = .73 + amp*(1. - f), th = mix(.34, .02, pow(u, .7)), ri = ro - th*(.55 + .75*h) - .05*f; d = min(ro - r, r - ri)*40.; ac = min(d, (mix(ri, ro, .55) - r)*40.);
  } else if(sp == ${PROC0 + 8}){ d = (.98 - r)*48.; if((m & ${M.LIT}) != 0) sh = (r*.6 - .42 + dot(p, vec2(.35, -.5)))*48.; else ac = (.42 - r)*48.;
  } else if(sp == ${PROC0 + 9}){ // bubble
    d = (.96 - r)*48.; ac = max((.09 - abs(r - .72))*48. - 40.*smoothstep(.45, .2, dot(p, vec2(-.6, .8))), (.13 - length(p - vec2(.38, -.42)))*48.);
  } else if(sp == ${PROC0 + 11}){ // four claws that close like a grip
    float f = fract(atan(p.y, p.x)/1.5707963 + 4.), k = pow(sat((.95 - f)/.85), .6), th = clamp(.62/size, .19, .4)*k; d = min(min(.97 - r, r - .97 + th), (f - .05)*1.57*r)*48.; ac = min(r - .97 + th*.74, .97 - th*.46 - r)*48.;
  } else { float f = sat(1. - r); a = f*f*(1. + 2.*smoothstep(.72, .8, f)); d = 1e3; } // a soft little light

  // leaving: smoke is eaten from inside, light falls apart into dots
  if(x > 0.){
    if(ex == 1 && sp != ${PROC0} && sp != ${PROC0 + 2}){ vec2 c0 = vec2(cos(seed*39.), .5 + .3*sin(seed*17.))*.55; float n = noise(p*2.2 + seed*31.) - .5; d = min(d, (length(p - c0) + n*.42 - (x*1.95 - .22))*44.) - x*x*9.; } // whatever is left gets thinner too: no shavings
    else if(ex == 2) a *= tone(1.02 - x); else if(ex == 3) a *= 1. - x;
  }
  if((m & ${M.VOL}) != 0) d = min(d, dz*96./size*.55); else if((m & ${M.DRAPE}) == 0) a *= sat(dz/(face == ${FACE.tumble} ? .04 : clamp(size*.16, .03, .3)) + .12);

  if((m & ${M.BACK}) != 0 && (sp < ${PROC0} || sp == ${PROC0 + 2})) a *= tone(dz/(size*.2));

  float dp = d/g, w = inkMode == 0 ? 0. : min(inkWidth(vZ)*(inkMode == 1 ? .62 : 1.12)*(.75 + .5*noise(p*3.1 + seed*9.)), px*.085);
  if(face != ${FACE.streak} && (m & ${M.GLASSY}) == 0) w *= smoothstep(9., 24., pp); // a speck in the distance is a dab of colour, not a dab of ink
  float cover = sat(dp + w*.6 + .5); if(cover*a < .004) discard;
  vec3 base = vCol1; bool letter = sp >= ${LETTER0} && sp < ${PROC0};
  if(letter){
    if(inkMode == 3){ cover = sat((d + 8.5)/g + .5); oColor = vec4(uInkCol, 1.)*cover*alpha*a; return; }
    base = mix(vCol1, vCol2, tone(smoothstep(.55, -.75, p.y)*.8)); base = mix(vec3(1.), base, sat((d - 1.)/g + .5)); cover = sat((d + 3.2)/g + .5); w = 0.;
  }
  float hi = sat(ac/g + .5); base = mix(base, vCol2, hi);
  float shade = max(sat(sh/g + .5), px > 46.*uPx ? tone(sat(1. + sh/mix(5., 13., smoothstep(50., 130., pp)))*.42) : 0.);
  vec3 col = base*mix(vLit, vShd, shade*(1. - hi*.6)); vec3 line = (m & ${M.VOL}) != 0 ? mix(uInkCol, col*.42, .62) : mix(uInkCol, col*.2, .35);
  if((m & ${M.GLASSY}) != 0){ float body = mix(sp < ${PROC0} ? .42 : .26, .95, hi); a *= mix(body, 1., inkMode == 0 ? 0. : 1. - sat(dp - w*.4 + .5)); }
  if(sp == ${PROC0 + 5}) col = mix(vCol1*vCol1*.5, col, sat((ac0 - abs(p.y))*48./g + .5)); // a deep rim: a blue spark has to show on a blue floor
  if(inkMode > 0 && !letter) col = mix(line, col, sat(dp - w*.4 + .5));
  if(ln > -16.) col = mix(col, line, sat(ln/g + .5)*min(1., px/(26.*uPx)));
  bool add = (m & ${M.ADD}) != 0; col = add ? col*(1. - vB.w) : mix(col, uFogColor, vB.w);
  a *= cover*alpha; oColor = vec4(col*a, add ? 0. : a);
}
`.replace('void main(){', 'float h2(float p){ p = fract(p*.1031); p *= p + 33.33; p *= p + p; return fract(p); }\nvoid main(){');

/** All effect materials: drawn after the ink, blended over the picture or added to it without switching state. */
export function overlayMaterial(name: string, vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name, glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, transparent: true, premultipliedAlpha: true,
    depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  });
}
