# Handoff: the third road, Tratza to Rüti

The owner's words: "add the short Rüti version as third road". State of 27 December 2026.

**Built.** Rüti stands on the start screen as the third road of the Prättigau, and below Buchen (s 7790) the road forks a second time: right to Schiers, straight on to Rüti. Both roads lie in one world, that of Schiers. Nobody has ridden it by hand yet. Not online.

| | State |
|---|---|
| world: lane, mouth, walls, fences, bridge, houses, trees, signs | built in full, shape and light. **The branch `houses` changes the shape once more**, after it `node schiers/k2/full.mjs` has to run (section 4) |
| second fork, 1 to 4 riders | done, section 6 |
| start screen: road, facts, model of the mountain | done |
| three lights | from the branch `light`, merged here |

**What was seen and what was only simulated: section 5.** All metres `s` are metres of the course, `u` metres from its middle, + to the right.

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

**Facts** (those on the start screen are made by `k2/model.mjs`):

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
python houses.py && python prep.py && python join.py && python sides.py
```

In the Schiers folder its own `houses.py` and `prep.py` must have run before, for three of its rasters are not in git. **Run `join.py` and `sides.py` again whenever the survey of Schiers has changed.** 

**Checked by numbers:** no house, tree or triangle twice (no two houses closer than 3 m, own trees at least 3 m from the others); within 25 m of the shared road the same 64 houses and the same heights (nearest changed cell 8.3 m away, by 0.00 m); course against ground below the fork -0.23 to +0.25 m. 
**Looked at** over the 10 cm picture, at the mouth, on the upper lane, at the stream and at the last houses: houses, trees, hedges, paving, walls, brook and lines lie where the picture has them. Roofs are 1 to 1.5 m off there because the picture leans. Paving of the land register that is grass in the picture was taken out (`BARE` in `way.py`), green islands stay (`ISLES`).

**The two buildings the map check missed are real**, both in the land register and in the register of buildings, and are in the data now: a shed of 7 m² at s 8841, u -6.2 (1990), and one of 10 m² at s 8893, u -5.9 (1957).

What stands along the lane:
- **Mouth (7785-7830).** White lines along both edges of Buchnerstrasse, a dashed one across the mouth. Dark asphalt on the main road, pale on the lane. A pale parapet on the outer side of the needle curve, a power pylon inside it, a low wall on the left of the lane as far as 7832.
- **Bridge (8579-8586)**, under trees. Deck 757.4 to 757.6 m, about 4 m long, from 3.5 m left of the middle to 3.2 m right; the bed lies at 755.4 m on the left, 754.4 m on the right, which is downstream. The ground model holds only a strip of the deck, so `ground()` in `way.py` gives the land without it. `BRIDGES` in the run file has it.
- Buildings (s, u): barn 7994 +9 (not in the register, entered by hand), barn 8179 -10 (1900), barn 8643 -37, houses 8808 -25 and 8845 -28 (1975), shed 8841 -6, house 8873 -16 (1975), garage 8883 -7 (2013), shed 8893 -6, houses 8900 -19 and 8928 -23 (1953), shed 9001 +5, houses 9001 -8 and -17.
- Tracks: left near 8000, right near 8093, a private lane from the left at 8870 with the parked car (`PARK`, 8874). Wider places: right 8105-8118, left 8455-8475, right 8605-8640.
- A big tree over the lane just before the finish (8790-8817), a hedge on the left, a meadow on the right.

## 4. The world

**One world for both roads.** The lane is kept behind the end of the road to Schiers, as if that one went on there: metre s of the lane is found at s + 2840, from s 7760 on (`TWIN` in `run-rueti.js`; `site/twin.js` says how). Between the end of the one (10 586) and the beginning of the other (10 600) nothing is laid. At the second fork nothing is fetched, so phones can choose there too, if they ride Schiers or Rüti (not tried on one).

**Build:** `node schiers/k2/full.mjs` (section 16 of the big `HANDOFF.md`), shape and all lights, and `join.mjs` at the end. One light alone, or the shape: `node --max-old-space-size=6000 schiers/k2/build.mjs schiers [light=<name>]`. The joined survey must be there first (section 3, a minute). **The files of the lane are written in `schiers/site/`, not in `site/`;** `node schiers/join.mjs` copies them.

| MB, unlike without the lane | shape and the rest | evening |
|---|---|---|
| Schiers and Rüti, each | 100.34 (+2.1) | 18.8 (+1.7) |
| Küblis | 96.15 (+.015, one picture both share) | unchanged |

**Files of its own:** `schiers/k2/pair.mjs` (both roads as one line, the joined survey), `schiers/k2/fences.mjs` (walls, fences, parapet, pylons, signpost, from `walls.json`), `site/twin.js`, `site/run-rueti*.js`, `k2/both.mjs` here.

**Lines changed in files of others, and why** (numbers as they are now)
- `schiers/k2/build.mjs`: 1, 6, 8 the long line with its gap. 11-14 the strip of either road begins where it has come off the asphalt of the other, and nothing is planted where there is no strip (`none`). 19-34 trees: those of the lane take random numbers of their own, those it takes away are planted and taken out again, **so that every tree of the other roads stands where it stood**. 37-42 grass, stones and flags of the lane. 67-74 the gap. 78 the asphalt of the lane lies up to 3 cm lower where it lies on that of Schiers. 111-113 signs. 121, 124 light at the mouth. 128-130 the table of ground heights, one for each road.
- `schiers/k2/land.mjs`: 2-4 the three lines. 8-13 two mouths instead of one, and `cut`, how far paving may lie beside the edge there. 22, 23 the net of heights grows to the south without moving. 28 to which road a place belongs. 68-70 the edge that is nearer decides where two roads lie side by side. 82 `foot` stays on its own side of the gap.
- `schiers/k2/sides.mjs` (paving follows `cut`), `town.mjs` (houses that fall away, boards, painted lines of the lane), `place.mjs` (where the survey lies), `finished.mjs` (the checks leave out the gap).
- `site/main.js`: 4, 30, 76-78, 120, 169-170 one scene for two roads. 126-127 a strip the builder has closed is not opened again. 270, 285, 337, 345 metres of the lane are looked up where they are kept. 382-384 whoever asks for a world that is being made waits for that one.
- `site/fork.js`, `play.js`, `duo.js`, `mouth.js`: section 6. `land.js`, `see.js`, `light.js`: the gap and the metres. `run-kueblis-look.js`: concrete of the lane, its verge, and the finish line on it.
- `site/race.js`, `up()`: whoever gets back on his board also keeps clear of those who still lie there. Two autopilots who fell at the same place used to ride over each other again and again (389 falls in 12 rides, now 32).

**What must be the same as on Schiers**, or the two roads part before the fork: the course as far as 7790, `BRAKE`, `shaders`, `PAINT.LINES` that begin before 7790, `CARS`, `MEET`, `WILD`, side streets up to the fork. `k2/same.mjs` checks place, height, heading, width and the ride itself. **Two things are left out on purpose:** `PAIRS:[7505]` and the queue at 7470. Their cars drive on over the fork and down the lane, which has no room for them.

## 5. What was checked

**Seen on the real graphics card** (Apple M1 Pro, real rider, headless Chromium on Metal, no GPU errors)
- Rider's view about every 50 to 100 m from 7700 to the finish; in the three lights at five places.
- Mouth, both needle curves, bridge and finish from above beside the 10 cm aerial picture. They fit; the needle curves are a little rounder than in reality (section 2).
- Above the fork the picture is the same on Schiers and on Rüti to the last visible digit (compared at 7000, 7300, 7600, 7700).
- The second fork on the page: alone to either side from Schiers and from Rüti; Nico choosing either way; two players to either side, one who rolls and is overtaken, one who is set back. Messages, map and cones are right. Then the first fork from Küblis ("Schiers and Rüti"), a finish on Rüti, once more from the top, and Küblis chosen there.
- The finish of Rüti with one and with four riders: they step off and wait, 58 m behind the line, and all four have room.
- Start screen on a desktop and a phone; Rüti started from it, riding after 8.5 s. All shaders compile (`k2/wgsl.py`).

**Only simulated**

| | Küblis | Schiers | Rüti |
|---|---|---|---|
| empty road, falls | 507.4 s, 0 | 664.1 s, 0 | 539.4 s, 0 |
| with traffic, falls | 519.9 s, 3 (as before) | 663.4 s, 0 | 539.5 s, 0 |
| `race4`, 2 to 4 riders | all home | all home | all home |

- `both.mjs`, both forks on one ride, 1 to 4 riders, from each road to each: 108 of 108 right, and nine rides one after another without loading again. `k2/fork.mjs again` right; `k2/fork.mjs all` one wrong of 372 (from Küblis to the right, 4 riders, 10 m, salt 3: another rider is on the inside of the one who leads). That one is there without this road too.
- `same`: Schiers and Rüti ride alike in every digit as far as 7755. `samesides.mjs 60 2204 rueti` and `6700 8960 rueti`: what is drawn and what can be ridden agree everywhere.
- World: `holes` 21 (18 without the lane), `poke` 13 places, `gaps` 35 places (97 before), `slits` 59. The two new slits beside the lane (s 7848 and 8654) are hidden by bushes, looked at on the card.
- Nico keeps his goals from 461 to 613 s. Riders 450 m apart meet 8 cars, .3 of them on one lane (`apart.mjs`). Of 120 groups that come in close together one still rolls after 20 s, none gets past the end of the road (`behind.mjs`).
- Riders who steer like people (older test): .75 falls a ride when careful, 2.5 as usual, 3.1 when daring.

## 6. The second fork

- `RUN.FORK` is the fork at Börtji, `RUN.FORK2` the one at 7790, in the same form, on Schiers and on Rüti. `fork.at` says which one is next, `fork.of(road)` gives its data, `MOUTHS` in `mouth.js` the outline of either.
- Once a road is chosen at the first and everybody is out of its mouth, `next()` opens the second. `reset()` goes back to the first and fetches its data again, a little a picture. **Whoever tests without pictures has to wait for `fork.ready` after `reset()`**; `k2/fork.mjs again` stopped because it did not. The game itself is right: seen on the page and in `both.mjs again`, after finishes on all three roads.
- At Börtji the message says "Schiers and Rüti", for as far as 7790 they are one.
- Whoever leads 80 m before the fork chooses (`LEAD`), as at the first.

`k2/forkplay.py fork=2 run=schiers|rueti n=1..4 way=left|right`, or `n=1 nico=left|right`, photographs it on the page.

## 7. How to merge

1. This branch holds `join` (with `mend`) and `light`. Into `join`: no conflicts were left on 27 December.
2. Then `houses`, then `node schiers/k2/full.mjs` once. The lights in the folders fit only the shape of 8458b76.
3. The branch `heuberg` also adds roads to `MOUNTAINS` in `k2/model.mjs`: after merging it run `node k2/model.mjs` and `python k2/model.py` again.
4. The seven big files are not in git, as ever.

## 8. Scripts

- `real/`, the course: `road.py` (traces), `line.py 1298` (fits; 1298 = shared pieces), `course.py 9002` (heights, widths, writes `schiers/site/run-rueti-course.js`; 9002 = end), `sight.py` (free sight, for `meet.mjs`), `draw.py out.png 8340:38:6 …` (s, half width in m, scale; `:photo` for the aerial picture). `ways.json` holds the ways of swissTLM3D.
- `real/`, the survey: section 3. `way.py` holds what was read by eye: `LANES`, `YARDS`, `WALLS`, `POLES`, `BARE`, `ISLES`.
- `k2/`: `same`, `facts`, `sim`, `pace`, `race4`, `tune`, `meet`, `apart`, `behind`, `both` (all `.mjs`; the longest take 4 minutes). They ride the game in `site/`; `SITE=<folder>/` takes another one.

**Traps**
- These tests ride in steps of 1/120 s, as the game does; those in `k2/` at the top in 1/60 s. Falls differ between the two.
- The course hangs on that to Schiers, and that on Küblis. If either is changed above its fork, this one moves along and must be fitted again.
- `line.py` holds the first 30 m after the fork loosely (`SOFT`): otherwise the line swings left, straight, left through the wide mouth.
- Noise in the shaders gets coarse beyond s 10 600. The lane counts its metres anew there (`concRoad`).
- `cv2.remap` takes at most 32 767 rows; `load.py` splits.

## 9. Open

1. Nobody has ridden it by hand.
2. The ravine with the bridge (8540 to 8620) is dark in every light, as it is in reality; one still sees the edge.
3. The outer edge in the two needle curves of R 9 lies up to 2.5 m on what is grass in reality.
4. Houses have the right place, size and roof, but general fronts until `houses` is in.
