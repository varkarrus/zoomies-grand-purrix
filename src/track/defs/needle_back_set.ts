// The B-Side, what is new in the booth: the one who lives in the middle of deck two, the belt below him, three loudspeakers to be thrown by, the headphones over deck one, and two arms that move at last.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road } from '../kit.ts';
import { CREAM, HOT, ICE, SUN, tonearm } from './needle_gear.ts';
import type { BackKit } from './needle_back_look.ts';
import { BAND, BRUSH_UP, FACE, GULLET, GUT, LEDGE, ONE_ARM, TWO_ARM, WOOFERS, pose, swung, type Swing } from './needle_back_plan.ts';
import { BUTTON, DESK, GAP, MIXER, ONE, RPM, RUNWAY, RUSH, TWO, arc, beats, hit } from './needle_plan.ts';

type P2 = [number, number];
const ring = (cx: number, cz: number, r: number, n: number): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + r * Math.cos(a), -(cz + r * Math.sin(a))]; });
/** The way down: its own curve once more, for walls, lamps and the hole in the desk. */
export const gullet = (k: BackKit): Road => k.curve(GULLET.map((p) => ({ p, w: GUT })));
/** From here on there is no desk over the belt any more (units from the teeth). */
const SKY = 96;

/** The desk. Left of the mixer it is as thick as ever; deck two stands on a lid with two holes in it. */
export function table(k: BackKit): void {
  const x0 = MIXER.x, w = DESK.x - x0, mid = (DESK.x + x0) / 2, L = DESK.z2 - DESK.z0, z = (DESK.z2 + DESK.z0) / 2, G = gullet(k), edge = (q: number): P2[] => { const o: P2[] = []; for (let s = SKY; s < G.length + 0.1; s += 4) { const f = G.at(Math.min(s, G.length - 0.4)); o.push([f.pos.x + f.right.x * q * (GUT + 0.3), -(f.pos.z + f.right.z * q * (GUT + 0.3))]); } return o; };
  k.box(DESK.x + x0, 14, DESK.z1 - DESK.z0, { mat: 'desk', at: [(x0 - DESK.x) / 2, -14, (DESK.z0 + DESK.z1) / 2] });
  k.group({ at: [0, -0.6, 0], rot: [-90, 0, 0] }, () => { k.extrude([[x0, -DESK.z0], [DESK.x, -DESK.z0], [DESK.x, -DESK.z2], [x0, -DESK.z2]], 1.2, { mat: 'desk', holes: [ring(FACE.x, FACE.z, FACE.r + 0.6, 36), [...edge(1), ...edge(-1).reverse()]] }); });
  k.box(w, 1, L, { mat: 'desk', at: [mid, -14, z] }); for (const q of [DESK.z0 + 0.5, DESK.z2 - 0.5]) k.box(w, 11.8, 1, { mat: 'desk', at: [mid, -13, q] }); k.box(1, 11.8, L - 2, { mat: 'desk', at: [DESK.x - 0.5, -13, z] });
}

/** Deck two: what he has left of it. The record turns round him. */
export function gnawed(k: BackKit): void {
  const d = TWO, disc = (r: number, thick: number, y: number, o: { mat: string; tint?: string; surf?: 'road' }) => k.group({ at: [0, y - thick / 2, 0], rot: [-90, 0, 0] }, () => { k.extrude(ring(0, 0, r, 72), thick, { ...o, holes: [ring(0, 0, FACE.r - 0.4, 40)] }); });
  k.group({ at: [d.x, 0, d.z] }, () => { disc(d.r + 1.8, 0.7, d.y - 0.2, { mat: 'paint', tint: '#ffb070' }); k.lathe([[d.r + 3.4, 0], [d.r + 1.6, d.y - 0.06], [d.r + 0.2, d.y - 0.06]], { mat: 'platter', sides: 72 }); });
  k.mover('two', { motion: (t, p, q, c) => { p.set(d.x, d.y, d.z); q.setFromAxisAngle(p.clone().set(0, 1, 0), (F.turned(t, c, RPM, RPM * RUSH) * Math.PI) / 180); }, build: () => { disc(d.r, 0.4, 0, { mat: 'vinyl' }); } });
}

/** The label. It has not been fed since the A-side. */
export function label(k: BackKit): void {
  const R = FACE, half = 25, out = (r: number, y: number): [number, number] => [r, y], skin: [number, number][] = [out(R.r, 0), out(R.r - 0.4, 6), out(R.r - 3, 12), out(R.r - 9, 18), out(R.r - 18, 21.4), out(0, R.h)];
  k.group({ at: [R.x, 0.6, R.z], rot: R.face }, () => k.plain(() => {
    k.lathe(skin, { mat: 'coral', rot: half, arc: 360 - half * 2, sides: 44 }); k.lathe([[R.r - 2.6, 11], ...skin.slice(2)], { mat: 'coral', rot: -half, arc: half * 2, sides: 10 }); k.lathe([[R.r + 0.3, 0], [R.r + 0.3, 1.2], [R.r - 0.5, 2.4]], { mat: 'lamp', tint: SUN, rot: half, arc: 360 - half * 2, sides: 44, solid: false });
    // cheeks, palate and what one runs between
    for (const q of [-1, 1]) { k.box(5.6, 13, 46, { mat: 'gum', at: [q * (GUT + 2.95), -1.45, 4.4] }); k.box(2.4, 10.6, 0.8, { mat: 'paint', tint: '#ffd9c0', at: [q * (GUT + 1.4), 0.4, 27.6], solid: false }); }
    k.box(GUT * 2 + 10, 1.4, 40, { mat: 'gum', at: [0, 10.4, 3] }); k.box(GUT * 2 + 10, 13.4, 1, { mat: 'gum', at: [0, -2.4, -16.6] }); k.box(GUT * 2 + 6, 0.8, 14, { mat: 'gum', at: [0, -2.46, -23.4] });
    k.tube([[0, 10.6, -8], [0, 7.4, -8.2], [0.3, 5.4, -8]], (x) => 0.9 + 1.1 * x, { mat: 'coral', sides: 9, step: 0.8, solid: false }); // he says aah
    k.group({ at: [0, 0.16, 0], rot: [-90, 0, 0] }, () => { k.extrude([[-6.8, -27], [-5.6, -33], ...Array.from({ length: 13 }, (_, i): P2 => [-5 * Math.cos((i / 12) * Math.PI), -38 - 5 * Math.sin((i / 12) * Math.PI)]), [5.6, -33], [6.8, -27]], 0.52, { mat: 'paint', tint: '#ff9aa6', solid: false }); }); k.box(0.5, 0.58, 11, { mat: 'paint', tint: '#d8566c', at: [0, -0.1, 33], solid: false }); // and puts out his tongue: this way in
    k.tube([[-12.2, 1, 26.4], [-11.6, 7, 27], [-8, 11.4, 27.8], [0, 12.6, 28.4], [8, 11.4, 27.8], [11.6, 7, 27], [12.2, 1, 26.4]], 1.3, { mat: 'coral', sides: 9, step: 2, solid: false });
    for (const [x, s] of [[-7.4, 1], [7.4, 1], [-3.4, 0.55], [0, 0.55], [3.4, 0.55]]) k.cone(1.5 * s + 0.2, 4.2 * s, { mat: 'paint', tint: CREAM, at: [x, 11.6 - Math.abs(x) * 0.09, 27.6], rot: [180, 0, 0], sides: 10, solid: false });
    // the face above: eyes that have seen the menu
    for (const q of [-1, 1]) { k.ball(5.4, { mat: 'paint', tint: '#fff6e4', at: [q * 8.6, 17.4, 18.6], scale: [1, 1.12, 0.6], rot: [-28, q * 20, 0], seg: 18, solid: false }); k.ball(3.5, { mat: 'paint', tint: '#1c0a14', at: [q * 8.2, 17.2, 21.4], scale: [1, 1.2, 0.5], rot: [-28, q * 16, 0], seg: 14, solid: false }); k.ball(1.2, { mat: 'lamp', at: [q * 8.2 + 1.3, 19, 22.4], seg: 8, solid: false });
      k.group({ at: [q * 11.4, 18, 1], rot: [0, 0, -q * 20] }, () => { k.cone(6.2, 11, { mat: 'coral', sides: 5 }); k.cone(4, 8, { mat: 'paint', tint: '#ffc2b0', at: [0, 1.2, 3], sides: 5, solid: false }); }); for (const j of [0, 1]) k.tube([[q * 13, 13.4 - j * 2.4, 23], [q * 21, 14 - j * 3.4, 24.4], [q * 29, 13 - j * 4.6, 23.6]], 0.32, { mat: 'lamp', tint: CREAM, sides: 5, step: 4, solid: false }); }
    k.ball(1.9, { mat: 'paint', tint: '#5c1236', at: [0, 14.6, 25.4], scale: [1.3, 0.8, 0.8], seg: 10, solid: false });
  }));
}
/** What happens to those who run in: the throat, the belt of the turntable, daylight. */
export function belly(k: BackKit): Road {
  const R = k.road(GULLET.map((p) => ({ p, w: GUT })), { mat: 'gum', surf: 'road', thick: 1 }), under = 30, plain = (fn: () => void) => k.plain(fn);
  plain(() => {
    for (let s = 0; s < R.length - 0.5; s += 5) { const f = R.at(s), g = R.at(Math.min(R.length, s + 5)), yaw = (Math.atan2(g.pos.x - f.pos.x, g.pos.z - f.pos.z) * 180) / Math.PI, d = Math.hypot(g.pos.x - f.pos.x, g.pos.z - f.pos.z), y = Math.min(f.pos.y, g.pos.y) - 1.2, top = s < under + 4 ? 2 : -1.1;
      for (const q of [-1, 1]) { const W = GUT + 0.55 + (s % 10 ? 0.05 : 0), x = (f.pos.x + g.pos.x) / 2 + ((f.right.x + g.right.x) / 2) * q * W, z = (f.pos.z + g.pos.z) / 2 + ((f.right.z + g.right.z) / 2) * q * W; if (s > 0 && top - y > 0.8) { k.box(1.1, (s >= SKY - 4 ? -0.02 : top) - y, d + 0.9, { mat: s < 44 ? 'gum' : 'steel', tint: s < 44 ? undefined : '#8c5446', surf: 'slick', at: [x, y, z], rot: yaw }); if (s > 24 && s < SKY) k.box(0.3, 0.5, d + 0.5, { mat: 'lamp', tint: s % 10 ? SUN : '#ff8a2b', at: [x - f.right.x * q * 0.6, y + 4, z - f.right.z * q * 0.6], rot: yaw, solid: false }); } } }
    // the belt: flat pieces, each of which carries one on in its own direction
    for (let s = 47; s < 78; s += 5) { const f = R.at(s), g = R.at(s + 5), v = g.pos.clone().sub(f.pos).normalize(); k.box(11, 0.16, 5.3, { mat: 'belt', uvRot: 180, at: [(f.pos.x + g.pos.x) / 2, Math.max(f.pos.y, g.pos.y) - 0.08 + (s % 2) * 0.05, (f.pos.z + g.pos.z) / 2], rot: (Math.atan2(v.x, v.z) * 180) / Math.PI, surf: { type: 'road', push: [v.x * 9, 0, v.z * 9] } }); }
  });
  // wheels that turn in the walls, because something down here has to
  for (const [i, s] of [52, 66, 80].entries()) { const f = R.at(s), q = i % 2 ? 1 : -1, r = 4.6, yaw = (Math.atan2(f.right.x * q, f.right.z * q) * 180) / Math.PI; k.mover(`cog ${i}`, { solid: false, castShadow: false, motion: (t, p, quat, c) => { p.copy(f.pos).addScaledVector(f.right, q * (GUT - 0.4)); p.y += 4.9; quat.setFromAxisAngle(p.clone().set(0, 1, 0), (yaw * Math.PI) / 180).multiply(quat.clone().setFromAxisAngle(p.clone().set(0, 0, 1), beats(t, c) * 0.4 * (i % 2 ? 1 : -1))); }, build: () => k.plain(() => { k.cyl(r * 0.82, 0.7, { mat: 'metal', tint: '#ffb36a', rot: [90, 0, 0], sides: 20 }); for (let j = 0; j < 9; j++) k.box(1.3, 1.5, 0.5, { mat: 'metal', tint: '#ffb36a', at: [Math.sin((j / 9) * Math.PI * 2) * r * 0.86, Math.cos((j / 9) * Math.PI * 2) * r * 0.86 - 0.75, 0.35], solid: false }); k.cyl(1.5, 1.1, { mat: 'lamp', tint: '#ff8a2b', at: [0, 0, -0.25], rot: [90, 0, 0], sides: 12 }); }) }); }
  return R;
}

/** Up on to the mixer: three loudspeakers on their backs. Nobody has to hit one; the wall behind them is carpet. */
export function woofers(k: BackKit): void {
  const W = WOOFERS; k.group({ at: W.at, rot: W.yaw }, () => { for (const q of [-1, 0, 1]) k.group({ at: [q * W.gap, 0, 0] }, () => { k.cyl(W.r + 0.7, 0.5, { mat: 'metal', r2: W.r + 0.2, sides: 24, surf: { type: 'bounce', power: W.power } }); k.torus(W.r - 0.2, 0.35, { mat: 'lamp', tint: q ? ICE : HOT, at: [0, 0.6, 0], seg: 28, sides: 6, solid: false }); }); });
  k.mover('cones', { solid: false, motion: (t, p, q, c) => { p.set(W.at[0], 0.45 * hit(beats(t, c)), W.at[2]); q.setFromAxisAngle(p.clone().set(0, 1, 0), (W.yaw * Math.PI) / 180); }, build: () => { for (const q of [-1, 0, 1]) k.group({ at: [q * W.gap, 0.52, 0], scale: [W.r * 0.94, 1, W.r * 0.94] }, () => { k.cyl(1, 0.14, { mat: 'woofer', sides: 26 }); }); } });
  k.box(0.6, MIXER.y - 0.25, 40, { mat: 'carpet', at: [MIXER.x + 0.2, 0, 92] }); k.box(0.8, 0.5, 46, { mat: 'lamp', tint: SUN, at: [MIXER.x + 0.3, MIXER.y - 0.56, 91], solid: false });
  for (const z of [79, 96, 108]) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) k.group({ at: [MIXER.x + 0.56, 3.4 + i * 3, z + q * 0.1], rot: [q * 48, 0, 0] }, () => { k.box(0.12, 3.6, 0.7, { mat: 'lamp', tint: i ? ICE : SUN, at: [0, -3.6, 0], solid: false }); });
}

/** The spare headphones, up in the air: the band is the road. */
export function headband(k: BackKit): Road {
  const R = k.road(BAND.map((p, i) => ({ p, w: i < 2 ? 6.4 : 5.4 })), { mat: 'cushion', tint: '#8fd4ff', side: 'gloss', thick: 1.4 }), N = R.frames;
  const rim = (q: number): V3[] => N.filter((_, i) => i % 6 === 0).map((f) => [f.pos.x + f.right.x * q * (f.w + 0.3), f.pos.y + 0.15, f.pos.z + f.right.z * q * (f.w + 0.3)]);
  for (const q of [-1, 1]) k.tube(rim(q), 0.6, { mat: 'lamp', tint: HOT, sides: 7, step: 4, solid: false });
  const cup = (s: number, q: number) => { const f = R.at(s); k.group({ at: [f.pos.x, f.pos.y - 9, f.pos.z], rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI }, () => k.group({ rot: [q * 90, 0, 0] }, () => { k.cyl(8.6, 6, { mat: 'gloss', tint: ICE, sides: 28, solid: false }); k.cyl(8, 4, { mat: 'cushion', tint: HOT, at: [0, 5.6, 0], sides: 28, solid: false }); })); };
  cup(66, 1); cup(154, -1); // high above the record, on both sides of the one who sleeps: further out they hang in the way of the arm and of the road
  for (const [s, e] of [[R.length * 0.38, 1], [R.length * 0.6, -1]]) { const f = R.at(s); for (const q of [-1, 1]) k.group({ at: [f.pos.x + f.right.x * q * 6.6, f.pos.y - 0.4, f.pos.z + f.right.z * q * 6.6], rot: [0, (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, -q * 24] }, () => { if (q === e) { k.extrude([[-5, 0], [5, 0], [0, 9]], 1.6, { mat: 'gloss', tint: ICE, rot: [0, 90, 0], solid: false }); k.extrude([[-2.8, 1], [2.8, 1], [0, 6]], 1.9, { mat: 'lamp', tint: HOT, rot: [0, 90, 0], solid: false }); } }); }
  return R;
}

/** An arm on its hinge. Until the last lap it lies where the A-side left it. */
export function arm(k: BackKit, name: string, a: Swing, head: string, hinge: number, rails = false): void {
  // on the last lap one comes on to it out of a hairpin. On the inside the rail begins where the corner of the mixer ends (needle_back_home.ts)
  const side = (q: number, from: number): V3[] => a.points.map((p, i, A): V3 => { const s = A[Math.max(0, i - 1)], e = A[Math.min(A.length - 1, i + 1)], L = Math.hypot(e[0] - s[0], e[2] - s[2]); return [p[0] + ((q * (e[2] - s[2])) / L) * (a.w + 0.4), p[1], p[2] - ((q * (e[0] - s[0])) / L) * (a.w + 0.4)]; }).slice(1, from);
  k.mover(name, { motion: (_t, p, q, c) => { p.set(...a.hinge); pose(a, c.finalT, q); }, build: () => { const n = a.points.length; k.road(a.points.map((p, i) => ({ p, w: i === 0 ? a.w + 1 : a.w })), { mat: 'arm', side: 'metal', thick: 1.2, surf: 'road' }); tonearm(k, a.points, a.w, { head, hinge: Math.min(hinge, n - 2) }); } });
  // only on the last lap: before that whoever left the mixer a little wide at 200 cc ran into the end of one, or sprang against it from the side, fell under the arm and stuck there
  if (rails) k.mover(`${name} rails`, { motion: (_t, p, q, c) => { p.set(a.hinge[0], a.hinge[1] - 60 * (1 - F.ease(5, 6.6, c.finalT)), a.hinge[2]); pose(a, c.finalT, q); }, build: () => { const n = a.points.length;
    for (const [q, from] of [[1, n], [-1, 4]]) { const P = side(q, from); for (const y of [1.5, 2.9]) k.tube(P.map((p): V3 => [p[0], p[1] + y, p[2]]), 0.26, { mat: 'lamp', tint: y < 2 ? SUN : head, sides: 6, step: 4, solid: false }); P.forEach((p, i) => { k.cyl(0.36, 3.2, { mat: 'metal', at: [p[0], p[1] - 0.2, p[2]], sides: 7, solid: false }); if (!i) return; const o = P[i - 1], d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], L = Math.hypot(d[0], d[2]); k.blocker(0.5, 4.4, Math.hypot(L, d[1]) + 0.3, { at: [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2 - 0.4, (p[2] + o[2]) / 2], rot: [(-Math.atan2(d[1], L) * 180) / Math.PI, (Math.atan2(d[0], d[2]) * 180) / Math.PI, 0] }); }); }
  } });
}
/** One more pair of points under an arm one runs down: where its middle is, `s` units from the hinge. */
export const along = (k: BackKit, a: Swing, last: boolean): Road => k.curve((last ? swung(a) : a.points.map((p): V3 => [p[0] + a.hinge[0], p[1] + a.hinge[1], p[2] + a.hinge[2]]).reverse()).map((p) => ({ p, w: a.w })));

/** The bar in front of the second arm: it goes when somebody switches to 45. */
export function lock(k: BackKit): void {
  const up = (c: MotionContext): number => F.ease(5.6, 7, c.finalT), [x, y, z] = TWO_ARM.hinge;
  k.mover('lock', { motion: (_t, p, q, c) => { p.set(x + 1.4, y - 60 * up(c), z + 0.4); q.identity(); }, build: () => { k.box(1.2, 4.6, 9.4, { mat: 'paint', tint: '#ffcf33', surf: 'slick' }); k.sign({ at: [-0.66, 2.4, 0], rot: [0, -90, 0], size: [8.6, 3.6], text: 'CLOSED\nUNTIL 45', font: 'display', fg: '#2a1018' }); k.blocker(1.2, 12, 9.4, { at: [0, 4.6, 0] }); } });
}
/** And the opposite of it: at 45 the DJ wants his headphones back. */
export function inUse(k: BackKit): void {
  k.mover('in use', { motion: (_t, p, q, c) => { p.set(-30, MIXER.y - 60 * (1 - F.ease(1, 2.4, c.finalT)), -77); q.identity(); }, build: () => { k.box(1.2, 9.4, 12.6, { mat: 'paint', tint: '#ffcf33', surf: 'slick' }); k.sign({ at: [0.66, 7.1, 0], rot: [0, 90, 0], size: [9.6, 3.6], text: 'IN USE\nTHANK YOU, DJ', font: 'display', fg: '#2a1018' }); /* so high because the wall with the arrows (needle_back_home.ts) comes up in front of it */ k.blocker(1.2, 8, 12.6, { at: [0, 9.4, 0] }); } });
}
/** The brush of deck one. On the last lap somebody lifts it, and one runs through below. */
export function brushOne(k: BackKit): void {
  const x0 = ONE.x + ONE.puck + 0.6, x1 = -MIXER.x, L = x1 - x0;
  k.mover('brush one', { motion: (_t, p, q, c) => { p.set((x0 + x1) / 2, ONE.y + 0.15 + BRUSH_UP * F.ease(1.2, 5, c.finalT), ONE.z); q.identity(); }, build: () => { k.box(L, 18, 5, { mat: 'cushion', tint: '#d8264f', surf: 'slick' }); for (const q of [-1, 1]) k.box(L, 0.5, 0.3, { mat: 'lamp', tint: SUN, at: [0, 0.2, q * 2.6], solid: false }); } });
}
/** The rail along the front of the mixer goes on round its corner: whoever ran straight on over the slab came down beside the runway, ten seconds early. */
export function railing(k: BackKit): void {
  const x = -MIXER.x + 0.3, z0 = 17, z1 = 113, n = 12, d = (z1 - z0) / n;
  for (const y of [1.6, 4.4]) k.box(0.5, 0.5, z1 - z0, { mat: 'lamp', tint: y < 2 ? ICE : HOT, at: [x, MIXER.y + y, (z0 + z1) / 2], solid: false });
  for (let i = 0; i < n; i++) k.cyl(0.42, 5.2, { mat: 'metal', at: [x, MIXER.y, z0 + i * d], sides: 8, solid: false });
  k.box(0.4, MIXER.y - GAP.y, GAP.z1 - GAP.z0 - 0.2, { mat: 'glass', at: [x, GAP.y, (GAP.z0 + GAP.z1) / 2] }); k.blocker(1, 16, z1 - z0 + 1, { at: [x, MIXER.y, (z0 + z1) / 2] });
}
/** What keeps those on the runway who come flying up from the paws, and a slope for those who come a little short. */
export function barrier(k: BackKit): void {
  const R = RUNWAY, z0 = 180, z1 = 246, L = z1 - z0, z = (z0 + z1) / 2, x = R.w + 0.4;
  k.box(0.7, 2.6, L, { mat: 'gloss', tint: '#5a4cae', surf: 'slick', at: [x, R.y - 0.6, z] }); for (let i = 0; i < 6; i++) k.box(0.8, 0.4, L / 6 - 0.5, { mat: 'lamp', tint: i % 2 ? HOT : ICE, at: [x, R.y + 2, z0 + ((i + 0.5) * L) / 6], solid: false }); k.blocker(0.7, 9, L, { at: [x, R.y + 2, z] });
  // the inside of the bend: eight cats who have just been let go do not fit round it
  const B: V3[] = [[-x, R.y, 227], ...arc(R.x + R.turn, R.back, R.turn - R.w - 0.4, 90, -90, R.y, R.y, 15), [R.x + x, R.y, 227]];
  B.slice(1).forEach((b, i) => { const a = B[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]), o = { at: [(a[0] + b[0]) / 2, R.y - 0.6, (a[2] + b[2]) / 2] as V3, rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }; k.box(0.7, 2.2, L + 0.1, { ...o, mat: 'gloss', tint: '#5a4cae', surf: 'slick' }); k.box(0.8, 0.4, L - 0.4, { ...o, at: [o.at[0], R.y + 1.6, o.at[2]], mat: 'lamp', tint: i % 2 ? ICE : SUN, solid: false }); });
  k.wedge(40, 10.4, 17, { mat: 'carpet', at: [-R.w - 8.4, R.y - 10.45, 191], rot: 90, surf: 'road' }); for (const z of [171.2, 210.8]) k.tube([[-R.w - 16.9, -5.2, z], [-R.w, 5.2, z]], 0.6, { mat: 'lamp', tint: SUN, sides: 7, solid: false }); // the red carpet: a wall here, and everybody ran along it below the runway until it ended
  const O = arc(-R.r, R.bend, R.r + R.w + 0.4, 78, 140, R.y + 2, R.y + 2, 11); O.slice(1).forEach((b, i) => { const a = O[i]; k.blocker(0.7, 9, Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.4, { at: [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }); }); // whoever claws up there is quick enough to vault the other side as well
  const C: V3[] = [...arc(-R.r, R.bend, R.r - R.w - 0.2, 88, 140, R.y - 0.5, R.y - 0.9, 12), [-33.9, 2.3, 138.6], [-42.4, 1, 131.8]]; C.slice(1).forEach((b, i) => { const a = C[i]; k.box(0.5, Math.min(a[1], b[1]) + 7, Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.2, { mat: 'carpet', at: [(a[0] + b[0]) / 2, -7, (a[2] + b[2]) / 2], rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }); }); // the bend before it can only be clawed up
}
/** The second stair of the lap ends on a ledge behind the DJ's window. The window keeps everybody off the mixer, which lies below and is a quarter of a lap further on. */
export function ledge(k: BackKit): void {
  const G = LEDGE, w = G.x - 15.2; k.box(w, G.y - 0.02, G.z1 - G.z0, { mat: 'panel', tint: '#8f86e0', at: [15.2 + w / 2, 0, (G.z0 + G.z1) / 2] }); k.box(0.8, 0.5, G.z1 - G.z0, { mat: 'lamp', tint: SUN, at: [G.x - 0.4, G.y - 0.46, (G.z0 + G.z1) / 2], solid: false });
  const wall = (x0: number, x1: number, z: number, y0: number, y1: number) => { k.box(x1 - x0, y1 - y0, 0.6, { mat: 'glass', at: [(x0 + x1) / 2, y0, z] }); k.box(x1 - x0, 0.6, 1, { mat: 'lamp', tint: ICE, at: [(x0 + x1) / 2, y1, z], solid: false }); k.blocker(x1 - x0, 30, 0.6, { at: [(x0 + x1) / 2, y1, z] }); };
  wall(BUTTON.x - 13, 49, -95.4, 26, 58); wall(13, G.x, G.z0 - 0.1, 26, 32); k.box(1.2, 62, 1.2, { mat: 'metal', at: [49.4, 0, -95.4], solid: false }); k.blocker(1, 40, 24, { at: [BUTTON.x - 13.4, BUTTON.y, BUTTON.z] });
}
