# Raining Cats: what is odd on purpose, what is delicate

## Odd on purpose

- **The main road of the map is the one over the water, although nobody may use it before the last lap.** Gutter Lane is an alternative with `when: 'early', instead: true`: whoever is in it when the last lap
  begins stays on a road that counts, and the places in the race stay right.
- **The switch gate** (`mainStreet` in noir_street.ts) shuts the quay on laps one and two and the lane on the last one. It swings with the leader's bell, in 1.1 s. It is never a dead end.
- **The wave in the lane** (`wave` in noir_lane.ts) starts 2.4 s after the bell and is slower than the slowest cat at 50 cc. It cannot be lost to by driving. Who stops gets picked up by an armchair, a bathtub or a
  double bass and is carried up to the alley. Who dodges even that stands in the lane when the water rises for good (16 to 30 s), splashes, and comes back on the quay, by the floats. The wave begins a little way
  down the slope, so that it does not take cats who are already on their way to the quay.
- **`dry`, an invisible mover in noir_basin.ts**, puts a floor under the route over the water while the harbour is still empty. Nobody can get there then; it is for `tools/check.ts`, which looks at the main road as it
  is before the last lap and does not know that an alternative stands in for it.
- **Two of the floats do not float** (`fast: true`: the hoarding and the pier): one can only be set down again on ground that does not move, and there has to be some on the way.
- **The net**: nine pieces of driftwood circle beside the floats and pick up whoever misses one. They are a `FloodData` of their own, with a flood that never arrives.
- **The film has no colour** because the grade takes it out, all but strong red and strong yellow. Things keep their grey names (`noir_look.ts`); a red sign or a yellow cab needs a really saturated colour to survive.
  Item boxes, fish and cats keep a little on purpose.
- **Letters go out now and then.** That is the neon of k.sign, not a missing letter.
- **The hoarding in the yard stands on posts.** Down to the ground it shut in those who had fallen short of the roof.
- **The fire escape starts 3.4 lower than the roof before it**, so that one gets there without jumping, too.
- **The rain pushes harder every lap** (the `current` zones in noir_life.ts): the kerbs of Main Street and the crossing first, then the gutter under the arch, the left half of the fire escape, and on the last lap the alley road.
- **The mat below the edge of the club's roof and the velvet ropes in the club** are for those who leap too late and those who come in too fast: up again, and along the rope out of the door.
- **Empty crates stand along the back of the fish market's roofs**, and an invisible wall in front of them. Without them the roofs would reach so far from the road that a slow cat counts as lost up there.
- **Nothing tall stands on the house beside the club's roof** (skylight, pigeons): over it one reads THE BLUE MEW while leaping. The wall behind the letters (`blaze` in noir_look.ts) knows their place by its world coordinates.

## Delicate

- `noir_plan.ts` holds every place and every clock (`rain`, `gate`, `basin`, `drowned`). The Backside runs the same numbers the other way round.
- The two taxis at the crossing are timed (`every`, 1.878 in noir_street.ts) so that the first lap finds the road clear at all four speeds. After changes to the first 145 units: `node tools/sim.ts noir --cc 50` (100, 150,
  200), look for a bonk near s 145.
- The clothes horses on the roof lead onto the washing line; a rail catches only 1.15 to each side. The bend at its end points cats at the red arrow; without it they flew past the roof.
- Nobody may stand between the wall of the lane and the west wall of the alley at the end of the wave: it throws at 21 units/s. The cliff of `HARD` has to reach all the way to `ALLEY`.
- The shine on the wet road (`wet` in noir_look.ts) is held down on purpose: any brighter, and the white lines drown in it, first at the top of the lane, where one has to see the bend. That is also why no lamps stand
  in front of the big sign ALL ROOFS.
- The canary sits 2.56 times his scale above Sam's feet (`sam` in noir_sam.ts). With another hat that changes.
- **It does not rain in the club** because the view wears the look `club` there (`INDOORS` in noir_look.ts, units along the lap). Whoever moves the club or runs the lap backwards needs other numbers.
- On the last lap the stream from the sandbags runs into the harbour, like its current (`stream(..., reverse())` in `noir_life.ts`): one runs against it.
- **Three things share the water behind the rafts**: the furniture that fetches cats (z 144, 2.6 to each side), the S.S. ALIBI (from z 155.8, x 33 to 107) and the tug, which fits between them with half a unit to spare. A new
  point for its `path` in `noir_night.ts` has to keep both clear, the corners of the boat included; up to 1.3.0 it sailed through the ship.
