// YARNBOW ROAD. The last track: a knitted rainbow through a galaxy of spilled milk.
//
// Seen from above the lap is a cat's head: up the left cheek, round one ear, across the brow, round the other ear, down the right cheek, along the chin.
// Heading 0 = +Z = up the page, +X = left on the page; left and right are the runner's. A lap is 1589 units, 46 s at 150 cc.
//
//      s      x, z     heading  height  width
//      0    165,    0     -10     64     17   gate of two knitting needles, and a swoop down
//    120    169,  110      12     28     19   first ear, round the orange planet: right, radius 32, 152 degrees, climbing
//    212    109,  133    -140     40     31   THE UNBRAIDING: the seven colours part, 5 to 10 wide, weave over and under each other and are knitted together again
//    441    -83,  133     -40     49     31   second ear: right, radius 32, 152 degrees
//    560   -142,   83    -172     58     14   LOOP round the moon and CORKSCREW round the crochet hook (sticky): 32 higher at the end
//    803   -173,  -29    -172     90     14   THE CUT THREAD: the road ends in frayed wool; a glide of 92 through four star rings, over the geyser of the Milky Way
//    933   -189, -144    -172     62     18   the ring of a yarn Saturn, tilted: right, radius 52, 86 degrees
//   1035   -129, -207     102     50     13   over the planet with the pole, which has a gravity of its own (sticky): 42 up and down again
//   1208     -3, -227      78     51     17   THE CAT'S CRADLE, held by two paws: three long waves below a golden string
//   1382    163, -192      78     58     17   last bend: right, radius 36, 88 degrees
//   1437    191, -150     -10     60     18   last straight, two swells, the needles
//
// Other ways, what they ask, and the seconds they save a good runner at 50, 100, 150 and 200 cc:
//   red      2.1 2.3 2.0 2.7   the edge of the road stands up at the split: run along it
//   orange   1.2 1.2 1.1 1.6   an arch over everything with two pads, down again on elastic
//   yellow   0.7 0.9 1.3 1.3   cut at its highest point: glide to where it goes on
//   blue     1.1 1.1 1.2 1.0   three pads and no tricks, for everybody
//   indigo   1.0 1.2 1.4 1.5   leaps from dash to dash
//   violet   1.7 2.0 2.1 2.1   a single thread to trot along; the strand rolls itself up into it
//   catsini  1.2 1.1 0.9 0.7   leave the ramp on the right and come down on the narrow inner ring
//   moth     1.6 1.4 1.2 1.1   the hole a moth has eaten through the planet, but no box on top of it
//   string   2.4 1.9 1.6 1.0   the golden string
//   flick    2.5 1.7 1.5 0.6   FINAL LAP ONLY: leap onto the paw of the cosmic kitten and be flicked over the braid
//   scenic  -2.1 -1.5 0.6 1.0  follow the ring where the road leaves it: wide, easy, 70 units longer, and the best view of the night sky (yarnbow_scenic.ts)
//
// No railings, but where everybody is carried the same way the edge rolls up into a hem: inside the last bend, on blue and indigo, from the loop to the launch, outside the ring, along both threads to the moth hole.
// Where the strands part and close again, neighbours hang together by a web of wool, so that nobody slips under the edge of the next one.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { materials, STYLE, YARN } from './yarnbow_looks.ts';
import { clutter } from './yarnbow_clutter.ts';
import { crowd } from './yarnbow_crowd.ts';
import { far } from './yarnbow_far.ts';
import { at, BAND, BLUE, CHIN_Y, CUT, flight, GAPS, GREEN, HIGH, HOLE, home, INDIGO, J, KNIT, lane, LEAN, LIP_Y, LOOP_Y, M, ORANGE, POLE_L, RED, ROPE, SPLIT, spot, strand, strandAt, strandLine, VIOLET, WALL, wallAt, WIDE, YELLOW, Z0 } from './yarnbow_plan.ts';
import { cradle, dish, gate, moonAndHook, poleSights, saturn, starRings } from './yarnbow_sights.ts';
import { add, arc, clamp, cos, course, ease, frames, from, hem, kerb, keys, lie, mix, off, pad, path, restart, ribbon, rolled, sin, slim, studs, web } from './yarnbow_shapes.ts';
import type { Alt, Course, Pt } from './yarnbow_shapes.ts';
import { show } from './yarnbow_show.ts';
import { SLEEPER, sleeper } from './yarnbow_night.ts';
import { scenic } from './yarnbow_scenic.ts';
import { cradleSpan, loopAndHook, planet, ring } from './yarnbow_space.ts';
import { lastRow, parcel, starfish } from './yarnbow_surprises.ts';
import { buttons, moth, prince, station } from './yarnbow_wonders.ts';

export const track: TrackDef = {
  info: INFO.yarnbow,
  build() {
    const k = new TrackKit(INFO.yarnbow, STYLE); materials(k); const alts: Alt[] = []; restart();
    // The pieces of the road in the order in which the lights run along them. `first`: jowl to brow, that is final straight, start, swoop, first ear and the fan where the bands spread out
    const pole = planet(k, alts), web = cradleSpan(k, alts), first = path(k, lane, J, SPLIT, { mat: 'rainbow', under: 'purl' }); rope(k, alts); hem(k, first, 1, M.straight - M.jowl + 6, 1, YARN[6]); // violet yarn is the kerb again
    const second = path(k, lane, KNIT, M.loop - 5.9, { mat: 'rainbow', under: 'purl', ends: 'start' }), tumble = loopAndHook(k), around = ring(k, alts); scenic(k, alts);
    let start = 0; { let b = 1e9; const q = at(0); for (const f of first.frames) { const d = Math.hypot(f.pos.x - q.x, f.pos.z - q.z); if (d < b) { b = d; start = f.s; } } }
    gate(k); dish(k); moonAndHook(k); starRings(k); saturn(k); poleSights(k); cradle(k); far(k); crowd(k); show(k, alts); station(k); moth(k); prince(k); buttons(k); parcel(k); starfish(k); lastRow(k); sleeper(k, SLEEPER, 260, [-60, 58, -150], [[-72, 58, -132], [30, 53, -222]]); studs(k, alts); clutter(k);

    const tag = (n: RouteNode[], p: V3, t: string): void => { let b = 1e9, r = n[0]; for (const q of n) { const d = Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]); if (d < b) { b = d; r = q; } } r.tag = t; };
    const A = first.nodes(start, first.length - 2, 9), green = Array.from({ length: 24 }, (_, i): RouteNode => { const u = 6 + ((ROPE - 12) * i) / 23; return { p: strandAt(GREEN, u), w: clamp(strand(GREEN, u).w - 0.8, 2.4, 2.6) }; }) /* never wide enough for a drift: these bends are gentler than any drift */, B = second.nodes(2, second.length - 1, 9), Z = first.nodes(0, start, 11).slice(0, -1);
    // the line narrows into the green lane long before the strands part, and opens again after they are knitted together
    A.forEach((n, i) => { const d = first.length - 2 - i * ((first.length - 2 - start) / (A.length - 1)); n.w = Math.min(n.w! - 1.3, mix(2.4, 6.7, ease(d / 52))); }); B.forEach((n, i) => { n.w = Math.min(n.w! - 1.3, mix(2.4, 7.4, ease((i * 9) / 40))); }); for (const n of Z) n.w! -= 1.4;
    tag(A, spot(M.ear1 - 34), 'swoop'); tag(A, spot(SPLIT - 46), 'split'); tag(B, spot(KNIT + 58), 'knit'); tag(B, spot(M.loop - 14), 'moon');
    const mark = (n: RouteNode[], s: number, y: number, t: string): void => tag(n, from(at(s), y, 0, 0, 0), t); mark(around, M.pole - 36, CHIN_Y + 1.5, 'ringend'); mark(around, M.pole - 18, CHIN_Y, 'ringout'); mark(web, M.pole + 107, CHIN_Y, 'chin'); mark(web, M.cradle + 145, 57, 'pass'); mark(Z, M.jowl + 9, 58, 'jowl');
    k.start(spot(0), at(0).yaw, { width: 10 }); treats(k);
    k.main([...A, ...green, ...B, ...tumble, ...around, ...pole, ...web, ...Z]);
    const order = ['red', 'orange', 'yellow', 'blue', 'indigo', 'violet', 'catsini', 'moth', 'string', 'flick', 'scenic']; alts.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)); for (const a of alts) k.alt(a.name, a, a.nodes);
    kills(k);
    return k.killBelow(10).flyover( // from above the lap is a cat's face, clear of the title at the bottom left; past the braid to the moon; from the cradle, under the eye of whoever plays there, along the last straight to the grid
      { from: [40, 560, -314], to: [28, 532, -304], lookFrom: [40, 40, -125], lookTo: [28, 42, -122], dur: 4 },
      { from: [84, 92, 196], to: [-96, 92, 168], lookFrom: [44, 46, 96], lookTo: [-150, 74, 70], dur: 4 },
      { from: [40, 84, -262], to: [172, 72, -45], lookFrom: [165, 78, -195], lookTo: [161, 68, 20], dur: 4.5 }).finish();
  },
};

// ------------------------------------------------------------------------------------------------- boxes, kibble and lights
function treats(k: TrackKit): void {
  // one box for each of the seven yarns, on the needle where they part
  for (let i = 0; i < 7; i++) k.items(spot(SPLIT - 3, 0, (3 - i) * BAND * 0.97), at(SPLIT).yaw, { count: 1 });
  k.items(spot(M.cheek + 9), at(M.cheek + 9).yaw, { gap: 2.7 }); k.items(spot(Z0 - 8), at(Z0 - 8).yaw, { gap: 2.8 }); // and one row on top of the pole: whoever takes the moth hole goes without (planet)
  for (const x of [-3, 0, 3]) k.items(add(flight(43, x), [0, -0.9, 0]), at(M.lip + 43).yaw, { count: 1 }); // in the middle of the second star ring
  const line = (i: number, us: number[], up = 0.9): void => { k.kibble(us.map((u) => strandAt(i, u, 0, up)), us.length, 0); };
  line(GREEN, [64, 74, 84, 94]); line(BLUE, [70, 80, 90, 100]); line(ORANGE, [101, 125, 149, 172], 4); line(VIOLET, [40, 58, 76, 94, 112, 130, 148], 1.9); k.kibble([0, 1, 2, 3, 4, 5].map((i) => wallAt(72 + i * 14, 1, 2.6)), 6, 0);
  GAPS.forEach(([c, d], i) => { const a = strandAt(INDIGO, c - 1), b = strandAt(INDIGO, d + 10 + (i ? 4 : 0)); k.kibble([0.3, 0.5, 0.7].map((t): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t) + 1 + 16.5 * t * (1 - t), mix(a[2], b[2], t)]), 3, 0); });
  { const a = strandAt(YELLOW, CUT.lip - 2), b = strandAt(YELLOW, CUT.land + 9); k.kibble([0.25, 0.4, 0.55, 0.7].map((t): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t) + 1 + 20 * t * (1 - t), mix(a[2], b[2], t)]), 4, 0); }
  k.kibble([Z0 - 26, Z0 - 14, Z0 - 2, Z0 + 10].map((s) => spot(s, 0.9, 0)), 5, 0);
  // lights that colour the cats as they pass
  const glow = (p: V3, c: string, radius: number, intensity = 1.1): void => { k.light(p, c as `#${string}`, { radius, intensity }); };
  glow(spot(4, 15), '#ffd98a', 36); glow(spot(M.ear1 + 6, 19, -14), '#ffa63d', 34); glow(spot(SPLIT - 4, 12), '#ff7fd0', 34); glow(spot(SPLIT + ROPE / 2, 26), '#8f7bff', 48, 1); glow(spot(M.ear2, 14, -14), '#7fe6ff', 34); glow(from(at(M.loop), LOOP_Y, 0, 4, 20), '#ffe6a8', 34, 1.3);
  glow(from(at(M.lip), LIP_Y + 12, 0, 0, 0), '#ff6fb0', 30); glow(from(at(M.ring), 74, 18, -12, 0), '#ff9a6a', 44); glow(from(at(M.pole), CHIN_Y, POLE_L / 2, HOLE.left, HOLE.up + 2), '#ffb25a', 26, 1.6); glow(from(at(M.cradle), 66, 0, 0, 0), '#b18cff', 40); glow(from(at(M.jowl), 72, -6, 0, 0), '#b18cff', 40);
}

// ------------------------------------------------------------------------------------------- the seven strands, one move each
function rope(k: TrackKit, alts: Alt[]): void {
  const S = (i: number, a: number, b: number, o: Partial<Parameters<typeof ribbon>[2]> = {}): Course => path(k, strandLine(i, a, b), a, b, { mat: 'rainbow', under: 'purl', band: i, repeat: i === GREEN ? 4 : 3, cordR: 0.24, thick: 0.5, ...o });
  /** In the lane of band i on the road before the split, and after the strands are knitted together again. */
  const way = (i: number, us: number[], w = 2.4): RouteNode[] => us.map((u) => ({ p: strandAt(i, u), w })), fanIn = (i: number): RouteNode[] => [-24, -14, -4].map((u) => ({ p: strandAt(i, u, (i === VIOLET ? 1.7 : i === RED ? -1.2 : 0) * ease(-u / 24)), w: 2.2 })); // the outer lanes are reached from the inside: their edge is the edge of the road
  const along = (i: number, a: number, b: number, every = 11): RouteNode[] => { const n = Math.max(1, Math.round((b - a) / every)); return way(i, Array.from({ length: n + 1 }, (_, j) => a + ((b - a) * j) / n), 2.5); };
  const alt = (name: string, weight: number, skill: number, nodes: RouteNode[]): void => { alts.push({ name, from: 'split', to: 'knit', weight, skill, nodes }); };
  S(GREEN, -1, ROPE + 1);
  // the wool tears open at the split and closes like a zip at the end: until then neighbours hang together from edge to edge, and whoever leans too far sideways is held
  for (const [a, b, high] of [[1, 38, (t: number) => 3.2 * ease((38 - mix(1, 38, t)) / 17)], [186, ROPE - 1, (t: number) => 3.2 * ease((mix(186, ROPE - 1, t) - 186) / 16)]] as [number, number, (t: number) => number][])
    for (let i = RED; i < INDIGO; i++) { const [l, r] = [i, i + 1].map((j) => course(frames(strandLine(j, -1, ROPE + 1), a, b))); web(k, l, r, high, YARN[strand(i, (a + b) / 2).up > strand(i + 1, (a + b) / 2).up ? i : i + 1]); }

  // RED runs along a wall: the left edge of the road stands up at the split, catches whoever swings wide, and goes on alone
  { S(RED, -1, WALL.end); S(RED, WALL.back, ROPE + 1); const us = Array.from({ length: 80 }, (_, i) => mix(WALL.a, WALL.z, i / 79)), P = us.map((u): Pt => ({ p: wallAt(u) })); rolled.push(...P.map((q) => q.p)); let len = 0; const U = keys(P.map((q, i) => { if (i) len += Math.hypot(q.p[0] - P[i - 1].p[0], q.p[1] - P[i - 1].p[1], q.p[2] - P[i - 1].p[2]); return [len, us[i]]; }));
    const F = G.curve(P, { step: 1.5 }), top = (f: { s: number }): number => { const u = U(f.s); return 0.2 + 1.8 * ease((u - WALL.a) / 9) * ease((WALL.z - u) / 20) + 6.5 * ease((u - 2) / 20) * ease((WALL.b - u) / 6 + 0.2); }, low = (f: { s: number }): number => -0.1 - 2.9 * ease((U(f.s) - 26) / 14); // a knee-high rim on the whole road, then a wall, then a rim again, round the second ear, for those who are still pressing into it. Never without height: a triangle of size zero has no normal and shines
    k.add(G.sweep(F, (f) => [[0, top(f)], [0, low(f)]], { smooth: true }), { mat: 'redwall', surf: 'scratch' }); k.add(G.sweep(F, (f) => [[0, low(f)], [-0.8, low(f)], [-0.8, top(f)], [0, top(f)]]), { mat: 'redwall', tint: '#ffc4cc', surf: 'slick' });
    alt('red', 0.16, 0.5, [...fanIn(RED), ...along(RED, 8, 26, 9), { p: strandAt(RED, 33), w: 2.4, jump: 'hold' }, ...Array.from({ length: 10 }, (_, i): RouteNode => ({ p: wallAt(mix(46, WALL.b - 5, i / 9), 0.6, 2.2), w: 1, wall: 'L' })), { p: strandAt(RED, ROPE - 28), w: 2.8 }, ...along(RED, ROPE - 20, ROPE - 6), ...home(RED)]); }

  // ORANGE arches over everything, and its top and its way down are elastic: every step is a bounce. (Not the way up: it would rise faster than the bounce.)
  { const c = S(ORANGE, -1, 90); pad(k, c, 28, 0, { w: 3.6 }); pad(k, c, 78, 0, { w: 4.4, power: 2.4 }); S(ORANGE, 89.6, ROPE - 34, { surf: { type: 'bounce', power: 21 }, mat: 'elastic', repeat: 1 }); S(ORANGE, ROPE - 34.4, ROPE + 1, { tuck: 0.04 }); alt('orange', 0.2, 0.4, [...fanIn(ORANGE), ...along(ORANGE, 6, ROPE - 6), ...home(ORANGE)]); }

  // YELLOW is cut at its highest point: glide down to where it goes on
  { const c = S(YELLOW, -1, CUT.lip); pad(k, c, c.length - 26, 0, { w: 3.6, power: 1.7 }); const d = S(YELLOW, CUT.land, ROPE + 1); pad(k, d, 21, 0, { w: 4.4, power: 1.2 }); pad(k, d, 60, 0, { w: 3.6, power: 1.5 }); // no ramp here: the flight has to pass under indigo, which comes over the top 45 units further on
    const p0 = strandAt(YELLOW, CUT.lip - 2), p1 = strandAt(YELLOW, CUT.land + 9);
    alt('yellow', 0.24, 0.3, [...fanIn(YELLOW), ...along(YELLOW, 6, CUT.lip - 12), { p: p0, w: 2.4, jump: 'hold' }, ...arc(p0, p1, 5, 5), { p: p1, w: 3 }, ...along(YELLOW, CUT.land + 18, ROPE - 6), ...home(YELLOW)]); }

  // BLUE simply runs, over three pads
  { const c = S(BLUE, -1, ROPE + 1); for (const u of [50, 98, 146]) pad(k, c, u * (c.length / ROPE), 0, { w: 3.6, power: u > 140 ? 1.1 : 1.5 }); hem(k, c, 124 * (c.length / ROPE), 151 * (c.length / ROPE), -1, YARN[BLUE], { r: 0.6, up: 8, down: 7 }); hem(k, c, 149 * (c.length / ROPE), 197 * (c.length / ROPE), 1, YARN[BLUE], { r: 0.6, up: 8, down: 8 }); /* on the outside of its last two bends */ alt('blue', 0.24, 0.2, [...fanIn(BLUE), ...along(BLUE, 6, ROPE - 6), ...home(BLUE)]); }

  // INDIGO leaps from dash to dash under the open sky. A pad waits where each leap comes down, and it carries over the next gap
  { let a = -1, down = 8; const n: RouteNode[] = [...fanIn(INDIGO)];
    GAPS.forEach(([c, d], i) => { const c1 = S(INDIGO, a, c), p0 = strandAt(INDIGO, c - 2.5), next = c + [28, 32, 32][i]; if (i) pad(k, c1, ([0, 72, 124][i] - a) * (c1.length / (c - a)), 0, { w: 3.6 }); else hem(k, c1, 1, 31, 1, YARN[INDIGO], { r: 0.5, up: 8, down: 9, flare: 0 }); /* also the kerb between indigo and violet: rises slowly, because some change over here */ n.push(...along(INDIGO, down, c - 11), { p: p0, w: 2.4, jump: 'hold' }, ...arc(p0, strandAt(INDIGO, next), 4.2, 4)); a = d; down = next; });
    const c1 = S(INDIGO, a, ROPE + 1); pad(k, c1, (176 - a) * (c1.length / (ROPE + 1 - a)), 0, { w: 3.6 }); hem(k, c1, (188 - a) * (c1.length / (ROPE + 1 - a)), c1.length - 7, 1, YARN[INDIGO], { r: 0.5, up: 8, down: 5 }); // only a thread runs beside it
    n.push(...along(INDIGO, down, ROPE - 6), ...home(INDIGO)); alt('indigo', 0.3, 0.4, n); }

  // VIOLET is a single thread. It comes off the first planet and lies along the inner edge of the road before it goes out alone: a kerb for those who cut the bend too fine
  { const rim = (s: number): V3 => { const x = -WIDE(s) - 0.4, b = LEAN(s); return from(at(s), HIGH(s), 0, x * cos(b), x * sin(b) + 0.35); }; for (let s = 118; s < SPLIT; s += 1.5) rolled.push(rim(s)); k.tube([from(at(106), 28, 0, -17, 0), from(at(115), 27.8, 0, -12.9, 0), from(at(123), 27.3, 0, -9.8, 0), ...Array.from({ length: 16 }, (_, i) => rim(mix(131, SPLIT - 0.6, i / 15)))], 0.8, { mat: 'strand', tint: YARN[6], sides: 9, solid: false }); kerb(k, frames((s): Pt => { const p = rim(s); return { p, w: 1, bank: LEAN(s) }; }, 126, SPLIT), 1, () => -0.3, () => 0.95); k.ball(0.8, { mat: 'strand', tint: YARN[6], at: rim(SPLIT - 0.6), seg: 12, solid: false });
    const c = S(VIOLET, -1, 10); hem(k, c, 0, c.length, 1, YARN[VIOLET], { r: 0.5, up: 1, down: 0.5, flare: 0.5 }); /* on the left the hem of indigo does it */ S(VIOLET, ROPE - 7, ROPE + 1); // the band rolls up into the thread, which comes out of the middle: whoever runs on is on it, no leap needed
    k.rail(Array.from({ length: 48 }, (_, i): V3 => { const u = mix(6.5, ROPE - 10, i / 47); return strandAt(VIOLET, u, 0, mix(-0.55, 0.5, ease((u - 8) / 9))); }), { r: 0.45, mat: 'strand', tint: YARN[6], sides: 9 }); const n = 20; alt('violet', 0.4, 0.4, [...fanIn(VIOLET), { p: strandAt(VIOLET, 1), w: 2 }, { p: strandAt(VIOLET, 8), w: 1.4 }, ...Array.from({ length: n }, (_, i): RouteNode => ({ p: strandAt(VIOLET, mix(10, ROPE - 10, i / (n - 1)), 0, 0.95), w: 1, ...(i === n - 1 ? { air: true } : { rail: true }) })), { p: strandAt(VIOLET, ROPE - 2), w: 2.4 }, ...home(VIOLET)]); }
}

// ------------------------------------------------------------------------------------------------------------ short falls only
/** Invisible floors well below the high stretches, so that a slip costs two seconds and not five. */
export function kills(k: TrackKit): void { const f = (x0: number, z0: number, x1: number, z1: number, y: number): void => { k.blocker(x1 - x0, 1, z1 - z0, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], surf: 'kill' }); }; f(-235, -26, -130, 130, 28); f(-245, -260, -120, -118, 22); f(-245, -118, -212, -26, 22); f(-148, -118, -120, -26, 22); /* none in between: there the geyser throws them back up */ f(-120, -260, 120, -150, 24); f(120, -260, 240, 20, 34); }
