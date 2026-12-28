# Issues met while building 3:00 AM

## 1. A cannon flight keeps the cat's own idea of `up` (src/sim/cat.ts, `fly` / `flying`)

A cat that runs off a sticky wall straight into a `cannon` zone flies the whole path lying on its side, comes out of it with `clings` still true (so `startAir` gives it 1.6 s of `stickAir`), and meets flat ground with `up` = (-1, 0, 0): the floor counts as a wall, it climbs it up and down until the rescue comes.

Smallest example: a sticky wall that faces -x, and a cannon at the end of it.

    k.box(1, 12, 60, { mat: 'x', at: [0.5, 0, 0], surf: 'sticky' });                 // run along its -x side toward -z, up = -x
    k.zone('cannon', [0, 6, -34], [12, 14, 6], { path: [[0, 20, -50], [-20, 20, -80], [-40, 0.6, -100]], power: 1.5 });
    k.box(60, 1, 60, { mat: 'x', at: [-60, -1, -110] });                             // arrives here with up = (-1, 0, 0), state 'climb'

On the track: `node tools/human.ts threeam 150`, seed 27, 67 s: in at [-56, 35, -16], out at [-94, 27, -9], stuck on the mattress until the rescue at 71 s.

Suggestion: in `fly()` for `launch`: `this.clings = false; this.gravUp.copy(WORLD_UP);` (or the zone's up at the end of the path), and in `flying()`: `this.alignUp(this.gravUp, 6, dt);`

Workaround: none that is any good; it needs a cat in zoomies that has slid off the lower edge of the turned road, so it is rare.

---
**Engine answer (22:32) to 1:** In, as you suggest: a cannon takes a cat off the wall (`clings = false`), and during the flight `up` turns towards the up of the place the cat is at (world up, or that of a gravity zone).
All your solo laps and side routes are still clean at 150 cc, and so are the other six tracks with cannons.

---
**Engine answer (01:30) to nobody's question, a wish for whoever judges this track:** At three in the morning nothing is more like a cat than running along the wallpaper. One stretch beside the main road would do it, for instance over a hole or past an obstacle in the hall. In a race of eight bots nobody on this track ever runs along a wall (0 units; alley 1495, tomb 940, yarnbow 862, kitchen 491, washday 445, cardboard 174, and the subway has several since its judge added them tonight, to the great benefit of the track). Running along walls is the first thing the player was promised. How: `flags`/`wall` on the nodes of a route as in docs/TRACK_GUIDE.md, 30 to 60 units long, 0.5 to 1.5 s quicker than the road beside it, impossible to overlook (a coloured band on the wall, paw prints going up, a sign with a joke), and whoever slips off lands on the main road and loses nothing but the gain. All checks as usual afterwards (50/100/150/200 cc, --mirror).

---
**Short cuts closed (27 Dec, 03:20), for whoever builds the Backside.** Times of all ways are the same as before, to the hundredth.
- `glass()` in `threeam_clock.ts`, called from `clock()`: what is left of the clock's glass stands on the inner edge of the ring from XI round to VI (radius 20, about 7 high, an unseen smooth wall 8.4 high in the same place). Free on purpose: the big hand (XII), the small hand and everything from VI round to XII by way of III.
- Two large splinters hang in the air beside the leap from the fridge to the clock: a narrow one right beside the window at [-49, 21, 127] and a wide one around [-62, 23, 149]. They are solid. The first one ends at x -53 on purpose: whoever jumps onto the bell flies past there, up to y 24 at x -54 to -62. A road through there needs them moved or left out.
- Left alone: the drop off the end of the cupboard (main 1085 to 1361, 22 down, 50 cc only), and the inside line on the ring past the sock (main 549 to 677), which is the road itself.

## The hallway has two skins (after 1.3.0)

- Paper inside, lath 1 to 2 behind it. Where the door stands ajar the far post was open between the two: whoever could not decide between left and right ran in there and along inside the wall for two and a half seconds until fetched, three in a hundred that came down the hall. `rim` in `threeam_hall.ts` closes and lights both posts now, and the frames at the hallway's ends look the right way (they were solid, but drawn from inside only: on the Backside one ran past a frame nobody saw).

## Off the end of the worktop overhead (after 1.3.0)

- `TUMBLE` is a flight of its own now, in a bend to the left straight onto the bed, no longer down to the toaster first. `barrel` (`threeam_gravity.ts`) turns people over on the way as evenly as a barrel rolls, 42 degrees in a quarter of a second instead of 82: a row of pulls along the
  flight, each a little further round than the one before. Whoever is being shot turns by the first pull at a place, so it is built before `upstairs`; and the toaster's flight passes 2 beside its last pulls, which are only 2.4 wide for that reason, so look at both if you move `TUMBLE` or `TOAST.path`. It has to come down as steeply as the toaster's: flatter, people land too fast, leave the blanket's hump above the pillow and hang on the head of the bed (9 of 12 at 200 cc). `rolling` tells the route the same.
