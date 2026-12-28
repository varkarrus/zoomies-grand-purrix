# Last Bell: what is odd on purpose, and what is delicate

**Odd on purpose**
- Nobody runs down the hill to the school: from the landing street it goes straight up, by a footbridge, the hatch of a boiler, a gym mat and a banner, to the roof (26 to 65 in one climb), and in through the hole that the morning has made.
- The student with the toast on her back walks. She came down this afternoon, and as long as nobody sneezes she stays down.
- The clubs come up the stairs against the race, on the left of those who go down. The sign says so. The pupils on the hill run with the race, over the hedge and down the inside.
- The ninjas are there (`ghost` 0.8 and 0.86). The sign says they are not.
- The barge with the big one moors 8 s into the last lap (times `pace`) and lies in the way of the jetty, so the jetty is `early`. Its flight is shorter at high speed (4.1 s, `pace` to the power 2.2), or nobody would take it at 200 cc.
- The screen stands at the end of the river road, not where the morning has it: here one runs towards it for ten seconds. The words of the song go on over a small board at the end of the shopping street.
- PAY HERE in the sushi bar is a slippery folding screen. Whoever comes off the belt at 200 cc slides along it and is shown out; every fold turns a little further, so it hardly ever hurts.

**Delicate**
- The mat (`MAT` in `homeroom_back_plan.ts`) starts 6.5 in front of the wall and not further away: with more air in between, bots did a trick on the way and kicked off the wall with the same paw.
- The wall is only `climb` up to its edge (the node at z -88.6 in `mainRoute`). Bots who still have a climb ahead of them on the roof look for its foot.
- The hedge on the roof, the glass on the outer rim of the slide, the slippery sheet along the wall over the stairs and the hedge beside the ramp to the garden wall each stop one way of ending up in a corner. All of them were found in races with eight, none alone.
- The hill, its hedges, the `kill` behind them and the wide stairs are the front's (see homeroom.md). Here one leaves the hill where the front enters it, so look at both ends after a change.
- The parasol under the tram's wire lies half on the verge. Further in, everybody who ran wide out of the hill landed on it by accident.
- The barrier, the trucks, the belt, the signs on the hill and the pads are the front's, turned round by an optional parameter (`back`, `down`). Left out, everything is built as it always was. The terraces of the hedge way are rough here, or it would win four seconds at 50 cc.
- The wire that is tied down (`POWER`) ends over the roof beside the climb and comes back at `top`. It crosses the hedge beside the stairs: nothing solid may stand higher than 5 there.
- The stairs of the footbridge end at z 35, not further south: the garden wall passes under the deck there, and whoever rides on it needs the room.
- The three hedges at Bakery Bend and the one in front of the parked cars follow the outer edge of the road in steps of about 25 degrees. A straight one was run into head-on at 200 cc.
- The coloured pads on the river road (`GLOWS`) come up 6 s into the last lap (times `pace`). They make the road faster, too, so the rocket must not become slower.
- The plank on the outside of the jetty is slippery and only there for those who come down to it too fast.
- Beside the climb hang `kill` sheets at 12.6 (`under` in homeroom_back_road.ts). The home stretch and the garden wall pass below, and a leap from that wall ends at 11: lower they would catch people who are racing.
  The ones along the school hang at 30: with a good vault off the barrier one gets onto the roofs of the shops (22) and leaps on from there. They end at z -76, because further north the rocket comes down through the same air. Behind the dam and north of the school there are none on purpose: who falls there is back within two seconds.
- The bath house stands wall to wall with its neighbour, and between them there must not be a crack: whoever ran along the wall into it came out inside the hill.
- The fan in the hole has a second one lying on the floor of the laboratory: whoever comes down beside the slide is blown to its end. Before, people looked for the way out for five seconds, up in the ring of the slide.
- The west wall of the school is hollow, too, and filled with `kill` from the slide upwards: between it and the glass of the slide there is just room enough to be pushed in. The hedge at the foot of the garden steps is a hollow box as well and filled the same way.
- The hedge on the west of the garden steps (STEPS_X - 7, 0.8 thick) keeps this shape: who bumps into NOT AN EXIT gets over by a hop off it. With its face 0.1 nearer they stood there until they were fetched.
- The wall behind the banner is hollow (1.2 thick). The way up is on its face, so a test that sets cats down on the route's points sets some of them down inside it.
