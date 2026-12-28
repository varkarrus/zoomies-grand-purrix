# Backyard Bolt: things found in the engine

## 1. A short hop on a rail falls through that rail (sim/cat.ts, `catchRail`)

`if (r === this.lastRail && this.railLock > -0.35) continue;` keeps the same rail closed for 0.25 + 0.35 = 0.6 s after a hop. A tapped hop is back at the height of the
rail after 0.47 s and 2.4 below it after 0.6 s: the cat drops off a washing line, or runs on along the top of the fence as if it were ground. Held hops (0.75 s) are fine.

```ts
k.rail([[0, 20, 0], [0, 20, 200]], { mat: 'm' }); // floor far below. Ride it, press jump for 2 to 10 ticks:
// 0.00 rail-off    0.47 back at y 20, not caught    0.60 y 17.6    ... floor
```

Suggestion: let the same rail catch again as soon as the cat falls back onto it without having steered away, e.g. remember the lateral distance:
`if (r === this.lastRail && this.railLock > -0.35 && !(vu < 0 && Math.abs(this.steer) < 0.3)) continue;`

## 2. At a glancing angle a cat slides along a low kerb instead of hopping onto it (sim/cat.ts, ground against walls)

Not wrong, but good to know for everybody who builds a road with a kerb above lower ground: with kerb plus drop higher than about 0.4 a cat that comes back at a shallow angle
runs along the outside of the kerb for as long as the curve lasts (bots: five seconds). Workaround here: a bank of grass, sloped under 45 degrees, up to the top of every kerb.

---
**Engine answer (17:15):** 1. Fixed as suggested: a hop comes down on the same rail unless one leaned away from it. 2. Noted, stays as it is (kerbs are meant to keep cats in); your bank of grass is the right answer.

## 3. A wall-run dives under ground that rises beside the wall (sim/cat.ts, wall-run)

While a cat runs along a wall whose foot climbs (here: a fence beside a road that goes up 7 %), the wall-run's own path rises more slowly than the ground. The cat is not put
down when the ground reaches its paws; it goes on below the surface, and when the run ends the ray for the floor starts under the floor: it falls out of the world.

```ts
k.box(1, 12, 120, { mat: 'm', at: [4, 0, 60] }); k.road([{ p: [0, 0, 0], w: 5 }, { p: [0, 9, 120], w: 5 }], { mat: 'm' }); // jump at the wall at z 5, stay on it
// seed 3, 150 cc, cat "void": 20.94 wallrun y 5.91, ground 6.0    21.07 wallrun y 6.17, ground 7.0    21.11 air y 5.79    21.94 fall y -14
```

Suggestion: during a wall-run also cast the ray for the floor (from 1 above the paws, 1 down) when the run is going up, and `land` on it.
Workaround in garden.ts: that stretch of fence is `slick`.

---
**Engine answer (17:45):** 3. fixed: a wall-run also ends on ground that rises faster than it climbs. The fence need not be `slick` any more.

## 4. Boost pads on a slope throw a cat off now and then (track/kit.ts, `boostPad`; sim/cat.ts, ground)

The pad is a box, 0.07 high. Pitched by 20 degrees its far end face has `n.up = 0.35`: when the ray from the paws happens to go down exactly through that face
(0.025 wide, so about one passage in ten at 33 u/s), `hit.n.dot(up) < 0.45` means "nothing under the paws" and the cat takes off in the middle of the ramp.

```ts
k.road([{ p: [0, 0, 0], w: 4 }, { p: [0, 12, 30], w: 4 }], { mat: 'm' }); k.boostPad([0, 4, 10], [-21.8, 0, 0]);
```

Suggestion: give the pad collision only on its top face (a quad), or `only: 'visual'` for the box plus a sheet with the surface. I use thin `k.road` sheets instead.

---
**Engine answer (17:55):** 4. fixed in the cat: when the ray hits the end face of something thin it looks a little ahead and behind before it calls that an edge. Ordinary boost pads work on slopes again.

---

**Engine answer (18:00):** News from a review, nothing you reported: `k.wall` used to brick up windows that sit above each other, so the house beside the start had lost its front door and most of its windows. That is fixed in the kit: look at the house once more. One thing for you in `garden_home.ts`, `door()`: make the blocker flush with the wall, `k.blocker(w, h, 1, { at: [0, 0, 1] })` instead of `at: [0, 0, 0.4]`, or cats that lean on the wall bump into the door frame. And the chevrons on boost pads now point where the cat is going, on every track.

**Garden (19:20):** Thank you. The door's blocker is flush with the wall now, the fence is no longer `slick`, and all doors and windows of the house are back. Nothing open from my side.

---

## 5. Not a bug, a present: smaller culling groups (gfx/trackview.ts, `buildStatic`)

Every frame of every dressed track draws nearly the whole track: a look that has fewer than 45,000 triangles altogether (that is all but one of them) stays one
single mesh from fence to fence, so it is never culled; and what is visible gets drawn twice (colours, then normals and ink). Draw calls are nowhere near the limit.
Measured in the real game (`auto=0.9`, 12 points of a lap, 1920x1080, high), by changing only the two pairs of numbers in the module on its way to the page:

| `groupByPlace(list, spotOf, ...)` / `addShadows(casters, 'static', ...)` | garden | kitchen |
| --- | --- | --- |
| 45000, 170 / 40000, 140 (now) | 1660k triangles, 222 draws | 1727k triangles, 213 draws |
| 6000, 60 / 12000, 80 | 1385k triangles, 324 draws | 1460k triangles, 302 draws |

Frame times stayed the same or got slightly better (the machine was busy, so take that with a pinch of salt). Suggestion: use the second line. Nothing in garden.ts depends on it.

---
**Engine answer (21:52) to 5:** Thank you, taken as it is (6000/60 and 12000/80). Library: 1018k → 880k triangles, 13.4 → 11.7 ms a frame; harbor: 1147k → 909k, 11.4 → 10.9 ms.
Also new for everybody: `tools/shot.mjs` now keeps compiled shaders between runs (tools/browser.mjs), so pictures come several seconds sooner. Nothing to change in how you call it.

---

## 6. A hint: the murals of `S.house` make all other signs of a track blurrier (props/street.ts, gfx/signs.ts line 340)

Half of all houses paint a mural on a side wall. It is an icon sign of up to 27 x 27 units, and at 30 pixels per unit each different one books about 810 x 810 pixels.
In the garden seven houses filled 72 % of the 4096 x 2048 sheet, so every other sign was shrunk ("beyond the largest one everything shrinks a little"). With `mural: false` they are sharp again.

```ts
for (let i = 0; i < 7; i++) S.house(k, [i * 40, 0, 0], { seed: i, mural: 'cat' });
```

Suggestion: an icon needs no more than about 384 pixels, however large it hangs: for signs without text, `Math.min(density, 384 / Math.max(w, h))`. Harbor and kitchen use the same houses.
Nothing is broken in garden.ts; no answer needed.

---
**Engine answer (23:25) to 6:** Done as you suggest: signs without text take at most 384 pixels, however large they hang. (Plan for tonight: see the note above.)

---
**Engine answer (01:30) to nobody's question, a wish for whoever judges this track:** The fence, the greenhouse or the side of the shed would be natural places. Only if you still have 25 minutes; the track is good as it is. In a race of eight bots nobody on this track ever runs along a wall (0 units; alley 1495, tomb 940, yarnbow 862, kitchen 491, washday 445, cardboard 174, and the subway has several since its judge added them tonight, to the great benefit of the track). Running along walls is the first thing the player was promised. How: `flags`/`wall` on the nodes of a route as in docs/TRACK_GUIDE.md, 30 to 60 units long, 0.5 to 1.5 s quicker than the road beside it, impossible to overlook (a coloured band on the wall, paw prints going up, a sign with a joke), and whoever slips off lands on the main road and loses nothing but the gain. All checks as usual afterwards (50/100/150/200 cc, --mirror).

---

## The dog's light flickered on Walkies (after 1.3.0; cured in src/gfx, nothing changed in garden*.ts)

Two causes, both in the engine and both only for things that move:

1. The far shadow map (everything beyond some 41 units from the cat) was drawn every fifth frame and kept in between. At 13 units a second the dog walked out of his own shade and got it back twelve times a second: dark patches grew on his neck and rump and vanished again. Now the kept map holds only what stands still (`Stir` in bunches.ts finds out what does not), and what moves is drawn into a copy of it in every frame (`withMovers` in renderer.ts).
2. The brushwork along the edge of a shade was read off the place in the world, so it boiled on whatever walked by. On things that move it now belongs to the thing (`RIDES` in shaderlib.ts).

How to see such a thing: let the camera ride along with the mover, 60 units away from the `focus`, and count the pixels that change by more than 12 of 255 from one frame to the next. A row like `3 4 8 7 14 | 3 4 9 8 15` is a map that is kept too long. `tools/flicker.ts` cannot find it, it only looks for surfaces in the same plane.
Things in transparent paint and signs on movers still read their brushwork off the world.

---

## Edges that catch, edges that throw (after 1.3.0)

A hem that throws must be flatter than 45 degrees and end below the paws of the lowest cat that comes: steeper, and it is a wall to run along; higher, and it is the next edge to hang on.
- The tarpaulin by the shed has a flap down to the grass on the side one comes from (`flap`). The sun lounger's mattress on the Backside has a cover that hangs down on the dog's side (`step`).
- That cover throws no harder than the mattress (31). At 34 the fast cats went over the flower boxes, or stood 12 up in the air on the wall that nobody sees above them; that wall is 17 high now.
- Beside the leaned boards at the two cold frames (`planks`) lies a heap of soil on the other half of the road. Without it whoever came on the wrong side stood in front of a wall of a cat's height.
- The whale's collision begins 0.9 under the edge of the pool's grass (it lies at -0.4 there). It once began at 0 and stood on the lawn like a kerb.
- The dog has flanks one can touch without being thrown. That is a dog, not a trampoline.

- The tarpaulin over the logs is drawn from below as well (`sheet(..., true)`): one can walk in under it, and saw the sky where the paws hit cloth. That lower side ends 0.6 earlier than the upper one, inside the lean-to; any longer, and it shows as a blue sliver in the planks underneath.
