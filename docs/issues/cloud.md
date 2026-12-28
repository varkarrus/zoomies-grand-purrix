# Cloud Nine Lives: odd on purpose, and delicate

## Odd on purpose

- **Clouds are `unlit`.** Their light is painted in `cloud_look.ts` (`CLOUD`, `STORM`, `FAR`, `SEA`) from the normal and `uSunDir`, in three soft steps. With the ordinary light every lump got a hard shadow and an outline of its own and looked like a pile of eggs. `cumulus` (cloud_puffs.ts) melts the normals of lumps that touch and throws away what is inside them. Cast shadows are therefore missing on clouds, but not on the lanes.
- **The two towers beside the castle are ears**, the wall between them is a forehead. She looks over it on the last lap only.
- **The red plane really leaves.** On the last lap nobody needs its wing (`tail` is `instead`), and it lay where the tail comes up.
- **The rope curtains** under the front edge of every wing and every drifting cloud are for whoever leaps too short: they can be climbed. Without them each of those leaps cost a fall now and then.
- **The nets** (`nets`, cloud_life.ts) are invisible kill planes, one below each part of the lap. The gap between the one at x < 156 and the one at x > 236 is the way down for parcels and those who follow them.
- **The cockpits of the circus** (`cockpit`, cloud_planes.ts) are humps behind the wing, higher than a real one would be. Under the upper wing, where they belong, nobody who ran across ever saw a pilot.
- **The forecourt of the bank is wider on the left**, and the rope there is long and slants: whoever leaves the air mail without steering comes down on that side. The board and the trail of kibble at the nose of the plane are there because one only sees sky from it.
- **INFLATION**, the draught in front of the bank, is stronger in the slow classes (`pace`): at 50 cc nobody would get over the gable.

## Delicate

- The strip on the vine (`worn`) needs eight pieces across and a lift of 0.12: with four and 0.05 green specks showed through it from afar. The pads on the vine lie a little higher still.
- Beside the last bend, on the outside, there is an apron of tiles with two slanting walls in the clouds behind it: whoever comes off the last drum too wide used to fall there, and one got stuck at the foot of the round tower.
- The corner of the courtyard at the last bend lies 0.4 lower, or it cuts through the edge of the road.
- Lumps of cloud above the root of her tail are sunk (cloud_castle.ts, `l.map`): one runs through there on the last lap.
- `topOf` and `wound` (cloud.ts): a pipe carries its "up" along, and in a spiral that one turns. Whoever changes `COIL` has to look at the vine from outside: route, pads, kibble and the pale strip all hang on `wound`.
- `clinging` lays the pull along a pole in pieces instead of in one box: the stalk is climbed through the middle of the coil.
- The leap from the nose of the air mail: its `air` nodes are the leap as it is really flown, WITHOUT a glide. If they are moved, bots drift onto `overdraft` and never see the bank.
- The drums: height, distance and `power` belong together (each has to be reached at 24 and at 41 a second). A drum is two nodes, so that a bot high above it does not believe it is behind it already. The first one is wider than its place needs (12.6): slow cats came down a hand short of it.
- The lightning pads wait just UNDER the road and rise. A pad that appears at the feet of a cat throws it over.
- The end of the rainbow lies aslant: `embank` puts grass against its edges; the hollow under it is full of cloud, with a kill plane at the bottom, because cats that had fallen off the bend ran in there and did not come out.
- The rows of clouds along the rainbow's bends are walls (`embank`), up to 4 units above the road: at 150 cc the brows throw a cat clear of the road, and it used to land under the bend.
- `HOME` is a little higher than the courtyard just before it and dips under the tiles behind the edge. A step of 0.9 there held up whoever came slowly (after a respawn), who then slid along it and off the side, again and again.
- `bank` of a road and the third angle of a pad have the SAME sign. The other way round one corner of the pad stands out like a doorstep.

## What holds the clouds up (after 1.3.0)

- Beside the bends of the rainbow stands an unseen wall inside the clouds (`embank` in `cloud_farm.ts`). It is one sheet along the edge of the road. It used to be a row of boxes, seven long and at a slight angle to each other: of the cats that leant on it, one in twenty (flat) to one in four (steep) slipped in at a seam and ran on inside the boxes with a cloud before its eyes.
- It has to stand at the very edge (0.1). At 0.5 fast ones slipped down between road and sheet on the Backside.
- Still there on the Backside: whoever comes up on the grass beside the rainbow (main 880) is outside of the sheet, runs along it to where the bank ends (main 907) and falls.
- The same goes for every row of `k.blocker` along a bend: a sweep with two points, once in each direction, has no inside.

## Where people fell (after 1.3.0, eight clumsy ones to a race)

- The pads on the vine lie at 0.14 and 0.5 of its length, a little aside, where cats really run. At 0.3 and 0.7 they were just before the place where the vine turns one upside down and just before the leaf: at 200 cc, pushed to 55 a second,
  one lets go there as soon as one steers. In the painted middle they cost careful cats 0.6 s at 50 cc, because those run past beside them.
- The vine stays slick. A sticky one holds better, but whoever jumps off it, or leaves it on something they ride, keeps their old "up" in the air (`clings`, cat.ts) and is flung away from it.
- The far edge of the top leaf is rolled up (`cloud_farm.ts`, front only): those who come up the rope flew straight across it.
- With both, 846 falls between main 580 and 960 became 365 (80 races at 200 cc). What is left is mostly the rope of the banner, an optional way, and people who run into the rope at the foot of the vine.
- The corner where the last bend meets the courtyard (`cloud_castle.ts`, after the apron) has an unseen slope inside its clouds. Robots at 200 cc that come off the last drum too low run along the side of the top step, fly off its end and used to
  slip in under the lowered tiles, or in between them and the road, for up to 7 seconds (9 of 120 races). The slope takes them up onto the tiles. A kill sheet lies inside the hollow tiles for whatever gets in some other way.
