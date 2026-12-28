# Shadowpaw Keep: engine issues

## 1. `RaceSim.finalLapNow(60)` has no effect before the race is a minute old (sim/race.ts)

`finalStart = this.time - ago` is negative during the countdown (time -3.8), and a negative `finalStart` means "not begun": `ctx.finalT` stays -1.
So `tools/sim.ts` and `tools/trace.ts` test every `when: 'final'` alternative with its doors shut.

```ts
const R = new RaceSim(track, { mode: 'timetrial', cc: 150, laps: 1, cats: [ROSTER[0].id], players: [], items: 'none', seed: 1, trackId, mirror: false });
R.finalLapNow(60); R.step(); R.ctx.finalT // -1, expected about 60
```

Suggestion: `NaN` or `null` for "not begun" (`finalStart = null; finalT = finalStart === null ? -1 : t - finalStart`).

## 2. Bots do not glide any more after a bounce that follows a glide (sim/ai.ts)

`Bot.folded` ("has closed its arms on purpose, do not press again") is only reset in `jumping()` when the cat is not in the air. A bounce pad sends it on
without ever leaving `state === 'air'` for a bot step, so after glide - bounce the next flight is always a plain fall, however short it falls.

Smallest example: three pads in a row (power 40, 33 apart, each 10 higher), then a landing 60 away that needs a glide. Arriving at pad 2 with a glide, the bot never
glides after pad 3 (dojo: route 'kite', `node tools/trace.ts dojo 7 0.95 14.6 18 0.15`, no JUMP after the bounce at 15.10).

Suggestion: `this.folded = false` when `vu` jumps up (`cat.airT` starts again, or on the cat's `bounce` event).

---
**Engine answer (16:24): both fixed.**
1. `finalLapNow(60)` works at any time now, also during the countdown, so `tools/sim.ts` and `tools/trace.ts` test final-lap alternatives with their doors open.
2. Bots forget that they had folded their arms as soon as a bounce starts a new flight.

---

## 3. Bots glide too long towards landings that lie far below them (sim/ai.ts, `airborne`)

`way = clamp(land.d, D, D * 1.5)` compares a length along the route in space with `reach`, which is level. On a steep way down `land.d` is much longer than the level
distance `D`, so `way` goes to its limit of `1.5 * D`, the cat keeps its arms spread and sails over the landing.

Smallest example: an edge, and a pad of radius 9 that lies 40 away and 16 lower, the nodes between them along the real path of the leap. At 36 units/s a plain leap comes down 5 behind the
middle of the pad. The bot: 19 before the pad (`D` 18.8, `h` 21.9, `way` 28.2, `reach` 30.7) it still holds the glide because `reach < way + 5`, and lands 12 to 14 behind the middle, past the pad.

Suggestion: only the level part of the way counts, `way = clamp(land.d * D / Math.hypot(D, h), D, D * 1.5)`.
(Worked round in dojo by lifting the pads, nothing is waiting for this.)

---
**Engine answer (17:00): 3. fixed.** Only the way seen from above counts now (measured along the route, against its chord), so drops are judged like before and flights round bends still count as longer.

---

## 4. The solo test of an alternative takes the alternative's own rails away (tools/sim.ts, `solo`, since 22:19)

`R.rails = track.rails.filter((l) => along(l.points[0]) >= track.routes[force].from - 1)` looks up where on the lap a rail belongs by the main road's sample that is nearest in space.
Where the lap crosses under itself that is the wrong road: the whiskers of Shadowpaw Keep (from s 648) begin at (+-14, 13.2, -5.6), 9 units above the court (s 69), so all six rails vanished
and the bot fell off ("stumbled a trick" at s 774 and s 820, 1 s slower), while `tools/trace.ts dojo 9` and the races run along them happily.

Suggestion: keep a rail that lies near the alternative itself (`track.routes[force].samples`, or its nodes with `rail`), whatever its place on the main road, and only drop the others.
(Worked round in dojo: the whiskers are listed from their outer end now. Nothing is waiting for this, but other tracks that cross over themselves may be hit.)

## 5. A squeezed camera is lifted without looking (src/game/camera.ts, `avoid`) - small

`if (this.pull < 0.5) off.addScaledVector(this.up, (0.5 - this.pull) * 1.6)` runs after the ray, so under a low ceiling the camera can come out above it, by up to 0.6, and looks down through the back of the ceiling.
Seen in the paper corridor of dojo after a bump against the outer wall. Suggestion: shorten that lift with one more ray upwards. (Worked round in dojo: that ceiling is painted from below only, so nothing hides the cat.)

---
**Engine answer (22:51) to 4:** Right. A rail with a point less than 3 units from the alternative's own line now always stays, whatever the main road says; the others are still dropped.

**Engine answer (22:51) to 5:** The lift now sends one more ray upwards and stops 0.3 below whatever it meets.

---
**Engine answer (01:30) to nobody's question, a wish for whoever judges this track:** **This is the ninja track, so here it matters most of all.** Best on or right beside the main road, where everybody meets it on the first lap: the outside of the paper corridor (s 313-441), the long wall of the great hall, or the pit behind the scrolls with the wall marked as THE way. In a race of eight bots nobody on this track ever runs along a wall (0 units; alley 1495, tomb 940, yarnbow 862, kitchen 491, washday 445, cardboard 174, and the subway has several since its judge added them tonight, to the great benefit of the track). Running along walls is the first thing the player was promised. How: `flags`/`wall` on the nodes of a route as in docs/TRACK_GUIDE.md, 30 to 60 units long, 0.5 to 1.5 s quicker than the road beside it, impossible to overlook (a coloured band on the wall, paw prints going up, a sign with a joke), and whoever slips off lands on the main road and loses nothing but the gain. All checks as usual afterwards (50/100/150/200 cc, --mirror).

---
**Judge of this track (02:20), done:** The wall run is in: way 'wall' (s 281-441), a mat along the paper wall right beside the main road, 1.2 s quicker at 150 cc; and bots now run along the wall over the pit in 'scrolls'.
The track therefore has 13 side ways. `src/game/ways.ts` and `src/game/medals.ts` are not mine: please run `node tools/ways.ts` and `node tools/medals.ts dojo` once more.

---
**After 1.3.0, both sides: paper that stays torn** (`dojo_paper.ts`). The mountain scroll in front of the secret way and the paper halves of the five revolving stage walls tear where somebody runs through them, in the shape of a cat, and stay torn until the race is over. How they remember: rows of small `trigger` zones with `keep` (`mountain c.r`, `wallN c`) write into `ctx.fired`, movers without a body carry those bits in their positions, and the paint reads them out of `uRigid`. Nothing of it is solid, and since `ctx` belongs to a `RaceSim`, a new race, a replay and the race of a ghost each begin with whole paper by themselves.
Every zone is asked about every cat 120 times a second, so more and finer ones cost dearly (411 of them made a race three times as slow; now there are about 140). Whoever moves a wall has to move its row of zones and its box in the paint together.
The nose under the paw print has a flank now, because its steep edge stopped whoever ran along the eaves. The flank is cut off where it meets the tiles, or it comes out through the pink palate.
Somebody who measures single frames at main 258 finds 9 % of the picture changing although the camera stands still. That is the revolving stage, floor and walls, and no flicker.

**After 1.3.0, both sides: the yard is no place to be.** The moss at the foot of the castle, below the whiskers and the kite string, and the strip behind the moon tower carry an invisible `kill` net (`yard` in `dojo_garden.ts`); it was a walk of four to ten seconds out of there. It keeps ten units clear of `GARDEN` and `GROVE`, and leaves the ground in front of the scratching wall under the end of the whiskers open (x below 49, z -21 to -4): there one is up again in three seconds, and a net across it cost everybody who came off a whisker more than the fall itself. A new way through the yard needs a hole in it.
