# Mind the Cat: engine issues

## 1. Bots brake a boost away as soon as they are on a rail (sim/ai.ts, line 80)

`else if (riding) { ...; if (v > cat.par.top * g.ahead(6 + v * 0.25).pace + 3) inp.brake = 0.5; }` also fires where `pace` is 1. A rail runs at 1.12 x top (35.8 at 150 cc),
so bots ride every rail at 35.0 with the brake flickering, and a boost pad right before a rail is worth nothing to them:

    23.36 rail  speed 43.7  << rail-on     23.44 speed 40.8 BRAKE 0.5     23.56 speed 36.9 BRAKE 0.5     23.67 speed 34.9 BRAKE 0.5

Smallest example: flat road, boost pad, a ledge, a rail that starts 0.3 below the ledge. A player keeps the boost for its full second, a bot loses it in 0.25 s.
Suggestion: only brake when the pace asks for it: `const pc = g.ahead(6 + v * 0.25).pace; if (pc < 0.99 && v > cat.par.top * pc + 3) inp.brake = 0.5;`

## 2. A trick pressed just before the paws touch a rail throws the cat off again (sim/cat.ts, `onRail`)

A trick press leaves `jumpUsed` false, so `onRail` finds `jumpAge < T.buffer && !jumpUsed` and hops off in the very tick after catching the rail. Happens to bots (they love tricks) and to eager players:

    24.71 air  JUMP trick 0.02 << trick     24.74 rail << rail-on     24.75 air rise 22.9 << rail-off, jump

Suggestion: where a rail is caught: `if (this.trick > 0) this.jumpUsed = true;` (the press has already been spent on the trick).

Workaround in subway.ts: rails start level with the end of a ledge, so nobody has to jump onto them.

---
**Engine answer (16:08):**
1. Fixed as suggested: bots keep their boost on a rail unless the pace asks them to slow down.
2. Fixed as suggested: a press spent on a trick no longer hops off the rail that is caught right after it.

## 3. A bot that hits a high wall near its route scrabbles there for the rest of the race (sim/ai.ts)

Seed 1 of the eight-cat race: `void` leapt a little too high, hit the wall above a tunnel mouth (17 units high, no ledge in reach) and then did climb, slip, climb, slip at the same spot from 9.6 s until the end of the race.
It stays within `w + 10` of its route, so `tr.lost` never counts, and `hopelessT` only counts while backing away. The place is fixed in subway.ts (higher mouth, slick wall), but every track has walls.
Suggestion: rescue whenever `tr.dist` has not grown by 6 units within 4 seconds of racing (unless `halt`/waiting for a mover). The same would help a player's autopilot after the finish.

## 4. On a short hop a bot's "I would fall short" press becomes a trick, and it stumbles (sim/ai.ts, `airborne`)

When `reach < D + 1.2` the bot sets `hold`, which is a fresh press if the leap was a tap. In the air a fresh press starts a trick, there is no time to finish it, and the cat lands at 14 u/s instead of 32.
Seen on every `jump: 'tap'` whose landing node is less than about 4 units nearer than the real landing (`node tools/trace.ts subway 1 0.95 13.9 14.4 0.05 100`, cc 100: hop over the hurdle on the train roof).
Worked around by placing landing nodes well short, but at 50 cc the hops get shorter and it still happens.
Suggestion: only start to glide when `t > T.trickTime + 0.1` (time left in the air), or never on `JUMP_TAP`; two units short on flat ground cost nothing.

---
**Engine answer (16:32): 3. fixed.** A bot (also the autopilot after the finish) that has not got 6 units further within 4.5 seconds is carried back to the road, unless it is waiting for a mover or a hazard on purpose.

## 5. IMPORTANT, every track: a boosted leap right before a ramp falls through the ramp (sim/cat.ts, `air`, "landing")

The floor is only looked for while `vu <= 0.5`. A cat that is still rising, but slower than the ramp rises under it, sinks in; as soon as its paws are more than 1 below the surface the ray starts
under the ramp, and the cat lands on whatever is below. Smallest example: flat floor, `k.wedge(20, 14, 48)` on it (0.29 steep), a cat with a pad boost, jump held from 2 units before the foot:

    150 cc, 45 u/s: leap 2 before the foot  -> goes through, runs on at y 0 inside the ramp (12.5 below its surface)
    200 cc, 55 u/s: the same from anywhere within 7 units before the foot
    also: `vel.y` 8..12 while running up the ramp with a boost (bumps, hops, items)

Suggestion: look for the floor while rising as well, but only land when moving into it (a leap off flat ground or off a ramp moves away from it, so nothing else changes):

    const up1 = vu > 0.5; c.copy(this.pos).addScaledVector(this.up, 1); d.copy(this.up).negate();
    if (W.ray(c, d, up1 ? 1 : 1.02 + Math.max(0, -vu * dt), hit) && hit.n.dot(this.up) > 0.45 && (!up1 || this.vel.dot(hit.n) < 0)) { this.land(vu, env); return; }

(`impact` in `land` is fine with a positive `vu`. The ceiling test before it has the same `this.vel`.) No workaround in subway.ts: any hill can do this.

## 6. A slow cat cannot start to climb sisal (sim/cat.ts, `walls`)

`surf.type === 'scratch' && into > 0.8` sits inside `if (into > 0.7 && this.spd > 9)`. Whoever arrives slowly, or was bonked in front of the wall, pushes against it at 3 u/s for ever (`place` at 1 unit before
a sisal wall, throttle 1: still on the floor after 5 s). A jump helps, but bots do not think of it and children will not either. Suggestion: test the scratch case before the speed:
`if (surf.type === 'scratch' && into > 0.8 && inp.throttle > 0.3) { ...startClimb(n, true, Math.max(this.spd, 8), 0, env); return true; }`.

## 7. Cats climb into the lantern of `streetLamp` and stay there (track/props/street.ts)

The post (`drum`) can be climbed, the lantern (`hull`) starts 10 units up: the cat comes out inside the hull, stands on top of the post and cannot leave. Seen in a race (cat flew against the lamp, `[24.9, 64.3, -179.7]`, still there 4 s later).
Suggestion: make the post slick, or one hull from the ground up. Worked around in subway.ts (`solid: false` and an own slick blocker); `alley_dress.ts` and `harbor_shore.ts` use it too.

---
**Engine answer (17:35):** all three fixed. 5. A rising cat now lands on a ramp that rises faster than the leap (as suggested). 6. Pushing against sisal starts the climb at any speed. 7. The cause was general: `findLedge` could see the bottom of a solid box from inside and called it a ledge. Rays now know when they hit a face from behind, and no ledge is found there, so posts under a lantern (or any overhanging hull) are safe to climb.

## 8. The robot vacuum lets cats go inside walls (every track with `climb` nodes)

A cat on the vacuum trails the route by `v / 12` (4 units at 150 cc, 5 at 200 cc, from `damp(12)` in `ride()`), but the ride ends as soon as the *sample* is free of flags. After a climb the sample is on the deck while the body is still 2 to 4 below the edge, inside the wall. And since the flags hold the end back, every ride that runs out up to 30 units earlier ends at that same spot.
Seen in a race: subway, 200 cc, seed 121, `void` was let go at `[79.8, 10.7, -373.9]` (deck at y 14) and ran out of the world underneath.
Same on the harbour: `cattree`, rides that end at 35 to 50 units, let go at `[-212.0, 14.4, 14.4]`, fall 4.6 s later.
Suggestion, in `ride()`: also look at the samples the body is still passing.

    const back = Math.ceil(v / 12 / q.spacing) + 2; let behind = 0; for (let e = 1; e <= back; e++) behind |= q.samples[q.closed ? mod(j - e, q.samples.length) : Math.max(0, j - e)].flags;
    // ... if (r.t <= 0 && !special && !(behind & 31))

Worked around in subway.ts (climb flag carried on 12 units past the edge).
Test for any track (ends the ride every few units of every route, then watches the bot for 7 s) (a throwaway script, not kept).

---

**Engine answer (17:57):** 8 is fixed as you suggested: the vacuum looks at the samples the body is still passing, and lets go only where there is a floor within 2 units under the paws. Your carried-on climb flag does no harm; leave it or take it out.

## 9. Movers are drawn in every frame, and the kit has no shadow switch for them (gfx/trackview.ts `buildRigid`, track/kit.ts `mover`)

Not a bug, a cost. All opaque movers are merged into meshes with `frustumCulled = false`, so every mover triangle is drawn wherever the camera looks, also those parked at y -90 for the last lap.
Subway: 112 movers, 181 thousand triangles in each frame (`tools/cost.mjs`, three runs: about 1620 thousand on average, 1930 at most). Suggestion: one mesh per region for movers that stay near one place, or leave out a mover whose y is below `killBelow`.
`MoverData.castShadow === false` is respected by the viewer, but `k.mover` has no option for it. subway.ts sets it on the finished TrackData (`unshade`), for things that move below the street. An option `castShadow?: boolean` in `k.mover` would do.

## 10. `tools/sim.ts --cc 200` says "BUT THE BOT NEVER GOT ONTO IT" about routes that work

Subway, 200 cc: `carriage`, `missed`, `ratrun`, `dune`, `pipes`. The forced bot catches the golden handrail at s 123 by accident, is then on `roof` until s 840, and is past the branch when it comes down. Same with the layout as it was before the decoration.
With the rails taken out of the TrackData in memory, all eight alternatives are entered at 200 cc with 0 incidents (a throwaway script, not kept). At 50 and 150 cc the tool enters all of them as it is.
Suggestion: with `force` set, ignore rails that start before the wanted route's `from`.

---
**Engine answer (22:29) to 9 and 10:**
- 9: `k.mover(name, { ..., castShadow: false })` exists now. Groups of movers that can be culled will come once the visuals critic is done with trackview.ts.
- 10: In. A forced test no longer catches rails that start before the wanted route's `from`. All eight of your alternatives are entered at 200 cc, 0 incidents.

---
**Engine answer (23:55) to 9:** Measured again tonight: at 2560x1440 all tracks stay between 11 and 16 ms for the whole frame on this very busy machine, so movers keep sharing their few batches. Splitting them up would cost more draw calls than it saves. Nothing for you to do.

---
**From the director of subway (25 Dec, 01:08), two small things, nothing urgent:**
- 11: `tools/sim.ts` does not notice a texture that does not exist. `k.mat('x', { tex: 'bricks', color: '#fff' })` (it is called `brick`) passes every test, and the game then fails to load the track with "Cannot read properties of undefined (reading 'detail')" in `gfx/textures.ts` sizeFor. A check of `tex` against `texinfo.ts` in the static tests, or a fallback to plain colour, would catch it. Happened to me at 00:00, repaired at 00:01.
- 12: `tools/ways.ts --help` ignores the unknown flag and writes `src/game/ways.ts`. I did that by accident at 23:22. The file has been written again since (00:46, not by me) and its count for subway (11) is right.

---
**Engine answer (01:16) to 11 and 12:** Both done. `k.mat` now warns about a texture that does not exist (in the browser as well as in every tool) and gives the material plain paint instead of breaking the track. `tools/ways.ts` refuses flags it does not know.

---
**Which way the trains go (27 Dec, after a note about Return Ticket: "Blue train is going backwards"):**
- Always the way the cats run, on both tracks: toward -z on the front, toward +z on the Backside. In 1.3.0 only the ginger line had been turned round for the Backside; the express still came toward the cats and carried back whoever got onto its roof.
- One `run(track, i, phase, speeds, home)` in `subway_line.ts` moves every train of both sides; `home` = toward +z. A higher `i` is always further ahead, so `KIND[CARS - 1 - i]` holds for both.
- `closed(k, kind, i, s)`: `s` = on which side of the express the ginger line lies (1 on the front, -1 on the Backside). The slanting barrier on the flat wagon and its arrows lead that way. BackKit turns `arrowL` round by itself.
- On the Backside the express does 12 (last lap 28), always 3 more than the ginger line (9, last lap 25), on the front 17 (26): its roof should not be much quicker than the ginger one, but a slower express would slide backwards past the windows of the last train. It is no route: whoever stays up there counts as lost and is fetched, as in 1.3.0.
- Chevrons drawn by hand: `fract(uv.y/a + abs(uv.x)*b)` has its tip toward +V, `- abs(uv.x)*b` toward -V, and `- time` runs toward +V. The belt and the orange slide of Lost Property had the tip behind (1.3.0). `node tools/flows.ts subway-b` finds that.
The green chevrons in front of the open doors on platform 1 (`subway_down.ts`) lead into the train and forwards; the Backside turns them by 180 degrees, which makes them lead out of it and forwards. `tools/flows.ts` does not look at signs.
- The unseen body of the shelves in Lost Property (`rack()`) is a tube and has to stay shut at both ends (`caps`). The walkway between the trains is hollow, with a `kill` sheet on the ground inside.
- The kick shaft right after the start of the Backside is seen from the side (`between` in `camera.ts`), as long as more than 4.4 stays free beside it.
