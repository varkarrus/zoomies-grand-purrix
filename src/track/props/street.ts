// STREET: city, harbour, workshop, houses.   import * as S from '../props/street.ts';   S.van(k, [x, y, z], { rot: 40, scale: 0.4, seed: 1 });
//
// Call: name(k, at, { rot, scale, tint, solid, seed, ...options }). Everything stands on y = 0 at its origin and looks at +Z, unless its line says otherwise. Outdoor tracks: scale 0.4.
// Sizes: width x height (x depth) in units, 10 = 1 m. Lengths in options are measured the same way, so `scale` scales them too (only house and the stretched things differ, see there).
// [n] = how many different ones `seed` gives. Without a seed the place decides: neighbours differ by themselves, and change when you move them.
// Colour: `color` repaints a prop (a Hex), `tint` multiplies ALL of it. A pair `colors: [a, b]` paints stripes.
// Solid: "walk 4.7" = stand on it at that height, "body" = a simple solid, "climb" = cats run up it for ever, "1-way" = a floor that can be jumped through from below, "-" = nothing there.
// WALL = its back is the plane z = 0. Turn it to your wall with rot: 90 = a wall that looks at +X, 180 = at -Z, -90 = at -X.
// `light: true` adds a real light: use few. Lamps, lit windows and neon glow without it. `bouncy: true` makes the cloth a trampoline that lifts 8 to 9. `rail: true` = cats can grind along it.
// ~ = has a part that moves (a mover, one draw call each; false keeps it still). On your own movers such parts just keep still.
//
// HOUSE
// house          22 x 32 x 18 + roof   door, windows, shutters, flowers at +Z; plain windows at -Z; the walls at -X and +X have flat windows or a mural, nothing sticks out: run along them. ORIGIN = middle of the footprint   walk (roof too)
//                { w: 22, d: 18, base: 0 } are lengths on YOUR TRACK, never scaled. `scale` (0.4 if you leave it out!) = size of doors and storeys. base = how far the walls go on below (slopes).
//                { floors: 3 (eaves at 2 + 10 x floors), roof: 'gable' | 'flat' | 'terrace' (cloth roof, table, trees), ridge: 'x' | 'z', color, roofColor, shutters: Hex | false, timber: false,
//                  shop: 'NAME' (shopfront; its awning is a 1-way floor 8 up), lit: 0.25 (share of lit windows), mural: icon | false (on a side wall; half of the houses have one) }
//                What you leave out is chosen by `seed` (or by the place): every seed is another house. 280..880 triangles, no draw calls of its own.
//
// STREET                                                                                                  solid
// streetLamp     14 x 40 'old', a lantern with a face, 10 x 37 'swan', a cat's tail that holds a lamp out to z = 16   body 36 / 32   { style: 'old' | 'swan', color, lit: true, light, poster: 'LOST\nHUMAN' }
// trafficLight   9 x 31, changes by itself, its tail hangs out. arm: 22 = hangs over the road at x = 22, 26 to 41 up   body   { arm: 0, color }
// bench          18 x 11.4 x 10, two iron cats hold it                                                    walk 4.7       { color, iron }
// litterBin      6.5 x 12.5                                                                               walk 7.6       { color, full: true }
// binBags        10 x 7 x 9                                                                               walk ~4                                                         [3]
// dumpster       23 x 13 x 12, somebody looks out of it; 24 high with the lid up                          walk 11..13    { color, open: false }
// postBox        10 x 14 x 8, eats a letter                                                               walk 12        { color }
// phoneBooth     11.4 x 27.5 x 11.4 with ears, door ajar to z = 8, but solid                              walk 24        { color, text: 'TELEPAW' }
// vendingMachine 10 x 23 x 11 with ears and teeth                                                         walk 19        { color, text: 'TUNA COLA', light }
// fireHydrant    8 x 8.7                                                                                  body           { color }
// parkingMeter   8 x 15, a cat's head with a dial for each eye                                            body           { color, text: 'FEED ME' }
// manhole        8 across, lies on the road; open: the cover lies at +X, a cat looks out to +Z, 2 high    -              { open: false, color }
// newspapers     7.5 x 7.4 x 6 with a paper hat on top                                                    walk 0.6 n     { n: 7, headline: 'TEXT' }                       [4]
// suitcase       9 x 8 x 3.4 standing; n = 2..4: lying in a stack, 3 / 5.5 / 8 / 10 high                  walk           { n: 1, color }                                  [4]
// bird           2.3 x 3.5 x 4.5 pigeon, gull a quarter larger, sparrow smaller; unimpressed              -              { kind: 'pigeon' | 'gull' | 'sparrow' }          [3]
// flowerBox      12.6 x 6.6 x 4                                                                           walk 2.9       { w: 12, color }                                 [3]
//
// ON WALLS
// shutters       WALL window 16 x 13; w, h = the opening. ORIGIN = under the sill                         -              { w: 7, h: 10.5, color, frame, lit: false, flowers, cat }   [4]
// doorSteps      WALL front door, 13 x (19 + 1.5 n) x (2.2 + 2.2 n), n steps up to it                     walk (steps)   { n: 3, color, frame, mat: 'GO AWAY', light }    [4]
// balcony        WALL, railing 7 high, brackets 6 down. ORIGIN = height of its floor                      walk 0         { w: 18, d: 7, kind: 'iron' | 'wood', color, door: true, flowers: true, rail }   [3]
// awning         WALL, striped, with a valance. ORIGIN = height of its FRONT edge                         1-way          { w: 18, d: 8, rise: 4, colors: [a, b], text: 'SHOP' (board above), board: Hex, bouncy, power: 30 }
// hangingSign    WALL, 1.6 x 9 x 11, sticks out to +Z, read from both sides, lowest point y = 0           body           { shape: 'plank' | 'fish' | 'round' | 'mug', text, icon, color, fg }
// neonSign       WALL 'board' sticks out to z = 8.6, letters 3.5 each from y = 0 up, both sides           body           { kind: 'board' | 'fish' | 'cat' | 'bowl', text: 'NOODLES', color, color2, panel: true, light }   [4]
//                WALL 'fish', 'cat' 18 x 12, 'bowl' 13 x 9: tubes flat on the wall, ORIGIN = their middle
// fireEscape     WALL, 27 x 81 x 9, platforms at 30, 55, 80; leap for the ladder (starts 5 up). Stairs can be run, but are steep; railings are not solid. ORIGIN = street level   1-way, ladder climb   { w: 27, d: 8, floors: 3, first: 30, floorH: 25, color, ladder: true } fits house
// airCon         WALL 12 x 13 x 8 with ribbons in the wind; 'roof' stands, 10 x 9 x 6                     walk 10 / 8.6  { mount: 'wall' | 'roof', color, ribbons: true }
// paperLantern   ORIGIN = its hook; 6 x 10 'round' and 'cat', 4 x 12 'long'                               -              { kind: 'round' | 'long' | 'cat', color, light }  [4]
//
// ON ROOFS
// waterTank      20 x 41 x 20 (legs + 25)                                                                 walk, ladder at its (+X, +Z) corner climb   { legs: 16, color, roof: Hex, text: 'WATER\n(YUCK)' }
// chimneyPots    15 x 21 x 8 (3.9 per pot; h = brickwork, sink it into the roof)                          walk h + 1     { h: 13, pots: 3, color }                       [3]
// skylight       16 x 7 x 14, ridge along X, somebody looks up                                            walk 2.2..7    { w: 14, d: 12, lit: true, color }
// ventPipe       7 x h 'mushroom', 'cowl' listens to +Z, 'turbine' ~                                      walk h         { kind: 'mushroom' | 'cowl' | 'turbine', h: 8 / 13 / 8, color }
// satelliteDish  11.4 x 14 x 9, looks up over +Z, a cat sleeps in it; with `icon` it is painted instead   body           { color, cat: true, icon }                       [3]
// tvAntenna      14.5 x 17, a fishbone                                                                    body           { perch: true (a bird), color }                 [3]
// weatherVane    14 x 16, a cat ~                                                                         body           { color, turn: true }
//
// VEHICLES (front +Z)
// van            19 (24 with its whiskers) x 21 x 48, + 7 of luggage or + 13 of fish                      walk 20.7      { color, color2, text, topper: 'luggage' | 'fish' | 'none' }   [3]
// scooter        8 x 14 x 17.6                                                                            body, seat 8   { color, color2 }                               [3]
// bicycle        6 x 12 x 18                                                                              body           { color }                                       [4]
//
// MARKET, CAFE
// foodStall      26 x 24 x 18, counter at +Z                                                              walk 8.1, roof 1-way 19..24   { goods: 'fish' | 'fruit' | 'cheese' | 'noodles' | 'yarn', colors, text, bouncy, light }   [5]
// marketUmbrella 21 x 23.5 with a fish on top; bouncy: fat and stuffed, 23.5 across                       1-way 16..21   { r: 11, colors, bouncy }                       [3]
// cafeTable      10.7 x 7.6 x 10.7 (12 with the flower), three paws                                       walk 7.6       { cloth: Hex | false, setting: 'coffee' | 'fish' | 'none' }
// cafeChair      5.4 x 10.5 x 6, the back has ears and whiskers                                           walk 5         { color, cushion: Hex | false }                 [3]
//
// GOODS
// crate          9 x 8.4 x 9 closed, one of the three has a missing board and eyes; 9 x 5 x 7 open with `fill` (goods up to 7)   walk h   { w, h, d, color, icon: 'paw' .., fill: 'fish' | 'oranges' | 'bottles' | 'yarn' }   [3]
// barrel         7.4 x 9.3 'wood', 6.2 x 9.5 'oil' (a tin of tuna); 7 high when lying (along X)           walk 9.2       { kind: 'wood' | 'oil', color, color2 (bands), lying: false }   [3]
// pallet         12 x 2 x 10.5                                                                            walk 2 n       { n: 1, color }                                 [2]
// sack           6 x 8 with ears, 6 x 6.5 when open                                                       soft           { open: 'kibble' | 'coffee' | 'oranges', color }   [3]
// tyreStack      6.5 x 8; bouncy lifts 5                                                                  walk 2 n       { n: 4, colors, bouncy, flowers }               [3]
//
// HARBOUR
// rowBoat        11 x 7 x 29 (25 without its rope), bow at +Z, leans by `tilt`; bob ~ floats, water ~2 up walk 1         { color, color2, text, tilt: 6, bob: false }    [3]
// buoy           11 x 15; bob ~ floats, water 2.5 up                                                      walk 5         { color, bob: false }
// bollard        'dock' 8 x 8 (11 with its mooring line), 'post' 3.6 x 11.5 with ears, 'pile' 5.5 x h (climb) [3]   body        { kind: 'dock' | 'post' | 'pile', h: 13 (pile), color, rope: true }
// lifebuoy       14 x 20 x 5 on its board; stand: false = WALL ring with ears, 8 x 9                      walk 14..19 / -   { stand: true, color, text: 'IN CASE OF BATH' }
// fishingNet     'rack' 21 x 13, WALL 'wall' w x 11, 'heap' 9 x 5 (soft)                                  walk 12.5 / -  { kind: 'rack' | 'wall' | 'heap', w: 18, color }
// anchor         16 x 16 x 7                                                                              body           { color }
// ropeCoil       7 x 3.6 (10 with its loose end)                                                          climb
//
// WORKSHOP, BUILDING SITE
// ladder         7 x (length + 1), scratching rope behind the rungs, top leans to -Z                            climb          { length: 24, lean: 0 (degrees), color }
// scaffolding    21 x 25 x 11; decks every h / levels, at scale 0.4 each is one leap up; posts 5 higher     1-way decks    { w: 18, h: 20, d: 8, levels: 2, net: false, color, text: 'MIND THE CAT' }
// girder         4.6 x 6 along Z, middle at the origin, fish-shaped holes                                 walk 6         { length: 40, color }
// pipeRun        pipeRun(k, points, { r: 1, color, color2 (joints), rail, solid: true }) through points on your track; r is never scaled   walk
// valveWheel     9 x 11.6 x 6.5                                                                           body           { color, pipe: Hex }
// gear           2 r across, stands on its teeth, or lies `flat`; a paw is cut into it; spin ~ carries cats   body, flat: walk thick   { r: 6, thick: 1.6, teeth: 12, flat: false, spin: 0 (turns a minute), color }
// bell           18.6 x 20 x 7 in a timber frame, roof 13..18 ~; stand: false: ORIGIN = its hook, 11 down  body           { kind: 'bell' | 'jingle', stand: true, swing: true, color }
// trafficCone    5 x 8, proud, nodding, sat on                                                            body           { color, knock (loose, flies away) }            [3]
// roadBarrier    16 x 13.6 x 6, winking lamps                                                             walk 11        { w: 16, color, text: 'ROAD\nASLEEP' }
// toolBox        9 x 7.6 x 4.3                                                                            walk 3         { color, text: 'MY TOYS' }
// paintBucket    4 x 3.6; spilled: lies in a puddle, paw prints to +X                                     body           { color, spilled: false, knock }                [4]
// cementMixer    13 x 12 x 12.6 ~                                                                         body           { color, turn: true }
// wheelbarrow    9 x 7..13 x 17, handles at -Z                                                            walk 6.8       { color, load: 'sand' | 'bricks' | 'flowers' | 'none' }   [3]
// cableDrum      INDUSTRIAL YARN: 12 across x 7.4 (19 with its needles), a table; rolling: a wheel 12 high along Z   walk 7.4   { color, rolling: false }                       [3]
// brickStack     11.4 x 9.7 x 9, loose bricks out to 9 on both sides                                      walk 6.9       { color }                                       [3]
// siteToilet     10 x 23.6 x 10.6                                                                         walk 21        { color, text: 'LITTER\nBOX' }                  [3]
//
// STRETCHED from a to b: name(k, a, b, { scale, sag, rail, color, ... }). a, b and sag are lengths on your track, `scale` = size of what hangs there. Nothing here collides, except bedSheet and `rail: true`.
// cable          { birds: 0, seed }     stringLights { count (left out: one bulb every 4.5 x scale), colors: [..], light }     bunting { kind: 'flags' | 'fish' | 'cats', count, colors: [..] }
// washingLine    { clothes: 5 (left out: as many as fit), seed, items: ['shirt', 'breton', 'trousers', 'socks', 'sheet', 'towel', 'boxers', 'dress', 'jumper', 'catJumper', 'plush'] }
// bedSheet       a, b = its top corners; a solid wall of cloth to run along, on both sides   { h: 18 x scale, pattern: 'patches' | 'stripes' | 'plain', colors, seed, solid: true }
import { Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three';
import { Rng } from '../../core/rng.ts';
import type { FootSound, Hex, KnockableModel, MatSpec, SignData, SurfSpec, SurfType, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Rot, TrackKit } from '../kit.ts';
import { m, type PropOpts } from './common.ts';

// ------------------------------------------------------------------------------------------------------------ paint box

const C = {
  cream: '#fff0d2', white: '#fffaf0', red: '#e2443a', brick: '#c4583c', orange: '#f5873a', amber: '#ffb52e', yellow: '#ffd24a', lime: '#9ccb4c', green: '#3f9e5f', pine: '#1f5f57',
  mint: '#8fd3bd', teal: '#2c9a98', sky: '#7cc4e0', blue: '#3a7cc2', navy: '#2f3f73', violet: '#6b56a8', plum: '#7b3f6b', pink: '#f490a8', rose: '#d9597c',
  wood: '#cf9355', honey: '#e8b066', bark: '#8a5638', dark: '#3b2d55', iron: '#3d4a6b', steel: '#a9b7d6', brass: '#e5ab3c', copper: '#d0743c', clay: '#d8744a', rope: '#e0b877',
} as const satisfies Record<string, Hex>;

/** White paints, coloured by the tint of each shape, so that nearly everything here shares a handful of draw calls. */
const MATS = {
  paint: { color: '#ffffff', foot: 'wood' },
  gloss: { color: '#ffffff', spec: 0.5, foot: 'metal' },
  metal: { color: '#ffffff', spec: 0.9, foot: 'metal' },
  glow: { color: '#ffffff', shade: 'glow', emissive: 0.7 },
  glass: { color: '#bfe8ee', shade: 'glass', alpha: 0.26 },
  rope: { tex: 'sisal', color: '#e0b877', surf: 'scratch' },
  brick: { tex: 'brick', color: '#d4704e', color2: '#f0c9a0', scale: 11, foot: 'stone' },
  wall: { tex: 'plaster', color: '#fff4e2', scale: 22, foot: 'stone' },
  tiles: { tex: 'rooftiles', color: '#fff1e6', color2: '#c98f7c', scale: 13, foot: 'tile' },
  knit: { tex: 'knit', color: '#fff8ec', scale: 2.4, double: true, sway: 0.09 },
  stripes: { tex: 'stripes', color: '#e2443a', color2: '#fff6e4', scale: 2.2, double: true, sway: 0.09 },
  gingham: { tex: 'gingham', color: '#e2443a', color2: '#fff6e2', scale: 4.4, double: true },
  cloth: { color: '#ffffff', double: true, foot: 'cloth' },
  flap: { color: '#ffffff', double: true, sway: 0.09, foot: 'cloth' },
  swing: { color: '#ffffff', sway: 0.03 }, // hangs from a hook, stiff
  sheet: { color: '#ffffff', double: true, sway: 0.02, foot: 'cloth' },
  lantern: { color: '#ffffff', shade: 'glow', emissive: 0.55, sway: 0.03 },
  fan: { color: '#ffffff', glsl: 'float a = atan(uv.x, uv.y) + time*8.; albedo = mix(vec3(.13,.08,.26), albedo, smoothstep(-.1, .05, sin(a*4.)));' },
  weave: { tex: 'fabric', color: '#fff6e6', scale: 5 },
  blink: { color: '#ffffff', shade: 'glow', emissive: 0.5, glsl: 'albedo *= mix(vec3(.62,.36,.3), vec3(1.25), step(.5, fract(time*.8 + dot(floor(wpos*.13), vec3(.5,.21,.53)))));' },
  // glass tubes that stutter now and then, each at its own moment
  neon: { color: '#ffffff', shade: 'glow', emissive: 1.2, glsl: 'albedo *= step(.035, fract(time*.11 + dot(floor(wpos*.05), vec3(.37,.21,.53)))) < .5 ? .4 : 1.;' },
  // lamps of a traffic light: red, wait, green, wait, told apart by their own colour
  signal: { color: '#ffffff', shade: 'glow', emissive: 0.8, glsl: 'float t = mod(time, 9.), r = step(t, 4.), g = step(5., t)*step(t, 8.4); albedo *= mix(.1, 1.15, albedo.g < .35 ? r : albedo.r < .35 ? g : 1. - r - g);' },
  // knotted mesh: everything between the cords is a hole
  net: { color: '#ffffff', double: true, ink: 0.35, foot: 'cloth', glsl: 'vec2 q = vec2(uv.x + uv.y, uv.x - uv.y)*.62 + (vec2(noise(uv*.9), noise(uv.yx*.9 + 7.)) - .5)*.35; vec2 g = abs(fract(q) - .5), c = floor(q + .5); float cord = min(.5 - g.x, .5 - g.y), knot = length(.5 - g); if(cord > .075 && knot > .17) discard; albedo *= knot < .17 ? .72 : 1.;' },
} as const satisfies Record<string, MatSpec & { surf?: SurfType | SurfSpec }>;
type MatName = keyof typeof MATS;

const rgb = (h: Hex): V3 => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a: Hex, b: Hex, t: number): Hex => { const y = rgb(b); return `#${rgb(a).map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
/** Lighter toward sunlight (k > 0) or darker toward violet (k < 0): paint in the shade never turns grey. */
const tone = (c: Hex, k: number): Hex => mix(c, k > 0 ? '#fff3cf' : '#2b1a52', Math.min(1, Math.abs(k)));

// ---------------------------------------------------------------------------------------------------------- more shapes

type P2 = [number, number];
const TAU = Math.PI * 2;
const LR = [-1, 1] as const;

/** Surface through f(u, v), both 0..1. Its front is where u runs to the right and v runs up. */
function skin(f: (u: number, v: number) => V3, nu: number, nv: number): Shape {
  const s = G.shape(), a = new Vector3(), b = new Vector3(), e = 0.004, at = (u: number, v: number) => a.set(...f(u, v)); const len = (g: (t: number) => V3): number => { let l = 0, p = g(0); for (let i = 1; i <= 8; i++) { const q = g(i / 8); l += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; } return l; }; const W = len((t) => f(t, 0.5)), H = len((t) => f(0.5, t));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, w = Math.min(1 - e, Math.max(e, v)); const du = at(u + e, w).clone().sub(at(u - e, w)), dv = at(u, w + e).clone().sub(at(u, w - e)); b.crossVectors(du, dv).normalize(); G.vert(s, ...f(u, v), b.x, b.y, b.z, u * W, v * H);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, r = q + nu + 1; s.i.push(q, q + 1, r + 1, q, r + 1, r); }
  return s;
}

/**
 * Turned shape that leans, dents or folds: `r(a, v)` = radius at angle a (radians) and height share v, `at(v)` = [x, y, z] of the axis. `part` = [a0, a1, v0, v1]
 * cuts a piece out of it and `lift` raises that off the surface: bands, patches, drips.
 */
const body = (r: (a: number, v: number) => number, at: (v: number) => V3, nu: number, nv: number, part: [number, number, number, number] = [0, TAU, 0, 1], lift = 0): Shape => skin((u, v) => { const a = part[0] + (part[1] - part[0]) * u, t = part[2] + (part[3] - part[2]) * v, q = r(a, t) + lift, c = at(t); return [c[0] + Math.sin(a) * q, c[1], c[2] + Math.cos(a) * q]; }, nu, nv);

/** Flat outline facing +z (one-sided unless the material is double). */
function flat(outline: P2[]): Shape {
  const s = G.shape(), v = outline.map((p) => new Vector2(p[0], p[1])); if (ShapeUtils.area(v) < 0) v.reverse(); for (const p of v) G.vert(s, p.x, p.y, 0, 0, 0, 1, p.x, p.y); for (const t of ShapeUtils.triangulateShape(v, [])) s.i.push(...t); return s;
}

/** Box without the back that nobody sees: stands on y = 0 against the plane z = 0. */
function plate(w: number, h: number, d: number): Shape {
  const s = G.shape(), x = w / 2; G.quad(s, [-x, 0, d], [x, 0, d], [x, h, d], [-x, h, d]); G.quad(s, [x, 0, d], [x, 0, 0], [x, h, 0], [x, h, d]); G.quad(s, [-x, 0, 0], [-x, 0, d], [-x, h, d], [-x, h, 0]); G.quad(s, [-x, h, d], [x, h, d], [x, h, 0], [-x, h, 0]); G.quad(s, [-x, 0, 0], [x, 0, 0], [x, 0, d], [-x, 0, d]); return s;
}

/** Box with bevelled, softly shaded edges, for a third of what a rounded one costs. Stands on y = 0. */
function soft(w: number, h: number, d: number, r: number): Shape {
  const s = G.shape(), H: V3 = [w / 2, h / 2, d / 2], e = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3); const at = (n: V3, p: V3, u: number, v: number) => G.vert(s, p[0], p[1] + h / 2, p[2], ...n, u, v);
  const N: [V3, V3, V3][] = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
  const half = (a: V3) => Math.abs(a[0]) * H[0] + Math.abs(a[1]) * H[1] + Math.abs(a[2]) * H[2], add = (a: V3, k: number, b: V3, l: number, c: V3, m: number): V3 => [a[0] * k + b[0] * l + c[0] * m, a[1] * k + b[1] * l + c[1] * m, a[2] * k + b[2] * l + c[2] * m];
  N.forEach(([n, U, V], f) => {
    const hn = half(n), hu = half(U) - e, hv = half(V) - e, from = s.i.length, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(n, add(n, hn, U, a * hu, V, b * hv), a * hu, b * hv + (V[1] ? h / 2 : 0))); s.i.push(c[0], c[1], c[2], c[0], c[2], c[3]);
    for (const [A, B, ha, hb] of [[U, V, hu, hv], [V, U, hv, hu]] as [V3, V3, number, number][]) for (const q of LR) { // the bevels toward higher neighbours; each belongs to one face only
      const o: V3 = [A[0] * q, A[1] * q, A[2] * q], g = N.findIndex(([x]) => x[0] === o[0] && x[1] === o[1] && x[2] === o[2]); if (g < f) continue; const p = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([k, l]) => at(l ? o : n, l ? add(n, hn - e, o, ha + e, B, k * hb) : add(n, hn, o, ha, B, k * hb), A === U ? q * (ha + l * e) : k * hb, A === U ? k * hb : q * (ha + l * e))); const t = (A === U ? 1 : -1) * q > 0; s.i.push(...(t ? [p[0], p[3], p[2], p[0], p[2], p[1]] : [p[0], p[1], p[2], p[0], p[2], p[3]]));
    }
    if (f === 4) s.top = [from, s.i.length]; if (f === 5) s.bottom = [from, s.i.length];
  });
  for (const x of LR) for (const y of LR) for (const z of LR) { const a = at([x, 0, 0], [x * H[0], y * (H[1] - e), z * (H[2] - e)], 0, 0), b = at([0, y, 0], [x * (H[0] - e), y * H[1], z * (H[2] - e)], e, 0), c = at([0, 0, z], [x * (H[0] - e), y * (H[1] - e), z * H[2]], 0, e); s.i.push(...(x * y * z > 0 ? [a, b, c] : [a, c, b])); }
  return s;
}

type Row = [y: number, halfWidth: number, front: number, back: number, corner: number];
/** Stacked rounded rectangles, smooth except at the rows listed in `hard`: car bodies, hoods, domes. */
function loft(rows: Row[], hard: number[] = [], seg = 3): Shape {
  const s = G.shape(), N = 4 * (seg + 1); const ring = ([y, x, f, b, r]: Row): V3[] => { const o: V3[] = []; for (const [cx, cz, a0] of [[x - r, f - r, 0], [x - r, b + r, 1], [r - x, b + r, 2], [r - x, f - r, 3]]) for (let i = 0; i <= seg; i++) { const a = (a0 + i / seg) * (Math.PI / 2); o.push([cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]); } return o; };
  const R = rows.map(ring), out = Array.from({ length: N }, (_, i): P2 => { const a = (Math.floor(i / (seg + 1)) + (i % (seg + 1)) / seg) * (Math.PI / 2); return [Math.sin(a), Math.cos(a)]; });
  const lean = (j: number, i: number): P2 => { const p = R[j][i], q = R[j + 1][i], dy = q[1] - p[1], dr = (q[0] - p[0]) * out[i][0] + (q[2] - p[2]) * out[i][1], l = Math.hypot(dy, dr) || 1; return [dy / l, -dr / l]; };
  const per = [0]; for (let i = 1; i <= N; i++) { const p = R[0][i - 1], q = R[0][i % N]; per.push(per[i - 1] + Math.hypot(q[0] - p[0], q[2] - p[2])); }
  for (let j = 0; j < rows.length - 1; j++) {
    const b = s.p.length / 3; for (let i = 0; i <= N; i++) { const q = i % N; for (const e of [0, 1]) { const own = lean(j, q), n = j + e, other = n > 0 && n < rows.length - 1 && !hard.includes(n) ? lean(e ? j + 1 : j - 1, q) : own, h = own[0] + other[0], w = own[1] + other[1], l = Math.hypot(h, w) || 1, p = R[n][q]; G.vert(s, ...p, (out[q][0] * h) / l, w / l, (out[q][1] * h) / l, per[i], p[1]); } }
    for (let i = 0; i < N; i++) { const a = b + i * 2; s.i.push(a, a + 2, a + 3, a, a + 3, a + 1); }
  }
  const T = R[R.length - 1], from = s.i.length, c = s.p.length / 3; for (const p of T) G.vert(s, ...p, 0, 1, 0, p[0], -p[2]); for (let i = 1; i < N - 1; i++) s.i.push(c, c + i, c + i + 1); s.top = [from, s.i.length]; return s;
}

const disc = (r: number, n = 16, squash = 1, x = 0, y = 0): P2[] => Array.from({ length: n }, (_, i): P2 => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r * squash]; });
/** Rounded rectangle, centred. */
const slabOutline = (w: number, h: number, r: number, n = 3): P2[] => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([sx, sy, q]) => Array.from({ length: n + 1 }, (_, i): P2 => { const a = (q + i / n) * (Math.PI / 2); return [sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r]; }));
/** Smooth closed line through a few points. */
const smoothOutline = (p: P2[], step = 0.5): P2[] => G.curve(p.map(([x, y]) => ({ p: [x, y, 0] as V3 })), { closed: true, step }).map((f): P2 => [f.pos.x, f.pos.y]);

/** Euler angles that turn +y into the direction from a to b. In the x-y plane a plain roll, so that beams keep their broad side to the front. */
const aim = (a: V3, b: V3): { len: number; rot: V3 } => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], len = Math.hypot(x, y, z) || 1e-3; return { len, rot: Math.abs(z) < 1e-4 ? [0, 0, (-Math.atan2(x, y) * 180) / Math.PI] : [(Math.acos(y / len) * 180) / Math.PI, (Math.atan2(x, z) * 180) / Math.PI, 0] }; };
/** Winds the strands of the rope texture around a tube or ring; `k` = how much larger than on a scratching post. */
function strands(s: Shape, k = 2.2): Shape { for (let i = 0; i < s.uv.length; i += 2) { const g = s.uv[i], l = s.uv[i + 1]; s.uv[i] = (g * 0.62 + l * 0.78) / k; s.uv[i + 1] = (g * 0.78 - l * 0.62) / k; } return s; }

// -------------------------------------------------------------------------------------------------------------- drawing

interface Look { mat?: MatName; top?: MatName; bottom?: MatName; rot?: Rot; scale?: number | V3; id?: number; grad?: number; uvRot?: number; uvAt?: P2; world?: boolean; solid?: boolean; surf?: SurfType | SurfSpec }
type Tint = Hex | number;
/** Fewer sides than the kit would use: the ink line, not the facet count, makes these round. */
const sidesOf = (r: number): number => Math.max(6, Math.min(24, Math.round(6.5 + r * 1.9)));

/** Draws in flat paint unless told otherwise. Nothing it draws collides: every prop brings its own few simple hulls. */
class Brush {
  readonly k: TrackKit;
  constructor(k: TrackKit) { this.k = k; }
  mat(n: MatName): string { return m(this.k, `p-st-${n}`, MATS[n]); }
  shape(s: Shape, at: V3, tint: Tint, o: Look = {}): this { const { mat = 'paint', top, bottom, ...r } = o; this.k.add(s, { solid: false, ...r, mat: this.mat(mat), ...(top ? { top: this.mat(top) } : {}), ...(bottom ? { bottom: this.mat(bottom) } : {}), at, tint }); return this; }
  box(w: number, h: number, d: number, at: V3, tint: Tint, o: Look & { round?: number } = {}): this { const { round, ...r } = o; return this.shape(round ? soft(w, h, d, round) : G.box(w, h, d), at, tint, r); }
  /** `sunk`: the end it starts from is hidden inside something and stays open. */
  cyl(r: number, h: number, at: V3, tint: Tint, o: Look & { r2?: number; sides?: number; open?: boolean; sunk?: boolean; arc?: number; flat?: boolean } = {}): this { const { r2, sides, open, sunk, arc, flat: f, ...l } = o, s = G.cyl(r, h, { r2, sides: sides ?? sidesOf(Math.max(r, r2 ?? 0)), open, arc, flat: f }); if (sunk && s.bottom) { s.i.length = s.bottom[0]; s.bottom = undefined; } return this.shape(s, at, tint, l); }
  ball(r: number, at: V3, tint: Tint, o: Look & { seg?: number; part?: number; squash?: number } = {}): this { const { seg, part, squash, ...l } = o; return this.shape(G.sphere(r, { seg: seg ?? (r < 0.8 ? 6 : sidesOf(r)), part, squash }), at, tint, l); }
  torus(R: number, r: number, at: V3, tint: Tint, o: Look & { seg?: number; sides?: number; arc?: number } = {}): this { const { seg, sides, arc, ...l } = o; return this.shape(G.torus(R, r, { seg: seg ?? Math.max(6, Math.round(sidesOf(R) * 1.3 * ((arc ?? 360) / 360))), sides: sides ?? (r < 0.16 ? 3 : r < 0.33 ? 4 : 5), arc }), at, tint, l); }
  lathe(p: P2[], at: V3, tint: Tint, o: Look & { sides?: number; arc?: number } = {}): this { const { sides, arc, ...l } = o; return this.shape(G.lathe(p, { sides: sides ?? sidesOf(Math.max(...p.map((q) => q[0]))), arc }), at, tint, l); }
  extrude(p: P2[], depth: number, at: V3, tint: Tint, o: Look & { holes?: P2[][] } = {}): this { const { holes, ...l } = o; return this.shape(G.extrude(p, depth, holes), at, tint, l); }
  tube(p: V3[], r: number | ((k: number) => number), tint: Tint, o: Look & { sides?: number; step?: number; closed?: boolean } = {}): this { const { sides, step, closed, ...l } = o; return this.shape(G.tube(p, r, { sides: sides ?? (typeof r === 'number' && r < 0.3 ? 5 : 6), step: step ?? 1.2, closed }), [0, 0, 0], tint, l); }
  /** Round bar from a to b. */
  bar(a: V3, b: V3, r: number, tint: Tint, o: Look & { r2?: number; sides?: number; open?: boolean } = {}): this { const q = aim(a, b); return this.cyl(r, q.len, a, tint, { sides: r < 0.2 ? 5 : 6, ...o, rot: q.rot }); }
  /** Square beam from a to b, `w` wide and `h` deep. */
  beam(a: V3, b: V3, w: number, h: number, tint: Tint, o: Look = {}): this { const q = aim(a, b); return this.box(w, q.len, h, a, tint, { ...o, rot: q.rot }); }
  /** Rope along points, or a ring of it. */
  rope(p: V3[], r: number, o: Look & { sides?: number; step?: number } = {}): this { const { sides, step, ...l } = o; return this.shape(strands(G.tube(p, r, { sides: sides ?? 5, step: step ?? 1.3 }), r * 4.4), [0, 0, 0], 1, { mat: 'rope', ...l }); }
  ropeRing(R: number, r: number, at: V3, o: Look & { seg?: number; arc?: number; tint?: Tint } = {}): this { const { seg, arc, tint, ...l } = o; return this.shape(strands(G.torus(R, r, { seg: seg ?? 13, sides: 5, arc }), r * 4.4), at, tint ?? 1, { mat: 'rope', ...l }); }
  /** Pulls a side view ([z, y] points) along x. */
  side(p: P2[], w: number, at: V3, tint: Tint, o: Look = {}): this { return this.extrude(p.map(([z, y]): P2 => [-z, y]), w, at, tint, { ...o, rot: [0, 90, 0] }); }
  /** Builds something in a moved, turned or scaled place. */
  in(o: { at?: V3; rot?: Rot; scale?: number | V3 }, fn: () => void): this { this.k.group(o, fn); return this; }
  // what cats feel
  hull(w: number, h: number, d: number, at: V3, foot: FootSound | SurfSpec = 'wood', rot?: Rot): this { return this.feel(G.box(w, h, d), at, foot, rot); }
  drum(r: number, h: number, at: V3, foot: FootSound | SurfSpec = 'metal', rot?: Rot, o: { r2?: number; sides?: number } = {}): this { return this.feel(G.cyl(r, h, { sides: o.sides ?? 8, r2: o.r2 }), at, foot, rot); }
  strut(a: V3, b: V3, r: number, foot: FootSound | SurfSpec = 'metal'): this { const q = aim(a, b); return this.feel(G.cyl(r, q.len, { sides: 6 }), a, foot, q.rot); }
  feel(s: Shape, at: V3, foot: FootSound | SurfSpec, rot?: Rot): this { this.k.add(s, { mat: '', only: 'collision', at, rot, surf: typeof foot === 'string' ? { type: 'road', foot } : foot }); return this; }
}

/** How large one unit comes out where the kit stands now, all enclosing groups included. */
const sizeNow = (k: TrackKit): number => { const a = k.toWorld([0, 0, 0]), b = k.toWorld([1, 0, 0]); return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); };
/**
 * Defines a prop once and puts a copy of it in the world. `extra` adds what copies cannot share (signs, lights, rails, moving parts); it works in the
 * prop's own space, but the kit wants sizes of signs and lights in world units: multiply them by `s`.
 */
function put(k: TrackKit, key: string, at: V3, o: PropOpts, build: (b: Brush) => void, extra?: (s: number) => void): void {
  const name = `st ${key}`; k.prop(name, () => build(new Brush(k)));
  if (extra) k.group({ at, rot: o.rot, scale: o.scale }, () => { k.place(name, { at: [0, 0, 0], tint: o.tint, solid: o.solid }); extra(sizeNow(k)); });
  else k.place(name, { at, rot: o.rot, scale: o.scale, tint: o.tint, solid: o.solid });
}
/** Like put, for small things that can also stand loose, to be knocked over. */
function putLoose(k: TrackKit, key: string, at: V3, o: PropOpts & { knock?: boolean }, body: { radius: number; height: number; sound: KnockableModel['sound'] }, build: (b: Brush) => void): void {
  if (!o.knock) { put(k, key, at, o, build); return; } k.knockKind(`st ${key}`, { ...body, build: () => build(new Brush(k)) }); k.knock(`st ${key}`, at, { scale: o.scale, rot: typeof o.rot === 'number' ? o.rot : o.rot?.[1] });
}
const _p = new Vector3(), _q = new Quaternion(), _m = new Matrix4(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
/**
 * A part of a prop that moves by itself, for use inside `extra`. `move(t, p, q)` writes offset and rotation at race time t, starting from rest. Movers cannot
 * ride on movers, so on a train the part just keeps still.
 */
function moving(k: TrackKit, s: number, name: string, o: { at: V3; rot?: Rot; solid?: boolean }, move: (t: number, p: Vector3, q: Quaternion) => void, build: (b: Brush) => void): void {
  if ((k as unknown as { moverIndex: number }).moverIndex >= 0) { k.group(o, () => build(new Brush(k))); return; }
  const P = new Vector3(), Q = new Quaternion(); k.group(o, () => { P.set(...k.toWorld([0, 0, 0])); const axis = (x: number, y: number, z: number) => new Vector3(...k.toWorld([x, y, z])).sub(P).normalize(); Q.setFromRotationMatrix(_m.makeBasis(axis(1, 0, 0), axis(0, 1, 0), axis(0, 0, 1))); });
  k.mover(name, { solid: !!o.solid, motion: (t, pos, quat) => { move(t, _p.set(0, 0, 0), _q.identity()); pos.copy(_p).multiplyScalar(s).applyQuaternion(Q).add(P); quat.copy(Q).multiply(_q); }, build: () => k.group({ scale: s }, () => build(new Brush(k))) });
}
type Words = Omit<SignData, 'pos' | 'quat' | 'size' | 'mover'> & { at: V3; rot?: Rot; size: P2 };
/** A sign inside `extra`, sized in the prop's own units. */
const say = (k: TrackKit, s: number, o: Words): void => { k.sign({ ...o, size: [o.size[0] * s, o.size[1] * s] }); };

/** Which of `n` variants to build: by seed, or else by place, so that neighbours differ by themselves. */
const variant = (o: PropOpts, at: V3, n: number): number => { const s = o.seed ?? Math.round(at[0] * 7.3) * 31 + Math.round(at[2] * 5.7) * 17 + Math.round(at[1] * 3.1); return ((s % n) + n) % n; };

// ------------------------------------------------------------------------------------------------------ street furniture

/** Gas lamp with the face of a cat, or a striped tail with a lamp on its tip. */
export function streetLamp(k: TrackKit, at: V3, o: PropOpts & { style?: 'old' | 'swan'; color?: Hex; lit?: boolean; light?: boolean; poster?: string } = {}): void {
  const { style = 'old', lit = true } = o, c = o.color ?? (style === 'old' ? C.pine : C.teal), warm = '#ffd987', head: V3 = style === 'old' ? [0, 31, 0] : [0, 27.5, 10.6];
  put(k, `lamp ${style} ${c} ${lit}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' };
    if (style === 'old') {
      b.lathe([[3.6, 0], [3.6, 1.2], [2.7, 1.8], [1.9, 5], [2.6, 5.7], [2.6, 6.7], [1.3, 7.8]], [0, 0, 0], c, { ...g, sides: 8 }).cyl(1.25, 17, [0, 7.4, 0], c, { ...g, r2: 0.85, sides: 8, open: true }).cyl(1.6, 0.9, [0, 9.8, 0], C.brass, { ...g, sides: 8 }).cyl(1.45, 0.9, [0, 21.6, 0], C.brass, { ...g, sides: 8 });
      b.in({ at: [0, 23.8, 0], scale: 1.2 }, () => { // the head: a lantern whose front pane is a face
        b.cyl(0.8, 1.9, [0, 0, 0], c, { ...g, r2: 3.35, sides: 4, flat: true, rot: 45 }).cyl(3.05, 6.2, [0, 1.8, 0], lit ? warm : '#cfe8ea', { mat: lit ? 'glow' : 'paint', r2: 4.7, sides: 4, flat: true, open: true, rot: 45 });
        for (const x of LR) for (const z of LR) b.bar([x * 2.2, 1.7, z * 2.2], [x * 3.4, 8.2, z * 3.4], 0.34, c, g);
        b.box(8, 0.8, 8, [0, 7.9, 0], c, g).cyl(5.4, 2.6, [0, 8.7, 0], tone(c, 0.12), { ...g, r2: 1.5, sides: 4, flat: true, rot: 45 }).cyl(1.2, 0.9, [0, 11.2, 0], C.brass, g).ball(0.85, [0, 12.6, 0], C.brass, { ...g, seg: 7 });
        for (const q of LR) b.extrude([[-1.8, 0], [1.8, 0], [q * 1.2, 4.6]], 1, [q * 2.6, 8.6, 2.3], c, g).extrude([[-1, 0], [1, 0], [q * 0.7, 2.7]], 0.3, [q * 2.6, 9.1, 2.8], C.pink).shape(flat(disc(0.5, 8, 2)), [q * 1.35, 5.3, 2.94], C.dark, { rot: [10.6, 0, 0] });
        b.shape(flat([[-0.5, 0.35], [0, -0.35], [0.5, 0.35]]), [0, 3.7, 2.66], C.rose, { rot: [10.6, 0, 0] }); for (const q of LR) for (const y of [0, 1]) b.bar([q * 2.3, 3.2 + y * 0.9, 2.5], [q * 5.6, 2.5 + y * 2.3, 3.4], 0.16, tone(c, 0.45), { sides: 4 });
      });
      b.drum(1.4, 24, [0, 0, 0]).hull(8, 10, 8, [0, 24.6, 0], 'metal');
    } else {
      b.lathe([[3, 0], [3, 0.9], [2.4, 1.6], [2, 5], [2.3, 5.7], [1.5, 7]], [0, 0, 0], tone(c, -0.3), { ...g, sides: 10 }); for (const q of LR) b.ball(1.25, [q * 1.35, 0.7, 2.7], tone(c, -0.3), { ...g, seg: 7, squash: 0.8 });
      bands(b, [[0, 6, 0], [0, 13, -1.3], [0, 21, -1.9], [0, 28.5, -0.5], [0, 34, 3], [0, 35.7, 7], [0, 34.2, 10.2], [0, 32, 10.9], [0, 30.9, 9.5], [0, 31.7, 8.4]], (t) => (t < 0.6 ? 1.25 + t * 0.5 : 1.55 - (t - 0.6) * 2.1), [c, tone(c, -0.32)], 12, g);
      b.torus(0.8, 0.22, [0, 31.4, 10.7], C.brass, { rot: [0, 0, 90], seg: 7 }).lathe([[5.2, 25.6], [5.4, 26.1], [4.4, 28.2], [2, 29.8], [1, 30.8]], [0, 0, 10.6], C.brass, { ...g, sides: 14 }).lathe([[5.1, 25.6], [3.4, 28], [0.4, 29]], [0, 0, 10.6], C.cream, { sides: 14, scale: [-1, 1, 1] }).ball(1.9, [0, 26.6, 10.6], lit ? '#ffe7a6' : C.cream, { mat: lit ? 'glow' : 'paint', seg: 10 });
      b.drum(1.4, 33, [0, 0, -0.8]).hull(7, 4, 7, [0, 26, 10.6], 'metal');
    }
  }, (s) => {
    if (o.light) k.light(head, warm, { radius: 60 * s, intensity: 1.3 });
    const p = o.poster ?? (style === 'swan' ? 'LOST\nHUMAN' : ''); if (p) say(k, s, { at: [0, 13, style === 'old' ? 1.25 : 0.32], rot: [style === 'old' ? 0 : -5, 0, 4], size: [4, 5], text: p, font: 'hand', fg: C.dark, bg: C.cream });
  });
}

/** An iron cat in side view, sitting ([z, y], it looks to +z): the ends of the bench. */
const IRON_CAT: P2[] = [[4, 0], [4.2, 0.6], [3.4, 1], [3.1, 3.2], [3.5, 4.9], [3.35, 6], [4.4, 6.35], [4.5, 7.1], [3.85, 7.9], [3.75, 9.3], [2.9, 8.5], [2.2, 8.5], [1.4, 9.2], [1.25, 7.7], [0.2, 6.3], [-1.6, 5.2], [-3, 3.5], [-3.6, 1.6], [-3.2, 0], [0.9, 0], [1, 0.75], [0.1, 1.15], [1.7, 1.9], [2.2, 0]];
/** Park bench between two iron cats, bent by generations of naps, reserved. */
export function bench(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; iron?: Hex } = {}): void {
  const { color = C.honey, iron = C.pine } = o;
  put(k, `bench ${color} ${iron}`, at, o, (b) => {
    for (const q of LR) { const x = q * 8.4; b.side(IRON_CAT, 0.95, [x, 0, 0], iron, { mat: 'gloss' }).tube([[x, 0.7, -2.8], [x, 1.2, -4.3], [x, 4.4, -3.7], [x, 7.6, -4.5], [x, 10.3, -5], [x, 11.4, -4.1], [x, 10.7, -3.3]], (t) => 0.55 - t * 0.12, iron, { mat: 'gloss', step: 1.7, sides: 5 }); b.shape(flat(disc(0.26, 6, 1.3)), [x + 0.49 * q, 7.35, 3.35], C.yellow, { mat: 'glow', rot: q * 90 }).shape(flat(disc(0.26, 6, 1.3)), [x - 0.49 * q, 7.35, 3.35], C.yellow, { mat: 'glow', rot: -q * 90 }); }
    [0.02, -0.16, 0.12].forEach((v, i) => b.extrude(plank(16, 0.72, 0.4), 1.72, [0, 4 - (i === 2 ? 0.08 : 0), -1.4 + i * 1.86], tone(color, v), { rot: [i === 2 ? 7 : 0, 0, i === 1 ? 0.7 : 0] }));
    b.box(16, 1.5, 0.6, [0, 5.3, -2.35], tone(color, -0.08), { rot: [-17, 0, 0.6] }).extrude([[-8.4, 0], [8.4, 0], [8.4, 1.3], [6, 1.6], [3, 2.3], [0, 2.6], [-3, 2.3], [-6, 1.6], [-8.4, 1.3]], 0.6, [0, 7.2, -2.95], tone(color, 0.12), { rot: [-17, 0, -0.5] });
    b.shape(skin((u, v) => { const p: V3[] = [[0, 5.4, -3.6], [0, 9.55, -4.3], [0, 9.75, -3.75], [0, 6.4, -2.2], [0, 4.98, -1.75], [0, 4.75, 0.5], [0, 4.7, 3.3], [0, 4.2, 3.75], [0, 2.4, 3.8]], t = v * 8, i = Math.min(7, Math.floor(t)), f = t - i; return [5.4 - u * 3.6 + Math.sin(v * 5) * 0.25, p[i][1] + (p[i + 1][1] - p[i][1]) * f - 0.06, p[i][2] + (p[i + 1][2] - p[i][2]) * f + 0.06]; }, 1, 8), [0, 0, 0], 1, { mat: 'gingham' });
    b.feel(G.extrude(plank(17.6, 0.7, 0.35), 5.6), [0, 4, 0.4], 'wood').hull(17.6, 4.6, 0.7, [0, 4.6, -2.5], 'wood', [-17, 0, 0]); for (const q of LR) b.hull(1, 4, 6, [q * 8.4, 0, 0], 'metal');
  }, (s) => say(k, s, { at: [-1.6, 8.25, -2.95], rot: [-17, 0, 0], size: [5.6, 1.4], text: 'RESERVED FOR NAPS', font: 'serif', fg: C.dark, bg: C.brass }));
}

/** A fat fish along x, looking toward +x. */
function fish(b: Brush, at: V3, rot: Rot, L: number, c: Hex, small = false): void {
  b.in({ at, rot, scale: L }, () => {
    if (small) { b.ball(1, [0.08, 0, 0], c, { scale: [0.4, 0.21, 0.13], seg: 6, mat: 'gloss' }).shape(flat([[-0.24, 0.05], [-0.52, 0.22], [-0.45, 0], [-0.52, -0.2], [-0.24, -0.05]]), [0, 0, 0], tone(c, -0.2), { mat: 'cloth' }); for (const q of LR) b.shape(flat(disc(0.05, 5)), [0.33, 0.05, q * 0.1], C.dark, { rot: q > 0 ? 0 : 180 }); return; }
    b.ball(1, [0.08, 0, 0], c, { scale: [0.4, 0.21, 0.12], seg: 8, mat: 'gloss' }).ball(1, [0.12, -0.05, 0], tone(c, 0.6), { scale: [0.33, 0.165, 0.123], seg: 8 }).extrude([[-0.27, 0.03], [-0.52, 0.2], [-0.45, 0], [-0.52, -0.19], [-0.27, -0.03]], 0.05, [0, 0, 0], tone(c, -0.15)).extrude([[-0.12, 0.17], [0.16, 0.19], [-0.02, 0.33]], 0.04, [0, 0, 0], tone(c, -0.15));
    for (const q of LR) b.cyl(0.05, 0.034, [0.3, 0.04, q * 0.08], C.white, { sides: 6, sunk: true, rot: [q * 90, 0, 0] }).shape(flat(disc(0.028, 5)), [0.31, 0.04, q * 0.117], C.dark, { rot: q > 0 ? 0 : 180 });
  });
}
/** What is left of one. */
function fishbone(b: Brush, at: V3, rot: Rot, L: number): void {
  b.in({ at, rot, scale: L }, () => {
    b.bar([-0.42, 0, 0], [0.26, 0, 0], 0.022, C.cream).extrude([[0.2, -0.13], [0.36, -0.12], [0.5, 0], [0.36, 0.13], [0.2, 0.14]], 0.07, [0, 0, 0], C.cream).extrude([[-0.38, 0], [-0.55, 0.17], [-0.49, 0], [-0.55, -0.17]], 0.05, [0, 0, 0], C.cream);
    for (let i = 0; i < 4; i++) b.box(0.035, 0.3 - i * 0.045, 0.035, [0.1 - i * 0.12, -0.15 + i * 0.0225, 0], C.cream, { rot: [0, 0, 8] }); for (const q of LR) b.cyl(0.035, 0.02, [0.37, 0.03, q * 0.03], C.dark, { sides: 6, rot: [q * 90, 0, 0] });
  });
}

/** Slatted bin with a Tuesday's worth of leftovers. */
export function litterBin(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; full?: boolean } = {}): void {
  const { color = C.green, full = true } = o;
  put(k, `litter ${color} ${full}`, at, o, (b) => {
    b.cyl(2.55, 0.6, [0, 0, 0], C.dark, { sides: 12 }).cyl(2.2, 6.2, [0, 0.5, 0], C.dark, { r2: 2.6, sides: 12 });
    for (let i = 0; i < 12; i++) { const a = i * 30, r = (a * Math.PI) / 180; b.box(1.1, 7, 0.35, [Math.sin(r) * 2.45, 0.35, Math.cos(r) * 2.45], tone(color, [0.1, -0.08, 0.02][i % 3]), { rot: [5, a, 0] }); }
    b.cyl(2.86, 0.55, [0, 1.5, 0], C.brass, { open: true, sides: 14, mat: 'gloss', r2: 2.9 }).cyl(3.13, 0.55, [0, 4.8, 0], C.brass, { open: true, sides: 14, mat: 'gloss', r2: 3.18 }).torus(3, 0.32, [0, 7.35, 0], tone(color, -0.25), { mat: 'gloss', seg: 14, sides: 5 });
    if (full) {
      b.ball(1.35, [-1.1, 7, 0.7], C.cream, { seg: 6 }).ball(1.1, [0.9, 6.9, -1.1], C.sky, { seg: 6, rot: 30 }).ball(1, [-0.6, 7, -1.4], C.white, { seg: 6 }).box(2, 2.4, 1.2, [1.1, 6.4, 1], C.rose, { rot: [12, 30, -18] }).box(2.05, 0.6, 1.25, [1.32, 7.2, 1.12], C.white, { rot: [12, 30, -18] });
      fishbone(b, [0.2, 9.3, -0.2], [0, 20, -62], 5.6); for (let i = 0; i < 4; i++) b.tube([[-1.9, 7.9, 1.7], [-2.4 + (i & 1) * 0.5, 7.9, 2.3 + (i >> 1) * 0.3], [-2.9 + i * 0.55, 7.1, 3 + (i % 3) * 0.2], [-2.9 + i * 0.6, 6.2 - (i & 1) * 0.5, 3.2 + (i % 3) * 0.15]], (t) => 0.32 * (1 - t * 0.7), C.yellow, { sides: 4, step: 0.9 });
    }
    b.drum(3, 7.6, [0, 0, 0]);
  });
}

/** Knotted bags leaning on each other; the knots have ears. Variants: 3. */
export function binBags(k: TrackKit, at: V3, o: PropOpts = {}): void {
  const v = variant(o, at, 3);
  put(k, `bags ${v}`, at, o, (b) => {
    const rows = (v: number[]): P2[] => v.map((x, i) => [i / 6, x]), R = rows([2.1, 2.95, 3.1, 2.4, 1.15, 0.55, 0.75]), Y = rows([0, 0.5, 2.1, 3.6, 4.6, 5, 5.4]), T = rows([0, 0.12, 0.4, 0.62, 0.8, 0.92, 1]); // one ring of points per entry
    const bag = (x: number, z: number, s: number, yaw: number, tilt: number, c: Hex, tie: Hex) => b.in({ at: [x, 0, z], rot: [tilt, yaw, 0], scale: [s, s, s * 0.9] }, () => {
      b.shape(body((a, t) => { const u = ramp(T, t); return ramp(R, t) * (1 + (0.04 + 0.16 * u * u) * Math.cos(5 * a + u * 3) + 0.05 * Math.sin(2 * a + 1)); }, (t) => [Math.sin(ramp(T, t) * 2) * 0.25, ramp(Y, t), 0], 12, 6), [0, 0, 0], c, { mat: 'gloss' });
      b.torus(0.62, 0.26, [0.22, 5, 0], tie, { seg: 7 }); for (const q of LR) b.cyl(0.72, 2, [0.22 + q * 0.32, 5.1, 0], tone(c, 0.12), { r2: 0.05, sides: 5, open: true, scale: [1, 1, 0.5], rot: [0, 0, -q * 32], mat: 'gloss' });
      b.feel(G.sphere(2.9, { seg: 8, part: 0.55, squash: 1.35 }), [0, 0.6, 0], { type: 'road', foot: 'paper' });
    });
    const [A, B, D] = [['#54408a', '#2c7480', '#3b4a86'], ['#2c7480', '#6a4488', '#54408a'], ['#3b4a86', '#54408a', '#8a4a78']][v];
    if (v === 0) { bag(-2.1, 0, 1, 10, 0, A, C.yellow); bag(2.6, 0.5, 0.8, 70, 6, B, C.red); bag(0.6, 3, 0.62, 130, -8, D, C.mint); }
    if (v === 1) { bag(-1.6, -0.5, 1.12, 40, -5, A, C.red); bag(2.7, 1, 0.78, 0, 9, B, C.yellow); fishbone(b, [1, 1.4, 3.4], [-60, 30, 12], 4.6); }
    if (v === 2) { bag(-2.6, 0.6, 0.86, 100, 4, A, C.mint); bag(1.8, -0.8, 1.06, 30, -3, B, C.yellow); bag(-0.3, 3, 0.7, 200, -10, D, C.red); bag(4.6, 2.4, 0.5, 20, 14, A, C.red); }
  });
}
/** Straight lines between [t, value] points. */
function ramp(p: readonly P2[], t: number): number { let i = 1; while (i < p.length - 1 && p[i][0] < t) i++; const [a, x] = p[i - 1], [c, y] = p[i]; return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (c - a))); }

/** Big-mouthed skip on castors. `open` props one lid up. */
export function dumpster(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; open?: boolean } = {}): void {
  const { color = C.green, open = false } = o, P: P2[] = [[-4.4, 1.6], [3.3, 1.6], [5.4, 5.2], [5.4, 10.2], [-5, 12.4]], lid = tone(color, -0.3);
  put(k, `dumpster ${color} ${open}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.side(P, 21, [0, 0, 0], color, { ...g, grad: 0.2 }).box(22.2, 1, 1, [0, 9.5, 5.5], tone(color, 0.15), g).box(21.6, 0.7, 0.6, [0, 4.8, 5.4], tone(color, -0.12), g);
    for (const x of [-9.6, 9.6]) b.box(0.8, 4.2, 0.6, [x, 5.4, 5.5], tone(color, 0.1), g); for (const x of [-3.5, 3.5]) b.box(1, 9.4, 0.5, [x, 1.8, -4.8], tone(color, 0.08), g); for (const q of LR) { b.box(1.3, 2, 7.6, [q * 11.1, 6.4, 0.2], tone(color, 0.12), g).box(0.9, 1.4, 0.1, [q * 11.1, 6.7, 4.02], C.dark).box(0.7, 10, 0.7, [q * 10.6, 1.9, -4.5], tone(color, 0.1), g); for (const z of [-3, 2.6]) b.cyl(1.1, 0.8, [q * 8.8 - 0.4, 1.1, z], C.dark, { rot: [0, 0, -90], sides: 10 }).cyl(0.45, 0.9, [q * 8.8 - 0.45, 1.1, z], C.steel, { rot: [0, 0, -90], sides: 6, mat: 'metal' }).box(1.4, 0.7, 1.4, [q * 8.8, 1.7, z], C.iron); }
    for (const q of LR) { const up = open && q < 0, ajar = !open && q > 0; b.in({ at: [q * 5.35, 12.6, -5.1], rot: [up ? -104 : ajar ? 2 : 12, q * (up ? 1.5 : 0), 0] }, () => { b.box(10.4, 0.6, 11.6, [0, 0, 5.7], lid, { ...g, round: 0.28 }); if (ajar || up) b.hull(10.4, 0.6, 11.6, [0, 0, 5.7], 'metal'); for (const x of [-3, 0, 3]) b.box(1, 0.3, 9.4, [x, 0.5, 5.7], tone(lid, 0.14), g); b.box(3, 0.5, 0.7, [0, 0.1, 11.6], tone(lid, 0.25), g); }).bar([q * 5.35 - 3.6, 12.6, -5.3], [q * 5.35 + 3.6, 12.6, -5.3], 0.42, C.steel, { mat: 'metal' }); }
    if (!open) { b.side([[5, 10], [5, 12.1], [-4.9, 12.5]], 9.6, [5.35, 0, 0], C.dark); lurker(b, [6.6, 11.25, 5.06], [0, 0, 6], 1); } else { b.box(9.8, 0.1, 9.4, [-5.3, 11.3, 0.3], C.dark, { rot: [12, 0, 0] }).ball(2.7, [-7.4, 11, 0.6], '#54408a', { mat: 'gloss', seg: 9, squash: 0.8 }).ball(2.3, [-3, 10.8, 1.6], '#2c7480', { mat: 'gloss', seg: 9, squash: 0.85 }); fishbone(b, [-4.6, 13, -0.6], [-20, 10, 58], 5.4); }
    b.feel(G.extrude(P.map(([z, y]): P2 => [-z, y]), 21, []), [0, 0.5, 0], 'metal', [0, 90, 0]).hull(21, 2, 7, [0, 0, -0.5], 'metal');
  }, (s) => { say(k, s, { at: [0, 7.5, 5.47], size: [15, 3.6], text: 'MEOWNICIPAL\nWASTE', fg: C.cream }); if (!open) say(k, s, { at: [-5.35, 12.35, 0.6], rot: [-78, 0, 12], size: [3.4, 3.4], icon: 'paw', fg: tone(lid, 0.4) }); });
}

type Fill = 'fish' | 'oranges' | 'bottles' | 'yarn';
/** Slatted crate, nailed together by somebody without thumbs: braced, stencilled, inhabited, or open and full of something. */
export function crate(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; color?: Hex; icon?: SignData['icon']; fill?: Fill } = {}): void {
  const w = o.w ?? 9, h = o.h ?? (o.fill ? 5 : 8.4), d = o.d ?? o.w ?? (o.fill ? 7 : 9), { color = C.honey, icon, fill } = o, v = variant(o, at, 3);
  put(k, `crate ${w} ${h} ${d} ${color} ${icon} ${fill} ${v}`, at, o, (b) => {
    const r = new Rng(`crate${v}`), p = Math.min(1.35, w * 0.16), shade = () => tone(color, r.range(-0.2, 0.2)), n = Math.max(2, Math.round(h / 2.6)), bh = h / n, deep = '#3a2347', post = tone(color, -0.3), gap = !fill && !icon && v === 2 && h > 6 && w > 6 ? Math.floor(n / 2) : -1;
    if (fill) b.box(w - 0.9, h * 0.45, d - 0.9, [0, 0.3, 0], deep); else b.box(w - 1.1, h - 0.7, d - 1.1, [0, 0.3, 0], deep);
    for (const x of LR) for (const z of LR) b.box(p, h + (fill ? 0.7 + r.range(-0.2, 0.3) : -0.1), p, [x * (w - p + 0.16) / 2, 0, z * (d - p + 0.16) / 2], post, { rot: r.range(-3, 3) });
    for (let i = 0; i < n; i++) for (const q of LR) { const y = i * bh + 0.14; if (q < 0 || i !== gap) b.box(w - 0.24, bh - 0.34, 0.5, [0, y, q * (d / 2 - 0.42)], shade(), { rot: [0, 0, r.range(-1.7, 1.7)] }); b.box(0.5, bh - 0.34, d - 0.24, [q * (w / 2 - 0.42), y, 0], shade(), { rot: [r.range(-1.7, 1.7), 0, 0] }); }
    if (!fill) { const t = Math.max(3, Math.round(w / 2.2)); for (let i = 0; i < t; i++) b.box(w / t - 0.16, 0.72, d + r.range(0.2, 0.9), [(i + 0.5) * (w / t) - w / 2, h - 0.72 + (i % 2 ? 0.02 : 0), r.range(-0.15, 0.15)], shade(), { rot: [0, r.range(-1.6, 1.6), 0] }); }
    const q = v === 1 ? -1 : 1; if (gap >= 0) lurker(b, [w * 0.08, (gap + 0.5) * bh, d / 2 - 0.5], 0, Math.min(1.1, bh * 0.34)); if (!fill) for (const z of LR) if (z < 0 || (!icon && gap < 0)) b.beam([q * -(w / 2 - p), 0.5, z * (d / 2 + 0.02)], [q * (w / 2 - p), h - 1.1, z * (d / 2 + 0.02)], 1.3, 0.42, tone(color, 0.16));
    if (fill) stock(b, fill, w - 1, d - 1, h, r); b.hull(w, fill ? h * 0.92 : h, d, [0, 0, 0]);
  }, icon ? (t) => say(k, t, { at: [0, h * 0.47, d / 2 - 0.1], rot: [0, 0, [-6, 5, -2][v]], size: [Math.min(w, h) * 0.72, Math.min(w, h) * 0.72], icon, fg: '#5a2a2c' }) : undefined);
}
/** Fills a tray of w x d up to height h with goods. */
function stock(b: Brush, fill: Fill, w: number, d: number, h: number, r: Rng): void {
  if (fill === 'fish') { const n = Math.max(3, Math.round(w / 1.6)), L = Math.min(6.2, d * 1.05); for (let i = 0; i < n; i++) fish(b, [(i + 0.5) * (w / n) - w / 2, h - 0.15 + (i & 1) * 0.5, r.range(-0.3, 0.3)], [r.range(-8, 8), i % 3 === 1 ? -90 : 90, r.range(-16, 16)], L, r.pick(['#6fa9cf', '#7fc0b8', '#f0a0a0', '#8f9ad8']), i % 2 === 1); return; }
  const step = fill === 'yarn' ? 2.9 : 2.05, [nx, nz] = [w, d].map((s) => Math.max(1, fill === 'bottles' ? Math.round(s / 2.5) : Math.floor(s / step))), W = [C.pink, C.sky, C.yellow, C.lime, C.orange];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = (i + 0.5) * (w / nx) - w / 2 + r.range(-0.12, 0.12), z = (j + 0.5) * (d / nz) - d / 2 + r.range(-0.12, 0.12);
    if (fill === 'oranges') { b.ball(1.08, [x, h - 0.35 + r.range(0, 0.4), z], r.pick([C.orange, C.amber, '#f79a3a']), { seg: 7 }); if ((i + j) % 4 === 1) b.shape(flat([[0, 0], [0.5, 0.5], [1.3, 0.4], [0.7, -0.2]]), [x, h + 0.75, z], C.green, { mat: 'cloth', rot: [-60, i * 50, 0] }); } else if (fill === 'yarn') skein(b, [x, h - 0.35 + r.range(0, 0.5), z], 1.65, W[(i * 2 + j * 3) % 5], r.range(0, 360), true);
    else b.lathe([[0.9, h - 1.5], [0.9, h - 0.1], [0.36, h + 1.1], [0.36, h + 1.9]], [x, 0, z], r.pick([C.green, C.teal, C.sky, C.lime]), { sides: 7, mat: 'gloss', rot: [r.range(-5, 5), 0, r.range(-5, 5)] }).cyl(0.52, 0.45, [x, h + 1.85, z], C.brass, { sides: 6, sunk: true });
  }
}

// --------------------------------------------------------------------------------------------------- barrels, sacks, rope

/** Pot-bellied cask with fat hoops, or a drum of tuna oil: a sardine tin for giants. */
export function barrel(k: TrackKit, at: V3, o: PropOpts & { kind?: 'wood' | 'oil'; color?: Hex; color2?: Hex; lying?: boolean } = {}): void {
  const { kind = 'wood', lying = false } = o, color = o.color ?? (kind === 'wood' ? C.wood : C.blue), band = o.color2 ?? C.cream, H = 9.2, v = variant(o, at, 3), turn = lying ? 1 : 0;
  put(k, `barrel ${kind} ${color} ${band} ${lying} ${v}`, at, o, (b) => {
    const r = new Rng(`cask${v}`); const draw = () => {
      if (kind === 'oil') {
        const g: Look & { sides: number } = { mat: 'gloss', sides: 14 }, tin: Look & { sides: number } = { mat: 'metal', sides: 14 };
        b.lathe([[3, 0], [3.15, 0.3], [3.15, 0.7], [2.92, 0.95]], [0, 0, 0], C.steel, tin).lathe([[2.92, 0.95], [2.92, 1.3], [3.14, 1.55], [2.92, 1.8], [2.92, 7.2], [3.14, 7.45], [2.92, 7.7], [2.92, 8.1]], [0, 0, 0], color, g).lathe([[2.92, 8.1], [3.15, 8.4], [3.15, 9.05], [3, 9.2], [2.7, 9.2], [2.7, 8.8]], [0, 0, 0], C.steel, tin).cyl(2.72, 0.1, [0, 8.75, 0], C.brass, tin);
        b.shape(wrap(move(disc(1, 14), 2.35, 0, 4.5), 3, 5), [0, 0, 0], band, { mat: 'gloss' }).shape(wrap(move(FISH, 1.75, turn ? 0 : 0.1, 4.5, turn), 3.05, 6), [0, 0, 0], tone(color, -0.12), { mat: 'gloss' }).shape(wrap(move(disc(0.24, 6), 1, turn ? 0.2 : 1.1, turn ? 3.4 : 4.75), 3.1, 1), [0, 0, 0], band);
        for (const q of LR) b.shape(wrap([[-1.6, 2.1], [1.6, 2.1], [1.6, 6.9], [-1.6, 6.9]], 2.97, 2), [0, 0, 0], band, { mat: 'gloss', rot: 180 + q * 34 }); // stripes down its back
        b.torus(0.75, 0.2, [0.4, 9.15, 0.6], C.steel, { mat: 'metal', seg: 8, sides: 4, rot: [14, 0, 0] }).box(1.1, 0.24, 1.5, [0.4, 8.85, -0.6], C.steel, { mat: 'metal' }); if (lying) b.cyl(2.95, 0.1, [0, 0.1, 0], C.steel, tin).torus(1.7, 0.16, [0, 0.08, 0], tone(C.steel, -0.2), { mat: 'metal', seg: 12, sides: 3 }); return;
      }
      const P: P2[] = [[2.7, 0], [3.4, 2.2], [3.72, 4.6], [3.4, 7], [2.7, H]], R = (y: number) => ramp(P.map(([a, c]): P2 => [c, a]), y), N = 11;
      for (let i = 0; i < N; i++) { const e = r.range(-0.22, 0.12); b.shape(G.lathe(P.map(([a, y], j): P2 => [a, j === 4 ? y + e : y]), { sides: 1, arc: 360 / N }), [0, 0, 0], tone(color, r.range(-0.26, 0.2)), { rot: (i * 360) / N }); }
      for (const [y, h] of [[1.05, 1.15], [7.05, 1.15]]) b.cyl(R(y) + 0.16, h, [0, y, 0], C.iron, { r2: R(y + h) + 0.16, open: true, sides: 11, mat: 'gloss' }).shape(wrap([[-0.75, y + 0.15], [0.75, y + 0.15], [0.75, y + h - 0.15], [-0.75, y + h - 0.15]], (q) => R(q) + 0.3, 1), [0, 0, 0], C.brass, { mat: 'metal', rot: 24 });
      for (const pad of v === 1 ? [FISH] : PAW) b.shape(wrap(move(pad, v === 1 ? 1.5 : 1.35, 0, 4.55, turn), (y) => R(y) + 0.1, v === 1 ? 4 : 2), [0, 0, 0], tone(color, -0.55));
      for (const top of lying ? [1, -1] : [1]) b.in({ at: [0, top > 0 ? H - 0.2 : 0, 0], rot: [top > 0 ? 0 : 180, 0, 0] }, () => { b.lathe([[2.7, 0], [2.35, 0.02], [2.35, -0.55]], [0, 0, 0], tone(color, 0.12), { sides: 11 }).cyl(2.37, 0.1, [0, -0.6, 0], tone(color, 0.02), { sides: 11 }); for (const x of [-0.95, 0.85]) b.box(0.12, 0.05, 4.4, [x, -0.5, 0], tone(color, -0.55)); });
      if (lying) b.in({ at: [0, 0.6, 0], rot: [180, 0, 0] }, () => { b.cyl(0.42, 1.5, [-1.3, 0, 0], C.brass, { mat: 'metal', sides: 6 }).cyl(0.34, 1, [-1.6, 1.1, 0], C.brass, { mat: 'metal', sides: 6, rot: [0, 0, 90] }).box(0.3, 0.3, 1.5, [-0.7, 1.05, 0], C.red); }); else b.cyl(0.5, 0.5, [0.4, H - 0.7, 1.3], C.honey, { sides: 7 });
    };
    if (!lying) { draw(); b.drum(3.4, H, [0, 0, 0], kind === 'oil' ? 'metal' : 'wood', 0, { sides: 10 }); return; }
    b.in({ at: [H / 2, 3.6, 0], rot: [0, 0, 90] }, draw).drum(3.4, H, [H / 2, 3.6, 0], kind === 'oil' ? 'metal' : 'wood', [0, 0, 90], { sides: 10 }); for (const x of [-2.6, 2.6]) for (const z of LR) b.shape(G.wedge(1.4, 1.6, 1.9), [x, 0, z * 2.2], kind === 'oil' ? C.red : C.bark, { rot: z > 0 ? 0 : 180 });
  });
}

/** Shipping pallet with painted feet, or a careless stack of `n`. */
export function pallet(k: TrackKit, at: V3, o: PropOpts & { n?: number; color?: Hex } = {}): void {
  const { n = 1, color = '#eec27c' } = o, v = variant(o, at, 2);
  put(k, `pallet ${n} ${color} ${v}`, at, o, (b) => {
    const r = new Rng(`pallet${v}`), dip = [C.red, C.teal, C.amber, C.blue]; for (let i = 0; i < n; i++) b.in({ at: [i ? r.range(-0.6, 0.6) : 0, i * 1.95, i ? r.range(-0.6, 0.6) : 0], rot: i ? r.range(-7, 7) : 0 }, () => {
      const c = tone(color, r.range(-0.14, 0.12)), paint = dip[(i + v) % 4]; for (const x of [-4.8, 0, 4.8]) { b.box(1.7, 1.45, 8.6, [x, 0, 0], tone(c, -0.34)); for (const q of LR) b.box(1.74, 1.49, 1, [x, 0, q * 4.7], paint); }
      for (let j = 0; j < 5; j++) { const z = -4.2 + j * 2.1, t = tone(c, r.range(-0.16, 0.2)); if (v === 1 && i === n - 1 && j === 3) b.extrude([[-6, 0], [-0.7, 0], [-1.3, 0.35], [-0.5, 0.7], [-1.2, 1.1], [-0.3, 1.75], [-6, 1.75]], 0.5, [0, 1.72, z + 0.9], t, { rot: [-90, 0, 0] }).extrude([[6, 0], [1.2, 0], [0.5, 0.5], [1.3, 0.8], [0.6, 1.3], [1.1, 1.75], [6, 1.75]], 0.5, [0, 1.8, z + 0.9], t, { rot: [-90, 4, 0] }); else b.box(12 + r.range(-0.5, 0.5), 0.55, 1.78, [r.range(-0.2, 0.2), 1.42, z], t, { rot: [0, r.range(-1.8, 1.8), r.range(-0.6, 0.6)] }); }
    });
    b.hull(12, 1.95 * n, 10.4, [0, 0, 0]);
  });
}

/** Burlap sack: tied, with ears, or open and full of kibble (or coffee, or oranges). */
export function sack(k: TrackKit, at: V3, o: PropOpts & { open?: 'kibble' | 'coffee' | 'oranges'; color?: Hex } = {}): void {
  const { open, color = '#e3b676' } = o, v = variant(o, at, 3);
  put(k, `sack ${open} ${color} ${v}`, at, o, (b) => {
    const r = new Rng(`sack${v}`), lean = r.range(-0.5, 0.5), w: Look = { mat: 'weave' }, patch = tone([C.rose, C.teal, C.blue][v], 0.1); b.in({ scale: [1, 1, 0.82], rot: r.range(-12, 12) }, () => {
      if (open) {
        const R: P2[] = [[0, 2.3], [0.1, 3], [0.45, 3.05], [0.8, 2.75], [0.88, 3.05], [0.95, 3], [1, 2.1]], Y: P2[] = [[0, 0], [0.1, 0.5], [0.45, 2.6], [0.8, 4.8], [0.88, 5.1], [0.95, 5.5], [1, 5.25]]; // the hem turns in under the goods
        const f = (a: number, t: number) => ramp(R, t) * (1 + 0.05 * Math.cos(2 * a) + 0.04 * Math.cos(7 * a + v) * t), axis = (t: number): V3 => [lean * t, ramp(Y, t), 0]; b.shape(body(f, axis, 14, 9), [0, 0, 0], color, w).shape(body(f, axis, 2, 3, [(-3 / 14) * TAU, (-1 / 14) * TAU, 2 / 9, 5 / 9], 0.07), [0, 0, 0], patch, w);
        const c = open === 'coffee' ? '#7a4632' : open === 'kibble' ? '#c97c3d' : C.orange; b.ball(2.35, [lean, 5.15, 0], tone(c, -0.15), { part: 0.5, squash: 0.36, seg: 12 }); const big = open === 'oranges'; for (let i = 0; i < (big ? 6 : 12); i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / (big ? 6 : 12)) * 2.1; b.ball(big ? 0.95 : 0.42, [lean + Math.sin(a) * d, 6 - d * d * 0.13, Math.cos(a) * d], tone(c, r.range(-0.1, 0.25)), { seg: big ? 7 : 5, squash: big ? 1 : 0.75 }); }
      } else {
        const R: P2[] = [[0, 2.3], [0.1, 3.05], [0.4, 3.2], [0.66, 2.6], [0.8, 1.3], [0.87, 0.8], [1, 1.5]], Y: P2[] = [[0, 0], [0.1, 0.5], [0.4, 2.4], [0.66, 4.6], [0.8, 5.7], [0.87, 6.1], [1, 7]];
        const f = (a: number, t: number) => ramp(R, t) * (1 + 0.06 * Math.cos(2 * a) + (0.02 + 0.14 * t * t) * Math.cos(8 * a + v)), axis = (t: number): V3 => [lean * t * t, ramp(Y, t), 0]; b.shape(body(f, axis, 16, 9), [0, 0, 0], color, w).shape(body(f, axis, 2, 2, [(-3 / 16) * TAU, (-1 / 16) * TAU, 1 / 9, 3 / 9], 0.07), [0, 0, 0], patch, w).ropeRing(0.85, 0.24, [lean * 0.76, 6.1, 0], { seg: 9 });
        for (const q of LR) b.cyl(0.7, 1.4, [lean + q * 1.1, 6.6, 0], tone(color, -0.08), { ...w, r2: 0.08, sides: 5, rot: [0, 0, -q * 24], scale: [1, 1, 0.45] });
      }
    });
    b.drum(2.7, open ? 5.4 : 5.8, [0, 0, 0], { type: 'soft', foot: 'cloth' }, 0, { r2: open ? 2.6 : 1.7 });
  }, open ? undefined : (s) => say(k, s, { at: [0.1, 3, 2.86], rot: [-2, 0, v * 4 - 4], size: [2.7, 2.7], icon: 'paw', fg: '#8a4a2c' }));
}

/** Coil of ship's rope: scratchable. */
export function ropeCoil(k: TrackKit, at: V3, o: PropOpts = {}): void {
  put(k, 'rope coil', at, o, (b) => {
    b.ropeRing(3.1, 0.62, [0, 0.6, 0]).ropeRing(2.95, 0.62, [0.15, 1.7, -0.1], { rot: 40 }).ropeRing(2.75, 0.62, [-0.1, 2.75, 0.1], { rot: 80 });
    b.rope([[2.4, 3.1, 1.2], [3.6, 2.6, 2], [4.4, 1, 2.9], [5, 0.55, 4.4], [4, 0.55, 5.6], [2.4, 0.55, 5.2]], 0.55, { sides: 6, step: 1.1 }).cyl(0.62, 0.5, [2.75, 0.55, 5.3], C.red, { rot: [90, 75, 0], sides: 7 }).drum(3.6, 3.3, [0, 0, 0], { type: 'scratch', foot: 'cloth' });
  });
}

/** Quay bollard with a mooring line, street bollard with ears, or a harbour pile in a rope scarf (`h` high: let it go down into the water). */
export function bollard(k: TrackKit, at: V3, o: PropOpts & { kind?: 'dock' | 'post' | 'pile'; color?: Hex; h?: number; rope?: boolean } = {}): void {
  const { kind = 'dock', rope = true } = o, color = o.color ?? { dock: C.navy, post: C.iron, pile: '#b0703f' }[kind], h = o.h ?? 13, v = kind === 'pile' ? variant(o, at, 3) : 0;
  put(k, `bollard ${kind} ${color} ${h} ${rope} ${v}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' };
    if (kind === 'dock') {
      b.cyl(3.1, 0.7, [0, 0, 0], tone(color, -0.2), { ...g, sides: 12 }).lathe([[2.5, 0.7], [1.6, 1.4], [1.35, 4.2], [1.6, 4.9], [3.1, 5.5], [3.35, 6.3], [2.8, 7.2], [1.3, 7.8], [0, 7.9]], [0, 0, 0], color, { ...g, sides: 14 }).cyl(3.4, 0.6, [0, 5.7, 0], C.yellow, { ...g, open: true, sides: 14 }).bar([-3.4, 3.8, 0], [3.4, 3.8, 0], 0.5, color, g); for (const q of LR) b.ball(0.85, [q * 3.4, 3.8, 0], C.yellow, { ...g, seg: 7 });
      if (rope) { b.ropeRing(2, 0.52, [0, 1.5, 0]).ropeRing(1.95, 0.52, [0.05, 2.45, 0], { rot: [4, 50, 0] }).rope([[1.6, 2.3, 1.2], [3.4, 1.7, 2.6], [5, 0.6, 4], [7, 0.5, 5]], 0.5); }
      b.drum(1.9, 5.6, [0, 0, 0], 'metal').drum(2.9, 1.9, [0, 5.6, 0], 'metal', 0, { r2: 2 });
    } else if (kind === 'post') {
      b.lathe([[1.9, 0], [1.9, 0.9], [1.35, 1.4], [1.15, 7], [1.6, 7.3], [1.6, 8], [0.9, 8.4]], [0, 0, 0], color, { ...g, sides: 10 }).cyl(1.24, 1.4, [0, 4.6, 0], C.cream, { ...g, open: true, sides: 10, r2: 1.22 }).ball(1.65, [0, 9.4, 0], C.brass, { ...g, seg: 11, squash: 0.9 }); for (const q of LR) b.cyl(0.74, 1.5, [q * 0.92, 10.1, 0], C.brass, { ...g, r2: 0.05, sides: 5, scale: [1, 1, 0.6], rot: [0, 0, -q * 22] }).shape(flat(disc(0.2, 6, 1.7)), [q * 0.55, 9.55, 1.6], C.dark);
      b.drum(1.5, 10.6, [0, 0, 0], 'metal');
    } else {
      b.in({ rot: [[1.5, -2, 0.5][v], 0, [2.5, 1, -3][v]] }, () => {
        const wet = Math.max(1.4, h * 0.3), R = (y: number) => 2.2 - (y / h) * 0.35; b.cyl(R(0) + 0.05, wet, [0, -0.3, 0], tone(color, -0.45), { r2: R(wet) + 0.05, sides: 9, sunk: true }).cyl(R(wet), h - wet - 0.5, [0, wet - 0.35, 0], color, { r2: R(h), sides: 9, sunk: true });
        for (let i = 0; i < 9; i++) b.shape(flat([[-0.8, 0.5], [-0.62, -0.7 - ((i + v) % 3) * 0.3], [-0.3, -0.25], [0, -1.2 - ((i * 2 + v) % 3) * 0.6], [0.28, -0.3], [0.55, -1.1 + (i % 2) * 0.5], [0.8, 0.5]]), [Math.sin(i * TAU / 9 + 0.35) * (R(wet) + 0.1), wet - 0.3, Math.cos(i * TAU / 9 + 0.35) * (R(wet) + 0.1)], i % 3 ? '#3f8a4c' : '#5fa548', { rot: i * 40 + 20 }); // weed, as far up as the tide comes
        b.cyl(2.2, 1.2, [0, h - 1.9, 0], C.iron, { ...g, sides: 9 }).lathe([[1.95, h - 0.9], [2, h - 0.5], [1.5, h - 0.05], [0, h]], [0, 0, 0], tone(color, 0.5), { sides: 9 }).shape(flat(disc(0.75, 8)), [0.2, h + 0.02, 0.1], tone(color, 0.1), { rot: [-90, 0, 0] });
        if (rope) { for (let i = 0; i < 3; i++) b.ropeRing(2.25, 0.52, [0, h - 5.2 + i * 0.95, 0], { rot: [i * 4 - 4, i * 50, 0], seg: 11 }); b.rope([[0.7, h - 4.6, 2.5], [1.1, h - 5.8, 2.7], [0.8, h - 7.2, 2.5], [1.2, h - 8.2, 2.7]], 0.42, { step: 1.6 }); }
        if (v !== 1) b.extrude(Array.from({ length: 10 }, (_, i): P2 => { const a = (i * Math.PI) / 5; return [Math.sin(a) * (i % 2 ? 0.55 : 1.35), Math.cos(a) * (i % 2 ? 0.55 : 1.35)]; }), 0.35, [-0.9, wet + 1.2, 1.95], C.orange, { rot: [0, -25, 12] });
      });
      b.drum(2.2, h, [0, 0, 0], rope ? { type: 'scratch', foot: 'wood' } : 'wood');
    }
  });
}

/** Channel buoy: striped, belled, always slightly tipsy. `bob` lets it ride the swell; its waterline is about 2.5 up. */
export function buoy(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; bob?: boolean } = {}): void {
  const { color = C.red, bob = false } = o; const draw = (b: Brush): void => {
    const g: Look & { sides: number } = { mat: 'gloss', sides: 13 }; b.lathe([[0, 0], [2.6, 0.2], [4.6, 1.6], [5.2, 3], [5.1, 4.2], [4.3, 5]], [0, 0, 0], tone(color, -0.18), g).torus(5.05, 0.5, [0, 3.3, 0], C.dark, { seg: 13, sides: 4 }).cyl(4.3, 0.3, [0, 4.9, 0], C.cream, g);
    [[3.4, 2.95, 5.2, 2.2], [2.95, 2.45, 7.4, 2.4], [2.45, 2, 9.8, 2.2]].forEach(([a, c, y, h], i) => b.cyl(a, h, [0, y, 0], i === 1 ? C.cream : color, { ...g, sides: 12, r2: c, open: true }));
    b.cyl(2.5, 0.45, [0, 12, 0], tone(color, -0.3), { ...g, sides: 12 }).cyl(1.15, 1.7, [0, 12.8, 0], '#ffe07a', { mat: 'blink', sides: 8 }).cyl(1.5, 0.9, [0, 14.4, 0], color, { ...g, sides: 10, r2: 0.3 }); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * (Math.PI / 2); b.bar([Math.sin(a) * 1.7, 12.4, Math.cos(a) * 1.7], [Math.sin(a) * 1.3, 14.5, Math.cos(a) * 1.3], 0.17, C.iron); }
    b.cyl(0.95, 0.35, [0, 8.6, 2.45], C.brass, { ...g, sides: 10, rot: [78, 0, 0] }).cyl(0.62, 0.42, [0, 8.6, 2.46], C.sky, { ...g, sides: 9, rot: [78, 0, 0] }); for (const q of LR) b.torus(0.9, 0.24, [q * 4.4, 4.9, 0], C.brass, { rot: [90, 0, 0], seg: 9 });
    b.drum(5.3, 5, [0, 0, 0], 'metal', 0, { r2: 4.6 }).drum(3.3, 7.5, [0, 5, 0], 'metal', 0, { r2: 2 });
  };
  if (!bob) { put(k, `buoy ${color}`, at, { ...o, rot: tip(o.rot, 5, 3) }, draw); return; }
  k.group({ at, rot: o.rot, scale: o.scale }, () => { const h = at[0] * 0.37 + at[2] * 0.23; moving(k, sizeNow(k), 'buoy', { at: [0, 0, 0], solid: o.solid ?? true }, (t, p, q) => { p.y = Math.sin(t * 1.3 + h) * 0.7; q.setFromAxisAngle(X, 0.1 + Math.sin(t * 1.05 + h) * 0.09).multiply(_q2.setFromAxisAngle(Z, Math.sin(t * 0.83 + h * 2) * 0.1)); }, draw); });
}
const _q2 = new Quaternion();
/** Adds a little pitch and roll to a rotation. */
const tip = (r: Rot | undefined, pitch: number, roll: number): V3 => (typeof r === 'object' ? [r[0] + pitch, r[1], r[2] + roll] : [pitch, r ?? 0, roll]);

/** Life ring with ears, on a little stand with a roof (`stand: false`: on a wall). Cats keep it for one emergency only. */
export function lifebuoy(k: TrackKit, at: V3, o: PropOpts & { stand?: boolean; color?: Hex; text?: string } = {}): void {
  const { stand = true, color = C.red, text = 'IN CASE OF BATH' } = o, y = stand ? 9.7 : 4, z = stand ? 1.75 : 1.05;
  put(k, `lifebuoy ${stand} ${color}`, at, o, (b) => {
    if (stand) {
      for (const q of LR) b.box(1.3, 14, 1.3, [q * 4.3, 0, 0], C.cream).box(2.6, 0.8, 3.6, [q * 4.3, 0, 0], tone(C.cream, -0.25)); b.extrude(slabOutline(10, 12.2, 1.6), 0.7, [0, 8.7, 0.95], C.blue).extrude(slabOutline(9, 11.2, 1.2), 0.14, [0, 8.7, 1.34], tone(C.blue, 0.22));
      b.extrude([[-6.8, -0.6], [-3.5, 1.1], [0, 3.4], [3.5, 1.1], [6.8, -0.6], [7, 0.5], [3.6, 2.4], [0, 4.8], [-3.6, 2.4], [-7, 0.5]], 3.4, [0, 13.9, 1], color, { mat: 'gloss' }).ball(0.7, [0, 19, 1], C.yellow, { mat: 'gloss', seg: 7 }).hull(10, 14.4, 2.6, [0, 0, 0.9]).feel(G.prism(13.6, 4.3, 3.4), [0, 14.4, 1], 'wood');
    }
    b.in({ at: [0, y, z] }, () => {
      b.in({ rot: [90, 0, 0] }, () => { for (let i = 0; i < 8; i++) b.torus(2.75, 1.1, [0, 0, 0], i % 2 ? C.white : color, { arc: 45, seg: 2, sides: 8, rot: i * 45 + 22.5, mat: 'gloss' }); });
      for (const q of LR) b.extrude([[-1.15, 0], [1.15, 0], [q * 0.7, 2.6]], 0.9, [q * 2.25, 2.75, 0], color, { mat: 'gloss', rot: [0, 0, -q * 24] }).extrude([[-0.6, 0], [0.6, 0], [q * 0.4, 1.5]], 0.3, [q * 2.33, 2.95, 0.42], C.pink, { rot: [0, 0, -q * 24] });
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4 + 0.785, P = (t: number, r: number): V3 => [Math.sin(a + t) * r, Math.cos(a + t) * r - Math.sin(t * 2) * 0.35, 0.1]; b.tube([P(0, 3.8), P(0.3, 4.15), P(0.785, 4.2), P(1.27, 4.15), P(1.57, 3.8)], 0.26, C.rope, { sides: 5, step: 1.6 }).box(0.7, 0.5, 2.5, [Math.sin(a) * 3.65, Math.cos(a) * 3.65 - 0.25, 0], C.brass, { rot: [0, 0, (-a * 180) / Math.PI] }); }
    });
    b.bar([0, y + 1.3, stand ? 1 : 0], [0, y + 1.9, z + 1.4], 0.36, C.brass, { mat: 'metal' });
  }, stand ? (s) => { say(k, s, { at: [0, 4.2, 1.45], size: [8.6, 1.7], text, fg: C.cream }); say(k, s, { at: [0, 9.2, 0.58], rot: 180, size: [6.8, 4.4], text: 'STILL DRY?\nWELL DONE', font: 'hand', fg: C.cream }); } : undefined);
}

/** Tilted anchor with ideas above its station: 15 high. */
export function anchor(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const { color = C.navy } = o;
  put(k, `anchor ${color}`, at, o, (b) => {
    b.in({ at: [0, -0.9, 0], rot: [-7, 0, 9] }, () => {
      const g: Look = { mat: 'gloss' }; b.cyl(0.95, 12, [0, 1.6, 0], color, { ...g, r2: 0.65, sides: 7 }).torus(1.5, 0.36, [0, 14.9, 0], C.brass, { ...g, rot: [90, 0, 20], seg: 12 }).box(1.5, 1.4, 1.2, [0, 12.6, 0], color, g).bar([-5, 11.6, 0], [5, 11.6, 0], 0.62, C.wood, { sides: 7 }); for (const q of LR) b.ball(0.85, [q * 5, 11.6, 0], C.brass, { ...g, seg: 8 }).cyl(0.74, 0.5, [q * 1.4 - 0.25, 11.6, 0], C.brass, { ...g, rot: [0, 0, -90], sides: 7 });
      b.tube([[-6.4, 7.2, 0], [-5.6, 4.2, 0], [-3.4, 1.9, 0], [0, 1, 0], [3.4, 1.9, 0], [5.6, 4.2, 0], [6.4, 7.2, 0]], (t) => 0.45 + 0.75 * Math.sin(t * Math.PI), color, { ...g, sides: 7, step: 1.6 }); for (const q of LR) b.extrude([[q * 7, 9.4], [q * 3.7, 6], [q * 5.7, 6.2], [q * 6, 5], [q * 7.9, 4.9]], 1.5, [0, 0, 0], tone(color, 0.12), g);
      b.rope([[0.5, 14, 0.5], [2, 11, 1.6], [0.6, 9.4, 1.2], [-1.4, 8.6, 0.3], [-0.6, 7.6, -1.2], [1.3, 6.8, -0.4], [1.2, 5.4, 1.2], [2.6, 3, 2.6], [5, 1.4, 3.6], [8, 1.7, 4.2]], 0.36, { step: 1.2 });
    });
    b.hull(1.8, 13, 1.8, [-0.8, 0, -0.5], 'metal', [-7, 0, 9]).hull(12, 5.4, 1.6, [0, 0, 0], 'metal', [-7, 0, 9]);
  });
}

/** Tarred net: hung over a rack to dry, swagged along a wall (its back at z = 0) or in a heap, `w` wide. */
export function fishingNet(k: TrackKit, at: V3, o: PropOpts & { kind?: 'rack' | 'wall' | 'heap'; w?: number; color?: Hex } = {}): void {
  const { kind = 'rack', color = '#2f7f86' } = o, w = o.w ?? (kind === 'heap' ? 9 : 18), x = w / 2, floats = [C.orange, C.yellow, C.red, C.cream];
  put(k, `net ${kind} ${w} ${color}`, at, o, (b) => {
    const n: Look = { mat: 'net' }, star = (p: V3, rot: Rot) => b.extrude(Array.from({ length: 10 }, (_, i): P2 => { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.5 : 1.25; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.35, p, C.orange, { rot });
    if (kind === 'heap') {
      const hump = (a: number, t: number) => w * 0.5 * Math.cos(t * 1.5) * (1 + 0.12 * Math.sin(3 * a) + 0.06 * Math.sin(7 * a + 2)), top = w * 0.42; b.shape(body((a, t) => hump(a, t) * 0.94, (t) => [0, Math.sin(t * 1.57) * top * 0.93, 0], 16, 5), [0, 0, 0], tone(color, -0.35)).shape(body(hump, (t) => [0, Math.sin(t * 1.57) * top, 0], 16, 6), [0, 0.05, 0], color, n);
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; b.ball(0.85, [Math.sin(a) * w * 0.4, i % 2 ? 0.8 : top * 0.62, Math.cos(a) * w * (i % 2 ? 0.52 : 0.36)], floats[i % 4], { seg: 8, mat: 'gloss' }); } fishbone(b, [w * 0.1, top * 1.02, w * 0.1], [-10, 30, 40], 4.4); star([-w * 0.18, top * 0.8, w * 0.28], [-50, -20, 10]);
      b.feel(G.sphere(w * 0.46, { seg: 9, part: 0.5, squash: 0.86 }), [0, 0, 0], { type: 'soft', foot: 'cloth' }); return;
    }
    const wave = (u: number, v: number) => Math.sin(u * w * 0.9) * 0.35 + Math.sin(u * w * 0.41 + v * 3) * 0.4;
    if (kind === 'wall') {
      const hooks = Math.max(2, Math.round(w / 8)), dip = (u: number) => { const f = (u * hooks) % 1; return 4 * f * (1 - f); }; b.shape(skin((u, v) => [u * w - x, 11 - 2 * dip(u) - (1 - v) * (7.4 + 1.6 * Math.sin(u * 7 + 1)), 0.7 + wave(u, v) * 0.8], Math.round(w * 1.1), 6), [0, 0, 0], color, n);
      for (let i = 0; i <= hooks; i++) b.bar([(i / hooks) * w - x, 11, 0], [(i / hooks) * w - x, 11.2, 1.1], 0.22, C.iron); for (let i = 0; i < hooks * 3; i++) { const u = (i + 0.5) / (hooks * 3); b.ball(0.72, [u * w - x, 11 - 2 * dip(u), 1], floats[i % 4], { seg: 6, mat: 'gloss' }); } star([x * 0.3, 6.4, 1.6], [0, 0, 14]); return;
    }
    for (const q of LR) b.bar([q * (x + 0.6), 0, 1.8], [q * (x + 0.6), 13, -0.3], 0.38, C.wood).bar([q * (x + 0.6), 0, -1.8], [q * (x + 0.6), 13, 0.3], 0.38, C.wood); b.bar([-x - 1.6, 12, 0], [x + 1.6, 12.2, 0], 0.36, C.honey);
    b.shape(skin((u, v) => [u * w - x, 12.4 - (1 - v) * (9.6 + 1.1 * Math.sin(u * 5)), 0.35 + (1 - v) * 1.6 + wave(u, v) * (1 - v)], Math.round(w), 6), [0, 0, 0], color, n).shape(skin((u, v) => [x - u * w, 12.4 - (1 - v) * (6.4 + 0.9 * Math.sin(u * 4 + 2)), -0.35 - (1 - v) * 1.4 - wave(u, v) * (1 - v)], Math.round(w), 5), [0, 0, 0], tone(color, -0.1), n);
    for (let i = 0; i < Math.round(w / 2.4); i++) { const u = (i + 0.5) / Math.round(w / 2.4); b.ball(0.78, [u * w - x, 2.7 - 1.1 * Math.sin(u * 5), 2.1 + wave(u, 0)], floats[i % 4], { seg: 6, mat: 'gloss' }); } star([-x * 0.45, 6.6, 1.9], [-8, 0, 20]); fish(b, [x * 0.35, 8.1, 1.7], [0, 0, -70], 3.6, '#f0a0a0');
    b.hull(w + 3, 0.8, 0.9, [0, 11.7, 0], 'wood'); for (const q of LR) b.hull(0.9, 12.4, 2.6, [q * (x + 0.6), 0, 0], 'wood');
  });
}

// ------------------------------------------------------------------------------------------------------------- roadside

/** Keeps the part of a polygon between two upright lines. */
function between(p: P2[], lo: number, hi: number): P2[] { for (const [x, sg] of [[lo, 1], [hi, -1]]) { const o: P2[] = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = (a[0] - x) * sg, db = (b[0] - x) * sg; if (da >= 0) o.push(a); if (da * db < 0) o.push([x, a[1] + ((b[1] - a[1]) * da) / (da - db)]); }); p = o; } return p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-4; }); }

/** Flat outline bent around a cylinder of radius R (or a belly, R by height), facing +z: what is painted on barrels, tins and posts. `n` = strips it is cut into. */
function wrap(p: P2[], R: number | ((y: number) => number), n = 4): Shape {
  const s = G.shape(), xs = p.map((q) => q[0]), lo = Math.min(...xs), w = (Math.max(...xs) - lo) / n;
  for (let i = 0; i < n; i++) {
    const v = between(p, lo + i * w, lo + (i + 1) * w).map(([x, y]) => new Vector2(x, y)), c = s.p.length / 3; if (v.length < 3) continue; if (ShapeUtils.area(v) < 0) v.reverse();
    for (const q of v) { const r = typeof R === 'number' ? R : R(q.y), a = q.x / r; G.vert(s, Math.sin(a) * r, q.y, Math.cos(a) * r, Math.sin(a), 0, Math.cos(a), q.x, q.y); } for (const t of ShapeUtils.triangulateShape(v, [])) s.i.push(...t.map((j) => j + c));
  }
  return s;
}
/** Outline scaled, turned by quarters and moved. */
const move = (p: P2[], s: number, x = 0, y = 0, quarter = 0): P2[] => p.map(([a, c]): P2 => { for (let i = 0; i < quarter; i++) [a, c] = [c, -a]; return [a * s + x, c * s + y]; });

/** The five pads of a paw, 2 across, and the side view of a fish, 2 long, looking to +x. */
const PAW: P2[][] = [[[-0.62, -0.5], [-0.3, -0.62], [0, -0.52], [0.3, -0.62], [0.62, -0.5], [0.52, -0.08], [0.2, 0.2], [-0.2, 0.2], [-0.52, -0.08]], disc(0.24, 6, 1.3, -0.76, 0.3), disc(0.26, 6, 1.35, -0.28, 0.72), disc(0.26, 6, 1.35, 0.28, 0.72), disc(0.24, 6, 1.3, 0.76, 0.3)];
const FISH: P2[] = [[1, 0], [0.8, 0.26], [0.42, 0.43], [0, 0.42], [-0.34, 0.22], [-0.56, 0.08], [-1, 0.44], [-0.86, 0], [-1, -0.44], [-0.56, -0.08], [-0.34, -0.22], [0, -0.42], [0.42, -0.43], [0.8, -0.26]];

/** Tube along points in bands of colour: tails, socks, barber poles. */
function bands(b: Brush, p: V3[], r: (k: number) => number, colors: Hex[], n: number, { sides = 7, ...o }: Look & { sides?: number } = {}): void {
  const F = G.curve(p.map((q) => ({ p: q })), { step: 0.4 }), L = F.length - 1, ring = (R: number): P2[] => Array.from({ length: sides + 1 }, (_, i): P2 => { const a = (-i / sides) * TAU; return [Math.cos(a) * R, Math.sin(a) * R]; });
  for (let i = 1; i <= L; i++) { const f = F[i], e = F[i - 1]; f.right.copy(e.right).addScaledVector(f.tan, -e.right.dot(f.tan)).normalize(); f.up.crossVectors(f.right, f.tan).normalize(); } // no twist, so the bands meet corner to corner
  for (let i = 0; i < n; i++) { const a = Math.round((i / n) * L), z = Math.round(((i + 1) / n) * L); b.shape(G.sweep([a, Math.round((a + z) / 2), z].map((j) => F[j]), (f) => ring(r(F.indexOf(f) / L)), { smooth: true, caps: i === 0 || i === n - 1 }), [0, 0, 0], colors[i % colors.length], o); }
}
/** Side view of a plank, `w` long and `h` thick, that years of sitting have bent by `sag`. Its ends stand on y = 0. */
const plank = (w: number, h: number, sag: number, n = 4): P2[] => { const x = Array.from({ length: n + 1 }, (_, i): P2 => { const t = (2 * i) / n - 1; return [(t * w) / 2, -sag * (1 - t * t)]; }); return [...x, ...x.slice().reverse().map(([a, c]): P2 => [a, c + h])]; };
/** Ball of yarn: a few strands around it are enough. `half`: what lies below cannot be seen. */
function skein(b: Brush, at: V3, r: number, c: Hex, turn = 0, half = false): void {
  b.in({ at, rot: [half ? 0 : 24, turn, half ? 0 : 14] }, () => {
    b.ball(r, [0, 0, 0], c, half ? { seg: 9, part: 0.6 } : { seg: r > 2 ? 11 : 9 }); const wind = (rot: Rot, d: number, k: number) => b.shape(skin((u, v) => { const a = half ? (u - 0.5) * 3.3 : u * TAU, y = (d + (v - 0.5) * 0.11) * r, q = Math.sqrt(r * r - y * y); return [Math.cos(a) * q * 1.025, Math.sin(a) * q * 1.025 + (half ? r * 0.05 : 0), -y]; }, half ? 7 : 10, 1), [0, 0, 0], tone(c, k), { rot });
    for (const d of [-0.42, 0, 0.42]) wind(half ? [0, 0, 90] : 0, d, -0.3); for (const d of half ? [0.72] : [-0.6, 0.6]) wind(half ? 0 : [90, 40, 0], d, 0.35);
  });
}
/** Somebody in there: two eyes in the dark, looking along +z. */
function lurker(b: Brush, at: V3, rot: Rot, s: number): void { b.in({ at, rot, scale: s }, () => { for (const q of LR) b.shape(flat(disc(0.52, 8, 0.88)), [q * 0.8, 0, 0], C.yellow, { mat: 'glow' }).shape(flat(disc(0.14, 6, 3)), [q * 0.76, 0, 0.05], C.dark); }); }
/** Board with slanting stripes, each a piece of its own; stands on y = 0, front at +z. */
function stripedBoard(b: Brush, w: number, h: number, d: number, at: V3, colors: Hex[], rot?: Rot, stripe = h * 1.05): void {
  b.in({ at, rot }, () => { const n = Math.ceil((w + h) / stripe) + 1; for (let i = 0; i < n; i++) { const x = i * stripe - w / 2 - h, p = between([[x, 0], [x + stripe, 0], [x + stripe + h, h], [x + h, h]], -w / 2, w / 2); if (p.length > 2) b.extrude(p, d, [0, 0, 0], colors[i % colors.length]); } });
}

/** Traffic cone, veteran of many parades. Variants: 3 (proud, nodding, sat on). `knock`: loose, to be sent flying. */
export function trafficCone(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; knock?: boolean } = {}): void {
  const { color = C.orange } = o, v = variant(o, at, 3);
  putLoose(k, `cone ${color} ${v}`, at, o, { radius: 2, height: 6.5, sound: 'plastic' }, (b) => {
    const H = v === 2 ? 4.5 : 7.2, bend = [0.35, 2.6, -1.1][v], axis = (t: number): V3 => [bend * t * t * t, 0.6 + H * (v === 1 ? t - t ** 4 * 0.2 : t), 0], r = (_: number, t: number) => 1.8 - 1.42 * t + (v === 2 ? 0.26 * Math.sin(t * 17) : 0);
    b.box(4.8, 0.65, 4.8, [0, 0, 0], tone(color, -0.2), { round: 0.28 }); for (const [lo, hi, c] of [[0, 0.33, color], [0.33, 0.62, C.white], [0.62, 1, color]] as [number, number, Hex][]) b.shape(body(r, axis, 12, v === 2 ? 5 : 3, [0, TAU, lo, hi]), [0, 0, 0], c);
    b.ball(0.4, [bend * 1.02, axis(1)[1], 0], color, { seg: 7 }).hull(4.8, 0.65, 4.8, [0, 0, 0], 'stone').drum(1.8, H * 0.9, [0, 0.6, 0], 'stone', 0, { r2: 0.6 });
  });
}

/** Road works barrier with winking lamps. */
export function roadBarrier(k: TrackKit, at: V3, o: PropOpts & { w?: number; color?: Hex; text?: string } = {}): void {
  const { w = 16, color = C.red, text = 'ROAD\nASLEEP' } = o;
  put(k, `barrier ${w} ${color}`, at, o, (b) => {
    for (const q of LR) { const x = q * (w / 2 - 2); for (const z of LR) b.beam([x, 0, z * 2.7], [x, 11, z * 0.15], 1, 0.5, z > 0 ? C.wood : tone(C.wood, -0.2)); b.box(0.9, 0.5, 3.4, [x, 3.1, 0], tone(C.wood, 0.15)); b.box(1.7, 0.7, 1.1, [x, 10.8, 0.1], C.iron).cyl(1.15, 1, [x, 12.4, -0.4], C.yellow, { mat: 'gloss', rot: [90, 0, 0], sides: 11 }).cyl(0.92, 1.12, [x, 12.4, -0.46], C.amber, { mat: 'blink', rot: [90, 0, 0], sides: 10 }); }
    stripedBoard(b, w, 2.7, 0.55, [0, 7.4, 0.95], [color, C.white], [-6, 0, 0]); stripedBoard(b, w, 1.6, 0.5, [0, 3.6, 1.75], [C.white, color], [-6, 0, 0.8], 2.4);
    b.box(4.4, 1.3, 2.3, [w / 2 - 2.2, 0.2, 2.6], '#e3b676', { mat: 'weave', round: 0.6, rot: [0, 12, 0] }).box(4.2, 1.2, 2.2, [-w / 2 + 2, 0.15, -2.5], '#d9a463', { mat: 'weave', round: 0.55, rot: [0, -8, 0] });
    b.hull(w, 7.6, 1.5, [0, 3.4, 0.7]).hull(w - 3, 3.5, 3.4, [0, 0, 0]);
  }, (s) => { if (text) say(k, s, { at: [0.3, 8.75, 1.34], rot: [-6, 0, -4], size: [6.6, 3.5], text, bg: C.yellow, fg: C.dark, border: C.dark, shape: 'round' }); });
}

/** Fire hydrant with strong opinions about dogs. */
export function fireHydrant(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const { color = C.red } = o;
  put(k, `hydrant ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, cap = C.yellow; b.cyl(2.35, 0.7, [0, 0, 0], tone(color, -0.25), { ...g, sides: 12 }); for (let i = 0; i < 6; i++) { const a = (i + 0.5) * (TAU / 6); b.cyl(0.32, 0.35, [Math.sin(a) * 1.98, 0.7, Math.cos(a) * 1.98], C.brass, { ...g, sides: 6, sunk: true }); }
    b.lathe([[1.75, 0.7], [1.5, 1.3], [1.5, 5.2]], [0, 0, 0], color, { ...g, sides: 12 }).cyl(2.05, 0.65, [0, 5.2, 0], tone(color, -0.12), { ...g, sides: 12 }).lathe([[1.8, 5.85], [1.65, 6.7], [1.1, 7.5], [0.55, 7.8]], [0, 0, 0], color, { ...g, sides: 12 }).cyl(0.62, 1, [0, 7.7, 0], cap, { ...g, sides: 5 });
    for (const q of LR) b.cyl(0.95, 1.4, [q * 1.3, 3.9, 0], color, { ...g, rot: [0, 0, -q * 90], sides: 9 }).cyl(1.2, 0.55, [q * 2.6, 3.9, 0], cap, { ...g, rot: [0, 0, -q * 90], sides: 9 }).cyl(0.42, 0.5, [q * 3.1, 3.9, 0], cap, { ...g, rot: [0, 0, -q * 90], sides: 5 }).tube([[q * 2.8, 2.8, 0.3], [q * 2.3, 1.9, 1], [q * 1.2, 2.3, 1.3]], 0.13, C.steel, { mat: 'metal', sides: 4, step: 0.6 });
    b.cyl(1.3, 1.1, [0, 3.7, 1.2], color, { ...g, rot: [90, 0, 0], sides: 11 }).cyl(1.6, 0.6, [0, 3.7, 2.2], C.cream, { ...g, rot: [90, 0, 0], sides: 12 }).shape(flat(smoothOutline([[-3.4, 2], [-1, 3.4], [1.8, 2.7], [3.7, 3.2], [4.4, 1.2], [2.6, 0.4], [0, 0.8], [-2.6, 0.3]], 1.1)), [0, 0.06, 0.6], '#a9dcea', { mat: 'gloss', rot: [-90, 0, 0] });
    b.drum(1.9, 7.4, [0, 0, 0]).hull(5.8, 1.9, 1.9, [0, 3, 0], 'metal');
  }, (s) => say(k, s, { at: [0, 3.7, 2.83], size: [2.5, 2.2], text: 'NO\nDOGS', fg: C.red }));
}

/** Pillar box with ears; it is usually halfway through a letter. */
export function postBox(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const { color = C.red } = o;
  put(k, `post ${color}`, at, o, (b) => {
    const g: Look & { sides?: number } = { mat: 'gloss', sides: 14 }; b.cyl(3.25, 1.4, [0, 0, 0], C.dark, g).lathe([[2.95, 1.4], [2.85, 1.7], [2.85, 10.4]], [0, 0, 0], color, g).lathe([[2.85, 10.3], [3.4, 10.6], [3.5, 11.2], [3.25, 11.6], [2.3, 12.3], [0.9, 12.7], [0, 12.8]], [0, 0, 0], tone(color, -0.06), g);
    for (const q of LR) b.extrude([[-1.35, 0], [1.35, 0], [q * 0.75, 3]], 0.8, [q * 1.8, 11.4, 1], tone(color, -0.06), { mat: 'gloss', rot: [0, q * 18, 0] }).extrude([[-0.75, 0], [0.75, 0], [q * 0.42, 1.8]], 0.2, [q * 1.93, 11.7, 1.42], C.pink, { rot: [0, q * 18, 0] });
    b.shape(G.lathe([[2.94, 2.6], [2.94, 7.9]], { sides: 5, arc: 76 }), [0, 0, 0], tone(color, 0.1), { mat: 'gloss', rot: -38 }).box(4.4, 0.5, 1, [0, 9.55, 2.5], tone(color, 0.12), { mat: 'gloss' }).box(3.6, 0.75, 0.5, [0, 8.75, 2.55], C.dark).cyl(0.34, 0.3, [1.35, 5, 2.6], C.brass, { mat: 'metal', rot: [90, 26, 0], sides: 8 });
    b.shape(skin((u, v) => [(u - 0.5) * 2.5, 9.1 - (1 - v) ** 1.6 * 1.7, 4.5 - v * 1.8 - (1 - v) * 0.15], 1, 4), [0, 0, 0], C.white).shape(skin((u, v) => [(0.5 - u) * 2.5, 9.1 - (1 - v) ** 1.6 * 1.7, 4.48 - v * 1.8 - (1 - v) * 0.15], 1, 4), [0, 0, 0], tone(C.white, -0.15)).cyl(0.42, 0.12, [0.1, 8.05, 4.1], C.rose, { rot: [50, 0, 0], sides: 7 });
    for (const q of LR) for (const y of LR) b.bar([q * 2.45, 9.1 + y * 0.25, 1.9], [q * 5, 9.2 + y * 0.85, 2.5], 0.1, C.cream, { sides: 4 });
    b.drum(3, 12.2, [0, 0, 0]);
  }, (s) => { say(k, s, { at: [0, 6.4, 2.98], size: [2.8, 1.9], text: 'NEXT COLLECTION\nAFTER NAP', font: 'serif', bg: C.cream, fg: C.dark }); say(k, s, { at: [0, 3.9, 2.98], size: [1.9, 1.9], icon: 'paw', fg: C.brass }); });
}

/** Telephone booth that grew toward the top: ears, somebody left in a hurry, the receiver still swings in the door. */
export function phoneBooth(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; text?: string } = {}): void {
  const { color = C.red, text = 'TELEPAW' } = o, lo = 3.6, hi = 4.7, W = (y: number) => lo + ((hi - lo) * y) / 18.6; // half its width, by height
  put(k, `booth ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, light = tone(color, 0.14); b.box(9.4, 1, 9.4, [0, 0, 0], tone(color, -0.35), g).shape(loft([[19.6, 5, 5, -5, 0.9], [22.4, 5.3, 5.3, -5.3, 0.9], [22.4, 5.7, 5.7, -5.7, 0.9], [23.1, 5.7, 5.7, -5.7, 0.9], [23.1, 5, 5, -5, 1.2], [24.5, 4.2, 4.2, -4.2, 1.8], [25.5, 2.4, 2.4, -2.4, 1.5]], [1, 2, 3, 4], 2), [0, 0, 0], color, g);
    for (const x of LR) for (const z of LR) b.beam([x * lo, 0.8, z * lo], [x * hi, 19.8, z * hi], 1.3, 1.3, color, g);
    const pane = () => { const F = (y0: number, y1: number, q = 0): V3[] => [[-W(y0) + q, y0, 0], [W(y0) - q, y0, 0], [W(y1) - q, y1, 0], [-W(y1) + q, y1, 0]], kick = G.shape(), glass = G.shape(); G.quad(kick, ...(F(0, 4.2) as [V3, V3, V3, V3])); G.quad(glass, ...(F(4.2, 18.6) as [V3, V3, V3, V3])); b.shape(kick, [0, 0, 0.25], light, { mat: 'cloth' }).shape(glass, [0, 0, 0], 1, { mat: 'glass' }).box(0.35, 14.4, 0.35, [0, 4.2, 0.05], light); for (const y of [4.1, 8.9, 13.7]) b.box(W(y) * 2 - 0.9, 0.45, 0.45, [0, y, 0.05], light); };
    const tilt = (-Math.atan((hi - lo) / 18.6) * 180) / Math.PI; for (const y of [90, -90, 180]) b.in({ rot: y }, () => b.in({ at: [0, 1, lo + 0.25], rot: [-tilt, 0, 0] }, pane));
    b.in({ at: [-lo, 1, lo + 0.4], rot: -22 }, () => b.in({ at: [lo, 0, 0], rot: [-tilt, 0, 0] }, () => { pane(); for (const q of LR) b.beam([q * (lo - 0.4), 0, 0], [q * (hi - 0.4), 18.6, 0], 0.7, 0.7, color, g); b.box(hi * 2 - 0.8, 0.7, 0.7, [0, 18.1, 0], color, g).tube([[3, 8, 0.2], [3, 8.2, 1.1], [3, 10.6, 1.1], [3, 10.8, 0.2]], 0.26, C.brass, { mat: 'metal', sides: 5, step: 1.2 }); }));
    for (const q of LR) b.extrude([[-1.9, 0], [1.9, 0], [q * 1.2, 4.6]], 1.2, [q * 3.2, 22.9, 3.6], color, { ...g, rot: [-6, 0, 0] }).extrude([[-1.05, 0], [1.05, 0], [q * 0.7, 2.7]], 0.3, [q * 3.2, 23.4, 4.2], C.pink, { rot: [-6, 0, 0] });
    b.box(4.2, 6, 1.6, [0, 9.2, -3.2], C.dark, g).cyl(1.45, 0.35, [0, 12.6, -2.4], C.cream, { rot: [90, 0, 0], sides: 10 }).cyl(0.6, 0.42, [0, 12.6, -2.4], C.red, { rot: [90, 0, 0], sides: 7 });
    b.tube([[-1.8, 11, -2.4], [-2.2, 7, -0.6], [-1.4, 5.4, 2], [0.4, 7.4, 3.8], [1.2, 6.8, 5], [1.3, 5.4, 5.3]], 0.17, C.dark, { sides: 4, step: 1.6 }).in({ at: [1.3, 1.9, 5.4], rot: [0, 20, 9] }, () => b.box(0.75, 3.2, 0.7, [0, 0.1, 0], C.dark, g).box(1.1, 1, 1.6, [0, -0.3, 0.35], C.dark, g).box(1.1, 1, 1.6, [0, 2.7, 0.35], C.dark, g));
    for (const y of [0, 90, 180, 270]) b.in({ rot: y }, () => b.box(8.4, 2.1, 0.2, [0, 19.95, 5.12], '#fff0c4', { mat: 'glow' }));
    b.hull(9.8, 23, 11, [0, 0, 0.6], 'metal').drum(6.6, 1.8, [0, 23, 0], 'metal', 45, { sides: 4, r2: 4.2 });
  }, (s) => { for (const y of [0, 90, 180, 270]) k.group({ rot: y }, () => { say(k, s, { at: [0, 21, 5.25], size: [8, 1.9], text, fg: C.dark }); }); });
}

/** Twin parking meter: two dials for eyes, a slot for a mouth. It is hungry, and one eye has already run out. */
export function parkingMeter(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; text?: string } = {}): void {
  const { color = C.teal, text = 'FEED ME' } = o;
  put(k, `meter ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.lathe([[1.7, 0], [1.7, 0.5], [0.9, 1.1], [0.62, 2]], [0, 0, 0], C.iron, { ...g, sides: 9 }).tube([[0, 1.6, 0], [0.12, 4.5, 0], [-0.1, 8.6, 0]], 0.6, C.iron, { ...g, sides: 7, step: 4 }).cyl(1.15, 0.8, [-0.1, 8.1, 0], C.brass, { ...g, sides: 9 });
    b.in({ at: [-0.1, 8.7, 0], rot: [0, 0, 4] }, () => {
      b.extrude([[-1.6, 0], [1.6, 0], [2.6, 0.9], [2.95, 2.3], [2.75, 3.6], [2.95, 6], [1.6, 4.9], [0, 5.1], [-1.6, 4.9], [-2.95, 6], [-2.75, 3.6], [-2.95, 2.3], [-2.6, 0.9]], 2.3, [0, 0, 0], color, g);
      for (const q of LR) b.cyl(1.2, 0.3, [q * 1.3, 3.1, 1.1], C.brass, { ...g, rot: [90, 0, 0], sides: 12, sunk: true }).cyl(0.95, 0.36, [q * 1.3, 3.1, 1.1], C.cream, { rot: [90, 0, 0], sides: 10, sunk: true }).box(q > 0 ? 0.26 : 1.5, q > 0 ? 1.4 : 0.26, 0.14, [q * 1.3, q > 0 ? 2.4 : 2.95, 1.5], q > 0 ? C.dark : C.red).extrude([[-0.55, 0], [0.55, 0], [q * 0.45, 1.05]], 0.3, [q * 2.1, 4.35, 1.1], C.pink);
      b.shape(flat([[-0.32, 0.25], [0, -0.2], [0.32, 0.25]]), [0, 2.05, 1.18], C.pink).box(2.1, 0.5, 0.2, [0, 0.95, 1.1], C.dark).cyl(0.72, 0.2, [0.35, 1.15, 1.42], C.brass, { mat: 'metal', sides: 9, rot: [0, 0, 90] }); for (const q of LR) for (const y of [0, 1]) b.bar([q * 1.5, 1.7 - y * 0.45, 1.15], [q * 4.1, 2 - y * 1.1, 1.7], 0.09, C.cream, { sides: 3 });
    });
    b.box(4, 1.6, 0.2, [0, 5.2, 0.7], C.cream, { rot: [0, 0, -5] }).box(4, 1.6, 0.2, [0, 5.2, -0.7], C.cream, { rot: [0, 0, -5] }).drum(0.8, 9, [0, 0, 0]).hull(5.2, 5, 2.3, [0, 8.8, 0], 'metal');
  }, (s) => { for (const q of LR) say(k, s, { at: [0.07, 6, q * 0.82], rot: [0, q > 0 ? 0 : 180, q * -5], size: [3.7, 1.3], text, fg: C.dark }); });
}

/** Cast-iron cover with a sleeping cat on it, flat on the road; `open` shows who lives there. */
export function manhole(k: TrackKit, at: V3, o: PropOpts & { open?: boolean; color?: Hex } = {}): void {
  const { open = false, color = '#5d74a8' } = o;
  put(k, `manhole ${open} ${color}`, at, o, (b) => {
    const up: Look = { rot: [-90, 0, 0] }, lid = () => {
      b.cyl(3.4, 0.3, [0, 0.05, 0], color, { mat: 'metal', sides: 16, sunk: !open }); for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; b.shape(flat([[-0.5, -0.3], [0.5, -0.3], [0.4, 0.3], [-0.4, 0.3]]), [Math.sin(a) * 2.85, 0.4, Math.cos(a) * 2.85], tone(color, 0.4), { rot: [-90, (a * 180) / Math.PI, 0] }); }
      b.extrude([[-1.95, 2.1], [-1.9, 0.3], [-1.35, -1], [0, -1.6], [1.35, -1], [1.9, 0.3], [1.95, 2.1], [0.85, 1.35], [-0.85, 1.35]], 0.2, [0, 0.4, 0.15], C.brass, { ...up, mat: 'metal' }).shape(flat([[-0.3, 0.2], [0, -0.15], [0.3, 0.2]]), [0, 0.54, 0.75], C.dark, up);
      for (const q of LR) { b.shape(flat([[-0.5, 0.05], [0, -0.28], [0.5, 0.05], [0.5, 0.25], [0, -0.05], [-0.5, 0.25]]), [q * 0.85, 0.54, 0.15], C.dark, up); for (const y of [0, 1]) b.shape(flat([[0, -0.06], [1.5, -0.06], [1.5, 0.08], [0, 0.08]]), [q * 0.75, 0.54, 0.95 + y * 0.35], tone(color, 0.65), { rot: [-90, 0, q > 0 ? -6 - y * 12 : 186 + y * 12] }); }
    };
    b.torus(3.75, 0.36, [0, 0.1, 0], tone(color, -0.4), { mat: 'metal', seg: 16, sides: 4 }); if (!open) { lid(); return; }
    b.cyl(3.5, 0.08, [0, 0.02, 0], '#241642', { mat: 'glow', sides: 16, sunk: true }); /* self-lit, or shallow light would turn the hole grey */ b.ball(2.1, [0, 0.05, -0.6], '#4b3080', { seg: 10, part: 0.5, scale: [1.05, 0.66, 0.85] }).shape(flat([[-0.24, 0.14], [0, -0.14], [0.24, 0.14]]), [0, 0.5, 1.12], C.pink, { rot: [-24, 0, 0] }); // who is asking?
    for (const q of LR) { b.cyl(0.72, 1.35, [q * 1.25, 0.8, -0.7], '#4b3080', { r2: 0.04, sides: 4, sunk: true, rot: [0, 45, -q * 20] }).in({ at: [q * 0.92, 0.72, 0.86], rot: [-34, q * 22, 0] }, () => b.shape(flat(disc(0.62, 9, 0.88)), [0, 0, 0.04], C.yellow, { mat: 'glow' }).shape(flat(disc(0.16, 6, 2.9)), [0, 0, 0.09], C.dark)).ball(0.85, [q * 1.2, 0.35, 3.3], '#6a4a86', { seg: 7, squash: 0.65, scale: [0.9, 1, 1.25] }); for (const t of [-0.3, 0.3]) b.box(0.1, 0.12, 0.55, [q * 1.2 + t, 0.62, 4], C.dark, { rot: [28, 0, 0] }); }
    b.in({ at: [5, 0.75, -1.8], rot: [4, 24, -9] }, lid);
  });
}

/** Drinks machine with ears and a mouth: tins behind glass, one of them already on its tongue. */
export function vendingMachine(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; text?: string; light?: boolean } = {}): void {
  const { color = C.red, text = 'TUNA COLA' } = o;
  put(k, `vending ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, light = tone(color, 0.16), deep = tone(color, -0.32); b.box(9.2, 0.8, 6.4, [0, 0, 0], C.dark).box(10, 18.5, 5.6, [0, 0.6, -1], color, { ...g, round: 0.7 });
    b.box(1.1, 18.2, 2.4, [-4.35, 0.7, 2.4], light, { ...g, round: 0.4 }).box(3, 18.2, 2.4, [3.4, 0.7, 2.4], light, { ...g, round: 0.4 }).box(6, 4, 2.2, [-0.95, 14.9, 2.4], light, g).box(6, 1.5, 2.2, [-0.95, 4.6, 2.4], light, g).box(6, 1.2, 2.2, [-0.95, 0.7, 2.4], light, g); // frame around the window and the mouth
    b.box(6, 8.9, 0.2, [-0.95, 6.05, 1.85], '#fff0c0', { mat: 'glow' }).shape(flat([[-4, 6], [2.1, 6], [2.1, 15], [-4, 15]]), [0, 0, 3.4], 1, { mat: 'glass' }); const cans: Hex[] = [C.red, C.sky, C.yellow, C.teal, C.rose, C.blue, C.orange];
    for (let i = 0; i < 3; i++) { b.box(6, 0.3, 1.5, [-0.95, 6 + i * 3, 2.5], C.cream); for (let j = 0; j < 4; j++) if (i * 4 + j !== 6) b.lathe([[0.66, 0], [0.66, 1.9], [0.45, 2.2], [0, 2.2]], [-3.2 + j * 1.5, 6.3 + i * 3, 2.5], cans[(i * 3 + j) % 7], { ...g, sides: 4, arc: 200, rot: -100 }); }
    b.box(6, 2.8, 0.2, [-0.95, 1.85, 1.9], '#4a1f3d').box(3.6, 0.45, 2.6, [-0.95, 1.85, 3.2], C.pink, { rot: [9, 0, 0], round: 0.2 }).cyl(0.72, 2, [-1.9, 2.75, 3.7], C.sky, { ...g, rot: [0, 0, -86], sides: 9 }); for (const q of LR) b.shape(flat([[-0.55, 0], [0, -1.25], [0.55, 0]]), [-0.95 + q * 1.9, 4.65, 3.3], C.white, { mat: 'cloth' });
    for (const q of LR) b.extrude([[-1.7, 0], [1.7, 0], [q * 1, 4.2]], 1.1, [q * 3.1, 18.6, 2.3], color, g).extrude([[-0.95, 0], [0.95, 0], [q * 0.6, 2.5]], 0.3, [q * 3.1, 19, 2.8], C.pink);
    b.box(2.1, 1.5, 0.2, [3.4, 14.6, 3.6], C.dark); for (let i = 0; i < 3; i++) b.box(1.9, 0.95, 0.4, [3.4, 9.2 + i * 1.5, 3.55], [C.yellow, C.mint, C.pink][i], { mat: 'glow' }); b.box(1.7, 1.8, 0.2, [3.4, 6.2, 3.58], C.brass, { mat: 'metal' }).box(0.32, 1.1, 0.2, [3.4, 6.55, 3.7], C.dark);
    for (let i = 0; i < 4; i++) b.box(6.4, 0.6, 0.3, [0, 2.4 + i * 1.2, -3.85], deep, { rot: [-24, 0, 0] }); b.tube([[3.2, 2, -3.8], [3.4, 0.6, -4.6], [2.4, 0.2, -5.6], [0.6, 0.2, -5.2], [-1, 0.2, -6]], 0.22, C.dark, { sides: 4, step: 1.8 }).hull(10, 19.1, 7.4, [0, 0, -0.1], 'metal');
  }, (s) => { say(k, s, { at: [-0.95, 16.9, 3.56], size: [5.8, 3.2], text, bg: '#fff3cd', fg: tone(color, -0.1), glow: 0.35, shape: 'round' }); say(k, s, { at: [3.4, 15.35, 3.74], size: [2, 1.1], text: '2 FISH', font: 'pixel', fg: '#9dffb0', glow: 0.8 }); for (const q of LR) say(k, s, { at: [q * 5.03, 10.5, -1], rot: q * 90, size: [5, 5], icon: 'fish', fg: C.cream }); if (o.light) k.light([0, 10, 7], '#ffe9b0', { radius: 26 * s, intensity: 0.9 }); });
}

const HEADLINES = ['HUMAN BUYS\nWRONG TUNA', 'BOX FOUND,\nSAT IN', 'RED DOT\nSTILL FREE', 'NAP ENDS\nEARLY: 4 HELD'];
/** Bundle of papers with today's front page over the edge, and a hat somebody folded out of yesterday's. */
export function newspapers(k: TrackKit, at: V3, o: PropOpts & { n?: number; headline?: string } = {}): void {
  const { n = 7 } = o, v = variant(o, at, 4), H = n * 0.62, low = Math.max(0.3, H - 3.3);
  put(k, `papers ${n} ${v}`, at, o, (b) => {
    const r = new Rng(`news${v}`), page = '#fbeed2'; for (let i = 0; i < n; i++) { const top = i > n - 3; b.box(6.4, 0.6, 4.6, [top ? 0 : r.range(-0.4, 0.4), i * 0.62, top ? 0 : r.range(-0.25, 0.25)], tone(page, r.range(-0.2, 0.05)), { rot: top ? 0 : r.range(-7, 7) }); }
    const P: P2[] = [[low, 3.05], [low + 0.45, 2.75], [H - 0.35, 2.65], [H + 0.06, 2.3], [H + 0.08, 0], [H + 0.04, -2.35]]; b.box(6.9, 0.55, 5, [0, H * 0.32, 0], C.red).shape(skin((u, t) => { const [y, z] = [0, 1].map((c) => { const q = t * 5, i = Math.min(4, Math.floor(q)); return P[i][c] + (P[i + 1][c] - P[i][c]) * (q - i); }); return [(u - 0.5) * 6 + 0.1, y, z]; }, 1, 5), [0, 0, 0], C.white, { mat: 'cloth' });
    b.in({ at: [[0.6, -0.8, 0.9, -0.5][v], H + 0.1, -0.5], rot: [0, [-24, 30, 14, -38][v], [5, -7, 6, -5][v]] }, () => { for (const q of LR) b.in({ rot: q > 0 ? 0 : 180 }, () => { b.shape(skin((u, t) => [(u - 0.5) * 4.4 * (1 - t), 0.3 + t * 2.7, (1 - t) * 0.9 * Math.sin(u * Math.PI)], 4, 1), [0, 0, 0], tone(page, -0.1), { mat: 'cloth' }).shape(skin((u, t) => { const x = (u - 0.5) * 2; return [x * (2 + t * 1.6), t * (1 + x * x * 0.75), (1 - x * x) * (0.7 + t * 0.75) + 0.06]; }, 6, 1), [0, 0, 0], page, { mat: 'cloth' }); for (const h of [0.35, 0.65]) b.shape(skin((u, t) => { const x = (u - 0.5) * 1.5, e = h + (t - 0.5) * 0.12; return [x * (2 + e * 1.6), e * (1 + x * x * 0.75), (1 - x * x) * (0.7 + e * 0.75) + 0.1]; }, 4, 1), [0, 0, 0], C.dark, { mat: 'cloth' }); }); });
    b.hull(6.4, H, 4.8, [0, 0, 0], 'paper');
  }, (s) => { const h = H - low - 1.3; say(k, s, { at: [0.1, H - 0.62, 2.74], rot: [-2, 0, 0], size: [5.4, 0.85], text: 'THE DAILY MEWS', font: 'serif', fg: C.dark }); say(k, s, { at: [0.1, low + 0.3 + h / 2, 2.8], rot: [-2, 0, 0], size: [5.6, h], text: o.headline ?? HEADLINES[v], fg: C.dark }); });
}

/** Well-travelled suitcase standing up, or a stack of `n` lying down. Variants: 4 colours. */
export function suitcase(k: TrackKit, at: V3, o: PropOpts & { n?: number; color?: Hex } = {}): void {
  const { n = 1 } = o, v = variant(o, at, 4), paints: Hex[] = [C.teal, C.rose, C.amber, C.plum], tall = [2.9, 2.6, 2.3, 2];
  const one = (b: Brush, w: number, h: number, d: number, c: Hex) => {
    b.box(w, h, d, [0, 0, 0], c, { round: 0.5, mat: 'gloss' }).box(w + 0.1, h + 0.1, 0.28, [0, -0.05, 0], C.brass, { mat: 'metal' }); for (const x of [-w * 0.3, w * 0.3]) b.box(0.85, h + 0.24, d + 0.24, [x, -0.12, 0], C.bark).box(1.1, 0.7, 0.2, [x, h * 0.55, d / 2 + 0.12], C.brass, { mat: 'metal' });
    b.tube([[-1.3, h, 0], [-1.1, h + 0.85, 0], [1.1, h + 0.85, 0], [1.3, h, 0]], 0.27, C.bark, { sides: 5, step: 0.8 });
  };
  put(k, `case ${n} ${v} ${o.color}`, at, o, (b) => {
    if (n === 1) { one(b, 9, 6.6, 2.9, o.color ?? paints[v]); b.box(1.1, 1.9, 0.12, [1.9, 4.6, 1.75], C.cream, { rot: [0, 0, 14] }).hull(9, 6.6, 2.9, [0, 0, 0], 'wood'); return; }
    let y = 0; for (let i = 0; i < n; i++) { const w = 9 - (i % 4) * 0.7, h = 6.6 - (i % 4) * 0.4, d = tall[i % 4]; b.in({ at: [0, y + d / 2, 0], rot: [0, [0, 7, -9, 4][(i + v) % 4], 0] }, () => b.in({ rot: [90, 0, 0], at: [0, 0, -h / 2] }, () => one(b, w, h, d, paints[(v + i) % 4]))); b.hull(w, d, h, [0, y, 0], 'wood', [0, 7, -9, 4][(i + v) % 4]); y += d; }
  }, n > 1 ? undefined : (s) => { const z = 1.49; say(k, s, { at: [-0.4, 4.2, z], rot: [0, 0, 12], size: [2.2, 2.2], icon: 'fish', bg: C.cream, fg: C.blue, shape: 'circle' }); say(k, s, { at: [0.5, 1.9, z], rot: [0, 0, -8], size: [2.9, 1.3], text: 'PURRIS', font: 'brush', bg: C.yellow, fg: C.red }); say(k, s, { at: [-3.85, 1.7, z], rot: [0, 0, 20], size: [1.3, 1.3], icon: 'heart', fg: C.white }); say(k, s, { at: [3.85, 4.7, z], rot: [0, 0, -14], size: [1.4, 1.4], icon: 'paw', fg: C.white }); });
}

/** Painted stack of tyres. `bouncy` makes the top a trampoline (lifts 5), `flowers` a planter. */
export function tyreStack(k: TrackKit, at: V3, o: PropOpts & { n?: number; colors?: Hex[]; bouncy?: boolean; flowers?: boolean } = {}): void {
  const { n = 4, colors = [C.red, C.white], bouncy = false, flowers = false } = o, v = variant(o, at, 3);
  put(k, `tyres ${n} ${colors} ${bouncy} ${flowers} ${v}`, at, o, (b) => {
    const r = new Rng(`tyre${v}`), rub = '#4a3a68'; for (let i = 0; i < n; i++) b.in({ at: [r.range(-0.3, 0.3), i * 1.95, r.range(-0.3, 0.3)], rot: [r.range(-1.5, 1.5), r.range(0, 60), 0] }, () => { b.lathe([...(i ? [] : [[2.5, 0]] as P2[]), [2.95, 0], [3.3, 0.4]], [0, 0, 0], rub, { sides: 14 }).lathe([[3.3, 0.4], [3.42, 1], [3.3, 1.6]], [0, 0, 0], colors[i % colors.length], { sides: 14 }).lathe([[3.3, 1.6], [2.9, 2], [2, 2], ...(i === n - 1 ? [[1.55, 1.7], [1.55, 0.4]] as P2[] : [])], [0, 0, 0], tone(rub, 0.1), { sides: 14 }); });
    const top = n * 1.95; if (flowers) { b.cyl(1.7, 0.5, [0, top - 0.6, 0], C.bark, { sides: 10 }); posy(b, [0, top - 0.1, 0], 1.2, 1.2, 6, [[C.pink, C.yellow, C.white], [C.white, C.red, C.amber], [C.sky, C.white, C.plum]][v]); } else b.cyl(1.7, 0.1, [0, top - 1.2, 0], '#2b1c4a', { sides: 10 });
    b.drum(3.3, top + 0.05, [0, 0, 0], bouncy ? { type: 'bounce', power: 24, foot: 'carpet' } : 'carpet', 0, { sides: 10 });
  });
}
/** A flower of the simplest kind: stalk, leaf, petals around an eye. `h` = height of its head. */
function bloom(b: Brush, at: V3, h: number, c: Hex, yaw = 0, r = 1): void {
  b.in({ at, rot: (yaw * 180) / Math.PI }, () => { b.bar([0, 0, 0], [0, h, 0.25 * h], 0.09, C.green, { sides: 3, open: true }).shape(petals(r), [0, h, 0.25 * h + 0.05], c, { mat: 'cloth', rot: [-40, 0, 0] }).shape(flat(disc(0.32, 6)), [0, h + 0.07, 0.25 * h + 0.13], C.amber, { rot: [-40, 0, 0] }); });
}

/** A ring of flowers that look outward, short and long in turn, around one tall flower: so no head cuts through another. */
function posy(b: Brush, [x, y, z]: V3, rx: number, rz: number, n: number, colors: Hex[]): void {
  for (let i = 0; i < n; i++) { const a = ((i + 0.25) / n) * TAU, s = Math.sin(a) * rx, c = Math.cos(a) * rz; bloom(b, [x + s, y, z + c], 1.25 + (i % 2) * 0.75, colors[i % colors.length], Math.atan2(s, c), 0.9); }
  bloom(b, [x, y, z], 3.3, colors[0], 0.5, 1.15);
}
/** Flower head with five round petals, seen from +z; `few` = pointed ones, for things that are far away. */
const petals = (r: number, few = false): Shape => few ? flat(Array.from({ length: 10 }, (_, i): P2 => { const a = (i / 10) * TAU, q = i & 1 ? r * 0.55 : r; return [Math.sin(a) * q, Math.cos(a) * q]; })) : flat(Array.from({ length: 15 }, (_, i): P2 => { const a = ((Math.floor(i / 3) + [0, 0.3, 0.7][i % 3]) / 5) * TAU, q = i % 3 ? r : r * 0.52; return [Math.sin(a) * q, Math.cos(a) * q]; }));

/** Tool box: open and overflowing. It says it is for work. */
export function toolBox(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; text?: string } = {}): void {
  const { color = C.red, text = 'MY TOYS' } = o;
  put(k, `tools ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, st: Look = { mat: 'metal' }; b.box(8, 3, 4, [0, 0, 0], color, { ...g, round: 0.3 }).box(8.2, 0.4, 4.2, [0, 2.7, 0], tone(color, 0.16), g).box(7.4, 0.1, 3.4, [0, 3.1, 0], C.dark); for (const q of LR) b.beam([q * 3.8, 2.4, 0], [q * 3.3, 6.2, 0], 1, 0.4, tone(color, -0.12), g); b.bar([-3.7, 6.1, 0], [3.7, 6.1, 0], 0.36, C.honey, { sides: 7 });
    b.bar([-2.4, 2.8, 1], [-2.9, 6.6, 1.3], 0.34, C.wood).box(2.6, 0.95, 0.95, [-2.95, 6.3, 1.3], C.steel, { ...st, rot: [0, 0, 8] }).box(0.6, 1.15, 1.15, [-1.75, 6.35, 1.3], C.iron, { rot: [0, 0, 8] });
    b.extrude([[-0.35, 0], [0.35, 0], [0.35, 3.4], [0.95, 4.1], [0.95, 5], [0.4, 5.3], [0.4, 4.5], [-0.4, 4.5], [-0.4, 5.3], [-0.95, 5], [-0.95, 4.1], [-0.35, 3.4]], 0.3, [0.2, 2.4, 1.1], C.steel, { ...st, rot: [6, 0, -14] }).bar([1.9, 2.6, -0.8], [2.2, 4.6, -1], 0.16, C.steel, st).bar([2.2, 4.5, -1], [2.5, 6.6, -1.2], 0.42, C.yellow, { sides: 7, mat: 'gloss' });
    b.extrude([[0, 0], [5.6, 0], [5.6, 0.7], [0.3, 2]], 0.14, [-0.4, 3, -1.2], C.steel, { ...st, rot: [0, 0, 24] }).ball(1, [2.6, 3.5, 0.9], C.pink, { seg: 8 }).torus(1, 0.1, [2.6, 3.5, 0.9], C.white, { rot: [50, 20, 0], seg: 9, sides: 4 }).hull(8, 3.1, 4, [0, 0, 0], 'metal');
    for (const q of LR) b.box(1, 1, 0.25, [q * 2.9, 1.7, 2.05], C.brass, st);
  }, (s) => say(k, s, { at: [0, 1.5, 2.04], size: [4.2, 1.7], text, font: 'hand', fg: C.cream }));
}

/** Tin of paint with a brush across; `spilled` lies in a puddle that a cat has already discovered. */
export function paintBucket(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; spilled?: boolean; knock?: boolean } = {}): void {
  const { color = [C.teal, C.pink, C.yellow, C.violet][variant(o, at, 4)], spilled = false } = o, drip = (a: number, w: number, l: number) => skin((u, v) => { const h = l * 3.1, y = v ** 1.8 * h, e = w * 1.6, q = y < e ? Math.sqrt(1 - ((e - y) / e) ** 2) : 1, x = a + (u * 2 - 1) * w * (0.12 + 0.88 * q), R = 1.63 + 0.12 * (1 - (u * 2 - 1) ** 2) + 0.1 * (1 - (1 - v) * l); return [Math.sin(x) * R, 3.12 - h + y, Math.cos(x) * R]; }, 2, 6), can = (b: Brush) => {
    const g: Look & { sides?: number } = { mat: 'gloss', sides: 12 }, r = (_: number, t: number) => 1.5 + 0.12 * t, ax = (t: number): V3 => [0, t * 3.1, 0]; b.cyl(1.5, 3.1, [0, 0, 0], C.steel, { ...g, mat: 'metal', r2: 1.62, open: true }).cyl(1.45, 0.1, [0, 0.02, 0], tone(C.steel, -0.3), g).shape(body(r, ax, 12, 1, [0, TAU, 0.16, 0.62], 0.05), [0, 0, 0], C.cream).torus(1.62, 0.13, [0, 3.1, 0], tone(C.steel, 0.3), { mat: 'metal', seg: 14, sides: 4 }).cyl(1.5, 0.1, [0, 2.75, 0], color, g);
    for (const [a, w, l] of [[0.2, 0.24, 0.52], [0.62, 0.16, 0.8], [-0.35, 0.18, 0.3], [2.4, 0.3, 0.4], [3.5, 0.2, 0.7], [-1.6, 0.22, 0.55]]) b.shape(drip(a, w, l), [0, 0, 0], color, { mat: 'gloss' });
    b.tube([[-1.7, 2.6, 0], [-1.5, 1.6, 1.5], [0, 1, 2.1], [1.5, 1.6, 1.5], [1.7, 2.6, 0]], 0.09, C.iron, { sides: 4, step: 0.8 });
  };
  if (spilled) {
    put(k, `spill ${color}`, at, o, (b) => { b.in({ at: [-3.4, 1.6, -0.8], rot: [0, 24, -96] }, () => can(b)).shape(flat(smoothOutline([[-1.2, 1.6], [1.6, 2.6], [4.2, 2], [5.6, 0], [4, -1.8], [1.4, -1.5], [-0.4, -2.5], [-2, -0.8]], 0.9)), [0, 0.07, 0], color, { mat: 'gloss', rot: [-90, 0, 0] }).drum(1.6, 3.1, [-3.4, 1.6, -0.8], 'metal', [0, 24, -96]); }, (s) => { for (let i = 0; i < 5; i++) say(k, s, { at: [6.6 + i * 1.7, 0.07, 0.8 + Math.sin(i * 0.8) * 1.6 + (i % 2 ? 0.55 : -0.55)], rot: [-90, -72 + i * 9, 0], size: [1.5, 1.5], icon: 'paw', fg: color }); }); return;
  }
  putLoose(k, `bucket ${color}`, at, o, { radius: 1.6, height: 3.2, sound: 'metal' }, (b) => { can(b); b.in({ at: [0.2, 3.2, 0.2], rot: [0, 34, 0] }, () => { b.box(2.6, 0.3, 0.62, [0.2, 0, 0], C.wood).box(0.8, 0.42, 0.95, [-1.3, -0.04, 0], C.steel, { mat: 'metal' }).box(1.1, 0.4, 0.95, [-2.2, -0.05, 0], color, { mat: 'gloss' }); }).drum(1.6, 3.2, [0, 0, 0], 'metal'); });
}

/** Cement mixer; its drum turns unless `turn: false`. */
export function cementMixer(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; turn?: boolean } = {}): void {
  const { color = C.orange, turn = true } = o, g: Look & { sides?: number } = { mat: 'gloss', sides: 14 }, pose = { at: [0, 6.6, 0] as V3, rot: [38, 0, 0] as V3 }; const drum = (b: Brush) => {
    b.lathe([[0, -3.4], [1.8, -3.2], [3.4, -1.3]], [0, 0, 0], tone(color, -0.12), g).lathe([[3.4, -1.3], [3.7, 1]], [0, 0, 0], color, g).lathe([[3.7, 1], [2.2, 4.4], [2.5, 4.9]], [0, 0, 0], tone(color, 0.1), g).lathe([[2.4, 4.9], [2.1, 4.4], [3, 2.2]], [0, 0, 0], tone(color, -0.35), g).cyl(3, 0.1, [0, 2.6, 0], '#cbbfd8', { sides: 12 }).ball(1.3, [0.5, 2.6, 0.8], '#d8cde2', { seg: 7, squash: 0.5 }).cyl(3.95, 0.55, [0, 0.6, 0], C.yellow, { ...g, sides: 16 });
    for (let i = 0; i < 8; i++) b.box(0.6, 0.65, 0.6, [Math.sin((i * TAU) / 8) * 4, 0.55, Math.cos((i * TAU) / 8) * 4], C.yellow, { rot: i * 45 }); for (let i = 0; i < 4; i++) b.shape(body((_, t) => 3.7 - 1.5 * t, (t) => [0, 1 + 3.4 * t, 0], 2, 1, [((i * 3.5 + 0.5) | 0) * (TAU / 14), (((i * 3.5 + 0.5) | 0) + 2) * (TAU / 14), 0.16, 0.8], 0.14), [0, 0, 0], C.white, { mat: 'gloss' });
  };
  put(k, `mixer ${color} ${turn}`, at, o, (b) => {
    for (const q of LR) { b.beam([q * 4.4, 0.6, 3.6], [q * 4.4, 7, 0], 0.7, 0.7, C.blue, { mat: 'gloss' }).beam([q * 4.4, 0.6, -3.4], [q * 4.4, 7, 0], 0.7, 0.7, C.blue, { mat: 'gloss' }).cyl(0.9, 0.9, [q * 4.4 - 0.45, 6.6, 0], C.iron, { rot: [0, 0, -90], sides: 8 }).cyl(1.9, 1, [q * 5.3 - 0.5, 1.9, -3.2], C.dark, { rot: [0, 0, -90], sides: 13 }).cyl(0.9, 1.1, [q * 5.3 - 0.55, 1.9, -3.2], C.yellow, { rot: [0, 0, -90], sides: 8 }).box(1.4, 0.5, 1.4, [q * 4.4, 0, 3.6], C.iron); }
    b.box(9, 0.6, 0.6, [0, 1.6, -3.2], C.blue).box(8.6, 0.5, 0.5, [0, 1.2, 3.3], C.blue).box(2.6, 3.4, 3, [5.8, 5.2, 0], C.yellow, { round: 0.4, mat: 'gloss' }).torus(2, 0.2, [-5.6, 6.6, 0], C.red, { rot: [0, 0, 90], seg: 14, sides: 5, mat: 'gloss' }); for (const a of [0, 60, 120]) b.box(0.3, 3.8, 0.3, [-5.6, 6.6, 0], C.red, { rot: [a, 0, 0], mat: 'gloss', uvAt: [0, 0] });
    if (!turn) b.in(pose, () => drum(b)); b.ball(1.2, [1.2, 0.2, 6.4], '#cbbfd8', { seg: 7, squash: 0.5 }).ball(0.7, [2.8, 0.1, 6.9], '#cbbfd8', { seg: 6, squash: 0.5 }).drum(3.9, 8, [0, 3.6, -1.9], 'metal', [38, 0, 0], { r2: 3 }).hull(12, 3, 7.4, [0, 0, 0], 'metal');
  }, (s) => { if (turn) moving(k, s, 'mixer', pose, (t, _, q) => { q.setFromAxisAngle(Y, t * 1.5); }, drum); });
}

// ---------------------------------------------------------------------------------------------------------------- roofs

/** Small piece that flutters by itself; `at` is where it is tied on. Only for use inside `extra`. */
function flutter(k: TrackKit, key: string, at: V3, rot: Rot, build: (b: Brush) => void, scale?: number): void { k.prop(`st ${key}`, () => build(new Brush(k))); k.place(`st ${key}`, { at, rot, scale }); }
/** Strip of cloth from the origin along +z, sinking and curling as it goes. */
const streamer = (w: number, L: number, drop: number, curl: number): Shape => skin((u, v) => { const t = 1 - v; return [(u - 0.5) * w + Math.sin(t * 5 + curl) * 0.25 * t, -drop * t * t + Math.sin(t * 7 + curl) * 0.3 * t, L * t * (1 - 0.25 * t)]; }, 1, 6);

/** A bird that has seen the cats and does not care. Variants: 3 (pigeon, gull, sparrow). */
export function bird(k: TrackKit, at: V3, o: PropOpts & { kind?: 'pigeon' | 'gull' | 'sparrow' } = {}): void { const kind = o.kind ?? (['pigeon', 'gull', 'sparrow'] as const)[variant(o, at, 3)]; put(k, `bird ${kind}`, at, { solid: false, ...o }, (b) => drawBird(b, [0, 0, 0], 0, kind)); }
/** Round, and of the opinion that this place is taken. */
function drawBird(b: Brush, at: V3, yaw: number, kind: 'pigeon' | 'gull' | 'sparrow', s = 1): void {
  const [coat, wing, head, k] = ({ pigeon: ['#a9b4dc', '#6f7ec0', '#3f9c8e', 1.02], gull: [C.white, '#93addc', C.white, 1.25], sparrow: ['#e3ab69', '#9a5f3c', '#8a4f34', 0.72] } as const)[kind];
  b.in({ at, rot: yaw, scale: s * k }, () => {
    b.ball(1.08, [0, 1.6, 0], coat, { seg: 8, scale: [0.9, 0.88, 1.08], rot: [-20, 0, 0] }).ball(0.7, [0, 2.75, 0.62], head, { seg: 7 }).cyl(0.27, 0.8, [0, 2.65, 1.18], kind === 'gull' ? C.amber : C.orange, { r2: 0.02, sides: 4, rot: [100, 0, 0], sunk: true }).extrude([[-0.4, 0], [0.4, 0], [0.8, 1.7], [-0.8, 1.7]], 0.2, [0, 1.5, -0.75], wing, { rot: [-104, 0, 0] });
    for (const q of LR) b.ball(1, [q * 0.88, 1.62, -0.12], wing, { seg: 5, scale: [0.24, 0.62, 0.98], rot: [-16, q * 8, 0] }).shape(flat(disc(0.27, 7)), [q * 0.43, 2.9, 1.18], C.white, { rot: [-14, q * 38, 0] }).shape(flat(disc(0.12, 5)), [q * 0.44, 2.86, 1.23], C.dark, { rot: [-14, q * 38, 0] }).shape(flat([[-0.3, 0.02], [0.3, 0.02], [0.24, 0.3], [-0.24, 0.3]]), [q * 0.45, 2.93, 1.21], tone(head, -0.2), { rot: [-14, q * 38, -q * 8] }).bar([q * 0.32, 0, 0.14], [q * 0.3, 0.8, 0], 0.1, C.orange, { sides: 3 });
  });
}

/** A cat asleep, curled up like a bun: 5 across, 2.6 high, its face at the left front. */
function dozer(b: Brush, at: V3, rot: Rot, s: number, fur: Hex): void {
  b.in({ at, rot, scale: s }, () => {
    const dark = tone(fur, -0.34); b.ball(2.2, [0, 0.9, -0.2], fur, { seg: 10, scale: [1.14, 0.66, 0.96] }).ball(1.2, [-1.2, 1.35, 1.25], fur, { seg: 9, scale: [1.12, 0.88, 0.95] }); bands(b, [[2.1, 0.6, -0.9], [2.55, 0.6, 0.6], [1.8, 0.55, 2], [0.4, 0.5, 2.5], [-0.8, 0.5, 2.6]], (t) => 0.55 - t * 0.12, [fur, dark], 4, { sides: 5 });
    for (const d of [-0.05, 0.3, 0.64]) b.shape(skin((u, v) => { const x = d + (u - 0.5) * 0.13, a = 1.15 - v * 2.3, q = Math.sqrt(1 - x * x) * 1.03; return [x * 2.51, 0.9 + Math.cos(a) * q * 1.45, -0.2 + Math.sin(a) * q * 2.11]; }, 1, 5), [0, 0, 0], dark);
    for (const q of LR) b.cyl(0.5, 0.95, [-1.2 + q * 0.7, 2, 1.1], fur, { r2: 0.04, sides: 4, rot: [-8, 45, -q * 18], sunk: true }).shape(flat([[-0.28, 0.02], [0, -0.14], [0.28, 0.02], [0.28, 0.14], [0, -0.02], [-0.28, 0.14]]), [-1.2 + q * 0.5, 1.45, 2.42 - 0.04], C.dark, { rot: [0, q * 14, 0] }); b.shape(flat([[-0.16, 0.1], [0, -0.1], [0.16, 0.1]]), [-1.2, 1.2, 2.42], C.rose);
  });
}

/** Air conditioner on wall brackets (back at z = 0) or on feet for roofs; its fan turns, ribbons and all. */
export function airCon(k: TrackKit, at: V3, o: PropOpts & { mount?: 'wall' | 'roof'; color?: Hex; ribbons?: boolean } = {}): void {
  const { mount = 'wall', color = '#f4e6c8', ribbons = true } = o, wall = mount === 'wall', y = wall ? 2.4 : 1, z = wall ? 2.9 : 0, F = z + 2.1, c: V3 = [-1.45, y + 3.7, F];
  put(k, `aircon ${mount} ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, dim = tone(color, -0.16); b.box(10, 7.4, 4.2, [0, y, z], color, { ...g, round: 0.4 }).cyl(2.85, 0.1, c, dim, { mat: 'fan', rot: [90, 0, 0], sides: 16, sunk: true }).torus(2.95, 0.3, [c[0], c[1], F + 0.1], tone(color, 0.3), { rot: [90, 0, 0], seg: 18 }).torus(1.75, 0.09, [c[0], c[1], F + 0.34], C.iron, { rot: [90, 0, 0], seg: 14 });
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4, x = Math.cos(a) * 2.9, h = Math.sin(a) * 2.9; b.bar([c[0] - x, c[1] - h, F + 0.34], [c[0] + x, c[1] + h, F + 0.34], 0.09, C.iron, { sides: 4, open: true }); } b.cyl(0.62, 0.3, [c[0], c[1], F + 0.25], C.red, { ...g, rot: [90, 0, 0], sides: 10, sunk: true });
    for (let i = 0; i < 5; i++) b.box(2.4, 0.42, 0.3, [3.25, y + 2.6 + i * 0.8, F], dim, { rot: [24, 0, 0] }); b.box(10.3, 0.5, 4.5, [0, y + 7.1, z], tone(color, -0.08), { ...g, round: 0.2 });
    if (wall) { for (const q of LR) b.box(0.6, 0.5, 5, [q * 3.6, y - 0.45, 2.5], C.iron, g).beam([q * 3.6, 0.1, 0.4], [q * 3.6, y - 0.3, 4.3], 0.45, 0.45, C.iron, g).box(0.8, 2.6, 0.35, [q * 3.6, 0, 0.18], C.iron, g); b.tube([[4.6, y + 5.6, z - 0.4], [6, y + 5.6, z - 0.6], [6.2, y + 6.8, 1], [6.2, y + 9.6, 0.7], [6.2, y + 10, -0.2]], 0.34, C.cream, { step: 1 }); } else { // free-standing: its back is seen too
      for (const q of LR) b.box(1, 1.1, 5, [q * 3.6, 0, 0], C.iron, g); for (let i = 0; i < 5; i++) b.box(5.6, 0.45, 0.35, [1.6, y + 1.9 + i * 0.95, -2.1], dim, { rot: [-24, 0, 0] });
      b.box(1.7, 2.2, 0.5, [-3.2, y + 3.6, -2.25], C.iron, { ...g, round: 0.15 }).tube([[-3.2, y + 4.6, -2.3], [-3.2, y + 4.6, -3.1], [-3.2, y + 3.4, -3.5], [-3.2, 0, -3.5]], 0.34, C.cream, { step: 1.4 });
    }
    b.hull(10, 7.6, 4.3, [0, y, z], 'metal');
  }, (s) => { say(k, s, { at: [3.25, y + 1.45, F + 0.03], size: [2.6, 1.1], text: 'purr', font: 'brush', fg: C.teal }); if (ribbons) flutter(k, 'ribbons', [c[0], c[1] + 0.3, F + 0.4], 0, (b) => { [C.red, C.yellow, C.sky].forEach((r, i) => b.shape(streamer(0.42, 3.4 - i * 0.4, 1.3 + i * 0.35, i * 2.1), [(i - 1) * 0.8, 0, 0], r, { mat: 'flap', rot: (i - 1) * 16 })); }); });
}

/** Ventilators: a toadstool, a ship's cowl listening toward +z, a whirling onion. */
export function ventPipe(k: TrackKit, at: V3, o: PropOpts & { kind?: 'mushroom' | 'cowl' | 'turbine'; h?: number; color?: Hex } = {}): void {
  const { kind = 'mushroom' } = o, H = o.h ?? { mushroom: 8, cowl: 13, turbine: 8 }[kind], color = o.color ?? { mushroom: C.red, cowl: C.cream, turbine: C.mint }[kind];
  put(k, `vent ${kind} ${H} ${color}`, at, o, (b) => {
    const g: Look & { sides?: number } = { mat: 'gloss', sides: 12 };
    if (kind === 'mushroom') {
      b.cyl(2.5, 0.6, [0, 0, 0], C.iron, g).cyl(1.45, H - 2, [0, 0.4, 0], C.cream, { ...g, r2: 1.3 }).cyl(1.75, 0.45, [0, H - 3.5, 0], C.brass, g).lathe([[1, H - 2.5], [3.1, H - 2.7], [3.45, H - 2.2]], [0, 0, 0], tone(C.cream, -0.12), { sides: 14 }).lathe([[3.45, H - 2.2], [3.2, H - 1.3], [2.1, H - 0.3], [0.8, H], [0, H + 0.05]], [0, 0, 0], color, { ...g, sides: 14 });
      for (const [a, r, u] of [[0.3, 2.65, 0.62], [1.5, 2.75, 0.45], [2.7, 2.5, 0.66], [3.9, 2.8, 0.5], [5.2, 2.6, 0.55], [0.9, 1.2, 0.5], [3.4, 1.1, 0.55]]) { const lean = r > 2 ? 48 : 18; b.cyl(u, 0.16, [Math.sin(a) * r, H - (r > 2 ? 0.86 : 0.18) - (r - 2.6) * (r > 2 ? 1.1 : 0), Math.cos(a) * r], C.white, { sides: 8, sunk: true, rot: [lean, (a * 180) / Math.PI, 0] }); }
      b.drum(1.6, H - 2, [0, 0, 0]).drum(3.4, 2.4, [0, H - 2.5, 0], 'metal', 0, { r2: 1.4, sides: 10 });
    } else if (kind === 'cowl') {
      const y = H - 3.1; b.cyl(2.3, 0.6, [0, 0, 0], C.iron, g).tube([[0, 0.4, 0], [0, y * 0.6, 0], [0, y - 0.8, 0.1], [0, y + 0.1, 1.2], [0, y + 0.1, 3.4]], (t) => 1.45 + Math.max(0, t - 0.5) * 0.9, color, { ...g, sides: 12, step: 1.6 }).cyl(1.72, 0.6, [0, 1.6, 0], C.red, { ...g, open: true }).cyl(1.72, 0.6, [0, y * 0.55, 0], C.red, { ...g, open: true });
      b.in({ at: [0, y + 0.1, 3], rot: [90, 0, 0] }, () => b.lathe([[1.8, 0], [2.2, 0.9], [3.1, 2]], [0, 0, 0], color, { ...g, sides: 16 }).lathe([[3.1, 2], [2.1, 1], [1.5, 0.45], [0, 0.42]], [0, 0, 0], C.red, { ...g, sides: 16 }).torus(3.1, 0.3, [0, 2, 0], C.brass, { ...g, seg: 16, sides: 4 })); for (const q of LR) b.bar([q * 1.4, y * 0.5, 0], [q * 2.6, y * 0.5, 0], 0.22, C.brass, { sides: 5 }); b.drum(1.7, y, [0, 0, 0]).hull(5.8, 5.8, 6, [0, y - 2.8, 1.8], 'metal');
    } else b.cyl(2.4, 0.6, [0, 0, 0], C.iron, g).cyl(1.5, H - 4.4, [0, 0.4, 0], tone(color, 0.3), g).cyl(1.9, 0.6, [0, H - 4.4, 0], C.copper, g).drum(1.6, H - 4, [0, 0, 0]).drum(2.6, 3.8, [0, H - 3.8, 0], 'metal', 0, { r2: 1.6 });
  }, kind !== 'turbine' ? undefined : (s) => { const ph = at[0] + at[2]; moving(k, s, 'vent', { at: [0, H - 3.8, 0] }, (t, _, q) => { q.setFromAxisAngle(Y, t * 3.2 + ph); }, (b) => { for (let i = 0; i < 12; i++) b.shape(G.lathe([[1.3, 0], [2.5, 1], [2.7, 1.9], [2.2, 2.9], [0.9, 3.6]], { sides: 1, arc: 30 }), [0, 0, 0], i % 2 ? color : tone(color, -0.35), { mat: 'metal', rot: i * 30 }); b.cyl(1, 0.4, [0, 3.5, 0], C.copper, { mat: 'gloss', sides: 9 }).ball(0.4, [0, 4.1, 0], C.copper, { mat: 'gloss', seg: 6 }); }); });
}

/** Satellite dish: the best bed on the whole roof. With an `icon` it is painted instead of slept in. */
export function satelliteDish(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; icon?: SignData['icon']; cat?: boolean } = {}): void {
  const { color = C.sky, icon } = o, cat = o.cat ?? !icon, v = variant(o, at, 3), pose = { at: [0, 6.2, 0.4] as V3, rot: [48, 0, 0] as V3 };
  put(k, `dish ${color} ${cat} ${v}`, at, o, (b) => {
    const g: Look & { sides: number } = { mat: 'gloss', sides: 16 }; b.box(6, 0.6, 5.6, [0, 0, -0.4], C.iron).cyl(1.05, 5.4, [0, 0.4, -0.7], C.iron, { ...g, sides: 8, r2: 0.8 }).ball(1.35, [0, 5.6, -0.6], C.brass, { ...g, seg: 8 }).ball(1.5, [-1.4, 1, 1.2], '#e3b676', { mat: 'weave', seg: 7, squash: 0.5, rot: 12 }).ball(1.4, [1.6, 1, 1.1], '#d9a463', { mat: 'weave', seg: 7, squash: 0.5, rot: -14 });
    b.in(pose, () => {
      b.lathe([[0, -0.35], [2.6, 0.1]], [0, 0, 0], C.yellow, g).lathe([[2.6, 0.1], [4.3, 1.05]], [0, 0, 0], tone(color, -0.3), g).lathe([[4.3, 1.05], [5.35, 2.4]], [0, 0, 0], C.cream, g).lathe([[5.35, 2.4], [4.2, 1.3], [2.6, 0.42], [0, 0.02]], [0, 0, 0], color, g).torus(5.35, 0.36, [0, 2.4, 0], C.red, { ...g, seg: 16, sides: 5 });
      b.tube([[0, 1.9, -5.2], [0, 5.6, -4.8], [0, 7.3, -2.6], [0, 7, -0.9]], 0.3, C.iron, { ...g, sides: 5, step: 2 }).cyl(0.95, 1.7, [0, 5.4, -0.6], C.yellow, { ...g, sides: 9, r2: 0.45, rot: [-8, 0, 0] }).drum(2.6, 1.9, [0, 0, 0], 'metal', 0, { r2: 5.2 });
      if (cat) dozer(b, [0, 0.95, 1.7], [-20, 0, 0], 1.15, [C.orange, '#7d6aa8', '#f3d9ae'][v]);
    });
    b.drum(1, 5.6, [0, 0, -0.6]).hull(6, 0.6, 5.6, [0, 0, -0.4], 'metal');
  }, icon ? (s) => k.group(pose, () => say(k, s, { at: [0, 0.75, 0], rot: [-90, 0, 0], size: [5, 5], icon, fg: C.cream })) : undefined);
}

/** Television aerial: somebody ate it down to the bones. Birds approve. */
export function tvAntenna(k: TrackKit, at: V3, o: PropOpts & { perch?: boolean; color?: Hex } = {}): void {
  const { perch = true, color = '#ffe9c2' } = o, v = variant(o, at, 3);
  put(k, `aerial ${perch} ${color} ${v}`, at, o, (b) => {
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; b.bar([Math.sin(a) * 2.8, 0, Math.cos(a) * 2.8], [0, 4.6, 0], 0.27, C.iron); } b.in({ rot: [0, 0, [4, -5, 2][v]] }, () => {
      b.cyl(0.5, 13, [0, 0, 0], C.iron, { mat: 'gloss', sides: 6, r2: 0.4 }).cyl(0.8, 1.4, [0, 11.5, 0], C.red, { mat: 'gloss', sides: 7 }).bar([-5.2, 12.4, 0], [4.2, 12.4, 0], 0.38, color);
      [5, 5.4, 4.8, 4, 3.2].forEach((h, i) => { const x = 2.4 - i * 1.6, e = i === 3 && v !== 2 ? 1.1 : 0.35; b.bar([x - 0.2, 12.4 - h / 2, 0], [x + e, 12.4 + h / 2, 0], 0.3, color, { sides: 5 }).ball(0.42, [x + e, 12.4 + h / 2, 0], C.red, { seg: 5 }); });
      b.extrude([[3.4, 10.2], [5.4, 10.2], [7.3, 11.9], [6.6, 12.5], [7.3, 12.9], [5.6, 14.4], [3.4, 14.7]], 0.8, [0, 0, 0], color, { holes: [disc(0.6, 7, 1, 5.2, 13.1)] }).extrude([[-4.8, 12.4], [-7, 14.9], [-6.1, 12.4], [-7, 9.9]], 0.7, [0, 0, 0], color);
      if (perch) drawBird(b, [-0.6, 12.75, 0], [40, -30, 24][v], v === 1 ? 'gull' : 'pigeon', 0.95);
    });
    b.tube([[0.3, 12.2, 0.4], [1.3, 9, 0.7], [-0.6, 6, 0.7], [0.9, 3, 0.6], [1.8, 0.25, 1.4], [3.8, 0.2, 1.8]], 0.19, C.dark, { sides: 4, step: 2.2 }).drum(0.7, 12.5, [0, 0, 0]);
  });
}

/** Rooftop water tower: a trestle `legs` high and 25 of tank. Cats climb the ladder at its corner. */
export function waterTank(k: TrackKit, at: V3, o: PropOpts & { legs?: number; color?: Hex; roof?: Hex; text?: string } = {}): void {
  const { legs: L = 16, color = C.wood, roof = C.teal, text = 'WATER\n(YUCK)' } = o;
  put(k, `tank ${L} ${color} ${roof}`, at, o, (b) => {
    const r = new Rng('tank'), g: Look = { mat: 'gloss' }; const foot = (x: number, z: number): [V3, V3] => [[x * 7.4, 0, z * 7.4], [x * 5.7, L, z * 5.7]], pt = (x: number, z: number, t: number): V3 => { const [a, c] = foot(x, z); return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
    for (const x of LR) for (const z of LR) { const [a, c] = foot(x, z); b.beam(a, c, 1.2, 1.2, C.brick, g).box(2.6, 0.6, 2.6, [a[0], 0, a[2]], C.iron).strut(a, c, 0.8); }
    if (L > 5) for (const q of LR) { b.bar(pt(-1, q, 0.12), pt(1, q, 0.88), 0.27, C.brick, g).bar(pt(1, q, 0.12), pt(-1, q, 0.88), 0.27, C.brick, g).bar(pt(q, -1, 0.12), pt(q, 1, 0.88), 0.27, C.brick, g).bar(pt(q, 1, 0.12), pt(q, -1, 0.88), 0.27, C.brick, g); }
    b.box(15, 1, 1.6, [0, L - 0.4, 5.5], tone(color, -0.3)).box(15, 1, 1.6, [0, L - 0.4, -5.5], tone(color, -0.3)).cyl(9.9, 0.9, [0, L + 0.5, 0], tone(color, -0.18), { sides: 18 }); const y = L + 1.4;
    for (let i = 0; i < 18; i++) b.shape(G.lathe([[8.3, y], [8.65, y + 7], [8.2, y + 14]], { sides: 1, arc: 20 }), [0, 0, 0], tone(color, r.range(-0.22, 0.16)), { rot: i * 20 }); for (const [h, w] of [[1, 8.5], [4.6, 8.72], [9, 8.72], [12.4, 8.48]]) b.cyl(w, 0.6, [0, y + h, 0], C.iron, { ...g, open: true, sides: 18 });
    [[10, 6.6, 3], [7, 3.7, 3], [4.1, 0.4, 3.4]].forEach(([a, c, h], i) => b.cyl(a, h, [0, y + 13.6 + i * 2.7, 0], tone(roof, i === 1 ? 0.14 : 0), { ...g, r2: c, sides: 16, open: i > 0 })); b.ball(0.9, [0, y + 22.8, 0], C.brass, { ...g, seg: 9 });
    b.cyl(0.9, L + 1, [0, 0, 0], C.steel, { mat: 'metal', sides: 8 }); const l0 = L * 0.4, l1 = y + 15.4, n = Math.round((l1 - l0) / 2.2); b.in({ rot: 45 }, () => { for (const q of LR) { b.bar([q * 1.55, l0, 10.8], [q * 1.55, l1, 10.5], 0.32, C.brick, { ...g, sides: 4 }).tube([[q * 1.55, l1 - 0.2, 10.5], [q * 1.55, l1 + 1.3, 10.1], [q * 1.55, l1 + 1.7, 8.9], [q * 1.55, l1 + 0.2, 7.6]], 0.32, C.brick, { ...g, sides: 4, step: 1.3 }); for (const h of [L + 1, y + 11]) b.box(0.4, 0.4, 2.6, [q * 1.55, h, 9.4], C.iron); } for (let i = 0; i < n; i++) b.box(3, 0.34, 0.34, [0, l0 + (i + 0.6) * ((l1 - l0) / n), 10.8 - (0.3 * i) / n], C.iron); }).hull(3.6, l1 - l0, 0.9, [7.55, l0, 7.55], { type: 'scratch', foot: 'metal' }, 45);
    b.drum(9.9, 0.9, [0, L + 0.5, 0], 'wood', 0, { sides: 12 }).drum(8.6, 14.4, [0, y, 0], 'wood', 0, { sides: 12 }).drum(10, 8.7, [0, y + 13.6, 0], 'metal', 0, { sides: 12, r2: 0.8 });
  }, (s) => { if (text) say(k, s, { at: [0, L + 8.4, 8.85], rot: [0, 0, 2], size: [9.4, 5.2], text, bg: C.cream, fg: C.blue, border: C.blue, shape: 'round' }); });
}

/** Brick stack with four opinions about pots. `h` = height of the brickwork (sink it into the roof). */
export function chimneyPots(k: TrackKit, at: V3, o: PropOpts & { h?: number; pots?: number; color?: Hex } = {}): void {
  const { h: H = 13, pots = 3, color = '#ffffff' } = o, v = variant(o, at, 3), w = pots * 3.9 + 1.4;
  put(k, `chimney ${H} ${pots} ${color} ${v}`, at, o, (b) => {
    const br: Look = { mat: 'brick' }; b.box(w, H, 6.6, [0, 0, 0], color, br).box(w + 1, 1.1, 7.6, [0, H - 1.7, 0], tone(color, 0.2), br).box(w + 1.8, 0.9, 8.4, [0, H, 0], C.cream).box(w + 0.6, 0.7, 7.2, [0, H - 5.4, 0], tone(color, -0.18), br);
    for (let i = 0; i < pots; i++) b.in({ at: [(i - (pots - 1) / 2) * 3.9, H + 0.8, 0], rot: [0, i * 40, [2, -3, 1.5, -2][i % 4]] }, () => {
      const kind = (i + v) % 4, c = [C.clay, C.brick, '#e79a5c', C.clay][kind], g: Look & { sides: number } = { sides: 12 };
      if (kind === 0) b.lathe([[1.6, 0], [1.25, 3.4], [1.6, 3.7], [1.6, 4.4], [1.15, 4.4]], [0, 0, 0], c, g).cyl(1.2, 0.06, [0, 4.2, 0], C.dark, g);
      else if (kind === 1) { b.lathe([[1.5, 0], [1.5, 0.8], [1.2, 1], [1.2, 5.4], [1.55, 5.8]], [0, 0, 0], c, g).cyl(1.5, 0.06, [0, 5.7, 0], C.dark, g); for (let j = 0; j < 6; j++) b.cyl(0.42, 1.2, [Math.sin((j / 6) * TAU) * 1.25, 5.7, Math.cos((j / 6) * TAU) * 1.25], c, { r2: 0.08, sides: 4 }); } else if (kind === 2) { b.lathe([[1.5, 0], [1.3, 3.6], [1.5, 3.8]], [0, 0, 0], c, g).cyl(1.4, 0.06, [0, 3.72, 0], C.dark, g); for (let j = 0; j < 3; j++) b.bar([Math.sin(j * 2.09) * 1.2, 3.6, Math.cos(j * 2.09) * 1.2], [Math.sin(j * 2.09) * 1.2, 5, Math.cos(j * 2.09) * 1.2], 0.14, C.iron, { sides: 4 }); b.cyl(2, 1.5, [0, 4.9, 0], C.iron, { r2: 0.15, sides: 10, mat: 'gloss' }); } else { b.lathe([[1.7, 0], [1.7, 0.7], [1.3, 1], [1.3, 2.6], [1.7, 2.9], [1.7, 3.4]], [0, 0, 0], c, g).cyl(1.95, 0.9, [0, 3.3, 0], C.bark, { r2: 2.2, sides: 9 }); drawBird(b, [0, 3.6, 0], 200, 'sparrow', 1.5); }
    });
    b.hull(w, H, 6.6, [0, 0, 0], 'stone').hull(w + 1.8, 2, 8.4, [0, H - 1.1, 0], 'stone').hull(w - 1.4, 5.4, 2.6, [0, H + 0.9, 0], 'stone');
  });
}

/** Gabled skylight, lit from below; somebody is watching. `w` runs along the ridge. */
export function skylight(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; lit?: boolean; color?: Hex } = {}): void {
  const { w = 14, d = 12, lit = true, color = C.pine } = o, rise = d * 0.36, a = (Math.atan2(rise, d / 2) * 180) / Math.PI, L = Math.hypot(rise, d / 2), y = 2.2;
  put(k, `skylight ${w} ${d} ${lit} ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, pane = lit ? '#ffdc85' : '#a8dbe4', p: Look = { mat: lit ? 'glow' : 'gloss' }, n = Math.max(2, Math.round(w / 3.6)); b.box(w + 1, y, d + 1, [0, 0, 0], C.cream).box(w + 1.8, 0.6, d + 1.8, [0, y - 0.3, 0], color, g).bar([-w / 2 - 0.5, y + rise + 0.2, 0], [w / 2 + 0.5, y + rise + 0.2, 0], 0.55, color, g);
    for (const q of LR) { b.shape(flat([[-d / 2, y], [d / 2, y], [0, y + rise]]), [q * w / 2, 0, 0], tone(pane, -0.1), { ...p, rot: q * 90 }).beam([q * w / 2, y, d / 2], [q * w / 2, y + rise, 0], 0.7, 0.6, color, g).beam([q * w / 2, y, -d / 2], [q * w / 2, y + rise, 0], 0.7, 0.6, color, g); b.in({ at: [0, y, q * d / 2], rot: [0, q > 0 ? 0 : 180, 0] }, () => b.in({ rot: [a - 90, 0, 0] }, () => { b.shape(flat([[-w / 2, 0], [w / 2, 0], [w / 2, L], [-w / 2, L]]), [0, 0, 0], pane, p).box(w, 0.4, 0.5, [0, L * 0.5, 0.05], color, g); for (let i = 1; i < n; i++) b.box(0.4, L, 0.5, [(i / n) * w - w / 2, 0, 0.05], color, g); })); }
    b.hull(w + 1, y, d + 1, [0, 0, 0], 'wood').feel(G.prism(d, rise + 0.3, w), [0, y, 0], 'glass', 90);
  }, (s) => { if (lit) k.group({ at: [0, y, d / 2] }, () => k.group({ rot: [a - 90, 0, 0] }, () => say(k, s, { at: [w * 0.12, L * 0.42, 0.12], size: [5.2, 5.2], icon: 'cat', fg: '#7a4a4a' }))); });
}

/**
 * Striped shop awning. `at` = on the wall at the height of its front edge; it rises `rise` toward the wall and hangs a scalloped valance below. Cats can jump
 * up through it. `bouncy`: plump and springy (lifts 8). `text` adds a shop board above.
 */
export function awning(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; rise?: number; colors?: Hex[]; bouncy?: boolean; power?: number; text?: string; board?: Hex } = {}): void {
  const { w = 18, d = 8, rise: h = d * 0.5, bouncy = false, colors = bouncy ? [C.rose, C.white] : [C.red, C.white], text, board = C.pine } = o, n = Math.max(3, Math.round(w / 2.1) | 1), p = w / n, bulge = bouncy ? 0.24 : -0.05;
  const P = (x: number, v: number): V3 => [x, h * v + Math.sin(v * Math.PI) * d * bulge, d * (1 - v) + Math.sin(v * Math.PI) * h * bulge];
  put(k, `awning ${w} ${d} ${h} ${colors} ${bouncy} ${o.power} ${text ? board : ''}`, at, o, (b) => {
    const seg = bouncy ? 5 : 2; for (let i = 0; i < n; i++) { const x = i * p - w / 2, puff = bouncy ? 0.45 : 0; b.shape(skin((u, v) => { const q = P(x + u * p, v), e = Math.sin(u * Math.PI) * puff * Math.sin(v * Math.PI); return [q[0], q[1] + e, q[2] + e * 0.5]; }, bouncy ? 3 : 1, seg), [0, 0, 0], colors[i % colors.length], { mat: 'cloth' }); }
    for (const q of LR) { const e = Array.from({ length: seg + 1 }, (_, i) => P(0, i / seg)); b.shape(flat([[0, 0], ...e.map((c): P2 => [-c[2], c[1]])]), [q * w / 2, 0, 0], tone(colors[0], -0.12), { mat: 'cloth', rot: 90 }).bar([q * w / 2, 0.05, 0], [q * w / 2, 0.05, d], 0.2, C.iron, { mat: 'gloss' }); }
    b.bar([-w / 2, 0, d], [w / 2, 0, d], 0.28, bouncy ? C.brass : C.cream, { mat: 'gloss' }).box(w + 0.6, 0.7, 0.7, [0, h - 0.2, 0.3], C.iron, { mat: 'gloss' }); if (text) b.box(w, 3.2, 0.7, [0, h + 0.8, 0.35], board, { mat: 'gloss', round: 0.25 });
    b.feel(skin((u, v) => P((u - 0.5) * w, v), 1, seg), [0, 0, 0], bouncy ? { type: 'bounce', power: o.power ?? 30, foot: 'cloth', oneWay: true } : { type: 'road', foot: 'cloth', oneWay: true });
  }, (s) => {
    flutter(k, `valance ${w} ${colors} ${bouncy}`, [0, -0.1, d + 0.05], 0, (b) => { for (let i = 0; i < n; i++) b.shape(flat([[-p / 2, 0], [p / 2, 0], ...Array.from({ length: 7 }, (_, j): P2 => { const a = (-j / 6) * Math.PI; return [Math.cos(a) * p * 0.5, -0.9 + Math.sin(a) * 0.85]; })]), [(i + 0.5) * p - w / 2, 0, 0], tone(colors[i % colors.length], -0.05), { mat: 'flap' }); });
    if (text) say(k, s, { at: [0, h + 2.4, 0.74], size: [w * 0.9, 2.5], text, fg: C.cream });
  });
}

// --------------------------------------------------------------------------------------------- hung up, bolted on, turning

/** Paper lantern; `at` = its hook. It sways a little. `kind`: round, long or a cat. */
export function paperLantern(k: TrackKit, at: V3, o: PropOpts & { kind?: 'round' | 'long' | 'cat'; color?: Hex; light?: boolean } = {}): void {
  const { kind = 'round' } = o, color = o.color ?? [C.red, C.amber, C.rose, '#8fd36a'][variant(o, at, 4)];
  put(k, `lantern ${kind} ${color}`, at, { solid: false, ...o }, (b) => {
    const sw: Look = { mat: 'swing' }, R = kind === 'long' ? 2 : 2.9, H = kind === 'long' ? 7 : 5, n = kind === 'long' ? 7 : 5, y = -1.6 - H; b.bar([0, -1, 0], [0, 0, 0], 0.09, C.dark, { ...sw, sides: 4 }).cyl(R * 0.5, 0.6, [0, -1.6, 0], C.dark, { ...sw, sides: 9 }).cyl(R * 0.5, 0.6, [0, y - 0.5, 0], C.dark, { ...sw, sides: 9 });
    const w = (t: number) => R * (kind === 'long' ? 0.62 + 0.38 * Math.sin(t * Math.PI) ** 0.4 : 0.42 + 0.58 * Math.sin(t * Math.PI) ** 0.75); for (let i = 0; i < n; i++) b.lathe([[w(i / n), y + (i / n) * H], [w((i + 0.5) / n) * 1.05, y + ((i + 0.5) / n) * H], [w((i + 1) / n), y + ((i + 1) / n) * H]], [0, 0, 0], tone(color, i % 2 ? 0.12 : 0), { mat: 'lantern', sides: 12 });
    b.cyl(0.3, 0.7, [0, y - 1.2, 0], C.brass, { ...sw, sides: 6 }).cyl(0.16, 2, [0, y - 3.2, 0], C.brass, { ...sw, r2: 0.34, sides: 6 });
    if (kind === 'cat') { for (const q of LR) b.cyl(0.95, 1.8, [q * 1.35, y + H - 0.7, 0], color, { mat: 'lantern', r2: 0.06, sides: 4, rot: [0, 0, -q * 16] }).cyl(0.34, 0.12, [q * 1.05, y + H * 0.56, 2.72], C.dark, { ...sw, sides: 7, rot: [90, q * 20, 0], scale: [1, 1, 1.35] }); b.cyl(0.3, 0.14, [0, y + H * 0.42, 2.98], C.dark, { ...sw, sides: 3, rot: [90, 0, 180] }); for (const q of LR) for (const z of LR) b.bar([q * 0.8, y + H * 0.4 + z * 0.12, 2.9], [q * 2.6, y + H * 0.42 + z * 0.5, 2.6], 0.06, C.dark, { ...sw, sides: 3 }); }
    else { const f = w(0.5) * 1.05, c = kind === 'long' ? 0.72 : 1; b.cyl(0.62 * c, 0.1, [0, y + H * 0.44, f - 0.06], C.dark, { ...sw, sides: 9, rot: [90, 0, 0], scale: [1.15, 1, 0.9] }); for (const [x, h, u] of [[-0.82, 0.52, 0.27], [-0.32, 0.98, 0.3], [0.32, 0.98, 0.3], [0.82, 0.52, 0.27]]) b.cyl(u * c, 0.1, [x * c, y + H * 0.44 + h * c, f - 0.12 - Math.abs(x) * 0.12], C.dark, { ...sw, sides: 7, rot: [90, x * 14, 0] }); }
  }, o.light ? (s) => k.light([0, -4.5, 0], tone(color, 0.35), { radius: 34 * s, intensity: 0.9 }) : undefined);
}

const FISH_BOARD: P2[] = smoothOutline([[-4.9, 1], [-5.5, 2.5], [-4, 1.4], [-1.6, 2.4], [1.6, 2.5], [4.2, 1.1], [5.2, 0], [4.2, -1.2], [1.6, -2.2], [-1.6, -2], [-4, -1], [-5.5, -2.1], [-4.9, -0.7]], 1);
/** Shop sign on an iron arm reaching out of a wall (z = 0) along +z, to be read by those who pass. Lowest point y = 0, arm at 6.6. */
export function hangingSign(k: TrackKit, at: V3, o: PropOpts & { shape?: 'plank' | 'fish' | 'round' | 'mug'; text?: string; icon?: SignData['icon']; color?: Hex; fg?: Hex } = {}): void {
  const { shape = 'plank' } = o, v = variant(o, at, 4), color = o.color ?? { plank: C.wood, fish: C.teal, round: C.cream, mug: C.amber }[shape], fg = o.fg ?? { plank: C.cream, fish: C.cream, round: C.red, mug: C.dark }[shape], text = o.text ?? (o.icon ? undefined : { plank: 'THE\nWARM LAP', fish: 'FISH', round: undefined, mug: 'MILK' }[shape]);
  put(k, `shopsign ${shape} ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.box(1.6, 5.4, 0.4, [0, 3.2, 0.2], C.iron, g).bar([0, 6.9, 0.2], [0, 6.9, 10.6], 0.3, C.iron, g).ball(0.5, [0, 6.9, 10.7], C.brass, { ...g, seg: 7 }).tube([[0, 3.8, 0.3], [0, 4.4, 1.6], [0, 6, 2.4], [0, 6.6, 3.6]], 0.2, C.iron, { ...g, sides: 5, step: 0.8 }).tube([[0, 7.2, 1], [0, 8.6, 1.6], [0, 9, 2.9], [0, 8.2, 3.6], [0, 7.7, 2.9], [0, 8.1, 2.4]], 0.18, C.iron, { ...g, sides: 5, step: 0.6 });
    const [z0, z1, low] = { plank: [3, 8.4, 5.5], fish: [3.4, 7.8, 4.7], round: [3.6, 7.8, 5.5], mug: [3.5, 7.7, 4.8] }[shape]; for (const z of [z0, z1]) { b.torus(0.42, 0.13, [0, 6.35, z], C.iron, { seg: 7, rot: [90, 0, 0] }).torus(0.42, 0.13, [0, 5.75, z], C.iron, { seg: 7, rot: [0, 0, 90] }); if (low < 5) b.bar([0, low, z], [0, 5.4, z], 0.15, C.iron); }
    if (shape === 'plank') b.box(0.6, 5, 8.4, [0, 0.4, 5.7], color, { round: 0.25 }).box(0.75, 0.6, 8.8, [0, 5, 5.7], tone(color, -0.35)).box(0.75, 0.6, 8.8, [0, 0.2, 5.7], tone(color, -0.35)); else if (shape === 'fish') { b.in({ at: [0, 2.9, 5.6], rot: 90 }, () => b.extrude(FISH_BOARD, 0.7, [0, 0, 0], color, { mat: 'gloss' })); for (const q of LR) b.cyl(0.42, 0.12, [q * 0.35, 3.3, 2.3], C.cream, { sides: 8, rot: [0, 0, -q * 90] }).cyl(0.2, 0.16, [q * 0.35, 3.3, 2.2], C.dark, { sides: 6, rot: [0, 0, -q * 90] }); }
    else if (shape === 'round') { b.cyl(2.8, 0.6, [-0.3, 2.85, 5.7], color, { sides: 18, rot: [0, 0, -90] }).torus(2.8, 0.3, [0, 2.85, 5.7], fg, { rot: [0, 0, 90], seg: 18, mat: 'gloss' }); b.in({ at: [0, 2.85, 5.7], rot: 90 }, () => { for (const q of LR) { b.extrude([[q * 0.9, 2.5], [q * 2.6, 1], [q * 2.45, 3.5]], 0.7, [0, 0, 0], fg, g); for (const e of LR) b.shape(flat(move([[q * 1.35, 2.45], [q * 2.35, 1.6], [q * 2.25, 3]], 1)), [0, 0, e * 0.37], C.pink, { mat: 'cloth' }); } }); }
    else b.in({ at: [0, 0.1, 5.6], rot: 90 }, () => b.extrude([[-2.6, 0], [2.6, 0], [2.6, 4.2], [-2.6, 4.2]], 0.8, [0, 0, 0], color).extrude([[-3, 4], [3, 4], [3.1, 5], [1.8, 5.5], [0.4, 5.1], [-1.2, 5.6], [-3, 5]], 1, [0, 0, 0], C.white).tube([[-2.6, 3.4, 0], [-4.2, 3.2, 0], [-4.2, 1, 0], [-2.6, 0.8, 0]], 0.3, color, { sides: 5, step: 0.8 }));
    b.hull(0.9, 5.4, 8.6, [0, 0, 5.7]).hull(0.7, 0.7, 10.6, [0, 6.6, 5.3], 'metal');
  }, (s) => { const c: V3 = shape === 'fish' ? [0.4, 2.9, 5.9] : shape === 'mug' ? [0.45, 2.2, 5.6] : [0.36, 2.85, 5.7], size: P2 = shape === 'plank' ? [7, 3.6] : shape === 'fish' ? [4.8, 2] : shape === 'mug' ? [4.4, 2] : [4, 4]; for (const q of LR) say(k, s, { at: [q * c[0], c[1], c[2]], rot: q * 90, size, text, icon: o.icon ?? (text ? undefined : (['paw', 'yarn', 'bell', 'milk'] as const)[v]), fg, font: shape === 'plank' ? 'hand' : 'display' }); });
}

/** Ladder wound with scratching rope behind the rungs, repaired with whatever was left over from lunch. */
export function ladder(k: TrackKit, at: V3, o: PropOpts & { length?: number; lean?: number; color?: Hex } = {}): void {
  const { length: L = 24, lean = 0, color = C.honey } = o, n = Math.max(2, Math.floor((L - 1) / 3)), bone = Math.floor(n * 0.55);
  put(k, `ladder ${L} ${lean} ${color}`, at, o, (b) => {
    const r = new Rng('ladder'); b.in({ rot: [-lean, 0, 0] }, () => {
      for (const q of LR) b.beam([q * 2.55, 0, 0], [q * 2.2, L, 0], 1.05, 1.15, tone(color, q * 0.08)).box(1.5, 0.7, 1.7, [q * 2.55, 0, 0], C.red).cyl(0.8, 1.3, [q * 2.2, L, 0], C.red, { r2: 0.05, sides: 4, rot: [0, 45, 0] }); b.box(3.7, L - 1.2, 0.3, [0, 0.6, -0.35], 1, { mat: 'rope', uvRot: 0 });
      for (let i = 0; i < n; i++) { const y = 1.9 + i * 3; if (i === bone) fishbone(b, [0.2, y, 0.75], [0, 0, r.range(-5, 5)], 6.4); else b.bar([-3 + r.range(-0.2, 0.2), y + r.range(-0.28, 0.28), 0.3], [3 + r.range(-0.2, 0.2), y + r.range(-0.28, 0.28), 0.3], 0.52, i % 3 === 1 ? C.teal : i % 5 === 3 ? C.amber : tone(color, r.range(-0.1, 0.25)), { sides: 6 }); }
      b.hull(5.6, L, 1.4, [0, 0, 0], { type: 'scratch', foot: 'wood' });
    });
  });
}

/** Scaffolding on two or more levels, decks open from below. The builders are at lunch; their hats have ears. `net` closes the back. */
export function scaffolding(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; levels?: number; net?: boolean; color?: Hex; text?: string } = {}): void {
  const { w = 18, h = 20, d = 8, levels = 2, net = false, color = C.yellow, text = 'MIND THE CAT' } = o, x = w / 2, z = d / 2, rail = 4.4, step = h / levels;
  put(k, `scaffold ${w} ${h} ${d} ${levels} ${net} ${color}`, at, o, (b) => {
    const r = new Rng('scaf'), g: Look = { mat: 'gloss' }, t = 0.46; for (const q of LR) for (const e of LR) { const top = h + rail + r.range(-0.8, 1.6); b.cyl(t, top, [q * x, 0, e * z], color, { ...g, sides: 6 }).box(2.3, 0.6, 2.3, [q * x, 0, e * z], C.bark, { rot: r.range(-20, 20) }).strut([q * x, 0, e * z], [q * x, h + rail, e * z], 0.5); }
    for (let i = 1; i <= levels; i++) {
      const y = i * step, q = i % 2 ? 1 : -1; for (const e of LR) { b.bar([-x - 0.9, y - 0.8, e * z], [x + 0.9, y - 0.8, e * z], t * 0.9, tone(color, -0.14), g); for (const c of LR) b.box(1.4, 1.2, 1.4, [c * x, y - 1.4, e * z], C.iron, { ...g, rot: 12 }); }
      const n = Math.max(2, Math.round(d / 2.6)); for (let j = 0; j < n; j++) b.box(w + r.range(1, 3.4), 0.55, d / n - 0.18, [r.range(-0.5, 0.5), y - 0.55 + (j % 2) * 0.03, (j + 0.5) * (d / n) - z], tone('#eec27c', r.range(-0.24, 0.16)), { rot: [0, r.range(-1.2, 1.2), 0] });
      b.hull(w + 1.4, 0.42, d, [0, y - 0.42, 0], { type: 'road', foot: 'wood', oneWay: true }).bar([-x - 0.7, y + rail - 0.8, -z], [x + 0.7, y + rail - 0.8, -z], t * 0.8, C.red, g).bar([-q * x, y - step + 0.8, -z - 0.5], [q * x, y - 1.6, -z - 0.5], t * 0.8, C.red, g).bar([q * x + 0.45, y - step + 0.8, -z], [q * x + 0.45, y - 1.6, z], t * 0.8, C.red, g);
    }
    if (net) b.shape(skin((u, v) => [(u - 0.5) * w, v * (h + rail - 1) + 0.6, -z - 0.9 - Math.sin(u * Math.PI * 3) * 0.35 - 0.5 * Math.sin(v * Math.PI)], Math.round(w / 2), 5), [0, 0, 0], C.green, { mat: 'net' });
    const hx = -x + 3.6, hz = -z + 2.6; b.ball(2.1, [hx, h + 0.2, hz], C.orange, { ...g, seg: 11, part: 0.5 }).cyl(2.5, 0.3, [hx, h, hz + 0.2], C.orange, { ...g, sides: 11, sunk: true }).box(3, 0.24, 1.6, [hx, h + 0.05, hz + 2.3], tone(C.orange, -0.12), { ...g, round: 0.1 }).cyl(0.62, 0.4, [hx, h + 1.1, hz + 1.75], '#fff0b8', { mat: 'glow', sides: 8, rot: [70, 0, 0] }); for (const q of LR) b.cyl(0.62, 1.2, [hx + q * 1.35, h + 1.5, hz], C.orange, { ...g, r2: 0.05, sides: 4, rot: [0, 45, -q * 30] }); // hard hat
    b.cyl(1.2, 2, [x - 3, h, -z + 2], C.blue, { ...g, r2: 1.5, sides: 9 }).cyl(1.36, 0.08, [x - 3, h + 1.75, -z + 2], C.sky, { sides: 9 }).box(3.2, 0.4, 2.2, [0.6, h, z - 1.9], C.cream, { rot: 14 }).box(3, 0.35, 2, [0.6, h + 0.75, z - 1.9], C.cream, { rot: 10 }); fish(b, [0.5, h + 0.6, z - 1.9], [90, 14, 0], 4.6, C.rose, true); // lunch
    b.box(Math.min(10, w - 4), 2.2, 0.3, [0, h - 2.9, z + 0.75], C.yellow, { rot: [0, 0, 2.5] }).box(0.2, 1, 0.2, [-2.6, h - 1, z + 0.7], C.iron).box(0.2, 1, 0.2, [2.6, h - 1, z + 0.7], C.iron);
  }, (s) => say(k, s, { at: [0, h - 1.78, z + 0.94], rot: [0, 0, 2.5], size: [Math.min(9.4, w - 4.6), 1.8], text, fg: C.dark }));
}

/** Riveted steel beam along z. Beams need holes to be light; nobody said which kind of holes. */
export function girder(k: TrackKit, at: V3, o: PropOpts & { length?: number; color?: Hex } = {}): void {
  const { length: L = 40, color = C.red } = o, n = Math.max(1, Math.round((L - 2) / 6.4)), p = (L - 2) / n;
  put(k, `girder ${L} ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.box(4.6, 0.8, L, [0, 5.2, 0], tone(color, 0.12), g).box(4.6, 0.8, L, [0, 0, 0], tone(color, -0.16), g); for (const q of LR) b.box(3.6, 4.5, 0.7, [0, 0.75, q * (L / 2 - 1)], tone(color, -0.2), g);
    b.extrude([[-L / 2, 0], [L / 2, 0], [L / 2, 4.5], [-L / 2, 4.5]], 1, [0, 0.75, 0], color, { ...g, rot: [0, 90, 0], holes: Array.from({ length: n }, (_, i) => FISH.map(([x, y]): P2 => [(i + 0.5) * p - L / 2 + 1 + x * (i === (n >> 1) ? -2.2 : 2.2), 2.25 + y * 3])) });
    for (const q of LR) for (const z of [L / 2 - 1.4, L / 2 - 4, 4 - L / 2, 1.4 - L / 2]) b.cyl(0.42, 0.24, [q * 1.55, 6, z], C.brass, { ...g, sides: 6, sunk: true }); b.hull(4.4, 6, L, [0, 0, 0], 'metal');
  });
}

/**
 * Pipe through world points, with elbows, flanges and hoops of colour; good to run on. Thickness `r` in world units; the points are its axis. `rail` lets cats
 * grind along the top of the level stretches.
 */
export function pipeRun(k: TrackKit, points: V3[], o: { r?: number; color?: Hex; color2?: Hex; rail?: boolean; solid?: boolean } = {}): void {
  const { r = 1, color = C.teal, color2 = C.brass, rail = false, solid = true } = o, b = new Brush(k), g: Look = { mat: 'gloss' }, P = points.map((p) => new Vector3(...p)), n = P.length; const back = (i: number, j: number) => (i === 0 || i === n - 1 ? 0 : Math.min(r * 2.4, P[i].distanceTo(P[j]) * 0.45)), v = (q: Vector3): V3 => [q.x, q.y, q.z];
  for (let i = 0; i < n - 1; i++) {
    const d = P[i + 1].clone().sub(P[i]).normalize(), A = P[i].clone().addScaledVector(d, back(i, i + 1)), B = P[i + 1].clone().addScaledVector(d, -back(i + 1, i)), L = A.distanceTo(B), ring = (t: number, h: number, w: number, c: Hex) => b.bar(v(A.clone().addScaledVector(d, t - h / 2)), v(A.clone().addScaledVector(d, t + h / 2)), w, c, { ...g, sides: 10 }); b.bar(v(A), v(B), r, color, { ...g, sides: 10, open: i > 0 && i < n - 2 });
    for (const t of [r * 0.35, L - r * 0.35]) ring(t, r * 0.55, r * 1.32, color2); const m0 = Math.floor(L / (r * 14)); for (let j = 1; j <= m0; j++) ring((j / (m0 + 1)) * L, r * 0.7, r * 1.12, C.cream); if (solid) b.strut(v(A), v(B), r * 1.05);
    if (i < n - 2) { const e = P[i + 2].clone().sub(P[i + 1]).normalize(), C1 = P[i + 1].clone().addScaledVector(e, back(i + 1, i + 2)), arc = Array.from({ length: 6 }, (_, j): V3 => { const t = j / 5; return v(B.clone().multiplyScalar((1 - t) ** 2).addScaledVector(P[i + 1], 2 * t * (1 - t)).addScaledVector(C1, t * t)); }); b.shape(G.tube(arc, r * 1.06, { sides: 10, straight: true }), [0, 0, 0], tone(color, -0.1), { ...g, solid }); }
    if (rail && Math.abs(d.y) < 0.6 && L > 3) k.rail([v(A.clone().add(new Vector3(0, r, 0))), v(B.clone().add(new Vector3(0, r, 0)))]);
  }
}

/** Hand wheel on a fat bent pipe under more pressure than it should be. */
export function valveWheel(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; pipe?: Hex } = {}): void {
  const { color = C.red, pipe = C.teal } = o;
  put(k, `valve ${color} ${pipe}`, at, o, (b) => {
    const g: Look & { sides?: number } = { mat: 'gloss', sides: 9 }; b.cyl(2.2, 0.8, [0, 0, 0], C.brass, g).lathe([[1.2, 0.6], [1.25, 3.4], [2, 4.7], [2.1, 6], [1.5, 7.2], [0.6, 7.7]], [0, 0, 0], pipe, { ...g, sides: 10 }).cyl(1.7, 0.7, [0, 3, 0], C.brass, g).tube([[-1.2, 5.6, 0], [-3.1, 5.6, 0], [-4, 4.6, 0], [-4, 0, 0]], 0.95, pipe, { ...g, sides: 7, step: 1.7 }).cyl(1.5, 0.7, [-4, 0, 0], C.brass, g).cyl(0.7, 2.1, [0, 5.4, 1.3], C.brass, { ...g, rot: [90, 0, 0], sides: 7, sunk: true });
    b.in({ at: [0, 5.4, 3.3], rot: [90, 0, 12] }, () => { b.torus(2.9, 0.48, [0, 0, 0], color, { ...g, seg: 14, sides: 5 }).cyl(0.95, 0.9, [0, -0.45, 0], color, { ...g, sides: 8 }).cyl(0.42, 0.5, [0, 0.4, 0], C.brass, { ...g, sides: 6, sunk: true }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; b.bar([Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5], [Math.sin(a) * 2.8, 0, Math.cos(a) * 2.8], 0.34, color, { ...g, open: true, sides: 5 }); } });
    b.bar([0.2, 7.4, 0], [0.5, 8.6, 0.2], 0.35, C.brass, g).in({ at: [0.6, 9.9, 0.1], rot: [0, 0, -8] }, () => { b.cyl(1.75, 0.7, [0, 0, 0], C.brass, { ...g, rot: [90, 0, 0], sides: 12 }).shape(flat(disc(1.45, 12)), [0, 0, 0.74], C.white).shape(flat([[0, 0], ...Array.from({ length: 5 }, (_, i): P2 => { const a = 0.1 + i * 0.2; return [Math.cos(a) * 1.35, Math.sin(a) * 1.35]; })]), [0, 0, 0.78], C.red).shape(flat([[-0.16, -0.2], [0.16, -0.2], [0, 1.2]]), [0, 0, 0.83], C.dark, { rot: [0, 0, -62] }); }); // gauge, in the red
    [[-1.7, 6.9, 0.9, 0.62], [-2.5, 7.7, 1, 0.85], [-3.9, 8.6, 0.9, 1.15]].forEach(([x, y, z, r]) => b.ball(r, [x, y, z], C.white, { seg: 7, scale: [1.2, 0.95, 1] })); // steam
    b.drum(1.9, 7.6, [0, 0, 0]).hull(6, 6, 1, [0, 2.5, 3], 'metal').drum(1, 6.4, [-4, 0, 0]);
  });
}

/**
 * Cog wheel. Upright (front +z, lowest tooth on y = 0) or lying `flat` (top = `thick`). `spin` = turns per minute: then it is a
 * mover, and cats ride on it.
 */
export function gear(k: TrackKit, at: V3, o: PropOpts & { r?: number; thick?: number; teeth?: number; flat?: boolean; spin?: number; color?: Hex } = {}): void {
  const { r: R = 6, thick: T = 1.6, flat: lies = false, spin = 0, color = C.brass } = o, n = o.teeth ?? Math.max(8, Math.round(R * 2)), pose = { at: [0, lies ? T / 2 : R, 0] as V3, rot: [lies ? -90 : 0, 0, 0] as V3 };
  const draw = (b: Brush) => {
    const g: Look = { mat: 'gloss' }, rim: P2[] = [], i0 = R * 0.82, w = TAU / n; for (let i = 0; i < n; i++) for (const [a, r] of [[-0.3, i0], [-0.17, R], [0.17, R], [0.3, i0]]) rim.push([Math.sin((i + a) * w) * r, Math.cos((i + a) * w) * r]); const [pad, ...toes] = PAW.map((p) => move(p, R * 0.5, 0, R * 0.1));
    b.extrude(rim.reverse(), T, [0, 0, 0], color, { ...g, holes: toes }).torus(i0 * 0.88, T * 0.16, [0, 0, T / 2], tone(color, 0.2), { ...g, rot: [90, 0, 0], seg: 20, sides: 4 }).extrude(pad, T * 1.35, [0, 0, 0], C.red, g).cyl(R * 0.1, T * 1.7, [0, 0, -T * 0.85], C.iron, { ...g, rot: [90, 0, 0], sides: 6 }).drum(R * 0.94, T, [0, 0, -T / 2], 'metal', [90, 0, 0], { sides: 16 });
  };
  if (!spin) { put(k, `gear ${R} ${T} ${n} ${lies} ${color}`, at, o, (b) => b.in(pose, () => draw(b))); return; }
  k.group({ at, rot: o.rot, scale: o.scale }, () => moving(k, sizeNow(k), 'gear', { ...pose, solid: o.solid ?? true }, (t, _, q) => { q.setFromAxisAngle(Z, (t * spin * TAU) / 60); }, draw));
}

const STROLL: P2[] = [[4.3, 3.6], [3.7, 2.9], [2.7, 2.5], [3.1, 1.2], [3.5, 0], [2.6, 0], [2.1, 1.1], [1.5, 1.6], [1.3, 0.6], [1.2, 0], [0.4, 0], [0.5, 1.5], [-0.9, 1.7], [-1, 0.9], [-0.7, 0], [-1.6, 0], [-1.9, 1.1], [-2.5, 0.7], [-2.9, 0], [-3.8, 0], [-3.3, 1.1], [-3, 2.3], [-3, 3.1], [-3.9, 4], [-4.3, 5.4], [-3.7, 6.7], [-2.9, 6.6], [-2.7, 5.9], [-3.3, 5.8], [-3.5, 5.2], [-3.2, 4.4], [-2.3, 3.8], [-0.8, 3.5], [1.2, 3.6], [2, 4], [2.1, 4.7], [2.2, 5.9], [2.9, 5.1], [3.4, 5.1], [4.1, 5.8], [4.1, 4.7], [4.4, 4.1]];
/** Weather vane: a cat strolling wherever the wind says. `turn: false` keeps it still. */
export function weatherVane(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; turn?: boolean } = {}): void {
  const { color = C.dark, turn = true } = o, g: Look = { mat: 'gloss' }, pose = { at: [0, 8.2, 0] as V3 }; const top = (b: Brush) => {
    b.bar([-6, 0.6, 0], [6.4, 0.6, 0], 0.24, C.brass, g).cyl(0.95, 1.9, [6.2, 0.6, 0], C.brass, { ...g, r2: 0.03, sides: 4, rot: [0, 0, -90], scale: [1, 1, 0.5] }).extrude([[-6.9, 2.1], [-4.6, 0.6], [-6.9, -0.9], [-6, 0.6]], 0.3, [0, 0, 0], C.brass, g).extrude(STROLL, 0.45, [0, 0.8, 0], color, g).ball(0.4, [0, 0.4, 0], C.brass, { ...g, seg: 7 }); for (const q of LR) b.cyl(0.2, 0.1, [3.45, 4.95, q * 0.22], C.yellow, { sides: 6, rot: q > 0 ? [90, 0, 0] : [-90, 0, 0] });
  };
  put(k, `vane ${color} ${turn}`, at, o, (b) => {
    b.cyl(1.7, 0.5, [0, 0, 0], C.iron, { ...g, sides: 9 }).cyl(0.36, 8.2, [0, 0, 0], C.iron, { ...g, sides: 7 }).ball(1.05, [0, 2.8, 0], C.brass, { ...g, seg: 9 }).bar([-3.4, 5.4, 0], [3.4, 5.4, 0], 0.19, C.iron, g).bar([0, 5.4, -3.4], [0, 5.4, 3.4], 0.19, C.iron, g).ball(0.5, [0, 5.4, 0], C.brass, { ...g, seg: 7 }); if (!turn) b.in(pose, () => top(b)); b.drum(0.7, 8.4, [0, 0, 0]);
  }, (s) => { ([['N', 0, -4.2], ['E', 4.2, 0], ['S', 0, 4.2], ['W', -4.2, 0]] as const).forEach(([text, x, z]) => say(k, s, { at: [x, 5.4, z], size: [1.7, 1.7], text, fg: C.brass, double: true })); const h = at[0] * 0.13 + at[2] * 0.07; if (turn) moving(k, s, 'vane', pose, (t, _, q) => { q.setFromAxisAngle(Y, Math.sin(t * 0.21 + h) * 1.1 + Math.sin(t * 0.77 + h) * 0.3 + 0.4); }, top); });
}

/** Bell in a crooked timber frame, or a jingle bell off a giant's collar: swings, and has a mouse on its string. `stand: false` hangs it anywhere from y = 0. */
export function bell(k: TrackKit, at: V3, o: PropOpts & { kind?: 'bell' | 'jingle'; stand?: boolean; swing?: boolean; color?: Hex } = {}): void {
  const { kind = 'bell', stand = true, swing = true, color = C.brass } = o, pose = { at: [0, stand ? 11.6 : 0, 0] as V3 }; const draw = (b: Brush) => {
    const g: Look & { sides: number } = { mat: 'metal', sides: 14 }; b.torus(0.75, 0.26, [0, -0.7, 0], color, { mat: 'metal', rot: [90, 0, 0], seg: 9 });
    if (kind === 'jingle') b.ball(3.1, [0, -4.3, 0], color, { mat: 'metal', seg: 14 }).cyl(3.28, 0.7, [0, -4.5, 0], tone(color, 0.3), { ...g, sides: 15 }).shape(skin((u, v) => { const a = (u - 0.5) * 3.7, w = (v - 0.5) * 0.3, r = 3.15; return [-Math.sin(w) * r, -4.3 - Math.cos(a) * Math.cos(w) * r, Math.sin(a) * Math.cos(w) * r]; }, 12, 1), [0, 0, 0], C.dark);
    else b.lathe([[3.7, -7], [3.5, -6.5], [2.6, -5.4], [2.1, -3.6], [1.9, -2.3], [1.25, -1.5], [0, -1.2]], [0, 0, 0], color, g).lathe([[2.4, -5], [3.6, -6.95]].reverse() as P2[], [0, 0, 0], tone(color, -0.5), g).torus(3.6, 0.3, [0, -6.85, 0], tone(color, 0.25), { mat: 'metal', seg: 15, sides: 5 }).cyl(2.42, 0.5, [0, -4.7, 0], tone(color, 0.25), { ...g, r2: 2.32 }).ball(1, [0, -7.2, 0], C.red, { mat: 'gloss', seg: 8 }).cyl(2.3, 0.1, [0, -5, 0], tone(color, -0.6), { sides: 9 });
    for (const z of kind === 'jingle' ? LR : []) b.cyl(0.72, 0.3, [0, -3.55, z * 2.86], C.dark, { sides: 9, rot: [z * 75, 0, 0] });
    b.bar([0, -7.3, 0], [0.1, -9, 0], 0.13, C.cream, { sides: 3, open: true }).ball(1, [0.1, -9.5, 0.1], '#8f86c8', { seg: 7, scale: [0.62, 0.95, 0.66] }).tube([[0.1, -10.2, -0.3], [0.5, -10.9, -0.5], [0, -11.2, -0.2]], 0.09, C.pink, { sides: 3, step: 0.9 }); for (const q of LR) b.shape(flat(disc(0.36, 7)), [0.1 + q * 0.5, -8.9, 0.3], C.pink, { mat: 'cloth' }).shape(flat(disc(0.1, 5)), [0.1 + q * 0.24, -9.25, 0.72], C.dark); // toy mouse
  }, felt = (b: Brush) => { b.drum(3.3, 5.8, [0, -7, 0], 'metal', 0, { r2: 1.8 }); };
  put(k, `bell ${kind} ${stand} ${swing} ${color}`, at, o, (b) => {
    if (stand) {
      for (const q of LR) { b.beam([q * 6.1, 0, 0], [q * 5, 12.2, 0], 1.6, 1.6, C.wood).box(2.4, 0.9, 7, [q * 6, 0, 0], tone(C.wood, -0.3)).beam([q * 6, 0.7, 3], [q * 5.7, 4.8, 0.4], 0.9, 0.9, tone(C.wood, -0.12)).beam([q * 6, 0.7, -3], [q * 5.7, 4.8, -0.4], 0.9, 0.9, tone(C.wood, -0.12)); b.hull(1.9, 12.4, 3, [q * 5.5, 0, 0]); }
      b.extrude(plank(13.6, 1.5, 0.3), 1.9, [0, 11.4, 0], tone(C.wood, 0.14)).box(1.2, 3.4, 1.2, [0, 12.6, 0], C.wood).extrude([[-9, 12.6], [-5.6, 13.2], [-2.6, 15], [0, 17.6], [2.6, 15], [5.6, 13.2], [9, 12.6], [9.3, 13.7], [5.8, 14.6], [2.9, 16.5], [0, 19.2], [-2.9, 16.5], [-5.8, 14.6], [-9.3, 13.7]], 4.8, [0, 0, 0], C.teal).ball(0.75, [0, 19.2, 0], C.brass, { mat: 'metal', seg: 7 }).hull(11.6, 1.2, 1.5, [0, 11.4, 0]).feel(G.prism(17, 5.6, 4.8), [0, 13, 0], 'wood');
    }
    if (!swing) b.in(pose, () => { draw(b); felt(b); });
  }, swing ? (s) => { const h = at[0] * 0.2 + at[2] * 0.31; moving(k, s, 'bell', { ...pose, solid: true }, (t, _, q) => { q.setFromAxisAngle(kind === 'jingle' ? X : Z, Math.sin(t * 2.1 + h) * 0.2); }, (b) => { draw(b); felt(b); }); } : undefined);
}

// ------------------------------------------------------------------------------------------------------------- on wheels

/** Wheel with its axle along x; `out` = the side its hub shows on (0 = both). */
function wheel(b: Brush, at: V3, r: number, w: number, hub: Hex, out: -1 | 0 | 1 = 0, sides = 12): void {
  b.in({ at, rot: [0, 0, -90] }, () => { const T: P2[] = [[r * 0.6, -w / 2], [r * 0.93, -w / 2], [r, 0], [r * 0.93, w / 2], [r * 0.6, w / 2]]; b.lathe(out > 0 ? T.slice(1) : out < 0 ? T.slice(0, 4) : T, [0, 0, 0], '#43345f', { sides }); for (const q of LR) if (q !== -out) b.in({ rot: [q > 0 ? 0 : 180, 0, 0] }, () => b.lathe([[r * 0.64, w * 0.4], [r * 0.6, w * 0.54], [0, w * 0.54]], [0, 0, 0], hub, { mat: 'gloss', sides: 8 }).cyl(r * 0.24, w * 0.14, [0, w * 0.5, 0], C.brass, { mat: 'metal', sides: 6, sunk: true })); });
}

const VAN: Row[] = [[2.6, 8.7, 21.2, -21.4, 3], [4, 9.3, 22.3, -22, 3.6], [8, 9.5, 22.6, -22.3, 3.8], [10.6, 9.35, 22.1, -22.1, 3.8]];
const VAN_TOP: Row[] = [[10.6, 9.35, 22.1, -22.1, 3.8], [17.4, 8.4, 18.8, -21.2, 3.4], [19.3, 7.5, 16.8, -20.1, 3.2], [20.4, 5.8, 14, -17.8, 3], [20.9, 3.2, 9.6, -13.6, 2.2]];
/** Small van with a face: 45 long, 19 wide, 21 high. `topper`: what rides on the roof. Front +z. */
export function van(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; color2?: Hex; text?: string; topper?: 'luggage' | 'fish' | 'none' } = {}): void {
  const v = variant(o, at, 3), color = o.color ?? [C.teal, C.red, C.amber][v], { color2 = C.cream, topper = 'luggage' } = o, text = o.text ?? { luggage: 'NINE LIVES REMOVALS', fish: 'FISH EXPRESS', none: 'NOT A DOG VAN' }[topper];
  put(k, `van ${color} ${color2} ${topper}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, glass = '#8fd3e8', frame = tone(color2, -0.25); b.shape(loft(VAN), [0, 0, 0], color, g).shape(loft(VAN_TOP, [], 3), [0, 0, 0], color2, g).shape(loft([[10, 9.55, 22.35, -22.3, 3.9], [11.1, 9.5, 22.1, -22.25, 3.9]]), [0, 0, 0], tone(color2, 0.4), g).box(17, 1.2, 40, [0, 1.8, 0], C.dark);
    const pane = (p: V3, rot: Rot, w: number, h: number) => b.in({ at: p, rot }, () => b.extrude(slabOutline(w + 0.8, h + 0.8, 1, 1), 0.24, [0, 0, 0], frame).shape(flat(slabOutline(w, h, 0.8, 1)), [0, 0, 0.16], glass, g).shape(flat([[-w * 0.3, -h * 0.4], [-w * 0.12, -h * 0.4], [w * 0.1, h * 0.4], [-w * 0.08, h * 0.4]]), [0, 0, 0.2], '#d8f3f7')); const lift = 0.05;
    for (const q of LR) { for (const [z, w] of [[12.6, 6.4], [3.2, 9], [-8.4, 9]]) pane([q * (8.82 + lift), 14.4, z], [-8, q * 90, 0], w, 4.6); pane([q * 3.5, 14.2, 20.35 + lift], [-26, 0, 0], 5.8, 5); }
    pane([0, 14.3, -21.65 - lift], [-7, 180, 0], 10, 4.4);
    for (const q of LR) { // eyes, whiskers, ears
      b.cyl(2.15, 0.9, [q * 5.5, 7.4, 22.3], C.white, { ...g, rot: [90, 0, 0], sides: 13, sunk: true }).cyl(1.75, 1.05, [q * 5.5, 7.4, 22.3], C.yellow, { mat: 'glow', rot: [90, 0, 0], sides: 12, sunk: true }).shape(flat(disc(0.95, 8, 1.35)), [q * 5.5, 7.4, 23.42], C.dark, { scale: [0.42, 1, 1] }); for (let i = -1; i < 2; i++) b.bar([q * 7.9, 5.6 + i * 0.55, 21.7], [q * 12, 5.7 + i * 1.5, 22.6], 0.13, C.white, { sides: 4, open: true });
      b.extrude([[-2.3, 0], [2.3, 0], [q * 1.2, 4.6]], 1.2, [q * 5, 18.6, 13], color2, { ...g, rot: [-10, 0, -q * 8] }).extrude([[-1.3, 0], [1.3, 0], [q * 0.7, 2.8]], 0.3, [q * 5, 19.1, 13.55], C.pink, { rot: [-10, 0, -q * 8] });
      b.cyl(0.9, 0.3, [q * 7, 6.2, -22.05], C.red, { mat: 'glow', rot: [-90, 0, 0], sides: 9, sunk: true }).cyl(0.7, 0.3, [q * 7, 8.2, -22.15], C.amber, { mat: 'glow', rot: [-90, 0, 0], sides: 9, sunk: true }); for (const z of [13.6, -13.4]) { wheel(b, [q * 8.8, 3.3, z], 3.3, 2.2, color2, q); b.shape(flat(disc(4, 14)), [q * 9.44, 3.6, z], tone(color, -0.45), { rot: q * 90 }); }
      b.box(0.24, 7.2, 10.4, [q * 9.42, 2.9, 3.2], tone(color, 0.07), g).box(0.3, 0.5, 1.5, [q * 9.6, 8.2, 0.4], C.steel, { mat: 'metal' });
    }
    b.extrude([[-1.1, 0.8], [1.1, 0.8], [0, -0.75]], 0.7, [0, 7, 22.75], C.pink, g).tube([[-9.6, 4.6, 19.4], [-8, 3.6, 22.6], [-3, 2.8, 23.7], [3, 2.8, 23.7], [8, 3.6, 22.6], [9.6, 4.6, 19.4]], 0.6, C.steel, { mat: 'metal', sides: 5, step: 3.4 }).tube([[-9, 3.8, -20.4], [-6, 3.6, -23], [6, 3.6, -23], [9, 3.8, -20.4]], 0.6, C.steel, { mat: 'metal', sides: 5, step: 5 }).box(5, 1.8, 0.2, [0, 4.6, 22.6], C.white).box(5, 1.8, 0.2, [0, 4.8, -22.35], C.white);
    if (topper !== 'none') { for (const z of [8, -12]) { b.box(15, 0.4, 0.5, [0, 21.4, z], C.iron, g); for (const q of LR) b.box(0.45, 1.6, 0.5, [q * 6.8, 20, z], C.iron, g); } }
    if (topper === 'luggage') { b.box(8, 3.2, 10, [-2.6, 21.8, 3], C.rose, { ...g, round: 0.5 }).box(8.3, 0.4, 10.3, [-2.6, 23.2, 3], C.brass, g).box(6.6, 2.6, 7.6, [-2.2, 25, 2.6], C.violet, { ...g, round: 0.5, rot: 9 }).box(6.9, 0.35, 7.9, [-2.2, 26.1, 2.6], C.brass, { ...g, rot: 9 }).box(5.6, 4.4, 5.6, [-2.8, 21.8, -8], '#d9a66b', { rot: -7 }).box(1, 4.5, 5.7, [-2.8, 21.8, -8], '#f0d3a0', { rot: -7 }).in({ at: [4.8, 21.9, -3], rot: [90, 0, 0] }, () => { b.cyl(1.7, 17, [0, -8.5, -1.7], '#c9675a', { sides: 9 }).cyl(1.15, 17.2, [0, -8.6, -1.7], '#f3c98f', { sides: 8 }); for (const y of [-5, 5]) b.cyl(1.85, 0.6, [0, y, -1.7], C.rope, { sides: 9 }); }); }
    if (topper === 'fish') fish(b, [0, 25.6, -1], [0, -90, 0], 25, C.orange);
    b.feel(G.extrude([[22, 1], [-22, 1], [-22.4, 10.6], [-21.4, 17.4], [-17.8, 20.7], [14, 20.7], [18.8, 17.4], [22.2, 10.6]].map(([z, y]): P2 => [-z, y]), 18.4, []), [0, 0, 0], 'metal', [0, 90, 0]); if (topper === 'luggage') b.hull(8, 3.4, 10, [-2.6, 21.8, 3]).hull(6, 4.4, 6, [-2.8, 21.8, -8]); if (topper === 'fish') b.hull(4, 7, 16, [0, 21.6, 0], 'metal');
  }, (s) => { for (const q of LR) say(k, s, { at: [q * 9.62, 8.75, -11], rot: q * 90, size: [16, 2.5], text, fg: color2 }); say(k, s, { at: [0, 5.5, 22.74], size: [4.6, 1.5], text: 'MEW 9', fg: C.dark }); say(k, s, { at: [0, 5.7, -22.5], rot: 180, size: [4.6, 1.5], text: 'NO DOGS', fg: C.dark }); });
}

/** Motor scooter on its stand, helmet with ears on the seat. 17 long, front +z. */
export function scooter(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; color2?: Hex } = {}): void {
  const v = variant(o, at, 3), color = o.color ?? [C.mint, C.rose, C.amber][v], { color2 = C.cream } = o;
  put(k, `scooter ${color} ${color2}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; wheel(b, [0, 2.1, -5.6], 2.1, 1.3, color2, 0, 11); b.bar([0, 0, 0.6], [1.5, 2.6, 0], 0.22, C.iron).bar([0, 0, -1.2], [-1.4, 2.6, -1], 0.22, C.iron);
    b.ball(1, [0, 5.1, -4.4], color, { ...g, scale: [2.3, 2.5, 4.5], seg: 11, rot: [8, 0, 0] }); for (const q of LR) b.ball(1, [q * 1.75, 4.6, -4.9], tone(color, 0.1), { ...g, scale: [1.2, 1.9, 3], seg: 8 }).ball(0.34, [q * 1.1, 5.2, -8.5], C.amber, { mat: 'glow', seg: 5 }).cyl(0.7, 0.15, [q * 2.75, 4.7, -4.6], color2, { ...g, rot: [0, 0, -q * 90], sides: 10, sunk: true });
    b.box(4, 0.6, 5.6, [0, 2.7, 1.3], color, { ...g, round: 0.25 }); for (const x of [-1, 0, 1]) b.box(0.34, 0.12, 4.6, [x, 3.3, 1.2], C.dark); const shield = (d: number) => (u: number, h: number): V3 => { const w = 2.1 + Math.sin(h * Math.PI) * 0.55, x = (u - 0.5) * 2; return [d * x * w, 3 + h * 6.6 + (1 - x * x) * h * 0.5, 4.9 - h * 1.5 - x * x * 1.1 + d * 0.14]; }; b.shape(skin(shield(1), 6, 4), [0, 0, 0], color, g).shape(skin(shield(-1), 6, 4), [0, 0, 0], color2, g);
    b.in({ at: [0, 0, 5.6], rot: 16 }, () => { wheel(b, [0, 2.1, 0.8], 2.1, 1.3, color2, 0, 11); b.shape(body((a, t) => 2.55 * Math.cos(t * 1.45), (t) => [0, Math.sin(t * 1.45) * 2.55, 0], 10, 3), [0, 2.4, 0.8], color, { ...g, scale: [0.5, 1, 1] }).bar([0, 4, 0.4], [0, 9.6, -1.2], 0.5, C.steel, { mat: 'metal', sides: 7 }).ball(1.25, [0, 9.8, -1.1], color, { ...g, seg: 9, scale: [1.1, 1, 1] }).tube([[-3.5, 10.4, -2.5], [-1.6, 10.2, -1.4], [1.6, 10.2, -1.4], [3.5, 10.4, -2.5]], 0.3, color2, { ...g, step: 1.4 }).cyl(0.95, 0.7, [0, 9.9, -0.2], C.steel, { mat: 'metal', rot: [84, 0, 0], sides: 11, sunk: true }).cyl(0.76, 0.8, [0, 9.9, -0.2], '#fff0b8', { mat: 'glow', rot: [84, 0, 0], sides: 10, sunk: true }); for (const q of LR) b.bar([q * 2.5, 10.3, -2], [q * 3.8, 10.45, -2.8], 0.46, C.bark, { sides: 7 }).bar([q * 1.8, 10.3, -1.6], [q * 2.8, 12.6, -1.4], 0.1, C.steel, { sides: 4 }).cyl(0.75, 0.2, [q * 2.9, 13, -1.45], C.steel, { mat: 'metal', rot: [90, 0, 0], sides: 9 }); });
    b.box(2.9, 1, 6, [0, 6.9, -3.6], C.bark, { round: 0.42, rot: [3, 0, 0] }).box(3, 0.24, 6.1, [0, 6.95, -3.6], color2, { rot: [3, 0, 0] });
    b.in({ at: [0.1, 7.9, -4.6], rot: [0, 24, -4] }, () => { b.ball(1.75, [0, 1, 0], C.red, { ...g, seg: 11, part: 0.62 }).torus(1.62, 0.22, [0, 0.4, 0], C.cream, { seg: 12, sides: 4 }).shape(G.lathe([[1.8, 0.75], [1.62, 1.75]], { sides: 4, arc: 110 }), [0, 0, 0], '#8fd3e8', { ...g, rot: -55 }); for (const q of LR) b.cyl(0.7, 1.3, [q * 1, 2.2, 0], C.red, { ...g, r2: 0.05, sides: 5, rot: [0, 0, -q * 22] }); });
    b.box(2, 1.2, 0.2, [0, 2.9, -7.9], C.white, { rot: [-12, 0, 0] }).box(0.6, 1, 1.8, [0, 3.3, -7.2], C.iron).hull(4.4, 7.6, 7.6, [0, 0.6, -4.6], 'metal').hull(4, 3.2, 6, [0, 0, 1.6], 'metal').hull(4.6, 9.4, 1.6, [0, 1, 4.6], 'metal', [-13, 0, 0]).hull(1.4, 4.6, 4.6, [0, 0, 6.2], 'metal');
  }, (s) => say(k, s, { at: [0, 3.5, -8.15], rot: [12, 180, 0], size: [1.9, 1], text: 'PURR', fg: C.dark }));
}

/** Shopping bicycle propped on its stand; the basket has done the shopping. 17 long, front +z. */
export function bicycle(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const v = variant(o, at, 4), color = o.color ?? [C.red, C.sky, C.yellow, C.mint][v];
  put(k, `bicycle ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.in({ rot: [0, 0, 7] }, () => {
      const A: V3 = [0, 3.4, -5.2], F: V3 = [0, 3.4, 5.4], B: V3 = [0, 3.1, -0.8], S: V3 = [0, 8, -2.5], H: V3 = [0, 7.9, 3.4], J: V3 = [0, 6.5, 3.8]; const ring = (c: V3) => { b.torus(3.15, 0.27, c, '#43345f', { rot: [0, 0, 90], seg: 15, sides: 4 }).torus(2.8, 0.14, c, C.cream, { rot: [0, 0, 90], seg: 15 }).cyl(0.32, 0.9, [c[0] - 0.45, c[1], c[2]], C.steel, { mat: 'metal', rot: [0, 0, -90], sides: 6 }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4 + 0.3; b.bar([0, c[1] - Math.cos(a) * 2.8, c[2] - Math.sin(a) * 2.8], [0, c[1] + Math.cos(a) * 2.8, c[2] + Math.sin(a) * 2.8], 0.05, C.steel, { sides: 3 }); } }; ring(A); ring(F);
      b.bar(B, S, 0.33, color, g).bar(B, J, 0.36, color, g).tube([[0, 6.4, -2], [0, 5.5, 1], [0, 7.4, 3.5]], 0.26, color, { ...g, step: 1.4 }).bar(H, J, 0.45, C.cream, g).tube([J, [0, 5.3, 4.1], F], 0.27, color, { ...g, step: 1.6 }); for (const q of LR) b.bar([q * 0.42, B[1], B[2]], [q * 0.42, A[1], A[2]], 0.18, color, g).bar([0, 6.8, -2.2], [q * 0.42, A[1], A[2]], 0.16, color, g).bar([q * 0.5, B[1], B[2]], [q * 0.9, B[1] - q * 1.3, B[2] + q * 0.6], 0.16, C.steel, { mat: 'metal' }).box(0.9, 0.22, 0.7, [q * 1.35, B[1] - q * 1.35 - 0.1, B[2] + q * 0.6], C.dark);
      for (const [c, a0, a1] of [[A, -70, 95], [F, -40, 80]] as [V3, number, number][]) b.tube(Array.from({ length: 6 }, (_, i): V3 => { const a = ((a0 + ((a1 - a0) * i) / 5) * Math.PI) / 180; return [0, c[1] + Math.cos(a) * 3.65, c[2] - Math.sin(a) * 3.65]; }), 0.3, C.cream, { ...g, sides: 4, step: 1.6 });
      b.cyl(1, 0.2, [0.3, B[1], B[2]], C.brass, { mat: 'metal', rot: [0, 0, -90], sides: 11 }).bar(S, [0, 8.9, -2.75], 0.2, C.steel, { mat: 'metal' }).ball(1, [0, 9.2, -2.9], C.bark, { seg: 8, scale: [1, 0.42, 1.6] }).tube([[-2.8, 9.8, 1.2], [-2.5, 9.9, 2.4], [-1, 9.2, 3.2], [1, 9.2, 3.2], [2.5, 9.9, 2.4], [2.8, 9.8, 1.2]], 0.2, C.steel, { mat: 'metal', sides: 5, step: 1.2 }).bar(H, [0, 9.2, 3.2], 0.24, C.steel, { mat: 'metal' }); for (const q of LR) b.bar([q * 2.65, 9.85, 1.9], [q * 2.85, 9.75, 0.5], 0.32, C.bark, { sides: 6 }); b.ball(0.42, [1.5, 9.75, 2.9], C.brass, { mat: 'metal', seg: 6 });
      b.in({ at: [0, 6.8, 5.7] }, () => { b.cyl(1.7, 2.3, [0, 0, 0], C.rope, { mat: 'weave', r2: 2.2, sides: 4, flat: true, rot: 45, scale: [1.1, 1, 0.9] }).cyl(2.2, 0.36, [0, 2.05, 0], C.wood, { r2: 2.25, sides: 4, flat: true, rot: 45, scale: [1.12, 1, 0.92] }).bar([-0.7, 1.2, 0.3], [-1.9, 5, 1], 0.45, '#e2a04c', { sides: 7 }).ball(0.44, [-1.92, 5.05, 1.02], '#e2a04c', { seg: 6 }); fish(b, [0.7, 3, -0.1], [0, 12, -80], 4, C.sky); b.ball(0.62, [0.4, 2.3, 0.9], C.red, { seg: 7 }).ball(0.62, [-0.4, 2.3, -0.6], C.orange, { seg: 7 }); });
    });
    b.bar([-0.2, 3, -1.4], [-2, 0, -1.8], 0.17, C.steel, { mat: 'metal' }).hull(1, 8.8, 14, [-0.6, 0, 0], 'metal', [0, 0, 7]).hull(3, 2.6, 3, [-0.9, 6.9, 5.7]);
  });
}

// ----------------------------------------------------------------------------------------------------- market and cafe

/** Striped slab of roof cloth between two edges: `P(u, v)` as in skin; `n` strips, drawn on both sides. */
function stripes(b: Brush, P: (u: number, v: number) => V3, n: number, nv: number, colors: Hex[], mat: MatName = 'cloth'): void { for (let i = 0; i < n; i++) b.shape(skin((u, v) => P((i + u) / n, v), 1, nv), [0, 0, 0], colors[i % colors.length], { mat }); }
/** Row of scallops hanging from the origin along x. */
const scallops = (b: Brush, w: number, n: number, drop: number, colors: Hex[], first = 0): void => { const p = w / n; for (let i = 0; i < n; i++) b.shape(flat([[-p / 2, 0], [p / 2, 0], ...Array.from({ length: 6 }, (_, j): P2 => { const a = (-j / 5) * Math.PI; return [Math.cos(a) * p * 0.5, -drop * 0.5 + Math.sin(a) * drop * 0.5]; })]), [(i + 0.5) * p - w / 2, 0, 0], tone(colors[(i + first) % colors.length], -0.05), { mat: 'flap' }); };

type Goods = 'fish' | 'fruit' | 'cheese' | 'noodles' | 'yarn';
/** Market stall under a striped cloth roof (land on it; `bouncy` makes it a trampoline). 24 wide, 25 high, 15 deep, counter toward +z. */
export function foodStall(k: TrackKit, at: V3, o: PropOpts & { goods?: Goods; colors?: Hex[]; text?: string; bouncy?: boolean; light?: boolean } = {}): void {
  const goods = o.goods ?? (['fish', 'fruit', 'cheese', 'yarn', 'noodles'] as const)[variant(o, at, 5)], colors = o.colors ?? { fish: [C.blue, C.white], fruit: [C.green, C.cream], cheese: [C.amber, C.white], noodles: [C.red, C.cream], yarn: [C.rose, C.cream] }[goods], { bouncy = false } = o, text = o.text ?? { fish: 'FRESH FISH', fruit: 'FRUIT (WHY?)', cheese: 'MOUSE BAIT', noodles: 'LONG NOODLES', yarn: 'YARN BY THE METRE' }[goods];
  const roof = (u: number, v: number): V3 => { const z = (v - 0.5) * 18, r = 1 - Math.abs(v - 0.5) * 2; return [(u - 0.5) * 26, 18.6 + r * 5.6 - Math.sin(r * Math.PI) * (bouncy ? -0.7 : 0.6), -z]; };
  put(k, `stall ${goods} ${colors} ${bouncy}`, at, o, (b) => {
    const r = new Rng(`stall ${goods}`), g: Look = { mat: 'gloss' }, w = C.honey; for (const q of LR) for (const z of LR) b.box(0.8, z > 0 ? 19 : 19.4, 0.8, [q * 11.6, 0, z * 6.4], tone(w, -0.2)); for (const z of LR) b.box(24.6, 0.7, 0.7, [0, 18.3, z * 6.4], tone(w, -0.1)); b.bar([-13, 24, 0], [13, 24, 0], 0.35, tone(w, -0.2));
    stripes(b, roof, 11, 6, colors); for (const q of LR) b.shape(flat([[-8.9, 18.7], [8.9, 18.7], [0, 24.1]]), [q * 11.8, 0, 0], tone(colors[0], -0.1), { mat: 'cloth', rot: 90 });
    for (let i = 0; i < 4; i++) b.box(22.6, 1.72, 0.5, [r.range(-0.2, 0.2), 0.2 + i * 1.8, 5.4], tone(w, r.range(-0.16, 0.14))); for (const q of LR) b.box(0.5, 7.2, 9.6, [q * 11.2, 0.2, 0.8], tone(w, -0.12)); b.box(24.4, 0.7, 12, [0, 7.4, 1], tone(w, 0.1), { round: 0.25 });
    const slope = 14; b.in({ at: [0, 8.1, 1.4], rot: [slope, 0, 0] }, () => { const n = goods === 'noodles' ? 0 : 3; for (let i = 0; i < n; i++) b.in({ at: [(i - 1) * 7.5, 0, 0] }, () => {
      b.box(7, 1.5, 8.6, [0, 0, 0], goods === 'fish' ? '#d5ecf5' : tone(w, -0.2)).box(7.2, 0.6, 0.5, [0, 1.3, 4.2], tone(w, 0.12)).box(7.2, 0.6, 0.5, [0, 1.3, -4.2], tone(w, 0.12));
      if (goods === 'fish') { for (let j = 0; j < 4; j++) fish(b, [-2.5 + j * 1.7, 1.75 + (j & 1) * 0.25, r.range(-0.4, 0.4)], [90, (j % 3 === 1 ? 90 : -90) + r.range(-9, 9), 0], i === 1 ? 7.6 : 6, [['#6fa9cf', '#86b7dd'], ['#f08a7a', '#f3a48c'], ['#7fc0b8', '#a3b2e6']][i][j & 1], true); if (i !== 1) b.ball(0.8, [2.9, 2, 3], C.lime, { seg: 6 }).ball(0.8, [2.7, 2, -3], C.yellow, { seg: 6 }); }
      else if (goods === 'fruit' || goods === 'yarn') { const yarn = goods === 'yarn', c = yarn ? [[C.sky, C.blue], [C.pink, C.rose], [C.yellow, C.mint]][i] : [[C.orange, C.amber], [], ['#d8364a', '#e8574a']][i], m0 = yarn ? 2 : 3, p = 6.7 / m0, R = yarn ? 1.85 : 1.28;
        if (!yarn && i === 1) melons(b); else for (let a = 0; a < m0; a++) for (let e = 0; e < m0; e++) { const z = (e - (m0 - 1) / 2) * (8 / m0), q: V3 = [(a - (m0 - 1) / 2) * p + r.range(-0.1, 0.1), 1.3 + R * 0.55 + r.range(0, 0.3), z], t = c[(a + e) & 1]; b.ball(R, q, t, { seg: yarn ? 8 : e === 2 ? 7 : 6, rot: r.range(0, 60) }); if (yarn) b.in({ at: q, rot: r.range(0, 180) }, () => { for (const [x, k] of [[35, 0.6], [-50, -0.3]]) b.cyl(R * 1.05, 0.42, [0, -0.21, 0], tone(t, k), { sides: 8, open: true, rot: [x, 0, 0] }); }); else if (e === 2) b.box(0.16, 0.6, 0.16, [q[0], q[1] + R * 0.8, q[2]], C.bark, { rot: [0, 0, 20] }); } }
      else {
        const R = 2.9, paste = ['#ffcf5c', '#fff0b8', '#ffd980'][i], rind = [C.red, '#e8b066', C.white][i], cut = (from: number, to: number, x: number, z: number, yaw: number) => b.in({ at: [x, 1.4, z], rot: yaw }, () => { const n = Math.ceil((to - from) / 30), p: P2[] = [[0, 0], ...Array.from({ length: n + 1 }, (_, j): P2 => { const a = ((from + ((to - from) * j) / n) * Math.PI) / 180; return [Math.cos(a) * R, Math.sin(a) * R]; })]; b.extrude(p, 2.2, [0, 1.1, 0], paste, { rot: [-90, 0, 0] }).shape(G.cyl(R + 0.08, 2.24, { sides: n, arc: to - from, open: true }), [0, -0.02, 0], rind, { rot: from + 90 }); });
        cut(-20, 280, -0.3, -1, 0); cut(-20, 20, -2.6 + i * 0.3, 3, [30, 62, 40][i]); if (i === 0) for (const [x, y, r1] of [[0.9, 0.6, 0.3], [1.9, 1.3, 0.36], [2.3, 0.5, 0.22]]) b.cyl(r1, 0.12, [-0.3 + x * Math.cos(0.35) - 0.04, 1.4 + y, -1 + x * Math.sin(0.35) - 0.02], '#d9942c', { sides: 6, rot: [90, -20, 0] }); if (i === 1) { b.ball(1.1, [1.9, 2.2, 2.7], C.red, { ...g, seg: 9, squash: 0.85 }).ball(1.1, [2.4, 2.2, 0.8], C.red, { ...g, seg: 9, squash: 0.85 }); }
      }
    }); });
    if (goods === 'noodles') { b.cyl(2.8, 3.4, [-6.4, 8.1, 0.6], C.steel, { mat: 'metal', sides: 13, r2: 3 }).torus(3, 0.25, [-6.4, 11.5, 0.6], C.steel, { mat: 'metal', seg: 13 }).cyl(2.8, 0.1, [-6.4, 11.2, 0.6], '#f3d58c', { sides: 12, sunk: true }); for (let i = 0; i < 5; i++) b.tube([[-6.4 + Math.sin(i * 1.3) * 1.5, 11.2, 0.6 + Math.cos(i * 1.3) * 1.5], [-6.4 + Math.sin(i * 1.3) * 3.1, 12, 0.6 + Math.cos(i * 1.3) * 3.1], [-6.4 + Math.sin(i * 1.3) * 3.4, 9.4 - (i % 3), 0.6 + Math.cos(i * 1.3) * 3.4]], 0.2, '#ffe39a', { sides: 4, step: 1.1 }); for (let i = 0; i < 4; i++) b.lathe([[0.8, 0], [1.75, 1.2]], [7.6, 8.1 + i * 0.75, -1.6], [C.red, C.cream][i & 1], { ...g, sides: 10 }).lathe([[1.7, 1.2], [0.7, 0.1]], [7.6, 8.1 + i * 0.75, -1.6], tone(C.cream, -0.1), { sides: 10 }); for (const [x, z] of [[0.6, 3.2], [5, 3.6]]) { b.lathe([[0.8, 0], [1.9, 1.7]], [x, 8.1, z], C.red, { ...g, sides: 11 }).cyl(1.75, 0.1, [x, 9.5, z], '#f0b864', { sides: 11, sunk: true }).ball(0.5, [x + 0.5, 9.7, z], C.white, { seg: 6, squash: 0.5 }).bar([x - 0.6, 9.6, z - 0.2], [x - 2.6, 12, z - 1.6], 0.1, C.bark, { sides: 4 }).bar([x - 0.3, 9.6, z - 0.5], [x - 2.2, 12.1, z - 2], 0.1, C.bark, { sides: 4 }); } b.lathe([[0.55, 0], [0.55, 1.8], [0.24, 2.4], [0.24, 3], [0, 3]], [2.8, 8.1, -1.4], C.dark, { ...g, sides: 7 }).lathe([[0.55, 0], [0.55, 1.8], [0.24, 2.4], [0.24, 3], [0, 3]], [4.2, 8.1, -1.2], C.red, { ...g, sides: 7 }); }
    else b.bar([8.6, 18.3, 5], [8.6, 14.4, 5], 0.09, C.dark, { sides: 3 }).lathe([[0.2, 0], [1.5, 0.55]], [8.6, 13.2, 5], C.brass, { mat: 'metal', sides: 10 }).lathe([[1.45, 0.55], [0.2, 0.08]], [8.6, 13.2, 5], tone(C.brass, -0.3), { mat: 'metal', sides: 10 }).cyl(0.8, 0.5, [8.6, 14.9, 4.7], C.red, { ...g, rot: [90, 0, 0], sides: 10 });
    b.hull(24.4, 8.1, 12, [0, 0, 1]); for (const q of LR) for (const z of LR) b.hull(0.9, 18.5, 0.9, [q * 11.6, 0, z * 6.4]); b.feel(skin(roof, 1, 6), [0, 0, 0], bouncy ? { type: 'bounce', power: 30, foot: 'cloth', oneWay: true } : { type: 'road', foot: 'cloth', oneWay: true });
  }, (s) => { for (const q of LR) flutter(k, `stallflap ${colors} ${q}`, [0, 18.5, q * 9], q > 0 ? 0 : 180, (b) => scallops(b, 26, 11, 2, colors)); say(k, s, { at: [0, 4, 5.72], rot: [0, 0, 1], size: [15, 4.4], text, bg: C.cream, fg: tone(colors[0], -0.25), border: tone(colors[0], -0.1), shape: 'round' }); if (o.light) k.light([0, 16, 2], '#ffd987', { radius: 32 * s }); });
}

/** Two of them, one already opened to make sure that it is not a fish. */
function melons(b: Brush): void {
  const R = 2.05, rind = '#3f8a4c', g: Look = { mat: 'gloss' }; b.ball(R, [0.7, 2.6, -1.9], rind, { ...g, seg: 9 }); for (let i = 0; i < 6; i++) b.shape(skin((u, v) => { const y = v * 1.9 - 0.8, a = i * (TAU / 6) + (u - 0.5) * (0.42 * Math.cos(y)), q = Math.cos(y) * (R + 0.05); return [Math.sin(a) * q, Math.sin(y) * (R + 0.05), Math.cos(a) * q]; }, 1, 4), [0.7, 2.6, -1.9], '#a3d16a');
  b.in({ at: [-0.9, 2.6, 2.2], rot: [42, -12, 0] }, () => { b.ball(1.95, [0, 0, 0], rind, { ...g, seg: 9, part: 0.5, rot: [180, 0, 0] }).shape(flat(disc(1.95, 12)), [0, 0.02, 0], '#dff0b0', { rot: [-90, 0, 0] }).shape(flat(disc(1.6, 11)), [0, 0.08, 0], '#ea4e4e', { rot: [-90, 0, 0] }); for (let i = 0; i < 6; i++) b.shape(flat([[0, 0.2], [0.13, -0.1], [-0.13, -0.1]]), [Math.sin(i * 1.05) * 1.05, 0.13, Math.cos(i * 1.05) * 1.05], C.dark, { rot: [-90, i * 60, 0] }); });
}

/** Striped market umbrella to land on; `bouncy` ones are fat, stuffed and throw you up again. */
export function marketUmbrella(k: TrackKit, at: V3, o: PropOpts & { colors?: Hex[]; r?: number; bouncy?: boolean } = {}): void {
  const v = variant(o, at, 3), colors = o.colors ?? [[C.red, C.cream], [C.teal, C.yellow], [C.orange, C.white]][v], { r: R = 11, bouncy = false } = o, y = 16.4, rise = R * (bouncy ? 0.5 : 0.42), F = (t: number) => y + rise * (1 - t ** (bouncy ? 2.6 : 1.55)), P = (i: number, t: number): V3 => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(a) * R * t, F(t), Math.cos(a) * R * t]; };
  put(k, `umbrella ${colors} ${R} ${bouncy}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.lathe([[2.7, 0], [3, 0.7], [2.7, 1.6], [1.2, 2.2], [0.9, 3.4]], [0, 0, 0], colors[0], { ...g, sides: 11 }).cyl(3.04, 0.5, [0, 0.5, 0], colors[1 % colors.length], { ...g, sides: 11, open: true }).cyl(0.58, y + rise - 1, [0, 1, 0], C.honey, { sides: 7, sunk: true }).cyl(1, 1.1, [0, y - 3.4, 0], C.brass, { ...g, sides: 8 });
    if (bouncy) b.ball(1.5, [0, y + rise + 0.8, 0], colors[0], { ...g, seg: 8 }).torus(R * 0.99, 0.85, [0, y - 0.1, 0], colors[1 % colors.length], { ...g, seg: 16, sides: 5 }); else fish(b, [0.4, y + rise + 1.5, 0], [0, 0, 8], 4.6, C.brass, true);
    for (let i = 0; i < 8; i++) { const puff = bouncy ? 0.7 : 0.25; b.shape(skin((u, t) => { const p = P(i, 1 - t), q = P(i + 1, 1 - t), e = Math.sin(u * Math.PI) * puff * Math.sin(Math.min(1, (1 - t) * 1.6) * Math.PI * 0.5), m = ((i + 1) / 8) * TAU; return [p[0] + (q[0] - p[0]) * u + Math.sin(m) * e, p[1] + e * 0.6, p[2] + (q[2] - p[2]) * u + Math.cos(m) * e]; }, 2, bouncy ? 4 : 3), [0, 0, 0], colors[i % colors.length], { mat: 'cloth' }); if (i % 2) { const e = P(i, 1); b.bar([0, y - 2.6, 0], [e[0] * 0.55, F(0.55) - 0.4, e[2] * 0.55], 0.2, C.honey, { sides: 4, open: true }); } }
    b.drum(2.6, 1.8, [0, 0, 0]).drum(0.6, y, [0, 0, 0], 'wood').feel(G.lathe([1, 0.8, 0.5, 0.05].map((t): P2 => [R * t, F(t)]), { sides: 8 }), [0, 0, 0], bouncy ? { type: 'bounce', power: 30, foot: 'cloth', oneWay: true } : { type: 'road', foot: 'cloth', oneWay: true }, 22.5);
  }, bouncy ? undefined : () => { const L = 2 * R * Math.sin(Math.PI / 8), n = Math.max(2, Math.round(L / 2.8)); for (let i = 0; i < 8; i++) flutter(k, `umbrellaflap ${colors[(i + 7) % 8 % colors.length]} ${L} ${n}`, [Math.sin((i * TAU) / 8) * R * Math.cos(Math.PI / 8), y, Math.cos((i * TAU) / 8) * R * Math.cos(Math.PI / 8)], i * 45, (b) => scallops(b, L, n, 2.2, [colors[(i + 7) % 8 % colors.length]])); });
}

/** Round cafe table, 9 across, 7.5 high. `cloth` colour, or false; `setting`: what is on it. */
export function cafeTable(k: TrackKit, at: V3, o: PropOpts & { cloth?: Hex | false; setting?: 'coffee' | 'fish' | 'none' } = {}): void {
  const { cloth = C.red, setting = 'coffee' } = o, dye = cloth && cloth !== C.red ? cloth : '#ffffff', H = 7.5;
  put(k, `table ${cloth} ${setting}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.cyl(4.4, 0.8, [0, H - 0.8, 0], cloth ? C.cream : '#f7dfc0', { ...g, sides: 20 }).lathe([[1.3, 0.8], [0.8, 1.8], [0.62, 3.6], [0.74, 5.2], [1.7, 6.75]], [0, 0, 0], C.pine, { ...g, sides: 9 }); for (let i = 0; i < 3; i++) { const a = (i * 120 * Math.PI) / 180 + 0.5, c = Math.sin(a), e = Math.cos(a); b.tube([[c * 0.4, 1.5, e * 0.4], [c * 1.6, 1.6, e * 1.6], [c * 2.5, 0.8, e * 2.5], [c * 3.1, 0.55, e * 3.1]], 0.48, C.pine, { ...g, sides: 5, step: 1.1 }).in({ at: [c * 3.4, 0, e * 3.4], rot: 120 * i + 28.6 }, () => { b.ball(0.85, [0, 0.5, 0], C.cream, { seg: 7, scale: [1, 0.72, 1.1] }); for (const t of [-0.28, 0.28]) b.box(0.09, 0.5, 0.12, [t, 0.1, 0.84], C.dark); }); } if (!cloth) b.torus(4.4, 0.36, [0, H - 0.42, 0], C.brass, { ...g, seg: 20, sides: 5 });
    if (cloth) {
      const D = (v: number) => Math.max(0, ramp([[0, 0], [0.25, 0.62], [0.5, 0.68], [0.75, 0.84], [1, 1]], 1 - v) - 0.62) / 0.38, R = (v: number) => 4.6 * Math.min(1, (1 - v) / 0.25), sheet = skin((u, v) => { const a = u * TAU, e = D(v), r = R(v) + e * (0.45 + 0.42 * Math.cos(a * 7)); return [Math.sin(a) * r, H + 0.03 - e * (2.5 + 0.35 * Math.cos(a * 7 + 1.5)), Math.cos(a) * r]; }, 28, 4);
      for (let j = 0; j <= 4; j++) for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU, r = R(j / 4) + D(j / 4) * 2.7, q = (j * 29 + i) * 2; sheet.uv[q] = Math.sin(a) * r; sheet.uv[q + 1] = Math.cos(a) * r; } b.shape(sheet, [0, 0, 0], dye, { mat: 'gingham' }); // the checks lie flat on top and run down the sides
    }
    const y = H + 0.05; if (setting !== 'none') b.lathe([[0.5, 0], [0.75, 0.6], [0.35, 1.7], [0.45, 2]], [-0.6, y, -1.7], C.sky, { ...g, sides: 9 }); if (setting !== 'none') bloom(b, [-0.6, y + 1.6, -1.7], 1.9, C.rose, 0.4); if (setting !== 'none') bloom(b, [-0.7, y + 1.6, -1.8], 1.3, C.yellow, 2.4);
    if (setting === 'coffee') { const cup = (x: number, z: number, c: Hex) => b.lathe([[1.15, 0.12], [0.5, 0]].reverse() as P2[], [x, y, z], C.cream, { ...g, sides: 12 }).lathe([[1.15, 0.13], [0, 0.06]], [x, y, z], C.cream, { ...g, sides: 12 }).lathe([[0.42, 0.1], [0.72, 1]], [x, y, z], c, { ...g, sides: 10 }).cyl(0.66, 0.05, [x, y + 0.86, z], '#8a5638', { sides: 10 }).torus(0.32, 0.1, [x + 0.86, y + 0.6, z], c, { rot: [90, 0, 0], seg: 7 }); cup(1.6, 1.4, C.teal); cup(-2.2, 0.9, C.amber); b.box(1.5, 2.2, 0.08, [1.9, y, -1.4], C.cream, { rot: [-14, -28, 0] }).box(1.5, 2.2, 0.08, [2.05, y, -1.95], C.cream, { rot: [14, -28, 0] }); }
    if (setting === 'fish') { b.cyl(2.3, 0.2, [0.4, y, 0.7], C.white, { ...g, sides: 16, scale: [1.2, 1, 0.8] }); fishbone(b, [0.5, y + 0.4, 0.7], [-90, 12, 0], 4.2); b.bar([-2.9, y + 0.1, 1.8], [-2.2, y + 0.1, -0.2], 0.12, C.steel, { mat: 'metal', sides: 4 }); }
    b.drum(4.5, 0.7, [0, H - 0.65, 0], cloth ? 'cloth' : 'wood', 0, { sides: 12 }).drum(1.1, H - 0.7, [0, 0, 0]);
  });
}

/** Bentwood chair whose back has ears and whiskers. */
export function cafeChair(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; cushion?: Hex | false } = {}): void {
  const { color = C.pine } = o, cushion = o.cushion ?? [C.yellow, C.rose, C.sky][variant(o, at, 3)];
  put(k, `chair ${color} ${cushion}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.cyl(2.5, 0.6, [0, 4, 0], color, { ...g, sides: 13 }); for (const x of LR) b.bar([x * 1.5, 4.2, 1.5], [x * 2.1, 0, 2.2], 0.4, color, { ...g, r2: 0.28 });
    b.tube([[-2.1, 0, -2.4], [-1.8, 4.2, -1.8], [-2.25, 6.6, -2.2], [-2.35, 8.3, -2.6], [-2.1, 10.3, -3.1], [-1.2, 8.95, -2.85], [0, 8.75, -2.8], [1.2, 8.95, -2.85], [2.1, 10.3, -3.1], [2.35, 8.3, -2.6], [2.25, 6.6, -2.2], [1.8, 4.2, -1.8], [2.1, 0, -2.4]], 0.36, color, { ...g, step: 1.05, sides: 5 }).ball(0.62, [0, 6.95, -2.2], C.pink, { ...g, seg: 7, scale: [1.2, 0.9, 0.8] });
    for (const q of LR) for (const e of [-1, 0, 1]) b.bar([q * 0.3, 6.95 + e * 0.12, -2.3], [q * 2.25, 6.95 + e * 0.95, -2.35 - e * 0.15], 0.17, tone(color, 0.35), { sides: 4, open: true });
    if (cushion) { b.ball(1, [0, 4.75, 0], cushion, { seg: 10, scale: [2.4, 0.62, 2.4] }); for (const pad of PAW) b.shape(flat(move(pad, 0.85)), [0, 5.4, 0.2], tone(cushion, -0.4), { rot: [-90, 0, 0] }); for (const q of LR) b.cyl(0.34, 0.8, [q * 1.9, 3.4, 1.75], cushion, { r2: 0.12, sides: 5 }); }
    b.drum(2.4, 5, [0, 0, 0], cushion ? { type: 'soft', foot: 'cloth' } : 'wood').hull(4.4, 4.6, 0.6, [0, 4.6, -2.2], 'wood', [-9, 0, 0]);
  });
}

/** Trough of flowers for sills, steps and railings. Variants: 3 plantings. */
export function flowerBox(k: TrackKit, at: V3, o: PropOpts & { w?: number; color?: Hex } = {}): void {
  const { w = 12, color = C.clay } = o, v = variant(o, at, 3);
  put(k, `flowers ${w} ${color} ${v}`, at, o, (b) => {
    b.box(w, 2.6, 3, [0, 0, 0], color, { round: 0.25 }).box(w + 0.6, 0.6, 3.5, [0, 2.3, 0], tone(color, 0.16)).box(w - 0.2, 0.1, 3, [0, 2.86, 0], C.bark); planting(b, w - 1, 2.2, [0, 2.9, 0], v); b.hull(w + 0.4, 2.9, 3.4, [0, 0, 0], 'dirt');
  });
}
const PLANTS: Hex[][] = [[C.red, C.pink, C.white], [C.yellow, C.orange, C.white], [C.violet, C.sky, C.pink]];
/** Leaves with flowers above, some trailing over the front edge. */
function planting(b: Brush, w: number, d: number, at: V3, v: number): void {
  const r = new Rng(`plant${v}`), n = Math.max(2, Math.round(w / 2)); for (let i = 0; i < n; i++) { const x = at[0] + (i + 0.5) * (w / n) - w / 2; b.ball(1.25, [x, at[1] + 0.3, at[2] + r.range(-0.3, 0.3)], [C.green, '#5cae52', '#2f8a5c'][i % 3], { seg: 6, scale: [0.95, r.range(0.8, 1.15), 0.95] }); if (i % 2 === v % 2) b.ball(0.95, [x + 0.3, at[1] - 0.35, at[2] + d * 0.6], '#5cae52', { seg: 6, scale: [1.25, 1.05, 0.8] }).shape(petals(0.62), [x + 0.45, at[1] - 0.25, at[2] + d * 0.6 + 0.84], PLANTS[v][(i + 1) % 3], { mat: 'cloth', rot: [-14, 14, 0] }).shape(flat(disc(0.2, 5)), [x + 0.49, at[1] - 0.25, at[2] + d * 0.6 + 0.92], C.amber, { rot: [-14, 14, 0] }); bloom(b, [x, at[1] + 0.3, at[2] + r.range(-0.2, 0.5)], r.range(1.5, 2.8), PLANTS[v][i % 3], r.range(-0.6, 0.6)); }
}

// ---------------------------------------------------------------------------------------------- windows, doors, balconies

const SITTING: P2[] = [[-2.2, 0], [-2.4, 1.6], [-1.8, 3.1], [-1.3, 3.8], [-1.7, 4.6], [-1.6, 5.4], [-1.7, 6.9], [-0.7, 6.2], [0.7, 6.2], [1.7, 6.9], [1.6, 5.4], [1.7, 4.6], [1.3, 3.8], [1.8, 3.1], [2.4, 1.6], [2.2, 0]];
/** Somebody at the window, looking out. */
function watcher(b: Brush, at: V3, s: number, c: Hex = '#46305e'): void { b.in({ at, scale: s }, () => { b.shape(flat(SITTING), [0, 0, 0], c); for (const q of LR) b.shape(flat(disc(0.42, 7, 1.15)), [q * 0.72, 4.95, 0.08], C.yellow, { mat: 'glow' }).shape(flat(disc(0.12, 5, 2.8)), [q * 0.72, 4.95, 0.14], C.dark); }); }

/** Window with a pair of louvred shutters, for any wall (z = 0). `w`, `h` = the opening. `lit`, `flowers`, `cat` on the inside sill. */
export function shutters(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; color?: Hex; frame?: Hex; lit?: boolean; flowers?: boolean; cat?: boolean } = {}): void {
  const v = variant(o, at, 4), { w = 7, h = 10.5, color = [C.teal, C.green, C.rose, C.blue][v], frame = C.cream, lit = false, flowers = v % 2 === 0, cat = v === 1 } = o;
  put(k, `shutters ${w} ${h} ${color} ${frame} ${lit} ${flowers} ${cat} ${v}`, at, { solid: false, ...o }, (b) => {
    const y = flowers ? 1.6 : 0.8, pw = w / 2 - 0.25, ph = (h - 0.3) / 3; b.box(w + 2, 0.8, 2, [0, y - 0.8, 1], tone(frame, 0.2)).box(w + 1.3, h + 0.7, 0.5, [0, y, 0.25], frame).box(w + 2, 0.9, 1.1, [0, y + h + 0.6, 0.55], tone(frame, -0.1)); const glass = lit ? '#ffd97a' : '#86c6dc';
    for (const q of LR) for (let i = 0; i < 3; i++) b.shape(flat([[-pw / 2, 0], [pw / 2, 0], [pw / 2, ph - 0.3], [-pw / 2, ph - 0.3]]), [q * (pw / 2 + 0.17), y + 0.35 + i * ph, 0.54], tone(glass, i === 2 ? -0.12 : 0), { mat: lit ? 'glow' : 'gloss' }); if (cat) watcher(b, [w * 0.12, y + 0.3, 0.6], h * 0.098);
    const sw = w / 2 + 0.2, n = Math.round(h * 0.62); for (const q of LR) b.in({ at: [q * (w / 2 + 0.75), y + 0.2, 0.35], rot: [0, -q * [16, 9, 22, 12][v], q * [0, 0.8, -1.2, 0.5][v]] }, () => { for (const e of [0.35, sw - 0.35]) b.box(0.7, h, 0.45, [q * e, 0, 0.2], color, { mat: 'gloss' }); for (const e of [0, h * 0.46, h - 0.8]) b.box(sw - 1.3, 0.8, 0.42, [(q * sw) / 2, e, 0.2], tone(color, 0.08)); for (let i = 0; i < n; i++) { const e = 0.95 + (i + 0.4) * ((h - 1.9) / n); if (Math.abs(e - h * 0.46 - 0.3) > 0.7) b.box(sw - 1.3, 0.5, 0.2, [(q * sw) / 2, e, 0.2], tone(color, -0.14), { rot: [28, 0, 0] }); } });
    if (flowers) { b.box(w + 1, 1.8, 2.2, [0, y - 1.6, 1.9], C.clay, { round: 0.2 }); planting(b, w, 1.6, [0, y + 0.1, 1.9], v % 3); }
  });
}

/** Front door on `n` steps: lamp, letters, cat flap (occupied), and a mat that means it. Back at z = 0; the steps climb toward the wall. */
export function doorSteps(k: TrackKit, at: V3, o: PropOpts & { n?: number; color?: Hex; frame?: Hex; mat?: string; light?: boolean } = {}): void {
  const v = variant(o, at, 4), { n = 3, color = [C.red, C.teal, C.amber, C.violet][v], frame = C.cream } = o, H = n * 1.5, D = 4.4, mat = o.mat ?? ['GO AWAY', 'WIPE PAWS', 'NOT TODAY', 'OH. YOU.'][v];
  put(k, `door ${n} ${color} ${frame} ${v}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; for (let i = 0; i < n; i++) b.box(13 + (n - 1 - i) * 0.5, 1.5, D + (n - 1 - i) * 2.2, [0, i * 1.5, (D + (n - 1 - i) * 2.2) / 2], tone(C.cream, i % 2 ? -0.13 : -0.05), { round: 0.18 }); const arch = (w: number, h: number): P2[] => [[-w, 0], [w, 0], ...Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 8) * Math.PI; return [Math.cos(a) * w, h + Math.sin(a) * w * 0.8]; })];
    b.extrude(arch(5.1, 15), 0.9, [0, H, 0.45], frame).extrude(arch(3.9, 15), 0.3, [0, H, 0.85], tone(color, -0.5)).box(7.6, 14.9, 0.5, [0, H, 0.95], color, g).shape(flat(arch(3.5, 0).slice(2)), [0, H + 15.4, 1.02], '#ffdf8a', { mat: 'glow' }); for (const a of [45, 90, 135]) b.bar([0, H + 15.4, 1.05], [Math.cos((a * Math.PI) / 180) * 3.5, H + 15.4 + Math.sin((a * Math.PI) / 180) * 2.8, 1.05], 0.14, frame, { sides: 4 }); b.box(7.8, 0.5, 0.9, [0, H + 14.9, 0.95], frame);
    for (const q of LR) b.box(2.7, 4.6, 0.25, [q * 1.75, H + 8.9, 1.25], tone(color, 0.14), { ...g, round: 0.1 }); b.box(6.2, 1.2, 0.25, [0, H + 6.9, 1.25], tone(color, 0.14), g).box(2.3, 0.6, 0.2, [0, H + 7.2, 1.4], C.brass, { mat: 'metal' }).ball(0.5, [2.9, H + 6.2, 1.7], C.brass, { mat: 'metal', seg: 8 }).torus(0.62, 0.14, [0, H + 11.4, 1.55], C.brass, { mat: 'metal', rot: [90, 0, 0], seg: 10, sides: 4 });
    b.box(4.4, 4.8, 0.3, [0, H + 0.7, 1.25], C.white, { round: 0.12 }).box(3.5, 3.8, 0.1, [0, H + 1.1, 1.42], C.dark); for (const q of LR) b.cyl(0.34, 0.1, [q * 0.75, H + 2.9, 1.5], C.yellow, { mat: 'glow', sides: 7, rot: [90, 0, 0], scale: [1, 1, 0.8] }).cyl(0.1, 0.12, [q * 0.75, H + 2.9, 1.52], C.dark, { sides: 4, rot: [90, 0, 0], scale: [1, 1, 2.4] }); b.ball(0.62, [0.5, H + 1.25, 1.9], '#f3a55a', { seg: 7, scale: [1, 0.75, 1.3] });
    b.bar([4.4, H + 13.4, 0.8], [4.4, H + 13.4, 2.2], 0.2, C.iron).cyl(0.75, 1.5, [4.4, H + 11.7, 2.2], '#ffe08a', { mat: 'glow', r2: 0.95, sides: 6 }).cyl(1.25, 0.9, [4.4, H + 13.2, 2.2], C.iron, { ...g, r2: 0.2, sides: 6 }); for (const [x, z, f] of [[-4.9, 2.6, 1], [-5.6, 1.4, 0.35]]) { b.lathe([[0.55, 0], [0.55, 1.5], [0.3, 2.1], [0.32, 2.5], [0, 2.5]], [x, H, z], f === 1 ? C.white : '#cfe8ee', { ...g, sides: 8 }).cyl(0.36, 0.2, [x, H + 2.45, z], C.red, { sides: 8 }); }
    b.box(6.4, 0.22, 3, [0, H, 2.7], C.bark).hull(12.4, 19.5, 1.1, [0, H, 0.55]).hull(13, H, D, [0, 0, D / 2], 'stone'); if (n > 1) b.feel(G.wedge(13, H, (n - 1) * 2.2 + 1.1), [0, 0, D + ((n - 1) * 2.2 + 1.1) / 2 - 1.1], 'stone', 180);
  }, (s) => { say(k, s, { at: [0, H + 0.24, 2.7], rot: [-90, 0, 0], size: [5.8, 2.3], text: mat, fg: C.cream }); say(k, s, { at: [-4.5, H + 10.6, 0.96], size: [1.3, 1.6], text: String([9, 7, 4, 3][v]), font: 'serif', fg: C.dark }); if (o.light) k.light([4.4, H + 12, 4], '#ffd987', { radius: 30 * s }); });
}

/**
 * Balcony. `at` = on the wall, at the height of its floor; it reaches out along +z. `door` adds a glazed door behind, `flowers` a trough on the rail, `rail`
 * lets cats grind along the handrail. The railing is 7 high.
 */
export function balcony(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; kind?: 'iron' | 'wood'; color?: Hex; door?: boolean; flowers?: boolean; rail?: boolean } = {}): void {
  const v = variant(o, at, 3), { w = 18, d = 7, kind = 'iron', door = true, flowers = true } = o, color = o.color ?? (kind === 'iron' ? C.pine : C.wood), x = w / 2 - 0.4, z = d - 0.4, H = 7;
  put(k, `balcony ${w} ${d} ${kind} ${color} ${door} ${flowers} ${v}`, at, o, (b) => {
    const g: Look = { mat: kind === 'iron' ? 'gloss' : 'paint' }; b.box(w + 0.6, 0.9, d + 0.3, [0, -0.9, d / 2 + 0.15], kind === 'iron' ? C.cream : tone(color, 0.15), { round: 0.2 }); for (const q of LR) b.side([[0, -0.9], [d * 0.8, -0.9], [d * 0.8, -1.8], [d * 0.45, -2.6], [d * 0.2, -4.4], [0.9, -5.6], [0, -5.8]], 1.1, [q * w * 0.34, 0, 0], kind === 'iron' ? color : tone(color, -0.2), g);
    for (const [px, pz] of [[-x, z], [x, z]]) b.box(0.7, H + 0.4, 0.7, [px, 0, pz], color, g).ball(0.55, [px, H + 0.8, pz], kind === 'iron' ? C.brass : C.red, { ...g, seg: 7 }); b.box(w - 0.4, 0.5, 0.8, [0, H - 0.4, z], color, g); for (const q of LR) b.box(0.8, 0.5, d - 0.4, [q * x, H - 0.4, d / 2], color, g);
    const n = Math.max(3, Math.round(w / 1.7)), m0 = Math.max(2, Math.round(d / 1.9)); if (kind === 'iron') { for (let i = 1; i < n; i++) b.box(0.26, H - 0.4, 0.26, [(i / n) * 2 * x - x, 0, z], color); for (const q of LR) for (let i = 0; i < m0; i++) b.box(0.26, H - 0.4, 0.26, [q * x, 0, ((i + 0.5) / m0) * (d - 0.6)], color); b.box(w - 0.6, 0.35, 0.4, [0, 1, z], color, g).torus(1.5, 0.2, [0, 3.7, z + 0.1], C.brass, { ...g, rot: [90, 0, 0], seg: 14, sides: 4 }); }
    else { const c = Math.round(w / 2.5); for (let i = 0; i < c; i++) b.extrude([[-1, 0], [1, 0], [1, 2.4], [0.55, 3.2], [1, 4], [1, 6.2], [0, 7], [-1, 6.2], [-1, 4], [-0.55, 3.2], [-1, 2.4]].map(([a, e]): P2 => [a * ((w - 1.6) / c / 2) * 0.94, e * 0.9]), 0.4, [(i + 0.5) * ((w - 1.6) / c) - w / 2 + 0.8, 0.3, z + 0.1], tone(color, i % 2 ? 0.14 : -0.06)); for (const q of LR) for (const e of [1.2, 3.6]) b.box(0.4, 1.4, d - 0.8, [q * x, e, d / 2], tone(color, 0.05)); }
    if (door) { b.box(8.6, 16.6, 0.6, [0, 0, 0.3], C.cream); for (const q of LR) for (let i = 0; i < 3; i++) b.shape(flat([[-1.6, 0], [1.6, 0], [1.6, 4.4], [-1.6, 4.4]]), [q * 1.95, 1 + i * 5, 0.64], i === 2 ? '#a5dbe8' : '#86c6dc', { mat: 'gloss' }); b.box(9.8, 1, 1.2, [0, 16.6, 0.6], tone(C.cream, -0.1)); for (const q of LR) b.box(4, 15.8, 0.4, [q * 6.5, 0.4, 0.35], [C.rose, C.teal, C.amber][v], { ...g, rot: [0, -q * 8, 0] }); }
    if (flowers) { b.box(w * 0.55, 1.9, 2, [0, H - 2, z + 1.3], C.clay, { round: 0.2 }); planting(b, w * 0.5, 1.5, [0, H - 0.2, z + 1.4], v); }
    b.hull(w + 0.6, 0.9, d + 0.3, [0, -0.9, d / 2 + 0.15], 'wood').hull(w, H + 0.1, 0.6, [0, 0, z], 'metal'); for (const q of LR) b.hull(0.6, H + 0.1, d, [q * x, 0, d / 2], 'metal');
  }, () => { if (o.rail) k.rail([[-x, H + 0.1, 0.4], [-x, H + 0.1, z], [x, H + 0.1, z], [x, H + 0.1, 0.4]], { straight: true }); });
}

// ------------------------------------------------------------------------------------------------ stretched between two points

/** Points along a slack line; `sag` = how far its middle hangs below the straight one. */
function slack(a: V3, b: V3, sag: number, n: number): V3[] { return Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }); }
const span = (a: V3, b: V3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
interface Line { sag?: number; scale?: number; rail?: boolean; color?: Hex }
function line(k: TrackKit, a: V3, b: V3, o: Line, r: number, color: Hex, sagK: number): (t: number) => V3 {
  const sag = o.sag ?? span(a, b) * sagK, n = Math.max(4, Math.min(24, Math.round(span(a, b) / 5))), P = slack(a, b, sag, n); new Brush(k).shape(G.tube(P, r, { sides: 4, straight: true }), [0, 0, 0], color); if (o.rail) k.rail(P.map((p): V3 => [p[0], p[1] + r, p[2]]));
  return (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t];
}

/** Black cable between two poles. `rail: true` = cats can run along it. `birds` sit on it. `scale` = thickness of the cable and size of the birds; `sag` is measured like the points. */
export function cable(k: TrackKit, a: V3, b: V3, o: Line & { birds?: number; seed?: number } = {}): void {
  const s = o.scale ?? 1, P = line(k, a, b, o, 0.16 * s, o.color ?? C.dark, 0.06), r = new Rng(`cable${o.seed ?? Math.round(a[0] + b[2])}`), yaw = (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI; for (let i = 0; i < (o.birds ?? 0); i++) bird(k, P(r.range(0.12, 0.88)), { kind: r.pick(['pigeon', 'sparrow', 'sparrow', 'gull']), rot: yaw + (r.chance(0.5) ? 90 : -90) + r.range(-20, 20), scale: s });
}

/** Fat coloured bulbs on a wire from a to b. */
export function stringLights(k: TrackKit, a: V3, b: V3, o: Line & { count?: number; colors?: Hex[]; light?: boolean } = {}): void {
  const s = o.scale ?? 1, n = o.count ?? Math.max(3, Math.round(span(a, b) / (4.5 * s))), colors = o.colors ?? ['#ffd36a', '#ff8f6b', '#8fe0c0', '#ff9ec0', '#9fc8ff'], P = line(k, a, b, o, 0.14 * s, o.color ?? C.dark, 0.09);
  for (const c of new Set(colors)) k.prop(`st bulb ${c}`, () => { const q = new Brush(k); q.cyl(0.46, 0.95, [0, -0.85, 0], C.dark, { sides: 6 }).lathe([[0, -3.2], [0.7, -2.95], [1.05, -2.2], [0.85, -1.45], [0.42, -0.8]], [0, 0, 0], c, { mat: 'glow', sides: 8 }); });
  for (let i = 0; i < n; i++) k.place(`st bulb ${colors[i % colors.length]}`, { at: P((i + 0.5) / n), rot: [((i * 37) % 17) - 8, i * 77, ((i * 53) % 19) - 9], scale: s, solid: false }); if (o.light) k.light(P(0.5), '#ffd99a', { radius: Math.min(60, span(a, b) * sizeNow(k)) * 0.8, intensity: 0.8 });
}

/** Fluttering flags on a string: triangles, fish hung by the tail, or cats' heads. */
export function bunting(k: TrackKit, a: V3, b: V3, o: Line & { count?: number; colors?: Hex[]; kind?: 'flags' | 'fish' | 'cats' } = {}): void {
  const s = o.scale ?? 1, { kind = 'flags', colors = [C.red, C.yellow, C.teal, C.pink, C.white, C.blue] } = o, L = span(a, b), n = o.count ?? Math.max(3, Math.round(L / (3.9 * s))), P = line(k, a, b, o, 0.1 * s, o.color ?? C.cream, 0.08), yaw = (Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180) / Math.PI;
  for (const c of new Set(colors)) k.prop(`st flag ${kind} ${c}`, () => { const q = new Brush(k), f: Look = { mat: 'flap' };
    if (kind === 'flags') q.shape(skin((u, v) => [(u - 0.5) * 3 * v, (v - 1) * 3.9, Math.sin((1 - v) * 3) * 0.2], 2, 3), [0, 0, 0], c, f).shape(skin((u, v) => [(u - 0.5) * 3.04 * (0.86 + v * 0.14), (v - 1) * 0.55, 0.03], 1, 1), [0, 0, 0], tone(c, 0.55), f);
    else if (kind === 'fish') { q.shape(flat([[-0.9, 0], [0.9, 0], [0.32, -1.1], [1.05, -2.2], [1.1, -3.3], [0.6, -4.3], [0, -4.9], [-0.6, -4.3], [-1.1, -3.3], [-1.05, -2.2], [-0.32, -1.1]]), [0, 0, 0], c, f); for (const z of LR) { q.shape(flat(disc(0.3, 7)), [0.4, -3.8, z * 0.07], C.white, f).shape(flat(disc(0.14, 5)), [0.4, -3.86, z * 0.1], C.dark, f); for (const y of [-2, -2.75]) q.shape(flat([[-0.68, 0.18], [0.68, 0.18], [0, -0.22]]), [0, y, z * 0.07], tone(c, 0.5), f); } }
    else { q.shape(flat([[-1.5, 0], [-0.75, -0.9], [0.75, -0.9], [1.5, 0], [1.62, -1.9], [1.2, -3], [0.5, -3.4], [-0.5, -3.4], [-1.2, -3], [-1.62, -1.9]]), [0, 0, 0], c, f); for (const z of LR) { for (const e of LR) q.shape(flat(disc(0.22, 6, 1.4)), [e * 0.62, -1.85, z * 0.07], C.dark, f); q.shape(flat([[-0.25, -2.35], [0.25, -2.35], [0, -2.65]]), [0, 0, z * 0.07], C.rose, f); } } });
  for (let i = 0; i < n; i++) { const p = P((i + 0.5) / n), e = 0.5 / n, q0 = P((i + 0.5) / n - e), q1 = P((i + 0.5) / n + e); k.place(`st flag ${kind} ${colors[i % colors.length]}`, { at: p, rot: [0, yaw, (Math.atan2(q1[1] - q0[1], Math.hypot(q1[0] - q0[0], q1[2] - q0[2])) * 180) / Math.PI], scale: s, solid: false }); }
}

/** Limp cloth panel: `xl`, `xr` = its left and right edge at height share v (1 = top), from y0 down to y1. Folds deepen from the top to the hem of the whole piece (`hang`). */
const panel = (y0: number, y1: number, xl: (v: number) => number, xr: (v: number) => number, o: { nu?: number; nv?: number; fold?: number; z?: number; hang?: P2 } = {}): Shape => { const { nu = 4, nv = 4, fold = 0.3, z = 0, hang = [y0, y1] } = o; return skin((u, v) => { const x = xl(v) + (xr(v) - xl(v)) * u, y = y1 + (y0 - y1) * v, d = Math.min(1, Math.max(0, (hang[0] - y) / (hang[0] - hang[1]))); return [x, y, z + Math.sin(x * 2.3 + y * 0.35) * fold * d ** 0.7]; }, nu, nv); };
const flatTo = (x: number) => (): number => x, slope = (a: number, c: number) => (v: number): number => c + (a - c) * v;
type Garment = { w: number; draw: (b: Brush, c: Hex, r: Rng) => void };
/** The wash. Origins on the line, z toward the street; `w` = the room each takes. */
const WASH: Record<string, Garment> = {
  shirt: { w: 9, draw(b, c) { const f: Look = { mat: 'flap' }; b.shape(panel(0, -7.8, slope(-2.6, -2.9), slope(2.6, 2.9)), [0, 0, 0], c, f); for (const q of LR) b.shape(panel(-0.1, -5.2, (v) => q * (q > 0 ? 2.3 + (1 - v) * 1.5 : 4 + (1 - v) * 0.9) , (v) => q * (q > 0 ? 4 + (1 - v) * 0.9 : 2.3 + (1 - v) * 1.5), { nu: 2 }), [0, 0, -0.05], tone(c, -0.12), f); for (const z of LR) b.shape(flat([[-1.1, 0.15], [1.1, 0.15], [0, -1.6]]), [0, 0, z * 0.12], tone(c, 0.6), f); for (let i = 0; i < 4; i++) b.shape(flat(disc(0.16, 5)), [0, -2.3 - i * 1.4, 0.36], tone(c, 0.7), f); b.shape(flat([[-0.8, 0], [0.8, 0], [0.8, -1.3], [0, -1.7], [-0.8, -1.3]]), [1.4, -2.3, 0.3], tone(c, 0.18), f); } },
  breton: { w: 9, draw(b) { const f: Look = { mat: 'stripes', uvRot: 90 }; b.shape(panel(0, -7.2, slope(-2.5, -2.8), slope(2.5, 2.8)), [0, 0, 0], '#ffffff', f); for (const q of LR) b.shape(panel(-0.1, -4.8, (v) => q * (q > 0 ? 2.2 + (1 - v) * 1.6 : 3.9 + (1 - v)), (v) => q * (q > 0 ? 3.9 + (1 - v) : 2.2 + (1 - v) * 1.6), { nu: 2 }), [0, 0, -0.05], '#f6e6e0', f); for (const z of LR) b.shape(flat([[-1.4, 0.1], [1.4, 0.1], [0.8, -0.7], [-0.8, -0.7]]), [0, 0, z * 0.1], C.red, { mat: 'flap' }); } },
  trousers: { w: 6, draw(b, c) { const f: Look = { mat: 'flap' }; b.shape(panel(0, -2.6, flatTo(-2), flatTo(2), { fold: 0.12 }), [0, 0, 0], c, f); for (const q of LR) b.shape(panel(-2.5, -9.6, q > 0 ? slope(0.12, 0.5) : slope(-2, -2.4), q > 0 ? slope(2, 2.4) : slope(-0.12, -0.5), { nu: 3, z: q * 0.12 }), [0, 0, 0], tone(c, q * 0.06), f); for (const z of LR) b.shape(flat([[-2.02, 0.08], [2.02, 0.08], [2.02, -0.55], [-2.02, -0.55]]), [0, 0, z * 0.14], tone(c, -0.3), f); b.shape(panel(-7.2, -8.8, flatTo(0.6), flatTo(2), { nu: 2, nv: 2 }), [0, 0, 0.25], tone(c, 0.5), f); } },
  socks: { w: 5.4, draw(b, c) { const f: Look = { mat: 'flap' }; for (const [x, t] of [[-1.5, 0], [1.1, 3]]) b.in({ at: [x, 0, 0], rot: [0, 0, t] }, () => { const s = [[-0.62, 0.1], [0.62, 0.1], [0.62, -2.9], [0.85, -3.4], [1.9, -3.7], [2.1, -4.4], [1.6, -4.9], [0.2, -4.8], [-0.62, -4]] as P2[]; b.shape(flat(s), [0, 0, 0], c, f); for (const z of LR) { b.shape(flat([[-0.65, 0.12], [0.65, 0.12], [0.65, -0.7], [-0.65, -0.7]]), [0, 0, z * 0.05], C.white, f).shape(flat([[1.45, -3.55], [1.9, -3.7], [2.1, -4.4], [1.6, -4.9], [1.3, -4.88]]), [0, 0, z * 0.05], C.white, f).shape(flat([[-0.62, -1.3], [0.62, -1.3], [0.62, -1.8], [-0.62, -1.8]]), [0, 0, z * 0.05], C.white, f); } if (t) b.shape(flat(disc(0.32, 6)), [1.5, -4.2, 0.1], C.pink, f); }); } },
  sheet: { w: 13, draw(b, c) { const f: Look = { mat: 'flap' }, B: [number, number, Hex][] = [[0.05, -8, c], [-8, -8.5, C.white], [-8.5, -9, tone(c, -0.35)], [-9, -9.5, C.white], [-9.5, -10.2, c]]; for (const [y0, y1, t] of B) b.shape(panel(y0, y1, flatTo(-5.6), flatTo(5.6), { nu: 11, nv: y0 > 0 ? 4 : 1, fold: 0.55, z: 0.12, hang: [0, -10.2] }), [0, 0, 0], t, f); b.shape(panel(0.05, -5.6, flatTo(-5.5), flatTo(5.5), { nu: 9, nv: 3, fold: 0.45, z: -0.16 }), [0, 0, 0], tone(c, -0.12), f); } },
  towel: { w: 6, draw(b, c) { for (let i = 0; i < 7; i++) b.shape(panel(i ? -i * 1.15 : 0.05, -(i + 1) * 1.15, flatTo(-2.2), flatTo(2.2), { nu: 5, nv: 1, fold: 0.3, hang: [0, -8.05] }), [0, 0, 0.05], i & 1 ? C.white : c, { mat: 'flap' }); for (let i = 0; i < 7; i++) b.shape(flat([[-0.16, 0], [0.16, 0], [0, -0.9]]), [i * 0.7 - 2.1, -8, 0.05 + Math.sin((i * 0.7 - 2.1) * 2.3 - 2.8) * 0.3], C.cream, { mat: 'flap' }); } },
  boxers: { w: 6, draw(b, c) { const f: Look = { mat: 'flap' }; b.shape(panel(0, -2.4, slope(-2.1, -2.4), slope(2.1, 2.4), { fold: 0.1, nv: 2 }), [0, 0, 0], c, f); for (const q of LR) b.shape(panel(-2.3, -4.4, q > 0 ? flatTo(0.1) : slope(-2.4, -2.8), q > 0 ? slope(2.4, 2.8) : flatTo(-0.1), { nu: 3, nv: 2 }), [0, 0, 0], c, f); for (const z of LR) { b.shape(flat([[-2.14, 0.1], [2.14, 0.1], [2.14, -0.6], [-2.14, -0.6]]), [0, 0, z * 0.14], C.white, f); for (const [x, y] of [[-1.4, -1.7], [0.3, -1.3], [1.6, -2.2], [-0.4, -3], [1.2, -3.7], [-1.8, -3.6]]) b.shape(flat([[-0.42, 0.18], [-0.2, 0.36], [0, 0.18], [0.2, 0.36], [0.42, 0.18], [0.3, -0.12], [0, -0.42], [-0.3, -0.12]]), [x, y, z * 0.3], C.red, f); } } },
  dress: { w: 7.4, draw(b, c) { const f: Look = { mat: 'flap' }; b.shape(panel(0, -3.6, slope(-1.7, -1.5), slope(1.7, 1.5), { fold: 0.1, nv: 2 }), [0, 0, 0], c, f).shape(panel(-3.5, -9.8, slope(-1.5, -3.6), slope(1.5, 3.6), { nu: 7, fold: 0.6 }), [0, 0, 0], tone(c, 0.1), f).shape(panel(-9.6, -10.4, slope(-3.58, -3.7), slope(3.58, 3.7), { nu: 7, nv: 1, fold: 0.6 }), [0, 0, 0.02], C.white, f); for (const z of LR) b.shape(flat([[-1.55, -3.2], [1.55, -3.2], [1.55, -4], [-1.55, -4]]), [0, 0, z * 0.2], C.white, f).shape(flat([[-0.9, 0.1], [0.9, 0.1], [0.5, -1], [-0.5, -1]]), [0, 0, z * 0.08], C.white, f); } },
  // black jumper, white cat: a law of nature
  jumper: { w: 10, draw(b, _, r) { const f: Look = { mat: 'knit' }, c = '#5a4a86'; b.shape(panel(0, -7.4, slope(-2.9, -3.1), slope(2.9, 3.1), { fold: 0.26 }), [0, 0, 0], c, f); for (const q of LR) b.shape(panel(-0.1, -6.4, (v) => q * (q > 0 ? 2.5 + (1 - v) * 1.3 : 4.5 + (1 - v) * 0.7), (v) => q * (q > 0 ? 4.5 + (1 - v) * 0.7 : 2.5 + (1 - v) * 1.3), { nu: 2 }), [0, 0, -0.06], tone(c, -0.12), f); for (const z of LR) b.shape(flat([[-1.5, 0.2], [1.5, 0.2], [1, -0.8], [-1, -0.8]]), [0, 0, z * 0.12], tone(c, 0.2), f); for (let i = 0; i < 64; i++) { const x = i < 50 ? r.range(-2.7, 2.7) : (r.chance(0.5) ? 1 : -1) * r.range(3.4, 4.6), y = r.range(-7, -1), a = r.range(0, Math.PI), l = r.range(0.4, 0.8), z = r.chance(0.62) ? 0.5 : -0.5, q = r.range(-0.24, 0.24); b.shape(flat([[-Math.cos(a) * l, -Math.sin(a) * l], [Math.sin(a) * (q + 0.09), -Math.cos(a) * (q + 0.09)], [Math.cos(a) * l, Math.sin(a) * l], [Math.sin(a) * (q - 0.09), -Math.cos(a) * (q - 0.09)]]), [x, y, z], r.pick([C.white, C.white, '#f5b26a']), { mat: 'flap' }); } } },
  // four sleeves and a hole for the tail
  catJumper: { w: 6.6, draw(b, c) { const f: Look = { mat: 'knit' }; b.shape(panel(0, -3.4, flatTo(-2.4), flatTo(2.4), { fold: 0.15, nv: 2 }), [0, 0, 0], c, f); for (const x of [-2.1, -1, 1, 2.1]) b.shape(panel(-3.2, -5.4, flatTo(x - 0.45), flatTo(x + 0.45), { nu: 1, nv: 2, z: Math.abs(x) > 1.5 ? 0.25 : -0.2 }), [0, 0, 0], tone(c, -0.15), f).shape(panel(-5.2, -5.8, flatTo(x - 0.5), flatTo(x + 0.5), { nu: 1, nv: 1, z: Math.abs(x) > 1.5 ? 0.27 : -0.18 }), [0, 0, 0], C.white, f); for (const z of LR) b.shape(flat([[2.2, 0.3], [3.3, 0.3], [3.3, -1.9], [2.2, -1.9]]), [0, 0, z * 0.08], C.white, f).shape(flat([[-0.9, 0.3], [-0.5, 0.75], [0, 0.35], [0.5, 0.75], [0.9, 0.3], [0, -0.9]]), [-0.2, -1.7, z * 0.3], C.red, { mat: 'flap' }); } },
  // Mister Flopsy has had his bath
  plush: { w: 5, draw(b) { const c = '#f3b562', f: Look = { mat: 'swing' }; b.ball(1.25, [0, -1.9, 0], c, { ...f, seg: 9 }).ball(1.1, [0, -4, 0], c, { ...f, seg: 9, scale: [1, 1.2, 0.8] }).ball(0.62, [0, -4, 0.55], C.cream, { ...f, seg: 7 }).ball(0.18, [0, -1.95, 1.24], C.rose, { ...f, seg: 5 }); for (const q of LR) b.cyl(0.62, 1.7, [q * 0.8, -1.4, 0], c, { ...f, r2: 0.08, sides: 5, rot: [0, 0, -q * 9] }).bar([q * 0.8, -3.2, 0.1], [q * 1.75, -4.7, 0.3], 0.34, c, f).bar([q * 0.5, -5, 0], [q * 0.75, -6.7, 0.2], 0.4, c, f).ball(0.44, [q * 0.76, -6.8, 0.3], C.cream, { ...f, seg: 6 }).cyl(0.17, 0.1, [q * 0.45, -1.7, 1.12], C.dark, { ...f, sides: 6, rot: [90, 0, 0] }); b.tube([[0, -4.8, -0.7], [0.8, -5.4, -1.3], [1.9, -5.1, -1.3], [2.2, -4.1, -1.2]], 0.26, c, { ...f, sides: 5, step: 0.8 }); } },
};
/**
 * Laundry day. `clothes` = how many pieces (default: as many as fit), chosen by `seed`; or name them in `items`: shirt, breton, trousers, socks, sheet,
 * towel, boxers, dress, jumper (dark, with cat hair), catJumper, plush. `rail: true` lets cats run along the line.
 */
export function washingLine(k: TrackKit, a: V3, b: V3, o: Line & { clothes?: number; items?: (keyof typeof WASH)[]; seed?: number } = {}): void {
  const s = o.scale ?? 1, L = span(a, b), r = new Rng(`wash${o.seed ?? Math.round(a[0] * 3 + b[2] * 5)}`), P = line(k, a, b, o, 0.11 * s, o.color ?? C.white, 0.05), yaw = (Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180) / Math.PI, dyes: Hex[] = [C.sky, C.pink, C.yellow, C.mint, C.white, C.orange, C.teal];
  let pick: string[] = o.items ?? []; if (!pick.length) { const bag: string[] = []; let room = L / s - 4; while (pick.length < (o.clothes ?? 99)) { if (!bag.length) bag.push(...r.shuffle(['jumper', 'socks', 'shirt', 'sheet', 'catJumper', 'trousers', 'breton', 'boxers', 'plush', 'towel', 'dress', 'socks'])); const g = bag.pop() as string; if (WASH[g].w > room) { if (room < 5 || !bag.length) break; continue; } room -= WASH[g].w; pick = [...pick, g]; } }
  const used = pick.reduce((x, g) => x + WASH[g].w, 0) * s, pad = Math.max(0, L - used) / (pick.length + 1); let x = pad; for (const g of pick) {
    const w = WASH[g].w * s, c = r.pick(dyes), key = `st wash ${g} ${c}`; k.prop(key, () => { const q = new Brush(k); WASH[g].draw(q, c, new Rng(g)); const half = { sheet: 4.6, plush: 0.8, socks: 1.4, trousers: 1.5, boxers: 1.6, dress: 1.3, towel: 1.6, catJumper: 1.8 }[g] ?? 2.1; for (const e of g === 'sheet' ? [-1, 0, 1] : LR) q.box(0.34, 1.15, 0.5, [e * half, -0.6, 0], e ? C.honey : C.red); });
    const t = (x + w / 2) / L, p = P(t), q0 = P(t - 0.02), q1 = P(t + 0.02); k.place(key, { at: p, rot: [0, yaw, (Math.atan2(q1[1] - q0[1], Math.hypot(q1[0] - q0[0], q1[2] - q0[2])) * 180) / Math.PI], scale: s, solid: false }); x += w + pad;
  }
}

/**
 * Quilt or sheet hung out between its two top corners, `h` world units deep: a solid wall of cloth to run along, on both sides. Patterns: patches, stripes,
 * plain; four sets of colours.
 */
export function bedSheet(k: TrackKit, a: V3, b: V3, o: { h?: number; scale?: number; colors?: Hex[]; pattern?: 'patches' | 'stripes' | 'plain'; seed?: number; solid?: boolean } = {}): void {
  const s = o.scale ?? 1, L = span(a, b) / s, H = (o.h ?? 18 * s) / s, v = variant(o, a, 12), colors = o.colors ?? [[C.pink, C.cream, C.rose, C.yellow], [C.sky, C.cream, C.blue, C.mint], [C.yellow, C.white, C.orange, C.red], [C.mint, C.cream, C.teal, C.violet]][v % 4], pattern = o.pattern ?? (['patches', 'stripes', 'patches'] as const)[v % 3];
  const flatL = Math.hypot(b[0] - a[0], b[2] - a[2]), rot: V3 = [0, (Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180) / Math.PI, (Math.atan2(b[1] - a[1], flatL) * 180) / Math.PI], key = `st sheet ${L.toFixed(1)} ${H.toFixed(1)} ${pattern} ${colors} ${v}`;
  k.prop(key, () => {
    const q = new Brush(k), r = new Rng(`sheet${v}`), hem = 1.4, P = (x: number, y: number): V3 => [x, -y, Math.sin(x * 0.75 + y * 0.12 + v) * 0.55 * Math.min(1, y / 6 + 0.12) + 0.35 * Math.sin(x * 0.21 + v)], piece = (x0: number, x1: number, y0: number, y1: number, c: Hex, nv: number) => q.shape(skin((u, t) => P(x0 + (x1 - x0) * u, y1 + (y0 - y1) * t), Math.max(1, Math.round((x1 - x0) / 1.9)), nv), [0, 0, 0], c, { mat: 'sheet' });
    const nx = Math.max(2, Math.round(L / 6.5)), ny = Math.max(2, Math.round((H - hem) / 6)), W = L / nx, D = (H - hem) / ny; if (pattern === 'patches') for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) piece(i * W, (i + 1) * W, j * D, (j + 1) * D, tone(colors[(i + j) & 1 ? 1 : (i * 2 + j * 3 + v) % 3 === 0 ? 3 : (i + j) % 4 ? 0 : 2], r.range(-0.06, 0.06)), 2);
    else if (pattern === 'stripes') { const n = Math.max(3, Math.round(H / 3.2)), h = (H - hem) / n; for (let j = 0; j < n; j++) piece(0, L, j * h, (j + 1) * h, colors[j & 1], 1); } else piece(0, L, 0, H - hem, colors[0], 5); piece(0, L, H - hem, H, pattern === 'patches' ? colors[2] : tone(colors[0], -0.2), 1);
    const n = Math.max(2, Math.round(L / 5)); for (let i = 0; i <= n; i++) q.box(0.4, 1.3, 0.75, [0.4 + ((L - 0.8) * i) / n, -0.75, P((L * i) / n, 0)[2]], i % 3 ? C.honey : C.red); q.bar([-0.6, 0.12, 0], [L + 0.6, 0.12, 0], 0.14, C.cream, { sides: 4 }).hull(L, H, 0.6, [L / 2, -H, 0], 'cloth');
  }); k.place(key, { at: a, rot, scale: s, solid: o.solid });
}

// ------------------------------------------------------------------------------------------ alley, quay and building site

type Stroke = { p: P2[]; closed?: boolean; second?: boolean };
const loop = (x: number, y: number, r: number): Stroke => ({ p: disc(r, 6, 1, x, y), closed: true, second: true });
/** Bent glass: strokes in a field of 17 x 11. */
const NEON: Record<'fish' | 'cat' | 'bowl', Stroke[]> = {
  fish: [{ p: [[-7, 0.2], [-5, 2.7], [-1.6, 3.7], [2, 2.6], [4.2, 0.7], [6.9, 3.4], [6.3, 0.2], [6.9, -3], [4.2, -0.4], [2, -2.3], [-1.6, -3.2], [-5, -2.2]], closed: true }, { p: [[-3.1, 2.9], [-2.1, 1.3], [-2.1, -0.8], [-3.1, -2.4]], second: true }, loop(-4.9, 0.9, 0.55), { p: [[-0.3, 1.7], [0.6, 0.3], [-0.3, -1.1]], second: true }, { p: [[1.6, 1.4], [2.4, 0.2], [1.6, -0.9]], second: true }],
  cat: [{ p: [[-4.4, 0.6], [-4.7, 4.4], [-2.2, 2.7], [2.2, 2.7], [4.7, 4.4], [4.4, 0.6], [3, -2.9], [0, -3.7], [-3, -2.9]], closed: true }, loop(-1.8, 0.3, 0.75), loop(1.8, 0.3, 0.75), { p: [[-1.4, -2], [-0.7, -2.4], [0, -1.5], [0.7, -2.4], [1.4, -2]], second: true }, ...LR.flatMap((q): Stroke[] => [{ p: [[q * 3.4, -0.9], [q * 7, -0.2]], second: true }, { p: [[q * 3.4, -1.7], [q * 6.8, -2.2]], second: true }])],
  bowl: [{ p: [[-5.4, 0], [-4.4, -2.6], [-2.2, -4], [2.2, -4], [4.4, -2.6], [5.4, 0]] }, { p: [[-6, 0], [6, 0]] }, { p: [[-3, 1], [-3.7, 2], [-2.6, 3], [-3.2, 4.2]], second: true }, { p: [[-0.6, 1], [-1.3, 2], [-0.2, 3], [-0.8, 4.4]], second: true }, { p: [[1.6, 0.4], [6.4, 4.4]], second: true }, { p: [[2.6, 0.4], [7, 3.6]], second: true }],
};
/** Neon: a standing `board` with ears on wall brackets (text runs down it, both sides), or a figure on a dark panel flat against the wall. */
export function neonSign(k: TrackKit, at: V3, o: PropOpts & { kind?: 'board' | 'fish' | 'cat' | 'bowl'; text?: string; color?: Hex; color2?: Hex; panel?: boolean; light?: boolean } = {}): void {
  const { kind = 'board', text = 'NOODLES', panel: back = true } = o, v = variant(o, at, 4), color = o.color ?? ['#ff5a8c', '#ffb03a', '#4fe0d0', '#ff6a4a'][v], color2 = o.color2 ?? ['#7be8ff', '#ff6f91', '#ffe07a', '#8fffc8'][v], H = text.length * 3.5 + 3, n: Look = { mat: 'neon' };
  if (kind === 'board') put(k, `neon ${H} ${color}`, at, o, (b) => {
    b.box(1.6, H, 6.4, [0, 0, 5.2], '#3a2f63', { mat: 'gloss' }).box(1.9, 0.6, 6.8, [0, -0.3, 5.2], C.iron).hull(1.7, H, 6.4, [0, 0, 5.2], 'metal'); for (const y of [1.6, H - 1.8]) b.box(0.6, 0.6, 2.2, [0, y, 1], C.iron, { mat: 'gloss' }).box(1.4, 1.8, 0.4, [0, y - 0.6, 0.2], C.iron);
    for (const q of LR) { const z = 5.2 + q * 1.9; b.side([[z - 1.3, H], [z + 1.3, H], [z + q * 0.9, H + 3]], 1.2, [0, 0, 0], '#3a2f63', { mat: 'gloss' }); for (const e of LR) { const f = 0.9 * e, l = (a: P2, c: P2) => b.bar([f, a[1], a[0]], [f, c[1], c[0]], 0.2, color, { ...n, sides: 4, open: true }); l([5.2 + q * 2.7, 0.7], [5.2 + q * 2.7, H - 0.5]); l([5.2 - 2.7, q > 0 ? H - 0.5 : 0.7], [5.2 + 2.7, q > 0 ? H - 0.5 : 0.7]); l([z - q * 0.9, H + 0.2], [z + q * 0.9, H + 2.6]); l([z + q * 0.9, H + 2.6], [z + q * 1.1, H + 0.2]); } }
  }, (s) => { for (const q of LR) say(k, s, { at: [q * 0.84, H / 2, 5.2], rot: q * 90, size: [3.9, H - 2.6], text: [...text].join('\n'), fg: color2, glow: 2.2 }); if (o.light) k.light([0, H / 2, 9], color, { radius: 30 * s, intensity: 1.1 }); });
  else put(k, `neon ${kind} ${color} ${color2} ${back}`, at, o, (b) => {
    if (back) b.extrude(slabOutline(18, 11.4, 2.4, 2), 0.5, [0, 0, 0.45], '#352a5c', { mat: 'gloss' }).extrude(slabOutline(18.6, 12, 2.7, 2), 0.3, [0, 0, 0.2], C.iron); else for (const x of [-4, 0, 4]) b.box(0.3, 0.3, 0.9, [x, -0.2 - Math.abs(x) * 0.02, 0.45], C.iron);
    for (const { p, closed, second } of NEON[kind]) b.tube(p.map(([x, y]): V3 => [x, y, 1]), second ? 0.2 : 0.27, second ? color2 : color, { ...n, sides: 4, step: second ? 0.6 : 1, closed }); if (back) b.hull(18, 11.4, 0.8, [0, -5.7, 0.4], 'metal');
  }, (s) => { if (o.light) k.light([0, 0, 5], color, { radius: 34 * s, intensity: 1.2 }); });
}

/**
 * Iron fire escape against a wall (z = 0): `at` = street level, platforms at `first` + n x `floorH`, stairs zigzag between them, a ladder hangs down to the
 * street. Everything can be leapt through from below.
 */
export function fireEscape(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; floors?: number; floorH?: number; first?: number; color?: Hex; ladder?: boolean } = {}): void {
  const { w: W = 27, d: D = 8, floorH: H = 25, first: Y0 = 30, floors = 3, color = C.brick, ladder: drop = true } = o, v = variant(o, at, 3);
  put(k, `escape ${W} ${D} ${H} ${Y0} ${floors} ${color} ${drop} ${v}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, walk: SurfSpec = { type: 'road', foot: 'metal', oneWay: true }, dark = tone(color, -0.3), nx = Math.max(3, Math.round(W / 7)), run = Math.min(W - 9, Math.max(H * 0.55, W - 11)), h0 = run / 2 - (run * 6.5) / H, h1 = run / 2 - 0.2;
    for (let f = 0; f < floors; f++) {
      const y = Y0 + f * H, q = f % 2 ? -1 : 1, parts: P2[] = f ? [[-W / 2, h0], [h1, W / 2]] : [[-W / 2, W / 2]]; /* the stairs from below come up between h0 and h1 */ b.box(W + 0.5, 1, 0.5, [0, y - 1, D], color, g).box(W, 0.8, 0.4, [0, y - 1, 0.25], dark, g); for (const e of LR) b.box(0.5, 1, D, [e * W / 2, y - 1, D / 2], color, g).beam([e * W * 0.42, y - 5, 0.2], [e * W * 0.42, y - 0.9, D * 0.85], 0.45, 0.45, dark, g);
      for (let i = 0; i < 5; i++) for (const [a, c] of i > 1 ? parts : [[-W / 2, W / 2]]) b.box(c - a - 0.2, 0.3, D / 5 - 0.5, [(-q * (a + c)) / 2, y - 0.3, (i + 0.5) * (D / 5)], i & 1 ? dark : tone(color, -0.18), g); b.hull(W, 0.5, D * 0.4, [0, y - 0.5, D * 0.2], walk); for (const [a, c] of parts) b.hull(c - a, 0.5, D * 0.6, [(-q * (a + c)) / 2, y - 0.5, D * 0.7], walk);
      for (let i = 0; i <= nx; i++) b.cyl(0.22, 6.4, [(i / nx - 0.5) * W, y, D], color, { ...g, sides: 4, open: true }); for (const h of [3.1, 6.2]) b.box(W + 0.4, 0.36, 0.36, [0, y + h, D], color, g); for (const e of LR) for (const h of [3.1, 6.2]) b.box(0.32, 0.32, D, [e * W / 2, y + h, D / 2], color, g);
      if (f < floors - 1) { // stairs in the outer half
        const x0 = -q * run / 2, x1 = q * run / 2, z = D * 0.68, n = Math.round(H / 2.3), at1 = (t: number, dy = 0, dz = 0): V3 => [x0 + (x1 - x0) * t, y + H * t + dy, z + dz]; for (const e of LR) b.beam(at1(0, -0.2, e * 1.9), at1(1, -0.6, e * 1.9), 0.35, 1.1, color, g); for (let i = 1; i < n; i++) b.box(run / n + 0.5, 0.28, 3.6, at1(i / n, -0.2), dark, g); b.bar(at1(0.04, 4.6, 1.9), at1(0.96, 4.2, 1.9), 0.18, color, { ...g, sides: 4, open: true });
        b.feel(skin((u, t) => { const p = at1(t); return [p[0], p[1], z + (q > 0 ? 1 : -1) * (0.5 - u) * -4]; }, 1, 1), [0, 0, 0], walk);
      }
    }
    if (drop) { const x = -W * 0.3, y1 = Y0 - 0.4, y0 = Math.max(1, Y0 * 0.18); for (const e of LR) b.box(0.45, y1 - y0, 0.45, [x + e * 1.7, y0, D + 0.7], color, g); for (let y = y0 + 1; y < y1; y += 2.6) b.box(3.4, 0.36, 0.4, [x, y, D + 0.7], dark, g); b.hull(4, y1 - y0, 0.9, [x, y0, D + 0.7], { type: 'scratch', foot: 'metal' }); }
    // somebody lives here
    const y = Y0, x = [-W * 0.2, W * 0.22, 0][v]; b.box(6, 0.7, 3, [x, y, 2.4], [C.rose, C.teal, C.amber][v], { round: 0.3, rot: 4 }).box(2, 1, 2.6, [x - 2.2, y + 0.6, 2.3], C.cream, { round: 0.4, rot: -6 }).cyl(0.75, 0.6, [x + 4.6, y, 2], C.sky, { r2: 0.95, sides: 8, mat: 'gloss' }); for (const e of [-0.32, -0.24, 0.36]) { const p: V3 = [W * e, Y0 + H * Math.min(1, floors - 1), D - 1]; b.cyl(0.8, 1.6, p, C.clay, { r2: 1.1, sides: 7 }).ball(1.3, [p[0], p[1] + 2.4, p[2]], e > 0 ? '#5cae52' : C.green, { seg: 6 }); }
  });
}

/** Three lamps with ears: sit, wait, stroll. All of them change together, by themselves. `arm` = length of an arm over the road toward +x (0: on a post). */
export function trafficLight(k: TrackKit, at: V3, o: PropOpts & { arm?: number; color?: Hex } = {}): void {
  const { arm: A = 0, color = C.pine } = o, Y1 = A ? 27 : 17;
  put(k, `traffic ${A} ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }; b.lathe([[2, 0], [2, 1], [1.4, 1.6], [1.1, 5]], [0, 0, 0], color, { ...g, sides: 8 }).cyl(0.7, A ? 31 : Y1, [0, 4.8, 0], color, { ...g, r2: 0.55, sides: 7, open: true }).drum(1, A ? 35 : Y1 + 4, [0, 0, 0]); if (A) b.tube([[0, 35, 0], [1.4, 38, 0], [5, 39.4, 0], [A * 0.6, 39.8, 0], [A, 39.8, 0]], 0.5, color, { ...g, sides: 6, step: 4 }).hull(A, 1, 1, [A / 2, 39.3, 0], 'metal').bar([A, 39.6, 0], [A, 38, 0], 0.3, C.iron).bar([0.4, 30, 0], [6, 39, 0], 0.25, color, g).ball(0.8, [0, 36, 0], C.brass, g);
    b.in({ at: [A, Y1 - 1, A ? 0 : 0.9] }, () => {
      b.box(5, 12.6, 3.2, [0, 0, 0], '#2f3a55', { ...g, round: 0.5 }).box(6.4, 14, 0.3, [0, -0.7, -0.6], color, g).box(3, 4.4, 0.3, [-0.4, 6.4, -1.75], tone(color, 0.2), g).ball(0.3, [0.6, 8.4, -1.95], C.brass, { seg: 5 }).hull(5.2, 12.6, 3.4, [0, 0, 0], 'metal'); bands(b, [[0.8, 1.5, -1.3], [1.9, -0.2, -2.1], [3.9, -0.7, -2.2], [5, 0.9, -1.9], [4.5, 2.9, -1.7]], (t) => 0.66 - t * 0.2, ['#2f3a55', color], 7, { sides: 5 }); for (const q of LR) b.extrude([[-1.2, 0], [1.2, 0], [q * 0.8, 2.4]], 1.2, [q * 1.6, 12.5, 0], '#2f3a55', g).extrude([[-0.6, 0], [0.6, 0], [q * 0.45, 1.3]], 0.2, [q * 1.6, 12.8, 0.65], C.pink);
      ['#ff4636', '#ffb52e', '#46d678'].forEach((c, i) => { const y = 10.4 - i * 4.05; b.cyl(1.6, 0.25, [0, y, 1.55], c, { mat: 'signal', sides: 14, sunk: true, rot: [90, 0, 0] }).shape(G.cyl(1.85, 1.7, { sides: 8, arc: 220, open: true }), [0, y, 1.5], '#2f3a55', { mat: 'cloth', rot: [90, 0, 0] }); const dark = '#33204e';
        if (i === 0) b.shape(flat(SITTING), [0, y - 1.05, 1.84], dark, { scale: 0.3 }); else if (i === 2) b.shape(flat(STROLL), [0, y - 0.95, 1.84], dark, { scale: 0.29 }); else { b.shape(flat(disc(0.55, 8, 0.85)), [0, y - 0.35, 1.84], dark); for (const [x, h] of [[-0.75, 0.2], [-0.28, 0.65], [0.28, 0.65], [0.75, 0.2]]) b.shape(flat(disc(0.24, 6)), [x, y + h, 1.84], dark); } });
    }); if (!A) b.box(2.6, 3.4, 1, [0, 8.4, 0.9], C.yellow, { ...g, round: 0.25 }).cyl(0.5, 0.3, [0, 10.4, 1.4], C.red, { sides: 8, rot: [90, 0, 0], sunk: true });
  }, A ? undefined : (s) => say(k, s, { at: [0, 9.3, 1.43], size: [2.2, 1], text: 'BOOP', fg: C.dark }));
}

/** Clinker rowing boat, 25 long (bow +z), 11 wide, floor at 1, with oars, a cushion and a hopeful name. `bob` floats it (a mover); ashore it leans by `tilt`. */
export function rowBoat(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; color2?: Hex; text?: string; bob?: boolean; tilt?: number } = {}): void {
  const v = variant(o, at, 3), color = o.color ?? [C.red, C.teal, C.blue][v], { color2 = C.cream, bob = false, tilt = 6 } = o, text = o.text ?? ['S.S. NAP', 'KNOT TODAY', 'BOAT-ISH'][v];
  const wide = (t: number) => ramp([[0, 3.6], [0.25, 4.9], [0.5, 5.2], [0.75, 4.1], [0.9, 2.3], [1, 0.15]], t), z = (t: number) => t * 25 - 11.5, top = (t: number) => 4.4 + 4.6 * (t - 0.35) ** 2, keel = (t: number) => 1.5 * (Math.max(0, t - 0.7) / 0.3) ** 2, side = (t: number, h: number, off: number, q: number): V3 => [q * Math.max(0.02, wide(t) * h ** 0.5 + off), keel(t) + (top(t) - keel(t)) * h ** 1.5, z(t)];
  const draw = (b: Brush): void => {
    for (const q of LR) { ([[0.02, 0.45, tone(color, -0.16)], [0.42, 0.74, color], [0.71, 0.98, color2]] as [number, number, Hex][]).forEach(([a, c, t]) => b.shape(skin((u, h) => side(q > 0 ? 1 - u : u, a + (c - a) * h, 0.26 * (1 - h), q), 9, 1), [0, 0, 0], t)); b.shape(skin((u, h) => side(q > 0 ? u : 1 - u, 0.2 + 0.78 * h, -0.3, q), 9, 2), [0, 0, 0], tone(C.wood, h2(q))).tube(Array.from({ length: 8 }, (_, i) => side(i / 7, 1, 0, q)), 0.36, C.bark, { sides: 4, step: 3 }); }
    const cut = [0, 0.12, 0.4, 1].map((h) => side(0, h, 0, 1)); b.extrude([...cut.map(([x, y]): P2 => [x, y]), ...cut.slice().reverse().map(([x, y]): P2 => [-x, y])], 0.6, [0, 0, z(0)], tone(color, 0.08)).shape(flat([0, 0.3, 0.6, 0.85, 0.96].flatMap((t) => [[wide(t) * 0.66, -z(t)] as P2]).concat([0.96, 0.85, 0.6, 0.3, 0].map((t): P2 => [-wide(t) * 0.66, -z(t)]))), [0, 1.1, 0], tone(C.honey, -0.1), { rot: [-90, 0, 0] });
    for (const t of [0.14, 0.42, 0.7]) b.box(side(t + 0.05, 0.7, -0.3, 1)[0] * 2, 0.5, 2.3, [0, 3.2, z(t)], tone(C.honey, t - 0.4)); for (const q of LR) b.bar([q * 1.7, 3.95, -11], [q * 2.1, 4, 1.6], 0.27, C.honey, { sides: 5 }).box(1.5, 0.22, 4.6, [q * 2.15, 3.95, 3.8], color, { rot: [0, q * 3, 0] });
    b.box(4.4, 1.1, 2.6, [-0.3, 3.7, z(0.14)], C.rose, { round: 0.5, rot: 8 }).torus(0.55, 0.16, [0, 5.4, 13.6], C.brass, { mat: 'gloss', seg: 8, rot: [90, 90, 0] }).rope([[0, 5, 13.7], [0.4, 2.4, 14.4], [1.6, 0.5, 15.6], [3.8, 0.35, 15.4], [4.6, 0.35, 17]], 0.24, { sides: 4, step: 1.6 });
    b.feel(G.extrude([0, 0.4, 0.75, 0.96].map((t): P2 => [wide(t) * 0.8, -z(t)]).concat([0.96, 0.75, 0.4, 0].map((t): P2 => [-wide(t) * 0.8, -z(t)])), 1.1), [0, 0.6, 0], 'wood', [-90, 0, 0]).hull(7.6, 4.8, 0.8, [0, 0.2, z(0)]); const T = [0, 0.3, 0.6, 0.85, 1]; for (const q of LR) for (let i = 0; i < 4; i++) { const [a, c] = [side(T[i], 0.9, 0, q), side(T[i + 1], 0.9, 0, q)], dx = c[0] - a[0], dz = c[2] - a[2]; b.hull(0.7, top(T[i]) - 0.2, Math.hypot(dx, dz) + 0.3, [(a[0] + c[0]) / 2, 0.2, (a[2] + c[2]) / 2], 'wood', (Math.atan2(dx, dz) * 180) / Math.PI); }
  }, h2 = (q: number) => q * 0.08, name = (s: number) => say(k, s, { at: [0, 3.4, z(0) - 0.32], rot: 180, size: [5.6, 1.5], text, fg: C.cream, font: 'serif' });
  if (!bob) { put(k, `boat ${color} ${color2}`, at, { ...o, rot: tip(o.rot, 0, tilt) }, draw, name); return; }
  k.group({ at, rot: o.rot, scale: o.scale }, () => { const h = at[0] * 0.31 + at[2] * 0.17; moving(k, sizeNow(k), 'boat', { at: [0, 0, 0], solid: o.solid ?? true }, (t, p, q) => { p.y = Math.sin(t * 1.1 + h) * 0.45; q.setFromAxisAngle(X, Math.sin(t * 0.9 + h) * 0.045).multiply(_q2.setFromAxisAngle(Z, Math.sin(t * 0.7 + h * 2) * 0.07)); }, (b) => { draw(b); name(sizeNow(k)); }); });
}

/** Drum of industrial yarn on its side, a good table; or `rolling`: standing on its rims, a wheel along z. */
export function cableDrum(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; rolling?: boolean } = {}): void {
  const { color = [C.orange, C.teal, C.rose][variant(o, at, 3)], rolling = false } = o, pose = rolling ? { at: [-3.7, 6, 0] as V3, rot: [0, 0, -90] as V3 } : {};
  put(k, `drum ${color} ${rolling}`, at, o, (b) => b.in(pose, () => {
    const g: Look = { mat: 'gloss' }; for (const y of [0, 6.5]) { b.cyl(6, 0.9, [0, y, 0], y ? C.honey : tone(C.honey, -0.16), { sides: 16, sunk: !y && !rolling }); for (const x of [-3, 0, 3]) for (const e of rolling || y ? (y ? [0.9] : [-0.05]) : []) b.box(0.16, 0.06, 2 * Math.sqrt(35 - x * x), [x, y + e, 0], C.bark); if (y || rolling) for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; b.cyl(0.55, 0.3, [Math.sin(a) * 4.9, y ? 7.4 : 0, Math.cos(a) * 4.9], C.brass, { ...g, sides: 6, sunk: true, rot: y ? 0 : [180, 0, 0] }); } }
    b.lathe(Array.from({ length: 9 }, (_, i): P2 => [i & 1 ? 5.3 : 4.5, 0.9 + i * 0.7]), [0, 0, 0], color, { sides: 12 }); for (let i = 0; i < 10; i++) b.shape(skin((u, t) => { const a = (i >> 1) * (TAU / 5) + (i & 1 ? 0.5 + u * 0.9 : 1.4 - u * 0.9), y = 1.3 + u * 4.8 + (t - 0.5) * 0.6; return [Math.sin(a) * (5.36 + (i & 1) * 0.06), y, Math.cos(a) * (5.36 + (i & 1) * 0.06)]; }, 4, 1), [0, 0, 0], tone(color, i & 1 ? 0.4 : -0.3));
    b.tube([[4.8, 3, 1.4], [5.8, 2.4, 3.6], [6.8, 0.6, 5.6], [8.8, 0.45, 6.4], [9.2, 0.45, 8.6]].map(([x, y, z]): V3 => (rolling ? [x > 6 ? 5.4 : x, y + 0.6, z > 5 ? 3 : z] : [x, y, z])), 0.45, color, { ...g, sides: 5, step: 2 }).drum(6, 7.4, [0, 0, 0], 'wood', 0, { sides: 12 });
    if (!rolling) for (const [p, q, c] of [[[-8.4, 1.8, 3.4], [7.4, 5.6, -3.4], C.red], [[8, 1.6, 2.6], [-7, 5.7, -4], C.blue]] as [V3, V3, Hex][]) b.bar(p, q, 0.36, C.cream, { sides: 5, r2: 0.1 }).ball(0.95, p, c, { ...g, seg: 7 }); // needles
  }), (s) => k.group(pose, () => { say(k, s, { at: [0, 7.48, 0.2], rot: [-90, 0, rolling ? 90 : 0], size: [7.4, 4], text: 'INDUSTRIAL\nYARN', fg: C.bark }); }));
}

/** Bricks on a pallet, one of the straps gone. Somebody walked over them while they were still wet. */
export function brickStack(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const { color = '#d9683f' } = o, v = variant(o, at, 3);
  put(k, `bricks ${color} ${v}`, at, o, (b) => {
    const r = new Rng(`bricks${v}`), one = (p: V3, rot: Rot) => b.box(3.2, 1.35, 1.6, p, tone(color, r.range(-0.18, 0.25)), { rot }), paw = (p: V3, rot: Rot) => { for (const pad of PAW) b.shape(flat(move(pad, 0.55)), p, tone(color, -0.5), { rot }); };
    for (const x of [-4, 0, 4]) b.box(1.8, 0.9, 8.8, [x, 0, 0], tone(C.honey, -0.3)); for (let j = 0; j < 3; j++) b.box(11.4, 0.5, 2.5, [r.range(-0.2, 0.2), 0.85, (j - 1) * 3], tone(C.honey, r.range(-0.12, 0.1)));
    for (let y = 0; y < 4; y++) for (let i = 0; i < 3; i++) for (const q of LR) b.box(3.25, 1.3, 3.8, [(i - 1) * 3.32 + (y & 1 ? 0.22 : -0.2) + r.range(-0.08, 0.08), 1.36 + y * 1.385, q * 1.97 + r.range(-0.12, 0.12)], tone(color, r.range(-0.22, 0.22)), { rot: r.range(-2, 2) });
    for (let i = 0; i < 2 + v; i++) one([(i - 1) * 3.1 + r.range(-0.3, 0.3), 6.9, r.range(-2.6, 0.2)], r.range(-20, 20)); one([7.2, 0, 2.4], [0, 38, 0]); one([-7, 0, -1.4], [0, -20, 0]); one([7.5, 0.55, 0.4], [0, 80, 26]);
    paw([2.9, 3.45, 4.02], [0, 0, 10]); paw([-0.5, 4.85, 4.02], [0, 0, -14]); paw([-3.6, 6.92, 2.6], [-90, 0, 20]); paw([-0.9, 6.92, 3], [-90, 0, -10]);
    b.box(0.8, 5.75, 8.1, [-3, 1.2, 0], C.yellow); for (const q of LR) b.shape(skin((u, t) => [3 + (u - 0.5) * 0.8 + t * t * 0.7, 1.3 + Math.sin(t * 2.6) * 2.6, q * (4 + Math.sin(t * 2.2) * 2)], 1, 5), [0, 0, 0], C.yellow, { mat: 'cloth' });
    b.box(3, 1.9, 1.9, [3, 6.9, 2.2], C.teal, { round: 0.3, rot: -16 }).box(3.1, 0.3, 2, [3, 7.9, 2.2], C.cream, { rot: -16 }).torus(0.75, 0.17, [3, 8.8, 2.2], C.brass, { rot: [90, 0, 16], arc: 180, seg: 5, sides: 4 }).hull(10, 6.9, 8, [0, 0, 0], 'stone'); // lunch
  });
}

/** The necessary hut of every building site, 10 x 23 x 10. */
export function siteToilet(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; text?: string } = {}): void {
  const { color = [C.sky, C.lime, C.pink][variant(o, at, 3)], text = 'LITTER\nBOX' } = o;
  put(k, `toilet ${color}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, dark = tone(color, -0.3); b.box(10.4, 1, 10.4, [0, 0, 0], dark, g).box(9.6, 18.6, 9.4, [0, 0.9, 0], color, { ...g, round: 0.5 }).shape(loft([[19.4, 5.3, 5.3, -5.3, 1], [20.2, 5.2, 5.2, -5.2, 1.4], [21.6, 3.8, 3.8, -3.8, 1.6], [22.2, 1.6, 1.6, -1.6, 0.9]], [1], 2), [0, 0, 0], '#fff6e4', g);
    b.box(7.4, 16, 0.4, [0, 1.6, 4.75], tone(color, 0.22), { ...g, round: 0.15 }).box(1.1, 0.4, 0.5, [2.6, 9.8, 5.1], C.steel, { mat: 'metal' }).cyl(0.7, 0.2, [2.6, 11.2, 4.9], C.red, { ...g, sides: 8, sunk: true, rot: [90, 0, 0] }).box(3.4, 3.6, 0.2, [0, 2.4, 4.98], C.cream).box(2.7, 2.9, 0.14, [0, 2.7, 5.08], '#2c1d4c').cyl(0.6, 6, [3.2, 17, -3.4], '#fff6e4', { sides: 7 }).cyl(1, 0.6, [3.2, 23, -3.4], dark, { r2: 0.2, sides: 7 });
    for (const q of LR) { b.shape(flat(disc(0.34, 7, 0.9)), [q * 0.55, 4.3, 5.18], C.yellow, { mat: 'glow' }).shape(flat(disc(0.1, 5, 2.6)), [q * 0.55, 4.3, 5.22], C.dark); for (let i = 0; i < 3; i++) b.box(0.3, 0.4, 5, [q * 4.8, 16.4 - i * 0.9, 0], dark); } for (const x of [-2.8, 0, 2.8]) b.box(1.3, 14.4, 0.4, [x, 2.5, -4.8], tone(color, -0.1), { ...g, round: 0.15 }); b.hull(10, 21, 9.8, [0, 0, 0], 'carpet');
  }, (s) => say(k, s, { at: [0, 13.6, 4.98], size: [5.6, 3.8], text, fg: C.navy }));
}

/** Wheelbarrow, 16 long, handles toward -z. */
export function wheelbarrow(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; load?: 'sand' | 'bricks' | 'flowers' | 'none' } = {}): void {
  const v = variant(o, at, 3), color = o.color ?? [C.green, C.red, C.blue][v], load = o.load ?? (['sand', 'bricks', 'flowers'] as const)[v];
  put(k, `barrow ${color} ${load}`, at, o, (b) => {
    const g: Look = { mat: 'gloss' }, r = new Rng('barrow'); wheel(b, [0, 1.7, 5.6], 1.7, 1, C.yellow, 0, 11); for (const q of LR) b.bar([q * 0.8, 1.7, 5.6], [q * 2.3, 4.4, -8.4], 0.28, C.honey, { sides: 5 }).bar([q * 2.25, 4.3, -7.2], [q * 2.42, 4.6, -9.4], 0.42, C.dark, { sides: 6 }).bar([q * 1.9, 3.4, -3.4], [q * 2.1, 0, -4], 0.3, C.iron, g);
    b.cyl(2.7, 3.4, [0, 3.2, -0.2], color, { ...g, r2: 4.5, sides: 4, flat: true, rot: 45, scale: [1, 1, 1.35], sunk: true }).cyl(4.66, 0.4, [0, 6.5, -0.2], tone(color, 0.2), { ...g, sides: 4, flat: true, rot: 45, scale: [1, 1, 1.33], open: true });
    if (load === 'none') b.cyl(4.2, 0.05, [0, 6.3, -0.2], tone(color, -0.45), { sides: 4, flat: true, rot: 45, scale: [1, 1, 1.35] }); else b.shape(body((a, t) => 2.7 * Math.cos(t * 1.5) * (1 + 0.07 * Math.sin(a * 3)), (t) => [0, Math.sin(t * 1.5) * (load === 'sand' ? 2.6 : 1), 0], 10, 3), [0, 6.4, -0.2], load === 'sand' ? '#f0cc7c' : load === 'bricks' ? '#b98a5e' : '#7a4a34', { scale: [1, 1, 1.35] });
    if (load === 'sand') b.bar([0.4, 8, 0.6], [1.8, 13, 2.2], 0.25, C.honey, { sides: 5 }).box(1.5, 0.3, 0.4, [1.8, 13, 2.2], C.red, { rot: [20, 40, 0] }); if (load === 'bricks') for (let i = 0; i < 6; i++) b.box(2.3, 1.05, 1.15, [((i % 2) - 0.5) * 2.5, 6.9 + (i > 3 ? 1.1 : 0), (i >> 1) * 1.7 - 2.1 - (i > 3 ? 1.6 : 0)], tone('#d06a45', r.range(-0.18, 0.2)), { rot: r.range(-14, 14) }); if (load === 'flowers') posy(b, [0, 7, -0.2], 1.75, 2.6, 8, [C.pink, C.yellow, C.white, C.rose]);
    b.hull(5.8, 6.8, 8, [0, 0, -0.2], 'metal');
  });
}

// ---------------------------------------------------------------------------------------------------------------- houses

const WALLS: Hex[] = ['#f9c98d', '#9ad3c4', '#f3a583', '#f8e09a', '#8fc4e6', '#eba4aa', '#f6e8c9', '#f0b36b'], ROOFS: Hex[] = ['#e8794a', '#4f8d94', '#cf5548', '#8a5a86'], TRIMS: Hex[] = [C.green, C.brick, C.teal, C.plum, C.blue], DOORS: Hex[] = [C.red, C.teal, C.navy, C.green, C.plum, C.amber];
/** Upright rectangle facing +z, `x` to its middle, `y` to its foot. */
const pane = (b: Brush, x: number, y: number, z: number, w: number, h: number, t: Tint, o?: Look): void => { const s = G.shape(); G.quad(s, [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]); b.shape(s, [0, 0, 0], t, o); };
/** Shelf on a wall: only its front, top and bottom. */
const ledge = (b: Brush, x: number, y: number, z: number, w: number, h: number, d: number, t: Tint): void => { const s = G.shape(), l = x - w / 2, r = x + w / 2; G.quad(s, [l, y, z + d], [r, y, z + d], [r, y + h, z + d], [l, y + h, z + d]); G.quad(s, [l, y + h, z + d], [r, y + h, z + d], [r, y + h, z], [l, y + h, z]); G.quad(s, [l, y, z], [r, y, z], [r, y, z + d], [l, y, z + d]); b.shape(s, [0, 0, 0], t); };

/**
 * Background house: windows and a door toward +z, plain windows behind, bare walls left and right to climb and run along. Made for outdoor tracks: `scale`
 * defaults to 0.4, but `w`, `d` and `base` are lengths on your track whatever the scale; the eaves are at 2 + 10 x floors (times scale / 0.4). `at` = middle of its footprint. `base` = how far the
 * walls go on below (slopes). `shop` puts a shopfront with that name on the ground floor. Everything left out is chosen by `seed` (or by place).
 */
export function house(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; floors?: number; color?: Hex; roof?: 'gable' | 'flat' | 'terrace'; roofColor?: Hex; ridge?: 'x' | 'z'; shutters?: Hex | false; timber?: boolean; shop?: string; lit?: number; base?: number; mural?: SignData['icon'] | false } = {}): void {
  const s0 = o.scale ?? 0.4, sd = Math.abs(variant(o, at, 5040)), r0 = new Rng(`house${sd}`), W = (o.w ?? 22) / s0, D = (o.d ?? 18) / s0, { floors = 3, roof = 'gable', timber = false, shop, lit = 0.25 } = o, base = (o.base ?? 0) / s0;
  const color = o.color ?? WALLS[sd % 8], roofC = o.roofColor ?? ROOFS[(sd + (sd >> 3)) % 4], trim = o.shutters ?? TRIMS[(sd + (sd >> 2)) % 5], ridge = o.ridge ?? (W > D * 1.5 ? 'x' : r0.chance(0.6) ? 'z' : 'x'), doorC = r0.pick(DOORS), pick = r0.int(0, 23), H = 5 + 25 * floors, jut = floors > 1 ? 1.3 : 0, F = D / 2 + jut, mural = o.mural ?? (r0.chance(0.5) ? r0.pick(['fish', 'cat', 'yarn', 'milk', 'moon'] as const) : false), side = (r0.chance(0.5) ? 1 : -1);
  put(k, `house ${W} ${D} ${floors} ${color} ${roof} ${roofC} ${ridge} ${trim} ${timber} ${!!shop} ${lit} ${base} ${pick} ${doorC} ${mural ? side : 0}`, at, { ...o, scale: s0 }, (b) => {
    const r = new Rng(`facade${pick}${W}`), white = '#fff3dc', wall: Look = { mat: 'wall' }, n = Math.max(1, Math.min(5, Math.round(W / 24))), slot = W / n, ww = Math.min(11, slot * 0.42), many = n * floors > 8, doorAt = shop ? (r.chance(0.5) ? 0 : n - 1) : r.int(0, n - 1), low = tone(color, shop || timber ? 0.45 : -0.1); let boxes = many ? 1 : 2, cat = r.chance(0.55) ? 1 : 0;
    b.box(W, 30 + base, D, [0, -base, 0], low, wall); if (floors > 1) { b.box(W, H - 30, D + jut, [0, 30, jut / 2], color, wall); ledge(b, 0, 28.9, D / 2, W, 1.6, jut + 0.7, timber ? C.bark : white); } b.box(W + 1, 3.4, D + 1, [0, -0.6, 0], tone(color, -0.42));
    const win = (x: number, y: number, z: number, w: number, h: number, front: boolean) => {
      const on = r.chance(lit), glass = on ? '#ffd676' : r.pick(['#86c1da', '#74aed0', '#97cfdc']), g: Look = { mat: on ? 'glow' : 'gloss' }, pw = w / 2 - 0.8, ph = h / 2 - 0.8; pane(b, x, y, z + 0.25, w + 1.2, h + 1.2, white); for (const q of LR) for (const e of [0, 1]) pane(b, x + q * (pw / 2 + 0.35), y + 0.95 + e * (ph + 0.7), z + 0.36, pw, ph, tone(glass, e ? -0.1 : 0), g); if (!front) return;
      ledge(b, x, y - 1, z, w + 3, 1.1, 1.7, tone(white, -0.06)); if (cat && r.chance(0.5)) { cat = 0; watcher(b, [x + w * 0.16, y + 0.6, z + 0.5], h * 0.095); }
      if (trim && !shop) for (const q of LR) b.in({ at: [x + q * (w / 2 + 0.7), y + 0.1, z + 0.2], rot: [0, -q * r.range(4, 20), r.range(-1.4, 1.4)] }, () => { const sw = w * 0.47; if (many) pane(b, (q * sw) / 2, 0, 0.3, sw, h + 0.8, trim); else b.shape(plate(sw, h + 0.8, 0.6), [(q * sw) / 2, 0, 0], trim); if (!many) for (let i = 0; i < 3; i++) pane(b, (q * sw) / 2, 1.2 + (i * h) / 3, 0.68, sw * 0.62, h * 0.2, tone(trim, -0.28)); }); else if (!trim) ledge(b, x, y + h + 1, z, w + 3, 1.3, 1.1, tone(color, 0.5));
      if (boxes && r.chance(0.55)) { boxes--; b.shape(plate(w + 1.6, 2.4, 2.6), [x, y - 2, z + 1.2], C.clay); const c = PLANTS[r.int(0, 2)]; for (const q of LR) b.ball(2.1, [x + q * w * 0.25, y + 0.7, z + 2.4], q > 0 ? '#5cae52' : C.green, { seg: 5, scale: [w * 0.135, 0.85, 0.8] }); for (let i = 0; i < 5; i++) { const e: V3 = [x + (i - 2) * w * 0.2, y + (i & 1 ? 2.1 : 0.7), z + (i & 1 ? 3.8 : 4.2)]; b.shape(petals(1.15, true), e, c[i % 3], { rot: [-20, 0, i * 30] }).shape(flat(disc(0.36, 4)), [e[0], e[1] + 0.03, e[2] + 0.08], C.amber, { rot: [-20, 0, i * 30] }); } }
    };
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * slot - W / 2 + r.range(-1, 1) * Math.min(2, slot * 0.05), y = f ? 30 + (f - 1) * 25 : 0, z = f ? F : D / 2; if (f) { win(x, y + 6 + r.range(-0.4, 0.4), z, ww * r.range(0.92, 1.06), 12.5, true); continue; }
      if (i !== doorAt) { if (!shop) win(x, 9.5, z, ww, 12.5, true); continue; }
      pane(b, x, 2, z + 0.3, 10.4, 21.6, white); b.hull(11, 2.2, 5, [x, 0, z + 2.4], 'stone').box(11, 2.4, 5, [x, -0.2, z + 2.4], '#ead9c0').shape(plate(7.8, 17, 0.7), [x, 2.2, z + 0.2], doorC); for (const q of LR) pane(b, x + q * 1.75, 12, z + 0.98, 2.5, 5.6, '#ffdf8a', { mat: 'glow' }); pane(b, x, 4, z + 0.98, 6, 5.4, tone(doorC, -0.25)); pane(b, x + 2.9, 10.2, z + 1.05, 0.8, 0.8, C.brass); pane(b, x, 19.7, z + 0.5, 7.4, 2.9, '#a5d5e2'); if (!shop) ledge(b, x, 23.4, z, 13, 1.3, 3, tone(roofC, -0.1)); /* a shop has its awning there */
    }
    b.in({ rot: 180 }, () => { const m0 = Math.max(1, Math.min(2, n)); for (let f = 0; f < floors; f++) for (let i = 0; i < m0; i++) win((i + 0.5) * (W / m0) - W / 2, 9 + (f ? 5 + (f - 1) * 25 + 22 : 0), D / 2, 9, 11.5, false); });
    if (shop) { // window, board, awning
      const l = doorAt === 0 && n > 1 ? slot / 2 : n > 1 ? -slot / 2 : 0, sw = W - (n > 1 ? slot : 14) - 4, z = D / 2, m0 = Math.max(2, Math.round(sw / 11)); pane(b, l, 2.6, z + 0.25, sw, 17.6, trim || C.pine); for (let i = 0; i < m0; i++) pane(b, l + (i + 0.5) * (sw / m0) - sw / 2, 7.4, z + 0.36, sw / m0 - 1.1, 11.8, '#ffe2a0', { mat: 'glow' }); ledge(b, l, 5.8, z, sw + 1, 1.2, 1.4, white); 
      for (let i = 0; i < m0; i++) { // on show: a fish, a cake, a bottle of milk
        const g = (i + pick) % 3; b.in({ at: [l + (i + 0.5) * (sw / m0) - sw / 2, 7, z + 0.6], scale: 1.3 }, () => {
          if (g === 0) b.shape(flat(move(FISH, 3.1)), [0, 2.2, 0], [C.orange, C.blue, C.rose][pick % 3], { rot: [0, 0, 14] }).shape(flat(disc(0.34, 6)), [1.75, 2.95, 0.06], C.white);
          else if (g === 1) b.shape(plate(5, 2, 0.7), [0, 0, 0], C.rose).shape(plate(3.4, 1.7, 0.7), [0, 2, 0], C.white).shape(flat(disc(0.62, 7)), [0, 4.2, 0.3], C.red);
          else b.shape(flat([[-1.25, 0], [1.25, 0], [1.25, 3], [0.5, 4.3], [0.5, 5.4], [-0.5, 5.4], [-0.5, 4.3], [-1.25, 3]]), [0, 0, 0], C.white).shape(flat([[-0.7, 0], [0.7, 0], [0.7, 0.9], [-0.7, 0.9]]), [0, 5.2, 0.06], C.blue);
        });
      }
      const c = [r.pick([C.red, C.green, C.blue, C.amber]), C.white], m1 = Math.max(5, Math.round(W / 6.4) | 1), p = (W - 2) / m1; for (let i = 0; i < m1; i++) { const x = (i + 0.5) * p - W / 2 + 1; b.shape(skin((u, v) => [x + (u - 0.5) * p, 20.2 + v * 4.4, z + 8 * (1 - v)], 1, 1), [0, 0, 0], c[i & 1], { mat: 'cloth' }).shape(flat([[-p / 2, 0], [p / 2, 0], [p * 0.36, -2.1], [0, -2.7], [-p * 0.36, -2.1]]), [x, 20.2, z + 8], tone(c[i & 1], -0.06), { mat: 'cloth' }); }
      b.shape(plate(W - 4, 4.6, 1), [0, 25, z + jut - 0.2], c[0]).feel(skin((u, v) => [(u - 0.5) * (W - 2), 20.2 + v * 4.4, z + 8 * (1 - v)], 1, 1), [0, 0, 0], { type: 'road', foot: 'cloth', oneWay: true });
    }
    if (timber) { const c = C.bark, bar = (x0: number, y0: number, x1: number, y1: number, d = 0) => { const a = Math.atan2(y1 - y0, x1 - x0), hx = -Math.sin(a) * 0.85, hy = Math.cos(a) * 0.85, s = G.shape(); G.quad(s, [x0 - hx, y0 - hy, 0], [x1 - hx, y1 - hy, 0], [x1 + hx, y1 + hy, 0], [x0 + hx, y0 + hy, 0]); b.shape(s, [0, 0, F + 0.18 + d], c); }; for (let f = 1; f < floors; f++) { const y = 30 + (f - 1) * 25; bar(-W / 2, y + 24.4, W / 2, y + 24.4, 0.06); for (let i = 0; i <= n; i++) bar(i * slot - W / 2 + (i ? (i === n ? -0.9 : 0) : 0.9), y, i * slot - W / 2 + (i ? (i === n ? -0.9 : 0) : 0.9), y + 24.4); bar(-W / 2 + 1, y + 1, -W / 2 + slot * 0.2, y + 12, -0.06); bar(W / 2 - 1, y + 1, W / 2 - slot * 0.2, y + 12, -0.06); } }
    else if (!many) for (let i = 0; i < 2; i++) { const x = (i ? 1 : -1) * (W / 2 - 3.4), y = r.range(4, H - 8), z = y > 30 ? F : D / 2; if (Math.abs(y - 30) > 5) b.shape(flat([[-2.4, -1.6], [0.4, -2.2], [2.6, -0.8], [2.2, 1.4], [0.2, 2], [-1.8, 1.3]]), [x, y, z + 0.1], '#ffffff', { mat: 'brick' }); }
    b.hull(W, 30 + base, D, [0, -base, 0], 'stone'); if (floors > 1) b.hull(W, H - 30, D + jut, [0, 30, jut / 2], 'stone');
    if (roof === 'gable') {
      const along = ridge === 'z' ? D + jut : W, half = (ridge === 'z' ? W : D + jut) / 2, rise = half * r.range(0.72, 0.92), over = 2.2, L = along / 2 + 1.8, t = over / half, sag = Math.min(1.6, along * 0.03); b.in({ at: [0, H, jut / 2], rot: ridge === 'z' ? 0 : 90 }, () => {
        for (const q of LR) { pane2(b, half, rise, q * along / 2, q, color); const P = (dy: number) => (u: number, v: number): V3 => { const z = (u - 0.5) * 2 * L * -q, y = rise * v - t * rise * (1 - v); return [q * (half + over) * (1 - v), y + 0.35 + dy - sag * v * (1 - ((u - 0.5) * 2) ** 2), z]; }; b.shape(skin(P(0.9), 4, 1), [0, 0, 0], roofC, { mat: 'tiles' }).shape(skin((u, v) => P(-0.1)(1 - u, v), 2, 1), [0, 0, 0], tone(roofC, -0.4)); for (const e of LR) b.beam([q * (half + over), -t * rise + 0.6, e * L], [0, rise + 0.9, e * L], 1.5, 0.7, white); const s = G.shape(), x = q * (half + over); G.quad(s, [x, -t * rise + 0.3, q * L], [x, -t * rise + 0.3, -q * L], [x, -t * rise + 1.3, -q * L], [x, -t * rise + 1.3, q * L]); b.shape(s, [0, 0, 0], white); }
        const cz = (r.chance(0.5) ? 1 : -1) * along * 0.24, cx = half * 0.45 * side, cy = rise * 0.5; b.box(6, 12, 5, [cx, cy - 3, cz], '#ffffff', { mat: 'brick' }).box(7.2, 1.2, 6.2, [cx, cy + 9, cz], white).cyl(1.5, 3.6, [cx, cy + 10, cz], C.clay, { r2: 1.25, sides: 6, open: true }).feel(G.prism(half * 2 + over * 2, rise + t * rise, L * 2), [0, -t * rise + 0.9, 0], 'tile').hull(6, 13, 5, [cx, cy - 3, cz], 'stone');
      }); if (ridge === 'z') { const y = H + rise * 0.24, z = F + 0.3; b.shape(flat(disc(3.5, 10)), [0, y + 3, z], white).shape(flat(disc(2.8, 10)), [0, y + 3, z + 0.1], '#8ecbdb', { mat: 'gloss' }); pane(b, 0, y + 0.3, z + 0.16, 0.6, 5.4, white); pane(b, 0, y + 2.7, z + 0.16, 5.4, 0.6, white); } else for (const q of LR) b.in({ rot: q * 90 }, () => { const y = H + rise * 0.3; b.shape(flat(disc(3, 9)), [-jut / 2, y + 2, W / 2 + 0.2], white).shape(flat(disc(2.3, 9)), [-jut / 2, y + 2, W / 2 + 0.3], '#8ecbdb', { mat: 'gloss' }); });
    } else {
      const P: P2[] = [[[-1, 0], [1, 0], [1, 3], [0.62, 3], [0.62, 6.4], [0.28, 6.4], [0.28, 9.6], [-0.28, 9.6], [-0.28, 6.4], [-0.62, 6.4], [-0.62, 3], [-1, 3]], [[-1, 0], [1, 0], [1, 3], [0.72, 3.6], [0.55, 6], [0.3, 8.6], [0, 9.4], [-0.3, 8.6], [-0.55, 6], [-0.72, 3.6], [-1, 3]], [[-1, 0], [1, 0], [1, 3.6], [-1, 3.6]]][roof === 'terrace' ? 2 : pick % 3].map(([x, y]): P2 => [x * (W / 2 + 0.4), y]); b.extrude(P, 1.6, [0, H, F - 0.8], color, wall); ledge(b, 0, H - 0.6, F, W + 0.8, 1.5, 1.2, white);
      for (const q of LR) b.box(1.6, 3, D + jut - 1.6, [q * (W / 2 - 0.8), H, jut / 2 - 0.8], color, wall); b.box(W, 3, 1.6, [0, H, 0.8 - D / 2], color, wall).shape(flat([[-W / 2 + 1, -D / 2 + 1], [W / 2 - 1, -D / 2 + 1], [W / 2 - 1, F - 1], [-W / 2 + 1, F - 1]].map(([x, z]): P2 => [x, -z])), [0, H + 0.1, 0], roof === 'terrace' ? '#e79c70' : '#d9b08c', { rot: [-90, 0, 0] }); b.hull(W, 3, 1.6, [0, H, F - 0.8], 'stone').hull(W, 3, 1.6, [0, H, 0.8 - D / 2], 'stone'); for (const q of LR) b.hull(1.6, 3, D, [q * (W / 2 - 0.8), H, jut / 2], 'stone');
      if (roof === 'flat') b.box(8, 9, 9, [side * W * 0.24, H, -D * 0.16], tone(color, -0.12), wall).box(9.4, 1, 10.4, [side * W * 0.24, H + 9, -D * 0.16], roofC).shape(plate(5, 7.4, 0.4), [side * W * 0.24, H, -D * 0.16 + 4.5], doorC).cyl(1.2, 5, [-side * W * 0.25, H, D * 0.1], C.steel, { sides: 6, open: true }).cyl(2.2, 1.3, [-side * W * 0.25, H + 5, D * 0.1], C.steel, { r2: 0.3, sides: 6 }).hull(9, 10, 10, [side * W * 0.24, H, -D * 0.16], 'stone');
      else { const x = W * 0.36, z = D * 0.32, c = [r.pick([C.orange, C.rose, C.teal]), C.white]; for (const e of LR) for (const q of LR) b.cyl(0.5, 17, [e * x, H, q * z], C.wood, { sides: 4, open: true }); for (let i = 0; i < 7; i++) b.shape(skin((u, v) => [((i + u) / 7 - 0.5) * (2 * x + 2), H + 17.2 - Math.sin(v * Math.PI) * 2, (0.5 - v) * (2 * z + 2)], 1, 3), [0, 0, 0], c[i & 1], { mat: 'cloth' }); b.feel(skin((u, v) => [(u - 0.5) * (2 * x + 2), H + 17.2 - Math.sin(v * Math.PI) * 2, (0.5 - v) * (2 * z + 2)], 1, 4), [0, 0, 0], { type: 'road', foot: 'cloth', oneWay: true }); for (const q of LR) { b.box(5, 4, 5, [q * W * 0.4, H, -D * 0.38], C.clay).cyl(4.2, 11, [q * W * 0.4, H + 3.6, -D * 0.38], q > 0 ? C.green : '#5cae52', { r2: 0.3, sides: 7, open: true }); } b.cyl(4, 0.7, [0, H + 6, 0], white, { sides: 9 }).cyl(0.6, 6, [0, H, 0], C.iron, { sides: 4, open: true }); }
    }
    const rs = new Rng(`side${pick}`), m1 = D > 60 ? 2 : 1; for (const q of LR) if (!mural || q !== side) b.in({ rot: q * 90 }, () => { // a side wall has a mural or windows; nothing sticks out, for cats run along here
      for (let f = 0; f < floors; f++) for (let i = 0; i < m1; i++) { if (rs.chance(f ? 0.12 : 0.4)) continue; const x = (i + 0.5) * (D / m1) - D / 2 + rs.range(-0.12, 0.12) * D, y = f ? 36.5 + (f - 1) * 25 : 9.5; win(x, y, W / 2, 9.4, 12.5, false); ledge(b, x, y - 1, W / 2, 12, 1.1, 0.5, tone(white, -0.06)); }
    });
  }, (s) => { if (mural) say(k, s, { at: [side * (W / 2 + 0.12), H * 0.52, 0], rot: [0, side * 90, 3], size: [Math.min(D * 0.62, H * 0.6), Math.min(D * 0.62, H * 0.6)], icon: mural, fg: tone(color, 0.62) }); if (shop) say(k, s, { at: [0, 27.3, D / 2 + jut + 0.86], size: [Math.min(W - 7, shop.length * 4), 3.8], text: shop, fg: C.cream }); });
}
/** Gable triangle, `q` = the way it faces along z. */
function pane2(b: Brush, half: number, rise: number, z: number, q: number, c: Hex): void { b.shape(flat([[-half, 0], [half, 0], [0, rise]]), [0, 0, z], c, { mat: 'wall', rot: q > 0 ? 0 : 180 }); }
