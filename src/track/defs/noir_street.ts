// Raining Cats, part 4: Main Street. The line in front of the club, the corner with the pictures, the taxi wash, the elevated railway, and the gate that decides where the race goes.
import { Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { ASH, COAL, gloss, INK, lamp, matte, PAD, PALE, SILVER, SLATE, SOOT, STEEL, TAXI, WHITE, wood } from './noir_look.ts';
import { beside, DOOR, GATE, gate, LANE, LINE, QUAY, RAD, STREET, type Step } from './noir_plan.ts';
import { barrier, bulbs, cliff, house, lampPost, row, shop, street, stream, taxi, taxiSign } from './noir_town.ts';

/** The middle of the first bend, and how high the roof over the cinema's door is. */
export const BEND: V3 = [176, 4, -86], MARQUEE = 10.6;
/** Where the taxis cross, and the nose between lane and quay where the gate is hinged. */
export const CROSS = -52, NOSE: [number, number] = [GATE[0] - 9, GATE[2] + 41];
const UP = new Vector3(0, 1, 0), REACH = 33.4; // length of the gate

/** What a board says on lap one, two and three. */
export type Reel = readonly [{ big: string; small: string }, { big: string; small: string }, { big: string; small: string }];
const REEL: Reel = [{ big: 'RAINING CATS', small: 'a film in three laps' }, { big: 'REEL TWO', small: 'please dry your seats' }, { big: 'LAST REEL', small: 'women, children and pianos first' }], SHOWING: Reel = [{ big: 'NOW SHOWING:  RAIN', small: 'in glorious grey' }, { big: 'RAIN II:  MORE RAIN', small: 'the critics are soaked' }, { big: 'TONIGHT:  THE FLOOD', small: 'you are in it' }];

/** `back` = the race comes the other way: the banner looks east, the boards of the cinema lean at its southern end, and there are no gate and no streams; `subs` = other words in the windows of some shops, which are lit then. */
export function mainStreet(k: TrackKit, o: { back?: boolean; reel?: Reel; showing?: Reel; subs?: Record<string, string> } = {}): void {
  const P = STREET.pts, south = STREET.part('south', 'gate');
  street(k, P, { w: 14 }); cliff(k, P, 1, 14); cliff(k, P, -1, 14); barrier(k, [DOOR[0] - 1, DOOR[2] - 14], [DOOR[0] - 1, DOOR[2] - 8.4], 3, 50); barrier(k, [DOOR[0] - 1, DOOR[2] + 8.4], [DOOR[0] - 1, DOOR[2] + 14], 3, 50);
  if (!o.back) { stream(k, STREET.part('line', 'gate'), 5.7, 1.9); stream(k, STREET.part('line', 'gate'), -5.7, 1.4); }
  row(k, STREET.part('line', 'corner'), 1, 14.4, { min: 40, max: 62 }); row(k, STREET.part('corner', 'south'), 1, 14.6, { every: 6, min: 46, max: 66 }); row(k, south, 1, 14.4, { min: 36, max: 60 });
  row(k, STREET.part('line', 'corner'), -1, 14.4, { min: 36, max: 48 }); row(k, south, -1, 14.4, { min: 36, max: 60 });
  // the line: chequered, under a banner of lights
  k.group({ at: [LINE[0], LINE[1], LINE[2]], rot: 90 }, () => { k.deco(() => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) k.box(1, 0.05, 1, { mat: (i + j) % 2 ? 'paint' : 'lamp', tint: (i + j) % 2 ? INK : PALE, at: [-7.5 + i, 0.09, -0.5 + j] }); for (const x of [-10.5, 10.5]) { k.cyl(0.4, 11, gloss(INK, [x, 0, 0], { sides: 8 })); k.ball(0.7, lamp('#fff8e6', [x, 11.4, 0], { seg: 8 })); } k.box(21, 3.4, 0.5, matte(INK, [0, 7.4, 0])); }); const reel = o.reel ?? REEL; k.board({ at: [0, 9.1, o.back ? 0.3 : -0.3], rot: o.back ? 0 : 180, size: [18.5, 2.9], words: (_t: number, c: MotionContext) => reel[c.finalT >= 0 ? 2 : Math.max(0, Math.min(1, c.leaderLap - 1))], fg: '#f5f1e4', bg: '#0c0d11', small: '#b9bdc7', glow: 0.35 }); bulbs(k, [[-10.4, 7.2, 0.4], [0, 7.2, 0.4], [10.4, 7.2, 0.4]], 1.3, TAXI); bulbs(k, [[-10.4, 11, 0.4], [0, 11, 0.4], [10.4, 11, 0.4]], 1.3, TAXI); });
  // shops along both pavements
  const front = (list: readonly [string, string, boolean?][], at: { at: V3; yaw: number }[], side: 1 | -1): void => list.forEach(([name, sub, dark], i) => { const q = at[i], other = o.subs?.[name]; if (q) shop(k, q.at, q.yaw - 90 * side, { name, sub: other ?? sub, dark: dark && !other, w: 15 }); });
  front([['UMBRELLAS', 'sold out', true], ['TRENCH & COAT', 'outfitters'], ['THE BIG NAP', 'naps by the hour'], ['SUNGLASSES', 'closing down', true]], beside(STREET.part('line', 'corner'), 13.8, 5, 2), 1);
  front([['ALIBIS', 'while u wait'], ['SHADOWS', 'new & used']], beside(STREET.part('line', 'corner'), -13.8, 5, 2), -1);
  front([['LOST PROPERTY', 'we lost it', true], ['MILK BAR', 'no questions'], ['FEDORA & SONS', 'hats'], ['PAWN SHOP', 'all four paws'], ['UMBRELLA REPAIRS', 'closed: rain', true]], beside(south, 13.8, 6, 12), 1);
  front([['DUMPLING NOIR', 'dim sum, dimly lit'], ['THE LONG BATH', 'cats: free']], beside(south, -13.8, 7, 15), -1);
  for (const [P2, side] of [[STREET.part('line', 'corner'), 1], [south, -1], [south, 1]] as const) for (const q of beside(P2, side * 9.6, 9, side > 0 ? 3 : 7)) if ((side > 0 || q.at[2] < 8) && !(o.back && side < 0 && q.at[0] < 206 && q.at[2] < -48)) lampPost(k, [q.at[0], q.at[1] - 0.1, q.at[2]], q.yaw - 90 * side);
  cinema(k, o.showing ?? SHOWING, o.back); wash(k, o.back ? 0.14 : undefined); elevated(k); if (!o.back) theGate(k);
}

/** The Bijou stands on the corner. Its canopy is the first short cut of the night: up the boards, over the taxi, along the bulbs. */
function cinema(k: TrackKit, now: Reel, back = false): void {
  const [x, y, z] = BEND, arc = (r: number, from: number, to: number, h: number): Step[] => Array.from({ length: 19 }, (_, i) => { const a = (from + ((to - from) * i) / 18) * RAD; return { p: [x + Math.sin(a) * r, h, z - Math.cos(a) * r], w: 5.2 }; });
  const canopy = arc(23, -12, 90, MARQUEE), edge = arc(28.4, -12, 90, MARQUEE);
  k.road(canopy, { mat: 'deck', side: 'paint', thick: 1.7, tint: 1 }); k.deco(() => { k.sweep(canopy.map((q) => ({ p: q.p })), [[-5.35, -1.7], [-5.35, 0]], { mat: 'paint', tint: INK }); }); bulbs(k, edge.map((q) => [q.p[0], q.p[1] - 0.2, q.p[2]]), 1.1, TAXI); bulbs(k, edge.map((q) => [q.p[0], q.p[1] - 1.7, q.p[2]]), 1.1, '#fff3d0');
  k.deco(() => { for (let i = 0; i < 8; i++) { const a = (-4 + i * 13) * RAD; k.box(12.5, 44, 12, { mat: i % 2 ? 'houseC' : 'ashlar', at: [x + Math.sin(a) * 15.4, y - 2, z - Math.cos(a) * 15.4], rot: 180 - a / RAD }); k.box(2.6, 4.4, 0.4, lamp('#fff3d8', [x + Math.sin(a) * 21.8, y, z - Math.cos(a) * 21.8], { rot: 180 - a / RAD })); } });
  const words = (_t: number, c: MotionContext): Reel[number] => now[c.finalT >= 0 ? 2 : Math.max(0, Math.min(1, c.leaderLap - 1))];
  for (const a of [12, 45, 78]) k.board({ at: [x + Math.sin(a * RAD) * 29, y + 5.75, z - Math.cos(a * RAD) * 29], rot: 180 - a, size: [13, 2.1], words, fg: INK, bg: '#f6f2e4', small: SOOT, glow: 0.5 });
  // the name, straight up into the rain
  k.group({ at: [x + 21, y + 13, z - 21], rot: 135 }, () => { k.deco(() => { k.box(4.4, 26, 1.4, matte(INK, [0, 0, 0])); k.box(4.9, 0.6, 1.8, gloss(STEEL, [0, 26, 0])); k.box(4.9, 0.6, 1.8, gloss(STEEL, [0, -0.5, 0])); }); 'BIJOU'.split('').forEach((c, i) => { for (const q of [1, -1]) k.sign({ at: [0, 23 - i * 5, q * 0.8], rot: q > 0 ? 0 : 180, size: [4, 4.6], text: c, font: 'display', fg: WHITE, glow: 1.4 }); }); for (const q of [-2.4, 2.4]) bulbs(k, [[q, 0, 0.7], [q, 13, 0.7], [q, 26, 0.7]], 1.5, '#fff3d0'); });
  // a taxi that has waited here since the silent days, and the boards somebody leant against it
  k.group(back ? { at: [201.4, y, -74.5], rot: 180 } : { at: [160, y, -111], rot: 90 }, () => { taxi(k); taxiSign(k, [0, 0, 0], 0, 'WAITING'); k.wedge(5.4, 3.68, 11, { mat: '', only: 'collision', at: [0, 0, -8.9] }); k.deco(() => { for (const q of [-2.1, -0.7, 0.7, 2.1]) k.box(1.3, 0.2, 11.5, wood(PALE, [q, 1.72, -8.9], { rot: [-18.5, 0, 0] })); }); }); const pad = back ? 1.2 : 0.35; k.boostPad([x + Math.sin(pad) * 25, MARQUEE, z - Math.cos(pad) * 25], back ? -159 : 90 - 20, { w: 5, l: 6, power: 1, ...PAD });
}

/** Out of the wash, over the street and into the dryer, which will not help: taxis, one after the other. When the last lap begins they are needed elsewhere. `beat` = when the first one comes. */
function wash(k: TrackKit, beat = 1.878): void {
  const [x, y] = [212, 3.9], every = 5.2, speed = 17, from = 27; for (const q of [-1, 1]) k.group({ at: [x + q * 14.2, y, CROSS], rot: -90 * q }, () => {
    k.deco(() => { k.box(17, 13, 1.6, { mat: 'ashlar', at: [0, 0, -0.5] }); k.box(9.4, 7, 0.4, matte('#07080a', [0, 0, 0.35])); for (let i = 0; i < 13; i++) k.box(0.62, 6.6, 0.12, gloss(i % 2 ? SLATE : STEEL, [-4.4 + i * 0.735, 0.35, 0.65])); k.box(18, 0.8, 2.4, matte(STEEL, [0, 13, -0.2])); });
    k.sign({ at: [0, 9.6, 0.5], size: [15, 3], text: q < 0 ? 'TAXI WASH' : 'DRYER', font: 'display', fg: TAXI, glow: 1.2 }); k.sign({ at: [0, 7.7, 0.62], size: [10, 1], text: q < 0 ? 'free while it pours' : 'out of order', font: 'hand', fg: PALE });
  });
  for (let i = 0; i < 2; i++) k.mover(`washed${i}`, { avoid: 3.4, hazard: { kind: 'spin', radius: 2.5, offset: [0, 1.4, 2], when: () => true }, motion: (t, p, r, c) => { const u = t + (i + beat) * every, n = u % (every * 2), begun = t - n, at = n * speed - from; if (at > from || (c.finalT >= 0 && begun > t - c.finalT)) p.set(0, -9000, 0); else p.set(x + at, y, CROSS + Math.sin(at * 0.2) * 0.4); r.setFromAxisAngle(UP, 90 * RAD); }, build: () => { taxi(k); taxiSign(k, [0, 0, 0]); } });
  k.deco(() => { for (let i = -4; i <= 4; i++) k.box(1.1, 0.05, 9, lamp('#c9ced8', [x + i * 1.8, y + 0.06, CROSS])); }); S.trafficLight(k, [x - 12.4, y, CROSS - 5.5], { scale: 0.42, rot: 180, color: INK }); S.trafficLight(k, [x + 10.2, y, CROSS + 7.5], { scale: 0.42, rot: 0, color: INK });
}

/** The elevated railway crosses over Main Street; the train is always late, so there is always one. */
function elevated(k: TrackKit): void {
  const z = -14, y = 17.5, x0 = 150, x1 = 268; k.deco(() => {
    for (const q of [-3.4, 3.4]) k.box(x1 - x0, 1.6, 0.8, matte(SOOT, [(x0 + x1) / 2, y - 2, z + q])); k.box(x1 - x0, 0.5, 8.4, matte(COAL, [(x0 + x1) / 2, y - 0.5, z])); for (const q of [-1.6, 1.6]) k.box(x1 - x0, 0.3, 0.3, gloss(PALE, [(x0 + x1) / 2, y, z + q])); for (let x = x0; x <= x1; x += 6) for (const q of [-3.4, 3.4]) k.box(0.35, 2.2, 0.35, matte(INK, [x, y - 3.1, z + q]));
    for (const x of [205.2, 230.4]) { for (const q of [-3.4, 3.4]) k.box(1, y, 1, matte(SOOT, [x, 0, z + q])); for (const [a, b] of [[1, 9], [9, 16]] as const) for (const q of [-1, 1]) k.box(0.3, Math.hypot(6.8, b - a), 0.3, matte(INK, [x, a, z - q * 3.4], { rot: [q * Math.atan2(6.8, b - a) / RAD, 0, 0] })); }
  });
  const train = (t: number): number => ((t * 26 + 40) % 210) - 60; for (let i = 0; i < 4; i++) k.mover(`el${i}`, { solid: false, motion: (t, p, r) => { p.set(x0 - 30 + train(t) - i * 14.6 + 20, y + 0.3, z); r.setFromAxisAngle(UP, 90 * RAD); if (p.x < x0 - 6 || p.x > x1 + 6) p.y = -9000; }, build: () => { k.box(5, 4.6, 14, gloss('#3b3f49', [0, 0.8, 0], { round: 0.5 })); k.box(4.4, 0.6, 13.4, matte(INK, [0, 5.3, 0])); for (const q of [-1, 1]) for (let j = 0; j < 6; j++) k.box(0.15, 1.7, 1.5, lamp('#fff1cf', [q * 2.5, 2.8, -5.5 + j * 2.2])); if (!i) k.ball(0.6, lamp(WHITE, [0, 3, 7.1], { seg: 8 })); } });
}

/** One leaf of iron bars, hinged at the nose between lane and quay like the tongue of a railway switch. Shut, it leads everybody round into the lane; then the water leans on it. */
function theGate(k: TrackKit): void {
  const [nx, nz] = NOSE, y = GATE[1], shutAt = Math.atan2(18, -28), openAt = Math.atan2(0, -1), n = 14;
  k.mover('gate', { motion: (t, p, r, c) => { const g = gate(t, c); p.set(nx, y - 0.15, nz); r.setFromAxisAngle(UP, shutAt + (openAt - shutAt) * g); }, build: () => {
    k.blocker(1, 15, REACH, { at: [0, 0, REACH / 2] }); k.deco(() => { for (const [h, t] of [[0.4, 0.8], [5.5, 0.5], [10.4, 0.8]] as const) k.box(0.7, t, REACH, gloss(INK, [0, h, REACH / 2])); for (let i = 0; i <= n; i++) { const z = 0.5 + (i * (REACH - 1)) / n; k.box(0.4, 11, 0.4, gloss(i % 7 ? SOOT : INK, [0, 0, z])); k.cone(0.35, 1.2, gloss(ASH, [0, 11, z], { sides: 4 })); } k.box(0.5, 13, 0.5, gloss(INK, [0, 0, REACH - 0.4])); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.12, 3.1, 5.6, matte(i % 2 ? INK : TAXI, [q * 0.42, 6.2, 5 + i * 7.6])); });
    // what one reads from the street while it is shut: this way round; and from the quay, never
    for (let i = 0; i < 4; i++) k.sign({ at: [0.52, 7.75, 5 + i * 7.6], rot: 90, size: [5.2, 2.8], icon: 'chevrons', fg: i % 2 ? TAXI : INK, glow: i % 2 ? 0.8 : 0 }); k.sign({ at: [0.52, 3.4, REACH / 2], rot: 90, size: [22, 2.6], text: 'QUAY SHUT: TOO DRY TO SWIM', font: 'display', fg: PALE, bg: INK, border: PALE });
    // and the other side, which nobody sees before the last lap
    for (let i = 0; i < 4; i++) k.sign({ at: [-0.52, 7.75, 5 + i * 7.6], rot: [0, -90, 180], size: [5.2, 2.8], icon: 'chevrons', fg: i % 2 ? TAXI : INK, glow: i % 2 ? 0.8 : 0 }); k.sign({ at: [-0.52, 3.4, REACH / 2], rot: -90, size: [22, 2.6], text: 'LANE SHUT: FULL. TAKE A TAXI', font: 'display', fg: PALE, bg: INK, border: PALE });
  } });
  k.deco(() => { k.cyl(1.7, 15, { mat: 'ashlar', at: [nx, y - 1, nz], sides: 10 }); k.ball(1.7, gloss(ASH, [nx, y + 14, nz], { seg: 10 })); }); k.blocker(3, 40, 3, { at: [nx, y - 4, nz] });
  // the gatehouse on the inside of the corner, where the leaf comes to rest
  k.box(5.4, 9, 8, { mat: 'ashlar', at: [GATE[0] - 11.8, y - 2, GATE[2] + 5.4], surf: 'slick' }); k.blocker(5.4, 40, 8, { at: [GATE[0] - 11.8, y, GATE[2] + 5.4] }); k.deco(() => { k.box(6.2, 0.7, 9, matte(SLATE, [GATE[0] - 11.8, y + 7, GATE[2] + 5.4])); });
  // the harbour master keeps count
  const tide = [{ big: '2', small: 'laps to high tide' }, { big: '1', small: 'lap to high tide' }, { big: 'NOW', small: 'told you' }] as const; k.board({ at: [GATE[0] - 11.8, y + 3.7, GATE[2] + 1.3], rot: 180, size: [5, 3.8], words: (_t: number, c: MotionContext) => tide[c.finalT >= 0 ? 2 : Math.max(0, Math.min(1, c.leaderLap - 1))], fg: '#f5f1e4', bg: '#0c0d11', small: '#c3c7d0', glow: 0.4 });
}

/** The ground where the ways part, the quay behind the gate, and the walls that keep it all together. */
export function quay(k: TrackKit): void {
  const Q = QUAY.part('quay', 'edge'), [gx, gy, gz] = GATE; k.box(28, 1.6, 53, { mat: 'paving', at: [gx, gy - 1.6, gz + 18.5], id: 0.2, world: true }); street(k, QUAY.pts, { w: 9.6, paint: false }); k.road(QUAY.pts.slice(14).map((q) => ({ p: [q.p[0], q.p[1] + 0.05, q.p[2]], w: 8 })), { mat: 'street', thick: 0, solid: false, step: 1.5 });
  cliff(k, QUAY.pts, 1, 14); cliff(k, Q, -1, 9.7); const L = LANE.part('mouth', 'low'), a = beside(L, 14.2)[13], b = beside(Q, -9.7)[1]; barrier(k, NOSE, [a.at[0], a.at[2]], -14, 40, 1.6); barrier(k, NOSE, [b.at[0], b.at[2]], -14, 40, 1.6);
  row(k, QUAY.pts, 1, 14.4, { every: 8, min: 30, max: 44 }); house(k, [NOSE[0] - 6, -12, NOSE[1] + 9], 60, { w: 13, h: 30, d: 9, mat: 'ashlar', crown: 1 });
  for (const q of beside(Q, 9, 5, 1)) { S.bollard(k, q.at, { scale: 0.5, color: SOOT }); } for (const q of beside(QUAY.part('quay', 'edge'), 12, 7, 3)) lampPost(k, q.at, q.yaw - 90);
  k.deco(() => { const e = QUAY.at('edge'); k.group({ at: e, rot: -45 }, () => { k.box(19, 0.5, 1.1, wood(SILVER, [0, -0.4, 0])); for (let i = 0; i < 8; i++) k.box(2.4, 0.06, 1.1, matte(i % 2 ? INK : TAXI, [-8.4 + i * 2.4, 0.11, 0])); }); });
}
