// THE SHOW MUST GO WRONG, part 5: popcorn alley after closing time, what is under the seats when nobody sits on them, lanterns, noises, the limelight, the flyover.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { CABINET, floorPrints, GUN, HAY_Z, LIFT, NIGHT_DOORS, NIGHT_GAPS, ORGAN, roadPrints, yardPrints } from './circus_back_plan.ts';
import { eyes, prints } from './circus_back_show.ts';
import { balloon, outskirts, popcornAlley, rides } from './circus_fair.ts';
import { under, underSeats } from './circus_life.ts';
import { HAT2, HOME, HOOP, INK, KICK1, KICK2, LANE_Z, LINE_Z, P, PINK, PLUM, RAD, RED, RING1, STAGE, TEAL, TURN, WHITE, Y } from './circus_plan.ts';
import { audience } from './circus_tent.ts';

const UP = new Vector3(0, 1, 0), side = new Quaternion();

/** The same fair, shut. The rides go on by themselves. */
export function fair(k: TrackKit): void {
  const one = { big: '1204 WENT IN', small: '1203 came out' }, two = { big: '1204 WENT IN', small: 'who is driving?' };
  popcornAlley(k, { arch: ['NOBODY LEAVES', 'YOU CAME BACK'], stalls: ['POPCORN', 'STICK', 'CAT GLOSS', 'NO PILLOWS', 'STICKS (STILL)', 'POP GOES IT', 'HUGS (COLD)', 'FORTUNES: "RUN"'], fools: false, plate: 'SEATS ?', board: (t) => (t % 12 < 9 ? one : two) });
  rides(k, false); balloon(k); outskirts(k, [[-52, 'MISSING: ONE THEREMIN PLAYER', 228.6], [-33.6, 'HAVE YOU SEEN YOURSELF?', 225.8]], NIGHT_DOORS);
  for (const [x, y, z, r, s] of [[14, 3.4, 119, 200, 1.6], [15.6, 3.2, 117.2, 210, 1.2], [-15.4, 4.6, 157, 90, 1.5], [-15.2, 4.8, 135, 90, 1.2], [27.6, 4.6, 184, -90, 1.4], [-29, 8, 172, 80, 2.2], [-40, 2, 262, 170, 2.4], [-74, 1.8, 268, 160, 1.8], [34, 2, 236, -110, 2], [-128, 2, 244, 120, 2.4], [8, 1.6, 262, 190, 1.4]] as const) eyes(k, [x, y, z], r, s);
  // lanterns: lit, out, lit again
  for (const [x, z] of [[0, 172], [0, 138], [-30, 240], [-88, 232]] as const) for (const look of ['', 'found']) k.light([x, 11, z], '#ffc870', { radius: 34, intensity: look ? 1.3 : 1.1, look });
  audience(k, { gaps: NIGHT_GAPS, away: 0.965 });
}

/** The lamps of the show are off. What is left is a floor that glows a little, tails (whose?), eyes, a sheet, and good advice. */
export function dark(k: TrackKit): void {
  underSeats(k, { pads: [], signs: [[512, 9, 'DO NOT\nLOOK UP', 9], [478, 9, 'you looked up', 9], [404, 9, 'BEHIND YOU', 10], [378, 9, 'no. the other\nbehind', 9], [300, 9, 'IT WAS\nTHE LAUNDRY', 10], [196, 9, 'NEARLY OUT', 10], [168, 9, 'nearly', 6], [84, 9, 'YOU MAY SCREAM NOW', 11]] });
  for (let i = 0; i < 26; i++) { const s = 500 - i * 17, e = i % 3 ? 1 : -1, q = under(s, e * 9.4, 0.8 + ((i * 7) % 5) * 0.9); if (s < 70) break; eyes(k, q.at, q.way + 180 - e * 50, 1 + ((i * 3) % 4) * 0.35, (['#ffe45a', '#9fffb0', '#ff8a6a'] as Hex[])[i % 3]); }
  // paws that come out of the hay on both sides, wave, and go in again. They want to be stroked
  for (const [i, s] of [452, 418, 266, 236, 128].entries()) for (const e of i % 2 ? [1, -1] : [1]) { const q = under(s - (e < 0 ? 5 : 0), e * 9.6), yaw = (q.out + (e > 0 ? 180 : 0)) * RAD, dir = new Vector3(Math.sin(yaw), 0, Math.cos(yaw)); k.mover(`paw${i}${e}`, { solid: false, motion: (t, p, r) => { const u = 0.5 + 0.5 * Math.sin(t * 1.9 + i * 1.7 + e); p.set(q.at[0], 0, q.at[2]).addScaledVector(dir, -4 + 5 * u); r.setFromAxisAngle(UP, yaw).multiply(side.setFromAxisAngle(dir.set(0, 0, 1), 0.16 * Math.sin(t * 5 + i))); dir.set(Math.sin(yaw), 0, Math.cos(yaw)); }, build: () => { const c = (['#40354f', '#f39a4a', '#8d8fae', '#fff3dc', '#40354f'] as Hex[])[i]; k.tube([[0, 2.4, -6], [0, 2.8, -2.5], [0, 2.2, 0.6]], 0.85, P('paint', c, { sides: 9 })); k.ball(1.25, P('paint', c, { at: [0, 2.1, 1], seg: 11 })); for (const d of [-0.6, 0, 0.6]) k.ball(0.3, P('paint', PINK, { at: [d, 2.4 - Math.abs(d) * 0.3, 2.1], seg: 7 })); k.ball(0.5, P('paint', PINK, { at: [0, 1.7, 2.05], scale: [1.1, 0.8, 0.5], seg: 8 })); } }); }
  // a ghost, who hangs on a line together with two socks
  const g = under(326, 0); k.mover('sheet', { solid: false, motion: (t, p, r) => { const u = Math.sin(t * 0.9) * 6; p.set(g.at[0] + Math.sin(g.out * RAD) * u, 5.4 + 0.5 * Math.sin(t * 2.3), g.at[2] + Math.cos(g.out * RAD) * u); r.setFromAxisAngle(UP, g.way * RAD); }, build: () => { k.lathe([[2.9, -3.6], [2.4, -1], [1.7, 1.2], [0.9, 2.2], [0, 2.5]], P('sheen', '#eef0ff', { sides: 18 })); for (const q of [-1, 1]) { k.ball(0.46, P('gloss', INK, { at: [q * 0.7, 0.9, 1.72], scale: [0.9, 1.4, 0.5], seg: 9 })); k.cone(0.6, 1, P('sheen', '#eef0ff', { at: [q * 0.9, 1.7, 0], sides: 5 })); } k.ball(0.5, P('gloss', INK, { at: [0, -0.5, 2.2], scale: [1, 1.5, 0.4], seg: 9 })); for (const q of [-1, 1]) k.box(0.3, 0.9, 0.5, P('gloss', '#ffd25a', { at: [q * 1.1, 2, 0] })); } });
  for (const [s, c] of [[476, '#7fffb0'], [414, '#9fd0ff'], [352, '#b0a0ff'], [290, '#d09fff'], [228, '#ff9fb0'], [168, '#ff8f7a'], [104, '#ffb08a'], [58, '#ffd08a']] as const) { const q = under(s, 0, 7); k.light(q.at, c, { radius: 34, intensity: 1.2 }); }
  k.light([-21, 7, 100], '#ffd08a', { radius: 30, intensity: 1.4 }); // where one comes out again, beside the door
}

/** The spotlight that follows whoever is winning, for one lap: the one in which it is dark. */
export function limelight(k: TrackKit): void {
  F.chaser(k, 'limelight', { who: 'leader', lead: 5, speed: 80, den: 12, pose: (_t, p, _q, c) => { if (c.leaderLap !== 2) p.y = -500; }, build: () => { k.lathe([[0.5, 26], [6.4, 0.3]], P('beam', '#ffe9b0', { sides: 20 })); k.light([0, 9, 0], '#ffe0a0', { radius: 24, intensity: 1.6, look: 'dark' }); } });
}

/** What lies about to be knocked over, and paw prints from the scene of the crime. */
export function things(k: TrackKit): void {
  prints(k, roadPrints()); k.mover('oldprints', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? 0 : -60, 0); q.identity(); }, build: () => prints(k, yardPrints()) }); k.mover('newprints', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? -60 : 0, 0); q.identity(); }, build: () => prints(k, floorPrints()) });
  k.knockKind('corn', { radius: 0.6, height: 1.7, sound: 'paper', build: () => { k.lathe([[0, 0], [0.5, 0], [0.7, 1.2], [0.6, 1.2]], P('stripe', RED, { sides: 9 })); for (let i = 0; i < 4; i++) k.ball(0.32, P('paint', '#fff3cf', { at: [Math.cos(i * 1.6) * 0.32, 1.3, Math.sin(i * 1.6) * 0.32], seg: 5 })); } });
  k.knockKind('club', { radius: 0.5, height: 2.1, sound: 'wood', build: () => { k.lathe([[0, 0], [0.34, 0], [0.5, 0.7], [0.3, 1.4], [0.13, 1.7], [0.2, 2], [0, 2.1]], P('gloss', undefined, { sides: 9 })); k.lathe([[0.46, 0.95], [0.38, 1.25]], P('gloss', WHITE, { sides: 9 })); } });
  const tones: Hex[] = [RED, TEAL, '#ffc83a', PLUM, PINK], row = (kind: string, a: V3, b: V3, n: number): void => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; k.knock(kind, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], { rot: i * 40, color: kind === 'club' ? tones[i % 5] : undefined }); } };
  row('corn', [-9.8, 0, 172], [-9.8, 0, 142], 6); row('club', [78, Y.stage, LANE_Z + 9], [48, Y.stage, LANE_Z + 9], 7); row('club', [TURN.at[0] + 3, Y.west, -22], [HOOP.land - 4, Y.west, -22], 5); row('club', [STAGE.x - 9.6, 0.02, 80], [STAGE.x - 9.6, 0.02, 96], 4); row('corn', [174, 0, 7.6], [156, 0, 7.6], 4); row('club', [132, CABINET.top, 5.6], [136, CABINET.top, 5.6], 3);
  knockRow(k, ['bottle', 'can', 'mug'], [25.6, Y.wire, LANE_Z + 12], [33, Y.wire, LANE_Z + 12], 4, { rot: 180 }); for (const s of [488, 402, 250, 150, 112]) { const q = under(s, s % 4 ? 6 : -6); knock(k, s % 3 ? 'candle' : 'lantern', q.at, { rot: q.out + 180 }); }
  for (const [x, z] of [[96, -40.4], [70, -53], [-24, -40.6], [-40, -53]] as const) knock(k, 'candle', [x, 0.1, z]);
}

export function noises(k: TrackKit): void {
  const at = (p: V3, s: V3, name: string, when?: (t: number, c: { finalT: number; leaderLap: number }) => boolean): void => { k.zone('trigger', p, s, { name: `sfx:${name}`, when }); };
  // the light goes out where lap two begins, and somebody screams; then the organ in the parade has something to say about it
  const out = (_t: number, c: { leaderLap: number }): boolean => c.leaderLap === 2; at([0, 5, LINE_Z + 6], [24, 12, 4], 'scream', out); at([-12, 5, 230], [18, 12, 18], 'organSting', out);
  at([KICK2[0], 5, 214], [16, 10, 4], 'coffinLid'); at([-34, 5, HOME.z], [4, 12, 20], 'creak'); at([HAT2[0], 6, HAT2[2] + 6], [14, 12, 3], 'portal'); at([STAGE.x, 5, 84], [18, 10, 4], 'organSting'); at([196, 5, 0], [4, 12, 18], 'thunder', (_t, c) => c.leaderLap === 2); at([CABINET.x + 14, 5, 0], [4, 12, 16], 'creak');
  at([GUN.x + 1, GUN.y + 4, GUN.z], [2, 9, 11], 'cannon'); at([80, 53, 7], [4, 10, 14], 'ghost'); at([HOOP.land + 5, Y.west + 6, LANE_Z], [3, 16, 16], 'crowd'); at([RING1.at[0] + 32, 12, RING1.at[1]], [16, 10, 4], 'whipCrack'); at([0, 5, 88], [22, 14, 4], 'crowd');
  for (const [s, name] of [[520, 'creak'], [462, 'ghost'], [340, 'whoosh'], [274, 'hiss'], [140, 'ghost']] as const) { const q = under(s, 0, 4); k.zone('trigger', q.at, [12, 9, 4], { name: `sfx:${name}`, rot: q.way }); }
  at([24, 5, HAY_Z], [4, 12, 16], 'monsterYawn', (_t, c) => c.finalT >= 0); at([LIFT.at[0] + 8, 5, LIFT.at[1] - 10], [4, 12, 16], 'feather', (_t, c) => c.finalT >= 0);
  k.zone('reverb', [0, 40, 0], [360, 80, 186], { power: 0.5 }); k.zone('reverb', [KICK1[0] + 24, 6, KICK1[2] - 8], [104, 14, 110], { power: 0.55 });
}

export function flights(k: TrackKit): void {
  const [ox, oz] = ORGAN; k.flyover({ from: [-20, 40, 330], to: [-92, 15, 262], lookFrom: [-60, 10, 180], lookTo: [KICK2[0], 14, 216], dur: 3.6 }, { from: [97, 47, 27], to: [18, 41, 38], lookFrom: [36, 58, 9], lookTo: [ox, 32, oz], dur: 3.8 }, { from: [34, 26, 196], to: [6, 8, LINE_Z - 26], lookFrom: [0, 6, 190], lookTo: [-6, 5, 226], dur: 3.6 });
}
