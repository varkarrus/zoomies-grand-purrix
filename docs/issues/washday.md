# Washday Heights: things found in the engine

## 1. A route of the last lap catches cats before it is ready (sim/route.ts, `Tracker.shut`)

`settle` (seconds into the final lap until a 'final' route is ready) is respected where bots choose their way (sim/ai.ts, the planner), but not by the tracker:

    return !!w && !!this.ctx && (w === 'final' ? this.ctx.finalT < 0 : this.ctx.finalT >= 0);

The last lap begins with the LEADER. Somebody else is still on lap 2, gliding home, a good 5 above the line of the road (`keep` is false because `dy > 4.5`). At `finalT = 0` the last-lap route opens
under them, is the nearest one, and the tracker hangs them on it. A bot then steers and folds its paws for trampolines that need another six seconds to unfurl, and falls through to the street.

```ts
k.main([... { p: [0, 60, 150], jump: 'glide' }, { p: [0, 40, 60], air: true }, { p: [0, 0, 0] }, ...]);   // the real glide flies at 47 over z = 60
k.alt('flags', { from: 'belfry', to: 'finish', when: 'final', settle: 7 }, [... { p: [0, 40, 76], jump: 'hold' } /* a mover that is there after 6 s */, ...]);
```

Seen with `node tools/sim.ts washday --seeds 4` (150 cc, seed 4, about 65 s: three cats on lap 2 changed from `main` to `flags` within a second and all crashed). Players: wrong place in the ranking, no harm otherwise.

Suggestion: `w === 'final' ? this.ctx.finalT < (this.routes[k].settle ?? 0) : this.ctx.finalT >= 0`

Workaround in washday_top.ts (`flight`) meanwhile: the `air` nodes of the glide lie where cats really fly, so that the main line stays the nearest one.

## 2. Only an observation: slow cats slide along ivy instead of climbing it (sim/cat.ts, `walls`)

A cat that arrives slowly at the foot of a climb, less than about 53 degrees to the wall (`into > 0.8`), is turned parallel to it and strolls along it to the end. A bot that has been hit there never turns back to the
wall. A little more patience for slow cats, for example `into > (this.spd < 12 ? 0.55 : 0.8)`, would let them start the climb. In the track the ivy now faces the way they come from; it is rare.

---
**Engine answer (21:42) to 1 and 2:**
- 1: In. A 'final' route is now shut for the tracker until half a second before `settle`, except for a cat whose bot has already chosen it (bots leave a little early so as to arrive just in time).
- 2: In, a little more careful: below 12 units/s a scratching surface takes a cat from 0.62 on (52 degrees off the straight way in) instead of 0.8.

## 3. Bots press "jump" for a glide where the landing is only a hand higher than they are, and stumble over the trick (sim/ai.ts, `airborne`)

    this.hold = short && (was || disc <= 0 || t > T.trickTime + 0.1)   // "a landing higher than any leap goes needs the wind"

`disc <= 0` is meant for landings high above (wind gates), but it is also true whenever a cat without a leap crosses a small gap whose far side is 0.1 to 1 higher. It presses, does a trick, touches down 0.18 s later
on whatever lies there and goes from 48 to 33 units/s.

Seen in 7 of 8 seeds with the baskets of Washday (150 cc, skill 0.95, `node tools/sim.ts washday`: "stumbled a trick, s 934 at [-69, 46.5, 223.6]"): cat at y 48.26 with rise -2.8 off the end of the first roof, landing sample
25 units ahead at y 48.86, so h = -0.6 and disc = 7.9 - 67 < 0. Without the press it would run on over the little terrace that is there for exactly this case.

Suggestion: `(disc <= 0 && h < -4)` (higher than a leap) instead of `disc <= 0`. No workaround in the track; the baskets are still 1.3 s faster than the way round.

---
**Engine answer (22:24) to 3:** In: `disc <= 0` counts only for landings more than 4 above the cat. Your baskets run clean now (0 incidents at 150 cc), and no other track got worse.

---

## Under the carpets of the Backside (after 1.3.0)

- Whoever does not spread his coat sinks through the first wind column and lands at the foot of the carpets. The carpets begin at y 16, below them is slick stone. Four mattresses lean there now (`court` in `washday_back_climb.ts`); they throw him up to the carpets or back into the wind.

## Above the baskets' square (after 1.3.0)

- Nothing beside the bend above the mattresses may leave a gap as wide as a cat. The parapet stood 1.4 beside the road, and whoever squeezed along there ended up inside it: its end is aslant now. The mattresses reach from wall to wall for the paws (a `blocker` that bounces), or one dropped into the crack behind them.
- The hill behind the mule track's wall has a `kill` floor for the first fifteen units. One gets there along the top of the parapet, and there is no way back.

## Beside the church bend (front, after 1.3.0)

- The pavement between road and sea wall used to run on behind the parapet of the bend, into a corner without a way out. A slanting wall leads from the balustrade to the parapet now, and what lies behind the parapet has a `kill` floor (`corner` in `washday_low.ts`). Not on the Backside: there the sea road comes in through that corner.
