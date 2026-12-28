# Catlantis: what is odd on purpose, and what is delicate

**Odd on purpose**
- The bubbles are not a track thing. `src/game/bubbles.ts` puts one round every cat that is inside a gravity zone called `bubble`; Catlantis has three of them (`water()` in `catlantis_sea.ts`), from the film
  in the wand to the top of the geyser. Any other track gets bubbles by giving a zone that name. The zones halve the weight, so every leap under water goes twice as far.
- The film in the wand cannot be touched. Whoever misses the ring falls into the sea on the beach side, which is ordinary water: the sign says so. The first job of While You Were Out is to do exactly that.
- Purrseidon sleeps through the first lap, sits up for the second and points at the fork in the last one. The mercats hang up their banner when the leader begins lap 2, while nobody is looking.
- During the flyover the sea is brighter than in the race: `style.wear` knows where a cat is, not where a camera is.
- On the last lap the fork begins to fall a second and a half after the leader has crossed the line and lies still five seconds later; its way (`fork`) opens a second after that (`settle`). The wave between the sand gates
  stands from the fourth second on, bends over the road and never comes down.

- The ways in the sand (raked, a row of small stones along both edges) are paint: `DRY` and `WET` in `catlantis_plan.ts`, drawn by the material of the sand itself (`trails()` in `catlantis_look.ts`). Nothing one could trip over, nothing
  that flickers. Whoever moves `KELP` or `CASTLES` moves them along; the clams with the pearls stand beside them by themselves.
- Nobody can bump into the big fishbone from below, nor into the kelp: ribs, teeth and the sides of the skull are air. What carries is its top: forty degrees to each side of the crown of the skull, and the strip
  along the back with its turned-up edges (`fishbone()` in `catlantis_parts.ts`; the way itself is `fishBack()`, both sides of the record run on it). Each vertebra is a key of a piano (`foot: 'keys'`).
- A bubble that touches the sea is pulled through its surface (a wind that blows down, `plaza()`): without it a gliding cat sinks so slowly that its camera looks at the water from above for a second and does not see the cat.

**Delicate**
- The fork's way leaves the bend early (`throne`), so that a cat is already looking along the handle when it runs onto it. From the end of the court it came on at an angle, and the bots fell beside it.
- The roof: the fountain throws gliders at 9 units a second from any depth to about 8 units under water, never out of it. The points of the way in the air (`roof` in `catlantis.ts`) lie to the left of the main road and as high as a glide at 100 cc:
  lower, and at 200 cc the race takes a glider for a diver; higher, and it does so at 50 cc.
- `P.EDGE`, `P.BOW`, `STREET` and `KELP` are laid out along one frame (EDGE). The two long glides (crow's nest, fork) come down at (206, -70) in it, beside the kelp: nothing tall may stand near the two lines in `forest()`.
- The two walls beside the hall (`temple()`) are not decoration: without the right-hand one a single leap from the top of the climb reaches the wreck or the lower town and saves about a second (`tools/skips.ts`).
  They are 12.6 high because a leap under water, with the claws at the end of it, reaches 10.7.
- The parasols are tuned for 50 cc and 200 cc at once. Moving one by three units makes one of the two miss.
- The way over the fish: the lip of the skull is as low as a leap from the bow gets at 50 cc. The crown (`crown()`) is a parabola on purpose, its slope changes by no more than half a weight can hold on the ground at 45 units a
  second: with a rounder forehead everybody took off on it and came down beside the back. The tail points at the geyser; one vertebra less and it throws people off the road.
- The climb up the mast is a flat board. A round mast throws off whoever does not hit the middle of it.
- The pier has no ropes for its first eighteen units, because the parasols arrive there from the side.
- The geyser has two cannons with the same flight. The second one covers the pocket of sand behind it, which has no way out for whoever leaps right over the first; it begins behind it, so that nobody flies sooner.
- The great jars of the old town have an unseen body that stands upright at its foot and is shut on top. The one that is seen leans over whoever stands beside it, and let him in underneath.

**For the kit:** textures with `world: true` choose their side at every corner of a triangle. On a steep height field corners disagree and the picture is squeezed into stripes. `ground()` in `catlantis_sea.ts` chooses once per
triangle instead; `k.terrain` would profit from the same.
