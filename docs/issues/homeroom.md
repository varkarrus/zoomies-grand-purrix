# Homeroom Stretch: what is odd on purpose, what is delicate

## Odd on purpose

- **The gate shuts on the last lap** (`gateShut` in homeroom_hill.ts, 17.5 to 21 s after the leader's bell, times `pace`). The leader slips through. For everybody else a vaulting board rises in front of it
  and throws them over; the hedge steps come out behind the gate in any case. It is never a dead end, so please no "final" route for it.
- **The gym mat behind the vaulting board** reaches all the way to the shut gate and throws, too. Without it a cat that was set down between board and gate stood there until the race was over.
- **The jetty comes back at `foot`**, before the hedge steps, not at `steps`: from there slow bots turned round for the hedge and fell.
- **The two learner cars** drive in the same loop as the trucks (`car` in homeroom_shops.ts); the back is the ramp, the mattress on the roof throws.
- **The barrier of the crossing is a bounce mat**, and it comes up out of the road with the booms. The tram passes underneath those who are thrown.
- **Kerbs are only paint.** Solid ones 0.2 high stopped every cat that came along them at a narrow angle.
- **Pupils flatten.** Whoever runs with toast has a hitbox; a round mirror with a red light shows each of them before the corner does (toast corner, foot of the hill, top of the hedge steps).
  The small figure in the mirror is a mover drawn on the glass, not a reflection.
- **The bath house wind** (`breeze` in homeroom_life.ts) lifts only those who come in too low over the garden wall, between 9 and 37 high. Whoever flies the glide properly never touches it.
- The clock is a joke with a real meaning: 8:24, 8:27, then it walks to 8:30. The board below it admits on the last lap that it is Sunday.

## Delicate

- `homeroom_plan.ts` holds every place. The school, the hill and the road along the bank share its numbers; move them there, not in the parts.
- The pupils' line up the hill crosses the end of the hedge steps. Its timing (`ahead` = 14 in homeroom_folk.ts) is chosen so that a clean first lap meets nobody there at any speed. After changes of the
  first 500 units: `node tools/sim.ts homeroom --cc 50` (and 100, 150, 200), look for "HIT squash".
- The hedge behind the garden wall has an invisible top at 10.5. Lower, and one gets from the start street into the landing street; higher, and tired gliders hit it.
- The pylons of the power line may only stand at LINE[1], [4] and [6]; anywhere else they stand on a road.
- The embankment under the river road is swept along all of `BANK`. A part of it bends differently at its ends and covers the road.
- The clock tower stands outside the south wall. Inside it blocks the stairs.

- The leading hedge box and the blockers beside the foot of the hedge steps close a crevice next to the tram tunnel. Without them slow cats fall into it.
- The excuse boards stand on the outside of Excuse Hill and the outer cherry trees at r 57.5, so that neither the edge of the picture nor blossoms cover them.
- The road shader (`ROAD` in homeroom_plan.ts) tells places apart by z and height only. With x the paint would be wrong in mirror mode.
- Not more than two strings of bunting over Nyanko Ginza: they hang between the road and the face of the singer.
- The suburbs are `far0` to `far3`: no doors, no bars, no shadow. `cottage` and `modern` are for the streets one drives through.

## Text on surfaces: `k.board`

New in the engine for this track (src/gfx/boards.ts, `BoardData` in core/types.ts): a plate whose words come from a function or, with `words: 'song'`, from the singer. One canvas per board, painted again only
when the words change; the part already sung is coloured by the shader. Without a Japanese font the machine gets `plain` or the romaji instead of empty boxes.

    k.board({ at, rot, size: [w, h], words: 'song', idle: (t, ctx) => ({ big: '08:29', small: 'you are late' }), fg, sung, small, bg, glow });
