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
- **The roof behind the chimney is a funnel** (`TERRACE` in `manors_plan.ts`). A cat comes over the edge heading south, up to 22 degrees askew, at 16 to 30 units a second; the way in at the window goes left. With an open roof a third of all clumsy ones ended in the soup. The outer wall bends round to the far jamb of the window and is `slick`, so it leads instead of stopping; the low wall on the left closes the slit between roof and tower.
- **The pad on that roof** lies after the bend and points into the window. Before the bend it was a pad straight into the soup.
- **No kick from higher than 41 on the breast** (a slick skin over it): from up there one flew across the whole roof.
- The floor of the terrace lies above the curb of the stair all along. At the same height the two flicker.

## Pictures one comes out of (after 1.3.0)

- The slanted panels beside the two pictures on the landing (`landing` in `manors_hall.ts`) lead into the picture and stand on the front only. On the Backside one steps out of these pictures, and whoever was a little off stood in the pocket behind a panel, had no headway and was fetched after four and a half seconds: 11 of 18 such places in three hours of clumsy driving. Nothing that funnels in belongs on the side one comes out of. The long low panels in the corners behind them are left out there too: the wide gates let people out as far as 23 to the side, and that was in the middle of the panel.
- In the landscape the frame of the way out stands eight steps in front of the sky. The hedges beside it on the Backside (`scene(k, true)`) lead into the picture; without them whoever ran past the frame ran to and fro along the sky until the paw came.
- The pull at the foot of the vine on the terrace of the Backside is narrow on purpose (first zone in `vine`, `manors_back_road.ts`: 10.8 instead of 18.8 wide). Reaching further, it held whoever stood beside the vine in the corner in front of the planter, [-68, 18, -31]: 6 of 8 places without headway in three hours, now none. A pointed planter was tried as well: at 200 cc it sent cats past the trellis and off the terrace, 7 seconds instead of 4.
- A sill (`liftgate` in `manors_back_road.ts`) closes the gap in the terrace wall where the lift shaft comes up, and sinks when the lift door in the crypt opens. The gap was always open: whoever took the bend to the trellis wide ran in there at 150 and 200 cc, stood between the walls and mostly fell down the shaft on to the road below.
  Clumsy people in 160 races, all classes, in there before the last lap: 68 times no headway for three seconds and 69 falls before, 0 and 1 after. Robots and tidy laps are the same to the thousandth. Whoever gets behind the sill before the last lap is fetched after some two seconds.
- The chimney behind the balcony (route `chimney`, 585 to 645) is closed all round and leaves only 3.6 beside a cat that kicks from wall to wall. From the side it ran out of the picture at either wall, so `between` in `camera.ts` asks for more than 4.4 and the camera stays behind the cat there.
