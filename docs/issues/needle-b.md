# The B-Side: what is odd on purpose, and what is delicate

The files: `src/track/defs/needle_back.ts` and `needle_back_plan` (all numbers), `_look`, `_set`, `_road`, `_life`. The club itself comes from the front's functions (`needle_*.ts`). `BackKit` in `needle_back_look.ts` turns every colour of the front that passes through it into the older, redder one, and lets every mover run on a clock that is slowed down as much as the song (`SLOW`). Whatever stands inside `k.plain(...)` keeps the colours written there.

## Odd on purpose

- **The label of deck two has a mouth**, and the road leads into it. The record is a ring that turns round him, he himself keeps still: a mouth that turned could not be hit.
- **The writing is backwards** (ENIN BULC, PORD, TSOPHCTARCS JD, and the light board). A record played backwards has a hidden message. This one is on the light board, and it gets clearer every lap: SU DEEF, DEEF SU, FEED US. In "While You Were Out" there is no last lap, and nobody finds out.
- **The crowd holds up empty bowls**, the guard of honour crosses spoons, and on the last lap it rains dinner instead of confetti.
- **The table is laid where one lands on the desk** (`placemat`): RESERVED FOR DINNER, an empty plate, a spoon. It can only be read from the air. None of it is solid, and neither is the tongue in front of the mouth.
- **Deck one turns against the road here**, because the lap runs the other way and records do not.
- **45 on the last lap means the arms move.** `pose` in `needle_back_plan.ts` lifts them off, swings them and lets them down within `SETTLED` seconds of the leader's last lap. Arm two then lies from the ledge to the slab (`bridge`), arm one ends on the inner side of deck one, whose brush has been lifted (`under`). The way over the headphones is closed by then: IN USE, THANK YOU, DJ.
- **CLOSED UNTIL 45** hangs in front of arm two and says nothing about laps, because there is not always a last one. It means the speed of the record.
- **The woofers throw everybody up on to the mixer.** It does not matter which one is hit, and the wall behind them is carpet for those who miss all three.
- **The fourth loudspeaker lies in the open mixer** (`bass`). It is there for those who do not feel like the two faders, and about a second quicker for whoever hits it.

## Delicate

- **Everything the front lends has an optional parameter** (`back`, `plain`, `wallEnd`, `hungry`, `words`, `arrows`, ...). Left out, it builds the A-side as it always was. After a change there: `node tools/sim.ts needle` has to give the same triangles, the same lap and the same times as before.
- **The cups of the headphones** (`cup` in `headband`) are not solid and hang high above the record, beside the one who sleeps. Nearer to the ends of the band they stood in the middle of arm one and of the road behind it, and everybody ran through them.
- **The angle of arm one** (`ONE_ARM.yaw`, 65). At 59 its head lay against the cushion in the middle of the deck and closed the way for everybody who had come off it on that side. It needs a cat's width on both sides.
- **The arm of deck one stays level for its first fifteen units.** On the last lap it leaves the mixer across the corner, and a slope that began at once cut into it.
- **Arm two is let down on to the slab, not beside it** (`TWO_ARM.lift`). Its end lies a little above the slab, and one drops off it. Whoever changes the angle has to look at where it ends.
- **What keeps cats on the runway** is all in `barrier` (`needle_back_set.ts`): the paws throw them from the side. The red carpet there is a slope and not a wall. While it was a wall, they ran along it below the runway until it ended, two or three in every race. The bend before it is closed below as well, and the barrier of the front on its outer side has an invisible half above it.
- **`railing`** goes on round the corner of the mixer and is made of glass along the open pit. Without it one could run straight on over the slab and come down beside the way out of the lap, ten seconds early.
- **The tunnel starts inside the teeth.** Its walls must not reach out on to the record, or whoever comes along the side of the face stands behind them.
- **The belt pushes** (`surf.push`, 9 units a second) in seven flat pieces, each in its own direction. Every other piece lies a hair higher, otherwise they flicker.
- **One boost pad on the headphones, one on the way round the outside.** With four on the headphones that way won almost five seconds at 50 cc.
- **Way out of the throat:** the hole in the desk is cut along the same curve as the road (`gullet`, `SKY`). Change `GULLET` and the hole, the wheels, the lamps and the sign (`HOLE_AT`) follow, but `WOOFERS` does not.
- **The low brush on deck one** stands still and is nothing but a place where the big paw can put somebody down: everything else for 230 units turns or swings.
- **Forced to take `bridge` before the last lap, a robot runs into the bar.** That is the bar doing its work. `tools/sim.ts` tries it on the last lap only.
