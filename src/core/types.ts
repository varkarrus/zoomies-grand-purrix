// ZOOMIES! Grand Purrix: the shared vocabulary.
//
// Everything that crosses a module boundary is typed here. This file is DOM-free and imports only types,
// so the simulation, the track kit and the command-line tools can all use it outside a browser.
//
// Conventions (see docs/ARCHITECTURE.md):
//   * Right-handed, Y up. A cat faces +Z in its own space; its LEFT is +X, its right is -X.
//   * 1 unit is roughly the height of a cat at the shoulder. A cat is ~1.7 long, ~1.0 at the shoulder,
//     ~1.35 to the ear tips. The world is giant compared to the cats.
//   * Steering, wall sides etc: -1 = left, +1 = right, from the cat's point of view.
//   * Times are seconds, speeds units/second, angles radians unless a name says `deg`.

import type { Quaternion, Vector3 } from 'three';

export type V3 = [number, number, number];
export type Hex = string; // '#rrggbb'

// ------------------------------------------------------------------------------------------------ input

/** One tick of player (or bot) intent. Buttons are "held" flags; the simulation finds the edges itself. */
export interface CatInput {
  throttle: number; // 0..1
  brake: number; // 0..1 (also reverse when stopped)
  steer: number; // -1 left .. +1 right
  jump: boolean; // leap / trick / wall-jump / vault; held while falling = glide
  drift: boolean; // claw-drift
  item: boolean; // use item (with brake held or stick back: throw/drop behind)
  zoomies: boolean; // unleash the Zoomies when the meter is full
  lookBack: boolean;
}

export const emptyInput = (): CatInput => ({
  throttle: 0, brake: 0, steer: 0, jump: false, drift: false, item: false, zoomies: false, lookBack: false,
});

// ------------------------------------------------------------------------------------------------- cats

export interface CatStats {
  /** All 1..5 (halves allowed). A roster entry should total 15. */
  speed: number;
  accel: number;
  handling: number;
  leap: number; // jump height, wall-run length, vault window
  weight: number; // bumping power; heavier cats also keep speed better downhill
}

export type CoatPattern =
  | 'solid' | 'tabby' | 'spotted' | 'rosettes' | 'tuxedo' | 'calico' | 'tortie' | 'points' | 'bicolor' | 'hairless'
  | 'cosmic' | 'gold' | 'cardboard' | 'ticked' | 'mitted' | 'princess' | 'costume';

/** Everything the procedural cat builder needs. Multipliers are around 1. */
export interface CatLook {
  size: number; // overall scale (0.82 munchkin .. 1.18 maine coon); gameplay hitbox is the same for all
  chonk: number; // belly / width
  legs: number; // leg length
  head: number; // head size
  ears: number; // ear size
  earFold: number; // 0 upright .. 1 folded
  snout: number; // 0.6 flat-faced .. 1.3 long-faced
  tail: number; // length
  tailFluff: number; // thickness
  /** How this one carries its tail, on top of what everybody does: higher, rolled up more, the tip hooked forward. */
  carry?: [number, number, number];
  fluff: number; // 0 hairless/sleek .. 1 magnificent ruff, cheeks and trousers
  coat: { pattern: CoatPattern; base: Hex; second: Hex; third?: Hex; belly?: Hex; socks?: Hex };
  eyes: { left: Hex; right?: Hex; sleepy?: number; angry?: number; /** Looks out of the corner of its eyes: + = to its left. */ aside?: number };
  nose: Hex;
  accessory?: string; // 'scarf' | 'bowtie' | 'goggles' | ... see src/cats/accessories.ts
  accessoryColor?: Hex;
  accessoryColor2?: Hex;
  scar?: boolean;
  /** Small one-off touches that make a face a character (see src/cats/). */
  quirks?: ('cowlick' | 'tornear' | 'kink' | 'lynx' | 'lashes' | 'liner' | 'smile' | 'paper' | 'googly' | 'biped' | 'sock' | 'locket' | 'tip' | 'upright' | 'fins')[]; // sock, locket, tip: one paw, a spot on the chest, the end of the tail in another colour; upright, fins: stands on two legs, has a fish's tail (src/cats/stars.ts)
}

export interface CatVoice {
  pitch: number; // 0.6 deep .. 1.6 squeaky
  formant: number; // vocal tract, 0.8 big .. 1.3 tiny
  rasp: number; // 0..1
}
/** Not a cat, and it can be heard (src/audio/pretender.ts). */
export interface HumanVoice extends CatVoice { human: true }

export interface CatDef {
  id: string;
  name: string;
  breed: string;
  tagline: string; // one funny line for the select screen
  stats: CatStats;
  voice: CatVoice | HumanVoice;
  look: CatLook;
  /** Absent = available from the start; otherwise the id of the unlock condition (see save.ts). */
  unlock?: string;
  unlockHint?: string;
  /** An act of its own (anim.ts) instead of the winner's dance. */
  win?: string;
}

/** What a cat is doing. Exactly one at a time. */
export type CatState =
  | 'ground' // running, drifting, braking
  | 'air' // leaping, falling, gliding, tricking
  | 'wallrun' // running along a wall
  | 'climb' // running straight up (or sliding down) a wall
  | 'mantle' // hauling itself over a ledge
  | 'rail' // trotting along a fence top, wire, branch...
  | 'stun' // spun out, launched, squashed, tangled
  | 'ride' // riding the roomba (autopilot)
  | 'launch' // in a cannon / tube / scripted flight
  | 'respawn'; // being put back on the track

export type StunKind = 'spin' | 'launch' | 'squash' | 'tangle' | 'pounce' | 'splat' | 'bonk';

/** Snapshot of the simulation that drives the procedural cat animation. Rebuilt every rendered frame. */
export interface CatAnimInput {
  state: CatState;
  stateTime: number; // seconds in the current state
  speed: number; // along the heading, units/s, can be negative
  speed01: number; // 1 = normal top speed, more when boosting
  steer: number; // smoothed, -1 left .. +1 right
  drift: number; // -1 drifting left, 0 no, +1 drifting right
  driftTier: number; // 0..3 charge reached (drift, wall-run)
  boost: number; // 0..1 how much boost is active
  zoomies: number; // 0..1 the Zoomies are active
  braking: boolean;
  vUp: number; // velocity along the cat's up axis
  airTime: number;
  glide: boolean; // spread-eagle parachute
  wallSide: number; // -1 wall on the left, +1 on the right, 0 none
  climbSpeed: number; // units/s while climbing, negative = sliding down
  mantle: number; // 0..1 progress of the ledge scramble
  mantlePerfect: boolean; // vaulting ("purrfect") instead of scrambling
  trick: number; // 0 none, else progress 0..1
  trickId: number; // which trick (0..3)
  stun: number; // 0 none, else progress 0..1
  stunKind: StunKind;
  /** Look target in the cat's own space, or null. Heads turn toward rivals, items, the camera... */
  look: Vector3 | null;
  mood: 'neutral' | 'happy' | 'angry' | 'smug' | 'sad' | 'panic' | 'sleepy';
  /** Set on podiums, menus and the start grid instead of racing states. */
  pose?: 'idle' | 'sit' | 'loaf' | 'wiggle' | 'win' | 'lose' | 'groom' | 'sleep' | 'wave' | 'cuddle' | 'boxed' | StarAct;
  /** For characters who sing and dance (k.star): beats of the music, and how far the mouth is open and drawn wide. */
  beat?: number; voice?: { open: number; wide: number };
}
/** What only characters on stage do (src/cats/staracts.ts); they can do all the poses above as well. */
export type StarAct = 'stand' | 'walk' | 'run' | 'dance' | 'sing' | 'talk' | 'shout' | 'point' | 'bow' | 'tiphat' | 'eat' | 'rise' | 'float' | 'swoop' | 'swim' | 'frozen' | 'whip' | 'juggle' | 'hang' | 'robot';

/** Visible statuses layered over the animation. */
export interface CatStatus {
  cone: number; // 0..1 cone of shame visible
  box: number; // 0..1 hiding in a cardboard box
  roomba: number; // 0..1 riding the robot vacuum
  tuna: number; // 0..1 golden tuna invincibility
  tangled: number; // 0..1 wrapped in yarn
  wet: number; // 0..1 just fell in water
  ghost: number; // 0..1 translucent (respawn grace, time-trial ghost)
  shade?: number; // 0..1 a dark shape with eyes: somebody you have not met yet
}

// ------------------------------------------------------------------------------------------------ items

export type ItemId =
  | 'kibble' // +3 kibble (what leaders mostly get)
  | 'catnip' // one speed burst
  | 'catnip3' // three speed bursts
  | 'hairball' // straight bouncing projectile, or dropped behind
  | 'yarn' // homing yarn ball that chases the cat ahead along the route
  | 'cucumber' // dropped behind; any cat that notices it leaps out of its skin
  | 'box' // cardboard box: blocks one hit
  | 'feather' // feather wand: one enormous leap
  | 'hiss' // shock wave: shoves neighbours, destroys projectiles
  | 'tuna' // golden can of tuna: invincible and fast
  | 'cone' // Cone of Shame for everybody ahead
  | 'reddot' // the Red Dot hunts down the leader
  | 'roomba'; // ride the robot vacuum on autopilot

export type EntityKind = 'hairball' | 'yarn' | 'cucumber' | 'reddot' | 'hiss';

/** An item loose in the world, owned by the simulation, drawn by the item view. */
export interface Entity {
  id: number; // unique per race
  kind: EntityKind;
  owner: number; // cat index
  target: number; // cat index or -1
  pos: Vector3;
  vel: Vector3;
  up: Vector3;
  age: number;
  life: number; // seconds left; removed at 0
  scale: number;
  dead: boolean;
}

// ----------------------------------------------------------------------------------------------- events

export type BoostKind = 'pad' | 'drift' | 'wall' | 'trick' | 'vault' | 'start' | 'slipstream' | 'item' | 'zoomies' | 'rail';

/** Things that just happened in the simulation. Sound, particles, HUD and camera all feed on these. */
export type SimEvent =
  | { t: 'countdown'; n: number } // 3, 2, 1
  | { t: 'go' }
  | { t: 'jump'; cat: number; kind: 'leap' | 'wall' | 'kick' | 'rail' | 'super' }
  | { t: 'land'; cat: number; impact: number; foot: FootSound } // impact 0..1
  | { t: 'drift-start'; cat: number; dir: number }
  | { t: 'drift-tier'; cat: number; tier: number }
  | { t: 'drift-end'; cat: number; tier: number }
  | { t: 'boost'; cat: number; kind: BoostKind; tier: number }
  | { t: 'wall-start'; cat: number; side: number }
  | { t: 'climb-start'; cat: number }
  | { t: 'ledge-cue'; cat: number; pos: Vector3; eta: number } // a ledge grab is coming up: show the timing ring
  | { t: 'mantle'; cat: number; perfect: boolean; pos: Vector3 }
  | { t: 'rail-on'; cat: number }
  | { t: 'rail-off'; cat: number }
  | { t: 'trick'; cat: number; id: number }
  | { t: 'trick-land'; cat: number; ok: boolean; idle?: boolean } // idle: landed, but it was a hop on flat road and earns nothing
  | { t: 'glide'; cat: number; on: boolean }
  | { t: 'bounce'; cat: number; power: number }
  | { t: 'bonk'; cat: number; force: number } // ran into a wall
  | { t: 'bump'; cat: number; other: number; force: number }
  | { t: 'hit'; cat: number; kind: StunKind; by: ItemId | 'hazard' | 'bump'; from: number }
  | { t: 'block'; cat: number } // the cardboard box took it
  | { t: 'portal'; cat: number; from: Vector3; to: Vector3; turn: Quaternion } // went in at `from`, came out at `to`, turned by `turn`
  | { t: 'carried'; cat: number; mover: number } // set down on something that takes it along
  | { t: 'splash'; cat: number; pos: Vector3 }
  | { t: 'fall'; cat: number; cut?: boolean } // cut: fetched because of a short cut that is none
  | { t: 'respawn'; cat: number }
  | { t: 'item-box'; cat: number; box: number }
  | { t: 'item-get'; cat: number; item: ItemId }
  | { t: 'item-use'; cat: number; item: ItemId }
  | { t: 'entity-pop'; kind: EntityKind; pos: Vector3 }
  | { t: 'kibble'; cat: number; index: number; pos: Vector3 }
  | { t: 'knock'; cat: number; index: number; pos: Vector3; kind: string } // knocked something off a shelf
  | { t: 'zoomies-ready'; cat: number }
  | { t: 'zoomies'; cat: number; on: boolean }
  | { t: 'overtake'; cat: number; place: number }
  | { t: 'lap'; cat: number; lap: number; time: number }
  | { t: 'final-lap'; cat: number }
  | { t: 'finish'; cat: number; place: number; time: number }
  | { t: 'out'; cat: number; place: number; left: number } // musical boxes: this one has a box now
  | { t: 'trigger'; cat: number; name: string };

// ----------------------------------------------------------------------------------- surfaces & materials

export type FootSound = 'wood' | 'tile' | 'stone' | 'grass' | 'dirt' | 'sand' | 'metal' | 'carpet' | 'paper' | 'glass'
  | 'snow' | 'water' | 'cloth' | 'yarn' | 'leaves' | 'neon' | 'keys'; // keys: of a piano. Every three units there is another one, and all of them go with what the band is playing

export type SurfType =
  | 'road' // default for everything solid: run, wall-run, climb, grab
  | 'rough' // off-road: slow
  | 'soft' // slightly slow, muffled (rugs, cushions, sand paths)
  | 'ice' // little grip
  | 'sticky' // gravity follows the surface: run up walls, on ceilings, round loops
  | 'slick' // no wall-running or climbing (glass, polished metal); ledges can still be grabbed
  | 'scratch' // sisal / bark / carpet walls: unlimited, faster wall-runs and climbs; the "go here!" sign
  | 'bounce' // trampoline, awning, cushion: `power` = launch speed (default 30)
  | 'boost' // boost pad: `power` = seconds of boost (default 1.1)
  | 'ramp' // leaping off it gives a super leap and an automatic trick
  | 'puddle' // slow, wet, undignified
  | 'water' // SPLASH: fished out and put back on the track
  | 'kill' // the void: put back on the track
  | 'ghost'; // visible, never collides

export interface SurfSpec {
  type: SurfType;
  power?: number;
  foot?: FootSound;
  oneWay?: boolean; // can be jumped through from below (shelves, branches, awnings)
  push?: V3; // conveyor belts, escalators, currents: carries whoever stands on it along at this velocity (world space, units/s)
  kick?: boolean; // a wall for kick turns: whoever leaps off it soon after touching it flies on like a ball off a cushion, as fast as before
  vein?: boolean; // type 'boost' on a wall: works for whoever runs along it
}

/** Painted, seamlessly tiling, procedurally generated textures (src/gfx/textures.ts). */
export type TexName =
  // floors & building materials
  | 'planks' | 'parquet' | 'tiles' | 'checker' | 'hextiles' | 'terrazzo' | 'marble' | 'concrete' | 'plaster' | 'asphalt'
  | 'brick' | 'cobble' | 'stoneblocks' | 'sandstone' | 'shingles' | 'rooftiles' | 'thatch' | 'corrugated' | 'metalplate' | 'grate'
  | 'girder' | 'tatami' | 'shoji' | 'wallpaper' | 'panelling' | 'windows' | 'shutters'
  // soft things
  | 'carpet' | 'rug' | 'sisal' | 'fabric' | 'gingham' | 'stripes' | 'dots' | 'plaid' | 'knit' | 'yarn' | 'leather'
  // nature
  | 'grass' | 'dirt' | 'sand' | 'gravel' | 'bark' | 'leaves' | 'hedge' | 'snow' | 'ice' | 'pine' | 'water' | 'rock'
  // paper & graphics
  | 'cardboard' | 'paper' | 'notebook' | 'newspaper' | 'crayon' | 'books' | 'hieroglyphs' | 'waves' | 'giftwrap' | 'poster'
  // glow & weird
  | 'neongrid' | 'circuit' | 'stars' | 'scales' | 'arrows' | 'hazard' | 'clawmarks' | 'pawprints' | 'crates' | 'rainbow';

export type ShadeModel =
  | 'toon' // cel-shaded, inked (default)
  | 'unlit' // flat colour, still inked
  | 'glow' // unlit + blooms: neon, lamps, screens
  | 'glass' // transparent with fresnel edge and highlights
  | 'water' // animated toon water with foam
  | 'holo'; // additive, transparent, scanlines: lasers, portals, light shafts

export interface MatSpec {
  color: Hex;
  color2?: Hex; // grout, gaps, stripes, second motif colour (each painter documents its use)
  color3?: Hex;
  tex?: TexName; // omit for flat, softly brushed gouache colour
  scale?: number; // world units covered by one texture tile (each texture has a sensible default)
  shade?: ShadeModel;
  emissive?: number; // 0..8; above ~1 it blooms
  emissiveColor?: Hex; // default: color
  spec?: number; // 0..1 cartoon highlight (tiles, metal, plastic)
  alpha?: number; // < 1 = transparent
  double?: boolean; // draw both sides (cloth, leaves, paper)
  ink?: number; // 0..1 how strongly this material is outlined (default 1)
  scroll?: [number, number]; // texture scroll in tiles per second (conveyors, waterfalls, boost arrows)
  sway?: number; // wind: horizontal sway in units at 1 unit above the object's base (plants, laundry)
  foot?: FootSound; // default guessed from tex
  /**
   * Optional GLSL that edits the surface before lighting, for one-off materials:
   *   void hook(inout vec3 albedo, inout vec3 emissive, inout float alpha, vec2 uv, vec3 wpos, vec3 n, float time)
   * Provide only the function BODY. `uv` is in tiles, helpers hash21/noise/fbm/hsv2rgb are available.
   */
  glsl?: string;
  /** Functions and constants of its own that `glsl` calls. */
  pars?: string;
}

// ------------------------------------------------------------------------------------------------ style

/** The look of a whole track. Every field has a default (src/gfx/style.ts); tracks override what they need. */
export interface StyleSpec {
  sky: {
    top: Hex; mid: Hex; bottom: Hex; // vertical gradient, `mid` sits at the horizon
    /** Optional features painted on the dome. */
    clouds?: { color: Hex; shadow: Hex; amount: number; speed?: number; style?: 'puffy' | 'streaks' | 'ukiyoe' | 'scribble' | 'painted' };
    stars?: { amount: number; color?: Hex; twinkle?: number };
    disc?: { dir: V3; size: number; color: Hex; glow: number; kind?: 'sun' | 'moon' | 'cateye' }; // size in radians
    /** Body of `vec3 sky(vec3 dir, vec3 base, float time)`; must `return` a colour. `base` is the result so far. */
    glsl?: string;
  };
  fog: { color: Hex; near: number; far: number; max?: number; height?: number; heightFade?: number };
  sun: { dir: V3; color: Hex; intensity: number; shadow: Hex; shadowStrength: number }; // dir points TO the sun
  ambient: { sky: Hex; ground: Hex; intensity: number };
  shade: {
    steps: number; // 2 = hard two-tone, 3 = softer three-tone, 0 = smooth
    softness: number; // width of the band transitions
    wobble: number; // hand-painted irregularity of the terminator
    hatch: 'none' | 'halftone' | 'crosshatch' | 'lines' | 'stipple' | 'woodgrain';
    hatchScale: number; // pixels at 1080p
    hatchStrength: number; // 0..1
    rim: number; rimColor?: Hex;
    ao: number; // 0..1 screen-space ambient occlusion strength
    brush: number; // 0..1 visible gouache brushwork on flat colours
  };
  ink: {
    color: Hex; width: number; // pixels at 1080p
    strength: number; // 0 = no outlines
    wobble: number; // hand-drawn irregularity, pixels
    boil: number; // redraws per second of the wobble, 0 = still
    depth: number; normal: number; id: number; // edge sensitivities, around 1
    glow?: number; // > 0 = neon outlines that bloom
    fadeNear?: number; fadeFar?: number; // distance fade
  };
  bloom: { strength: number; threshold: number; radius: number };
  grade: {
    exposure: number; contrast: number; saturation: number; temperature: number; // temperature -1 cold .. 1 warm
    tint?: Hex; vignette: number; paper: number; grain: number; chroma: number; // chroma = chromatic aberration
    posterize?: number; // colour levels, 0 = off
    /** Body of `vec3 post(vec3 col, vec2 uv, float time)`; must `return` a colour. */
    glsl?: string;
  };
  /** Fog that lies in the valley, that cats part and that closes behind them (src/gfx/fog.ts): `floor` = height of the ground, `top` = how high it stands, `density` 0.03, colours `lit`, `shade`, `glow`. */
  mist?: Partial<FogNumbers>;
  /** Up to four other looks of this track, as changes to this one, and which one is worn when. They melt into each other within `fade` (2.5) seconds. */
  looks?: Record<string, DeepPartial<Omit<StyleSpec, 'looks' | 'wear' | 'fade' | 'ambientFx' | 'onTwos'>>>;
  /** The name of a look, '' for the style itself; or [from, to, share 0..1] to be exactly between two of them. */
  wear?: (c: WearContext) => string | [from: string, to: string, share: number];
  fade?: number;
  /** Particles that always float around the camera. `look`: only while that look is worn ('' = the style itself). */
  ambientFx?: { kind: 'dust' | 'pollen' | 'leaves' | 'petals' | 'rain' | 'snow' | 'embers' | 'bubbles' | 'stars' | 'fireflies' | 'confetti' | 'glyphs' | 'yarnfluff'; amount: number; color?: Hex; look?: string }[];
  wind?: { dir: V3; strength: number };
  /** Drawn like television animation: whatever moves is a flat cel, the world behind it is a painting. Absent = off, and then no shader knows of it. With `onTwos` everything drawn by hand holds its drawings. */
  cel?: CelSpec;
  /** Stop-motion: animate cats and movers at this many poses per second (0 / absent = smooth). */
  onTwos?: number;
  /** The racers are giants, 0..1: the ground shakes and dust rises where they come down, windows light up, and paints may ask who is where (`uPaws`, `uSteps`). Absent = off. */
  giants?: number;
}

/** The numbers of the animated look. All of them melt from one look of a style into another. */
export interface CelSpec {
  world: Hex; fur: Hex; cloth: Hex; // what the paint is multiplied by where it lies in the shade: a colour, never grey
  deep: number; // how much more saturated paint gets in the shade, 0..1
  gloss: number; // strength of the hard highlights, 0..1
  paint: number; // how plainly the world shows the brush, 0..1
  edge: number; // width of the light along the edge of cats and things that faces the sun, 0..1
  dots: number; // how strongly the edge of a cast shadow near the camera breaks up into printed dots, 0..1
  line: number; // how much bolder racers and things are outlined than the scenery (ink.width)
  brush: number; // size of the brush the lines are drawn with: 1 = the usual fine pen, a line of 2 pixels and more wants 1.4 and up
  swell: number; // how much a line swells and tapers, 0..1
  glow: number; // light that shines through the cel: a warm halo round everything bright, 0..1
  film: number; // grain and the colours of a print, 0..1
  streaks: number; // the background turns into streaks at top speed, 0..1
  rays: number; // flat rays round the sun's disc (sky.disc) in a painted sky, 0..1
  stretch: number; // how far a drawing of a cat is stretched when it takes off, lands or is hit, 0..1. The one number that does not melt: it belongs to the race, not to a view
}

/** What a look may depend on. Every view has its own: `lap` and `s` belong to the cat it shows. */
export interface WearContext { t: number; /** The lap of the cat in this view, from 1. */ lap: number; laps: number; /** The leader's lap. */ lead: number; /** Seconds since the leader began the final lap, or -1. */ finalT: number; /** Units this cat has come in its lap. */ s: number; /** How much of the race the leader has behind him, 0..1. */ race: number }
export interface FogNumbers {
  floor: number; low: number; top: number; density: number; foot: number; swell: number; swellSize: number; wisp: number; wispSize: number; patch: number; bank: number; box: [x: number, z: number, w: number, d: number];
  close: number; reach: number; vault: number; drift: number; fray: number; lit: string; shade: string; glow: string; shafts: number; far: number; steps: number; grain: number; clear: number;
}

export type DeepPartial<T> = T extends (infer U)[] ? U[] : T extends (...a: never[]) => unknown ? T : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

// ---------------------------------------------------------------------------------------------- geometry

/** Indexed triangles. `uv` is in WORLD UNITS (materials divide by their `scale`). */
export interface GeoData {
  position: Float32Array;
  normal: Float32Array;
  uv: Float32Array;
  color: Float32Array; // rgb multiplier per vertex (tint, baked shading), default 1,1,1
  id: Float32Array; // outline id 0..1 per vertex: neighbours with different ids get an ink line between them
  index: Uint32Array;
}

export interface MeshPart { mat: string; geo: GeoData }

/** Many copies of one prop, drawn instanced. */
export interface InstancedProp {
  parts: MeshPart[];
  matrices: Float32Array; // 16 per instance
  tints?: Float32Array; // rgb per instance
  castShadow?: boolean;
}

/** A light. Tracks have one sun (StyleSpec) and any number of these; the nearest dozen are active. */
export interface LightData {
  pos: V3; color: Hex; intensity: number; radius: number;
  flicker?: 'candle' | 'neon' | 'pulse' | 'disco'; phase?: number;
  mover?: number; // attached to this mover (pos is then local)
  look?: string; // burns only while this look of the style is worn
}

/** Text or a picture painted at runtime on a canvas and stuck in the world. */
export interface SignData {
  pos: V3; quat: [number, number, number, number]; size: [number, number]; // world units
  text?: string; // may contain \n
  icon?: 'paw' | 'fish' | 'arrow' | 'arrowL' | 'arrowR' | 'arrowU' | 'chevrons' | 'cat' | 'skull' | 'yarn' | 'bell' | 'milk' | 'moon' | 'star' | 'heart' | 'noentry' | 'warning';
  font?: 'display' | 'hand' | 'serif' | 'pixel' | 'brush';
  fg: Hex; bg?: Hex; border?: Hex; // no bg = transparent decal
  shape?: 'rect' | 'round' | 'circle' | 'arrow' | 'cloud' | 'shield';
  glow?: number; // neon sign
  double?: boolean;
  mover?: number;
}

/** What a board says at a moment: a large line and a small one below it. `plain` = instead of `big` on computers without Japanese letters. */
export interface BoardWords { big: string; small?: string; plain?: string }
/** A surface whose words change during the race (k.board, src/gfx/boards.ts). Asked in every frame, painted again only when it says something else. */
export interface BoardData {
  pos: V3; quat: [number, number, number, number]; size: [number, number]; // its middle, world units
  /** 'song' = the line Catsune Myew sings at this moment, with its meaning below; or any words of your own (return the same object as long as they stay the same). */
  words: 'song' | ((t: number, ctx: MotionContext) => BoardWords);
  /** What a 'song' board says while nobody sings. */
  idle?: (t: number, ctx: MotionContext) => BoardWords;
  fg: Hex; bg: Hex; small?: Hex; /** Colour of what has been sung already. */ sung?: Hex; glow?: number;
  mover?: number;
}

/** What a moving thing may react to besides the clock. */
export interface MotionContext {
  leaderLap: number; // 1-based lap of whoever is winning
  finalT: number; // seconds since the leader started the final lap, or -1 before that
  /** Race time at which a trigger zone of this name was first entered during the final lap: for set pieces that begin when somebody gets there. */
  fired?: Record<string, number>;
  /** Top speed of this class against 150 cc (0.75 .. 1.22), for things somebody has to outrun. Absent = 1. */
  pace?: number;
  /** How far along the lap each chaser (k.chaser) is, by name. */
  chase?: Record<string, number>;
}

export interface Motion {
  /** Writes the transform at race time `t` (seconds, deterministic, loops however it likes). `t` starts slightly negative during the countdown. */
  (t: number, pos: Vector3, quat: Quaternion, ctx: MotionContext): void;
}

/** A moving piece of the world: platform, train, gear, pendulum, door, roaming obstacle... */
export interface MoverData {
  name: string;
  parts: MeshPart[]; // in local space
  collision: CollisionTris | null; // in local space; null = just decoration
  motion: Motion;
  /** Touching it hurts (instead of / as well as being solid). */
  hazard?: { kind: StunKind; radius: number; offset?: V3; when?: (t: number, ctx: MotionContext) => boolean };
  /** Bots steer around it (or wait for it) as if it were a ball of this size. Hazards are avoided anyway. */
  avoid?: number;
  /** Whoever comes within `radius` of `offset` is picked up, set on `seat` and taken along for `hold` seconds (or until they leap off). Not a punishment: they leave at full speed. */
  carry?: { seat: V3; hold: number; radius: number; offset?: V3; when?: (t: number, ctx: MotionContext) => boolean };
  radius: number; // bounding radius around the local origin
  castShadow?: boolean;
}

/** Small loose objects cats can knock over. The simulation gives each a simple tumbling body. */
export interface KnockableData { kind: string; pos: V3; yaw: number; scale: number; color?: Hex }

/** The visual recipe for a knockable kind (mug, vase, book...). Built by the kit. */
export interface KnockableModel { parts: MeshPart[]; radius: number; height: number; sound: 'ceramic' | 'glass' | 'metal' | 'wood' | 'paper' | 'plastic' | 'plant' | 'soft' }

export interface CollisionTris {
  position: Float32Array; // 9 per triangle
  surf: Uint16Array; // per triangle, index into TrackData.surfaces
}

// ------------------------------------------------------------------------------------------------ routes

/** A control point of a route, as authored. */
export interface RouteNode {
  p: V3;
  w?: number; // half-width of the drivable corridor (default 5)
  up?: V3; // for sticky (gravity-bending) roads
  /** Bots leap when they reach this node. 'hold' = full height, 'tap' = short hop, 'glide' = hold all the way down. */
  jump?: 'tap' | 'hold' | 'glide';
  wall?: 'L' | 'R'; // the stretch AFTER this node is a wall-run with the wall on this side
  climb?: boolean; // the stretch AFTER this node goes straight up a wall and over its ledge
  rail?: boolean; // the stretch AFTER this node is on a rail
  air?: boolean; // the stretch AFTER this node is airborne (set automatically after `jump`)
  slow?: number; // bots aim for this fraction of top speed here
  tag?: string; // name to attach alternative routes, cameras, etc.
  portal?: boolean; // the next node is on the other side of a portal: what lies between them is no road
  kick?: boolean; // a kick turn: straight into the wall here, and off it to the next node
}

export interface RouteSample {
  pos: Vector3; tan: Vector3; up: Vector3;
  s: number; // distance from the start of this route
  halfWidth: number;
  curv: number; // signed curvature (1/radius), + = turns right
  flags: number; // RF bits
  safe: boolean; // a good place to respawn
  pace: number; // bots aim for this share of top speed (1 = flat out)
}

export const RF = { AIR: 1, WALL_L: 2, WALL_R: 4, CLIMB: 8, RAIL: 16, JUMP_TAP: 32, JUMP_HOLD: 64, JUMP_GLIDE: 128 } as const;

export interface RouteData {
  id: string; // 'main' or the alternative's name
  closed: boolean;
  length: number;
  samples: RouteSample[]; // evenly spaced
  spacing: number;
  /** Alternatives: where they leave and rejoin the main route, as distances along it. */
  from: number; to: number;
  weight: number; // how often bots take it when they qualify (0..1)
  skill: number; // minimum bot skill (0..1)
  needs?: ItemId; // e.g. only reachable with a feather
  /** Only open before / during the final lap (things that topple, wake up, flood). `settle` = seconds into the final lap until a 'final' route is ready. */
  when?: 'early' | 'final'; settle?: number;
  /** While it is open, the main road between `from` and `to` is closed and everybody comes this way. */
  instead?: boolean;
  /** On a later lap the road lies up to this much lower than here (a lane when the water has gone): whoever runs down there is on it. */
  ebb?: number;
  /** Samples after which a portal comes: the next one is somewhere else altogether. */
  gates?: number[];
}

export interface RailData {
  id: number;
  points: Vector3[]; // evenly spaced
  tangents: Vector3[];
  length: number;
  spacing: number;
  closed: boolean;
  mover?: number; // rides on this mover: points and tangents are in its space
}

/** Box-shaped regions with special behaviour. */
export interface ZoneData {
  kind: 'wind' | 'gravity' | 'cannon' | 'trigger' | 'camera' | 'reverb' | 'slowmo' | 'portal' | 'current' | 'size';
  center: V3; half: V3; quat: [number, number, number, number];
  dir?: V3; // wind force (units/s^2), gravity "up", current (units/s)
  /** wind: most lift, cannon: seconds, slowmo: share of the usual speed, gravity: share of the usual weight (1), size: of the cat (1), current along a path: units/s */
  power?: number | ((ctx: MotionContext) => number);
  /** gravity: everything falls towards this point (a round planet). `out`: away from it (the inside of a hollow ball). */
  at?: V3;
  /** gravity: everything falls away from this line, so one runs on the inside of a pipe or a shaft, all the way round. `out: false`: towards it (the outside of a pole). */
  axis?: V3[]; out?: boolean;
  /** portal: where one comes out. Its +z is the way out, as the zone's +z is the way in. */
  to?: { pos: V3; quat: [number, number, number, number] };
  /** Only counts below this height: water that rises. */
  level?: (t: number, ctx: MotionContext) => number;
  /** trigger: remembered in `ctx.fired` from any lap on, not only from the final one. */
  keep?: boolean;
  name?: string;
  /** Only works while this says so (race time, and the race's leader lap and final lap clock): vents that puff, gusts from passing trains, a tree that falls. */
  when?: (t: number, ctx: MotionContext) => boolean;
  /** cannon: scripted flight along these points, `power` = seconds. current: it flows along them. */
  path?: V3[];
  /** camera: distance / height / fov multipliers while the cat is inside */
  cam?: { dist?: number; height?: number; fov?: number; pitch?: number };
}

export interface SpectatorData { pos: V3; yaw: number; coat: number; pose: 'sit' | 'loaf' | 'sleep' | 'wave' }
/** A character: a real cat of the game's own making that belongs to a track and does not race (k.star). */
export interface StarData {
  name: string;
  /** Id from src/cats/stars.ts or of a cat of the roster, or a look made up on the spot. */
  who: string | CatLook;
  pos: V3; quat: [number, number, number, number]; scale: number;
  /** Stands on this mover: `pos` and `quat` are in its space. */
  mover?: number;
  /** Absent = what this one is best at (stars.ts). */
  act?: StarPose | ((t: number, ctx: MotionContext) => StarPose);
  /** Finds `pos` and `quat` as above and changes what it likes. World coordinates, unless on a mover. */
  motion?: Motion;
  /** Race time of the first entrance, and when else to be there. */
  from?: number; when?: (t: number, ctx: MotionContext) => boolean;
  /** 0 = solid .. 1 = hardly there. */
  ghost?: number | ((t: number, ctx: MotionContext) => number);
  /** Units per second for those who run on the spot. Absent = as fast as they move. */
  pace?: number;
  /** Beats per minute for dancing where there is no music to listen to. */
  bpm?: number;
  mood?: CatAnimInput['mood'];
  /** Follows the racers with its eyes. Absent = yes. */
  watch?: boolean;
  lod?: 0 | 1;
}
export type StarPose = NonNullable<CatAnimInput['pose']>;

export interface FlyoverShot { from: V3; to: V3; lookFrom: V3; lookTo: V3; dur: number }

// ------------------------------------------------------------------------------------------------ tracks

/** Menu information, available without building the track. */
export interface TrackInfo {
  id: string;
  name: string;
  tagline: string;
  cup: CupId;
  order: number; // 0..3 within the cup
  music: string; // song id
  ambience: 'kitchen' | 'garden' | 'town' | 'harbor' | 'alley' | 'library' | 'subway' | 'heights' | 'dojo' | 'tomb' | 'aquarium' | 'livingroom' | 'paper' | 'void' | 'dream' | 'space'
    | 'second' | 'burrow' | 'homeroom' | 'cloud' | 'catlantis' | 'west' | 'barley' | 'ice'
    | 'circus' | 'noir' | 'needle' | 'kaiju' | 'time' | 'vet' | 'mewton' | 'manors' | 'noir-b'; // see ambience.ts
  difficulty: 1 | 2 | 3 | 4 | 5;
  colors: [Hex, Hex, Hex]; // for the menu card
  laps?: number; // default 3
  back?: string; // the Backside of this track: it runs the other way and is a track of its own
  rev?: number; // goes up when the layout of a finished track changes: a ghost of the old one would run through the new hedges
}

export type CupId = 'saucer' | 'alley' | 'ninelives' | 'catnip' | 'sunbeam' | 'reddot' | 'spotlight' | 'moonbeam' | 'school';

/** The finished product of a track definition: plain data, no DOM, no GPU objects. */
export interface TrackData {
  info: TrackInfo;
  style: StyleSpec;
  materials: Record<string, MatSpec>;
  parts: MeshPart[]; // static world, merged per material and per ~70-unit chunk
  instanced: InstancedProp[];
  movers: MoverData[];
  collision: CollisionTris;
  surfaces: SurfSpec[];
  rails: RailData[];
  routes: RouteData[]; // [0] is main
  itemBoxes: { pos: V3; mover?: number }[];
  kibbles: { pos: V3 }[];
  knockables: KnockableData[];
  knockModels: Record<string, KnockableModel>;
  lights: LightData[];
  signs: SignData[];
  zones: ZoneData[];
  spectators: SpectatorData[];
  grid: { pos: V3; yaw: number }[]; // 8 start slots, [0] = pole
  finishS: number; // always 0: the main route starts at the finish line
  flyover: FlyoverShot[];
  killY: number;
  bounds: { min: V3; max: V3 };
  /** A road that is a different one on every lap: the main route holds them all one after the other, and these are the distances at which a lap ends. The race is over at the last one. Absent = a lap is once round. */
  laps?: number[];
  /** So far along the main route nobody has begun a lap yet, a run-up: the lap that is shown is 0 until there. Only shown; it counts, and is timed, as part of the first. */
  runUp?: number;
  floods?: FloodData[]; chasers?: ChaserData[]; mirrors?: MirrorData[]; stars?: StarData[]; boards?: BoardData[];
}

/** A wave down a road in the final lap (k.flood, src/sim/flood.ts). Whoever it catches is set on something that floats. */
export interface FloodData {
  name: string; path: Vector3[]; spacing: number; length: number; // the bed, evenly spaced
  half: number; depth: number; // half the width of the water, and how deep it gets
  start: number; speed: number; // seconds into the final lap; units/s at 150 cc, other classes in proportion
  floats: number[]; gap: number; seat: number; // movers, how far they are apart, and how high above their origin one sits
}

/** Something big that runs along the main road after the cats (k.chaser). */
export interface ChaserData { name: string; who: 'leader' | 'last'; lead: number; speed: number; den: number; when?: (t: number, ctx: MotionContext) => boolean }

/** A mirror cats run past (k.mirror): their doubles run on the other side. */
export interface MirrorData { at: V3; quat: [number, number, number, number]; half: [number, number]; stretch: V3; lead: number }

export interface TrackDef {
  info: TrackInfo; build: () => TrackData;
  /** It brings a gate of its own over the finish line, or none at all and wants the banner only ('line'). Left out: it gets the usual one. */
  gate?: 'own' | 'line';
  /** Not finished: the page server offers it, a build leaves it out (vite.config.ts looks for these very words, `draft: true`). */
  draft?: true;
}

// ------------------------------------------------------------------------------------------- game session

export type CC = 50 | 100 | 150 | 200;
export type RaceMode = 'gp' | 'versus' | 'timetrial' | 'school' | 'chores';

/** Musical boxes: seconds until the first box lands on whoever is last, and between the others. */
export interface BoxRules { first: number; every: number }

export interface RaceConfig {
  mode: RaceMode;
  trackId: string;
  cc: CC;
  laps: number;
  mirror: boolean;
  /** Cat ids by racer index. */
  cats: string[];
  /** Start slot of each racer (0 = pole). Default: in order. */
  grid?: number[];
  /** Indices into `cats` controlled by local players (0..4 of them). The rest are bots. */
  players: number[];
  items: 'normal' | 'none' | 'frantic';
  seed: number;
  /** Musical boxes instead of laps: whoever is last when the box comes down is out. */
  boxes?: BoxRules;
}

export interface RacerResult { cat: number; catId: string; place: number; time: number; lapTimes: number[]; dnf: boolean; points: number; stats: RacerStats; /** Musical boxes: has one / is still running without. */ boxed?: boolean }

/** Silly and serious numbers for the results screen. */
export interface RacerStats {
  knocked: number; // things knocked off other things
  vaults: number; purrfect: number;
  wallrun: number; // distance
  rail: number; // distance
  airtime: number; // seconds
  drifts: number; tricks: number;
  hits: number; // times hit
  splashes: number; falls: number;
  zoomies: number;
  topSpeed: number;
}

/** What one player's HUD shows, refreshed every frame. */
export interface HudState {
  place: number; racers: number;
  lap: number; laps: number;
  time: number; lapTimes: number[]; bestLap: number | null;
  speed: number; speed01: number;
  kibble: number; // 0..20
  item: ItemId | null; itemCount: number;
  rolling: number; // > 0 while the item roulette spins
  zoomies: number; // meter 0..1
  zoomiesActive: boolean;
  driftTier: number; driftCharge: number; // charge 0..1 toward the next tier
  boost: number;
  wrongWay: boolean;
  finished: boolean;
  coned: boolean;
  /** Musical boxes: cats still running, seconds until the next box, and whether it hangs over this one. */
  boxes?: { left: number; next: number; mine: boolean };
  /** Incoming danger from behind: distance in units, or null. */
  threat: { kind: EntityKind; dist: number } | null;
  /** All racers for the minimap: x,z in world units. */
  dots: { x: number; y: number; z: number; cat: number; me: boolean; place: number }[];
}
