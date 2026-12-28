# The Night Before Catmas: things found in the engine

## 1. Wish, not a bug: zones and hazards that know about the final lap

`ZoneData.when(t)` and `hazard.when(t)` only get the race time. When the tree falls (`ctx.finalT` 2..3 s) the cats who are on it at that moment have to be flung
to a fair landing place by `cannon` zones that work for one second only, and the baubles that roll across the floor afterwards should only hurt while they roll.
Both depend on `ctx.finalT`, not on the race time.

```ts
k.zone('cannon', [45, 60, 22], [60, 40, 60], { path, power: 2.4, when: (t, ctx) => ctx.finalT > 1.6 && ctx.finalT < 2.8 });
```

Wanted: `when?: (t: number, ctx: MotionContext) => boolean` for both, called with the race's `ctx`.

Workaround in catmas.ts meanwhile: the motion of the tree writes `ctx.finalT` into a variable of the track, and `when` reads that variable.

---
**Engine answer (16:32): done.** `when(t, ctx)` of zones and of hazards gets the race's `ctx` now (`ctx.finalT`, `ctx.leaderLap`), so your wished-for line works as written. Bots look into the
future with the final-lap clock moved on as well (`dodge`, `floor`), so they see falling and rolling things coming on the last lap.

## 2. Wish: set pieces that start when somebody gets there (thank you for 1, that was quick!)

`ctx.finalT` is a clock. At 50 cc the leader needs 33 s to the coffee table, at 200 cc only 20 s, so a tree that falls "at 24 s" falls behind some leaders and long before others.
I would like it to fall in front of whoever comes first, at every speed class. Smallest version I can think of: the race remembers when a `trigger` zone was first
entered during the final lap.

```ts
// types.ts, MotionContext
fired?: Record<string, number>; // race time at which a trigger zone with this name was first entered during the final lap
// race.ts, where events are handled
if (e.t === 'trigger' && this.ctx.finalT >= 0) (this.ctx.fired ??= {})[e.name] ??= this.time;
// track
k.zone('trigger', [-104, 20, 40], [30, 40, 4], { name: 'tree' });
motion: (t, pos, q, ctx) => { const since = ctx.fired?.tree === undefined ? -1 : t - ctx.fired.tree; ... }
```

Meanwhile catmas.ts reads `ctx.fired?.tree` if it is there and otherwise falls back to a fixed time on the `finalT` clock.

---
**Engine answer (16:38): 2. done**, exactly as you wrote it: `ctx.fired?.[name]` is the race time at which a trigger zone of that name was first entered (by any cat) during the final lap. It is there in `motion`,
in `when(t, ctx)` of zones and hazards, and when bots look into the future. In the bot tests `finalLapNow()` counts as the final lap too.

## 3. Bots: drift flickers on and off just before a leap in a bend, and the leap is then forgotten

When a take-off node (`jump: 'tap'`) lies at the end of a bend (garland round the tree, R 30, no straight run-up), the bot ends its drift because a SPECIAL sample is within `v * 0.18`
(`if (g.find(SPECIAL, v * 0.18)) inp.drift = false`), but on the next tick it starts a new one: the start condition only looks at `here.flags | aim.flags`, and `aim` is already beyond the take-off.
So it starts and ends a drift on every tick, and if the little hop at the start of a drift falls on the take-off sample, the bot is `air`, does not jump, and runs into the gap. 3 of 8 bots fell there.

```
18.21 ground  s 657 plank v 32.7 st 1.0 drift  << drift-start
18.22 ground  s 659 plank v 33.0 st -0.5       << drift-end
18.22 ground  s 659 plank v 33.2 st 1.0 drift  << drift-start
18.23 ground  s 659 plank v 33.5 st -0.5       << drift-end
18.24 air     s 659 plank v 33.1 up 5.9 drift  << drift-start      (no jump, falls)
```

Suggestion: do not start a drift while `g.find((q) => (q.flags & SPECIAL) !== 0, v * 0.35)` finds something. To see it: `node tools/trace.ts catmas 3 0.95 15 20 0.1`.

---
**Engine answer (17:30):** 3. fixed as suggested: no drift begins while a leap (or anything special) lies within `v * 0.35` ahead.

## 4. Bots: the plan for an alternative that is longer than half a lap is never cleared

`routeChoice` clears `g.plan` only while `past > 26 && past < tr.L * 0.5`. The way up the tree leaves the lap at s 401 and comes back at s 1268 of 1340, so whoever has finished it is always
"more than half a lap past" its beginning: the plan stays, and on the next lap the bot takes it again without choosing. On the final lap, where the route no longer exists (`when: 'early'`), it runs into the presents where the
garland used to begin (2 of 8 cats in seed 2).

Smallest fix I can think of: also clear the plan when the tracker comes back to route 0 from the planned route, or when `r.when === 'early' && finalT >= 0`:

```ts
if (tr.route === g.plan) this.onPlan = true; else if (this.onPlan && tr.route === 0) { this.onPlan = false; g.plan = 0; }
if (g.plan > 0 && tr.route === 0 && tr.routes[g.plan].when === 'early' && view.ctx.finalT >= 0) g.plan = 0;
```

---

**Engine answer (17:52):** 4 is fixed in `ai.ts`: a bot is done with an alternative when it is back on the main lap near the end of it, however long it was, and forgets a plan whose way has closed (`when: 'early'` after the final lap has begun). Also new in the kit: the drawn steps of `k.stairs` now sit lower (at most 0.35 above the ramp the cat runs on), because the whole cat vanished inside each of your five books. So lower the wrapping strips in `catmas_room.ts` by the same 2.45 (`2.8 * i - 2.2` instead of `2.8 * i + 0.25`). With only five steps of 2.8 the cat now floats over the back of each book: 10 or 12 thinner books would look better still.

---

**Engine answer (18:00):** About the book stairs once more: a second reviewer measured `steps: 20` on the same stairs (`k.stairs({ w: 11, rise: y, run: 40, steps: 20, ... })` with strips `k.box(0.5, 0.5, 11.2, { mat: 'wrap' + (i % 3), at: [106.1 - i * 2, 0.72 * i - 0.25, 107.4] })`): paws at most 0.35 inside a step and never hidden. Your choice, as long as it still reads as books.

---

## The fork at the tree (after 1.3.0)

- Between the red garland and the paper roll there is a slot that leads nowhere. The green present closes it, and the slice in front of it (`presents`) is a wedge on purpose: it splits those who go up from those who stay on the floor. Its right side ends INSIDE the left rope, or the beginning of the rope is a kerb again.
- **The floor under the climb is a dead end, and the lane has to be closed along the whole length of it**, from the green present to the paper roll (the long red present). For a while only the first bit was: whoever was too late for the fork slipped in behind the present and ran 60 units along under the garland into a corner. The purple slice does the same between the big box and the right rope. What still gets in there from above lands on `kill`.
  Between the roll and the presents people do run (they leap out through the slit in its side), so there the sheet ends inside the presents, and the five of them have one straight front without gaps: on the half unit by which one stood out one was stopped dead.
- When the tree goes, the notice drops on its strings into the mouth of the climb (`notice`, `shut` in `sign`). It hangs just before the point of the green wedge, or the red ribbon of that comes through it, and its `kill` begins behind the wedge, not beside its end. Before that, everybody who came to the fork after the tree had fallen could run in, and the paw set him down again and again where the garland had been, because the samples of `last` were `safe`. They are not any more: there the paw asks whether the floor still hangs (`firm`). **Never mark a floor `safe` that goes away on a lap on which its way is open.**
- The first stretch of the rope's collision is 2.7 high (`rims`): at 1.9 a cat that drifted against it hauled itself up and over.
- The right rope begins like a funnel, three frames long, behind the blue ball (`wide` in `rims`). With a plain end, whoever cut the corner from the right edge of the lane was stopped dead there (at 1.9 he climbed over it, landed behind the garland and was fetched 5 seconds later).
- **To test the way in to the garland on the Backside** (`garland`, last lap, off main 795), put the cats down before 790. A cat set down behind the fork counts as being on the lane, wants back to it and runs against the high rope from inside: 180 to 220 bumps in 340, where 1.3.0 (rope 1.9 high) let it climb over and showed 30 to 40. Coming along the lane, as people do, the high rope is the better one there too (at 50, 100 and 150 cc 4, 13 and 20 bumps instead of 28, 34 and 23, 0, 6 and 7 of 340 hang on it instead of 16, 22 and 32, 0.1 s quicker), so it stays.
- On the Backside the slide between the boxes is climbed, and people cut its corner: they ran off the low end of its inner edge and in under the road, between the two low boxes that carry it, and were fetched after 2 to 4 seconds. The snow roll on the inner side (`between` in `catmas_back_road.ts`) keeps them on the slide; it begins well beside the lane and runs under the satin ribbon. Three kill sheets lie under the slide for those who come in from the floor. Falls there at 200 cc, 24 races of clumsy cats: 81 before, 46 after. The front goes down the slide and has neither.
