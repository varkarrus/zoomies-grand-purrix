// Everything with a propeller: the air mail, the flying circus, and small ones that go round and round for the fun of it. The pilots are the game's own cats.
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { CatLook, Hex, Motion, V3 } from '../../core/types.ts';
import { ROSTER } from '../../cats/roster.ts';
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import { buzz } from './cloud_giant.ts';
import { C, flat, shine } from './cloud_look.ts';
import * as P from './cloud_plan.ts';
import { curtain } from './cloud_puffs.ts';

/** A cat of the roster, dressed for flying. */
export const pilot = (id: string, scarf: Hex = C.red, wear = 'goggles+scarf'): CatLook => ({ ...ROSTER.find((c) => c.id === id)!.look, accessory: wear, accessoryColor: '#8a5a3c', accessoryColor2: scarf });
/** The terror of the skies, in white, with a very red scarf and a very red aeroplane. */
const PURRON: CatLook = { ...ROSTER.find((c) => c.id === 'duchess')!.look, coat: { pattern: 'solid', base: '#fffaf2', second: '#ffe9e0' } as CatLook['coat'], accessory: 'goggles+scarf', accessoryColor: '#5a3f34', accessoryColor2: '#ff2f4a' };

export interface PlaneLook { body: Hex; trim: Hex; wing: Hex; nose?: Hex; wings?: number; mark?: 'paw' | 'fish' | 'star' | 'heart' | 'moon' }
/**
 * An aeroplane as a child would draw it, nose towards +z, its upper wing `span` wide and `chord` deep with its top at y = 0: that is the road. Everything else hangs below. `s` = size of the body,
 * `solid` = one may stand on it. The propeller is a mover of its own (`spin`), because it turns.
 */
export function plane(k: TrackKit, o: PlaneLook & { span: number; chord: number; s: number; solid?: boolean; deep?: number }): void {
  const { span, chord, s } = o, deep = o.deep ?? 5.6 * s, solid = o.solid ?? true, n = o.wings ?? 2;
  const wing = (y: number, w: number, d: number, sol: boolean): void => { k.box(w - d * 0.5, 0.8, d, { mat: 'wing', tint: o.wing, at: [0, y - 0.8, 0], solid: sol, round: 0.3 }); for (const q of [-1, 1]) k.cyl(d / 2, 0.75, { mat: 'wing', tint: o.wing, at: [q * (w / 2 - d * 0.25), y - 0.78, 0], scale: [0.5, 1, 1], solid: sol, sides: 18 }); };
  wing(0, span, chord, solid); for (let i = 1; i < n; i++) wing(-deep * i / (n - 1) * 0.92, span * 0.86, chord * 0.8, false);
  for (const q of [-1, 1]) for (const [x, z] of [[0.36, -0.28], [0.36, 0.28], [0.13, 0.24]]) k.cyl(0.16 * s + 0.08, deep * 0.92 - 0.4, flat(C.bark, [q * span * x, -deep * 0.92, z * chord], { solid: false, sides: 6 }));
  // a hem of the other colour along both edges, painted stripes at the tips, and what everybody should know about the owner
  for (const q of [-1, 1]) { k.box(span - chord * 0.57, 0.89, 0.5, flat(o.trim, [0, -0.85, q * (chord / 2 - 0.1)], { solid: false })); k.box(chord * 0.14, 0.06, chord * 0.94, flat(o.trim, [q * span * 0.36, 0.015, 0], { solid: false })); k.box(chord * 0.07, 0.06, chord * 0.94, flat(o.trim, [q * span * 0.325, 0.015, 0], { solid: false })); }
  k.cyl(chord * 0.31, 0.05, flat(C.white, [0, 0, 0], { solid: false, sides: 30 })); k.sign({ at: [0, 0.07, 0], rot: [-90, 0, 0], size: [chord * 0.46, chord * 0.46], fg: o.trim === C.white ? o.body : o.trim, icon: (o.mark ?? 'paw') as 'paw' }); // painted on: a board would lie there like a plate
  // the body: a fat fish with a tail
  const by = -deep * 0.62, L = 9.5 * s; k.lathe([[0.3 * s, -L], [1.3 * s, -L * 0.72], [2.35 * s, -L * 0.2], [2.7 * s, L * 0.22], [2.5 * s, L * 0.5], [2.1 * s, L * 0.6], [0.01, L * 0.62]], { mat: 'wing', tint: o.body, at: [0, by, 0], rot: [90, 0, 0], sides: 18, solid: false });
  k.torus(2.36 * s, 0.24 * s, shine(o.trim, [0, by, L * 0.54], { rot: [90, 0, 0], solid: false, seg: 22, sides: 7 })); k.ball(0.85 * s, shine(o.nose ?? C.gold, [0, by, L * 0.66], { solid: false, seg: 12 }));
  k.torus(1.5 * s, 0.26 * s, flat(C.bark, [0, by + 2.15 * s, -L * 0.2], { solid: false, seg: 18, sides: 6 })); k.quad([-1.3 * s, by + 2.3 * s, L * 0.02], [1.3 * s, by + 2.3 * s, L * 0.02], [1.1 * s, by + 3.5 * s, -L * 0.02], [-1.1 * s, by + 3.5 * s, -L * 0.02], { mat: 'cloth', tint: '#cfeaff', solid: false });
  k.box(7.4 * s, 0.4 * s, 2.6 * s, { mat: 'wing', tint: o.wing, at: [0, by + 0.5 * s, -L * 0.93], solid: false, round: 0.15 }); k.extrude([[0, 0], [2.6 * s, 0], [2.9 * s, 2.6 * s], [1.6 * s, 3.8 * s], [0.4 * s, 3.2 * s]], 0.4 * s, { mat: 'wing', tint: o.trim, at: [0, by + 0.4 * s, -L * 0.74], rot: [0, 90, 0], solid: false });
  for (const q of [-1, 1]) { k.tube([[q * 1.2 * s, by - 1.8 * s, L * 0.22], [q * 2 * s, by - 3.7 * s, L * 0.24]], 0.2 * s, flat(C.bark, [0, 0, 0], { solid: false, sides: 6 })); k.torus(1 * s, 0.42 * s, flat(C.navy, [q * 2.1 * s, by - 3.8 * s, L * 0.24], { rot: [0, 0, 90], solid: false, seg: 16, sides: 8 })); k.cyl(0.7 * s, 0.4 * s, flat(o.trim, [q * 2.1 * s - 0.2 * s, by - 3.8 * s, L * 0.24], { rot: [0, 0, -90], solid: false, sides: 12 })); }
}
/** Where the cockpit and the hub of a plane are, measured like the plane itself. */
export const seat = (s: number, deep = 5.6 * s): V3 => [0, -deep * 0.62 + 1.25 * s, -9.5 * s * 0.2];
export const hub = (s: number, deep = 5.6 * s): V3 => [0, -deep * 0.62, 9.5 * s * 0.68];
/** The propeller: a disc of blur in which three blades go round (they are painted by the clock). */
export const airscrew = (k: TrackKit, at: V3, r: number): void => { k.cyl(r, 0.06, { mat: 'blur', at, rot: [90, 0, 0], solid: false, sides: 24 }); };

type Way = (t: number, out: Vector3) => void;
const a0 = new Vector3(), a1 = new Vector3(), a2 = new Vector3(), X = new Vector3(), Y = new Vector3(), Z = new Vector3(), M = new Matrix4(), Q = new Quaternion();
/** Flies along `way`, nose first, and leans into its bends as far as the bend asks for: over the top of a looping it flies on its back. */
export const flying = (way: Way, g = 0.05): Motion => (t, p, q) => {
  way(t, a0); way(t + 0.08, a1); way(t + 0.16, a2); Z.copy(a2).sub(a0).normalize(); Y.copy(a0).add(a2).addScaledVector(a1, -2).multiplyScalar(g / 0.0064); Y.y += 1; X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); p.copy(a1); q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
};

/** A cockpit that looks up beside the road: the hump of the body, a leather rim, a windscreen, and whoever flies the thing, large enough to be known at racing speed. `turn` = where he looks, 0 = ahead. */
function cockpit(k: TrackKit, at: V3, o: { body: Hex; trim: Hex; who: CatLook; name: string; act: 'wave' | 'sit' | 'sleep'; angry?: boolean; turn?: number }): void {
  k.group({ at }, () => {
    k.ball(2.7, { mat: 'wing', tint: o.body, at: [0, -2.1, -0.4], scale: [1, 0.95, 1.75], solid: false, seg: 20 }); k.torus(1.75, 0.34, flat(C.bark, [0, 0.28, 0], { solid: false, seg: 22, sides: 7 })); k.cyl(1.7, 0.1, flat('#5a3f34', [0, 0.16, 0], { solid: false, sides: 20 }));
    k.quad([-1.5, 0.3, 2], [1.5, 0.3, 2], [1.15, 1.7, 1.5], [-1.15, 1.7, 1.5], { mat: 'cloth', tint: '#cfeaff', solid: false }); k.tube([[-1.5, 0.3, 2], [-1.15, 1.7, 1.5], [1.15, 1.7, 1.5], [1.5, 0.3, 2]], 0.11, shine(o.trim, [0, 0, 0], { solid: false, sides: 5 }));
    k.star(o.name, o.who, { at: [0, 0.1, -0.1], rot: o.turn ?? 0, act: o.act, scale: 2.5, mood: o.angry ? 'angry' : 'happy' });
  });
}

/** The post: one large aeroplane, wide as a road, with parcels on its back. It hangs in the air as if it had all day. (It has. It is the post.) */
export function mail(k: TrackKit, homeward = false): void { // `homeward` = on its way back: nobody gets off at the bank
  const { MAIL, DECK } = P, L = DECK.nose - DECK.tail, m = (DECK.nose + DECK.tail) / 2;
  k.group({ at: P.p3(MAIL), rot: MAIL.yaw }, () => {
    k.box(DECK.half * 2, 1.5, L, { mat: 'deck', at: [0, -1.5, m], round: 0.4 }); k.box(66, 1.3, 15, { mat: 'wing', tint: C.cream, at: [0, -1.35, 6], round: 0.4 });
    for (const q of [-1, 1]) { k.box(5, 0.08, 14.6, flat(C.red, [q * 27, -0.06, 6], { solid: false })); k.box(2.4, 0.08, 14.6, flat(C.blue, [q * 22, -0.06, 6], { solid: false })); k.sign({ at: [q * 16, 0.02, 6], rot: [-90, 0, 0], size: [6, 6], fg: C.red, icon: 'paw' }); k.cyl(4, 0.05, flat(C.white, [q * 16, -0.05, 6], { solid: false, sides: 30 })); }
    k.lathe([[0.4, -L / 2 - 3], [3.4, -L * 0.42], [6.6, -L * 0.2], [7.3, L * 0.1], [6.6, L * 0.34], [4.4, L * 0.46], [0.01, L * 0.5]], { mat: 'airmail', at: [0, -7.7, m], rot: [90, 0, 0], sides: 24, solid: false });
    for (const q of [-1, 1]) k.box(0.5, 0.9, L - 3, { mat: 'flat', tint: C.red, at: [q * (DECK.half - 0.1), -0.7, m], solid: false }); // a rim one sees and does not feel
    k.box(24, 0.7, 6, { mat: 'wing', tint: C.cream, at: [0, -5.4, DECK.tail - 1], solid: false, round: 0.3 }); for (const q of [-1, 1]) k.extrude([[0, 0], [6, 0], [7, 6], [4, 8.4], [1, 7]], 0.6, { mat: 'wing', tint: C.red, at: [q * 11, -5, DECK.tail + 2.4], rot: [0, 90, 0], solid: false });
    k.group({ at: [0, -5.2, DECK.nose + 3.2] }, () => { k.ball(3.6, { mat: 'flat', tint: '#bfe6ff', solid: false, scale: [1, 0.9, 0.9], seg: 18 }); for (const a of [-50, 0, 50]) k.torus(3.62, 0.14, shine(C.gold, [0, 0, 0], { rot: [90, a, 0], scale: [1, 1, 0.9], solid: false, seg: 22, sides: 5 })); }); // a glass nose for whoever has to find the house numbers
    for (const q of [-1, 1]) k.group({ at: [q * 20, -2.6, 13.6] }, () => { k.lathe([[0.4, -4.4], [1.6, -2.4], [2, 1], [1.7, 2.4], [0.01, 2.6]], { mat: 'wing', tint: C.red, rot: [90, 0, 0], sides: 14, solid: false }); k.ball(0.9, shine(C.gold, [0, 0, 2.9], { solid: false, seg: 10 })); airscrew(k, [0, 0, 3], 4.6); });
    // the way goes on to the right and far down, and from up here one only sees sky: so the nose says where
    if (!homeward) k.group({ at: [DECK.half - 1.2, 0, DECK.nose - 0.9], rot: 170 }, () => { for (const x of [-2.4, 2.4]) k.cyl(0.16, 3, flat(C.wood, [x, 0, 0], { sides: 6, solid: false })); k.box(7.4, 2.6, 0.3, flat(C.blue, [0, 2.6, -0.2], { solid: false })); k.sign({ at: [-0.8, 3.9, 0.04], size: [5, 2.2], fg: C.cream, text: 'BANK', font: 'display' }); k.sign({ at: [2.7, 3.9, 0.04], size: [1.9, 1.9], fg: C.sun, icon: 'arrowR' }); });
    k.star('postmaster', pilot('bjorn', C.blue), { at: [4.2, 0.1, DECK.tail + 7.6], rot: 190, act: 'wave', mood: 'happy', scale: 1.7 }); k.box(3.6, 1.5, 2, { mat: 'kraft', at: [4.2, 0, DECK.tail + 5.6], solid: false }); k.sign({ at: [4.2, 0.8, DECK.tail + 4.55], rot: 180, size: [3.2, 1], fg: C.ink, text: homeward ? 'LAST POST' : 'NEXT!', font: 'hand' });
    cockpit(k, [DECK.half + 2.3, 0.4, DECK.nose - 9], { body: C.red, trim: C.gold, who: pilot('patches', C.sun), name: 'mail pilot', act: 'wave', turn: 196 }); k.sign({ at: [DECK.half + 2.3, 0.9, DECK.nose - 13.6], rot: 180, size: [5, 2], fg: C.ink, bg: C.paper, border: C.blue, shape: 'round', text: 'I CAN SEE WHERE\nWE HAVE BEEN', font: 'hand' });
  });
}

/** The flying circus: three aeroplanes wing to wing. The first two never leave their place; the third does on the last lap, because it has seen a cat as big as a castle and wants to know. */
const CIRCUS: (PlaneLook & { who: CatLook })[] = [
  { body: C.sun, trim: C.orange, wing: '#ffe27a', mark: 'star', who: pilot('miso', C.aqua) }, { body: C.blue, trim: C.white, wing: C.sky, mark: 'fish', who: pilot('sesame', C.sun) }, { body: C.red, trim: '#b3203a', wing: '#ff5a5a', mark: 'heart', wings: 3, who: PURRON },
];
const S = 1.55;
/** `back` = for whoever crosses the other way: the rope hangs from the other end. */
export function biplane(k: TrackKit, i: number, solid = true, back = false): void {
  const { span, chord } = P.WINGS[i], q = CIRCUS[i]; curtain(k, chord * 0.8, 6, [(span / 2 - 0.42) * (back ? -1 : 1), -0.36, 0], 90, ['#ffe9a8', '#c4e6ff', '#ffb0a8'][i]); plane(k, { ...q, span, chord, s: S, solid }); airscrew(k, hub(S), 8.4);
  cockpit(k, [0, 0.2, -chord / 2 - 2.6], { body: q.body, trim: q.trim, who: q.who, name: `ace ${i}`, act: i === 2 ? 'sit' : 'wave', angry: i === 2 }); // behind the wing, where the runners come by, not under it where nobody sees them
  if (i < 2) { k.cyl(1.7, 1.1, flat(q.trim === C.white ? C.blue : q.trim, [-13, 0, chord / 2 - 1.5], { solid: false, r2: 1.3, sides: 16 })); k.cyl(1.35, 0.12, flat(C.cream, [-13, 1.08, chord / 2 - 1.5], { solid: false, sides: 16 })); k.star(`wing walker ${i}`, pilot(['lucky', 'boxcar'][i], C.rose, 'goggles+scarf'), { at: [-13, 1.2, chord / 2 - 1.5], rot: 90, act: 'dance', bpm: 186, scale: 1.9, mood: 'happy' }); } // no circus without somebody who walks on wings
}
/** Where the nose of an aeroplane of the circus points: to the left of whoever runs along its wing, out over the open sky. */
export const nose = (i: number): number => P.WINGS[i].c.yaw + 90;
const goes = (finalT: number): number => F.ease(P.WAKE.lift - 1, P.WAKE.tail + 1, finalT);
export function circus(k: TrackKit): void {
  for (const i of [0, 1]) k.group({ at: P.p3(P.WINGS[i].c), rot: nose(i) }, () => biplane(k, i));
  const { c } = P.WINGS[2], home = new Vector3(c.x, c.y, c.z), sits = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), nose(2) * Math.PI / 180), round = flying((t, o) => { buzz(t, o); });
  k.mover('red plane', { motion: (_t, p, q, x) => {
    const u = goes(x.finalT); if (u <= 0) { p.copy(home); q.copy(sits); return; }
    round(x.finalT, p, q, x); p.lerp(a0.set(home.x - 70 * u, home.y + 60 * u, home.z + 40 * u), 1 - u); Q.copy(q); q.copy(sits).slerp(Q, F.ease(0.45, 1, u)); // first away from the wing tips, then up and round
  }, build: () => biplane(k, 2) });
}

/** The banner behind the first of them. Its upper hem is a rope one can run along. */
export function banner(k: TrackKit, line = P.BANNER, text = 'WILL SWAP COW FOR BEANS'): void {
  k.rail(line, { mat: 'flat', r: 0.26, tint: C.red }); const f = k.curve(line.map((p) => ({ p })), { step: 4 }).frames, h = 6.4;
  for (let i = 1; i < f.length - 3; i++) { const a = f[i - 1].pos, b = f[i].pos, w = (j: number): number => 0.5 * Math.sin(j * 1.1), A: V3 = [a.x, a.y - h, a.z + w(i - 1)], B: V3 = [b.x, b.y - h, b.z + w(i)]; k.quad([a.x, a.y, a.z], [b.x, b.y, b.z], B, A, { mat: 'cloth', tint: C.cream, solid: false }); }
  const a = line[1], b = line[3], d = Math.hypot(a[0] - b[0], a[2] - b[2]), yaw = Math.atan2(-(a[2] - b[2]), a[0] - b[0]) * 180 / Math.PI, roll = Math.atan2(a[1] - b[1], d) * 180 / Math.PI; const m = f[Math.round(f.length * 0.44)].pos;
  for (const q of [1, -1]) k.sign({ at: [m.x + Math.sin(yaw * Math.PI / 180) * 0.7 * q, m.y - h * 0.52, m.z + Math.cos(yaw * Math.PI / 180) * 0.7 * q], rot: q > 0 ? [0, yaw, roll] : [0, yaw + 180, -roll], size: [54, 5], fg: C.red, text, font: 'display' });
}

/** Air mail: parcels on their way down to the farm, one after the other, along the line on which one can follow them. */
export function parcels(k: TrackKit): void {
  const { wing, field } = P.DROP, T = 26; for (let i = 0; i < 5; i++) k.mover(`parcel ${i}`, { solid: false, motion: (t, p, q) => {
    const u = ((t / T + i / 5) % 1), side = (i % 2 ? 9 : -9) * Math.sin(Math.PI * Math.min(1, u * 1.6)), dx = field.x - wing.x, dz = field.z - wing.z, l = Math.hypot(dx, dz); p.set(wing.x + dx * u + dz / l * side, wing.y + 6 - (wing.y - field.y - 4) * u, wing.z + dz * u - dx / l * side); q.setFromAxisAngle(Z.set(0, 0, 1), 0.12 * Math.sin(t * 1.3 + i));
  }, build: () => { k.ball(5, { mat: 'canopy', tint: [C.red, C.sky, C.sun, C.pink, C.mint][i], part: 0.42, at: [0, 4, 0], solid: false, seg: 20 }); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; k.tube([[Math.sin(a) * 4.8, 5.4, Math.cos(a) * 4.8], [0, -1.2, 0]], 0.06, flat(C.ink, [0, 0, 0], { solid: false, sides: 4 })); } k.box(2.6, 2.2, 2.6, { mat: 'kraft', at: [0, -3.4, 0], solid: false }); for (const r of [0, 90]) k.box(2.7, 2.3, 0.4, flat(C.red, [0, -3.45, 0], { rot: r, solid: false })); } });
}

/** Three who fly for the fun of it: a looping over the runway, a figure of eight round the towers, a long round over the farm. */
export function aces(k: TrackKit): void {
  const ace = (i: number, who: string, look: PlaneLook, way: Way): void => { k.mover(`plane ${i}`, { solid: false, motion: flying(way), build: () => { plane(k, { ...look, span: 11, chord: 3.4, s: 0.82, deep: 4, solid: false }); airscrew(k, hub(0.82, 4), 3); k.star(`flyer ${i}`, pilot(who, look.trim), { at: seat(0.82, 4), act: i % 2 ? 'wave' : 'sit', scale: 1.35, mood: 'happy' }); } }); };
  ace(0, 'biscuit', { body: C.orange, trim: C.cream, wing: '#ffbe7a', mark: 'fish' }, (t, o) => { const a = t * 1.05; o.set(108 + 17 * Math.sin(a), 146 - 17 * Math.cos(a), 34 + 7 * Math.sin(a * 0.5)); });
  ace(1, 'ceviche', { body: C.pink, trim: C.white, wing: '#ffc7da', mark: 'heart' }, (t, o) => { const a = t * 0.42; o.set(-24 + 74 * Math.sin(a), 176 + 9 * Math.sin(a * 3), -30 + 44 * Math.sin(2 * a)); });
  ace(2, 'noodle', { body: C.mint, trim: C.plum, wing: '#c8f5e2', mark: 'moon' }, (t, o) => { const a = -t * 0.3 + 2; o.set(120 + 130 * Math.sin(a), 118 + 14 * Math.sin(a * 2 + 1), 150 + 95 * Math.cos(a)); });
}
