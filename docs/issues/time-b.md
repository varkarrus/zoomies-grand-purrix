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
- The two floes in the crater nearly touch. With a gap in the middle one class or another lands in it. The first leap covers between 24 and 44 units.
- The thread begins level, beside the middle of his back. If it rises at the start, whoever jumps for it falls past below. It has to stay above the rolled-up blanket, and it cuts the bend as closely as it can:
  it exists once in a race and has to win at every cc. The long boost pad where it ends lies where only those who come off it land; the pads on his tail and on the tar beside it are weak for the same reason.
- The rolls of blanket on the sleeper have an upright front that is not drawn (`only: 'collision'`). Round as they are, cats ran along their tops or slipped through below them.
- How hard each geyser blows is measured: a little more and somebody fast flies over the next one, into the stone behind it. The pads on the lava road stay weak near its end: whoever is too fast there overshoots the first floe.
- The glass along the pier and the hedge on the near shore keep people from joining the swans halfway.
- Poles, bunting and the board SHH, TIPTOE stand at both edges one leaps from. Other ways join the road there: the poles stay outside of them.
- Things that stand where they stand because of `tools/skips.ts`: the `guards` (boulders, hedges, charging posts), the rolled-up blanket on the sleeper, Dippy's inner handrail and the glass above it.
- `skips.ts` may name a cut of 0.8 s at 50 cc from Dippy's back (94) down to 2292. The one round it is compared with loses half a second just behind that place by chance; over eight rounds nothing is slower there.
- The two cloths (`cloth`) catch those who go wide: one between the ramp and the express lane in the future, one beside Dippy's neck. Without them somebody with a keyboard falls about every other lap (`tools/human.ts`). Their outer edges
  must end on the road, not in front of a pane.
- The panes along the narrow part of the ramp in the future are for 150 and 200 cc: one is faster downhill than the front is uphill.
- The box tree beside Dippy's outer leg shows those past who come down next to him. Without it they get stuck in the corner.
- The ramp of paving at the side of Dippy's path, in the bend out of the bowl, is for those who take the inside: without it they ran into the side of the path, which stands up to two high there. It has to begin
  level with the road. Where it began thin and steep, it was a wall itself.
- The wheels leave the lava road before its end. They used to roll over the start of the geysers.
- The crumbs of wool have a ring on the ground before they land. Bots know them through `hazard.when`.
- `dev/track.ts` does not know the lap: give `wear:future`, `wear:`, `wear:stone`, `wear:glare` or `wear:museum` and a `time:` before each view.
