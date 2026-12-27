// CIRQUE DU SOMMEIL, part 9: what is under the seats, what lies about to be collected and knocked over, the people of the ring, what one hears, and what the gala brings.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { STAR } from '../props/home.ts';
import { knock, knockRow, type KnockName } from '../props/knockables.ts';
import { BLUE, CREAM, CURTAIN_X, ELEPHANT, GOLD, HOME, HOOP, INK, KICK1, KICK2, LANE_Z, P, PINK, PLUM, POLES, RAD, RED, RING1, round, SEATS, SNEAK, STAGE, TEAL, TURN, WHITE, WIRE, Y } from './circus_plan.ts';
import { LION, tub } from './circus_rings.ts';
import { slideLine } from './circus_ways.ts';

/** A spot under the seats: `s` along the way there, `side` units away from its middle (+ = towards the wall of the tent), and the yaw of the way. */
export const under = (s: number, side: number, y = 0): { at: V3; out: number; way: number } => { const q = round(SNEAK.r + side, (s / (4 * 88 + 2 * Math.PI * SNEAK.r)) * (4 * 88 + 2 * Math.PI * (SNEAK.r + side))), out = Math.atan2(q.out[0], q.out[1]) / RAD; return { at: [q.p[0], y, q.p[1]], out, way: out - 90 }; };

/** Where all the popcorn ends up. Also hats, a trombone, somebody's lunch, and those who have been looking for them. */
export interface Under { signs: readonly (readonly [s: number, side: number, text: string, w: number])[]; pads: number[] }
/** `back` = the other way round and at night: other signs, other pads, and nobody at home. */
export function underSeats(k: TrackKit, back?: Under): void {
  const rng = k.rng, { s0, s1 } = SNEAK, inside = (s: number): boolean => s > s0 + 8 && s < s1 - 6;
  // the light falls in stripes through the boards; the floor is paint, so nobody trips over it
  for (let s = s0 + 14; s < s1 - 10; s += 9) { const q = under(s, 0); k.box(9.6, 0.02, 1.7, P('paint', '#ffe0a0', { at: [q.at[0], 0.05, q.at[2]], rot: q.way + 24, solid: false })); }
  k.prop('drift', () => { k.ball(1, P('cornheap', undefined, { scale: [3.6, 1.7, 2.4], seg: 12, part: 0.5 })); for (let i = 0; i < 5; i++) k.ball(0.42, P('paint', '#fff3cf', { at: [Math.cos(i * 1.4) * 3.6, 0.3, Math.sin(i * 1.4) * 2.6], seg: 6 })); }, { shadow: false });
  k.prop('bucket', () => { k.lathe([[0, 0], [1, 0], [1.4, 2.2], [1.2, 2.2]], P('stripe', RED, { sides: 12 })); for (let i = 0; i < 5; i++) k.ball(0.55, P('paint', '#fff3cf', { at: [Math.cos(i * 1.3) * 0.7, 2.3, Math.sin(i * 1.3) * 0.7], seg: 6 })); }, { shadow: false });
  k.prop('tail', () => { k.tube([[0, 0.4, 0], [0.1, -1, 0.1], [0, -2.3, 0.3], [0.5, -3.2, 0.5], [1.1, -3, 0.5]], (u) => 0.34 - u * 0.1, P('paint', undefined, { sides: 7 })); }, { shadow: false });
  k.prop('crate', () => { k.box(3.4, 3, 3, P('bench')); k.box(3.6, 0.4, 3.2, P('paint', BLUE, { at: [0, 2.7, 0] })); });
  for (let s = s0 + 10; s < s1; s += 8.5) { const e = rng.next() < 0.5 ? -1 : 1, q = under(s, e * rng.range(8.6, 10.4)); if (rng.next() < 0.72) k.place('drift', { at: q.at, rot: rng.range(0, 360), scale: rng.range(0.7, 1.25), solid: false }); else k.place(rng.next() < 0.6 ? 'bucket' : 'crate', { at: q.at, rot: rng.range(0, 360), solid: false }); }
  // tails of those who sit above, hanging down between the boards
  const fur: Hex[] = ['#f39a4a', '#8d8fae', '#40354f', '#fff3dc', '#c98a52']; for (let s = s0 + 16; s < s1 - 8; s += 6.4) { const r = rng.pick([1, 2, 3]), side = SEATS.r0 + 0.7 + r * SEATS.deep + 3.8 - SNEAK.r, q = under(s, side, SEATS.y0 + r * SEATS.high + 0.4); if (Math.abs(side) < 3 && r < 3) continue; k.place('tail', { at: q.at, rot: rng.range(0, 360), tint: rng.pick(fur), scale: 1.1, solid: false }); }
  // both sides are closed: benches in front, the canvas behind
  for (let s = s0 + 6; s < s1 - 4; s += 12) for (const e of [-7.6, 7.8]) { const q = under(s, e); k.blocker(13.4, 7, 1, { at: q.at, rot: q.out }); }
  // past the way out the passage goes on round the end of the tent, to nowhere: a curtain hangs across it, aslant
  if (!back) k.box(27, 17, 0.5, { mat: 'stripe', tint: RED, at: [172.6, 0, -34.4], rot: -22, surf: 'slick' }); if (!back) for (let i = 0; i < 7; i++) k.place('crate', { at: [161.6 + i * 3.5, 0, -37.2 + i * 1.42], rot: -22 + ((i * 7) % 5) - 2, scale: 1.05, solid: false }); if (!back) for (let i = 0; i < 4; i++) k.place('crate', { at: [166 + i * 3.6, 3, -35.2 + i * 1.46], rot: -20 + i * 3, solid: false });
  for (const [s, side, text, w] of back?.signs ?? ([[s0 + 34, 9, 'LOST AND FOUND\n(mostly lost)', 9], [170, 9.4, 'zzz', 4], [236, 9, 'BACKSTAGE. LOOK BORED', 11], [330, 9, 'ELEPHANT PRACTICE\nTODAY: FRONT LEGS', 11], [430, 9, 'the way out,\nif you must', 8], [520, 9, 'DID YOU PAY?', 8]] as const)) { const q = under(s, side, 4.2); k.sign({ at: q.at, rot: q.out + 180 + (back ? -22 : 22), size: [w, w > 8 ? 2.8 : 2.2], text, font: s === 430 ? 'hand' : 'display', fg: INK, bg: s === 520 ? '#ff9f9f' : CREAM, shape: 'round' }); }
  // a dressing room, where the elephant keeps its spare head and the clowns their noses
  for (let i = 0; i < 4; i++) { const q = under(256 + i * 11, 10.4); if (!inside(256 + i * 11)) continue; k.group({ at: q.at, rot: q.out + 180 }, () => { k.deco(() => { k.box(6, 2.4, 1.8, P('bench')); k.box(5, 4.4, 0.4, P('gloss', GOLD, { at: [0, 2.6, -0.4] })); k.box(4.2, 3.6, 0.1, P('mirror', '#e6f2ff', { at: [0, 3, -0.15] })); for (let j = 0; j < 5; j++) k.ball(0.26, P('glow', '#ffe9a0', { at: [-2 + j, 7.2, 0], seg: 6 })); for (let j = 0; j < 3; j++) k.ball(0.4, P('gloss', RED, { at: [-1.6 + j * 1.5, 2.8, 0.4], seg: 8 })); }); if (back) return; if (i === 1) k.star('dresser', 'clown2', { at: [0.4, 0, 2], rot: 180, scale: 1.2, act: 'groom' }); else if (i === 3) k.spectator([0.4, 0, 2], 180, { pose: 'sit' }); }); }
  { const q = under(312, 10); k.group({ at: q.at, rot: q.out + 160 }, () => k.deco(() => { k.ball(3, P('suit', '#a9a3bd', { at: [0, 3, 0], seg: 14 })); for (const e of [-1, 1]) { k.ball(1, P('suit', '#bdb7d0', { at: [e * 3.6, 3.4, 0], scale: [2, 2.6, 0.5], seg: 12 })); k.ball(0.5, P('gloss', INK, { at: [e * 1.2, 3.6, 2.7], seg: 8 })); } k.tube([[0, 2.6, 2.8], [0, 1, 4.6], [0.6, 0.5, 6.4]], 0.7, P('suit', '#a9a3bd', { sides: 9 })); })); }
  if (!back) for (const [s, pose] of [[96, 'loaf'], [206, 'sleep'], [388, 'wave'], [470, 'sit']] as const) { const q = under(s, 9); k.spectator(q.at, q.out + 180 + 30, { pose }); }
  if (!back) { k.sign({ at: [-20.6, 5.6, 95.8], rot: 0, size: [8, 2], text: 'NO WAY IN HERE', font: 'display', fg: CREAM, bg: RED, shape: 'round' }); k.sign({ at: [-20, 3.7, 96], rot: [0, 0, -5], size: [5.4, 1.3], text: 'yes there is', font: 'hand', fg: INK, bg: CREAM, shape: 'round' }); }
  for (const s of back?.pads ?? [52, 122, 192, 262, 332, 402, 472, 542]) { const q = under(s, 0, 0.06); k.boostPad(q.at, q.way + (back ? 180 : 0), { w: 7.4, l: 6 }); }
}

/** The ringmaster, a lion with four stand-ins, and those who turn up only for the gala. */
export function company(k: TrackKit): void {
  const [cx, cz] = RING1.at; tub(k, [cx - 34, 0, cz + 14], 3.4, 1.8, PLUM, CREAM); k.star('ringmaster', 'ringmaster', { at: [cx - 34, 1.8, cz + 14], rot: -28, scale: 2.5, act: (_t, c) => (c.finalT >= 0 && c.finalT < 8 ? 'tiphat' : 'shout') });
  // ring two: the lion number. One lion is on duty, the others have sent somebody
  const z = LANE_Z, gala = (_t: number, c: { finalT: number }): boolean => c.finalT >= 0; [[-20, 4, RED], [-6, 6, BLUE], [8, 4, TEAL]].forEach(([x, h, c], i) => { tub(k, [x as number, 0, z + 25], 4.2, h as number, c as Hex, CREAM); if (i === 1) k.star('lion', LION, { at: [x as number, h as number, z + 25], rot: 20, scale: 3.4, act: (_t, q) => (q.finalT >= 0 ? 'dance' : 'sit') }); else { k.spectator([(x as number) - 1.6, h as number, z + 25.4], 30, { pose: 'sleep' }); k.spectator([(x as number) + 1.6, h as number, z + 25], -10, { pose: 'loaf' }); k.sign({ at: [x as number, (h as number) + 3.6, z + 24], rot: 14, size: [6, 2.2], text: i ? 'STAND-IN LIONS' : 'LION: GONE\nFOR A NAP', font: 'display', fg: INK, bg: CREAM, border: GOLD, shape: 'round' }); }  });
  // ring one gets jugglers on its free side, but only for the gala
  for (const [i, [dx, dz]] of ([[-26, -8], [-29, 2], [-24, 24]] as const).entries()) k.star(`juggler${i}`, i % 2 ? 'clown2' : 'clown1', { at: [cx + dx, 0, cz + dz], rot: -60, scale: 2.2, act: 'juggle', when: gala });
  // a ball for each of the three rings, rolled by somebody who will not stop until everybody has seen it
  const roll = new Quaternion(), up = new Vector3(0, 1, 0), side = new Vector3(1, 0, 0); for (const [i, [x, zz, r]] of ([[-8, z + 4, 17], [TURN.at[0], 0, 19]] as const).entries()) k.mover(`ball${i}`, { solid: false, motion: (t, p, q, c) => { const a = t * 0.55 * (i ? -1 : 1), y = ease(0, 2, c.finalT); p.set(x + Math.sin(a) * r, -9 + 12 * y, zz + Math.cos(a) * r); q.setFromAxisAngle(up, a + (i ? -1 : 1) * Math.PI / 2).multiply(roll.setFromAxisAngle(side, (t * 0.55 * r) / 3)); }, build: () => { k.ball(3, P('stripe', i ? TEAL : RED, { seg: 18 })); for (const e of [-1, 1]) k.extrude(STAR.map(([a, b]): [number, number] => [a * 1.5, b * 1.5]), 0.2, P('gloss', GOLD, { at: [e * 2.95, 0, 0], rot: 90 })); } });
}

/** Item boxes, kibble, boosts, and things that fall over. */
export function goodies(k: TrackKit): void {
  const z = LANE_Z, [cx, cz] = RING1.at;
  k.items([0, 0, 128], 180, { count: 6, gap: 2.5 }); k.items([cx + 31.6, 8.4, cz - 4], 180, { count: 5, gap: 2.3 }); k.items([TURN.at[0] + 4, Y.west, TURN.r], 90, { count: 5, gap: 2.3 }); k.items([STAGE.x, 0, 48], 0, { count: 6, gap: 2.4 }); k.items([-50, 0, HOME.z], 90, { count: 6, gap: 2.4 });
  k.items([54, ELEPHANT.back, z], -90, { count: 2, gap: 3 }); k.items([POLES[3][0] + 9, Y.nest, 0], -90, { count: 3, gap: 2.6 }); for (const s of [190, 400]) { const q = under(s, 0); k.items(q.at, q.way, { count: 4, gap: 2.4 }); }
  k.kibble([[8, 0, 72], [18, 0, 54], [36, 0, 48.6], [58, 1.6, 47.6]], 8); k.kibble([[cx + 25, 5.6, cz + 20], [cx + 31, 8, cz + 6]], 4); k.kibble([[84, 23.2 - 3, z - 4.2], [70, Y.stage + 13.6, z - 2.4], [62, ELEPHANT.back, z - 1], [48, ELEPHANT.back, z]], 7);
  for (const e of [-1, 1]) k.kibble([[WIRE.x0 - 5, Y.wire - 0.4, z + e * WIRE.gap], [WIRE.x1 + 6, Y.wire - 0.5, z + e * WIRE.gap]], 4); k.kibble([[HOOP.edge - 4, Y.wire + 5.6, z], [HOOP.edge - 9, Y.wire + 8, z], [HOOP.edge - 13, Y.wire + 7, z]], 4);
  k.kibble([[TURN.at[0] - 14, Y.west, -6], [TURN.at[0] - 16, Y.west, 0], [TURN.at[0] - 14, Y.west, 7]], 5); k.kibble([[236, 0, 2], [248, 0, 10], [255, 0, 22]], 5); k.kibble([[KICK1[0] + 14, 2.4, KICK1[2]], [KICK1[0] + 22, 1.6, KICK1[2]]], 3); k.kibble([[KICK2[0], 2.4, KICK2[2] + 14], [KICK2[0], 1.2, KICK2[2] + 24]], 3);
  const L = slideLine(); k.kibble([L[2], L[4], L[6], L[7]], 6); k.kibble([[-94, 1, 226], [-78, 0, 237], [-62, 0, 239]], 5);
  k.boostPad([RING1.at[0] - 14, Y.stage + 0.03, z + 1.8], -96, { w: 6, l: 6 }); k.boostPad([STAGE.x, 0.05, 86], 0, { w: 7, l: 6 }); k.boostPad([-14, 0.05, 236.4], 82, { w: 7, l: 6 });
  // clubs, balls, and buckets that somebody has put down for a moment
  k.knockKind('club', { radius: 0.5, height: 2.1, sound: 'wood', build: () => { k.lathe([[0, 0], [0.34, 0], [0.5, 0.7], [0.3, 1.4], [0.13, 1.7], [0.2, 2], [0, 2.1]], P('gloss', undefined, { sides: 9 })); k.lathe([[0.46, 0.95], [0.38, 1.25]], P('gloss', WHITE, { sides: 9 })); } });
  k.knockKind('corn', { radius: 0.6, height: 1.7, sound: 'paper', build: () => { k.lathe([[0, 0], [0.5, 0], [0.7, 1.2], [0.6, 1.2]], P('stripe', RED, { sides: 9 })); for (let i = 0; i < 4; i++) k.ball(0.32, P('paint', '#fff3cf', { at: [Math.cos(i * 1.6) * 0.32, 1.3, Math.sin(i * 1.6) * 0.32], seg: 5 })); } });
  const tones: Hex[] = [RED, BLUE, GOLD, TEAL, PINK]; const row = (kind: string, a: V3, b: V3, n: number): void => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; k.knock(kind, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], { rot: i * 40, color: kind === 'club' ? tones[i % 5] : undefined }); } };
  row('corn', [-9.8, 0, 172], [-9.8, 0, 142], 6); row('club', [78, Y.stage, z + 9], [48, Y.stage, z + 9], 7); row('club', [TURN.at[0] + 3, Y.west, -22], [HOOP.land - 4, Y.west, -22], 5); row('club', [TURN.at[0] + 3, Y.west, 22.6], [TURN.at[0] + 12, Y.west, 22.6], 3); row('club', [STAGE.x - 9.6, 0.02, 80], [STAGE.x - 9.6, 0.02, 96], 4); row('corn', [KICK1[0] + 1, 0.1, KICK1[2] + 26], [KICK1[0] + 24, 0.1, KICK1[2] + 41], 5);
  const set: KnockName[] = ['mug', 'figurine', 'candle', 'book', 'bauble']; for (const s of [250, 262, 284, 296]) { const q = under(s, 6.2); knock(k, set[(s / 2) % 5], q.at, { rot: q.out + 180 }); } knockRow(k, ['bottle', 'can', 'mug'], [25.6, Y.wire, z + 12], [33, Y.wire, z + 12], 4, { rot: 180 }); for (const s of [84, 112, 176, 350, 372, 455]) { const q = under(s, s % 4 ? 6.2 : -6.2); k.knock('corn', q.at, { rot: s }); }
}

/** What a circus sounds like in passing. */
export function sounds(k: TrackKit): void {
  const at = (p: V3, s: V3, name: string): void => { k.zone('trigger', p, s, { name: `sfx:${name}` }); }; at([0, 8, 92], [22, 14, 4], 'crowd'); at([RING1.at[0] - 32, 4, RING1.at[1] + 32], [4, 10, 14], 'whipCrack'); at([STAGE.bend.at[0] - 8, 4, 0], [4, 10, 18], 'crowd'); at([STAGE.x, 6, STAGE.hat - 4], [14, 12, 3], 'portal'); at([CURTAIN_X + 4, Y.stage + 3, LANE_Z], [3, 8, 18], 'whoosh');
  k.zone('reverb', [0, 40, 0], [360, 80, 186], { power: 0.35 }); k.zone('reverb', [KICK1[0] + 24, 6, KICK1[2] - 8], [104, 14, 110], { power: 0.5 });
}

/** Gala: searchlights through the tent, and the bulbs along the way are lamps by then. */
export function gala(k: TrackKit): void {
  const q0 = new Quaternion(), X = new Vector3(1, 0, 0), Yup = new Vector3(0, 1, 0); for (const [i, [x, y, z]] of ([[29, 62, 3], [-45, 62, 7], [88, 60, 16]] as const).entries()) k.mover(`beam${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(x, c.finalT < 0 ? -400 : y, z); q.setFromAxisAngle(Yup, t * 0.7 + i * 2).multiply(q0.setFromAxisAngle(X, 0.42 + 0.12 * Math.sin(t * 1.1 + i))); }, build: () => { k.lathe([[1.4, 0], [10, -62]], P('beam', [GOLD, PINK, '#9fe0ff'][i], { sides: 18 })); k.ball(1.8, P('glow', WHITE, { seg: 10 })); } });
  for (const [x, y, z, c] of [[60, 34, LANE_Z, '#ffd9a0'], [0, 46, LANE_Z, '#ff9fd0'], [TURN.at[0], 46, 0, '#9fc8ff'], [RING1.at[0], 24, RING1.at[1] + 34, '#ffd9a0']] as const) k.light([x, y, z], c, { radius: 46, intensity: 1.1, look: 'gala' });
  for (const [x, z] of [[0, 170], [0, 140], [-90, 234], [-30, 244]]) k.light([x, 11, z], '#ffd08a', { radius: 30, intensity: 1.2, look: 'gala' }); k.light([STAGE.x, 13, 78], '#c79fff', { radius: 40, intensity: 1, look: 'gala' });
}

export function flights(k: TrackKit): void {
  k.flyover({ from: [-150, 120, 330], to: [60, 96, 300], lookFrom: [-60, 10, 110], lookTo: [20, 34, 0], dur: 3.6 }, { from: [116, 34, 44], to: [-20, 52, 40], lookFrom: [56, 24, -16], lookTo: [-90, 40, 0], dur: 3.8 }, { from: [10, 30, 84 + 34], to: [0, 9, 214], lookFrom: [30, 12, 0], lookTo: [0, 14, 95], dur: 3.6 });
}
