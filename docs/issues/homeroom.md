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
- The net on the hedge behind the garden wall ends at 10.5. Lower, and one gets from the start street into the landing street; higher, and tired gliders hit it.
- The pylons of the power line may only stand at LINE[1], [4] and [6]; anywhere else they stand on a road.
- The embankment under the river road is swept along all of `BANK`. A part of it bends differently at its ends and covers the road.
- The clock tower stands outside the south wall. Inside it blocks the stairs.

- The leading hedge box and the nets beside the foot of the hedge steps close a crevice next to the tram tunnel. Without them slow cats fall into it.
- The hedge along Excuse Hill, the net on it and the grass on both sides are swept from the road's own frames (`climb` in homeroom_hill.ts). In 1.3.0 they had points of their own and drifted up to four
  units away from the road: three out of four cats that were pushed fell through the slit and lay below for up to eight seconds. Whoever moves `BANK` moves them all.
- Behind that hedge, in the dead end before the tram tunnel, inside the steps and in the tree boxes lie `kill` surfaces: nobody should get there, and whoever does is fetched at once. The hedge round the school yard is
  one L, and the stairs in the school reach from wall to wall (18.5), because in every one of those corners a cat once got lost.
- **Nothing here is solid without a picture.** What used to be blind walls are hedges and nets (`net` in homeroom_plan.ts: solid exactly where it is drawn). Please keep it so. The other way round it is allowed: `kill`
  that nobody sees, in places nobody should be.
- **Swept banks and boxes are hollow, and drawn from outside only.** From inside one sees the sky and bumps one's head on it: that was the "invisible ceiling" of 1.3.0. One fell behind the hedge of Excuse Hill, ran to its
  foot, and was under the river road for good, because the road was close enough above not to count as lost. So the river bank, the river road itself (three deep, and closed all round), the thick hedge along the climb, the green slope inside the bend, the tram's dam and the whole hill are filled with `kill`; the tram pushes people in
  through the walls of its tunnels, and nothing can be done about that. A filling is no solid lump either: `k.blocker` is a box of six thin faces. Falling cats meet its top, but whoever stands inside only notices a sheet that lies 0.1 to 0.2 above the floor. A new hollow thing needs a filling too, and no crack beside it that is narrower than a cat (1.1): two walls at once push one through a third.
- Whoever falls off the glide is caught in the air by `kill` sheets (`sheets` in homeroom_plan.ts, the list is in homeroom.ts). Between x 28 and 72 there is only one, south of the bath house (z -4.6 to 18, 12 high): gliders
  pass above 13.5 there, and a leap from the garden wall ends at 10. None above the bath house: whoever slips off the power line sinks to 9 there, and its steam still carries them to the street without losing a second. None
  south of z 18: who comes down just short of the street runs on into it. Beside the school it hangs at 30, because the roofs of the shops (18 to 22) can be run over.
- **Whether a sheet, a net or a hedge catches somebody who is still racing can only be measured with those who really drive** (sloppy humans on every way at every speed, and whole races, the same seeds before and after), not with
  thrown cats. Sheets and nets that looked right with 18000 thrown cats caught 11 of 480 driven laps here and 4 on the Backside.
- The fence round the field is solid where it is drawn, so it is open where the low gliders come over (x 46 to 61, and round the corner): they touch down on the field and run on over its edge.
- The fence at the end of the world fetches at a touch. In the south it stands on the quay (z 171), because at 200 cc a wide line brushes along there.
- In the west the fence of the field reaches the corner of the school. It used to end before it, and people who missed the door ran about in the field for ten seconds, next to the road on the map and a wall away from it.
- The excuse boards stand on the outside of Excuse Hill and the outer cherry trees at r 57.5, so that neither the edge of the picture nor blossoms cover them.
- The road shader (`ROAD` in homeroom_plan.ts) tells places apart by z and height only. With x the paint would be wrong in mirror mode.
- Not more than two strings of bunting over Nyanko Ginza: they hang between the road and the face of the singer.
- The suburbs are `far0` to `far3`: no doors, no bars, no shadow. `cottage` and `modern` are for the streets one drives through.

## Text on surfaces: `k.board`

Down in the yard (main 1110 to 1330, a drop of 65): whoever does not glide still waits for the paw for a good three seconds after landing, as in 1.3.0 (`Tracker.lost`). The yard is a floor, and from a floor one is not fetched in the air.

New in the engine for this track (src/gfx/boards.ts, `BoardData` in core/types.ts): a plate whose words come from a function or, with `words: 'song'`, from the singer. One canvas per board, painted again only
when the words change; the part already sung is coloured by the shader. Without a Japanese font the machine gets `plain` or the romaji instead of empty boxes.

    k.board({ at, rot, size: [w, h], words: 'song', idle: (t, ctx) => ({ big: '08:29', small: 'you are late' }), fg, sung, small, bg, glow });
