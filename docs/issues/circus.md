# Cirque du Sommeil: what is odd on purpose, what is delicate

## Odd on purpose

- **The artists are awake, the audience is not.** Nearly everybody on the benches sleeps; the only people who watch are the ones on the bales round the magician, because they want to know how it is done.
- **The magician's assistant is a front and a back half in half a box each.** On lap one they stand still with the road between them, from lap two they run about, and for the gala they come back and bow.
  Pink wood with a heart where the saw went through, and nothing else. The darker version belongs to the Backside.
- **The two mirrors in the hall are walls to kick off** (`F.kickTurn`). Forgetting the first costs next to nothing (`behind`), forgetting the second about half a second (`past`); both are real routes, so nobody is fetched.
- **The parade is a road.** Its floats come out of the tent when the leader begins the last lap and run on, one behind the other; the `parade` way opens 23 s later, when the first has reached the stable. It crosses the finish line on top of them.
- **The balustrades, the canvas and the rails are slick.** Whoever comes along them at a narrow angle slides on instead of stopping.
- **The kerbs are only paint.**
- **The lions are cats with a knitted scarf for a mane** (`LION` in `circus_rings.ts`). Three sleep along ring one and dance in the gala; in ring two one is on duty, the others have sent stand-ins.
- **The flames round the hoops are crepe paper**, movers that wait 400 units below the floor until the last lap. Three more hoops hang in the cannon's flight (`flightHoops`, places from `FLIGHT`): move them with it.

## Delicate

- `circus_plan.ts` holds every place, and `canvas(x, z)` the height of the tent. Seats, sneak way, flight, quilt chute and the holes in the canvas are all worked out from it.
- **The trapezes** (`SWING`): five of them, one every 0.51 s, so that nobody waits. They let go at about y 49, two above the nest. Change length, angles or `Y.nest` together, then run the way at all four speeds: `node tools/sim.ts circus --cc 50`, 100, 150, 200.
- **The board on the last pole is flat.** While it was round, fast cats ran in circles on it. The foot of the climb (`overTheRoof`) lies just inside the board, otherwise whoever lands beside it finds nothing to aim at.
- **The big drum** under the trapezes throws those who missed one up to the nest. The deck must not cover it: that is why the deck is half a disc.
- **The outer edge of the bend round the bandstand is banked** (`banked`). While it was flat, whoever flew out of the hoop at 200 cc landed in the bend and ran head on into the rail: three bumps a race, now none.
- **The arrows on the kick mirrors** point the way one leaves: `turn` + is to the left, which is -x on the face of the wall. The Backside, which comes the other way round, only has to pass its own `turn`.
- **Characters are dear.** Each `k.star` costs about 25,000 triangles and half a millisecond, and from the start line one looks through the canvas at everybody in the tent. Small ones are `k.spectator`, the riders of the parade exist only on the last lap.
- **The bandstand** fills the inside of the bend. Without it one ran straight across and saved 70 units.
- **The curtain across the passage under the seats** stands just behind the way out. Without it those who missed the door ran on round the end of the tent.
- **The way of the parade** may only touch the ramp where that is higher than the floats: in the last sixth of it. The gangplanks between the floats are what the route stands on.
- **The skirts of the quilt chute** reach down to the canvas: whoever flies over its side slides past it instead of getting stuck underneath.
- A mirror frame is 7.4 wide and its posts end exactly at its edge. Wider posts flicker against the neighbour's.
- **The hall has to be tight.** It leaked behind both kick walls: round their ends, and over their tops (they are 10 high, and whoever met one head on climbed it and hopped down behind it). `trampolineGlass` now carries a board up to the height of the mirrors, its `beside` closes the chinks at the two ends, and every mirror run starts where the last one ends. New glass in there: check that a cat cannot get from the road into the dark behind it.
- **`nets`** are `kill` floors in all the closed-off dark. They must stay out of the two ways for the forgetful (`behind`, `past`) and away from where the way over the roof comes down.
