// Case Closed, part 6: the morning after. Everybody who has waited for it since 1938 comes out to look at the sky; Sam Spayed closes the file, and still has not looked at his hat.
import { Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { gloss, INK, lamp, matte, PALE, SILVER, SOOT, STEEL, TAXI, thin, WHITE } from './noir_look.ts';
import { AMBER, BLUE, CORAL, LILAC, MINT } from './noir_back_look.ts';
import { DESCENT, flood, GATE, IN, JUMP, LEAP, NEXT, ROPE, STAIRS, tide, TOP, type DRAIN } from './noir_back_plan.ts';
import { lowest } from './noir_back_ways.ts';
import { floor } from './noir_club.ts';
import { SHED } from './noir_lane.ts';
import { blade, goods, papers, searchlight, steam } from './noir_night.ts';
import { ALLEY, beside, LANE, LINE, RAD, STREET } from './noir_plan.ts';
import { band, canary, card, crowd, sam, wares } from './noir_sam.ts';
import { CROSS } from './noir_street.ts';

const UP = new Vector3(0, 1, 0), late = (_t: number, c: MotionContext): boolean => c.finalT >= 0, early = (_t: number, c: MotionContext): boolean => c.finalT < 0;

export function morning(k: TrackKit, D: Record<keyof typeof DRAIN, F.Pipe>): void {
  story(k); people(k); signs(k); finds(k, D); eloped(k); goods(k, 4); searchlight(k); wares(k, false); band(k); noises(k, D);
  papers(k, { back: true, head: [{ big: 'LESS RAIN', small: 'the daily mews' }, { big: 'NO RAIN', small: 'the daily mews, special edition' }, { big: 'SUN SUED', small: 'by umbrella shop. see page 2' }] });
  [[205.4, 3.9, -72], [218.2, 2.2, 2], [ALLEY.at('alley')[0] + 6, 2.4, 20]].forEach((p, i) => steam(k, p as V3, i));
}

/** Sam's cards, one line a lap. */
function story(k: TrackKit): void {
  card(k, [IN[0] + 1.6, 22.8, IN[2]], 90, 17, [['SHE SAID IT WAS BLUE.', 'nobody believed her'], ['IT WAS BLUE.', 'i wrote that down'], ['CASE CLOSED.', 'well. nearly']]);
  const [ax, ay] = LANE.at('arch'); card(k, [ax - 15.4, ay + 21.4, 59], -90, 20, [['GUTTER LANE WAS FULL.', 'so were the taxis'], ['THE WATER HAD GONE.', 'it left no address'], ['NOTHING TO SEE HERE.', 'not even water']]);
  card(k, [214, 16.4, -9.3], 0, 17, [['IT RAINED ON MAIN STREET.', 'out of habit'], ['A PATCH OF BLUE.', 'i took its number'], ['I TOOK OFF MY COAT.', 'first time since 1938']]);
  sam(k, 'sam-line', [104, 4, -132.2], 60, { scale: 1.8, act: 'tiphat', when: early }); sam(k, 'sam-roof', [ROPE.x + 8.2, ROPE.top, -20], 200, { act: 'point', scale: 1.6 }); sam(k, 'sam-gate', [GATE[0] + 11.6, GATE[1], GATE[2] - 4], -40, { act: 'talk', scale: 1.8 }); sam(k, 'sam-hill', [LEAP[0] - 16, LEAP[1] - 0.7, LEAP[2] - 6.9], 70, { scale: 1.5 });
}

/** What it was all about. On the last lap they sit on the banner over the line, both of them, and he sees them at last. */
function eloped(k: TrackKit): void {
  for (const q of [-1, 1]) k.mover(`eloped${q}`, { solid: false, castShadow: false, motion: (t, p, r, c) => {
    const hop = Math.max(0, Math.sin(t * 5.6 + q)) * 0.35, in_ = F.ease(2, 7, c.finalT), a = t * 1.1 + q; if (c.finalT < 0) { p.set(0, -9000, 0); return; } // they come down in a wide spiral, from wherever it was
    p.set(LINE[0] + Math.cos(a) * 26 * (1 - in_), 15.2 + hop + 26 * (1 - in_), LINE[2] + q * 1.9 + Math.sin(a) * 26 * (1 - in_)); r.setFromAxisAngle(UP, in_ > 0.98 ? (90 - q * 26) * RAD : -a);
  }, build: () => k.group({ scale: 2.6 }, () => canary(k)) });
  k.star('sam-sees', 'spayed', { at: [104, 4, -132.2], rot: 60, scale: 1.8, act: 'win', when: late });
  // the poster on the hut beside the umbrella's landing: somebody has added a word
  k.group({ at: [LEAP[0] - 13.56, LEAP[1] + 0.5, LEAP[2] - 9.9], rot: 90 }, () => { k.deco(() => { k.box(6.4, 5.2, 0.1, matte('#f2efe6', [0, 0, 9.2])); k.group({ at: [0, 1.75, 9.3], scale: 1.25 }, () => canary(k)); }); k.sign({ at: [0, 4.35, 9.28], size: [5.6, 1.3], text: 'MISSING', font: 'display', fg: INK }); k.sign({ at: [0, 0.95, 9.28], size: [5.6, 1.1], text: '(eloped. very happy)', font: 'hand', fg: '#b3101f' }); });
}

/** Towels, deck chairs, parasols that were umbrellas until just now. */
function people(k: TrackKit): void {
  const south = beside(STREET.part('south', 'gate'), 11.4), dyes = [CORAL, BLUE, AMBER, MINT, LILAC], line = beside(STREET.part('line', 'corner'), 11.4);
  const bather = (at: V3, yaw: number, i: number): void => { k.group({ at, rot: yaw }, () => k.deco(() => { k.box(2.6, 0.12, 4.6, thin(dyes[i % 5], [0, 0, 0])); for (const z of [-1.6, 0, 1.6]) k.box(2.62, 0.14, 0.4, thin(PALE, [0, 0, z])); k.cyl(0.07, 4.4, gloss(PALE, [-1.7, 0, -1.4], { sides: 5 })); k.cone(2.3, 1, thin(dyes[(i + 2) % 5], [-1.7, 3.9, -1.4], { sides: 8 })); })); k.spectator([at[0], at[1] + 0.12, at[2]], yaw + 10, { pose: i % 2 ? 'loaf' : 'sit' }); };
  [9, 12, 27].forEach((j, i) => bather(south[j].at, -90, i)); const west = beside(STREET.part('south', 'gate'), -11.4); [22, 25].forEach((j, i) => bather(west[j].at, 90, i + 3)); [3, 6, 15].forEach((j, i) => bather(line[j].at, 180, i));
  crowd(k, beside(STREET.part('line', 'corner'), -11.6)[14].at, 0, 4); crowd(k, beside(STREET.part('corner', 'south'), 11.8)[9].at, -135, 5); crowd(k, [TOP[0] - 9.4, TOP[1], TOP[2] + 22], 90, 3); crowd(k, [GATE[0] + 11.8, GATE[1], GATE[2] + 24], -90, 4); for (const q of beside(DESCENT.slice(14, 24), 6.9, 3)) k.spectator(q.at, q.yaw - 90, { pose: 'loaf' });
  for (const [x, z] of [[48, 12.4], [57, 13], [75, 13], [47, -12.6], [80, -12.6]] as const) k.spectator([x + 2.6, floor(x), IN[2] + z], z > 0 ? 200 : 20); k.spectator([NEXT.x0 + 2, NEXT.y + 1, NEXT.z - 8.8], 90, { pose: 'wave' });
  // two who rowed out to be alone. When the water has gone, they have a house
  F.float(k, 'lovers', { at: [(SHED.x0 + SHED.x1) / 2 + 8, LANE.at('market')[1] + SHED.top + 0.55, SHED.z + 6], rot: 70, level: (t, c) => tide(t, c) + 0.1, draft: 0, bob: 0.2, build: () => { S.rowBoat(k, [0, -0.5, 0], { scale: 0.46, color: CORAL, color2: PALE, text: 'US' }); k.deco(() => { k.cyl(0.06, 3.4, gloss(STEEL, [0, 0.6, 0], { sides: 5 })); k.cone(2.4, 1, thin(AMBER, [0, 3.8, 0], { sides: 10 })); for (const [z, c, r] of [[-0.8, INK, 0], [0.8, PALE, 180]] as const) k.group({ at: [0, 0.4, z], rot: r }, () => { k.ball(0.62, gloss(c, [0, 0.5, 0], { seg: 9, scale: [0.9, 1.1, 0.9] })); k.ball(0.5, gloss(c, [0, 1.42, 0.1], { seg: 9 })); for (const q of [-1, 1]) k.cone(0.2, 0.36, gloss(c, [q * 0.27, 1.76, 0.1], { sides: 5 })); }); }); } });
}

/** Neon in the streets, and what the billboards say about the weather. */
function signs(k: TrackKit): void {
  const south = STREET.part('south', 'gate'), first = STREET.part('line', 'corner'), put = (P: typeof south, d: number, i: number, y: number, text: string, h?: number): void => { const q = beside(P, d)[Math.min(i, P.length - 1)]; blade(k, [q.at[0], q.at[1] + y, q.at[2]], q.yaw, text, h); };
  put(first, 12.2, 8, 11, 'HOTEL', 15); put(first, -12.4, 4, 11, 'BAR', 9); put(south, 12.2, 6, 11, 'LIVER', 13); put(south, 12.2, 26, 11, 'COFFEE', 14); put(south, -12.2, 21, 11, 'BILLIARDS', 19); put(LANE.part('arch', 'rise'), -12.3, 4, 10.5, 'JAZZ', 12); put(LANE.part('low', 'fish'), -12.3, 8, 11, 'ROOMS', 14); put(ALLEY.pts, 9.6, 5, 12, 'NOODLES', 15);
  // three signs on the way down, each more modest than the last
  put(STAIRS.part('landing', 'roofs'), 9.3, 8, 7, 'HIGH', 11); put(STAIRS.part('bell', 'landing'), 9.3, 14, 7, 'LOWER', 13); blade(k, [ROPE.x - 9.4, ROPE.top + 6, -33], 180, 'LOWEST', 13);
  // where the fire escape turns: an advertisement that has waited eleven years for its day
  k.group({ at: [-165.4, 34, -138.6], rot: 58 }, () => { k.deco(() => { k.box(20, 10, 0.7, matte('#163a7a', [0, 0, -0.2])); for (const y of [-0.3, 10]) k.box(21, 0.5, 1.2, gloss(STEEL, [0, y, 0])); for (const x of [-10.1, 10.1]) k.box(0.5, 10.6, 1.2, gloss(STEEL, [x, -0.2, 0])); for (const x of [-7, 7]) k.box(0.7, 14, 0.7, matte(SOOT, [x, -14, -0.4])); k.cyl(2.6, 0.2, lamp(AMBER, [-6.4, 5.2, 0.3], { rot: [90, 0, 0], sides: 24 })); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(0.5, 1.2, 0.2, lamp(TAXI, [-6.4 + Math.sin(a) * 3.4, 5.2 + Math.cos(a) * 3.4 - 0.6, 0.35])); } }); k.sign({ at: [3.4, 6.7, 0.25], size: [12, 3.6], text: 'SUN MILK', font: 'display', fg: WHITE, glow: 1.2 }); k.sign({ at: [3.4, 3, 0.25], size: [12, 1.8], text: 'factor 50. noses extra', font: 'hand', fg: PALE }); });
  k.sign({ at: [LANE.at('low')[0] - 6, 9, 45.2], size: [18, 2.4], text: 'YOU ARE NOW LEAVING THE WATER', font: 'serif', fg: PALE, bg: INK, border: STEEL });
}

/** What a town loses in a storm, in the order in which it arrives: ducks, umbrellas, and the colours. */
function finds(k: TrackKit, D: Record<keyof typeof DRAIN, F.Pipe>): void {
  const L = D.long, seat = (s: number, deg: number, lift: number, fn: () => void): void => { const q = L.at(s, lowest(L, s) + deg, lift); k.group({ at: q.at, rot: q.rot }, fn); };
  // ducks sit where neither road goes: opposite of whoever runs round and round
  if (!k.hasProp('noir-duck')) k.prop('noir-duck', () => { k.ball(1.5, gloss(TAXI, [0, 1, 0], { seg: 14, scale: [0.85, 0.72, 1.15] })); k.deco(() => { k.ball(0.95, gloss(TAXI, [0, 2.5, 0.8], { seg: 12 })); k.cone(0.4, 0.8, gloss('#ff7a1a', [0, 2.35, 1.55], { rot: [90, 0, 0], sides: 8, scale: [1.3, 1, 0.6] })); k.cone(0.6, 1.1, gloss(TAXI, [0, 1.2, -1.5], { rot: [-60, 0, 0], sides: 8 })); for (const q of [-1, 1]) k.ball(0.14, gloss(INK, [q * 0.42, 2.75, 1.52], { seg: 6 })); }); });
  for (const [s, deg, scale] of [[44, 62, 1], [50, -58, 0.7], [112, -88, 1.5], [146, -52, 0.8], [178, 96, 1.2], [214, 64, 1.7], [246, 118, 0.8], [272, -70, 1.1], [300, 60, 0.7]] as const) { const q = L.at(s, lowest(L, s) + deg, -0.1); k.place('noir-duck', { at: q.at, rot: q.rot, scale }); }
  for (let i = 0; i < 16; i++) { const s = 30 + i * 18, deg = 150 + ((i * 67) % 90), c = [CORAL, BLUE, AMBER, MINT, LILAC][i % 5]; if (Math.abs((((360 * (s - 58)) / 204 - deg + 540) % 360) - 180) < 40) continue; seat(s, deg, 0.2, () => k.deco(() => { k.cone(1.9, 0.9, thin(c, [0, 1.1, 0], { sides: 8 })); k.cyl(0.07, 2.4, gloss(SILVER, [0, 0, 0], { sides: 5 })); })); }
  const q = L.at(84, lowest(L, 84), 17.4).at; k.group({ at: q, rot: -90 }, () => { k.box(17, 3.6, 0.4, { mat: 'planks', tint: PALE, at: [0, -1.8, -0.3], solid: false }); }); k.sign({ at: [q[0] - 0.3, q[1] + 0.5, q[2]], rot: -90, size: [16, 1.9], text: 'SO THIS IS WHERE THE COLOURS WENT', font: 'display', fg: INK }); k.sign({ at: [q[0] - 0.3, q[1] - 1, q[2]], rot: -90, size: [9, 1], text: 'please take some with you', font: 'hand', fg: INK });
}

function noises(k: TrackKit, D: Record<keyof typeof DRAIN, F.Pipe>): void {
  const on = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', at, size, { name: `sfx:${name}`, when }); }, full = (_t: number, c: MotionContext): boolean => flood(c) > 0.5, dry = (_t: number, c: MotionContext): boolean => c.finalT < 0, [ax, ay] = LANE.at('arch');
  on('crowd', [80, 10, IN[2]], [5, 12, 30]); on('lastNote', [54, 12, IN[2]], [5, 10, 16]); on('whoosh', [NEXT.x0 - 6, NEXT.y + 6, NEXT.z], [5, 20, 20]); on('creak', [JUMP[0], JUMP[1] + 3, JUMP[2] - 4], [22, 10, 5]); on('songbird', [TOP[0], 6, 24], [22, 12, 5], late); on('splash', [-88, -2, 62], [5, 10, 28], full); on('train', [ax - 24, ay + 5, 59], [5, 16, 28]);
  on('carHorn', [-54, -3, 62], [5, 14, 28]); on('steam', [150, -4, 59], [5, 12, 28], (t, c) => !full(t, c)); on('train', [214, 7, -2], [28, 12, 5]); on('carHorn', [212, 7, CROSS + 24], [24, 12, 5], dry); on('songbird', [150, 8, LINE[2]], [6, 14, 28], late); on('bubbleIn', D.dive.at(12, 0, 8).at, [26, 26, 12], late); on('sonar', D.long.at(150, 0, 9).at, [8, 24, 24], late); on('feather', [GATE[0], 6, GATE[2] + 40], [24, 14, 5], late);
  on('thunder', [LEAP[0] - 22, 48, LEAP[2]], [6, 16, 24], (t, c) => full(t, c) && t < 20);
}
