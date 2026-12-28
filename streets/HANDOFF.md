> **Added when this was packed.** `streets/site`, `streets/base` and the general scripts of `streets/k2` are not in the package: they were copies. Use `site/` and `k2/` at the top; the scripts in `streets/k2/j/` already point there. `site/` has since got the foot push and the help in the first bend, so line numbers in `game.js`, `motion.js`, `race.js` can be off by a few. Section 5: the choice of the way at the fork is written, see `HANDOFF.md` at the top, section 7.

# Streets of the Küblis course: handoff

**State: nothing in the game has been changed yet.** The js files and `index.html` in `/home/claude/streets/site` are byte for byte those in `/home/claude/streets/base` (checked with `cmp`), no build was run, no asset was written. What exists: a list of the places where something paved meets the course, found by going over all of it on map and photograph (106, with shapes), the causes of the faults with their places in the code, exact numbers for the shortcut, small tools, a worked-out plan, and eight pictures of how it looks now. Every junction below is **open**.

## 0. Where it stands

Added on 27 December 2026, after the work. Sections 2 and 4 describe how it was before.

**The shortcut** is joined at both ends. **The side streets** are built for all junctions but 11: each is asphalt or gravel, flush with the road, the white line ends at its mouth, nothing stands in it, and he can ride on it.

How it hangs together:

- `k2/j/contacts.json`, the land register map and the photograph go into `k2/j/raster.py`. It writes `k2/sides.bin`, a grid of 1 m that says how far each point lies inside the paving and to which junction it belongs.
- `k2/sides.mjs` reads that grid and makes from it the heights (`lay`), the drawn asphalt (`pave`) and the file for the game (`give`). `land.mjs` puts the ground 13 cm below it. `town.mjs` draws it and drops what the old nets had there. `build.mjs` keeps plants, stones and posts off it, lifts the rim of the road strip at the joins and writes `site/run-kueblis-sides.js`.
- In the game `site/sides.js` answers from that file: `over` (how far beyond the edge of the paving), `lift` (how high he stands), `bound` (how far out he may go, 12.5 m at most, less on the inner side of a bend) and `reach` (how far the paving goes on without a break). `game.js` uses them for falling, for the bite at the edge, for height and tilt of the board, for the camera and for leading him back; `lane.js`, `motion.js`, `light.js` and `land.js` use them too.
- Drawing and riding come from one grid, so there is no edge that cannot be seen. A course without `RUN.SIDES` rides as before, to the last digit.
- Too far up a side street he is braked, turned round and brought back (`guide` in `Ride.step`). That is no fall. As long as he is faster than 7 m/s he can still fall over the end of the paving.
- Room is what is really paved. At junction 9 both arms of the lane are paved as wide as on the map, and the island between them is grass, with its tree. The survey (`trees.json`) lacks that tree, so `build.mjs` plants it by hand (`MORE`), 4 m north of its real place: the course cuts that bend on the inside, and where the tree really stands the road of the game passes.
- Nico keeps to the road (`tied`) and rides as before. Only when somebody has knocked him out beside it does the paving carry him, and where it ends he falls.

To change a junction, edit `contacts_make.py`, then in `k2/j`:

```
python3 contacts_make.py && node dump.mjs
python3 raster.py on=1-10,12-107 show=9        # wants opencv-python and scipy; show draws out/raster_9.jpg over map and photograph
cd ../../../k2 && node build.mjs               # or quick; then TOTAL in main.js, see changed.mjs
cd ../streets/k2/j && node samesides.mjs && node ridesides.mjs on=1-10,12-107 && node inway.mjs
```

**Left:** junction 11 (section 5). The world has to be published. Small things: the street that runs beside the road at s 4246-4270 R is drawn but not joined, as in reality.

**True width.** The side streets are as wide as on the map. `raster.py` takes the middle of the black line round a street for its border (the map is drawn that way); before, it took the blurred rim outside the line too, and many streets came out 1 to 5 m too wide. Where a name or the lines themselves cover the grey, the street is traced by hand (`line` in `contacts_make.py`), and what is paved in its mouth or before a house beyond the lines of the map comes from the photograph (`area`). `no` cuts off what the reading takes by mistake.

The boxes that keep the paving off the houses were mirrored in `raster.py` until then (the sign of one sine); they cut into seven streets (36, 48, 51, 72, 77, 99, 100) and are right now. With them went the roof at s 3354, which seemed to hang over a forecourt.

`widths.py` measures the table below. Width in metres: the median of cross-sections 9 to 30 m from the road (4 m on where it is shorter). Room: how many metres along the road he can ride at 3, 6 and 9 m from its edge. "-": a yard or turnout without a width, or nothing there. p: no border on the map, measured in the photograph. a: only where no lettering disturbs. Two numbers: two streets. Before: commit 8a76b6a.

| No. | s, side | map | before | now | room before 3 / 6 / 9 m | room now 3 / 6 / 9 m |
|---|---|---|---|---|---|---|
| 1 | 6-19 L | 3.0 | 4.5 | 3.2 | 6 / 5 / 6 | 4 / 3 / 3 |
| 2 | 82-101 R | 2.7 p | 3.9 | 2.7 | 7 / 5 / 4 | 7 / 5 / 4 |
| 3 | 838-866 L | 3.0 | 4.6 | 3.2 | 18 / 11 / 9 | 10 / 6 / 5 |
| 4 | 836-862 R | - | - | - | 10 / 0 / 0 | 10 / 0 / 0 |
| 5 | 1312-1332 R | 3.1 | 3.4 | 3.3 | 6 / 3 / 3 | 6 / 4 / 3 |
| 6 | 1584-1600 R | 3.0 | 3.4 | 3.2 | 4 / 4 / 4 | 4 / 4 / 3 |
| 7 | 1878-1889 L | 4.3 | 13.6 | 4.2 | 16 / 11 / 2 | 6 / 5 / 2 |
| 8 | 1946-1956 R | 2.3 | 3.0 | 3.2 | 4 / 9 / 10 | 4 / 8 / 12 |
| 9 | 2006-2050 R | 4.5 | 4.5 | 4.6 | 12 / 10 / 10 | 12 / 10 / 10 |
| 10 | 2160-2224 R | - | - | - | 54 / 0 / 0 | 54 / 0 / 0 |
| 12 | 2360-2374 R | 2.8 | 3.4 | 2.7 | 6 / 5 / 5 | 5 / 4 / 4 |
| 13 | 2545-2568 L | - | - | - | 20 / 0 / 0 | 20 / 0 / 0 |
| 14 | 2543-2558 R | - | - | - | 11 / 0 / 0 | 11 / 0 / 0 |
| 15 | 2564-2609 L | - | - | - | 17 / 16 / 10 | 29 / 27 / 18 |
| 16 | 2578-2598 R | 2.9 | 5.6 | 3.1 | 15 / 15 / 12 | 10 / 6 / 5 |
| 17 | 2586-2606 R | - | - | - | 19 / 0 / 0 | 17 / 0 / 0 |
| 18 | 2750-2766 L | 2.5 | 4.3 | 2.7 | 4 / 5 / 4 | 4 / 3 / 3 |
| 19 | 2874-2891 L | 4.2 a | 5.2 | 4.4 | 7 / 5 / 5 | 17 / 7 / 7 |
| 20 | 2909-2921 R | 3.0 p | 3.0 | 3.0 | 5 / 4 / 4 | 5 / 4 / 4 |
| 21 | 2918-2927 L | 2.8 | 4.0 | 3.0 | 6 / 5 / 5 | 5 / 4 / 4 |
| 22 | 2974-2993 R | - | - | - | 14 / 9 / 4 | 14 / 9 / 4 |
| 23 | 3078-3124 L | - | - | - | 41 / 17 / 15 | 41 / 16 / 15 |
| 24 | 3096-3118 R | 3.4 | 3.0 | 3.8 | 8 / 8 / 5 | 6 / 9 / 6 |
| 25 | 3104-3143 R | - | - | - | 31 / 0 / 0 | 31 / 0 / 0 |
| 26 | 3194-3222 R | - | - | - | 15 / 8 / 0 | 15 / 8 / 0 |
| 27 | 3232-3263 L | - | - | - | 24 / 2 / 0 | 24 / 2 / 0 |
| 28 | 3352-3395 R | - | - | - | 28 / 13 / 0 | 28 / 13 / 0 |
| 29 | 3430-3457 L | 3.6 | 5.3 | 3.9 | 25 / 29 / 20 | 11 / 23 / 9 |
| 30 | 3466-3484 L | 4.2 | 3.8 | 4.7 | 16 / 21 / 5 | 16 / 20 / 4 |
| 31 | 3524-3547 L | 6.5 | 8.5 | 8.0 | 16 / 16 / 18 | 10 / 14 / 17 |
| 32 | 3564-3586 L | - | - | - | 15 / 0 / 0 | 15 / 0 / 0 |
| 33 | 3607-3628 L | 7.0 | 5.1 | 7.0 | 15 / 21 / 8 | 13 / 20 / 7 |
| 34 | 3712-3738 R | 3.2 | 4.1 | 3.3 | 19 / 15 / 11 | 18 / 14 / 9 |
| 35 | 3811-3826 R | 3.3 | 6.5 | 3.3 | 16 / 17 / 12 | 9 / 13 / 9 |
| 36 | 3982-3998 L | 4.9 | 5.8 | 4.8 | 12 / 24 / 9 | 5 / 24 / 4 |
| 37 | 4055-4084 L | 6.9 | 8.4 | 7.2 | 27 / 27 / 25 | 24 / 24 / 17 |
| 38 | 4169-4185 R | 4.0 | 5.8 | 4.2 | 10 / 7 / 6 | 10 / 9 / 4 |
| 39 | 4293-4316 R | - | - | - | 15 / 14 / 14 | 15 / 14 / 14 |
| 40 | 4338-4358 L | 4.2 | 6.8 | 4.4 | 11 / 9 / 6 | 11 / 6 / 4 |
| 41 | 4503-4529 L | 2.0 / 3.9 | 4.0 / 8.0 | 2.2 / 4.2 | 30 / 19 / 15 | 27 / 14 / 9 |
| 42 | 4520-4543 R | - | - | - | 3 / 0 / 0 | 0 / 0 / 0 |
| 43 | 4531-4543 L | - | - | - | 6 / 1 / 0 | 6 / 1 / 0 |
| 44 | 4557-4573 L | - | - | - | 12 / 0 / 0 | 12 / 0 / 0 |
| 45 | 4588-4647 R | - | - | - | 23 / 20 / 15 | 24 / 21 / 15 |
| 46 | 4598-4647 L | - | - | - | 18 / 0 / 0 | 18 / 0 / 0 |
| 47 | 4652-4666 R | 2.9 | 2.6 | 3.2 | 5 / 5 / 4 | 5 / 5 / 4 |
| 48 | 4664-4680 R | 2.8 | 4.0 | 3.0 | 6 / 4 / 7 | 5 / 5 / 4 |
| 49 | 4666-4705 L | 3.6 a | 6.8 | 3.6 | 30 / 23 / 13 | 27 / 14 / 5 |
| 50 | 4711-4737 R | 4.0 | 4.0 | 4.2 | 35 / 34 / 16 | 28 / 30 / 24 |
| 51 | 4741-4792 L | 5.3 | 8.4 | 5.5 | 42 / 44 / 28 | 43 / 43 / 27 |
| 52 | 4844-4862 L | 2.7 | 4.1 | 3.4 | 20 / 8 / 0 | 15 / 9 / 0 |
| 53 | 4864-4876 L | 2.6 | 3.6 | 2.5 | 10 / 6 / 0 | 6 / 5 / 0 |
| 54 | 4846-4866 R | - | - | - | 11 / 10 / 0 | 11 / 10 / 0 |
| 55 | 4877-4909 R | 2.7 | 6.0 | 3.2 | 26 / 22 / 0 | 19 / 18 / 0 |
| 56 | 4979-5010 L | - | - | - | 17 / 0 / 0 | 17 / 0 / 0 |
| 57 | 5050-5119 R | 2.9 | 4.7 | 3.1 | 61 / 52 / 0 | 61 / 49 / 0 |
| 58 | 5138-5252 R | 4.6 | 7.0 | 5.0 | 98 / 63 / 0 | 98 / 62 / 0 |
| 59 | 5166-5206 L | 3.4 | 4.5 | 4.0 | 30 / 31 / 0 | 33 / 31 / 0 |
| 60 | 5238-5274 L | - | - | - | 17 / 4 / 0 | 17 / 4 / 0 |
| 61 | 5333-5356 R | 2.6 | 3.6 | 2.8 | 19 / 20 / 10 | 14 / 17 / 5 |
| 62 | 5356-5378 L | 5.1 | 7.0 | 5.2 | 11 / 9 / 13 | 9 / 8 / 10 |
| 63 | 5592-5621 R | - | - | - | 12 / 0 / 0 | 12 / 0 / 0 |
| 64 | 5630-5670 L | - | - | - | 26 / 0 / 0 | 26 / 0 / 0 |
| 65 | 6030-6071 R | - | - | - | 31 / 25 / 17 | 31 / 25 / 17 |
| 66 | 6112-6124 R | 3.1 | 5.7 | 3.4 | 13 / 17 / 12 | 6 / 11 / 8 |
| 67 | 6262-6316 R | 6.2 | 6.7 | 6.3 | 51 / 8 / 0 | 50 / 8 / 0 |
| 68 | 6272-6314 L | - | - | - | 26 / 13 / 0 | 9 / 13 / 0 |
| 69 | 6459-6478 L | - | - | - | 10 / 8 / 19 | 10 / 8 / 19 |
| 70 | 6541-6561 L | 3.5 | 3.5 | 4.1 | 12 / 10 / 9 | 12 / 9 / 10 |
| 71 | 6663-6694 R | 3.0 | 3.0 | 3.1 | 9 / 5 / 6 | 8 / 5 / 5 |
| 72 | 6709-6726 L | 2.5 | 4.1 | 2.7 | 9 / 10 / 9 | 8 / 10 / 8 |
| 73 | 6796-6812 R | 2.9 | 4.5 | 3.1 | 8 / 6 / 7 | 5 / 4 / 4 |
| 74 | 6843-6859 L | - | - | - | 9 / 14 / 0 | 9 / 20 / 0 |
| 75 | 6968-6990 L | 4.8 | 6.8 | 4.8 | 9 / 8 / 7 | 8 / 6 / 5 |
| 76 | 7104-7121 R | - | - | - | 10 / 12 / 0 | 24 / 35 / 14 |
| 77 | 7152-7182 L | 3.1 | 3.0 | 2.8 | 23 / 11 / 7 | 22 / 10 / 4 |
| 78 | 7160-7190 R | - | - | - | 9 / 0 / 0 | 9 / 0 / 0 |
| 79 | 7298-7380 R | - | - | - | 51 / 49 / 49 | 51 / 50 / 50 |
| 80 | 7319-7332 L | 2.8 | 5.9 | 3.0 | 7 / 6 / 6 | 5 / 4 / 3 |
| 81 | 7364-7383 R | 3.4 | 4.1 | 3.6 | 7 / 6 / 1 | 6 / 5 / 1 |
| 82 | 7370-7418 L | - | - | - | 6 / 5 / 1 | 6 / 5 / 1 |
| 84 | 7642-7690 L | 3.1 / 5.5 | - / 7.1 | 3.2 / 5.6 | 45 / 22 / 0 | 34 / 20 / 0 |
| 85 | 7643-7692 R | - | - | - | 14 / 0 / 0 | 13 / 2 / 0 |
| 87 | 7782-7822 L | 5.0 | 1.4 | 3.7 | 8 / 7 / 0 | 13 / 7 / 0 |
| 88 | 7943-7959 L | 2.7 | 5.6 | 2.7 | 10 / 12 / 11 | 7 / 7 / 7 |
| 89 | 7938-7965 R | - | - | - | 5 / 0 / 0 | 5 / 0 / 0 |
| 90 | 8064-8090 R | 2.9 | 3.8 | 3.1 | 15 / 11 / 0 | 11 / 10 / 0 |
| 91 | 8215-8234 L | 3.1 | 5.3 | 3.3 | 20 / 11 / 2 | 17 / 6 / 1 |
| 92 | 8221-8256 R | 3.0 | 4.4 | 3.3 | 42 / 34 / 0 | 34 / 27 / 0 |
| 93 | 8427-8438 R | 2.0 | 2.8 | 2.0 | 6 / 6 / 6 | 5 / 4 / 3 |
| 94 | 8519-8539 L | - | - | - | 6 / 0 / 0 | 12 / 0 / 0 |
| 95 | 8680-8698 L | 2.7 | 2.5 | 2.7 | 16 / 22 / 0 | 13 / 20 / 2 |
| 96 | 8772-8787 L | 2.8 p | 3.2 | 2.9 | 8 / 11 / 0 | 6 / 11 / 0 |
| 97 | 8899-8921 L | - | - | - | 12 / 10 / 0 | 8 / 14 / 0 |
| 98 | 9012-9037 L | - | - | - | 13 / 0 / 0 | 13 / 0 / 0 |
| 99 | 9048-9101 R | - | - | - | 32 / 23 / 12 | 49 / 26 / 12 |
| 100 | 9264-9291 R | 7.0 | 6.1 | 6.9 | 10 / 15 / 12 | 8 / 23 / 20 |
| 101 | 9296-9320 L | 5.5 | 9.7 | 7.3 | 51 / 15 / 0 | 20 / 13 / 0 |
| 102 | 9357-9364 L | 2.0 p | 3.1 | 1.9 | 6 / 5 / 0 | 2 / 2 / 0 |
| 103 | 9366-9400 L | 2.7 | 4.0 | 3.0 | 36 / 25 / 0 | 32 / 15 / 0 |
| 104 | 9530-9556 R | 9.2 | 10.7 | 9.4 | 21 / 16 / 11 | 15 / 12 / 10 |
| 105 | 9515-9575 L | - | - | - | 52 / 18 / 6 | 49 / 0 / 0 |
| 106 | 9598-9620 L | 4.3 | 4.7 | 4.5 | 14 / 8 / 0 | 9 / 6 / 0 |
| 107 | 5242-5250 L | 2.0 p | - | 1.9 | 0 / 0 / 0 | 6 / 5 / 4 |

Wider than the map by more than half a metre: 8, 52, 55 and 59 (thick or double border lines, the outer one counts), 31 (with its yard), 70 (a drive that widens toward the house), 101 (the strip between the two border lines is paved in the photograph). Narrower: 87, where the house of the game stands farther out than the real one. The mouths of 19, 38, 50, 59, 77 and 101 got the paving that only the photograph shows.

Streets that are in no old net end 46 m from the road, in the meadow, most of them as before: 1, 2, 3, 6, 12, 18, 21, 31, 35, 47, 48, 49, 51 (one arm), 55, 59, 61, 71, 76, 77, 84 (the lane), 88, 90-93, 95-97, 100, 107. Farther out the ground is the coarse net, so they would have to be laid on it like the old nets (`town.mjs`). Where an old net does go on, it now reaches up to the end of the paving. At 16 it lies 2 m to the side there, a ragged seam 25 m from the road; at 81 and 88 a gap of 3 and 6 m is left.

## 1. The task

The owner's words: "check the streets again. when another street comes in (from pany schwimmbad, St antoenien, etc.) the street should be there, and I want to be able to race onto that without falling so in these cuves I have more space. Also the little connection (shortcut) is not really connected at the bottom"

What that was spelled out to:
1. Every side street, square or forecourt that meets the course in reality is there: asphalt, or gravel where it really is gravel, flush with the road, with a widening mouth, no gap, step, grass or earth between, nothing standing in it, the white edge line interrupted or turning in, and going on as far as one can see.
2. The rider can ride onto it without falling: room = what is really paved; he stands on the surface that is drawn; no edge shake, dust or steering help there; never a crash on clean asphalt at an invisible line; too far up a side street he is braked softly and led back or set back without it counting as a fall; coming back is smooth. Other riders, Nico and traffic must not break.
3. The shortcut (Rathausgasse in Luzein) joined properly at its bottom end; top end checked too.
4. Added later: the junction at Börtji (s about 2230, right) matters most, see section 5.

Bounds: coast, forest and canyon must behave as before (new code does nothing without the new data); small local changes in `game.js`, `main.js`, `motion.js`, `world.js`, because others changed `game.js` (pushing, about lines 318-330, `hold()`), `motion.js`, `push.js`, `sound.js`, `play.js`, `duo.js`, `race.js` at the same time and it is merged with `git merge-file` against `base/`; `world_0..3.png` keep their names and stay under 16 MB each (`world_3.png` is 14.8 MB now); `TOTAL` in `main.js` line 29 follows the sizes; no new libraries or network requests.

## 2. What was wrong, and where it came from

All of this is repaired, except at junction 11.

Course: `s` = metres along it, `u` = metres to the right of its middle (left is negative), start 75, finish 9501, path length 9632. `HALF(s)` = half width of the asphalt, `edge(s)` in the build = `HALF+.35`.

- **He falls everywhere 0.2 m beyond the road's edge.** `game.js` 351: `e=abs(this.u)-halfAt(this.s); if(e>.20) tumble()`, shake from `e>-.28`. No side knows of anything paved beside it.
- **Side streets are drawn only where the land register map is grey**, by nets from `real/surf.json` (kind 9), laid on the ground at `town.mjs` 102-103. `prep.py` 156 cleans the mask with a 2.5 m ellipse, which eats narrow streets altogether (e.g. s 1320 R, 1592 R, 2757 L, 8432 R). Forecourts, squares, parking places, turnouts and private drives are white on that map, so there is meadow instead.
- **Between net and road lies a strip of earth and grass.** The nets lie at road height -0.05 to +0.02 m at the edge; the ground strip beside it is lifted over the rim by `main.js` 110-116 (`tongue`), and `main.js` 126 (`spill`) moves stones and tufts onto the rim. The white line (`run-kueblis-look.js` 129, `wl=stripe(ae-3.46,...)`) and the broken rim of the road shader run on across every mouth.
- **Nets float or sink**: their points take the height from a 2.5 m grid (`hAt`), the ground strips from `ground()`, so they cut through each other. The ground is not lowered under them, only under the shortcut (`land.mjs` 37).
- **A falling body does not know the nets**: `landOf` in `land.js` 28 takes the ground strips, the road and the far land, not the mesh `tunnel` in which the nets are.
- The yellow signpost of the hikers (`town.mjs` 118, s 101, right) stands at the corner of junction 2.

## 3. All junctions

The data is in `k2/j/contacts.json` (shapes: corners in `[u,s]`, rectangles for the photo, further course in Swiss grid; its header explains every field). Edit `k2/j/contacts_make.py` and run it to change it. Read off by eye from map and photograph, about +-0.5 m; I drew eight stretches back over the map (56 m each round s 2205, 2590, 3100, 3545, 4650, 4765, 5180, 7715) and the shapes fit there; the rest is not checked that way.

"In the game now" is how it was before 27 December; see section 0.

Columns: angle = way it leads off, 0 ahead, 90 square, 180 back. Width: of the street, or length of a yard along the road, m. "In the game": what `surf.json` draws there now, tested against the triangles within 12 m. Everything called "drawn" still has the faults of section 2. "Shape": where the shape in `contacts.json` comes from (map = grey area of `cad.png`, photo = what `paved.py` finds inside the rectangles, poly = corners given).

| no | s | side | what | kind, surface, width | angle | in a bend | in the game now | shape |
|---|---|---|---|---|---|---|---|---|
| 1 | 6-19 | L | track to the huts, behind the start | track, gravel, 2.5 | 100 |  | street drawn | map |
| 2 | 82-101 | R | Tratza, track to houses 1306-1309 | track, gravel, 2.6 | 80 | left R 20, outer side | missing | poly |
| 3 | 838-866 | L | forest road | track, gravel, 3 | 100 | right R 33, outer side | street drawn; yard missing | poly |
| 4 | 836-862 | R | turnout opposite the forest road | turnout, gravel, 5 | 0 | right R 33, inner side | missing | poly (sure 0.5) |
| 5 | 1312-1332 | R | track into the meadow | track, gravel, 2.8 | 95 |  | street missing; yard missing | poly |
| 6 | 1584-1600 | R | track | track, gravel, 2.8 | 70 |  | street missing | map |
| 7 | 1866-1889 | L | yard of the barn | yard, gravel, 17 | 90 | right R 45, outer side | in pieces | poly |
| 8 | 1946-1956 | R | drive to house 490 | yard, gravel, 3 | 100 |  | missing | poly |
| 9 | 2006-2050 | R | Gaschneidastrasse, dead-end lane (two arms round a grass island, parcel 497) | lane, gravel, 3.5 | 45 | left R 13, outer side | street in pieces | map |
| 10 | 2160-2224 | R | parking strip | yard, asphalt, 5.5 | 0 |  | missing | poly |
| 11 | 2204-2242 | R | NUOISERSTRASSE, the way to Buchen and Schiers (fork at Boertji) | street, asphalt, 3.4 | 160 |  | street drawn | map |
| 12 | 2360-2374 | R | drive to house 504 | lane, asphalt, 2.8 | 140 |  | missing | poly |
| 13 | 2545-2568 | L | parking of the garages | yard, asphalt, 22 | 0 |  | missing | poly |
| 14 | 2543-2558 | R | forecourt | yard, asphalt, 11 | 90 |  | missing | poly |
| 15 | 2564-2609 | L | forecourts of parcel 1360 and the next house | yard, asphalt, 40 | 90 |  | missing | poly |
| 16 | 2578-2598 | R | street 1351, turns back under the road | street, asphalt, 3.5 | 170 |  | street drawn | map |
| 17 | 2586-2606 | R | parking strip | yard, asphalt, 4.5 | 0 |  | missing | poly |
| 18 | 2750-2766 | L | lane | lane, asphalt, 3 | 100 |  | street missing | map |
| 19 | 2874-2891 | L | street between houses 912 and 2136 | street, asphalt, 4 | 80 |  | street drawn | map |
| 20 | 2909-2921 | R | drive to barn 945 | track, gravel, 2.5 | 110 | right R 29, inner side | missing | poly (sure 0.5) |
| 21 | 2918-2927 | L | lane past parcel 918 | lane, gravel, 3 | 60 | right R 28, outer side | street drawn | map |
| 22 | 2974-2993 | R | forecourt | yard, gravel, 12 | 90 |  | missing | poly |
| 23 | 3078-3124 | L | forecourt of house 2092 | yard, asphalt, 18 | 90 |  | missing | poly |
| 24 | 3096-3118 | R | street 952/955 | street, asphalt, 4.5 | 140 |  | street in pieces | map |
| 25 | 3104-3143 | R | parking strip | yard, asphalt, 4.5 | 0 |  | missing | poly |
| 26 | 3204-3222 | R | drive to the farm | track, gravel, 3 | 150 |  | missing | not traced (sure 0.3) |
| 27 | 3232-3263 | L | forecourt of house 917 | yard, asphalt, 25 | 0 |  | missing | poly |
| 28 | 3352-3395 | R | drive of parcel 1014, beside the road | yard, gravel, 6 | 170 |  | missing | poly |
| 29 | 3430-3457 | L | street 981/982 | street, asphalt, 4 | 20 |  | street drawn; yard missing | poly |
| 30 | 3466-3484 | L | drive of house 983 | lane, asphalt, 3 | 30 |  | missing | poly |
| 31 | 3524-3547 | L | street to 1318 and 1320 | street, asphalt, 5 | 20 |  | missing | poly |
| 32 | 3564-3586 | L | turnout | turnout, gravel, 5 | 0 |  | missing | poly |
| 33 | 3607-3628 | L | access of 987 and 989 | lane, asphalt, 5 | 30 |  | missing | poly |
| 34 | 3712-3738 | R | street 410 | street, asphalt, 4 | 150 | left R 31, outer side | street drawn; yard missing | poly |
| 35 | 3811-3826 | R | yard 1004 | yard, asphalt, 6 | 160 | left R 46, outer side | street drawn | map |
| 36 | 3982-3998 | L | lane to building 994 | lane, asphalt, 3.5 | 40 |  | street drawn | map |
| 37 | 4055-4084 | L | road from the swimming pool above Pany (my guess from where it goes: no name on the map crop) | street, asphalt, 5.5 | 45 | right R 36, outer side | street drawn; yard missing | poly |
| 38 | 4169-4185 | R | street to 1526 and 1527 | street, asphalt, 4 | 95 |  | street drawn | map |
| 39 | 4293-4316 | R | parking plots | yard, gravel, 15 | 90 |  | missing | poly (sure 0.5) |
| 40 | 4338-4358 | L | street 1569 | street, asphalt, 4.5 | 80 | right R 18, outer side | street drawn | map |
| 41 | 4503-4529 | L | real road wider than the course in the S bend, with two lanes to the left | street, asphalt, 4 | 85 | right R 10, outer side | street drawn | map |
| 42 | 4520-4543 | R | real road wider than the course in the S bend | turnout, asphalt, 2.5 | 0 | right R 10, inner side | street missing | map |
| 43 | 4531-4543 | L | forecourt | yard, asphalt, 7 | 90 | right R 10, outer side | missing | poly |
| 44 | 4557-4573 | L | forecourt | yard, asphalt, 13 | 90 | right R 59, outer side | missing | poly |
| 45 | 4588-4647 | R | village square of Pany, lower part | yard, asphalt, 40 | 90 | left R 23, outer side | missing | photo |
| 46 | 4598-4647 | L | forecourts opposite the square | yard, asphalt, 12 | 90 | left R 23, inner side | missing | photo |
| 47 | 4652-4666 | R | lane 1563 | lane, asphalt, 3 | 110 | left R 42, outer side | street drawn | map |
| 48 | 4664-4680 | R | Parzgasse | street, asphalt, 3.5 | 40 | right R 30, inner side | street drawn | map |
| 49 | 4666-4705 | L | street 1558 and forecourts | street, asphalt, 7 | 90 | right R 30, outer side | street drawn; yard missing | photo |
| 50 | 4711-4737 | R | street 1517 in the bend, with a square | street, asphalt, 7 | 90 | left R 10, outer side | street drawn; yard missing | photo |
| 51 | 4741-4792 | L | Panyerstrasse, the ROAD TO ST. ANTOENIEN, and the square before it | street, asphalt, 7 | 90 | right R 10, outer side | street in pieces; yard missing | photo |
| 52 | 4844-4862 | L | Pischastrasse | street, asphalt, 4 | 150 |  | street drawn | map |
| 53 | 4864-4876 | L | steep lane 1969 | lane, gravel, 3 | 30 |  | street drawn | map |
| 54 | 4846-4866 | R | forecourt | yard, asphalt, 12 | 90 |  | missing | poly |
| 55 | 4877-4909 | R | Tonegasstrasse (name hard to read on the map) | street, asphalt, 4.5 | 35 | left R 38, outer side | street drawn; yard in pieces | photo |
| 56 | 4979-5010 | L | bus bay | turnout, asphalt, 5 | 0 | left R 27, inner side | in pieces | poly |
| 57 | 5050-5119 | R | forecourts, and the lane 1671 behind them | yard, asphalt, 55 | 90 |  | street drawn; yard missing | photo |
| 58 | 5138-5252 | R | large paved square with parking, and street 1668 | yard, asphalt, 90 | 90 | right R 35, inner side | street in pieces; yard missing | photo |
| 59 | 5166-5206 | L | street and parking | street, asphalt, 5 | 110 | right R 35, outer side | street in pieces; yard missing | photo |
| 60 | 5238-5274 | L | yard 1678 | yard, asphalt, 15 | 90 |  | missing | photo |
| 61 | 5333-5356 | R | Fuchshaldenstrasse (name hard to read on the map) | street, asphalt, 3.5 | 14 |  | street drawn | map |
| 62 | 5356-5378 | L | street 742 | street, asphalt, 5 | 95 |  | street drawn | map |
| 63 | 5592-5621 | R | turnout | turnout, asphalt, 4 | 0 | left R 51, outer side | missing | poly |
| 64 | 5630-5670 | L | turnout | turnout, asphalt, 4 | 0 |  | missing | poly |
| 65 | 6030-6071 | R | parking place | yard, asphalt, 35 | 90 |  | missing | poly |
| 66 | 6112-6124 | R | drive to a farm | lane, asphalt, 3 | 25 |  | street drawn; yard missing | poly |
| 67 | 6262-6316 | R | bus bay and street | street, asphalt, 4 | 90 | left R 12, outer side | street drawn; yard missing | photo |
| 68 | 6272-6314 | L | forecourt and widening | yard, asphalt, 10 | 90 | left R 12, inner side | street drawn; yard missing | photo |
| 69 | 6459-6478 | L | access | yard, asphalt, 6 | 50 |  | missing | poly |
| 70 | 6541-6561 | L | access | lane, gravel, 3.5 | 50 |  | missing | poly |
| 71 | 6663-6694 | R | drive and forecourt | lane, gravel, 3 | 150 | right R 55, inner side | in pieces | poly |
| 72 | 6709-6726 | L | street | street, asphalt, 3.5 | 28 |  | street drawn; yard missing | photo |
| 73 | 6796-6812 | R | lane | lane, gravel, 2.8 | 140 | right R 54, inner side | street drawn | map |
| 74 | 6843-6859 | L | farmyard | yard, asphalt, 11 | 90 | left R 49, inner side | missing | poly |
| 75 | 6968-6990 | L | street | street, asphalt, 4 | 85 |  | street drawn | map |
| 76 | 7104-7121 | R | drive | yard, asphalt, 5 | 120 |  | missing | poly |
| 77 | 7152-7182 | L | street and yard of the barn | street, asphalt, 4 | 110 |  | street drawn; yard missing | photo |
| 78 | 7160-7190 | R | forecourt | yard, asphalt, 22 | 90 |  | missing | photo |
| 79 | 7298-7380 | R | yards | yard, asphalt, 70 | 90 | left R 29, outer side | missing | photo |
| 80 | 7319-7332 | L | lane round a barn | lane, asphalt, 3.5 | 75 | right R 58, outer side | street drawn | map |
| 81 | 7364-7383 | R | street to the middle of Luzein | street, asphalt, 4.5 | 120 | left R 29, outer side | street drawn | map |
| 82 | 7370-7418 | L | parking strip and forecourt | yard, asphalt, 45 | 0 | right R 17, outer side | in pieces | photo |
| 83 | 7420-7450 | R | RATHAUSGASSE, top end | lane, asphalt, 3 | 15 | left R 25, outer side | street drawn | map |
| 84 | 7642-7690 | L | outer side of the hairpin, a lane at s 7654, and the street to the left at s 7676-7686 (its name is cut off on my crop: ...astrasse) | street, asphalt, 8 | 95 | right R 11, outer side | street drawn; yard missing | photo |
| 85 | 7643-7692 | R | forecourt inside the hairpin | yard, asphalt, 45 | 90 | right R 11, inner side | missing | photo |
| 86 | 7700-7729 | R | RATHAUSGASSE, bottom end | lane, asphalt, 3.2 | 80 | left R 25, outer side | street drawn | map |
| 87 | 7782-7822 | L | yard of a farm and its drive | yard, asphalt, 5 | 150 | right R 46, outer side | missing | photo |
| 88 | 7943-7959 | L | Quergasse | lane, gravel, 3.5 | 150 | right R 42, outer side | street drawn | map |
| 89 | 7938-7965 | R | turnout | turnout, gravel, 3.5 | 0 | right R 42, inner side | missing | poly |
| 90 | 8064-8090 | R | field track | track, gravel, 3 | 25 |  | street drawn | map |
| 91 | 8215-8234 | L | lane | lane, gravel, 3 | 155 |  | street drawn | map |
| 92 | 8221-8256 | R | lane, joins twice round a small island | lane, gravel, 4 | 30 |  | street drawn; yard missing | photo |
| 93 | 8427-8438 | R | path | path, gravel, 1.8 | 130 | left R 41, outer side | street missing | map |
| 94 | 8519-8539 | L | strip before a house | yard, gravel, 3 | 0 | right R 46, outer side | missing | poly (sure 0.5) |
| 95 | 8680-8698 | L | Barguaserstrasse (name hard to read on the map) | street, asphalt, 3.5 | 40 |  | street drawn; yard missing | photo |
| 96 | 8772-8787 | L | lane to house 2064 | lane, gravel, 2.8 | 25 |  | missing | poly |
| 97 | 8899-8921 | L | drive to house 716 | lane, gravel, 3.5 | 140 | right R 48, outer side | missing | poly |
| 98 | 9012-9037 | L | strip | turnout, gravel, 3.5 | 0 | left R 41, inner side | missing | poly |
| 99 | 9048-9101 | R | farmyard | yard, asphalt, 50 | 90 | right R 40, inner side | missing | poly |
| 100 | 9264-9291 | R | street to a hall | street, asphalt, 5 | 110 | right R 33, inner side | missing | poly |
| 101 | 9296-9320 | L | street | street, asphalt, 5 | 90 | right R 22, outer side | street drawn | map |
| 102 | 9357-9364 | L | path to a house | path, asphalt, 2 | 90 |  | missing | poly |
| 103 | 9366-9400 | L | lane 2071 beside the road, to the railway | lane, asphalt, 3 | 20 | right R 28, outer side | street drawn; yard missing | photo |
| 104 | 9530-9556 | R | street behind the finish | street, asphalt, 7 | 90 | left R 10, outer side | street drawn | map |
| 105 | 9515-9575 | L | bus bay behind the finish | turnout, asphalt, 6 | 0 | left R 10, inner side | street drawn | map |
| 106 | 9598-9620 | L | street behind the finish | street, asphalt, 5 | 90 |  | street drawn | map |
| 107 | 5242-5250 | L | path down into the meadows, found later | path, gravel, 2 | 45 |  | missing | photo |

Not on the list because they are footpaths or not paved: s 136 L (trodden path), 1110 (bare earth on both sides), 1279 L (path to a hut), 4246-4263 R (path behind a hedge), 4311 R, 6640 L and 7610 L (footpaths), 8565 L and 8692 R (building site in the photograph), 8855 R. The names Tonegasstrasse, Fuchshaldenstrasse and Barguaserstrasse are my reading of blurred lettering. No room in metres is given, because none exists yet.

I looked at the game itself only at s 4060-4085 L and at both ends of the shortcut. For all others "in the game now" is computed from the data, not seen.

## 4. The shortcut (Rathausgasse)

**Repaired on 26 December.** `cut.mjs` takes the road's own height wherever the lane's middle lies on the road, and smooths only the stretch between. The mouth is as wide as on the map, the ground lies below it, and the lane's asphalt ends where the road's begins. At the top the lane goes down beside the road over a short ramp. `node laneat.mjs` prints the heights at both ends, `node lane.mjs` rides it: back on the road at 7779 at four speeds, no fall. What follows is how it was.

`run-kueblis-cut.js`: FROM 7416.5, TO 7770, written by `k2/cut.mjs`. On the lane places are counted on from the fork: lane s 7416.5 to 7649.

**Bottom, exact:** the lane's line comes down square to the road and crosses its right edge at lane s 7593.9 = road s 7717.2 (u = +2.87). There it lies **0.50 m above the road** (0.65 m two metres before, 0.87 m four metres before). It then swings across the road (u = -1.83 at road s 7723, bend radius 6.3 to 7.5 m, heading against the road from -94 to +13 degrees) and **stays 0.31 to 0.34 m above the road from road s 7719 to 7736**, sinks slowly and is down on the road only at s 7754. So the rider floats over the road for some 35 m. The ground under the lane's asphalt stands 0.43 to 0.51 m above the middle of the road just outside the edge, while the ribbon's own points within 0.6 m of the edge are pulled down to 3 cm below the road (`town.mjs` 121): its end disappears under earth and grass, which is the gap one sees.

Cause: `cut.mjs` 12 takes the lane's heights from the terrain model and corrects them only over the last 40 m of the line (`d1`), although the line already runs on the road from s 7717. Fix: wherever the lane's middle is within `HALF` of the road, its height is the road's height; smooth only the stretch between.

**Bottom, shape:** in the land register the lane's mouth is about 9 m wide at the road's edge (road s about 7710 to 7719, opening to the upstream side), and the photograph shows pavement as far as s 7725 round the inner corner. The game draws 3.1 m there: its widening (`town.mjs` 121, `sst(b-26,b-6,s)`) begins only at lane s 7622, when the lane already runs on the road. The house's wooden annex (1216, u 6-9, s 7721-7727) stands right at the inner corner. Shards of the old net lie beside it.

**Top:** the line is up to 0.23 m above the road while it is still on it (lane s 7431, u 1), at road height at the edge (lane s 7441) and then goes down beside the road (-1.9 m at lane s 7476). Same cause (`d0`). The asphalt there is torn: old net and ribbon overlap in shards (picture `lane_top_up.jpg`).

**Riding it today** (`node lane.mjs`, starts at 9, 13, 17, 21 m/s): no fall, back on the road at 7779, 26.7 to 27.9 s from s 7326 to 7830 against 32.5 s by the road, but the camera at times moves 11.8 to 16.6 m/s faster than he does (the test's "camera beyond him"). Tightest radius of the line 6.3 m.

Nothing of this is repaired.

## 5. The fork at Börtji, s about 2230, right: Nuoiserstrasse

Wanted by the coordinator: this road becomes a second course (to Buchen, Lunden, Schiers). The leading rider will turn into it and the game then changes to another world. Its mouth and first 250-300 m are to be as good as the main road there (asphalt, one lane about 3 m wide, no lines), flush, with a mouth wide enough to turn in at 8-10 m/s, and the rider's room must reach into it.

**In the game now:** only the old net from `surf.json` (junction 11), with the faults of section 2. Beyond 46 m from the course the ground is the coarse net (5 and 10 m cells), without dense grass.

**Its line is ready** in `/home/claude/schiers/site/run-schiers-course.js` and `run-schiers.js` (see `/home/claude/schiers/out/PROGRESS.md`, "LINE READY"). To use it: `W.use(schiers); const arm=new W.Path(); W.use(kueblis)`, with `HALF` exported by `run-schiers.js`. Same world coordinates and same s as Küblis; identical as far as s = 2204, half width differs from 2200.25. It swings 1.7 m to the left at 2216, crosses the Küblis middle at 2224, and turns right with radius 9 m through 177 degrees between 2216 and 2240, falling 10 %. Half width 1.90 at 2200, 2.12 at 2220, 2.90 at 2240, 2.35 at 2260, then 1.70 to 2.45. I had not connected it to anything: there is no line of my own to exchange.

**What the new code needs for it:**

1. `raster.py on=1-106`, with the strip of the second road as asphalt that is there already. The lane of the shortcut goes in the same way (`lane`, `given`): its line and half widths come from `dump.mjs`.
2. `k2/sides.mjs`: `known()` without the gap from 2190 to 2255, and the second road beside the lane in `given()`. Then its heights stay as its own strip has them and nothing is drawn over it.
3. Its road strip and ground strips in the build, from about s' = 2236 on, as below.
4. `SIDES` in `run-schiers.js` as well. `over`, `lift` and `bound` take any path, and both roads lie in the same grid, so the same file serves both as far as the worlds are the same.
5. The change from one road to the other has to take him where he is, up to some 8 m beside the middle. `project()` in `lane.js` reckons right that far out since it divides by 1 - k u.

Until then the old net is drawn there and nobody can ride on it.

My plan for it: its own strip with the road shader (a mesh `road2`; `main.js` 121 maps names to shaders), its own ground strips from about s' = 2236 on (`terrR2/terrL2`, the pattern `STRIP` in line 120 must know them), the ground strips of either road ending where the other road is nearer (`lim`, `build.mjs` 6), the far net cut there (`covered`), and grass and stones along its edge. A rider cannot turn in within the coordinates of the main road: there his sideways speed ends at about 6.3 m/s and he can only move forward. He has to be moved over to the arm's path at the fork, as `Ride.lane()` does for the shortcut.

## 6. The plan

Built as described, with three differences: the grid is 1 m instead of 0.5 m, with the distance to the edge in it, which gives the line of an edge to a few centimetres; the game gets that same grid and no rows per half metre; and the heights in the mouths are held to 17 % along either side of the grid. Points 1-9 as they were planned:

One picture of what is paved, from which ground, meshes and game data all come, so that he rides exactly on what is drawn:

1. **Raster** (python, new script): 0.5 m cells in Swiss grid, within about 60 m of the course. Paved = grey of the map grown by 0.5 m (the black border lines are not grey) + the shapes in `contacts.json` + corridor of the road, minus houses. Outside the `s` windows of the contacts drop slivers narrower than about 2.5 m beside the road, where the real road is merely wider. Closing with a disc of about 2 m rounds the inner corners into widening mouths. Store the signed distance to the edge and the kind (asphalt, gravel).
2. **Heights** (in `land.mjs`, after `H` exists): along each street the terrain, averaged over its width; blended over the first 9-10 m into the height of the road's edge (`path z + crown(HALF)`), measured along the pavement, not straight across, so that a lane running beside the road keeps its own height. Lane corridor: height of the lane's line.
3. **Ground**: `ground()` 0.13 m below the paved surface, blended to the land over 2.6 m, as `onLane` does now; `onLane`, `laneW`, `laneZ` and the ribbon in `town.mjs` 121-122 can then go.
4. **Meshes** (`town.mjs`): replace the nets of kind 9 within 60 m of the course; start 0.30 m outside `HALF`, 5 cm under the road strip, which ends at +0.35; edge value (first attribute) = distance to the edge of everything paved, so that nothing crumbles at the seam; fourth attribute 0.15 = asphalt, a new value for gravel (needs its look in `street()`, `run-kueblis-look.js` 80).
5. **Nothing standing in it**: `BAD` in `build.mjs` 10, the trees (line 17), posts, barriers, boards, the signpost ask the raster.
6. **White line and rim**: put a widening of 0 to 1.2 m into the length of the road strip's normals (`build.mjs` 43; `fin()` hands them on unnormalized), read it in `fsRoad` beside `HWv`, and subtract it from `ae`: the line then swings out into the mouth and ends, and the rim stays clean. Skip the `tongue` of `main.js` 110-116 where there is room. Take the new meshes into `landOf`.
7. **Game data**, a new `run-kueblis-sides.js`, a row every 0.5 m and side, for the road and for the lane's own path: how far the pavement goes on without a break (0.05 m steps, up to about 12 m), up to where he may go before he is led back, a second stretch behind the island of a fork, and heights on a 1 m grid.
8. **Riding** (small functions in `world.js`: room and height at `s,u`, used by `Ride`): fall and shake measured from the edge of the pavement; the bite in `game.js` 340 shifted out by the room; height and tilt from the table in `root()` 442, `aloft` (`motion.js` 110) and `light.js` 22; `tail()` 147 and `stay()` 172 likewise. Beyond the limit: brake softly, push back sideways, no fall while being led. The limit also comes from ahead: `L(s) = min over s' >= s of (end(s') + 0.4*(s'-s))` for walls, islands of forks and the 10 m cap; a corner of real grass stays a real edge. On the inner side of bends no farther than 0.55 R from the middle, since the coordinates fold up there.
9. **Camera**: it is held to `RHW+.3` = 4.05 m from the middle (`game.js` 383, 425, 452). It has to follow him part of the way out, and stay above the ground beside the road.

## 7. Scripts

Mine, in `k2/j/` (run them from there; nothing else in `k2` was changed). They carry absolute paths `/home/claude/...` that must be adapted on the Mac.

| script | command | reads -> writes | time |
|---|---|---|---|
| `dump.mjs` | `node j/dump.mjs` from `k2` (**first**, the python scripts need it) | game files -> `out/course.json` (s, E, N, heading, half width, bend, grade, z every metre; the lane) | 0.2 s |
| `contacts_make.py` | `python3 contacts_make.py` | the list in it -> `contacts.json` | 0.1 s |
| `contacts.py` | `python3 contacts.py` | `cad.png` -> `out/road_cad.npy` (grey mask, 0.5 m), `out/ext.npy`, prints contacts (noisy) | 2 s |
| `contacts_table.py` | `python3 contacts_table.py` (after the three above) | `contacts.json`, `surf.json` -> the table above | 8 s |
| `contacts_draw.py` | `python3 contacts_draw.py out=x s=2205,2590` or `n=11,12` | shapes over map and photograph -> `out/x.jpg` | 1 s |
| `strip2.py` | `python3 strip2.py s0=2000 n=8 L=250 k=4 W=28 src=cad out=x` (`src=air`) | the course pulled straight -> `out/x.png`. The best overview there is | 1 s |
| `zoom.py`, `paved.py` | `python3 zoom.py out=z s=4085,4780`; `paved.py` the same, with pavement marked | 56 m pieces, 5 m grid in s and u -> `out/z.jpg` | 1-3 s |
| `crop.py`, `sheet.py` | `python3 crop.py s=4780 r=95 size=1100 grid=20 out=x` | north up, Swiss grid -> `out/x_4780.jpg` | 1 s |
| `tone.py` | `python3 tone.py` | colour of side streets against the road (does not settle gravel or asphalt) | 0.5 s |
| `laneat.mjs` | `node j/laneat.mjs` from `k2` | numbers of section 4 | 1-2 min |
| `shots.py`, `snap.sh` | `snap.sh <prefix> name@s:u:up:yaw:pitch:fov[:frames[:1 = on the lane]] ...` | pictures of the real game. **This short form has never been run**, only its long-running forerunner | here 30 s to load, 35-90 s a picture |

The build itself, as I was told, not run by me: `node cut.mjs` (writes `run-kueblis-cut.js`, 1 s), then `node build.mjs` (`quick` for rough light; whole build 8-9 minutes; wrote `world_*.png`, `world.json`, `packed.json`, `probes.json`, `run-kueblis-ground.js`, `k2/world.bin`; the builder of today and the files it writes: `HANDOFF.md` at the top, sections 16 and 21), then `TOTAL` in `main.js`. `k/real/prep.py` made `surf.json`, `roads.u8`, `near.f32` and the rest. On this shared machine every browser run and build goes through `flock /tmp/browser.lock`; that and the switches for the software GPU in `shots.py`/`shot.py` are of no use on a Mac.

Needed from `/home/claude/k/real/` (read only): `cad.png`, `air.png`, `course.json`, `near.f32`, `far12.f32`, `cover.u8`, `roads.u8`, `surf.json`, `houses.json`, `trees.json`, `range_*`. Needed from `/home/claude/schiers/site/`: `run-schiers.js`, `run-schiers-course.js`, `run-schiers-ground.js`, `roads.js`.

| `raster.py` | see section 0 | `contacts.json`, map, photograph, `houses.json`, `out/course.json`, `out/paved.npy` (`paved.py s=30` makes it) -> `k2/sides.bin` | 15 s |
| `widths.py` | `python3 widths.py [on=16] [was=older sides.bin] [v=1]` | width of each side street on the map and as built, room beside the road | 15 s |
| `samesides.mjs` | `node samesides.mjs [from] [to] [schiers]` | drawn asphalt of the finished world against room and height, every half metre of the course | 20 s |
| `ridesides.mjs` | `node ridesides.mjs on=45-59 wild=20` | rides out onto each side street and back at 8, 13 and 18 m/s, up it at 11 m/s, and with random keys | 15 s |
| `inway.mjs` | `node inway.mjs` | what stands on the paving | 20 s |
| `out.js` | `shots.py js=out.js arg='[["name",s,u,v,steer,seconds]]'` | pictures with the game's own camera while he rides out there | 10 s |

`shots.py` draws the real rider if his files are in `site/assets`, else a mannequin.

## 8. Tested and not tested

**After the work:**

- `samesides.mjs`, whole course: 106,564 places on asphalt in both. Nowhere can he ride with nothing drawn, and nowhere but at junction 11 is something drawn and joined that he cannot ride on. Heights agree within 4.5 cm, except at the top of the shortcut (up to 10 cm at s 7448-7453, 7 cm at s 7463-7467).
- `ridesides.mjs`, 106 junctions, 424 rides: 58 falls (43 on the way out and back, 15 on the way up a side street), each beyond a drawn edge, most of them at 13 and 18 m/s off the far end of a bend with a radius of 10 m. With the streets 1 to 5 m too wide it was 59 of 420 (41 and 18). At junction 9 he can ride out onto the lane up to 10 m/s and is led back, faster only the mouth of the lower arm is left, about 5 m; at 18 m/s he falls on the island. Hardest knock 2.5 m/s, at s 7657. Camera never lower than 0.72 m over the ground.
- `sim.mjs kueblis`: 507.4 s and no fall on the empty road, one fall at s 5506 with traffic, both as before. Coast, forest and canyon: the same output as before. `race4.mjs kueblis`: everybody finishes, bad 0.
- Nico knocked out sideways 909 times at the junctions: 91 falls (81 of 900 before), each beyond a drawn edge, no jump greater than the 0.25 m he always made at the road's edge.
- Seen on a graphics card (Mac, with the real rider): both ends of the shortcut, the junctions 3, 9 (again with its island, from above beside the photograph too), 22, 26, 82, 90 and 105, rides out onto a dozen side streets with the game's own camera, a fall at the end of the square at 51. With the true widths: 16 junctions from above beside the map (16, 19, 29, 35, 38, 40, 41, 50, 51, 55, 75, 76, 80, 88, 100, 101) and rides out at 19, 38, 50, 59 and 101 with the game's own camera, the steering key held by a script. The real page with keys pressed by a script, out over the square of junction 51 and back, with one player (120 pictures a second) and with two (118).
- Seen in a quick build only: all junctions from above.
- **Not seen:** a ride by hand, three or four players beside the road, a phone.

**Before the work:**


- Tested: syntax of all 46 js files in `site` (good, unchanged). `node lane.mjs` on the untouched game (section 4). Pictures of the untouched game in `out/before/`: `s4060`, `s4076` (approach to the road at s 4078 L), `s4085_up`, `lane_bot_road`, `lane_bot_lane`, `lane_bot_up`, `lane_top_road`, `lane_top_up`. Table and shapes as said in section 3.
- **Not tested, not run:** the build, `sim.mjs`, `race.mjs`, `race4.mjs`, `pace.mjs`, `pushgame.mjs`, the other courses, any ride onto a side street. No simulation for the junctions is written. Whether posts, barriers, trees or houses stand in the mouths was not checked, except the signpost.

## 9. Traps

- The top edge of `air.png` is N 1202755, the same as `cad.png`, not 1203070 as the task said: with 1203070 the photograph lies 315 m off. `relief.py` adds the 315 rows itself.
- The course is a smoothed line. In the S bend at s 4505-4540 the real road lies up to 4 m beside it, elsewhere the real road is 1-2 m wider for long stretches (s 9370-9480 R): that is not a side street.
- Roofs in the photograph lean away from their houses. The pale blue area at s 4765-4808 R (u 5-17) is a flat roof, not pavement, though `paved.py` marks it. Shade hides pavement, so `paved.py` misses some.
- `crown(u)` is made for a half width of 3.75 m and falls off fast outside: -0.25 m at u = 10. It must not be used for side streets.
- The bite at the edge (`game.js` 340) works on fixed 1.5-3.3 m from the middle, whatever the width.
- Above s 2026 the road shader draws concrete slabs with gravel at the rim (`PLE`), so side tracks there should be gravel.
- `main.js` moves the first three columns of the ground strips after loading. What the build writes there is not what is drawn.
- `project()` ran away beyond the centre of a tight bend. Whoever is far out needs the division by 1 - k u, in every place that reckons with `s` and `u`.
- On the inner side of a tight bend the coordinates fold up: no farther out than 0.55 of the radius (`bound`).
- `known()` and `gone()` in `sides.mjs` decide where the old nets still count. A piece of theirs that stays on by mistake is drawn as asphalt and cannot be ridden on: `samesides.mjs` finds it.
- `sides.bin` and `run-kueblis-sides.js` belong to one build, with `run-kueblis-ground.js` and the four world files. Never take one of them from another build.
- `node --check` takes the game files for scripts: use `node --input-type=module --check < file`.

## 10. Next steps, in this order

1. Ride it by hand, at Pany first (s 4588-5274), then the shortcut from both ends.
2. Publish: the changed files of `node changed.mjs`, the four world files among them.
3. Junction 11 with the second road (section 5).
