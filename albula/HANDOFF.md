# Handoff: the two roads over the Albula pass

The owner asked on 27 December 2026 for "the Albula-pass street, both sides", built as `TRACKS.md` says. Two courses of their own, without a fork:

| | `lapunt`, the south side | `filisur`, the north side |
|---|---|---|
| state | finished, on the start screen (mountain "Albulapass") | finished, on the start screen, the longest road of the game |
| start | the hump behind the pass, 2301 m (metre 1480 from the pass; chosen by the owner) | the pass, 2309 m |
| finish | above La Punt, 1788 m | above Filisur, 1046 m |
| length / fall | 6.5 km / 513 m | 20.0 km / 1263 m |
| steepest 100 m | 11.8 % | 12.1 % |
| needle curves | 8 | 8 |
| climbs after the start | none | three: 8388 to 8484, 12,983 to 13,272, 14,225 to 14,374 |

## 1. One set of scripts for both

`albula/real/` and `albula/k2/` serve both roads: `ROAD=lapunt python3 real/<script>.py`. What belongs to one road lies in `albula/<road>/`: `frame.json` holds the boxes, `eye.json` everything read off by eye, empty to begin with. A further road can be made with a copy of the two files instead of a copy of the scripts.

Order: `route`, `fetch fine heights`, `road`, `line`, `course` | `fetch_land`, `heights`, `houses`, `trees`, `prep`, `marks`, `things`, `paint`, `signs`, `sides`, `relief`, `sight`, `clear`, `far`.

New ones: `near.py` draws the road pulled straight, 10 dots a metre, for reading walls and rails by eye. `marks.py` finds guide posts and white lines in three flights by itself. `sun.py` tells what share of the road lies in the light for a place of the sun. `horizon.py` is still the one of the Heuberge and was not used.

## 2. South: how true it is

- **Middle** beside a second reading: median 0.01 m, 99 % within 0.55 m, worst 1.28 m (a needle curve that is tighter in truth than the 9 m the game needs).
- **Measured:** heights, 443 houses (22 within 70 m), 8937 trees within 285 m, 155 guide posts, 659 strokes of the middle line, white edge lines from 5944 on, 2.0 km of walls, 48 steps in the ground, power lines.
- **Read by eye** in the picture of 2025: where walls, rails and fences stand (`eye.json`), their height mostly measured.
- **Guessed:** the height of the masts of the 380 kV line (50 m, from the shadow), stone or white of some walls, the place of the sign of La Punt, colours of the houses.
- A building site of 2025 (5364 to 5433) is left out.
- La Punt is building a bypass since September 2025. It lies below the finish.

## 3. South: riding

**Only simulated,** `albula/k2/`: alone 343.3 s, no fall, mean 68, top 108 km/h. 40 rides with cars and Nico: no fall. Two to four riders: all get down, `bad` 0. Cars come up at 39 places, each in view for 2.8 s at least; seven bends where a car cuts the inside. None at 5790 and 6065: there it hit the rider now and then. Nico: `FIRST` 354 s, carried over from Küblis.

**The three builds** lie 1.2 % apart here (slim +0.98 %, heavy -0.26 %; 1 % was the limit elsewhere): the road is open and fast for long, and wind counts for more. Not tuned, since that would change the other roads. The choice of a build is still hidden in the game.

**Nobody has ridden it by hand yet.**

## 4. South: the world

`node build.mjs lapunt`, then `light=evening` and `light=low`: two minutes each. Lights: morning first (sun 124°, 16° high), evening (272°, 15°), low (84°, 8.5°).

**Seen on the graphics card** (Mac, Chrome): pictures every 150 m in the morning, every 300 to 400 m in the other two lights; the start from the start screen by keys, for all five roads; the start picture. No error of the graphics card. A simulated phone: 20 of 20 right, 606 MB of graphics memory at most. **Not seen:** a real phone, a whole ride by hand.

| Check | Result |
|---|---|
| holes | 5 single points, 1.3 m2 |
| gaps | 2, together 0.05 m2 |
| slits | 23, the worst 83 cm high at 4688, 42 m to the left, behind the rider's view |
| ground over the paving | none within 14 m |
| paving drawn and paving ridden | 0.06 m apart at most |
| end of the ride (`rest.mjs`) | a foot jumps 4.3 cm at the line, limit 4 (Heuberge 4.0) |
| falls against houses | none in a house |

## 5. What changed in the builder

- Sun and sky are worked out on several cores (`rays.mjs`, `many.mjs`): 2 s instead of 293. `prove` works them out again on one core and stops at the first difference; `alone` leaves the helpers out. **The Heuberge built with it are the published ones, byte for byte.**
- `LISTS` in `place.mjs`: a road with measured lists of things (Heuberge, both Albula roads). `HEU`: only what belongs to the alp of Fideris.
- `walls.mjs` did not know the road for roads in `site/`, so the list of houses for the camera came out short. Mended. **The published list of the Heuberge (`run-heuberg-walls.js`) still lacks some 16 houses**: build it again and look at it.
- `prep.py` works in tiles: a box of 15.5 x 13.6 km fits into memory.
- `k2/model.py <mountain>` makes only that mountain anew.

## 6. North: how true it is

- **Measured:** heights, 916 houses (1153 parts with their real shape, `forms.json`), 259,000 trees, 35 painted lines, 390 guide posts, the height of the walls, 46 places where streets and roads of the map meet this one, 26 railway bridges with 64 arches, 4.7 km of track, 26 tunnel mouths, the outer face of the rock at the Bergüner Stein.
- **Read by eye** in the picture from the air (`eye.json`): fences, walls and rails, 9 parked cars.
- **Guessed:** how high the rock hangs above the asphalt in the gallery (nobody measured it, the laser sees a cliff from above), how wide the arches of the viaducts are, colours of the houses, the places of the three signs (Preda, Bergün/Bravuogn, Filisur).
- **By rule:** in Bergün (`VILLAGE` in `frame.json`) the ground is paved up to the walls, except where the picture is green. The land register says nothing about what lies between street and house there.
- `fronts.mjs` moves houses that stand in the way of the road: 23 of them, 3 by more than 1.5 m (13,511, 13,546, 13,719).

New scripts: `rail.py` (track, bridges and tunnels from the map's line and the laser heights), `rock.py` (rock over the road), `pics.py` (lays the squares of the picture from the air along a long road by itself).

New in `frame.json`: `ROOFS` rock over the road, `OVER` where the railway crosses above, `VILLAGE` paved to the walls, `SCREE` where boulder fields may lie, `LIGHTER` the shadows of the mountains are taken out of the picture from the air (`relief.py`).

## 7. North: riding

**Only simulated,** `albula/k2/`: alone 1156 s (19 min), no fall, mean 62, top 106 km/h at 16,019. All three climbs can be ridden. 100 rides with cars and Nico: no fall. Races of two to four: all get down, the last after 1219 s. Cars come up at 99 places. Taken out because they caused falls: cars at 960, 11,940 and 12,060, deer at 840, 2500 and 8920. The three builds lie 0.85 % apart.

The race ends for everybody 300 s after the first one is down (`LATE` in the run file; elsewhere 120).

**Nobody has ridden it by hand yet.** Two questions only a rider can answer: whether 19 minutes are too long, and whether the climb after Bergün (14,225 to 14,374, up to 3.8 %) is a bore.

## 8. North: the world

In `schiers/k2/`: `node --max-old-space-size=9000 build.mjs filisur`, then `light=evening` and `light=low`: 16 minutes and 3 GB each. All three can run at the same time. **With `OUT=<folder>/` a light needs the `world.json` of the shape in that folder,** or the build stops at the very end, when all is worked out. Try things with `quick`. When all three are there: `k2/outlook.py filisur <folder>`, then `node --max-old-space-size=8000 schiers/k2/split.mjs filisur <folder>`, which cut the world into the pieces it is loaded in (`HANDOFF.md` at the top, section 21).

Lights: morning first (sun 112°, 25° high), evening (280°, 18°), low (304°, 12°).

**Seen on the graphics card** (Mac, Chrome): pictures every 150 to 270 m in the morning, every 350 m in each of the other two lights, all viaducts, the gallery, Bergün and the needle curves; the start from the start screen by keys, for all six roads, for this one in every light and with two players; a race over the network opened at one computer and joined at another. 20 to 31 ms a picture at 1920 x 1080 where it is heaviest, as on the Heuberge. **Not seen:** a whole ride by hand.

**Closed on phones and tablets** (`heavy` in `site/roads.js`): it would take 901 MB of graphics memory and 855 MB for the script there, the Heuberge 690 and 534 (`k2/phonemem.py 'road=filisur&slow'`, a simulated phone). The start screen shows it with "Only on a computer". The way to open it: fewer plants and a coarser far ground for phones, or the road in two halves, loaded one after the other.

| Check | Result |
|---|---|
| holes | 7 single points, 1.8 m2 |
| gaps | 11, together 0.29 m2 |
| slits | 196 over 331 m by calculation, most in steep rock 40 m from the road. At the six worst no sky can be seen in the picture |
| ground over the paving | 40 points, none within 30 m of the middle |
| end of the ride (`rest.mjs`) | a foot jumps 4.3 cm at the line, limit 4 (La Punt 4.3, Heuberge 4.0) |
| falls against houses | none in a house |
| the other roads | simulated times the same to the last digit; La Punt and Heuberge built again byte for byte the same |

**Known flaws:** trees on rock faces stand on it as if stuck on; at La Punt (not here) one of four players can stand before another in the picture after the finish (`restcam.mjs`).

What the builder learned for it, all switched on in the entry `filisur` of `place.mjs`, so that the other roads stay as they were:

- `rail.mjs`: viaducts, track, tunnel mouths and rock over the road, from lists. Walls for rider and camera with them.
- `town.mjs`: boulder fields (`SCREE`, laid with blocks, no grass) and still lakes. `STYLE:'engadin'`: how the houses look.
- `CUT`: where the ground is steeper than 48° nothing grows, and `site/run-albula-look.js` draws bare rock there right from the road's edge.
- `ENV` 82 m between two light probes (Heuberge 52), to stay below 256 layers. `site/see.js` sorts nets of more than a million triangles.
- `COARSE`: farther than 520 m from the road the ground lies in squares of 20 m.

## 9. Snow, stones and clear lakes (28 December 2026)

The owner asked for snow patches at the top, more and much larger stones, and the lake above Bergün (Lai da Palpuogna) as clear as it is. All of it is switched on in the two entries of `place.mjs`; no other road changes.

**Survey,** `ROAD=<name> .venv-geo/bin/python albula/real/<script>.py`, after `prep`:

- `lakes.py`: every lake of the topographic model: its outline to a tenth of a metre, its level, and how deep it is. **The depth is guessed** from the distance to the shore and, for Palpuogna, from how dark the water is in the picture from the air. `lakes.json`, `lakes.i16` (centimetres: below zero depth, above zero the way to the water).
- `blocks.py`: every single block over about a metre, found as a bump in the ground model with its half metres: place, height, length, width, direction. `blocks.json`; `stones.u8` says how stony the ground is, for everything smaller.
- `relief.py` as before.

**Builder:** `LAKES` (`lakes.mjs`): the ground goes on below the water as a bed, with nets of its own along the shore, and the water is a net by itself. `SNOW` (`snow` in `land.mjs`): old snow above 2250 m in hollows, below steep walls and on the shady side; 13 stretches with a low wall of snow beside the road. `BLOCKS` (`blocks.mjs`): six bodies with broken edges, laid where they were measured and leaning with the slope; smaller ones between them where the ground is stone. None where it is steeper than loose stones can lie: the ground model has many bumps in rock faces, and blocks there stuck out of the walls like shelves. Their outline stays 30 cm off the asphalt. No tree stands where the ground is steeper than 51° any more. `LEAF`, `BUSH`, `TOP`: up to which height broad leaves, bushes and trees stand. `LOGS`: sunken trunks in Palpuogna.

**Drawing:** `site/run-albula-heights.js` holds the ground, the snow, the beds and the blocks; `run-albula-look.js` puts it into the shaders. `site/water.js` draws the lakes in a pass of its own: it takes the finished picture and its depth, looks through the water with the bend it has, takes away red first and green last, lays the sky and the far shore on it as a mirror, and light nets on the shallow bed. Roads without a lake do not have that pass. Phones get the same water without the mirror (`plain.js`). Streams are clear as well, with a stony bed (`BROOK`), where they were milky with white spots.

`albula/k2/scree.py` makes the ground between the blocks: some 7500 stones with flat faces dropped on one another, seen from above (`site/assets/blockfield_d.jpg`, `_n.jpg`). `SCREE:true` in the run file loads it as an eighth kind of ground, and a ninth with it:

`albula/k2/pasture.py` makes the grass of the heights as it looks from a distance: 62 plain pieces of the pictures from the air near the pass (20 cm a dot), sewn together to 205 x 205 m that repeat without a seam (`pasture_d.jpg`): hummocks, steps of the cattle, single stones. A dot of the pictures that the game loads is one to two metres, and slopes 100 to 500 m away looked smeared like brush strokes. `pasture()` in `run-albula-heights.js` lays it over them as light and dark.

**Riding:** a block with a radius of more than 22 cm stops a falling rider (`TRUNKS` in the run files, `thingsOf` in `site/land.js`); nobody can ride where they lie. The simulated rides did not change.

**How much there is now**

| | La Punt | Filisur |
|---|---|---|
| blocks in all / longer than 2 m / longer than 4 m | 15,616 / 3203 / 1026 | 67,501 / 16,122 / 5365 |
| the largest | 11.5 m long | 12.4 m long |
| nearest to the asphalt | 0.58 m | 0.47 m |
| snow above 2250 m | 11.7 % of the ground, 1.8 ha within 60 m of the road | 16.4 %, 1.6 ha |
| download, shape / one light | 83.2 / 8 to 10 MB (+1.1) | 120.5 / 20 to 21 MB (+3.6) |

**Learned:**

- At the pass, 7 km from the middle of the world, a place has steps of half a millimetre only. The old noise had one or two values left there, and the scans broke into little squares close to the camera. `HASH` and `steps_` in `run-albula-heights.js` cure both, for these two roads. A further road that lies far from its middle needs them too.
- The number that used to be the length along the slope is the depth of the water now (`a.z` of the strips and nets). `site/main.js` worked it out anew for the first half metre beside the asphalt, and a black band of lake bed lay there.
- A picture from the air blurs as much across the view as along it when it is asked for with one number (`photo(p, s)`). With both directions (`photoA`) the graphics card keeps it sharp across.
- `k2/total.py <road>` opens the game and says what `TOTAL` in `site/main.js` has to be.

**Checks of the finished builds**

| Check | Result |
|---|---|
| simulated times of all six roads | the same to the last digit |
| the Heuberge built again | 14 files, byte for byte the same |
| shaders | all of them compile, six roads, also for phones and four players |
| start by keys from the start screen | all six roads |
| holes, gaps, ground over the paving | as before (sections 4 and 8) |
| slits | La Punt 23, Filisur 199 over 334 m (196 over 331 m before) |
| blocks in the road (`stones.mjs`) | none |
| riders thrown at blocks (`k2/fallblock.py . <road> 60 <out>`) | 120 falls, 91 struck one; nobody lies in a stone or gets faster by it |
| falls against houses | none in a house |
| La Punt on a simulated phone | 20 of 20 right, 585 MB of graphics memory (606 before) |
| drawing, 1920 x 1080, everything on | La Punt 17 to 19 ms a picture, Filisur 20 to 25, about as before |

**Seen on the graphics card** (Mac, Chrome): the top of both sides and the lake in all three lights, 14 more places down to Filisur in the morning. **Not seen:** a whole ride by hand, a real phone.

**Known flaws:** at metre 12,600 the corner of a rock wall shows upright stripes from afar. The sheet of a stream lies up to 25 cm above its bed at the near bank, which looks like an undercut one.
