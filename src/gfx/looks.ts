// A track can wear several looks (StyleSpec.looks): morning and night, black and white and colour. Everything that differs between them is numbers in uniforms, so one
// melts into the other without a single new shader; what is no number (hatching, kinds of clouds, code) is the same in all of them.
import * as THREE from 'three';
import type { CelSpec, DeepPartial, StyleSpec, WearContext } from '../core/types.ts';
import type { Fog, FogSpec } from './fog.ts';
import { FOG } from './fog.ts';
import type { Sky } from './sky.ts';
import { makeStyle } from './style.ts';
import { G } from './toon.ts';

/** What a view wears: so much (0..1) of look `b`, the rest of look `a`. 0 is the style itself, then the looks in the order they are written down. */
export interface Worn { a: number; b: number; k: number }
/** The places of a frame that take their numbers from a style. */
export interface Targets { ink: Record<string, THREE.IUniform>; grade: Record<string, THREE.IUniform>; sky: Sky; fog: Fog | null; /** What the renderer reads itself. */ live: StyleSpec }

const col = new THREE.Color(), black = new THREE.Color(0, 0, 0), rgb = (hex = '#ffffff', k = 1): number[] => col.set(hex).multiplyScalar(k).toArray();
const unit = (v: readonly number[]): number[] => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
type Row = [read: (s: StyleSpec) => number[], write: (x: Float32Array, i: number, t: Targets) => void];
const FOG_NUMBERS = ['floor', 'low', 'top', 'density', 'foot', 'swell', 'swellSize', 'wisp', 'wispSize', 'patch', 'bank', 'close', 'reach', 'vault', 'drift', 'fray', 'shafts', 'far', 'clear'] as const satisfies readonly (keyof FogSpec)[];
const FOG_PAINT = ['lit', 'shade', 'glow'] as const, mist = (s: StyleSpec): FogSpec => ({ ...FOG, ...s.mist, ...(s.mist ? {} : { density: 0 }) } as FogSpec);

/** Without `cel` nobody reads these. */
const NO_CEL: CelSpec = { world: '#ffffff', fur: '#ffffff', cloth: '#ffffff', deep: 0, gloss: 0, paint: 0, edge: 0, dots: 0, line: 1, brush: 1, swell: 0, glow: 0, film: 0, streaks: 0, rays: 0, stretch: 0 };
const cel = (s: StyleSpec): CelSpec => s.cel ?? NO_CEL;

const ROWS: Row[] = [
  [(s) => unit(s.sun.dir), (x, i, t) => { G.uSunDir.value.fromArray(x, i).normalize(); t.sky.mesh.material.uniforms.uSunward.value.copy(G.uSunDir.value); }],
  [(s) => rgb(s.sun.color, s.sun.intensity), (x, i) => { G.uSunColor.value.fromArray(x, i); }],
  [(s) => rgb(s.sun.shadow), (x, i, t) => { G.uShadowColor.value.fromArray(x, i); t.ink.uAoColor.value.fromArray(x, i).lerp(black, 0.25); }],
  [(s) => [s.sun.shadowStrength, s.sun.intensity], (x, i, t) => { G.uShadowStrength.value = t.live.sun.shadowStrength = x[i]; t.live.sun.intensity = x[i + 1]; }],
  [(s) => rgb(s.ambient.sky, s.ambient.intensity), (x, i) => { G.uAmbSky.value.fromArray(x, i); }],
  [(s) => rgb(s.ambient.ground, s.ambient.intensity), (x, i) => { G.uAmbGround.value.fromArray(x, i); }],
  [(s) => [Math.max(0.004, s.shade.softness), s.shade.wobble, s.shade.brush, s.shade.hatchStrength, s.shade.rim, s.shade.ao], (x, i, t) => { const u = G.uShade.value, h = G.uHatch.value; u.y = x[i]; u.z = x[i + 1]; u.w = x[i + 2]; h.z = x[i + 3]; h.w = x[i + 4]; t.live.shade.ao = x[i + 5]; }],
  [(s) => rgb(s.shade.rimColor), (x, i) => { G.uRimColor.value.fromArray(x, i); }],
  [(s) => rgb(s.fog.color), (x, i) => { G.uFogColor.value.fromArray(x, i); }],
  [(s) => [s.fog.near, s.fog.far, s.fog.max ?? 1, s.fog.height ?? -1e4, s.fog.heightFade ?? 0], (x, i) => { G.uFog.value.fromArray(x, i); G.uFogHeightFade.value = x[i + 4]; }],
  [(s) => { const w = s.wind ?? { dir: [1, 0, 0] as const, strength: 0.5 }; return unit(w.dir).map((v) => v * w.strength); }, (x, i) => { G.uWind.value.fromArray(x, i); }],
  [(s) => rgb(s.ink.color), (x, i, t) => { t.ink.uInkColor.value.fromArray(x, i); }],
  [(s) => [s.ink.width, s.ink.strength, s.ink.wobble, s.ink.boil], (x, i, t) => { t.ink.uInkA.value.fromArray(x, i); t.live.ink.width = x[i]; t.live.ink.strength = x[i + 1]; }],
  [(s) => [s.ink.depth, s.ink.normal, s.ink.id, s.ink.glow ?? 0], (x, i, t) => { t.ink.uInkB.value.fromArray(x, i); }],
  [(s) => [s.ink.fadeNear ?? 90, s.ink.fadeFar ?? 420], (x, i, t) => { t.ink.uInkFade.value.fromArray(x, i); }],
  [(s) => [s.bloom.strength, s.bloom.threshold, s.bloom.radius], (x, i, t) => { const b = t.live.bloom; b.strength = x[i]; b.threshold = x[i + 1]; b.radius = x[i + 2]; }],
  [(s) => [s.grade.exposure, s.grade.contrast, s.grade.saturation, s.grade.temperature], (x, i, t) => { t.grade.uGradeA.value.fromArray(x, i); }],
  [(s) => [s.grade.vignette, s.grade.paper, s.grade.grain, s.grade.chroma], (x, i, t) => { t.grade.uGradeB.value.fromArray(x, i); }],
  [(s) => rgb(s.grade.tint), (x, i, t) => { t.grade.uTint.value.fromArray(x, i); }],
  ...(['top', 'mid', 'bottom'] as const).map((k, n): Row => [(s) => rgb(s.sky[k]), (x, i, t) => { t.sky.mesh.material.uniforms[['uTop', 'uMid', 'uBot'][n]].value.fromArray(x, i); }]),
  [(s) => rgb(s.sky.clouds?.color), (x, i, t) => { t.sky.mesh.material.uniforms.uCloud.value.fromArray(x, i); }],
  [(s) => rgb(s.sky.clouds?.shadow), (x, i, t) => { t.sky.mesh.material.uniforms.uCloudShade.value.fromArray(x, i); }],
  [(s) => rgb(s.sky.stars?.color), (x, i, t) => { t.sky.mesh.material.uniforms.uStar.value.fromArray(x, i); }],
  [(s) => rgb(s.sky.disc?.color), (x, i, t) => { t.sky.mesh.material.uniforms.uDisc.value.fromArray(x, i); }],
  [(s) => [...unit(s.sky.disc?.dir ?? [0, 1, 0]), s.sky.disc?.size ?? 0.06], (x, i, t) => { const d = t.sky.mesh.material.uniforms.uDiscDir.value as THREE.Vector4, l = Math.hypot(x[i], x[i + 1], x[i + 2]) || 1; d.set(x[i] / l, x[i + 1] / l, x[i + 2] / l, x[i + 3]); }],
  [(s) => [s.sky.disc?.glow ?? 0.5, s.sky.clouds?.amount ?? 0, s.sky.stars?.amount ?? 0], (x, i, t) => { const u = t.sky.mesh.material.uniforms; u.uDiscGlow.value = x[i]; u.uCloudAmt.value = x[i + 1]; u.uStarAmt.value = x[i + 2]; }],
  [(s) => { const c = cel(s); return [c.deep, c.gloss, c.paint, c.edge]; }, (x, i) => { G.uCel.value.fromArray(x, i); }],
  ...(['world', 'fur', 'cloth'] as const).map((k, n): Row => [(s) => rgb(cel(s)[k]), (x, i) => { [G.uCelWorld, G.uCelFur, G.uCelCloth][n].value.fromArray(x, i); }]),
  [(s) => { const c = cel(s); return [c.line, c.glow, c.film, c.streaks]; }, (x, i, t) => { t.ink.uCelB.value.fromArray(x, i); }],
  [(s) => { const c = cel(s); return [c.brush, c.swell, c.edge, c.dots, c.rays]; }, (x, i, t) => { t.ink.uCelC.value.set(x[i], x[i + 1], x[i + 2]); G.uCelDots.value = x[i + 3]; t.sky.mesh.material.uniforms.uRays.value = x[i + 4]; }],
  [(s) => FOG_NUMBERS.map((k) => mist(s)[k]), (x, i, t) => { if (t.fog) FOG_NUMBERS.forEach((k, n) => { t.fog!.spec[k] = x[i + n]; }); }],
  [(s) => FOG_PAINT.flatMap((k) => rgb(mist(s)[k])), (x, i, t) => { if (t.fog) FOG_PAINT.forEach((k, n) => { t.fog!.paint[k].fromArray(x, i + n * 3); }); }],
];

const pack = (s: StyleSpec): Float32Array => Float32Array.from(ROWS.flatMap(([read]) => read(s)));
const LENGTHS = (s: StyleSpec): number[] => ROWS.map(([read]) => read(s).length);

/** The style with everything in it that any of its looks needs: what a look does not have is there and cannot be seen. Its shaders are the shaders of all of them. */
function widen(s: StyleSpec, all: readonly StyleSpec[]): StyleSpec {
  const has = <K extends 'clouds' | 'stars' | 'disc'>(k: K): StyleSpec['sky'][K] => s.sky[k] ?? all.find((x) => x.sky[k])?.sky[k], { sky } = s, clouds = has('clouds'), stars = has('stars'), disc = has('disc'), fog = s.mist ?? all.find((x) => x.mist)?.mist;
  return { ...s, sky: { ...sky, ...(clouds ? { clouds: sky.clouds ?? { ...clouds, amount: -0.1 } } : {}), ...(stars ? { stars: sky.stars ?? { ...stars, amount: 0 } } : {}), ...(disc ? { disc: sky.disc ?? { ...disc, size: 0.0005, glow: 0 } } : {}) }, ...(fog ? { mist: s.mist ?? { ...fog, density: 0 } } : {}) };
}

/** All looks of one style, ready to be put on. */
export class Wardrobe {
  readonly names: string[]; readonly style: StyleSpec; private packs: Float32Array[]; private lengths: number[]; private now: Float32Array;
  constructor(s: StyleSpec) {
    const own = Object.entries(s.looks ?? {}), all = own.map(([, x]) => makeStyle(s as DeepPartial<StyleSpec>, x)), every = [s, ...all]; if (own.length > 4) throw new Error('A style has room for four looks besides itself');
    this.names = ['', ...own.map(([k]) => k)]; const wide = widen(s, all); this.style = { ...wide, sun: { ...wide.sun }, shade: { ...wide.shade }, ink: { ...wide.ink }, bloom: { ...wide.bloom } }; this.packs = every.map((x) => pack(widen(x, every))); this.lengths = LENGTHS(s); this.now = new Float32Array(this.packs[0].length);
  }
  /** Puts it on: everything that is drawn from now on looks like this. */
  wear(w: Worn, t: Omit<Targets, 'live'>): void {
    const a = this.packs[w.a] ?? this.packs[0], b = this.packs[w.b] ?? this.packs[0], { k } = w, x = this.now, to = { ...t, live: this.style }; for (let i = 0; i < x.length; i++) x[i] = a[i] + (b[i] - a[i]) * k;
    let i = 0; ROWS.forEach(([, write], n) => { write(x, i, to); i += this.lengths[n]; }); shareOf(w, G.uWear.value);
  }
}

/** The share of every look but the first, for shaders: uWear. */
function shareOf(w: Worn, out: THREE.Vector4): void { out.set(0, 0, 0, 0); if (w.a) out.setComponent(w.a - 1, 1 - w.k); if (w.b) out.setComponent(w.b - 1, out.getComponent(w.b - 1) + w.k); }

/** Follows one view through the looks of a style: asks `wear`, and lets one melt into the next. */
export class Dresser {
  private style: StyleSpec; private names: string[]; private worn: Worn = { a: 0, b: 0, k: 0 }; private fresh = true;
  constructor(style: StyleSpec) { this.style = style; this.names = ['', ...Object.keys(style.looks ?? {})]; }
  /** Somebody else is being looked at: no melting, that would be a different place all of a sudden. */
  cut(): void { this.fresh = true; }
  look(c: WearContext, dt: number): Worn {
    const { style: s, worn: w } = this, at = (name: string): number => { const i = this.names.indexOf(name); if (i < 0) throw new Error(`style.wear: there is no look called '${name}'`); return i; }, want = s.wear?.(c) ?? '';
    if (typeof want !== 'string') { w.a = at(want[0]); w.b = at(want[1]); w.k = Math.min(1, Math.max(0, want[2])); this.fresh = false; return w; }
    const to = at(want), step = dt / Math.max(0.01, s.fade ?? 2.5); if (this.fresh) { w.a = w.b = to; w.k = 1; this.fresh = false; return w; }
    if (w.b !== to) { if (w.a === to) { w.a = w.b; w.b = to; w.k = 1 - w.k; } else if (w.k >= 1) { w.a = w.b; w.b = to; w.k = 0; } } // halfway into something else: finish that first
    w.k = Math.min(1, w.k + step * (w.b !== to ? 3 : 1)); return w;
  }
}
