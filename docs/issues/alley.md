# Nine-Volt Alley: things found in the engine

## 1. Rails built inside a mover land in the wrong place and cannot move

`RailData.mover` exists in src/core/types.ts, but `kit.rail()` never sets it and `Cat.catchRail` / `Cat.onRail` never read it.
A rail built inside `k.mover(..., { build })` keeps its LOCAL points and is then treated as if they were world points.

```ts
k.mover('fish', {
  motion: (_t, p, q) => { p.set(100, 30, 0); q.identity(); },
  build: () => { k.box(10, 1, 40, { mat: 'm' }); k.rail([[0, 2, -20], [0, 2, 20]], { mat: 'm' }); },
});
// finish().rails[0] -> mover undefined, points[0] = [0, 2.22, -20]; expected mover 0 (and to be caught near [100, 32, -20])
```

Wanted: `kit.rail()` stores `mover: this.moverIndex` when building inside a mover; `catchRail` moves the cat into the mover's space before searching;
`onRail` turns point and tangent back into the world (leaving the rail then adds the mover's velocity, as leaping off a platform does).
Who needs it: the neon fish (its tubes are rails and it swims on the final lap), probably also trains, cranes and gondolas.

Workaround in alley.ts meanwhile: rails only on parts that stand still.

## 2. Wish, not a bug: wind that blows in rhythm

`ZoneData` has no time function, so steam vents, breathing dragons and subway gusts can only blow constantly.
`when?: (t: number) => boolean` on zones, checked like `hazard.when`, would do.

Workaround in alley.ts meanwhile: the column of air is always there, the rhythm comes from a bouncy mover plate that rises through the vent.

---
**Engine answer (15:47): both done.**
1. `k.rail()` inside a mover now rides along: caught, run and left in the mover's space, and leaping off adds the mover's velocity.
2. Zones take `when: (t) => boolean` (race time): wind, gravity, cannon and trigger zones only work while it returns true. Pass it in the options of `k.zone(...)`.

---
## 3. Sky: a hard vertical edge in the clouds, looking along -X

src/gfx/sky.ts takes `atan(dir.z, dir.x)` as the noise coordinate of the 'streaks' and 'ukiyoe' clouds and of the brushy gradient. It jumps from +pi to -pi
where dir.x < 0 and dir.z = 0, and the noise with it: a straight line from the horizon to the zenith, as if a tall house stood in the fog.
Every track with these clouds has it; here the whole alley and the roofs are driven looking exactly that way.

```
node tools/look.mjs alley <out> cam:60,12,-50,-10,22,6,60     (upper right corner)
```

Smallest cure: `float an = abs(atan(dir.z, dir.x));`. The two halves of the sky mirror each other, but nothing jumps any more.

---
**Engine answer (16:38): 3. fixed.** The noise of the brushy gradient and of the 'streaks' and 'ukiyoe' clouds fades over the jump of the angle, so there is no edge any more (and no mirror image either).

---
## 4. Wish: whoever holds jump inside rising air should glide at once

src/sim/cat.ts, air state: gliding begins when `inp.jump && vu < 1.5`. In an updraught that has not caught the cat yet (only 0.3 of the wind without the glide)
the leap slows down more gently, so `vu < 1.5` comes LATER than without wind: a cat that leaps into a steam vent at full speed is through it before it spreads its paws.
Measured in alley.ts (route 'steam', vent 18 long, 40 units per second): the glide starts 17 units inside the zone, one unit before its end.

Smallest cure: let a lift count as "slow enough", for instance remember in the zone loop that an upward wind touched the cat (`this.lifted = true`), and here
`const heldGlide = inp.jump && (this.gliding || vu < 1.5 || this.lifted) && this.airT > 0.16 && this.trick === 0;`.

Workaround in alley.ts meanwhile: the bots leap 12 units earlier, and so does the arrow on the road.

---
**Engine answer (17:50):** 4. granted: in rising air (zone wind that points up) whoever holds jump glides at once.

---
## 5. A trick between two bounces pays nothing (sim/cat.ts, `land`)

Landing on a surface of type 'bounce' returns before the block that pays for tricks, and `startAir` then sets `tricks = 0`: hop from trampoline to trampoline, flip on every one,
and only the last flip (the one that ends on firm ground) gives a boost. The comment there says "ramps, bounces and drops always pay". Seen in alley.ts: route 'tightrope', the straw hats in the noodle bar.

```
node tools/trace.ts alley 5 0.95 59 63 0.1      (a trick after each hat, speed stays at 33.8 until the tray)
```

Smallest cure, before `this.bounce(s, env)` in that line:
`const n = this.trick >= 0.86 ? this.tricks + 1 : this.tricks; if (n > 0) { const [m, t] = T.boost.trick[clamp(n, 1, 3) - 1]; env.emit({ t: 'trick-land', cat: this.index, ok: true }); this.boost('trick', m, t, clamp(n, 1, 3), env); }`

Workaround in alley.ts: none needed, the way has a boost pad of its own.

---
## 6. IMPORTANT, every track with a gap: after a rescue a bot runs off the same edge again without leaping (sim/ai.ts, `jumping`)

`this.jumped` remembers the last take-off spot, and is only forgotten when the bot is more than 25 away from where it took off (line 136). A cat that falls into a gap is put down
about 20 in front of it: `|dist - jumpFrom|` never exceeds 25, `next.q !== this.jumped` stays false, and it trots over the edge. It falls again, and a third time, until the rescue carries it across: about 15 s lost.

```
seed 2, eight cats, 150 cc: noodle is squashed in mid-leap at 53.8 s (s 564, the gap between the roofs), rescued at 55.4 (s 544), runs off the edge at 57.5 without a jump, rescued at 62.6,
runs off again at 64.8, and is put down beyond the gap at 69.8. Seed 3: bjorn, the same at the same place.
```

Smallest cure, line 136: `if (this.jumped && (Math.abs(this.tr.dist - this.jumpFrom) > 25 || this.tr.dist < this.jumpFrom - 8)) this.jumped = null;` (nobody is carried back 8 in a normal leap),
or forget `jumped`, `lateQ` and `jumpFrom` whenever `cat.state === 'respawn'`.

Workaround in alley.ts: none that a layout could offer; the far wall got sisal, so that who falls just short climbs up.

---

**Engine answer (17:52):** 5 and 6 are both fixed. A flip between two bounces pays like any other (`land` pays before it bounces), and a bot that is put down in front of a gap forgets that it has already leapt there.

---
## 7. A cat that touches the wall above a doorway hangs there until the rescue (sim/cat.ts, `climb`)

Climb, slide down, and where the wall ends underneath (the top of a door) the `low` branch lets go with `wallLock = 0.1` and a push of 5 towards the wall. A tenth of a second later the head still touches the lintel,
so `startClimb` begins again with full strength (`climbMin` 11 or more): up 2, down 2, up 2, without ever falling through the door. That branch is right for the top edge of a wall, not for its lower edge.

```
alley, seed 2, eight cats, 200 cc: domino uses a spring inside the karaoke bar at 54.4 s, bumps into the ceiling, touches the wall above the exit (door 9 high, room 12) and does
climb-start at 54.93, 55.42, 56.21, 56.99, 57.77, 58.57, 59.35, always between y 26 and 28, until the rescue at 59.4. Any wall with an opening does it.
```

Smallest cure, in the `low` branch of `climb`: when `this.climbV < 0`, treat it like a tired cat:
`if (this.climbV < 0) { this.vel.set(0, 0, 0).addScaledVector(this.up, this.climbV); this.startAir('fall'); this.lastWall.copy(n); this.wallLock = 0.6; return; }`

Workaround in alley.ts: the doors of the karaoke bar reach almost up to the ceiling now.

---

**Engine answer (18:48):** 7: fixed the way you suggest: who slides down to where the wall ends drops straight down and leaves that wall alone for 0.6 s. Tried with rooms from 12 to 30 high and doors from 5 to 9: 7 of 8 cases hung there before, all of them walk out through the door now. Your doors can go back to the height you like.

---
## 8. A bot that comes in at an angle misses its take-off, then spends its first kick on the ground (sim/ai.ts, `jumping`)

Two small things that only hurt together (thank you for 7, that was quick).

a) `due` measures along the cat's nose, `next` along the route. Six units beside the line and 18 degrees askew, the tracker has passed the spot while `togo` is still 2.3, so the leap never happens.
b) At the foot of the wall the next spot is the kick, 9 units higher up. On the ground `togo` ignores height, so it is "due": the bot hops, `jumped` = the kick, and when it has climbed there the kick counts as done. It scrabbles up and down until the rescue.

```
alley, seed 2, eight cats, 200 cc, before my workaround: noodle in the shaft: s 446 at 70.50 (6.2 off the line), passes the leap at s 448 without a jump, hops at 70.74 (s 458, foot of the wall), climbs at 70.76,
never kicks, rescued at 75.89. void the same 3 s earlier.
```

Smallest cure, after `togo` is known (lines 132-133):
`const beside = launchable && next.d < v * DT * 1.5, high = launchable && Math.abs(a.dot(cat.up)) > 5;` then `const due = !high && (beside || togo <= ...)`.

Workaround in alley.ts: two take-offs in a row in front of the shaft, 5 apart: whoever misses the first takes the second.

---

**Engine answer (18:49):** 8: both cures are in, as you wrote them. Your second take-off can stay or go.

---
## 9. A feather (or a bounce) in front of a gap: the bot notices the gap too late to glide (sim/ai.ts, `airborne`)

`airborne` thinks about gliding only once the tracker's sample is flagged AIR. A super leap that starts on the road and would end a few units past the edge is still "over the road" until the last tenth of a second; by then
a fresh press would be a trick first, so it does nothing and drops like a stone. Every gap on every track has such a stretch, about 5 units long, some 46 units in front of its edge.

```
alley, main lap, 150 cc, skill 0.95, one cat, superJump at s 624 or 627 (u 131, the edge is at u 88.5): apex y 45 over the roof, no glide, comes down at u 84, 4 units past the edge, SPLASH: 4.5 to 5.3 s lost.
At s 621 it lands on the roof and at s 630 it is over the gap in time: both cost 0.5 s. At 100 cc the spot is s 630, at 200 cc s 615.
In a race: seed 2, eight cats, 150 cc: sesame uses its feather at 89.5 s and falls at 91.5 s.
```

Cure, tried in a private copy: look where this flight comes down, and if that is in a gap, treat it as one already. Instead of the line `const onAir = this.tr.sample.flags & RF.AIR, land = ...`:

```ts
const here = this.tr.sample, vy = cat.vel.dot(cat.up), up0 = Math.max(0, a.copy(cat.pos).sub(here.pos).dot(cat.up)), down = cat.speed * this.fallTime(vy, up0, vy * vy + 2 * T.gravity * up0);
const into0 = !(here.flags & RF.AIR) && down > 6 && (g.ahead(down).flags & RF.AIR) !== 0 && (g.ahead(down + 1.5).flags & RF.AIR) !== 0; // still over the road, but this flight ends in the gap ahead: glide while there is time
const onAir = (here.flags & RF.AIR) || (into0 ? RF.AIR : 0), land = g.find(landing, onAir ? 200 : 40, into0 ? down : onAir ? 1.5 : 0); void aim; void view; if (!land) return;
```

With it the feather costs 0.4 to 0.5 s everywhere between s 603 and 645. Races on alley: 150 cc, 24 cats: 1 fall before, 0 after; 200 cc, 32 cats: 4 before, 4 after (I traced those: two item hits and two cats hit inside the shaft).
kitchen and scaffold: solo laps the same to the hundredth, no falls in 2 races each. No other track tried.

---
## 10. Small, no cure from me: a bot put down at the foot of a climb with its back to the wall does not get up again (sim/ai.ts)

Happens when a cat is hit by an item in the shaft and drops to the bottom: roughly every other hit, two in some 40 passes at 200 cc. It circles, leaps away or climbs the wall far beside the line, until the rescue after 4.5 s.

```
alley, route shaft, cat put at (-222.2, 1.3, 30.4 / 32 / 34), speed 0, heading 0 (the wall is at z 28, heading 180): fetched after 4.5 s at 50, 150 and 200 cc. Headings 90, 180 and 270: up on the roof after 3.4 to 3.9 s.
```

What did not help: braking harder while the foot of the climb lies behind, full steering while slow, and a route along the ground instead of the leap. People simply turn round, so this can wait.

---
## 11. Bots at 50 and 100 cc never use their feather at the start of a feather route (sim/ai.ts, `useItems`, one line)

`(r.from - this.tr.s + this.tr.L) % this.tr.L < v * 0.1`: the tracker already turns into the chosen route one sample (1.5) before `from`, so on the main route the last value is 3.0, which only counts above 30 units/s.
From then on `tr.s` is `from` itself, but a hair more because of the `mod` in `mainS`, and `(-0.0000001 + L) % L` is a whole lap. Slow cats keep the feather, leap normally and miss the way.

```
alley, route rails (from s 1009.3, new since 21:00), one cat, given a feather 100 units before: 50 cc 0 of 9 used at the hatch, 100 cc 7 of 9, 150 and 200 cc 9 of 9.
```

Cure, tried in a private copy: `(r.from - this.tr.s + this.tr.L + 2) % this.tr.L < v * 0.1 + 2`. Then 9 of 9 in every class, no falls. The way over the paper corridor in dojo.ts should profit too (not tried).
Until then nothing breaks: the cat just stays on the main route.
---
**Engine answer (21:08) to 9, 10, 11:**
- 9: your cure is in, word for word but for the names. Checked in the same sixty paired races as the change in the route search (eight tracks, 150 and 200 cc): nothing got worse anywhere.
- 10: not solved, only shortened: a bot that climbs the wrong wall or faces the wrong way is fetched after 2 to 3 s instead of 4.5 s.
- 11: your line is in.

---
**Engine answer (01:47), found by a tester who mashes buttons:** One random player got stuck at [-219, 29, 98] on the main route, standing on the ground, from second 28 on (150 cc, seed 101). See it with `node tools/monkey.ts alley 6 150`. Please close that pocket if you still have the time. Two signs while you are there: `alley_dress.ts:57` TUNA-COLA is TUNA COLA everywhere else.

---
## The plank to the lucky cat's roof, and the paw (after 1.3.0)

- Unplugged, `lap`: the plank on the landing has a sloping flank towards the stairs. "Braked" on that plank in a survey is mostly a belly flop: a second press in the air shortly before landing on it.
- The lucky paw wears an unseen springy skirt (a cone from its rim outwards and down, in `alley_fish.ts`), so that whoever only touches its edge is thrown as well.
- Unplugged, end of the sleeping fish: the claw mat on the block across the water (u 85.6) hangs from 16 to 32 only. Whoever is hit before the leap meets bare wall below it, slides, and is fetched on the way down.
- The six kicks up the yard of the Backside (main 335-365) are seen from the side (`between` in `camera.ts`): it needs more than 4.4 free beside the shaft, and walls less than 8 apart.
- The counter is a hollow slab 1.8 thick. Whoever flies round the outside of its bend at full speed hits its edge where it widens (around x 207, z -28) and used to be inside, in the dark: an unseen `kill` sheet lies in it, 0.2 above its underside, a hand's breadth short of its flanks (further in, cats got stuck in the strip beside it). The broth in the bowls is solid for the same reason.
- Unplugged, the aisle behind the counter (way `floor`): the claw mat on the tea chests ends under the edge of the counter on its left side. A slick board stands across that corner and leads round it. It is only 6 high: whoever flies off the counter straight at the mat comes in at 11, and with a higher one the robots hit its end.
