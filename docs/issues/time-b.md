# Long, Long Ago: odd on purpose, and delicate

## Odd on purpose

- The front's valley and the front's roads, run the other way: morning in the museum, then the future at night, the park at sunset, the stone age under something bright, and home through the long hall.
  `time_back_plan.ts` holds only what is new (`WAYS`, `POST`, `STAIRS`, `ASLEEP`, `FLOES`); everything else is `back(LAPS…)` from `time_plan.ts`. Move a thing in the front's plan and look at this track too.
- Every age is run once, so "the last lap" is the whole stone age. The bright thing is small in the future, bigger in the park, and comes near in the last lap (`time_back_sky.ts`). It never lands where the
  dinosaurs are. It falls through the hole in the museum's roof, behind the finish, on the place that has been marked RESERVED since the start, and it is a ball of wool. Nobody is hurt, and it should stay so.
- The butterfly in the glass case stands in the middle of the road, with a sign. Whoever touches it first lets it out, and from then on there are butterflies in the park and in the stone age as well.
- The telescope is entered by the wrong end, so it makes cats small.

## Delicate

- The lava road has a kerb of its own (`stoneBack`), with an opening on the left. A kerb across the start of the geysers turns slow cats away from the first one.
- The second geyser has a small one behind it for whoever overshoots. Without it cats land in the hollow between the second and the third and cannot get out.
- Behind the third geyser a steep bit of road runs up the slope, straight on. The road up there used to lie across the way one comes, with the wall beginning in the middle of it: whoever came in too high and too slowly to be thrown climbed the bank, was turned to the right by it,
  and ran into the end of the wall or into the lava (20 of 90 at 200 cc, none now). The slope hardly moves the land (`beds` with a width below zero): when it did, the ground before the small geyser rose, and at 100 cc three in four ran into that. The small one's cushion leaves a rim of stone, or paws do not find its edge.
  The foot of the slope is level with the grass. Raised by 0.4, to get it out of the grass, it stopped every second slow cat dead. So it is drawn once more a hair higher, without collision.
- The two floes in the crater nearly touch. With a gap in the middle one class or another lands in it. The first leap covers between 24 and 44 units.
- The thread begins level, beside the middle of his back. If it rises at the start, whoever jumps for it falls past below. It has to stay above the rolled-up blanket, and it cuts the bend as closely as it can:
  it exists once in a race and has to win at every cc. The long boost pad where it ends lies where only those who come off it land; the pads on his tail and on the tar beside it are weak for the same reason.
- The rolls of blanket on the sleeper have an upright front that is not drawn (`only: 'collision'`). Round as they are, cats ran along their tops or slipped through below them.
- The lower end of the lift: `footing` and `trough` as on the front (see time.md). The glass beside the trough (the first `pane(1, …)` in `time_back_road.ts`) begins where the trough ends.
- How hard each geyser blows is measured: a little more and somebody fast flies over the next one, into the stone behind it. The pads on the lava road stay weak near its end: whoever is too fast there overshoots the first floe.
- The glass along the pier and the hedge on the near shore keep people from joining the swans halfway.
- Poles, bunting and the board SHH, TIPTOE stand at both edges one leaps from. Other ways join the road there: the poles stay outside of them.
- Things that stand where they stand because of `tools/skips.ts`: the `guards` (boulders, hedges, charging posts), the rolled-up blanket on the sleeper, Dippy's inner handrail and the glass above it.
- `skips.ts` may name a cut of 0.8 s at 50 cc from Dippy's back (94) down to 2292. The one round it is compared with loses half a second just behind that place by chance; over eight rounds nothing is slower there.
- The two cloths (`cloth`) catch those who go wide: one between the ramp and the express lane in the future, one beside Dippy's neck. Without them somebody with a keyboard falls about every other lap (`tools/human.ts`). Their outer edges
  must end on the road, not in front of a pane. The one beside Dippy lies far up his back like a saddle blanket on purpose: its glass has to run beside the road where people land, and come in slowly. When it came in at once (45 degrees, from x -28 to -37)
  every fourth who landed there ran head-on into it, and some slid back along it for 3 to 5 seconds. The inner handrail begins where the blanket ends (x -60).
- The panes along the ramp in the future are for 150 and 200 cc: one is faster downhill than the front is uphill. The left one ends where the express lane comes back and must not reach across it.
- The box tree beside Dippy's outer leg shows those past who come down next to him. Without it they get stuck in the corner.
- The ramp of paving at the side of Dippy's path, in the bend out of the bowl, is for those who take the inside: without it they ran into the side of the path, which stands up to two high there. It has to begin
  level with the road. Where it began thin and steep, it was a wall itself.
- The wheels leave the lava road before its end. They used to roll over the start of the geysers.
- The crumbs of wool have a ring on the ground before they land. Bots know them through `hazard.when`.
- `dev/track.ts` does not know the lap: give `wear:future`, `wear:`, `wear:stone`, `wear:glare` or `wear:museum` and a `time:` before each view.

## Where people fell (after 1.3.0, eight clumsy ones to a race)

- Before the upper mouth of the lift stand a pane on the inside of the bend and a bowl of glass (`mouth` in `time_back_road.ts`). The road is 6 to each side there and the pipe 11: whoever cut the bend went in beside the pipe,
  whoever went wide below its rim, and both were fetched from the hill at y 39 (main 975 to 1000). 40 races at 200 cc: 63 falls between main 860 and 1020 before, 3 after.
  The bowl is swept `smooth`: with flat faces the ink line of its glass broke into dashes that crawled along beside the road (main 880 to 895).
- The long bend after the lift (main 1370 to 1510) had glass on its first half only. With both panes, 91 falls became 6.
- The second trampoline stands at x -65. At -58 those who flew off the first one missed the wall on its right: 190 falls became 100 (80 races at 200 cc). Further left it gets no better.
- Two falls on the terraces near 1975 at 150 cc are chance: about one in a hundred passes. More fall near 1900 to 1925 (20 in 182 passes): they glance off the first wall, run along it and land in the garden.
- Still there: main 3600 to 3625, 2525 and 2850 to 2875 at 200 cc, and bumps into the front edge of the left pane where the express lane turns off (main 1250). None of them has been looked into.
- The unseen front of the blanket rolls beside the sleeper has a lid down to the grass behind it (`front` in `time_back_ages.ts`). Without it, whoever flew over the front was shut in between it and the rolls.
