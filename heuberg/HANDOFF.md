# Handoff: the road from the Fideriser Heuberge

Written on 27 December 2026 for a Claude that has not seen the earlier conversation. The owner asked for "the route from fideris heuberge down", on the other side of the valley, "in the same quality" as the road to Küblis. It is a course of its own, name `heuberg`, title "Heuberge", without a fork and without a shortcut.

**The world is built and the road can be ridden** (`index.html?run=heuberg`). Section 7 says how it is made, what was seen on a graphics card, what was only simulated and what is left. Sections 1 to 5 are the road and the rides, 8 to 11 the survey of road and surroundings, 12 what the builder had to learn, 13 how large it became.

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
| steeper than 10 % | 37 % | 46 % | 55 % |
| needle curves (over 100° in one go) | 15 | 10 | 21 |
| tightest radius | 9.0 m | 10.2 m | 9.0 m |
| straights of 60 m and more, every bend wider than 150 m | 18 % | 19 % | 5 % |
| longest straight (nowhere more than 1 m off the line between its ends) | 229 m, from 11,104 on | 251 m | 213 m |
| steepest 50 m | 17.2 % at 187 | 18.3 % at 2042 | 18.3 % |

**For the start screen** (`facts.mjs`, last line; for the other two roads it gives the same numbers as `mountains.js` on the branch `select`; metres from the start): km 12.8, down 1232, hairpins 15, straight 18, longest 229, nico 774, steep [112,17.2,50], tight [161,9.0]. The road has a mountain of its own there, `heuberge` in `MOUNTAINS` of `k2/model.mjs`: the box of the Prättigau (N 1197800 to 1204200) does not hold it (N 1193100 to 1199300).

Parts: 75 to 2166 concrete, 10.5 %; to 7560 alp and meadows, 9.6 %; to 11,060 woods, 10.1 %; to the finish 7.5 %. Three needle curves and one more tight bend follow each other without a pause at 178 to 332, at the foot of the steepest piece of the whole road.

**The finish lies on Fideriserstrasse at 12,900**, on the only straight after the last needle curve (12,825 to 12,915), nearly level (1.9 %), where the wood ends and meadow and valley open. A rider stands 30 m later, where a wide left bend (radius 50 to 65 m) begins, and the real road goes on to the stop line, 218 m behind the finish. Down at the junction itself there is no room: main road, station and railway. The first survey ended about 550 m farther on, but that piece is the main road along the valley. In the village Heubergstrasse becomes Fideriserstrasse at 11,060, so the way does not touch Alte Gasse. There are no steps and no barrier.

**The start lies at 75** as on the other roads, with the Berghaus behind it. The rider sets out with 10 m/s and not 17: with 17 he comes to the first needle curve, 100 m on, too fast for the autopilot.

## 2. How true it is

| | |
|---|---|
| middle of the road, beside independent witnesses | median 0.11 m, 95 % under 0.35 m, 99 % under 0.51 m, outside the tight bends |
| middle, beside the survey it was made from | median 0.05 m, 95 % under 0.17 m, worst 2.3 m |
| height | median 0.00 m, 98 % within 0.25 m, worst 0.58 m. The profile service of swisstopo says the same, 95 % within 0.22 m |
| width, outside the tight bends (12.1 of 12.8 km) | median 0.01 m, 90 % between 0.05 m narrower and 0.57 m wider. On 79 % of the road it was read from the picture, elsewhere from the register plus 1.0 m |

- **Checked again on 27 December, against the author's own work.** Witnesses: the edges of the asphalt in two flights at 10 cm (2022 and 2025), found by another method, and the land register; where two of the three agree (68 % of the road). The first line ran 0.6 to 1.35 m beside the road in 45 places (561 to 615, 1368 to 1516, 8464 to 8637, 10,882 to 11,010, 11,513 to 11,550 and others), because the search through the pictures goes straight on where the road swings a little to the side. In the village house walls stood up to 1.2 m inside the asphalt. `real/moved.json` moves the middle there, by 1.24 m at most, on 2265 m in all; the metres of the course changed by half a metre at most. Now one outline of the register reaches 6 cm into it (section 9), no other.
- The right road over the whole length: all 66 ways of swissTLM3D in their order. No climb before the finish, also by the profile service. **The finish at 12,900 has room:** straight, white lines on both sides, the wood ends there (picture of 2025).
- The course is 0.2 m narrower than the asphalt on the median (independent, 10 cm; 5 to 95 %: 0.5 m narrower to 0.4 wider), on the slabs 0.2 m wider.
- More than 0.8 m beside it only in needle curves whose real middle has a radius of 7 to 8 m, since the game needs 9 m: 2290 to 2320 (2.3 m), 3290 to 3310 (1.7), 5160 (1.0), 5870 to 5900 (2.0), 6910 to 6950 (1.6). There the asphalt bulges up to 2 m over the real outer edge. The world has to make room for that.
- **In the tight bends (750 m in all) the asphalt is at least 4.7 m wide**, as on the road to Schiers, since a radius of 9 m needs room. On the lane that is 0.8 m more than in truth in the middle and 2.3 m at most (2460).
- The other way round, real asphalt reaches beyond the course at the turning pad outside the needle curve at 2458 (4 m), at lay-bys in the bends at 2280, 5200 and 9655, in the yard at 10,390 and on the village square. `real/places.json` has the metres and sides. The world should show it.
- The course is 2.90 to 8.56 m wide. Four places were set by eye, because shade or a yard deceived the measuring (`BY_EYE` in `course.py`).
- More than 0.5 m off in height only at 20 to 30 (forecourt, before the start), 10,380 and 11,010 (both in tight bends in the village and above it).
- The rule "never under 1.2 % down" was never needed: the flattest place before the finish has 1.8 %.
- **The trap with the bridges:** the ground model is cut out under them. On this road that is one place, 7552 to 7563, where the road crosses a track; without the surface model it would dip there by 4 m and climb again. The deck is taken from swissSURFACE3D. At the stream at 3300 the ground model has no gap, both models give the same height there.
- The land register does not show the road on 0 to 45, and lies 2 to 5 m west of the real one between 3590 and 4480 (an old survey). There the aerial picture, the ground model and swissTLM3D decide.
- Every metre was looked at over the aerial picture and the register (`strips.py`), and every needle curve, start and finish from above as well (`draw.py`).

Surface: slabs of concrete 58 to 2166 (in truth as well), a patch of asphalt 2167 to 2172, **gravel with cross drains 3136 to 3417**, asphalt everywhere else. White lines along the edges from 11,280 down, none in the middle (`real/paint.json`; what looks like a line from 11,060 to 11,280 is a pale kerb). `real/places.json` lists side roads, tracks, lay-bys, yards and names along the way, read by eye to about 5 m.

## 3. Coordinates

As in `schiers/HANDOFF.md`, section 4, with other numbers. They stand in `real/frame.json` and nowhere else: `course.py` writes them into the course file, the run file takes them from there, `facts.mjs` checks them.

- dE = E - 2775000, dN = N - 1196250, T = 63°
- x = dE·cos T + dN·sin T, y = dN·cos T - dE·sin T, z = height - 690. A direction in the world is the compass bearing + 63°.
- Back: E = 2775000 + x·cos T - y·sin T, N = 1196250 + x·sin T + y·cos T. In Python: `toXY`, `toEN` in `real/kpath.py`.
- Format of the course as on the other roads: 6 m pieces after a lead-in of 2 m, `SEGS` (bend at the end of the piece in 1e-5 1/m, + right; grade in 1e-4, + down), `HW` half width in cm every 20 m from 0.

**The turn of 63° is only the frame of the geometry and stays.** The owner wants to choose between morning light, evening light and the shifted sun; light and shape are being separated on the branch `light`. For whoever makes the lights of this road:

- The sun of the game as it is stands at one place of its world, 6.8° high. With 63° that is 328° on the compass (north-north-west). In truth it never stands there at that height: on 21 June it is 6.8° high at 297° (and at 63° in the morning), at every other date farther south.
- By the author's calculation, not checked again: at 328° 71 % of the road lies in the light (Küblis 86 %), at 297° 40 %; the first 2.1 km lie in the shade of the ridge either way. Of the mountains in view (Rätikon, from the south) between 3.5 and 14 km the sun at 328° reaches 10 to 22 %, at 297° 30 to 48 %, at the finish 11 % (`real/horizon.py sun`).

## 4. The run file, `site/run-heuberg.js`

Has everything `run-kueblis.js` has except `FORK` and `CUT`, plus `BRAKE`, `NARROW` and `WIDE` (where cars may turn in between riders far apart, `race.js`).

- **Newcomers** are guided to 335, through the first four tight bends; to let go before or between them would be to let them fall. The hint for sliding comes at 155, the one for tucking at 355, warnings before the bend at 596 and the needle curves at 2282 and 2440. **Without the correction of `play.js` (section 6) they fall as soon as they hold the key for tucking.**
- **Cars only where two get past each other**, as on the other roads: 13 places below the village and six on the lane that have at least 4 m of asphalt for 20 m to each side (5176, 8606, 9310, 10,230, 10,590, 10,752). 8 to 10 cars a ride, two or three of them on the lane. Before, nine places of the lane were 3.0 to 3.9 m wide. Each is tried with the scatter of 18 m the game gives it, at three speeds of the car: none hit, the car in view for at least 2.5 s and mostly over 4. That is harder than what Schiers asks for (a standing car seen from 60 m): of 16 places on the lane that pass that test, 14 show the moving car for only 1.0 to 1.8 s. Two places for somebody in a hurry (11,780 and 12,425), both right-hand bends one sees into.
- **With several riders no car comes on the lane at all**: `WIDE` takes it away. The six places are for one who rides alone against Nico.
- **Nico:** his times come from his own plan (874.7 to 620.3 s on this line), at the same place between slowest and fastest as on Küblis: first ride 774 s, fastest 624, slowest 862.
- **`DEMO:695` hangs by a thread.** In the demo the autopilot needs 702 s, so the two ride close together, and with 694, 700 or 706 they throw each other down. With 695: 48 rides, no touch, Nico nearer than 60 m for 45 % of the time. After every change of the line, of `BRAKE` or of `NICO`: `k2/demo.mjs`.
- `BRAKE:[10,6.4,2,.6,.8]`, the values of Schiers. 72 settings tried, all of them come down alone; with these nobody falls either when three or four start together and steer cleanly. The ones of before were 6 s faster, but one or two of three or four were pushed off the road at 260 in every race.
- `shaders` is `run-heuberg-look.js` (section 7); `run-heuberg-ground.js` and `run-heuberg-sides.js` come out of the builder.
- The outline `lines-heuberg.js` is gone: today's game takes the roads from `mountains.js`, and the board of three players makes its own outline for a road that is not in there (`shape` in `duo.js`).

## 5. Rides

**Simulated only**, in steps of 1/120 s as the game does, with the game of `join` and the corrections of section 6.

- Alone on the empty road: 702.6 s, **no falls**, mean 66 km/h, top 100 km/h at 10,298, never nearer than 0.46 m to the edge. Fastest places: 929 to 1142 (behind Nico), 3882 to 3955, 10,257 to 10,322, 10,750 to 10,958, 11,425 to 11,695, all over 90 km/h.
- With cars and Nico at six goals, 60 rides: **no fall by a car.** Nico keeps every goal to 0.7 s, on the very first ride up to 7 s late, because he waits. With 720 s as his goal he and the autopilot, who are equally fast then, throw each other down at 3280 in every one of these rides; for the autopilot only, no person rides like it.
- **2, 3 and 4 riders, 30 races each: all come home.** Falls in all 2, 22 and 20 (Küblis in ten races each 15, 24, 44; Schiers 27, 49, 62), none on the lane by a car. In half of the races they steer a little unsteadily: then one of three falls at 261, one of four at 4127.
- People, by a model that sees late, steers with keys and misjudges the brakes. Falls a ride for a good, a usual, a weak one: 3.4, 15.5, 37 with cars, 3.4, 13.8, 36 on the empty road (with cars Küblis 1.8, 6.1, 14, Schiers 5.1, 13.7, 30). By the kilometre it is a little easier than Schiers and twice as hard as Küblis.
- **The start is the hardest place of the road.** Whoever brakes as late as he may on Küblis falls once or twice in the four tight bends at 178 to 332, below the steepest piece, every time. A good one who brakes as early as the autopilot does not fall there in 24 rides. A slower start (7 or 8 m/s) hardly helps a group.
- One habit from top to bottom: upright and sliding where needed 760 s, no fall. Always tucked, sliding where needed: 28 falls, the first at 1009. Always tucked, never sliding: 95. Never sliding, upright: 25.
- **Behind the finish:** alone the rider stands at 12,930, groups at 12,933 to 12,937, no falls, nobody over the edge in 240 crossings by people and autopilots. The path goes on for 218 m.
- **He steps off and waits** (`site/rest.js`, section 17 of the shared handoff): the first one 24 m behind the line, as everywhere; the run file needs no `REST`. One comes over this line at 16.4 m/s (59 km/h, Küblis and Schiers 10 m/s), so he throws a slide first and then puts a foot down. `k2/rest.mjs` and `k2/restcam.mjs` know that speed. With 17 m/s all is well but one number: who crosses the line sliding at 14 m/s has a foot that jumps 4.04 cm in one picture, the limit is 4. Schiers has 4.3 cm at that speed, so it lies in `rest.js` and not in the road; it is not to be seen in the pictures. With 40 m instead of 24, and with 14, 20 and 24 m/s, the same.
- **Two known faults of the game held here too, and the repairs in `race.js` cure them.** Riders far apart: one who is 450 m behind met 108 to 122 cars a race, about 100 of them on the lane, and fell 41 to 44 times; now 6 cars and no fall. Touching behind the finish: 9 of 25 races with two riders and 23 of 25 with four rolled on, up to 210 of the 218 m; now none, 37 m at most.

## 6. What this road needed of the game

Five corrections, all in `site/` since 27 December (`game.js`, `play.js`, `map.js`): Nico no longer takes metre 10,000 for the end; the autopilot and Nico keep to the side for a car on narrow roads too; no car comes into being less than 45 m before a rider; the key for tucking does not take the brakes off while the start rides by itself; the map in the corner is never larger than 144 MB. `node heuberg/k2/proof.mjs` shows two of them.

What else 13 km ask for:
- **Light probes:** `ENV:52` (metres between two of them) instead of 40, because each is a layer of a texture and every graphics card is only sure to allow 256. With 52 it is 254. The builder reads the number from the run file.
- **`WINDS` and `REACH` end at 9000 m along the road** and the road is 13 km long. That holds: of 5253 pairs of places farther apart than that not one sees the other, by the ground model.
- **No net of the world over 1,048,576 triangles**: `see.js` keeps the number of a triangle in 20 bits.
- Path, tables of the paved ground, counts and numbers of cars hold. `MOST:1040` is enough for Nico's slowest plan (875 s). The plan takes 2.8 s here (Küblis 1.8), spread over the loading.

## 7. The world: how it is made, what was seen, what is left

**Build it:** `cd schiers/k2`, `nice -n 10 node --max-old-space-size=6000 build.mjs heuberg` (5 to 6 minutes, `quick heuberg` 2 to 3 with coarse light). It writes the shape (`site/assets-heuberg/world-<hash>.png`, `world.json`), the light `low`, `site/run-heuberg-ground.js`, `-sides.js` and `-walls.js`. Then `build.mjs heuberg light=morning` and `light=evening`, each writes only its folder. After every change of the shape all three again; `id` in the files refuses a light that belongs to another shape. The same input gives the same bytes. When all three are there, cut the world into pieces: `k2/outlook.py heuberg <folder>`, `node --max-old-space-size=8000 schiers/k2/split.mjs heuberg <folder>` (`HANDOFF.md` at the top, section 21). `full.mjs` knows only Küblis and Schiers. Before it, on a new computer, the surroundings of section 8 (`land/`, `near.f32` and so on are not in git).

**Where what is:**
| | |
|---|---|
| `schiers/k2/place.mjs` | the table of the roads: where their survey lies, origin, turn, what is laid over what, in how many parts it is packed. This road is one entry in it |
| `schiers/k2/alp.mjs` | everything that only this road has: true roofs, inn, lift stations, all of `things.json` (walls, rails, fences, cars, lifts, wires, posts, poles, culverts, troughs, benches, bales, drains), boards, alder and young spruce, heath, stones, short grass on the alp, narrow brooks. The shared files call it in some fifteen short lines behind `ALP` |
| `site/run-heuberg-look.js` | the look: that of Küblis with other places of the far pictures, concrete 58 to 2166 with joints, stains and marks of tyres, gravel 3140 to 3417, colours of the alp, the floor of the wood across the gorge, lacquer of the cars, the boards |
| `site/lights.js`, `HEU` | the three suns of this road and how bright its shade is |
| `site/assets-heuberg/pd_*, pn_*` | far pictures 19 to 28 as on the other roads (`real/relief.py`), **29 the boards** (`real/signs.py`), **30 and 31 the open bowl round the first 2.3 km at 1.9 m a point** (`relief.py 30 31`), twice as fine as the rest, because there one sees far |
| `site/assets-heuberg/<light>/far_*.jpg` | how much sun reaches the slopes one sees from afar (`real/far.py [light]`; only when a sun or the relief changes) |
| `site/mountains.js`, `site/assets/model_heuberge_*` | the mountain on the start screen (`k2/model.mjs`, `k2/model.py`), `start_heuberg.webp` its picture (`k2/startpic.py run=heuberg`) |

**The three suns** are not those of Küblis. The road lies in a valley that is open to the north only: the evening sun of Küblis (272°, 6.8° high) would not reach its first 4.5 km at all.

| Light | bearing, height | how much of the road it reaches (ground only, without trees) |
|---|---|---|
| `low`, first choice | 336, 11.5 | 90 %, 87 % of the first 2.3 km |
| `morning` | 70, 11.3 | 77 % |
| `evening` | 286, 15.1 | about 60 %, nothing above 4500 |

Morning and evening are true ones of a day in June, `low` is chosen for its light, as on Küblis. The sky of the morning is the one of Küblis with its sun lifted from 8.5 to 11.3° (`table` in `lights.mjs`), so no new photograph was needed. `turn` is how far the sky is turned; the world of this road is turned by 63°, not by 119.

**Beside the lane** the kind of the ground stands in the fourth value of the net: 1 asphalt, 2 gravel, 3 concrete, and everything between (the other roads: .15, .35, .6). Where a concrete lane runs out into a gravel track, `loose_` in `sides.mjs` blurs the border.

**A fault of the shared shaders, repaired here only:** outside the map of the shade (some 80 m round the rider) trees, stones and grass take their sun from `o.sd.y`, and `build.mjs` writes a half there for every plant of the real roads. So whole trees shine in the shade of a mountain, on Küblis and Schiers too (Küblis in `low`, metre 8000, left). The true value is `o.l.w`; `run-heuberg-look.js` puts it in place. One line in `run-kueblis-look.js` would cure the other two.

**What is guessed:** heights of rails and wires, colours of houses and cars, what stands on the boards except the name of the village and the zone, the shape of the inn's windows. The belts of alder that the survey has only as single bushes (within 130 m) are closed after the land cover out to 420 m.

**Checked on the finished world:**

*Counted* (`k2/holes`, `gaps`, `slits`, `poke`, `clear.py`, `streets/k2/j/samesides.mjs`):

| | Heuberge | for comparison Schiers |
|---|---|---|
| holes in the ground | 13 single points at the edge of the road, 3.3 m² | 20, 5.0 m² |
| gaps between road and land | 2 places, 0.05 m² | |
| slits | 76 with together 80 m, highest 1.34 m, nearly all more than 40 m off; the four worst looked at, not visible from the road | 54, 44 m, 1.03 m |
| ground poking through | 16 points, all 39 m away or more | |
| drawn but not rideable | 5 points, 0.24 m at most | |
| what stands in the road | nothing. Nearest: house 0.29 m, wall 0.29 (3309), parked car 0.31, trunk 0.38 | |

*Simulated:* alone 702.6 s, with Nico and cars 698.2 s, no falls. Groups of 2, 3 and 4 all get down (686 to 720 s, single falls). The places of the cars were looked for again with the finished houses, trees and walls: all 19 stay, 0 hits, in view for 2.5 s at least. Demo: 0 touches.

*Seen on a real graphics card, with the real rider:* `low` every 150 m, `morning` and `evening` every 300 m, every needle curve from the ride and from above beside the aerial picture, bridge, village, lift stations, start screen with a ride from it. The shaders of all four roads compile (`k2/wgsl.py`).

*The others did not change* (after `join` with the lane to Rüti was merged): Küblis in full with its evening comes out byte for byte as stored, before that merge in all three lights. Schiers with Rüti in the quick build is byte for byte what the builder of `join` makes; it was not built in full here. The Heuberge themselves, shape and three lights, come out as stored.

*Speed* (1920×1080, median of a picture, one after the other, `heuberg` against `schiers`): 

| riders | Heuberge | Schiers |
|---|---|---|
| 1 | 26.3 ms (card 21.9) | 26.0 (card 21.2) |
| 2, side by side | 36.1 | 35.1 |
| 4 | 51.3 | 56.0 |

Mean of seven places here and six there, while other jobs ran on the machine; good for the comparison, not as a frame rate. Loading from the own disk 2.6 to 3.5 s against 2.7 to 2.8, memory of the page 398 MB against 372 to 399. From "Ride" on the start screen in a fresh browser, with the shaders still to compile, about 20 s, as for Küblis.

*Falls at houses* (`k2/fallhouse.py . heuberg 60 <out>`): 43 thrown at them, 41 hit one, none ends inside.

## 8. Data and scripts

Python: `.venv-geo/bin/python` in the worktree, not in git; elsewhere `python3 -m venv .venv-geo` and `pip install numpy scipy opencv-python pillow`. `k2/map.py` needs the shared `.venv` (playwright). Node for the rest. Data: swisstopo and the cantons, by geo.admin.ch, the same sources as for the other roads.

| In `real/` | |
|---|---|
| `fetch.py [fine] [heights]` | fetches what is missing, nothing twice. `raw/` (100 pictures, 21 MB) is in git; `fine/` (aerial picture at 0.2 m along the road, 20 MB) and `cog/` (height models at 0.5 m, 212 MB) are not |
| `route.json` | the rough line from swissTLM3D, 66 ways with their numbers |
| `road.py` → `trace.npz` | the true middle, height and width, every metre. Reads `moved.json`: how far the middle was moved by the two flights and the register |
| `line.py 13118` → `bends.npz` | the bends of the course |
| `course.py` → `profile.npz`, `../../site/run-heuberg-course.js` | heights, widths, the file for the game |
| `kpath.py` | the course in Python; run alone it compares it with the survey |
| `draw.py`, `strips.py` | the course over the pictures, from above and pulled straight |
| `sight.py` → `sight.json` | how far one sees a car, every 5 m, with trees and houses in the way |

In this order everything from `road.py` on can be made again in less than a minute; it was, and gave the same bytes.

**The surroundings**, in this order (all together about five minutes; what they need from outside: `k/real/` and `schiers/real/raw-kueblis/` of this repository for the far ranges):

| In `real/` | writes | |
|---|---|---|
| `fetch_land.py` | `land/` (not in git, 137 MB), `raw/` | pictures, woods, land cover, heights beyond 300 m, lifts, streams, power lines. Everything once |
| `heights.py` | `near.f32`, `far12.f32`, `range_v.f32`, `range_i.u32` (not in git) | heights near and far, the ranges out to 48 km |
| `houses.py` | `houses.json` | |
| `trees.py` | `trees.json`, `bushes.json` | |
| `prep.py` | `cover.u8`, `roads.u8`, `land.u8` (not in git), `surf.json`, `brooks.json`, `crossings.json`, `course.json` | woods, land cover, side streets, yards, streams |
| `paint.py` | `paint.json`; `near/` (not in git, 7 MB) | everything painted, from the 10 cm picture |
| `things.py` | `things.json` | walls, rails, posts, poles, lifts, cars and so on |
| `sides.py` | `../k2/sides-heuberg.bin` | what is paved beside the road |
| `relief.py` | `../../site/assets-heuberg/pd_*.jpg`, `pn_*.jpg`, `relief.json` | aerial pictures as the far ground, 10.5 MB. With numbers of layers behind it only those |
| `signs.py` | `pd_29.jpg`, `pn_29.jpg` | the boards beside the road |
| `horizon.py [sun]` | `horizon.json`, `horizon.jpg` | the skyline with names |
| `far.py [light]` | `../../site/assets-heuberg/<light>/far_*.jpg` | how much sun reaches the far slopes. Needs node for `lights.js` |
| `clear.py` | | how much room everything leaves beside the road |
| `check.py` | | all of it drawn over the aerial picture, from above or along the road |

`way.py` holds what the others share: the course, its bridge, and lanes and yards read off by eye. **When the line moves:** what was read off by eye is written as metre and distance from the line of `read.npz`, the one it was read against, so it stays where it was seen. After every change of the course run `houses.py`, `trees.py`, `prep.py`, `paint.py`, `things.py`, `sides.py`, `clear.py`.

| In `k2/` | |
|---|---|
| `facts.mjs`, `tune.mjs`, `nico.mjs`, `meet.mjs` | numbers of the road and of the start screen, brakes of the autopilot, times of Nico, places for cars (`LIST=1`: those of the run file) |
| `sim.mjs`, `pace.mjs`, `race4.mjs`, `demo.mjs` | rides alone, with Nico, in groups, and the demo |
| `proof.mjs` | two faults of the game and whether they are gone |
| `map.py` | the map in the browser |

After a change of the line: `course.py`, `sight.py`, `meet.mjs`, `nico.mjs`, `demo.mjs`, then the surroundings (section 9).

## 9. The surroundings

Counts for a box of 5.2 x 10 km (E 2772500 to 2777700, N 1191200 to 1201200). Within 300 m of the road they come from data at half a metre, beyond from coarser ones.

| | |
|---|---|
| houses | 1170, 168 of them within 70 m of the road, 271 plain huts on the alp. 426 dwellings, 265 barns, 174 sheds, 234 half barn, half dwelling. 30 are missing in the register and were found in the pictures, 5 of the register no longer stand (`real:0`). For 475 the true roof was measured (`r`: gable 385, pent 62, flat 28; pitch 0.36 in the middle) |
| trees | 24,526 single ones within 285 m, 61,823 beyond. Leafy or needles right in 91 % of 10,695 sure cases |
| bushes | 3563 within 130 m: 2468 green alder and other leafy scrub, 1071 young spruce, 24 low growth |
| paved | 81 nets, 3.4 ha beside the road, half of it gravel |
| streams | 138, 23 km. 16 pass below the road: 309, 372, 672, 899, 901, 975, 1074, 1365, 1573, 1774, 1854, 2047, 2902, 3298, 3299, 11,764 (`crossings.json`; `down`: how far below) |
| painted | 33 lines along the edges, 17 strokes in the two mouths and "ZONE 30" at 11,140 to 11,144 for whoever comes up |
| beside the road | 19 walls (650 m), 4 guard rails (229 m, all from 11,963 on), 10 fences, 75 guide posts from 11,195 on, 30 steel drains across the road, 54 banks (1.2 km: steps in the ground of 1.3 to 4 m), 15 wooden poles, 59 parked cars, 3 ski lifts with masts (3 km), a power line, troughs, benches, hay bales |

The largest bank is the wall on the right from 12,514 to 12,654: the road runs 4 to 6 m above the slope, with a rail. In the heights at 2.5 m it is a slope; `things.json` has it as `bank`, `wall` and `rail`.

Colours of the road in the aerial picture (sRGB): concrete 230/236/237, nearly white, with a grey seam in the middle and half a metre of gravel beside it; gravel 176/174/165; asphalt 150 to 170, all channels alike; the newest from about 12,700 to 13,116 much darker, 101/102/102. The asphalt below 2172 has a dark seam along the middle (seen at 2300 to 2400).

**Looked at:** the whole road, metre 0 to 13,118, twice in strips pulled straight, 45 m and 26 m to each side; everything paved at 20 places from above; from 11,000 on at 10 cm. After the line moved on 27 December: the village and three more places.

**Room beside the road** (`clear.py`): on the present line nothing that is drawn stands in the road, and nothing nearer than 0.3 m to its edge: no house, wall, fence, rail, post, tree (nearest 0.38 m), bush or parked car. For that nine house boxes were cut back (`cut`: square metres; most reached beyond the outline in the register) and 60 things stepped back (`back`: metres, at most 1.1), mostly where the course is wider than the road. The outlines of the register themselves: one reaches 6 cm into the road, four more leave less than 0.3 m.

| metre | side | E / N | room to the outline |
|---|---|---|---|
| 10,974 | left | 2775467.1 / 1198521.7 | -0.06 m |
| 10,928 | right | 2775502.9 / 1198514.3 | 0.02 m |
| 10,887 | right | 2775538.2 / 1198491.8 | 0.06 m |
| 11,000 | left | 2775437.5 / 1198532.4 | 0.27 m |
| 10,945 | left | 2775486.9 / 1198509.2 | 0.29 m |

They are true: in the village the walls stand at the asphalt. Three parked cars on the forecourt stood in the road itself (12, 15, 35) and were left out.

**Not certain:** heights of rails and wires are guessed; where the second pole of the wires crossing at 12,885 stands, in the wood on the right; some scrub on the left at 640 to 660 (the surface model is older than the picture); the hut roof at 9275 on the left lies 6 m beside its outline, under trees; a shed at 10,868 on the right without an outline; lay-bys on the right at 7203 to 7245 and 9497 to 9515. A building site at 13,050 to 13,110 on the left was left out.

## 10. What it looks like up there

The first 2.2 km lie above the closed wood, and this is what the two other mountain roads do not have.

- **A wide, open bowl**, not rock: mown meadows and alp grass up to the ridge, the summits round it 300 to 450 m higher and grassy, with pale scree only on the ridges and west faces. Rock is 0.1 % of the box, scree 2.4 %.
- **Where the trees end:** closed wood to about 1700 m; from 1700 to 1850 groups, half as high (12 m in the middle, not 25); from 1850 to 2000 single spruces of 5 to 6 m; above that hardly any, the last at 2200. Along the road there are 42 trees within 120 m on the first 500 m, 200 to 300 on each 500 m after that, 880 at metre 3000. **Do not plant woods by formula here** where the counted ones end.
- **Green alder** is the plant of this alp: dense, dark, even bushes of 2 to 4 m along every stream and in long belts beside the road (left at 1450 to 1560), up to 10 % of the ground between 1700 and 1850 m. Round, not pointed.
- **Dwarf shrubs** (bilberry, alpine rose, juniper): dark, brownish patches, 5 to 9 % of the ground, on humps and shaded slopes. **Fens** 3 to 4 %, 16 % beside the road between 1850 and 2000 m: brownish, wet, with small dark threads of water.
- **Mown meadows go up beyond 2000 m** near the road, some with the tracks of the mower in close parallel lines, greener where they are manured. Pale stones, a hand to half a metre wide, lie in the pasture, some five to ten on a hectare.
- **Huts:** small, single, of dark brown wood, roofs brown or grey; no fences beside the upper road, no guide posts, no lines. A strip of concrete three metres wide, nearly white, with nothing beside it but half a metre of gravel. Three drag lifts with single masts of 9 m stand in the slope.
- **No snow** in the pictures (late summer) on this side. The look of Küblis lets it begin at about 2450 m: Mattjisch Horn (2461) would just touch it, everything round the start stays green.

Colours in the aerial picture (sRGB, median, sun of midday). `land.u8` says which kind lies where:

| height, m | mown meadow | alp grass | dwarf shrubs | alder scrub | fen | wood |
|---|---|---|---|---|---|---|
| to 1000 | 78/108/62 | 90/105/71 | | | | 54/70/51 |
| 1300 to 1500 | 96/117/73 | 91/108/75 | 69/89/51 | 72/84/59 | 88/101/60 | 55/65/51 |
| 1500 to 1700 | 96/120/76 | 105/117/85 | 56/62/49 | 63/71/55 | | 54/61/50 |
| 1700 to 1850 | 105/117/78 | 105/115/81 | 68/74/55 | 68/75/56 | 107/113/77 | 57/64/52 |
| 1850 to 2000 | 103/110/72 | 103/110/76 | 77/80/56 | 61/67/50 | 101/104/69 | 61/69/52 |
| 2000 to 2200 | 108/112/73 | 110/113/79 | 79/81/53 | 53/63/42 | 104/104/71 | |
| over 2200 | | 127/129/95 | 81/83/56 | | | |

Put briefly: green over red falls from 1.38 in the valley to 1.03 at 2000 m. The look of Küblis starts to brown its meadows at 1670 m, which fits.

## 11. The mountains on the horizon

`real/horizon.jpg` shows four places, `real/horizon.json` nine, with bearing, distance and height of every summit (ground only, without trees). A direction of the world is the bearing + 63°. From this side one looks across the valley at the Rätikon and the Madrisa, which the other two roads have beside or behind them:

- **From the start:** left (274 to 295°) the ridge of Hinder Egg and Glattwang (2377 m), behind (186°) Mattjisch Horn (2461), right (73 to 130°) Höch Stelli and Zenji; between them, straight ahead in a gap from 5 to 55°, Drusenfluh (18°), Sulzfluh (26°), Schijenflue (34°) and Rätschahorn (49°), 12 to 19 km away and only 2 to 3° high.
- **From 1300 and 2500** Madrisahorn (58 to 60°) joins them, and from 2500 Schesaplana (351°, 19 km).
- **In the meadows, 6450:** the widest view. Vilan (318°), Naafkopf, Tschingel, Schesaplana, then Chrüz (27°, 6.4 km, 7.5° high) with its meadows and villages in front, Rätschahorn (66°, 8° high). Here one sees the slope of the road to Küblis.
- **Below the village** the wooded hill across the river fills the middle; Rätschahorn and Jägglisch Hora (69 to 78°, 11.5° high) on the right.
- **At the finish** only the near slopes, 10 to 25° high.

Names, in the spelling of the national map, were asked from swissNAMES3D; "?" had none there. The aerial picture ends 14.4 km north of the middle, just before the crest of the Rätikon: beyond it, as on Küblis, the ranges have no picture and need colours by formula.

## 12. What the builder had to learn

All of it is done; kept because it says why. Today `NEW` in the builder means every road after Küblis, `OFF` the shared world of Schiers and Rüti, `ALP` only the Heuberge (`place.mjs`). The list was written before the work, the numbers of lines are those of 8de4147.

The builder is `schiers/k2/` on the branch `schiers`, read at 8de4147. It tells its two roads apart by one flag, `NEW`, on 63 lines. All survey files here have the form it reads for Schiers, and one or two fields more.

1. **`place.mjs`: a table with one entry a road** in place of `NEW`, which today means three different things: survey files in the newer form (yes here), forks off from another road (no), takes its first 2150 m from the finished world of Küblis (no). For this road:
   `NEAR {e:2772500,n:1191200,w:2080,h:4000}`, `MAP {e:2772500,n:1201200,w:5200,h:10000,hr:10000}`, `SIDES {file:'k2/sides-heuberg.bin',e:2773900,n:1192900,w:2100,h:6700}`, `DIR` = `heuberg/real/`, origin from `course.json`, `BASE` 690, turn from `frame.json`.
   Line by line, newer form (on): `land.mjs` 23, 70, 77, 78; `town.mjs` 72, 75, 102, 110, 137, 171; `build.mjs` 10 and 19 (without `SAME` and `side`), 42 to 46, 72, 82, 85, 86, 114; `sides.mjs` 8, 10, 16, 52. Fork or first stretch (off): `land.mjs` 6, 18, 44, 45, 62; `town.mjs` 74, 113, 114, 142, 147, 159, 160, 174; `build.mjs` 15, 27, 35, 37, 65, 69, 89, 94, 98, 110, 116, 118; `sides.mjs` 25 and what comes from `SIDES0`; all of `base.mjs`, `lane.mjs` and `mouth.js`. With `!NEW` stand things of Küblis alone: `town.mjs` 76, 92, 96, 151, 181.
2. **Fixed places.** Turn 119 (`land.mjs` 2). The far heights begin at 2760200 / 1181450 (`land.mjs` 15 has 2762250 / 1184700; the size, 2369 x 2369 at 12.5 m, is the same). The middle of the ranges is 2775000 / 1196250 and the wide net ends 13,300 m from it on all sides (`build.mjs` 93 and 96 have 2777050 / 1199500). The two bridges over the Landquart (`town.mjs` 174) and the boards (159, 160) belong to Schiers and Küblis.
3. **The run file** needs `BRIDGES:[[7552,7563]]` (a track passes 4 m below) and `PAINT:{FROM:0,LINES:<lines of paint.json>}`. `FROM` must be 0: before it the builder draws lines along both edges, and here there are none as far as 11,280. The true lines lie 0.6 m inside the edge of the course. `paint` of the same file has the form of Schiers' `paint.json`.
4. **The surface of the road:** `PANZER` 2166 is no steel-framed slab here but smooth, nearly white concrete, 58 to 2166; the shader has concrete for Schiers (`CONC`), use that. New: **gravel from 3140 to 3417**, and the 30 steel drains (`things.json`, `drain`).
5. **Woods:** `cover.u8` has no 255 (unknown), so the woods by formula must stay off inside the box, and outside it the tree line must be 1850 to 1650 m, not 1960 to 1760. `trees.json` has a sixth field (reach of the branches) near the road. `bushes.json` is new: alder and young spruce, two or three shapes.
6. **Houses:** skip `real:0`. New kinds: I (inn), L (station of a lift), P (round summer house, once, at metre 20). `r` gives each box its true roof: gable, pent or flat, which way, pitch, eave and ridge in metres above the sea; without it the builder guesses as before. `t` counts anticlockwise from the east, as at Schiers, although the comment in `town.mjs` says clockwise.
7. **Streams** as at Schiers, only 22 times as long: `brooks.json` 23 km, beds in `surf.json` (kind 8 with `bed`). Draw the thread of water only within some 300 m of the road. Pipes below the road at 16 places (`crossings.json`), with heads of concrete at 7 (`culvert`).
8. **`things.json`:** walls and rails from the list, not by the rule for steep slopes (`steep`): in the pictures the only rails stand below 11,963; guide posts from the list, not every 25 m; `bank` as a steep face in the ground or a wall; poles, lifts with cable and masts, wires, cars, troughs, bales.
9. **The look file** `run-heuberg-look.js`, from `run-kueblis-look.js`: turn 63° and the middle 2775000 / 1196250 in `swiss()`; places of the pictures from `relief.json` (19 upper half, 28 lower half, 20 to 23, 24 to 27; there is no 29); colours by `land.u8` or by the pictures, so that heath, fen and alder do not all turn into the same green; the snow line as it is.
10. **Light probes** `ENV:52` (section 6), and the probes of the builder at the same distance: it has 40 written in (`build.mjs` 107 and 109).
11. **Seven parts** in place of 4 or 6 (`build.mjs` 123).
12. `slits.mjs`, `holes.mjs`, `clear.py`, then the rides.

## 13. How large it became

| | Küblis | Schiers | Heuberge |
|---|---|---|---|
| path | 9632 m | 10,586 m | 13,118 m |
| strips beside the road, points | 914,888 | 1,005,480 | 1,246,020 |
| road, points | 173,367 | 190,539 | 236,115 |
| far land, points | 298,307 | 360,569 | 413,758 (794,214 triangles) |
| houses, streets, streams, points | 466,755 | 423,178 | 680,736 (655,354 triangles) |
| trees far away | 113,361 | 182,168 | 81,127 |
| tufts of grass | 914,829 | 961,875 | 1,104,881 |
| shape, unpacked | 130 MB | 141 MB | 178 MB |
| shape, packed | 16.4 MB | 18.5 MB | 21.8 MB in five parts, the largest 10.6 |
| one light, with sky and probes | 9 to 17 MB | 17 MB | low 13.7, morning 11.9, evening 13.3 MB |

