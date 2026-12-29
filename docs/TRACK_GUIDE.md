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

## Right from the start

Somebody played all sixty-four courses of 1.3.0 and wrote down thirty things that went wrong. Hardly any of them belonged to one course only. So this is the list to build from, not the list to mend from:
read it before the first box stands, and again before a course is called finished. In brackets: where it happened, more about it in `docs/issues/`. What a test can find by itself, `node tools/ready.mjs <id>` looks for.

**The other side is not the front driven backwards**
- [ ] **Where a stretch does not work the other way round, build another one there.** The front's exact layout is not sacred: a bend, a climb, a whole leg may go. Ask of every set piece: would I have built it like this for this direction?
      Signs that the answer is no: one leaps at something one cannot see, one lands facing a wall, one needs an arrow to understand it, it is only there because the front has it.
      (The trampoline into a right angle on 2:59 AM is a banked bend now; the chimney of Midnight Snack a ramp that winds round it; the geyser of Brain Freeze throws one on to a road of its own.)
- [ ] Everything that moves, runs or points has been turned round: trains, belts, water, wind, paint, chevrons, lights along the road, flying beasts (Return Ticket, Vanishing Point). A belt that holds people back looks like it: red, never the colour of the ones that help (Low Tide).
- [ ] What funnels in stands on the side one comes in from, and never on the side one comes out of (Good Mourning). What was a ramp down is a lip now, and what was a back, an underside or an open end is what one runs at: go round every body once from the new side.

**No lap feels like a row of the same thing**
- [ ] Write the lap down as a list of stretches before drawing it: what do the paws do there that they did not do just before? No two neighbours ask for the same thing, no bend of the same size comes more than twice.
- [ ] One straight long enough to run flat out, one bend long enough to drift all the way round, one place where one sees the others above, below or coming towards one.
- [ ] Music that changes with the places follows the cat, never the clock: versions that run in step, and zones on the road that move the faders (as on Needle Drop). Try it slow, fast, and on the Backside.
- [ ] A road that draws a picture from above is a treat for a few courses, and only where the picture does something in the race. A picture that repeats itself (the teeth of a gear) makes a road that repeats itself.

**One always knows which way is on**
- [ ] The picture never turns far in a moment. On to a ball or a planet one goes over the top, never along its belly, so that left stays left (Planet Mewton). A flight begins the way the ramp points and ends the way the road runs.
- [ ] If something has to turn people round, the thing they land on does it, in that moment, and the bounce already goes the right way (the cherry on Purrmafrost).
- [ ] No flight or ride longer than about two seconds in which there is nothing to do. Land people on something they can run on.
- [ ] Where the last lap goes another way, the old way is shut where everybody can see it, all across, and light runs ahead along the new one (The B-Side). Nobody should need a second look at full speed on lap three.
- [ ] Into the dark: the road's edges stand up and shine before one is inside, and one colour means "road" and nothing else down there (Planet Mewton).
- [ ] A lap that has not begun yet says so (`track.runUp`), and what hangs in the picture hangs on something one can see (Time Flies, Silent Pill).

**Falling is over quickly**
- [ ] Look down from everywhere one can fall: either there is a way back that one sees and that takes about a second, or there is water or a `kill` surface right there. A floor with neither is a trap, however pretty (Needle Drop, Unplugged, Last Bell).
- [ ] A long leap over a lower bit of road needs a catcher in between, or a missed jump lands on the wrong lap (Feeding Time).
- [ ] **A daring short cut may cost the paw, and the better it is, the more it may.** Whoever misses it is fetched at once: a `kill` surface or water right below, no wandering about. A lane that leads home by itself is the exception, for places with
      ordinary ground underneath where a `kill` surface would make no sense (the raspberry under the cherry of Purrmafrost, over a short bit of offroad); then it is half a second to a second slower than the road.
- [ ] Whoever misses a rope or a rail at its very start gets back on the road or is fetched, on the last lap as well (The Tail End).
- [ ] A landing (`safe`) at least every 60 units on side ways, or the paw carries people a long way back. A floor that sinks between laps says so (`ebb`).
- [ ] Below a wall one has to climb: what happens to somebody who was hit just before the leap?

**Nothing to get caught on**
- [ ] No gap between road and hedge, wall or furniture that a cat fits into: nothing from a hand's breadth to 2 wide, not beside, not behind, not between two boxes. Walls that kick people round a corner are closed at both ends and over the top (Homeroom Stretch, the mirrors of Cirque du Sommeil).
- [ ] Bodies are hollow. Close their ends, let the lowest 2.5 of whatever one can run into stand upright, and put a `kill` sheet inside. Along a bend use one sweep, never a row of boxes.
- [ ] Nothing solid without a picture. The other way round is fine: `kill` nobody sees, where nobody should be.
- [ ] Trampolines, mattresses and tables have no lip on the side one comes from: a hem flatter than 45 degrees that ends below the paws of the lowest cat, and throws like the middle does (Feeding Time, Second Opinion).
- [ ] A `scratch` wall has an edge one can get over along its whole width and is at least 5 wide. Posts and pillars are too thin to run along, so none stands where people jump (Late Returns).
- [ ] A jump off a wall lands on a floor that leads on, not on a roof that slopes into the soup. The boost pad comes after the bend, not before it (Bad Manors).
- [ ] A tube whose ceiling can be run on ends slick, with a `footing` or an awning that brings people down on their paws (Ant Misbehavin').
- [ ] Rails, glass and kerbs are higher than a jump (4.4) or low and sloped. Anything lower than 2.15 is climbed over.
- [ ] Nothing hangs over a rail: 5.5 free above it all the way, and for 8 beyond a bend, or a hop ends on that shelf, beam or floor instead of on the rail. The post a rail rests on, the board it lies on and the hole it runs through do no harm. Where people are meant to get off to the side,
      a floor lies there that leads on; if there is none, the rail keeps them (Low Tide).

**Toys answer**
- [ ] Whatever people can press, tear or push over shows at once that they have, and keeps showing it: torn paper stays torn (Getaway Cat), the button that is playing is lit (Needle Drop).
- [ ] What belongs to the people is left alone by the robots.
- [ ] If it looks as if one could run on it, one can (the bones in Catlantis).
- [ ] A short cut pays at all four speeds. Flights that take the same time at 50 and at 200 cc are too slow for the fast ones: shorten them with the class.
- [ ] No boost pad just before a place where fast cats fly too far.

**A new cat** has a voice of its own that is also heard while racing, and comes in a box that says something about it and opens at the press of a button.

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
| Jump off a single wall | outwards, as long as the road does not run straight at that wall: there it is a push up the wall and an early vault (brake and jump = back all the same). A place meant for a jump back needs a second wall within 14, a kick wall, or a route that turns back there |
| Rail | 36 units/s. Caught by whoever lands within 1.1 sideways, and by whoever comes falling along it (up to 20 degrees or so askew) within 2.2: the last third of a second draws him in. A hop comes down on the same rail, round bends, uphill and down. With the stick to one side it goes to the next rail there: 1 to 3.4 beside it is a lane, up to 5.5 can be reached, but never through a wall that stands in between. With no rail on that side it lets go if there is a floor or a wall to come down on from where the race goes on; if not, it comes down on the same rail |
| Bounce pad | power 24 / 30 / 36 / 42 lifts 5 / 8 / 12 / 16 and carries 27 / 34 / 41 / 48 |
| Headroom | keep 2.5 free above every road, 5.5 where cats leap |
| Cat | 1.7 long, 1.35 high, 0.75 wide |

Gaps for the main route: at most 20 units level (bots and beginners in 50 cc jump 20, and need a margin). Put a bigger challenge on an alternative, or add a ramp (`surf: 'ramp'`: 1.27 x higher
leap + automatic trick), a boost pad before the gap, or `jump: 'glide'` and height.

Falling is a set-back of about two seconds. Early cups: most mistakes land you on a lower, slower road, not in the void. Late cups: be cruel, but honestly.

## What belongs to a track

Everything is found by the name of its file. A track appears in the game (menus, cups, tools, builds) as soon as its first file exists, and nothing breaks before that.

| file | what | without it |
|---|---|---|
| `src/track/defs/<id>.ts` | the front, `export const track: TrackDef` | the track is not offered |
| `src/track/defs/<id>_back.ts` | the Backside, `export const track`, with `INFO['<id>-b']` | the Backside is not offered; a cup needs all four for a Grand Prix |
| `src/ui/posters/<id>.ts`, `<id>-b.ts` | the picture in the menus, an SVG scene of 320 x 180; how, says the top of `src/ui/posters.ts` | a Backside gets its front's, turned over, in the evening |
| `src/game/chores/<id>.ts`, `<id>-b.ts` | the list for While You Were Out: `export const slip: Chore[]`, `export const when = 'before breakfast'`; how, says the top of `src/game/chores.ts` | a list that fits any track |
| `src/audio/songs/<id>.ts`, `<id>-b.ts` | the song | a Backside plays its front's after dark: slower, lower, darker (`node src/audio/check.ts <id>-b`) |

While a track is not finished its TrackDef says `draft: true`: the page server offers it, `tools/build.mjs` leaves it out. Take the word out when the track is done.

Names, mottos, difficulty, colours and the order of the cups are in `src/track/infos.ts`, which is the only place that knows all tracks. The id of a Backside is `<id>-b` everywhere (saves, ghosts, tools, `?race=`); only its file is
called `_back`. The page server notices a new file only when the file that
looks for it is touched: `touch src/track/index.ts src/ui/posters.ts src/game/chores.ts src/audio/songs/index.ts`. Look at a poster with `dev/ui.html?screen=tracks&cup=<cup>`, and `&side=1` for the Backsides; `&have=files` shows what players get to see now.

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
`shade: 'glow'` for lamps, neon, screens (with `emissive`), `'glass'`, `'water'`, `'holo'` (light shafts). `glsl` in a material and in the sky lets you do anything special; functions and constants that it calls go into `pars` of the material.

## Surfaces

`road` (default) `rough` (slow off-road) `soft` (rugs, sand: a bit slow) `ice` `slick` (cannot be wall-run or climbed) `scratch` (endless wall-running and climbing: always looks like sisal, bark or carpet)
`bounce` (`power`) `boost` `ramp` `puddle` `water` (splash, fished out) `kill` `sticky` (gravity follows the surface: loops, wall roads, ceilings; the route nodes there need `up`) `ghost` (no collision).
Ordinary walls can be wall-run and climbed unless `slick`. Use `slick` (or a `blocker`) where climbing would break the track, and roof things over or make them tall where nobody should go.
`oneWay: true` lets cats jump up through a floor (shelves, branches, awnings).
A tube whose walls and ceiling hold paws (`sticky`, or gravity of its own) has to end with a slick last stretch and a `footing` (`src/track/defs/tube_ends.ts`) that reaches a little beyond the mouth, or whoever ran along the ceiling comes out upside down. Run `tools/skips.ts` afterwards: too long a footing makes a leap down the middle a short cut.
Swept bodies and boxes are hollow, drawn from outside and solid from both sides. Close their ends (`caps`), and where one can creep in all the same, put a kill sheet inside, 0.1 to 0.2 above the floor and well short of the faces.
What paws sound like comes from the material's texture; `foot: 'metal'` in the material or the surface says otherwise (`FootSound` in `src/core/types.ts`). `foot: 'keys'` is a piano: another note every three units, always in the key and at the speed of the song that is playing (noir).
`push: [x, y, z]` on any surface carries whoever stands on it along at that velocity (world space): conveyor belts, escalators, currents. Give the material a matching `scroll`.

## Things that move

`k.mover(name, { motion, build, hazard?, avoid?, solid?, castShadow? })`. `motion(t, pos, quat, ctx)` writes the transform for race time `t`; make it loop. Cats ride on movers, wall-run and climb on them and inherit their speed when they leap off.
`ctx.leaderLap` (1-based) and `ctx.finalT` (seconds since the leader began the final lap, -1 before) let the world change: a tree topples, a dog wakes up, a tide rises. Keep such motions continuous (ease with `finalT`).
`hazard: { kind, radius, offset?, when?(t) }` hurts cats that touch that ball ('spin' bowled over, 'squash' flattened, 'launch' thrown up, 'bonk', 'splat'); `when` = only while it is dangerous (a foot coming down). Bots look ahead and
dodge or wait. `avoid: radius` makes bots steer around a harmless solid thing. A hazard must be readable: a clear rhythm, a shadow or a sign, and always a gap.
A cat fails the same spot three times? It gets carried across. Nobody is ever stuck, but do not rely on it.
Whoever drops more than 3 below the road is fetched at once if there is no way back up that takes about a second (`sim/overboard.ts`), and whoever is beside it on the level or higher and gets nowhere, after a second or two (after two and a half, if he is less than 16 from its edge and nothing stands in between). If people are meant to get back by themselves, build the way so that it can be seen and is short: a slope, a ledge up to 6, a `scratch` wall, a vent. Ground nobody should ever stand on is still better as `kill` or `water`.
The paw sets down at the nearest `safe` sample behind (plain fixed floor, no leap or wall in the next 7 samples): a side way of 60 or more without one costs whoever falls off it all of that, so give long rails, flights and rafts a landing in between.
A `scratch` wall must have an edge one can get over along its whole width: under a balcony or a table top it is a trap. Walls to run along are at least 5 wide; posts, legs and pillars thinner than that are glanced off.

## Characters

`k.star(name, who, { at, rot, act, ... })` puts a cat on stage that belongs to the track and does not race: one line, no model, no shader. `who` = an id from the list below, any cat of the roster (`'biscuit'`), or a `CatLook` of your own.
They are for looking at. What hurts stays a mover with a `hazard`; what is solid stays a `blocker`. For crowds use `k.spectator`: a star costs as much as a racer (a dozen close together is fine, thirty is not), a spectator next to nothing.

```ts
k.star('lord', 'nosfuratu', { at: [0, 4, 80], rot: 180, act: 'rise', when: (t, c) => c.finalT >= 0 });            // only there on the last lap
k.star('myew', 'myew', { at: [30, 9, 0], rot: 90, scale: 4, act: 'sing' });                                        // her lips and feet follow the song by themselves
k.star('late1', 'student1', { path: [[0, 0, 0], [0, 0, 60], [40, 0, 60]], speed: 16, start: 2 });                  // runs round this loop; closed: false = there and back
k.star('ice', 'nyanderthal', { at: [0, 0, 5], act: (t, c) => (c.finalT < 0 ? 'frozen' : 'win') });              // another act: any time, no jump
k.star('bat', 'nosfuratu', { at: [0, 20, 0], act: 'swoop', motion: (t, pos, quat, ctx) => { pos.x += 30 * Math.sin(t); } }); // like a mover's, but starts from `at` and `rot`
```

- `scale` 1 is the size they are meant to be: a racer's for most, 5.4 times that for the Lord. Feet at `at`, face towards +Z before `rot`. Inside a mover's `build` they ride on it (then `motion` is in its space too).
- No `act` = what this one is best at (Myew sings, the clown juggles, mercats swim). `when(t, ctx)` = is there at all; `from` = race time of the first entrance; `ghost` = 0 solid .. 1 hardly there, or a function; `mood` 'happy' 'angry' 'smug' 'sad' 'panic' 'sleepy'; `watch: false` = does not follow the racers with its eyes;
  `bpm` = to dance to where no music runs (otherwise they dance to the song of the track); `speed` without a `path` = runs on the spot (treadmills, or for a `motion` that lies); `lod: 0` for the finer model if the camera gets very close.
- **Words that change**: `k.board({ at, rot, size: [w, h], words: (t, ctx) => ({ big, small }), fg, bg })` paints a surface anew whenever the words are others than before (return the same object as long as they are the same). `words: 'song'` = the line Catsune Myew is singing, `idle` = what it says while she is not. Mirrored races turn it round by themselves.
- **On a big screen**: no texture needed. Leave a box about `scale` deep open behind the frame of the screen, glowing at the back, and put the star in it: the picture is sharp from everywhere, and she casts light and shadow. `karaoke.ts` has the words for a sign below.
- **Acts** for everybody: `idle sit loaf sleep groom wave win lose wiggle stand walk run dance sing talk shout point bow tiphat eat rise float swoop frozen hang robot`, for the gunslinger `whip` (his tail), for mercats `swim`, for clowns `juggle`. `walk` and `run` take their pace from how fast the star moves; "gallop" is `run` for those on four legs.
  `rise` = out of a casket at `at`: flat on the back, up in 3.4 s, a yawn, then floating (5 s in all; it begins when `when` becomes true). On two legs `sit` is on an edge or a chair at `at`. `hang` wants nothing behind it: the scarecrow brings his own pole.
- **Who**: `nosfuratu` (huge, see-through, caped) · `myew` (pop star, two tails) · `noname` (gunslinger in boots) · `nyanderthal` · `nyanderthal2` (the same one on holiday, with an ice cream; `eat`) · `student1` .. `student6` (uniform, toast) · `mercat1` .. `mercat3` · `ringmaster` · `clown1` `clown2` · `spayed` (detective) ·
  `cave1` .. `cave3` · `robot1` .. `robot3` · `pale` (talks to a squid ring) · `scarecrow`. All of them at once: `node tools/look.mjs _stars out cam:0,7,26,0,2,-4`; or `dev/cats.html?view=cast`; one of them: `dev/cats.html?cat=myew&view=tall,tallback`.
  A new one = a look, clothes and an act in `src/cats/stars.ts`. Clothes add up (`accessory: 'uniform-skirt+glasses'`, names at the end of `starkit.ts`); `quirks: ['upright']` = two legs and a body for clothes, `['fins']` = a fish's tail.

## Sounds

`k.zone('trigger', at, size, { name: 'sfx:geyser', when? })` plays a sound where the cat is that enters the zone, at most once in 2.5 s for each name (`when: (t, ctx) => boolean`: only while something is going on). Put the
zone where the sound is wanted, a little early: a cat covers 32 units in a second. Every sound can be used on every track. Footsteps, items, bounces, splashes and things that break make their noises by themselves.
What a place sounds like when nobody passes is its `ambience` in `infos.ts`: every new track has one of its own in `src/audio/ambience.ts`. (`noir` rains harder the longer the race lasts; `noir-b` dries up.)

Made for the new tracks:

| name | what it is, and for whom |
|---|---|
| `portal` | into a picture, a hat or a hole in time and out again; the plop comes after 0.3 s (circus, time, manors) |
| `geyser` | gurgles, bursts after 0.4 s, 2.8 s in all (burrow, catlantis; ice: the crack that blows) |
| `bubbleIn` | one gulp, and you are inside a bubble (catlantis) |
| `bubblePop` | and out of it again, dripping (catlantis; soap, foam) |
| `crossingBell` | two tones on a pole, 2.5 s: level crossing, tram (homeroom, kaiju) |
| `schoolBell` | four notes from the loudspeaker on the roof, 5 s (homeroom) |
| `whipCrack` | cracks after 0.14 s (west, circus) |
| `trainWhistle` | steam, short and long, 2.4 s (west, burrow) |
| `vinylScratch` | a record moved by hand, four ways (needle) |
| `needleDrop` | thump, crackle (needle: start, tonearm) |
| `giantStep` | one step of something enormous; one zone or `when` for each step (kaiju, vet, manors, time) |
| `topple` | a building leans for 1.1 s, falls, and the lift goes ding; 4 s (kaiju) |
| `dinosaur` | a long-neck says something, 1.9 s (time; kaiju in a pinch) |
| `robovac` | beep, and it drives past, 2 s (time). The item has its own: `roomba` |
| `stamp` | rubber stamp, hits after 0.2 s (mewton, vet, burrow) |
| `jar` | a lid is turned and pops off after 0.4 s (second, vet) |
| `organSting` | da-DAAA (manors, vet, the Backside of circus) |
| `coffinLid` | creaks for a second and falls open (manors; heavy doors, chests) |
| `ghost` | ooooh, 1.7 s, three voices (manors, the Backside of circus) |
| `monsterYawn` | something very large wakes up, 3.4 s (second, cloud, manors) |
| `iceCrack` | a crack runs through the ice (ice) |
| `sonar` | ping, and the answer is a mew (ice) |
| `catapult` | lever and rubber band throw a cat (the Backsides of cardboard, library and dojo; second) |
| `cannon` | bang (circus, west; fireworks) |
| `siren` | wound up by hand, 4.3 s: wait for 1.5 s before the lights go red (vet, kaiju) |
| `goose` | honk (barley) |
| `flyby` | a propeller plane passes, loudest after 1.3 s (cloud, kaiju) |
| `saucer` | lifts off, 2 s (mewton) |
| `flood` | a wall of water arrives after 1.3 s, 5 s in all (noir, catlantis, the Backside of harbor) |
| `carHorn` | small car, taxi or van (homeroom, noir) |

Older ones that go with places: `thunder` `train` `bell` `gong` `crowd` (cats cheering) `dogBark` `steam` `creak` `toaster` (it pops) `whoosh` `camera` `pageTurn` `clockTick` `hiss` `bounce` `splash` `boostBig` `feather` (harp)
`knockMetal` `knockWood` `knockGlass` `knockCeramic` `knockPaper` `boxPop`. All names: `SFX_NAMES` in `src/audio/sfx.ts`.

**Songs that change** (`versions` in the song: needle has funk cats chip house, time has stone park future). A launch pad is a `bounce` surface with a trigger zone just above it:
`k.zone('trigger', [x, y + 2, z], [8, 4, 8], { name: 'music:drums:next' })`: whoever sits at this computer and enters swaps the `drums`, the `music` (with the bass) or the `lead`, for everybody (robots change nothing); `all` = all three; a name instead of `next` picks that version.
`my-` in front (`'my-music:all:park:0.8'`) = the same, for holes in time. All of these listen only to people at this computer, every one of them in split screen, until their cat is home; the last press counts. `my-sfx:<name>` = a sound that is only heard when a person sets it off. The last number is the fade in seconds. A song always starts with its first version, so another one needs a zone just behind the start.
`'fader:all:house'` = a crossfader: as far as a person has come through the zone (if there are several, the one who came in last) along its own z (use `rot`), a ferry for instance, so far it is pushed, and there it stays. `'fader:filter'` closes a filter the same way (0 = open).
`'my-music:drop'` = silence, and one to two beats later everybody is back exactly on a beat. The simulation does not know which version is playing: whatever a pad shows can read `ctx.fired`: `by people:<zone>`, `by robots:<zone>`, `flash:<zone>` (twice a second at most), `at:<zone>` (how far a fader is); see `needle_desk.ts`.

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
Player progress follows alternatives automatically, so **every way a player can sensibly go must be a route**; leaving the road to come back more than about 38 units further on than one has run does not count, and the big paw fetches whoever keeps at it.

## Special machinery

`import * as F from '../feats.ts';` Every function takes the kit first and does zone, collision, motion, bots, camera, respawn, replays and the mirrored track by itself. All of it runs on two small
courses: `/?race=_proving2` and `/?race=_proving3` (`src/track/defs/_proving2.ts`, `_proving3.ts`); copy from there. Keep the whole track within 1300 units of the origin (the ghost recorder ends there).

**Gravity.** Route nodes in there need `up`; the helpers hand out finished ones.

```ts
const shaft = F.pipe(k, { along: [[0, -10, 0], [0, -110, 0], [0, -140, 12], [0, -150, 50]], r: 14, mat: 'rock', up: [0, 0, 1] });      // inside, all the way round; upright = one runs down it
{ const q = shaft.at(40, 90); k.group({ at: q.at, rot: q.rot }, () => k.ball(1.4, { mat: 'wall' })); }                                 // an obstacle: 40 along, 90 degrees round
const stalk = F.pipe(k, { along: [a, b], r: 7, mat: 'stalk', outside: true });                                                       // round the outside of a pole
const moon = F.planet(k, { at: [0, 0, 0], r: 30, reach: 12, power: 0.6 });                                                           // draw the ball yourself
k.main([..., ...shaft.nodes({ from: 6, deg: (s) => s * 0.8 }), ..., moon.node(0, 90), moon.node(0, 60), ...]);
k.zone('gravity', at, size, { power: 0.5 });                                                                                         // only lighter: bubble, night side. power: (c) => c.leaderLap > 1 ? 0.5 : 1 works too
```

- `r` 10-16 inside, 6 or more outside, 25 or more for a planet (30 holds 200 cc with `power` 0.6). `deg` may wander 1-2 degrees a unit. `reach` = how far off the surface it still pulls: leave no other road inside it.
- Lead in with a curved `sticky` road (radius 10) whose nodes have `up`, or drop into the shaft. A pipe with bends pulls in a box round all its points: give `box: [min, max]` if something else is in there.

**Laps that differ.** *One stretch:* `k.alt('leg3', { from: 'fork', to: 'join', when: 'final', instead: true }, nodes)`: in the final lap this **is** the main road (progress, bots, minimap, respawn), before it does not exist. Whoever is on the old stretch when `settle` is over finishes it there, unless the new way is nearer: leave the old road whole, or let the new one lift them off it. If the floor of such a way sinks on a later lap (water that drains away), say by how much: `ebb: 6`. Without it the big paw takes whoever runs down there for fallen.
`when: 'early'` = the other way round. Close the old way for good with a mover (`c.finalT`). *Whole laps:* put all of them into `k.main` one after the other and say where each ends: `k.laps('era2', 'era3', 'end')` (a run-up before the first one: `track.runUp`, so far the display says lap 0)
(tags; a run-up simply belongs to the first). `laps: 3` in the info must be the same number. `_proving3` has it with portals in between.

**Portals.** `const P = F.portal(k, { at, rot }, { at, rot }, { w: 9, h: 8, round: true });` gives two route nodes: `k.main([..., ...P, ...])`. `rot` = the way one *runs* through it, at both ends. Speed is kept and turned, camera, bots and
loose things follow, sound and flash are there. `mat: null` = no picture in it, `both: true` = also back again. Leave 15 straight units before it and 10 of floor behind.

**Water.** `const level = F.water(k, 'tide', { at: [x, z], size: [w, l], level: (t, c) => -4 + 6 * F.ease(0, 20, c.finalT), mat: 'water' });` Below 3 units/s, please. `deep: false` = one wades. `flow: [6, 0, 0]` or
`{ path, speed }` = a current (8 is a lot across a road 16 wide). `F.float(k, 'crate', { at, level, build })` lies there until the water lifts it; `path` and `speed` let it drift.
`F.flood(k, 'wave', { along, half: 9, start: 24, mat, foam, float: (i) => k.cyl(3, 0.6, { mat: 'pad' }) })` = a wave down a road in the final lap, `start` seconds (at 150 cc, others in proportion) after the leader has begun it. It makes 21 units/s (at 150 cc, others in
proportion): whoever keeps running gets away. Whoever does not sits on the next float and rides to the end of `along`; jump gets off. `along` ends where the road goes on. `start` = when the *last* cats should be about 60 units past its beginning. Curves of radius 40 or more.

**Kick turns.** `const T = F.kickTurn(k, { at, from: 180, turn: 90, mat: 'pad' });` The road hits a wall at an angle, one leaps off it and flies on in the new direction: `k.main([..., ...T.nodes, ...])`, `T.out` = the new heading.
`turn` 60 to 130, + = left. Bots do it in all four classes. It lands 15 (50 cc) to 28 (200 cc) units on: 30 units of floor, 12 wide. For two in a row drop the last node of the first: `...one.nodes.slice(0, -1), ...two.nodes` (48 units apart).

**Big ones.** `F.chaser(k, 'monster', { who: 'last', lead: -14, speed: 30, den: 20, when: (t) => t > 6, hazard: { kind: 'spin', radius: 2.5 }, build })` runs along the road behind the last cat (`lead` + = ahead; `who: 'leader'`), sleeps at `den` until `when`.
`pose` moves it on top of that; `carry: { seat, hold, radius, offset }` instead of `hazard` picks cats up within `radius` and sets them down after `hold` seconds (any `k.mover` can have it).
**Size.** `k.zone('size', at, size, { power: 0.5 })` makes whoever is in it half as big, 1.8 a giant (tried: 0.5 to 1.8); outside they grow back, so cover the whole stretch.
**Records.** `F.record(k, 'lp', { at, r: 33, rpm: 3, last: -3, mat })`. The rim moves at 0.105 x rpm x r: stay under 12 units/s where the road crosses it.
**The beat.** `F.drop(t, bpm, { every: 4, on: 0 })` = 1 up, 0 exactly on the beat: `p.y = 0.5 + 14 * F.drop(t, 128)` for a crane, with a `hazard` whose `when` is `F.drop(...) < 0.1`. `F.beat(t, bpm)` gives the number of the beat and how far into it.
**Memory.** `F.remember(k, 'cork', at, size)`, then in any motion `F.since(t, c, 'cork')` = seconds since somebody first ran through there, or -1. **Veins:** `surf: F.VEIN` = a strip on a wall that speeds up wall-runners.
**Mirrors.** `F.mirror(k, { at, rot, w: 36, h: 14, stretch: [0.7, 1.5, 1], lead: 0 })`: everybody within 34 units in front has a double behind the glass; `rot` = where its face points. Build a dark, simple room behind it, at least as deep as the road is
wide, closed at the back: the doubles are real and can be seen from there. Not for floors.

**Looks: light that changes with the lap.** Up to four `looks` in the style, each only what is different, and `wear` says which:

```ts
looks: { film: { grade: { saturation: 0, contrast: 1.2 } }, night: { sky: { top: '#0b1030', stars: { amount: 1 } }, sun: { intensity: 0.45 }, mist: { density: 0.06 } } },
wear: (c) => c.lap === 1 ? 'film' : c.finalT >= 0 ? 'night' : '',            // '' = the style itself; melts within `fade` seconds (2.5)
wear: (c) => ['', 'night', F.ease(0.3, 0.8, c.race)],                         // or exactly between two: a sunset over the whole race
```

- `c`: `lap` and `s` (units into it) of the cat in this view, `lead` (the leader's lap), `laps`, `finalT`, `race` 0..1, `t`. Split screens may wear different ones. For "everybody at once" use `lead` or `finalT`, for eras `lap`.
- All numbers and colours of sky, sun, ambient, shade, fog, mist, ink, bloom, grade and wind can change. Kinds cannot (`shade.hatch`, `clouds.style`, `glsl`): no shader is built during a race. Behind a portal, `fade: 0.6`.
- `cel` (below) melts as well, if the style itself has one: whether there is one at all is decided when the track is built.
- `k.light(..., { look: 'night' })`, `ambientFx: [{ kind: 'snow', amount: 1, look: 'night' }]` are only there in that look. In any `glsl` (materials, sky, grade): `uWear.x` .. `uWear.w` = share of the first to fourth look (lamps: `emissive *= uWear.y`).

**Giants.** `giants: 1` in the style says that the racers are fifty feet tall: wherever one of them comes down or skids there is a ring of dust, a deep thud, a short shake for whoever is near (none if shaking is off in the settings) and now and then a car alarm, and whatever is knocked over goes up in dust. A paint may then ask who is where: name `uPaws[8]` (xyz, w = how fast it runs on the ground) and `uSteps[8]` (xyz of the last landing, w = seconds ago) in its `pars`, as `GIANTS` in `src/track/defs/kaiju_ground.ts` does.

**The animated look.** `cel: {...}` in the style draws the whole track like an animated film: two flat tones with a coloured shade, a brush for a pen, printed dots along the edge of cast shadows,
an edge of light on cats and things, streaks at top speed, wedges and a ragged star at a hit. Together with `onTwos: 12` cats, bystanders and effects hold every drawing for a twelfth of a second; camera, travel and
movers stay smooth. A track without `cel` compiles and costs nothing of it. `STYLE` and `EVENING` in `src/track/defs/homeroom_plan.ts` are the two to start from.

| number | what it does |
|---|---|
| `world`, `fur`, `cloth` | what paint is multiplied by in the shade: a colour, never grey. Wood and blossoms are treated more gently by themselves |
| `deep`, `gloss`, `paint` | more colour in the shade; hard highlights; how plainly the world shows the brush (0..1) |
| `edge`, `dots` | light along the sunny edge of cats and things; dots along cast shadows on roads, floors and walls within 35 units (0..1). Hedges, tree tops and water never get dots |
| `line`, `brush`, `swell` | racers and things against scenery (1.5); size of the brush (1.6; 1 = the fine pen; goes with `ink.width` 2 and more); how much a stroke swells and tapers (0..1) |
| `glow`, `film`, `streaks` | halo round what is bright; grain and print colours; streaks at top speed (0..1) |
| `rays` | flat rays round the sun's disc in a painted sky (0..1); 0.5 in the evening |
| `stretch` | how far a cat is stretched at take-off, landing and a hit (0..1). Does not melt |

- In the `glsl` of a paint, inside `#ifdef CEL`: `gGap = 1.` lets the sun through where a real shadow lies, for the gaps in a roof of leaves (`paints()` in `homeroom_plan.ts`) or the windows on the floor of a corridor (`hall` in `homeroom_school.ts`). It only does so where the shade comes from something high: cats keep their own shadow. End such a block with a line of its own for `#endif`, and a line break after it.
- A road wants a plain colour: shade, dots and lines are drawn over it. What is painted on it stays visible in the shade.
- Homeroom in the evening: `town(k, { lit })`, `shops(k, { lit, idle })` and `school(k, { lit, hour })` light the windows; `hour` is what clock and board of the school say.

**Fog in the valley.** `mist: { floor: 0, top: 6, density: 0.05, lit: '#fff0de', shade: '#8b8fcf' }` in the style lies between `floor` and `top` units above it; cats cut lanes that close after `close` (5) seconds. All numbers: `src/gfx/fog.ts`.
`box: [x, z, w, d]` = where there are lanes (by default all roads; up to 500 units wide they stay sharp). The road disappears in it, so bots do not mind and players do: 0.03 to 0.05, and nothing hard inside.
Costs 1.2 ms at 1080p, 0.2 at low quality, nothing with `density: 0`. A look can thicken it.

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
   Then `node tools/flicker.ts <id>` (or `all`; Backsides as `<id>-b`): it lists, worst first, every place where two surfaces share a plane and flicker as the camera moves, with the two lines
   of code that built them, and every boost pad that has sunk into its road. `--more` adds the faint ones, `--look` prints a `cam:` for each that `tools/look.mjs` understands, `--test` checks the tool itself.
   To mend one, make one of the two shapes 0.05 larger or smaller (enough as far away as anybody looks), or cut away the part nobody sees. "Ink lines only" means that the paint is
   the same and only the outlines scribble: give both shapes the same `id`, or pull one back. Pads on a slope need the slope's own pitch and yaw. The exit code is 1 as long as something is left.
   It does not look at kibble, item boxes, spectators, grass and the finish banner.
   Then `node tools/flows.ts <id>` (or `all`; Backsides as `<id>-b`; `--mirror` as well): does every belt, current, wind, waterfall and boost pad push the way its picture runs and its arrows point?
   WRONG has to be mended, HIDDEN and "look" want your eyes (a pattern may be cut in halves that read the other way round); the exit code is 1 as long as something is WRONG.
   Then `node tools/cam.ts <id>`: can a player follow the picture? It lists turns that are too fast (most of all in flights nobody steers) and flights of more than three seconds in a curve. Make a road of it, or a wider bend.
   Then `node tools/edges.ts <id>`: edges nearly everybody hangs on to or runs into. Lay the road up to the same height, or mark the place as a climb if it is meant to be one (`--more` lists the rare ones).
   Then `node tools/tubes.ts <id>`: whoever comes out of a tube along its ceiling must land on their feet. The cure is a `footing` (`src/track/defs/tube_ends.ts`); what stays as it is on purpose goes into the tool's list `KNOWN`, with the reason.
   Then `node tools/rails.ts <id>`: whoever hops on a rail must come down on a rail, on this one or on the one beside it. It also names the places where something above a rail gets in the way of a hop.
   Then `node tools/skips.ts <id>` (or `all`; Backsides as `<id>-b`; under a minute a track): a stubborn driver with real physics tries to leave the road everywhere and come back further on, at 50, 100 and 150 cc.
   It lists every cut that the race would count and that beats a good cat on the designed ways by more than 0.7 s, worst first (slipping into the middle of a side way is none, as long as those who took it from its start are there no later); the exit code is 1 as long as there is one. Put something big and natural in the way, or make it a `k.alt`.
   "Open doors" are gaps under 50 units across which the rule refuses: no fault, but nobody likes to be fetched, so close them where people are tempted (the middle of a hairpin, a spiral, the last bend).
   The rule (`Tracker.fair` and `Tracker.watch` in `src/sim/route.ts`): a lap counts only for whoever comes through the finish line itself, forwards, on the ground or in the air above it, after really having been round.
   Falling a storey onto a later bit costs nothing as long as it saves less than those 38 units. Hopping or gliding along does not keep the paw away, and whoever leaves the road and goes through the line backwards gets no lap until it is back where it left. `node tools/laps.ts <id>` proves all that, on every side way too; run it when a route crosses the line in a new manner.
   When all of it is done, `node tools/ready.mjs <id>` runs every one of these tests at every speed, `chores.ts` and `traps.ts` too, and says only what is wrong. "3 of 9 laps went wrong" means that the first one did and eight more were driven to see whether it was chance.
4. **Dress it**, from big to small: architecture and landmarks, then furniture, then things to knock over, signs, spectators, lights. Look again. And again. Most of the quality comes from this loop.
5. Performance: under ~450k triangles and ~25 materials; repeated things through `prop` / `place`. 8-12 lights near each other at most.

Checklist before you finish: 3+ alternatives; 3-4 rows of item boxes (at a place where all lanes can reach one, 250-400 units apart, one also on a high road); 30-60 kibbles that lead the way; 20-60 knockables where cats
actually run; 8-25 spectators; 3 flyover shots of 3-4 s that show off the set pieces and end near the start; something moving; a start/finish area with a straight of 80+ units; no invisible surprises.
