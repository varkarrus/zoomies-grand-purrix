# Mist Opportunity: what is odd on purpose, and what is delicate

The files: `src/track/defs/barley_back.ts` and `barley_back_plan` (all numbers, and the ground `lie()`), `_look`, `_road`, `_mill`, `_stairs`, `_ways`, `_life`. Everything else comes from the front's functions (`barley_*.ts`), and what is written in `barley.md` about the fog, the sheep and the slick posts holds here too.

## Odd on purpose

- **The scarecrow has moved.** His pole stays where it was with the board on it that says he has not; he himself stands a little nearer to the road in lap 2, and at its edge in the last one (`straw` in `_life`). He goes when nobody looks: there is no animation of it. The two other poles have boards as well and have been empty from the start.
- **The population is 42 and one of straw.**
- **The mill race is dry** because somebody has turned the water off until six in the morning. LOW TIDE stands in the bed, and the ducks are waiting for it.
- **NO JUMPING INTO THE HAY** hangs over the only way into the barn. The sign behind it is by the same author.
- **The old lift only goes down.** It is the front's water wheel: it turns slowly enough to run down its paddles on the inside.
- **The cat on the gate counts here too**, in front of the mill, and gets no further.
- **CATS THIS WAY** hangs over the jetty because the deck beside it says HAY ONLY. That one has straw on it, so that one can tell them apart at full speed.
- **THE HAY IS UPSTAIRS** stands on the wall under the porch, for whoever has just fallen short of it. The arrow is right: round the yard is the way on.
- **The marks on the wall below the farm** say how high the water has been. The last one was on Tuesday, which is why the race is dry.
- **The barley has been cut**, and what stood in the road in the morning lies in bales where the front leaps off the brow. The mattresses in front of them are pink so that one sees them in the fog.
- **The fog is thickest on the last lap and one still sees the road**, because every edge has lamps, every cow carries a lantern, and the straw over the pond is the brightest thing in the valley. Whoever wants more fog takes density and not height: the roofs have to stay out of it.

## Delicate

- **Everything the front lends has an optional parameter** (`back`, `lie`, `cut`, `wall`, `lit`, `open`, `dry`, `turned`, `run`, `floor`, `every`, `side`, `herd`, `treads`). Left out, it builds the front as it always was. After a change there: `node tools/sim.ts barley` has to give the same triangles, the same lap and the same times as before.
- **Roads are laid in the front's direction**, so `beside(road, s, off)` counts as it does there: positive is on the LEFT of whoever races here, and what shall look at them needs 180 more. Only `mainRoute` turns the order round.
- **The wheel has flat treads here instead of paddles** (`treads`): the camera runs down the inside behind the cat, and boards on edge hid it for more than a second.
- **The fields are painted from above here** (`FROM` in `barley_look.ts`, only with `cut`). On the front the paint changes sides where a slope gets steep and is squeezed into stripes in between; here the low sun and the bare fields would show them.
- **The boards under the porch are slick** and cover the net the front climbs on the inside. Whoever fell short of the porch used to climb that net from outside, up to the underside of the porch, and hung there until the big paw came.
- **`lie()` is the ground here, not `ground()`.** It has the embankment round the mill, the bank behind the bend and the cutting for the stairs in it. The cutting takes the ground from under the windmill, which is why that stands on a round wall.
- **The leap from the jetty** (`JETTY`) has to land on the roof at 50 cc and must not carry anybody over it at 200. It drops only a little and there is no pad on the roof; put one there and the fast ones fly past the barn.
- **The flags begin below the eaves** (`FLAGS`), where a cat comes past that simply runs off the edge. Laid over the roof, half of the robots ran along beside them and fell; a little more to the north, 200 cc flies over them. The line they take is `onRoof(14, -4.4)` to `onRoof(1, -6.4)`, between two boards that turn whoever comes a little beside it.
- **The milk cable begins low and in the middle of the leap from the ramp** (`EMPTIES`) for the same reason.
- **The three mattresses** give 39, which is a leap of 13 up; with 38 slow cats that did a trick on the way came down in the middle of it. Every step is lower than that by more than a cat, and all three faces can be climbed: nobody has to hit them.
- **`guard`** beside the first mattress and the hedges on both sides of the last bend are walls for whoever comes over the sheep with too much speed. Without them robots stood beside the stairs for good. They stand further in than the blockers on the first step, or one climbs up behind those and cannot get over.
- **Blockers** stand on the outside of the terraces (from up there one looks down on the village, and it is a cut of eight seconds), and one with `kill` lies between barn and brook, where nothing leads out.
- **The hedges round the mill** differ in height, because the wheel starts over one of them. `node tools/skips.ts barley-b` finds it at once if one is too low.
- **The road over the sheep** has 14 of straw at each end instead of the front's 7, a wider mouth and a weak pad: here one comes to it out of a bend and leaves it into one.
