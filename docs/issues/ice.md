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
- The way over the top (`cherry`): `TOP.yaw`, `OVER`, `ROUND` and the pad on the lid belong together, and so do the spring, the doughnuts and the wind behind the cherry (`ice_flight.ts`, for both sides of the race).
  - The cherry stands 25 degrees to the right of the way one comes (`ROUND`). With 46, as in 1.3.0, whoever began to turn late ran past it on the left. The two banks of cream lead to it who comes askew. They begin 13 to the
    side: with a narrower mouth clumsy robots ran into their ends (20 to 40 times in 36 runs).
  - The pad on the bridge is for the climb: with a boost claws go up 1.4 times as fast. A bridge that rises, to make the climb shorter, was slower at 200 cc.
  - `spring`: the cherry is still a `bounce` ball, for its sound, but a short cannon in its skin takes over one tick later and turns everybody the same way, whatever way he ran onto it. In 1.3.0 one flew on as one had come, and
    nobody who held the glide without steering reached the road. It takes `secs` seconds at a pace between 150 and 200 cc, and far longer in the slow classes: what the glide is worth is set here, and on the Backside
    also that whoever forgets it is not quicker than the road.
  - The golden sardine of `cherry` hides at the last node before `air` (`hiding.ts`), here and on the Backside, and the slip "Licked the cherry" wants it. That node lies where the throw takes everybody past, not on the cherry:
    in the middle of it, 4 of 5 who used the cherry flew by out of reach. After any change to the cherry or `SPRING`, run `tools/chores.ts ice`.
  - `draught`: [from which pace on, how much more]. A glide shrugs off a pull down weaker than about -90. The numbers let all four classes that hold the glide touch down between x = 230 and 260, before the crossing. At
    200 cc the first half pushes hard and the second one brakes, or one hits the lake at 100 and slides past the bend. From x = 150 on it also presses the fastest class down (-130), or it sails 16 over the last doughnut; it is
    still 9 and 12 too high for the last two. With -190 it went through all six and shot past the bend at 85.
  - `MELT` below it catches whoever does not glide. It is 0.7 to 1.3 s slower than the road; the glide is 0.8 and 1 s faster at 50 and 100 cc, but only 0.15 s at 150 and 200 (good robots, 90 passages each, at 50, 100, 150 and 200 cc: road 9.4, 7.9, 6.5, 5.3 s; glide 8.5, 6.8, 6.3, 5.1; melt 10.2, 8.8, 7.8, 6.1). Its way (`melt`) has weight 0: nobody chooses it, but without it cats down there
    are fetched as lost, because the way through the air is thirty units above them.
  - Nobody may get under the melt: whoever did ran seven seconds in a gap with the camera at the ceiling. So it begins inside the mint scoop, and its cream sides reach 24 down at the top (`skirt`).
  - One node of `melt` is much narrower than the lane, here and on the Backside. The golden sardine goes where a way is narrow, and there it lies ahead of everybody, whatever class he comes down in.
  - The snow is cut down to `MELT` and to the Backside's `RUNNY` (`RUN` in `snow()`, it only ever lowers). `wood()` leaves out trees that would stand in it but still draws their numbers, so that all others stay where they were.
- The last sixteen units of the wood have no kerb on the left: the melt comes down there.
- Gerald (`WALRUS`) lies exactly where the slide ends and is tuned for all four classes at once. The slide's last points stop short of the start of the submarine (`tongue`): one point more and the way runs backwards for eight units, and
  cats turn round in the mouth.
- The broken plates on both sides of the nose (`plates()` in `ice_shore.ts`), the slab under the tongue and the draught above it are what keeps cats with a feather out of the gap between the hull and the snow.
- The way to the torpedo slide (`tube`) runs in near the middle of the mouth and moves over to the slide inside. Down at the floor the mouth is only 13 wide, and the slide lies right behind her lip.
- The iceberg fills the inside of the big bend because the straight way across it would be a short cut (`tools/skips.ts`).
- The ground is a grid, the roads are not: `dip()`, the lowered points under `SAUCE` and `ABOVE` in the plan keep its triangles from coming up through the edges. After moving a road, look along both of its edges.
- `free(t, ctx)` in `ice_cave.ts` is the one clock for everything that thaws. In dev/track.html nothing is ever fired, so the thaw cannot be seen there without a race.

- The snow is three grids of different fineness. `seam()` in `ice_land.ts` gives all of them the same heights along their borders; without it dark slits open there.
- The alcove of the meowmoth is one entry in `BELOW`, her block fills it. She is 20 wide: the crystals and lanterns keep out by themselves, items and spectators do not.
- The whipped-cream kerbs and the sides of the sauce are hollow shells. An end that stands higher than the ground beside it is a door, and whoever finds it walks about inside: give it `rise` or `taper` (`kerb` in `ice_land.ts`) or a lid (`sauce`).

**For the kit:** textures with `world: true` choose their side per corner and are squeezed into stripes on steep height fields. The snow paints itself over wherever the picture does not lie as it should (`SNOW` in `ice_look.ts`).
