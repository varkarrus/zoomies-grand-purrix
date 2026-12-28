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
- **The awning** at the end of the ants' tube (`burrow_awning.ts`, one for each side of the track: here it stands in the pantry, on the Backside in the nursery). The tube's ceiling and its gravity used to stop at the rim, and whoever was up there, boosted, flew 30 to 45 units into the larder. Now the ceiling goes on, sticky, turns once round its own line and lies down on the road. `LINES` are the bend and the roll of that middle line at six knots, found by a search: a cat that does not steer runs along it on its own (it has to be a geodesic) and ends on the road, looking along it. Moving TUBE, PANTRY or NURSERY means searching for them again: `(d, h)` of the line at the end must be on the outer half of the road, `h` = 0, the direction the road's.
- The awning's free edge is a root 1.6 thick on purpose: anything lower than 2.15 (`T.reach`) is climbed over. It grows out of the tube's wall over the first 14 units, otherwise people at two and ten o'clock run into its end. The outside of it is slick, so that nobody runs on top.
- The awning's gravity (for those who leap at the end of the tube) covers the outer half only. Wider, and it pulls people off the road round the free edge.
- The two arrows on the awning lie high up. Further on (from 27) people who only took the bend too wide got one as well, and at 200 cc shot across the road into the far wall.
- The main road's nodes in the tube are 7 wide, not 6: from the middle of the wall (three o'clock) it is 15.6 to the floor's line, and beyond half the width + 9 the tracker thinks somebody is lost and sends the paw.
- Because of the awning the queen's heap and throne stand on the other side of the road here than on the Backside, the belt in the pantry lies from 60 to 74 (`LATE_BELT`; up to the ledge it threw people sideways off the ore train), the ants beside it walk 11.8 from the middle, and the queen's litter goes 4 to the inside on the last lap (`exodus` in burrow_ways.ts).
- Who runs along the wall at half past nine without ever steering still bumps into the root (1.5 s). One touch of the stick is enough.
- Whoever comes off the awning still fast boards the ore train at 42 instead of 33 and used to slide off it on the rock's side; the beam there (`trainrail` in burrow_mine.ts, until 1.3.0 only on the Backside) holds them. `falls on carts`, 120 clumsy runs that take the train: 34 of 296 before, 2 of 257 with it.
