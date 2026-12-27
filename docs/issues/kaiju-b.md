# Behind the Scenes: what is odd on purpose, and what is delicate

**The measure**
- One unit is eleven metres, as in front: see `kaiju.md`. The ground (`kaiju_ground.ts`, `kaiju_places.ts`), the fronts (`kaiju_front.ts`), the houses and what flies about (`kaiju_air.ts`) are the same; at night the windows, headlights and lamps do the work. In the look 'morning' the lights are off and the traffic stands, because it is glued on.
- The crew, their ladders, lamps and tables are not at that measure, and must not be: they are what tells one that the town is a set.
- Haze: `CLOTH` in `kaiju_back_look.ts` takes out the distance and the lower haze (`heightFade`), as the canvas in front does.

**The town: which place is where** (the rule and the paints: see `kaiju.md`; distances along the main road)
- 1249 to 1288 avenue to the finish. 1 to 10 the first neighbourhood, right behind the line; 15 to 52 avenue.
- 54 to 114 the way up to the bridge, 114 to 121 toll booths, 123 to 222 the bridge with a roundabout in the middle and a jam on the right, 223 to 228 its broken edge.
- 318 to 348 the deck of the mast, 348 to 400 the promenade down from it, with the cog railway.
- 440 to 480 terminus behind Broadcasting House (buffers behind one), 480 to 495 its car park, 495 to 525 a roundabout and the line, 525 to 547 the hole, 547 to 622 the line goes on, 622 to 643 the halt at the stadium.
- 645 to 654 roof terrace, then down through the stands: O, PURR, MEOW, 8:0 (655 to 777) with two rows of snack bars and the press gangway; 778 to 790 running track, 792 to 796 ticket booths, 798 to 852 car park.
- 853 to 867 Stadium Road, 871 to 877 Stadium Side, 882 to 915 Park Avenue, 919 to 933 a neighbourhood, 936 to 952 marina, 957 to 963 Lighthouse Row, 967 to 1002 marina, 1006 to 1072 Downtown Avenue, 1077 to 1090 quay.
- 1108 to 1138 quay, 1141 to 1162 market square, 1167 to 1173 fishermen's houses, 1177 to 1200 avenue, 1204 to 1218 Old Town, 1222 to 1230 Paw Circus, 1234 to 1245 Newtown.
- In the studio: 0 to 80 of the pier planks, behind it the workshop floor, where three rows of houses are waiting to be put up. The piece of bridge that hangs from the ceiling is cut off at both ends and closed.

**Odd on purpose**
- The film runs in reverse. `rewind()` in `kaiju_back_ways.ts` turns a clock round and hands it to the front's `hinged`, `dust` and `kiss`: what fell there gets up here, and lies about until then. Five stunt houses in crash helmets stand up when the leader comes (three on the first lap, two on the second), the kissing towers let go of each other, the tall house and the three roofs wait for the last lap.
- Mecha-Fido's ball comes out of the bay and goes back into his mouth (`way` -1 in `fido`), planes and Meowthra fly the other way round, and the reels over the finish turn backwards until the last lap.
- The cloth stops at 90 units and has two holes in it. Over its edge one sees the hall. That is the point of the place.
- The spare moon has the same face as the big one. It covers the gap that opens on the last lap, the frame of bulbs and WAY HOME are there from the start.
- The crew are of ordinary size, that is to say giants (`crew` in `kaiju_back_set.ts`).
- The stadium pitch throws one back (surf 'kill'): it is paint, and a sign says so.

**Delicate**
- `stuntHouses` before `rows`, as with `nervous` in front: it throws when there is no room.
- The house 'timber' has a sheet of plywood to run up by (`flat`) and lies under an unseen floor (`timber-floor`). Both go when he gets up.
- The two blue mattresses beside the line (`mattress` in `kaiju_back_road.ts`) are for landings: the long glide off the lip swings, and before they were there one in three cats a lap ended in the bay. The first one runs on to the hole, so that the net at its slanting edge is met late; it ends 0.3 from the wall of the third roof. It stands on legs: ropes stood in the picture of everybody who came down.
- The three roofs are wider to the north than in front. One comes down on the first of them from the glide, heading for the line, and swings back over it.
- The doormat hangs down to 12 for those who leap too short at 50 cc.
- Nets of 13 between the bridge and the planks, and of 8 beside the hanging piece: without them one glides from the bridge to the roof, or from the piece straight to the line (`skips.ts`). The hole in the sky is as wide as it is for the same reason.
- The camera's cable keeps 18 from the middle of the stadium: King Adorah's heads turn, and they reach 15 plus a face.
- The lamps have `look: ''`: by day they bleached the road until one no longer saw its lines.
- The unseen rail beside the stadium is 16 high from x 87 on: without it one leaps over the net from main 630 to main 810 and wins a second. Cats on the camera's cable are not stopped by it, rails ignore walls.
- The wet floor behind the cloth (`wetPaint`) is 'kill' as well: whoever missed the table ran on below the green cloth and off the edge of the studio.
- `gap` has one boost pad on its ramp, not two or three: with those it was 3 s faster than the road.
- `drydock` is only open before the last lap: the ramp to the gap comes down over it.
- `skips.ts` names one open door, from the line down to the tall house. It costs a paw.
- Front parts with new options for this track: `kiss`, `station`, `airTraffic`, `watch`, `adorah`, `meowthra`, `fido`, `studio` (with `back`, the tea urn stands aside), `roofTop`, `fair`, `clouds` (`off`). Left out, they build what they always built.
