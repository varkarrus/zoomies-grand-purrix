// Late Returns, part 1: the lap in numbers. What the front has already measured comes from there and is only turned round.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { GAL, TABLE, TOPS, UP, Walk } from './library_plan.ts';
import type { Step } from './library_plan.ts';

/** The second window that stands open, further west than on the front: one comes back in just where the bridge begins. */
export const BACKIN = 2;
/** Height of the gangway on top of the shelves: planks on trestles, a hand above the dust. */
export const DECK = TOPS + 0.5;
/** A stretch of the front's road the other way round. */
export const reversed = (a: string, b: string, w?: number): Step[] => UP.part(a, b, w).reverse();

/** From the start round the poet, up to the foot of the pile. */
export const POET = new Walk([-45, 0, 0], 270, 9).mark('line').go(24).mark('west').go(19, { w: 8 }).mark('bust').turn(180, 28).mark('returns').go(8).mark('heap');
/** Up the stairs, round the clock, out of the window: the front's road; then on along the ledge, in again, over the bridge and round to the top of the shelves. */
export const STAIRS = reversed('front', 'edge'), CLOCK = reversed('ledge', 'front');
export const WEST = new Walk([35.6, GAL, -90.2], 270, 5).go(54.6, { w: 5.6 }).mark('ledgeEnd').turn(-90, 26, { w: 6 }).mark('nave').go(97.7, { w: 6.5 }).mark('fork').turn(-90, 27, { dy: DECK - GAL, w: 6 }).mark('shelf').go(21, { w: 5.6 }).mark('brink');
/** On top of the other shelf, down the map round the globe, and home. */
export const DOWN = new Walk([24, DECK, 60.5], 90, 5.6).go(54).mark('roll').go(5, { dy: -0.6 }).turn(-180, 26, { dy: 0.6 - DECK, w: 5.2 }).mark('unrolled').go(12, { w: 7 }).turn(28, 36).turn(-28, 36, { w: 9 }).mark('home').go(76).mark('nearly').soften();
/** What is left of the slide's own path, for those who build it. */
export const MAP: Step[] = DOWN.part('roll', 'unrolled');

/** The trolleys' rails: up out of the floor under the bridge, through both canyons, and down again in front of the globe. Height is that of their upper deck. */
export const CART = 9, CARTS = new Walk([-58, -3, 48], 90, 4).go(18, { dy: CART + 3 }).mark('up').go(40).turn(45, 24).go(9.1).turn(-45, 24).go(24).mark('down').go(38, { dy: -CART - 3 }).mark('gone');

/** Where the dictionary lies, and the flight from its high end to the gallery. */
export const ATLAS: V3 = [-74, 0, -67.5];
export const FLING: V3[] = [[-68, 14, -67.6], [-63, 25, -67.4], [-55, 33.6, -67], [-45, 36, -66.4], [-35, 33.4, -65.8], [-27, 28.4, -65], [-22, GAL + 0.6, -64.4]];

const near = (N: RouteNode[], p: V3): RouteNode => { let b = N[0], d = Infinity; for (const q of N) { const e = (q.p[0] - p[0]) ** 2 + (q.p[1] - p[1]) ** 2 + (q.p[2] - p[2]) ** 2; if (e < d && !q.tag) { d = e; b = q; } } return b; };
/** The racing line along any row of steps, with names for the places where other ways branch off. */
export function lay(k: TrackKit, path: Step[], tags: Record<string, V3> = {}, every = 6): RouteNode[] { const N = k.curve(path).nodes(every); for (const [t, p] of Object.entries(tags)) near(N, p).tag = t; return N; }

/** The whole lap. */
export function lap(k: TrackKit): RouteNode[] {
  const a = POET.nodes(k), up = lay(k, STAIRS, { stairs: UP.at('edge'), landing: UP.at('landing'), front: UP.at('front') }), clock = lay(k, CLOCK, { door: UP.at('door'), in: UP.at('in') }).slice(1), west = WEST.nodes(k).slice(1), down = DOWN.nodes(k);
  a.pop(); west[west.length - 1].jump = 'hold'; down[0].tag ??= 'tops';
  return [...a, { p: [-78, 0, -56], w: 7 }, { p: [-68, 1.8, -56.5], w: 6.5 }, { p: [-62.5, 3, -56.5], w: 6.5, jump: 'hold' }, { p: [-48, TABLE, -56.5], w: 6 }, { p: [-34, TABLE, -56], w: 6.5, tag: 'table' }, { p: [-12, TABLE, -56], w: 6.5, tag: 'lamps' }, { p: [0, TABLE, -56.4], w: 5 }, { p: [11, TABLE + 2.6, -56.4], w: 4.5, jump: 'hold' }, ...up.slice(1), ...clock, ...west, ...down];
}
