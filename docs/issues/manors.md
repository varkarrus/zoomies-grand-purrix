# Bad Manors: things found in the engine

Nothing in `src/` outside the track's own files was changed. Two observations, three wishes; at the end, what is odd on purpose.

## 1. A bot that has just missed a picture pushes into the wall beside it (sim/ai.ts, routes with gates)

Beside a portal the nearest sample of the route is the last one before the gate, so the bot already steers for the first one behind it, and that lies on the other side of a wall.
It then leans on the wall or slides along it into the nearest corner until it is taken for stuck and put back on the road; that costs it two to three seconds and counts as a fall.

Seen in eight-cat races (100 to 200 cc) at the two pictures at the top of the stairs: a cat that comes in from the wrong side, because the stairs have just swung over, runs past the frame along the wall.
People do not have the problem, they see the frame.

Suggestion: as long as a cat has not been through the gate, the point to steer for should not lie beyond it but on it, or a little in front of it if the cat stands beside it.
In the track meanwhile (manors_hall.ts `landing`, manors_ways.ts): a second, invisible gate a cat's length in front of each picture (`F.portal` with `mat: null`), which made the difference; low panelling that leads
past the edge of the frame, slippery wallpaper, and the corners of the landing closed. In nine races since then the only ones left there had been thrown over the panelling by an item.

## 2. A trigger of the last lap is fired by cats that are still on lap 2

`ctx.fired` counts from the moment the leader begins the last lap. Whoever is far behind runs into the zone in front of the casket a second later, and the Lord got up before anybody had come to see it.
Workaround in manors_crypt.ts: the zone has a `when` that stays shut for the first sixteen seconds. `lap: 'final'` on a trigger zone (only cats on their own last lap) would say it better.

## 3. Wish: `dev/track.ts` does not know about `chase`

The page has `leaderLap` and `finalT` but no `ctx.chase`, so `tools/look.mjs` cannot show a chaser with somebody in its paws. `tools/film.mjs` can.

## 4. Wish: `tools/sim.ts` starts every other way at the same moment

Here the stairs lead left or right depending on the clock, so at some speeds the report says "BUT THE BOT NEVER GOT ONTO IT" about ways that are perfectly fine. Starting such a way again a few seconds later before complaining would do.

## 5. Wish: a boost pad inside `k.deco` should complain

`k.deco(() => k.boostPad(...))` draws a pad that does nothing. That took a while to find.

# What is odd on purpose, and what is delicate (after the second pass)

- The crypt has no roof east of x -28: the Lord is about 24 high when he sings and would not fit. On laps one and two the moon shines in there.
- He is there twice on the last lap: at the casket, and very large on the roof of the house (`host at large` in manors_crypt.ts) for whoever runs up the ramp to the line. From nowhere on the road one sees both at once for more than a moment.
- The cape has a skirt down to the floor along its low end, and the last bend a second, wider floor under the road. Without them cats that ran wide got wedged under the cape or in front of the edge of the ramp for up to four seconds.
- Invisible second gates stand in front of the pictures; the one at the end of the landscape is 16 wide.
- The south wall of the dining room steps back at x 81 to 98, because the round wall of the tower comes through there.
- The invisible post round the harpsichord ends below the rim of the first chandelier. Any higher, and it stands where one leaps on to the second one: cats were caught on it at every speed.
- The last two legs of the table stand behind the ramp and not at the corners, because the way in to the children is there.
- At 200 cc the couple that strays onto the carpet (s 363 to 369) and the blades sometimes hit a bot that rides alone. That is a matter of the moment one arrives, not of the place.
