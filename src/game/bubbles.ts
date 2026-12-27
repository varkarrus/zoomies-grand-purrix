// Bubbles round cats. Wherever a track has a gravity zone called 'bubble' (Catlantis: everything under water), whoever is in it wears one: it closes round the cat like a gulp,
// wobbles as the cat runs and leaps, and bursts at the edge of the zone. One sphere for all of them, drawn as instances over the finished picture: a full field costs one draw call.
import * as THREE from 'three';
import { clamp01 } from '../core/math.ts';
import type { TrackData, ZoneData } from '../core/types.ts';
import type { FxSystem } from '../gfx/fx.ts';
import { FRAG_LIB, overlayMaterial, sharedUniforms, VERT_LIB } from '../gfx/fx/shader.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import { inZone } from '../sim/zones.ts';
import type { RacerView } from './racer.ts';

const NAME = 'bubble', RADIUS = 1.62, m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(), way = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

const VERT = /* glsl */ `
precision highp float;
out vec3 vN, vV, vL, vS; out float vZ;
${VERT_LIB}
void main(){ vec3 a = position; float k = float(gl_InstanceID)*1.7; a *= 1. + sin(a.y*3.1 + uTime*5. + k)*sin(a.x*2.7 + uTime*3.7 + k)*.022 + sin(a.z*3.3 - uTime*4.3 + k)*.018;
  vec4 wp = instanceMatrix*vec4(a, 1.); vL = a; vN = normalize(mat3(instanceMatrix)*normal); vS = mat3(viewMatrix)*vN; vV = cameraPosition - wp.xyz; vec4 mv = viewMatrix*wp; vZ = -mv.z; gl_Position = projectionMatrix*mv; }`;
// Next to nothing in the middle, all the colours of soap towards the rim, a bright line round it and a window reflected in it. Close to the lens it is not there at all.
const FRAG = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 oColor;
in vec3 vN, vV, vL, vS; in float vZ;
${FRAG_LIB}
void main(){
  if(sceneDist(gl_FragCoord.xy/uRes) < vZ - .05) discard; vec3 n = normalize(vN), v = normalize(vV); float face = dot(n, v); if(face < 0.) discard;
  float e = 1. - face, soap = noise(vL.xy*1.6 + uTime*.25); vec3 rb = .5 + .5*cos(6.2832*(e*1.2 + soap*.5 + uTime*.07 + vec3(0., .33, .67)));
  float rim = pow(e, 2.4), line = smoothstep(.80, .90, e)*smoothstep(1.02, .94, e);
  vec3 w = normalize(vS); vec2 at = w.xy - vec2(-.53, .56), k = vec2(dot(at, vec2(.73, .69)), dot(at, vec2(-.69, .73))); k.y += k.x*k.x*.9; // the window: a bent pane up on the left, never in front of the cat
  float shine = smoothstep(.20, .15, abs(k.x))*smoothstep(.075, .05, abs(k.y))*(1. - .8*smoothstep(.022, .012, abs(k.x - .05))) + .6*smoothstep(.05, .035, length(w.xy - vec2(.60, -.52)));
  float a = clamp(.06 + .6*rim + .5*line + .8*shine, 0., .92)*smoothstep(1.4, 4., vZ); if(a < .01) discard; oColor = vec4((mix(vec3(.80, .97, 1.), rb, .45)*(.75 + .35*rim) + .35*shine)*a, a);
}`;

/** How far one has closed (0..1) and how it is pulled out of shape; both swing a little before they settle. */
interface Skin { size: number; v: number; pull: number; pullV: number; on: boolean }

export class Bubbles {
  private zones: ZoneData[]; private mesh: THREE.InstancedMesh; private skins: Skin[]; private fx: FxSystem; private gfx: GfxRenderer; private fresh = true;

  /** Null where nobody will ever need one. */
  static for(track: TrackData, n: number, gfx: GfxRenderer, fx: FxSystem): Bubbles | null { const z = track.zones.filter((x) => x.kind === 'gravity' && x.name === NAME); return z.length ? new Bubbles(z, n, gfx, fx) : null; }

  private constructor(zones: ZoneData[], n: number, gfx: GfxRenderer, fx: FxSystem) {
    this.zones = zones; this.fx = fx; this.gfx = gfx; this.skins = Array.from({ length: n }, () => ({ size: 0, v: 0, pull: 0, pullV: 0, on: false }));
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 30, 20), overlayMaterial('bubbles', VERT, FRAG, sharedUniforms()), n); this.mesh.frustumCulled = false; this.mesh.renderOrder = -5; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); gfx.overlay.add(this.mesh);
  }

  /** After the cats have been placed. A replay needs nothing of its own: the same cats run through the same zones. */
  update(dt: number, racers: readonly RacerView[], sound: { sfx(name: 'bubblePop', cat: number): void }): void {
    const h = Math.min(dt, 1 / 30); let any = false;
    for (let i = 0; i < this.skins.length; i++) {
      const r = racers[i], b = this.skins[i]; if (!r) continue; const c = r.cat; p.copy(r.pos).addScaledVector(up.set(0, 1, 0).applyQuaternion(r.quat), 0.72 * c.size);
      const on = this.zones.some((z) => inZone(z, p)); if (this.fresh) { b.size = on ? 1 : 0; b.on = on; }
      if (on !== b.on) { b.on = on; if (on) b.v = 8; else if (b.size > 0.4) { this.fx.burst('splash', p, { scale: 0.8 }); sound.sfx('bubblePop', i); b.size = b.v = 0; } }
      b.v += ((on ? 1 : 0) - b.size) * 150 * h - b.v * 10 * h; b.size = Math.max(0, b.size + b.v * h); if (!on && b.size < 0.03) b.size = b.v = 0; any ||= b.size > 0;
      const up1 = Math.min(1, Math.abs(c.vel.dot(c.up)) / 34), want = c.state === 'air' || c.state === 'launch' ? 0.06 + 0.16 * up1 : 0.05 * clamp01(c.speed01); b.pullV += ((want - b.pull) * 130 - b.pullV * 6) * h; b.pull += b.pullV * h;
      way.copy(c.state === 'ground' ? c.h : c.vel); if (way.lengthSq() < 1e-4) way.copy(Y); q.setFromUnitVectors(Y, way.normalize()); // long along the way it goes, slim across
      const R = RADIUS * c.size * b.size, k = Math.max(-0.25, Math.min(0.3, b.pull)); s.set(R * (1 - k * 0.5), R * (1 + k), R * (1 - k * 0.5)); m.compose(p, q, s); this.mesh.setMatrixAt(i, m);
    }
    this.fresh = false; this.mesh.visible = any; this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose(): void { this.gfx.overlay.remove(this.mesh); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
