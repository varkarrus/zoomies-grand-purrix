# Time Flies: odd on purpose, and delicate

## Odd on purpose

- One place, three ages. `time_plan.ts` holds the hill, the rock, the tree, the crater, the lake and the river once; the ages stand 950 units apart and every lap has roads of its own (`LAPS`, `k.laps`). Move a
  thing in the plan and it moves in all three. If the rock, the tree and the hill can no longer be recognised, the joke is gone.
- The clock over the start runs backwards. The hall is lap 0; the portal at its end is the only thing that is not a road.
- Whoever has been at the nest on the hill in the first lap (`F.remember 'egg'`) meets somebody in the park and in the future.
- The lawn of the future is `kill` a few steps from the road: one does not walk on the last lawn. It also keeps people from strolling round the garage.
- The humans of the future are pets: fed, brushed, a bit spoilt, and the doors of the cages are not locked. Nobody there is unhappy, and it should stay that way.
- The other ways meet traffic (stones in the crater, vacuum cleaners in the express lane). A bot is hit there now and then.

## Delicate

- The lift (`LIFT`, `LIFT_R`): narrow bend at the bottom, wide bend at the top. With a tighter top cats leave the floor at 200 cc and fly out over the ceiling. The glass behind the deck catches the rest.
- The belly way climbs the cliff at z -97. Nearer to the long-neck's chin the camera jerks. The nest has to stay clear of the top of that climb, or everybody trips over the eggs.
- Things that stand where they stand because `tools/skips.ts` found a way across there: the glass above Dippy's handrail and the box trees under his belly, the great stones right of the slide road, the glass
  round "Best Human in Show", and the three sitters on the inside of the last bend (`threeSitters`: boulders, hedges, charging posts; higher in the park, where one comes off the tiled wall of the station).
- What `skips.ts` calls "open doors" at the ends of the ages are the portals: whoever walks round one is brought back by the paw.
- `skips.ts` may still name a cut of 0.7 to 0.8 s from about 3750 to 3900. That path runs along the road round the last bend. The bot it is compared with is slow there: it needs 163 s to s 4000 at 50 cc, a whole
  race takes 151 s.
- The stone wheels spread to both sides on their way down. When they stayed in the middle, one wheel could knock a cat over and then roll over it again from behind.
- They come up over the edge of the hill, beside the people who send them off (`lead` in `wheels`, both courses). When they began in the middle of the road, one could appear right under a cat.
- The telescope has two boost pads. With one, slow cats left the ramp slower than those who jumped early, and jumping early was a cut at 50 cc.
- The brass rails in front of the telescope lead into it; without them the rim is hit at 150 cc.
- The volcano's clouds come from the far side of the crater, because the crater way runs through the middle: a cloud there fills the whole screen.
- The two swans: with more than about 7 between the boats there is "no floor" and slow cats get wet.
- Every age has a look of its own, switched by trigger zones. The flyover touches no zones, so the hands of the clock write the time into `clock.now` and `time_look.ts` takes the look from there.
- `dev/track.ts` does not know the lap: its pictures of the last lap wear the look of the first one. Put `wear:future` before each view in `tools/look.mjs`; in the game the look is right.
- The plinth of "THE WINNER (FRESH)" in the museum is empty until the last lap begins.
