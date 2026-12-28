# Once Upon a Tail: what is odd on purpose, and what is delicate

**Odd on purpose**
- The houses in Boot Street, the pages and the ogre fold up only when the tale gets there: 78 units ahead of the leader. A lone picture without a chaser (map, `look.mjs`) shows everything of that lap as told: always the lion, never the ogre. To see the ogre, film a race: `tools/film.mjs` from s 975, lap 1, 2 or 3.
- The river is ankle deep on the first two laps although everybody shouts. On the last lap it is real: water at y -3.1, the raft 6.4 higher.
- The train has no engine. It is long enough that nobody gets to see that, and the sign at the station says so.
- "NOT A SHORT CUT" stands in front of a short cut, worth 1.3 to 2.9 s for a good driver.
- Nobody has a gun. The Cat with No Name Tag cracks his tail, the ogre has two spray bottles.

- The clothes over the river, the letters on the mountain, the ogre's washing and the prints in the sand are all in west_story.ts. The lion's prints get smaller until they are a mouse's, and end at a hole.

**Delicate**
- The ogre and the lion stand on a soap box outside the bend of the roof (`PODIUM`, west_ranch.ts), straight ahead of whoever comes up the hay. In the middle of the ring nobody ever saw them. The lion's arms reach over the road: they have to stay arched, or they hide it.
- `dune` (west_ways.ts) has weight 0 and is chosen by nobody. Without it, cats that landed short of the lane ran on below the route through the air and were fetched as lost after two seconds.
- The road out of the canyon lies below the fields until z 40. `cutting` in west_land.ts lowers the sand there; without it the sand lay across the road and slowed everybody.
- `flood` (west_ways.ts) is the main road of the last lap from the deck to the bank. Whoever moves `RIVER`, the raft or `LIFT` has to look at it: before it existed, cats on a ride were set down on the bed, ran under the gangway and got wet.
- The corner between the deck and the boards beside the rails is closed on both sides (`kingsize` and the fence after it in west_canyon.ts). Below the deck there is no way out. The mattress throws cats back up; its power (39) fits a deck at 9.6.
- The mouse hole is a closed pipe from its first step on, and its mouth has to be higher than the door in front of it: whoever hopped in above it ran on over its lid. With an open chute, cats at 200 cc flew across the barn and hit its back wall. The opening in the rock (`MOUSEHOLE`, west_land.ts) has to stay inside the pipe's half-width of 5.6, or there is a crack beside it.
- The paws come down at radius 39.4, 30.4 and 39.4 of a road whose middle is 35: the line of a good driver passes between them. Closer to the middle they hit every second cat.
- The lane through the corn ends on a ramp 1.4 above the field. Its inner fence (`hedge`, west_fields.ts) has to follow the lane's edge at 4.9 from the middle: with more room, cats cut the bend, came out below the ramp and were stuck until they were rescued. One seed of `sim.ts` did not show it; try several after any change to `CORN`.
- `SHOULDER` (west_land.ts) and the verge at its foot close a slit right of the ledge road that caught cats coming out of the corn too fast. Together with the fence behind the lane's end they also close a leap from the fields up to the ledge that saved 1.2 s.
- Nothing is strewn between x -140 and 310, z -130 and 240 except by hand (west_far.ts): random cacti once stood on the home straight.
- `wilds` (west_land.ts) lays a sheet that fetches over all open sand and over the tops of the rocks wherever no way runs within 10 units of its edge (9 from an edge above a road; 30 beside the rails, where those run back who fall off the wire or the train: with 10 they were fetched there and the wire was no fun for beginners). It knows the ways from `Trails`, so it has to come after all of them, and a new way over the sand needs nothing else. `ONWARD` is the part of the ogre's yard it leaves out: in front of the house and outside its bend one is down on the lane in 5 to 8 s, and being fetched there cost everybody 1.5 s. One used to be able to run about behind the ogre's house for half a minute.
- The mouse goes between the points of his path (`mouse`, west_ranch.ts). On the points themselves he moved nineteen times a second.
