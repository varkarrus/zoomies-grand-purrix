// Things to run into: item boxes (cardboard, with somebody inside), kibble (golden fish biscuits), and the gantry over the
// start/finish line.
import * as THREE from 'three';
import type { TrackData } from '../core/types.ts';
import { lathe, quad, roundBox, shape, sphere, tube, vert, type Shape } from '../track/geo.ts';
import { Field, gridLines, mirrorLines, surfaceNets } from '../cats/sdf.ts';
import { groupByPlace } from './batch.ts';
import type { P2 } from './glyphs.ts';
import { createShadowMaterial, MaterialLibrary } from './materials.ts';
import { paintBanner } from './signs.ts';
import { createToonMaterial, SHADOW_LAYER } from './toon.ts';
import { rougher } from './bunches.ts';

type P3 = [number, number, number];
interface Part { s: Shape; part: number; id: number; at?: P3 }

/** Merges shapes into one geometry; every vertex knows its part and outline id. */
function assemble(parts: Part[]): THREE.BufferGeometry {
  const position: number[] = [], normal: number[] = [], uv: number[] = [], part: number[] = [], id: number[] = [], index: number[] = [];
  for (const q of parts) {
    const { p, n, uv: t, i: triangles } = q.s, base = position.length / 3, [x, y, z] = q.at ?? [0, 0, 0];
    for (let i = 0; i < p.length; i += 3) {
      position.push(p[i] + x, p[i + 1] + y, p[i + 2] + z);
      part.push(q.part);
      id.push(q.id);
    }
    normal.push(...n);
    uv.push(...t);
    for (const i of triangles) index.push(i + base);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  g.setAttribute('aId', new THREE.Float32BufferAttribute(id, 1));
  g.setIndex(index);
  return g;
}

/** Overshoots and settles, like a box that has just been put down. */
const elastic = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * 2.0944));
const REGROW = 0.7;

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** The same instances once more, for the shadow maps only. */
function shadowOf(mesh: THREE.InstancedMesh, mat: THREE.Material, geo = mesh.geometry): THREE.InstancedMesh {
  const s = new THREE.InstancedMesh(geo, mat, 0);
  s.name = `${mesh.name} shadows`;
  s.count = mesh.count;
  s.instanceMatrix = mesh.instanceMatrix;
  s.layers.set(SHADOW_LAYER);
  return s;
}

// -------------------------------------------------------------------------------------------------------------- item boxes

/** Half width of the box, height of its open top, half width of the dark inside. */
const HALF = 0.75, RIM = 0.3, INSIDE = 0.655;
const CORNERS: P2[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];

/** Walls of a square box without top or bottom, a little crooked: cardboard never is quite straight. */
function walls(half: number, y0: number, y1: number, flare: number): Shape {
  const s = shape(), top = half + flare, bend = (i: number, k: number) => 0.018 * Math.sin(i * 12.9 + k * 78.2);
  const low = (i: number): P3 => [CORNERS[i][0] * half + bend(i, 1), y0, CORNERS[i][1] * half + bend(i, 2)];
  const high = (i: number): P3 => [CORNERS[i][0] * top + bend(i, 3), y1, CORNERS[i][1] * top + bend(i, 4)];
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; quad(s, low(i), low(n), high(n), high(i)); }
  return s;
}

/** The flat edge between two squares, facing up (1) or down (-1). */
function rim(outer: number, inner: number, y: number, up: number): Shape {
  const s = shape(), at = (i: number, half: number): P3 => [CORNERS[i][0] * half, y, CORNERS[i][1] * half];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    if (up > 0) quad(s, at(i, outer), at(n, outer), at(n, inner), at(i, inner));
    else quad(s, at(n, outer), at(i, outer), at(i, inner), at(n, inner));
  }
  return s;
}

function plate(half: number, y: number, up: number): Shape {
  const s = shape();
  if (up > 0) quad(s, [-half, y, half], [half, y, half], [half, y, -half], [-half, y, -half]);
  else quad(s, [-half, y, -half], [half, y, -half], [half, y, half], [-half, y, half]);
  return s;
}

/** Parts: 0 the box, 1 the lid (modelled around its own lower edge), 2 the dark column between them, 3 the underside of the lid. */
const boxGeometry = (): THREE.BufferGeometry => assemble([
  { s: walls(HALF, -0.72, RIM, 0.012), part: 0, id: 0.1 },
  { s: plate(HALF, -0.72, -1), part: 0, id: 0.1 },
  { s: rim(HALF + 0.012, INSIDE, RIM, 1), part: 0, id: 0.2 },
  { s: walls(0.8, 0, 0.27, -0.015), part: 1, id: 0.45 },
  { s: plate(0.785, 0.27, 1), part: 1, id: 0.55 },
  { s: rim(0.8, 0.7, 0, -1), part: 1, id: 0.65 },
  { s: walls(0.7, 0, 0.01, 0), part: 1, id: 0.65 },
  { s: walls(INSIDE, 0, 0.24, 0), part: 2, id: 0.8 },
  { s: plate(0.7, 0.2, -1), part: 3, id: 0.8 },
]);

const BOX_PARS = 'in float aPart; flat out vec4 vLook; flat out vec3 vGap; out float vPart;';
/**
 * The lid is pushed up from below, more on the side that faces the camera and more when somebody comes close; now and then
 * somebody knocks. The dark column stretches with it. vLook: direction to the camera (xz), its height, closeness.
 * vGap: middle and half height of the gap, a number of its own for every box.
 */
const BOX_VERT = /* glsl */ `{
  mat4 bm = modelMatrix*instanceMatrix;
  vec3 c = cameraPosition - bm[3].xyz;
  float dist = length(c), k = max(length(bm[0].xyz), 1e-4), ph = fract(float(gl_InstanceID)*.618034);
  vec2 d = normalize(vec2(dot(c, bm[0].xyz), dot(c, bm[2].xyz))/k + 1e-4);
  float near = 1. - smoothstep(6., 19., dist);
  float knock = pow(max(sin(uTime*.9 + ph*31.), 0.), 30.) * abs(sin(uTime*14.));
  float lift = .15 + .035*sin(uTime*1.9 + ph*6.3) + .15*near + .07*knock;
  float tilt = .10 + .10*near + .05*sin(uTime*1.3 + ph*9.);
  bool top = aPart > 1.5 && position.y > .1;
  vPart = aPart;
  vLook = vec4(d, clamp(c.y/dist, -1., 1.), near);
  vGap = vec3(${RIM.toFixed(2)} + .5*(lift + .72*tilt), .5*(lift + .72*tilt), ph);
  if(aPart > .5 && aPart < 1.5 || top || aPart > 2.5){ /* tips back around the axis across the view */
    float s = sin(tilt), co = cos(tilt), y = transformed.y;
    float a = dot(transformed.xz, d), b = dot(transformed.xz, vec2(-d.y, d.x)), a2 = a*co - y*s;
    transformed = vec3(d.x*a2 - d.y*b, ${RIM.toFixed(2)} + lift + y*co + a*s, d.y*a2 + d.x*b);
    float na = dot(objectNormal.xz, d), nb = dot(objectNormal.xz, vec2(-d.y, d.x)), na2 = na*co - objectNormal.y*s;
    objectNormal = vec3(d.x*na2 - d.y*nb, objectNormal.y*co + na*s, d.y*na2 + d.x*nb);
  } else if(aPart > 1.5) transformed.y += .02;
}`;

const BOX_FRAG = /* glsl */ `
flat in vec4 vLook; flat in vec3 vGap; in float vPart;
float ell(vec2 p, vec2 c, vec2 r, float a){
  p -= c;
  float s = sin(a), k = cos(a);
  p = vec2(k*p.x + s*p.y, k*p.y - s*p.x);
  return (length(p/r) - 1.)*min(r.x, r.y);
}
float sm(float a, float b, float k){ float h = max(k - abs(a - b), 0.)/k; return min(a, b) - h*h*k*.25; }
float paw(vec2 p){
  p.x = abs(p.x);
  float d = sm(ell(p, vec2(0.,-.15), vec2(.165,.15), 0.), ell(p, vec2(.15,-.29), vec2(.135,.125), .5), .12);
  d = sm(d, ell(p, vec2(0.,-.27), vec2(.16,.10), 0.), .06);
  return min(d, min(ell(p, vec2(.335,.02), vec2(.095,.14), -.42), ell(p, vec2(.128,.275), vec2(.10,.155), -.12)));
}
/* arc length around the square column, so eyes can walk around its corners */
float peri(vec2 p){
  float h = ${INSIDE.toFixed(3)};
  p *= h/max(abs(p.x), abs(p.y));
  return abs(p.x) >= abs(p.y) ? (p.x > 0. ? p.y : 4.*h - p.y) : (p.y > 0. ? 2.*h - p.x : 6.*h + p.x);
}`;

const BOX_SURFACE = /* glsl */ `
if(vPart > 1.5){ // dark inside, and somebody in it
  albedo = vec3(.012,.008,.022); N = V; ink = .0; rim = 0.; spec = 0.;
  if(vPart < 2.5){
    // where the eyes are: they face the camera, but glance around as long as nobody is near
    float L = 8.*${INSIDE.toFixed(3)}, glance = (noise(vec2(uTime*.6, vGap.z*40.)) - .5)*.22*(1. - vLook.w);
    float s = peri(vObj.xz) - peri(vLook.xy) + glance;
    s -= L*floor(s/L + .5);
    // a blink, and for some of them a second one right after
    float beat = fract(uTime*.27 + vGap.z*3.7), open = 1. - smoothstep(.0, .022, beat)*(1. - smoothstep(.03, .06, beat));
    open *= 1. - .85*smoothstep(.10, .115, beat)*(1. - smoothstep(.12, .15, beat))*step(.6, vGap.z);
    float r = min(.165, vGap.y*.86);
    vec2 q = vec2(abs(s) - .195, vWorldY - vGap.x - vLook.z*.03);
    q.y += q.x*.12;
    float aa = fwidth(q.y)*1.2 + 1e-4;
    float eye = smoothstep(aa, -aa, (length(q/vec2(r*1.08, r*max(open, .04))) - 1.)*r);
    float pup = smoothstep(aa, -aa, ell(q, vec2(0.), vec2(r*mix(.22, .62, vLook.w), r*.84), 0.));
    vec3 iris = mix(vec3(.62,1.,.12), vec3(1.,.72,.08), step(.5, fract(vGap.z*7.))) * (1. - .35*length(q)/r);
    vec2 g = q - vec2(sign(s)*r*-.2 + r*.1, r*.34);
    emissive = iris*1.7*eye*(1. - pup) + vec3(1.3)*eye*smoothstep(aa, -aa, length(g) - r*.17);
    id = mix(id, .97, step(.5, eye)); ink = 0.;
  }
} else {
  bool lid = vPart > .5;
  float flatness = step(.5, abs(vObjN.y));
  vec2 p = flatness > .5 ? vObj.xz : abs(vObjN.x) > abs(vObjN.z) ? vec2(-sign(vObjN.x)*vObj.z, vObj.y) : vec2(sign(vObjN.z)*vObj.x, vObj.y);
  albedo *= .90 + .20*(noise(vec2(p.x*3.5, p.y*46.))*.5 + noise(p*vec2(7.,11.) + vId*9.)*.5);
  if(lid){ // packing tape across
    bool across = flatness > .5 ? abs(p.y) < .15 : abs(vObjN.x) > .5 && abs(p.x) < .15 && p.y > .07 + .02*sin(p.x*90.);
    if(across){ albedo = vec3(.93,.80,.55)*(.94 + .10*noise(vec2(p.x*2., p.y*60.))); spec = .55; id = fract(id + .23); }
  } else if(flatness > .5){ // corrugated edge
    albedo *= vObjN.y > 0. ? .55 + .5*smoothstep(.35, .65, abs(fract((abs(vObj.x) > abs(vObj.z) ? vObj.z : vObj.x)*8.) - .5)*2.) : .6;
  } else {
    float worn = smoothstep(.055, .0, .75 - abs(p.x) + .03*noise(p*17.));
    albedo = mix(albedo, albedo*1.25 + .04, worn*.8);
    albedo *= mix(.80, 1., smoothstep(-.72, -.45, p.y));
    // a paw print cut into the side, lit in all colours of the rainbow from within
    float d = paw((p - vec2(0., -.215))/.84)*.84, aa = fwidth(d) + 1e-4, on = smoothstep(aa, -aa, d);
    vec3 hue = hsv2rgb(vec3(uTime*.13 + vGap.z + p.y*.22, .72, 1.));
    hue *= hue;
    albedo = mix(albedo, albedo*.42, smoothstep(aa, -aa, d - .032));
    albedo = mix(albedo, hue*.7, on);
    emissive = mix(hue*.10*smoothstep(.22, .0, d), hue*(1.05 + .25*sin(uTime*3. + vGap.z*6.3)), on);
    id = mix(id, fract(id + .31), on);
    ink = mix(ink, .35, on);
  }
  emissive += albedo*.10;
}`;

/** All item boxes of a track: one draw call, one more per shadow map. */
export class ItemBoxes {
  readonly mesh: THREE.InstancedMesh;
  private shadow: THREE.InstancedMesh;
  private at: { pos: THREE.Vector3; mover: number; shown: boolean; age: number }[];

  constructor(boxes: TrackData['itemBoxes'], root: THREE.Object3D) {
    this.at = boxes.map((b) => ({ pos: new THREE.Vector3(...b.pos), mover: b.mover ?? -1, shown: true, age: REGROW }));
    this.mesh = new THREE.InstancedMesh(boxGeometry(), createToonMaterial({
      name: 'item box', color: '#d99c5e', ids: true, side: THREE.DoubleSide,
      vertexPars: `${BOX_PARS} out float vWorldY;`, vertexHook: `${BOX_VERT} vWorldY = transformed.y;`,
      fragmentPars: `${BOX_FRAG} in float vWorldY;`, surfaceHook: BOX_SURFACE,
    }), boxes.length);
    this.mesh.name = 'item box';
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.shadow = shadowOf(this.mesh, createShadowMaterial({ vertexPars: BOX_PARS, vertexHook: BOX_VERT }));
    for (const m of [this.mesh, this.shadow]) {
      m.frustumCulled = false;
      m.matrixAutoUpdate = false;
      if (boxes.length) root.add(m);
    }
  }

  set(i: number, visible: boolean): void {
    const b = this.at[i];
    if (!b || b.shown === visible) return;
    b.shown = visible;
    b.age = 0;
  }

  update(t: number, dt: number, movers: THREE.Object3D[]): void {
    if (!this.at.length) return;
    for (let i = 0; i < this.at.length; i++) {
      const b = this.at[i];
      if (b.age < REGROW) b.age += dt;
      const size = b.shown ? elastic(b.age / REGROW) : 0;
      _p.copy(b.pos);
      if (b.mover >= 0) _p.applyMatrix4(movers[b.mover].matrix);
      _p.y += 0.1 * Math.sin(t * 2.1 + i * 0.8);
      _q.setFromAxisAngle(UP, t * 0.85 + i * 0.7 + (1 - size) * 2.5);
      this.mesh.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(Math.max(size, 1e-4))));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    for (const m of [this.mesh, this.shadow]) { m.dispose(); (m.material as THREE.Material).dispose(); }
  }
}

// ------------------------------------------------------------------------------------------------------------------ kibble

/** A cracker, puffed up in the oven. Modelled lying on its side, because the modeller mirrors along x; that becomes the thickness. */
function biscuit(): Shape {
  const f = new Field(), s = shape();
  f.ellipsoid([0, 0, 0.1], [0.155, 0.285, 0.42]);
  f.cone([0, 0, 0.24], [0, -0.012, 0.5], 0.17, 0.04, { flat: 0.6, k: 0.14 }); // mouth
  f.cone([0, 0, -0.18], [0, 0, -0.34], 0.13, 0.085, { flat: 0.75, k: 0.1 });
  for (const y of [0.27, -0.27]) f.cone([0, y * 0.2, -0.36], [0, y, -0.555], 0.095, 0.05, { flat: 0.7, k: 0.09 }); // tail
  const m = surfaceNets(f, mirrorLines(0.2, (x) => 0.045 + x), gridLines(-0.42, 0.42, () => 0.085), gridLines(-0.72, 0.66, (z) => (z < -0.28 ? 0.065 : 0.1)), 3, 0.03);
  for (let i = 0; i < m.count * 3; i += 3) vert(s, m.pos[i + 2], m.pos[i + 1], -m.pos[i], m.nrm[i + 2], m.nrm[i + 1], -m.nrm[i], m.pos[i + 2], m.pos[i + 1]);
  s.i.push(...m.index);
  return s;
}

/** Four long points and four short ones. */
function sparkle(): Shape {
  const s = shape();
  vert(s, 0, 0, 0, 0, 0, 1, 0, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.055 : i % 4 ? 0.2 : 0.3;
    vert(s, Math.sin(a) * r, Math.cos(a) * r, 0, 0, 0, 1, 0, 0);
  }
  for (let i = 0; i < 8; i++) s.i.push(0, 1 + ((i + 1) % 8), 1 + i);
  return s;
}

/** Parts: 0 the fish, 1 the glint beside it. */
function kibbleGeometry(): THREE.BufferGeometry {
  return assemble([{ s: biscuit(), part: 0, id: 0.3 }, { s: sparkle(), part: 1, id: 0.9 }]);
}

const KIB_PARS = 'in float aPart; out float vPart;';
/** The fish spin and bob in a wave along the row, nose up a little. */
const KIB_VERT = /* glsl */ `float kph = dot(instanceMatrix[3].xyz, vec3(.31,.13,.27));
vPart = aPart;
if(aPart < .5){
  float a = uTime*2.5 - kph, s = sin(a), c = cos(a);
  vec2 l = vec2(.985*transformed.x - .174*transformed.y, .174*transformed.x + .985*transformed.y);
  transformed = vec3(c*l.x + s*transformed.z, l.y + .08*sin(uTime*2.3 - kph*1.7), c*transformed.z - s*l.x);
  vec3 n = objectNormal;
  n.xy = vec2(.985*n.x - .174*n.y, .174*n.x + .985*n.y);
  objectNormal = vec3(c*n.x + s*n.z, n.y, c*n.z - s*n.x);
}`;
/** The glint always faces the camera; it flares up now and then, turning. */
const KIB_STAR = /* glsl */ `if(aPart > .5){
  float b = fract(uTime*.42 - kph*.37), k = sin(clamp(b*5., 0., 1.)*3.1416)*length(im[0].xyz), a = b*4.;
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 F = normalize(cameraPosition - im[3].xyz);
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a))*position.xy*k;
  wp.xyz = im[3].xyz + R*(q.x + .22) + U*(q.y + .26) + F*.55;
  wn = F;
}`;
const KIB_SURFACE = /* glsl */ `if(vPart > .5){ albedo = vec3(1.,.96,.78); emissive = vec3(1.,.9,.6); ink = 0.; rim = 0.; spec = 0.; }
else {
  float face = abs(vObjN.z);
  vec2 p = vObj.xy;
  // baked: darker at the edges, a few toasted patches
  albedo = mix(vec3(.80,.27,.03), albedo, smoothstep(.15, .9, face));
  albedo *= .88 + .2*noise(p*13. + vId*20.);
  albedo = mix(albedo, albedo*vec3(.86,.62,.4), smoothstep(.62, .8, noise(p*7. + vId*50.))*.5);
  // eye, smile and gill
  float aa = fwidth(p.x) + 1e-4, dark = smoothstep(aa, -aa, length(p - vec2(.27,.065)) - .036);
  vec2 m = p - vec2(.35,-.045);
  dark = max(dark, smoothstep(aa, -aa, abs(length(m) - .085) - .013)*step(m.y, -.012));
  m = p - vec2(.02, 0.);
  dark = max(dark, smoothstep(aa, -aa, abs(length(m) - .17) - .011)*step(abs(m.y), .115)*step(0., m.x)*.7);
  m = vec2(p.x + .40, abs(p.y) - .07); m -= vec2(-.09, .12)*clamp(dot(m, vec2(-.09, .12))/.0225, 0., 1.); dark = max(dark, smoothstep(aa, -aa, length(m) - .011)*.7); // and the tail
  albedo = mix(albedo, vec3(.35,.10,.02), dark*step(.5, face));
  float flash = pow(abs(dot(N, V)), 26.)*smoothstep(.7, .95, face);
  // the darker the place, the more it shines by itself: food must be found at three in the morning
  float night = 1. - smoothstep(.1, 1.1, luma(uAmbSky + uSunColor)); emissive = albedo*mix(.30, .85, night) + vec3(1.,.86,.5)*flash*.55;
  ink = .8;
}`;

/** All kibble of a track. The spinning is done on the GPU; matrices only change when one is eaten or grows back. */
export class Kibbles {
  private sets: { mesh: THREE.InstancedMesh; shadow: THREE.InstancedMesh }[] = [];
  private at: { set: number; slot: number; pos: THREE.Vector3; shown: boolean; age: number }[];
  private growing: number[] = [];
  private geo = kibbleGeometry(); private rough = rougher(this.geo, 'aPart', () => 0.15);
  private mat = createToonMaterial({
    name: 'kibble', color: '#ffbf3a', ids: true, spec: 0.8, vertexPars: KIB_PARS, vertexHook: KIB_VERT, worldHook: KIB_STAR,
    fragmentPars: 'in float vPart;', surfaceHook: KIB_SURFACE,
  });
  private shade = createShadowMaterial({ vertexPars: KIB_PARS, vertexHook: `${KIB_VERT} if(aPart > .5) transformed = vec3(0.);` });

  constructor(list: TrackData['kibbles'], root: THREE.Object3D) {
    this.at = list.map((k) => ({ set: 0, slot: 0, pos: new THREE.Vector3(...k.pos), shown: true, age: REGROW }));
    const place = (i: number) => ({ x: list[i].pos[0], y: list[i].pos[1], z: list[i].pos[2], tris: 1 });
    // biscuits are light: a few big batches beat culling many small ones
    for (const group of groupByPlace(list.map((_, i) => i), place, 40, 70)) {
      const mesh = new THREE.InstancedMesh(this.geo, this.mat, group.length), box = new THREE.Box3();
      mesh.name = 'kibble';
      group.forEach((i, slot) => {
        const k = this.at[i];
        k.set = this.sets.length;
        k.slot = slot;
        box.expandByPoint(k.pos);
        mesh.setMatrixAt(slot, _m.makeTranslation(k.pos));
      });
      const shadow = shadowOf(mesh, this.shade, this.rough);
      mesh.boundingSphere = shadow.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      mesh.boundingSphere.radius += 1;
      for (const m of [mesh, shadow]) { m.matrixAutoUpdate = false; root.add(m); }
      this.sets.push({ mesh, shadow });
    }
  }

  set(i: number, visible: boolean): void {
    const k = this.at[i];
    if (!k || k.shown === visible) return;
    k.shown = visible;
    k.age = 0;
    if (!this.growing.includes(i)) this.growing.push(i);
  }

  update(dt: number): void {
    for (let g = this.growing.length - 1; g >= 0; g--) {
      const k = this.at[this.growing[g]], { mesh } = this.sets[k.set];
      k.age += dt;
      const size = k.shown ? elastic(k.age / REGROW) : 0;
      mesh.setMatrixAt(k.slot, _m.compose(k.pos, _q.identity(), _s.setScalar(Math.max(size, 1e-4))));
      mesh.instanceMatrix.needsUpdate = true;
      if (k.shown && k.age < REGROW) continue;
      this.growing[g] = this.growing[this.growing.length - 1];
      this.growing.pop();
    }
  }

  dispose(): void {
    for (const s of this.sets) { s.mesh.dispose(); s.shadow.dispose(); }
    this.geo.dispose(); this.rough.dispose();
    this.mat.dispose();
    this.shade.dispose();
  }
}

// ------------------------------------------------------------------------------------------------------- start and finish

export interface BannerOptions {
  pos: THREE.Vector3; // middle of the line, on the road
  tan: THREE.Vector3; // driving direction
  halfWidth: number;
  height?: number; // clearance under the banner (default 7)
  colors?: [string, string, string]; // cloth, letters, carpet
  title?: string; // default 'GRAND PURRIX'
  lineOnly?: boolean; // just the chequers on the road
}

const BANNER_DROP = 2.7;

/** The cloth, hanging a little lower in the middle. Heights are measured from the top edge, as the wind expects. */
function clothShape(width: number): Shape {
  const s = shape(), cols = 28, rows = 5;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const u = i / cols, sag = -0.36 + 0.3 * (2 * u - 1) ** 2;
    vert(s, (u - 0.5) * width, -(j / rows) * BANNER_DROP + sag, 0, 0, 0, 1, u, 1 - j / rows);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + cols + 1;
    s.i.push(a, b, b + 1, a, b + 1, a + 1);
  }
  return s;
}

/** Worn chequers on the road. */
const LINE_SURFACE = /* glsl */ `vec2 q = vObj.xz/.733 + .5*vec2(0.,1.), e = max(fwidth(q), 1e-4), a = abs(fract(q*.5) - .5)*4. - 1., s = clamp(a/(e*2.), -1., 1.)*(1. - smoothstep(.35, .9, e));
float w = .5 + .5*s.x*s.y; // squares with an edge as sharp as the pixels allow, and an even grey where they get smaller than those
albedo = mix(vec3(.045,.035,.08), vec3(.95,.92,.85), w);
alpha = .95*smoothstep(.10, .24, noise(vWorld.xz*2.7)*.6 + noise(vWorld.xz*9.)*.4);`;

/**
 * Two scratching posts with a waving banner between them and a chequered line on the road. During the final lap the banner says
 * FINISH: call `final(true)`. Purely visual: the posts stand just outside the road.
 */
export class FinishBanner {
  readonly root = new THREE.Group();
  private lib = new MaterialLibrary();
  private geos: THREE.BufferGeometry[] = [];
  private tex: THREE.Texture;
  private which = { value: 0 };

  constructor(o: BannerOptions) {
    const w = o.halfWidth + 1.7, top = (o.height ?? 7) + BANNER_DROP, span = w * 2 - 1.4;
    const [cloth, ink, carpet] = o.colors ?? ['#ef476f', '#fff7ea', '#1b998b'];
    this.root.name = 'finish banner';
    this.root.position.copy(o.pos);
    this.root.rotation.y = Math.atan2(o.tan.x, o.tan.z);
    this.tex = paintBanner(o.title ?? 'GRAND PURRIX', span, BANNER_DROP, cloth, ink);
    if (!o.lineOnly) { this.posts(w, top, cloth, carpet); this.cloth(span, top - 0.35); }
    this.line(o.halfWidth);
  }

  private add(parts: Part[], mat: THREE.Material, shadow: boolean): THREE.Mesh {
    const g = assemble(parts), m = new THREE.Mesh(g, mat);
    this.geos.push(g);
    if (shadow) m.layers.enable(SHADOW_LAYER);
    this.root.add(m);
    return m;
  }

  private posts(w: number, top: number, cloth: string, carpet: string): void {
    const { lib } = this, pile: Part[] = [], sisal: Part[] = [], gold: Part[] = [], wool: Part[] = [];
    const put = (list: Part[], s: Shape, id: number, x = 0, y = 0, z = 0) => list.push({ s, part: 0, id, at: [x, y, z] });
    for (const x of [-w, w]) {
      put(pile, roundBox(3, 0.7, 3, 0.2), 0.1, x);
      put(sisal, lathe([[0.62, 0.6], [0.62, top - 0.2]], { sides: 18 }), 0.3, x);
      put(pile, lathe([[0, 0], [1.15, 0], [1.25, 0.12], [1.25, 0.4], [1.1, 0.55], [0, 0.55]], { sides: 22 }), 0.5, x, top - 0.2);
      put(wool, sphere(1.05, { seg: 20 }), 0.7, x, top + 1.25);
      put(gold, roundBox(0.5, 0.5, 0.5, 0.2), 0.8, x, top - 0.75, 0.62);
    }
    const rope: P3[] = [[-w, top - 0.35, 0], [-w * 0.5, top - 0.62, 0], [0, top - 0.7, 0], [w * 0.5, top - 0.62, 0], [w, top - 0.35, 0]];
    put(gold, tube(rope, 0.09, { sides: 6 }), 0.9);
    this.add(pile, lib.get({ color: carpet, tex: 'carpet', foot: 'carpet' }, { ids: true }), true);
    this.add(sisal, lib.get({ color: '#dcb47e', color2: '#a9794a', tex: 'sisal' }, { ids: true }), true);
    this.add(gold, lib.get({ color: '#ffc93c', spec: 0.7 }, { ids: true }), true);
    this.add(wool, lib.get({ color: cloth, tex: 'yarn' }, { ids: true }), true);
  }

  private cloth(span: number, y: number): void {
    const mat = this.lib.get({ color: '#ffffff', double: true, sway: 0.14, foot: 'cloth' }, { ids: true, extra: {
      name: 'banner cloth', uniforms: { uCloth: { value: this.tex }, uWhich: this.which },
      fragmentPars: 'uniform sampler2D uCloth; uniform float uWhich;',
      surfaceHook: 'albedo = texture(uCloth, vec2(gl_FrontFacing ? vUvw.x : 1. - vUvw.x, vUvw.y*.5 + .5 - .5*uWhich)).rgb;',
    } });
    const cloth = this.add([{ s: clothShape(span), part: 0, id: 0.6 }], mat, false);
    const shadow = new THREE.Mesh(cloth.geometry, this.lib.shadow('plain', -0.14));
    shadow.layers.set(SHADOW_LAYER);
    this.root.add(shadow);
    for (const m of [cloth, shadow]) m.position.set(0, y, -0.02);
  }

  private line(half: number): void {
    const s = shape(), mat = createToonMaterial({ name: 'finish line', ids: true, alpha: 0.999, polygonOffset: -4, surfaceHook: LINE_SURFACE });
    quad(s, [-half, 0.03, 1.1], [half, 0.03, 1.1], [half, 0.03, -1.1], [-half, 0.03, -1.1]);
    this.lib.keep('finish line', mat);
    this.add([{ s, part: 0, id: 0.5 }], mat, false).renderOrder = -2;
  }

  /** What the banner says: the title, or FINISH! */
  final(on: boolean): void { this.which.value = on ? 1 : 0; }

  dispose(): void {
    this.root.removeFromParent();
    for (const g of this.geos) g.dispose();
    this.tex.dispose();
    this.lib.dispose();
  }
}
