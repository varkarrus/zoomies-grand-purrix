# Breakfast Dash: things found in the engine

## 1. Ink lines ignore `discard` in a material's `glsl` (gfx/toon.ts, `matters`)

The picture has the hole, the ink pass does not: the discarded part still gets its outlines, and hides the lines of whatever is behind it.
`infoMaterial` asks `matters(o.surfaceHook)`, but for a `MatSpec.glsl` the surface hook is only the call `matHook(albedo, emissive, ...)`; the word `discard` is in
`fragmentPars`, where the function itself lives.

```ts
k.mat('gone', { color: '#ff0000', scale: 1, glsl: 'if(uv.y > 5.) discard;' });
k.cyl(3, 20, { mat: 'gone' }); // red up to 5 high, and above it the outline of an invisible cylinder
```

Wanted: also look at the source of the hook (`matters(o.surfaceHook) || matters(<glsl of the spec>)`). Shadows ignore it as well, which matters less.
Workaround in kitchen_life.ts (the Human's pyjamas dissolve above the knee): the dissolving part is nearly opaque (`alpha: .99`), because see-through things have no ink.

## 2. Bots that drop off an edge leap instead of gliding (sim/ai.ts, `airborne`)

Running off an edge into a stretch flagged `air`, with too little speed to reach the landing: `hold` becomes true in the first frames of the fall, while `cat.coyote > 0`,
and `Cat` rightly takes that press for a leap. The bot then flies far too high, brakes, and loses about a second. Seen at the end of the kitchen island (150 cc).

Suggestion: `this.hold = !this.folded && onAir && cat.coyote <= 0 ? ...`.
Workaround in kitchen.ts: landing spots near enough that nobody wants to glide.

---
**Engine answer (16:08):**
1. Fixed: materials whose `glsl` discards now discard in the ink pass too (a dissolving part may be opaque again).
2. Fixed as suggested: bots only hold jump for a glide once the moment for a late leap (`coyote`) is over.

## 3. Bots start and end a drift on alternate ticks (sim/ai.ts, the corners block); small, but audible

Where the bot is a little inside the line of its route (`tr.side * drift - here.halfWidth > 0.8`, "do not cut across the grass") the drift is ended; on the next
tick `worth || forced` starts it again, and so on for 0.05 to 0.15 s: up to six `drift-start` events, each with its sound and a puff of dust.

```
node tools/trace.ts kitchen 5 0.95 22 22.3 0.01        # s 777..780: steer 1.00 drift-end, -1.00 drift-start, 1.00 drift-end ...
```

It happens 4 to 8 times per lap and bot, mostly at s 99-114 (dining corner) and at the switch from the U-turn to the island.
Suggestion: do not start a drift that would be ended at once: `&& tr.side * sgn - here.halfWidth < 0.5` in the condition that sets `inp.drift = true` while `cat.drift === 0`.

---
**Engine answer (17:50):** 3. fixed as suggested: no drift starts that would be ended at once.

---

## The toaster (after 1.3.0)

- It is 4.65 high and a cat jumps 4.3: from the worktop most jumps end with a short scramble over the edge (a tenth of a second, no speed lost) and then the bounce. Lower is worse: at 4.1 and at 3.5 the fast cats sail over it and miss the shelf. Tried and taken back.
- In the evening one comes from the breadboard, 2.15 below its top. There a slice of crispbread leans over the gap and throws as well.

## Hollow things one ran into (after 1.3.0)

- The cheese (`cheese` in `kitchen_edges.ts`) is a hollow wedge. At full speed a cat moves more than half a unit between two steps, and near the tip that is thicker than the wedge: three in nine hundred ended up inside, in the dark, for up to eight seconds. The `kill` filling ends 0.8 under the rind and five from the tip; nobody on top or beside can touch it.
- The rolling pin beside the plate's ramp on the Backside is for the eyes only; what one feels is a smooth slab in its middle. As a round thing lying free it had two open ends, and whoever ran along its flank came in there.
- **The hop on to the ironing board on the Backside is a `hold`** (`ironing` in `kitchen_back.ts`). With `tap`, robots at 50 and 100 cc fell short, came down on the floor and met the leg of the board at [80.4, 0.2, 67]; in 1.3.0 they climbed that leg, but thin posts are not climbed any more.
