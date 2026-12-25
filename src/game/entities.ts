// Everything loose on the track that is not a cat: hairballs, yarn, cucumbers, the Red Dot. Also the soft shadow that shows where a
// leaping cat is going to land, and the ring that shows when to press jump at a ledge.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Entity, EntityKind } from '../core/types.ts';
import { clamp01, damp } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import type { Emitter, FxSystem, Trail } from '../gfx/fx.ts';
import { FRAG_LIB, overlayMaterial, sharedUniforms, VERT_LIB } from '../gfx/fx/shader.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import { createToonMaterial, SHADOW_LAYER } from '../gfx/toon.ts';
import { makeHit, type World } from '../sim/world.ts';

const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Quaternion(), h = makeHit();
const NONE = new THREE.Vector3();

/** Bare geometry with only what the toon material reads. */
const bare = (g: THREE.BufferGeometry): THREE.BufferGeometry => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; };
function joined(list: THREE.BufferGeometry[]): THREE.BufferGeometry { const g = mergeGeometries(list.map(bare)); for (const x of list) x.dispose(); return g; }

/** Regurgitated, felted, and about to be somebody else's problem. */
function hairballShape(): THREE.BufferGeometry {
  const R = new Rng(7), core = new THREE.IcosahedronGeometry(0.56, 5), p = core.attributes.position;
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); const n = a.clone().normalize(), k = 1 + 0.09 * Math.sin(n.x * 7 + n.y * 3) + 0.07 * Math.sin(n.y * 9 - n.z * 5) + 0.05 * Math.sin(n.z * 13 + n.x * 4); p.setXYZ(i, a.x * k * 1.06, a.y * k * 0.94, a.z * k * 1.1); }
  const smooth = mergeVertices(((): THREE.BufferGeometry => { core.deleteAttribute('normal'); core.deleteAttribute('uv'); return core; })(), 1e-4); smooth.computeVertexNormals(); smooth.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(smooth.attributes.position.count * 2), 2));
  const tufts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 34; i++) { // strands that did not want to be part of this
    const n = new THREE.Vector3(R.gauss(), R.gauss(), R.gauss()).normalize(), t = new THREE.Vector3(R.gauss(), R.gauss(), R.gauss()).cross(n).normalize(), l = R.range(0.22, 0.42);
    const path = new THREE.QuadraticBezierCurve3(n.clone().multiplyScalar(0.5), n.clone().multiplyScalar(0.62 + l * 0.6).addScaledVector(t, l * 0.4), n.clone().multiplyScalar(0.58 + l * 0.5).addScaledVector(t, l * 1.25));
    const g = new THREE.TubeGeometry(path, 5, 0.032, 5); const P = g.attributes.position; for (let k = 0; k < P.count; k++) { const u = Math.floor(k / 6) / 5, s = 1 - u * 0.85; path.getPoint(u, b); a.fromBufferAttribute(P, k).sub(b).multiplyScalar(s).add(b); P.setXYZ(k, a.x, a.y, a.z); } tufts.push(g);
  }
  return joined([smooth, ...tufts]);
}

/** A proper ball of wool: windings laid over each other at every angle. */
function yarnShape(): THREE.BufferGeometry {
  const R = new Rng(3), list: THREE.BufferGeometry[] = [new THREE.SphereGeometry(0.58, 28, 20)];
  for (let i = 0; i < 9; i++) { // bundles of parallel threads
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), a.set(R.gauss(), R.gauss(), R.gauss()).normalize());
    for (let k = -2; k <= 2; k++) { const z = k * 0.115, r = Math.sqrt(Math.max(0.02, 0.63 * 0.63 - z * z)); const g = new THREE.TorusGeometry(r + i * 0.006, 0.062, 6, 34); g.translate(0, 0, z); g.applyQuaternion(q); list.push(g); }
  }
  return joined(list);
}

function cucumberShape(): THREE.BufferGeometry {
  const list: THREE.BufferGeometry[] = [], L = 1.25, body = new THREE.CapsuleGeometry(0.27, L, 10, 22, 16); body.rotateX(Math.PI / 2);
  const bend = (g: THREE.BufferGeometry): void => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) + z * z * 0.17 - 0.05); p.setX(i, p.getX(i) * (1 - Math.abs(z) * 0.08)); } g.computeVertexNormals(); };
  bend(body); list.push(body); const R = new Rng(11);
  for (let i = 0; i < 46; i++) { const z = R.range(-0.78, 0.78), w = R.range(0, Math.PI * 2), g = new THREE.IcosahedronGeometry(0.036, 1); g.translate(Math.cos(w) * 0.265, Math.sin(w) * 0.265, z); bend(g); list.push(g); }
  const stalk = new THREE.CylinderGeometry(0.045, 0.07, 0.2, 7); stalk.rotateX(Math.PI / 2 + 0.5); stalk.translate(0, 0.2, 0.96); list.push(stalk);
  return joined(list);
}

interface Drawn { mesh: THREE.Mesh | null; trail: Trail | null; glow: Emitter | null; spin: THREE.Quaternion; age: number; pos: THREE.Vector3; seen: number; kind: EntityKind }

export class EntityView {
  private gfx: GfxRenderer; private fx: FxSystem; private parent: THREE.Object3D;
  private geo = { hairball: hairballShape(), yarn: yarnShape(), cucumber: cucumberShape(), dot: new THREE.SphereGeometry(0.5, 24, 12), beam: new THREE.CylinderGeometry(0.035, 0.05, 1, 8, 1, true) };
  private mat = {
    hairball: createToonMaterial({ name: 'hairball', color: '#8a6a4f', id: 0.21, rim: 0.5, surfaceHook: 'float s = noise3(vObj*9.) *.6 + noise3(vObj*23.)*.4; albedo = mix(albedo*.62, albedo*1.35, smoothstep(.25,.75,s)); albedo = mix(albedo, vec3(.80,.72,.62), smoothstep(.62,.7,noise3(vObj*5.+3.)));' }),
    yarn: createToonMaterial({ name: 'yarn', color: '#e23a5f', id: 0.43, rim: 0.4, surfaceHook: 'float r = length(vObj); albedo *= .72 + .42*smoothstep(.56,.7,r);' }),
    cucumber: createToonMaterial({ name: 'cucumber', color: '#4f9a3a', id: 0.67, spec: 0.5, rim: 0.3, surfaceHook: 'float w = atan(vObj.y - vObj.z*vObj.z*.17 + .05, vObj.x); float s = smoothstep(.1,.9, abs(sin(w*4. + noise3(vObj*3.)*1.6))); albedo = mix(vec3(.62,.80,.33), albedo*.78, s*(.55 + .45*smoothstep(.95,.5,abs(vObj.z)))); if(vObj.z > .93) albedo = vec3(.55,.47,.24);' }),
    dot: createToonMaterial({ name: 'red dot', shade: 'glow', color: '#ff1236', emissive: 3.2, emissiveColor: '#ff2040', ink: 0, id: 0.9 }),
    beam: createToonMaterial({ name: 'laser', shade: 'holo', color: '#ff2040', emissive: 1.5, alpha: 0.35, ink: 0 }),
  };
  private live = new Map<number, Drawn>(); private frame = 0; private t = 0;

  constructor(gfx: GfxRenderer, fx: FxSystem, parent: THREE.Object3D) {
    this.gfx = gfx; this.fx = fx; this.parent = parent;
    // one hidden thing of each kind, so that the loading screen meets their shaders and the race does not have to
    for (const k of ['hairball', 'yarn', 'cucumber', 'dot', 'beam'] as const) { const m = new THREE.Mesh(this.geo[k], this.mat[k]); m.visible = false; if (k !== 'dot' && k !== 'beam') m.layers.enable(SHADOW_LAYER); parent.add(m); }
  }

  private make(e: Entity): Drawn {
    const d: Drawn = { mesh: null, trail: null, glow: null, spin: new THREE.Quaternion(), age: 0, pos: e.pos.clone(), seen: 0, kind: e.kind };
    if (e.kind === 'hiss') return d;
    if (e.kind === 'reddot') { d.mesh = new THREE.Mesh(this.geo.dot, this.mat.dot); const beam = new THREE.Mesh(this.geo.beam, this.mat.beam); beam.name = 'beam'; d.mesh.add(beam); d.trail = this.fx.trail({ color: '#ff1433', width: 0.42, life: 0.55, glow: 1.6, kind: 'light' }); }
    else { d.mesh = new THREE.Mesh(this.geo[e.kind], this.mat[e.kind]); d.mesh.layers.enable(SHADOW_LAYER); if (e.kind === 'yarn') d.trail = this.fx.trail({ color: '#e23a5f', width: 0.07, life: 5, kind: 'yarn' }); if (e.kind === 'cucumber') d.spin.setFromAxisAngle(UP, (e.id * 2.4) % 6.28); }
    this.parent.add(d.mesh); return d;
  }

  update(dt: number, list: readonly Entity[]): void {
    this.frame++; this.t += dt;
    for (const e of list) {
      let d = this.live.get(e.id); if (!d) { d = this.make(e); this.live.set(e.id, d); } d.seen = this.frame; d.age += dt; if (!d.mesh) continue; const M = d.mesh, up = e.up;
      a.copy(e.pos).sub(d.pos); const v = a.length(); d.pos.copy(e.pos); const pop = Math.min(1, d.age / 0.16), s = pop < 1 ? 1.25 * pop * (2 - pop) * 0.85 : 1;
      if (e.kind === 'hairball' || e.kind === 'yarn') {
        const r = e.kind === 'yarn' ? 0.68 : 0.58; if (v > 1e-4) { b.crossVectors(up, a).normalize(); d.spin.premultiply(q.setFromAxisAngle(b, v / r)); } M.quaternion.copy(d.spin); M.position.copy(e.pos); M.scale.setScalar(s);
        if (d.trail) { c.copy(e.pos).addScaledVector(up, -r * 0.86); if (v > 1e-4) c.addScaledVector(a, -0.35 / v); d.trail.push(c, NONE); }
      } else if (e.kind === 'cucumber') {
        // It does nothing. It merely is. Now and then it is a little more.
        const thrill = Math.max(0, Math.sin(this.t * 2.1 + e.id)) ** 24; M.quaternion.setFromUnitVectors(UP, up).multiply(d.spin); M.position.copy(e.pos).addScaledVector(up, 0.02 + thrill * 0.12); M.scale.set(s * 1.05, s * (1.05 + thrill * 0.1), s * 1.05);
      } else {
        const beat = 1 + 0.12 * Math.sin(this.t * 31) + 0.08 * Math.sin(this.t * 47.7); M.quaternion.setFromUnitVectors(UP, up); M.position.copy(e.pos).addScaledVector(up, -0.6 + 0.08); M.scale.set(1.15 * beat * s, 0.16, 1.15 * beat * s);
        const beam = M.children[0]; beam.scale.set(1 / 1.15, 60 / 0.16, 1 / 1.15); beam.position.set(0, 30 / 0.16, 0);
        this.gfx.frameLights.push({ pos: c.copy(e.pos).addScaledVector(up, 0.6), color: RED, radius: 9 }); d.trail?.push(b.copy(M.position).addScaledVector(up, 0.05), a.crossVectors(up, e.vel).normalize());
      }
    }
    for (const [id, d] of this.live) if (d.seen !== this.frame) { this.drop(d); this.live.delete(id); }
  }
  private drop(d: Drawn): void { d.mesh?.removeFromParent(); d.trail?.end(); d.glow?.stop(); }

  dispose(): void { for (const d of this.live.values()) this.drop(d); this.live.clear(); for (const g of Object.values(this.geo)) g.dispose(); for (const m of Object.values(this.mat)) m.dispose(); }
}
const UP = new THREE.Vector3(0, 1, 0), RED = new THREE.Color(3.4, 0.25, 0.4);

// ------------------------------------------------------------------------------------------- landing shadows

const BLOB_VERT = /* glsl */ `
precision highp float;
in vec4 aBlob; // radius, strength, ring, height above ground
out vec2 vP; out float vZ; flat out vec4 vB; out float vFogA;
${VERT_LIB}
void main(){ vP = position.xy; vB = aBlob; vec4 wp = instanceMatrix*vec4(position.x, 0., position.y, 1.); vFogA = fogAt(wp.xyz); vec4 mv = viewMatrix*wp; vZ = -mv.z; gl_Position = projectionMatrix*mv; }`;
const BLOB_FRAG = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 oColor;
in vec2 vP; in float vZ; flat in vec4 vB; in float vFogA;
${FRAG_LIB}
void main(){
  float dz = sceneDist(gl_FragCoord.xy/uRes) - vZ; if(dz < -.3 - vZ*.004 || dz > .9 + vZ*.01) discard; // lies on the ground, not on whoever stands in front of it
  float r = length(vP), w = fwidth(r); float disc = smoothstep(.72, .30, r)*vB.y;
  float ring = smoothstep(w*1.5, 0., abs(r - .84) - .045)*vB.z; float a = max(disc*.55 + tone(disc*.9)*.25, ring*.85); a *= 1. - vFogA; if(a < .01) discard;
  oColor = vec4(mix(uInkCol, vec3(1.), ring*.9)*a, a);
}`;

/** Soft blobs straight below cats in the air: judging a landing by sunlight alone is not fair on anybody. */
export class LandingMarks {
  private mesh: THREE.InstancedMesh; private info: THREE.InstancedBufferAttribute; private n: number; private m = new THREE.Matrix4(); private on: Float32Array; private gfx: GfxRenderer;
  constructor(gfx: GfxRenderer, n: number) {
    this.gfx = gfx; this.n = n; const g = new THREE.PlaneGeometry(2, 2); this.info = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aBlob', this.info); this.on = new Float32Array(n);
    this.mesh = new THREE.InstancedMesh(g, overlayMaterial('landing marks', BLOB_VERT, BLOB_FRAG, sharedUniforms()), n); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; gfx.overlay.add(this.mesh);
  }
  /** `air`: the cat is off the ground; `local`: draw the sharper ring as well. */
  set(i: number, pos: THREE.Vector3, up: THREE.Vector3, air: boolean, local: boolean, world: World, dt: number): void {
    const A = this.info.array as Float32Array, o = i * 4; let hit = false; if (air || this.on[i] > 0.01) { a.copy(pos).addScaledVector(up, 0.8); b.copy(up).negate(); hit = world.ray(a, b, 46, h) && !['kill', 'water'].includes(h.surf.type); }
    const high = hit ? h.t - 0.8 : 0; this.on[i] += ((air && hit && high > 0.35 ? 1 : 0) - this.on[i]) * damp(14, dt); if (!hit || this.on[i] < 0.01) { A[o + 1] = A[o + 2] = 0; this.m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, this.m); return; }
    const R = 0.85 + Math.min(1.1, high * 0.05), fade = clamp01(1.15 - high / 40); q.setFromUnitVectors(UP, h.n); this.m.compose(a.copy(h.p).addScaledVector(h.n, 0.05), q, b.setScalar(R)); this.mesh.setMatrixAt(i, this.m);
    A[o] = R; A[o + 1] = this.on[i] * fade; A[o + 2] = local ? this.on[i] * clamp01((high - 1.2) / 2) : 0; A[o + 3] = high;
  }
  set visible(on: boolean) { this.mesh.visible = on; }
  commit(): void { this.info.needsUpdate = true; this.mesh.instanceMatrix.needsUpdate = true; void this.n; }
  dispose(): void { this.gfx.overlay.remove(this.mesh); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}

// ----------------------------------------------------------------------------------------------- ledge ring

const RING_FRAG = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 oColor;
in vec2 vP; in float vZ; flat in vec4 vB; in float vFogA;
${FRAG_LIB}
uniform float uK, uWin, uAlpha; // shrinks from 1 to 0; now is the time
void main(){
  float r = length(vP), w = fwidth(r)*1.2; float goal = .30, now = goal + uK*.62, th = .05 + .03*uWin; float target = smoothstep(w, 0., abs(r - goal) - .03), moving = smoothstep(w, 0., abs(r - now) - th*.6), edge = smoothstep(w, 0., abs(r - now) - th*.6 - .03);
  vec3 col = mix(vec3(1.,.95,.8), vec3(1.,.82,.2), uWin); float a = max(target*.6, edge)*uAlpha; vec3 k = mix(uInkCol, col, max(moving, target*(1. - edge))); if(a < .01) discard; oColor = vec4(k*a*(1. + uWin*.6), a);
}`;

/** The closing circle at a ledge a cat is about to grab. One per local player, seen by everyone: harmless. */
export class LedgeRing {
  private mesh: THREE.InstancedMesh; private mat: THREE.ShaderMaterial; private t = 9; private eta = 1; private hit = 0; private gfx: GfxRenderer; private at = new THREE.Vector3();
  constructor(gfx: GfxRenderer) {
    this.gfx = gfx; const g = new THREE.PlaneGeometry(2, 2); g.setAttribute('aBlob', new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
    this.mat = overlayMaterial('ledge ring', BLOB_VERT.replace('vec4(position.x, 0., position.y, 1.)', 'vec4(position.xy, 0., 1.)'), RING_FRAG, { ...sharedUniforms(), uK: { value: 1 }, uWin: { value: 0 }, uAlpha: { value: 0 } });
    this.mesh = new THREE.InstancedMesh(g, this.mat, 1); this.mesh.frustumCulled = false; this.mesh.visible = false; gfx.overlay.add(this.mesh);
  }
  show(pos: THREE.Vector3, eta: number): void { this.at.copy(pos); this.eta = Math.max(0.12, eta); this.t = 0; this.hit = 0; }
  /** The paws are on the ledge. `perfect`: pop. */
  grab(perfect: boolean): void { this.hit = perfect ? 1 : -1; this.t = Math.max(this.t, this.eta); }
  update(dt: number, camera: THREE.Camera): void {
    this.t += dt; const over = this.t - this.eta, on = this.t < this.eta + 0.24 && this.hit >= 0; this.mesh.visible = on; if (!on) return; const U = this.mat.uniforms;
    U.uK.value = clamp01(1 - this.t / this.eta); U.uWin.value = over > -0.12 ? 1 : 0; U.uAlpha.value = clamp01(this.t / 0.08) * clamp01(1 - Math.max(0, over) / 0.24) * 0.95;
    const s = (1.55 + (this.hit > 0 ? Math.max(0, over) * 4 : 0)) * Math.min(1.6, camera.position.distanceTo(this.at) / 9); this.mesh.setMatrixAt(0, M.compose(a.copy(this.at).lerp(camera.position, 0.06), camera.quaternion, b.setScalar(s))); this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose(): void { this.gfx.overlay.remove(this.mesh); this.mesh.geometry.dispose(); this.mat.dispose(); this.mesh.dispose(); }
}
const M = new THREE.Matrix4();
