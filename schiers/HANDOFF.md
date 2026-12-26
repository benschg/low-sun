> **Added when this was packed.** `schiers/base` is not in the package. `schiers/site` holds the scripts, `setup.mjs` fills in the pictures and the survey rasters of the Küblis road in `schiers/real/`, and turns the paths in all scripts, so the `sed` in section 6 is not needed. The course files and the hidden entry in `roads.js` are already in `fork/site/`, with the full `FORK` data; further work belongs in the one game folder (`HANDOFF.md` at the top, section 9), and `schiers/site` can go once the scripts write there. Section 9, step 3: the side streets are not built yet.

# Handoff: the second road, Tratza to Schiers

Written on 26 December 2026 for a Claude that has not seen the earlier conversation. The work stopped part-way because it moves to the owner's Mac. **Finished: finding the road, downloading the survey data, the course line. Not begun: the whole visible world of the new road.** Times are for the old machine (2 slow cores, 8 GB, no graphics card).

## 1. What was asked

A WebGPU downhill longboard game in plain JavaScript, no build step. Its course "kueblis" is a real road in the Prättigau (Graubünden, Switzerland), from Tratza (1650 m) by Castanna, Pany and Luzein to Küblis, built from survey data. 1 to 4 riders.

The owner's words for this part:
> "another agent can check the alternate route. There is a way from the the needle curve just above the stretch towards geissgrind, there is a street that goes down all the way to buchen lunden and schiers. I want that the first rider can choose one path and the other has to follow, that path is even longer and the curves are evil. use the map from there, it is an official road"

From the coordinating Claude, as the job for this part:
- Build a second complete course **"schiers"**, same format and quality as "kueblis", so that `index.html?run=schiers` plays it from Tratza to Schiers.
- Choosing the way and swapping the world at the fork is **somebody else's job**, not this one.
- **Hard requirement:** up to the fork both courses are the same: same origin and turn, same 6 m pieces and widths, so `path.at(s)` is identical; terrain, trees, houses and concrete slabs of that stretch the same too (same survey files; random scatter seeded by place, not by a running sequence; small grass may differ). Round the fork both arms are proper streets: in this world the arm to Castanna is a side street for about 300 m, flush, with a real mouth.
- Real width, real barriers/walls where the picture or common sense shows them, houses, woods, streams, side roads. Every hairpin as tight and every blind bend as blind as in reality.
- Swiss direction signs at the fork ("Pany / Küblis" one way, "Buchen / Schiers" the other), blocking nothing, as a function in `town.mjs` that takes the place, so the Küblis world can have them too.
- `run-schiers.js` with everything `run-kueblis.js` has, incl. wild Subarus, plates GR, and Nico's times found by simulation; `assets-schiers/`; entry in `roads.js` with `hidden:true`; `TOTAL` in `main.js`; an overview line in `site/lines-schiers.js` (format, scale and turn of the Küblis line in `lines.js`, which stays unchanged; stops Buchen, Lunden, Schiers).
- World files together about as large as Küblis (its download is 112 MB in all) or smaller, no file over 16 MB. Pictures equal to those of Küblis are loaded from the same place, not stored twice.
- Tests: pictures every few hundred metres and each hairpin from above, compared with the aerial picture; `sim.mjs`, `pace.mjs`, `race4.mjs`; proof that both paths agree up to the fork. Küblis must still build and play as before.
- Rules: compact code, comments in plain full sentences, no libraries; changes to shared files small and local, because they are merged with `git merge-file` against `base/`; fetch from map services once only; don't publish anything.

A separate agent was improving side streets for Küblis at the same time (the owner wants every joining street to be there and to be able to race onto it without falling). It worked in `/home/claude/streets/`, which is not part of this folder. At 19:21 its `land.mjs`, `town.mjs`, `build.mjs` still equalled the ones here except for paths. When it is done, its changes to those three files and to `lane.js`, `game.js` are to be taken over here.

## 2. State of each deliverable

| What | State |
|---|---|
| `site/run-schiers-course.js` | **done** (line, heights, widths). Made by `real/schiers/course.py`; a rebuild from the raw pictures gave the same bytes |
| `site/run-schiers.js` | **half done**. Loads in Node and gives a Path. Start, finish, bends, `BRAKE` are real. `CARS, MEET, WILD, BUSY, WILDS, FLY, PLACES, SURVEY` are placeholders, not checked for sight lines. `NICO` and `PAR` are the Küblis numbers scaled by what he can ride here (557 to 745 s), never tried in a race |
| `site/run-schiers-ground.js` | **placeholder**: a level table. The world build writes the real one |
| `site/roads.js` | **done**: entry `schiers`, `hidden:true`, `own:/^(world|probes)/`; `chosen()` skips hidden roads |
| `site/play.js` | one small change: the "next road" after a win skips hidden roads (else Küblis would lead on to schiers) |
| `site/assets-schiers/` | **not begun**, folder does not exist. So `?run=schiers` cannot start yet; it was never opened in a browser |
| `TOTAL` in `main.js`, loading shared pictures from `assets-kueblis/` | **not begun** |
| signs at the fork, `site/lines-schiers.js` | **not begun** |
| houses, trees, cover, side roads, near heights for the new area | **not begun**. Two scripts are drafted in `real/schiers/drafts/`; they compile but were never run |
| pictures of the game | none taken |

Changed against `base/`: `site/roads.js`, `site/play.js`. New in `site/`: the three `run-schiers*.js`. New in `k2/`: `same.mjs`, `tune.mjs`, `facts.mjs`. Everything in `real/schiers/` and `real/raw-kueblis/` is new.

## 3. The road

It exists and is a public road on the official map. In order: Tratzastrasse (shared with Küblis), **Nuoiserstrasse**, **Plattiserstrasse**, **Buchnerstrasse** (through Buchen im Prättigau), **Lundnerstrasse** (through Hinterlunden, Mittellunden, Lunden, Vorderlunden), then the road into Schiers. The names come from swissTLM3D (Nuoiserstrasse), the lettering of the land register (Plattiser-, Buchnerstrasse) and addresses in the building register (Lundnerstrasse). Where exactly one name changes into the next was not determined.

**The fork is not the needle curve at 1477 m** (E 2775310, N 1200740, s about 2031) as first assumed. What goes straight on there is Gaschneidastrasse, on the official map a dead end (Bord, Gaschneida, 1514 m); the route planner, asked for the way to Buchen from that spot, also goes on down Tratzastrasse. The road to Buchen leaves about 200 m farther down, **at Börtji**, as a needle curve of its own. That fits the owner's words ("the needle curve just above the stretch towards Geissgrind"). The coordinator confirmed it.

| Place | s (m) | LV95 E / N | height a.s.l. | world x, y, z |
|---|---|---|---|---|
| start (as Küblis) | 75 | 2775923.6 / 1202037.6 | 1641.8 | 1451.7, -584.9, 951.8 |
| concrete slabs end (`PANZER`) | 2026 | 2775329.7 / 1200733.2 | 1477.8 | 598.8, 566.9, 787.8 |
| **last shared metre (`FORK`)** | **2204** | 2775448.5 / 1200617.6 | 1455.9 | 440.1, 519.0, 765.9 |
| middle of the needle curve at the fork | 2228 | 2775467.1 / 1200605.5 | 1453.6 | 420.4, 508.7, 763.6 |
| needle curve in Buchen, onto Buchnerstrasse (`NARROW`=6745) | 6751 | 2773653.3 / 1201288.2 | 963.1 | 1896.9, 1764.1, 273.1 |
| Hinterlunden, Mittellunden, Lunden, Vorderlunden | 8326, 8708, 8917, 9654 | | 786, 776, 771, 726 | |
| T junction near Schälleria, last corner, right | 10390 | 2772321.7 / 1203386.6 | 668.8 | 4377.8, 1911.4, -21.2 |
| **finish** | **10450** | 2772292.4 / 1203438.8 | 667.7 | 4437.6, 1911.8, -22.3 |
| end of the path | 10586 | 2772223.9 / 1203554.8 | 665.4 | 4572.3, 1915.4, -24.6 |

The finish lies on the road into Schiers, 60 m after the last corner; beyond it the surveyed 580 m fall by 1.5 % and then not at all.

**Compared** (`node facts.mjs schiers kueblis`, start to finish):

| | schiers | kueblis |
|---|---|---|
| length / fall | 10 375 m / 974 m | 9426 m / 845 m |
| mean grade; share steeper than 10 % | 9.4 %; 55 % | 9.0 %; 46 % |
| steepest 100 m | 14.6 % at s 1980 (shared stretch) | the same |
| steepest after the fork (6 m pieces) | 13.3 % | not worked out |
| needle curves (over 100 degrees in one go) | **21** (2 of them shared) | 10 |
| bends over 45 degrees | 41 | 20 |
| tightest radius | 9.0 m | 10.2 m |

Needle curves after the fork, s from-to: 2214-2243, 2843-2878, 3010-3065, 3077-3102, 3199-3226, 4001-4031, 4110-4143, 4927-4960, 5345-5382, 5855-5891, 6168-6207, 6355-6387, 6731-6771 (Buchen), 7117-7140, 7295-7323, 7581-7616, 7793-7834, 8489-8514, 9002-9041.

**Width as surveyed** (grey of the land register plus its black edge): Börtji to Buchen 3.3 / 4.2 / 5.2 m (10 / 50 / 90 %), below 4.4 / 5.6 / 6.8 m. **Surface:** swissTLM3D says hard (`belagsart` 100) for Nuoiserstrasse from the fork to about E 2774902, N 1200794; `objektart` 11, which I read from memory as "3 m road". The rest looks like asphalt in the aerial picture but was not looked up.

**At the fork.** x, y, z and heading of the two paths are identical (difference 0) up to s 2204 and differ from 2204.25 on, the half width from 2200.25. Schiers turns **right**, s 2216 to 2240, radius 9.0 m, about 175 degrees in all, 10 % down. Half width there 1.90 (s 2200), 2.12 (2220), 2.90 (2240), 2.35 (2260), 1.82 (2280). Before the curve it swings out to the left: 0.4 m from the Küblis middle at 2210, 1.7 m at 2216, back across it at about 2224; then 4.7 m apart at 2228, 13 m at 2234, 24 m at 2240. Küblis goes straight on. In the land register the mouth is flared and the real curve is tighter than 9 m.

**Decisions made while fitting the line**
- Smallest radius 9.0 m, not 10.2 m as for Küblis: the traced middle of the real hairpins has radii of 4 to 10 m, and with 9 m the course stays much nearer to them. Distance of the course from the traced middle: median 0.05 m, 99 % under 1.8 m, worst 4.3 m (exit of the needle curve in Buchen, s 6764, towards the house on parcel 1136), 3.3 m at s 6200.
- Grade never under +1.2 %, as in Küblis. In truth the road dips at Mittellunden and then **climbs 4.4 m** (lowest at s 8582, where a stream crosses, highest at 8690, up to 6 % over 50 m). The game multiplies the pull of a slope by 2.9, so a rider would nearly stop there. The course lies **4.5 m above** the real road in the dip (more than 1 m only from s 8546 to 8600) and up to 1.5 m below the hump (s 8738). Everywhere else heights are within 0.24 m (95 %), median 0.05 m, worst 1.3 m near s 10142.
- Half width: (surveyed + 0.55 m)/2, kept between 1.70 and 2.45 m down to s 6745, then 2.15 to 3.60 m; in needle curves counted across the course, 2.35 to about 3.6 m. Four values at the fork are set by hand in `course.py` (`HW[111]` to `HW[114]`).
- `BRAKE:[9,6.4,3.6,2.4,1.1]` in run-schiers.js makes the autopilot brake earlier; with the standard values it falls once, at s 4943.

## 4. Coordinates and formats

- LV95 (EPSG:2056) to world, T = 119 degrees, dE = E - 2776115.86038391, dN = N - 1200484.36101069:
  x = dE cos T + dN sin T, y = dN cos T - dE sin T, **z = height a.s.l. - 690**. Back: E = 2776115.86038391 + x cos T - y sin T, N = 1200484.36101069 + y cos T + x sin T. Metres.
- Headings are clockwise in radians, direction (sin h, cos h), right side (cos h, -sin h); world heading = compass bearing + 119 degrees. `HEAD` is the compass bearing at s = 2, `TOPZ` the height a.s.l. there, `X0,Y0` the world place there.
- Path: a 2 m lead-in, then pieces of 6 m, so piece i (from 0) ends at s = 2 + 6(i+1). Between ends bend and grade go over with 3t²-2t³, summed in steps of 0.5 m (`Path` in `world.js`; `real/schiers/kpath.py` does exactly the same sums in Python).
- `SEGS`: pairs per piece: bend at its end in 1e-5 per metre, **+ to the right**; grade there in 1e-4, **+ downhill**. `HW`: half the asphalt in **centimetres**, every 20 m from s = 0, straight lines between.
- `run-schiers-course.js` **imports** origin, `PANZER`, the first 367 pieces and the first 111 widths from `run-kueblis-course.js`; only what follows is stored. If somebody changes the Küblis course before s 2204, Schiers moves with it and must be fitted again.
- ground.js: `TAB` = base64 of Int16 rows every 4 m, 12 values to the right then 12 to the left, in units of 0.005 m above the road's middle; `US` = metres from the asphalt edge.

## 5. Data (nothing here needs downloading again)

**`real/schiers/raw/`**, 79 files, named after what they show:
- `cad_<col>_<row>.png`, 19: land register `ch.kantone.cadastralwebmap-farbe`, 1200×990 px, **0.5 m/px**, 600×495 m each. Top left corner E = 2774700 + 600·col, N = 1202755 - 495·row. Roads grey, houses pink, woods green, water blue.
- `air_<E>_<N>.png`, 9: aerial picture `ch.swisstopo.swissimage`, **1 m/px**, 1200×990 m, name = lower left corner.
- `z14_<x>_<y>.png`, 14 (x 8632 to 8634 with y 5764 to 5767, and 8635, 8636 with y 5764), and `z16_<x>_<y>.png`, 25 along the new road: heights from mapterhorn, 512×512 tile in the **middle** of a larger screenshot; height = R·256 + G + B/256 - 32768 m. 3.26 m and **0.82 m** a pixel on the ground.
- `veg_<E>_<N>`, 5: height of the vegetation, `ch.bafu.landesforstinventar-vegetationshoehenmodell`, 2 m/px, 2400×1980 m, name = lower left corner. Colour to height as in `real/prep.py` (variable `vh`). Two of the five are the ones of Küblis.
- `map_*.jpg`, 7: official map `ch.swisstopo.pixelkarte-farbe` of the area, to look at. Lower left corner and scale in the name.

Addresses used, if something is missing after all:
- pictures: `https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=<layer>&STYLES=&CRS=EPSG:2056&BBOX=E0,N0,E1,N1&WIDTH=1200&HEIGHT=990&FORMAT=image/png` (aerial: image/jpeg)
- heights: `https://tiles.mapterhorn.com/<z>/<x>/<y>.webp`
- roads with names: `https://api3.geo.admin.ch/rest/services/ech/MapServer/identify?geometry=E0,N0,E1,N1&geometryType=esriGeometryEnvelope&layers=all:ch.swisstopo.swisstlm3d-strassen&mapExtent=0,0,1,1&imageDisplay=1,1,1&tolerance=0&sr=2056&returnGeometry=true&geometryFormat=geojson`. At the fork: 47746707 and 47746709 Nuoiserstrasse, 47746711 the arm to Castanna, 47083079 Gaschneidastrasse
- buildings: the same with `ch.bfs.gebaeude_wohnungs_register`
- place names: `https://api3.geo.admin.ch/rest/services/ech/SearchServer?searchText=Lunden&type=locations&origins=gazetteer&sr=2056`
- rough route: `https://router.project-osrm.org/route/v1/driving/9.741153,46.934601;9.718669,46.940360;9.693339,46.969209?overview=full&geometries=polyline6&steps=false`

**`real/schiers/`**, worked out from it:
- `osrm.raw`, `osrm.npy`: rough route from the junction at 1477 m to Schiers, LV95. It contains a false side trip in Buchen, which `road.py` cuts out.
- `gwr.txt`: 389 buildings from the register, typed over by hand from the answers, separated by `|`: `E-2770000 N-1200000 kind+storeys year`. Kinds: H house, X other house with dwellings, T partly dwelling, S school, B barn or stable, W works, G garage or shed. Kinds B/W/G are my reading of class and size; tiny sheds were partly left out. `gwr.json`: the same plus the 365 of Küblis, `[E,N,kind,storeys,year]`. The box E 2771700-2772300, N 1203700-1204240 (past the finish) is incomplete, its answer was cut; Schiers itself beyond it was not asked for.
- `trace.npz`: exact middle of the real road from s 2203 on, 1 m steps: `Q` (E,N), `w` width of the grey, `z` height a.s.l. (from z16), `raw`. Runs about 580 m past the finish.
- `bends.npz`, `profile.npz`, `course.json`: the fitted course (`XY` = E, N and index into `R`, every 0.5 m from s 2204; `course.json` has `segs` from piece 367 on and all widths).
- `ids.py`: tile lists (the scripts take the keys; the six-letter ids are the old browser file names).

**`real/`** (the first road's data, a copy; origin of its rasters is top left E 2774700, N 1202755 unless told otherwise):
- `cad.png` 7200×8910 px, 0.5 m, unfetched cells white; `air.png` 3600×5085, 1 m, unfetched black.
- `t14.npy` 2048×1536 heights, tiles x 8635-8637, y 5765-5768; `t11.npy` 1024×1536, x 1078-1080, y 720-721.
- `near.f32` 1820×2240 float32, 2.5 m, from lower left E 2774300, N 1197300, rows northward; `far12.f32` 2369×2369, 12.5 m, from E 2762250, N 1184700, **covers Schiers as well**; `far.f32` 1201×1041, 25 m.
- `cover.u8` 3600×5085 woods 0-255; `roads.u8` 3600×4455; `line.npz` surveyed middle of the Küblis road; `course.json`; `b0/b1/houses.json` (1111 houses); `trees.json` (112 956: E, N, height, leafy, filled in); `surf.json` side roads, water, rail as nets; `gwr*`; `range_v.f32`, `range_i.u32` far mountains; `ray.c`, `ray.so`; `osrm.json`.
- **`real/raw-kueblis/`**: the 84 downloaded pictures the scripts `load, ext, ext3, prep, range, relief.py` look for by id, under their old names. Until now they lay only in a temporary folder.

`out/PROGRESS.md` is the running log. `leaf/` made the leaf pictures, not needed. `site/` does not hold every picture of the game (for example `assets/rider_0.png`, `assets/pn_*`, `assets/tn_*` are missing); `shot.py` puts flat ones in their place.

## 6. Scripts

First on the Mac: Python 3 with numpy, scipy, opencv-python, matplotlib, Pillow (here 3.13, numpy 2.5, scipy 1.18, OpenCV 5.0), Node 22 or newer (here 22.24; `zlib.crc32` is used). Then, in this folder:

    grep -rl --include='*.py' --include='*.mjs' /home/claude/schiers real k2 | xargs sed -i '' "s|/home/claude/schiers|$PWD|g"

The old survey scripts in `real/` also contain `D=glob.glob('/tmp/claude-tool-results/*/')[0]`; set `D` to `<this folder>/real/raw-kueblis/`. `ray.so` is for Linux: `cc -O3 -shared -fPIC -o ray.so ray.c`.

**Course line, from scratch, about 9 seconds in all**, in `real/schiers/`, in this order:

| Command | Reads | Writes |
|---|---|---|
| `python3 route.py` (only if `osrm.npy` is gone) | osrm.raw | osrm.npy |
| `python3 road.py` | raw/, ../cad.png, ../t14.npy, osrm.npy | trace.npz, and the caches cad.npy (356 MB), grey.npy (119 MB), t14.npy (63 MB) |
| `python3 line.py 367` | trace.npz, site/run-kueblis-course.js | bends.npz. 367 = shared pieces. Bends as near to the trace as R 9 m allows (`KM`) |
| `python3 course.py 10586` | bends.npz, trace.npz, grey.npy | profile.npz, course.json, **site/run-schiers-course.js**. 10586 = end of the path |

The caches are deleted; `course.py` needs `grey.npy`, so run `road.py` first. Helpers: `load.py` (mosaics, heights `h14`, `h16`), `kpath.py` (run directly it compares the Küblis path with its survey), `draw.py out.png 6751:38:3 …` (course over the land register; s, half width in m, scale; add `:photo` for the aerial picture).

**Tests**, in `k2/`: `node same.mjs` (both paths equal up to the fork), `node facts.mjs schiers kueblis` (the table above), `node tune.mjs schiers 9,6.4,3.6,2.4,1.1` (autopilot, empty road, for given `BRAKE`), `node sim.mjs schiers`, `node pace.mjs schiers`, `node race4.mjs schiers`, `python3 shot.py run=schiers s=2000,2600 out=…` (needs Playwright; starts Chromium with a software GPU, to be changed on the Mac; free camera `s=s:u:up:yaw:pitch:fov`). `flock /tmp/browser.lock` was a rule of the old shared machine only.

**World, the chain of Küblis** (not yet usable for schiers, all of it is written for Küblis): survey `real/`: `bld.py` house outlines → b0.json; `gwr.py`; `merge.py` → b1.json; `parts.py` → houses.json; `prep.py` → course.json, near.f32, cover.u8, roads.u8, trees.json, surf.json; `range.py`; `relief.py` (writes far pictures into `site/assets-kueblis/`). Then `k2/`: `course.py`, `cut.mjs`, and `node build.mjs [quick]`, which pulls in `land.mjs` (terrain, light), `town.mjs` (houses, streets, barriers, signs), `shapes.mjs` (plants) and writes `assets-kueblis/world_0..3.png, world.json, packed.json, probes.json`, `site/run-kueblis-ground.js`, `k2/world.bin`. I was told 8 to 9 minutes; I never ran it. `real/road.py`, `ext*.py`, `gwr.py` cannot be run again as they are: they need folders outside this one (`/home/claude/k/real_bak*`, old transcripts); their results are all here.

## 7. Checked, and not checked

Checked:
- Paths equal up to s 2204: greatest difference 0 in x, y, z and heading, half width up to 2200 (`same.mjs`).
- Traced middle: 90 % of the points found in the grey, the rest interpolated (letters and plot lines cover it). Heights of the fine tiles against the coarse: median 0.04 m, 95 % 0.23 m.
- The course drawn over the land register at the fork, in Buchen and at s 6200 looked right. The other needle curves were **not** looked at one by one.
- Autopilot on the empty road: 652 s, no falls, top 95 km/h (Küblis: 507 s, no falls, 105 km/h).
- `roads.js`, `play.js`, `run-schiers*.js` pass Node's syntax check; the hidden road does not come up as start or next road.

Not checked: anything in a browser; `pace.mjs`, `race4.mjs` and rides with traffic on schiers; whether Küblis still builds from this copy (its files are unchanged apart from `roads.js` and `play.js`); how game parts that never met a radius under 10.2 m behave at 9 m (falls, camera inside a hairpin, four riders abreast).

## 8. Traps

- The two old mosaics loaded at once with 64-bit numbers fill several GB. The scripts in `real/schiers/` use memory maps and pieces for that reason.
- `line.py` and `course.py` write their files at the very end. Piping their output into `head` kills them before that.
- Buildings: an answer to WebFetch is cut after 100 000 characters, about 57 buildings; ask again with an offset of 98 000 for the rest.
- `main.js` line 31: a file comes from `RUN.dir` if `RUN.own` matches its name, else from `assets/`. The new road's pictures `pd_19.jpg` and so on lie in `assets-kueblis/`, so `own:/^(world|probes)/` alone will look in the wrong place. A third place is needed.
- While loading `?run=schiers`, `start.js` finds no line for it in `lines.js` and shows the first road's picture.
- Fixed to Küblis inside the build scripts: imports of `run-kueblis.js`, output paths, raster origins and sizes, `known()` in `land.mjs`; in `town.mjs` everything counted with `SH` (shift), the alp style `b.s<2150`, the named monuments by year 1487/1651/1652, the boards Pany/Luzein/Küblis, barriers and posts only after `1700+SH` / `1230+SH`, and **the railway bridge, which would be built at the finish of any road**.
- The look file `run-kueblis-look.js` has the places of the aerial pictures as fixed numbers. Its sharp ones (layers 19 and 28, 3.5 m/px) cover E 2774700 to 2778300 only; layers 20 to 23 (4.9 m/px) end at E 2772250, N 1204300, right at the finish. The new slope needs a near picture of its own, and `aer()` and `field()` a line for it.
- In Küblis no cars come on the one-lane part. Here the lane lasts to s 6745, two thirds of the ride.

## 9. Next steps, in order

**Done so far**
- Step 1. The three scripts run on the Mac in about 15 seconds. With scipy 1.13 instead of 1.18 the fitted line comes out slightly different (widths by up to 12 cm), so the course files that were received stay as they are: do not commit a rebuilt `run-schiers-course.js`, `course.json`, `bends.npz`, `profile.npz` or `trace.npz`. `same.mjs` finds no difference up to s 2204. `run-schiers.js` has the `FORK` object of `fork/site/`.
- Step 2. In `real/schiers/`: `python3 houses.py` (6 s), then `python3 prep.py` (1 min). They write `houses.json` (1014 houses, 404 of them in the register), `trees.json` (133 000), `surf.json` (side roads, yards, water, railway) and the rasters `near.f32` (2400 x 2100 cells of 2.5 m from E 2771100, N 1199500, on the lattice of Küblis), `cover.u8` and `roads.u8` (6000 x 4950 cells of 1 m, top left E 2771100, N 1204735; in `cover.u8` 255 means that nobody has looked). The rasters are not in git, so run `prep.py` before building. Round the shared stretch heights, trees and woods are those of Küblis.
  - Surveyed: outlines of houses, woods, water, heights, height of the vegetation. From the aerial picture by colour: side streets, yards and tracks up to 95 m from the road that the land register leaves white (`paved()`; one lane by hand, `LANES`). By eye from the aerial picture: which woods are leafy (`SHARE`, and by height above the sea).
  - `check.py out.jpg <s> <metres> <pixels per metre>` draws all of it over the aerial picture. Looked at so at 13 places: houses, streams, woods and streets lie where the picture has them.

1. Set up as in section 6; run `road.py`, `line.py 367`, `course.py 10586`, and compare `site/run-schiers-course.js` with the copy you received (`cmp`): it must not change. Run `same.mjs`.
2. Survey layers for the new area, into `real/schiers/`: finish and run the drafts (`drafts/houses.py`), then a sibling of `prep.py` for near heights (keep the 2.5 m lattice of Küblis: E 2774300 + 2.5 i, N 1197300 + 2.5 j), cover, roads, trees and side roads. Near the shared stretch and the fork take over the trees and houses of Küblis unchanged; add new ones only beyond. Include the arm to Castanna for 300 m after the fork.
3. Take over the side-street work from the other agent, if finished.
4. Let `land.mjs`, `town.mjs`, `build.mjs`, `shapes.mjs` take the course name; keep Küblis' results. For equal ground and light in both worlds lay the terrain net on the same 20 m lattice as Küblis and seed every tree, house and light sample by its place. After that Küblis has to be built again too, or its trees will differ from those here.
5. Guard the railway bridge, boards and monuments; add boards for Buchen, Lunden, Schiers and the direction signs (new cells in picture sheet 9, `pd_9.jpg`).
6. Near aerial picture for the slope Buchen to Schiers; the third loading place in `main.js`. If both roads use the same look file and the same picture list, the later swap can keep all textures.
7. `node build.mjs`, split into parts under 16 MB; enter `TOTAL`.
8. Look at pictures: fork first, then every needle curve from above against the aerial picture, then every few hundred metres from the rider's height. Special care: Buchen s 6731 to 6771 (house on parcel 1136), the filled dip at s 8582 with its stream, the T junction s 10390.
9. Cars, wild Subarus, camera, places; then `sim`, `pace`, `race4` and Nico's times.
10. `lines-schiers.js`, and the report the owner asked for: names, length, fall, hairpins against Küblis, what is surveyed and what is guessed.
