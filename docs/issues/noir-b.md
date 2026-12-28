# Case Closed: what is odd on purpose, what is delicate

## Odd on purpose

- **The main road of the map is the drain, which opens with the last lap.** Gutter Lane stands in for it before that (`when: 'early', instead: true`), as the harbour does on the front.
- **Lap two runs along the same line as lap one, six units lower.** The `lane` route keeps the height of the rafts and says so with `ebb: 6` (without it the big paw fetched every cat from the drained lane at 50 cc, three times in a row); the jumps in it are leaps from raft to raft first and hops over the puddles afterwards.
- **The water falls with the distance of the leader, not with a clock** (`tide`, a chaser that kills nobody). So it is always down when he is in the lane for the second time, at every speed, and never jumps. Rafts come apart
  in the middle while it falls, and set down whoever stands on them.
- **Two rafts do not come apart** (`keel`): the hoarding and the pier stand on stilts. One can only be set down again on ground that does not move.
- **The town is painted in full colour from the start.** The grade in `noir_back_look.ts` decides how much of it is seen. On the last lap the drain rubs the colours off onto the picture between `RUBS_OFF`, shares of `LAP`.
- **The flap over the drain and the leaf of the switch are out of the world while there is no race** (`c.chase` is missing): whoever only measures the roads finds both of them open.
- **MISSING (eloped. very happy)** hangs there from lap one. Sam reads it on lap three.
- **The taxi wash has another beat than on the front** (0.14 instead of 1.878), because one gets there later in the lap.

- **The yellow under the clouds on lap one, the blue holes in them on lap two** are painted by the sky's shader in `noir_back_look.ts`, in colours strong enough for the film to let them through. They are what tells this side from the front at first glance.
- **The sill before the drain (`sill`) comes up with the switch.** Before the last lap it would lie in the bend of the lane.

## Delicate

- `LAP` in `noir_back_plan.ts` is measured. Whoever makes the lap longer has to put the new number there; `INDOORS` in the look, too.
- The drain is five pipes, because the pull of a pipe acts in a box round it and must not reach the lane above. Their ends have to meet at nearly the same angle (the first and last points of `long`), or there is a gap in the floor.
- `lowest` finds the bottom of a pipe that has rolled a little. All seats in the drain are measured from there.
- The spiral only wins because of its five pads (0.8 s at 200 cc, 3 at 50). They lie on `twist`; moving one means moving the route.
- The gangway under the beginning of the washing line is for those who jump past it. The front's blocker behind the roofs is lower here (`back ? 32 : 44` in `roofs`), because the line crosses it.
- The heap of coal in the yard has fewer heads here: one lay in the way to the carpet.
- `fill` puts houses wherever nothing is on its `keep` list. The ends of the drain and the washing line are on it.
- What the front's builders got for this track (`back`, `lift`, `reel`, `showing`, `subs`, `film`, `beat`, `dry`, `down`, `wire`, `rail`) is left out there, and then they build what they always built.
- The square in front of the drain's end leaves out the end of the lane (`kerb` in `outlet`), and the yard behind the kitchen has a slope on its edge (`yard` with `back`): both were kerbs across the road.
- The fourth lid of the drain lies just behind a pad of the spiral. Lids are flat because one runs over them.

- **The claw mat under the boards** (`umbrella` in `noir_back_climb.ts`, way `kitchen`): the boards stick out over 9 of its 15 units, so whoever climbed left of the arrow ended under them. Now they stop 2.1 short of the wall (`SLOT`), with slats across the gap that nobody bumps into and an unseen one-way floor on top: from below one squeezes through, from above one runs over it.
