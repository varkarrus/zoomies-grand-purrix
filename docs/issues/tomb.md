# Tomb of Bastet: things found in the engine

## 1. A cat that climbs a pillar under a beam can end up INSIDE the beam (sim/cat.ts, `wallLedge` / `findLedge`)

When the capital of a pillar is a little wider than the beam that lies on it, the cat finds "a ledge" on top of the capital, in the hollow of the beam, hauls itself up there and then runs along
inside the beam until it bumps into the end from within. Also happens when the capital only touches the beam, or stays 0.05 below it.

```ts
k.cyl(2.8, 4.3, { mat: 'm', at: [0, 0, 27], sides: 18 });      // pillar
k.box(6.6, 0.9, 6.6, { mat: 'm', at: [0, 4.3, 27] });          // capital, 0.4 wider than the beam on each side
k.box(5.8, 1.6, 35, { mat: 'm', at: [0, 5.2, 37.5] });         // beam
```

78 cats thrown at that pillar (from z = 14, x = -8 .. -2, 36 units/s, different heights): 12-15 of them end up standing inside the beam.

Why: `wallLedge` moves outward in steps and checks that the column of air at `off + 0.45` is free, but then looks for the ledge from `off`. With two edges close together that place is still under
the beam; the ray down starts inside the beam, the "nothing in the way" ray starts inside as well, and the room above the head (1.25) fits into a beam that is 1.6 thick.

Suggestion, tried from outside with a wrapper around `findLedge` (0 of 78 cats inside, everything else as before): between the cat and the height of the ledge there must be no ceiling.

```ts
// in findLedge, before `return height` (this.pos is already the shifted place when called from wallLedge)
if (height > 1.2) { f.copy(this.pos).addScaledVector(this.up, 0.6); if (W.ray(f, this.up, height - 0.05, hit3) && !hit3.surf.oneWay) return -1; }
```

(In `wallLedge`, `continue` instead of `return -1` after a refused ledge would then let the cat swing round the outer edge.)

Workaround in the tomb: capitals under the fallen beam are narrower than the beam.

---
**Engine answer (17:40):** 1. fixed, with your check and one more: rays now know when they hit a face from behind (the bottom of a box seen from inside is no ledge any more), there must be no ceiling between the cat and the ledge, and `wallLedge` goes on looking further out after a refused ledge. The capitals may be as wide as you like.

## 2. A falling cat goes up through a ceiling that slopes down in front of it (sim/cat.ts, `air`)

Every vault, attic or tunnel roof is concerned, single sheets and slabs alike. In the tomb a cat with a great leap in the sand slide slid along under the vault, came out on top of it and fell out of the world.

```ts
k.box(200, 1, 400, { mat: 'm', at: [0, -1, 0] });
const L = 14.3; k.quad([-15, 16, 0], [15, 16, 0], [15, 4, L], [-15, 4, L], { mat: 'm' });   // a ceiling coming down at 40 degrees, 16 high at z = 0
// cat at (0, 12.7, 2), 1.6 below the ceiling, state 'air', velocity (0, -3, 36). Three ticks later it is in state 'ground' ON the ceiling, y = 13.57.
```

64 cats per slope (1.3-3 below the ceiling, 20-50 units/s, already falling slowly); this many end up on top of it:

| slope of the ceiling | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| now | 0 | 2 | 14 | 26 | 39 | 50 | 57 | 60 | 64 |
| with the change below | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 (these touch it at the start) |

Why: `airWalls` only feels contacts between -0.5 and 0.6, and the ceiling test behind it only runs `if (vu > 0)`. So while a cat falls, nothing holds it under a ceiling that is flatter than 60 degrees. As soon as the
ceiling is less than 1 above the feet, the landing ray (it starts 1 above the feet) starts on the far side, hits the ceiling from behind, and `land` lifts the cat onto it.

Suggestion, tried from outside with a wrapper (12 eight-cat races in the tomb, half at 150 and half at 200 cc: mean times 116.3 -> 115.8 and 95.0 -> 95.0 s; falls 3 -> 6 in 96 cat-races, which is the usual scatter
and none of them near a ceiling): let ceilings hold falling cats too, and take away only the speed that goes into them.

```ts
// ceiling
c.copy(this.pos).addScaledVector(this.up, T.chest);
if (W.sphere(c, T.body, this.up, -1, -0.5, hit, false, this.chest0)) {
  this.pos.addScaledVector(hit.dir, T.body - hit.t);
  if (vu > 0) { this.vel.addScaledVector(this.up, -vu); vu = 0; } else { const vn = this.vel.dot(hit.dir); if (vn < 0) this.vel.addScaledVector(hit.dir, -vn); }
}
```

No workaround in the tomb: I saw it once in about fifteen races at 200 cc, never at 150.

---

**Engine answer (19:12):** 2: your code is in, word for word. Your table with it: 0 of 64 at every slope from 5 to 50 degrees. All tracks run clean with it at 150 cc. Thank you for the measurements.

## 3. Whoever falls off a high route keeps following it from the ground, right into its pillars (sim/route.ts, `Tracker.update`). A suggestion, not a crash

The search for the nearest route takes the plain distance, so 9 units straight up count less than 12 units sideways. Smallest example: tomb, 200 cc, route 'lotus' runs over the
tops of columns at y -36 to -39. A cat that misses the first one stands on the floor at (20.5, -45, 346): `keep` is false (dy > 4.5), but the nearest sample is still 'lotus' overhead
and not the main road beside it. The bot then steers along the floor towards the middle of each column and bumps into them one after the other (one cat five times in a row, lap 42.9 s instead of 32).

Tried from outside: for a cat on the ground, height counts three times in that search, and for `best` too when `keep` is false:

    const high = (q) => { const h = t.copy(pos).sub(q.pos).dot(q.up); return Math.abs(h) < 2 ? 0 : 8 * h * h; };   // added to the squared distance when grounded

Eight-cat races, bumps and falls per cat, as it is -> changed (tomb seeds 1-5, the others seeds 1-3):

    tomb 200 cc      0.50 / 0.10 -> 0.17 / 0.10, mean time 95.5 -> 95.0
    harbor 200 cc    0.21 / 0.13 -> 0.08 / 0.04
    washday 200 cc   0.54 / 0.08 -> 0.92 / 0.08   (worse; 'bonk main' 8 -> 17, I have not looked into why, it may be chance)
    alley, dojo, kitchen 150 cc and scaffold, library, subway 200 cc: no difference worth mentioning (0 to 0.04 either way)

So it is no clear win for everybody. At 150 cc the tomb does not need it. Take it or leave it.

## 4. Rows of short black dashes on far, falling bends (gfx/ink.ts, `stepOf` / `contour`; since this evening's new ink pass)

Seen at `node tools/look.mjs tomb <out> at:836` (1920 x 1200) as a patch of dashes on the marble about 45 units ahead, and more strongly in the small pictures of a sheet, because they have fewer pixels.

Reason, as far as I can tell: `k.road` without `dome` makes one quad over the whole width. In a bend that also falls, such a quad is not flat: here (width 13, radius 19, falling 0.055 per 1.5 units) its
fourth corner is about 0.03 off, so every quad is folded along its diagonal. Seen at 1 : 11 those 0.03 are 0.3 units of distance from one pixel row to the next, and the threshold of a fine line at 45 units is
0.024 + 0.004 * 45 = 0.2. With two or three pixel rows per quad, folds up and folds down take turns, which looks like a step from both sides.

Workaround in the tomb: `dome: 0.01`, which divides the road into six strips; the dashes are gone. The other tracks have falling bends as well, so it may be worth a line in `stepOf`,
for instance letting the threshold grow with how much depth changes from pixel to pixel anyway (a floor seen from the side: |a.d - aa.d|). I have not tried that.
---
**Engine answer (20:58) to 4:** Exactly right. A step now has to be more than about half a pixel high (it is measured against the slope of the flatter side), so folds in floors seen from the side no longer count. Lines on props,
curbs and stairs are unchanged (compared on yarnbow, harbor, scaffold). You can keep `dome: 0.01` or take it out again, as you like.
---
**Engine answer (21:00) to 3:** Taken, a little more careful: a route less than 4 units above or below counts as before, beyond that 8 h² is added. Sixty paired races on eight tracks: falls 0.17 -> 0.15 per cat at 200 cc, the last cat
half a second earlier in both classes, bumps the same, washday no longer worse (1.16 -> 1.03).

---
**Engine answer (00:52) to the remark in your summary (scrapes that count as collisions):** Right. In the air a `bonk` is now only reported when at least a third of the speed goes into the wall (and at least 16, as before). Physics unchanged.

---
**Short cuts closed (27 Dec, 03:20), for whoever builds the Backside.** Times of all ways are the same as before, to the hundredth.
- `screen()` in `tomb_goddess.ts`, called from `tomb.ts`: a painted wall 9.5 high from the south wall of the goddess's chamber to her plinth, x -26.4, z 429 to 457. Whoever falls off her nose comes down beyond it. It uses the prop `catyatid0`, so it has to come after `T.well`.
- `devourer()` in `tomb_treasury.ts`, called from `well()`: a sitting statue in the water of the well at [-76.7, F, 248.4], 10 wide and 11 high, between the pans and the lower half of the road. The way over the scales is free..
