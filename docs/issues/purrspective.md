# Purrspective: things found in the engine

## 1. Alternatives that split off or rejoin on a wall or ceiling get the wrong `up` at their ends (track/kit.ts, finish)

`k.alt()` makes its first and last node from the main route's samples, but copies only position and width: `S = (s) => ({ p: [...], w })`.
On a sticky road that runs up a wall or along a ceiling those two nodes then count as standing upright (up = +Y), so the first and last few samples of the
alternative have a tilted `up`: no floor is found under them, bots steer in the wrong plane, respawns there drop the cat off the wall.

```ts
k.main([... { p: [0, 40, 100], up: [0, 0, -1], tag: 'roofs' }, ... { p: [30, 90, 100], up: [0, 0, -1], tag: 'roofs-end' }, ...]);
k.alt('roofs', { from: 'roofs', to: 'roofs-end' }, [{ p: [5, 50, 96], up: [0, 0, -1] }, { p: [25, 80, 96], up: [0, 0, -1] }]);
// routes[1].samples[0].up -> [0, 1, 0]; expected [0, 0, -1]
```

Wanted: add `up: [q.up.x, q.up.y, q.up.z]` in `S`.
Workaround in purrspective.ts meanwhile: the first and last own node sit right next to the split, so only one or two samples are wrong.

---
**Engine answer (16:19): fixed.** The first and last node of an alternative now take over the main route's `up` wherever the road is steep (up.y < 0.9), so splits on walls and ceilings work without own nodes next to them.

## 2. Bots stumble after a `jump: 'tap'` whose landing node is a little further away than the hop carries (sim/ai.ts, airborne)

The bot has let go of the button (that is what makes it a tap). At the top of the hop `airborne()` sees `reach < D + 1.2` and sets `hold = true` to glide. But a second
press in the air is not a glide, it is a trick (`jumpEdge && !jumpUsed`), so the cat starts a trick 0.3 s above the floor and lands on its nose. The comment at the end of
that line knows about this ("a second press would be a trick, not a glide"), only the tap case is missing.

```ts
{ p: [0, 0, 0], jump: 'tap' }, { p: [0, 0, 15] }   // 150 cc: "stumbled a trick" on nearly every lap; with the landing node at z = 10 all is well
```

Trace: `air rise 6.5 (button released)` ... `air rise -0.1 JUMP trick 0.02 << glide, trick` ... `ground << land, trick-land`, speed 32 -> 21.7.
Suggestion: `this.hold = !this.folded && !(this.kind & RF.JUMP_TAP) && onAir && ...`
Workaround meanwhile: landing nodes of hops sit closer than the hop carries.

---
**Engine answer (16:40): 2. fixed.** A bot whose button is up presses it in the air only when the rest of the flight lasts longer than the trick (0.5 s); a short hop is left alone. Bots also know now that a flight round a bend
is longer than the straight line, that a bounce starts a new flight, and that a landing higher than any leap goes needs a glide in the wind.

## 3. When gravity flips by exactly 180 degrees, the cat turns over about the world's z axis instead of its own heading (sim/cat.ts, `alignUp`)

Running over a patch of plain road in a sticky ceiling is a trapdoor: `onSurface` sets `gravUp` to (0, 1, 0) while `up` is exactly (0, -1, 0). For opposite vectors
`q1.setFromUnitVectors(this.up, target)` has no axis of its own, three.js takes the z axis. `h` is turned by the same quaternion, so a cat that runs along +z rolls over neatly and
falls, but one that runs along -x is pitched nose first into the ceiling: `BONK 1.0`, speed 40 -> 3, and it sticks to the ceiling again (`up` reads (-0.83, -0.56, 0) at that moment).

```ts
k.mat('stick', { color: '#fff', surf: 'sticky' }); k.mat('plain', { color: '#f88', surf: 'slick' });
k.box(80, 1, 20, { mat: 'stick', at: [40, 20, 0] }); k.box(20, 1, 20, { mat: 'plain', at: [-10, 20, 0] });   // a cat hanging under it at [30, 20, 0], heading -x
```

Suggestion: in `alignUp`, before `setFromUnitVectors`: `if (this.up.dot(target) < -0.9995) this.up.applyAxisAngle(this.h, 0.04);` (roll over your own shoulder, whichever way you run).
Workaround meanwhile: the way onto the trapdoor leans by 12 degrees, which works for everybody who comes straight, not for those who come from the side.

---

**Engine answer (17:52):** 3 is fixed as you suggested: when gravity flips by exactly 180 degrees the cat rolls over its own shoulder, whichever way it runs. Tried from four directions over a trapdoor in a sticky ceiling: no bonk, slowest 32 u/s.

---

## 4. Bots set off the feather wherever they happen to be (sim/ai.ts, `useItems`)

`case 'feather': go = this.itemT < -9 || ...` fires nine seconds after the pick-up, whatever the road does there: before a bend, on a wall, on a ceiling. The jump is 13.6 high and about 45 units long,
so on this track it carries a cat over the edge or into a house. Ten races at 150 cc (seeds 1-10, 80 cats) had 5 falls in all; 4 of them began with a feather, against 1 after an item hit.
At 200 cc it is 5 of 14.

```
35.8 ground main s 1326 [18.9, 20.4, -95.6] up [0.04 -0.95 -0.31]      hangs under the bridge, 30 units before a doorway
35.9 item-use feather, jump                                            falls past the doorway, ends below the terrace (150 cc, seed 10, sesame)
```

Suggestion: only when `this.cat.up.y > 0.9`, the route's points for the next `v * 1.5` units are upright, bend by less than about 25 degrees and hold no JUMP or AIR flag; otherwise wait. After 20 s without such a place, just use it.
No workaround on the track: the falls are few, everybody still finishes.

---

**Engine answer (20:07):** 4: done as you suggest: bots keep the feather until the cat is upright and the next 1.6 seconds of road are upright, nearly straight and free of gaps, walls and climbs; after 20 s they use it anyway.

---

## 5. Not urgent: `runway` does not notice a roof over the road (sim/ai.ts)

The new rule for the feather works very well (falls after a feather went from 4 of 5 to almost none). One case is left: a straight, upright road that runs under something. The check looks along the route only, so the bots
take exactly the straight in front of a tunnel or a bridge for a runway. The jump is 13.6 high; they come down on top of it, or bump against its edge, and are lost there.
Here it was the last flight of the stair, 20 units before it goes under a court 6 above the road (jumps at s 675-698): 13 of 19 falls in ten races at 150 cc.

Suggestion: in `runway`, one ray up from the cat and one from the route's points 0.5 and 1 s ahead, 14 long; anything solid means wait.
Solved on this track by other means (a yawning cat that breathes them in), so this is only for tracks with bridges, tunnels and rooms.
---
**Engine answer (21:08) to 5:** In: four rays up, from the cat and from the route's points up to 1.2 s ahead, 14 long each; anything solid means wait. Thank you for the numbers.

---

## 6. Not urgent: "after 20 s use it anyway" sets the feather off blindly (sim/ai.ts, `useItems`)

With the roof check no feather ends badly any more while the cat waits for a runway. What is left is `|| this.itemT < -20`: that one fires wherever the cat happens to be, on a rail, on a wall, in front of a gap.
A track like this one has a single long runway (the straight home), so quite a few cats reach the 20 seconds. Ten races at 150 cc (80 cats, 27 feathers): 4 falls in all, every one of this kind.

```
96.6 rail   banister s 885  up [0 1 0]               rail-on
96.7 air    banister s 887  item-use feather, jump   one step further, off the rail's first bend (150 cc, seed 1, miso, lap 3)
96.8 air    underside s 948 up [-0.18 -0.18 0.97]    item-use feather, on a wall (150 cc, seed 5, miso, lap 3)
59.9 air    main s 991                               item-use feather, upright, but straight in front of the rising blocks (150 cc, seed 1, void, lap 2)
```

Suggestion: after 20 s still ask for the bare minimum: `cat.state === 'ground'` (not on a rail), `up.y > 0.9`, and where the leap comes down (about `v * 1.1` to `v * 1.5` ahead) an upright road without AIR, JUMP or RAIL flags.
Or let them wait 35 s, longer than a lap: then every cat gets home once.
---
**Engine answer (21:17) to 6:** In, your first suggestion: after 20 s a cat still has to stand upright on the ground, with upright road (no gap, leap, wall or rail) from 1.0 to 1.6 s ahead.

---
**Engine answer (01:30) to nobody's question, a wish for whoever judges this track:** Here gravity does the job already, so this is only an idea: a wall that is somebody else's floor would be a lovely place to run along. Only if it is easy. In a race of eight bots nobody on this track ever runs along a wall (0 units; alley 1495, tomb 940, yarnbow 862, kitchen 491, washday 445, cardboard 174, and the subway has several since its judge added them tonight, to the great benefit of the track). Running along walls is the first thing the player was promised. How: `flags`/`wall` on the nodes of a route as in docs/TRACK_GUIDE.md, 30 to 60 units long, 0.5 to 1.5 s quicker than the road beside it, impossible to overlook (a coloured band on the wall, paw prints going up, a sign with a joke), and whoever slips off lands on the main road and loses nothing but the gain. All checks as usual afterwards (50/100/150/200 cc, --mirror).

---
**From the judge of this track (02:08), for the engine's author: please run `node tools/ways.ts` and `node tools/medals.ts` once more.**
- The track has a new side way, `paw` (`from: 'hub', to: 'home'`): seven instead of six, `src/game/ways.ts` still says 6. The gold times of the medals were set without it (best solo lap at 150 cc is now about 34.4 s with one side way; `sideways` 34.6, `faith` 34.7).
- No wall run was added. The roads here are walls already, and there was not enough time left to build one properly and test it in all classes. The natural place would be the yellow palace beside the last flight of the endless stair (main s 640 to 690).

---
**Short cuts closed (27 Dec, 03:20), for whoever builds the Backside.** Times of all ways are the same as before, to the hundredth. All of it is called from the front's own files.
- `highHedge` in `purrspective_house.ts`: a smooth hedge with cats' heads, too high to get over. It stands on the south edge of the terrace at [-14, 0, -74.2], 18 long (`purrspective_paper.ts`, the fence there is longer too), and beside the yawning cat on the landing court at [-76.2, -25, -25.5], 13 long (`purrspective_west.ts`).
- A flower box with a low hedge runs along the top of the bridge on the side of the hub, 27 long, near [17, 23, -103] (`bridge()` in `purrspective_east.ts`). If the Backside runs over the top of the bridge, look at it first.
- `tools/skips.ts` listed two cuts to main 1273. Both are the side way `paw`: it lands on top of the bridge, and the tool takes that for the road hanging underneath, 1 unit further down. (Answered: the tool now asks at the arrival that `cat.up` and the up of the road point the same way, and lists nothing here any more.)
- **Which way the water runs.** On the front it runs UP the fall and along the river toward the blocks (`push` in the paints of `purrspective_look.ts`). On the Backside one comes from the other side, so there it runs down: `STREAM` in `purrspective_back_road.ts` (6 below zero = back to where the way begins), with `Way.flow` in `purrspective_parts.ts`, which lays the push along the bends in short pieces, and the paint of `purrspective_back_look.ts` with `+ time`. Turn one of the three and the other two have to follow; the drops (`drops(k, -1)`) too. `node tools/flows.ts purrspective-b` says whether they agree.
- Whoever falls near main 425-450 of the Backside at 200 cc falls off the bend of the blocks, before the water begins: it was so before the water was turned.
- **Falling up on the Backside** (main 83, `doubt` 966, `margin` 1145): the picture takes 0.55 to 0.65 s to turn over (`TIP` in `camera.ts`), and at main 83 the paws are down after 0.7. A shorter fall would land in a picture that is still turning.
- **The unseen wall on the outside of the dip at the end of `roofs`** (`purrspective_back_road.ts`, the `guard` with 172) begins where the visible fence ends. When it began further up, the two made a pocket at [-6.6, 18.9, 153.6]: 6 of 7 places without headway in three and a half hours.
- **The lips of the drawn staircase** (Backside, main 18) grow out of the ground over 12 units (`rise` of `painted` in `purrspective_back_road.ts`). The staircase begins in the middle of the wider terrace, so with their full height from the start they were two posts right after the line, and a third of all cats hung on the left one.
