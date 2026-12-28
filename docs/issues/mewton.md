# Planet Mewton: what is odd on purpose, what is delicate

## Odd on purpose

- **One size of world.** The planet is a ball of radius 120 round [0, 0, 0]; every place in the files is longitude, latitude, height (`mewton_plan.ts`). Longitude 0 is the
  start, on top; one runs towards growing longitudes and comes home at 360. `P.on`, `P.lonLat` and `Path.at` are the only ways to get a place, so nothing knows where world "up" is.
- **One runs over the top of the moon, never along its belly.** Up to 1.3.0 the way led under it. Whoever flies up to a ball and goes on underneath has to swap left and right on arrival, and once
  more on the way back: the picture turned by 180 degrees within a second, twice. Over the top only the nose goes up and down; left stays left (now 24 to 63 degrees a second at 150 cc, in `mewton-b` too).
- **Which way is up on the two flights** is said by `M.early`: zones with a fixed `dir` along both flights (`P.FLIGHTS`, `B.FLIGHTS`), from 14 units above the ground on, built before the planet's pull. The last zone built holds, but a cat on a
  scripted flight turns by the first one it finds: without them it tips towards the moon and back again half way.
- **The flights are curves with a direction at both ends** (`P.swoop`): they leave the way the ramp points and arrive the way the road runs. A moved ramp, moon or landing place needs no new points.
  They have to stay well above the leaps of the main road, or a robot in the air takes itself for one on the way to the moon (`mewton-b`: the way up rises steeply because of that, `rise` 52).
  As a way they need the same "up" as the flight (`P.flying`): without it a way through the air means straight up in the world, the cat hangs the other way round, and the list of chores (`fits` in `src/game/chores.ts`)
  does not count the flight. "Took the night bus" could not be ticked any more because of that.
- **At 200 cc one flies faster** (`fly` in `mewton_moon.ts`, both sides). The road gets shorter with every class; with the same seconds in the air for all of them the moon was 0.1 s slower than the road there. Now it saves 0.35 s
  on both sides (0.6 at 150 cc, 1.2 at 100, 2.2 to 2.5 at 50), and the picture turns no more than 2 degrees a second faster.
- **The pull of the moon ends right below it** (`pull` in `mewton_moon.ts`). When it reached 8 units further down, a fast leap at half weight on the Backside was caught by it and went round the moon at up to 500.
  The launcher that sends one home reaches over the whole width of the moon, for those who do not stay on the strip.
- **On the moon one weighs 2.7 times as much as elsewhere** (`power` of the pull in `mewton_moon.ts`), and its ground is `road`, not `sticky`. The ball is so small that a sprint leaves it at normal weight, and a leap from sticky
  ground keeps "up" as it was for 1.6 s: who leapt or glided near the exit flew over the launcher into space (10 of 24 tries, 6 to 9 s lost). The zones that fire one off are 22 to 25 high for the same reason.
- **The middle bridge piece over the cleft is `thin`** (Backside, last lap): one comes up through it. Whoever fell in beside the road and climbed the scratching post hung under it with their head against the planks for 2 s.
- **The arrows on the middle stairs of the department store** are turned by `uvRot` and pushed by `uvAt` 3: the strip is one tile wide, and turned alone it showed two halves that read as an arrow the other way.
- **Down in the cavern mint is the way, and nothing else is mint**: the arches (`ribs` in `mewton_deep.ts`), the kerbs, the lines and arrows on the road. The road sinks away behind its own edge from the mouth on, so
  what shows the bends has to stand up above it. No crystal or mushroom stands right at the edge there. The arches are for the front only: the Backside runs up here and sees daylight at the end.
- **The hole has a lip on one side only.** The near side is round and sticky, the far side is a cliff one sticks to (`edge` in `mewton_road.ts`). With a lip all round, whoever flew over the
  hole ran round it in circles. The way `across` (straight over, down the far wall, a turn of 180 degrees in the lower half: `roundabout`) exists so that those who do that are on a road. Arrows lie
  on that side as well, and no crystals within 30 degrees of it: they hid the cat.
- **Half the weight on the last lap** (`P.PULL`), and with it: the starting ship lifts off and shows its beam, both bridges float away sideways (never into the long leaps),
  slabs of road rise over the home stretch, and the core of the world wakes up. `rimleap` and `cleftleap` replace the bridges.
  The `pier` goes first (1 s in): at 200 cc those who come home from the moon are here after 6 s, and with 2.5 s they brushed against it on its way up.
- **Cucumbers for science** (`science` in `mewton_show.ts`): two saucers at the end of the park drop one onto a green mark every 5.2 s and fetch it back. The marks lie left and right of the
  middle, never on it: with marks nearer the middle slow bots ran into them alone on the road.
- **The milk is a road of its own** (`milk` in `mewton_ways.ts`). It is no quicker. It is there because a fast cat comes off the Department's ramp straight on, over the kerb and into the pond;
  before there was a way, a bot at 200 cc got stuck there and had to be rescued.
- **The shaft of light out of the hole**, the crystals above it and the chevrons say "down here" from far away. Without them the edge looked like the end of the road.
- **Things without collision.** Mushrooms, crystals and rocks in the bends, the hull of the starting ship and everything in the milk pond are for looking at only. Each of them has held a cat for good.
- **The kill wall 7 units outside the tube** is for nobody in particular: whoever ever gets through the wall would fall through the planet and out on the other side.

## Delicate

- `height` in `mewton_land.ts` keeps the ground under every road, every duct and the floor of the dome. A road that moves takes the ground along; a thing that is placed by hand does not.
- The roads on both sides of a gap are drawn as one line (`P.joined`) and cut afterwards. Bridges and edges only fit because of that.
- The gravity of the tube is one long box, a wide one for the core and seven small ones for the bend. All follow the same axis; a gap between two boxes would be felt as a jump of the camera.
- No bend of the cavern or the park is tighter than a radius of 22 (measured on the ball). Both were at 12 to 14.
- The first ring of the lip lies 0.2 under the end of the road. Level with it, a dark crack shows across the whole road.
- The bridges are seen from below on the last lap, so their loose pieces have an underside.
- `across` turns "up" by a quarter within one landing. A gravity zone that tips the cat over on the way made the camera calmer (214 instead of 641 in `cam.ts`, before the camera itself learned to tip over gently: 45 now) but cost the way
  about two seconds at 150 cc, so there is none.
- Knocked things fall along world Y and spectators stand upright, so both are only used within about 15 degrees of the start.
- The horn in front of the ducts and the board beside it close the corner next to the scratching post. Take one away and bots wait there for ever.

## Changed in the engine for this track

- `sim/ai.ts`: the point a bot aims at in front of a climb was moved forward in the world's horizontal plane. On the side of a planet that is sideways. Now it follows the cat's own down.
- `sim/cat.ts`, `air`: near something small and round "up" follows the pull with 14 per second instead of 4. A lagging "up" pulls a cat forwards: it circled the moon at 90 and more.
- `sim/cat.ts`, `air`: a glide keeps at least the pull that holds a cat on a round world at its speed (`hug`). Before, a fast glide on the last lap left for space.
- Wish: an `up` for knocked things and spectators, taken from the gravity zone they stand in.

---
**The Backside, `mewton-b` (27 Dec), what is odd on purpose and what is delicate.** Files: `mewton_back*.ts`. The front's builders are called inside `P.otherSide(...)` (end of `mewton_plan.ts`): while it runs `P.SIDE.back` is set, and the front asks it for other roads to flatten, the shaft, the pull, the light and the backs of its boards. For the front it is always null, so nothing there changes.
- The pull is 50, 75 and 100 % by the leader's lap (`B.PULL`). Every leap was tried at all three weights: after a change to a gap, `sim.ts` alone is not enough, because its solo runs start at half weight.
- `B.APRON` is the wide outer edge of the park bend; at half weight one lands there. The bed under the roads lies higher than on the front, so that one gets back over the kerb.
- The cavern's old road is shut by crystals (`plug`) until the last lap. Their box has to sink 44, not 26, or its top lies in the road.
- `nightProps` must run before `props`: the first prop of a name wins.
- The times at which apples hit the road are shifted by 0.45 s here (`apples` in `mewton_show.ts`), so that no solo robot meets one.
- The saucers over the park are nearly level here and stand close together (`B.HOPS`), so that they are a road and not four leaps: with the front's heights slow cats hung at the edges and the way lost 1 to 3 s. They sway instead of turning, because a pad is painted on them.
- The same for the six saucers of the last lap (`B.RUNWAY`): each a little higher than the one before, gaps of about 1. Whatever grows there is left out by `taken` in `mewton_show.ts`.
- On the last lap the last of these saucers hangs right in the way home from the moon. Those who came down there fell through it, and so did the camera (0.17 s without a cat). So there are two launchers on the moon (`home` in
  `mewton_back_road.ts`): once the saucers are down (`finalT` 8.5) one flies 2 units over it and lands behind it, in the same time. Whoever moves `B.RUNWAY` or `BACK` has to look at that flight on lap three.
- In the ducts a tail wind of 8 units/s blows (`O.draught`, zones `current`). It is what makes them the shortcut.
- One bend of the plain has nearly its full weight on every lap (`O.mended`, "GRAVITY REPAIRED (only here)"): without it fast cats at 200 cc flew straight on, off the road and out of the race for ten seconds.
- `height` follows the slope between two frames here (front: steps), or the red ground sticks out of the road over the cat's head.
- There is no kibble on the slabs: it cannot sink with them on the last lap. Item boxes can (they ride on the mover).
- The flights carry an `up` (`B.aloft`); without it "up" is the world's, and on this side of the planet that is upside down.
- **Whoever runs on the ceiling of the tube is brought down to the road twice** (`FEET` and `upright` in `mewton_back_road.ts`, the idea is `footing` in `tube_ends.ts`): before the core, or the paw comes there, and before the hole, or one shoots up the cliff behind it upside down. What the wall is for paws is therefore a skin of its own: it holds beside the road and is slick above that; in the neck of the hole it has to hold as far as the road is wide (42 degrees; with 30 its edges were slick, and a third more careless people fell on the way up the root). The pips, the shelves and the last terraces of milk that stood in the way of those who come rolling down are left out or are only for looking at, on this side. `node tools/tubes.ts mewton-b` has to find nothing, and whoever stays on the road has to need the same time as before.
