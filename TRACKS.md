# How to build a road

This guide shows how a real Swiss road becomes a road in Low Sun, metre for metre. It is written for whoever builds the next one, a person or a coding agent. You need to know Python and JavaScript, but not this project.

It describes the way the road from the Fideriser Heuberge was made, the fourth and newest (27 December 2026). **Use `heuberg/` as your template.** Its own notes, `heuberg/HANDOFF.md`, hold every number and exception behind this guide.

## The idea

1. **Survey data first.** Line, height, width, houses and trees come from official Swiss data. Guess only what no source shows, and write down what you guessed.
2. **Ride it before you draw it.** A road is ridden by the computer as a bare line first. If it cannot be ridden, you find out before the long work begins.
3. **Fix the line, then everything else.** Houses, trees, cars and light all hang on it. Moving the line later means running nearly every script again.
4. **Look at it over the aerial picture.** Numbers miss whole classes of mistakes. Every metre is checked by eye once.

| Stage | You get | Done when |
|---|---|---|
| 1. Choose | a route on the map | it never climbs, has bends, and has room at both ends |
| 2. Survey the line | middle, height and width for every metre | 95 % within 0.35 m of independent sources |
| 3. Ride it | a road the computer rides | the autopilot gets down without a fall |
| 4. Survey the surroundings | houses, trees, streams, walls, paving | nothing stands in the road |
| 5. Build the world | shape and three lights | no visible holes, looked at every 150 m |
| 6. Put it in the game | an entry on the start screen | it starts from there on a computer and a simulated phone |
| 7. Publish | online | ridden once at the public address |

The Heuberge took one night and one day, from the first line to the last check. Several jobs ran side by side on one Mac (M1 Pro).

## Words used here

- **s**: metres along the road. **u**: metres to the right of its middle.
- **Course**: the line of the road as the game rides it, in pieces of 6 m, each with a bend and a grade.
- **Run file**: `site/run-<name>.js`, everything the game knows about one road.
- **Shape and light**: the world is stored in two parts. The shape is all geometry. Each light (morning, evening, low sun) is worked out for exactly that shape.
- **LV95**: the Swiss grid, in metres. E and N in the scripts.

## What you need

- The repository with all its survey data. A normal clone leaves out what only builders need, so once: `git config lfs.fetchexclude nothing && git lfs pull`
- `node setup.mjs`, with Node 22 or newer.
- Two Python environments in the main folder:
  - `.venv` for pictures of the game: `pip install playwright pillow numpy opencv-python`, then `playwright install chromium`
  - `.venv-geo` for the survey: `pip install numpy scipy opencv-python pillow matplotlib`
- About 6 GB of free memory for the builder, and about 550 MB of disk for the raw data of a 13 km road.
- A real graphics card for looking at the result.

All data comes from swisstopo, the cantons and the Federal Statistical Office, through geo.admin.ch. It is free to use if you name the source; keep the line "Maps: © swisstopo" on the start screen. **Outside Switzerland** stages 1, 2 and 4 need other sources. Without height data at about half a metre the road will not come out in this quality.

## 1. Choose the road

Look for these, in this order:

- **It never climbs.** Check the height profile, not the map.
- **Few straights, many needle curves.** A straight is a stretch of 60 m or more where every bend is wider than 150 m.
- **8 to 13 km long, 9 to 10 % steep.** The autopilot needs 8 to 12 minutes for that.
- **A calm first 200 m.** On the Heuberge three needle curves follow the steepest piece right after the start. It became the hardest place of the road.
- **Room at the finish.** Riders roll on for up to 60 m. On the four roads the road goes on for 130 to 220 m behind the line. Put the line on a straight, in the open.
- **It really exists** as a public road over its whole length. A route planner may lead you into a dead end.

For comparison:

| | Küblis | Schiers | Rüti | Heuberge |
|---|---|---|---|---|
| length | 9.4 km | 10.4 km | 8.7 km | 12.8 km |
| fall | 845 m | 974 m | 891 m | 1232 m |
| mean grade | 9.0 % | 9.4 % | 10.2 % | 9.6 % |
| needle curves (over 100°) | 10 | 21 | 21 | 15 |
| share of straights | 19 % | 5 % | 7 % | 18 % |

Then write the route down in `route.json`: the ways of the topographic model swissTLM3D in their order, from top to bottom, and the joined `line`. No script does this. `fetch_land.py` shows how to ask geo.admin.ch for the ways in a box (`identify`, layers `ch.swisstopo.swisstlm3d-…`); pick yours by street name and check that each begins where the last one ends.

## 2. Survey the line

**The shorter way since the Albula:** `albula/real/` and `albula/k2/` serve any number of roads. Copy only `albula/lapunt/frame.json` and `eye.json` into a folder of your own beside `lapunt`, change the boxes and empty the lists, and run every script with `ROAD=<name>` (`albula/HANDOFF.md`, section 1). Then the table below does not concern you.

The old way: copy the scripts of `heuberg/real/` to `<name>/real/` and those of `heuberg/k2/` to `<name>/k2/`. **They hold numbers of the Heuberge road in many places.** Before the first run, change these:

| File | What to change |
|---|---|
| `frame.json` | the origin (a round place near the middle of the road), the turn of the world, the height of its zero, start, finish and end |
| `route.json` | your route |
| `load.py`, `wide.py`, `fetch_land.py`, `cog.py`, `heights.py`, `sides.py`, `relief.py` | the boxes they work in |
| `kpath.py`, `course.py`, `sides.py`, `relief.py`, `far.py`, `signs.py`, all of `k2/` | the name `heuberg` in file names |
| `way.py`, `course.py`, `houses.py`, `things.py`, `signs.py` | everything read off by eye. **Empty these lists**, or walls and yards of Fideris will stand beside your road |
| `moved.json` | how far the middle was moved after a second check. Begin with `{"knots":[[0,0]]}`: not moved |
| `read.npz` | the line that places read off by eye refer to. Make it once from your finished course (stage 4) |

Then, with the Python of `.venv-geo`:

```
python fetch.py fine heights   # land register, aerial picture at 0.2 m, ground and surface heights at 0.5 m
python road.py                 # the true middle, height and width, every metre
python line.py <last metre>    # turns that into bends the game can ride
python course.py               # heights and widths, writes site/run-<name>-course.js
```

- **`road.py`** looks for the road with three witnesses: grey asphalt in the picture, the level bench in the ground model, and the grey of the land register. Where they disagree, find out why. On the Heuberge the register lay up to 5 m off for 900 m.
- **`line.py`** allows no radius under **9 m**, the tightest the game was ever ridden on. Real needle curves are often 7 to 8 m, so there the course runs up to 2.3 m beside the real middle. That is accepted.
- **Bridges are cut out of the ground model.** Take the deck from the surface model (swissSURFACE3D), or the road dips by metres. List them in `BRIDGES` in the run file.

**Now look at all of it.** `python strips.py <folder>` pulls the road straight and lays it over picture and register, 1 km a sheet. `python draw.py out.png <metre> …` shows a bend from above. Go through every metre once, and look at every needle curve, the start and the finish from above.

Then check against a second source that `road.py` did not use, such as the edges of the asphalt in another year's flight at 10 cm. The first line of the Heuberge looked right and still ran 0.6 to 1.35 m beside the road in 45 places.

## 3. Ride it as a bare line

Copy `site/run-heuberg.js` and set the places that belong to your road. `k2/RUNS.md` explains every entry. The world does not exist yet, so for now:

- leave out `SIDES`, `WALLS`, `CONC` and `GRAVEL` with their imports, and take `alpine` from `run-kueblis-look.js`
- write a flat ground into `site/run-<name>-ground.js`; the builder replaces it later. `24*3281` is 24 places for every 4 m of road:

```
export const STEP=4,US=[.35,.85,1.45,2.2,3.2,4.7,6.7,9.3,13,18,26,36],TAB=btoa('\xf2\xff'.repeat(24*3281));
```

Then, in `<name>/k2/`:

| Command | Tells you | Aim |
|---|---|---|
| `node facts.mjs <name>` | length, fall, bends, straights | no climb; frame and course agree |
| `node sim.mjs <name>` | the autopilot from top to bottom | **no fall on the empty road** |
| `node tune.mjs <name> 10,6.4,2,.6,.8` | how early he has to brake (`BRAKE`) | no falls, also with three or four riders |
| `node nico.mjs <name> kueblis` | how fast Nico can be | numbers for `NICO` |
| `python ../real/sight.py`, then `node meet.mjs` | where cars may come up | in view for 2.5 s, none hit |
| `node race4.mjs <name>` | two to four riders | all get down, `bad` is 0 |
| `node demo.mjs` | the ride behind the start screen | no touches |

Cars only belong where two can pass each other: at least 4 m of asphalt for 20 m to each side.

If the road turns out dull or cannot be ridden, change start, finish or route now. **After this stage the line is fixed.**

## 4. Survey the surroundings

This is the largest part. First keep the line as it is now, in `<name>/real/`. Whatever you read off by eye is written down against it, and stays in place if the line moves a little later:

```
python -c "import numpy as np;from kpath import *;p=path(course());P=np.c_[p['e'][::2],p['n'][::2]]-[OE,ON];np.savez('read.npz',mm=np.diff(np.round(P*1000),axis=0,prepend=[[0,0]]).astype('i4'))"
```

`way.py` also has the origin of the world written into the line that reads this file. Then, in this order:

```
python fetch_land.py    # woods, land cover, streams, lifts, power lines, far heights
python heights.py       # heights near and far, mountains on the horizon
python houses.py        # outline, kind, age, roof
python trees.py         # every tree and bush near the road, from the surface model
python prep.py          # woods, side streets, yards, streams
python paint.py         # white lines, from the 10 cm picture
python things.py        # walls, rails, fences, posts, parked cars
python sides.py         # what is paved beside the road, and so can be ridden
python relief.py        # aerial pictures as the far ground
python signs.py         # place-name and direction signs
python clear.py         # what stands in the road or too near to it
```

- **Read by eye what no data holds:** walls, fences, rails, lay-bys. `python check.py strips <folder> <from> <to>` pulls the picture straight; places are written down as metre and distance from the middle.
- **Look at the result over the picture** with `check.py`, along the whole road.
- **`clear.py` must report nothing nearer than 0.3 m** to the edge. In villages walls really do stand at the asphalt. Cut those houses back a little instead of moving the road.
- **Real house shapes** come from `schiers/real/forms/forms.py`. It works for any road in Switzerland; the rules for the fronts are those of the Prättigau.

## 5. Build the world

**Enter the road in the builder:** one line in `TABLE` in `schiers/k2/place.mjs`, modelled on `heuberg`. The comments above the table explain each field.

**Two things to know first:**
- `LISTS:true` in the table switches on measured roofs, `things.json`, `signs.json` and the bushes. `OPEN` says between which heights the alp goes over into bare ground. What belongs to the alp of Fideris only is behind `HEU`.
- `fronts.mjs` has the turn of the Küblis world (119°) and its height of zero (690 m) written in. A world with other values gets its houses turned or at the wrong height.

**Give the road its lights** in `site/lights.js`: morning, evening and low sun, each with the sun's bearing and height. Check first how much of the road each sun reaches. `albula/real/sun.py` tells it for any place of the sun in a second. In a valley that is open to the north only, the evening sun of Küblis would have left the first 4.5 km dark. Then `python far.py <light>` for the slopes far away.

**Build**, in `schiers/k2/`:

```
nice -n 10 node --max-old-space-size=6000 build.mjs quick <name>          # rough, one to two minutes
nice -n 10 node --max-old-space-size=6000 build.mjs <name>                # the shape and the first light, 2 to 7 minutes
nice -n 10 node --max-old-space-size=6000 build.mjs <name> light=morning  # then each other light
```

Sun and sky are worked out on several cores. `prove` as a further word works part of it out again on one core and stops at the first difference.

Work with `quick` until everything stands where it should. **After every change of the shape, all lights have to be built again**; the game refuses a light made for another shape.

**Give it its look:** copy `site/run-heuberg-look.js`. It says where the road is asphalt, concrete or gravel, which colours the meadows have at which height, and where the far pictures lie.

**Limits to keep:**
- no single net over 1,048,576 triangles
- no more than 256 light probes along the road: for a long road put them farther apart (`ENV` in the run file, 52 m on the Heuberge, 82 m on the 20 km to Filisur)
- over about 15 km: `COARSE` in the table, so that the ground far from the road lies in larger squares, and `MOST` in the run file, or Nico's plan ends before the finish

**What the builder can do beside slopes, woods and houses,** each switched on for one road (`albula/HANDOFF.md`, section 6 and 8): a railway with viaducts and tunnel mouths (`rail.py`), rock that hangs over the road (`rock.py`, `ROOFS`), a village paved up to its walls (`VILLAGE`), boulder fields and lakes (`SCREE`), bare rock from the road's edge on (`CUT`). Since 28 December also (`albula/HANDOFF.md`, section 9): lakes one can see into (`lakes.py`, `LAKES`), snow the summer has left (`SNOW`), blocks measured one by one (`blocks.py`, `BLOCKS`), and the heights at which bushes and trees end (`LEAF`, `BUSH`, `TOP`).

**A long road takes long to build:** 16 minutes for each light at 20 km. The lights can be built at the same time, each needs 3 GB. With `OUT=<folder>/` the finished world goes elsewhere; a light alone then needs the shape's `world.json` in that folder.

**Then cut it into pieces,** or every ride waits for the whole world: when the shape and all its lights are in `site/assets-<name>/`, `k2/outlook.py <name> <folder>` looks from the road and from the suns at what is seen where (about a minute, on the graphics card), and `node --max-old-space-size=8000 schiers/k2/split.mjs <name> <folder>` cuts (1 to 3 minutes). Again after every build of the shape or of a light. A road can be tried out uncut.

## 6. Put it in the game

These files must know the road:

| File | What to enter |
|---|---|
| `site/roads.js` | name, title and one sentence. `hidden` keeps it off the start screen until it is ready |
| `site/lights.js` | its lights (stage 5) |
| `k2/model.mjs` | the road, or a new mountain with its box. Then `node k2/model.mjs` and `.venv/bin/python k2/model.py` |
| `site/run-<name>-paces.js` | Nico's plan, so that nobody waits for it: `node k2/paces.mjs <name>`, and `PACES` in the run file. Again after every change of the line or of the rules of riding |
| `site/assets/props*` | the stones all roads share, only those that are used: `node k2/props.mjs`, before `outlook.py`, if the new world wants a shape that no other has |
| `site/index.html`, `site/scripts.js` | the list of scripts to fetch at once: `node k2/scripts.mjs`, once the run files are there |
| `site/first/`, `site/first.js` | small copies of its pictures, with which a ride begins: `k2/first.py` |
| `site/hard.js` | how slow it gets: `k2/hard.py <name>`, on a real card with nothing else running |
| `site/main.js`, `TOTAL` | how many bytes a ride waits for, for the loading bar: `k2/total.py <name> write=1`, the last of these. Short rides on the road have numbers of their own: name them too |
| `k2/wgsl.py`, `rest.mjs`, `restcam.mjs`, `builds.mjs`, `streets/k2/j/samesides.mjs` | its name in their lists of roads |
| `.lfsconfig` | its survey folder, so that publishing does not download it |
| `<name>/.gitattributes`, `.gitignore` | copies of those in `heuberg/` |

Two more things:
- **Start picture** of a new mountain: `k2/startpic.py`; the first lines of the script explain it.
- **Half-size pictures for phones:** `k2/lite.py`, then `k2/lite.py check=1` must find nothing missing.

**Short rides.** The best pieces of a long road can be rides of their own, for hardly any work: they use its world, light and line. `HANDOFF.md`, section 22.

## 7. Check it

**By numbers**, no graphics card needed:

| Command | Aim | Heuberge |
|---|---|---|
| `node schiers/k2/holes.mjs <name>` | no holes one can see through | 13 single points, 3.3 m² |
| `node schiers/k2/gaps.mjs <name>` | no gaps between road and land | 2, together 0.05 m² |
| `node schiers/k2/slits.mjs <name>` | none visible from the road | 76, the four worst looked at |
| `node schiers/k2/poke.mjs <name>` | no ground above the paving | 16 points, all 39 m away or more |
| `node streets/k2/j/samesides.mjs <name>` | what is drawn can be ridden | 5 points, 0.24 m at most |
| `node k2/rest.mjs <name>` | riders stop and wait properly at the end | one value just over its limit |
| the rides of stage 3 once more | the same times as before | 702.6 s alone, no fall |

`gaps` and `poke` need the height files of stage 4, which are not in Git. They only run on the computer where you made them.

**On a graphics card:**
- `k2/wgsl.py`: do all shaders compile?
- `k2/shot.py run=<name> s=…`: pictures every 150 m in the first light, every 300 m in the others. Look at each one.
- Every needle curve from above, beside the aerial picture.
- `k2/fallhouse.py . <name> 60 <out>`: does nobody end up inside a house? With large blocks beside the road (`BLOCKS`) also `k2/fallblock.py`, and `albula/k2/stones.mjs` for blocks that reach into the road.
- `k2/begin.py`: does it start from the start screen, by keys? Do this for **every** road, not only the new one.
- `k2/phone.py road=<name> start=1`: the simulated phone.

**The other roads must not change.** Their simulated times have to stay the same to the last digit.

**Ride it by hand.** The autopilot says that a road can be ridden, not that it is fun.

Write down in the notes of the road what was seen on a graphics card and what was only simulated.

## 8. Publish

1. Check that no private data is in the change: names, home folders, e-mail addresses, photographs with places in them.
2. Open a pull request to `main`. Merging it puts the game online by itself, within about a minute.
3. Play it once at the public address: `k2/live.py <address> <out>` with the keys that lead to your road.

## If the road forks off from another one

Rüti forks off the road to Schiers, and Schiers off the one to Küblis. Then more rules apply, and `rueti/HANDOFF.md` is the better template:

- Up to the fork, course, brakes, cars and lines must be **the same** as on the first road (`rueti/k2/same.mjs`), or the picture jumps.
- Both roads need the same lights with the same sun.
- A short branch can live in the world of the first road. Then nothing is loaded at the fork, which phones need.
- If the first road changes above the fork, the second has to be fitted and built again.

## What went wrong before

| Trap | What to do |
|---|---|
| The line looked right but ran a metre beside the road | check against a source that did not make it |
| The road dipped by 4 m at a bridge | take the deck from the surface model |
| Trees planted by formula above the tree line | trust the counted ones and switch the formula off inside the box |
| Whole trees shone in the shade of a mountain | keep the fix in `run-kueblis-look.js` when you copy a look file |
| House walls missed each other at the corners, bright lines showed | look at houses from close up, in all three lights |
| Newcomers fell in the first bends every time | guide them past those bends (`GUIDED` in the run file) |
| Cars on a lane too narrow to pass | only list places with 4 m of asphalt |
| A pass road in grey scree got gravel yards on both sides | the land register calls bare stone and paving the same: `SCREE` |
| Rock faces showed the same picture row by row | lay the scan with `gdn` and `gnn`, which never repeat |
| A light was worked out for 16 minutes and could not be saved | put `world.json` of the shape into the folder first |
| Tests with `?run=` in the address passed, the start screen was broken | always test from the start screen as well |

## Who can do what at the same time

Until the line is fixed, one person or agent works alone. After that these parts do not get in each other's way:

- houses and trees
- things beside the road, read by eye
- far pictures, horizon and lights
- cars, Nico and the numbers of the ride
- the mountain on the start screen

The builder and the look come last, in one pair of hands. Start a second full build beside the first only if 7 GB of memory are still free then.
