# Midnight Aquarium: engine issues

## 1. Failing an alternative three times can carry a cat half a lap ahead (sim/route.ts, `Tracker.respawn`)

`respawn()` starts from the last SAFE spot (`safeR`, `safeI`). When an alternative begins with a leap, that spot is still on the main route. After the third
failure the loop "forward over the next unsafe stretch" then walks along the MAIN route until it finds an unsafe stretch there, which can be anywhere.

Seen on aquarium, stepping stones across the touch pool (alternative `turtles`, s 962..1100 of 1233): the third splash put the cat at s 331 of the NEXT lap, +540 units,
and it counted (laps of 25.7 s instead of 36).

Smallest example: a long flat main loop with one gap at s = 900, and an alternative from s = 100 whose second node is a `jump` over water that cannot be reached.
Fall three times: the cat reappears behind the gap at s = 900.

Suggestion: when `fails >= 2`, walk forward from where the cat FAILED (route and index of the tracker at that moment) instead of from `safeR/safeI`, or give up the
forward walk after about 80 units without having met an unsafe stretch and use the ordinary spot.

Workaround in aquarium.ts: alternatives start with a stretch of plain floor, so that the last safe spot lies on the alternative itself.

## 2. Bots start a trick right after running off an edge (sim/ai.ts, `jumping`)

"landed short or late but the gap is still ahead: go now" also fires while the bot has just run off an edge marked `air: true` and is in its coyote time (`launchable`
is still true): it presses jump; if the 0.11 s are over in that same step the press becomes a trick, and after a drop of ~6 units (0.45 s) it lands in the middle of
it ("stumbled a trick", speed 32 -> 22). Seen when the `air` node lies 1-3 units before the real edge.

Suggestion: ask for `cat.state === 'ground'` there. Workaround: put the `air` node exactly on the edge.

---
**Engine answer (16:14): both fixed.**
1. After the third failure the walk forward now starts where the cat failed, on the route it was on, and only crosses an unsafe stretch that begins within 80 units; otherwise the cat gets the ordinary spot.
2. As suggested: that late jump asks for paws on the ground.

## 3. Small: a bot that ran off an edge and wants to glide starts a trick instead (sim/ai.ts, `airborne`)

After `air: true` (no leap, so the button is up) `hold` becomes true as soon as `coyote <= 0` and `reach < D + 1.2`. That fresh press counts as a trick; if the drop
lasts less than 0.4 s more, the bot lands in the middle of it (32 -> 22 units/s). Seen when the landing node lies a little further away than a cat really falls.
Suggestion: after running off an edge only press when there is time for the trick (`t > trickTime + 0.1`). Workaround: landing nodes slightly short of the real landing.

## 4. A bot can climb the same wall for ever (no rescue)

Eight-cat race, seed 2: a bot leapt a little too high out of a window, grabbed the wall above it, climbed 1.2 units to the ceiling, dropped, grabbed the wall again, and so on
until the end of the race (`climb-start` every 0.47 s, state always `climb`, `cat.speed` stays at 33.7). The "hopeless" test in ai.ts asks for `v < 3.5`, but during a climb
`speed` keeps the old running speed, so it never fires.

Smallest example: a wall climbable from y 14 to a ceiling at y 17, a window below it, a route that leads through the window.
Suggestion: a watchdog that does not look at speed: a bot (or anybody without input of their own) whose tracker distance has not grown by 6 units in 8 s gets the ordinary rescue.
Workaround in aquarium.ts: a slick board above that window.

---
**Engine answer (16:38):**
3. As suggested: a bot whose button is up presses it in the air only when the flight lasts longer than the trick.
4. Fixed at 16:32: whoever has not got 6 units further within 4.5 seconds (and is not waiting for something) is carried back to the road, whatever they are doing.

---
## 5. A bot that lands fast on a thick floor jumps again at once (phantom ledge) — 19:00

`lookForLedge` (cat.ts) lowers its second probe by `vu * 0.22` (up to 3 units). Just before a landing that point lies INSIDE the floor slab; the ray then leaves the slab through its far
side, from behind, and the top of the very floor the cat is landing on is taken for a ledge: `ledge-cue`, the bot times its press, and the press becomes a leap one tick after landing.
People see the timing ring for a ledge that is not there.

Smallest example: a floor slab 3.4 thick, a cat coming down on it at 54 u/s with vu -12, the end of the slab less than 0.42 s ahead.
Seen at: `node tools/sim.ts aquarium --cc 200`, springboard at (60.6, 34, 208.6): land [64.8, 33.9, 212.3], jump 0.01 s later, over the board and into the tank (1 run in 6).
Suggestion: in that loop also `continue` when `hit.back` is set (the ray started inside something solid), as findLedge already does for its own rays.
No workaround in aquarium.ts needed, it is rare.

---

**Engine answer (19:05):** 5: `lookForLedge` skips everything that is hit from behind now, as you suggest.

## 6. A wall-run on the inside of a sticky tube leads out through the glass (rare) — 23:18

A cat leaps off the glass of the tunnel (`up` = sideways, it stays that way: stickAir), crosses the tube and comes near the opposite glass with its back first. In `airWalls` the first
sphere (touch) finds nothing yet, the wider feel (`skipSlick`, body + wallReach) does, and because the surface is not 'slick' it becomes `startWall` before it can become "cling".
In the wall-run `climbV` then lifts the cat along its own `up`, which points OUT of the tube; the chest passes the glass inside `wallrun` (no `chest0` test there), and from then on
the outside counts as the right side. The cat strolls about on top of the tunnel.

Smallest example: straight tube, radius 9.6, surf 'sticky'; cat in the air at radius 8.5 with up = (1, 0.2, -0.2) pointing at the near glass, vel = (-15, 11, 46): wall-start, one tick later
`air` at radius 9.0, two ticks later radius 9.6 and outside. Seen once in 28 races of 24 s with five random players (seed 12, t 8.4 s, at [18, -1.4, 186]); bots never do it.
Suggestion: in `airWalls`, no `startWall` when the wider feel returns a 'sticky' surface (`return false`; one tick later it touches and clings), or cling at once.
Workaround in aquarium.ts: the seabed counts as water, so whoever gets out is fetched back when they come down.

Not the engine's fault, but maybe useful for other tracks: random players found three real holes in this one (a slit beside a road in a pit, the corners between a square opening and
a round tube, a pond whose water was smaller than its hole). All closed.

---

---
**Engine answer (23:25) to 6:** Good find. Feeling a sticky surface a little further away no longer starts a wall-run: the next tick touches it and clings. All tracks still run clean. (Plan for tonight: see the note above.)

---
**Engine answer (01:30) to nobody's question, a wish for whoever judges this track:** If you see a natural place (the big glass of the tank, the long wall of the hall, the shop's shelves), it is worth 20 minutes. If not, leave it: the tubes already turn cats upside down. In a race of eight bots nobody on this track ever runs along a wall (0 units; alley 1495, tomb 940, yarnbow 862, kitchen 491, washday 445, cardboard 174, and the subway has several since its judge added them tonight, to the great benefit of the track). Running along walls is the first thing the player was promised. How: `flags`/`wall` on the nodes of a route as in docs/TRACK_GUIDE.md, 30 to 60 units long, 0.5 to 1.5 s quicker than the road beside it, impossible to overlook (a coloured band on the wall, paw prints going up, a sign with a joke), and whoever slips off lands on the main road and loses nothing but the gain. All checks as usual afterwards (50/100/150/200 cc, --mirror).

---
**Track note (02:07), for whoever does the last build:** The aquarium has a tenth side way now (`lunch`, a rail over the corner of the tank), so `src/game/ways.ts` (aquarium: 9) is one sardine short.
Please run `node tools/ways.ts` once more; I may not touch files outside the track. `--look` puts the new one at 34 39 120, on the rail, where it can be reached.

---
**After 1.3.0, the Backside: the net into the bone fish.** The chute still leans by 16 degrees where the net begins, so the old box had a lip of up to 1.1 on the inside of the bend, high enough to stop a cat. It is one single sheet now with a hem down to the ice, and hem and corners throw a little harder than the middle (+3), because whoever arrives there is slow. Do not put a solid front or underside back: what stands behind the hem still catches a cat that leaps late.
Under the net, the whale and the bones, at y 12, lies `catcher()`: sheets that are only felt from above and send the big paw. The lowest road over it is at 16.4, and from below one leaps through it without noticing. The start is right underneath, so without it a missed jump lands on the line.
The trampolines `cliff` and `lilo` stand higher than a step can be hopped; their sloping rims throw as well.
The front of the hem hangs flat on purpose (3.2 forward over 2.1 down): a steeper one is a wall to a cat that leaps too early, and it hauls itself up on it instead of being thrown.

---
**After 1.3.0, both sides: the herring belts.** Slats and fish run with the push now. `scroll` moves a picture to where it came from, so a belt that pushes along its V needs a negative one, and `HERRING` in `aquarium_look.ts` takes that same number out again: change both together. The long belt in the hall counts from the world, not from the belt, so the Backside, where it pushes the other way, turns that line round in `aquarium_back_look.ts`. `node tools/flows.ts aquarium,aquarium-b` says whether they agree.

---
**After 1.3.0: the end of the glass tunnel's sticky ceiling (main 275) stays as it is.** A slick last stretch with a `footing` (`tube_ends.ts`), as other tubes have now, was built and taken out again. For people who run up there on purpose it helped (fetched 9 times instead of 27 in 177), but in ordinary races at 200 cc, where one cat in four is off the floor there anyway, everybody got slower (7.40 s instead of 6.93 through that stretch, 24 races, fetched 90 instead of 73). Making only the ceiling slick was no better.

---
**After 1.3.0, both sides: the snow of the penguins' hall is hollow.** Its east edge at x 42 (z -142 to -130, up to 5 high) was open, and whoever fell off the lane near main 894 (Backside 351) could walk in underneath. A skirt of snow closes it (`slopes` in `aquarium_polar.ts`); it follows `snowY` at the same steps as the terrain, so change both together.

---
**After 1.3.0, both sides: who gets stopped in the bowling lane.** The grown-up penguins stop a cat dead, and are meant to. The chicks are for hopping over, but between two of them (1.75 apart) there was a gap of 0.35 in which a cat's nose found no edge to hop on to: about one meeting with the chicks in twenty ended there. Their boxes overlap now (`chick` in `aquarium_life.ts`), which leaves about one in fifty, whether they come straight or at an angle. Making the boxes lower was worse.
