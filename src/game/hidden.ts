// Under a bench, behind a flower pot: when something stands between the camera and a player's own cat, the cat shows through it as a dark shape with dots of its colour.
import * as THREE from 'three';
import type { CatVisual } from '../cats/visual.ts';
import { G, SHADOW_LAYER } from '../gfx/toon.ts';

/** One camera layer per player from here on, so that everybody only sees their own cat through things. */
const LAYER = 10;
/** Order within the solid things: first the world, then the dots wherever the world is in front, then the cat itself. */
const LAST = 100;

const VERT = `
#include <common>
#include <skinning_pars_vertex>
void main(){
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 p = modelViewMatrix * vec4(transformed, 1.);
  p.xyz -= normalize(p.xyz) * .8; // paws sink into grass and carpets a little: that does not count as hidden
  gl_Position = projectionMatrix * p;
}`;
const FRAG = `precision highp float;
layout(location = 0) out vec4 oColor;
uniform vec3 uColor, uEdge; uniform float uPx;
void main(){
  vec2 f = fract(mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / (11.*uPx)) - .5;
  oColor = vec4(mix(uColor, uEdge, smoothstep(.1, .15, dot(f, f))), 1.);
}`;

/** Lets the player with this camera see `visual` through everything that is in the way. `who` = 0, 1, 2, 3. */
export function showThrough(visual: CatVisual, camera: THREE.Camera, who: number): void {
  const fur = new THREE.Color(visual.def.look.coat.base), light = fur.r * 0.3 + fur.g * 0.6 + fur.b * 0.1;
  const dots = visual.adopt(new THREE.ShaderMaterial({
    name: 'behind things', glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, depthFunc: THREE.GreaterDepth, depthWrite: false,
    uniforms: { uColor: { value: fur }, uEdge: { value: new THREE.Color(light > 0.06 ? '#2a1f3d' : '#fff6e4') }, uPx: G.uPx },
  }));
  const solid: THREE.SkinnedMesh[] = [];
  visual.root.traverse((o) => { const m = o as THREE.SkinnedMesh; if (!m.isMesh) return; m.renderOrder += LAST; if (m.isSkinnedMesh && m.layers.isEnabled(SHADOW_LAYER)) solid.push(m); });
  for (const s of solid) {
    const m = new THREE.SkinnedMesh(s.geometry, dots); m.bind(s.skeleton, s.bindMatrix); m.boundingSphere = s.boundingSphere; m.frustumCulled = s.frustumCulled; m.renderOrder = LAST - 10; m.layers.set(LAYER + who);
    if (s.geometry === visual.body.geometry) m.onBeforeRender = () => { s.geometry.drawRange.count = visual.body.solid; }; // without the whiskers
    s.parent!.add(m);
  }
  camera.layers.enable(LAYER + who);
}
