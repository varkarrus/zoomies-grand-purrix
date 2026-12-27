// TrackData (plain data) -> everything you see of a track. Static geometry is merged by material and place, repeated props are
// instanced, everything that moves as a rigid thing (movers, knocked-over mugs, the signs on them) shares one matrix texture,
// and ink lines and shadows have copies of their own, merged across all paints, of which only what is in sight gets drawn
// (bunches.ts), so a whole district is a handful of draw calls.
import * as THREE from 'three';
import type { GeoData, InstancedProp, LightData, MatSpec, MotionContext, TrackData } from '../core/types.ts';
import { SHADOW_LAYER } from './toon.ts';
import type { GfxRenderer } from './renderer.ts';
import { MaterialLibrary, RigidMatrices, type VertexMode } from './materials.ts';
import { findRoots, groupByPlace, makePiece, packGeometry, packInk, packShadow, spotOf, trisOf, type Piece, type Spot } from './batch.ts';
import { bunchByPlace, bunchByThing } from './bunches.ts';
import { FinishBanner, ItemBoxes, Kibbles } from './pickups.ts';
import { buildSigns, type SignSet } from './signs.ts';
import { Spectators } from './spectators.ts';
import { Cast } from '../cats/cast.ts';
import { Boards } from './boards.ts';

export interface TrackViewOptions {
  /** Put a ready-made gantry and a chequered line over the start, or only the line (default false: most tracks bring their own). */
  banner?: boolean | 'line';
}

const START: MotionContext = { leaderLap: 1, finalT: -1 };
/** Props lighter than this in total are cheaper as ordinary geometry than as a draw call of their own. */
const BAKE_TRIS = 20000;
/** Steps of the golden ratio give neighbouring copies clearly different outline ids. */
const GOLDEN = 0.381966;
/** What the shadow of a sign is made of. */
const BOARD: MatSpec = { color: '#ffffff' };

const UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();

const byLook = (p: Piece): string => (p.tile ? `tiles ${p.tile.stack.id}|${p.cls.kind}` : p.cls.key);
/** Shadows do not care for colours, only for whether the wind moves a thing. */
const byWind = (p: Piece): string => (p.cls.sway ? 'wind' : 'still');
/** Ink lines care for the shape, and for whether there is a back to see. */
const byBack = (p: Piece): string => `${p.cls.double}|${byWind(p)}`;
/** What may count as one plant or one sheet when it touches. */
const byGrowth = (p: Piece): string => `${p.cls.sway}|${p.cls.cloth}`;

export class TrackView {
  readonly root = new THREE.Group();
  /** One per MoverData, following its motion. Hang things on them if you like. */
  readonly movers: THREE.Object3D[] = [];

  private gfx: GfxRenderer;
  private track: TrackData;
  private lib = new MaterialLibrary();
  private signs: SignSet;
  private boxes: ItemBoxes;
  private kibbles: Kibbles;
  private audience: Spectators;
  /** The characters of the track (k.star). */
  readonly cast: Cast;
  private boards: Boards;
  private banner: FinishBanner | null = null;
  private rigid: RigidMatrices;
  private knockRow: number;
  private knockScale: Float32Array;
  private knockDirty = false;
  private lights: LightData[];
  private boundLights: { light: LightData; local: THREE.Vector3; mover: number }[] = [];
  private geometries = new Set<THREE.BufferGeometry>();
  private missing = new Set<string>();

  constructor(gfx: GfxRenderer, track: TrackData, o: TrackViewOptions = {}) {
    this.gfx = gfx;
    this.track = track;
    this.root.name = `track ${track.info.id}`;
    this.root.matrixAutoUpdate = false;
    // rows of the matrix texture: 0 stands still, then the movers, then the knockables
    this.knockRow = 1 + track.movers.length;
    this.rigid = new RigidMatrices(this.knockRow + track.knockables.length);
    this.knockScale = Float32Array.from(track.knockables, (k) => k.scale);
    for (const m of track.movers) {
      const carrier = new THREE.Object3D();
      carrier.name = m.name;
      carrier.matrixAutoUpdate = false;
      this.movers.push(carrier);
      this.root.add(carrier);
    }

    this.signs = buildSigns(track.signs, this.rigid.uniform);
    for (const m of this.signs.meshes) this.root.add(m);
    this.buildStatic();
    this.buildRigid();
    this.lights = this.bindLights();
    this.boxes = new ItemBoxes(track.itemBoxes, this.root);
    this.kibbles = new Kibbles(track.kibbles, this.root);
    this.audience = new Spectators(track.spectators, this.root);
    this.cast = new Cast(track, this.root, this.movers, gfx);
    this.boards = new Boards(track.boards ?? [], this.root, this.movers);
    const start = track.routes[0]?.samples[0];
    if (o.banner && start) {
      this.banner = new FinishBanner({ pos: start.pos, tan: start.tan, halfWidth: start.halfWidth, lineOnly: o.banner === 'line' });
      this.root.add(this.banner.root);
    }
    this.lib.fillTiles(gfx.gl);
    gfx.scene.add(this.root);
    gfx.lights = this.lights;
    this.update(0, 0, START);
  }

  private spec(name: string): MatSpec {
    const s = this.track.materials[name];
    if (s) return s;
    if (!this.missing.has(name)) console.warn(`track ${this.track.info.id}: no material called "${name}"`);
    this.missing.add(name);
    return { color: '#ff00ff' };
  }

  private add<T extends THREE.Mesh>(mesh: T, name: string, parent: THREE.Object3D = this.root): T {
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    parent.add(mesh);
    this.geometries.add(mesh.geometry);
    return mesh;
  }

  private piece(geo: GeoData, spec: MatSpec, o: Partial<Piece> = {}): Piece {
    const p = makePiece(geo, spec, o);
    if (p.cls.tiled) p.tile = this.lib.tile(spec);
    return p;
  }

  private material(p: Piece, mode: VertexMode): THREE.ShaderMaterial {
    const o = { mode, rigid: mode === 'rigid' ? this.rigid.uniform : undefined };
    return p.cls.flat || p.tile ? this.lib.shared(p.cls, p.spec, p.tile?.stack, o) : this.lib.get(p.spec, o);
  }

  private shadowMaterial(pieces: Piece[], mode: VertexMode): THREE.ShaderMaterial {
    return this.lib.shadow(mode, pieces.some((p) => p.cls.sway) ? 1 : 0, mode === 'rigid' ? this.rigid.uniform : undefined);
  }

  /** Invisible meshes that only the shadow maps see. */
  private addShadows(pieces: Piece[], mode: 'static' | 'rigid'): void {
    for (const list of mode === 'rigid' ? [pieces] : groupBy(pieces, byWind)) this.addBunches(list, packShadow(list), this.shadowMaterial(list, mode)).layers.set(SHADOW_LAYER);
  }

  /** Everything whose lines are only a matter of its shape is drawn for the ink pass in batches of its own, across all paints. */
  private addInk(pieces: Piece[], mode: 'static' | 'rigid'): void {
    for (const list of groupBy(pieces.filter((p) => p.cls.outlined), (p) => (mode === 'rigid' ? `${p.cls.double}` : byBack(p)))) {
      const mat = this.lib.ink(mode, list[0].cls.double, list.some((p) => p.cls.sway), mode === 'rigid' ? this.rigid.uniform : undefined);
      this.addBunches(list, packInk(list), mat);
    }
  }

  /** One mesh for things all over the track, of which only what is in sight gets drawn. */
  private addBunches(pieces: Piece[], geo: THREE.BufferGeometry, mat: THREE.ShaderMaterial): THREE.Mesh {
    const reach = pieces.some((p) => p.cls.sway) ? 2 : 0;
    if (pieces[0].obj === undefined) bunchByPlace(geo, reach); else bunchByThing(geo, this.rigid, reach);
    const mesh = this.add(new THREE.Mesh(geo, mat), mat.name); mesh.frustumCulled = false; return mesh;
  }

  // ---------------------------------------------------------------------------------------------- things that stand still

  private buildStatic(): void {
    const pieces: Piece[] = [], casters: Piece[] = [];
    const add = (p: Piece, shadow: boolean) => {
      pieces.push(p);
      if (shadow && p.cls.casts) casters.push(p);
    };
    for (const part of this.track.parts) add(this.piece(part.geo, this.spec(part.mat)), true);
    for (const prop of this.track.instanced) {
      const n = prop.matrices.length / 16, tris = prop.parts.reduce((t, p) => t + trisOf(p.geo), 0);
      if (!n || !tris) continue;
      if (n > 3 && n * tris > BAKE_TRIS) { this.buildInstanced(prop, n, tris); continue; }
      for (let i = 0; i < n; i++) {
        const matrix = new THREE.Matrix4().fromArray(prop.matrices, i * 16);
        const tint = prop.tints ? (Array.from(prop.tints.subarray(i * 3, i * 3 + 3)) as [number, number, number]) : undefined;
        for (const part of prop.parts) {
          const p = this.piece(part.geo, this.spec(part.mat), { matrix, tint, idShift: i * GOLDEN });
          if (p.cls.sway) p.roots = rootsOf(part.geo.position, matrix);
          add(p, prop.castShadow !== false);
        }
      }
    }
    for (const c of this.signs.casters) if (!c.row) casters.push(makePiece(c.geo, BOARD));

    for (const list of groupBy(pieces, byLook)) {
      const loose = list.filter((p) => p.cls.sway && !p.roots);
      for (const kin of groupBy(loose, byGrowth)) findRoots(kin);
      const mat = this.material(list[0], 'static');
      // what is drawn from back to front has to stay in smaller pieces
      const groups = list[0].cls.sorted ? groupByPlace(list, spotOf, 0, 60) : groupByPlace(list, spotOf, 10000, 60);
      for (const group of groups) this.add(new THREE.Mesh(packGeometry(group), mat), mat.name).userData.inked = list[0].cls.outlined;
    }
    this.addInk(pieces, 'static');
    this.addShadows(casters, 'static');
  }

  private buildInstanced(prop: InstancedProp, n: number, tris: number): void {
    const pieces = prop.parts.map((p) => this.piece(p.geo, this.spec(p.mat)));
    const layers: { geo: THREE.BufferGeometry; mat: THREE.ShaderMaterial; shadow: boolean }[] = [];
    for (const list of groupBy(pieces, byLook)) layers.push({ geo: packGeometry(list), mat: this.material(list[0], 'instanced'), shadow: false });
    if (prop.castShadow !== false) for (const list of groupBy(pieces.filter((p) => p.cls.casts), byWind)) {
      layers.push({ geo: packShadow(list), mat: this.shadowMaterial(list, 'instanced'), shadow: true });
    }
    const { matrices: M, tints } = prop, everyone = Array.from({ length: n }, (_, i) => i);
    const spot = (i: number): Spot => ({ x: M[i * 16 + 12], y: M[i * 16 + 13], z: M[i * 16 + 14], tris });
    for (const group of groupByPlace(everyone, spot, 16000, 90)) {
      const matrix = new THREE.InstancedBufferAttribute(pick(M, group, 16), 16);
      const color = tints ? new THREE.InstancedBufferAttribute(pick(tints, group, 3), 3) : null;
      for (const { geo, mat, shadow } of layers) {
        const mesh = this.add(new THREE.InstancedMesh(geo, mat, 0), `${mat.name} x${group.length}`);
        mesh.count = group.length;
        mesh.instanceMatrix = matrix;
        if (shadow) mesh.layers.set(SHADOW_LAYER);
        else mesh.instanceColor = color;
        mesh.computeBoundingSphere();
      }
    }
  }

  // ---------------------------------------------------------------------------------------------------- things that move

  private buildRigid(): void {
    const { movers, knockables, knockModels } = this.track, pieces: Piece[] = [], casters: Piece[] = [];
    movers.forEach((m, i) => {
      for (const part of m.parts) {
        const spec = this.spec(part.mat), p = this.piece(part.geo, spec, { obj: i + 1 });
        if (p.cls.transparent) { // has to be sorted by distance, so it rides along as a mesh of its own
          const own = this.piece(part.geo, spec, p.cls.sway ? { roots: rootsOf(part.geo.position, null) } : {});
          this.add(new THREE.Mesh(packGeometry([own]), this.material(own, 'static')), m.name, this.movers[i]);
          continue;
        }
        pieces.push(p);
        if (m.castShadow !== false && p.cls.casts) casters.push(p);
      }
    });
    for (const s of this.signs.casters) if (s.row) casters.push(makePiece(s.geo, BOARD, { obj: s.row }));

    // a colour repaints the parts that were left white (the mug, not the tea in it); if there are none, it tints the whole thing
    const white = new Map(Object.entries(knockModels).map(([kind, m]) => [kind, m.parts.filter((q) => isWhite(this.spec(q.mat).color))]));
    const c = new THREE.Color();
    knockables.forEach((k, i) => {
      const bare = white.get(k.kind);
      if (!bare) return;
      if (k.color) c.set(k.color);
      for (const part of knockModels[k.kind].parts) {
        const painted = k.color && (!bare.length || bare.includes(part));
        const p = this.piece(part.geo, this.spec(part.mat), { obj: this.knockRow + i, tint: painted ? [c.r, c.g, c.b] : undefined });
        pieces.push(p);
        if (p.cls.casts) casters.push(p);
      }
    });

    for (const list of groupBy(pieces, byLook)) {
      this.addBunches(list, packGeometry(list), this.material(list[0], 'rigid')).userData.inked = list[0].cls.outlined;
    }
    this.addInk(pieces, 'rigid');
    if (casters.length) this.addShadows(casters, 'rigid');
    knockables.forEach((k, i) => this.setKnockable(i, _p.fromArray(k.pos), _q.setFromAxisAngle(UP, k.yaw)));
  }

  /** Lights on movers get a position of their own to move, and a phase: the default one depends on the position. */
  private bindLights(): LightData[] {
    return this.track.lights.map((l) => {
      if (l.mover === undefined) return l;
      const light: LightData = { ...l, pos: [...l.pos], phase: l.phase ?? l.pos[0] * 1.7 + l.pos[2] };
      this.boundLights.push({ light, local: new THREE.Vector3(...l.pos), mover: l.mover });
      return light;
    });
  }

  // ----------------------------------------------------------------------------------------------------------- per frame

  update(raceTime: number, dt: number, ctx: MotionContext): void {
    const { movers } = this.track, fps = this.track.style.onTwos ?? 0;
    // stop motion: scenery holds its pose; what cats can stand on stays smooth, or they would skate on it
    const held = fps > 0 ? (Math.floor(raceTime * fps) + 0.5) / fps : raceTime;
    for (let i = 0; i < movers.length; i++) {
      const m = movers[i], o = this.movers[i];
      m.motion(m.collision ? raceTime : held, o.position, o.quaternion, ctx);
      o.matrix.compose(o.position, o.quaternion, ONE);
      o.matrixWorldNeedsUpdate = true;
      this.rigid.set(i + 1, o.matrix);
    }
    if (movers.length || this.knockDirty) this.rigid.upload();
    this.knockDirty = false;
    for (const b of this.boundLights) _p.copy(b.local).applyMatrix4(this.movers[b.mover].matrix).toArray(b.light.pos);
    this.boxes.update(held, dt, this.movers);
    this.kibbles.update(dt);
    const drawn = this.track.style.cel ? held : raceTime; // a cartoon draws the audience by hand as well
    this.audience.update(drawn, dt);
    this.cast.update(raceTime, dt, ctx);
    this.boards.update(drawn, ctx);
    this.banner?.final(ctx.finalT >= 0);
  }

  /** Item boxes vanish at once (the burst belongs to the effects) and grow back with a bounce. */
  setBox(i: number, visible: boolean): void { this.boxes.set(i, visible); }
  setKibble(i: number, visible: boolean): void { this.kibbles.set(i, visible); }

  /** Whom the audience follows with its eyes. Pass live vectors once; they are read every frame. */
  watch(racers: readonly THREE.Vector3[]): void { this.audience.watch(racers); this.cast.watch(racers); }

  setKnockable(i: number, pos: THREE.Vector3, quat: THREE.Quaternion): void {
    this.rigid.set(this.knockRow + i, _m.compose(pos, quat, _s.setScalar(this.knockScale[i])));
    this.knockDirty = true;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); });
    for (const g of this.geometries) g.dispose();
    for (const owned of [this.signs, this.boxes, this.kibbles, this.audience, this.cast, this.boards, this.banner, this.lib, this.rigid]) owned?.dispose();
    if (this.gfx.lights === this.lights) this.gfx.lights = [];
  }
}

function isWhite(hex: string): boolean {
  const { r, g, b } = new THREE.Color(hex), lo = Math.min(r, g, b);
  return lo > 0.72 && Math.max(r, g, b) - lo < 0.2;
}

/** Items with the same key, in the order the keys first appear. */
function groupBy<T>(items: T[], key: (t: T) => string): T[][] {
  const out = new Map<string, T[]>();
  for (const t of items) {
    const k = key(t), list = out.get(k);
    if (list) list.push(t);
    else out.set(k, [t]);
  }
  return [...out.values()];
}

/** The entries `which` of a flat array that has `size` numbers per entry. */
function pick(data: Float32Array, which: number[], size: number): Float32Array {
  const out = new Float32Array(which.length * size);
  which.forEach((i, k) => out.set(data.subarray(i * size, (i + 1) * size), k * size));
  return out;
}

/** Roots for geometry whose own origin is where it grows (or hangs) from. */
function rootsOf(position: Float32Array, m: THREE.Matrix4 | null): Float32Array {
  const out = new Float32Array(position.length), e = m?.elements, scale = e ? Math.hypot(e[4], e[5], e[6]) : 1;
  for (let i = 0; i < position.length; i += 3) {
    out[i] = position[i + 1] * scale;
    out[i + 1] = e ? e[12] : 0;
    out[i + 2] = e ? e[14] : 0;
  }
  return out;
}
