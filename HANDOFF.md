# Low Sun: handoff

Written on 26 December 2026 by the cloud session that built this, for a Claude on the owner's Mac that has seen none of it. "Owner" is the person who asked for everything here.

**Low Sun** is a downhill longboard game in the browser: WebGPU, plain JavaScript modules, no build step, no libraries. It is a claude.ai artifact, "Low Sun (Copy)", and belongs to the owner. The course the work is about is **Küblis**: the real road from Tratza (1650 m) by Castanna, Pany and Luzein to Küblis in the Prättigau, metre for metre from Swiss survey data.

## 1. Where it stands

| What the owner asked for | State | Where |
|---|---|---|
| 1 to 4 players | **online since 27 December.** Section 5 says what was seen and what was not | `site/` |
| A foot push like a real skater's, blended on the skeleton, "make sure he really puts power in" | **online since 27 December**, seen with the real rider | `site/` |
| Side streets really there and rideable, more room in those bends; the shortcut joined at the bottom | **built, not online.** All junctions but 11, the fork at Börtji; the shortcut joined at both ends | `streets/HANDOFF.md`, section 0 |
| A second way from the needle curve down through Buchen and Lunden to Schiers; the first rider chooses, the others follow | **course line finished, choosing works, the world (land, houses, trees) not begun** | `schiers/HANDOFF.md`, `fork/site/`, section 7 |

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

Went online with version `1798354968-f4b3`, 17 files: duo, fitting, fx, game, index.html, light, looks, main, map, motion, play, push (new), race, shaders, sound, start, wardrobe. No pictures or worlds. The start screen (section 14) came later and is not online: roads, start, plan (new), mountains (new) and the four pictures `assets/model_*` (new). `lines.js` is still online, but nothing asks for it any more.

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

**Built, not online.** `streets/HANDOFF.md`, section 0, says how it hangs together and how to change a junction. In short:

- One grid of what is paved beside the road (`k2/sides.bin`) gives the drawn asphalt, the ground under it, the heights and the room to ride (`site/run-kueblis-sides.js`, read by `site/sides.js`). So there is no edge that cannot be seen. He falls where the paving ends, not at the edge of the road.
- All junctions but 11 are in it. The fork at Börtji needs the second road; `streets/HANDOFF.md`, section 5, says what is missing.
- The shortcut in Luzein is joined at both ends.
- Room is what is really paved: at junction 9 (s 2006-2050) the grass island with its tree stays between the two arms of the lane. Many other side streets are still 1 to 3 m wider than on the map; section 0 there says how to change that.
- Nico, the cars and the other three courses ride as before.
- Not tried yet: riding there by hand, three or four players on screen there, a phone.

## 7. The fork: choosing between Küblis and Schiers (`fork/site/`)

**How it works.** Both roads are the same as far as s = 2204 (`AT`), so both worlds are the same there. While the riders come down to it, the second world is fetched and built in small pieces, 3 ms a picture. The first one past the fork chooses, by simply riding one way, and he stays the one who chooses, whoever overtakes him. He is let go only if he falls, or hardly moves for two seconds while somebody else is there. From the choice on that road is the road for everybody: the world is swapped between two pictures, the camera swings round to where the new road goes, five cones close the other way. Whoever is then beyond the fork on the wrong road, or comes too fast to get round into the needle curve, is set back to the fork, as after a fall but without one being counted, and is told so.

The road does not fork if the second world is not ready in time or is missing, **which is always the case until `fork/site/assets-schiers/` exists.** On phones it is not even fetched (`phone()` in `fork.js`: a finger as pointer and a screen under 600 points, or less than 4 GB of memory). Tablets do fetch it.

**After a restart** the road ridden last stays, with its world. At the fork both ways are open again, without cones, and the world is swapped there if the other way is taken. Both worlds stay in memory (138 MB each, unpacked). The start screen opens on Küblis after Schiers was ridden (`from` in `roads.js`).

**Where it is**
- `fork.js`: `Fork` with `load()`, `step(all, over)`, `chooser()`, `goes()`, `take()`, `shut()`. Data is `RUN.FORK={AT,TO,NAME,SAY,PAST,SHUT,SLOW}` in `run-kueblis.js` and `run-schiers.js`, explained at the top of `fork.js`.
- **`mouth.js`: the mouth of the Schiers road, junction 11. The only place that says how far the asphalt reaches there and how high it lies.** `MOUTH.poly` has its corners in the form of `streets/k2/j/contacts.json` ([u,s] along the Küblis road), `Mouth.high(x,y)` the heights, `Mouth.out(x,y)` how far outside a place is. The riding takes its room from there. Whoever builds either world draws the asphalt after the same corners and heights. **Until that is done the wedge between the two roads can be ridden on but is still drawn as grass**, and he rolls 4 to 60 cm above it.
- `main.js`: `scene()` makes everything that belongs to one place, `prepare(run)` a second one in pieces, `go(name)` changes over. `breath()` is for whatever works outside of `scene()`: fetching and unpacking.
- `game.js` `Ride.over()`, `setBack()`, `Traffic.over()`, `paces()`; `race.js` `change()`; `rocks.js` the cones; `map.js` `lay()` draws the arm that branches off; `play.js` and `duo.js` the messages, and a best time for each road.

**Seen in the browser**, on the graphics card of the owner's Mac, with a copy of the Küblis world standing in for Schiers, but the real line of the Schiers road (`forkplay.py`)
- 1 to 4 players, the first one going right or left; Nico choosing either way; a second one who rides out before the first has chosen; a restart after Schiers, then Küblis, and the other way round; the page as on a phone. Messages, places, map, overview, cones and setting back are right, no errors from the graphics card. With the real rider; `man=1` puts the mannequin in his place.
- The change of worlds takes 0.6 ms, and the picture after it differs no more from the one before than any two pictures in a row do (`swap.py`).
- The pieces of the second world (`pieces.py`): longest 6 to 7 ms, before 330 ms. It was the unpacking, which stood outside of what `BIT` limits. In a ride from the top (`forkplay.py ride=1`) the second world is ready after 8 s, and the pictures come as regularly meanwhile as on the same stretch with nothing to make: with 1 player every 25 ms, the longest 32 (otherwise 27); with 2 every 33 ms, the longest 51 right at the start and 36 after that (36); with 4 every 50 ms, the longest 65 (68). Four are that slow in `site/` too, although the page goes down to half size for them.
- All four courses look as in `site/`: the same picture from both folders differs no more than from one folder drawn twice.

**Only simulated** (`fork.mjs all`): 372 rides with 1 to 4 riders, left and right, ten gaps, three different starts, from either road; the same again with the others overtaking at the fork (`TIGHT=1`); and five rides in a row with the same race (`fork.mjs again`). The right one always chooses, nobody falls in the mouth. Küblis alone rides exactly as in `site/` (`sim.mjs`, 507.4278455682364 s on the empty road).

**Good to know**
- One gets round into the needle curve at up to about 65 km/h at s 2196 and 45 km/h at s 2214. Whoever comes faster goes straight on, and so chooses Küblis.
- The strip of the Schiers road should follow `Mouth.high` where the two roads lie side by side; there they differ by up to 13 cm.
- On the left the line of the Schiers road swings out up to 1.9 m beyond the edge of the Küblis road (s 2210 to 2221). That is no room for somebody on the Küblis road.

**Joining with the side streets** (branch `streets`). It works with a grid of what is paved (`sides.js`) and leaves out junction 11; the mouth here is an outline.
- `MOUTH.poly` goes into `contacts_make.py` as the outline of 11, and `Mouth.high` gives its heights in `k2/sides.mjs`. Then what is drawn and what is ridden have one shape there too.
- `game.js` was changed in the same eight places by both. What has to hold afterwards: the room is the larger one of `Mouth.room` and the grid; in the mouth height and tilt come from `Mouth.high`, elsewhere from `lift`; nobody is led back (`guide`) while he is in the mouth; `paces()` stays in pieces and sets `tied`.
- `land.js`, `main.js`, `motion.js` and `run-kueblis.js` collide in one place each; the first two because here the world is built in pieces (`yield`).
- With the start screen of branch `select`: the overview for three players has to be made anew when the road changes, as `board_()` in `duo.js` does here.

**The start screen is newer in `site/` than here:** two pages, and `mountains.js` instead of `lines.js`. When this folder is copied over `site/`, `index.html` and `start.js` stay as they are in `site/`, `lines.js` stays away, and in `duo.js` and `roads.js` the changes of both are brought together. Schiers then shows there by itself once its entry in `roads.js` is no longer `hidden`; until then `?all=1` shows it, to look at only.

**Still to write:** the world of Schiers (section 8), with the mouth drawn in both worlds; `TOTAL.schiers`; the third place to load pictures from (`schiers/HANDOFF.md`, section 8). With the real second world look once more at the fork, at the time it takes to fetch, and at the memory.

## 8. The world of Schiers

Read `schiers/HANDOFF.md`. The road exists and is official: Nuoiserstrasse, Plattiserstrasse, Buchnerstrasse, Lundnerstrasse. 10.4 km and 974 m of fall against 9.4 km and 845 m; 21 needle curves against 10. The fork is not at the needle curve at 1477 m, where only a dead end goes on, but 200 m farther down at Börtji. Line, heights and widths are finished and checked; all survey pictures are in `schiers/real/`. **Land, houses, woods, signs and everything else to be seen are not begun.** This is the largest piece of work left. Its nine steps are at the end of that file.

`schiers/site/run-schiers.js` still has the plain number `FORK` where the game needs the object of section 7. The one in `fork/site/` is right.

## 9. Order of work

1. Done: the seven files, the push with the real rider, 3 and 4 players, published.
2. Copy `fork/site/*.js` over `site/`. One folder from here on.
3. The shortcut and the side streets are built (section 6): ride them by hand, publish.
4. Junction 11, the mouth at Börtji, with the line from `run-schiers-course.js`. Build, simulate, publish.
5. The two faults of the fork: repaired, see section 7.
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
| `sim.mjs <course>`, `pace.mjs <course>` | autopilot and Nico from top to bottom: times and falls. `SITE=` gives `sim.mjs` another folder |
| `race4.mjs <course>`, `race.mjs`, `cars2.mjs`, `jab.mjs`, `draft.mjs`, `up.mjs` | several riders; cars; hitting; slipstream; getting up |
| `fork.mjs <riders> right\|left [gap in m]`, `fork.mjs all`, `fork.mjs again` | the fork: one case; all cases in one go (`TIGHT=1`: the others overtake at the fork); several rides one after another. `LOG=1` prints the leader's way, `ROOT=` takes another folder |
| `forkplay.py n=2 way=right gap=45 out=/tmp/x` | the fork on the real page, pictures and a film of the choice. Also `nico=`, `slow=1`, `again=1 then=left`, `phone=1`, `ride=1`, explained in its first lines |
| `pieces.py` | how long the pieces are in which the second world is made, and where in the source each ends |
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
| `site/roads.js` | which roads can be ridden. A road that is only in `mountains.js`, or `hidden` here, is not shown; `?all=1` shows it, to look at only |
| `site/assets/model_<mountain>_heights.png`, `…_photo.webp` | relief and photograph, 4.2 MB for both mountains. They do not count in `TOTAL` |
| `k2/model.mjs`, `modelsea.mjs`, `model.py` | what makes the data; the comments at their top name the sources |

**A further road** (a third way down to Rüti, for example): once its `run-<name>.js` and its entry in `roads.js` are there, add one entry to `roads` of its mountain in `MOUNTAINS` in `k2/model.mjs`: name, level, folder of the run file. Then build. If it leaves the block, widen `box` there. The page needs no change: list, numbers, view and profile follow the data. When the world of Schiers is in `site/`, change its `from` to `site/` and build once more.

**Building:** `node k2/model.mjs`, then `.venv/bin/python k2/model.py` (needs the network the first time, for the maps; keeps them in `k2/model/`). `.venv/bin/python k2/modelsee.py <folder>` reads the files back and draws them from above. The facts of a road are measured on the course from START to FINISH; only `level` is a judgement.

**Looking at it:** `k2/st.py q=all=1` photographs both pages with every road, on a desktop and a phone.

- The Prättigau must keep the line "Maps: © swisstopo".
- An address with `#pick=<name>` opens page two at once (the way back from a ride), `?run=<name>` the same page, loading.
- The model gives its graphics memory back as soon as somebody presses Ride; what is seen while loading is a still picture.
- The models are fetched before the files for the ride (`start.seen`), or 100 MB would stand in their way.
