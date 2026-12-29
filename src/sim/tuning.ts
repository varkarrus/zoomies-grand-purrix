// Every number that decides how a cat feels. Units, seconds, radians.
import type { CC, CatStats } from '../core/types.ts';

export const DT = 1 / 120;

export const T = {
  gravity: 56,
  topSpeed: { 50: 24, 100: 28, 150: 32, 200: 39 } as Record<CC, number>,
  accel: 25, // at a standstill, 150 cc; fades out toward top speed
  boostAccel: 85,
  coast: 11, brake: 48, reverse: 9,
  overspeedDrag: 15,
  slopeEffect: 0.32,

  turnFast: 1.5, turnSlow: 3.1, // steering rate at top speed / at low speed
  steerIn: 9, steerOut: 13, // how fast digital steering ramps up / back
  driftMin: 11, // speed needed
  driftIn: 2.55, driftMid: 1.15, driftOut: 0.4, // turn rate at 150 cc (the other classes draw the same curve on the floor, see `drift` below) with the stick held into the corner / let go / held the other way: see driftRate below
  driftWind: 0.65, // seconds until a drift bites. It begins with whatever the cat was turning before: thrown in on the straight it slides on toward the corner first, so a drift belongs before the corner, not into it
  driftSlip: 4.2, driftSwing: 1.5, // sideways, outward; and how much more of that at the start
  driftTiers: [0.8, 1.85, 3.2], // charge for blue, orange, pink

  jump: 22, // launch speed; height = jump^2 / 2g = 4.3
  jumpCut: 2.3, // extra gravity when the button is released early
  superLeap: 1.27,
  coyote: 0.11, buffer: 0.13,
  terminal: 60,
  airTurn: 1.15, glideTurn: 1.55, airAccel: 11, airDrag: 4,
  glideGravity: 0.27, glideFall: 8.5, glideSpeed: 0.93,
  trickTime: 0.5, trickSteer: 0.3, // a flip is a promise: long, and hardly any steering until it is over (the free one off a ramp steers as usual)
  bigAir: 1.05, bigDrop: 7.5, // what a flip has to be worth to pay: this long in the air, or this high above the floor on the way (or off a ramp, a trampoline, a wall)
  flopSpeed: 0.58, flopTime: 0.3, // landing in the middle of one

  wallMinSpeed: 10,
  wallReach: 0.42, scratchReach: 1.1, // how far beyond the body a wall is felt
  wallTime: 1.75, wallSpeed: 1.06, scratchSpeed: 1.13,
  wallGravity: 5, wallGravityLate: 30, wallLift: 2.2, // a run always starts with a little lift, however late it was caught
  wallTiers: [0.45, 1.05, 1.9],
  wallJumpOut: 12.5, wallJumpUp: 17.5,

  climbShare: 0.6, climbMin: 11, climbMax: 23, climbGravity: 25, climbScratch: 17,
  slideMax: 7,
  kickOut: 15, kickUp: 19.5,

  reach: 2.15, // how high above the feet the paws can grab a ledge
  mantleMin: 0.22, mantleMax: 0.56, mantleExit: 0.42, // times, and share of top speed left afterwards
  vaultTime: 0.15, vaultWindow: 0.15,

  railSpeed: 1.12, railSnap: 1.15,
  railSide: 9, railOver: 6, // sideways speed of a hop off a rail with the stick over; and so much more, if that gets it past a rail that bends the same way
  railLean: 0.3, railMean: 0.15, railLook: 0.12, // the stick further over than this means "that way", and for so long it is no mere touch; a hop looks again so often what it is for
  railRoom: 0.3, // a floor to come down on goes on for so many seconds
  railPull: 90, railDraw: 48, // how hard a rail may pull sideways: at a hop that is for it, at somebody who comes falling
  railLane: 3.4, railReach: 5.5, // the next rail so near is a lane; one so far off is better than nothing
  railNear: 1.5, railWide: 2.5, railSoon: 0.32, // who comes falling: so far beside a rail he is drawn in anyway, so far if there is nothing else or he steers that way; and so many seconds before he is down
  railSail: 0.35, // spread out for so long, somebody means to glide somewhere

  boost: { // multiplier on top speed, seconds
    pad: [1.42, 1.1], drift: [[1.24, 0.6], [1.28, 1.1], [1.33, 1.75]], wall: [[1.22, 0.45], [1.27, 0.8], [1.32, 1.3]],
    trick: [[1.22, 0.55], [1.27, 0.85], [1.31, 1.2]], vault: [1.26, 0.55], start: [[1.2, 0.6], [1.36, 1.35]], slipstream: [1.24, 1.2],
    item: [1.46, 1.45], rail: [1.2, 0.4],
  },
  zoomiesTime: 5, zoomiesSpeed: 1.3,
  tunaTime: 7, tunaSpeed: 1.2,
  coneSpeed: 0.8,

  kibbleMost: 20, kibbleSpeed: 0.003, // a full bag makes a cat 6 % faster: every leap in the game is built for that much
  crunch: 0.05, crunchTime: 1, crunchFade: 0.5, crunchAccel: 18, // each piece, also with a full bag: this much more top speed, for this long, fading over the last part. The next one along a row comes before the fading starts, so a row is one long push
  kibbleBack: 4.5, // seconds until a piece is back: everybody eats everything now. Long enough that nobody eats a row for two, short enough that the second half of the field finds it laid again

  surf: { road: 1, scratch: 1, sticky: 1, ramp: 1, boost: 1, bounce: 1, slick: 1, ice: 1, soft: 0.88, rough: 0.6, puddle: 0.66, water: 0.4, kill: 1, ghost: 1 } as Record<string, number>,

  body: 0.55, chest: 0.95, // collision sphere radius, and height of its centre above the feet
} as const;

/** Turn rate of a drift for the stick: 1 = held into the corner, 0 = let go, -1 = held the other way. */
export const driftRate = (stick: number): number => (stick < 0 ? T.driftMid + (T.driftMid - T.driftOut) * Math.max(-1, stick) : T.driftMid + (T.driftIn - T.driftMid) * Math.min(1, stick));
/** And the stick for a turn rate. */
export const driftStick = (rate: number): number => (rate < T.driftMid ? Math.max(-1, (rate - T.driftMid) / (T.driftMid - T.driftOut)) : Math.min(1, (rate - T.driftMid) / (T.driftIn - T.driftMid)));

export interface CatParams { top: number; accel: number; turn: number; drift: number; jump: number; wallTime: number; vaultWindow: number; weight: number }

export function catParams(s: CatStats, cc: CC): CatParams {
  const top = T.topSpeed[cc];
  return {
    top: top * (1 + (s.speed - 3) * 0.018 + (s.weight - 3) * 0.004),
    accel: T.accel * (top / 32) * (1 + (s.accel - 3) * 0.13),
    turn: 1 + (s.handling - 3) * 0.065,
    drift: (1 + (s.handling - 3) * 0.065) * (top / 32),
    jump: T.jump * (1 + (s.leap - 3) * 0.035),
    wallTime: T.wallTime * (1 + (s.leap - 3) * 0.12),
    vaultWindow: T.vaultWindow * (1 + (s.leap - 3) * 0.12),
    weight: s.weight,
  };
}
