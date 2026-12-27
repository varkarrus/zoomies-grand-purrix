# Catlantis Rising: what is odd on purpose, and what is delicate

**Odd on purpose**
- The whole city is a crowd of movers. `risen()` in `catlantis_back_plan.ts` builds a piece in ordinary world coordinates and lifts it by `LIFT` between 0.6 and 6.4 seconds after the leader has begun the last lap. Whoever is on it is carried along.
- The kit sets nobody down on a mover. `comeBack()` in `catlantis_back_sea.ts` marks the roads of the city as places to come back to after all, for the first laps at the bottom and for `risen` at the top: the city moves once and never again.
- Purrseidon sleeps through the first lap, sits up for the second and wears a roof on the last one. It does not hang on his head, it stands where his head is: `watch: false`, or he would turn away under it.
- The two giants look at whoever comes. Each has a grip of the wand in the mouth.
- The clam inside the first jellyfish was there first.
- On the last lap the sea round the city is a mover too (`high tide`); before that, there would be water inside the water.

**Delicate**
- The lip of the bank, the wand and the edge of the risen city are tuned for 50 and 200 cc at once. The doormat is not decoration: at 50 cc a leap ends four units below the edge.
- `gangway`, the wide plank of the last lap, covers the hole in the bow. Without it bots run through the hold and stand in front of the shut cellar.
- The first jellyfish has to stay clear of the main road (side 16 in the frame of EDGE). At side 9 it threw cats who only wanted to go up the gangplank.
- `airbed()` floats under the wand: whoever is knocked off the lip bounces up through the film after all (power 41). Without it one or two cats a race ended in the sea there.
- The hold has a floor of its own over the ribs (in `gangplank()`), a unit above the front's: the pads of the cellar way lie on it. On the front's floor they were buried in the curve of the hull and nobody ever touched them.
- The way over the roof ends by running off, not by leaping: a held leap at half weight takes a second and a half longer than the hall.
- The pads of `latepads` are there on the last lap only. Without them `risen` is no faster than the bottom of the sea, because nobody leaps as far.
- The sand against the promenade (`drift()`) catches those who hop too short off the last parasol. The kerb behind it is higher than the promenade.
- The front's `ground()`, `plaza()`, `temple()`, `oldTown()`, `sunbathers()`, `bayParasols()` and `beachLife()` take options for this track; left out, they build what they always built.
