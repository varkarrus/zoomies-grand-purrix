// Raining Cats, part 11: Sam Spayed, private eye. The Maltese Canary has been stolen. He tells the story on title cards, a new line for every lap, and never once looks up at what is sitting on his hat.
import { Vector3 } from 'three';
import type { BoardWords, CatLook, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knockRow } from '../props/knockables.ts';
import { CANARY, COAL, gloss, INK, matte, PALE, SILVER, SLATE, SOOT, STEEL, thin } from './noir_look.ts';
import { ALLEY, beside, DOOR, FLIGHT, GATE, HARD, IN, LANE, LEAP, LINE, NEXT, RAD, ROPE, STREET } from './noir_plan.ts';
import { floor } from './noir_club.ts';
import { RAFTS, moor } from './noir_basin.ts';

type Card = readonly [string, string?];
/** A title card as in the silent days, but lit. It says something else in every lap. `w` wide, a quarter as high; it is read from +z of `rot`. */
export function card(k: TrackKit, at: V3, rot: number, w: number, lines: readonly [Card, Card, Card], o: { posts?: number } = {}): void {
  const h = w * 0.25, said: BoardWords[] = lines.map(([big, small]) => ({ big, ...(small ? { small } : {}) })); k.group({ at, rot }, () => {
    k.deco(() => { k.box(w + 1.2, h + 1.2, 0.5, matte(INK, [0, -h / 2 - 0.6, -0.3])); for (const q of [-1, 1]) { k.box(w + 1.3, 0.22, 0.2, gloss(PALE, [0, q * (h / 2 + 0.42) - 0.1, 0.05])); k.box(0.22, h + 1, 0.2, gloss(PALE, [q * (w / 2 + 0.42), -h / 2 - 0.5, 0.05])); } if (o.posts) for (const q of [-1, 1]) k.box(0.5, o.posts, 0.5, gloss(SOOT, [q * (w / 2 - 0.4), -o.posts, -0.35])); });
    k.board({ at: [0, 0, 0.06], size: [w, h], words: (_t: number, c: MotionContext) => said[c.finalT >= 0 ? 2 : Math.max(0, Math.min(1, c.leaderLap - 1))], fg: '#f5f1e4', bg: '#0c0d11', small: '#b9bdc7', glow: 0.35 });
  });
}

/** The canary itself, half a unit of solid evidence; its feet at the origin. */
export function canary(k: TrackKit): void { k.deco(() => { k.ball(0.42, gloss(CANARY, [0, 0.42, 0], { seg: 9, scale: [0.9, 1, 1.15] })); k.ball(0.3, gloss(CANARY, [0, 0.92, 0.16], { seg: 9 })); k.cone(0.11, 0.24, gloss('#ff9a1a', [0, 0.9, 0.42], { rot: [90, 0, 0], sides: 6 })); for (const q of [-1, 1]) { k.ball(0.055, gloss(INK, [q * 0.17, 1.0, 0.38], { seg: 5 })); k.box(0.1, 0.5, 0.7, gloss('#f2b500', [q * 0.38, 0.25, -0.06], { rot: [18, 0, 0] })); } k.box(0.3, 0.08, 0.6, gloss('#f2b500', [0, 0.34, -0.62], { rot: [-24, 0, 0] })); }); }
const UP = new Vector3(0, 1, 0);
/** Sam at some place, and the bird that looks the other way whenever he does. `scale` 1 = as tall as an upright cat. */
export function sam(k: TrackKit, name: string, at: V3, rot: number, o: { scale?: number; act?: 'stand' | 'point' | 'sit' | 'talk' | 'tiphat'; when?: (t: number, c: MotionContext) => boolean; hat?: number } = {}): void {
  const s = o.scale ?? 1.7, tall = (o.hat ?? 2.56) * s, seat: V3 = [at[0], at[1] + tall, at[2]]; k.star(name, 'spayed', { at, rot, scale: s, act: o.act ?? 'stand', when: o.when });
  k.mover(`${name}-canary`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const hop = Math.max(0, Math.sin(t * 1.9 + at[0])) ** 8, turn = Math.floor((t + at[2]) * 0.53) % 4; p.set(seat[0], o.when && !o.when(t, c) ? -9000 : seat[1] + hop * 0.5, seat[2]); q.setFromAxisAngle(UP, rot * RAD + (turn - 1.5) * 0.9); }, build: () => canary(k) });
}

/** People of the night: spectators under umbrellas, `n` side by side, looking along +z of `yaw`. */
export function crowd(k: TrackKit, at: V3, yaw: number, n: number, gap = 2.3): void {
  for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * gap, a = yaw * RAD, x = at[0] + Math.cos(a) * d, z = at[2] - Math.sin(a) * d, c = k.rng.pick([INK, COAL, SLATE, SILVER, PALE] as const), h = 2.5 + k.rng.next() * 0.5; k.spectator([x, at[1], z], yaw + k.rng.range(-16, 16)); k.deco(() => { k.cyl(0.05, h, gloss(STEEL, [x + 0.35, at[1], z], { sides: 4 })); k.cone(1.45, 0.7, thin(c, [x + 0.35, at[1] + h - 0.2, z], { sides: 8 })); }); }
}

/** The house band of The Blue Mew, all of whom have an alibi: each other. */
const PLAYER = (base: string, second: string, accessory: string): CatLook => ({ size: 1.05, chonk: 1, legs: 1, head: 1.1, ears: 1, earFold: 0, snout: 0.95, tail: 1, tailFluff: 0.9, fluff: 0.2, coat: { pattern: 'tuxedo', base, second, belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#d8d4c0', sleepy: 0.35 }, nose: '#4a4248', quirks: ['upright'], accessory, accessoryColor: '#1a1a20', accessoryColor2: '#e8e8ee' }) as CatLook;

/** The band on its little stage. */
export function band(k: TrackKit): void {
  const sx = 64, sz = -109.4, sy = floor(sx) + 0.7; k.box(19, 0.9, 7, { mat: 'paint', tint: INK, at: [sx, sy - 0.9, sz] }); (['bowtie', 'pearls', 'monocle'] as const).forEach((a, i) => k.star(`band${i}`, PLAYER(['#2b2b33', '#8a8f9c', '#d6d6dc'][i], '#f4f4f6', a), { at: [sx - 5.6 + i * 5.6, sy, sz], rot: 180, scale: 1.45, act: i === 1 ? 'sing' : 'dance', bpm: 92 }));
  k.deco(() => { k.ball(1.3, gloss('#4a4d57', [sx - 3, sy + 1.5, sz + 0.6], { seg: 10, scale: [1, 1.1, 0.5] })); k.ball(0.95, gloss('#4a4d57', [sx - 3, sy + 3.1, sz + 0.6], { seg: 10, scale: [1, 1, 0.5] })); k.box(0.35, 4.4, 0.3, gloss(INK, [sx - 3, sy + 3.2, sz + 0.6])); for (const [x, y, r] of [[4.6, 0.9, 1.3], [3.2, 1.5, 0.7], [7.4, 1.4, 0.8]] as const) { k.cyl(r, r * 1.1, gloss(PALE, [sx + x, sy + y - 0.9 + (r > 1 ? 1.2 : 0), sz - 1.2], { sides: 12, rot: r > 1 ? [90, 0, 0] : 0 })); } k.cyl(0.9, 0.06, gloss('#c9ccd4', [sx + 7.4, sy + 3, sz - 0.6], { sides: 12, rot: [12, 0, 8] })); k.cyl(0.06, 2.6, gloss(STEEL, [sx, sy, sz - 1.8], { sides: 5 })); k.ball(0.22, gloss(PALE, [sx, sy + 2.7, sz - 1.8], { seg: 7 })); });
}

export function casting(k: TrackKit): void {
  // the story, card by card
  card(k, [202.5, 18, LINE[2] + 5.6], -90, 22, [['IT WAS RAINING.', 'it was always raining'], ['IT WAS STILL RAINING.', 'only wetter'], ['GUESS.']]);
  card(k, [211, 16.5, -18.6], 180, 17, [['THE CANARY WAS GONE.', 'maltese. yellow. priceless'], ['NO LEADS. NO BIRD.', 'something tweeted. the rain, probably'], ['THE GATE WOULD NOT HOLD.', 'neither would i']]);
  const [ax, ay] = LANE.at('arch'); card(k, [ax - 0.7, ay + 17.6, 59], 90, 20, [['GUTTER LANE WAS LOW.', 'so was i'], ['THE GUTTERS TALKED.', 'i took notes. they ran'], ['LAST ONE OUT', 'turn off the water']]);
  const P = moor(k, RAFTS[3]); card(k, [P.at[0], 10.6, P.at[1]], P.yaw + 180, 17, [['STAY DRY', 'and carry on'], ['STAY DRY', 'and carry on'], ['THE CITY WAS IN DEEP.', 'i took a taxi']], { posts: 11 });
  card(k, [ROPE.x + 4.4, 41, -125.4], 0, 17, [['EVERY WALL HAD CLAW MARKS.', 'every cat had a story'], ['UP HERE THEY ARE ALL ANTS.', 'i do not like ants'], ['I COULD SEE IT ALL.', 'except the bird']]);
  card(k, [DOOR[0] - 1.6, 21.4, DOOR[2]], -90, 18, [['SHE SAID IT WAS BLUE.', 'it was red'], ['THE PIANO KNEW TOO MUCH.', 'i stepped on it'], ['CASE CLOSED.', 'has anyone heard tweeting?']]);
  // the man himself
  sam(k, 'sam-line', [127, 4, -132.4], 20, { scale: 1.8 }); sam(k, 'sam-gate', [GATE[0] - 11.4, GATE[1] + 7.7, GATE[2] + 3], 180, { act: 'point', scale: 1.8 }); sam(k, 'sam-roof', [LEAP[0] - 16, LEAP[1] - 0.7, LEAP[2] - 6.9], 40, { scale: 1.5 });
  sam(k, 'sam-bar', [IN[0] + 13, floor(IN[0] + 13), IN[2] + 13], 150, { act: 'talk', scale: 1.6 }); sam(k, 'sam-boat', [186, 1.1, 141], 150, { act: 'tiphat', scale: 1.8, when: (_t, c) => c.finalT >= 0 }); sam(k, 'sam-slip', [HARD.at('hard')[0] - 14, 1.6, 134], 100, { scale: 1.8 });
  // what he has been putting up all over town: on the hut beside the leap, so that everybody has read it in time
  k.group({ at: [LEAP[0] - 13.56, LEAP[1] + 0.5, LEAP[2] - 9.9], rot: -90 }, () => { k.deco(() => { k.box(6.4, 5.2, 0.1, matte('#f2efe6', [0, 0, 0])); k.group({ at: [0, 1.75, 0.1], scale: 1.25 }, () => canary(k)); }); k.sign({ at: [0, 4.35, 0.08], size: [5.6, 1.3], text: 'MISSING', font: 'display', fg: INK }); k.sign({ at: [0, 0.95, 0.08], size: [5.6, 1.1], text: 'reward: one sardine', font: 'hand', fg: INK }); });
  band(k);
  // who watches: on the pavements, on the roofs, at the tables
  for (const [q, n] of [[beside(STREET.part('line', 'corner'), 11.6, 1, 13)[0], 4], [beside(STREET.part('corner', 'south'), 11.8, 1, 9)[0], 6], [beside(STREET.part('south', 'gate'), 11.4, 1, 10)[0], 4], [beside(STREET.part('south', 'gate'), -11.4, 1, 24)[0], 4]] as const) if (q) crowd(k, q.at, q.yaw - 90 * (n === 4 && q.at[0] < 212 && q.at[2] > -60 ? -1 : 1), n);
  for (const q of beside(LANE.part('low', 'rise'), -12, 13, 9)) crowd(k, q.at, q.yaw + 90, 3); for (const q of beside(LANE.part('arch', 'rise'), 12, 12, 7)) crowd(k, q.at, q.yaw - 90, 3); for (const q of beside(HARD.part('hard', 'sandbags'), 9, 1, 9).slice(0, 1)) crowd(k, q.at, q.yaw - 90, 4); crowd(k, [ALLEY.at('foot')[0] - 9, 3.3, -11], 60, 2);
  for (const [x, z, y] of [[48, 12.4, 0], [57, 13, 0], [75, 13, 0], [47, -12.6, 0], [80, -12.6, 0]] as const) k.spectator([x + 2.6, floor(x) + y, IN[2] + z], z > 0 ? 200 : 20); for (const q of beside(FLIGHT.part('landing', 'roofs'), 7, 3, 2)) k.spectator(q.at, q.yaw - 90, { pose: 'loaf' }); k.spectator([NEXT.x0 + 3, NEXT.y + 1, NEXT.z - 8.8], 0); k.spectator([NEXT.x1 - 3, NEXT.y + 1, NEXT.z - 8.8], 20, { pose: 'wave' });
  wares(k);
}

/** `dry` = the lane may have some, too. Things to knock over: hat boxes, umbrellas in a stand, papers nobody sold, and the milk of the whole street. */
export function wares(k: TrackKit, dry = true): void {
  k.knockKind('hatbox', { radius: 0.6, height: 0.9, sound: 'soft', build: () => { k.cyl(0.6, 0.8, matte(PALE, [0, 0, 0], { sides: 10 })); k.cyl(0.66, 0.25, matte(INK, [0, 0.68, 0], { sides: 10 })); } });
  k.knockKind('umbrella', { radius: 0.35, height: 2, sound: 'wood', build: () => { k.cone(0.3, 1.5, matte(INK, [0, 1.9, 0], { rot: [180, 0, 0], sides: 7 })); k.torus(0.18, 0.05, gloss(SILVER, [0, 2, 0.1], { seg: 7, sides: 4, rot: [0, 0, 90] })); } });
  k.knockKind('papers', { radius: 0.7, height: 0.8, sound: 'paper', build: () => { for (let i = 0; i < 4; i++) k.box(1.3, 0.2, 0.95, matte(i % 2 ? PALE : SILVER, [0, i * 0.2, 0], { rot: i * 5 })); } });
  const line = (kind: string, list: { at: V3; yaw: number }[]): void => { for (const q of list) k.knock(kind, q.at); };
  line('hatbox', beside(STREET.part('line', 'corner'), -10.6, 1, 4).slice(0, 4)); line('umbrella', beside(STREET.part('line', 'corner'), 9.6, 1, 2).slice(0, 5)); line('papers', beside(STREET.part('south', 'gate'), 9.4, 3, 6).slice(0, 5)); line('hatbox', beside(STREET.part('south', 'gate'), 9.6, 1, 28).slice(0, 5)); if (dry) { line('papers', beside(LANE.part('low', 'market'), 9.6, 2, 1)); line('umbrella', beside(LANE.part('arch', 'rise'), 10, 2, 12).slice(0, 6)); }
  if (dry) for (let i = 0; i < 3; i++) knockRow(k, ['bottle'], [LANE.at('fish')[0] - 4 - i * 3, LANE.at('fish')[1], 49.5], [LANE.at('fish')[0] - 6 - i * 3, LANE.at('fish')[1], 49.5], 2); for (const [x, z] of [[57, 13], [66, 12.4], [75, 13], [47, -12.6]] as const) knockRow(k, ['glass', 'bottle'], [x - 1, floor(x) + 1.7, IN[2] + z], [x + 1, floor(x) + 1.7, IN[2] + z], 2, { scale: 0.7 });
}
