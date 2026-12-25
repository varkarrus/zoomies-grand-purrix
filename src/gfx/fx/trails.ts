// Ribbons: boost trails, tail-tip streaks, claw marks, the light of the Red Dot. All of them share one instanced draw call:
// one instance is the stretch between two recorded points, smoothed with its neighbours. Every point keeps the colour it was drawn with.
import * as THREE from 'three';
import type { Hex } from '../../core/types.ts';
import { FRAG_LIB, overlayMaterial, sharedUniforms, VERT_LIB } from './shader.ts';
import { clamp01 } from '../../core/math.ts';
import type { EmitterNode } from './emitters.ts';

/** ribbon: bright painted stroke that dries out; light: a flame of light, `width` is its solid part; air: thin broken wind lines; claw: three gouges, `width` from the middle of the first to the middle of the last; yarn: a twisted thread; skid: a dry dark smear on the ground. */
export type TrailKind = 'ribbon' | 'light' | 'air' | 'claw' | 'yarn' | 'skid';
const KINDS: readonly TrailKind[] = ['ribbon', 'light', 'air', 'claw', 'yarn', 'skid'];
export interface TrailOptions { color: Hex; width: number; life: number; glow?: number; kind?: TrailKind }
export interface Trail {
  /** Call every frame with the current position. `side` lays the ribbon flat (skid marks, claw marks); a zero vector makes it face the camera. */
  push(pos: THREE.Vector3, side: THREE.Vector3): void;
  /** Colour of what is drawn from now on: change it while drawing for a rainbow. */
  readonly color: THREE.Color;
  width: number;
  /** Lifts the pen: what is drawn fades out. Pushing again later starts a new stroke. */
  end(): void;
}

const F = 16, Q = 11, POINTS = 72, CAP = 6144, SUB = 4; // floats per point in the shared buffer and in the memory of a trail, points per trail, points in the shared buffer, pieces per stretch

const VERT = /* glsl */ `
precision highp float;
in vec4 pa, ba, bb, bc, bd, ca, cb, cc, cd, na; // point before; this point; next point; point after
out vec3 vWp; out vec3 vUv; out float vZ, vAge, vEnds; flat out vec4 vK; flat out vec3 vCol; out float vFogA, vHalf;
${VERT_LIB}
vec3 spline(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t){ return .5*(2.*p1 + (p2 - p0)*t + (2.*p0 - 5.*p1 + 4.*p2 - p3)*t*t + (3.*p1 - p0 - 3.*p2 + p3)*t*t*t); }
void main(){
  float t = position.x, y = position.y; vec3 p = spline(pa.xyz, ba.xyz, ca.xyz, na.xyz, t);
  float e = t < .95 ? .05 : -.05; vec3 q = spline(pa.xyz, ba.xyz, ca.xyz, na.xyz, t + e); vec3 tan_ = (q - p)*sign(e); tan_ = length(tan_) > 1e-5 ? normalize(tan_) : normalize(ca.xyz - ba.xyz + 1e-5);
  vec3 side = mix(bb.xyz, cb.xyz, t); vec3 toCam = normalize(cameraPosition - p); if(dot(side, side) < .01) side = normalize(cross(tan_, toCam) + 1e-5); else side = normalize(side);
  float age = mix(ba.w, ca.w, t), w = mix(bb.w, cb.w, t), head = mix(bd.y, cd.y, t), end_ = mix(bd.z, cd.z, t), kind = bd.w;
  float taper = smoothstep(0., w*4., head)*(kind > 2.5 && kind < 3.5 || kind > 4.5 ? smoothstep(0., w*5., end_) : pow(max(0., 1. - age), .65)*smoothstep(0., w*5., end_));
  w *= kind > .5 && kind < 1.5 ? 1.9 : kind > 2.5 && kind < 3.5 ? 2.4 : 1.; // room for the glow around the light, for claws spread wide
  float z0 = -(viewMatrix*vec4(p, 1.)).z; float ppu = projectionMatrix[1][1]/max(z0, .05)*uRes.y*.5; vHalf = w*taper*ppu; float h = max(w*taper, .7/ppu) + 1./ppu;
  p += side*y*h; if(bd.x < .5) p = cameraPosition + vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])*10.;
  vUv = vec3(mix(bc.z, cc.z, t), y*h*ppu, y); vAge = age; vEnds = head; vK = vec4(kind, bc.w, bc.y, w); vCol = unpackRgb(bc.x); vWp = p; vFogA = fogAt(p);
  if(kind > 2.5){ vec3 lit, shd; lightAt(ba.xyz, lit, shd); vCol *= mix(shd, lit, .6); } // marks and yarn are things; the other kinds shine by themselves
  vec4 mv = viewMatrix*vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix*mv;
}`;

const FRAG = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 oColor;
in vec3 vWp; in vec3 vUv; in float vZ, vAge, vEnds; flat in vec4 vK; flat in vec3 vCol; in float vFogA, vHalf;
${FRAG_LIB}
float h1f(float p){ return fract(sin(p*127.1)*43758.5453); }
void main(){
  int kind = int(vK.x + .5); float seed = vK.y, glow = vK.z, along = vUv.x, px = vUv.y, half_ = max(vHalf, .3), y = clamp(px/half_, -1.2, 1.2), age = vAge;
  float dz = sceneDist(gl_FragCoord.xy/uRes) - vZ; bool mark = kind == 3 || kind == 5; if(dz < (mark ? -.22 : kind == 1 ? -.3 : -.03)) discard;
  float soft = mark ? 1. : kind == 1 ? sat(dz/.12 + 2.5) : sat(dz/.12 + .15), edge = sat(half_ - abs(px) + .5), thin = min(1., vHalf/.7 + .15); vec3 col = vCol; float a = edge, veil = 1.;
  float near = smoothstep(.5, 1.7, vZ);
  if(kind == 0){ // a loaded brush: solid at first, then the bristles show
    float hair = noise(vec2(y*5.5 + seed*31., along*.55)) *.7 + noise(vec2(y*13. + seed*7., along*1.1))*.3; float dry = smoothstep(.12, 1., age);
    a *= smoothstep(dry*1.05 - .12, dry*1.05 + .03, hair + .06 - .45*dry*y*y);
    float core = sat((.2 - abs(y + .36))*half_ + .5)*(1. - smoothstep(.3, .75, age)); col = mix(vCol*(1. + glow*.35), mix(vCol, vec3(1.), .72)*(1. + glow), core);
    float line = sat(half_ - abs(px) - inkWidth(vZ)*.55 + .5); if(half_ > 2.5) col = mix(mix(uInkCol, vCol*.2, .45), col, mix(1., line, 1. - smoothstep(.3, .7, age)));
  } else if(kind == 1){ // light: covers as well as it glows, or it would lose its colour on a bright wall
    float lick = noise(vec2(along*1.7 + uTime*9., seed*30. + sign(y)*3.)) - .5, r = abs(y) + lick*(.1 + .55*age), core = smoothstep(.2, .1, r)*(1. - smoothstep(.05, .6, age)), band = smoothstep(.56, .5, r); // its edge flickers more and more until the tail falls apart
    a = max(band, .42*pow(max(0., 1. - r)/.5, 1.6))*(1. - pow(age, 3.))*edge; col = mix(vCol*mix(.5, 1. + glow*.25, smoothstep(.54, .3, r)), vec3(1. + glow), core); veil = mix(.4, 1., band);
  } else if(kind == 2){ // air
    float id = floor((y*.5 + .5)*3.), f = abs(fract((y*.5 + .5)*3.) - .5)*2.; float n = noise(vec2(along*.5 + id*17. + seed*40., id)); a = smoothstep(.62, .3, f)*smoothstep(.38, .56, n)*(1. - age)*.85; col = vCol*(1. + glow*.2);
  } else if(kind == 3){ // claw marks: raw wood under torn varnish, still hot where the paws are. Walls are mostly seen at a grazing angle: what counts is how wide a gouge really looks
    float one = min(half_, 1./max(length(vec2(dFdx(vUv.z), dFdy(vUv.z))), 1e-4))*.33, far = smoothstep(2.4, 1., one), small = smoothstep(11., 5., one), id = floor((y*.5 + .5)*3.), f = (fract((y*.5 + .5)*3.) - .5)*2.;
    float wob = (noise(vec2(along*1.9, id*9. + seed*20.)) - .5)*.4*(1. - far), w = mix(.6*(.66 + .6*noise(vec2(along*1.1 + id*5., seed*9.))), .8, far)*smoothstep(0., .5 + .5*h1f(id + seed*7.), vEnds);
    float s = f + wob, d = (w - abs(s))*one, gone = smoothstep(.72, 1., age), left = step(gone, noise(vec2(along*3., id*3. + y*4.))*.98 + .01), hot = smoothstep(.034, .004, age), deep = sat((w*mix(.42, .62, small) - abs(s - w*.24))*one + .5)*(1. - far);
    float cut = sat(d + .5), torn = sat((.97 - abs(y))*one*3.)*smoothstep(0., .4, vEnds)*mix(.13, .62, far); a = max(cut, torn)*left;
    vec3 raw = mix(vCol*1.12, mix(vec3(1.7, .62, .12), vec3(2.2, 1.9, 1.2), hot*hot), hot*.92); col = mix(mix(uInkCol, vCol*.3, .5), raw, sat(d - min(inkWidth(vZ)*.5, one*.22)*(1. - small) + .5)); col = mix(col, mix(uInkCol, vCol*.22, .4), deep*(1. - hot)); // splintered light wood around a dark groove; from afar only a bold cut with one light edge, or it looks like a bundle of hair
    col = mix(raw*mix(.86, 1., hot), col, cut);
  } else if(kind == 5){ // a smear of dust
    float hair = noise(vec2(y*7. + seed*31., along*.35))*.55 + noise(vec2(y*19. + seed*7., along*.8))*.45; a *= smoothstep(.2 + .5*age, .5 + .5*age, hair + .18*(1. - abs(y)))*.55*(1. - smoothstep(.6, 1., age));
  } else { // yarn: two plies wound around each other
    float tw = fract(along*1.6/max(vK.w*2., .05)*.32 + y*.32); float ply = smoothstep(.06, .16, tw)*smoothstep(.94, .84, tw); col = mix(mix(uInkCol, vCol, .45), vCol*mix(1.08, .78, smoothstep(-.2, .7, y)), ply); a *= 1. - smoothstep(.9, 1., age);
    col = mix(mix(uInkCol, vCol*.2, .3), col, sat(half_ - abs(px) - inkWidth(vZ)*.7 + .5));
  }
  a *= soft*thin*near; if(a < .004) discard;
  col = mix(col, uFogColor, vFogA); oColor = vec4(col*a, a*veil);
}`;

const length = (x: number, y: number, z: number): number => Math.sqrt(x * x + y * y + z * z);

export class Stroke implements Trail {
  readonly color: THREE.Color; width: number;
  readonly life: number; readonly glow: number; readonly kind: number; readonly seed: number;
  /** x y z, side xyz, time, length so far, width, 1 = first point of a stroke, colour */
  readonly pts = new Float32Array(POINTS * Q);
  first = 0; n = 0; active = false; drawing = false;
  /** Claws: what flies off the wall while this stroke is being drawn. */
  chips: EmitterNode | null = null;
  private inkR = -1; private inkG = -1; private inkB = -1; private hex = 0; // the colour as it was last packed
  private owner: Trails; private lx = 0; private ly = 0; private lz = 0;
  constructor(owner: Trails, o: TrailOptions, seed: number) { this.owner = owner; this.color = new THREE.Color(o.color); this.width = o.width; this.life = o.life; this.glow = o.glow ?? 0; this.kind = KINDS.indexOf(o.kind ?? (o.glow ? 'light' : 'ribbon')); this.seed = seed; }

  push(pos: THREE.Vector3, side: THREE.Vector3): void {
    if (!this.active) { this.active = true; this.owner.wake(this); }
    const now = this.owner.time, P = this.pts;
    // The newest point is always live: it moves along until it is far enough from the one before, then it is kept.
    if (this.drawing) { const dx = pos.x - this.lx, dy = pos.y - this.ly, dz = pos.z - this.lz; if (dx * dx + dy * dy + dz * dz > 100) this.drawing = false; }
    let i: number, len = 0, start = false;
    if (this.drawing) {
      const h = (this.first + this.n - 1) % POINTS, b = (this.first + this.n - 2 + POINTS) % POINTS, k = b * Q;
      const firstOfStroke = P[h * Q + 9] > 0, d = firstOfStroke ? 1e3 : length(P[h * Q] - P[k], P[h * Q + 1] - P[k + 1], P[h * Q + 2] - P[k + 2]);
      if (firstOfStroke || d > Math.max(0.16, this.width * 0.9)) i = this.append(); else i = h;
      const q = ((i - 1 + POINTS) % POINTS) * Q; len = P[q + 7] + length(pos.x - P[q], pos.y - P[q + 1], pos.z - P[q + 2]);
    } else { i = this.append(); start = true; this.drawing = true; }
    const o = i * Q;
    P[o] = pos.x; P[o + 1] = pos.y; P[o + 2] = pos.z; P[o + 3] = side.x; P[o + 4] = side.y; P[o + 5] = side.z; P[o + 6] = now; P[o + 7] = len; P[o + 8] = this.width; P[o + 9] = start ? 1 : 0;
    const c = this.color; if (c.r !== this.inkR || c.g !== this.inkG || c.b !== this.inkB) { this.inkR = c.r; this.inkG = c.g; this.inkB = c.b; this.hex = c.getHex(); }
    P[o + 10] = this.hex; this.lx = pos.x; this.ly = pos.y; this.lz = pos.z;
  }
  private append(): number { if (this.n === POINTS) { this.first = (this.first + 1) % POINTS; this.n--; } return (this.first + this.n++) % POINTS; }
  end(): void { this.drawing = false; }

  /** Moves the chips to the live end of the stroke: backwards along the wall, and off it. */
  chip(e: EmitterNode): void {
    const P = this.pts, i = ((this.first + this.n - 1) % POINTS) * Q, j = ((this.first + Math.max(0, this.n - 3)) % POINTS) * Q; e.pos.set(P[i], P[i + 1], P[i + 2]);
    e.dir.set(P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2]); if (e.dir.lengthSq() < 1e-6) return;
    e.dir.normalize(); e.up.set(P[i + 3], P[i + 4], P[i + 5]).cross(e.dir).normalize();
  }
}

export const CLAW = KINDS.indexOf('claw'), SKID = KINDS.indexOf('skid');

export class Trails {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  time = 0;
  readonly live: Stroke[] = []; private buf = new THREE.InstancedInterleavedBuffer(new Float32Array(CAP * F), F); private range = { start: 0, count: 0 }; private seeds = 0; private used = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), v: number[] = [], ix: number[] = [];
    for (let i = 0; i <= SUB; i++) v.push(i / SUB, -1, 0, i / SUB, 1, 0);
    for (let i = 0; i < SUB; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); this.buf.setUsage(THREE.DynamicDrawUsage);
    const at = (name: string, point: number, vec: number) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(this.buf, 4, point * F + vec * 4));
    at('pa', 0, 0); at('na', 3, 0); ['ba', 'bb', 'bc', 'bd'].forEach((n, i) => at(n, 1, i)); ['ca', 'cb', 'cc', 'cd'].forEach((n, i) => at(n, 2, i));
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, overlayMaterial('fx-trails', VERT, FRAG, sharedUniforms())); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false; this.mesh.renderOrder = 10; this.mesh.name = 'fx-trails';
  }
  create(o: TrailOptions): Trail { this.seeds = (this.seeds + 0.618) % 1; return new Stroke(this, o, this.seeds); }
  /** Marks on floors and walls come first: whatever shines above them must not be smeared with dust. */
  wake(s: Stroke): void { if (s.kind === CLAW || s.kind === SKID) this.live.unshift(s); else this.live.push(s); }
  reset(): void { for (const s of this.live) { s.n = 0; s.active = s.drawing = false; s.chips?.stop(); s.chips = null; } this.live.length = 0; }

  /** Appends point `i` of a stroke to the shared buffer. `tip`, `root` = lengths at its two ends. */
  private put(s: Stroke, i: number, joined: boolean, tip: number, root: number): void {
    const out = this.buf.array as Float32Array, P = s.pts, o = i * Q, k = this.used++ * F;
    out[k] = P[o]; out[k + 1] = P[o + 1]; out[k + 2] = P[o + 2]; out[k + 3] = clamp01((this.time - P[o + 6]) / s.life);
    out[k + 4] = P[o + 3]; out[k + 5] = P[o + 4]; out[k + 6] = P[o + 5]; out[k + 7] = P[o + 8] * 0.5;
    out[k + 8] = P[o + 10]; out[k + 9] = s.glow; out[k + 10] = P[o + 7]; out[k + 11] = s.seed;
    out[k + 12] = joined ? 1 : 0; out[k + 13] = tip - P[o + 7]; out[k + 14] = P[o + 7] - root; out[k + 15] = s.kind;
  }

  /** Rebuilds the shared buffer from the points that are still alive. */
  update(time: number): void {
    this.time = time; this.used = 0; let keep = 0;
    for (let i = 0; i < this.live.length; i++) {
      const s = this.live[i], P = s.pts;
      while (s.n && time - P[s.first * Q + 6] > s.life && !(s.drawing && s.n < 2)) { s.first = (s.first + 1) % POINTS; s.n--; }
      if (!s.n) { s.active = false; continue; }
      this.live[keep++] = s;
      for (let a = 0; a < s.n;) { // one stroke at a time
        let b = a + 1; while (b < s.n && P[((s.first + b) % POINTS) * Q + 9] === 0) b++;
        if (b - a > 1 && this.used + b - a + 2 < CAP) { // the spline needs a neighbour on either side, so both end points are written twice
          const from = (s.first + a) % POINTS, to = (s.first + b - 1) % POINTS, tip = P[to * Q + 7], root = P[from * Q + 7];
          this.put(s, from, false, tip, root);
          for (let j = a; j < b; j++) this.put(s, (s.first + j) % POINTS, j < b - 1, tip, root);
          this.put(s, to, false, tip, root);
        }
        a = b;
      }
    }
    this.live.length = keep; const w = this.used;
    this.mesh.geometry.instanceCount = Math.max(0, w - 3); this.mesh.visible = w > 3;
    this.buf.clearUpdateRanges(); if (w) { this.range.count = w * F; this.buf.updateRanges.push(this.range); this.buf.needsUpdate = true; }
  }
}
