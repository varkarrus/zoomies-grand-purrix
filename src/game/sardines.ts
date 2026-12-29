// The golden sardines. One tin waits on every side route of every track: whoever finds them all has seen all there is to see.
// Finding one counts for good, in any mode. They are no part of the race itself, so they change nothing for anybody.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp01, smooth } from '../core/math.ts';
import type { StyleSpec, TrackData } from '../core/types.ts';
import type { FxSystem } from '../gfx/fx.ts';
import { createToonMaterial, madeFor, SHADOW_LAYER } from '../gfx/toon.ts';
import { caught, hidingPlaces, type HidingPlace } from './hiding.ts';

const a = new THREE.Vector3(), b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), tip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.55);

/** A tin, opened by somebody in a hurry: gold, a red paper band, three tails looking out. */
function tinShape(): THREE.BufferGeometry {
  const list: THREE.BufferGeometry[] = [], add = (g: THREE.BufferGeometry, color: string, id: number, m?: THREE.Matrix4): void => {
    if (m) g.applyMatrix4(m); if (g.index) { const t = g.toNonIndexed(); g.dispose(); g = t; } const n = g.attributes.position.count, k = new THREE.Color(color), col = new Float32Array(n * 3), ids = new Float32Array(n).fill(id);
    for (let i = 0; i < n; i++) k.toArray(col, i * 3); g.setAttribute('aColor', new THREE.BufferAttribute(col, 3)); g.setAttribute('aId', new THREE.BufferAttribute(ids, 1)); for (const x of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aColor', 'aId'].includes(x)) g.deleteAttribute(x); list.push(g);
  }, at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
  const oval = (w: number, d: number, r: number): THREE.Shape => { const s = new THREE.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false); return s; };
  const slab = (w: number, d: number, r: number, y0: number, y1: number, bevel = 0): THREE.BufferGeometry => { const g = new THREE.ExtrudeGeometry(oval(w - bevel * 2, d - bevel * 2, r - bevel), { depth: y1 - y0 - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 7 }); g.rotateX(-Math.PI / 2); g.translate(0, y0 + bevel, 0); return g; };
  add(slab(1.7, 1.12, 0.36, -0.26, 0.2, 0.04), '#ffc021', 0.12); add(slab(1.74, 1.16, 0.38, -0.15, 0.08), '#f0384f', 0.3); add(slab(1.76, 1.18, 0.39, -0.055, -0.015), '#fff2d8', 0.42);
  add(slab(1.78, 1.2, 0.4, 0.17, 0.25, 0.03), '#ffd964', 0.55); add(slab(1.5, 0.92, 0.28, 0.24, 0.262), '#6b3c12', 0.7);
  for (let i = 0; i < 3; i++) { // three tails, side by side
    const z = (i - 1) * 0.28, body = new THREE.CapsuleGeometry(0.14, 0.8, 5, 12); body.scale(1, 1, 0.92); add(body, i === 1 ? '#ffd35c' : '#ffe49a', 0.82 + i * 0.05, at(-0.12, 0.27, z, 0, 0, Math.PI / 2));
    const tail = new THREE.Shape(); tail.moveTo(0, -0.05); tail.quadraticCurveTo(0.12, -0.08, 0.34, -0.26); tail.quadraticCurveTo(0.24, 0, 0.36, 0.24); tail.quadraticCurveTo(0.12, 0.08, 0, 0.05); const g = new THREE.ExtrudeGeometry(tail, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -0.025);
    add(g, '#ffb02e', 0.84 + i * 0.05, at(0.38, 0.32 + (i === 1 ? 0.05 : 0), z, i * 0.5 - 0.5, 0, 0.62 + i * 0.12));
  }
  // the lid, rolled up round its key
  const lid: THREE.Vector3[] = []; for (let i = 0; i <= 26; i++) { const k = i / 26, w = -Math.PI * 0.5 + k * Math.PI * 2.9, r = 0.25 - k * 0.13; lid.push(new THREE.Vector3(-0.78 + Math.cos(w) * r * -1, 0.5 + Math.sin(w) * r, 0)); }
  const roll = new THREE.BufferGeometry(), P: number[] = [], I: number[] = []; for (const p of lid) P.push(p.x, p.y, -0.46, p.x, p.y, 0.46); for (let i = 0; i < 26; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  roll.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); roll.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); roll.setIndex(I); { const t = roll.toNonIndexed(); t.computeVertexNormals(); add(t, '#ffcf45', 0.63); roll.dispose(); }
  add(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 7), '#e09a1c', 0.2, at(-0.78, 0.5, 0, Math.PI / 2)); add(new THREE.TorusGeometry(0.13, 0.035, 6, 14), '#e09a1c', 0.24, at(-0.78, 0.5, 0.72, 0, Math.PI / 2));
  const g = mergeGeometries(list); for (const x of list) x.dispose(); g.translate(0, -0.1, 0); return g;
}

let hat: THREE.BufferGeometry | null = null; const hats = new Map<boolean, THREE.Material>(); // one for the animated look and one for all others
/** An empty tin to put on somebody's head, on a track with this style. */
export function tinHat(style: StyleSpec): THREE.Mesh { hat ??= tinShape(); const cel = !!style.cel; let mat = hats.get(cel); if (!mat) hats.set(cel, mat = madeFor(style, () => createToonMaterial({ name: 'sardine', color: '#ffffff', tint: true, ids: true, spec: 1, rim: 0.7, uniforms: { uGone: { value: 0 } }, fragmentPars: 'uniform float uGone;', surfaceHook: SURFACE }))); const m = new THREE.Mesh(hat, mat); m.layers.enable(SHADOW_LAYER); return m; }

interface Tin { place: HidingPlace; mesh: THREE.Mesh; twinkle: number; old: boolean; gone: number; /** The cat it leaps at. */ to: THREE.Vector3 | null }

export class Sardines {
  readonly tins: Tin[]; private last: (THREE.Vector3 | undefined)[] = []; private fx: FxSystem; private geo = tinShape(); private t = 0;
  // the same shader twice: shining for those still to be found, a pale memory for the others
  private gold = createToonMaterial({ name: 'sardine', color: '#ffffff', tint: true, ids: true, spec: 1, rim: 0.7, uniforms: { uGone: { value: 0 } }, fragmentPars: 'uniform float uGone;', surfaceHook: SURFACE });
  private tin = createToonMaterial({ name: 'sardine', color: '#ffffff', tint: true, ids: true, spec: 1, rim: 0.7, uniforms: { uGone: { value: 1 } }, fragmentPars: 'uniform float uGone;', surfaceHook: SURFACE });

  /** `found`: the names of the routes whose tin has been taken before. */
  constructor(track: TrackData, found: readonly string[], fx: FxSystem, parent: THREE.Object3D) {
    this.fx = fx;
    this.tins = hidingPlaces(track).map((place) => { const old = found.includes(place.id), mesh = new THREE.Mesh(this.geo, old ? this.tin : this.gold); mesh.name = `sardine ${place.id}`; mesh.layers.enable(SHADOW_LAYER); mesh.position.copy(place.pos); parent.add(mesh); return { place, mesh, twinkle: 0, old, gone: -1, to: null }; });
  }
  get total(): number { return this.tins.length; }

  /** Has this cat (number `who`, on way number `way`) come past one of them since it was last asked? Returns the name of its route, once. `finalT` = seconds into the final lap, or -1. */
  touch(who: number, way: number, cat: THREE.Vector3, up: THREE.Vector3, finalT: number): { id: string; fresh: boolean; pos: THREE.Vector3 } | null {
    a.copy(cat).addScaledVector(up, 0.9); const before = (this.last[who] ??= a.clone()); b.copy(before); before.copy(a);
    for (const s of this.tins) if (s.gone < 0 && open(s, finalT) && caught(s.place, way, b, a)) { s.gone = 0; s.to = cat; const fresh = !s.old; s.old = true; return { id: s.place.id, fresh, pos: s.mesh.position }; }
    return null;
  }

  update(dt: number, finalT: number, eyes: readonly THREE.Vector3[]): void {
    this.t += dt;
    this.tins.forEach((s, i) => {
      const { mesh, place } = s, there = open(s, finalT); if (s.gone >= 0) s.gone += dt; const k = s.gone < 0 ? 1 : 1 - smooth(clamp01(s.gone / 0.45)); let near = Infinity; for (const e of eyes) near = Math.min(near, e.distanceTo(place.pos)); mesh.visible = there && k > 0.01 && near < 170;
      if (mesh.visible) { q.setFromUnitVectors(UP, place.up); mesh.quaternion.copy(q).multiply(q.setFromAxisAngle(UP, this.t * 1.9 + i * 1.7 + (s.gone > 0 ? s.gone * 22 : 0))).multiply(tip); mesh.position.copy(place.pos).addScaledVector(place.up, Math.sin(this.t * 2.6 + i) * 0.16); if (s.to) mesh.position.lerp(a.copy(s.to).addScaledVector(place.up, 1.2 + s.gone * 5), smooth(clamp01(s.gone / 0.2))) /* a tin that is found comes along */; mesh.scale.setScalar((s.old && s.gone < 0 ? 1.1 : 1.6) * k); }
      if (mesh.visible && !s.old && near < 90 && (s.twinkle -= dt) < 0) { s.twinkle = 0.7; this.fx.burst('stars', mesh.position, { up: place.up, count: 0.3, scale: 0.6 }); }
    });
  }
  dispose(): void { for (const s of this.tins) s.mesh.removeFromParent(); this.geo.dispose(); this.gold.dispose(); this.tin.dispose(); }
}
const SURFACE = /* glsl */ `
  float grey = dot(albedo, vec3(.3,.55,.15)); albedo = mix(albedo, mix(vec3(grey), vec3(.52,.62,.78), .55)*1.05, uGone);
  float flash = pow(abs(dot(N, V)), 18.); emissive = mix(albedo*.34 + vec3(1.,.8,.4)*flash*.35, albedo*.10, uGone); if(uGone > .5) alpha = .62;`;
/** Some ways only exist in the last lap, others only before it. */
const open = (s: Tin, finalT: number): boolean => (s.place.when === 'final' ? finalT >= (s.place.settle ?? 0) : s.place.when === 'early' ? finalT < 0 : true);
