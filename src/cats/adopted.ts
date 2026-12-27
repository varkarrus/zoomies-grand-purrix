// Cats that belong to somebody: what one can be made of, in words and in steps; a dozen typical ones to start from; whole new
// ones out of thin air; and reading them back from a save file that may contain anything at all.
// Plain data without DOM or three.js: the save file, the papers and the tools share it.
import type { CatDef, CatLook, CatStats, CatVoice, CoatPattern, Hex } from '../core/types.ts';
import { Rng } from '../core/rng.ts';

/** How many can live here. */
export const HOUSEFUL = 4;
/** What the five talents of every cat in the game add up to. */
export const TALENT = 15;
export const NAME_MAX = 12, BREED_MAX = 22, LINE_MAX = 62;

// ------------------------------------------------------------------------------------------------- steps

export type Dial = 'size' | 'chonk' | 'legs' | 'head' | 'ears' | 'earFold' | 'snout' | 'tail' | 'tailFluff' | 'fluff' | 'temper' | 'pitch' | 'formant' | 'rasp';
/** Every number of a cat in five steps with names. */
export const DIALS: Record<Dial, { label: string; at: readonly number[]; steps: readonly string[] }> = {
  size: { label: 'Size', at: [0.86, 0.93, 1, 1.08, 1.17], steps: ['Pocket', 'Small', 'Cat', 'Large', 'Unreasonable'] },
  chonk: { label: 'Chonk', at: [0.84, 0.92, 1.04, 1.24, 1.5], steps: ['Aerodynamic', 'Svelte', 'Regulation', 'Substantial', 'He comin'] },
  legs: { label: 'Legs', at: [0.5, 0.74, 0.96, 1.06, 1.14], steps: ['A rumour', 'Short', 'Sufficient', 'Long', 'Excessive'] },
  head: { label: 'Head', at: [0.95, 1.02, 1.1, 1.2, 1.33], steps: ['Streamlined', 'Small', 'Round', 'Rounder', 'Mostly head'] },
  ears: { label: 'Ears', at: [0.72, 0.86, 1.02, 1.22, 1.5], steps: ['Buttons', 'Small', 'Ears', 'Large', 'Satellite dishes'] },
  earFold: { label: 'Ear tips', at: [0, 0.25, 0.5, 0.75, 1], steps: ['Upright', 'Relaxed', 'Tipped', 'Folded', 'Off duty'] },
  snout: { label: 'Muzzle', at: [0.58, 0.78, 1, 1.12, 1.25], steps: ['Met a door', 'Short', 'Classic', 'Long', 'Noble'] },
  tail: { label: 'Tail', at: [0.42, 0.72, 1, 1.13, 1.27], steps: ['A suggestion', 'Short', 'One tail', 'Long', 'Arrives later'] },
  tailFluff: { label: 'Tail fluff', at: [0.45, 0.75, 1.05, 1.5, 2], steps: ['String', 'Slim', 'Normal', 'Duster', 'Second cat'] },
  fluff: { label: 'Fur', at: [0, 0.12, 0.35, 0.68, 1], steps: ['Velvet', 'Short', 'Plush', 'Long', 'On everything'] },
  temper: { label: 'Resting face', at: [-0.45, -0.24, 0, 0.2, 0.4], steps: ['Asleep, nearly', 'Drowsy', 'Awake', 'Unimpressed', 'Cross'] },
  pitch: { label: 'Pitch', at: [0.68, 0.84, 1, 1.22, 1.52], steps: ['Cello', 'Low', 'Middle', 'High', 'Door hinge'] },
  formant: { label: 'Sounds like', at: [0.82, 0.91, 1, 1.11, 1.25], steps: ['A large room', 'A big cat', 'A cat', 'A small cat', 'A thimble'] },
  rasp: { label: 'Gravel', at: [0, 0.18, 0.4, 0.62, 0.85], steps: ['None', 'A little', 'Some', 'A lot', 'All of it'] },
};
type Shape = Exclude<Dial, 'temper' | keyof CatVoice>;
const isVoice = (d: Dial): d is keyof CatVoice => d === 'pitch' || d === 'formant' || d === 'rasp';
export const dialValue = (c: CatDef, d: Dial): number => (isVoice(d) ? c.voice[d] : d === 'temper' ? (c.look.eyes.angry ?? 0) - (c.look.eyes.sleepy ?? 0) : c.look[d]);
/** The step a value is nearest to. */
export const stepOf = (d: Dial, v: number): number => DIALS[d].at.reduce((best, a, i, all) => (Math.abs(a - v) < Math.abs(all[best] - v) ? i : best), 0);
export function turn(c: CatDef, d: Dial, value: number): CatDef {
  if (isVoice(d)) return { ...c, voice: { ...c.voice, [d]: value } };
  if (d !== 'temper') return { ...c, look: { ...c.look, [d]: value } };
  const { angry: _a, sleepy: _s, ...eyes } = c.look.eyes; return { ...c, look: { ...c.look, eyes: { ...eyes, ...(value > 0.02 ? { angry: value } : value < -0.02 ? { sleepy: -value } : {}) } } };
}

// ----------------------------------------------------------------------------------------------- colours

export type Paint = readonly [hex: Hex, name: string];
/** Two rows of what cats come in, one row of what they do not. */
export const FURS: readonly Paint[] = [
  ['#fdf6ee', 'Snow'], ['#f3dfc1', 'Cream'], ['#f2b8a2', 'Bare skin'], ['#dfb384', 'Toast'], ['#f39a3d', 'Ginger'], ['#d9702c', 'Fox'], ['#a8683f', 'Cinnamon'],
  ['#947660', 'Brown'], ['#63463a', 'Chocolate'], ['#b9abb0', 'Lilac'], ['#c3cad3', 'Silver'], ['#8b9bb4', 'Blue, officially'], ['#5c6274', 'Slate'], ['#2a2735', 'Black'],
  ['#ff5f72', 'Strawberry'], ['#ff9fca', 'Blancmange'], ['#ffd84a', 'Custard'], ['#8fe0a8', 'Peppermint'], ['#45bfd0', 'Swimming pool'], ['#6f93ff', 'Biro'], ['#9b7bff', 'Grape'],
];
export const IRISES: readonly Paint[] = [
  ['#ffd23f', 'Gold'], ['#ffa01f', 'Amber'], ['#d9722e', 'Copper'], ['#c4b04a', 'Hazel'], ['#c4d94e', 'Gooseberry'], ['#8fd14f', 'Green'], ['#3dc977', 'Emerald'],
  ['#59c9d6', 'Aqua'], ['#3fa9f5', 'Blue'], ['#a9d8f7', 'Ice'], ['#9d7bff', 'Violet'], ['#ff7eb6', 'Pink'], ['#ff4a55', 'Red, as in photos'], ['#3a2c26', 'Pudding'],
];
export const NOSES: readonly Paint[] = [['#f28c8c', 'Pink'], ['#f5a9b8', 'Pale pink'], ['#c96f5a', 'Brick'], ['#7a4a3c', 'Chocolate'], ['#5d6980', 'Slate'], ['#4a3d63', 'Plum'], ['#2b2226', 'Liquorice']];
export const CLOTHS: readonly Paint[] = [
  ['#e2354a', 'Cherry'], ['#ff8a3d', 'Tangerine'], ['#ffd23f', 'Butter'], ['#4cb85c', 'Grass'], ['#1f7a5a', 'Bottle green'], ['#15b097', 'Teal'], ['#4aa8ff', 'Sky'],
  ['#2b4a8b', 'Navy'], ['#8e7dff', 'Lilac'], ['#ff7eb6', 'Pink'], ['#8b5a2b', 'Leather'], ['#ffffff', 'White'], ['#9aa3b5', 'Grey'], ['#20202a', 'Black'],
];

const HEX = /^#[0-9a-f]{6}$/i;
const parts = (h: Hex): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = (c: number[]): Hex => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const blend = (a: Hex, b: Hex, t: number): Hex => { const p = parts(a), q = parts(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
const light = (h: Hex): number => { const [r, g, b] = parts(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
const WHITE = '#fffaf0';
const warm = (h: Hex): boolean => { const [r, , b] = parts(h); return r - b > 0.12; };
/** The same fur further down the tail: darker and richer, or, where there is no darker, a little lighter. */
const deep = (h: Hex, t = 1): Hex => (light(h) < 0.2 ? blend(h, '#8a86a8', 0.26 * t) : blend(h, hex(parts(h).map((v) => v * v * 0.72 + v * 0.1)), t));
const pale = (h: Hex, t = 0.72): Hex => (light(h) < 0.2 ? blend(h, '#6c6488', 0.2 * t) : blend(h, '#fff6ea', t));

// ------------------------------------------------------------------------------------------------- coats

type Role = 'base' | 'second' | 'third' | 'belly' | 'socks';
type Coat = CatLook['coat'];
interface CoatKind { pattern: CoatPattern; name: string; wild?: true; roles: readonly (readonly [Role, string])[]; /** The whole coat from one colour; `m` is the fur the cat had before. */ from: (m: Hex) => Omit<Coat, 'pattern'> }
const FOUR = (marks: string): CoatKind['roles'] => [['base', 'Fur'], ['second', marks], ['belly', 'Belly'], ['socks', 'Socks']];
/** Every coat there is: its name, what its colours are called, and how to make a good one from a single colour. */
export const COATS = {
  solid: { pattern: 'solid', name: 'One colour', roles: [['base', 'Fur'], ['second', 'Back and ears'], ['belly', 'Belly']], from: (m) => ({ base: m, second: deep(m, 0.42), belly: pale(m, 0.3) }) },
  tabby: { pattern: 'tabby', name: 'Stripes', roles: FOUR('Stripes'), from: (m) => ({ base: m, second: deep(m), belly: pale(m), socks: pale(m) }) },
  tuxedo: { pattern: 'tuxedo', name: 'Dinner jacket', roles: [['base', 'Jacket'], ['second', 'Shirt'], ['socks', 'Socks']], from: (m) => ({ base: light(m) > 0.88 ? '#2a2735' : m, second: '#ffffff', socks: '#ffffff' }) },
  bicolor: { pattern: 'bicolor', name: 'Upstairs, downstairs', roles: [['base', 'Upstairs'], ['second', 'Downstairs']], from: (m) => ({ base: light(m) > 0.88 ? '#8b9bb4' : m, second: '#fff7ea' }) },
  calico: { pattern: 'calico', name: 'Calico', roles: [['base', 'Fur'], ['second', 'Patches'], ['third', 'More patches'], ['belly', 'Toes']], from: (m) => { const p = light(m) > 0.88 || light(m) < 0.25 ? '#ef8b34' : m; return { base: '#fff6e6', second: p, third: light(p) > 0.72 && warm(p) ? '#8d96a8' : '#3a3042', belly: '#fffaf0' }; } },
  tortie: { pattern: 'tortie', name: 'Tortoiseshell', roles: [['base', 'Fur'], ['second', 'Patches'], ['third', 'More patches'], ['belly', 'Belly'], ['socks', 'Socks']], from: (m) => { const p = light(m) > 0.88 || light(m) < 0.42 ? '#d98a43' : m; return { base: blend(p, '#3b2f33', 0.62), second: p, third: '#2f2a30', belly: blend(p, '#6b5a50', 0.55), socks: blend(p, '#3b2f33', 0.62) }; } },
  points: { pattern: 'points', name: 'Dipped in cocoa', roles: [['base', 'Fur'], ['second', 'Face and paws'], ['belly', 'Belly']], from: (m) => { const p = light(m) > 0.72 ? '#4f3a35' : light(m) < 0.2 ? '#3d2f33' : m; return { base: blend(p, '#fff2de', 0.86), second: p, belly: '#fff6ea' }; } },
  spotted: { pattern: 'spotted', name: 'Spots', roles: FOUR('Spots'), from: (m) => ({ base: m, second: deep(m), belly: pale(m), socks: pale(m) }) },
  rosettes: { pattern: 'rosettes', name: 'Leopard, partly', roles: [['base', 'Fur'], ['second', 'Rings'], ['third', 'Inside the rings'], ['belly', 'Belly']], from: (m) => ({ base: m, second: light(m) < 0.2 ? deep(m) : blend(deep(m), '#1d1016', 0.55), third: deep(m, 0.45), belly: pale(m) }) },
  hairless: { pattern: 'hairless', name: 'No coat', roles: [['base', 'Skin'], ['second', 'Blushes'], ['belly', 'Belly']], from: (m) => { const s = blend(m, '#f2b8a2', light(m) < 0.3 ? 0.35 : 0.72); return { base: s, second: blend(s, '#c4506a', 0.34), belly: pale(s, 0.4) }; } },
  chimera: { pattern: 'bicolor', name: 'Half and half', wild: true, roles: [['base', 'One half'], ['second', 'The other half'], ['belly', 'Shirt']], from: (m) => { const a = light(m) < 0.3 ? m : '#23202b', b = light(m) < 0.3 ? '#f08a3c' : m; return { base: a, second: b, third: a, belly: '#fff2df' }; } },
  cosmic: { pattern: 'cosmic', name: 'Outer space', wild: true, roles: [['base', 'Night'], ['second', 'Clouds'], ['third', 'Other clouds']], from: () => ({ base: '#2a1458', second: '#ff6fd8', third: '#4de1ff', belly: '#5a2ca0' }) },
  gold: { pattern: 'gold', name: 'Gilded', wild: true, roles: [['base', 'Glaze'], ['second', 'Shade'], ['third', 'Lacquer']], from: () => ({ base: '#ffc933', second: '#e08e0b', third: '#d62839', belly: '#fff1b8' }) },
  cardboard: { pattern: 'cardboard', name: 'Cardboard', wild: true, roles: [['base', 'Card'], ['second', 'Edges'], ['third', 'Felt pen'], ['belly', 'Creases']], from: () => ({ base: '#c99a62', second: '#8a6136', third: '#2b2b2b', belly: '#d9b27f' }) },
} satisfies Record<string, CoatKind>;
export type CoatId = keyof typeof COATS;
export const COAT_IDS = Object.keys(COATS) as CoatId[];
export const coatKind = (id: CoatId): CoatKind => COATS[id];
export const coatOf = (l: CatLook): CoatId => (l.coat.pattern === 'bicolor' && l.coat.third ? 'chimera' : l.coat.pattern as CoatId); // the coats of the four from the expansion are not for adoption
/** The colour people would name first. */
export const furOf = (l: CatLook): Hex => l.coat[l.coat.pattern === 'calico' || l.coat.pattern === 'tortie' || l.coat.pattern === 'points' ? 'second' : 'base'] ?? l.coat.base;

/** Another kind of coat in the cat's own colour. Cardboard cats are folded, not grown. */
export function recoat(l: CatLook, id: CoatId, fur: Hex = furOf(l)): CatLook {
  const quirks = (l.quirks ?? []).filter((q) => q !== 'paper' && (q !== 'googly' || coatOf(l) !== 'cardboard')); if (id === 'cardboard') quirks.push('paper', 'googly');
  return blendIn(l, { ...l, coat: { pattern: COATS[id].pattern, ...coatKind(id).from(fur) }, quirks });
}
/** Paints one part. With new fur everything else follows, except white boots and whatever somebody has chosen a pot for. */
export function dyePart(l: CatLook, role: Role, to: Hex): CatLook {
  const id = coatOf(l), coat = { ...l.coat, [role]: to }, picked = (h?: Hex): boolean => h === WHITE || FURS.some(([f]) => f === h);
  if (role === 'base' && id !== 'chimera' && furOf(l) === l.coat.base) { const now = coatKind(id).from(to); for (const r of ['second', 'third', 'belly', 'socks'] as const) if (now[r] && !picked(l.coat[r])) coat[r] = now[r]; }
  if (id === 'chimera') coat.third = coat.base; return blendIn(l, { ...l, coat });
}
/** The coats that nobody in the cast has, on one of them. A coat is a shader, and the loading screen should have met them all. */
export const spareCoats = (cast: readonly CatDef[]): CatDef[] => COAT_IDS.filter((id) => !cast.some((c) => coatOf(c.look) === id)).map((id) => ({ ...cast[0], look: recoat(cast[0].look, id) }));

// ------------------------------------------------------------------------------------------------ extras

type Quirk = NonNullable<CatLook['quirks']>[number];
/** Small things that make it that one cat. A scar is not a quirk in the data, but nobody has to know. */
export const MARKS: readonly (readonly [Exclude<Quirk, 'paper' | 'upright' | 'fins'> | 'scar', string])[] = [
  ['sock', 'One white paw'], ['locket', 'A spot on the chest'], ['tip', 'A white tail tip'], ['tornear', 'A tear in one ear'], ['scar', 'A scar with a story'], ['kink', 'A kink in the tail'],
  ['lashes', 'Eyelashes'], ['liner', 'Eyeliner'], ['smile', 'Always smiling'], ['cowlick', 'A tuft that will not lie down'], ['lynx', 'Pointy ear tips'], ['googly', 'Googly eyes'],
];
/** The marks that are fur of another colour. */
export const PATCHES = ['sock', 'locket', 'tip'] as const;
export type Patch = (typeof PATCHES)[number];
/** What that colour is: white, or, where the cat is white already, whatever it is elsewhere. */
export function patchOf(l: CatLook, m: Patch): Hex {
  const c = l.coat, p = c.pattern, there = m === 'sock' ? c.socks ?? (p === 'points' || p === 'bicolor' && !c.third ? c.second : p === 'calico' ? c.belly : c.base) : m === 'locket' ? (p === 'tuxedo' || p === 'bicolor' && !c.third ? c.second : c.belly) : p === 'tuxedo' || p === 'solid' ? c.second : c.base;
  return light(there ?? c.base) < 0.8 ? WHITE : [furOf(l), c.third, '#4a4552'].find((h): h is Hex => !!h && light(h) < 0.72)!;
}
/** A white mark on fur that has turned white is gone. It does not become a black one. */
const blendIn = (was: CatLook, l: CatLook): CatLook => { const gone: string[] = PATCHES.filter((m) => was.quirks?.includes(m) && patchOf(was, m) === WHITE && patchOf(l, m) !== WHITE); return gone.length ? { ...l, quirks: l.quirks!.filter((q) => !gone.includes(q)) } : l; };
export const hasMark = (l: CatLook, m: (typeof MARKS)[number][0]): boolean => (m === 'scar' ? !!l.scar : l.quirks?.includes(m) ?? false);
export function mark(l: CatLook, m: (typeof MARKS)[number][0], on: boolean): CatLook {
  if (m === 'scar') { const { scar: _, ...rest } = l; return on ? { ...rest, scar: true } : rest; }
  return { ...l, quirks: on ? [...(l.quirks ?? []), m] : (l.quirks ?? []).filter((q) => q !== m) };
}

/** The wardrobe in words: name, usual colours, and what the colours are for (none = it comes as it is). */
export const CLOTHES: Record<string, { name: string; colours: readonly (readonly [Hex, string])[] }> = {
  bandana: { name: 'Bandana', colours: [['#e2354a', 'Cloth']] }, bowtie: { name: 'Bow tie', colours: [['#d7263d', 'Silk']] }, bell: { name: 'Bell', colours: [['#e63950', 'Ribbon'], ['#ffd23f', 'Bell']] },
  scarf: { name: 'Scarf', colours: [['#2a6f97', 'Wool'], ['#f7f7ff', 'Stripes']] }, sweater: { name: 'Jumper', colours: [['#2fae7a', 'Wool'], ['#fff3d6', 'Pattern']] }, pearls: { name: 'Pearls', colours: [['#ffffff', 'Pearls'], ['#c77dff', 'Stone']] },
  moon: { name: 'Moon collar', colours: [['#8e7dff', 'Collar'], ['#ffe14d', 'Moon']] }, goggles: { name: 'Goggles', colours: [['#8b5a2b', 'Strap'], ['#ffb627', 'Glass']] }, headband: { name: 'Headband', colours: [['#15b097', 'Band'], ['#ffe066', 'Badge']] },
  propeller: { name: 'Propeller hat', colours: [['#ff5d73', 'Hat'], ['#ffd23f', 'More hat']] }, monocle: { name: 'Monocle', colours: [['#c9a227', 'Frame'], ['#ffffff', 'Collar']] }, eyepatch: { name: 'Eyepatch', colours: [['#20202a', 'Patch'], ['#b3303f', 'Neckerchief']] },
  luckybib: { name: 'Lucky bib', colours: [['#d62839', 'Bib'], ['#ffe066', 'Coin']] }, toast: { name: 'Slice of toast', colours: [['#f3c98b', 'Bread']] }, tape: { name: 'Parcel tape', colours: [['#e9d8a6', 'Tape']] }, ring: { name: 'Planet ring', colours: [['#ffe066', 'Ring'], ['#ff6fd8', 'Dust']] },
};
export function wear(l: CatLook, id: string | null, c1?: Hex, c2?: Hex): CatLook {
  const { accessory: _a, accessoryColor: _1, accessoryColor2: _2, ...bare } = l, k = id ? CLOTHES[id]?.colours : undefined; if (!id || !k) return bare;
  return { ...bare, accessory: id, accessoryColor: c1 ?? k[0][0], ...(k[1] ? { accessoryColor2: c2 ?? k[1][0] } : {}) };
}

// ----------------------------------------------------------------------------------------------- talents

export type Talent = keyof CatStats;
export const TALENTS: readonly Talent[] = ['speed', 'accel', 'handling', 'leap', 'weight'];
export const spent = (s: CatStats): number => TALENTS.reduce((n, k) => n + s[k], 0);
/** Halves between 1 and 5 that add up to fifteen, as near to `want` as can be: nobody is better than anybody. */
export function fair(want: Partial<Record<Talent, unknown>>): CatStats {
  const s = Object.fromEntries(TALENTS.map((k) => { const v = Number(want[k]); return [k, Number.isFinite(v) ? Math.min(5, Math.max(1, Math.round(v * 2) / 2)) : 3]; })) as unknown as CatStats;
  for (let over = spent(s) - TALENT; over; over = spent(s) - TALENT) { const d = over > 0 ? -0.5 : 0.5, k = TALENTS.reduce((a, b) => (over > 0 ? s[b] > s[a] : s[b] < s[a]) ? b : a); s[k] += d; }
  return s;
}

// ------------------------------------------------------------------------------------------------- words

export const NAMES: readonly string[] = `Moss Pickle Mabel Gravy Olive Monday Custard Socks Pepper Tuna Waffles Professor Beans Dumpling Toast Marmalade Crumpet Nigel Susan Kevin Brian Gary Doris Mildred Agnes Edith
Gerald Barnaby Clementine Ziggy Mochi Tofu Nori Wasabi Ramen Udon Kimchi Pretzel Nacho Churro Bagel Muffin Scone Trifle Parsnip Turnip Radish Sprout Basil Sage Juniper Hazel Maple Willow Fern Clover Poppy Daisy
Pebble Flint Pluto Cosmo Comet Apollo Luna Stella Nova Echo Shadow Smudge Inky Soot Cinder Ember Smokey Misty Button Mittens Whiskers Tiger Leo Felix Oscar Milo Charlie Max Oliver George Arthur Winston Humphrey
Reginald Colin Derek Trevor Keith Linda Pam Sheila Brenda Margaret Beatrix Cordelia Ophelia Hamlet Macbeth Captain Major Duke Baron Contessa Doctor Judge Bishop Nugget Peanut Cashew Pistachio Walnut Fig Plum Peaches
Mango Kiwi Lemon Truffle Fudge Toffee Caramel Cocoa Latte Mocha Espresso Pudding Jelly Marzipan Spud Chips Gnocchi Pesto Ravioli Dave Sunday Thursday Teapot Doorbell Bernard Hercules Mister Potato Otto Freya`.split(/\s+/);

export const LINES: readonly string[] = [
  'Was not consulted about any of this.', 'Knows what it did. Would do it again.', 'Has read the rules. Sat on them.', 'Faster when nobody is watching.', 'Fell off the sofa once. We do not talk about it.',
  'Runs on spite and small biscuits.', 'Considers the finish line a suggestion.', 'Owns the chair. All of the chairs.', 'Would like a word with the moon.', 'Took the corner personally.',
  'Thinks the vacuum cleaner started it.', 'Can hear a tin from two gardens away.', 'In a hurry. Has forgotten why.', 'Has a plan. The plan is the curtains.', 'Arrived one day. Stayed. Took over.',
  'Asked to come in. Asked to go out. Asked to come in.', 'Brought you something. Do not look yet.', 'Once caught a fly. Still mentions it.', 'Sleeps nineteen hours. Races the other five.', 'Sat on the map. Now we are all lost.',
  'It is all fluff. Please stop asking.', 'The neighbours think its name is Kevin.', 'Has two dinners at two addresses.', 'Does its own stunts. Not on purpose.', 'Wakes up at five. So do you.',
  'Likes you. Will deny it.', 'Takes closed doors personally.', 'Learned to drift on laminate.', 'Was a kitten once. Got it over with.', 'Keeps one sock. Will not say whose.',
  'Has seen the top of the fridge.', 'Answers to nothing. Comes for cheese.', 'Loves boxes. Distrusts what came in them.', 'Winning is fine. Being warm is better.', 'Screamed at a wall last night. The wall knows why.',
  'Quiet. Soft. Directly in the way.', 'Is friends with the postman. Tells nobody.', 'Has never paid rent.', 'Knocked it over. It had been asking for it.', 'Listed as the owner on several documents.',
  'Slower on Mondays. Do not bring it up.', 'Came with the house.', 'Takes the stairs as an insult.', 'Stood in the paint. Sees no problem.', 'Saw a bird last spring. Still thinking about it.',
  'The paw prints on the ceiling are unrelated.', 'Has strong views about the other bowl.', 'Purrs like a fridge. Corners like one.', 'Invited to the meeting. Sat on the laptop.', 'Practises at three in the morning.',
  'Already knew you would pick it.', 'Trains by falling off things.', 'Retired from mice. Available for racing.', 'Keeps the bed warm. Keeps the bed.', 'Will race for tuna. Will also not race for tuna.',
  'Looks at you. Looks at the glass. Looks at you.', 'Not lost. Early.', 'Has been told no. Is still considering it.', 'Bit the trophy to see if it was real.', 'Leaves hair as a signature.',
];

/** The colour as one would say it to the vet on the telephone. */
const shade = (h: Hex): 'black' | 'white' | 'grey' | 'cream' | 'ginger' | 'brown' | 'odd' => {
  const [r, g, b] = parts(h), l = light(h), most = Math.max(r, g, b), depth = most - Math.min(r, g, b), turn = (g - b) / (r - b);
  if (l < 0.24 && depth < 0.3) return 'black'; if (l > 0.93 || (l > 0.85 && depth < 0.08)) return 'white'; if (depth < 0.2 && !warm(h)) return 'grey';
  return r === most && turn > 0.15 && turn < 0.7 ? (depth > 0.5 ? 'ginger' : l > 0.68 ? 'cream' : 'brown') : 'odd';
};
/** What it says on the tape: good guesses first, then what is true of any cat. */
export function breedsFor(l: CatLook): string[] {
  const id = coatOf(l), long = l.fluff > 0.55, c = shade(furOf(l)), black = c === 'black', grey = c === 'grey', [r, g, b] = parts(furOf(l)), out: string[] = [];
  const add = (when: boolean, ...names: string[]): void => { if (when) out.push(...names); };
  add(id === 'hairless', 'Sphynx', 'Bald on Purpose'); add(id === 'cardboard', 'Double Corrugated'); add(id === 'gold', 'Mantelpiece'); add(id === 'cosmic', 'Short Galactic', 'Milky Way Longhair'); add(id === 'chimera', 'Two Cats, Officially');
  add(l.earFold > 0.4 && id !== 'cardboard', 'Scottish Fold'); add(l.legs < 0.62, 'Munchkin', 'Low Rider'); add(id === 'points', long ? 'Birman, More or Less' : 'Siamese, Roughly'); add(id === 'rosettes', 'Bengal', 'Leopard (Mini)'); add(id === 'spotted', 'Egyptian Mau');
  add(id === 'calico', 'Calico', 'Committee Cat'); add(id === 'tortie', 'Tortoiseshell', 'Tortie, With Views'); add(id === 'tuxedo', black ? 'Tuxedo' : 'Dinner Guest', 'Kitchen Penguin'); add(id === 'bicolor', black ? 'Cow Cat' : c === 'ginger' || c === 'cream' ? 'Marmalade and Milk' : c === 'brown' ? 'Tea, With Milk' : 'Half and Half', 'Turkish Van'); add(long && l.snout < 0.7, 'Persian, Allegedly');
  add(id === 'tabby' && long && l.size > 1.05, 'Maine Coon'); add(id === 'tabby', { black: 'Ghost Tabby', white: light(l.coat.second ?? WHITE) > 0.6 ? 'Tabby, Faintly' : 'Silver Tabby', grey: 'Grey Tabby', cream: 'Cream Tabby', ginger: 'Orange Tabby', brown: 'Brown Tabby', odd: 'Tabby, Technically' }[c], 'Mackerel Tabby'); add(id === 'solid' && black, 'Black Cat', 'House Panther'); add(id === 'solid' && grey && l.chonk > 1.15, 'British Shorthair');
  add(id === 'solid' && grey && !long, 'Russian Blue'); add(id === 'solid' && c === 'white', 'White Cat', 'Polar Shorthair'); add(id === 'solid' && c === 'cream', 'Cream, Full Fat'); add(id === 'solid' && c === 'ginger', 'Ginger, All Over'); add(id === 'solid' && c === 'brown', 'Cocoa, No Sugar'); add(id === 'solid' && c === 'odd', b > r && b > g ? 'Russian Blue, Very' : 'Limited Edition'); add(long, 'Domestic Longhair', 'Kitchen Longhair');
  return [...new Set([...out, long ? 'Hair, With Cat' : 'Domestic Shorthair', 'House Cat', 'Of No Fixed Breed', 'Garden Variety', 'Windowsill Shorthair', 'Second-hand Cat', 'Stray, Retired', 'Mostly Cat', 'Airing Cupboard Cat', 'Keyboard Warmer', 'Cat, Standard'])];
}

// ------------------------------------------------------------------------------------- the usual suspects

const plain = (over: Partial<CatLook> & Pick<CatLook, 'coat' | 'eyes' | 'nose'>): CatLook => ({ size: 1, chonk: 1.04, legs: 0.96, head: 1.06, ears: 1.02, earFold: 0, snout: 1, tail: 1, tailFluff: 1.05, fluff: 0.2, quirks: [], ...over });
const coat = (id: CoatId, fur: Hex, over: Partial<Coat> = {}): Coat => ({ pattern: COATS[id].pattern, ...coatKind(id).from(fur), ...over });
const sort = (label: string, line: string, breed: string, look: CatLook, stats: Partial<CatStats> = {}, voice: Partial<CatVoice> = {}) => ({ label, line, breed, look, stats: fair(stats), voice: { pitch: 1, formant: 1, rasp: 0.12, ...voice } });
/** Most real cats are one of these. `line` is what the shelter says about them. */
export const USUAL = [
  sort('Black', 'Absorbs light, heat and chairs.', 'Black Cat', plain({ chonk: 0.98, coat: coat('solid', '#2a2735'), eyes: { left: '#ffd23f' }, nose: '#4a3d63' }), { speed: 3.5, handling: 3.5, weight: 2 }, { pitch: 0.92 }),
  sort('Black and white', 'Overdressed for every occasion.', 'Tuxedo', plain({ coat: coat('tuxedo', '#2a2735'), eyes: { left: '#c4d94e' }, nose: '#f28c8c' }), { handling: 3.5, accel: 2.5 }),
  sort('Ginger', 'One thought at a time, at most.', 'Orange Tabby', plain({ chonk: 1.12, head: 1.1, coat: coat('tabby', '#f39a3d'), eyes: { left: '#ffa01f' }, nose: '#f28c8c' }), { speed: 3, weight: 3.5, handling: 2.5 }, { pitch: 1.08 }),
  sort('Grey tabby', 'There is one on every street.', 'Grey Tabby', plain({ coat: coat('tabby', '#a3a9b4', { second: '#555b6a' }), eyes: { left: '#8fd14f' }, nose: '#c96f5a' })),
  sort('Brown tabby', 'The original. Accept no kittens.', 'Brown Tabby', plain({ chonk: 1.08, fluff: 0.3, coat: coat('tabby', '#947660', { second: '#4a352c', belly: '#e3cdb0', socks: '#f2e6d3' }), eyes: { left: '#c4d94e' }, nose: '#c96f5a', quirks: ['liner'] }), { weight: 3.5, accel: 2.5 }, { rasp: 0.25 }),
  sort('Tortoiseshell', 'Has opinions in three colours.', 'Tortoiseshell', plain({ size: 0.95, chonk: 0.98, coat: coat('tortie', '#d98a43'), eyes: { left: '#ffa01f', angry: 0.2 }, nose: '#7a4a3c' }), { accel: 4, weight: 2 }, { pitch: 1.15, rasp: 0.35 }),
  sort('Calico', 'Never wrong. Ask her.', 'Calico', plain({ size: 0.95, chonk: 1, coat: coat('calico', '#ef8b34'), eyes: { left: '#8fd14f' }, nose: '#f5a9b8' }), { accel: 3.5, weight: 2.5 }, { pitch: 1.16, formant: 1.06 }),
  sort('White', 'Visible on every garment you own.', 'White Cat', plain({ coat: coat('solid', '#fdf6ee', { second: '#f1e2da' }), eyes: { left: '#3fa9f5' }, nose: '#f5a9b8' }), { handling: 3.5, weight: 2.5 }),
  sort('Siamese-ish', 'Will discuss it. At length.', 'Siamese, Roughly', plain({ chonk: 0.86, legs: 1.1, head: 0.98, ears: 1.24, snout: 1.14, tail: 1.14, tailFluff: 0.72, fluff: 0.05, coat: coat('points', '#4f3a35'), eyes: { left: '#3fa9f5' }, nose: '#7a4a3c', quirks: ['liner'] }), { handling: 4.5, weight: 1.5, accel: 2.5 }, { pitch: 1.1, rasp: 0.6 }),
  sort('Grey', 'Velvet, with a cat inside.', 'British Shorthair', plain({ size: 1.04, chonk: 1.3, legs: 0.78, head: 1.18, ears: 0.84, snout: 0.8, tail: 0.86, tailFluff: 1.3, fluff: 0.35, coat: coat('solid', '#8b9bb4'), eyes: { left: '#ffa01f' }, nose: '#5d6980' }), { speed: 3.5, accel: 1.5, weight: 5, leap: 2, handling: 3 }, { pitch: 0.78, formant: 0.9 }),
  sort('Long-haired grey', 'Mostly weather.', 'Domestic Longhair', plain({ size: 1.04, chonk: 1.12, legs: 0.86, head: 1.1, ears: 0.92, snout: 0.9, tailFluff: 1.95, fluff: 0.95, coat: coat('solid', '#8c919f', { second: '#6d7282', belly: '#c9ccd6' }), eyes: { left: '#c4d94e' }, nose: '#5d6980' }), { speed: 3.5, weight: 4, accel: 2 }, { pitch: 0.88, formant: 0.92 }),
  sort('Ginger and white', 'Half sunshine, half spilled milk.', 'Marmalade and Milk', plain({ chonk: 1.1, coat: coat('bicolor', '#f0974a'), eyes: { left: '#c4b04a' }, nose: '#f28c8c' }), { leap: 3.5, handling: 2.5 }),
] as const;

/** A cat with papers but no name yet. */
export const fromShelf = (i: number, id: string): CatDef => { const s = USUAL[i]; return { id, name: '', breed: s.breed, tagline: LINES[(i * 7 + 2) % LINES.length], stats: s.stats, voice: s.voice, look: s.look }; };

// ------------------------------------------------------------------------------------------- surprise me

type Span = readonly [number, number];
interface Sort { odds: number; coats: Partial<Record<CoatId, number>>; furs: readonly string[]; eyes: readonly string[]; dials: Partial<Record<Shape, Span>>; quirks?: Partial<Record<Exclude<Quirk, 'paper'>, number>> }
const NATURAL = ['Snow', 'Cream', 'Toast', 'Ginger', 'Ginger', 'Fox', 'Cinnamon', 'Brown', 'Brown', 'Chocolate', 'Lilac', 'Silver', 'Blue, officially', 'Slate', 'Black', 'Black'], WARM_EYES = ['Gold', 'Amber', 'Copper', 'Hazel', 'Gooseberry', 'Green', 'Emerald'];
/** Kinds of cats that exist, as ranges of steps (0..4), and one or two that do not. */
const SORTS: readonly Sort[] = [
  { odds: 9, coats: { tabby: 5, tuxedo: 3, bicolor: 3, solid: 3, calico: 2, tortie: 2, spotted: 1 }, furs: NATURAL, eyes: WARM_EYES, dials: { size: [1, 3], chonk: [1, 3], legs: [1.6, 3], head: [1, 3], ears: [1, 3], snout: [1.5, 3], tail: [1, 4], tailFluff: [1, 3], fluff: [0.5, 2.4] }, quirks: { cowlick: 0.18, tornear: 0.1, kink: 0.08, liner: 0.2, lashes: 0.14, smile: 0.06, sock: 0.09, locket: 0.14, tip: 0.1 } }, // the cat next door
  { odds: 3, coats: { tabby: 4, solid: 3, tuxedo: 1, tortie: 1, bicolor: 2 }, furs: ['Cream', 'Ginger', 'Brown', 'Silver', 'Blue, officially', 'Slate', 'Black', 'Snow'], eyes: ['Gold', 'Amber', 'Gooseberry', 'Green', 'Copper'], dials: { size: [2.4, 4], chonk: [2, 3.4], legs: [1.4, 3], head: [1, 2.6], ears: [1.4, 3.4], snout: [1.8, 4], tail: [2, 4], tailFluff: [3, 4], fluff: [3, 4] }, quirks: { lynx: 0.55, cowlick: 0.1, locket: 0.15 } }, // forest
  { odds: 2, coats: { solid: 5, points: 2, tabby: 1, bicolor: 1 }, furs: ['Snow', 'Cream', 'Lilac', 'Silver', 'Blue, officially', 'Ginger', 'Black'], eyes: ['Blue', 'Copper', 'Amber', 'Green'], dials: { size: [1.6, 3], chonk: [2.4, 3.6], legs: [0.6, 1.6], head: [2.4, 4], ears: [0, 1], snout: [0, 0.8], tail: [1, 2], tailFluff: [3, 4], fluff: [3.2, 4] }, quirks: { lashes: 0.35 } }, // cushion
  { odds: 2, coats: { points: 5, solid: 2, spotted: 1 }, furs: ['Chocolate', 'Blue, officially', 'Lilac', 'Cinnamon', 'Slate', 'Ginger'], eyes: ['Blue', 'Blue', 'Ice', 'Aqua'], dials: { size: [1, 2.4], chonk: [0, 1], legs: [2.4, 4], head: [0, 1.4], ears: [2.6, 4], snout: [2.4, 4], tail: [2.6, 4], tailFluff: [0.4, 1.4], fluff: [0, 0.8] }, quirks: { liner: 0.5, kink: 0.1 } }, // opera
  { odds: 2, coats: { solid: 5, tabby: 1, bicolor: 1 }, furs: ['Blue, officially', 'Blue, officially', 'Lilac', 'Cream', 'Black', 'Chocolate'], eyes: ['Amber', 'Copper', 'Gold'], dials: { size: [2, 3.4], chonk: [3, 4], legs: [0.6, 1.4], head: [3, 4], ears: [0, 1.2], earFold: [0, 0], snout: [0.6, 1.6], tail: [0.8, 1.8], tailFluff: [2, 3], fluff: [1.4, 2.4] } }, // boulder
  { odds: 1.4, coats: { solid: 2, tabby: 3, bicolor: 2, calico: 1 }, furs: ['Cream', 'Ginger', 'Silver', 'Blue, officially', 'Brown', 'Snow'], eyes: ['Gold', 'Amber', 'Copper', 'Green'], dials: { size: [1.4, 2.6], chonk: [2, 3.2], legs: [1.2, 2.2], head: [2.6, 3.8], ears: [0.6, 1.4], earFold: [2.6, 4], snout: [0.8, 1.8], tail: [1.4, 2.6], tailFluff: [2, 3], fluff: [1.4, 2.6] } }, // owl
  { odds: 1.6, coats: { rosettes: 4, spotted: 3 }, furs: ['Toast', 'Ginger', 'Brown', 'Silver', 'Cream'], eyes: ['Emerald', 'Green', 'Gold', 'Aqua'], dials: { size: [2, 3.4], chonk: [0.4, 1.6], legs: [2.4, 4], head: [0, 1.2], ears: [1.4, 2.4], snout: [2, 3.6], tail: [2, 3], tailFluff: [1, 2], fluff: [0, 1] }, quirks: { liner: 0.6 } }, // small leopard
  { odds: 1.2, coats: { bicolor: 3, tabby: 3, calico: 2, tuxedo: 2 }, furs: ['Ginger', 'Brown', 'Black', 'Toast', 'Blue, officially'], eyes: ['Aqua', 'Green', 'Gold', 'Blue'], dials: { size: [0, 1.4], chonk: [1.8, 3], legs: [0, 0.6], head: [3, 4], ears: [2, 3.4], snout: [1, 2], tail: [1.4, 2.4], tailFluff: [1.6, 2.6], fluff: [1, 2.4] } }, // close to the ground
  { odds: 0.8, coats: { hairless: 1 }, furs: ['Bare skin', 'Bare skin', 'Slate', 'Lilac', 'Toast'], eyes: ['Aqua', 'Ice', 'Gold', 'Green'], dials: { size: [0.6, 2], chonk: [0, 2.4], legs: [2, 3.6], head: [1, 2], ears: [3.4, 4], snout: [1.2, 2.2], tail: [2, 3.6], tailFluff: [0, 0], fluff: [0, 0] } }, // peach
  { odds: 0.7, coats: { cosmic: 3, gold: 2, cardboard: 2, chimera: 3 }, furs: ['Black', 'Ginger', 'Silver'], eyes: ['Gold', 'Ice', 'Aqua', 'Pink', 'Violet'], dials: { size: [1, 3], chonk: [1, 3], legs: [1, 3], head: [1.4, 3.4], ears: [1, 3], snout: [1, 2.4], tail: [1.6, 3.4], tailFluff: [1.4, 3.4], fluff: [0.4, 2.8] } }, // where did you get that
  { odds: 0.9, coats: { solid: 3, tabby: 3, tuxedo: 2, points: 1 }, furs: ['Strawberry', 'Blancmange', 'Custard', 'Peppermint', 'Swimming pool', 'Biro', 'Grape'], eyes: ['Gold', 'Aqua', 'Ice', 'Pink', 'Emerald'], dials: { size: [1, 3], chonk: [1, 3.4], legs: [1, 3], head: [1.4, 3.4], ears: [1, 3], snout: [1, 2.6], tail: [1.4, 3.6], tailFluff: [1.4, 3.6], fluff: [0.4, 3] }, quirks: { smile: 0.15, sock: 0.12, tip: 0.12 } }, // from the catalogue
];
const named = (list: readonly Paint[], name: string): Hex => list.find((p) => p[1] === name)![0];
const odds = <T extends string>(r: Rng, of: Partial<Record<T, number>>): T => { const keys = Object.keys(of) as T[]; return r.weighted(keys, keys.map((k) => of[k] ?? 0)); };
/** A value between two steps of a dial. */
const along = (d: Dial, x: number): number => { const { at } = DIALS[d], i = Math.min(3, Math.max(0, Math.floor(x))); return Math.round((at[i] + (at[i + 1] - at[i]) * (Math.min(4, x) - i)) * 1000) / 1000; };

/** A whole new cat, name included. Every one of them could walk past the window; now and then you would look twice. */
export function surprise(seed: number, id: string): CatDef {
  const r = new Rng(seed), s = r.weighted(SORTS, SORTS.map((x) => x.odds)), kind = odds(r, s.coats), fur = named(FURS, r.pick(s.furs)), dim = light(fur) < 0.24, shape = {} as Record<Shape, number>;
  for (const d of ['size', 'chonk', 'legs', 'head', 'ears', 'earFold', 'snout', 'tail', 'tailFluff', 'fluff'] as const) { const [lo, hi] = s.dials[d] ?? [0, 0]; shape[d] = along(d, r.range(lo, hi)); }
  const eye = named(IRISES, kind === 'points' ? r.pick(['Blue', 'Blue', 'Ice']) : r.pick(s.eyes)), pink = kind === 'calico' || kind === 'bicolor' || kind === 'tuxedo' || light(fur) > 0.8;
  const nose = kind === 'points' ? (light(fur) < 0.5 ? fur : '#f28c8c') : dim && kind === 'solid' ? r.pick(['#4a3d63', '#2b2226']) : pink ? r.pick(['#f28c8c', '#f5a9b8']) : warm(fur) ? r.pick(['#f28c8c', '#c96f5a', '#c96f5a']) : r.pick(['#c96f5a', '#5d6980', '#f28c8c']);
  let look = recoat({ ...shape, coat: { pattern: 'solid', base: fur, second: fur }, eyes: { left: eye }, nose }, kind, fur); const quirks = s.quirks ?? {};
  for (const [q, p] of Object.entries(quirks) as [Exclude<Quirk, 'paper' | 'upright' | 'fins'>, number][]) if (r.chance(p) && (!PATCHES.includes(q as Patch) || patchOf(look, q as Patch) === WHITE)) look = mark(look, q, true);
  if (r.chance(light(look.coat.base) > 0.85 && kind !== 'points' ? 0.2 : 0.03) && kind !== 'cardboard') look.eyes.right = look.eyes.left === '#3fa9f5' ? '#ffd23f' : '#3fa9f5'; // white cats, mostly
  if (r.chance(0.35)) { const v = r.pick([-0.4, -0.24, 0.18, 0.2, 0.36]); if (v < 0) look.eyes.sleepy = -v; else look.eyes.angry = v; }
  if ((kind === 'tabby' || kind === 'spotted') && r.chance(0.3)) look.coat = { ...look.coat, belly: WHITE, socks: WHITE }; // white boots
  if (kind !== 'cardboard' && r.chance(0.62)) { // dressed to match: nothing in the colour of the fur
    const what = odds(r, { bandana: 5, bowtie: 4, bell: 5, scarf: look.fluff > 0.6 ? 2 : 3, sweater: kind === 'hairless' ? 8 : 1, pearls: 2, moon: 2, goggles: 2, headband: 2, propeller: 1.4, monocle: 1.4, eyepatch: 0.8, luckybib: 0.8, toast: 0.5, ring: kind === 'cosmic' ? 5 : 0.2 }), far = CLOTHS.filter(([h]) => apart(h, look.coat.base) > 0.42 && apart(h, look.coat.second) > 0.3);
    const c1 = r.pick(far.length ? far : CLOTHS)[0]; look = wear(look, what, what === 'toast' || what === 'ring' || what === 'pearls' || r.chance(0.25) ? undefined : c1); if (look.accessoryColor2 && apart(look.accessoryColor!, look.accessoryColor2) < 0.35) look.accessoryColor2 = light(look.accessoryColor!) > 0.6 ? '#2b4a8b' : '#fff3d6';
  }
  const heavy = (shape.chonk - 1.04) * 3 + (shape.size - 1) * 5, long = (shape.legs - 0.92) * 3, nudge = (): number => r.range(-0.8, 0.8);
  const stats = fair({ speed: 3 + heavy * 0.6 + long * 0.5 + nudge(), accel: 3 - heavy * 1.1 - long * 0.5 + nudge(), handling: 3 - heavy * 0.5 + (shape.tail - 1) * 1.5 + nudge(), leap: 3 - heavy * 0.4 + long + nudge(), weight: 2.8 + heavy * 1.7 + nudge() });
  const small = (1 - shape.size) * 1.6 + (1.04 - shape.chonk) * 0.35, voice = { pitch: clamp(1 + small + r.gauss() * 0.16, 0.66, 1.55), formant: clamp(1 + small * 0.6 + r.gauss() * 0.06, 0.82, 1.25), rasp: clamp(0.18 + r.gauss() * 0.3 + (kind === 'points' ? 0.25 : 0), 0, 0.85) };
  return { id, name: r.pick(NAMES), breed: r.pick(breedsFor(look).slice(0, 4)), tagline: r.pick(LINES), stats, voice, look };
}
const apart = (a: Hex, b: Hex): number => { const p = parts(a), q = parts(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const clamp = (v: number, a: number, b: number): number => Math.round(Math.min(b, Math.max(a, v)) * 1000) / 1000;

// -------------------------------------------------------------------------------- reading what was written

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const segments = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
/** Letters as people count them: an accent or a family of four is one. */
export const letters = (s: string): string[] => (segments ? Array.from(segments.segment(s), (g) => g.segment) : Array.from(s));
/** A line of text in any alphabet, without anything that could upset a layout: no line breaks, no invisible characters, no towers of accents. */
export function tidy(raw: unknown, max: number): string {
  if (typeof raw !== 'string') return '';
  const flat = raw.slice(0, 400).normalize('NFC').replace(/[\s\u00a0\u2028\u2029]+/gu, ' ').replace(/[\p{Cc}\p{Cs}\p{Co}\p{Cn}\u00ad\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1');
  return letters(flat.trimStart()).slice(0, max).filter((g) => g.length <= 12).join('');
}

const colour = (v: unknown, or: Hex): Hex => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : or);
const between = (v: unknown, a: number, b: number, or: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : or);
export const ownId = (n: number): string => `own-${n}`;
const OWN = /^own-\d{1,9}$/;
export const isOwn = (id: string): boolean => id.startsWith('own-');

/** One cat, or null if there is nothing cat-like about it. Whatever is broken or unheard of is replaced by something ordinary. */
function reviveCat(raw: unknown): CatDef | null {
  if (!isObj(raw) || typeof raw.id !== 'string' || !OWN.test(raw.id) || !isObj(raw.look)) return null;
  const l = raw.look, k = isObj(l.coat) ? l.coat : {}, e = isObj(l.eyes) ? l.eyes : {}, v = isObj(raw.voice) ? raw.voice : {}, usual = USUAL[2].look;
  const id: CoatId = k.pattern === 'bicolor' && typeof k.third === 'string' ? 'chimera' : COAT_IDS.find((c) => c !== 'chimera' && COATS[c].pattern === k.pattern) ?? 'tabby', base = colour(k.base, usual.coat.base), made = coatKind(id).from(base);
  const shape = Object.fromEntries((Object.keys(DIALS) as Dial[]).filter((d): d is Shape => d !== 'temper' && !isVoice(d)).map((d) => [d, between(l[d], DIALS[d].at[0], DIALS[d].at[4], usual[d])])) as Record<Shape, number>;
  const painted: Coat = { pattern: COATS[id].pattern, base, second: colour(k.second, made.second) }; for (const r of ['third', 'belly', 'socks'] as const) { const c = colour(k[r], made[r] ?? ''); if (c && (r !== 'third' || id !== 'bicolor')) painted[r] = c; }
  const sleepy = between(e.sleepy, 0, 0.45, 0), angry = between(e.angry, 0, 0.4, 0), quirks = Array.isArray(l.quirks) ? MARKS.map(([m]) => m).filter((m): m is Exclude<Quirk, 'paper' | 'upright' | 'fins'> => m !== 'scar' && (l.quirks as unknown[]).includes(m)) : [];
  const look: CatLook = { ...shape, coat: painted, eyes: { left: colour(e.left, usual.eyes.left), ...(e.right !== undefined && HEX.test(String(e.right)) ? { right: colour(e.right, '') } : {}), ...(sleepy ? { sleepy } : {}), ...(angry ? { angry } : {}) }, nose: colour(l.nose, usual.nose), quirks: id === 'cardboard' ? ['paper', ...quirks] : quirks, ...(l.scar === true ? { scar: true } : {}) };
  const s = isObj(raw.stats) ? raw.stats : {};
  return {
    id: raw.id, name: tidy(raw.name, NAME_MAX).trim() || 'Cat', breed: tidy(raw.breed, BREED_MAX).trim() || 'House Cat', tagline: tidy(raw.tagline, LINE_MAX).trim() || LINES[0], stats: fair(s),
    voice: { pitch: between(v.pitch, 0.66, 1.55, 1), formant: between(v.formant, 0.82, 1.25, 1), rasp: between(v.rasp, 0, 0.85, 0.12) },
    look: typeof l.accessory === 'string' && Object.hasOwn(CLOTHES, l.accessory) ? wear(look, l.accessory, HEX.test(String(l.accessoryColor)) ? colour(l.accessoryColor, '') : undefined, HEX.test(String(l.accessoryColor2)) ? colour(l.accessoryColor2, '') : undefined) : look,
  };
}
/** A list of cats without the unreadable and the double ones. */
export function reviveCats(raw: unknown, max: number): CatDef[] {
  const out: CatDef[] = []; if (Array.isArray(raw)) for (const r of raw) { const c = reviveCat(r); if (c && out.length < max && !out.some((o) => o.id === c.id)) out.push(c); }
  return out;
}
