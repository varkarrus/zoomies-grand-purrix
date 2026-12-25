// NATURE: garden, woods, sea, sky.   import * as N from '../props/nature.ts';   N.tree(k, [x, y, z], { rot: 40, scale: 0.4, seed: 2 });
//
// Call: name(k, at, { rot, scale, tint, solid, seed, ...options }). Everything stands on y = 0 at its origin and looks at +Z, unless its line says otherwise. Outdoor tracks: scale 0.4.
// Sizes: width x height (x depth) in units, 10 = 1 m. [n] = how many different ones `seed` gives. The jokes are in the seeds, so read what they say; strew seeds and turns about, a repeated variant costs next to nothing.
// Colour: use the colour options below. `tint` multiplies the WHOLE prop, eyes and bark included; it is good for "a bit darker over there", not for "a blue one".
// Solid: "walk" = made to be stood on, "body" = a simple solid, "-" = cats run through it; `solid: false` turns any prop into scenery.
//        "climb" = the trunk is a scratching post: a cat that hits it head-on runs up and comes out on top. Crowns, bushes and solid clouds are soft floors that let cats through from below.
// Faces: `mood` = 'happy' | 'smug' | 'sleep' | 'wow' | 'grumpy'. Plants, weeds and kites sway by themselves.
// `knock: true` (watering can, flower pot, rubber duck, gnome, beach ball) makes it a loose thing that cats send flying.
// Triangles: most have 200 to 1000, none has more than 1500. The heaviest, and how to make them light: birdBath 1500 (guest: false 420), snowCat 1490, paddlingPool 1480 (duck: false 790), topiaryCat 1480 (pot: false 870),
//        wheelbarrow 1470 (load: 'none' 550), treasureChest 1470 (open: false 580), beehive 1460, planet 1450 (ring: false, needles: false 440), cliff 1420, sandcastle 1360, anemone 1340 (guest: false 1060), gnome 1290.
//
// TREES                                                                                     solid
// tree           35 x 44   round and leafy; seed 0 a heart in the bark, 1 slim, somebody in the owl hole, 2 a ball of yarn stuck in the crown   climb   { leaf: Hex } e.g. '#e8743a' for autumn   [3]
// appleTree      30 x 34   big apples in it and under it, one is taken by a worm             climb   { fruit: Hex }                                                        [2]
// pine           27 x 51   tiers of ragged skirts, the tip nods                              body    { snow: false, tiers: 6 } (a tier is ~7 high)                         [2]
// cypress        18 x 60   a dark twisted flame; seed 1 is 50 high                           body                                                                          [2]
// palm           35 x 51   leaning toward +X, three surprised coconuts; seed 1 is 46 high, 2 is 56   climb   { lean: 9 (seed 1: 5, seed 2: 13) }                           [3]
// olive          28 x 30   two old stems leaning on each other                               climb                                                                         [2]
// birch          21 x 48   white stems, small hanging clouds of leaves                       climb   { leaf: Hex ('#f2b32c' = gold), stems: 1..3 }                         [3]
// cherryTree     35 x 35   flat pink clouds on spread arms, falling petals                   climb   { leaf: Hex }                                                         [2]
// bamboo         34 x 62   cluster                                                           climb   { stems: 7 (seed 1: 5, seed 2: 3) }                                   [3]
// spookyTree     31 x 40   dead, clawed, with a face (at +Z)                                 climb   { eyes: true }                                                        [2]
// stump          15 x 7    seat with year rings; seed 0 toadstools, 1 a new shoot            walk                                                                          [2]
// log            11 x 10 x 26 (along Z)  mossy                                               walk    { len: 26, r: 4.6, hollow: false } hollow = cats run through (7.5 clear) [2]
//
// FLOWERS AND LOW GREEN
// daisy 5 x 7 [3], tulip 6 x 9 [4], poppy 6 x 10 [3]                                         -       { color: Hex }
// sunflower      13 x 25   with a face looking at +Z                                         stalk   { mood }                                                              [3]
// lavender       15 x 6.5 x 8   row along X                                                  soft    { len: 12, color: Hex }                                               [2]
// roseBush       12 x 9                                                                      walk    { color: Hex }                                                        [2]
// grassTuft 4 x 3 [4]      cheapest green there is                                           -       { h: 3, color: Hex }
// tallGrass 14 x 8 x 9 [3] cats vanish in it                                                 -       { w: 12, d: 6, h: 6, color: Hex }
// fern 12 x 5 [3] { color }, clover 7 x 4.5 [3] (leaves like hearts, one is lucky), reeds 11 x 13 [3] { h: 12 }    -
// mushroom       8 x 7     'red' toadstools, 'brown' honey caps, 'bounce' = smiling trampoline (seed 1 low and asleep, 2 high)   walk   { kind: 'red' | 'brown' | 'bounce', power: 30, color: Hex } power 24 / 30 / 36 / 42 lifts 5 / 8 / 12 / 16  [3]
// bush           12 x 9    seed 1 a striped tail sticks out of it, 2 two eyes look out       walk    { bloom: Hex, berries: Hex, leaf: Hex }                               [3]
// hedge          clipped cushions, put end to end; seed 1 has a sleeping cat cut into it (its ears 3 higher), 2 a hole with two eyes   walk   { w: 20, h: 8, d: 5, bloom: Hex }   [3]
// topiaryCat     12 x 21   hedge cut as a sitting cat, in a planter                          body    { pot: true }                                                         [2]
// cactus         11 x 18 'tall', 9 x 7 'barrel', 13 x 12 'pear' (flat, looks at +Z)          body    { kind, bloom: Hex }                                                  [2]
// lilyPad        8.5 x 0.6, 2.6 high with a lotus (seeds 0, 2), 3.9 with a bud (seed 1); put it at the height of the water   walk   { r: 4, flower: boolean, color: Hex }   [3]
// vines          a curtain; ORIGIN = what it hangs from, it goes down                        -       { len: 14, w: 5, bloom: Hex }                                         [3]
// ivy            on a wall: origin at the foot of the wall, wall at its back (-Z)            -       { w: 10, h: 14, bloom: Hex }                                          [4]
// pumpkin        8.6 x 7   `face` = lantern, glows                                           body    { color: Hex, face: false }                                           [3]
// carrots 14 x 6 x 5 { len: 14 } [2], cabbages 16 x 3 x 6 { len: 16, color: Hex } [2]        walk    beds along X
// strawberry     7 x 4                                                                       -                                                                             [3]
//
// ROCKS
// rock           6.5 x 4.5 x 6    seeds 1 and 3 mossy, 2 a cairn 8 high to hop up, 4 a family   walk   { w, h, d, color: Hex, top: 'moss' | 'snow' | 'none' }              [5]
// boulder        18 x 15 x 18     under a wig of moss; `mood` gives it a face ('sleep' = an old troll)   walk   { w: 17, h, d, color: Hex, top: 'moss' | 'snow' | 'none', mood }   [4]
// steppingStone  7 x 0.7                                                                     walk    { r: 3.6, h: 0.7, color: Hex }                                        [4]
// cliff          columns of split rock, flat walkable top                                    walk    { w: 40, h: 30, d: 18, top: 'grass' | 'snow' | 'sand' | 'none', color: Hex }  [3]
//
// ANIMALS
// bird           4 x 5     blue / singing yellow / robin; twig 11 wide, post 14 high         -       { color: Hex, perch: 'none' | 'twig' | 'post' }                       [3]
// pigeon         4.5 x 7.5 stares / pecks / sits                                             body    { color: Hex }                                                        [3]
// rubberDuck     5 x 6     plain / sailor / sunglasses                                       body    { color: Hex, knock }                                                 [3]
// gnome          6 x 11    fishing / with a daisy / asleep on his feet                       body    { hat: Hex, coat: Hex, knock }                                        [3]
// snail          3 x 6 x 7 seed 1 races with a flag                                          body    { shell: Hex, flag }                                                  [3]
// ladybird       5 x 3 x 6                                                                   body    { color: Hex }                                                        [2]
// butterfly      6 x 3     ORIGIN = its middle; `open` = how far the wings are up (deg)      -       { color: Hex, open: 34 }                                              [4]
// bee            5 x 5     ORIGIN = its middle; seed 1 grumpy                                -       { mood }                                                              [2]
// frog           7 x 5     seed 1 crowned                                                    body    { color: Hex, crown }                                                 [3]
// crab           13 x 8    one claw up                                                       body    { color: Hex }                                                        [2]
// seagull        4.5 x 8.5 x 10   has a fish / your ice cream / plans                        body    { loot: 'fish' | 'cone' | 'none', fly: false } fly: 27 wide, ORIGIN = its middle  [3]
//
// SEA
// fish           4.5 x 5 x 8 'gold', 3 x 4 x 5 'reef' (clown / angel / tang); ORIGIN = middle   -    { kind: 'gold' | 'reef', color: Hex }                                 [3]
// jellyfish      7 x 13    glows; ORIGIN = hem of the bell, 4 up and `len` down              -       { color: Hex, len: 9 }                                                [3]
// starfish       7 x 1.4   lies flat; on a wall that looks at +Z use rot [90, 0, 0]; seed 2 sunbathes against a heap of sand, 6 high   -   { color: Hex }                  [3]
// shell          10 x 6 'fan', 8 x 6 'spiral' = a whelk (seed 1 is let to a hermit crab), 11 x 7 'clam' with a pearl   body   { kind, color: Hex }                         [3]
// coral          9 x 9 'branch', 8 x 3.5 'brain' (walk), 12 x 10 'fan', 7 x 8 'tube' (with eyes)  body   { kind, color: Hex }                                              [3]
// seaweed        5 x 14    even seeds ribbons, odd ones golden kelp, 8 wide                  -       { h: 14, color: Hex }                                                 [4]
// anemone        10 x 7    seed 0 with a clownfish; `power` makes it a trampoline            soft    { color: Hex, power, guest }                                          [3]
// treasureChest  10 x 11 x 13 open, 10 x 7.5 x 9 closed                                      body    { open: true, color: Hex }
//
// GARDEN THINGS
// wateringCan    5 x 6 x 10                                                                  body    { color: Hex, knock }                                                 [3]
// flowerPot      5 x 3.5 + plant  zigzag / cat with ears / dots / zigzag                     body    { plant: 'daisy' | 'tulip' | 'poppy' | 'fern' | 'cactus' | 'sprout' | 'none', color: Hex, knock }  [4]
// wheelbarrow    7 x 6 x 15 + load   wheel at +Z                                             body    { load: 'flowers' | 'pumpkins' | 'leaves' | 'none', color: Hex }      [3]
// birdhouse      6 x 17    on a pole; seed 1 is shaped like a cat. pole: false to hang it on a wall or a tree   body   { pole: true, color: Hex }                          [2]
// birdBath       10 x 10   birds / a duck                                                    walk    { color: Hex, guest: true }                                           [2]
// beehive        12 x 12   straw, honey, bees                                                body    { bees: true }
// picketFence    panel along X, posts with ears, rails at the back                           body    { len: 12, h: 7, color: Hex }                                         [3]
// fenceRun(k, points, { h: 7, color, closed: false, seed })   the same fence along points on the ground, up and down slopes; built in place, one call per fence
// hoseCoil 10 x 7 x 12 (a sleepy snake, head up) [2] { color }, rake 7.5 x 2.4 x 16 { kind: 'rake' | 'spade', color }: seed 0 lies (the rake teeth up), seed 1 stands 15.5 high (lean it with rot [-12, 0, 0])   -
// lantern        4.5 x 7 'storm' (the flame is happy / asleep / smug), 9.5 high 'stone' (with ears), 'paper' 6 x 9 HANGS from its origin   body  { kind, color: Hex, light: radius (adds a real light, try 20) }  [3]
// parasol        25 x 25   you can stand on it; `power` makes it a trampoline                soft    { r: 13, h: 24, colors: [Hex, Hex], tilt: 7, power }                  [3]
// deckChair      6.6 x 10 x 9     seed 1 with a book, 2 with a pillow                        soft    { colors: [Hex, Hex] }                                                [3]
// kite           8 x 11 + tail    ORIGIN = its middle; `to` = where the string ends, seen from the kite   -   { colors: [Hex, Hex], tail: 14, to: V3 }                     [3]
// paddlingPool   20 x 4    puddle inside, belly-deep, with a duck                            soft    { r: 9, colors: [Hex, Hex], duck: true }                              [2]
// beachBall      7 x 7     bouncy                                                            body    { r: 3.5, colors: Hex[], knock }                                       [2]
// sandcastle     18 x 10 x 14     its keep is a cat                                          walk    { flag: Hex }                                                         [2]
//
// SKY AND SEASONS
// cloud          30 x 12   ORIGIN = its middle; scenery unless `solid: true` (soft floor) or `power` (trampoline)   { w: 30, color: Hex, mood: a face, solid, power }      [4]
// star           8 x 7     glows, looks at +Z, ORIGIN = its middle                           -       { r: 4, color: Hex, mood (or 'none'), hang: length of its thread }    [3]
// moon           14 x 17   crescent, glows, open toward +X, ORIGIN = its middle (keep it 3 off the ground); seed 1 without nightcap   walk   { r: 8, color: Hex, mood, cap }                          [2]
// planet         25 x 25   ball of yarn with a ring, needles still in; ORIGIN = its middle   walk    { r: 7, color: Hex, ring: Hex | false, needles }                      [4]
// snowPile       17 x 6 x 14      plain / with ears and a tail / with a shovel               soft    { w: 13, h: 5 }                                                       [3]
// snowCat        13 x 15   snowman, by cats: bucket / ear warmers / a fish                   body    { scarf: Hex }                                                        [3]
// icicles        a row along X; ORIGIN = the gutter, they hang down                          -       { len: 14, h: 5, snow: true }                                         [3]
// leafPile 16 x 5 x 13 { w: 14, h: 5 } [3] (seed 1: there is nobody in it, say the ears)     soft;   fallenLeaf 2.5 x 0.6 x 4.5 [5] (even seeds maple, odd beech)   -
//
// HELPERS
// meadow(k, at, { w: 60, d: 60, n, mix: ['grass', 'daisy', 'tulip', 'poppy', 'clover', 'fern', 'mushroom', 'rock', 'leaf'], scale, seed, color, keep: (x, z) => boolean, height: (x, z) => y })
//                strews small wild things over an area; `keep` leaves the road free, `height` follows the ground (both get track coordinates, like `at`). Hundreds are fine.
// roam(k, at, { r: 12, d, h: 2, time: 14, scale, seed }, () => N.butterfly(k, [0, 0, 0]))   lets butterflies, bees, fish, gulls (fly: true), jellyfish go round for ever; `scale` = scale of the animal

import { Euler, ShapeUtils, Vector2 } from 'three';
import { Rng } from '../../core/rng.ts';
import type { Hex, KnockableModel, SurfSpec, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { m } from './common.ts';
import type { PropOpts } from './common.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, TAU = Math.PI * 2;
const sin = (deg: number): number => Math.sin(deg * RAD), cos = (deg: number): number => Math.cos(deg * RAD);

// ------------------------------------------------------------------------------------------------- paint box

// Nearly everything is white paint with a tint per shape: one draw call, however colourful it gets.
const PAINT = 'p-n-paint', GLOSS = 'p-n-gloss', SHEET = 'p-n-sheet', GLOW = 'p-n-glow', PLANT = 'p-n-plant', LOFTY = 'p-n-lofty';
const CROWN = 'p-n-crown', BLOOM = 'p-n-bloom', CHERRY = 'p-n-cherry', HEDGE = 'p-n-hedge', PINE = 'p-n-pine', BARK = 'p-n-bark', ROCK = 'p-n-rock';
const TURF = 'p-n-turf', SOIL = 'p-n-soil', LITTER = 'p-n-litter', SNOW = 'p-n-snow', SAND = 'p-n-sand', POND = 'p-n-pond', WEED = 'p-n-weed', JELLY = 'p-n-jelly', GLASS = 'p-n-glass', CLOUD = 'p-n-cloud', YARN = 'p-n-yarn', SHINE = 'p-n-shine';

const GREEN: Hex = '#88bf48', INKY: Hex = '#33253f', CREAM: Hex = '#fff1d6';

function paints(k: TrackKit): void {
  if (k.hasMat(PAINT)) return;
  m(k, PAINT, { color: '#ffffff', foot: 'wood' });
  m(k, GLOSS, { color: '#ffffff', spec: 0.55, foot: 'tile' });
  m(k, SHEET, { color: '#ffffff', double: true, foot: 'cloth' });
  m(k, GLOW, { color: '#ffffff', shade: 'glow', emissive: 0.6, foot: 'glass' });
  // whatever sways together must share a material: a flower's head would leave its stem otherwise
  m(k, PLANT, { color: '#ffffff', double: true, sway: 0.055, ink: 0.85, foot: 'leaves' });
  m(k, LOFTY, { color: '#ffffff', double: true, sway: 0.012, ink: 0.85, foot: 'leaves' });
  m(k, CROWN, { tex: 'hedge', color: GREEN, color2: '#5f9a41', scale: 13, sway: 0.012 });
  m(k, BLOOM, { tex: 'hedge', color: '#fdf6ea', color2: '#c4c6b6', scale: 13, sway: 0.012, emissive: 0.1 });
  m(k, CHERRY, { tex: 'hedge', color: '#fff4f2', color2: '#e3adcc', scale: 13, sway: 0.012, emissive: 0.16 }); // light shines through leaves and petals: their shade keeps its colour
  m(k, HEDGE, { tex: 'hedge', color: '#76b84c', color2: '#4c8c3f', scale: 8 });
  m(k, PINE, { tex: 'pine', color: '#6ab568', scale: 13, sway: 0.006 });
  m(k, BARK, { tex: 'bark', color: '#ecd3b4', color2: '#8a6a5e', scale: 9, surf: 'scratch' });
  m(k, ROCK, { tex: 'rock', color: '#e2d6dc', color2: '#a996a8', scale: 26 });
  m(k, TURF, { tex: 'grass', color: '#8cc152', scale: 9 });
  m(k, SOIL, { tex: 'dirt', color: '#b07a50', scale: 9, surf: { type: 'soft', foot: 'dirt' } });
  m(k, LITTER, { tex: 'leaves', color: '#f0963c', color2: '#e05a3a', color3: '#f7c948', scale: 7, surf: { type: 'soft', foot: 'leaves' } });
  m(k, SNOW, { tex: 'snow', color: '#f7faff', scale: 16, surf: { type: 'soft', foot: 'snow' } });
  m(k, SAND, { tex: 'sand', color: '#f3d391', scale: 11, foot: 'sand' });
  m(k, POND, { tex: 'water', color: '#58c4dc', color2: '#e6fbff', scale: 7, spec: 0.3, scroll: [0.02, 0.03], surf: { type: 'puddle', foot: 'water' } });
  m(k, WEED, { color: '#ffffff', double: true, sway: 0.1, foot: 'leaves' }); // under water everything waves more
  m(k, JELLY, { color: '#ffffff', shade: 'glow', emissive: 0.45, alpha: 0.62, double: true, sway: 0.03, ink: 0.7 });
  m(k, GLASS, { color: '#dff6ff', shade: 'glass', alpha: 0.3 });
  m(k, CLOUD, { color: '#ffffff', ink: 0.35, surf: { type: 'soft', foot: 'snow' } });
  m(k, SHINE, { color: '#ffffff', emissive: 0.4, spec: 0.25, foot: 'glass' }); // lit from inside, but still round
  m(k, YARN, { tex: 'yarn', color: '#fff4e8', scale: 9 });
}

const rgb = (h: Hex): V3 => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** Blends two paints: t = 0 gives a, 1 gives b. */
const mix = (a: Hex, b: Hex, t: number): Hex => { const q = rgb(b); return '#' + rgb(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/** Shadows drift toward the sea, lights toward lemon: never just darker or lighter. */
const deep = (c: Hex, t = 0.25): Hex => mix(c, '#1c4a78', t);
const sunny = (c: Hex, t = 0.3): Hex => mix(c, '#ffe97a', t);
/** The same for leaves and petals: warm ones go toward crimson instead (blue would turn them to mud). */
const dusk = (c: Hex, t: number): Hex => { const [R, G] = rgb(c); return R > G * 1.12 ? mix(c, '#b3264e', t * 1.15) : deep(c, t); };

/** Defines a prop the first time, then puts one down. Shapes are scenery unless they say `solid` or `only: 'collision'`. The key seeds the dice. */
function put(k: TrackKit, key: string, at: V3, o: PropOpts, build: (r: Rng) => void): void {
  paints(k); const name = `p-n-${key}`;
  k.prop(name, () => k.deco(() => build(new Rng(name)))); k.place(name, { at, rot: o.rot, scale: o.scale, tint: o.tint, solid: o.solid });
}
type Loose = PropOpts & { knock?: boolean };
/** Like put, for small things that can also stand loose (`knock`), to be sent flying. */
function putLoose(k: TrackKit, key: string, at: V3, o: Loose, body: { radius: number; height: number; sound: KnockableModel['sound'] }, build: (r: Rng) => void): void {
  if (!o.knock) { put(k, key, at, o, build); return; } paints(k); const name = `p-n-${key}`; k.knockKind(name, { ...body, build: () => build(new Rng(name)) }); k.knock(name, at, { scale: o.scale, rot: typeof o.rot === 'number' ? o.rot : o.rot?.[1] ?? 0 });
}
/** Any seed will do, but only `n` different ones get built. */
const kind = (o: PropOpts, n: number): number => (((o.seed ?? 0) % n) + n) % n;

// What cats feel is always simpler than what they see.
const hitBox = (k: TrackKit, w: number, h: number, d: number, at: V3, o: Partial<Prim> = {}): TrackKit => k.box(w, h, d, { mat: PAINT, ...o, at, only: 'collision' });
/** Upright walls and flat tops only: a cat falling past the edge of a slanted flank gets pushed in, not out. Things that narrow (`r2`) are two steps, like a cake. */
function hitCyl(k: TrackKit, r: number, h: number, at: V3, { r2, sides = 8, ...o }: Partial<Prim> & { r2?: number; sides?: number } = {}): void {
  const p = { mat: PAINT, sides, ...o, only: 'collision' as const }; if (r2 === undefined || r2 >= r) { k.cyl(r, h, { ...p, ...(r2 ? { r2 } : {}), at }); return; }
  const low = Math.max(h * 0.4, h - (r - r2) * 1.2); k.cyl(r, low, { ...p, at }); k.cyl(r2, h - low, { ...p, at: [at[0], at[1] + low, at[2]] });
}
/** For stems and poles under something bulky: a wall that cats cannot run up (they would come out inside it). */
const SMOOTH: SurfSpec = { type: 'slick', foot: 'wood' };
/** A springy or soft top, [radius, height] from the rim inward. It lets cats through from below, so that nobody is ever caught inside; the low wall under its rim is there for running cats to haul themselves up. */
function lid(k: TrackKit, prof: P2[], low: number, at: V3, surf: SurfSpec, mat = PAINT): void {
  k.add(turned(prof, { sides: 12 }), { mat, at, only: 'collision', surf: { ...surf, oneWay: true } }); k.cyl(prof[0][0], prof[0][1] - low, { mat, at: [at[0], at[1] + low, at[2]], sides: 12, open: true, only: 'collision' });
}
/** A floor among the leaves: cats land on it from above and pass through from below. */
const nest = (k: TrackKit, r: number, at: V3): TrackKit => k.add(disc(r), { mat: CROWN, at, only: 'collision', surf: { type: 'soft', oneWay: true, foot: 'leaves' } });

// ---------------------------------------------------------------------------------------------------- shapes

/** Flat round floor, facing up. */
function disc(r: number, n = 10): Shape {
  const s = G.shape(); G.vert(s, 0, 0, 0, 0, 1, 0, 0, 0);
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; G.vert(s, Math.sin(a) * r, 0, Math.cos(a) * r, 0, 1, 0, Math.sin(a) * r, -Math.cos(a) * r); if (i) s.i.push(0, i, i + 1); }
  return s;
}

/** Flat cut-out in x/y facing +Z. */
function cutout(outline: P2[], holes: P2[][] = []): Shape {
  const s = G.shape(), ring = (P: P2[], ccw: boolean): Vector2[] => { const v = P.map((p) => new Vector2(p[0], p[1])); if (ShapeUtils.area(v) > 0 !== ccw) v.reverse(); return v; }, v = ring(outline, true), h = holes.map((q) => ring(q, false));
  for (const p of [v, ...h].flat()) G.vert(s, p.x, p.y, 0, 0, 0, 1, p.x, p.y); for (const t of ShapeUtils.triangulateShape(v, h)) s.i.push(...t);
  return s;
}

/** Shallow dome facing +Z: eyes, buttons, dots, spots. `half` keeps the upper half (eyelids). */
function bead(r: number, h: number, n = 8, o: { rows?: number; half?: boolean } = {}): Shape {
  const s = G.shape(), rows = o.rows ?? 1, arc = o.half ? Math.PI : TAU, a0 = o.half ? -Math.PI / 2 : 0; G.vert(s, 0, 0, h, 0, 0, 1, 0, 0);
  for (let j = 1; j <= rows; j++) for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * arc, t = j / rows, b = t * 1.25, x = Math.sin(a) * r * t, y = Math.cos(a) * r * t; G.vert(s, x, y, h * (1 - t * t), Math.sin(a) * Math.sin(b), Math.cos(a) * Math.sin(b), Math.cos(b), x, y);
    if (!i) continue; const q = 1 + (j - 1) * (n + 1) + i, p = q - n - 1; if (j === 1) s.i.push(0, q, q - 1); else s.i.push(p - 1, p, q, p - 1, q, q - 1);
  }
  return s;
}

interface LeafOpts { seg?: number; droop?: number; fold?: number; round?: number; wide?: number; base?: number; tip?: number; jag?: number }
/**
 * Leaf, petal, blade or frond: grows from the origin along +Z with its upper side up. `droop` bends it down over its length, `fold` lifts the halves into a V so that light
 * splits them into a bright and a dark one (both degrees); `wide` = where it is widest (0..1), `round` 0 = pointed .. 1 = blunt, `base` / `tip` = width left at the ends, `jag` = notched edge.
 */
function leaf(l: number, w: number, o: LeafOpts = {}): Shape {
  const s = G.shape(), n = o.seg ?? 3, f = (o.fold ?? 0) * RAD, dr = (o.droop ?? 0) * RAD, p = Math.log(0.5) / Math.log(o.wide ?? 0.45), q = 1 - 0.6 * (o.round ?? 0.2), sides = f ? [1, -1] : [1]; let y = 0, z = 0;
  const rows = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, a = dr * t; if (i) { const b = dr * (t - 0.5 / n); y -= (Math.sin(b) * l) / n; z += (Math.cos(b) * l) / n; }
    const half = Math.max(Math.sin(Math.PI * t ** p) ** q, i === 0 ? o.base ?? 0.12 : i === n ? o.tip ?? 0 : 0) * (o.jag && i % 2 ? 1 - o.jag : 1) * w * 0.5; return { y, z, a, half, v: t * l };
  });
  const cf = Math.cos(f), sf = Math.sin(f);
  for (const side of sides) for (let i = 0; i <= n; i++) {
    const c = rows[i], ux = cf * side, uy = sf * Math.cos(c.a), uz = sf * Math.sin(c.a), ty = -Math.sin(c.a), tz = Math.cos(c.a); // across and along
    const nx = (ty * uz - tz * uy) * side, ny = tz * ux * side, nz = -ty * ux * side; const b = s.p.length / 3;
    if (f) G.vert(s, 0, c.y, c.z, nx, ny, nz, 0, c.v); else G.vert(s, -c.half, c.y, c.z, nx, ny, nz, -c.half, c.v);
    G.vert(s, ux * c.half, c.y + uy * c.half, c.z + uz * c.half, nx, ny, nz, c.half * side, c.v);
    if (!i) continue; const m0 = b - 2, e0 = b - 1, m1 = b, e1 = b + 1, prev = rows[i - 1].half > 1e-4, here = c.half > 1e-4;
    if (prev) s.i.push(...(side > 0 ? [m0, m1, e0] : [m0, e0, m1])); if (here) s.i.push(...(side > 0 ? [e0, m1, e1] : [e0, e1, m1]));
  }
  return s;
}

/** Turned like `lathe`, but alive: `warp` swells or pinches the radius by angle and height, `bend` pushes whole rings sideways. Always smooth. */
function turned(profile: P2[], o: { sides?: number; warp?: (a: number, y: number) => number; bend?: (y: number) => P2 } = {}): Shape {
  const s = G.shape(), n = o.sides ?? 12, N = profile.length, R = Math.max(...profile.map((p) => p[0])); let v = 0;
  const P = (i: number, j: number): V3 => { const [r, y] = profile[j], a = (i / n) * TAU, q = r * (o.warp?.(a, y) ?? 1), [x, z] = o.bend?.(y) ?? [0, 0]; return [Math.sin(a) * q + x, y, Math.cos(a) * q + z]; };
  for (let j = 0; j < N; j++) {
    if (j) v += Math.hypot(profile[j][0] - profile[j - 1][0], profile[j][1] - profile[j - 1][1]);
    for (let i = 0; i <= n; i++) {
      const p = P(i, j), a = P(i - 1, j), b = P(i + 1, j), c = P(i, Math.max(0, j - 1)), d = P(i, Math.min(N - 1, j + 1)), u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w: V3 = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; let x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0]; let l = Math.hypot(x, y, z);
      if (l < 1e-7) { x = 0; y = j ? 1 : -1; z = 0; l = 1; } G.vert(s, ...p, x / l, y / l, z / l, (i / n) * TAU * R, v);
      if (i && j) { const q = s.p.length / 3 - 1, e = q - n - 1; if (profile[j - 1][0] > 1e-4) s.i.push(e - 1, e, q); if (profile[j][0] > 1e-4) s.i.push(e - 1, q, q - 1); }
    }
  }
  return s;
}

/** Rounds a coarse outline into a smooth one: `n` steps between neighbouring points. */
function spline(pts: P2[], n = 3): P2[] {
  const o: P2[] = [], at = (i: number): P2 => pts[Math.min(pts.length - 1, Math.max(0, i))]; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) o.push(between(at(i - 1), at(i), at(i + 1), at(i + 2), j / n)); o.push(pts[pts.length - 1]); for (const p of o) p[0] = Math.max(0, p[0]); return o;
}
/** The same for a closed outline: wings, fins, petals. */
const supple = (pts: P2[], n = 2): P2[] => pts.flatMap((_, i) => { const at = (q: number): P2 => pts[(i + q + pts.length) % pts.length]; return Array.from({ length: n }, (_, j) => between(at(-1), at(0), at(1), at(2), j / n)); });
const between = (a: P2, b: P2, c: P2, d: P2, t: number): P2 => [0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t ** 3)) as P2;

/** Surface from a formula over u, v in 0..1: u runs to the right and v up, as seen from its front. W and H: its rough size, for the texture. */
function patch(nu: number, nv: number, P: (u: number, v: number) => V3, W = 1, H = 1): Shape {
  const s = G.shape(), e = 1e-3, sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], c01 = (x: number) => Math.min(0.992, Math.max(0.008, x));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { // normals are measured a hair inside, where poles and hems behave
    const u = i / nu, v = j / nv, q = c01(v), g = c01(u), a = sub(P(g + e, q), P(g - e, q)), b = sub(P(g, q + e), P(g, q - e)), x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(x, y, z); if (l > 1e-12) G.vert(s, ...P(u, v), x / l, y / l, z / l, u * W, v * H); else G.vert(s, ...P(u, v), 0, 1, 0, u * W, v * H); // a normal of length 0 would come out of the shader as a hole in the world
  }
  const far = (a: number, b: number): boolean => Math.abs(s.p[a * 3] - s.p[b * 3]) + Math.abs(s.p[a * 3 + 1] - s.p[b * 3 + 1]) + Math.abs(s.p[a * 3 + 2] - s.p[b * 3 + 2]) > 1e-5;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, c = d + 1; if (far(a, b)) s.i.push(a, b, c); if (far(c, d)) s.i.push(a, c, d); }
  return s;
}

/** The point at 0..1 on the way along a line of points. */
const along = (L: P2[], q: number): P2 => { const x = Math.min(1, Math.max(0, q)) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), t = x - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t]; };

/** A turned body sewn from `n` panels, so that the ink finds every seam: pumpkins, cacti, balls, parasols. `bulge` puffs them out between the seams (negative: sags in). */
function panels(k: TrackKit, profile: P2[], n: number, o: Prim & { bulge?: number; cols?: number; tints?: Hex[]; bend?: (y: number) => P2 }): void {
  const at = (q: number): P2 => along(profile, q), H = profile.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - profile[i - 1][0], p[1] - profile[i - 1][1]) : 0), 0), R = Math.max(...profile.map((p) => p[0]));
  for (let i = 0; i < n; i++) k.add(patch(o.cols ?? 2, profile.length - 1, (u, v) => { const [r, y] = at(v), a = ((i + u) / n) * TAU, q = r * (1 + (o.bulge ?? 0) * (1 - (2 * u - 1) ** 2)), [x, z] = o.bend?.(y) ?? [0, 0]; return [Math.sin(a) * q + x, y, Math.cos(a) * q + z]; }, (TAU * R) / n, H), { ...o, tint: o.tints ? o.tints[i % o.tints.length] : o.tint });
}

/** Heap: soil, snow, sand, leaves. w x d on the ground, `square` 0 = oval .. 1 = nearly a box, `steep` > 1 = pointed, `flat` = how much of it is a level top. */
function mound(r: Rng, w: number, h: number, d: number, o: { sides?: number; rows?: number; lump?: number; square?: number; steep?: number; flat?: number } = {}): Shape {
  const f = lumps(r, o.lump ?? 0.25), F = o.flat ?? 0, e = 1 - (o.square ?? 0) * 0.7, pw = (x: number): number => Math.sign(x) * Math.abs(x) ** e;
  const heap = patch(o.sides ?? 14, o.rows ?? 4, (u, v) => { const a = u * TAU, t = 1 - v, s = Math.sin(a), c = Math.cos(a), g = f(s * t * 2, 0, c * t * 2); return [(pw(s) * w * t * (0.8 + 0.2 * g)) / 2, h * (0.5 + 0.5 * Math.cos(Math.PI * Math.max(0, (t - F) / (1 - F)))) ** (o.steep ?? 0.8) * g - 0.12 * t ** 6, (pw(c) * d * t * (0.8 + 0.2 * g)) / 2]; }, ((w + d) / 2) * Math.PI, (w + d) / 4);
  for (let i = 0; i < heap.p.length; i += 3) { const [x, y, z] = [heap.p[i], heap.p[i + 1], heap.p[i + 2]], l = Math.hypot(x, z) || 1, f = Math.hypot(l, Math.max(0, h - y)) / l; heap.uv[(i / 3) * 2] = x * f; heap.uv[(i / 3) * 2 + 1] = -z * f; } // paint spreads evenly from the top, like a cloth laid over it
  return heap;
}

/** A cut-out puffed up like a cushion, the same from both sides: claws, hearts, biscuits. `h` = half its thickness. */
function puff(outline: P2[], h: number, rim = 0.62): Shape {
  const n = outline.length, L = ShapeUtils.area(outline.map((p) => new Vector2(p[0], p[1]))) > 0 ? outline : [...outline].reverse(), cx = L.reduce((q, p) => q + p[0], 0) / n, cy = L.reduce((q, p) => q + p[1], 0) / n, ring = [...L, L[0]];
  const prof: P2[] = [[0, -1.12], [rim, -1], [1, 0], [rim, 1], [0, 1.12]]; return patch(n, 4, (u, v) => { const [x, y] = along(ring, u - Math.floor(u)), [q, z] = along(prof, v); return [cx + (x - cx) * q, cy + (y - cy) * q, z * h]; }, 6, 4);
}

/** Brush stroke along an arc in x/y, thin at both ends: mouths, closed eyes, brows, crescents. Degrees, 0 = +X, 90 = up. */
function stroke(r: number, a0: number, a1: number, w: number, n = 5): Shape {
  const out: P2[] = [], back: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, h = (w / 2) * Math.max(0.3, Math.sin(Math.PI * t) ** 0.6); out.push([cos(a) * (r + h), sin(a) * (r + h)]); back.push([cos(a) * (r - h), sin(a) * (r - h)]); } return cutout([...out, ...back.reverse()]);
}

interface Plane { n: V3; d: number }
/** A stone hewn out of a block by random planes: few triangles, crisp edges for the ink. w x h x d, standing on its base; planes are measured from `cy`. */
function hewn(r: Rng, w: number, h: number, d: number, o: { cuts?: number; rough?: number; sink?: number; top?: number } = {}): { P: Plane[]; cy: number } {
  const n = o.cuts ?? 13, a = w / 2, b = h * 0.62, c = d / 2, cy = h * (o.sink ?? 0.38), P: Plane[] = [{ n: [0, -1, 0], d: cy }], off = r.range(0, TAU);
  for (let i = 0; i < n; i++) { // an even spread of directions, each nudged
    const y = 1 - ((i + 0.5) / n) * 1.72, q = Math.sqrt(Math.max(0, 1 - y * y)), f = off + i * 2.39996 + r.range(-0.3, 0.3); const v: V3 = [Math.sin(f) * q, y + r.range(-0.1, 0.1), Math.cos(f) * q], l = Math.hypot(...v); v[0] /= l; v[1] /= l; v[2] /= l;
    P.push({ n: v, d: Math.hypot(v[0] * a, v[1] * b, v[2] * c) * r.range(1 - (o.rough ?? 0.16), 1) });
  }
  if (o.top !== undefined) P.push({ n: [r.range(-0.05, 0.05), 1, r.range(-0.05, 0.05)], d: o.top - cy }); return { P, cy };
}
/** Squared-off block with leaning sides, broken corners and a flat top: cliffs, steps, slabs. Planes measured from its middle. */
function block(r: Rng, w: number, h: number, d: number, o: { lean?: number; chip?: number } = {}): { P: Plane[]; cy: number } {
  const L = o.lean ?? 0.1, C = o.chip ?? 0.12, P: Plane[] = [{ n: [0, -1, 0], d: h / 2 }, { n: [r.range(-0.03, 0.03), 1, r.range(-0.03, 0.03)], d: h / 2 }]; const side = (x: number, z: number, q: number): void => { P.push({ n: [x, r.range(-0.3, 1) * L, z], d: q }); };
  side(1, r.range(-0.08, 0.08), w / 2); side(-1, r.range(-0.08, 0.08), w / 2); side(r.range(-0.08, 0.08), 1, d / 2); side(r.range(-0.08, 0.08), -1, d / 2);
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = Math.hypot(x * d, z * w), nx = (x * d) / l, nz = (z * w) / l; P.push({ n: [nx, r.range(-0.1, 0.2), nz], d: (Math.abs(nx) * w + Math.abs(nz) * d) * 0.5 * (1 - r.range(0.4, 1.4) * C) }); }
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.push({ n: [x * 0.7, 0.7, z * 0.7], d: ((x ? w : d) / 2 + h / 2) * 0.7 - Math.min(w, h, d) * r.range(0.3, 1.1) * C }); return { P, cy: h / 2 };
}
/** The same stone for bumping into: flanks straight down to the ground, so that nobody slips in under a bulge, and faces that are neither wall nor floor (cats fall through those) leaned back into floors. */
function flanked({ P, cy }: { P: Plane[]; cy: number }, moss = 0): Shape {
  const s = hull(P), at = (n: V3, i: number): number => s.p[i] * n[0] + s.p[i + 1] * n[1] + s.p[i + 2] * n[2]; let far = 0;
  const lean = (p: Plane, i: number): Plane[] => {
    const l = Math.hypot(...p.n), y = p.n[1] / l; if (!i || y > 0.52) return [p]; const to = y < 0.28 ? 0 : 0.53, q = Math.sqrt((1 - to * to) / (1 - y * y)) / l, n: V3 = [p.n[0] * q, to, p.n[2] * q];
    let d = 0, m = 0; for (let j = 0; j < s.p.length; j += 3) if (Math.abs(at(p.n, j) - p.d) < 1e-3 * l) { d += at(n, j); m++; } return m ? [{ n, d: d / m }] : [];
  };
  return hull([...P.filter((p, i) => !i || p.n[1] > 0).flatMap(lean).map((p): Plane => (p.n[1] > 0.5 ? { n: p.n, d: p.d + moss } : p)), ...Array.from({ length: 10 }, (_, a): Plane => { const n: V3 = [sin(a * 36), 0, cos(a * 36)]; far = 0; for (let i = 0; i < s.p.length; i += 3) far = Math.max(far, at(n, i)); return { n, d: far }; })], cy);
}

/** Convex solid bounded by planes, lifted by `lift`; one flat polygon per plane. */
function hull(planes: Plane[], lift = 0): Shape {
  const s = G.shape();
  planes.forEach((p, pi) => {
    const l = Math.hypot(...p.n), n: V3 = [p.n[0] / l, p.n[1] / l, p.n[2] / l], u: V3 = Math.abs(n[1]) > 0.9 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [n[2], 0, -n[0]], ul = Math.hypot(...u); u[0] /= ul; u[1] /= ul; u[2] /= ul; const v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    let poly: P2[] = [[-1e3, -1e3], [1e3, -1e3], [1e3, 1e3], [-1e3, 1e3]]; const D = p.d / l;
    planes.forEach((q, qi) => { // clip by every other plane, in this plane's own coordinates
      if (qi === pi || !poly.length) return; const ql = Math.hypot(...q.n), A = (q.n[0] * u[0] + q.n[1] * u[1] + q.n[2] * u[2]) / ql, B = (q.n[0] * v[0] + q.n[1] * v[1] + q.n[2] * v[2]) / ql, C = q.d / ql - (D * (q.n[0] * n[0] + q.n[1] * n[1] + q.n[2] * n[2])) / ql; const out: P2[] = [];
      poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], da = A * a[0] + B * a[1] - C, db = A * b[0] + B * b[1] - C; if (da <= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); poly = out;
    });
    const face = poly.filter((a, i) => { const b = poly[(i + 1) % poly.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-3; }); if (face.length < 3) return; const b0 = s.p.length / 3;
    for (const [a, b] of face) G.vert(s, n[0] * D + u[0] * a + v[0] * b, n[1] * D + u[1] * a + v[1] * b + lift, n[2] * D + u[2] * a + v[2] * b, ...n, a + pi * 7.3, b + pi * 11.9); for (let i = 1; i < face.length - 1; i++) s.i.push(b0, b0 + i, b0 + i + 1);
  });
  return s;
}

/** Tube in `n` stripes, every stripe its own shape for the ink to go round: tails, socks, sweets. `r(t)` = radius on the way. */
function striped(k: TrackKit, pts: V3[], r: (t: number) => number, n: number, tints: Hex[], o: Prim & { sides?: number }): void {
  const F = G.curve(pts.map((p) => ({ p })), { step: 0.3 }), N = F.length - 1; for (let i = 1; i <= N; i++) { F[i].right.copy(F[i - 1].right).addScaledVector(F[i].tan, -F[i - 1].right.dot(F[i].tan)).normalize(); F[i].up.crossVectors(F[i].right, F[i].tan).normalize(); }
  const at = (u: number, t: number): V3 => { const x = Math.min(N - 0.001, Math.max(0, t * N)), i = Math.floor(x), f = x - i, A = F[i], B = F[i + 1], c = Math.cos(-u * TAU) * r(t), s = Math.sin(-u * TAU) * r(t), P = (q: 'x' | 'y' | 'z'): number => A.pos[q] + (B.pos[q] - A.pos[q]) * f + (A.right[q] + (B.right[q] - A.right[q]) * f) * c + (A.up[q] + (B.up[q] - A.up[q]) * f) * s; return [P('x'), P('y'), P('z')]; };
  for (let i = 0; i < n; i++) k.add(patch(o.sides ?? 7, i === n - 1 ? 3 : 2, (u, v) => at(u, (i + v) / n)), { ...o, tint: tints[i % tints.length] });
}

/** Bar from a to b: legs, poles, sticks, stems. */
function rod(k: TrackKit, a: V3, b: V3, r: number, o: Prim & { r2?: number; sides?: number; open?: boolean; lid?: boolean }): void {
  const { lid: top, ...p } = o, d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), rot: V3 = [Math.acos(d[1] / l) / RAD, Math.atan2(d[0], d[2]) / RAD, 0]; k.cyl(r, l, { sides: 6, ...p, at: a, rot }); if (top) k.add(disc(o.r2 ?? r, o.sides ?? 6), { ...p, at: b, rot });
}

/** Turns +Z toward yaw `a` and `up` degrees above the horizon: how leaves, petals and beads are aimed. */
const aim = (a: number, up: number, roll = 0): V3 => [-up, a, roll];

// ------------------------------------------------------------------------------------------ foliage and blobs

interface Blob { p: V3; r: number; sy?: number; tint?: Hex }

/** One bumpy ball: `size(dir)` tells how far its skin is in a direction. */
function lumps(r: Rng, amount: number): (x: number, y: number, z: number) => number {
  const w = Array.from({ length: 3 }, () => [r.range(-3, 3), r.range(-3, 3), r.range(-3, 3), r.range(0, TAU)]); return (x, y, z) => 1 + (amount / 3) * w.reduce((s, q) => s + Math.sin(x * q[0] + y * q[1] + z * q[2] + q[3]), 0);
}

/** Overlapping round lumps (foliage, snow, cloud). Whatever hides inside a neighbour is cut away, so a crown costs little more than its skin. `crinkle` nicks the outline like cut paper. */
function clumps(k: TrackKit, r: Rng, list: Blob[], o: Prim & { seg?: number; lump?: number; crinkle?: number; floor?: number }): void {
  const skins = list.map((b) => ({ b, f: lumps(r, o.lump ?? 0.06), sy: b.sy ?? 1 })); const seg = o.seg ?? 11, ny = Math.max(4, Math.round(seg * 0.52));
  const hidden = (x: number, y: number, z: number, own: number): boolean => (o.floor !== undefined && y < o.floor) || skins.some(({ b, f, sy }, i) => { if (i === own) return false; const dx = x - b.p[0], dy = (y - b.p[1]) / sy, dz = z - b.p[2], d = Math.hypot(dx, dy, dz); return d < 1e-6 || d < b.r * f(dx / d, dy / d, dz / d) * 0.97; });
  skins.forEach(({ b, f, sy }, own) => {
    const s = G.shape(), spin = r.range(0, TAU), at = (i: number, j: number, row = j): V3 => { const t = (j / ny) * Math.PI, a = ((i + (row % 2) * 0.5) / seg) * TAU + spin, q = Math.sin(t), x = Math.sin(a) * q, y = Math.cos(t), z = Math.cos(a) * q, e = b.r * f(x, y, z); return [x * e, y * e * sy, z * e]; }; const gone: boolean[] = [], nick = o.crinkle ?? 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= seg; i++) {
      const p = at(i, j), u0 = at(i - 0.3, j), u1 = at(i + 0.3, j), v0 = at(i, Math.max(0, j - 0.3), j), v1 = at(i, Math.min(ny, j + 0.3), j); const u: V3 = [u1[0] - u0[0], u1[1] - u0[1], u1[2] - u0[2]], w: V3 = [v0[0] - v1[0], v0[1] - v1[1], v0[2] - v1[2]]; let x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0]; const l = Math.hypot(x, y, z);
      if (l < 1e-6) { x = 0; y = j ? -1 : 1; z = 0; } else { x /= l; y /= l; z /= l; } if (j > 0 && j < ny) { const e = ((i % seg) + j) & 1 ? 1 + nick : 1 - nick; p[0] *= e; p[1] *= e; p[2] *= e; } G.vert(s, ...p, x, y, z, ((i + (j % 2) * 0.5) / seg) * TAU * b.r, (1 - j / ny) * Math.PI * b.r); gone.push(hidden(p[0] + b.p[0], p[1] + b.p[1], p[2] + b.p[2], own));
    }
    const mid = (a: number, q: number, c: number): boolean => { const g = (x: number) => (s.p[a * 3 + x] + s.p[q * 3 + x] + s.p[c * 3 + x]) / 3 + b.p[x]; return gone[a] && gone[q] && gone[c] && hidden(g(0), g(1), g(2), own); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, c = a + seg + 1, up: V3 = j % 2 ? [a, c + 1, a + 1] : [a, c, a + 1], down: V3 = j % 2 ? [a, c, c + 1] : [a + 1, c, c + 1]; if (j > 0 && !mid(...up)) s.i.push(...up); if (j < ny - 1 && !mid(...down)) s.i.push(...down); }
    k.add(s, { ...o, at: b.p, tint: b.tint ?? o.tint });
  });
}

/** Where a ray from `from` toward (yaw, up) leaves a heap of clumps: the place for fruit and flowers. */
function skin(list: Blob[], from: V3, a: number, up: number): V3 {
  const d: V3 = [sin(a) * cos(up), sin(up), cos(a) * cos(up)]; let t = 0;
  for (const b of list) { const q = b.sy ?? 1, o: V3 = [from[0] - b.p[0], (from[1] - b.p[1]) / q, from[2] - b.p[2]], e: V3 = [d[0], d[1] / q, d[2]], A = e[0] ** 2 + e[1] ** 2 + e[2] ** 2, B = o[0] * e[0] + o[1] * e[1] + o[2] * e[2], C = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - b.r * b.r, D = B * B - A * C; if (D > 0) t = Math.max(t, (-B + Math.sqrt(D)) / A); }
  return [from[0] + d[0] * t, from[1] + d[1] * t, from[2] + d[2] * t];
}

/** What cats stand on up there: the hills of the crown itself, pressed in a little. They come up through it and land on it. Answers how high its middle is, for the trunk inside to end there. */
function roost(k: TrackKit, list: Blob[], x = 0, z = 0, o: { sink?: number; mat?: string; surf?: SurfSpec; sides?: number; rows?: number; soften?: number } = {}): number {
  const top = (px: number, pz: number): number => list.reduce((h, b) => { const d = Math.hypot(px - b.p[0], pz - b.p[2]) / b.r; return d < 1 ? Math.max(h, b.p[1] + b.r * (b.sy ?? 1) * Math.sqrt(1 - d * d)) : h; }, -Infinity), low = Math.min(...list.map((b) => b.p[1])), n = o.sides ?? 12;
  const hill = (px: number, pz: number): number => { let s = 0; for (let i = 0; i < 9; i++) { const q = i < 8 ? o.soften ?? 1.2 : 0; s += Math.max(low, top(px + sin(i * 45) * q, pz + cos(i * 45) * q)); } return s / 9 - (o.sink ?? 0.3); };
  const reach = Array.from({ length: n }, (_, i) => { const a = (i / n) * 360; let q = 40; while (q > 1 && top(x + sin(a) * q, z + cos(a) * q) < low) q -= 0.5; return q * 0.93; });
  k.add(patch(n, o.rows ?? 4, (u, v) => { const a = u * TAU, q = (1 - v) * reach[Math.round(u * n) % n], px = x + Math.sin(a) * q, pz = z + Math.cos(a) * q; return [px, hill(px, pz), pz]; }), { mat: o.mat ?? CROWN, only: 'collision', surf: o.surf ?? { type: 'soft', oneWay: true, foot: 'leaves' } }); return hill(x, z);
}

/** Random places on the outside of a heap of clumps: where, and which way is out. */
function* perches(r: Rng, list: Blob[], n: number, low: number): Generator<{ at: V3; b: Blob; a: number; up: number }> {
  const area = list.map((b) => b.r * b.r);
  for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
    const b = r.weighted(list, area), y = r.range(low, 1), a = r.range(0, 360), q = Math.sqrt(1 - y * y), d: V3 = [sin(a) * q, y, cos(a) * q], at: V3 = [b.p[0] + d[0] * b.r * 0.95, b.p[1] + d[1] * b.r * (b.sy ?? 1) * 0.95, b.p[2] + d[2] * b.r * 0.95];
    if (list.some((c) => c !== b && Math.hypot(at[0] - c.p[0], (at[1] - c.p[1]) / (c.sy ?? 1), at[2] - c.p[2]) < c.r)) continue; i++; yield { at, b, a, up: Math.asin(y) / RAD };
  }
}
/** Loose leaves standing off the clumps: they turn a pile of balls into something that grows. */
function sprigs(k: TrackKit, r: Rng, list: Blob[], n: number, l: number, tints: Hex[], o: Partial<Prim> & { w?: number; low?: number } = {}): void {
  const { w = 0.62, low = -0.55, ...p } = o;
  for (const { at, a, up } of perches(r, list, n, low)) { const L = l * r.range(0.85, 1.25), t = r.pick(tints); for (const s of [-1, 0, 1]) k.add(leaf(L * (s ? 0.85 : 1.1), L * w, { seg: 2, droop: 30, round: 0.4 }), { mat: LOFTY, ...p, at, rot: aim(a + s * r.range(38, 58), up * 0.8 + (s ? 5 : 22), s * 25), tint: s ? t : mix(t, '#ffffff', 0.12) }); }
}

/** Paints and leaves a crown: lower clumps cooler and darker, the top in the sun. Without `leaf` it is the textured summer green. */
function foliage(k: TrackKit, r: Rng, list: Blob[], leafColor: Hex | undefined, o: { seg?: number; lump?: number; crinkle?: number; sprigs?: number; size?: number; light?: Hex; low?: number; mat?: string } = {}): void {
  const y0 = Math.min(...list.map((b) => b.p[1])), y1 = Math.max(...list.map((b) => b.p[1])), c = leafColor ?? GREEN; const lit = (b: Blob): number => Math.min(1, Math.max(0, (b.p[1] - y0) / (y1 - y0 + 0.01) + r.range(-0.15, 0.15)));
  for (const b of list) { const t = lit(b); b.tint ??= leafColor ? (t < 0.5 ? mix(dusk(c, 0.18), c, t * 2) : mix(c, o.light ? mix(c, o.light, 0.6) : sunny(c, 0.3), t * 2 - 1)) : t < 0.5 ? mix('#b9d6c0', '#eaf2da', t * 2) : mix('#eaf2da', '#fffce4', t * 2 - 1); }
  clumps(k, r, list, { mat: o.mat ?? (leafColor ? BLOOM : CROWN), seg: o.seg, lump: o.lump, crinkle: o.crinkle }); if (o.sprigs) sprigs(k, r, list, o.sprigs, o.size ?? 2, [c, o.light ? mix(c, o.light, 0.7) : sunny(c, 0.35), dusk(c, 0.12)], { low: o.low ?? 0.3 });
}

// ----------------------------------------------------------------------------------------------------- trees

/** Trunk in one skin, so that the bark runs on without a seam: its foot flows out into `toes` roots, `grip` times as far as it is thick. */
function trunk(k: TrackKit, r: Rng, pts: V3[], r0: number, r1: number, tint: Hex, o: { toes?: number; rows?: number; grip?: number } = {}): void {
  const n = o.toes ?? 5, F = G.curve(pts.map((p) => ({ p })), { step: 0.6 }), L = F[F.length - 1].s, turn = r.range(0, 360), reach = Array.from({ length: n }, () => (o.grip ?? 1.5) * r.range(0.75, 1.25)), nv = o.rows ?? Math.max(5, Math.round(L / 4)), S = (v: number): number => L * v ** 1.7;
  const skin = patch(n * 2, nv, (u, v) => { // rings stand square to the trunk, but the lowest lies on the ground
    const s = S(v), x = Math.min(F.length - 1.001, (s / L) * (F.length - 1)), i = Math.floor(x), f = x - i, A = F[i], B = F[i + 1], c: V3 = [A.pos.x + (B.pos.x - A.pos.x) * f, A.pos.y + (B.pos.y - A.pos.y) * f, A.pos.z + (B.pos.z - A.pos.z) * f], b = Math.min(1, s / (r0 * 3)), T: V3 = [A.tan.x * b, A.tan.y * b + 1 - b, A.tan.z * b], l = Math.hypot(...T); T[0] /= l; T[1] /= l; T[2] /= l;
    const q = Math.hypot(1 - T[0] * T[0], T[0] * T[1], T[0] * T[2]), e: V3 = [(1 - T[0] * T[0]) / q, (-T[0] * T[1]) / q, (-T[0] * T[2]) / q], g: V3 = [e[1] * T[2] - e[2] * T[1], e[2] * T[0] - e[0] * T[2], e[0] * T[1] - e[1] * T[0]];
    const a = u * TAU, t = s / L, root = reach[Math.round(u * n) % n] * (0.5 + 0.5 * Math.cos(a * n)) ** 1.4 * Math.exp(-s / (r0 * 0.62)), R = (r1 + (r0 - r1) * (1 - t) ** 1.4) * (1 + 0.12 * Math.exp(-s / r0) + root), X = Math.sin(a + turn * RAD) * R, Z = Math.cos(a + turn * RAD) * R; return [c[0] + e[0] * X + g[0] * Z, c[1] + e[1] * X + g[1] * Z - (v ? 0 : 0.15), c[2] + e[2] * X + g[2] * Z];
  }, TAU * r0, L); for (let j = 0; j <= nv; j++) for (let i = 0; i <= n * 2; i++) skin.uv[(j * (n * 2 + 1) + i) * 2 + 1] = S(j / nv); k.add(skin, { mat: BARK, tint });
}
const branch = (k: TrackKit, pts: V3[], r0: number, r1: number, tint: Hex): TrackKit => k.tube(pts, (t) => r0 + (r1 - r0) * t, { mat: BARK, tint, sides: 5, step: 3.6 });

/** A ring of lobes round a core, more lobes on top. W and H are half sizes. */
function canopy(r: Rng, c: V3, W: number, H: number, o: { belt?: number; top?: number; sy?: number } = {}): Blob[] {
  const list: Blob[] = [{ p: [c[0], c[1] + H * 0.08, c[2]], r: W * 0.8, sy: (H / W) * 0.95 }], belt = o.belt ?? 6, top = o.top ?? 3, a0 = r.range(0, 360), sy = o.sy ?? 0.9;
  for (let i = 0; i < belt; i++) { const a = a0 + (i / belt) * 360 + r.range(-14, 14), q = W * r.range(0.5, 0.6); list.push({ p: [c[0] + sin(a) * q, c[1] - H * r.range(0.08, 0.42), c[2] + cos(a) * q], r: W * r.range(0.4, 0.54), sy }); }
  for (let i = 0; i < top; i++) { const a = a0 + 40 + (i / top) * 360 + r.range(-15, 15), q = W * r.range(0.26, 0.42); list.push({ p: [c[0] + sin(a) * q, c[1] + H * r.range(0.34, 0.56), c[2] + cos(a) * q], r: W * r.range(0.4, 0.5), sy }); }
  return list;
}

/** Two shining eyes in a dark hole. Somebody lives here. */
function hollow(k: TrackKit, at: V3, yaw: number, size: number): void {
  k.group({ at, rot: yaw, scale: size }, () => { k.add(bead(1.25, 0.3, 10), { mat: PAINT, scale: [1, 1.25, 1], tint: INKY }); for (const q of [-0.45, 0.45]) { k.add(bead(0.3, 0.1, 7), { mat: GLOW, at: [q, 0.12, 0.27], tint: '#ffe36b' }); k.add(bead(0.09, 0.05, 5), { mat: PAINT, at: [q, 0.12, 0.38], scale: [1, 2.2, 1], tint: INKY }); } });
}
/** Trunk you can climb, with a seat in the crown at the end of it. */
const climbable = (k: TrackKit, r: number, crown: Blob[], x = 0, z = 0): void => { hitCyl(k, r, roost(k, crown, x, z) - 0.05, [x, 0, z], { mat: BARK }); };

export function tree(k: TrackKit, at: V3, o: PropOpts & { leaf?: Hex } = {}): void {
  const v = kind(o, 3);
  put(k, `tree${v}${o.leaf ?? ''}`, at, o, (r) => {
    const wood = '#d39a6a', x = [1.6, -2.2, 0.8][v];
    trunk(k, r, [[0, 0, 0], [x * 0.2, 7, 0.5], [x, 14, -0.3], [x * 0.7, 24, 0]], 2.4, 1.5, wood);
    branch(k, [[x * 0.9, 12, 0], [x + 3.4, 16, 1], [x + 6, 22, 1.5]], 1.1, 0.5, wood); branch(k, [[x * 0.9, 14, 0], [x - 3.2, 18, -1.4], [x - 5, 24, -2]], 0.95, 0.5, wood);
    const crown = v === 2 ? [...canopy(r, [-3.5, 25, 0], 11, 8, { belt: 4, top: 1 }), ...canopy(r, [5, 32, 1], 9, 7.5, { belt: 3, top: 1 })] : canopy(r, [x * 0.5, v ? 30 : 29, 0], v ? 11.5 : 15, v ? 14 : 12, { belt: v ? 5 : 6 });
    foliage(k, r, crown, o.leaf, { seg: 12, sprigs: 12, size: 2.9 });
    if (v === 0) for (const [s, z, t] of [[2.1, 0, '#7c4a34'], [1.6, 0.06, '#ffd9a0']] as const) k.add(cutout(HEART), { mat: PAINT, at: [0.85, 6.4 + (2.1 - s) * 0.6, 2.46 + z], rot: [-3, 4, 0], scale: [s, s, 1], tint: t }); // somebody was here with somebody
    if (v === 1) hollow(k, [-0.95, 10, 1.95], -8, 1.3);
    if (v === 2) { const p = skin(crown, [-3.5, 25, 0], 28, 24); k.ball(1.9, { mat: YARN, at: p, seg: 9, tint: '#ff5a66' }); k.tube([[p[0], p[1] - 1, p[2] + 1.5], [p[0] + 0.6, p[1] - 7, p[2] + 2.4], [p[0] - 0.5, p[1] - 13, p[2] + 2], [p[0] + 0.4, p[1] - 17, p[2] + 2.3]], 0.16, { mat: YARN, sides: 3, step: 3.4, tint: '#ff5a66' }); } // nobody has dared to fetch it
    climbable(k, 2, crown, x * 0.5);
  });
}

/** Somebody who lives in apples and rides on spades: out of the origin, up, and looking along +Z. */
function worm(k: TrackKit, at: V3, rot: number | V3, s: number, tint: Hex): void {
  k.group({ at, rot, scale: s }, () => { k.tube([[0, -0.2, 0], [0.2, 0.3, 0.9], [0.1, 1.2, 1.2], [0, 1.6, 1.7]], 0.3, { mat: GLOSS, sides: 5, step: 0.8, tint }); for (const e of [-1, 1]) { k.add(bead(0.17, 0.1, 6), { mat: PAINT, at: [e * 0.16, 1.82, 1.92], tint: '#ffffff' }); k.add(bead(0.08, 0.05, 5), { mat: PAINT, at: [e * 0.16, 1.82, 2.03], tint: INKY }); } });
}

export function appleTree(k: TrackKit, at: V3, o: PropOpts & { fruit?: Hex } = {}): void {
  const v = kind(o, 2), fruit = o.fruit ?? '#f0402f';
  put(k, `apple${v}${fruit}`, at, o, (r) => {
    const wood = '#c08d68', q = v ? -1 : 1;
    trunk(k, r, [[0, 0, 0], [-1.4 * q, 5, 0.4], [0.4 * q, 11, 0], [1.6 * q, 17, 0]], 2.5, 1.7, wood);
    branch(k, [[0, 9.5, 0], [-4.5 * q, 13, 1], [-8 * q, 19, 1.5]], 1.4, 0.7, wood); branch(k, [[0.6 * q, 11, 0], [4.6 * q, 13.5, -1], [8.5 * q, 19, -1]], 1.3, 0.7, wood);
    const crown = canopy(r, [0, 22.5, 0], 14.5, 8.5, { belt: 5, top: 2 }); foliage(k, r, crown, undefined, { seg: 10, sprigs: 4, size: 2.8 });
    const apple = (p: V3, s: number, roll: V3, mat: string) => k.group({ at: p, rot: roll, scale: s }, () => { k.add(turned([[0.35, 0], [0.96, 0.4], [1.02, 1.05], [0.6, 1.56], [0, 1.3]], { sides: 7 }), { mat, tint: r.pick([fruit, mix(fruit, '#ffd24a', 0.35), fruit]) }); k.add(leaf(1.4, 0.85, { seg: 1 }), { mat, at: [0, 1.2, 0], rot: aim(70, 35), tint: '#a9d85a' }); });
    // apples hang where the sun gets at them: on the outside of the lower lobes
    for (const [i, b] of crown.slice(1, 6).entries()) for (const da of i ? [-4] : [-30, 26]) { const a = Math.atan2(b.p[0], b.p[2]) / RAD + da + r.range(-10, 10), e = r.range(-22, 24); apple([b.p[0] + sin(a) * cos(e) * b.r * 1.0, b.p[1] + sin(e) * b.r * 0.9 - 1, b.p[2] + cos(a) * cos(e) * b.r * 1.0], r.range(1.7, 2.1), [r.range(-14, 14), a, 0], LOFTY); }
    for (const [x, z, s] of [[7.4, 6, 1.3], [-5, 8.6, 1.45], [9.6, 1.5, 1.25]]) apple([x * q, 0, z], s, [r.range(-28, 28), r.range(0, 360), r.range(-28, 28)], GLOSS);
    worm(k, [-5 * q, 1.3, 9.3], 20 * q, 1, '#a9dc55'); // this one is taken
    climbable(k, 2.1, crown);
  });
}

/** Skirt of boughs: a cone whose hem hangs in points, `wob` (two numbers per point) making each its own. `crop` < 1 keeps only the upper part, a little proud of it: snow. */
function skirt(wob: number[], R: number, h: number, o: { jag?: number; hem?: number; crop?: number } = {}): Shape {
  const s = G.shape(), N = wob.length, jag = o.jag ?? 0.2, hem = o.hem ?? 0.16, f0 = o.crop ?? 1, up = o.crop ? 0.05 * h : 0, bite = o.crop ? 2.1 : 1, ring = (f: number, y: number, e: number, nick: number) => Array.from({ length: N + 1 }, (_, i): V3 => { const a = ((i % N) / N) * TAU, k = i % 2, q = R * f * (1 - k * e) * (1 + wob[i % N] * e); return [Math.sin(a) * q, y + up + (k + wob[i % N]) * hem * h * f * nick, Math.cos(a) * q]; });
  const rows = [ring(f0, (1 - f0) * 0.87 * h, jag * bite, bite), ring(0.5 * f0 + 0.02, h * (o.crop ? 0.62 : 0.43), jag * 0.45, 1), ring(0.07, h, 0, 0)], L = Math.hypot(R, h), sl = h / L, V = [0, L * 0.48, L];
  for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const b = s.p.length / 3; for (const [q, e] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) { const p = rows[e][q], a = (q / N) * TAU; G.vert(s, ...p, Math.sin(a) * sl, R / L, Math.cos(a) * sl, (q / N) * TAU * R * 0.62, V[e]); } s.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  if (!o.crop) { const c = G.vert(s, 0, h * 0.3, 0, 0, -1, 0, 0, 0); for (let i = 0; i <= N; i++) { const p = rows[0][i]; G.vert(s, ...p, 0, -1, 0, p[0], p[2]); if (i) s.i.push(c, c + 1 + i, c + i); } } return s;
}

export function pine(k: TrackKit, at: V3, o: PropOpts & { snow?: boolean; tiers?: number } = {}): void {
  const v = kind(o, 2), n = o.tiers ?? 6, H = 14 + n * 7.2;
  put(k, `pine${v}${n}${o.snow ? 's' : ''}`, at, o, (r) => {
    trunk(k, r, [[0, 0, 0], [0, 6, 0], [0, H * 0.6, 0]], 1.9, 0.9, '#c08d6e', { toes: 4, rows: 4 }); let y = 5.5, R = 5 + n * 1.45; const lean = v ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), h = R * 0.98 + 3, wob = Array.from({ length: (8 - Math.floor(t * 2.5)) * 2 }, () => r.range(-0.4, 0.4)), place = { at: [lean * Math.sin(t * 2.6) * 1.1, y, 0] as V3, rot: [r.range(-4, 4), r.range(0, 60), r.range(-4, 4) - lean * t * 5] as V3 };
      k.add(skirt(wob, R, h, { jag: 0.22 }), { mat: PINE, ...place, tint: mix('#c9dccf', '#fffce8', t) }); if (o.snow) k.add(skirt(wob, R * 1.03, h, { jag: 0.2, crop: 0.72 }), { mat: SHEET, ...place, tint: '#f4f8ff' }); y += h * 0.56; R *= 0.79;
    }
    const nod = (h: number): P2 => [lean * (0.3 + 3.4 * (h / 8) ** 2), 0]; k.add(turned([[1.75, 0], [1.15, 2.2], [0.75, 4.4], [0.42, 6.3], [0, 7.6]], { sides: 7, bend: nod }), { mat: o.snow ? SHEET : PINE, at: [lean * 0.3, y + R * 0.3, 0], tint: o.snow ? '#f4f8ff' : '#fffce8' }); // its tip nods, like a sleeping cap
    hitCyl(k, 1.9, H * 0.8, [0, 0, 0], { mat: BARK, surf: SMOOTH });
  });
}

export function cypress(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = kind(o, 2);
  put(k, `cypress${v}`, at, o, (r) => { // a dark flame, painted by somebody who had seen the wind
    const H = v ? 50 : 60, ph = r.range(0, 6), q = v ? -1 : 1; trunk(k, r, [[0, 0, 0], [0, 4, 0], [0, 8, 0]], 1.5, 1.1, '#c79a78', { toes: 4, rows: 4 });
    const prof = spline([[0, 2.4], [4, 3.4], [6.1, 10], [6.2, 19], [5, 31], [3.2, 42], [1.5, 52], [0, 60]].map(([a, b]): P2 => [a, (b * H) / 60]), 2), bend = (y: number): P2 => { const t = y / H; return [q * (Math.sin(t * 5.4) * 1.4 + t ** 5 * 6), Math.cos(t * 4) * 0.5]; }, turn = (y: number): number => ph + q * y * 0.042, hues: Hex[] = ['#b5e0bd', '#f0f8b8', '#8fcfc0'];
    for (let i = 0; i < 6; i++) k.add(patch(2, prof.length - 1, (u, w) => { const [R, y] = along(prof, w), a = ((i + u) / 6) * TAU + turn(y), e = R * (0.84 + 0.36 * (1 - (2 * u - 1) ** 2)), [x, z] = bend(y); return [Math.sin(a) * e + x, y, Math.cos(a) * e + z]; }, 7, H), { mat: PINE, tint: hues[i % 3] }); // six strands, twisted
    for (let i = 0; i < 13; i++) { // and tongues of the same fire
      const y = H * (0.07 + (i / 13) * 0.76), a = turn(y) / RAD + 30 + i * 137.5, R = prof[Math.max(1, prof.findIndex((p) => p[1] >= y))][0], [x, z] = bend(y), h = r.range(9, 13) * (1 - (i / 13) * 0.35), w = h * 0.15;
      k.add(turned([[0, 0], [w, h * 0.26], [w * 0.86, h * 0.52], [w * 0.42, h * 0.8], [0, h]], { sides: 6, bend: (b) => [0, 2.6 * (b / h) ** 2.4 - 0.6] }), { mat: PINE, at: [sin(a) * R * 0.94 + x, y, cos(a) * R * 0.94 + z], rot: [r.range(2, 10) - (y / H) * 6, a, q * -14], tint: r.pick(hues) });
    }
    hitCyl(k, 3.7, H * 0.86, [0, 0, 0], { mat: PINE, r2: 1.4 });
  });
}

export function palm(k: TrackKit, at: V3, o: PropOpts & { lean?: number } = {}): void {
  const v = kind(o, 3), lean = o.lean ?? [9, 5, 13][v];
  put(k, `palm${v}l${lean}`, at, o, (r) => {
    const H = [44, 38, 48][v], F = G.curve([{ p: [0, 0, 0] }, { p: [lean * 0.12, H * 0.3, 0] }, { p: [lean * 0.45, H * 0.68, 0] }, { p: [lean, H, 0] }], { step: H / 10 }), top = F[F.length - 1].pos;
    // every ring of the trunk is a cup sitting in the one below
    for (let i = 0; i < F.length - 1; i++) { const t = i / (F.length - 1), a = F[i].pos, b = F[i + 1].pos, R = 1.75 - t * 0.7 + (i ? (i > 1 ? 0 : 0.14) : 0.42); rod(k, [a.x, a.y - 0.2, 0], [b.x, b.y + 0.35, 0], R * 0.86, { mat: BARK, r2: R * 1.12, sides: 7, open: true, lid: true, tint: i % 2 ? '#dcae7e' : '#c99868' }); }
    for (let i = 0; i < 14; i++) { const high = i >= 9, a = high ? 20 + (i - 9) * 72 : i * 40 + r.range(-7, 7), L = high ? r.range(11, 14) : r.range(19, 23); k.add(leaf(L, high ? 6 : 8.4, { seg: high ? 6 : 9, droop: high ? 85 : r.range(112, 142), fold: 32, wide: 0.42, jag: 0.4, base: 0.12 }), { mat: LOFTY, at: [top.x, top.y + (high ? 0.7 : 0.1), 0], rot: aim(a, high ? 66 : r.range(30, 50), r.range(-9, 9)), tint: high ? '#c3e05c' : r.pick(['#7cbf4c', '#62ad50', '#93cc4e']) }); }
    for (const [i, a] of [15, 135, 250].entries()) k.group({ at: [top.x + sin(a) * 2, top.y - 1.7 - i * 0.35, cos(a) * 2], rot: [8, a, (i - 1) * 12] }, () => { k.ball(1.9, { mat: PAINT, seg: 9, squash: 1.08, tint: i ? '#8f5c3c' : '#a56c43' }); for (const [x, y, s] of [[-0.62, 0.45, 0.3], [0.62, 0.45, 0.3], [0, -0.4, 0.38]]) k.add(bead(s, 0.14, 7), { mat: PAINT, at: [x, y, 1.72 - Math.hypot(x, y) * 0.24], rot: [-y * 28, x * 28, 0], tint: INKY }); }); // coconuts are always surprised
    for (let i = 0; i < 5; i++) { const a = F[i * 2].pos, b = F[(i + 1) * 2].pos; k.group({ at: [a.x, a.y, 0], rot: [0, 0, -Math.atan2(b.x - a.x, b.y - a.y) / RAD] }, () => hitCyl(k, 1.6 - i * 0.1, a.distanceTo(b) + 0.3, [0, 0, 0], { mat: BARK })); } nest(k, 4.5, [top.x, top.y + 0.8, 0]);
  });
}

export function olive(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = kind(o, 2);
  put(k, `olive${v}`, at, o, (r) => {
    const w = '#cbb0a0', q = v ? -1 : 1; // two stems that have been leaning on each other for four hundred years
    trunk(k, r, [[-1.4, 0, 0], [1.6 * q, 5, 1.1], [-0.8 * q, 10, 0], [-4.6 * q, 16, -1]], 2.1, 1, w, { toes: 4, rows: 7 }); trunk(k, r, [[1.4, 0, 0], [-1.5 * q, 5, -1.1], [1.6 * q, 10, 0.6], [5 * q, 16, 1.6]], 1.9, 0.9, w, { toes: 4, rows: 7 });
    hollow(k, [0.1, 4.6, 2.5], 0, 0.62); const list: Blob[] = [{ p: [0, 19.5, 0], r: 7.6, sy: 0.62 }]; for (let i = 0; i < 8; i++) { const a = i * 45 + r.range(-10, 10), high = i % 2, d = high ? r.range(4.6, 6) : r.range(7.6, 9.2); list.push({ p: [sin(a) * d, high ? r.range(21.5, 23) : r.range(16.6, 18.6), cos(a) * d], r: r.range(4.3, 5.4), sy: 0.8 }); }
    foliage(k, r, list, '#c2dea6', { seg: 10, sprigs: 11, size: 2.5, light: '#fbfad8' }); // silver above, sea green below
    for (let i = 0; i < 9; i++) { const b = list[1 + (i % 4) * 2], a = Math.atan2(b.p[0], b.p[2]) / RAD + (i % 3) * 38 - 38; k.ball(0.72, { mat: LOFTY, at: [b.p[0] + sin(a) * b.r * 0.86, b.p[1] - b.r * 0.42 - (i % 2) * 0.5, b.p[2] + cos(a) * b.r * 0.86], seg: 6, squash: 1.3, tint: i % 3 ? '#6b4a86' : '#9fb545' }); }
    climbable(k, 2.4, list);
  });
}

export function birch(k: TrackKit, at: V3, o: PropOpts & { leaf?: Hex; stems?: number } = {}): void {
  const v = kind(o, 3), n = o.stems ?? [3, 1, 2][v], c = o.leaf ?? '#fdffd2';
  put(k, `birch${v}${n}${o.leaf ?? ''}`, at, o, (r) => {
    const crown: Blob[] = []; for (let i = 0; i < n; i++) {
      const a = 80 + i * 130, d = n > 1 ? 1.6 : 0, H = 45 - i * 7, tilt = n > 1 ? 7 : 1.5, P = (t: number): V3 => [sin(a) * (d + t * tilt), t * H, cos(a) * (d + t * tilt)], R = (t: number) => 1.2 - t * 0.8, bow = (t: number) => 0.45 * Math.sin(Math.min(1, t / 0.35) * Math.PI * 0.5) * (t < 0.5 ? 1 : 0.6);
      k.tube([P(0), P(0.35), P(0.7), P(0.95)].map((p, j): V3 => [p[0] + (j % 2 ? 0.45 : 0), p[1] - (j ? 0 : 0.5), p[2]]), R, { mat: PAINT, tint: '#fdf6ea', sides: 6, step: 8 });
      for (let j = 0; j < 7; j++) { const t = 0.03 + (j / 7) * 0.62, p = P(t); k.add(G.cyl(R(t) * 1.05, r.range(0.35, 0.85), { arc: r.range(70, 150), sides: 2, open: true }), { mat: PAINT, at: [p[0] + bow(t), p[1], p[2]], rot: r.range(0, 360), tint: INKY }); }
      const list: Blob[] = [], b0 = n > 1 ? a - 40 : r.range(0, 360); // leaves in tidy clouds on short arms, so that the white stem shows in between: that is what makes it a birch
      (n > 1 ? [[0.97, 0, 3.7], [0.76, 3.2, 3.5], [0.57, 3.6, 3]] : [[0.97, 0, 4.4], [0.81, 3.6, 4], [0.65, 4.4, 4.5], [0.5, 4.2, 3.8]]).forEach(([t, side, R], j) => {
        const b = b0 + j * 150, p = P(t), q: V3 = [p[0] + sin(b) * side, p[1] + (side ? 1.4 : 0), p[2] + cos(b) * side], e = b + 95; list.push({ p: q, r: R, sy: 0.76, tint: r.pick([c, mix(c, '#ffffff', 0.25), sunny(c, 0.25)]) }); if (n === 1 || !j) list.push({ p: [q[0] + sin(e) * R * 0.66, q[1] - R * 0.2, q[2] + cos(e) * R * 0.66], r: R * 0.64, sy: 0.78, tint: c });
        if (side) k.tube([P(t - 0.09), q], (x) => 0.5 - x * 0.2, { mat: PAINT, sides: 4, step: 9, tint: '#fdf6ea' }); for (const u of n === 1 ? [20, 200] : j ? [] : [20, 200]) k.add(turned([[0, -2.6], [0.34, -1.7], [0.3, -0.4], [0, 0]], { sides: 4 }), { mat: LOFTY, at: [q[0] + sin(b + u) * R * 0.55, q[1] - R * 0.52, q[2] + cos(b + u) * R * 0.55], tint: '#ffe07a' }); // catkins
      }); crown.push(...list);
      const e = P(0.9), h = roost(k, list, e[0], e[2], { sides: 8, rows: 3, soften: 0.8 }); hitCyl(k, 1.2, Math.hypot(h - 0.2, 0.9 * tilt), P(0), { mat: BARK, sides: 6, rot: [Math.atan2(0.9 * tilt, h) / RAD, a, 0] });
    }
    foliage(k, r, crown, o.leaf, { seg: n > 1 ? 8 : 10, sprigs: 4, size: 2.2 });
  });
}

export function cherryTree(k: TrackKit, at: V3, o: PropOpts & { leaf?: Hex } = {}): void {
  const v = kind(o, 2), pink = o.leaf ?? '#ffb3cd';
  put(k, `cherry${v}${pink}`, at, o, (r) => {
    const w = '#8f6a70', q = v ? -1 : 1; trunk(k, r, [[0, 0, 0], [1.8 * q, 5, 0], [-0.6 * q, 11, 0.6], [1.4 * q, 18, 0], [0, 25, 0]], 2.6, 1, w, { rows: 6 });
    const arms: V3[][] = [[[0, 8, 0], [-6 * q, 11, 1.6], [-12 * q, 15, 2.4]], [[0, 11, 0], [6.5 * q, 14, -2], [12 * q, 17.5, -2.6]], [[0.4, 15, 0], [-3 * q, 18, -5], [-4 * q, 21, -9]], [[0.4, 13, 0], [1.5, 16, 4.5], [3, 19.5, 9]]]; for (const a of arms) branch(k, a, 1.4, 0.55, w);
    const list: Blob[] = [{ p: [0, 25.5, 0], r: 8.4, sy: 0.64 }, { p: [2.8 * q, 30.5, 0.5], r: 5.6, sy: 0.74 }, { p: [-4 * q, 28.6, 1.5], r: 4.8, sy: 0.74 }]; // pink clouds that have come to sit on spread arms
    for (const a of arms) { const [x, y, z] = a[2]; list.push({ p: [x, y + 1.5, z], r: r.range(5.6, 6.4), sy: 0.66 }, { p: [x * 0.62, y + 3.8, z * 0.62 + 0.8], r: r.range(4.6, 5.4), sy: 0.72 }); }
    foliage(k, r, list, pink, { seg: 10, light: '#ffeafa', mat: CHERRY });
    const bloom: P2[] = Array.from({ length: 15 }, (_, i): P2 => { const a = Math.floor(i / 3) * 72 + [-36, -19, 19][i % 3], q = i % 3 ? 1 : 0.42; return [sin(a) * q, cos(a) * q]; }); // five blunt petals
    for (let i = 0; i < 11; i++) { const a = i * 137.5 + r.range(-15, 15), up = [-14, 10, 36][i % 3] + r.range(-8, 8), [x, y, z] = skin(list, [0, 23, 0], a, up); k.group({ at: [x * 1.04, y + 0.2, z * 1.04], rot: [-up * 0.7 + r.range(-12, 12), a + r.range(-15, 15), r.range(0, 72)], scale: r.range(0.95, 1.4) }, () => { k.add(cutout(bloom), { mat: LOFTY, tint: r.pick(['#ffffff', '#fff0f5', '#ffe3ec']) }); k.add(cutout([[0, 0.32], [0.3, 0.1], [0.19, -0.26], [-0.19, -0.26], [-0.3, 0.1]]), { mat: LOFTY, at: [0, 0, 0.05], tint: '#f0557f' }); }); }
    for (let i = 0; i < 7; i++) { const a = i * 97, d = r.range(4, 13); k.add(cutout([[-0.5, 0], [0, -0.42], [0.6, 0], [0, 0.42]]), { mat: LOFTY, at: [sin(a) * d, r.range(2, 13), cos(a) * d], rot: [r.range(-80, 80), r.range(0, 360), 0], tint: '#ffd3e2' }); } // some are on their way down
    for (let i = 0; i < 8; i++) { const a = r.range(0, 360), d = r.range(3, 17); k.add(cutout([[-0.6, 0], [0, -0.5], [0.66, 0], [0, 0.5]]), { mat: PAINT, at: [sin(a) * d, 0.05, cos(a) * d], rot: [-90, r.range(0, 360), 0], tint: r.pick([pink, '#ffd9e6']) }); }
    climbable(k, 2.2, list, 0.4 * q);
  });
}

/** Outline with `n` lobes: blossoms, stars, splats. */
const rosette = (n: number, r0: number, r1: number, turn = 0): P2[] => Array.from({ length: n * 2 }, (_, i): P2 => { const a = (i / (n * 2)) * TAU + turn, q = i % 2 ? r1 : r0; return [Math.sin(a) * q, Math.cos(a) * q]; });

export function bamboo(k: TrackKit, at: V3, o: PropOpts & { stems?: number } = {}): void {
  const v = kind(o, 3), n = o.stems ?? [7, 5, 3][v];
  put(k, `bamboo${v}${n}`, at, o, (r) => {
    for (let i = 0; i < n; i++) {
      const a = i * 137.5 + r.range(-20, 20), d = i ? 1.5 + Math.sqrt(i) * 1.7 : 0, H = (i % 3 === 2 ? 0.72 : 1) * r.range(46, 60), tilt = r.range(3, 9), R = r.range(1.05, 1.5), N = 7, P = (t: number): V3 => [sin(a) * (d + tilt * t ** 3), H * t, cos(a) * (d + tilt * t ** 3)], c = r.pick(['#a5d355', '#86c052', '#cfe066', '#74b85c']);
      for (let j = 0; j < N; j++) { const w = R * (1 - j * 0.075); rod(k, P(j / N), P((j + 0.99) / N), w * 0.84, { mat: LOFTY, r2: w * 1.06, sides: 6, open: true, tint: j % 2 ? c : mix(c, '#fff3a0', 0.28) }); } // every joint has a lip
      for (let j = 3; j <= N; j++) { const p = P(j / N), b = i * 90 + j * 137.5, top = j === N; for (const s of top ? [0, 90, 180, 270] : [-34, 0, 34]) k.add(leaf(r.range(6.5, 8.5) * (s && !top ? 0.85 : 1), 2, { seg: 2, droop: 58, wide: 0.32 }), { mat: LOFTY, at: p, rot: aim(b + s, top ? 40 : 24 - Math.abs(s) * 0.4), tint: r.pick(['#6fb54c', '#8fca52', '#b2dc5c']) }); } // leaves in threes
      const f = P(0.5); hitCyl(k, R, H * 0.94, [(P(0)[0] + f[0]) / 2, 0, (P(0)[2] + f[2]) / 2], { mat: BARK, sides: 6 });
    }
    for (let i = 0; i < 3; i++) { const a = i * 120 + 40; k.cone(0.9, 4 + i * 1.2, { mat: PAINT, at: [sin(a) * 4.4, 0, cos(a) * 4.4], sides: 6, rot: [r.range(-8, 8), 0, r.range(-8, 8)], tint: '#c9a066' }); } // new shoots
  });
}

export function spookyTree(k: TrackKit, at: V3, o: PropOpts & { eyes?: boolean } = {}): void {
  const v = kind(o, 2), eyes = o.eyes ?? true;
  put(k, `spooky${v}${eyes}`, at, o, (r) => {
    const w = '#8d7391', q = v ? -1 : 1; trunk(k, r, [[0, 0, 0], [-1.6 * q, 7, 0], [1.2 * q, 14, 0], [3.4 * q, 22, 0], [1 * q, 30, 0], [4.6 * q, 38, 0], [9 * q, 40, 1]], 3, 0.14, w, { toes: 6, rows: 14 });
    const claw = (a: V3, b: V3, c: V3, R: number) => { branch(k, [a, b, c], R, R * 0.45, w); const d: V3 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]], l = Math.hypot(...d); for (const e of [-1, 0.15, 1]) k.tube([c, [c[0] + (d[0] / l) * 2.4 + e * 1.3, c[1] + 1.4 + Math.abs(e) * 0.5, c[2] + (d[2] / l) * 2.4 - e * 1.2], [c[0] + (d[0] / l) * 5 + e * 1.8, c[1] - 0.4 + e, c[2] + (d[2] / l) * 4.6 - e * 2.2]], (t) => R * 0.42 * (1 - t * 0.92), { mat: BARK, tint: w, sides: 4, step: 1.8 }); };
    claw([1 * q, 14, 0], [-5 * q, 19, 1.5], [-9 * q, 26, 2], 1.4); claw([2.6 * q, 18, 0], [9 * q, 20, -1], [13 * q, 26, -1.6], 1.35); claw([2.5 * q, 25, 0], [-2.5 * q, 30, -2], [-6 * q, 34, -3.4], 0.9); claw([1.4 * q, 29, 0], [5 * q, 32, 3], [9 * q, 35, 5], 0.8);
    if (eyes) k.group({ at: [-0.75 * q, 9, 2.05], scale: 1.3 }, () => { // a face the wood seems to have grown on purpose
      for (const s of [-1, 1]) { k.add(cutout([[-0.95, -0.35], [-0.2, -0.8], [0.8, -0.35], [1, 0.85], [-0.4, 0.45]].map(([x, y]): P2 => [x * s, y])), { mat: PAINT, at: [s * 1.15, 1.6, 0.2], rot: [0, s * 18, 0], tint: INKY }); k.add(bead(0.3, 0.15, 7), { mat: GLOW, at: [s * 1.1, 1.55, 0.35], tint: '#ffd23f' }); k.add(bead(0.1, 0.06, 5), { mat: PAINT, at: [s * 1.1, 1.55, 0.5], scale: [1, 2.5, 1], tint: INKY }); }
      k.add(cutout([[-1.7, 0.4], [-1.15, -0.2], [-0.8, 0.12], [-0.4, -0.55], [0, -0.1], [0.45, -0.6], [0.8, 0.05], [1.2, -0.25], [1.7, 0.45], [0.9, 0.2], [0.35, 0.55], [-0.1, 0.2], [-0.6, 0.6], [-1, 0.22]]), { mat: PAINT, at: [0, -1, 0.42], tint: INKY });
    });
    k.add(G.tube([[0, 0, 0], [-1.6 * q, 7, 0], [1.2 * q, 14, 0], [3.4 * q, 22, 0], [1.2 * q, 29, 0]], (t) => 2.7 - t * 1.3, { sides: 7, step: 3.6 }), { mat: BARK, only: 'collision' });
  });
}

/** Sawn wood: growth rings as discs, each a hair higher than the last. */
function rings(k: TrackKit, R: number, y: number, c: Hex = '#f2d3a0'): void { for (let i = 0; i < 4; i++) k.add(disc(R * (1 - i * 0.24), 12), { mat: PAINT, at: [i * 0.05 * R, y + i * 0.02, -i * 0.03 * R], tint: i % 2 ? mix(c, '#d99a5e', 0.55) : c }); }

export function stump(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = kind(o, 2);
  put(k, `stump${v}`, at, o, (r) => {
    trunk(k, r, [[0, 0, 0], [0, 3, 0], [0, 6.5, 0]], 4.2, 4, '#c08a62', { toes: 6, rows: 5, grip: 0.8 }); rings(k, 4.25, 6.55);
    k.add(cutout([[0, 0.12], [3.9, 0.35], [2.2, -0.1]]), { mat: PAINT, at: [0, 6.66, 0], rot: [-90, 35, 0], tint: '#a8703f' });
    if (v) { rod(k, [0.6, 6.5, -1], [0.2, 9.6, -1.6], 0.22, { mat: PLANT, tint: '#8fbf4e', sides: 5 }); for (const a of [40, 200, 300]) k.add(leaf(2.4, 1.5, { fold: 18, droop: 45 }), { mat: PLANT, at: [0.25, 9.3, -1.55], rot: aim(a, 28), tint: '#a5d654' }); } // not finished yet
    else toadstools(k, r, [[3.6, 0, 3.2, 1.5], [4.9, 0, 2, 1]]);
    hitCyl(k, 4.2, 6.6, [0, 0, 0], { mat: BARK, sides: 10, surf: { type: 'road', foot: 'wood' } });
  });
}

/** Little red ones with dots, [x, y, z, size]. */
function toadstools(k: TrackKit, r: Rng, list: [number, number, number, number][], cap: Hex = '#ee4437'): void {
  for (const [x, y, z, s] of list) k.group({ at: [x, y, z], scale: s, rot: [r.range(-7, 7), r.range(0, 360), r.range(-7, 7)] }, () => { k.cyl(0.26, 1.2, { mat: PAINT, r2: 0.2, sides: 6, open: true, tint: CREAM }); k.add(turned([[0.2, 0.95], [0.98, 0.98], [0.86, 1.4], [0.5, 1.72], [0, 1.85]], { sides: 9 }), { mat: GLOSS, tint: cap }); for (let i = 0; i < 4; i++) { const a = i * 90 + r.range(-20, 20), e = i ? 34 : 74; k.add(bead(i ? 0.17 : 0.2, 0.05, 6), { mat: PAINT, at: [sin(a) * cos(e) * 0.88, 0.98 + sin(e) * 0.86, cos(a) * cos(e) * 0.88], rot: aim(a, e), tint: '#fff8ea' }); } });
}

export function log(k: TrackKit, at: V3, o: PropOpts & { len?: number; r?: number; hollow?: boolean } = {}): void {
  const len = o.len ?? 26, R = o.r ?? 4.6, v = kind(o, 2), ri = R * 0.82, cy = o.hollow ? ri + 0.1 : R * 0.88;
  put(k, `log${v}${len}r${R}${o.hollow ? 'h' : ''}`, at, o, (r) => {
    const tint = '#c08d66', N = 12, tube = (q: number, inside: boolean): Shape => { const s = turned([[q, 0], [q, len * 0.33], [q, len * 0.66], [q, len]], { sides: N, warp: (a, y) => 1 + 0.035 * Math.sin(a * 3 + y * 0.2 + v) }); if (inside) { for (let i = 0; i < s.i.length; i += 3) { const t = s.i[i]; s.i[i] = s.i[i + 1]; s.i[i + 1] = t; } for (let i = 0; i < s.n.length; i++) s.n[i] *= -1; } return s; };
    k.group({ at: [0, cy, -len / 2], rot: [90, 0, 0] }, () => {
      k.add(tube(R, false), { mat: BARK, tint });
      if (o.hollow) { k.add(tube(ri, true), { mat: BARK, tint: '#e6b98c' }); for (const e of [0, 1]) for (let i = 0; i < N; i++) { const a = (i / N) * TAU, b = ((i + 1) / N) * TAU, y = e * len, q = (t: number, z: number): V3 => { const w = z * (1 + 0.035 * Math.sin(t * 3 + y * 0.2 + v)); return [Math.sin(t) * w, y, Math.cos(t) * w]; }; if (e) k.quad(q(a, R), q(b, R), q(b, ri), q(a, ri), { mat: PAINT, id: 0.3, tint: '#f2d3a0' }); else k.quad(q(b, R), q(a, R), q(a, ri), q(b, ri), { mat: PAINT, id: 0.3, tint: '#f2d3a0' }); } }
      else { rings(k, R * 1.03, len + 0.02); k.group({ rot: [180, 0, 0] }, () => rings(k, R * 1.03, 0.02)); }
    });
    { // to bump into: flanks straight down to the ground, or cats would run in under its round belly
      const c = 180 - Math.atan2(R, cy) / RAD, A = [0, 30, 60, 90, c, 180, 360 - c, 270, 300, 330], z = len / 2, out = (a: number): P2 => (cos(a) > -0.01 ? [sin(a) * R, cy + cos(a) * R] : a === 180 ? [0, 0] : [Math.sign(sin(a)) * R, 0]), S = G.shape(), I = G.shape(), at3 = ([x, y]: P2, q: number): V3 => [x, y, q];
      A.forEach((a, i) => { const b = A[(i + 1) % A.length], p = out(a), q = out(b); if (p[1] + q[1] > 0) G.quad(S, at3(p, z), at3(q, z), at3(q, -z), at3(p, -z)); for (const e of [1, -1]) { const u = e > 0 ? a : b, w = e > 0 ? b : a, m = (t: number): V3 => (o.hollow ? [sin(t) * ri, cy + cos(t) * ri, e * z] : [0, cy, e * z]); G.quad(S, m(u), m(w), at3(out(w), e * z), at3(out(u), e * z)); } });
      if (o.hollow) for (let i = 0; i < N; i++) { const m = (t: number, q: number): V3 => [sin(t * 30) * ri, cy + cos(t * 30) * ri, q]; G.quad(I, m(i + 1, z), m(i, z), m(i, -z), m(i + 1, -z)); }
      k.add(S, { mat: BARK, only: 'collision' }); if (o.hollow) k.add(I, { mat: BARK, only: 'collision', surf: { type: 'road', foot: 'wood' } });
    }
    const y = cy + R; k.group({ at: [R * 0.45, cy + R * 0.7, len * 0.16], rot: [0, 0, -38] }, () => { k.cyl(R * 0.26, R * 0.5, { mat: BARK, tint, sides: 7, r2: R * 0.22 }); k.add(disc(R * 0.21, 7), { mat: PAINT, at: [0, R * 0.51, 0], tint: '#f2d3a0' }); }); // where a branch was
    for (let i = 0; i < 5; i++) { const z = r.range(-0.42, 0.42) * len, a = r.range(-50, 50); k.add(leaf(R * 0.34, R * 0.6, { seg: 3, round: 1, wide: 0.5, droop: 12, base: 0.6 }), { mat: SHEET, at: [-cos(a * 0.4) * R * 0.99, cy + sin(a * 0.4) * R, z], rot: aim(-90 + r.range(-20, 20), 4), tint: r.pick(['#f0a552', '#ffd08a', '#e58a4a']) }); } // shelf fungus
    const moss: Blob[] = [0, 1, 2].map((i) => ({ p: [r.range(-0.3, 0.3) * R, y - 0.42 * R, (i - 1) * len * 0.27], r: R * r.range(0.46, 0.62), sy: 0.92 })); clumps(k, r, moss, { mat: HEDGE, seg: 9, lump: 0.14, crinkle: 0.05, tint: '#e8f5c0' });
  });
}

// --------------------------------------------------------------------------------------------------- flowers

/** Flower heads are built lying on their backs; this turns them to look toward `yaw`, `up` degrees above the horizon. */
const facing = (k: TrackKit, at: V3, yaw: number, up: number, fn: () => void, scale = 1): void => k.group({ at, rot: [90 - up, yaw, 0], scale }, fn);
/** What was built looking at +Z looks up instead: the middle of a flower head. */
const UP: V3 = [-90, 0, 0];

interface Petals extends LeafOpts { y?: number; r0?: number; lift?: number; spin?: number; tints: Hex[]; mat?: string }
function petals(k: TrackKit, r: Rng, n: number, l: number, w: number, o: Petals): void {
  for (let i = 0; i < n; i++) { const a = (o.spin ?? 0) + ((i + r.range(-0.12, 0.12)) / n) * 360, q = o.r0 ?? 0.3; k.add(leaf(l * r.range(0.92, 1.06), w, o), { mat: o.mat ?? PLANT, at: [sin(a) * q, (o.y ?? 0) + (i % 2) * 0.03, cos(a) * q], rot: aim(a, (o.lift ?? 0) + r.range(-4, 4)), tint: o.tints[i % o.tints.length] }); }
}

/** Stem with a natural bow toward `yaw`; answers where it ends. */
function stem(k: TrackKit, from: V3, yaw: number, h: number, bow: number, rad: number, tint: Hex, mat = PLANT, sides = 4): V3 {
  const to: V3 = [from[0] + sin(yaw) * bow, from[1] + h, from[2] + cos(yaw) * bow]; k.tube([from, [from[0] - sin(yaw) * bow * 0.3, from[1] + h * 0.5, from[2] - cos(yaw) * bow * 0.3], to], (t) => rad * (1 - t * 0.35), { mat, tint, sides, step: h / 3.5 }); return to;
}
/** Blades and leaves fanning out of one spot. */
function blades(k: TrackKit, r: Rng, at: V3, n: number, h: number, w: number, tints: Hex[], o: LeafOpts & { up?: number; spread?: number; mat?: string } = {}): void {
  const a0 = r.range(0, 360); for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 360 + r.range(-20, 20), q = r.range(0, o.spread ?? 0.4); k.add(leaf(h * r.range(0.7, 1.1), w * r.range(0.8, 1.2), { seg: 3, base: 0.7, wide: 0.3, round: 0, ...o, droop: (o.droop ?? 50) * r.range(0.6, 1.3) }), { mat: o.mat ?? PLANT, at: [at[0] + sin(a) * q, at[1], at[2] + cos(a) * q], rot: aim(a, (o.up ?? 74) + r.range(-10, 10)), tint: r.pick(tints) }); }
}
const LAWN: Hex[] = ['#7cb845', '#96cc4f', '#63a24a', '#b2d957'];

export function daisy(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? '#fffaf0';
  put(k, `daisy${v}${c}`, at, o, (r) => {
    const flower = (x: number, z: number, h: number, yaw: number, up: number, s: number): void => facing(k, stem(k, [x, 0, z], yaw, h, h * 0.14, 0.17, '#6fae45'), yaw, up, () => {
      petals(k, r, 11, 1.75, 0.95, { seg: 3, round: 1, wide: 0.64, droop: 26, r0: 0.42, lift: 10, tints: [c, mix(c, '#ffcfe0', 0.35)] }); k.add(bead(0.76, 0.62, 10, { rows: 2 }), { mat: PLANT, at: [0, 0.17, 0], rot: UP, tint: '#ffc21f' }); k.add(turned([[0.12, -0.75], [0.6, -0.24], [0.95, 0.03]], { sides: 10, warp: (a) => 1 - 0.2 * Math.cos(a * 5) }), { mat: PLANT, tint: '#7cb845' });
    }, s);
    flower(0, 0, [5, 4.2, 5.8][v], [15, -20, 5][v], [38, 55, 26][v], 1.1); if (v !== 1) flower(1, -0.4, 3.1, 75, 50, 0.75); blades(k, r, [0, 0, 0], 4, 2.2, 0.9, ['#7cb845', '#63a24a'], { up: 40, wide: 0.55, round: 0.5, droop: 40 });
  });
}

/** Petals grown together into one shell round the head's axis, so that no light gets in between them: `L` = its section, [radius, height] from the stalk up. At the rim they part: `dip` deep (0..1), `blunt` 1 = pointed .. 4 = round. */
function cup(k: TrackKit, n: number, L: P2[], o: { spin?: number; tints: Hex[]; mat?: string; dip: number; blunt?: number; puff?: number; ruffle?: number; cols?: number }): void {
  for (let i = 0; i < n; i++) k.add(patch(o.cols ?? 4, L.length, (u, v) => { const e = Math.abs(2 * u - 1), t = v * (1 - o.dip * e ** (o.blunt ?? 1.5)), [q, y] = along(L, t), a = ((o.spin ?? 0) * RAD) + ((i + u - 0.5) / n) * TAU, w = (o.ruffle ?? 0) * v ** 3 * Math.sin(u * 14 + i * 2), R = q * (1 + (o.puff ?? 0.08) * (1 - e * e)) + w; return [Math.sin(a) * R, y + w, Math.cos(a) * R]; }), { mat: o.mat ?? PLANT, tint: o.tints[i % o.tints.length] });
}

export function tulip(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 4), c = o.color ?? (['#ff4f46', '#ffb224', '#ff7fae', '#a866e0'] as const)[v];
  put(k, `tulip${v}${c}`, at, o, (r) => {
    const yaw = [10, -30, 40, -10][v], p = stem(k, [0, 0, 0], yaw, 4.6 + v * 0.35, 0.5, 0.24, '#79b84a'), open = [0.05, 0.3, 0.12, 0.2][v], egg: P2[] = [[0.12, 0], [1.15, 0.35], [1.66, 1.25], [1.6, 2.2], [1.22 + open, 3.1], [0.92 + open * 2.2, 3.8]];
    facing(k, p, yaw, 78, () => { cup(k, 3, egg.slice(3).map(([a, b]): P2 => [a * 0.9, b * 0.97]), { spin: 60, tints: [dusk(c, 0.2)], dip: 0.24, puff: 0 }); cup(k, 3, egg, { tints: [c, sunny(c, 0.16), mix(c, '#ffffff', 0.14)], dip: 0.36 }); });
    for (const [a, l, up, t] of [[95, 6, 82, '#8cc45c'], [-80, 4.8, 76, '#6fae55']] as const) k.add(leaf(l, 2.1, { seg: 4, fold: 26, droop: 52, wide: 0.38 }), { mat: PLANT, rot: aim(yaw + a + r.range(-10, 10), up), tint: t });
  });
}

export function poppy(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? '#ff4a2e';
  put(k, `poppy${v}${c}`, at, o, (r) => {
    const yaw = [20, -25, 5][v], p = stem(k, [0, 0, 0], yaw, [6.2, 5, 7][v], 1, 0.13, '#8ab55a');
    facing(k, p, yaw, [44, 62, 30][v], () => { // a bowl of crumpled silk, never quite ironed
      cup(k, 4, [[0.1, 0], [1.2, 0.2], [2.1, 0.85], [2.6, 2]], { spin: r.range(0, 90), tints: [c, dusk(c, 0.14), sunny(c, 0.14), dusk(c, 0.07)], dip: 0.2, blunt: 3, puff: 0.1, ruffle: 0.1, cols: 5 });
      k.add(turned([[1.12, 0.22], [0.62, 0.34], [0, 0.4]], { sides: 9, warp: (a) => 1 + 0.18 * Math.cos(a * 4) }), { mat: PLANT, tint: '#4a2a55' }); k.add(turned([[0.36, 0.3], [0.5, 0.72], [0.62, 0.95], [0, 1.1]], { sides: 7 }), { mat: PLANT, tint: '#b6d070' }); for (let i = 0; i < 7; i++) k.add(bead(0.16, 0.14, 5), { mat: PLANT, at: [sin(i * 51.4) * 0.92, 0.66 + (i % 2) * 0.14, cos(i * 51.4) * 0.92], rot: UP, tint: '#33253f' });
    });
    const q = stem(k, [0.3, 0, -0.2], yaw + 150, 4, 0.7, 0.1, '#8ab55a'); k.tube([q, [q[0] + 0.25, q[1] + 0.45, q[2]], [q[0] + 0.62, q[1] - 0.1, q[2]]], 0.08, { mat: PLANT, sides: 4, step: 0.4, tint: '#8ab55a' }); k.ball(0.42, { mat: PLANT, at: [q[0] + 0.68, q[1] - 0.45, q[2]], scale: [1, 1.45, 1], seg: 6, tint: '#7ea552' }); // a bud still nodding
    blades(k, r, [0, 0, 0], 4, 2.6, 1, ['#7ea552', '#94b95f'], { up: 48, jag: 0.5, seg: 5, wide: 0.45, droop: 40 });
  });
}

type Mood = 'happy' | 'smug' | 'sleep' | 'wow' | 'grumpy';
/** A face for things that should not have one. About 2.4 wide, drawn on z = 0 looking at +Z, or on a dome of radius `dome`. */
function face(k: TrackKit, at: V3, rot: V3, s: number, mood: Mood, o: { mat?: string; dome?: number; ink?: Hex; cheek?: Hex | null; eye?: number } = {}): void {
  const mat = o.mat ?? PAINT, ink = o.ink ?? INKY, R = o.dome, E = o.eye ?? 1; const on = (x: number, y: number, lift: number, shape: Shape, tint: Hex, sc: number | V3 = 1): TrackKit => { if (!R) return k.add(shape, { mat, at: [x, y, lift], scale: sc, tint }); const a = x / R, b = y / R, q = R + lift; return k.add(shape, { mat, at: [q * Math.sin(a) * Math.cos(b), q * Math.sin(b), q * Math.cos(a) * Math.cos(b) - R], rot: [-b / RAD, a / RAD, 0], scale: sc, tint }); };
  k.group({ at, rot, scale: s }, () => {
    for (const q of [-1, 1]) {
      if (mood === 'sleep') on(q * 0.62, 0.32, 0.05, stroke(0.28 * E, 200, 340, 0.17), ink);
      else { const w = mood === 'wow' ? 1.25 : 1; on(q * 0.62, 0.3, 0.02, bead(0.29 * E * w, 0.09, 9), ink, [0.86, 1.15, 1]); on(q * 0.62 + 0.09 * E, 0.3 + 0.13 * E * w, 0.1, bead(0.1 * E * w, 0.03, 6), '#ffffff'); }
      if (mood === 'smug') on(q * 0.62, 0.36, 0.13, stroke(0.52 * E, 90 - 48 * q - 10, 90 + 48 * q * 0.2 - 10, 0.15), ink, [1, 0.5, 1]);
      if (mood === 'grumpy') on(q * 0.62, 0.62, 0.13, cutout([[-0.36, -0.06 * q - 0.05], [0.36, 0.14 * q - 0.05], [0.34, 0.14 * q + 0.08], [-0.38, -0.06 * q + 0.08]].map(([x, y]): P2 => [x, y])), ink);
      if (o.cheek !== null) on(q * 1.02, -0.12, 0.02, bead(0.23, 0.03, 8), o.cheek ?? '#ff8f7a', [1.15, 0.8, 1]);
    }
    if (mood === 'wow') on(0, -0.36, 0.03, bead(0.2, 0.05, 8), ink, [0.8, 1.15, 1]); else if (mood === 'grumpy') on(0, -0.5, 0.05, stroke(0.34, 150, 30, 0.16), ink); else for (const q of [-1, 1]) on(q * 0.2, -0.12, 0.05, stroke(0.23, q > 0 ? 190 : 350, q > 0 ? 345 : 195, 0.16), ink); // the mouth of a cat, wherever there is a mouth
  });
}

export function sunflower(k: TrackKit, at: V3, o: PropOpts & { mood?: Mood } = {}): void {
  const v = kind(o, 3), mood = o.mood ?? (['smug', 'happy', 'sleep'] as const)[v];
  put(k, `sunflower${v}${mood}`, at, o, (r) => {
    const h = [18, 15.5, 20][v], bow = [1.4, -1, 1.8][v], tip: V3 = [bow * 0.4, h, 1.2]; k.tube([[0, -0.2, 0], [bow, h * 0.35, 0], [bow * 0.7, h * 0.75, -0.7], tip], (t) => 0.58 - t * 0.2, { mat: LOFTY, tint: '#7cb648', sides: 6, step: 3.2 });
    for (let i = 0; i < 4; i++) { const y = h * (0.16 + i * 0.15), x = bow * [0.45, 0.8, 0.95, 0.85][i]; k.add(leaf(6.6 - i * 0.7, 5.4 - i * 0.6, { seg: 5, fold: 14, droop: 56, wide: 0.3, round: 0.4 }), { mat: LOFTY, at: [x, y, -0.1], rot: aim((i % 2 ? -1 : 1) * (76 - i * 6), 46), tint: i % 2 ? '#6aac4a' : '#8ac750' }); } // held out like hands
    k.group({ at: tip, rot: [mood === 'sleep' ? 24 : -4, 8, [-8, 7, 12][v]], scale: 1.3 }, () => {
      k.group({ rot: [90, 0, 0] }, () => { petals(k, r, 15, 3, 1.5, { mat: LOFTY, seg: 3, fold: 12, wide: 0.45, droop: 14, r0: 2, y: 0.1, lift: 4, tints: ['#f59a1c', '#ffab1f'] }); petals(k, r, 14, 2.5, 1.4, { mat: LOFTY, seg: 3, fold: 12, wide: 0.45, droop: -10, r0: 1.9, y: 0.35, lift: 14, spin: 12, tints: ['#ffd035', '#ffc526', '#ffdb52'] }); });
      k.add(bead(2.5, 0.75, 16, { rows: 2 }), { mat: LOFTY, at: [0, 0, 0.3], tint: '#7a4326' }); k.add(bead(2.02, 0.78, 14, { rows: 2 }), { mat: LOFTY, at: [0, 0, 0.55], tint: '#b9722f' }); face(k, [0, -0.05, 1.22], [0, 0, 0], 1.25, mood, { mat: LOFTY, dome: 3.4, cheek: '#ff8a5c' });
      k.group({ rot: [-90, 0, 0] }, () => { k.cyl(2, 0.7, { mat: LOFTY, r2: 0.7, sides: 9, tint: '#6aa845' }); petals(k, r, 7, 2, 1.2, { mat: LOFTY, seg: 2, r0: 1.4, lift: -4, droop: 20, tints: ['#83bd4c', '#5f9f45'] }); });
    });
    hitCyl(k, 0.6, h, [bow * 0.6, 0, 0], { sides: 5 });
  });
}

export function lavender(k: TrackKit, at: V3, o: PropOpts & { len?: number; color?: Hex } = {}): void {
  const v = kind(o, 2), len = o.len ?? 12, c = o.color ?? '#9a6be0';
  put(k, `lavender${v}${len}${c}`, at, o, (r) => {
    const n = Math.max(1, Math.round(len / 3.4)); // cushions of silver leaves, each a pincushion of purple
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * len + r.range(-0.2, 0.2), z = r.range(-0.2, 0.2); blades(k, r, [x, 0, z], 9, 2.8, 0.95, ['#a9d09a', '#c6e2a8', '#8fbf8c'], { up: 56, spread: 0.7, droop: 46 });
      for (let j = 0; j < 7; j++) {
        const a = j * 137.5 + i * 50, e = 86 - Math.sqrt((j + 0.4) / 7) * 42 + r.range(-4, 4), h = r.range(3.1, 4.1), d: V3 = [sin(a) * cos(e), sin(e), cos(a) * cos(e)], t = r.pick([c, mix(c, '#d9a6ff', 0.45), deep(c, 0.14)]); const p: V3 = [x + d[0] * h, d[1] * h, z + d[2] * h];
        k.add(leaf(h, 0.16, { seg: 1, base: 1, tip: 0.7 }), { mat: PLANT, at: [x, 0, z], rot: aim(a, e), tint: '#8fae78' }); for (const q of [0, 90]) k.add(leaf(2.7, 1.1, { seg: 6, jag: 0.32, base: 0.55, wide: 0.36, round: 0.5 }), { mat: PLANT, at: p, rot: aim(a, e, q), tint: q ? t : sunny(t, 0.12) });
      }
    }
    hitBox(k, len, 1.6, 2, [0, 0, 0], { surf: { type: 'soft', foot: 'leaves' } });
  });
}

/** One rose: outer petals laid open, inner ones still holding on to each other. */
function rose(k: TrackKit, r: Rng, at: V3, a: number, up: number, s: number, c: Hex, mat: string): void {
  facing(k, at, a, up, () => { petals(k, r, 5, 1.15, 1.35, { mat, seg: 3, round: 1, wide: 0.6, droop: 14, r0: 0.25, lift: 22, base: 0.5, tints: [deep(c, 0.14), deep(c, 0.06)] }); petals(k, r, 4, 0.95, 1.15, { mat, seg: 2, round: 1, wide: 0.6, droop: -18, r0: 0.12, lift: 46, y: 0.12, base: 0.5, spin: 30, tints: [c, sunny(c, 0.08)] }); k.add(turned([[0.42, 0.2], [0.46, 0.85], [0.2, 1.02], [0.26, 0.8]], { sides: 6, warp: (q) => 1 + 0.16 * Math.sin(q * 2) }), { mat, tint: sunny(c, 0.24) }); }, s);
}

/** Foliage at bush size: smaller pattern, more loose leaves. */
function shrub(k: TrackKit, r: Rng, list: Blob[], n: number, o: { seg?: number; size?: number } = {}): void {
  const y0 = Math.min(...list.map((b) => b.p[1])), y1 = Math.max(...list.map((b) => b.p[1])); for (const b of list) b.tint ??= mix('#c3dcc0', '#fffbe0', Math.min(1, Math.max(0, (b.p[1] - y0) / (y1 - y0 + 0.01) + r.range(-0.12, 0.12))));
  clumps(k, r, list, { mat: HEDGE, seg: o.seg ?? 10 }); sprigs(k, r, list, n, o.size ?? 1.7, ['#86c04a', '#a6d654', '#6aa84a', '#c0e262'], { low: 0.1 });
}

export function roseBush(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 2), c = o.color ?? (v ? '#ff9db8' : '#f0385a');
  put(k, `rosebush${v}${c}`, at, o, (r) => {
    const list: Blob[] = [{ p: [0, 3.6, 0], r: 3.5 }, { p: [2.6, 2.6, 0.8], r: 2.5 }, { p: [-2.6, 2.7, 0.6], r: 2.6 }, { p: [0.4, 2.4, 2.3], r: 2.3 }, { p: [0.2, 2.6, -2.3], r: 2.5 }, { p: [-0.9, 5.6, 0], r: 2 }];
    shrub(k, r, list, 9);
    const spots: [number, number, number][] = [[20, 12, 1], [-28, 38, 1.15], [62, 30, 0.95], [-70, 14, 1], [8, 66, 1.1], [130, 24, 1], [-140, 34, 1.1], [180, 10, 0.95], [100, 58, 0.9]]; for (const [a, e, q] of spots) rose(k, r, skin(list, [0, 2.2, 0], a, e), a, e, q * 1.4, r.pick([c, mix(c, '#ffffff', 0.15), deep(c, 0.08)]), LOFTY);
    hitCyl(k, 3.6, 5, [0, 0, 0], { mat: HEDGE, r2: 2.6 }); roost(k, list, 0, 0, { sides: 9, rows: 3, soften: 0.7 });
  });
}

// ------------------------------------------------------------------------------------------------ low green

export function grassTuft(k: TrackKit, at: V3, o: PropOpts & { h?: number; color?: Hex } = {}): void {
  const v = kind(o, 4), h = o.h ?? 3, c = o.color ?? '#8cc44c'; put(k, `tuft${v}${h}${c}`, at, o, (r) => blades(k, r, [0, 0, 0], 11 + v, h * 1.15, h * 0.17, [c, sunny(c, 0.3), deep(c, 0.18)], { spread: h * 0.17, up: 76, droop: 46 }));
}

export function tallGrass(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; h?: number; color?: Hex } = {}): void {
  const v = kind(o, 3), w = o.w ?? 12, d = o.d ?? 6, h = o.h ?? 6, c = o.color ?? '#9bc850';
  put(k, `tall${v}${w}x${d}x${h}${c}`, at, o, (r) => {
    const n = Math.min(110, Math.round(w * d * 0.9)); // high enough to lose a cat in
    for (let i = 0; i < n; i++) { const a = r.range(0, 360), q = Math.sqrt(r.next()), x = sin(a) * q * w * 0.5, z = cos(a) * q * d * 0.5, H = h * r.range(0.65, 1.1) * (1.08 - q * 0.35); k.add(leaf(H, 0.62, { seg: 3, base: 0.8, wide: 0.25, round: 0, droop: r.range(18, 60) }), { mat: PLANT, at: [x, 0, z], rot: aim(a + r.range(-70, 70), r.range(74, 88)), tint: r.pick([c, sunny(c, 0.35), deep(c, 0.2), mix(c, '#e9c25a', 0.4)]) }); }
    for (let i = 0; i < n * 0.16; i++) { const x = r.range(-0.4, 0.4) * w, z = r.range(-0.36, 0.36) * d, a = r.range(0, 360), H = h * r.range(0.95, 1.15); k.add(leaf(H, 0.18, { seg: 1, base: 1, tip: 0.7 }), { mat: PLANT, at: [x, 0, z], rot: aim(a, 85), tint: '#c9b45a' }); k.add(leaf(2, 0.7, { seg: 6, jag: 0.45, base: 0.4, droop: 34 }), { mat: PLANT, at: [x + sin(a) * H * 0.087, H * 0.99, z + cos(a) * H * 0.087], rot: aim(a, 74), tint: '#e3b95a' }); } // gone to seed
  });
}

/** Feathered leaf: a rib with `n` pairs of leaflets, along +Z, bending down by `droop` degrees. */
function frond(l: number, w: number, n: number, droop: number, o: { wide?: number; lift?: number; sweep?: number } = {}): Shape {
  const s = G.shape(), P = (t: number): V3 => { const q = 12; let y = 0, z = 0; for (let i = 0; i < q; i++) { const a = droop * RAD * ((i + 0.5) / q) * t; y -= (Math.sin(a) * l * t) / q; z += (Math.cos(a) * l * t) / q; } return [0, y, z]; }, up = Math.sin((o.lift ?? 12) * RAD), sw = o.sweep ?? 0.45;
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (0.86 * i) / n, a = droop * RAD * t, p = P(t), q = P(t + 0.8 / n), W = w * 0.5 * Math.sin(Math.PI * Math.min(1, t ** (o.wide ?? 0.7) * 0.93 + 0.07)) ** 0.8, nx = -up; const ny = Math.cos(a), nz = Math.sin(a);
    for (const e of [-1, 1]) { const tip: V3 = [e * W, p[1] + (q[1] - p[1]) * (1 + sw * 1.6) + W * up, p[2] + (q[2] - p[2]) * (1 + sw * 1.6)], b = s.p.length / 3; for (const c of [p, tip, q]) G.vert(s, ...c, nx * e, ny, nz, c[0], c[2]); s.i.push(...(e > 0 ? [b, b + 2, b + 1] : [b, b + 1, b + 2])); }
  }
  const e = P(1), m1 = P(0.86), b = s.p.length / 3; for (const [x, c] of [[-w * 0.05, P(0)], [w * 0.05, P(0)], [w * 0.04, P(0.5)], [-w * 0.04, P(0.5)], [w * 0.05, m1], [-w * 0.05, m1], [0, e]] as [number, V3][]) G.vert(s, x, c[1] + 0.02, c[2], 0, 1, 0, x, c[2]); s.i.push(b, b + 3, b + 2, b, b + 2, b + 1, b + 3, b + 5, b + 4, b + 3, b + 4, b + 2, b + 5, b + 6, b + 4); return s;
}

export function fern(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? '#6fb04a';
  put(k, `fern${v}${c}`, at, o, (r) => {
    const n = 8 + v; for (let i = 0; i < n; i++) { const a = i * (360 / n) + r.range(-12, 12), young = i % 3 === 2; k.add(frond(young ? 5.4 : r.range(6.6, 8), young ? 2.6 : 3.5, 11, young ? 60 : r.range(84, 108)), { mat: PLANT, at: [sin(a) * 0.35, 0.1, cos(a) * 0.35], rot: aim(a, young ? 82 : r.range(60, 70)), tint: young ? sunny(c, 0.4) : r.pick([c, deep(c, 0.16), sunny(c, 0.16)]) }); }
    for (const [a, h] of [[80, 4.4], [-100, 3.2]].slice(0, 1 + (v % 2))) { const P: V3[] = [[0, 0, 0], [sin(a) * 0.5, h * 0.6, cos(a) * 0.5]]; for (let j = 0; j <= 8; j++) { const t = j / 8, e = -30 + t * 470, q = 0.95 * (1 - t * 0.78); P.push([sin(a) * (0.75 + 0.95 - cos(e) * q), h + sin(e) * q, cos(a) * (0.75 + 0.95 - cos(e) * q)]); } k.tube(P, (t) => 0.27 * (1 - t * 0.5), { mat: PLANT, sides: 4, step: 0.62, tint: '#b9d85e' }); } // still a question mark
  });
}

const HEART: P2[] = [[0, 0], [0.42, 0.36], [0.66, 0.78], [0.42, 1.12], [0, 0.92], [-0.42, 1.12], [-0.66, 0.78], [-0.42, 0.36]];

export function clover(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = kind(o, 3);
  put(k, `clover${v}`, at, o, (r) => {
    for (let i = 0; i < 5; i++) { // every leaf turns its face outward, and one of them is lucky
      const lucky = i === 0, a = lucky ? 10 : [0, 72, 150, 222, 292][i] + r.range(-8, 8), d = lucky ? 0.5 : 1.9, h = lucky ? 2.7 : r.range(1.3, 1.8), p: V3 = [sin(a) * d, h, cos(a) * d], n = lucky && v !== 1 ? 4 : 3, s = lucky ? 1.8 : r.range(1.4, 1.6), c = lucky ? '#a4dc4c' : r.pick(['#5fb04c', '#78c052', '#4fa04e']);
      k.add(leaf(h * 1.02, 0.22, { seg: 1, base: 1, tip: 0.8 }), { mat: PLANT, at: [p[0] * 0.55, 0, p[2] * 0.55], rot: aim(a, 90 - Math.atan2(d * 0.45, h) / RAD), tint: '#8cc45c' });
      k.group({ at: p, rot: [lucky ? 58 : r.range(50, 60), a, 0], scale: s }, () => { for (let j = 0; j < n; j++) k.group({ rot: [0, ((j + 0.5) / n) * 360 + (n > 3 ? 0 : 60), 0] }, () => { for (const e of [1, -1]) k.add(cutout(([[0, 0.04], [0.36, 0.2], [0.72, 0.62], [0.72, 1.02], [0.44, 1.26], [0.14, 1.16], [0, 0.88]] as P2[]).map(([x, y]): P2 => [x * e * (n > 3 ? 0.86 : 1.05), y])), { mat: PLANT, rot: [-82, 0, e * 9], tint: e > 0 ? c : mix(c, '#ffffff', 0.12) }); k.add(cutout([[0, 0.4], [0.42, 0.62], [0.46, 0.78], [0, 0.56], [-0.46, 0.78], [-0.42, 0.62]]), { mat: PLANT, at: [0, 0.14, 0], rot: [-82, 0, 0], tint: mix(c, '#f4ffcc', 0.6) }); }); });
    }
    for (const [a, d, h] of [[95, 2.5, 3], [230, 2.1, 2.5]].slice(0, 1 + (v % 2))) { const p: V3 = [sin(a) * d, h, cos(a) * d]; k.add(leaf(h, 0.16, { seg: 1, base: 1, tip: 0.8 }), { mat: PLANT, at: [p[0], 0, p[2]], rot: aim(0, 90), tint: '#8cc45c' }); k.group({ at: p, scale: 1.25 }, () => { petals(k, r, 9, 0.5, 0.4, { seg: 1, base: 1, lift: -12, y: 0.16, r0: 0.4, tints: ['#fff0f5', '#ffe3ee'] }); for (const [y, s, spin, tint] of [[0, 1, 0, '#ffd3e4'], [0.32, 0.92, 22, '#ffa9cb'], [0.62, 0.66, 0, '#ff8cba']] as const) k.add(turned([[0.35, 0], [0.62, 0.14], [0.6, 0.34], [0.3, 0.5], [0, 0.54]], { sides: 8, warp: (a) => 1 + 0.12 * Math.cos(a * 4) }), { mat: PLANT, at: [0, y, 0], rot: spin, scale: [s, 1, s], tint }); }); }
  });
}

// ----------------------------------------------------------------------------------------------- mushrooms

/** Cap of radius R whose rim sits at height y, with paler gills underneath; dots are [angle, place between rim 0 and top 1, size]. */
function cap(k: TrackKit, y: number, R: number, H: number, tint: Hex, o: { mat?: string; dots?: [number, number, number][]; under?: Hex; sides?: number } = {}): void {
  const n = o.sides ?? 14, prof: P2[] = [[R * 0.8, y - H * 0.02], [R, y + H * 0.1], [R * 0.95, y + H * 0.36], [R * 0.7, y + H * 0.76], [R * 0.36, y + H * 0.96], [0, y + H]]; k.add(turned(prof, { sides: n }), { mat: o.mat ?? GLOSS, tint }); k.add(turned([[R * 0.2, y - H * 0.1], [R * 0.82, y - H * 0.02]], { sides: n }), { mat: PAINT, tint: o.under ?? '#ffe9c4' });
  if (!o.dots) return; const S = G.shape(), foot = y + H * 0.1, w = TAU / n; // dots are pressed on: every point slides along a ray from the middle of the cap to its faceted skin
  const press = (p: V3, lift: number): V3 => { const q = Math.hypot(p[0], p[2]), h = p[1] - foot, a = Math.atan2(p[0], p[2]), f = Math.cos(w / 2) / Math.cos((((a % w) + w) % w) - w / 2); let s = 1; for (let i = 1; i < prof.length; i++) { const ax = prof[i - 1][0] * f, ay = prof[i - 1][1] - foot, bx = prof[i][0] * f - ax, by = prof[i][1] - foot - ay, D = q * by - h * bx, u = (ax * h - ay * q) / D; if (u >= -1e-6 && u <= 1 + 1e-6 && (ax * by - ay * bx) / D > 0) s = (ax * by - ay * bx) / D; } s += lift / Math.hypot(q, h); return [p[0] * s, foot + h * s, p[2] * s]; };
  for (const [a, t, q] of o.dots) {
    const x = 1 + Math.min(0.999, t) * 4, i = Math.floor(x), f = x - i, [r0, y0] = prof[i], [r1, y1] = prof[i + 1], up = Math.atan2(r0 - r1, y1 - y0) / RAD, rr = r0 + (r1 - r0) * f, c: V3 = [sin(a) * rr, y0 + (y1 - y0) * f, cos(a) * rr], N: V3 = [sin(a) * cos(up), sin(up), cos(a) * cos(up)], first = S.p.length / 3;
    G.vert(S, ...press(c, R * 0.055), ...N, 0, 0); for (let j = 0; j <= 8; j++) { const X = sin(j * 45) * q * R, Y = cos(j * 45) * q * R; G.vert(S, ...press([c[0] + cos(a) * X - sin(a) * sin(up) * Y, c[1] + cos(up) * Y, c[2] - sin(a) * X - cos(a) * sin(up) * Y], R * 0.012), ...N, X, Y); if (j) S.i.push(first, first + j + 1, first + j); }
  }
  k.add(S, { mat: PAINT, tint: '#fff6e0' });
}

export function mushroom(k: TrackKit, at: V3, o: PropOpts & { kind?: 'red' | 'brown' | 'bounce'; power?: number; color?: Hex } = {}): void {
  const what = o.kind ?? 'red', v = kind(o, 3), power = o.power ?? 30, c = o.color ?? { red: '#ee3f33', brown: '#c9803f', bounce: '#ff5d8f' }[what];
  put(k, `shroom-${what}${v}${c}${what === 'bounce' ? power : ''}`, at, o, (r) => {
    const stalk = (h: number, r0: number, r1: number, lean: number, tint: Hex = CREAM, sides = 9): void => { k.add(turned([[r0 * 1.12, 0], [r0 * 1.2, h * 0.14], [r0 * 0.9, h * 0.45], [r1, h]], { sides, bend: (y) => [lean * (y / h) ** 1.6, 0] }), { mat: PAINT, tint, grad: 0.15 }); };
    if (what === 'red') {
      const one = (x: number, z: number, h: number, R: number, lean: number, yaw: number, n: number, dots: number): void => k.group({ at: [x, 0, z], rot: yaw }, () => { stalk(h, R * 0.32, R * 0.22, lean, CREAM, n > 10 ? 9 : 6); k.group({ at: [lean, 0, 0], rot: [0, 0, -lean * 7] }, () => { k.add(turned([[R * 0.44, h * 0.6], [R * 0.48, h * 0.64], [R * 0.24, h * 0.76]], { sides: n > 10 ? 9 : 6, warp: (a) => 1 + 0.1 * Math.cos(a * 3) }), { mat: SHEET, tint: '#fffaf0' }); cap(k, h, R, R * 0.95, c, { sides: n, dots: ([[8, 0.6, 0.21], [-46, 0.22, 0.17], [52, 0.26, 0.16], [120, 0.5, 0.19], [200, 0.3, 0.18], [262, 0.62, 0.16], [-84, 0.34, 0.13], [160, 0.9, 0.12]] as [number, number, number][]).slice(0, dots) }); }); });
      one(-0.6, -0.3, [4.6, 5.8, 4][v], [2.7, 2.5, 3][v], [0.5, -0.4, 0][v], 0, 14, 8); one(2.5, 0.9, 2.5, 1.45, 0.4, 20, 9, 5); if (v !== 1) one(-2.6, 1.7, 1.4, 0.85, -0.2, -30, 7, 4); blades(k, r, [1.1, 0, 1.75], 7, 2.1, 0.42, LAWN, { spread: 0.3 }); blades(k, r, [-2.2, 0, -1.1], 5, 1.7, 0.38, LAWN, { spread: 0.25 });
      hitCyl(k, 0.7, [4.6, 5.8, 4][v], [-0.6, 0, -0.3], { sides: 6, surf: SMOOTH }); lid(k, [[2.4, 0.9], [1.5, 1.8], [0, 2.2]], -0.5, [-0.6 + [0.5, -0.4, 0][v], [4.6, 5.8, 4][v], -0.3], { type: 'road', foot: 'cloth' });
    } else if (what === 'brown') {
      const list: [number, number, number, number][] = [[0, 0, 4.4, 1.35], [1.5, 0.5, 3.5, 1.15], [-1.5, 0.3, 3.7, 1.2], [0.5, 1.5, 2.6, 1], [-0.9, 1.5, 2.1, 0.85], [0.7, -1.4, 3.2, 1.05], [2.3, 1.5, 1.5, 0.75], [-1.2, -1.3, 2.7, 0.95]].slice(0, 7 - v) as [number, number, number, number][];
      for (const [x, z, h, R] of list) k.group({ at: [x * 0.62, 0.35, z * 0.62], rot: [z * 9, 0, -x * 9] }, () => { k.tube([[0, 0, 0], [0.12, h * 0.5, 0], [0, h, 0]], 0.22, { mat: PAINT, sides: 4, step: h / 2, tint: '#ffe6bd' }); k.add(turned([[R * 0.3, h - 0.1], [R, h - 0.02], [R * 0.72, h + R * 0.5], [R * 0.3, h + R * 0.86], [0, h + R * 0.98]], { sides: 8 }), { mat: GLOSS, tint: r.pick([c, sunny(c, 0.22), deep(c, 0.1)]) }); k.add(turned([[R * 0.745, h + R * 0.485], [R * 0.32, h + R * 0.9]], { sides: 8 }), { mat: GLOSS, tint: sunny(c, 0.42) }); });
      k.add(mound(r, 4.8, 0.9, 4.4, { sides: 10, rows: 3 }), { mat: HEDGE, tint: '#e6f2c0' }); hitCyl(k, 1.8, 4.9 - v * 0.3, [0, 0, 0], { r2: 1.3, surf: { type: 'soft', foot: 'leaves' } });
    } else {
      const R = 4.2, h = [3.4, 2.6, 4.6][v]; stalk(h + 0.2, 2, 1.7, 0, '#fff3d6', 12); cap(k, h, R, 2.4, c, { sides: 18, under: '#ffc3c9', dots: [[0, 0.98, 0.2], [24, 0.5, 0.14], [98, 0.52, 0.18], [170, 0.5, 0.13], [238, 0.54, 0.18], [305, 0.48, 0.15], [62, 0.2, 0.12], [136, 0.18, 0.14], [205, 0.2, 0.12], [272, 0.17, 0.14], [340, 0.2, 0.13]] });
      face(k, [0, h * 0.46, 2.02], [-15, 0, 0], 1.05, v === 1 ? 'sleep' : 'happy', { dome: 2.1 }); blades(k, r, [-1.95, 0, 1.3], 6, 2, 0.44, LAWN, { spread: 0.3 }); blades(k, r, [2.2, 0, 0.6], 5, 1.6, 0.4, LAWN, { spread: 0.25 });
      hitCyl(k, 1.8, h, [0, 0, 0], { surf: SMOOTH }); lid(k, [[R * 0.94, h + 0.8], [R * 0.6, h + 1.75], [0, h + 2.2]], h - 0.9, [0, 0, 0], { type: 'bounce', power, foot: 'cloth' });
    }
  });
}

// ------------------------------------------------------------------------------------------- stones and sand

const STONES: Hex[] = ['#ffe3cf', '#ddd2f4', '#fff0cf', '#d6ebea', '#ffd3ca'];
type Top = 'moss' | 'snow' | 'none';
/** Moss or snow that has settled on a stone in round cushions; `roof` tells how high the stone is there. */
function dress(k: TrackKit, r: Rng, w: number, d: number, top: Top, roof: (x: number, z: number) => number): void {
  if (top === 'none') return; const big = w > 9, n = big ? 7 : 5, a0 = r.range(0, 360), snow = top === 'snow', list: Blob[] = [{ p: [0, roof(0, 0) - w * 0.04, 0], r: w * 0.33, sy: 0.4, tint: snow ? '#ffffff' : '#fbfcd8' }];
  for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 360 + r.range(-14, 14), q = r.range(0.25, 0.32), x = sin(a) * q * w, z = cos(a) * q * d, R = w * (big ? r.range(0.16, 0.21) : r.range(0.2, 0.25)); list.push({ p: [x, roof(x, z) - R * 0.02, z], r: R, sy: 0.62, tint: snow ? '#f6f9ff' : r.pick(['#e6f0c8', '#f4f8d4', '#d8e8c0']) }); }
  clumps(k, r, list, { mat: snow ? SNOW : HEDGE, seg: big ? 10 : 8 });
}
/** Smooth stone, w x h x d, with its feet on the ground. */
function pebble(k: TrackKit, r: Rng, w: number, h: number, d: number, o: Partial<Prim> & { sides?: number }): void {
  const f = lumps(r, 0.14), lean = r.range(-0.12, 0.12), s = turned([[0.5, 0], [0.92, 0.17], [1, 0.42], [0.88, 0.74], [0.52, 0.95], [0, 1]], { sides: o.sides ?? 11, warp: (a, y) => f(Math.sin(a), y, Math.cos(a)), bend: (y) => [lean * y, 0] }); for (let i = 0; i < s.uv.length; i += 2) { s.uv[i] *= w / 2; s.uv[i + 1] *= h; } k.add(s, { mat: ROCK, ...o, at: [o.at?.[0] ?? 0, (o.at?.[1] ?? 0) - h * 0.05, o.at?.[2] ?? 0], uvAt: [r.range(0, 26), r.range(0, 26)], scale: [w / 2, h * 1.05, d / 2] });
}

export function rock(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; color?: Hex; top?: Top } = {}): void {
  const v = kind(o, 5), w = o.w ?? [6, 5, 6, 5.4, 6.5][v], h = o.h ?? w * [0.7, 0.92, 1.25, 0.62, 0.66][v], d = o.d ?? w * 0.86, c = o.color ?? STONES[v], top = o.top ?? (v % 2 ? 'moss' : 'none');
  put(k, `rock${v}${w.toFixed(2)}x${h.toFixed(2)}x${d.toFixed(2)}${c}${top}`, at, o, (r) => {
    if (v === 2) { let y = 0; for (const [i, s] of [1, 0.78, 0.56, 0.36].entries()) { const hh = h * [0.35, 0.29, 0.21, 0.15][i]; pebble(k, r, w * s, hh * 1.1, d * s, { at: [(i % 2 ? 0.05 : -0.04) * w, y - hh * 0.06, r.range(-0.04, 0.04) * w], rot: [0, r.range(0, 360), r.range(-4, 4)], tint: i ? STONES[(i * 2 + 1) % 5] : c, sides: 11 - i }); y += hh; hitCyl(k, w * s * 0.45, y, [0, 0, 0], { mat: ROCK, scale: [1, 1, d / w] }); } dress(k, r, w * 0.36, d * 0.36, top, () => h); } // somebody had all the time in the world
    else {
      pebble(k, r, w, h, d, { tint: c, sides: 12 }); dress(k, r, w, d, top, (x, z) => h * Math.max(0.3, 1 - 1.3 * Math.hypot(x / w, z / d) ** 2 * 1.5));
      for (const [a, s] of v === 4 ? [[70, 0.6], [-40, 0.36]] : [[40, 0.44], [75, 0.27]]) pebble(k, r, w * s, h * s * 0.9, d * s, { at: [sin(a) * w * 0.56, 0, cos(a) * d * 0.56], tint: mix(c, s > 0.4 ? '#ffffff' : '#c7a9d6', 0.3), sides: 8 });
      if (top === 'none') blades(k, r, [-w * 0.42, 0, d * 0.3], 6, w * 0.34, w * 0.075, LAWN, { spread: 0.3 }); if (top === 'moss' && v === 3) facing(k, [0, h + w * 0.06, d * 0.05], 15, 66, () => { petals(k, r, 5, 0.75, 0.75, { seg: 2, round: 1, wide: 0.62, lift: 12, r0: 0.1, tints: ['#ffffff', '#ffe3ee'] }); k.add(bead(0.24, 0.16, 6), { mat: PLANT, at: [0, 0.1, 0], rot: UP, tint: '#ffc21f' }); });
    }
    if (v !== 2) hitCyl(k, w * 0.46, h * 0.95, [0, 0, 0], { mat: ROCK, r2: w * 0.27, scale: [1, 1, d / w] });
  });
}

export function boulder(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; color?: Hex; top?: Top; mood?: Mood } = {}): void {
  const v = kind(o, 4), w = o.w ?? 17, h = o.h ?? w * [0.78, 1.05, 0.62, 0.86][v], d = o.d ?? w * 0.88, c = o.color ?? STONES[v], top = o.top ?? 'moss';
  put(k, `boulder${v}${w}x${h.toFixed(1)}x${d.toFixed(1)}${c}${top}${o.mood ?? ''}`, at, o, (r) => {
    const b = hewn(r, w, h, d, { cuts: 15, rough: 0.1 }), brow = d * 0.4; if (o.mood) b.P.push({ n: [0, 0.14, 1], d: brow }); k.add(hull(b.P, b.cy), { mat: ROCK, tint: c, grad: 0.15 }); k.add(flanked(b, top === 'none' ? 0 : h * 0.06), { mat: ROCK, only: 'collision' });
    dress(k, r, w, d, top, (x, z) => b.P.reduce((y, p) => (p.n[1] > 0.04 ? Math.min(y, b.cy + (p.d - p.n[0] * x - p.n[2] * z) / p.n[1]) : y), h)); if (o.mood) { const s = Math.min(w * 0.19, h * 0.27), y = b.cy + h * 0.06, z = brow - h * 0.06 * 0.14; face(k, [0, y, z], [-8, 0, 0], s, o.mood, { eye: 1.15 }); k.add(bead(0.36, 0.34, 8, { rows: 2 }), { mat: ROCK, at: [0, y + s * 0.12, z], scale: s, tint: mix(c, '#ff9f8a', 0.4) }); } // an old one, under all that hair
    for (const [a, s] of [[38, 0.28], [-55, 0.2], [170, 0.24]]) pebble(k, r, w * s, w * s * 0.72, w * s * 0.9, { tint: r.pick(STONES), sides: 9, at: [sin(a) * w * 0.5, 0, cos(a) * d * 0.52] });
    if (top === 'moss') { blades(k, r, [sin(60) * w * 0.44, 0, cos(60) * d * 0.46], 7, w * 0.17, w * 0.035, LAWN, { spread: 0.8 }); blades(k, r, [w * 0.05, h * 0.95, 0], 5, w * 0.12, w * 0.03, LAWN, { spread: 0.6 }); }
  });
}

export function steppingStone(k: TrackKit, at: V3, o: PropOpts & { r?: number; h?: number; color?: Hex } = {}): void {
  const v = kind(o, 4), R = o.r ?? 3.6, h = o.h ?? 0.7, c = o.color ?? STONES[v];
  put(k, `step${v}${R}x${h}${c}`, at, o, (r) => {
    const n = 8, P: Plane[] = [{ n: [0, -1, 0], d: 0 }, { n: [0, 1, 0], d: h }]; for (let i = 0; i < n; i++) { const a = (i / n) * 360 + r.range(-12, 12), q = R * r.range(0.86, 1) * (Math.abs(sin(a)) * 0.12 + 0.94); P.push({ n: [sin(a), 0.12, cos(a)], d: q }, { n: [sin(a) * 0.7, 0.7, cos(a) * 0.7], d: (q + h * 0.72) * 0.7 }); }
    k.add(hull(P), { mat: ROCK, tint: c, solid: true }); const paw: [number, number, number, number][] = [[0, -0.12, 0.3, 0.24], [-0.33, 0.2, 0.12, 0.15], [-0.12, 0.38, 0.12, 0.16], [0.12, 0.38, 0.12, 0.16], [0.33, 0.2, 0.12, 0.15]]; // somebody walked here before it was dry
    k.group({ at: [0, h + 0.02, 0], rot: [-90, [20, -35, 80, 160][v], 0], scale: R * 0.85 }, () => { for (const [x, y, a, b] of paw) k.add(bead(1, 0.001, 9), { mat: PAINT, at: [x, y, 0], scale: [a, b, 1], tint: mix(c, '#6a4a78', 0.5) }); });
  });
}

export function cliff(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; top?: 'grass' | 'snow' | 'sand' | 'none'; color?: Hex } = {}): void {
  const v = kind(o, 3), w = o.w ?? 40, h = o.h ?? 30, d = o.d ?? 18, top = o.top ?? 'grass', c = o.color ?? '#f0cfae';
  put(k, `cliff${v}${w}x${h}x${d}${top}${c}`, at, o, (r) => {
    const n = Math.max(2, Math.round(w / 8)), wide = Array.from({ length: n }, () => r.range(0.7, 1.35)), sum = wide.reduce((a, b) => a + b), hues: Hex[] = [c, mix(c, '#e8a98a', 0.3), mix(c, '#ffffff', 0.3), mix(c, '#c9a4c9', 0.25)]; let x0 = -w / 2; // columns of split rock, each broken somewhere else
    const slab = (x: number, z: number, W: number, H: number, D: number): void => { const b = block(r, W, H, D, { lean: 0.12, chip: 0.24 }); k.add(hull(b.P, b.cy), { mat: ROCK, at: [x, -0.2, z], rot: r.range(-6, 6), uvAt: [r.range(0, 26), r.range(0, 26)], tint: r.pick(hues), grad: 0.2 }); }; for (const [a, e, q] of [[-0.3, 1, 0.42], [0.16, 1, 0.26], [0.1, -1, 0.36]]) slab(a * w, e * (d / 2 - 1.4), w * 0.2, h * q, 5);
    for (let i = 0; i < n; i++) { const W = (wide[i] / sum) * w, x = x0 + W / 2, cuts = Math.max(1, Math.round(h / 13) + (i % 3 === 1 ? 1 : 0)), off = r.range(-0.25, 0.25); x0 += W; let y = -0.2; for (let j = 0; j < cuts; j++) { const last = j === cuts - 1, y1 = last ? h : ((j + 1 + off) / cuts) * h, hh = y1 - y, D = d - (j / Math.max(1, cuts - 1)) * 2.2 + r.range(-0.5, 0.5), b = block(r, W * r.range(1.08, 1.22), hh + (last ? 0 : 0.7), D, { lean: 0.08, chip: 0.2 }); k.add(hull(b.P, b.cy), { mat: ROCK, at: [x + r.range(-0.3, 0.3), y, r.range(-0.2, 0.2)], rot: r.range(-4, 4), uvAt: [r.range(0, 26), r.range(0, 26)], tint: r.pick(hues), grad: j ? 0 : 0.2 }); y = y1; } }
    for (let i = 0; i < 4; i++) { const s = r.range(3.5, 5.5), a = [-0.42, 0.3, 0.52, -0.1][i]; pebble(k, r, s, s * 0.7, s * 0.9, { at: [a * w, 0, (i === 3 ? -1 : 1) * d * 0.5], tint: mix(c, '#ffffff', 0.2), sides: 9 }); }
    if (top !== 'none') { // a thick quilt with its hem hanging over the edge
      const mat = { grass: TURF, snow: SNOW, sand: SAND }[top], q = block(r, w + 2, 1.8, d + 2.6, { lean: 0, chip: 0.05 }); k.add(hull(q.P, q.cy), { mat, at: [0, h - 0.7, 0] }); const hem: Hex[] = { grass: ['#8cc152', '#a4d25a', '#74ad48'], snow: ['#ffffff', '#eef4ff'], sand: ['#f3d391', '#f8dfa8'] }[top];
      const run = (len: number, p: (t: number) => V3, a: number): void => { const n = Math.round(len / 3); for (let i = 0; i < n; i++) k.add(leaf(i % 2 ? r.range(2.9, 4.2) : r.range(2, 2.6), (len / n) * 1.22, { seg: 4, wide: 0.6, base: 0.98, round: 1, droop: 8 }), { mat: SHEET, at: p((i + 0.5) / n).map((q, j) => (j === 1 ? q : q * (i % 2 ? 1 : 1.004))) as V3, rot: aim(a, -84), tint: hem[i % hem.length] }); };
      run(w + 1, (t) => [(t - 0.5) * (w + 1), h + 0.55, d / 2 + 1.36], 0); run(d + 1, (t) => [w / 2 + 1.06, h + 0.55, (t - 0.5) * (d + 1)], 90); run(d + 1, (t) => [-w / 2 - 1.06, h + 0.55, (t - 0.5) * (d + 1)], -90); run(w + 1, (t) => [(t - 0.5) * (w + 1), h + 0.55, -d / 2 - 1.36], 180); if (top === 'grass') for (let i = 0; i < 4; i++) blades(k, r, [r.range(-0.45, 0.45) * w, h + 1, r.range(-0.4, 0.4) * d], 6, 2.4, 0.4, LAWN);
    }
    hitBox(k, w, h - 0.2, d, [0, 0, 0], { mat: ROCK }); hitBox(k, w + 1.4, 1.2, d + 2, [0, h - 0.15, 0], { mat: top === 'grass' ? TURF : top === 'snow' ? SNOW : top === 'sand' ? SAND : ROCK });
  });
}

// ------------------------------------------------------------------------------------- garden, pond and desert

export function bush(k: TrackKit, at: V3, o: PropOpts & { bloom?: Hex; berries?: Hex; leaf?: Hex } = {}): void {
  const v = kind(o, 3);
  put(k, `bush${v}${o.bloom ?? ''}b${o.berries ?? ''}l${o.leaf ?? ''}`, at, o, (r) => {
    const list: Blob[] = [{ p: [0, 3, 0], r: 4 }, { p: [2.9, 2.3, 0.5], r: 2.9 }, { p: [-2.9, 2.1, 0.7], r: 2.8 }, { p: [0.7, 1.9, 2.1], r: 2.7 }, { p: [-0.9, 2.1, -2.2], r: 2.8 }, { p: [[1.4, -1.3, 0][v], 5.2, 0], r: 2.5 }]; if (v === 2) list.push({ p: [4.7, 1.5, -0.6], r: 2 });
    if (o.leaf) foliage(k, r, list, o.leaf, { seg: 10, sprigs: 11, size: 1.9, low: 0.1 }); else shrub(k, r, list, 12, { size: 1.9 });
    if (v === 1) { striped(k, [[-1, 5, -0.6], [-1.8, 7.6, -0.9], [-1.2, 9.8, -0.7], [0.4, 10.4, -0.4], [1.2, 9.2, -0.2]], (t) => 0.62 * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.86) / 0.14) ** 2)), 7, ['#f7a24a', '#d2702c'], { mat: PAINT }); } // hide and seek, and not very good at it
    if (v === 2) { const p = skin(list, [0, 2, 0], 24, 14); hollow(k, [p[0], p[1], p[2] - 0.05], 24, 1); }
    for (let i = 0, n = o.berries ? 11 : o.bloom ? 16 : 0; i < n; i++) { const a = i * 137.5 + r.range(-12, 12), e = 8 + ((i + 0.5) / n) ** 1.4 * 70, p = skin(list, [0, 2, 0], a, e); if (o.berries) for (const [x, y] of [[0, 0], [0.46, -0.34], [-0.4, -0.42]]) k.ball(0.4, { mat: LOFTY, at: [p[0] + cos(a) * x, p[1] + y, p[2] - sin(a) * x], seg: 4, tint: x ? o.berries : sunny(o.berries, 0.2) }); else facing(k, p, a, e * 0.7 + 10, () => { petals(k, r, 5, 0.95, 0.9, { mat: LOFTY, seg: 2, round: 1, wide: 0.6, lift: 14, r0: 0.1, tints: [o.bloom!, mix(o.bloom!, '#ffffff', 0.2)] }); k.add(bead(0.26, 0.16, 5), { mat: LOFTY, at: [0, 0.12, 0], rot: UP, tint: '#ffcf33' }); }); }
    hitCyl(k, 3.9, 5, [0, 0, 0], { mat: HEDGE, r2: 2.8 }); roost(k, list, 0, 0, { sides: 10, rows: 3, soften: 0.8 });
  });
}

export function hedge(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; bloom?: Hex } = {}): void {
  const v = kind(o, 3), w = o.w ?? 20, h = o.h ?? 8, d = o.d ?? 5, n = Math.max(1, Math.round(w / (h * 0.9)));
  put(k, `hedge${v}${w}x${h}x${d}${o.bloom ?? ''}`, at, o, (r) => { // one cushion per plant, all clipped to the same height: hedges put end to end make one hedge
    const L = w / n, half: P2[] = [[0.42, 0], [0.52, 0.24], [0.52, 0.72], [0.45, 0.93], [0.3, 1]], P = [...half, ...half.map(([z, y]): P2 => [-z, y]).reverse()], ring = [...P, P[0]], hues: Hex[] = ['#f4fae0', '#e2f2d0', '#fdfbdc'];
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * L; k.add(patch(4, P.length - 1, (u, q) => { const [z, y] = along(P, q), e = Math.abs(2 * u - 1) ** 3; return [x + (u - 0.5) * L, y * h * (1 - 0.035 * e), z * d * (1 - 0.12 * e)]; }, L, h * 2 + d), { mat: HEDGE, tint: hues[(i + v) % 3] }); }
    for (const e of [1, -1]) k.add(patch(ring.length - 1, 2, (u, q) => { const [z, y] = along(ring, e > 0 ? 1 - u : u), t = 1 - q; return [e * (w / 2 + 0.05 * d * (1 - t * t)), h * (0.5 + (y * 0.965 - 0.5) * t), z * d * 0.88 * t]; }, h * 2 + d, d / 2), { mat: HEDGE, tint: hues[0] });
    for (let i = 0; i < n * 4; i++) { const z = r.pick([-0.42, 0.42]), x = r.range(-0.48, 0.48) * w, t = r.pick(['#86c04a', '#a6d654', '#c0e262'] as Hex[]); for (const s of [-1, 0, 1]) k.add(leaf(s ? 1.4 : 1.8, 1.05, { seg: 2, droop: 30, round: 0.4 }), { mat: LOFTY, at: [x, h * 0.95, z * d], rot: aim((z > 0 ? 0 : 180) + s * 52, 55), tint: t }); }
    if (o.bloom) for (let i = 0; i < n * 5; i++) { const s = i % 2 ? 1 : -1, y = r.range(0.2, 0.9); facing(k, [((i + r.range(0.2, 0.8)) / (n * 5) - 0.5) * w, y * h, s * d * (0.525 - 0.3 * Math.max(0, y - 0.72))], s > 0 ? 0 : 180, 14, () => { petals(k, r, 5, 0.95, 0.95, { mat: LOFTY, seg: 2, round: 1, wide: 0.6, lift: 14, r0: 0.1, tints: [o.bloom!, mix(o.bloom!, '#ffffff', 0.25)] }); k.add(bead(0.28, 0.18, 5), { mat: LOFTY, at: [0, 0.14, 0], rot: UP, tint: '#ffcf33' }); }, h * 0.13); }
    const x0 = (Math.floor(n / 2) - (n - 1) / 2) * L; if (v === 1) { face(k, [x0, h * 0.6, d * 0.52], [0, 0, 0], h * 0.26, 'sleep', { ink: '#2c5a3a' }); k.add(cutout([[-0.5, 0.25], [0.5, 0.25], [0, -0.35]]), { mat: PAINT, at: [x0, h * 0.545, d * 0.53], scale: h * 0.1, tint: '#ff8fa8' }); for (const s of [-1, 1]) k.add(turned([[h * 0.15, 0], [h * 0.1, h * 0.13], [0, h * 0.3]], { sides: 5 }), { mat: HEDGE, at: [x0 + s * L * 0.27, h * 0.95, d * 0.3], rot: [4, s * 40, s * -12], tint: hues[2] }); } // the gardener has a sense of humour
    if (v === 2) hollow(k, [x0 - L * 0.1, h * 0.26, d * 0.52], 0, h * 0.13);
    hitBox(k, w, h, d, [0, 0, 0], { mat: HEDGE });
  });
}

export function topiaryCat(k: TrackKit, at: V3, o: PropOpts & { pot?: boolean } = {}): void {
  const v = kind(o, 2), pot = o.pot ?? true;
  put(k, `topiary${v}${pot}`, at, o, (r) => {
    const y = pot ? 3.6 : 0; if (pot) { k.box(9, 3.4, 9, { mat: PAINT, round: 0.4, tint: '#d9714a', solid: true }); k.box(9.8, 0.9, 9.8, { mat: PAINT, at: [0, 3, 0], round: 0.25, tint: '#e88a5c' }); for (const a of [0, 180]) k.group({ rot: a }, () => { k.add(cutout(HEART), { mat: PAINT, at: [0, 0.6, 4.53], scale: 1.7, tint: '#ffd9a8' }); }); }
    const skin = { mat: HEDGE, tint: '#f2f8d8' as Hex }; // sitting up straight, for once
    k.add(turned(spline([[0, y - 0.4], [4, y - 0.1], [4.5, y + 2], [3.7, y + 5], [2.5, y + 7.6], [1.6, y + 9]], 1), { sides: 13, warp: (a, q) => 1 + 0.06 * Math.sin(a * 3 + q), bend: (q) => [0, 0.09 * (q - y)] }), { ...skin, grad: 0.25 });
    k.ball(3.3, { ...skin, at: [0, y + 10.6, 1.1], scale: [1.12, 0.92, 1], seg: 11 }); for (const q of [-1, 1]) { k.add(turned([[1.35, 0], [0.9, 1.4], [0, 2.9]], { sides: 5 }), { ...skin, at: [q * 2, y + 12.4, 0.8], rot: [4, q * 40, q * -16] }); k.ball(1.5, { ...skin, at: [q * 1.6, y + 0.8, 4], scale: [0.9, 0.75, 1.3], seg: 8 }); k.ball(2.3, { ...skin, at: [q * 3.3, y + 1.7, 0.4], scale: [0.7, 1, 1.15], seg: 9 }); }
    k.ball(1.25, { ...skin, at: [0, y + 9.7, 4], scale: [1.3, 0.75, 0.8], seg: 8, tint: '#ffffff' }); k.add(cutout([[-0.5, 0.25], [0.5, 0.25], [0, -0.35]]), { mat: PAINT, at: [0, y + 10.35, 4.75], tint: '#ff8fa8' }); for (const q of [-1, 1]) k.add(stroke(0.8, 205, 335, 0.4), { mat: PAINT, at: [q * 1.4, y + 11.5, 4.05], rot: [-12, q * 22, 0], tint: '#2f5a3c' });
    k.tube([[-1.4, y + 0.9, -2.2], [0.6, y + 0.85, -4.3], [3.2, y + 0.9, -4.3], [5.2, y + 1, -2.4], [5.6, y + 1.2, 1.4], [4.4, y + 1.6, 3.6]], (t) => 1.05 - t * 0.25, { ...skin, sides: 7, step: 1.7 }); k.ball(0.95, { ...skin, at: [4.4, y + 1.65, 3.7], seg: 7 });
    k.tube([[0.8, y + 13.4, 0.8], [1.1, y + 15.2, 0.6], [1.8, y + 16.4, 0.4]], 0.12, { mat: LOFTY, sides: 4, step: 1.2, tint: '#8a6a4a' }); for (const [t, a] of [[14.3, 40], [15.1, 200], [15.8, 60], [16.4, 120], [16.5, 10]]) k.add(leaf(1.5, 0.8, { seg: 2, droop: 25 }), { mat: LOFTY, at: [0.8 + (t - 13.4) * 0.3, y + t, 0.6], rot: aim(a, 35), tint: '#b4e05c' }); // the one twig they missed
    for (let i = 0; i < 26; i++) { const a = r.range(0, 360), q = r.range(0.3, 7), R = 4.5 - q * 0.36; k.add(leaf(1.1, 0.7, { seg: 2, droop: 25 }), { mat: LOFTY, at: [sin(a) * R, y + q, cos(a) * R + q * 0.09], rot: aim(a + r.range(-40, 40), r.range(0, 50)), tint: r.pick(['#79b346', '#9acb52', '#b4d95c']) }); }
    hitCyl(k, 4, 5.6, [0, y, 0], { mat: HEDGE, r2: 2.6 }); hitCyl(k, 2.6, 9, [0, y, 0], { mat: HEDGE, r2: 1.8 }); k.ball(3.2, { mat: HEDGE, at: [0, y + 10.6, 1.1], seg: 8, only: 'collision' });
  });
}

export function cactus(k: TrackKit, at: V3, o: PropOpts & { kind?: 'tall' | 'barrel' | 'pear'; bloom?: Hex } = {}): void {
  const what = o.kind ?? 'tall', v = kind(o, 2), bloom = o.bloom ?? '#ff6fa3';
  put(k, `cactus-${what}${v}${bloom}`, at, o, (r) => {
    const c: Hex = '#5fae62', tints = [c, mix(c, '#c9e07a', 0.22)]; const spikes = (n: number, P: (a: number, t: number) => { p: V3; a: number; up: number }): void => { for (let i = 0; i < n; i++) { const { p, a, up } = P(i * 137.5, (i + 0.5) / n); for (const q of [-28, 28]) k.add(leaf(0.75, 0.13, { seg: 1, base: 1 }), { mat: SHEET, at: p, rot: aim(a + q, up + r.range(-15, 25)), tint: '#fff6d8' }); } };
    const flower = (p: V3, a: number, up: number, s: number): void => facing(k, p, a, up, () => { petals(k, r, 7, 1.3, 0.8, { mat: SHEET, seg: 2, lift: 20, wide: 0.6, tints: [bloom, mix(bloom, '#ffffff', 0.3)] }); petals(k, r, 5, 0.9, 0.6, { mat: SHEET, seg: 2, lift: 52, y: 0.1, tints: [sunny(bloom, 0.3)] }); k.add(bead(0.35, 0.3, 6), { mat: PAINT, at: [0, 0.2, 0], rot: UP, tint: '#ffd23f' }); }, s);
    if (what === 'tall') {
      const H = [17, 13][v], body = (R: number, h: number, n: number): P2[] => [[R * 0.8, -0.2], [R * 0.98, h * 0.12], [R, h * 0.5], [R * 0.96, h - R * 0.9], [R * 0.72, h - R * 0.3], [0, h]].slice(0, n) as P2[]; panels(k, body(2.1, H, 6), 9, { mat: PAINT, bulge: 0.16, tints });
      const arm = (y: number, q: number, L: number, h: number): void => { k.tube([[q * 1.6, y, 0], [q * (L - 0.5), y + 0.2, 0], [q * L, y + 1.3, 0]], 1.05, { mat: PAINT, sides: 8, step: 0.9, tint: c }); k.group({ at: [q * L, y + 1, 0] }, () => { panels(k, body(1.2, h, 6), 7, { mat: PAINT, bulge: 0.16, tints }); }); hitCyl(k, 1.2, h, [q * L, y + 1, 0]); }; arm(H * 0.36, v ? -1 : 1, 4.4, H * 0.42); arm(H * 0.52, v ? 1 : -1, 4, H * 0.26);
      flower([0.3, H - 0.1, 0.2], 20, 75, 1.2); flower([(v ? -1 : 1) * 4.4, H * 0.78 + 0.9, 0.2], -30, 70, 0.9); spikes(44, (a, t) => ({ p: [sin(a) * 2.3, 0.8 + t * (H - 2.6), cos(a) * 2.3], a, up: 0 })); hitCyl(k, 2.2, H, [0, 0, 0], { r2: 1.6 });
    } else if (what === 'barrel') {
      panels(k, [[1.5, -0.1], [3, 0.9], [3.5, 2.6], [3, 4.4], [1.6, 5.5], [0, 5.6]], 12, { mat: PAINT, bulge: 0.16, tints }); for (let i = 0; i < 7; i++) flower([sin(i * 51) * 1.35, 5.6, cos(i * 51) * 1.35], i * 51, 58, 0.72); spikes(48, (a, t) => { const e = -20 + t * 85; return { p: [sin(a) * cos(e) * 3.8, 2.7 + sin(e) * 2.9, cos(a) * cos(e) * 3.8], a, up: e }; }); hitCyl(k, 3.3, 5.2, [0, 0, 0], { r2: 2.2 });
    } else {
      const pad = (p: V3, w: number, h: number, yaw: number, roll: number, depth: number): void => k.group({ at: p, rot: [r.range(-8, 8), yaw, roll] }, () => { // ears growing out of ears
        k.add(turned([[0.3, 0], [w * 0.36, h * 0.2], [w * 0.5, h * 0.55], [w * 0.4, h * 0.86], [0, h]], { sides: 10 }), { mat: PAINT, scale: [1, 1, 0.34], tint: depth % 2 ? tints[1] : c }); for (const [x, y] of [[0, 0.3], [0.2, 0.5], [-0.22, 0.52], [0.02, 0.72]]) for (const s of [-1, 1]) for (const q of [-25, 25]) k.add(leaf(0.6, 0.12, { seg: 1, base: 1 }), { mat: SHEET, at: [x * w, y * h, s * w * 0.15], rot: aim((s > 0 ? 0 : 180) + q, 25), tint: '#fff6d8' });
        if (depth < 2) for (const [q, s] of [[-1, 0.82], [1, 0.72]] as const) if (depth === 0 || q === (v ? 1 : -1)) pad([q * w * 0.27, h * 0.84, 0], w * s, h * s, q * 14, q * -34, depth + 1); if (depth) for (const x of [-0.28, 0, 0.28]) if (depth === 2 || x) k.ball(0.42, { mat: GLOSS, at: [x * w, h * (0.98 - Math.abs(x) * 0.7), 0], scale: [0.8, 1.3, 0.8], seg: 5, tint: r.pick([bloom, '#ff8f3f']) });
      }); pad([0, -0.2, 0], 5, 5.6, 8, 0, 0); hitBox(k, 4.8, 7.6, 1.8, [0, 0, 0], { rot: 8 });
    }
  });
}

export function reeds(k: TrackKit, at: V3, o: PropOpts & { h?: number } = {}): void {
  const v = kind(o, 3), h = o.h ?? 12;
  put(k, `reeds${v}${h}`, at, o, (r) => {
    blades(k, r, [0, -0.3, 0], 13, h * 0.95, 0.75, ['#8dbb4c', '#6ea54a', '#a9cc5a', '#5a9450'], { up: 82, droop: 34, spread: 1.6, seg: 4, wide: 0.3 });
    for (let i = 0; i < 4 + v; i++) { const a = i * 137.5, d = Math.sqrt(i) * 0.75, H = h * r.range(0.72, 1), lean = r.range(2, 9), P = (t: number): V3 => [sin(a) * (d + sin(lean) * H * t), H * t - 0.3, cos(a) * (d + sin(lean) * H * t)]; k.add(G.tube([P(0), P(1)], 0.1, { sides: 4, straight: true, step: 99 }), { mat: PLANT, tint: '#a9b85a' }); k.group({ at: P(0.84), rot: [90 - (90 - lean), a, 0] }, () => { k.add(turned([[0.12, 0], [0.42, 0.15], [0.44, 1.9], [0.12, 2.1], [0, 3]], { sides: 7 }), { mat: PLANT, tint: r.pick(['#8a5230', '#9c6238']) }); }); }
  });
}

export function lilyPad(k: TrackKit, at: V3, o: PropOpts & { r?: number; flower?: boolean; color?: Hex } = {}): void {
  const v = kind(o, 3), R = o.r ?? 4, fl = o.flower ?? v !== 1, c = o.color ?? '#ff86b4';
  put(k, `lily${v}${R}${fl}${c}`, at, o, (r) => {
    const n = 9, green: Hex = ['#6cbc4c', '#8fce52', '#58ac58'][v] as Hex, pale = (t: number): Hex => mix(c, '#fffaf4', t), notch = 15; k.group({ scale: R / 4, rot: [38, -52, 60][v] }, () => { // a tray with a rolled rim: this one carries
      for (let i = 0; i < n; i++) k.add(patch(2, 2, (u, t) => { const a = (notch + ((i + 1 - u) / n) * (360 - notch * 2)) * RAD, q = 3.95 * t; return [Math.sin(a) * q, 0.17 + 0.09 * (1 - (2 * u - 1) ** 2) * t, Math.cos(a) * q]; }, 2.8, 4), { mat: PAINT, tint: i % 2 ? green : mix(sunny(green, 0.3), '#ffffff', 0.08) }); // the light divides on every rib
      const rim: V3[] = [[0, 0.3, 0.9]]; for (let i = 0; i <= 14; i++) { const a = notch + (i / 14) * (360 - notch * 2); rim.push([sin(a) * 4, 0.34 + 0.12 * Math.sin(i * 1.7 + v), cos(a) * 4]); } k.tube(rim, 0.27, { mat: PAINT, sides: 5, step: 1.75, closed: true, tint: mix(green, '#fff3a8', 0.45) });
      for (const [a, d, s] of [[105, 2.6, 0.42], [128, 2.1, 0.24], [-60, 2.9, 0.3]]) k.add(bead(s, s * 0.75, 8, { rows: 2 }), { mat: GLOSS, at: [sin(a) * d, 0.22, cos(a) * d], rot: UP, tint: '#c9f1ff' }); // last night's rain
    });
    k.group({ at: fl ? [-R * 0.24, 0.24, -R * 0.14] : [R * 0.5, 0, -R * 0.95], scale: R / 4 }, () => {
      if (fl) { cup(k, 8, [[0.3, 0], [1.5, 0.35], [2.5, 1.2]], { mat: SHEET, tints: [c, pale(0.2)], dip: 0.5, blunt: 1.3, cols: 2 }); cup(k, 7, [[0.3, 0.1], [1.1, 0.8], [1.65, 2]], { mat: SHEET, spin: 20, tints: [pale(0.4), pale(0.54)], dip: 0.42, blunt: 1.3, cols: 2 }); cup(k, 5, [[0.2, 0.1], [0.66, 1.1], [0.8, 2.3]], { mat: SHEET, spin: 5, tints: [pale(0.72), pale(0.84)], dip: 0.34, blunt: 1.3, cols: 2 }); k.add(turned([[0.5, 0.1], [0.5, 1.2], [0, 1.45]], { sides: 7 }), { mat: PAINT, tint: '#ffc62e' }); }
      else if (o.flower === undefined) { rod(k, [0, -0.2, 0], [0.2, 1.6, 0], 0.2, { mat: PAINT, sides: 5, open: true, tint: '#7cb845' }); k.group({ at: [0.18, 1.4, 0], rot: [0, r.range(0, 90), -6] }, () => cup(k, 4, [[0.3, 0], [0.78, 0.6], [0.62, 1.5], [0, 2.3]], { mat: PAINT, tints: [c, pale(0.3)], dip: 0, cols: 2, puff: 0.12 })); } // tomorrow
    });
    hitCyl(k, R * 0.94, 0.3, [0, 0, 0], { mat: LITTER, sides: 10, surf: { type: 'road', foot: 'leaves' } });
  });
}

const IVY: P2[] = [[0, 0.12], [0.36, -0.1], [0.62, 0.3], [0.4, 0.62], [0.72, 1], [0.24, 1.02], [0, 1.6], [-0.24, 1.02], [-0.72, 1], [-0.4, 0.62], [-0.62, 0.3], [-0.36, -0.1]];
const IVIES: Hex[] = ['#5b9c4a', '#76b14c', '#498a4e', '#93c455'];

export function vines(k: TrackKit, at: V3, o: PropOpts & { len?: number; w?: number; bloom?: Hex } = {}): void {
  const v = kind(o, 3), len = o.len ?? 14, w = o.w ?? 5;
  put(k, `vines${v}${len}x${w}${o.bloom ?? ''}`, at, o, (r) => { // the origin is what they hang from
    const n = Math.max(2, Math.round(w / 1.15)); for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w + r.range(-0.3, 0.3), z = r.range(-0.3, 0.3), L = len * r.range(0.55, 1) * (i === Math.floor(n / 2) ? 1 : 0.95), ph = r.range(0, 6), P = (y: number): V3 => [x + Math.sin(y * 0.55 + ph) * 0.4, -y, z + Math.cos(y * 0.5 + ph) * 0.25]; k.tube([P(0), P(L * 0.33), P(L * 0.66), P(L)], 0.09, { mat: PLANT, sides: 3, step: L / 5, tint: '#7a8f4a' });
      for (let y = r.range(0.2, 0.8), j = 0; y < L; y += r.range(0.85, 1.25), j++) { const s = r.range(1.1, 1.55) * (1 - 0.45 * (y / L)), q = P(y), e = j % 2 ? 1 : -1; k.add(cutout(IVY), { mat: PLANT, at: [q[0] + e * 0.25, q[1], q[2]], rot: [r.range(-34, -10), e * r.range(8, 50) + (i % 2 ? 180 : 0), 180 + r.range(-24, 24)], scale: s, tint: r.pick(IVIES) }); if (o.bloom && j % 4 === 2) facing(k, P(y), r.range(-60, 60), 0, () => { petals(k, r, 5, 0.75, 0.72, { seg: 2, round: 1, wide: 0.6, lift: 14, r0: 0.08, tints: [o.bloom!] }); k.add(bead(0.2, 0.14, 5), { mat: PLANT, at: [0, 0.1, 0], rot: UP, tint: '#ffcf33' }); }); }
    }
  });
}

export function ivy(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; bloom?: Hex } = {}): void {
  const v = kind(o, 4), w = o.w ?? 10, h = o.h ?? 14;
  put(k, `ivy${v}${w}x${h}${o.bloom ?? ''}`, at, o, (r) => { // stands on the ground, back to a wall at z = 0
    const n = Math.max(2, Math.round(w / 2.2)); for (let i = 0; i < n; i++) {
      const x0 = ((i + 0.5) / n - 0.5) * w * 0.8, H = h * r.range(0.55, 1) * (1 - Math.abs(i - (n - 1) / 2) / n * 0.5), ph = r.range(0, 6), P = (t: number): V3 => [x0 * (1 + t * 0.25) + Math.sin(t * 5 + ph) * w * 0.06, t * H, 0.12]; k.tube([P(0), P(0.25), P(0.5), P(0.75), P(1)], (t) => 0.2 - t * 0.12, { mat: SHEET, sides: 3, step: H / 6, tint: '#8a6f4e' });
      for (let y = 0.3, j = 0; y < H; y += r.range(0.75, 1.15), j++) { const p = P(y / H), side = j % 2 ? 1 : -1, s = r.range(1, 1.5) * (1.1 - 0.45 * (y / H)); k.add(cutout(IVY), { mat: SHEET, at: [p[0] + side * r.range(0.2, 0.9), p[1] + 0.9, 0.25 + r.range(0, 0.3)], rot: [r.range(-34, -12), side * r.range(0, 26), 180 + side * r.range(0, 45)], scale: s, tint: r.pick(IVIES) }); if (o.bloom && j % 4 === 1) facing(k, [p[0] - side * 0.6, p[1], 0.6], side * 14, 8, () => { petals(k, r, 5, 0.8, 0.76, { mat: SHEET, seg: 2, round: 1, wide: 0.6, lift: 14, r0: 0.08, tints: [o.bloom!] }); k.add(bead(0.22, 0.14, 5), { mat: PAINT, at: [0, 0.1, 0], rot: UP, tint: '#ffcf33' }); }); }
    }
  });
}

// ------------------------------------------------------------------------------------------ kitchen garden

export function pumpkin(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; face?: boolean } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#f58a2a', '#f7a13c', '#e8702a'] as const)[v], fat = [1, 1.12, 0.84][v];
  put(k, `pumpkin${v}${c}${o.face ?? ''}`, at, o, () => {
    const H = [5.4, 4.4, 6.6][v], R = 3.7 * fat, prof: P2[] = [[R * 0.4, 0.12], [R * 0.86, H * 0.12], [R, H * 0.46], [R * 0.84, H * 0.82], [R * 0.45, H * 0.99], [R * 0.12, H * 0.9]]; panels(k, prof, 9, { mat: GLOSS, bulge: 0.15, cols: 2, tints: [c, sunny(c, 0.12), c] });
    k.tube([[0, H * 0.86, 0], [0.1, H + 0.7, 0], [0.7, H + 1.5, 0.2]], (t) => 0.62 - t * 0.2 + (t < 0.1 ? 0.25 : 0), { mat: PAINT, sides: 5, step: 0.6, tint: '#7f9a4a' }); k.add(leaf(3, 2.8, { seg: 4, round: 0.7, droop: 60, fold: 12, jag: 0.12 }), { mat: PLANT, at: [-0.2, H * 0.98, 0], rot: aim(-110, 30), tint: '#7ab54a' });
    const T: V3[] = Array.from({ length: 9 }, (_, i): V3 => [1 + i * 0.42, H * 0.98 + 0.5 - (i / 8) ** 2 * 2.2 + sin(i * 95) * 0.36, 0.8 + cos(i * 95) * 0.4]); k.tube(T, 0.08, { mat: PLANT, sides: 3, step: 0.6, tint: '#a4cf5a' });
    if (o.face) { // cut with a claw: whatever is drawn in x/y wraps round the skin
      const S = H / 5.4, on = (x: number, y: number, p: P2[]): void => { for (const [m2, q, lift, t] of [[PAINT, 1.2, 0.02, '#8a3517'], [GLOW, 1, 0.07, '#ffd447']] as const) { const f = cutout(p.map(([a, b]): P2 => [a * q, b * q])); for (let i = 0; i < f.p.length; i += 3) { const a = (f.p[i] * S + x * S) / R, Y = f.p[i + 1] * S + y * S + H * 0.5, j = Math.max(1, prof.findIndex((e) => e[1] >= Y)), u = (Y - prof[j - 1][1]) / (prof[j][1] - prof[j - 1][1]), rr = (prof[j - 1][0] + (prof[j][0] - prof[j - 1][0]) * u) * 1.15 + lift; f.p[i] = Math.sin(a) * rr; f.p[i + 1] = Y; f.p[i + 2] = Math.cos(a) * rr; f.n[i] = Math.sin(a); f.n[i + 1] = 0; f.n[i + 2] = Math.cos(a); } k.add(f, { mat: m2, tint: t }); } };
      for (const q of [-1, 1]) on(q * 1.35, 0.7, [[-0.7 * q, -0.5], [0, -0.62], [0.75 * q, 0], [0.85 * q, 0.8], [0.1 * q, 0.42], [-0.45 * q, 0.1]]); on(0, 0, [[-0.34, 0.2], [0.34, 0.2], [0, -0.28]]); on(0, -1, [[-1.9, 0.6], [-1.45, 0.1], [-1.05, 0.3], [-0.7, -0.22], [-0.35, 0.08], [0, 0.22], [0.35, 0.08], [0.7, -0.22], [1.05, 0.3], [1.45, 0.1], [1.9, 0.6], [1.6, -0.2], [1, -0.72], [0.4, -0.62], [0, -0.36], [-0.4, -0.62], [-1, -0.72], [-1.6, -0.2]]);
    }
    hitCyl(k, R * 1.04, H * 0.95, [0, 0, 0], { mat: GLOSS, r2: R * 0.7 });
  });
}

/** Ridge of dug earth along X that rows of vegetables sit in. */
const ridge = (k: TrackKit, r: Rng, len: number, w: number, h: number): void => { k.add(mound(r, len, h, w, { sides: 20, rows: 4, square: 0.88, lump: 0.12, flat: 0.72 }), { mat: SOIL, tint: '#ffffff' }); hitBox(k, len * 0.92, h * 0.85, w * 0.72, [0, 0, 0], { mat: SOIL }); };

export function carrots(k: TrackKit, at: V3, o: PropOpts & { len?: number } = {}): void {
  const v = kind(o, 2), len = o.len ?? 14;
  put(k, `carrots${v}${len}`, at, o, (r) => {
    ridge(k, r, len, 4, 1.2); const n = Math.max(1, Math.round(len / 2.6)), tops: Hex[] = ['#5fa84a', '#7cc04e', '#4c964c'];
    const carrot = (R: number, h: number): void => { k.add(turned([[0, -h], [R * 0.5, -h * 0.55], [R * 0.92, -h * 0.12], [R * 0.86, 0.1], [0, 0.26]], { sides: 8 }), { mat: GLOSS, tint: '#ff8a2b' }); for (const [y, a] of [[-0.12, 0], [-0.3, 130], [-0.46, 250]]) k.add(G.cyl(R * (0.93 + y * 0.72) * 1.03, 0.1, { arc: 90, sides: 3, open: true }), { mat: PAINT, at: [0, y * h * 0.5, 0], rot: a, tint: '#d9661f' }); for (let i = 0; i < 6; i++) k.add(frond(r.range(2.6, 3.5), 1.3, 4, 50, { wide: 1.3 }), { mat: PLANT, at: [0, 0.15, 0], rot: aim(i * 60 + r.range(-20, 20), r.range(62, 84)), tint: r.pick(tops) }); };
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * len * 0.88, up = i === (v ? 1 : n - 2); k.group({ at: [x, up ? 2.3 : 1.05 + r.range(0, 0.25), r.range(-0.2, 0.2)], rot: [up ? 10 : r.range(-6, 6), r.range(0, 360), up ? 14 : r.range(-8, 8)] }, () => carrot(r.range(0.72, 0.92), up ? 2.6 : 1.2)); } // one is on its way out
  });
}

function cabbage(k: TrackKit, r: Rng, s: number, c: Hex): void {
  k.group({ scale: s, rot: r.range(0, 360) }, () => { k.ball(1.35, { mat: PLANT, at: [0, 1.25, 0], seg: 8, tint: mix(c, '#f4ffc8', 0.5) }); for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 5; i++) { const a = i * 72 + ring * 36, big = ring === 0; k.add(leaf(big ? 3 : 2.5, big ? 2.9 : 2.4, { seg: 3, round: 0.9, wide: 0.6, fold: 14, droop: big ? 20 : -48, base: 0.4 }), { mat: PLANT, at: [sin(a) * 0.35, big ? 0.15 : 0.2, cos(a) * 0.35], rot: aim(a, big ? 32 : 40), tint: big ? deep(c, 0.12) : i % 2 ? c : sunny(c, 0.18) }); k.add(leaf(big ? 2.5 : 1.9, 0.2, { seg: 2, base: 1, droop: big ? 18 : -44 }), { mat: PLANT, at: [sin(a) * 0.4, big ? 0.2 : 0.25, cos(a) * 0.4], rot: aim(a, big ? 33 : 41), tint: mix(c, '#f4ffd8', 0.65) }); } k.add(stroke(0.9, 20, 130, 0.12), { mat: PLANT, at: [0, 1.3, 1.36], tint: mix(c, '#4a8a4a', 0.5) }); });
}

export function cabbages(k: TrackKit, at: V3, o: PropOpts & { len?: number; color?: Hex } = {}): void {
  const v = kind(o, 2), len = o.len ?? 16, c = o.color ?? (v ? '#a884d8' : '#8fcb5a');
  put(k, `cabbages${v}${len}${c}`, at, o, (r) => { ridge(k, r, len, 4.4, 0.8); const n = Math.max(1, Math.round(len / 5)); for (let i = 0; i < n; i++) k.group({ at: [((i + 0.5) / n - 0.5) * len * 0.9, 0.32, r.range(-0.2, 0.2)] }, () => { cabbage(k, r, r.range(0.85, 1.08), c); hitCyl(k, 1.5, 2.2, [0, 0, 0], { mat: PLANT, r2: 1 }); }); });
}

export function strawberry(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = kind(o, 3);
  put(k, `strawberry${v}`, at, o, (r) => {
    for (let i = 0; i < 8; i++) { const a = i * 45 + r.range(-15, 15), h = r.range(1.6, 2.7), d = r.range(0.9, 1.9), p: V3 = [sin(a) * d, h, cos(a) * d]; k.add(leaf(Math.hypot(...p), 0.18, { seg: 1, base: 1, tip: 0.8 }), { mat: PLANT, rot: aim(a, Math.atan2(h, d) / RAD), tint: '#8fbf5a' }); for (const q of [-62, 0, 62]) k.add(leaf(q ? 1.5 : 1.8, 1.35, { seg: 3, round: 0.8, wide: 0.6, fold: 14, droop: 44, jag: 0.12 }), { mat: PLANT, at: p, rot: aim(a + q, 12), tint: r.pick(['#5fa84a', '#74b84e', '#4c964c']) }); }
    const berry = (a: number, d: number, s: number, ripe: boolean): void => { const p: V3 = [sin(a) * d, 1.35 * s, cos(a) * d]; k.tube([[0, 1, 0], [p[0] * 0.6, p[1] + 1.3, p[2] * 0.6], [p[0], p[1] + 0.1, p[2]]], 0.06, { mat: PLANT, sides: 3, step: 1.5, tint: '#8fbf5a' }); k.group({ at: p, rot: [r.range(-10, 10), a, r.range(-10, 10)], scale: s }, () => { k.add(turned([[0, -1.35], [0.42, -1.05], [0.78, -0.42], [0.62, 0], [0, 0.1]], { sides: 7 }), { mat: PLANT, tint: ripe ? '#f2353f' : '#e4efa0' }); for (const [e, y, q] of [[0, -0.45, 0.78], [38, -0.78, 0.6], [-38, -0.78, 0.6], [72, -0.42, 0.78], [-72, -0.42, 0.78], [12, -1.05, 0.44]]) k.add(bead(0.09, 0.04, 4), { mat: PLANT, at: [sin(e) * q, y, cos(e) * q], rot: aim(e, -28), scale: [0.8, 1.3, 1], tint: '#ffe27a' }); petals(k, r, 5, 0.6, 0.36, { seg: 2, lift: -18, y: 0.1, r0: 0.05, tints: ['#8fcf52'] }); }); };
    berry(15, 2.7, 1.1, true); berry(-55, 2.9, 0.95, true); berry(100, 2.8, 1, true); berry(-120, 2.6, 0.7, false); if (v) berry(170, 2.9, 1.05, true);
    for (const [a, d] of [[50, 1.6], [-90, 1.4]]) facing(k, stem(k, [0, 0, 0], a, 3.2, d, 0.09, '#8fbf5a', PLANT, 3), a, 62, () => { petals(k, r, 5, 0.72, 0.7, { seg: 2, round: 1, wide: 0.6, lift: 12, tints: ['#ffffff'] }); k.add(bead(0.3, 0.2, 6), { mat: PLANT, at: [0, 0.1, 0], rot: UP, tint: '#ffcf33' }); });
  });
}

// ------------------------------------------------------------------------------------------------- creatures

/** Lays a flat cut-out (x/y, seen from the front) onto an ellipsoid round `c`: mouths, spots and scales that follow a cheek. `at` shifts the drawing first. */
function onto(s: Shape, c: V3, R: V3, at: P2 = [0, 0], lift = 0.05): Shape {
  for (let i = 0; i < s.p.length; i += 3) {
    const e: V3 = [(s.p[i] + at[0] - c[0]) / R[0], (s.p[i + 1] + at[1] - c[1]) / R[1], 0]; e[2] = Math.sqrt(Math.max(0.03, 1 - e[0] * e[0] - e[1] * e[1])); const l = Math.hypot(e[0] / R[0], e[1] / R[1], e[2] / R[2]);
    for (let j = 0; j < 3; j++) { s.n[i + j] = e[j] / R[j] / l; s.p[i + j] = c[j] + e[j] * R[j] + s.n[i + j] * lift; }
  }
  return s;
}
/** The line of a mouth, `w` wide: `bow` > 0 smiles, < 0 sulks. Its middle lies on y = 0. */
function mouth(w: number, bow: number, th: number, n = 6): Shape {
  const b = Math.abs(bow), h = w / 2, R = (h * h + b * b) / (2 * b), f = Math.asin(Math.min(1, h / R)) / RAD, s = bow > 0 ? stroke(R, 270 - f, 270 + f, th, n) : stroke(R, 90 + f, 90 - f, th, n); for (let i = 1; i < s.p.length; i += 3) s.p[i] += bow > 0 ? R : -R; return s;
}

interface EyeOpts { look?: P2; lid?: number; skin?: Hex; pupil?: number; slit?: boolean; mat?: string; white?: Hex; iris?: Hex }
/** Cartoon eye of radius 1 looking along +Z: white, pupil turned toward `look` (-1..1), a glint. `lid` 0..1 = how little it cares. */
function eye(k: TrackKit, at: V3, rot: V3, s: number, o: EyeOpts = {}): void {
  const mat = o.mat ?? GLOSS, q = o.pupil ?? 0.52, [lx, ly] = o.look ?? [0, 0], x = lx * (1 - q), y = ly * (1 - q), z = 0.6 * (1 - x * x - y * y), tilt: V3 = [-y * 48, x * 48, 0];
  k.group({ at, rot, scale: s }, () => {
    k.add(bead(1, 0.6, 10, { rows: 2 }), { mat, tint: o.white ?? '#fffdf2' }); if (o.iris) k.add(bead(q * 1.4, 0.16, 9), { mat, at: [x, y, z - 0.09], rot: tilt, tint: o.iris });
    k.add(bead(q, 0.17, 8), { mat, at: [x, y, z - 0.03], rot: tilt, scale: o.slit ? [0.42, 1.15, 1] : 1, tint: INKY }); k.add(bead(q * 0.36, 0.05, 5), { mat: PAINT, at: [x + q * 0.32, y + q * 0.38, z + 0.13], tint: '#ffffff' });
    if (o.lid) k.add(bead(1.2, 0.9, 10, { rows: 2, half: true }), { mat, at: [0, 0, -0.05], rot: [-(0.5 - o.lid) * 85, 0, 0], tint: o.skin ?? '#ffffff' });
  });
}
/** Shiny black button of an eye. */
const button = (k: TrackKit, at: V3, rot: V3, s: number, mat = GLOSS): void => k.group({ at, rot, scale: s }, () => { k.add(bead(1, 0.5, 8), { mat, tint: INKY }); k.add(bead(0.36, 0.12, 5), { mat: PAINT, at: [0.3, 0.36, 0.34], tint: '#ffffff' }); });

/** Body lying along Z, tail first ([radius, z]): turned in slices, so that every band can have its own colour. */
function banded(k: TrackKit, prof: P2[], tints: Hex[], o: { mat?: string; sides?: number; scale?: V3; at?: V3; rot?: V3 } = {}): void {
  k.group({ at: o.at, rot: o.rot, scale: o.scale }, () => k.group({ rot: [90, 0, 0] }, () => { for (let i = 0; i < prof.length - 1;) { let j = i + 1; while (j < prof.length - 1 && tints[j % tints.length] === tints[i % tints.length]) j++; k.add(turned(prof.slice(i, j + 1), { sides: o.sides ?? 10 }), { mat: o.mat ?? GLOSS, tint: tints[i % tints.length] }); i = j; } }));
}
/** Folded wing: a flat drop along the flank, pointed at the back. `tints` run from its tip to the shoulder at `at`; `q` = side. */
function folded(k: TrackKit, q: number, at: V3, l: number, w: number, tints: Hex[], pitch = -8, roll = 12, yaw = 7): void {
  const n = tints.length; banded(k, Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n; return [i && i < n ? (w / 2) * Math.sin(Math.PI * t ** 1.5) ** 0.7 : 0, (t - 0.82) * l]; }), tints, { mat: PAINT, sides: 8, scale: [0.4, 1, 1], at, rot: [pitch, q * yaw, q * roll] });
}

/** A small fish for beaks, rods and treasure chests. Length 2, along Z, head at +Z. */
function minnow(k: TrackKit, at: V3, rot: V3, s: number, c: Hex, mat = GLOSS): void {
  k.group({ at, rot, scale: s }, () => { banded(k, [[0.1, -0.75], [0.42, -0.1], [0.46, 0.35], [0.28, 0.8], [0, 1]], [c], { mat, sides: 6, scale: [0.55, 1, 1] }); for (const q of [-1, 1]) { k.add(leaf(0.8, 0.5, { seg: 2, wide: 0.6 }), { mat: SHEET, at: [q * 0.02, 0, -0.65], rot: [q * 38, 180, 90], tint: deep(c, 0.12) }); k.add(bead(0.1, 0.05, 5), { mat: PAINT, at: [q * 0.21, 0.12, 0.55], rot: [0, q * 70, 0], tint: INKY }); } });
}
/** Little gold crown, for whoever thinks they deserve it. 1.4 wide. */
function crown(k: TrackKit, at: V3, rot: V3, s: number): void {
  k.group({ at, rot, scale: s }, () => { k.add(patch(10, 1, (u, t) => { const a = u * TAU, i = Math.round(u * 10); return [Math.sin(a) * (0.72 + t * 0.14), t * (i % 2 ? 1.15 : 0.55), Math.cos(a) * (0.72 + t * 0.14)]; }), { mat: SHEET, tint: '#ffcb3a' }); for (let i = 1; i < 10; i += 2) k.ball(0.14, { mat: GLOSS, at: [sin(i * 36) * 0.86, 1.2, cos(i * 36) * 0.86], seg: 5, tint: '#ff5d6b' }); });
}

export function bird(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; perch?: 'none' | 'twig' | 'post' } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#4fa3dc', '#ffbf2e', '#b07f62'] as const)[v], perch = o.perch ?? 'none';
  put(k, `bird${v}${c}${perch}`, at, o, () => {
    const dark = deep(c, 0.2); if (perch === 'post') { rod(k, [0, -0.2, 0], [0, 8.7, 0], 0.62, { mat: BARK, r2: 0.55, sides: 7, tint: '#d9a878' }); k.add(disc(0.56, 7), { mat: PAINT, at: [0, 8.72, 0], tint: '#f2d3a0' }); k.cyl(0.72, 0.4, { mat: PAINT, at: [0, 7.8, 0], sides: 7, tint: '#ff8f6b' }); hitCyl(k, 0.6, 8.7, [0, 0, 0], { mat: BARK, sides: 6 }); }
    if (perch === 'twig') { k.tube([[-4.4, -0.55, -0.3], [-1.5, -0.3, 0], [1.6, -0.26, 0.05], [4.6, 0.5, 0.2]], (t) => 0.34 - t * 0.14, { mat: BARK, sides: 6, step: 1.6, tint: '#c99868' }); for (const [x, a, u] of [[3.6, 60, 40], [4.5, 100, 20], [-3.4, -40, 45]]) k.add(leaf(2, 1.1, { seg: 3, fold: 14, droop: 30 }), { mat: LOFTY, at: [x, x > 0 ? 0.3 : -0.4, 0.1], rot: aim(a, u), tint: '#8cc653' }); }
    k.group({ at: [0, perch === 'post' ? 8.64 : 0, 0], rot: [0, v === 1 ? -14 : 0, v === 2 ? 6 : 0] }, () => { // a ball with opinions
      k.add(turned([[0, 0.55], [1.25, 0.95], [1.82, 2], [1.72, 3], [1.22, 4], [0.6, 4.62], [0, 4.75]], { sides: 11, bend: (y) => [0, (y - 1) * 0.13] }), { mat: PAINT, tint: c }); k.ball(1.5, { mat: PAINT, at: [0, v === 2 ? 2.3 : 2.02, 0.7], scale: [0.96, 1.05, 0.9], seg: 9, tint: v === 2 ? '#ff8b45' : mix(c, '#fff3da', 0.82) });
      for (const q of [-1, 1]) { button(k, [q * 0.68, 3.74, 1.46], aim(q * 27, 10), 0.36); k.add(bead(0.27, 0.05, 7), { mat: PAINT, at: [q * 1.12, 3.2, 1.45], rot: aim(q * 42, 0), tint: '#ff9a86' }); folded(k, q, [q * 1.62, 2.75, 0.45], 3, 1.9, [dark, dark, c, c, sunny(c, 0.22), sunny(c, 0.22)], v === 1 ? 6 : -14); rod(k, [q * 0.55, 0.9, 0.25], [q * 0.6, 0.06, 0.4], 0.09, { mat: PAINT, sides: 4, tint: '#f08a2e' }); for (const t of [-30, 0, 30]) k.add(leaf(0.62, 0.2, { seg: 1, base: 1 }), { mat: SHEET, at: [q * 0.6, 0.08, 0.35], rot: aim(t, 0), tint: '#f08a2e' }); }
      for (const [a, u] of [[-15, -14], [15, -14], [0, -8]]) k.add(leaf(2.5, 0.95, { seg: 2, wide: 0.6, round: 0.6, base: 0.6 }), { mat: SHEET, at: [0, 2.1, -1.2], rot: aim(180 + a, u), tint: a ? dark : c }); for (const a of [-24, 20]) k.add(leaf(0.95, 0.42, { seg: 2, droop: 40 }), { mat: SHEET, at: [0, 4.65, 0.4], rot: aim(180 + a, 62), tint: dark });
      const beak = (u: number): TrackKit => k.cone(0.34, 1.05, { mat: PAINT, at: [0, 3.42, 1.72], rot: [90 - u, 0, 0], scale: [1, 1, 0.8], sides: 5, tint: '#f7992e' }); if (v === 1) { beak(26); beak(-16); k.add(bead(0.24, 0.05, 6), { mat: PAINT, at: [0, 3.46, 1.92], tint: '#b8323c' }); } else beak(-4);
    });
  });
}

export function pigeon(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#8f96d2', '#a68fce', '#7f9fcf'] as const)[v];
  put(k, `pigeon${v}${c}`, at, o, () => { // 0 stares, 1 pecks, 2 has sat down in the road
    const low = v === 2 ? -1.35 : 0, dark = deep(c, 0.45), pale = mix(c, '#ffffff', 0.28), H: V3 = v === 1 ? [0, 1.05, 4.05] : [0, v === 2 ? 4.4 : 6.6, v === 2 ? 1.5 : 1.75], N: V3 = [0, 3.4 + low, 1.25];
    k.add(turned([[0, -2.9], [0.75, -2.5], [1.75, -1], [2.05, 0.4], [1.75, 1.6], [0.95, 2.35], [0, 2.6]], { sides: 11 }), { mat: PAINT, at: [0, 2.75 + low, -0.2], rot: [90 - (v === 1 ? -14 : 12), 0, 0], tint: c }); k.ball(1.6, { mat: PAINT, at: [0, 2.85 + low, 0.95], scale: [1.02, 1.05, 1], seg: 9, tint: mix(c, '#f4c9dc', 0.4) });
    const F: V3 = [0, N[1] - 0.5, N[2] - 0.2], ny = H[1] - F[1], nz = H[2] - F[2], L = Math.hypot(ny, nz), neck = [1.24, 1.2, 1.12, 1.04, 0.97, 0.9, 0.82].map((q, i): P2 => [q, (i / 6) * L]), bend = (y: number): P2 => [0, (v === 1 ? -0.4 : 0.3) * Math.sin((Math.PI * y) / L)];
    k.group({ at: F, rot: [Math.atan2(nz, ny) / RAD, 0, 0] }, () => { for (const [i, j, t] of [[0, 2, '#3fae9b'], [2, 4, '#c472cf'], [4, 6, '#3fae9b']] as const) k.add(turned(neck.slice(i, j + 1), { sides: 9, bend }), { mat: GLOSS, tint: t }); });
    k.group({ at: H, rot: [v === 1 ? 62 : 0, v === 0 ? 16 : 0, v === 0 ? -9 : 0] }, () => { k.ball(0.98, { mat: PAINT, seg: 10, scale: [0.95, 1, 1.06], tint: c }); for (const q of [-1, 1]) eye(k, [q * 0.66, 0.26, 0.5], aim(q * 48, 6), 0.52, { white: '#ff9d3a', pupil: 0.36, look: v === 2 ? [0, 0] : [q * 0.2, q * 0.75], lid: v === 2 ? 0.42 : 0, skin: deep(c, 0.12) }); k.cone(0.3, 1.1, { mat: PAINT, at: [0, -0.12, 0.8], rot: [98, 0, 0], sides: 5, tint: '#4a4266' }); k.ball(0.27, { mat: PAINT, at: [0, 0.06, 1.02], scale: [1.2, 0.8, 1], seg: 6, tint: '#fff3ea' }); });
    for (const q of [-1, 1]) { folded(k, q, [q * 1.72, 3.1 + low, 0.65], 5.4, 2.7, [dark, dark, c, dark, c, dark, c, pale, pale], v === 1 ? 10 : -13, 14, 9); if (v !== 2) { rod(k, [q * 0.7, 1.3, 0.1], [q * 0.75, 0.1, 0.25], 0.15, { mat: PAINT, sides: 5, tint: '#ff7f7f' }); for (const t of [-34, 0, 34, 180]) k.add(leaf(t === 180 ? 0.5 : 0.95, 0.3, { seg: 1, base: 1 }), { mat: SHEET, at: [q * 0.75, 0.09, 0.2], rot: aim(t, 0), tint: '#ff7f7f' }); } }
    for (const a of [-13, 13, 0]) k.add(leaf(2.6, 1.15, { seg: 2, wide: 0.7, round: 0.8, base: 0.7 }), { mat: SHEET, at: [0, (v === 1 ? 3.2 : 2.25) + low, -2.2], rot: aim(180 + a, v === 1 ? 50 : -4), tint: a ? c : dark });
    if (v === 1) for (const [x, z] of [[0.5, 5.6], [-0.7, 5.3], [0.1, 6.2], [1.1, 5]]) k.add(bead(0.2, 0.1, 5), { mat: PAINT, at: [x, 0.03, z], rot: UP, tint: '#f3b73e' }); hitCyl(k, 1.8, 4 + low, [0, 0, 0]);
  });
}

export function rubberDuck(k: TrackKit, at: V3, o: Loose & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? '#ffcf26';
  putLoose(k, `duck${v}${c}`, at, o, { radius: 2.5, height: 5, sound: 'plastic' }, () => { // 1 went to sea, 2 is off duty
    k.add(turned([[0, 0.02], [0.9, 0], [2.15, 0.35], [2.6, 1.3], [2.3, 2.3], [1.35, 2.95], [0, 3.1]], { sides: 13 }), { mat: GLOSS, scale: [0.96, 1, 1.22], tint: c }); k.add(turned([[1.5, 0], [1.25, 0.9], [0.62, 1.9], [0, 2.5]], { sides: 8, bend: (y) => [0, y * y * 0.09] }), { mat: GLOSS, at: [0, 1.35, -1.7], rot: [-52, 0, 0], scale: [1, 1, 0.7], tint: c });
    k.ball(1.78, { mat: GLOSS, at: [0, 4.35, 0.75], seg: 13, tint: c }); for (const q of [-1, 1]) { folded(k, q, [q * 2.2, 1.95, 0.35], 3.4, 2, [c, c, sunny(c, 0.35), sunny(c, 0.35), sunny(c, 0.35)], 16, 0, 4); if (v < 2) button(k, [q * 0.72, 4.95, 2.18], aim(q * 26, 18), 0.38); }
    k.ball(0.85, { mat: GLOSS, at: [0, 4.12, 2.42], scale: [1.15, 0.36, 1.05], rot: [-10, 0, 0], seg: 9, tint: '#ff8a2b' }); k.ball(0.68, { mat: GLOSS, at: [0, 3.82, 2.3], scale: [1.05, 0.32, 1], rot: [8, 0, 0], seg: 8, tint: '#ef6d1f' });
    if (v === 1) k.group({ at: [0.35, 5.85, 0.55], rot: [6, 0, -14] }, () => { k.cyl(1, 0.62, { mat: PAINT, r2: 1.05, sides: 12, tint: '#2f6fb0' }); k.add(turned([[1, 0.6], [1.55, 0.85], [1.45, 1.25], [0, 1.45]], { sides: 12 }), { mat: PAINT, tint: '#fffaf0' }); k.ball(0.2, { mat: PAINT, at: [0, 1.5, 0], seg: 5, tint: '#e8453c' }); });
    if (v === 2) for (const q of [-1, 1]) { k.group({ at: [q * 0.64, 4.62, 2.36], rot: [-9, q * 16, 0] }, () => { k.extrude([[-0.52, 0.7], [0.52, 0.7], [0.46, 0.16], [0.2, -0.04], [-0.2, -0.04], [-0.46, 0.16]], 0.16, { mat: GLOSS, tint: INKY }); k.add(cutout([[-0.3, 0.2], [-0.02, 0.6], [0.16, 0.6], [-0.12, 0.2]]), { mat: PAINT, at: [0, 0, 0.1], tint: '#cfe8ff' }); }); rod(k, [q * 1.1, 5.2, 2.25], [q * 1.68, 5.05, 0.75], 0.08, { mat: GLOSS, sides: 4, tint: INKY }); }
    hitCyl(k, 2.4, 2.9, [0, 0, 0]); k.ball(1.75, { mat: GLOSS, at: [0, 4.35, 0.75], seg: 7, only: 'collision' });
  });
}

export function gnome(k: TrackKit, at: V3, o: Loose & { hat?: Hex; coat?: Hex } = {}): void {
  const v = kind(o, 3), hat = o.hat ?? (['#e8413a', '#3f8fd0', '#58a84a'] as const)[v], coat = o.coat ?? (['#3f86c4', '#e09a2f', '#c9554a'] as const)[v];
  putLoose(k, `gnome${v}${hat}${coat}`, at, o, { radius: 1.9, height: 9, sound: 'ceramic' }, () => { // 0 fishes in the flower bed, 1 brought you something, 2 is on his break
    const skinTone: Hex = '#ffc8a2', wool: Hex = '#fff8ea'; for (const q of [-1, 1]) { k.ball(0.95, { mat: GLOSS, at: [q * 0.9, 0.55, 0.45], scale: [0.85, 0.62, 1.3], seg: 8, tint: '#7a4a35' }); k.cyl(0.78, 1.3, { mat: PAINT, at: [q * 0.85, 0.6, 0], sides: 8, tint: deep(coat, 0.4) }); }
    k.add(turned([[0, 1.5], [1.75, 1.45], [2.05, 1.85], [1.95, 3], [1.4, 4.4], [0.7, 4.9]], { sides: 11 }), { mat: PAINT, tint: coat }); k.add(turned([[2.0, 2.45], [2.1, 2.5], [2.05, 2.95], [1.9, 3]], { sides: 11 }), { mat: PAINT, tint: '#5a3a2e' }); k.box(0.85, 0.75, 0.2, { mat: GLOSS, at: [0, 2.35, 2.04], tint: '#ffcf3f' });
    k.ball(1.55, { mat: PAINT, at: [0, 5.65, 0.1], seg: 11, tint: skinTone }); k.add(turned([[0, -2.5], [0.62, -2], [1.3, -0.9], [1.5, -0.1], [1.15, 0.3]], { sides: 9, warp: (a, y) => 1 + 0.1 * Math.cos(a * 5 + y * 2) }), { mat: PAINT, at: [0, 4.95, 0.78], scale: [1, 1, 0.72], rot: [-9, 0, 0], tint: wool });
    for (const q of [-1, 1]) {
      k.add(turned([[0, 0], [0.3, 0.25], [0.34, 0.7], [0.16, 1.2], [0, 1.5]], { sides: 6, bend: (y) => [0, -y * y * 0.16] }), { mat: PAINT, at: [q * 0.05, 5.02, 1.72], rot: [q * 6, 0, q * -98], tint: '#ffffff' }); k.ball(0.42, { mat: PAINT, at: [q * 1.5, 5.6, 0.1], scale: [0.55, 1, 0.8], seg: 6, tint: skinTone }); // moustache, ears
      if (v === 2) k.add(stroke(0.3, 200, 340, 0.15), { mat: PAINT, at: [q * 0.6, 6, 1.6], rot: aim(q * 22, 12), tint: INKY }); else button(k, [q * 0.58, 5.98, 1.45], aim(q * 22, 12), 0.31); k.ball(0.36, { mat: PAINT, at: [q * 0.62, 6.5, 1.32], scale: [1.4, 0.55, 0.7], rot: [0, 0, q * [12, -20, 4][v]], seg: 6, tint: wool }); k.add(bead(0.36, 0.08, 7), { mat: PAINT, at: [q * 1.08, 5.45, 1.17], rot: aim(q * 42, -4), tint: '#ff9a86' });
    }
    k.ball(0.52, { mat: GLOSS, at: [0, 5.55, 1.72], scale: [1.05, 0.9, 1], seg: 9, tint: '#ff9b84' });
    k.group({ at: [0, 6.62, -0.05], rot: [-9, 0, [5, -8, 14][v]] }, () => { k.add(turned([[1.66, 0], [1.72, 0.22], [1.25, 1.35], [0.72, 2.7], [0.3, 3.7], [0, 4.1]], { sides: 11, bend: (y) => [[0.5, -0.5, 1.5][v] * (y / 4.1) ** 2, -0.9 * (y / 4.1) ** 2] }), { mat: PAINT, tint: hat }); k.add(turned([[1.5, -0.12], [1.88, 0.02], [1.86, 0.36], [1.5, 0.5]], { sides: 11 }), { mat: PAINT, tint: sunny(hat, 0.25) }); });
    const arm = (q: number, hand: V3, elbow: V3): void => { k.tube([[q * 1.3, 4.25, 0.1], elbow, hand], (t) => 0.62 - t * 0.08, { mat: PAINT, sides: 7, step: 0.8, tint: coat }); k.ball(0.5, { mat: PAINT, at: [hand[0], hand[1], hand[2] + 0.1], seg: 7, tint: skinTone }); };
    if (v === 0) { arm(-1, [-1.25, 3.2, 1.95], [-2.45, 3.4, 0.7]); arm(1, [2.35, 3.35, 1.5], [2.5, 3.1, 0.4]); k.tube([[2.2, 2.2, 1], [2.75, 5, 2.2], [4.2, 7.6, 3.6]], (t) => 0.13 - t * 0.07, { mat: PAINT, sides: 5, step: 1.6, tint: '#c98a4a' }); k.add(G.tube([[4.2, 7.6, 3.6], [4.2, 4, 3.7]], 0.04, { sides: 3, straight: true, step: 9 }), { mat: PAINT, tint: '#fff8ea' }); minnow(k, [4.2, 3, 3.7], [-84, 70, 0], 1.05, '#ffa63d'); }
    if (v === 1) { arm(-1, [-0.4, 3.05, 2.3], [-2.4, 3.3, 0.9]); arm(1, [0.55, 3.1, 2.3], [2.4, 3.3, 0.9]); k.group({ at: [0.4, 2.2, 2.9], rot: [22, 0, -16] }, () => { rod(k, [0, 0, 0], [0, 2, 0.1], 0.1, { mat: PAINT, sides: 4, tint: '#79b84a' }); k.add(leaf(1.2, 0.6, { seg: 2, droop: 40 }), { mat: SHEET, at: [0, 0.4, 0], rot: aim(90, 20), tint: '#8fcc55' }); facing(k, [0, 2.1, 0.15], 0, 20, () => { const q = new Rng('gnome'); petals(k, q, 8, 0.85, 0.5, { mat: SHEET, seg: 2, round: 0.8, wide: 0.6, r0: 0.2, tints: ['#fffaf0'] }); k.add(bead(0.36, 0.25, 7), { mat: PAINT, at: [0, 0.05, 0], rot: UP, tint: '#ffc21f' }); }); }); }
    if (v === 2) { arm(-1, [-0.75, 3.1, 2.1], [-2.4, 3.3, 0.8]); arm(1, [0.75, 3, 2.15], [2.4, 3.3, 0.8]); } hitCyl(k, 2, 6.4, [0, 0, 0], { r2: 1.4 });
  });
}

export function snail(k: TrackKit, at: V3, o: PropOpts & { shell?: Hex; flag?: boolean } = {}): void {
  const v = kind(o, 3), c = o.shell ?? (['#f08a4b', '#7bbf6a', '#c97fd6'] as const)[v], flag = o.flag ?? v === 1;
  put(k, `snail${v}${c}${flag}`, at, o, () => {
    const body: Hex = '#f7d9a8', dark = mix(c, '#7a2f4a', 0.55); k.tube([[0, 0.28, -3.3], [0, 0.42, -1.6], [0, 0.62, 0.4], [0, 0.95, 1.7], [0, 2, 2.35], [0, 2.7, 2.5]], (t) => (t < 0.55 ? 0.12 + t * 1.12 : 0.74 - (t - 0.55) * 0.22), { mat: GLOSS, sides: 8, step: 0.8, tint: body }); k.ball(0.85, { mat: GLOSS, at: [0, 2.85, 2.55], scale: [1, 0.92, 1.05], seg: 9, tint: body }); k.add(cutout([[0, -3.6], [-0.9, -1.6], [-1.15, 0.6], [-0.7, 2.2], [0, 2.7], [0.7, 2.2], [1.15, 0.6], [0.9, -1.6]].map(([x, y]): P2 => [x, -y])), { mat: PAINT, at: [0, 0.04, 0], rot: UP, tint: mix(body, '#e8806a', 0.5) });
    k.group({ at: [0, 2.35, -0.55], rot: [-8, 0, 0] }, () => { k.ball(2, { mat: GLOSS, scale: [0.68, 1, 1], seg: 13, tint: c }); for (const q of [-1, 1]) { const P: V3[] = Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = -100 + t * 830, R = 1.72 * (1 - t) ** 0.85 + 0.05; return [q * (0.68 * Math.sqrt(Math.max(0.02, 4 - R * R)) + 0.02), -cos(a) * R, -sin(a) * R]; }); k.tube(P, (t) => 0.22 - t * 0.07, { mat: GLOSS, sides: 3, step: 0.72, tint: dark }); } });
    for (const q of [-1, 1]) { k.tube([[q * 0.35, 3.4, 2.6], [q * 0.55, 4.3, 2.75], [q * 0.8, 5, 2.95]], 0.17, { mat: GLOSS, sides: 5, step: 0.8, tint: body }); k.ball(0.46, { mat: GLOSS, at: [q * 0.82, 5.15, 2.95], seg: 7, tint: body }); eye(k, [q * 0.82, 5.17, 3.12], aim(q * 6, 0), 0.44, { look: [0, v === 2 ? 0 : -0.1], lid: 0.46, skin: '#f0c48a' }); k.add(bead(0.24, 0.05, 6), { mat: PAINT, at: [q * 0.62, 2.62, 3.16], rot: aim(q * 34, 0), tint: '#ff9a86' }); } k.add(mouth(0.9, 0.28, 0.13), { mat: PAINT, at: [0, 2.52, 3.42], tint: INKY });
    if (flag) { rod(k, [0, 4.2, -0.9], [0, 7.4, -1.6], 0.09, { mat: PAINT, sides: 4, tint: '#fff3da' }); k.add(cutout([[0, 0], [2.1, -0.55], [0, -1.25]]), { mat: SHEET, at: [0, 7.35, -1.6], rot: [0, 90, 0], tint: '#e8413a' }); k.add(cutout([[0.35, -0.4], [0.75, -0.48], [0.75, -0.78], [0.35, -0.74]]), { mat: SHEET, at: [0.02, 7.35, -1.6], rot: [0, 90, 0], tint: '#fffaf0' }); } // in it to win it
    hitCyl(k, 1.7, 4.1, [0, 0, -0.5], { r2: 1 });
  });
}

export function ladybird(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 2), c = o.color ?? '#ee3a30';
  put(k, `ladybird${v}${c}`, at, o, () => {
    k.group({ scale: [1, 1, 1.15] }, () => { panels(k, [[1.95, 0.35], [2, 0.75], [1.72, 1.5], [1.05, 2.12], [0, 2.35]], 2, { mat: GLOSS, cols: 7, tint: c }); k.add(turned([[1.2, 0.18], [1.85, 0.4]], { sides: 12 }), { mat: PAINT, tint: INKY }); for (const [a, e, s] of [[58, 40, 0.42], [-58, 40, 0.42], [100, 22, 0.36], [-100, 22, 0.36], [140, 46, 0.4], [-140, 46, 0.4], [28, 16, 0.3], [-28, 16, 0.3], [180, 14, 0.3]].slice(0, 9 - v * 2)) k.add(bead(s, 0.1, 8), { mat: GLOSS, at: [sin(a) * cos(e) * 1.98, 0.45 + sin(e) * 1.92, cos(a) * cos(e) * 1.98], rot: aim(a, e), tint: INKY }); });
    k.ball(1.12, { mat: GLOSS, at: [0, 1.15, 2.25], scale: [1.1, 0.95, 0.85], seg: 9, tint: '#4a3560' }); for (const q of [-1, 1]) { eye(k, [q * 0.5, 1.45, 2.95], aim(q * 18, 14), 0.44, { look: [q * -0.3, 0.2] }); k.tube([[q * 0.4, 2, 2.4], [q * 0.65, 2.75, 2.7], [q * 1, 3.05, 3]], 0.07, { mat: PAINT, sides: 4, step: 0.6, tint: INKY }); k.ball(0.17, { mat: PAINT, at: [q * 1.02, 3.08, 3.02], seg: 5, tint: INKY }); for (const z of [-1.2, 0, 1.2]) k.tube([[q * 1.5, 0.55, z], [q * 2.25, 0.62, z * 1.15], [q * 2.5, 0, z * 1.25]], 0.12, { mat: PAINT, sides: 4, step: 0.7, tint: INKY }); } k.add(mouth(0.62, 0.18, 0.1), { mat: PAINT, at: [0, 0.82, 3.2], tint: '#ffd9c9' });
    hitCyl(k, 1.8, 2.1, [0, 0, 0], { r2: 1 });
  });
}

export function butterfly(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; open?: number } = {}): void {
  const v = kind(o, 4), c = o.color ?? (['#ff9a2e', '#5aa8ec', '#f27fb8', '#ffe05a'] as const)[v], open = o.open ?? 34;
  put(k, `butterfly${v}${c}${open}`, at, o, () => { // more wing than sense, and a body that has had breakfast
    for (const q of [-1, 1]) { wing(k, q, c, open); k.tube([[q * 0.18, 0.55, 1.6], [q * 0.32, 1.15, 2.05], [q * 0.62, 1.3, 2.75]], 0.055, { mat: PAINT, sides: 3, step: 0.6, tint: INKY }); k.ball(0.18, { mat: PAINT, at: [q * 0.66, 1.28, 2.84], seg: 5, tint: '#ffb52e' }); }
    banded(k, [[0, -2.1], [0.34, -1.75], [0.46, -1.2], [0.5, -0.6], [0.5, 0.1], [0.44, 0.7], [0.3, 1.1]], ['#5a3f6e', '#5a3f6e', '#ffe9c4'], { mat: PAINT, sides: 7 }); k.ball(0.62, { mat: PAINT, at: [0, 0.12, 1.35], seg: 9, tint: '#6b4a80' }); face(k, [0, 0.14, 1.97], [0, 0, 0], 0.42, 'happy', { dome: 1.4, ink: '#fff6e4', cheek: '#ff8fa8', eye: 0.9 });
  });
}
/** The two wings of one side, painted on both faces. They stand at different angles, so that one of them always shows. */
function wing(k: TrackKit, q: number, c: Hex, open: number): void {
  const flat = (p: P2[], y: number, tint: Hex): void => { for (const e of y ? [1, -1] : [1]) k.add(cutout(p.map(([x, z]): P2 => [q * x, -z])), { mat: SHEET, at: [0, y * e, 0], rot: UP, tint }); }, dot = (x: number, z: number, s: number, y = 0.09, tint: Hex = '#fffaf0'): void => flat(Array.from({ length: 8 }, (_, i): P2 => [x + sin(i * 45) * s, z + cos(i * 45) * s]), y, tint);
  const lay = (p: P2[], f: number, [cx, cz]: P2, tint: Hex): void => { const s = supple(p); flat(s, 0, mix(c, INKY, 0.78)); flat(s.map(([x, z]): P2 => [cx + (x - cx) * f, cz + (z - cz) * f]), 0.05, tint); };
  k.group({ rot: [-14, 0, q * (open + 6)] }, () => { lay([[0.1, 0.3], [0.9, 2], [2.3, 2.9], [3.5, 2.5], [3.65, 1.3], [2.8, 0.35], [1.3, -0.15]], 0.76, [1.6, 1.1], c); dot(2.5, 1.85, 0.42); dot(2.75, 1.05, 0.26); dot(1.75, 1.95, 0.2); });
  k.group({ rot: [10, 0, q * (open - 16)] }, () => { lay([[0.1, 0.1], [1.5, 0.05], [2.7, -0.55], [2.85, -1.7], [1.9, -2.6], [0.9, -2], [0.3, -0.8]], 0.74, [1.5, -1], sunny(c, 0.4)); dot(1.85, -1.3, 0.5); dot(1.85, -1.3, 0.24, 0.12, mix(c, INKY, 0.6)); });
}

export function bee(k: TrackKit, at: V3, o: PropOpts & { mood?: Mood } = {}): void {
  const v = kind(o, 2), mood = o.mood ?? (v ? 'grumpy' : 'happy');
  put(k, `bee${mood}`, at, o, () => { // the origin is its middle: it hangs in the air
    const b: Hex = '#4a2f3f', y: Hex = '#ffc72e'; banded(k, [[0, -2], [0.55, -1.75], [1, -1.25], [1.3, -0.65], [1.42, -0.05], [1.36, 0.6], [1.1, 1.2], [0.7, 1.55]], [b, y, b, y, b, y, y], { mat: PAINT, sides: 11 }); k.cone(0.2, 0.75, { mat: GLOSS, at: [0, 0, -1.9], rot: [-90, 0, 0], sides: 5, tint: b }); k.ball(1.12, { mat: PAINT, at: [0, 0.18, 1.75], seg: 10, tint: '#ffd348' });
    face(k, [0, 0.16, 2.85], [0, 0, 0], 0.82, mood, { dome: 1.12, eye: 1.25, cheek: '#ff8a5c' }); for (const q of [-1, 1]) { k.tube([[q * 0.35, 1.15, 1.9], [q * 0.55, 1.85, 2.2], [q * 0.95, 2.05, 2.6]], 0.07, { mat: PAINT, sides: 4, step: 0.6, tint: b }); k.ball(0.17, { mat: PAINT, at: [q * 0.97, 2.07, 2.62], seg: 5, tint: b }); k.add(leaf(3.1, 1.75, { seg: 4, round: 0.9, wide: 0.62, base: 0.1 }), { mat: SHEET, at: [q * 0.3, 1.2, 0.5], rot: aim(q * 112, 38, q * 24), tint: '#d9f1ff' }); k.add(leaf(2.1, 1.3, { seg: 3, round: 0.9, wide: 0.62, base: 0.1 }), { mat: SHEET, at: [q * 0.3, 1.15, 0.05], rot: aim(q * 142, 26, q * 24), tint: '#bfe3f7' }); for (const z of [-0.4, 0.4]) rod(k, [q * 0.55, -1.1, z], [q * 0.65, -1.65, z + 0.15], 0.1, { mat: PAINT, sides: 4, tint: b }); }
  });
}

export function frog(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; crown?: boolean } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#74bf45', '#3fae8f', '#f0803c'] as const)[v], royal = o.crown ?? v === 1;
  put(k, `frog${v}${c}${royal}`, at, o, () => {
    const pale = mix(c, '#fff8d0', 0.7), dark = deep(c, 0.25); k.ball(2, { mat: GLOSS, at: [0, 1.65, -0.35], scale: [1.08, 0.8, 1.15], rot: [-20, 0, 0], seg: 11, tint: c }); k.ball(1.45, { mat: GLOSS, at: [0, 1.5, 0.75], scale: [1.1, 0.95, 0.85], seg: 9, tint: pale }); k.ball(1.75, { mat: GLOSS, at: [0, 2.75, 0.8], scale: [1.25, 0.72, 0.98], seg: 14, tint: c });
    for (const q of [-1, 1]) {
      k.ball(0.8, { mat: GLOSS, at: [q * 1.15, 3.68, 0.78], seg: 9, tint: c }); eye(k, [q * 1.22, 3.84, 1.4], aim(q * 16, 8), 0.7, { look: [q * -0.25, v === 2 ? 0 : 0.15], lid: [0.24, 0, 0.5][v], skin: dark, white: '#fff6c9' }); k.add(bead(0.3, 0.05, 7), { mat: PAINT, at: [q * 1.62, 2.62, 2.02], rot: aim(q * 44, 0), tint: '#ff9a86' }); k.add(bead(0.09, 0.04, 5), { mat: PAINT, at: [q * 0.26, 3.16, 2.42], rot: aim(0, 20), tint: dark });
      k.ball(1.25, { mat: GLOSS, at: [q * 1.95, 1.05, -0.55], scale: [0.62, 0.8, 1.25], rot: [-14, q * 14, 0], seg: 9, tint: c }); k.tube([[q * 1.3, 1.75, 1.2], [q * 1.75, 0.95, 1.55], [q * 1.5, 0.18, 1.95]], (t) => 0.42 - t * 0.16, { mat: GLOSS, sides: 6, step: 0.7, tint: c }); for (const t of [-34, 0, 34]) { k.add(leaf(0.95, 0.36, { seg: 2, wide: 0.75, round: 0.9, base: 0.5 }), { mat: SHEET, at: [q * 1.5, 0.1, 1.85], rot: aim(t + q * 14, 0), tint: dark }); k.add(leaf(1.5, 0.5, { seg: 2, wide: 0.75, round: 0.9, base: 0.5 }), { mat: SHEET, at: [q * 2.15, 0.1, 0.2], rot: aim(q * 34 + t, 0), tint: dark }); }
    }
    k.add(onto(mouth(2.9, v === 2 ? -0.22 : 0.42, 0.15, 8), [0, 2.75, 0.8], [2.19, 1.26, 1.72], [0, v === 2 ? 2.6 : 2.3]), { mat: PAINT, tint: '#3f3a4e' }); for (const [a, e, s] of [[150, 40, 0.34], [205, 52, 0.42], [185, 22, 0.3], [235, 34, 0.26]]) k.add(bead(s, 0.07, 7), { mat: GLOSS, at: [sin(a) * cos(e) * 2.1, 1.75 + sin(e) * 1.75, -0.35 + cos(a) * cos(e) * 2.2], rot: aim(a, e), tint: dark });
    if (royal) crown(k, [0, 3.95, 0.55], [-8, 0, 6], 0.85); hitCyl(k, 2, 3.2, [0, 0, 0], { r2: 1.6 }); // no kissing
  });
}

export function crab(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 2), c = o.color ?? (v ? '#e8559a' : '#f2543a');
  put(k, `crab${v}${c}`, at, o, () => { // 0 guards this beach, 1 is only waving
    const dark = deep(c, 0.18); k.add(turned([[1.1, 0.75], [2.35, 1.2], [2.75, 1.85], [2.2, 2.75], [1.2, 3.2], [0, 3.3]], { sides: 14 }), { mat: GLOSS, scale: [1.18, 1, 0.86], tint: c }); k.add(turned([[0.6, 0.62], [2.2, 1.12]], { sides: 12 }), { mat: PAINT, scale: [1.18, 1, 0.86], tint: '#ffe0b8' });
    for (const q of [-1, 1]) {
      k.tube([[q * 0.75, 2.8, 1.4], [q * 0.95, 4, 1.6]], 0.2, { mat: GLOSS, sides: 6, step: 0.6, tint: c }); k.ball(0.74, { mat: GLOSS, at: [q * 0.98, 4.45, 1.45], seg: 9, tint: c }); eye(k, [q * 0.98, 4.5, 1.9], aim(q * 8, 4), 0.72, { look: [q * -0.35, 0.05], lid: v ? 0 : 0.34, skin: dark }); k.add(bead(0.32, 0.05, 7), { mat: PAINT, at: [q * 1.72, 1.95, 2.02], rot: aim(q * 32, 2), tint: '#ffb09a' });
      for (const [z, y] of [[0.9, 2.05], [0, 2.3], [-0.9, 2.1]]) k.tube([[q * 2.2, 1.4, z * 0.9], [q * 3.9, y, z * 1.5], [q * 4.9, 0, z * 2]], (t) => 0.34 - t * 0.22, { mat: GLOSS, sides: 5, step: 1.3, tint: dark });
      const up = q === (v ? -1 : 1), wrist: V3 = up ? [q * 4.3, 4.2, 2] : [q * 4.4, 2.5, 2.4]; k.tube([[q * 2.5, 1.9, 1.1], [q * 4.2, up ? 2.4 : 1.5, 1.9], wrist], 0.42, { mat: GLOSS, sides: 6, step: 0.9, tint: dark });
      k.group({ at: wrist, rot: [8, q * 10, q * (up ? -14 : -46)], scale: up ? 1.2 : 0.95 }, () => { const big: P2[] = [[-0.35, -0.3], [0.5, -0.3], [1.35, 0.5], [1.5, 1.6], [0.95, 2.7], [0.25, 3.05], [0.55, 2.2], [0.35, 1.5], [-0.1, 1.15], [-0.65, 0.5]], thumb: P2[] = [[-0.45, 0.35], [-0.05, 1.05], [-0.1, 1.75], [0.1, 2.5], [-0.65, 2.1], [-1.05, 1.3], [-0.95, 0.6]]; for (const p of [big, thumb]) k.add(puff(p.map(([x, y]): P2 => [x * q, y]), p === big ? 0.85 : 0.62), { mat: GLOSS, tint: c }); });
    }
    k.add(onto(mouth(1.15, v ? 0.4 : -0.35, 0.16), [0, 1.85, 0], [3.2, 1.45, 2.34], [0, v ? 1.55 : 1.95]), { mat: PAINT, tint: '#5a2438' }); hitCyl(k, 2.7, 3.1, [0, 0, 0], { r2: 1.6 });
  });
}

export function seagull(k: TrackKit, at: V3, o: PropOpts & { loot?: 'fish' | 'cone' | 'none'; fly?: boolean } = {}): void {
  const v = kind(o, 3), fly = o.fly ?? false, loot = o.loot ?? (fly ? 'none' : (['fish', 'cone', 'none'] as const)[v]);
  put(k, `gull${v}${loot}${fly}`, at, o, () => {
    const W: Hex = '#fffaf2', G2: Hex = '#93b4dc', N2: Hex = '#3d4468'; k.group({ at: [0, fly ? -3.6 : 0, 0] }, () => {
      k.add(turned([[0, -3.4], [0.75, -2.7], [1.7, -1], [2, 0.5], [1.7, 1.75], [0.9, 2.6], [0, 2.9]], { sides: 11 }), { mat: PAINT, at: [0, 3.75, -0.2], rot: [90 - (fly ? 4 : 13), 0, 0], tint: W }); const H: V3 = fly ? [0, 4.75, 3.2] : [0, 7.3, 1.75]; k.tube([[0, 4, 1], [0, fly ? 4.4 : 5.4, fly ? 2.1 : 1.95], H], (t) => 1.35 - t * 0.38, { mat: PAINT, sides: 9, step: 1, tint: W });
      k.group({ at: H, rot: [0, [-14, 12, 0][v], 0] }, () => {
        k.ball(1.2, { mat: PAINT, seg: 11, scale: [0.95, 0.95, 1.08], tint: W }); for (const q of [-1, 1]) eye(k, [q * 0.74, 0.28, 0.74], aim(q * 42, 4), 0.47, { white: '#ffe66b', pupil: 0.42, look: [q * -0.35, 0], lid: 0.4, skin: '#c3d0ea' });
        for (const [u, l] of [[4, 2], [v === 2 ? -22 : -5, 1.65]]) k.cone(0.46, l, { mat: GLOSS, at: [0, u > 0 ? -0.05 : -0.22, 0.85], rot: [90 - u, 0, 0], scale: [0.8, 1, 1], sides: 6, tint: u > 0 ? '#ffb52e' : '#f59a1f' }); k.add(bead(0.17, 0.05, 6), { mat: PAINT, at: [0.27, -0.42, 2.0], rot: [20, 60, 0], tint: '#e8413a' });
        if (loot === 'fish') minnow(k, [0.1, -0.35, 2.1], [0, 82, 12], 1.25, '#ff9a4a'); if (loot === 'cone') k.group({ at: [0.2, -0.3, 2.3], rot: [0, 0, 104], scale: 0.9 }, () => { k.cone(0.72, 2.1, { mat: PAINT, rot: [180, 0, 0], sides: 7, tint: '#e9ad62' }); k.ball(0.85, { mat: GLOSS, at: [0, 0.4, 0], seg: 8, tint: '#ffb3cc' }); k.ball(0.62, { mat: GLOSS, at: [0.1, 1.2, 0], seg: 7, tint: '#fff3da' }); });
      });
      for (const q of [-1, 1]) {
        if (fly) k.group({ scale: [1, 0.26, 1] }, () => { const P = ([[0.9, 16.8, 0.2], [4.4, 27, 1.1], [8.2, 25, 0.5], [10.9, 19.5, -0.7], [13.3, 12, -2.3]] as V3[]).map(([x, y, z]): V3 => [q * x, y, z]); for (const [i, j, r0, r1, tint] of [[0, 2, 1.9, 1.5, G2], [2, 3, 1.5, 1.1, mix(G2, '#ffffff', 0.35)], [3, 4, 1.1, 0.14, N2]] as const) k.tube(P.slice(i, j + 1), (t) => r0 + (r1 - r0) * t, { mat: PAINT, sides: 6, step: 3.4, tint }); }); // arms like an M, flat as boards
        else { folded(k, q, [q * 1.62, 3.95, 0.5], 6.6, 3, [N2, N2, W, G2, G2, G2, G2, mix(G2, '#ffffff', 0.3)], -11, 14, 8); rod(k, [q * 0.75, 2.3, 0.1], [q * 0.85, 0.1, 0.3], 0.16, { mat: PAINT, sides: 5, tint: '#ffb347' }); k.add(cutout([[0, -0.3], [-0.85, 1.2], [-0.3, 1.02], [0, 1.4], [0.3, 1.02], [0.85, 1.2]].map(([a, b]): P2 => [a, -b])), { mat: SHEET, at: [q * 0.85, 0.08, 0.15], rot: UP, tint: '#ffb347' }); }
      }
      for (const a of [-14, 14, 0]) k.add(leaf(2.4, 1.15, { seg: 2, wide: 0.7, round: 0.7, base: 0.7 }), { mat: SHEET, at: [0, 3.05, -2.9], rot: aim(180 + a, -4), tint: a ? '#ffffff' : '#e6ecf8' });
    }); if (!fly) hitCyl(k, 1.7, 5, [0, 0, 0]);
  });
}

// ----------------------------------------------------------------------------------------------- under the sea

/** Fin standing in the middle plane, points as [z, y]: an edge and a lighter inside, on both faces. */
function fins(k: TrackKit, pts: P2[], c: Hex, edge: Hex): void {
  const n = pts.length, cz = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n, lay = (f: number, x: number, tint: Hex): TrackKit => k.add(cutout(pts.map(([z, y]): P2 => [-(cz + (z - cz) * f), cy + (y - cy) * f])), { mat: SHEET, at: [x, 0, 0], rot: [0, 90, 0], tint }); lay(1, 0, edge); lay(0.8, 0.04, c); lay(0.8, -0.04, c);
}

function goldfish(k: TrackKit, v: number, color?: Hex): void {
  const c = color ?? (['#ff8f2e', '#ff5f52', '#ffcf3a'] as const)[v], W: Hex = '#fff6ea', light = sunny(c, 0.4), at = (f: number): Hex => mix(c, light, f);
  banded(k, [[0.02, -2], [0.5, -1.55], [1.15, -0.75], [1.5, 0.2], [1.34, 1.1], [0.8, 1.75], [0, 2]], v === 1 ? [c, W, W, c, W, c] : [c], { sides: 12, scale: [0.82, 1, 1] }); k.ball(1.34, { mat: GLOSS, at: [0, -0.5, 0.3], scale: [0.86, 1, 1.12], seg: 10, tint: W });
  for (const q of [-1, 1]) {
    k.ball(0.52, { mat: GLOSS, at: [q * 0.8, 0.5, 1.12], seg: 7, tint: c }); eye(k, [q * 0.95, 0.54, 1.25], aim(q * 58, 6), 0.56, { look: [q * -0.2, 0.1], pupil: 0.58 }); k.add(bead(0.24, 0.05, 6), { mat: PAINT, at: [q * 0.92, -0.15, 1.38], rot: aim(q * 52, 0), tint: '#ff8a8a' });
    k.add(leaf(1.5, 1, { seg: 3, wide: 0.66, round: 0.7, droop: -20 }), { mat: SHEET, at: [q * 1.08, -0.35, 0.55], rot: aim(180 - q * 42, -14, q * 60), tint: at(0.6) }); k.add(leaf(1.2, 0.8, { seg: 2, wide: 0.66, round: 0.6 }), { mat: SHEET, at: [q * 0.5, -1.5, -0.2], rot: aim(180 - q * 20, -48, q * 70), tint: at(0.8) });
    k.group({ rot: [0, q * 90, 0] }, () => { for (const [z, y] of [[0.1, 0.62], [-0.55, 0.5], [-0.2, 0.05], [-0.85, 0], [0.45, 0.12]]) k.add(onto(stroke(0.33, 190, 350, 0.1, 5), [0, 0, 0], [1.95, 1.5, 1.23], [-q * z, y], 0.05), { mat: PAINT, tint: deep(c, 0.18) }); }); // a few scales will do
  }
  k.torus(0.25, 0.13, { mat: GLOSS, at: [0, -0.1, 1.92], rot: [90, 0, 0], seg: 8, sides: 5, tint: mix(c, '#ff7f8f', 0.5) }); k.add(bead(0.2, 0.03, 6), { mat: PAINT, at: [0, -0.1, 1.97], tint: '#8a2f3a' });
  fins(k, supple([[0.9, 1.1], [0.55, 2.3], [-0.5, 2.75], [-1.5, 2.2], [-1.35, 0.8]]), at(0.55), c);
  for (const q of [-1, 1]) k.group({ at: [0, 0, -1.5], rot: [0, q * 17, 0] }, () => fins(k, supple([[0.35, 0.4], [-0.9, 0.95], [-2.4, 2.3], [-3.8, 2.75], [-4.3, 1.9], [-3.5, 0.75], [-2.9, 0], [-3.3, -0.85], [-3.8, -1.9], [-3.1, -2.4], [-1.9, -1.6], [-0.8, -0.8], [0.35, -0.4]]), at(0.6), c)); // more tail than sense
}

/** 0 clownfish, 1 angelfish, 2 blue tang. */
function reefFish(k: TrackKit, v: number, color?: Hex): void {
  const c = color ?? (['#ff8a2b', '#ffd93b', '#3a78e8'] as const)[v], dark = (['#43304f', '#5a3f9a', '#27336e'] as const)[v], W: Hex = '#fffaf0', Y: Hex = '#ffd23b', S: V3 = ([[0.52, 0.84, 1.06], [0.38, 1.16, 0.94], [0.44, 1, 1.04]] as const)[v] as V3;
  banded(k, [[0.04, -2.05], [0.62, -1.55], [1.15, -1], [1.5, -0.5], [1.72, 0], [1.68, 0.5], [1.35, 1.05], [0.85, 1.5], [0, 1.95]], [[c, W, c, W, c, W, c, c], [c, dark, c, c, dark, c, dark, c], [Y, c, dark, dark, c, dark, c, c]][v], { sides: 12, scale: S });
  if (v === 1) { fins(k, [[0.7, 1.7], [0.2, 2.6], [-1.6, 4.4], [-3, 4.7], [-1.5, 3.1], [-1.3, 1]], c, dark); fins(k, [[0.7, -1.6], [0, -2.5], [-1.6, -4.1], [-3, -4.4], [-1.5, -2.9], [-1.3, -1]], c, dark); } else { fins(k, [[0.8, 1.05 + v * 0.2], [0.55, 1.95 + v * 0.1], [-0.4, 2.1 + v * 0.1], [-1.35, 1.75], [-1.5, 0.7]], c, dark); fins(k, [[0.3, -1.3], [-0.1, -1.9], [-1.1, -1.75], [-1.4, -0.7]], c, dark); }
  fins(k, [[-1.75, 0.3], [-2.9, 1.3 + v * 0.1], [-3.2, 0.7], [-2.8, 0], [-3.2, -0.7], [-2.9, -1.3 - v * 0.1], [-1.75, -0.3]], v === 2 ? Y : c, dark);
  for (const q of [-1, 1]) { const x = [0.68, 0.49, 0.57][v]; eye(k, [q * (x - 0.04), 0.32, 1.06], aim(q * 66, 4), 0.46, { look: [q * -0.15, 0], pupil: 0.56, lid: v === 1 ? 0.4 : 0, skin: dark }); k.add(leaf(1.1, 0.85, { seg: 3, wide: 0.6, round: 0.8 }), { mat: SHEET, at: [q * (x + 0.12), -0.3, 0.35], rot: aim(180 - q * 48, -8, q * 72), tint: v === 2 ? Y : sunny(c, 0.35) }); }
  k.torus(0.2, 0.11, { mat: GLOSS, at: [0, -0.12, 1.95 * S[2] - 0.04], rot: [90, 0, 0], seg: 8, sides: 5, tint: v === 2 ? dark : mix(c, '#ff7f8f', 0.45) });
}

export function fish(k: TrackKit, at: V3, o: PropOpts & { kind?: 'gold' | 'reef'; color?: Hex } = {}): void {
  const sort = o.kind ?? 'gold', v = kind(o, 3); put(k, `fish-${sort}${v}${o.color ?? ''}`, at, o, () => (sort === 'gold' ? goldfish : reefFish)(k, v, o.color));
}

export function jellyfish(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; len?: number } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#ff8fcb', '#6fd0ff', '#b993ff'] as const)[v], L = o.len ?? 9;
  put(k, `jelly${v}${c}${L}`, at, o, (r) => { // the origin is the middle of its hem, so the bell keeps still while the arms wave
    const lit = mix(c, '#fff8d9', 0.65), W = 3.4;
    const rib = (x: number, z: number, l: number, w: number, curl: number, ph: number, tint: Hex, n = 7): void => { k.add(patch(curl ? 2 : 1, n, (u, e) => { const t = 1 - e, s = (u - 0.5) * w * (1 - t * 0.7), a = ph + t * 1.6, q = curl * Math.sin(t * 17 + ph) * (u - 0.5) * 2; return [x * (1 + t * 0.1) + Math.sin(t * 5 + ph) * 0.45 * t + Math.cos(a) * s + Math.sin(a) * q, -t * l, z * (1 + t * 0.1) + Math.cos(t * 4 + ph) * 0.45 * t - Math.sin(a) * s + Math.cos(a) * q]; }, w, l), { mat: JELLY, tint }); };
    for (let i = 0; i < 4; i++) { const a = i * 90 + 45; rib(sin(a) * 0.9, cos(a) * 0.9, L * r.range(0.7, 0.9), 1.5, 0.3, r.range(0, 6), i % 2 ? lit : mix(c, '#ffffff', 0.25), 11); } for (let i = 0; i < 8; i++) { const a = i * 45 + 12; rib(sin(a) * W * 0.86, cos(a) * W * 0.86, L * r.range(0.65, 1), 0.62, 0, r.range(0, 6), i % 2 ? c : lit); }
    for (let i = 0; i < 16; i++) { const a = i * 22.5; k.add(leaf(i % 2 ? 1.15 : 0.85, 1.5, { seg: 3, round: 1, wide: 0.6, base: 0.85, droop: 20 }), { mat: SHEET, at: [sin(a) * W * 0.95, 0.12, cos(a) * W * 0.95], rot: aim(a, -58), tint: i % 2 ? lit : mix(c, '#ffffff', 0.3) }); } // a petticoat
    k.add(turned([[W * 0.8, -0.35], [W * 0.97, -0.05], [W, 0.9], [W * 0.92, 2.1], [W * 0.66, 3.25], [W * 0.32, 3.85], [0, 4]], { sides: 18, warp: (a, y) => 1 + Math.max(0, 0.9 - y) * 0.09 * Math.cos(a * 9) }), { mat: JELLY, tint: c });
    for (const [a, e, s] of [...Array.from({ length: 7 }, (_, i) => [i * 51.4 + 26, i % 2 ? 46 : 50, i % 2 ? 0.4 : 0.55]), [0, 90, 0.6]]) k.add(bead(s, 0.05, 8), { mat: GLOW, at: [sin(a) * cos(e) * W * 1.06, sin(e) * 4.05, cos(a) * cos(e) * W * 1.06], rot: aim(a, e), tint: lit });
    face(k, [0, 1.35, W + 0.02], [-6, 0, 0], 1.05, (['happy', 'sleep', 'wow'] as const)[v], { dome: 3, cheek: '#ff7fa8' });
  });
}

export function starfish(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#ff8450', '#f0629c', '#ffb52e'] as const)[v];
  put(k, `starfish${v}${c}`, at, o, (r) => { if (v === 2) k.add(mound(r, 5.6, 3.3, 4.6, { sides: 10, rows: 3 }), { mat: SAND, at: [0.2, -0.05, -2], tint: '#ffffff' }); k.group(v === 2 ? { at: [0, 2.42, -0.7], rot: [60, 0, 4] } : {}, () => { // 2 sits on the beach like everybody else
    const curl = [0.3, -0.34, 0][v], P = (a: number, t: number, lift = 0): V3 => { const R = 3.9 * (0.36 + 0.64 * Math.abs(Math.sin(a * 2.5)) ** 1.35), b = a + curl * t * t, up = v === 2 ? 0.9 * t * t * Math.max(0, Math.cos(a)) : 0; return [Math.sin(b) * R * t, 1.3 * (1 - t ** 1.7) ** 0.75 + lift + up, Math.cos(b) * R * t]; };
    k.add(patch(30, 4, (u, e) => P(u * TAU, 1 - e), 12, 4), { mat: GLOSS, tint: c }); k.add(patch(30, 1, (u, e) => { const p = P(-u * TAU, 1 - e); return [p[0], (1 - e) * p[1], p[2]]; }), { mat: GLOSS, tint: deep(c, 0.1) });
    for (let i = 0; i < 5; i++) for (const [t, s] of [[0.5, 0.27], [0.66, 0.21], [0.81, 0.15]]) k.add(bead(s, 0.09, 6), { mat: PAINT, at: P(((i + 0.5) / 5) * TAU, t, -0.02), rot: UP, tint: mix(c, '#fff3d0', 0.65) }); face(k, [0, 1.3, 0.1], UP, 0.86, (['happy', 'sleep', 'smug'] as const)[v], { cheek: mix(c, '#ff4f6f', 0.5) });
  }); });
}

/** One half of a scallop: ribs fanning up from the hinge at the origin, hollow behind. Three bands of colour. */
function fan(k: TrackKit, R: number, deepness: number, c: Hex, n = 7, wide = 64): void {
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) k.add(patch(2, j ? 1 : 2, (u, w) => { const v = (j + w) / 3, a = (((i + u) / n) * 2 - 1) * wide, b = 1 - (2 * u - 1) ** 2, q = R * v * (1 + 0.07 * b * v); return [sin(a) * q * 1.04, cos(a) * q, deepness * Math.sin(Math.PI * Math.min(1, v * 0.97 + 0.03) ** 0.75) * (1 - 0.25 * (((i + u) / n) * 2 - 1) ** 2) + 0.05 * R * b * v]; }), { mat: SHEET, tint: mix(mix(c, '#fff6e6', [0.72, 0.4, 0.05][j]), c, i % 2 ? 0.16 : 0) });
}

export function shell(k: TrackKit, at: V3, o: PropOpts & { kind?: 'fan' | 'spiral' | 'clam'; color?: Hex } = {}): void {
  const sort = o.kind ?? 'fan', v = kind(o, 3), c = o.color ?? (['#ff9a8a', '#ffb45e', '#c79bf0'] as const)[v];
  put(k, `shell-${sort}${v}${c}`, at, o, (r) => {
    if (sort === 'fan') { k.group({ at: [0, 0.3, 0.2], rot: [-14, 0, [-7, 6, 0][v]] }, () => { fan(k, 5.4, 1.25, c); k.group({ rot: [0, 180, 0] }, () => fan(k, 5.4, 0.9, mix(c, '#fff6e6', 0.3))); k.add(puff([[-1.7, -0.35], [-1.35, 0.95], [0, 1.3], [1.35, 0.95], [1.7, -0.35]], 0.42), { mat: PAINT, at: [0, 0, 0.05], tint: mix(c, '#fff6e6', 0.6) }); const p: V3 = [[2.1, -2.2, 1.9][v], 4.1, 1.12]; k.add(puff(rosette(5, 1.05, 0.46, 0.3), 0.26), { mat: PAINT, at: p, rot: [-12, p[0] * 6, 0], tint: v === 1 ? '#ff6f91' : '#ffb52e' }); }); return; } // with somebody who lives there
    if (sort === 'spiral') { // a whelk on its side, painted along the spiral; seed 1 is let to a hermit crab
      const S = (f: number, t: number): V3 => { const a = t * TAU * 4.1, R = 1.62 * (1 - t) ** 1.2 + 0.05, q = 1.9 * (1 - t) ** 1.25 + R * cos(f); return [Math.cos(a) * q, 5.6 * t ** 0.82 + R * sin(f) * 1.1, -Math.sin(a) * q]; }, pale = mix(c, '#fff6e6', 0.78); k.group({ at: [-0.8, 2.8, 0], rot: [0, 0, -62], scale: 0.86 }, () => {
        for (const [i, [f0, f1]] of ([[155, 78], [78, 34], [34, -22], [-22, -60], [-60, -155]] as P2[]).entries()) k.add(patch(i === 0 || i > 3 ? 2 : 1, 32, (u, w) => S(f0 + (f1 - f0) * u, w ** 1.15), 1.5, 20), { mat: GLOSS, tint: i % 2 ? pale : c });
        for (let i = 0; i < 7; i++) { const t = 0.03 + i * 0.034, p = S(56, t), a = (t * TAU * 4.1) / RAD; k.cone(0.34 - i * 0.02, 0.95 - i * 0.06, { mat: GLOSS, at: [p[0] * 0.95, p[1] - 0.1, p[2] * 0.95], rot: [48, a + 90, 0], sides: 5, tint: pale }); } // horns, for looking important
        k.add(turned([[0, -4.2], [0.5, -4.05], [1.05, -3.1], [2.3, -2], [3.15, -1], [2.95, 0.4], [0, 1.4]], { sides: 12, bend: (y) => [y < -2 ? (y + 2) * 0.22 : 0, 0] }), { mat: GLOSS, tint: c }); k.ball(1.66, { mat: GLOSS, at: [1.9, 0, 0], scale: [1, 1.1, 1], seg: 9, tint: c });
        k.group({ at: [0.1, -1.25, 3.05], rot: [22, 0, 4], scale: [1.05, 1.6, 1] }, () => { k.add(turned([[0.6, -1.7], [1.35, 0]], { sides: 12 }), { mat: GLOSS, rot: [90, 0, 0], tint: c }); k.torus(1.2, 0.34, { mat: GLOSS, rot: [90, 0, 0], seg: 12, sides: 5, tint: pale }); k.add(bead(1.2, 0.14, 12), { mat: PAINT, tint: v === 1 ? INKY : '#ff7f96' }); if (v !== 1) k.add(bead(0.72, 0.06, 10), { mat: PAINT, at: [0.1, 0.1, 0.12], tint: '#d9506e' }); }); // with a trumpet of a lip
      }); if (v === 1) k.group({ at: [-1.6, 2.2, 2.6] }, () => { for (const q of [-1, 1]) { k.tube([[q * 0.3, 0, 0], [q * 0.46, 0.75, 1.1]], 0.14, { mat: GLOSS, sides: 5, step: 0.6, tint: '#f2743a' }); eye(k, [q * 0.5, 0.98, 1.15], aim(q * 6, 6), 0.5, { look: [q * -0.2, 0] }); k.ball(0.72, { mat: GLOSS, at: [q * 0.95, -0.7, 0.85], scale: [0.8, 0.62, 1.15], rot: [0, q * -22, 0], seg: 7, tint: '#f2743a' }); for (const e of [-1, 1]) k.cone(0.3, 0.85, { mat: GLOSS, at: [q * 0.76 + e * 0.2, -0.7, 1.45], rot: [90, e * 12 - q * 16, 0], sides: 5, tint: '#ff9052' }); } }); // to let, no dogs
      hitCyl(k, 2.9, 4.8, [-0.7, 0, 0], { r2: 2 }); return;
    }
    const open = [44, 30, 56][v]; k.group({ at: [0, 1.75, -3], rot: [90, 0, 0] }, () => fan(k, 6, 1.6, c, 7, 58)); k.group({ at: [0, 1.95, -3], rot: [-90 + open, 180, 0] }, () => fan(k, 6, 1.6, c, 7, 58)); // clam: a mouth with something to say
    k.add(patch(16, 2, (u, e) => { const a = (u * 2 - 1) * 66, q = 5.4 * (0.35 + 0.65 * (1 - e)), w = Math.sin(u * TAU * 5) * 0.28 * (1 - e); return [sin(a) * q * 1.02, 1.62 + w + e * 0.35, -3 + cos(a) * q]; }), { mat: SHEET, tint: '#ff86a0' }); k.ball(1.3, { mat: GLOSS, at: [0, 2.7, 0.1], seg: 12, tint: '#fff4fb' });
    if (v !== 1) for (const q of [-1, 1]) eye(k, [q * 1.35, 3.1 + open * 0.028, -0.95 + (56 - open) * 0.02], aim(q * 8, 6), 0.85, { look: [q * -0.3, -0.6], lid: 0.2, skin: '#ff86a0' }); hitCyl(k, 3.6, 1.7, [0, 0, 0]); hitBox(k, 7, 5.6 * sin(open), 1, [0, 1.6, -3.2]);
  });
}

export function coral(k: TrackKit, at: V3, o: PropOpts & { kind?: 'branch' | 'brain' | 'fan' | 'tube'; color?: Hex } = {}): void {
  const sort = o.kind ?? 'branch', v = kind(o, 3), c = o.color ?? { branch: ['#ff5f6d', '#ffa03c', '#ff86c0'], brain: ['#5fc4a4', '#f0a0c8', '#f2c14e'], fan: ['#b06ae0', '#ff7a5c', '#f25f9a'], tube: ['#ffb42e', '#58b7e8', '#e86ab0'] }[sort][v] as Hex;
  put(k, `coral-${sort}${v}${c}`, at, o, (r) => {
    if (sort === 'branch') {
      const id = 0.41, on = (a: number, d: number, y: number): V3 => [sin(a) * d, y, cos(a) * d], spin = r.range(0, 360); // one soft body: no ink where the arms join
      for (let i = 0; i < 4; i++) k.tube([on(spin + i * 90, 0.45, -0.3), on(spin + i * 90, 0.9, 1.7), on(spin + i * 90, 1.7, 3.6)], (t) => 0.9 - t * 0.3, { mat: GLOSS, id, sides: 6, step: 1.9, tint: c });
      for (let i = 0; i < 13; i++) { // thirteen tips spread over a dome, each growing from the nearest stem: no two of them ever look like a pair of fists
        const t = (i + 0.5) / 13, a = i * 137.5 + r.range(-8, 8), d = Math.sqrt(t) * 4.3, y = 7.7 - 4.6 * t ** 1.6 + r.range(-0.4, 0.4), s = spin + Math.round((a - spin) / 90) * 90, e = on(a, d, y), j = t < 0.45 ? on(s, 1.65, 3.4) : on(s, 1.1, 2.2);
        k.tube([j, [j[0] + (e[0] - j[0]) * 0.62, j[1] + (y - j[1]) * 0.42, j[2] + (e[2] - j[2]) * 0.62], e], (u) => 0.62 - u * 0.2, { mat: GLOSS, id, sides: 5, step: 1.9, tint: sunny(c, 0.12) }); k.ball(0.64, { mat: GLOSS, at: e, seg: 7, tint: mix(c, '#fff3d6', 0.5) });
      } k.add(mound(r, 4.6, 0.9, 4.2, { sides: 9, rows: 2 }), { mat: SAND }); hitCyl(k, 1.6, 4.6, [0, 0, 0], { sides: 6, r2: 2.6 });
    } else if (sort === 'brain') { // somebody has thought about it for a long time
      const R = 3.9, H = 3.4, f = lumps(r, 0.12), on = (a: number, e: number, lift: number): V3 => { const n: V3 = [Math.sin(a) * cos(e), sin(e), Math.cos(a) * cos(e)], q = f(...n); return [n[0] * R * q + n[0] * lift, n[1] * H * q + n[1] * lift, n[2] * R * q + n[2] * lift]; }; k.add(patch(16, 5, (u, w) => on(u * TAU, -4 + w * 94, 0), 20, 6), { mat: GLOSS, tint: c });
      for (const [j, n] of [7, 6, 5, 4, 2].entries()) { const e0 = 9 + j * 16.5, ph = r.range(0, 6), wave = (a: number): number => e0 + (6.4 + 2.6 * Math.sin(a * 2 + j)) * Math.sin(a * n + ph + 0.7 * Math.sin(a * 3 + j)); k.add(patch(n * 8, 1, (u, w) => on(u * TAU, wave(u * TAU) + (w - 0.5) * 5.4, 0.05), 20, 0.4), { mat: PAINT, tint: dusk(c, 0.36) }); } hitCyl(k, 3.7, 2.4, [0, 0, 0], { mat: GLOSS, r2: 2.6 }); k.ball(3.6, { mat: GLOSS, at: [0, 0, 0], scale: [1, 0.92, 1], seg: 8, part: 0.5, only: 'collision' });
    } else if (sort === 'fan') { // lace: bars and rungs, with the sea showing through
      const bow = (s: Shape): Shape => { for (let i = 0; i < s.p.length; i += 3) s.p[i + 2] += 0.045 * s.p[i] * s.p[i]; return s; }, n = 9, A = (i: number): number => (i - (n - 1) / 2) * 17.5, rim = (a: number): number => 8 + 0.5 * Math.sin(a * 0.09 + v) - (a / 70) ** 2 * 1.1 - Math.max(0, Math.abs(a) - 58) ** 2 * 0.009, edge = (i: number): number => rim(A(i));
      const spot = (a: number, q: number): P2 => [sin(a) * q, 1 + cos(a) * q]; const out: P2[] = [[-0.4, 0], [0.4, 0]]; for (let i = n * 4; i >= 0; i--) { const a = (i / (n * 4) - 0.5) * 2 * 76; out.push(spot(a, rim(a) * (0.93 + 0.07 * Math.abs(cos(((a - 8.75) * 180) / 17.5))))); }
      const holes: P2[][] = []; for (let i = 0; i < n - 1; i++) for (let j = i % 2 ? 1 : 0, q = 1.9 + (i % 2) * 0.5; q < Math.min(edge(i), edge(i + 1)) - 1.7; j++, q += 1.42) { const a = A(i) + 8.75, w = 5.6 * Math.min(1, 0.62 + q * 0.06), s = (k2: number, e: number): P2 => spot(a + k2 * w, q + e); holes.push([s(0, 0), s(1, 0.42), s(0.7, 1.02), s(0, 1.16), s(-0.7, 1.02), s(-1, 0.42)]); } k.add(bow(cutout(out, holes)), { mat: PLANT, tint: c });
      for (const i of [1, 3, 4, 5, 7]) { const a = A(i); k.tube([[0, -0.1, 0.02], [spot(a, 3)[0], spot(a, 3)[1], 0.045 * spot(a, 3)[0] ** 2], [spot(a, edge(i) * 0.86)[0], spot(a, edge(i) * 0.86)[1], 0.045 * spot(a, edge(i) * 0.86)[0] ** 2]], (t) => 0.42 - t * 0.34, { mat: PLANT, sides: 5, step: 1.8, tint: deep(c, 0.16) }); }
    } else { // a small organ; somebody lives in the tallest pipe
      const N = 7; for (let i = 0; i < N; i++) { const a = i * 137.5, d = i ? 0.9 + i * 0.32 : 0, h = [7.4, 5.6, 4.6, 6.2, 3.4, 4.2, 2.6][i], w = [1, 0.92, 0.95, 0.8, 0.85, 0.75, 0.7][i]; k.group({ at: [sin(a) * d, -0.2, cos(a) * d], rot: [cos(a) * d * 3.4, 0, -sin(a) * d * 3.4], scale: [w, 1, w] }, () => { k.add(turned([[0.8, 0], [0.8, h * 0.4], [0.95, h * 0.75], [1.24, h - 0.25], [1.24, h], [0.88, h - 0.02], [0.78, h - 0.8]], { sides: 8, warp: (q, y) => 1 + 0.05 * Math.sin(y * 2.4 + i + q) }), { mat: GLOSS, tint: i % 2 ? c : mix(c, '#fff0b8', 0.28) }); k.add(disc(0.82, 8), { mat: PAINT, at: [0, h - 0.75, 0], tint: deep(c, 0.62) }); if (!i) for (const q of [-1, 1]) eye(k, [q * 0.38, h + 0.06, 0.3], aim(q * 8, 14), 0.4, { look: [q * -0.3, 0.1] }); }); }
      hitCyl(k, 1.9, 4.6, [0, 0, 0]);
    }
  });
}

export function seaweed(k: TrackKit, at: V3, o: PropOpts & { h?: number; color?: Hex } = {}): void {
  const v = kind(o, 4), h = o.h ?? 14, c = o.color ?? (['#5fb35a', '#cdb438', '#c0589a', '#3f9e84'] as const)[v];
  put(k, `weed${v}${h}${c}`, at, o, (r) => {
    if (v % 2 === 0) for (let i = 0; i < 7; i++) { const a = i * 51 + r.range(-20, 20), d = r.range(0.6, 1.7), l = h * r.range(0.55, 1), ph = r.range(0, 6), w = r.range(1, 1.5), lean = r.range(0.8, 3), y = r.range(-0.7, 0.7); const t0 = r.pick([c, sunny(c, 0.3), deep(c, 0.18)]); for (const e of [-1, 1]) k.add(patch(1, 11, (u, t) => { const s = e * (e > 0 ? u : 1 - u) * w * (0.35 + 0.5 * Math.sin(Math.PI * t ** 0.8)) * (1 - t ** 7), q = lean * t * t * 0.6, m = Math.sin(t * 8.5 + ph) * 0.85 * Math.min(1, t * 1.8) + s, f = -0.22 * Math.abs(s); return [sin(a) * d + Math.cos(y) * m + Math.sin(y) * (q + f), t * l, cos(a) * d - Math.sin(y) * m + Math.cos(y) * (q + f)]; }, w, l), { mat: WEED, tint: e > 0 ? t0 : mix(t0, '#ffffff', 0.16) }); } // ribbons, each waving in its own plane: like that they never throw a shadow on themselves
    else for (const [x, z, q] of [[0, 0, 1], [1.6, 0.8, 0.72], [-1.5, 0.5, 0.56]]) { const l = h * q, ph = r.range(0, 6), P = (t: number): V3 => [x + Math.sin(t * 5 + ph) * 0.7 * t, t * l, z + Math.cos(t * 4 + ph) * 0.5 * t]; k.tube([0, 0.25, 0.5, 0.75, 1].map(P), (t) => 0.17 - t * 0.09, { mat: WEED, sides: 4, step: l / 7, tint: deep(c, 0.15) }); const n = Math.round(l * 0.72); for (let i = 0; i < n; i++) { const t = 0.08 + (i / n) * 0.92, p = P(t), a = i * 180 + r.range(-28, 28) + 90; k.add(leaf(3.4 * (1.15 - t * 0.5), 1.7, { seg: 3, droop: -34, wide: 0.5, round: 0.5 }), { mat: WEED, at: p, rot: aim(a, r.range(12, 34), r.range(-30, 30)), tint: i % 2 ? c : sunny(c, 0.3) }); if (i % 2 === 0) k.ball(0.42, { mat: WEED, at: [p[0] + sin(a) * 0.4, p[1], p[2] + cos(a) * 0.4], seg: 5, tint: sunny(c, 0.6) }); } } // kelp with its little floats
  });
}

export function anemone(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; power?: number; guest?: boolean } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#ff86b0', '#8fdc7a', '#b58cf5'] as const)[v], guest = o.guest ?? v === 0;
  put(k, `anemone${v}${c}${o.power ?? ''}${guest}`, at, o, (r) => {
    k.add(turned([[2.5, -0.1], [2.15, 0.35], [2, 1.2], [2.5, 2.1], [2.1, 2.5], [0, 2.4]], { sides: 12, warp: (a, y) => 1 + (y < 1.5 ? 0.06 : 0) * Math.cos(a * 6) }), { mat: WEED, tint: dusk(c, 0.3) });
    for (const [n, d, e, l, tint] of [[4, 0.6, 78, 3.7, mix(c, '#ffffff', 0.3)], [6, 1.4, 58, 3.6, mix(c, '#ffffff', 0.12)], [8, 2.05, 28, 3.5, c]] as const) for (let i = 0; i < n; i++) { // three rows of arms, each letting go outward and curling up again
      const a = (i / n) * 360 + d * 50 + r.range(-8, 8); if (guest && d > 1 && Math.abs((((a - 14) % 360) + 540) % 360 - 180) < (d > 2 ? 30 : 44)) continue; const P: V3[] = [[sin(a) * d, 2.2, cos(a) * d]]; for (const [u, s] of [[14, 0.4], [-20, 0.35], [40, 0.32]]) { const p = P[P.length - 1], up = Math.min(88, e + u), q = l * s; P.push([p[0] + sin(a) * cos(up) * q, p[1] + sin(up) * q, p[2] + cos(a) * cos(up) * q]); }
      k.tube(P, (s) => 0.44 - s * 0.16, { mat: WEED, sides: 4, step: l / 3, tint }); k.add(turned([[0.2, -0.3], [0.46, 0.05], [0.32, 0.42], [0, 0.52]], { sides: 5 }), { mat: WEED, at: P[3], tint: mix(c, '#fff6d8', 0.72) });
    }
    if (guest) k.group({ at: [0.2, 3.7, 1.7], rot: [-10, 24, 0], scale: 0.8 }, () => reefFish(k, 0)); // the landlord
    hitCyl(k, 2.5, 3, [0, 0, 0], { mat: WEED, surf: o.power ? { type: 'bounce', power: o.power } : { type: 'soft' } });
  });
}

/** Outline of a cat's head, 2 wide, chin at -0.85. */
const CATHEAD: P2[] = [[-1, 0.1], [-0.95, 1.15], [-0.4, 0.72], [0.4, 0.72], [0.95, 1.15], [1, 0.1], [0.75, -0.55], [0, -0.85], [-0.75, -0.55]];

export function treasureChest(k: TrackKit, at: V3, o: PropOpts & { open?: boolean; color?: Hex } = {}): void {
  const open = o.open ?? true, c = o.color ?? '#b8743e', gold: Hex = '#ffc93a';
  put(k, `chest${c}${open}`, at, o, (r) => {
    const W = 9.6, D = 6.6, H = 4.4, rim = (z: number, y: number): void => { k.box(W + 0.4, 0.55, 0.5, { mat: GLOSS, at: [0, y, z], tint: gold }); }; for (let i = 0; i < 3; i++) k.box(W - 0.8 + i * 0.35, H / 3 + 0.02, D - 0.6 + i * 0.26, { mat: PAINT, at: [0, (i * H) / 3, 0], tint: [deep(c, 0.14), c, sunny(c, 0.16)][i] });
    for (const x of [-3.2, 3.2]) { k.box(1.05, H, D + 0.3, { mat: GLOSS, at: [x, 0, 0], tint: gold }); for (const y of [0.55, 1.9]) k.add(bead(0.26, 0.16, 6), { mat: GLOSS, at: [x, y, D / 2 + 0.15], tint: '#fff0a8' }); } rim(D / 2 - 0.1, H - 0.5); rim(-D / 2 + 0.1, H - 0.5); for (const q of [-1, 1]) k.box(0.5, 0.55, D, { mat: GLOSS, at: [q * (W / 2 - 0.05), H - 0.5, 0], tint: gold });
    k.group({ at: [0, H - 1.45, D / 2 + 0.28], scale: 1.15 }, () => { k.extrude(CATHEAD, 0.3, { mat: GLOSS, tint: '#ffe07a' }); k.add(bead(0.24, 0.02, 7), { mat: PAINT, at: [0, 0.12, 0.17], tint: INKY }); k.add(cutout([[-0.1, 0], [0.1, 0], [0.2, -0.5], [-0.2, -0.5]]), { mat: PAINT, at: [0, 0.05, 0.18], tint: INKY }); }); // the key is a whisker
    const P = (e: number, q: number, b: number): V3 => [e * W * 0.5, sin(b) * D * 0.4 * q + (q - 1) * 0.6, D / 2 - cos(b) * (D / 2) * q];
    k.group({ at: [0, H + 0.02, -D / 2], rot: [open ? -104 : -5, 0, 0] }, () => { // the lid: half a barrel, lined with velvet
      for (let i = 0; i < 5; i++) k.add(patch(1, 1, (u, w) => P((2 * u - 1) * 0.985, 1, 180 * (1 - (i + w) / 5))), { mat: PAINT, tint: i % 2 ? c : sunny(c, 0.14) }); k.add(patch(1, 6, (u, w) => P((2 * u - 1) * 0.94, 0.9, 180 * w)), { mat: PAINT, tint: '#c9364f' });
      for (const q of [-1, 1]) { const arc = Array.from({ length: 7 }, (_, i): P2 => { const p = P(0, 1, i * 30); return [-p[2], p[1]]; }); k.add(cutout(arc), { mat: SHEET, at: [q * W * 0.4925, 0, 0], rot: [0, 90, 0], tint: deep(c, 0.12) }); k.add(patch(1, 6, (u, w) => { const p = P(0, 1.05, 180 * (1 - w)); return [q * 3.2 + (u - 0.5) * 1.05, p[1], p[2]]; }), { mat: SHEET, tint: gold }); k.box(0.5, 0.5, D, { mat: GLOSS, at: [q * (W / 2 - 0.05), 0, D / 2], tint: gold }); } rim(D - 0.1, 0); rim(0.1, 0);
    });
    const coin = (p: V3, rot: V3): TrackKit => k.cyl(0.72, 0.18, { mat: GLOSS, at: p, rot, sides: 7, tint: r.pick([gold, '#ffe07a', '#f7b02c']) });
    if (open) { // what cats bury: fish, yarn, and a little gold for show
      k.add(mound(r, W + 0.9, 2.3, D + 0.6, { sides: 18, rows: 3, square: 0.92, lump: 0.2, flat: 0.12 }), { mat: GLOSS, at: [0, H - 0.25, 0], tint: '#f9b92f' }); for (let i = 0; i < 15; i++) { const a = i * 137.5, t = Math.sqrt((i + 0.5) / 15) * 0.8; coin([sin(a) * t * 4.2, H + 0.02 + 2.1 * (0.5 + 0.5 * Math.cos(Math.PI * t)) ** 0.8, cos(a) * t * 2.7], [cos(a) * t * 60 + r.range(-20, 20), 0, -sin(a) * t * 40 + r.range(-20, 20)]); }
      minnow(k, [-2.4, H + 2, 0.7], [-58, 30, 0], 1.7, '#ffd75a'); minnow(k, [0.2, H + 3, -0.6], [-74, -20, 0], 1.9, '#ffc02e'); minnow(k, [-3.6, H + 0.9, 1.8], [-24, -60, 0], 1.3, '#ffd75a'); k.ball(1.25, { mat: YARN, at: [2.7, H + 1.7, 0.4], seg: 11, tint: '#ff7f9a' }); k.tube([[3.6, H + 1.1, 1.2], [4.1, H + 0.55, 2.6], [4.0, H - 0.6, 3.6], [4.5, H - 2.2, 3.75], [4.2, H - 3.1, 3.7]], 0.1, { mat: PAINT, sides: 4, step: 0.9, tint: '#ff7f9a' });
      for (const [x, y, z, t] of [[-1.5, 1.45, 1.9, '#fff4fb'], [2, 0.95, 2.5, '#ffe3f1'], [-4, 1, -0.6, '#fff4fb']] as const) k.ball(0.55, { mat: GLOSS, at: [x, H + y, z], seg: 8, tint: t }); crown(k, [0.35, H + 1.55, 1.7], [24, 0, -14], 1.3); for (const [x, z] of [[-2.2, 4.7], [-1, 5.3], [3, 5]]) coin([x, 0.02, z], [r.range(-6, 6), 0, 0]);
    } else { for (let i = 0; i <= 10; i++) { const t = i / 5 - 1; k.ball(0.33, { mat: GLOSS, at: [-1.15 + t * 1.65, H - 0.1 - 1.75 * (1 - t * t), D / 2 + 0.5], seg: 6, tint: i === 5 ? '#ffb3d0' : '#fff8f0' }); } k.group({ at: [3.4, 0.16, D / 2 + 1.7], rot: [6, 0, 9] }, () => k.cyl(0.62, 0.16, { mat: GLOSS, sides: 10, tint: '#ffc93c' })); } // closed in a hurry
    hitBox(k, W, H + (open ? 0.7 : 2.4), D, [0, 0, 0], { mat: GLOSS }); if (open) hitBox(k, W, D - 0.6, 2.6, [0, H, -D / 2 - 1.1]);
  });
}

// --------------------------------------------------------------------------------------------- garden things

const WOOD: Hex = '#dba56a', RIND: Hex = '#fff6ea';

export function wateringCan(k: TrackKit, at: V3, o: Loose & { color?: Hex } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#36a9b5', '#f5b13a', '#ea6480'] as const)[v];
  putLoose(k, `can${v}${c}`, at, o, { radius: 2.4, height: 5, sound: 'metal' }, () => {
    const light = sunny(c, 0.4), R = (y: number): number => 2.32 - y * 0.075; k.add(turned([[0, 0.02], [2.2, 0], [2.32, 0.25], [2.06, 3.35], [2.1, 3.55], [1.8, 3.6]], { sides: 14 }), { mat: GLOSS, tint: c }); for (const y of [0.35, 2.75]) k.add(turned([[R(y) - 0.04, y], [R(y) + 0.13, y + 0.08], [R(y) + 0.11, y + 0.34], [R(y) - 0.04, y + 0.42]], { sides: 14 }), { mat: GLOSS, tint: light });
    k.add(disc(1.9, 12), { mat: PAINT, at: [0, 3.48, 0], tint: deep(c, 0.55) }); k.cyl(1.95, 0.18, { mat: GLOSS, at: [0, 3.48, 0], rot: -90, arc: 180, sides: 8, tint: light });
    k.tube([[0, 0.8, 1.7], [0, 1.6, 3.2], [0, 4.1, 4.6]], (t) => 0.52 - t * 0.2, { mat: GLOSS, sides: 7, step: 1.3, tint: c }); k.tube([[0, 3.5, 1.4], [0, 5.4, 1], [0, 6, -1.1], [0, 4.9, -3.1], [0, 2.8, -3.3], [0, 1.3, -2.1]], 0.3, { mat: GLOSS, sides: 5, step: 1, tint: light });
    k.group({ at: [0, 4, 4.52], rot: [48, 0, 0] }, () => { k.add(turned([[0.3, 0], [0.44, 0.3], [1.1, 0.95], [1.15, 1.2], [0, 1.32]], { sides: 11 }), { mat: GLOSS, tint: light }); for (let i = 0; i < 7; i++) k.add(bead(0.12, 0.04, 5), { mat: PAINT, at: [i ? sin(i * 60) * 0.62 : 0, 1.3, i ? cos(i * 60) * 0.62 : 0], rot: UP, tint: INKY }); });
    k.ball(0.22, { mat: GLOSS, at: [0, 3.5, 5.85], scale: [1, 1.45, 1], seg: 6, tint: '#74cdf0' }); for (const q of [-1, 1]) k.group({ rot: q * 90 }, () => { k.add(onto(cutout(rosette(6, 0.98, 0.42)), [0, 0, 0], [2.2, 40, 2.2], [0, 1.72], 0.05), { mat: PAINT, tint: '#fffaf0' }); k.add(bead(0.34, 0.12, 7), { mat: PAINT, at: [0, 1.72, 2.24], tint: '#ffc933' }); });
    hitCyl(k, 2.3, 3.6, [0, 0, 0]);
  });
}

/** Two leaves and good intentions. */
function sprout(k: TrackKit, at: V3, s: number): void { k.group({ at, scale: s }, () => { rod(k, [0, 0, 0], [-0.25, 2.6, 0.15], 0.17, { mat: PLANT, tint: '#8fbf4e', sides: 5 }); for (const a of [70, 250, 340]) k.add(leaf(a === 340 ? 1.3 : 2.2, a === 340 ? 0.8 : 1.4, { fold: 18, droop: 45 }), { mat: PLANT, at: [-0.25, 2.5, 0.15], rot: aim(a, 28), tint: a === 340 ? '#c8e86a' : '#9fd24f' }); }); }

export function flowerPot(k: TrackKit, at: V3, o: Loose & { plant?: 'daisy' | 'tulip' | 'poppy' | 'fern' | 'cactus' | 'sprout' | 'none'; color?: Hex } = {}): void {
  const v = kind(o, 4), c = o.color ?? (['#e2764a', '#ffd9a0', '#5fb0cc', '#e2764a'] as const)[v], plant = o.plant ?? (['daisy', 'cactus', 'tulip', 'sprout'] as const)[v];
  putLoose(k, `pot${v}${c}${plant}`, at, o, { radius: 2.1, height: 3.6, sound: 'ceramic' }, () => {
    const R = (y: number): number => 1.5 + (y - 0.12) * 0.194; k.add(turned([[0, 0.02], [1.3, 0], [1.5, 0.12], [2, 2.7]], { sides: 12 }), { mat: PAINT, tint: c }); k.add(turned([[1.9, 2.55], [2.32, 2.65], [2.38, 3.4], [2.08, 3.5], [1.9, 3]], { sides: 12 }), { mat: PAINT, tint: sunny(c, 0.22) }); k.add(disc(1.98, 10), { mat: SOIL, at: [0, 3.06, 0], tint: '#ffffff' });
    if (v === 1) { face(k, [0, 1.55, 1.83], [11, 0, 0], 0.95, 'sleep', { dome: 2 }); for (const q of [-1, 1]) for (const [s, z, t] of [[1, 0, sunny(c, 0.22)], [0.55, 0.16, '#ff9f9a']] as const) k.extrude([[-0.72 * s, 0], [0.72 * s, 0], [0.1 * q * s, 1.35 * s]], z ? 0.04 : 0.3, { mat: PAINT, at: [q * 1.32, 3.36 + z * 0.6, 1.62 + z * 1.05], rot: [0, q * 38, q * -6], tint: t }); } // a cat in every way that matters
    else if (v === 2) for (let i = 0; i < 8; i++) k.add(bead(0.3, 0.06, 7), { mat: PAINT, at: [sin(i * 45) * R(1.5), i % 2 ? 1.75 : 1.15, cos(i * 45) * R(1.5)], rot: aim(i * 45, -8), tint: '#fff6d8' });
    else k.add(patch(20, 1, (u, w) => { const a = u * TAU, y = 1.35 + (Math.round(u * 20) % 2 ? 0.3 : -0.3) + (w - 0.5) * 0.46; return [Math.sin(a) * (R(y) + 0.04), y, Math.cos(a) * (R(y) + 0.04)]; }), { mat: PAINT, tint: '#fff0cf' });
    const p: V3 = [0, 3.02, 0]; if (plant === 'daisy') daisy(k, p, { scale: 0.8, seed: v }); if (plant === 'tulip') tulip(k, p, { scale: 0.75, seed: v }); if (plant === 'poppy') poppy(k, p, { scale: 0.75, seed: v }); if (plant === 'fern') fern(k, p, { scale: 0.56, seed: v }); if (plant === 'cactus') cactus(k, p, { scale: 0.44, kind: 'barrel' }); if (plant === 'sprout') sprout(k, p, 1.15);
    hitCyl(k, 2.2, 3.4, [0, 0, 0]);
  });
}

export function wheelbarrow(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; load?: 'flowers' | 'pumpkins' | 'leaves' | 'none' } = {}): void {
  const v = kind(o, 3), c = o.color ?? (['#38a898', '#ea5b4b', '#f4b935'] as const)[v], load = o.load ?? (['flowers', 'pumpkins', 'leaves'] as const)[v];
  put(k, `barrow${c}${load}`, at, o, (r) => {
    const lo = (x: number, z: number): V3 => [x * 1.7, 2.5, z > 0 ? 2.6 : -2.4], hi = (x: number, z: number): V3 => [x * 3, z > 0 ? 5.7 : 5.1, z > 0 ? 4.5 : -3.8], P: [number, number][] = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    P.forEach(([x, z], i) => { const [x1, z1] = P[(i + 1) % 4]; k.quad(lo(x, z), lo(x1, z1), hi(x1, z1), hi(x, z), { mat: SHEET, tint: i % 2 ? c : deep(c, 0.1) }); }); k.quad(lo(1, 1), lo(-1, 1), lo(-1, -1), lo(1, -1), { mat: SHEET, tint: deep(c, 0.3) }); P.forEach(([x, z], i) => { rod(k, hi(x, z), hi(...P[(i + 1) % 4]), 0.3, { mat: GLOSS, open: true, tint: sunny(c, 0.4) }); k.ball(0.42, { mat: GLOSS, at: hi(x, z), seg: 5, tint: sunny(c, 0.4) }); });
    k.group({ at: [0, 1.75, 5.5] }, () => { k.torus(1.36, 0.4, { mat: PAINT, rot: [0, 0, 90], seg: 14, sides: 5, tint: '#54455f' }); k.cyl(0.36, 1, { mat: GLOSS, at: [0.5, 0, 0], rot: [0, 0, 90], sides: 7, tint: '#ffd24a' }); for (let i = 0; i < 5; i++) rod(k, [0, 0, 0], [0, cos(i * 72) * 1.2, sin(i * 72) * 1.2], 0.13, { mat: GLOSS, sides: 4, open: true, tint: '#ffd24a' }); });
    for (const q of [-1, 1]) { k.tube([[q * 0.62, 1.75, 5.5], [q * 1.5, 2.35, 2.6], [q * 1.95, 2.5, -2.4], [q * 2.5, 4.3, -7.2]], 0.22, { mat: PAINT, sides: 5, step: 2.9, tint: WOOD }); rod(k, [q * 2.4, 4.02, -6.5], [q * 2.56, 4.56, -8], 0.36, { mat: PAINT, sides: 6, tint: '#ff7f5e' }); k.tube([[q * 1.9, 2.6, -1.4], [q * 2.2, 1.2, -2.4], [q * 2.35, 0, -2.6]], 0.2, { mat: PAINT, sides: 4, step: 1.4, tint: WOOD }); }
    if (load === 'flowers') { k.add(mound(r, 5, 1.5, 7.2, { sides: 14, rows: 3, square: 0.85, flat: 0.35 }), { mat: SOIL, at: [0, 4.75, 0.16], tint: '#ffffff' }); daisy(k, [-1.1, 5.7, 1.9], { scale: 0.85, seed: 1, rot: 40 }); tulip(k, [1.3, 5.6, 0.5], { scale: 0.78, seed: 1, rot: 200 }); tulip(k, [-0.7, 5.8, -1], { scale: 0.82, seed: 3, rot: 90 }); for (const [x, z, n] of [[1.2, -2.7, 0], [0.5, 2.7, 1]]) grassTuft(k, [x, 5.4, z], { scale: 0.62, seed: n }); }
    if (load === 'pumpkins') { k.add(mound(r, 5, 0.6, 7.2, { sides: 14, rows: 2, square: 0.85, flat: 0.5 }), { mat: LITTER, at: [0, 4.6, 0.16], tint: '#ffffff' }); for (const [x, y, z, s, n] of [[-0.25, 4.3, 2, 0.46, 0], [0.3, 4.2, -1.75, 0.45, 2], [0.1, 6.7, 0.5, 0.36, 1]]) pumpkin(k, [x, y, z], { scale: s, seed: n, rot: [n === 1 ? -14 : 5, n * 100 + 20, n * 5 - 4], face: false }); }
    if (load === 'leaves') { k.add(mound(r, 5, 2.7, 7.2, { sides: 16, rows: 4, square: 0.7, steep: 0.5, lump: 0.3 }), { mat: LITTER, at: [0, 4.7, 0.16], tint: '#ffffff' }); litter(k, r, 16, (a, t) => [sin(a) * t * 2.3, 4.75 + 2.7 * cos(t * 90), 0.16 + cos(a) * t * 3.3]); }
    hitBox(k, 5.6, load === 'none' ? 5.3 : 6, 7.8, [0, 0, 0.3], { surf: load === 'none' ? undefined : { type: 'soft', foot: 'dirt' } }); hitBox(k, 0.8, 3.2, 3.2, [0, 0.1, 5.5]);
  });
}

/** Cat on a round plate, crossed out. Nobody in the garden can read it. */
function noCats(k: TrackKit, at: V3, s: number): void { k.group({ at, scale: s }, () => { k.cyl(1.6, 0.2, { mat: PAINT, at: [0, 0, -0.1], rot: [90, 0, 0], sides: 14, tint: '#fffaf0' }); k.add(cutout(CATHEAD), { mat: PAINT, at: [0, -0.1, 0.13], scale: 0.84, tint: INKY }); for (const q of [-1, 1]) k.add(bead(0.15, 0.02, 6), { mat: PAINT, at: [q * 0.34, -0.02, 0.14], tint: '#fffaf0' }); k.torus(1.42, 0.2, { mat: PAINT, at: [0, 0, 0.14], rot: [90, 0, 0], seg: 14, sides: 5, tint: '#ea3f3a' }); k.add(cutout([[-1.35, -0.13], [1.35, -0.13], [1.35, 0.13], [-1.35, 0.13]]), { mat: PAINT, at: [0, 0, 0.3], rot: [0, 0, -45], tint: '#ea3f3a' }); }); }

export function birdhouse(k: TrackKit, at: V3, o: PropOpts & { pole?: boolean; color?: Hex } = {}): void {
  const v = kind(o, 2), c = o.color ?? (['#ffd166', '#ff9f5a'] as const)[v], pole = o.pole ?? true;
  put(k, `birdhouse${v}${c}${pole}`, at, o, () => {
    const watch = (y: number, z: number, s: number): void => { k.add(bead(1.05 * s, 0.05, 12), { mat: PAINT, at: [0, y, z], tint: INKY }); k.torus(1.08 * s, 0.17, { mat: PAINT, at: [0, y, z], rot: [90, 0, 0], seg: 14, sides: 5, tint: RIND }); for (const q of [-1, 1]) eye(k, [q * 0.38 * s, y + 0.2 * s, z + 0.06], aim(q * 6, 0), 0.36 * s, { look: [v ? -0.2 : 0.35, -0.1], lid: 0.42, skin: '#5f9fd0' }); k.cone(0.27 * s, 0.85 * s, { mat: PAINT, at: [0, y - 0.22 * s, z + 0.05], rot: [96, 0, 0], sides: 5, tint: '#ff9d2e' }); };
    if (pole) { rod(k, [0, -0.3, 0], [0, 11, 0], 0.52, { mat: PAINT, sides: 8, tint: RIND }); hitCyl(k, 0.6, 11, [0, 0, 0], { sides: 6, surf: SMOOTH }); if (!v) noCats(k, [0, 7.6, 0.72], 1); else for (let i = 0; i < 9; i++) { const a = i * 100, y = 0.8 + i * 0.72; k.add(cutout(IVY), { mat: LOFTY, at: [sin(a) * 0.6, y, cos(a) * 0.6], rot: [-14, a, i % 2 ? 24 : -20], scale: 1.5 - i * 0.07, tint: IVIES[i % IVIES.length] }); } }
    k.group({ at: [0, pole ? 11 : 0, 0], rot: [0, 0, v ? 2 : -3] }, () => {
      k.box(5, 0.35, 4.8, { mat: PAINT, at: [0, -0.1, 0.2], tint: v ? WOOD : RIND });
      if (!v) { // the respectable model
        const roof: Hex = '#e8604c'; k.extrude([[-2, 0.2], [2, 0.2], [2, 3], [0, 4.8], [-2, 3]], 3.6, { mat: PAINT, tint: c }); for (const q of [-1, 1]) k.group({ at: [0, 5.05, 0], rot: [0, 0, q * -42] }, () => { for (let j = 0; j < 3; j++) k.box(1.42, 0.22, 4.9, { mat: PAINT, at: [q * (0.68 + j * 1.18), 0.06 - j * 0.09, 0], rot: [0, 0, q * 5], tint: j % 2 ? sunny(roof, 0.3) : roof }); }); k.cyl(0.24, 5, { mat: PAINT, at: [0, 5.22, -2.5], rot: [90, 0, 0], sides: 6, tint: deep(roof, 0.2) });
        watch(2.1, 1.84, 1); k.add(cutout(HEART), { mat: PAINT, at: [0, 3.62, 1.83], scale: 0.62, tint: '#ff7f7f' }); rod(k, [0, 0.72, 1.7], [0, 0.72, 3.3], 0.14, { mat: PAINT, sides: 5, tint: WOOD });
      } else { // built by someone who had only ever heard of birds
        const dark = deep(c, 0.28); k.box(5.3, 4.1, 3.7, { mat: PAINT, at: [0, 0.2, 0], round: 1.15, tint: c }); for (const q of [-1, 1]) { k.extrude([[-1.02, 0], [1.02, 0], [q * 0.34, 2.05]], 0.9, { mat: PAINT, at: [q * 1.5, 3.85, 0.5], rot: [0, 0, q * -9], tint: c }); k.add(cutout([[-0.56, 0.2], [0.56, 0.2], [q * 0.22, 1.45]]), { mat: PAINT, at: [q * 1.5, 3.9, 0.97], rot: [0, 0, q * -9], tint: '#ff9c9c' }); k.add(stroke(0.52, 200, 340, 0.22), { mat: PAINT, at: [q * 1.45, 3.15, 1.88], tint: INKY }); k.add(bead(0.42, 0.04, 8), { mat: PAINT, at: [q * 1.95, 2.25, 1.8], tint: '#ff9a7a' }); for (const e of [-1, 0, 1]) rod(k, [q * 1.7, 1.75 + e * 0.12, 1.9], [q * 3.7, 1.9 + e * 0.55, 2.1], 0.05, { mat: PAINT, sides: 3, tint: INKY }); k.add(cutout([[-0.17, 0], [0.17, 0], [0, -0.8]]), { mat: PAINT, at: [q * 0.5, 4.06, 1.75], rot: [-14, 0, 0], tint: dark }); } k.add(cutout([[-0.17, 0], [0.17, 0], [0, -1]]), { mat: PAINT, at: [0, 4.1, 1.74], rot: [-14, 0, 0], tint: dark }); for (const y of [1.4, 2.4]) k.box(1.5, 0.34, 0.1, { mat: PAINT, at: [1.2, y, -1.86], tint: dark });
        k.add(cutout([[-0.34, 0.2], [0.34, 0.2], [0, -0.2]]), { mat: PAINT, at: [0, 2.72, 1.9], tint: '#ff6f7f' }); watch(1.5, 1.88, 0.92); k.tube([[1.6, 0.9, -1.9], [2.2, 1.6, -3.2], [1.4, 3.2, -3.4], [1.9, 4.4, -3.1]], (t) => 0.42 - t * 0.12, { mat: PAINT, sides: 6, step: 1, tint: c });
      }
      hitBox(k, 4.8, 4.6, 4.2, [0, 0, 0]);
    });
  });
}

export function birdBath(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; guest?: boolean } = {}): void {
  const v = kind(o, 2), c = o.color ?? '#f6dfc6', guest = o.guest ?? true;
  put(k, `birdbath${v}${c}${guest}`, at, o, (r) => {
    const foot: P2[] = [[2.7, -0.1], [2.8, 0.5], [1.9, 0.9], [1.1, 1.6], [0.85, 2.8], [0.9, 4], [1.3, 5], [2, 5.5]]; k.add(turned(foot, { sides: 8 }), { mat: PAINT, tint: c }); k.add(turned([[1.6, 5.3], [3.4, 5.8], [4.5, 6.7], [4.8, 7.4], [4.45, 7.6], [4.05, 7.1]], { sides: 16, warp: (a, y) => 1 + (y > 6 ? 0.025 : 0) * Math.cos(a * 8) }), { mat: PAINT, tint: c }); k.add(turned([[1.05, 1.95], [1.28, 2.05], [1.26, 2.4], [1, 2.5]], { sides: 8 }), { mat: PAINT, tint: mix(c, '#e39a86', 0.45) }); k.add(disc(4.25, 18), { mat: POND, at: [0, 7.08, 0], tint: '#ffffff' });
    for (let i = 0; i < 8; i++) { const y = 1.5 + i * 0.5, a = 30 + i * 52, j = Math.max(1, foot.findIndex((p) => p[1] >= y)), u = (y - foot[j - 1][1]) / (foot[j][1] - foot[j - 1][1]), R = foot[j - 1][0] + (foot[j][0] - foot[j - 1][0]) * u; k.add(cutout(IVY), { mat: LOFTY, at: [sin(a) * (R + 0.12), y, cos(a) * (R + 0.12)], rot: [-10, a, r.range(-40, 40)], scale: r.range(0.95, 1.25), tint: r.pick(IVIES) }); }
    if (guest && !v) { bird(k, [0.7, 6.15, -0.4], { scale: 0.66, rot: 20 }); bird(k, [-3.3, 7.5, 2.6], { scale: 0.5, seed: 1, rot: 130 }); for (const [x, y, z, s] of [[2.6, 8.3, 0.7, 0.22], [2.2, 9.1, 1.3, 0.17], [-0.9, 8.9, 1.5, 0.2], [-1.4, 8, 0.7, 0.24], [1.2, 8.4, 1.7, 0.17]]) k.ball(s, { mat: GLOSS, at: [x, y, z], scale: [1, 1.4, 1], seg: 4, tint: '#8fdcf5' }); k.torus(1.7, 0.09, { mat: PAINT, at: [0.7, 7.1, -0.4], seg: 13, sides: 3, tint: '#f2fdff' }); }
    if (guest && v) { rubberDuck(k, [0.4, 6.55, 0], { scale: 0.62, seed: 1, rot: 24 }); k.torus(1.95, 0.09, { mat: PAINT, at: [0.4, 7.1, 0.1], seg: 14, sides: 3, tint: '#f2fdff' }); }
    hitCyl(k, 1.7, 5.6, [0, 0, 0], { surf: SMOOTH }); k.add(disc(4.5, 12), { mat: POND, at: [0, 7.1, 0], only: 'collision', surf: { type: 'puddle', oneWay: true, foot: 'water' } });
  });
}

/** A bee for far away: a stripy bean with wings, a tenth of the real one. */
function mite(k: TrackKit, at: V3, rot: number | V3, s: number): void {
  k.group({ at, rot, scale: s }, () => { banded(k, [[0, -1.15], [0.45, -0.95], [0.72, -0.45], [0.78, 0.05], [0.68, 0.5], [0.42, 0.85], [0, 1]], [INKY, '#ffc62e', INKY, '#ffc62e', '#ffc62e', '#ffc62e'], { sides: 8 }); for (const q of [-1, 1]) { k.add(leaf(1.5, 0.95, { seg: 3, round: 0.8, wide: 0.65 }), { mat: SHEET, at: [q * 0.2, 0.6, 0.1], rot: aim(q * 118, 38), tint: '#eaf6ff' }); k.add(bead(0.2, 0.08, 6), { mat: GLOSS, at: [q * 0.36, 0.2, 0.72], rot: aim(q * 32, 12), tint: INKY }); } });
}

export function beehive(k: TrackKit, at: V3, o: PropOpts & { bees?: boolean } = {}): void {
  const bees = o.bees ?? true;
  put(k, `beehive${bees}`, at, o, (r) => { // a straw basket, honey running down where somebody has been at it
    const N = 6, R = (i: number): number => 3.6 * Math.max(0, 1 - (i / 6.5) ** 2.3) ** 0.6, Y = (i: number): number => 3.55 + i * 1.14; k.cyl(4.6, 0.55, { mat: PAINT, at: [0, 3, 0], sides: 14, tint: WOOD }); for (const a of [45, 135, 225, 315]) rod(k, [sin(a) * 4.3, 0, cos(a) * 4.3], [sin(a) * 3.2, 3.1, cos(a) * 3.2], 0.36, { mat: PAINT, r2: 0.45, sides: 6, tint: '#b97f4c' });
    for (let i = 0; i < N; i++) { k.add(turned([[R(i) - 0.12, Y(i)], [R(i) + 0.26, Y(i) + 0.3], [(R(i) + R(i + 1)) / 2 + 0.28, Y(i) + 0.76], [Math.max(0, R(i + 1) - 0.12), Y(i) + 1.16]], { sides: 14 }), { mat: PAINT, tint: i % 2 ? '#edae40' : '#f7c65c' }); const n = Math.round(R(i) * 2.6); for (let j = 0; j < n; j++) { const a = (j / n) * 360 + i * 23; if (i < 2 && Math.abs(((a + 180) % 360) - 180) < 24) continue; k.add(leaf(0.75, 0.15, { seg: 1, base: 1, tip: 0.6 }), { mat: SHEET, at: [sin(a) * (R(i) + 0.3), Y(i) + 0.32, cos(a) * (R(i) + 0.3)], rot: [-68, a + 180, 34], tint: '#c4832b' }); } }
    k.torus(0.5, 0.2, { mat: PAINT, at: [0, Y(N) + 0.35, 0], rot: [90, 0, 0], seg: 10, sides: 5, tint: '#edae40' }); const top = Y(N) - 0.05, on = (y: number): number => { const i = (y - 3.55) / 1.14; return R(Math.max(0, i)) + 0.36; };
    k.add(patch(20, 4, (u, w) => { const a = u * TAU, l = 1.1 + 1.5 * Math.max(0, Math.sin(a * 3 + 0.7)) ** 3 + 0.6 * Math.max(0, Math.sin(a * 5 + 2)), y = top - (1 - w) * l, q = on(y) * Math.min(1, (1 - w) * 4); return [Math.sin(a) * q, y + Math.max(0, w - 0.75) * 0.6, Math.cos(a) * q]; }, 8, 3), { mat: GLOSS, tint: '#ffa21a' });
    k.group({ at: [0, 3.6, 3.72] }, () => { k.add(bead(1.1, 0.06, 12, { half: true }), { mat: PAINT, rot: [-6, 0, 0], tint: INKY }); k.torus(1.14, 0.2, { mat: PAINT, rot: [84, 0, 0], arc: 360, seg: 14, sides: 5, tint: '#c4832b' }); k.box(2.8, 0.25, 1.5, { mat: PAINT, at: [0, -0.1, 0.3], tint: '#c4832b' }); });
    if (bees) { mite(k, [0, 4.35, 3.75], 0, 1); mite(k, [4.9, 8.6, 1.6], [-8, -70, 10], 1.1); mite(k, [-4.6, 6.3, 2.6], [6, 60, -8], 1); } hitCyl(k, 4.4, 3.5, [0, 0, 0]); hitCyl(k, 3.8, 4, [0, 3.5, 0], { r2: 3.2 }); hitCyl(k, 3.2, 2.9, [0, 7.5, 0], { r2: 1.6 });
  });
}

/** Pickets from a to b, following the slope. Every one of them has ears. */
function pickets(k: TrackKit, r: Rng, a: V3, b: V3, h: number, c: Hex): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / 1.55)), yaw = Math.atan2(-dz, dx) / RAD, w = (L / n) * 0.36, S = Math.hypot(L, dy), slope = Math.atan2(dy, L) / RAD, odd = r.int(1, Math.max(1, n - 2));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, H = h * r.range(0.96, 1.03) - (i === odd ? h * 0.1 : 0); k.extrude([[-w, 0], [w, 0], [w, H - 0.55], [w * 0.92, H], [w * 0.3, H - 0.72], [-w * 0.3, H - 0.72], [-w * 0.92, H], [-w, H - 0.55]], 0.36, { mat: PAINT, at: [a[0] + dx * t, a[1] + dy * t - 0.1, a[2] + dz * t], rot: [i === odd ? -4 : 0, yaw, i === odd ? 6 : r.range(-1.4, 1.4)], tint: r.pick([c, c, mix(c, '#ffd9b0', 0.4), mix(c, '#cfe3f5', 0.4)]) }); }
  k.group({ at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [0, yaw, slope] }, () => { for (const y of [0.24, 0.62]) k.box(S, 0.62, 0.3, { mat: PAINT, at: [0, h * y, -0.34], tint: mix(c, '#e2b98a', 0.35) }); hitBox(k, S, h * 0.96, 0.9, [0, -0.1, -0.1]); });
}
export function picketFence(k: TrackKit, at: V3, o: PropOpts & { len?: number; h?: number; color?: Hex } = {}): void {
  const v = kind(o, 3), len = o.len ?? 12, h = o.h ?? 7, c = o.color ?? RIND; put(k, `fence${v}${len}h${h}${c}`, at, o, (r) => pickets(k, r, [-len / 2, 0, 0], [len / 2, 0, 0], h, c));
}
/** The same fence along a line of points on the ground, with posts at the corners. Built in place. */
export function fenceRun(k: TrackKit, points: V3[], o: { h?: number; color?: Hex; closed?: boolean; seed?: number } = {}): void {
  paints(k); const h = o.h ?? 7, c = o.color ?? RIND, r = new Rng(`fence${o.seed ?? 0}`), P = o.closed ? [...points, points[0]] : points;
  k.deco(() => { P.forEach((p, i) => { if (i < P.length - 1) { const q = P[i + 1], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) / 14)), at = (t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; for (let j = 0; j < n; j++) pickets(k, r, at(j / n), at((j + 1) / n), h, c); } if (o.closed && i === P.length - 1) return; k.box(1.15, h + 0.5, 1.15, { mat: PAINT, at: [p[0], p[1] - 0.2, p[2]], tint: c }); k.box(1.5, 0.3, 1.5, { mat: PAINT, at: [p[0], p[1] + h + 0.3, p[2]], tint: mix(c, '#e2b98a', 0.35) }); k.ball(0.62, { mat: PAINT, at: [p[0], p[1] + h + 1.05, p[2]], seg: 7, tint: c }); hitBox(k, 1.2, h + 0.6, 1.2, p); }); });
}

export function hoseCoil(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = kind(o, 2), c = o.color ?? (v ? '#ff8a4a' : '#4fb56a');
  put(k, `hose${v}${c}`, at, o, () => { // coiled, head up: every cat in the garden has met it once
    const P: V3[] = [[5.3, 0.4, 6.6], [4, 0.4, 5], [3.6, 0.4, 2.6]]; for (let i = 0; i <= 30; i++) { const a = 90 + i * 36, R = 3.6 - i * 0.012; P.push([sin(a) * R, 0.4 + i * 0.062, cos(a) * R]); } P.push([3, 2.6, -2], [1.5, 3, -2.9], [0.1, 4.1, -2.3], [-0.2, 5.4, -1.2], [0, 6.2, 0.2]);
    k.tube(P, 0.4, { mat: GLOSS, sides: 6, step: 1.62, tint: c }); rod(k, [5.1, 0.42, 6.35], [5.75, 0.42, 7.15], 0.58, { mat: GLOSS, sides: 8, tint: '#ffcf4a' }); k.add(bead(0.36, 0.02, 7), { mat: PAINT, at: [5.76, 0.42, 7.16], rot: [0, 39, 0], tint: INKY });
    k.group({ at: [0, 6.2, 0.05], rot: [94, 0, 0] }, () => { k.add(turned([[0, -0.62], [0.46, -0.45], [0.64, 0], [0.66, 0.9], [0.42, 1.5], [0.6, 2.2], [0.72, 2.6], [0.46, 2.66], [0, 2.5]], { sides: 9 }), { mat: GLOSS, tint: '#ffcf4a' }); k.add(disc(0.44, 8), { mat: PAINT, at: [0, 2.67, 0], tint: INKY }); }); for (const q of [-1, 1]) eye(k, [q * 0.42, 6.68, 0.75], aim(q * 16, 8), 0.44, { look: [q * -0.2, -0.1], lid: 0.36, skin: '#f0b83a', slit: true }); k.ball(0.2, { mat: GLOSS, at: [0, 5.2, 2.75], scale: [1, 1.5, 1], seg: 6, tint: '#74cdf0' });
  });
}

export function rake(k: TrackKit, at: V3, o: PropOpts & { kind?: 'rake' | 'spade'; color?: Hex } = {}): void {
  const sort = o.kind ?? 'rake', v = kind(o, 2), c = o.color ?? (sort === 'rake' ? '#ee5a4c' : '#4a9fd6');
  put(k, `${sort}${v}${c}`, at, o, () => k.group(v ? {} : { at: [0, 0.4, 0], rot: [-90, 0, 0] }, () => { // 0 lies in the grass, teeth up, waiting for you; 1 stands (lean it on something)
    const cuff = (y: number, h: number, q: number, tint: Hex, o2: Partial<Prim> & { r2?: number } = {}): TrackKit => k.cyl(q, h, { mat: GLOSS, at: [0, y, 0], sides: 8, tint, ...o2 }); rod(k, [0, 3, 0], [0, 13.2, 0], 0.4, { mat: PAINT, sides: 8, open: true, lid: true, tint: WOOD }); cuff(9.7, 0.5, 0.45, c); cuff(10.4, 0.25, 0.45, '#fff3dc'); cuff(6.3, 0.8, 0.52, '#ffcdb0', { at: [0.1, 6.3, 0], rot: [0, 0, 14] }); // mended with a plaster
    if (sort === 'rake') {
      const bar = (x: number): number => 0.9 + 0.05 * x * x; cuff(0.75, 3, 0.54, c, { r2: 0.47 }); cuff(12.4, 2, 0.5, c); k.ball(0.5, { mat: GLOSS, at: [0, 14.4, 0], seg: 8, tint: c }); k.tube([-3.6, -1.8, 0, 1.8, 3.6].map((x): V3 => [x, bar(x), 0]), 0.36, { mat: GLOSS, sides: 6, step: 1.9, tint: c }); for (const q of [-1, 1]) k.tube([[0, 3.5, 0], [q * 1.3, 2.6, 0], [q * 2.4, 1.3, 0]], 0.14, { mat: GLOSS, sides: 4, step: 1.4, tint: deep(c, 0.12) });
      for (let i = 0; i < 7; i++) { const x = -3.3 + i * 1.1, y = bar(x); k.tube([[x, y, 0], [x, y - 0.12, 1.15], [x * 1.03, y - 1, 1.8]], (t) => 0.24 - t * 0.14, { mat: GLOSS, sides: 4, step: 1, tint: c }); } k.add(cutout(MAPLE), { mat: SHEET, at: [-1.5, -0.95, 1.5], rot: [0, 0, 16], scale: 1.35, tint: FALL[0] }); // one leaf caught
    } else {
      const steel: Hex = '#d5e6ee'; for (const q of [-1, 1]) k.tube([[0, 12.3, 0], [q * 1.15, 13.4, 0], [q * 1.25, 14.7, 0]], 0.28, { mat: GLOSS, sides: 6, step: 1.3, tint: c }); rod(k, [-1.6, 14.7, 0], [1.6, 14.7, 0], 0.4, { mat: GLOSS, sides: 8, tint: c }); cuff(3.4, 2.8, 0.64, dusk(steel, 0.18), { r2: 0.48 }); k.cone(0.6, 2.9, { mat: GLOSS, at: [0, 3.6, 0], rot: [180, 0, 0], sides: 6, tint: steel });
      k.extrude([[-2.05, 3.8], [-1.75, 4.15], [1.75, 4.15], [2.05, 3.8], [1.98, 2.1], [1.5, 0.85], [0.75, 0], [0, -0.35], [-0.75, 0], [-1.5, 0.85], [-1.98, 2.1]], 0.36, { mat: GLOSS, tint: steel }); for (const y of [0, 180]) k.add(cutout([[-1.42, 0.86], [-0.72, 0.06], [0, -0.28], [0.72, 0.06], [1.42, 0.86], [0.95, 0.75], [0.5, 1.2], [0.1, 0.8], [-0.45, 1.3], [-0.9, 0.85]]), { mat: PAINT, at: [0, 0, y ? -0.2 : 0.2], rot: y, tint: '#9a6240' });
      if (v) worm(k, [1.15, 4.2, -0.3], 24, 1.15, '#ff9c8f'); else worm(k, [1.1, 2.4, 0.1], [90, 24, 0], 1.15, '#ff9c8f'); // a passenger
    }
  }));
}

/** Garden lights. The glow is only paint: give `light` (a radius, try 20) for a real one. `paper` hangs from its origin. */
export function lantern(k: TrackKit, at: V3, o: PropOpts & { kind?: 'storm' | 'paper' | 'stone'; color?: Hex; light?: number } = {}): void {
  const sort = o.kind ?? 'storm', v = kind(o, 3), c = o.color ?? { storm: ['#e8503f', '#3a8f9e', '#f0a93a'], paper: ['#ff7a4d', '#ffc24a', '#ff8fb4'], stone: ['#c9b3d6', '#b9c9b0', '#e6c6b0'] }[sort][v] as Hex;
  put(k, `lantern-${sort}${v}${c}`, at, o, () => {
    if (sort === 'storm') {
      k.add(turned([[1.7, 0], [1.8, 0.25], [1.7, 0.9], [1.1, 1.3], [1, 1.5], [0, 1.52]], { sides: 11 }), { mat: GLOSS, tint: c }); k.add(turned([[0.95, 1.5], [1.42, 2.3], [1.38, 3.1], [0.85, 3.9]], { sides: 10 }), { mat: GLASS, tint: '#ffd97a' }); const lick = (y: number): P2 => [0.16 * Math.sin((y - 1.5) * 2), 0]; k.add(turned([[0.35, 1.5], [0.88, 2], [0.84, 2.5], [0.34, 3.25], [0, 3.85]], { sides: 9, bend: lick }), { mat: GLOW, tint: '#ff6a14' }); k.add(turned([[0.2, 1.62], [0.66, 2], [0.6, 2.4], [0.2, 2.95], [0, 3.3]], { sides: 8, bend: lick }), { mat: GLOW, at: [0, 0.06, 0.5], tint: '#ffc21a' }); face(k, [0.12, 2.22, 1.13], [0, 6, 0], 0.46, (['happy', 'sleep', 'smug'] as const)[v], { cheek: '#ff7f4a' }); // somebody has to do the night shift
      k.add(turned([[0, 3.8], [1.05, 3.8], [1.5, 4], [1.05, 4.5], [0.8, 4.6], [0.85, 5.1], [1.05, 5.25], [0, 5.75]], { sides: 10 }), { mat: GLOSS, tint: c }); for (const q of [-1, 1]) k.tube([[q * 1.3, 0.9, 0], [q * 1.95, 1.7, 0], [q * 1.95, 3.6, 0], [q * 1.2, 4.35, 0]], 0.16, { mat: GLOSS, sides: 5, step: 1.1, tint: sunny(c, 0.35) }); k.tube([[-1.85, 3.5, 0], [-1.6, 6, -0.4], [0, 7.1, -0.6], [1.6, 6, -0.4], [1.85, 3.5, 0]], 0.1, { mat: PAINT, sides: 4, step: 1.3, tint: '#6b5470' }); hitCyl(k, 1.8, 5.4, [0, 0, 0]);
    } else if (sort === 'paper') { // a fish, because of course
      const rib: P2[] = [[1, -1.4], [2.1, -2], [2.7, -2.9], [2.85, -3.8], [2.7, -4.7], [2.1, -5.6], [1, -6.2]]; k.tube([[0, 0, 0], [0, -1.3, 0]], 0.07, { mat: PAINT, sides: 4, straight: true, step: 9, tint: INKY }); for (let i = 0; i < 6; i++) { const [a, y] = rib[i], [b, y2] = rib[i + 1]; k.add(turned([[b, y2], [(a + b) / 2 + 0.16, (y + y2) / 2], [a, y]], { sides: 13 }), { mat: GLOW, tint: i % 2 ? c : sunny(c, 0.25) }); } for (const y of [-1.5, -6.45]) k.cyl(1.05, 0.34, { mat: PAINT, at: [0, y, 0], sides: 10, tint: INKY });
      for (const y of [0, 180]) k.group({ at: [0, -3.8, 0], rot: y }, () => { const f = (p: P2[], z = 0): TrackKit => k.add(onto(cutout(p), [0, 0, 0], [3, 3.4, 3], [z, 0], 0.07), { mat: PAINT, tint: INKY }); f([[-1.5, 0], [-1.15, 0.62], [-0.55, 0.5], [-0.42, 0], [-0.55, -0.5], [-1.15, -0.62]]); f([[-0.5, 0.09], [1.3, 0.09], [1.3, -0.09], [-0.5, -0.09]]); for (const [x, h] of [[-0.05, 0.62], [0.38, 0.5], [0.8, 0.36]]) f([[x - 0.08, h], [x + 0.08, h], [x + 0.08, -h], [x - 0.08, -h]]); f([[1.2, 0], [1.75, 0.55], [1.6, 0], [1.75, -0.55]]); k.add(bead(0.13, 0.05, 6), { mat: PAINT, at: [-1.08, 0.12, 2.9], rot: aim(-20, 0), tint: '#fff3c9' }); });
      k.tube([[0, -6.4, 0], [0, -7.2, 0]], 0.09, { mat: PAINT, sides: 4, straight: true, step: 9, tint: '#d8433a' }); k.add(turned([[0.5, -9], [0.42, -7.8], [0.2, -7.3], [0, -7.1]], { sides: 7 }), { mat: PAINT, tint: '#d8433a' });
    } else { // an old temple light, with ears
      k.add(turned([[2.3, -0.1], [2.4, 0.5], [1.5, 0.9], [0.8, 1]], { sides: 6 }), { mat: PAINT, tint: c }); k.add(turned([[0.95, 0.7], [0.8, 2.6], [0.95, 4.2]], { sides: 8 }), { mat: PAINT, tint: c }); k.add(turned([[1.1, 4], [2.2, 4.5], [2.25, 4.95], [1.6, 5], [0, 5.02]], { sides: 6 }), { mat: PAINT, tint: c }); k.box(2.3, 1.9, 2.3, { mat: GLOW, at: [0, 5, 0], tint: '#ffc65a' }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(0.55, 1.9, 0.55, { mat: PAINT, at: [x * 1.08, 5, z * 1.08], tint: c });
      for (let i = 0; i < 4; i++) k.group({ rot: i * 90 }, () => { for (const q of [-1, 1]) k.add(leaf(0.95, 0.36, { seg: 2 }), { mat: SHEET, at: [q * 0.42, 5.5, 1.18], rot: [-90, 0, 0], tint: INKY }); }); k.add(turned([[0, 6.9], [2.9, 6.95], [3, 7.1], [1.7, 8], [0.5, 8.7], [0, 8.8]], { sides: 4 }), { mat: PAINT, rot: 45, tint: deep(c, 0.12) }); for (const q of [-1, 1]) k.cone(0.7, 1.9, { mat: PAINT, at: [q * 1.35, 7.6, 0], rot: [0, 0, q * -14], sides: 4, tint: deep(c, 0.12) }); for (const [x, y, z, q] of [[-1.05, 7.5, 1.25, 0.95], [-1.95, 7.18, 1.45, 0.62], [-0.35, 7.42, 1.75, 0.55]]) k.add(bead(q, q * 0.55, 9, { rows: 2 }), { mat: HEDGE, at: [x, y, z], rot: aim(-10, 58), tint: '#f4f9d0' });
      hitCyl(k, 2.2, 8.3, [0, 0, 0], { sides: 6, r2: 1.6 });
    }
  });
  if (o.light) k.light([at[0], at[1] + { storm: 2.6, paper: -3.8, stone: 6 }[sort] * (o.scale ?? 1), at[2]], mix(c, '#ffd98a', 0.6), { radius: o.light, intensity: 1.3, flicker: sort === 'storm' ? 'candle' : undefined });
}

export function parasol(k: TrackKit, at: V3, o: PropOpts & { r?: number; h?: number; colors?: Hex[]; tilt?: number; power?: number } = {}): void {
  const v = kind(o, 3), R = o.r ?? 13, h = o.h ?? 24, cols = o.colors ?? ([['#ff6b5e', '#fff6e4'], ['#3fa9d8', '#fff6e4'], ['#ffc93c', '#ff8fae']] as Hex[][])[v], tilt = o.tilt ?? 7, H = R * 0.46;
  put(k, `parasol${R}h${h}${cols.join('')}t${tilt}p${o.power ?? ''}`, at, o, () => {
    k.add(turned([[2.9, 0], [3, 0.35], [2.4, 0.9], [0.8, 1.15], [0.6, 1.9]], { sides: 13 }), { mat: PAINT, tint: '#f3e3d0' }); hitCyl(k, 2.8, 1, [0, 0, 0]);
    k.group({ at: [0, h - H - 2, 0] }, () => { rod(k, [0, -(h - H - 2) + 1, 0], [0, 0.2, 0], 0.42, { mat: PAINT, sides: 8, tint: WOOD }); k.ball(0.62, { mat: PAINT, at: [0, 0, 0], seg: 8, tint: WOOD }); hitCyl(k, 0.5, h - H - 2, [0, -(h - H - 2), 0], { sides: 6 });
      k.group({ rot: [tilt * 0.4, 0, -tilt] }, () => {
        rod(k, [0, 0, 0], [0, H + 2.4, 0], 0.36, { mat: PAINT, sides: 8, tint: WOOD }); const prof: P2[] = [[R, 1.9], [R * 0.72, 1.9 + H * 0.5], [R * 0.38, 1.9 + H * 0.86], [0, 2 + H]]; panels(k, prof, 10, { mat: SHEET, bulge: -0.05, tints: cols }); // sails between the ribs
        for (let i = 0; i < 10; i++) k.add(patch(5, 1, (u, w) => { const a = ((i + u) / 10) * TAU, q = R * (1 - 0.05 * (1 - (2 * u - 1) ** 2)) * (1 + (1 - w) * 0.012); return [Math.sin(a) * q, 1.9 - (1 - w) * R * (0.05 + 0.12 * Math.sin(u * Math.PI) ** 0.7), Math.cos(a) * q]; }), { mat: SHEET, tint: cols[(i + 1) % cols.length] }); k.ball(0.75, { mat: GLOSS, at: [0, H + 2.7, 0], seg: 9, tint: cols[0] });
        for (let i = 0; i < 10; i++) { const a = i * 36; rod(k, [0, 1.6, 0], [sin(a) * R * 0.62, 1.8 + H * 0.52, cos(a) * R * 0.62], 0.09, { mat: PAINT, sides: 3, open: true, tint: WOOD }); }
        k.cyl(R * 0.97, H, { mat: SHEET, at: [0, 1.9, 0], r2: R * 0.12, sides: 10, open: true, only: 'collision', surf: o.power ? { type: 'bounce', power: o.power } : { type: 'soft', foot: 'cloth' } });
      });
    });
  });
}

export function deckChair(k: TrackKit, at: V3, o: PropOpts & { colors?: Hex[] } = {}): void {
  const v = kind(o, 3), cols = o.colors ?? ([['#3f9fd6', '#fff6e4'], ['#ff7a5c', '#fff0c9'], ['#4fb58a', '#ffe08a']] as Hex[][])[v];
  put(k, `deckchair${v}${cols.join('')}`, at, o, () => {
    const W = 5, bar = (a: V3, b: V3, r = 0.27): void => rod(k, a, b, r, { mat: PAINT, sides: 6, tint: WOOD }); for (const q of [-1, 1]) { bar([q * 2.75, 0, 4.2], [q * 2.75, 10, -4.6]); bar([q * 2.35, 0, -3.8], [q * 2.35, 4.9, 3.6]); bar([q * 2.75, 5.9, -1], [q * 2.75, 0.2, -4.4], 0.2); k.box(0.7, 0.24, 4.4, { mat: PAINT, at: [q * 2.95, 5.3, 0.6], tint: sunny(WOOD, 0.3) }); bar([q * 2.95, 5.3, 2.3], [q * 2.75, 1.6, 2.8], 0.18); } bar([-2.9, 9.8, -4.42], [2.9, 9.8, -4.42], 0.3); bar([-2.6, 4.75, 3.4], [2.6, 4.75, 3.4], 0.3); bar([-2.7, 0.3, 3.95], [2.7, 0.3, 3.95], 0.22); bar([-2.4, 0.25, -3.5], [2.4, 0.25, -3.5], 0.22);
    const S = spline([[9.95, -4.5], [6.6, -3.3], [3.7, -1.3], [2.8, 0.9], [3.5, 2.6], [4.95, 3.55]], 2), n = 7; for (let i = 0; i < n; i++) k.add(patch(1, S.length - 1, (u, w) => { const x = ((i + u) / n - 0.5) * (W - 0.9), p = along(S, 1 - w); return [x, p[0] - 0.12 * Math.cos((x / W) * Math.PI), p[1]]; }), { mat: SHEET, tint: cols[i % cols.length] }); // the sling
    if (v === 1) k.group({ at: [0.4, 3.32, 1], rot: [2, 24, 0] }, () => { for (const q of [-1, 1]) { k.box(1.7, 0.28, 2.3, { mat: PAINT, at: [q * 0.82, 0.06, 0], rot: [0, 0, q * 12], tint: '#fffaf0' }); k.box(1.8, 0.1, 2.45, { mat: PAINT, at: [q * 0.84, -0.03, 0], rot: [0, 0, q * 12], tint: '#8b6bc8' }); for (const z of [-0.7, -0.25, 0.2, 0.65]) k.add(cutout([[-0.55, -0.05], [0.55, -0.05], [0.55, 0.05], [-0.55, 0.05]]), { mat: PAINT, at: [q * 0.88, 0.36, z], rot: [-90, 0, 0], tint: '#a59bb5' }); } }); // chapter nine, in which the mouse gets away
    if (v === 2) k.group({ at: [0, 8.35, -3.42], rot: [66, 0, 0] }, () => k.ball(1.25, { mat: PAINT, scale: [1.5, 0.42, 0.9], seg: 10, tint: cols[0] })); // pillow
    hitBox(k, 5, 0.6, 4.2, [0, 2.7, 1.1], { mat: SHEET, surf: { type: 'soft', foot: 'cloth' } }); k.box(5, 0.5, 7.4, { mat: SHEET, at: [0, 6.2, -2.8], rot: [-68, 0, 0], only: 'collision', surf: { type: 'soft', foot: 'cloth' } });
  });
}

/** Kite looking at +Z, its origin in the cross of the sticks. `to` ties it to that point (track units, seen from the kite). */
export function kite(k: TrackKit, at: V3, o: PropOpts & { colors?: Hex[]; tail?: number; to?: V3 } = {}): void {
  const v = kind(o, 3), cols = o.colors ?? ([['#ff6b5e', '#ffc93c'], ['#4fb0e8', '#fff3d0'], ['#b07ae8', '#7fe0c0']] as Hex[][])[v], T = o.tail ?? 14;
  put(k, `kite${v}${cols.join('')}${T}`, at, o, (r) => {
    const C: V3 = [0, 0, 0.55], N: V3 = [0, 4.4, 0], S: V3 = [0, -6.4, 0], tri = (a: V3, b: V3, t: Hex): TrackKit => k.add(patch(2, 2, (u, w) => { const p = [0, 1, 2].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - w) + C[i] * w); return [p[0], p[1], p[2] - 0.5 * Math.sin(Math.PI * u) * (1 - w) * w * 2.4]; }), { mat: PLANT, tint: t }); for (const q of [-1, 1]) { const E: V3 = [q * 4.2, 0, -0.35]; tri(q > 0 ? E : N, q > 0 ? N : E, q > 0 ? cols[0] : cols[1]); tri(q > 0 ? S : E, q > 0 ? E : S, q > 0 ? cols[1] : cols[0]); k.tube([[0, 0, 0.42], [q * 2.2, 0, 0.1], E], 0.12, { mat: PLANT, sides: 4, step: 2.2, tint: WOOD }); }
    k.tube([S, [0, 0, 0.4], N], 0.13, { mat: PLANT, sides: 4, step: 3, tint: WOOD }); face(k, [0, 0.1, 0.62], [0, 0, 0], 1.35, (['happy', 'smug', 'wow'] as const)[v], { mat: PLANT });
    const P = (t: number): V3 => [Math.sin(t * 7) * 1.3 * (0.3 + t), -6.4 - t * T, -t * 3 + Math.cos(t * 5) * 0.8 * t]; k.tube([0, 0.17, 0.34, 0.5, 0.67, 0.84, 1].map(P), 0.07, { mat: PLANT, sides: 3, step: 1.3, tint: '#fff6e4' }); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) k.add(cutout([[0, 0], [q * 1.15, 0.55], [q * 1.15, -0.55]]), { mat: PLANT, at: P(0.12 + i * 0.17), rot: [0, r.range(-40, 40), r.range(-20, 20)], tint: cols[i % 2] });
  });
  if (o.to) { const s = o.scale ?? 1, b: V3 = [at[0], at[1], at[2] + 0.5 * s], e: V3 = [at[0] + o.to[0], at[1] + o.to[1], at[2] + o.to[2]]; k.deco(() => k.tube([b, [b[0] * 0.55 + e[0] * 0.45, (b[1] + e[1]) / 2 - Math.hypot(...o.to!) * 0.07, b[2] * 0.55 + e[2] * 0.45], e], 0.07 * Math.max(0.6, s), { mat: PAINT, sides: 3, step: 4, tint: '#fff6e4' })); }
}

export function paddlingPool(k: TrackKit, at: V3, o: PropOpts & { r?: number; colors?: Hex[]; duck?: boolean } = {}): void {
  const v = kind(o, 2), R = o.r ?? 9, cols = o.colors ?? ([['#4fbbe8', '#ffd23f'], ['#ff8fb4', '#fff3d6']] as Hex[][])[v], duck = o.duck ?? true;
  put(k, `pool${R}${cols.join('')}${duck}`, at, o, () => {
    for (const [i, y] of [1, 2.7].entries()) k.torus(R, 1.08, { mat: GLOSS, at: [0, y, 0], seg: 24, sides: 7, tint: cols[i % cols.length] }); for (let i = 0; i < 9; i++) k.add(cutout(rosette(5, 0.72, 0.33)), { mat: PAINT, at: [sin(i * 40) * (R + 1.09), 1, cos(i * 40) * (R + 1.09)], rot: [0, i * 40, i * 25], tint: cols[1] }); k.cyl(0.26, 0.6, { mat: PAINT, at: [sin(70) * (R + 0.5), 3.5, cos(70) * (R + 0.5)], sides: 6, tint: '#fffaf0' }); // the valve everybody forgets
    k.add(disc(R - 0.3, 20), { mat: POND, at: [0, 2.35, 0], tint: '#ffffff' }); if (duck) { rubberDuck(k, [R * 0.3, 1.75, R * 0.2], { rot: -40 }); k.torus(2.9, 0.1, { mat: PAINT, at: [R * 0.3, 2.38, R * 0.2], seg: 16, sides: 3, tint: '#f2fdff' }); }
    k.torus(R, 1.6, { mat: GLOSS, at: [0, 1.7, 0], seg: 14, sides: 6, only: 'collision', surf: 'soft' }); k.add(disc(R, 14), { mat: POND, at: [0, 1.4, 0], only: 'collision' }); // belly-deep
  });
}

export function beachBall(k: TrackKit, at: V3, o: Loose & { r?: number; colors?: Hex[] } = {}): void {
  const v = kind(o, 2), R = o.r ?? 3.5, cols = o.colors ?? ([['#ff5d5d', '#fffaf0', '#3fa9f0', '#fffaf0', '#ffd23f', '#fffaf0'], ['#ff8fb4', '#7fe0c0', '#ffe27a']] as Hex[][])[v];
  putLoose(k, `ball${R}${cols.join('')}`, at, o, { radius: R, height: R * 2, sound: 'plastic' }, () => { k.group({ at: [0, R, 0], rot: [18, 0, 24] }, () => { const p = (e: number): P2 => [cos(e) * R, sin(e) * R]; panels(k, [-76, -48, -22, 0, 22, 48, 76].map(p), 6, { mat: GLOSS, cols: 3, tints: cols }); for (const q of [0, 180]) k.add(bead(R * 0.27, R * 0.045, 10), { mat: GLOSS, at: [0, (q ? -1 : 1) * R * 0.965, 0], rot: [q ? 90 : -90, 0, 0], tint: '#fffaf0' }); });
    lid(k, [[R * 0.86, R * 1.42], [R * 0.58, R * 1.8], [0, R * 1.97]], 0, [0, 0, 0], { type: 'bounce', power: 16 }); });
}

export function sandcastle(k: TrackKit, at: V3, o: PropOpts & { flag?: Hex } = {}): void {
  const v = kind(o, 2), flag = o.flag ?? (v ? '#3fa9f0' : '#ff5d6b');
  put(k, `sandcastle${v}${flag}`, at, o, (r) => {
    const tower = (x: number, z: number, R: number, h: number, n: number): void => { k.add(turned([[R * 1.15, 0], [R, 0.3], [R * 0.86, h - 0.55], [R * 1.04, h - 0.4], [R * 1.04, h], [0, h]], { sides: 11 }), { mat: SAND, at: [x, 0, z], tint: '#fff6e0' }); for (let i = 0; i < n; i++) k.box(R * 0.44, R * 0.42, R * 0.4, { mat: SAND, at: [x + sin((i * 360) / n) * R * 0.82, h - 0.05, z + cos((i * 360) / n) * R * 0.82], rot: (i * 360) / n, tint: '#ffffff' }); hitCyl(k, R, h, [x, 0, z], { mat: SAND }); }, pennant = (x: number, y: number, z: number): void => { rod(k, [x, y, z], [x + 0.1, y + 2.6, z], 0.09, { mat: PAINT, sides: 4, tint: '#e9c48a' }); k.add(cutout([[0, 0], [1.6, -0.5], [0, -1]]), { mat: SHEET, at: [x + 0.12, y + 2.55, z], rot: [0, -20, 0], tint: flag }); };
    k.add(mound(r, 17, 1.2, 14.5, { sides: 22, rows: 3, square: 0.5, flat: 0.7, lump: 0.3 }), { mat: SAND, tint: '#ffffff' }); hitBox(k, 13.5, 1, 11.5, [0, 0, 0], { mat: SAND }); for (const [x, z] of [[-4.6, 3.4], [4.6, 3.4], [-4.6, -3.4], [4.6, -3.4]]) tower(x, z, 1.7, z > 0 ? 5 : 5.8, 5);
    for (const [x, z, w, y] of [[0, 3.4, 8, 0], [0, -3.4, 8, 0], [4.6, 0, 6, 90], [-4.6, 0, 6, 90]]) { k.box(w, 3.6, 0.95, { mat: SAND, at: [x, 0, z], rot: y, tint: '#fffaf0', solid: true }); if (z > 0) for (const e of [-2.9, -1, 1, 2.9]) k.box(0.85, 0.6, 0.97, { mat: SAND, at: [x + e, 3.55, z], tint: '#ffffff' }); }
    // the keep is a cat, naturally
    k.add(turned([[2.7, 0], [2.55, 0.4], [2.35, 6], [2.5, 7.4], [2.05, 8.8], [0, 9.3]], { sides: 13 }), { mat: SAND, at: [0, 0, -0.6], tint: '#fff6e0' }); for (const q of [-1, 1]) k.cone(0.95, 1.9, { mat: SAND, at: [q * 1.35, 8.35, -0.6], rot: [0, q * 30, q * -14], sides: 5, tint: '#ffffff' }); face(k, [0, 6.9, 1.88], [-3, 0, 0], 1.2, v ? 'sleep' : 'smug', { dome: 2.1, ink: '#7a4f35', cheek: '#f0a070' }); hitCyl(k, 2.4, 8.6, [0, 0, -0.6], { mat: SAND });
    k.add(cutout([[-1.05, 0], [1.05, 0], [1.05, 1.5], [0.7, 2.25], [0, 2.55], [-0.7, 2.25], [-1.05, 1.5]]), { mat: PAINT, at: [0, 0.35, 3.92], tint: '#8a6038' }); k.group({ at: [0, 3.2, 3.95], scale: 0.24 }, () => fan(k, 5, 1.1, '#ff9a8a', 5)); for (const [x, z] of [[-4.6, 5.02], [4.6, 5.02]]) k.add(bead(0.36, 0.03, 7), { mat: PAINT, at: [x, 3.3, z - 0.02], scale: [0.8, 1.4, 1], tint: '#8a6038' }); pennant(4.6, 5.7, -3.4); pennant(-4.6, 5.7, -3.4);
    if (!v) { k.group({ at: [8.2, 0.4, 5.6], rot: [0, -30, 8] }, () => { k.add(turned([[1.15, 0], [1.6, 2.4], [1.75, 2.5], [1.75, 2.75], [1.45, 2.75], [1.3, 1.6]], { sides: 11 }), { mat: GLOSS, tint: '#ff6f61' }); k.tube([[-1.6, 2.6, 0], [-1.2, 3.9, 0.7], [0, 4.4, 1], [1.2, 3.9, 0.7], [1.6, 2.6, 0]], 0.12, { mat: PAINT, sides: 4, step: 1.1, tint: '#fffaf0' }); }); hitCyl(k, 1.6, 2.7, [8.2, 0.2, 5.6], { sides: 6 }); }
    else for (const [x, z, s] of [[7.4, 5, 0.32], [-7, 5.6, 0.26]]) k.group({ at: [x, 0.35, z], rot: [-20, x * -4, 0], scale: s }, () => fan(k, 5, 1.1, '#ffb45e', 6));
  });
}

// ------------------------------------------------------------------------------------------- sky and seasons

/** A cloud, `w` long, its middle at the origin. Scenery unless `solid` (cats stand on it, passing up through it) or `power` (it throws them up again). */
export function cloud(k: TrackKit, at: V3, o: PropOpts & { w?: number; color?: Hex; mood?: Mood; power?: number } = {}): void {
  const v = kind(o, 4), w = o.w ?? 30, c = o.color ?? '#ffffff', floor = !!(o.solid || o.power);
  put(k, `cloud${v}w${w}${c}${o.mood ?? ''}${floor}${o.power ?? ''}`, at, o, (r) => {
    const s = w / 30, shape: number[][] = [[[0, 1, 0, 6.6], [-6.5, -0.4, 1, 5], [7, -0.2, -0.6, 5.4], [-11.5, -1.6, -0.4, 3.4], [12, -1.4, 0.6, 3.2], [2.6, -1, 3.6, 4], [-2.6, 4.2, -1, 4.6]], [[-3, 1.4, 0, 6.2], [4.4, 0.2, 0.6, 5.6], [-9.6, -1, -0.4, 4.2], [10.6, -1.2, 0, 3.8], [0.6, 4, -1.2, 4.4], [-13, -2, 0.6, 2.4]], [[0, 0.4, 0, 5.4], [-6.8, 0, 0.4, 4.6], [6.8, 0.2, 0, 4.8], [-12, -1, 0, 3], [12.2, -1, 0.4, 2.9], [3.4, 3, -1, 3.6]], [[1.5, 2, 0, 7.4], [-6.4, -0.4, 0.4, 5.2], [8.4, -0.6, -0.4, 4.8], [-2.6, 6.4, -0.6, 4.4], [4.4, 6, 0.4, 3.8], [-11.4, -1.8, 0, 2.8]]][v];
    const list: Blob[] = shape.map(([x, y, z, q]) => ({ p: [x * s, (floor ? y * 0.5 : y) * s, z * s], r: q * s, sy: floor ? 0.64 : 0.8, tint: mix(mix(c, '#a9b8ee', 0.42), mix(c, '#fff3da', 0.35), Math.min(1, Math.max(0, (y + 2) / 6))) })); clumps(k, r, list, { mat: CLOUD, seg: 11, lump: 0.05 });
    if (o.mood) { const q = list[0]; face(k, [q.p[0], q.p[1] - 0.6 * s, q.p[2] + q.r * 0.99 + (v === 0 ? 1.2 * s : 0)], [4, 0, 0], 2.5 * s, o.mood, { dome: (q.r / (2.5 * s)) * 1.05 }); }
    if (floor) roost(k, list, 0, 0, { mat: CLOUD, sides: 16, rows: 6, soften: 2 * s, surf: { type: o.power ? 'bounce' : 'soft', power: o.power, oneWay: true, foot: 'snow' } });
  });
}

export function snowPile(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number } = {}): void {
  const v = kind(o, 3), w = o.w ?? 13, h = o.h ?? w * 0.4;
  put(k, `snowpile${v}w${w}h${h}`, at, o, (r) => {
    k.add(mound(r, w, h, w * 0.8, { sides: 18, rows: 5, lump: 0.3, steep: 0.46 }), { mat: SNOW, tint: '#ffffff' }); for (const [x, z, q] of [[0.46, 0.22, 0.42], [-0.44, 0.26, 0.36], [0.12, -0.36, 0.44]]) k.add(mound(r, w * q, h * q * 1.1, w * q * 0.9, { sides: 11, rows: 3, steep: 0.46 }), { mat: SNOW, at: [x * w, 0, z * w], tint: '#f0f5ff' }); for (const [x, z] of [[0.52, 0.42], [-0.3, 0.5]]) k.ball(w * 0.035, { mat: SNOW, at: [x * w, w * 0.02, z * w], seg: 7 });
    if (v === 1) k.group({ at: [0, h * 0.86, w * 0.16], rot: [22, 0, 0], scale: w / 13 }, () => { // somebody jumped first and thought later
      for (const q of [-1, 1]) { k.extrude([[-0.95, 0], [0.95, 0], [q * 0.35, 2.1]], 0.4, { mat: PAINT, at: [q * 1.35, -0.2, 0], rot: [0, q * 10, q * -8], tint: '#ff9f4a' }); k.add(cutout([[-0.5, 0], [0.5, 0], [q * 0.2, 1.2]]), { mat: PAINT, at: [q * 1.35, 0.1, 0.24], rot: [0, q * 10, q * -8], tint: '#ffb9a8' }); } }); if (v === 1) k.group({ at: [w * 0.06, h * 0.72, -w * 0.17], scale: w / 13 }, () => { k.tube([[0, -0.6, 0], [0.1, 1.6, -0.3], [0.9, 3, -0.3], [0.7, 4.5, 0], [-0.3, 5.2, 0.2]], (t) => 0.66 - t * 0.2, { mat: PAINT, sides: 7, step: 0.8, tint: '#ff9f4a' }); k.ball(0.5, { mat: PAINT, at: [-0.4, 5.25, 0.2], seg: 7, tint: '#fffaf0' }); });
    if (v === 2) k.group({ at: [w * 0.12, h * 0.4, w * 0.12], rot: [14, 20, -12], scale: w / 15 }, () => { rod(k, [0, 0, 0], [0, 8.6, 0], 0.26, { mat: PAINT, sides: 6, tint: WOOD }); k.tube([[-0.9, 8.6, 0], [-0.7, 9.8, 0], [0.7, 9.8, 0], [0.9, 8.6, 0]], 0.2, { mat: GLOSS, sides: 5, step: 1, tint: '#ee5a4c' }); rod(k, [-1, 8.6, 0], [1, 8.6, 0], 0.2, { mat: GLOSS, sides: 5, tint: '#ee5a4c' }); });
    k.add(mound(new Rng(v), w * 0.96, h * 0.96, w * 0.77, { sides: 10, rows: 3, lump: 0, steep: 0.5 }), { mat: SNOW, only: 'collision' });
  });
}

export function snowCat(k: TrackKit, at: V3, o: PropOpts & { scarf?: Hex } = {}): void {
  const v = kind(o, 3), scarf = o.scarf ?? (['#ee4b45', '#3f9fd6', '#5fb35a'] as const)[v];
  put(k, `snowcat${v}${scarf}`, at, o, (r) => { // a snowman, by cats
    const W: Hex = '#ffffff', coal: Hex = INKY; k.add(mound(r, 11, 0.8, 9.5, { sides: 14, rows: 2 }), { mat: SNOW, tint: '#f0f5ff' }); clumps(k, r, [{ p: [0, 3.3, 0], r: 3.9, sy: 0.95 }, { p: [0, 7.4, 0.1], r: 2.4, sy: 0.9 }], { mat: SNOW, seg: 14, lump: 0.05, tint: W }); k.ball(2.9, { mat: SNOW, at: [0, 9.9, 0.2], scale: [1.12, 0.92, 0.98], seg: 14, tint: W });
    k.tube([[0.5, 1.4, -2], [3, 1.05, -3.9], [5.3, 1.2, -2.7], [6, 1.9, -0.9], [5.4, 3, 0.2], [4.7, 3.7, 0]], (t) => 1.12 * (t > 0.86 ? Math.sqrt(1 - ((t - 0.86) / 0.145) ** 2) : 1) * (1 - t * 0.3), { mat: SNOW, sides: 7, step: 1.25, tint: '#f0f5ff' }); for (const q of [-1, 1]) { k.cone(1.15, 2.3, { mat: SNOW, at: [q * 1.95, 11.6, 0.1], rot: [0, q * 20, q * -20], sides: 6, tint: W }); k.add(cutout([[-0.5, 0], [0.5, 0], [0, 1.15]]), { mat: PAINT, at: [q * 1.98, 11.85, 1.0], rot: [-14, q * 16, q * -20], tint: '#ffb3b8' }); k.ball(1.05, { mat: SNOW, at: [q * 1.7, 0.75, 3.3], scale: [1, 0.7, 1.25], seg: 7, tint: W });
      if (v === 2) k.add(stroke(0.42, 200, 340, 0.2), { mat: PAINT, at: [q * 1.15, 10.4, 2.82], rot: aim(q * 22, 8), tint: coal }); else k.add(bead(0.44, 0.3, 7), { mat: GLOSS, at: [q * 1.15, 10.4, 2.62], rot: aim(q * 22, 8), tint: coal }); k.add(bead(0.42, 0.06, 8), { mat: PAINT, at: [q * 2, 9.55, 2.4], rot: aim(q * 40, -4), tint: '#ffb3b8' });
      for (const e of [-1, 0, 1]) k.tube([[q * 1.9, 9.5 + e * 0.16, 2.45], [q * 3.6, 9.8 + e * 0.5, 2.9], [q * 4.8, 9.7 + e * 0.95, 2.7]], (t) => 0.1 - t * 0.05, { mat: PAINT, sides: 3, step: 1.8, tint: '#7a5240' }); // whiskers are twigs
      const hand: V3 = q > 0 ? [5, 10.55, 1.1] : [-5.1, 6.5, 1.6]; k.tube([[q * 2.2, 7.6, 0.4], q > 0 ? [4.2, 9.6, 1] : [-3.8, 7.3, 1.2], hand, q > 0 ? [5.6, 11.4, 1.2] : [-6, 5.9, 1.7]], (t) => 0.24 - t * 0.12, { mat: BARK, sides: 5, step: 1.6, tint: '#a87858' }); for (const e of [-1, 1]) rod(k, hand, q > 0 ? [5.6 + e * 0.5, 11.2 - e * 0.35, 1.5] : [-5.8 + e * 0.45, 6.2 + e * 0.75, 2.1], 0.1, { mat: BARK, sides: 3, tint: '#a87858' }); } // one waves, one hangs
    k.cone(0.42, 1.7, { mat: PAINT, at: [0, 9.75, 2.9], rot: [94, 0, 0], sides: 7, tint: '#ff8a2b' }); for (const q of [-1, 1]) k.add(stroke(0.42, q > 0 ? 190 : 350, q > 0 ? 340 : 200, 0.2), { mat: PAINT, at: [q * 0.4, 9.15, 3.02], tint: coal }); for (const [y, z] of [[7.3, 2.35], [6.2, 2.85], [4.6, 3.65]]) k.add(bead(0.36, 0.24, 7), { mat: GLOSS, at: [0, y, z], rot: aim(0, 10), tint: coal });
    k.torus(2.25, 0.62, { mat: PAINT, at: [0, 8.05, 0.1], seg: 14, sides: 5, scale: [1, 0.85, 1], tint: scarf }); for (const [x, a, l] of [[1.1, 14, 3.4], [1.9, 32, 2.5]]) for (let i = 0; i < 4; i++) k.box(1.05, l / 4 + 0.02, 0.32, { mat: PAINT, at: [x + i * 0.1, 7.75 - ((i + 1) * l) / 4, 2.35 - (x - 1.1) * 0.5 + i * 0.28], rot: [-9, a, 0], tint: i % 2 ? '#fff6e4' : scarf });
    if (v === 0) k.group({ at: [-0.3, 12.05, 0.1], rot: [-4, 0, 10] }, () => { k.add(turned([[1.55, 0], [1.75, 1.9], [1.9, 2], [1.9, 2.35], [0, 2.3]], { sides: 12 }), { mat: GLOSS, tint: '#4fa8d8' }); k.torus(1.55, 0.2, { mat: GLOSS, at: [0, 0.15, 0], seg: 12, sides: 3, tint: '#8fd0ee' }); k.tube([[-1.55, 0.3, 0], [-1.3, 0.1, 1.5], [0, -0.3, 2.1], [1.3, 0.1, 1.5], [1.55, 0.3, 0]], 0.1, { mat: PAINT, sides: 4, step: 1, tint: '#e8f4fb' }); }); // it was a bucket this morning
    if (v === 1) { k.tube([[-2.9, 10.3, 0.2], [-2.3, 12.3, 0.2], [0, 13, 0.2], [2.3, 12.3, 0.2], [2.9, 10.3, 0.2]], 0.24, { mat: PAINT, sides: 5, step: 1.2, tint: '#7a5ac0' }); for (const q of [-1, 1]) k.ball(1.05, { mat: PAINT, at: [q * 3.2, 10.1, 0.2], scale: [0.6, 1, 1], seg: 8, tint: '#ff8fb4' }); }
    if (v === 2) minnow(k, [-5.8, 7.4, 1.3], [-70, 60, 0], 1.7, '#ff9a4a'); hitCyl(k, 3.8, 6, [0, 0, 0], { mat: SNOW }); hitCyl(k, 2.8, 6.4, [0, 6, 0], { mat: SNOW });
  });
}

/** A row along X, hanging down from the origin: gutters, branches, cave mouths. */
export function icicles(k: TrackKit, at: V3, o: PropOpts & { len?: number; h?: number; snow?: boolean } = {}): void {
  const v = kind(o, 3), len = o.len ?? 14, h = o.h ?? 5, snow = o.snow ?? true;
  put(k, `icicles${v}${len}h${h}${snow}`, at, o, (r) => {
    const n = Math.max(2, Math.round(len / 1.35)); for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * len + r.range(-0.2, 0.2), t = 0.3 + 0.7 * Math.abs(Math.sin(i * 1.9 + v * 1.3)) ** 1.3, l = h * t * r.range(0.85, 1.05), w = 0.36 + l * 0.085, z = r.range(-0.1, 0.1), tilt = r.range(-3, 3);
      k.group({ at: [x, snow ? -0.32 : 0, z], rot: [0, 0, tilt] }, () => { const tint = r.pick(['#9fdcff', '#86ccfa', '#bdeaff'] as Hex[]), D = Math.max(0.2, w * 0.36); k.add(turned([[0, -l], [D * 0.9, -l + D * 0.6], [D * 1.05, -l + D * 1.8], [w * 0.74, -l * 0.36], [w * 1.12, 0.1]], { sides: 7, warp: (_, y) => 1 + 0.06 * Math.sin(y * 3.4 + i) }), { mat: GLOSS, tint }); // fat drops that froze on the way down
        k.add(turned([[w * 1.02, -l * 0.13], [w * 1.2, 0.12], [0, 0.34]], { sides: 7 }), { mat: GLOSS, tint: '#eefaff' }); if (l > h * 0.42) for (const s of [0, 180]) k.group({ rot: s }, () => k.add(cutout([[-0.1, -l * 0.2], [0.08, -l * 0.22], [0.05, -l * 0.5], [-0.05, -l * 0.52]]), { mat: PAINT, at: [-w * 0.24, 0, w * 0.93], rot: [10, -14, 0], tint: '#ffffff' })); });
    }
    if (snow) { const c = Math.max(2, Math.round(len / 3)); for (let i = 0; i < c; i++) { const e = i === 0 || i === c - 1; k.add(mound(r, (len / c) * r.range(1.35, 1.6), e ? 1.1 : r.range(1.3, 1.9), r.range(2.5, 3), { sides: 10, rows: 3, steep: 0.42, lump: 0.2 }), { mat: SNOW, at: [((i + 0.5) / c - 0.5) * len * 0.97, -0.55, r.range(-0.1, 0.1)], id: 0.3, tint: '#ffffff' }); } k.box(len, 0.5, 1.9, { mat: SNOW, at: [0, -0.62, 0], id: 0.3, tint: '#eaf2ff' }); }
  });
}

const FALL: Hex[] = ['#f08a2e', '#e2503a', '#f7c33c', '#c9553a', '#ffaa4a'];
const MAPLE: P2[] = [[0, 0], [0.12, 0.42], [0.62, 0.3], [0.52, 0.66], [1.05, 0.98], [0.72, 1.12], [0.78, 1.5], [0.36, 1.34], [0, 2], [-0.36, 1.34], [-0.78, 1.5], [-0.72, 1.12], [-1.05, 0.98], [-0.52, 0.66], [-0.62, 0.3], [-0.12, 0.42]];
/** Loose leaves on a heap: `on(yaw, 0..1)` tells where. */
function litter(k: TrackKit, r: Rng, n: number, on: (a: number, t: number) => V3): void {
  for (let i = 0; i < n; i++) { // they lie flat on the slope, a corner up here and there
    const a = i * 137.5 + r.range(-20, 20), t = Math.sqrt((i + 0.5) / n), p = on(a, t), b = on(a, t + 0.03), e = 90 - Math.atan2(p[1] - b[1], Math.hypot(b[0] - p[0], b[2] - p[2])) / RAD, s = r.range(0.62, 1); k.group({ at: p, rot: aim(a + r.range(-12, 12), Math.min(90, e) + r.range(-16, 10), r.range(0, 360)), scale: s }, () => k.add(i % 3 ? cutout(MAPLE) : leaf(1.9, 1.1, { seg: 3, fold: 16 }), { mat: SHEET, at: i % 3 ? [0, -1, 0.14] : [0, -0.95, 0.16], rot: i % 3 ? 0 : UP, tint: r.pick(FALL) }));
  }
}

export function leafPile(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number } = {}): void {
  const v = kind(o, 3), w = o.w ?? 14, h = o.h ?? w * 0.36;
  put(k, `leafpile${v}w${w}h${h}`, at, o, (r) => {
    k.add(mound(r, w, h, w * 0.82, { sides: 18, rows: 5, lump: 0.12, steep: 0.52 }), { mat: LITTER, tint: '#ffffff' }); litter(k, r, 34, (a, t) => { const q = t * 1.14, e = Math.min(1, q); return [sin(a) * q * w * 0.482, Math.max(0.02, h * cos(e * 90) * 0.97), cos(a) * q * w * 0.395]; });
    if (v === 1) k.group({ at: [0, h * 0.72, w * 0.17], rot: [-6, 0, 5], scale: w / 14 }, () => { // nobody here
      const fur: Hex = '#7a628f'; k.ball(2.5, { mat: PAINT, scale: [1.12, 0.92, 0.9], seg: 12, tint: fur }); for (const q of [-1, 1]) { k.extrude([[-1, 0], [1, 0], [q * 0.35, 2.1]], 0.5, { mat: PAINT, at: [q * 1.6, 1.35, 0.1], rot: [0, q * 10, q * -14], tint: fur }); k.add(cutout([[-0.55, 0.1], [0.55, 0.1], [q * 0.2, 1.35]]), { mat: PAINT, at: [q * 1.62, 1.45, 0.38], rot: [0, q * 10, q * -14], tint: '#ff9fa0' }); eye(k, [q * 1.02, 0.42, 1.98], aim(q * 18, 6), 0.72, { look: [0.3, 0.1], lid: 0.12, skin: fur, white: '#f3f08a', slit: true }); } k.add(cutout([[-0.24, 0.16], [0.24, 0.16], [0, -0.18]]), { mat: PAINT, at: [0, -0.22, 2.3], tint: '#ff8f9a' }); k.group({ at: [0.5, 2.28, 0.5], rot: aim(30, 62, 40), scale: 1.05 }, () => k.add(cutout(MAPLE), { mat: SHEET, at: [0, -1, 0.1], tint: FALL[2] })); });
    if (v === 1) litter(k, r, 7, (a, t) => [sin(a) * t * 3, h * 0.52 - t * 0.5, w * 0.17 + 2 + Math.abs(cos(a)) * t]); k.add(mound(new Rng(v), w * 0.96, h * 0.96, w * 0.78, { sides: 10, rows: 3, lump: 0, steep: 0.5 }), { mat: LITTER, only: 'collision' });
  });
}

/** Puffed-up star looking at +Z, origin in the middle. `hang` = length of the thread it hangs on. */
export function star(k: TrackKit, at: V3, o: PropOpts & { r?: number; color?: Hex; mood?: Mood | 'none'; hang?: number } = {}): void {
  const v = kind(o, 3), R = o.r ?? 4, c = o.color ?? '#ffd23a', mood = o.mood ?? (['happy', 'sleep', 'smug'] as const)[v];
  put(k, `star${R}${c}${mood}${o.hang ?? ''}`, at, o, () => {
    k.group({ scale: R / 4 }, () => { const out = (a: number): number => { const q = Math.abs(((((a * 5) / TAU) % 1) + 1.5) % 1 - 0.5) * 2; return 4.35 * 0.47 * 0.588 / (Math.max(0.001, sin(q * 36)) + 0.47 * sin(36 - q * 36)) * (1 - 0.09 * Math.exp(-((q / 0.16) ** 2))); }; k.add(patch(50, 6, (u, w) => { const a = -u * TAU, b = w * Math.PI, q = Math.sin(b) ** 0.72 * out(a); return [Math.sin(a) * q, Math.cos(a) * q, -Math.cos(b) * (1.15 + 0.25 * Math.sin(b))]; }, 12, 6), { mat: SHINE, tint: c }); if (mood !== 'none') face(k, [0, -0.12, 1.12], [0, 0, 0], 1.05, mood, { cheek: '#ff8f5a', dome: 5 }); });
    if (o.hang) k.tube([[0, R * 0.9, 0], [0, R * 0.9 + o.hang, 0]], 0.06, { mat: PAINT, sides: 3, straight: true, step: 99, tint: '#fff6e4' });
  });
}

/** Crescent moon looking at +Z, origin in the middle, R = its outer radius. Its body collides: cats like to sit in it. */
export function moon(k: TrackKit, at: V3, o: PropOpts & { r?: number; color?: Hex; mood?: Mood; cap?: boolean } = {}): void {
  const v = kind(o, 2), R = o.r ?? 8, c = o.color ?? '#ffe79a', mood = o.mood ?? (v ? 'smug' : 'sleep'), cap = o.cap ?? !v;
  put(k, `moon${R}${c}${mood}${cap}`, at, o, () => k.group({ scale: R / 8 }, () => {
    const mid = (t: number): V3 => { const a = 62 + t * 236, q = 5.25 + 2.5 * (2 * t - 1) ** 2; return [cos(a) * q, sin(a) * q, 0]; }, rad = (t: number): number => 2.75 * Math.sin(Math.PI * t) ** 0.72 + 0.12, P = Array.from({ length: 13 }, (_, i) => mid(i / 12)); k.group({ scale: [1, 1, 0.85] }, () => { k.add(G.tube(P, rad, { sides: 12, step: 1.5 }), { mat: SHINE, tint: c }); k.add(G.tube(P, rad, { sides: 6, step: 3 }), { mat: GLOSS, only: 'collision' }); });
    const on = (t: number, off: number, s: number): void => { const p = mid(t), l = Math.hypot(p[0], p[1]), R = rad(t), z = 0.85 * Math.sqrt(R * R - off * off); k.add(bead(s, 0.05, 9), { mat: SHINE, at: [p[0] * (1 + off / l), p[1] * (1 + off / l), z + 0.03], rot: [0, 0, 0], tint: mix(c, '#e89a3a', 0.42) }); }; for (const [t, off, s] of [[0.24, 0.5, 0.52], [0.31, -0.75, 0.3], [0.74, 0.5, 0.42], [0.8, -0.35, 0.28], [0.68, -0.8, 0.24]]) on(t, off, s);
    const f = mid(0.5); face(k, [f[0] + 0.25, f[1] + 0.2, 2.42], [0, 4, 0], 1.85, mood, { cheek: '#ffa05a', dome: 1.55 });
    if (cap) { const p = mid(0.09); k.group({ at: p, rot: [0, 0, -99] }, () => { k.add(turned([[1.5, 0], [1.35, 0.9], [0.95, 2.2], [0.5, 3.6], [0.2, 4.6]], { sides: 11, bend: (y) => [0.16 * Math.max(0, y - 1.7) ** 2, 0] }), { mat: PAINT, tint: '#5f7fd6' }); k.add(turned([[1.3, -0.35], [1.68, -0.15], [1.66, 0.3], [1.35, 0.45]], { sides: 11 }), { mat: PAINT, tint: '#fff6e4' }); k.ball(0.75, { mat: PAINT, at: [1.55, 4.95, 0], seg: 8, tint: '#fff6e4' }); }); }
  }));
}

/** World wound out of yarn, with a ring of stray thread and the needles still in it. Origin in the middle, the ball collides. */
export function planet(k: TrackKit, at: V3, o: PropOpts & { r?: number; color?: Hex; ring?: Hex | false; needles?: boolean } = {}): void {
  const v = kind(o, 4), R = o.r ?? 7, c = o.color ?? (['#ff8a7a', '#6fc3e8', '#a98bea', '#8fd07a'] as const)[v], ring = o.ring ?? (['#ffd25a', '#ff9fc4', '#7fe0c8', '#ffb45e'] as const)[v], needles = o.needles ?? v !== 1;
  put(k, `planet${R}${c}${ring}${needles}`, at, o, () => k.group({ scale: R / 7 }, () => {
    k.ball(7, { mat: YARN, seg: 18, rot: [20, 30, 24], tint: c, solid: true }); const wrap = (a: number, b: number, off: number, w: number, tint: Hex): TrackKit => k.add(patch(26, 1, (u, q) => { const e = off + (q - 0.5) * w; return [Math.sin(u * TAU) * cos(e) * 7.12, sin(e) * 7.12, Math.cos(u * TAU) * cos(e) * 7.12]; }, 44, 2), { mat: YARN, rot: [a, b, 0], uvRot: 90, tint }); wrap(64, 20, 4, 15, mix(c, '#ffffff', 0.4)); wrap(-28, 80, -6, 13, sunny(c, 0.35)); wrap(12, 160, 20, 11, deep(c, 0.15)); // fresh turns over old ones
    if (ring) k.group({ rot: [16, 0, -14] }, () => { for (const [q, w, t] of [[9.4, 0.42, ring], [10.5, 0.5, sunny(ring, 0.45)], [11.7, 0.42, ring], [12.6, 0.26, mix(ring, '#ffffff', 0.4)]] as const) k.torus(q, w, { mat: YARN, seg: 26, sides: w < 0.3 ? 3 : 4, scale: [1, 0.6, 1], tint: t }); k.tube([[12.5, 0, 0.8], [13.6, -1.2, 3.2], [12.6, -3.6, 4.6], [13.8, -6, 4], [13, -8.4, 5]], 0.22, { mat: YARN, sides: 5, step: 1.6, tint: ring }); });
    if (needles) for (const q of [-1, 1]) k.group({ rot: [q * 18, 25, q * 30 + 6] }, () => { rod(k, [0, 4, 0], [0, 13.6, 0], 0.32, { mat: GLOSS, sides: 7, tint: '#f3e0c4' }); k.ball(0.85, { mat: GLOSS, at: [0, 13.9, 0], seg: 8, tint: q > 0 ? '#ff5d6b' : '#4fb0e8' }); });
  }));
}

// ------------------------------------------------------------------------------------------- helpers that move

/** Lets something small fly or swim a lazy round for ever: roam(k, [x, y, z], { r: 12 }, () => butterfly(k, [0, 0, 0])). `at` = middle, r x d = how far it strays, h = up and down, time = seconds for a round. Never solid. */
export function roam(k: TrackKit, at: V3, o: { r?: number; d?: number; h?: number; time?: number; seed?: number; scale?: number }, build: () => void): void {
  const q = new Rng(`roam${o.seed ?? 0},${at.join()}`), O = k.toWorld(at), X = k.toWorld([at[0] + 1, at[1], at[2]]), s = Math.hypot(X[0] - O[0], X[1] - O[1], X[2] - O[2]), R = (o.r ?? 12) * s, D = (o.d ?? (o.r ?? 12) * 0.7) * s, H = (o.h ?? 2) * s, T = o.time ?? 14, ph = q.range(0, TAU), way = q.chance(0.5) ? 1 : -1, n = q.int(2, 3), a2 = q.range(0, TAU);
  const P = (t: number): V3 => { const a = way * (t / T) * TAU + ph; return [O[0] + Math.sin(a) * R * 0.8 + Math.sin(a * 2 + a2) * R * 0.2, O[1] + Math.sin(a * n + a2) * H * 0.75 + Math.sin(a * 5) * H * 0.25, O[2] + Math.cos(a) * D * 0.8 + Math.cos(a * 3 + a2) * D * 0.2]; }, e = new Euler(0, 0, 0, 'YXZ');
  k.mover(`roam-${at.map((x) => x.toFixed(1)).join()}-${o.seed ?? 0}`, { solid: false, motion: (t, pos, quat) => { const a = P(t), b = P(t + 0.12), c = P(t + 0.24), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], turn = Math.atan2(dx * (c[2] - b[2]) - dz * (c[0] - b[0]), dx * (c[0] - b[0]) + dz * (c[2] - b[2])); pos.set(a[0], a[1], a[2]); e.set(-Math.atan2(dy, Math.hypot(dx, dz)) * 0.7, Math.atan2(dx, dz), Math.max(-0.5, Math.min(0.5, turn * 3))); quat.setFromEuler(e); }, build: () => k.group({ scale: s * (o.scale ?? 1) }, build) });
}

type Wild = 'grass' | 'daisy' | 'tulip' | 'poppy' | 'clover' | 'fern' | 'mushroom' | 'rock' | 'leaf';
/** Scatters small wild things over w x d round `at`, on height(x, z) if given, leaving out wherever keep(x, z) says no (track units, like `at`). Cheap: all of it is instanced and nothing collides, except rocks. */
export function meadow(k: TrackKit, at: V3, o: { w?: number; d?: number; n?: number; mix?: Wild[]; seed?: number; scale?: number; color?: Hex; keep?: (x: number, z: number) => boolean; height?: (x: number, z: number) => number } = {}): void {
  const r = new Rng(`meadow${o.seed ?? 0}`), w = o.w ?? 60, d = o.d ?? 60, s = o.scale ?? 1, kinds = o.mix ?? ['grass', 'grass', 'grass', 'daisy', 'clover', 'poppy'];
  for (let i = 0, n = o.n ?? Math.round((w * d) / 60); i < n; i++) {
    const x = at[0] + (((i + 0.5) * 0.7548777) % 1 - 0.5) * w + r.range(-0.03, 0.03) * w, z = at[2] + (((i + 0.5) * 0.5698403) % 1 - 0.5) * d + r.range(-0.03, 0.03) * d; if (o.keep && !o.keep(x, z)) continue; // evenly strewn, never in rows
    const p: V3 = [x, o.height ? o.height(x, z) : at[1], z], q = { rot: r.range(0, 360), scale: s * r.range(0.8, 1.2), seed: r.int(0, 11) }; switch (kinds[i % kinds.length]) { case 'grass': grassTuft(k, p, { ...q, color: o.color }); break; case 'daisy': daisy(k, p, q); break; case 'tulip': tulip(k, p, q); break; case 'poppy': poppy(k, p, q); break; case 'clover': clover(k, p, q); break; case 'fern': fern(k, p, q); break; case 'mushroom': mushroom(k, p, { ...q, kind: r.chance(0.5) ? 'red' : 'brown', scale: q.scale * 0.6 }); break; case 'rock': rock(k, p, { ...q, scale: q.scale * 0.6 }); break; default: fallenLeaf(k, p, q); }
  }
}
export function fallenLeaf(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = kind(o, 5), beech = v % 2 === 1, c = FALL[v], half: P2[] = beech ? [[0, 0], [0.34, 0.2], [0.66, 0.6], [0.8, 1.1], [0.64, 1.6], [0.3, 2.1], [0, 2.75]] : MAPLE.slice(0, 9);
  put(k, `fallen${v}`, at, o, () => k.group({ at: [0, 0.1, 1.35], rot: [-85, 0, 0], scale: 1.35 }, () => { // folded along the middle, the way they come down
    for (const e of [1, -1]) k.group({ rot: [0, -e * 20, 0] }, () => { k.add(cutout(half.map(([x, y]): P2 => [x * e, y])), { mat: SHEET, tint: e > 0 ? c : mix(c, '#fff0b0', 0.22) }); for (const [x, y] of beech ? [[0.6, 1.15], [0.45, 1.75]] : [[0.5, 0.42], [0.86, 0.98], [0.62, 1.38]]) k.add(cutout([[0, y * 0.45], [x * e, y], [0, y * 0.45 + 0.09]]), { mat: SHEET, at: [0, 0, 0.03], tint: mix(c, '#fff3c4', 0.6) }); });
    k.tube([[0, 0.12, 0.02], [0.03, -0.45, 0.06], [0.16, -0.95, 0.3]], (t) => 0.035 + t * 0.03, { mat: PAINT, sides: 4, step: 0.6, tint: mix(c, '#9c4a2c', 0.55) });
  }));
}
