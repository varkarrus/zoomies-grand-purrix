// HOME: KITCHEN, LIVING ROOM, CAT THINGS. 1 metre = 10 units (outdoor tracks pass scale 0.4). name(k, at, options)
//
// All stand on y = 0 at `at` with their front to +z and also take { rot, scale, tint, solid, seed }. Whatever you leave open (colour, style, contents) is
// picked from the place, so a row of anything is a varied row; `seed` pins it. `color` repaints the main part and leaves the white and gold details alone,
// `tint` multiplies everything. Sizes below are width x height x depth.
// SOLID: tops, seats, boards, books, boxes, bread, fruit; all good to stand on, and what is under 1 high a running cat steps onto by itself. Tables, chairs, stools
// and televisions can be raced under. NOT SOLID: rug, doormat, single plate, egg, lying toast, cutlery, pictures, clocks, curtains, leaves, flowers, bows. (A giant plate
// in the middle of the road wants a low cylinder of your own under it.)
// Textile = fabric | dots | stripes | gingham | plaid | knit | tufted. `bounce` is a jump power: 24 / 30 / 36 / 42 throws a cat 5 / 8 / 12 / 16 high.
// Lamps, a television that is on and an open fridge bring their own light (light: false when there are many), candles only with light: true.
// Clock tails, cat flaps, records and dangling toys move by themselves. Built inside a k.mover of yours they stand still and the live cats stay away; inside a k.prop of
// yours the lights and all lettering are missing as well, so place such props directly.
// Triangles: small things 60 to 400 (those with a face or a lot in them up to 700), a row of books 230, furniture 500 to 1500. Heaviest: open fridge 1900, catTree and sofa 1850, open curtains 1750, mixed shelf 1700.
// To restyle all of it for one track, declare a material of MATS below first: m(k, 'p-home-planks', { tex: 'planks', color: '#8a5a3a', ... }).
//
// TABLEWARE AND FOOD
//   mug            1.5 x 1 x 1         style stripes|dots|face (a cat, tail for a handle, 1.3 high)|heart|plain, fill coffee|tea|milk|cocoa|juice|water|lemonade|empty, color
//   plate          2.6 across, 0.3     style fish|rim|flower|plain, color, stack 1 (a pile of so many, 0.15 each; solid from 4 on)
//   bowl           1.9 across, 0.76    fill cereal|soup|milk|fruit (1.8 high)|empty, color
//   glass          0.9 across, 1.45    fill as mug, straw (to 2.1)
//   bottle         1 to 1.4 wide       kind wine 3.2 high|milk 2.3|oil 3.4|soda 2.2|catsup 2.5, color
//   jar            1.6 to 2.2 wide     kind jam 1.2 high|honey (a hive, with bee) 2|cookies 2.5|pickles 2.5|cat (a china one) 2.6, color
//   figurine       1.4 x 1.7, a cat    size 1.6, mood calm|smug|sleep|grin|shock, color
//   teapot         4 x 2 x 2.3         style dots|cat|stripes, color; the spout points to -x
//   kettle         3.5 x 2.8 x 2.5     color; the spout points to +x
//   pot            3.6 x 2.3 x 2.9     style lid|soup (spoon and a fish tail, to 3.5)|cat (one sits in it, 3.2), color
//   pan            3.5 across          food egg|smile|fish|empty, color; the handle points to +x and ends at 4.3, 1 high
//   friedEgg       1.5 across, 0.4
//   fruit          0.8 to 1.5 high     kind apple (sometimes with a lodger)|pear|lemon|orange|banana 2 long|strawberry|cherries|melon (a slice, 2.6 x 1.4)|pineapple 2.3 high, color
//   bread          to 1.5 high         kind loaf 3.9 long|round (a sleeping cat, 2.7 across, ears to 1.7)|baguette 6 long
//   toast          1.6 across, flat    on butter|jam|fish|plain, standing (1.5 high)
//   cheese         2.3 x 1.2 x 2.3     size 1 (a factor)
//   cerealBox      2.1 x 3.3 x 1.35    brand 'PURRIOS' and others, color
//   milkCarton     1.3 x 2.6 x 1.3     text 'MILK', color
//   cutlery        2.4 long, flat      kind fork|knife|spoon|setting (napkin, plate and all, 4.9 wide), color; handles to +z
//   saltPepper     1.6 x 1.6 x 0.8     two cats, leaning on each other
//   cuttingBoard   5.2 x 0.24 x 2.5    food cucumber|cheese|bread (1.3 high)|none
//   utensils       2.4 x 4.2 x 1.7     whisk, spatula and wooden spoon in a pot; color
//
// FURNITURE
//   chair          4.7 x 9.4 x 5.5     back cat (5.2 wide)|slats, cushion Textile|none, color, bounce; seat at 4.6 (4.9 with a cushion)
//   stool          3.6 across          h 5 (5.4 with its pad), seat Textile|wood (a cat painted on it), color, bounce
//   table          16 x 7.5 x 9        w, d, h, cloth Textile|runner|none, color, socks true; the top is free and exactly h high, room to race underneath
//   roundTable     10 across           r 5, h 7.5, cloth Textile|none, color
//   armchair       10 x 11 x 8.4       w 9.4, color, cloth Textile (cushions), accent (their colour), blanket, bounce; seat at 4.55, arms at 6.8
//   sofa           20.6 x 9.1 x 8.2    w 20 (seats of about 5.6), cushions true, and all of armchair
//   cushion        4.3 square, 1.3     size 3.6 (without its pompoms), cloth Textile|cat (a flat cat with ears and tail, 4.5 x 2 x 3.4), color, bounce
//   rug            18 x 10.5, flat     w 16, d 10 (without the fringe), round (10 across), style kilim|stripes|braid, color
//   shelf          12.9 x 19.3 x 4     w 12, h 18, d 3.4, n boards (4), fill mixed|books|none, color. Books are solid: to climb it take fill none (or mixed, half of every board
//                                      is free) and h / n below 4
//   wallShelf      9 x 2.6 deep        w, d, fill none|books|mixed, color; `at` on the wall, in the middle of the back edge, at the height of the board's top
//   bookRow        8 x 3 x 2.2         length, height, depth; cheap, six arrangements (seed 0 to 5): use hundreds. The pages show at the back
//   book           2.5 x 0.6 x 3       pose flat|up (3 high)|open (4.6 x 0.5 x 3)|tent (2.1 high), w 2.2, h 3, t 0.6, color; an open one at scale 3 to 5 is a fine ramp from the side
//   bookStack      4 x 2.8 x 3.7       n 4
//   cabinet        8 x 9 x 6.4         kind doors|drawers|sink (tap to 12.3)|oven|wall, w, h, d, color; put several side by side, tops exactly h high. The wall kind is
//                                      8 x 7 x 3.4, `at` on the wall, at its lower edge
//   chest          9.5 x 9.5 x 4.9     w, h, d, rows 4, color, stairs (all drawers pulled out, to z 8: four leaps to the top). Otherwise one drawer hangs open to z 4.7;
//                                      mouse hole at the back
//   fridge         7.6 x 17 x 7.7      open (light on, supper, shelves at 4.5 and 7.9 to climb; the door reaches out to x 8.7, z 8.8), light, color
//   radiator       9.1 x 6.1 x 2       w 8, h 6, cat (a live one asleep on top), color; its tap is at +x
//   floorLamp      5.8 x 15 x 6        color, light
//   tableLamp      3.7 x 5.8 x 3.7     color, cat (its coat, a colour), light
//   pendantLamp    shade 4.9 (globe 4.5)    drop 8, style enamel (sleeping cat)|globe, color, light; `at` on the ceiling
//   candle         stick 2.3 x 2.3, pillar 1.8 x 2.4, candelabra 4.6 x 5    kind stick|pillar|candelabra, out, light, color
//   television     8.3 x 8.7 (11.9 with its aerial) x 5.1    show fish|bird|bars|mouse|off, legs true, light, color
//   recordPlayer   5.1 x 7.6 x 4.5     a gramophone; playing true, color
//
// ON THE WALL (`at` is a point on the wall, the front looks away from it)
//   pictureFrame   4 x 5 with its frame, the nail 0.9 above    w, h, art gentleman|lady|king|sailor|artist|mouse|behind|loaf|fish|moon|long (10 x 4), frame gold|wood|white, straight; at its middle
//   wallClock      4 x 4.5             r 2, time [h, m], tail true, color; at the middle of its dial, the tail swings below
//   windowFrame    11.5 x 14.6         w 10, h 13, view day|dusk|night|none, color; at the middle of its lower edge, the sill is 1.7 deep and carries a cat
//   curtains       15.2 x 17.4         w 13, h 17, closed, cloth Textile, color; at the floor line, below the middle of the rod
//   door           11.5 x 22.4         w 9, h 21, open 0 (degrees), flap true (a real hole, 3.2 x 3.3: race through it, and cut your wall there), frame true, color; stands in the
//                                      middle of its threshold
//
// AROUND THE HOUSE
//   plant          monstera 5.4 x 5.7, cactus 3.5 x 4.5, snake 2.6 x 5.1, trailing 3.2 wide    kind, drop 3.5 (how far trailing hangs below the pot, toward +z), pot (colour)
//   vase           1.4 to 2 high, 4.5 with flowers    flowers tulips|daisies|sunflowers|none, form 0 fish|1 stripes|2 a sleeping face, color
//   basket         4.3 across, 3.2     fill yarn (5.4 high)|laundry|cat (low, a live one asleep)|empty (jump in), r 2, color
//   cardboardBox   5 x 4.1 x 4.5       w, h, d, pose closed|open (8 across its flaps; jump in)|tunnel (run through along z), cat (looks out of an open one)
//   gift           3 x 2.2 x 3, 2.4 x 2.8 x 2.4 or 4 x 1.6 x 3    w, h, d, color, ribbon; the bow adds 1 to 1.2 on top
//   alarmClock     1.9 x 2.5 x 1.2     color
//   bucket         3.6 x 2.7           fill water|foam|empty, color; its handle stands up to 4.3
//   broom          3.6 x 12.4          lean 9 (degrees, back toward a wall), color
//   umbrellaStand  2.6 across, 7.4     color
//   slippers       4.3 x 1.8 x 4       the Human's, a pair, one of them awake; color
//   doormat        7 x 3.6, flat       text 'WIPE\nYOUR PAWS'
//
// CAT THINGS
//   yarnBall       2.6 across          r 1.3, thread 5 (loose wool toward +x, 0 for none), color, bounce
//   toyMouse       1.2 x 1.1 x 1.7     (1.5 high with its key) and a tail to z -2.1; windup, color
//   scratchingPost 5 x 9.7 x 5         h 8, color; can be climbed, up onto its board
//   catTree        12.1 x 20 x 9       color, accent, ramp (in front on the right, out to z 12.2, up to the first step), cat (asleep in the nest); steps at 5 right, 10.1 left, 14.6 right and
//                                      19 left. Each step has a post that ends on the next one of its side: ramp, first step, post, 14.6 in two seconds. The hole in the
//                                      cabin goes right through from front to back, 3.6 wide
//   catBed         6.5 across          pad Textile, cat (a live one asleep), color, bounce; the rim is lowest in front, there cats run in
//   foodBowl       3.2 across, 1       fill kibble (1.4)|water|milk|empty, name (else a fish), color
//   featherToy     2.5 x 5.5 x 4       color; never quite still, on a grumpy mouse
//   goldfishBowl   3 across, 2.8       sign true (HELP), color of the fish
//
// Also exported, for props of your own: the brushes (paint, gloss, metal, sheer, leaf, lamp ...), colours, decals() and face() to put a cat's face on
// anything, ears(), bar(), pipe(), sheet(), warp(), flat(), stroke(), runny(), and the shapes of the small things (mugShape, bottleShape, catFigure, bookShape ...).
import { Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three';
import type { Hex, MatSpec, SignData, SurfSpec, SurfType, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import { m } from './common.ts';
import type { PropOpts } from './common.ts';

// ================================================================================================= paint box

/** Untextured materials are all white and share one draw call: the colour comes from `tint`. A track may declare any of these first to restyle every prop. */
const MATS: Record<string, MatSpec & { surf?: SurfType | SurfSpec }> = {
  paint: { color: '#ffffff' }, // matte: painted wood, dough, paper, clay
  gloss: { color: '#ffffff', spec: 0.45 }, // glaze, enamel, fruit
  shine: { color: '#ffffff', ink: 0 }, // a painted highlight, without an outline
  metal: { color: '#ffffff', spec: 0.95 },
  sheer: { color: '#ffffff', double: true }, // thin things seen from both sides
  leaf: { color: '#ffffff', double: true, sway: 0.008 },
  lamp: { color: '#ffffff', shade: 'glow', emissive: 0.3 },
  shade: { color: '#ffffff', shade: 'glow', emissive: 0.22, double: true },
  flame: { color: '#ffffff', shade: 'glow', emissive: 0.25 },
  glass: { color: '#dff3ff', shade: 'glass', alpha: 0.2 },
  planks: { tex: 'planks', color: '#f1c48c', color2: '#a56a40', scale: 13 },
  fabric: { tex: 'fabric', color: '#fffaf2', color2: '#e2d6cc', scale: 7, double: true },
  tufted: { tex: 'leather', color: '#f4e6da', color2: '#cfa98a', scale: 5.4 },
  knit: { tex: 'knit', color: '#fff8ec', scale: 2.6 },
  yarn: { tex: 'yarn', color: '#fff4e8', scale: 4.4 },
  carpet: { tex: 'carpet', color: '#fff3e0', surf: 'scratch' },
  sisal: { tex: 'sisal', color: '#dcb47c', surf: 'scratch' },
  gingham: { tex: 'gingham', color: '#e2523f', color2: '#fff6e2', scale: 4.6, double: true },
  dots: { tex: 'dots', color: '#fff6e6', color2: '#f0a49a', scale: 3.4, double: true },
  stripes: { tex: 'stripes', color: '#f0b6a6', color2: '#fffaf0', scale: 4.4 },
  plaid: { tex: 'plaid', color: '#d8503c', color2: '#2d5568', color3: '#ffd873', scale: 5 },
  rug: { tex: 'rug', color: '#d9503f', color2: '#2f7f86', color3: '#f3b545', surf: { type: 'road', foot: 'carpet' } },
  card: { tex: 'cardboard', color: '#d9a56b', color2: '#8a5433' },
  gift: { tex: 'giftwrap', color: '#fff6e4', color2: '#f3c4b4', color3: '#ffe19a' },
};
interface Extra { sides?: number; seg?: number; step?: number; arc?: number; open?: boolean; flat?: boolean; r2?: number; part?: number; squash?: number; straight?: boolean; closed?: boolean; round?: number; holes?: P2[][] }
type Paint = (tint?: Hex | number, at?: V3, o?: Partial<Prim> & Extra) => Prim & Extra;
const brush = (mat: string): Paint => (tint, at, o) => ({ mat: `p-home-${mat}`, tint, at, ...o });
export const paint = brush('paint'), gloss = brush('gloss'), metal = brush('metal'), sheer = brush('sheer'), leaf = brush('leaf'), lamp = brush('lamp'), shaded = brush('shade'), flame = brush('flame'), clear = brush('glass');
export const planks = brush('planks'), sisal = brush('sisal'), carpet = brush('carpet'), woven = brush('rug'), card = brush('card'), wrapping = brush('gift');

/** Cloth for cushions, covers and curtains. Gingham and plaid keep their own colours, the others take the colour they are given. */
export type Textile = 'fabric' | 'dots' | 'stripes' | 'gingham' | 'plaid' | 'knit' | 'tufted';
export const cloth = (t: Textile, c?: Hex, at?: V3, o?: Partial<Prim> & Extra): Prim & Extra => ({ mat: `p-home-${t}`, tint: t === 'gingham' || t === 'plaid' ? undefined : c, at, ...o });

export const CREAM = '#fff3da', WHITE = '#fffaf0', INK = '#3a2944', RED = '#e2523f', TEAL = '#2f979c', SKY = '#6bbbe0', MUSTARD = '#f2b138', BUTTER = '#ffd873', LEAF = '#62ab4b', MOSS = '#3d7d49', NAVY = '#33508a', PLUM = '#8b4f93', LILAC = '#bda2e2', PINK = '#ffa3b5', ROSE = '#e4688a';
export const OAK = '#e5b27a', WOOD = '#c4834a', WALNUT = '#8b5433', COCOA = '#6a3c28', GOLD = '#f3b73e', STEEL = '#c6d6e6', CLAY = '#dc7a4e';
export const COATS: Hex[] = ['#f39a4a', '#9a9ac0', INK, '#f3e3c3'];
export const GLAZES: Hex[] = [RED, TEAL, MUSTARD, '#5e90dc', ROSE, LEAF], PAINTS: Hex[] = ['#4fa9ab', '#f0c04f', '#e8694f', '#8fc98f', '#7fa9dc', '#f3e3c3'], CLOTHS: Hex[] = ['#e0604b', '#3f9ca0', '#eeb048', '#8a6fc0', '#6fae62', '#e07f9b'];

const ON_WOOD: SurfSpec = { type: 'road', foot: 'wood' }, ON_CLOTH: SurfSpec = { type: 'road', foot: 'cloth' }, ON_TILE: SurfSpec = { type: 'road', foot: 'tile' }, ON_METAL: SurfSpec = { type: 'road', foot: 'metal' }, ON_PAPER: SurfSpec = { type: 'road', foot: 'paper' }, ON_YARN: SurfSpec = { type: 'road', foot: 'yarn' };

// =================================================================================================== toolbox

export type P2 = [number, number];
const TAU = Math.PI * 2, A = new Vector3(), B = new Vector3(), C = new Vector3();
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Surface from a formula over u, v in 0..1 (u to the right, v up as seen from its front), normals included. `W`, `H`: its size, for the texture. */
export function sheet(nu: number, nv: number, fn: (u: number, v: number) => V3, W = 1, H = 1): Shape {
  const s = G.shape(), e = 2e-3, in01 = (x: number) => Math.min(1 - 4 * e, Math.max(4 * e, x));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = fn(u, v), a = in01(u), b = in01(v); // the normal is taken a hair inside, where poles and edges are well behaved
    A.set(...fn(a + e, b)).sub(C.set(...fn(a - e, b))); B.set(...fn(a, b + e)).sub(C.set(...fn(a, b - e))); A.cross(B); if (A.lengthSq() < 1e-18) A.set(0, 1, 0); A.normalize(); G.vert(s, ...p, A.x, A.y, A.z, u * W, v * H);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, d = a + nu + 1; s.i.push(a, a + 1, d + 1, a, d + 1, d); }
  return s;
}

/** Pushes every point of a shape somewhere else (taper, lean, bend, wrap); normals follow exactly. */
export function warp(s: Shape, f: (x: number, y: number, z: number) => V3): Shape {
  const e = 1e-3, X = new Vector3(), Y = new Vector3(), Z = new Vector3();
  for (let i = 0; i < s.p.length; i += 3) {
    const [x, y, z] = [s.p[i], s.p[i + 1], s.p[i + 2]], [nx, ny, nz] = [s.n[i], s.n[i + 1], s.n[i + 2]], p = f(x, y, z);
    X.set(...f(x + e, y, z)).sub(C.set(...p)); Y.set(...f(x, y + e, z)).sub(C); Z.set(...f(x, y, z + e)).sub(C);
    A.copy(Y).cross(Z).multiplyScalar(nx).add(B.copy(Z).cross(X).multiplyScalar(ny)).add(B.copy(X).cross(Y).multiplyScalar(nz)).normalize();
    s.p.splice(i, 3, ...p); s.n.splice(i, 3, A.x, A.y, A.z);
  }
  return s;
}
/** Wraps something flat (facing +z) around an upright cylinder of radius R. */
export const wrap = (s: Shape, R: number): Shape => warp(s, (x, y, z) => [Math.sin(x / R) * (R + z), y, Math.cos(x / R) * (R + z)]);

/** Flat cut-out facing +z, no thickness: paint on things. */
export function flat(pts: P2[]): Shape {
  const s = G.shape(), v = pts.map((p) => new Vector2(p[0], p[1])); if (ShapeUtils.area(v) < 0) v.reverse();
  for (const p of v) G.vert(s, p.x, p.y, 0, 0, 0, 1, p.x, p.y); for (const t of ShapeUtils.triangulateShape(v, [])) s.i.push(t[0], t[1], t[2]); return s;
}
export const oval = (rx: number, ry = rx, n = 10, a0 = 0): P2[] => Array.from({ length: n }, (_, i): P2 => [Math.cos(a0 + (i / n) * TAU) * rx, Math.sin(a0 + (i / n) * TAU) * ry]);
export const mirror = (half: P2[]): P2[] => [...half, ...half.filter((p) => p[0] > 1e-6).reverse().map(([x, y]): P2 => [-x, y])];
export const grow = (pts: P2[], sx: number, sy = sx, dx = 0, dy = 0): P2[] => pts.map(([x, y]): P2 => [x * sx + dx, y * sy + dy]);

/** Brush stroke along points, facing +z, thin at both ends. */
export function stroke(pts: P2[], w: number): Shape {
  const s = G.shape(), n = pts.length - 1;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (w / 2) * (0.35 + 0.65 * Math.sin((i / n) * Math.PI)), nx = (-(b[1] - a[1]) / l) * k, ny = ((b[0] - a[0]) / l) * k; G.vert(s, p[0] - nx, p[1] - ny, 0, 0, 0, 1, 0, 0); G.vert(s, p[0] + nx, p[1] + ny, 0, 0, 0, 1, 0, 0); });
  for (let i = 0; i < n; i++) s.i.push(i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1); return s;
}
export const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 5): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = lerp(a0, a1, i / n) * (Math.PI / 180); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

/** Straight round bar from a to b, thickness r0 to r1: legs, spindles, stems, handles. */
export function bar(a: V3, b: V3, r0: number, r1 = r0, sides = 6, open = false): Shape {
  const s = G.cyl(r0, 1, { r2: r1, sides, open }), d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.divideScalar(l || 1));
  for (let i = 0; i < s.p.length; i += 3) { A.set(s.p[i], s.p[i + 1] * l, s.p[i + 2]).applyQuaternion(q); s.p[i] = A.x + a[0]; s.p[i + 1] = A.y + a[1]; s.p[i + 2] = A.z + a[2]; A.set(s.n[i], s.n[i + 1], s.n[i + 2]).applyQuaternion(q); s.n[i] = A.x; s.n[i + 1] = A.y; s.n[i + 2] = A.z; }
  return s;
}
/** Bent round bar with smooth sides (r may vary along it, 0..1): handles, tails, cables, stems. */
export function pipe(points: V3[], r: number | ((k: number) => number), o: { sides?: number; step?: number; closed?: boolean; straight?: boolean; caps?: boolean | 'end' } = {}): Shape {
  const F = G.curve(points.map((p) => ({ p })), { closed: o.closed, step: o.step ?? 0.3, straight: o.straight }), n = F.length, k = o.sides ?? 7, s = G.shape(), R = (i: number): number => (typeof r === 'number' ? r : r(i / (n - 1)));
  for (let i = 1; i < n; i++) { F[i].right.copy(F[i - 1].right).addScaledVector(F[i].tan, -F[i - 1].right.dot(F[i].tan)).normalize(); F[i].up.crossVectors(F[i].right, F[i].tan).normalize(); } // keeps it from twisting
  const rows = o.closed ? n + 1 : n; for (let i = 0; i < rows; i++) { const f = F[i % n], q = R(i % n); for (let j = 0; j <= k; j++) { const a = (j / k) * TAU; A.copy(f.right).multiplyScalar(Math.cos(a)).addScaledVector(f.up, Math.sin(a)); G.vert(s, f.pos.x + A.x * q, f.pos.y + A.y * q, f.pos.z + A.z * q, A.x, A.y, A.z, a * q, f.s); } }
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; s.i.push(a, b, b + 1, a, b + 1, a + 1); }
  if (!o.closed && o.caps !== false) for (const [f, q, e] of [[F[0], R(0), -1], [F[n - 1], R(n - 1), 1]] as const) { if (q < 0.004 || (e < 0 && o.caps === 'end')) continue; const c = G.vert(s, f.pos.x, f.pos.y, f.pos.z, f.tan.x * e, f.tan.y * e, f.tan.z * e, 0, 0); for (let j = 0; j <= k; j++) { const a = (j / k) * TAU; A.copy(f.right).multiplyScalar(Math.cos(a) * q).addScaledVector(f.up, Math.sin(a) * q); G.vert(s, f.pos.x + A.x, f.pos.y + A.y, f.pos.z + A.z, f.tan.x * e, f.tan.y * e, f.tan.z * e, A.x, A.y); } for (let j = 0; j < k; j++) if (e > 0) s.i.push(c, c + 2 + j, c + 1 + j); else s.i.push(c, c + 1 + j, c + 2 + j); }
  return s;
}
/** Rounded box at a third of the usual triangles. */
export const soft = (w: number, h: number, d: number, r: number, seg = 1): Shape => G.roundBox(w, h, d, r, seg);
/** Plump cushion lying on y = 0: corners pulled out, sides sucked in. */
export function pillow(w: number, h: number, d: number, n = 8, pinch = 0.1): Shape {
  const half = (q: number): Shape => sheet(n, n, (u, v) => { const a = Math.sin((u - 0.5) * Math.PI), b = Math.sin((v - 0.5) * Math.PI) * q; return [(w / 2) * a * (1 - pinch * (1 - b * b)), h / 2 + q * (h / 2) * ((1 - a * a) * (1 - b * b)) ** 0.42, (-d / 2) * b * q * (1 - pinch * (1 - a * a)) * q]; }, w, d);
  return join(half(1), half(-1));
}
/** Plump block on y = 0, like a box that has been sat on: `p` 3 is nearly an egg, 9 nearly a box. The texture is wrapped around the x axis: front, top, back. */
export function plump(w: number, h: number, d: number, o: { p?: number; n?: number; m?: number } = {}): Shape {
  const e = 2 / (o.p ?? 5), f = (x: number): number => Math.sign(x) * Math.abs(x) ** e;
  const s = sheet(o.n ?? 12, o.m ?? 4, (u, v) => { const a = (u - 0.25) * TAU, b = (v - 0.5) * Math.PI, c = Math.abs(Math.cos(b)) ** e; return [(-w / 2) * f(Math.sin(b)), (h / 2) * (1 + f(Math.sin(a)) * c), (d / 2) * f(Math.cos(a)) * c]; }); // the seam is underneath
  for (let i = 0, q = 0; i < s.p.length; i += 3, q += 2) { const [x, y, z] = [s.p[i], s.p[i + 1], s.p[i + 2]], u = s.uv[q], side = Math.max(0, 1 - Math.hypot((y / h) * 2 - 1, (z / d) * 2)) * Math.min(h, d) * 0.5; s.uv[q] = x + (Math.abs(x) > w * 0.45 ? Math.sign(x) * side : 0); s.uv[q + 1] = u < 0.12 ? z - d / 2 : u < 0.38 ? y : u < 0.62 ? h + d / 2 - z : u < 0.88 ? 2 * h + d - y : 2 * h + 1.5 * d + z; }
  return s;
}
const lay = (s: Shape): Shape => { for (let i = 0, q = 0; i < s.p.length; i += 3, q += 2) { s.uv[q] = s.p[i]; s.uv[q + 1] = -s.p[i + 2]; } return s; };
/** The same for a round pad made with sheet(n, m, ...) from its rim to its middle: down the sides the texture runs on instead of smearing. */
const stretch = (s: Shape, n: number, m: number): Shape => { let far = 0; for (let j = m; j >= 0; j--) { const a = j * (n + 1) * 3, b = a + (n + 1) * 3; if (j < m) far += Math.hypot(s.p[a] - s.p[b], s.p[a + 1] - s.p[b + 1], s.p[a + 2] - s.p[b + 2]); for (let i = 0; i <= n; i++) { const q = (j * (n + 1) + i) * 2, t = (i / n) * TAU; s.uv[q] = Math.sin(t) * far; s.uv[q + 1] = -Math.cos(t) * far; } } return s; };
/** Rectangle with round corners, anticlockwise from the bottom right. */
export const roundRect = (w: number, h: number, r: number, n = 3): P2[] => ([[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]] as const).flatMap(([x, y, a]) => arc(x * (w / 2 - r), y * (h / 2 - r), r, r, a, a + 90, n));
/** Cloth hanging down over the edge of a table top (outline as seen from above, centred), its upper edge at y = 0. */
function skirt(outline: P2[], drop: number, waves: number, n: number): Shape {
  const len: number[] = [0], P = [...outline, outline[0]]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = len[len.length - 1];
  const on = (u: number): P2 => { const l = (((u % 1) + 1) % 1) * L; let i = 1; while (i < len.length - 1 && len[i] < l) i++; const t = (l - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)]; };
  return sheet(n, 2, (u, v) => { const [x, y] = on(u), a = on(u + 0.004), b = on(u - 0.004), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, q = 1 - v, out = 0.06 + q * (0.1 + 0.2 * (0.5 + 0.5 * Math.sin(u * waves * TAU))); return [x + ((a[1] - b[1]) / l) * out, -drop * q * (1 + 0.06 * Math.sin(u * waves * TAU + 1)), -(y - ((a[0] - b[0]) / l) * out)]; }, L, drop);
}
/** Fringe hanging from y = 0, centred, facing +z: a strip of `n` tassels. */
function threads(w: number, len: number, n: number): Shape { const s = G.shape(); for (let i = 0; i < n; i++) { const a = (i / n - 0.5) * w, b = a + (w / n) * 0.8, y = -len * 0.62; G.quad(s, [a, y, 0], [b, y, 0], [b, 0, 0], [a, 0, 0]); const tip = G.vert(s, (a + b) / 2, -len, 0, 0, 0, 1, 0, 0); s.i.push(tip, tip - 3, tip - 4); } return s; }
export function join(...list: Shape[]): Shape { const o = G.shape(); for (const s of list) { const b = o.p.length / 3; o.p.push(...s.p); o.n.push(...s.n); o.uv.push(...s.uv); for (const i of s.i) o.i.push(b + i); } return o; }

// Outlines, about 2 units wide, for cut-outs, silhouettes and paint.
export const FISH: P2[] = [[1, 0.02], [0.74, 0.3], [0.28, 0.44], [-0.2, 0.33], [-0.54, 0.1], [-1, 0.44], [-0.84, 0], [-1, -0.44], [-0.54, -0.1], [-0.2, -0.33], [0.28, -0.42], [0.74, -0.28]];
const MORSEL: P2[] = [[1, 0], [0.2, 0.5], [-0.45, 0.1], [-1, 0.5], [-1, -0.5], [-0.45, -0.1], [0.2, -0.5]]; // a fish of biscuit size
export const HEART: P2[] = mirror([[0, 0.45], [0.28, 0.78], [0.68, 0.78], [0.94, 0.46], [0.88, 0.05], [0.5, -0.42], [0, -0.85]]);
export const CATHEAD: P2[] = mirror([[0, 0.6], [0.3, 0.62], [0.76, 1.14], [0.9, 0.42], [1, 0], [0.88, -0.38], [0.52, -0.66], [0, -0.74]]);
export const STAR: P2[] = Array.from({ length: 10 }, (_, i): P2 => { const a = (i / 10) * TAU + Math.PI / 2, r = i % 2 ? 0.45 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });

/** Splits edges wider than `max` (or longer in any direction), so that a flat shape can follow a curve. */
function dice(s: Shape, max: number, any = false): Shape {
  for (let round = 0; round < 4; round++) {
    const long = (a: number, b: number): boolean => Math.abs(s.p[a * 3] - s.p[b * 3]) > max || (any && Math.abs(s.p[a * 3 + 1] - s.p[b * 3 + 1]) > max), o = G.shape(), at = new Map<string, number>(); o.p = [...s.p]; o.n = [...s.n]; o.uv = [...s.uv];
    const mid = (a: number, b: number): number => { if (!long(a, b)) return -1; const key = a < b ? `${a},${b}` : `${b},${a}`; let q = at.get(key); if (q === undefined) { q = between(o, a, b, 0.5); at.set(key, q); } return q; };
    for (let i = 0; i < s.i.length; i += 3) {
      let [x, y, z] = [s.i[i], s.i[i + 1], s.i[i + 2]], [u, v, w] = [mid(x, y), mid(y, z), mid(z, x)]; const cuts = [u, v, w].filter((q) => q >= 0).length;
      if (cuts === 3) { o.i.push(x, u, w, u, y, v, w, v, z, u, v, w); continue; } if (!cuts) { o.i.push(x, y, z); continue; }
      while (cuts === 1 ? u < 0 : w >= 0) [x, y, z, u, v, w] = [y, z, x, v, w, u]; if (cuts === 1) o.i.push(x, u, z, u, y, z); else o.i.push(u, y, v, x, u, v, x, v, z);
    }
    if (!at.size) return s; s = o;
  }
  return s;
}
/** Adds the point a part t of the way from a to b. */
const between = (s: Shape, a: number, b: number, t: number): number => { const f = (l: number[], n: number, i: number): number => lerp(l[a * n + i], l[b * n + i], t); return G.vert(s, f(s.p, 3, 0), f(s.p, 3, 1), f(s.p, 3, 2), f(s.n, 3, 0), f(s.n, 3, 1), f(s.n, 3, 2), f(s.uv, 2, 0), f(s.uv, 2, 1)); };
/** Cuts a shape along straight lines across x (axis 0) or y (axis 1). */
function score(s: Shape, axis: 0 | 1, lines: number[]): Shape {
  for (const c of lines) {
    const old = s.i, d = (i: number): number => { const q = s.p[i * 3 + axis] - c; return Math.abs(q) < 1e-5 ? 0 : q; }; s.i = [];
    for (let i = 0; i < old.length; i += 3) {
      let [x, y, z] = [old[i], old[i + 1], old[i + 2]]; if (Math.min(d(x), d(y), d(z)) >= 0 || Math.max(d(x), d(y), d(z)) <= 0) { s.i.push(x, y, z); continue; }
      while (d(x) * d(y) > 0 || d(x) * d(z) > 0 || d(x) === 0) [x, y, z] = [y, z, x]; // x lies alone on its side
      const u = d(y) === 0 ? y : between(s, x, y, d(x) / (d(x) - d(y))), w = d(z) === 0 ? z : between(s, x, z, d(x) / (d(x) - d(z))); s.i.push(x, u, w); if (u !== y) s.i.push(u, y, z); if (w !== z) s.i.push(u === y ? y : u, z, w);
    }
  }
  return s;
}
// Turned things (mugs, bottles, vases) are drawn with flat sides. Paint on them has to follow those sides, or it sinks in at the corners and leaves ink ticks beside the silhouette.
/** Radius of a turned profile (listed from the bottom up, outside first) at height y. */
const girth = (p: P2[], y: number): number => { for (let i = 1; i < p.length; i++) if (p[i][1] > p[i - 1][1] && y <= p[i][1]) return lerp(p[i - 1][0], p[i][0], Math.max(0, (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]))); return p[p.length - 1][0]; };
/** What a coat of paint lies on: profile, number of sides. */
export type Turned = [profile: P2[], sides: number];
const onSkin = ([p, n]: Turned, a: number, y: number, lift: number, down = 0): [V3, V3] => {
  const h = 180 / n, b = ((((a % (2 * h)) + 2 * h) % (2 * h)) - h) / 57.296, t = a / 57.296, r = (girth(p, y) * Math.cos(h / 57.296)) / Math.cos(b) + lift, dr = girth(p, y + 0.03) - girth(p, y - 0.03), ny = -dr / 0.06 - down, l = Math.hypot(1, ny);
  return [[Math.sin(t) * r, y, Math.cos(t) * r], [Math.sin(t) / l, ny / l, Math.cos(t) / l]];
};
/** A coat over part of a turned thing: fn(u, v) tells [angle, height, thickness, how far it looks down]. */
function coat(on: Turned, nu: number, nv: number, fn: (u: number, v: number) => [number, number, number, number?]): Shape {
  const s = G.shape(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, q] = onSkin(on, ...fn(i / nu, j / nv)); G.vert(s, ...p, ...q, i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, d = a + nu + 1, gap = (x: number, y: number): boolean => Math.abs(s.p[x * 3 + 1] - s.p[y * 3 + 1]) > 1e-6; if (gap(a + 1, d + 1)) s.i.push(a, a + 1, d + 1); if (gap(a, d)) s.i.push(a, d + 1, d); } return s;
}
/** Glaze, honey or icing that ran down a turned thing, from height y0 to y1 and further in round drops [angle, half its width, length]. */
export function runny(on: Turned, y0: number, y1: number, drops: V3[], fat = 0.03): Shape {
  const wrapped = (a: number): number => ((a % 360) + 360) % 360, lite = on[1] < 12, W = lite ? [-1, -0.45, 0.45, 1] : [-1, -0.72, 0, 0.72, 1], L = lite ? [0, 1, 1, 0] : [0, 0.74, 1, 0.74, 0];
  const at = [...Array.from({ length: on[1] }, (_, i) => (i * 360) / on[1]), ...drops.flatMap(([b, w]) => W.map((q) => wrapped(b + q * w)))].sort((a, b) => a - b).filter((a, i, l) => !i || a - l[i - 1] > 1.5); at.push(360);
  const kinks = on[0].map((q) => q[1]).filter((y, i, l) => (!i || y > l[i - 1]) && y < y0 - 0.02), rows = [-1, 0, ...kinks, y0], n = rows.length - 1;
  return coat(on, at.length - 1, n, (u, v) => {
    const a = at[Math.round(u * (at.length - 1))], j = Math.round(v * n); let low = y1;
    for (const [b, w, l] of drops) { const d = (wrapped(a - b + 180) - 180) / w, i = W.findIndex((q) => q >= d); if (i > 0) low = Math.min(low, y1 - l * lerp(L[i - 1], L[i], (d - W[i - 1]) / (W[i] - W[i - 1]))); }
    return j === 0 ? [a, low, -0.01, 1.2] : [a, Math.max(low + fat * 1.6, rows[j]), fat, j === 1 ? 0.3 : 0];
  });
}
/** The window, reflected in glaze or glass: one painted stroke on the side that lies at angle `a`. */
const gleam = (k: TrackKit, on: Turned, a: number, y0: number, y1: number, w = 0.55, tint: Hex = WHITE): void => { const n = on[1], mid = ((Math.floor((a * n) / 360) + 0.5) * 360) / n; k.add(coat(on, 1, 4, (u, v) => [mid + (u - 0.5) * w * (360 / n) * Math.sin(Math.PI * (0.1 + 0.8 * v)) ** 0.5, lerp(y0, y1, v), 0.012]), brush('shine')(tint)); };
/** Profile of a band around it. */
const belt = (on: Turned, y0: number, y1: number, lift = 0.01): P2[] => [y0, ...on[0].filter((q, i) => q[1] > y0 + 0.01 && q[1] < y1 - 0.01 && (i === 0 || q[1] > on[0][i - 1][1])).map((q) => q[1]), y1].map((y): P2 => [girth(on[0], y) + lift, y]);

/** A paper label over the front of it, `half` degrees to each side (rounded to whole sides). */
const sticker = (on: Turned, y0: number, y1: number, half = 78, lift = 0.012): Shape => { const f = Math.max(1, Math.round((half * on[1]) / 360)), h = belt(on, y0, y1).map((q) => q[1]); return coat(on, f * 2, h.length - 1, (u, v) => [((u * 2 - 1) * f * 360) / on[1], h[Math.round(v * (h.length - 1))], lift]); };

export type Decal = [shape: Shape, tint: Hex, id?: number]; // shapes with the same outline id have no ink between them
/**
 * Paints flat shapes on a surface facing +z at `at`, layer by layer, the first one `lift` above it. `R` wraps them around an upright cylinder of that radius whose
 * axis is at `at`; `on` lays them exactly on a turned thing standing on y = 0 (at[1] is their height on it), `ball` on an egg with these half axes and its middle at `at`.
 */
export function decals(k: TrackKit, list: Decal[], at: V3, o: { rot?: Rot; scale?: number; R?: number; on?: Turned; ball?: V3; mat?: Paint; lift?: number } = {}): void {
  const mat = o.mat ?? paint, lift = o.lift ?? 0.014, z = o.scale ?? 1, R = o.R, { on, ball } = o, yaw = typeof o.rot === 'number' ? o.rot : 0, below: number[][] = [];
  for (const [s, c, id] of list) {
    const b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < s.p.length; i += 3) { b[0] = Math.min(b[0], s.p[i]); b[1] = Math.min(b[1], s.p[i + 1]); b[2] = Math.max(b[2], s.p[i]); b[3] = Math.max(b[3], s.p[i + 1]); }
    const level = below.reduce((l, e) => (e[0] < b[2] && e[2] > b[0] && e[1] < b[3] && e[3] > b[1] ? Math.max(l, e[4] + 1) : l), 0); below.push([...b, level]); // only what covers something has to lie higher
    const up1 = lift + level * Math.min(lift / 2, 0.01), q = warp(s, (x, y, d) => [x * z, y * z, d * z + (on || ball ? 0 : up1)]);
    if (on) { // folded over its corners, exactly
      const r0 = girth(on[0], at[1]) / 57.296, d = score(score(q, 0, Array.from({ length: on[1] * 2 }, (_, j) => (((j - on[1]) * 360) / on[1] - yaw) * r0)), 1, on[0].map((e) => e[1] - at[1]));
      for (let j = 0; j < d.p.length; j += 3) { const [p, n] = onSkin(on, yaw + d.p[j] / r0, at[1] + d.p[j + 1], up1 + d.p[j + 2]); for (let e = 0; e < 3; e++) { d.p[j + e] = p[e]; d.n[j + e] = n[e]; } } k.add(d, mat(c, [at[0], 0, at[2]], { id })); continue;
    }
    if (ball) { const [a, b, e] = ball, d = dice(q, a * 0.4, true); for (let j = 0; j < d.p.length; j += 3) { const x = d.p[j] / a, y = d.p[j + 1] / b, w = Math.sqrt(Math.max(0.02, 1 - x * x - y * y)); A.set(x / a, y / b, w / e).normalize(); d.p[j] += A.x * up1; d.p[j + 1] += A.y * up1; d.p[j + 2] = w * e + A.z * up1; d.n[j] = A.x; d.n[j + 1] = A.y; d.n[j + 2] = A.z; } k.add(d, mat(c, at, { rot: o.rot, id })); continue; }
    k.add(R ? wrap(dice(q, R * 0.55), R) : q, mat(c, at, { rot: o.rot, id }));
  }
}
export const moved = (s: Shape, dx: number, dy: number, turn = 0): Shape => { const c = Math.cos(turn), n = Math.sin(turn); return warp(s, (x, y, z) => [x * c - y * n + dx, x * n + y * c + dy, z]); };

export type Mood = 'calm' | 'smug' | 'shock' | 'sleep' | 'grin';
/** A cat's face, about 1.4 wide and 1 high around the nose: eyes, nose, mouth, whiskers. */
export function face(mood: Mood = 'calm', o: { ink?: Hex; nose?: Hex; eye?: Hex; whiskers?: boolean; cheeks?: Hex } = {}): Decal[] {
  const ink = o.ink ?? INK, d: Decal[] = [], I = 0.02;
  if (o.cheeks) for (const q of [-1, 1]) d.push([moved(flat(oval(0.15, 0.1, 8)), q * 0.5, -0.06), o.cheeks]);
  for (const q of [-1, 1]) {
    if (mood === 'sleep') d.push([stroke(arc(q * 0.36, 0.26, 0.17, 0.13, 200, 340), 0.07), ink, I]);
    else if (mood === 'grin') d.push([stroke(arc(q * 0.36, 0.12, 0.17, 0.15, 20, 160), 0.08), ink, I]);
    else if (mood === 'shock') d.push([moved(flat(oval(0.21, 0.24, 12)), q * 0.34, 0.24), o.eye ?? WHITE], [moved(flat(oval(0.055, 0.07, 6)), q * 0.33, 0.23), ink, I]);
    else d.push([moved(flat(mood === 'smug' ? [[-0.17, 0.02], [0.17, 0.02], [0.13, -0.1], [0, -0.15], [-0.13, -0.1]] : oval(0.13, 0.17, 10)), q * 0.36, 0.24), ink, I], [moved(flat(oval(0.05, 0.05, 6)), q * 0.36 + 0.04, mood === 'smug' ? 0.2 : 0.3), WHITE, I]);
  }
  d.push([flat([[-0.1, 0.06], [0.1, 0.06], [0, -0.05]]), o.nose ?? ROSE, 0.6]);
  d.push([stroke(arc(-0.1, -0.05, 0.1, 0.11, 180, 360, 4), 0.05), ink, I], [stroke(arc(0.1, -0.05, 0.1, 0.11, 180, 360, 4), 0.05), ink, I]);
  if (o.whiskers !== false) for (const q of [-1, 1]) for (const y of [0.04, -0.09]) d.push([stroke([[q * 0.5, y], [q * 0.72, y + 0.01], [q * 0.92, y + (y > 0 ? 0.06 : -0.05)]], 0.035), ink, I]);
  return d;
}
const EAR: P2[] = [[-0.46, 0], [0.46, 0], [0.41, 0.4], [0.07, 1], [-0.07, 1], [-0.41, 0.4]], EAR_IN: P2[] = [[-0.27, 0.04], [0.27, 0.04], [0.23, 0.38], [0, 0.8], [-0.23, 0.38]], EAR_LITE: P2[] = [[-0.48, 0], [0.48, 0], [0, 1.05]], IN_LITE: P2[] = [[-0.28, 0.05], [0.28, 0.05], [0, 0.72]];
/** A pair of upright ears, thick at the root and thin at the tip; `x` from the middle, `s` high, looking +z. */
export function ears(k: TrackKit, at: V3, x: number, s: number, c: Hex, o: { inner?: Hex; mat?: Paint; tilt?: number; yaw?: number; id?: number; lite?: boolean } = {}): void {
  for (const q of [-1, 1]) k.group({ at: [at[0] + q * x, at[1], at[2]], rot: [0, q * (o.yaw ?? 12), -q * (o.tilt ?? 12)], scale: s }, () => {
    k.add(warp(G.extrude(o.lite ? EAR_LITE : EAR, 0.5), (u, v, w) => [u, v, w * (1 - 0.72 * v)]), (o.mat ?? paint)(c, undefined, { id: o.id })); k.add(warp(flat(o.lite ? IN_LITE : EAR_IN), (u, v) => [u, v, 0.25 * (1 - 0.72 * v) + 0.03]), paint(o.inner ?? PINK));
  });
}

/** Everything depends on the place by default, so a row of mugs is a varied row of mugs. */
export const seedOf = (k: TrackKit, at: V3, o: { seed?: number }): number => { if (o.seed !== undefined) return o.seed; const [x, y, z] = k.toWorld(at); return Math.abs(Math.round(x * 7.31 + y * 3.17 + z * 11.93)); };
export const vary = <T>(list: readonly T[], seed: number, salt = 0): T => { const h = salt ? Math.abs(Math.imul(seed + salt * 101, 0x9e3779b1) >> 12) : seed; return list[h % list.length]; };
function put(k: TrackKit, key: string, at: V3, o: PropOpts, build: () => void): void {
  ready(k); const id = `home-${key}`; if (!k.hasProp(id)) k.prop(id, () => { k.deco(build); }); k.place(id, { at, rot: o.rot, scale: o.scale, tint: o.tint, solid: o.solid });
}
export function ready(k: TrackKit): void { if (!k.hasMat('p-home-gift')) for (const [n, s] of Object.entries(MATS)) m(k, `p-home-${n}`, s); }
/** What cats bump into and stand on. */
const hit = (k: TrackKit, w: number, h: number, d: number, at: V3 = [0, 0, 0], surf: SurfSpec = ON_WOOD, rot?: Rot): void => { k.box(w, h, d, { mat: 'p-home-paint', only: 'collision', at, rot, surf }); };
const hitRound = (k: TrackKit, r: number, h: number, at: V3 = [0, 0, 0], surf: SurfSpec = ON_TILE, sides = 8, r2 = r): void => { k.cyl(r, h, { mat: 'p-home-paint', only: 'collision', at, surf, sides, r2 }); };
const inPlace = (k: TrackKit, at: V3, o: PropOpts, fn: (scale: number) => void): void => { k.group({ at, rot: o.rot, scale: o.scale }, () => fn(o.scale ?? 1)); };
/** Lights, signs and sleeping cats belong to the world, not to a prop: this puts them where the prop stands. A track may use all this inside a k.prop of its own, where no such place exists: there they stay out. */
const beside = (k: TrackKit, at: V3, o: PropOpts, fn: (scale: number) => void): void => { if (k['sink'] === k['world'] || k['moverIndex'] >= 0) inPlace(k, at, o, fn); };
const label = (k: TrackKit, at: V3, o: PropOpts, s: { at: V3; rot?: Rot; size: [number, number]; fg: Hex } & Partial<SignData>): void => beside(k, at, o, (z) => { k.sign({ ...s, size: [s.size[0] * z, s.size[1] * z] }); });
/** A live cat, asleep at `p`, `turn` degrees off the front. It does not ride on movers. */
const sleeper = (k: TrackKit, at: V3, o: PropOpts, p: V3, turn: number): void => { if (k['sink'] === k['world']) inPlace(k, at, o, () => { const a = k.toWorld(p), b = k.toWorld([p[0], p[1], p[2] + 1]); k.spectator(p, (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI + turn, { pose: 'sleep' }); }); };

// ================================================================================================= tableware

export type MugStyle = 'stripes' | 'dots' | 'face' | 'plain' | 'heart';
export const up = [-90, 0, 0] as V3; // turns something flat to lie on its back
export const disc = (r: number, n: number): Shape => flat(oval(r, r, n));
/** The dark inside of a vessel, just below its rim: without it one looks through to the floor. */
export const inside = (k: TrackKit, r: number, y: number, n: number): void => { k.add(disc(r, n), paint('#4b2f42', [0, y, 0], { rot: up })); };
const ring = (r1: number, r0: number, n: number): Shape => sheet(n, 1, (u, v) => { const a = u * TAU, r = lerp(r0, r1, v); return [Math.sin(a) * r, Math.cos(a) * r, 0]; });
/** The mug itself. Below 12 sides everything about it is simpler: those are for knocking over. */
export function mugShape(k: TrackKit, style: MugStyle, c: Hex, fill: Hex | null, n = 14): void {
  const lite = n < 12, bent = lite ? { sides: 5, step: 0.42 } : { sides: 5, step: 0.23 }, dipped = style === 'plain', on: Turned = [MUG, n];
  k.lathe(MUG, gloss(dipped ? '#f6dcb4' : c, undefined, { sides: n, id: 0.3 })); k.add(disc(fill ? 0.41 : 0.37, n), gloss(fill ?? CREAM, [0, fill ? 0.89 : 0.86, 0], { rot: up }));
  if (style === 'face') { // the handle is its tail
    k.add(pipe([[0.42, 0.24, 0], [0.74, 0.16, 0], [0.96, 0.4, 0], [0.82, 0.72, 0], [0.92, 1.0, 0], [1.08, 1.12, 0]], (t) => 0.115 - 0.05 * t, lite ? { sides: 4, step: 0.42 } : { ...bent, step: 0.27, caps: 'end' }), gloss(c, undefined, { id: 0.45 }));
    ears(k, [0, 0.92, 0.35], 0.24, 0.4, c, { mat: gloss, id: 0.3, lite, yaw: 34, tilt: 8 }); decals(k, face('calm', { ink: c === INK ? BUTTER : INK, cheeks: lite || c === INK ? undefined : PINK, whiskers: !lite }), [0, 0.5, 0], { on, scale: 0.66 }); return;
  }
  k.add(pipe([[0.42, 0.82, 0], [0.76, 0.9, 0], [0.93, 0.58, 0], [0.76, 0.24, 0], [0.42, 0.24, 0]], 0.1, { ...bent, caps: false }), gloss(dipped ? c : CREAM, undefined, { id: 0.45 }));
  if (dipped) { k.add(runny(on, 0.99, 0.5, lite ? [[-24, 26, 0.24], [150, 30, 0.2]] : [[-58, 20, 0.14], [-14, 22, 0.28], [150, 26, 0.22]], 0.012), gloss(c, undefined, { id: 0.36 })); k.lathe([[0.483, 0.985], [0.4, 1.04]], gloss(c, undefined, { sides: n, id: 0.36 })); }
  if (style === 'stripes') for (const [y0, y1] of [[0.14, 0.34], [0.52, 0.74]]) k.lathe(belt(on, y0, y1), gloss(CREAM, undefined, { sides: n }));
  if (style === 'dots') for (let i = 0; i < n; i++) decals(k, [[disc(lite ? 0.13 : 0.098, 8), CREAM]], [0, i % 2 ? (lite ? 0.22 : 0.25) : 0.7, 0], { on, rot: ((i + 0.5) / n) * 360, mat: gloss }); // one on every side
  if (style === 'heart') { k.lathe(belt(on, 0.84, 0.97), gloss(CREAM, undefined, { sides: n })); for (const a of lite ? [0] : [0, 180]) decals(k, [[flat(grow(HEART, 0.3)), CREAM]], [0, 0.44, 0], { on, rot: a, mat: gloss }); }
}
const MUG: P2[] = [[0, 0], [0.36, 0], [0.47, 0.08], [0.52, 0.36], [0.47, 1.0], [0.4, 1.03], [0.4, 0.84]];
const DRINKS = { coffee: '#7a4526', tea: '#c8732c', milk: WHITE, cocoa: '#8d5a3c', juice: '#ffa42e', water: '#9fdcf2', lemonade: '#ffe57a' } as const;
export type Drink = keyof typeof DRINKS | 'empty';
const drink = (d: Drink): Hex | null => (d === 'empty' ? null : DRINKS[d]);

export function mug(k: TrackKit, at: V3, o: PropOpts & { style?: MugStyle; color?: Hex; fill?: Drink } = {}): void {
  const s = seedOf(k, at, o), style = o.style ?? vary(['stripes', 'dots', 'face', 'heart', 'plain'] as const, s), c = o.color ?? (style === 'face' ? vary(COATS, s, 3) : vary(GLAZES, s, 1)), fill = o.fill ?? 'coffee';
  put(k, `mug|${style}|${c}|${fill}`, at, o, () => {
    mugShape(k, style, c, drink(fill)); hitRound(k, 0.48, 1);
    if (fill === 'coffee') k.add(flat(grow(HEART, 0.2)), paint('#f7d9b0', [0, 0.9, 0.02], { rot: up, id: 0.4 })); // somebody took trouble with the foam
    if (fill === 'cocoa') for (const [x, z, a] of [[-0.14, 0.1, 10], [0.14, 0.04, 50], [-0.02, -0.18, 80]]) k.cyl(0.115, 0.13, paint(a > 60 ? PINK : WHITE, [x, 0.85, z], { sides: 7, rot: [0, a, a > 60 ? 0 : 12] }));
    if (fill === 'tea') { const on: Turned = [MUG, 14]; k.add(coat(on, 1, 2, (u, v) => [34 + u * 3, 0.62 + v * 0.4, 0.014]), paint(WHITE)); decals(k, [[flat([[-0.11, -0.13], [0.11, -0.13], [0.11, 0.08], [0, 0.17], [-0.11, 0.08]]), BUTTER], [flat(grow(HEART, 0.06, 0.06, 0, -0.02)), RED]], [0, 0.5, 0], { on, rot: 35.5, lift: 0.022 }); }
  });
}

export function plate(k: TrackKit, at: V3, o: PropOpts & { style?: 'fish' | 'rim' | 'flower' | 'plain'; color?: Hex; stack?: number } = {}): void {
  const s = seedOf(k, at, o), style = o.style ?? vary(['fish', 'rim', 'flower'] as const, s), c = o.color ?? vary(GLAZES, s, 1), n = o.stack ?? 1;
  put(k, `plate|${style}|${c}|${n}`, at, o, () => {
    for (let i = 0; i < n - 1; i++) k.lathe([...(i ? [] : [[0.72, 0]] as P2[]), [1.16, 0.12], [1.31, 0.21], [1.25, 0.285], [1.0, 0.2]], gloss(i % 2 ? c : i % 4 ? BUTTER : WHITE, stackAt(i, 0.15, 0.08), { sides: 14 })); // only their rims are seen
    k.group({ at: stackAt(n - 1, 0.15, 0.08) }, () => plateShape(k, style, c));
    if (n > 3) hitRound(k, 1.2, n * 0.15 + 0.08);
  });
}
const stackAt = (i: number, h: number, wobble: number): V3 => [i ? Math.sin(i * 2.4) * wobble : 0, i * h, i ? Math.cos(i * 3.1) * wobble : 0];
export function plateShape(k: TrackKit, style: 'fish' | 'rim' | 'flower' | 'plain', c: Hex, n = 20): void {
  k.lathe([[0, 0], [0.7, 0], [1.22, 0.13], [1.31, 0.21], [1.25, 0.28], [0.84, 0.115], [0, 0.09]], gloss(WHITE, undefined, { sides: n }));
  const lie = (y: number, x = 0, z = 0): [Hex, V3, { rot: V3 }] => [c, [x, y, z], { rot: up }];
  if (style !== 'plain') { const b = G.lathe(style === 'rim' ? [[1.225, 0.28], [0.95, 0.172]] : [[1.2, 0.27], [1.02, 0.2]], { sides: n }); if (style === 'rim') b.i = b.i.filter((_, i) => Math.floor(i / 6) % 2); k.add(b, gloss(c)); }
  if (n > 16) { k.add(ring(0.7, 0.62, 12), gloss(c, [0, -0.012, 0], { rot: [90, 0, 0] })); k.add(flat(grow(CATHEAD, 0.3)), gloss(c, [0, -0.012, 0], { rot: [90, 180, 0] })); } // the maker's mark, for plates on a rack
  if (style === 'rim') k.add(ring(0.62, 0.5, n), gloss(...lie(0.115)));
  if (style === 'fish') { k.add(flat(grow(FISH, 0.64, 0.7)), gloss(...lie(0.115))); k.add(disc(0.065, 7), paint(WHITE, [0.4, 0.13, -0.08], { rot: up })); k.add(stroke(arc(0.02, 0, 0.16, 0.24, 60, -60, 4), 0.06), paint(WHITE, [0.02, 0.13, 0], { rot: up, id: 0.5 })); }
  if (style === 'flower') { for (let a = 0; a < 6; a++) k.add(flat(oval(0.26, 0.17, 8)), gloss(c, [Math.cos((a / 6) * TAU) * 0.38, 0.115, Math.sin((a / 6) * TAU) * 0.38], { rot: [-90, (-a / 6) * 360, 0] })); k.add(disc(0.19, 9), gloss(BUTTER, [0, 0.13, 0], { rot: up })); }
}

export type BowlFill = 'cereal' | 'soup' | 'milk' | 'fruit' | 'empty';
export function bowl(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; fill?: BowlFill } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(GLAZES, s, 1), fill = o.fill ?? vary(['cereal', 'soup', 'milk'] as const, s);
  put(k, `bowl|${c}|${fill}`, at, o, () => { bowlShape(k, c, fill); hitRound(k, 0.9, 0.7); if (fill === 'fruit') hitRound(k, 0.75, 0.6, [0, 0.7, 0], ON_PAPER, 8, 0.4); });
}
export function bowlShape(k: TrackKit, c: Hex, fill: BowlFill, n = 14): void {
  const open = fill === 'empty' || fill === 'fruit', P: P2[] = [[0, 0], [0.42, 0], [0.44, 0.1], [0.76, 0.25], [0.95, 0.6], [0.97, 0.75], [0.86, 0.76]]; k.lathe([...P, ...(open ? [[0.66, 0.36], [0, 0.2]] : [[0.79, 0.56]]) as P2[]], gloss(c, undefined, { sides: n }));
  k.lathe(belt([P, n], 0.36, 0.58), gloss(CREAM, undefined, { sides: n })); if (!open) k.add(disc(0.83, n), gloss(fill === 'soup' ? '#f08a3c' : WHITE, [0, 0.62, 0], { rot: up }));
  if (fill === 'cereal') for (let i = 0, few = n < 12 ? 6 : 10; i < few; i++) { const a = i * 2.4, q = 0.12 + 0.2 * Math.sqrt(i); k.add(ring(0.17, 0.06, n < 12 ? 5 : 7), paint(vary([MUSTARD, '#e8694f', WOOD], i), [Math.cos(a) * q, 0.645, Math.sin(a) * q], { rot: up })); }
  if (fill === 'soup') for (const [x, z, t] of [[-0.3, 0.12, 20], [0.3, -0.22, 100], [0.2, 0.38, 200]]) k.add(flat(grow(FISH, 0.27)), paint(CREAM, [x, 0.64, z], { rot: [-90, t, 0] }));
  if (fill === 'fruit') { appleShape(k, [0.38, 0.5, 0.22], 0.82, [6, 20, -12], RED, 10); k.ball(0.4, gloss('#ff9a2e', [-0.36, 0.9, 0.24], { seg: 8 })); lemonShape(k, [-0.36, 0.92, -0.36], 0.86, 28, '#ffdc3c', 9); k.add(bananaShape(), paint(BUTTER, [0.05, 0.98, -0.1], { rot: [-24, 24, 6], scale: 0.95 })); }
}

export function glass(k: TrackKit, at: V3, o: PropOpts & { fill?: Drink; straw?: boolean } = {}): void {
  const s = seedOf(k, at, o), fill = o.fill ?? vary(['milk', 'juice', 'water', 'lemonade'] as const, s), sour = fill === 'juice' || fill === 'lemonade', straw = o.straw ?? sour;
  put(k, `glass|${fill}|${straw}`, at, o, () => {
    glassShape(k, drink(fill), straw); hitRound(k, 0.44, 1.4); const on: Turned = [TUMBLER, 14];
    if (sour) k.group({ at: [0.42, 1.44, 0.1], rot: [4, 14, -12] }, () => { const c = fill === 'juice' ? '#ff9a2e' : '#ffdc3c'; k.add(G.cyl(0.33, 0.09, { sides: 11 }), gloss(c, [0, 0, -0.045], { rot: [90, 0, 0] })); for (const q of [0, 180]) decals(k, [[disc(0.275, 11), WHITE], [flat(segments(0.24)), c]], [0, 0, q ? -0.045 : 0.045], { rot: q }); });
    if (fill === 'water') for (const [a, y, c] of [[-26, 0.52, RED], [38, 0.86, '#ff9a2e'], [150, 0.7, RED], [225, 0.46, TEAL]] as const) decals(k, [[flat(grow(MORSEL, a > 0 && a < 200 ? -0.15 : 0.15, 0.17)), c]], [0, y, 0], { on, rot: a }); // printed on, and Biscuit has been staring at them for an hour
    if (fill === 'milk') decals(k, [[flat(grow(CATHEAD, 0.27)), '#7fb9e6', 0.7], ...face('sleep', { whiskers: false, nose: WHITE, ink: WHITE }).map(([q, t]): Decal => [warp(q, (x, y, z) => [x * 0.36, y * 0.36 - 0.03, z]), t, 0.7])], [0, 0.62, 0], { on });
  });
}
const TUMBLER: P2[] = [[0, 0], [0.33, 0], [0.36, 0.1], [0.46, 1.42]];
/** Glass has no ink of its own, so the foot, the rim and whatever is in it are solid and draw the outline. */
export function glassShape(k: TrackKit, fill: Hex | null, straw: boolean, n = 14): void {
  const on: Turned = [TUMBLER, n], lite = n < 12; k.lathe([[0, 0], [0.335, 0], [0.355, 0.17], [0, 0.17]], gloss('#a9d9ec', undefined, { sides: n }));
  if (fill) k.lathe([[0.335, 0.17], [0.41, 1.12], [0, 1.12]], gloss(fill, undefined, { sides: n, id: 0.4 })); else k.lathe(belt(on, 0.32, 0.62, -0.015), gloss('#7cc3e0', undefined, { sides: n }));
  k.lathe([[0.355, 0.1], [0.45, 1.36]], clear(undefined, undefined, { sides: n })); k.lathe([[0.455, 1.34], [0.472, 1.44], [0.41, 1.43]], gloss('#d8f1fb', undefined, { sides: n })); if (!lite) gleam(k, on, -40, 0.3, 1.22, 0.42);
  if (straw) { const P: V3[] = [[-0.16, 0.9, 0.06], [-0.05, 1.22, 0.06], [0.06, 1.54, 0.06], [0.14, 1.8, 0.06], [-0.04, 1.97, 0.06], [-0.24, 2.02, 0.06]]; for (let i = 0; i < 5; i++) k.add(bar(P[i], P[i + 1], 0.065, 0.065, 6, i < 4), paint(i % 2 ? WHITE : RED, undefined, { id: 0.5 })); } // it bends, as good straws do
}

/** Leaves out the small steps of a profile. */
const coarse = (p: P2[], gap = 0.13): P2[] => { let last = p[0]; return p.filter((q, i) => { const keep = i === 0 || i === p.length - 1 || Math.hypot(q[0] - last[0], q[1] - last[1]) > gap; if (keep) last = q; return keep; }); };
export type BottleKind = 'wine' | 'milk' | 'oil' | 'soda' | 'catsup';
const BOTTLES: Record<BottleKind, { c: Hex; r: number; h: number; p: P2[]; band: [number, number]; paper: Hex }> = {
  wine: { c: '#3f8050', r: 0.62, h: 3.2, p: [[0, 0], [0.52, 0], [0.62, 0.1], [0.64, 1.28], [0.57, 1.62], [0.38, 1.92], [0.23, 2.2], [0.2, 2.6]], band: [0.3, 1.24], paper: CREAM },
  milk: { c: WHITE, r: 0.62, h: 2.35, p: [[0, 0], [0.54, 0], [0.63, 0.12], [0.64, 1.1], [0.55, 1.4], [0.37, 1.7], [0.33, 2.0], [0.4, 2.04], [0.4, 2.16]], band: [0.36, 0.98], paper: SKY },
  oil: { c: '#c9b42f', r: 0.48, h: 3.1, p: [[0, 0], [0.46, 0], [0.52, 0.1], [0.44, 1.6], [0.36, 1.95], [0.17, 2.3], [0.14, 2.75], [0.2, 2.78], [0.2, 2.88], [0, 2.88]], band: [0.4, 1.3], paper: WHITE },
  soda: { c: '#ef7f35', r: 0.48, h: 2.3, p: [[0, 0], [0.42, 0], [0.5, 0.12], [0.41, 0.52], [0.51, 0.98], [0.42, 1.38], [0.2, 1.8], [0.18, 2.1], [0, 2.1]], band: [0.68, 1.16], paper: WHITE },
  catsup: { c: RED, r: 0.6, h: 2.5, p: [[0.4, 0], [0.6, 0], [0.7, 0.12], [0.67, 1.05], [0.5, 1.5], [0.32, 1.74]], band: [0.4, 1.05], paper: CREAM },
};
export function bottleShape(k: TrackKit, kind: BottleKind, c: Hex, n = 14): void {
  const lite = n < 12, b = BOTTLES[kind], [y0, y1] = b.band, ym = (y0 + y1) / 2;
  if (kind === 'catsup') { // squeezed flat, like the real ones, so there is room for the name
    const P = lite ? b.p.filter((_, i) => i !== 4) : b.p, m = P.length - 1, f = (x: number): number => Math.sign(x) * Math.abs(x) ** 0.6; k.add(sheet(lite ? 12 : 20, m, (u, v) => { const i = Math.min(m - 1, Math.floor(v * m)), r = lerp(P[i][0], P[i + 1][0], v * m - i), y = lerp(P[i][1], P[i + 1][1], v * m - i), a = u * TAU, z = Math.min(r, lerp(0.46, 0.32, Math.max(0, (y - 1.05) / 0.7))); return [f(Math.sin(a)) * r, y, f(Math.cos(a)) * z]; }), gloss(c));
    if (lite) { k.extrude(roundRect(1, 0.62, 0.14, 1), 0.08, paint(b.paper, [0, ym, 0.45], { rot: [2, 0, 0] })); k.add(flat(grow(HEART, 0.2)), paint(c, [0, ym, 0.51])); } k.lathe([[0.43, 1.64], [0.4, 1.9], [0.3, 1.97], [0.12, 2.42], [0.07, 2.5], [0, 2.5]], gloss(WHITE, undefined, { sides: Math.min(n, 12) })); return;
  }
  const on: Turned = [lite ? coarse(b.p) : b.p, n]; k.lathe(on[0], gloss(c, undefined, { sides: n, id: 0.3 })); if (kind === 'milk' || kind === 'soda') k.lathe(belt(on, y0, y1), paint(b.paper, undefined, { sides: n })); else k.add(sticker(on, y0, y1), paint(b.paper));
  if (!lite && kind !== 'milk') gleam(k, on, -50, y1 + 0.12, { wine: 1.86, oil: 1.9, soda: 1.7 }[kind], 0.5);
  if (kind === 'wine') { decals(k, [[flat(grow(CATHEAD, 0.33)), WALNUT, 0.7], [moved(flat(oval(0.045, 0.065, 6)), -0.12, 0.03), MUSTARD, 0.7], [moved(flat(oval(0.045, 0.065, 6)), 0.12, 0.03), MUSTARD, 0.7]], [0, ym, 0], { on, lift: 0.02 }); k.lathe([[0.215, 2.42], [0.205, 2.89], [0.265, 2.92], [0.265, 3.06], [0, 3.06]], gloss(RED, undefined, { sides: n })); k.cyl(0.16, 0.2, paint(OAK, [0, 3.04, 0], { sides: lite ? 5 : 8 })); }
  if (kind === 'milk') { decals(k, [[flat(grow(CATHEAD, 0.27)), WHITE]], [0, ym, 0], { on, lift: 0.02 }); k.lathe([[0.43, 2.08], [0.44, 2.24], [0.33, 2.34], [0, 2.34]], gloss(RED, undefined, { sides: n })); }
  if (kind === 'oil') { decals(k, [[flat(grow(FISH, 0.3)), LEAF]], [0, ym, 0], { on, lift: 0.02 }); k.cyl(0.14, 0.18, paint(OAK, [0, 2.88, 0], { sides: 8 })); k.add(pipe([[0, 3.0, 0], [0.02, 3.24, 0], [0.26, 3.36, 0]], 0.06, { sides: 6, step: 0.15 }), metal(STEEL)); }
  if (kind === 'soda') { decals(k, [[flat(grow(STAR, 0.24)), RED]], [0, ym, 0], { on, lift: 0.02 }); k.lathe([[0.29, 2.04], [0.25, 2.1], [0.2, 2.2], [0, 2.2]], metal(RED, undefined, { sides: lite ? 8 : 11 })); }
}
export function bottle(k: TrackKit, at: V3, o: PropOpts & { kind?: BottleKind; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), kind = o.kind ?? vary(['wine', 'milk', 'oil', 'soda', 'catsup'] as const, s), b = BOTTLES[kind], c = o.color ?? b.c;
  put(k, `bottle|${kind}|${c}`, at, o, () => { bottleShape(k, kind, c); if (kind === 'catsup') hit(k, 1.25, b.h - 0.1, 0.78, [0, 0, 0], ON_TILE); else hitRound(k, b.r, b.h - 0.1, [0, 0, 0], ON_TILE, 6); });
  if (kind === 'catsup') label(k, at, o, { at: [0, 0.725, 0.425], rot: [2, 0, 0], size: [1.04, 0.56], text: 'CATSUP', fg: RED, bg: CREAM, shape: 'round' });
}

export type JarKind = 'jam' | 'honey' | 'cookies' | 'pickles' | 'cat';
export function jamShape(k: TrackKit, c: Hex, n = 14): void {
  const lite = n < 12, waves = lite ? 5 : 7, on: Turned = [[[0, 0], [0.5, 0], [0.59, 0.09], [0.59, 0.78], [0.47, 0.98], [0, 0.98]], n];
  k.lathe(on[0], gloss(c, undefined, { sides: n })); k.add(sticker(on, 0.16, 0.7, lite ? 90 : 78), paint(CREAM)); decals(k, [[flat(grow(HEART, 0.19)), c]], [0, 0.43, 0], { on, lift: 0.02 });
  // a cloth over the lid, tied with a string
  k.add(sheet(waves * 3, 2, (u, v) => { const a = u * TAU, r = lerp(0.76 + 0.07 * Math.sin(a * waves), 0.5, v ** 0.7), y = lerp(0.82 + 0.05 * Math.cos(a * waves + 1), 1.12, v); return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 12, 1), cloth('gingham')); k.add(lay(G.lathe([[0.5, 1.12], [0.36, 1.21], [0, 1.24]], { sides: n })), cloth('gingham', undefined, undefined, { scale: 1 })); k.lathe([[0.52, 1.03], [0.58, 1.08], [0.52, 1.13]], paint(c, undefined, { sides: n }));
}
/** A fat bee, about 0.6 long, flying toward +z. */
export function beeShape(k: TrackKit, at: V3, rot: Rot, scale = 1, n = 8): void {
  k.group({ at, rot, scale }, () => {
    const P: P2[] = [[0, -0.36], [0.14, -0.27], [0.23, -0.1], [0.24, 0.06], [0.18, 0.21], [0, 0.29]]; for (let i = 0; i < 5; i++) k.add(warp(G.lathe([P[i], P[i + 1]], { sides: n }), (x, y, z) => [x, -z, y]), paint(i % 2 ? INK : BUTTER, undefined, { id: 0.2 }));
    for (const q of [-1, 1]) { k.add(flat(oval(0.13, 0.22, n)), sheer(WHITE, [q * 0.17, 0.27, -0.04], { rot: [-62, q * 24, q * -38] })); if (n > 6) { k.ball(0.045, paint(INK, [q * 0.1, 0.07, 0.23], { seg: 4 })); k.add(bar([q * 0.05, 0.14, 0.2], [q * 0.12, 0.31, 0.3], 0.012, 0.028, 3), paint(INK)); } }
  });
}
/** A honey pot like a straw hive, runny all over. */
export function honeyShape(k: TrackKit, c: Hex, n = 14): void {
  const lite = n < 12, rings: P2[] = [[0.84, 0], [0.88, 0.32], [0.82, 0.64], [0.69, 0.93], [0.49, 1.17], [0.22, 1.36]], P: P2[] = [[0.76, 0]], out: P2[] = [[0.82, 0], [0.92, 0.4], [0.86, 0.72], [0.72, 1.02], [0.5, 1.26], [0, 1.4]];
  for (let i = 0; i < rings.length - (lite ? 1 : 3); i++) { const [r0, y0] = rings[i], [r1, y1] = rings[i + 1], e = lite ? 0.03 : 0.05; if (lite && i % 2) continue; const top = lite ? rings[Math.min(5, i + 2)] : [r1, y1]; P.push([(r0 + top[0]) / 2 + 0.06, (y0 + top[1]) / 2], [top[0] - e, top[1]]); }
  k.lathe([...P, [0, 1.38]], paint(c, undefined, { sides: n })); if (!lite) { decals(k, [[flat([[-0.17, 0.02], [0.17, 0.02], ...arc(0, 0.24, 0.17, 0.17, 0, 180, 6)]), COCOA]], [0, 0, 0], { on: [out, n], lift: 0.02 }); }
  k.add(runny([lite ? out : [[0.82, 0], [0.92, 0.4], [0.8, 0.87], [0.5, 1.26], [0, 1.4]], n], 1.33, 0.98, lite ? [[-30, 26, 0.36], [170, 26, 0.3]] : [[-64, 18, 0.26], [-20, 19, 0.52], [48, 19, 0.36], [166, 22, 0.44]], 0.05), gloss('#f28c1c', undefined, { id: 0.4 })); k.lathe([[0.53, 1.26], [0.34, 1.38], [0, 1.42]], gloss('#f28c1c', undefined, { sides: n, id: 0.4 }));
  beeShape(k, [0, 1.62, 0.02], [-8, 24, 0], lite ? 1 : 1.05, lite ? 5 : 8);
}
export function jar(k: TrackKit, at: V3, o: PropOpts & { kind?: JarKind; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), kind = o.kind ?? vary(['jam', 'honey', 'cookies'] as const, s), c = o.color ?? { jam: vary(['#d8344f', '#f08a2c', '#7d3f98'], s, 2), honey: '#f6c65c', cookies: RED, pickles: LEAF, cat: '#f39a4a' }[kind];
  put(k, `jar|${kind}|${c}`, at, o, () => {
    if (kind === 'jam') { jamShape(k, c); hitRound(k, 0.57, 1.2); }
    if (kind === 'honey') { honeyShape(k, c, 12); hitRound(k, 0.82, 1.4); }
    if (kind === 'cookies' || kind === 'pickles') {
      const on: Turned = [[[0.8, 0.08], [0.87, 0.3], [0.87, 1.56], [0.68, 1.86]], 12]; k.lathe([[0, 0], [0.76, 0], [0.82, 0.14], [0, 0.14]], gloss('#a9d9ec', undefined, { sides: 12 })); k.lathe([[0.58, 0.14], [0.58, 1.56], [0, 1.56]], paint(kind === 'cookies' ? '#9c5f30' : '#cfe58a', undefined, { sides: 8 }));
      if (kind === 'cookies') for (let i = 0; i < 13; i++) { const up2 = i > 6, a = (i / (up2 ? 6 : 7)) * 360 + (up2 ? 23 : 0), r = 0.68 + (i % 2) * 0.03; k.group({ rot: a, at: [0, up2 ? 1.18 : 0.55, 0] }, () => { k.add(disc(0.34, 8), paint('#dc9a55', [0, 0, r])); for (const [x, y] of [[0.13, 0.1], [-0.12, 0.12], [0.02, -0.15]]) k.add(disc(0.06, 4), paint(COCOA, [x, y, r + 0.012])); }); }
      else for (let i = 0; i < 6; i++) { // small, fat and bent, as gherkins are
        k.group({ rot: i * 60 + 12, at: [0, 0.86 + (i % 2) * 0.05, 0] }, () => { const q = i % 2 ? 1 : -1; k.add(warp(G.sphere(0.27, { seg: 6 }), (x, y, z) => [x + q * 0.9 * y * y, y * 2.3, z]), gloss(i % 2 ? '#74b04a' : '#4f9440', [0, 0, 0.55], { rot: [0, 0, q * 9] })); for (const [x, y] of [[-0.05, 0.34], [0.09, 0.05], [-0.08, -0.26]]) k.add(disc(0.035, 4), paint('#d5ec9a', [x + q * 0.07, y, 0.8 - Math.abs(y) * 0.12])); });
      }
      k.lathe(on[0], clear(undefined, undefined, { sides: 12 })); gleam(k, on, -62, 0.5, 1.4, 0.2); k.lathe([[0.75, 1.8], [0.77, 2.0], [0.46, 2.15], [0, 2.17]], gloss(c, undefined, { sides: 12 })); k.ball(0.19, gloss(c, [0, 2.29, 0], { seg: 6 })); hitRound(k, 0.82, 2.1);
      k.lathe([[0.77, 1.71], [0.79, 1.8]], paint(CREAM, undefined, { sides: 12 })); for (const q of [-1, 1]) k.add(bar([q * 0.44, 1.56 + q * 0.03, 0.91], [q * 0.3, 1.75, 0.72], 0.022, 0.022, 3), paint(CREAM)); // a tag on a string
    }
    if (kind === 'cat') { catFigure(k, c, { size: 2.4, collar: TEAL }); hitRound(k, 0.84, 2.2); }
  });
  if (kind === 'cookies' || kind === 'pickles') label(k, at, o, { at: [0, 1.36, 0.885], rot: [0, 0, 4], size: [1.16, 0.46], text: kind === 'cookies' ? 'BISCUITS' : 'PICKLES', fg: kind === 'cookies' ? COCOA : MOSS, bg: CREAM, shape: 'round' });
}

/** A seated china cat, `size` high, looking +z: jar, lamp foot, ornament. Mostly head. */
export function catFigure(k: TrackKit, c: Hex, o: { size?: number; belly?: Hex; mood?: Mood; wave?: boolean; collar?: Hex; n?: number } = {}): void {
  const n = o.n ?? 12, lite = n < 10, dark = c === INK, belly = o.belly ?? (dark ? '#6a5878' : c === WHITE ? '#ffd9c2' : CREAM), HEAD: V3 = [0.34, 0.255, 0.28];
  k.group({ scale: o.size ?? 1 }, () => {
    const on: Turned = [lite ? [[0, 0], [0.33, 0], [0.36, 0.16], [0.17, 0.56]] : [[0, 0], [0.31, 0], [0.37, 0.09], [0.36, 0.22], [0.18, 0.56]], n]; k.lathe(on[0], gloss(c, undefined, { sides: n, id: 0.3 }));
    decals(k, [[flat(oval(0.21, 0.21, lite ? 8 : 10)), belly]], [0, 0.245, 0], { on, mat: gloss });
    k.add(warp(G.sphere(1, { seg: lite ? 8 : n }), (x, y, z) => [x * HEAD[0], y * HEAD[1], z * HEAD[2]]), gloss(c, [0, 0.72, 0.03], { id: 0.3 })); ears(k, [0, 0.87, 0.03], 0.2, 0.215, c, { mat: gloss, id: 0.3, tilt: 17, lite });
    for (const q of [-1, 1]) if (!(o.wave && q > 0)) k.ball(0.095, gloss(c, [q * 0.13, 0.055, 0.33], { seg: lite ? 4 : 6, squash: 0.75 }));
    if (o.wave) { k.add(pipe([[0.22, 0.42, 0.08], [0.38, 0.52, 0.16], [0.44, 0.8, 0.2]], 0.085, { sides: lite ? 4 : 6, step: 0.2 }), gloss(c, undefined, { id: 0.3 })); k.ball(0.115, gloss(c, [0.44, 0.86, 0.22], { seg: lite ? 5 : 7 })); }
    k.add(pipe([[-0.08, 0.08, -0.32], [-0.36, 0.07, -0.26], [-0.49, 0.07, 0.02], [-0.42, 0.07, 0.28]], (t) => 0.085 - (lite ? 0.07 : 0.02) * t, { sides: lite ? 4 : 6, step: lite ? 0.3 : 0.24, caps: false }), gloss(dark ? '#5a4668' : c, undefined, { id: 0.55 })); if (!lite) k.ball(0.08, gloss(belly, [-0.39, 0.075, 0.31], { seg: 6 }));
    decals(k, face(o.mood ?? 'calm', { ink: dark ? BUTTER : INK, cheeks: dark || lite ? undefined : PINK, whiskers: !lite }), [0, 0.7, 0.03], { scale: lite ? 0.34 : 0.36, ball: HEAD, lift: lite ? 0.02 : 0.012 });
    if (!lite && c === '#f39a4a') decals(k, [-1, 0, 1].map((q): Decal => [stroke([[q * 0.075, 0.13], [q * 0.06, 0.225 - Math.abs(q) * 0.02]], 0.045), '#d9702a']), [0, 0.72, 0.03], { ball: HEAD, lift: 0.012 }); // a tabby
    if (o.collar) { k.lathe([[0.18, 0.47], [0.235, 0.505], [0.18, 0.54]], gloss(o.collar, [0, 0, 0.01], { sides: n })); if (!lite) k.ball(0.055, metal(GOLD, [0, 0.465, 0.24], { seg: 6 })); }
  });
}
export function figurine(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; size?: number; mood?: Mood } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary([WHITE, INK, '#f39a4a', '#7fb9c9'], s), z = o.size ?? 1.6, mood = o.mood ?? vary(['calm', 'smug', 'sleep'] as const, s, 1); put(k, `figurine|${c}|${z}|${mood}`, at, o, () => { catFigure(k, c, { size: z, mood, collar: RED }); hitRound(k, 0.3 * z, z * 0.95, [0, 0, 0], ON_TILE, 6); });
}

const TEAPOT: P2[] = [[0, 0], [0.66, 0], [1.0, 0.32], [1.16, 0.76], [1.02, 1.16], [0.62, 1.42]];
export function teapot(k: TrackKit, at: V3, o: PropOpts & { style?: 'dots' | 'cat' | 'stripes'; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), style = o.style ?? vary(['dots', 'cat', 'stripes'] as const, s), c = o.color ?? (style === 'cat' ? vary(COATS, s, 2) : vary(GLAZES, s, 1)), id = 0.3;
  put(k, `teapot|${style}|${c}`, at, o, () => {
    const cat = style === 'cat', trim = cat ? c : CREAM, n = 14, on: Turned = [TEAPOT, n]; k.lathe(TEAPOT, gloss(c, undefined, { sides: n, id })); k.lathe([[0.7, 1.35], [0.68, 1.48], [0.38, 1.67], [0, 1.72]], gloss(trim, undefined, { sides: n }));
    k.add(pipe([[-0.9, 0.5, 0], [-1.4, 0.62, 0], [-1.56, 1.08, 0], [-1.92, 1.46, 0]], (t) => 0.3 - 0.15 * t, { sides: 6, step: 0.36 }), gloss(trim, undefined, { id: cat ? id : 0.5 })); k.add(disc(0.1, 8), paint(COCOA, [-1.93, 1.47, 0], { rot: [-46, -90, 0] }));
    if (cat) { // it holds on to its own tail
      k.add(pipe([[0.92, 0.36, 0], [1.5, 0.34, 0], [1.88, 0.8, 0], [1.6, 1.26, 0], [1.2, 1.24, 0], [1.22, 1.6, 0], [1.5, 1.84, 0]], (t) => 0.16 - 0.06 * t, { sides: 6, step: 0.34, caps: 'end' }), gloss(c, undefined, { id: 0.5 }));
      ears(k, [0, 1.2, 0.24], 0.54, 0.66, c, { mat: gloss, id }); decals(k, face(vary(['smug', 'calm', 'sleep'] as const, s), { ink: c === INK ? BUTTER : INK, cheeks: c === INK ? undefined : PINK }), [0, 0.78, 0], { on, scale: 0.9 }); k.extrude(grow(FISH, 0.36), 0.14, gloss(BUTTER, [0, 1.92, 0]));
    } else { k.add(pipe([[0.92, 1.14, 0], [1.52, 1.36, 0], [1.84, 0.9, 0], [1.48, 0.4, 0], [1.0, 0.4, 0]], 0.13, { sides: 5, step: 0.36, caps: false }), gloss(trim, undefined, { id: 0.5 })); k.ball(0.19, gloss(c, [0, 1.86, 0], { seg: 6 })); }
    if (style === 'dots') for (let i = 0; i < n; i++) decals(k, [[disc(0.15, 8), CREAM]], [0, i % 2 ? 0.96 : 0.54, 0], { on, rot: ((i + 0.5) / n) * 360, mat: gloss }); // one on every side
    if (style === 'stripes') k.lathe(belt(on, 0.5, 1.0), gloss(CREAM, undefined, { sides: n }));
    hitRound(k, 1.05, 1.6);
  });
}

export function kettle(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const c = o.color ?? vary([RED, TEAL, MUSTARD], seedOf(k, at, o));
  put(k, `kettle|${c}`, at, o, () => {
    const n = 15; k.lathe([[0, 0], [1.24, 0], [1.24, 0.18]], metal(STEEL, undefined, { sides: n })); k.lathe([[1.24, 0.18], [1.26, 0.55], [1.08, 1.05], [0.6, 1.48]], gloss(c, undefined, { sides: n })); k.lathe([[1.27, 0.32], [1.275, 0.52]], gloss(CREAM, undefined, { sides: n }));
    k.lathe([[0.62, 1.44], [0.56, 1.58], [0, 1.69]], gloss(CREAM, undefined, { sides: 12 })); k.ball(0.15, gloss(INK, [0, 1.82, 0], { seg: 6 }));
    k.add(pipe([[-0.86, 1.2, 0], [-0.98, 2.0, 0], [-0.6, 2.55, 0], [0, 2.7, 0], [0.6, 2.55, 0], [0.98, 2.0, 0], [0.86, 1.2, 0]], (t) => (Math.abs(t - 0.5) < 0.24 ? 0.15 : 0.075), { sides: 5, step: 0.55, caps: false }), gloss(INK));
    k.add(bar([0.95, 0.72, 0], [1.72, 1.42, 0], 0.3, 0.17, 8), gloss(c, undefined, { id: 0.4 })); // a little bird sits on the spout and does the whistling
    k.group({ at: [1.8, 1.5, 0], rot: [0, 90, 0] }, () => { k.add(warp(G.sphere(0.2, { seg: 7 }), (x, y, z) => [x * 0.85, y * 0.9, z * 1.15]), gloss(BUTTER)); k.cone(0.07, 0.2, gloss('#f28c1c', [0, 0.02, 0.2], { sides: 4, rot: [80, 0, 0] })); k.add(flat([[-0.14, 0], [0.14, 0], [0, 0.26]]), sheer(MUSTARD, [0, 0.02, -0.18], { rot: [-60, 0, 0] })); for (const q of [-1, 1]) k.add(disc(0.04, 5), paint(INK, [q * 0.145, 0.07, 0.1], { rot: q * 70 })); });
    hitRound(k, 1.2, 1.5);
  });
}

export function pot(k: TrackKit, at: V3, o: PropOpts & { style?: 'lid' | 'soup' | 'cat'; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), style = o.style ?? vary(['lid', 'soup', 'cat'] as const, s), c = o.color ?? vary([TEAL, RED, '#e8a13a', '#5e90dc'], s, 1);
  put(k, `pot|${style}|${c}`, at, o, () => {
    const n = 16; k.lathe([[0, 0], [1.26, 0], [1.36, 0.14], [1.36, 1.42], [1.43, 1.5], [1.26, 1.56], ...(style === 'lid' ? [] : [[1.22, 1.2]]) as P2[]], gloss(c, undefined, { sides: n })); k.lathe([[1.375, 1.1], [1.375, 1.28]], gloss(CREAM, undefined, { sides: n })); for (const q of [90, -90]) k.group({ rot: q }, () => k.torus(0.36, 0.1, gloss(CREAM, [0, 1.18, 1.32], { arc: 180, rot: -90, seg: 6, sides: 4 })));
    const lid = (p: V3, rot: Rot) => k.group({ at: p, rot }, () => { k.lathe([[1.3, 0], [1.42, 0.06], [0.9, 0.36], [0, 0.44]], gloss(c, undefined, { sides: n })); k.lathe([[0.1, 0.42], [0.1, 0.54], [0.24, 0.62], [0, 0.76]], gloss(CREAM, undefined, { sides: 8 })); });
    if (style === 'lid') lid([0.05, 1.56, 0], [0, 0, -3]);
    if (style === 'soup') { k.add(disc(1.25, n), gloss('#ef7d33', [0, 1.3, 0], { rot: up })); for (const [x, z, r] of [[-0.5, 0.35, 0.2], [0.3, 0.6, 0.15], [0.45, -0.3, 0.22], [-0.3, -0.5, 0.16]]) k.ball(r, gloss(r > 0.18 ? '#f7a63c' : LEAF, [x, 1.32, z], { seg: 5, squash: 0.6 })); k.add(pipe([[0.15, 1.2, -0.1], [0.62, 2.4, -0.45], [0.95, 3.2, -0.66], [1.22, 3.42, -0.78], [1.42, 3.2, -0.86]], 0.1, { sides: 5, step: 0.42 }), metal(STEEL)); // the ladle, and the main ingredient
      k.extrude([[-0.14, -0.3], [0.14, -0.3], [0.13, 0.2], [0.5, 0.78], [0.14, 0.62], [0, 0.5], [-0.14, 0.62], [-0.5, 0.78], [-0.13, 0.2]], 0.16, gloss('#6fb6cf', [-0.42, 1.42, -0.12], { rot: [0, 24, 14] })); }
    if (style === 'cat') { // somebody found the warm pot first, and is keeping the lid
      const f = '#f39a4a'; inside(k, 1.28, 1.26, n); k.add(warp(G.sphere(0.98, { seg: 12, part: 0.7 }), (x, y, z) => [x, y * 0.86, z]), paint(f, [0, 1.72, 0], { id: 0.3 })); ears(k, [0, 2.0, 0.2], 0.72, 0.8, f, { id: 0.3, tilt: 66 }); decals(k, face('calm', { cheeks: '#ff7f6a' }), [0, 1.94, 0], { R: 0.99, scale: 0.72, lift: 0.02 });
      lid([-0.08, 2.44, -0.16], [-8, 0, 9]); k.group({ at: [-0.08, 2.44, -0.16], rot: [-8, 0, 9] }, () => k.add(disc(1.31, n), gloss('#b9402f', undefined, { rot: [90, 0, 0] }))); for (const q of [-1, 1]) k.ball(0.21, paint(CREAM, [q * 0.5, 1.6, 1.3], { seg: 6, squash: 0.8 }));
    }
    hitRound(k, 1.38, style === 'cat' ? 2.6 : style === 'lid' ? 1.9 : 1.5, [0, 0, 0], ON_METAL);
  });
}

export function eggShape(k: TrackKit, at: V3, turn = 0, r1 = 1): void {
  const r = (a: number): number => (0.72 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 2)) * r1;
  k.add(sheet(14, 2, (u, v) => { const a = u * TAU, q = r(a) * (1 - 0.62 * v * v); return [Math.sin(a) * q, 0.12 * Math.min(1, v * 2), Math.cos(a) * q]; }), gloss(WHITE, at, { rot: turn, id: 0.33 })); k.add(disc(0.42 * r1, 12), gloss(WHITE, [at[0], at[1] + 0.115, at[2]], { rot: up, id: 0.33 }));
  k.ball(0.38, gloss('#ffab1f', [at[0] + 0.05, at[1] + 0.09, at[2] - 0.03], { seg: 9, part: 0.5, squash: 0.85 }));
}
export function friedEgg(k: TrackKit, at: V3, o: PropOpts = {}): void { put(k, 'egg', at, o, () => eggShape(k, [0, 0, 0])); }

/** The inside of a lemon, or a wheel. */
const segments = (r: number, n = 7): P2[] => Array.from({ length: n * 2 }, (_, i): P2 => [Math.cos((i / n) * Math.PI) * (i % 2 ? r * 0.28 : r), Math.sin((i / n) * Math.PI) * (i % 2 ? r * 0.28 : r)]);
export function pan(k: TrackKit, at: V3, o: PropOpts & { food?: 'egg' | 'smile' | 'fish' | 'empty'; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), food = o.food ?? vary(['egg', 'smile', 'fish'] as const, s), c = o.color ?? '#4d5470';
  put(k, `pan|${food}|${c}`, at, o, () => {
    k.lathe([[0, 0], [1.3, 0], [1.73, 0.46], [1.62, 0.49], [1.27, 0.1], [0, 0.1]], metal(c, undefined, { sides: 20 }));
    k.group({ at: [1.6, 0.36, 0], rot: [0, 0, 10] }, () => { k.add(bar([0, 0, 0], [0.62, 0, 0], 0.15, 0.12, 6), metal(STEEL)); k.extrude([[0.42, -0.15], [1.5, -0.2], [2.3, -0.31], ...arc(2.42, 0, 0.32, 0.32, -80, 80, 5), [2.3, 0.31], [1.5, 0.2], [0.42, 0.15]], 0.24, gloss(RED, undefined, { rot: up, holes: undefined })); k.add(disc(0.13, 8), paint(INK, [2.42, 0.13, 0], { rot: up })); });
    if (food === 'egg') eggShape(k, [-0.1, 0.1, 0.06], 30, 1.32);
    if (food === 'smile') { for (const q of [-1, 1]) k.group({ at: [q * 0.52, 0.1, -0.36], scale: 0.78, rot: q * 40 }, () => eggShape(k, [0, 0, 0], 0, 0.9)); // two eggs and a rasher of bacon, pleased to see you
      const strip = (w: number, c2: Hex, y: number, off = 0) => k.add(sheet(11, 1, (u, v) => { const a = lerp(-1.12, 1.12, u), r = 0.9 + off + (v - 0.5) * w * (0.5 + 0.5 * Math.sin(Math.PI * u) ** 0.5); return [Math.sin(a) * r, y + 0.05 * Math.sin(u * 25), 0.02 + Math.cos(a) * r]; }), sheer(c2, undefined, { id: y })); strip(0.42, '#c23f38', 0.19); strip(0.1, '#ffd0b0', 0.215, 0.06); strip(0.06, '#ffd0b0', 0.215, -0.1); }
    if (food === 'fish') k.group({ at: [0, 0.12, 0], rot: [0, 24, 0] }, () => { // served with a slice of lemon, on its good side
      k.add(warp(G.extrude(grow(FISH, 1.14, 1.3), 0.44), (x, y, z) => [x, y, (z + 0.22) * (1.1 - 0.5 * x * x)]), gloss('#7cc4dc', undefined, { rot: up })); const top = (x: number): number => 0.44 * (1.1 - 0.5 * x * x) + 0.012;
      for (const [q, c2] of [[moved(flat(oval(0.14, 0.14, 9)), 0.66, 0.16), WHITE], [moved(flat(oval(0.065, 0.065, 6)), 0.68, 0.17), INK], [stroke(arc(0.3, 0, 0.14, 0.38, 70, -70, 5), 0.07), '#3f86a4']] as const) k.add(warp(q, (x, y) => [x, y, top(x) + (c2 === INK ? 0.012 : 0)]), paint(c2, undefined, { rot: up }));
      k.group({ at: [-0.1, 0.49, 0.02], rot: [4, 0, 4] }, () => { k.cyl(0.36, 0.08, gloss(BUTTER, undefined, { sides: 12 })); k.add(disc(0.29, 12), paint(WHITE, [0, 0.09, 0], { rot: up })); k.add(flat(segments(0.25)), paint('#ffdc3c', [0, 0.1, 0], { rot: up })); });
    });
    hitRound(k, 1.6, 0.42, [0, 0, 0], ON_METAL); hit(k, 2.6, 0.3, 0.5, [2.9, 0.5, 0], ON_METAL);
  });
}

// ------------------------------------------------------------------------------------------------------ food

function bananaShape(q = 0): Shape { return pipe([[-0.88, 0.86, 0], [-0.78, 0.6, q * 0.1], [-0.4, 0.26, q * 0.27], [0.16, 0.2 + Math.abs(q) * 0.04, q * 0.33], [0.62, 0.44 + Math.abs(q) * 0.05, q * 0.32], [0.86, 0.82, q * 0.26]], (t) => (t < 0.06 ? 0.085 : t > 0.97 ? 0.06 : 0.21 - 0.34 * Math.abs(t - 0.52) ** 2.2), { sides: 5, step: 0.32 }); }
const APPLE: P2[] = [[0, 0.08], [0.17, 0.02], [0.34, 0.05], [0.49, 0.26], [0.55, 0.54], [0.48, 0.8], [0.3, 0.92], [0.12, 0.86], [0, 0.72]];
/** Stalk and leaf, held up so that they show. */
const stalk = (k: TrackKit, at: V3, leafYaw: number, h = 0.32, big = 1): void => { k.add(bar(at, [at[0] + 0.07, at[1] + h, at[2]], 0.035, 0.05, 5), paint(COCOA)); k.add(leafShape(0.46 * big, 0.2 * big, 0.12 * big, 3), sheer(LEAF, [at[0] + 0.05, at[1] + h * 0.72, at[2]], { rot: [-32, leafYaw, 0] })); };
/** `lodger`: a small worm looks out, and it is very happy here. */
function appleShape(k: TrackKit, at: V3, scale = 1, rot: Rot = 0, c: Hex = RED, n = 14, lodger = false): void {
  k.group({ at, rot, scale }, () => {
    k.lathe(n < 12 ? coarse(APPLE, 0.2) : APPLE, gloss(c, undefined, { sides: n })); stalk(k, [0, 0.76, 0], 70); if (!lodger) return;
    decals(k, [[disc(0.13, 9), COCOA]], [0, 0.6, 0], { on: [APPLE, n], rot: 20 }); k.group({ rot: 20 }, () => { k.add(pipe([[0, 0.58, 0.46], [0, 0.62, 0.66], [0, 0.8, 0.74], [0.02, 0.92, 0.8]], 0.085, { sides: 7, step: 0.13 }), paint('#b6dd5c')); k.ball(0.12, paint('#b6dd5c', [0.02, 0.95, 0.81], { seg: 8 })); for (const q of [-1, 1]) k.add(disc(0.03, 6), paint(INK, [0.02 + q * 0.05, 0.98, 0.925], { rot: q * 14 })); k.add(stroke(arc(0, 0, 0.045, 0.04, 200, 340, 4), 0.022), paint(INK, [0.02, 0.935, 0.932])); });
  });
}
function lemonShape(k: TrackKit, at: V3, scale = 1, yaw = 0, c: Hex = '#ffdc3c', n = 13): void { k.lathe([[0, -0.04], [0.09, 0], [0.13, 0.1], [0.32, 0.26], [0.41, 0.52], [0.34, 0.78], [0.14, 0.93], [0.09, 1.04], [0, 1.08]], gloss(c, at, { sides: n, scale, rot: [0, yaw, -90] })); }
/** A leaf growing along +z from the origin, creased along the middle, bending down toward its tip by `droop`. `edge(t)`: half-width profile. */
export function leafShape(len: number, wide: number, droop = len * 0.15, n = 5, edge: (t: number) => number = (t) => Math.sin(Math.PI * t ** 0.75), crease = 0.35): Shape { return sheet(2, n, (u, v) => { const x = (u - 0.5) * 2 * wide * edge(v), y = Math.abs(x) * crease - droop * v * v; return [x, y, len * v - Math.abs(droop) * 0.25 * v * v]; }, wide, len); }

export type FruitKind = 'apple' | 'pear' | 'lemon' | 'orange' | 'banana' | 'strawberry' | 'cherries' | 'melon' | 'pineapple';
export function fruitShape(k: TrackKit, kind: FruitKind, c?: Hex, n = 14, lodger = false): void {
  const lite = n < 12;
  if (kind === 'apple') appleShape(k, [0, 0, 0], 1, 0, c, n, lodger);
  if (kind === 'pear') k.group({ rot: [0, 0, -5] }, () => { const s = G.lathe([[0, 0.05], [0.24, 0], [0.47, 0.2], [0.5, 0.42], [0.38, 0.7], [0.23, 0.96], [0.17, 1.14], [0.07, 1.22], [0, 1.2]], { sides: n }); k.add(warp(s, (x, y, z) => [x + 0.1 * y * y, y, z]), gloss(c ?? '#c3cf3e')); stalk(k, [0.15, 1.14, 0], 80, 0.3); }); // it leans, as pears do
  if (kind === 'lemon') { lemonShape(k, [-0.52, 0.41, 0], 1, 0, c, n); k.add(leafShape(0.44, 0.19, 0.12, 3), sheer(LEAF, [-0.5, 0.46, 0], { rot: [-38, -66, 0] })); }
  if (kind === 'orange') { // with a sticker on it
    const r = 0.5, c1 = c ?? '#ff9a2e'; k.ball(r, gloss(c1, [0, 0.49, 0], { seg: n + 1 })); k.add(flat(grow(STAR, 0.13)), paint(MOSS, [0, 0.995, 0], { rot: up })); k.add(leafShape(0.46, 0.2, 0.12, 3), sheer(LEAF, [0, 0.98, 0], { rot: [-22, 60, 0] }));
    if (!lite) decals(k, [[flat(oval(0.17, 0.14, 11)), WHITE], [flat(grow(CATHEAD, 0.08, 0.08, 0, -0.01)), TEAL]], [0, 0.49, 0], { ball: [r, r, r], rot: [-16, 22, 0] });
  }
  if (kind === 'banana') { for (const q of [-1, 1, 0]) { k.add(bananaShape(q), paint(c ?? ['#ffd23f', BUTTER, '#ffdf66'][q + 1])); if (!lite) k.ball(0.075, paint('#6b4a2a', [0.87, 0.84, q * 0.26], { seg: 5 })); } k.add(bar([-0.99, 1.06, 0], [-0.82, 0.68, 0], 0.1, 0.17, 6), paint('#8a6a2c')); }
  if (kind === 'strawberry') k.group({ at: [0, 0.02, 0], rot: [0, 0, 12] }, () => {
    const on: Turned = [[[0, 0], [0.16, 0.06], [0.38, 0.4], [0.48, 0.7], [0.4, 0.9], [0.18, 0.96], [0, 0.96]], n]; k.lathe(on[0], gloss(c ?? '#ec3a4c', undefined, { sides: n })); if (!lite) for (let i = 0; i < 12; i++) decals(k, [[flat([[0.028, 0.03], [0, 0.065], [-0.028, 0.03], [0, -0.035]]), BUTTER]], [0, 0.26 + (i % 3) * 0.2, 0], { on, rot: i * 97 });
    for (let i = 0; i < 5; i++) k.add(coat(on, 2, 3, (u, v) => [i * 72 + 20 + (u - 0.5) * 78 * (v > 0.5 ? 0.92 : v * 2.4), v > 0.9 ? 0.955 : [0.6 + (i % 2) * 0.07, 0.78, 0.9][Math.round(v * 3)], 0.02 + 0.07 * (1 - v)]), sheer(i % 2 ? LEAF : '#7cc35a')); k.lathe([[0.27, 0.935], [0.2, 0.99], [0, 0.99]], paint(LEAF, undefined, { sides: n })); k.add(bar([0, 0.94, 0], [0.07, 1.22, 0.03], 0.04, 0.055, 5), paint(MOSS));
  });
  if (kind === 'cherries') { for (const q of [-1, 1]) { k.ball(0.32, gloss(c ?? '#cf2740', [q * 0.34, 0.31, q * 0.06], { seg: 11 })); k.add(pipe([[q * 0.34, 0.58, q * 0.06], [q * 0.26, 0.94, 0], [0, 1.26, 0]], 0.034, { sides: 5 }), paint(MOSS)); } k.add(leafShape(0.56, 0.22, 0.14, 3), sheer(LEAF, [0, 1.24, 0], { rot: [0, 60, 0] })); }
  if (kind === 'melon') { // somebody could not wait: there is a bite out of it
    const half = (r: number, a0 = 180, a1 = 360, m = 14): P2[] => arc(0, 0, r, r, a0, a1, m), rind = (r1: number, r0: number): P2[] => [...half(r1), ...half(r0).reverse()], bite: P2[] = lite ? [] : [...arc(0.72, 0.03, 0.17, 0.19, -10, -170, 4), ...arc(0.4, 0.04, 0.17, 0.24, -20, -180, 4)];
    k.extrude(rind(1.32, 1.21), 0.72, gloss(MOSS, [0, 1.32, 0])); k.extrude(rind(1.21, 1.1), 0.72, gloss('#e9f3c8', [0, 1.32, 0])); k.extrude([...half(1.1), ...bite], 0.72, gloss(c ?? '#f2505c', [0, 1.32, 0]));
    for (const z of [0.375, -0.375]) for (const [x, y] of [[-0.68, -0.26], [-0.12, -0.42], [0.62, -0.38], [-0.4, -0.7], [0.2, -0.8]]) k.add(flat([[0.055, -0.03], [0.03, 0.05], [0, 0.11], [-0.03, 0.05], [-0.055, -0.03], [0, -0.07]]), paint(INK, [x, 1.32 + y, z], { rot: z < 0 ? 180 : 0 }));
  }
  if (kind === 'pineapple') {
    const P: P2[] = [[0, 0], [0.3, 0.02], [0.5, 0.3], [0.56, 0.7], [0.47, 1.12], [0.28, 1.36], [0, 1.42]], w = lite ? 6 : 8, rows = lite ? 4 : 6, c1 = c ?? '#f0ac38', on: Turned = [P, 48]; k.lathe(P, paint('#a8622a', undefined, { sides: lite ? 8 : 12, scale: 0.97 })); // its skin is made of little cushions
    for (let j = 0; j < rows; j++) for (let i = 0; i < w; i++) { const y = lerp(0.14, 1.26, j / (rows - 1)), a = ((i + (j % 2) / 2) / w) * 360, da = 172 / w, dy = (1.12 / (rows - 1)) * 0.94, s = G.shape(), pt = (x: number, yy: number, l: number) => onSkin(on, a + x, Math.min(1.38, Math.max(0.03, yy)), l)[0]; const mid = pt(0, y, 0.07); for (const [p, q] of [[pt(-da, y, 0), pt(0, y - dy, 0)], [pt(0, y - dy, 0), pt(da, y, 0)], [pt(da, y, 0), pt(0, y + dy, 0)], [pt(0, y + dy, 0), pt(-da, y, 0)]]) { A.set(...q).sub(B.set(...p)); B.set(...mid).sub(C.set(...p)); A.cross(B).normalize(); const b = G.vert(s, ...p, A.x, A.y, A.z, 0, 0); G.vert(s, ...q, A.x, A.y, A.z, 0, 0); G.vert(s, ...mid, A.x, A.y, A.z, 0, 0); s.i.push(b, b + 1, b + 2); } k.add(s, paint(j % 2 ? c1 : '#ffc04c', undefined, { id: ((i + j * 3) % 5) / 5 })); }
    for (let i = 0; i < (lite ? 6 : 10); i++) { const low = i < (lite ? 4 : 6), t = low ? i * (lite ? 90 : 60) : i * (lite ? 180 : 90) + 30; k.add(leafShape(low ? 0.86 : 1.06, 0.17, low ? 0.34 : 0.08, 2), sheer(i % 2 ? MOSS : LEAF, [0, 1.34, 0], { rot: [low ? -50 : -76, t, 0] })); }
  }
}
export function fruit(k: TrackKit, at: V3, o: PropOpts & { kind?: FruitKind; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), kind = o.kind ?? vary(['apple', 'lemon', 'orange', 'banana', 'strawberry', 'pear', 'cherries'] as const, s), lodger = kind === 'apple' && vary([true, false, false], s, 5);
  put(k, `fruit|${kind}|${o.color}|${lodger}`, at, o, () => { fruitShape(k, kind, o.color, 14, lodger); if (kind === 'melon') hit(k, 2.2, 1.32, 0.7, [0, 0, 0], ON_PAPER); else if (kind === 'banana') hit(k, 1.7, 0.7, 0.8, [-0.1, 0, 0], ON_PAPER); else if (kind === 'pineapple') hitRound(k, 0.55, 1.4, [0, 0, 0], ON_PAPER, 6); else hitRound(k, 0.45, 0.85, [0, 0, 0], ON_PAPER, 6); });
}

const LOAF: P2[] = mirror([[0, 1.5], [0.46, 1.43], [0.76, 1.24], [0.8, 0.96], [0.64, 0.78], [0.62, 0]]), CRUST = '#d4843a', CRUMB = '#ffe3aa';
const slice = (k: TrackKit, thick: number, at: V3, rot: Rot, scale = 1): void => k.group({ at, rot, scale }, () => { k.extrude(LOAF, thick, paint(CRUST)); for (const q of [0, 180]) k.add(flat(grow(LOAF, 0.86, 0.88, 0, 0.09)), paint(CRUMB, [0, 0, (q ? -1 : 1) * (thick / 2 + 0.015)], { rot: q })); });
/** A round bun with a cat asleep in it: height of its crust over (x, z), a little tilted toward the reader. */
const bunTop = (x: number, z: number): number => (0.14 + 1.02 * (1 - Math.min(1, Math.hypot(x / 1.34, z / 1.2)) ** 2.5) ** 0.62) * (1 - 0.22 * z);
export function bread(k: TrackKit, at: V3, o: PropOpts & { kind?: 'loaf' | 'baguette' | 'round' } = {}): void {
  const kind = o.kind ?? vary(['loaf', 'round', 'baguette'] as const, seedOf(k, at, o));
  put(k, `bread|${kind}`, at, o, () => {
    if (kind === 'loaf') { k.group({ rot: 90 }, () => { slice(k, 2.4, [0, 0, -0.6], 0); for (const [z, t] of [[0.95, 8], [1.36, 26]]) slice(k, 0.24, [0, 0, z], [t, 0, 0]); for (const z of [-1.4, -0.75, -0.1]) k.add(warp(flat(grow(oval(0.3, 0.06, 8), 1)), (x, y, d) => [x, y, d - x * x * 0.45]), paint(CRUMB, [0, 1.515, z], { rot: [-90, 18, 0] })); }); hit(k, 3.4, 1.45, 1.4, [-0.1, 0, 0], ON_PAPER); }
    if (kind === 'round') { // a cat loaf
      k.add(sheet(16, 7, (u, v) => { const a = u * TAU, q = v < 0.1 ? 0.93 : Math.cos(((v - 1 / 7) / (6 / 7)) * Math.PI * 0.5), x = Math.sin(a) * 1.34 * q, z = Math.cos(a) * 1.2 * q; return [x, v < 0.1 ? 0 : bunTop(x * 0.9999, z * 0.9999), z]; }), paint(CRUST));
      ears(k, [0, 1.0, -0.42], 0.64, 0.74, CRUST, { inner: CRUMB, tilt: 6, yaw: 12, id: 0.42 });
      for (const [s, c] of [...face('sleep', { nose: '#8f4a22', ink: '#8f4a22', whiskers: true }).map(([a, b]) => [moved(warp(a, (x, y, z) => [x * 1.24, y * 1.24, z]), 0, -0.3), b] as const), ...[-0.24, 0, 0.24].map((x) => [stroke([[x, 0.3], [x * 0.7, 0.62 - Math.abs(x) * 0.3]], 0.13), CRUMB] as const)]) k.add(warp(dice(s, 0.2, true), (x, y, z) => [x, bunTop(x, -y) + 0.02 + z, -y]), paint(c, undefined, { id: 0.8 }));
      hitRound(k, 1.22, 1.05, [0, 0, 0], ON_PAPER, 10);
    }
    if (kind === 'baguette') { // half in its paper sleeve
      const r = (x: number): number => 0.56 * Math.max(0.02, 1 - Math.abs(x / 3.05) ** 3.4) ** 0.5, mid = (x: number): number => Math.max(r(x) * 0.8, 0.12), at1 = (x: number, a: number, grow1: number): V3 => { const q = r(x) + grow1; return [x, mid(x) + Math.max(-mid(x) + 0.01, Math.cos(a) * q * 0.94), Math.sin(a) * q * 1.12]; };
      for (const [a, b, n] of [[0, 0.22, 2], [0.46, 1, 7]]) k.add(sheet(n, 8, (u, v) => at1(3 * Math.sin((lerp(a, b, u) - 0.5) * Math.PI), (0.5 - v) * TAU, 0)), paint(CRUST)); for (let i = 0; i < 4; i++) { const x0 = 0.42 + i * 0.68; k.add(sheet(6, 1, (u, v) => { const a = lerp(-0.85, 0.75, u); return at1(x0 + a * 0.34 + (v - 0.5) * 0.3 * Math.sin(Math.PI * u) ** 0.7, a, 0.03); }), sheer(CRUMB)); }
      k.add(sheet(6, 8, (u, v) => at1(lerp(-2.55, 0.12 + (Math.round(v * 8) % 2) * 0.16, u), (0.5 - v) * TAU, 0.05), 2.6, 3), sheer(CREAM)); for (const x of [-2.2, -0.42]) k.add(sheet(1, 8, (u, v) => at1(x + u * 0.22, (0.5 - v) * TAU, 0.065)), paint(RED)); k.add(warp(dice(flat(grow(CATHEAD, 0.36, 0.42)), 0.3, true), (x, y, z) => at1(-1.3 + x, 0.75 - y * 1.5, 0.068 + z)), paint(RED)); // the baker's sign
      hit(k, 5.8, 0.98, 0.95, [0, 0, 0], ON_PAPER);
    }
  });
}
export function toast(k: TrackKit, at: V3, o: PropOpts & { on?: 'butter' | 'jam' | 'fish' | 'plain'; standing?: boolean } = {}): void {
  const on = o.on ?? vary(['butter', 'jam', 'fish'] as const, seedOf(k, at, o)), st = !!o.standing;
  put(k, `toast|${on}|${st}`, at, o, () => k.group(st ? {} : { rot: up, at: [0, 0.15, 0.75] }, () => {
    slice(k, 0.28, [0, 0, 0], 0); if (on === 'butter') { decals(k, [[moved(flat(oval(0.36, 0.3, 9)), 0.04, 0.72), '#ffe98c']], [0, 0, 0.16], { mat: gloss }); k.add(soft(0.42, 0.42, 0.16, 0.05), gloss('#ffdf5c', [0, 0.52, 0.24], { rot: [0, 0, 12] })); }
    if (on === 'jam') decals(k, [[moved(flat(oval(0.44, 0.42, 12)), 0, 0.7), '#e0355a'], [moved(flat(grow(HEART, 0.16)), 0, 0.72), '#ff7f94']], [0, 0, 0.16], { mat: gloss });
    if (on === 'fish') { k.add(warp(G.extrude(grow(FISH, 0.62), 0.2), (x, y, z) => [x, y, z * (1 - x * x)]), gloss('#79b9d0', [0, 0.72, 0.24], { rot: [0, 0, 32] })); k.add(disc(0.06, 6), paint(INK, [0.36, 0.98, 0.355])); }
    if (st) hit(k, 1.4, 1.45, 0.3, [0, 0, 0], ON_PAPER);
  }));
}

export function cheese(k: TrackKit, at: V3, o: PropOpts & { size?: number } = {}): void {
  put(k, 'cheese', at, { ...o, scale: (o.scale ?? 1) * (o.size ?? 1) }, () => {
    const R = 2.3, w = 0.52, h = 1.15, C1 = '#ffc93c', pie: P2[] = [[0, 0], ...arc(0, 0, R, R, 90 - 30, 90 + 30, 6)]; k.group({ at: [0, 0, 1.1] }, () => {
      k.extrude(pie, h, paint(C1, [0, h / 2, 0], { rot: up })); k.add(sheet(8, 1, (u, v) => { const a = lerp(-w, w, u) * 1.007 + Math.PI; return [Math.sin(a) * (R + 0.03), v * h, Math.cos(a) * (R + 0.03)]; }), paint('#ea7f2a')); // the rind
      for (const q of [-1, 1]) decals(k, [[0.6, 0.66, 0.17], [1.08, 0.36, 0.22], [1.62, 0.76, 0.24], [2.0, 0.27, 0.12]].map(([x, y, r]): Decal => [moved(flat(oval(r, r * 0.9, 9)), q * x, y), '#e79a1c']), [0, 0, 0], { rot: q * 60, lift: 0.012 });
      for (const [x, z, r] of [[0.1, -1.1, 0.2], [-0.42, -1.7, 0.26], [0.5, -1.75, 0.16]]) k.add(disc(r, 9), paint('#e79a1c', [x, h + 0.012, z], { rot: up }));
      k.extrude([[0, 0], ...arc(0, 0, R, R, 60, 120, 2)], h, { mat: 'p-home-paint', only: 'collision', at: [0, h / 2, 0], rot: up, surf: ON_PAPER });
    });
  });
}

const CEREALS = [['PURRIOS', RED, BUTTER], ['MEOWSLI', LEAF, CREAM], ['FISH FLAKES', '#3f86d8', '#d9f0ff'], ['KITTY KRUNCH', PLUM, '#ffd3e2']] as const;
export function cerealBox(k: TrackKit, at: V3, o: PropOpts & { brand?: string; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), [name, c0, c2] = vary(CEREALS, s), c = o.color ?? c0;
  put(k, `cereal|${c}|${c2}`, at, o, () => {
    k.box(2.1, 3, 0.8, paint(c)); k.box(2.02, 0.05, 0.36, paint(c, [0, 3.0, 0.52], { rot: [-24, 0, 0] })); k.box(2.02, 0.05, 0.36, paint(CREAM, [0, 3.0, -0.52], { rot: [34, 0, 0] })); k.add(warp(G.box(1.8, 0.28, 0.6), (x, y, z) => [x, y + 0.05 * Math.sin(x * 9), z * (1 - y)]), paint(WHITE, [0, 2.96, 0]));
    for (const q of [0, 180]) k.group({ rot: q }, () => { // the bowl, and who it is for
      decals(k, [[flat(oval(0.92, 0.92, 20)), c2]], [0, 1.02, 0.4]); decals(k, [[flat(grow(CATHEAD, 0.5)), '#f39a4a', 0.31], ...face('grin').map(([a, b, d]): Decal => [warp(a, (x, y, z) => [x * 0.6, y * 0.6 - 0.02, z]), b, d])], [0, 1.28, 0.42]);
      decals(k, [[flat([...arc(0, 0.02, 0.8, 0.62, 180, 360, 12)]), WHITE, 0.5], [flat([[-0.8, 0.02], [0.8, 0.02], [0.8, 0.14], [-0.8, 0.14]]), c, 0.6], [moved(flat(grow(FISH, 0.17)), 0, -0.26), c, 0.7]], [0, 0.78, 0.46]);
    });
    for (const q of [90, -90]) k.group({ rot: q }, () => { for (let i = 0; i < 4; i++) k.add(flat([[-0.24, 0], [0.24 - (i % 2) * 0.12, 0], [0.24 - (i % 2) * 0.12, 0.08], [-0.24, 0.08]]), paint(c2, [0, 1.0 + i * 0.24, 1.065], { id: 0.2 })); });
    hit(k, 2.1, 3, 0.8, [0, 0, 0], ON_PAPER);
  });
  label(k, at, o, { at: [0, 2.46, 0.43], rot: [0, 0, 5], size: [1.86, 0.62], text: o.brand ?? name, fg: c, bg: c2, shape: 'round' });
}

export function milkCarton(k: TrackKit, at: V3, o: PropOpts & { text?: string; color?: Hex } = {}): void {
  const c = o.color ?? vary(['#4f9fe0', RED, LEAF], seedOf(k, at, o));
  put(k, `carton|${c}`, at, o, () => {
    k.box(1.3, 1.75, 1.3, paint(WHITE)); k.box(1.32, 0.37, 1.32, paint(c, [0, -0.01, 0])); k.prism(1.3, 0.64, 1.3, paint(c, [0, 1.75, 0], { rot: 90 })); k.box(1.3, 0.28, 0.1, paint(WHITE, [0, 2.32, 0])); for (const q of [-1, 1]) k.add(flat([[-0.6, 0], [0.6, 0], [0, 0.6]]), paint(WHITE, [q * 0.66, 1.75, 0], { rot: q * 90 }));
    k.cyl(0.2, 0.16, gloss(c === RED ? MUSTARD : RED, [0.02, 2.0, 0.37], { rot: [45, 0, 0], sides: 10 })); // the cap
    // patches of the cow it came from
    const patch = (r: number, seed: number): Shape => flat(Array.from({ length: 12 }, (_, i): P2 => { const a = (i / 12) * TAU, q = r * (1 + 0.24 * Math.sin(a * 2 + seed) + 0.14 * Math.sin(a * 3 + seed * 2)); return [Math.cos(a) * q * 1.25, Math.sin(a) * q]; }));
    for (const [turn, x, y, r, s] of [[0, -0.36, 0.62, 0.17, 1], [0, 0.34, 0.8, 0.14, 4], [180, 0.26, 1.34, 0.21, 2], [180, -0.3, 0.72, 0.2, 5], [90, -0.24, 1.36, 0.2, 3], [90, 0.26, 0.76, 0.19, 0], [-90, 0.2, 1.3, 0.22, 6], [-90, -0.28, 0.7, 0.17, 2]]) decals(k, [[moved(patch(r, s), x, y), INK]], [0, 0, 0], { rot: turn, lift: 0.664 });
    hit(k, 1.3, 2.3, 1.3, [0, 0, 0], ON_PAPER);
  });
  label(k, at, o, { at: [0, 1.32, 0.64], rot: [0, 0, 4], size: [1.12, 0.52], text: o.text ?? 'MILK', fg: WHITE, bg: c, shape: 'round' });
}

const FORK: P2[] = [[-0.07, 0], [0.07, 0], [0.055, 1.3], [0.2, 1.52], [0.22, 2.2], [0.14, 2.2], [0.12, 1.72], [0.04, 1.72], [0.035, 2.24], [-0.035, 2.24], [-0.04, 1.72], [-0.12, 1.72], [-0.14, 2.2], [-0.22, 2.2], [-0.2, 1.52], [-0.055, 1.3]], KNIFE: P2[] = [[-0.08, 0], [0.08, 0], [0.09, 1.05], [0.14, 1.1], [0.15, 2.1], [0.02, 2.4], [-0.07, 2.3], [-0.08, 1.05]];
const SPOON: P2[] = [[-0.07, 0], [0.07, 0], [0.045, 1.45], ...arc(0, 1.86, 0.24, 0.4, -60, 240, 8), [-0.045, 1.45]];
/** One piece lies along z with its handle toward you. `setting` = fork, plate, knife, spoon, napkin, ready for breakfast. */
export function cutlery(k: TrackKit, at: V3, o: PropOpts & { kind?: 'fork' | 'knife' | 'spoon' | 'setting'; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), kind = o.kind ?? vary(['fork', 'knife', 'spoon'] as const, s), c = o.color ?? vary([RED, TEAL, MUSTARD], s, 1);
  put(k, `cutlery|${kind}|${c}`, at, o, () => {
    const lay = (what: 'fork' | 'knife' | 'spoon', x: number, turn = 0): void => k.group({ at: [x, 0.05, 1.15], rot: turn }, () => { k.extrude({ fork: FORK, knife: KNIFE, spoon: SPOON }[what], 0.07, metal('#dfe8f2', undefined, { rot: up })); k.extrude(roundRect(0.24, 0.95, 0.08, 1), 0.12, gloss(c, [0, 0.03, -0.4], { rot: up })); if (what === 'spoon') k.add(flat(oval(0.17, 0.3, 9)), metal('#aebfd4', [0, 0.045, -1.86], { rot: up })); });
    if (kind !== 'setting') { lay(kind, 0); return; }
    k.add(sheet(2, 2, (u, v) => [(u - 0.5) * 0.9, 0.03 + 0.03 * Math.sin(u * 3), (0.5 - v) * 2.1]), sheer(c, [-1.95, 0, 0], { rot: 4 })); lay('fork', -1.95, 3); lay('knife', 1.72, -2); lay('spoon', 2.18, 1); plateShape(k, 'fish', c, 16);
  });
}

export function saltPepper(k: TrackKit, at: V3, o: PropOpts = {}): void {
  put(k, 'saltpepper', at, o, () => { for (const q of [-1, 1]) k.group({ at: [q * 0.42, 0, 0], rot: [0, -q * 16, q * 5] }, () => { // two old friends, leaning on each other
    const c = q < 0 ? WHITE : INK, inkc = q < 0 ? INK : BUTTER; k.lathe([[0, 0], [0.38, 0], [0.42, 0.14], [0.29, 0.72]], gloss(c, undefined, { sides: 8, id: 0.3 })); k.add(warp(G.sphere(0.4, { seg: 8 }), (x, y, z) => [x * 1.05, y * 0.88, z]), gloss(c, [0, 1.02, 0], { id: 0.3 })); ears(k, [0, 1.26, 0.02], 0.23, 0.32, c, { mat: gloss, id: 0.3, lite: true }); decals(k, face(q < 0 ? 'sleep' : 'smug', { ink: inkc, cheeks: q < 0 ? PINK : undefined }), [0, 1.0, 0], { R: 0.42, scale: 0.42, lift: 0.01 });
    k.lathe([[0.31, 0.7], [0.365, 0.76], [0.31, 0.82]], gloss(RED, undefined, { sides: 8 })); for (let i = 0; i < 3; i++) k.add(disc(0.037, 4), paint(q < 0 ? INK : WHITE, [(i - 1) * 0.1, 1.385 - Math.abs(i - 1) * 0.015, -0.03 + Math.abs(i - 1) * 0.05], { rot: up, id: 0.3 })); }); hit(k, 1.6, 1.3, 0.8, [0, 0, 0], ON_TILE); });
}

export function cuttingBoard(k: TrackKit, at: V3, o: PropOpts & { food?: 'cucumber' | 'cheese' | 'bread' | 'none' } = {}): void {
  const food = o.food ?? vary(['cucumber', 'bread', 'cheese'] as const, seedOf(k, at, o));
  put(k, `board|${food}`, at, o, () => {
    const b: P2[] = [[-2.1, -1.2], [1.8, -1.25], [2.05, -1.0], [2.05, -0.42], [2.75, -0.3], [2.95, 0], [2.75, 0.3], [2.05, 0.42], [2.05, 1.0], [1.8, 1.25], [-2.1, 1.2], [-2.3, 0.95], [-2.3, -0.95]]; k.extrude(b, 0.24, paint(OAK, [0, 0.12, 0], { rot: up })); k.add(disc(0.13, 8), paint(COCOA, [2.56, 0.255, 0], { rot: up })); for (const z of [-0.78, 0.05, 0.7]) k.add(stroke([[-1.9, 0], [-0.4, 0.05], [1.5, -0.02]], 0.05), paint(WOOD, [0, 0.255, z], { rot: up, id: 0.11 }));
    if (food === 'cucumber') { k.add(pipe([[-1.7, 0.58, -0.3], [-0.9, 0.6, -0.2], [0.05, 0.58, -0.25]], (t) => (t < 0.02 ? 0.1 : t < 0.2 ? 0.27 : 0.33), { sides: 8, step: 0.45 }), gloss('#4c9440')); for (let i = 0; i < 5; i++) k.group({ at: [0.2 + i * 0.3, 0.24, -0.1 + i * 0.13], rot: [0, 20, i ? -58 : -10] }, () => { k.cyl(0.32, 0.09, gloss('#4c9440', undefined, { sides: 8 })); k.add(disc(0.27, 8), paint('#dff0b0', [0, 0.1, 0], { rot: up })); }); }
    if (food === 'bread') k.group({ scale: 0.72, at: [-0.5, 0.24, 0], rot: 90 }, () => { slice(k, 1.5, [0, 0, -0.6], 0); slice(k, 0.24, [0, 0, 0.5], [12, 0, 0]); slice(k, 0.24, [0, 0.14, 1.5], [84, 0, 0]); });
    if (food === 'cheese') k.group({ at: [-0.6, 0.24, 0.1], rot: -50, scale: 0.7 }, () => { const pie: P2[] = [[0, 0], ...arc(0, 0, 2.3, 2.3, 65, 115, 5)]; k.extrude(pie, 1, paint('#ffc93c', [0, 0.5, 1.1], { rot: up })); for (const [x, z, r] of [[0.1, -0.1, 0.2], [-0.36, -0.7, 0.24], [0.4, -0.8, 0.16]]) k.add(disc(r, 8), paint('#e79a1c', [x, 1.012, z], { rot: up })); });
    if (food !== 'none') k.group({ at: [0.5, 0.27, 0.86], rot: 78 }, () => { k.extrude(grow(KNIFE, 1.5, 1), 0.06, metal('#dfe8f2', [0, 0.02, 0.9], { rot: up })); k.extrude(roundRect(0.3, 1, 0.1, 1), 0.2, paint(WALNUT, [0, 0.08, 0.45], { rot: up })); });
    hit(k, 4.2, 0.24, 2.4, [-0.1, 0, 0]); if (food === 'bread') hit(k, 1.5, 1.05, 1.0, [-0.72, 0.24, 0], ON_PAPER); if (food === 'cucumber') hit(k, 1.8, 0.6, 0.55, [-0.82, 0.24, -0.25], ON_PAPER); if (food === 'cheese') hit(k, 1.3, 0.7, 1.3, [-0.6, 0.24, 0.1], ON_PAPER, -50);
  });
}

export function utensils(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const c = o.color ?? vary(GLAZES, seedOf(k, at, o));
  put(k, `utensils|${c}`, at, o, () => {
    k.lathe([[0, 0], [0.64, 0], [0.78, 0.8], [0.7, 1.45], [0.78, 1.6], [0.62, 1.66], [0.6, 1.3], [0, 1.3]], gloss(c, undefined, { sides: 10 })); for (const [y, r0, r1] of [[0.4, 0.725, 0.755], [0.98, 0.773, 0.75]]) k.lathe([[r0, y], [r1, y + 0.2]], gloss(CREAM, undefined, { sides: 10 }));
    k.group({ at: [-0.3, 1.2, 0.1], rot: [4, 0, 17] }, () => { k.add(bar([0, 0, 0], [0, 1.5, 0], 0.08, 0.1), gloss(RED)); for (const a of [0, 60, 120]) k.add(warp(pipe([[0, 1.45, 0], [0.32, 2.1, 0], [0.24, 2.62, 0], [0, 2.78, 0], [-0.24, 2.62, 0], [-0.32, 2.1, 0], [0, 1.45, 0]], 0.032, { sides: 3, step: 0.6, caps: false }), (x, y, z) => [x * Math.cos(a / 57.3) - z * Math.sin(a / 57.3), y, x * Math.sin(a / 57.3) + z * Math.cos(a / 57.3)]), metal('#e6eef6')); });
    k.group({ at: [0.28, 1.2, 0.16], rot: [6, 0, -14] }, () => { k.add(bar([0, 0, 0], [0, 1.7, 0], 0.07, 0.09), paint(OAK)); k.add(warp(G.sphere(0.32, { seg: 6 }), (x, y, z) => [x, y * 1.4, z * 0.4]), paint(OAK, [0, 2.0, 0])); k.add(flat(oval(0.2, 0.3, 9)), paint(WOOD, [0, 2.0, 0.14])); });
    k.group({ at: [0.1, 1.2, -0.3], rot: [-9, 0, -3] }, () => { k.add(bar([0, 0, 0], [0, 1.9, 0], 0.07, 0.07), metal(STEEL)); k.extrude([[-0.16, 0], [0.16, 0], [0.42, 0.3], [0.42, 1.15], [-0.42, 1.15], [-0.42, 0.3]], 0.08, gloss(INK, [0, 1.8, 0], { rot: 14 })); for (const x of [-0.2, 0, 0.2]) k.group({ at: [0, 1.8, 0], rot: 14 }, () => k.add(flat([[x - 0.045, 0.35], [x + 0.045, 0.35], [x + 0.045, 1.0], [x - 0.045, 1.0]]), paint(CREAM, [0, 0, 0.055]))); });
    hitRound(k, 0.75, 1.65);
  });
}

// ================================================================================================= furniture

const HEELS: Hex[] = [RED, MUSTARD, '#5e90dc', LEAF, ROSE];
/** The sock a chair leg wears so as not to scratch the floor. */
const sock = (k: TrackKit, a: V3, b: V3, r: number, c: Hex): void => { k.add(bar(a, b, r * 1.12, r, 7, true), paint(c)); const at = (t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; k.add(bar(at(0.82), at(1.06), r * 1.2, r * 1.2, 7), paint(CREAM)); };
/** A lathe-turned leg with a square head. */
function turned(k: TrackKit, at: V3, h: number, r: number, c: Hex, socks?: Hex): void {
  k.lathe([...(socks ? [[r * 0.8, h * 0.2]] : [[r * 0.6, 0], [r * 0.7, h * 0.03], [r * 0.5, h * 0.1]]) as P2[], [r, h * 0.28], [r * 1.12, h * 0.42], [r * 0.64, h * 0.64], [r * 1.05, h * 0.69], [r * 1.05, h * 0.73], [r * 0.6, h * 0.77], [r * 0.7, h * 0.8]], paint(c, at, { sides: 8 })); k.box(r * 2.2, h * 0.21, r * 2.2, paint(c, [at[0], at[1] + h * 0.79, at[2]]));
  if (socks) { k.lathe([[r * 0.95, 0], [r * 1.02, h * 0.04], [r * 0.82, h * 0.12], [r * 0.98, h * 0.19]], paint(socks, at, { sides: 8 })); k.lathe([[r * 0.9, h * 0.18], [r * 1.16, h * 0.185], [r * 1.16, h * 0.235], [r * 0.8, h * 0.24]], paint(CREAM, at, { sides: 8 })); }
}
/** Good furniture stands on paws. Toes toward +z. */
function pawFoot(k: TrackKit, at: V3, s: number, yaw: number, c: Hex): void { k.group({ at, rot: yaw, scale: s }, () => { k.add(warp(G.sphere(0.5, { seg: 8, part: 0.8 }), (x, y, z) => [x * 1.12, y * 0.86 + 0.348, z * 1.32]), paint(c)); for (const x of [-0.17, 0.17]) k.add(warp(stroke([[0, 0], [0, 0.17], [0, 0.34]], 0.07), (u, v, w) => [u + x, v + 0.08, w + 0.63 - x * x - v * v * 0.55]), paint(INK, undefined, { id: 0.02 })); }); }

/** Seat 4.6 high; the crest has ears and a fish cut out of it, or slats and a heart. */
export function chair(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; back?: 'cat' | 'slats'; cushion?: Textile | 'none'; bounce?: number } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(PAINTS, s), back = o.back ?? vary(['cat', 'slats', 'cat'] as const, s, 1), cu = o.cushion ?? vary(['gingham', 'none', 'dots', 'stripes'] as const, s, 2), so = vary(HEELS, s, 3), cc = vary(CLOTHS, s, 4);
  put(k, `chair|${c}|${back}|${cu}|${so}|${cu === 'gingham' ? '' : cc}|${o.bounce}`, at, o, () => {
    k.add(soft(4.7, 0.5, 4.5, 0.2), paint(c, [0, 4.1, 0])); for (const x of [-1, 1]) for (const z of [-1, 1]) { k.add(bar([x * 1.92, 0.9, z * 1.8], [x * 1.6, 4.15, z * 1.5], 0.22, 0.31, 7, true), paint(c)); sock(k, [x * 1.98, 0, z * 1.88], [x * 1.88, 1.05, z * 1.785], 0.32, so); hit(k, 0.6, 4.1, 0.6, [x * 1.8, 0, z * 1.7]); }
    for (const x of [-1, 1]) k.add(bar([x * 1.82, 1.75, -1.7], [x * 1.82, 1.75, 1.7], 0.13, 0.13, 5, true), paint(c)); k.add(bar([-1.75, 2.5, 1.62], [1.75, 2.5, 1.62], 0.13, 0.13, 5, true), paint(c));
    for (const x of [-1, 1]) { k.add(bar([x * 1.8, 4.4, -1.95], [x * 2.02, 8.9, -2.9], 0.27, 0.2, 7, true), paint(c)); if (back === 'slats') k.ball(0.32, paint(c, [x * 2.03, 9.05, -2.93], { seg: 8 })); }
    if (back === 'cat') { k.extrude([[-2.45, 0.1], [0, -0.1], [2.45, 0.1], [2.62, 0.95], [2.42, 2.35], [1.52, 1.5], [0, 1.68], [-1.52, 1.5], [-2.42, 2.35], [-2.62, 0.95]], 0.36, paint(c, [0, 7.35, -2.57], { rot: [-12, 0, 0], holes: [grow(FISH, 0.78, 0.8, 0, 0.72)] })); for (const x of [-0.95, 0, 0.95]) k.add(bar([x, 4.5, -1.98], [x * 1.12, 7.45, -2.6], 0.13, 0.13, 6, true), paint(CREAM)); }
    else for (const [y, h] of [[5.4, 0.7], [6.7, 0.7], [7.95, 1.1]]) k.group({ at: [0, y, -1.95 - (y - 4.4) * 0.211], rot: [-12, 0, 0] }, () => { k.add(soft(3.9, h, 0.26, 0.1), paint(c)); if (h > 1) k.add(flat(grow(HEART, 0.34, 0.34, 0, 0.55)), paint(CREAM, [0, 0, 0.145])); if (h > 1) k.add(flat(grow(HEART, 0.34, 0.34, 0, 0.55)), paint(CREAM, [0, 0, -0.145], { rot: 180 })); });
    if (cu !== 'none') { k.add(pillow(4.3, 0.9, 4.1, 5, 0.05), cloth(cu, cc, [0, 4.5, 0.1])); for (const x of [-1, 1]) k.add(bar([x * 1.75, 4.9, -1.75], [x * 2.15, 4.5, -2.2], 0.1, 0.16, 4), paint(cu === 'gingham' ? RED : cc)); }
    hit(k, 4.6, cu === 'none' ? 0.5 : 0.8, 4.5, [0, 4.1, 0], o.bounce ? { type: 'bounce', power: o.bounce } : cu === 'none' ? ON_WOOD : ON_CLOTH); hit(k, 4.7, 4.9, 0.5, [0, 4.5, -2.0], ON_WOOD, [-12, 0, 0]);
  });
}

export function stool(k: TrackKit, at: V3, o: PropOpts & { h?: number; color?: Hex; seat?: Textile | 'wood'; bounce?: number } = {}): void {
  const s = seedOf(k, at, o), h = o.h ?? 5, c = o.color ?? vary(PAINTS, s), seat = o.seat ?? vary(['dots', 'wood', 'stripes', 'tufted'] as const, s, 1), so = vary(HEELS, s, 3), cc = vary(CLOTHS, s, 4), n = 4;
  put(k, `stool|${h}|${c}|${seat}|${so}|${cc}|${o.bounce}`, at, o, () => {
    const foot = 1.45 + h * 0.06; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, p = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; k.add(bar(p(lerp(foot, 1.05, 0.8 / (h - 0.5)), 0.8), p(1.05, h - 0.5), 0.2, 0.27, 7, true), paint(c)); sock(k, p(foot, 0), p(lerp(foot, 1.05, 1 / (h - 0.5)), 1), 0.28, so); hit(k, 0.5, h - 0.5, 0.5, p((foot + 1.05) / 2, 0)); }
    const y = h * 0.36, q = lerp(foot, 1.05, y / (h - 0.5)); k.torus(q, 0.13, paint(seat === 'wood' ? c : CREAM, [0, y, 0], { seg: 16, sides: 4 }));
    k.lathe([[0, 0], [1.5, 0], [1.72, 0.14], [1.72, 0.34], ...(seat === 'wood' ? [[1.5, 0.45], [0, 0.45]] : []) as P2[]], paint(c, [0, h - 0.6, 0], { sides: 18 }));
    if (seat === 'wood') { k.add(disc(1.3, 18), paint(OAK, [0, h - 0.138, 0], { rot: up })); decals(k, [[flat(grow(CATHEAD, 0.62)), WOOD], [stroke(arc(-0.2, 0.06, 0.12, 0.09, 200, 340), 0.055), CREAM], [stroke(arc(0.2, 0.06, 0.12, 0.09, 200, 340), 0.055), CREAM]], [0, h - 0.135, 0.02], { rot: up }); }
    else { k.add(stretch(sheet(18, 4, (u, v) => { const a = u * TAU, r = 1.72 * Math.cos(v * Math.PI * 0.5) ** 0.35; return [Math.sin(a) * r, 0.6 * Math.sin(v * Math.PI * 0.5) ** 0.6, Math.cos(a) * r]; }), 18, 4), cloth(seat, cc, [0, h - 0.18, 0])); k.lathe([[1.7, -0.09], [1.81, 0], [1.68, 0.09]], paint(CREAM, [0, h - 0.17, 0], { sides: 18 })); }
    hitRound(k, 1.75, seat === 'wood' ? 0.45 : 0.85, [0, h - 0.6, 0], o.bounce ? { type: 'bounce', power: o.bounce } : seat === 'wood' ? ON_WOOD : ON_CLOTH, 12);
  });
}

/** The top is flat, free and exactly `h` high: race over it, or through the legs. */
export function table(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; h?: number; color?: Hex; cloth?: Textile | 'runner' | 'none'; socks?: boolean } = {}): void {
  const s = seedOf(k, at, o), { w = 16, d = 9, h = 7.5, socks = true } = o, c = o.color ?? vary(['#8fc98f', '#f3e3c3', '#4fa9ab', '#f0c04f'], s), cl = o.cloth ?? 'none', so = socks ? vary(HEELS, s, 3) : undefined, cc = cl === 'none' || cl === 'gingham' ? undefined : vary(CLOTHS, s, 5);
  put(k, `table|${w}|${d}|${h}|${c}|${cl}|${so}|${cc}`, at, o, () => {
    const top = roundRect(w, d, 0.7); k.extrude(top, 0.6, planks(undefined, [0, h - 0.3, 0], { rot: up })); const ax = w / 2 - 1.05, az = d / 2 - 1.05;
    for (const q of [-1, 1]) { k.box(ax * 2, 1.05, 0.26, paint(c, [0, h - 1.6, q * az])); k.box(0.26, 1.05, az * 2, paint(c, [q * ax, h - 1.6, 0])); k.group({ at: [0, h - 1.52, 0], rot: q > 0 ? 0 : 180 }, () => { k.box(3.8, 0.84, 0.16, paint(CREAM, [0, 0, az + 0.13], { id: 0.4 })); k.extrude(grow(FISH, 0.6, 0.56), 0.22, metal(GOLD, [0, 0.42, az + 0.3])); }); } // a drawer with a fish for a handle
    for (const x of [-1, 1]) for (const z of [-1, 1]) { turned(k, [x * ax, 0, z * az], h - 0.6, 0.5, c, so); hit(k, 0.95, h - 0.6, 0.95, [x * ax, 0, z * az]); }
    if (cl === 'runner') { const rw = Math.min(3.4, d * 0.4), dr = 2.1, W = w + 0.16; k.add(sheet(6, 1, (u, v) => { const p = u * (W + 2 * dr), x = p < dr ? -W / 2 - 0.12 * (1 - p / dr) : p > dr + W ? W / 2 + 0.12 * ((p - dr - W) / dr) : p - dr - W / 2, y = p < dr ? h - dr + p : p > dr + W ? h - (p - dr - W) : h; return [x, y + 0.035, (0.5 - v) * rw]; }), cloth('fabric', cc)); }
    else if (cl !== 'none') { const big = roundRect(w + 0.12, d + 0.12, 0.76); k.add(flat(big), cloth(cl, cc, [0, h + 0.02, 0], { rot: up, id: 0.44 })); k.add(skirt(big, 1.7, Math.round((w + d) * 0.55), Math.round((w + d) * 0.55) * 4), cloth(cl, cc, [0, h + 0.02, 0], { id: 0.44 })); }
    hit(k, w, 0.6, d, [0, h - 0.6, 0], cl === 'none' || cl === 'runner' ? ON_WOOD : ON_CLOTH);
  });
}
export function roundTable(k: TrackKit, at: V3, o: PropOpts & { r?: number; h?: number; color?: Hex; cloth?: Textile | 'none' } = {}): void {
  const s = seedOf(k, at, o), { r = 5, h = 7.5 } = o, c = o.color ?? vary(['#e8694f', '#f3e3c3', '#4fa9ab'], s), cl = o.cloth ?? 'none', cc = vary(CLOTHS, s, 5);
  put(k, `roundtable|${r}|${h}|${c}|${cl}|${cc}`, at, o, () => {
    k.extrude(oval(r, r, 30), 0.55, planks(undefined, [0, h - 0.275, 0], { rot: up })); k.cyl(r * 0.82, 0.52, sheer(c, [0, h - 1.05, 0], { sides: 24, open: true }));
    k.lathe([[0.9, 0.9], [1.0, 1.3], [0.62, 1.7], [0.5, 2.2], [0.9, h * 0.49], [0.5, h * 0.7], [0.55, h * 0.76], [0.9, h * 0.8], [1.6, h - 0.75], [1.7, h - 0.55]], paint(c, undefined, { sides: 12 }));
    for (let i = 0; i < 4; i++) k.group({ rot: 45 + i * 90 }, () => { k.add(pipe([[0, 1.3, 0.5], [0, 1.75, 1.3], [0, 1.2, 2.3], [0, 0.45, 2.75]], (t) => 0.42 - 0.12 * t, { sides: 6, step: 0.8, caps: false }), paint(c)); pawFoot(k, [0, 0, 2.85], 1.05, 0, CREAM); });
    if (cl !== 'none') { const e = oval(r + 0.05, r + 0.05, 36); k.add(flat(e), cloth(cl, cc, [0, h + 0.02, 0], { rot: up, id: 0.44 })); k.add(skirt(e, 2, 12, 48), cloth(cl, cc, [0, h + 0.02, 0], { id: 0.44 })); }
    hitRound(k, r, 0.55, [0, h - 0.55, 0], cl === 'none' ? ON_WOOD : ON_CLOTH, 20); hitRound(k, 0.95, h - 0.5, [0, 0, 0], ON_WOOD, 8);
  });
}

type Seating = PropOpts & { w?: number; color?: Hex; cloth?: Textile; accent?: Hex; blanket?: boolean; bounce?: number };
/** Armchairs and sofas: paws, plump cushions, rolled arms, and the corner somebody has been sharpening claws on. */
function seating(k: TrackKit, n: number, w: number, D: { c: Hex; cl: Textile; ac: Hex; blanket: boolean; bounce?: number }): void {
  const { c, cl, ac } = D, inner = w - 3.4, cw = inner / n, solo = n === 1, hb = solo ? 6.8 : 5.6, soften = solo ? 1.16 : 1.07;
  for (const x of [-1, 1]) for (const z of [-1, 1]) pawFoot(k, [x * (w / 2 - 1.2), 0, z * 2.7 + 0.1], 1.25, z > 0 ? x * 14 : 180 - x * 14, WALNUT);
  k.add(plump(w - 1.1, 2.7, 7.1, { p: 9 }), cloth('fabric', c, [0, 0.95, 0]));
  k.add(warp(plump(w - 2.2, hb, 2.1, { p: 6, m: 6 }), (x, y, z) => [x, y * (1 + (soften - 1) * Math.cos((x / (w - 2.2)) * Math.PI)), z]), cloth('fabric', c, [0, 3.2, -2.35], { rot: [-9, 0, 0] })); // the back, higher in the middle
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * cw; k.add(plump(cw - 0.06, 1.5, 5.8, { p: 6, n: solo ? 12 : 10 }), cloth(cl === 'tufted' ? 'fabric' : cl, ac, [x, 3.15, 0.75])); k.add(plump(cw - 0.12, solo ? 4.7 : 4.1, 1.5, { n: solo ? 12 : 10 }), cloth(cl, ac, [x, 4.4, -1.55], { rot: [-13, 0, 0] })); }
  for (const x of [-1, 1]) {
    k.add(plump(1.9, 4.2, 6.9, { p: 8 }), cloth('fabric', c, [x * (w / 2 - 1.05), 1.5, 0.25])); k.lathe([[0.7, 0], [1.08, 0.16], [1.14, 0.7], [1.14, 6.6], [1.08, 7.15], [0.7, 7.3]], cloth('fabric', c, [x * (w / 2 - 1), 5.75, -3.35], { rot: [90, 0, 0], sides: 12 }));
    k.group({ at: [x * (w / 2 - 1), 5.75, 3.96] }, () => { k.add(disc(0.8, 14), paint(ac)); k.add(stroke(Array.from({ length: 12 }, (_, i): P2 => { const a = i * 0.78, r = 0.12 + i * 0.049; return [x * Math.cos(a) * r, Math.sin(a) * r]; }), 0.1), paint(c, [0, 0, 0.02])); k.add(disc(0.12, 6), paint(GOLD, [0, 0, 0.035])); });
    if (solo) k.add(warp(plump(1.5, 5.4, 3.2), (a, b, d) => [a, b, d * (0.62 + 0.38 * Math.sin((b / 5.4) * Math.PI * 0.8 + 0.5))]), cloth('fabric', c, [x * (w / 2 - 1.55), 5.2, -1.6], { rot: [-9, 0, 0] })); // wings
  }
  k.group({ at: [-(w / 2 - 1.05), 0, 3.73] }, () => { // the corner somebody sharpens claws on
    for (let i = 0; i < 4; i++) { const x = -0.54 + i * 0.32, y1 = 4.3 - (i % 2) * 0.4, y0 = 1.9 + ((i * 2) % 3) * 0.25, l: P2[] = [[x + 0.1, y1], [x + 0.02, lerp(y1, y0, 0.4)], [x + 0.05, lerp(y1, y0, 0.75)], [x - 0.04, y0]]; k.add(stroke(l, 0.24), paint(INK, undefined, { id: 0.2 })); k.add(stroke(l.map(([a, b2]): P2 => [a + 0.03, b2 - 0.04]), 0.11), paint(WHITE, [0, 0, 0.02], { id: 0.21 })); }
    for (const [x, y, r] of [[-0.4, 2.0, 0.2], [-0.14, 1.86, 0.25], [0.12, 2.02, 0.19]]) k.ball(r, paint(WHITE, [x, y, -0.02], { seg: 5, id: 0.22 }));
  });
  if (D.blanket) { // thrown over the arm, with a fringe
    const R = 1.24, bw = 3.3, path = (t: number): P2 => { const l = t * 8.4; return l < 2.3 ? [-R, l - 2.3] : l < 2.3 + Math.PI * R ? [-R * Math.cos((l - 2.3) / R), R * Math.sin((l - 2.3) / R)] : [R, -(l - 2.3 - Math.PI * R)]; };
    k.group({ at: [w / 2 - 1, 5.75, 0.9], rot: [0, 5, 0] }, () => { k.add(sheet(12, 2, (u, v) => { const [x, y] = path(u), z = (0.5 - v) * bw; return [x + Math.sign(x) * 0.05 * (1 + Math.sin(z * 3 + u * 9)), y + 0.05 * (1 + Math.sin(z * 2.2)), z]; }, 8.4, bw), cloth('knit', vary([MUSTARD, '#7cc0b4', ROSE], n + Math.round(w)))); for (const u of [0, 1]) { const [x, y] = path(u); k.add(threads(bw - 0.1, 0.55, 9), sheer(CREAM, [x * 1.05, y + 0.05, 0], { rot: 90 })); } });
  }
  hit(k, inner + 0.3, 4.55, 6.8, [0, 0, 0.35], D.bounce ? { type: 'bounce', power: D.bounce, foot: 'cloth' } : ON_CLOTH); for (const x of [-1, 1]) hit(k, 2.1, 6.85, 7.4, [x * (w / 2 - 1), 0, 0.3], ON_CLOTH); hit(k, w - 2.2, 2.9 + hb * 1.05, 2.8, [0, 0.3, -1.6], ON_CLOTH, [-8, 0, 0]);
}
export function armchair(k: TrackKit, at: V3, o: Seating = {}): void {
  const s = seedOf(k, at, o), w = o.w ?? 9.4, c = o.color ?? vary(['#d9573f', '#3f8f96', '#7d63b0', '#5d9a58'], s), cl = o.cloth ?? vary(['tufted', 'dots', 'stripes', 'fabric'] as const, s, 1), ac = o.accent ?? vary(['#ffd98f', '#ffc9b0', '#cfe6b0'], s, 2), blanket = o.blanket ?? s % 2 === 0;
  put(k, `armchair|${w}|${c}|${cl}|${ac}|${blanket}|${o.bounce}`, at, o, () => seating(k, 1, w, { c, cl, ac, blanket, bounce: o.bounce }));
}
export function sofa(k: TrackKit, at: V3, o: Seating & { cushions?: boolean } = {}): void {
  const s = seedOf(k, at, o), w = o.w ?? 20, c = o.color ?? vary(['#3f8f96', '#d9573f', '#6d7fc4', '#7f9f4a'], s), cl = o.cloth ?? vary(['fabric', 'tufted', 'dots'] as const, s, 1), ac = o.accent ?? vary(['#ffd98f', '#ffc9b0', '#f3e6c8'], s, 2), blanket = o.blanket ?? true, cu = o.cushions ?? true;
  put(k, `sofa|${w}|${c}|${cl}|${ac}|${blanket}|${cu}|${o.bounce}`, at, o, () => {
    seating(k, Math.max(2, Math.round((w - 3.4) / 5.6)), w, { c, cl, ac, blanket, bounce: o.bounce });
    if (cu) { k.add(pillow(3.3, 1.3, 3.3, 5), cloth('stripes', MUSTARD, [-(w / 2 - 3.5), 5.8, -0.35], { rot: [68, 14, 8] })); k.add(pillow(2.9, 1.2, 2.9, 5), cloth('dots', '#ff9d8a', [-(w / 2 - 5.9), 5.5, -0.1], { rot: [64, -10, -12] })); }
  });
}

/** Height of a pillow at (x, z). */
function pillowTop(w: number, h: number, d: number, pinch: number, x: number, z: number): number { let a = 0, b = 0; for (let i = 0; i < 4; i++) { a = Math.min(1, Math.max(-1, x / (w / 2) / (1 - pinch * (1 - b * b)))); b = Math.min(1, Math.max(-1, z / (d / 2) / (1 - pinch * (1 - a * a)))); } return h / 2 + (h / 2) * ((1 - a * a) * (1 - b * b)) ** 0.42; }
export function cushion(k: TrackKit, at: V3, o: PropOpts & { cloth?: Textile | 'cat'; color?: Hex; size?: number; bounce?: number } = {}): void {
  const s = seedOf(k, at, o), cl = o.cloth ?? vary(['dots', 'cat', 'stripes', 'gingham', 'knit'] as const, s), c = o.color ?? vary(CLOTHS, s, 1), z = o.size ?? 3.6, pom = vary([CREAM, BUTTER, '#ff9d8a'], s, 2);
  put(k, `cushion|${cl}|${c}|${z}|${pom}|${o.bounce}`, at, o, () => k.group({ scale: z / 3.6 }, () => {
    if (cl === 'cat') { // a face to sink into: it looks up at whoever comes from the front
      const H = 1.6, P = 0.1; k.add(pillow(3.6, H, 3.4, 7, P), cloth('fabric', c)); for (const [q, t, id] of face('sleep', { cheeks: '#ff9d8a', nose: INK })) k.add(warp(dice(warp(q, (x, y, d) => [x * 1.6, y * 1.6, d]), 0.4, true), (x, y, d) => [x, pillowTop(3.6, H, 3.4, P, x, 0.42 - y) + 0.03 + d, 0.42 - y]), paint(t, undefined, { id }));
      for (const q of [-1, 1]) k.group({ at: [q * 1.05, 0.7, -1.2], rot: [-10, q * 14, -q * 12], scale: 1.35 }, () => { k.extrude(EAR, 0.24, cloth('fabric', c)); k.add(flat(EAR_IN), paint(PINK, [0, 0, 0.135])); });
      k.add(pipe([[1.5, 0.45, -1.3], [2.1, 0.3, -1.25], [2.5, 0.22, -0.6], [2.4, 0.22, 0.2]], (t) => 0.24 - 0.06 * t, { sides: 6, step: 0.45 }), cloth('fabric', c));
    } else { k.add(pillow(3.6, 1.35, 3.6, 7, 0.12), cloth(cl, c)); for (const x of [-1, 1]) for (const d of [-1, 1]) k.ball(0.27, paint(pom, [x * 1.9, 0.66, d * 1.9], { seg: 7 })); } // pompoms
    hit(k, 3, 1.05, 3, [0, 0, 0], o.bounce ? { type: 'bounce', power: o.bounce, foot: 'cloth' } : ON_CLOTH);
  }));
}

/** Lies on the floor and does not get in the way. */
export function rug(k: TrackKit, at: V3, o: PropOpts & { w?: number; d?: number; round?: boolean; color?: Hex; style?: 'kilim' | 'stripes' | 'braid' } = {}): void {
  const { w = 16, d = 10, round = false } = o, st = o.style ?? (round ? 'braid' : 'kilim'), c = o.color ?? vary(CLOTHS, seedOf(k, at, o), 1);
  put(k, `rug|${w}|${d}|${round}|${st}|${c}`, at, o, () => {
    const edge = round ? oval(w / 2, w / 2, 32) : roundRect(w, d, 0.5);
    if (st === 'braid') { // rag rings around whoever owns the place
      const n = Math.max(3, Math.round(w / 1.9)), c2 = vary(CLOTHS, CLOTHS.indexOf(c) + 2), ring = (t: number): P2[] => (round ? oval((w / 2) * t, (w / 2) * t, 32) : grow(edge, t)); for (let i = 0; i < n; i++) k.add(flat(ring(1 - (i / n) * 0.62)), cloth('knit', [CREAM, c, c, CREAM, c2][i % 5], [0, 0.03 + i * 0.012, 0], { rot: up }));
      const z = Math.min(w, round ? w : d) * 0.13; decals(k, [[flat(grow(CATHEAD, 1.15)), c2 === CREAM ? RED : INK], ...face('sleep', { ink: BUTTER })], [0, 0.05 + n * 0.012, 0], { rot: up, scale: z });
    }
    else { k.add(flat(edge), st === 'kilim' ? woven(undefined, [0, 0.05, 0], { rot: up }) : cloth('stripes', c, [0, 0.05, 0], { rot: up })); k.add(flat(round ? oval(w / 2 + 0.25, w / 2 + 0.25, 32) : roundRect(w + 0.5, d + 0.5, 0.6)), paint(CREAM, [0, 0.03, 0], { rot: up })); }
    if (!round) for (const q of [-1, 1]) for (let i = 0, n = Math.round(d / 0.5); i <= n; i++) k.add(stroke([[0, 0], [0.45, 0.04 * Math.sin(i * 5)], [0.85, 0.12 * Math.sin(i * 3)]].map(([x, y]): P2 => [q * (w / 2 + 0.15 + x), y + (i / n - 0.5) * (d - 0.3)]), 0.18), paint(CREAM, [0, 0.03, 0], { rot: up, id: 0.5 }));
  });
}

// ----------------------------------------------------------------------------------------------------- books

const SPINES: Hex[] = ['#c94f3d', '#2f8086', '#e0a336', '#4a6fb3', '#7a4a86', '#5b8f4b', '#e78a5a', '#3d4a78', '#b8546f', '#efe0bd', '#8a5a3a'];
/** One upright book, spine toward +z, as few triangles as a book can have; `back` adds the side where the pages show. */
function spine(k: TrackKit, x: number, y: number, z: number, t: number, h: number, d: number, c: Hex, look: number, lean: number, back: boolean): void {
  k.group({ at: [x, y, z], rot: [0, 0, lean] }, () => {
    const s = G.shape(), p = G.shape(), e = t * 0.16; G.quad(s, [0, 0, 0], [t, 0, 0], [t, h, 0], [0, h, 0]); G.quad(s, [t, 0, 0], [t, 0, -d], [t, h, -d], [t, h, 0]); G.quad(s, [0, 0, -d], [0, 0, 0], [0, h, 0], [0, h, -d]); G.quad(p, [0, h, 0], [t, h, 0], [t, h, -d], [0, h, -d]);
    if (back) { G.quad(s, [t, 0, -d], [0, 0, -d], [0, h, -d], [t, h, -d]); G.quad(p, [t - e, 0.08, -d - 0.02], [e, 0.08, -d - 0.02], [e, h, -d - 0.02], [t - e, h, -d - 0.02]); } k.add(s, paint(c)); k.add(p, paint(c === '#efe0bd' ? OAK : '#fbeccb'));
    const g = c === '#efe0bd' ? RED : look % 3 ? '#ffe3a0' : CREAM, band = (a: number, b: number): void => { const q = G.shape(); G.quad(q, [0, a * h, 0.02], [t, a * h, 0.02], [t, b * h, 0.02], [0, b * h, 0.02]); k.add(q, paint(g, undefined, { id: 0.7 })); };
    if (look % 4 === 0) { band(0.1, 0.16); band(0.84, 0.9); } else if (look % 4 === 1) band(0.62, 0.86); else if (look % 4 === 2) { band(0.12, 0.3); band(0.8, 0.84); } else if (t > 0.45) k.add(flat(vary([HEART, FISH, CATHEAD], look).map(([a, b]): P2 => [t / 2 + a * t * 0.3, h * 0.7 + b * t * 0.3])), paint(g, [0, 0, 0.02], { id: 0.7 }));
  });
}
/** Books from x = -length / 2 to length / 2, spines at z = depth / 2. Against a wall nobody sees their `back`. */
export function booksShape(k: TrackKit, length: number, height: number, depth: number, seed: number, back = false): void {
  const r = new Rng(seed * 7919 + 13); let x = -length / 2, last = -1; const end = length / 2;
  while (x < end - 0.25) {
    let t = Math.min(r.range(0.3, 0.78) * Math.min(1.25, height / 3), end - x); if (end - x - t < 0.25) t = end - x; const h = height * r.range(0.74, 1), d = depth * r.range(0.78, 0.94); let ci = r.int(0, SPINES.length - 1); if (ci === last) ci = (ci + 1) % SPINES.length; last = ci;
    const lean = r.chance(0.12) && end - x > h * 0.34 + t ? r.range(9, 16) : 0, w = lean ? Math.sin((lean * Math.PI) / 180) * h + Math.cos((lean * Math.PI) / 180) * t : t;
    if (lean) spine(k, x, Math.sin((lean * Math.PI) / 180) * t, depth / 2 - r.range(0, 0.12), t, h, d, SPINES[ci], r.int(0, 11), -lean, back); else spine(k, x, 0, depth / 2 - r.range(0, 0.14), t, h, d, SPINES[ci], r.int(0, 11), 0, back); x += lean ? w + 0.02 : t + 0.015;
  }
}
/** Cheap: about fourteen triangles a book. Only a few arrangements exist (`seed` 0 to 5), so hundreds of rows cost next to nothing. */
export function bookRow(k: TrackKit, at: V3, o: PropOpts & { length?: number; height?: number; depth?: number } = {}): void {
  const { length = 8, height = 3, depth = 2.2 } = o, s = seedOf(k, at, o) % 6; put(k, `bookrow|${length}|${height}|${depth}|${s}`, at, o, () => { booksShape(k, length, height, depth, s, true); hit(k, length, height * 0.86, depth, [0, 0, 0], ON_PAPER); });
}

const EMBLEMS: P2[][] = [FISH, HEART, CATHEAD, STAR, [[-0.8, -0.6], [0.8, -0.6], [1, 0.55], [0.48, 0.02], [0, 0.85], [-0.48, 0.02], [-1, 0.55]]];
/** A book lying on its back, spine to the left (-x), centred. */
export function bookShape(k: TrackKit, w: number, h: number, t: number, c: Hex, look = 0): void {
  const g = c === '#efe0bd' ? RED : '#ffe3a0'; k.box(w - 0.12, t - 0.14, h - 0.16, paint('#fbeccb', [0, 0.07, 0])); for (const y of [0, t - 0.08]) k.box(w, 0.08, h, paint(c, [0.02, y, 0], { id: 0.35 })); k.cyl(t / 2, h, paint(c, [-w / 2 + 0.04, t / 2, -h / 2], { rot: [90, 0, 0], sides: 8, id: 0.35 }));
  for (const z of [-0.36, 0.3]) k.cyl(t / 2 + 0.015, h * 0.05, paint(g, [-w / 2 + 0.04, t / 2, z * h], { rot: [90, 180, 0], arc: 180, sides: 4, open: true })); k.add(flat(grow(EMBLEMS[look % EMBLEMS.length], w * 0.24)), paint(g, [0.06, t + 0.012, 0], { rot: up }));
  for (const x of [-w / 2 + 0.24, w / 2 - 0.12]) k.add(flat([[x - 0.02, -h / 2 + 0.14], [x + 0.03, -h / 2 + 0.14], [x + 0.03, h / 2 - 0.14], [x - 0.02, h / 2 - 0.14]]), paint(g, [0, t + 0.01, 0], { rot: up, id: 0.35 }));
}
/** `flat` on its back, `up` standing with the cover to the front, `open` for reading (a good ramp when scaled up), `tent` put down open. */
export function book(k: TrackKit, at: V3, o: PropOpts & { pose?: 'flat' | 'up' | 'open' | 'tent'; color?: Hex; w?: number; h?: number; t?: number } = {}): void {
  const s = seedOf(k, at, o), pose = o.pose ?? 'flat', c = o.color ?? vary(SPINES, s), { w = 2.2, h = 3, t = 0.6 } = o, look = Math.abs(s >> 2) % 5;
  put(k, `book|${pose}|${c}|${w}|${h}|${t}|${look}`, at, o, () => {
    if (pose === 'flat') { bookShape(k, w, h, t, c, look); hit(k, w + 0.2, t, h, [0, 0, 0], ON_PAPER); }
    if (pose === 'up') { k.group({ at: [0, h / 2, -t / 2], rot: [90, 0, 0] }, () => bookShape(k, w, h, t, c, look)); hit(k, w + 0.2, h, t, [0, 0, 0], ON_PAPER); }
    if (pose === 'tent') { for (const q of [-1, 1]) k.group({ at: [0, w * 0.95, 0], rot: [0, q > 0 ? 0 : 180, 0] }, () => k.group({ rot: [0, 0, -58] }, () => { k.box(w * 1.1, 0.08, h, paint(c, [w * 0.55, 0, 0], { id: 0.35 })); k.box(w, 0.16, h - 0.16, paint('#fbeccb', [w * 0.52, -0.17, 0])); if (q > 0) k.add(flat(grow(EMBLEMS[look], w * 0.24)), paint('#ffe3a0', [w * 0.6, 0.09, 0], { rot: [-90, 90, 0] })); })); k.prism(w * 1.22, w * 0.98, h, { mat: 'p-home-paint', only: 'collision', surf: ON_PAPER }); }
    if (pose === 'open') {
      const y = (x: number): number => t * (0.12 + 0.62 * Math.sin(Math.PI * Math.min(1, x / w) ** 0.55) ** 0.8), prof: P2[] = [[0, 0.06], [w, 0.06], ...[1, 0.86, 0.66, 0.46, 0.28, 0.14, 0.05].map((q): P2 => [q * w, y(q * w) + 0.05])];
      k.box(w * 2 + 0.24, 0.07, h + 0.16, paint(c)); for (const q of [-1, 1]) k.group({ scale: [q, 1, 1] }, () => k.extrude(prof, h, paint('#fbeccb')));
      const line = (q: number, z: number, a: number, b: number, c2: Hex): void => { k.add(sheet(5, 1, (u, v) => { const x = lerp(a, b, u) * w; return [q * (q > 0 ? x : lerp(b, a, u) * w), y(q > 0 ? x : lerp(b, a, u) * w) + 0.065, z + (0.5 - v) * 0.1]; }), paint(c2, undefined, { id: 0.61 })); };
      for (let i = 0; i < 8; i++) line(1, (i / 7 - 0.5) * h * 0.74, 0.16, i === 7 ? 0.5 : i % 3 === 1 ? 0.8 : 0.88, '#a58c86'); for (let i = 0; i < 3; i++) line(-1, (0.2 + i * 0.09) * h, 0.16, i === 2 ? 0.55 : 0.86, '#a58c86');
      k.add(flat(grow(EMBLEMS[look], w * 0.3)), paint(vary([RED, TEAL, MUSTARD], look), [-w * 0.52, y(w * 0.52) + 0.1, -h * 0.14], { rot: up })); const hill = [1, 0.8, 0.6, 0.34, 0.12].map((q): P2 => [q * w, y(q * w) + 0.05]); // from the side one runs up the pages
      k.extrude([[-w - 0.1, 0], [w + 0.1, 0], ...hill, ...hill.map(([a, b]): P2 => [-a, b]).reverse()], h, { mat: 'p-home-paint', only: 'collision', surf: ON_PAPER });
    }
  });
}
export function bookStack(k: TrackKit, at: V3, o: PropOpts & { n?: number } = {}): void {
  const s = seedOf(k, at, o) % 5, n = o.n ?? 4; put(k, `bookstack|${n}|${s}`, at, o, () => { const r = new Rng(s * 31 + n); let y = 0; for (let i = 0; i < n; i++) { const w = r.range(2, 2.7), h = w * r.range(1.25, 1.42), t = r.range(0.45, 0.85), turn = i ? r.range(-22, 22) : 0, dx = i ? r.range(-0.18, 0.18) : 0; k.group({ at: [dx, y, r.range(-0.12, 0.12)], rot: 90 + turn }, () => { bookShape(k, w, h, t, SPINES[(s * 3 + i * 4) % SPINES.length], i + s); hit(k, w, t, h, [0, 0, 0], ON_PAPER); }); y += t; } });
}

/** What stands between the books on a shelf. */
function trinket(k: TrackKit, at: V3, i: number, tall: number): void {
  const z = Math.min(1.15, tall / 3.2); k.group({ at, scale: z }, () => { const w = i % 6;
    if (w === 0) catFigure(k, vary([WHITE, INK, '#7fb9c9'], i, 1), { size: 2.3, mood: 'smug', n: 8 }); if (w === 1) { k.lathe([[0.5, 0], [0.85, 0.7], [0.7, 1.3], [0.34, 1.7], [0.44, 2], [0.36, 2]], gloss(TEAL, undefined, { sides: 10 })); k.lathe([[0.83, 0.6], [0.87, 0.75], [0.82, 0.92]], gloss(BUTTER, undefined, { sides: 10 })); }
    if (w === 2) { k.box(1.9, 0.9, 1.3, paint('#c98a5a')); k.box(2, 0.3, 1.4, paint(RED, [0, 0.9, 0])); k.ball(0.14, metal(GOLD, [0, 0.95, 0.72], { seg: 6 })); } if (w === 3) { potShape(k, 0.62, 0.95, CLAY, false, 10); for (let j = 0; j < 8; j++) k.add(leafShape(1.15, 0.26, 0.5 + (j % 3) * 0.3, 2), leaf(j % 2 ? LEAF : MOSS, [0, 0.85, 0], { rot: [-52 + (j % 3) * 18, j * 45, 0] })); }
    if (w === 4) { k.lathe([[0.62, 0], [0.6, 0.14], [0.12, 0.24], [0.1, 0.7]], metal(GOLD, undefined, { sides: 9 })); k.ball(0.78, paint(SKY, [0, 1.45, 0], { seg: 10 })); for (const [x, y, r] of [[-0.2, 1.6, 0.4], [0.35, 1.2, 0.3]]) k.add(wrap(flat(grow(CATHEAD, r)), 0.8), paint(LEAF, [0, y, 0], { rot: x * 90 })); }
    if (w === 5) for (const [t, x, y] of [[0.5, 0, 0], [0.42, 0.1, 0.5]]) k.group({ at: [x, y, 0], rot: 90 + x * 90 }, () => bookShape(k, 1.7, 2.1, t, vary(SPINES, Math.round(t * 100)), 2));
  });
}
type ShelfOpts = { w?: number; d?: number; color?: Hex; fill?: 'books' | 'mixed' | 'none' };
function fillShelf(k: TrackKit, w: number, d: number, room: number, y: number, seed: number, fill: 'books' | 'mixed' | 'none'): void {
  if (fill === 'none') return; const bh = Math.min(3.3, room * 0.86), gap = fill === 'books' ? (seed % 3 === 0 ? 2.2 : 0) : Math.min(w * 0.45, 4.4), L = w - gap - 0.1, side = seed % 2 ? 1 : -1; if (L > 1) k.group({ at: [side * (gap / 2), y, -d * 0.04] }, () => { booksShape(k, L, bh, d * 0.84, seed + 3); hit(k, L, bh * 0.86, d * 0.84, [0, 0, 0], ON_PAPER); });
  if (gap) trinket(k, [-side * (w / 2 - gap / 2), y, 0], seed + (gap > 3 ? 0 : 1), bh); if (gap > 3.6 && seed % 2) trinket(k, [-side * (w / 2 - gap / 2) + side * 1.3, y, d * 0.12], seed + 2, bh * 0.6);
}
/** Bookcase, back on z = -d / 2. Books are solid, the gaps between them are not: `mixed` leaves up to 4.4 free on every board, `none` all of it. `n` boards above the plinth, so choose h / n below 4 to make it climbable. */
export function shelf(k: TrackKit, at: V3, o: PropOpts & ShelfOpts & { h?: number; n?: number } = {}): void {
  const s = seedOf(k, at, o) % 4, { w = 12, h = 18, d = 3.4, fill = 'mixed' } = o, n = o.n ?? Math.max(1, Math.round((h - 1) / 4)), c = o.color ?? vary(['#4fa9ab', '#f3e3c3', '#e8694f', '#7fa9dc'], s);
  put(k, `shelf|${w}|${h}|${d}|${n}|${c}|${fill}|${s}`, at, o, () => {
    const T = 0.36, in0 = w - 2 * T, step = (h - 1.5) / n; k.box(in0, h - 0.8, 0.14, paint(c, [0, 0.8, -d / 2 + 0.07])); k.box(w + 0.3, 0.8, d + 0.15, paint(c));
    for (const q of [-1, 1]) { k.box(T, h - 1.1, d, paint(c, [q * (w / 2 - T / 2), 0.8, 0])); hit(k, T, h - 0.8, d, [q * (w / 2 - T / 2), 0.8, 0]); }
    for (let i = 0; i < n; i++) { const y = 0.8 + i * step; if (i) { k.box(in0, T, d - 0.1, paint(OAK, [0, y - T + 0.02, 0.05])); hit(k, in0, T, d, [0, y - T, 0]); } k.group({ at: [0, 0, 0.1] }, () => fillShelf(k, in0, d, step - T, y + 0.02, s * 7 + i * 5 + n, fill)); }
    k.box(w + 0.5, 0.35, d + 0.35, paint(c, [0, h - 0.7, 0.05])); k.box(w + 0.9, 0.35, d + 0.6, paint(c, [0, h - 0.35, 0.1])); k.group({ at: [0, h - 0.02, d / 2 - 0.15] }, () => { k.extrude([[-1.7, 0], [1.7, 0], [1.3, 0.36], [0.98, 1.35], [0.5, 0.82], [-0.5, 0.82], [-0.98, 1.35], [-1.3, 0.36]], 0.3, paint(c)); k.add(flat(grow(FISH, 0.42, 0.42, 0, 0.4)), paint(BUTTER, [0, 0, 0.165])); });
    hit(k, w + 0.3, 0.8, d + 0.15, [0, 0, 0]); hit(k, w + 0.9, 0.7, d + 0.6, [0, h - 0.7, 0.1]); hit(k, w, h, 0.2, [0, 0, -d / 2 + 0.1]);
  });
}
/** `at` is on the wall: the middle of the back edge, at the height of the board's top. */
export function wallShelf(k: TrackKit, at: V3, o: PropOpts & ShelfOpts = {}): void {
  const s = seedOf(k, at, o) % 6, { w = 9, d = 2.6, fill = 'none' } = o, c = o.color ?? vary(PAINTS, s);
  put(k, `wallshelf|${w}|${d}|${c}|${fill}|${fill === 'none' ? 0 : s}`, at, o, () => k.group({ at: [0, 0, d / 2] }, () => {
    k.extrude(roundRect(w, d, 0.4), 0.38, planks(undefined, [0, -0.19, 0], { rot: up })); for (const q of [-1, 1]) k.group({ at: [q * (w / 2 - 1.3), -0.38, -d / 2], rot: -90 }, () => k.extrude([[0, 0], [d * 0.82, 0], [d * 0.8, -0.3], [d * 0.5, -0.42], [0.62, -1], [0.44, -1.75], [0, -2.1]], 0.36, paint(c, undefined, { holes: [oval(0.24, 0.24, 8).map(([x, y]): P2 => [x + 0.52, y - 0.55])] })));
    fillShelf(k, w - 0.8, d, 3.6, 0.01, s, fill); hit(k, w, 0.38, d, [0, -0.38, 0]);
  }));
}

// -------------------------------------------------------------------------------------- cupboards and kitchen

/** Round knob on a short neck, facing +z. */
const knob = (r: number): Shape => warp(G.lathe([[r * 0.4, 0], [r * 0.4, r * 0.8], [r, r * 1.5], [r * 0.7, r * 2.3], [0, r * 2.5]], { sides: 8 }), (x, y, z) => [x, -z, y]);
/** A door or drawer front with a raised panel and a knob, centred on x, standing at y, facing +z. */
function front(k: TrackKit, x: number, y: number, z: number, w: number, h: number, c: Hex, o: { knob?: 'l' | 'r' | 'mid' | 'cup' | 'none'; panel?: Hex; motif?: P2[] } = {}): void {
  k.group({ at: [x, y, z] }, () => {
    k.box(w, h, 0.24, paint(c, [0, 0, 0.12])); const m0 = Math.min(0.5, h * 0.24, w * 0.16); if (h > 1.2) { const p = roundRect(w - m0 * 2, h - m0 * 2, 0.12, 1); k.add(flat(p), paint(o.panel ?? c, [0, h / 2, 0.255])); }
    if (o.motif) k.add(flat(grow(o.motif, 0.55)), paint(o.panel ? c : CREAM, [0, h * 0.62, 0.27])); const kn = o.knob ?? 'mid', kx = kn === 'l' ? -w / 2 + 0.42 : kn === 'r' ? w / 2 - 0.42 : 0, ky = kn === 'mid' || kn === 'cup' ? h / 2 : h * 0.7;
    if (kn === 'cup') k.add(warp(G.sphere(0.36, { seg: 10, part: 0.5 }), (a, b, d) => [a * 1.5, b * 0.8, d]), metal(GOLD, [0, ky - 0.05, 0.25])); else if (kn !== 'none') k.add(knob(0.2), metal(GOLD, [kx, ky, 0.24]));
  });
}
export type CabinetKind = 'doors' | 'drawers' | 'sink' | 'oven' | 'wall';
/** One stretch of fitted kitchen; put several side by side. Worktop exactly `h` high. */
export function cabinet(k: TrackKit, at: V3, o: PropOpts & { kind?: CabinetKind; w?: number; h?: number; d?: number; color?: Hex } = {}): void {
  const kind = o.kind ?? 'doors', hung = kind === 'wall', { w = 8, h = hung ? 7 : 9, d = hung ? 3.4 : 6 } = o, c = o.color ?? '#7fc0b4', id = 0.27, n = Math.max(1, Math.round(w / 4.2)), dw = (w - 0.3) / n, panel = CREAM;
  put(k, `cabinet|${kind}|${w}|${h}|${d}|${c}`, at, o, () => {
    if (hung) { k.group({ at: [0, 0, d / 2] }, () => { k.box(w, h, d - 0.3, paint(c, [0, 0, -0.15], { id })); k.box(w + 0.4, 0.4, d + 0.35, paint(CREAM, [0, h, 0.05])); for (let i = 0; i < n; i++) front(k, (i - (n - 1) / 2) * dw, 0.2, d / 2 - 0.3, dw - 0.2, h - 0.4, c, { knob: i % 2 ? 'l' : 'r', panel, motif: i % 2 ? undefined : FISH }); hit(k, w + 0.3, h + 0.4, d + 0.2); }); return; }
    const z = d / 2 - 0.3, top = h - 0.6; k.box(w, 0.8, d - 1.1, paint(INK, [0, 0, -0.35])); const sink = kind === 'sink', bw = Math.min(5.6, w - 1.8), bz0 = -d / 2 + 1.5, bz1 = d / 2 - 0.9;
    if (sink) { for (const q of [-1, 1]) k.box(0.3, top - 0.8, d - 0.3, paint(c, [q * (w / 2 - 0.15), 0.8, -0.15], { id })); k.box(w, top - 0.8, 0.3, paint(c, [0, 0.8, -d / 2 + 0.15], { id })); k.box(w, 0.7, 0.3, paint(c, [0, top - 0.7, z - 0.15], { id })); } else k.box(w, top - 0.8, d - 0.3, paint(c, [0, 0.8, -0.15], { id }));
    if (!sink) { k.box(w + 0.04, 0.6, d + 0.3, planks(undefined, [0, top, 0.1])); hit(k, w, h, d); }
    if (kind === 'doors') for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * dw; front(k, x, top - 1.75, z, dw - 0.24, 1.55, c, { knob: 'cup', panel }); front(k, x, 1, z, dw - 0.24, top - 2.95, c, { knob: i % 2 ? 'l' : 'r', panel, motif: i === 0 ? HEART : undefined }); }
    if (kind === 'drawers') for (let i = 0; i < 3; i++) { const u = (top - 1.1) / 3.4, y = [1, 1 + u * 1.3, 1 + u * 2.55][i], dh = [1.3, 1.25, 0.85][i] * u - 0.2; front(k, 0, y, z, w - 0.4, dh, c, { knob: 'cup', panel }); }
    if (sink) { // a stone sink with a curtain under it
      const mid = (bz0 + bz1) / 2, bd = bz1 - bz0, slab = (sw: number, sd: number, x: number, sz: number): void => { k.box(sw, 0.6, sd, planks(undefined, [x, top, sz], { uvAt: [x, sz], id: 0.63 })); hit(k, sw, h, sd, [x, 0, sz]); };
      slab((w - bw) / 2, d + 0.3, -(w + bw) / 4, 0.1); slab((w - bw) / 2, d + 0.3, (w + bw) / 4, 0.1); slab(bw, bz0 + d / 2 + 0.05, 0, (bz0 - d / 2 - 0.05) / 2); slab(bw, d / 2 + 0.25 - bz1, 0, (d / 2 + 0.25 + bz1) / 2); hit(k, bw, h - 1.9, bd, [0, 0, mid], ON_TILE);
      const rim = roundRect(bw + 0.3, bd + 0.3, 0.5), bowl0 = roundRect(bw - 0.2, bd - 0.2, 0.45); k.extrude(rim, 0.14, gloss(WHITE, [0, h + 0.05, mid], { rot: up, holes: [bowl0] })); const L = bowl0.length; k.add(sheet(L, 3, (u, v) => { const p = bowl0[Math.round(u * L) % L], q = 1 - 0.14 * (1 - v) ** 2; return [p[0] * q, h + 0.08 - 1.95 * (1 - v), mid - p[1] * q]; }), sheer('#eef4f2')); k.add(flat(grow(bowl0, 0.88)), gloss('#e3eeee', [0, h - 1.86, mid], { rot: up })); k.cyl(0.3, 0.05, metal(STEEL, [0, h - 1.86, mid], { sides: 10 }));
      k.add(pipe([[0, h, bz0 - 0.75], [0, h + 2.4, bz0 - 0.75], [0, h + 3.1, bz0 - 0.1], [0, h + 2.7, bz0 + 0.75], [0, h + 2.2, bz0 + 0.8]], 0.17, { sides: 7, step: 0.5 }), metal('#e9f0f7')); for (const q of [-1, 1]) { k.cyl(0.2, 0.55, metal('#e9f0f7', [q * 0.95, h, bz0 - 0.75], { sides: 8 })); for (const a of [20, 110]) k.box(0.9, 0.16, 0.2, gloss(q > 0 ? '#5aa9d6' : RED, [q * 0.95, h + 0.55, bz0 - 0.75], { rot: a, id: 0.4 })); } k.lathe([[0, 0], [0.09, 0.06], [0, 0.26]], gloss('#8fd0ea', [0, h + 1.7, bz0 + 0.8], { sides: 7 }));
      for (const q of [-1, 1]) k.add(sheet(18, 1, (u, v) => { const x = q * lerp(0.03, w / 2 - 0.35, u); return [q > 0 ? x : q * lerp(w / 2 - 0.35, 0.03, u), lerp(0.7, top - 0.65, v), z - 0.12 + (0.12 + 0.1 * (1 - v)) * Math.sin(u * 28)]; }, w / 2, top - 1.4), cloth('gingham')); k.add(bar([-w / 2 + 0.2, top - 0.72, z + 0.08], [w / 2 - 0.2, top - 0.72, z + 0.08], 0.07), metal(GOLD));
    }
    if (kind === 'oven') {
      k.box(w - 0.5, 1.15, 0.26, metal(STEEL, [0, top - 1.35, z + 0.13])); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * (w * 0.19); k.cyl(0.34, 0.26, gloss(RED, [x, top - 0.78, z + 0.26], { rot: [90, 0, 0], sides: 10 })); k.add(flat([[-0.045, 0], [0.045, 0], [0.045, 0.3], [-0.045, 0.3]]), paint(WHITE, [x, top - 0.78, z + 0.535], { rot: [0, 0, [0, -60, 25, 0][i]] })); }
      k.box(w - 0.5, top - 2.7, 0.3, metal('#e8eef4', [0, 1, z + 0.15])); const ww = w - 1.7, wh = top - 5, y = 1.75; k.add(flat(roundRect(ww, wh, 0.35)), lamp('#ffb35c', [0, y + wh / 2, z + 0.32])); decals(k, [[flat(roundRect(ww * 0.92, 0.09, 0.03, 1)), COCOA], [moved(flat([[-1.1, 0], [1.1, 0], [1.25, 0.42], [-1.25, 0.42]]), 0, 0.05), '#c96a3a'], [flat(arc(0, 0.46, 1.3, 0.62, 0, 180, 9)), '#f0b05c'], [moved(flat(grow(FISH, 0.36)), 0, 0.76), '#b4632a']], [0, y + wh * 0.22, z + 0.33]);
      k.add(bar([-ww / 2 - 0.2, top - 2.45, z + 0.72], [ww / 2 + 0.2, top - 2.45, z + 0.72], 0.12), metal(STEEL)); for (const q of [-1, 1]) k.box(0.2, 0.2, 0.45, metal(STEEL, [(q * ww) / 2, top - 2.55, z + 0.48])); const tw = 1.7; k.add(sheet(6, 8, (u, v) => { const x = ww / 2 - 0.5 - tw + u * tw, a = v * 3.6, y1 = a < 1.6 ? top - 4.05 + a : a < 2 ? top - 2.32 : top - 2.45 - (a - 2); return [x, y1, z + (a < 1.6 ? 0.88 : a < 2 ? 0.88 - (a - 1.6) * 0.75 : 0.56) + 0.03 * Math.sin(u * 9)]; }, tw, 3.6), cloth('stripes', '#ff9d8a'));
      for (const x of [-w / 4 + 0.15, w / 4 - 0.15]) for (const q of [-1.3, 1.1]) { k.add(disc(1, 16), metal('#5b6280', [x, h + 0.03, q], { rot: up })); k.cyl(0.42, 0.14, paint(INK, [x, h, q], { sides: 9 })); for (const a of [0, 90]) k.box(1.7, 0.07, 0.12, paint(INK, [x, h + 0.12, q], { rot: a + 45, id: 0.15 })); }
    }
  });
}

/** Chest of drawers. One drawer never closes. `stairs` pulls them all out, the lowest the furthest: a way up. */
export function chest(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; rows?: number; color?: Hex; stairs?: boolean } = {}): void {
  const s = seedOf(k, at, o), { w = 9, h = 9.5, d = 4.6, rows = 4, stairs = false } = o, c = o.color ?? vary(['#e8a13a', '#4fa9ab', '#e07f9b', '#8fc98f'], s), open = s % 2;
  put(k, `chest|${w}|${h}|${d}|${rows}|${c}|${stairs}|${open}`, at, o, () => {
    const y0 = 0.9, y1 = h - 0.5, rh = (y1 - y0 - 0.2) / rows, z = d / 2 - 0.15; for (const x of [-1, 1]) for (const q of [-1, 1]) pawFoot(k, [x * (w / 2 - 0.65), 0, q * (d / 2 - 0.75)], 1.2, q > 0 ? 0 : 180, CREAM);
    k.box(w, y1 - y0, d - 0.3, paint(c, [0, y0, -0.15])); k.box(w + 0.5, 0.5, d + 0.4, planks(undefined, [0, y1, 0.05])); hit(k, w, h, d);
    k.group({ at: [0, y0, -d / 2], rot: 180 }, () => { // the back is only plywood, but somebody has moved in
      k.add(flat([[-w / 2 + 0.4, 0.3], [w / 2 - 0.4, 0.3], [w / 2 - 0.4, y1 - y0 - 0.3], [-w / 2 + 0.4, y1 - y0 - 0.3]]), paint('#e9bd7a', [0, 0, 0.02])); const arch = (r: number): P2[] => [[-r, 0], [r, 0], ...arc(0, 0.95, r, r, 0, 180, 8)];
      decals(k, [[flat(arch(1.02)), CREAM], [flat(arch(0.76)), '#4b2f42'], ...[-0.27, 0.27].flatMap((x): Decal[] => [[moved(flat(oval(0.2, 0.25, 9)), x, 0.8), WHITE], [moved(flat(oval(0.09, 0.12, 6)), x + 0.05, 0.82), INK]])], [w * 0.2, 0.3, 0.02]);
    });
    for (let i = 0; i < rows; i++) {
      const y = y0 + 0.15 + i * rh, out = stairs ? (rows - i) * 1.25 : i === rows - 2 + open ? 1.7 : i === 0 ? 0.35 : 0, fh = rh - 0.18, fw = w - 0.5; if (out) { k.box(fw - 0.3, fh - 0.25, out, paint(OAK, [0, y, z + out / 2])); const cc = vary(CLOTHS, i, 9); k.add(plump(fw - 0.7, 0.7, Math.max(0.7, out - 0.2), { p: 3.5, n: 8, m: 6 }), cloth('fabric', cc, [0, y + fh - 0.55, z + out / 2])); hit(k, fw, fh, out + 0.24, [0, y, z + out / 2 + 0.12]); }
      k.group({ at: [0, y, z + out] }, () => { k.box(fw, fh, 0.24, paint(i % 2 ? CREAM : c, [0, 0, 0.12])); for (const x of [-1, 1]) k.add(knob(0.23), metal(GOLD, [x * fw * 0.27, fh / 2, 0.24])); k.add(flat(grow(HEART, 0.26)), paint(i % 2 ? c : CREAM, [0, fh / 2, 0.255])); });
      if (out && !stairs && i > 0) { // a sock hangs out, and somebody lives in there
        const p: P2[] = [[-0.34, 0.1], [-0.34, -1.35], [-0.2, -1.62], [0.62, -1.62], [0.78, -1.4], [0.7, -1.12], [0.34, -0.98], [0.34, 0.1]]; k.extrude(p, 0.14, paint(RED, [-fw * 0.36, y + fh + 0.02, z + out + 0.33])); k.extrude([[-0.38, 0.12], [-0.38, -0.3], [0.38, -0.3], [0.38, 0.12]], 0.2, paint(CREAM, [-fw * 0.36, y + fh + 0.02, z + out + 0.33]));
        k.group({ at: [fw * 0.2, y + fh - 0.3, z + out * 0.62] }, () => { k.add(warp(G.sphere(0.85, { seg: 11 }), (a, b, q) => [a, b * 0.8, q * 0.8]), paint('#9a9ac0', [0, 0.2, 0], { id: 0.3 })); ears(k, [0, 0.62, 0], 0.5, 0.66, '#9a9ac0', { id: 0.3 }); decals(k, face('calm', {}), [0, 0.28, 0], { R: 0.84, scale: 0.78 }); });
      }
    }
  });
}

/** Round-shouldered, with a shopping list. `open` swings the big door aside: light, shelves and supper. */
export function fridge(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; open?: boolean; light?: boolean } = {}): void {
  const c = o.color ?? vary(['#9fd8c4', '#e8694f', '#f6e3b0'], seedOf(k, at, o)), op = !!o.open, w = 7.6, h = 17, d = 6.4, ys = 11.4;
  put(k, `fridge|${c}|${op}`, at, o, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.4, 0.7, paint(INK, [x * 3, 0, z * 2.3], { sides: 8 })); const door = (dh: number, y: number, hy: number): void => { k.add(soft(w, dh, 1.1, 0.42, op ? 1 : 2), gloss(c, [0, y, 0.55])); k.add(pipe([[-w / 2 + 0.8, y + hy - 1.1, 1.05], [-w / 2 + 0.8, y + hy - 0.9, 1.6], [-w / 2 + 0.8, y + hy + 0.9, 1.6], [-w / 2 + 0.8, y + hy + 1.1, 1.05]], 0.15, { sides: 5, step: 0.5, caps: false }), metal('#eef3f8')); };
    if (!op) k.add(soft(w, h - 0.6, d - 0.9, 0.7), gloss(c, [0, 0.6, -0.5]));
    else { for (const q of [-1, 1]) k.box(0.6, h - 1, d - 1, gloss(c, [q * (w / 2 - 0.3), 0.75, -0.5])); k.add(soft(w, 0.7, d - 0.9, 0.25), gloss(c, [0, 0.6, -0.5])); k.box(w - 0.8, h - ys - 0.2, d - 1.3, gloss(c, [0, ys - 0.2, -0.5])); k.add(soft(w, 0.8, d - 0.9, 0.3), gloss(c, [0, h - 0.8, -0.5])); k.box(w - 0.6, h - 1.2, 0.2, gloss(c, [0, 0.9, -d / 2 + 0.02])); k.box(w - 1, ys - 1, 0.2, lamp('#fff3cf', [0, 1.1, -d / 2 + 0.25])); for (const q of [-1, 1]) k.box(0.1, ys - 1.4, d - 1.6, lamp('#ffeebc', [q * (w / 2 - 0.65), 1.2, -0.5]));
      for (const y of [4.4, 7.8]) k.box(w - 1.3, 0.14, d - 1.6, gloss('#bfe3ee', [0, y, -0.5])); eggShape(k, [2.1, 1.32, 0.4]); k.group({ at: [-1.7, 1.3, -0.3] }, () => bottleShape(k, 'milk', WHITE, 9)); k.group({ at: [-0.3, 1.3, -0.6] }, () => bottleShape(k, 'soda', '#ef7f35', 9)); k.extrude(grow(FISH, 2, 1.7), 0.8, gloss('#6fb6cf', [0.1, 5.35, -0.4])); k.add(disc(0.16, 7), paint(INK, [1.35, 5.6, 0.03])); k.group({ at: [-1.7, 7.95, -0.4] }, () => jamShape(k, '#d8344f', 9)); k.group({ at: [1.2, 7.95, -0.3], scale: 0.8, rot: 20 }, () => { k.extrude([[0, 0], ...arc(0, 0, 2.3, 2.3, 62, 118, 5)], 1, paint('#ffc93c', [0, 0.5, 1.1], { rot: up })); }); }
    k.add(stroke(Array.from({ length: 16 }, (_, i): P2 => [((i + 1) >> 1) % 2 ? 2.7 : -2.7, 15 - (i >> 1) * 1.25]), 0.2), paint(INK, [0, 0, -d / 2 - 0.09], { rot: 180, id: 0.5 })); k.box(4.6, 2.4, 0.5, paint(NAVY, [0, 1.6, -d / 2 - 0.1])); // the part of a fridge that hums
    k.group({ at: [0, 0, d / 2 - 0.95] }, () => { door(h - ys - 0.3, ys + 0.1, 2.2); k.add(flat(roundRect(2.4, 0.62, 0.3)), metal('#eef3f8', [1.6, h - 1.4, 1.12])); });
    const bits = (): void => { k.extrude(grow(HEART, 0.42), 0.14, gloss(RED, [2.7, 9.9, 1.16])); k.extrude(grow(FISH, 0.52), 0.14, gloss(BUTTER, [-0.7, 10, 1.16], { rot: [0, 0, 12] })); k.group({ at: [1.35, 5.2, 1.13], rot: [0, 0, 4] }, () => { k.add(flat(roundRect(2.9, 3.4, 0.05, 1)), paint(WHITE)); decals(k, [[flat(grow(CATHEAD, 0.72)), '#f39a4a'], ...face('grin').map(([a, b, i]): Decal => [warp(a, (x, y, z) => [x * 0.86, y * 0.86, z]), b, i]), [stroke([[-1.1, -1.15], [-0.3, -1.05], [0.4, -1.2], [1.15, -1.08]], 0.14), LEAF], [moved(flat(oval(0.28, 0.28, 9)), 1, 1.2), MUSTARD]], [0, 0.05, 0]); k.extrude(grow(STAR, 0.26), 0.14, gloss(TEAL, [0, 1.6, 0.06])); }); };
    if (!op) k.group({ at: [0, 0, d / 2 - 0.95] }, () => { door(ys - 0.7, 0.7, 6.4); bits(); }); else k.group({ at: [w / 2, 0, d / 2 - 0.95], rot: 118 }, () => k.group({ at: [-w / 2, 0, 0] }, () => { door(ys - 0.7, 0.7, 6.4); bits(); k.box(w - 1, ys - 1.8, 0.12, paint(WHITE, [0, 1.2, -0.05])); }));
    if (!op) hit(k, w, h, d, [0, 0, 0], ON_METAL); else { hit(k, w, 1.3, d - 0.9, [0, 0, -0.5], ON_METAL); hit(k, w, h, 0.6, [0, 0, -d / 2 + 0.3], ON_METAL); for (const q of [-1, 1]) hit(k, 0.7, h, d - 0.9, [q * (w / 2 - 0.35), 0, -0.5], ON_METAL); hit(k, w, h - ys, d, [0, ys, 0], ON_METAL); for (const y of [4.4, 7.8]) hit(k, w - 1.3, 0.14, d - 1.6, [0, y, -0.5], ON_TILE); k.group({ at: [w / 2, 0, d / 2 - 0.95], rot: 118 }, () => hit(k, w, ys - 0.7, 1.1, [-w / 2, 0.7, 0.55], ON_METAL)); }
  });
  if (!op) label(k, at, o, { at: [-1.7, 5.6, d / 2 + 0.2], rot: [0, 0, -5], size: [1.9, 2.5], text: 'fish\nfish\nmilk\nfish', font: 'hand', fg: NAVY, bg: BUTTER }); else if (o.light ?? true) beside(k, at, o, (z) => { k.light([0, 6, 2], '#ffe9b0', { intensity: 1.6, radius: 20 * z }); });
}

/** Cats like it here: `cat` puts a sleeping one on top. */
export function radiator(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; color?: Hex; cat?: boolean } = {}): void {
  const s = seedOf(k, at, o), { w = 8, h = 6 } = o, c = o.color ?? vary(['#9fd8c4', '#f2a58c', '#f6d98a'], s), n = Math.round(w / 0.98), D = 1.35, sx = w / 2 + 0.72;
  put(k, `radiator|${w}|${h}|${c}`, at, o, () => { // on paws, with somebody's scarf drying on it
    for (let i = 0; i < n; i++) k.extrude(roundRect(D, h - 0.8, 0.5, 2), (w / n) * 0.8, gloss(c, [(i - (n - 1) / 2) * (w / n), 0.8 + (h - 0.8) / 2, 0], { rot: 90 })); for (const y of [1.5, h - 0.85]) k.add(bar([-w / 2 + 0.2, y, 0], [w / 2 - 0.2, y, 0], 0.3), gloss(c)); for (const x of [-1, 1]) for (const z of [0, 180]) pawFoot(k, [x * (w / 2 - w / n / 2), 0, z ? -0.42 : 0.42], 0.85, z, CREAM);
    k.add(pipe([[w / 2 - 0.3, 1.5, 0], [sx - 0.15, 1.5, 0], [sx, 1.35, 0], [sx, 0, 0]], 0.17, { sides: 7, step: 0.26, caps: false }), metal('#d9925a')); k.cyl(0.3, 0.22, metal(GOLD, [w / 2 + 0.24, 1.5, 0], { rot: [0, 0, -90], sides: 8 })); k.cyl(0.13, 0.5, metal('#d9925a', [sx, 1.5, 0], { sides: 6 })); k.cyl(0.42, 0.24, gloss(RED, [sx, 1.9, 0], { sides: 10 }));
    const over = (t: number): P2 => { const l = t * 6.2 - 3.1, a = Math.max(-1, Math.min(1, l / 1.1)) * 1.571, down = Math.max(0, Math.abs(l) - 1.1); return [Math.sin(a) * (D / 2 + 0.07), h - 0.48 + Math.cos(a) * 0.55 - down]; }, x0 = -w / 2 + 1.75;
    for (let i = 0; i < 10; i++) k.add(sheet(1, 1, (u, v) => { const [z, y] = over((i + 1 - v) / 10); return [x0 + (u - 0.5) * 1.5, y, z]; }), sheer(i % 2 ? CREAM : RED, undefined, { id: i % 2 ? 0.2 : 0.4 })); for (const t of [0, 1]) { const [z, y] = over(t); k.add(threads(1.5, 0.45, 5), sheer(RED, [x0, y + 0.02, z])); }
    hit(k, w, h - 0.7, D, [0, 0.7, 0], ON_METAL);
  });
  if (o.cat) sleeper(k, at, o, [w > 6 ? 0.8 : 0, h, 0], 90);
}

/** Clay or china pot with earth in it; `sleepy` gives it a face. */
export function potShape(k: TrackKit, r: number, h: number, c: Hex, sleepy = false, n = 14): void {
  k.lathe([[0, 0], [r * 0.7, 0], [r * 0.93, h * 0.76]], gloss(c, undefined, { sides: n })); k.lathe([[r * 0.93, h * 0.74], [r * 1.08, h * 0.76], [r * 1.1, h], [r * 0.93, h], ...(n < 12 ? [] : [[r * 0.9, h * 0.84]]) as P2[]], gloss(c, undefined, { sides: n })); k.add(disc(r * 0.94, n), paint('#7a4d38', [0, h * (n < 12 ? 0.985 : 0.9), 0], { rot: up }));
  if (sleepy) decals(k, face('sleep', { cheeks: n < 12 ? undefined : '#ff9d8a', whiskers: false }), [0, h * 0.4, 0], { on: [[[r * 0.7, 0], [r * 0.93, h * 0.76]], n], scale: Math.min(r * 0.8, h * 0.6), lift: 0.018 });
}

// ---------------------------------------------------------------------------------------- lamps and candles

/** Something that moves on its own: `turn` sets the rotation over time, seen from the prop. Stands still when the prop is part of a mover or of another prop. */
function moving(k: TrackKit, name: string, o: { at: V3; turn: (t: number, q: Quaternion, p: Vector3) => void; build: () => void }): void {
  if (k['sink'] !== k['world']) { k.group({ at: o.at }, () => k.deco(o.build)); return; }
  const p = k.toWorld(o.at), x = k.toWorld([o.at[0] + 1, o.at[1], o.at[2]]), y = k.toWorld([o.at[0], o.at[1] + 1, o.at[2]]), X = new Vector3(x[0] - p[0], x[1] - p[1], x[2] - p[2]), Y = new Vector3(y[0] - p[0], y[1] - p[1], y[2] - p[2]), s = X.length(); X.normalize(); Y.normalize();
  const base = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(X, Y, new Vector3().crossVectors(X, Y))), q = new Quaternion(), d = new Vector3();
  k.mover(`home-${name}`, { solid: false, motion: (t, pos, quat) => { q.identity(); d.set(0, 0, 0); o.turn(t, q, d); quat.copy(base).multiply(q); pos.set(p[0], p[1], p[2]).add(d.multiplyScalar(s).applyQuaternion(base)); }, build: () => k.group({ scale: s }, () => k.deco(o.build)) });
}
const Zaxis = new Vector3(0, 0, 1), Yaxis = new Vector3(0, 1, 0), Xaxis = new Vector3(1, 0, 0);
/** Threads around the lower edge of a lampshade. */
const fringe = (k: TrackKit, r: number, y: number, len: number, n: number, c: Hex): void => { k.add(wrap(threads(TAU * r, len, n), r), sheer(c, [0, y, 0], { id: 0.77 })); };
const shade = (k: TrackKit, at: V3, r0: number, r1: number, h: number, c: Hex, trim: Hex, n = 14): void => k.group({ at }, () => {
  for (let i = 0; i < n; i++) k.lathe([[r0, 0], [lerp(r0, r1, 0.45) - 0.12, h * 0.5], [r1, h]], shaded(c, undefined, { sides: 1, arc: 360 / n, rot: (i * 360) / n, id: 0.2 + 0.12 * (i % 2), grad: -0.35 })); // panels, brighter near the bulb
  for (const [r, y] of [[r0, 0], [r1, h]]) k.lathe([[r - 0.07, y - 0.06], [r + 0.08, y - 0.06], [r + 0.08, y + 0.08], [r - 0.07, y + 0.08]], paint(trim, undefined, { sides: n })); k.ball(0.42, flame('#fff2c4', [0, h * 0.3, 0], { seg: 8 }));
});

/** 15 high, on four paws, with a fish to pull. */
export function floorLamp(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; light?: boolean } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(['#ffc56b', '#ff9d7a', '#a9dfb8', '#ffb3c4'], s), pole = vary(['#3f7f86', '#8b5433', '#5a4668'], s, 2);
  put(k, `floorlamp|${c}|${pole}`, at, o, () => {
    for (let i = 0; i < 4; i++) k.group({ rot: 45 + i * 90 }, () => { k.add(pipe([[0, 1.1, 0.1], [0, 1.0, 0.8], [0, 0.42, 1.35]], 0.24, { sides: 6, step: 0.5, caps: false }), paint(pole)); pawFoot(k, [0, 0, 1.45], 0.85, 0, CREAM); });
    k.lathe([[0.5, 0.75], [0.52, 1.2], [0.26, 1.5], [0.2, 5], [0.36, 5.25], [0.36, 5.6], [0.17, 5.9], [0.15, 11.4], [0.3, 11.6], [0, 11.7]], paint(pole, undefined, { sides: 10 })); shade(k, [0, 10.9, 0], 2.9, 1.5, 3.7, c, CREAM); fringe(k, 2.9, 10.9, 0.75, 30, CREAM); k.ball(0.26, metal(GOLD, [0, 14.75, 0], { seg: 8 })); k.add(bar([0, 11.6, 0], [0, 14.7, 0], 0.08, 0.08, 5, true), paint(pole));
    k.add(bar([1.5, 10.9, 1.2], [1.5, 8.5, 1.2], 0.035, 0.035, 4), paint(CREAM)); k.extrude(grow(FISH, 0.36), 0.16, gloss(RED, [1.5, 8.2, 1.2], { rot: [0, 0, 90] })); hitRound(k, 0.6, 11, [0, 0, 0], ON_METAL, 6); hitRound(k, 1.5, 1.1, [0, 0, 0], ON_WOOD, 8); hitRound(k, 2.75, 3.7, [0, 10.9, 0], ON_CLOTH, 8, 1.4);
  });
  if (o.light ?? true) beside(k, at, o, (z) => { k.light([0, 11.4, 0], '#ffcf85', { intensity: 1.3, radius: 24 * z }); });
}
/** A china cat, 5.8 high all told, balancing the shade on its head. */
export function tableLamp(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; cat?: Hex; light?: boolean } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(['#ffc56b', '#ff9d7a', '#a9dfb8', '#ffb3c4'], s), f = o.cat ?? vary([WHITE, INK, '#7fb9c9', '#f39a4a'], s, 2);
  put(k, `tablelamp|${c}|${f}`, at, o, () => { k.lathe([[0, 0], [1, 0], [1.05, 0.12], [0.95, 0.24], [0, 0.26]], paint(WALNUT, undefined, { sides: 16 })); k.group({ at: [0, 0.24, 0] }, () => catFigure(k, f, { size: 2.5, mood: 'smug', collar: RED })); k.add(bar([0, 2.6, 0], [0, 4.2, 0], 0.12), metal(GOLD)); k.group({ at: [0, 3.55, 0], rot: [0, 0, -5] }, () => { shade(k, [0, 0, 0], 1.75, 0.95, 2.1, c, CREAM, 12); fringe(k, 1.75, 0, 0.4, 24, CREAM); }); hitRound(k, 0.9, 3, [0, 0, 0], ON_TILE); hitRound(k, 1.7, 2.1, [0, 3.5, 0], ON_CLOTH, 8, 1); });
  if (o.light ?? true) beside(k, at, o, (z) => { k.light([0, 3.9, 0.8], '#ffcf85', { intensity: 1, radius: 12 * z }); });
}
/** `at` is on the ceiling; the shade hangs `drop` below it. */
export function pendantLamp(k: TrackKit, at: V3, o: PropOpts & { drop?: number; style?: 'enamel' | 'globe'; color?: Hex; light?: boolean } = {}): void {
  const s = seedOf(k, at, o), drop = o.drop ?? 8, st = o.style ?? 'enamel', c = o.color ?? (st === 'globe' ? '#fff0c9' : vary([RED, TEAL, MUSTARD], s));
  put(k, `pendant|${drop}|${st}|${c}`, at, o, () => k.group({ at: [0, -drop, 0] }, () => {
    k.add(bar([0, 1.6, 0], [0, drop, 0], 0.07, 0.07, 5), paint(INK)); k.lathe([[0, drop - 0.32], [0.5, drop - 0.2], [0.55, drop]], paint(CREAM, undefined, { sides: 12 }));
    if (st === 'enamel') { k.lathe([[2.4, 0], [2.32, 0.42], [1.5, 1.15], [0.55, 1.5], [0.4, 2.0], [0, 2.05]], gloss(c, undefined, { sides: 20 })); k.lathe([[2.3, 0], [2.22, 0.36], [1.4, 1.02], [0, 1.3]], sheer(WHITE, undefined, { sides: 20 })); k.lathe([[2.28, -0.07], [2.47, -0.07], [2.47, 0.07], [2.3, 0.09]], gloss(CREAM, undefined, { sides: 20 })); k.ball(0.5, flame('#fff2c4', [0, 0.35, 0], { seg: 10 })); // with ears it is a cat, asleep over the table
      ears(k, [0, 0.86, 0], 1.32, 1.35, c, { mat: gloss, inner: CREAM, tilt: 24, yaw: 0 }); for (const a of [0, 180]) decals(k, face('sleep', { ink: c === NAVY || c === PLUM || c === INK ? CREAM : INK, nose: c === NAVY || c === PLUM || c === INK ? PINK : RED }), [0, 0.6, 0], { on: [[[2.4, 0], [2.32, 0.42], [1.5, 1.15], [0.55, 1.5]], 20], rot: a, scale: 1.3 }); }
    else { const rib = (i: number): P2 => { const a = (i / 9) * Math.PI; return [Math.max(0.3, 2.2 * Math.sin(a)), 0.4 - 2 * Math.cos(a)]; }; for (let i = 0; i < 9; i++) { const p = rib(i), q = rib(i + 1); k.lathe([p, [(p[0] + q[0]) / 2 + 0.12, (p[1] + q[1]) / 2], q], lamp(c, undefined, { sides: 15, id: 0.2 + 0.12 * (i % 2) })); } for (const [y, a] of [[-1.62, 90], [2.4, -90]]) { k.torus(0.34, 0.09, paint(INK, [0, y, 0], { seg: 10, sides: 5 })); k.add(disc(0.32, 10), flame('#fff2c4', [0, y, 0], { rot: [a, 0, 0] })); } k.add(warp(dice(flat(grow(CATHEAD, 0.75)), 0.7, true), (x, y) => { const r = 2.2 * Math.sqrt(1 - (y / 2) ** 2) + 0.15; return [Math.sin(x / r) * r, y + 0.4, Math.cos(x / r) * r]; }), paint(RED)); }
    hitRound(k, 2.1, st === 'globe' ? 3.8 : 1.6, [0, st === 'globe' ? -1.5 : 0, 0], ON_METAL);
  }));
  if (o.light ?? true) beside(k, at, o, (z) => { k.light([0, -drop - 0.4, 0], '#ffd38a', { intensity: 1.3, radius: 22 * z }); });
}

/** A flame, `s` high, on y = 0. */
export function flameShape(k: TrackKit, at: V3, s: number, n = 8): void {
  const P: P2[] = [[0, -0.02], [0.2, 0.06], [0.31, 0.26], [0.27, 0.48], [0.15, 0.74], [0, 1.12]], lick = (p: P2[], c: Hex): void => { k.add(warp(G.lathe(p, { sides: n }), (x, y, z) => [x + 0.16 * Math.sin(Math.max(0, y - 0.1) * 3.4) * Math.max(0, y), y, z]), flame(c, undefined, { id: 0.8 })); };
  k.group({ at, scale: s }, () => { k.add(bar([0, -0.2, 0], [0, 0.1, 0], 0.05, 0.05, 3), paint(INK)); lick(n < 7 ? [P[0], P[2], P[3]] : P.slice(0, 4), '#ffd84a'); lick(n < 7 ? [P[3], P[5]] : P.slice(3), '#ff9420'); }); // it licks to one side
}
export const wax = (k: TrackKit, at: V3, r: number, h: number, c: Hex, n = 10): void => k.group({ at }, () => { const lite = n < 9; k.lathe([[0, 0], [r, 0], [r, h - r * 0.3], [r * 0.82, h], [r * 0.5, h - r * 0.22], [0, h - r * 0.24]], paint(c, undefined, { sides: n, id: 0.3 })); for (const [a, l] of (lite ? [[20, 0.45], [235, 0.6]] : [[20, 0.42], [150, 0.25], [255, 0.6]])) k.add(pipe([[0, h - r * 0.12, r * 0.7], [0, h - r * 0.3, r * 1.02], [0, h * (1 - l * 0.6), r * 1.04], [0, h * (1 - l), r * 1.03]], (t) => r * (t > 0.95 ? 0.1 : 0.17 + 0.13 * t * t), lite ? { sides: 4, step: 0.5, caps: false } : { sides: 5, step: 0.36 }), paint(c, undefined, { rot: a, id: 0.3 })); });
/** `stick` in its dish (2.3 high), `pillar` (2.4), `candelabra` with cat-tail arms (5). `out` for a candle that was blown out. */
export function candle(k: TrackKit, at: V3, o: PropOpts & { kind?: 'stick' | 'pillar' | 'candelabra'; color?: Hex; out?: boolean; light?: boolean } = {}): void {
  const s = seedOf(k, at, o), kind = o.kind ?? vary(['stick', 'pillar'] as const, s), c = o.color ?? vary([CREAM, '#ff9f8a', '#ffd06a', '#c9a4e8'], s, 1), lit = !o.out;
  put(k, `candle|${kind}|${c}|${lit}`, at, o, () => {
    if (kind === 'stick') { k.lathe([[0, 0], [0.6, 0], [0.92, 0.24], [0.36, 0.12], [0.26, 0.43]], metal(GOLD, undefined, { sides: 14 })); k.torus(0.26, 0.07, metal(GOLD, [1.12, 0.34, 0], { rot: [90, 0, 0], seg: 8, sides: 3 })); wax(k, [0, 0.2, 0], 0.24, 1.35, c); if (lit) flameShape(k, [0, 1.62, 0], 0.62); hitRound(k, 0.6, 1.4, [0, 0, 0], ON_METAL, 6, 0.3); }
    if (kind === 'pillar') { k.lathe([[0, 0], [0.7, 0], [0.92, 0.18], [0, 0.14]], gloss(TEAL, undefined, { sides: 14 })); wax(k, [0, 0.14, 0], 0.55, 1.5, c, 12); if (lit) flameShape(k, [0, 1.62, 0], 0.7); hitRound(k, 0.6, 1.6, [0, 0, 0], ON_TILE, 6); }
    if (kind === 'candelabra') {
      k.lathe([[0, 0], [1.14, 0], [1.1, 0.18], [0.24, 0.56], [0.2, 1.3], [0.36, 1.5], [0.16, 1.7], [0.15, 2.9], [0.44, 3.1], [0, 3.2]], metal(GOLD, undefined, { sides: 11 })); wax(k, [0, 3.2, 0], 0.2, 1.1, c, 6); if (lit) flameShape(k, [0, 4.36, 0], 0.6, 6);
      for (const [x, y] of [[0.95, 2.95], [1.9, 2.55]]) for (const q of [-1, 1]) { k.add(pipe([[0, 1.6, 0], [q * x * 0.55, 1.35 - x * 0.1, 0], [q * x, 1.75, 0], [q * x, y - 0.1, 0]], (t) => 0.12 - 0.03 * t, { step: 0.4, sides: 5, caps: false }), metal(GOLD)); k.lathe([[0.1, 0], [0.38, 0.18], [0, 0.22]], metal(GOLD, [q * x, y - 0.14, 0], { sides: 8 })); wax(k, [q * x, y + 0.08, 0], 0.17, 0.95, c, 6); if (lit) flameShape(k, [q * x, y + 1.08, 0], 0.55, 6); }
      hitRound(k, 0.5, 3.6, [0, 0, 0], ON_METAL, 6); hit(k, 4.1, 2.1, 0.4, [0, 1.3, 0], ON_METAL);
    }
  });
  if (lit && o.light) beside(k, at, o, (z) => { k.light([0, kind === 'candelabra' ? 4.4 : 2.1, 0], '#ffb45c', { intensity: 1, radius: 12 * z, flicker: 'candle' }); });
}

// ------------------------------------------------------------------------------------------------ on the wall

export type Portrait = 'gentleman' | 'lady' | 'king' | 'sailor' | 'artist' | 'mouse' | 'behind' | 'loaf' | 'fish' | 'moon' | 'long';
const PORTRAITS: Portrait[] = ['gentleman', 'lady', 'king', 'sailor', 'artist', 'mouse', 'behind', 'loaf', 'fish', 'moon'];
/** Head and shoulders of a cat, about 2 wide, chin at y = -0.35. */
function bust(coat: Hex, coat2: Hex, dress: Hex, mood: Mood, ink = INK): Decal[] {
  const inner = grow(CATHEAD, 0.6, 0.6, 0, 0.32); return [[flat([[-0.42, -0.7], [0.42, -0.7], [0.32, 0], [-0.32, 0]]), coat, 0.33], [flat([[-1.3, -2.4], [1.3, -2.4], [1.12, -0.95], [0.62, -0.36], [0.2, -0.46], [-0.2, -0.46], [-0.62, -0.36], [-1.12, -0.95]]), dress], [flat(inner), coat, 0.31], ...[-1, 1].map((q): Decal => [flat([[q * 0.24, 0.7], [q * 0.44, 0.92], [q * 0.49, 0.62]]), PINK]), [flat(oval(0.3, 0.2, 10).map(([x, y]): P2 => [x, y + 0.12])), coat2, 0.32], ...face(mood, { ink, whiskers: true }).map(([a, b, c]): Decal => [warp(a, (x, y, z) => [x * 0.62, y * 0.62 + 0.2, z]), b, c])];
}
/** What is in the frame, for a canvas about 3 by 4 around the origin. */
function art(kind: Portrait): { bg: Hex; d: Decal[] } {
  const box = (x: number, y: number, w: number, h: number): Shape => flat([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]]), at = (p: P2[], x: number, y: number, q = 1, c = q): Shape => flat(grow(p, q, c, x, y));
  switch (kind) {
    case 'gentleman': return { bg: '#4f8f7f', d: [...bust('#8d8fb0', WHITE, '#3a3558', 'smug'), [at(oval(0.18, 0.1, 6), 0, -0.42), RED], [flat([[0, -0.42], [-0.42, -0.2], [-0.42, -0.64]]), RED], [flat([[0, -0.42], [0.42, -0.64], [0.42, -0.2]]), RED], [box(0, 0.78, 1.5, 0.16), INK, 0.4], [box(0, 0.9, 0.92, 0.78), INK, 0.4], [box(0, 0.94, 0.92, 0.17), RED], [stroke(arc(0.23, 0.34, 0.2, 0.2, 0, 360, 12), 0.09), GOLD], [stroke([[0.4, 0.26], [0.52, -0.1], [0.42, -0.6]], 0.05), GOLD]] };
    case 'lady': return { bg: '#c9718a', d: [...bust(WHITE, '#ffd9e0', PLUM, 'calm'), ...Array.from({ length: 7 }, (_, i): Decal => [at(oval(0.085, 0.085, 7), (i - 3) * 0.17, -0.5 - 0.1 * Math.cos((i - 3) * 0.5)), BUTTER]), [at(oval(1.25, 0.3, 14), 0.08, 0.98), LILAC, 0.42], [flat(arc(0.05, 1, 0.68, 0.72, 0, 180, 9)), LILAC, 0.42], [at(oval(0.2, 0.2, 5), -0.42, 1.08), RED], [at(oval(0.09, 0.09, 6), -0.42, 1.08), BUTTER], [flat(grow(oval(0.4, 0.12, 8, 0.4), 1, 1, 0.5, 1.28)), BUTTER]] };
    case 'king': { const [neck, robe, ...head] = bust('#f39a4a', CREAM, RED, 'smug'); return { bg: '#3f5f9f', d: [neck, robe, [flat([[-1.32, -1.3], [-0.85, -1.62], [0, -1.74], [0.85, -1.62], [1.32, -1.3], [1.06, -0.72], [0.58, -0.3], [0.2, -0.44], [-0.2, -0.44], [-0.58, -0.3], [-1.06, -0.72]]), '#fff6e4'], ...[-0.95, -0.5, 0, 0.5, 0.95].flatMap((x, i): Decal[] => [[flat([[x - 0.06, -1.18 - 0.12 * Math.cos(x * 2)], [x + 0.06, -1.18 - 0.12 * Math.cos(x * 2)], [x, -0.92 - 0.12 * Math.cos(x * 2)]]), INK], ...(i % 2 ? [[flat([[x * 0.55 - 0.05, -0.88], [x * 0.55 + 0.05, -0.88], [x * 0.55, -0.68]]), INK] as Decal] : [])]), ...head, [flat([[-0.62, 0.82], [0.62, 0.82], [0.76, 1.6], [0.36, 1.16], [0, 1.72], [-0.36, 1.16], [-0.76, 1.6]]), GOLD], ...[-0.34, 0, 0.34].map((x): Decal => [at(oval(0.09, 0.09, 6), x, 0.98), x ? RED : TEAL])] }; }
    case 'sailor': return { bg: '#8fc8d8', d: [[at(oval(1.8, 0.5, 12), 0, -1.75), '#3f8fb8'], ...bust('#b57f52', CREAM, NAVY, 'calm'), [flat([[-0.6, -0.45], [0, -1.1], [0.6, -0.45], [0, -0.62]]), WHITE], [flat([[-0.78, 0.86], [0.78, 0.86], [0.98, 1.36], [0, 1.6], [-0.98, 1.36]]), WHITE], [flat([[-0.72, 0.76], [0.72, 0.76], [0.8, 0.98], [-0.8, 0.98]]), INK], [at(FISH, 0, 1.2, 0.26), GOLD]] };
    case 'artist': return { bg: '#e8b04a', d: [...bust('#3a2f4a', '#6a5a78', TEAL, 'smug', BUTTER), [flat([[-0.95, 0.86], [0.7, 0.72], [0.9, 1.0], [0.3, 1.36], [-0.5, 1.4], [-1.12, 1.14]]), RED], [box(-0.12, 1.36, 0.1, 0.16), RED], [stroke([[-0.02, 0.03], [-0.3, 0.02], [-0.52, 0.16]], 0.09), BUTTER], [stroke([[0.02, 0.03], [0.3, 0.02], [0.52, 0.16]], 0.09), BUTTER]] };
    case 'mouse': return { bg: '#6a4a68', d: [[flat([[-1.1, -2.4], [1.1, -2.4], [0.85, -1.05], [0.5, -0.6], [-0.5, -0.6], [-0.85, -1.05]]), '#4a3a58'], [at(oval(0.5, 0.5, 12), -0.62, 0.72), '#b9b2c4', 0.3], [at(oval(0.5, 0.5, 12), 0.62, 0.72), '#b9b2c4', 0.3], [at(oval(0.32, 0.32, 10), -0.62, 0.72), PINK], [at(oval(0.32, 0.32, 10), 0.62, 0.72), PINK], [flat([[-0.55, 0.45], [0, 0.68], [0.55, 0.45], [0.42, -0.2], [0, -0.75], [-0.42, -0.2]]), '#b9b2c4', 0.3], ...[-1, 1].map((q): Decal => [at(oval(0.09, 0.12, 7), q * 0.22, 0.12), INK]), [at(oval(0.13, 0.1, 7), 0, -0.68), ROSE], [stroke([[-0.42, 0.42], [-0.12, 0.26]], 0.08), INK], [stroke([[0.42, 0.42], [0.12, 0.26]], 0.08), INK], ...[-1, 1].map((q): Decal => [stroke([[q * 0.15, -0.55], [q * 0.8, -0.42]], 0.04), WHITE])] };
    case 'behind': return { bg: '#9fd0b8', d: [[box(0, -2, 4, 0.75), '#c98a5a'], [flat([[-0.95, -1.3], [0.95, -1.3], [1.02, -0.8], [0.62, 0.1], [0.34, 0.5], [-0.34, 0.5], [-0.62, 0.1], [-1.02, -0.8]]), '#f39a4a', 0.3], [flat(grow(CATHEAD, 0.55, 0.55, 0, 0.8)), '#f39a4a', 0.3], ...[0.15, -0.2, -0.55].map((y): Decal => [flat([[-0.42, y + 0.1], [0, y - 0.02], [0.42, y + 0.1], [0, y + 0.12]]), '#c96a2c']), [stroke([[0, -1.1], [0.75, -1.25], [1.2, -0.7], [0.95, 0.1], [1.25, 0.55]], 0.34), '#f39a4a', 0.35], ...[-0.22, 0, 0.22].map((x): Decal => [flat([[x - 0.05, 0.95], [x + 0.05, 0.95], [x, 1.24]]), '#c96a2c'])] };
    case 'loaf': return { bg: '#f0c39a', d: [[box(0, -2, 4, 1.05), '#7a94c8'], [at(oval(1.2, 0.34, 14), 0, -0.98), '#5a74a8'], [flat([[-1.15, -0.95], [1.05, -0.95], [1.2, -0.4], [0.95, 0.12], [0.2, 0.28], [-0.7, 0.2], [-1.2, -0.3]]), '#e9e4ee', 0.3], [flat(grow(CATHEAD, 0.5, 0.5, -0.62, 0.32)), '#e9e4ee', 0.3], ...face('sleep').map(([a, b, c]): Decal => [warp(a, (x, y, z) => [x * 0.48 - 0.62, y * 0.48 + 0.2, z]), b, c]), [stroke([[1.05, -0.7], [0.2, -0.88], [-0.4, -0.82]], 0.2), '#cfc6dc']] };
    case 'fish': return { bg: '#40507a', d: [[box(0, -2, 4, 1.3), '#c9864f'], [at(oval(1.3, 0.42, 16), 0, -0.62), WHITE], [at(oval(1, 0.29, 14), 0, -0.6), '#dfe9ee'], [moved(flat(grow(FISH, 0.95, 0.85)), 0, -0.42, 0.12), '#7cc0d8'], [at(oval(0.07, 0.07, 6), 0.62, -0.28), INK], [flat(arc(-0.9, 0.62, 0.24, 0.24, 0, 360, 10)), BUTTER], [flat([[0.5, -0.3], [1.0, -0.3], [1.0, 0.62], [0.84, 0.9], [0.84, 1.45], [0.66, 1.45], [0.66, 0.9], [0.5, 0.62]]), '#4f9a5a'], [box(0.75, 1.42, 0.16, 0.2), OAK], [box(0.75, 0.0, 0.5, 0.4), CREAM], [at(CATHEAD, 0.75, 0.2, 0.12), RED]] };
    case 'moon': return { bg: '#3d4f92', d: [[at(oval(0.72, 0.72, 16), 0.45, 0.72), '#ffeeb0'], [at(STAR, -0.9, 1.2, 0.16), BUTTER], [at(STAR, -0.35, 0.5, 0.1), BUTTER], [at(STAR, 1.2, 1.5, 0.12), BUTTER], [flat([[-2, -2], [2, -2], [2, -0.65], [0.9, -0.1], [0.2, -0.62], [-0.8, 0.02], [-2, -0.8]]), '#28305e'], [at(CATHEAD, 0.92, 0.72, 0.26), INK, 0.3], [flat([[0.62, -0.1], [1.25, -0.1], [1.12, 0.5], [0.76, 0.5]]), INK, 0.3], [stroke([[1.2, -0.05], [1.6, 0], [1.62, 0.5]], 0.14), INK, 0.3], [box(-0.85, -0.9, 0.32, 0.4), BUTTER]] };
    case 'long': return { bg: '#b8dfe8', d: [[flat([[-9, -2], [9, -2], [9, -0.9], [-9, -0.7]]), '#7fc06a'], ...[-1, 1].flatMap((q): Decal[] => [[box(q * 2.95 - 0.3, -1.5, 0.34, 0.9), '#f39a4a', 0.3], [box(q * 2.95 + 0.3, -1.45, 0.34, 0.9), '#f39a4a', 0.3]]), [flat([[-3.4, -0.75], [3.4, -0.75], [3.5, 0.1], [-3.5, 0.1]]), '#f39a4a', 0.3], ...Array.from({ length: 11 }, (_, i): Decal => [flat([[-2.7 + i * 0.55, 0.1], [-2.45 + i * 0.55, 0.1], [-2.58 + i * 0.55, -0.32]]), '#c96a2c']), [flat(grow(CATHEAD, 0.68, 0.68, 3.35, 0.42)), '#f39a4a', 0.31], ...face('smug').map(([a, b, c]): Decal => [warp(a, (x, y, z) => [x * 0.6 + 3.35, y * 0.6 + 0.28, z]), b, c]), [stroke([[-3.4, 0], [-3.95, 0.3], [-3.9, 0.95], [-4.2, 1.2]], 0.3), '#f39a4a', 0.32]] };
  }
}
/** `at` is the middle of the picture, on the wall. Portraits hang a little crooked. `long` wants a wide frame, 10 by 4. */
export function pictureFrame(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; art?: Portrait; frame?: 'gold' | 'wood' | 'white'; straight?: boolean } = {}): void {
  const s = seedOf(k, at, o), kind = o.art ?? vary(PORTRAITS, s), long = kind === 'long', { w = long ? 10 : 4, h = long ? 4 : 5 } = o, fr = o.frame ?? vary(['gold', 'wood', 'gold', 'white'] as const, s, 1), tilt = o.straight ? 0 : ((s % 5) - 2) * 1.3;
  put(k, `frame|${kind}|${w}|${h}|${fr}|${tilt}`, at, o, () => k.group({ rot: [0, 0, tilt] }, () => {
    const a = art(kind), c = { gold: GOLD, wood: WALNUT, white: CREAM }[fr], f = Math.min(w, h) * 0.11, mat = fr === 'gold' ? metal : paint, iw = w - 2 * f, ih = h - 2 * f, z = long ? Math.min(iw / 9.4, ih / 3.4) : Math.min(iw / 3, ih / 4);
    k.extrude(roundRect(w, h, 0.02, 1), 0.34, mat(c, [0, 0, 0.17], { holes: [roundRect(iw + 0.1, ih + 0.1, 0.02, 1)] })); k.extrude(roundRect(iw + 0.16, ih + 0.16, 0.02, 1), 0.2, paint(fr === 'gold' ? '#a8652c' : CREAM, [0, 0, 0.17], { holes: [roundRect(iw - 0.16, ih - 0.16, 0.02, 1)] })); if (fr === 'gold') for (const x of [-1, 1]) for (const y of [-1, 1]) k.ball(f * 0.85, metal(GOLD, [x * (w / 2 - f * 0.5), y * (h / 2 - f * 0.5), 0.24], { seg: 8, squash: 0.9 }));
    k.add(flat(roundRect(iw, ih, 0.02, 1)), paint(a.bg, [0, 0, 0.07])); const bx = iw / 2 / z, by = ih / 2 / z; a.d.forEach(([q, tint, id], i) => k.add(clip(q, bx, by), paint(tint, [0, 0, 0.082 + i * 0.009], { scale: z, id })));
    k.box(w - 0.1, h - 0.1, 0.025, paint(COCOA, [0, 0.05 - h / 2, 0.04])); for (const q of [-1, 1]) k.add(bar([q * w * 0.3, h / 2 - 0.1, 0.05], [0, h / 2 + 0.75, 0.03], 0.025, 0.025, 4), paint(INK)); k.ball(0.09, metal(GOLD, [0, h / 2 + 0.76, 0.05], { seg: 6 }));
  }));
}
/** Cuts a flat shape off at the edges of a canvas of half size bx, by. */
function clip(s: Shape, bx: number, by: number): Shape {
  const o = G.shape(); for (let i = 0; i < s.i.length; i += 3) {
    let p: P2[] = [0, 1, 2].map((e): P2 => [s.p[s.i[i + e] * 3], s.p[s.i[i + e] * 3 + 1]]);
    for (const [ax, sign, lim] of [[0, 1, bx], [0, -1, bx], [1, 1, by], [1, -1, by]] as const) { const q: P2[] = []; p.forEach((a, j) => { const b = p[(j + 1) % p.length], da = lim - sign * a[ax], db = lim - sign * b[ax]; if (da >= 0) q.push(a); if (da * db < 0) { const t = da / (da - db); q.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } }); p = q; if (p.length < 3) break; }
    if (p.length < 3) continue; const v = p.map(([x, y]) => G.vert(o, x, y, 0, 0, 0, 1, x, y)); for (let j = 1; j + 1 < v.length; j++) o.i.push(v[0], v[j], v[j + 1]);
  } return o;
}

/** `at` is the middle of the dial, on the wall. Ears on top, a tail that swings below. */
export function wallClock(k: TrackKit, at: V3, o: PropOpts & { r?: number; time?: [number, number]; color?: Hex; tail?: boolean } = {}): void {
  const s = seedOf(k, at, o), r = o.r ?? 2, [hh, mm] = o.time ?? [vary([3, 10, 7, 4], s), vary([0, 10, 25, 40], s, 1)], c = o.color ?? vary([RED, '#3f8f96', MUSTARD, '#5a4668'], s, 2);
  put(k, `clock|${hh}|${mm}|${c}`, at, { ...o, scale: (o.scale ?? 1) * (r / 2) }, () => {
    k.cyl(2, 0.5, gloss(c, undefined, { rot: [90, 0, 0], sides: 26 })); for (const q of [-1, 1]) k.group({ at: [q * 1.2, 1.35, 0.2], rot: [0, 0, -q * 32], scale: 1.35 }, () => { k.extrude(EAR, 0.28, gloss(c)); k.add(flat(EAR_IN), paint(PINK, [0, 0, 0.16])); }); k.add(disc(1.72, 26), paint(CREAM, [0, 0, 0.52])); k.torus(1.76, 0.08, metal(GOLD, [0, 0, 0.52], { rot: [90, 0, 0], seg: 26, sides: 5 }));
    for (let i = 0; i < 12; i++) k.add(flat(i % 3 ? [[-0.045, 1.36], [0.045, 1.36], [0.045, 1.56], [-0.045, 1.56]] : [[-0.09, 1.2], [0.09, 1.2], [0.09, 1.56], [-0.09, 1.56]]), paint(INK, [0, 0, 0.535], { rot: [0, 0, -i * 30] }));
    const hand = (deg: number, l: number, w: number, z: number, t: Hex): void => { k.add(flat([[-w * 0.6, -0.22], [w * 0.6, -0.22], [w, l * 0.62], [0, l], [-w, l * 0.62]]), paint(t, [0, 0, z], { rot: [0, 0, -deg] })); }; hand(((hh % 12) + mm / 60) * 30, 0.86, 0.12, 0.56, INK); hand(mm * 6, 1.34, 0.085, 0.58, INK); k.add(disc(0.13, 8), paint(RED, [0, 0, 0.6]));
    decals(k, [[flat([[-0.1, 0.06], [0.1, 0.06], [0, -0.05]]), ROSE], ...[-1, 1].map((q): Decal => [stroke(arc(q * 0.1, -0.05, 0.1, 0.1, 180, 360, 4), 0.05), INK, 0.02]), ...[-1, 1].flatMap((q) => [0.05, -0.1].map((y): Decal => [stroke([[q * 0.42, y], [q * 0.95, y * 2]], 0.04), INK, 0.02]))], [0, -0.62, 0.53], { lift: 0.006, scale: 0.9 });
  });
  if (o.tail ?? true) inPlace(k, at, { ...o, scale: (o.scale ?? 1) * (r / 2) }, () => moving(k, 'clocktail', { at: [0, -1.7, 0.16], turn: (t, q) => { q.setFromAxisAngle(Zaxis, Math.sin(t * Math.PI) * 0.32); }, build: () => { k.add(pipe([[0, 0.2, 0], [0, -0.9, 0], [-0.1, -1.6, 0], [0.22, -2.15, 0], [0.62, -2.1, 0], [0.72, -1.75, 0]], (t) => 0.19 - 0.05 * t, { step: 0.25, sides: 7 }), gloss(c)); } }));
}

const VIEWS = { day: ['#a9e0f5', '#8fcf6a', '#62ab4b', '#ffffff'], dusk: ['#ffb98a', '#9a6aa8', '#6b4a86', '#ffd9a0'], night: ['#3a4a92', '#28336e', '#1f2858', '#5a6ab8'] } as const;
/** `at` is the middle of the window's lower edge, on the wall. The sill sticks out 1.7 and carries a cat. `view: 'none'` is a frame without glass. */
export function windowFrame(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; view?: keyof typeof VIEWS | 'none'; color?: Hex } = {}): void {
  const { w = 10, h = 13, view = 'day' } = o, c = o.color ?? CREAM, s = seedOf(k, at, o) % 3;
  put(k, `window|${w}|${h}|${view}|${c}|${s}`, at, o, () => {
    const f = 0.75, iw = w - 2 * f, ih = h - 2 * f, bar4 = (x: number, y: number, bw: number, bh: number, d: number): void => { k.box(bw, bh, d, paint(c, [x, y, d / 2])); }; k.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], 0.5, paint(c, [0, 0, 0.25], { holes: [[[-iw / 2, f], [iw / 2, f], [iw / 2, f + ih], [-iw / 2, f + ih]]] }));
    bar4(0, f, 0.4, ih, 0.34); for (const t of [1 / 3, 2 / 3]) bar4(0, f + ih * t - 0.17, iw, 0.34, 0.3); k.box(w + 1.5, 0.5, 1.7, paint(c, [0, -0.5, 0.85])); k.box(w + 0.5, 0.6, 0.6, paint(c, [0, -1.1, 0.3])); k.box(w + 0.8, 0.5, 0.75, paint(c, [0, h, 0.375])); hit(k, w + 1.5, 0.5, 1.7, [0, -0.5, 0.85]);
    if (view === 'none') return;
    const v = VIEWS[view], bx = iw / 2, by = ih / 2, mid = f + by, lay2 = (q: Shape, t: Hex, i: number, id?: number): void => { k.add(clip(q, bx, by), lamp(t, [0, mid, 0.02 + i * 0.012], { id })); }, hills = (y: number, a: number, p: number): Shape => flat([[-bx, -by], [bx, -by], ...Array.from({ length: 15 }, (_, i): P2 => { const x = bx - (i / 14) * 2 * bx; return [x, -by + y + Math.sin(x * 0.7 + p) * a + Math.sin(x * 1.9 + p * 2) * a * 0.3]; })]);
    lay2(flat(roundRect(iw, ih, 0.02, 1)), v[0], 0, 0.6); if (view === 'night') { lay2(flat(grow(oval(1.25, 1.25, 18), 1, 1, bx * 0.45, by * 0.45)), '#fff0b8', 1); lay2(flat(grow(oval(1.05, 1.05, 16), 1, 1, bx * 0.45 + 0.5, by * 0.45 + 0.25)), v[0], 2, 0.6); for (let i = 0; i < 7; i++) lay2(flat(grow(STAR, 0.13 + (i % 3) * 0.06, undefined, Math.sin(i * 2.7 + s) * bx * 0.85, by * (0.1 + (i / 7) * 0.8))), BUTTER, 1); }
    if (view === 'dusk') lay2(flat(grow(oval(1.7, 1.7, 20), 1, 1, -bx * 0.3, -by * 0.28)), '#fff0b0', 1); if (view === 'day') for (const [x, y, z] of [[-0.45, 0.55, 1], [0.5, 0.2, 0.75]]) for (const [dx, dy, r] of [[0, 0, 0.8], [0.8, -0.1, 0.6], [-0.8, -0.12, 0.55], [0.3, 0.35, 0.6]]) lay2(flat(grow(oval(r, r * 0.8, 10), z, z, x * bx + dx * z + s * 0.4, y * by + dy * z)), v[3], 1, 0.52);
    lay2(hills(ih * 0.34, 0.5, s), v[1], 3); if (view !== 'night') for (const x of [-0.6, 0.55]) { lay2(flat([[x * bx - 0.1, -by], [x * bx + 0.1, -by], [x * bx + 0.1, -by * 0.3], [x * bx - 0.1, -by * 0.3]]), COCOA, 4); lay2(flat(grow(oval(0.85, 1.1, 10), 1, 1, x * bx, -by * 0.2)), v[2], 5); }
    else { const y = -by * 0.42; lay2(flat([[-bx * 0.9, -by], [-bx * 0.05, -by], [-bx * 0.05, y - 0.3], [-bx * 0.47, y + 1], [-bx * 0.9, y - 0.3]]), v[2], 5); lay2(flat(grow(roundRect(0.6, 0.8, 0.1, 1), 1, 1, -bx * 0.45, y - 0.8)), '#ffd873', 6); lay2(flat(grow(CATHEAD, 0.3, 0.3, -bx * 0.45, y + 1.62)), v[2], 5, 0.41); lay2(flat([[-bx * 0.45 - 0.3, y + 0.8], [-bx * 0.45 + 0.3, y + 0.8], [-bx * 0.45 + 0.2, y + 1.5], [-bx * 0.45 - 0.2, y + 1.5]]), v[2], 5, 0.41); }
    lay2(hills(ih * 0.16, 0.35, s + 2), v[2], 7); for (const [x, q] of [[-0.55, 0.5], [-0.32, 0.2]]) k.add(clip(flat([[x * bx - q, by], [x * bx, by], [x * bx - 2.4, -by * 0.2], [x * bx - 2.4 - q, -by * 0.2]]), bx, by), clear('#ffffff', [0, mid, 0.2]));
  });
}

/** `at` is on the wall, on the floor line below the middle of the rod. Tied back, or `closed`. */
export function curtains(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; closed?: boolean; cloth?: Textile; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), { w = 13, h = 17, closed = false } = o, cl = o.cloth ?? vary(['fabric', 'dots', 'stripes'] as const, s), c = o.color ?? vary(CLOTHS, s, 1);
  put(k, `curtains|${w}|${h}|${closed}|${cl}|${c}`, at, o, () => {
    k.add(bar([-w / 2 - 0.5, h, 1.2], [w / 2 + 0.5, h, 1.2], 0.16, 0.16, 8), paint(WALNUT)); for (const q of [-1, 1]) { k.group({ at: [q * (w / 2 + 0.6), h, 1.2], rot: q * 35, scale: 0.62 }, () => { k.add(warp(G.sphere(0.85, { seg: 10 }), (x, y, z) => [x, y * 0.9, z * 0.85]), paint(OAK, undefined, { id: 0.3 })); ears(k, [0, 0.5, 0], 0.48, 0.62, OAK, { id: 0.3, lite: true }); decals(k, face('sleep', { whiskers: false }), [0, 0, 0], { R: 0.86, scale: 0.8 }); }); k.add(bar([q * (w / 2 - 0.4), h, 0], [q * (w / 2 - 0.4), h, 1.2], 0.1), paint(WALNUT)); }
    const half = w / 2, tie = 0.36, folds = Math.max(3, Math.round(half / 1.15)), width = (v: number): number => { if (closed) return half - 0.04; const top = half - 0.1, knot = half * 0.26, low = half * 0.42; return v > tie ? lerp(knot, top, ((v - tie) / (1 - tie)) ** 0.72) : lerp(low, knot, (v / tie) ** 0.7); };
    for (const q of [-1, 1]) {
      const pt = (u: number, v: number): V3 => { const W = width(v), t = q > 0 ? 1 - u : u, x = half - t * W, sq = 1 - W / half, amp = 0.2 + 0.24 * (1 - sq) * (1 - v * 0.55); return [q * x, lerp(0.35, h - 0.3, v), 1.2 + 0.75 * (1 - v) ** 0.5 + amp * Math.sin(t * folds * TAU) + 0.35 * sq * Math.sin(t * Math.PI)]; };
      k.add(sheet(folds * 4, closed ? 4 : 8, pt, half, h), cloth(cl, c, undefined, { id: 0.4 }));
      for (let i = 0; i < folds + 1; i++) k.add(ring(0.32, 0.2, 10), sheer(GOLD, [q * (half - ((i + 0.25) / (folds + 0.5)) * width(1)), h - 0.08, 1.2], { rot: 90 }));
      if (!closed) { const y = lerp(0.35, h - 0.3, tie), x = q * (half - width(tie) / 2), rx = width(tie) / 2 + 0.12; k.add(sheet(12, 1, (u, v) => { const a = u * TAU; return [x + Math.sin(a) * rx, y + (v - 0.5) * 0.7 + q * Math.sin(a) * 0.3, 1.88 + Math.cos(a) * 0.72]; }), sheer(BUTTER)); }
    }
    k.add(sheet(30, 1, (u, v) => { const x = (u - 0.5) * (w - 0.1); return [x, h + 0.1 - (1 - v) * (1.35 + 0.35 * Math.cos(u * TAU * Math.round(w / 2.2))), 1.66 + 0.12 * Math.sin(u * 60) * (1 - v)]; }, w, 1.6), cloth(cl, c, undefined, { id: 0.41 }));
  });
}

/** 9 by 21, standing at the middle of its threshold. The cat flap is a real hole, 3.2 wide and 3.3 high: race through it. `open` swings the door by that many degrees. */
export function door(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; flap?: boolean; open?: number; frame?: boolean; w?: number; h?: number } = {}): void {
  const { flap = true, open = 0, frame = true, w = 9, h = 21 } = o, c = o.color ?? vary(['#4f9f8f', '#d9573f', '#6d7fc4', '#e8a13a'], seedOf(k, at, o)), T = 0.5, fw = 3.2, fh = 3.3, y0 = 0.45, by0 = 5.2;
  put(k, `door|${c}|${flap}|${open}|${frame}|${w}|${h}`, at, o, () => {
    if (frame) { for (const q of [-1, 1]) { k.box(0.95, h + 0.1, 1.1, paint(CREAM, [q * (w / 2 + 0.5), 0, 0])); hit(k, 0.95, h, 1.1, [q * (w / 2 + 0.5), 0, 0]); } k.box(w + 1.95, 1, 1.1, paint(CREAM, [0, h + 0.05, 0])); k.box(w + 2.5, 0.35, 1.5, paint(CREAM, [0, h + 1.05, 0])); }
    k.group({ at: [-w / 2, 0, 0], rot: -open }, () => k.group({ at: [w / 2, 0, 0] }, () => {
      const W = w - 0.12, hole: P2[] = [[-fw / 2, y0], [fw / 2, y0], [fw / 2, y0 + fh], [-fw / 2, y0 + fh]]; k.extrude([[-W / 2, 0.06], [W / 2, 0.06], [W / 2, h - 0.05], [-W / 2, h - 0.05]], T, paint(c, undefined, { holes: flap ? [hole] : undefined })); if (!flap) hit(k, W, h, T); else { for (const q of [-1, 1]) hit(k, (W - fw) / 2, y0 + fh, T, [q * (W + fw) / 4, 0, 0]); hit(k, W, h - y0 - fh, T, [0, y0 + fh, 0]); hit(k, fw, y0, T); }
      for (const z of [0, 180]) k.group({ rot: z }, () => {
        const panel = (x: number, y: number, pw: number, ph: number): void => { k.box(pw, ph, 0.1, paint(CREAM, [x, y, T / 2 + 0.02])); k.box(pw - 0.36, ph - 0.36, 0.1, paint(c, [x, y + 0.18, T / 2 + 0.035], { id: 0.31 })); k.add(flat(roundRect(pw - 0.95, ph - 0.95, 0.25, 2)), paint(c, [x, y + ph / 2, T / 2 + 0.1], { id: 0.62 })); };
        for (const q of [-1, 1]) { panel(q * w * 0.23, by0 + 0.4, w * 0.37, (h - by0) * 0.42); panel(q * w * 0.23, by0 + (h - by0) * 0.42 + 1.2, w * 0.37, (h - by0) * 0.58 - 2.2); } const kx = z ? -w / 2 + 0.85 : w / 2 - 0.85; k.add(flat(roundRect(0.62, 1.5, 0.25, 2)), metal(GOLD, [kx, 9.4, T / 2 + 0.02])); k.add(knob(0.4), metal(GOLD, [kx, 9.7, T / 2])); k.add(flat(oval(0.08, 0.14, 6)), paint(INK, [kx, 9.05, T / 2 + 0.035]));
        if (flap) { k.extrude(roundRect(fw + 1.1, fh + 1.1, 0.4, 2), 0.24, paint(CREAM, [0, y0 + fh / 2, T / 2 + 0.05], { holes: [roundRect(fw, fh, 0.12, 1)] })); } else panel(0, 1, w * 0.83, by0 - 1.4);
      });
    }));
  });
  if (flap) inPlace(k, at, o, () => k.group({ at: [-w / 2, 0, 0], rot: -open }, () => moving(k, 'catflap', { at: [w / 2, y0 + fh - 0.06, 0], turn: (t, q) => { const e = (t * 0.42) % 1; q.setFromAxisAngle(Xaxis, 0.62 * Math.exp(-e * 4.2) * Math.cos(e * 26) + 0.12); }, build: () => { k.extrude(roundRect(fw - 0.2, fh - 0.25, 0.3, 2), 0.12, paint('#a9dff0', [0, -fh / 2 + 0.05, 0])); for (const z of [0, 180]) { const g: Decal[] = [[flat(grow(oval(0.42, 0.34, 10), 1, 1, 0, -0.18)), CREAM], ...[-0.48, -0.17, 0.17, 0.48].map((x): Decal => [flat(grow(oval(0.15, 0.19, 7), 1, 1, x, 0.36 - Math.abs(x) * 0.35)), CREAM])]; decals(k, g, [0, -fh / 2, 0], { rot: z, lift: 0.075, scale: 1.25 }); } } })));
}

export type Programme = 'fish' | 'bird' | 'bars' | 'mouse' | 'off';
/** An old set on splayed legs, 9 high; cats fit underneath. */
export function television(k: TrackKit, at: V3, o: PropOpts & { show?: Programme; color?: Hex; legs?: boolean; light?: boolean } = {}): void {
  const s = seedOf(k, at, o), show = o.show ?? vary(['fish', 'bird', 'bars', 'mouse'] as const, s), c = o.color ?? vary(['#e8a13a', '#3f8f96', '#d9573f'], s, 1), legs = o.legs ?? true, y0 = legs ? 2.5 : 0.25;
  put(k, `tv|${show}|${c}|${legs}`, at, o, () => {
    if (legs) for (const x of [-1, 1]) for (const z of [-1, 1]) { k.add(bar([x * 3.3, 0, z * 1.9], [x * 2.5, 2.6, z * 1.2], 0.14, 0.3, 8), paint(WALNUT)); k.add(bar([x * 3.3, 0, z * 1.9], [x * 3.22, 0.3, z * 1.83], 0.17, 0.19, 8), metal(GOLD)); hit(k, 0.5, 2.5, 0.5, [x * 2.9, 0, z * 1.5]); }
    k.group({ at: [0, y0, 0] }, () => {
      k.extrude(roundRect(8, 6, 0.9, 4), 3.9, paint(c, [0, 3, -0.1])); k.extrude(roundRect(8.3, 6.3, 1, 4), 0.5, paint(CREAM, [0, 3, 1.9])); k.extrude(roundRect(5.4, 4.6, 0.9, 3), 0.3, paint(INK, [-1.05, 3, 2.1])); k.add(warp(soft(5, 3.6, 1.6, 0.6), (x, y, z) => [x, y, z * 0.5]), paint(c, [0, 1.2, -2.1])); hit(k, 8.2, 6.2, 4.6, [0, 0, -0.2]);
      const bx = 2.45, by = 2.05, mid: V3 = [-1.05, 3, 2.27], d: Decal[] = [], sq = (x: number, y: number, w: number, h: number): Shape => flat([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
      if (show === 'bars') { [WHITE, BUTTER, '#6fd0d8', '#6fbf6a', '#e07fc0', RED, '#4a6fd8'].forEach((q, i) => d.push([sq(-bx + i * 0.7, -0.9, 0.71, 3), q])); d.push([sq(-bx, -by, 5, 1.2), INK], [flat(grow(CATHEAD, 0.75, 0.75, 0, 0.35)), WHITE], ...face('sleep').map(([a, b, e]): Decal => [warp(a, (x, y, z) => [x * 0.72, y * 0.72 + 0.2, z]), b, e])); }
      if (show === 'fish') { d.push([sq(-bx, -by, 5, 4.2), '#4fb3d9'], [flat([[-bx, -by], [bx, -by], [bx, -1.3], [0.6, -1.5], [-0.8, -1.25], [-bx, -1.55]]), '#f3d58a'], [flat(grow(FISH, 1.35, 1.35, 0.1, 0.25)), '#ff9a3c'], [flat(grow(oval(0.22, 0.22, 9), 1, 1, 0.95, 0.42)), WHITE], [flat(grow(oval(0.1, 0.1, 7), 1, 1, 1, 0.42)), INK], [stroke([[1.2, 0.02], [1.02, 0.0], [0.94, 0.1]], 0.08), INK]); for (const [x, y, r] of [[1.7, 0.8, 0.12], [1.85, 1.25, 0.18], [1.65, 1.7, 0.1]]) d.push([flat(grow(oval(r, r, 8), 1, 1, x, y)), '#d9f4ff']); }
      if (show === 'bird') d.push([sq(-bx, -by, 5, 4.2), '#bfe8f7'], [flat([[-bx, -1.2], [bx, -0.7], [bx, -1.1], [-bx, -1.6]]), '#8a5a3a'], [flat(grow(oval(0.95, 0.8, 14), 1, 1, 0.1, 0)), RED], [flat(grow(oval(0.52, 0.5, 12), 1, 1, 0.65, 0.75)), RED, 0.3], [flat([[1.08, 0.88], [1.6, 0.68], [1.08, 0.55]]), MUSTARD], [flat(grow(oval(0.1, 0.12, 7), 1, 1, 0.78, 0.86)), INK], [flat(grow(oval(0.55, 0.42, 10, 0.3), 1, 1, -0.15, -0.05)), '#b83a34'], [flat([[-0.7, 0.1], [-1.85, -0.35], [-1.7, -0.72], [-0.6, -0.4]]), '#b83a34'], [flat(grow(oval(0.4, 0.2, 8), 1, 1, -1.7, 1.3)), WHITE]);
      if (show === 'mouse') d.push([sq(-bx, -by, 5, 4.2), '#f0c46a'], [flat(grow(oval(1.7, 1.7, 18), 1, 1, 0, 0)), '#e8694f'], ...art('mouse').d.map(([a, b, e]): Decal => [warp(a, (x, y, z) => [x * 1.02, y * 1.02 + 0.2, z]), b, e]));
      if (show === 'off') d.push([sq(-bx, -by, 5, 4.2), '#46506e'], [flat([[-1.9, 1.7], [-0.9, 1.7], [-1.9, 0.1]]), '#7f8cb0']);
      const bulge = (x: number, y: number): number => 0.3 * (1 - (x / bx) ** 2 * 0.5 - (y / by) ** 2 * 0.5), mat = show === 'off' ? gloss : lamp; d.forEach(([q, t, id], i) => k.add(warp(dice(clip(q, bx, by), 1.3, true), (x, y, z) => [x, y, z + bulge(x, y) + i * 0.012]), mat(t, mid, { id })));
      for (const [y, t] of [[4.6, 40], [3.4, -30]]) { k.cyl(0.5, 0.34, metal(GOLD, [2.8, y, 2.12], { rot: [90, 0, 0], sides: 14 })); k.add(flat([[-0.05, 0], [0.05, 0], [0.05, 0.42], [-0.05, 0.42]]), paint(INK, [2.8, y, 2.475], { rot: [0, 0, t] })); } for (let i = 0; i < 4; i++) k.add(flat(roundRect(1.3, 0.14, 0.06, 1)), paint(INK, [2.8, 2.4 - i * 0.34, 2.16]));
      k.lathe([[0, 0], [0.8, 0], [0.7, 0.34], [0, 0.5]], paint(INK, [0, 6, -0.4], { sides: 12 })); for (const [q, l] of [[-1, 2.9], [1, 2.5]]) { k.add(bar([q * 0.15, 6.35, -0.4], [q * l * 0.62, 6.3 + l, -0.6], 0.07, 0.05), metal(STEEL)); k.ball(0.16, gloss(RED, [q * l * 0.62, 6.3 + l, -0.6], { seg: 7 })); }
    });
  });
  if (show !== 'off' && (o.light ?? true)) beside(k, at, o, (z) => { k.light([-1, y0 + 3, 4], { fish: '#8fd8f0', bird: '#c8ecff', bars: '#ffffff', mouse: '#ffd38a' }[show], { intensity: 0.8, radius: 13 * z }); });
}

/** A gramophone, 7.6 high, with a flower for a horn. `playing` turns the record. */
export function recordPlayer(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; playing?: boolean } = {}): void {
  const c = o.color ?? vary(['#e8694f', '#e8a13a', '#a75a9f'], seedOf(k, at, o)), playing = o.playing ?? true;
  const record = (): void => { k.cyl(1.42, 0.09, gloss('#3a3148', undefined, { sides: 24 })); for (const r of [1.2, 0.9]) k.lathe([[r, 0.092], [r - 0.05, 0.092]], paint('#6a5a80', undefined, { sides: 24, id: 0.2 })); k.cyl(0.46, 0.1, paint(RED, undefined, { sides: 14 })); decals(k, [[flat(grow(CATHEAD, 0.2)), CREAM]], [0, 0.1, 0], { rot: up }); for (const a of [0, 180]) k.add(flat([[0.55, -0.07], [1.35, -0.22], [1.35, 0.22], [0.55, 0.07]]), paint('#7d6f96', [0, 0.1, 0], { rot: [-90, a, 0], id: 0.2 })); };
  put(k, `gramophone|${c}|${playing}`, at, o, () => {
    k.box(3.7, 0.3, 3.7, paint(WALNUT)); k.box(3.3, 1.1, 3.3, planks('#d98a5a', [0, 0.3, 0])); k.box(3.6, 0.25, 3.6, paint(WALNUT, [0, 1.4, 0])); k.cyl(1.5, 0.12, metal(GOLD, [0, 1.65, 0], { sides: 24 })); for (const x of [-1, 1]) for (const z of [-1, 1]) k.ball(0.22, metal(GOLD, [x * 1.6, 0.21, z * 1.6], { seg: 7 })); decals(k, [[flat(grow(FISH, 0.72)), BUTTER]], [0, 0.86, 1.65]);
    k.add(pipe([[1.65, 0.9, 0], [2.3, 0.9, 0], [2.35, 0.85, 0.05], [2.35, 0.2, 0.3]], 0.07, { step: 0.25 }), metal(GOLD)); k.cyl(0.13, 0.55, paint(INK, [2.35, 0.2, 0.3], { rot: [0, 0, -90], sides: 7 }));
    k.add(pipe([[-0.6, 2.05, 0.5], [-1.0, 2.35, -0.2], [-1.3, 2.5, -1.2], [-1.0, 3.0, -1.7], [-0.6, 3.9, -1.5], [-0.35, 4.3, -0.9]], (t) => 0.1 + 0.16 * t, { sides: 8, step: 0.35 }), metal(GOLD)); k.cyl(0.3, 0.22, metal(STEEL, [-0.6, 1.86, 0.5], { sides: 10 })); k.box(0.5, 2, 0.4, paint(WALNUT, [-1.3, 1.5, -1.55]));
    k.group({ at: [-0.42, 4.2, -1.05], rot: [58, 14, 0] }, () => { const horn = (u: number, v: number, g = 0): V3 => { const a = u * TAU, f = v ** 2.3, r = 0.25 + 1.95 * f + 0.24 * f * Math.abs(Math.sin(a * 4)) - g; return [Math.sin(a) * r, 2.75 * v - 0.25 * f * (1 - Math.abs(Math.sin(a * 4))), Math.cos(a) * r]; }; k.add(sheet(32, 7, (u, v) => horn(u, v)), sheer(c, undefined, { id: 0.5 })); for (let i = 0; i < 8; i++) k.add(sheet(4, 5, (u, v) => horn((i + 1 - u) / 8, 0.42 + v * 0.55, 0.035)), sheer(i % 2 ? '#ffd98f' : '#ffcf7a', undefined, { id: 0.55 + 0.1 * (i % 2) })); });
    if (!playing) k.group({ at: [0, 1.77, 0] }, record); hit(k, 3.7, 1.75, 3.7); hitRound(k, 1.2, 1.6, [-0.4, 4.4, 0.4], ON_METAL, 6);
  });
  if (playing) inPlace(k, at, o, () => moving(k, 'record', { at: [0, 1.77, 0], turn: (t, q) => { q.setFromAxisAngle(Yaxis, -t * 3.4); }, build: record }));
}

// --------------------------------------------------------------------------------------- plants and containers

const MONSTERA: P2[] = mirror([[0, -0.08], [0.34, -0.2], [0.66, -0.06], [0.86, 0.22], [0.5, 0.26], [0.93, 0.46], [0.9, 0.62], [0.5, 0.5], [0.82, 0.84], [0.72, 0.98], [0.4, 0.76], [0.5, 1.16], [0.2, 1.34], [0, 1.5]]);
export type PlantKind = 'monstera' | 'cactus' | 'trailing' | 'snake';
/** In a pot on y = 0. `trailing` hangs `drop` below the pot toward +z: for the edge of a shelf. */
export function plant(k: TrackKit, at: V3, o: PropOpts & { kind?: PlantKind; pot?: Hex; drop?: number } = {}): void {
  const s = seedOf(k, at, o), kind = o.kind ?? vary(['monstera', 'cactus', 'trailing', 'snake'] as const, s), c = o.pot ?? vary([CLAY, '#f3e3c3', '#4fa9ab', '#e8a13a', '#c95f8a'], s, 1), drop = o.drop ?? 3.5, v = s % 3, sleepy = (s >> 1) % 2 === 0;
  put(k, `plant|${kind}|${c}|${kind === 'trailing' ? drop : 0}|${v}|${sleepy}`, at, o, () => {
    const r = new Rng(v * 17 + 5);
    if (kind === 'monstera') {
      potShape(k, 1.15, 1.8, c, sleepy, 16);
      for (let i = 0; i < 9; i++) { // big holed leaves hang from the tips of long stalks, faces outward
        const tier = i < 4 ? 0 : i < 7 ? 1 : 2, a = [i * 90 + 30, (i - 4) * 120 + 5, (i - 7) * 180 + 60][tier] + v * 25 + r.range(-10, 10), out = [1.75, 1.35, 0.6][tier] * r.range(0.9, 1.12), h = [2.9, 4.3, 5.5][tier] + r.range(-0.3, 0.3), z = [1.15, 1.25, 1.1][tier] * r.range(0.92, 1.1), q: V3 = [Math.sin(a / 57.3) * out, h, Math.cos(a / 57.3) * out];
        k.add(pipe([[q[0] * 0.1, 1.6, q[2] * 0.1], [q[0] * 0.3, lerp(1.6, h, 0.62), q[2] * 0.3], [q[0] * 0.75, h + 0.12, q[2] * 0.75], q], 0.08, { sides: 4, step: 0.9, caps: false }), paint('#6f9f45')); k.add(warp(flat(MONSTERA), (x, y) => [-x, 0.2 * Math.abs(x) - 0.13 * y * y, y]), leaf(i % 3 === 0 ? '#57ad4e' : i % 3 === 1 ? '#469a50' : MOSS, q, { rot: [[48, 40, 30][tier] + r.range(-8, 8), a + r.range(-14, 14), r.range(-14, 14)], scale: z }));
      } hitRound(k, 1.15, 1.9, [0, 0, 0], ON_TILE);
    }
    if (kind === 'cactus') { // with a flower behind its ear
      potShape(k, 1, 1.35, c, sleepy); const body = '#5fae5a', H = 3 + v * 0.35; k.lathe([[0, 1.1], [0.62, 1.15], [0.78, 1.7], [0.8, H - 0.4], [0.62, H + 0.15], [0.3, H + 0.42], [0, H + 0.5]], paint(body, undefined, { sides: 12, id: 0.3 })); for (const [q, y, l] of [[-1, 2.05, 1.05], [1, 2.5, 0.75]]) k.add(pipe([[q * 0.6, y, 0], [q * 1.25, y - 0.02, 0], [q * 1.45, y + 0.35, 0], [q * 1.45, y + 0.4 + l, 0]], (t) => (t > 0.96 ? 0.22 : 0.34 - 0.06 * t), { sides: 9, step: 0.3 }), paint(body, undefined, { id: 0.36 }));
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = (i / 9) * 360 + (j % 2) * 20, y = 1.75 + j * (H - 1.9) / 3.4; k.add(flat([[-0.15, 0.03], [0, -0.05], [0.15, 0.03], [0.03, 0.02], [0, 0.17], [-0.03, 0.02]]), paint(CREAM, [Math.sin(a / 57.3) * 0.82, y, Math.cos(a / 57.3) * 0.82], { rot: a, id: 0.31 })); }
      k.group({ at: [0.42, H + 0.2, 0.24], rot: [28, 18, -32] }, () => { for (let i = 0; i < 6; i++) k.add(leafShape(0.62, 0.22, -0.18, 2), sheer('#ff7fa0', undefined, { rot: [-14, i * 60, 0] })); k.ball(0.17, paint(BUTTER, [0, 0.1, 0], { seg: 7 })); }); hitRound(k, 1, H, [0, 0, 0], ON_TILE);
    }
    if (kind === 'trailing') {
      potShape(k, 0.95, 1.25, c, sleepy); for (let i = 0; i < 12; i++) k.add(leafShape(0.95, 0.32, 0.3 + (i % 3) * 0.12, 3), leaf(i % 2 ? LEAF : '#7fc05a', [0, 1.12, 0], { rot: [-58 + (i % 4) * 17, i * 137.5, 0] }));
      for (let i = 0; i < 8; i++) { const side = i > 5, a = side ? (i === 6 ? -74 : 74) : (i - 2.5) * 15 + r.range(-4, 4), l = side ? 1.05 : (drop + 1.1) * [0.72, 1, 0.55, 0.9, 0.62, 0.8][(i + v * 2) % 6], dir: V3 = [Math.sin(a / 57.3), 0, Math.cos(a / 57.3)], P = (t: number): V3 => { const over = Math.min(1, t * 4), d = 1.0 * over + 0.28; return [dir[0] * d + 0.12 * Math.sin(t * 9 + i), 1.2 + 0.28 * Math.sin(over * Math.PI) - Math.max(0, t - 0.2) * 1.25 * l, dir[2] * d + 0.08 * Math.cos(t * 7 + i)]; };
        k.add(pipe([0, 0.12, 0.25, 0.45, 0.7, 1].map(P), 0.035, { sides: 3, step: 0.6, caps: false }), paint(MOSS)); const n = Math.round(l * 2.1); for (const t of [0.07, 0.15]) k.add(leafShape(0.6, 0.27, 0.12, 2), leaf(LEAF, P(t), { rot: [20, a + (t > 0.1 ? 50 : -50), 0] })); for (let j = 1; j <= n; j++) { const p = P(0.14 + (j / n) * 0.86); k.add(leafShape(j === n ? 0.5 : 0.62, 0.27, 0.12, 2), leaf(j % 3 ? LEAF : '#8fce6a', p, { rot: [38, a + (j % 2 ? 62 : -62), 0] })); } } hitRound(k, 0.95, 1.3, [0, 0, 0], ON_TILE);
    }
    if (kind === 'snake') { potShape(k, 1.05, 1.5, c, sleepy); for (let i = 0; i < 9; i++) { const a = i * 137.5, q = 0.16 + 0.055 * i, h = r.range(2.2, 4.4) - i * 0.12, lean = 0.1 + i * 0.035, W = 0.34, blade = (f: number, z: number): Shape => sheet(2, 6, (u, t) => { const w = W * f * Math.min(1, (1 - t) * 3.2) ** 0.6 * (0.72 + 0.28 * Math.sin(t * 3)), tw = Math.sin(t * 2.4 + i) * 0.35, x = (u - 0.5) * 2 * w; return [x * Math.cos(tw), t * h, x * Math.sin(tw) + z + lean * h * t * t + Math.abs(x) * 0.25]; }); k.group({ at: [Math.sin(a / 57.3) * q, 1.3, Math.cos(a / 57.3) * q], rot: a }, () => { k.add(blade(1, 0), sheer('#d9d86a', undefined, { id: 0.5 })); k.add(blade(0.68, 0.012), sheer(i % 2 ? '#4d9a5c' : MOSS, undefined, { id: 0.52 })); k.add(blade(0.68, -0.012), sheer(i % 2 ? '#4d9a5c' : MOSS, undefined, { id: 0.52 })); }); } hitRound(k, 1.05, 2, [0, 0, 0], ON_TILE); }
  });
}

type Flower = 'tulips' | 'daisies' | 'sunflowers' | 'none';
const VASES: P2[][] = [[[0, 0], [0.42, 0], [0.5, 0.06], [0.78, 0.62], [0.72, 1.15], [0.36, 1.6], [0.34, 1.75], [0.48, 1.95], [0.4, 1.95]], [[0, 0], [0.5, 0], [0.56, 0.08], [0.5, 0.9], [0.62, 1.7], [0.68, 1.85], [0.58, 1.85]], [[0, 0], [0.55, 0], [0.85, 0.3], [0.88, 0.7], [0.62, 1.15], [0.5, 1.25], [0.52, 1.4], [0.42, 1.4]]];
export function vaseShape(k: TrackKit, form: number, c: Hex, n = 14): number {
  const p = VASES[form % 3], top = p[p.length - 1][1], on: Turned = [p, n], band = (y0: number, y1: number, t: Hex): void => { k.lathe(belt(on, y0, y1, 0.014), gloss(t, undefined, { sides: n })); };
  k.lathe(p, gloss(c, undefined, { sides: n, id: 0.3 })); if (form % 3 === 0) { band(0.34, 0.5, CREAM); if (n > 11) band(1.1, 1.24, CREAM); for (const a of n < 12 ? [0, 180] : [-60, 0, 60, 120, 180, 240]) decals(k, [[flat(grow(FISH, n < 12 ? 0.34 : 0.27)), CREAM]], [0, 0.8, 0], { on, rot: a }); } if (form % 3 === 1) { band(0.28, 0.46, CREAM); band(1.2, 1.38, CREAM); } if (form % 3 === 2) decals(k, face('sleep', { ink: c === INK ? BUTTER : INK, cheeks: '#ff9d8a', whiskers: n > 11 }), [0, 0.6, 0], { on, scale: 0.78 });
  inside(k, p[p.length - 1][0] + 0.02, top - 0.03, n); return top;
}
export function vase(k: TrackKit, at: V3, o: PropOpts & { flowers?: Flower; color?: Hex; form?: number } = {}): void {
  const s = seedOf(k, at, o), fl = o.flowers ?? vary(['tulips', 'daisies', 'sunflowers'] as const, s), c = o.color ?? vary(['#4f9ad0', TEAL, '#e8694f', MUSTARD, '#a75a9f'], s, 1), form = o.form ?? s % 3;
  put(k, `vase|${fl}|${c}|${form}`, at, o, () => {
    const top = vaseShape(k, form, c), n = fl === 'sunflowers' ? 3 : 5; if (fl === 'none') { hitRound(k, 0.6, top, [0, 0, 0], ON_TILE, 6); return; }
    for (let i = 0; i < n; i++) {
      const a = i * 137.5 + 20, out = i === 0 ? 0.1 : fl === 'sunflowers' ? 0.95 : 0.45 + (i % 3) * 0.3, h = top + (fl === 'sunflowers' ? 2 - i * 0.45 : 1.75 - (i % 3) * 0.38), p: V3 = [Math.sin(a / 57.3) * out, h, Math.cos(a / 57.3) * out]; k.add(pipe([[p[0] * 0.12, top - 0.3, p[2] * 0.12], [p[0] * 0.45, lerp(top, h, 0.55), p[2] * 0.45], p], 0.05, { sides: 4, step: 0.7, caps: false }), paint(MOSS));
      k.group({ at: p, rot: [out * 32, a, 0] }, () => {
        if (fl === 'tulips') k.add(sheet(12, 3, (u, t) => { const b = u * TAU, lobe = 0.5 + 0.5 * Math.cos(b * 3), q = (0.1 + 0.27 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.56)) * (1 - 0.18 * t); return [Math.sin(b) * q, t * (0.62 + 0.2 * lobe * t), Math.cos(b) * q]; }), sheer(vary(['#f0566a', '#ffb347', '#c06fc8'], i)));
        if (fl === 'daisies') k.group({ rot: [i ? 46 : 62, 0, 0] }, () => { for (let j = 0; j < 10; j++) k.add(sheet(1, 2, (u, t) => [(u - 0.5) * 0.26 * [0.55, 1, 0.62][Math.round(t * 2)], 0.03 + 0.05 * t - 0.09 * t * t + (j % 2) * 0.02, 0.1 + t * 0.5]), sheer(WHITE, undefined, { rot: [0, j * 36, 0], id: 0.5 + (j % 2) * 0.03 })); k.ball(0.19, paint(MUSTARD, [0, 0.04, 0], { seg: 8, squash: 0.75 })); });
        if (fl === 'sunflowers') k.group({ rot: [48, 0, 0] }, () => { for (let j = 0; j < 12; j++) k.add(leafShape(0.95, 0.21, j % 2 ? 0.16 : -0.05, 2), sheer(j % 2 ? '#ffc52e' : '#f7a71e', [0, 0.02 * (j % 2), 0], { rot: [0, j * 30, 0] })); k.cyl(0.46, 0.13, paint(COCOA, undefined, { sides: 12, r2: 0.38 })); k.cyl(0.26, 0.17, paint('#8a5533', undefined, { sides: 9, r2: 0.2 })); });
      });
      if (i % 2 === 0) k.add(leafShape(1.1, 0.17, 0.4, 3), sheer(LEAF, [p[0] * 0.35, lerp(top, h, 0.3), p[2] * 0.35], { rot: [-38, a + 60, 0] }));
    } hitRound(k, 0.6, top, [0, 0, 0], ON_TILE, 6);
  });
}

/** Coiled basket. `cat` is a live one, asleep. */
export function basket(k: TrackKit, at: V3, o: PropOpts & { fill?: 'yarn' | 'laundry' | 'cat' | 'empty'; r?: number; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), fill = o.fill ?? vary(['yarn', 'laundry'] as const, s), r = o.r ?? 2, c = o.color ?? vary(CLOTHS, s, 1), low = fill === 'cat';
  put(k, `basket|${fill}|${c}`, at, { ...o, scale: (o.scale ?? 1) * (r / 2) }, () => {
    const n = low ? 4 : 7, hh = 0.36, sides = 16; for (let i = 0; i < n; i++) { const q = 1.45 + 0.6 * Math.sin((i / 6) * 1.5), y = i * hh; k.lathe([[q - 0.02, y], [q + 0.1, y + hh / 2], [q - 0.02, y + hh]], paint(i === n - 2 || i === n - 4 ? c : i % 2 ? '#e8bf80' : '#dcae6a', undefined, { sides, id: 0.2 + (i % 2) * 0.15 })); } // coils
    const top = n * hh, q = 1.45 + 0.6 * Math.sin(((n - 1) / 6) * 1.5); k.lathe([[q - 0.02, top], [q - 0.18, top], [1.3, 0.3], [0, 0.25]], paint('#c4925a', undefined, { sides })); if (!low) for (const x of [-1, 1]) k.torus(0.5, 0.11, paint('#dcae6a', [x * (q + 0.02), top + 0.05, 0], { rot: [0, 0, 90], arc: 180, seg: 7, sides: 5 }));
    if (fill === 'yarn') for (const [x, y, z, b, t] of [[-0.75, top + 0.1, 0.4, 0.9, RED], [0.8, top + 0.05, 0.5, 0.82, TEAL], [0.1, top + 0.25, -0.75, 0.95, MUSTARD], [0.05, top + 0.75, 0.3, 0.72, PLUM]] as const) yarnShape(k, [x, y - b * 0.6, z], b, t, 9); if (fill === 'yarn') for (const x of [-1, 1]) { k.add(bar([x * 0.2, top + 0.3, 0.4], [x * 1.1, top + 2.7, -0.5], 0.07), paint(OAK)); k.ball(0.17, paint(RED, [x * 1.1, top + 2.72, -0.5], { seg: 7 })); }
    if (fill === 'laundry') { // the Human's: a stripy sock, and the good underpants where everybody can see them
      k.add(plump(2.7, 1.35, 2.6, { p: 3, m: 6 }), cloth('fabric', '#7fb0e8', [-0.35, top - 0.72, -0.35])); k.add(plump(1.9, 1.25, 1.8, { p: 3, n: 10, m: 6 }), cloth('dots', '#ffb0a0', [0.85, top - 0.2, -0.3], { rot: [0, 30, -12] })); k.add(plump(1.7, 1, 1.5, { p: 3, n: 10, m: 6 }), cloth('knit', MUSTARD, [-0.75, top + 0.1, 0.2], { rot: [8, -20, 8] }));
      k.group({ rot: 46 }, () => { const leg: V3[] = [[0, top + 0.42, q - 0.8], [0, top + 0.4, q - 0.12], [0, top + 0.02, q + 0.3], [0, top - 0.7, q + 0.34], [0.02, top - 1.25, q + 0.3], [0.4, top - 1.62, q + 0.3], [0.84, top - 1.68, q + 0.3]]; for (let i = 0; i < 6; i++) k.add(warp(bar(leg[i], leg[i + 1], i > 4 ? 0.34 : 0.32, i > 4 ? 0.24 : i === 3 ? 0.36 : 0.32, 7, i < 5), (x, y, z) => [x, y, i < 2 ? z : q + 0.3 + (z - q - 0.3) * 0.5]), paint(i % 2 ? CREAM : RED)); });
      const R = q + 0.16, pants: P2[] = [[-0.96, 0.6], [0.96, 0.6], [1.08, -0.42], [0.98, -0.52], [0.36, -0.5], [0.16, -0.02], [-0.16, -0.02], [-0.36, -0.5], [-0.98, -0.52], [-1.08, -0.42]], over = (s1: Shape, dz: number): Shape => warp(s1, (x, y, z) => { const a = x / R, r = R + z + dz - 0.12 * Math.max(0, -y); return [Math.sin(a) * r, y, Math.cos(a) * r]; });
      k.group({ at: [0, top - 0.42, 0], rot: -14 }, () => { k.add(over(dice(G.extrude(pants, 0.12), 0.5), 0), paint(WHITE)); k.add(over(dice(G.extrude([[-0.99, 0.46], [0.99, 0.46], [0.97, 0.7], [-0.97, 0.7]], 0.2), 0.5), 0), paint('#5e90dc')); for (const [x, y] of [[-0.62, 0.2], [0.02, 0.24], [0.64, 0.18], [-0.68, -0.24], [0.68, -0.26]]) k.add(over(moved(flat(grow(HEART, 0.14)), x, y), 0.08), paint(RED)); k.add(sheet(6, 2, (u, v) => { const x = lerp(-0.96, 0.96, u), r = lerp(R + 0.02, R - 0.75, v); return [Math.sin(x / R) * r, 0.66 + 0.2 * Math.sin(v * 2.6), Math.cos(x / R) * r]; }), sheer(WHITE)); });
    }
    if (fill === 'cat') k.lathe([[1.72, 0.7], [1.2, 0.72], [0, 0.6]], cloth('fabric', c, undefined, { sides }));
    if (fill === 'empty') k.lathe([[1.5, 0], [q + 0.02, top * 0.62], [q + 0.02, top], [q - 0.2, top], [1.3, 0.3], [0, 0.28]], { mat: 'p-home-paint', only: 'collision', surf: ON_YARN, sides: 10 }); // there is room for a cat in it
    else hitRound(k, q, fill === 'cat' ? 0.8 : top + 0.5, [0, 0, 0], ON_YARN, 10);
  });
  if (fill === 'cat') sleeper(k, at, { ...o, scale: (o.scale ?? 1) * (r / 2) }, [0, 0.72, 0], 40);
}

/** `closed` is a solid block to stand on, `open` can be jumped into, `tunnel` lies on its side with both ends open: run through (inside w - 0.3 by h - 0.3). */
export function cardboardBox(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; pose?: 'closed' | 'open' | 'tunnel'; cat?: boolean } = {}): void {
  const s = seedOf(k, at, o), pose = o.pose ?? vary(['closed', 'open'] as const, s), { w = 5, h = 4, d = 4.4 } = o, mark = s % 3, cat = o.cat ?? false;
  put(k, `box|${w}|${h}|${d}|${pose}|${mark}|${cat}`, at, o, () => {
    const T = 0.14, C2 = '#fff0dc', flap = (len: number, deep: number, p: V3, yaw: number, a: number): void => k.group({ at: p, rot: yaw }, () => k.box(len, deep, T * 0.8, card(C2, undefined, { rot: [a, 0, 0] }))), art2 = (z: number, turn: number): void => { // printed on the side
      const m0 = Math.min(w, h, 5) * 0.2, g: Decal[] = mark === 0 ? [[flat(grow(FISH, m0 * 1.3)), COCOA]] : mark === 1 ? [[flat(grow(CATHEAD, m0)), COCOA], ...face('calm', { ink: '#f4d9ae', nose: '#f4d9ae' }).map(([a, b]): Decal => [warp(a, (x, y, q) => [x * m0 * 0.95, y * m0 * 0.95 - 0.1 * m0, q]), b])] : [-0.6, 0.6].flatMap((x): Decal[] => [[flat([[x * m0 - 0.12 * m0, -0.8 * m0], [x * m0 + 0.12 * m0, -0.8 * m0], [x * m0 + 0.12 * m0, 0.2 * m0], [x * m0 - 0.12 * m0, 0.2 * m0]]), COCOA, 0.2], [flat([[x * m0 - 0.42 * m0, 0.15 * m0], [x * m0 + 0.42 * m0, 0.15 * m0], [x * m0, 0.85 * m0]]), COCOA, 0.2]]); decals(k, g, [0, h * (pose === 'open' ? 0.33 : 0.46), 0], { rot: turn, lift: z + 0.012 }); };
    const wall = (ww: number, hh: number, dd: number, p: V3): void => { k.box(ww, hh, dd, card(undefined, p)); hit(k, ww, hh, dd, p, ON_PAPER); };
    if (pose === 'closed') { k.box(w, h, d, card()); k.box(w * 0.5 - 0.03, 0.1, d, card(C2, [-w / 4, h, 0])); k.box(w * 0.5 - 0.03, 0.1, d, card(C2, [w / 4, h, 0])); k.box(0.75, 0.05, d + 0.04, gloss('#f0d9a0', [0, h + 0.09, 0], { id: 0.8 })); for (const q of [-1, 1]) k.box(0.75, h * 0.26, 0.05, gloss('#f0d9a0', [0, h * 0.74 + 0.1, q * (d / 2 + 0.02)], { id: 0.8 })); art2(d / 2, 0); art2(d / 2, 180); hit(k, w, h + 0.1, d, [0, 0, 0], ON_PAPER); }
    if (pose === 'open') {
      wall(w, h, T, [0, 0, d / 2 - T / 2]); wall(w, h, T, [0, 0, -d / 2 + T / 2]); for (const q of [-1, 1]) wall(T, h, d - 2 * T, [q * (w / 2 - T / 2), 0, 0]); k.box(w - 2 * T, 0.12, d - 2 * T, card('#c9a883')); hit(k, w, 0.15, d, [0, 0, 0], ON_PAPER); art2(d / 2, 0); art2(d / 2, 180); flap(w - 0.1, d * 0.46, [0, h, d / 2 - 0.05], 0, 118); flap(w - 0.1, d * 0.46, [0, h, -d / 2 + 0.05], 180, 132); flap(d - 0.1, w * 0.4, [w / 2 - 0.05, h, 0], 90, 142); flap(d - 0.1, w * 0.4, [-w / 2 + 0.05, h, 0], -90, 104);
      if (cat) { const f = '#9a9ac0'; k.add(warp(G.sphere(0.9, { seg: 16 }), (x, y, z) => [x * 1.08, y * 0.84, z * 0.9]), paint(f, [0.3, h + 0.05, 0.1], { id: 0.3 })); ears(k, [0.3, h + 0.5, 0.1], 0.54, 0.72, f, { id: 0.3 }); decals(k, face('smug'), [0.3, h + 0.05, 0.1], { R: 0.92, scale: 0.86 }); for (const q of [-1, 1]) k.add(soft(0.42, 0.34, 0.5, 0.15), paint(CREAM, [0.3 + q * 0.75, h - 0.1, d / 2 - 0.02])); }
    }
    if (pose === 'tunnel') { wall(w, T, d, [0, 0, 0]); wall(w, T, d, [0, h - T, 0]); for (const q of [-1, 1]) wall(T, h - 2 * T, d, [q * (w / 2 - T / 2), T, 0]); for (const z of [0, 180]) k.group({ rot: z }, () => { k.group({ at: [0, h - 0.04, d / 2] }, () => k.box(w - 0.1, w * 0.36, T * 0.8, card(C2, undefined, { rot: [38, 0, 0] }))); for (const q of [-1, 1]) k.group({ at: [q * (w / 2 - 0.05), h / 2, d / 2], rot: [0, 0, -q * 90] }, () => k.box(h - 0.1, w * 0.32, T * 0.8, card(C2, undefined, { rot: [q * 20 + 34, 0, 0] }))); }); for (const q of [90, -90]) art2(w / 2, q); }
  });
}

const WRAPS: [Hex, Hex][] = [['#ff8f7a', BUTTER], ['#7fc8c0', RED], ['#ffd873', TEAL], ['#c9a4e8', CREAM], ['#a8d88f', RED]];
export function giftShape(k: TrackKit, w: number, h: number, d: number, c: Hex, rib: Hex, plain = false): void {
  const wrapIt = plain ? paint : wrapping; k.box(w, h * 0.8, d, wrapIt(c)); k.box(w + 0.14, h * 0.22, d + 0.14, wrapIt(c, [0, h * 0.78, 0])); const rw = Math.min(w, d) * 0.15; k.box(rw, h + 0.03, d + 0.2, gloss(rib, undefined, { id: 0.7 })); k.box(w + 0.2, h + 0.03, rw, gloss(rib, undefined, { id: 0.7 }));
  const b = Math.min(w, d) * 0.36; for (const q of [-1, 1]) { k.group({ at: [0, h, 0], rot: [0, 0, q * 30] }, () => k.add(sheet(10, 2, (u, v) => { const a = u * TAU, r = b * (0.5 - 0.5 * Math.cos(a)); return [q * r * 1.55, b * 0.55 * Math.sin(a) * (1 - 0.35 * u) + b * 0.18 * r, (v - 0.5) * rw * (0.7 + 0.9 * Math.sin(u * Math.PI))]; }), sheer(rib))); k.add(sheet(4, 1, (u, v) => { const x = u * b * 1.7; return [q * x, h + 0.05 + 0.13 * Math.sin(u * 5), (v - 0.5) * rw * 0.9 + u * b * 0.6]; }), sheer(rib)); } k.ball(rw * 0.62, gloss(rib, [0, h + rw * 0.3, 0], { seg: 8 }));
}
export function gift(k: TrackKit, at: V3, o: PropOpts & { w?: number; h?: number; d?: number; color?: Hex; ribbon?: Hex } = {}): void {
  const s = seedOf(k, at, o), { w = [3, 2.4, 4][s % 3], h = [2.2, 2.8, 1.6][s % 3], d = [3, 2.4, 3][s % 3] } = o, [a, b] = vary(WRAPS, s, 1), c = o.color ?? a, rib = o.ribbon ?? b; put(k, `gift|${w}|${h}|${d}|${c}|${rib}`, at, o, () => { giftShape(k, w, h, d, c, rib); hit(k, w, h, d, [0, 0, 0], ON_PAPER); });
}

/** Two bells for ears, and in a very bad mood. */
export function clockShape(k: TrackKit, c: Hex, n = 16): void {
  const lite = n < 12;
  for (const q of [-1, 1]) { k.add(bar([q * 0.45, 0.4, 0], [q * 0.72, 0, 0.1], 0.13, 0.09, lite ? 4 : 6), metal(GOLD)); k.group({ at: [q * 0.56, 1.88, 0], rot: [0, 0, -q * 28] }, () => { k.ball(0.42, metal(GOLD, undefined, { seg: lite ? 7 : 8, part: 0.5, squash: 0.95 })); if (!lite) k.ball(0.08, metal(GOLD, [0, 0.42, 0], { seg: 5 })); }); }
  k.cyl(0.95, 0.75, gloss(c, [0, 1.08, -0.37], { rot: [90, 0, 0], sides: n })); k.torus(0.9, 0.09, metal(GOLD, [0, 1.08, 0.38], { rot: [90, 0, 0], seg: n, sides: lite ? 3 : 4 })); k.add(disc(0.85, n), paint(CREAM, [0, 1.08, 0.4])); k.add(bar([0, 2, 0], [0, 2.35, 0], 0.05, 0.05, 4), metal(STEEL)); k.box(0.34, 0.16, 0.16, metal(STEEL, [0, 2.3, 0]));
  for (let i = 0; i < 12; i += n > 14 ? 1 : 3) k.add(flat([[-0.03, 0.64], [0.03, 0.64], [0.03, i % 3 ? 0.72 : 0.78], [-0.03, i % 3 ? 0.72 : 0.78]]), paint(INK, [0, 1.08, 0.415], { rot: [0, 0, i * 30] })); for (const [a, l, w] of [[112, 0.4, 0.065], [-120, 0.56, 0.05]]) k.add(flat([[-w, -0.05], [w, -0.05], [w * 0.8, l], [-w * 0.8, l]]), paint(INK, [0, 1.08, 0.425], { rot: [0, 0, a] })); // twenty to four, a drooping moustache
  for (const q of [-1, 1]) { k.add(flat([[-0.13, 0.02], [0.13, 0.02], [0.1, -0.09], [0, -0.13], [-0.1, -0.09]]), paint(INK, [q * 0.28, 1.4, 0.42])); if (!lite) k.add(disc(0.035, 5), paint(WHITE, [q * 0.28 + 0.04, 1.36, 0.43], { id: 0.02 })); k.add(flat([[-0.19, 0], [0.19, 0], [0.17, 0.08], [-0.17, 0.08]]), paint(INK, [q * 0.29, 1.46, 0.42], { rot: [0, 0, q * 20], id: 0.02 })); }
}
export function alarmClock(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void { const c = o.color ?? vary([RED, TEAL, '#e07f9b', MUSTARD], seedOf(k, at, o)); put(k, `alarm|${c}`, at, o, () => { clockShape(k, c); k.torus(0.2, 0.05, metal(GOLD, [0, 1.08, -0.52], { rot: [0, 0, 90], seg: 7, sides: 3 })); hit(k, 1.7, 2, 0.8, [0, 0, 0], ON_METAL); }); }

export function bucket(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; fill?: 'water' | 'empty' | 'foam' } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(['#5aa9d6', RED, MUSTARD], s), fill = o.fill ?? 'water';
  put(k, `bucket|${c}|${fill}`, at, o, () => {
    k.lathe([[0, 0], [1.1, 0], [1.14, 0.12], [1.52, 2.5], [1.62, 2.55], [1.62, 2.66], [1.46, 2.66], ...(fill === 'empty' ? [[1.1, 0.4], [0, 0.3]] : [[1.4, 2.2]]) as P2[]], gloss(c, undefined, { sides: 15 })); for (const [y, r] of [[0.7, 1.25], [1.9, 1.445]]) k.lathe([[r, y], [r + 0.03, y + 0.2]], gloss(CREAM, undefined, { sides: 15 })); if (fill !== 'empty') k.add(disc(1.42, 20), gloss('#8fd6ee', [0, 2.3, 0], { rot: up }));
    if (fill === 'foam') for (const [x, z, r] of [[0, 0, 0.6], [0.7, 0.3, 0.45], [-0.6, 0.45, 0.5], [-0.3, -0.7, 0.48], [0.6, -0.55, 0.4], [0.1, 0.85, 0.38]]) k.ball(r, gloss(WHITE, [x, 2.3, z], { seg: 8, part: 0.5 }));
    for (const q of [-1, 1]) k.ball(0.17, metal(STEEL, [q * 1.62, 2.45, 0], { seg: 6 })); k.add(pipe([[-1.65, 2.45, 0], [-1.75, 3.3, 0.7], [-0.9, 4.0, 1.25], [0, 4.2, 1.4], [0.9, 4.0, 1.25], [1.75, 3.3, 0.7], [1.65, 2.45, 0]], (t) => (Math.abs(t - 0.5) < 0.12 ? 0.16 : 0.06), { sides: 5, step: 0.8 }), paint(OAK)); hitRound(k, 1.5, 2.66, [0, 0, 0], ON_METAL);
  });
}
/** 12.5 high. Leans back by `lean` degrees, toward a wall behind it. */
export function broom(k: TrackKit, at: V3, o: PropOpts & { lean?: number; color?: Hex } = {}): void {
  const c = o.color ?? vary([RED, TEAL, MUSTARD], seedOf(k, at, o)), lean = o.lean ?? 9;
  put(k, `broom|${c}|${lean}`, at, o, () => k.group({ rot: [-lean, 0, 0] }, () => {
    k.add(bar([0, 2.4, 0], [0, 12.5, 0], 0.19, 0.17, 7), paint(OAK)); k.add(bar([0, 11.4, 0], [0, 12.55, 0], 0.21, 0.2, 7), paint(c)); for (let i = 0; i < 9; i++) { const x = (i - 4) / 4; k.add(bar([x * 0.42, 2.7, 0], [x * 1.55 + 0.06 * Math.sin(i * 5), 0.04 + 0.1 * (i % 2), 0.12 * Math.cos(i * 4)], 0.17, 0.3, 5, true), paint(i % 2 ? '#e8bf6a' : '#d9a850')); } k.add(warp(soft(1.15, 0.85, 0.62, 0.15), (x, y, z) => [x * (1.25 - 0.4 * y), y, z]), paint(c, [0, 2.2, 0])); for (const [y, l] of [[1.75, 1.56], [1.35, 1.96]]) k.box(l, 0.12, 0.72, paint(RED, [0, y, 0])); hit(k, 2.4, 2, 0.7, [0, 0, 0]); hit(k, 0.4, 10.5, 0.4, [0, 2, 0]);
  }));
}
/** Two umbrellas and a walking stick with opinions. */
export function umbrellaStand(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const c = o.color ?? vary(['#3f8f96', '#e8a13a', '#a75a9f'], seedOf(k, at, o));
  put(k, `umbrellas|${c}`, at, o, () => {
    k.lathe([[1.1, 0], [1.2, 0.12], [1.05, 0.6], [1.15, 3.4], [1.3, 3.6], [1.28, 3.72], [1.1, 3.72], [0.95, 3], [0, 2.4]], gloss(c, undefined, { sides: 15 })); for (const y of [0.75, 3.05]) k.lathe([[y < 1 ? 1.07 : 1.15, y], [y < 1 ? 1.11 : 1.18, y + 0.22]], gloss(CREAM, undefined, { sides: 15 })); for (const a of [0, 120, 240]) decals(k, [[flat(grow(FISH, 0.72, 0.8)), CREAM], [moved(disc(0.07, 7), 0.42, 0.09), c]], [0, 1.95, 0], { on: [[[1.05, 0.6], [1.15, 3.4]], 15], rot: a });
    const brolly = (p: V3, rot: Rot, t: Hex, t2: Hex): void => k.group({ at: p, rot }, () => { k.add(sheet(16, 4, (u, v) => { const a = u * TAU, r = (0.12 + 0.46 * Math.sin(v * Math.PI) ** 0.7 * (1 - 0.35 * v)) * (0.78 + 0.22 * Math.cos(a * 8)); return [Math.sin(a) * r, 0.4 + v * 4.6, Math.cos(a) * r]; }), sheer(t)); k.lathe([[0.44, 3.48], [0.44, 3.66], [0.4, 3.86]], paint(t2, undefined, { sides: 9 })); k.add(bar([0, 4.9, 0], [0, 6, 0], 0.07, 0.07, 5, true), metal(STEEL)); k.add(pipe([[0, 5.8, 0], [0, 6.6, 0], [0.25, 7.05, 0], [0.7, 7.0, 0], [0.82, 6.6, 0]], 0.14, { sides: 6, step: 0.4 }), paint(WALNUT)); });
    brolly([-0.22, 0.3, 0.12], [3, 0, -8.5], RED, BUTTER); brolly([0.2, 0.3, 0.05], [5, 0, 9], '#5e7fd0', CREAM); k.group({ at: [0.05, 0.3, -0.45], rot: [-9, 60, 0] }, () => { k.add(bar([0, 0, 0], [0, 5.6, 0], 0.11), paint(COCOA)); k.group({ at: [0, 5.75, 0], scale: 0.5 }, () => { k.add(warp(G.sphere(0.8, { seg: 9 }), (x, y, z) => [x, y * 0.86, z * 0.95]), metal(GOLD, undefined, { id: 0.3 })); ears(k, [0, 0.45, 0], 0.46, 0.6, GOLD, { mat: metal, id: 0.3 }); decals(k, face('smug', { whiskers: false }), [0, 0, 0], { R: 0.82, scale: 0.75 }); }); }); hitRound(k, 1.2, 3.7, [0, 0, 0], ON_METAL);
  });
}

/** The Human's, 3.4 long each: two cats' heads that have seen a lot of floor. The left one is awake. */
export function slippers(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const c = o.color ?? '#f08fa8', q1 = (z: number): number => Math.sqrt(Math.max(0, 1 - Math.max(0, (z - 0.5) / 1.27) ** 4)), high = (z: number): number => lerp(1.25, 1.12, (z + 0.25) / 2.02) * q1(z); // a blunt round toe: room for a face
  const onToe = (x: number, y: number, z: number): V3 => { let a = 0.4, b = 1.77; for (let i = 0; i < 18; i++) { const m0 = (a + b) / 2, s = x / (0.98 * q1(m0) + 1e-6); if (Math.abs(s) < 1 && 0.12 + high(m0) * Math.sqrt(1 - s * s) > y) a = m0; else b = m0; } return [x, y, a + z]; };
  put(k, `slippers|${c}`, at, o, () => { for (const q of [-1, 1]) k.group({ at: [q * 1.05, 0, q * 0.3], rot: q * 7 }, () => {
    k.extrude(oval(0.82, 1.72, 12).map(([x, y]): P2 => [x * (1 + 0.12 * (y < 0 ? 1 : -0.4)), y]), 0.22, paint(COCOA, [0, 0.11, 0], { rot: up })); k.add(flat(oval(0.72, 1.6, 12)), cloth('knit', CREAM, [0, 0.29, 0], { rot: up }));
    k.add(sheet(10, 6, (u, v) => { const a = (u - 0.5) * Math.PI * 1.02, z = 1.77 - 2.02 * (1 - v) ** 1.7; return [Math.sin(a) * 0.98 * q1(z), 0.12 + Math.cos(a) * high(z), z]; }), cloth('fabric', c, undefined, { id: 0.3 }));
    k.add(sheet(10, 1, (u, v) => { const a = (u - 0.5) * Math.PI * 1.02, r = 1 - 0.14 * (1 - v); return [Math.sin(a) * 0.98 * r, 0.12 + Math.cos(a) * 1.25 * r, -0.26 - 0.02 * v]; }), sheer(CREAM)); k.add(sheet(10, 1, (u, v) => { const a = (u - 0.5) * Math.PI * 1.02; return [Math.sin(a) * 1.03, 0.14 + Math.cos(a) * 1.31, -0.34 + v * 0.36]; }), sheer(WHITE));
    ears(k, [0, 1.12, 0.42], 0.52, 0.66, c, { id: 0.3, tilt: 14 });
    decals(k, [[moved(flat(oval(0.36, 0.23, 12)), 0, -0.13), CREAM, 0.5] as Decal, ...face(q < 0 ? 'calm' : 'sleep', { nose: INK, whiskers: true })].map(([a, b, d]): Decal => [warp(dice(a, 0.25, true), (x, y, z) => onToe(x * 0.98, 0.68 + y * 0.98, z)), b, d]), [0, 0, 0], { lift: 0.02 });
    hit(k, 1.75, 1.2, 1.9, [0, 0, 0.75], ON_CLOTH); hit(k, 1.7, 0.34, 3.4, [0, 0, 0], ON_CLOTH);
  }); });
}
/** Flat on the floor, 7 by 3.6 with its fringe. */
export function doormat(k: TrackKit, at: V3, o: PropOpts & { text?: string } = {}): void {
  put(k, 'doormat', at, o, () => { k.box(6, 0.12, 3.6, sisal()); for (const q of [-1, 1]) for (let i = 0; i < 15; i++) k.add(stroke([[0, 0], [0.25, 0.02], [0.5, 0.05 * Math.sin(i * 4)]].map(([x, y]): P2 => [q * (3 + x), y + (i / 14 - 0.5) * 3.4]), 0.14), paint('#c79a5a', [0, 0.05, 0], { rot: up, id: 0.5 })); k.extrude(roundRect(5.6, 3.2, 0.1, 1), 0.06, paint(COCOA, [0, 0.13, 0], { rot: up, holes: [roundRect(5.3, 2.9, 0.1, 1)] })); });
  label(k, at, o, { at: [0, 0.115, 0], rot: [-90, 0, 0], size: [5.2, 2.8], text: o.text ?? 'WIPE\nYOUR PAWS', fg: COCOA, bg: '#e2b97e' });
}

// =============================================================================================== cat things

/** A ball of wool standing on y = 0 at `at`: raised windings, in threes when it is a big one, over the yarn texture. */
export function yarnShape(k: TrackKit, at: V3, r: number, c: Hex, n = 14): void {
  k.group({ at: [at[0], at[1] + r, at[2]], scale: r }, () => { k.add(G.sphere(1, { seg: n }), { mat: 'p-home-yarn', tint: c, id: 0.3 }); for (let i = 0; i < 3; i++) for (const y of n < 12 ? [[0], [0.2], []][i] : [-0.17, 0, 0.17].slice(i > 1 ? 1 : 0)) k.lathe([[Math.sqrt(1 - (y - 0.075) ** 2), y - 0.075], [Math.sqrt(1 - y * y) * 1.045, y], [Math.sqrt(1 - (y + 0.075) ** 2), y + 0.075]], { mat: 'p-home-yarn', tint: c, rot: [[62, 20, 0], [-48, 80, 30], [8, 0, 74]][i % 3] as V3, sides: n, id: 0.36 + ((i * 3 + y * 6) % 5) * 0.03 }); });
}
/** `thread` is the length of loose wool running away to +x. */
export function yarnBall(k: TrackKit, at: V3, o: PropOpts & { r?: number; color?: Hex; thread?: number; bounce?: number } = {}): void {
  const s = seedOf(k, at, o), { r = 1.3, thread = 5 } = o, c = o.color ?? vary([RED, TEAL, MUSTARD, '#8f6fc8', '#e87fa3', '#6fae5a'], s);
  put(k, `yarn|${r}|${c}|${thread}|${o.bounce}`, at, o, () => {
    yarnShape(k, [0, 0, 0], r, c, 12); if (thread > 0) { const l = thread / 5, y = 0.07 + r * 0.02; k.add(pipe([[r * 0.35, r * 0.25, r * 0.82], [r * 0.9, y, r * 0.95], [r + 0.9 * l, y, 0.9], [r + 2 * l, y, 0.1], [r + 1.9 * l, y, -0.75], [r + 1.1 * l, y + 0.02, -0.6], [r + 1.5 * l, y + 0.09, 0.4], [r + 3 * l, y, 0.75], [r + 4.1 * l, y, 0.05], [r + 5 * l, y, 0.3]], 0.045 + r * 0.03, { sides: 4, step: 0.55 }), paint(c, undefined, { id: 0.47 })); }
    hitRound(k, r * 0.82, r * 1.85, [0, 0, 0], o.bounce ? { type: 'bounce', power: o.bounce, foot: 'yarn' } : ON_YARN, 10);
  });
}

/** A felt mouse, 1.7 long without its tail, looking +z. */
export function mouseShape(k: TrackKit, c: Hex, key = false): void {
  k.add(warp(G.sphere(0.5, { seg: 11 }), (x, y, z) => [x * (1 - 0.55 * Math.max(0, z)), (y + 0.42) * (1 - 0.4 * Math.max(0, z)) * 0.95, z * 1.55]), paint(c, undefined, { id: 0.3 })); for (const q of [-1, 1]) { k.group({ at: [q * 0.3, 0.68, 0.18], rot: [-14, q * 24, q * -16] }, () => { k.cyl(0.29, 0.08, paint(c, [0, 0.12, -0.04], { rot: [90, 0, 0], sides: 8 })); k.add(disc(0.19, 9), paint(PINK, [0, 0.12, 0.05])); }); for (const a of [45, -45]) k.add(flat([[-0.1, -0.022], [0.1, -0.022], [0.1, 0.022], [-0.1, 0.022]]), paint(INK, [q * 0.215, 0.56, 0.52], { rot: [-24, q * 38, a], id: 0.02 })); }
  k.ball(0.085, gloss(ROSE, [0, 0.36, 0.77], { seg: 6 })); k.add(pipe([[0, 0.3, -0.7], [0.1, 0.12, -1.15], [-0.25, 0.07, -1.55], [0.1, 0.07, -2.0], [0.5, 0.07, -2.1]], (t) => 0.075 - 0.03 * t, { sides: 4, step: 0.33 }), paint(ROSE)); k.add(warp(stroke([[-0.62, 0], [-0.2, 0], [0.2, 0], [0.4, 0]], 0.05), (x, y, z) => [z + y, 0.905 - (x + 0.1) ** 2 * 0.62 * (x > -0.1 ? 1.4 : 0.75), x]), paint(INK, undefined, { id: 0.02 }));
  if (key) { k.cyl(0.05, 0.35, metal(GOLD, [0, 0.82, -0.15], { sides: 5 })); for (const q of [-1, 1]) k.torus(0.13, 0.045, metal(GOLD, [q * 0.13, 1.24, -0.15], { rot: [90, 0, 0], seg: 8, sides: 3 })); }
}
export function toyMouse(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; windup?: boolean } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(['#a9a9c4', '#f0b86a', '#8fc8c0', '#e8e0d0'], s), key = o.windup ?? s % 2 === 0; put(k, `mouse|${c}|${key}`, at, o, () => { mouseShape(k, c, key); hit(k, 0.9, 0.8, 1.5, [0, 0, 0], ON_CLOTH); });
}
/** A mouse on a string, swinging from `at`. */
function dangling(k: TrackKit, at: V3, len: number, c: Hex, speed = 1.1): void {
  moving(k, 'dangling', { at, turn: (t, q) => { q.setFromAxisAngle(Xaxis, Math.sin(t * speed * 1.7) * 0.2).multiply(new Quaternion().setFromAxisAngle(Zaxis, Math.sin(t * speed + 1) * 0.28)); }, build: () => { k.add(bar([0, 0, 0], [0, -len, 0], 0.045, 0.045, 5), paint(CREAM)); k.group({ at: [0, -len - 1.35, 0.32], rot: [-82, 0, 0], scale: 0.85 }, () => mouseShape(k, c)); } });
}
const SCRATCH: SurfSpec = { type: 'scratch', foot: 'wood' };
/** A sisal post from y0 to y1 that cats can climb, frayed where it has been used most (`plain`: in the back, nobody looks). */
function post(k: TrackKit, x: number, z: number, y0: number, y1: number, r: number, c: Hex, plain = false): void {
  hitRound(k, r, y1 - y0, [x, y0, z], SCRATCH, 10); k.cyl(r, y1 - y0, sisal(undefined, [x, y0, z], { sides: plain ? 9 : 11, open: true })); if (plain) return; k.lathe([[r + 0.13, 0], [r + 0.13, 0.38], [r - 0.04, 0.45]], paint(c, [x, y0, z], { sides: 11 })); k.lathe([[r - 0.04, -0.45], [r + 0.13, -0.38], [r + 0.13, 0]], paint(c, [x, y1, z], { sides: 11 }));
  for (let i = 0; i < 6; i++) { const y = lerp(y0 + 1, Math.min(y1 - 0.8, y0 + 5), i / 5), a = i * 67; k.add(stroke([[0, 0], [0.08, 0.28], [0.26, 0.48]], 0.08), paint('#f3dcae', [x + Math.sin(a / 57.3) * r, y, z + Math.cos(a / 57.3) * r], { rot: [22, a, i * 40] })); }
}
/** Climbable: `h` to the underside of its board, 9.7 to the tips of its ears. A mouse dangles from the top. */
export function scratchingPost(k: TrackKit, at: V3, o: PropOpts & { h?: number; color?: Hex } = {}): void {
  const s = seedOf(k, at, o), h = o.h ?? 8, c = o.color ?? vary(['#e8694f', '#4fa9ab', '#a78bd0', '#e8a13a'], s);
  put(k, `post|${h}|${c}`, at, o, () => { k.add(soft(5, 0.6, 5, 0.25), carpet(c)); hit(k, 5, 0.6, 5, [0, 0, 0], ON_CLOTH); post(k, 0, 0, 0.6, h, 0.75, CREAM); k.add(soft(3.4, 0.55, 3.4, 0.22), carpet(c, [0, h, 0])); hit(k, 3.4, 0.55, 3.4, [0, h, 0], ON_CLOTH); k.group({ at: [0, h + 0.5, 0] }, () => ears(k, [0, 0, -1.2], 1.05, 1.15, c, { tilt: 6, yaw: 0 })); k.extrude(grow(FISH, 0.66), 0.14, paint(BUTTER, [-1.35, 0.72, 1.35], { rot: [-90, 24, 0] })); });
  inPlace(k, at, o, () => dangling(k, [1.35, h, 1.35], h * 0.42, '#a9a9c4'));
}

/** 20 high on a 10.5 by 9 base. Steps at 5 (right), 10 (left, the roof of the cubby), 14.6 (right) and 19 (left, a nest). The hole in the cubby goes right through, front to back, 3.6 wide. `ramp` adds a slope up to the first step, 8.6 long, in front. */
export function catTree(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; accent?: Hex; ramp?: boolean; cat?: boolean } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(['#4fa9ab', '#e8694f', '#a78bd0'], s), c2 = o.accent ?? vary(['#ffd08a', '#fff0d6', '#ffc0b0'], s, 1), ramp = !!o.ramp;
  put(k, `cattree|${c}|${c2}|${ramp}`, at, o, () => {
    const board = (x: number, y: number, z: number, w: number, d: number, t: Hex): void => { k.extrude(roundRect(w, d, 0.8, 2), 0.5, carpet(t, [x, y - 0.25, z], { rot: up })); hit(k, w, 0.5, d, [x, y - 0.5, z], ON_CLOTH); };
    k.add(soft(10.5, 0.9, 9, 0.3), carpet(c2)); hit(k, 10.5, 0.9, 9, [0, 0, 0], ON_CLOTH); post(k, 3.4, -2.6, 0.9, 4.5, 0.75, c, true); post(k, 3.4, 0.3, 5, 14.1, 0.75, c); post(k, 3.6, 2.2, 0.9, 4.5, 0.75, c); post(k, -4.4, -2.7, 0.9, 5, 0.75, c, true); post(k, -3.2, 0.3, 10.1, 18.5, 0.75, c); /* the long ones stand near a front edge: who climbs them comes out on top, not under the board */ post(k, -4.2, 2.5, 0.9, 5, 0.75, c); post(k, -0.4, 2.5, 0.9, 5, 0.6, c); post(k, -0.4, -2.6, 0.9, 5, 0.6, c, true);
    board(3, 5, 0.3, 5, 6.6, c); board(2.9, 14.6, -0.9, 5.2, 5, c); const X = -2.4, hole = oval(1.8, 1.8, 16).map(([x, y]): P2 => [x, y + 2.15]);
    board(X, 5.3, 0, 5.6, 6.8, c2); for (const z of [-3.05, 3.05]) k.extrude([[-2.7, 0], [2.7, 0], [2.7, 4.3], [-2.7, 4.3]], 0.3, carpet(c, [X, 5.3, z], { holes: [hole] })); for (const q of [-1, 1]) k.lathe([[2.14, 0], [2.06, 0.16], [1.78, 0.16]], paint(c2, [X, 7.45, q * 3.2], { rot: [q * 90, 0, 0], sides: 16 })); for (const q of [-1, 1]) k.box(0.3, 4.3, 5.8, carpet(c, [X + q * 2.55, 5.3, 0]));
    for (const q of [-1, 1]) hit(k, 0.75, 4.3, 6.4, [X + q * 2.4, 5.3, 0], ON_CLOTH); hit(k, 5.4, 0.55, 6.4, [X, 9.1, 0], ON_CLOTH); board(X, 10.1, 0, 5.9, 7.1, c2); k.group({ at: [X, 10.1, 3.1] }, () => { ears(k, [0, -0.05, 0], 1.85, 1.35, c, { tilt: 4, yaw: 0 }); });
    k.lathe([[0, 0], [2.3, 0], [2.85, 0.4], [2.95, 1.1], [2.7, 1.5], [2.35, 1.2], [2.2, 0.55], [0, 0.45]], carpet(c, [-3.2, 18.5, -1.2], { sides: 16 })); k.add(disc(2.28, 16), cloth('knit', c2, [-3.2, 19.02, -1.2], { rot: up })); hitRound(k, 2.8, 0.6, [-3.2, 18.5, -1.2], ON_CLOTH, 12);
    k.add(pipe([[5.2, 14.4, 1.2], [5.4, 13.4, 1.3], [5.35, 12.8, 1.3]], 0.05, { sides: 4 }), paint(CREAM)); yarnShape(k, [5.35, 11.68, 1.3], 0.62, RED, 9);
    if (ramp) { const a = Math.atan2(4.95, 8.6), L = Math.hypot(4.95, 8.6); k.group({ at: [3, 0.02, 3.5 + 8.6], rot: [(a * 180) / Math.PI, 0, 0] }, () => { k.box(3, 0.4, L, sisal(undefined, [0, -0.4, -L / 2])); hit(k, 3, 0.4, L, [0, -0.4, -L / 2], ON_WOOD); for (const q of [-1, 1]) k.box(0.25, 0.55, L, paint(c, [q * 1.6, -0.45, -L / 2])); for (let i = 1; i < 6; i++) k.box(3, 0.1, 0.22, paint(c2, [0, 0, (-L * i) / 6])); }); }
  });
  inPlace(k, at, o, () => dangling(k, [1.4, 14.1, 1.3], 2.4, '#e8e0d0', 0.9)); if (o.cat) sleeper(k, at, o, [-3.2, 19, -1.2], 30);
}

/** A round nest shaped like a cat's head, 6.4 across, fast asleep itself. `cat`: occupied. */
export function catBed(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; pad?: Textile; cat?: boolean; bounce?: number } = {}): void {
  const s = seedOf(k, at, o), c = o.color ?? vary(['#e8694f', '#6d7fc4', '#4fa9ab', '#e8a13a'], s), pad = o.pad ?? vary(['dots', 'knit', 'fabric'] as const, s, 1);
  const low = (a: number): number => 1 - 0.36 * Math.max(0, Math.cos(a)) ** 2, puff = (a: number): number => 0.13 * Math.abs(Math.cos((a / TAU) * 10 * Math.PI)) ** 0.6; // ten puffs, lower in front so that one can climb in
  const rim = (a: number, b: number, up1 = 0): V3 => { const p = puff(a), R = 2.4 + (0.78 + p) * Math.cos(b) + up1, y = 0.8 + (0.85 + p) * Math.sin(b); return [Math.sin(a) * R, Math.max(0, y > 0.6 ? 0.6 + (y - 0.6) * low(a) : y), Math.cos(a) * R]; };
  const padAt = (x: number, z: number, y = 0): V3 => [x, y + 0.5 + 0.22 * Math.cos(Math.min(1, Math.hypot(x, z) / 2.15) * Math.PI * 0.5), z];
  put(k, `catbed|${c}|${pad}|${o.bounce}`, at, o, () => {
    for (let i = 0; i < 10; i++) k.add(sheet(4, 7, (u, v) => rim(((i + u - 0.5) / 10) * TAU, -1.25 + v * 4.75), 1.7, 4), cloth('fabric', c, undefined, { id: 0.3 + 0.12 * (i % 2) }));
    k.add(lay(sheet(20, 3, (u, v) => { const a = u * TAU, r = 2.15 * (1 - v); return padAt(Math.sin(a) * r, Math.cos(a) * r); })), cloth(pad, '#ffd48a')); for (const [x, z, a, b] of [[0, 0.42, 0.78, 0.62], [-0.98, -0.3, 0.3, 0.38], [-0.36, -0.82, 0.32, 0.4], [0.36, -0.82, 0.32, 0.4], [0.98, -0.3, 0.3, 0.38]]) k.add(warp(dice(flat(oval(a, b, 10)), 0.5, true), (p, q, d) => padAt(x + p, z - q, d + 0.02)), paint('#f08a6c')); // a paw print to lie on
    decals(k, face('sleep', { nose: '#ff9d94', whiskers: true }).map(([a, b, d]): Decal => [warp(dice(a, 0.25, true), (x, y, z) => { const t = (x * 1.5) / 3.2, Y = 0.72 + y * 1.2, y0 = Y > 0.6 ? 0.6 + (Y - 0.6) / low(t) : Y; return rim(t, Math.asin(Math.max(-1, Math.min(1, (y0 - 0.8) / (0.85 + puff(t))))), z); }), b, d]), [0, 0, 0], { lift: 0.02 });
    ears(k, [0, 1.45, -2.3], 1.35, 1.35, c, { mat: brush('fabric'), tilt: 18, yaw: 16 }); hitRound(k, 2.4, 0.62, [0, 0, 0], o.bounce ? { type: 'bounce', power: o.bounce, foot: 'cloth' } : ON_CLOTH, 10);
    k.add(warp(G.lathe([[3.12, 0], [3.05, 1.1], [2.5, 1.68], [1.9, 1.2], [1.7, 0.55]], { sides: 10 }), (x, y, z) => [x, y > 0.6 ? 0.6 + (y - 0.6) * (1 - 0.68 * Math.max(0, z / Math.hypot(x, z)) ** 2) : y, z]), { mat: 'p-home-paint', only: 'collision', surf: ON_CLOTH }); // in front below 1, so that a running cat steps in by itself
  });
  if (o.cat) sleeper(k, at, o, [0, 0.7, 0], 20);
}

/** 3.2 across. `name` is written on the front, otherwise there is a fish. */
export function foodBowl(k: TrackKit, at: V3, o: PropOpts & { fill?: 'kibble' | 'water' | 'milk' | 'empty'; color?: Hex; name?: string } = {}): void {
  const s = seedOf(k, at, o), fill = o.fill ?? vary(['kibble', 'milk', 'water'] as const, s), c = o.color ?? vary([RED, '#5e90dc', TEAL, MUSTARD], s, 1), named = !!o.name;
  put(k, `foodbowl|${fill}|${c}|${named}`, at, o, () => {
    k.lathe([[0, 0], [1.5, 0], [1.56, 0.1], [1.3, 0.92], [1.2, 0.98], [1.1, 0.9], ...(fill === 'empty' ? [[0.95, 0.5], [0, 0.42]] : [[1, 0.7]]) as P2[]], gloss(c, undefined, { sides: 20 })); k.lathe([[1.585, 0.05], [1.535, 0.24]], gloss(CREAM, undefined, { sides: 20 })); if (fill !== 'kibble' && fill !== 'empty') k.add(disc(1.08, 20), gloss(fill === 'milk' ? WHITE : '#8fd6ee', [0, 0.82, 0], { rot: up }));
    if (fill === 'kibble') { k.lathe([[1.1, 0.8], [0.75, 1.06], [0, 1.28]], paint('#a8683a', undefined, { sides: 12 })); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 0.1 + 0.235 * Math.sqrt(i); k.extrude(i % 5 === 0 ? grow(MORSEL, 0.24) : i % 3 === 1 ? [[0.17, 0], [0, 0.17], [-0.17, 0], [0, -0.17]] : oval(0.16, 0.16, 5), 0.13, paint(vary(['#d99a52', '#c97f3f', '#e8694f', '#e8b04f'], i), [Math.cos(a) * q, 1.3 - q * q * 0.36, Math.sin(a) * q], { rot: [-90 + q * 28 * Math.sin(a), i * 50, q * 22 * Math.cos(a)] })); } }
    if (named) k.extrude(roundRect(1.72, 0.7, 0.2), 0.5, gloss(CREAM, [0, 0.5, 1.2], { rot: [-14, 0, 0] })); // the plaque
    else for (const y of [0, 180]) decals(k, [[flat(grow(FISH, 0.44)), CREAM], [moved(disc(0.045, 6), 0.26, 0.05), c]], [0, 0.54, 0], { on: [[[1.56, 0.1], [1.3, 0.92]], 20], rot: y }); hitRound(k, 1.4, 0.95, [0, 0, 0], ON_TILE, 10);
  });
  if (named) label(k, at, o, { at: [0, 0.505, 1.435], rot: [-14, 0, 0], size: [1.56, 0.56], text: o.name, fg: c, bg: CREAM, shape: 'round' });
}

/** Feathers on a spring, 5.5 high, never quite still. */
export function featherToy(k: TrackKit, at: V3, o: PropOpts & { color?: Hex } = {}): void {
  const c = o.color ?? vary([RED, TEAL, MUSTARD], seedOf(k, at, o));
  put(k, `feather|${c}`, at, o, () => { // the foot is a fat mouse, and it does not enjoy its work
    k.add(warp(G.sphere(1, { seg: 16, part: 0.5 }), (x, y, z) => [x * 1.15 * (1 - 0.2 * Math.max(0, z)), y * 0.78, z * (z > 0 ? 1.5 : 1.2)]), gloss(c, undefined, { id: 0.3 })); for (const q of [-1, 1]) k.group({ at: [q * 0.72, 0.62, 0.42], rot: [-8, q * 26, -q * 24] }, () => { k.cyl(0.46, 0.13, gloss(c, [0, 0.3, -0.065], { rot: [90, 0, 0], sides: 12 })); k.add(disc(0.31, 11), paint(PINK, [0, 0.3, 0.08])); });
    decals(k, face('smug', { nose: c, whiskers: true }).map(([a, b, d]): Decal => [warp(a, (x, y, z) => [x, y + 0.3, z]), b, d]), [0, 0, 0], { ball: [1.0, 0.78, 1.42], scale: 0.62, lift: 0.05 }); k.ball(0.15, gloss(ROSE, [0, 0.24, 1.47], { seg: 8 })); k.add(pipe([[0, 0.12, -1.1], [0.2, 0.08, -1.6], [-0.2, 0.08, -2.1], [0.3, 0.08, -2.5]], (t) => 0.1 - 0.04 * t, { sides: 5, step: 0.3 }), paint(ROSE)); hitRound(k, 1.1, 0.7, [0, 0, 0], ON_TILE, 8);
  });
  inPlace(k, at, o, () => moving(k, 'feather', { at: [0, 0.6, 0], turn: (t, q) => { const b = Math.max(0, Math.sin(t * 0.8)) ** 3; q.setFromAxisAngle(Xaxis, Math.sin(t * 7.3) * (0.05 + 0.16 * b)).multiply(new Quaternion().setFromAxisAngle(Zaxis, Math.sin(t * 5.9 + 1) * (0.06 + 0.2 * b))); }, build: () => {
    k.add(pipe(Array.from({ length: 31 }, (_, i): V3 => { const a = (i / 30) * TAU * 5; return [Math.sin(a) * 0.3, (i / 30) * 2.6, Math.cos(a) * 0.3]; }), 0.055, { sides: 5, step: 0.3 }), metal(STEEL)); k.ball(0.34, paint(c, [0, 2.85, 0], { seg: 10 })); k.torus(0.3, 0.06, metal(GOLD, [0, 2.62, 0], { seg: 10, sides: 5 }));
    const plume = [[0, 2.1, '#ff8f7a'], [58, 1.7, BUTTER], [-52, 1.75, '#7fc8e0'], [24, 1.35, LILAC], [-24, 1.4, '#a8d88f']] as const; plume.forEach(([a, l, t], i) => k.group({ at: [0, 3.0, 0], rot: [0, i * 72, 0] }, () => k.group({ rot: [0, 0, -a] }, () => { k.add(sheet(2, 5, (u, v) => { const w = 0.3 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.1)) ** 0.7, x = (u - 0.5) * 2; return [x * w + 0.22 * v * v, l * v, 0.1 * Math.abs(x) + 0.12 * Math.sin(v * 3)]; }), sheer(t)); k.add(sheet(1, 4, (u, v) => [(u - 0.5) * 0.05 + 0.22 * v * v, l * v * 0.95, 0.02 + 0.12 * Math.sin(v * 3)]), sheer(CREAM)); })));
  } }));
}

/** 2.8 high. The goldfish has noticed what everyone else in this game is. */
export function goldfishBowl(k: TrackKit, at: V3, o: PropOpts & { color?: Hex; sign?: boolean } = {}): void {
  const c = o.color ?? '#ff8f2e', Y = 1.45, R = 1.5;
  put(k, 'fishbowl', at, o, () => {
    k.lathe([[0, 0], [0.86, 0], [0.92, 0.1], [0.7, 0.24], [0, 0.26]], gloss('#8fcfe6', undefined, { sides: 16 })); k.lathe([[0.7, 0.2], [1.05, 0.42], [1.02, 0.55], [0.5, 0.68], [0, 0.72]], paint('#f0c98a', undefined, { sides: 14 })); for (let i = 0; i < 7; i++) k.ball(0.15, paint(vary([ROSE, TEAL, MUSTARD, CREAM], i), [Math.sin(i * 2.4) * (0.4 + i * 0.08), 0.64 - i * 0.014, Math.cos(i * 2.4) * (0.4 + i * 0.08)], { seg: 6, part: 0.5 }));
    for (const [x, z, l] of [[-0.62, -0.42, 1.25], [-0.42, -0.6, 0.95], [-0.8, -0.25, 0.8]]) k.add(sheet(1, 5, (u, v) => [x + (u - 0.5) * 0.17 * (1 - v * 0.7) + 0.1 * Math.sin(v * 7 + x * 9), 0.55 + l * v, z]), leaf(LEAF)); k.lathe([[0.8, 0.2], [1.25, 0.6], [R, 1.15], [R, 1.75], [1.27, 2.3], [0.98, 2.62]], clear(undefined, undefined, { sides: 18 })); k.lathe([[0.98, 2.58], [1.12, 2.68], [1.1, 2.82], [0.96, 2.8]], gloss('#c9eef9', undefined, { sides: 18 }));
    k.lathe([[1.3, 2.14], [1.36, 2.19], [1.3, 2.24]], gloss('#6fc3e2', undefined, { sides: 18 })); for (const [a, l] of [[112, 34], [80, 12]]) k.add(wrap(stroke(Array.from({ length: 7 }, (_, i): P2 => [0, (i / 6) * (l / 34) * 0.95]), 0.17), R + 0.02), paint(WHITE, [0, 1.0 + (34 - l) * 0.012, 0], { rot: a + 180 })); hitRound(k, 1.35, 2.8, [0, 0, 0], ON_TILE);
  });
  if (o.sign ?? true) { inPlace(k, at, o, () => k.deco(() => { k.add(bar([0.72, 0.5, 0.06], [0.72, 1.3, 0.06], 0.045), paint(OAK)); k.extrude(roundRect(0.92, 0.46, 0.05, 1), 0.07, paint('#f0d9a8', [0.7, 1.42, 0.1], { rot: [0, 8, -6] })); })); label(k, at, o, { at: [0.705, 1.42, 0.145], rot: [0, 8, -6], size: [0.84, 0.38], text: 'HELP', fg: RED, bg: '#f7e8c4' }); }
  inPlace(k, at, o, () => moving(k, 'goldfish', { at: [-0.42, Y, 0.2], turn: (t, q, p) => { q.setFromAxisAngle(Yaxis, Math.sin(t * 0.6) * 0.75).multiply(new Quaternion().setFromAxisAngle(Zaxis, Math.sin(t * 5) * 0.05)); p.set(Math.sin(t * 0.6) * 0.2, Math.sin(t * 1.9) * 0.09, 0); }, build: () => {
    k.add(warp(G.sphere(0.46, { seg: 12 }), (x, y, z) => [x * 0.86, y * (0.96 - 0.12 * z), z * 1.08]), gloss(c, undefined, { id: 0.3 })); k.add(warp(G.sphere(0.3, { seg: 8 }), (x, y, z) => [x * 0.95, y, z]), gloss('#ffd9a0', [0, -0.19, 0.12])); k.add(flat([[-0.06, 0], [0.06, 0], [0.42, 0.46], [0.12, 0.34], [0, 0.55], [-0.12, 0.34], [-0.42, 0.46]]), sheer('#ffb35c', [0, 0, -0.42], { rot: [-78, 0, 0] })); k.add(flat([[-0.3, 0], [0.25, 0], [0.1, 0.34], [-0.25, 0.26]]), sheer('#ffb35c', [0, 0.4, 0], { rot: 90 })); for (const q of [-1, 1]) k.add(leafShape(0.42, 0.15, 0.1, 2), sheer('#ffb35c', [q * 0.36, -0.12, 0.02], { rot: [10, q * 105, 0] }));
    for (const q of [-1, 1]) { k.ball(0.2, gloss(WHITE, [q * 0.21, 0.13, 0.36], { seg: 9 })); k.ball(0.06, paint(INK, [q * 0.21 - q * 0.03, 0.12, 0.545], { seg: 6 })); k.add(stroke([[q * 0.36, 0], [q * 0.2, 0.07], [q * 0.08, 0.17]], 0.06), paint(INK, [0, 0.36, 0.47], { rot: [-20, 0, 0], id: 0.02 })); } k.torus(0.075, 0.035, paint(ROSE, [0, -0.13, 0.49], { rot: [90, 0, 0], seg: 8, sides: 4 }));
  } }));
}
