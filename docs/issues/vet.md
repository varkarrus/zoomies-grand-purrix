# Silent Pill: odd on purpose, and what is delicate

Nothing in `src/` outside the track's own files was changed. All measures and lanes are in `vet_plan.ts`; the look and its three costumes in `vet_look.ts`.

## Odd on purpose

- **The siren.** From the corridor to the treatment table (`SIREN` in `vet_plan.ts`) and below stairs the practice wears its other self, on every lap. The wallpaper peels because the walls read `uWear.x`; no geometry
  changes. On the last lap it stays that way until the ramp out of the cellar, and then the fog is back, because by then somebody has scratched his ear (beside the line, `relief`).
- **The lift** never moves. It is full of kibble. The heap is the ramp up to the drip rail.
- **Cone Head** walks across the corridor once in twelve seconds and misses the door by a cone's width (`BEAT`, `beat`). His phase is set so that the pack sees it on the first lap. On the last lap he is not there: he is below, and larger.
- **The clock** in the waiting room stands at 4:44, the number display never gets past 4, and nobody is ever called.
- **"THERE WAS A DOOR HERE"**: there was not.
- **The coat stand** in the fog (`lurker`) looks like Cone Head. On lap two it stands nearer, on the last lap it is gone, and the board beside it has always been right.
- **"8 CATS in the duct"**: the ninth hangs from the ceiling.
- **The toy mouse** on the corridor's shelf trembles when Cone Head is near. The siren over the corridor door is only a drill (for teeth).
- **The giant** below walks along beside the bridge with the first visitor of the last lap, and goes back again some seconds later. He is only looking.
- During the flyover (`t < -3.79`) the fog is only 40 % there, otherwise the first two shots would show nothing but it.

## Delicate

- **The other door** opens for the last lap (`opened`), and the way behind it is `instead` of the main road between `bend` and `slope`. Move the platform behind the door, the fan or the hole in the ward's floor and the
  flight has to be measured again: `UPWARDS` runs through the hole with about four units to spare. `SHAFT` is the floorless room between them; its walls belong to the ward and to the void at once.
- **The duct** begins inside the treatment room, on top of the last shelf. If its walls begin further east, cats squeeze out onto the corridor's ceiling.
- **The chute** is a pipe one runs round in; its gravity ends at x = 140, twenty units before the mouth (`box` in `chute`). With more, fast cats came out of the mouth near its top and flew into the wall of letters.
- **The chute's lanes** are 8 wide in the middle, wider than they look: whoever ran along its ceiling counted as lost and was fetched. The corner of the cellar behind it is cut off for the same reason.
- **The inside of the bend round the washing machines** goes out as far as the front of the last machine. With a pillar there, whoever hugged the bend was caught in the corner behind it.
- **The beds and the two slick cushions** beside the chute's mouth follow the flight out of the duct. The way over the beds ends at `slope`, before the chute. With the beds two units further from the cages, one cat in two hit them at 100 cc.
- **The curtain pole** begins 0.35 below the edge of the loft. A rail catches cats that are in the air within half a unit of it: raise it and at 50 and 100 cc everybody falls into the bath.
- **The pole over the bath, the ducks**: the first duck is solid, the second one throws (47, scaled). Their places follow the flight at 100 to 200 cc.
- Bath water on the wrong side is green and the walls are rust, not red. It was red once. It looked like something else.

## Wishes

- `tools/look.mjs`: a sheet of a side road wears the look of that road's own distance (`s` = 0 there), not of the lap's; `wear:other` before the sheet helps.
- A `k.board` whose `words` returns `undefined` stops the picture; the clock is negative before the start, so `lines[Math.floor(t / n) % lines.length]` does that. `inTurn` in `vet_parts.ts` is the safe way.

# Second Opinion (vet-b)

Night shift. The rooms are the front's, run the other way; `vet_back*.ts` adds what that needs. The front's builders take options for it (`south`, `hole`, `bye`, `swap`, `back`, `trap`, ...); left out, they change nothing.

- **Cone Head** has lost his cone and can see everything. For two laps he looks for it in the corridor (`searcher`), on the second with a traffic cone on. The real one stands in the cellar, under LOST PROPERTY.
- **The last lap**: the cone is gone from the cellar. When the first cat comes along the corridor (`off he goes`) he runs in front of it, straight on, through the wall. That hole is the road home (`hole`, instead of the front door), and it is morning from the corridor on (`DAYBREAK`).
- **The chute** is the front's pipe with its upper end three units higher (`SHAFT_UP`), or it could not be left at the top. A pipe that bends turns about itself: `floorOf` says where its floor is. In the cellar the floor bends up into it (`funnel`); without that, cats ran against its rim.

## Delicate

- **`SETTLED`** (19 s): from then on the plaster can be run through, and bots plan with the hole. No leader is there before that at 200 cc.
- **The crank bed** throws through the skylight along `TOSS`; that skylight, the duct beside it and `ROOF_A` belong together.
- **The flex** starts low and above the main road: whoever leaps falls onto it from above at any speed, and whoever misses it lands on the shelf and not in the bath.
- **The glass between shelves and bath** keeps cats from gliding straight to the table, which saved 0.8 s.
- **The gap between the roofs**: whoever falls short lands on top of the duct and climbs the sisal under MIND THE GAP. Without it they crept along under the overhang and fell seventy units.
- **The board NIGHT ENTRANCE** has a blocker below and above it, and so has the southern edge of that roof: whoever jumps too far drops into the skylight.
- **The belts** in the waiting room (`BELTS`) come up together with the red carpet. Without them people took the white road on the last lap and stood in front of the shutter.
- **He runs at 54** (`DASH`), so that he reaches the wall before a leader at 200 cc does. The trigger in the corridor and his start belong together.
