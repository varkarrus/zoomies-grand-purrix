// Planet Mewton, part 11: under the ground. Crystals, mushrooms and pools of milk in the cavern, somebody's eyes in the dark, the crystal rail, and in the very middle the core.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext } from '../../core/types.ts';
import { rotQuat, type TrackKit } from '../kit.ts';
import { cave, VEIN } from './mewton_cave.ts';
import { PATHS } from './mewton_land.ts';
import { CREAM, DEEP, LILAC, MINT, PLUM, ROSE, SUN, WHITE } from './mewton_look.ts';
import * as P from './mewton_plan.ts';
import { CORE_S, inTube, TUBE_L } from './mewton_road.ts';
import { alien, ears, shard } from './mewton_shapes.ts';
import { billboard } from './mewton_show.ts';

const { R, RAD } = P, C = PATHS.cavern;
/** A place in the cavern, `off` units from the edge of the road (+ = left), on its floor or (`up`) on its ceiling. `room` = how far it is to the wall there. */
export function nook(s: number, off: number, turn = 0, lift = 0, top = false): P.Spot & { room: number } {
  const f = C.frame(s), q = Math.sign(off), u = f.pos.clone().addScaledVector(f.right, -(off + q * f.w)).normalize(), c = cave(u); return { ...P.spot(u.clone().multiplyScalar(R + (top ? c.roof : c.floor) + lift), f.tan, u, turn), room: -c.off };
}
export function growths(k: TrackKit): void {
  // only a few of them are in the way, and never two together: nobody should get wedged in here
  const firm: P.Spot[] = [], hard = (n: P.Spot, off: number): boolean => { const lon = P.lonLat(new Vector3(...n.at))[0]; if (Math.abs(off) > 7 || (lon > 194 && lon < 216) || lon > 228 || firm.some((o) => Math.hypot(o.at[0] - n.at[0], o.at[1] - n.at[1], o.at[2] - n.at[2]) < 11)) return false; firm.push(n); return true; };
  const hues: Hex[] = [ROSE, MINT, LILAC, '#5ad8ff', '#ffc27a'], r = k.rng;
  for (let i = 0; i < 92; i++) { const s = 8 + ((C.length - 30) * (i + r.next())) / 92, off = (2.6 + 15 * r.next()) * (i % 2 ? 1 : -1), n = nook(s, off, r.next() * 360, -0.2); if (n.room < 1.2 || keepOff(n.at)) continue; if (i % 5 < 3) k.place('crystals', { at: n.at, rot: n.rot, solid: hard(n, off), scale: 0.7 + 1.1 * r.next() ** 2 + Math.abs(off) * 0.05, tint: r.pick(hues) }); else k.place('mushroom', { at: n.at, rot: n.rot, solid: hard(n, off), scale: 0.6 + 1.3 * r.next(), tint: r.pick([ROSE, '#ffa86a', '#8fd8ff', MINT]) }); }
  for (let i = 0; i < 44; i++) { const n = nook(12 + (C.length - 40) * r.next(), (r.next() * 2 - 1) * 14 - 0.01, r.next() * 360, 0.4, true); if (n.room < 5) continue; const u = new Vector3(...n.up), f = new Vector3(0, 0, 1).applyQuaternion(rotQuat(n.rot, new Quaternion())), v = P.spot(new Vector3(...n.at), f, u.negate()); k.place('crystals', { at: v.at, rot: v.rot, scale: 0.9 + 1.3 * r.next(), tint: r.pick(hues), solid: false }); }
  // terraces of milk, with a rim that has grown round them
  for (const [s, off, w] of [[46, -8.6, 4.8], [72, 9.4, 5], [104, -9, 5.6], [118, -10.6, 4.6], [150, 9.4, 5], [176, -9.4, 5.6], [196, 10, 5]] as const) { const n = nook(s, off, 0, 0.45); if (n.room < 4 || keepOff(n.at, w + 1)) continue; k.group({ at: n.at, rot: n.rot }, () => { k.cyl(w, 1.1, { r2: w + 0.5, mat: 'tuberock', at: [0, -1, 0], sides: 20 }); k.cyl(w - 0.2, 0.14, { mat: 'milk', at: [0, 0.06, 0], sides: 20, surf: 'puddle' }); }); }
  // eyes, in pairs. They belong to people with clipboards
  for (const [j, [s, off]] of ([[34, 11], [52, 11], [70, -11], [92, -12], [112, 12], [138, 12], [158, -12], [186, 12]] as const).entries()) { const n = nook(s, off, off > 0 ? -90 : 90), u = new Vector3(...n.up), rot = rotQuat(n.rot, new Quaternion()).clone(), at = new Vector3(...n.at); if (n.room < 1.5) continue; k.mover(`peep${j}`, { solid: false, castShadow: false, motion: (t, p, q) => { const x = (t * 0.34 + j * 0.37) % 1, y = x < 0.62 ? P.ease(0, 0.08, x) - P.ease(0.54, 0.62, x) : 0; p.copy(at).addScaledVector(u, -4.4 + 4.2 * y); q.copy(rot); }, build: () => alien(k, { pose: 'notes', tint: '#4a3a9a' }) }); }
}
/** Nothing grows on a road, on the rail or right beside it. */
const keepOff = (at: readonly number[], room = 2.4): boolean => C.frames.some((f, i) => i % 2 === 0 && Math.hypot(f.pos.x - at[0], f.pos.y - at[1], f.pos.z - at[2]) < f.w + room) || VEIN.frames.some((f) => Math.hypot(f.pos.x - at[0], f.pos.y - at[1], f.pos.z - at[2]) < 6.5 && f.s > 3 && f.s < VEIN.length - 1) || (P.SIDE.back !== null && P.SIDE.back.clear.some((w) => w.frames.some((f, i) => i % 2 === 0 && Math.hypot(f.pos.x - at[0], f.pos.y - at[1], f.pos.z - at[2]) < f.w + room + 3)));
export function vein(k: TrackKit): void {
  k.rail(VEIN.frames.filter((_, i) => i % 3 === 0 || i === VEIN.frames.length - 1).map((f) => P.arr(f.pos)), { r: 0.42, mat: 'crystal', tint: MINT, sides: 6 });
  for (let s = 6; s < VEIN.length - 4; s += 11) { const f = VEIN.frame(s), u = f.pos.clone().normalize(), c = cave(u), h = f.pos.length() - R - c.floor; if (h < 1.6) continue; const g = P.spot(u.clone().multiplyScalar(R + c.floor - 0.4), f.tan, u); k.group({ at: g.at, rot: g.rot }, () => { shard(k, 0.85, h + 0.2, LILAC, [0, 0, 0], [0, s * 20, 0]); shard(k, 0.5, h * 0.5, MINT, [0.9, 0, 0.4], [0, 0, -22]); }); }
}
/** One sees from far away where the hole is: the light of the core comes up out of it and hangs in the crystals above. */
export function beacon(k: TrackKit): void {
  const side = new Vector3().crossVectors(P.IN, P.WEST).normalize(), h = P.spot(P.IN.clone().multiplyScalar(P.TUBE.floor - 7), P.WEST, P.IN); k.group({ at: h.at, rot: h.rot }, () => k.deco(() => { k.cyl(P.TUBE.r - 1.5, 38, { r2: P.TUBE.r + 3, mat: 'beam', tint: '#ff7a18', sides: 30, open: true }); k.cyl(P.TUBE.r - 6, 38, { r2: P.TUBE.r - 4, mat: 'beam', tint: '#ff9a28', sides: 24, open: true }); }));
  for (const [a, r, s, c] of [[0, 0, 2.7, '#ffc27a'], [40, 7, 1.9, ROSE], [165, 8, 2.1, SUN], [285, 7, 1.8, '#ffa86a'], [100, 14, 1.6, LILAC], [215, 15, 1.8, ROSE], [330, 15, 1.5, MINT]] as const) { const u = P.IN.clone().multiplyScalar(P.TUBE.floor + 20).addScaledVector(P.WEST, Math.cos(a * RAD) * r).addScaledVector(side, Math.sin(a * RAD) * r).normalize(), v = P.spot(u.clone().multiplyScalar(R + cave(u).roof + 1), P.WEST, u.clone().negate()); k.place('crystals', { at: v.at, rot: v.rot, scale: s, tint: c, solid: false }); }
  // and the slope behind it says the same in one word
  if (!P.SIDE.back) { const t = P.IN.clone().multiplyScalar(25).addScaledVector(P.WEST, -17.5).normalize(), n = P.WEST.clone().multiplyScalar(25).addScaledVector(P.IN, 17.5).normalize(), s = P.spot(P.IN.clone().multiplyScalar(P.TUBE.floor + 17).addScaledVector(P.WEST, -18.8).addScaledVector(n, 0.7), n, t); k.group({ at: s.at, rot: s.rot }, () => k.sign({ at: [0, 0, 0], rot: [0, 0, -90], size: [11, 13], icon: 'chevrons', fg: SUN, glow: 1.2 })); }
}
export function words(k: TrackKit): void {
  // on the cliff behind the hole, for everybody who still wonders where the road went
  if (!P.SIDE.back) { const c = P.spot(P.IN.clone().multiplyScalar(P.TUBE.floor + 1.6).addScaledVector(P.WEST, -P.TUBE.r + 0.35), P.WEST, P.IN); k.group({ at: c.at, rot: c.rot }, () => { for (const y of [4.6, -0.6, -5.8]) k.sign({ at: [0, y, 0], rot: [0, 0, -90], size: [4.6, 6], icon: 'chevrons', fg: SUN, glow: 1.3 }); }); }
  const a = nook(26, 6.5, -118), b = nook(C.length - 34, -3.4, 128); billboard(k, a, 9, 4, 'STALACTITES: TITE.\nSTALAGMITES: MITE.', { fg: MINT, bg: DEEP, frame: LILAC }); billboard(k, b, 9, 4.6, P.SIDE.back ? 'THIS ROOT GOES\nTO HIS HEAD' : 'CENTRE OF THE WORLD\nstraight down', { fg: DEEP, bg: MINT, frame: LILAC });
  // which way is down? The Department has looked into it and put up signs
  const T: [s: number, deg: number, text: string, bg: Hex, fg: Hex][] = [[16, 62, 'DOWN', '#e0503f', WHITE], [CORE_S - 40, -58, 'DOWN,\nSTILL', '#e0503f', WHITE], [CORE_S + 52, 58, 'UP\nFROM HERE', '#1f9a7a', WHITE], [CORE_S + 78, -60, 'NO, DOWN', '#e0503f', WHITE]];
  for (const [s, deg, text, bg, fg] of T) { const q = inTube(s, deg, 0, P.SIDE.back ? 0 : 180); k.group({ at: q.at, rot: q.rot }, () => { const solid = !P.SIDE.back; k.cyl(0.3, 3, { mat: 'gloss', tint: PLUM, sides: 6, solid }); k.box(5.4, 3.6, 0.4, { mat: 'gloss', tint: PLUM, at: [0, 2.6, 0], round: 0.2, solid }); k.sign({ at: [0, 4.4, 0.24], size: [4.9, 3.1], text: P.says(text), font: 'display', fg, bg }); }); }
}

/** The core of the world is what was left of the apple. It sleeps; when it wakes up, on the last lap, it forgets to pull. */
export function core(k: TrackKit): void {
  const up0 = new Vector3().crossVectors(P.IN, P.WEST).normalize(), face = P.IN.clone(), q0 = rotQuat(P.spot(new Vector3(), face, up0).rot, new Quaternion()).clone(), spin = new Quaternion(), y = new Vector3(0, 1, 0), awake = (c: MotionContext): number => P.ease(0, 1.2, c.finalT);
  const pose = (t: number, p: Vector3, q: Quaternion, c: MotionContext): void => { const w = awake(c); p.copy(up0).multiplyScalar(0.5 * Math.sin(t * 1.1) + 1.2 * w * Math.sin(t * 2.4)); q.copy(q0).multiply(spin.setFromAxisAngle(y, 0.45 * Math.sin(t * 0.31) + 0.3 * w * Math.sin(t * 1.7))); };
  k.mover('core', { castShadow: false, solid: false, motion: pose, build: () => {
    k.lathe([[0, -11.4], [3.4, -12.6], [6.8, -11.6], [7.4, -9], [5.6, -6.4], [3.7, -3], [3.4, 0], [3.8, 3.2], [6.2, 6.6], [8.6, 9.2], [8.2, 12], [4.6, 13.6], [1.2, 12.2], [0, 11.6]], { mat: 'corewall', sides: 26 });
    k.deco(() => { k.lathe([[5.4, -13.2], [7.5, -11.7], [8.0, -9], [6.9, -8]], { mat: 'gloss', tint: '#ff3f55', sides: 26 }); k.lathe([[7.6, 8], [9.1, 9.4], [8.8, 12.2], [4.8, 14], [1.3, 12.6]], { mat: 'gloss', tint: '#ff3f55', sides: 26 }); k.tube([[0, 11.6, 0], [0.6, 15, 0], [1.9, 17.6, 0.4]], 0.5, { mat: 'paint', tint: '#6b3a34', sides: 6 }); k.ball(2.2, { mat: 'leaf', tint: '#7fe6c0', at: [4, 17, 0.4], seg: 9, squash: 0.35 }); ears(k, 5, 13.4, 3.4, '#ff3f55', 'gloss');
      for (const [a, h] of [[70, 1], [130, -2], [190, 2.4], [250, -1], [300, 3]] as const) k.ball(0.75, { mat: 'paint', tint: '#5b2a2a', at: [Math.sin(a * RAD) * 3.6, h, Math.cos(a * RAD) * 3.6], seg: 7, scale: [1, 1.7, 1] }); k.ball(0.55, { mat: 'paint', tint: '#ff7fae', at: [0, 0.6, 3.9], seg: 7 }); for (const q of [-1, 1]) for (const e of [-0.3, 0.3]) k.tube([[q * 1.4, 0.3 + e, 3.6], [q * 3.4, 0.5 + e * 3, 3.9], [q * 5.4, 0.2 + e * 5, 3.4]], 0.1, { mat: 'glow', tint: CREAM, sides: 4 }); });
  } });
  k.mover('coreshut', { castShadow: false, solid: false, motion: (t, p, q, c) => { pose(t, p, q, c); if (c.finalT > 0.5) p.addScaledVector(up0, 400); }, build: () => { for (const q of [-1, 1]) k.tube([[q * 0.7, 2.7, 3.7], [q * 1.5, 2.0, 3.9], [q * 2.4, 2.8, 3.4]], 0.24, { mat: 'paint', tint: '#5b2a2a', sides: 5 }); k.tube([[-0.6, -0.4, 3.75], [0, -0.7, 3.85], [0.6, -0.4, 3.75]], 0.16, { mat: 'paint', tint: '#5b2a2a', sides: 5 }); for (const [i, x] of [2.6, 4.6, 7].entries()) k.sign({ at: [x, 5 + i * 1.9, 4 + i], size: [1.4 + i * 0.5, 1.6 + i * 0.6], text: 'z', font: 'hand', fg: WHITE, glow: 0.6, double: true }); } });
  k.mover('corewide', { castShadow: false, solid: false, motion: (t, p, q, c) => { pose(t, p, q, c); if (c.finalT <= 0.5) p.addScaledVector(up0, 400); }, build: () => { for (const q of [-1, 1]) { k.ball(1.75, { mat: 'glow', tint: WHITE, at: [q * 1.75, 2.8, 3.2], seg: 14 }); k.ball(0.95, { mat: 'paint', tint: '#1d1140', at: [q * 1.6, 2.9, 4.5], seg: 10 }); } k.ball(0.95, { mat: 'paint', tint: '#5b2a2a', at: [0, -1.2, 3.5], seg: 9, squash: 1.4 }); } });
  // what was lost down here goes round and round: balls of wool that think they are planets
  const out = new Vector3(), y1 = new Vector3(0, 1, 0), q1 = rotQuat(P.spot(new Vector3(), P.WEST, P.IN).rot, new Quaternion()).clone(); k.mover('orbit', { castShadow: false, solid: false, motion: (t, p, q) => { p.set(0, 0, 0); q.copy(q1).multiply(spin.setFromAxisAngle(y1, t * 0.5)); }, build: () => { for (const [i, [z, a, r, c]] of ([[16, 20, 1.5, ROSE], [2, 160, 2.1, '#5ad8ff'], [-13, 275, 1.7, MINT], [-22, 60, 2.2, LILAC], [-27, 190, 1.5, SUN], [-32, 320, 1.8, ROSE], [27, 235, 1.6, LILAC]] as const).entries()) { const x = P.girth(z) - 7.6 - r; out.set(Math.sin(a * RAD) * x, z, Math.cos(a * RAD) * x); k.ball(r, { mat: 'gloss', tint: c, at: P.arr(out), seg: 12 }); for (const w of [0, 60, 120]) k.torus(r * 1.01, 0.09, { mat: 'paint', tint: WHITE, at: P.arr(out), rot: [w, w * 2, 0], seg: 18, sides: 4 }); if (i % 2) k.torus(r * 1.75, 0.22, { mat: 'glow', tint: i % 4 === 1 ? SUN : MINT, at: P.arr(out), rot: [24, 0, 16], seg: 24, sides: 4 }); } } });
  // pips in the flesh of the world: solid, and never two side by side
  for (const [s, deg] of [[-34, 34], [-24, P.SIDE.back ? -52 : -30 /* the other way round everybody comes out of the bend there */], [-6, 26], [6, -24], [22, 30], [33, -34], [-30, 140], [-14, -120], [4, 110], [18, -128], [28, 128], [0, 146], [-20, 90], [14, -84]] as const) { const q = inTube(CORE_S + s, deg, -0.3, (s * 7) % 40); k.group({ at: q.at, rot: q.rot }, () => k.ball(1.5, { mat: 'gloss', tint: '#6b3030', at: [0, 0.3, 0], seg: 12, scale: [0.8, 0.75, 1.5], surf: 'slick' })); }
  // growths on the walls of the stony half, away from the road, and machines on the other: on the side where nobody comes round from the far wall
  for (let i = 0; i < 26; i++) { const s = 6 + (CORE_S - 58) * (i / 26), q = inTube(s, 70 + ((i * 97) % 220), -0.2, i * 50); k.place('crystals', { at: q.at, rot: q.rot, solid: false, scale: 0.55 + 0.5 * k.rng.next(), tint: [ROSE, MINT, LILAC, '#5ad8ff'][i % 4] }); }
  for (let i = 0; i < 12; i++) { const s = CORE_S + 56 + ((TUBE_L - CORE_S - 84) * i) / 12, q = inTube(s, 198 + ((i * 47) % 84), 0, 180); k.place(i % 3 === 2 ? 'jarcat' : 'rack', { at: q.at, rot: q.rot, scale: 0.8, tint: [WHITE, '#ffe0ea', '#dcfff2'][i % 3] }); }
}
