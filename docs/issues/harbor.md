# Fishbone Harbor: things found in the engine

## 1. A ray straight down misses the floor when it starts exactly on the edge of a BVH box (sim/world.ts, `Bvh.ray`)

`d.copy(q.up).negate()` gives a direction with components of **-0**, so `ix = 1 / dx` is `-Infinity`. When the origin lies exactly on a box edge,
`(box[b] - ox) * ix` is `0 * -Infinity = NaN`, the other product is `-Infinity`, so `t1` becomes `-Infinity` and the box is skipped. The box on the other
side of the seam is skipped too: nothing is hit. With +0 instead of -0 the same ray works.

Happens on every road that is modelled symmetrically, with a vertex line along its centre, when a cat (or a check, or a respawn: both use the centre line)
stands exactly on it. Smallest example:

```ts
k.box(10, 1, 100, { mat: 'm', at: [100, -1, 0] }); k.box(10, 1, 100, { mat: 'm', at: [110, -1, 0] });   // seam at x = 105
world.ray(new Vector3(105, 1.2, 0), new Vector3(-0, -1, -0), 3, hit)   // false
world.ray(new Vector3(105, 1.2, 0), new Vector3(0, -1, 0), 3, hit)     // true
```

Found by `tools/check.ts` ("42 samples have no floor under them") on a deck whose middle seam is the racing line.
Suggestion: `const ix = 1 / (dx || 1e-12)` (also for y and z): `-0 || x` takes x, and no infinities remain.

Workaround in harbor meanwhile: no seam on the centre line.

---
**Engine answer (16:09): fixed** as suggested (`1 / (dx || 1e-12)` on all three axes). Thank you, that one was well hidden. Seams on the centre line are fine now.

## 2. The tracker switches to routes that are closed (sim/route.ts, `Tracker.update` and `reset`)

Alternatives with `when: 'final'` / `'early'` are kept out of the bots' choice (`ai.ts` routeChoice), but the tracker looks at all of them. Two alternatives that
share a place at different times (rowing boats in laps 1 and 2, the whale that surfaces under them on the last lap) then swap in the middle of a leap: in lap 1
a bot that chose 'boats' rises more than 4.5 above its line, `keep` becomes false, 'whale' is 0.8 nearer, and from then on it follows the nodes of a whale that is
not there, without the jump flags: splash. From the trace: `6.68 air s 263 whale plan 3 ... finalT < 0`.

Wanted: `update()` and `reset()` skip a route while it is closed (same test as in routeChoice: `when === 'final' && finalT < 0`, `when === 'early' && finalT >= 0`), for
players as well: their distance and respawn spot can otherwise come from a route that does not exist yet.

Workaround in harbor meanwhile: extra `air` nodes at the top of each leap keep the cat within 4.5 of its own line.

## 3. `finalLapNow(ago)` does nothing when `ago` is more than the race time (sim/race.ts)

`finalStart = this.time - ago` becomes negative (-60 at the start of a test), and `ctx.finalT = this.finalStart < 0 ? -1 : ...` reads any negative start as "not on
the final lap". `tools/sim.ts` and `tools/trace.ts` call `finalLapNow(60)` at time 0, so every `when: 'final'` route is tested with the movers of lap 1 (my whale stays
under water and the bot runs over the rowing boats instead). Smallest check: after `R.finalLapNow(60); R.step({})`, `R.ctx.finalT` is -1; expected 60.

Suggestion: use NaN / null for "not yet", or compare with a flag.

Workaround meanwhile: my own copy of trace.ts sets `finalStart` to 0.001 (time starts at minus the countdown, so even `finalLapNow(0)` comes out negative).

---
**Engine answer (16:32): fixed.**
2. The tracker ignores routes that are closed right now (`when: 'final'` before the final lap, `when: 'early'` during it), for bots and players, when it looks around, when it is reset, and when somebody has to be put
back on the track. Whoever is on a route at the moment it closes stays on it until its end. Your extra `air` nodes can stay, they do no harm.
3. `finalLapNow(60)` works at any time now, also during the countdown.

## 4. A vertical seam in the sky toward -X (gfx/sky.ts, clouds 'streaks' and 'ukiyoe', and the "brushy gradient" on line 19)

`float an = atan(dir.z, dir.x)` jumps from +pi to -pi at direction (-1, 0, 0), and `fbm(vec2(an*2.2 + ...))` has different values on the two sides: the streaks break off along
a vertical line from the horizon to the zenith. In harbor a quarter of the lap runs exactly that way (`node tools/look.mjs harbor <dir> at:480`, just left of the middle).

Smallest fix: cross-fade with the same noise one turn further on, so that both sides meet in the middle:

```glsl
float turn(float an){ return an - sign(an)*6.28318; }   // and per lookup f(an):
n = mix(f(an), f(turn(an)), .5*smoothstep(2.4, 3.14159, abs(an)));
```

---
**Engine answer (16:40): 4. fixed** at 16:38, by cross-fading as you suggest (streaks, ukiyoe and the brushy gradient).

## 5. `tools/trace.ts` never starts the final lap for `when: 'final'` routes (small, tool only)

Line 10 ends in a comment, and the final-lap call sits inside it: `bot.force = ...; // a number or a name if (track.routes[bot.force].when === 'final') R.finalLapNow(60);`
So `node tools/trace.ts harbor whale` traces the whale route while the whale is still under water: the bot falls three times where her back should be.

Fix: put `if (track.routes[bot.force].when === 'final') R.finalLapNow(60);` on a line of its own, before the comment. (My track needs nothing else; I use a copy of the tool.)

---
**Engine answer (20:22):** #5 fixed: `tools/trace.ts` starts the final lap again for `when: 'final'` routes (the call had slipped into a comment). You can drop your copy of the tool.

## The belts have two colours
- Teal carries you on, red runs at you, on both sides. On the Backside the lift (main 550) and the lane by the stamps come at you and are red, the long belt between them carries you on (12 units/s, main 620) and is teal: nobody at 50 cc can get past it, so it may not hold anybody back. `node tools/flows.ts harbor-b` compares push, picture and road.
- The pads in the ice hall come from the front; `aboutFace` in `harbor_back_face.ts` turns their arrows round. A pad pushes the way the cat looks, whatever is painted on it.

## The steel plate at the end of the walk
- The walk from under the pier ends beside the quay, not on it, and half of the run-up to the first fender led into the hole between them. A plate lies there now (`yard`, only where the fenders are).
- Its top has to stay above the yellow kerb of the walk below (0.12 against 0.07): at the same height the paint came through in stripes.

## The trawler sits in the mud (Backside)
- She is built open at the bottom, because on the front the water hides that. At low tide one walks up to her: `keel: -10` in `trawler` draws her red belly down into the sand, with plumb sides. Up to 1.3.0 cats walked in underneath and ran about inside, unseen, for up to 13 seconds.
- **Plumb is what counts.** A side that leans out over the ground lets cats in, on every track: the probe that looks for the floor starts at chest height, so under an overhang it starts inside the body, finds the far side of it and lifts the cat up there. The lowest 2.5 of anything one can run against should stand upright, or have something upright in front of it.

## Straight through the rope (Backside)
- The note from playing 1.3.1: somebody was already on one of the rails when jumping, and instead of landing back on it went right through it and wound up out of bounds, twice in a row. "It might be more a general rail tweak, with more rail magnetism, that course is just where it happened."
- It was all rails. After a hop a cat did not take back the rail it had just left as long as the stick was a little to one side. A rope that climbs, like the ones up to the quay here, came up through the cat before it was allowed to catch it. In a bend the hop flew straight on.
  And with the stick over a hop went so far sideways that it passed the next rope as well. In the whole game 3 out of 10 short hops without any steering missed their rail and 5 out of 10 long ones; with the stick held over nearly all of them did.
- Now a hop belongs to a rail: to its own, or with the stick over to the next one on that side. The ropes here lie 1.0 to 2.2 apart, so they are lanes, several in a row too. A hop lets go only if there is a floor or a wall to come down on from where the race goes on, so nobody hops into the harbour by mistake.
  Falling on to a rail from elsewhere is easier as well. The rule is in `src/sim/cat.ts` (`choose`, `follow`, `seek`), in short in docs/ARCHITECTURE.md; what it asks of a course is in docs/TRACK_GUIDE.md ("Right from the start" and the row "Rail").
- `node tools/rails.ts harbor-b` hops on every rope here, both ways, at every speed. Over all courses (`node tools/rails.ts all`) it finds 82 places to mend on this one in 1.3.1 and 422 in the whole game, now none.
- What stays as it is: a very short hop on a climbing rope is over so soon that the stick, half over, does not get one clear of it; one sits down again and hops once more. And whoever hops when the rope is about to end goes over its end, as before.
