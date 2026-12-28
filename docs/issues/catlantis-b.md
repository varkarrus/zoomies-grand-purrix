# Catlantis Rising: what is odd on purpose, and what is delicate

**Odd on purpose**
- The whole city is a crowd of movers. `risen()` in `catlantis_back_plan.ts` builds a piece in ordinary world coordinates and lifts it by `LIFT` between 0.6 and 6.4 seconds after the leader has begun the last lap. Whoever is on it is carried along.
- The kit sets nobody down on a mover. `comeBack()` in `catlantis_back_sea.ts` marks the roads of the city as places to come back to after all, for the first laps at the bottom and for `risen` at the top: the city moves once and never again.
- Purrseidon sleeps through the first lap, sits up for the second and wears a roof on the last one. It does not hang on his head, it stands where his head is: `watch: false`, or he would turn away under it.
- The two giants look at whoever comes. Each has a grip of the wand in the mouth.
- The coral inside the first jellyfish was there first.
- On the last lap the sea round the city is a mover too (`high tide`); before that, there would be water inside the water.

**Delicate**
- The lip of the bank, the wand and the edge of the risen city are tuned for 50 and 200 cc at once. The doormat is not decoration: at 50 cc a leap ends four units below the edge.
- `gangway`, the wide plank of the last lap, covers the hole in the bow. Without it bots run through the hold and stand in front of the shut cellar.
- **The three jellyfish of `jellies` hang where a flight from the one before is at its top** (power 28.3: 14 up, about 40 on). There it is nearly level, so that cats at 50 cc on their way down and cats at 200 on their way up meet the same bell.
  With a throw that goes much higher than the next bell, the slow ones sail over it and the fast ones pass below: in 1.3.0 hardly anybody at 200 cc met the second one (they ended in the cellar, which is quicker), and more power for the first only moved the trouble to 50 cc. Whoever moves one has to move the others.
- They hang in a current (`game()` in `catlantis_back_life.ts`): a push along the row, because every bounce costs an eighth of the speed, and one from both sides towards its middle, away from the columns of the house beside the first flight. The way leaves the main road early and swings wide, so that everybody arrives
  at the first jellyfish in the direction of the second. Its nodes lie on `P.ground`, not on `Y.bed`: the bed rises there.
- The first jellyfish has to stay clear of the main road (side 16 in the frame of EDGE). At side 9 it threw cats who only wanted to go up the gangplank.
- `airbed()` floats under the wand: whoever is knocked off the lip bounces up through the film after all (power 41). Without it one or two cats a race ended in the sea there.
- `jellies` leaves through the cheek of the big fish, so the skull ends higher up on that side (`cheek` in `fishbone`); with the front's skull the bone hid the cat for a third of a second.
- The beam in the bend of the temple is 8.8 wide here instead of 6, and its columns are bare marble (`beam` in `temple()`): clumsy cats at 200 cc come down on it at the end of a flight. They hung on its edge, or ran round and round a column of sisal for three seconds.
- The way over the fish (`bones`) parts from the main road in the air, at the node `splash` where the dive meets the sea. The main road has two nodes in the dive only for that: when the two ways shared the whole flight, the tracker took
  everybody who dived for somebody on the fish, and bots missed the other side ways.
- The rings of pearls are where a glide at 50 cc and one at 200 cc can both be brought to. The wind zones under `pearls` in `catlantis_back_life.ts` do that: a push forward, one towards the middle from each side, and a pull down of 120 for
  the fast ones (a glide shrugs off anything weaker). More push forward, and people fly past the bend of the tail.
- The hold has a floor of its own over the ribs (in `gangplank()`), a unit above the front's: the pads of the cellar way lie on it. On the front's floor they were buried in the curve of the hull and nobody ever touched them.
- The way over the roof ends by running off, not by leaping: a held leap at half weight takes a second and a half longer than the hall.
- The pads of `latepads` are there on the last lap only. Without them `risen` is no faster than the bottom of the sea, because nobody leaps as far.
- The sand against the promenade (`drift()`) catches those who hop too short off the last parasol. The kerb behind it is higher than the promenade.
- The front's `ground()`, `plaza()`, `temple()`, `oldTown()`, `sunbathers()`, `bayParasols()` and `beachLife()` take options for this track; left out, they build what they always built.
- On the last lap, once the city has risen, a shallow pool (`pool` in `sea()`) seeps in between the wreck and the terrace: down there nothing leads up any more when everybody weighs what he weighs. It has to stop short of the foot of
  the gangway, and stay below the floor of the hold.
