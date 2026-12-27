// Bad Manors, part 8: the crypt, the casket, and its owner.
// First lap: he knocks. Second lap: it stands open a crack, and something in there looks back. Last lap: he is up.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { ghost } from './manors_folk.ts';
import { easel, runner } from './manors_hall.ts';
import { BRASS, CREAM, CRIMSON, GOLD, PALE, STONE, WALNUT, WINE, gloss, lamp, masonry, matte, stare, thin } from './manors_look.ts';
import { BPM, CAPE, CASKET, CRYPT, DOWN, beside, out } from './manors_plan.ts';
import { arc, candelabra, candles, coffin, column, gothic, grave, organ, tree, web } from './manors_things.ts';
import type { P2 } from './manors_things.ts';

const UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), Q = new Quaternion();
const HEAD = CASKET[1] + 2.4; // what the casket stands on

/** East of this the roof has come down: he would not fit under it, and on the first two laps the moon lies on his casket. */
const HOLE = -28;
/** What the last bend turns round. */
const TURN = [-28, -80] as const;
function ruin(k: TrackKit, z0: number, z1: number, h: number): void {
  const y = CRYPT + h; k.deco(() => {
    for (let i = 0; i < 9; i++) { const z = z0 + 2 + i * 3.8, w = 3 + ((i * 7) % 4); k.box(w, 1.9, 3.7, masonry(STONE, [HOLE + w / 2 - 0.4, y + 0.04, z], { rot: [((i * 5) % 7) - 3, 0, -4 - ((i * 3) % 9)] })); } // the broken edge
    for (let i = 0; i < 15; i++) for (const [z, s] of [[z0 - 1, 1], [z1 + 1, -1]]) { const x = HOLE + 3 + i * 4.2; if (s < 0 && x > -12 && x < 14) continue; k.box(4.1, 0.6 + ((i * 11 + (s > 0 ? 0 : 5)) % 6) * 0.7, 2.6, masonry(PALE, [x, y, z])); }
    for (const [x, z, a, c] of [[14.6, -93.4, 20, 2.8], [17.4, -95, 50, 3.4], [20.4, -97, 10, 2.6], [17, -93.2, 70, 4.2], [27, z0 + 5, 24, 2.6], [22, z0 + 3.4, 70, 1.8], [29.5, z1 - 5, 10, 2.4], [24.5, z1 - 3.6, 48, 1.6]]) k.box(c * 1.5, c, c, masonry(STONE, [x, CRYPT - 0.2, z], { rot: [8, a, 5] })); // what came down
  });
}

/** On the Backside there is a door in the north wall, to the old kitchen lift. */
export const LIFT = { x: -55.5, w: 9, h: 9 } as const;
export function crypt(k: TrackKit, back = false): void {
  const x0 = -110, x1 = 34, z0 = -125, z1 = -91, h = 19, m = (x0 + x1) / 2, mid = (z0 + z1) / 2;
  k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'flags', tint: '#b8a0c0', at: [m, CRYPT - 2.06, mid] }); k.road(DOWN.part('crypt', 'up'), { mat: 'flags', thick: 0.1 });
  k.wall([x0, z0 - 1], [x1, z0 - 1], { mat: 'stone', tint: PALE, y: CRYPT, h, t: 2 }); k.wall([x1, z1 + 1], [x0, z1 + 1], { mat: 'stone', tint: PALE, y: CRYPT, h, t: 2, openings: [{ at: x1 - 1, w: 22.1, h: 19 }, ...(back ? [{ at: x1 - LIFT.x, w: LIFT.w, h: LIFT.h }] : [])] }); k.wall([x1 + 1, z0], [x1 + 1, z1], { mat: 'stone', tint: PALE, y: CRYPT, h, t: 2 });
  k.box(HOLE - x0 + 2, 2, z1 - z0 + 4, { mat: 'stone', tint: STONE, top: 'grass', at: [(x0 - 2 + HOLE) / 2, CRYPT + h, mid] }); ruin(k, z0, z1, h);
  for (let i = 0; i < 10; i++) grave(k, [0, 1, 2, 4, 3][i % 5], [-104 + i * 7.6, CRYPT + h + 1.95, mid + ((i * 7) % 5) * 6 - 12], { rot: 60 + i * 13, lean: ((i * 5) % 9) - 4, scale: 1.2 }); tree(k, 1, [-60, CRYPT + h + 1.9, mid - 6], { scale: 1.3 }); tree(k, 0, [-38, CRYPT + h + 1.9, mid + 8]);
  for (const s of [-1, 1]) k.box(3, 16, 56, { mat: 'stone', tint: PALE, at: [1 + s * 12.5, CRYPT - 2, -62.5] });
  k.road(DOWN.pts.slice(-DOWN.part('bend', 'up').length - 6, -4).map(({ p }) => ({ p: [p[0] + 1, p[1] - 0.3, p[2]] as V3, w: 12 })), { mat: 'flags', tint: '#b8a0c0', thick: 0.4 }); // the ramp reaches from wall to wall
  k.road(DOWN.part('bend', 'exit').slice(0, -3).map(({ p: [x, y, z] }) => { const dx = x - TURN[0], dz = z - TURN[1], q = 29.5 / Math.hypot(dx, dz); return { p: [TURN[0] + dx * q, y - 0.32, TURN[1] + dz * q] as V3, w: 17.5 }; }), { mat: 'flags', tint: '#b8a0c0', thick: 0.4 }); // and in the bend as well, or whoever runs wide stands in front of its edge
  k.box(1, 9, 11, { mat: 'paint', only: 'collision', at: [17, CRYPT, -94.8], rot: 129, surf: 'slick' }); // nobody needs the corner behind the casket
  runner(k, DOWN.part('crypt', 'up')[back ? 'reverse' : 'slice'](), 10, 0.07); nave(k, z0, z1, back); trench(k, back);
}
function nave(k: TrackKit, z0: number, z1: number, back = false): void {
  // columns and ribs; between them the ancestors, who are having a lie-in
  for (let i = 0; i < 6; i++) { const x = -98 + i * 17; for (const z of [z0 + 1.6, z1 - 1.6]) if (z < -100 || x < -16) column(k, [x, CRYPT, z], 19, { r: 1.3, cats: i % 2 === 1 }); k.deco(() => k.tube(arc(0, 0, 15.4, 0, 180, 12, 0.5).map(([a, b]): V3 => [x, CRYPT + 11 + b, (z0 + z1) / 2 + a]), 0.8, matte(PALE, undefined, { sides: 6, step: 3 }))); }
  k.mover('snores', { motion: (t, p, q) => { p.set(0, 0.35 * Math.sin(t * 1.1), 0); q.identity(); }, solid: false, castShadow: false, build: () => { for (const [x, z, r] of [[-89.5, -120, 90], [-55.5, -120, 90], [-72.5, -96, -90]]) { ghost(k, [x + 1.6, CRYPT + 2, z], { rot: [-70, r, 0], scale: 1.1, hat: 'night', arms: 'none', mood: 'asleep' }); } } });
  for (let i = 0; i < 5; i++) { const x = -89.5 + i * 17; coffin(k, [x, CRYPT, z0 + 5], { rot: 90, scale: 1.25, tint: ['#8a5a9a', '#5a7a9a', '#9a5a5a', '#6a8a6a', '#9a7a4a'][i] }); if (x < -22 && !(back && i === 2)) coffin(k, [x, CRYPT, z1 - 5], { rot: -90, scale: 1.25, tint: ['#6a8a6a', '#9a5a5a', '#8a5a9a', '#5a7a9a'][i % 4] }); k.deco(() => { if (i % 2 === 0) { for (const [j, s] of [0.9, 1.3, 1.8].entries()) k.sign({ at: [x + 2 + j * 1.2, CRYPT + 6 + j * 1.8, z0 + 3.4], rot: -40, size: [s, s], text: 'Z', fg: '#d8ccff', font: 'display' }); } }); candles(k, [x + 8, CRYPT, z0 + 5.6], { scale: 1.5 }); if (x < -24) candles(k, [x + 8, CRYPT, z1 - 5.6], { scale: 1.5 }); }
  for (const s of [-1, 1]) beside(DOWN.part('crypt', 'bend'), s * 8, 2, 4).forEach(({ at }, i) => candles(k, at, { scale: 0.8 + (i % 3) * 0.16 })); beside(DOWN.part('bend', 'exit'), -9.4, 2).forEach(({ at }) => candles(k, at, { scale: 1 }));
  for (const [i, x] of [-88, -62, -36].entries()) k.light([x, CRYPT + 9, -108], i % 2 ? '#c89aff' : '#ffb46a', { intensity: 1.4, radius: 24, flicker: 'candle' });
  k.deco(() => { for (const [i, t] of ['UNCLE FANG', 'AUNT AUNT', 'THE TWINS\n(ALL SEVEN)', 'OCCUPIED', 'PLEASE KNOCK'].entries()) k.sign({ at: [-89.5 + i * 17, CRYPT + 8.6, z0 + 0.14], size: [6.4, 2.4], text: t, fg: '#3a2f5a', bg: '#c9c0ea', font: 'serif' }); web(k, [-109.6, CRYPT + 18.6, z0 + 0.6], 9, { rot: 45 }); });
  if (back) easel(k, [-24, CRYPT, -98.5], 'OUT.\nBACK BEFORE\nTHE SUN. N.', 55, 5.2); else easel(k, [-31, CRYPT, -96.5], 'DO NOT DISTURB.\nN.', -40, 5.2);
}
/** Up and out: a wall of little lights on either hand, and the night at the end. */
function trench(k: TrackKit, back = false): void {
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -86 + i * 9, y = Math.min(0, CRYPT + 2 + ((z + 80) / 47) * 10); if (z < -84) continue; candles(k, [1 + s * 10.2, Math.max(CRYPT, y - 0.2), z], { scale: 1.1 }); k.deco(() => { if (i % 2) k.sign({ at: [1 + s * 10.9, y + 6, z + 4], rot: back ? [0, -s * 90, 180] : -s * 90, size: [3.2, 3.2], icon: 'arrowU', fg: '#ffd98a' }); }); }
  k.deco(() => { k.sign({ at: [-10.9, -1.8, -58], rot: 90, size: [13, 3.6], text: back ? 'BEDROOMS.\nQUIET, PLEASE.' : 'LEAVING ALREADY?\nHE WILL BE HURT.', fg: '#ffe9b8', bg: '#3a2040', border: GOLD, font: 'serif' }); k.sign({ at: [12.9, -2.6, -64], rot: -90, size: [11, 3.2], text: back ? 'DOWN HERE IT IS\nSTILL MIDNIGHT' : 'TO THE GRAVEYARD\n(AND ROUND AGAIN)', fg: '#ffe9b8', bg: '#3a2040', border: GOLD, font: 'serif' }); });
  k.light([0, -2, -70], '#ffb46a', { intensity: 1.2, radius: 24, flicker: 'candle' }); k.light([0, 6, -46], '#b8a8ff', { intensity: 1, radius: 22 });
}

/** One lap he knocks, the next he peeps. */
const lap = (c: MotionContext): number => (c.finalT >= 0 ? 3 : c.leaderLap);
const knock = (t: number): number => { const x = (((t * BPM) / 60) % 12 + 12) % 12; return x < 3 ? Math.max(0, Math.sin((x % 1) * Math.PI) * (1 - (x % 1))) : 0; };
const lidOf = (t: number, c: MotionContext): number => { const n = lap(c); return n === 1 ? 0.16 * knock(t) : (n === 2 ? 0.34 : 0.52) + 0.07 * Math.sin(t * 1.7) + 0.05 * knock(t); };

/** `empty`: he is out. The lid leans beside it, and nothing knocks. */
export function casket(k: TrackKit, empty = false): void {
  const [x, y, z] = CASKET, body: P2[] = [[-3, -8.4], [3, -8.4], [4.6, 3], [2.8, 8.4], [-2.8, 8.4], [-4.6, 3]], inner = body.map(([a, b]): P2 => [a * 0.88, b * 0.94]), flatOn = { rot: [90, 90, 0] as V3 };
  k.cyl(13, 1.2, { mat: 'flags', tint: '#e8c8d8', at: [x, y, z], sides: 40 }); k.cyl(11.4, 1.2, { mat: 'flags', at: [x, y + 1.2, z], sides: 40 }); k.box(17, 5, 8, { mat: 'paint', only: 'collision', at: [x, HEAD, z], surf: 'slick' });
  k.group({ at: [x, HEAD, z] }, () => k.deco(() => {
    k.extrude(body, 4.2, matte(WINE, [0, 2.1, 0], { ...flatOn, holes: [inner] })); k.extrude(body.map(([a, b]): P2 => [a * 1.05, b * 1.03]), 0.5, gloss(GOLD, [0, 0.25, 0], flatOn)); k.extrude(body.map(([a, b]): P2 => [a * 1.05, b * 1.03]), 0.4, gloss(GOLD, [0, 4.06, 0], { ...flatOn, holes: [empty ? inner.map(([a, b]): P2 => [a * 0.97, b * 0.985]) : inner] })); k.extrude(inner, 0.4, matte('#ff5a7a', [0, 1.4, 0], flatOn)); // red velvet, slightly worn at the elbows
    k.ball(2.4, matte(CREAM, [6.2, 2.2, 0], { seg: 12, scale: [0.7, 0.42, 1] })); for (const q of [-1, 1]) for (const a of [-4.6, 0, 4.6]) k.torus(0.8, 0.18, gloss(BRASS, [a, 2.2, q * (4.2 - Math.abs(a) * 0.1)], { rot: [90, 0, 0], seg: 12, sides: 5 })); k.sign({ at: [-8.5, 2.3, 0], rot: -90, size: [4.6, 2.6], text: 'N.', fg: '#ffd98a', font: 'serif' });
    // at his bedside: slippers, the alarm clock, and a glass of water with his teeth in it
    k.lathe([[1.5, 0], [0.4, 0.4], [0.4, 2.4], [1.7, 2.8], [1.7, 3.1]], matte(WALNUT, [-3, 0, 7.6], { sides: 12 })); k.lathe([[0.55, 0], [0.7, 1.3]], { mat: 'glass', at: [-3.6, 3.1, 7.6], sides: 10 }); for (const q of [-0.2, 0.2]) k.cone(0.16, 0.7, lamp('#fffaf0', [-3.6 + q, 4.1, 7.6], { sides: 5, rot: [180, 0, 0] })); k.cyl(0.72, 0.5, gloss('#e0506a', [-2.2, 4, 7.5], { rot: [90, -70, 0], sides: 14 })); for (const q of [-1, 1]) k.ball(0.26, gloss('#e0506a', [-2.4, 4.8, 7.6 + q * 0.5], { seg: 7 }));
    for (const q of [0, 1.7]) { k.ball(0.9, matte('#8a4ad0', [-9.8, 0.4, 4 + q], { seg: 9, scale: [1.4, 0.6, 0.8] })); for (const e of [-1, 1]) k.cone(0.22, 0.5, matte('#8a4ad0', [-10.2, 0.8, 4 + q + e * 0.34], { sides: 4 })); }
  }));
  const hinge: V3 = [x, HEAD + 4.3, z - 4.5]; k.mover('lid', { motion: (t, p, q, c) => { // hinged on the side away from the road, until he throws it off
    const s = empty ? 9 : out(t, c); if (s < 0) { p.set(...hinge); q.setFromAxisAngle(X, -lidOf(t, c)); return; } const u = Math.min(1, s / 1.5); p.set(hinge[0] - 1 * u, hinge[1] + 13 * u * (1 - u) * 1.6 - 4 * u, hinge[2] - 4.6 * u); q.setFromAxisAngle(X, -0.5 - 1.25 * u - (u < 1 ? 2 * Math.PI * u * u : 2 * Math.PI)); q.multiply(Q.setFromAxisAngle(Z, 0.12 * u)); }, solid: false, build: () => k.group({ at: [0, 0, 4.5] }, () => k.deco(() => {
      const top = body.map(([a, b]): P2 => [a * 1.05, b * 1.03]); k.extrude(top, 0.7, matte('#9a2348', [0, 0.35, 0], flatOn)); k.extrude(body.map(([a, b]): P2 => [a * 0.7, b * 0.8]), 0.5, matte(WINE, [0, 0.9, 0], flatOn)); const bat: P2[] = [[0, 0.9], [0.5, 1.5], [0.7, 0.8], [2, 1.5], [3.4, 1], [2.7, 0.3], [2.2, -0.5], [1.4, -0.1], [0.7, -0.9], [0, -0.4], [-0.7, -0.9], [-1.4, -0.1], [-2.2, -0.5], [-2.7, 0.3], [-3.4, 1], [-2, 1.5], [-0.7, 0.8], [-0.5, 1.5]];
      k.extrude(bat, 0.3, gloss(GOLD, [1.4, 1.2, 0], { rot: [-90, 90, 0], scale: 0.8 })); for (const a of [-5, 5]) k.ball(0.4, gloss(GOLD, [a, 0.8, 3.4], { seg: 7 }));
    })) });
  if (!empty) k.mover('peep', { motion: (t, p, q, c) => { const n = lap(c), open = out(t, c) < 0 && n > 1, blink = (t % 3.4) > 3.2; p.set(x, open && !blink ? HEAD + 3.6 + (n === 3 ? 0.7 : 0) : -400, z + 1.4); q.setFromAxisAngle(UP, 0.16 * Math.sin(t * 0.8)); }, solid: false, castShadow: false, build: () => k.deco(() => { for (const s of [-1, 1]) { k.ball(0.62, stare('#ff4a4a', [5.6, 0, s * 1.05], { seg: 10, scale: [0.6, 1.1, 1] })); k.ball(0.62, stare('#ff4a4a', [2.6 + s * 0.95, 0, 2.6], { seg: 10, scale: [1, 1.1, 0.6] })); } }) });
  if (!empty) k.mover('claws', { motion: (t, p, q, c) => { const n = lap(c); p.set(x, out(t, c) < 0 && n === 3 ? HEAD + 4.3 + 0.12 * Math.sin(t * 6) : -400, z); q.identity(); }, solid: false, castShadow: false, build: () => k.deco(() => { for (const a of [-2.6, 1.6]) for (let i = 0; i < 4; i++) { k.ball(0.5, matte('#d8ccf0', [a + i * 0.8, 0.1, 4.6], { seg: 7, scale: [0.8, 0.7, 1.4] })); k.cone(0.16, 0.8, matte('#fffaf0', [a + i * 0.8, 0, 5.2], { sides: 5, rot: [115, 0, 0] })); } }) });
  // behind him a window he has bricked up twice, and the organ he is asked not to play after ten
  k.deco(() => { gothic(k, [33.8, CRYPT + 4, z], { rot: -90, w: 9, h: 14, pane: '#5f2a72', frame: '#c9b8e8' }); for (const s of [-1, 1]) organ(k, [31.6, CRYPT, z + s * 9.6], 5, 7.4, { rot: -90 }); for (const s of [-1, 1]) k.cloth([33.4, CRYPT + 18.6, z + s * 7], [33.4, CRYPT + 18.6, z + s * 3.4], [33.2, CRYPT + 2, z + s * 5.4], [33.2, CRYPT + 2, z + s * 7], { ...thin(CRIMSON), wave: 0.4, folds: 2, seg: 8 }); });
  for (const s of [-1, 1]) candelabra(k, [x - 9, HEAD, z + s * 7], { rot: 90, scale: 1.2 }); k.light([x - 4, HEAD + 11, z], '#ff7a8a', { intensity: 1.5, radius: 26 }); k.light([x - 12, HEAD + 8, z + 4], '#ffd9a0', { intensity: 1.3, radius: 18, look: 'his' });
}

/**
 * Lord Nosfuratu. He is let out by the first cat of the last lap that comes down the green stair (the trigger zone stands there), so that he is just getting up when it arrives.
 * He rises stiff as a plank, yawns, and sings along with his own tune. When the last cat has come by he goes after it, picks it up by the scruff and brings it home; he is the host, after all.
 */
export const RISE = 5.2, BIG = 1.75;
/** Where along the race he waits for the last cat: beside the casket, on the third time round. A race of another length does without the lift. */
const LAP = 1254.8, WAIT = 2 * LAP + 1160, gone = (c: MotionContext): boolean => (c.chase?.host ?? 0) > WAIT + 0.5;
export function lord(k: TrackKit): void {
  const [x, , z] = CASKET, vines = DOWN.at('vines'); k.zone('trigger', [vines[0], vines[1] + 8, vines[2]], [28, 24, 4], { name: 'sfx:coffinLid', when: (_t, c) => c.finalT * (c.pace ?? 1) > 16 }); // not before: until then it is the stragglers of the second lap who come by
  k.star('lord', 'nosfuratu', { at: [x, HEAD + 1.6, z], rot: -90, scale: BIG, act: (t, c) => (out(t, c) < RISE ? 'rise' : 'sing'), when: (t, c) => out(t, c) >= 0 && !gone(c), motion: (t, p, _q, c) => { const s = Math.max(0, out(t, c) - RISE); p.y += Math.min(1, s / 2) * (1.6 + 0.6 * Math.sin(t * 1.5)); p.x -= 2 * Math.min(1, s / 2); } });
  // and because he is a ghost he is also up there at the same moment, on his own roof, as large as he feels: whoever comes out of the ground runs home towards him
  k.star('host at large', 'nosfuratu', { at: [0, 36, 200], rot: 180, scale: 8.5, act: 'sing', when: (t, c) => out(t, c) >= 2.6, motion: (t, p, _q, c) => { const u = Math.min(1, Math.max(0, (out(t, c) - 2.6) / 2.4)); p.y -= 95 * (1 - u) ** 3; p.y += 1.6 * Math.sin(t * 1.3); p.x += 5 * Math.sin(t * 0.7); } });
  F.chaser(k, 'host', { who: 'last', lead: 1, speed: 55, den: WAIT, when: (t, c) => out(t, c) >= RISE, lift: 1, carry: { seat: [0, 3, 0], hold: 1.4, radius: 6.5, offset: [0, 2, 1], when: (_t, c) => gone(c) }, pose: (t, p, _q, c) => { p.y = gone(c) ? 0.8 * Math.sin(t * 2.2) : -9000; }, build: () => { k.star('hunter', 'nosfuratu', { at: [0, 6, 6], act: 'swoop', scale: 0.95, when: (_t, c) => gone(c) }); } });
}

/** Gold thread across the cape, for whoever would rather be over the finish line than on his shoulder. */
function hem(k: TrackKit, at: number): void {
  const F0 = k.curve(CAPE).frames, f = F0[Math.round(at * (F0.length - 1))], left = new Vector3().crossVectors(f.up, f.tan), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(left, f.up, f.tan), 'YXZ'), p = f.pos.clone().addScaledVector(f.up, 0.2), D = 180 / Math.PI;
  k.boostPad([p.x, p.y, p.z], [e.x * D, e.y * D, e.z * D], { w: 4.4, l: 4, power: 1.5, color: '#ffcf73', color2: '#fff3c2' });
}
/** The pattern of the carpet on the cape. It leans with the road, or half of it would sink in. */
function lining(k: TrackKit, w: number): void {
  const s = G.shape(), F0 = k.curve(CAPE).frames.filter((_, i, all) => i % 3 === 0 || i === all.length - 1), l = new Vector3(), at = (f: (typeof F0)[number], x: number): V3 => { l.crossVectors(f.up, f.tan).normalize(); const p = f.pos.clone().addScaledVector(l, x * w).addScaledVector(f.up, 0.12); return [p.x, p.y, p.z]; }; let v = 0;
  for (let i = 1; i < F0.length; i++) { const a = F0[i - 1], b = F0[i], d = a.pos.distanceTo(b.pos) / w; G.quad(s, at(a, 0.5), at(a, -0.5), at(b, -0.5), at(b, 0.5), [-0.5, v, 0.5, v + d]); v += d; } k.add(s, { mat: 'carpet', solid: false });
}
/** Beside the road the cape hangs down to the floor for as long as nobody fits under it: one slides along it instead of getting wedged. */
function skirt(k: TrackKit): void {
  const s = G.shape(), F0 = k.curve(CAPE).frames.filter((f) => f.pos.y < CRYPT + 4), l = new Vector3(), edge = F0.filter((_, i) => i % 3 === 0).map((f, i, all): V3 => { const w = 4.75 - 0.6 * (i / all.length); l.crossVectors(f.up, f.tan).normalize(); return [f.pos.x - l.x * w, f.pos.y - l.y * w - 0.05, f.pos.z - l.z * w]; });
  for (let i = 1; i < edge.length; i++) { const a = edge[i - 1], b = edge[i]; G.quad(s, [a[0], CRYPT - 0.1, a[2]], [b[0], CRYPT - 0.1, b[2]], b, a, [i - 1, 0, i, 1]); } k.add(s, { ...thin(CRIMSON), surf: 'slick' });
}
/** What he holds out to whoever dares: his cape, from the floor to the shoulder, and past his ear into the open. */
export function cape(k: TrackKit): void {
  const rim = (d: number): V3[] => beside(CAPE, d).map(({ at }) => [at[0], at[1] + 0.14, at[2]]);
  k.mover('cape', { motion: (t, p, q, c) => { const s = out(t, c) - 1.6; p.set(0, s < 0 ? -400 : -26 * (1 - Math.min(1, s / 1.4)) ** 2, 0); q.identity(); }, build: () => { k.road(CAPE, { mat: 'carpet', side: 'paint', thick: 0.3 }); for (const at of [0.05, 0.34, 0.63]) hem(k, at); lining(k, 7); skirt(k); k.deco(() => { for (const s of [-1, 1]) k.tube(rim(s * 5), 0.34, lamp('#ffb0a0', undefined, { sides: 5, step: 2 })); const [a, b] = [rim(4.6)[2], rim(4.4)[3]]; k.cloth([13.5, 6, -112], [14.5, 7, -104], b, a, { ...thin(CRIMSON), wave: 0.9, folds: 4, seg: 14 }); }); } });
}
