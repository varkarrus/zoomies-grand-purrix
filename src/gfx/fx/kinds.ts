// The recipes. Every effect is a short list of layers, drawn in order. Rules of thumb used throughout:
//   * one big readable shape first (flash, ring, cloud), then sparks that show the direction, then a few lingering details;
//   * full size within two or three frames, gone before the player could get tired of it;
//   * things with a body are painted and inked, light is hot in the middle and saturated at the rim;
//   * the road ahead belongs to the player: flashes stand behind the cat (`front` < 0), rings lie on the ground, clouds roll away to both sides (`wings`);
//   * a cat does 30 units a second and the camera follows close behind. What stays where it was born is off the screen after a tenth of a second, so whatever
//     should be seen takes most of the cat's speed with it (`inherit`) and is slowed down by the air (`drag`).
import type { FootSound, Hex, KnockableModel } from '../../core/types.ts';
import type { ColorPair, Layer } from './particles.ts';

export type BurstKind =
  | 'dust' | 'landing' | 'skid' | 'scratch' | 'spark1' | 'spark2' | 'spark3' | 'boost' | 'boostBig' | 'bounce' | 'splash' | 'poof'
  | 'stars' | 'hearts' | 'confetti' | 'leaves' | 'petals' | 'shards' | 'glass' | 'splinters' | 'paper' | 'soil' | 'feathers' | 'catnip'
  | 'yarn' | 'cardboard' | 'kibble' | 'tuna' | 'hiss' | 'purrfect' | 'zoomies' | 'reddot' | 'snow' | 'sand' | 'water' | 'steam' | 'embers'
  | 'electric' | 'notes' | 'zzz' | 'exclaim' | 'anger' | 'sweat' | 'trickland' | 'overtake'
  | 'trick' // a twirl in mid-air
  | 'bonk' // a small comic impact: walls, elbows, plastic buckets
  | 'fur' // two cats disagree: tufts fly (`color` = whose)
  | 'itembox' // a gift box run over at full speed: flaps, paws and stars; pass the full `vel` of the cat
  | 'pawprint'; // one wet (snowy, muddy: `color`) print on the ground, pointing along dir

export type EmitterKind =
  | 'dust' | 'drift1' | 'drift2' | 'drift3' | 'boost' | 'zoomies' | 'tuna' | 'glide' | 'wet' | 'smoke' | 'steam' | 'fire' | 'candle'
  | 'fireflies' | 'bubbles' | 'snowfall' | 'waterfall' | 'leaves' | 'neonrain' | 'embers' | 'dizzy' | 'zzz'
  | 'claws' // sparks and chips off a wall; trails of kind `claw` bring their own
  | 'slipstream'; // wind lines rushing past a cat; place it a cat's length ahead of the nose, rate = how charged

/** A light that flashes with the effect and paints the world around it. */
export interface Flash { color: Hex; radius: number; power: number; time: number }
export interface BurstDef {
  layers: readonly Layer[]; flash?: Flash;
  /** Belongs to the cat it follows, not to the place: with `follow` it is centred on the paws of that cat. */
  own?: boolean;
  /** Set off by paws on the run: its sticking parts keep up with them even when the game does not say how fast they go. */
  rides?: boolean;
}
export interface EmitterDef {
  layers: readonly Layer[];
  /** Main colour; setting the emitter's `color` to anything else tints it. */
  color: Hex;
  light?: { color: Hex; radius: number; power: number; flicker?: number };
  range?: number; // not emitted when every camera is further away than this
  swell?: number; // size of the particles at a rate near 0 (1 at full rate): a trickle is small, a torrent is big
}

const P = {
  white: ['#ffffff', '#ffffff'], cream: ['#fff4d8', '#ffffff'],
  dust: ['#f4e4c6', '#fff6e2'], smoke: ['#fbf7f0', '#ffffff'], soot: ['#6d6480', '#a79dbb'],
  blue: ['#1f9bff', '#e4faff'], blue2: ['#38d0ff', '#ffffff'],
  fire: ['#ff6200', '#fff0a0'], orange: ['#ff7a14', '#fff1a6'], orange2: ['#ffb01f', '#fffbe0'],
  pink: ['#ff2f9a', '#ffe6f6'], violet: ['#b03cff', '#f3e0ff'],
  nip: ['#4fd13f', '#f4ffb4'], nip2: ['#a6ee3a', '#ffffff'], mint: ['#d8ffd0', '#ffffff'],
  gold: ['#ffbe1a', '#fffbd6'], amber: ['#ff9412', '#ffe98a'], lemon: ['#ffe23d', '#ffffff'],
  water: ['#56c2f8', '#f2fcff'], water2: ['#38aef2', '#f2fcff'], foam: ['#eafaff', '#ffffff'],
  red: ['#ff1433', '#ffffff'], cyan: ['#4cf0ff', '#ffffff'], sky: ['#6fd3ff', '#ffffff'],
} satisfies Record<string, ColorPair>;

// ---- shared ingredients
/** Stands behind the cat, so that its outline stays readable in front of the flash, and is wider than tall: an upright arm would look like a horn between the ears. */
const flashStar = (size: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ({ n: 1, sprite: 'star4', life: [0.22, 0.22], size: [size, size], aspect: 0.46, grow: 1.25, pop: 0.035, exit: 'erode', out: 0.7, col: [col], glow: 1.35, rot: [-0.12, 0.12], front: -0.5, stick: true, ...more });
/** A sunburst painted on the ground around the cat. Standing upright it would hide the road; from behind a cat, whatever lies on the floor stays below its ears. */
const floorRays = (size: number, life: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ({ n: 1, sprite: 'rays', face: 'flat', y: 0.05, life: [life, life], size: [size, size], grow: 1.25, pop: 0.05, out: 0.7, exit: 'dots', spin: [1.8, 1.8], rot: [0, 6.28], col: [col], glow: 1, stick: true, ...more });
/** Fire to both sides of the cat like a pair of wings, long feathers on top and short ones below, and nothing in the middle. Gravity bends them down: one beat. */
const wings = (n: number, size: number, cols: readonly ColorPair[], more: Partial<Layer> = {}): Layer[] => [
  flames(n, cols, { shape: 'fan', view: true, aim: [0, 1], gap: 0.85, spread: 1.42, y: 0.55, r: [0.3, 0.4], gravity: 3.6, life: [0.22, 0.32], size: [size * 0.85, size], flip: false, front: -0.5, over: 0, ...more }),
  flames(n - 2, cols, { shape: 'fan', view: true, aim: [0, 1], gap: 1.42, spread: 2.1, y: 0.5, r: [0.3, 0.4], gravity: 2.4, life: [0.18, 0.28], size: [size * 0.5, size * 0.7], flip: false, front: -0.45, over: 0, ...more }),
];
/** The same made of feathers. */
const plume = (n: number, size: number, gap: number, spread: number, col: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'feather', face: 'fly', aspect: -1.5, pivot: true, shape: 'fan', view: true, aim: [0, 1], gap, spread, y: 0.1, r: [0.2, 0.28], v: [1.1, 1.3], gravity: 6, life: [0.32, 0.36], size: [size * 0.92, size], pop: 0.05, out: 0.4, col, glow: 1.12, ink: 2, front: -0.4, stick: true, tint: 'main', ...more });
const halo = (size: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ({ n: 1, sprite: 'glow', life: [0.24, 0.24], size: [size, size], grow: 1.3, pop: 0.03, out: 0.8, exit: 'erode', col: [col], glow: 1.1, front: -0.55, stick: true, ...more });
const ringOut = (from: number, to: number, life: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ({ n: 1, sprite: 'ring', life: [life, life], size: [from, from], grow: to / from, out: 0.01, col: [col], glow: 1.1, ink: 1, stick: true, ...more });
const groundRing = (from: number, to: number, life: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ringOut(from, to, life, col, { face: 'flat', y: 0.06, stick: false, inherit: 0.85, ...more });
const puffs = (n: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: ['puffD', 'puffA', 'puffB'], life: [0.38, 0.56], size: [0.42, 0.62], grow: 1.4, pop: 0.06, exit: 'erode', out: 0.6, rot: [-0.35, 0.35], flip: true, col: [col], lit: true, ink: 2, ball: true, vary: 0.05, ...more });
const sparks = (n: number, cols: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'streak', face: 'streak', shape: 'cone', life: [0.2, 0.36], size: [0.08, 0.14], aspect: 0.05, v: [6, 12], gravity: 14, drag: 2.2, out: 0.5, col: cols, glow: 1.7, ...more });
const ticks = (n: number, col: ColorPair, more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'dash', face: 'streak', shape: 'ring', life: [0.13, 0.2], size: [0.07, 0.115], aspect: 0.08, v: [9, 13], drag: 4, out: 0.7, col: [col], glow: 1.5, ink: 1, inherit: 0.85, ...more });
/** Fire that streams from a point: tongues that show the way they go. */
const jets = (n: number, col: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'jet1', frames: 3, face: 'fly', aspect: -2.6, pivot: true, shape: 'fan', aim: [1, -0.16], spread: 0.45, v: [0.6, 1], y: 0.14, life: [0.24, 0.34], size: [0.7, 1], pop: 0.03, out: 0.65, flip: true, col, glow: 1.35, ink: 2, front: 0.5, over: 1.6, stick: true, tint: 'both', ...more });
const flames = (n: number, col: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'flame1', frames: 4, face: 'fly', aspect: -1.5, pivot: true, life: [0.14, 0.22], size: [0.5, 0.8], v: [0.8, 1.2], pop: 0.03, out: 0.7, flip: true, col, glow: 1.4, ink: 2, over: 2, stick: true, tint: 'main', ...more });
const zaps = (n: number, col: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'zap1', frames: 3, face: 'fly', aspect: -1.5, pivot: true, life: [0.08, 0.14], size: [0.45, 0.7], v: [0.8, 1.2], out: 0.4, flip: true, col, glow: 1.5, ink: 2, over: 2, stick: true, tint: 'main', ...more });
const glints = (n: number, cols: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'star4', shape: 'ball', life: [0.35, 0.65], size: [0.22, 0.42], pop: 0.06, out: 0.6, twinkle: true, r: [0.2, 0.7], v: [0.5, 1.4], drag: 2, col: cols, glow: 1.6, ...more });
const crumbs = (n: number, cols: readonly ColorPair[], more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: ['crumb', 'clod'], shape: 'dome', life: [0.35, 0.6], size: [0.07, 0.15], v: [2.5, 5.5], gravity: 18, drag: 0.6, bounce: true, spin: [4, 12], out: 0.3, col: cols, lit: true, ink: 1, ...more });

const confettiStars = (n: number, more: Partial<Layer> = {}): Layer =>
  ({ n, sprite: 'star5', shape: 'cone', aim: [1, 0.35], spread: 0.85, v: [4, 9], gravity: 9, drag: 1.6, life: [0.45, 0.75], size: [0.22, 0.36], pop: 0.05, spin: [4, 10], out: 0.4, col: [P.lemon], glow: 1.1, ink: 2, inherit: 0.45, tint: 'both', ...more });

const LEAVES: readonly ColorPair[] = [['#5cbf3a', '#3c9447'], ['#8ed13b', '#5da33a'], ['#f2c12e', '#d98f1f'], ['#3fa85a', '#2b7f52']];
const PETALS: readonly ColorPair[] = [['#ffc4dc', '#ff8fb8'], ['#ffdceb', '#ffa7c9'], ['#fff1f6', '#ffb9d4']];
const PARTY: readonly ColorPair[] = [['#ff4d6d', '#c41f4e'], ['#ffd23f', '#e09a10'], ['#3bceac', '#1f8f86'], ['#4aa8ff', '#2b62d9'], ['#b26bff', '#7a35d1'], ['#ff8c42', '#cf5a1b'], ['#ffffff', '#d3d9ee']];
const MANIA: readonly ColorPair[] = [['#ff2fa0', '#ffe3f4'], ['#ffd71f', '#ffffff'], ['#22d8ff', '#ffffff'], ['#8f4dff', '#efe0ff'], ['#59f07a', '#ffffff']];
const CHINA: readonly ColorPair[] = [['#ffffff', '#3f86e0'], ['#f3f8ff', '#5aa0ee']];
const TERRACOTTA: readonly ColorPair[] = [['#d9764a', '#eba27c']];
const EARTH: readonly ColorPair[] = [['#7a4f35', '#b58259'], ['#5f3c2b', '#96664a'], ['#8d5f3e', '#c79468']];
const NIP: readonly ColorPair[] = [['#5ccf46', '#2f9a48'], ['#8be04c', '#4fae3f'], ['#3fb75a', '#24824c']];
const CARD: readonly ColorPair[] = [['#d9a86c', '#f0d9a8'], ['#c8935a', '#f0d9a8'], ['#e5b97f', '#f0d9a8']];
const FEATHERS: readonly ColorPair[] = [['#ffffff', '#dfe8fa'], ['#d4e8ff', '#9cc2f4'], ['#fff1d6', '#ffd79c']];
const SPLINTERS: readonly ColorPair[] = [['#e0a35c', '#f2c98c'], ['#c98443', '#e6b174']];
const TIER = { 1: [['#1480ff', '#7fe3ff'], ['#1fb4ff', '#c9f6ff']], 2: [['#ff5f0a', '#ffd23a'], ['#ff8d12', '#ffee7a']], 3: [['#ff1f92', '#ffb0e0'], ['#a52cff', '#e4b8ff']] } as const satisfies Record<1 | 2 | 3, readonly ColorPair[]>;

const FALLING: Partial<Layer> = { face: 'tumble', lit: true, ink: 1, gravity: 4.2, drag: 2.1, flutter: 0.45, spin: [2.5, 6], out: 0.2 };
const CONFETTI: Partial<Layer> & Pick<Layer, 'col'> = { ...FALLING, bright: true, spin: [6, 14], col: PARTY };

export const BURSTS: Record<BurstKind, BurstDef> = {
  dust: {
    layers: [
      groundRing(0.5, 1.7, 0.2, P.cream, { alpha: 0.75, glow: 1, ink: 0 }),
      puffs(7, P.dust, { sprite: ['puffD', 'puffB', 'puffC'], shape: 'wings', aim: [0.6, 0.35], spread: 0.6, r: [0.05, 0.2], v: [2.6, 5.4], drag: 6, life: [0.2, 0.36], size: [0.26, 0.5], grow: 1.5, inherit: 0.85, tint: 'main', vary: 0.06 }),
      ticks(4, P.white, { shape: 'wings', aim: [0.3, 0.6], spread: 0.4, r: [0.35, 0.5], v: [6, 9], life: [0.1, 0.15], y: 0.08 }),
      crumbs(3, [P.dust], { shape: 'wings', aim: [0.6, 1.2], v: [2.4, 4.4], size: [0.06, 0.1], life: [0.22, 0.34], bounce: false, tint: 'main', inherit: 0.8 }),
    ],
  },
  landing: {
    layers: [
      groundRing(0.9, 3.5, 0.26, P.cream, { alpha: 0.9, glow: 1.05, ink: 0 }),
      ticks(8, P.white, { shape: 'wings', aim: [0.25, 0.3], spread: 0.8, r: [0.6, 0.8], v: [9, 14], y: 0.1 }),
      puffs(12, P.dust, { shape: 'wings', aim: [0.35, 0.18], spread: 0.8, r: [0.2, 0.45], v: [4.6, 10], drag: 6, life: [0.28, 0.5], size: [0.32, 0.72], y: 0.12, inherit: 0.84, tint: 'main', vary: 0.06 }),
      crumbs(7, [P.dust], { shape: 'wings', aim: [0.4, 1], spread: 0.8, v: [3, 6.5], inherit: 0.75, tint: 'main' }),
    ],
  },
  skid: {
    layers: [
      puffs(8, P.dust, { sprite: ['puffC', 'puffA', 'puffD'], shape: 'cone', aim: [1, 0.24], spread: 0.55, r: [0, 0.3], v: [3, 8.5], drag: 4.5, life: [0.26, 0.48], size: [0.32, 0.68], y: 0.1, tint: 'main', inherit: 0.84, vary: 0.06 }),
      ticks(4, P.white, { shape: 'cone', aim: [1, 0.2], spread: 0.45, r: [0.4, 0.6], v: [8, 12], y: 0.08 }),
      crumbs(6, [P.dust], { shape: 'cone', aim: [1, 0.7], spread: 0.5, v: [4, 7], inherit: 0.8, tint: 'main' }),
    ],
  },
  scratch: { rides: true, // `up` = normal of the wall: the cuts stay in it, the splinters fly
    layers: [
      { n: 1, sprite: 'claws', face: 'flat', y: -0.42, life: [0.34, 0.34], size: [1.5, 1.5], pop: 0.03, exit: 'erode', out: 0.5, rot: [-0.5, 0.5], flip: true, col: [['#ffe2b0', '#ffffff']], glow: 1.2, ink: 2, inherit: 0.3 },
      { n: 1, sprite: 'boom', life: [0.12, 0.12], size: [1, 1], grow: 1.3, pop: 0.02, out: 0.5, rot: [0, 6.28], y: -0.3, front: -0.35, col: [P.orange2], glow: 1.3, ink: 2, stick: true, tint: 'main' },
      sparks(14, [P.orange, P.orange2], { aim: [1, 0.4], spread: 0.55, r: [0.05, 0.25], y: -0.3, v: [5, 13], gravity: 0, drag: 2.6, size: [0.11, 0.17], life: [0.2, 0.36], stick: true, tint: 'main' }),
      { n: 8, sprite: 'splinter', face: 'tumble', shape: 'cone', aim: [0.8, 0.7], spread: 0.7, y: -0.3, v: [3, 7], drag: 1.5, life: [0.26, 0.46], size: [0.22, 0.44], spin: [8, 18], rot: [0, 6.28], out: 0.3, col: SPLINTERS, lit: true, ink: 2, inherit: 0.85 },
    ],
  },
  // The three tiers differ in shape as well as in colour: static electricity, fire, and something that cannot be explained.
  spark1: {
    flash: { color: '#4ab8ff', radius: 3.6, power: 1.2, time: 0.16 },
    layers: [
      groundRing(0.8, 2.7, 0.22, P.blue, { stick: true, glow: 1.35, tint: 'main' }),
      flashStar(2.1, P.blue, { y: 0.5, life: [0.18, 0.18], tint: 'main' }),
      zaps(6, [P.blue], { shape: 'fan', view: true, aim: [0, 1], spread: 2, y: 0.5, r: [0.42, 0.55], size: [0.5, 0.75], life: [0.12, 0.18], front: -0.5, over: 0 }),
      sparks(8, TIER[1], { shape: 'ring', view: true, y: 0.45, r: [0.5, 0.65], v: [6, 9], gravity: 4, drag: 5, life: [0.14, 0.24], size: [0.12, 0.18], stick: true, tint: 'main' }),
    ],
  },
  spark2: {
    flash: { color: '#ff9a2e', radius: 4.4, power: 1.6, time: 0.2 },
    layers: [
      groundRing(1, 3.4, 0.25, P.orange, { stick: true, glow: 1.3, tint: 'main' }), groundRing(0.8, 2.4, 0.25, P.orange2, { stick: true, delay: [0.05, 0.05], glow: 1.3 }),
      flashStar(2.9, P.orange, { y: 0.5, tint: 'main' }),
      flames(8, [P.fire], { shape: 'fan', view: true, aim: [0, 1], spread: 2.1, y: 0.5, r: [0.35, 0.5], life: [0.16, 0.26], size: [0.55, 0.85], front: -0.5, over: 0 }),
      sparks(12, TIER[2], { shape: 'ring', view: true, y: 0.45, r: [0.6, 0.8], v: [8, 12], gravity: 5, drag: 5, life: [0.16, 0.28], size: [0.13, 0.2], stick: true, tint: 'main' }),
      glints(4, [P.orange2], { shape: 'ring', view: true, y: 0.45, r: [0.8, 1.1], v: [2, 3.4], stick: true }),
    ],
  },
  spark3: {
    flash: { color: '#ff5ac0', radius: 5.4, power: 2, time: 0.26 },
    layers: [
      floorRays(4.4, 0.4, P.pink),
      groundRing(1.2, 4.2, 0.28, P.pink, { stick: true, glow: 1.3, tint: 'main' }), groundRing(1, 3.1, 0.28, P.violet, { stick: true, delay: [0.045, 0.045], glow: 1.3 }), groundRing(0.8, 2.1, 0.26, P.cyan, { stick: true, delay: [0.09, 0.09], glow: 1.3 }),
      flashStar(4, P.pink, { y: 0.5, life: [0.26, 0.26], tint: 'main' }),
      ...wings(6, 1.12, [P.pink, P.violet]),
      sparks(14, TIER[3], { shape: 'fan', view: true, aim: [0, 1], gap: 0.6, spread: 3.1, y: 0.45, r: [0.8, 1], v: [9, 14], gravity: 5, drag: 5, life: [0.18, 0.32], size: [0.14, 0.22], stick: true, tint: 'main' }),
      { n: 6, sprite: ['heart', 'heart', 'star5'], shape: 'fan', view: true, aim: [0, 1], gap: 0.8, spread: 1.9, y: 0.45, r: [0.8, 1], v: [4, 6], drag: 3.4, gravity: 3, life: [0.42, 0.62], size: [0.28, 0.42], pop: 0.05, rot: [-0.5, 0.5], col: [P.pink, P.violet], glow: 1.15, ink: 2, stick: true },
      glints(7, [P.pink, P.cyan, P.cream], { shape: 'ring', view: true, y: 0.45, r: [0.9, 1.4], v: [2, 4], life: [0.35, 0.7], stick: true }),
    ],
  },
  boost: {
    flash: { color: '#8dff5a', radius: 4.6, power: 1.5, time: 0.24 },
    layers: [
      groundRing(0.8, 3, 0.24, P.nip, { tint: 'both' }),
      flashStar(3, P.nip2, { y: 0.42, life: [0.18, 0.18], tint: 'main' }),
      puffs(8, P.mint, { shape: 'wings', aim: [0.5, 0.2], spread: 0.5, r: [0.1, 0.3], v: [5, 9.5], drag: 5.5, size: [0.3, 0.6], life: [0.24, 0.42], y: 0.1, inherit: 0.86, tint: 'pale' }),
      jets(4, [P.nip], { life: [0.24, 0.34], size: [0.75, 1.05] }),
      sparks(10, [P.nip, P.nip2, P.cream], { shape: 'wings', aim: [1, 0.5], spread: 1.1, r: [0.2, 0.6], v: [6, 15], gravity: 4, drag: 3, size: [0.12, 0.2], life: [0.22, 0.4], inherit: 0.84, tint: 'both' }),
      { n: 8, sprite: ['catnip', 'catnip', 'leafA'], shape: 'wings', aim: [0.8, 0.8], spread: 0.6, v: [3, 7], life: [0.45, 0.8], size: [0.3, 0.46], col: NIP, ...FALLING, inherit: 0.86, only: 'plain' },
      confettiStars(7, { shape: 'wings', aim: [0.8, 0.8], spread: 0.6, v: [3.4, 7.5], inherit: 0.86, only: 'tinted' }),
    ],
  },
  boostBig: {
    flash: { color: '#b4ff4a', radius: 6.4, power: 2.2, time: 0.32 },
    layers: [
      groundRing(1.2, 4.6, 0.28, P.nip, { tint: 'both' }), groundRing(1, 3.2, 0.28, P.lemon, { delay: [0.05, 0.05] }),
      flashStar(4.4, P.nip2, { y: 0.45, life: [0.24, 0.24], tint: 'main' }),
      puffs(14, P.mint, { shape: 'wings', aim: [0.4, 0.18], spread: 0.7, r: [0.2, 0.5], v: [6, 13], drag: 5.5, size: [0.36, 0.8], life: [0.28, 0.52], y: 0.12, inherit: 0.87, tint: 'pale' }),
      jets(6, [P.nip, ['#8fe02c', '#ffffd0']], { spread: 0.7, life: [0.3, 0.44], size: [1, 1.45] }),
      sparks(16, [P.nip, P.nip2, P.cream, P.lemon], { shape: 'wings', aim: [1, 0.55], spread: 1.3, r: [0.3, 0.8], v: [8, 20], gravity: 4, drag: 3, size: [0.14, 0.24], life: [0.26, 0.5], inherit: 0.86, tint: 'both' }),
      { n: 14, sprite: ['catnip', 'catnip', 'leafA'], shape: 'wings', aim: [0.8, 0.9], spread: 0.8, v: [4, 10], life: [0.6, 1.1], size: [0.32, 0.5], col: NIP, ...FALLING, inherit: 0.88, only: 'plain' },
      confettiStars(12, { shape: 'wings', aim: [0.8, 0.9], spread: 0.8, v: [4, 11], life: [0.55, 0.95], size: [0.26, 0.44], inherit: 0.88, only: 'tinted' }),
      glints(6, [P.nip2, P.lemon], { shape: 'wings', aim: [0.4, 0.8], r: [0.6, 1.2], v: [2, 4], inherit: 0.95 }),
    ],
  },
  bounce: {
    layers: [
      groundRing(1, 4.2, 0.3, P.pink, { inherit: 0.75 }), groundRing(0.9, 3.3, 0.3, P.lemon, { delay: [0.05, 0.05], inherit: 0.75 }), groundRing(0.8, 2.5, 0.28, P.sky, { delay: [0.1, 0.1], inherit: 0.75 }),
      ticks(11, P.lemon, { lift: 1.05, r: [0.5, 0.7], v: [11, 16], aspect: 0.07, size: [0.12, 0.18], life: [0.2, 0.3] }),
      { n: 6, sprite: 'star5', shape: 'ring', lift: 0.9, r: [0.3, 0.5], v: [6, 8.5], gravity: 15, drag: 0.8, life: [0.5, 0.75], size: [0.3, 0.46], pop: 0.05, spin: [3, 8], rot: [-0.5, 0.5], col: [P.lemon, P.orange2], glow: 1.05, ink: 2, inherit: 0.75, tint: 'main' },
      puffs(8, P.smoke, { shape: 'ring', lift: 0.1, r: [0.7, 0.9], v: [3, 4.5], drag: 5, size: [0.34, 0.5], life: [0.26, 0.4], y: 0.1, inherit: 0.75 }),
    ],
  },
  splash: {
    layers: [
      groundRing(1, 5.2, 0.62, P.foam, { ink: 0, alpha: 0.85, glow: 0.95, lit: true, inherit: 0 }), groundRing(0.8, 3.6, 0.6, P.water, { delay: [0.12, 0.12], alpha: 0.9, glow: 1.1, lit: true, inherit: 0 }),
      { n: 11, sprite: ['tongueA', 'tongueB'], face: 'fly', aspect: -1.7, shape: 'ring', lift: 0.95, r: [0.7, 0.9], v: [0.45, 0.8], life: [0.36, 0.54], size: [0.58, 0.95], grow: 1.3, pop: 0.1, out: 0.55, pivot: true, flip: true, col: [P.water, P.water2], lit: true, glow: 1.12, ink: 2, tint: 'main' },
      puffs(10, P.foam, { shape: 'ring', lift: 0.1, r: [0.75, 0.95], v: [2.6, 3.6], drag: 4.5, y: 0.04, size: [0.26, 0.44], life: [0.34, 0.52] }),
      { n: 16, sprite: 'drop', face: 'fly', aspect: 1.25, shape: 'dome', r: [0.3, 0.6], v: [6, 11.5], gravity: 24, drag: 0.3, life: [0.5, 0.85], size: [0.13, 0.28], out: 0.15, col: [P.water, P.foam], lit: true, glow: 1.15, ink: 2, tint: 'main' },
    ],
  },
  poof: {
    layers: [
      ticks(9, P.white, { view: true, r: [0.9, 1.1], v: [11, 15] }),
      puffs(9, P.smoke, { sprite: ['puffA', 'puffB'], shape: 'ring', view: true, r: [0.35, 0.55], v: [3.6, 5], drag: 5, size: [0.8, 1.15], life: [0.44, 0.66], tint: 'main' }),
      puffs(1, P.smoke, { sprite: 'puffA', size: [1.7, 1.7], grow: 1.2, life: [0.42, 0.42], pop: 0.07, tint: 'main' }),
      puffs(6, P.smoke, { shape: 'ring', view: true, r: [0.6, 0.9], v: [6, 9], drag: 5, size: [0.24, 0.38], grow: 1.1, life: [0.4, 0.62], tint: 'main' }),
      { n: 3, sprite: 'star5', shape: 'ring', view: true, r: [0.4, 0.6], v: [5, 7], gravity: 8, drag: 1.5, life: [0.5, 0.7], size: [0.26, 0.36], pop: 0.06, spin: [3, 7], col: [P.lemon], glow: 1.05, ink: 2 },
    ],
  },
  stars: { rides: true,
    layers: [
      { n: 1, sprite: 'boom', life: [0.15, 0.15], size: [2, 2], grow: 1.12, pop: 0.03, out: 0.35, rot: [0, 6.28], col: [P.lemon], glow: 1.1, ink: 2, stick: true },
      ticks(9, P.white, { view: true, r: [0.8, 1], v: [9, 13], stick: true }),
      { n: 7, sprite: 'star5', shape: 'ring', view: true, r: [0.4, 0.6], v: [5, 7.4], gravity: 9, drag: 1.4, life: [0.62, 0.95], size: [0.34, 0.56], pop: 0.06, spin: [3, 8], rot: [-0.6, 0.6], col: [P.lemon, P.gold], glow: 1.05, ink: 2, stick: true, tint: 'main' },
      glints(4, [P.cream], { shape: 'ring', view: true, r: [0.8, 1.2], v: [2, 3], stick: true }),
    ],
  },
  hearts: {
    layers: [
      { n: 7, sprite: 'heart', shape: 'fan', view: true, front: 0.5, aim: [0, 1], spread: 1.25, r: [0.25, 0.6], v: [2, 4.2], gravity: -1, drag: 1.8, flutter: 0.16, delay: [0, 0.22], life: [0.75, 1.2], size: [0.28, 0.58], pop: 0.14, out: 0.25, rot: [-0.35, 0.35], col: [['#ff4f8b', '#ffd9e6'], ['#ff7eb0', '#ffeef5'], ['#ff3b5c', '#ffd0d4']], glow: 1.02, ink: 2, stick: true, tint: 'main' },
      glints(4, [P.cream], { shape: 'cone', aim: [0, 1], spread: 1.1, r: [0.4, 0.9], stick: true }),
    ],
  },
  confetti: {
    layers: [
      { n: 34, sprite: ['rect', 'rect', 'bit'], shape: 'cone', aim: [0, 1], spread: 1.05, r: [0, 0.4], v: [6, 15], life: [1.5, 2.6], size: [0.17, 0.28], pop: 0.05, ...CONFETTI, gravity: 7, drag: 2.6, inherit: 1.5 },
      { n: 10, sprite: 'dot', shape: 'cone', aim: [0, 1], spread: 1.05, r: [0, 0.4], v: [6, 15], life: [1.5, 2.4], size: [0.11, 0.16], pop: 0.05, ...CONFETTI, gravity: 7, drag: 2.6, inherit: 1.5 },
      { n: 6, sprite: 'streamer', shape: 'ring', lift: 1.05, r: [0.1, 0.3], v: [7, 12], life: [1.3, 2.1], size: [0.42, 0.62], pop: 0.06, ...CONFETTI, spin: [3, 7], gravity: 7, drag: 2.7, inherit: 1.5 },
      { n: 1, sprite: 'boom', life: [0.12, 0.12], size: [1.7, 1.7], grow: 1.2, pop: 0.025, out: 0.4, rot: [0, 6.28], front: -0.5, col: [P.lemon], glow: 1.15, ink: 2, stick: true },
      ticks(8, P.white, { view: true, r: [0.75, 0.9], v: [8, 12], stick: true }),
    ],
  },
  itembox: {
    layers: [
      { n: 1, sprite: 'boom', y: -0.2, life: [0.13, 0.13], size: [1.75, 1.75], grow: 1.2, pop: 0.025, out: 0.4, rot: [0, 6.28], front: -0.5, col: [P.lemon], glow: 1.15, ink: 2, stick: true },
      ticks(8, P.white, { shape: 'fan', view: true, aim: [0, 1], gap: 0.5, spread: 3.1, y: -0.2, r: [0.8, 0.95], v: [8, 12], stick: true }),
      { n: 6, sprite: 'flap', face: 'tumble', shape: 'wings', aim: [0.3, 0.6], spread: 0.6, r: [0.3, 0.5], v: [4, 8], gravity: 16, drag: 1.4, life: [0.45, 0.75], size: [0.42, 0.66], spin: [8, 16], rot: [0, 6.28], out: 0.3, col: CARD, tint: 'main', lit: true, ink: 2, inherit: 0.86 },
      { n: 6, sprite: 'paw', shape: 'fan', view: true, aim: [0, 1], gap: 0.75, spread: 2.7, r: [0.4, 0.6], v: [5, 7.5], gravity: 7, drag: 2, life: [0.5, 0.75], size: [0.26, 0.38], pop: 0.05, spin: [1, 4], rot: [-0.5, 0.5], col: [P.pink, P.sky, P.nip], glow: 1.08, ink: 2, stick: true },
      { n: 4, sprite: 'star5', shape: 'fan', view: true, aim: [0, 1], gap: 0.7, spread: 2, r: [0.5, 0.6], v: [6, 8], gravity: 8, drag: 2, life: [0.45, 0.65], size: [0.26, 0.4], pop: 0.05, spin: [3, 8], col: [P.lemon], glow: 1.08, ink: 2, stick: true },
      { n: 18, sprite: ['rect', 'bit', 'dot'], shape: 'wings', aim: [0.2, 0.9], spread: 0.6, r: [0.1, 0.4], v: [4, 10], life: [0.6, 1.1], size: [0.13, 0.2], ...CONFETTI, inherit: 0.88 },
    ],
  },
  leaves: { rides: true,
    layers: [
      { n: 15, sprite: ['leafA', 'leafB', 'leafA'], shape: 'cone', aim: [0.6, 1], spread: 1.05, r: [0, 0.4], v: [4, 10], life: [0.9, 1.7], size: [0.34, 0.58], pop: 0.05, col: LEAVES, tint: 'main', vary: 0.08, ...FALLING, drag: 2.6, inherit: 0.9 },
      ticks(5, P.white, { view: true, r: [0.4, 0.5], v: [7, 10], stick: true }),
    ],
  },
  petals: { rides: true,
    layers: [
      { n: 22, sprite: 'petal', shape: 'cone', aim: [0.5, 1], spread: 1.1, r: [0, 0.4], v: [3.4, 9], life: [1.1, 2], size: [0.26, 0.42], pop: 0.05, col: PETALS, tint: 'main', ...FALLING, glow: 1.05, flutter: 0.55, gravity: 3, drag: 2.5, inherit: 0.9 },
      ticks(5, P.white, { view: true, r: [0.4, 0.5], v: [7, 10], stick: true }),
    ],
  },
  shards: {
    layers: [
      { n: 1, sprite: 'boom', life: [0.13, 0.13], size: [1.7, 1.7], pop: 0.025, out: 0.35, rot: [0, 6.28], col: [P.cream], glow: 1.2, ink: 2, stick: true },
      ticks(8, P.white, { view: true, r: [0.6, 0.8], v: [8, 12], stick: true }),
      puffs(3, P.smoke, { shape: 'ring', lift: 0.2, r: [0.3, 0.4], v: [3, 4.4], drag: 5, size: [0.26, 0.4], life: [0.24, 0.36], y: 0.1, inherit: 1.3 }),
      { n: 12, sprite: ['shardA', 'shardB'], face: 'tumble', shape: 'dome', r: [0.05, 0.3], v: [4, 8.6], gravity: 24, drag: 0.8, bounce: true, life: [1, 1.6], size: [0.34, 0.62], spin: [9, 20], rot: [0, 6.28], out: 0.12, col: CHINA, tint: 'main', lit: true, glow: 1.04, ink: 2, inherit: 1.3 },
      { n: 1, sprite: 'handle', face: 'tumble', shape: 'cone', aim: [0.6, 1], spread: 0.6, v: [5.5, 7.5], gravity: 24, drag: 0.6, bounce: true, life: [1.5, 1.7], size: [0.56, 0.62], spin: [8, 12], out: 0.12, col: [CHINA[0]], tint: 'main', lit: true, ink: 2, inherit: 1.3 },
      crumbs(9, [['#f7fbff', '#ffffff']], { tint: 'main', v: [3, 7], inherit: 1.3 }),
    ],
  },
  glass: {
    layers: [
      ticks(8, P.white, { view: true, r: [0.5, 0.6], v: [8, 12], stick: true }), flashStar(1.7, P.sky, { front: 0.4 }),
      { n: 15, sprite: ['glassA', 'glassB'], face: 'tumble', shape: 'dome', r: [0.05, 0.3], v: [4, 9.4], gravity: 23, drag: 0.8, bounce: true, life: [0.9, 1.5], size: [0.4, 0.74], spin: [8, 18], rot: [0, 6.28], out: 0.12, col: [['#2fb4ff', '#ffffff'], ['#5fd0ff', '#ffffff']], tint: 'main', glow: 1.1, glassy: true, ink: 2, inherit: 1.3 },
      glints(8, [P.sky, P.white], { shape: 'dome', r: [0.2, 0.8], v: [1.5, 5], gravity: 8, life: [0.4, 0.9], size: [0.24, 0.44], inherit: 1.3 }),
    ],
  },
  splinters: {
    layers: [
      ticks(7, P.white, { view: true, r: [0.5, 0.6], v: [8, 12], stick: true }),
      puffs(4, P.dust, { shape: 'ball', r: [0, 0.2], v: [2, 3.4], drag: 5, size: [0.3, 0.48], life: [0.28, 0.42], inherit: 1.3 }),
      { n: 13, sprite: 'splinter', face: 'tumble', shape: 'cone', aim: [0.7, 1], spread: 1.1, r: [0, 0.2], v: [5, 11], gravity: 22, drag: 0.8, bounce: true, life: [0.8, 1.3], size: [0.44, 0.84], spin: [8, 18], rot: [0, 6.28], out: 0.14, col: SPLINTERS, tint: 'main', lit: true, ink: 2, inherit: 1.3 },
      crumbs(7, [['#e0a35c', '#f2c98c']], { tint: 'main', inherit: 1.3 }),
    ],
  },
  paper: {
    layers: [
      { n: 6, sprite: 'sheet', shape: 'cone', aim: [0.4, 1], spread: 0.95, r: [0, 0.3], v: [5, 10], life: [1.4, 2.3], size: [0.6, 0.86], pop: 0.05, col: [['#fffdf4', '#f3ecd8']], tint: 'main', ...FALLING, glow: 1.1, spin: [1.6, 4], gravity: 4, drag: 2.5, flutter: 0.7, inherit: 1.3 },
      { n: 9, sprite: 'scrap', shape: 'cone', aim: [0.4, 1], spread: 1.1, r: [0, 0.3], v: [4, 10], life: [1, 1.8], size: [0.26, 0.42], pop: 0.05, col: [['#fffdf4', '#f3ecd8']], tint: 'main', ...FALLING, glow: 1.1, drag: 2.5, flutter: 0.6, inherit: 1.3 },
      ticks(5, P.white, { view: true, r: [0.4, 0.5], v: [7, 10], stick: true }),
    ],
  },
  soil: {
    layers: [
      puffs(6, ['#b28a68', '#d9b391'], { shape: 'ring', lift: 0.25, r: [0.2, 0.4], v: [2.6, 4], drag: 5, size: [0.36, 0.58], life: [0.32, 0.5], y: 0.12, inherit: 1.3 }),
      { n: 9, sprite: 'clod', shape: 'dome', r: [0.05, 0.3], v: [3, 7], gravity: 24, drag: 0.6, bounce: true, life: [0.7, 1.1], size: [0.16, 0.32], spin: [3, 9], rot: [0, 6.28], out: 0.15, col: EARTH, tint: 'main', lit: true, ink: 2, inherit: 1.3 },
      crumbs(12, EARTH, { tint: 'main', v: [3, 7.5], life: [0.5, 0.8], inherit: 1.3 }),
      { n: 4, sprite: ['shardA', 'shardB'], face: 'tumble', shape: 'dome', r: [0.1, 0.3], v: [3.4, 6.4], gravity: 24, drag: 0.8, bounce: true, life: [0.9, 1.4], size: [0.3, 0.48], spin: [8, 16], rot: [0, 6.28], out: 0.12, col: TERRACOTTA, lit: true, ink: 2, inherit: 1.3 },
      { n: 5, sprite: ['leafA', 'catnip'], shape: 'cone', aim: [0, 1], spread: 1, v: [3, 6.5], life: [0.8, 1.3], size: [0.28, 0.44], col: NIP, ...FALLING, inherit: 1.3 },
      { n: 5, sprite: 'petal', shape: 'cone', aim: [0, 1], spread: 1, v: [3, 6.5], life: [0.9, 1.5], size: [0.2, 0.28], col: PETALS, ...FALLING, inherit: 1.3 },
    ],
  },
  feathers: { // for one beat the cat has wings, then they are just feathers
    layers: [
      plume(10, 1.26, 0.86, 1.42, FEATHERS), plume(6, 0.85, 1.36, 1.95, FEATHERS, { front: -0.35 }),
      ticks(8, P.white, { shape: 'fan', view: true, aim: [0, 1], gap: 0.5, spread: 3.1, r: [0.7, 0.9], v: [8, 12], stick: true }),
      { n: 12, sprite: 'feather', shape: 'wings', aim: [0.3, 0.7], spread: 0.6, r: [0.4, 0.9], v: [2.5, 7], delay: [0.1, 0.2], life: [1, 1.8], size: [0.5, 0.8], pop: 0.05, col: FEATHERS, tint: 'main', ...FALLING, glow: 1.08, spin: [1, 2.8], gravity: 3.4, drag: 2.6, flutter: 0.7, inherit: 0.9 },
    ],
  },
  catnip: {
    flash: { color: '#9dff5a', radius: 6, power: 1.2, time: 0.3 },
    layers: [
      halo(2.6, P.nip, { life: [0.4, 0.4] }),
      { n: 2, sprite: 'swirl', front: -0.5, life: [0.42, 0.5], size: [1.7, 2.2], grow: 1.5, pop: 0.08, exit: 'dots', out: 0.6, rot: [0, 6.28], spin: [7, 9], col: [P.nip2, P.nip], glow: 1.15, ink: 1, stick: true, delay: 0.07 },
      { n: 14, sprite: ['catnip', 'catnip', 'leafA'], face: 'tumble', shape: 'ring', r: [0.35, 0.7], v: [1.6, 3.2], rise: [1, 4], drag: 1.5, swirl: 8.5, gravity: 1, life: [0.65, 1.15], size: [0.28, 0.46], pop: 0.05, spin: [3, 8], out: 0.25, col: NIP, lit: true, ink: 1, glow: 1.08, stick: true },
      glints(7, [P.nip2, P.lemon], { r: [0.5, 1.1], life: [0.4, 0.85], stick: true }),
    ],
  },
  yarn: {
    layers: [
      ticks(8, P.white, { view: true, r: [0.5, 0.7], v: [8, 12] }),
      { n: 9, sprite: 'fluff', shape: 'ball', r: [0.1, 0.3], v: [2, 5], drag: 3, gravity: 3, life: [0.5, 0.9], size: [0.24, 0.42], spin: [1, 4], rot: [0, 6.28], out: 0.5, col: [['#ff8fa8', '#ffc2cf']], tint: 'main', lit: true, bright: true, ink: 1 },
      { n: 10, sprite: ['yarnA', 'yarnB'], shape: 'ball', r: [0.1, 0.4], v: [3.4, 7], drag: 1.6, gravity: 12, life: [0.6, 1], size: [0.46, 0.78], pop: 0.08, spin: [3, 8], rot: [0, 6.28], out: 0.3, col: [['#ff4d6d', '#ffc2cf']], tint: 'main', lit: true, bright: true, glow: 1.05, ink: 2 },
      { n: 2, sprite: 'ball', shape: 'dome', r: [0.1, 0.2], v: [4, 6.5], gravity: 20, drag: 0.5, bounce: true, life: [0.8, 1.1], size: [0.34, 0.44], spin: [5, 9], out: 0.2, col: [['#ff4d6d', '#ffc2cf']], tint: 'main', lit: true, bright: true, ink: 2 },
    ],
  },
  cardboard: {
    layers: [
      { n: 1, sprite: 'boom', life: [0.15, 0.15], size: [2.5, 2.5], grow: 1.15, pop: 0.03, out: 0.35, rot: [0, 6.28], front: -0.5, col: [P.lemon], glow: 1.1, ink: 2, stick: true },
      ticks(10, P.white, { view: true, r: [0.9, 1.1], v: [10, 15], stick: true }),
      puffs(6, P.dust, { shape: 'wings', aim: [0.5, 0.4], r: [0.3, 0.5], v: [4, 8], drag: 5, size: [0.4, 0.7], life: [0.26, 0.42], inherit: 0.8 }),
      { n: 8, sprite: 'flap', face: 'tumble', shape: 'wings', aim: [0.4, 0.75], spread: 0.6, r: [0.3, 0.6], v: [5, 10], gravity: 16, drag: 1.1, life: [0.5, 0.85], size: [0.46, 0.76], spin: [6, 14], rot: [0, 6.28], out: 0.25, col: CARD, tint: 'main', lit: true, ink: 2, inherit: 0.88 },
      { n: 6, sprite: 'star5', shape: 'fan', view: true, aim: [0, 1], gap: 0.7, spread: 2.6, r: [0.5, 0.7], v: [6, 9], gravity: 10, drag: 1.4, life: [0.5, 0.75], size: [0.28, 0.42], pop: 0.06, spin: [3, 8], col: [P.lemon, P.sky, P.pink], glow: 1.05, ink: 2, stick: true },
      { n: 10, sprite: ['rect', 'bit'], shape: 'ball', r: [0.2, 0.5], v: [5, 9], life: [0.6, 1], size: [0.12, 0.2], ...CONFETTI, inherit: 0.8 },
    ],
  },
  kibble: { // dozens of these per lap: a wink, not an event
    layers: [
      ringOut(0.6, 1.5, 0.2, P.gold, { front: -0.5 }), flashStar(1.9, P.gold, { aspect: 1, life: [0.16, 0.16] }),
      { n: 3, sprite: 'biscuit', shape: 'fan', view: true, aim: [0, 1], spread: 1.3, r: [0.35, 0.45], v: [3.6, 5], gravity: 13, drag: 1, life: [0.3, 0.42], size: [0.18, 0.25], spin: [4, 9], col: [['#d98a45', '#ffd9a0']], ink: 2, stick: true },
      glints(5, [P.gold, P.cream], { shape: 'ring', view: true, r: [0.55, 0.75], v: [2, 3.2], size: [0.22, 0.38], life: [0.2, 0.36], stick: true }),
    ],
  },
  tuna: {
    flash: { color: '#ffcf3a', radius: 7, power: 1.9, time: 0.4 },
    layers: [
      floorRays(5.8, 0.8, P.gold, { y: -0.64, spin: [1, 1], glow: 1.1 }),
      flashStar(4.8, P.gold, { aspect: 0.4, life: [0.34, 0.34], ink: 2 }),
      groundRing(1.2, 4.6, 0.34, P.gold, { y: -0.62, stick: true, glow: 1.25 }), groundRing(1, 3.2, 0.34, P.amber, { y: -0.62, stick: true, delay: [0.07, 0.07], glow: 1.2 }),
      { n: 6, sprite: 'fish', shape: 'fan', view: true, aim: [0, 1], gap: 0.8, spread: 2.8, r: [0.7, 0.9], v: [4.5, 6.5], gravity: 7, drag: 1.6, life: [0.6, 0.9], size: [0.42, 0.6], pop: 0.06, rot: [-0.5, 0.5], spin: [1, 3], flip: true, col: [P.gold], glow: 1.12, ink: 2, stick: true },
      glints(12, [P.gold, P.cream], { shape: 'ring', view: true, r: [0.8, 1.6], v: [0.6, 2], life: [0.45, 1], delay: [0, 0.25], stick: true }),
    ],
  },
  hiss: {
    flash: { color: '#eaff4a', radius: 12, power: 2, time: 0.32 },
    layers: [
      { n: 1, sprite: 'burstlines', face: 'flat', y: 0.14, life: [0.28, 0.28], size: [7, 7], grow: 1.5, out: 0.5, rot: [0, 6.28], col: [P.white], glow: 1.6, stick: true },
      groundRing(1.6, 13, 0.52, ['#c9f227', '#fdffd9'], { sprite: 'jag', y: 0.1, ink: 2, glow: 1.15, out: 0.3, exit: 'dots', tint: 'main', spin: [0.3, 0.3] }),
      groundRing(1.2, 9, 0.46, ['#ff5a3c', '#ffe08a'], { sprite: 'jag', y: 0.12, ink: 2, delay: [0.07, 0.07], out: 0.3, exit: 'dots', rot: [0.2, 0.2] }),
      ticks(18, P.white, { r: [0.9, 1.2], lift: 0.05, y: 0.25, v: [22, 30], drag: 3.4, life: [0.24, 0.36], size: [0.13, 0.2], aspect: 0.055 }),
      puffs(16, P.dust, { shape: 'ring', lift: 0.1, r: [0.9, 1.1], v: [15, 19], drag: 3.3, size: [0.5, 0.8], life: [0.38, 0.6], y: 0.2 }),
    ],
  },
  purrfect: { own: true, // the best thing a cat can do: a golden star opens behind it like an iris, and a paw is stamped into the air
    flash: { color: '#ffd45a', radius: 5, power: 1.2, time: 0.24 },
    layers: [
      halo(2.6, P.gold, { y: 0.3, front: -0.55, glow: 1 }),
      { n: 1, sprite: 'star4', life: [0.4, 0.4], size: [3, 3], grow: 1.2, y: 0.45, pop: 0.045, exit: 'erode', out: 0.7, rot: [0.785, 0.785], delay: [0.03, 0.03], front: -0.55, col: [P.cyan], glow: 1.25, ink: 1, stick: true },
      { n: 1, sprite: 'star4', life: [0.44, 0.44], size: [5.6, 5.6], grow: 1.2, y: 0.45, aspect: 0.62, pop: 0.045, exit: 'erode', out: 0.78, rot: [-0.06, -0.06], front: -0.5, col: [['#ffc21a', '#ffffff']], glow: 1.2, ink: 2, stick: true },
      groundRing(1.2, 4.6, 0.32, P.gold, { stick: true, glow: 1.3 }), groundRing(1, 3.2, 0.3, P.cyan, { stick: true, delay: [0.06, 0.06], glow: 1.25 }),
      ticks(12, P.white, { shape: 'fan', view: true, aim: [0, 1], gap: 0.5, spread: 3.1, y: 0.5, r: [1, 1.2], v: [12, 15], size: [0.11, 0.17], life: [0.18, 0.26], stick: true }),
      { n: 6, sprite: 'star4', shape: 'fan', view: true, aim: [0, 1], gap: 0.8, spread: 3, y: 0.5, r: [1, 1.1], v: [6, 7.4], drag: 4.5, life: [0.45, 0.65], size: [0.5, 0.75], pop: 0.05, out: 0.6, col: [P.gold, P.cyan], glow: 1.5, ink: 1, stick: true },
      { n: 1, sprite: 'paw', view: true, y: 1.88, life: [0.5, 0.5], size: [0.56, 0.56], pop: 0.09, out: 0.22, delay: [0.05, 0.05], rot: [-0.12, -0.12], col: [P.gold], glow: 1.15, ink: 2, stick: true },
      glints(7, [P.cream, P.gold], { shape: 'ring', view: true, y: 0.5, r: [0.9, 1.9], v: [0.2, 0.7], life: [0.35, 0.8], delay: [0.12, 0.4], size: [0.25, 0.5], stick: true }),
    ],
  },
  zoomies: {
    flash: { color: '#ff7ae0', radius: 7, power: 2, time: 0.36 },
    layers: [
      floorRays(6.4, 0.62, P.pink, { y: -0.64, spin: [2.6, 2.6] }),
      flashStar(5.4, MANIA[1], { aspect: 0.4, life: [0.3, 0.3], ink: 2 }),
      ...([0, 1, 2, 3] as const).map((i) => groundRing(1.4 - i * 0.15, 5 - i * 0.95, 0.34, MANIA[i], { y: -0.62, stick: true, delay: [i * 0.045, i * 0.045], glow: 1.25 })),
      ...wings(10, 1.4, MANIA, { y: 0, tint: undefined }),
      sparks(22, MANIA, { shape: 'fan', view: true, aim: [0, 1], gap: 0.7, spread: 3.1, r: [0.8, 1.1], v: [9, 17], drag: 4, gravity: 3, size: [0.14, 0.24], life: [0.24, 0.46], stick: true }),
      { n: 6, sprite: 'swirl', shape: 'fan', view: true, aim: [0, 1], gap: 0.9, spread: 2.9, r: [0.9, 1.2], v: [3.4, 5], drag: 2.4, life: [0.5, 0.75], size: [0.5, 0.74], pop: 0.06, spin: [9, 14], col: MANIA, glow: 1.15, ink: 2, stick: true },
      { n: 8, sprite: 'star5', shape: 'fan', view: true, aim: [0, 1], gap: 0.8, spread: 2.9, r: [0.8, 1], v: [6, 9], drag: 1.8, gravity: 5, life: [0.55, 0.85], size: [0.3, 0.5], pop: 0.05, spin: [4, 9], col: MANIA, glow: 1.1, ink: 2, stick: true },
    ],
  },
  reddot: {
    flash: { color: '#ff2a2a', radius: 8, power: 2.2, time: 0.3 },
    layers: [
      { n: 1, sprite: 'burstlines', life: [0.3, 0.3], size: [3, 3], grow: 1.4, out: 0.5, rot: [0, 6.28], col: [P.red], glow: 1.5, stick: true },
      halo(3, P.red), ringOut(0.4, 3, 0.3, P.red, { ink: 0, glow: 1.7 }), ringOut(0.3, 2, 0.3, P.red, { ink: 0, glow: 1.7, delay: [0.06, 0.06] }),
      sparks(10, [P.red], { shape: 'ring', view: true, r: [0.2, 0.3], v: [7, 11], gravity: 2, drag: 4, glow: 2.2 }),
      flashStar(2, P.red, { aspect: 1, glow: 2 }),
    ],
  },
  snow: {
    layers: [
      puffs(7, ['#f6faff', '#ffffff'], { shape: 'cone', aim: [0.5, 1], spread: 0.95, r: [0, 0.35], v: [3, 6.4], drag: 4.4, gravity: 2, size: [0.4, 0.7], life: [0.32, 0.5], glow: 1.08, inherit: 0.84 }),
      { n: 18, sprite: 'dot', shape: 'cone', aim: [0.5, 1], spread: 0.95, v: [4, 11], gravity: 14, drag: 1.2, life: [0.4, 0.8], size: [0.09, 0.19], out: 0.3, col: [P.white], lit: true, glow: 1.1, ink: 1, inherit: 0.86 },
      { n: 6, sprite: 'flake', shape: 'cone', aim: [0.3, 1], spread: 1, v: [3, 6], gravity: 2, drag: 2.2, flutter: 0.3, life: [0.6, 1.1], size: [0.28, 0.44], spin: [1, 3], pop: 0.08, col: [['#d2eeff', '#ffffff']], glow: 1.15, ink: 1, inherit: 0.88 },
    ],
  },
  sand: {
    layers: [
      puffs(6, ['#efca84', '#ffe9bd'], { shape: 'cone', aim: [1, 0.6], spread: 0.6, r: [0, 0.3], v: [3, 6.6], drag: 4.2, size: [0.42, 0.72], life: [0.28, 0.46], tint: 'main', inherit: 0.84 }),
      { n: 30, sprite: ['dot', 'crumb'], shape: 'cone', aim: [1, 0.9], spread: 0.55, v: [5, 13], gravity: 19, drag: 0.9, life: [0.35, 0.7], size: [0.06, 0.13], out: 0.2, col: [['#f3d28e', '#ffe9bd'], ['#d59f4c', '#f3d79b']], lit: true, tint: 'main', vary: 0.08, inherit: 0.86 },
    ],
  },
  water: { rides: true,
    layers: [
      groundRing(0.4, 2.7, 0.4, P.foam, { ink: 0, alpha: 0.85, glow: 0.95, lit: true, stick: true }),
      { n: 7, sprite: ['tongueA', 'tongueB'], face: 'fly', aspect: -1.6, shape: 'ring', lift: 0.95, r: [0.24, 0.34], v: [0.35, 0.6], life: [0.24, 0.36], size: [0.4, 0.64], grow: 1.25, pop: 0.07, out: 0.5, pivot: true, flip: true, col: [P.water, P.water2], lit: true, glow: 1.12, ink: 2, tint: 'main', stick: true },
      { n: 10, sprite: 'drop', face: 'fly', aspect: 1.25, shape: 'dome', r: [0.1, 0.25], v: [4, 8], gravity: 22, life: [0.32, 0.6], size: [0.12, 0.23], out: 0.15, col: [P.water, P.foam], lit: true, glow: 1.15, ink: 2, tint: 'main', stick: true },
    ],
  },
  steam: {
    layers: [
      puffs(7, P.white, { shape: 'cone', aim: [0.25, 1], spread: 0.3, r: [0, 0.15], v: [2.6, 7.4], gravity: -1.6, drag: 3, delay: [0, 0.12], life: [0.55, 0.95], size: [0.26, 0.42], grow: 2.5, glow: 1.06, out: 0.6 }),
      { n: 5, sprite: 'dash', face: 'streak', shape: 'cone', aim: [0.25, 1], spread: 0.34, r: [0.2, 0.4], v: [9, 14], drag: 4, life: [0.18, 0.28], size: [0.09, 0.14], aspect: 0.08, out: 0.7, col: [P.white], glow: 1.5, ink: 1 },
    ],
  },
  embers: {
    layers: [
      { n: 1, sprite: 'flame1', frames: 4, face: 'stand', pivot: true, aspect: 1.45, life: [0.34, 0.34], size: [1.15, 1.15], grow: 1.25, pop: 0.05, out: 0.6, flip: true, col: [P.fire], glow: 1.7, ink: 1, tint: 'main' },
      { n: 4, sprite: 'flame1', frames: 4, face: 'stand', pivot: true, aspect: 1.3, shape: 'ring', r: [0.3, 0.42], v: [0.6, 1.2], life: [0.2, 0.32], size: [0.4, 0.66], grow: 1.2, pop: 0.05, out: 0.6, flip: true, col: [P.fire], glow: 1.7, ink: 1, tint: 'main' },
      { n: 22, sprite: 'ember', shape: 'dome', r: [0, 0.35], v: [2, 7], gravity: -3, drag: 1.8, flutter: 0.35, life: [0.6, 1.3], size: [0.1, 0.22], spin: [1, 5], out: 0.6, col: [P.orange, P.amber], glow: 1.8, tint: 'main' },
      sparks(10, [P.orange, P.orange2], { aim: [0, 1], spread: 0.9, v: [6, 12], gravity: 9 }),
    ],
  },
  electric: {
    flash: { color: '#8df3ff', radius: 9, power: 2.6, time: 0.26 },
    layers: [
      halo(2.6, P.cyan),
      { n: 6, sprite: 'bolt1', frames: 3, shape: 'ring', view: true, r: [0.5, 0.7], v: [0.6, 1], face: 'fly', aspect: 1.25, delay: [0, 0.14], life: [0.16, 0.28], size: [1, 1.6], out: 0.2, flip: true, col: [P.cyan, ['#ffe94a', '#ffffff']], glow: 1.6, ink: 2, stick: true, tint: 'main' },
      sparks(12, [P.cyan, P.lemon], { shape: 'ring', view: true, r: [0.3, 0.4], v: [6, 12], gravity: 8, drag: 3, life: [0.18, 0.36], glow: 2, stick: true }),
      flashStar(1.8, P.cyan, { glow: 2 }),
    ],
  },
  notes: { layers: [{ n: 5, sprite: ['noteA', 'noteB'], shape: 'fan', view: true, front: 0.5, aim: [0, 1], spread: 1.05, r: [0.3, 0.6], v: [2, 3.6], gravity: -0.8, drag: 1.6, flutter: 0.24, delay: 0.08, life: [0.85, 1.25], size: [0.56, 0.8], pop: 0.14, out: 0.25, rot: [-0.35, 0.35], col: [['#ff5fa2', '#ffffff'], ['#36c5f0', '#ffffff'], ['#ffc233', '#ffffff'], ['#8f6bff', '#ffffff']], glow: 1.02, ink: 2, stick: true, tint: 'main' }] },
  zzz: { layers: [{ n: 3, sprite: 'zed', shape: 'cone', view: true, aim: [0.5, 1], spread: 0.06, v: [1.95, 2.05], drag: 0.4, r: [0.1, 0.1], delay: 0.36, life: [1.25, 1.25], size: [0.24, 0.24], grow: 2.5, pop: 0.14, out: 0.22, rot: [0.05, 0.3], flutter: 0.06, col: [['#9ccbff', '#ffffff']], ink: 2, stick: true, tint: 'main' }] },
  exclaim: {
    layers: [
      { n: 1, sprite: 'bang', view: true, y: 0.78, life: [0.6, 0.6], size: [1.15, 1.15], aspect: 1.1, pop: 0.09, out: 0.18, rot: [0.1, 0.1], col: [['#ff3b30', '#ffffff']], glow: 1.1, ink: 2, stick: true, tint: 'main' },
      ticks(8, P.white, { view: true, r: [0.62, 0.72], v: [6, 8.5], y: 0.78, size: [0.1, 0.15], life: [0.2, 0.28], stick: true }),
    ],
  },
  anger: {
    layers: [
      { n: 1, sprite: 'vein', view: true, shape: 'cone', aim: [-0.8, 0.75], spread: 0.01, r: [0.66, 0.66], life: [1, 1], size: [0.74, 0.74], pop: 0.12, out: 0.16, rot: [0.15, 0.15], col: [['#ff2f3f', '#ff2f3f']], glow: 1.05, ink: 2, stick: true, tint: 'main' },
      puffs(2, P.white, { sprite: 'puffC', shape: 'fan', view: true, aim: [0, 1], spread: 1.7, r: [0.5, 0.6], v: [1.8, 2.4], drag: 3, size: [0.26, 0.34], delay: [0.1, 0.2], life: [0.4, 0.55], stick: true }),
    ],
  },
  sweat: { layers: [{ n: 5, sprite: 'drop', view: true, face: 'fly', aspect: 1.35, shape: 'fan', aim: [0, 1], spread: 1.25, r: [0.4, 0.55], v: [3.2, 5], gravity: 11, delay: [0, 0.1], life: [0.42, 0.62], size: [0.24, 0.36], pop: 0.05, out: 0.25, col: [['#7fd6ff', '#ffffff']], glow: 1.05, ink: 2, stick: true }] },
  trickland: { // colours only: the dust is that of the landing
    flash: { color: '#7fe8ff', radius: 4.5, power: 1.4, time: 0.2 },
    layers: [
      groundRing(1, 4.4, 0.28, P.cyan, { stick: true, glow: 1.35 }), groundRing(0.8, 3, 0.28, P.pink, { stick: true, delay: [0.05, 0.05], glow: 1.3 }),
      sparks(10, [P.cyan, P.pink, P.lemon], { shape: 'ring', lift: 0.9, r: [0.8, 1.1], v: [7, 12], gravity: 10, drag: 4, size: [0.12, 0.18], stick: true }),
      { n: 8, sprite: 'star5', shape: 'ring', lift: 0.55, r: [0.7, 0.9], v: [6, 8], gravity: 10, drag: 2.4, life: [0.4, 0.6], size: [0.26, 0.4], pop: 0.05, spin: [3, 8], col: [P.lemon, P.cyan, P.pink], glow: 1.1, ink: 2, stick: true, tint: 'main' },
    ],
  },
  overtake: {
    layers: [
      { n: 3, sprite: 'chevron', view: true, shape: 'cone', aim: [0, 1], spread: 0.01, r: [0.55, 0.55], v: [3.4, 3.4], drag: 2.2, delay: 0.1, life: [0.5, 0.5], size: [0.68, 0.68], pop: 0.07, out: 0.35, col: [['#35c8ff', '#ffffff']], glow: 1.12, ink: 2, stick: true, tint: 'main' },
      ticks(6, P.white, { view: true, shape: 'fan', aim: [0, 1], spread: 1.7, r: [0.75, 0.9], y: 0.4, v: [6, 9], stick: true }),
      glints(4, [P.sky, P.cream], { shape: 'ring', view: true, r: [0.5, 0.8], stick: true }),
    ],
  },
  trick: {
    layers: [
      { n: 1, sprite: 'swirl', front: -0.55, life: [0.42, 0.42], y: -0.08, size: [2.2, 2.2], grow: 1.3, pop: 0.06, exit: 'dots', out: 0.6, spin: [-13, -13], col: [P.pink], glow: 1.15, ink: 1, stick: true },
      { n: 1, sprite: 'swirl', front: -0.5, life: [0.36, 0.36], y: -0.08, size: [1.6, 1.6], grow: 1.3, pop: 0.06, exit: 'dots', out: 0.6, rot: [2.2, 2.2], spin: [-17, -17], delay: [0.04, 0.04], col: [P.sky], glow: 1.15, ink: 1, stick: true, tint: 'both' },
      ticks(10, P.white, { shape: 'fan', view: true, aim: [0, 1], gap: 0.5, spread: 3.1, r: [0.9, 1.1], v: [8, 12], stick: true }),
      { n: 6, sprite: 'star5', shape: 'fan', view: true, aim: [0, 1], gap: 0.8, spread: 3, r: [0.7, 0.9], v: [5, 6.6], gravity: 4, drag: 2.4, life: [0.42, 0.62], size: [0.26, 0.42], pop: 0.05, spin: [5, 10], rot: [-0.5, 0.5], col: [P.lemon, P.sky, P.pink], glow: 1.1, ink: 2, stick: true, tint: 'both' },
    ],
  },
  bonk: { rides: true,
    layers: [
      { n: 1, sprite: 'boom', life: [0.15, 0.15], size: [1.35, 1.35], grow: 1.2, pop: 0.03, out: 0.4, rot: [0, 6.28], front: 0.8, col: [P.lemon], glow: 1.15, ink: 2, tint: 'main', stick: true },
      ticks(7, P.white, { view: true, r: [0.6, 0.75], v: [7, 11], stick: true }),
      puffs(4, P.smoke, { shape: 'ring', view: true, r: [0.5, 0.6], v: [2.8, 4.4], drag: 5, size: [0.26, 0.42], life: [0.26, 0.4], front: -0.4, stick: true }),
      { n: 3, sprite: 'star5', shape: 'ring', view: true, r: [0.4, 0.5], v: [4.4, 6], gravity: 8, drag: 1.4, life: [0.4, 0.6], size: [0.22, 0.32], pop: 0.05, spin: [4, 9], col: [P.lemon], glow: 1.05, ink: 2, tint: 'main', stick: true },
    ],
  },
  fur: { rides: true,
    layers: [
      { n: 1, sprite: 'boom', life: [0.13, 0.13], size: [1.3, 1.3], grow: 1.2, pop: 0.03, out: 0.4, rot: [0, 6.28], front: 0.6, col: [P.cream], glow: 1.15, ink: 2, stick: true },
      ticks(6, P.white, { view: true, r: [0.5, 0.65], v: [7, 10], stick: true }),
      { n: 7, sprite: 'tuft', shape: 'ring', view: true, front: 0.4, r: [0.4, 0.55], v: [3.8, 6.8], drag: 3, gravity: 2.4, flutter: 0.3, life: [0.5, 0.9], size: [0.5, 0.72], spin: [1, 4], rot: [0, 6.28], pop: 0.05, out: 0.4, flip: true, col: [['#f4e6d0', '#ffffff']], tint: 'main', vary: 0.1, lit: true, ink: 1, stick: true },
    ],
  },
  pawprint: { layers: [{ n: 1, sprite: 'paw', face: 'flat', along: true, y: 0.02, life: [2.6, 3.2], size: [0.34, 0.34], pop: 0.05, exit: 'fade', out: 0.6, rot: [-0.12, 0.12], col: [['#3d6fa8', '#3d6fa8']], lit: true, alpha: 0.6, tint: 'main' }] },
};

/** The continuous sparks of a claw-drift. Higher tiers are denser and larger, and each has a shape of its own. */
const drift = (tier: 1 | 2 | 3, more: readonly Layer[]): readonly Layer[] => [
  { n: 17, sprite: 'boom', life: [0.05, 0.08], size: [0.3 + tier * 0.16, 0.42 + tier * 0.22], pop: 0.015, out: 0.5, rot: [0, 6.28], jitter: 0.03, y: 0.1, col: [P[(['blue', 'orange', 'pink'] as const)[tier - 1]]], glow: 1.45, ink: 1, front: 0.4, over: 2, stick: true, tint: 'main' },
  sparks(34 + tier * 22, TIER[tier], { aim: [1, 0.6], spread: 0.65 + tier * 0.1, r: [0.05, 0.15], v: [4 + tier, 8 + tier * 2], gravity: 16, drag: 1.8, aspect: 0.06, size: [0.08 + tier * 0.02, 0.12 + tier * 0.03], life: [0.14, 0.22 + tier * 0.03], glow: 1.4, inherit: 0.86, over: 2, tint: 'main' }),
  ...more,
];

/** The animated look (StyleSpec.cel) puts these behind the stars of a hit: a ragged star with an ink rim, and needles that point at the cat. */
export const CEL_HIT: readonly Layer[] = [
  { n: 1, sprite: 'boom', life: [0.2, 0.2], size: [3.1, 3.1], grow: 1.1, pop: 0.02, out: 0.3, rot: [0, 6.28], col: [['#ff5a96', '#ffffff']], glow: 1.05, ink: 2, stick: true, front: -0.6 },
  { n: 1, sprite: 'burstlines', view: true, life: [0.24, 0.24], size: [5.4, 5.4], grow: 1.25, pop: 0.02, out: 0.5, rot: [0, 6.28], col: [['#2a1650', '#2a1650']], glow: 1, ink: 0, stick: true },
];

export const EMITTERS: Record<EmitterKind, EmitterDef> = {
  dust: { color: '#f4e4c6', swell: 0.6, layers: [
    puffs(44, P.dust, { sprite: ['puffD', 'puffB', 'puffC'], shape: 'wings', aim: [0.5, 0.3], spread: 0.6, r: [0.08, 0.3], v: [1.4, 5.5], drag: 4, y: 0.04, size: [0.2, 0.48], grow: 1.8, life: [0.18, 0.36], ink: 1, inherit: 0.7, tint: 'main', vary: 0.05 }),
  ] },
  drift1: { color: '#1f9bff', layers: drift(1, [
    zaps(26, [P.blue], { shape: 'cone', aim: [1, 0.7], spread: 1.05, r: [0.05, 0.12], y: 0.08, life: [0.06, 0.11], size: [0.46, 0.8], front: 0.4 }),
  ]), light: { color: '#3fa9ff', radius: 2.2, power: 0.7, flicker: 0.1 } },
  drift2: { color: '#ff7a14', layers: drift(2, [
    flames(30, [P.fire], { shape: 'cone', aim: [1, 0.5], spread: 0.7, y: 0.05, life: [0.1, 0.18], size: [0.55, 0.95], front: 0.4 }),
    { n: 8, sprite: 'star5', shape: 'cone', aim: [1, 0.9], spread: 0.7, v: [3, 6], gravity: 12, drag: 1.4, life: [0.26, 0.42], size: [0.2, 0.32], spin: [4, 10], out: 0.4, col: [P.orange2], glow: 1.1, ink: 2, inherit: 0.86, tint: 'main' },
  ]), light: { color: '#ff9030', radius: 2.6, power: 0.9, flicker: 0.1 } },
  drift3: { color: '#ff2f9a', layers: drift(3, [
    flames(36, [P.pink, P.pink, P.violet], { shape: 'cone', aim: [1, 0.35], spread: 0.8, y: 0.05, life: [0.12, 0.22], size: [0.65, 1.1], front: 0.4 }),
    { n: 15, sprite: ['star5', 'heart'], shape: 'cone', aim: [1, 1], spread: 0.8, v: [3.4, 7], gravity: 11, drag: 1.4, life: [0.32, 0.52], size: [0.22, 0.38], rot: [-0.5, 0.5], spin: [1, 5], out: 0.4, col: [P.pink, P.violet], glow: 1.15, ink: 2, inherit: 0.87, tint: 'main' },
    { n: 16, sprite: 'star4', shape: 'cone', aim: [1, 0.8], spread: 1, r: [0.3, 0.8], v: [2, 5], drag: 2, life: [0.24, 0.46], size: [0.24, 0.46], twinkle: true, out: 0.6, col: [P.cyan, P.cream], glow: 1.8, inherit: 0.88 },
  ]), light: { color: '#ff55bb', radius: 3.1, power: 1.2, flicker: 0.1 } },
  boost: { color: '#4fd13f', layers: [ // burns in the colour of the boost that lit it, unless it is given one
    jets(42, [P.nip, ['#8fe02c', '#ffffd0']], { life: [0.09, 0.16], size: [0.62, 1], pop: 0.015, out: 0.75, spread: 0.6 }),
    sparks(64, [P.nip, P.nip2, P.cream], { shape: 'wings', aim: [1.6, 0.4], spread: 1, r: [0.1, 0.35], v: [4, 11], gravity: 3, drag: 2.5, size: [0.08, 0.15], life: [0.16, 0.3], inherit: 0.84, tint: 'both' }),
    puffs(16, P.mint, { shape: 'wings', aim: [0.6, 0.22], spread: 0.4, r: [0.1, 0.25], v: [2.6, 5], drag: 4, size: [0.2, 0.4], grow: 1.6, life: [0.18, 0.32], inherit: 0.76, tint: 'pale' }),
    { n: 11, sprite: ['catnip', 'leafA'], shape: 'wings', aim: [0.9, 0.8], spread: 0.7, v: [2, 6], life: [0.34, 0.6], size: [0.24, 0.38], col: NIP, ...FALLING, inherit: 0.84, only: 'plain' },
    confettiStars(9, { shape: 'wings', aim: [0.9, 0.8], spread: 0.7, v: [2, 6], life: [0.32, 0.5], size: [0.18, 0.3], inherit: 0.84, only: 'tinted' }),
  ], light: { color: '#8dff5a', radius: 2.8, power: 0.9, flicker: 0.08 } },
  zoomies: { color: '#ff2fa0', layers: [
    { n: 1, forever: true, sprite: 'swirl', front: -0.55, y: 0.1, life: [1, 1], size: [2.3, 2.3], pop: 0.15, spin: [9, 9], col: [P.pink], glow: 1.15, alpha: 0.85, ink: 1, stick: true, tint: 'main' },
    flames(56, MANIA, { shape: 'ring', view: true, r: [0.42, 0.6], life: [0.14, 0.24], size: [0.42, 0.68], front: -0.5, over: 0, tint: undefined }), // a mane of all colours
    sparks(70, MANIA, { shape: 'ball', r: [0.6, 1.05], v: [1, 4], gravity: 0, drag: 1.5, size: [0.1, 0.17], life: [0.16, 0.3], inherit: 0.76 }),
    { n: 16, sprite: ['star5', 'star5', 'swirl'], shape: 'ball', r: [0.6, 1], v: [1.4, 3.4], drag: 1.5, life: [0.26, 0.46], size: [0.24, 0.42], pop: 0.05, spin: [4, 10], col: MANIA, glow: 1.15, ink: 2, inherit: 0.86 },
    { n: 22, sprite: 'star4', shape: 'ball', r: [0.6, 1.3], v: [0.2, 1], life: [0.2, 0.4], size: [0.3, 0.6], pop: 0.05, twinkle: true, out: 0.6, col: MANIA, glow: 1.7, inherit: 0.92 },
  ], light: { color: '#ff7ae0', radius: 3.4, power: 1.1, flicker: 0.1 } },
  tuna: { color: '#ffbe1a', layers: [
    { n: 1, forever: true, sprite: 'rays', face: 'flat', y: -0.62, life: [1, 1], size: [4.4, 4.4], pop: 0.2, spin: [1, 1], col: [P.gold], glow: 1.1, alpha: 0.85, stick: true, tint: 'main' },
    { n: 30, sprite: 'star4', shape: 'ball', r: [0.6, 1.2], v: [0.1, 0.8], rise: [0.3, 1.2], life: [0.3, 0.6], size: [0.32, 0.7], pop: 0.06, twinkle: true, out: 0.6, col: [P.gold, P.cream, P.amber], glow: 1.8, stick: true, tint: 'main' },
    { n: 26, sprite: 'star4', shape: 'ball', r: [0.3, 0.9], v: [0.4, 1.4], drag: 1, gravity: 2, life: [0.3, 0.55], size: [0.26, 0.46], out: 0.7, col: [P.gold, P.cream], glow: 1.6, inherit: 0.62, tint: 'main' },
  ], light: { color: '#ffcf3a', radius: 4.2, power: 1.4, flicker: 0.15 } },
  claws: { color: '#ffb01f', layers: [
    sparks(34, [P.orange, P.orange2, P.cream], { aim: [1, 0.3], spread: 0.45, v: [4, 11], gravity: 0, drag: 2.4, size: [0.08, 0.14], life: [0.12, 0.26], inherit: 0.86, tint: 'main' }),
    { n: 11, sprite: 'splinter', face: 'tumble', shape: 'cone', aim: [0.7, 0.8], spread: 0.6, v: [2.5, 6], drag: 1.5, life: [0.24, 0.44], size: [0.17, 0.34], spin: [8, 18], rot: [0, 6.28], out: 0.3, col: SPLINTERS, lit: true, ink: 2, inherit: 0.84 },
    puffs(9, P.dust, { sprite: ['puffD', 'puffB'], shape: 'cone', aim: [1, 0.35], spread: 0.4, v: [1, 3], drag: 3, size: [0.16, 0.32], life: [0.2, 0.36], grow: 1.7, ink: 1, inherit: 0.72 }),
  ] },
  glide: { color: '#ffffff', layers: [ // the wind that carries it, flowing around it
    { n: 40, sprite: 'dash', face: 'streak', shape: 'ring', axis: 'dir', r: [0.55, 1.05], v: [0.1, 0.5], life: [0.2, 0.36], size: [0.05, 0.09], aspect: 0.14, out: 0.6, col: [P.white, P.white, P.sky], glow: 1.1, ink: 1, alpha: 0.9, inherit: 0.7, tint: 'main' },
  ] },
  slipstream: { color: '#ffffff', layers: [
    { n: 80, sprite: 'dash', face: 'streak', shape: 'ring', axis: 'dir', r: [1, 1.7], v: [0, 0.8], life: [0.16, 0.26], size: [0.06, 0.115], aspect: 0.17, out: 0.5, col: [P.white, P.white, P.sky], glow: 1.15, ink: 1, alpha: 0.9, inherit: 0, tint: 'main' },
  ] },
  wet: { color: '#43b7f2', swell: 0.7, layers: [{ n: 34, sprite: 'drop', face: 'fly', aspect: 1.35, shape: 'ring', view: true, r: [0.4, 0.62], v: [1, 3], gravity: 11, drag: 0.8, life: [0.26, 0.46], size: [0.19, 0.34], pop: 0.04, out: 0.2, col: [P.water, P.foam], lit: true, glow: 1.18, ink: 2, front: 0.3, stick: true, tint: 'main' }] },
  smoke: { color: '#6d6480', range: 160, layers: [puffs(6, P.soot, { sprite: ['puffA', 'puffB', 'curl'], shape: 'cone', aim: [0, 1], spread: 0.22, r: [0, 0.1], v: [1.4, 2.2], gravity: -0.7, drag: 0.5, flutter: 0.25, life: [1.3, 2], size: [0.4, 0.62], grow: 2.6, out: 0.6, tint: 'main' })] },
  steam: { color: '#ffffff', range: 130, layers: [
    puffs(5, P.white, { shape: 'cone', aim: [0, 1], spread: 0.24, r: [0, 0.12], v: [1.6, 2.6], gravity: -0.8, drag: 0.7, flutter: 0.2, life: [0.9, 1.5], size: [0.32, 0.52], grow: 2.4, ink: 1, alpha: 0.8, out: 0.75, tint: 'main' }),
    { n: 3, sprite: 'wisp', shape: 'cone', aim: [0, 1], spread: 0.16, jitter: 0.14, v: [1.4, 2.2], gravity: -0.6, drag: 0.5, life: [0.9, 1.4], size: [0.5, 0.8], grow: 1.6, aspect: 1.3, pop: 0.3, exit: 'fade', out: 0.6, flip: true, col: [P.white], lit: true, alpha: 0.7, tint: 'main' },
  ] },
  fire: { color: '#ff7a14', range: 170, layers: [
    { n: 1, forever: true, sprite: 'glow', life: [1, 1], size: [3.4, 3.4], y: 0.5, front: -0.5, col: [P.orange2], glow: 1, alpha: 0.42, stick: true },
    { n: 5, forever: true, sprite: 'flame1', frames: 4, face: 'stand', aspect: 1.35, shape: 'ring', r: [0.08, 0.3], life: [1, 1], size: [0.62, 1.05], pivot: true, flip: true, col: [P.fire, ['#ff4a00', '#ffd34a']], glow: 1.6, ink: 1, stick: true, tint: 'main' },
    { n: 9, sprite: 'flame1', frames: 4, face: 'stand', aspect: 1.3, jitter: 0.3, rise: [1.6, 2.8], drag: 0.5, y: 0.45, life: [0.3, 0.5], size: [0.42, 0.66], grow: 0.4, out: 0.6, flip: true, col: [P.fire, ['#ff4a00', '#ffd34a']], glow: 1.6, ink: 1, stick: true, tint: 'main' },
    { n: 9, sprite: 'ember', shape: 'cone', aim: [0, 1], spread: 0.4, r: [0, 0.4], y: 0.6, v: [1.6, 3.4], gravity: -1, flutter: 0.35, life: [0.7, 1.4], size: [0.08, 0.16], twinkle: true, out: 0.6, col: [P.orange2, P.orange], glow: 2.4 },
  ], light: { color: '#ff9a3c', radius: 9, power: 1.8, flicker: 0.35 } },
  candle: { color: '#ffae2e', range: 90, layers: [
    { n: 1, forever: true, sprite: 'glow', life: [1, 1], size: [1.35, 1.35], y: 0.16, front: -0.3, col: [P.gold], glow: 1, alpha: 0.42, stick: true },
    { n: 1, forever: true, sprite: 'flame1', frames: 4, face: 'stand', aspect: 1.75, life: [1, 1], size: [0.26, 0.26], pivot: true, col: [['#ff9412', '#fff6b0']], glow: 1.9, ink: 1, stick: true, tint: 'main' },
  ] },
  fireflies: { color: '#d8ff5a', range: 90, layers: [
    { n: 6, sprite: 'soft', shape: 'ball', r: [0.5, 3.5], v: [0.1, 0.5], flutter: 0.9, life: [2, 3.6], size: [0.45, 0.8], pop: 0.4, out: 0.4, col: [['#c8ff4a', '#ffffff'], ['#ffe75a', '#ffffff']], glow: 1, add: true, tint: 'main' },
  ] },
  bubbles: { color: '#bdeeff', range: 110, layers: [{ n: 7, sprite: 'bubble', shape: 'cone', aim: [0, 1], spread: 0.35, jitter: 0.35, v: [0.9, 2], gravity: -0.5, drag: 0.4, flutter: 0.3, life: [1.4, 2.6], size: [0.12, 0.36], grow: 1.25, pop: 0.15, out: 0.03, col: [['#c4f1ff', '#ffffff']], glow: 1.05, glassy: true, ink: 1, tint: 'main' }] },
  snowfall: { color: '#ffffff', range: 120, layers: [
    { n: 26, sprite: 'dot', shape: 'ball', r: [0, 5], y: 4, v: [0, 0.4], rise: [-2.2, -1.2], flutter: 0.5, life: [3, 4.4], size: [0.07, 0.15], pop: 0.3, out: 0.15, col: [P.white], lit: true, glow: 1.1, tint: 'main' },
    { n: 6, sprite: 'flake', shape: 'ball', r: [0, 5], y: 4, v: [0, 0.4], rise: [-1.8, -1], flutter: 0.6, spin: [0.5, 1.6], life: [3.2, 4.6], size: [0.2, 0.34], pop: 0.3, out: 0.15, col: [['#ffffff', '#ffffff']], lit: true, glow: 1.12, tint: 'main' },
  ] },
  waterfall: { color: '#43b7f2', range: 170, layers: [ // from the lip down: falls 5 units at scale 1, two units wide
    { n: 110, sprite: 'dash', face: 'streak', lane: 1, jitter: 0.1, rise: [-3.4, -2.4], gravity: 11, life: [0.68, 0.76], size: [0.05, 0.13], aspect: 0.2, out: 0.1, col: [P.water, ['#8fdcff', '#ffffff'], P.foam, P.foam], lit: true, glow: 1.18, tint: 'main' },
    { n: 12, sprite: 'drop', face: 'fly', aspect: 1.4, lane: 1.15, jitter: 0.24, rise: [-3, -1], gravity: 11, life: [0.5, 0.8], size: [0.1, 0.2], out: 0.15, col: [P.water, P.foam], lit: true, glow: 1.15, ink: 2, tint: 'main' },
    puffs(15, P.foam, { lane: 1.15, y: -5, jitter: 0.12, shape: 'cone', aim: [0, 1], spread: 1.2, v: [0.8, 2.2], drag: 2, gravity: 1, size: [0.36, 0.66], life: [0.4, 0.7], glow: 1.08 }),
  ] },
  leaves: { color: '#5cbf3a', range: 120, layers: [{ n: 5, sprite: ['leafA', 'leafB'], shape: 'ball', r: [0, 3], y: 2.5, v: [0, 0.8], rise: [-1, 0], life: [2.4, 3.8], size: [0.26, 0.44], pop: 0.2, col: LEAVES, tint: 'main', vary: 0.08, ...FALLING, gravity: 1.7, drag: 1, flutter: 0.8, out: 0.12 }] },
  neonrain: { color: '#ff3fd0', range: 120, layers: [
    sparks(64, [['#ff3fd0', '#ffe0fa'], ['#2fe6ff', '#ffffff'], ['#ffe23d', '#ffffff']], { shape: 'ball', r: [0, 4], y: 5, v: [0, 0.1], rise: [-15, -11], gravity: 4, drag: 0, aspect: 0.075, size: [0.05, 0.09], life: [0.42, 0.6], out: 0.12, glow: 1.9, tint: 'main' }),
  ] },
  embers: { color: '#ff7a14', range: 120, layers: [{ n: 18, sprite: 'ember', shape: 'cone', aim: [0, 1], spread: 0.45, jitter: 0.4, v: [0.9, 2.4], gravity: -0.8, drag: 0.4, flutter: 0.4, life: [1.1, 2.2], size: [0.1, 0.22], spin: [0.5, 3], out: 0.6, col: [['#ff5a10', '#ffd257'], ['#ff8a1f', '#fff0a0']], glow: 2, tint: 'main' }] },
  dizzy: { color: '#ffe23d', layers: [
    { n: 3, forever: true, sprite: 'star5', shape: 'ring', r: [0.62, 0.62], y: 0.36, swirl: 5.2, life: [1, 1], size: [0.4, 0.4], pop: 0.14, spin: [2.5, 2.5], col: [P.lemon], glow: 1.08, ink: 2, stick: true, tint: 'main' },
    { n: 12, sprite: 'star4', shape: 'ring', r: [0.55, 0.7], y: 0.36, swirl: 5.2, life: [0.2, 0.36], size: [0.2, 0.34], twinkle: true, out: 0.6, col: [P.cream], glow: 1.6, stick: true },
  ] },
  zzz: { color: '#bfe3ff', range: 70, layers: [{ n: 1.7, sprite: 'zed', shape: 'cone', aim: [0.25, 1], spread: 0.15, r: [0.05, 0.1], v: [0.8, 1], drag: 0.3, flutter: 0.18, life: [1.6, 2], size: [0.22, 0.26], grow: 2, pop: 0.2, out: 0.25, rot: [0, 0.3], col: [['#bfe3ff', '#ffffff']], ink: 2, stick: true, tint: 'main' }] },
};

/** What a floor adds to the effects on it: colour of the dust (`dust`, `landing`, `skid`), of the smear of a drift, a burst for hard landings, paw prints. */
export interface Floor { dust: Hex; smear: Hex; extra?: BurstKind; print?: Hex }
export const FLOORS: Record<FootSound, Floor> = {
  wood: { dust: '#f3e2c6', smear: '#5a3d2c' }, tile: { dust: '#f8f2e8', smear: '#4c5566' }, stone: { dust: '#e9e1d8', smear: '#4a4450' }, metal: { dust: '#e6ecf4', smear: '#39404f' },
  carpet: { dust: '#f5e6d8', smear: '#6a4a4a' }, cloth: { dust: '#f8ece6', smear: '#6b5668' }, glass: { dust: '#e8f8ff', smear: '#7fa6c0' },
  grass: { dust: '#e2f0b4', smear: '#3c6b2c', extra: 'leaves' }, leaves: { dust: '#ecdca0', smear: '#6b4a20', extra: 'leaves' }, dirt: { dust: '#dcb892', smear: '#5b3b26', print: '#6b4630' },
  sand: { dust: '#f3d79c', smear: '#a87b3c', extra: 'sand', print: '#a87b3c' }, snow: { dust: '#ffffff', smear: '#8fb0d6', extra: 'snow', print: '#8fb0d6' }, water: { dust: '#e2f6ff', smear: '#3d6fa8', extra: 'water', print: '#3d6fa8' },
  paper: { dust: '#fffaee', smear: '#8a7f70', extra: 'paper' }, yarn: { dust: '#ffe0e8', smear: '#a84a68', extra: 'yarn' }, neon: { dust: '#c8faff', smear: '#6a3cff', extra: 'electric' }, keys: { dust: '#f6f2ea', smear: '#2e2a33', extra: 'notes' },
};

/** What flies when something made of this gets broken, or only hit. */
export const BREAKS: Record<KnockableModel['sound'], BurstKind> = { ceramic: 'shards', glass: 'glass', metal: 'bonk', wood: 'splinters', paper: 'paper', plastic: 'bonk', plant: 'soil', soft: 'fur' };

/** The timing ring of a ledge, `eta` seconds before the paws get there, and the short moment after in which it still counts. */
export function cueLayers(eta: number): Layer[] {
  const T = Math.max(0.03, eta), shut = 1.9, open = shut + 12 * T, y = 0.5;
  return [
    { n: 1, sprite: 'paw', view: true, y, life: [T, T], size: [1.1, 1.1], pop: Math.min(0.08, T * 0.6), out: 0.01, rot: [-0.08, -0.08], col: [P.gold], glow: 1.1, ink: 2, stick: true },
    { n: 1, sprite: 'grip', view: true, y, life: [T, T], size: [open, open], grow: shut / open, linear: true, out: 0.01, rot: [1.5, 1.5], spin: [-1.5 / T, -1.5 / T], col: [['#ffe9b0', '#ffffff']], glow: 1.12, ink: 2, stick: true, tint: 'main' },
    { n: 1, sprite: 'glow', view: true, y, delay: [T, T], life: [0.17, 0.17], size: [2.2, 2.2], grow: 1.3, pop: 0.02, exit: 'erode', out: 0.8, col: [P.gold], glow: 1.1, stick: true },
    { n: 1, sprite: 'grip', view: true, y, delay: [T, T], life: [0.17, 0.17], size: [shut, shut], grow: 1.22, exit: 'erode', out: 0.6, spin: [-5, -5], col: [P.gold], glow: 1.3, ink: 2, stick: true },
    { n: 1, sprite: 'paw', view: true, y, delay: [T, T], life: [0.17, 0.17], size: [1.25, 1.25], grow: 1.15, pop: 0.025, exit: 'erode', out: 0.5, rot: [-0.08, -0.08], col: [P.white], glow: 1.5, ink: 2, stick: true },
  ];
}
