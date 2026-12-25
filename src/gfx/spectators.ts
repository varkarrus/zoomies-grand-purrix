// The audience: chubby little cats that sit, loaf, sleep or beckon beside the track. Heads follow the pack like at a tennis match,
// they hop with joy when somebody races past, sleepers open one eye. All movement happens in the vertex shader; the CPU only
// decides where each cat looks and how excited it is (four numbers per cat).
import * as THREE from 'three';
import type { SpectatorData, V3 } from '../core/types.ts';
import { Rng } from '../core/rng.ts';
import { Field, gridLines, mirrorLines, surfaceNets } from '../cats/sdf.ts';
import { groupByPlace } from './batch.ts';
import { createShadowMaterial } from './materials.ts';
import { createToonMaterial, SHADOW_LAYER } from './toon.ts';
import { rougher } from './bunches.ts';

type Pose = SpectatorData['pose'];
/** What a vertex belongs to; the shaders tell them apart by these numbers. */
const KIND = { body: 0, head: 1, ear: 2, tail: 3, arm: 4, dream: 5 } as const;

// --------------------------------------------------------------------------------------------------------------- modelling

/** The three strokes of a z, as quads. */
const LETTER_Z: [number, number][][] = [
  [[-0.5, 0.5], [-0.5, 0.28], [0.5, 0.28], [0.5, 0.5]],
  [[0.5, 0.36], [0.16, 0.36], [-0.5, -0.36], [-0.16, -0.36]],
  [[-0.5, -0.28], [-0.5, -0.5], [0.5, -0.5], [0.5, -0.28]],
];

/** Collects the parts of one cat. */
class Clay {
  private position: number[] = [];
  private normal: number[] = [];
  /** Kind, and a coordinate along a tail or arm (or how deep inside an ear, or which letter of a snore). */
  private kt: number[] = [];
  private index: number[] = [];

  private get count(): number { return this.kt.length / 2; }

  private vert(p: V3, n: V3, kind: number, t: number): number {
    this.position.push(...p);
    this.normal.push(...n);
    this.kt.push(kind, t);
    return this.count - 1;
  }

  /** Skins a (mirror-symmetric) field. */
  field(f: Field, lo: V3, hi: V3, step: number, kind: number): void {
    const fine = (y: number) => (y < 0.15 && kind === KIND.body ? step * 0.55 : step); // paws are small
    const x = mirrorLines(hi[0], () => step * 0.85), y = gridLines(lo[1], hi[1], fine), z = gridLines(lo[2], hi[2], () => step);
    const m = surfaceNets(f, x, y, z, 3, 0.03), base = this.count;
    for (let i = 0; i < m.count * 3; i += 3) {
      this.vert([m.pos[i], m.pos[i + 1], m.pos[i + 2]], [m.nrm[i], m.nrm[i + 1], m.nrm[i + 2]], kind, 0);
    }
    for (const i of m.index) this.index.push(i + base);
  }

  /** A soft tube along points with a radius at each: tails and arms. */
  limb(pts: V3[], radii: number[], kind: number, sides = 6): void {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg = (pts.length - 1) * 2;
    const { tangents, normals, binormals } = curve.computeFrenetFrames(seg);
    const c = new THREE.Vector3(), d = new THREE.Vector3(), rows: number[] = [];
    const radius = (t: number) => {
      const x = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(x));
      return radii[i] + (radii[i + 1] - radii[i]) * (x - i);
    };
    /** One ring; `bulge` (0..1) puts it on the half ball that rounds off an end. */
    const ring = (k: number, bulge = 0) => {
      const t = k / seg, R = radius(t), out = (k ? 1 : -1) * Math.sin(bulge * 1.571), thin = Math.cos(bulge * 1.571);
      curve.getPoint(t, c);
      rows.push(this.count);
      for (let a = 0; a < sides; a++) {
        const w = (a / sides) * Math.PI * 2;
        d.copy(normals[k]).multiplyScalar(Math.cos(w) * thin).addScaledVector(binormals[k], Math.sin(w) * thin).addScaledVector(tangents[k], out * 0.9);
        this.vert([c.x + d.x * R, c.y + d.y * R, c.z + d.z * R], [d.x, d.y, d.z], kind, t);
      }
    };
    ring(0, 0.92);
    ring(0, 0.5);
    for (let k = 0; k <= seg; k++) ring(k);
    ring(seg, 0.5);
    ring(seg, 0.92);
    for (let k = 0; k < rows.length - 1; k++) for (let a = 0; a < sides; a++) {
      const b = (a + 1) % sides, u = rows[k], v = rows[k + 1];
      this.index.push(u + a, u + b, v + b, u + a, v + b, v + a);
    }
    const first = rows[0], last = rows[rows.length - 1];
    for (let a = 1; a < sides - 1; a++) this.index.push(first, first + a + 1, first + a, last, last + a, last + a + 1);
  }

  /** Ear: a curved triangle with a hollow front. */
  ear(at: V3, side: number, tilt: number): void {
    const w = 0.15, h = 0.27, c = Math.cos(tilt * side), s = Math.sin(tilt * side);
    const P = (x: number, y: number, z: number): V3 => [at[0] * side + x * c - y * s, at[1] + x * s + y * c, at[2] + z];
    const backL = P(-w, 0, -0.03), backR = P(w, 0, -0.03), backTop = P(0.01 * side, h, -0.045), nape = P(0, 0.07, -0.11);
    const rimL = P(-w, 0, 0.035), rimR = P(w, 0, 0.035), rimTop = P(0.01 * side, h, -0.02), deep = P(0, 0.075, -0.035);
    const tri = (p: V3, q: V3, r: V3, hollow = false) => {
      const o = new THREE.Vector3(...p), n = new THREE.Vector3(...q).sub(o).cross(new THREE.Vector3(...r).sub(o)).normalize().toArray() as V3;
      for (const v of [p, q, r]) this.index.push(this.vert(v, n, KIND.ear, !hollow ? 0 : v === deep ? 1 : 0.5));
    };
    tri(rimL, deep, rimTop, true);
    tri(deep, rimR, rimTop, true);
    tri(rimL, rimR, deep, true);
    tri(backR, nape, backTop);
    tri(nape, backL, backTop);
    tri(rimR, backR, backTop);
    tri(rimR, backTop, rimTop);
    tri(backL, rimL, rimTop);
    tri(backL, rimTop, backTop);
  }

  /** Three letters z that rise from a sleeper. They are turned to the camera in the shader. */
  snore(): void {
    for (let letter = 0; letter < 3; letter++) for (const stroke of LETTER_Z) {
      const o = this.count;
      for (const [x, y] of stroke) this.vert([x, y, 0], [0, 0, 1], KIND.dream, letter);
      this.index.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = this.count, normal = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) normal[i * 4 + a] = Math.round(this.normal[i * 3 + a] * 127);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.setAttribute('aKT', new THREE.Float32BufferAttribute(this.kt, 2));
    g.setIndex(this.index);
    return g;
  }
}

/** Centre of the head for each pose. */
const HEAD: Record<Pose, V3> = { sit: [0, 1.2, 0.2], wave: [0, 1.2, 0.2], loaf: [0, 0.82, 0.5], sleep: [0, 0.36, 0.6] };

function sitting(c: Clay, waving: boolean): void {
  const b = new Field();
  b.ellipsoid([0, 0.36, -0.14], [0.4, 0.36, 0.42]);
  b.cone([0, 0.42, -0.06], [0, 0.95, 0.12], 0.34, 0.22, { k: 0.2 });
  b.ellipsoid([0, 0.72, 0.22], [0.2, 0.26, 0.15], { k: 0.12 }); // chest
  for (const x of [0.29, -0.29]) b.ellipsoid([x, 0.25, 0], [0.17, 0.24, 0.28], { k: 0.07 }); // haunches
  for (const x of [0.31, -0.31]) b.ellipsoid([x, 0.07, 0.25], [0.105, 0.075, 0.17], { k: 0.05 }); // hind paws
  if (waving) {
    c.limb([[0.13, 0.66, 0.22], [0.12, 0.36, 0.33], [0.12, 0.1, 0.36]], [0.11, 0.1, 0.1], KIND.body, 7);
    c.limb([[-0.17, 0.68, 0.2], [-0.4, 0.78, 0.3], [-0.56, 0.98, 0.32], [-0.6, 1.18, 0.33]], [0.11, 0.105, 0.1, 0.125], KIND.arm, 7);
  } else for (const x of [0.125, -0.125]) {
    b.cone([x, 0.62, 0.24], [x, 0.1, 0.35], 0.105, 0.09, { k: 0.07 });
    b.ellipsoid([x, 0.07, 0.41], [0.105, 0.075, 0.13], { k: 0.04 });
  }
  c.field(b, [0, -0.05, -0.64], [0.56, 1.12, 0.6], 0.115, KIND.body);
  c.limb([[0, 0.12, -0.5], [-0.3, 0.09, -0.62], [-0.58, 0.09, -0.4], [-0.62, 0.12, -0.08], [-0.5, 0.2, 0.12]], [0.085, 0.085, 0.085, 0.08, 0.05], KIND.tail);
}

function loafing(c: Clay): void {
  const b = new Field();
  b.ellipsoid([0, 0.38, -0.12], [0.42, 0.38, 0.6]);
  b.ellipsoid([0, 0.38, 0.34], [0.33, 0.33, 0.3], { k: 0.2 });
  for (const x of [0.13, -0.13]) b.ellipsoid([x, 0.09, 0.6], [0.11, 0.085, 0.13], { k: 0.05 }); // tucked paws
  b.ellipsoid([0, 0.58, 0.42], [0.22, 0.2, 0.2], { k: 0.15 });
  c.field(b, [0, -0.05, -0.8], [0.52, 0.9, 0.8], 0.12, KIND.body);
  c.limb([[0.04, 0.12, -0.66], [0.36, 0.09, -0.58], [0.5, 0.08, -0.2], [0.49, 0.08, 0.2], [0.4, 0.1, 0.42]], [0.085, 0.085, 0.085, 0.08, 0.05], KIND.tail);
}

/** Curled up like a cinnamon roll. */
function sleeping(c: Clay): void {
  const b = new Field();
  b.ellipsoid([0, 0.27, -0.1], [0.62, 0.28, 0.56]);
  b.ellipsoid([0, 0.38, -0.42], [0.4, 0.22, 0.26], { k: 0.12 });
  b.ellipsoid([0, 0.66, -0.08], [0.2, 0.2, 0.18], { sub: true, k: 0.2 }); // the dip in the middle
  for (const x of [0.42, -0.42]) b.ellipsoid([x, 0.2, 0.22], [0.2, 0.18, 0.22], { k: 0.08 });
  c.field(b, [0, -0.05, -0.8], [0.74, 0.7, 0.62], 0.12, KIND.body);
  c.limb([[-0.45, 0.12, -0.46], [-0.7, 0.1, -0.1], [-0.62, 0.1, 0.36], [-0.3, 0.09, 0.72], [0.12, 0.1, 0.86]], [0.09, 0.095, 0.095, 0.09, 0.055], KIND.tail);
  c.snore();
}

function model(pose: Pose): THREE.BufferGeometry {
  const c = new Clay(), h = new Field(), [x, y, z] = HEAD[pose];
  if (pose === 'loaf') loafing(c);
  else if (pose === 'sleep') sleeping(c);
  else sitting(c, pose === 'wave');
  h.ellipsoid([x, y, z], [0.375, 0.3, 0.31]);
  for (const side of [0.17, -0.17]) h.ellipsoid([side, y - 0.095, z + 0.14], [0.19, 0.145, 0.15], { k: 0.12 }); // cheeks
  h.ellipsoid([0, y - 0.085, z + 0.27], [0.115, 0.08, 0.075], { k: 0.09 }); // muzzle
  c.field(h, [0, y - 0.42, z - 0.42], [0.48, y + 0.4, z + 0.46], 0.105, KIND.head);
  for (const side of [1, -1]) c.ear([0.215, y + 0.185, z], side, -0.3);
  return c.geometry();
}

// ---------------------------------------------------------------------------------------------------------------- coats

/** Pattern (0 plain, 1 tabby, 2 tuxedo, 3 patches, 4 points, 5 spots, 6 white below), then colours: coat, markings, light parts, eyes. */
const COATS: [number, string, string, string, string][] = [
  [1, '#f2994a', '#cf6a2b', '#fff0da', '#7ccf4a'],
  [2, '#2f2a3d', '#2f2a3d', '#fdf6ea', '#ffd84a'],
  [3, '#fdf3e2', '#e98a3c', '#3a3040', '#7ccf4a'],
  [1, '#a2abbd', '#6a7388', '#eef1f7', '#ffc13b'],
  [0, '#fff3dd', '#fff3dd', '#ffffff', '#5fb4f0'],
  [4, '#f3dfc0', '#6a4740', '#f8ead2', '#54b7ff'],
  [0, '#7b5142', '#5d3a30', '#a77a63', '#ffb52e'],
  [3, '#42313a', '#df8039', '#2a2028', '#ffd84a'],
  [0, '#7188a8', '#566a88', '#93a8c4', '#ffb52e'],
  [6, '#ee9145', '#cf6a2b', '#fff6e8', '#7ccf4a'],
  [6, '#4a4458', '#2f2a3d', '#fff6e8', '#a7e05a'],
  [5, '#dcab5e', '#7a4a28', '#fbe8c6', '#8fd14f'],
];

/** For collars and scarves. */
const DYES = ['#e63950', '#ffb627', '#12a07c', '#2f86c9', '#8d5bd6', '#ff7a4a'];

// -------------------------------------------------------------------------------------------------------------- movement

/** iLook: head yaw, head pitch, excitement, how closely it is watching. iCoat: coat number, a random number. */
const PARS = /* glsl */ `
uniform vec3 uHead;
in vec2 aKT; in vec4 iLook; in vec2 iCoat;
out vec2 vKT; flat out vec4 vLook; flat out vec2 vCoat;
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }`;

const VERT = /* glsl */ `{
  float r = iCoat.y, t = uTime + r*40., joy = iLook.z;
  vKT = aKT; vLook = iLook; vCoat = iCoat;
  vec3 p = transformed, n = objectNormal;
  bool sleeper = SLEEP > .5;
  float k = aKT.x, head = step(.5, k)*step(k, 2.5), high = clamp(p.y/1.2, 0., 1.);

  float breath = sin(t*(sleeper ? 1.5 : 2.4));
  if(k < .5){ p.xz *= 1. + (sleeper ? .030 : .012)*breath*(1. - high*.5); p.y *= 1. + (sleeper ? .05 : .012)*breath; }

  if(k > 1.5 && k < 2.5){ // ears flick now and then, one at a time
    float f = pow(max(sin(t*.83 + step(0., p.x)*2.4), 0.), 60.)*sin(t*40.);
    vec2 root = uHead.xy + vec2(sign(p.x)*.215, .17);
    p.xy = root + rot(f*.35)*(p.xy - root);
  }
  if(k > 2.5 && k < 3.5){ // the tip of the tail does the talking
    float w = aKT.y*aKT.y, s = sin(t*(1.7 + 5.*joy) - aKT.y*1.8);
    p.xz += vec2(s*.16, abs(s)*.05)*w;
    p.y += w*(.05 + (.10 + .28*joy)*(s*.5 + .5)*(sleeper ? .15 : 1.));
  }
  if(k > 3.5 && k < 4.5){ // the beckoning paw
    float idle = pow(max(sin(t*1.1), 0.), 4.), a = (.10 + .5*max(joy, idle))*sin(t*(6. + 4.*joy)), w = smoothstep(.0, .5, aKT.y);
    vec3 o = vec3(-.2, .72, .2), q = p - o;
    q.yz = rot(a*w)*q.yz;
    q.xy = rot(.18*joy*sin(t*9.)*w)*q.xy;
    p = o + q;
    n.yz = rot(a*w)*n.yz;
  }
  if(head > .5){ // the head turns on the neck; watching closely makes it tilt
    vec3 o = uHead + vec3(0., -.2, -.08), q = p - o;
    float roll = iLook.w*.20*sin(t*.7 + r*20.) + joy*.12*sin(t*9.);
    float pitch = iLook.y + (sleeper ? .02*breath : .02*sin(t*2.4 - .5));
    mat2 R = rot(roll), P = rot(-pitch), Y = rot(-iLook.x);
    q.xy = R*q.xy; n.xy = R*n.xy;
    q.yz = P*q.yz; n.yz = P*n.yz;
    q.xz = Y*q.xz; n.xz = Y*n.xz;
    p = o + q;
    if(sleeper) p.y += .015*breath + joy*.06;
  }
  if(!sleeper){ // leaning after the pack, and hops of joy with squash and stretch
    p.x += iLook.x*.07*high*high;
    float h = abs(sin(t*6.5)), hop = joy*(.34 + .2*r)*h, land = joy*(1. - smoothstep(0., .35, h));
    p.y *= 1. + .10*joy*h - .16*land;
    p.xz *= 1. - .05*joy*h + .09*land;
    p.y += hop;
  }
  transformed = k > 4.5 ? uHead : p;
  objectNormal = n;
}`;

/** The snore: letters drift up and away, always facing the camera, growing and then popping like bubbles. */
const DREAM = /* glsl */ `if(aKT.x > 4.5){
  float t = fract(uTime*.22 + iCoat.y*7. + aKT.y/3.);
  float s = (.10 + .20*t)*smoothstep(0., .12, t)*smoothstep(1., .86, t)*(1. - iLook.z)*length(im[1].xyz);
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec2 q = rot(.35*sin(uTime*1.3 + aKT.y*2.))*position.xy*s;
  wp.xyz += R*(q.x + .22 + .30*t + .08*sin(t*9.)) + U*(q.y + .34 + .95*t);
  wn = normalize(cameraPosition - wp.xyz);
}`;

// --------------------------------------------------------------------------------------------------------- fur and faces

const FACE = /* glsl */ `
uniform vec3 uHead, uCoats[48], uDyes[6]; uniform float uPat[12];
in vec2 vKT; flat in vec4 vLook; flat in vec2 vCoat;
float ov(vec2 p, vec2 r){ return (length(p/r) - 1.)*min(r.x, r.y); }`;

/** The coat: f is the colour of the fur here. */
const FUR = /* glsl */ `
  vec3 f = base;
  float wob = noise3(p*5. + r*30.) - .5; // no marking has a straight edge
  float muzzle = isHead && !ear ? smoothstep(.02, -.02, ov(vec2(h.x, h.y + .13), vec2(.17, .105)) + wob*.03)*step(0., h.z) : 0.;
  float bib = !isHead && !tail && !arm ? smoothstep(.03, -.03, ov(p.xy - vec2(0., .66), vec2(.17, .32)) + wob*.06)*smoothstep(.1, .2, vObjN.z) : 0.;
  float sock = isHead || tail ? 0. : arm ? smoothstep(.72, .76, vKT.y) : smoothstep(.17, .14, p.y + wob*.03)*step(-.02, p.z);
  if(pat > .5 && pat < 1.5){ // tabby
    float s = isHead ? sin(h.x*36.)*step(.06, h.y) + sin(h.y*30. + 1.)*step(.24, abs(h.x))*.9
      : tail ? sin(vKT.y*30.) : arm ? sin(vKT.y*22.) : sin((p.y*1.15 - p.z*.8)*20. + wob*3.)*step(vObjN.z, .55);
    f = mix(f, mark, smoothstep(.15, .4, s + wob*.5));
    f = mix(f, light, max(muzzle, max(bib*.9, sock*.6)));
  } else if(pat > 1.5 && pat < 2.5){ // tuxedo
    f = mix(f, light, max(max(muzzle, bib), max(sock, tail ? smoothstep(.8, .84, vKT.y) : 0.)));
  } else if(pat > 2.5 && pat < 3.5){ // patches
    float a = noise3(p*vec3(3.1,2.7,2.9) + r*53.), b = noise3(p*vec3(2.6,3.,3.2) + r*91. + 7.);
    if(ear){ a = step(0., p.x); b = 1. - a; }
    f = mix(f, mark, smoothstep(.53, .56, a));
    f = mix(f, light, smoothstep(.60, .63, b));
    if(luma(base) > .4) f = mix(f, base, max(muzzle, sock));
  } else if(pat > 3.5 && pat < 4.5){ // points
    float mask = smoothstep(.30, .10, length(h.xy*vec2(.95,1.) + vec2(0.,.05)) + wob*.10)*step(0., h.z)*.9;
    float leg = arm ? smoothstep(.45, .7, vKT.y) : smoothstep(.26, .10, p.y + wob*.05)*step(0., p.z);
    f = mix(f, mark, ear || tail ? .95 : isHead ? mask : leg);
  } else if(pat > 4.5 && pat < 5.5){ // spots
    f = mix(f, mark, smoothstep(.60, .66, noise3(p*9. + r*20.))*step(-.2, -muzzle - bib)*(isHead ? step(.08, h.y) : 1.));
    if(tail) f = mix(f, mark, step(.2, sin(vKT.y*30.)));
    f = mix(f, light, max(muzzle, bib));
  } else if(pat > 5.5){ // white below, with a blaze between the eyes
    float up = isHead ? smoothstep(-.02, .02, h.y - .02 + abs(h.x)*-.25 + smoothstep(.12, .0, abs(h.x))*-.12 + wob*.05)
      : tail ? 1. - smoothstep(.75, .8, vKT.y) : arm ? smoothstep(.62, .58, vKT.y) : smoothstep(-.03, .03, p.y - .42 - p.z*.55 + wob*.25);
    f = mix(light, f, up);
  } else f = mix(f, light, muzzle*.75);
  if(ear) f = mix(f, vec3(.92,.42,.42), .75*smoothstep(.62, .68, vKT.y));
  albedo = f*(.95 + .1*noise3(p*vec3(26.,9.,26.)));
  if(LEGS > .5 && vKT.x < .5 && p.z > .2){ // a line between the front legs
    albedo = mix(albedo, albedo*.32, smoothstep(.013, .006, abs(p.x))*smoothstep(.46, .38, p.y));
  }`;

/** Some wear a collar with a bell, some a scarf in two colours. y runs up from the middle of the neck. */
const NECK = /* glsl */ `
  if(vKT.x < .5 && SLEEP < .5){
    float kind = fract(r*7.31), y = p.y + p.z*.42 - uHead.y - uHead.z*.42 + .285, aa = fwidth(y) + 1e-4;
    vec3 dye = uDyes[int(fract(r*3.77)*6.)];
    bool front = p.z > uHead.z;
    if(kind < .45){
      albedo = mix(albedo, dye, smoothstep(aa, -aa, abs(y) - .026));
      if(front){
        float bell = length(vec2(p.x, y + .038)) - .042, slit = max(abs(y + .046) - .006, abs(p.x) - .03);
        albedo = mix(albedo, vec3(.95,.62,.12), smoothstep(aa, -aa, bell));
        albedo = mix(albedo, vec3(.10,.05,.03), smoothstep(aa, -aa, slit));
      }
    } else if(kind < .66){
      float loop = smoothstep(aa, -aa, abs(y + .02) - .075), end = front ? smoothstep(aa, -aa, max(abs(p.x - .10) - .055, abs(y + .20) - .13)) : 0.;
      vec3 stripe = mix(dye, vec3(.95,.92,.84), step(.5, fract(end > .5 ? y*9. : atan(p.x, p.z - uHead.z + .2)*2.6)));
      float knit = max(loop, end);
      albedo = mix(albedo, stripe, knit);
      if(knit > .5) id = fract(id + .37 + .2*step(.5, end));
    }
  }`;

/**
 * Eyes, nose and mouth. The eyes are closed in sleep and while blinking, two happy arches in the heat of the moment, otherwise big
 * and shiny. Sleepers open one if somebody is loud enough.
 */
const EYES = /* glsl */ `
  if(isHead && !ear && h.z > .05){
    float aa = fwidth(h.x) + fwidth(h.y) + 1e-4, joy = vLook.z, sx = sign(h.x);
    vec2 q = vec2(abs(h.x) - .152, h.y - .022);
    vec3 dark = vec3(.03,.015,.04), pen = luma(base) < .09 ? eyeC*.9 : dark; // light lines on dark fur
    float beat = fract(uTime*(.17 + r*.1) + r*9.), open = 1. - smoothstep(0., .012, beat)*(1. - smoothstep(.022, .036, beat));
    bool grin = joy > .55 && fract(r*13.) > .35, shut = sleeper ? joy < .4 || sx > 0. : open < .35;
    if(sleeper) open = .45;
    if(grin){
      vec2 a = q + vec2(0., .045);
      albedo = mix(albedo, pen, smoothstep(aa, -aa, abs(length(a) - .075) - .015)*step(.0, a.y));
    } else if(shut){
      vec2 a = q - vec2(0., .035);
      albedo = mix(albedo, pen, smoothstep(aa, -aa, abs(length(a) - .075) - .013)*step(a.y, -.02));
    } else {
      float e = ov(q, vec2(.088, .102*open)), inside = smoothstep(aa, -aa, e);
      albedo = mix(albedo, dark, smoothstep(aa, -aa, e - .014));
      vec3 iris = eyeC*mix(.72, 1.12, smoothstep(-.08, .06, q.y));
      vec2 look = vec2(clamp(vLook.x*.02, -.02, .02)*sx, 0.);
      iris = mix(iris, dark, smoothstep(aa, -aa, ov(q - look, vec2(mix(.040, .066, max(joy, vLook.w)), .082))));
      iris = mix(iris, vec3(1.), smoothstep(aa, -aa, length(q - vec2(-.028*sx, .038)) - .024));
      albedo = mix(albedo, iris, inside);
      emissive += iris*inside*.12;
      spec = 0.;
    }
    if(joy > .4 && !sleeper){ // cheering
      float o = ov(h.xy + vec2(0., .148), vec2(.05, .045*joy + .012));
      albedo = mix(albedo, vec3(.30,.04,.07), smoothstep(aa, -aa, o));
      albedo = mix(albedo, vec3(.95,.38,.42), smoothstep(aa, -aa, max(o, ov(h.xy + vec2(0., .178), vec2(.034, .022)))));
    }
    vec2 m = vec2(abs(h.x) - .033, h.y + .108);
    albedo = mix(albedo, dark*1.5, smoothstep(aa, -aa, abs(length(m) - .033) - .0085)*step(m.y, .004));
    m = h.xy + vec2(0., .068);
    albedo = mix(albedo, vec3(.90,.33,.38), smoothstep(aa, -aa, ov(m, vec2(.036 + clamp(m.y, -.03, .03)*.45, .022))));
    albedo = mix(albedo, albedo*vec3(1.05,.62,.62), .5*smoothstep(.055, .0, length(vec2(abs(h.x) - .262, h.y + .072)*vec2(.8,1.1)))); // blush
  }`;

const SURFACE = /* glsl */ `{
  int c = int(vCoat.x + .5)*4;
  vec3 base = uCoats[c], mark = uCoats[c+1], light = uCoats[c+2], eyeC = uCoats[c+3];
  float pat = uPat[c/4], r = vCoat.y;
  bool sleeper = SLEEP > .5;
  vec3 p = vObj, h = vObj - uHead;
  bool isHead = vKT.x > .5 && vKT.x < 2.5, ear = vKT.x > 1.5 && vKT.x < 2.5, tail = vKT.x > 2.5 && vKT.x < 3.5, arm = vKT.x > 3.5 && vKT.x < 4.5;
  ${FUR}
  ${NECK}
  ${EYES}
  if(vKT.x > 4.5){ albedo = vec3(.95,.96,1.); emissive = vec3(.45,.5,.7); ink = .5; rim = 0.; }
}`;

// ------------------------------------------------------------------------------------------------------------- the crowd

/** From how far a cat follows the race with its eyes, and how near a racer must pass to thrill it. */
const SIGHT = 90, REACH = 24;

interface Fan {
  x: number; y: number; z: number; yaw: number; size: number; sleeper: boolean;
  /** A number of its own. */
  r: number;
  /** Where its four numbers go. */
  set: number; slot: number;
  yawNow: number; pitchNow: number; joy: number; focus: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export class Spectators {
  private fans: Fan[] = [];
  private sets: { meshes: THREE.InstancedMesh[]; look: THREE.InstancedBufferAttribute }[] = [];
  private garbage: { dispose(): void }[] = [];
  private pack: readonly THREE.Vector3[] = [];

  constructor(list: SpectatorData[], root: THREE.Object3D) {
    const rnd = new Rng('audience');
    for (const { pos: [x, y, z], yaw, pose } of list) {
      const size = rnd.range(0.88, 1.14), r = rnd.next();
      this.fans.push({ x, y, z, yaw, size, r, sleeper: pose === 'sleep', set: 0, slot: 0, yawNow: 0, pitchNow: 0, joy: 0, focus: 0 });
    }
    const coats = {
      uCoats: { value: COATS.flatMap(([, ...colors]) => colors.map((h) => new THREE.Color(h))) },
      uPat: { value: COATS.map((c) => c[0]) },
      uDyes: { value: DYES.map((h) => new THREE.Color(h)) },
    };
    for (const pose of ['sit', 'wave', 'loaf', 'sleep'] as const) {
      const who = list.map((_, i) => i).filter((i) => list[i].pose === pose);
      if (!who.length) continue;
      const uniforms = { uHead: { value: new THREE.Vector3(...HEAD[pose]) }, ...coats };
      const defines = { SLEEP: pose === 'sleep' ? '1.' : '0.', LEGS: pose === 'sit' ? '1.' : '0.' };
      const mat = createToonMaterial({
        name: `audience ${pose}`, uniforms, defines, side: pose === 'sleep' ? THREE.DoubleSide : THREE.FrontSide, id: 0.3,
        vertexPars: PARS, vertexHook: VERT, worldHook: DREAM, fragmentPars: FACE, surfaceHook: SURFACE,
      });
      const shade = createShadowMaterial({ uniforms, defines, vertexPars: PARS, vertexHook: VERT }), shape = model(pose);
      this.garbage.push(shape, mat, shade);
      for (const group of groupByPlace(who, (i) => ({ ...this.fans[i], tris: 900 }), 20000, 70)) this.seat(group, list, shape, mat, shade, root);
    }
  }

  /** Cats of one pose that sit close enough together to be drawn at once. */
  private seat(group: number[], list: SpectatorData[], shape: THREE.BufferGeometry, mat: THREE.Material, shade: THREE.Material, root: THREE.Object3D): void {
    const n = group.length, geo = shape.clone(), box = new THREE.Box3();
    const look = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), coat = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    look.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iLook', look);
    geo.setAttribute('iCoat', coat);
    const rough = rougher(geo, 'aKT', (kind) => (kind === KIND.body || kind === KIND.head ? 0.24 : kind === KIND.tail || kind === KIND.arm ? 0.14 : 0));
    this.garbage.push(geo, rough);
    const mesh = new THREE.InstancedMesh(geo, mat, n), shadow = new THREE.InstancedMesh(rough, shade, 0);
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    group.forEach((i, slot) => {
      const f = this.fans[i], kinds = COATS.length;
      f.set = this.sets.length;
      f.slot = slot;
      mesh.setMatrixAt(slot, m.compose(p.set(f.x, f.y, f.z), q.setFromAxisAngle(up, f.yaw), s.setScalar(f.size)));
      coat.setXY(slot, ((Math.round(list[i].coat) % kinds) + kinds) % kinds, f.r);
      box.expandByPoint(p);
    });
    mesh.name = mat.name;
    shadow.name = 'audience shadows';
    shadow.count = n;
    shadow.instanceMatrix = mesh.instanceMatrix;
    shadow.layers.set(SHADOW_LAYER);
    mesh.boundingSphere = shadow.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    mesh.boundingSphere.radius += 2.2;
    for (const o of [mesh, shadow]) { o.matrixAutoUpdate = false; root.add(o); }
    this.sets.push({ meshes: [mesh, shadow], look });
  }

  /** Whoever is worth watching: live positions, read every frame. */
  watch(pack: readonly THREE.Vector3[]): void { this.pack = pack; }

  update(t: number, dt: number): void {
    const { pack } = this;
    for (const f of this.fans) {
      let best = SIGHT * SIGHT, at = -1;
      for (let i = 0; i < pack.length; i++) {
        const p = pack[i], dx = p.x - f.x, dy = p.y - f.y, dz = p.z - f.z, d = dx * dx + dy * dy * 2 + dz * dz;
        if (d < best) { best = d; at = i; }
      }
      // nobody around: gaze about, each in its own time
      let yaw = 0.7 * Math.sin(t * 0.31 + f.r * 44) * Math.sin(t * 0.17 + f.r * 23), pitch = 0.06 * Math.sin(t * 0.5 + f.r * 17);
      let joy = 0, focus = 0;
      if (at >= 0) {
        const p = pack[at], dx = p.x - f.x, dz = p.z - f.z, dist = Math.sqrt(best), rise = Math.atan2(p.y + 0.8 - f.y - 1.1, Math.hypot(dx, dz));
        let turn = Math.atan2(dx, dz) - f.yaw;
        turn -= Math.PI * 2 * Math.round(turn / (Math.PI * 2));
        focus = clamp((SIGHT - dist) / 30, 0, 1);
        yaw += (clamp(turn, -1.4, 1.4) - yaw) * focus;
        pitch += (clamp(rise, -0.45, 0.5) - pitch) * focus;
        if (Math.abs(turn) > 2.6) yaw *= 0.4; // directly behind: too much trouble
        joy = clamp((REACH - dist) / 9, 0, 1);
      }
      if (f.sleeper) { yaw *= 0.12; pitch = -0.04; }
      const k = 1 - Math.exp(-dt * (5 + f.r * 4));
      f.yawNow += (yaw - f.yawNow) * k;
      f.pitchNow += (pitch - f.pitchNow) * k;
      f.focus += (focus - f.focus) * k;
      f.joy += (joy - f.joy) * (1 - Math.exp(-dt * (joy > f.joy ? 7 : 1.3))); // quick to cheer, slow to calm down
      this.sets[f.set].look.setXYZW(f.slot, f.yawNow, f.pitchNow, f.joy, f.focus);
    }
    for (const s of this.sets) s.look.needsUpdate = true;
  }

  dispose(): void {
    for (const s of this.sets) for (const m of s.meshes) m.dispose();
    for (const g of this.garbage) g.dispose();
  }
}
