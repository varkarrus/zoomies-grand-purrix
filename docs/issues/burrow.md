# Backyard Burrow: odd on purpose, and what is delicate

## Odd on purpose
- **The garden is borrowed.** House, patio, pool, fences, shed and kennel are Backyard Bolt's own functions (garden*.ts), called from here. `borrowed()` in burrow_lawn.ts swaps `k.box` and
  `k.mover` while they run, to leave out two things: the meadow that would lie across every hole (a box wider than 1000) and the words on the bed sheet (movers called `bed sheet: ...`).
  If either gets another size or name there, look at the lawn and at the sheet here.
- **The dog** is `hound()` with a time-table of his own (burrow_dig.ts). From 0.3 to 2.1 s into the last lap he dives through the space over the hole. The leader gets there after about 2.5 s: if the start straight
  ever gets shorter, he has to go earlier.
- **The net** in the mine is a wall that kills (NET in burrow_plan.ts), with one hole. Without it everybody would glide from the trestle straight to the lava lake and save eight seconds.
- **Dark earth** (`depths`) is a painted box round everything under the lawn. Halls and galleries are cut open cell by cell, so there are cracks behind their rims; through them one sees earth and not the sky.
- **The floors in the shaft** (`floors` in burrow_shaft.ts: signs and lit windows, three times round) exist on the front only. The Backside runs down the inside of that wall.
- **A second sheet of earth** lies 0.45 under the dig (`turf`): where the two valleys and the lawn meet at a corner there are cracks between the three.

## Delicate
- `room` in burrow_mine.ts pushes the upper walls of the cavern in, because the slide and the museum lie over its edge. Moving CHUTE or BONES means looking up from the lake afterwards.
- The start of the vein: its wall comes in at a slant over 24 units. With a steeper one cats meet it head on, cling to it and hang there until the paw fetches them.
- The mouth of the tube is a circle, so at road level it is only 14 wide. Two boards lead into it. Leave them.
- The shaft (burrow_shaft.ts) has to stay round, straight and free of ledges: the Backside runs down the inside of it. On the front only a cannon uses it. Portholes and jet are decoration without collision.
- The ants' bridge (last lap) lies where the crust floated: the kibble there hangs high enough for both. LAKE's kerb has gaps where BRIDGE begins and ends.
- On the last lap the lava stops 0.4 below the causeway where that is lowest (LAVA, RISE, LAKE). There must always be a dry way.
- Rock takes its picture from three sides (`papered` in burrow_rock.ts), not from `world: true`: that smears stripes over every triangle whose corners face different ways.
- The turf has a hole over the moles' hall (`hollow` in burrow_lawn.ts) and the heap of earth covers it. Moving MOLE or the heap means looking from the lawn and from inside.
- The nursery's wall comes round the corner in front of the tube's rim. The opening for the tube (`round` in burrow_nest.ts) is therefore smaller there.
- Whoever runs along the vein has to kick off after about 48 units. Bots that stayed on longer flew over the bend into the other wall, hung there and lost three seconds. Less than that, and nobody can do the chore with 60 cats of wall in one go.
- The leap onto the first plate of the crust is at LAKE 33. At 36 a cat with the zoomies runs off the edge before it has jumped.
- The columns along the inside of the causeway's bend (`parapet`) are a real wall. At 200 cc people went into the lava there.
