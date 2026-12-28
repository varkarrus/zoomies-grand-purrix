// What one runs, slides and flies on by night: her tail, the tendril round the stalk, the silver bow, and warm air.
import { Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import * as B from './cloud_back_plan.ts';
import { clinging } from './cloud.ts';
import { curl } from './cloud_farm.ts';
import { C, flat, lamp } from './cloud_look.ts';
import * as P from './cloud_plan.ts';
import { airscrew, biplane, hub, nose, pilot, plane } from './cloud_planes.ts';
import { flock, raft } from './cloud_bank.ts';
import { cloudRoad, cumulus, curtain, lane, type Puff } from './cloud_puffs.ts';

/** Whatever was built at `s`, built at `to` instead. */
export function moved(k: TrackKit, s: P.Spot, to: P.Spot, build: () => void): void {
  const r = to.yaw - s.yaw, a = r * Math.PI / 180, x = Math.sin(a) * s.z + Math.cos(a) * s.x, z = Math.cos(a) * s.z - Math.sin(a) * s.x; k.group({ at: [to.x - x, to.y - s.y, to.z - z], rot: r }, build);
}

type When = (t: number, c: MotionContext) => boolean;
/** The air itself. Below its line it lifts, more strongly in the fast classes, which have less time; a little above it there is just enough of it to be carried on. */
function blow(k: TrackKit, d: B.Draught, when?: When): void {
  for (let i = 0; i < d.along.length - 1; i++) {
    const a = d.along[i], b = d.along[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz) * 180 / Math.PI, x = dx / l * (d.push ?? 0), z = dz / l * (d.push ?? 0), top = Math.max(b[1], a[1]), low = Math.min(a[1], b[1]) - 32, m: [number, number] = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    k.zone('wind', [m[0], (low + top) / 2, m[1]], [d.half * 2, top - low, l + 9], { rot: yaw, dir: [x, 128, z], power: (c) => d.most * (c.pace ?? 1) ** 1.3, when, name: 'breath' }); if (i < (d.firm ?? 0)) k.zone('wind', [m[0], (low + top) / 2, m[1]], [d.half * 2, top - low, l + 9], { rot: yaw, dir: [0, 104, 0], power: (c) => d.most * (c.pace ?? 1) ** 1.3, when, name: 'breath' });
    k.zone('wind', [m[0], top + 3, m[1]], [d.half * 2, 6, l + 9], { rot: yaw, dir: [x, 26, z], power: 0.4, when, name: 'breath' });
    // the snore itself: a push from behind while she breathes out. Whoever leaps off then is carried across, whoever leaps while she breathes in only gets there
    if (d.gusts) k.zone('wind', [m[0], (low + top) / 2 + 3, m[1]], [d.half * 2, top - low + 6, l + 9], { rot: yaw, dir: [dx / l * B.GUST, 0, dz / l * B.GUST], power: (c) => d.most * (c.pace ?? 1) ** 1.3, when: (t, c) => B.breath(t) > 0.5 && (!when || when(t, c)), name: 'breath' });
  }
}
/** What lifts can be seen: a skin of streaks round the draught, thin enough to look through, and a narrower one inside it. */
function veil(k: TrackKit, along: V3[], r: number): void {
  const f = G.curve(along.map((p) => ({ p })), { step: 5 }), up = new Vector3(0, 1, 0), side = new Vector3(), over = new Vector3();
  for (const w of [r, r * 0.55]) { const s = G.shape(), n = 18; f.forEach((q, i) => { side.crossVectors(q.tan, up).normalize(); over.crossVectors(side, q.tan); const R = w * (0.75 + 0.25 * Math.min(1, i / 4)); for (let j = 0; j <= n; j++) { const a = (j / n) * Math.PI * 2, x = Math.sin(a), y = Math.cos(a); G.vert(s, q.pos.x + (side.x * x + over.x * y) * R, q.pos.y + (side.y * x + over.y * y) * R, q.pos.z + (side.z * x + over.z * y) * R, side.x * x + over.x * y, side.y * x + over.y * y, side.z * x + over.z * y, j / n, q.s); if (i && j) { const c = (i - 1) * (n + 1) + j - 1, d = i * (n + 1) + j - 1; s.i.push(c, d, d + 1, c, d + 1, c + 1); } } }); k.add(s, { mat: 'gale', solid: false }); }
}

/** All the ways up. The small one from the farm and the great one of the last lap start at the same place: she only breathes out once at a time. */
export function draughts(k: TrackKit): void {
  blow(k, B.FIRST); blow(k, B.SECOND); const small: When = (_t, c) => c.finalT < B.ROLL.snore, great: When = (_t, c) => c.finalT >= B.ROLL.snore; blow(k, B.RETURNS, small); blow(k, B.SNORE, great);
  veil(k, [P.at(B.LIP, 3, 0, 40), P.at(B.LIP, 10, 0, 62), P.at(B.LIP, 22, 2, 86), P.at(B.LIP, 36, 6, 106)], 10); veil(k, [P.at(B.NOSE, 8, 0, 74), P.at(B.NOSE, 16, 0, 94), P.at(B.NOSE, 30, 0, 114), P.at(B.NOSE, 48, 0, 134)], 10);
  const show = (name: string, when: When, d: B.Draught, r: number): void => { k.mover(name, { solid: false, castShadow: false, motion: (t, p, _q, c) => { p.set(0, when(t, c) ? 0 : -900, 0); }, build: () => veil(k, d.along, r) }); }; show('small draught', small, B.RETURNS, 9); show('great snore', great, B.SNORE, 14);
  // the silk that parcels are meant to land on. Now it is where they start
  const { field } = P.DROP; k.bouncePad([field.x, P.FARM + 0.35, field.z], { r: 9.4, power: 27, mat: 'silk', rim: 'silk' }); k.lathe([[11.2, -0.62], [8.75, 0.38]], { mat: 'silk', at: [field.x, P.FARM + 0.35, field.z], sides: 32, surf: { type: 'bounce', power: 28, foot: 'cloth' } }); /* its hem, or the thick rim is a kerb for whoever comes fast */ for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.ball(0.5, lamp(i % 2 ? C.sun : C.red, [field.x + Math.sin(a) * 11.5, P.FARM + 0.35, field.z + Math.cos(a) * 11.5], { seg: 8 })); }
}

/** A pillow, blown full of warm air: four corners that stick out, fat in the middle. Its upper side throws whoever lands on it. */
export function cushion(k: TrackKit, r: number, tone: Hex, solid = true): void {
  const n = 14, at = (u: number, v: number, q: number): Vector3 => new Vector3(u * r * 1.14 * (0.86 + 0.14 * v * v), q * r * 0.3 * ((1 - u * u) * (1 - v * v)) ** 0.42, v * r * 0.9 * (0.86 + 0.14 * u * u));
  for (const q of [1, -1]) {
    const s = G.shape(), e = 0.02, a = new Vector3(), b = new Vector3(), lie = (x: number): number => Math.max(-0.97, Math.min(0.97, x)); // on the seam itself the slope has no end
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const u = Math.sin((i / n - 0.5) * Math.PI), v = Math.sin((j / n - 0.5) * Math.PI), p = at(u, v, q), U = lie(u), V = lie(v); a.copy(at(U + e, V, q)).sub(at(U - e, V, q)); b.copy(at(U, V + e, q)).sub(at(U, V - e, q)); b.cross(a).normalize().multiplyScalar(q); G.vert(s, p.x, p.y, p.z, b.x, b.y, b.z, p.x, p.z);
      if (i && j) { const w = (i - 1) * (n + 1) + j - 1, d = i * (n + 1) + j - 1; if (q > 0) s.i.push(w, w + 1, d + 1, w, d + 1, d); else s.i.push(w, d + 1, w + 1, w, d, d + 1); }
    }
    k.add(s, { mat: 'quilt', tint: tone, solid, ...(q > 0 ? { surf: { type: 'bounce', power: 25, foot: 'cloth' } } : {}) });
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.ball(r * 0.09, flat(C.sun, [x * r * 1.16, 0, z * r * 0.92], { solid: false, seg: 10 }));
}
export function pillows(k: TrackKit): void {
  B.PILLOWS.forEach(({ at, yaw, r }, i) => k.mover(`pillow ${i}`, { motion: (t, p, q, c) => { const out = i && c.finalT < B.ROLL.snore - 2; p.set(at[0], out ? -900 : at[1] + 0.35 * Math.sin(t * 0.9 + i), at[2]); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, yaw * Math.PI / 180); }, build: () => { cushion(k, r, i ? C.pink : C.cream); k.sign({ at: [r * 0.42, -1.5, -r * 0.8], rot: 180, size: [4.6, 2.4], fg: C.ink, bg: C.white, text: 'DO NOT\nTUMBLE', font: 'hand' }); } }));
  // the stepping stone between the post and the balcony. Whoever gets past it without her breath finds the long ropes below the balcony (`lost`)
  const { at, chord } = B.STONE; k.mover('stepping stone', { motion: (t, p, q) => { p.set(at[0], at[1] + 0.4 * Math.sin(t * 1.2), at[2]); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, B.MAIL.yaw * Math.PI / 180); }, build: () => {
    plane(k, { body: C.mint, trim: C.violet, wing: '#d8fff0', span: 26, chord, s: 1, mark: 'moon' }); airscrew(k, hub(1), 5); k.bouncePad([0, 0.02, 0], { r: chord * 0.46, power: 27, mat: 'silk', rim: 'silk' }); k.star('stone pilot', pilot('noodle', C.violet), { at: [10.4, 0.05, 0], rot: 200, act: 'wave', scale: 1.9, mood: 'happy' });
    for (const x of [-2, 2]) k.cyl(0.14, 2.6, flat(C.wood, [-9.6 + x, 0, 1], { sides: 6, solid: false })); k.sign({ at: [-9.6, 3, 0.8], rot: 180, size: [5.8, 2.4], fg: C.ink, bg: C.paper, border: C.violet, shape: 'round', text: 'MISSED A BREATH?\nHOP ON', font: 'hand' });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.ball(0.4, lamp(x > 0 ? C.mint : C.red, [x * 12, 0.3, z * chord * 0.4], { seg: 8 }));
  } });
}

/** Her tail, on which one leaves the castle by the side. It only holds on to whoever runs on it while it lies there: on the last lap she takes it with her. */
export function tail(k: TrackKit): F.Pipe {
  const { along, r } = B.TAIL, root = along[0], pipe = clinging(k, along, r, { reach: 6, when: (_t, c) => c.finalT < B.ROLL.from, ends: [-3, 0] });
  k.mover('tail', { motion: (_t, p, q, c) => { const u = F.ease(B.ROLL.from, B.ROLL.to - 1, c.finalT); p.set(root[0], root[1] - 6 * u, root[2]); q.setFromAxisAngle({ x: 1, y: 0, z: 0 } as never, 1.25 * u); }, build: () => {
    k.tube(along.map((q): V3 => [q[0] - root[0], q[1] - root[1], q[2] - root[2]]), r, { mat: 'fur', sides: 28, surf: 'slick' }); const [x, y, z] = P.last(along); k.ball(r * 0.99, { mat: 'fur', at: [x - root[0], y - root[1], z - root[2]], surf: 'slick', seg: 22 });
  } });
  return pipe;
}

/** The planes of the circus wait wing to wing with their lamps lit, the drifting clouds have their ropes on the other side. */
export function crossing(k: TrackKit): void {
  P.DRIFT.forEach(({ c, l, w }, i) => { const a = c.yaw * Math.PI / 180; k.mover(`drift ${i}`, { motion: (t, p, q) => { const x = 5 * Math.sin(t * 0.8 + i * 2.2); p.set(c.x + Math.cos(a) * x, c.y + 0.5 * Math.sin(t * 1.1 + i), c.z - Math.sin(a) * x); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, a); }, build: () => { k.group({ rot: 180 }, () => raft(k, l, w)); flock(k, i, true); } }); });
  P.WINGS.forEach(({ c, span, chord }, i) => k.group({ at: P.p3(c), rot: nose(i) }, () => {
    biplane(k, i, true, true); for (const [x, tone] of [[-span / 2 + 1.4, C.red], [span / 2 - 1.4, C.mint]] as const) for (const z of [-1, 1]) k.ball(0.55, lamp(tone, [x, 0.4, z * (chord / 2 - 0.8)], { seg: 9 }));
    for (const z of [-1, 1]) for (let j = 1; j < 9; j++) k.ball(0.3, lamp(C.sun, [-span / 2 + span * j / 9, 0.12 + 0.1 * (j % 2), z * (chord / 2 + 0.25)], { seg: 7 }));
  }));
}

/** A tendril to slide down, held by curls; and the path from its foot. */
export function slide(k: TrackKit): void {
  k.rail(B.SLIDE, { mat: 'worn', r: 0.42 }); const Y = P.FARM; lane(k, B.FOOTPATH.map((p) => ({ x: p[0], y: Y + 0.09, z: p[2], w: 5 })), { mat: 'soil', thick: 0 }); lane(k, B.LANE.map((p) => ({ x: p[0], y: Y + 0.11, z: p[2], w: 6 })), { mat: 'soil', thick: 0 }); lane(k, B.SIDEWAY.slice(2, -1).map((p) => ({ x: p[0], y: Y + 0.1, z: p[2], w: 5 })), { mat: 'soil', thick: 0 });
  for (let i = 5; i < B.SLIDE.length - 4; i += 5) { const [x, y, z] = B.SLIDE[i], a = Math.atan2(x - P.TRUNK.x, z - P.TRUNK.z); k.tube([[x, y - 0.3, z], [x - Math.sin(a) * 4, y - 1.8, z - Math.cos(a) * 4], [x - Math.sin(a) * 9, y - 1, z - Math.cos(a) * 9]], 0.36, { mat: 'vine', tint: '#c2dfd0', solid: false, sides: 6 }); }
  curl(k, [178.6, P.CROWN.y, 290.4], 200, 2.6);
}

/** The rainbow at night, with pads that lie on it as it leans. */
export function moonbow(k: TrackKit): void {
  const M = B.MOONBOW; lane(k, M, { mat: 'moonbow' });
  for (const i of [3, 9, 15, 21, 27]) { const q = M[i], b = M[i + 1]; k.boostPad([q.x, q.y + 0.08, q.z], [Math.atan2(q.y - b.y, Math.hypot(b.x - q.x, b.z - q.z)) * 180 / Math.PI, q.yaw, q.bank], { w: 5, l: 5.6 }); }
}

/** What shines beside the road: lamps along the runway as far as the steps, a row of them on the edge of every step, and stars that have come down in the banks of the moonbow. */
export function lights(k: TrackKit): void {
  const bulb = (at: V3, r: number, tone: Hex): void => { k.ball(r, lamp(tone, at, { seg: 8 })); };
  for (const q of P.HOME.slice(0, 3)) for (const s of [-1, 1]) bulb(P.at(q, 0, s * (q.w + 0.4), q.y + 0.4), 0.5, s < 0 ? C.mint : C.sun);
  for (let i = 0; i < P.STAIRS.n; i++) for (let j = -4; j <= 4; j++) if (j) bulb(P.at(P.FOOT, i * P.STAIRS.run + 0.5, j * 2.2, P.FOOT.y + (i + 1) * P.STAIRS.rise + 0.12), 0.24, C.sun);
  const star = Array.from({ length: 10 }, (_, i): [number, number] => { const a = i * Math.PI / 5, r = i % 2 ? 0.95 : 2; return [Math.sin(a) * r, Math.cos(a) * r]; });
  B.MOONBOW.forEach((q, i) => { if (i < 4 || i > 28 || i % 3) return; const s = i % 2 ? 1 : -1, y = q.y - s * q.w * Math.sin(q.bank * Math.PI / 180); k.extrude(star, 0.8, lamp(i % 4 ? C.sun : C.cream, P.at(q, 0, s * (q.w + 2.2), y + 3.4), { rot: [14, q.yaw + 180, s * 17] })); });
}

/** Thunder alley goes downhill on this side and has four things in it that push: the bend at its end needs a bank of cloud to lean on. And a pad between the beans, for whoever has come down by the vine. */
export function rim(k: TrackKit): void {
  const bank: Puff[] = []; P.ALLEY.slice(2, 11).forEach((q, i) => { const side = q.w + 1.3; k.blocker(1.6, 8, 8.6, { at: P.at(q, 0, side, q.y - 2), rot: q.yaw, surf: 'slick' }); for (const f of [-2.6, 0, 2.6]) { const r = (i < 1 || i > 7 ? 1.7 : 2.6) + 0.5 * Math.sin(i * 5 + f); bank.push([...P.at(q, f, side + r * 0.6, q.y + r * 0.45), r]); } });
  k.add(cumulus(bank), { mat: 'storm', solid: false }); const s = B.turned(P.from(P.ROOT, -24)); k.boostPad([s.x, s.y + 0.1, s.z], [0, s.yaw, 0], { w: 5, l: 5.6 });
}

/** The cloud with the lost luggage has drifted under the way home, and the balcony has let down its ropes. */
export function lost(k: TrackKit): void {
  cloudRoad(k, B.LOST); const s = B.LOST[0], e = P.last(B.LOST); curtain(k, 17, 23, P.at(s, 0.1, 0, s.y - 0.3), s.yaw + 180); for (const q of [-1, 1]) k.ball(0.8, lamp(C.sun, P.at(e, -1, q * 8, e.y + 0.5), { seg: 10 }));
  curtain(k, 30, 15, [P.BALCONY + 0.4, P.COURT.y - 0.4, 0], 90); curtain(k, 20, 25, [P.BALCONY + 1.2, P.COURT.y - 15, 0], 90, '#ffe9a8'); curtain(k, 11, 9, P.at(B.MAIL, P.DECK.tail - 0.3, 0, B.MAIL.y - 0.4), B.MAIL.yaw + 180, '#ffe9a8'); curtain(k, 18, 8, P.at(P.CROWN, P.LEAF - 0.6, 0, P.CROWN.y + 0.4), P.CROWN.yaw, '#c9f0b4');
  k.cyl(0.18, 4, flat(C.wood, P.at(e, -4, 7.6, e.y - 0.2), { sides: 6, solid: false }));
}
