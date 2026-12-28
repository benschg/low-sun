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

In `schiers/k2/`: `node --max-old-space-size=9000 build.mjs filisur`, then `light=evening` and `light=low`: 16 minutes and 3 GB each. All three can run at the same time. **With `OUT=<folder>/` a light needs the `world.json` of the shape in that folder,** or the build stops at the very end, when all is worked out. Try things with `quick`.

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

