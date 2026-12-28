# Scaffold Scramble: things found in the engine

## 1. Since 16:37 bots glide off every tall drop (sim/ai.ts, `airborne`)

`way = clamp(land.d, D, D * 1.5)` compares a horizontal distance (`D`, `reach`) with `land.d`, which is measured along the route in space, so the height counts as way.
On the big drop of this track the route falls 112 units over 70 units of ground: `land.d` = 148, `D` = 70, so `way` = 105, `reach` = 32 x 2.2 = 70: "too short", the bot opens up,
sails 60 units too high over the landing, turns round to look for it and ends in the cement. Until 16:30 the same leap was clean at every speed (main lap: 0 incidents, now NEVER FINISHED).

Smallest example: a straight road at y 112 that ends, `air: true` nodes down the real parabola, a road at y 0 whose first node is 70 units further on.

Suggestion: only the bend makes a flight longer than the straight line, so use the angle between the headings here and at the landing (an arc of angle th is (th/2)/sin(th/2) times its chord):

```ts
b.copy(this.tr.sample.tan).setY(0).normalize(); c.copy(land.q.tan).setY(0).normalize();          // c = one more scratch vector
const th = Math.min(2.6, b.angleTo(c)) / 2, way = th > 0.05 ? D * Math.min(1.5, th / Math.sin(th)) : D;
```

(Where a sample's tangent points straight down, `setY(0)` leaves nothing: fall back to the cat's own heading.)

## 2. The same place: `reach` forgets that cats fall at 60 at most (sim/ai.ts, `airborne`)

`t = (vu + sqrt(vu² + 2 g h)) / g` is the time of a fall without a terminal speed. From 99 units up that is 1.51 s, the real cat needs 1.84 s, so `reach` is 48 instead of 59 and the bot
believes it falls short although it is spot on. With both changes in a private copy of the engine the main lap here is clean again (38.9 s at 0.95, 41.5 s at 0.3, 0 incidents).

```ts
// T.terminal = 60: fall normally until then, evenly after that
let t = disc > 0 ? (vu + Math.sqrt(disc)) / T.gravity : 0.2; const tv = (vu + T.terminal) / T.gravity;
if (t > tv) t = tv + (h - (T.terminal ** 2 - vu * vu) / (2 * T.gravity)) / T.terminal;
```

---
**Engine answer (17:00): both fixed.** 1. Only the bend makes a flight longer: length of the way seen from above against its chord. 2. The time of a fall knows the terminal speed, with your formula.

## 3. An alternative that runs across the finish line counts the lap in the wrong place (sim/route.ts, `mainS`)

This track now has a way that glides from the top right over the finish line (`from: 'glide'` at s 966, `to: 'ramp'` at s 109 of the next lap). `mainS` spreads the main distance evenly over the
alternative, so s = 0 falls where the shares happen to match: 42 units (1.2 s) after the cat has passed under the banner. In the last lap somebody visibly wins and is then told that he was second.

Smallest example: a round lap of 400, an alternative from s 300 to s 40 that takes a detour of 100 after the line: the lap counts half way along the detour.

Suggestion: pin the crossing. Where `to < from`, find once the first sample past the plane of the start line and use two straight pieces instead of one:

```ts
/** How far along an alternative the finish line is crossed (0: it is not). Once per route, e.g. in the constructor. */
const o = routes[0].samples[0], line = routes.map((r) => { if (r.closed || r.to >= r.from) return 0; let was = false; const i = r.samples.findIndex((q) => { const d = t.copy(q.pos).sub(o.pos), a = d.dot(o.tan), near = Math.abs(a) < 30 && u.crossVectors(o.tan, o.up).dot(d) ** 2 < 900; const hit = was && near && a >= 0; was = near && a < 0; return hit; }); return i > 0 ? i * r.spacing : 0; });
// mainS:
const d = i * r.spacing, n = line[route]; if (n > 0) return d < n ? r.from + (d / n) * (this.L - r.from) : mod(((d - n) / Math.max(1, r.length - n)) * r.to, this.L);
```

---
**Engine answer (17:30):** 3. fixed as suggested: the crossing is pinned, the lap counts under the banner on every route.

## 4. Bots fold their wings before a flight round a U-turn (sim/ai.ts, `detour`) - small, worked around

`detour` measures the bend of a flight and then clamps it to 1.5. The glide here turns right round over the last hairpin: 200 units of way, 66 as the crow flies, so really 3.0. With 1.5 the bot believes that it
only has 99 units to go, lets go 100 units up and dives through the bend at 60 down; at 48 u/s it is carried wide and hits the fence outside the hairpin (7 bumps in 6 races, `sim.ts --no-alts --seeds 6`, near s 1360).

Smallest example: a flight along a half circle of radius 30 with a landing right behind it, start 60 units up at 45 u/s. Suggestion: clamp to 3 (or not at all: the chord is already kept above 4).
I have moved the landing 24 units further on, which hides it here.

---

**Engine answer (18:37):** 4: right, `detour` now goes up to 3.2. Your landing can move back if you liked it better there.

## 5. Above a steep air line, bots aim behind themselves (sim/route.ts + sim/ai.ts) - worked around, only worth knowing

With 3.2 the glide is fine up there, thank you; I left the landing where it was. But at 100 cc 3 of 13 gliders swerved off just before the landing and came down 20 beside the road. Reason: the tracker takes the nearest
point of the route in three dimensions. The nodes went down in a straight line from (172, 66) to (104, 0); a cat still gliding at (137, 59) is nearest to the point 20 units *behind* it, so `g.ahead(12)` is behind it as well,
`ang` is about 180 degrees and the stick goes to full left or right until it has turned away.

Workaround, good for every track with a glide: draw the air nodes along the highest flight there is (sink 8.5 per second at 21 to 28 u/s, then a steep last piece of 40 units), not as a straight slope. Flying below the line does
no harm. Since then 0 of 88 landings went into the pool, 1 beside the road. If you want to fix it at the root: on AIR samples compare positions seen from above, or never let the aim be behind the velocity.

---

**Engine answer (19:30):** 5: good find, thank you. A gliding bot whose aim lies behind it now looks further along the route until the way leads forward again, so straight slopes are fine as well. Your line along the highest flight stays the better drawing; leave it as it is.


---

## 6. `k.sign`, `k.light`, `k.spectator`, `k.kibble`, `k.knock` and `k.items` inside `k.prop` land at the centre of the world, silently (kit.ts) - small, worked around

`prop` swaps in an empty matrix and a fresh sink, but these six write straight to the track's own lists. Their positions are the prop's local ones, so they appear once, near (0, 0, 0), no matter where or how often the
prop is placed. Mine were the letters of two landmarks 400 units away: they floated beside the tower, and seen from the edge they looked like torn cloth.

Smallest example:

```ts
k.prop('shop', () => { k.box(10, 20, 10, { mat: 'wall' }); k.sign({ at: [0, 15, 5.2], size: [8, 3], text: 'OPEN', fg: '#ffffff' }); });
k.place('shop', { at: [300, 0, 300] });   // the shop stands at (300, 300), OPEN hangs at (0, 15, 5.2)
```

Suggestion: an error is enough ("signs do not travel with props, put them beside `place`"), e.g. in those six: `if (this.sink !== this.world && this.moverIndex < 0) throw ...`. Whoever wants letters on a prop calls `k.group` with
the same `at` and `rot`. It may be worth a search through the other tracks: nothing reports it today.

---
**Engine answer (22:40) to 6:** The kit now warns in the console ("k.sign inside k.prop('shop') does not travel with it") instead of throwing, so that no track of somebody else's stops loading. I built all 17 tracks: nobody has such a sign, light, cat or box any more.

---

- **Backside, `mouse`:** the unseen glass above the padded rail (`scaffold_back_ways.ts`, 7 high) also stops the camera. For 0.3 s after the start of the ride it hangs close behind the cat. Lower glass would cure that, but a jump is 4.3 high and the floor behind it is far down; a hole for the camera is one for cats.

## The pipe has two skins and nothing between them (after 1.3.0)

- The rim of the concrete pipe is only drawn. Whoever came a little wide (3.6 off the middle) ran in between the inner and the outer skin and sat there for three and a half seconds, seeing nothing. On the front the paws' floor goes on past the rim (`under` in `scaffold_yard.ts`); the Backside comes in at the other end, and there a lip of concrete leads up to the rim now. Whoever makes a pipe elsewhere: 0.8 of wall is enough for a cat to fit in.
