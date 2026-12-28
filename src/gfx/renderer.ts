// The frame: shadows -> scene (colours, multisampled; normals, ids and ink, sharp) -> ambient occlusion -> ink -> effects -> bloom -> grade -> FXAA.
// Works per view, so split screen is just more views.
import * as THREE from 'three';
import { G, infoMaterial, SHADOW_LAYER, dropInfo, setCels, useBlock } from './toon.ts';
import { HATCHES, hatchMap } from './hatch.ts';
import { DEPTH_LIB, EDGE_FRAG, INK_FRAG, INK_OF, setPens } from './ink.ts';
import { GLSL_NOISE, GLSL_OCT, MAX_LIGHTS } from './shaderlib.ts';
import { Sight, Stir, type Bunches } from './bunches.ts';
import { COARSE, FOG, Fog } from './fog.ts';
import { Wardrobe, type Worn } from './looks.ts';
import { DEFAULT_STYLE } from './style.ts';
import { Sky } from './sky.ts';
import type { Lab } from './lab.ts';
import type { LightData, StyleSpec } from '../core/types.ts';

export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';
interface QualitySpec { scale: number; msaa: number; shadow: number; ao: boolean; bloom: boolean; fxaa: boolean; lights: number }
const QUALITY: Record<QualityLevel, QualitySpec> = {
  low: { scale: 0.7, msaa: 0, shadow: 1024, ao: false, bloom: true, fxaa: true, lights: 6 },
  medium: { scale: 0.85, msaa: 2, shadow: 2048, ao: false, bloom: true, fxaa: true, lights: 8 },
  high: { scale: 1, msaa: 4, shadow: 2048, ao: true, bloom: true, fxaa: true, lights: 12 },
  ultra: { scale: 1.25, msaa: 4, shadow: 4096, ao: true, bloom: true, fxaa: true, lights: 12 },
};

/** Per-view screen effects, all optional, all 0 when idle. */
export interface ViewFx {
  speed?: number; // 0..1 speed lines and edge stretch
  boost?: number; // 0..1 extra zoom blur
  zoomies?: number; // 0..1 the world goes a bit feral
  cone?: number; // 0..1 cone of shame: vision narrowed to a plastic circle
  wet?: number; // 0..1 droplets on the lens
  flash?: number; flashColor?: THREE.Color;
  fade?: number; // 0..1 to black
  desat?: number; // 0..1
  hit?: number; // 0..1 the animated look: wedges that point at what has just happened
  held?: number; // 0..1 the animated look: a drawing held on a painted sky, as on a postcard
}

export interface RenderView {
  /** Lines and dots as large as if the picture were this many times higher. For small samples. */
  fine?: number;
  camera: THREE.PerspectiveCamera;
  /** Screen rectangle, fractions of the canvas, origin top-left. */
  x: number; y: number; w: number; h: number;
  /** What the near shadow map follows (usually the cat). Default: a point ahead of the camera. */
  focus?: THREE.Vector3;
  fx?: ViewFx;
  /** Which look of the style this view wears. */
  worn?: Worn;
}

interface Program { usedTimes: number }
/** Stands in for `dispose` of a material that keeps a program alive. */
function retire(this: THREE.Material): void { this.userData.retired = true; (this as THREE.ShaderMaterial).uniforms = {}; dropInfo(this); }

const FS_VERT = /* glsl */ `out vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }`;

export class Pass {
  static scene = new THREE.Scene();
  static cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  static tri = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; })();
  static mesh = (() => { const m = new THREE.Mesh(Pass.tri); m.frustumCulled = false; Pass.scene.add(m); return m; })();
  mat: THREE.ShaderMaterial;
  constructor(frag: string, uniforms: Record<string, THREE.IUniform>, blending: THREE.Blending = THREE.NoBlending) {
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: FS_VERT, uniforms, blending, depthTest: false, depthWrite: false,
      transparent: blending !== THREE.NoBlending,
      fragmentShader: `precision highp float; in vec2 vUv; layout(location=0) out vec4 o;\n${frag}`,
    });
  }
  compile(gl: THREE.WebGLRenderer): Promise<unknown> { Pass.mesh.material = this.mat; return gl.compileAsync(Pass.scene, Pass.cam); }
  render(gl: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null): void {
    Pass.mesh.material = this.mat;
    gl.setRenderTarget(target);
    gl.render(Pass.scene, Pass.cam);
  }
}

const AO_FRAG = /* glsl */ `
uniform sampler2D tInfo; uniform vec2 uRes; uniform float uRadius;
${DEPTH_LIB}${GLSL_OCT}
void main(){
  vec4 info = texture(tInfo, vUv); float z = viewDist(vUv);
  if(z > 260. || (info.z == 0. && info.w == 0.)){ o = vec4(1.); return; }
  vec3 N = octDecode(info.xy), P = viewPos(vUv, z);
  float rot = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))))*6.2831853;
  float rad = clamp(uRadius/(z*uCam.w), .004, .16); float occ = 0.;
  for(int i=0;i<12;i++){
    float a = rot + float(i)*2.399963; float r = rad*sqrt((float(i)+.5)/12.);
    vec2 uv2 = vUv + vec2(cos(a)*uRes.y/uRes.x, sin(a))*r;
    vec3 D = viewPos(uv2, viewDist(uv2)) - P; float l = length(D);
    occ += max(dot(N, D/max(l,1e-3)) - .12, 0.) * smoothstep(uRadius*1.6, uRadius*.3, l);
  }
  o = vec4(clamp(1. - occ/12.*2.3, 0., 1.));
}`;

const AO_BLUR = /* glsl */ `
uniform sampler2D tAO; uniform vec2 uTexel; ${DEPTH_LIB}
void main(){ float z = viewDist(vUv), s = 0., w = 0.;
  for(int x=-2;x<2;x++) for(int y=-2;y<2;y++){ vec2 uv = vUv + (vec2(x,y)+.5)*uTexel; float k = 1./(1.+8.*abs(viewDist(uv)-z)/(.3+z*.02)); s += texture(tAO, uv).r*k; w += k; }
  o = vec4(s/w); }`;

/** Outline colours of racers that everyone can tell apart (after Okabe and Ito); 1 is the player's own. */
export const MARKS = ['#000000', '#ffffff', '#ffd400', '#4db8ff', '#ff6a00', '#00c78a', '#ff8fd0', '#1f5bff', '#b8ff3d'];

const BLOOM_DOWN = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold;
vec3 s(vec2 d){ return min(texture(tSrc, vUv + d*uTexel).rgb, vec3(24.)); }
void main(){
  vec3 e = s(vec2(0)), c = (s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.25;
  vec3 r = (s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.25, p = (s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.25;
  vec3 col = e*.125 + c*.5 + p*.25 + r*.125;
  if(uThreshold > 0.){ float m = max(col.r,max(col.g,col.b)); float k = clamp(m - uThreshold + .25, 0., .5); k = k*k*2.; col *= max(k, m-uThreshold)/max(m,1e-4); }
  o = vec4(col,1.);
}`;
const BLOOM_UP = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uK;
void main(){ vec2 t = uTexel; vec3 c = texture(tSrc,vUv).rgb*4.;
  c += (texture(tSrc,vUv+vec2(t.x,0)).rgb+texture(tSrc,vUv-vec2(t.x,0)).rgb+texture(tSrc,vUv+vec2(0,t.y)).rgb+texture(tSrc,vUv-vec2(0,t.y)).rgb)*2.;
  c += texture(tSrc,vUv+t).rgb+texture(tSrc,vUv-t).rgb+texture(tSrc,vUv+vec2(t.x,-t.y)).rgb+texture(tSrc,vUv+vec2(-t.x,t.y)).rgb;
  o = vec4(c/16.*uK, 1.); }`;

/** The animated look at work on the finished picture: streaks, wedges, light in the film, the postcard. `cast` = 1 on racers and things. */
const CEL_GRADE = /* glsl */ `
uniform sampler2D tInfo; uniform vec4 uCelB, uFxC; uniform float uNow, uTwos, uMarks; uniform vec3 uCelWorld; // uCelB: line, glow, film, streaks; uFxC: hit, held
${INK_OF}
float castAt(vec2 uv){ return step(.92, inkOf(textureLod(tInfo, uv, 0.).w)); }
/** Tapered strokes round the middle: how solid they are at angle an and distance r, if n of them reach in to \`to\`. */
float wedge(float an, float r, float n, float to, float thin, float seed){
  float a = an/6.2831853*n, i = floor(a), h = hash21(vec2(mod(i, n), seed)), h2 = hash21(vec2(mod(i, n) + 77., seed)), tip = to + .30*h2; if(h < thin) return 0.;
  float wide = (.10 + .38*h)*clamp((r - tip)/.42, 0., 1.), e = fwidth(r)*n*.22/max(r, .1) + .004; return smoothstep(e, -e, abs(fract(a) - .5 + (h2 - .5)*.3) - wide)*step(tip, r);
}`;
const gradeFrag = (hook: string, cel = false) => /* glsl */ `
uniform sampler2D tHdr, tBloom, tDepth; uniform vec2 uRes; uniform float uPx, uTime, uBloom;
uniform vec4 uGradeA; // exposure, contrast, saturation, temperature
uniform vec4 uGradeB; // vignette, paper, grain, chroma
uniform vec3 uTint; uniform float uPosterize;
uniform vec4 uFxA; // speed, boost, zoomies, cone
uniform vec4 uFxB; // wet, flash, fade, desat
uniform vec3 uFlashColor; uniform vec4 uWear;
${GLSL_NOISE}${cel ? CEL_GRADE : ''}
vec3 toSrgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,0.),vec3(1./2.4))-.055, step(.0031308,c)); }
vec3 shoulder(vec3 c){ // linear up to .75, then a soft roll-off that keeps hues
  float m = max(c.r,max(c.g,c.b)); if(m <= .75) return c; float n = .75 + .25*(1.-exp(-(m-.75)/.25*.8)); return mix(c*(n/m), vec3(n), clamp((m-1.)*.12,0.,.6)); }
vec3 post(vec3 col, vec2 uv, float time){ ${hook || 'return col;'} }
void main(){
  vec2 uv = vUv, q = uv - .5; float asp = uRes.x/uRes.y; vec2 qa = q*vec2(asp,1.); float rad = length(qa);
  if(uFxB.x > 0.){ vec2 g = floor(uv*vec2(asp,1.)*9.), f = fract(uv*vec2(asp,1.)*9.)-.5; float h = hash21(g+3.); vec2 off = (hash22(g)-.5)*.5; float dr = length((f-off)*vec2(1.,.7+.3*sin(uTime*2.+h*6.))); float inD = smoothstep(.30*h*uFxB.x, .0, dr)*step(.45,h); uv += (f-off)*inD*.09; }
  ${cel ? CEL_PIC : `if(uFxA.z > 0.){ uv += sin(vec2(uv.y,uv.x)*vec2(17.,13.) + uTime*vec2(5.,6.3))*.0032*uFxA.z*smoothstep(.15,.7,rad); }
  // speed smears the edge of the picture; a cheap lens (and the zoomies) spread its colours: red ahead, blue behind
  vec3 col = texture(tHdr, uv).rgb; float blur = (uFxA.x*.5 + uFxA.y)*smoothstep(.18,.75,rad), ca = uGradeB.w + uFxA.z*.35;
  if(blur > .01){
    float s = min(ca*2., 1.), jitter = fract(52.98*fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); vec2 dir = q*(.055*blur + rad*.02*ca); col = vec3(0.);
    float n = floor(clamp(length(dir*uRes)*.4, 6., 16.)); // looks close together, or small bright things would leave dots instead of streaks
    for(float i=0.;i<n;i++){ float t = (i + jitter)/n; col += textureLod(tHdr, uv - dir*(t - .3*s), 0.).rgb*vec3(1. + s*(1. - 2.*t), 1., 1. - s*(1. - 2.*t)); }
    col /= n;
  } else if(ca > 0.){ vec2 d = q*rad*.012*ca; col.r = texture(tHdr, uv + d).r; col.b = texture(tHdr, uv - d).b; }`}
  col += texture(tBloom, uv).rgb * uBloom${cel ? '*mix(vec3(1.), vec3(1.75, .95, .62), uCelB.y)' : ''};
  // speed lines: ink strokes at the edge of vision
  ${cel ? CEL_LINES : `float sp = uFxA.x; if(sp > .02){ float an = atan(qa.y, qa.x); float fr = floor(uTime*18.); float n = noise(vec2(an*26., fr*3.7)); float n2 = noise(vec2(an*61., fr*5.1)); float k = smoothstep(.62,.8, n*.65+n2*.45) * smoothstep(.62 - .22*sp, .95, rad); col = mix(col, vec3(1.02), k*.42*sp); }`}
  col *= uGradeA.x; col *= mix(vec3(1.), vec3(1.+.10*uGradeA.w, 1., 1.-.12*uGradeA.w), 1.); col *= uTint;
  float l = luma(col); col = mix(vec3(l), col, uGradeA.z*(1.-uFxB.w));
  col = shoulder(max(col,0.));
  col = toSrgb(col); col = (col-.5)*uGradeA.y + .5;
  if(uPosterize > 0.) col = floor(col*uPosterize + .5)/uPosterize;
  col = post(col, vUv, uTime);${cel ? CEL_PRINT : ''}
  // paper tooth and grain
  if(uGradeB.y > 0.){ vec2 pp = vUv*uRes/uPx; float pap = noise(pp*.55)*.5 + noise(pp*.21+7.)*.3 + noise(vec2(pp.x*.07,pp.y*.6))*.2; col *= 1. - (pap-.42)*.13*uGradeB.y; }
  if(uGradeB.z > 0.) col += (hash21(vUv*uRes + fract(uTime)*91.) - .5)*uGradeB.z;
  col *= 1. - uGradeB.x*smoothstep(.45, 1.05, rad);
  if(uFxA.w > 0.){ float r = length(qa*vec2(.86,1.)) ; float edge = mix(1.3,.47,uFxA.w); float rim = smoothstep(edge-.012, edge, r); vec3 pl = mix(vec3(.93,.95,.97), vec3(.70,.76,.84), smoothstep(edge, edge+.34, r)) * (1.-.10*step(.5,fract(atan(qa.y,qa.x)*3.))); col = mix(col, pl*(.9+.1*sin(r*40.)), rim*.93); col *= 1. - .6*smoothstep(.012,.0,abs(r-edge)); }
  col = mix(col, uFlashColor, clamp(uFxB.y,0.,1.)); col *= 1. - uFxB.z;
  o = vec4(clamp(col,0.,1.), 1.);
}`;

/** Cats and things stay sharp. Behind them the painting is pulled out into streaks that run away from where one is going, and drawn anew with every drawing. */
const CEL_PIC = /* glsl */ `vec3 col = texture(tHdr, uv).rgb; float actor = castAt(uv), an0 = atan(qa.y - .03, qa.x), beat0 = floor(uNow*uTwos), far0 = length(qa - vec2(0., .03)), rush = clamp(uFxA.y*1.25*uFxA.x + uFxA.z, 0., 1.)*uCelB.w;
  if(rush > .02 && actor < .5){
    float n = 150., a = an0/6.2831853*n, i = floor(a), h = hash21(vec2(mod(i, n), mod(beat0, 64.))), s = 0.; float inner = mix(.62, .30, rush) + .16*h, m = smoothstep(inner, inner + .05, rad)*rush; // the road ahead stays as it is
    if(m > .01){
      float b = (i + .5)/n*6.2831853; vec2 dir = vec2(cos(b), sin(b)); vec3 sum = vec3(0.); float w = 1e-4;
      for(int k = 0; k < 9; k++){ float r = inner + .02 + .085*(float(k) + h) /* the same all along the streak */; vec2 p = (dir*r + vec2(0., .03))/vec2(asp, 1.) + .5; if(abs(p.x - .5) > .499 || abs(p.y - .5) > .499) continue; float on = 1. - castAt(p); sum += textureLod(tHdr, p, 1.).rgb*on; w += on; }
      vec3 streak = sum/w; streak *= .84 + .34*h; if(w > .5) col = mix(col, streak, m*.92);
    }
  }`;
const CEL_LINES = /* glsl */ `float sp = uFxA.x*uCelB.w, seed = mod(beat0, 61.); vec3 paper = vec3(1.04, 1.02, .97);
  if(sp > .05) col = mix(col, paper, wedge(an0, rad, 96., mix(1.02, .56, sp), .72 - .22*sp, seed)*(.45 + .45*sp)*(1. - actor));
  if(uFxC.x > .01){ float r = rad, far = mix(.95, .40, uFxC.x), ink = wedge(an0, r, 40., far - .012, .12, floor(uNow*uTwos)), in_ = wedge(an0, r - .02, 40., far, .12, floor(uNow*uTwos)); col = mix(col, uCelWorld*.10, ink*(1. - actor)*.85); col = mix(col, paper, in_*(1. - actor)); }`;
/** The print: blacks go a little blue and whites a little cream, grain that lives as long as a drawing, and round a held drawing the edge of a postcard. */
const CEL_PRINT = /* glsl */ `
  { float f = uCelB.z; vec3 c = clamp(col, 0., 1.), p = c*c*(3. - 2.*c); c = mix(c, p, .30*f); c = mix(c, mix(vec3(.030, .020, .075), vec3(1., .992, .955), c), f);
    vec2 g = vUv*uRes/uPx; float t = mod(floor(uTime*24.), 97.), gr = noise(g*.62 + t*vec2(17.3, 9.1)) + .6*noise(g*.27 - t*vec2(5.7, 23.9)) - .8; c += gr*.030*f*(1. - .5*luma(c)); col = c;
    if(uFxC.y > .001){ vec2 b = abs(q)*vec2(asp, 1.) - vec2(asp, 1.)*.5 + mix(-.02, .034, uFxC.y); float d = length(max(b + .03, 0.)) - .03 + min(max(b.x + .03, b.y + .03), 0.), e = 1.2/uRes.y; col = mix(col, vec3(.995, .975, .925)*(1. - .03*noise(g*.3)), smoothstep(-e, e, d)); col = mix(col, vec3(.36, .27, .50), smoothstep(e*1.6, 0., abs(d))*.7*uFxC.y); } }`;

export const FXAA_FRAG = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uOn; // 0 no, 1 the picture is stretched to the screen, 2 pixel for pixel
vec3 P(vec2 q){ return textureLod(tSrc, vUv + q*uTexel, 0.).rgb; }
float L(vec3 k){ return dot(k, vec3(.299, .587, .114)); }
float L(vec2 q){ return L(P(q)); }
void main(){
  o = vec4(P(vec2(0.)), 1.); if(uOn < .5) return;
  float c = L(o.rgb), ne = L(vec2(1, 1)), nw = L(vec2(-1, 1)), se = L(vec2(1, -1)), sw = L(vec2(-1, -1));
  if(uOn < 1.5){ // a short blur along every edge, which also hides the seams between stretched pixels
    vec2 d = vec2(nw + ne - sw - se, sw + nw - se - ne); d = clamp(d/(min(abs(d.x), abs(d.y)) + max((ne + nw + se + sw)*.03125, 1./128.)), -8., 8.);
    vec3 a = .5*(P(d*-.1667) + P(d*.1667)), b = .5*a + .25*(P(d*-.5) + P(d*.5)); float k = L(b);
    o.rgb = k < min(c, min(min(ne, nw), min(se, sw))) || k > max(c, max(max(ne, nw), max(se, sw))) ? a : b; return;
  }
  float n = L(vec2(0, 1)), s = L(vec2(0, -1)), e = L(vec2(1, 0)), w = L(vec2(-1, 0)), hi = max(c, max(max(n, s), max(e, w))), range = hi - min(c, min(min(n, s), min(e, w)));
  if(range < max(.045, hi*.14)) return; // calm places keep every bit of their texture
  // On which side is the edge? Then along it both ways until it ends: that tells how much of this pixel lies beyond it.
  bool level = abs(nw + sw - 2.*w) + 2.*abs(n + s - 2.*c) + abs(ne + se - 2.*e) >= abs(nw + ne - 2.*n) + 2.*abs(w + e - 2.*c) + abs(sw + se - 2.*s);
  float a = level ? n : e, b = level ? s : w, side = abs(a - c) >= abs(b - c) ? 1. : -1., step_ = side > 0. ? a - c : b - c, mid = c + .5*step_;
  vec2 up = (level ? vec2(0, 1) : vec2(1, 0))*side, along = level ? vec2(1, 0) : vec2(0, 1), far = vec2(0.), end = vec2(0.); bvec2 done = bvec2(false);
  for(int i = 0; i < 9; i++){
    float d = i < 5 ? float(i) + 1. : i == 5 ? 6.5 : i == 6 ? 8.5 : i == 7 ? 11.5 : 16.5;
    if(!done.x){ far.x = d; end.x = L(up*.5 + along*d) - mid; done.x = abs(end.x) >= abs(step_)*.25; }
    if(!done.y){ far.y = d; end.y = L(up*.5 - along*d) - mid; done.y = abs(end.y) >= abs(step_)*.25; }
    if(done.x && done.y) break;
  }
  float shift = ((far.x < far.y ? end.x : end.y) < 0.) != (step_ > 0.) ? .5 - min(far.x, far.y)/(far.x + far.y) : 0.;
  float speck = smoothstep(0., 1., abs((2.*(n + s + e + w) + ne + nw + se + sw)/12. - c)/range); // what is smaller than a pixel melts into its surroundings
  o.rgb = P(up*max(shift, speck*speck*.5));
}`;

/** The pictures one view needs on its way to the screen: painted colours, what the inker needs, ambient occlusion (twice, for blurring), edges, inked, graded. */
interface Targets {
  w: number; h: number; used: number;
  paint: THREE.WebGLRenderTarget; info: THREE.WebGLRenderTarget; ao: THREE.WebGLRenderTarget; aoB: THREE.WebGLRenderTarget; edge: THREE.WebGLRenderTarget; hdr: THREE.WebGLRenderTarget; ldr: THREE.WebGLRenderTarget;
  bloom: THREE.WebGLRenderTarget[];
}

/**
 * Shadows around one place, and the camera in the sun that draws them. The close and the near one are drawn anew for every view; far ones keep for a few frames, so every view has its own.
 * But only of what stands still: whoever walks on while his shadow is left behind steps out of his own shade and gets it back with the next map, a dozen times a second. So everything that
 * has moved between two far maps (`stirs`, `moved`) stays out of the next one, and is drawn into a copy of it (`wide`) with every frame.
 */
interface ShadowMap { rt: THREE.WebGLRenderTarget; cam: THREE.OrthographicCamera; matrix: THREE.Matrix4; focus: THREE.Vector3; drawn: number; used: number; stirs: WeakMap<Float32Array, Stir>; moved: WeakMap<THREE.Object3D, Float32Array> }
/** How far they reach, and how many frames old a far one may get. The close one shows the racer's own shadow, down to the ears; where many views share the window none is drawn, and the near one takes in less instead. */
const CLOSE = 14, NEAR = 46, NEAR_OF_MANY = 28, FAR = 230, KEEP = 8;
/** So much of the near map counts alone (see `within` in shaderlib.ts): what lies in there, and with it all of its shadow, need not be in the far one. */
const ALONE = 0.88;
/** Cats with a radius from here on are giants. From so many times its radius away something is a dot, up to so many one sees it breathe, and the shadow of somebody so far behind the camera (or six times his radius) falls where nobody looks. */
const GIANT = 4, DOT = 70, CLEAR = 10, BEHIND = 25;

/** Something solid that has been painted and still has to be drawn for the inker. */
interface Drawn { geometry: THREE.BufferGeometry | null; material: THREE.Material | null; object: THREE.Object3D | null; group: THREE.GeometryGroup | null }

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
const NO_FX: ViewFx = {};
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export class GfxRenderer {
  readonly gl: THREE.WebGLRenderer;
  /** Opaque world, cats, glass and water. */
  readonly scene = new THREE.Scene();
  /** Particles, trails, auras: drawn after the ink, see fx.ts. Materials test against G.uSceneDepth themselves. */
  readonly overlay = new THREE.Scene();
  readonly sky = new Sky();
  style: StyleSpec = DEFAULT_STYLE;
  quality: QualityLevel = 'high';
  /** Point lights of the current track (world space); the nearest ones to each view are used. */
  lights: LightData[] = [];
  /** Extra lights for this frame (boost glows, item flashes). Cleared after every render. */
  frameLights: { pos: THREE.Vector3; color: THREE.Color; radius: number }[] = [];
  /** A lens that blurs and a film to develop, while somebody is taking photographs (lab.ts). Races do without. */
  lab: Lab | null = null;
  private out: THREE.WebGLRenderTarget | null = null; // where finished pictures go; null = the window
  private q = QUALITY.high;
  private width = 1; private height = 1;
  private targets: Targets[] = [];
  private frame = 0;
  private close!: ShadowMap; private near!: ShadowMap; private far: ShadowMap[] = []; private wide!: ShadowMap;
  private pAO; private pAOBlur; private pEdge; private pInk; private pDown; private pUp; private pFXAA;
  /** The inker of the animated look: the same numbers, another hand. Made when it is first wanted. */
  private pCelInk: Pass | null = null; private twos = 0;
  private pGrade!: Pass; private gradeSrc = '';
  private lightPool: { d: number; p: THREE.Vector3; c: THREE.Color; r: number }[] = [];

  /** The fog in the valley, where a track has it. */
  mist: Fog | null = null; private wardrobe: Wardrobe | null = null; private worn: Worn = { a: 0, b: 0, k: 0 };
  readonly canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement, quality: QualityLevel = 'high') {
    this.canvas = canvas;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    this.gl.autoClear = false;
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; // the grade pass encodes sRGB itself
    this.gl.toneMapping = THREE.NoToneMapping;
    this.gl.info.autoReset = false;
    this.scene.matrixWorldAutoUpdate = this.overlay.matrixWorldAutoUpdate = false; // render() does it, once per frame instead of once per pass
    for (const [all, some] of [[this.casters, this.some], [this.skins, this.someSkins]]) all.overrideMaterial = some.overrideMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, colorWrite: false });
    G.uBrush.value = makeBrushTexture();
    const u = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    const solid = { tDepth: { value: null }, uCam: { value: new THREE.Vector4() }, uShift: { value: new THREE.Vector2() } }, pens = u({ uInkB: new THREE.Vector4(), uInkFade: new THREE.Vector2() });
    this.pAO = new Pass(AO_FRAG, { ...u({ tInfo: null, uRes: new THREE.Vector2(), uRadius: 1.5 }), ...solid });
    this.pAOBlur = new Pass(AO_BLUR, { ...u({ tAO: null, uTexel: new THREE.Vector2() }), ...solid });
    this.pEdge = new Pass(EDGE_FRAG, { ...u({ tInfo: null }), uMarks: G.uMarks, ...pens, ...solid });
    this.pInk = new Pass(INK_FRAG, {
      ...u({ tColor: null, tInfo: null, tAO: null, tEdge: null, uInkColor: new THREE.Color(), uInkA: new THREE.Vector4(), uCelB: new THREE.Vector4(1), uCelC: new THREE.Vector3(1), uPen: new THREE.Vector4(), uBell: new THREE.Vector4(), uSun: new THREE.Vector2(), uAoStrength: 0, uAoColor: new THREE.Color(), uMarkColors: MARKS.map((c) => new THREE.Color(c)) }),
      uMarks: G.uMarks, uRes: G.uRes, uPx: G.uPx, uTime: G.uTime, uNoise: G.uNoise, uFog: G.uFog, uFogColor: G.uFogColor, ...pens, ...solid,
    });
    this.pDown = new Pass(BLOOM_DOWN, u({ tSrc: null, uTexel: new THREE.Vector2(), uThreshold: 1 }));
    this.pUp = new Pass(BLOOM_UP, u({ tSrc: null, uTexel: new THREE.Vector2(), uK: 1 }), THREE.AdditiveBlending);
    this.pFXAA = new Pass(FXAA_FRAG, u({ tSrc: null, uTexel: new THREE.Vector2(), uOn: 1 }));
    this.scene.add(this.sky.mesh); this.splitDraws();
    this.setQuality(quality);
    this.setStyle(DEFAULT_STYLE);
  }

  setQuality(q: QualityLevel): void {
    const coarse = (q === 'low') !== (this.quality === 'low'); this.quality = q; this.q = QUALITY[q]; if (coarse && this.mist) this.layMist(true);
    this.dropShadows(); this.near = this.shadowMap(); this.wide = this.shadowMap(); this.close = this.shadowMap(Math.min(2048, this.q.shadow)); G.uShadow0.value = G.uShadow1.value = this.near.rt.depthTexture; G.uShadow2.value = this.close.rt.depthTexture;
    this.clearTargets();
  }

  /** Colours of the bright outlines. Friends on one screen wear their own, and everybody else is white. */
  setMarks(friends: readonly string[] = []): void { const c = this.pInk.mat.uniforms.uMarkColors.value as THREE.Color[]; MARKS.forEach((m, i) => { if (i) c[i].set(friends.length > 1 ? friends[i - 1] ?? '#ffffff' : m); }); }

  /** Safe to call again with the same style: only what changed is built anew. */
  setStyle(asked: StyleSpec): void {
    const same = asked === this.style && !!this.pGrade; this.style = asked; if (!same) this.wardrobe = asked.looks ? new Wardrobe(asked) : null; const s = this.wardrobe?.style ?? asked;
    setCels(!!s.cel); this.twos = s.cel ? s.onTwos ?? 0 : 0;
    if (s.cel) { // (with several looks the wardrobe writes these)
      const c = s.cel; G.uCel.value.set(c.deep, c.gloss, c.paint, c.edge); G.uCelWorld.value.set(c.world); G.uCelFur.value.set(c.fur); G.uCelCloth.value.set(c.cloth); this.pInk.mat.uniforms.uCelB.value.set(c.line, c.glow, c.film, c.streaks);
      this.pInk.mat.uniforms.uCelC.value.set(c.brush, c.swell, c.edge); G.uCelDots.value = c.dots;
      this.pCelInk ??= new Pass(`#define CEL\n${INK_FRAG}`, this.pInk.mat.uniforms);
    }
    const C = (c: THREE.Color, hex: string, k = 1) => c.set(hex).multiplyScalar(k);
    G.uSunDir.value.fromArray(s.sun.dir).normalize();
    C(G.uSunColor.value, s.sun.color, s.sun.intensity); C(G.uShadowColor.value, s.sun.shadow); G.uShadowStrength.value = s.sun.shadowStrength;
    C(G.uAmbSky.value, s.ambient.sky, s.ambient.intensity); C(G.uAmbGround.value, s.ambient.ground, s.ambient.intensity);
    G.uShade.value.set(s.shade.steps, Math.max(0.004, s.shade.softness), s.shade.wobble, s.shade.brush);
    G.uHatch.value.set(HATCHES.indexOf(s.shade.hatch), s.shade.hatchScale, s.shade.hatchStrength, s.shade.rim); G.uHatchMap.value = hatchMap(s.shade.hatch);
    C(G.uRimColor.value, s.shade.rimColor ?? '#ffffff');
    C(G.uFogColor.value, s.fog.color); G.uFog.value.set(s.fog.near, s.fog.far, s.fog.max ?? 1, s.fog.height ?? -1e4); G.uFogHeightFade.value = s.fog.heightFade ?? 0;
    const w = s.wind ?? { dir: [1, 0, 0], strength: 0.5 }; G.uWind.value.fromArray(w.dir as number[]).normalize().multiplyScalar(w.strength);
    const i = this.pInk.mat.uniforms, k = s.ink;
    i.uInkColor.value.set(k.color); i.uInkA.value.set(k.width, k.strength, k.wobble, k.boil); i.uInkB.value.set(k.depth, k.normal, k.id, k.glow ?? 0);
    i.uInkFade.value.set(k.fadeNear ?? 90, k.fadeFar ?? 420); i.uAoColor.value.set(s.sun.shadow).lerp(new THREE.Color(0, 0, 0), 0.25);
    for (const m of this.far) m.drawn = -Infinity; // the sun may have moved
    if (same) return; // shaders are dear, and a volume slider comes past here with every step
    const g = s.grade, src = gradeFrag(g.glsl ?? '', !!s.cel);
    if (!this.pGrade || src !== this.gradeSrc) {
      this.pGrade?.mat.dispose(); this.gradeSrc = src;
      this.pGrade = new Pass(src, {
        tHdr: { value: null }, tBloom: { value: null }, tDepth: { value: null }, uRes: G.uRes, uPx: G.uPx, uTime: G.uTime, uWear: G.uWear, uBloom: { value: 0 },
        uGradeA: { value: new THREE.Vector4() }, uGradeB: { value: new THREE.Vector4() }, uTint: { value: new THREE.Color() }, uPosterize: { value: 0 },
        uFxA: { value: new THREE.Vector4() }, uFxB: { value: new THREE.Vector4() }, uFlashColor: { value: new THREE.Color(1, 1, 1) },
        ...(s.cel ? { tInfo: { value: null }, uCelB: this.pInk.mat.uniforms.uCelB, uCelWorld: G.uCelWorld, uMarks: G.uMarks, uFxC: { value: new THREE.Vector4() }, uNow: G.uNow, uTwos: { value: 12 } } : null),
      });
    }
    const U = this.pGrade.mat.uniforms; U.uBloom.value = s.bloom.strength; U.uGradeA.value.set(g.exposure, g.contrast, g.saturation, g.temperature); U.uGradeB.value.set(g.vignette, g.paper, g.grain, g.chroma);
    U.uTint.value.set(g.tint ?? '#ffffff'); U.uPosterize.value = g.posterize ?? 0;
    this.sky.setStyle(s); this.layMist();
  }
  /** At low quality the fog is worked out more coarsely. */
  private layMist(anew = false): void {
    const want = (this.wardrobe?.style ?? this.style).mist; if (!want || (anew && this.mist)) { this.mist?.dispose(); this.mist = null; } if (!want) return;
    const spec = { ...want, ...(this.quality === 'low' ? COARSE : {}) }, m = this.mist, fits = m && m.spec.steps === { ...FOG, ...spec }.steps && m.spec.grain === { ...FOG, ...spec }.grain && String(m.spec.box) === String(spec.box ?? FOG.box);
    if (fits) { Object.assign(m.spec, spec); for (const k of ['lit', 'shade', 'glow'] as const) m.paint[k].set(m.spec[k]); } else { m?.dispose(); this.mist = new Fog(spec); }
  }

  /** CSS size of the canvas and device pixel ratio. */
  resize(w: number, h: number, dpr = 1): void {
    this.width = Math.max(2, Math.round(w * dpr)); this.height = Math.max(2, Math.round(h * dpr));
    this.gl.setPixelRatio(1); this.gl.setSize(this.width, this.height, false);
    this.clearTargets();
  }

  private clearTargets(): void {
    for (const t of this.targets) disposeTargets(t);
    this.targets.length = 0;
  }

  private getTargets(w: number, h: number): Targets {
    for (const t of this.targets) if (t.w === w && t.h === h) { t.used = this.frame; return t; }
    const make = (tw: number, th: number, o: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(tw, th, { depthBuffer: false, ...o }), half = { type: THREE.HalfFloatType } as const;
    const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), bloom: THREE.WebGLRenderTarget[] = [];
    for (let i = 0, bw = w2, bh = h2; i < 6 && bw > 8 && bh > 8; i++, bw >>= 1, bh >>= 1) bloom.push(make(bw, bh, half));
    const t: Targets = {
      w, h, bloom, used: this.frame,
      paint: make(w, h, { ...half, depthBuffer: true, samples: this.q.msaa, resolveDepthBuffer: false }),
      info: make(w, h, { depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }),
      ao: make(w2, h2), aoB: make(w2, h2), edge: make(w, h, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), hdr: make(w, h, half), ldr: make(w, h),
    };
    this.targets.push(t); return t;
  }

  // three.js sorts the scene and paints it once. Meanwhile a list is kept of everything solid, and when it arrives at the sky, which comes after all of that,
  // the list is drawn again for the inker, with the other half of every material (see infoMaterial).
  private splitting: Targets | null = null; private drawn: Drawn[] = []; private drawnCount = 0; private sight = new Sight();
  private splitDraws(): void {
    const gl = this.gl, c = gl.getContext() as WebGL2RenderingContext, { sight } = this, whole = gl.renderBufferDirect.bind(gl);
    const draw: typeof whole = (camera, scene, geometry, material, object, group) => {
      const what = geometry.userData.bunches as Bunches | undefined; if (!what) { whole(camera, scene, geometry, material, object, group); return; }
      const n = sight.look(what, camera); if (!n) return; const { start, count: size } = sight, type = what.bytes > 2 ? c.UNSIGNED_INT : c.UNSIGNED_SHORT;
      geometry.setDrawRange(start[0] / what.bytes, size[0]); whole(camera, scene, geometry, material, object, group); geometry.setDrawRange(0, Infinity); if (n < 2) return;
      // three.js has put everything in place for the first stretch, and it still is. Asked for every time: a graphics card that has been away comes back with new ones
      const many = gl.extensions.has('WEBGL_multi_draw') ? gl.extensions.get('WEBGL_multi_draw') as WEBGL_multi_draw : null, count = gl.info.render;
      if (many) many.multiDrawElementsWEBGL(c.TRIANGLES, size, 1, type, start, 1, n - 1); else for (let i = 1; i < n; i++) c.drawElements(c.TRIANGLES, size[i], type, start[i]);
      count.calls += many ? 1 : n - 1; for (let i = 1; i < n; i++) count.triangles += size[i] / 3;
    };
    gl.renderBufferDirect = (camera, scene, geometry, material, object, group) => {
      const t = this.splitting, info = !t || material.transparent || object.userData.inked ? null : infoMaterial(material); // (`inked`: other geometry brings the lines for this mesh)
      if (info !== material) draw(camera, scene, geometry, material, object, group); if (!t) return;
      if (info) { const d = (this.drawn[this.drawnCount++] ??= { geometry, material, object, group }); d.geometry = geometry; d.material = info; d.object = object; d.group = group; }
      if (object !== this.sky.mesh) return;
      gl.setRenderTarget(t.info);
      for (let i = 0; i < this.drawnCount; i++) { const d = this.drawn[i]; draw(camera, scene, d.geometry!, d.material!, d.object!, d.group!); d.geometry = d.material = d.object = d.group = null; }
      this.drawnCount = 0; gl.setRenderTarget(t.paint);
    };
  }

  /** Compiles every shader in both scenes up front so the race doesn't hitch. */
  async warmup(camera: THREE.Camera, on: (x: number) => void = () => undefined): Promise<void> {
    const crowd = this.gl.extensions.has('KHR_parallel_shader_compile'); if (!crowd) { await this.inTurns(this.scene, true, camera, (x) => on(x * 0.92)); await this.inTurns(this.overlay, false, camera, (x) => on(0.92 + x * 0.08)); }
    const ready = (): number => this.gl.info.programs!.reduce((n, p) => n + ((p as unknown as { isReady(): boolean }).isReady() ? 1 : 0), 0), had = crowd ? ready() : 0;
    const gl = this.gl, old = gl.getRenderTarget(), jobs: Promise<unknown>[] = [];
    // three.js builds one variant for the screen and another for off-screen targets: ask for the one that render() will use
    gl.setRenderTarget(ANY); jobs.push(...this.bothHalves(this.scene, camera), gl.compileAsync(this.overlay, camera)); for (const p of this.passes) if (p !== this.pFXAA) jobs.push(p.compile(gl));
    gl.setRenderTarget(null); jobs.push(this.pFXAA.compile(gl));
    const watch = crowd ? setInterval(() => on((ready() - had) / Math.max(1, gl.info.programs!.length - had)), 120) : 0;
    gl.setRenderTarget(old); await Promise.all(jobs); clearInterval(watch); this.rehearse(camera as THREE.PerspectiveCamera); this.keep();
  }
  private bothHalves(what: THREE.Object3D, camera: THREE.Camera): Promise<unknown>[] {
    const gl = this.gl, swapped: [THREE.Mesh, THREE.Material][] = [], colour = gl.compileAsync(what, camera, this.scene);
    what.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material)) return; const info = infoMaterial(m.material); if (info) { swapped.push([m, m.material]); m.material = info; } });
    const info = gl.compileAsync(what, camera, this.scene); for (const [m, was] of swapped) m.material = was; return [colour, info];
  }
  /** Gets something ready that is about to join a scene the player is already looking at. */
  async ready(what: THREE.Object3D, camera: THREE.Camera): Promise<void> {
    const gl = this.gl, old = gl.getRenderTarget();
    if (gl.extensions.has('KHR_parallel_shader_compile')) { gl.setRenderTarget(ANY); const jobs = this.bothHalves(what, camera); gl.setRenderTarget(old); await Promise.all(jobs); } else await this.inTurns(what, true, camera, () => undefined, this.scene);
    what.traverse((o) => this.hold((o as THREE.Mesh).material));
  }
  /** Firefox compiles while everybody waits. So it gets one material at a time, and the page may breathe in between. */
  private async inTurns(what: THREE.Object3D, solid: boolean, camera: THREE.Camera, on: (x: number) => void, scene: THREE.Object3D = what): Promise<void> {
    const gl = this.gl, c = gl.getContext(), todo = new Map<THREE.Material, THREE.Mesh>(), list = gl.info.programs!; let last = performance.now(), done = 0;
    what.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !Array.isArray(m.material) && !todo.has(m.material)) todo.set(m.material, m); });
    for (const [mat, mesh] of todo) {
      done++;
      const n = list.length, old = gl.getRenderTarget(), info = solid ? infoMaterial(mat) : null; gl.setRenderTarget(ANY);
      gl.compile(mesh, camera, scene as THREE.Scene); if (info) { mesh.material = info; gl.compile(mesh, camera, scene as THREE.Scene); mesh.material = mat; } gl.setRenderTarget(old);
      for (let i = n; i < list.length; i++) c.getProgramParameter((list[i] as unknown as { program: WebGLProgram }).program, c.LINK_STATUS); // asking is waiting
      if (performance.now() - last > 30) { on(done / todo.size); await new Promise((r) => setTimeout(r)); last = performance.now(); }
    }
  }
  private kept = new Map<Program, THREE.Material>();
  /**
   * Compiling is what loading screens are made of, and cats, effects and flat colours turn up again in the next race. So one material of every program is never really disposed: three.js
   * finds a program again only while some material holds on to its source. A retired material lets go of its textures. Beyond 320 programs the oldest unused ones go.
   */
  private keep(): void {
    for (const s of [this.scene, this.overlay]) s.traverse((o) => this.hold((o as THREE.Mesh).material));
    for (const [p, m] of this.kept) { if (this.kept.size <= 320) break; if (p.usedTimes > 1 || !m.userData.retired) continue; this.kept.delete(p); THREE.Material.prototype.dispose.call(m); }
  }
  private hold(mat?: THREE.Material | THREE.Material[]): void {
    if (!mat || Array.isArray(mat)) return; const props = this.gl.properties as unknown as { get(m: THREE.Material): { programs?: Map<string, Program> } };
    for (const m of [mat, infoMaterial(mat)]) if (m) for (const p of props.get(m).programs?.values() ?? []) if (!this.kept.has(p)) { this.kept.set(p, m); m.dispose = retire; }
  }
  /** Draws everything once, in view or not: the driver finishes a shader only when it meets the first mesh that uses it. */
  private rehearse(camera: THREE.PerspectiveCamera): void {
    const culled: THREE.Object3D[] = [], hidden: THREE.Object3D[] = [], none: THREE.InstancedBufferGeometry[] = []; // particles and trails that do not exist yet: one is drawn anyway
    for (const s of [this.scene, this.overlay]) s.traverse((o) => {
      if (!o.visible) { hidden.push(o); o.visible = true; } const m = o as THREE.Mesh, g = m.geometry as THREE.InstancedBufferGeometry | undefined; if (!m.isMesh) return;
      if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } if (g?.isInstancedBufferGeometry && g.instanceCount === 0) { none.push(g); g.instanceCount = 1; }
    });
    this.sight.all = true;
    try { this.render([{ camera, x: 0, y: 0, w: 1, h: 1 }], 0); } finally { this.sight.all = false; for (const o of culled) o.frustumCulled = true; for (const o of hidden) o.visible = false; for (const g of none) g.instanceCount = 0; }
  }

  /** The views of the last frame: for those who want to know from where they are seen. */
  views: readonly RenderView[] = [];

  render(views: RenderView[], time: number): void {
    this.views = views;
    this.frame++; this.gl.info.reset(); G.uNow.value = time; if (this.twos) time = Math.floor(time * this.twos + 1e-4) / this.twos; /* a drawing is held: wind, water, clouds and all */ G.uTime.value = time;
    this.scene.updateMatrixWorld(); this.overlay.updateMatrixWorld(); this.collect(this.scene);
    for (let i = 0; i < views.length; i++) this.renderView(views[i], i, time, views.length);
    this.solids.children.length = this.casters.children.length = this.skins.children.length = 0;
    this.frameLights.length = 0;
    for (let i = this.targets.length - 1; i >= 0; i--) if (this.frame - this.targets[i].used > (this.lab ? 2 /* pictures of all sizes */ : 120)) disposeTargets(this.targets.splice(i, 1)[0]);
    while (this.far.length > 1 && this.frame - this.far[this.far.length - 1].used > 120) disposeShadow(this.far.pop()!);
  }

  /** Draws one view into `out` instead of the window, as carefully as it gets whatever this machine can do in a race. For photographs. */
  shoot(v: RenderView, time: number, out: THREE.WebGLRenderTarget): void {
    const { width, height, q } = this, many = out.width * out.height; this.width = out.width; this.height = out.height; this.out = out; this.q = { ...QUALITY.high, msaa: many > 5e6 ? 2 : 4, shadow: q.shadow };
    try { this.render([v], time); } finally { this.width = width; this.height = height; this.out = null; this.q = q; this.gl.setRenderTarget(null); this.gl.setViewport(0, 0, width, height); }
  }

  // What there is to draw, picked from the tree of the scene once per frame: most of the tree is the bones of cats, and every pass of every view would climb through
  // all of them. The two lists only borrow their children (`add` would take them away from the tree).
  private solids = list(); private casters = list(); private skins = list(); // (casters with bones: three.js would rebuild the shadow material at every change from one sort to the other)
  private some = list(); private someSkins = list(); // those of them that are wanted at the moment, see `pick`
  private collect(o: THREE.Object3D): void {
    if (!o.visible) return; const d = o as THREE.Mesh & { isSkinnedMesh?: true; isLine?: true; isPoints?: true; isSprite?: true; isLOD?: true; isGroup?: true };
    if (d.isMesh || d.isLine || d.isPoints || d.isSprite || d.isLOD || (d.isGroup && o.renderOrder)) { // the rest of such a branch is left to three.js
      const deep = o.children.length > 0, on = 1 << SHADOW_LAYER; if (deep || o.layers.mask & ~on) this.solids.children.push(o); if (deep || o.layers.mask & on) (d.isSkinnedMesh ? this.skins : this.casters).children.push(o); return;
    }
    for (let i = 0; i < o.children.length; i++) this.collect(o.children[i]);
  }

  /** In every pass with a new number three.js bends all skeletons and looks through all buffers again. Nothing of that changes within a frame, so these passes share one. */
  private draw(what: THREE.Scene, camera: THREE.Camera): void { const info = this.gl.info.render, was = info.frame; info.frame = -this.frame - 1; this.sight.blink(); this.gl.render(what, camera); info.frame = was; }

  private renderView(v: RenderView, index: number, time: number, nViews: number): void {
    const gl = this.gl, q = this.q, s = this.wardrobe?.style ?? this.style, cam = v.camera; if (v.worn) Object.assign(this.worn, v.worn); /* a photograph shows the hour at which it was taken */ this.wardrobe?.wear(this.worn, { ink: this.pInk.mat.uniforms, grade: this.pGrade.mat.uniforms, sky: this.sky, fog: this.mist }); if (!this.wardrobe) G.uWear.value.set(0, 0, 0, 0);
    const pw = Math.max(2, Math.round(v.w * this.width)), ph = Math.max(2, Math.round(v.h * this.height));
    const scale = nViews > 1 ? Math.min(1, q.scale) : q.scale;
    const w = Math.max(2, Math.round(pw * scale)), h = Math.max(2, Math.round(ph * scale));
    const t = this.getTargets(w, h);
    const asp = pw / ph; if (Math.abs(cam.aspect - asp) > 1e-4) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
    const focus = v.focus ?? _v2.set(0, 0, -14).applyMatrix4(cam.matrixWorld);
    this.pickLights(focus);
    this.renderShadows(cam, focus, index, nViews, h);
    const px = h / 1080 * (nViews > 1 ? 1.25 : v.fine ?? 1); G.uRes.value.set(w, h); G.uPx.value = px;
    this.sky.update(G.uEye.value.setFromMatrixPosition(cam.matrixWorld), cam.far, time); G.uView.value.copy(cam.matrixWorldInverse); G.uProj.value.copy(cam.projectionMatrix);

    gl.setClearColor(0x000000, 0); gl.setRenderTarget(t.info); gl.clear(true, true, false); gl.setRenderTarget(t.paint); gl.clear(true, true, false);
    useBlock(index); this.drawnCount = 0; this.splitting = t; this.draw(this.solids, cam); this.splitting = null;

    const ui = this.pInk.mat.uniforms, P = cam.projectionMatrix.elements, info = t.info.texture, depth = t.info.depthTexture;
    ui.tDepth.value = depth; ui.uCam.value.set(cam.near, cam.far, 1 / P[0], 1 / P[5]); ui.uShift.value.set(P[8], P[9]);
    const doAO = q.ao && s.shade.ao > 0;
    if (doAO) {
      let u = this.pAO.mat.uniforms; u.tInfo.value = info; u.uRes.value.set(t.ao.width, t.ao.height); this.pAO.render(gl, t.ao);
      u = this.pAOBlur.mat.uniforms; u.tAO.value = t.ao.texture; u.uTexel.value.set(1 / t.ao.width, 1 / t.ao.height); this.pAOBlur.render(gl, t.aoB);
    }
    if (s.ink.strength > 0) {
      const sun = _v.copy(G.uSunDir.value).transformDirection(cam.matrixWorldInverse); ui.uSun.value.set(sun.x, sun.y); const brush = s.cel ? ui.uCelC.value.x : 1; setPens(s.ink.width / brush, px * brush, ui.uPen.value, ui.uBell.value);
      this.pEdge.mat.uniforms.tInfo.value = info; this.pEdge.render(gl, t.edge);
    }
    ui.tColor.value = t.paint.texture; ui.tInfo.value = info; ui.tEdge.value = t.edge.texture; ui.tAO.value = t.aoB.texture; ui.uAoStrength.value = doAO ? s.shade.ao : 0;
    (s.cel ? this.pCelInk! : this.pInk).render(gl, t.hdr);
    this.mist?.render(gl, t.hdr, depth!, ui.uCam.value, ui.uShift.value, cam, time);

    if (this.overlay.children.length) {
      SCENE_DEPTH.uSceneDepth.value = depth; SCENE_DEPTH.uSceneCam.value.copy(ui.uCam.value);
      gl.setRenderTarget(t.hdr); this.lab?.behind(cam); gl.render(this.overlay, cam);
    }
    if (this.lab) { this.lab.soften(gl, t.hdr, depth!, ui.uCam.value, px); if (this.lab.before(cam)) { gl.setRenderTarget(t.hdr); gl.render(this.overlay, cam); cam.updateProjectionMatrix(); } }

    let bloomTex: THREE.Texture = BLACK;
    if (q.bloom && s.bloom.strength > 0 && t.bloom.length > 1) {
      const ud = this.pDown.mat.uniforms, uu = this.pUp.mat.uniforms; let src = t.hdr;
      for (let i = 0; i < t.bloom.length; i++) { ud.tSrc.value = src.texture; ud.uTexel.value.set(1 / src.width, 1 / src.height); ud.uThreshold.value = i === 0 ? s.bloom.threshold : 0; src = t.bloom[i]; this.pDown.render(gl, src); }
      uu.uK.value = s.bloom.radius;
      for (let i = t.bloom.length - 1; i > 0; i--) { const b = t.bloom[i]; uu.tSrc.value = b.texture; uu.uTexel.value.set(1 / b.width, 1 / b.height); this.pUp.render(gl, t.bloom[i - 1]); }
      bloomTex = t.bloom[0].texture;
    }
    const ug = this.pGrade.mat.uniforms, f = v.fx ?? NO_FX; ug.tHdr.value = t.hdr.texture; ug.tBloom.value = bloomTex; ug.tDepth.value = depth; ug.uBloom.value = s.bloom.strength;
    ug.uFxA.value.set(f.speed ?? 0, f.boost ?? 0, f.zoomies ?? 0, f.cone ?? 0); ug.uFxB.value.set(f.wet ?? 0, f.flash ?? 0, f.fade ?? 0, f.desat ?? 0); if (f.flashColor) ug.uFlashColor.value.copy(f.flashColor);
    if (ug.uFxC) { ug.tInfo.value = info; ug.uFxC.value.set(f.hit ?? 0, f.held ?? 0, 0, 0); ug.uTwos.value = this.twos || 12; }
    this.pGrade.render(gl, t.ldr);

    const x = Math.round(v.x * this.width), y = Math.round((1 - v.y - v.h) * this.height), lab = this.lab, tray = lab?.tray(w, h) ?? null, last = lab && (tray ?? this.out) ? lab.smooth : this.pFXAA;
    const uf = last.mat.uniforms; uf.tSrc.value = t.ldr.texture; uf.uTexel.value.set(1 / w, 1 / h); uf.uOn.value = !q.fxaa ? 0 : tray || (w === pw && h === ph) ? 2 : 1; if (tray) last.render(gl, tray);
    gl.setRenderTarget(null); gl.setViewport(x, y, pw, ph); gl.setScissor(x, y, pw, ph); gl.setScissorTest(true);
    if (tray) lab!.develop(gl, tray, info, depth!, ui.uCam.value, this.out); else last.render(gl, this.out);
    gl.setScissorTest(false); gl.setViewport(0, 0, this.width, this.height);
  }

  /** The lights that reach nearest to `focus`. The last ones fade while others come as close, so none is switched on or off in plain sight. */
  private pickLights(focus: THREE.Vector3): void {
    let n = 0; const time = G.uTime.value;
    for (const l of this.lights) {
      let k = l.intensity; if (l.look !== undefined && this.wardrobe) { const n = this.wardrobe.names.indexOf(l.look), w = G.uWear.value; k *= n > 0 ? w.getComponent(n - 1) : 1 - w.x - w.y - w.z - w.w; } const ph = l.phase ?? l.pos[0] * 1.7 + l.pos[2];
      if (l.flicker === 'candle') k *= 0.82 + 0.18 * Math.sin(time * 9 + ph) * Math.sin(time * 5.3 + ph * 2);
      else if (l.flicker === 'neon') k *= Math.sin(time * 2.1 + ph) > 0.93 ? (Math.sin(time * 61) > 0 ? 0.25 : 0.9) : 1;
      else if (l.flicker === 'pulse') k *= 0.65 + 0.35 * Math.sin(time * 2.4 + ph);
      else if (l.flicker === 'disco') k *= Math.sin(time * 6 + ph) > 0 ? 1 : 0.15;
      this.offer(n++, _s.fromArray(l.pos), focus, lightColor(l.color), k, l.radius, 0);
    }
    for (const l of this.frameLights) this.offer(n++, l.pos, focus, l.color, 1, l.radius, 25);
    const pool = this.lightPool, count = Math.min(n, this.q.lights, MAX_LIGHTS);
    for (let i = 0; i < Math.min(count + 1, n); i++) { let b = i; for (let j = i + 1; j < n; j++) if (pool[j].d < pool[b].d) b = j; const e = pool[b]; pool[b] = pool[i]; pool[i] = e; }
    const next = n > count ? pool[count].d : Infinity;
    for (let i = 0; i < count; i++) { const e = pool[i]; G.uLightPos.value[i].set(e.p.x, e.p.y, e.p.z, e.r); G.uLightCol.value[i].copy(e.c).multiplyScalar(Math.min(1, (next - e.d) / 6)); }
    G.uLightCount.value = count;
  }
  private offer(i: number, p: THREE.Vector3, focus: THREE.Vector3, c: THREE.Color, k: number, r: number, bonus: number): void {
    const e = (this.lightPool[i] ??= { d: 0, p: new THREE.Vector3(), c: new THREE.Color(), r: 0 }); e.p.copy(p); e.d = p.distanceTo(focus) - r - bonus; e.c.copy(c).multiplyScalar(k); e.r = r;
  }

  private shadowMap(n = this.q.shadow): ShadowMap {
    const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.magFilter = d.minFilter = THREE.LinearFilter;
    const rt = new THREE.WebGLRenderTarget(n, n, { depthTexture: d, format: THREE.RedFormat /* nobody looks at the colours */ }); this.gl.initRenderTarget(rt); // it must exist before anybody asks for it: every shader does, whether there is a shadow or not
    return { rt, cam: new THREE.OrthographicCamera(), matrix: new THREE.Matrix4(), focus: new THREE.Vector3(), drawn: -Infinity /* never: whoever waits for a turn may not wait with this one */, used: 0, stirs: new WeakMap(), moved: new WeakMap() };
  }
  private dropShadows(): void { for (const m of [this.close, this.near, this.wide, ...this.far]) if (m) disposeShadow(m); this.far.length = 0; }

  private renderShadows(cam: THREE.PerspectiveCamera, focus: THREE.Vector3, view: number, views: number, h: number): void {
    const { sun } = this.wardrobe?.style ?? this.style, on = sun.intensity > 0.01 && sun.shadowStrength > 0.01; G.uShadowOn.value = on ? 1 : 0; if (!on) return;
    const { near, close } = this, far = (this.far[view % 4] ??= this.shadowMap()), many = views > 2; far.used = this.frame;
    this.drawShadow(near, focus, many ? NEAR_OF_MANY : NEAR);
    // the close one only while the camera is near enough to tell the difference
    const px = (2 * G.uEye.value.setFromMatrixPosition(cam.matrixWorld).distanceTo(focus)) / (cam.projectionMatrix.elements[5] * h);
    if (!many && px < (2 * NEAR) / near.rt.width) { this.drawShadow(close, cam.getWorldDirection(_v).multiplyScalar(CLOSE * 0.35).add(focus), CLOSE); G.uShadowOn.value = 2; G.uShadowMat2.value.copy(close.matrix); }
    const age = this.frame - far.drawn, turn = this.far.some((m) => m !== far && m.drawn === this.frame); // with several views, one far map per frame is enough
    if (age >= (turn ? KEEP * 2 : KEEP) || age < 0 || far.focus.distanceToSquared(focus) > 45 * 45) this.drawFar(far, focus);
    G.uShadow0.value = near.rt.depthTexture; G.uShadowMat0.value.copy(near.matrix); G.uShadow1.value = this.withMovers(far, cam).rt.depthTexture; G.uShadowMat1.value.copy(far.matrix); G.uShadow2.value = (G.uShadowOn.value > 1 ? close : near).rt.depthTexture;
  }
  private drawShadow(map: ShadowMap, focus: THREE.Vector3, r: number): void { this.aim(map, focus, r); this.draw(this.casters, map.cam); this.draw(this.skins, map.cam); }
  /** Points a map at a place and wipes it. */
  private aim(map: ShadowMap, focus: THREE.Vector3, r: number): void {
    const gl = this.gl, c = map.cam, dir = G.uSunDir.value, steep = Math.abs(dir.y) > 0.99; map.focus.copy(focus); map.drawn = this.frame;
    c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 700; c.updateProjectionMatrix();
    c.up.set(steep ? 1 : 0, steep ? 0 : 1, 0); c.position.set(0, 0, 0); c.lookAt(_s.copy(dir).negate()); c.updateMatrixWorld();
    // snap to texels so shadows don't shimmer
    const texel = (2 * r) / map.rt.width, p = _s.copy(focus).applyMatrix4(c.matrixWorldInverse);
    p.x = Math.round(p.x / texel) * texel; p.y = Math.round(p.y / texel) * texel; p.z += 350; c.position.copy(p.applyMatrix4(c.matrixWorld)); c.updateMatrixWorld();
    c.layers.set(SHADOW_LAYER);
    map.matrix.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    gl.setRenderTarget(map.rt); gl.clear(true, true, false);
  }
  /** Sorts out who has moved since the last time, and draws the others. */
  private drawFar(map: ShadowMap, focus: THREE.Vector3): void {
    for (const { children } of [this.casters, this.skins]) for (const o of children as THREE.Mesh[]) {
      const rows = tableOf(o); if (rows) { let s = map.stirs.get(rows); if (!s) map.stirs.set(rows, (s = new Stir(rows))); s.look(); continue; }
      const e = o.matrixWorld.elements, was = map.moved.get(o); if (!was) { map.moved.set(o, new Float32Array([e[12], e[13], e[14], 0])); continue; }
      // the largest ones move while they stay where they are: they breathe, sing and wash. And of whom one sees no more than a dot, nobody sees the shade
      const r = ballOf(o, _v), d = _v.distanceTo(focus), walks = Math.abs(e[12] - was[0]) + Math.abs(e[13] - was[1]) + Math.abs(e[14] - was[2]) > Math.max(0.1, d / 200); // (four pixels)
      was[3] = d / r < (walks ? DOT : (o as THREE.SkinnedMesh).isSkinnedMesh && r > GIANT ? CLEAR : 0) ? 1 : 0; for (let k = 0; k < 3; k++) was[k] = e[12 + k];
    }
    this.aim(map, focus, FAR); this.pick(map, 0); this.drawSome(map);
  }
  /** The far map as it is at this moment. */
  private withMovers(map: ShadowMap, eye: THREE.Camera): ShadowMap {
    if (!this.pick(map, 1, eye)) { this.sight.only = this.sight.except = null; return map; }
    this.gl.copyTextureToTexture(map.rt.depthTexture!, this.wide.rt.depthTexture!); this.gl.setRenderTarget(this.wide.rt); this.drawSome(map); return this.wide;
  }
  /** Who has moved (1), or who has not (0)? What is rigid lies in one mesh together, and `sight` picks it out of there. What moves in the middle of the near map is not wanted, except what is large by the mist, which asks the far one everywhere. */
  private pick(map: ShadowMap, want: 0 | 1, eye?: THREE.Camera): boolean {
    const { sight, near } = this, spare = want === 1 && !this.mist; sight.only = want; sight.stirs = map.stirs; sight.except = spare ? near.cam : null; sight.part = ALONE; sight.blink(); let any = false;
    for (const [from, to] of [[this.casters, this.some], [this.skins, this.someSkins]]) {
      to.children.length = 0;
      for (const o of from.children as THREE.Mesh[]) {
        if (tableOf(o) ? want && !sight.look(o.geometry.userData.bunches, map.cam) : (map.moved.get(o)?.[3] ?? 0) !== want || this.useless(o, map, spare, eye)) continue;
        to.children.push(o); any = true;
      }
    }
    return any;
  }
  /** Is somebody's shadow of no use in the far map: does it lie outside, or in the middle of the near map, or is he far behind the `eye`? */
  private useless(o: THREE.Mesh, map: ShadowMap, spare: boolean, eye?: THREE.Camera): boolean {
    const r = ballOf(o, _v), out = (m: THREE.Matrix4) => { _s.copy(_v).applyMatrix4(m); return Math.max(Math.abs(_s.x - 0.5), Math.abs(_s.y - 0.5)) * 2; }; if (out(map.matrix) > 1 + r / FAR) return true; if (!eye) return false;
    const e = eye.matrixWorld.elements, small = r < GIANT; return ((spare || small) && out(this.near.matrix) + r / this.near.cam.right < ALONE) || (_v.x - e[12]) * e[8] + (_v.y - e[13]) * e[9] + (_v.z - e[14]) * e[10] > Math.max(BEHIND, 6 * r);
  }
  private drawSome(map: ShadowMap): void { for (const what of [this.some, this.someSkins]) { if (what.children.length) this.draw(what, map.cam); what.children.length = 0; } this.sight.only = this.sight.except = null; }

  /** Draw calls and triangles of the last frame. */
  get stats(): { calls: number; triangles: number; programs: number } { const i = this.gl.info; return { calls: i.render.calls, triangles: i.render.triangles, programs: i.programs?.length ?? 0 }; }

  private get passes(): Pass[] { return [this.pAO, this.pAOBlur, this.pEdge, this.pInk, ...(this.pCelInk ? [this.pCelInk] : []), this.pDown, this.pUp, this.pGrade, this.pFXAA, ...(this.mist?.passes ?? [])]; }

  dispose(): void {
    this.clearTargets(); this.dropShadows(); this.casters.overrideMaterial!.dispose(); this.skins.overrideMaterial!.dispose(); this.sky.dispose(); this.mist?.dispose(); G.uBrush.value?.dispose(); for (const p of this.passes) p.mat.dispose();
    for (const m of this.kept.values()) THREE.Material.prototype.dispose.call(m); this.kept.clear(); this.gl.dispose();
  }
}

/** A scene whose matrices are looked after elsewhere. */
function list(): THREE.Scene { const s = new THREE.Scene(); s.matrixAutoUpdate = s.matrixWorldAutoUpdate = false; return s; }

/** The table of matrices, if this is a mesh of many things that move. */
const tableOf = (o: THREE.Mesh): Float32Array | undefined => (o.geometry?.userData.bunches as Bunches | undefined)?.rows;
/** Roughly the ball around something: puts its middle into `at` and returns its radius, with room for a pose. */
function ballOf(o: THREE.Mesh, at: THREE.Vector3): number {
  const g = o.geometry as THREE.BufferGeometry | undefined; if (g && !g.boundingSphere) g.computeBoundingSphere(); const ball = (o as THREE.SkinnedMesh).boundingSphere ?? g?.boundingSphere, k = 1.3 * o.matrixWorld.getMaxScaleOnAxis();
  if ((o as unknown as THREE.InstancedMesh).isInstancedMesh) { at.setFromMatrixPosition(o.matrixWorld); return Infinity; } /* a crowd can be anywhere */ if (!ball) { at.setFromMatrixPosition(o.matrixWorld); return 3 * k; } /* a ghost with all that is on him */ at.copy(ball.center).applyMatrix4(o.matrixWorld); return ball.radius * k;
}

/** Any target that is not the screen will do to compile for. */
const ANY = new THREE.WebGLRenderTarget(4, 4);

/** Uniforms for overlay materials: sample the scene depth to hide behind the world and to fade softly near it. */
export const SCENE_DEPTH = { uSceneDepth: { value: null as THREE.Texture | null }, uSceneCam: { value: new THREE.Vector4() } };

const BLACK = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();

const colorCache = new Map<string, THREE.Color>();
const lightColor = (h: string): THREE.Color => { let c = colorCache.get(h); if (!c) colorCache.set(h, (c = new THREE.Color(h))); return c; };

function disposeTargets(t: Targets): void { t.info.depthTexture?.dispose(); for (const r of [t.paint, t.info, t.ao, t.aoB, t.edge, t.hdr, t.ldr, ...t.bloom]) r.dispose(); }
function disposeShadow(m: ShadowMap): void { m.rt.depthTexture?.dispose(); m.rt.dispose(); }

/** Tileable brushwork: r blotches, g dry strokes, b pigment, a edge wobble. */
function makeBrushTexture(): THREE.DataTexture {
  const n = 256, d = new Uint8Array(n * n * 4);
  const rnd = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const val = (x: number, y: number, fx: number, fy: number, s: number) => { // periodic value noise
    const X = (x / n) * fx, Y = (y / n) * fy, ix = Math.floor(X), iy = Math.floor(Y); let u = X - ix, v = Y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const g = (a: number, b: number) => rnd(((a % fx) + fx) % fx, ((b % fy) + fy) % fy, s);
    return (g(ix, iy) * (1 - u) + g(ix + 1, iy) * u) * (1 - v) + (g(ix, iy + 1) * (1 - u) + g(ix + 1, iy + 1) * u) * v;
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    const blot = val(x, y, 4, 4, 1) * 0.5 + val(x, y, 9, 9, 2) * 0.3 + val(x, y, 21, 21, 3) * 0.2;
    const warp = val(x, y, 6, 6, 8) * 10;
    const stroke = val(x, y + warp, 5, 48, 4) * 0.6 + val(x, y + warp, 11, 96, 5) * 0.4;
    d[i] = blot * 255; d[i + 1] = stroke * 255; d[i + 2] = val(x, y, 3, 3, 6) * 255; d[i + 3] = (val(x, y, 24, 24, 7) * 0.6 + val(x, y, 64, 64, 9) * 0.4) * 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
