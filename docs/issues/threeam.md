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
