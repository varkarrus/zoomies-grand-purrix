// THE TAIL END, part 5: what the old one says now. Pages, signposts and jokes, and the cat himself, who is smaller every time he is asked about.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { TALE, type Tale } from './west_book.ts';
import { ground } from './west_land.ts';
import { CREAM, DARK, GOLD, INK, PURPLE, RED, TEAL } from './west_look.ts';
import { DECK, fence, flat, RANCH_ROAD, type Retelling, SHELF, STATION, street, STREET_YAW, W, Y } from './west_plan.ts';
import { lantern, poles, post } from './west_props.ts';
import { mouse, PODIUM } from './west_ranch.ts';
import { washing } from './west_story.ts';
import { cowboot } from './west_town.ts';
import { RIM, RIM_END, stair, topOf, TROUSERS } from './west_back_plan.ts';

/** The pages, from the last telling (the truth) to the first one one hears. */
const PAGES = new Map<unknown, Tale>([
  [TALE.end, [['They were all right.', '“Is that true?” “That part, yes.”'], ['And they lived fairly happily.', '“And before that?”'], ['And they lived happily ever after.', '“And BEFORE that?”']]],
  [TALE.lion, [['Before that there was a mouse.', 'There was only ever a mouse.'], ['Before that there was a lion.', 'As big as a barn. A small barn.'], ['Before that there was a LION!', 'As big as the moon. Bigger.']]],
  [TALE.ogre, [['He lived here.', 'He made very good cheese.'], ['An ogre lived here.', 'He was tall for his age.'], ['A terrible OGRE lived here!', 'Mind his washing.']]],
  [TALE.fields, [['“Whose corn is this?”', '“It’s in a flowerpot.”'], ['“Whose corn is this?”', '“Some of it is his.”'], ['“Whose corn is this?”', '“ALL of it is his! All of it!”']]],
  [TALE.river, [['The river was a puddle.', 'A deep one, though.'], ['The river was a flood.', 'Well, it had rained.'], ['The river was a FLOOD!', 'Forty days. And nights.']]],
  [TALE.train, [['The king had a train set.', 'It went round and round.'], ['The king had a train.', 'With a dining car.'], ['The king had ALL the trains.', 'They are still going past.']]],
  [TALE.boots, [['The boots did not fit.', 'They were his brother’s.'], ['He had big boots.', '“How big?” “Big.”'], ['He had boots up to the CLOUDS.', 'You can see one from here.']]],
  [TALE.mill, [['Once there was a small cat.', 'All the rest I made up.'], ['Before all that, a cat.', '“Again. But the true one.”'], ['And before all THAT, a cat.', '“Tell it again!”']]],
]);
/** Signposts: what they say to whoever comes from the other end. null = nobody needs that one any more. */
const POSTS: Record<string, { text: string; turn?: number } | null> = {
  'MILL (taken)\nMULE (taken)\nCAT': { text: 'MILL (sold)\nMULE (retired)\nCAT (asleep)', turn: 180 }, 'BOOT STREET': { text: 'THANK YOU FOR\nWIPING THEM', turn: 208 }, 'TRAIN\nTHIS WAY UP': { text: 'BOOT\nSTREET', turn: 208 },
  'LATE? FELL OFF?\nWALK BESIDE IT': null, 'NOBODY HAS EVER\nSEEN THE ENGINE': { text: 'THAT WAS THE\nENGINE, JUST NOW', turn: 180 }, 'TRAINS ONLY': { text: 'TRAINS ONLY' }, 'TRAIN GOES LEFT\nTALE GOES ON': { text: 'TRAINS\nRUN BACKWARDS', turn: 180 },
  'ROYAL ROAD\nMIND THE COACH': null, 'NOT A RIVER\n(yet)': { text: 'NOT A RIVER\n(any more)', turn: 180 }, 'STOLEN CLOTHES\n(found again)': { text: 'STOLEN CLOTHES\n(they were his)', turn: 124 }, 'KEEP OUT\nOF THE CORN': null, 'NOT A\nSHORT CUT': null,
  'BEWARE OF THE OGRE\n(he is sensitive)': null, 'WIPE YOUR BOOTS': { text: 'COME AGAIN\n(he means it)', turn: 160 }, 'BOOTS TO LET\n(warm)': { text: 'BOOTS TO LET\n(too big)', turn: 180 }, 'NOBODY\nIN HERE': { text: 'NOBODY\nIN HERE', turn: 180 },
};
export const retelling: Retelling = { post: (text) => (text in POSTS ? POSTS[text] : { text }), leaf: (tale) => PAGES.get(tale) ?? null };

/** He stands where the front's gunslinger never stood: on the other side of every scene. As tall as a house, as a horse, and as a cat. */
function hero(k: TrackKit): void {
  const S = (s: number, side: number): V3 => { const q = street(s, side).at; return [q[0], 0.05, q[2]]; };
  for (const [n, at, rot, act] of [
    ['bow', [158, 0.05, 184.6], -60, 'bow'], ['shelf', stair(48, topOf(1) + 0.02, 6), 0, 'point'], ['rim', [RIM_END[0] + 9.4, Y.yard + 0.05, RIM_END[2] - 9], -150, 'point'], ['bank', [72.4, 3.55, 6], 20, 'shout'], ['deck', [-14, Y.deck + 0.05, DECK.z - 7.4], 60, 'whip'],
    ['station', [STATION.x + 7.2, STATION.y + 0.05, 53], -160, 'tiphat'], ['street', S(58, 9.6), STREET_YAW - 40, 'stand'], ['home', [70, 0.05, 206.4], -120, 'tiphat'],
  ] as [string, V3, number, 'bow'][]) for (let i = 0; i < 3; i++) k.star(`${n}${i}`, 'noname', { at, rot, act, scale: [3.4, 2.1, 1][i], when: (_t, c) => Math.min(2, c.leaderLap - 1) === i });
}

/** On the last lap he is there himself, the one it is all about: a small cat in somebody else's boots, a little way ahead of whoever is winning. He is not racing. He is going home. */
function small(k: TrackKit): void {
  F.chaser(k, 'small', { who: 'leader', lead: 34, speed: 60, pose: (t, p, _q, c) => { p.y = c.finalT < 0.5 ? -200 : Math.abs(Math.sin(t * 7)) * 0.45; }, build: () => {
    k.star('small', { size: 0.8, chonk: 0.96, legs: 0.9, head: 1.2, ears: 1.3, earFold: 0, snout: 0.9, tail: 1, tailFluff: 0.8, fluff: 0.3, coat: { pattern: 'ticked', base: '#e8c08a', second: '#b98a58', belly: '#fff2dc', socks: '#fff2dc' }, eyes: { left: '#8fd06a' }, nose: '#a8604c', quirks: [], accessory: 'bandana', accessoryColor: RED }, { at: [0, 0.5, 0], scale: 1, act: 'run', speed: 30 });
    for (const [x, z] of [[-0.42, 0.55], [0.42, 0.55], [-0.42, -0.65], [0.42, -0.65]] as const) cowboot(k, [x, 0, z], 1.05, x * 20, '#c4552f', { spur: false });
  } });
}

/** Where the ogre and the lion stood. The soap box has not got any smaller; to be seen over the edge of the roof he has had to pile up some cheese on it. */
function actual(k: TrackKit): void {
  const [x, y, z] = PODIUM; k.mover('actual', { solid: false, motion: (t, p, q, c) => { p.set(x, c.leaderLap < 3 ? -90 : y + 5, z); q.setFromAxisAngle(UP, 0.3 * Math.sin(t * 0.9) - 0.3); }, build: () => { k.deco(() => { for (let j = 0; j < 4; j++) { const at: V3 = [(j % 2) * 0.4 - 0.2, j * 2, 0]; k.cyl(2.7 - j * 0.2, 1.96, { mat: 'cheese', at, sides: 18 }); k.cyl(2.76 - j * 0.2, 0.3, flat('#c4402c', [at[0], at[1] + 0.8, 0], { sides: 18 })); } }); k.group({ at: [0, 7.96, 0], scale: 2.2 }, () => mouse(k)); } });
  k.group({ at: [x - 12, y, z + 2], rot: -6 }, () => { for (const q of [-1, 1]) k.cyl(0.4, 15.6, { ...flat(DARK, [q * 5, -0.4, -0.4], { sides: 7 }) }); k.deco(() => { k.box(13, 5, 0.4, flat(CREAM, [0, 10.6, 0])); k.box(13.5, 0.4, 0.7, flat(DARK, [0, 15.6, 0])); }); k.board({ at: [0, 13.1, 0.24], size: [12.4, 4.4], fg: INK, small: '#a8402c', bg: CREAM, glow: 0.15, words: (_t, c) => HEIGHT[Math.min(2, c.leaderLap - 1)] }); });
}
const UP = new Vector3(0, 1, 0);
const HEIGHT = [{ big: 'THE OGRE', small: '(not to scale)' }, { big: 'THE OGRE', small: '(half price)' }, { big: 'THE OGRE', small: '(actual size)' }];
const JUMP = [{ big: 'HE LEAPT FROM HERE', small: 'over the whole county' }, { big: 'HE LEAPT FROM HERE', small: 'and landed in the corn' }, { big: 'HE TOOK THE STAIRS', small: 'there are no stairs' }];

/** What the ogre did all day, as it turns out. It ripens along the road to the rim. */
function cheeses(k: TrackKit): void {
  k.prop('cheese', () => { k.cyl(2.6, 2.2, { mat: 'cheese', at: [0, 0, 0], sides: 18 }); k.deco(() => { k.cyl(2.66, 0.3, flat('#c4402c', [0, 0.1, 0], { sides: 18 })); k.cyl(2.66, 0.3, flat('#c4402c', [0, 1.8, 0], { sides: 18 })); }); });
  for (const [z, side, high, s] of [[-34, -11, 2, 1], [-20, 11.6, 3, 1.05], [-21, -14, 2, 1.1], [-11, 11, 2, 1], [-4, 11.4, 1, 0.9]] as const) { const i = RIM.findIndex((p) => p[2] > z), a = RIM[i - 1], b = RIM[i], x = a[0] + ((b[0] - a[0]) * (z - a[2])) / (b[2] - a[2]) + side; for (let j = 0; j < high; j++) k.place('cheese', { at: [x + (j % 2) * 0.3, Y.yard - 0.1 + j * 2.2 * s, z + (j % 2) * 0.2], rot: j * 70 + z, scale: s }); }
  // one of them has been tried
  k.group({ at: [204.4, Y.yard, 13.6], rot: -110 }, () => k.deco(() => { k.cyl(2.8, 2.4, { mat: 'cheese', at: [0, 0, 0], sides: 18, arc: 290 }); k.sign({ at: [0, 1.2, 2.86], size: [2.6, 1], text: 'MILD', fg: INK }); }));
  // his winter store, between the books and the yard: nobody hops across there
  for (const [x, z, high] of [[256.4, -2.4, 4], [254, 3.2, 5], [251.6, 8.8, 4], [249.2, 14.2, 3]] as const) for (let j = 0; j < high; j++) k.place('cheese', { at: [x + (j % 2) * 0.24, Y.yard - 0.1 + j * 2.42, z], rot: j * 50 + z, scale: 1.1 });
  // and the big one, on its edge between the road and the drop: whoever wants to go over the western side takes the planks
  k.cyl(6.8, 4.6, { mat: 'cheese', at: [178.8, Y.yard + 6, 14.2], rot: [0, 0, 90], sides: 26 }); k.blocker(4.6, 1.7, 9.6, { at: [176.5, Y.yard, 14.2], surf: 'slick' }); /* under its curve, or whoever runs along its foot is squeezed into the cheese */ k.deco(() => { for (const q of [0.15, 4.15]) k.cyl(6.9, 0.36, flat('#c4402c', [178.8 - q, Y.yard + 6, 14.2], { rot: [0, 0, 90], sides: 26 })); });
  for (let j = 0; j < 4; j++) k.place('cheese', { at: [176.6 + (j % 2) * 0.3, Y.yard - 0.1 + j * 2.2, 20.8], rot: j * 80 });
  poles(k, [RIM[2][0] + 8.4, Y.yard, -30], [RIM[5][0] + 8.6, Y.yard, -4], { h: 2.6 }); for (const [a, b] of [[[194, -34], [191.8, -22]], [[191.8, -22], [184, -12.6]], [[184, -12.6], [173.6, -5.4]], [[173.6, -5.4], [165.6, -1.2]]] as const) poles(k, [a[0], Y.yard, a[1]], [b[0], Y.yard, b[1]], { h: 2.6 });
  lantern(k, [RIM[4][0] - 8.8, Y.yard, -21]);
}

/** His washing, on the inner edge of his roof. It is also why nobody leaps down into the yard from there. */
function sheets(k: TrackKit): void {
  const P = [70, 88, 104, 120, 136].map((a): V3 => { const r = (a * Math.PI) / 180; return [234 + 27.6 * Math.sin(r), 49.2 - ((a - 88) * 1.9) / 80, -18 + 27.6 * Math.cos(r)]; }), W2: [Parameters<typeof washing>[3], number][] = [[[['drawers', '#8fd0c8'], ['sock', RED]], 1.5], [[['shirt', TEAL], ['drawers', CREAM, RED]], 1.5], [[['trousers', '#2f7fd8'], ['sock', GOLD]], 1.5], [[['cape', PURPLE, GOLD], ['shirt', CREAM]], 1.5]];
  for (let i = 1; i < P.length; i++) washing(k, P[i - 1], P[i], W2[i - 1][0], { h: 9, scale: W2[i - 1][1], posts: [i === 1, true] }); fence(k, P, 10, 0.6);
}

/** His bed linen, hung up to dry across the corn. Whoever thinks he can glide over the whole field flies into it, and drops into the lane under it. */
function linen(k: TrackKit): void {
  const x = 118, z0 = 10, z1 = 65, top = 32.4; for (const z of [z0, 48.5, z1]) { k.cyl(0.6, top - 3, flat(DARK, [x, 3.6, z], { sides: 7, r2: 0.45 })); k.deco(() => k.ball(0.9, flat(GOLD, [x, top + 0.6, z], { seg: 7 }))); }
  k.deco(() => k.cyl(0.14, z1 - z0, { ...flat(DARK, [x, top, z0], { sides: 5 }), rot: [90, 0, 0] }));
  for (const [a, b, low, c] of [[z0 + 0.8, 20.4, 9.4, '#9fd6e8'], [21, 34, 10.8, CREAM], [34.6, 47.6, 9.4, '#f0a8b4'], [49.4, z1 - 0.8, 10.4, '#c9b8f0']] as const) { k.box(0.4, top - low, b - a, flat(c, [x, low, (a + b) / 2])); k.deco(() => { for (let z = a + 1.2; z < b; z += (b - a - 2.4) / 3 - 0.01) k.box(0.7, 1.3, 0.5, flat(DARK, [x, top - 0.7, z])); for (const q of [-1, 1]) k.box(0.04, 0.8, b - a, flat(q < 0 ? RED : TEAL, [x + q * 0.21, low + 1.2, (a + b) / 2])); }); }
  k.sign({ at: [x + 0.26, 21.6, 27.5], rot: 90, size: [11.6, 4.6], text: 'NEITHER IS\nTHIS', fg: '#a8402c' }); k.sign({ at: [x - 0.26, 21.6, 27.5], rot: -90, size: [11.6, 3.6], text: 'KING SIZE', fg: TEAL });
}

function signs(k: TrackKit): void {
  // at the rim
  k.group({ at: [RIM_END[0] + 11.6, Y.yard, RIM_END[2] + 0.4], rot: 176 }, () => { for (const q of [-1, 1]) k.cyl(0.4, 8.4, { ...flat(DARK, [q * 4.6, -0.4, -0.4], { sides: 7 }) }); k.deco(() => { k.box(12.4, 4.6, 0.4, flat(CREAM, [0, 3.6, 0])); k.box(12.9, 0.4, 0.7, flat(RED, [0, 8.2, 0])); }); k.board({ at: [0, 5.9, 0.24], size: [11.8, 4.1], fg: INK, small: '#a8402c', bg: CREAM, glow: 0.15, words: (_t, c) => JUMP[Math.min(2, c.leaderLap - 1)] }); });
  // the ledge, downhill: another rhyme
  for (const [i, text] of ['HE WAS NOT TALL', 'HE WAS NOT WIDE', 'HE HAD A HOUSE', 'WITH MICE INSIDE'].entries()) { const z = -34 + i * 13, p = RANCH_ROAD.reduce((a, b) => (Math.abs(b[2] - z) < Math.abs(a[2] - z) ? b : a)); post(k, [153 - W - 1.9, p[1] - 0.6, z], 156, text, { w: 7.6, h: 2, up: 4.2, bg: i === 3 ? PURPLE : CREAM, fg: i === 3 ? CREAM : INK }); }
  post(k, [140.6, ground(140.6, 24), 24], 138, 'STILL NOT\nA SHORT CUT', { w: 7, h: 3, bg: GOLD, up: 6.6 }); post(k, [193.2, Y.yard, -38.4], 70, 'HAY: DOWN\nHERO: LEFT', { w: 7.4, h: 3, up: 4.8 }); // where the two roads part
  // a landing stage: whoever shoots out of the corn comes down beside the raft, and its rail leads him on to it
  k.box(4.6, 0.5, 19, { mat: 'planks', at: [71.7, -3.24, -8.6] }); k.box(1.8, 0.5, 17, { mat: 'planks', at: [74.8, -3.46, -9.2] }); /* no crack between it and the raft */ for (const z of [-3, -9, -17]) k.cyl(0.4, 8, flat(DARK, [73.4, -11.2, z], { sides: 6 }));
  poles(k, [70.2, -2.4, 1.6], [74.2, -2.74, -17.4], { h: 2.2, bay: 5 }); fence(k, [[70.2, -2.4, 1.6], [74.2, -2.74, -17.4]], 7); fence(k, [[68.9, -2.4, 7.8], [70.2, -2.4, 1.6]], 4.4); /* it begins inside the rock, so that nobody who slides along there runs into its end */
  // whose trousers these are, and since when there is no river any more
  k.sign({ at: [TROUSERS.x + 0.72, Y.deck - 1.35, DECK.z - 5.6], rot: 90, size: [4.6, 1.2], text: 'SIZE: OGRE', fg: CREAM });
  k.group({ at: [74.6, SHELF + 0.1, -22], rot: 30 }, () => { k.deco(() => { k.cyl(2.7, 1.5, { ...flat('#3a3a48', [0, 0.1, 0], { sides: 16, r2: 2.2 }) }); k.cyl(2.3, 0.4, { ...flat('#d8dfe8', [0, 1.6, 0], { sides: 16 }) }); k.torus(0.8, 0.2, { ...flat('#d8dfe8', [0, 2.6, 0], { seg: 12, sides: 5 }), rot: [90, 0, 0] }); for (let i = 0; i < 9; i++) k.ball(0.42, flat('#d8dfe8', [0.8 + i * 0.75, 2.5 - Math.min(1.9, i * 0.6), 0.4 * Math.sin(i)], { seg: 6 })); }); });
  post(k, [74.8, SHELF, -28.4], 24, 'DO NOT PULL\n(somebody did)', { w: 7, h: 2.8, up: 3, bg: TEAL, fg: CREAM });
}

export function scenes(k: TrackKit): void { hero(k); small(k); actual(k); cheeses(k); sheets(k); linen(k); signs(k); }
