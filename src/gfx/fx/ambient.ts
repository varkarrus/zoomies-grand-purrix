// What is always in the air: motes, pollen, rain, snow, embers... A box of particles that wraps around each camera, moved
// entirely by the vertex shader, so it costs one draw call and nothing on the CPU however many cameras there are.
import * as THREE from 'three';
import type { Hex, StyleSpec } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import { FACE, M, overlayMaterial, PARTICLE_FRAG, sharedUniforms, VERT_LIB } from './shader.ts';
import { PROC0, SPRITE } from './sprites.ts';
import type { SpriteName } from './sprites.ts';
import { packHex } from './particles.ts';
import { G } from '../toon.ts';

type AmbientKind = NonNullable<StyleSpec['ambientFx']>[number]['kind'];

interface Field {
  n: number; box: readonly [number, number, number];
  sprites: readonly SpriteName[]; scales?: readonly number[]; cols: readonly (readonly [Hex, Hex])[];
  size: readonly [number, number];
  drift?: readonly [number, number, number]; wind?: number; flutter?: number; spin?: number;
  face?: 'cam' | 'tumble' | 'streak'; trail?: number; // seconds of trail: streaks are nothing else, dots are stretched by it
  mode?: number; glow?: number; alpha?: number;
  least?: number; // brightness it keeps even in the dark
  blink?: number; // how often it fades in and out per second
}
const INKED = M.LIT | M.INK;
const FIELDS: Record<AmbientKind, Field> = {
  dust: { n: 260, box: [32, 14, 32], sprites: ['dot', 'soft', 'star4'], scales: [1, 3.2, 2.2], cols: [['#fff3c9', '#ffffff'], ['#ffe08a', '#ffffff']], size: [0.05, 0.13], drift: [0, 0.06, 0], wind: 0.22, flutter: 0.5, glow: 1.6, alpha: 0.9, blink: 0.22, trail: 0.008 },
  pollen: { n: 80, box: [34, 15, 34], sprites: ['seed', 'seed', 'dot'], scales: [1, 1, 0.24], cols: [['#fffdf0', '#ffffff'], ['#fff6cf', '#ffffff']], size: [0.24, 0.5], drift: [0, -0.12, 0], wind: 0.9, flutter: 0.6, spin: 0.35, glow: 1.3 },
  leaves: { n: 64, box: [36, 18, 36], sprites: ['leafA', 'leafB', 'leafA'], cols: [['#7cc53c', '#4c9c3c'], ['#f2c12e', '#d98f1f'], ['#e8842c', '#b95b1d'], ['#a9d644', '#6cae38']], size: [0.3, 0.54], drift: [0, -1.3, 0], wind: 1.7, flutter: 0.9, spin: 2.6, face: 'tumble', mode: INKED },
  petals: { n: 110, box: [34, 17, 34], sprites: ['petal'], cols: [['#ffc4dc', '#ff8fb8'], ['#ffdceb', '#ffa7c9'], ['#fff1f6', '#ffb9d4']], size: [0.2, 0.36], drift: [0, -1.05, 0], wind: 1.4, flutter: 0.9, spin: 2.2, face: 'tumble', mode: INKED, glow: 1.06, least: 0.5 },
  rain: { n: 950, box: [36, 24, 36], sprites: ['dash'], cols: [['#dcecff', '#ffffff']], size: [0.028, 0.046], drift: [0, -33, 0], wind: 3.5, face: 'streak', trail: 0.036, mode: M.LIT, glow: 1.3, alpha: 0.66 },
  snow: { n: 1000, box: [36, 20, 36], sprites: ['dot', 'dot', 'dot', 'dot', 'dot', 'flake'], scales: [1, 1, 1, 1, 1, 1.9], cols: [['#e9f3ff', '#ffffff']], size: [0.07, 0.21], drift: [0, -2.6, 0], wind: 1.6, flutter: 0.7, spin: 0.8, mode: M.LIT, glow: 1.14, least: 0.8, trail: 0.02 },
  embers: { n: 130, box: [32, 17, 32], sprites: ['ember', 'ember', 'dot'], scales: [1.3, 1.3, 0.5], cols: [['#ff6a14', '#ffe07a'], ['#ff9a2a', '#fff3b0']], size: [0.1, 0.24], drift: [0, 1.2, 0], wind: 0.5, flutter: 0.8, spin: 1.5, glow: 2.2, blink: 0.4 },
  bubbles: { n: 66, box: [32, 17, 32], sprites: ['bubble'], cols: [['#c4f1ff', '#ffffff']], size: [0.16, 0.58], drift: [0, 1.15, 0], wind: 0.25, flutter: 0.5, mode: M.INK | M.GLASSY, glow: 1.1 },
  stars: { n: 150, box: [60, 36, 60], sprites: ['star4', 'star4', 'dot'], scales: [1, 1, 0.09], cols: [['#ffe88a', '#ffffff'], ['#8fe0ff', '#ffffff'], ['#ffa8e4', '#ffffff']], size: [0.7, 1.7], drift: [0, 0, 0], flutter: 0.1, glow: 1.8, blink: 0.35 },
  fireflies: { n: 46, box: [42, 9, 42], sprites: ['soft'], cols: [['#c8ff4a', '#ffffff'], ['#ffe75a', '#ffffff']], size: [0.45, 0.8], drift: [0, 0.03, 0], flutter: 2.2, glow: 1.5, blink: 0.35, mode: M.ADD },
  confetti: { n: 170, box: [34, 18, 34], sprites: ['rect', 'rect', 'bit', 'dot'], scales: [1, 1, 1, 0.75], cols: [['#ff4d6d', '#c41f4e'], ['#ffd23f', '#e09a10'], ['#3bceac', '#1f8f86'], ['#4aa8ff', '#2b62d9'], ['#b26bff', '#7a35d1'], ['#ffffff', '#d3d9ee']], size: [0.2, 0.36], drift: [0, -1.7, 0], wind: 0.7, flutter: 0.6, spin: 6, face: 'tumble', mode: INKED, glow: 1.08, least: 0.86 },
  glyphs: { n: 40, box: [40, 18, 40], sprites: ['ankh', 'wedjat', 'bastet', 'ripple', 'sundisc'], cols: [['#ffcf4a', '#ffffff'], ['#ffe9a0', '#ffffff']], size: [0.5, 0.95], drift: [0, 0.45, 0], flutter: 0.35, glow: 1.5, alpha: 0.8, blink: 0.16 },
  yarnfluff: { n: 80, box: [34, 17, 34], sprites: ['fluff', 'fluff', 'yarnA', 'yarnB'], scales: [0.8, 0.8, 1.3, 1.3], cols: [['#ff9ebd', '#ffffff'], ['#9fd8ff', '#ffffff'], ['#ffe28a', '#ffffff'], ['#b9f0b0', '#ffffff'], ['#d0b0ff', '#ffffff']], size: [0.26, 0.52], drift: [0, -0.35, 0], wind: 0.7, flutter: 0.9, spin: 0.6, mode: INKED, glow: 1.08, least: 0.82 },
};
const MAX_COLS = 6;

const OUT = /* glsl */ `
out vec2 vP; out vec3 vWp; out float vZ;
flat out vec4 vA; flat out vec4 vB; flat out int vMode; flat out vec3 vCol1, vCol2, vLit, vShd, vCen, vTx, vTy, vNr;
`;

const FIELD_VERT = /* glsl */ `
precision highp float; precision highp int;
in vec4 a0, a1; // random numbers
${OUT}${VERT_LIB}
uniform float uNow; uniform vec3 uBox, uDrift, uCamVel; uniform vec4 uMove; // wind, flutter, spin, trail
uniform vec4 uLook; // size from, size to, glow, alpha
uniform float uBlink, uLeast; uniform int uMode; uniform float uSpr[6]; // sprite number + a quarter of its relative size
uniform int uSprN; uniform float uCols[${MAX_COLS * 2}]; uniform int uColN;
void main(){
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), B = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  vec3 ctr = cameraPosition - normalize(vec3(B.x, B.y*.35, B.z))*uBox.z*.4;
  vec3 v = uDrift*(.75 + .5*a1.x) + uWind*uMove.x*(.7 + .6*a1.y); vec3 p = a0.xyz*uBox + v*uNow;
  float w = .5 + .9*a1.z, ph = a1.w*40.; p += vec3(sin(w*uNow + ph), .4*sin(w*.7*uNow + ph*2.1), cos(w*.83*uNow + ph*1.7))*uMove.y;
  vec3 rel = mod(p - ctr + uBox*.5, uBox) - uBox*.5, cen = ctr + rel; vec3 e = smoothstep(vec3(.5), vec3(.36), abs(rel)/uBox);
  float z = -(viewMatrix*vec4(cen, 1.)).z, alpha = uLook.w*e.x*e.y*e.z*smoothstep(1.8, 5., z);
  if(uBlink > 0.) alpha *= smoothstep(-.35, .75, sin(uNow*uBlink*6.2832*(.7 + .6*a1.y) + ph*3.));
  float code = uSpr[int(a1.x*float(uSprN)*.999)], sp = floor(code), s = mix(uLook.x, uLook.y, a0.w*a0.w)*fract(code)*4.; int face = uMode & 7; float turn = ph + uNow*uMove.z*(a1.x > .5 ? 1. : -1.)*(.6 + .8*a1.z);
  vec3 X, Y, toCam = normalize(cameraPosition - cen), nr = B; vec2 h = vec2(s*.5); float cs = cos(turn), sn = sin(turn);
  if(face == ${FACE.streak}){ vec3 d = (v - uCamVel*.6)*uMove.w; float l = length(d); X = d/max(l, 1e-4); Y = normalize(cross(toCam, X) + 1e-5); h.x = l*.5; }
  else if(face == ${FACE.tumble}){ vec3 k = normalize(vec3(a1.z, a1.w, a1.y) - .5 + 1e-3); X = rotAxis(anyPerp(k), k, turn); Y = cross(normalize(k + X*.35), X); Y = normalize(Y - X*dot(X, Y)); faceMe(X, Y, nr, toCam); }
  else {
    if(uMove.z == 0.){ cs = 1.; sn = 0.; } X = R*cs + U*sn; Y = U*cs - R*sn;
    vec3 d = (v - uCamVel*.6)*uMove.w; d -= toCam*dot(d, toCam); float l = length(d); if(sp == ${SPRITE.dot}. && l > .2*s){ X = d/l; Y = normalize(cross(toCam, X)); l = 1. + min(l/s, 9.); h *= vec2(l, 1./sqrt(l)); }
  }
  float ppu = projectionMatrix[1][1]/max(z, .05)*uRes.y*.5, px = s*ppu, grow = max(1., 1.35/px); if(face == ${FACE.streak}) h.y *= grow; else h *= grow; alpha /= grow; px *= grow;
  vP = position.xy*(face == ${FACE.streak} ? 1. : sp < ${PROC0}. ? 1.33333 : 1.25); vec3 wp = cen + X*vP.x*h.x + Y*vP.y*h.y; if(alpha < .01) wp = cameraPosition + B*10.;
  int c = int(a1.w*float(uColN)*.999); vCol1 = unpackRgb(uCols[c*2]); vCol2 = unpackRgb(uCols[c*2 + 1]);
  if((uMode & ${M.LIT}) != 0){ lightAt(cen, vLit, vShd); vLit = max(vLit*uLook.z, vec3(uLeast)); vShd = max(vShd*uLook.z, vec3(uLeast*.75)); if(face == ${FACE.tumble}){ if(dot(nr, toCam) < 0.){ vCol1 = mix(vCol1, vCol2, .8); nr = -nr; } float t = .35 + .65*smoothstep(-.12, .12, dot(nr, uSunDir)); vLit = mix(vShd, vLit, t); vShd = mix(vShd, vLit, .35); } }
  else { vLit = vec3(uLook.z); vShd = vec3(uLook.z*.62); }
  vA = vec4(sp, a1.w, 0., .5); vB = vec4(px, s, alpha, fogAt(cen)); vMode = uMode; vCen = cen; vTx = X/h.x; vTy = Y/h.y; vNr = nr; vWp = wp; vec4 mv = viewMatrix*vec4(wp, 1.); vZ = -mv.z; gl_Position = projectionMatrix*mv;
}`;

// Rain has to land somewhere. The world is only known as a depth picture, so every splash looks for the ground itself: it walks
// down a vertical line until it disappears behind the surface under it. That finds floors, roofs, tables and backs of cats alike.
const SPLASH_VERT = /* glsl */ `
precision highp float; precision highp int;
in vec4 a0;
${OUT}${VERT_LIB}
uniform float uNow; uniform sampler2D uSceneDepth; uniform vec4 uSceneCam; uniform float uAlpha;
float behind(vec3 q){ vec4 c = projectionMatrix*viewMatrix*vec4(q, 1.); vec2 uv = c.xy/c.w*.5 + .5; if(c.w < .5 || any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.)))) return -1e3;
  float d = textureLod(uSceneDepth, uv, 0.).r; return c.w - (uSceneCam.x*uSceneCam.y)/(uSceneCam.y - d*(uSceneCam.y - uSceneCam.x)); }
void main(){
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), B = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  float t = uNow/(.26 + .16*a0.z) + a0.w*7.; float turn = floor(t), u = fract(t); vec2 rnd = vec2(h1(a0.x*913. + turn*1.31), h1(a0.y*617. + turn*2.17));
  vec2 box = vec2(34.), ctr = cameraPosition.xz - normalize(B.xz + 1e-4)*15.; vec2 xz = ctr + mod(rnd*box - ctr + box*.5, box) - box*.5;
  float top = cameraPosition.y + 1.5, hit = 0., a = top, b = top;
  for(int i=0;i<18;i++){ b = a - .35 - .09*float(i); float k = behind(vec3(xz.x, b, xz.y)); if(k > 0.){ hit = 1.; break; } a = b; }
  for(int i=0;i<6;i++){ float m = (a + b)*.5; if(behind(vec3(xz.x, m, xz.y)) > 0.) b = m; else a = m; }
  vec3 cen = vec3(xz.x, a, xz.y); float gap = abs(behind(cen)); float z = -(viewMatrix*vec4(cen, 1.)).z; float ok = hit*step(gap, .25 + .02*z)*smoothstep(1.5, 4., z)*smoothstep(34., 24., z);
  bool ring = a0.z > .55; float s = ring ? mix(.12, .62, sqrt(u)) : mix(.16, .34, smoothstep(0., .35, u)); float x = clamp((u - .4)/.6, 0., 1.);
  vec3 X = R, Y = vec3(0., 1., 0.); if(ring){ X = vec3(1.,0.,0.); Y = vec3(0.,0.,1.); }
  vec2 h = vec2(s*.5); if(!ring) h.y *= (1. - x*x)*1.1; float mar = ring ? 1.25 : 1.33333; vP = position.xy*mar; if(a0.y > .5) vP.x = -vP.x; vec3 wp = cen + X*position.x*mar*h.x + Y*(position.y*mar + (ring ? 0. : .86))*h.y + (ring ? vec3(0., .03, 0.) : vec3(0.)); if(ok < .02) wp = cameraPosition + B*10.;
  lightAt(cen + vec3(0., .2, 0.), vLit, vShd); vLit *= 1.2; vCol1 = vCol2 = vec3(.86, .94, 1.); float px = s*projectionMatrix[1][1]/max(z, .05)*uRes.y*.5;
  vA = vec4(ring ? ${SPRITE.ring}. : ${SPRITE.plip}., a0.x, ring ? 0. : x, u); vB = vec4(px, s, uAlpha*ok*(ring ? .7*(1. - u) : 1.), fogAt(cen)); vMode = (ring ? ${FACE.flat} : ${FACE.stand}) | ${M.LIT}; vCen = cen; vTx = X/h.x; vTy = Y/max(h.y, 1e-3); vNr = vec3(0., 1., 0.);
  vWp = wp; vec4 mv = viewMatrix*vec4(wp, 1.); vZ = -mv.z; gl_Position = projectionMatrix*mv;
}`;

const MAX = 2400;
let seeds: { a0: THREE.InstancedBufferAttribute; a1: THREE.InstancedBufferAttribute; quad: THREE.BufferAttribute } | null = null;
function field(n: number): THREE.InstancedBufferGeometry {
  if (!seeds) { const r = new Rng(77), f = () => new THREE.InstancedBufferAttribute(Float32Array.from({ length: MAX * 4 }, () => r.next()), 4); seeds = { a0: f(), a1: f(), quad: new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3) }; }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', seeds.quad); g.setAttribute('a0', seeds.a0); g.setAttribute('a1', seeds.a1); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = Math.min(MAX, Math.max(1, Math.round(n)));
  return g;
}

export class Ambient {
  readonly group = new THREE.Group();
  private worn: { mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>; look: number; many: number; alpha: number }[] = [];
  private now = { value: 0 }; private camVel: THREE.IUniform;
  constructor(camVel: THREE.IUniform) { this.camVel = camVel; }
  set(style: StyleSpec): void {
    this.dispose(); this.worn.length = 0; const names = ['', ...Object.keys(style.looks ?? {})];
    for (const a of style.ambientFx ?? []) {
      const before = this.group.children.length;
      const f = FIELDS[a.kind], cols = (a.color ? [[a.color, '#ffffff'] as const] : f.cols).slice(0, MAX_COLS), pad = <T>(l: T[], n: number, v: T) => [...l, ...new Array<T>(Math.max(0, n - l.length)).fill(v)].slice(0, n);
      this.add(field(f.n * a.amount), overlayMaterial('fx-ambient', FIELD_VERT, PARTICLE_FRAG, {
        ...sharedUniforms(), uNow: this.now, uCamVel: this.camVel, uBox: { value: new THREE.Vector3(...f.box) }, uDrift: { value: new THREE.Vector3(...(f.drift ?? [0, 0, 0])) },
        uMove: { value: new THREE.Vector4(f.wind ?? 0, f.flutter ?? 0, f.spin ?? 0, f.trail ?? 0) }, uLook: { value: new THREE.Vector4(f.size[0], f.size[1], f.glow ?? 1, f.alpha ?? 1) }, uBlink: { value: f.blink ?? 0 }, uLeast: { value: f.least ?? 0 },
        uMode: { value: FACE[f.face ?? 'cam'] | (f.mode ?? 0) }, uSpr: { value: pad(f.sprites.map((s, i) => SPRITE[s] + 0.25 * (f.scales?.[i] ?? 1)), 6, 0) }, uSprN: { value: f.sprites.length }, uCols: { value: pad(cols.flatMap(([x, y]) => [packHex(x), packHex(y)]), MAX_COLS * 2, 0) }, uColN: { value: cols.length },
      }));
      if (a.kind === 'rain') this.add(field(420 * a.amount), overlayMaterial('fx-splashes', SPLASH_VERT, PARTICLE_FRAG, { ...sharedUniforms(), uNow: this.now, uAlpha: { value: 0.85 } }));
      if (a.look !== undefined) for (const m of this.group.children.slice(before) as typeof this.worn[0]['mesh'][]) { const u = m.material.uniforms; this.worn.push({ mesh: m, look: names.indexOf(a.look), many: m.geometry.instanceCount, alpha: u.uAlpha?.value ?? u.uLook.value.w }); }
    }
  }
  private add(g: THREE.BufferGeometry, m: THREE.ShaderMaterial): void { const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 30; mesh.name = m.name; this.group.add(mesh); }
  prepare(now: number): void {
    this.now.value = now % 7200; const w = G.uWear.value;
    for (const x of this.worn) { const k = x.look > 0 ? w.getComponent(x.look - 1) : 1 - w.x - w.y - w.z - w.w, u = x.mesh.material.uniforms; x.mesh.geometry.instanceCount = k > 0.01 ? x.many : 1; if (u.uAlpha) u.uAlpha.value = x.alpha * k; else u.uLook.value.w = x.alpha * k; }
  }
  dispose(): void { for (const c of [...this.group.children] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[]) { c.geometry.dispose(); c.material.dispose(); this.group.remove(c); } }
}
