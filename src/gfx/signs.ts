// Signs: painted boards, bare paint on walls and roads, neon tubes and dot displays.
//
// All painted designs share one atlas of ink separations (see signpaint.ts), and the shader sharpens their edges to the pixel. So a
// street full of signs is one draw call, one small texture, and stays crisp with your nose on it. Neon is real geometry: glass
// tubes bent along the same drawn alphabet, with a soft halo behind. Signs with two sides and no board hang free in the air: solid
// letters, or tubes of which everybody sees only the side made for them.
import * as THREE from 'three';
import type { GeoData, SignData } from '../core/types.ts';
import { Rng } from '../core/rng.ts';
import { createToonMaterial, type ToonOptions } from './toon.ts';
import { PACK_ONE, RIGID_HOOK, RIGID_PARS, UNPACK } from './materials.ts';
import { dots, flatten, ICONS, inset, norm, type P2, type Poly } from './glyphs.ts';
import {
  boardOutline, CAP, chevronRow, Films, frameWidth, hangsFree, iconDots, layoutSign, paintHalo, paintSign, tubeLines, whenFaceArrives,
  type Ctx, type Glow, type Layout, type Placed,
} from './signpaint.ts';

export { paintBanner } from './signpaint.ts';

const _c = new THREE.Color(), _q = new THREE.Quaternion(), _o = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const GOLDEN = 0.381966;
const NO_UV: P2 = [0, 0];

const lin = (hex: string, k = 1): number[] => { _c.set(hex).multiplyScalar(k); return [_c.r, _c.g, _c.b]; };

// ------------------------------------------------------------------------------------------------------- vertex buffers

/** Growing vertex buffers for one kind of sign material. */
class Soup {
  readonly position: number[] = [];
  readonly normal: number[] = [];
  readonly uv: number[] = [];
  /** Place in the atlas, if this material looks at it. */
  readonly at: number[] = [];
  /** All colours of a vertex in a row, three numbers each. */
  readonly colors: number[][] = [];
  readonly id: number[] = [];
  /** Row of the matrix texture. */
  readonly row: number[] = [];
  readonly fx: number[] = [];
  /** Where a vertex can be seen from, see Easel. */
  readonly plane: number[] = [];
  readonly index: number[] = [];
  readonly printed: boolean;
  /** Neon: wants the plane of its side, but no uv for brush marks. */
  readonly lit: boolean;

  constructor(printed: boolean, lit: boolean) { this.printed = printed; this.lit = lit; }
  get count(): number { return this.row.length; }

  /** `colors` names the attributes the colours of a vertex go to. */
  geometry(colors: string[]): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = this.count;
    const floats = (name: string, from: number[], size: number) => { if (from.length) g.setAttribute(name, new THREE.Float32BufferAttribute(from, size)); };
    floats('position', this.position, 3);
    floats('uv', this.uv, 2);
    floats('aAt', this.at, 2);
    floats('aFx', this.fx, 4);
    floats('aPlane', this.plane, 4);
    floats('aObj', this.row, 1);
    const normal = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) normal[i * 4 + k] = Math.round(this.normal[i * 3 + k] * 127);
    g.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true));
    colors.forEach((name, q) => {
      const a = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.min(255, Math.round(PACK_ONE * Math.sqrt(this.colors[i][q * 3 + k])));
        a[i * 4 + 3] = Math.round(this.id[i] * 255);
      }
      g.setAttribute(name, new THREE.BufferAttribute(a, 4, true));
    });
    g.setIndex(this.index);
    g.computeBoundingSphere();
    return g;
  }
}

/** A sign's place: turns sign space (x right, y down, z toward the reader) into world or mover space. */
class Easel {
  readonly row: number;
  /**
   * Through neon that hangs free one would see the tubes of its other side, mirrored. So each side is only there for those in
   * front of this plane: its normal and its height over the origin, negated. All zero: always there.
   */
  private plane = [0, 0, 0, 0];
  private q = new THREE.Quaternion();
  private o = new THREE.Vector3();

  /** `back`: for the side of the sign that faces the other way. */
  constructor(s: SignData, back: boolean) {
    this.q.fromArray(s.quat);
    this.o.fromArray(s.pos);
    this.row = s.mover === undefined ? 0 : s.mover + 1;
    if (back) this.q.multiply(_q.setFromAxisAngle(UP, Math.PI));
    if (hangsFree(s)) {
      _o.set(0, 0, 1).applyQuaternion(this.q);
      this.plane = [_o.x, _o.y, _o.z, -_o.dot(this.o)];
    }
  }

  /** Adds a vertex and returns its index. */
  put(m: Soup, x: number, y: number, z: number, nx: number, ny: number, nz: number, uv: P2, colors: number[], id: number): number {
    _o.set(x, -y, z).applyQuaternion(this.q).add(this.o);
    m.position.push(_o.x, _o.y, _o.z);
    _o.set(nx, -ny, nz).applyQuaternion(this.q);
    m.normal.push(_o.x, _o.y, _o.z);
    if (m.lit) m.plane.push(...this.plane);
    else m.uv.push(uv[0], uv[1]);
    if (m.printed) m.at.push(0, 0);
    m.colors.push(colors);
    m.id.push(id);
    m.row.push(this.row);
    return m.count - 1;
  }
}

// ----------------------------------------------------------------------------------------------------------- the atlas

interface Slot { w: number; h: number; x: number; y: number; paint: (out: Ctx, x: number, y: number, w: number, h: number) => void }

/** Fills shelves of a sheet, tallest first; returns the height used, or Infinity if something is too wide. */
function shelve(slots: Slot[], W: number, k: number): number {
  const gap = 6;
  let x = 0, y = 0, shelf = 0;
  for (const s of [...slots].sort((a, b) => b.h - a.h)) {
    const w = Math.ceil(s.w * k) + gap, h = Math.ceil(s.h * k) + gap;
    if (w > W) return Infinity;
    if (x + w > W) { x = 0; y += shelf; shelf = 0; }
    s.x = x + gap / 2;
    s.y = y + gap / 2;
    x += w;
    shelf = Math.max(shelf, h);
  }
  return y + shelf;
}

const SHEETS: [number, number][] = [[512, 512], [1024, 512], [1024, 1024], [2048, 1024], [2048, 2048], [4096, 2048]];

/** The sheet all designs share: every sign books its room, then the sheet is laid out and painted, and the vertices learn where to look. */
class Atlas {
  private slots = new Map<string, Slot>();
  private pins: { m: Soup; i: number; slot: Slot; u: number; v: number }[] = [];
  private scale = 1;

  /** Room for a design of w x h world units at `density` pixels per unit. Signs that look the same share it. */
  book(key: string, w: number, h: number, density: number, paint: Slot['paint']): Slot {
    let s = this.slots.get(key);
    if (!s) this.slots.set(key, (s = { w: w * density, h: h * density, x: 0, y: 0, paint }));
    return s;
  }

  /** Vertex `i` shows the point (u, v) of a slot, 0..1, v down. */
  pin(m: Soup, i: number, slot: Slot, u: number, v: number): void { this.pins.push({ m, i, slot, u, v }); }

  /** The smallest sheet that holds every design at full sharpness; beyond the largest one everything shrinks a little. */
  finish(): THREE.CanvasTexture {
    const slots = [...this.slots.values()];
    let size: [number, number] | undefined;
    while (!(size = SHEETS.find(([w, h]) => shelve(slots, w, this.scale) <= h))) this.scale *= 0.9;
    const [W, H] = size, canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    for (const { m, i, slot, u, v } of this.pins) {
      m.at[i * 2] = (slot.x + u * Math.ceil(slot.w * this.scale)) / W;
      m.at[i * 2 + 1] = 1 - (slot.y + v * Math.ceil(slot.h * this.scale)) / H;
    }
    this.pins.length = 0;
    this.paint(canvas);
    const t = new THREE.CanvasTexture(canvas);
    t.name = 'signs';
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }

  /** Paints every design in its slot (again). */
  paint(canvas: HTMLCanvasElement): void {
    const c = canvas.getContext('2d', { alpha: false })!;
    c.fillStyle = '#000';
    c.fillRect(0, 0, canvas.width, canvas.height);
    for (const s of this.slots.values()) {
      const w = Math.ceil(s.w * this.scale), h = Math.ceil(s.h * this.scale);
      c.save();
      c.beginPath();
      c.rect(s.x - 1, s.y - 1, w + 2, h + 2);
      c.clip();
      s.paint(c, s.x, s.y, w, h);
      c.restore();
    }
  }
}

// --------------------------------------------------------------------------------------------------------------- glass

/** What a light is doing: phase, one of the modes below, strength. */
type Fx = [number, number, number];
/** A tired letter buzzes and drops out now and then; running lights chase each other. */
const STEADY = 0, TIRED = 1, RUNNING = 2, OFF = 3;
const NEON_ON = /* glsl */ `float on = 1.;
  if(vFx.y > 2.5) on = 0.;
  else if(vFx.y > 1.5) on = .12 + .88*step(.5, fract(uTime*1.35 - vFx.x + .25));
  else if(vFx.y > .5){ float g = step(.66, noise(vec2(uTime*.55, vFx.x*7.3))); on = mix(1., step(.42, hash11(floor(uTime*17.) + vFx.x*31.))*.85, g); }`;

const tubeRadius = (cap: number): number => Math.max(0.03, Math.min(0.17, cap * 0.058));

const SIDES = 6;
/** Bends a glass tube with rounded ends along a line in sign space, its middle `z` in front of the wall. */
function tube(m: Soup, e: Easel, { pts, closed }: Poly, r: number, z: number, c: number[], fx: Fx, id: number): void {
  const P: P2[] = []; // no two points closer together than glass can bend
  for (let i = 0; i < pts.length; i += 2) {
    const last = P[P.length - 1];
    if (!last || Math.hypot(pts[i] - last[0], pts[i + 1] - last[1]) > r * 0.35) P.push([pts[i], pts[i + 1]]);
  }
  if (P.length === 1) P.push([P[0][0] + r * 0.6, P[0][1]]);

  const n = P.length, rings: number[] = [];
  /** Vertices around the direction (tx, ty). At the two ends (`end` -1, 1) the normals lean outward. */
  const ring = (x: number, y: number, tx: number, ty: number, radius: number, end: number) => {
    const k = end ? 0.35 : 1, lean = end * 0.9;
    rings.push(m.count);
    for (let a = 0; a < SIDES; a++) {
      const angle = (a / SIDES) * Math.PI * 2, s = Math.cos(angle), u = Math.sin(angle);
      e.put(m, x - ty * s * radius, y + tx * s * radius, z + u * radius, -ty * s * k + tx * lean, tx * s * k + ty * lean, u * k, NO_UV, c, id);
      m.fx.push(...fx, radius);
    }
  };
  for (let i = 0; i < n; i++) {
    const a = P[i ? i - 1 : closed ? n - 1 : 0], b = P[i < n - 1 ? i + 1 : closed ? 0 : n - 1];
    const [x, y] = P[i], [tx, ty] = norm(b[0] - a[0], b[1] - a[1]);
    if (!closed && i === 0) ring(x - tx * r * 0.8, y - ty * r * 0.8, tx, ty, r * 0.45, -1);
    ring(x, y, tx, ty, r, 0);
    if (!closed && i === n - 1) ring(x + tx * r * 0.8, y + ty * r * 0.8, tx, ty, r * 0.45, 1);
  }

  const R = rings.length; // (y points down in sign space, so what looks clockwise here is not)
  for (let i = 0; i < (closed ? R : R - 1); i++) {
    const a = rings[i], b = rings[(i + 1) % R];
    for (let s = 0; s < SIDES; s++) {
      const t = (s + 1) % SIDES;
      m.index.push(a + s, b + t, a + t, a + s, b + s, b + t);
    }
  }
  if (closed) return;
  const first = rings[0], last = rings[R - 1];
  for (let s = 1; s < SIDES - 1; s++) m.index.push(first, first + s, first + s + 1);
  for (let s = 1; s < SIDES - 1; s++) m.index.push(last, last + s + 1, last + s);
}

/** A round lamp seen from the front: a shallow dome. */
function bulb(m: Soup, e: Easel, x: number, y: number, r: number, z: number, c: number[], fx: Fx, id: number, sides: number): void {
  const top = e.put(m, x, y, z + r * 0.6, 0, 0, 1, NO_UV, c, id);
  m.fx.push(...fx, r);
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2, s = Math.sin(a), k = Math.cos(a);
    e.put(m, x + k * r, y + s * r, z, k * 0.85, s * 0.85, 0.5, NO_UV, c, id);
    m.fx.push(...fx, r);
  }
  for (let i = 0; i < sides; i++) m.index.push(top, top + 1 + ((i + 1) % sides), top + 1 + i);
}

/** Slab serifs for a drawn letter: a short bar wherever an upright stroke ends on the baseline or at the top. */
function feet({ pts: P, closed }: Poly): number[][] {
  const n = P.length, out: number[][] = [];
  if (closed || n < 4) return out;
  for (const [x, y, x2, y2] of [[P[0], P[1], P[2], P[3]], [P[n - 2], P[n - 1], P[n - 4], P[n - 3]]]) {
    const onLine = Math.abs(y) < 3 || Math.abs(y + 46) < 3 || Math.abs(y + 69) < 3, upright = Math.abs(y2 - y) > Math.abs(x2 - x) * 1.4;
    if (onLine && upright) out.push([x - 7.5, y, x + 7.5, y]);
  }
  return out;
}

/** Evenly spaced places along a closed outline, as many as divide by three, for three running phases. */
function along(pts: P2[], step: number): P2[] {
  const n = pts.length, len = [0], out: P2[] = [];
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = len[n], count = Math.max(6, Math.round(L / step / 3) * 3);
  for (let q = 0, i = 0; q < count; q++) {
    const d = (L * q) / count;
    while (len[i + 1] < d) i++;
    const t = (d - len[i]) / (len[i + 1] - len[i] || 1), a = pts[i], b = pts[(i + 1) % n];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

// ------------------------------------------------------------------------------------------------------- the workshop

/** One side of one sign, measured and ready to be built. */
interface Job {
  s: SignData; back: boolean; seed: string; id: number;
  easel: Easel; outline: P2[]; layout: Layout;
  /** Thickness of the board (0 without one), and where its face is. */
  depth: number; face: number;
}

export interface SignSet {
  meshes: THREE.Mesh[];
  /** What casts shadows, each with its row of the matrix texture. */
  casters: { geo: GeoData; row: number }[];
  dispose(): void;
}

/** Which design a reader sees from behind: same words, arrows still pointing the same way in the world. */
function turned(s: SignData): SignData {
  if (s.icon === 'arrowL') return { ...s, icon: 'arrowR' };
  return s.icon === 'arrow' || s.icon === 'arrowR' ? { ...s, icon: 'arrowL' } : s;
}

class SignShop {
  readonly boards = new Soup(true, false);
  readonly decals = new Soup(true, false);
  readonly cutouts = new Soup(true, false);
  readonly tubes = new Soup(false, true);
  readonly halos = new Soup(true, true);
  readonly casters: SignSet['casters'] = [];
  readonly atlas = new Atlas();
  private films = new Films();
  private id = 0.21;

  build(sign: SignData, back: boolean): void {
    const s = back ? turned(sign) : sign, [w, h] = s.size, seed = JSON.stringify([s.text, s.icon, s.font, s.shape, w, h]);
    const depth = s.bg ? Math.max(0.07, Math.min(0.34, Math.min(w, h) * 0.055)) : 0;
    this.id = (this.id + GOLDEN) % 1; // neighbours need different ones to get a line between them
    const j: Job = {
      s, back, seed, id: this.id, depth, face: s.double ? depth / 2 : depth,
      easel: new Easel(s, back), outline: boardOutline(s, new Rng(seed)), layout: layoutSign(s),
    };
    const fatNeon = !!s.text && (s.font ?? 'display') === 'display'; // has painted letters under its tubes
    if (s.bg) this.board(j, this.print(j));
    else if (s.glow ? fatNeon : s.text || s.icon) this.paint(j, this.print(j));
    if (s.glow) this.neon(j, s.glow);
  }

  /** Books the painted design, sharp enough for its smallest letters. */
  private print({ s, seed, outline, layout }: Job): Slot {
    const [w, h] = s.size, { films } = this;
    const cap = Math.min(...layout.lines.map((l) => l.k * CAP), layout.icon ? layout.icon.size * 0.7 : 9, h);
    let density = Math.min(112, Math.max(30, 34 / cap) * (hangsFree(s) ? 2 : 1)); // against the sky every wobble shows
    if (!s.text) density = Math.min(density, 384 / Math.max(w, h)); // a picture as big as a house does not have to push the small print off the sheet
    return this.atlas.book(`${seed}|${!!s.bg}|${!!s.border}|${!!s.glow}|${hangsFree(s)}`, w, h, density, (out, x, y, pw, ph) => {
      films.begin(w, h, (pw / w) * 2);
      paintSign(films, s, outline, seed);
      films.print(out, x, y, pw, ph);
    });
  }

  private inks(s: SignData): { fg: number[]; edge: number[] } {
    return { fg: lin(s.fg, s.glow ? 0.22 : 1), edge: lin(s.border ?? s.fg) }; // tubes that are off are dark
  }

  /** Face, bevel and rim of a board, and its back if nobody painted that. */
  private board(j: Job, slot: Slot): void {
    const { s, back, easel, outline, depth, face, id } = j, [w, h] = s.size, m = this.boards, { fg, edge } = this.inks(s);
    const bevel = Math.min(depth * 0.3, 0.06), front = inset(outline, bevel), look = [...lin(s.bg!), ...fg, ...edge];
    const rim = lin(s.border && !s.glow ? s.border : s.bg!, 0.82), side = [...rim, ...rim, ...rim];
    const tris = THREE.ShapeUtils.triangulateShape(front.map((p) => new THREE.Vector2(p[0], -p[1])), []);

    const b0 = m.count;
    for (const p of front) {
      const i = easel.put(m, p[0], p[1], face, 0, 0, 1, p, look, id);
      this.atlas.pin(m, i, slot, (p[0] + w / 2) / w, (p[1] + h / 2) / h);
    }
    for (const [a, b, c] of tris) m.index.push(b0 + a, b0 + b, b0 + c);
    this.strip(j, front, face, outline, face - bevel, 0.6, side);
    if (!back) this.strip(j, outline, face - bevel, outline, s.double ? -face + bevel : 0, 0, side);
    if (!s.double) {
      const c0 = m.count;
      for (const p of outline) easel.put(m, p[0], p[1], 0, 0, 0, -1, p, side, id);
      for (const [a, b, c] of tris) m.index.push(c0 + a, c0 + c, c0 + b);
    }
    if (!back) this.casters.push({ row: easel.row, geo: slab(easel, outline, tris, s.double ? -face : 0, face) });
  }

  /** Quads from outline A to outline B, once around the board. `tilt` turns their normals toward the reader. */
  private strip({ easel, id }: Job, A: P2[], za: number, B: P2[], zb: number, tilt: number, look: number[]): void {
    const m = this.boards;
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length, [tx, ty] = norm(A[j][0] - A[i][0], A[j][1] - A[i][1]);
      const nx = ty * (1 - tilt), ny = -tx * (1 - tilt), l = Math.hypot(nx, ny, tilt);
      const q = [A[i], A[j], B[j], B[i]].map((p, k) => easel.put(m, p[0], p[1], k < 2 ? za : zb, nx / l, ny / l, tilt / l, [i, k], look, id));
      m.index.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }

  /** Bare paint on whatever is behind, or letters sawn out of sheet metal if there is nothing. */
  private paint(j: Job, slot: Slot): void {
    const [w, h] = j.s.size, { fg, edge } = this.inks(j.s);
    this.quad(hangsFree(j.s) ? this.cutouts : this.decals, j, w, h, 0, [...fg, ...fg, ...edge], slot);
  }

  private quad(m: Soup, { easel, id }: Job, w: number, h: number, z: number, look: number[], slot: Slot): void {
    const b0 = m.count;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = (u - 0.5) * w, y = (v - 0.5) * h;
      this.atlas.pin(m, easel.put(m, x, y, z, 0, 0, 1, [x, y], look, id), slot, u, v);
    }
    m.index.push(b0, b0 + 3, b0 + 2, b0, b0 + 2, b0 + 1);
  }

  /** Letters, picture and frame as tubes or lamps, and the light they throw on whatever is behind them. */
  private neon(j: Job, glow: number): void {
    const { s, easel, layout, face, id } = j, { tubes } = this, rnd = new Rng(j.seed);
    const [w, h] = s.size, m = Math.min(w, h), main = lin(s.fg), second = lin(s.border ?? s.fg);
    const bent: Glow['tubes'] = [], steady: Fx = [0, STEADY, glow], off: Fx = [0, OFF, 0];
    const bend = (p: Poly, r: number, color: number[], fx: Fx) => {
      tube(tubes, easel, p, r, face + r * 1.25, color, fx, id);
      bent.push({ p, r });
    };
    /** A lamp of a dot display. The dark ones belong to a panel; without one they would only blur the word. */
    const lamp = (x: number, y: number, r: number, fx: Fx) => {
      if (fx !== off || !hangsFree(s)) bulb(tubes, easel, x, y, r, face + 0.012, main, fx, id, 6);
    };

    /** One letter of a line; `mood` rolls the dice for a tired one. */
    const letter = ({ line, k, x: x0, y: y0 }: Placed, ch: string, at: number, mood: () => Fx) => {
      if (line.hand.kind === 'dots') {
        const fx = mood(), lit = new Set(dots(ch).map(([col, row]) => col + row * 5));
        for (let q = 0; q < 35; q++) {
          lamp(x0 + (at + (q % 5) * 10 + 5) * k, y0 + (Math.floor(q / 5) * 10 - 65) * k, k * 4.3, lit.has(q) ? fx : off);
        }
        return;
      }
      const slant = s.font === 'brush' ? 0.16 : 0, r = tubeRadius(k * CAP);
      for (const p of tubeLines(ch, line)) {
        const fx = mood(), pts: number[] = [];
        for (let i = 0; i < p.pts.length; i += 2) {
          const x = p.pts[i] - slant * p.pts[i + 1];
          pts.push(x0 + (at + x) * k, y0 + p.pts[i + 1] * k);
        }
        bend({ pts, closed: p.closed }, r, main, fx);
        if (s.font !== 'serif') continue;
        for (const bar of feet(p)) bend({ pts: bar.map((v, i) => (i & 1 ? y0 : x0 + at * k) + v * k), closed: false }, r * 0.9, main, fx);
      }
    };

    const icon = (name: string, x: number, y: number, size: number, fx: Fx) => {
      if (s.font === 'pixel') {
        iconDots(name).forEach((on, i) => {
          lamp(x + ((i % 16) - 7.5) * size / 16, y + (Math.floor(i / 16) - 7.5) * size / 16, size * 0.027, on ? fx : off);
        });
        return;
      }
      const k = size / 100, r = tubeRadius(size * 0.55);
      for (const layer of ICONS[name]) {
        if (layer.tube === 'skip') continue;
        const outer = layer.as === 'main';
        for (const p of flatten(layer.d, 5)) {
          bend({ pts: p.pts.map((v, i) => v * k + (i & 1 ? y : x)), closed: p.closed }, r * (outer && !layer.line ? 1 : 0.8), outer ? main : second, fx);
        }
      }
    };

    // every third sign or so has one letter that is about to give up
    const count = layout.lines.reduce((sum, l) => sum + l.line.letters.length, 0);
    const tired = rnd.chance(0.3) ? rnd.int(0, Math.max(0, count - 1)) : -1;
    let nth = 0;
    for (const l of layout.lines) for (const g of l.line.letters) {
      const bad = nth++ === tired;
      letter(l, g.ch, g.x, () => (bad ? [rnd.range(0, 9), TIRED, glow] : steady));
    }

    if (s.icon === 'chevrons') {
      const row = chevronRow(w, h, s.border ? frameWidth(s) * 2.6 : frameWidth(s));
      row.forEach((c, i) => icon('chevrons', c.x, 0, c.size, [(i / 3) % 1, RUNNING, glow]));
    } else if (layout.icon) icon(s.icon!, layout.icon.x, layout.icon.y, layout.icon.size, steady);

    if (s.border) {
      const frame = inset(j.outline, frameWidth(s) * 1.1), showy = s.shape === 'arrow' || s.shape === 'cloud' || s.shape === 'circle';
      if (showy && s.bg) {
        const r = Math.max(0.055, Math.min(0.2, m * 0.036));
        along(frame, Math.max(0.3, m * 0.13)).forEach(([x, y], i) => bulb(tubes, easel, x, y, r, face + 0.01, second, [(i % 3) / 3, RUNNING, glow], id, 8));
      } else bend({ pts: frame.flat(), closed: true }, tubeRadius(m * 0.3), second, steady);
    }

    const display = !bent.length;
    if (display && s.font !== 'pixel') return;
    const pad = Math.min(1.4, m * 0.42), W = w + pad * 2, H = h + pad * 2, light: Glow = { tubes: bent, block: display ? [w, h] : null };
    const slot = this.atlas.book(`halo|${j.seed}|${!!s.border}|${!!s.bg}`, W, H, Math.min(16, 220 / Math.max(W, H)), (out, x, y, pw, ph) => {
      paintHalo(out, x, y, pw, ph, W, H, light);
    });
    this.quad(this.halos, j, W, H, face + 0.006, main, slot);
    const strength = display ? glow * 0.3 : glow;
    const [haze, wall] = hangsFree(s) ? [strength * 2.5, 0] : [strength, strength]; // in the air there is only haze, nothing to light up
    for (let i = 0; i < 4; i++) this.halos.fx.push(0, 0, haze, wall);
  }
}

/** Front, back and rim of a board, for the shadow maps. */
function slab(e: Easel, out: P2[], tris: number[][], z0: number, z1: number): GeoData {
  const m = new Soup(false, false), n = out.length, index: number[] = [], none = new Float32Array(0);
  for (const z of [z1, z0]) for (const p of out) e.put(m, p[0], p[1], z, 0, 0, 1, NO_UV, [], 0);
  for (const [a, b, c] of tris) index.push(a, b, c, n + a, n + c, n + b);
  for (let a = 0; a < n; a++) { const b = (a + 1) % n; index.push(a, n + a, n + b, a, n + b, b); }
  return { position: new Float32Array(m.position), normal: none, uv: none, color: none, id: none, index: new Uint32Array(index) };
}

// ------------------------------------------------------------------------------------------------------------- shaders

const unpack = (from: string): string => `${from}.rgb*${from}.rgb*${UNPACK}`;

const PRINT_VERT = `${RIGID_PARS}\nin vec2 aAt; in vec4 aBase, aFg, aEdge; out vec2 vAt; out vec3 vFg, vEdge;`;
const PRINT_HOOK = `${RIGID_HOOK} vTint = ${unpack('aBase')}; vId = aBase.a; vAt = aAt; vFg = ${unpack('aFg')}; vEdge = ${unpack('aEdge')};`;
const PRINT = /* glsl */ `
uniform sampler2D uAtlas; in vec2 vAt; in vec3 vFg, vEdge;
/* light catching the upper edge of a letter: dark paint takes much less of it */
vec3 shine(vec3 c){ return min(c*1.25 + .02 + .16*sqrt(luma(c)), vec3(1.)); }
/* cut at the size of a screen pixel: razor-sharp up close, calmly averaged far away */
vec3 separations(){
  vec2 q = vAt * vec2(textureSize(uAtlas, 0));
  float fp = max(length(dFdx(q)), length(dFdy(q)));
  float w = clamp(fp*.6, .1, .5);
  return smoothstep(vec3(.5-w), vec3(.5+w), texture(uAtlas, vAt).rgb);
}`;

const BOARD_PAINT = /* glsl */ `{
  vec3 m = separations();
  albedo = mix(albedo, vEdge, m.g);
  albedo *= mix(vec3(1.), vec3(.60,.55,.70), m.b*(1.-m.r));
  albedo = mix(albedo, mix(vFg, shine(vFg), m.b), m.r);
}`;

/** Old paint: specks have flaked off. */
const WALL_PAINT = /* glsl */ `{
  vec3 m = separations();
  albedo = mix(mix(vec3(.10,.07,.16), vEdge, m.g), mix(vFg, shine(vFg), m.b), m.r);
  alpha = max(max(m.r, m.g), m.b*.42);
  float worn = noise(vWorld.xz*3.1 + vWorld.y*2.3)*.6 + noise(vWorld.zx*11. - vWorld.y*9.)*.4;
  alpha *= .94*smoothstep(.13, .21, worn);
}`;

/** What is painted on a wall as the shadow of a letter is its thickness here. */
const CUTOUT_PAINT = /* glsl */ `{
  vec3 m = separations();
  float there = m.r + m.g + m.b;
  if(there < .5) discard;
  m /= min(there, 1.);
  albedo = mix(mix(vFg*.4, vEdge, m.g), mix(vFg, shine(vFg), m.b), m.r);
}`;

const ONE_SIDE = '{ mat3 R; vec3 T; rigidAt(R, T); if(dot(R*aPlane.xyz, cameraPosition - T) + aPlane.w < 0.) transformed = vec3(0.); }';

/** Far away a tube would be thinner than a pixel: let it swell just enough to stay a line. */
const TUBE_HOOK = /* glsl */ `${RIGID_HOOK} vTint = ${unpack('aBase')}; vId = aBase.a; vFx = aFx;
{ float px = 1.5*distance(cameraPosition, transformed)/(projectionMatrix[1][1]*uRes.y); transformed += objectNormal*max(0., min(px - aFx.w, aFx.w*3.)); }
${ONE_SIDE}`;

/** Calmer from afar, or bloom would fill the letters. */
const TUBE_LIGHT = /* glsl */ `${NEON_ON} {
  float core = smoothstep(.35, 1., dot(N, V)), far = smoothstep(14., 70., distance(vWorld, cameraPosition));
  vec3 lit = mix(vTint, vTint*.35 + .75, core*mix(.62, .3, far)) * (.6 + .5*vFx.z) * mix(1., .62, far);
  albedo = mix(vTint*.10 + .015 + pow(core, 6.)*.05, lit, on);
  ink = mix(.8, .15, on);
}`;

const HALO_HOOK = `${RIGID_HOOK} vTint = ${unpack('aBase')}; vAt = aAt; vGlow = aFx.zw; ${ONE_SIDE}`;
const haloLight = (glow: string, rest: string): string => `{ float a = texture(uAtlas, vAt).r; a *= a*${glow}*(.97 + .03*sin(uTime*11.)); ${rest} }`;

/** Builds every sign of a track. `rigid` is the matrix texture: row 0 stands still, row i + 1 follows mover i. */
export function buildSigns(signs: SignData[], rigid: THREE.IUniform<THREE.Texture | null>): SignSet {
  if (!signs.length) return { meshes: [], casters: [], dispose() {} };
  const shop = new SignShop();
  for (const s of signs) {
    shop.build(s, false);
    if (s.double) shop.build(s, true);
  }
  const atlas = shop.atlas.finish();
  let alive = true;
  if (signs.some((s) => (s.font ?? 'display') === 'display' && s.text && !s.glow)) {
    whenFaceArrives(() => { if (alive) { shop.atlas.paint(atlas.image as HTMLCanvasElement); atlas.needsUpdate = true; } });
  }

  const uniforms = { uRigid: rigid, uAtlas: { value: atlas } }, meshes: THREE.Mesh[] = [];
  const add = (geometry: THREE.BufferGeometry, order: number, o: ToonOptions): THREE.ShaderMaterial => {
    const mat = createToonMaterial({ uniforms, cel: 'print', ...o }), mesh = new THREE.Mesh(geometry, mat);
    mesh.name = mat.name;
    mesh.renderOrder = order;
    mesh.frustumCulled = false; // some of it moves
    mesh.matrixAutoUpdate = false;
    meshes.push(mesh);
    return mat;
  };
  const print = { vertexPars: PRINT_VERT, vertexHook: PRINT_HOOK, fragmentPars: PRINT };
  if (shop.boards.count) {
    add(shop.boards.geometry(['aBase', 'aFg', 'aEdge']), 0, { name: 'sign boards', spec: 0.25, ...print, surfaceHook: BOARD_PAINT });
  }
  if (shop.decals.count) {
    add(shop.decals.geometry(['aBase', 'aFg', 'aEdge']), -1, { name: 'sign paint', alpha: 0.999, polygonOffset: -4, ...print, surfaceHook: WALL_PAINT });
  }
  if (shop.cutouts.count) {
    add(shop.cutouts.geometry(['aBase', 'aFg', 'aEdge']), 0, { name: 'sign cutouts', spec: 0.25, polygonOffset: -4, ...print, surfaceHook: CUTOUT_PAINT });
  }
  if (shop.tubes.count) {
    add(shop.tubes.geometry(['aBase']), 0, {
      name: 'neon', shade: 'glow', ink: 0.35, vertexPars: `${RIGID_PARS}\nin vec4 aBase, aFx, aPlane; out vec4 vFx;`, vertexHook: TUBE_HOOK,
      fragmentPars: 'in vec4 vFx;', surfaceHook: TUBE_LIGHT,
    });
  }
  if (shop.halos.count) {
    // twice: once multiplying what is behind, so bricks and posters show up in the light, once as a faint haze of its own
    const geometry = shop.halos.geometry(['aBase']), halo: ToonOptions = {
      shade: 'glow', alpha: 0.999, polygonOffset: -2, vertexPars: `${RIGID_PARS}\nin vec4 aBase, aFx, aPlane; in vec2 aAt; out vec2 vAt, vGlow;`,
      vertexHook: HALO_HOOK, fragmentPars: 'uniform sampler2D uAtlas; in vec2 vAt, vGlow;',
    };
    const light = add(geometry, -3, { ...halo, name: 'neon light', blending: THREE.CustomBlending, surfaceHook: haloLight('vGlow.y', 'albedo = (vTint + .06)*a*7.;') });
    light.blendSrc = THREE.DstColorFactor;
    light.blendDst = THREE.OneFactor;
    add(geometry, -2, { ...halo, name: 'neon haze', blending: THREE.AdditiveBlending, surfaceHook: haloLight('vGlow.x', 'albedo = vTint; alpha = a*.20;') });
  }

  return {
    meshes, casters: shop.casters,
    dispose() {
      alive = false;
      atlas.dispose();
      for (const m of meshes) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
    },
  };
}
