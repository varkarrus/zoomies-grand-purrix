// The pink notes in the world. One hangs over every place that is still on the list (places.ts knows them): a box to tick, a few words, and a
// corner that points to where one has to go. From far away it is a pink spot, close by it gets out of the way. It is there for whoever plays, not
// for the cameras of the repeat.
import * as THREE from 'three';
import { clamp, clamp01, damp, lerp, smooth } from '../core/math.ts';
import { FRAG_LIB, overlayMaterial, sharedUniforms, VERT_LIB } from '../gfx/fx/shader.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import type { RaceSim } from '../sim/race.ts';
import type { Chore, ChoreWatch } from './chores.ts';
import type { Place } from './places.ts';

/** One note on the sheet they are printed on, in pixels, its corner included. */
const W = 320, H = 192, COLS = 2, MOST = 16;
const INK = '#2a1f3d', PINK = '#ffb7d2', DARK = '#ff86af', PEN = '#2746cc';
/** Units above the place, by what the item is about: a cat has to fit under it, and a tin is small. */
const ABOVE: Partial<Record<Chore['kind'], number>> = { sardine: 1.3, splash: 2, bounce: 4.5 };
/** How far away notes come into sight, and how near they stop being useful. */
const FAR = 150, NEAR = 7;

const VERT = /* glsl */ `
precision highp float;
in vec4 aAt, aLook; // place, width in units; number on the sheet, opacity, turned by (radians), leaning by (radians)
out vec2 vUv; flat out float vFar, vAlpha; flat out vec3 vLit;
${VERT_LIB}
void main(){ // a card that faces the camera and stands on its corner
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), lit, shd; lightAt(aAt.xyz, lit, shd);
  vec2 p = vec2(position.x*cos(aLook.z), position.y*${(H / W).toFixed(4)})*aAt.w; float c = cos(aLook.w), s = sin(aLook.w); p = mat2(c, s, -s, c)*p;
  vUv = (vec2(mod(aLook.x, ${COLS}.), floor(aLook.x/${COLS}.)) + vec2(position.x + .5, 1. - position.y))/vec2(${COLS}., ROWS);
  vFar = -(viewMatrix*vec4(aAt.xyz, 1.)).z; vAlpha = aLook.y; vLit = mix(vec3(1.), min(lit, vec3(1.15)), .4)*(1. - .25*abs(sin(aLook.z)));
  gl_Position = projectionMatrix*viewMatrix*vec4(aAt.xyz + R*p.x + U*p.y, 1.);
}`;
const FRAG = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 oColor;
in vec2 vUv; flat in float vFar, vAlpha; flat in vec3 vLit;
uniform sampler2D uSheet;
${FRAG_LIB}
void main(){ // what stands in front of the place also stands in front of its note
  vec4 t = texture(uSheet, vUv, -.8); float a = t.a*vAlpha*smoothstep(-1.6, -.5, sceneDist(gl_FragCoord.xy/uRes) - vFar); if(a < .01) discard;
  oColor = vec4(t.rgb*vLit*a, a);
}`;

interface Note { item: number; place: Place; tip: THREE.Vector3; /** Marks where a side route begins: of no use to anybody who is on it already. */ turning: boolean; /** Hangs in the same spot as these, above them. */ below: Note[]; level: number; show: number; /** Seconds since it was ticked. */ done: number; far: number; seed: number }

const a = new THREE.Vector3();

export class Notes {
  private readonly gfx: GfxRenderer; private readonly watch: ChoreWatch; private readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>; private readonly at: THREE.InstancedBufferAttribute; private readonly look: THREE.InstancedBufferAttribute;
  private readonly list: Note[] = []; private readonly order: Note[]; private t = 0;

  /** `places`: for each item on the list. */
  constructor(gfx: GfxRenderer, watch: ChoreWatch, places: readonly (readonly Place[])[]) {
    this.gfx = gfx; this.watch = watch;
    watch.list.forEach((c, i) => {
      for (const place of places[i]) {
        if (this.list.length >= MOST) break; const turning = !!place.door || c.kind === 'route' || c.kind === 'nap', tip = place.pos.clone().addScaledVector(place.up, turning ? 3.3 : ABOVE[c.kind] ?? 3.4), below = this.list.filter((o) => o.tip.distanceTo(tip) < 15);
        this.list.push({ item: i, place, tip, turning, below, level: below.length, show: 0, done: 0, far: 0, seed: this.list.length * 2.4 });
      }
    });
    this.order = [...this.list];
    const g = new THREE.InstancedBufferGeometry(), card = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); g.setIndex(card.index); g.setAttribute('position', card.attributes.position);
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage); this.look = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAt', this.at); g.setAttribute('aLook', this.look); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, overlayMaterial('pink notes', VERT.replace('ROWS', `${Math.ceil((watch.list.length * 2) / COLS)}.`), FRAG, { ...sharedUniforms(), uSheet: { value: sheet(watch.list) } }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -8; this.mesh.visible = false; gfx.overlay.add(this.mesh);
  }

  /** Every picture. `camera`: where somebody looks from. */
  update(dt: number, race: RaceSim, camera: THREE.Vector3): void {
    this.t += dt; const { watch } = this; let n = 0;
    for (const o of this.list) {
      const trail = watch.trails[o.item], done = watch.done[o.item]; o.done = done ? o.done + dt : 0;
      const wanted = done ? !o.turning && o.done < 1.5 : watch.over === null && !(o.turning && trail && trail.away < 0.8) && this.standing(o, race);
      o.show += ((wanted ? 1 : 0) - o.show) * damp(wanted ? 5 : 9, dt); let under = 0; for (const b of o.below) under += b.show > 0.4 ? 1 : 0; o.level += (under - o.level) * damp(7, dt);
      o.far = a.copy(o.tip).sub(camera).length();
    }
    this.order.sort((x, y) => y.far - x.far); // the nearest one is painted last
    for (const o of this.order) {
      const { far } = o, up = o.done > 0 ? smooth((o.done - 0.75) / 0.75) : 0, alpha = o.show * smooth((FAR - far) / 30) * (o.done > 0 ? 1 - up : smooth((far - NEAR) / 6)); if (alpha < 0.01) continue;
      // always about as wide in the picture, until one gets close; from far away a little smaller
      const wide = Math.max(4.4, far * lerp(0.215, 0.135, clamp01((far - 45) / 90))) * lerp(0.6, 1, clamp(o.show, 0, 1)), turn = o.done > 0 ? clamp01(o.done / 0.4) * Math.PI : 0, ticked = turn > Math.PI / 2;
      a.copy(o.tip).addScaledVector(o.place.up, o.level * wide * (H / W) + Math.sin(this.t * 2.1 + o.seed) * 0.16 + up * 5);
      this.at.setXYZW(n, a.x, a.y, a.z, wide); this.look.setXYZW(n, o.item + (ticked ? watch.list.length : 0), alpha, ticked ? Math.PI - turn : turn, Math.sin(this.t * 1.6 + o.seed) * 0.05 + (o.item % 2 ? 0.03 : -0.03)); n++;
    }
    this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; if (n) this.at.needsUpdate = this.look.needsUpdate = true;
  }
  /** Is there still something here to be knocked over? */
  private standing(o: Note, race: RaceSim): boolean { const { things } = o.place, had = this.watch.counted[o.item]; if (!things) return true; for (const i of things) if (race.knocks[i].state === 'rest' && !had?.has(i)) return true; return false; }

  /** Nobody is playing: out of the picture, until the next update. */
  hide(): void { this.mesh.visible = false; }
  dispose(): void { this.gfx.overlay.remove(this.mesh); this.mesh.geometry.dispose(); (this.mesh.material.uniforms.uSheet.value as THREE.Texture).dispose(); this.mesh.material.dispose(); }
}

// ----------------------------------------------------------------------------------------------- the stationery

/** All notes of a slip on one sheet: first those still to do, then the same with a tick. */
function sheet(list: readonly Chore[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d')!; canvas.width = W * COLS; canvas.height = H * Math.max(1, Math.ceil((list.length * 2) / COLS));
  for (let k = 0; k < list.length * 2; k++) { c.save(); c.translate((k % COLS) * W, Math.floor(k / COLS) * H); print(c, list[k % list.length].short, k >= list.length); c.restore(); }
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 1; return t;
}

function print(c: CanvasRenderingContext2D, text: string, ticked: boolean): void {
  const paper = new Path2D('M15 20L304 11 309 143 186 147 161 184 137 149 11 152Z'), font = (px: number): string => `${px}px "Bagel Fat One", sans-serif`; c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = c.fillStyle = INK; c.lineWidth = 17; c.stroke(paper); c.fillStyle = PINK; c.fill(paper); c.save(); c.clip(paper); c.fillStyle = DARK; c.fill(new Path2D('M0 0H320V27L0 36Z')); c.restore();
  c.lineWidth = 7; const box = new Path2D('M26 70L73 67 75 115 25 117Z'); c.fillStyle = '#fff'; c.fill(box); c.stroke(box);
  // one line if it fits, otherwise two of about the same length
  c.font = font(100); const wide = (s: string): number => c.measureText(s).width / 100, words = text.split(' '); let lines = [text], best = wide(text) <= 3.7 ? 0 : Infinity;
  for (let i = 1; i < words.length && best > 0; i++) { const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')], w = Math.max(wide(two[0]), wide(two[1])); if (w < best) { best = w; lines = two; } }
  const px = Math.min(lines.length > 1 ? 57 : 62, 218 / Math.max(...lines.map(wide))); c.font = font(px); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  lines.forEach((s, i) => c.fillText(s, 194, 91 + px * 0.34 + (i - (lines.length - 1) / 2) * px * 0.9));
  if (ticked) { c.strokeStyle = PEN; c.lineWidth = 15; c.stroke(new Path2D('M30 86Q40 94 46 110Q58 70 92 42')); }
}
