# Silver Lining: what is odd on purpose, and what is delicate

The files: `src/track/defs/cloud_back.ts` and `cloud_back_plan` (all numbers), `_look`, `_road`, `_giant`, `_life`. Everything else comes from the front's functions (`cloud_*.ts`), and what is written in `cloud.md` about clouds, the vine, the nets and the rope curtains holds here too.

## Odd on purpose

- **The updrafts always lift, and only the push comes in breaths** (`GUST`). Whoever leaps while she breathes out is carried across faster; whoever leaps while she breathes in still arrives. Her head, the bubble at her nose and the streaks show which it is.
- **The great snore lets one hang in the air for eight seconds.** It is the only place in the game where nothing can go wrong for so long. That is the present of the last lap.
- **The courtyard says 27** where the front says 09. It is the same runway from its other end.
- **TIP, TOE and SHH** lie on the treads and not on the risers: whoever goes down never sees a riser.
- **NO DRUMS AFTER NINE.** The three drums of the front are missing. The cloud of the last one still lies there.
- **The cow of the front has been sold twice.** On the last lap she comes by in the snore, with the sign round her neck.
- **BOW CLOSED** is honest: the fog has walls. It comes when the great snore begins, not before.
- **Nothing lies on her tail**, no box and no kibble. When she takes it with her they would hang in the air.

## Delicate

- **Whoever leaps without spreading out is caught, in every class.** After the first leap: the ropes under the lost luggage (23 long), the cloud, its end in the second draught. After the second: the small aeroplane (`STONE`) for the slow ones, the long ropes under the balcony (25 more below the 15) for everybody else. Shorter ropes let nine leaps out of sixteen go under the castle. The way `lost` is there because without it the big paw fetched whoever had been running down there for two seconds.
- **The net under the castle reaches from x 0 to the farm**, or whoever comes in below the upper one falls for four seconds.
- **Everything the front lends has an optional parameter** (`night`, `back`, also of `flock`, `homeward`, `bare`, `shut`, `down`, `paths`, the weather in `mats`). Left out, it builds the front as it always was. After a change there: `node tools/sim.ts cloud` has to give the same triangles, the same lap and the same times as before.
- **`dir` of a wind zone must stay below about 130.** A zone takes away at most 120 units a second of what is faster than its `power`. With 210 everybody went up for ever. Where cats that do not glide shall rise as well (`firm`), a second zone lies in the same place.
- **The nodes with `jump: 'glide'` in the middle of the air** (`on`, `cloud_back.ts`) are what robots look for when they are far from any landing: they search 200 units ahead and let go of the glide if there is nothing. Each has to lie on a stretch that still rises, a little above the line. Where the air is level they let go there.
- **The draughts bend to the left in pieces of 30 units.** The boxes overlap by 9, or there is a hole on the outside of every corner.
- **The tail stays above the end of thunder alley** (`TAIL`, y 101 at the tip), high enough for whoever runs below it, and points along the red wing. With its tip beside the alley nobody could make the turn on to the wing at 200 cc.
- **The two bends of the tail are its price.** Straight, it won three and a half seconds.
- **`rim`** (`cloud_back_road.ts`) and the longer rows of cloud along the moonbow (`embank` with `up`) are walls. The alley goes downhill here and pushes four times, and cats come to the moonbow with all the speed of the vine: without them they left the road on the outside, or cut the corner and ended under the bow.
- **`slumber`** is there because `snore` leaves the main road before the foot of the tendril. Without it robots came off the slide behind the turning, and ran back.
- **`STORMY`** (`cloud_back_plan.ts`) is the alley along THIS lap. Change the lap and it has to be read again from `tools/look.mjs`.
- **The silk at the landing field** has a hem (`cloud_back_road.ts`). The rim of `k.bouncePad` is 0.7 above the grass there, and at 200 cc one cat in three stumbled over it instead of being thrown.
