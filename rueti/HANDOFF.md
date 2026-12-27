# Handoff: the third road, Tratza to Rüti

The owner's words: "add the short Rüti version as third road". Written on 27 December 2026.

**Finished:** the course, the run file, the data of the second fork, and the tests of both. **Not begun:** the world (land, houses, trees), so `?run=rueti` cannot start yet. **Everything told here about riding was simulated.** Nothing of this road was seen in a browser or on a graphics card. The line was looked at over the land register and the aerial picture.

Everything lies in `rueti/`, no other folder was changed. All metres `s` are metres of the course.

| | State |
|---|---|
| `site/run-rueti-course.js` | done, written by `real/course.py` |
| `site/run-rueti.js` | done: start, finish, bends, cars, meetings, Nico's times, `BRAKE`, `SECOND` (the second fork) |
| `site/run-rueti-ground.js` | **placeholder**, level ground. The world build writes the real one |
| entry in `roads.js`, `TOTAL` in `main.js`, start screen | not made, those files belong to others. Section 6 has the lines |
| both forks on one ride | `fork.js` cannot do it yet. A changed copy can, in the simulation: section 5 |
| `assets-rueti/` | does not exist |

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
| needle curve, right, R 12.3, 133° (8562-8598), with the bridge in it | 8582 | 2773352.5 / 1200855.2 | 757.8 | 1664.1, 2237.1, 67.8 |
| **finish** | **8822** | 2773357.4 / 1200636.3 | 750.6 | 1470.2, 2338.9, 60.6 |
| crest behind it, where the ride rolls out (`STOP`) | 8886 | 2773374.8 / 1200575.3 | 753.9 | 1408.4, 2353.4, 63.9 |
| end of the path | 9002 | 2773419.2 / 1200469.0 | 756.7 | 1293.9, 2366.0, 66.7 |

Compared (`node k2/facts.mjs rueti schiers kueblis`, start to finish):

| | rueti | schiers | kueblis |
|---|---|---|---|
| length / fall | 8747 m / 891 m | 10 375 / 974 | 9426 / 845 |
| mean grade; share over 10 % | 10.2 %; 63 % | 9.4 %; 55 % | 9.0 %; 46 % |
| flattest place | 1.2 % | 1.2 % | climbs 3.7 % |
| steepest 100 m | 14.6 % at s 1980 | the same place | the same place |
| needle curves (over 100°) | 21, 3 of them after the fork | 21 | 10 |
| bends over 45° | 39 | 41 | 20 |
| tightest radius | 9.0 m | 9.0 | 10.2 |
| straights (60 m and more with a radius over 150 m) | 589 m, **6.7 %** | 589 m, 5.7 % | 1820 m, 19.3 % |
| the same, bend averaged over 25 m | 2175 m, 24.9 % | 2924 m, 28.2 % | 3829 m, 40.6 % |

After the fork: 1032 m, 94.6 m of fall, 9.2 % on the mean, 13.6 % at the steepest, 68 m of straights. The two rows about straights differ because the course swings to and fro a little from piece to piece; the second is the measure of the first comparison of the ways.

## 2. Line, heights, widths

- Traced from the grey of the land register, fitted with bends of 9 m and more, on the 6 m pieces of the other two. Distance from the traced middle: median 0.03 m, 90 % under 0.15 m. It is more than 1 m only in the two needle curves of R 9 (8230-8268 and 8328-8357, worst 2.0 m), which are tighter in reality. There the outer edge lies up to 1.5 m on the grass. The trace begins in the mouth, at 7806; the line through the mouth was checked by eye in the 10 cm picture.
- Heights from swissALTI3D, at the bridge from swissSURFACE3D. Off the real road: median 0.03 m, 95 % under 0.18, worst 0.4. Before the finish the course never falls by less than 1.2 %. The real road does not climb there either: from the fork to the finish 3 cm at most in the height model.
- **Behind the finish the true rise stays:** 3.6 m within 60 m, nearly all of it between 10 and 50 m behind the line, with 9 % over the steepest 20 m; the course is a little rounder, 3.3 m and 8 % at the steepest. The game copes with it, since whoever is over the line is slowed by a rule and not by the slope (`game.js`, `v=ease(v,15,.9,dt)`; `race.js`, `RUN.STOP`). In the simulation 1 to 4 riders roll up it and stand 60 to 68 m behind the finish.
- Half width by the rule of the Schiers road, at least 1.70 m. The lane is 2.8 m wide in the land register (median; 2.4 to 4.2 m), so the course is about half a metre wider.
- Checked piece by piece over both pictures from 7760 to 8980: the line lies on the road everywhere.

**What was assumed before and is not so**
- One stream only, and it is crossed at **E 2773352.6, N 1200855.1 (s 8582)**. At E 2773192, N 1200987 the road runs into a needle curve, and a track joins.
- The rise behind the finish is steeper than told: 9 % over 20 m, not 5.6 %. Its height is right.

## 3. The world: what stands there

Seen in the aerial picture and measured in the height models. `raw/close_*.jpg` show mouth, bridge and finish with 10 cm a pixel.

- **Mouth (7785-7830).** Buchnerstrasse has white lines along both edges round the needle curve, and a dashed one across the mouth. (`BARE` in `run-schiers.js` of the branch `schiers` leaves the lines out there.) Dark asphalt on the main road, pale on the lane. A pale parapet stands on the outer side of the needle curve, a power pylon inside it, a low wall on the left of the lane as far as 7830.
- **Bridge (8579-8586)**, hidden under trees in the picture. Deck 757.4 to 757.6 m, about 4 m long, from 3.5 m left of the middle to 3.2 m right; the course lies 0.2 m above it. The bed lies at 755.4 m on the left and 754.4 m on the right, which is downstream. Of the deck the ground model holds only a strip of 2 m in the middle; beside it the ground falls into the bed. So the whole deck has to come from the surface model, where a tree hangs over its left half. For `run-rueti.js`, once the builder knows it: `BRIDGES:[[8579,8586]]`.
- Houses, u in metres from the middle, + right: 7990 (+9), shed 8179 (-9), 8643 (-36), 8808 (-25), 8845 (-27), 8872 (-17), shed 8883 (-7), 8899 (-19), 8924 (-23), shed 9001 (+5).
- Tracks: left near 8000, right near 8093, right near 8330 (in the land register; in the picture it is grass), a private lane from the left at 8870. The parked car behind the finish stands there (`PARK`, 8874). Wider places: right 8105-8118, left 8455-8475, right 8605-8640.
- A big tree hangs over the lane just before the finish (8790-8817), with a hedge on the left and a meadow on the right.

**Survey data.** `real/raw/` completes `schiers/real/schiers/raw/` for E 2773050-2773750, N 1200250-1201450: land register, aerial picture, ground and surface at half a metre. The rasters of `schiers/real/schiers/prep.py` reach as far as Rüti too. **Still missing:** houses south of N 1200785 (they are in the new sheets of the land register), the building register south of N 1201175, trees more than 520 m from the Schiers road, that is south of about N 1200850, and the height of the vegetation south of N 1200480.

**Worth deciding first: one world for Schiers and Rüti.** They are the same for 7.8 of 8.8 km. After the fork the two arms are 50 m apart at 7830 and never come closer again. If the world of Schiers held the lane to Rüti as well, there would be nothing to fetch, to keep or to swap at the second fork, only the line would change. Not tried.

## 4. How it rides (simulated only)

- **Up to the fork it is the road to Schiers to the last digit:** place, height and heading differ by 0 as far as 7790, the width as far as 7800; so do the 105 bends. The autopilot's ride is the same in every number for 56 027 steps, 466.9 s, as far as s 7755, where he looks beyond the fork. That holds if both roads have the same `BRAKE`.
- Empty road: 539.0 s, no falls, top 95 km/h. With the cars of the first ride: 539.2 s, no falls. 24 rides with small random pushes: no falls.
- Against Nico with traffic, 8 rides: no falls, he keeps his goals to 0.1 s (461, 469, 558, 613; on the very first ride 534 instead of 528, because he waits). He can ride between 458.5 and 620.4 s.
- 2, 3 and 4 riders, 3 rides each: all come down, 0 to 2 falls a ride, up to 6 if they hit each other on purpose. 8 more rides each: 3, 4 and 2 falls in all, every one of them above the fork.
- **`BRAKE:[10,6.4,2,.6,.8]` would do Schiers good.** With its own `[9,6.4,3.6,2.4,1.1]` the autopilot falls in every fourth ride, and four riders fell 38 times in 6 rides; with this one never, and 3 times. The low fourth number keeps him from letting go of a slide just before a needle curve; a new one can begin only a second later.
- **Cars** come between 6745 and the fork only, none on Josäbodenstrasse. All places were chosen by free sight in the surface model: one has them in view for 2.6 to 4.3 s before they meet, the one in a hurry (7674) for 2.7 to 4.9 s. `MEET` and `WILD` serve the same stretch on Schiers.

## 5. The second fork, and what `fork.js` needs

The data is `SECOND` in `run-rueti.js`: for either road one entry in the form of `RUN.FORK`, and the paved mouth in the form of `mouth.js`. Rüti goes straight on, Schiers turns right. The object `FORK` of the run itself is the first fork, as Schiers has it; the number `FORK` that the file exports is the metre of the second.

**Tried**, with the code of the branch `fork` (`ad58790`):
- Each fork alone: the second one as the only one (`second.mjs all`: 372 rides with 1 to 4 riders, and five in a row), also with the others overtaking there; and Rüti in the place of Schiers at Börtji (372). All right.
- **Both on one ride** (`both.mjs`): a copy of `fork.js` and `mouth.js` is changed as told below and ridden from above Börtji to the finish. 117 rides with 1 to 4 riders, from each of the three roads to each of the three finishes, 27 of them one after another with the same riders. At either fork the first one there has his way, everybody gets home on that road, and never are more than two worlds kept.

**What has to change.** `both.mjs` holds it word for word, between its two dashed lines.

1. **A list.** `RUN.FORKS` in order of `AT`: one entry on Küblis, two on Schiers and on Rüti. `fork.at` counts which one is next; it has the same number on both roads that part there. `fork.of(road)` takes the place of `RUN.FORK` and `o.FORK`, in `fork.js`, `play.js` and `duo.js` (`arms`, `ask`, `chosen`), nowhere else.
2. **Going on.** Today `step()` is over for good once `way` is set. In the step after the choice `next()` counts on, empties `way`, `soon` and `first`, throws the dice again for those who ride by themselves, and fetches the next world. In `play.js` `asked` and in `duo.js` `asks` go back to 0 then, or the second fork is not announced.
3. **Worlds: never more than two.** At the start, as today, the road ridden and the other one at Börtji. If Küblis is taken there, nothing more is fetched. Otherwise Küblis is let go of, and the third is fetched on the 5.6 km down to the second fork, more than five minutes; the second took 8 s on the owner's Mac. For that `main.js` needs a `drop(name)` that destroys buffers and textures, and stops a world that is still being made.
4. **After a restart** both forks are open and all cones gone. If Küblis was let go of, it is fetched again on the 2 km down to Börtji. That holds as well if the ride is broken off while the third world is being made.
5. **The name at Börtji.** From 2204 to 7790 Schiers and Rüti are the same, so either world serves there, and `TO:'schiers'` in `run-kueblis.js` can stay. But the message should say "Schiers and Rüti", so that is what `NAME` of the first entry should be on both.
6. **`mouth.js`** knows one outline. `MOUTHS` holds one for each fork, and `new Mouth(ways,paths,M)` keeps its own; `fork.js` takes `fast`, `to` and `apart` from there. `TO` is not read, so the outline at Börtji fits Rüti as well.
7. Phones fetch no second world: whoever starts on Rüti stays on Rüti. That works as it is.
8. **The parked car behind the finish**, a fault of today's game too. It has the number 9 (`game.js`, `{id:9,s:PARK[0]…`). As soon as ten cars are planned for a ride it is taken for the tenth of them, and stands in the right lane instead of beside the road. On Küblis that is always so (14 to 21 planned), and on every road after a fork; on the lane at Rüti riders ran into it. `id:999` cures it.

Not tried: the pages (messages, map, times), and `drop()` with real worlds. Whoever is still above Börtji when the second road is chosen finds no cones there any more, for each rider has one set.

Both worlds have to draw the asphalt of the mouth after `SECOND.MOUTH.poly` and `Mouth.high`, as at Börtji.

## 6. Into the game

1. Copy the three files of `rueti/site/` to where `run-schiers.js` lies.
2. The entry for `roads.js`, as `k2/mix.mjs` makes it:
   `{name:'rueti',title:'Rüti',say:'The short way down from Tratza, by way of Buchen and Josäboden',hidden:true,from:'kueblis',own:/^(world|probes)/}`. Without `hidden` once its world is there.
3. `TOTAL.rueti` in `main.js`. `WITH:'kueblis'` and `LAYERS:31` are set as in `run-schiers.js` of the branch `schiers`; the game of today has 29 layers and does not know `WITH`.
4. Start screen (branch `select`): one more entry in `roads` of the Prättigau in `k2/model.mjs`, `{name:'rueti',level:3,from:<folder of the run file>}`, then build. Tried in a copy: it gives 8.7 km, 891 m, 21 hairpins, and the road lies inside the block.

## 7. Scripts

Python with numpy, scipy and opencv: here `.venv-geo` at the top, not in git.

- In `real/`, a few seconds each: `road.py` (traces), `line.py 1298` (fits; 1298 = shared pieces), `course.py 9002` (heights, widths, writes the course; 9002 = end), `sight.py` (free sight, for `meet.mjs`), `draw.py out.png 8340:38:6 …` (s, half width in m, scale; `:photo` for the aerial picture). `fetch.py` fetches only what is missing in `raw/`, `ways.json` holds the ways of swissTLM3D.
- In `k2/`: first `mix.mjs`, which puts a game together in `play/` (not in git). Then `same`, `facts`, `sim`, `pace`, `race4`, `tune`, `meet` (all `.mjs`; the last one takes 50 s).
- `second.mjs all` for the second fork alone, `both.mjs 3` for both on one ride (3 minutes). Until the branch `fork` is merged they need `GAME=<its fork/site/> TEST=<its k2/fork.mjs>` in front.

**Traps**
- These copies ride in steps of 1/120 s, as the game does; those in `k2/` at the top in 1/60 s. Falls differ between the two.
- The course hangs on that to Schiers, and that on Küblis. If either is changed above its fork, this one moves along and must be fitted again.
- `line.py` holds the first 30 m after the fork loosely (`SOFT`): otherwise the line swings left, straight, left through the wide mouth.
