// Who is still up in the night of Silver Lining, and what they have left lying about: boxes and kibble, things to knock over, signs, sounds, cameras, the flight before the start, the nets, and what the great snore pulls along.
import type { BoardWords, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import { rotQuat } from '../kit.ts';
import { YARD } from './cloud_castle.ts';
import { kinds, luggage } from './cloud_life.ts';
import { C, flat, shine } from './cloud_look.ts';
import { pilot } from './cloud_planes.ts';
import * as P from './cloud_plan.ts';
import * as B from './cloud_back_plan.ts';
import { cushion } from './cloud_back_road.ts';

const { DECK, HALL, FARM } = P, Y = P.COURT.y, hall = B.turned(P.BANK), leaf = B.turned(P.CROWN), start = B.turned(P.COURT);
/** Lettering that lies on the ground and is read by whoever runs towards `yaw`. */
const lying = (yaw: number): V3 => [-90, yaw + 180, 0];
/** ... and that stands beside the road and looks at whoever comes. */
const facing = (yaw: number, turn = 0): number => yaw + 180 + turn;

/** Nets nobody sees, as on the front, moved to where one falls when everything goes the other way. The air above the farm belongs to the draught: there they lie low. */
function nets(k: TrackKit): void {
  const net = (x0: number, x1: number, z0: number, z1: number, y: number): void => { k.blocker(x1 - x0, 1, z1 - z0, { at: [(x0 + x1) / 2, y - 1, (z0 + z1) / 2], surf: 'kill' }); };
  net(-150, 62, -120, 34, 80); net(0, 350, -90, 40, 46); net(236, 370, 40, 82, 44); net(-190, 66, 34, 290, 62); net(30, 156, 150, 300, 54); net(62, 236, 40, 150, 12); net(236, 370, 82, 140, 18); net(236, 370, 140, 178, 1); net(300, 380, 178, 330, 1);
}

/** Nothing lies on the tail: when she takes it with her it would hang in the air. */
function goodies(k: TrackKit, vine: F.Pipe, way: (s: number) => number): void {
  const row = (s: P.Spot, f: number, count: number, gap?: number, side = 0): void => { k.items(P.at(s, f, side, s.y + 0.1), s.yaw, { count, ...(gap ? { gap } : {}) }); };
  row(B.turned(P.ALLEY[7]), 0, 5); row(leaf, -22, 4); row(B.turned(P.POT), -14, 5); row(hall, -14, 5); row(B.MAIL, -9, 4, 2.6);
  const on = (s: P.Spot, f: number, side = 0, up = 0): V3 => P.at(s, f, side, s.y + up);
  k.kibble([on(start, -14, -4, 0.3), on(start, 2, 4, 0.3)], 5); k.kibble([5, 4, 3].map((i) => P.p3(P.HOME[Math.min(i, P.HOME.length - 1)])), 6); k.kibble([14, 12, 10].map((i) => P.p3(P.ALLEY[i])), 4); k.kibble([4, 3, 2].map((i) => P.p3(P.ALLEY[i])), 4);
  k.kibble([B.ROPE[2], B.ROPE[3]].map(([x, y, z]): V3 => [x, y + 0.9, z]), 7);
  const gap = (a: V3, b: V3, h: number): void => { k.kibble([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2], b], 4); };
  const wing = (i: number, f: number): V3 => on(B.turned(P.WINGS[i].c), f), drift = (i: number, f: number): V3 => on(B.turned(P.DRIFT[i].c), f);
  gap(wing(2, 20), wing(1, -18), 4.4); gap(wing(1, 20), wing(0, -18), 4.4); gap(wing(0, 20), drift(1, -14), 4.4); gap(drift(1, 17), drift(0, -14), 4.4); gap(drift(0, 17), on(leaf, -38), 4.4);
  for (let i = 0; i < 7; i++) { const s = vine.length - 40 - i * 26; if (s > 30) { const d = way(s) + 12 * Math.sin(i * 1.3); k.kibble([vine.at(s, d, 0.9).at, vine.at(s + 1, d, 0.9).at], 1, 0); } }
  const bow = B.MOONBOW; k.kibble([12, 15, 18].map((i): V3 => P.at(bow[i], 0, -3)), 5); k.kibble([24, 27, 30].map((i): V3 => P.at(bow[i], 0, 3)), 5);
  k.kibble([on(B.LIP, 3, 0, 3.5), P.at(B.LIP, 14, 0, 73), P.at(B.LIP, 26, 3, 89)], 6); k.kibble([on(B.NOSE, 3, 0, 3.5), P.at(B.NOSE, 14, 0, 104), P.at(B.NOSE, 28, 0, 117)], 6); k.kibble(B.RETURNS.along.slice(1, 4), 14);
}

function breakables(k: TrackKit): void {
  kinds(k);
  for (const [f, s] of [[-20, 5.2], [-17, 5.4], [-15, -5.3], [-2, 5.4], [1, 5.2], [18, -5.4], [20, -5.3], [10, -5.3]] as const) k.knock('parcel', P.at(B.MAIL, f, s), { scale: k.rng.range(0.8, 1.15) });
  for (const [f, s] of [[29, 9.4], [37.4, 9.6], [38.6, -9.4], [41.6, 9.8], [50.6, 9.6], [51.6, -9.6], [29.4, -9.8]] as const) k.knock('piggy', P.at(P.BANK, f, s), { rot: hall.yaw + 180 });
  for (const [f, s] of [[30, 7.4], [31.6, 7.8], [30.8, -7.6], [20, 7.8]] as const) k.knock('milkcan', P.at(P.POT, f, s, FARM)); for (const [i, s] of [[2, 7.6], [4, -7.4], [6, 7.8], [8, -7.6], [10, 7]] as const) k.knock('suitcase', P.at(B.LOST[i], 0, s, B.LOST[i].y - 0.2));
  for (const [x, z] of [[8, 10.8], [21, 10.8], [34, 10.8], [15, -10.8], [28, -10.8], [-14, -10.8]] as const) k.knock('flowerpot', [x, Y, z]);
}

const NIGHTS: BoardWords[] = [{ big: 'NOW SNORING: LIFE 1', small: 'six lives left. do not wake any of them' }, { big: 'NOW SNORING: LIFE 2', small: 'quiet, please. this includes the finish line' }, { big: 'SHE IS TURNING OVER', small: 'hold on to something. or do not' }];
const snoring = (_t: number, c: MotionContext): BoardWords => NIGHTS[Math.min(2, Math.max(0, c.leaderLap - 1))];

function signs(k: TrackKit): void {
  /** A board on two legs beside the way, `turn` = towards the road. */
  const post = (s: P.Spot, f: number, side: number, text: string, turn: number, size: [number, number] = [6.6, 2.8], fg = C.ink, bg = C.paper): void => { const q = P.from(s, f, side); for (const d of [-1, 1]) k.cyl(0.16, 3, flat(C.wood, P.at(q, 0, d * size[0] * 0.32), { sides: 6, solid: false })); k.sign({ at: [q.x, q.y + 3.6, q.z], rot: facing(s.yaw, turn), size, fg, bg, border: C.violet, shape: 'round', text, font: 'hand' }); };
  k.box(17, 6.4, 0.5, flat(C.navy, [-20, Y + 3.4, YARD.z0 - 0.7], { solid: false })); k.board({ at: [-20, Y + 6.6, YARD.z0 - 0.38], size: [16.2, 5.6], words: snoring, fg: C.sun, bg: C.navy, small: C.white, glow: 0.4 });
  k.sign({ at: [27, Y + 0.36, 0], rot: lying(270), size: [8, 10], fg: C.white, text: '27', font: 'display' }); // the runway of the front was 09, and this is its other end
  for (let i = 0; i < P.STAIRS.n; i++) { const q = P.from(P.FOOT, i * P.STAIRS.run + 8, 0, P.FOOT.y + (i + 1) * P.STAIRS.rise); k.sign({ at: [q.x, q.y + 0.1, q.z], rot: lying(q.yaw + 180), size: [11, 5.4], fg: C.violet, text: ['SHH', 'TOE', 'TIP'][i], font: 'display' }); }
  post(start, 17, 12, 'PLEASE DO NOT STEP\nON THE TAIL\n(MIND THE FLUFF)', -14, [6.6, 3.2]);
  post(B.turned(P.ALLEY[13]), 0, 11.4, 'NO DRUMS\nAFTER NINE', -16); post(B.turned(P.WINGS[0].c), 14, 9.4, 'ROPE WALKERS\nTHIS SIDE', -10, [6, 2.4]);
  post(leaf, -20, 10.4, 'FAST WAY DOWN.\nCLAWS OUT', -20); post(B.turned(P.POT), -30, -9.4, 'RETURN TO SENDER:\nRIGHT, THEN UP', 14, [7.4, 2.8], C.red);
  k.sign({ at: P.at(P.from(P.BANK, HALL.back + 1.6), 0, 0, P.BANK.y + 14.6), rot: facing(hall.yaw), size: [16, 2.8], fg: C.sun, bg: C.navy, border: C.gold, text: 'NIGHT DEPOSITS', font: 'display', glow: 0.5 });
  post(hall, 23, 10.6, 'ELEVATOR: WAIT FOR\nTHE NEXT SNORE', -16, [7.4, 2.8]); post(hall, 26, -10.6, 'BREATHES IN: STAY.\nBREATHES OUT: GO', 16, [7.4, 2.8]);
  for (const z of [-12.6, 12.6]) { k.cyl(0.2, 3.6, flat(C.wood, [54, Y, z], { sides: 6 })); k.sign({ at: [54.3, Y + 4, z], rot: 90, size: [6.8, 2.8], fg: C.violet, bg: C.paper, border: C.violet, shape: 'round', text: z < 0 ? 'HOME.\nSHOES OFF, PLEASE' : 'ARRIVALS:\nSOME OF YOU', font: 'hand' }); }
}

/** Somebody has come for the piggy banks and has not reckoned with a race. */
function burglar(k: TrackKit): void {
  const q = P.from(hall, -34, 10.6); k.star('burglar', pilot('void', C.red, 'scarf'), { at: [q.x, q.y, q.z], rot: facing(hall.yaw, -50), act: 'stand', mood: 'panic', scale: 1.8 });
  k.group({ at: P.at(hall, -31.4, 11.4, hall.y), rot: hall.yaw }, () => { k.ball(1.5, { mat: 'canopy', tint: C.cream, at: [0, 1.2, 0], scale: [1, 0.95, 1], solid: false, seg: 14 }); k.cone(0.8, 1.1, { mat: 'canopy', tint: C.cream, at: [0, 2.2, 0], solid: false, sides: 10 }); k.sign({ at: [0, 1.4, -1.52], rot: 180, size: [1.7, 1.2], fg: C.ink, icon: 'fish' }); });
  k.sign({ at: P.at(hall, -34, 10.8, hall.y + 6.4), rot: facing(hall.yaw, -14), size: [6.4, 2.2], fg: C.ink, bg: C.paper, border: C.ink, shape: 'round', text: 'I WORK HERE.\nHONESTLY', font: 'hand' });
}

function crowd(k: TrackKit): void {
  const sit = (at: V3, to: V3, pose?: 'sit' | 'loaf' | 'sleep' | 'wave'): void => { k.spectator(at, Math.atan2(to[0] - at[0], to[2] - at[2]) * 180 / Math.PI, pose ? { pose } : {}); };
  ([[-34, 'sleep'], [-21, 'sit'], [-7, 'loaf'], [9, 'wave'], [25, 'sit'], [40, 'sleep']] as const).forEach(([x, pose]) => sit([x + 2, Y, 16.8], [x + 6, Y, 0], pose)); for (const x of [6, 34]) sit([x, Y, -13.4], [x + 5, Y, 0], x > 20 ? 'loaf' : 'sit');
  for (const [f, s, pose] of [[-2, 12.6, 'loaf'], [5, -12.8, 'sleep'], [15, 12.6, 'wave']] as const) sit(P.at(hall, f, s), P.at(hall, f - 6, 0), pose); for (const [f, s, pose] of [[24, 7.6, 'sleep'], [18, -7.8, 'sit'], [33, 7.4, 'loaf']] as const) sit(P.at(P.POT, f, s, FARM), P.at(P.POT, f + 5, 0, FARM), pose);
  sit([228, FARM, 204], [217, FARM, 210], 'wave'); sit(P.at(leaf, -34, -7), P.at(leaf, -40, 0), 'loaf');
}

function senses(k: TrackKit): void {
  type When = (t: number, c: MotionContext) => boolean; const hear = (sfx: string, at: V3, size: V3, rot = 0, when?: When): void => { k.zone('trigger', at, size, { name: `sfx:${sfx}`, rot, ...(when ? { when } : {}) }); };
  const last: When = (_t, c) => c.finalT >= 0, once: When = (_t, c) => c.leaderLap === 1;
  hear('monsterYawn', [-12, Y + 5, 0], [5, 14, 30], 0, once); hear('monsterYawn', [-12, Y + 5, 0], [5, 14, 30], 0, last);
  hear('thunder', P.at(P.ALLEY[13], 0, 0, P.ALLEY[13].y + 5), [26, 14, 5], P.ALLEY[13].yaw); hear('thunder', P.at(P.ALLEY[4], 0, 0, P.ALLEY[4].y + 5), [26, 14, 5], P.ALLEY[4].yaw); hear('flyby', P.at(P.WINGS[1].c, -8, 0, P.WINGS[1].c.y + 4), [20, 12, 4], P.WINGS[1].c.yaw);
  hear('creak', P.at(leaf, -20, 0, leaf.y + 4), [18, 10, 4], leaf.yaw); hear('bell', P.at(P.BANK, HALL.back - 1, 0, P.BANK.y + 5), [28, 12, 4], P.BANK.yaw); hear('whoosh', P.at(B.LIP, 5, 0, P.BANK.y + 8), [30, 18, 4], B.LIP.yaw); hear('whoosh', P.at(B.NOSE, 5, 0, B.MAIL.y + 8), [30, 18, 4], B.NOSE.yaw); hear('whoosh', [B.SILK.x, FARM + 7, B.SILK.z], [18, 8, 18]);
  k.zone('reverb', P.at(P.BANK, (HALL.front + HALL.back) / 2, 0, P.BANK.y + 6), [HALL.half * 2, 13, HALL.back - HALL.front], { rot: P.BANK.yaw, power: 0.7, name: 'bank' });
  // while she carries one, there is more to see: the cat as big as a castle, the moon, and how far down it is
  k.zone('camera', [92, Y - 4, 4], [66, 56, 60], { cam: { dist: 1.22, height: 1.1, fov: 1.06 } }); k.zone('camera', P.at(B.LIP, 20, 2, 84), [50, 44, 34], { rot: B.LIP.yaw, cam: { dist: 1.2, height: 1.08, fov: 1.05 } }); k.zone('camera', [268, 62, 124], [70, 70, 110], { cam: { dist: 1.24, height: 1.1, fov: 1.06 } });
}

/** What the great snore has pulled out of beds and barns. It sails along beside whoever sails with it. */
function flotsam(k: TrackKit): void {
  const f = G.curve(B.SNORE.along.map((p) => ({ p })), { step: 4 }), L = f[f.length - 1].s, tour = 26;
  const things: [side: number, up: number, build: () => void][] = [
    [-15, 3, () => { k.box(2.4, 1.9, 3.8, { mat: 'flat', tint: C.white, round: 0.7, solid: false }); for (const [x, y, z, r] of [[1.1, 1.2, 0.6, 0.7], [-1.1, 0.9, -0.8, 0.8], [0.3, 1.8, -0.4, 0.8]] as const) k.ball(r, flat('#4a4468', [x, y, z], { scale: [0.5, 0.5, 0.9], solid: false, seg: 9 })); k.ball(1.05, flat(C.white, [0, 2, 2.6], { scale: [0.9, 0.9, 1.15], solid: false, seg: 12 })); k.ball(0.66, flat('#ffb3c4', [0, 1.7, 3.6], { scale: [1.1, 0.75, 0.6], solid: false, seg: 10 })); for (const q of [-1, 1]) { k.cone(0.24, 0.6, flat(C.cream, [q * 0.6, 2.8, 2.5], { rot: [0, 0, q * -24], solid: false, sides: 6 })); k.box(0.62, 0.1, 0.1, flat(C.ink, [q * 0.5, 2.25, 3.55], { solid: false })); for (const z of [-1.3, 1.3]) k.cyl(0.26, 1.5, flat(C.white, [q * 0.8, -1.3, z], { sides: 7, solid: false })); } k.ball(0.5, flat('#ffb3c4', [0, -0.1, -0.7], { solid: false, seg: 8 })); k.sign({ at: [0, 0.2, 2.75], rot: [16, 0, 0], size: [1.7, 0.8], fg: C.red, bg: C.paper, text: 'SOLD', font: 'hand' }); }],
    [14, 6, () => { cushion(k, 3, C.pink, false); }], [-13, 9, () => k.box(2.4, 2, 2.2, { mat: 'kraft', solid: false })], [16, -2, () => k.box(1.8, 1.6, 2.6, { mat: 'kraft', solid: false })], [12, 12, () => { cushion(k, 2.6, C.cream, false); }],
  ];
  things.forEach(([side, up, build], i) => k.mover(`flotsam ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => {
    const x = c.finalT - B.ROLL.snore - i * 1.7; if (x < 0) { p.set(0, -900, 0); q.identity(); return; }
    const s = ((x / tour) % 1) * L, j = Math.min(f.length - 2, Math.floor(s / 4)), a = f[j], b = f[j + 1], u = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s))), yaw = Math.atan2(a.tan.x, a.tan.z), w = side + 2.5 * Math.sin(t * 0.7 + i * 2);
    p.set(a.pos.x + (b.pos.x - a.pos.x) * u + Math.cos(yaw) * w, a.pos.y + (b.pos.y - a.pos.y) * u + up + 1.6 * Math.sin(t * 0.9 + i), a.pos.z + (b.pos.z - a.pos.z) * u - Math.sin(yaw) * w); rotQuat([18 * Math.sin(t * 0.6 + i), yaw * 180 / Math.PI + 30 * Math.sin(t * 0.4 + i * 3), 16 * Math.sin(t * 0.8 + i * 2)], q);
  }, build }));
}

/** On the last lap nobody needs the moonbow any more: a bank of fog rolls onto the foot of it and brings its own sign. */
function fog(k: TrackKit): void {
  const q = B.turned(P.POT), g = P.from(q, 14), a = g.yaw * Math.PI / 180;
  k.mover('fog', { motion: (_t, p, r, c) => { const u = F.ease(B.ROLL.snore - 1, B.ROLL.ready + 1, c.finalT), w = 34 * (1 - u); p.set(g.x + Math.cos(a) * w, u > 0 ? g.y - 0.3 : -900, g.z - Math.sin(a) * w); r.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, a); }, build: () => {
    for (const [x, y, z, r] of [[0, 1, 1, 4.6], [-5.4, 0.6, 0.6, 3.9], [5.4, 0.7, 0.8, 4], [-9.8, 0, 1.4, 3], [9.8, 0, 1.2, 3.1], [2.6, 4, 1.6, 3], [-3, 3.8, 1.4, 2.8]] as const) k.ball(r, { mat: 'cloud', at: [x, y, z], seg: 18 });
    for (const x of [-3.6, 3.6]) k.cyl(0.2, 4.8, flat(C.wood, [x, 0, -4.4], { sides: 6, solid: false })); k.sign({ at: [0, 5.6, -4.5], rot: 180, size: [10, 4.2], fg: C.red, bg: C.paper, border: C.red, text: 'BOW CLOSED.\nTAKE THE SNORE', font: 'hand' }); k.sign({ at: [0, 2.3, -4.5], rot: 180, size: [2.4, 2.4], fg: C.red, icon: 'arrowR' });
  } });
}

export function life(k: TrackKit, vine: F.Pipe, way: (s: number) => number): void {
  nets(k); goodies(k, vine, way); breakables(k); luggage(k, B.LOST); signs(k); burglar(k); crowd(k); senses(k); flotsam(k); fog(k);
  k.flyover( // up from the farm on the breath; past the post towards the one who breathes; round her face and down to the start
    { from: [196, 30, 186], to: [252, 104, 150], lookFrom: [272, 40, 150], lookTo: [226, 98, 20], dur: 3.8 }, { from: [196, 120, 74], to: [92, 134, 46], lookFrom: [140, 98, 4], lookTo: [24, 140, -40], dur: 3.8 }, { from: [62, 146, 30], to: [47, 128, 1.5], lookFrom: [24, 146, -47], lookTo: [-14, 121, 0], dur: 3.4 });
}
