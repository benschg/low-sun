# Handoff: the road from the Fideriser Heuberge

Written on 27 December 2026 for a Claude that has not seen the earlier conversation. The owner asked for "the route from fideris heuberge down", on the other side of the valley, "in the same quality" as the road to Küblis. It is a course of its own, name `heuberg`, title "Heuberge", without a fork and without a shortcut.

**Finished: the survey of the road, the course (line, heights, widths), the run file with cars, Nico and everything else, and rides on it by the computer. Not begun: the whole visible world.** Everything here was only simulated. Nothing was seen on a graphics card, because there is no world yet; the one thing that ran in a browser is the map in the corner.

`real/overview.jpg` shows the whole road on the aerial picture, with its metres.

## 1. The road

Heubergstrasse from the forecourt of the Berghaus Arflina on the Heuberge down to the village of Fideris, then Fideriserstrasse to the station of Fideris by the main road through the valley. Both are public roads. It never climbs.

| Place | metre of the course | LV95 E / N | height | world x, y, z |
|---|---|---|---|---|
| forecourt of the Berghaus, path begins | 0 | 2774344.7 / 1193131.8 | 2000.3 | -3075.8, -831.7, 1310.3 |
| **start** | 75 | 2774398.1 / 1193182.1 | 1989.7 | -3006.8, -856.4, 1299.7 |
| slabs of concrete end (`PANZER`) | 2166 | 2775206.7 / 1194896.1 | 1769.6 | -1112.5, -798.8, 1079.6 |
| needle curve over the stream (Val Maladersch) | 3300 | 2775009.5 / 1195518.2 | 1647.2 | -647.7, -340.7, 957.2 |
| bridge over a track, 4 m high | 7560 | 2775236.1 / 1197558.8 | 1249.2 | 1273.3, 383.8, 559.2 |
| Fideris, village square (`NARROW` = 11,120 just after it) | 11,060 | 2775388.2 / 1198535.8 | 896.5 | 2212.9, 691.8, 206.5 |
| **finish** | 12,900 | 2774855.5 / 1199179.9 | 758.1 | 2545.0, 1458.9, 68.1 |
| stop line at the main road, path ends | 13,117 | 2774748.4 / 1199327.2 | 743.3 | 2627.5, 1621.2, 53.3 |

By the same measure as the other roads (`k2/facts.mjs`, start to finish):

| | heuberg | kueblis | schiers |
|---|---|---|---|
| length / fall | 12,825 m / 1231.6 m | 9426 m / 845.1 m | 10,375 m / 974.2 m |
| mean grade | 9.6 % | 9.0 % | 9.4 % |
| steepest 100 m | 16.9 % at metre 151 | 14.6 % at 1981 | 14.6 % |
| steeper than 10 % | 36 % | 46 % | 55 % |
| needle curves (over 100° in one go) | 15 | 10 | 21 |
| tightest radius | 9.0 m | 10.2 m | 9.0 m |
| straights (radius over 150 m for at least 60 m, bend as the mean over 13 m) | 23.9 %, in 32 | 30.1 % | 11.0 % |
| longest straight | 335 m at 11,359 | 310 m | 177 m |

Parts: 75 to 2166 concrete, 10.5 %; to 7560 alp and meadows, 9.6 %; to 11,060 woods, 10.1 %; to the finish 7.5 %. Three needle curves and one more tight bend follow each other without a pause at 178 to 332, at the foot of the steepest piece of the whole road.

**The finish lies on Fideriserstrasse at 12,900**, on the only straight after the last needle curve (12,825 to 12,915), nearly level (1.9 %), where the wood ends and meadow and valley open. A rider stands 30 m later, where a wide left bend (radius 50 to 65 m) begins, and the real road goes on to the stop line, 218 m behind the finish. Down at the junction itself there is no room: main road, station and railway. The first survey ended about 550 m farther on, but that piece is the main road along the valley. In the village Heubergstrasse becomes Fideriserstrasse at 11,060, so the way does not touch Alte Gasse. There are no steps and no barrier.

**The start lies at 75** as on the other roads, with the Berghaus behind it. The rider sets out with 10 m/s and not 17: with 17 he comes to the first needle curve, 100 m on, too fast for the autopilot.

## 2. How true it is

| | |
|---|---|
| middle of the road, beside the surveyed one | median 0.04 m, 95 % under 0.17 m, 99 % under 0.71 m, worst 2.3 m |
| height | median 0.00 m, 98 % within 0.25 m, worst 0.57 m |
| width, outside the tight bends (12.1 of 12.8 km) | median 0.01 m, 90 % between 0.05 m narrower and 0.57 m wider. On 79 % of the road it was read from the picture, elsewhere from the register plus 1.0 m |

- More than 0.8 m beside it only in needle curves whose real middle has a radius of 7 to 8 m, since the game needs 9 m: 2290 to 2320 (2.3 m), 3290 to 3310 (1.7), 5160 (1.0), 5870 to 5900 (2.0), 6910 to 6950 (1.6). There the asphalt bulges up to 2 m over the real outer edge. The world has to make room for that.
- **In the tight bends (750 m in all) the asphalt is at least 4.7 m wide**, as on the road to Schiers, since a radius of 9 m needs room. On the lane that is 0.8 m more than in truth in the middle and 2.3 m at most (2460).
- The other way round, real asphalt reaches beyond the course at the turning pad outside the needle curve at 2458 (4 m), at lay-bys in the bends at 2280, 5200 and 9655, in the yard at 10,390 and on the village square. `real/places.json` has the metres and sides. The world should show it.
- The course is 2.90 to 8.56 m wide. Four places were set by eye, because shade or a yard deceived the measuring (`BY_EYE` in `course.py`).
- More than 0.5 m off in height only at 20 to 30 (forecourt, before the start), 10,380 and 11,010 (both in tight bends in the village and above it).
- The rule "never under 1.2 % down" was never needed: the flattest place before the finish has 1.8 %.
- **The trap with the bridges:** the ground model is cut out under them. On this road that is one place, 7552 to 7563, where the road crosses a track; without the surface model it would dip there by 4 m and climb again. The deck is taken from swissSURFACE3D. At the stream at 3300 the ground model has no gap, both models give the same height there.
- The land register does not show the road on 0 to 45, and lies 2 to 5 m west of the real one between 3590 and 4480 (an old survey). There the aerial picture, the ground model and swissTLM3D decide.
- Every metre was looked at over the aerial picture and the register (`strips.py`), and every needle curve, start and finish from above as well (`draw.py`).

Surface: slabs of concrete 58 to 2166 (in truth as well), a patch of asphalt 2167 to 2172, **gravel with cross drains about 3140 to 3450**, asphalt everywhere else. White lines along the edges from 11,130 down, none in the middle. `real/places.json` lists side roads, tracks, lay-bys, yards and names along the way, read by eye to about 5 m.

## 3. Coordinates

As in `schiers/HANDOFF.md`, section 4, with other numbers. They stand in `real/frame.json` and nowhere else: `course.py` writes them into the course file, the run file takes them from there, `facts.mjs` checks them.

- dE = E - 2775000, dN = N - 1196250, T = 63°
- x = dE·cos T + dN·sin T, y = dN·cos T - dE·sin T, z = height - 690. A direction in the world is the compass bearing + 63°.
- Back: E = 2775000 + x·cos T - y·sin T, N = 1196250 + x·sin T + y·cos T. In Python: `toXY`, `toEN` in `real/kpath.py`.
- Format of the course as on the other roads: 6 m pieces after a lead-in of 2 m, `SEGS` (bend at the end of the piece in 1e-5 1/m, + right; grade in 1e-4, + down), `HW` half width in cm every 20 m from 0.

**The turn is a liberty.** The sun of these worlds stands at one place of the sky, 6.8° high. With 63° that is north-north-west (328° on the compass), and 71 % of the road lies in its light (Küblis 86 %). In truth it never stands there at that height: in June it gets as far as 297°, and then 40 % of the road is lit. The first 2.1 km lie in the shade of the ridge either way. Whoever wants the true evening sun sets `TURN` to 94 in `frame.json` and runs `course.py`, before the world is built.

## 4. The run file, `site/run-heuberg.js`

Has everything `run-kueblis.js` has except `FORK` and `CUT`, plus `BRAKE` (as Schiers) and `NARROW` (see section 6).

- **Newcomers** are guided to 335, through the first four tight bends; to let go before or between them would be to let them fall. Their keys count all the same. The hint for sliding comes at 155, the one for tucking at 355, warnings before the bend at 596 and the needle curves at 2282 and 2440.
- **Cars:** 9 to 12 a ride, about four of them on the 11 km of lane. 24 places, each tried with the scatter of 18 m the game gives it, at three speeds of the car: 1512 meetings, none hit, the car in view for at least 2.5 s and mostly over 4. Two places for somebody in a hurry (11,780 and 12,425), both right-hand bends one sees into. On the lane a car leaves a metre and a half of asphalt.
- **Nico:** his times come from his own plan, at the same place between slowest and fastest as on Küblis: first ride 772 s, fastest 627, slowest 861. In the demo he rides 694 s, so that he stays in sight without touching.
- `BRAKE:[10,6.4,2.5,1.5,.8]` is a cautious one of 75 settings tried, 69 of which come down without a fall. The fastest needs 9 s less, but those brake so late that a small change brings a fall.
- `shaders` is still `alpine` of the road to Küblis, a stand-in (section 7).
- `site/run-heuberg-ground.js` is a level stand-in for the ground beside the road.
- `site/lines-heuberg.js` is the outline for the start screen, an entry in the form of `lines.js`. It goes into that list when the road is shown. **With three players the game needs it** (`board_` in `duo.js` stops with an error without it), as it does for Schiers.

## 5. Rides

Made by the computer in steps of 1/120 s, as the game does, with the game of `fork/site` and the corrections of section 6.

- Alone on the empty road: 696.8 s, **no falls**, mean 66 km/h, top 107 km/h at 10,291, never nearer than 0.46 m to the edge. Nico at his fastest reaches 120 km/h (Küblis 128). The 17 % at the top does no harm: the needle curves come 100 m later.
- Against Nico with cars: 48 rides with different cars and goals, no falls, nobody touched. He comes home within 0.3 s of his goal; on the very first ride 6 s later, because he waits there for whoever is behind him, as on the other roads.
- 2, 3 and 4 riders, three rides each, the last with punches: **all come down**, no bad numbers, at most 10 cars at once (the game allows 12 to 14). They fall 35 times in these nine rides, on Küblis 23 times in the same test, which is as often by the kilometre: pushed by the others, above all in the needle curves at 226 and 257, or hit by a car.
- The run-out needs 30 m (`STOP`), as on the other roads: alone the page lets the time run out over them, in a group the riders brake to a stand. That is how the code has it; it was not watched here. The autopilot crosses the line with about 60 km/h.

## 6. What this road needs of the game

`site/` and `fork/site/` were not touched. `k2/mix.mjs` copies a game together in `play/` (not in git) and makes four corrections there. **They belong into the game:**

1. `game.js`, `need(s,t,to=1e4)` → `to=1e9`. Nico takes metre 10,000 for the end. Without it he rides the first 6 km flat out whatever his goal, and dawdles afterwards.
2. `game.js`, `dodge`: on a lane of 3.3 m the autopilot keeps too little room from a car. It now takes the car's place and width into account.
3. `race.js`, `between`: with several people, cars turn in anywhere and one in five cuts the bends. Not before `RUN.NARROW` any more.
4. `map.js`, `fit`: the map in the corner draws the whole road on one canvas, here 12,600 x 5800 pixels, 290 MB, and with four players four times. Now at most 36 million pixels, 144 MB, as for Küblis (138 MB). Tried in a browser (`k2/map.py`).

Küblis, canyon, forest and coast ride the same in every digit with them (`k2/same.mjs`). On Schiers Nico keeps a steadier pace, the riders dodge a little more, and the map is a little coarser.

What else 13 km ask for:
- **Light probes:** `ENV:52` (metres between two of them) instead of 40, because each is a layer of a texture and every graphics card is only sure to allow 256. With 52 it is about 254.
- The path, the stretches of 20 m and the counts of cars hold. Nico's plan takes 3 s here (Küblis 1.9), spread over the loading.
- The world file of Küblis is about 126 MB unpacked. Expect a third more, if this one is built as densely.

## 7. What comes next

1. The world: near heights, woods, meadows, streams, houses, side roads, as for Schiers. `real/raw/` has the land register and the aerial picture for 300 m to each side, `real/fetch.py heights` the ground and surface models.
2. A look file of its own. `run-kueblis-look.js` carries the turn of 119°, the places of Küblis' aerial pictures and the end of its slabs.
3. The gravel piece at 3140 to 3450, the white parapet at 3300, the bridge at 7560, the embankments in the needle curves.
4. The real ground file, then the entry in `roads.js` (as in `mix.mjs`, `hidden:true` until it is done) and in `lines.js`.
5. Then all of section 5 once more, and a look at it on a real graphics card.

Seen on the way, not part of this road: on Schiers the autopilot falls at 7132 in about every second ride with cars, with or without the corrections above.

## 8. Data and scripts

Python: `.venv-geo/bin/python` in the worktree, not in git; elsewhere `python3 -m venv .venv-geo` and `pip install numpy scipy opencv-python pillow`. `k2/map.py` needs the shared `.venv` (playwright). Node for the rest. Data: swisstopo and the cantons, by geo.admin.ch, the same sources as for the other roads.

| In `real/` | |
|---|---|
| `fetch.py [fine] [heights]` | fetches what is missing, nothing twice. `raw/` (100 pictures, 21 MB) is in git; `fine/` (aerial picture at 0.2 m along the road, 20 MB) and `cog/` (height models at 0.5 m, 212 MB) are not |
| `route.json` | the rough line from swissTLM3D, 66 ways with their numbers |
| `road.py` → `trace.npz` | the true middle, height and width, every metre |
| `line.py 13118` → `bends.npz` | the bends of the course |
| `course.py` → `profile.npz`, `../site/run-heuberg-course.js` | heights, widths, the file for the game |
| `kpath.py` | the course in Python; run alone it compares it with the survey |
| `draw.py`, `strips.py` | the course over the pictures, from above and pulled straight |
| `sight.py` → `sight.json` | how far one sees a car, every 5 m, with trees and houses in the way |

In this order everything from `road.py` on can be made again in less than a minute; it was, and gave the same bytes.

| In `k2/` | |
|---|---|
| `mix.mjs` | makes `play/`; run it first and after every change. `GAME=<folder>`: another game than `fork/site` |
| `facts.mjs`, `tune.mjs`, `nico.mjs`, `meet.mjs` | numbers of the road, brakes of the autopilot, times of Nico, places for cars (`LIST=1`: those of the run file) |
| `sim.mjs`, `pace.mjs`, `race4.mjs` | the rides of section 5 |
| `same.mjs`, `map.py`, `lines.mjs` | the other roads unchanged, the map in the browser, the outline |
