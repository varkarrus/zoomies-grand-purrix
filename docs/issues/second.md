# Second Breakfast: what is odd on purpose, what is delicate

## Odd on purpose

- **The house is far too large for its hill.** Hall, pantry, honey shelf and kitchen climb inside one hill of three rounded loaves (`ground` in `second_plan.ts`). The hill came after the rooms: it is as high as
  they need, and the chimney comes out where the kettle stands.
- **The cheeses roll against the traffic** in the pantry and fall through two holes in the floor. They keep to two lanes 6.2 left and right of the middle; the middle is always free.
- **The dough** (`RISE` in `second_kitchen.ts`) is a bump on lap one, a mound on lap two and a hill on the last lap. It is the ordinary road all the time; the ring of flour shows how large it means to be.
- **The lodger.** On laps one and two he sleeps on the hoard and one passes his nose. When the last lap begins he gets up: his head lifts the lawn in the garden like a cap, his arm comes out of the pantry
  wall looking for something to eat, and his back with the ring-pulls down it is the road out (`over its back`, `instead: true`). The old way out is closed by his neck, and by what he slept on: when he gets up, three heaps of tins (`slide` in `second_lodger.ts`) slide
  up to both sides of his tail, so that whoever comes into the cave can only run up his back. That is why the way has `settle: 4`.
- **The rockery has a notice "please do not snore"** and four straight lines in the grass. That is the lid. It may be noticed.
- **Carrots and radishes hang from the lawn** over the way out (`bed` in `second_lodger.ts`), because the rockery is a vegetable bed as well. They belong to the two halves of the lawn: on the last lap the lid lies
  in the garden with its carrots up, and the cap wears the rest as a fringe.
- **The path over the roof is made of biscuits.** They are painted (`mown` in `second_look.ts`), nobody can trip over one. The breakfast behind the toast fence (`laid` in `second_garden.ts`) is as large as houses for the same reason
  as everything else here.
- **The jelly** that throws one up to the sausages is soft for whoever runs into it: the picture is a pudding with steep sides, the collision a flat cone. With steep sides, slow cats bumped into it.
- **The kettle is always at the boil.** The steam is for looking at; the way up the chimney is a `cannon` zone over the whole width of the range, so nobody can miss it or run past.
  Three more of these zones, turned against each other, fill the flue itself on the front (end of `kitchen`): turf runs across the inside of the chimney, and whoever dropped in at the top ran round the bricks on it for five to twelve seconds. Their corners end inside the bricks; `FLUE.r` and they belong together.
- **Nothing in the hall can stop a cat.** Clocks, vases and candles along the skirting are all knockables, and the larder doors have nothing behind them.
- All nine guests at the table are the owner. The portrait in the hall is he himself, sitting in a box behind the frame; so his eyes follow everybody.

## Delicate

- **The mouth of the flour store** (`STORE_DOOR` in `second_plan.ts`, the slanting wall in `waiter`) is wide on its far side: fast cats leave the bend late and used to hit the door post there. The slanting wall has to reach in front of
  the invisible wall of the store; with a crack of one unit between them cats got in behind it and had to be fetched.
- **The left heap beside the tail has an invisible straight edge** that leads onto the back. Without it there was a corner between heap and tail in which people who steered towards the light stood still.
- The steam in the chimney keeps to the bricks. In the middle a ball of it filled the whole picture.
- Nothing may be planted on the hump over the cellar stairs (x < -110, z > 28): the vault is so close below that bushes grow through its ceiling.
- **Motions of movers and the boxes of hazards are world coordinates**, inside a `k.group` as well. In the kitchen everything that moves goes through `inKitchen`.
- `cut` in `second_hill.ts` takes whole squares of the turf's net away (4 by 4 units). A limit in the middle of a square gives the edge teeth, and one sees them from the flyover.
- The hill has to cover the rooms from outside. After moving a room compare `ground` along it with floor plus wall plus vault: at the front door there are 2 units to spare.
- `shell` with `skin`: the wall one sees is further out than the wall one runs along, so that shelves have room. At every opening the space between the two must be closed (jambs in `waiter`), or cats run in
  behind the invisible wall and cannot get out. `human.ts` finds it at once, `sim.ts` does not.
- The floor of the cellar is wider than its bend is round, so it would fold over itself. `sink` lays the outer strip a little lower.
- The dumb waiter leaves the kitchen wall 13.5 into the room. Every unit nearer to the range makes it quicker; it wins 0.4 s at 150 cc and still four at 50 cc, because climbing takes the same time in every class.
- The sausages hang from strings in a V, not straight down: a straight one stood in the middle of every picture from behind a sliding cat. The lamps beside them hang off the middle for the same reason.
- One can ride on a cheese in the gully. One can only get on in the first 42 % of its way, for 1.2 s; with longer rides fast cats were thrown against the front above the cellar doors.
- Bushes, toast and walls beside the gully stop where it joins the meadow. Longer ones stood in the way of whoever comes down it.
- `blooms <colour>`: `tint` in `k.place` colours a whole prop, leaves too, so every colour of flower is a prop of its own.
- The invisible fences along the meadow's walls (`meadow`, `second_meadow.ts`) stand inside the stones, not behind them. When they stood 0.6 behind, whoever hopped on to a wall dropped into the slot between the two and was pushed into the wall, which is hollow: up to twelve seconds unseen.
- **Nothing in the cellar is open towards its hollow side.** The loading deck reaches out to the wall one sees, 3.4 beyond the one a cat runs along, and a step past its own end; behind the tuns there is a bench at their feet. Up to 1.3.0 the deck stopped 0.8 to 1 short of the wall, and behind the tuns a slit went 10 down: whoever dropped in there ran about under the boards, seeing nothing, for five seconds and more. Whoever makes the vault wider has to make both wider (`cellarRight`).
- A tun is round, so a cat that runs into its flank is lifted into it now and then. The `kill` box inside fetches it; it ends well short of the staves, and nobody on top or beside can touch it.
- The crates that close the deck on the Backside (`under(TUNS.deck[1] + 1.7, ...)`, `second_back_road.ts`) stand at its very end. When the deck hung over them by 1.5, cats on the bench were wedged under its lip.
