> **Added when this was packed.** `schiers/base` is not in the package. `schiers/site` holds the scripts, `setup.mjs` fills in the pictures and the survey rasters of the Küblis road in `schiers/real/`, and turns the paths in all scripts, so the `sed` in section 6 is not needed. The course files and the hidden entry in `roads.js` are already in `fork/site/`, with the full `FORK` data; further work belongs in the one game folder (`HANDOFF.md` at the top, section 9), and `schiers/site` can go once the scripts write there. The side streets are built since.

# Handoff: the second road, Tratza to Schiers

Written on 26 December 2026, continued on the 27th on the owner's Mac. **The road can be ridden from Tratza to Schiers, with land, houses, woods, streams, four bridges, side streets, signs and traffic (`index.html?run=schiers`).** Section 9 says what was done and what is left. Times in sections 3 to 7 are for the old machine (2 slow cores, 8 GB, no graphics card).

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
| `site/run-schiers.js` | **done**. Places of cars, wild Subarus, slow car and queue come from `k2/sight.mjs`; Nico's times are tried in simulated rides only. `PAINT` holds the white lines of the real road |
| `site/run-schiers-ground.js`, `run-schiers-sides.js` | **done**, written by the build |
| `site/assets-schiers/` | **done**: 34.2 MB in 9 files, the largest 10.5 MB. All pictures come from `assets-kueblis/` and `assets/` |
| `site/assets-kueblis/` | the world of the first road, **built again** with the fork, its signs and all side streets. The two worlds belong together: section 6 |
| `site/run-kueblis-look.js` | the look of **both** roads. New in it: concrete, white lines where they really are, the same colour of paving and road in the shade |
| four new pictures in `site/assets-kueblis/` | `pd_29`, `pn_29` (near aerial picture of the slope), `pd_30`, `pn_30` (the signs): 1.1 MB. Both roads load them |
| `site/roads.js` | **done**: entry `schiers`, `hidden:true`, `own:/^(world|probes)/`; `chosen()` skips hidden roads |
| `site/play.js` | one small change: the "next road" after a win skips hidden roads (else Küblis would lead on to schiers) |
| `TOTAL` in `main.js`, loading shared pictures from `assets-kueblis/` | **done** (`WITH`) |
| signs at the fork | **done**, in both worlds (`forkpost` in `k2/town.mjs` takes the road and the metre) |
| `site/lines-schiers.js` | **not made on purpose**: the start screen of the branch `select` draws all roads from `mountains.js`, and Schiers is in it |
| houses, trees, woods, side streets, streams, near heights | **done**, section 9 |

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

**Width as surveyed** (grey of the land register plus its black edge): Börtji to Buchen 3.3 / 4.2 / 5.2 m (10 / 50 / 90 %), below 4.4 / 5.6 / 6.8 m. **Surface**, seen in the aerial picture at a tenth of a metre: pale concrete in lengths of 5 m from the mouth (s 2222) to s 3219 and from 5272.5 to 5285.8, asphalt everywhere else.

**At the fork.** x, y, z and heading of the two paths are identical (difference 0) up to s 2204 and differ from 2204.25 on, the half width from 2200.25. Schiers turns **right**, s 2216 to 2240, radius 9.0 m, about 175 degrees in all, 10 % down. Half width there 1.90 (s 2200), 2.12 (2220), 2.90 (2240), 2.35 (2260), 1.82 (2280). Before the curve it swings out to the left: 0.4 m from the Küblis middle at 2210, 1.7 m at 2216, back across it at about 2224; then 4.7 m apart at 2228, 13 m at 2234, 24 m at 2240. Küblis goes straight on. In the land register the mouth is flared and the real curve is tighter than 9 m.

**Decisions made while fitting the line**
- Smallest radius 9.0 m, not 10.2 m as for Küblis: the traced middle of the real hairpins has radii of 4 to 10 m, and with 9 m the course stays much nearer to them. Distance of the course from the traced middle: median 0.05 m, 99 % under 1.8 m, worst 4.3 m (exit of the needle curve in Buchen, s 6764, towards the house on parcel 1136), 3.3 m at s 6200.
- Grade never under +1.2 %, as in Küblis: the course never climbs. The game multiplies the pull of a slope by 2.9, so a rider would nearly stop on a rise. The real road rises once, **1.1 m over about 97 m** just after the bridge of Mittellunden (776.1 to 777.2 m, s 8590 to 8690); so the course lies up to 1.1 m above the real road at that bridge and up to 1.6 m below it at s 8668 to 8790. Everywhere else heights are within 0.24 m (95 %), median 0.05 m, worst 1.3 m near s 10142.
- **Four bridges.** The ground model (terrain tiles, `trace.npz`) is cut out below them and falls into the stream bed; an earlier version of this text took the first hole for a dip of the road, 4.5 m deep. Both banks have the same height, and swisstopo's surface model (swissSURFACE3D, 0.5 m) shows the decks. Read by another agent; the holes and the banks were checked here on our own tiles at all four, the deck heights were not read a second time.

| Bridge | E / N | s of the hole | Depth | Deck | Course |
|---|---|---|---|---|---|
| Mittellunden, stream | 2773083 / 1202064 | 8573-8595 | 5 m | 776.1-776.2 | 777.4-777.1 |
| Seebach | 2773168 / 1202429 | 9020-9032 | 4 m | 765.3, falling | 765.2-764.2 |
| below Lunden | 2772809 / 1202858 | 9600-9614 | 3 m | 731.1-729.2 | 730.2-729.1 |
| above the T junction | 2772526 / 1203283 | 10136-10148 | 3.5 m | 687.1-685.2 | 686.3-684.9 |
- Half width: (surveyed + 0.55 m)/2, kept between 1.70 and 2.45 m down to s 6745, then 2.15 to 3.60 m; in needle curves counted across the course, 2.35 to about 3.6 m. Four values at the fork are set by hand in `course.py` (`HW[111]` to `HW[114]`).
- `BRAKE:[10,6.4,2,.6,.8]` in run-schiers.js makes the autopilot brake earlier. Found for the third road and tried here: in six simulated races of four riders 3 falls without another rider or a car in it, with the numbers used before (`9,6.4,3.6,2.4,1.1`) 42. With the standard values it falls once on the empty road, at s 4943.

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

**The world, for both roads.** One builder makes them: `k2/` here is the copy of the first road's that takes the name of the road. In `k2/`:

| Command | Time | Writes |
|---|---|---|
| `node build.mjs [quick]` | 5.5 min, quick 3 min | the road to Küblis: `site/assets-kueblis/world*`, `packed.json`, `probes.json`, `site/run-kueblis-ground.js`, `run-kueblis-sides.js`, `run-kueblis-walls.js` |
| `node build.mjs [quick] schiers` | 4 to 6 min, quick 2 min | the same for Schiers. **Always after the one above**: it copies the shared stretch out of the finished world of Küblis |
| `node walls.mjs paving [schiers]` | 5 s | only `run-<name>-sides.js`, the paving one rides on: it ends 20 cm before every wall |
| `node walls.mjs [schiers]` | 5 s | only `run-<name>-walls.js`, the houses the camera has to know (`HANDOFF.md` at the top, section 6). `build.mjs` calls it. Küblis first |

- Give Node memory: `node --max-old-space-size=6000 build.mjs`.
- **Whenever Küblis is built again, Schiers has to be built again too.** Up to s 2150, and wherever the land lies nearer to the first road, `base.mjs` takes plants, houses, ground and light from `assets-kueblis/` to the last digit, plants even up to s 2200, and every tree within 300 m of the fork that stands in both worlds is the same one (`twins`), so that the change of worlds at the fork does not show. A quick Küblis under a full Schiers leaves thin grass on the shared stretch.
- The strips of ground beside the road end in a hem (`HEM`), and the wide nets dip at their edges (`dip`), so that one goes in below the other. Before that one saw the sky through slits of up to 50 cm when looking up at them.
- `place.mjs` says where the survey of a road lies and what differs between the two. `sides.mjs` holds what is paved beside the road (one grid of 1 m: `k2/sides.bin` for Küblis, `k2/sides-schiers.bin`), and from that come the ground below it, the drawn asphalt and the room to ride.
- `SUNK` in `run-schiers.js`: there the strip of the road lies lower than its line, because it follows the mouth. Whoever rides Schiers without a fork (a phone, or the second world is late) goes by the grid there (`sides.js`), else the board would hang 13 cm in the air.
- The mouth at the fork comes from `site/mouth.js` (branch `fork`) in both worlds: its outline is burnt into both grids, and the strip of the road to Schiers follows its height from s 2204 to 2246, up to 13 cm off the course.
- Before the first build in a new copy, in `real/schiers/`: `python3 houses.py`, `prep.py` (1 min), `sides.py` (25 s), and only when the pictures are to be made again `relief.py` and `signs.py`. They need opencv, scipy, matplotlib.
- Küblis' own survey chain in `real/`: `bld.py` house outlines → b0.json; `gwr.py`; `merge.py` → b1.json; `parts.py` → houses.json; `prep.py`; `range.py`; `relief.py`. `real/road.py`, `ext*.py`, `gwr.py` cannot be run again as they are: they need folders outside this one; their results are all here.

Checks of a finished world, each a few seconds: `node holes.mjs [schiers]` (holes in the ground, seen from above), `node slits.mjs [schiers]` (edges of the nets of ground under which one could look in), `node poke.mjs [schiers]` (ground that stands above the paving), `node gaps.mjs [schiers]` (holes in the paving of the side streets, 1 to 2 min), `node sight.mjs schiers` (how far before a place one sees a car there).

## 7. Checked, and not checked

**Seen on the real graphics card** (Mac, Metal, with the real rider, 27 December 2026), in single pictures from `shot.py` and in films of the autopilot:
- The fork from seven places in both worlds: ground, trees, houses, signs and light the same up to s 2204.
- All 20 needle curves after the fork from above beside the aerial picture: line, side streets, yards, houses, woods lie where the picture has them.
- The rider's view at 84 places from s 2150 to 10470, the four bridges from the road, from above and from both sides.
- The concrete, the white lines and the junction marks beside the pictures at a tenth of a metre.
- The change of worlds in a copy of the joined game (branch `join` with this world put in by `join.mjs`): the first picture after the change (0.5 ms) differs no more than two pictures of the same world do (2.8 against 3.1 of 255); he rides on through the fork to 150 m beyond it without a fall; the second world is made in 8.6 s during the ride, with no picture over 34 ms.
- No errors of the graphics card. The shaders of all five roads compile (`wgsl.py`).

**Only simulated** (Node, no picture):
- Autopilot, empty road: 664.5 s, no falls, top 95 km/h. With traffic: 665.4 s, no falls.
- Nico: in four races he needs 662 s and does not fall. What he can do on this road: 557 to 745 s.
- Two, three and four riders (`race4.mjs`): all arrive, no broken numbers.
- Both courses are equal up to s 2204: greatest difference 0 (`same.mjs`).

**Not checked:** riding there by hand; memory of both worlds together on a weak machine; several people on screen beyond the fork; a phone.

## 8. Traps

- The two old mosaics loaded at once with 64-bit numbers fill several GB. The scripts in `real/schiers/` use memory maps and pieces for that reason.
- `line.py` and `course.py` write their files at the very end. Piping their output into `head` kills them before that.
- Buildings: an answer to WebFetch is cut after 100 000 characters, about 57 buildings; ask again with an offset of 98 000 for the rest.
- Pictures that both roads use lie in `assets-kueblis/` only. `WITH:'kueblis'` in `run-schiers.js` tells `main.js` where to look for what is not its own.
- While loading `?run=schiers`, `start.js` finds no line for it in `lines.js` and shows the first road's picture (gone with the branch `select`).
- Both roads use the same look file, `run-kueblis-look.js`, with `LAYERS:31`. Whoever adds a land picture raises that number for both.
- The strips of ground beside the road are rows 0.8 m apart and 38 points wide. In a loop they end on the line between its two arms. Where two strips do not quite touch, the wide net shows, so a square of it may only be left out where strips or road really cover it (`full` in `build.mjs`), or one looks into the sky through the meadow.
- The low sun (6.8 degrees) draws a shadow of 25 cm behind every step of 3 cm.
- **Bridges:** the ground there is not lifted to the road. `RUN.BRIDGES` keeps the game from drawing earth over the rim (`aloft` in `main.js`), and `land.mjs` leaves the bed of the stream as surveyed.
- In Küblis no cars come on the one-lane part. Here the lane lasts to s 6745, two thirds of the ride.

## 9. Done, and left

**Done, one commit per step** (branch `schiers`)

| Step | What |
|---|---|
| 1 | The three course scripts run on the Mac in about 15 s. With scipy 1.13 instead of 1.18 the line comes out slightly different (widths by up to 12 cm), so the received course files stay: do not commit a rebuilt `run-schiers-course.js`, `course.json`, `bends.npz`, `profile.npz` or `trace.npz` |
| 2 | Survey layers: `houses.json` (1014 houses, 404 of them in the register), `trees.json` (133 000), `surf.json` (side roads, yards, water, railway), `brooks.json`; rasters `near.f32`, `cover.u8` (255: nobody has looked), `roads.u8` are not in git |
| 3 | Side streets beside the whole course, 20 479 m2, on the same grid as those of Küblis (`real/schiers/sides.py`) |
| 4 | One builder for both roads |
| 5 | Railway bridge, monuments and boards of Küblis stay there; boards Buchen, Lunden, Schiers, direction signs at the fork; four bridges on the course, two over the Landquart |
| 6 | Near aerial picture of the slope, `WITH` in `main.js` |
| 7 | Both worlds built in full, `TOTAL` entered |
| 8 | Pictures along the whole course, section 7 |
| 9 | Cars, wild Subarus, slow car, queue, camera flights, places by sight (`k2/sight.mjs`); `sim`, `pace`, `race4`, Nico |
| 10 | The table below. `lines-schiers.js` is not needed any more |

**The first pictures at a tenth of a metre** (`real/schiers/close.py`, 66 squares of 150 m, `raw/near_<E/150>_<N/150>.jpg`) showed what the coarser ones hide, and it is built:
- From the mouth (s 2222) to s 3219 the road is **pale concrete** in lengths of 5 m, and again from 5272.5 to 5285.8; so is the parking place above the fork (s 2168 to 2204). `CA`, `CB`, `CO` and `concRoad` in `run-kueblis-look.js`. The road itself is asked for concrete only where its points carry the code of `PAINT` (from s 2206 on, `code` in `build.mjs`). It must not hang on a constant in the shader: in the joined game the shaders are made once, by the road that is loaded first.
- **White lines** only at 7277 to 7850, along the left edge as far as 8034, and from the T junction on; there also in the middle. `PAINT` in `run-schiers.js` for the course, `real/schiers/paint.json` for the main road beside it. Between them the road has none.

**Putting it into the one game folder:** `node schiers/join.mjs <site folder>` copies 29 files there (both worlds, the look, the course) and changes single places in `main.js`, `roads.js` and `run-kueblis.js` word for word; it stops if one of them has changed. Tried on a copy of the branch `join` (27 files copied, all places changed; the change of worlds and a ride through the fork tested in it). It leaves `hidden:true` in `roads.js`: whether the start screen offers this road is for the owner to decide. `site/assets-kueblis/` must come along, since the two worlds were built together. The builder is not copied by it: `schiers/k2/` (with `schiers/real/`) takes the place of the first road's `k2/`, for it builds both and has the newer checks; from the branch `streets` it already has the gap at the end of the old street nets closed.

**The third road (Rüti)** shares this one down to s 7790 and is built into the same world, kept behind the end of this road: `rueti/HANDOFF.md`, section 4. The builder reads the survey of both, `rueti/real/world/`, which `rueti/real/join.py` puts together; run it again whenever the survey here has changed.

**Left, the largest first**
1. **Ridden by hand:** nobody has. All rides are the autopilot's.
2. **More houses of the place itself.** 22 entries in `looks.json` say what is known of single houses (section 10); all other fronts follow from rules. A photograph of a house along the road is worth one line there.
3. **From Buchen down the road lies in evening shade**, as the terrain has it for the sun of this game (6.8 degrees). True, but darker than Küblis. A brighter evening would need another sun for this road.
4. Guessed and easy to correct with photographs: width of the brooks, crash barriers (by a rule: steep below and nothing at the edge), which woods are leafy.
5. Small things seen in the pictures: slivers of water near s 8583; straight edges of the gravel in the beds of the streams; grey patches of rock at 7598 and 9600; a mark on the left lane at 7268 to 7273 that cannot be read in the picture and is left out; the south arm of the last junction is 0.7 to 1 m wider than its white lines.
6. What the checks still count, all of it small: 5 m2 of holes in the ground in 20 places of 0.25 m2, 2.5 m2 in the paving of side streets in 97 places (the largest 37 cm across, s 3197 and 7090), 44 m of edges under which one could look in, all before s 760 or far off, and 14 places where ground stands up to 26 cm above far paving.
7. In races, when the riders are more than 300 m apart, cars can come towards the last one on the one-lane part, as on the road to Küblis.

**The report the owner asked for**

| | Schiers | Küblis |
|---|---|---|
| Way | Tratzastrasse, Nuoiserstrasse, Plattiserstrasse, Buchnerstrasse, Lundnerstrasse | Tratza, Castanna, Pany, Luzein |
| Length, start to finish | 10 375 m | 9426 m |
| Fall | 974 m | 845 m |
| Needle curves over 100 degrees | 21 | 10 |
| Bends over 45 degrees | 41 | 20 |
| Tightest radius | 9.0 m | 10.2 m |
| Autopilot, empty road | 664.5 s | 507 s |

*Surveyed:* the line, heights and widths of the road; bridges; outlines of houses, woods, water and railway; height of the vegetation and so of every tree; year, kind and storeys of the houses in the register; colours of the roofs and fields; white lines and concrete.
*Read off the aerial picture by eye or by colour:* side streets, yards and tracks; which woods are leafy.
*Guessed:* the look of house walls, windows and balconies, but for the few in section 10; how wide the brooks are; barriers and walls where the picture does not show them; the words on the direction signs beyond the names; the height of the Landquart bridges' railings.

## 10. Houses

Every building within 700 m of the roads to Schiers and Rüti stands in its true shape, with a front that a house of its kind, age and size has in this valley. Küblis is not touched: its world does not load `k2/fronts.mjs`, and a world without a `forms.json` keeps the houses of `town.mjs`.

**How it is made**

| File | What |
|---|---|
| `real/forms/forms.py` | `python3 forms.py <houses.json> <forms.json> [within=700] [cache=folder]`: fetches swissBUILDINGS3D 2.0, the register and SWISSIMAGE for any road in Switzerland and writes walls, roofs with their overhang, and the colour of every roof slope. The downloads stay in `raw-forms/`, not in git |
| `real/schiers/forms.json` | the result, 1712 bodies. It holds the houses of Rüti as well, since both roads are one world |
| `real/schiers/looks.json` | what is known of single houses. `at`: the middle of the body, `c` in `forms.json`; `src`: where it is known from; then any of `kind year type wood plaster up gable base shut frame door balcony frieze verse shield split garage gate gcol flowers plinth pile solar chimney roof cover` |
| `k2/fronts.mjs` | builds the houses. `town.mjs` calls `all()` in one line and leaves out of its own houses those that stand then |
| `site/fronts.js` | what they are made of, drawn by the shader (kind 12 in `fsTun`): no picture is loaded. `join.mjs` copies it |
| `k2/seen.mjs` | ranks the buildings by how large they stand in the rider's picture, and for how long |

**Another road** gets them with its own `forms.json` (and, if anything is known, a `looks.json`) in `real/<road>/`. Nothing in the code names a place. The rules (`type`, `WOOD`, `PLASTER`, `SHUT` in `fronts.mjs`) are those of the Prättigau.

**True:** place, outline, height, roof and overhang of every body (swissBUILDINGS3D); kind, year and storeys where the register has them; colour of the roofs (SWISSIMAGE). A house that stood on the asphalt gives way to the road with all that touches it: 30 groups did, five of them by more than 1.5 m (the most, 3.7 m, at s 6759).

**Known of single houses**, and from where. Photographs were looked at only; none is in the repository and none is used as a texture.
- Wikimedia Commons, "Milestone Lundenstrasse km 1.5" (01) and (02): Lundnerstrasse 62, 65, 70 (garage and store), 72, the timber hall and the garage of number 64. "km 1" (02) and (03): Lundnerstrasse 25 with its stable, a yellow house, the shed at the bus stop. Which house the yellow one is follows only from the direction of the picture.
- Register: the schools of Lunden and Buchen, Buchnerstrasse 24, Lundnerstrasse 86 (1769) and 100 (2015), the stable Josäbodenstrasse 2.1. It gives year, use and flats, not colours: those are guessed.
- SWISSIMAGE: new roofs on two stables, panels on three roofs.

**Guessed by rule:** all other walls, windows, doors, shutters, balconies, colours, garages, chimneys and wood piles. The rules come from photographs of other houses in the valley (Jenaz, Fanas, Buchen) and from the register: knitted timber on a white base before 1946, plaster with a boarded gable or timber above it after that, boards and render from 2002. Timber is dark and red towards south and west and grey towards north. No two houses within 48 m have the same timber, plaster or shutters, as long as the list has another one. The same place gives the same house in every build.

Sources: © swisstopo (swissBUILDINGS3D 2.0, SWISSIMAGE); Federal Register of Buildings and Dwellings, Federal Statistical Office.

**What has to be built.** The light is stored for every point of the houses, so all three lights of this world are void with the houses. `node schiers/k2/full.mjs` builds the shape and all three lights, with `run-schiers-sides.js` and `run-schiers-walls.js`. Küblis need not be built. What is committed here is code and data only: the world in `site/assets-schiers/` still has the old houses.

**Checked** on quick builds (thin plants, evening light only)

Seen on the real graphics card (Mac, Metal, with the real rider), in single pictures:
- the 62 buildings that stand largest in the rider's picture, from the road (`seen.mjs`), before the last small changes; about ten places again after them;
- no errors of the card, and the shaders of all three roads compile (`wgsl.py`).

Measured on it, 1600 x 900, five places in the villages, against the same world with the old houses, other jobs running beside it:
- one rider, seven runs: +1.6, +1.1, +4.6, +1.7, +1.5, +2.1, +1.1 % (about 19.7 ms before). In the run with +4.6 % the old houses were slower than usual too. Single places lie between -1 and +4 % in the other runs, and up to +12 % in that one;
- four riders, two runs on this state: +1.6 and +0.9 % (about 39.2 ms before).

Worked out without a picture:
- whoever loads the road loads 2.9 MB more: shape 18.83 MB for 17.08, evening light 17.12 for 15.99. The full build has thick plants and other sizes, the difference should stay about the same;
- largest net 709 342 triangles, all houses and streets together 467 000 (limit of a net: 1 048 576);
- no house within 15 cm of the asphalt, none on paving; what is drawn as paving and what can be ridden agree as before (`samesides.mjs`, both roads);
- holes 21 places and 5.3 m2 as before, in the paving of side streets 33 places (35 before), slits 59 as before;
- falls against houses (`k2/fallhouse.py`): of 31 none gets deeper than 6 cm into a house and none ends in one;
- Küblis, built twice in quick quality, with the builder of `join` and with this one: world, light and the tables of ground, sides and walls are the same to the last byte. Its pictures with the old and the new look file, at four places on the card, do not differ more than two of the same do.

**Not checked:** the full build, the houses by morning and noon light, a ride by hand, a phone.

**Changed on the way:** the strip of grass at the edge of the concrete is as dark as the meadow beside it where it lies in shade, after the first fork and on the lane to Rüti (`VERv` in `run-kueblis-look.js`, from the stored share of sun; seen on the card by evening light only). A board looks for grass to stand on (`town.mjs`; "Schiers" is at s 10400 now).
