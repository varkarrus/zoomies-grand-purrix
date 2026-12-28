# Ant Misbehavin': what is odd on purpose, and what is delicate

**Odd on purpose**
- The dive is a pipe with the wall gravity of `F.pipe`, all round, 245 units long and straight down for the first 140. The camera turns with the cat. Four lines of lamps, the kibble and the boosts all point down the tube, and over the last 60 units the wall bends into a floor: nobody is ever put back on his feet with a jerk.
- The water on the last lap comes up the middle (`gulp` in `burrow_back_shaft.ts`, radius 4.6 in a tube of 14). It only touches those who leap across. The walls stay dry.
- The museum's hole is a cannon that is `last lap only`. Its flight lasts as long at 50 cc as at 200, so it wins six seconds there and half a second here (LOAN in `burrow_back_plan.ts`, `loan` in `burrow_back_road.ts`).
- The floors in the shaft are written letter by letter (`floorNames`): one long sign on a round wall sinks into it at both ends.
- The glowing discs over the museum's hole are the daylight. Behind them there is only the ceiling, the turf and the inside of the painted earth.
- KEEP LEFT at the ants is bad advice. It was KEEP RIGHT yesterday.
- Going down, the music gets duller, and up the flue it opens again: two `fader:filter` zones in `sounds()` that reach further down than anybody goes, so that the filter never closes altogether. The board in the flue ("no music. hum.") means that. On the brink it stops for one beat.

**Delicate**
- `STONES`, `CARTS`, `ROOTS`, `DUCKS`, `TUB` and the mole in `burrow_back_dive.ts` leave a way every time, and `weave` in the plan is the line the bots take through it. Moving one means moving the other, and running it at 50 and at 200 cc.
- The lip is a quarter of a circle with a radius of ten. With less a cat at 200 cc flies over the hole instead of running into it. The lawn is cut away as far as 27.6 (`turf(k, false)`), or its square corners show through the lip.
- The causeway ends at the pillar (`QUAY`). The front's one goes on into the shaft, and would lie across the tube.
- `mound` in `burrow_back_road.ts` (free earth, and a hedge at the end of the balustrade) closes the way from the patio across the grass to the hole. It saved 0.8 s.
- `FORK` is the front's `ISLE` with an end that dives into the causeway. Seen from here the front's ended in a step across the road.
- The pad under the hawser (power 52) and the net round it: the net is a wall that kills on both sides of the hole, as on the front.
- The wrapped wall at the end of the trestle stands over the ore train's tunnel. The block inside it (`k.blocker` in `wall`) keeps cats who ride a cart too long from getting under the pantry's floor.
- The ore train starts next to a loading ramp (`step`): rails on both sides of it are there because late leaps used to end in between two carts. `bevel` (dog's hole) and `bung` (rim of the ants' tube, a funnel) are invisible slick blockers in front of cracks between a hall and the piece that joins it; `cot` is one along the outside of the nursery's bend, where people coming off the ceiling at 200 cc got round behind the pudding; without the bevel one could get behind the bank of the hole and run on under the lawn.
- Pudding, rope toy and the museum's sill (`JELLY`, `TOY`, `SILL`) stand as close as they do because at 200 cc people went round the toy. The mat under the sill is for those whom the pudding has not thrown high enough.
- The outer side of the springboard and of the gangway has a slippery wall. Both bends are too narrow for 200 cc without one.
- The dog's tennis balls keep to one side of the road here (`fetch`, `lane`), because they come from in front.
- `behind()` in `burrow_back_road.ts` is only earth to look at: on the front nobody runs towards the moles' gallery, and there one saw out under the lawn. Below it `ledge` (`burrow_bones.ts`, both sides) is solid: the museum's hall is cut open wider than the gallery is, in whole squares of 6, and whoever dropped off the tail there was behind the earth.
- The looks change at the distances in `WHERE`, which are measured. Whoever makes the lap longer has to measure them again.
- What the front's builders got for this track (`back`, `way`, `road`, `eyes`, `skin`, `rim`, `bottom`, `ends`, `lane`, `gate`) is left out there, and then they build what they always built.
- The awning at the end of the ants' tube: see burrow.md. Here it begins at NURSERY 99 and lies on the road from 57 on; the hamper is carried along its edge, the belt is shorter for it (22 to 57), and `cot` still stands behind it.
- The far side of the dive turns into a ceiling over the last 60 units, and ends 28 above the causeway with lava on both sides. Since the round after 1.3.0 nobody comes out of it up there: over the last 100 units `footing` (`tube_ends.ts`) turns down to where the floor is, and the skin is slick so that nobody runs along the wall instead. There is no arrow on that side below 126, and there should be none: it would shoot people past the turn.
