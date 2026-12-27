// BACKYARD BOLT: the dog. He sleeps for two laps. When the leader starts the third he gets up, shakes himself, does a lap of honour round his bed, clears the
// hedge into the kitchen garden, leaves again THROUGH the hedge (that hole is a new way for us), shakes the greenery off and trots round and round his bed,
// two paws on the road. Everything here is a function of the race time `t` and of `T`, the seconds since the final lap began.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { clamp01, lerp, mod, smooth } from '../../core/math.ts';
import { Rng } from '../../core/rng.ts';
import type { StunKind, V3 } from '../../core/types.ts';
import { curve, sweep } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { leafy } from './garden_green.ts';
import { RED, flat, gloss } from './garden_looks.ts';
import { HEDGE_Z, HOLE, NAP, at as here, ground, heightAt, off, trail } from './garden_plan.ts';
import type { P2 } from './garden_plan.ts';
import { gnome, notice } from './garden_things.ts';

const RAD = Math.PI / 180, GONE = -60, ease = (T: number, a: number, b: number): number => smooth(clamp01((T - a) / (b - a)));

// ------------------------------------------------------------------------------------------------ his timetable

/** Seconds into the final lap. He is through the hedge just before the leader gets to the fork. */
const RISE = 0.9, UP = 2, GO = 3.1, HOP = 12, LAND = 12.9;
export const BURST = 17.4;
const STOP = 20, SHED = 21.9, OFF = 24.5, TROT = 13;

const RUN: P2[] = [[NAP.x, NAP.z], [44, 104], [53, 91], [46, 75], [22, 68], [-4, 74], [-17, 94], [-15, 120], [-8, 144], [-3, 159], [7, 192], [19, 201], [38, 203], [56, 198], [67, 188], [HOLE.x, HEDGE_Z], [68, 160], [61, 145], [54, 133]];
const first = trail(RUN), rounds = trail([[54, 133], [57.5, 112], [56, 92], [42, 75], [18, 68], [-8, 78], [-17, 104], [-8, 131], [14, 145], [38, 144]], true), D_HOP = first.where(9), D_LAND = first.where(10), D_BURST = first.where(15);
/** Distance walked by the time T: through these points, never backwards, gently from one speed to the next. */
const KEYS: P2[] = [[GO, 0], [GO + 1.2, 14], [HOP, D_HOP], [LAND, D_LAND], [BURST, D_BURST], [STOP, first.len]];
const slope = KEYS.map((_, i) => { if (i === 0 || i === KEYS.length - 1) return 0; const a = (KEYS[i][1] - KEYS[i - 1][1]) / (KEYS[i][0] - KEYS[i - 1][0]), b = (KEYS[i + 1][1] - KEYS[i][1]) / (KEYS[i + 1][0] - KEYS[i][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); });
function walked(T: number): number {
  if (T <= GO) return 0; if (T >= STOP) return first.len; let i = 0; while (KEYS[i + 1][0] < T) i++; const h = KEYS[i + 1][0] - KEYS[i][0], u = (T - KEYS[i][0]) / h, v = 1 - u;
  return KEYS[i][1] * (1 + 2 * u) * v * v + slope[i] * h * u * v * v + KEYS[i + 1][1] * u * u * (3 - 2 * u) - slope[i + 1] * h * u * u * v;
}

// ---------------------------------------------------------------------------------------------------- his bones

export interface Bones { base: Matrix4; turn: Quaternion; /** 0 lying .. 1 standing */ up: number; /** 0 .. 1 head lifted */ awake: number; /** legs: phase of the trot, how much of it */ phase: number; go: number; /** 0 .. 1 in the middle of a leap */ leap: number; shake: number; t: number; T: number }
const E = new Euler(), Q = new Quaternion(), ONE = new Vector3(1, 1, 1), pos = new Vector3(), S: Bones = { base: new Matrix4(), turn: new Quaternion(), up: 0, awake: 0, phase: 0, go: 0, leap: 0, shake: 0, t: -1, T: -9 };
const STAND = 13.5, LIE = 5.4;

/** What he does all day. The Backside has another play for him: it fills in the same bones. */
export type Play = (t: number, T: number, b: Bones) => void;
let play: Play = nap, asked: Play | null = null;
/** Where he is and what he is doing. Remembered, because a dozen parts ask for the same moment. */
function bones(t: number, T: number, how: Play = nap): Bones { if (S.t !== t || S.T !== T || asked !== how) { S.t = t; S.T = T; asked = how; how(t, T, S); } return S; }
function nap(t: number, T: number): void {
  const rounding = T > OFF, d = walked(T), more = rounding ? TROT * (T - OFF - 1.2 * (1 - Math.exp(-(T - OFF) / 1.2))) : 0; let { x, z, yaw } = rounding ? rounds.at(more) : first.at(d);
  if (T > SHED && !rounding) { const to = rounds.at(0).yaw, dy = mod(to - yaw + Math.PI, 2 * Math.PI) - Math.PI; yaw += dy * ease(T, SHED, OFF); }
  S.up = ease(T, RISE, UP); S.awake = ease(T, 0.2, 0.9); S.go = T < GO ? 0 : T > STOP && !rounding ? 0 : Math.min(1, ease(T, GO, GO + 0.8) * (T < STOP ? 1 - ease(T, STOP - 0.7, STOP) : ease(T, OFF, OFF + 1))); S.phase = ((rounding ? more : d) / 21) * 2 * Math.PI;
  S.shake = ease(T, UP, UP + 0.2) * (1 - ease(T, GO - 0.4, GO)) + ease(T, STOP, STOP + 0.3) * (1 - ease(T, SHED + 0.2, SHED + 0.8));
  let y = (ground(x + 7 * Math.sin(yaw), z + 7 * Math.cos(yaw)) + ground(x - 7 * Math.sin(yaw), z - 7 * Math.cos(yaw))) / 2, pitch = 0; S.leap = 0;
  const leap = (a: number, b: number, h: number) => { const u = (d - a) / (b - a); if (u <= 0 || u >= 1) return; y = lerp(ground(...at2(a)), ground(...at2(b)), u) + h * 4 * u * (1 - u); pitch = -0.6 * Math.min(1, h / 10) * (1 - 2 * u); S.leap = Math.min(1, h / 10) * Math.sin(Math.PI * u); }; leap(D_HOP, D_LAND, 16); leap(D_BURST - 12, D_BURST + 14, 3);
  stand(t, x, y, z, yaw, pitch);
}
/** Puts his middle where it belongs: `y` is the ground under him. */
export function stand(t: number, x: number, y: number, z: number, yaw: number, pitch = 0): void {
  const wobble = S.shake * Math.sin(t * 34), breath = (1 - S.up) * Math.sin(t * 1.8), bob = S.go * Math.abs(Math.sin(S.phase));
  E.set(pitch + breath * 0.012, yaw, 0.24 * wobble + 0.04 * S.go * Math.sin(S.phase), 'YXZ'); S.turn.setFromEuler(E); pos.set(x, y + lerp(LIE, STAND, S.up) + breath * 0.35 + bob * 0.7, z); S.base.compose(pos, S.turn, ONE);
}
const at2 = (d: number): P2 => { const q = first.at(d); return [q.x, q.z]; };

/** One part of him: `where` it is joined on, `how` it is turned there (pitch, yaw, roll in degrees), both seen from the middle of his body. */
function part(k: TrackKit, name: string, joint: (b: Bones) => Joint | null, build: () => void, o: { solid?: boolean; avoid?: number; hazard?: { kind: StunKind; radius: number; offset: V3; when: (b: Bones) => boolean } } = {}): void {
  const hz = o.hazard, how = play; k.mover(`dog ${name}`, {
    solid: o.solid, avoid: o.avoid, ...(hz ? { hazard: { kind: hz.kind, radius: hz.radius, offset: hz.offset, when: () => hz.when(S) } } : {}), build,
    motion: (t, p, q, c) => { const b = bones(t, c.finalT, how), j = joint(b); if (!j) { p.set(NAP.x, GONE, NAP.z); q.identity(); return; } E.set(j.how[0] * RAD, j.how[1] * RAD, j.how[2] * RAD, 'YXZ'); Q.setFromEuler(E); q.copy(b.turn).multiply(Q); p.set(...j.where).applyMatrix4(b.base); },
  });
}
const mix = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
interface Joint { where: V3; how: V3 }
const head = (b: Bones): Joint => { const a = air(b), full = Math.max(0, a), out = Math.max(0, -a); return { where: mix(mix([0, -0.9 + 3.4 * full + 3.2 * out, 13.4 - 1.4 * full + 2.4 * out], [0, 3.4, 12.6], b.awake), [0, 4.6, 12.6], b.up), how: [(1 - b.awake) * (4 - 34 * full + 20 * out) + b.up * (1 - b.leap) * (4 + 3 * b.go * Math.sin(b.phase * 2)), 10 * b.up * (1 - b.go) * (1 - b.shake) * Math.sin(b.t * 0.9), (1 - b.awake) * (7 + 3 * smooth(clamp01(full * 5 - 4)) * Math.sin(b.t * 44)) + 26 * b.shake * Math.sin(b.t * 34 + 0.8)] }; };
/** Something that sits on his head: `at` as seen from there, turned by `more` (pitch, roll) against it. */
const onHead = (b: Bones, at: V3, more: [number, number]): Joint => { const h = head(b), v = new Vector3(...at).applyEuler(E.set(h.how[0] * RAD, h.how[1] * RAD, h.how[2] * RAD, 'YXZ')); return { where: [h.where[0] + v.x, h.where[1] + v.y, h.where[2] + v.z], how: [h.how[0] + more[0], h.how[1], h.how[2] + more[1]] }; };

const COAT = '#dd9a52', DARK = '#9a5f36', MILK = '#fff1d6', NOSE = '#46344a';

export function dog(k: TrackKit): void {
  hound(k); dreams(k); hayFever(k); hedgeCat(k);
  // and one hears him before one sees him: on the patio when he wakes, at the arch when he lands in the lane, in the yard when he goes through the hedge, and whenever somebody passes him later
  const bark = (s: number, a: number, b: number, size: V3 = [20, 14, 26]) => { const q = here(s); k.zone('trigger', [q.x, heightAt(s) + 5, q.z], size, { rot: q.yaw, name: 'sfx:dogBark', when: (_t, c) => c.finalT > a && c.finalT < b }); };
  bark(14, 0.25, 5); bark(442, HOP - 1.5, LAND + 2); bark(690, BURST - 1, BURST + 3); bark(976, OFF, 1e9);
}

/** All of him, from nose to tail. `walks`: up and down the road, among the cats. */
export function hound(k: TrackKit, his: Play = nap, walks = false): void {
  play = his;
  // nothing to see: tells the bots to go round his legs, not into them
  if (walks) for (const z of [9, -9]) part(k, `berth ${z}`, (b) => (b.up < 0.5 ? null : { where: [0, 1 - STAND, z], how: [0, 0, 0] }), () => {}, { solid: false, avoid: 7 });
  const fur = (tint: string, at: V3, o: object = {}) => ({ mat: 'fur', tint, at, seg: 22, ...o });
  part(k, 'body', () => ({ where: [0, 0, 0], how: [0, 0, 0] }), () => {
    k.ball(7.1, fur(COAT, [0, 0, 0], { scale: [1, 0.87, 2.1], seg: 30, surf: { type: 'bounce', power: 38, foot: 'carpet' } })); k.ball(7.2, fur(COAT, [0, 0.5, 8])); k.ball(6.8, fur(COAT, [0, 0.4, -8.6]));
    k.ball(6.5, fur(MILK, [0, -1.1, 2.4], { scale: [0.93, 0.82, 1.9], solid: false })); k.ball(5.9, fur(DARK, [0, 2.4, -2.6], { scale: [1.06, 0.72, 1.35], solid: false }));
  }, { avoid: 7 });
  // asleep he is one big soft hill: nobody crawls between his legs or under his belly (and cannot get out again)
  part(k, 'bulk', (b) => (b.up > 0.03 ? null : { where: [0, 0, 0], how: [0, 0, 0] }), () => { const side: P2[] = [[3.4, 30], [7.6, 25], [8.4, 14], [8.6, 5], [10, -1], [10, -8], [6.4, -14.6], [2.4, -16.6]]; const all = [...side.map(([x, z]): P2 => [-x, z]), ...[...side].reverse()], o = { mat: 'fur', only: 'collision' as const, rot: [90, 0, 0] as V3 }; k.extrude(all, 7, { ...o, at: [0, -5.65, 0], surf: 'slick' }); k.extrude(all, 0.1, { ...o, at: [0, -2.1, 0], surf: { type: 'bounce', power: 38, foot: 'carpet' } }); });
  part(k, 'flank', (b) => ({ where: [0, 1.6 + (1 - b.up) * (0.7 + 0.8 * Math.sin(b.t * 1.8)) - 2 * b.up, -1], how: [0, 0, 0] }), () => { k.ball(6, fur(DARK, [0, 0, 0], { scale: [1.12, 0.84, 1.45], surf: { type: 'bounce', power: 38, foot: 'carpet' } })); });
  part(k, 'head', head, () => {
    k.tube([[0, -3, -4], [0, 0, 0], [0, 3.4, 3.4]], (u) => 5 - u, { mat: 'fur', tint: COAT, sides: 14, step: 1.3 }); k.ball(6.3, fur(COAT, [0, 4.6, 5.6], { scale: [1.06, 0.95, 1] })); k.ball(4.1, fur(MILK, [0, 2.8, 11.2], { scale: [1.08, 0.8, 1.15] })); k.ball(1.6, gloss(NOSE, [0, 4.7, 15.3], { scale: [1.3, 0.9, 0.8] }));
    k.ball(2.8, fur(DARK, [2.9, 6.3, 9.1], { scale: [1, 1.15, 0.7], solid: false })); k.torus(4.5, 0.75, { ...gloss('#e04a44', [0, 0.6, 1]), rot: [42, 0, 0], seg: 24, sides: 8, solid: false }); k.cyl(1.5, 0.3, { ...gloss('#ffd35a', [0, -3.4, 5.4]), rot: [96, 0, 0], sides: 16, solid: false });
  }, { solid: true });
  for (const q of [-1, 1]) part(k, `ear ${q}`, (b) => onHead(b, [q * 5.2, 8.4, 4.4], [0, q * (12 + 9 * b.go * Math.abs(Math.sin(b.phase)) + 60 * b.leap + 75 * b.shake * (0.5 + 0.5 * Math.sin(b.t * 34 - 0.9)) + 110 * Math.max(0, -air(b)))]), () => { k.ball(3.2, fur(DARK, [q * 0.7, -4, 0], { scale: [0.36, 1.5, 0.95] })); k.ball(1.8, fur(DARK, [0, -0.6, 0])); }, { solid: false });
  const face = (open: boolean) => (b: Bones) => ((b.awake > 0.12) === open ? head(b) : null);
  part(k, 'asleep', face(false), () => { for (const q of [-1, 1]) k.tube([[q * 1.3, 6.4, 11.4], [q * 2.7, 5.6, 11.6], [q * 4, 6.3, 10.6]], 0.3, { ...flat(NOSE), sides: 6 }); k.tube([[-1.9, 1.7, 15], [0, 2.6, 15.8], [1.9, 1.7, 15]], 0.24, { ...flat(NOSE), sides: 6 }); }, { solid: false });
  part(k, 'awake', face(true), () => { for (const q of [-1, 1]) { k.ball(1.55, gloss('#ffffff', [q * 2.6, 6.7, 10.6], { scale: [0.95, 1.2, 0.6] })); k.ball(0.95, gloss('#2c2036', [q * 2.4, 6.6, 11.4], { scale: [1, 1.2, 0.5] })); k.tube([[q * 1.6, 9.1, 9.3], [q * 3, 9.3, 8.9], [q * 4.2, 8.5, 8.6]], 0.42, { ...flat(DARK), sides: 6 }); } k.ball(1.75, gloss('#ff8fa0', [1.3, -0.7, 13.4], { rot: [64, 8, 0], scale: [0.85, 0.26, 1.7] })); }, { solid: false });
  part(k, 'jaw', (b) => onHead(b, [0, 1.7, 7], [gape(b), 0]), () => { k.ball(3.5, fur(MILK, [0, -0.7, 4], { scale: [0.86, 0.42, 1.2], seg: 14 })); k.ball(3, gloss('#d0566e', [0, 0.1, 4.2], { scale: [0.84, 0.34, 1.14], seg: 12 })); }, { solid: false });
  // the tail: a wrecking ball. It hangs low on purpose
  part(k, 'tail', (b) => ({ where: [0, 3.2, -13.4], how: [lerp(19, 6, b.up) + 30 * b.leap, lerp(12 + 14 * Math.max(0, Math.sin(b.t * 0.9)) ** 6 * Math.sin(b.t * 9), 50 * Math.sin((b.t * 2 * Math.PI) / 1.9), b.up), 0] }), () => { k.tube([[0, 0.4, 2], [0, 0, -1], [0, -2.6, -7], [0, -8.4, -12.6], [0, -12.6, -16.4]], (u) => 2 - 0.8 * u, { mat: 'fur', tint: COAT, sides: 12, step: 1.5 }); k.ball(3, fur(MILK, [0, -12.9, -17.4], { scale: [1, 0.95, 1.25] })); },
    { solid: false, hazard: { kind: 'launch', radius: 2.7, offset: [0, -12.9, -17.4], when: (b) => b.up > 0.999 } });
  const leg = (name: string, x: number, front: boolean, beat: number) => {
    const ph = (b: Bones) => b.phase + beat, lift = (b: Bones) => b.go * Math.max(0, Math.cos(ph(b)));
    part(k, name, (b) => {
      const twitch = (1 - b.up) * (name === 'fore 1' ? 16 * Math.max(0, Math.sin(b.t * 0.8)) ** 4 * Math.abs(Math.sin(b.t * 13)) : 0), swing = -30 * b.go * (1 - b.leap) * Math.sin(ph(b)) + b.leap * (front ? -62 : 58); // minus = forward
      return { where: mix(front ? [x * 1.12, -2.4, 14] : [x * 1.42, -2.4, -7.4], [x, -3 + 1.7 * lift(b), front ? 9 : -9], b.up), how: [lerp(front ? -84 : -78, swing, b.up) - twitch, (1 - b.up) * (front ? x * 1.5 : x * 3), 0] };
    }, () => { k.tube([[0, 1.4, 0], [0, -4, 0.3], [0, -8.4, 0]], (u) => (front ? 2.6 : 3) - 0.75 * u, { mat: 'fur', tint: COAT, sides: 12, step: 1.6, ...(walks ? { surf: 'slick' as const } : {}) }); k.ball(2.7, fur(MILK, [0, -9, 1], { scale: [1, 0.6, 1.3], seg: 18, solid: !walks })); for (const q of [-1, 0, 1]) k.ball(1, fur(MILK, [q * 1.5, -9.3, 3.9 - Math.abs(q) * 0.5], { seg: 10, solid: false })); },
      { hazard: { kind: 'squash', radius: 2.4, offset: [0, -9.4, 1.4], when: (b) => { const c = Math.cos(ph(b)); return b.go > 0.5 && c > -0.1 && c < 0.75 && Math.sin(ph(b)) > 0; } } });
  };
  leg('fore 1', 4.7, true, 0); leg('fore -1', -4.7, true, Math.PI); leg('hind 1', 4.9, false, Math.PI); leg('hind -1', -4.9, false, 0);
}

/** Letters of the size of his dreams, 4.4 high. */
const round = (r: number, a: number, b: number): P2[] => Array.from({ length: 13 }, (_, i) => { const w = (a + ((b - a) * i) / 12) * RAD; return [r * 0.86 * Math.cos(w), r * Math.sin(w)]; });
const LETTERS: Record<string, [P2[], P2[]?][]> = {
  Z: [[[[-1.9, -2.2], [1.9, -2.2], [1.9, -1.1], [-0.3, -1.1], [1.9, 1.3], [1.9, 2.2], [-1.9, 2.2], [-1.9, 1.1], [0.3, 1.1], [-1.9, -1.3]]]],
  A: [[[[-2.1, -2.2], [-1, -2.2], [-0.7, -1.2], [0.7, -1.2], [1, -2.2], [2.1, -2.2], [0.75, 2.2], [-0.75, 2.2]], [[-0.42, -0.3], [0.42, -0.3], [0, 1.1]]]],
  H: [[[[-1.8, -2.2], [-0.75, -2.2], [-0.75, -0.5], [0.75, -0.5], [0.75, -2.2], [1.8, -2.2], [1.8, 2.2], [0.75, 2.2], [0.75, 0.5], [-0.75, 0.5], [-0.75, 2.2], [-1.8, 2.2]]]],
  C: [[[...round(2.2, 48, 312), ...round(1.1, 312, 48)]]], O: [[round(2.2, 0, 330), round(1.05, 0, 330)]], '!': [[[[-0.45, -0.8], [0.45, -0.8], [0.8, 2.2], [-0.8, 2.2]]], [[[-0.6, -2.2], [0.6, -2.2], [0.6, -1.2], [-0.6, -1.2]]]],
};
const letter = (k: TrackKit, c: string, o: Prim): void => { for (const [line, hole] of LETTERS[c]) k.extrude(line, 0.7, { ...o, holes: hole && [hole] }); };

/** Letters are turned to whoever comes round the bend; before the race (t < 0) to the camera, which says good night to him from close by. */
const facing = (t: number): number => (t < 0 ? 1.95 : 0.72);
/** Z for as long as he sleeps soundly. */
function dreams(k: TrackKit): void {
  for (let i = 0; i < 3; i++) k.mover(`dream ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = (beat(t) - 1 - i * 0.55) / 1.6; if (c.finalT > 0.2 || u < 0 || u > 1) p.set(NAP.x, GONE, NAP.z); else p.set(NAP.x + 24 + 5 * u + 1.6 * Math.sin(u * 7 + i), 9 + 12 * u ** 0.8, NAP.z + 4 + 5 * u); q.setFromEuler(E.set(0, facing(t) + 0.2 * Math.sin(t + i), 0.2 * Math.sin(t * 1.7 + i * 2), 'YXZ')); }, build: () => letter(k, 'Z', { mat: 'dream', scale: 0.85 + i * 0.3 }) });
  // and what runs out of him while he does: a puddle on the outside of the bend
  const y = ground(DROOL[0], DROOL[1]) + 0.05; k.cyl(3.4, 0.07, { mat: 'drool', at: [DROOL[0], y, DROOL[1]], sides: 22, scale: [1.25, 1, 0.9] }); k.cyl(1.5, 0.08, { mat: 'drool', at: [DROOL[0] - 5, y, DROOL[1] - 1.4], sides: 14 });
}
const DROOL: P2 = [60.6, 100.5];

// --------------------------------------------------------------------------------------------------------- hay fever

/** Every six seconds: three Z, a long breath in two goes (before 0), a sneeze (at 0). He sleeps through it. On the last lap he is awake and has other plans. */
const EVERY = 6, CHOO = 1.5, BLAST = 0.9; // the last one before the race goes right into the camera (countdown: -3.8)
function beat(t: number): number { return mod(t - CHOO + 2.4, EVERY) - 2.4; }
/** 1 = as full of air as a dog can be, below 0 = empty. */
function air(b: Bones): number { const u = beat(b.t); return (1 - ease(b.T, 0, 0.35)) * (0.5 * ease(u, -2.4, -1.7) - 0.15 * ease(u, -1.7, -1.35) + 0.65 * ease(u, -1.25, -0.35) - 1.5 * ease(u, 0, 0.1) + 0.5 * ease(u, 0.3, 1)); }
/** How far his mouth is open, in degrees. */
function gape(b: Bones): number { const u = beat(b.t); return 24 * Math.max(0, air(b)) + (1 - ease(b.T, 0, 0.35)) * 32 * ease(u, 0, 0.06) * (1 - ease(u, 0.4, 0.8)); }

/** Whoever passes in front of his nose when it happens is blown past the gnomes onto the way home. The inner third of the bend, away from the drool, stays calm. */
function hayFever(k: TrackKit): void {
  const now = (t: number, c: { finalT: number }): boolean => { const u = beat(t); return c.finalT < 0 && u > 0 && u < BLAST; }, away = (p: Vector3, q: Quaternion): void => { p.set(NAP.x, GONE, NAP.z); q.identity(); };
  k.zone('cannon', [64.3, 4, 101], [14.4, 10, 16], { when: now, power: 0.95, path: [[76, 8.6, 93.6], [89, 7.4, 85], [103, 2.6, 80], [118, 1.7, 76]] }); // low enough to take a box along
  for (const n of ['whoosh', 'steam']) k.zone('trigger', [66, 6, 112], [44, 20, 70], { name: `sfx:${n}`, when: now });
  // somebody has stood here before
  { const [x, , z] = off(1018, -11.6), y = ground(x, z); k.group({ at: [x, y, z], rot: -30 }, () => { gnome(k, { at: [0, 0, 0], hat: '#ff9f3a', coat: '#5a9a94', arm: 'side', lean: 9 }); k.deco(() => k.group({ at: [-2.4, 2.4, 0.7], rot: [38, -30, 0] }, () => { k.cyl(0.13, 5, { ...flat('#5b3b30'), sides: 5 }); k.lathe([[3.1, 0], [2.8, 0.7], [1.6, 1.5], [0, 1.9]], { mat: 'cloth', tint: RED, at: [0, 3.5, 0], sides: 8 }); })); }); notice(k, { at: [x + 5.4, y, z - 1.4], rot: 8, w: 6.6, posts: 1.8, tilt: 4, lines: [['BLESS', 1.5], ['YOU', 1.5]] }); }
  // what he says: written over the road, where it will hit; for the camera over his head
  const write = (t: number, p: Vector3, q: Quaternion, x: number, y: number, roll: number): void => { const a = facing(t); if (t < 0) p.set(47, 15 + y, 104); else p.set(63.5, 9 + y, 105); p.x += x * Math.cos(a); p.z -= x * Math.sin(a); q.setFromEuler(E.set(0, a, roll, 'YXZ')); };
  for (const [i, from] of [-2.3, -1.7, -1.1].entries()) k.mover(`aah ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = beat(t), v = u - from; if (c.finalT >= 0 || v < 0 || u > 0) away(p, q); else write(t, p, q, (i - 1) * 4.2 + (t < 0 ? -11 : 1), i * 0.9 - 1.4 * Math.exp(-6 * v), 0.1 * (1 - i) + 0.09 * Math.sin(t * 40 + i) * ease(u, -1, 0)); }, build: () => letter(k, i < 2 ? 'A' : 'H', { mat: 'dream', scale: 0.75 + i * 0.2 }) });
  k.mover('choo', { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = beat(t); if (c.finalT >= 0 || u < 0 || u > 1.4) away(p, q); else { const d = 1 - Math.exp(-5 * u); write(t, p, q, (t < 0 ? 0 : 3) + 5 * d, 2.6 * d, 0.12 + 0.1 * Math.sin(u * 26) * Math.exp(-3 * u)); } }, build: () => { [...'CHOO!'].forEach((ch, i) => letter(k, ch, { ...gloss('#ffd23f', [(i - 2) * 4.1, 0.5 * Math.sin(i * 2.1), 0], { rot: [0, 0, 9 * Math.sin(i * 2.4)] }), scale: 1.05 })); } });
  // and what comes out of him: a gust that shoots out of his mouth, and drops
  const nose: V3 = [55, 6.7, 102.4], yaw = 1.82;
  k.mover('gust', { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = beat(t); if (c.finalT >= 0 || u < 0 || u > BLAST) { away(p, q); return; } const d = -26 * (1 - ease(u, 0, 0.12)) + 34 * Math.max(0, u - 0.6) / 0.3; p.set(nose[0] + d * Math.sin(yaw), nose[1], nose[2] + d * Math.cos(yaw)); q.setFromEuler(E.set(0.03, yaw, t * 9, 'YXZ')); }, build: () => { k.tube([[0, 0, 0], [0, 0, 8], [0, 0, 17], [0, 0, 26]], (u) => 0.7 + 4.6 * u, { mat: 'spray', sides: 11, step: 2.6 }); } });
  for (let i = 0; i < 5; i++) { const r = new Rng(40 + i), side = (i - 2) * 0.13; k.mover(`drops ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = beat(t) - (i % 3) * 0.07; if (c.finalT >= 0 || u < 0 || u > 0.95) { away(p, q); return; } const d = 40 * (1 - Math.exp(-3 * u)); p.set(nose[0] + d * 0.96, nose[1] + d * (0.16 + 0.05 * (i % 2)) - 13 * u * u, nose[2] - d * (0.2 + side)); q.setFromEuler(E.set(u * 2, i, u * 3)); }, build: () => { for (let j = 0; j < 5; j++) k.ball(r.range(0.2, 0.5), { ...gloss('#9adcf2', [r.range(-3, 3), r.range(-1.6, 1.6), r.range(-3, 3)]), seg: 8 }); k.ball(r.range(1.4, 2.2), { mat: 'steam', at: [0, 0, 0], seg: 9 }); } }); }
}

// ------------------------------------------------------------------------------------- the hole he makes in the hedge

/** A running dog from the front. y = 0 is the kitchen garden's side of the ground. */
const half: P2[] = [[2.6, -0.2], [2.9, 0.9], [3.6, 0.9], [3.4, -0.2], [9.4, -0.2], [9.2, 2.6], [7.4, 5.4], [8, 9.4], [7, 12.4], [9.6, 11.6], [11, 14.6], [9.8, 18], [6.2, 19.9], [2.6, 20.6]];
const DOG: P2[] = [...half.slice(4), ...half.slice(4).reverse().map(([x, y]): P2 => [-x, y])];
const wag = (o: P2[]): P2[] => { const i = o.findIndex(([x, y]) => x === 8 && y === 9.4); return [...o.slice(0, i), [8, 8.6], [11.4, 7.4], [13.4, 10.4], [12.4, 11], [11, 9.2], [8, 10.4], ...o.slice(i + 1)]; };

/** An eye clipped into the leaves, closed: he has seen nothing. */
function eyelid(k: TrackKit, at: V3): void { k.tube([[-2.3, 0.7, 0], [-1.3, -0.35, 0.25], [0, -0.7, 0.35], [1.3, -0.35, 0.25], [2.3, 0.7, 0]], 0.3, { ...flat('#ffe9b8', at), sides: 6, step: 1.2 }); }

/** The tall piece of hedge at the end of the lane, clipped in the shape of a cat, until the dog comes. */
/** `shut`: nobody comes through him, whatever happens. */
export function hedgeCat(k: TrackKit, shut = false): void {
  const w = HOLE.w / 2, y = 4, out: P2[] = [[-w, -6], [w, -6], [w, 21], [w - 2, 23], [w - 1, 32], [w - 10, 25.5], [-w + 10, 25.5], [-w + 1, 32], [-w + 2, 23], [-w, 21]], hole = wag(DOG), T = 7.4;
  k.group({ at: [HOLE.x, y, HEDGE_Z], rot: 180 }, () => { k.extrude(out, T, { mat: 'hedge', holes: [hole.map(([a, b]): P2 => [a, Math.max(0, b)])] }); k.deco(() => { // a rim that hides how square he is
    const rim: V3[] = [[-w + 0.6, -5], [-w + 0.3, 8], [-w + 0.6, 20.6], [-w + 2.2, 24], [-w + 2.4, 30.6], [-w + 9.6, 25.4], [0, 24.7], [w - 9.6, 25.4], [w - 2.4, 30.6], [w - 2.2, 24], [w - 0.6, 20.6], [w - 0.3, 8], [w - 0.6, -5]].map(([a, b]): V3 => [a, b, 0]), F = curve(rim.map((q) => ({ p: q, up: [0, 0, 1] as V3 })), { step: 2.4 }); k.add(leafy(sweep(F, (f) => Array.from({ length: 11 }, (_, i): [number, number] => { const a = (i / 10) * Math.PI * 2, e = 1 + 0.07 * Math.sin(f.s * 0.7 + (i % 10) * 1.9); return [Math.sin(a) * 1.9 * e, Math.cos(a) * 4.5 * e]; }), { smooth: true })), { mat: 'hedge' });
    // his face, on both sides
    for (const e of [-1, 1]) k.group({ rot: e < 0 ? 180 : 0 }, () => { for (const q of [-1, 1]) { eyelid(k, [q * 6.6, 22.6, 4.2]); for (const [a, b] of [[4, 0.4], [-7, -0.9]]) k.cyl(0.13, 8.4, { mat: 'wood', at: [q * 3.4, 21.6 + b * 0.5, 4.5], rot: [0, 0, -q * (90 - a)], sides: 5 }); } k.cone(1.25, 1.3, { ...flat('#ff9ab0', [0, 22.1, 4.7], { rot: [0, 0, 180] }), sides: 3, scale: [1, 1, 0.5] }); });
  }); });
  const panel = () => { k.extrude(hole.map(([a, b]): P2 => [a * 0.985, Math.max(0, b * 0.985)]), 1.2, { mat: 'hedge', surf: 'rough' }); };
  // lawn side: falls flat on its face like a drawbridge, a dog-shaped doormat down to the lawn
  k.mover('hedge falls', { motion: (_t, p, q, c) => { const u = shut ? 0 : clamp01((c.finalT - BURST) / 0.55); p.set(HOLE.x, y - 0.55 * u, HEDGE_Z - T / 2 + 0.62 - 0.3 * u); q.setFromEuler(E.set(99.6 * u * u * RAD, Math.PI, 0, 'YXZ')); }, build: panel });
  // lane side: sticks to his face until he shakes it off
  k.mover('hedge sticks', {
    motion: (t, p, q, c) => {
      const T0 = shut ? -1 : c.finalT; if (T0 < BURST - 0.12) { p.set(HOLE.x, 4, HEDGE_Z + T / 2 - 0.6); q.setFromEuler(E.set(0, Math.PI, 0)); return; }
      const free = SHED - 0.5, b = bones(t, Math.min(T0, free)), h = head(b); p.set(h.where[0], h.where[1] - 9, h.where[2] + 13).applyMatrix4(b.base); q.copy(b.turn).multiply(Q.setFromEuler(E.set(h.how[0] * RAD, 0, h.how[2] * RAD, 'YXZ')));
      if (T0 > free) { const s = Math.min(T0 - free, 1.55), y0 = p.y; p.x -= 17 * s; p.z += 9 * s; p.y = Math.max(0.5, y0 + 34 * s - 28 * s * s); q.multiply(Q.setFromEuler(E.set((s / 1.55) * -4.5 * Math.PI, 0, 0))); }
    }, build: panel, solid: false,
  });
  for (let i = 0; i < 9; i++) { const vx = k.rng.range(-9, 9), vz = k.rng.range(-30, -8), vy = k.rng.range(14, 30), y0 = k.rng.range(6, 20), r = k.rng.range(0.8, 1.7), x0 = k.rng.range(-7, 7), end = (vy + Math.sqrt(vy * vy + 112 * (y0 + 0.2))) / 56; k.mover(`leaves ${i}`, { solid: false, motion: (_t, p, q, c) => { const s = c.finalT - BURST; if (s < 0 || shut) { p.set(HOLE.x, GONE, HEDGE_Z); return; } const u = Math.min(s, end); p.set(HOLE.x + x0 + vx * u, y0 + vy * u - 28 * u * u, HEDGE_Z - 4 + vz * u); q.setFromEuler(E.set(u * 5, i, u * 3)); }, build: () => { k.ball(r, { mat: 'hedge', seg: 8, squash: 0.8 }); } }); }
}
