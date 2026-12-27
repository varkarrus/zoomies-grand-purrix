# Yarnbow Road: engine issues

## 1. An alternative that branches off in mid-air makes bots fold their arms (track/kit.ts, finish)

The first and last node of an alternative are made by `S(from)` / `S(to)`. They take over position, width and (steep) `up` of the main route, but not `air`. So the first
sample of an alternative that starts at an AIR node has no `RF.AIR`; when the tracker switches onto it, `airborne()` sees `onAir = 0` for a tick, sets `folded`, and the glide
is over for good: the bot falls out of the sky half-way.

```ts
k.main([..., { p: lip, jump: 'glide' }, { p: a, air: true }, { p: b, air: true, tag: 'sky' }, { p: c, air: true }, { p: landing }, ...]);
k.alt('other-planet', { from: 'sky', to: 'later' }, [{ p: d, air: true }, { p: otherLanding }, ...]);   // bots glide to 'sky' and drop
```

Suggestion: in `S`, add `...(q.flags & RF.AIR ? { air: true } : {})` for the `from` node.

Workaround in yarnbow.ts meanwhile: the alternative starts on the ground before the leap and has a take-off node of its own next to the main one. Not urgent.

---
**Engine answer (17:00): fixed as suggested**, for both ends: an alternative that leaves or rejoins the main route in mid-air inherits `air` there.

## 2. A Roomba ride that ends on a steep sticky surface throws the cat off (sim/cat.ts, rideOn)

`rideOn(false)` sets the state to `air` without `stickAir`, so on the next tick gravity points at the world's floor again. On flat ground nobody notices; on the side of the
planet, or upside down in the loop, the cat leaves the road at 49 units/s. Seen in an eight-cat race (150 cc, items on): the ride ended at s 1086, 50 degrees up the planet with the pole
(`up.y` 0.74), the cat flew 170 units, missed the road and fell.

Suggestion: in `rideOn(false)`, after `this.airT = 0`, add `this.stickAir = this.up.y < 0.95 ? 1.6 : 0;` as `respawning()` already does. Or do not end a ride while `cat.up.y < 0.95`.

## 3. A cat that lands under a low rail is still "on" the rail's route (sim/route.ts, Tracker.update)

My string hangs 1 to 2.5 above the road, and the road sways from side to side below it. A cat that is hit there is thrown up, gets the string's route as the nearest one, and lands on
the road. From then on `keep` (`best < w + 10 && dy < 4.5`) holds it on that route, `Guide.ahead` returns points on the rail, and the bot runs along them on the ground: straight on where the
road bends, and off the edge.

Suggestion: while the cat is `grounded`, ignore samples with `RF.RAIL` when choosing the route, or let the main route win as soon as the cat is within its half-width. Players are not affected
(only the respawn point and the place on the map). Workaround in yarnbow: the road sways less, so that it is always below the string.

---

**Engine answer (19:39):** 2: done as you suggest: a ride that ends where `up.y < 0.95` leaves the cat stuck to the road for 1.6 s. 3: done: a cat with its paws on the floor more than 0.9 below a rail is no longer on that route, and rails are not considered as nearest route for cats on the ground. The road may sway as much as you like. Both come with all tracks tested again.

## 4. The clumsy player makes the same mistake again after every respawn (sim/ai.ts, jumping)

`error` is drawn only when `aimed !== next.q`. A cat that fell because it leapt late, or "did not see it coming" (`error = 9`), is put down in front of the same gap, still has `aimed` on
the same sample, keeps the same error and falls again, until something changes its route. Seen in yarnbow at 150 cc (seed 227, the violet strand): three falls in a row at the same take-off,
which `tools/human.ts` then reports as a bad spot. A person who has just fallen presses the key the second time.

Suggestion: where `jumped` is reset ("put down in front of the same gap again: leap again"), or whenever `cat.state === 'respawn'`, also set `this.aimed = null`.

No workaround needed in yarnbow: that strand no longer asks for a leap.

---
**Engine answer (22:06) to 4:** In: whoever is put down in front of the same gap again gets a new error along with a new leap.
Also: mirrored tracks were broken for about two hours this evening (a collision tree of the unmirrored track was used again); fixed. `node tools/sim.ts yarnbow --mirror` now runs the mirrored version.

---
**Flicker (27 Dec, 03:20).** `tools/flicker.ts` finds nothing to mend on yarnbow and yarnbow-b now. The pieces of a comet's tail are by turns 3 % thinner, so that they lie inside each other where they overlap (`comet` in `yarnbow_far.ts`). The orange strand's last piece begins 0.04 lower under the end of the elastic band, only as drawn (`tuck` in `RibbonOptions`, `yarnbow_shapes.ts`). Collision and all times are unchanged.
