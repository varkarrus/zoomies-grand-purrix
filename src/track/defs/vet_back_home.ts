// Second Opinion, part 5: the last lap. In the cellar he finds what he has been looking for, puts it on, and from then on he sees nothing and is happy. He runs home, and there is a wall.
import { Quaternion, Vector3 } from 'three';
import { clamp, smooth } from '../../core/math.ts';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { DASH, HAPPY, HOLE, off, SETTLED, WALL_X } from './vet_back_plan.ts';
import { BLOOD_ORANGE, gloss, INK, lamp, matte, metal, RED, STEEL_, WHITE, YELLOW } from './vet_look.ts';
import { inTurn, plate } from './vet_parts.ts';
import { coneHead } from './vet_cone.ts';

/** Him, from the front, cone and all: half of the outline, from the ground up. */
const HALF: [number, number][] = [[8.6, 0], [9.2, 5], [8.4, 8.6], [6.4, 10], [7.4, 12.4], [9.6, 15.6], [11.8, 19.4]];
const SHAPE: [number, number][] = [...HALF, ...[...HALF].reverse().map(([x, y]): [number, number] => [-x, y])];
const RUN: V3[] = [DASH.from, [32, 0, -8], ...HAPPY.pts.filter((q) => q.p[2] < 122).map((q) => q.p), [-15, 0, 128], [-11, 0, 141], [-1, 0, 149], [9, 0, 150]];

export function wall(k: TrackKit): void {
  const road = k.curve(RUN.map((p) => ({ p })), { step: 1 }); let hit = 0; while (road.at(hit).pos.z < 114 && hit < road.length - 1) hit++;
  /** Seconds since the wall gave way, or a negative number. Whoever comes too early runs through it himself: it is only plaster. */
  const burst = (t: number, c: MotionContext): number => { const s = off(t, c); return Math.max(s < 0 ? -1 : s - hit / DASH.speed, c.finalT < 0 ? -1 : F.since(t, c, 'through')); };
  k.zone('trigger', [32, 5, -62], [30, 14, 6], { name: 'off he goes', keep: true, when: (_t, c) => c.finalT >= SETTLED - 2 }); k.zone('trigger', [WALL_X, 6, 111], [24, 14, 7], { name: 'through', keep: true, when: (_t, c) => c.finalT >= SETTLED - 0.5 });
  const { w, h } = HOLE, box: [number, number][] = [[-w / 2 - 0.05, -0.1], [w / 2 + 0.05, -0.1], [w / 2 + 0.05, h + 0.05], [-w / 2 - 0.05, h + 0.05]], cut: [number, number][] = SHAPE.map(([x, y]) => [x, Math.max(y, -0.05)]);
  k.extrude(box, 2.08, { mat: 'clinic', tint: '#e9edcf', at: [WALL_X, 0, 117], holes: [cut] }); k.extrude(box, 2.08, { mat: 'render', tint: '#a9b6b2', at: [WALL_X, 0, 119.05], holes: [cut] });
  k.mover('plaster', { castShadow: false, motion: (_t, p, q, c) => { p.set(WALL_X, c.finalT >= SETTLED - 0.6 ? -900 : 0, 118); q.identity(); }, build: () => { k.blocker(w - 1, h, 3.4, { at: [0, -0.2, 0] }); } });
  k.mover('him, in plaster', { solid: false, castShadow: false, motion: (t, p, q, c) => { const s = burst(t, c), a = clamp(s / 0.5, 0, 1); p.set(WALL_X, s > 0.5 ? -7 * (s - 0.5) : 0, 118 + 2 * a); if (s > 1.6) p.y = -900; q.setFromAxisAngle(SIDE, 1.5 * a * a); }, build: () => { const S = SHAPE.map(([x, y]): [number, number] => [x * 0.995, y * 0.997]); k.extrude(S, 1.96, { mat: 'clinic', tint: '#e9edcf', at: [0, 0, -0.98] }); k.extrude(S, 1.96, { mat: 'render', tint: '#a9b6b2', at: [0, 0, 1] }); } });
  // bits of wall
  for (let i = 0; i < 9; i++) { const a = -1.3 + (i * 2.6) / 8, v = 13 + (i % 3) * 5; k.mover(`rubble${i}`, { solid: false, motion: (t, p, q, c) => { const s = burst(t, c), u = Math.max(0, s), y = 3 + (i % 4) * 4 + (6 + (i % 5)) * u - 17 * u * u; p.set(WALL_X + Math.sin(a) * (4 + v * Math.min(u, 1.3)), s < 0 ? -900 : Math.max(-0.3, y), 119 + Math.cos(a) * v * Math.min(u, 1.3)); q.setFromAxisAngle(SPIN, Math.min(u, 1.2) * (3 + i)); }, build: () => { k.box(2.4 + (i % 3), 1.8, 1.6 + (i % 2), { mat: 'clinic', tint: i % 2 ? '#e9edcf' : '#a9d3bd', solid: false }); } }); }
  k.board({ at: [WALL_X, 24.6, 115.85], rot: 180, size: [22, 5.6], fg: '#7dff9a', bg: '#14241c', small: '#d8ffe0', glow: 1.2, words: (_t, c) => (c.finalT >= SETTLED ? OPEN : SOLID) }); k.box(23, 6.6, 0.3, { ...matte('#26222e', [WALL_X, 21.3, 116.1]), solid: false });
  k.light([WALL_X, 13, 124], '#ffd8a0', { radius: 36, intensity: 0.8, look: 'dawn' });
  // the red carpet: it is only there on the day he comes home, and it lies where he ran
  k.mover('red carpet', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT >= SETTLED - 1 ? 0 : -900, 0); q.identity(); }, build: () => { k.road(HAPPY.pts.slice(2, -4).map((n) => ({ p: [n.p[0], 0.12, n.p[2]] as V3, w: 7.6 })), { mat: 'carpet', thick: 0.08, step: 2 }); } });
  // the old way is roped off, or one runs all round the waiting room and stands in front of a shutter
  k.mover('belts', { castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT >= SETTLED - 1 ? 0 : -900, 0); q.identity(); }, build: () => {
    BELTS.forEach(([x, z], i) => {
      k.deco(() => { k.cyl(1.3, 0.4, { ...metal(STEEL_, [x, 0, z]), sides: 14 }); k.cyl(0.32, 5.4, { ...metal(STEEL_, [x, 0.3, z]), sides: 8 }); k.ball(0.55, { ...lamp('#ffcf6a', [x, 6, z]), seg: 9 }); });
      if (!i) return; const [a, b] = BELTS[i - 1], dx = x - a, dz = z - b, L = Math.hypot(dx, dz); k.group({ at: [(x + a) / 2, 0, (z + b) / 2], rot: (Math.atan2(-dz, dx) * 180) / Math.PI }, () => { for (const y of [2, 4.2]) k.box(L - 0.6, 0.9, 0.16, { ...gloss(RED, [0, y, 0]), solid: false }); k.blocker(L, 12, 0.8, { at: [0, 0, 0] }); });
    });
    k.box(0.5, 9.4, 0.5, { ...metal(STEEL_, [3, 0, 50]), solid: false }); k.sign({ at: [3, 11.8, 50.2], rot: 133, size: [15, 5.6], text: 'NEW:\nA HOLE', icon: 'arrowL', fg: '#7dff9a', bg: '#14241c', glow: 1.2 });
  } });
  // and because nobody uses the front door any more
  k.mover('front door', { motion: (t, p, q, c) => { const s = burst(t, c); p.set(-78, 16.6 * (1 - smooth(clamp((s - 0.4) / 0.8, 0, 1))), 117); q.identity(); }, build: () => { for (let i = 0; i < 8; i++) k.box(20.6, 1.95, 1.2, { ...metal(i % 2 ? '#8f9a98' : '#7a8684', [0, i * 2.08, 0]), surf: 'slick' }); k.box(20.8, 0.8, 1.9, { ...matte(YELLOW, [0, -0.06, 0]), surf: 'slick' }); plate(k, 'CLOSED.\nPLEASE USE THE HOLE', [0, 9, -0.75], 180, [16, 6], { fg: RED, bg: WHITE, glow: 0.4 }); } });
  k.box(24, 3.4, 1.7, { ...metal('#6f7a78', [-78, 17.6, 115]), solid: false });
  // he runs ahead of whoever comes first, and stops beside the road: he has arrived
  k.mover('home he goes', { solid: false, motion: (t, p, q, c) => {
    const s = off(t, c); if (s < 0) { p.set(0, -900, 0); q.identity(); return; } const L = road.length, u = Math.min(L - 0.5, DASH.speed * s), f = road.at(u), done = clamp((s - L / DASH.speed) / 0.7, 0, 1), jolt = Math.abs(u - hit) < 6 ? 1 : 0;
    p.copy(f.pos); p.y += done < 1 ? 1.1 * Math.abs(Math.sin(t * 9)) : 0.9 * Math.abs(Math.sin(t * 3.2)); q.setFromAxisAngle(UP, Math.atan2(f.tan.x, f.tan.z) * (1 - done) + 2.7 * done); q.multiply(LEAN.setFromAxisAngle(SIDE, (done < 1 ? 0.16 : 0) - 0.3 * jolt));
  }, build: () => coneHead(k, 'Cone Head, going home', 5.2, (t, c) => { const s = off(t, c); return s < 0 || s > road.length / DASH.speed ? 'win' : 'run'; }, (_t, c) => c.finalT >= 0) });
  k.board({ at: [27, 21, 148], rot: 205, size: [18, 5.2], fg: '#ffe9b0', bg: '#24302e', small: '#ff9a8a', glow: 0.8, words: (t, c) => (c.finalT >= SETTLED ? inTurn(GLAD, t, 1.6) : LOST) }); k.deco(() => k.cyl(0.4, 19, { ...metal(STEEL_, [27, -0.2, 148.2]), sides: 7 }));
}
const UP = new Vector3(0, 1, 0), SIDE = new Vector3(1, 0, 0), SPIN = new Vector3(0.6, 0.5, 0.62).normalize(), LEAN = new Quaternion();
/** Along the right-hand edge of the carpet, from the door of the corridor to where one can see the hole. */
const BELTS = [[17.5, 34], [13.4, 46.6], [4.5, 59.9], [-5.4, 71.7]] as const;
const SOLID = { big: 'NO EXIT', small: 'this is a wall' }, OPEN = { big: 'EXIT', small: 'this was a wall' };
const LOST = { big: 'LOST: ONE CONE', small: 'sees well. hates it' }, GLAD = [{ big: 'FOUND IT!', small: 'it was in lost property' }, { big: 'I SEE NOTHING.', small: 'it is wonderful' }, { big: 'SORRY ABOUT THE WALL', small: 'what wall?' }];

/** In the cellar, among the things nobody has asked for. For two laps it stands there under a lamp of its own; on the last one he has just come in. */
export function found(k: TrackKit): void {
  const at: V3 = [170, -17, 208.4]; k.box(7.6, 4.6, 5, { mat: 'gloss', tint: '#8a5a3a', at: [at[0], at[1] - 0.1, at[2]] }); plate(k, '1 CONE\nNOBODY HAS ASKED', [at[0], at[1] + 2.4, at[2] - 2.6], 180, [7, 3.2], { fg: INK, bg: '#ffe08a', font: 'hand', glow: 0.3 });
  k.blocker(12.4, 14, 0.8, { at: [160.4, at[1], 207.4], rot: 14 }); // fast cats slide past the counter and do not end up in the corner beside it
  k.mover('the cone', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(at[0], c.finalT > 0 ? -900 : at[1] + 5 + 0.3 * Math.sin(t * 1.6), at[2]); q.setFromAxisAngle(UP, t * 0.8); }, build: () => k.deco(() => { k.lathe([[1.4, 0], [5.1, 5.8]], { mat: 'conefoil', sides: 26, solid: false }); k.torus(5.1, 0.2, { ...gloss('#8fd0ff', [0, 5.8, 0]), seg: 28, sides: 6 }); k.torus(1.5, 0.3, { ...gloss('#ff8fb0', [0, 0, 0]), seg: 16, sides: 6 }); }) });
  k.light([at[0], at[1] + 11, at[2] - 5], '#bfe8ff', { radius: 19, intensity: 2 }); k.deco(() => { k.cyl(0.12, 2.6, { ...matte('#26222e', [at[0], -4.8, at[2] - 1]), sides: 4 }); k.cone(1.7, 1.7, { ...gloss(BLOOD_ORANGE, [at[0], -6.4, at[2] - 1]), sides: 14 }); k.ball(0.7, { ...lamp('#dff4ff', [at[0], -6.4, at[2] - 1]), seg: 9 }); });
  k.mover('he finds it', { solid: false, motion: (t, p, q, c) => { p.set(at[0] - 9, c.finalT >= 0 && c.finalT < 15 ? at[1] + 1.2 * Math.abs(Math.sin(t * 5)) : -900, at[2] - 1.5); q.setFromAxisAngle(UP, 2.6 + 0.3 * Math.sin(t * 5)); }, build: () => coneHead(k, 'Cone Head, complete', 4.4, 'win', (_t, c) => c.finalT >= 0 && c.finalT < 15) });
}
