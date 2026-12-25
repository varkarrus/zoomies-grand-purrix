// Musical boxes, the part one can see: a cardboard box that hangs over whoever is last and comes lower and lower, and the cats who have got one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp01, damp, lerp, smooth } from '../core/math.ts';
import type { FxSystem } from '../gfx/fx.ts';
import { createToonMaterial, SHADOW_LAYER } from '../gfx/toon.ts';
import type { RaceSim } from '../sim/race.ts';
import type { RacerView } from './racer.ts';
import type { Sound } from './sound.ts';

/** Half the width, half the length, height of the walls, thickness. Open at the top, standing on y = 0. */
const W = 0.92, L = 1.12, H = 1.0, T = 0.07;
/** It appears this many seconds before it lands. */
const NOTICE = 14;
/** Falls, stands there upside down while somebody turns round inside, then turns over. */
const FALL = 0.22, RATTLE = 0.62, FLIP = 0.34;

const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), LONG = new THREE.Vector3(0, 0, 1);
const OVER = new THREE.Quaternion().setFromAxisAngle(LONG, Math.PI);

function shape(): THREE.BufferGeometry {
  const list: THREE.BufferGeometry[] = [], slab = (sx: number, sy: number, sz: number, place: (m: THREE.Matrix4) => void): void => { const g = new THREE.BoxGeometry(sx, sy, sz).toNonIndexed(), m = new THREE.Matrix4(); place(m); g.applyMatrix4(m); list.push(g); };
  const at = (x: number, y: number, z: number, rx = 0, rz = 0) => (m: THREE.Matrix4): void => { m.makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, y, z); };
  slab(W * 2, T, L * 2, at(0, T / 2, 0));
  slab(T, H, L * 2, at(W, H / 2, 0, 0, -0.035)); slab(T, H, L * 2, at(-W, H / 2, 0, 0, 0.05)); slab(W * 2, H, T, at(0, H / 2, L, 0.03)); slab(W * 2, H, T, at(0, H / 2, -L, -0.05));
  // flaps, no two at the same angle: nothing in a cat's world is square
  const flap = (x: number, z: number, len: number, drop: number): void => {
    const side = x !== 0, s = Math.sign(side ? x : z), dy = Math.sin(drop) * len * 0.5, out = Math.cos(drop) * len * 0.5;
    if (side) slab(len, T * 0.7, L * 1.94, at(x + s * out, H - dy, 0, 0, -s * drop)); else slab(W * 1.9, T * 0.7, len, at(0, H - dy, z + s * out, s * drop));
  };
  flap(W, 0, 0.62, 0.72); flap(-W, 0, 0.62, 0.36); flap(0, L, 0.5, 0.95); flap(0, -L, 0.5, 0.52);
  const g = mergeGeometries(list); for (const x of list) x.dispose(); return g;
}

const PAINT = /* glsl */ `
  vec3 an = abs(vObjN); albedo *= .93 + .14*noise3(vObj*vec3(2.1,7.,2.1)); // fibres
  float edge = max(abs(vObj.x) - ${W.toFixed(2)}, abs(vObj.z) - ${L.toFixed(2)});
  if(an.y > .5 && abs(vObj.x) < .13) albedo = mix(albedo, vec3(.86,.70,.42), .8); // tape
  if(an.x > .8 && vObj.y < .93){ // this way up
    vec2 p = vec2(abs(vObj.z) - .34, vObj.y - .50); float shaft = max(abs(p.x) - .055, abs(p.y + .08) - .17), head = max(abs(p.x) + (p.y - .24)*.9, .06 - p.y); float bar = max(abs(vObj.z) - .56, abs(vObj.y - .20) - .022);
    if(min(min(shaft, head), bar) < 0.) albedo = vec3(.36,.20,.13);
  }
  if(an.z > .8 && vObj.y < .93){ // property of a cat
    vec2 p = vec2(vObj.x, vObj.y - .42); float paw = length(p*vec2(1.,1.25)) - .17; for(int i = 0; i < 4; i++){ float a = -.95 + float(i)*.633; paw = min(paw, length(p - vec2(sin(a), cos(a))*.31) - .075); } if(paw < 0.) albedo = vec3(.36,.20,.13);
  }
  if(edge < -.03 && vObj.y < .95 && vObj.y > .05) albedo *= .74; // inside it is always a little darker`;

interface Seat { mesh: THREE.Mesh; cat: number; t: number; from: THREE.Vector3; tilt: THREE.Quaternion; k: number; stage: number }

export class BoxView {
  private root = new THREE.Group(); private geo = shape(); private mat = createToonMaterial({ name: 'cardboard box', color: '#cf9f66', id: 0.37, rim: 0.35, surfaceHook: PAINT });
  private hang: THREE.Mesh; private off = new THREE.Vector3(); private over = -1; private size = 0; private t = 0; private tick = 0; private seats = new Map<number, Seat>(); private fx: FxSystem; private audio: Sound; private mute: boolean;

  constructor(o: { parent: THREE.Object3D; fx: FxSystem; audio: Sound; mute?: boolean }) {
    this.fx = o.fx; this.audio = o.audio; this.mute = o.mute ?? false; this.hang = this.make(); this.hang.visible = false; o.parent.add(this.root);
  }
  private make(): THREE.Mesh { const m = new THREE.Mesh(this.geo, this.mat); m.renderOrder = 95 /* after the silhouettes of hidden.ts: a cat in a box is not lost */; m.layers.enable(SHADOW_LAYER); this.root.add(m); return m; }
  private sound(name: Parameters<Sound['sfx']>[0], cat: RacerView, vol: number, rate = 1): void { if (!this.mute) this.audio.sfx(name, cat.local ? { vol, rate } : { pos: cat.pos, vol, rate }); }

  update(dt: number, race: RaceSim, racers: readonly RacerView[]): void {
    const M = race.musical; if (!M) return; this.t += dt;
    const next = M.at - race.time, on = race.time > 0.5 && M.left > 1 && next < NOTICE, who = racers[M.over], B = this.hang;
    for (let i = 0; i < racers.length; i++) if (racers[i].cat.retired) this.sit(racers[i], this.seats.get(i) ?? this.seat(racers[i]), dt);
    this.size += ((on ? 1 : 0) - this.size) * damp(on ? 7 : 30, dt); B.visible = on && this.size > 0.02; if (!on) { this.over = -1; this.size = 0; return; }
    const up = who.cat.up, k = this.fit(who), high = lerp(2.5, 8.6, smooth(clamp01((next - 0.3) / 4.5))) + 0.14 * Math.sin(this.t * 2.6); v.copy(who.pos).addScaledVector(up, high); // high enough at first that nobody has to look round it
    if (this.over !== M.over) { if (this.over >= 0) this.off.copy(B.position).sub(v); else this.off.copy(up).multiplyScalar(4); if (who.local && this.over >= 0) this.sound('whoosh', who, 0.5, 0.8); this.over = M.over; }
    this.off.multiplyScalar(1 - damp(5.5, dt)); B.position.copy(v).add(this.off); q.setFromUnitVectors(UP, up); r.setFromAxisAngle(UP, 0.35 * Math.sin(this.t * 0.9)); w.set(Math.sin(this.t * 2.1), 0, Math.cos(this.t * 1.7)).normalize();
    B.quaternion.copy(who.visual.root.quaternion).multiply(r).multiply(OVER).multiply(q.setFromAxisAngle(w, 0.09)); B.scale.setScalar(k * this.size);
    const n = Math.ceil(next); if (n !== this.tick) { this.tick = n; if (n <= 3 && n > 0 && who.local) this.sound('count', who, 0.7, 1.25); }
  }

  /** A box is always a little too small. That is the point of it. */
  private fit(x: RacerView): number { const l = x.cat.def.look; return 0.62 + 0.36 * l.size * (0.7 + 0.3 * l.chonk); }

  private seat(x: RacerView): Seat {
    const mesh = this.make(), hung = this.hang.visible && this.over === x.cat.index, s: Seat = { mesh, cat: x.cat.index, t: 0, from: hung ? this.hang.position.clone() : x.pos.clone().addScaledVector(x.cat.up, 3), tilt: hung ? this.hang.quaternion.clone() : x.visual.root.quaternion.clone().multiply(OVER), k: this.fit(x), stage: 0 };
    this.seats.set(s.cat, s); this.sound('whoosh', x, 0.6, 1.2); return s;
  }

  private sit(x: RacerView, s: Seat, dt: number): void {
    s.t += dt; const B = s.mesh, up = x.cat.up, k = s.k, Q = x.visual.root.quaternion; B.scale.setScalar(k);
    if (s.t < FALL) { const u = (s.t / FALL) ** 2; v.copy(x.pos).addScaledVector(up, H * k); B.position.lerpVectors(s.from, v, u); q.copy(Q).multiply(OVER); B.quaternion.slerpQuaternions(s.tilt, q, u); x.visual.root.visible = s.t < FALL * 0.8; return; }
    if (s.stage === 0) { s.stage = 1; this.sound('boxOn', x, 1); this.sound('landHeavy', x, 0.7, 1.3); this.fx.burst('cardboard', x.pos, { up, count: 0.7 }); this.fx.burst('landing', x.pos, { up, scale: 0.8 }); }
    const t = s.t - FALL;
    if (t < RATTLE) { // somebody is making themselves comfortable
      const die = 1 - t / RATTLE, a = Math.sin(t * 46) * 0.10 * die, hop = Math.abs(Math.sin(t * 15)) * 0.12 * die; x.visual.root.visible = false;
      B.quaternion.copy(Q).multiply(q.setFromAxisAngle(LONG, a)).multiply(OVER); B.position.copy(x.pos).addScaledVector(up, H * k + hop); return;
    }
    const f = (t - RATTLE) / FLIP;
    if (f < 1) { // and over it goes
      const e = smooth(f), a = Math.PI * (1 - e), mid = H * 0.5 * k; x.visual.root.visible = f > 0.45; B.quaternion.copy(Q).multiply(q.setFromAxisAngle(LONG, a));
      B.position.copy(x.pos).addScaledVector(up, mid + Math.sin(Math.PI * f) * 1.5).add(v.set(0, -mid, 0).applyQuaternion(B.quaternion)); return;
    }
    if (s.stage === 1) { s.stage = 2; x.visual.root.visible = true; this.fx.burst('purrfect', x.visual.headWorld, { up, count: 0.6 }); this.fx.burst('dust', x.pos, { up, color: '#d8b48a' }); this.sound('land', x, 0.8, 0.8); if (!this.mute) this.audio.voice(x.cat.def.voice, 'happy', x.local ? { vol: 0.9 } : { pos: x.pos, vol: 0.9 }); }
    const j = t - RATTLE - FLIP, b = 1 + 0.16 * Math.exp(-j * 7) * Math.cos(j * 24); B.position.copy(x.pos).addScaledVector(up, 0.01); B.quaternion.copy(Q); B.scale.set(k / Math.sqrt(b), k * b, k / Math.sqrt(b));
  }

  /** Nobody has a box yet (the race is shown again). */
  rewind(racers: readonly RacerView[]): void { for (const s of this.seats.values()) s.mesh.removeFromParent(); this.seats.clear(); this.over = -1; this.size = 0; this.hang.visible = false; for (const x of racers) x.visual.root.visible = true; }

  dispose(): void { this.root.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
