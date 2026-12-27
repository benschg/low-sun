# Handoff: the third road, Tratza to Rüti

The owner's words: "add the short Rüti version as third road". State of 27 December 2026.

**Finished:** the course, the run file, the survey of the last kilometre in the form today's builder reads, the data of the second fork, the riding tests. **Not begun:** the world, so `?run=rueti` cannot start yet. **Everything told here about riding was simulated.** Nothing of this road was seen in a browser or on a graphics card. Looked at were drawings of the line and of the survey over the land register and the 10 cm aerial picture.

Everything lies in `rueti/`, no other folder was changed. All metres `s` are metres of the course, `u` metres from its middle, + to the right.

| | State |
|---|---|
| `site/run-rueti-course.js`, `site/run-rueti.js` | done. Up to the fork as on the branch `schiers` at `8de4147`: cars, side streets, lines, brakes, concrete stretch |
| `site/run-rueti-ground.js`, `site/run-rueti-sides.js` | **placeholders**: level ground, and the side streets of the Schiers road up to the fork. The world build writes the real ones |
| `real/own/` | done: houses, trees, side streets, brook, walls of the last kilometre |
| `real/world/`, `k2/sides-rueti.bin` | done: the same joined with the survey of the Schiers road. `real/world/` (87 MB) is not in git, section 3 makes it in a minute |
| `assets-rueti/`, or the lane in the world of Schiers | not begun. **To be decided first: section 7** |
| entry in `roads.js`, `TOTAL` in `main.js`, start screen | not made, those files belong to others. Section 8 has the lines |
| both forks on one ride | `fork.js` cannot do it yet. A changed copy can, in the simulation: section 6 |

## 1. The road

From Tratza to below Buchen it is the road to Schiers, as far as Börtji also that to Küblis. Where Buchnerstrasse turns round a needle curve below Buchen, it goes straight on into **Josäbodenstrasse**, over a stream, and down to the hamlet of Rüti. It ends at the lowest point of the road; behind that the real road climbs.

| Place | s | E / N | m a.s.l. | world x, y, z |
|---|---|---|---|---|
| start | 75 | 2775923.6 / 1202037.6 | 1641.8 | 1451.7, -584.9, 951.8 |
| first fork, Börtji (`FIRST`) | 2204 | 2775448.5 / 1200617.6 | 1455.9 | 440.1, 519.0, 765.9 |
| from here on two cars get past each other (`NARROW`) | 6745 | 2773657.3 / 1201292.5 | 963.4 | 1898.7, 1758.5, 273.4 |
| **last metre shared with Schiers (`FORK`)** | **7790** | 2773177.8 / 1201388.1 | 845.2 | 2214.9, 2131.6, 155.2 |
| a lane again (`ALONE`) | 7810 | | | |
| needle curve, right, R 9.0, 212° (8232-8267) | 8250 | 2773258.1 / 1200960.0 | 794.4 | 1801.4, 2268.9, 104.4 |
| needle curve, left, R 9.0, 187° (8327-8358) | 8343 | 2773178.3 / 1200985.2 | 784.4 | 1862.2, 2326.4, 94.4 |
| needle curve, right, R 12.3, 133° (8562-8598), with the bridge in it (8579-8586) | 8582 | 2773352.5 / 1200855.2 | 757.8 | 1664.1, 2237.1, 67.8 |
| **finish** | **8822** | 2773357.4 / 1200636.3 | 750.6 | 1470.2, 2338.9, 60.6 |
| crest behind it, where the ride rolls out (`STOP`) | 8886 | 2773374.8 / 1200575.3 | 753.9 | 1408.4, 2353.4, 63.9 |
| end of the path | 9002 | 2773419.2 / 1200469.0 | 756.7 | 1293.9, 2366.0, 66.7 |

**Facts for the start screen**, worked out with the code of `k2/model.mjs` itself (which gives the numbers online for the other two roads):
`{name:'rueti',level:3,title:'Rüti',say:'The short way down from Tratza, by way of Buchen and Josäboden',km:8.7,down:891,hairpins:21,straight:6,longest:118,nico:558,steep:[1956,14.6,100],tight:[2147,9]}`. `steep` and `tight` count from the start; on the course they are s 2031 (middle of the steepest 100 m) and s 2222.

| `node k2/facts.mjs rueti schiers kueblis` | rueti | schiers | kueblis |
|---|---|---|---|
| length / fall | 8747 m / 891 m | 10 375 / 974 | 9426 / 845 |
| mean grade; share over 10 % | 10.2 %; 63 % | 9.4 %; 55 % | 9.0 %; 46 % |
| needle curves (over 100°); bends over 45° | 21, 3 of them after the fork; 39 | 21; 41 | 10; 20 |
| tightest radius | 9.0 m | 9.0 | 10.2 |
| straights (60 m and more with a radius over 150 m) | 589 m, 6.7 %, longest 119 | 589 m, 5.7 % | 1820 m, 19.3 % |
| the same, bend averaged over 25 m | 2175 m, 24.9 % | 2924 m, 28.2 % | 3829 m, 40.6 % |

After the fork: 1032 m, 94.6 m of fall, 9.2 % on the mean, 13.6 % at the steepest.

## 2. Line, heights, widths

- Traced from the grey of the land register, fitted with bends of 9 m and more. Off the traced middle: median 0.03 m, 90 % under 0.15 m. It is more than 1 m only in the two needle curves of R 9 (worst 2.0 m), which are tighter in reality. **There the outer edge of the course lies up to 1.5 to 2.5 m on the grass; left so**, because the game was never ridden on less than 9 m.
- Heights from swissALTI3D, at the bridge from swissSURFACE3D. Off the real road: median 0.03 m, 95 % under 0.18, worst 0.4.
- **Behind the finish the true rise stays:** 3.6 m within 60 m, in the course 3.3 m and 8 % at the steepest.
- **Width: 3.4 m, and that stays.** The land register has 4.0 m from line to line (median; its clear grey between the lines is 2.35 m, which stood here before as 2.8). The 10 cm picture shows 3.1 m of asphalt (median of 201 places, 2.8 to 3.75), the rest up to the line is verge. The course has 3.4 m because that is the least width everywhere on the lane above, it reaches only 15 cm beyond the asphalt on either side, and the wall (7806-7832) and the fence (7980-8014) on the left stand just outside 1.9 m from the middle: with 4.0 m one would ride into them. In the simulation nobody falls on the lane because of its width.

## 3. The survey of the last kilometre

Fetched once, in `real/raw/` (21 MB, `fetch.py` and `fetch_land.py` fetch only what is missing): land register, aerial picture, ground, surface and vegetation as far as one sees from the lane, over the river to Jenaz; the register of buildings; the lane in 10 cm. **Whose land a place is:** what lies nearer to the lane below the fork than to any metre of the Schiers road is Rüti's, all else stays that survey's, untouched (`lead` in `way.py`).

| | in the joined data | of it Rüti's own |
|---|---|---|
| houses | 1588 (25 of Schiers' 1014 replaced) | 599, 564 of them with kind, storeys and year from the register |
| trees | 141 037 | 11 959: 9 454 tops from the surface model, 2 505 filled in; 85 % leafy |
| side streets, yards, water, railway | 93 424 triangles | 22 348 |
| brooks | 5 | 1, the one under the bridge |
| walls, fences, rail, parapet | `walls.json` | 8, and 4 power poles, read by eye from the 10 cm picture |

**Order, a minute in all**, in `real/`, with a Python that has numpy, scipy and opencv (here `.venv-geo` at the top, not in git):

```
export SCHIERS=<worktree of schiers>/schiers/real/schiers/     # with the slash. not needed once schiers is merged
python houses.py && python prep.py && python join.py && python sides.py
```

In the Schiers folder its own `houses.py` and `prep.py` must have run before, for three of its rasters are not in git. **Run `join.py` and `sides.py` again whenever the survey of Schiers has changed.** The files here fit `8de4147`.

**Checked by numbers:** no house, tree or triangle twice (no two houses closer than 3 m, own trees at least 3 m from the others); within 25 m of the shared road the same 64 houses and the same heights (nearest changed cell 8.3 m away, by 0.00 m); course against ground below the fork -0.23 to +0.25 m. `land.mjs`, `sides.mjs` and `town.mjs` of the Schiers builder read the joined data in a private copy without a change: 20 s, nothing that is not a number, 1211 houses instead of 667, 317 000 triangles instead of 257 000. **No world was built.**
**Looked at** over the 10 cm picture, at the mouth, on the upper lane, at the stream and at the last houses: houses, trees, hedges, paving, walls, brook and lines lie where the picture has them. Roofs are 1 to 1.5 m off there because the picture leans. Paving of the land register that is grass in the picture was taken out (`BARE` in `way.py`), green islands stay (`ISLES`).

**The two buildings the map check missed are real**, both in the land register and in the register of buildings, and are in the data now: a shed of 7 m² at s 8841, u -6.2 (1990), and one of 10 m² at s 8893, u -5.9 (1957).

What stands along the lane:
- **Mouth (7785-7830).** White lines along both edges of Buchnerstrasse, a dashed one across the mouth. Dark asphalt on the main road, pale on the lane. A pale parapet on the outer side of the needle curve, a power pylon inside it, a low wall on the left of the lane as far as 7832.
- **Bridge (8579-8586)**, under trees. Deck 757.4 to 757.6 m, about 4 m long, from 3.5 m left of the middle to 3.2 m right; the bed lies at 755.4 m on the left, 754.4 m on the right, which is downstream. The ground model holds only a strip of the deck, so `ground()` in `way.py` gives the land without it. `BRIDGES` in the run file has it.
- Buildings (s, u): barn 7994 +9 (not in the register, entered by hand), barn 8179 -10 (1900), barn 8643 -37, houses 8808 -25 and 8845 -28 (1975), shed 8841 -6, house 8873 -16 (1975), garage 8883 -7 (2013), shed 8893 -6, houses 8900 -19 and 8928 -23 (1953), shed 9001 +5, houses 9001 -8 and -17.
- Tracks: left near 8000, right near 8093, a private lane from the left at 8870 with the parked car (`PARK`, 8874). Wider places: right 8105-8118, left 8455-8475, right 8605-8640.
- A big tree over the lane just before the finish (8790-8817), a hedge on the left, a meadow on the right.

## 4. Building the world, once the Schiers builder is merged

For either way (section 7) the builder needs what it does not know today:
1. **A second fork.** `land.mjs` has one `mouth` and one `arm` of 328 m, laid on the *other* road from the first fork on (`FORK+2`). At 7790 it needs the same again, from `SECOND` in `run-rueti.js` (`MOUTH.poly`, in the form of `site/mouth.js`).
2. **Walls and fences.** Nothing in `town.mjs` reads `walls.json` yet: `[{kind,p:[[E,N]...],...}]`.
3. The lane rule for posts and barriers beyond 7810: `town.mjs` sets them by the road's width, look there first.

**A world of its own:** in `place.mjs` a third `NAME`, `rueti`, with everything as for `schiers` except `DIR` = `rueti/real/world/`, `SIDES.file` = `rueti/k2/sides-rueti.bin`, `OUT` = `assets-rueti/`. `NEAR`, `MAP`, the frame of `SIDES`, `SAME` and `FORK` stay as they are, the joined data are in the same frames. Copy the files of `rueti/site/` into the builder's `site/`, run section 3, then `node build.mjs rueti`. It has to write `run-rueti-ground.js` and `run-rueti-sides.js` over the placeholders. Until now `base.mjs` takes the first 2150 m from the finished world of Küblis; from there to 7790 it must take them **from the finished world of Schiers** in the same way, or plants and light jump when the world is changed at the second fork. `paint.json` carries four lines marked `road:'rueti'`: only this world needs them, for Schiers has them in its run file.
**The lane in the world of Schiers:** `DIR` and `SIDES.file` of `schiers` point to the joined data, leaving out the lines marked `road:'rueti'`; the rest in section 7.

**What must be the same as on Schiers**, or the two roads part before the fork: the course as far as 7790, `BRAKE`, `shaders` (with its `true` for the concrete), `PAINT.LINES` that begin before 7790, `CARS`, `MEET`, `WILD`, side streets up to the fork. `k2/same.mjs` checks place, height, heading and width. **Two things are left out on purpose:** `PAIRS:[7505]` and the queue at 7470. Their cars drive on over the fork and down the lane, which has no room for them: with them only 34 of 60 rides stay without a fall, without them 60 of 60.

## 5. How it rides (simulated only)

With the game of the branch `join` and brakes and cars of `schiers`.

- **Up to the fork it is the road to Schiers to the last digit:** place, height, heading differ by 0 as far as 7790, the width as far as 7800; with Küblis the same as far as 2204.
- **Autopilot.** Empty road 539.0 to 539.6 s over the seeds, no falls, top 95 km/h, 55 km/h at the line. With cars, 60 seeds: 539.4 to 539.8 s, 2.9 cars met a ride, no falls.
- **1 to 4 riders**, 8 races each: all come home. Falls in all 0, 0, 2, 13; if they hit each other on purpose 0, 8, 25, 38. Every one of them above the fork.
- **Nico** keeps every goal from 461 to 613 s to 0.2 s, on the very first ride up to 6 s late, because he waits. Fastest and slowest he can ride: 458.5 and 620.4 s. `NICO` stays: first 558, fastest 461, slowest 613, demonstration 528.
- **Full tuck** from the end of the last needle curve to the finish: 55 km/h at the line (57 at most), no fall. Tucked from 40 m *before* that curve: off the road on the bridge at s 8573 with 66 km/h.
- Riders who steer like people: .75 falls a ride when careful, 2.5 as usual, 3.1 when daring; on the empty road .17, 1.3, 2.5.
- **The rise and the end of the path.** Riders roll up the rise and stand 61 to 77 m behind the line; the path ends 180 m behind it. The one exception is fault B.
- By stretches: 75-2204 at 68 km/h on the mean, to 6745 at 57, to 7790 at 54, the lane to the last needle curve at 54 (top 81), from there to the finish at 47.

**Two faults of today's game, on all three roads.** Each has a script that shows it and tries the change in a copy; `race.js` and `game.js` belong to others.

**A. Riders far apart meet far too many cars** (`node k2/apart.mjs rueti 450 8`). As soon as two riders are more than 300 m apart, `between()` in `race.js` keeps putting cars on the road between them, on the one-lane stretches too. A second rider 450 m behind meets 113 cars a race here, 99 of them where nobody gets past, and falls 33 times (Schiers 28, Küblis 25). With the change: 16 cars, 1 fall, 568 s instead of 715. Close races stay as they are.
- In every run file `WIDE:[from,to]`, where two cars get past each other: `[6745,7790]` for rueti, `[6745,1e9]` for schiers, `[4041,1e9]` for kueblis.
- In `move`, before `this.between(`: `const[lo,hi]=RUN.WIDE||[-1e9,1e9];for(const q of[...this.list])if(!q.parked&&(q.s<lo||q.s>hi+60)&&all.every(r=>abs(r.way-q.s)>150))this.list.splice(this.list.indexOf(q),1);`
- In `between`: `if(hi-lo<300||` gets `RUN.WIDE&&lo<RUN.WIDE[0]-60||` after it, and `||s>this.path.len-60)continue;` becomes `||s>this.path.len-60||RUN.WIDE&&s>RUN.WIDE[1])continue;`

**B. Two who touch behind the finish never stop** (`node k2/behind.mjs rueti 40`). They keep each other at 3 m/s for good and roll past the end of the road. Of 40 races in which they come in close together, 1, 18 and 31 (2, 3, 4 riders) still roll after 20 s, and 1, 2 and 10 get past the end of the path, up to 324 m behind the line. In `game.js`, `q.v=max(3,` … becomes `q.v=max(q.done?min(3,q.v):3,` …: none any more, the farthest stands at 74 m.

**For the builder of Schiers:** its own road is without a fall in 46 of 60 rides with cars; most of the 15 falls are over the cars of the queue at 8020 to 8280.

## 6. The second fork, and what `fork.js` needs

The data is `SECOND` in `run-rueti.js`: for either road one entry in the form of `RUN.FORK`, and the paved mouth in the form of `mouth.js`. Rüti goes straight on, Schiers turns right. The object `FORK` of the run itself is the first fork, as Schiers has it; the number `FORK` that the file exports is the metre of the second.

**Tried**, with `fork.js` of the branch `join`: each fork alone (`second.mjs all`), and **both on one ride** (`both.mjs`): a copy of `fork.js` and `mouth.js` is changed as told below and ridden from above Börtji to the finish, with 1 to 4 riders, from each of the three roads to each of the three finishes, some of them one after another with the same riders. At either fork the first one there has his way, everybody gets home on that road, and never are more than two worlds kept.

**What has to change.** `both.mjs` holds it word for word, between its two dashed lines.

1. **A list.** `RUN.FORKS` in order of `AT`: one entry on Küblis, two on Schiers and on Rüti. `fork.at` counts which one is next; it has the same number on both roads that part there. `fork.of(road)` takes the place of `RUN.FORK` and `o.FORK`, in `fork.js`, `play.js` and `duo.js` (`arms`, `ask`, `chosen`), nowhere else.
2. **Going on.** Today `step()` is over for good once `way` is set. In the step after the choice `next()` counts on, empties `way`, `soon` and `first`, throws the dice again for those who ride by themselves, and fetches the next world. In `play.js` `asked` and in `duo.js` `asks` go back to 0 then, or the second fork is not announced.
3. **Worlds: never more than two.** *Falls away if one world holds both roads (section 7).* At the start, as today, the road ridden and the other one at Börtji. If Küblis is taken there, nothing more is fetched. Otherwise Küblis is let go of, and the third is fetched on the 5.6 km down to the second fork, more than five minutes; the second took 8 s on the owner's Mac. For that `main.js` needs a `drop(name)` that destroys buffers and textures, and stops a world that is still being made.
4. **After a restart** both forks are open and all cones gone. If Küblis was let go of, it is fetched again on the 2 km down to Börtji.
5. **The name at Börtji.** From 2204 to 7790 Schiers and Rüti are the same, so either serves there, and `TO:'schiers'` in `run-kueblis.js` can stay. But the message should say "Schiers and Rüti", so that is what `NAME` of the first entry should be on both.
6. **`mouth.js`** knows one outline. `MOUTHS` holds one for each fork, and `new Mouth(ways,paths,M)` keeps its own; `fork.js` takes `fast`, `to` and `apart` from there. `TO` is not read, so the outline at Börtji fits Rüti as well.
7. Phones fetch no second world: whoever starts on Rüti stays on Rüti. That works as it is.

Not tried: the pages (messages, map, times), and `drop()` with real worlds. Whoever is still above Börtji when the second road is chosen finds no cones there any more, for each rider has one set.

## 7. One world for Schiers and Rüti, or a world of its own?

**Recommended: one world.** 7.8 of 8.8 km are the same, and the lane leaves the Schiers road fast (85 m away at 7890, 230 m at 8090, 824 m at 8990), so most of what one sees from it is there already. The megabytes are estimated: measured per kilometre and per piece on the packed Schiers world, times the 1.19 km of the lane.

| | one world | a world of its own |
|---|---|---|
| more to lie online | **about 3.3 MB**: strips .6, road .1, plants .55, reflections .65, far trees .1, houses and streets 1.0, land farther off .2, the rest .15 | about 26 to 27 MB |
| who loads only Schiers | 3.3 MB more, about 3 % of the whole download (some 115 MB), and about 16 MB more graphics memory | nothing |
| who loads only Rüti | about 33 MB of world | about 27 MB |
| at the second fork | nothing to fetch, to keep or to change; `drop()` not needed; phones could choose there too | the third world is fetched on the way, two are in memory, 5.6 km of the two must look the same |
| when the builder changes | one build | two, and Rüti's after Schiers' |

A player on one road alone would notice nothing but the loading, and that hardly: 3.3 MB take a quarter of a second at 100 Mbit/s, 1.3 s at 20.

**What the builder would have to learn:** a second full path where today there is the arm of 328 m, for distance and foot of a point, the strips and the mesh of the road, the table of the ground, light every 5 m and reflections every 40 m (30 more, 296 layers in all; `main.js` asks for up to 1024), the bins of the plants, and the grid of the sides; besides the second mouth and the walls (section 4).

**The simplest form, thought out but not tried:** the rows of the lane are stored behind Schiers' own, as if the road went on there (s from 7790 on is kept at s + about 2806). Then the game needs one number more in the run file, from which metre on and by how much it jumps when it looks into the world, plus `run-rueti-ground.js` and `run-rueti-sides.js`, and draws the other arm from its own rows as well.

**What speaks against it:** the builder of Schiers would be changed in many places while it is still being worked on. So first merge that one, then the lane.

## 8. Into the game

1. Copy the files of `rueti/site/` to where `run-schiers.js` lies.
2. The entry for `roads.js`, as `k2/mix.mjs` makes it:
   `{name:'rueti',title:'Rüti',say:'The short way down from Tratza, by way of Buchen and Josäboden',hidden:true,from:'kueblis',own:/^(world|probes)/}`. Without `hidden` once its world is there. With one world for both, `dir` in the run file becomes `assets-schiers/`.
3. `TOTAL.rueti` in `main.js`.
4. Start screen: one more entry in `roads` of the Prättigau in `k2/model.mjs`, `{name:'rueti',level:3,from:<folder of the run file>}`, then build. The road lies inside the block shown there.

## 9. Scripts

- `real/`, the course: `road.py` (traces), `line.py 1298` (fits; 1298 = shared pieces), `course.py 9002` (heights, widths, writes the course; 9002 = end), `sight.py` (free sight, for `meet.mjs`), `draw.py out.png 8340:38:6 …` (s, half width in m, scale; `:photo` for the aerial picture). `ways.json` holds the ways of swissTLM3D.
- `real/`, the survey: section 3. `way.py` holds what was read by eye: `LANES`, `YARDS`, `WALLS`, `POLES`, `BARE`, `ISLES`.
- `k2/`: first `mix.mjs`, which puts a game together in `play/` (not in git); `GAME=<folder>` takes another game than that of this tree, which is older than `join`. Then `same`, `facts`, `sim`, `pace`, `race4`, `tune`, `meet`, `apart`, `behind`, `second`, `both` (all `.mjs`; the longest take 3 minutes).

**Traps**
- These copies ride in steps of 1/120 s, as the game does; those in `k2/` at the top in 1/60 s. Falls differ between the two.
- The course hangs on that to Schiers, and that on Küblis. If either is changed above its fork, this one moves along and must be fitted again.
- `line.py` holds the first 30 m after the fork loosely (`SOFT`): otherwise the line swings left, straight, left through the wide mouth.
- `schiers/` in this branch is an old copy, and the survey scripts fail on it: set `SCHIERS`.
- `cv2.remap` takes at most 32 767 rows; `load.py` splits.

## 10. Open

1. The decision of section 7, then the world and the first look on a graphics card.
2. Faults A and B in `race.js` and `game.js`.
3. `fork.js` for two forks (section 6), and its pages.
4. The outer edge on the grass in the two needle curves of R 9.
