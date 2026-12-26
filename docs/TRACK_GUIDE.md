# Building a track

A track is one file, `src/track/defs/<id>.ts`, that exports `track: TrackDef`. It uses the kit (`src/track/kit.ts`) and returns plain data. The simulation, the
renderer, the bots, the minimap and the item system all work from that data; you never touch any of them.

Read `docs/DESIGN.md` first (pillars, moves, the brief of your track), then this, then `src/track/kit.ts` (short, every method is commented) and `src/track/geo.ts`.
`src/track/defs/kitchen.ts` is the reference: read it for how a finished track is organised.

## What makes a good track here

1. **The road is always readable.** At 32 units per second you see a corner about a second before you are in it. The racing surface is lighter / warmer than what is around it, has a
   clear edge (curb, rug border, planks, painted line), and the next thing to do is visible: a boost pad glowing on the counter, sisal rope on the wall you should run along, chevrons,
   kibble leading the way. If a first-time player would ask "where now?", fix it.
2. **Up is a direction.** Every 150 units or so the player should leave the ground, or choose between low and high. At least three alternative routes, at different heights, that split and
   rejoin. The high road costs something to reach (a leap, a vault, a wall-run) and pays it back (boost pads, a straighter line, a rail, kibble). A purrfect vault should make it clearly
   the best way. The low road is never a punishment: always a good, safe race.
3. **Flow.** Alternate: a fast open stretch, a set piece, a technical bit, a breather. Give drifts room: corners of radius 18-35 with road half-width 6-8. Never two blind hard things in a row.
   After something hard comes something fast.
4. **One big idea and three set pieces.** People must remember "the one where...". Each set piece gets a silhouette, a reveal (you see it before you reach it), and motion.
5. **A place, not a level.** Everything is something a cat would find in that place, at the right scale, and slightly exaggerated. Landmarks visible from far away help navigation.
   Fill the world *around* the road: ceilings, skylines, the far side of the room. Look up and look down: the player will.
6. **Funny.** Mugs asking to be pushed. Spectating cats who are asleep. Signs. A dog. Details at cat level.
7. **It must change.** Something moves on every track (movers), and something is different on the last lap if the brief says so.

## Numbers (150 cc, average cat; measured with `node tools/lab.ts`)

| | |
|---|---|
| Top speed | 32 units/s (24 / 28 / 32 / 39 in 50 / 100 / 150 / 200 cc), boost x1.42 |
| Target lap | **1100-1500 units**, 32-45 s. Race: 3 laps |
| Road half-width `w` | 7-9 main road, 5-6 narrow, 3-4 alternatives, never under 2.5 where cats have to steer |
| Corner radius | steering alone 21, tightest drift 13, widest 80, comfortable drift 18-35. A drift takes 0.65 s to bite and is best begun 0.1-0.6 s before the corner. Below 12 nobody can follow at speed: use `slow` on the node, or widen |
| Leap from flat | 4.3 high, 27 long (0.87 s). Tap hop: 2.3 high, 15 long. With glide 38 long |
| Leap off an edge | 5 high: lands 27 beyond the edge (54 gliding); 10 high: 31 (72); 20 high: 38 (107). With a boost about 1.4 x further |
| Step up without jumping | up to 1.0 (hops automatically). 1.0-2.1: hauls itself up, slow |
| Ledge reached by leaping | up to 6 high directly; up to **10** by climbing the wall with full speed (12 is the absolute limit). Purrfect vault saves 0.6 s |
| `scratch` walls | climbing never tires (17 units/s), any height. Running at one on foot starts the climb |
| Wall-run | ordinary wall: 60 units long, gains 4-6 height when caught while rising, about level when caught late, then sinks. `scratch`: as long as you like at any height |
| Wall to wall | wall-jump crosses a corridor 6-12 wide, 10-20 units further on |
| Chimney | two facing walls 5-8 apart: kick up as high as you like, about 9 units/s |
| Rail | 36 units/s. Catch by landing within 1.1 sideways |
| Bounce pad | power 24 / 30 / 36 / 42 lifts 5 / 8 / 12 / 16 and carries 27 / 34 / 41 / 48 |
| Headroom | keep 2.5 free above every road, 5.5 where cats leap |
| Cat | 1.7 long, 1.35 high, 0.75 wide |

Gaps for the main route: at most 20 units level (bots and beginners in 50 cc jump 20, and need a margin). Put a bigger challenge on an alternative, or add a ramp (`surf: 'ramp'`: 1.27 x higher
leap + automatic trick), a boost pad before the gap, or `jump: 'glide'` and height.

Falling is a set-back of about two seconds. Early cups: most mistakes land you on a lower, slower road, not in the void. Late cups: be cruel, but honestly.

## Conventions

- Y up. A cat facing +Z has +X on its **left** and -X on its **right**. A right turn from +Z leads to -X.
- `yaw` / `rot` in degrees, 0 = facing +Z, 90 = facing +X. `at` is the centre of the *base* of a shape (balls: centre).
- Indoor scenes are about 10 units per metre (cat = mug-sized to a giant kitchen), outdoor 3.5-4 units per metre. Exaggerate freely.
- The kit is deterministic: use `k.rng`, never `Math.random()`.
- Only plain erasable TypeScript, imports with `.ts`. Everything runs in Node.

## Skeleton

```ts
export const track: TrackDef = {
  info: INFO.kitchen,
  build() {
    const k = new TrackKit(INFO.kitchen, STYLE);              // style: sky, fog, sun, ambient, shade, ink, bloom, grade, ambientFx (see StyleSpec)
    k.mat('floor', { tex: 'checker', color: '#f4e3bd', color2: '#6fb3b8' });    // declare every material before using it
    k.mat('sisal', { tex: 'sisal', color: '#d9b27c', surf: 'scratch' });        // how it behaves underfoot belongs to the material (or per shape: surf: ...)
    buildRoom(k); buildCounter(k); ...                        // your own functions, one per place
    k.start([0, 0, 0], 0);                                    // 8 grid slots behind this point, facing yaw 0
    k.main([...nodes]); k.alt('counter', { from: 'fork', to: 'join', weight: .5, skill: .3 }, [...nodes]);
    k.items([x, y, z], yaw); k.kibble([[...], [...]], 8); k.flyover({...}, {...}, {...}); k.killBelow(-20);
    return k.finish();
  },
};
```

Useful kit pieces: `box cyl cone ball torus lathe prism wedge extrude tube quad terrain cloth` (all take `{ mat, at, rot, scale, tint, surf, solid, top, bottom, id, grad, uvRot, world }`), `wall` with openings
and frames, `stairs`, `road` / `sweep` (swept along points, banked, looping, half-pipes), `rail`, `boostPad`, `bouncePad`, `mover`, `prop` + `place` (repeated things: define once, place many), `knockKind` + `knock`,
`light`, `sign`, `spectator`, `zone`, `group` (local coordinates), `deco` (no collision), `blocker` (invisible wall).
A `rail` built inside a `mover` rides along with it. Zones take `when: (t) => boolean` (race time) to puff, gust or switch in rhythm.

**Ready-made props**: `src/track/props/home.ts` (crockery, food, furniture, toys, lamps...), `knockables.ts` (small things to push off other things), `street.ts` (roofs, awnings, crates, signs, vehicles, lamps...),
`nature.ts` (trees, plants, rocks, fences...). Each file starts with a catalogue: names, sizes, options. Use them for the furniture of the world; build the *signature* pieces of your track yourself, by hand, in your own file.

Texture tiles have a sensible default size; `scale` in the material overrides it (world units per tile). The list of textures with what `color2` / `color3` mean is `src/gfx/texinfo.ts`.
`shade: 'glow'` for lamps, neon, screens (with `emissive`), `'glass'`, `'water'`, `'holo'` (light shafts). `glsl` in a material and in the sky lets you do anything special.

## Surfaces

`road` (default) `rough` (slow off-road) `soft` (rugs, sand: a bit slow) `ice` `slick` (cannot be wall-run or climbed) `scratch` (endless wall-running and climbing: always looks like sisal, bark or carpet)
`bounce` (`power`) `boost` `ramp` `puddle` `water` (splash, fished out) `kill` `sticky` (gravity follows the surface: loops, wall roads, ceilings; the route nodes there need `up`) `ghost` (no collision).
Ordinary walls can be wall-run and climbed unless `slick`. Use `slick` (or a `blocker`) where climbing would break the track, and roof things over or make them tall where nobody should go.
`oneWay: true` lets cats jump up through a floor (shelves, branches, awnings).
`push: [x, y, z]` on any surface carries whoever stands on it along at that velocity (world space): conveyor belts, escalators, currents. Give the material a matching `scroll`.

## Things that move

`k.mover(name, { motion, build, hazard?, avoid?, solid?, castShadow? })`. `motion(t, pos, quat, ctx)` writes the transform for race time `t`; make it loop. Cats ride on movers, wall-run and climb on them and inherit their speed when they leap off.
`ctx.leaderLap` (1-based) and `ctx.finalT` (seconds since the leader began the final lap, -1 before) let the world change: a tree topples, a dog wakes up, a tide rises. Keep such motions continuous (ease with `finalT`).
`hazard: { kind, radius, offset?, when?(t) }` hurts cats that touch that ball ('spin' bowled over, 'squash' flattened, 'launch' thrown up, 'bonk', 'splat'); `when` = only while it is dangerous (a foot coming down). Bots look ahead and
dodge or wait. `avoid: radius` makes bots steer around a harmless solid thing. A hazard must be readable: a clear rhythm, a shadow or a sign, and always a gap.
A cat fails the same spot three times? It gets carried across. Nobody is ever stuck, but do not rely on it.

## Routes: how bots, progress and respawning know the way

`k.main(nodes)` is a closed loop in driving order; node 0 is on the finish line. Put a node every 10-25 units on curves, less on straights: `{ p: [x, y, z], w: halfWidth }` with `p` **on the floor**.
Flags describe the stretch **after** a node:

- `jump: 'hold'` leap here (full height). `'tap'` small hop. `'glide'` leap and hold on. The stretch after it is airborne, so **the next node is where the cat lands** (or grabs a wall, or stands on top of a ledge).
- `air: true` airborne without jumping: running off an edge, being bounced or fired from a cannon. Next node = landing spot.
- `wall: 'L' | 'R'` wall-running, with the wall on that side. Nodes sit ~0.6 from the wall, at the height of the feet. Put a `jump` on the node where the cat should wall-jump off.
- `climb: true` straight up a wall and over the edge: this node at the foot (or where the leap meets the wall), next node on top, a little in from the edge.
- `rail: true` along a rail: first node where it is caught, next nodes along it.
- `slow: 0.8` bots aim for that share of top speed around here. `tag: 'fork'` names a place for alternatives. `up` for sticky roads.

`road(...)` returns a path whose `.nodes(spacing)` are ready-made route nodes: `k.main([...a.nodes(), { ... }, ...b.nodes()])`.

A leap onto a counter: `{ p: [0, 0, 20], jump: 'hold' }, { p: [0, 6, 30] }` where the counter's edge is at z = 27: take off 6-9 units before the wall.
A gap: `{ p: edge, jump: 'hold' }, { p: other side + 3 }`. Dropping down: `{ p: at the edge, air: true }, { p: landing, about 27 further for 5 high }`.
Chimney: see `src/track/defs/_proving.ts`. Bots time leaps onto movers by themselves, provided the landing node is where the mover passes.

`k.alt(name, { from, to, weight, skill, needs }, nodes)`: starts at the main route's `from`, ends at `to`. `weight` 0..1 = how often bots take it, `skill` = how good they must be, `needs: 'feather'` for feather-only
shortcuts. `when: 'early' | 'final'` = the route only exists before / during the final lap (`settle` = seconds into the final lap until it is ready). The main route must work on every lap.
Player progress follows alternatives automatically, so **every way a player can sensibly go must be a route**; anything skipping more than 14 % of a lap without a route does not count.

## Learned the hard way

- Overhangs up to ~2 units (worktops, eaves, mattress edges) can be climbed round. Deeper ones stop the cat.
- No narrow crevices beside ramps or between furniture and road: things wedge there. Fill them, or put a `blocker` across.
- After a vault the cat lands at speed about 5 units in from the edge: leave 15 units of floor before the next hard thing.
- Give a landing 1.5 x the width of the road that leads to it, and something soft to miss into.
- Routes that run side by side at the same height confuse everyone (bots, minimap, players). Separate them by height or by at least 12 units.
- An alternative whose exit crosses the main road needs a merge at a shallow angle, never at 90 degrees into traffic.
- A `jump` node wants a straight run-up of ~15 units pointing at the landing.
- `node tools/sim.ts <id> --trace` prints every state change; `node tools/trace.ts <id> <route> 0.95 <t0> <t1> 0.1` follows one bot (route 0 = main only, k = k-th alternative) and prints position, buttons and events between two times.
- `STUCK (climb)` means a bot is hanging on a wall it cannot get over: too high (12+ without `scratch`), or something overhead.

## Working method

1. **Sketch in numbers first.** Write the main loop as a list of segments with lengths, headings and heights, and check it closes and never crosses itself at the same height. Then the alternatives.
2. **Block it out** with plain boxes, then `node tools/sim.ts <id>`: static checks, a solo lap by a good and a poor bot, every alternative, and an eight-cat race with items. Fix the route until
   there are no static problems, both solo laps have no falls, every alternative is reached and works, and all eight cats finish the race with few falls (under ~4 per cat in early cups).
   `--trace` prints every state change with positions, `--no-race` / `--no-alts` / `--cc 50` / `--seeds 3` help. An alternative at skill 0.95 should beat the main route by 0.5-2 s.
   Also run `--cc 50` and `--cc 200 --no-race` before you are done: jumps must work at all speeds.
   Then `node tools/human.ts <id>`: a clumsy person with a keyboard (leaps up to 0.18 s early or late, a wandering line) drives twelve laps. Aim for less than 0.25 falls a lap and "no bad spots";
   a place it lists is unfair to people even if every bot manages it: widen the landing, shorten the gap, or put something soft below. `node tools/human.ts <id> 150 6 2` is twice as clumsy, for the early cups.
3. **Look.** `node tools/look.mjs <id> <outdir>` makes a map with the routes drawn in, a tilted view and contact sheets of the racing camera; `at:240`, `sheet:100:300`, `cam:...`, `time:12` for details.
   Read the pictures. Is the road obvious in every single frame? Is something interesting in every single frame? Is any frame empty, flat, grey, or confusing? Is something floating, z-fighting, or stretched?
4. **Dress it**, from big to small: architecture and landmarks, then furniture, then things to knock over, signs, spectators, lights. Look again. And again. Most of the quality comes from this loop.
5. Performance: under ~450k triangles and ~25 materials; repeated things through `prop` / `place`. 8-12 lights near each other at most.

Checklist before you finish: 3+ alternatives; 3-4 rows of item boxes (at a place where all lanes can reach one, 250-400 units apart, one also on a high road); 30-60 kibbles that lead the way; 20-60 knockables where cats
actually run; 8-25 spectators; 3 flyover shots of 3-4 s that show off the set pieces and end near the start; something moving; a start/finish area with a straight of 80+ units; no invisible surprises.
