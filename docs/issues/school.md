# Kitten School: wishes and things found in the engine

## 1. Wish: in school mode the only lap is also the last one (sim/race.ts)

`ctx.finalT` and `ctx.fired` start when somebody crosses the line into the final lap. The school has one lap, so that never happens: `finalT` stays -1, and `emit()` never
fills `fired` (it asks for `finalT >= 0`). Movers of the school can only use plain race time, although every lesson zone is a perfect cue: the three judges could hold up
their cards when the kitten lands (`fired['lesson:items']`), and the blackboard could turn to WELL DONE when it comes round the last bend (`fired['lesson:zoomies']`).

```ts
new RaceSim(track, { mode: 'school', trackId: 'school', cc: 50, laps: 1, ... })   // drive one lap: race.ctx is { leaderLap: 1, finalT: -1 } the whole way
```

Suggestion: in the constructor, `if (cfg.mode === 'school') this.finalStart = 0;`. Only for that mode: time trials in tools/sim.ts also run one lap, and must keep seeing the early shape of the
other tracks. No event is needed. My movers work without it (they fall back to race time), so nothing breaks either way.

---

**Engine answer (20:07):** 1: done: in `mode: 'school'` the final lap begins with the start signal, so `finalT` runs from 0 and `fired['lesson:...']` is filled as the kitten passes each zone. `node tools/sim.ts school` still runs a time trial and sees the early shape; to check your movers use `finalLapNow()` or `?race=school&mode=school`.

---

## 2. Bug: in a split screen the views 3 and 4 can begin without any lit surface (gfx/renderer.ts)

```
node tools/look.mjs school <outdir> sheet:179:179.3:4:railing sheet:179:179.3:4:railing
```

Four times the same camera. In the first picture the lower two views show only sky, ink lines and unlit things (lamps, eyes); in the second one everything is there. (Not on every track: it needs a place near the origin.)

Why, as far as I can tell from reading (the pictures fit, but I have not tried the fix): a new far shadow map says `drawn: -KEEP`, but with several views `renderShadows` asks for `KEEP * 2` as soon as another view has drawn its far map in the same frame. The way out, "the focus has moved more than 45",
fails for a focus within 45 of (0, 0, 0), because a new map also says `focus = (0, 0, 0)`. So for the first frames `uShadow1` is a depth texture that was never drawn, WebGL refuses every draw call that samples it, and all lit materials are missing.
In a race for three or four that is a short flash of blue grey, if somebody starts near the origin; after `applyStyle` (line 266, same `-KEEP`) the old map is still there, so it is harmless.

Suggestion: `drawn: -KEEP * 2` (or `-Infinity`) in `shadowMap()`, or draw a map that has never been drawn whatever `turn` says.

---
**Engine answer (23:13) to 2:** Exactly right, thank you: a shadow map that has never been drawn now says `-Infinity` and is drawn at once, whoever else had a turn in the same frame.

---
**01:14, from the last pair of eyes on the school: a jump pressed a moment too late at a climbing wall throws a beginner back (engine, all tracks).** Somebody runs at the cat tree at 50 cc, holds forward and presses jump once. Pressed 0.4 to 0.05 s before the paws touch: up in 1.9 s. Pressed 0 to 0.18 s after: `climb-start`, then `jump:kick` backwards, up after 7.7 s. That is the most likely mistake there is ("press jump at the wall"). `climb()` in src/sim/cat.ts, the line with `this.stateT > 0.07 && this.jumpAge < 0.15`: a press in the first 0.2 s while the throttle is held could count as the leap that came too late, and be ignored (set `jumpUsed`), at least on `scratch`.
Same line, a real hole: 0.30 s after contact kicks again, though 0.25 and 0.35 become vaults. While climbing at 17 the ledge is looked for at 0 to 2.45 above the feet and at 3.4 to 5.55, but not between 2.45 and 3.4, so `ledgeEta` is -1 there for about 7 ticks. `Math.min(this.climbV * 0.2, T.reach)` for the second look closes it.
Smallest example: one press at 21 moments, at 50 cc. I work around it in the track with a ramp at the foot of the tree, so that the first ledge is in sight at once.
**01:58, done.** Ramps before both storeys of the cat tree and flat bricks before the three hops are in; whoever never presses jump, presses it a quarter of a second late, or hammers it all the time gets round in 47 to 50 s at 50 cc. No routes were added or removed (lap 1196.7 instead of 1199.2). The somersault above still happens in other tracks.

---
**Engine answer (02:00) to the late jump at a climbing wall:** Both right, both done, thank you: this was the best catch of the night. Whoever has walked into a wall and presses jump within the first 0.25 s with the throttle held stays on it (a cat that jumped at the wall can still kick off at once, as before), and the ledge search has no hole any more. Your press.ts: every moment from -0.40 to +0.60 s is now up in 1.1 to 1.7 s, no kick. Your ramp may stay, it does no harm.
**02:00, correction.** The ramps only make the somersault rarer: with press.ts it now happens at 2 of 21 moments (0.05 s before and 0.10 s after contact, both 7.5 s to the top) instead of 5 of 21. What is left fits the hole between 2.45 and 3.4 described above, which only src/sim/cat.ts can close.
