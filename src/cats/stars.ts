// The characters of the tracks: lords, pop singers, outlaws and extras. Made exactly like the twenty of the roster, so that one of them may turn up at the start line
// some day, but nobody can pick them, meet them in a menu or unlock them. A track puts them on stage with k.star (docs/TRACK_GUIDE.md, "Characters").
// `scale` = how large they are meant to be when a track says nothing; their clothes are sewn in starkit.ts, what they do is in staracts.ts. DOM-free.
import type { CatDef, CatLook, CatVoice, StarPose } from '../core/types.ts';
import { ROSTER } from './roster.ts';

export interface Star {
  def: CatDef; scale: number;
  /** What this one does when a track says nothing. */
  act: StarPose;
  /** 0 for those who are looked at from close by. */
  lod: 0 | 1;
  /** Always a little see-through. */
  ghost?: number;
}

/** What most of them have in common; everybody says what is different. */
const PLAIN: CatLook = { size: 1, chonk: 1, legs: 1, head: 1.06, ears: 1, earFold: 0, snout: 0.95, tail: 1, tailFluff: 0.95, fluff: 0.3, coat: { pattern: 'solid', base: '#8a8f9c', second: '#5c6070' }, eyes: { left: '#ffc83d' }, nose: '#d9788a' };
/** Walks on two legs and wears clothes made for that. */
const TALL: CatLook = { ...PLAIN, size: 1.08, chonk: 0.92, head: 1.1, fluff: 0.15, tail: 0.95, quirks: ['upright'] };

const star = (id: string, name: string, breed: string, tagline: string, look: CatLook, o: { act?: StarPose; scale?: number; lod?: 0 | 1; ghost?: number; voice?: CatVoice; win?: string } = {}): Star =>
  ({ def: { id, name, breed, tagline, stats: { speed: 3, accel: 3, handling: 3, leap: 3, weight: 3 }, voice: o.voice ?? { pitch: 1, formant: 1, rasp: 0.2 }, look, ...(o.win ? { win: o.win } : {}) }, act: o.act ?? 'idle', scale: o.scale ?? 1, lod: o.lod ?? 1, ghost: o.ghost });

const student = (n: number, name: string, tagline: string, look: Partial<CatLook>): Star => star(`student${n}`, name, 'Class 2-B', tagline, { ...TALL, ...look, quirks: ['upright', ...(look.quirks ?? [])] });
const mercat = (id: string, name: string, tagline: string, base: string, second: string, scales: string, shine: string, eye: string): Star =>
  star(id, name, 'Mercat', tagline, { ...PLAIN, chonk: 0.95, tail: 1.5, tailFluff: 1, fluff: 0.35, coat: { pattern: 'bicolor', base, second, belly: '#fffaf0', socks: second }, eyes: { left: eye }, quirks: ['fins', 'lashes'], accessory: 'fishtail', accessoryColor: scales, accessoryColor2: shine }, { act: 'swim' });
const cave = (n: number, name: string, tagline: string, look: Partial<CatLook>): Star => star(`cave${n}`, name, 'Early cat', tagline, { ...PLAIN, chonk: 1.12, head: 1.16, ears: 0.8, fluff: 0.6, tail: 0.75, ...look, quirks: ['cowlick', ...(look.quirks ?? [])] });
const robot = (n: number, name: string, tagline: string, base: string, second: string, eye: string, look: Partial<CatLook> = {}): Star =>
  star(`robot${n}`, name, 'Late cat', tagline, { ...PLAIN, chonk: 0.98, fluff: 0, tailFluff: 0.6, coat: { pattern: 'gold', base, second, third: eye }, eyes: { left: eye }, nose: second, accessory: 'antenna', accessoryColor: second, accessoryColor2: eye, ...look }, { act: 'robot' });

const nyanderthal = (id: string, accessory: string, act: StarPose): Star =>
  star(id, 'The Nyanderthal', 'Early cat', 'Forty thousand years, and still no dinner.',
    { ...PLAIN, size: 1.12, chonk: 1.34, legs: 0.92, head: 1.24, ears: 0.72, snout: 1.12, tail: 0.7, tailFluff: 1.3, fluff: 1, coat: { pattern: 'tabby', base: '#a8683e', second: '#5a301c', belly: '#d9a878', socks: '#a8683e' }, eyes: { left: '#ffb347', sleepy: 0.15 }, nose: '#8a4a3c', quirks: ['cowlick'], accessory, accessoryColor: '#e0b060', accessoryColor2: '#6b4426' },
    { act, lod: 0, voice: { pitch: 0.65, formant: 0.82, rasp: 0.6 } });

const ALL: Star[] = [
  star('nosfuratu', 'Lord Nosfuratu', 'Ghost, vampire, landlord', 'Has slept badly since 1431 and would like somebody to shut the window.',
    { size: 1, chonk: 1.12, legs: 1.02, head: 1.12, ears: 1.2, earFold: 0, snout: 0.95, tail: 1.15, tailFluff: 1.35, fluff: 0.95, coat: { pattern: 'solid', base: '#e6f0ff', second: '#8fa9e0', belly: '#ffffff' }, eyes: { left: '#ff4565', angry: 0.35 }, nose: '#7b5cff', quirks: ['liner'], accessory: 'lord', accessoryColor: '#241a3a', accessoryColor2: '#e0305a' },
    { act: 'float', scale: 5.4, lod: 0, ghost: 0.16, voice: { pitch: 0.62, formant: 0.8, rasp: 0.15 }, win: 'rise' }),
  star('myew', 'Catsune Myew', 'Nekomata, number 09', 'Two tails, one voice, no brakes.',
    { ...TALL, chonk: 0.88, head: 1.16, ears: 1.12, snout: 0.9, tail: 1.4, tailFluff: 1.35, fluff: 0.2, coat: { pattern: 'bicolor', base: '#ff4f7d', second: '#fff6ef', belly: '#ffffff', socks: '#fff6ef' }, eyes: { left: '#ffb52e' }, nose: '#ff5d86', quirks: ['upright', 'liner'], accessory: 'popstar', accessoryColor: '#4a2352', accessoryColor2: '#ffd23f' },
    { act: 'sing', lod: 0, voice: { pitch: 1.45, formant: 1.2, rasp: 0 }, win: 'dance' }),
  star('noname', 'The Cat with No Name Tag', 'Desert cat', 'Somebody asked for his name once. He is still thinking about it.',
    { ...TALL, size: 1.02, chonk: 0.98, head: 1.2, ears: 1.35, tail: 1.25, tailFluff: 0.8, coat: { pattern: 'ticked', base: '#dfb57a', second: '#8a5a34', belly: '#fbeccb', socks: '#fbeccb', third: '#b87f48' }, eyes: { left: '#8fd06a', sleepy: 0.42, angry: 0.25 }, nose: '#a8604c', accessory: 'gunslinger', accessoryColor: '#b5472f', accessoryColor2: '#f0dcae' },
    { act: 'tiphat', lod: 0, voice: { pitch: 0.75, formant: 0.95, rasp: 0.7 }, win: 'tiphat' }),
  nyanderthal('nyanderthal', 'caveman', 'frozen'),
  nyanderthal('nyanderthal2', 'caveman+icecream', 'eat'), // on holiday

  student(1, 'The one who overslept', 'It is always the alarm clock.', { coat: { pattern: 'tabby', base: '#f0a04a', second: '#b8621e', belly: '#fff1dc', socks: '#fff1dc' }, eyes: { left: '#5fbf4a' }, accessory: 'uniform-skirt+breakfast', accessoryColor: '#2c3a66', accessoryColor2: '#d8324a' }),
  student(2, 'The one with perfect attendance', 'Until today.', { coat: { pattern: 'tuxedo', base: '#2b2b38', second: '#f8f6f2', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#ffd23f' }, accessory: 'uniform-trousers+breakfast', accessoryColor: '#2c3a66', accessoryColor2: '#d8324a' }),
  student(3, 'The class representative', 'Has a list. You are on it.', { coat: { pattern: 'points', base: '#f7ead6', second: '#6b4a3a', belly: '#fff8ea', socks: '#6b4a3a' }, eyes: { left: '#4aa8ff', angry: 0.2 }, accessory: 'uniform-skirt+glasses+breakfast', accessoryColor: '#2c3a66', accessoryColor2: '#3f8f5a' }),
  student(4, 'The one from the running club', 'Finally, something that counts.', { coat: { pattern: 'calico', base: '#fffaf2', second: '#e8873a', third: '#3a3038', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#6fc26a' }, tail: 0.6, accessory: 'uniform-trousers+breakfast', accessoryColor: '#2c3a66', accessoryColor2: '#f0a020' }),
  student(5, 'The transfer student', 'Will bump into somebody at the corner. It is a rule.', { coat: { pattern: 'mitted', base: '#dfe3ee', second: '#8d96b8', third: '#5c6690', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#b06fe0' }, quirks: ['lashes'], fluff: 0.35, accessory: 'uniform-skirt+breakfast', accessoryColor: '#7a4a5e', accessoryColor2: '#8fd0ff' }),
  student(6, 'The one at the back by the window', 'Is looking out of it.', { coat: { pattern: 'solid', base: '#6f7a94', second: '#4a5470', belly: '#8d98b4' }, eyes: { left: '#ffb52e', sleepy: 0.5 }, chonk: 1.12, accessory: 'uniform-trousers+breakfast', accessoryColor: '#2c3a66', accessoryColor2: '#d8324a' }),

  mercat('mercat1', 'Coralie', 'Mercat, second soprano.', '#ff9a76', '#fff4e6', '#ff5f8f', '#ffd0a0', '#38c8b8'),
  mercat('mercat2', 'Marina', 'Does not like fish. Awkward.', '#7a86b8', '#f2f6ff', '#2fb8a8', '#b8ffe0', '#ffd23f'),
  mercat('mercat3', 'Finn', 'Half cat, half fish, all appetite.', '#f2c14e', '#fff8e0', '#6a5cd8', '#c8b8ff', '#ff7a5a'),

  star('ringmaster', 'The Ringmaster', 'Show cat', 'Ladies! Gentlemen! Dogs, if you must!',
    { ...TALL, size: 1.16, chonk: 1.12, fluff: 0.3, coat: { pattern: 'tuxedo', base: '#33262e', second: '#fff8ee', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#ffd23f' }, accessory: 'ringmaster', accessoryColor: '#d02838', accessoryColor2: '#ffd23f' }, { act: 'shout', lod: 0, voice: { pitch: 0.8, formant: 0.9, rasp: 0.25 }, win: 'tiphat' }),
  star('clown1', 'Bobo', 'Clown', 'Fits into a very small car.', { ...TALL, coat: { pattern: 'solid', base: '#fff6ec', second: '#f0d8c8', belly: '#ffffff' }, eyes: { left: '#4aa8ff' }, nose: '#ff2f3f', accessory: 'clown', accessoryColor: '#ff5a3c', accessoryColor2: '#3fa9f5' }, { act: 'juggle' }),
  star('clown2', 'Pierrette', 'Clown', 'The sad one. Has the better jokes.', { ...TALL, size: 1.0, chonk: 1.15, coat: { pattern: 'bicolor', base: '#5a5668', second: '#ffffff', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#7ad08a', sleepy: 0.3 }, nose: '#ff2f3f', accessory: 'clown', accessoryColor: '#8a5cd8', accessoryColor2: '#ffd23f' }, { act: 'dance' }),
  star('spayed', 'Sam Spayed', 'Private eye', 'The rain came down like it had been knocked off a shelf.',
    { ...TALL, size: 1.1, coat: { pattern: 'solid', base: '#6a6a72', second: '#45454c', belly: '#8c8c94' }, eyes: { left: '#d8d4c0', sleepy: 0.45 }, nose: '#4a4248', accessory: 'detective', accessoryColor: '#b59a6a', accessoryColor2: '#4a4038' }, { act: 'stand', lod: 0, voice: { pitch: 0.7, formant: 0.9, rasp: 0.8 } }),

  cave(1, 'Ugg', 'Invented the wheel. Knocked it off a cliff.', { coat: { pattern: 'tabby', base: '#b07040', second: '#64381e', belly: '#e0b080', socks: '#b07040' }, eyes: { left: '#ffc040' }, accessory: 'caveman', accessoryColor: '#e0b060', accessoryColor2: '#6b4426' }),
  cave(2, 'Mrowg', 'Invented fire. Lies in front of it.', { coat: { pattern: 'spotted', base: '#c89858', second: '#5a3a24', belly: '#f0d8a8', socks: '#c89858' }, eyes: { left: '#a0d060' }, accessory: 'cavewoman', accessoryColor: '#c86a4a', accessoryColor2: '#f4ead8' }),
  cave(3, 'Little Grr', 'Invented asking why.', { size: 0.8, head: 1.3, coat: { pattern: 'solid', base: '#7a5440', second: '#4e3428', belly: '#a07a60' }, eyes: { left: '#8fd0ff' }, accessory: 'cavewoman', accessoryColor: '#d8a848', accessoryColor2: '#f4ead8' }),
  robot(1, 'Unit C-4T', 'Purrs at exactly 25 hertz.', '#c8d4e4', '#5a6a88', '#40e8ff'),
  robot(2, 'Unit M-30W', 'Has been told what a joke is.', '#ffd0dc', '#a04a70', '#ff5fae', { ears: 1.25 }),
  robot(3, 'Unit P-UR', 'Lands on its feet. Has the certificate.', '#ffe08a', '#8a6420', '#8aff6a', { chonk: 1.35, legs: 0.85 }),

  star('pale', 'The Pale One', 'Hairless, underground', 'Nice ring. Not for you.', { ...PLAIN, size: 0.88, chonk: 0.66, legs: 1.05, head: 1.2, ears: 1.3, snout: 0.85, tail: 1.1, tailFluff: 0.42, fluff: 0, coat: { pattern: 'hairless', base: '#cfd6c4', second: '#8f9c8a', belly: '#e6ead8' }, eyes: { left: '#a8e8ff' }, nose: '#a8a49a', accessory: 'squidring', accessoryColor: '#f4c078', accessoryColor2: '#e8a050' }, { act: 'talk', lod: 0, voice: { pitch: 1.3, formant: 1.1, rasp: 0.9 } }),
  star('scarecrow', 'The Scarecrow', 'Straw, probably', 'Has not blinked. Has it?', { ...TALL, size: 1.14, chonk: 0.86, coat: { pattern: 'solid', base: '#d9b878', second: '#a8864e', belly: '#e8cf98' }, eyes: { left: '#2a1a12' }, nose: '#7a4a2a', quirks: ['upright'], accessory: 'scarecrow', accessoryColor: '#8a5a3a', accessoryColor2: '#c8453a' }, { act: 'hang', lod: 0 }),
];

export const STARS: Readonly<Record<string, Star>> = Object.fromEntries(ALL.map((s) => [s.def.id, s]));
export const STAR_IDS: readonly string[] = Object.keys(STARS);

/** Whoever a track means: a character from above, a cat of the roster, or a look of the track's own. */
export function starOf(who: string | CatLook, name: string): Star {
  if (typeof who !== 'string') return { def: { ...ROSTER[0], id: name, name, look: who }, act: 'idle', scale: 1, lod: 1 };
  const cat = ROSTER.find((c) => c.id === who), found = STARS[who] ?? (cat && { def: cat, act: 'idle' as const, scale: 1, lod: 1 as const }); if (!found) throw new Error(`k.star('${name}'): nobody is called '${who}'. There are ${STAR_IDS.join(', ')} and the cats of the roster.`); return found;
}
