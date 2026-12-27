# Handoff: the two roads over the Albula pass

The owner asked on 27 December 2026 for "the Albula-pass street, both sides", built as `TRACKS.md` says. Two courses of their own, without a fork:

| | `lapunt`, the south side | `filisur`, the north side |
|---|---|---|
| state | finished, on the start screen (mountain "Albulapass") | line and survey done, ridden as a bare line, world not built |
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

## 6. North: what is left

Rides on the bare line, simulated: 1158 s, no fall, mean 62, top 107 km/h; the three climbs can be ridden. Then: walls and rails by eye, the railway's viaducts and its track beside the road, the rock gallery at the Bergüner Stein (15,399 to 15,455 from the pass), the village of Bergün, limits of the game at 20 km (light probes, triangles in one net, Nico's plan), the world, three lights.
