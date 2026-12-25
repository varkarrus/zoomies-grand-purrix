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
