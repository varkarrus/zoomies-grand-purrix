// The cast. Names, stats, voices and looks; DOM-free so bots, menus and tools can share it.
import type { CatDef } from '../core/types.ts';

export const ROSTER: CatDef[] = [
  {
    id: 'bilbo', name: 'Bilbo', breed: 'Golden Gormless', tagline: 'All lights on. Nobody home.',
    stats: { speed: 3, accel: 2.5, handling: 2.5, leap: 2.5, weight: 4.5 }, voice: { pitch: 0.95, formant: 0.94, rasp: 0.05 },
    look: {
      size: 1.02, chonk: 1.34, legs: 0.84, head: 1.2, ears: 0.88, earFold: 0, snout: 0.8, tail: 0.92, tailFluff: 1.2, carry: [0.28, 0.20, 1.75], fluff: 0.06,
      coat: { pattern: 'ticked', base: '#c39a68', second: '#3f2c24', third: '#8a5230', belly: '#fdf4e6', socks: '#f8ead6' },
      eyes: { left: '#8fc2a0', angry: -0.9 }, nose: '#9c4b3c',
    },
  },
  {
    id: 'sashimi', name: 'Sashimi', breed: 'Ragdoll', tagline: 'Dressed as a burglar. Forgot to take off the mittens.',
    stats: { speed: 3, accel: 2.5, handling: 3, leap: 3, weight: 3.5 }, voice: { pitch: 1.02, formant: 0.98, rasp: 0.1 },
    look: {
      size: 1.08, chonk: 1.12, legs: 0.96, head: 1.06, ears: 1.08, earFold: 0, snout: 0.98, tail: 1.05, tailFluff: 1.95, carry: [0.30, 1.45, 1.10], fluff: 1,
      coat: { pattern: 'mitted', base: '#efe4d3', second: '#241a18', third: '#957860', belly: '#fffaf0', socks: '#ffffff' },
      eyes: { left: '#a9d3f2' }, nose: '#3a2726', quirks: ['lynx'],
    },
  },
  {
    id: 'ceviche', name: 'Ceviche', breed: 'Ragdoll', tagline: 'A little princess. Most of the time.', win: 'princess',
    stats: { speed: 3, accel: 3, handling: 3, leap: 3.5, weight: 2.5 }, voice: { pitch: 1.12, formant: 1.04, rasp: 0.03 },
    unlock: 'gold-sashimi', unlockHint: 'Win gold in any cup as Sashimi.',
    look: {
      size: 1.03, chonk: 1.1, legs: 0.94, head: 1.08, ears: 0.94, earFold: 0, snout: 0.92, tail: 1.12, tailFluff: 2.25, fluff: 0.95,
      coat: { pattern: 'princess', base: '#f8ead6', second: '#574a4c', third: '#d4b491', belly: '#fffaf2', socks: '#ffffff' },
      eyes: { left: '#5f9be0' }, nose: '#43363a', accessory: 'angel', accessoryColor: '#fffaf0', accessoryColor2: '#8d7d7b',
    },
  },
  {
    id: 'meowna', name: 'Meowna', breed: 'Definitely a Cat', tagline: '"Meow", as they say.', win: 'caught',
    stats: { speed: 2.5, accel: 3, handling: 2, leap: 4, weight: 3.5 }, voice: { pitch: 1, formant: 1, rasp: 0, human: true },
    look: {
      size: 0.98, chonk: 1, legs: 1, head: 1.10, ears: 1.12, earFold: 0, snout: 0.9, tail: 0.86, tailFluff: 0.72, fluff: 0,
      coat: { pattern: 'costume', base: '#ebe7dc', second: '#2f6fa6', third: '#bcd8ea', belly: '#fffdf6', socks: '#e0553a' },
      eyes: { left: '#6b4526', sleepy: 0.52, aside: 0.55 }, nose: '#e79a7a', accessory: 'costume', accessoryColor: '#2f6fa6', accessoryColor2: '#8cc4dc', quirks: ['biped'],
    },
    unlock: 'gp-new-shelf', unlockHint: 'Win a trophy in any of the four new cups. Nobody is asking you to.',
  },
  {
    id: 'biscuit', name: 'Biscuit', breed: 'Orange Tabby',
    tagline: 'One brain cell. It is also racing.',
    stats: { speed: 3, accel: 3, handling: 3, leap: 3, weight: 3 },
    voice: { pitch: 1.0, formant: 1.0, rasp: 0.15 },
    look: {
      size: 1, chonk: 1.05, legs: 1, head: 1.04, ears: 1, earFold: 0, snout: 1, tail: 1, tailFluff: 1, fluff: 0.25,
      coat: { pattern: 'tabby', base: '#f39a3d', second: '#c9601d', belly: '#ffe6c4', socks: '#ffe6c4' },
      eyes: { left: '#8fd14f' }, nose: '#f28c8c', accessory: 'bandana', accessoryColor: '#e2354a', accessoryColor2: '#ffffff', quirks: ['cowlick'],
    },
  },
  {
    id: 'domino', name: 'Domino', breed: 'Tuxedo',
    tagline: 'Dressed for the podium.',
    stats: { speed: 3.5, accel: 2.5, handling: 4, leap: 2.5, weight: 2.5 },
    voice: { pitch: 0.92, formant: 0.97, rasp: 0.05 },
    look: {
      size: 1, chonk: 0.95, legs: 1.05, head: 1, ears: 1, earFold: 0, snout: 1, tail: 1.05, tailFluff: 0.9, fluff: 0.15,
      coat: { pattern: 'tuxedo', base: '#2b2d42', second: '#ffffff', belly: '#ffffff', socks: '#ffffff' },
      eyes: { left: '#ffd23f' }, nose: '#f4a6a6', accessory: 'bowtie', accessoryColor: '#d7263d',
    },
  },
  {
    id: 'miso', name: 'Miso', breed: 'Calico',
    tagline: 'Has never once been wrong.',
    stats: { speed: 2.5, accel: 4, handling: 3.5, leap: 3, weight: 2 },
    voice: { pitch: 1.18, formant: 1.06, rasp: 0.1 },
    look: {
      size: 0.95, chonk: 0.98, legs: 0.98, head: 1.04, ears: 1.05, earFold: 0, snout: 0.95, tail: 0.95, tailFluff: 1.05, fluff: 0.3,
      coat: { pattern: 'calico', base: '#fff6e6', second: '#ef8b34', third: '#3a3042', belly: '#fffaf0' },
      eyes: { left: '#58b368' }, nose: '#f48fa0', accessory: 'bell', accessoryColor: '#e63950', accessoryColor2: '#ffd23f',
    },
  },
  {
    id: 'void', name: 'Void', breed: 'Black Cat',
    tagline: 'You will not see it coming. You will see the eyes.',
    stats: { speed: 4, accel: 2.5, handling: 3.5, leap: 3.5, weight: 1.5 },
    voice: { pitch: 0.85, formant: 0.95, rasp: 0.3 },
    look: {
      size: 0.98, chonk: 0.86, legs: 1.12, head: 0.98, ears: 1.18, earFold: 0, snout: 1.05, tail: 1.2, tailFluff: 0.8, fluff: 0.08,
      coat: { pattern: 'solid', base: '#231c35', second: '#3a2f57', belly: '#2c2444' },
      eyes: { left: '#ffe14d' }, nose: '#4a3d63', accessory: 'moon', accessoryColor: '#8e7dff', accessoryColor2: '#ffe14d', quirks: ['liner'],
    },
  },
  {
    id: 'duchess', name: 'Duchess', breed: 'Persian',
    tagline: 'Does not run. Is merely late, quickly.',
    stats: { speed: 3.5, accel: 2, handling: 2.5, leap: 2.5, weight: 4.5 },
    voice: { pitch: 0.95, formant: 0.9, rasp: 0.05 },
    look: {
      size: 1.03, chonk: 1.2, legs: 0.76, head: 1.14, ears: 0.72, earFold: 0, snout: 0.58, tail: 0.85, tailFluff: 1.9, fluff: 1,
      coat: { pattern: 'solid', base: '#fdf4f0', second: '#f1d9d6', belly: '#ffffff' },
      eyes: { left: '#5aa9e6', angry: 0.35 }, nose: '#f2a7b5', accessory: 'pearls', accessoryColor: '#ffffff', accessoryColor2: '#c77dff', quirks: ['lashes'],
    },
  },
  {
    id: 'bjorn', name: 'Bjorn', breed: 'Maine Coon',
    tagline: 'Legally, a small bear.',
    stats: { speed: 4.5, accel: 1.5, handling: 2, leap: 2.5, weight: 4.5 },
    voice: { pitch: 0.66, formant: 0.82, rasp: 0.35 },
    look: {
      size: 1.17, chonk: 1.12, legs: 1.05, head: 1.02, ears: 1.2, earFold: 0, snout: 1.22, tail: 1.2, tailFluff: 2, fluff: 0.95,
      coat: { pattern: 'tabby', base: '#8a6248', second: '#4a3329', belly: '#d9b896', socks: '#d9b896' },
      eyes: { left: '#c4d94e' }, nose: '#b0645a', accessory: 'scarf', accessoryColor: '#2a6f97', accessoryColor2: '#f7f7ff', quirks: ['lynx'],
    },
  },
  {
    id: 'noodle', name: 'Noodle', breed: 'Sphynx',
    tagline: 'Cold. Fast because cold.',
    stats: { speed: 3, accel: 4.5, handling: 3.5, leap: 3, weight: 1 },
    voice: { pitch: 1.3, formant: 1.1, rasp: 0.45 },
    look: {
      size: 0.95, chonk: 0.84, legs: 1.08, head: 1.02, ears: 1.5, earFold: 0, snout: 0.92, tail: 1.1, tailFluff: 0.45, fluff: 0,
      coat: { pattern: 'hairless', base: '#f2b8a2', second: '#e0937f', belly: '#fbd3c3' },
      eyes: { left: '#59c9d6' }, nose: '#e88a86', accessory: 'sweater', accessoryColor: '#2fae7a', accessoryColor2: '#fff3d6',
    },
  },
  {
    id: 'sesame', name: 'Sesame', breed: 'Siamese',
    tagline: 'Would like a word with whoever designed this corner.',
    stats: { speed: 3, accel: 2.5, handling: 5, leap: 3, weight: 1.5 },
    voice: { pitch: 1.08, formant: 0.98, rasp: 0.6 },
    look: {
      size: 0.98, chonk: 0.84, legs: 1.14, head: 0.96, ears: 1.28, earFold: 0, snout: 1.18, tail: 1.18, tailFluff: 0.7, fluff: 0.05,
      coat: { pattern: 'points', base: '#f6e7d3', second: '#4f3a35', belly: '#fff4e4' },
      eyes: { left: '#3fa9f5' }, nose: '#5b423c', accessory: 'goggles', accessoryColor: '#8b5a2b', accessoryColor2: '#ffb627', quirks: ['liner'],
    },
  },
  {
    id: 'loaf', name: 'Loaf', breed: 'British Shorthair',
    tagline: 'An object at rest, briefly in motion.',
    stats: { speed: 4, accel: 1.5, handling: 2.5, leap: 2, weight: 5 },
    voice: { pitch: 0.72, formant: 0.86, rasp: 0.1 },
    look: {
      size: 1.06, chonk: 1.52, legs: 0.7, head: 1.2, ears: 0.8, earFold: 0, snout: 0.74, tail: 0.78, tailFluff: 1.35, fluff: 0.4,
      coat: { pattern: 'solid', base: '#93a5c2', second: '#5c6c8e', belly: '#c0cde0' },
      eyes: { left: '#ff9f1c', sleepy: 0.45 }, nose: '#5d6980', accessory: 'toast', accessoryColor: '#f3c98b', accessoryColor2: '#b8733a',
    },
  },
  {
    id: 'bean', name: 'Bean', breed: 'Munchkin',
    tagline: 'Small legs. Enormous opinions.',
    stats: { speed: 2, accel: 5, handling: 4, leap: 2.5, weight: 1.5 },
    voice: { pitch: 1.55, formant: 1.25, rasp: 0 },
    look: {
      size: 0.86, chonk: 1.14, legs: 0.48, head: 1.34, ears: 1.12, earFold: 0, snout: 0.8, tail: 0.9, tailFluff: 1.15, fluff: 0.35,
      coat: { pattern: 'bicolor', base: '#b98d68', second: '#fff7ea', belly: '#fff7ea', socks: '#fff7ea' },
      eyes: { left: '#6cc3d5' }, nose: '#f59ca9', accessory: 'propeller', accessoryColor: '#ff5d73', accessoryColor2: '#ffd23f',
    },
  },
  {
    id: 'saffron', name: 'Saffron', breed: 'Bengal',
    tagline: 'Part leopard. Will mention it.',
    stats: { speed: 3.5, accel: 2.5, handling: 3, leap: 4.5, weight: 1.5 },
    voice: { pitch: 0.96, formant: 0.96, rasp: 0.4 },
    unlock: 'purrfect-10', unlockHint: 'Manage ten Purrfect vaults. Part of her is counting.',
    look: {
      size: 1.03, chonk: 0.9, legs: 1.1, head: 0.96, ears: 0.96, earFold: 0, snout: 1.1, tail: 1.05, tailFluff: 0.95, fluff: 0.08,
      coat: { pattern: 'rosettes', base: '#e9a94b', second: '#5a3218', third: '#c47a2c', belly: '#fff0d0' },
      eyes: { left: '#3ddc97' }, nose: '#c96f5a', accessory: 'headband', accessoryColor: '#15b097', accessoryColor2: '#ffe066', quirks: ['liner'],
    },
  },
  {
    id: 'patches', name: 'Captain Patches', breed: 'Alley Cat',
    tagline: 'Lost the eye. Kept the fish.',
    stats: { speed: 3.5, accel: 3, handling: 2.5, leap: 3, weight: 3 },
    voice: { pitch: 0.78, formant: 0.92, rasp: 0.85 },
    unlock: 'tins-12', unlockHint: 'Find a dozen golden sardines. He can smell them from here.',
    look: {
      size: 1.03, chonk: 1.04, legs: 1, head: 1.03, ears: 1, earFold: 0, snout: 1.05, tail: 0.72, tailFluff: 1.1, fluff: 0.35,
      coat: { pattern: 'tortie', base: '#8f3f3c', second: '#ffa552', third: '#5c2035', belly: '#fff0da', socks: '#fff0da' },
      eyes: { left: '#e8d44d', angry: 0.4 }, nose: '#a8645c', accessory: 'eyepatch', accessoryColor: '#20202a', accessoryColor2: '#b3303f', scar: true, quirks: ['tornear', 'kink'],
    },
  },
  {
    id: 'lucky', name: 'Lucky', breed: 'Maneki-neko',
    tagline: 'Waves at everyone it overtakes.',
    stats: { speed: 3.5, accel: 3, handling: 3, leap: 2.5, weight: 3 },
    voice: { pitch: 1.12, formant: 1.1, rasp: 0 },
    look: {
      size: 1, chonk: 1.25, legs: 0.84, head: 1.2, ears: 0.92, earFold: 0, snout: 0.8, tail: 0.7, tailFluff: 1.2, fluff: 0.05,
      coat: { pattern: 'gold', base: '#ffc933', second: '#e08e0b', third: '#d62839', belly: '#fff1b8' },
      eyes: { left: '#2b2118' }, nose: '#d62839', accessory: 'luckybib', accessoryColor: '#d62839', accessoryColor2: '#ffe066', quirks: ['smile'],
    },
    unlock: 'gp-trophy-3', unlockHint: 'Win a trophy in three different cups.',
  },
  {
    id: 'boxcar', name: 'Boxcar', breed: 'Corrugated',
    tagline: 'Fragile. This side up.',
    stats: { speed: 3, accel: 3.5, handling: 3, leap: 4, weight: 1.5 },
    voice: { pitch: 1.05, formant: 1.18, rasp: 0.7 },
    look: {
      size: 1, chonk: 1.02, legs: 0.98, head: 1.12, ears: 1.05, earFold: 0, snout: 0.85, tail: 0.9, tailFluff: 0.7, fluff: 0,
      coat: { pattern: 'cardboard', base: '#c99a62', second: '#8a6136', third: '#2b2b2b', belly: '#d9b27f' },
      eyes: { left: '#2b2b2b' }, nose: '#2b2b2b', accessory: 'tape', accessoryColor: '#e9d8a6', accessoryColor2: '#d00000', quirks: ['paper', 'googly'],
    },
    unlock: 'gp-catnip', unlockHint: 'Finish the Catnip Cup on the podium.',
  },
  {
    id: 'schrody', name: 'Schr\u00f6dinger', breed: 'Chimera',
    tagline: 'Both first and last until observed.',
    stats: { speed: 4, accel: 4, handling: 2, leap: 3.5, weight: 1.5 },
    voice: { pitch: 1.0, formant: 0.9, rasp: 0.25 },
    look: {
      size: 0.98, chonk: 0.95, legs: 1.05, head: 1.02, ears: 1.08, earFold: 0, snout: 0.98, tail: 1.05, tailFluff: 1.15, fluff: 0.3,
      coat: { pattern: 'bicolor', base: '#23202b', second: '#f08a3c', third: '#23202b', belly: '#fff2df' },
      eyes: { left: '#4fc3f7', right: '#9be564' }, nose: '#d98880', accessory: 'monocle', accessoryColor: '#c9a227', accessoryColor2: '#ffffff',
    },
    unlock: 'knock-250', unlockHint: 'Knock over 250 things. You know you want to.',
  },
  {
    id: 'nebula', name: 'Nebula', breed: 'Cosmic Longhair',
    tagline: 'Contains two galaxies and half a tin of tuna.',
    stats: { speed: 4.5, accel: 2, handling: 3, leap: 4, weight: 1.5 },
    voice: { pitch: 0.88, formant: 1.15, rasp: 0 },
    look: {
      size: 1.05, chonk: 1, legs: 1.08, head: 1, ears: 1.15, earFold: 0, snout: 1, tail: 1.25, tailFluff: 1.8, fluff: 0.7,
      coat: { pattern: 'cosmic', base: '#2a1458', second: '#ff6fd8', third: '#4de1ff', belly: '#5a2ca0' },
      eyes: { left: '#fff6a9', right: '#a9f7ff' }, nose: '#ff9de2', accessory: 'ring', accessoryColor: '#ffe066', accessoryColor2: '#ff6fd8',
    },
    unlock: 'gp-gold-4', unlockHint: 'Win gold in four different cups.',
  },
];

/** Cats the player has made. They race like everybody else, but are not part of the cast (bots, unlocks, 'all twenty'). */
const GUESTS = new Map<string, CatDef>();
export const guests = (): CatDef[] => [...GUESTS.values()];
/** Lets a cat in, or replaces the one with the same id. */
export const letIn = (c: CatDef): void => { GUESTS.set(c.id, c); };
export const letOut = (id: string): void => { GUESTS.delete(id); };
export const catById = (id: string): CatDef => ROSTER.find((c) => c.id === id) ?? GUESTS.get(id) ?? ROSTER[0];
