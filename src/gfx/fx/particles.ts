// The particle store. A particle is a record written once at birth and sent to the graphics card once, as a piece of a texture;
// the vertex shader works out where it is at any age. All that is left to do for every view is a list of who is there. Records
// belong to groups (one layer of a burst, or a few sparks of an emitter): groups are what gets culled, sorted back to front
// for each camera, and carried along by a moving cat.
import * as THREE from 'three';
import { Rng } from '../../core/rng.ts';
import type { Hex } from '../../core/types.ts';
import { FACE, M, overlayMaterial, PARTICLE_FRAG, PARTICLE_VERT, ROW, sharedUniforms } from './shader.ts';
import { SPRITE } from './sprites.ts';
import type { SpriteName } from './sprites.ts';

type Range = readonly [number, number];
export type ColorPair = readonly [main: Hex, second: Hex];

/** One ingredient of an effect. Lengths in world units, times in seconds, angles in radians, at scale 1. */
export interface Layer {
  /** Particles per burst, or per second for an emitter. */
  n: number;
  sprite: SpriteName | readonly SpriteName[];
  face?: keyof typeof FACE; // default cam
  life: Range;
  size: Range; // diameter (thickness for streaks)
  grow?: number; // final size / first size
  linear?: boolean; // gets there at a steady speed
  aspect?: number; // height / width; seconds of trail for streaks; negative with `fly` = tip first
  pop?: number; // seconds of springy pop-in
  exit?: 'shrink' | 'erode' | 'dots' | 'fade';
  out?: number; // part of the life spent leaving
  delay?: number | Range; // a single number = particle i starts i * delay later
  // ---- where and whereto
  /** fan = evenly spread to both sides of the aim; wings = left, right, left... of dir like the bow wave of a boat, which keeps the middle of the picture free. Default still. */
  shape?: 'cone' | 'fan' | 'wings' | 'ring' | 'ball' | 'dome' | 'still';
  axis?: 'up' | 'dir'; // what rings circle around, what flat things lie on, where gravity comes from. Default up
  view?: boolean; // laid out in the plane of the screen, facing the player
  aim?: Range; // direction of a cone or fan = dir * aim[0] + up * aim[1]; wings add one unit sideways
  spread?: number; // its half angle
  gap?: number; // fans: the half angle in the middle that stays free, because that is where the road ahead is. The left half is mirrored: wings
  lift?: number; // rings: how far the speed is tilted out of their plane
  r?: Range; // starting distance
  lane?: number; // starts anywhere on a line of this half length across dir (waterfalls)
  jitter?: number; // starting position noise
  y?: number; // starting height
  v?: Range; // speed
  rise?: Range; // extra speed along up
  inherit?: number; // share of the emitter's / cat's own speed (world-space layers)
  gravity?: number; drag?: number; swirl?: number; flutter?: number;
  bounce?: boolean; // lands on the plane through the burst position
  // ---- look
  rot?: Range; spin?: Range; flip?: boolean;
  along?: boolean; // flat things: the top of the drawing points along dir
  col: readonly ColorPair[];
  tint?: 'main' | 'second' | 'both' | 'pale'; // which colour a custom colour replaces
  only?: 'plain' | 'tinted'; // left out with (without) a custom colour: a blue boost has no green leaves
  vary?: number; // brightness variation of the main colour
  lit?: boolean; bright?: boolean; // painted colours in the light of the world; bright ones are never dark, not even at night
  glow?: number; alpha?: number;
  ink?: 0 | 1 | 2 | 3;
  add?: boolean; ball?: boolean; glassy?: boolean; pivot?: boolean; twinkle?: boolean; frames?: 3 | 4;
  /** For hiding purposes only: pretends to be this much nearer, so that a flash is not cut by the cat or the floor; negative = a backdrop behind the cat. Default 1.8 for `view` layers. */
  front?: number;
  /** Drawing order only: painted over soft stuff that floats up to this much nearer to the camera. For everything that carries a message, such as the colour of a drift. */
  over?: number;
  /** Sticks to the thing the burst follows (or to its emitter) instead of staying behind in the world. */
  stick?: boolean;
  /** Emitters only: born with the emitter and lives as long as it does; `n` is then a plain count. */
  forever?: boolean;
}

/** Is this layer part of the effect when it is given a colour of its own (or not)? */
export const wanted = (l: Layer, tinted: boolean): boolean => !l.only || (l.only === 'tinted') === tinted;

/** The situation an effect is born into. */
export class Birth {
  readonly pos = new THREE.Vector3(); readonly dir = new THREE.Vector3(); readonly up = new THREE.Vector3(0, 1, 0); readonly vel = new THREE.Vector3();
  follow: THREE.Vector3 | null = null; only: THREE.Camera | null = null;
  color = -1; scale = 1; speed = 1; back = 0; // back = how long ago (sub-frame emission)
}

export const STRIDE = 32;
const RING = 3072, PINNED = 1536, CAP = RING + PINNED, SEEN = 6; // SEEN = floats per particle and view
const DICE = 4096; // random numbers rolled in advance: one by one they would leave thirty boxed numbers per spark to the garbage collector
/** Emitters and permanent groups take room in portions of this many particles. */
export const CHUNK = 8;

export class Group {
  /** Changes every time the object is reused, so that an emitter notices when its group has been recycled. */
  serial = 0;
  first = 0; count = 0; room = 0; dies = 0;
  x = 0; y = 0; z = 0; reach = 0;
  anchor: THREE.Vector3 | null = null;
  scale = 1; pinned = false;
  /** Sorted as if it were this much nearer: words are read, so nothing that belongs to the same cat may cover them. */
  nearer = 0;
  /** The one camera that sees it, or null for all of them. */
  only: THREE.Camera | null = null;
}

/**
 * A layer the way `add` wants it: looked up, converted and with every gap filled. Layers are written down in hundreds of shapes, which makes reading them slow
 * and leaves a boxed number behind for every value. Ranges are kept as start and span.
 */
export interface Ready {
  mode: number; sprites: number[]; cols: number[]; timing: number; reach: number; alpha: number; view: boolean; stick: boolean; shape: number; axial: boolean; along: boolean; tint: number;
  aim0: number; aim1: number; spread: number; gap: number; lift: number; r0: number; r1: number; v0: number; v1: number; rise0: number; rise1: number; delay0: number; delay1: number; step: number; jitter: number; lane: number; y: number;
  inherit: number; gravity: number; drag: number; swirl: number; flutter: number; rest: number; life0: number; life1: number; size0: number; size1: number; grow: number; aspect: number;
  rot0: number; rot1: number; spin0: number; spin1: number; both: number; flip: number; vary: number; glow: number; over: number;
}
const readyCache = new WeakMap<Layer, Ready>(), NOTHING: Range = [0, 0], STRAIGHT: Range = [1, 0], WINGS: Range = [0.4, 0.3];
const SHAPE = { still: 0, ring: 1, cone: 2, fan: 3, wings: 4, ball: 5, dome: 6 } as const, TINT = { main: 1, second: 2, both: 3, pale: 4 } as const;

export const packHex = (h: Hex): number => parseInt(h.slice(1), 16);
/** `t` = 0..255 */
function mixPacked(a: number, b: number, t: number): number {
  let out = 0; for (let s = 16; s >= 0; s -= 8) { const x = (a >> s) & 255; out |= Math.round(x + ((((b >> s) & 255) - x) * t) / 255) << s; }
  return out;
}

/** What a colour looks like where it burns hottest: orange turns yellow, blue turns cyan, and only then do they turn white. */
function heat(c: number, white: number): number {
  let out = 0;
  for (let s = 16; s >= 0; s -= 8) { const x = 1 - Math.pow(1 - ((c >> s) & 255) / 255, 2.3); out |= Math.round(255 * (x + (1 - x) * white)) << s; }
  return out;
}

export function ready(l: Layer): Ready {
  let r = readyCache.get(l);
  if (r) return r;
  let mode: number = FACE[l.face ?? 'cam'];
  if (l.view) mode |= M.VIEW; if (l.lit) mode |= M.LIT; if (l.bright) mode |= M.BRIGHT; mode |= M.INK * (l.ink ?? 0); mode |= M.EXIT * ['shrink', 'erode', 'dots', 'fade'].indexOf(l.exit ?? 'shrink');
  if (l.add) mode |= M.ADD; if (l.ball) mode |= M.VOL; if (l.pivot) mode |= M.PIVOT; if (l.glassy) mode |= M.GLASSY; if (l.twinkle) mode |= M.TWINKLE; if (l.linear) mode |= M.LINEAR;
  if (l.face === 'flat' && l.axis !== 'dir') mode |= M.DRAPE; if (l.frames === 3) mode |= M.FRAMES3; if (l.frames === 4) mode |= M.FRAMES4; if ((l.front ?? 0) < 0) mode |= M.BACK;
  const names = typeof l.sprite === 'string' ? [l.sprite] : l.sprite, k = l.drag ?? 0, T = l.life[1], far = k > 0 ? (1 - Math.exp(-k * T)) / k : T;
  const start = l.r ?? NOTHING, v = l.v ?? NOTHING, rise = l.rise ?? NOTHING, wait = typeof l.delay === 'object' ? l.delay : NOTHING, rot = l.rot ?? NOTHING, spin = l.spin ?? NOTHING, aim = l.aim ?? (l.shape === 'wings' ? WINGS : STRAIGHT);
  r = {
    mode, sprites: names.map((n) => SPRITE[n]), cols: l.col.flatMap(([a, b]) => [packHex(a), packHex(b)]), view: !!l.view, stick: !!l.stick, shape: SHAPE[l.shape ?? 'still'], axial: l.axis === 'dir', along: !!l.along, tint: l.tint ? TINT[l.tint] : 0,
    alpha: Math.min(1, l.alpha ?? 1) + 2 * Math.round((l.front ?? (l.view ? 1.8 : 0)) * 10),
    timing: Math.round((l.pop ?? 0) * 1000) + Math.min(0.999, l.out ?? (l.exit === 'erode' ? 0.62 : 0.35)),
    reach: start[1] + (l.jitter ?? 0) + (l.lane ?? 0) + Math.abs(l.y ?? 0) + (l.flutter ?? 0) + (v[1] + rise[1]) * far + Math.min(12, Math.abs(l.gravity ?? 0) * T * (k > 0 ? far : T * 0.5)) + l.size[1] * Math.max(1, l.grow ?? 1, Math.abs(l.face === 'streak' ? 1 : l.aspect ?? 1)),
    aim0: aim[0], aim1: aim[1], spread: l.spread ?? (l.shape === 'wings' ? 0.3 : 0.4), gap: l.gap ?? 0, lift: l.lift ?? 0, r0: start[0], r1: start[1] - start[0], v0: v[0], v1: v[1] - v[0], rise0: rise[0], rise1: rise[1] - rise[0],
    delay0: wait[0], delay1: wait[1] - wait[0], step: typeof l.delay === 'number' ? l.delay : 0, jitter: l.jitter ?? 0, lane: l.lane ?? 0, y: l.y ?? 0,
    inherit: l.view ? 0 : l.inherit ?? 0, gravity: l.gravity ?? 0, drag: k, swirl: l.swirl ?? 0, flutter: l.flutter ?? 0, rest: l.bounce ? (l.face === 'tumble' ? 2 : 1) : 0,
    life0: l.forever ? 1e9 : l.life[0], life1: l.forever ? 0 : T - l.life[0], size0: l.size[0], size1: l.size[1] - l.size[0], grow: l.grow ?? 1, aspect: l.aspect ?? (l.face === 'streak' ? 0.05 : 1),
    rot0: rot[0], rot1: rot[1] - rot[0], spin0: spin[0], spin1: spin[1] - spin[0], both: spin[0] >= 0 ? 0.5 : 0, flip: l.flip ? 0.5 : 0, vary: l.vary ?? 0, glow: l.glow ?? 1, over: l.over ?? 0,
  };
  readyCache.set(l, r);
  return r;
}

const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _ax = new THREE.Vector3();
/** By how much a drawing that lies flat has to be turned to point along the direction of its burst, as the shader sees that plane. */
function heading(b: Birth, x: number, y: number, z: number): number {
  _ax.set(x, y, z); _x.set(0, 1, 0); if (Math.abs(y) >= 0.9) _x.set(1, 0, 0); _x.crossVectors(_ax, _x).normalize(); _y.crossVectors(_ax, _x); return Math.atan2(-b.dir.dot(_x), b.dir.dot(_y));
}

export class Particles {
  readonly data = new Float32Array(CAP * STRIDE);
  /** The copy of the records on the graphics card. */
  readonly records = new THREE.DataTexture(this.data, ROW * 8, CAP / ROW, THREE.RGBAFormat, THREE.FloatType);
  time = 0;
  rng = new Rng(20261225);
  private dice = new Float32Array(DICE); private rolled = 0;
  private pool: Group[] = []; private live: Group[] = []; private head = 0; private freeChunks: number[] = [];
  constructor() { this.seed(20261225); this.reset(); this.records.needsUpdate = true; }

  /** Restarts the random numbers. */
  seed(n: number): void { this.rng = new Rng(n); this.rolled = 0; for (let i = 0; i < DICE; i++) this.dice[i] = this.rng.next(); }

  reset(): void {
    for (const g of this.live) { g.serial++; this.pool.push(g); }
    this.live.length = 0; this.head = 0; this.freeChunks.length = 0;
    for (let i = PINNED / CHUNK - 1; i >= 0; i--) this.freeChunks.push(RING + i * CHUNK);
  }

  get count(): number { let n = 0; for (const g of this.live) n += g.count; return n; }

  /** Reserves room for a group. The ring simply overwrites its oldest groups when it is full. */
  open(room: number, pinned: boolean): Group | null {
    let first: number;
    if (pinned) { const c = this.freeChunks.pop(); if (c === undefined) return null; first = c; room = CHUNK; } else {
      room = Math.min(room, RING >> 2);
      if (this.head + room > RING) this.head = 0;
      first = this.head; this.head += room;
      for (let i = 0; i < this.live.length; i++) { const o = this.live[i]; if (!o.pinned && o.first < first + room && o.first + o.room > first) { o.dies = -1; o.count = 0; o.serial++; } }
    }
    const g = this.pool.pop() ?? new Group();
    g.first = first; g.room = room; g.count = 0; g.dies = 0; g.reach = 0; g.anchor = null; g.scale = 1; g.pinned = pinned; g.nearer = 0; g.only = null; g.serial++;
    this.live.push(g);
    return g;
  }

  /** Forgets groups whose last particle has died. */
  sweep(): void {
    let j = 0; const L = this.live;
    for (let i = 0; i < L.length; i++) { const g = L[i]; if (g.dies < this.time) { g.serial++; g.anchor = null; if (g.pinned) this.freeChunks.push(g.first); this.pool.push(g); } else L[j++] = g; }
    L.length = j;
  }

  /** Emits all `n` particles of a layer as one group. */
  burst(l: Layer, n: number, b: Birth): Group | null {
    const forever = !!l.forever, g = this.open(n, forever); if (!g) return null;
    n = Math.min(n, g.room); g.only = b.only; g.nearer = l.over ?? 0; const phase = this.rng.next(), k = ready(l);
    for (let i = 0; i < n; i++) this.add(g, k, b, i, n, phase);
    return g;
  }

  // ---- the records that have changed since the last frame, as a stretch per row of the texture
  private rows = Array.from({ length: CAP / ROW }, () => ({ start: 0, count: 0 })); private from = new Uint8Array(CAP / ROW).fill(255); private to = new Uint8Array(CAP / ROW); private stale = false;
  private touch(i: number): void { const r = Math.floor(i / ROW), c = i % ROW; if (c < this.from[r]) this.from[r] = c; if (c > this.to[r]) this.to[r] = c; this.stale = true; }
  /** Hands them to the graphics card. Once per frame, before anything is drawn. */
  send(): void {
    if (!this.stale) return; this.stale = false; const due = this.records.updateRanges; // not empty = nothing was in view last time, so three.js has not fetched them yet
    for (let r = 0; r < this.rows.length; r++) if (this.from[r] <= this.to[r]) {
      const g = this.rows[r], late = due.length > 0 && due.includes(g), a = (r * ROW + this.from[r]) * STRIDE, z = (r * ROW + this.to[r] + 1) * STRIDE, end = late ? Math.max(z, g.start + g.count) : z;
      g.start = late ? Math.min(a, g.start) : a; g.count = end - g.start; if (!late) due.push(g); this.from[r] = 255; this.to[r] = 0;
    }
    this.records.needsUpdate = true;
  }

  /** Tilts and tints a permanent particle. */
  refit(i: number, up: THREE.Vector3 | null, color: number): void {
    const D = this.data, o = i * STRIDE;
    if (up && Math.abs(D[o + 12] - up.x) + Math.abs(D[o + 13] - up.y) + Math.abs(D[o + 14] - up.z) > 1e-4) { D[o + 12] = up.x; D[o + 13] = up.y; D[o + 14] = up.z; this.touch(i); }
    if (color >= 0 && D[o + 28] !== color) { D[o + 28] = color; this.touch(i); }
  }

  /**
   * Writes one particle into a group. `i` of `n` spaces rings evenly, `phase` turns them (-1 = by chance).
   * Plain numbers instead of vectors: this runs a hundred times per frame when eight cats go wild, and leaves nothing behind for the garbage collector.
   */
  add(g: Group, k: Ready, b: Birth, i: number, n: number, phase: number): void {
    const U = this.dice, W = DICE - 1, S = b.scale, D = this.data, id = g.first + g.count, o = id * STRIDE, view = k.view; let u = this.rolled; // U[u++ & W] = the next random number
    this.touch(id);
    const P = b.pos, V = b.vel, dirX = b.dir.x, dirY = b.dir.y, dirZ = b.dir.z, anchor = k.stick ? b.follow : null, X = P.x - (anchor ? anchor.x : 0), Y = P.y - (anchor ? anchor.y : 0), Z = P.z - (anchor ? anchor.z : 0);
    if (g.count === 0) { g.anchor = anchor; g.x = X; g.y = Y; g.z = Z; }
    g.count++; if (phase < 0) phase = U[u++ & W];

    // frame of reference: n = the axis, e and f = its plane, up = where things rise
    const upX = view ? 0 : b.up.x, upY = view ? 1 : b.up.y, upZ = view ? 0 : b.up.z;
    let nx = 0, ny = 0, nz = 1, ex = 1, ey = 0, ez = 0, fx = 0, fy = 1, fz = 0, ax = 0, ay = 1, az = 0;
    if (view) { if (k.swirl) { ay = 0; az = 1; } } else {
      if (k.axial) { nx = dirX; ny = dirY; nz = dirZ; } else { nx = upX; ny = upY; nz = upZ; } if (nx * nx + ny * ny + nz * nz < 1e-6) { nx = nz = 0; ny = 1; }
      ax = nx; ay = ny; az = nz; const h = dirX * nx + dirY * ny + dirZ * nz; ex = dirX - nx * h; ey = dirY - ny * h; ez = dirZ - nz * h; let q = ex * ex + ey * ey + ez * ez;
      if (q < 1e-4) { ex = nz; ey = 0; ez = -nx; q = ex * ex + ez * ez; if (q <= 1e-3) { ex = 0; ey = -nz; ez = ny; q = ey * ey + ez * ez; } }
      q = 1 / Math.sqrt(q); ex *= q; ey *= q; ez *= q; fx = ny * ez - nz * ey; fy = nz * ex - nx * ez; fz = nx * ey - ny * ex;
    }

    // d = where it goes, (ox, oy, oz) = where it starts
    const shape = k.shape; let left = false, dx = 0, dy = 0, dz = 0, ox = 0, oy = 0, oz = 0;
    if (shape === SHAPE.ring) {
      const a = ((i + phase + 0.44 * U[u++ & W] - 0.22) / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), c = Math.cos(k.lift), t = Math.sin(k.lift);
      ox = ex * ca + fx * sa; oy = ey * ca + fy * sa; oz = ez * ca + fz * sa; dx = ox * c + nx * t; dy = oy * c + ny * t; dz = oz * c + nz * t; // starts in the plane of the ring, only its speed is lifted
    } else {
      if (shape === SHAPE.cone || shape === SHAPE.fan) {
        const spread = k.spread; let bx = k.aim0, by = k.aim1, bz = 0; if (!view) { bx = dirX * k.aim0 + upX * k.aim1; by = dirY * k.aim0 + upY * k.aim1; bz = dirZ * k.aim0 + upZ * k.aim1; }
        let q = bx * bx + by * by + bz * bz; if (q < 1e-6) { bx = upX; by = upY; bz = upZ; q = bx * bx + by * by + bz * bz; } q = 1 / Math.sqrt(q); bx *= q; by *= q; bz *= q;
        let px = by, py = -bx, pz = 0; // p = across the aim: in the plane of the screen, or level with the ground
        if (!view || shape === SHAPE.cone) { px = bz; py = 0; pz = -bx; q = px * px + pz * pz; if (q <= 1e-3) { px = 0; py = -bz; pz = by; q = py * py + pz * pz; } q = 1 / Math.sqrt(q); px *= q; py *= q; pz *= q; }
        if (shape === SHAPE.fan) { const x = (2 * (i + 0.25 + 0.5 * U[u++ & W])) / n - 1, t = spread * x + k.gap * ((x < 0 ? -1 : 1) - x), c = Math.cos(t), s = Math.sin(t); left = k.gap > 0 && x < 0; dx = bx * c + px * s; dy = by * c + py * s; dz = bz * c + pz * s; } else {
          const t = spread * Math.sqrt(U[u++ & W]), a = U[u++ & W] * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), sc = s * Math.cos(a), ss = s * Math.sin(a);
          dx = bx * c + px * sc + (by * pz - bz * py) * ss; dy = by * c + py * sc + (bz * px - bx * pz) * ss; dz = bz * c + pz * sc + (bx * py - by * px) * ss;
          if (view) { dz = 0; const m = 1 / Math.max(1e-9, Math.sqrt(dx * dx + dy * dy)); dx *= m; dy *= m; }
        }
      } else if (shape === SHAPE.wings) {
        let bx = upY * dirZ - upZ * dirY, by = upZ * dirX - upX * dirZ, bz = upX * dirY - upY * dirX, q = bx * bx + by * by + bz * bz;
        if (q < 1e-4) { bx = ex; by = ey; bz = ez; q = 1; } q = (i & 1 ? -1 : 1) / Math.sqrt(q); const along = k.aim0 + k.spread * (2 * U[u++ & W] - 1), rise = k.aim1 * (0.4 + 1.2 * U[u++ & W]);
        dx = bx * q + dirX * along + upX * rise; dy = by * q + dirY * along + upY * rise; dz = bz * q + dirZ * along + upZ * rise; q = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz); dx *= q; dy *= q; dz *= q;
      } else {
        let q = 0; do { dx = 2 * U[u++ & W] - 1; dy = 2 * U[u++ & W] - 1; dz = view ? 0 : 2 * U[u++ & W] - 1; q = dx * dx + dy * dy + dz * dz; } while (q > 1 || q < 0.01);
        q = 1 / Math.sqrt(q); dx *= q; dy *= q; dz *= q; if (shape === SHAPE.dome) { const h = dx * upX + dy * upY + dz * upZ; if (h < 0) { dx -= 2 * h * upX; dy -= 2 * h * upY; dz -= 2 * h * upZ; } }
      }
      ox = dx; oy = dy; oz = dz;
    }
    const r = (k.r0 + k.r1 * U[u++ & W]) * S, v = (k.v0 + k.v1 * U[u++ & W]) * S * b.speed, rise = (k.rise0 + k.rise1 * U[u++ & W]) * S * b.speed, j = k.jitter * S;
    const inh = anchor ? 0 : k.inherit, y = k.y * S; ox = ox * r + upX * y; oy = oy * r + upY * y; oz = oz * r + upZ * y;
    const delay = k.delay0 + k.delay1 * U[u++ & W] + k.step * i;
    if (delay && inh) { ox += V.x * delay; oy += V.y * delay; oz += V.z * delay; } // what starts later starts where the cat is by then
    if (j) { ox += j * (2 * U[u++ & W] - 1); oy += j * (2 * U[u++ & W] - 1); if (!view) oz += j * (2 * U[u++ & W] - 1); }
    if (k.lane) { let bx = upY * dirZ - upZ * dirY, by = upZ * dirX - upX * dirZ, bz = upX * dirY - upY * dirX, q = bx * bx + by * by + bz * bz; if (q < 1e-4) { bx = 1; by = bz = 0; q = 1; } q = (k.lane * (2 * U[u++ & W] - 1) * S) / Math.sqrt(q); ox += bx * q; oy += by * q; oz += bz * q; }

    const moving = shape === SHAPE.still ? 0 : v, life = k.life0 + k.life1 * U[u++ & W], born = this.time + delay - b.back;
    g.dies = Math.max(g.dies, born + life); g.reach = Math.max(g.reach, k.reach * S);
    D[o] = X; D[o + 1] = Y; D[o + 2] = Z; D[o + 3] = born; D[o + 4] = ox; D[o + 5] = oy; D[o + 6] = oz; D[o + 7] = life;
    D[o + 8] = dx * moving + upX * rise + V.x * inh; D[o + 9] = dy * moving + upY * rise + V.y * inh; D[o + 10] = dz * moving + upZ * rise + V.z * inh; D[o + 11] = U[u++ & W];
    D[o + 12] = ax; D[o + 13] = ay; D[o + 14] = az; D[o + 15] = k.swirl;
    const size = (k.size0 + k.size1 * U[u++ & W]) * S; D[o + 16] = k.gravity * S; D[o + 17] = k.drag;
    D[o + 18] = k.rest === 0 ? -1 : k.rest === 2 ? 0.05 * S : size * 0.4; D[o + 19] = k.flutter * S; // height at which it comes to rest
    D[o + 20] = size; D[o + 21] = size * k.grow; D[o + 22] = k.aspect; D[o + 23] = k.timing;
    let rot = k.rot0 + k.rot1 * U[u++ & W]; if (k.along) rot += heading(b, ax, ay, az);
    D[o + 24] = rot; D[o + 25] = (k.spin0 + k.spin1 * U[u++ & W]) * (U[u++ & W] < k.both ? -1 : 1);
    D[o + 26] = k.sprites[Math.floor(U[u++ & W] * k.sprites.length)]; D[o + 27] = k.mode | (U[u++ & W] < k.flip || left ? M.FLIP : 0) | (anchor ? M.STUCK : 0);
    const c = Math.floor(U[u++ & W] * (k.cols.length / 2)) * 2; let c1 = k.cols[c], c2 = k.cols[c + 1];
    if (b.color >= 0 && k.tint) {
      if (k.tint === TINT.second) c2 = b.color; else c1 = k.tint === TINT.pale ? heat(b.color, 0.66) : b.color;
      if (k.tint === TINT.both) c2 = heat(b.color, 0.55); else if (k.tint === TINT.pale) c2 = 0xffffff;
    }
    if (k.vary) { const t = Math.round(k.vary * (2 * U[u++ & W] - 1) * 255); c1 = mixPacked(c1, t > 0 ? 0xffffff : 0, Math.abs(t)); }
    D[o + 28] = c1; D[o + 29] = c2; D[o + 30] = k.glow; D[o + 31] = k.alpha; this.rolled = u & W;
  }

  /** One letter of an impact word: laid out in the plane of the screen, `back` = the dark plate behind it. */
  letter(g: Group, b: Birth, sprite: number, x: number, y: number, size: number, rot: number, delay: number, life: number, c1: number, c2: number, back: boolean): void {
    const D = this.data, o = (g.first + g.count) * STRIDE, a = b.follow, born = this.time + delay; this.touch(g.first + g.count++);
    D.fill(0, o, o + STRIDE);
    D[o] = b.pos.x - (a?.x ?? 0); D[o + 1] = b.pos.y - (a?.y ?? 0); D[o + 2] = b.pos.z - (a?.z ?? 0); D[o + 3] = born;
    if (g.count === 1) { g.anchor = a; g.x = D[o]; g.y = D[o + 1]; g.z = D[o + 2]; }
    D[o + 4] = x; D[o + 5] = y; D[o + 7] = life; D[o + 9] = 0.5; D[o + 11] = 0.5; D[o + 13] = 1; D[o + 17] = 2.5; D[o + 18] = -1;
    D[o + 20] = size; D[o + 21] = size * 1.04; D[o + 22] = 1; D[o + 23] = 90 + 0.22; D[o + 24] = rot; D[o + 26] = sprite; D[o + 27] = M.VIEW | (back ? M.INK * 3 : M.INK); D[o + 28] = c1; D[o + 29] = c2; D[o + 30] = 1.04; D[o + 31] = 1 + 2 * 18;
    g.dies = Math.max(g.dies, born + life); g.reach = Math.max(g.reach, Math.abs(x) + size * 2);
  }

  // ---- per view
  private order = new Int32Array(4096);

  /**
   * Lists everything this camera can see in `out`, far groups first: where its group is, how big that is, which record, how old.
   * `twos` = drawings per second on stop-motion tracks. Returns the number of particles.
   */
  pack(cam: THREE.Camera, out: Float32Array, twos: number): number {
    const e = cam.matrixWorldInverse.elements, p0 = cam.projectionMatrix.elements[0], p5 = cam.projectionMatrix.elements[5], q0 = Math.sqrt(1 + p0 * p0), q5 = Math.sqrt(1 + p5 * p5);
    const O = this.order, L = this.live; let m = 0;
    for (let i = 0; i < L.length && i < O.length; i++) {
      const g = L[i]; if (!g.count || g.scale <= 0.001 || (g.only && g.only !== cam)) continue;
      const a = g.anchor, x = g.x + (a ? a.x : 0), y = g.y + (a ? a.y : 0), z = g.z + (a ? a.z : 0), r = g.reach * Math.max(1, g.scale) + 1;
      const vz = -(e[2] * x + e[6] * y + e[10] * z + e[14]); if (vz < -r || vz > 420) continue;
      const vx = e[0] * x + e[4] * y + e[8] * z + e[12], vy = e[1] * x + e[5] * y + e[9] * z + e[13];
      if (Math.abs(vx) * p0 - vz > r * q0 || Math.abs(vy) * p5 - vz > r * q5) continue;
      // Depth in steps of 1/64, then the order of birth: the layers of a burst are painted one over the other as they are written down.
      const key = Math.round(Math.max(0, vz - g.nearer + 40) * 64) * 4096 + 4095 - i; let k = m++; while (k > 0 && O[k - 1] < key) { O[k] = O[k - 1]; k--; }
      O[k] = key;
    }
    const D = this.data, now = this.time; let w = 0;
    for (let i = 0; i < m; i++) {
      const g = L[4095 - (O[i] & 4095)], a = g.anchor, ax = a ? a.x : 0, ay = a ? a.y : 0, az = a ? a.z : 0, s = g.scale;
      for (let q = g.first, end = g.first + g.count; q < end; q++) {
        const o = q * STRIDE, life = D[o + 7]; let age = now - D[o + 3]; if (age < 0 || age >= life) continue;
        if (twos > 0) age = Math.min((Math.floor(age * twos) + 0.5) / twos, life * 0.99); // every particle counts its own drawings, so that nothing starts late
        out[w] = ax; out[w + 1] = ay; out[w + 2] = az; out[w + 3] = s; out[w + 4] = q; out[w + 5] = age; w += SEEN;
      }
    }
    return w / SEEN;
  }
}

/** One drawable list of particles. Several are used in turn, so a buffer is never rewritten while the GPU still reads it. */
export class ParticleBatch {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private buf = new THREE.InstancedInterleavedBuffer(new Float32Array(CAP * SEEN), SEEN); private range = { start: 0, count: 0 };
  constructor(material: THREE.ShaderMaterial) {
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.buf.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aAt', new THREE.InterleavedBufferAttribute(this.buf, 4, 0)); geo.setAttribute('aRec', new THREE.InterleavedBufferAttribute(this.buf, 2, 4));
    geo.instanceCount = 0;
    this.mesh = new THREE.Mesh(geo, material); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.matrixAutoUpdate = false; this.mesh.renderOrder = 20; this.mesh.name = 'fx-particles';
  }
  fill(p: Particles, cam: THREE.Camera, twos: number): number {
    const n = p.pack(cam, this.buf.array as Float32Array, twos);
    this.buf.clearUpdateRanges(); if (n) { this.range.count = n * SEEN; this.buf.updateRanges.push(this.range); this.buf.needsUpdate = true; }
    this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0;
    return n;
  }
}

/** `camVel` = speed of the camera of the current view. */
export const particleMaterial = (camVel: THREE.IUniform, records: THREE.Texture): THREE.ShaderMaterial => overlayMaterial('fx-particles', PARTICLE_VERT, PARTICLE_FRAG, { ...sharedUniforms(), uCamVel: camVel, uRecords: { value: records } });
