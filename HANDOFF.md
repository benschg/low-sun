# Low Sun: handoff

Written on 26 December 2026 by the cloud session that built this, for a Claude on the owner's Mac that has seen none of it. "Owner" is the person who asked for everything here.

**Low Sun** is a downhill longboard game in the browser: WebGPU, plain JavaScript modules, no build step, no libraries. It is a claude.ai artifact, "Low Sun (Copy)", and belongs to the owner. The course the work is about is **Küblis**: the real road from Tratza (1650 m) by Castanna, Pany and Luzein to Küblis in the Prättigau, metre for metre from Swiss survey data.

## 1. Where it stands

| What the owner asked for | State | Where |
|---|---|---|
| 1 to 4 players | **online since 27 December.** Section 5 says what was seen and what was not | `site/` |
| A foot push like a real skater's, blended on the skeleton, "make sure he really puts power in" | **online since 27 December**, seen with the real rider | `site/` |
| Side streets really there and rideable, more room in those bends; the shortcut joined at the bottom | **surveyed and planned, nothing built.** 106 junctions listed, causes found | `streets/HANDOFF.md` |
| A second way from the needle curve down through Buchen and Lunden to Schiers; the first rider chooses, the others follow | **course line finished, choosing works in simulation with two known faults, the world (land, houses, trees) not begun** | `schiers/HANDOFF.md`, `fork/site/`, section 7 |

Online is version `1798354968-f4b3`, with the first two of these. Everything asked for before these four points is done and online (list in section 11).

**Order I would go on in:** section 9.

## 2. Getting it running on the Mac

1. All archives unpack into the same folder `low-sun`. The first holds the game, the scripts and all notes; `low-sun-2-…` (`k/`, `schiers/real/`, `leaf/`) the survey data, which is only needed to rebuild a world. Unpack them in a terminal, in one place: `for z in low-sun-*.zip; do unzip -q "$z"; done`. (A double click in the Finder makes a folder of its own for each.)
2. `node setup.mjs` (Node 22 or newer). It turns every path in the scripts and notes into the one of this folder, fills in what is stored only once, compiles `ray.c`, takes the switches for a software graphics card out of the test scripts, and says what is missing. It can be run again at any time.
3. For the picture tests: `python3 -m venv .venv && source .venv/bin/activate`, then `pip install playwright pillow numpy` and `playwright install chromium`; for the survey scripts also `opencv-python scipy matplotlib`; `strip.py` needs `cairocffi`.
4. Play: `python3 -m http.server 8000 --directory site`, then `http://localhost:8000` in Chrome. Straight to a course: `?run=kueblis&players=3`.

`setup.mjs` was tried on Linux only: the package unpacked in another folder, set up, and there the simulations, the shortcut test, the course line of the Schiers road (rebuilt from the raw pictures, the same file), the real page with two players and a quick build of the Küblis world (3 minutes) ran. On the Mac, if a test finds no graphics adapter, start its browser with `headless=False`.

### The seven files
They are on the Mac now, in `site/`, equal to those online, and not in Git. What follows is for somebody who starts without them.

`site/` is complete except for seven files that my tool could not read (over 4 MB each): `assets/rider_0.png`, `rider_1.png`, `rider_2.png` (the rider: **without them no course starts**), `assets/world_1.png`, `world_2.png` (coast), `assets-canyon/world_2.png`, `assets-forest/world_1.png`. They are pictures whose pixels are packed bytes, so they must be saved as they are, not re-encoded. They are in the artifact and stay there when something else is published in patch mode.

Ways to get them, none of them tried by me: the built-in Artifact tool, if this session has one, reading those paths into `site/`; or the owner opens the artifact in Chrome, starts a course of the kind needed, and saves the files from the developer tools (Network, filter `rider_`). Check them with `node k2/changed.mjs`: a file that is right is not in its list. Or do without: once the 17 files of section 5 are published, the real rider can be seen online, where the seven are in place. The artifact is private, and it keeps its older versions.

The test scripts do without: they put a jointed mannequin in the rider's place. **That is why nobody has yet seen the real rider do the new push.** On the Mac, look at that first.

## 3. The folders

| | |
|---|---|
| `site/` | the game with players 1 to 4 and the push: the next thing to go online |
| `live/` | the 16 files as they are online, where `site/` differs, and `files.json`, size and checksum of all 288 files online |
| `fork/site/` | `site/` plus the fork of the road. Scripts only, `setup.mjs` fills in the pictures. **Once section 5 is online, copy its `*.js` over `site/` and go on with one folder.** Whatever was corrected in `site/` until then has to go into `fork/site/` first, or it is lost |
| `k2/` | all test scripts and the builder of the Küblis world. They work on `site/`; most take another folder with `SITE=`, `ROOT=` or `root=` |
| `k/real/` | survey data of the Küblis road and the scripts that made it |
| `streets/`, `schiers/` | what the two helpers left, each with a `HANDOFF.md` of its own. Detailed; they say what is measured and what is guessed. Read them before touching that part |
| `leaf/` | how the leaf pictures were made, not needed |

## 4. How the game is put together

Every file starts with a comment that says what it is for. The main ones: `world.js` (the road as a `Path`), `run-<name>.js` (everything that belongs to one course), `game.js` (riding, traffic, camera, Nico, autopilot; knows nothing of graphics), `race.js` (2 to 4 people on one road), `play.js` (one player on screen, against Nico), `duo.js` (2 to 4 players on screen), `main.js` (all drawing), `shaders.js`, `motion.js` and `skeleton.js` (the rider's body), `push.js`, `lane.js` (the shortcut), `see.js` (leaving out what is not in the picture), `start.js`, `plan.js`, `mountains.js` and `wardrobe.js` (start screen, section 14), `sound.js`.

- **Places on the road:** `s` metres along it, `u` metres to the right of its middle. World: x, y, z in metres, z up; headings in radians, clockwise from +y. `path.at(s)` gives place, heading `h`, bend `k` (+ to the right), grade `g` (+ downhill).
- **Which course is on:** `use(run)` in `world.js` sets the live bindings `RUN, FINISH, TOP, profile…`; `begin(run)` in `game.js` sets `START, CARS, MEET…`. Whoever imports them always sees the course in use.
- Half the width of the asphalt is `RUN.HALF(s)`; more than 0.2 m beyond it he falls.
- **Rider's body:** 64 bones, `assets/rider.json`. A bone is `[w,x,y,z,t0,t1,t2]`, from the resting pose (which faces −y, left is +x) into the rider's frame (x right, y ahead, z up). `Skeleton` mixes stored clips bone by bone; `Figure.pose()` adds lean, then the push, then springs and IK. Goofy is the mirrored matrix.
- **Küblis' look** is `run-kueblis-look.js`: replacements in the text of the shared shaders. Change a line in `shaders.js` and a replacement may no longer find its place; `wgsl.py` shows that.
- **World files:** `world_0..3.png` hold packed numbers, three bytes to a pixel, undone by `pixels()` in `main.js` and `unpack.js`. `node k2/build.mjs` writes them (8 to 9 minutes on the old machine, `quick` for a rough one) together with `run-kueblis-ground.js`. Afterwards `TOTAL` in `main.js` must follow: `node k2/changed.mjs` gives the number.
- Style: compact code, comments in plain full sentences, no libraries.

## 5. 1 to 4 players and the push (`site/`)

Went online with version `1798354968-f4b3`, 17 files: duo, fitting, fx, game, index.html, light, looks, main, map, motion, play, push (new), race, shaders, sound, start, wardrobe. No pictures or worlds.

What still has to be sent is the start screen: section 14, and `node k2/changed.mjs` for the list.

**Players.** Chosen on the start screen, or `players=N`. `main.js`: `PEOPLE`, `MANY` (more than two), `SLOTS` (2 or 4); with more than two, `crowd()` widens the arrays in the shaders. `race.js` runs 2 to 4 riders and the contact between every two of them, `duo.js` draws halves or quarters, with a board of standings in the free quarter for three, gamepads first, then shares of the keyboard. The race ends when all are down, or two minutes after the first.

**Push.** `push.js`: `Push` is the clock of one push, `stepAt()` the path of the foot, `pushing()` lays the whole pose over the riding pose bone by bone. The foot lands flat ahead of him, stays where it is on the road while he rolls past it, pushes off with the toes and swings forward; the hips drop and lean into it, the arms swing against it. Numbers at the top of the file (`SWEEP` .77 m on the road, `IN` .54 s, `OUT` .62 s, key table `BODY`). In `game.js`: `KICK=2.4` m/s² at a walk, less the faster he is; `PUSHES=[8.2,9.6]` m/s: below the first he starts pushing while the tuck key is held, up to the second he goes on. The camera gets a small shove with it, `sound.js` `kick()` plays shoe and scrape.

**Help at the start.** Küblis bends a second after the start. Online, the second of two players falls after 1.1 s if he does not steer at once. `race.js` `helped()` now steers everybody as far as `RUN.GUIDED` (40 m on Küblis), as somebody alone is, but only as long as he does not steer himself. Added last, after the pictures below. Since then it was simulated with 2 to 4 riders and ran once on the real page with two players.

**Checked**
- The same scene with one and with two players, drawn by the version online and by this one: equal to the last pixel (`ab.py`).
- `race4.mjs` with 2, 3 and 4 riders on Küblis and canyon: everybody gets down, nothing broken. `sim.mjs`: no falls on the empty road on all four courses. With traffic the autopilot falls once on Küblis, at s 5506, exactly as in the version online.
- Push: over 43,200 pictures with keys pressed at random no jump that was not there before; the foot moves at most 0.7 cm while it stands on the road. Pictures from the real renderer with the mannequin look like a real, strong push, regular and goofy.
- Four players on screen, two of them on gamepads: display and the board at the end are right.
- Three players on screen, one on a gamepad: map, order and gaps in the free quarter and the board at the end are right.

**Checked on the Mac (27 December, Apple M1 Pro, real rider, headless Chromium on Metal)**
- The push with the real rider looks right, regular and goofy. Coast, forest, canyon and Küblis look as they do online, apart from the repair below. Start 5 to 17 s.
- **Box round the rider, repaired.** In about one picture in five a smeared rectangle stood round him, with coloured dots at the belt; the version before this one has it too. Cause and rule: section 13. None in the 28 pictures taken since.
- Pictures a second: one and two players 30 (what the game aims for there), three 29, four 22 on Küblis and 19 to 23 on the coast. With three and four, riders farther off are drawn coarser (`main.js`, `wider`).
- The numbers over the heads hang at the head bone (`v.head`) and are right.
- Simulations after the repairs: Küblis 507.4 s, coast 44.9, forest 62.3, canyon 63.6, no falls; with traffic the one known fall at s 5506; 2 to 4 riders all get down.

**Not checked:** ridden by hand, HDR, real gamepads, phones.

**Known, left as it is:** a rider close behind covers one's own; a car can stand beside the camera after the finish; key N does nothing with `?run=` in the address; flowers close to the camera are flat squares; a wedge at Küblis s 9483; white patches in the forest; a sock shows through a cuff.

## 6. Side streets and the shortcut

Read `streets/HANDOFF.md`: table of the 106 junctions, causes with line numbers, a plan in nine steps, `k2/j/contacts.json` with their shapes. In short:

- The rider falls 0.2 m beyond the edge everywhere, no code knows of pavement beside the road. Side streets are drawn only where the land register is grey, so 46 of the 106 are missing, and where they are drawn a strip of earth and grass lies between them and the road.
- **Shortcut (Rathausgasse in Luzein), bottom:** the lane arrives 0.5 m too high at s 7717 and is down on the road only at s 7754. `cut.mjs` takes its heights from the terrain although it already runs on the road. Quick to repair, and independent of the big plan: **do this first.**
- The room to ride must be exactly what is drawn as pavement. Anything else gives invisible edges.

## 7. The fork: choosing between Küblis and Schiers (`fork/site/`)

**How it is meant to work.** Both roads are the same as far as s = 2204, so both worlds are the same there. While the riders come down to it, the second world is fetched and built in small pieces, 3 ms a picture. Whoever gets to the fork first chooses by simply riding one way; from that moment that road is the road for everybody, the world is swapped between two pictures, and five cones close the other way. If the second world is not ready in time, or missing, the road does not fork.

**Written**
- `fork.js`: `Fork` with `load()`, `step(all, over)`, `take()`, `shut()`. Data is `RUN.FORK={AT,TO,NAME,SAY,PAST,SHUT}` in `run-kueblis.js` and `run-schiers.js`, explained at the top of `fork.js`.
- `main.js`: everything that belongs to one place is made by the generator `scene()`; `prepare(run)` builds a second one in pieces, `go(name)` changes over. `see.js`, `land.js`, `world.js` were taken apart for that.
- `game.js` `Ride.over()`, `Traffic.over()`, `paces()`; `race.js` `change()`; `rocks.js` the cones; `map.js` `lay()` draws the arm that branches off; `play.js` and `duo.js` the messages, and a best time for each road.
- `run-schiers*.js` and the hidden entry in `roads.js` from the other helper.

**Checked**
- `fork.mjs` (no graphics), with the real line of the Schiers road: straight on works with 1 to 3 riders; turning right changes the road and he rides on (followed for 300 m), but only after falling in the mouth (first fault below).
- Küblis alone rides exactly as in `site/` (`sim.mjs`, same numbers to the last digit).
- `swap.py` (real renderer, two riders, a copy of the Küblis world standing in as the second one): built in pieces while the first was on, then changed over in 1.5 ms; the picture after it differs no more from the one before than any two pictures in a row do. One piece of the building took 0.45 s in one go on the old machine: that would be a hitch while riding, so find it (`BIT` in `main.js` sets the time a picture may give).
- In that test a real mistake came up and was repaired: inside `main.js` `use` means which side of the split picture is drawn; the one of `world.js` is called `onRoad` there.
- `play.js`, `duo.js` and `map.js` of this folder have **never run in a browser**.

**Two faults the simulation shows, both to be repaired**
1. **He falls when he turns into the Schiers road**, at s 2230, just off the right edge of the Küblis road. Between the two roads is a wedge that counts as grass there. The curve has a radius of 9 m, so everybody runs wide into it. The mouth must be asphalt and must count as room, which is junction 11 in the streets plan.
2. **The wrong one chooses.** Whoever passes s 2262 first on the straight decides, so somebody right behind overtakes the first rider, who has to brake for the needle curve. The first rider should be fixed as the one who chooses when he passes the fork (`AT`), and be let go only if he falls or stands still. Then somebody else may already be beyond the fork on the wrong road: `Ride.over()` would throw him far off the new one. He has to be set back to the fork, as after a fall but without counting one.

**The start screen is newer in `site/` than here:** two pages, and `mountains.js` instead of `lines.js`. When this folder is copied over `site/`, `index.html` and `start.js` stay as they are in `site/`, `lines.js` stays away, and in `duo.js` and `roads.js` the changes of both are brought together. Schiers then shows there by itself once its entry in `roads.js` is no longer `hidden`; until then `?roads=all` shows it, to look at only.

**Still to write:** the world of Schiers (section 8); `TOTAL.schiers`; no second world on phones, because of the memory; what happens at a restart after Schiers was ridden (meant: the world stays until the fork and is swapped again there); Nico choosing (`fork.toss`, written, not run on screen); the third place to load pictures from (`schiers/HANDOFF.md`, section 8).

## 8. The world of Schiers

Read `schiers/HANDOFF.md`. The road exists and is official: Nuoiserstrasse, Plattiserstrasse, Buchnerstrasse, Lundnerstrasse. 10.4 km and 974 m of fall against 9.4 km and 845 m; 21 needle curves against 10. The fork is not at the needle curve at 1477 m, where only a dead end goes on, but 200 m farther down at Börtji. Line, heights and widths are finished and checked; all survey pictures are in `schiers/real/`. **Land, houses, woods, signs and everything else to be seen are not begun.** This is the largest piece of work left. Its nine steps are at the end of that file.

`schiers/site/run-schiers.js` still has the plain number `FORK` where the game needs the object of section 7. The one in `fork/site/` is right.

## 9. Order of work

1. Done: the seven files, the push with the real rider, 3 and 4 players, published.
2. Copy `fork/site/*.js` over `site/`. One folder from here on.
3. Bottom and top of the shortcut (`cut.mjs`), build, look, publish.
4. The side streets after the plan, first a few along Pany (45 to 59) to see whether it holds, then all. Junction 11, the mouth at Börtji, with the line from `run-schiers-course.js`. Build, simulate, publish.
5. The two faults of the fork.
6. The world of Schiers. Then swap, choosing with 1 to 4 riders and with Nico, memory, loading time, publish (its pictures in several calls).

## 10. Publishing

- Artifact `1bd2a8f7-bb27-48cd-8672-52b16479992b`, https://claude.ai/artifact/4SGfBgguynu89bNhYTLy94, only the owner can see it. Contract 0.2.111 (leave as it is).
- Ask it for its live version first and send that as the base; if it is no longer the one in section 1, somebody has changed it: compare before overwriting.
- **Patch mode, only the changed files, never "replace":** that would delete the seven files that are not here. At most 256 files, 32 MiB a file, 64 MiB a call.
- Afterwards list its files, compare the checksums, and write the new list into `live/files.json` (path: [size, sha256]), so that `changed.mjs` stays right.
- No scratch files in `site/`: the tests write `_*.html` there while they run.

## 11. What the owner has asked for so far

In his order, so that nothing is undone by accident. All online except the points of section 1.

Gamepads · shoes of the rider as the Air Jordan 1 "Pollen" · the Küblis road, true to the map (first try was wrong: narrow at the start, houses in their real places) · denser grass without a visible pattern, better mountains, farther ones with snow · getting up again after a fall · two players in split screen · no flickering signs and rails; the shortcut in Luzein; the historic houses; foot push at low speed · metric units everywhere · hitting the other rider, sound of breaking bones · woods where they really are, below Pany · oncoming cars, some of them fast Subaru-like ones that cut bends (an own design) · Pany not to be seen through the ground from below · better horn and bone sounds · finish just after the tunnel, start higher up at Tratza, gravel under concrete slabs; trees fade in; choice of clothes; front foot in the middle while pushing · regular or goofy; looking around with the right stick; cars stay on the road between two riders · realistic riders · slipstream behind another rider · overview map with the new start, and both roads the same size in it · then the four open points.

He wants short answers.

## 12. Tools

All in `k2/`, run from there. Without graphics: `node`. With pictures: `python3`, about a minute each on the old machine.

| | |
|---|---|
| `changed.mjs` | what differs from online, and `TOTAL` |
| `sim.mjs <course>`, `pace.mjs <course>` | autopilot and Nico from top to bottom: times and falls |
| `race4.mjs <course>`, `race.mjs`, `cars2.mjs`, `jab.mjs`, `draft.mjs`, `up.mjs` | several riders; cars; hitting; slipstream; getting up |
| `fork.mjs <riders> right\|left [gap in m]` | the fork. `LOG=1` prints the leader's way |
| `lane.mjs` | the shortcut at four speeds |
| `gait.mjs`, `pushgame.mjs`, `pushjump.mjs` | the push in numbers; in a ride; looking for jumps |
| `clips.mjs`, then `pushpic.py cam=side\|game\|rear v=5 n=12 step=.08 goofy=1 out=/tmp/x` | the push in the real renderer |
| `play4.py n=3 pads=1 end=1 size=960x540` | the real page with 3 or 4 players |
| `quad.py`, `tags.py` | several riders in one picture; the numbers over their heads |
| `ab.py root=<folder> mode=one\|two out=x.png` | the same picture from two versions, to compare |
| `swap.py root=<folder> at=2150 other=copy\|schiers` | the change of worlds: time, and whether anything is seen |
| `shot.py run=kueblis s=2000,2600 out=/tmp/x` | pictures along a course; free camera `s=s:u:up:yaw:pitch:fov` |
| `wgsl.py`, `wgsl4.py` | do the shaders of all courses compile, for 1 to 2 and for 3 to 4 players |
| `snd.py` | do all sounds play |
| `build.mjs`, `cut.mjs`, `course.py` | the Küblis world, its shortcut, its line |
| `startpic.py at=<place and camera> size=2560x1440` | a picture with the real rider from a free camera: the start picture of a mountain |
| `model.mjs`, then `model.py`; `modelsee.py <folder>` | the mountains of the start screen: `site/mountains.js` and `site/assets/model_*`; reads them back and draws them from above |
| `same.mjs`, `facts.mjs`, `tune.mjs` | the two roads compared (on `fork/site`) |

Scripts that are not in this list are older and may no longer run.

## 13. Traps

- **Browser tests on the old machine had no graphics card**, so speed was never measured, and small shimmer or timing faults may have gone unseen.
- `race.js`: the getter `over` (is the race over) and the method `change()` are two things; `Ride.over()` is a third.
- Traffic in a test must stay a `Traffic` object with its `view`; for an empty road give it an empty list and a `step` that does nothing.
- WGSL wants brackets where `&&` and `||` are mixed.
- **One `discard` in a shader that writes colour, motion and depth, never several in a row.** On Apple cards a dot dropped by a second or third one keeps its depth but not its colour and motion, and one dot with a wild motion smears a whole box. `shaders.js`, `gone_`.
- An autopilot that switches the slide on and off quickly cannot slide to the other side at once: the body needs about a second to come round.
- `air.png` in `k/real/` has its top edge at N 1202755, like `cad.png`.
- More of them in the two other handoffs, in the section "Traps".

## 14. The start screen: mountains and roads

Made after the one of Thin Air, as the owner asked. Page one shows the mountains (Prättigau, real; Above the sea, imagined), page two the lit one as a model that can be turned, with its roads as ropes and the chosen road from the side.

| | |
|---|---|
| `site/start.js` | page one, players, keys, gamepad, and what `main.js` calls while it loads |
| `site/plan.js` | page two: the model (WebGL2), the list, the profile, the road that fills while the game loads |
| `site/mountains.js` | the data of both. **Written by a script, do not change it by hand** |
| `site/roads.js` | which roads can be ridden. A road that is only in `mountains.js`, or `hidden` here, is not shown; `?roads=all` shows it, to look at only. `goal()` there is the time Nico rides now, as the game keeps it |
| `site/assets/model_<mountain>_heights.png`, `…_photo.webp` | relief and photograph, 4.2 MB for both mountains. They do not count in `TOTAL` |
| `k2/model.mjs`, `modelsea.mjs`, `model.py` | what makes the data; the comments at their top name the sources |

**A further road** (a third way down to Rüti, for example): once its `run-<name>.js` and its entry in `roads.js` are there, add one entry to `roads` of its mountain in `MOUNTAINS` in `k2/model.mjs`: name, level, folder of the run file. Then build. If it leaves the block, widen `box` there. The page needs no change: list, numbers, view and profile follow the data. When the world of Schiers is in `site/`, change its `from` to `site/` and build once more.

**Building:** `node k2/model.mjs`, then `.venv/bin/python k2/model.py` (needs the network the first time, for the maps; keeps them in `k2/model/`). `.venv/bin/python k2/modelsee.py <folder>` reads the files back and draws them from above. The facts of a road are measured on the course from START to FINISH; only `level` is a judgement.

**What the facts mean** (all measured by `k2/model.mjs`, the same way on every road): a straight is a stretch that nowhere leaves the line between its ends by more than 1 m; steepness counts over 50 m, in the word on the profile and under the pointer alike. Nico's time is the one he really rides next: the one kept in the browser once he has been beaten, else that of his first ride. On a road that cannot be ridden yet it is left out, for there it is only a guess (679 s on Schiers).

**Start picture of the Prättigau:** Taken with the real rider by `k2/startpic.py run=kueblis at=8019:-5.8:2.5:.85:52:.01:-.21 size=2560x1440 q=.97 web=site/assets/start_kueblis.webp` (WebP quality 86, 313 kB): he carves towards the camera below Luzein, at s 8019, with the bend behind him, the church and the snowy range in the evening sun, and calm asphalt at the lower right for the mountain list. He stands a little left of the middle, so he stays whole on an upright phone. The same picture, blurred, lies behind page two. The camera is 6 m away, where the game already takes a coarser body without laces: the script keeps the finest one, for the picture only (`bodies` in `main.js`; if that line changes it stops and says so). The dark notch at the neck, between skin and collar, is in the rider himself: it is there at every moment tried, with the coarser body and with the shirt held still (`cloth=0`).

**Looking at it:** `k2/st.py q=roads=all` photographs both pages with every road, on a desktop and a phone.

- The Prättigau must keep the line "Maps: © swisstopo".
- An address with `#pick=<name>` opens page two at once (the way back from a ride), `?run=<name>` the same page, loading. A name that cannot be ridden opens page two to look at it, an unknown one page one.
- While the picture of a mountain is still on its way, or missing, page one is dark behind the writing: no mountain stands under the name of another.
- `--free` at `#s_road` in `index.html` is the width that the list of mountains leaves for the sentence and the hint for more players. It counts with names as long as "Above the sea"; a longer one needs more than the 38vh there.
- With one road on a mountain the button says "See the road" and the hint for choosing one is left out. Both change by themselves with the second road.
- The credit stands in one line at the foot of both pages (`#by` in `index.html`). It keeps the 68 px at the right edge that the page has always kept free there.
- Whoever tilts the model sees another outline: `view()` keeps it in the middle and steps back if it no longer fits between the top and the profile.
- The start pictures are cropped from the top in wide windows and from the sides in upright ones, about 42 % from the left: whatever must be seen belongs near there.
- The model gives its graphics memory back as soon as somebody presses Ride; what is seen while loading is a still picture. If the photograph is not there yet it stays a live model until then, and the road fills on it all the same (`trace()` in `plan.js`).
- The models are fetched before the files for the ride (`start.seen`), or 100 MB would stand in their way.

**What still has to be sent** (`node k2/changed.mjs`): 12 files, 4.7 MB. New: `mountains.js`, `plan.js` and the four `assets/model_*`. Changed: `assets/start_kueblis.webp`, `duo.js`, `index.html`, `main.js`, `roads.js`, `start.js`. `TOTAL` stays as it is. Online but no longer used by this version: `lines.js`, `assets/start_canyon.webp`, `assets/start_forest.webp` (the older start screens in `fork/site/` and `schiers/site/` still ask for the two pictures, and `setup.mjs` no longer finds them in `site/`: those two roads have no picture there).

**Checked on the Mac** (27 December, Apple M1 Pro, real rider, headless Chromium on Metal): page one with both mountains, page two with Küblis, Schiers (`?roads=all`) and Coast at 1440x810, 1512x982, 960x1080, 960x540, 2560x1440 and 390x844 (touch, simulated), tilted, with the pointer on the profile, loading, and the first seconds of the ride on Küblis and Coast. Overlapping writing was searched for on both pages in 289 window sizes from 640x480 to 1920x1200, with one and with four players, nearly square ones among them, and in 14 upright phone sizes: none but one number that touches a ring on the model at 1180x820, and the credit, which runs over the Ride button at 320x454. The list of roads fits without scrolling from 320x568 and from 960x520 on, also with four players and a kept best time. A slow line and a missing or late picture were simulated: page one goes dark, the road fills on the bare relief, the ride starts. (`?off=1` draws the ride beside the canvas, for reading it back: on a photograph of the page it is black.) **Not checked:** a real phone or tablet, a real gamepad, Safari, Firefox.
