// What the track kit needs to know about each texture. DOM-free: the painters live in textures.ts.
import type { FootSound, Hex, TexName } from '../core/types.ts';

/** The seven yarns of the 'rainbow' texture from U = 0 to 1, for matching strands, rails and balls of yarn. */
export const RAINBOW: readonly Hex[] = ['#ff5d6c', '#ff9a3d', '#ffd84a', '#6fd673', '#45bdf0', '#6f7df2', '#d06be8'];

export interface TexInfo {
  /** World units covered by one tile when a material does not say. A cat's shoulder is 1 unit high. */
  scale: number;
  foot: FootSound;
  /** What the colours mean, and which way the pattern runs. Every colour but the first is optional. */
  about: string;
}

/** Everything is painted with +V up and +U to the right, as on a wall; on floors V runs away from you. */
export const TEX_INFO: Record<TexName, TexInfo> = {
  // floors
  planks: { scale: 10, foot: 'wood', about: 'Floorboards along U, 8 rows. color wood, color2 gaps' },
  parquet: { scale: 12, foot: 'wood', about: 'Herringbone blocks. color wood, color2 gaps' },
  tiles: { scale: 14, foot: 'tile', about: '4 x 4 glazed tiles. color tile, color2 grout, color3 paints a cat on one and a fish on another (all plain if left out)' },
  checker: { scale: 14, foot: 'tile', about: '4 x 4 chequered lino. color and color2 tiles, color3 grout' },
  hextiles: { scale: 5, foot: 'tile', about: 'Small hexagons with the odd flower. color tile, color2 grout, color3 flowers' },
  terrazzo: { scale: 6, foot: 'tile', about: 'Polished chips. color ground, color2 and color3 chips' },
  marble: { scale: 8, foot: 'tile', about: '2 x 2 slabs. color stone, color2 veins, color3 seams' },
  tatami: { scale: 9, foot: 'cloth', about: 'Rush mats in the 4.5-mat pinwheel. color rush, color2 cloth border' },
  // masonry
  brick: { scale: 4.8, foot: 'stone', about: '6 bricks x 16 courses. color brick, color2 mortar' },
  cobble: { scale: 5.5, foot: 'stone', about: 'Rounded cobbles. color stone, color2 gaps' },
  stoneblocks: { scale: 8, foot: 'stone', about: 'Castle ashlar of mixed sizes. color stone, color2 joints, color3 the moss in them' },
  sandstone: { scale: 8, foot: 'stone', about: 'Big worn blocks, pitted. color stone, color2 joints, color3 the darker layers in some of them' },
  concrete: { scale: 8, foot: 'stone', about: 'Cast slabs somebody walked over too early. color slab, color2 joints, color3 paw prints' },
  plaster: { scale: 9, foot: 'stone', about: 'Old limewash, brushed on and flaking a little. color wash, color2 bricks where more has come down (an intact wall if left out), color3 the undercoat in the chips' },
  asphalt: { scale: 10, foot: 'stone', about: 'Quiet road surface. color asphalt, color2 tar in the cracks, color3 grit' },
  // roofs and metal
  shingles: { scale: 5, foot: 'wood', about: 'Shingles, courses along U, hanging toward -V. color wood, color2 gaps, color3 a few replaced ones' },
  rooftiles: { scale: 4.5, foot: 'tile', about: 'Round clay tiles running down -V. color clay, color2 channels, color3 a few old pale ones' },
  thatch: { scale: 5, foot: 'leaves', about: 'Straw courses hanging toward -V. color straw, color2 shadow under the hem' },
  corrugated: { scale: 5, foot: 'metal', about: '8 ridges along V. color sheet, color2 rust' },
  metalplate: { scale: 5, foot: 'metal', about: '2 x 2 riveted plates. color metal, color2 stencilled marks (none if left out), color3 rust runs' },
  grate: { scale: 4, foot: 'metal', about: 'Walkway grating, bars along V. color metal, color2 the dark below' },
  girder: { scale: 4, foot: 'metal', about: 'Riveted lattice beam along U, one beam high. color paint, color2 dark between the braces, color3 primer' },
  // walls
  shoji: { scale: 10, foot: 'paper', about: 'Paper screens. color paper, color2 wood, color3 shadows behind the paper' },
  wallpaper: { scale: 6, foot: 'paper', about: 'Damask with cats. color ground, color2 pattern, color3 accents' },
  panelling: { scale: 10, foot: 'wood', about: 'Wainscot panels, one tile high. color wood, color2 lines' },
  windows: { scale: 32, foot: 'stone', about: 'City facade, 4 windows x 3 floors, somebody home in most of them; other colours, other tenants (after dark see litWindows). color wall, color2 window light, color3 frames' },
  shutters: { scale: 24, foot: 'stone', about: 'Old-town facade, 3 windows x 2 floors; other colours, other tenants (after dark see litWindows). color wall, color2 window light, color3 shutters' },
  // soft things
  carpet: { scale: 5, foot: 'carpet', about: 'Cut pile, freshly vacuumed. color pile, color2 a trellis of small flowers (plain if left out)' },
  rug: { scale: 7, foot: 'carpet', about: 'Kilim, bands along U: diamonds, cats, fish. color field, color2 diamond band, color3 fish band' },
  sisal: { scale: 4, foot: 'cloth', about: 'Scratching-post rope wound along U: claws welcome here. color rope, color2 gaps' },
  fabric: { scale: 4, foot: 'cloth', about: 'Linen. color cloth, color2 threads' },
  gingham: { scale: 5, foot: 'cloth', about: '4 x 4 picnic checks. color check, color2 cloth' },
  stripes: { scale: 5, foot: 'cloth', about: '4 awning stripes along V. color and color2 stripes, color3 a pinstripe (none if left out)' },
  dots: { scale: 5, foot: 'cloth', about: 'Polka dots printed slightly off register. color cloth, color2 dots, color3 their echo' },
  plaid: { scale: 6, foot: 'cloth', about: 'Tartan, 2 x 2 repeats. color ground, color2 broad bands, color3 fine lines' },
  knit: { scale: 5.5, foot: 'yarn', about: 'Stocking stitch, wales along V. color wool; color2 and color3 knit in cats, hearts and bands (plain if left out)' },
  yarn: { scale: 5, foot: 'yarn', about: 'Wound yarn, for balls and skeins. color wool' },
  leather: { scale: 5, foot: 'cloth', about: 'Buttoned upholstery. color leather, color2 buttons' },
  rainbow: { scale: 14, foot: 'yarn', about: 'Seven knitted bands across U: set the scale to the road width. color tints all of them (white for pure)' },
  // nature
  grass: { scale: 7, foot: 'grass', about: 'Meadow seen from above. color grass, color2 blades, color3 flowers' },
  dirt: { scale: 7, foot: 'dirt', about: 'Trodden earth. color earth, color2 pebbles, color3 stray grass (none if left out)' },
  sand: { scale: 8, foot: 'sand', about: 'Wind ripples along U. color sand, color2 ripple shadows, color3 shells' },
  gravel: { scale: 4.5, foot: 'stone', about: 'Loose pebbles. color stone, color2 gaps' },
  bark: { scale: 7, foot: 'wood', about: 'Furrows along V: good to climb. color bark, color2 furrows, color3 moss (none if left out)' },
  leaves: { scale: 5, foot: 'leaves', about: 'Fallen leaves, several deep. color, color2 and color3 are the three kinds' },
  hedge: { scale: 8, foot: 'leaves', about: 'Clipped foliage. color leaves, color2 dark holes, color3 blossoms (none if left out)' },
  snow: { scale: 9, foot: 'snow', about: 'Drifts, a trail of prints, and the place where somebody landed. color snow, color2 shadows' },
  ice: { scale: 8, foot: 'glass', about: 'Frozen pond. color ice, color2 cracks, color3 the fish below' },
  pine: { scale: 9, foot: 'leaves', about: 'Needle sprays hanging toward -V. color needles, color2 fresh tips, color3 the depth' },
  water: { scale: 8, foot: 'water', about: 'Painted caustics. color water, color2 light lines' },
  rock: { scale: 8, foot: 'stone', about: 'Faceted cliff. color stone, color2 cracks' },
  // paper and print
  cardboard: { scale: 8, foot: 'paper', about: 'Parcel board, fluted along V. color board, color2 printed marks, color3 a strip torn open down to the corrugation (neither if left out)' },
  paper: { scale: 8, foot: 'paper', about: 'Good drawing paper: a few creases, a faint watermark. color paper' },
  notebook: { scale: 8, foot: 'paper', about: 'Ruled page with doodles. color paper, color2 rules, color3 margin' },
  newspaper: { scale: 9, foot: 'paper', about: 'The Daily Mews. color paper, color2 ink' },
  crayon: { scale: 7, foot: 'paper', about: 'Waxy scribble. color crayon, color2 the paper showing through' },
  books: { scale: 8, foot: 'wood', about: 'Two shelves of books per tile (a shelf is scale / 2 high), upright along V; other colours give another bookcase. color main bindings, color2 shelf wood, color3 gilding' },
  hieroglyphs: { scale: 9, foot: 'stone', about: 'Registers of cats and gods. color stone, color2 carving, color3 paint' },
  waves: { scale: 5, foot: 'paper', about: 'Seigaiha waves, crests toward +V. color water, color2 lines, color3 the odd gilded wave' },
  giftwrap: { scale: 5, foot: 'paper', about: 'Christmas paper with bells, fish and paws. color paper, color2 and color3 print' },
  poster: { scale: 12, foot: 'paper', about: 'A wall of torn posters. color wall, color2 and color3 main inks' },
  // glow and weird
  neongrid: { scale: 4, foot: 'neon', about: 'Glowing grid, 2 x 2. color ground, color2 lines' },
  circuit: { scale: 8, foot: 'neon', about: 'Circuit board. color board, color2 traces, color3 pads and chips' },
  stars: { scale: 14, foot: 'neon', about: 'Night sky. color night, color2 stars, color3 nebula' },
  scales: { scale: 4, foot: 'tile', about: 'Fish scales hanging toward -V. color scale, color2 lines, color3 the odd bright one' },
  arrows: { scale: 4, foot: 'neon', about: 'Boost chevrons pointing toward +V, 2 per tile. color pad, color2 chevrons' },
  hazard: { scale: 4, foot: 'metal', about: 'Diagonal warning stripes. color and color2 stripes' },
  clawmarks: { scale: 6, foot: 'wood', about: 'A surface that has seen some use. color base, color2 the scratches' },
  pawprints: { scale: 6, foot: 'stone', about: 'Tracks crossing every which way. color ground, color2 prints' },
  crates: { scale: 8, foot: 'wood', about: 'Crate sides, 2 by 2 per tile, each with its own cargo. color wood, color2 stencil, color3 corner irons (nails if left out)' },
};

/**
 * Switches the lights on behind the two facades, panes only. For MatSpec.glsl:
 *   { tex: 'windows', color: '#6f5a78', glsl: litWindows('windows') }
 * (An emissiveColor only finds what is painted in that one colour: blinds, curtains and fish tanks would stay dark.)
 */
export function litWindows(tex: 'windows' | 'shutters', strength = 1.4): string {
  // columns, rows, and the first window: left, top, width, height, and how far down its glazing bar sits; on a sheet of 512
  const [nx, ny, x, y, w, h, bar] = tex === 'windows' ? [4, 3, 31, 30, 66, 98, 35] : [3, 2, 55.33, 52, 60, 122, 37];
  const f = (v: number): string => v.toFixed(2);
  return `vec2 q = fract(vec2(uv.x, -uv.y)*vec2(${f(nx)},${f(ny)}))*vec2(${f(512 / nx)},${f(512 / ny)}) - vec2(${f(x)},${f(y)});
  float pane = step(2., q.x)*step(q.x, ${f(w - 2)})*step(3., q.y)*step(q.y, ${f(h - 2)})*step(2.8, abs(q.x - ${f(w / 2)}))*step(2.8, abs(q.y - ${f(bar + 2)}));
  emissive += albedo*pane*smoothstep(.13, .4, dot(albedo, vec3(.3,.59,.11)))*${f(strength)};`; // panes nobody lit are painted dark
}
