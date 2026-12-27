// Morning fog that lies in a valley: taller than a cat, and thin enough to see through. It is marched through at half the size of the picture or less, between the ink and
// the effects, with the depth of everything solid at hand, so things stand in it and fade the deeper they stand.
// Whoever runs through it parts it. Lanes live in a small map of the valley seen from above (LANES), and close again within some seconds: red = how open it is here,
// green = somebody is past here, blue = there is a lane nearby. What was pushed aside curls along the edges of a lane, but only behind a cat and never ahead of it, so that whoever leads can see the road too.
import * as THREE from 'three';
import { DEPTH_LIB } from './ink.ts';
import { GLSL_NOISE_TABLE } from './shaderlib.ts';
import { Pass } from './renderer.ts';
import { G } from './toon.ts';
import type { FogNumbers } from '../core/types.ts';

// The numbers (FogNumbers in core/types.ts), in groups:
//   floor: height of the field; low: how far down the fog reaches (a deeper valley behind it); top: how high it stands above the field
//   density: how much one unit of it hides; foot: how much more of it lies at the very bottom; clear: the most it ever hides, as a thickness (1.6: a fifth still comes through)
//   swell, swellSize: the top goes up and down; wisp, wispSize: how much it is torn into wisps, and how fine they are; patch: how much it gathers in banks, with thin places between them
//   box: the part of the world that has lanes; bank: what is pushed up beside a lane; close: seconds until one has closed; reach: half its width; vault: how high it is; drift: how fast its edges run; fray: how ragged they are
//   far: nothing further away is worked out; steps; grain: 2 = worked out at half the size of the picture, 4 = at a quarter
export type FogSpec = FogNumbers;
export const FOG: FogSpec = { floor: 0, low: 0, top: 15, density: 0.03, foot: 1.7, swell: 1.6, swellSize: 0.035, wisp: 1, wispSize: 0.17, patch: 0.6, bank: 16, box: [-60, -60, 120, 120], close: 5, reach: 0.9, vault: 6.5, drift: 0.7, fray: 1.8, lit: '#fff0de', shade: '#8b8fcf', glow: '#c98a58', shafts: 1, far: 260, steps: 26, grain: 2, clear: 2.2 };

const MAXCATS = 12;
const LANES = /* glsl */ `
uniform sampler2D tOld; uniform vec4 uCats[${MAXCATS}]; uniform int uCount; uniform vec4 uBox; uniform vec4 uRate; uniform vec2 uTexel;
float line(vec2 p, vec4 s){ vec2 a = s.xy, b = s.zw - s.xy; float k = clamp(dot(p - a, b)/max(dot(b, b), 1e-6), 0., 1.); return distance(p, a + b*k); }
void main(){
  vec2 p = uBox.xy + vUv*uBox.zw; vec3 c = texture(tOld, vUv).rgb; float R = uRate.z;
  vec2 m = .25*(texture(tOld, vUv + vec2(uTexel.x, 0.)).rg + texture(tOld, vUv - vec2(uTexel.x, 0.)).rg + texture(tOld, vUv + vec2(0., uTexel.y)).rg + texture(tOld, vUv - vec2(0., uTexel.y)).rg);
  c = max(vec3(mix(c.rg, m, uRate.x), c.b) - uRate.y*vec3(1., 1.4, 1.), 0.);
  for(int i = 0; i < uCount; i++){
    vec4 s = uCats[i]; vec2 d = s.zw - s.xy; float l = length(d), q = line(p, s); c.rb = max(c.rb, vec2(1. - smoothstep(R*.3, R*2.2, q), step(q, R*6.5)));
    if(l > 1e-4) c.g = max(c.g, 1. - smoothstep(R*2.4, R*4., line(p, s - (d/l).xyxy*R*4.)));
  }
  o = vec4(c, 1.);
}`;

const MARCH = (steps: number) => /* glsl */ `
uniform sampler2D tLane; uniform mat4 uInv; uniform vec3 uEyeW, uSunDir, uLit, uShadeC, uGlow, uFogColor; uniform vec4 uFog, uLayer, uBody, uSwell, uBox; uniform float uClock, uShafts, uFar, uFray, uClear, uPatch;
uniform highp sampler2DShadow uShadow1; uniform mat4 uShadowMat1;
${DEPTH_LIB}${GLSL_NOISE_TABLE}
vec3 laneAt(vec2 xz){ vec2 q = (xz - uBox.xy)/uBox.zw; return q == clamp(q, 0., 1.) ? textureLod(tLane, q, 0.).rgb : vec3(0.); }
vec3 blown(vec3 p){ return p*vec3(.75, 1.7, 1.)*uSwell.w + vec3(.11, -.03, .05)*uClock; }
float sunAt(vec3 p){ vec3 c = (uShadowMat1*vec4(p, 1.)).xyz; return c == clamp(c, vec3(.002), vec3(.998)) ? texture(uShadow1, c) : 1.; }
void main(){
  vec3 dir = mat3(uInv)*viewPos(vUv, 1.); float len = length(dir), t0 = 0., t1 = min(viewDist(vUv)*len, uFar), hi = uLayer.x + uLayer.z + uSwell.x, lo = uLayer.y; dir /= len;
  o = vec4(0., 0., 0., 1.);
  if(uEyeW.y > hi){ if(dir.y >= 0.) return; t0 = (hi - uEyeW.y)/dir.y; } else if(dir.y > 0.) t1 = min(t1, (hi - uEyeW.y)/dir.y);
  if(uEyeW.y < lo){ if(dir.y <= 0.) return; t0 = (lo - uEyeW.y)/dir.y; } else if(dir.y < 0.) t1 = min(t1, (lo - uEyeW.y)/dir.y); // cellars and tunnels under the valley are clear
  if(t1 <= t0) return;
  ivec2 b = ivec2(gl_FragCoord.xy) & 3; float jitter = (float((b.x ^ b.y)*4 + b.y + ((b.x ^ b.y) >> 1)*2 + (b.y >> 1)) + .5)/16.; jitter = fract(jitter);
  // short steps close by, long ones far away
  float A = 7., B = log(1. + (t1 - t0)/A)/float(${steps}), g = .66, mu = dot(dir, uSunDir), phase = (1. - g*g)/pow(1. + g*g - 2.*g*mu, 1.5)*.25, T = 1., was = t0; vec3 S = vec3(0.);
  for(int i = 0; i < ${steps}; i++){
    float next = t0 + A*(exp(B*float(i + 1)) - 1.), dt = next - was, t = was + dt*jitter; was = next; vec3 p = uEyeW + dir*t; float y = p.y - uLayer.x;
    float big = noise(p.xz*uSwell.y + vec2(.05, .02)*uClock)*.65 + noise(p.xz*uSwell.y*2.7 + vec2(-.03, .05)*uClock)*.35, k = y/(uLayer.z + uSwell.x*(big*2. - 1.)); if(k >= 1.) continue;
    k = max(k, 0.); vec3 v = blown(p); float coarse = noise3(v), w = coarse*.62 + (t < 70. ? noise3(v*2.6 + 7.) : .5)*.38, body = (1. - smoothstep(.25, 1., k))*(1. + uBody.y*exp(-max(y, 0.)*.85));
    body *= mix(1., smoothstep(.24 + .22*k, .62 + .22*k, w)*1.9, uSwell.z)*mix(1., .3 + 1.5*smoothstep(.32, .68, big), uPatch);
    // the lane is a tunnel: clear air in the middle, what was pushed aside on both sides of it, and it closes from the top
    if(laneAt(p.xz).b > 0.){
      vec3 c = laneAt(p.xz + (vec2(w, noise(p.xz*.8 + p.y*vec2(.55, -.4) - .3*uClock)) - .5)*uFray + (vec2(noise(p.xz*.3 + p.y*vec2(.5, .33)), noise(p.zx*.3 - p.y*vec2(.41, .52) + 9.)) - .5)*uFray*.35*max(y, 0.));
      float q = max(y, 0.)/uBody.w, e = .72*q*q, curl = smoothstep(e*.6, e + .16, c.r)*(1. - smoothstep(e + .16, e + .5, c.r))*c.g; body = body*(1. - smoothstep(e + .08, e + .42, c.r)) + uBody.z*curl*(1. - smoothstep(.4, 1.1, q))*(.3 + 1.4*w);
    }
    if(body <= .002) continue;
    float a = 1. - exp(-uBody.x*body*dt), sun = sunAt(p), l = clamp(.5 + (coarse - noise3(blown(p + uSunDir*2.2)))*1.4, 0., 1.), day = mix(1., sun, uShafts)*(.25 + .75*k)*mix(.55, 1.25, l);
    vec3 col = mix(uShadeC, uLit, clamp(.18 + day, 0., 1.)) + uGlow*phase*mix(.25, 1., sun)*(.4 + .6*k);
    float f = clamp((t - uFog.x)/max(uFog.y - uFog.x, .01), 0., 1.); f = min(1. - (1. - f)*(1. - f), uFog.z); col = mix(col, uFogColor, f);
    S += T*a*col; T *= 1. - a; if(T < .01) break;
  }
  // However far you look, some of what stands there comes through
  float thick = -log(max(T, 1e-4)), seen = exp(-uClear*(1. - exp(-thick/uClear))); o = vec4(S*(1. - seen)/max(1. - T, 1e-4), seen);
}`;

// The jitter comes in blocks of 4 x 4: an average over one block, on this side of every edge, makes it disappear.
const BLUR = /* glsl */ `
uniform sampler2D tMist; uniform vec2 uTexel; ${DEPTH_LIB}
void main(){ float z = viewDist(vUv), W = 0.; vec4 s = vec4(0.);
  for(int y = -2; y < 2; y++) for(int x = -2; x < 2; x++){ vec2 q = vUv + (vec2(x, y) + .5)*uTexel; float w = 1./(.03 + abs(viewDist(q) - z)/z); s += textureLod(tMist, q, 0.)*w; W += w; } o = s/W; }`;
const LAY = /* glsl */ `
uniform sampler2D tMist; uniform vec2 uHalf; ${DEPTH_LIB}
void main(){ float z = viewDist(vUv), W = 0.; vec2 q = vUv*uHalf - .5, b = floor(q), f = q - b; vec4 s = vec4(0.);
  for(int i = 0; i < 4; i++){ vec2 k = vec2(i & 1, i >> 1), c = (b + k + .5)/uHalf, m = mix(1. - f, f, k); float w = (m.x*m.y + .001)/(.004 + abs(viewDist(c) - z)/z); s += textureLod(tMist, c, 0.)*w; W += w; } o = s/W; }`;

/** For computers without a proper graphics card. */
export const COARSE: Partial<FogSpec> = { steps: 14, grain: 4 };

export class Fog {
  /** Read before every picture: looks may change all of it but `steps`, `grain` and `box`. */
  readonly spec: FogSpec; readonly paint = { lit: new THREE.Color(), shade: new THREE.Color(), glow: new THREE.Color() }; private lanes: THREE.WebGLRenderTarget[]; private turn = 0; private march: Pass; private blur: Pass; private lay: Pass; private grow: Pass; private sizes: { a: THREE.WebGLRenderTarget; b: THREE.WebGLRenderTarget; used: number }[] = []; private frame = 0; private had: THREE.Vector4[] = []; private due = 0;
  constructor(spec: Partial<FogSpec> = {}, size = 1024) {
    const s = this.spec = { ...FOG, ...spec }; for (const k of ['lit', 'shade', 'glow'] as const) this.paint[k].set(s[k]); const v = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, value]) => [k, { value }])), solid = () => v({ tDepth: null, uCam: new THREE.Vector4(), uShift: new THREE.Vector2() });
    this.lanes = [0, 1].map(() => new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false }));
    this.grow = new Pass(LANES, v({ tOld: null, uCats: Array.from({ length: MAXCATS }, () => new THREE.Vector4()), uCount: 0, uBox: new THREE.Vector4(...s.box), uRate: new THREE.Vector4(), uTexel: new THREE.Vector2(1 / size, 1 / size) }));
    this.march = new Pass(MARCH(s.steps), { ...solid(), ...v({ tLane: null, uInv: new THREE.Matrix4(), uEyeW: new THREE.Vector3(), uLit: new THREE.Color(), uShadeC: new THREE.Color(), uGlow: new THREE.Color(), uLayer: new THREE.Vector4(), uBody: new THREE.Vector4(), uSwell: new THREE.Vector4(), uBox: new THREE.Vector4(...s.box), uClock: 0, uShafts: 1, uFar: 200, uFray: 0, uClear: 9, uPatch: 0 }), uSunDir: G.uSunDir, uFog: G.uFog, uFogColor: G.uFogColor, uNoise: G.uNoise, uShadow1: G.uShadow1, uShadowMat1: G.uShadowMat1 });
    this.blur = new Pass(BLUR, { ...solid(), ...v({ tMist: null, uTexel: new THREE.Vector2() }) }); this.lay = new Pass(LAY, { ...solid(), ...v({ tMist: null, uHalf: new THREE.Vector2() }) });
    const m = this.lay.mat; m.transparent = true; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.SrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  }
  /** Moves the lanes on by `dt`. `at`: where everybody is that parts the fog right now. At most sixty times a second: smaller steps than that get lost in the rounding of half floats. */
  step(gl: THREE.WebGLRenderer, dt: number, at: { x: number; z: number }[]): void {
    this.due += dt; if (this.due < 0.0165) return; dt = Math.min(this.due, 0.1); this.due = 0; const u = this.grow.mat.uniforms, s = this.spec, old = this.lanes[this.turn], next = this.lanes[1 - this.turn], n = Math.min(at.length, MAXCATS);
    for (let i = 0; i < n; i++) { const h = (this.had[i] ??= new THREE.Vector4(at[i].x, at[i].z, at[i].x, at[i].z)); const far = Math.hypot(at[i].x - h.z, at[i].z - h.w) > 6; h.set(far ? at[i].x : h.z, far ? at[i].z : h.w, at[i].x, at[i].z); u.uCats.value[i].copy(h); }
    u.uCount.value = n; u.tOld.value = old.texture; u.uRate.value.set(1 - Math.exp(-dt * s.drift), dt / s.close, s.reach, 0); this.grow.render(gl, next); this.turn = 1 - this.turn;
  }
  /** The race starts again: nobody has been here yet. */
  clear(gl: THREE.WebGLRenderer): void { const old = gl.getRenderTarget(); for (const t of this.lanes) { gl.setRenderTarget(t); gl.clear(true, false, false); } gl.setRenderTarget(old); this.had.length = 0; }
  get passes(): Pass[] { return [this.grow, this.march, this.blur, this.lay]; }
  dispose(): void { for (const p of this.passes) p.mat.dispose(); for (const t of this.lanes) t.dispose(); for (const x of this.sizes) { x.a.dispose(); x.b.dispose(); } this.sizes.length = 0; }
  render(gl: THREE.WebGLRenderer, hdr: THREE.WebGLRenderTarget, depth: THREE.Texture, cam: THREE.Vector4, shift: THREE.Vector2, camera: THREE.Camera, time: number): void {
    const s = this.spec, w = Math.max(1, Math.round(hdr.width / s.grain)), h = Math.max(1, Math.round(hdr.height / s.grain));
    if (s.density < 1e-4) return; this.frame++; let t = this.sizes.find((x) => x.a.width === w && x.a.height === h); // the views of a split screen may differ in size
    if (!t) { const [a, b] = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false })); this.sizes.push((t = { a, b, used: 0 })); } t.used = this.frame;
    for (let i = this.sizes.length - 1; i >= 0; i--) if (this.frame - this.sizes[i].used > 240) { const [x] = this.sizes.splice(i, 1); x.a.dispose(); x.b.dispose(); }
    for (const p of [this.march, this.blur, this.lay]) { const u = p.mat.uniforms; u.tDepth.value = depth; u.uCam.value.copy(cam); u.uShift.value.copy(shift); }
    const u = this.march.mat.uniforms; u.tLane.value = this.lanes[this.turn].texture; u.uInv.value.copy(camera.matrixWorld); u.uEyeW.value.setFromMatrixPosition(camera.matrixWorld); u.uClock.value = time;
    u.uLayer.value.set(s.floor, s.low, s.top, 0); u.uBody.value.set(s.density, s.foot, s.bank, s.vault); u.uSwell.value.set(s.swell, s.swellSize, s.wisp, s.wispSize); u.uShafts.value = s.shafts; u.uFar.value = s.far; u.uFray.value = s.fray; u.uClear.value = s.clear; u.uPatch.value = s.patch; u.uLit.value.copy(this.paint.lit); u.uShadeC.value.copy(this.paint.shade); u.uGlow.value.copy(this.paint.glow);
    this.march.render(gl, t.a); this.blur.mat.uniforms.tMist.value = t.a.texture; this.blur.mat.uniforms.uTexel.value.set(1 / w, 1 / h); this.blur.render(gl, t.b);
    this.lay.mat.uniforms.tMist.value = t.b.texture; this.lay.mat.uniforms.uHalf.value.set(w, h); this.lay.render(gl, hdr);
  }
}
