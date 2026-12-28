// MatSpec (plain data written by the tracks) -> toon materials. Also owns the vertex-side tricks every piece of the world
// shares: packed colours, the wind, matrices fetched from a texture, and shadow casters that move exactly like what casts them.
import * as THREE from 'three';
import type { MatSpec, TexName } from '../core/types.ts';
import { createInkMaterial, createToonMaterial, G, newInkId, type CelKind } from './toon.ts';
import { getTexture } from './textures.ts';
import { TileStacks, type TilePlace, type TileStack } from './tiles.ts';
import { TEX_INFO } from './texinfo.ts';

/**
 * How the geometry carries its extras:
 *  'plain'      an ordinary BufferGeometry; pass `tint` / `ids` if it has float aColor / aId
 *  'static'     packed by batch.ts, already in world space
 *  'instanced'  packed by batch.ts, drawn with an InstancedMesh
 *  'rigid'      packed by batch.ts, every vertex names the row of a matrix texture that moves it (see RigidMatrices)
 */
export type VertexMode = 'plain' | 'static' | 'instanced' | 'rigid';

export interface MaterialOptions {
  mode?: VertexMode;
  tint?: boolean;
  ids?: boolean;
  /** Outline id when the geometry has none. */
  id?: number;
  /** Matrix texture for mode 'rigid'. */
  rigid?: THREE.IUniform<THREE.Texture | null>;
  /** Extra shader code on top of the spec (hooks as in createToonMaterial). `name` tells such materials apart. */
  extra?: { name: string; uniforms?: Record<string, THREE.IUniform>; fragmentPars?: string; surfaceHook?: string };
}

/** Packed colours are square roots of linear light, so eight bits are plenty even in the dark; 180 means exactly 1. */
export const PACK_ONE = 180;
export const UNPACK = '2.0069444'; // (255 / PACK_ONE)^2: colour = packed * packed * UNPACK

const CLOTH: ReadonlySet<TexName> = new Set<TexName>([
  'fabric', 'gingham', 'stripes', 'dots', 'plaid', 'knit', 'rug', 'paper', 'notebook', 'newspaper', 'giftwrap', 'poster',
]);
/** Cloth hangs and ripples; everything else that sways grows from its base and bends. */
const isCloth = (s: MatSpec): boolean => s.foot === 'cloth' || s.foot === 'paper' || (!!s.tex && CLOTH.has(s.tex));

/**
 * Thin two-sided greenery. Lit like the ground it grows from (blades have no meaningful normal) and inked lightly, or a lawn
 * would turn black.
 */
const isLeafy = (s: MatSpec): boolean => !!s.double && !!s.sway && !isCloth(s) && (s.shade ?? 'toon') === 'toon';
const LEAFY_BY = (k: string): string => `N = normalize(N + vec3(0.,1.9*${k},0.));`, LEAFY = LEAFY_BY('1.');
/** Seen from its edge a leaf is thinner than a pixel, and would leave a trail of dots instead of a line. */
const LEAF_INK = '{ vec3 dx = dFdx(vWorld), dy = dFdy(vWorld); ink *= smoothstep(.09, .01, max(dot(dx,dx), dot(dy,dy))); }';
/** The world is drawn a little lighter than the cats and the pickups: the heaviest lines belong to them. */
export const inkOf = (s: MatSpec): number => s.ink ?? (isLeafy(s) ? 0.45 : 0.84);

// ------------------------------------------------------------------------------------------------------ vertex chunks

/** For materials built elsewhere: declarations and vertex hook of mode 'rigid'. */
export const RIGID_PARS = /* glsl */ `
uniform highp sampler2D uRigid; in float aObj;
void rigidAt(out mat3 R, out vec3 T){
  int i = int(aObj + .5); ivec2 p = ivec2((i & 255)*3, i >> 8);
  vec4 a = texelFetch(uRigid, p, 0), b = texelFetch(uRigid, p + ivec2(1,0), 0), c = texelFetch(uRigid, p + ivec2(2,0), 0);
  R = transpose(mat3(a.xyz, b.xyz, c.xyz)); T = vec3(a.w, b.w, c.w);
}`;

export const RIGID_HOOK = '{ mat3 R; vec3 T; rigidAt(R, T); transformed = R*transformed + T; objectNormal = R*objectNormal; }';

/**
 * Declares swayAmt (how much the wind moves it, negative for cloth), swayRoot (world) and swayH (signed height above it) wherever the vertex comes from.
 * Packed geometry brings its strength along, so a lawn, a hedge and a flag can share a draw call.
 */
const swayPars = (mode: VertexMode): string => `${mode === 'plain' ? 'uniform float uSwayAmt;' : 'in float aWind;'} ${mode === 'static' ? 'in vec3 aSway;' : ''}`;
/** Strength of the wind as the shaders want it. */
export const windOf = (c: { sway: number; cloth: boolean }): number => (c.cloth ? -c.sway : c.sway);

function vertexHook(mode: VertexMode, sway: boolean, use: 'paint' | 'ink' | 'shadow'): string {
  let s = '';
  if (sway) s += `float swayH = position.y, swayAmt = ${mode === 'plain' ? 'uSwayAmt' : 'aWind'}; vec3 swayRoot = vec3(0.);\n`;
  if (mode === 'static' && sway) s += 'swayH = aSway.x; swayRoot = vec3(aSway.y, 0., aSway.z);\n';
  if (mode === 'rigid') {
    s += `${RIGID_HOOK}\n`;
    if (sway) s += '{ mat3 R; vec3 T; rigidAt(R, T); swayH *= length(R[1]); swayRoot = T; }\n';
    if (use !== 'shadow') s += 'vId = fract(vId + aObj*.3819660);\n'; // neighbours in a row get different outline ids
  }
  if (mode !== 'plain' && use === 'paint') s += `vTint = aColor*aColor*${UNPACK};`;
  return s;
}

/**
 * Wind. Plants bend from the root in gusts that wander over the map; cloth carries two crossing waves, so no sheet hangs dead
 * however it is turned, and its normals follow, so light and shade run across it.
 */
function worldHook(mode: VertexMode): string {
  const root = mode === 'instanced' || mode === 'plain' ? 'swayH *= length(im[1].xyz); swayRoot = im[3].xyz;' : '';
  return `{ ${root}
    float s = abs(swayH);
    vec3 wd = normalize(uWind + vec3(1e-4,0.,0.)), side = vec3(-wd.z, 0., wd.x);
    float ph = dot(swayRoot.xz, vec2(.37,.23)), gust = .62 + .38*sin(uTime*.6 - dot(swayRoot.xz, wd.xz)*.045);
    float amt = abs(swayAmt)*s*length(uWind)*gust;
    if(swayAmt < 0.){ ${RIPPLE} } else { ${BEND} }
  }`;
}

const RIPPLE = `
    vec2 k1 = vec2(.82,.63), k2 = vec2(.55,-.95);
    float a1 = dot(wp.xz, k1) - s*.75 + uTime*2.6 + ph, a2 = dot(wp.xz, k2) - s*1.15 + uTime*3.4 + ph*1.7;
    wp.xyz += wd*amt*(.55 + .75*sin(a1)) + side*amt*.6*sin(a2);
    wp.y += .1*amt*abs(sin(a1));
    float d1 = amt*.75*cos(a1), d2 = amt*.6*cos(a2), up = swayH < 0. ? -1. : 1.;
    vec3 g1 = vec3(k1.x*d1, -up*.75*d1, k1.y*d1), g2 = vec3(k2.x*d2, -up*1.15*d2, k2.y*d2);
    wn = normalize(wn);
    wn -= g1*dot(wd, wn) + g2*dot(side, wn);`;

const BEND = `
    float b = sin(uTime*1.7 + ph) + .4*sin(uTime*4.1 + ph*2.7 + s*.8);
    wp.xyz += wd*amt*(.4 + .6*b) + side*amt*.3*sin(uTime*2.3 + ph*1.9 + s*.6);
    wp.y -= .14*amt*abs(b);`;

// ------------------------------------------------------------------------------------------------------ surface chunks

/**
 * With a texture the glow follows the paint. With an emissiveColor only what is painted in that colour lights up: the windows of a
 * facade, not the wall. Paint is judged by how far it is on the way from the ground colour to the light colour, so a cream wall
 * with cream-coloured light in its windows still works.
 */
const EMISSIVE_ALL = 'emissive = albedo * uEmissive;';
const EMISSIVE_KEY = `{ vec3 ground = sqrt(uColor), way = sqrt(uEmissiveColor) - ground, here = sqrt(albedo/max(vTint, vec3(.05))) - ground;
  float along = dot(here, way)/max(dot(way, way), .02), off = length(here - along*way)/max(length(way), .15);
  emissive = uEmissiveColor*uEmissive*smoothstep(.6, .9, along)*smoothstep(.8, .4, off); }`;

/** What shares a material carries its highlight, ink and glow per vertex. */
const SHARED_VERT = 'in vec4 aMat; out vec4 vMat;';
const SHARED_FRAG = 'in vec4 vMat;';
const GLOW = '(vMat.z + vMat.w/255.)*8.';

/**
 * Tiles also bring their scale and their layer. By the time the surface hook can look them up, toon.ts has already put its brush
 * marks on the colour. So the vertices send a pure red ahead, which arrives as k*(1-t, 0, t): k is how light a mark is, t how far
 * it turns the hue. Then the tile gets the same marks. (A world hook, because the tint of an instance comes after the vertex hook.)
 */
const TILE_VERT = 'in vec2 aTile; out vec3 vTile, vTone;';
const TILE_WORLD = 'vTile = vec3(uv/aTile.x, aTile.y); vTone = vTint; vTint = vec3(1.,0.,0.);';
const TILE_FRAG = 'uniform highp sampler2DArray uTiles; in vec3 vTile, vTone;';
const TILE_PAINT = `{
  #ifdef CEL
  vec3 paint = texture(uTiles, vTile, SIMPLER).rgb; albedo = gouache(paint*vTone, vUvw + vId*31.);
  #else
  float k = albedo.r + albedo.b, t = albedo.b/k;
  albedo = texture(uTiles, vTile).rgb*vTone*k;
  albedo = mix(albedo, albedo.gbr, t);
  #endif
}`;

/** The inner block lets a body reuse the names of the parameters (`float n = noise(...)`). */
const matHook = (body: string): string => `void matHook(inout vec3 albedo, inout vec3 emissive, inout float alpha, vec2 uv, vec3 wpos, vec3 n, float time){ { ${body} } }`;

// ------------------------------------------------------------------------------------------------------ the library

/** How a spec can be drawn. Things with the same key can be merged. */
export interface MatClass {
  key: string;
  /** What a material needs to know to be shared by many specs. */
  kind: string;
  /** Just a colour: shares its material with all others of its kind. */
  flat: boolean;
  /** Just a painted tile: could share a material with its kind if the tile lived in a stack (see tiles.ts). */
  tiled: boolean;
  transparent: boolean;
  /** Has to be drawn from back to front. Light that is only added to the picture does not care. */
  sorted: boolean;
  /** Throws a shadow. */
  casts: boolean;
  /** Its ink lines depend on nothing but its shape, so they can be merged with those of any other paint. */
  outlined: boolean;
  sway: number;
  cloth: boolean;
  double: boolean;
  leafy: boolean;
}

export function classify(s: MatSpec): MatClass {
  const shade = s.shade ?? 'toon', alpha = s.alpha ?? 1;
  const transparent = shade === 'glass' || shade === 'holo' || alpha < 1;
  const sway = s.sway ?? 0, cloth = sway > 0 && isCloth(s), double = !!s.double, leafy = isLeafy(s);
  const ownGlow = !!s.emissive && !!s.emissiveColor && shade !== 'glow', sameGlow = s.emissiveColor?.toLowerCase() === s.color.toLowerCase();
  const simple = !s.glsl && !transparent && shade !== 'water';
  const flat = simple && !s.tex && (!ownGlow || sameGlow), tiled = simple && !!s.tex && !ownGlow && !s.scroll;
  const kind = `${shade}|${double ? 2 : 1}|${leafy ? 'leaves' : sway ? 'wind' : 'still'}`, key = flat ? `flat|${kind}` : specKey(s);
  return { key, kind, flat, tiled, transparent, sorted: transparent && shade !== 'holo', casts: !transparent && shade !== 'water' && shade !== 'glow', outlined: !transparent && shade !== 'water' && !/\bdiscard\b/.test(s.glsl ?? ''), sway, cloth, double, leafy };
}

const FIELDS = [
  'shade', 'tex', 'color', 'color2', 'color3', 'scale', 'emissive', 'emissiveColor', 'spec', 'alpha', 'double', 'ink', 'scroll', 'sway', 'glsl', 'pars',
] as const;
const specKey = (s: MatSpec): string => FIELDS.map((f) => s[f] ?? '').join('|') + (s.sway ? (isCloth(s) ? '|c' : '|p') : '');

/** World units per tile. Without a texture `uv` in a glsl hook is simply world units. */
export const scaleOf = (s: MatSpec): number => s.scale ?? (s.tex ? TEX_INFO[s.tex].scale : 1);

const textureOf = (s: MatSpec): THREE.CanvasTexture | null =>
  s.tex ? getTexture({ tex: s.tex, color: s.color, color2: s.color2, color3: s.color3, scale: scaleOf(s) }) : null;

/** In the animated look the scenery is a painting, and whatever can move in it a cel. */
const celOf = (mode: VertexMode, leaves: boolean): CelKind => (mode === 'rigid' ? 'thing' : leaves ? 'leaves' : 'world'), GREENS = /hedge|leaves|petal|moss/;
/** What moves takes the brushwork of its shades along. */
const ridesOf = (mode: VertexMode): { RIDES: 1 } | undefined => (mode === 'rigid' ? { RIDES: 1 } : undefined);

/** Creates each material once. One per owner (a track, the item view...), so everything can be thrown away together. */
export class MaterialLibrary {
  private mats = new Map<string, THREE.ShaderMaterial>();
  private textures = new Set<THREE.Texture>();
  private tiles = new TileStacks();
  private places = new Map<MatSpec, TilePlace>();

  /** A material that honours every field of the spec. */
  get(spec: MatSpec, o: MaterialOptions = {}): THREE.ShaderMaterial {
    const mode = o.mode ?? 'plain';
    const key = `${mode}|${o.tint ? 1 : 0}${o.ids ? 1 : 0}|${o.id ?? ''}|${o.extra?.name ?? ''}|${specKey(spec)}`;
    return this.mats.get(key) ?? this.keep(key, this.build(spec, mode, o));
  }

  /** Books a place in the stacks for the texture of a spec that is just a tile. */
  tile(spec: MatSpec): TilePlace {
    let place = this.places.get(spec);
    if (!place) this.places.set(spec, place = this.tiles.place(textureOf(spec)!));
    return place;
  }

  /** Makes the stacks. Call once, when all tiles are booked. */
  fillTiles(gl: THREE.WebGLRenderer): void { this.tiles.fill(gl); }

  /** The material shared by all flat colours of one kind, or by all tiles of one kind in a stack (see classify). */
  shared(cls: MatClass, spec: MatSpec, stack: TileStack | undefined, o: MaterialOptions): THREE.ShaderMaterial {
    const mode = o.mode ?? 'static', key = `${stack ? `tiles ${stack.id}` : 'flat'}|${cls.kind}|${mode}`, had = this.mats.get(key);
    if (had) return had;
    const shade = spec.shade ?? 'toon', sway = cls.sway > 0;
    return this.keep(key, createToonMaterial({
      name: `world ${key}`, cel: celOf(mode, cls.leafy), defines: ridesOf(mode), shade, color: '#ffffff', scale: 1, tint: true, ids: true,
      side: cls.double ? THREE.DoubleSide : THREE.FrontSide,
      uniforms: {
        ...(stack ? { uTiles: stack.uniform } : null), ...(o.rigid ? { uRigid: o.rigid } : null),
      },
      vertexPars: `${SHARED_VERT}\n${stack ? TILE_VERT : ''}\n${mode === 'rigid' ? RIGID_PARS : ''}\n${sway ? swayPars(mode) : ''}`,
      vertexHook: `${vertexHook(mode, sway, 'paint')} vMat = aMat;`,
      worldHook: `${sway ? worldHook(mode) : ''} ${stack ? TILE_WORLD : ''}`,
      fragmentPars: `${SHARED_FRAG} ${stack ? TILE_FRAG : ''}`,
      surfaceHook: `${stack ? TILE_PAINT : ''} ${cls.leafy ? LEAFY : ''} spec = vMat.x; ink = vMat.y; ${cls.leafy ? LEAF_INK : ''}
        ${shade === 'glow' ? `albedo *= 1. + ${GLOW};` : `emissive = albedo*${GLOW};`}`,
      infoHook: `${cls.leafy ? LEAFY : ''} ink = vMat.y; ${cls.leafy ? LEAF_INK : ''}`,
    }));
  }

  private build(spec: MatSpec, mode: VertexMode, o: MaterialOptions): THREE.ShaderMaterial {
    const shade = spec.shade ?? 'toon', packed = mode !== 'plain', sway = (spec.sway ?? 0) > 0;
    const map = textureOf(spec);
    if (map) this.textures.add(map);
    let surface = isLeafy(spec) ? LEAFY : '';
    if (map && spec.emissive && shade !== 'glow' && shade !== 'holo') surface += spec.emissiveColor ? EMISSIVE_KEY : EMISSIVE_ALL;
    if (spec.glsl) surface += 'matHook(albedo, emissive, alpha, uv, vWorld, N, uTime);';
    surface += (isLeafy(spec) ? LEAF_INK : '') + (o.extra?.surfaceHook ?? '');
    return createToonMaterial({
      name: o.extra?.name ?? `world ${spec.tex ?? spec.color} ${shade} ${mode}`, cel: celOf(mode, isLeafy(spec) || GREENS.test(`${spec.tex} ${spec.foot}`)), defines: ridesOf(mode), shade, map,
      color: spec.color, scale: scaleOf(spec),
      scroll: spec.scroll, emissive: spec.emissive, emissiveColor: spec.emissiveColor, spec: spec.spec,
      alpha: spec.alpha ?? (shade === 'glass' ? 0.3 : 1), ink: inkOf(spec),
      side: spec.double ? THREE.DoubleSide : THREE.FrontSide,
      tint: packed || o.tint, ids: packed || o.ids, id: o.id ?? (packed ? 0.5 : newInkId()),
      uniforms: { ...(o.rigid ? { uRigid: o.rigid } : null), ...(spec.pars?.includes('uPaws') ? { uPaws: G.uPaws, uSteps: G.uSteps } : null), ...(sway && !packed ? { uSwayAmt: { value: isCloth(spec) ? -spec.sway! : spec.sway } } : null), ...o.extra?.uniforms },
      vertexPars: `${mode === 'rigid' ? RIGID_PARS : ''}\n${sway ? swayPars(mode) : ''}`,
      vertexHook: vertexHook(mode, sway, 'paint'),
      worldHook: sway ? worldHook(mode) : '',
      fragmentPars: `${spec.pars ?? ''}\n${spec.glsl ? matHook(spec.glsl) : ''}\n${o.extra?.fragmentPars ?? ''}`,
      surfaceHook: surface,
      infoHook: isLeafy(spec) && !o.extra && !spec.glsl ? LEAFY + LEAF_INK : undefined,
    });
  }

  /**
   * Depth-only twin for shadow maps; moves exactly like the visible one, so nothing in the wind shadows itself by accident. `wind`: 0 for geometry
   * that stands still, else its strength (see windOf), which only matters in mode 'plain'.
   */
  shadow(mode: VertexMode, wind = 0, rigid?: THREE.IUniform<THREE.Texture | null>): THREE.ShaderMaterial {
    const plain = mode === 'plain', key = `shadow|${mode}|${plain ? wind : wind !== 0}`;
    return this.mats.get(key) ?? this.keep(key, createShadowMaterial({
      uniforms: { ...(rigid ? { uRigid: rigid } : null), ...(wind && plain ? { uSwayAmt: { value: wind } } : null) },
      vertexPars: `${mode === 'rigid' ? RIGID_PARS : ''}\n${wind ? swayPars(mode) : ''}`,
      vertexHook: vertexHook(mode, wind !== 0, 'shadow'),
      worldHook: wind ? worldHook(mode) : '',
    }));
  }

  /** For geometry that only the ink lines see (packInk): any mix of paints, as long as all of it is one- or two-sided. */
  ink(mode: 'static' | 'rigid', double: boolean, windy: boolean, rigid?: THREE.IUniform<THREE.Texture | null>): THREE.ShaderMaterial {
    const key = `ink|${mode}|${double ? 2 : 1}|${windy ? 'wind' : 'still'}`;
    return this.mats.get(key) ?? this.keep(key, createInkMaterial({
      name: `world ${key}`, ids: true, side: double ? THREE.DoubleSide : THREE.FrontSide, uniforms: rigid ? { uRigid: rigid } : {},
      vertexPars: `in vec2 aInk; out vec2 vInk;\n${mode === 'rigid' ? RIGID_PARS : ''}\n${windy ? swayPars(mode) : ''}`,
      vertexHook: `${vertexHook(mode, windy, 'ink')} vInk = aInk;`,
      worldHook: windy ? worldHook(mode) : '',
      fragmentPars: 'in vec2 vInk;',
      infoHook: `ink = vInk.x; ${windy && double ? `float line = ink; ${LEAFY_BY('vInk.y')} ${LEAF_INK} ink = mix(line, ink, vInk.y);` : ''}`,
    }));
  }

  /** For materials built elsewhere that should live and die with this library. */
  keep(key: string, m: THREE.ShaderMaterial): THREE.ShaderMaterial { this.mats.set(key, m); return m; }

  /** Frees the shaders, and the GPU copies of the textures (the painted originals stay cached, so coming back is quick). */
  dispose(): void {
    for (const m of this.mats.values()) m.dispose();
    for (const t of this.textures) t.dispose();
    this.tiles.dispose();
    this.mats.clear();
    this.textures.clear();
    this.places.clear();
  }
}

/** Shared by everything that outlives a track. */
const common = new MaterialLibrary();
export const materialFor = (spec: MatSpec, o?: MaterialOptions): THREE.ShaderMaterial => common.get(spec, o);

export interface ShadowOptions {
  vertexPars?: string;
  vertexHook?: string;
  worldHook?: string;
  uniforms?: Record<string, THREE.IUniform>;
  defines?: Record<string, string | number>;
}

/**
 * A caster-only material with the same hooks as createToonMaterial. The renderer overrides materials in the shadow pass; this one
 * opts out, which is what lets animated vertices cast animated shadows.
 */
export function createShadowMaterial(o: ShadowOptions): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    name: 'shadow caster', glslVersion: THREE.GLSL3, side: THREE.DoubleSide, ...(o.defines ? { defines: o.defines } : {}),
    uniforms: { uTime: G.uTime, uWind: G.uWind, ...o.uniforms },
    vertexShader: /* glsl */ `uniform float uTime; uniform vec3 uWind;\n${o.vertexPars ?? ''}
void main(){ vec3 transformed = position; vec3 objectNormal = normal; ${o.vertexHook ?? ''}
  mat4 im = modelMatrix;
  #ifdef USE_INSTANCING
  im = modelMatrix * instanceMatrix;
  #endif
  vec4 wp = im * vec4(transformed, 1.); vec3 wn = mat3(im) * objectNormal; ${o.worldHook ?? ''}
  gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: 'layout(location=0) out vec4 o; void main(){ o = vec4(1.); }',
  });
  m.allowOverride = false;
  m.colorWrite = false;
  return m;
}

/** Affine matrices in a small float texture: thousands of loose things, one draw call. Row-major, three texels each. */
export class RigidMatrices {
  readonly uniform: THREE.IUniform<THREE.DataTexture>;
  /** Twelve numbers for each. */
  readonly rows: Float32Array;
  constructor(count: number) {
    const h = Math.max(1, Math.ceil(count / 256));
    this.rows = new Float32Array(256 * 3 * 4 * h);
    const t = new THREE.DataTexture(this.rows as Float32Array<ArrayBuffer>, 256 * 3, h, THREE.RGBAFormat, THREE.FloatType);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    this.uniform = { value: t };
    for (let i = 0; i < count; i++) this.set(i, IDENTITY);
  }
  set(i: number, m: THREE.Matrix4): void {
    const e = m.elements, d = this.rows, o = i * 12;
    d[o] = e[0]; d[o + 1] = e[4]; d[o + 2] = e[8]; d[o + 3] = e[12];
    d[o + 4] = e[1]; d[o + 5] = e[5]; d[o + 6] = e[9]; d[o + 7] = e[13];
    d[o + 8] = e[2]; d[o + 9] = e[6]; d[o + 10] = e[10]; d[o + 11] = e[14];
  }
  /** Call once after a round of set(). */
  upload(): void { this.uniform.value.needsUpdate = true; }
  dispose(): void { this.uniform.value.dispose(); }
}
const IDENTITY = new THREE.Matrix4();
