# Barley There: what is odd on purpose, what is delicate

## Odd on purpose

- **The cat on the gate never gets past eleven**, because then he is asleep (`counting` in barley_farm.ts). His board says "12 !!" once all twelve sheep have been run over on the last lap.
- **Half of the fog was sheep.** The road over the pond has been there all the time; twelve sheep sleep on it. On the last lap the fog sinks, they lie down in a line, and the way over their backs
  (`main road`, "final") is the shortest there is.
- **The fog hides nothing that is in the way.** What stands on the road there is taller than the fog or has a sign.
- **The bell throws whoever rings it.** The floor under it is a `cannon` along `RUNG` (barley_plan.ts) that ends on the roof of the other barn. The flags on nearly the same line are only flags.
- **One ring clears the square**: for ten seconds the goose and the loose cheese keep off the road. Once in every lap of the leader, because a trigger is remembered only once (zones `ring1` to `ring3`).
- **The goose bonks, she does not take items**: a track has no means for that. What lies in her nest is only for show.
- **The twelve sheep of the main road look over their shoulders** (props `sheep left`, `sheep right`), so that one sees from behind what one is running over.
- **The mill wheel has paddles and no buckets**, and `LIFT` runs round on the inside: buckets stood between the camera and the cat. It turns the way the water pushes it.
- **The hedge at the end of the lane is closed (permanently).** The sign is right, the lane bends off before it.
- **The scarecrow** (star "scarecrow") hangs in the field on the first lap, somewhere else on the second, and dances on the last.
- **The big cows** graze behind the fence, then stand across the road from lap 2 and lap 3 on, and one runs between their legs. Only the legs are solid.
- **Barley trodden flat stays flat**: four patches, two are gone on lap 2 and all of them on lap 3 (`PATCHES`). The bots take the same line on every lap and stay between them.

## Delicate

- `barley_plan.ts` holds every place and `ground()`. The land, the roads and everything that stands on them ask the same function, so move a road there and nowhere else. The shelf for the path round the barn
  (`ROUND`) and the room for the first terrace are cut out of the hill in it: without them half of the path is rough grass, and slow cats fall behind the terrace.
- The fog numbers in `STYLE` (barley_look.ts: floor 0, low -5, top 15, density .03) and the way cats leave lanes in it are settled; the first try looked flooded with milk. A road more than about 10 above the valley is out of it.
- Poles, posts and gables next to the road are `slick`, because a cat that meets a wall in the air climbs it. The nets and strings one is meant to climb are `scratch` and have a slick buttress at each end.
- The pad in the loft and the one on the roof carry 50 cc over the two gaps. Without the first, every cat at 50 cc bumps its nose on the other barn.
- The low wall round the last bend before the hay lift guides whoever comes too fast onto the belt. The mouth of the sheep road is wider on the right (`wide` in barley_field.ts) for the same people.
- The banks of the sunken lane dive under the road through the village at both ends (`toLow`); otherwise they lie on the cobbles.
- The stone walls along the flock have invisible slick ones on them, or bots that are pushed end in the pond.
- The mown strip and the road paint count from the beginning of their own sweep (`uv.y`), not from the start line.
- Nothing between the arches and the road may be a box from pier to pier: under a weir it stands higher than the water. `arches` lays that part along the road instead.
- The railing on the parapet of the race (`rails`) and the hedge between pond and yard have slick walls above them. Without them the big paw has to fetch those who leap from there to the farm or the yard.
- The pad under the first big cow makes the main road half a second faster. A second one under the other cow made every other way slower than it at 150 cc.
- The stalls of the market stand just outside of the racing line of the bots. After moving one: `node tools/sim.ts barley --cc 100`, look for "BONK" near s 474.
- The hay lift runs down on the Backside, and so does its paint (`cut` in `paints`, `barley_look.ts`).

## The parapets of the mill race (after 1.3.0)

- They are 1.6 wide and hollow, and up to 1.3.0 their end was open: whoever ran along the edge of the paving towards the race ran on inside the parapet, unseen, and came out at the first weir, if at all. Now they rise out of the ground over the first four units, on both sides of the track, and are closed. No simulated driver runs that far out: only cats sent along the edge on purpose found it.
