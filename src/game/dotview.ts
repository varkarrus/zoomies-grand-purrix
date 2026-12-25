// How the red dot looks: light, not a thing. It lies on whatever it falls on (floor, wall, cat), colours the surroundings, leaves a streak on
// the eye when it darts, and stays findable from far away. Where it goes is reddot.ts' business.
import * as THREE from 'three';
import { clamp01, damp } from '../core/math.ts';
import type { FxSystem, Trail } from '../gfx/fx.ts';
import { FRAG_LIB, overlayMaterial, sharedUniforms, VERT_LIB } from '../gfx/fx/shader.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import type { RedDot } from './reddot.ts';

const REACH = 3.4; // world units: the outermost shimmer

const VERT = /* glsl */ `
precision highp float;
uniform vec3 uAt; uniform float uReach;
out vec3 vWp; out vec2 vP; out float vZ; flat out float vFogA, vFar;
${VERT_LIB}
void main(){ // a card that faces the camera: the light is found on the surfaces behind it
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vFar = -(viewMatrix*vec4(uAt, 1.)).z; vP = position.xy*uReach*1.12; vWp = uAt + R*vP.x + U*vP.y; vFogA = fogAt(uAt);
  vec4 mv = viewMatrix*vec4(vWp, 1.); vZ = -mv.z; gl_Position = projectionMatrix*mv;
}`;
const FRAG = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 oColor;
in vec3 vWp; in vec2 vP; in float vZ; flat in float vFogA, vFar;
uniform vec3 uAt; uniform float uReach, uLight;
${FRAG_LIB}
void main(){
  float sz = sceneDist(gl_FragCoord.xy/uRes), beat = floor(uTime*24.);
  vec3 S = cameraPosition + (vWp - cameraPosition)*(sz/vZ) - uAt; float r = length(S);
  // The spot where the beam ends is grainy, as laser light is, and never holds quite still. Around it the surface glows.
  float grain = .5 + noise3(S*13. + uAt*3. + beat*5.3), edge = .5 + .04*sin(uTime*37.);
  float spot = smoothstep(edge + .05, edge - .05, r), core = smoothstep(edge*.68, edge*.15, r), halo = pow(clamp(1. - r/uReach, 0., 1.), 1.9)*(.88 + .12*grain);
  // Seen flat along the floor the spot is a hair's breadth, so it also shines into the eye, a little more the further away it is.
  float size = max(.22, vFar*.019), q = length(vP), open = smoothstep(-.7 - vFar*.075, -.35 - vFar*.05, sz - vFar);
  float eye = smoothstep(size, size*.82, q)*open*smoothstep(6., 15., vFar), heart = smoothstep(size*.6, size*.12, q)*eye, shine = pow(clamp(1. - q/(size*4.2), 0., 1.), 2.)*open*smoothstep(5., 20., vFar);
  // Bright floors would drown mere light: it also takes away what is not red.
  float hot = max(spot, eye), soft = clamp(halo*.74 + shine*.6, 0., .88), k = uLight*(1. - vFogA*.4), a = mix(soft, 1., hot); if(a*k < .004) discard;
  vec3 red = vec3(1., .0, .035), disc = mix(red*.92, vec3(2.8, 2., 1.9)*(.75 + .4*grain), max(core, heart));
  oColor = vec4(mix(red*soft, disc, hot)*k, a*k);
}`;

const RED = new THREE.Color(), a = new THREE.Vector3(), side = new THREE.Vector3();

export class DotView {
  /** Where the light is drawn, trembling included. */
  readonly at = new THREE.Vector3();
  private readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private readonly trail: Trail; private readonly last = new THREE.Vector3();
  private readonly gfx: GfxRenderer; private readonly fx: FxSystem; private t = 0; private shown = 0; private drawn = false; private readonly lamp = { pos: new THREE.Vector3(), color: RED, radius: 7.5 };

  constructor(gfx: GfxRenderer, fx: FxSystem) {
    this.gfx = gfx; this.fx = fx;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), overlayMaterial('red dot', VERT, FRAG, { ...sharedUniforms(), uAt: { value: this.at }, uReach: { value: REACH }, uLight: { value: 0 } }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -9; this.mesh.visible = false; gfx.overlay.add(this.mesh);
    this.trail = fx.trail({ color: '#ff1433', width: 0.42, life: 0.4, glow: 1.25, kind: 'light' });
  }

  /** Every frame. `alpha`: how far the picture is between the last two steps of the simulation. */
  update(dt: number, dot: RedDot, alpha: number): void {
    this.t += dt; this.shown += (dot.light - this.shown) * damp(30, dt); const on = this.shown > 0.02; this.mesh.visible = on; if (!on) { this.lift(); return; }
    this.at.copy(dot.was).lerp(dot.pos, alpha); a.copy(this.at).sub(this.last); const leapt = !this.drawn || a.lengthSq() > 36;
    // a hand holds the pointer, and it is laughing
    const j = 0.035 + 0.085 * dot.shiver, t = this.t; side.set(Math.sin(t * 41) + 0.6 * Math.sin(t * 67 + 1), Math.sin(t * 53 + 2) * 0.8, Math.sin(t * 47 + 4) + 0.6 * Math.sin(t * 71)); side.addScaledVector(dot.nrm, -side.dot(dot.nrm)); this.last.copy(this.at); this.at.addScaledVector(side, j);
    this.mesh.material.uniforms.uLight.value = clamp01(this.shown);
    if (leapt) this.lift(); else if (a.lengthSq() > 1e-5) this.trail.push(side.copy(this.last).addScaledVector(dot.nrm, 0.07), a.cross(dot.nrm).normalize()); this.drawn = true;
    this.lamp.pos.copy(this.at).addScaledVector(dot.nrm, 0.7); RED.setRGB(2.6, 0.16, 0.26).multiplyScalar(this.shown); this.gfx.frameLights.push(this.lamp);
  }

  /** The paw came down. */
  caught(dot: RedDot): void { this.fx.burst('reddot', a.copy(dot.pos).addScaledVector(dot.nrm, 0.3), { up: dot.nrm }); this.lift(); }

  set visible(on: boolean) { if (!on) { this.mesh.visible = false; this.lift(); } }
  private lift(): void { if (this.drawn) { this.trail.end(); this.drawn = false; } }
  dispose(): void { this.lift(); this.gfx.overlay.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
