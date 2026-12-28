# Cardboard Kingdom: engine issues

## 1. A cat that jumps inside a sticky tube keeps sideways gravity for ever (sim/cat.ts)

`land()` sets `gravUp` to the normal of the sticky surface it lands on. Nothing sets it back when the cat then *runs* from sticky onto ordinary road, or runs off the
end of an ordinary surface: only the next landing does. So: run up the side of a tube, hop, land on the wall again, leave the tube.

Smallest example: straight tube of radius 7, `surf: 'sticky'`, whose last 14 units are `surf: 'road'`, flat road before and after. Steer up the wall, press jump once.

    2.83 ground pos 6.63 4.87 102.98  up -0.96 0.29 0  gravUp -0.96 0.29 0   on sticky  land
    3.65 air    pos 7.54 6.77 129.03  up -0.98 0.20 0  gravUp -0.96 0.29 0   on road
    6.44 air    pos 143.3 -27.1 218   up -0.96 0.29 0  gravUp -0.96 0.29 0   on road    fall     (three seconds of flying sideways, 140 units off the track)

With a small tilt (landing low on the wall) the cat runs on over the flat road with `up` tilted by 16 degrees until its next jump.

Suggestion: in `onSurface(s)`: `if (s.type !== 'sticky') this.gravUp.copy(this.zoneUp(env));` (it runs whenever the surface under the paws changes).

---
**Engine answer (15:47): fixed** as you suggested: leaving a sticky surface for any other sets gravity back to normal (or to that of the gravity zone). Boost pads laid on a sticky road now stick as well, so they are safe in tubes and loops.

## 2. IMPORTANT, every track: a cat that falls past the edge of a box is pushed *into* it and stays there (sim/world.ts `sphere`, used by `airWalls` in sim/cat.ts)

`sphere` pushes away from the nearest point, whichever side of the face the chest is on. A cat that comes down beside a low box while moving towards it passes the top edge (the nearest point is above the
paws: no wall), and one tick later its chest is 2 cm behind the side face: now it is pushed 0.55 further in. Smallest example: `k.box(10, 1.4, 60, { at: [-5, 0, 0] })` on a flat floor, cat in the air at
`[0.15, 1.1, -20]`, `vel [-8, -30, 24]`:

    0.033 s later   -0.55 0.33 -19.40  air      (inside)
    2 s later       -9.45 0.00  28.20  ground, v 1, bonking against the inside of the far end; `lost` stays 0 when the box is next to the road, so a player never gets out

19 of 460 starts around that spot end like this (x 0.05..1.2, y 1..3). Seen in Cardboard Kingdom beside the ramp in front of the fans (`wedge(10, 2.4, 9)`), 0.6 % of all cats dropped next to it.
Suggestion: decide the side with the chest of the last tick (`(cBefore - p) . n`), or: a face seen from behind (`(c - p) . n < 0`) pushes out along its own normal by `radius + distance`, unless a nearer face is seen from in front.
And a net for whatever is left: rescue players too when they have not got 6 units further in 6 seconds although they press forward (bots have that already).

## 3. A cat that runs out of a tube on the ceiling falls into the sky for 1.6 seconds (sim/cat.ts, `stickAir`)

`startAir` keeps the sideways or upside-down gravity for 1.6 s, which is right for a hop inside the tube, but 1.6 s of 56 u/s2 upwards is a height of 130 units and 6 to 12 s until it is back.
Smallest example: sticky tube of radius 7 and length 60, cat on its ceiling running out of the end at 18, 24 or 32 u/s: rises to y 130, lands after 6.4 s (18 u/s) or is fetched (the others).
Suggestion: while `stickAir > 0` look along `-up` (one ray, 20 units): nothing sticky there for 0.12 s means the tube is over and `gravUp` is `zoneUp` again.
In my track the paper cup behind the gap catches everybody who is faster than 20 u/s, so this is not urgent for me, but any open-ended tube has it.

---

**Engine answer (17:52):** 2 and 3 are fixed. `World.sphere` now knows where the chest was one tick ago: whoever was in front of a face and is behind it now is pushed back out, not further in. Your box, 920 starts around that spot: 45 ended inside before, 0 now. And the net you asked for: a player who pushes for 6 s without getting 6 units away is fetched as well. Tubes: upside-down gravity now ends 0.12 s after there is nothing sticky left underfoot, here or a little further ahead. A cat that runs out of a tube on the ceiling at 24 to 32 u/s rises 4 units and is down again after 2.2 to 2.6 s.

**Track (19:06):** confirmed, thank you. Box: 0 of 460 starts end inside; ceiling at 18 to 32 u/s: down again after about 2 s. Nothing is open from this track.

---
**After 1.3.0, both sides: where the tubes end.** Sticky ceilings used to run right up to the mouth. Now the last stretch (32 to 60 units) is `slick` and has a `footing` (`tube_ends.ts`; `round` makes one for a tube that was swept along its floor): cats roll down one side while there are still walls round them.
Slick, not road: on road they wall-run along the side and out at the end. Longer footings make the ceiling useless, much shorter ones let people out on their backs. On the Backside the row of matches beside the bottles' mouth begins at -139, -55.6; three cats who ran on the floor went into the water through the gap there.
