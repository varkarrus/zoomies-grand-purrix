// What the menus put in the window besides a race: cats on the window seat waiting to be chosen, and the podium after a cup.
import * as THREE from 'three';
import { catById, guests, ROSTER } from '../cats/roster.ts';
import { catBody, hasBody } from '../cats/mesh.ts';
import { CatVisual } from '../cats/visual.ts';
import type { CatAnimInput, CatStatus, LightData, TrackData } from '../core/types.ts';
import { clamp01, damp, lerp, smooth } from '../core/math.ts';
import type { FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer, RenderView } from '../gfx/renderer.ts';
import { madeFor } from '../gfx/toon.ts';
import { TrackView } from '../gfx/trackview.ts';
import type { Fit, UI } from '../ui/ui.ts';
import { Affection } from './affection.ts';
import { Fitting } from './fitting.ts';
import { PODIUM, SEAT, studio } from './studio.ts';

const RAD = Math.PI / 180, FOV = 24;
const still = (pose: CatAnimInput['pose'], mood: CatAnimInput['mood'] = 'neutral'): CatAnimInput => ({
  state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0,
  mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood, pose,
});
const NOTHING: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 }, STRANGER: CatStatus = { ...NOTHING, shade: 1 };

/** What the player's cat does in front of the podium when it came fourth, fifth and so on down to last. It goes with the speeches in copy.ts. */
const ATTITUDE: [CatAnimInput['pose'], CatAnimInput['mood']][] = [['groom', 'smug'], ['sleep', 'sleepy'], ['sit', 'happy'], ['wave', 'happy'], ['loaf', 'neutral']];

/** A lamp with daylight in it, because in the evening sun every grey cat is brown. Brightest over whoever is filling in papers. */
const LAMP = { pos: new THREE.Vector3(-0.7, SEAT + 2.4, 3.2), color: new THREE.Color(), radius: 9 };

interface Model { id: string; visual: CatVisual; anim: CatAnimInput; t: number; picked: number; x: number; look: THREE.Vector3; seed: number }

export class Stage {
  readonly views: RenderView[]; readonly style; clock = 0;
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.3, 400); private gfx: GfxRenderer; private fx: FxSystem; private ui: UI; private data: TrackData; private view: TrackView; private lights: LightData[]; private root = new THREE.Group();
  private met: (id: string) => boolean; private slots: (Model | null)[] = []; private of = 1; private mode: 'cats' | 'podium' = 'cats'; private party = 0; private place = 1; private on = true; private fitting: Fitting | null = null; private lamp = 0; private glide = 0; private from = new THREE.PerspectiveCamera(); private love = new Affection();

  /** `met` tells whether the player knows a cat already. The others are a dark shape with eyes: what they look like is a present. */
  constructor(gfx: GfxRenderer, fx: FxSystem, ui: UI, met: (id: string) => boolean) {
    this.gfx = gfx; this.met = met; this.fx = fx; this.ui = ui; this.data = studio(this.love.things); this.style = this.data.style; const other = gfx.lights; this.view = madeFor(this.style, () => new TrackView(gfx, this.data)); this.lights = gfx.lights; gfx.lights = other; gfx.scene.add(this.root);
    this.views = [{ camera: this.camera, x: 0, y: 0, w: 1, h: 1, focus: new THREE.Vector3() }]; this.show(false);
  }

  /** Puts the room in the window, or takes it out. The caller sets the style. */
  show(on: boolean): void { if (on === this.on) return; this.on = on; this.view.root.visible = this.root.visible = on; if (on) this.gfx.lights = this.lights; this.fx.clear(); if (!on) { this.empty(); this.lamp = 0; } }
  private empty(): void { for (const s of this.slots) s?.visual.dispose(); this.slots = []; this.love.clear(); this.fitting?.dispose(); this.fitting = null; this.glide = 0; }

  /** Makes the next cat body nobody has asked for yet; call it when there is time. False = all done. */
  prepare(): boolean { for (const lod of [0, 1] as const) for (const c of [...ROSTER, ...guests()]) if (!hasBody(c.look, lod)) { catBody(c.look, lod); return true; } return false; }

  private model(id: string): Model { const visual = madeFor(this.style, () => new CatVisual(catById(id), { lod: 0 })); this.root.add(visual.root); return { id, visual, anim: still('idle'), t: 0, picked: -1, x: 0, look: new THREE.Vector3(), seed: Math.random() * 9 }; }

  private told = 1;
  /** The menu names every cat it shows, first to last, whenever something changes. One that is still being made up comes with its papers. */
  cat(slot: number, of: number, id: string, picked: boolean, fit?: Fit): void {
    if (this.mode !== 'cats') { this.empty(); this.mode = 'cats'; }
    if (fit) { if (!this.fitting) { const [m, ...rest] = this.slots; for (const o of rest) o?.visual.dispose(); this.slots = []; this.fitting = new Fitting(this.gfx, this.fx, this.camera, this.root, SEAT, m?.visual ?? null); } this.of = 1; this.fitting.order(fit); return; }
    if (this.fitting) { this.from.copy(this.camera); this.empty(); this.glide = 1; } this.of = of; this.told = slot + 1; while (this.slots.length > of) this.slots.pop()?.visual.dispose();
    let m = this.slots[slot] ?? null; if (!m || m.id !== id) { m?.visual.dispose(); m = this.slots[slot] = this.model(id); this.love.clear(); }
    if (picked && m.picked < 0) { m.picked = 0; m.anim.pose = 'win'; m.anim.mood = 'happy'; } else if (!picked && m.picked >= 0) { m.picked = -1; m.anim.pose = 'idle'; m.anim.mood = 'neutral'; }
  }

  /** The first three cats of a cup, and the player's own if there was no box left. `place` = how the best local player did. */
  podium(cats: readonly string[], place: number): void {
    this.empty(); this.mode = 'podium'; this.party = 0; this.place = place;
    const put = (id: string, x: number, y: number, z: number, pose: CatAnimInput['pose'], mood: CatAnimInput['mood']): void => { const m = this.model(id), V = m.visual.root; m.anim = still(pose, mood); this.slots.push(m); V.position.set(PODIUM.x + x, y + 0.12, z); V.scale.setScalar(1.75); V.rotation.y = x * -0.03; };
    cats.slice(0, 3).forEach((id, i) => put(id, ...PODIUM.tops[i], 0.2, i === 0 ? 'win' : i === 1 ? 'sit' : 'groom', i === 2 ? 'smug' : 'happy'));
    // fourth washes a paw, fifth is asleep, and so on: as the speech says
    if (place > 3 && cats[place - 1]) put(cats[place - 1], 0, 0, 5.2, ...ATTITUDE[Math.min(place, 8) - 4]);
  }

  update(dt: number, aspect: number): void {
    this.clock += dt; this.view.update(this.clock, dt, CALM); const cam = this.camera; cam.aspect = aspect;
    this.lamp += ((this.fitting ? 1 : this.mode === 'cats' ? 0.6 : 0) - this.lamp) * damp(4, dt); if (this.lamp > 0.01) { const more = this.of > 1; LAMP.pos.setX(more ? 0 : -0.7).setZ(more ? 7 : 3.2); LAMP.radius = more ? 18 : 9; LAMP.color.setRGB(0, 0.34, 0.95).multiplyScalar(this.lamp); this.gfx.frameLights.push(LAMP); }
    if (this.fitting) { this.fitting.update(dt, aspect, this.ui.stageFor(0, 1)); this.views[0].focus!.set(0, SEAT, 0); }
    else if (this.mode === 'cats') {
      while (this.slots.length > this.told) this.slots.pop()?.visual.dispose(); // somebody changed their mind
      // the camera backs off until every cat fits the piece of the window that the menu leaves free
      const r = this.ui.stageFor(0, this.of), tall = 2.75, wide = this.of > 1 ? 2.9 : 3.5, H = Math.max(tall / Math.max(0.08, r.h), wide / Math.max(0.05, r.w * aspect)), W = H * aspect, dist = H / (2 * Math.tan((FOV * RAD) / 2)), tilt = 9 * RAD;
      a.set(0, SEAT + 0.95, 0); cam.position.set(0, a.y + Math.sin(tilt) * dist, Math.cos(tilt) * dist); cam.up.set(0, 1, 0); cam.fov = FOV; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.lookAt(a); cam.updateMatrixWorld();
      b.set(0, SEAT, 0).project(cam); const feet = 0.5 - b.y * 0.5, want = r.y + r.h; cam.setViewOffset(1, 1, 0, feet - want, 1, 1);
      if (this.glide > 0) { // back from the papers: the camera walks
        this.glide = Math.max(0, this.glide - dt / 0.7); const k = smooth(this.glide), o = this.from; cam.position.lerp(o.position, k); cam.quaternion.slerp(o.quaternion, k); cam.setViewOffset(1, 1, 0, lerp(feet - want, o.view?.offsetY ?? 0, k), 1, 1); cam.updateMatrixWorld();
      }
      this.slots.forEach((m, i) => {
        if (!m) return; const s = this.ui.stageFor(i, this.of), x = (s.x + s.w / 2 - 0.5) * W, V = m.visual.root; m.t += dt; if (m.picked >= 0) { const old = m.picked; m.picked += dt; if (old === 0) { this.fx.burst('hearts', b.set(x, SEAT + 1.6, 0.4), { scale: 0.7 }); this.fx.burst('stars', b, { scale: 0.7 }); } if (m.picked > 2.2 && m.anim.pose === 'win') m.anim.pose = 'sit'; }
        const love = this.of > 1 && this.slots.length > 1 ? null : this.love.step(m.id, m.t, m.picked >= 0, x, W / 2, m.visual, m.anim, this.fx, dt);
        const hop = clamp01(m.t / 0.34), land = 1 + 0.14 * Math.sin(clamp01((m.t - 0.3) / 0.3) * Math.PI); V.position.set(x + (love?.x ?? 0), SEAT + (1 - hop) * hop * 3.2 * (1 - hop), 0); V.scale.set(lerp(0.7, 1, smooth(hop)) * land, lerp(0.7, 1, smooth(hop)) * (2 - land), lerp(0.7, 1, smooth(hop)) * land);
        const face = Math.atan2(-x, dist), turn = m.picked >= 0 ? 0.12 : 0.62 + 0.16 * Math.sin(this.clock * 0.55 + m.seed); V.rotation.y += ((love?.yaw ?? face + turn) - V.rotation.y) * (m.t < 0.05 ? 1 : damp(love?.yaw ? 11 : 5, dt)); // three-quarter view, eyes on the player
        m.look.copy(love?.look ?? cam.position).applyMatrix4(inv.copy(V.matrixWorld).invert()); m.anim.look = love?.look ? m.look : m.t > 0.5 && Math.sin(this.clock * 0.31 + m.seed * 3) > -0.55 ? m.look : null; m.anim.stateTime = m.t; m.visual.update(dt, m.anim, this.met(m.id) ? NOTHING : STRANGER);
      });
      this.views[0].focus!.set(0, SEAT, 0);
    } else {
      this.party += dt; const t = this.party, k = smooth(t / 3.2), sway = Math.sin(t * 0.22) * 0.16; cam.clearViewOffset(); cam.fov = lerp(26, 38, k); const d = lerp(12, 27.5, k) * Math.max(1, 1.5 / aspect); a.set(PODIUM.x, lerp(7.6, 4.7, k), 0);
      cam.position.set(a.x + Math.sin(sway) * d, a.y + lerp(0.3, 4.4, k), Math.cos(sway) * d); cam.up.set(0, 1, 0); cam.lookAt(a); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); this.views[0].focus!.copy(a);
      if (Math.floor(t / 0.8) !== Math.floor((t - dt) / 0.8)) { b.set(PODIUM.x + (Math.random() - 0.5) * 22, 11 + Math.random() * 5, Math.random() * 5 - 2); this.fx.burst('confetti', b, { count: this.place <= 3 ? 1.6 : 0.6, scale: 1.3 }); }
      this.slots.forEach((m, i) => { if (!m) return; m.t += dt; m.anim.stateTime = m.t; m.visual.update(dt, m.anim, NOTHING); void i; });
    }
    this.fx.update(dt, [cam]);
  }
}
const a = new THREE.Vector3(), b = new THREE.Vector3(), inv = new THREE.Matrix4(), CALM = { leaderLap: 1, finalT: -1 };
