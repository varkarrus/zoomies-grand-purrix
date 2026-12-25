// Time trial ghosts: twenty snapshots a second, eighteen bytes each, played back through the ordinary cat animation.
import * as THREE from 'three';
import { catById } from '../cats/roster.ts';
import { CatVisual } from '../cats/visual.ts';
import type { CatAnimInput, CatState, CatStatus, StunKind } from '../core/types.ts';
import { clamp, clamp01 } from '../core/math.ts';
import type { Cat } from '../sim/cat.ts';

const RATE = 20, BYTES = 18, VERSION = 1, MAX = 20 * 60 * 5;
const STATES: CatState[] = ['ground', 'air', 'wallrun', 'climb', 'mantle', 'rail', 'stun', 'ride', 'launch', 'respawn'];
const STUNS: StunKind[] = ['spin', 'launch', 'squash', 'tangle', 'pounce', 'splat', 'bonk'];

export class GhostRecorder {
  private buf = new DataView(new ArrayBuffer(MAX * BYTES)); private n = 0; private cat: Cat;
  constructor(cat: Cat) { this.cat = cat; }
  get count(): number { return this.n; }
  get data(): DataView { return this.buf; }

  /** Call after every simulation step with the race clock; takes a picture when one is due. */
  sample(t: number): void {
    if (t < this.n / RATE || this.n >= MAX) return; const c = this.cat, B = this.buf, o = this.n++ * BYTES, p = c.visPos, q = c.visQ;
    B.setInt16(o, clamp(p.x * 24, -32767, 32767)); B.setInt16(o + 2, clamp(p.y * 24, -32767, 32767)); B.setInt16(o + 4, clamp(p.z * 24, -32767, 32767));
    B.setInt8(o + 6, q.x * 127); B.setInt8(o + 7, q.y * 127); B.setInt8(o + 8, q.z * 127); B.setInt8(o + 9, q.w * 127);
    B.setUint8(o + 10, STATES.indexOf(c.state)); B.setUint8(o + 11, clamp(c.speed01 * 100, 0, 255)); B.setInt8(o + 12, clamp(c.steer, -1, 1) * 127);
    B.setUint8(o + 13, (c.drift + 1) | (c.tier << 2) | ((c.wallSide + 1) << 4)); B.setUint8(o + 14, (c.gliding ? 1 : 0) | (c.braking ? 2 : 0) | (c.mantlePerfect ? 4 : 0) | (c.boostT > 0 ? 8 : 0) | (c.zoomT > 0 ? 16 : 0) | (STUNS.indexOf(c.stunKind) << 5));
    const x = c.state === 'mantle' ? c.mantleT / c.mantleDur : c.state === 'stun' ? 1 - c.stunT / c.stunDur : c.trick; B.setUint8(o + 15, clamp01(x) * 255); B.setInt8(o + 16, clamp(c.state === 'climb' ? c.climbV : c.vel.dot(c.up), -63, 63) * 2); B.setUint8(o + 17, c.trickId);
  }

  encode(time: number): string {
    const bytes = new Uint8Array(this.buf.buffer, 0, this.n * BYTES); let s = ''; for (let i = 0; i < bytes.length; i += 8190) s += btoa(String.fromCharCode(...bytes.subarray(i, i + 8190)));
    return `${VERSION}|${this.cat.def.id}|${time.toFixed(3)}|${s}`;
  }
}

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();

/** A translucent memory of a better day. */
export class Ghost {
  readonly catId: string; readonly time: number; readonly pos = new THREE.Vector3(); readonly quat = new THREE.Quaternion(); readonly visual: CatVisual;
  private B: DataView; private size: number; private live: GhostRecorder | null = null; private t = 0; private get n(): number { return this.live?.count ?? this.size; }
  private anim: CatAnimInput = { state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0, mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'smug' };
  private status: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0.62 };

  private constructor(catId: string, time: number, bytes: Uint8Array, scene: THREE.Object3D) { this.catId = catId; this.time = time; this.B = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); this.size = Math.floor(bytes.byteLength / BYTES); this.visual = new CatVisual(catById(catId), { lod: 0 }); this.visual.root.name = 'ghost'; scene.add(this.visual.root); }

  /** Follows a recording that is still being made. */
  static live(rec: GhostRecorder, catId: string, time: number, scene: THREE.Object3D): Ghost { const g = new Ghost(catId, time, new Uint8Array(rec.data.buffer), scene); g.live = rec; return g; }
  /** Null when there is nothing usable in the string. */
  static load(s: string | null, scene: THREE.Object3D): Ghost | null {
    if (!s) return null;
    try {
      const [ver, cat, time, data] = s.split('|'); if (Number(ver) !== VERSION || !data) return null;
      const raw = atob(data), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); if (bytes.length < BYTES * 4) return null;
      return new Ghost(cat, Number(time), bytes, scene);
    } catch { return null; }
  }

  /** When the recording stops. */
  get end(): number { return (this.n - 1) / RATE; }
  /** Shows the ghost as it was at race time `t`. */
  update(t: number, dt: number): void {
    const x = clamp(t * RATE, 0, this.n - 1), i = Math.max(0, Math.min(this.n - 2, Math.floor(x))), f = x - i, B = this.B, o = i * BYTES, p = o + BYTES, A = this.anim, old = A.state;
    const P = (k: number): number => { const u = B.getInt16(o + k) / 24, v = B.getInt16(p + k) / 24; return Math.abs(v - u) > 9 ? v : u + (v - u) * f; }; this.pos.set(P(0), P(2), P(4));
    qa.set(B.getInt8(o + 6), B.getInt8(o + 7), B.getInt8(o + 8), B.getInt8(o + 9)).normalize(); qb.set(B.getInt8(p + 6), B.getInt8(p + 7), B.getInt8(p + 8), B.getInt8(p + 9)).normalize(); this.quat.copy(qa).slerp(qb, f);
    A.state = STATES[B.getUint8(o + 10)] ?? 'ground'; A.stateTime = A.state === old ? A.stateTime + dt : 0; A.speed01 = B.getUint8(o + 11) / 100; A.speed = A.speed01 * 30; A.steer = B.getInt8(o + 12) / 127; const d = B.getUint8(o + 13), g = B.getUint8(o + 14);
    A.drift = (d & 3) - 1; A.driftTier = (d >> 2) & 3; A.wallSide = ((d >> 4) & 3) - 1; A.glide = (g & 1) > 0; A.braking = (g & 2) > 0; A.mantlePerfect = (g & 4) > 0; A.boost = g & 8 ? 1 : 0; A.zoomies = g & 16 ? 1 : 0; A.stunKind = STUNS[g >> 5] ?? 'spin';
    const k = B.getUint8(o + 15) / 255, v = B.getInt8(o + 16) / 2; A.mantle = A.state === 'mantle' ? k : 0; A.stun = A.state === 'stun' ? Math.max(0.001, k) : 0; A.trick = A.state === 'air' || A.state === 'rail' ? k : 0; A.trickId = B.getUint8(o + 17); A.vUp = v; A.climbSpeed = v; A.airTime = A.state === 'air' ? A.stateTime : 0;
    this.visual.root.position.copy(this.pos); this.visual.root.quaternion.copy(this.quat); this.t += dt; this.visual.update(dt, A, this.status);
  }
  /** Out of the way when it runs right through the player's eyes. */
  fade(near: number, solid = 0.38): void { this.status.ghost = clamp01(1 - solid * clamp01((near - 1.5) / 3)); }
  dispose(): void { this.visual.dispose(); }
}
