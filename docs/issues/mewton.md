# Planet Mewton: what is odd on purpose, what is delicate

## Odd on purpose

- **One size of world.** The planet is a ball of radius 120 round [0, 0, 0]; every place in the files is longitude, latitude, height (`mewton_plan.ts`). Longitude 0 is the
  start, on top; one runs towards growing longitudes and comes home at 360. `P.on`, `P.lonLat` and `Path.at` are the only ways to get a place, so nothing knows where world "up" is.
- **Two moon pulls.** `M.early` builds the moon's gravity zone before the planet's, `M.moon` once more after it. The last zone built holds, but a cat on a scripted flight turns by the
  first one it finds: without the early one it arrives on the moon head first.
- **The hole has a lip on one side only.** The near side is round and sticky, the far side is a cliff one sticks to (`edge` in `mewton_road.ts`). With a lip all round, whoever flew over the
  hole ran round it in circles. The way `across` (straight over, down the far wall, a turn of 180 degrees in the lower half) exists so that those who do that are on a road.
- **Half the weight on the last lap** (`P.PULL`), and with it: the starting ship lifts off and shows its beam, both bridges float away sideways (never into the long leaps),
  slabs of road rise over the home stretch, and the core of the world wakes up. `rimleap` and `cleftleap` replace the bridges.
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
- `across` turns "up" by a quarter within one landing. A gravity zone that tips the cat over on the way made the camera calmer (214 instead of 641 in `cam.ts`) but cost the way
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
- In the ducts a tail wind of 8 units/s blows (`O.draught`, zones `current`). It is what makes them the shortcut.
- One bend of the plain has nearly its full weight on every lap (`O.mended`, "GRAVITY REPAIRED (only here)"): without it fast cats at 200 cc flew straight on, off the road and out of the race for ten seconds.
- `height` follows the slope between two frames here (front: steps), or the red ground sticks out of the road over the cat's head.
- There is no kibble on the slabs: it cannot sink with them on the last lap. Item boxes can (they ride on the mover).
- The flights carry an `up` (`B.aloft`); without it "up" is the world's, and on this side of the planet that is upside down.
