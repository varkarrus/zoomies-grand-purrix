// The one material factory. Everything solid in the game (world, cats, items) is drawn by a shader made here,
// so light, ink, fog and style profiles always agree.
import * as THREE from 'three';
import { hatchMap } from './hatch.ts';
import { GLOBALS, GLSL_GLOBALS, GLSL_LIGHTING, GLSL_NOISE_TABLE, GLSL_OCT, MAX_LIGHTS, noiseTable } from './shaderlib.ts';
import type { ShadeModel } from '../core/types.ts';

const marks = { value: 0 };
/** Shared values: written once per view by the renderer, read by every material (see GLOBALS) and by the passes and effects. */
export const G = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1920, 1080) },
  uPx: { value: 1 },
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4).normalize() },
  uSunColor: { value: new THREE.Color(1, 1, 1) },
  uShadowColor: { value: new THREE.Color(0.3, 0.3, 0.7) },
  uShadowStrength: { value: 0.6 },
  uAmbSky: { value: new THREE.Color(0.5, 0.5, 0.5) },
  uAmbGround: { value: new THREE.Color(0.4, 0.4, 0.4) },
  uShade: { value: new THREE.Vector4(2, 0.03, 0.15, 0.7) },
  uHatch: { value: new THREE.Vector4(1, 7, 0.2, 0.35) },
  uRimColor: { value: new THREE.Color(1, 1, 1) },
  uFogColor: { value: new THREE.Color(0.8, 0.9, 1) },
  uFog: { value: new THREE.Vector4(100, 600, 0.9, -1000) },
  uFogHeightFade: { value: 0 },
  uBrush: { value: null as THREE.Texture | null },
  uHatchMap: { value: hatchMap('none') as THREE.Texture },
  /** 1 while racers wear bright outlines (an accessibility setting): ink then only uses the lower half of its channel, marks the upper half. */
  uMarks: marks, uMarksOn: marks, // materials know it by the longer name: patches of another colour are marks as well
  uNoise: { value: (() => { const t = new THREE.DataTexture(noiseTable(), 256, 256, THREE.RGBAFormat); t.needsUpdate = true; return t as THREE.Texture; })() },
  /** Shadows near the racer, far around, and in fine detail close by. uShadowOn: 0 none, 1 the first two, 2 all three. */
  uShadow0: { value: null as THREE.Texture | null },
  uShadow1: { value: null as THREE.Texture | null },
  uShadow2: { value: null as THREE.Texture | null },
  uShadowMat0: { value: new THREE.Matrix4() },
  uShadowMat1: { value: new THREE.Matrix4() },
  uShadowMat2: { value: new THREE.Matrix4() },
  uShadowOn: { value: 0 },
  uLightCount: { value: 0 },
  uLightPos: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector4()) },
  uLightCol: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Color(0, 0, 0)) },
  uWind: { value: new THREE.Vector3(1, 0, 0) },
  /** The camera of the view. */
  uView: { value: new THREE.Matrix4() },
  uProj: { value: new THREE.Matrix4() },
  uEye: { value: new THREE.Vector3() },
};

const PLACES = { mat4: 16, vec4: 4, vec3: 3, vec2: 2, float: 1 };
interface Packs { toArray(to: Float32Array, at: number): unknown }
/** The block of GPU memory that GLSL_GLOBALS declares. three.js asks for its contents once per frame, and gets what G holds at that moment. */
function makeBlock(): THREE.UniformsGroup {
  let end = 0;
  const fields = GLOBALS.map(([type, name, count]: readonly [keyof typeof PLACES, keyof typeof G, number?]) => {
    // the rules of std140: a number may stand anywhere, a pair at even places, everything else and every member of a list at multiples of four
    const n = PLACES[type], step = count || n > 2 ? 4 : n, at = Math.ceil(end / step) * step; end = at + (count ? count * 4 : n); return { from: G[name] as { value: unknown }, at };
  });
  const data = new Float32Array(Math.ceil(end / 4) * 4), group = new THREE.UniformsGroup(); group.setName('Globals'); group.setUsage(THREE.DynamicDrawUsage);
  const fill = (): Float32Array => {
    for (const { from: { value: v }, at } of fields) {
      if (typeof v === 'number') data[at] = v; else if (Array.isArray(v)) for (let i = 0; i < v.length; i++) (v[i] as Packs).toArray(data, at + i * 4); else (v as Packs).toArray(data, at);
    }
    return data;
  };
  return group.add(Object.defineProperty(new THREE.Uniform(data), 'value', { get: fill }));
}
/** Every view of a split screen fills a block of its own. The materials all hold this one list, so whoever draws a view puts its block in here. */
const blocks = [makeBlock()], current = [blocks[0]];
export const useBlock = (view: number): void => { current[0] = blocks[view] ??= makeBlock(); };

export interface ToonOptions {
  name?: string;
  shade?: ShadeModel;
  color?: THREE.ColorRepresentation;
  map?: THREE.Texture | null;
  /** World units per texture tile. */
  scale?: number;
  scroll?: [number, number];
  emissive?: number;
  emissiveColor?: THREE.ColorRepresentation;
  spec?: number;
  rim?: number;
  alpha?: number;
  ink?: number;
  /** Constant outline id (0..1); used when the geometry has no `aId`. Give each object its own. */
  id?: number;
  side?: THREE.Side;
  sway?: number;
  /** The geometry carries `aColor` (vec3) / `aId` (float) attributes. */
  tint?: boolean;
  ids?: boolean;
  depthWrite?: boolean;
  blending?: THREE.Blending;
  polygonOffset?: number;
  uniforms?: Record<string, THREE.IUniform>;
  defines?: Record<string, string | number>;
  /** Extra declarations. */
  vertexPars?: string;
  fragmentPars?: string;
  /** Vertex body, runs in object (bind) space before skinning/instancing. Edit `transformed`, `objectNormal`. */
  vertexHook?: string;
  /** Vertex body, runs after the world position is known. Edit `wp` (vec4, world). */
  worldHook?: string;
  /**
   * Fragment body, runs before lighting. Edit: vec3 albedo, vec3 emissive, float alpha, float spec, float rim,
   * float ink, float id, vec3 N (world normal), float ndlBias. Read: vec2 uv (tiles), vec3 vObj, vec3 vObjN (bind space),
   * vec3 vWorld, vec3 V (to camera), vec3 vTint, float uTime, gl_FragCoord, all noise helpers.
   */
  surfaceHook?: string;
  /** The part of surfaceHook that changes ink, id or N, if that part gets by without the colours: the ink lines then cost less. Default: all of it, if it changes one of them. */
  infoHook?: string;
  /** Fragment body, runs after lighting and fog. Edit vec3 col, float alpha. */
  finalHook?: string;
}

const VERT = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
${GLSL_GLOBALS.replace(/uniform (highp )?sampler2D(Shadow)?[^;]*;/g, '')}
uniform float uSway;
#ifdef HAS_TINT
in vec3 aColor;
#endif
#ifdef HAS_ID
in float aId;
#endif
out vec3 vWorld; out vec3 vN; out vec2 vUvw; out vec3 vTint; out float vId; out vec3 vObj; out vec3 vObjN;
VERTEX_PARS
void main(){
  vec3 transformed = position; vec3 objectNormal = normal;
  vObj = position; vObjN = normal; vTint = vec3(1.); vId = 0.;
  #ifdef BARE
  vUvw = vec2(0.);
  #else
  vUvw = uv;
  #ifdef HAS_TINT
  vTint = aColor;
  #endif
  #endif
  #ifdef HAS_ID
  vId = aId;
  #endif
  VERTEX_HOOK
  #ifdef USE_SKINNING
  mat4 boneMatX = getBoneMatrix( skinIndex.x ); mat4 boneMatY = getBoneMatrix( skinIndex.y );
  mat4 boneMatZ = getBoneMatrix( skinIndex.z ); mat4 boneMatW = getBoneMatrix( skinIndex.w );
  mat4 skinM = skinWeight.x*boneMatX + skinWeight.y*boneMatY + skinWeight.z*boneMatZ + skinWeight.w*boneMatW;
  transformed = (bindMatrixInverse * skinM * bindMatrix * vec4(transformed, 1.)).xyz;
  objectNormal = mat3(bindMatrixInverse * skinM * bindMatrix) * objectNormal;
  #endif
  mat4 im = modelMatrix;
  #ifdef USE_INSTANCING
  im = modelMatrix * instanceMatrix;
  vId = fract(vId + float(gl_InstanceID)*.3819660);
  #endif
  #ifdef USE_INSTANCING_COLOR
  vTint *= instanceColor;
  #endif
  vec4 wp = im * vec4(transformed, 1.);
  vec3 wn = mat3(im) * objectNormal / vec3(dot(im[0].xyz,im[0].xyz), dot(im[1].xyz,im[1].xyz), dot(im[2].xyz,im[2].xyz));
  if(uSway > 0.){
    float h = max(transformed.y, 0.); vec3 base = im[3].xyz;
    float ph = dot(base.xz, vec2(.37,.23)) + uTime*1.7; float amt = uSway * h * length(uWind);
    wp.xyz += normalize(uWind + 1e-4) * amt * (sin(ph) + .4*sin(ph*2.7 + h)) + vec3(0., -.15*amt*abs(sin(ph)), 0.);
  }
  WORLD_HOOK
  vWorld = wp.xyz; vN = normalize(wn);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = /* glsl */ `
precision highp float;
precision highp int;
#ifdef INFO_PASS
layout(location = 0) out vec4 oInfo;
#else
layout(location = 0) out vec4 oColor;
#endif
${GLSL_GLOBALS}
uniform vec3 uColor, uEmissiveColor;
uniform float uAlpha, uSpec, uRim, uInk, uId, uEmissive, uScale, uMark;
uniform vec2 uScroll;
uniform sampler2D uMap;
in vec3 vWorld; in vec3 vN; in vec2 vUvw; in vec3 vTint; in float vId; in vec3 vObj; in vec3 vObjN;
${GLSL_NOISE_TABLE}
${GLSL_OCT}
${GLSL_LIGHTING}
#if SHADE == 4
vec2 swell(vec2 p){ return vec2(noise(p*.35 + vec2(uTime*.35, uTime*.21)), noise(p*.8 - vec2(uTime*.5, -uTime*.3))); }
#endif
FRAGMENT_PARS
void main(){
  vec3 N = normalize(vN);
  #ifdef TWO_SIDED
  if(!gl_FrontFacing) N = -N;
  #endif
  #ifdef HAS_ID
  float id = vId;
  #else
  float id = fract(uId + vId);
  #endif
  float ink = uInk;
  #ifndef BARE
  vec3 V = normalize(cameraPosition - vWorld);
  vec2 uv = vUvw / uScale + uScroll * uTime;
  vec3 albedo = uColor; float alpha = uAlpha; float spec = uSpec; float rim = uRim; float ndlBias = 0.;
  #ifdef HAS_MAP
  vec4 tx = texture(uMap, uv); albedo = tx.rgb; alpha *= tx.a;
  #ifdef ALPHA_TEST
  if(tx.a < .5) discard;
  #endif
  #endif
  albedo *= vTint;
  { // gouache: blotches and strokes on every painted surface
    vec4 br = texture(uBrush, vUvw*.071 + vId*7.3); float k = uShade.w;
    albedo *= 1. + ((br.r-.5)*.20 + (br.g-.5)*.16) * k;
    albedo = mix(albedo, albedo.gbr, (br.b-.5)*.05*k);
  }
  vec3 emissive = uEmissiveColor * uEmissive;
  #endif
  SURFACE_HOOK
  #ifdef INFO_PASS
  #if SHADE == 4
  N = vec3(0.,1.,0.);
  #endif
  #ifndef BARE
  vec3 col = albedo;
  FINAL_HOOK
  #endif
  { // a thread whose normal turns right round within a pixel leaves a trail of dots here, not a line; its paint has to do
    vec3 n = normalize(vN), dx = dFdx(n), dy = dFdy(n); ink *= smoothstep(3.6, 1.1, dot(dx, dx) + dot(dy, dy));
  }
  oInfo = vec4(octEncode(normalize(mat3(viewMatrix) * N)), id, uMarksOn > 0. ? (uMark > 0. ? (222. + 4.*uMark)/255. : ink*.5) : ink);
  #else
  vec3 col;
  #if SHADE == 0
  col = toonLight(albedo, N, V, vWorld, spec, rim, ndlBias) + emissive;
  #elif SHADE == 1
  col = albedo + emissive;
  #elif SHADE == 2
  col = albedo * (1. + uEmissive);
  #elif SHADE == 3 // glass
  { float facing = abs(dot(N, V)), fr = pow(1. - facing, 3.), turn = fwidth(facing);
    // clear, not grey: mostly its own colour in full light, a little of the light that falls on it
    col = mix(toonLight(albedo, N, V, vWorld, 1., 0., .1), albedo*(uAmbSky + uSunColor)*1.05, .5) + emissive;
    // two crisp streaks here and there, which slide a little as one walks by
    float s = (vWorld.x + vWorld.z)*.62 + vWorld.y*.85 + dot(V, vec3(3.1, 1.2, -2.3)), k = s/6.5, f = fract(k), e = max(fwidth(k), .004);
    float streak = (smoothstep(.12 - e, .12 + e, f)*smoothstep(.36 + e, .36 - e, f) + smoothstep(.43 - e, .43 + e, f)*smoothstep(.50 + e, .50 - e, f)*.8)*step(.56, hash11(floor(k)))*smoothstep(.5, .1, e)*smoothstep(.0, .3, uInk);
    float gleam = min(streak*.30 + fr*.55, .8); col = mix(col, mix(albedo, vec3(1.), .45)*(.3 + .7*luma(uAmbSky + uSunColor)), gleam/(alpha + gleam)); alpha = clamp(alpha*.85 + gleam, 0., 1.);
    // round glass gets an ink line where it turns away from the eye
    float line = smoothstep(.0015, .006, turn)*smoothstep(1.6, .8, facing/max(turn, 1e-5)/uPx)*uInk; col = mix(col, col*.18, line); alpha = mix(alpha, .85, line); }
  #elif SHADE == 4 // water
  // Lines of foam where two slow swells are level. The pattern doubles in size whenever its lines would get thinner than a pixel or two, so far
  // water is drawn with as few strokes as near water.
  float foot = max(length(dFdx(vWorld.xz)), length(dFdy(vWorld.xz)))*uPx, lod = max(log2(foot*11.), 0.), far = floor(lod);
  vec2 wa = swell(vWorld.xz*exp2(-far)), wb = swell(vWorld.xz*exp2(-far - 1.)); float turn = smoothstep(.25, .75, lod - far); vec2 w = mix(wa, wb, turn);
  float foam = mix(smoothstep(.055, .03, abs(wa.x - wa.y)), smoothstep(.055, .03, abs(wb.x - wb.y)), turn), deep = smoothstep(.2, .75, w.x);
  vec3 wn = normalize(vec3((w - .5)*.5/(1. + lod*.5), 1.).xzy); col = toonLight(mix(albedo, albedo*.72, deep/(1. + lod*.25)), wn, V, vWorld, .9, 0., .12);
  col = mix(col, vec3(1.), foam*.55/(1. + lod*.22)) + emissive; N = vec3(0.,1.,0.);
  #else // holo
  col = albedo * (1. + uEmissive); float fr = pow(1. - abs(dot(N, V)), 1.5); alpha *= .35 + .65*fr;
  #endif
  #if SHADE != 5
  col = applyFog(col, vWorld, cameraPosition);
  #else
  { float d = distance(vWorld, cameraPosition); alpha *= 1. - clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.)*uFog.z; }
  #endif
  FINAL_HOOK
  oColor = vec4(col, alpha);
  #endif
}
`;

const SHADE_INDEX: Record<ShadeModel, number> = { toon: 0, unlit: 1, glow: 2, glass: 3, water: 4, holo: 5 };

/**
 * Builds a material. Meshes using it should be added to the renderer's scene normally; set `mesh.layers.enable(1)`
 * (see SHADOW_LAYER) for shadow casters.
 */
export function createToonMaterial(o: ToonOptions = {}): THREE.ShaderMaterial {
  const shade = o.shade ?? 'toon';
  const transparent = shade === 'glass' || shade === 'holo' || (o.alpha ?? 1) < 1;
  const defines: Record<string, string | number> = { SHADE: SHADE_INDEX[shade], ...o.defines };
  if (o.map) defines.HAS_MAP = 1;
  if (o.tint) defines.HAS_TINT = 1;
  if (o.ids) defines.HAS_ID = 1;
  if (transparent) defines.IS_TRANSPARENT = 1;
  if (o.side === THREE.DoubleSide) defines.TWO_SIDED = 1;
  const color = new THREE.Color(o.color ?? '#ffffff');
  const mat = new THREE.ShaderMaterial({
    name: o.name ?? 'toon',
    glslVersion: THREE.GLSL3,
    defines,
    vertexShader: VERT.replace('VERTEX_PARS', o.vertexPars ?? '').replace('VERTEX_HOOK', o.vertexHook ?? '').replace('WORLD_HOOK', o.worldHook ?? ''),
    fragmentShader: fragment(o.fragmentPars, o.surfaceHook, o.finalHook),
    uniformsGroups: current,
    uniforms: {
      uBrush: G.uBrush, uHatchMap: G.uHatchMap, uNoise: G.uNoise, uShadow0: G.uShadow0, uShadow1: G.uShadow1, uShadow2: G.uShadow2,
      uColor: { value: color },
      uEmissiveColor: { value: new THREE.Color(o.emissiveColor ?? o.color ?? '#ffffff') },
      uEmissive: { value: o.emissive ?? 0 },
      uAlpha: { value: o.alpha ?? 1 },
      uSpec: { value: o.spec ?? 0 },
      uRim: { value: o.rim ?? 1 },
      uInk: { value: o.ink ?? 1 },
      uId: { value: o.id ?? 0.5 },
      uMark: { value: 0 },
      uScale: { value: o.scale ?? 4 },
      uScroll: { value: new THREE.Vector2(...(o.scroll ?? [0, 0])) },
      uMap: { value: o.map ?? null },
      uSway: { value: o.sway ?? 0 },
      ...o.uniforms,
    },
    side: o.side ?? THREE.FrontSide,
    transparent,
    depthWrite: o.depthWrite ?? !transparent,
    blending: o.blending ?? (shade === 'holo' ? THREE.AdditiveBlending : THREE.NormalBlending),
  });
  if (o.polygonOffset) { mat.polygonOffset = true; mat.polygonOffsetFactor = o.polygonOffset; mat.polygonOffsetUnits = o.polygonOffset; }
  if (!transparent) RECIPE.set(mat, o);
  return mat;
}

const fragment = (pars = '', surface = '', final = ''): string => FRAG.replace('FRAGMENT_PARS', () => pars).replace('SURFACE_HOOK', () => surface).replaceAll('FINAL_HOOK', () => final);
const RECIPE = new WeakMap<THREE.Material, ToonOptions>(), INFO = new WeakMap<THREE.Material, THREE.ShaderMaterial>();
/** Does this piece of shader change anything the ink pass wants to know? */
const matters = (glsl?: string): boolean => !!glsl && /\b(?:ink|id|N)\b(?:\.\w+)?\s*[-+*\/]?=(?!=)|\bdiscard\b/.test(glsl);

/**
 * Every opaque material comes in two halves: one shader paints the colour, this one writes what the ink lines need (normal, id, strength).
 * They are drawn one after the other into two pictures: the colours are multisampled, but half a normal of this and half of that makes no
 * line, so the other picture is sharp and has a depth buffer of its own. (Direct3D would also translate a shader that writes both a second
 * time when it is first drawn, and browsers do not remember the result: seconds of stutter on every visit.)
 */
export function infoMaterial(mat: THREE.Material): THREE.ShaderMaterial | null {
  const have = INFO.get(mat); if (have) return have;
  const o = RECIPE.get(mat); if (!o) return null; const m = mat as THREE.ShaderMaterial, body = matters(o.surfaceHook) || /\bdiscard\b/.test(o.fragmentPars ?? ''), end = !!o.finalHook && /\bdiscard\b/.test(o.finalHook);
  const bare = (!body || o.infoHook !== undefined) && !end && !m.defines.ALPHA_TEST, hook = bare ? o.infoHook ?? '' : body ? o.surfaceHook : ''; // is the shape all there is to know?
  const info = new THREE.ShaderMaterial({
    name: `${mat.name} info`, glslVersion: THREE.GLSL3, defines: { ...m.defines, INFO_PASS: 1, ...(bare ? { BARE: 1 } : null) }, vertexShader: m.vertexShader, uniforms: m.uniforms, uniformsGroups: m.uniformsGroups, side: m.side,
    fragmentShader: fragment(hook || end ? o.fragmentPars : '', hook, end ? o.finalHook : ''),
    depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits,
  });
  INFO.set(mat, info); mat.addEventListener('dispose', () => dropInfo(mat)); return info;
}
/** Throws away a material's second half with it. */
export const dropInfo = (mat: THREE.Material): void => { const info = INFO.get(mat); INFO.delete(mat); if (info !== mat) info?.dispose(); };
/** For geometry that is only there for the ink lines. The paint never gets to see it: such a material is its own second half. */
export function createInkMaterial(o: ToonOptions): THREE.ShaderMaterial { const info = infoMaterial(createToonMaterial(o))!; INFO.set(info, info); return info; }

/** Meshes on this layer cast shadows: `mesh.layers.enable(SHADOW_LAYER)`. */
export const SHADOW_LAYER = 1;

let nextId = 0.137;
/** A fresh outline id, well separated from the previous ones. */
export const newInkId = (): number => (nextId = (nextId + 0.381966) % 1);
