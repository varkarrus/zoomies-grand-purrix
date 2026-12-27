// Looks at a track without racing on it. See tools/look.mjs for the command line, docs/TRACK_GUIDE.md for how to use it.
import * as THREE from 'three';
import { RF } from '../src/core/types.ts';
import type { RouteSample, TrackDef } from '../src/core/types.ts';
import { GfxRenderer } from '../src/gfx/renderer.ts';
import type { RenderView } from '../src/gfx/renderer.ts';
import { TrackView } from '../src/gfx/trackview.ts';
import { Dresser } from '../src/gfx/looks.ts';
import { lapAt } from '../src/sim/route.ts';
import { World, makeHit } from '../src/sim/world.ts';
import { defFile } from '../src/track/infos.ts';

const q = new URLSearchParams(location.search), id = q.get('id') ?? 'kitchen', canvas = document.getElementById('c') as HTMLCanvasElement, labels = document.getElementById('l')!;
const gfx = new GfxRenderer(canvas, (q.get('quality') as 'high') ?? 'high'); gfx.resize(innerWidth, innerHeight, 1);
const mod = (await import(/* @vite-ignore */ `/src/track/defs/${defFile(id)}.ts`)) as { track: TrackDef }; // by address, so brand-new files work without restarting the server
const t0 = performance.now(), track = mod.track.build(), t1 = performance.now(); gfx.setStyle(track.style); const view = new TrackView(gfx, track); const world = new World(track); let time = 2; const ctx = { leaderLap: 1, finalT: -1 };
console.log(`# built in ${(t1 - t0).toFixed(0)} ms, view in ${(performance.now() - t1).toFixed(0)} ms`);

const routeOf = (name?: string) => track.routes.find((r) => r.id === (name ?? 'main')) ?? track.routes[0]; const h = makeHit(), v = new THREE.Vector3(), w = new THREE.Vector3();
const say = (x: number, y: number, s: string) => { const b = document.createElement('b'); b.style.left = `${x * 100}%`; b.style.top = `${y * 100}%`; b.style.padding = '4px 7px'; b.textContent = s; labels.append(b); };
/** Camera where the game's would be when a cat is at distance `s`. */
function chase(s: number, route?: string, dist = 7.6, height = 3.5): THREE.PerspectiveCamera {
  const r = routeOf(route), i = Math.round(s / r.spacing), S = r.samples, at = (k: number): RouteSample => S[r.closed ? ((k % S.length) + S.length) % S.length : Math.min(S.length - 1, Math.max(0, k))]; const p = at(i), up = p.up, back = at(i - 3).tan.clone().add(p.tan).normalize(); if (Math.abs(back.dot(up)) > 0.8) back.copy(at(i - 8).tan); const cam = new THREE.PerspectiveCamera(66, 16 / 9, 0.1, 3000); cam.up.copy(up);
  const eye = p.pos.clone().addScaledVector(up, 1.2); v.copy(back).multiplyScalar(-dist).addScaledVector(up, height - 1.2); const l = v.length(); if (world.ray(eye, w.copy(v).divideScalar(l), l, h)) v.multiplyScalar(Math.max(0.25, (h.t - 0.4) / l)); cam.position.copy(eye).add(v); const ah = at(i + 6); cam.lookAt(w.copy(ah.pos).addScaledVector(ah.up, 1).lerp(eye, 0.45)); return cam;
}
let look: string | undefined;
/** What a racer wears there: the look asked for, or the one of this lap. `s` = how far into the lap each view is. */
function dress(views: RenderView[], s: number[]): void {
  if (!track.style.looks) return; const laps = track.info.laps ?? 3; views.forEach((v, i) => { const lap = track.laps ? lapAt(track, s[i] ?? 0) + 1 : ctx.leaderLap; v.worn = look === undefined ? new Dresser(track.style).look({ t: time, lap, lead: lap, laps, finalT: ctx.finalT, s: s[i] ?? 0, race: Math.min(1, (lap - 1 + (s[i] ?? 0) / track.routes[0].length) / laps) }, 0) : { a: 0, b: ['', ...Object.keys(track.style.looks!)].indexOf(look), k: 1 }; });
}
function draw(views: RenderView[], s: number[] = []): void { world.step(time, 1 / 120, ctx); view.update(time, 1 / 60, ctx); dress(views, s); for (let i = 0; i < 2; i++) gfx.render(views, time); }
const full = (camera: THREE.PerspectiveCamera): RenderView[] => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); return [{ camera, x: 0, y: 0, w: 1, h: 1, focus: undefined }]; };

let ribbons: THREE.Group | null = null; const COL = { road: '#39ff6a', alt: ['#ffd400', '#ff8a00', '#d58bff', '#00e1ff', '#ff6fb5'], air: '#ffffff', wall: '#ff5b2e', climb: '#ff0044', rail: '#00b7ff' };
/** Draws the routes: green main road, yellow/orange alternatives, white = airborne, orange-red = wall-run, red = climb, blue = rail, cubes = take-off points. */
function overlay(on: boolean): void {
  if (ribbons) { gfx.overlay.remove(ribbons); ribbons = null; } if (!on) return; ribbons = new THREE.Group();
  track.routes.forEach((r, ri) => {
    const pos: number[] = [], col: number[] = [], c = new THREE.Color(); const S = r.samples, n = r.closed ? S.length : S.length - 1; for (let i = 0; i < n; i++) { const a = S[i], b = S[(i + 1) % S.length], f = a.flags; c.set(f & RF.AIR ? COL.air : f & (RF.WALL_L | RF.WALL_R) ? COL.wall : f & RF.CLIMB ? COL.climb : f & RF.RAIL ? COL.rail : ri ? COL.alt[(ri - 1) % 5] : COL.road); const q0 = [a, b].flatMap((s) => { const rt = new THREE.Vector3().crossVectors(s.tan, s.up).normalize(); if (rt.lengthSq() < 0.5) rt.set(1, 0, 0); const o = s.pos.clone().addScaledVector(s.up, 0.25); const hw = f & 31 ? 0.35 : s.halfWidth; return [o.clone().addScaledVector(rt, -hw), o.clone().addScaledVector(rt, hw)]; }); for (const k of [0, 1, 3, 0, 3, 2]) { pos.push(q0[k].x, q0[k].y, q0[k].z); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthTest: false })); m.frustumCulled = false; ribbons!.add(m);
    for (const s of S) if (s.flags & (RF.JUMP_TAP | RF.JUMP_HOLD | RF.JUMP_GLIDE)) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshBasicMaterial({ color: s.flags & RF.JUMP_GLIDE ? '#00ffff' : '#ff00ff', depthTest: false })); b.position.copy(s.pos).addScaledVector(s.up, 0.8); ribbons!.add(b); }
  }); gfx.overlay.add(ribbons);
}

const api = {
  /** Race time for everything that moves; lap/final time for tracks that change. */
  setTime(t: number, lap = 1, finalT = -1) { time = t; ctx.leaderLap = lap; ctx.finalT = finalT; },
  /** Puts on one of the style's looks by name ('' = the style itself), whatever the lap says. */
  wear(name?: string) { if (name && !track.style.looks?.[name]) throw new Error(`no look called ${name}`); look = name; },
  overlay,
  /** One view from the racing camera at distance s along a route. */
  at(s: number, route?: string, dist?: number, height?: number) { labels.innerHTML = ''; draw(full(chase(s, route, dist, height)), [s]); say(0, 0, `${route ?? 'main'} ${s}`); },
  cam(px: number, py: number, pz: number, tx: number, ty: number, tz: number, fov = 60) { labels.innerHTML = ''; const c = new THREE.PerspectiveCamera(fov, 1, 0.1, 4000); c.position.set(px, py, pz); c.lookAt(tx, ty, tz); draw(full(c)); },
  /** `n` racing-camera views from distance a to b, as a contact sheet. */
  sheet(a = 0, b = routeOf().length, n = 12, route?: string) { labels.innerHTML = ''; const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols), out: RenderView[] = [], where: number[] = []; for (let i = 0; i < n; i++) { const s = a + ((b - a) * i) / Math.max(1, n - (b - a >= routeOf(route).length - 1 && routeOf(route).closed ? 0 : 1)); const camera = chase(s, route); camera.aspect = innerWidth / cols / (innerHeight / rows); camera.updateProjectionMatrix(); where.push(s); const x = (i % cols) / cols, y = Math.floor(i / cols) / rows; out.push({ camera, x, y, w: 1 / cols, h: 1 / rows }); say(x, y, `${route ?? 'main'} ${s.toFixed(0)}`); } draw(out, where); },
  /** The whole track from above (or from `tilt` degrees off vertical), with routes drawn in. `box` = [x0, z0, x1, z1] to zoom in; `cut` hides everything above that height. */
  map(tilt = 0, box?: number[], cut?: number) { labels.innerHTML = ''; overlay(true); const S = track.routes.flatMap((r) => r.samples), xs = S.map((s) => s.pos.x), zs = S.map((s) => s.pos.z), ys = S.map((s) => s.pos.y); const [x0, z0, x1, z1] = box ?? [Math.min(...xs) - 15, Math.min(...zs) - 15, Math.max(...xs) + 15, Math.max(...zs) + 15]; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, asp = innerWidth / innerHeight, half = Math.max((z1 - z0) / 2, (x1 - x0) / 2 / asp), fov = 12, D = half / Math.tan((fov / 2) * (Math.PI / 180)); const c = new THREE.PerspectiveCamera(fov, asp, D * 0.05, D * 4), a = (tilt * Math.PI) / 180, y = ys.reduce((m, k) => m + k, 0) / ys.length; c.position.set(cx, y + D * Math.cos(a), cz - D * Math.sin(a)); c.up.set(0, Math.sin(a), Math.cos(a)); c.lookAt(cx, y, cz); c.near = Math.max(1, c.position.y - (cut ?? Math.max(...ys) + 6)); /* looks under ceilings */ c.updateProjectionMatrix(); const fog = track.style.fog; gfx.setStyle({ ...track.style, fog: { ...fog, near: 1e5, far: 2e5 } }); draw([{ camera: c, x: 0, y: 0, w: 1, h: 1 }]); gfx.setStyle(track.style); overlay(false); const p = new THREE.Vector3(); for (const r of track.routes) for (let s = 0; s < r.length; s += r.closed ? 50 : 25) { p.copy(r.samples[Math.min(r.samples.length - 1, Math.round(s / r.spacing))].pos).project(c); if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1) say(p.x / 2 + 0.5, 0.5 - p.y / 2, r.closed ? `${s}` : `${r.id} ${s}`); } },
  fly(i: number, k = 0) { labels.innerHTML = ''; const f = track.flyover[i]; const c = new THREE.PerspectiveCamera(60, 1, 0.1, 4000); c.position.set(...f.from).lerp(v.set(...f.to), k); c.lookAt(w.set(...f.lookFrom).lerp(v.set(...f.lookTo), k)); draw(full(c)); },
  stats: () => gfx.stats,
};
Object.assign(window, api, { track, gfx, view }); api.at(0); (window as unknown as { __ready: boolean }).__ready = true;
export type TrackApi = typeof api;
