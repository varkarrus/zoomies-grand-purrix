# ZOOMIES! Grand Purrix: design bible

A kart racer where nobody drives a kart. You *are* the kart, and you are a cat.

Accelerate, drift, boost, throw things at your friends, and also: leap, run along walls, kick off them,
scramble up onto the counter, trot along the top of a fence, glide spread-eagled off a roof, always land on
your feet, and knock every mug in the house onto the floor.

## Pillars

1. **It has to feel like a kart racer first.** Weighty drifts, chunky mini-turbos, readable corners, a pack of
   eight. If you only ever accelerate, steer and drift you still have a good time.
2. **Up is a direction.** Every track has at least two elevations and usually more. The world is a playground of
   ledges, walls, rails and gaps, and each one asks the same question: *safe, or fast?* Climbing costs speed; what
   is up there pays it back with interest. Skilled timing (the "Purrfect" vault) removes the cost entirely.
3. **Unmistakably cat.** Every mechanic, item, sound and joke comes from something cats really do. Butt-wiggles
   before the start. Cucumbers. Sitting in boxes. Three in the morning.
4. **Handmade.** The game looks like an inked, hand-painted comic that is having the time of its life.

Tone: warm, silly, deadpan. The cats take this extremely seriously. The narrator does not. Never mean, never gross.

## Look

**Ink and gouache.** Flat saturated paint, two-tone cel shading, *coloured* shadows (never grey: shadows drift toward
blue, violet or teal), halftone dots or hatching inside the shadows, and wobbly hand-drawn ink outlines that are redrawn a
few times a second. Surfaces carry painted line detail (plank gaps, tile grout, brick edges). Colours are bold and
slightly unrealistic. Think Jet Set Radio's confidence with a picture book's warmth.

- Big readable shapes first, then two or three charming details. Exaggerate. Tilt things a little. Nothing is perfectly
  square in a cat's world, but the racing surface itself is always clean and readable.
- The racing line should be readable from colour alone: warm, light, inviting floor; darker, cooler surroundings.
- `scratch` surfaces (sisal rope, bark, carpet) always look scratchy-tan and always mean "run up/along here".
- Boost pads are glowing chevrons on a strip of catnip green. Bounce pads are round, striped and squashy.
- Every track owns a palette and a style profile, and later tracks bend the renderer itself: stop-motion cardboard,
  woodblock print, pastel impossible geometry, neon dream, deep space.

## Moves

Buttons: accelerate, brake, steer, **jump**, **drift**, item, zoomies, look back.

| Move | How | What you get |
|---|---|---|
| Run | hold accelerate | top speed; off-road is slow |
| Claw-drift | hold drift + steer, just before the corner | the cat slides on for half a second, then the claws bite: tight cornering; sparks charge through 3 tiers (blue, orange, pink) and release as a mini-turbo |
| Leap | jump | tap for a hop, hold for full height |
| Glide | keep holding jump while falling | spread-eagle parachute: long, floaty, a touch slower |
| Trick | press jump in mid-air | a flip of half a second with hardly any steering; land it for a boost, land *during* it and you stumble. Only a real flight pays: off a ramp, trampoline or wall, over a gap or from a height. On flat road it earns nothing |
| Super leap | jump off a ramp | higher leap plus a free trick |
| Wall-run | touch a wall at a shallow angle while airborne | keeps full speed, charges like a drift |
| Wall-jump | jump while wall-running | kicks away from the wall, with the charge you built as a boost |
| Climb | hit a wall head-on while airborne (or jump right in front of it) | speed turns into height |
| Wall-kick | jump while climbing | kick off backwards: zig-zag up between two walls |
| Ledge scramble | reach a ledge | haul yourself up: safe, but costs speed |
| **Purrfect vault** | press jump right as the paws touch the ledge | sail over it with no speed loss and a small boost |
| Rail | land on a fence top, wire, rope, branch, banister | auto-balance, faster than running |
| Slipstream | run right behind someone | builds into a boost |
| **THE ZOOMIES** | fill the meter with stylish moves, press zoomies | ~5 s of pupils-dilated mania: faster, no off-road penalty, endless wall-runs |

The Zoomies meter fills from drifts, wall-runs, rails, tricks, vaults and knocking things over. It is the reward for playing like a cat.

**Knocking things over.** Mugs, vases, books, plants, bottles, ornaments. They can be knocked off everything, they clatter, each
gives +1 kibble and a sliver of Zoomies. The results screen counts them. Cats have priorities.

**Kibble** is the coin equivalent: up to 20, each raising top speed slightly (0.3 %); a hit costs 5, a fall 3. Every piece also gives a tiny push for a second, and a full cat goes on eating for that alone.

## Items

| Item | Effect |
|---|---|
| Kibble | +3 kibble and a small boost |
| Catnip / Triple catnip | speed burst(s) |
| Hairball | bounces along the ground in a straight line; can be dropped behind (hhhork) |
| Yarn ball | rolls along the route after the cat ahead and tangles it up |
| Cucumber | leave it on the ground; a cat that gets close leaps two metres straight up in horror |
| Cardboard box | wear it: legs stick out of the bottom; blocks one hit |
| Feather wand | one enormous leap: opens feather-only shortcuts |
| Hiss | shock wave: shoves neighbours away, destroys projectiles |
| Golden tuna | the sound of a can opening; invincible and fast |
| Cone of Shame | every cat ahead of you wears The Cone for a while: slower and half-blind |
| The Red Dot | a laser dot races to the leader; everybody near it *has* to pounce on it |
| Roomba | ride the robot vacuum: autopilot at outrageous speed, bumping everyone aside |

## The racers

Twenty cats, stats totalling 15 each. Twelve from the start, eight to unlock. The roster lives in `src/cats/roster.ts`; the menus show it as `LINEUP` (`src/core/save.ts`): those who are there first, then the others, in the order of the unlocks.
Seven of the eight come in a box that one press opens (Ceviche: gold as Sashimi; Captain Patches: a dozen golden sardines; Saffron: ten Purrfect vaults; Lucky, Boxcar, Schrödinger, Nebula). The eighth, Meowna, comes in a box as well, and there is a hand on her head: MASH TO UN-UNLOCK. Nobody can win that, and she thinks it is petting. She may be put back as often as one likes, and the scrapbook keeps the score: 0 of 7.
Silhouette matters most: the player looks at a cat's *behind* all day, so tails, ears, haunches, gait and coat must differ at a glance.

## Cups

### Saucer Cup: learn to be a cat
1. **Breakfast Dash.** A gigantic sunny kitchen (10 units per metre: the cats are mug-sized). Checkerboard floor, the table and its forest of
   chair legs, the famous island counter with a boost lane on top, a toaster that launches you, out of the window along the flower
   box and back in over the sink. The Human is present only as an enormous pair of slippers.
2. **Backyard Bolt.** Golden afternoon in a garden: mown lawn, fence-top rails right round the property, a trampoline up to the treehouse,
   the shed roof, a greenhouse, a paddling pool with a rubber duck, and a dog asleep in the middle of it all. For now.
3. **Washday Heights.** A Mediterranean hill town on laundry day. Terracotta roofs, zig-zag washing lines, sheets to run along, awnings to bounce off,
   straight through somebody's grandmother's living room, up the bell tower and one long glorious glide down to the piazza.
4. **Fishbone Harbour.** Pink misty dawn on the docks. Crates, nets, a swinging crane, the deck of a trawler, an ice-slick packing hall with conveyor
   belts, a rope-wrapped lighthouse. Everything smells incredible.

### Alley Cup: up is a direction
5. **Nine-Volt Alley.** Neon, rain, steam and noodles. Fire escapes, air conditioners, a chimney you climb by kicking between its walls,
   through a noodle bar's window and out through the kitchen, along the buzzing tubes of a giant neon fish.
6. **Quiet, Please!** A cathedral of a library. Bookshelf canyons to wall-run, rolling ladders, open books as ramps, banisters, a chandelier,
   the inside of the grandfather clock. The librarian would like you to stop.
7. **Mind the Cat.** Rush hour underground. Turnstiles, escalators, tiled tunnels, and trains: race through the carriages, along the roof, and leap from one moving
   train to the next.
8. **Scaffold Scramble.** An unfinished skyscraper at sunset. Spiral upward on girders, planks, pipes and lifts; cross on a swinging beam; then
   throw yourself off the top and glide all the way down.

### Nine Lives Cup: legends and lateness
9. **Shadowpaw Keep.** A moonlit castle as a living woodblock print. Three storeys of sliding screens, tatami, ceiling beams, revolving walls and
   trapdoors, taiko drums to bounce on, tiled roofs, a bamboo grove. Every room has three ways through. (Our love letter to Ninja Hideaway.)
10. **Tomb of Bastet.** Built by people who had the right idea about cats. Sand slides, sweeping blades, light beams, and golden sun-paths where gravity follows
    the floor up the walls and over the face of the goddess herself.
11. **Midnight Aquarium.** Closed for the night; the fish are not reassured. Glass tunnels, rippling light, jellyfish to bounce on, the wet rim of the big tank, the
    spine of a hanging whale skeleton.
12. **The Night Before Catmas.** A dark living room, a fire burning low, and the Tree. Around the presents, past the toy train, along the mantelpiece, then
    round and round and up through the branches to the star. On the final lap the Tree does what the Tree was always going to do.

### Catnip Cup: do not adjust your television
13. **Cardboard Kingdom.** A child's cardboard city, filmed in stop motion: marker-pen windows, tape roads, tube tunnels, string telephone wires, a dragon with a paper-fire breath.
14. **Purrspective.** Pastel impossible architecture. Gravity is a suggestion: walls become floors, stairs meet themselves, towers turn, and the pack is racing upside
    down on what used to be your ceiling.
15. **3:00 AM.** The kitchen from the very first race, as a cat sees it at three in the morning: exploded, floating, glowing, wrong. A hallway with no end, a fridge
    full of light, and the Red Dot, enormous, sweeping the dark.
16. **Yarnbow Road.** The end of everything. A knitted rainbow unspooling through a galaxy of spilled milk, past planets of yarn and constellations of cats that run
    alongside you. It un-braids into seven strands and knits itself back together. No railings. Obviously.

### Sunbeam Cup: follow the warm spot
17. **Second Breakfast.** A round green door in a hill, and behind it a pantry that goes on for miles: sausages to balance on, a dumb waiter, a chimney that throws you out
    onto a roof full of flowers, a cellar of barrels, and at the very bottom a heap of gold tins with somebody asleep on it.
    *Midnight Snack:* the same walk by candlelight, on tiptoe, until the whole house is up and after the same cheese.
18. **Backyard Burrow.** Every lap begins and ends in the garden of Backyard Bolt. In between: down the hole the dog has dug, through the ants' city, by cart through the
    catnip mine, and over the lava to a geyser that puts you back on the lawn. *Ant Misbehavin':* down the geyser, which is now a street with walls all the way round.
19. **Homeroom Stretch.** The bell goes at 8:30, it is 8:29, and everybody has toast in their mouth. A cartoon in cel paint, drawn twelve times a second, with cherry blossom, a level
    crossing, a cat with buttered toast on its back that cannot land, and a singer. *Last Bell:* school is out, all of it, at once, and she sings it in English.
20. **Cloud Nine Lives.** Rainbow, biplanes, drifting clouds, a beanstalk with vines to slide down, and a castle at the top of it all.
    *Silver Lining:* night. The giant is asleep on her wall, and the way up is her snoring.

### Red Dot Cup: you will not catch it
21. **Catlantis.** A day at the beach, a bubble wand as big as a house, and a leap through it: inside a bubble a cat stays dry, falls slowly and may visit the mercats.
    *Catlantis Rising:* the same beach at the end of the day, until the city gets tired of being visited and comes up.
22. **Once Upon a Tail.** Puss in Boots, told by the desert: every stretch of road is a scene, and the signs read it aloud. *The Tail End:* it begins with happily
    ever after and comes undone page by page, down to a small cat, a puddle, and boots that do not fit.
23. **Barley There.** A farming valley in the morning, under a fog that opens where cats run through it. Hay lift, market, hop fields, and home down the mill race.
    *Mist Opportunity:* evening, and more fog every lap, until all one sees is the next cow.
24. **Purrmafrost.** Best served cold: slopes of cream and raspberry, a forest of ice lollies, penguins, and a submarine stuck in the ice with its nose open. Below it a cavern, and in the
    ice the Nyanderthal. *Brain Freeze:* polar night, until the ice lets go and the submarine comes up with everybody on board.

### Spotlight Cup: everybody is looking. Good
25. **Cirque du Sommeil.** The matinee: a strongman's hammer, trampolines, high wires, a cannon, and a hall of mirrors where one kicks oneself round the corners.
    *The Show Must Go Wrong:* after midnight. Somebody has been sawn in half and is looking for the rest, and everybody is a suspect.
26. **Raining Cats.** Black, white, and one red neon sign. It rains harder every lap; by the third the street is a river and the way leads over whatever floats.
    *Case Closed:* it stops. The water goes, the colours come out of the storm drain, and nobody is used to it.
27. **Needle Drop.** A disc jockey's desk with a cat asleep on it: run on two records, up the equaliser, across launch pads that change the song while you do it.
    *The B-Side:* there is no hidden message, and it is about dinner.
28. **Fifty-Foot Kittens.** One unit is eleven metres here. A monster film with real traffic, real tanks and eight real monsters who have seen something move. Then somebody shouts "Cut!".
    *Behind the Scenes:* the film in reverse. Every lap more of the city stands up again.

### Moonbeam Cup: not a bedtime story
29. **Time Flies.** Three laps in one place: a valley full of dinosaurs and of cats in hiding, the town that stands there today, and the one that will, with robot cats on robot vacuums and humans on
    leads. A clock in a museum lets you out into each of them. *Long, Long Ago:* from the day after tomorrow back to the beginning, where something bright is coming down.
30. **Silent Pill.** The vet's, at 4:44. The waiting room is empty, the corridors turn round when you do, and nothing in here is as bad as the thermometer.
    *Second Opinion:* the night shift. The large gentleman from the corridor has lost his cone, and it is all he wants.
31. **Planet Mewton.** A small round planet with a moon, a crust, an inside, and a gravity that points at the middle of whatever is nearest.
    *Dark Side of the Mew:* gravity is out of order. It comes back a bit every lap, sorry about your landing.
32. **Bad Manors.** The gate, the graveyard, the hall, the organ, the kitchen, the crypt, and a coffin. The Lord of the house is a ghost and a vampire and a cat, and he is up.
    *Good Mourning:* seven in the morning, the party is over, and he has to be in bed before the sun gets in.

### The other side
Every track has a Backside: the same place at another hour, the other way round, with a road, climbs, short cuts, a last lap, a poster and a song of its own. It is never the front run in reverse:
what was a drop has to become a climb, a lift, a cannon or a leap. The sixteen old ones are Leftovers, Walkies, Tumble Dry and Low Tide; Unplugged, Late Returns, Return Ticket and
Going Up; Getaway Cat, Curse You Later, Feeding Time and Boxing Day; Reduce, Reuse, Reverse, Vanishing Point, 2:59 AM and Unravelled.

Plus **Kitten School**, a short friendly training course.

## Modes

Grand Prix (eight cups, each also on its Backsides, 50 / 100 / 150 cc, 200 cc to unlock), Quick Race, Time Trial with ghosts and medals, local split screen for 2-4, Kitten School.
Three laps, eight cats. Every track is playable from the start, one by one; cats, 200 cc, mirror mode and the grands prix over the Backsides (gold in the same cup, at that speed or a faster one) are what you unlock.

## Sound

- **Engine = purr.** Speed drives a purr's rate and depth under a galloping patter of paws. Different floors, different paws.
- Meows, chirps, trills, hisses and yowls are synthesised with formants; every cat has its own voice.
- Music: "cat burglar jazz" as a home key, a different genre on every track, everything built on one shared hook, the **Zoomies motif**
  (scale degrees, gallop rhythm short-short-long): `5 6 1' - | 5 6 3' - | 2' 1' 6 - | 5 - - -` (in minor: `5 b7 1' - | 5 b7 b3' - | 2' 1' b7 - | 5 - - -`).
  It hides in every tune, races in the final laps, and gets its full glory on Yarnbow Road.
- The final lap is faster and higher.

## Interface

Stickers on ink: thick dark outlines, slightly rotated labels, chubby rounded display type (Bagel Fat One) with Nunito for small text,
paw prints as bullets, big confident colour blocks per cup. Fast: every menu usable with keyboard, gamepad or mouse, no waiting for animations.
In a race the HUD stays at the edges; the middle of the screen belongs to the cat.
