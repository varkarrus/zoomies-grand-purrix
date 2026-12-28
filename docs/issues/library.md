# Quiet, Please!: things found in the engine

## 1. Flying under a bridge puts a cat half a lap back (sim/route.ts, `Tracker.update`)

Every tenth step the tracker looks at all routes and takes the nearest sample unless it lies more than `MAX_SKIP` AHEAD. Far BEHIND is always allowed, also in mid-air.
On a track with several storeys a cat that leaps through under a bridge passes nearer to the road on the bridge than to its own line for a moment (own line = straight between
take-off and landing, the real flight is an arc several units above it), so `keep` fails (`dy < 4.5`) and progress jumps back:

    25.21 air  s 1154 cuckoo  off 9.2 [-34.6, 22.0, -11.6]     25.41 air  s 573 main  off 9.4 [-43.7, 16.6, -16.1]

From there its real place (s 1200) is "too far ahead", so it is lost, rescued back to before the flight, does the same again, for ever (library, 200 cc, `node tools/sim.ts library --cc 200 --no-race`
before my workaround). A player who glides under the bridge gets the same.

Smallest example: a closed lap that crosses over itself 26 units up at s 500; an alternative from s 900 to s 1200 that ends with a fall from a platform at the same height, passing under
that bridge with 10 units to spare.

Suggestion: big steps back only with paws on the ground there: `if (jump < L * MAX_SKIP && (grounded || jump > -L * MAX_SKIP))` for the candidates in the search over all routes.

Workaround in library_ways.ts meanwhile: extra `air` nodes along the arc.

---
**Engine answer (17:00): fixed as suggested.** In mid-air the tracker no longer takes a spot that lies more than 14 % of a lap behind.

## 2. A high leap past a climbing route counts as having climbed it (sim/route.ts, `Tracker.update`), found 21:20

In mid-air `keep` is false as soon as the cat is 4.5 above its own line, and then the nearest sample of ANY route wins, however far away it is. A cat that uses a feather in the canyon
of the library passes 10 units from the wall that the alternative `shelves` climbs, and 13 above its own road:

    40.31 air  s 318 mice     off 12.8 [11.3, 12.7, 51.9]
    40.33 air  s 388 shelves  off 11.5 [10.1, 12.9, 51.6]     nearest: a CLIMB sample half way up
    41.01 air  s 457 shelves  off 16.3 [-20.7, 10.8, 51.2]    (its real place: s 354, on the main road)
    41.52 ground s 498        lands on the main road at s 376, now 122 "behind", so (new rule: never more than 60 back) it is lost, and a bot is fetched after 2.2 s

    node tools/sim.ts library --seeds 6   (seed 5, 150 cc, second lap; about one race in six)

Players get it too: wrong place in the ranking for two seconds, and if they are slow a fetch-back although they stand on the main road.

Suggestion: an airborne cat changes route only for a sample that is really near, for example `if (!grounded && k !== this.route && d > (q[j].halfWidth + 5) ** 2) continue;` in the search over all routes
(and never for one with `RF.CLIMB`, unless it is climbing). No workaround in the track; it is rare there.
---
**Engine answer (21:28) to 2:** In, exactly as you suggest: a cat in the air changes to another route only within that route's half width + 5. (Without the extra rule for climbs: the distance settles your case.)

---
## Late Returns: the stairs, and whoever misses them (after 1.3.0)

- Under and behind the stairs hang `kill` sheets (`nets` in `library_back_road.ts`): a plane at x 28.6, one across the gap to the first rope post, lids at y 4 below the flight, four planes along the shelves on the south side. Nothing down there leads
  anywhere, so whoever misses the brass rail or drops off the stairs is fetched in the air. They stop short of the rail, the stairs and the stairlift. A new way through there has to move them.
- The newel posts are what the cat of the note ran round. They are still solid; thin things are glanced off now (`Cat.slim`).
- The dictionary has two cannons: the one over its high end, and a flat one in front of its face for whoever pounces late. Without the second, a third of all leaps ended with claws in the cover.
- A gliding ladder can press its climber through the front of the bookcase. So `ladder()` hangs a `kill` box into the bookcase behind it: a new ladder needs a bookcase at least four deep, and three wider than its way on either side (`net` = how far the box reaches, left and right).
