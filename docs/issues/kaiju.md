# Fifty-Foot Kittens: what is odd on purpose, and what is delicate

## The measure

**One unit is eleven metres.** A cat is about fifteen metres tall and looks in at the fifth floor. A storey is 0.27, a person 0.16, a car 0.4 x 0.16 x 0.13, a lane 0.3, a bus 1.1, a tram 2.5 x 0.24 x 0.3, a street lamp 0.55, a tree 0.5, a tank 0.6 to 0.8, a helicopter 1.1. Whatever belongs to the town keeps to it, on both tracks. Only what the cats themselves use is as large as everywhere: item boxes, kibble, pads, gates, sisal, notices, the audience of cats.

- **The ground is painted** (`kaiju_ground.ts`), place by place, as the list below says (`kaiju_places.ts`). The road itself has only a body; what one sees are stretches of paint laid exactly on it (`pave` in `kaiju_road.ts`), and the tint of a stretch tells the paint which place it is. A place is either a list of strips along the road (`STRIPS`: lanes, tram tracks, rails, trees, stalls, parked cars) or has a plan of its own (`SPECIAL`), and what stands up in it is in `STANDS`. Cars, buses, trains, trees and people stand up without a triangle: the shader follows the line of sight down in four steps and asks which box or ball it meets first. Further away than a car is wide in pixels, a lane becomes a string of lights whose beads grow with the distance. Every pattern melts into its mean before it gets finer than a pixel; whoever adds one has to do the same.
- **These paints are long, and a graphics card takes time to compile them**, much more than twice as long for one that is twice as long. Hence eight of them, shared by all roads (`PAINTS`), a loop whose length the compiler cannot know, and in that loop a single call for each kind of thing (`MEET`): the branches before it only say what is to stand where. When cars were drawn in eight branches, one paint took half a minute and the browser gave up on the page. Each should stay below about four seconds.
- Traffic comes towards one on the left (headlights) and runs along on the right (tail lights). A quarter of the lanes are jams. Before a hole there is one long jam on the right and nothing on the left, for nobody comes out of a hole; behind it, the other way round. Cars hop where a cat has just come down (`uSteps`) and tremble where one runs past (`uPaws`).
- The orange and white edge is no traffic: it is what one steers by, and it stays the brightest thing on the ground.
- **The fronts are one paint too** (`kaiju_front.ts`): what kind of house it is comes from its colour, who is at home from its number. Three sizes of things on every wall: panes, then balconies, stairwells and floors that are lit together, then sections and cornices. A wall longer than about three units needs `slices` (`kaiju_city.ts`) in front of it, otherwise it looks like a crate.
- `block0` to `block7`: what one runs against is an unseen front row and back row (`ghost`) as simple as before the measure, so that no paw gets stuck; what one sees are terraces of narrow houses round a yard.
- One knockable is a whole block of houses (`houses` in `kaiju_quarter.ts`, `toys` in `kaiju_life.ts`). Radius and height are those of the old houses: the count of knockables, the kibble and the times depend on them.
- **Concrete, lawn and roofs keep to the measure too** (`CONCRETE` and `PITCH` in `kaiju_look.ts`, paint 'roof'): quay walls, the dry dock, the flanks of the stands and the underside of the line have piers, storeys, galleries with lit windows and ladders; round King Adorah there is a mown pitch with a touchline, boards and photographers; the three roofs one runs over have pools, solar panels and washing on them. A bare surface makes a cat two metres tall at once. 'under' takes its place from the world, 'flank' (sides of roads) from the length of the road.
- What flies at the height of a cat's ears and what swims in the bay is in `kaiju_air.ts`. After "Cut!" it stops where it is, like the traffic: all of it was hung up or glued on.
- The camera is a little lower and wider all over the track (zone 'camera' in `kaiju.ts` and `kaiju_back.ts`, height 0.8, view 1.05). At 0.7 the backs of the others hide the boxes, at 1 one looks at the town from a helicopter.
- The haze has two parts: with the distance, and a second one that lies over the lower half of the town (`heightFade`). `CANVAS`, `LAGOON` and the back's `CLOTH` take out both.

## The town: which place is where

The rule: take the cats out of the picture. Where does this street lead, who lives here, where do these cars come from, would anybody have built it so? Between two places there is always something that ends the one and begins the other: a cross street that takes the traffic away to both sides, a gate, a barrier, steps. Nothing blends. (Distances along the main road.)

| main | place | recognised by | its own detail |
|---|---|---|---|
| 1378 to 51 | Grand Avenue, start and finish | six lanes, trams, two rows of trees | paw prints of last night with the cars going round them |
| 51 to 63 | Paw Circus | roundabout with a fountain | three tanks have been told to wait on the lawn; people bathe |
| 65 to 83 | Old Town | blocks of red roofs, streets, parks, a town hall | every block without a house is something: park, playground, car park, school yard, football, building site, allotments |
| 87 to 117 | market square before the fish market | rows of striped awnings, the dealers' vans on both sides | the crowd parts where a paw comes down |
| 122 to 149 | Harbour Street | avenue again | |
| 153 to 180 | north quay | containers, turning loop, barriers | a no-through-road for ships |
| 198 to 213 | south quay | the same, the other way round | |
| 218 to 267 | Downtown Avenue | | |
| 270 to 284 | Newtown | offices and high-rises on their blocks | |
| 288 to 315 | the marina | promenade in blue waves, beach huts, sand and parasols on the left | |
| 318 to 329 | Lighthouse Row | | |
| 333 to 381 | Park Avenue | lawns, red cycle paths, the lanes go down into a tunnel | what the gardeners have made of last night: flower beds in the shape of paws |
| 384 to 395 | Stadium Side | | |
| 399 to 432 | Stadium Road | ends at a cross street; its lanes go under the lawn | |
| 437 to 492 | forecourt of the stadium | car park, coaches, one broad path full of people | everybody has come by car |
| 494 to 498 | ticket booths | queues | |
| 500 to 512 | running track | red with white lanes, green field | runners, who did not expect this |
| 513 to 527 | snack bars | awnings, stalls | |
| 528 to 561, 573 to 603, 614 to 630 | the stands | seats in blocks of colour with letters out of white seats: MEOW, ZOOM, 8:0; stairs, dark entrances | they do the wave when somebody comes, and leave their seats where a paw comes down |
| 563 to 573 | press gangway | news vans, cables, white parked vans | |
| 605 to 614 | upper snack bars | | |
| 632 to 642 | roof terrace | parasols, planters | |
| 644 to 668 | elevated line, the halt at the stadium | platforms with yellow lines | |
| 668 to 743 | elevated line, with a roundabout | trams between lanes | the jam begins long before one sees why |
| 744 to 764 | the hole | barriers, police cars with blue lights, a crowd at a decent distance | |
| 764 to 791 | the line goes on, as far as a roundabout where every car turns back | | nobody comes out of the hole |
| 792 to 810 | car park of the terminus | coaches, one broad path | from here on there are only trains |
| 810 to 863 | terminus before Broadcasting House | eight tracks, platforms, red carpet, buffers | |
| 882 to 906 | the roof | helipads, solar panels, gardens, pools, washing | |
| 906 to 1052 | promenade up the mast | planks, planters, benches, a cog railway in the middle | |
| 1052 to 1080 | the deck on top | telescopes along the edge | an arrow for those who have not understood |
| 1164 to 1337 | bridge | broken edge, jam, a roundabout, toll booths, then Bridge Avenue and Allotment Hill (1302 to 1313, and again 1367 to 1376) | |

Beside the road (`TOWN` in `kaiju_look.ts`) the land has streets every 24.8 by 18.4, a canal, a ring road at 64 round the stadium with the rest of its car park inside, a railway yard, container yards by the quays, and quarters of terraces, parks and playing fields.

## Odd on purpose

- Meowthra and the aeroplane hang on threads from the first lap on. The sky has faint seams if one looks for them, and after "Cut!" the dome is gone and only the painted wall is left. That is the joke; do not hide it.
- The scratching post can be climbed on three of its eight sides only (`sisal` at 98, 143 and 188 degrees). The others are steel and slick: when all of them were sisal, bots ran round it for ever.
- The pier west of the start (z 180, x -122 to -206) ends at a wall for two laps. On the last lap it is the way out of the studio.
- The two towers over the boulevard lean on each other from the first seconds on and stay like that. They are high enough for every cat and are not solid where one runs.
- `drydock` is longer than the road above it and still about as quick (between 1.2 s faster and 0.6 s slower, depending on the class), because the slope out of the dock has two boost pads.
- Whole neighbourhoods lie across the way (`rows` in `kaiju_places.ts`, set down by `settle` in `kaiju_quarter.ts`). The avenue ends before them in a cross street, and under them is a net of small streets, one block for every house: whoever moves a row moves the streets with it, as both are read from the same letters. The houses are knockables, weigh nothing, slow nobody down and give a piece of kibble each, as all of them do in the game. The leaders get most of them; a few stragglers' houses stand a little further on.
- Five towers with a face and a notice ("DO NOT LEAN") stand at the kerb. Whoever brushes past or jumps against one sends it over backwards onto its neighbours' roofs, where it stays (`nervous`).

## Delicate

- **`nervous` before `rows`**: the towers take their place in `Ground` first, the rows of houses leave room. It throws when there is no room.
- **The corner behind the gate** (x -207 to -186, z 160 to 171): the crew cut it, so there is firm ground, a slick rail and no kerb. Before, one in ten fell into the bay there at 200 cc.
- **'pier paint'** is a second skin on the pier from 9.5 s into the last lap, without a body: otherwise the red edge of the bend lies across the way home like a barrier.
- **Meowthra is high in the west and low in the east** (`flying`). When she was not, her wing filled the screen of whoever glided to the bridge.
- One boost pad on the fallen tower, not two: with two, `timber` was 3.3 s faster than the road at 100 cc.
- **Invisible rails** (`edge` in `kaiju_road.ts`) run along the inner edge of the terraces, the end of their outer edge, the left side of the elevated line as far as the hole and both sides of its last piece before Broadcasting House (x below -90). Without the first, whoever slipped off the terraces ran on under the line, out of the stadium and into the bay below the hole (main 740).
- **The far side of the hole** in the line lies a unit lower than the near one (`HOLE.sunk`), so that a late leap still lands.
- **Two skies, one shader.** `EVENING` in `kaiju_look.ts` paints the dome and the canvas wall. `CANVAS` takes the fog out again before it paints, so that the wall cannot be told from the sky. Whoever changes the fog has to look at the wall from the runway (main 1095) and from the harbour (main 180). The sea and what the canvas shows below its horizon are the same function (`SEA_PAINT`), so that the waves run on over the edge.
- **The closing of the bridge.** From the leader's "Cut!" the gangway needs 2.8 s, the stop on the bridge 2.6 s, and only after `CLOSED` = 8.5 s does the route `sky` replace the main road. With one second instead, one or two cats a race were caught on the bridge and fetched by the paw.
- **The junction at the pier.** The bend from the bridge to the boulevard and the pier lie over each other between x -154 and -116. Both roads are laid without kerbs there; `kerb` in `kaiju_road.ts` puts them where they belong, and the piece that would lie across the pier is the mover 'pier kerb', which sinks on the last lap. A road that ends in a bend needs a straight last piece (4 units), otherwise there is a wedge-shaped gap to the next one.
- **`post`** leaves the main road at the foot of the front ('front'), not on the roof: at 150 cc nobody gets round to the post from the middle of the plaza, and those who missed it circled it until the paw came. For the same reason the road on the roof has no kerb on the side of the post.
- `crew` has to be declared before `sky` in `altRoutes`: bots ask in that order, and `sky` ends the questions.
- **`timber-floor`** is an invisible floor over the fallen houses, 2.5 s after the trigger `dominoes`. The houses themselves have cracks between them in which paws get caught. It also has to be there at `t <= 0`, while the road is surveyed.
- **The terraces** are banked. Where they are still low, they are raised by as much as their inner edge goes down (`lean` in `kaiju_plan.ts`), otherwise the land shows through the road at main 470.
- The two tall blocks at x 77, z 13 to 45 close a leap from main 252 onto the fallen tower (0.8 s). The block at (-126, 156) stands in the corner between the bridge and the boulevard.
- `tools/skips.ts` takes its reference times from the last lap, on which the main road ends at the bridge; its times between main 1206 and 1360 are therefore guesses. If it reports a cut of about a second there at 50 cc, it is not one.
- The boxes on the three roofs and on the fallen tower belong to movers without a body ('roof boxes', 'tower boxes'); otherwise they would hang in the air when their house is not there.
- `tools/ways.ts` and photographs of the first seconds show the towers standing. To see them down, set `fired: { dominoes: 1, kiss: 0 }` in the context of the movers.
- Meowthra flies head first (`flying` in `kaiju_beasts.ts`: she looks where the circle goes, `a`, and turns to the door only when she stops). On the Backside she and the aeroplane fly tail first on purpose: the film runs backwards.
- The landing places at the post and at the cable (`kaiju_ways.ts`) have `uvRot: 180`, or their chevrons point at the cat: the top of a box has its V toward -z.
