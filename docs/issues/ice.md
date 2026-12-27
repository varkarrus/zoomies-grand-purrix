# Purrmafrost: what is odd on purpose, and what is delicate

**Odd on purpose**
- The lap is a flat eight standing on edge: out over the snow (y = 5 to 51), back under it (y = -72). The submarine is the slide between the two halves, the blue chimney the lift. Every place is in `ice_plan.ts`; the snow, the floor and
  the roof of the cavern are functions that keep clear of whatever is written there, so moving a road moves the dunes.
- Four white and blue things must never look alike: snow (cold, glitter, wind-blown shelves), vanilla (yellow, folds, black specks), sorbet (coarse, splinters) and clear ice (one looks into it). Only clear ice is slippery, and it is the only
  thing with bubbles in it: the lake, the penguins' slide. The ice on the walls is not for walking on.
- The kerbs are whipped cream and may be run on. The rafts in the pool round the sundae are there for whoever falls off it.
- He breaks out when the leader comes near in the last lap (trigger `near`; the first cracks come with `thaw`). Icicles then come down on the outside of the old bend. The old road stays open: the tunnel is the shorter one, and whoever is
  a second behind may take either. It is an ordinary way with `when: 'final'`, not `instead`: with `instead`, cats that were already in the bend when he broke out were fetched back.
- He stands at the van (`at last`) seven seconds after that, so nobody sees him twice.
- In the last lap the ice on the lake is gone and one runs over floes. The water between them is 'puddle', not 'water': a miss costs half a second and not a rescue.
- The meowmoth in the wall behind the mouse sleeps on lap one, blinks from lap two on. On lap two the ice on the lake is cracked too; on the last one ice cream lies in puddles on the start straight, and those are slippery.
- Seen from below, the chimney ends in a bright disc. It has only an underside, so from the crater one looks down into the shaft.
- The thermometer by the start shows the lap. The light turns warm on the last one (`melt` in `ice_look.ts`).
- "UP, HOLD YOUR HAT": the steam blows a cat out of the crater behind the start line. Nothing has to be pressed.

**Delicate**
- The way over the top (`cherry`): `TOP.yaw`, `OVER`, the pad on the lid and the two `wind` zones belong together. The wind is weaker below 0.8 of the usual pace, or 50 cc overshoots the lake.
- Gerald (`WALRUS`) lies exactly where the slide ends and is tuned for all four classes at once. The slide's last points stop short of the start of the submarine (`tongue`): one point more and the way runs backwards for eight units, and
  cats turn round in the mouth.
- The broken plates on both sides of the nose (`plates()` in `ice_shore.ts`), the slab under the tongue and the draught above it are what keeps cats with a feather out of the gap between the hull and the snow.
- The way to the torpedo slide (`tube`) runs in near the middle of the mouth and moves over to the slide inside. Down at the floor the mouth is only 13 wide, and the slide lies right behind her lip.
- The iceberg fills the inside of the big bend because the straight way across it would be a short cut (`tools/skips.ts`).
- The ground is a grid, the roads are not: `dip()`, the lowered points under `SAUCE` and `ABOVE` in the plan keep its triangles from coming up through the edges. After moving a road, look along both of its edges.
- `free(t, ctx)` in `ice_cave.ts` is the one clock for everything that thaws. In dev/track.html nothing is ever fired, so the thaw cannot be seen there without a race.

- The snow is three grids of different fineness. `seam()` in `ice_land.ts` gives all of them the same heights along their borders; without it dark slits open there.
- The alcove of the meowmoth is one entry in `BELOW`, her block fills it. She is 20 wide: the crystals and lanterns keep out by themselves, items and spectators do not.

**For the kit:** textures with `world: true` choose their side per corner and are squeezed into stripes on steep height fields. The snow paints itself over wherever the picture does not lie as it should (`SNOW` in `ice_look.ts`).
