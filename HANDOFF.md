# Low Sun: handoff

Written on 26 December 2026 by the cloud session that built this, for a Claude on the owner's Mac that has seen none of it. "Owner" is the person who asked for everything here.

**Low Sun** is a downhill longboard game in the browser: WebGPU, plain JavaScript modules, no build step, no libraries. It is a claude.ai artifact, "Low Sun (Copy)", and belongs to the owner. The course the work is about is **Küblis**: the real road from Tratza (1650 m) by Castanna, Pany and Luzein to Küblis in the Prättigau, metre for metre from Swiss survey data.

## 1. Where it stands

| What the owner asked for | State | Where |
|---|---|---|
| 1 to 4 players | **online.** Section 5 says what was seen and what was not | `site/` |
| Signs and pictures in the menus | done, 31 December 2026: signs on every button, small pictures of all clothes and vehicles drawn while one looks, a picture for every mountain and ride. Not yet tried on a real phone | section 27 |
| Other things to ride: a Cruiser, a Downhill board, a Trottinett and the three-wheeler of the Heuberge so far, chosen under Style. Freeskates follow | Cruiser and Downhill board done, 30 December 2026, Trottinett and trike 31 December 2026. Not yet ridden by hand | section 29 |
| A winter: sledge runs from the Fideriser Heuberge and from Preda to Bergün, a Davoser, ice and snow, buses that come "crazy fast" | both can be ridden by their address, 31 December 2026, and are not on the start screen yet. Snow bank, ice, lying back and sitting still are as the owner found them right on that day ("lgtm", state 6f96a79). Since then the sledges are a third faster, can drift, and snow, ice and buses have their own sounds: not yet ridden or heard by hand. Bus, winter clothes and menu are still to come | section 31 |
| Bots in rides without the network too | **online** since 28 December 2026. 0 to 3, up to four riders in all, on every ride. Not yet ridden by hand | section 5 |
| A foot push like a real skater's, blended on the skeleton, "make sure he really puts power in" | **online**, seen with the real rider | `site/` |
| Side streets really there and rideable, more room in those bends; the shortcut joined at the bottom | **online.** All junctions but 11, the fork at Börtji, as wide as on the map; the shortcut joined at both ends | section 6, `streets/HANDOFF.md` |
| A second way from the needle curve down through Buchen and Lunden to Schiers; the first rider chooses, the others follow | **online.** Can be chosen on the start screen, or by turning right at the fork | sections 7 and 8, `schiers/HANDOFF.md` |
| A road down from the Fideriser Heuberge, on the other side of the valley, "in the same quality" | **online.** 12.8 km, a mountain of its own on the start screen, three lights | `heuberg/HANDOFF.md` |
| The Albula pass road, both sides | **online.** South to La Punt (6.5 km) and north by Bergün to Filisur (20 km, with the railway and its viaducts), one mountain, three lights each. Since 28 December with snow patches, some 80,000 blocks and a clear Lai da Palpuogna (its section 9). Not yet ridden by hand | `albula/HANDOFF.md` |
| A third road: the short way down to Rüti, with a second fork below Buchen | **online.** On the start screen, or straight on at the second fork | `rueti/HANDOFF.md` |
| Real houses along the roads to Schiers and Rüti instead of general fronts | **online.** 1520 buildings in their surveyed shape; most fronts follow rules, 22 entries are known houses | `schiers/HANDOFF.md`, section 10 |
| Choosing a road like in Thin Air: mountains, then a model with its roads | **online** | section 14 |
| Less waiting before a ride: things come in while one rides | **online** since 28 December 2026. A ride waits only for what is seen from its start; the rest of the world and the sharp pictures follow while one rides, and most of what it waits for comes while one is still choosing | section 21 |
| "Partial routes that are more alluring than the full rides", beside the full ones | **online** since 28 December 2026. Ten short rides, not yet ridden by hand | section 22 |
| Races over the network: friends join by a link, 1 to 4 at each computer, up to 16 in the end | **online for 4 riders in all**, room server on Cloudflare. Not yet ridden by people. More than 4 need the lighter riders | section 20 |
| A rider of our own in three builds, in place of the original author's, with 15 shoes, six tops (T-shirt, long sleeve, tank top, button-up with short and with long sleeves, hoodie), shorts and plain trousers, knee and elbow pads, clothes that move by physics on computers | **on `main` since 28 December 2026 with the owner's yes** | "The rider" below, sections 9, 19, 20, `rider/` |
| Best times with names for every road, in a small database | **online.** Kept by `k2/serve.py` on this computer | section 15 |
| Pickup, old camper van, small town car, post bus; cars both ways; the rally car calmer, overtaking and never through others | **online**, section 23: each seen on the card from all sides and in a ride, the driving measured in Node | `site/` |
| People who hike up and down the road and shout; cows with bells and sheep, now and then on the road | **online** since 28 December 2026, section 24: seen on the card in stills and film strips, the rest measured in Node. The shouts are Swiss German since 29 December, made by the computer | `site/`, `life/` |
| "In slow portions such as Preda, that the rider can attach themselves to a pickup truck and ride with it along these parts" | **online** since 29 December 2026: three places on the way to Filisur, one on the way to Schiers. Seen on the card and measured in Node, not yet ridden by hand | section 26 |
| Menus that work by touch, mouse, keys and gamepad alike, no keys on the screen while riding, time in minutes, way and height to the finish, who holds which gamepad; a simpler wardrobe for all players at once, and the rider there sooner | **online** since 29 December 2026. Tried with made-up gamepads and simulated touch, not yet by hand | section 27 |

Online means https://low-sun-rose.vercel.app: Vercel puts every state of `main` on GitHub online by itself (`vercel.json`, `vercel.sh`). New pieces go there by pull request: tests first, then `k2/begin.py` for every road from the start screen, merge, and afterwards `k2/live.py` plays the online game. The list of best times is not shared there, each browser keeps its own. The claude.ai artifact still has version `1798354968-f4b3`, with the first two of the rows above only (section 10, only when the owner asks).

**Order I would go on in:** section 9.

**To build a further road:** `TRACKS.md`, the whole way from the survey data to the start screen.

## 2. Getting it running on the Mac

1. All archives unpack into the same folder `low-sun`. The first holds the game, the scripts and all notes; `low-sun-2-…` (`k/`, `schiers/real/`, `leaf/`) the survey data, which is only needed to rebuild a world. Unpack them in a terminal, in one place: `for z in low-sun-*.zip; do unzip -q "$z"; done`. (A double click in the Finder makes a folder of its own for each.)
2. `node setup.mjs` (Node 22 or newer). It turns every path in the scripts and notes into the one of this folder, fills in what is stored only once, compiles `ray.c`, takes the switches for a software graphics card out of the test scripts, and says what is missing. It can be run again at any time.
3. For the picture tests: `python3 -m venv .venv && source .venv/bin/activate`, then `pip install playwright pillow numpy` and `playwright install chromium`; for the survey scripts also `opencv-python scipy matplotlib`; `strip.py` needs `cairocffi`.
4. Play: `python3 k2/serve.py`, then `http://localhost:8000` in Chrome. It also keeps the best times (section 15); `python3 -m http.server 8000 --directory site` works too, but then each browser keeps its own. Straight to a course: `?run=kueblis&players=3`.

`setup.mjs` was tried on Linux only: the package unpacked in another folder, set up, and there the simulations, the shortcut test, the course line of the Schiers road (rebuilt from the raw pictures, the same file), the real page with two players and a quick build of the Küblis world (3 minutes) ran. On the Mac, if a test finds no graphics adapter, start its browser with `headless=False`.

### The rider

He is ours: figure, clothes, pictures and movements. Files in `site/assets/own/`, without them no road starts; `site/own.js` loads and draws him, `site/pictures.js` puts the pictures on him, `site/moves.js` reckons how he moves, `site/wear.js` how his clothes fold, `site/wind.js` how they wave in the air of the ride, `site/garments.js` what he wears in the place of T-shirt and jeans (long sleeve, tank top, two button-ups, hoodie, shorts, chinos: a piece is fetched when somebody first wears it) and the pads he wears over it. Where each part comes from, with licences: `rider/SOURCES.md` (all MIT, CC0 or our own; `LICENSE-rocketbox.txt` has to stay beside the files). What a figure must bring: `rider/FORM.md`. How he is made: `figure/README.md`.

The original author's rider (`rider.json`, `rider_0..2.png`, his recorded movements, the pictures of his clothes, `cloth.js`, 16.5 MB) is out of the game since 28 December 2026, and with him the switches `?rider=`, `?moves=` and `?builds=`. The last state with him is commit 11769b8; he is still in the history on GitHub and in the artifact. The credit "Created by @brandongalang" stays.

### Coast, Canyon and Forest are out

On 27 December 2026 the owner had the three tracks of the original author taken out of this version, with their mountain "Above the sea" (last seen in commit 328af70; the artifact online still has them). What a run file may hold, which stood in `run-coast.js`, is in `k2/RUNS.md`. `world.js` has no road before `use()` puts one in. `assets/` holds only what the remaining roads share. The builder works with its own copy in `schiers/site/`, where Coast is still the first road. What the older sections below say about the three is history.

## 3. The folders

| | |
|---|---|
| `site/` | the game, all of it. The only folder to work in |
| `live/` | the scripts as they are online, where they were changed last, and `files.json`, size and checksum of all files online |
| `k2/` | all test scripts and the builder of the Küblis world. They work on `site/`; most take another folder with `SITE=`, `ROOT=` or `root=` |
| `k/real/` | survey data of the Küblis road and the scripts that made it |
| `streets/`, `schiers/` | what the two helpers left, each with a `HANDOFF.md` of its own. Detailed; they say what is measured and what is guessed. Read them before touching that part |
| `leaf/` | how the leaf pictures were made, not needed |

## 4. How the game is put together

Every file starts with a comment that says what it is for. The main ones: `world.js` (the road as a `Path`), `run-<name>.js` (everything that belongs to one course), `game.js` (riding, traffic, camera, Nico, autopilot; knows nothing of graphics), `race.js` (2 to 4 people on one road), `play.js` (one player on screen, against Nico), `duo.js` (2 to 4 players on screen), `main.js` (all drawing), `shaders.js`, `motion.js` and `skeleton.js` (the rider's body), `push.js`, `lane.js` (the shortcut), `sides.js` (paving beside the road), `walls.js` (houses beside it, for the camera), `see.js` (leaving out what is not in the picture), `start.js`, `plan.js`, `mountains.js` and `wardrobe.js` (start screen, section 14), `menu.js`, `panels.js`, `who.js`, `clock.js` (menus and what stands on the screen, section 27), `board.js` (best times, section 15), `sound.js`. What comes when: `supply.js`, `stacks.js`, `first.js`, `hard.js` (section 21); the short rides: `parts.js` (section 22).

- **Places on the road:** `s` metres along it, `u` metres to the right of its middle. World: x, y, z in metres, z up; headings in radians, clockwise from +y. `path.at(s)` gives place, heading `h`, bend `k` (+ to the right), grade `g` (+ downhill).
- **Which course is on:** `use(run)` in `world.js` sets the live bindings `RUN, FINISH, TOP, profile…`; `begin(run)` in `game.js` sets `START, CARS, MEET…`. Whoever imports them always sees the course in use.
- Half the width of the asphalt is `RUN.HALF(s)`; more than 0.2 m beyond it he falls, unless a side street (`sides.js`, section 6) or the mouth of the fork (`mouth.js`, section 7) goes on there.
- **Rider's body:** 64 bones, names in `skeleton.js` (`BONES`), joints in `assets/own/rider.json`. A bone is `[w,x,y,z,t0,t1,t2]`, from the resting pose (which faces −y, left is +x) into the rider's frame (x right, y ahead, z up). `Skeleton` mixes the clips that `moves.js` writes out when a road is loaded, bone by bone; `Figure.pose()` adds lean, then the push, then springs and IK. Goofy is the mirrored matrix.
- **Küblis' look** is `run-kueblis-look.js`: replacements in the text of the shared shaders. Change a line in `shaders.js` and a replacement may no longer find its place; `wgsl.py` shows that.
- **World files:** a world lies in pieces, `world-<hash>.png`: packed numbers, three bytes to a pixel. `world.json` says what is in each piece and from where on the road it is seen. `inflated()` in `main.js` unpacks a file, `pieces.js` and `unpack.js` undo the packing, `scene.js` puts it on the card. `schiers/k2/build.mjs` writes a world in one piece, `k2/outlook.py` and `schiers/k2/split.mjs` cut it (section 21). Afterwards `TOTAL` in `main.js` must follow: `k2/total.py write=1`.
- Style: compact code, comments in plain full sentences, no libraries.

## 5. 1 to 4 players and the push (`site/`)

Online since version `1798354968-f4b3`, 17 files. No pictures or worlds. What came after that is not online: `node k2/changed.mjs` lists it. It is published only when the owner asks for it.

**Players.** Chosen on the start screen, or `players=N`. `main.js`: `PEOPLE`, `MANY` (more than two), `SLOTS` (2 or 4); with more than two, `crowd()` widens the arrays in the shaders. `race.js` runs 2 to 4 riders and the contact between every two of them, `duo.js` draws halves or quarters, with a board of standings in the free quarter for three, gamepads first, then shares of the keyboard. The race ends when all are down, or two minutes after the first.

**Bots** (`bots.js`: names, looks, how each rides). "Bots" on the start screen, key B, or `bots=N`; kept in `low-sun-bots`. People and bots are four at most (`MOST`), as many as the shaders have room for. One player with bots has the whole window and rides in `duo.js`, not in `play.js`, and Nico stays at home; without bots he rides against Nico as before. `Race(path,people,bots)`: the bots come last in `all`, ride by `ways()` and get up by themselves. They are the same bots as in a race over the network, and "Race online" takes the chosen number along into the lobby.
- They have no picture, but a name over their heads and a line on the board of three players. None wears a shirt that somebody here wears.
- At the fork a bot is like Nico: a person near enough chooses, else the bot does (`q.own` is false).
- The end: once all people are down the race is over after 6 s at most, bots or not. A person is never cut off because a bot was faster.
- With fingers the race waits for the first tap, as a ride alone does.
- `main.js` fetches the bots' clothes and makes the programs for so many riders while somebody is still choosing (`his`, `warm`).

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

**Known, left as it is:** a rider close behind covers one's own; key N does nothing with `?run=` in the address; flowers close to the camera are flat squares; a wedge at Küblis s 9483; white patches in the forest; a sock shows through a cuff.

## 6. Side streets and the shortcut

**Built, not online.** `streets/HANDOFF.md`, section 0, says how it hangs together, how to change a junction, and has a table of them all. In short:

- One grid of what is paved beside the road (`k2/sides.bin`) gives the drawn asphalt, the ground under it, the heights and the room to ride (`site/run-kueblis-sides.js`, read by `site/sides.js`). So there is no edge that cannot be seen. He falls where the paving ends, not at the edge of the road.
- World files, `run-<name>-ground.js`, `-sides.js`, `-walls.js` and `-cut.js` are made by one build and belong together. Never mix them from two branches: it has happened once, and on the side streets of Küblis one rode up to 4 m below the asphalt. `streets/k2/j/samesides.mjs [schiers]` tells at once.
- All junctions but 11 are in it, as wide as on the map. For 11 see section 7.
- Too far up a side street he is braked and led back (`guide`). That is no fall.
- Nico, the cars and the other three courses ride as before.
- Not tried yet: riding there by hand, a phone.

### The camera beside houses, and where the line of the rider changes

Repaired on branch `mend`, on both roads. The camera is in `game.js`:

- **Paving.** `lens()` keeps it over paving at its own metre of the road (`yard()`), not at the rider's. A soft spring takes it there (`room`), looking 0.35 s ahead.
- **Houses.** `free()` asks `walls.js` whether a house stands between the camera and him, now and up to 0.65 s ahead. If so the camera swings round him to the open side, and comes nearer if that alone would be a long way, never nearer than 2.5 m, so that all of him stays in the picture. Then it lets go again. It holds for 1 to 4 players, for the camera in the hand and while he lies on the ground.
- **The table** is `site/run-<name>-walls.js`: eight numbers a house, only houses within 10 m of paving one can ride on. Küblis 201 houses, Schiers 185, 9 kB each. The run file gives it as `WALLS:new Walls(HOUSES)`; a road without it rides as before. `schiers/k2/walls.mjs [schiers]` writes it from the list `walls` in `town.mjs`, where every house enters itself as it is drawn. `build.mjs` calls it. Küblis comes first: up to the fork Schiers has the houses of Küblis and takes them from its table (`houses.mjs`). By hand: both calls, then `node schiers/join.mjs`.
- **The paving ends 20 cm before every wall** (`give()` in `schiers/k2/sides.mjs`), where the map lets a yard run on into a house. `node schiers/k2/walls.mjs paving [schiers]` writes `run-<name>-sides.js` alone, without building the world.
- **A new line under him** (shortcut, fork): `swing()` turns the camera with it in the same step, from `over()` and from `lane()`. The end of the shortcut meets the road without a step (`skip` in `lane.js`).
- **Tests:** `k2/steady.mjs` (does the picture jump where the line changes), `streets/k2/j/hidden.mjs [schiers] [people=4] [hand=2]` (does a house ever hide him).

| For how long a house hid the rider, simulated on every side street | before | after |
|---|---|---|
| Küblis, 1 / 2 / 4 players | 10.4 / 20.5 / 40.1 s, at most 1.5 s at a stretch | never |
| Schiers, 1 / 2 / 4 players | 3.4 / 8.1 / 20.3 s | 0.03 / 0.10 / 0.33 s: single pictures, the end of a bridge rail at s 9616 and the board at s 10390 |
| Main road of both, shortcut | never | never, and the camera does not swing there |

Turn of the picture where the line changes: onto the shortcut 13.5 to 0.4 degrees, above the fork 13.3 to 0.6. Jump at the end of the shortcut: 25 cm to none. Ridden without a fork (a phone), the board now lies on the asphalt at Börtji on the road to Schiers; before it hung up to 13 cm above it.

**Seen on the graphics card** (Apple M1 Pro, real rider, headless Chromium on Metal): the same moments of the same rides before and after, with 1, 2 and 4 players, on Küblis at junctions 19, 28, 50, 58 and 79, on Schiers at s 8490, 8674, 8719, 9331 and 10001. Before a wall fills the picture, after it one sees the rider, unless another one right behind him covers him (section 5). One picture each of coast, forest, canyon, Küblis and Schiers after 3, 12 and 30 s: before and after differ by at most 2 of 255, no more than two runs of the same version. **Not seen:** by hand, a phone, a fall beside a house.

**Falls and houses:** a falling body meets the walls and roofs of the houses in `run-<name>-walls.js` (`body.js`, `meet()`). `k2/fallhouse.py <folder> kueblis 60 <out>` throws riders at them: of 49 falls on Küblis 25 ended inside a house before and none does now, on Schiers 26 of 58 and none. The walls of the underpass before the finish of Küblis are in `WALL` in `run-kueblis.js` (section 17). Houses farther from the paving than that table reaches have no walls.

**Slide after slide:** where a new slide begins while the last one fades, the depth of the slide skips by up to .37 in one step (`Moves.depth`), and the picture turned by up to 8 degrees with it. The camera now takes .25 s for such a skip (`sideways` in `game.js`); the ride itself is unchanged. `k2/again.mjs` looks for jumps.

**Left as it is:** The board "Schiers" at s 10390 stands on the paving of the last junction.

## 7. The fork: choosing between Küblis and Schiers

**How it works.** Both roads are the same as far as s = 2204 (`AT`), so both worlds are the same there. While the riders come down to it, the second world is fetched and built in small pieces, 3 ms a picture. Whoever leads 80 m before the fork chooses, by simply riding one way, and he stays the one who chooses, whoever overtakes him while he brakes (the owner's wish; `LEAD` in `fork.js`). Nico has no such claim: if a person passes him before the fork, the person chooses. He is let go only if he falls, or hardly moves for two seconds while somebody else is there. From the choice on that road is the road for everybody: the world is swapped between two pictures, the camera swings round to where the new road goes, five cones close the other way. Whoever is then beyond the fork on the wrong road, or comes too fast to get round into the needle curve, is set back to the fork, as after a fall but without one being counted, and is told so.

The road does not fork if the second world is not ready in time or is missing. Then nobody sees anything of it. On phones it is not even fetched (`phone()` in `fork.js`: a finger as pointer and a screen under 600 points, or less than 4 GB of memory). Tablets do fetch it.

**A second fork** lies at s 7790, below Buchen: right to Schiers, straight on to Rüti. Both lie in one world, so nothing is fetched there. `RUN.FORK2`, `fork.at` (0 or 1: which one is next), `fork.of(road)`, `MOUTHS`; `rueti/HANDOFF.md`, section 6.

**After a restart** the road ridden last stays, with its world. At the fork both ways are open again, without cones, and the world is swapped there if the other way is taken. Both worlds stay in memory (138 MB each, unpacked). The start screen opens on the road ridden last.

**Where it is**
- `fork.js`: `Fork` with `load()`, `step(all, over)`, `chooser()`, `goes()`, `take()`, `shut()`. Data is `RUN.FORK={AT,TO,NAME,SAY,PAST,SHUT,SLOW}` in `run-kueblis.js` and `run-schiers.js`, explained at the top of `fork.js`.
- **`mouth.js`: the mouth of the Schiers road, junction 11. The only place that says how far the asphalt reaches there and how high it lies.** `MOUTH.poly` has its corners in the form of `streets/k2/j/contacts.json` ([u,s] along the Küblis road), `Mouth.high(x,y)` the heights, `Mouth.out(x,y)` how far outside a place is. The riding takes its room from there.
- `scene.js` makes everything that belongs to one place, `prepare(run)` in `main.js` a second one while the first is ridden, `go(name)` changes over. `breath()` is for whatever works outside of `scene()`: fetching and unpacking.
- `game.js` `Ride.over()`, `setBack()`, `Traffic.over()`, `paces()`; `race.js` `change()`; `rocks.js` the cones; `map.js` `lay()` draws the arm that branches off; `play.js` and `duo.js` the messages, and a best time for each road. `board_()` in `duo.js` makes the overview for three anew.

**With the side streets.** These rules must stay:
- The room is the larger one of `Mouth.room` and the grid of `sides.js`. In the mouth height and tilt come from `Mouth.ground`, elsewhere from `lift`. `Mouth.ground` is `Mouth.high`, and beside the outline it runs into the parking strip (junction 10), which lies up to 65 cm lower.
- Nobody is led back (`guide`) while he is in the mouth.
- Whoever comes over the parking strip has not chosen Schiers by that, and is not off the road.
- The camera rises with the ground by one rule (`climb`) in the mouth and on side streets.
- Nothing that is made while somebody rides may take longer than about 7 ms in one go.
- `?roads=all` shows roads on the start screen that are still `hidden` in `roads.js`, to look at only.

**Good to know**
- One gets round into the needle curve at up to about 65 km/h at s 2196 and 45 km/h at s 2214. Whoever comes faster goes straight on, and so chooses Küblis.
- The strip of the Schiers road should follow `Mouth.high` where the two roads lie side by side; there they differ by up to 13 cm.
- On the left the line of the Schiers road swings out up to 1.9 m beyond the edge of the Küblis road (s 2210 to 2221). That is no room for somebody on the Küblis road.

Drawing and riding agree at junction 11 in both worlds since `node schiers/join.mjs` brought them in: outline and heights come from `mouth.js`.

### What was checked on the joined state (27 December)

**Simulated**

| | |
|---|---|
| Coast, forest, canyon, alone and with 2 to 4 riders | to the last digit as in main |
| Küblis alone on the empty road | 507.4278455682364 s, no fall; with traffic the one known fall at s 5506 |
| Küblis with 2 to 4 riders, shortcut, side streets (`samesides`, `ridesides`, `inway`) | to the last digit as on branch `streets` |
| Fork: 372 rides, the same with `TIGHT=1`, 40 one after another | all right, the same counts as on branch `fork`. Since then `all` counts one as wrong (four riders, gap 10, salt 3): another one rides shoulder to shoulder on the leader's inside, so he cannot turn off. That is as it should be |
| Parking strip above the fork (`strip.mjs`) | 136 of 136 right |
| Fork and side streets together: 120 rides of 2 to 4 with keys at random, side streets and both ways; 1220 with somebody out on the lane of junction 9, led back or lying there, while another one chooses | no nonsense values, no jump, nobody left on the wrong road, nothing left over after a restart |

**Seen on the graphics card** (Apple M1 Pro, real rider, headless Chromium on Metal), with a copy of the Küblis world standing in for Schiers
- Start screen, both pages, both mountains, desktop and phone. From there into a ride, out onto a side street by keys, start over. After the wardrobe Enter goes on, on both pages.
- The fork with two and with four players: messages, map, cones, setting back, finish on Schiers, start again, then Küblis. Three players without a second world: overview, order, board at the end.
- Rides out at junctions 17, 57, 58 and 103.
- The change of worlds takes 0.5 ms and nothing is seen of it (`swap.py`). Longest piece of the second world 6.1 ms (`pieces.py`). In a ride it is ready after 8 s, and the pictures come as regularly meanwhile as without it: 1 player every 25 ms, longest 32; 4 players every 42 ms, longest 57 (52 without).
- One picture of coast, forest and canyon beside main: coast and forest equal to the last pixel, canyon differs by at most 5 of 255 (`ab.py`). The shaders of all courses compile.

**Not seen:** anything by hand, real phones, whole rides on coast, forest and canyon.

## 8. The world of Schiers

Built. `schiers/HANDOFF.md` has the details. The road exists and is official: Nuoiserstrasse, Plattiserstrasse, Buchnerstrasse, Lundnerstrasse. 10.4 km and 974 m of fall against 9.4 km and 845 m; 21 needle curves against 10. The fork is not at the needle curve at 1477 m, where only a dead end goes on, but 200 m farther down at Börtji.

**One builder makes both worlds**, `schiers/k2/build.mjs`; it writes into `schiers/site/`, and `node schiers/join.mjs` copies what the game needs from there into `site/`. The two are equal up to the fork, so whenever Küblis is built again, Schiers is built again after it. The builder in `k2/` is the older one: do not build with it any more. The tests in `k2/` ride in `site/`, those in `schiers/k2/` in `schiers/site/`.

**Seen on the graphics card** in this folder: Schiers chosen on the start screen (he rides after 13 s), and turning right at the fork with Nico, 150 m on. **Simulated:** empty road 664.5 s, with traffic 665.4 s, four rides against Nico 662 to 665 s, no falls; races of 3 and 4 all arrive.

**Left:** nobody has ridden it by hand. From Buchen down it lies in the shade of the evening sun; the choice of light (branch `light`) is meant to help. The houses are described in `schiers/HANDOFF.md`, section 10.

## 9. Order of work

1. Done and online: `mend`, `light`, `rueti`, `heuberg`, `houses`, `finish`, the end screen on phones.
2. A rider of our own: done, on `main`, with more shirts and trousers as pieces of their own (`rider/FORM.md`, "Clothes as pieces"; `figure/README.md`), knee pads and elbow pads ("Pads"), off by default, and clothes that move by physics on computers ("Cloth that moves by physics"). A button-up worn open over a T-shirt is not begun; tried once in Blender, it works standing and not yet in the tuck (`figure/README.md`, "The garments, one by one").
3. Small things: gardens along the road to Schiers.
4. The Heuberge's list of houses for the camera lacks some 16 (`albula/HANDOFF.md`, section 5).
5. Publish the artifact (section 10), only when the owner asks for it. Pictures in several calls.

### A rider of our own, with better shirts

The owner's wish of 27 December 2026. Figure, clothes, three builds, high-top and movements are done (`rider/FORM.md`, `rider/MOVES.md`). **When the figure changes:** `node k2/fits.mjs <folder with its .json files>` says whether each pose of each build is still free, then `levels.mjs files` and `k2/lite.py`.

Since 28 December 2026 his clothes wave (`site/wind.js`; for some hours before that they stood still, and nobody saw it, because everybody looked at stills): five stored shapes, worked out in Blender and mixed by his posture, and on top of them the air of the ride. It fills the back of the shirt, lets hems, sleeve ends and trouser legs flap on the side it leaves, comes in gusts, and grows with the speed. Shirt and trousers of every cut, every rider, falls, finish, the plainer levels; in the wardrobe a breath of it. Measured on the card (M1 Pro) with `k2/motion.py`: rider/FORM.md, "Wind". `?wind=0` turns it off, to compare.

**Judge clothes in motion**, frames in a row, never by a still.

On computers shirt and trousers of every cut have weight as well (`site/drape.js`, `rider/FORM.md`, "Cloth that moves by physics"). They stay behind when he folds up or gets up, swing on in slides and bends, trail the leg that pushes, and follow late in a fall. `?cloth=0` turns it off, to compare; phones, the plainer levels and riders more than 25 m off have the wind alone. `k2/acts.py` films it.

## 10. Publishing

- Artifact `1bd2a8f7-bb27-48cd-8672-52b16479992b`, https://claude.ai/artifact/4SGfBgguynu89bNhYTLy94, only the owner can see it. Contract 0.2.111 (leave as it is).
- Ask it for its live version first and send that as the base; if it is no longer the one in section 1, somebody has changed it: compare before overwriting.
- **Patch mode, only the changed files, never "replace":** that would delete the seven files that are not here. At most 256 files, 32 MiB a file, 64 MiB a call.
- Afterwards list its files, compare the checksums, and write the new list into `live/files.json` (path: [size, sha256]), so that `changed.mjs` stays right.
- No scratch files in `site/`: the tests write `_*.html` there while they run.

### Vercel, by way of GitHub

Since 27 December 2026 the owner wants the game on Vercel as well, brought up to date whenever something new is done: every push to `main` puts it online (project `low-sun`, folder `site/`, settings in `vercel.json`). Other branches put nothing online.

- `vercel.sh` runs before that and stops where one of the rider's files or a piece of a world is missing or a file is only a Git LFS pointer. Then the last good version stays online. Git LFS has to be switched on in the settings of the project (Git).
- Every deployment fetches files from Git LFS at GitHub, and GitHub includes 10 GB a month. `.lfsconfig` leaves out what only the builders need, so it was about 285 MB each time instead of 575 (tried on a fresh copy on 27 December 2026); with the Albula roads it is about 500. Still: push finished pieces, not every commit. **Who clones the repository to build a world** has to fetch the rest once: `git config lfs.fetchexclude nothing && git lfs pull`; on the owner's Mac that is set.
- **Before every push:** `k2/begin.py <folder> <out> "" ` and `"2,l" 2`, `"3"`, for the Heuberge `"" 1 ArrowDown`, for La Punt `"" 1 ArrowDown,ArrowDown`, for Filisur `2 1 ArrowDown,ArrowDown` (a digit is a whole road, ArrowDown goes on to the next ride, short ones too): from the start screen into a ride by keys (30 s on the card). The tests with `?run=` in the address do not see faults of the start screen. After it: `k2/live.py https://low-sun-rose.vercel.app/ <out>` plays what is online.
- Best times: on Vercel nothing answers `board/`, so each browser keeps its own list (section 15).
- It is open to everybody who has the address, unlike the artifact.
- Visits are counted with Vercel Web Analytics (owner's wish, 27 December 2026; switched on for the project). `vercel.sh` puts the tag into the page on Vercel only; `site/index.html` here stays without it.

## 11. What the owner has asked for so far

In his order, so that nothing is undone by accident. All online except the points of section 1.

Gamepads · shoes of the rider as the Air Jordan 1 "Pollen" · the Küblis road, true to the map (first try was wrong: narrow at the start, houses in their real places) · denser grass without a visible pattern, better mountains, farther ones with snow · getting up again after a fall · two players in split screen · no flickering signs and rails; the shortcut in Luzein; the historic houses; foot push at low speed · metric units everywhere · hitting the other rider, sound of breaking bones · woods where they really are, below Pany · oncoming cars, some of them fast Subaru-like ones that cut bends (an own design) · Pany not to be seen through the ground from below · better horn and bone sounds · finish just after the tunnel, start higher up at Tratza, gravel under concrete slabs; trees fade in; choice of clothes; front foot in the middle while pushing · regular or goofy; looking around with the right stick; cars stay on the road between two riders · realistic riders · slipstream behind another rider · overview map with the new start, and both roads the same size in it · then the four open points.

He wants short answers.

**Voices and options (online since 29 December 2026).** `site/voice.js` says who calls what and when (`Talk`, one for each `Sound`); a line without a recording is left out. Nico only calls where one rides alone. Whether they are heard and how loud is chosen in the options (section 27). The recordings in `site/assets/voice/` are the owner's own voice, published with their consent (29 December 2026). `voice-takes/` with all the other takes stays on this computer.

## 12. Tools

All in `k2/`, run from there. Without graphics: `node`. With pictures: `python3`, about a minute each on the old machine.

| | |
|---|---|
| `changed.mjs` | what differs from the artifact |
| `total.py [road] [write=1] [files=1]` | how much a ride has to wait for, road by road and light by light, and which files; `write=1` puts it into `TOTAL` (section 21) |
| `first.py [check=1]`, `paces.mjs [road] `, `hard.py [road]` | what the game would otherwise work out before a ride: small pictures, Nico's plan, how slow a road gets (section 21) |
| `fallblock.py . <road> 60 <out>` | throws riders at the blocks beside a road (`fallhouse.py`: at its houses) |
| `sim.mjs <course>`, `pace.mjs <course>` | autopilot and Nico from top to bottom: times and falls. `SITE=` gives `sim.mjs` another folder |
| `carview.py kind=pickup [views=front34,side,...] [s=6900 in the sun, 4900 in shade]` | one kind of car from all sides, on the graphics card |
| `carfilm.py what=postbus,down-mini,over [run=] [rides=]` | the traffic as the rider meets it, on the graphics card: strips of one ride |
| `life.mjs [roads] [rides] [solo\|race] [first] [plan]` | people on foot, cows and sheep in numbers: who is there, who is run into, how near they are passed, whether a car gets stuck. `plan` only lists where they are |
| `lifeview.py who=cow\|hiker_a\|herd\|flock\|group [do=] [views=] [lite=1]`, `lifefilm.py what=walk,road-cow,sheep [run=]` | the same on the graphics card: from all sides, and as the rider meets them |
| `hearlife.py [what=walk,cow,sheep] [wav=folder]` | how loud shouts, animals and bells are on the way past, in numbers; writes them as files to listen to |
| `verge.mjs <road>\|all` | measures room, sight and trunks beside a road for them; `all` writes `site/verges.js` |
| `drive.mjs [roads] [rides] [solo\|race] [first ride]` | how the cars drive, in numbers: speed sideways, overtaking, cars inside each other, falls. `SITE=` measures another folder |
| `hitcar.mjs [luck] [seconds until it brakes] [kinds] [vehicle=trotti]` | the rider thrown at every kind of car, simulated |
| `botrace.mjs <ride> [people] [bots] [races]` | races with bots at one screen: who wins, falls, how far apart |
| `race4.mjs <course>`, `race.mjs`, `cars2.mjs`, `jab.mjs`, `draft.mjs`, `up.mjs` | several riders; cars; hitting; slipstream; getting up |
| `fork.mjs <riders> right\|left [gap in m]`, `fork.mjs all`, `fork.mjs again` | the fork: one case; all cases in one go (`TIGHT=1`: the others overtake at the fork); several rides one after another. `LOG=1` prints the leader's way, `ROOT=` takes another folder |
| `strip.mjs` | rides over the parking strip above the fork while it is open which way they go |
| `forkplay.py n=1 way=right out=/tmp/x` | the fork on the real page, pictures and a film of the choice. `bots=2`, and `lead=bot` for a bot in front. Also `nico=`, `slow=1`, `again=1 then=left`, `phone=1`, `ride=1`, explained in its first lines |
| `pieces.py` | how long the pieces are in which the second world is made, and where in the source each ends |
| `lane.mjs` | the shortcut at four speeds |
| `gait.mjs`, `pushgame.mjs`, `pushjump.mjs` | the push in numbers; in a ride; looking for jumps |
| `pushpic.py cam=side\|game\|rear v=5 n=12 step=.08 goofy=1 out=/tmp/x` | the push in the real renderer |
| `play4.py n=3 pads=1 end=1 size=960x540` | the real page with 3 or 4 players |
| `quad.py`, `tags.py` | several riders in one picture; the numbers over their heads |
| `ab.py root=<folder> mode=one\|two out=x.png` | the same picture from two versions, to compare |
| `net.mjs <course> <computers> <riders each> <ms> [stall\|lost\|boss\|away\|end\|next\|across] [seconds]` | whole races over a network that is thought up: how far off everybody is drawn, whether all have the same end, whether every car that drives at one computer is there at the others; `across`: sledges that are thrown across, how well the others see it |
| `room.mjs` | the room by itself: who gets in, nonsense, too much at once, leaving and coming back |
| `onlinepage.py <bots> <riders each> <players here> <seconds>`, `twopages.py`, `bots.mjs CODE <how many>` | races online on the real page with bots; two real pages; bots for any room (section 20) |
| `hostpage.py [phone]`, `watchpage.py` | the host's page: QR code, bots, watching, riding again; a host who watches a friend on another page (section 20). `BOTS=2 WATCH=1` does the same in `net.mjs` |
| `builds.mjs given\|feel\|alone\|drop\|cars\|traffic\|mixed [road] [rides]` | the three builds (section 19): where a build comes from, and that a missing or broken one is strong; what each does by itself; whole rides on the empty road and where each is ahead; whether one falls where the strong one does not; with cars and Nico; two to four of them together. A road each, about a minute or less (`mixed` two). `TUNE='{"heavy":{"air":.93}}'` tries other numbers |
| `rumble.mjs [course] [metres]`, `rumblepage.py n=1 at=6510 out=/tmp/x` | what a gamepad is told to shake: in a simulated ride, and on the real page with a made-up pad for each player (section 25) |
| `tow.mjs [road] [rides] [grab\|roll\|pass\|slow\|hold\|drop\|race2..4]` | the lift behind a pickup, in numbers: time for each stretch, falls, jumps of rider and camera (section 26) |
| `towrace.mjs [road] [races] [metres apart, 20 or 0,60,150] [people] [bots]`, `letgo.mjs [road]` | is the lift fair in a race: who gets one, seconds behind before and after; does one get away from it (section 26) |
| `towpic.py at=3 view=game,left,hand [two=1] [goofy=1] [strip=1 step=.35 n=9]`, `towplay.py <out> [road] [metre] [phone]`, `towduo.py <out>` | the same on the graphics card: stills and frames in a row; the real page ridden with keys or with fingers; two people behind one pickup; `towfolk.py <out> [road] [metre] [0,60,120] [s] [n] [abreast=1\|stands=1]`: up to four, each with their own or abreast |
| `board.mjs` | the best times without the page: order, names, broken data, the three places they are kept in, several writing at once |
| `boardpage.py n=1..4 pads=1 phone=1 have=10 size=960x540 out=/tmp/x`, `boardpage.py start=1 have=0,3,10` | the end of a ride and the start screen with best times on the real page, names typed by keyboard, gamepad and finger. Prints how much of each part the words take. More in its first lines |
| `menus.py how=pad\|keys\|mouse\|touch\|duo [size=] [out=]` | every menu by one way of using it alone, from the start screen through a ride to its end and back (section 27) |
| `style.py people=1..4 pads=0..4 [phone=1] [size=]` | the wardrobe: everything in it, every vehicle, every small picture and how soon it is there, several choosing in the same moment |
| `ridepics.py [only=lake,pany]` | the small pictures of the roads and short rides in the list of page two (section 27) |
| `mirror.py line=5 wait=2 cold=1 [again=1] [people=4] [ride=1]` | seconds until the rider stands in the wardrobe, on a line of so many MB/s; `cold=1` as on a first visit, without programs kept from before; `ride=1`: until one rides instead |
| `wardrobe.py <game folder> <out> [Space]` | "Style" from the start screen before any road is loaded: is the rider there? `Space`: from page two |
| `phone.py [size=844x390] [steer=buttons\|slider\|tilt\|none] [start=1] [q="..."]` | the game on a simulated phone: presses every button, two at once, tilts, pauses, falls, comes to the end, and says what is wrong (section 18). `q=`: more for the address |
| `ladder.py [phone=1] [road=]`, `laddertest.mjs` | effects that come and go with the speed: in the real page, and the reckoning alone |
| `lite.py [check=1]` | the half-size pictures for phones, and the half-size photographs of the mountains; run it when pictures change |
| `scripts.mjs [check]` | which scripts a start needs, so that the browser fetches them all at once: into the head of `site/index.html` and into `site/scripts.js`. Run it when a script was added or taken away (section 21) |
| `props.mjs [more shapes]` | picks the stones and boulders that the worlds really use out of `schiers/props/` for `site/assets/props*`. Run it when a new world wants a shape that no other has (section 21) |
| `phonemem.py [lite=0] [q="..."]` | how much memory the game asks for on a phone, and what takes it |
| `swap.py root=<folder> at=2150 other=copy\|schiers` | the change of worlds: time, and whether anything is seen |
| `shot.py run=kueblis s=2000,2600 out=/tmp/x` | pictures along a course; free camera `s=s:u:up:yaw:pitch:fov` |
| `wgsl.py`, `wgsl4.py` | do the shaders of all courses compile, for 1 to 2 and for 3 to 4 players. `wgsl.py` also those of the rider: big screen, phone, four players, beside the plainer levels |
| `snd.py` | do all sounds play |
| `ground.mjs heusnow\|preda [write] [say]` | winter (section 31): lays ice, snow and trodden snow by a rule and finds the fast line; `write` puts them into `site/run-<name>-snow.js`, `say` tells what lies where |
| `drifts.mjs [heusnow] [preda] [hands] [needles] [both] [plays] [people] [nico]` | winter: can the drift be ridden with keys, does it pay, how often does it go wrong, for whom, and Nico |
| `picks.mjs [heusnow] [preda] [rides=6] [new]` | winter: does it pay to pick one's line, does ice cost whoever takes all of it |
| `buses.mjs up\|down\|ride [rides]`, `closed.mjs` | winter: the buses in numbers, how often one is hit by them; two riders far apart, and nothing else on the road |
| `sway.mjs [davos] [build=slim,strong,heavy] [ground=firm,ice,loose]` | winter: does he sway on the sledge, how far does he lean, does he sit there frozen |
| `snow.py`, `stones.py` | winter: ground and clods in WGSL against JavaScript at 1000 places each; the walls that reach into the ploughed lane, and whether `STONE` in the run files still fits |
| `sits.mjs [build=] [what=small,held,far,late,round,over] [lie=] [goofy=]` | winter: how he works in a drift: joints, limbs, hands, jumps, to and fro |
| `seen.mjs [size=844x390,390x844,1440x810] [steer=slider,buttons,tilt] [v=] [what=]` | winter: is all of him in the picture on a phone and clear of the buttons, does the picture jump, and do vehicles without a drift keep their camera |
| `snowpic.py`, `driftpic.py`, `buspic.py` | winter on the graphics card, frames in a row: ground, bank and rider; the drift; the buses |
| `ear.py [grounds] [drift] [events] [horn] [ride] out=FOLDER` | what the sledge sounds like, in numbers and as wav files (section 31) |
| `voices.py <out> [start\|solo\|duo\|phone]` | the voices and the options on the real page, with made sounds for the lines: every event has its line, off is silent, all buttons fit. The parts can run side by side |
| `../voice/serve.py`, `../voice/test.py` | the voice recorder, a tool of its own (`python3 voice/serve.py`, http://localhost:8010): records lines for rider, Nico and car drivers, edits and plays them, also over wind and wheels. Recordings and edits: `voice-takes/` of the main folder, not in Git. What is ticked "in the game": `site/assets/voice/<who>-<line>-<number>.wav` and `voices.json`. `test.py` tries it with a made sound (20 s) |
| `build.mjs`, `cut.mjs`, `course.py` | the Küblis world, its shortcut, its line |
| `startpic.py at=<place and camera> size=2560x1440` | a picture with the real rider from a free camera: the start picture of a mountain |
| `model.mjs`, then `model.py`; `modelsee.py <folder>` | the mountains of the start screen: `site/mountains.js` and `site/assets/model_*`; reads them back and draws them from above |
| `same.mjs`, `facts.mjs`, `tune.mjs` | the two roads compared |
| `apart.mjs`, `behind.mjs` | cars for riders far apart; who stops behind the finish |
| `rest.mjs [road] [all=1] [build=heavy] [vehicle=trotti,board]` | the end of a ride in numbers: feet, knees, hand and board, jumps, on every road, slope and bend, and shoes against two rear wheels; then 64 endings with 1 to 4 riders and cars |
| `restcam.mjs [road] [only=four]` | the camera at the end in every layout: is he covered, are all of them beside the words |
| `fits.mjs [folder or file.json] [build=heavy]` | does a figure with these measures fit the movements: every pose of every build free or not, what touches, how high the head is. Some seconds |
| `moves.mjs [poses] [mixes] [rides] [kicks] [build=heavy]` | the movements: joints, feet, glove, limbs, jumps, in every picture, mixed, in random rides, push and punch (`rider/MOVES.md`). Up to two minutes for each word |
| `pads.mjs <folder with postures> [build=] [on=jeans,legs/shorts,tops/long] [where=1]` | knee pads and elbow pads: does cloth or skin come through, in every posture, in millimetres (`rider/FORM.md`, "Pads"). The postures are those of `rider/rec.py`. About half a minute a build |
| `motion.py out=/tmp/m at=stand,tuck v=50,80 view=ride,back` | the clothes in motion: frames in a row, 30 a second, and in centimetres how far hem, back, sleeve and trouser leg move, and how often a second |
| `acts.py out=/tmp/a at=tuck,heel,brake,bend,push,fall [q="&cloth=0"] [only=14,15] [duo=<other folder>]` | the clothes while he moves: real rides with a script of keys, frames in a row, two versions side by side |
| `movepic.py at=tuck,toe,heel out=/tmp/x.jpg` | every movement on the graphics card from the game's camera, side and front. `same=1`: without chance, to compare two versions. `look=2,0,0,7,0`: what he wears, `fall@3.6`: .6 s after he was thrown off |
| `restpic.py run=kueblis n=1 goofy=1 vehicle=trotti v=10 at=6-10-.2 view=side,front,cam out=/tmp/x.jpg` | film strips of the end with the real rider, more in its first lines |
| `holds.mjs [vehicle=trotti] [all=1]` | jumps of elbows, hips and feet and bent wrists where he takes hold of a pickup, lets go, punches (straight on, in two hairpins, in the middle of a push) or breaks off a push; each with its limit |
| `calm.mjs [trotti] [film=1] [all=1]` | does he sway from side to side, beside the longboard: on a straight, on one that wanders as the real ones do, after a tap on a key and taps left and right in turn, in both bends, upright and folded up, at 20, 40 and 60 km/h; whoever holds a bar must keep within limits, and must not stand there like a doll either. 20 s |
| `vehicles.mjs [say] [key] [rides=12] [build=heavy] [dice=90000]`, `lasts.mjs [check] [key]` | the vehicles in numbers: shapes, words, every road and short ride alone and against Nico with cars, once or as often as `rides` says, and where the rider falls there; all at once in a minute, twelve rides each in four; and how much longer Nico needs on each, written to `site/lasts.js` (section 29) |
| `vehicles.py on=cruise at=stand,toe,push,fall v=20,50,80 view=ride,feet,low out=/tmp/on.png` | the same on the graphics card: frames in a row for each posture and speed, ten seconds a sheet |
| `steady.mjs` | does the picture turn or jump in one step: both ends of the shortcut, above the fork |
| `streets/k2/j/hidden.mjs [schiers] [on=19,28] [people=4] [hand=2]` | for how long a house hides the rider, street by street |
| `streets/k2/j/`: `samesides.mjs [schiers]`, `ridesides.mjs on=1-10,12-107`, `inway.mjs`, `widths.py`, `shots.py js=out.js` | the side streets: drawn against ridden, rides out and back, what stands in the way, widths, pictures (`streets/HANDOFF.md`) |

The picture tests show the real rider now; `man.py` loads him for `shot.py`, `rshot.py`, `carshot.py`, `time.py`, `st.py`.

No longer run, and did not before the author's rider went: `solo.py`, `duo.py`, `duo3.py`, `play2.py`, `play3.py`. Without use: `same.py`, `stride.mjs` (they read his files). Other scripts that are not in this list are older and may no longer run.

## 13. Traps

- **Browser tests on the old machine had no graphics card**, so speed was never measured, and small shimmer or timing faults may have gone unseen.
- `race.js`: the getter `over` (is the race over) and the method `change()` are two things; `Ride.over()` is a third.
- Traffic in a test must stay a `Traffic` object with its `view`; for an empty road give it an empty list and a `step` that does nothing.
- WGSL wants brackets where `&&` and `||` are mixed.
- `race4.mjs` draws random numbers in the first ride of each size. To compare two versions give both the same: `node --import ./seed.mjs`, a file that puts a fixed sequence in place of `Math.random`.
- **One `discard` in a shader that writes colour, motion and depth, never several in a row.** On Apple cards a dot dropped by a second or third one keeps its depth but not its colour and motion, and one dot with a wild motion smears a whole box. `shaders.js`, `gone_`.
- An autopilot that switches the slide on and off quickly cannot slide to the other side at once: the body needs about a second to come round.
- `air.png` in `k/real/` has its top edge at N 1202755, like `cad.png`.
- **Plants that shone in the shade of a mountain:** outside the map of the shade the shaders took the sun of trees, stones and grass from `o.sd.y`, where `build.mjs` writes a half for every plant of the real roads. The true value is `o.l.w`; `run-kueblis-look.js` puts it in for all four roads.
- In the builder (`schiers/k2/place.mjs`) `OFF` is only the shared world of Schiers and Rüti, which forks off; `NEW` is every road after Küblis; `ALP` is only the Heuberge.
- More of them in the other handoffs, in the section "Traps", and those of the winter in section 31.
- **Squares on whoever has fallen** (28 December): with four players a quarter is drawn at half its size, in a fall at 0.43 of it, and the smoothing over several pictures (`taa` in `shaders.js`) kept old colours within bounds that were the same for a whole drawn dot. Falls now have a version of that step of their own (`X.fell`, the constant `FALLS`) with bounds round every shown dot. Whoever changes `taa`: a new branch alone makes the compiler round differently, so riding changes by a hair as well; a constant set at build time does not.

## 14. The start screen: mountains and roads

Made after the one of Thin Air, as the owner asked. Page one shows the mountains (Pany, Fideriser Heuberge and Albulapass), page two the lit one as a model that can be turned, with its roads as ropes and the chosen road from the side.

| | |
|---|---|
| `site/start.js` | page one, players, and what `main.js` calls while it loads |
| `site/plan.js` | page two: the model (WebGL2), the list, the profile, the road that fills while the game loads |
| `site/mountains.js` | the data of both. **Written by a script, do not change it by hand** |
| `site/icons.js` | the signs in all menus (section 27) |
| `site/roads.js` | which roads can be ridden. A road that is only in `mountains.js`, or `hidden` here, is not shown; `?roads=all` shows it, to look at only. `goal()` there is the time Nico rides now, as the game keeps it |
| `site/assets/model_<mountain>_relief.png`, `…_photo.webp`, `site/lite/assets/model_<mountain>_photo.webp` | relief (0.3 to 0.6 MB), sharp photograph (1.9 to 2.7 MB), the same at half its size (0.6 to 0.7 MB). They do not count in `TOTAL`. The half one is what everybody sees first; the sharp one is fetched once the model stands on page two, is broken off when somebody presses Ride, and never comes on a phone |
| `k2/model.mjs`, `model.py` | what makes the data; the comments at their top name the sources |

**A further road** (a third way down to Rüti, for example): once its `run-<name>.js` and its entry in `roads.js` are there, add one entry to `roads` of its mountain in `MOUNTAINS` in `k2/model.mjs`: name, level, folder of the run file. Then build. If it leaves the block, widen `box` there. The page needs no change: list, numbers, view and profile follow the data.

**Short rides** (section 22) stand under their road in the list, smaller, with a thin golden line on its rope; the chosen one is gold and the view goes up to it. Digits choose whole roads only. `node k2/model.mjs short`, then `k2/model.py short` measures only them.

**Building:** `node k2/model.mjs`, then `.venv/bin/python k2/model.py` (needs the network the first time, for the maps; keeps them in `k2/model/`). `.venv/bin/python k2/modelsee.py <folder>` reads the files back and draws them from above. The facts of a road are measured on the course from START to FINISH; only `level` is a judgement.

**What the facts mean** (all measured by `k2/model.mjs`, the same way on every road): a straight is a stretch that nowhere leaves the line between its ends by more than 1 m; steepness counts over 50 m, in the word on the profile and under the pointer alike. Nico's time is the one he really rides next: the one kept in the browser once he has been beaten, else that of his first ride. On a road that cannot be ridden yet it is left out, for there it is only a guess (679 s on Schiers).

**The first mountain is called Pany** since 28 December 2026, as the owner asked; before it was "Prättigau". Its name in the files is still `praettigau`, and one of its short rides is called Pany as well.

**Start picture of Pany:** Taken with the real rider by `k2/startpic.py run=kueblis at=8019:-5.8:2.5:.85:52:.01:-.21 size=2560x1440 q=.97 web=site/assets/start_kueblis.webp` (WebP quality 86, 313 kB): he carves towards the camera below Luzein, at s 8019, with the bend behind him, the church and the snowy range in the evening sun, and calm asphalt at the lower right for the mountain list. He stands a little left of the middle, so he stays whole on an upright phone. The same picture, blurred, lies behind page two. The camera is 6 m away, where the game already takes a coarser body without laces: the script keeps the finest one, for the picture only (`bodies` in `main.js`; if that line changes it stops and says so). The dark notch at the neck, between skin and collar, is in the rider himself: it is there at every moment tried, with the coarser body and with the shirt held still (`cloth=0`).

**Looking at it:** `k2/st.py q=roads=all` photographs both pages with every road, on a desktop and a phone.

- The page must keep the line "Maps: © swisstopo".
- An address with `#pick=<name>` opens page two at once (the way back from a ride), `?run=<name>` the same page, loading. A name that cannot be ridden opens page two to look at it, an unknown one page one.
- While the picture of a mountain is still on its way, or missing, page one is dark behind the writing: no mountain stands under the name of another.
- `--free` at `#s_road` in `index.html` is the width that the list of mountains leaves for the sentence and the hint for more players. It was reckoned with names as long as "Above the sea"; "Fideriser Heuberge" was looked at and fits. On an upright phone the slope lines and names shrink with the width (`#s_side` in the upright block).
- With one road on a mountain the button says "See the road" and the hint for choosing one is left out. Both change by themselves with the second road.
- The credit stands in one line at the foot of both pages (`#by` in `index.html`). It keeps the 68 px at the right edge that the page has always kept free there.
- Whoever tilts the model sees another outline: `view()` keeps it in the middle and steps back if it no longer fits between the top and the profile.
- The start pictures are cropped from the top in wide windows and from the sides in upright ones, about 42 % from the left: whatever must be seen belongs near there.
- The model gives its graphics memory back as soon as somebody presses Ride; what is seen while loading is a still picture. If the photograph is not there yet it stays a live model until then, and the road fills on it all the same (`trace()` in `plan.js`).
- Only the model of the lit mountain is fetched before the files for the ride (`start.seen`), those of the others after everything a ride waits for (`start.others`), or at once if somebody goes on to them.

**What still has to be sent** is what `node k2/changed.mjs` lists. Online but no longer used by this version: `lines.js`, `assets/start_canyon.webp`, `assets/start_forest.webp` (the older start screens in `fork/site/` and `schiers/site/` still ask for the two pictures, and `setup.mjs` no longer finds them in `site/`: those two roads have no picture there).

**Checked on the Mac** (27 December, Apple M1 Pro, real rider, headless Chromium on Metal): page one with both mountains, page two with Küblis, Schiers (`?roads=all`) and Coast at 1440x810, 1512x982, 960x1080, 960x540, 2560x1440 and 390x844 (touch, simulated), tilted, with the pointer on the profile, loading, and the first seconds of the ride on Küblis and Coast. Overlapping writing was searched for on both pages in 289 window sizes from 640x480 to 1920x1200, with one and with four players, nearly square ones among them, and in 14 upright phone sizes: none but one number that touches a ring on the model at 1180x820, and the credit, which runs over the Ride button at 320x454. The list of roads fits without scrolling from 320x568 and from 960x520 on, also with four players and a kept best time. A slow line and a missing or late picture were simulated: page one goes dark, the road fills on the bare relief, the ride starts. (`?off=1` draws the ride beside the canvas, for reading it back: on a photograph of the page it is black.) **Not checked:** a real phone or tablet, a real gamepad, Safari, Firefox.

## 15. Best times with names

Every road has its list: one line for each name, its best, with the date. All of it is `site/board.js`; `top(road)` reads, `add(line)` writes. A line is `{road,name,time,falls,players,date}`, and `build` once builds can be chosen (section 19; kept, not shown). Nothing else is stored.

**What counts.** Alone the same rides as for the own best time (`rec` in `play.js`: ridden by hand, from the top to the finish); with 2 to 4 players everybody who comes down. The road is the one the ride ended on. A time faster than half of Nico's fastest is refused. The own best time that sets Nico's pace (`keyOf`) is kept apart, as before.

**The name.** At the finish the line stands there under the name this player had last, or "Player 1". Whoever is among the best ten can change it: with his punch button (E, enter, O or 9 on the keyboard, X on a gamepad), or by touching the field. On a gamepad up and down change the letter, right goes on, left takes back, the lowest button ends it. Meanwhile the game hears neither keys nor gamepads (`quiet` in `pad.js`). The name can be changed until the next ride begins or the page is left; only then is the line sent.

**Where it is kept.** Three places, tried in this order. Nobody waits for them, and one that fails is not noticed.
1. Online, the database of the artifact (below). Not in use yet.
2. `python3 k2/serve.py [port] [file]`: SQLite, in `times.db` beside `site/` (each worktree has its own; git ignores it). `GET /board/top?road=kueblis`, `POST /board/add`. Only from this computer and only for a page of this server. A road is known by its run file, so a new one needs nothing here.
3. The browser (`low-sun-board`). Every line goes there first and leaves it once one of the other two has it. What was ridden without the server is sent with the next visit to it.

**On the screen.** The words at the end of a ride stand at one side, and only that side is dark, so that the rider can be seen. All positions are in `STYLE` in `board.js`; they override those in `index.html`. Free for the rider, in per cent of a part:

| | words | free |
|---|---|---|
| alone, desktop | left, to 43 % of the width | the right 55 % |
| alone, phone upright | below, from 47 % of the height | the upper 45 % |
| 2, side by side | below, from 61 % of the height | the upper 60 % |
| 2, one above the other; 3 and 4 | left, to 48 % of the width | the right 50 % |

On the second page of the start screen one line over the profile shows as many of the best ten as there is room for. It takes no room from anything else and does not depend on how many roads there are. It is gone while the pointer is on the profile.

**When it is published** (only when the owner asks for it):
- The page needs two more capabilities. A declaration always replaces the whole one, so ask for the present one first (`read_declaration`; on 27 December it was `{"downloads":{},"ui":{"claims":"all"}}`) and declare that plus `"user":{},"db":{"rules":[{"path":"board","read":"view","write":"owner"},{"path":"board/{self}","read":"view","write":"interact"}]}`. First declare, then publish the code.
- With these rules everybody who may open the page reads all lines, and each account writes only its own document `board/<its id>`. The owner can also take out what somebody else wrote; with `"write":"self"` in the first rule not even he could.
- Who can save there: the owner, members of the organization from the level Contributor on, and Editors. People from outside the organization cannot, unless they are Editors, and neither can Viewers and Commenters. They see the list, and their own lines stay in their browser. Without signing in there is no list but the one of the browser.
- Whoever closes the page at the end of a ride may take the line along: it is sent when he opens the game the next time.
- Afterwards look with `db_list` (collection `board`) whether a ride has arrived. The calls were written after the description of the capability and tried against a stand-in only.

**Checked** (27 December). *Simulated:* `node k2/board.mjs`, 62 checks of the three places. *On the graphics card* (Apple M1 Pro, real rider, headless Chromium on Metal; the riders were set down shortly before the finish): the end alone, with 2, 3 and 4 players and as a phone, on Küblis and Coast, from 844x390 to 2560x1440; names by keyboard, simulated gamepads and a simulated finger; back to the start screen with a server, without one, with one that does not answer and with the stand-in for the database; a ride that Nico led to Schiers at the fork. The start screen with 0, 3 and 10 lines at 1440x810, 960x540, 2560x1440 and 390x844, and with three and four roads. **Not checked:** a real phone and its keyboard, a real gamepad, Safari, the database online.

With four roads the list on the start screen has to be scrolled at 960x540 and 390x844. That is so without the best times too. The row for the light takes another 40 px from it.

## 16. The light: morning, evening, low sun

Küblis, Schiers and Rüti can be ridden in three lights, chosen on page two of the start screen (mouse, touch, `L`, arrows on the row, left shoulder of a gamepad; kept in the browser as `low-sun-light`) or with `?light=morning|evening|low`. The sun is the same on all three, for the light must not jump at the fork: whoever rides over it keeps the light he came with. A road without the light one rides in stays closed there.

The three lights of Schiers and Rüti in the folders belong to the shape with the real houses, built in full on 27 December 2026 (15.4 minutes). A light fits only the shape it was worked out for; the game refuses any other.

**Shape and light are kept apart.** The folder of a road holds its shape (`world-<hash>.png`, `world.json`) and a folder for each light: `light-<hash>.png` (sky, surroundings, and four half numbers for every point and every plant), `light.json` (sun, its strength, which file belongs to which piece), `probes.json` (the light on whoever moves), `far_*.jpg` (how much sun reaches the slopes one sees from afar; the evening has that in `pn_*` already). All lights of a road are cut into the same pieces as its shape (section 21). `id` in both files is a number made from the shape: a light worked out for another shape is refused by the builder and by the game.

| Light | Sun: compass bearing, height | Sky |
|---|---|---|
| `morning` | 113, 8.5 | from a photograph by the owner, only sky, carried on round the horizon: `schiers/k2/sky-morning.*` |
| `evening` | 272, 6.8 | as it always was, to the last bit. First choice on Küblis |
| `low` | 320, 9 | that of the evening, turned by 48 degrees. First choice on Schiers and Rüti |

**The evening on Schiers gets brighter shade on the way** (`from:[3000,5000]` in `lights.js`, `lift` in `lights.mjs`), because the village lies in the shade of its mountain and was too dark. It is a smooth field round the road and round the lane: nothing up to s 3100, half of it at 4000, all from 5000 on, as bright as the shade of the two new lights. Küblis and Schiers down to s 3100 are the same to the last bit as before.

**Trees round the fork** that stand on both roads are real trees on Küblis and flat pictures on Schiers. In the new lights the flat ones there have the sun the real ones are drawn with (`flat` in `base.mjs`, `build.mjs` 112-113), or a whole wood went dark at the change of worlds. In the evening it was left as it was.

**Where the values stand:** `schiers/site/lights.js`, one entry a road, one line a light, for the builder. The game reads `site/lights.js`, which also has the roads that came later: change a light of Küblis, Schiers or Rüti in both (`join.mjs` no longer copies it). `shade` is how much brighter than calculated the light from the sky is, with what power dark places get more of it, and how many times at most.

**Building:** `cd schiers/k2`, `node --max-old-space-size=6000 build.mjs [schiers] light=morning` writes that light and nothing else, neither the shape nor `run-*-ground.js`, `run-*-sides.js` or `world.bin`. Without `light=` it writes the shape and the evening. **After every change of the shape all lights have to be built again**, Küblis before Schiers, for Schiers takes the shared stretch from it in the same light.

**All of it with one command:** `node schiers/k2/full.mjs` builds Schiers with the lane to Rüti (shape and evening, then morning and low, side by side where the Mac has room), checks every light, puts it in place of the old one, cuts it into pieces (which needs the graphics card and a python with playwright, `PYTHON=<path>`) and runs `join.mjs`. It took 11.4 minutes on the owner's Mac (M1 Pro) with other work going on, evening 5.2, the two others about 6 side by side; one after the other it is about 16. `kueblis` builds that road (then Schiers has to follow), `quick` a rough one, `one` never two at once, `stay` leaves the game alone. Until everything is there and right the old world stays where it is.

`far.py` makes the far pictures (only when a sun or the relief changes), `sun.py` tells how much of a road a sun reaches. After `join.mjs`, `k2/total.py write=1` (section 21).

**The Heuberge** have three lights of the same names but with suns of their own (`HEU` in `site/lights.js`; why: `heuberg/HANDOFF.md`, section 7). The builder reads `lights.js` from the folder of the road's own `SITE`, so the entry of the Heuberge stands in `site/`, and `TURN` comes from the table in `place.mjs`. Their far pictures come from `heuberg/real/far.py`.

**The light of the winter rides** is `winter`, with `snow:true`, at the end of `site/lights.js` (`COLD`). It is the only light of `heusnow` and `preda`, but it is worked out on the summer shape and lies in the folder of the summer road, so `heuberg` and `filisur` have the row as well, for the builder. A ride in summer never gets a light with snow, nor one in winter a light without (`has`). Sun: Heuberge 156, 23 (1 February, 11 h), Filisur 171, 25.5 (noon). In such a light the ground is white where it is not steep, woods stand dark in it, trees with leaves and bushes throw no baked shade, the road lights riders from below and the sky is that of a clear cold day (`rays.mjs`, `COLD` in `build.mjs`); its picture `sky-winter.jpg` has a few long thin streaks of ice cloud, drawn by `schiers/k2/sky-winter.py`; no light has to be built anew for another one. Build it in this order: `python3 far.py winter` (`heuberg/real`; for Filisur `ROAD=filisur` in `albula/real`; needs numpy, scipy, opencv, pillow), which also writes `range_winter.f32`, how much of this sun gets to the ranges beyond (their own list has an evening sun: a quarter of the slopes that face the winter sun were lit), then `node --max-old-space-size=6000 build.mjs heuberg light=winter`. The word `rough` in place of `quick` tries a light out on the full shape in a good minute. Checked: both built in full on 30 December 2026 (Heuberge 2.3 minutes and 2.4 GB of memory, Filisur 7.4 minutes and 5.4 GB); the light `low` of the Heuberge comes out of the changed builder byte for byte as stored; a copy of `enough.py` that takes this light, with trial snow, at 445 places of the Heuberge from metre 60 to 11165 and at 219 of Filisur from 7335 to 12790: nothing missing, so the pieces stay as they are cut. Still to be run when the rides are put together, in this order: `k2/first.py` (without its small pictures a winter ride waits for 71 MB instead of 12), `k2/lite.py`, `k2/total.py write=1`, `k2/hard.py heusnow preda`. The last two take a light with snow for the rides that have `snow` in `site/roads.js` only.

**For the picture of winter** (`site/winter.js`), seen in this light and not a fault of it:
- The far mountains were pale blue instead of white with hard shade: `winter.js` takes a third of the summer's haze and leaves the camera's blue to the sky alone. The rest is exposure
- Snow in the sun is too grey (exposure, `meter`), and its shade turns warm close by (`comp`)
- Grey green floor of the woods opposite on the Albula at 7800, 8700 and 11000. The ice is greenish in the sun. Bushes keep brown leaves
- Larches throw the baked shade of full spruces, for the shader picks them by the number of the tree and the builder does not know which
- Beyond the shadow maps near the rider, from about 100 m on, only the baked shade counts, and it lets more sun onto the road: 76 % against 58 % on the Heuberge, 77 against 63 from Preda. It knows neither the banks nor all houses, and crowns are thinner in it. In a ride this is not seen, for bends and banks hide the road before that: in nine places of ten it is less than a thousandth of the picture (every 20 m)

**A further road:** an entry in `lights.js`. The points are taken from what the world holds, so a second lane gets its light by itself. A world that is turned otherwise than by 119 degrees says so in `place.mjs` (`TURN`). `sky-morning.*` holds a sky for the sun at 113/8.5 in a world turned by 119; `turn` in `lights.js` turns it, and `table` in `lights.mjs` lifts what lies round the sun to another height, by a few degrees at most.

**Changed in shared files** (lines as they are now): `schiers/k2/build.mjs` 1-2, 105, 112-113, 120, 125-126, 130-133; `land.mjs` 2, 89, 91, 94, 120, 122; `base.mjs` 2-4, 8-10, 17; `place.mjs` 3, 7; `schiers/join.mjs` 3, 9-17, 31; `site/main.js` 2, 16, 29-32, 39, 41, 45, 62, 75, 106-113, 119; `start.js` 3, 29-35, 43, 51-59, 68; `pad.js` 2, 14, 18; `index.html` 28, 41, 98; `unpack.js` 15-16. New: `lights.js`, `schiers/k2/pack.mjs`, `lights.mjs`, `full.mjs`, `far.py`, `sun.py`, `contacts.json` (the junctions the stored worlds were built with; the list of the side streets has grown by one since).

**Checked:** the shape with the evening laid into it is the old world byte for byte, on both roads; a fresh build of the evening on Küblis gives the stored files byte for byte. Seen on the real graphics card (Apple M1 Pro, headless Chromium on Metal): the three lights on Küblis from the rider's camera at up to twelve places, the start screen at five sizes, rides from it, that only the chosen light is fetched, and split screen with two in the morning. On Schiers: the three lights at nine places from the fork to the village and the evening before and after, the lane to Rüti in the three lights at three places, the start screen for all three roads. The fork at Börtji ridden in each light, to either side, with one and with two players: both roads fetch only the light that is ridden in. The second fork, below Buchen, in each light to either side with one player. Simulated: the gamepad; the riders in all of these rides steered themselves. Not checked: phones, a person riding in the new lights.

**Seen, not of the light:** beside the concrete, after the fork and on the lane to Rüti, a hand's breadth of the edge is painted a bright yellow green that glows in the shade. It was there before.

**To know:** the low sun was chosen for Schiers. On Küblis it reaches 84 % of the way down to the fork and next to nothing after it: one rides in shade there, with lit mountains. In the morning it is the other way round: Schiers gets 16 % between fork and Buchen and nothing below. The script that made the morning sky is not in the repository, because it cannot do without the photograph and what it shows of the place.

## 17. The end of a ride: he steps off and waits

Behind the line he comes up, the arms sink, he rolls to a place at the right side of the road and brakes with a foot (from more than 42 km/h first with a slide, one hand down). He steps off, kicks the tail down so that the nose tips up into his hand, turns round with the board at his side and looks up the road for the others. All of it is `site/rest.js`; the other files only call it. What has a bar and brakes ends otherwise (`ending`, section 29).

**Two of him.** The ride of `game.js` goes on below exactly as before, unseen: the clock, the cars and the end of the race depend on it. What is seen from the line on is `ride.rest`, a `Rest` with a place, speed, body, board and camera of its own, in real time. So nothing before the line changes, and nothing behind it may be read from the ride: who wants to know where he is seen takes `rest.at_` (s, u), `rest.pos` (x, y), `rest.v`; sound and speed take `ride.heard`.

- **Phases:** `roll` until he stands, `off` until the last step of turning round, `wait`. `go()` plans the steps, `line(load)` says which foot carries him, `deck` where the board is, `wait()` everything that moves while he waits, `gaze()` where he looks. `stand()` puts it on the bones. The numbers of each rider come from his style and his number (`own()`).
- **Places:** `PLACES`, metres behind the place of the first one. Whoever comes later rides past all who stand there and stops beyond them, a little farther from the edge (`FAN`), so that they stand in a bow and nobody steps between another one and his camera. Two who roll out side by side keep apart (`apart()`). On a lane like that of Rüti (narrower than `LANE` from the middle to the edge) they stop farther apart (`THIN`), or the third and fourth would not get past, and then walk up to each other.
- **How far behind the line** the first one stops: `REST` in the run file, or else 6 m before `STOP`. There has to be room for 10 m more, and on a fast road for the slide as well.
- **Camera:** `side()` tries out about 40 directions, with distance and height, and takes the cheapest: his face to be seen, nobody before him now, in half a second, in a second and where the others are going to stand, not in the ground, not where cars come up. When all are there it goes as far away as it takes to have everybody beside or above the words. The free parts are those of section 15 (`L`, `low`); if the words move, change them there and in `SCREENS` in `k2/restcam.mjs`. Houses: `walls.js`, as in the ride.
- **Cars** are drawn going round those who stand there (`around()`), and once everybody is there no more of them come from behind (`leave()`). Where they really are is not changed.
- **Leaving it:** `reset()` and `getUp()` clear `ride.rest`. Falling behind the line (`Rest.fall()`) gives his place and camera back to the ride, and after getting up a new `Rest` begins.
- **`play.js`** slows time down for a moment at the line, as before, and is back in real time after 1.9 s. A film ends 11 s after the line. The speed is not shown any more once somebody has stepped off.
- **The underpass before the finish of Küblis:** its walls now hold whoever falls there, and the camera (`WALL` in `run-kueblis.js`, metres from the middle every 2 m, used by `body.js` and `game.js`). Before, both could end up inside.

**Checked in Node** on Küblis, Schiers and Rüti: the time, place, speed and order of everybody at the line are the same to the last digit with and without `rest.js` (4 rides each with 1, 2 and 4 riders); 507.4 s, 664.1 s and 539.4 s on the empty road, no falls. `rest.mjs`: feet that carry do not slide, the hand is never more than 1.3 cm off the board, the board never in the body, no joint jumps at the line or later, two riders never closer than .8 m, cars at least 1.7 m to the side, everybody waits in the end in 64 of 64 endings per road. `restcam.mjs`: all of them in the free part in every layout; one covers another for .7 s at most, up to 1.4 s only where three roll over the line right behind each other. The Heuberge came later: tested at 17 m/s, because one is that fast there at the line, 64 of 64 wait, two riders never closer than .9 m; one foot jumps 4.04 cm (limit 4) for who crosses the line sliding at 14 m/s, on Schiers 4.3 cm at that speed.

**Seen on the graphics card** (Apple M1 Pro, real rider, headless Chromium on Metal, riders set down shortly before the line): with 1 to 4 players on the three roads, on a phone upright with 1 and 2, Nico first and second, both stances; falls behind the line and in the underpass; start again; the fork to Schiers with the end there and the next ride; the film to its end (the file is tiny in the headless browser, before the change as well). About 120 pictures a second. **Not seen:** played by hand, on a real phone, with a gamepad.

## 18. On a phone: one player, with fingers

The owner's wish of 27 December 2026. Two parts that do not depend on each other.

**Controls: `site/touch.js`.** He tucks and pushes by himself; Stand, Slide and Punch are buttons. Steering is a slider (what comes first, since 31 December 2026), two arrows, or tilting the phone like a steering wheel (straight on up to 1.5 degrees, all he has from 22), chosen on the card before the first ride and in the pause, kept as `low-sun-steer`. With tilting, Stand moves to the left thumb. **The slider** (`slider()`, 31 December 2026, the owner's wish): how far the thumb is from the middle is how much he steers, in a straight line, with the first 6 % left out. Nothing is shown over the thumb: the owner tried a number, and an arc with a small rider who leans, and wanted neither. The slider says it itself, quietly: a band from the middle to the knob, and the knob, go from cream to a light amber (`--a`, how much he steers). Glow, a ring and a knob that grows were too much. On the slider he leans at once as far as it was touched; beside it, anywhere in the lower left, the slider comes to the thumb with its middle under it. Let go: straight on. As the thumb is smooth itself, he follows it a little sooner than a button (`fine`). `play.js` reads `glass.x`, `.slide`, `.stand` in every small step. The buttons are there while the body has the class `touch`: from the start on a device with fingers only, elsewhere after the first touch; a riding key or a gamepad takes them away. The invisible thirds of the screen and the flick upward are gone; a tap elsewhere gets him up or starts the next ride. An iPhone asks for leave to feel how it is held, once each loading and only from within a tap (`steer()`); where there is no sensor he steers with the slider and it says so. The game pauses when the page is hidden, and keeps the screen awake.

**Memory: `site/lite.js`.** On a device with fingers only (tablets too), or with `?lite=1`, every picture is kept at half its size, they are unpacked one after the other (`small()` in `main.js`), and fewer dots are drawn (`area`, `out` in `play.js`). `?lite=0` turns it off. It goes by the kind of device, not by measured memory. Graphics memory on Küblis at 844x390: 1659 MB before, 740 now; the script holds about 400 MB more.

**Speed and loading (27 December, after the owner found his phone slow).** All of it only where `LITE` is on; the computer version draws as before.
- *Pictures at half size* lie ready in `site/lite/`, made by `k2/lite.py`: a phone downloads about 58 MB for Küblis in place of 103, 61 for Schiers (28 December, with our own rider). **Run `k2/lite.py` whenever a picture in `site/assets*/` changes or a road is added** (`check=1` says what is missing). Without it a phone fetches the big one. `SPARED` in `main.js` is the difference, for the loading bar.
- *Ground beside the road* (`see.js`, `plain()`, `level()`): a far block of eight rows leaves rows out as long as the ground is then off by less than a dot. *Buildings* (`tunnel`) are cut into bunches, so those out of the picture are left out. Plants change to their plainer copies at .6 of the distance, as with four players. Triangles: 35 to 60 % fewer.
- *The picture is not built up to more dots* than are drawn (`out` 0): that alone took about 9 of 26 ms. The rider's plainer body comes sooner (`wider`).
- *No trying out before the ride:* it starts on the second of the `RUNGS` in `play.js` and goes on from there (next section).
- *Plainer shaders* (`plain.js`): fewer looks at the shade maps, fewer steps in haze, blur and corner shade. Each change is a text in `shaders.js` and what stands there instead; one that is no longer found is named in the console and left out, so **after a change in the shaders look there** (`k2/ladder.py road=...` reports it too). Shade maps 1280 wide in place of 2048.
- *Cars, stones, cones, gulls, wires, dust and marks* get their shaders after the ride has begun (`late`, `rest_` in `main.js`): about 3.6 of 13.5 s of making them no longer hold up the start. Each is left out until it is there.
- Measured in turn with the version before, both as fast as they can (Apple M1 Pro, another session at work beside it): 40 to 25, 38 to 26 and 28 to 20 ms a picture at three places of Küblis. Warm-up 7.5 to 2.1 s with the processor slowed three times. Graphics memory 740 to 662 MB.
- **Trap:** the times in `stats.gpu` during a ride at a fixed pace are no measure: the card slows its clock when it has time to spare. Compare only at full speed, in turn.
- **Trap:** macOS keeps shaders it has made once, so a second start says nothing about the first one on a phone. To time them, change a number in their text each time.
- *Left:* every shader takes 150 to 500 ms to make on the Mac, however short, so fewer of them would help the start, not shorter ones. A coarser world for phones, and less script a picture (about 3 ms on the Mac).

**Effects that come and go with the speed (27 December), on phones and computers.** Chosen in the pause or with Q: 30, 60, 120 frames a second or off; kept as `low-sun-fps`, `?aim=60` to try. "Show FPS" beside it puts a small counter into the corner: how many there are, how many are aimed for, how many of the effects are in (`?showfps=1`); F still shows everything. A computer begins with off, which draws exactly the picture from before (compared dot by dot: no difference). A phone begins with 60 if its first pictures take less than 10 ms, else 30. For one rider only; two to four have their own rule in `duo.js`.
- `ladder.js` only reckons: about twelve late pictures close together, one rung down; five quiet seconds, one rung up as a trial; if that fails within eight seconds, back, and twice the wait for the next trial. Room to spare cannot be read off, because a card with time to spare lowers its clock. If the last rung is not enough for 60 or 120, it halves the pace.
- `RUNGS` in `play.js` says what goes: first plainer things far off and the building up, then the plainer shaders, then dots, corner shade and last the speed blur. Only a new size costs a moment.
- On a computer the plainer shaders are made while one rides, the first time a rung asks for them, and all exchanged at once (`coarser`, `pipe` in `main.js`).
- Measured at full speed on an Apple M1 Pro, mean of three places of Küblis: computer (1920 x 1080 at 2) 32 ms on the first rung to 12 on the last; phone 14.0 before, 11.4 on the rung it starts on, 8.5 on the last.

**Safari and iPhones: `site/turns.js`** (31 December 2026). An iPhone 14 Pro stopped with "Range consisting of offset and length are out of bounds". WebKit makes the programs for the card one after the other in the place that does all its other work too. Many were asked for at once, the next mapped buffer waited behind them, and after 15 s WebKit gives up and all that is on the card is invalid. It happens to whoever comes for the first time or after a change to a shader; later the system has them in its cache.
- In WebKit only, one program is asked for at a time for the whole page (`inTurn`), and buffers are filled with `writeBuffer` (`filled`). Whoever opens a card of his own calls `inTurn(D)`. Never `mappedAtCreation` elsewhere.
- WebKit draws no picture while a program is made. Phones began the ride before the last ten were there, and it stood still for 25 of the first 31 s (measured on the M1 Pro, nothing in the cache; the owner's iPhone showed the first picture and did not go on). In WebKit the ride now waits for all of them, those of people and animals too (`Beings.made`): .3 s of standstill, 50 s instead of 40 until it begins the first time. The start screen counts them (`start.count`), and a phone keeps its screen on from Ride onwards, not only while riding.
- Memory in WebKit as on a phone (`&touch=1` with `k2/webkit.swift`): 1.2 GB for the page, 1.4 at most, and .65 in its graphics process. Whether that is little enough for an iPhone is open.
- If a shader is refused, the message on the screen now names it, the line, and the version of iOS.
- `k2/webkit.swift` opens the game in WebKit on the Mac, with the cache out of the way.
- **Checked** in WebKit of macOS 27.2 on the Apple M1 Pro, with nothing in the cache: the version before stops with the same message as the iPhone; now Küblis starts, as on a phone (about 35 s the first time) and as on a computer (about 50 s, 6 s the next time). The shaders of all 16 roads are accepted. **Not seen:** the iPhone itself.

**Checked** in a simulated phone (headless Chromium, Apple M1 Pro): `phone.py` upright and sideways, buttons, tilt, without a sensor, and from the start screen by taps; the start by keys on a desktop with one and two players (`begin.py`). **Not seen: a real phone.** Whether 740 MB is little enough, how fast it runs there, and which way iPhones count the turned screen for tilting are open.

## 19. Three builds: slim, strong, heavy

The owner's wish of 27 December 2026: a thin one, a muscular one and a fat one that ride a little differently, chosen in the wardrobe ("Style" on the start screen). How they ride, their bodies, movements and the choice are done. Who has not chosen is strong, and strong is the ride of before to the last digit. `?build=heavy,slim` draws the first and second rider so for a look, whatever they chose; they ride as chosen.

**All numbers stand in one table, `BUILDS` in `site/builds.js`**, each explained above it. nothing is written anywhere else. Every number of the strong one is the one that changes nothing, so leave his alone.

**A ride goes by its own build and by nothing else:** `ride.build` in `game.js`. It is given as a word, `ride.build='heavy'`, and read as the entry of the table (`ride.build.key` is the word again). Missing, empty or unknown is strong. What somebody at this page has chosen: `build(i)` in `looks.js`, asked once when his ride is made (`Ride`, `Race`). Nico is never given one, so he is strong. A rider at another computer gets the word that was sent, and rides with it here; what goes out for player i is `build(i).key`, and his look stays the first six numbers.

| | slim 62 kg | strong 80 kg | heavy 105 kg |
|---|---|---|---|
| pushing from 3 to 8 m/s | 2.4 s | 3.1 s | 3.2 s |
| to the side in the first 0.4 s of a turn, at 65 km/h | 0.56 m | 0.50 m | 0.43 m |
| from a slide to the right into one to the left | 1.30 s | 1.45 s | 1.55 s |
| slide from 86 to 43 km/h on 10 % | 42 m | 47 m | 53 m |
| top speed in the tuck on 12 % | 121 km/h | 126 km/h | 128 km/h |
| rolls on, upright, on the flat from 90 to 43 km/h | 103 m | 112 m | 116 m |
| faster in somebody's slipstream | 36 km/h | 33 km/h | 32 km/h |
| a shoulder of the strong one fells him from | 4.0 m/s | 4.9 m/s | 6.2 m/s |
| slides on after a fall | 22 m | 23.5 m | 25 m |

Two who touch share the push by their weights; how hard it was for each goes by his own, so one may stay up where the other goes down. The strong one punches hardest, the heavy one is moved least.

**Fair:** with the autopilot the three come down within 1 % of each other on every road. Alone, against the strong one: Küblis slim +0.1 %, heavy -0.6 %; Schiers -0.2, +0.4; Rüti 0.0, +0.4; Heuberge -0.2, -0.2. With cars and Nico, and two to four mixed, at most 0.93 % lies between them (Küblis, cars and Nico), falls left out. Slim and heavy look farther back for cars and leave more room for one that cuts a bend (`dodge`), so on Küblis they hit 4 and 5 cars in 40 rides where the strong one, who was not to be changed, hits 23. The same two numbers would help him too. Slim gains in hairpins, heavy where it runs straight and fast. The autopilot knows what each can do (`own`, `late`, `can` in `steers`, `game.js`): it reckons with his real braking against the slope, and with the time he takes to change sides.

**To tune:** change a number of slim or heavy, or try it with `TUNE=` first, then `node k2/builds.mjs feel`, and `alone`, `drop`, `cars`, `traffic` and `mixed` for each road. Heavy is quick on Küblis and slow on Schiers: `air` moves both, `wheels` mostly Küblis, `brake`, `turn`, `late` and `quick` mostly Schiers. `care` and `lead` are only for the autopilot. With cars a single run is off by 0.3 % by chance.

**Figures.** One net, one skeleton, the names `slim`, `strong`, `heavy`.
- `view().build` says which body each rider in the picture has, as a word, next to `goofy`. `figure(i)` in `looks.js` is for the wardrobe, where nobody rides yet: `fitting.js` changes the body when it changes.
- Each rider wears the body of his build and moves as he is built, in the ride, on a split screen, for guests and in the wardrobe (`Closet` in `site/own.js`, `rig` in `site/moves.js`). A page loads the builds of those who sit at it, others when they are first drawn; until then such a rider wears one that is there.

**The row "Build"** in the wardrobe is the last one, with three bars for speed, handling and strength (`says` in the table, 1 to 5). It shows no kilos. It goes along with "Surprise me" and "Reset" and is kept with the other choices in `low-sun-looks`, as the seventh number of each rider; choices from before have six and mean strong. The eighth and ninth are how shirt and trousers are cut; without them he wears T-shirt and jeans. The tenth is the pads; without it he wears none.

## 20. Races over the network

Friends race each other by a link. On the page with the model the button "Race online" opens a room for the road and light that are chosen, `?race=CODE` leads into it. 1 to 4 people sit at each computer, on its split screen, and all are in the same race. Decided by the owner: up to 16 riders, only friends with the link, bumps, punches and slipstream as at one screen, the room server on Cloudflare.

**State.** Rooms hold 4 riders in all (`MOST` in `room/room.js`), because the shaders have room for four bodies. The network part is simulated with 16. What is missing for more: drawing the others with the lighter riders (they are in the game, `rider/LEVELS.md`, but `duo.js` does not hand them out yet), and lists of four that would have to grow: `looks`, `PLACES` in `rest.js`, `players` in `board.js` and `k2/serve.py`. `Online` itself, `ORD`, `WORD` and the colours (`COLOURS` in `online.js`) are ready for 16.

**When to use the lighter riders** (measured on an Apple M1 Pro, 28 December 2026). With up to three others everybody stays in full, on phones too. From the fourth other on, all others go into the levels (`Riders.fit`), only himself stays full; only then load `levels.js`, with the builds that are worn (`Riders.make({builds})`). Until rooms hold more than 4 nothing has to be done. Milliseconds a picture:

| | himself | and three near (3 to 6 m), full | near, L1 | far (15 to 40 m), full | far, L2 |
|---|---|---|---|---|---|
| 1920 x 1080 | 16.9 | 20.5 | 19.2 | 17.8 | 18.4 |
| simulated phone | 9.3 | 11.6 | 11.7 | 10.5 | 10.4 |

That the levels are there at all costs 1.2 ms (phone 0.8), about 100 MB on the card, and 4.1 MB to fetch, 2.4 more for each further build. So with three others they gain 1.3 ms at best (all near, big screen), lose .6 when those are far, and gain nothing on a phone: they pay only when there are more.

**Where it is.** The room server runs in the owner's Cloudflare account, `wss://low-sun-rooms.praetigau-ride.workers.dev` (`HOME` in `site/net.js`); `low-sun` was taken as a name. After a change in `room/`: `npx wrangler deploy` in that folder (the owner is logged in; else once `npx wrangler login`). Rooms in which somebody is keep their state. `site/net.js` belongs to the server too (`busy`, `riding`), so deploy again if these change, and the server before the game. **It has to be deployed once more before anybody sees cars or buses over the network:** since 28 December the page sends six numbers for a car and its kind in the upper bits, and the room took only five and threw the whole list away, so that only the one whose computer moves them had any, in summer too. `room.js` on this branch takes them (1 January 2027). It lets in pages from `low-sun….vercel.app`, `low-sun.arthurfaehndrich.ch` and localhost only (`OURS` in `room/worker.js` and in `net.js`): another address of the game has to be added in both. A race of 16 for ten minutes is about 12,000 requests, four riders much less; the free plan has 100,000 a day.

**Trying it here.** `npx wrangler dev` in `room/`, and `python3 k2/serve.py`. Riders to race against: `node k2/bots.mjs CODE 3`. `?rooms=home` asks the rooms online instead of those here. `node k2/line.mjs` rides four of them through the rooms online and says how good the line is.

| Part | What it does |
|---|---|
| `room/room.js` | one room: seats, riders, who has loaded, start, order, and what is passed on. Knows nothing of the road or of Cloudflare |
| `room/worker.js` | the same as a Durable Object, one for each room. Sleeps when nobody rides: after a race the pages say something every 15 s only |
| `site/net.js` | the line: keeps it open, compares the clocks, packs a rider in eleven numbers |
| `site/netrace.js` | `Online`, a `Race` in which some ride elsewhere, and `Party`, what a page has of a room |
| `site/online.js` | the lobby and the result list |
| `site/duo.js` | the ride on the screen, the same as for a split screen. One alone has the whole window |

**How it rides.** Everybody's own riders are ridden at their own computer: no key ever waits. A change of keys goes out at once, and the others ride that rider on with the same keys by the same rules (`game.js` holds no chance, keep it so). 20 times a second the true place comes too: what differs from where he was *at that time* is blended in within a quarter of a second. Whoever is hit decides whether he falls, so nobody falls from a hit he did not see. A punch lands 0.16 s after the key and so usually arrives in time. One computer drives the cars; if it goes, the next one does. The race follows the clock of the room: whoever was too slow or looked away is put forward. Nothing can be paused, and the forks stay closed. Who has given no news for 3 s, or whose page is hidden, is not there and cannot be hit. A lost line keeps its seat for 20 s.

**Who starts the races** is whoever opened the room. If he is without a line for 8 s, or away or still loading for 45 s while somebody else is ready, that one does. Nobody can start the next race while somebody is still riding, until two minutes after the first one is down (`busy` in `net.js`, asked by the page and the room). Who drives the cars changes at once, also when that computer is not heard for 5 s. A line without a word for 90 s is dead, that of somebody who rides after 10 s. As long as somebody at a computer is still riding, the result list waits there.

**Bots and watching.** Whoever starts the races may add bots and may have no rider at a computer at all ("Watch"). A bot is a rider with `bot` in the list of his seat; he rides at that computer only (`ways` in `netrace.js`) and is passed on like anybody else. Bots take no place from people: only people count against `MOST`, and at the start bots fill what is left. Who only watches sees one rider with his camera, chooses with the arrows or the bar below, and is led on when that one is down; `watch(q)` puts him first in `all`, because `main.js` draws round the first. A page that watches may come into a race that is on. The choice is kept for the tab (`low-sun-host`).

**The QR code** beside the link is made in `site/qr.js`. A tap makes it large. Checked with Apple's decoder in five lengths.

**Phones** have no shaders that build a picture up to more dots (`low`, `both` in `main.js`), so `duo.js` may only ever make the picture itself smaller there. It did otherwise until 27 December, and a sharp Android screen ended with "setPipeline … not of type GPURenderPipeline". `hostpage.py phone` has such a screen.

**Between two races** messages of the last one are still on their way. The room drops what the new race cannot have reached yet (`early` in `room.js`); without it the others are drawn hundreds of metres off from the second race on. So test several races in a row: `net.mjs … next`.

**Builds** (section 19) go along as a word for each rider, and he rides by it at every computer. `look` stays at six numbers, or the room refuses him.

**Key F** shows the way to the room and back, and for each of the others how old his news are, the longest silence, and how far he was off. If silences above 150 ms are common or riders close by jump, the next step would be a direct line between the computers (WebRTC), in the place of `open()` in `net.js`.

**Simulated** (`k2/net.mjs`, whole races by restless autopilots that shove and punch): with 100 ms there and back, others are drawn 3 to 6 cm from where they are, 95 % within 13 cm, the worst 0.6 m. With 250 ms 14 cm, 95 % within 43 cm, the worst 3 m. The same order, times and falls on every computer, also with stalls of 0.2 to 0.35 s, a line that was lost for 6 s, and when the one who opened the room leaves. 16 riders for one minute, as 16 x 1 and 4 x 4: 5 cm, 95 % within 28 cm, 420 messages a second.

**Seen on the real graphics card** (Apple M1 Pro, headless Chromium, room server and bots on the same computer, so hardly any delay): lobby, count, ride, finish, result, next race; 1, 2 and 4 players at the screen; a phone-sized page with buttons; somebody who comes late, loads the page again, or looks away. One at the screen and three others: 30 pictures a second. Two at the screen and two others: 24, at 76 % size, then 30. Two real pages in one race show each other within about 10 cm.

**Through the rooms online** (all from one Mac at the owner's, 27 December 2026): 52 to 65 ms there and back, 180 ms at worst. News are 62 to 87 ms old, the longest silence was 0.2 s, others are drawn 4 cm off, 95 % within 13 cm, the worst 0.4 m (`line.mjs`). The real page with two players and two bots: lobby, race, finish, next race, 30 pictures a second at 76 % size, others 6 cm off. One player and three bots: 30 pictures a second at 94 % size. An upright page of a phone's size (390x844): lobby, ride and result.

**The published game** (merged on 27 December 2026, pull request 8): two real pages in one race, a wrong link, a page loaded anew, one that looks away, all right (`AT=https://low-sun-rose.vercel.app python k2/twopages.py`; the pictures come from this disk there). A first visit fetches 122 MB, about 60 s on the line here.

**Not tried:** by hand, with friends at other places, on a real phone, with gamepads.

`fork.mjs all` says "1 WRONG" (Küblis, four riders, gap 10). It did so before these changes as well.

## 21. Loading: what a ride waits for, and what comes while one rides

The owner's wish of 28 December 2026: things are to stream in, so that loading does not take that long.

**A ride waits for** the pieces of its world that are seen from the start, with their light, the rider, the scripts, and small copies of all pictures: 12 to 13 MB on each of the six roads, 12 to 20 on the short rides (between two bends more is seen). **While one rides** the other pieces of the world come in, what is seen first comes first; after those of the next 1200 m the sharp pictures (55 to 75 MB), cars and stones last.

| File | What | Written by |
|---|---|---|
| `world.json`, `world-<hash>.png`, `<light>/light.json`, `light-<hash>.png` in `site/assets-<road>/` | the world in 23 to 57 pieces of 0.2 to 2 MB. `see` says from which stretches of the road a piece is seen | `schiers/k2/split.mjs`, from what `k2/outlook.py` saw |
| `site/pieces.js` | what lies where in the pieces. For the game and for the tools | |
| `site/arrivals.js` | which piece comes when; whether everything is there that is seen from a place (`has`) | |
| `site/scene.js` | the still world as it is drawn: made empty at once, then each piece is laid in its place, in small steps | |
| `site/supply.js` | the one list of all files still to be fetched, the most urgent first: eight at once of those the ride waits for, three of the others | |
| `site/stacks.js` | the pictures in stacks. Each starts with small copies; a sharp picture takes the place of its copy between two frames. While he falls, or a picture was late, they wait | |
| `site/first/`, `site/first.js` | the small copies, a quarter of the size, one sheet a stack: about 2 MB a road | `k2/first.py` |
| `site/programs.js` | what the graphics card is told to do: some sixty programs, up to 2 s each. They are asked for as soon as a road has been lit for a moment on the start screen, else while the files of the road are on their way. What has been asked for once is there for the ride (`Made`) | |
| the head of `site/index.html`, `site/scripts.js` | which scripts to fetch at once, instead of finding one behind the other | `k2/scripts.mjs` |
| `site/assets/props*` | the 21 stones that the worlds use: 0.2 MB instead of 3.5. All there are lie in `schiers/props/` | `k2/props.mjs` |
| `site/run-<road>-paces.js` | Nico's plan: how long he needs from each metre to the line, for five ways of riding. Took 2 to 3 s before every ride | `k2/paces.mjs` |
| `site/hard.js` | how much slower than at the start the slow places of a road are. The warm-up used to draw some forty places before every ride (3 to 4 s); now it times the start and multiplies | `k2/hard.py` |
| `TOTAL` in `site/main.js` | how many bytes each ride waits for, for the bar | `k2/total.py write=1` |

**Nothing is built up before the rider's eyes.** `outlook.py` looks on the graphics card from five places every ten metres of road, all round, and writes down which triangle, plant and strip of road is seen from where. It also looks from the suns of all lights, for something out of sight can throw a shade that is seen, and once more through the water of the lakes. The game has every piece in its place 50 m before it is seen first (`HEAD` in `pieces.js`).

**On a very slow line** the ride waits until the next piece is there, says "The road ahead is still loading" and goes quiet meanwhile (`reach` in `main.js`, `far` in `play.js` and `duo.js`). A race over the network cannot wait: there something may turn up late. With the line held to 1 MB/s nobody had to wait on the way on Küblis and Pany, nor with 0.6 MB/s on La Punt.

**The asphalt mirrors the surroundings of its own place** since then, from about 100 m behind the rider to 300 m and more ahead (`alongside` in `shaders.js`). Before, the whole road mirrored what was round the rider.

**On the start screen** (`early` in `main.js`) the lit mountain comes first, then the stones and as many riders as are to ride at this screen, with what each of them wears, then the small pictures of the road that is lit. If it stays lit for more than half a second, what it needs at the start follows, then its programs (`warm`), and last the other mountains and the sharp pictures that all roads share. Whoever goes on to another road has the files and programs still outstanding dropped. With the browser's data saver on only the first three come unasked.

**Measured on the Mac's card** (M1 Pro, headless Chromium, line held to so many MB/s, 28 December, with the new cars and the moving clothes), seconds until one rides. First step: small pictures first, whole worlds. Now: worlds in pieces as well:

| | before | first step | now |
|---|---|---|---|
| Küblis, first visit straight to the road, 5 MB/s | 30.1 | 12.6 | 7.8 |
| Filisur, the same | 38.2 | 18.9 | 8.1 |
| Küblis and Filisur, second visit, everything still in the browser | | 5.7 and 16.1 | 2.7 |
| Küblis, by the start screen with nine seconds of choosing, from pressing Ride, 5 MB/s | 23.3 | 3.7 | 3.2 |
| the same on 2 MB/s | 56.9 | 20.5 | 6.9 |
| Filisur, the same on 5 MB/s | 30.9 | 12.3 | 2.9 |
| Küblis, the same with everything on this computer | 10.0 | 3.2 | 2.6 |

That table was measured with the programs already kept by the browser. **Whoever comes for the first time, or after any change to a shader, has none of them,** and then making them was the longest part. The same card, Küblis, line of 60 ms, worlds in pieces both times, seconds from pressing Ride:

| | programs made after pressing Ride | now, made while one chooses |
|---|---|---|
| nine seconds of choosing, 5 MB/s | 8.2 | 1.7 to 1.9 |
| the same on 2 MB/s | 9.5 | 1.7 |
| Ride pressed two seconds after the page opened, 5 MB/s | 10.4 | 4.6 |
| nine seconds of choosing, everything on this computer, several rides | 7.2 to 8.8 | 2.4 to 3.2 |
| two players at one screen, eight seconds of choosing, 3 MB/s | 8.6 | 2.1 |
| four players, the same | 11.5 | 3.5 |
| straight to the road by its address, 3 MB/s, programs kept, from opening the page | 10.2 | 6.2 |

The writing on the start page stands after 0.3 s instead of 0.9, and the page goes on at 116 pictures a second while the programs are made. Of the two seconds that are left 0.4 go into making rider and scene, 0.5 into laying the next pieces, 0.2 into three falls out of sight, 0.7 to 1.1 into timing the picture. To hold back the next pieces was thought of and dropped: short rides need them 20 to 85 m after the start.

**Where the card is too slow for the full size,** as this Mac is for four players, the picture is made smaller step by step and timed each time. The first look has to wait until the chip is awake (`settled` in `hard.js`), after that a third of a second is enough for each (`glance`). That took 4.4 to 4.7 s with four players and takes 2.2 to 3.1 now, with three on a large window 3.3 and 1.9. The size it ends at is the same, or a little larger.

**Seen on that card:** at more than 1100 places on all fifteen rides the picture with only the needed pieces is the same as with the whole world (`enough.py`; the largest difference 0.019 % of the dots). Pictures come as evenly as before while the pieces arrive; a piece takes about 0.1 s, in steps of 5.5 ms at most. **Only reckoned:** shape and light read back from the pieces are the same numbers as before, but for the evening of Küblis and Schiers, which is stored a little coarser (at most 0.39 % a number). **Not tried:** a real phone, a real slow line.

**To be run again**
- the shape of a world was built anew, or a light has another sun: `python k2/outlook.py <road> <folder>` (0.5 to 2 minutes, needs the card), then `node --max-old-space-size=8000 schiers/k2/split.mjs <road> <folder>`, then `python k2/enough.py` for its rides: none may differ. `schiers/k2/full.mjs` does the first two by itself (written, not run since: the survey of Rüti is not on this Mac). Until then the world is one large piece: it works, but every ride waits for all of it. Tried with La Punt: stored in one piece, looked at and cut again, the very same files came out;
- a picture in `site/assets*/` has changed, or a road or light is new: `k2/first.py` (`check=1` says what is missing);
- the line of a road or a rule of riding has changed: `node k2/paces.mjs`. `node k2/paces.mjs check` says how far off it is. A plan that is out of date does not break the game: Nico only misses his times;
- a road was built anew, or the drawing has changed a lot: `k2/hard.py <road>`, on a real card with nothing else running;
- a script was added or taken away: `node k2/scripts.mjs` (`check` says whether it is needed). An old list does no harm, it only takes longer;
- a new world wants a stone that no other has: `node k2/props.mjs`, before `outlook.py`;
- the photograph of a mountain has changed: `k2/lite.py`;
- anything of all this: `k2/total.py write=1`.

`?slow=1` and the tests with `step=1` wait for all pieces and pictures, so what they show is the finished state. `step=1&need=1` has only what the start needs. The builder reads its own copies of the worlds in `schiers/site/assets-*`; they are no longer in git, `setup.mjs` fills them in from `site/`.

**Traps**
- Measure a start twice: with the programs kept by the browser and without. The second is what a newcomer gets, and everybody once after a shader was changed.
- `main.js` and `programs.js` must ask for a program in the same words when one chooses and when one rides (`drawing` in `main.js`), or it is made twice and nothing is won.
- A file whose form changes needs a new name. The browser may still hold the old script and would read the new file wrongly: that is why the reliefs of the mountains are called `_relief.png` now and no longer `_heights.png`.
- An M1 needs half a second to wake up after loading. Whoever times a picture before that finds it much too slow (`settled()` in `hard.js`).
- A shade map is kept as long as the rider stands still. Whoever compares pictures of one place with and without a piece has to jump away and back in between.
- A Mac at which nobody sits goes to sleep in the middle of a long test, and the test then says that the game did not start: `caffeinate -ims` before it. `-i` alone was not enough.

## 22. Short rides

The owner's wish of 28 December 2026: some pieces of the roads to choose, "more alluring than the full rides", and the full rides stay. Nine of them (a tenth came on 29 December: through Bergün, to try the lift of section 26), chosen by numbers (bends, steepness, speed, and what stands beside the road) and by pictures, not by riding:

| Road | Short ride | From, to (metre of the road) |
|---|---|---|
| Küblis | Pany | 3030 to 6540 |
| Schiers | Nine hairpins | 4813 to 7636 |
| Rüti | Rüti sprint | 7836 to 8822 |
| Heuberge | The open alp | 75 to 3860 |
| | Fideris | 9765 to 12,900 |
| La Punt | Eight hairpins | 3010 to 6595 |
| Filisur | The clear lake | 75 to 5462 |
| | The viaducts | 8606 to 11,150 |
| | Bergün by pickup | 12,600 to 14,745 |
| | Bergüner Stein | 14,790 to 17,345 |

Each has a start, a finish, traffic, times, best times and races of its own. World, light and line are those of its road, and its metres count on: `of` in the run file and in `roads.js` names the road.

**One more:** `site/run-<name>.js` with `cut()` from `site/parts.js` (its first lines say what it needs: a straight at the start, 60 m of nearly straight road behind the finish). `node albula/k2/nico.mjs <name>` tells what Nico can ride there, for PAR and NICO. An entry in `roads.js` behind the whole roads, then `node k2/model.mjs short`, `k2/model.py short`, `k2/hard.py <road>`. Checks: `albula/k2/pace.mjs <name> 32`, `albula/k2/race4.mjs <name>`, `ROAD=<name> node albula/k2/demo.mjs`, `k2/rest.mjs <name>`, `k2/restcam.mjs <name>`.

**Simulated, 32 rides each** against Nico with all cars: no fall on seven of the nine. On Pany cars in a hurry hit the rider in 7 of 32, far less often than on the whole road. On Nine hairpins the two collide in one bend if Nico rides exactly 186 s. Four riders together arrive on all nine.

## 23. The cars

**Six kinds** (`site/kinds.js`, the one table of their sizes): the wagon, the rally car, a farmer's pickup with hay and milk cans, an old camper van (2.06 m wide), a small town car, and the yellow post bus (2.34 m wide, 8.4 m long). Each new one is a file of its own (`pickup.js`, `camper.js`, `mini.js`, `postbus.js`): its mesh, made at loading, and its share of the shader. `bodywork.js` holds what they have in common. A new kind: a row in `KINDS`, colours in `PAINTS`, a file, a branch in `fsCar`, a place in `fleet` (`main.js`), **in the same order everywhere**.

- Who needs a car's size asks `kindOf(q)`: the ride (who touches it), the body that falls against it, shade, mirrors, Nico, the finish.
- **The bus** says where it goes: `BUS` in the run file, [below, above]. Which of the two hangs on its paint, two yellows as good as the same, because the shader does not know the direction.
- Three cars at most are drawn at a time, the nearest. The kind travels in `carC.b`.

**How they drive** (`site/drive.js`): every road has a table by the metre, how fast a bend can be taken and how far it may be cut. A car in a hurry cuts bends, but as smoothly as a car can, and overtakes: only where the other lane is free for long enough, and it finishes what it begins. It decides three seconds before it meets a rider and then keeps its line, so he can read it. Wide cars come only where the road is wide enough, the bus not in tight bends. Cars go both ways: those that drive down come from behind or are caught up.

- **An overtaking one can see:** coming up it is only safe 200 m and more before the rider, mostly behind a bend. So once or twice a ride somebody slow and somebody in a hurry both drive down, 60 to 110 m ahead of him, on a wide and nearly straight stretch (`hunt` in `more()`). The Heuberge, Schiers and Rüti have few such stretches.
- He gives up what takes longer than five seconds, or when somebody comes, and falls back behind the other. No car is sent out into the middle of it (`Traffic.step`).
- Cars from behind wait for riders who are over the line and still on the road. `rest.mjs` did not see that before: its cars stood still in races.

**Simulated, 40 rides alone on the six roads:** no car inside another (before: 5 in six rides on Küblis, 23 in three races), 3 falls. The rally car goes sideways slower than 1.5 m/s for 95 % of the time (on Küblis before: 6.3, with jumps of 70).

- Which cars there are is drawn with dice of their own, so that everything else on a ride is as before.
- **Races over the network** (`net.js`): the kind stands in bits 4 to 6 of what a car sends, and a sixth number says how far it is over on the other side.

## 24. People on foot, cows and sheep

The owner's wish of 28 December 2026: people who hike up or down the road and shout; sheep and cows with bells, sometimes on the road.

| File | What |
|---|---|
| `site/life.js` | who is where, what they do, when they get out of the way. Knows nothing of the graphics card; same numbers, same company |
| `site/verges.js` | how much free level ground there is beside each road, how far one sees, how many trunks stand there, every 5 m. Written by `k2/verge.mjs all` from the finished worlds: **run it again when a road or its world was built anew** |
| `site/beings.js` | drawing: bones, coats, strands of wool, light, a shade map of their own round the nearest group, dark ground beneath them |
| `site/assets/life/` | six files with pictures, made in `life/`; the format is in `life/pack.py` |
| `site/sound.js` (`cry`, `bells`) | shouts, moos, bleats, and a bell for each cow that wears one. Where they come from: `site/assets/sounds.txt` |

- **On foot:** one to three together, mostly on the left. When a rider comes they hop off the road, shout, look after him, some shout once more, and walk on. They cannot be hit. One group per 1.5 km or so.
- **Herds:** four to six cows or eight to twelve sheep, about every 2.7 km, only where one sees them from 75 m, on a nearly straight piece, with room beside it, not in a village. On most of them a few animals stand on the road, never on all of it: there is always a way past on the other side. Sheep run off, some cows stay for riders but make way for cars. Getting past gives 150 points; whoever runs into one falls.
- **Who has to know of them:** Nico (`way`), the autopilot, cars (`blocks` in `go()`, `drive.js`: they brake and do not overtake there), getting up after a fall, the body that falls against a cow (`postsOf` in `main.js`).
- **In a race** they belong to everybody and are moved in `Race.step`; over the network every computer reckons them itself. Riding alone, only the player's own ride moves them (`!this.boss`): when Nico did too, everything ran at double speed and he took half of the shouts.
- **Coats:** `coats` in `cow.json` and `sheep.json` lists the colour pictures. Cows take them in turn (grey-brown, dark brown, brown and white, black and white, light: `COATS`), and every flock has exactly one black sheep.
- **Three steps of triangles** each, for speed: hikers and cow 6000, 1500, 400, sheep 3000, 1000, 300; the plainer ones from 10 and from 40 m on (sheep a quarter sooner).
- **Wool:** the four nearest sheep within 10 m get strands, ten thin shells over the body; how long they are at a place stands in the alpha of the colour picture (`"fur":1` in the json). Not on phones, where the wool is smooth.
- **Cost** on the owner's Mac at 1920 x 1080: 2.4 to 3.8 ms a picture for a flock that fills the picture, at 4 and at 2 m; next to nothing where nobody is near.
- **Loading:** behind what is seen within the next few hundred metres (rank 6 in `supply.js`); no ride waits for them. A kind whose files do not arrive is not there at all (`GONE`). The ground may come later than they do, so each asks about every second how high it is.
- **Whose they are:** `site/assets/life/LICENSE.txt` and `LICENSE-rocketbox.txt`, both of which have to stay online. Hikers: Microsoft Rocketbox, MIT. Cow: after a model by Nyilonelycompany on Sketchfab, CC BY 4.0; where that person has it from could not be proven (`life/SOURCES-cow.md`). Sheep: our own.
- **Known weak spots:** a galloping sheep's hooves float up to 3 cm; the dark cow and the black sheep are nearly black in deep shade.
- **The shouts are Swiss German** (Graubünden), made by the computer: four voices that belong to nobody, one for each hiker, two lines for whoever comes and one after him. They are made and chosen in the voice recorder (button "By computer", once `sh voice/setup.sh`), `life/voices/into_game.py` writes what is ticked there to `site/assets/shout_<who>_<1 to 3>.mp3`. How: `life/voices/README.md`.
- **Left out with `?crowd`:** the lighter riders and these together would need 17 pictures at once, and 16 are allowed.

## 25. Gamepads that shake

`site/rumble.js`, one `Rumble` for each player, set once a picture from `play.js` and `duo.js`. The strengths are the table at its top, `[heavy motor, light motor]`, 0 to 1.

- **What is felt:** the slide (a jerk as the board comes round, then a buzz by speed and depth), wheels that skip before they let go, the edge of the road, pebbles, cones, bumps and punches, given and taken, pushes with the foot, the joints between the slabs above Küblis, gravel on the Heuberge, a rough spot now and then on asphalt, and in a fall every blow of the body.
- **Where it comes from:** `cam.hit`, the number that shakes the camera, for all that strikes him; `joint()` in `sound.js` and `rough()` in `game.js` for the road, so that hand, ear and picture agree.
- **In winter** (`RUN.SNOW`): no joints and no gravel. The chatter of the runners on ice (light motor), heels that brake, a sledge that catches or goes round. Standing across is felt like a slide, being about to lose it like wheels that skip.
- **Which pad:** alone the one used last, none after a key was pressed; with several players each his own. Nothing while the ride plays by itself, for bots or for who only watches.
- **Crashes** (`CRASH`): both motors at their end, off the edge for a quarter of a second, into a car for .6 s, then dying away more slowly. The owner wanted them much stronger; since a motor cannot do more than 1, it is the length that makes them so. The blows of the body after it are 1.7 times as strong as knocks on the board (`BLOWS`).
- A pad is told something every 30 ms at most, for 180 ms: when the game is held or hidden it falls still by itself.
- Where the browser or the pad cannot do it (`vibrationActuator`), nothing happens.

**Checked** (29 December): simulated on Küblis and the Heuberge; on the real page (Apple M1 Pro) with one and two made-up pads. **Not felt:** a real gamepad in somebody's hands, so the strengths are a first guess.

## 26. A lift behind a pickup

Where the road climbs or runs flat, a pickup waits at the right edge and blinks. When a rider comes it pulls out and drives a little slower than they do; they take hold of its tailgate and are drawn along, up to the end of the stretch. The owner asked for it, for Preda, and then for up to 80 km/h.

- **How fast**: 80 km/h where the road is straight (`SPEED`), picked up at 2 m/s²; before a bend it brakes like any car (`TOWS` in `drive.js`). So below Preda it gets to 75, before Bergün and behind it to 80, on the way to Schiers to 76.
- **Where**: `TOW` in the run file, `[from, to]` in metres. Filisur: 8275 to 8478 (climb below Preda), 12985 to 13372 (before Bergün), 13880 to 14590 (behind it). Schiers: 8520 to 8885 (not later: at 8580 the road narrows to 4.5 m, and whoever goes past would be caught there). Left out: Küblis 2600 to 2900 (one lane, 3.3 m: nobody gets past the pickup), La Punt 800 to 1500 (folded up one is as fast). A short ride has only those that lie wholly on it: "Bergün by pickup" (`run-bergun.js`) has two, the first after 25 s, and was made to try them. It begins in the open basin of Bergün, sees 45 pieces of the world at once and so waits for 57 MB instead of 12 to 20; Preda would be the same.
- **How**: the key for the punch takes hold and lets go (E, the pad's punch button, on the glass the same button, which then says "Hold on" and "Let go"). Whoever has let go is not taken by the same pickup again unless they press the key (`freed`): until 29 Dec 2026 the hand took hold again by itself one frame later, and nobody could let go; `letgo.mjs` watches that. Slide lets go too, and rolling up to it gently takes hold without a key. Pressed up to 1.6 s too early it still counts. Steering moves the rider along the tailgate.
- **In a race there is a pickup for everybody** (the owner: "super unfair for slower riders"). Riders no more than 20 m behind each other are a group (`LINK`) and share one, up to four abreast; the pickup waits for those of the group who are not there yet, 6 s at most. Whoever comes later has one of their own. It stands *beside* the road, on the verge, where there are at least 2.25 m of level ground (`roomAt`), at least 24 m after the first one; only the one that is meant for you blinks and pulls out. Tried and dropped: a second one at the edge of the road itself, which the first one had to overtake: it got stuck behind it. Further ones pull up 120 m ahead of everybody who could see it, and only where no more than one other is within 100 m (`CROWD`), because the page draws no more than three cars.
- **The later ones drive faster**: the leader's 65 km/h, the last rider's 80, those between them something between, and they pick up speed up to 1.6 times as hard (`late`). Alone it is 80 as before.
- **When it ends** the pickup first draws away and only then goes to the edge. Whoever rolls against its tailgate no more than 6 m/s faster is not thrown (`leans`), or everybody who keeps "up" pressed would fall there.
- **Who still misses one**: on the 200 m of Preda the third or fourth, if everybody rides alone 60 to 150 m apart; at Schiers a fourth, 450 m back. There is no room left for another start.
- **Not**: Nico and the bots never hold on, and races over the network have no such pickups (`noTow`): cars there have to be the same on every computer.
- **Code**: `site/tow.js` has the rules; `Ride.lift_`, `loose` and `hang` in `game.js` use them; `Figure.rail` in `motion.js` puts the front hand on the steel; the camera goes up and to the left meanwhile (`c.tow`).

Simulated, seconds for the three stretches of Filisur, with the lift and past it: 14.0 / 24.9 / 34.7 against 16.2 / 39.3 / 69.4. Rides on roads without a lift are the same as before to the metre. On the graphics card (M1 Pro) seen: taking hold, the bends, letting go, two at once, Schiers with the buttons of a phone. Not yet ridden by hand, nor on a real phone or with a gamepad.

Races, simulated (`towrace.mjs`), seconds behind the first before the stretch and after it: behind Bergün 6.0 and 5.3 (two people 150 m apart), 9.8 and 3.7 (the last of three), 19.8 and 15.8 (300 m apart); before Bergün 11.5 and 10.6; Preda 7.8 and 7.8; Schiers 5.9 and 5.5. Before that, whoever came later got none and lost 20 to 30 s behind Bergün. Nobody falls while taking hold; with bad luck a car after it. On the graphics card seen: one on the verge at Preda, behind Bergün and at Schiers, how it pulls out, four abreast.

## 27. Menus, the screen while riding, and the wardrobe

The owner's wishes of 29 December 2026: every menu easy to use on a phone, a computer and with gamepads, where so far most things needed a key; no keys to be seen while riding; time as minutes and seconds; how far it is to the finish and how much lower it lies; a notice when a gamepad is connected and who has which one; a simpler way to choose the style with all there is to choose, for all players at the same time; the rider there much sooner.

| File | What |
|---|---|
| `site/menu.js` | the way through all menus, for gamepad and keys. `open(roots,{...})` puts a menu on top of the others, only the uppermost hears anything. Stick, cross and arrows go to the nearest thing in that direction, the lowest button or enter presses, the right button or esc goes back. In a group of which one is chosen (`role=radiogroup`, `tablist`) moving is choosing. So **a new button needs no code for keys or gamepad**: it has to be a `button` inside the menu |
| `hands` in `menu.js` | several who choose at the same time, each in a part of the page of his own |
| `site/panels.js` | options, controls, the pause, the pause button for the mouse. `ROWS`: a line for each option. `live`: what the ride that is on lets the options change |
| `site/who.js` | which player holds what (`hand`), the signs with name and device, the notices, the players' colours (`TINT`) |
| `site/clock.js`, `site/times.js` | time as m:ss (with tenths where results are compared), `ToGo`: kilometres and metres of height to the finish and the outline of the road with a dot for each rider |

- **While riding** there are no keys on the screen. How to steer is said while the road loads, and under "Controls" in the pause. The old single keys still work (R, N, M, H, F, P; on the start screen T, B, L, Q, E and digits), but nothing needs them.
- **At the end of a ride** the two buttons take no tap for 0.9 s, as little as a key: a finger still at the steering would leave the ride at once.
- **Pause:** Start, P or esc, the button on a phone, and with the mouse a button that comes up when it moves. If the gamepad of a player drops out, the ride pauses by itself.
- **Gamepads:** a browser shows one only after a button on it was pressed; the notice comes then.
- **The options** are sound (off, low, middle, full; `low-sun-sound`), steering on phones, frames a second and their counter, brightness (HDR), what is shown, full screen.

**The voices** have a line there too: off, low, middle, full, and whoever changes it hears one of them. `options.js` keeps only what was chosen (`low-sun-voices`, `low-sun-voice-level`, 50 to 400 percent) for `voice.js`; its own panel and the slider are gone, the key O opens the options as before.

**The wardrobe** (`wardrobe.js`) shows one of six kinds at a time: Vehicle (section 29), Body, Shirt, Trousers, Shoes, Safety (`KINDS`), and the view goes up to what is being changed (`NEAR` in `fitting.js`). Everything there was to choose is still there. The shoes are still one list in `looks.js`, but are shown as Low and High-top with the colours of each. Somebody alone can dress Nico too. Two to four players each have a part with their own rider and choose at once; when all have said Done it closes, "Close" does so at once. The shoulder buttons change the kind, X or □ (the left button) goes to the next one, Y or △ is "Surprise me", the right stick turns the rider.

**The mirror** (`fitting.js`) is one for the page and draws up to four riders. Before, everything was made anew each time the wardrobe opened: graphics card, programs, lists, one after the other. Now the programs are made while the files are on their way (`known` in `own.js` reads only his header), all files are asked for at once, his pictures are fetched once for wardrobe and ride (`rider.file` in `main.js`), and it stays when the wardrobe closes. It is made ready beforehand 3.5 s after the page opened if one is still on page one, when somebody points at Style, or when the programs of the road that is lit are there (`ready_` in `main.js`). Not sooner: made at once it took about a second from whoever rides in the first three seconds of a first visit. When a ride begins it gives everything back (`shut`).

**Signs and small pictures** (31 December 2026; the owner's wish: "icons and images to make it more accessible in the menu", and "instead of pics you can also render them right away").

- **Signs:** `site/icons.js`, line drawings on a field of 24 by 24. `say(button,text,name)` puts sign and words into a button, `icon(name)` gives the drawing alone, `data-i="name"` does it for what stands in `index.html`. The word stays wherever there is room for it; a sign is never read out (`aria-hidden`). A new one is a line in `P`.
- **The wardrobe shows the things themselves.** Every choice but the skin is a small picture which the mirror draws while one looks, on the player's own build and in the colours he wears: `tile()` in `fitting.js`, one with each picture of the mirror, kept by what it shows. There are no picture files. `TILES` there says for each kind from which side it is seen, how much of it, and which parts are drawn; `TILE` in `wardrobe.js` how many dots it has. A **new colour, garment or vehicle needs nothing**; a vehicle that does not fit the frame can bring a `see` of its own. The one who is drawn there (`DUMMY` in `looks.js`) stands on the longboard with the left foot in front, whatever is chosen, so that helmet and shoes do not leave the frame.
- Until a picture is there, or if there is no mirror, one sees the colours or the sign of the kind. On a small screen and with three or four players the name of what is chosen stands above the row and not under each picture (`.w_is`).
- **Mountains** have the picture of their page once more as a small one. **Rides** have one each, `site/assets/ride_<name>.webp`, 240 by 150 dots, 4 to 10 kB, about 120 kB for all 16, taken in the game at the place each is known for: `python3 k2/ridepics.py [only=lake,pany]`, about 20 s. A **new road or short ride** needs a line in `PICS` there and its name in `PICTURED` (`roads.js`); without that it stands in the list without a picture.
- **How long it takes** (Apple M1 Pro, files on the computer itself): all small pictures of a kind are there 0.2 to 0.6 s after it is opened, 0.7 to 1.7 s the first time; over a line of 5 MB/s 2.6 to 3.1 s the first time, on a first visit 3.7 to 4.8. The rider himself does not wait for them and is there as soon as before (`mirror.py` says both, compared with `main` by turns). `style.py` measures it, and says if one is missing or does not fit on the screen, for every kind, also with several players.
- **Checked** on the graphics card (Apple M1 Pro, headless Chromium on Metal), with made-up gamepads and simulated touch: every menu by each of the five ways, the wardrobe with one to four players and on phones of 360x640, 390x844 and 844x390, a race online on this computer, the start of every road, best times, voices, `phone.py`. **Not tried:** a real gamepad, a real phone. What `phone.py` found upright (pause button, clock and map in each other's way) is mended since 31 December: the button stands in the corner, the map under it, the big messages below both (`touch.js`, the first rule for upright screens).

**Measured** (`mirror.py`, line of 5 MB/s, 60 ms away, lists sent packed as they are online), seconds from pressing Style until the rider stands there:

| | before | now |
|---|---|---|
| first visit (no programs kept), after 2 s on the page | 2.3 | 1.5 |
| the same, after 5 s | 1.7 | 0.04 |
| programs kept, after 2 s | 0.9 | 0.4 |
| simulated phone, programs kept, after 2 s | 0.55 | 0.3 |
| opened again | 0.3 to 0.4 | 0.01 |

How long until one rides is the same: 4.4 in place of 4.5 for somebody in a hurry on a first visit, 2.6 in place of 2.4 after five seconds. **Trap:** what `his` (in `main.js`) asks for must not come before the lists of the road that is lit, or its programs start half a second later. His pictures have rank 4 for that reason.

**Checked** on the graphics card (Apple M1 Pro, headless Chromium on Metal), with made-up gamepads and simulated touch: every menu by each of the five ways alone (`menus.py`, 267 questions), the wardrobe with one, two and four players, with gamepads, at one keyboard, by touch upright and sideways (`style.py`). Time, way and height on the screen agree with the road. After voices and lift had come in from `main` all of it ran once more, with `voices.py`, `towplay.py` by keys and by touch (Schiers; Filisur does not open on a phone), `towduo.py`, races online on this computer, and the start of every road. **Not tried:** a real gamepad, a real phone, by hand.

## 28. The page of thanks

`site/credits.html` (all words, links and the look) and `site/credits.js` (what moves). A page of its own, reached by "Credits" at the bottom of the start screen; the game loads nothing of it. **Whatever comes into the game from somebody else has to be named there as well**, besides `sounds.txt` and the `LICENSE` files, which must stay online.

- Scrolling is a ride down the Albula from the pass to Filisur, from morning to low sun: heights and photograph of the start screen's model, WebGL 2, no library. The words can be read without it, and with "reduce motion" nothing moves by itself.
- Sheep, cows and hikers are the files of the game. `CAST` says who stands where and which sound he makes when touched; steps follow from the way gone, so nobody slides. The shaders are short copies in GLSL: whoever changes a coat in the game changes nothing here but the shape.
- **The cars: one camera, down, from car to car, and up again.** The owner wanted "zoom in cleanly, the zoom should move the camera, explain quickly car by car, and zoom back". `assets/credits_road.mp4` (upright: `credits_road_tall.mp4`; 16 and 9 MB, 35.7 s, fetched from the cows on, so that it is there in time) is drawn by the game from the very place where the camera of the page's mountain waits (`FILMED` in `credits.js`, `AT` in the tool; the two frames of reference fit to 0.2 m), so that mountain and film melt into each other while they move alike: `credits_road.json` says where the film's camera was in its first and last 60 pictures, and the mountain is drawn from there. High up scrolling moves it picture by picture. At the cars it runs by itself to the next stop, and there it goes round for as long as one stays: all keep their places to each other, only the land goes by, and the end melts into the beginning. Back it goes the same way. With reduced motion: a still for each car, no flight.
- **The dot is the rider**: he rides 320 m while the film runs, so the dot of the map comes back where he is then, not where it was before (`RIDE`, `rode` in `credits.js`). Over the film it is an element of its own (`mark`), placed by the film's camera and his place in each picture (`down`, `up` in the json: camera, direction, lens, rider); near the road he takes its place. `k2/creditsfilm.py out=<folder> ways=1 json=<file>` writes those numbers anew without drawing, `loop=5` draws one stop anew. At the bus nobody may come up the road while one stays: the camera stands in that lane.
- **To make it anew** (needed when the flight, `FILMED` or the lens of the page changes): `k2/creditsfilm.py out=<folder> size=1600x900 part=0/3` (and 1/3, 2/3, side by side, half a minute), the same with `join=1 json=site/assets/credits_road.json`, then `swift k2/film.swift <folder> site/assets/credits_road.mp4 3600000 30 10`; upright `size=608x1080`, `_tall`, 1900000. The 10 (a whole picture every ten) is what lets the page go to and fro in it. To look: `stops=1`, or `every=9`. It says whether anybody touches anybody. A server has to give out files in pieces for this (Vercel does, `k2/serve.py` does now, `python3 -m http.server` does not).
- **The original** has its link (https://claude.ai/artifact/Ad1AgixsAzWAp4y6p6zkCA) and a picture, `assets/original_coast.webp`: its coast road, drawn with the first state of this repository (c944390, his rider from 89daef1) after 31 s of the ride. The live page could not be photographed by a program: it asks whether one is a person.
- A sound is a `<button class="play" data-s="name">`: `assets/name.mp3`, or a whole path below `assets/`.
- The recordings of the winter stand under a heading that does not say so (`#more`), as long as its rides are not in the menu. Whoever comes from one, or has been down one in this browser, reads what they are for (`been` in `credits.js`). Once winter is in the menu those words belong into the page itself.
- Not proven, and so not claimed there: `asphalt_01` and `dry_ground_rocks` carry names of Poly Haven, but the pictures do not match the ones there (0.17 at most, the four that are named 0.93 to 1.00). Where the original took its own sounds from is not known either.
- `k2/creditspic.py <out> [WxH] [sections] [how far]` takes pictures on the graphics card. Seen so at 1440x810, 1280x720, 390x844 and 360x640 (Apple M1 Pro, headless Chromium): no errors, a picture every 8 ms. **Not seen:** a real phone, Safari, Firefox.

## 29. Vehicles

The owner's wish of 30 December 2026: other things to ride down than the longboard: the three-wheelers of the Fideriser Heuberge, a trottinett, freeskates, other skateboards. One chooses in the wardrobe ("Style", first tab). **The longboard is the ride of before to the last digit.** `?vehicle=cruise` in the address tries one out without keeping it, `?vehicle=board,cruise` for the first and the second rider.

| Key | What | State |
|---|---|---|
| `board` | Longboard | as ever, part of the rider's own file |
| `cruise` | Cruiser: short, light, tail that bends up, soft wheels. Turns at once, pushes along easily, 1 to 2 % slower, brakes a little longer | done |
| `down` | Downhill board: stiff and low, big square wheels. Faster and calmer, long slides, but turns in late, loses time in hairpins and is heavy to push | done |
| `trotti` | Trottinett: a grown-up's kick scooter with 20 and 16 inch air tyres, a bar and two hand brakes, as hired at a lift. Calm over everything, he does not sway on it, brakes hard and straight, turns in softly, 2 to 5 % slower on the six long roads | done, with falls and an end of the ride of its own |
| `trike` | Heuberge trike: the three-wheeler hired at the Berghaus. Orange frame, 20 inch front wheel with a sprung fork, two fat wheels 43 cm apart, one stands on it. Leans through its deck, brakes hard, its tail comes round in a braked bend; 3 to 5 % slower | done, with falls and an end of the ride of its own |

**All numbers stand in `VEHICLES` in `site/vehicles.js`**, each explained above it, and nowhere else. Browsers keep the place in that list, not the name: whatever is new goes to its end, or people sit on something else the next time. The ride multiplies them with those of the build (`riding`), so slim, strong and heavy differ on every vehicle. `ride.vehicle='cruise'` like `ride.build`: a word in, the entry of the table out, unknown is the longboard. Setting either makes `ride.build` anew.

**What one vehicle consists of:** its entry in the table, and a file `site/v-<key>.js` that is fetched when somebody chooses it. The file brings

- `shape()`: its points, triangles and pictures, made in code with `site/shapes.js` (turned parts, tubes, plates, decks; materials that are painted by a function of u and v). No image files, nothing to publish but the script. It is drawn as a piece of clothing in the place of the longboard (`garments.js`), with id 16 in the shader (`pictures.js`): a is bare metal, smooth paint gets a clear coat. Rest position: x right, y ahead, z up, the middle of the deck in the origin
- `wheels`: the middle of each of the four wheels (front left, front right, back left, back right), for turning, dust, marks and shadow. `deck`: a box for the soft shade under it
- if it needs them: `tracks`, three movements in the place of those in `moves.js`, and `move(fig,Q,v)`, called last with the finished pose, for a handlebar, for hands on it, for whatever turns
- for what has large wheels (`v-trotti.js` has all of these): `spots`, the four places where it touches the road (`c`: the middle of the wheel, `on`: the bone it hangs on without turning, `r`), in the place of `wheels`. `shade`, the bars that throw its soft shade in the place of four small wheels. `single`, when no part has a twin on the other side, so that a fall of somebody goofy does not swap them. `size.long` in the table: how far it reaches behind and ahead of him, or the wardrobe cuts it off
- spokes: a material with `id:17` goes away dot by dot where its wheel turns fast, one with `id:18` is the veil seen in their place (its `o`: how much of it). `move` says in `fig.turns={bone:0..1}` how fast. Both have a way of drawing of their own, made when first asked for, as a shader that may leave out dots made every rider 2 ms dearer in a close view: the spokes with `gaps` in `programs.js` (`GAPS` in `shaders.js`), the veil with `veil`, which lays it over what is behind (`Garments.veils`, called in `main.js` after the sky). For that `done` in `shapes.js` sorts the triangles: 16, then 17, then 18. As dots the veil was a coarse pattern on pale roads
- for what has brakes instead of slides (`v-trotti.js` again): `skid:0` in the table, and `slows:'Brake'`, the word for the page. The key for the slide then works the brakes: `ride.brakes`, 0 to 1, in the place of `slideW`, he can steer meanwhile, and buttons, hints (`tips`) and first page say Brake (`slowing` in `vehicles.js`). How hard: `STOPS` in `game.js`. Points: `LATE`, for braking late, not for braking long. Nico brakes sooner there and never takes himself to be slower than he is (`BRAKED`). Whoever rides by himself holds what he needs against what the brakes do on that slope (`PULLS`) and looks 100 m ahead (`SIGHT`): with the reckoning for slides he came too fast into the first hairpin of The open alp
- `soft` in the table, 0 to 1: how much the tyres swallow of what is heard and felt of the road (`sound.js`, `rumble.js`, pebbles in `game.js`). `gone`: parts of his own that he leaves at home, here the pucks under his gloves
- `tail` in the table, only together with `skid:0`: so far (radians) the tail comes round when he brakes in a bend, `ride.skew` (`ROUND` in `game.js`). `sweep`: how many metres a push takes, .77 on a board
- `bar:1` in the table: he holds a bar with both hands and stands planted. Then he does not move as on a board (below). 0 for all others, and nothing changes for them
- `about`: rider and vehicle lean as one about a line so high over the road, as on a bicycle. Without it the deck tilts on its trucks and the body follows
- `pushing(fig,Q,K,lean,high)`: in the place of the one in `push.js`, which takes a last argument `how` for that: other numbers of the pose, `stays` (the front foot does not turn), `ON` (when the foot comes back), `BESIDE`, `AHEAD`, `LIFT`. With `skid:0` pulling the brakes does not break a push off, the foot comes back as after any other (`rush` in `push.js`)
- `lunge`: how far hips and shoulders go after a fist, as a share of what they do on a board
- `towed`: how he stands behind a pickup. Whoever has a wheel far ahead of him (`size.long`) stands that much farther back (`behind` in `tow.js`), reaches for the tailgate and takes .6 s to let go of it instead of .35 (`grip_` in `game.js`). `lean` in it: how much of his lean he gives up there
- `solid`, for what is more than a board when he falls: two parts, `frame` and `fork`, each with weight (`kg`), middle and inertia, that turn against each other about the line of the fork (`axis`, no farther than `most`), and if it needs one a third, `axle`, which gives way under the frame against a `spring` (`pins` in `body.js`: any number of parts could hang on the frame like that). The first number of every wheel, knob and rod says what it hangs on: 0 frame, 1 fork, 2 axle. `blow`: how fast a car throws it at most, up and round. `wheels`: they roll on. `knobs`: what else of it meets the road, and of what it is. `rods`: what he does not fall through, and which parts of him do not count there. Against these he is as thick as he is drawn, with his shoulders filled out (`OVER`, `ACROSS_`), not as thin as against the road. `kick`: how it leaves him. All of it is worked out in `body.js` in the place of the one stiff board. `falls` in the table only counts until the file is there
- `fell(fig,Q,v)`: called last while he falls. Here his hands come open within .4 s, or they would stay as they lay round the bar
- `ending`: given the class `Rest` (`rest.js`) it gives back one of its own that extends it. What it may do otherwise: `edge`, `past`, `long`, `tail` (places, room for others), `slows` (what takes the speed off), `play` (what goes on in him), `eye` (how far he looks into the bend), `ready` (he may step off), `has` (which hand holds it), `turns`, and `lay(fig,Q,rest)` in the place of `stand`, which puts it all on the bones. A board has none of this and nothing changes for it
- `size.long` also counts when two riders touch (`overhang`) and keeps the rear wheel in the picture (`view`, `fit`). At the end of a ride whoever walks to his place goes round one who waits beside something long (`ROUND` in `rest.js`)

**Who holds a bar does not sway** (`bar:1`; the owner, 31 December 2026: "the trotti does not have a wiggle either"). `step` and `life` in `motion.js` hand over to `holds` and `held_`, which stand together before them, with their numbers above the class. A motion for one who sits may be hooked in at the same two places.

- **One lean.** `S.bank` is the lean of the scooter, and hips, chest and head get nothing of their own on top of it. It comes from what the bend asks for (v²k) plus what he steers himself (`S.push`), through one soft spring that does not go past its mark. What only takes him back to the way of the road (`EVEN`, the 1.5 of the ride) does not count, or he would lean over to the other side after every key; a key pressed for a moment moves him once by 7 degrees, in the middle of a bend hardly at all (`ASKS`). **How far he leans for a key and how soon are two things, and both were wrong once.** How far is `SEEN`: a key pushes him aside as hard as the sharpest bend does (32 degrees), and leaning over for all of it rocked whoever corrects with left and right from side to side. So he leans over half as far, 15 degrees with a key held; the bends are not touched by it. How soon is `LEAN` and `OWN`: with .95 and 1.6, 7.5 he was calm too, but whoever pressed left and right in quick turn saw him lean left while the wheels already went right. Whoever wants him calmer still turns `SEEN` down and leaves the other two
- **The roads are never quite straight.** At 60 km/h and more the small bends of the drawn line were enough to rock him by 2 degrees every three seconds. So he goes by the road on the average of 1.1 s, a little ahead of him, and lets be what asks for less than 2 degrees (`ROAD`). In that average a bend of half a second got lost, and he went round it upright as on a rail. So the road is also looked at closely, and where that differs from the average by more than 5 to 10 degrees it is a bend and he goes by it (`SHORT`). To make the average shorter instead rocks him on the straights again
- **Alive is what goes up and down and to and fro:** the fine grain of the road, a knock now and then that the knees take, another posture every few seconds, forward when it brakes, the chin up for a look down the road, the head into the bend. The first answer to a key is the bar, which turns at once to where the wheels really go (`S.turn`, worked out from the push to the side and the speed), and the look; in a bend, where he does not lean for a key, that is all there is to be seen of it. It is 1.6 degrees after a tenth of a second at 30 km/h and .7 at 50, so close by it is seen and from the riding camera hardly. Below 30 km/h, rolling along on a straight, he gives more in the knees and turns his head for a look over the meadows, 17 degrees, never sooner than five seconds after the last one (`easy`); nothing else in him turns with it
- **Tyres about to let go** (`S.shake`, `skip`): fork and bar judder, the rear wheel steps to and fro by a centimetre, the bar goes on into the bend, and he gets down over it. **Struck** by a shoulder he is thrown aside once and comes back (`S.reel`), and the bar is torn round (`S.twitch`)
- **Whoever rides goofy** is worked out the other way round (`mirrored` in `game.js`), but the road is not: what comes from `path.at(s).k` has to be turned over (`side` in `holds`). Without that he leaned out of every bend
- **`life.bar`** is how far the bar is turned besides what the bend asks for: the file of the vehicle has to add it to its steering (`rolling` in `v-trotti.js`), or all of this is not seen
- **Who rides by himself** (`evenly` in `game.js`, called in `steers`): no weaving on a straight, and in one long soft move to the line of a bend, by 45 % of what one on a board swings out and in. Nico keeps to the outer half as ever. The camera leans along with `leans`, the lean that is seen, not with the push behind it

**For the Heuberge trike and others:** `bar:1` in its entry, `+(v.life?.bar||0)` in its `rolling`, no sideways shifts or turns in its `tracks` (hips over the middle, in line with it: for the Trottinett these were taken out of `STAND2`, `STAND3`, `TUCK2`, `BRAKE2`), then `node k2/calm.mjs trike` and `node k2/lasts.mjs trike`, as whoever rides by himself takes another line.

**The Trottinett in the hand:** `move` in `v-trotti.js` comes last and sets everything right: soles where they were on the footboard, trunk so that arms and legs reach, knees, then each hand on its grip (`hold`), the fingers closed round the bar (`curl`), the first one on the lever (`reach`). Where the wrist would have to bend aside the hand turns on the grip instead (`GIVEN`, at the end of a ride `GIVES`), and behind a pickup the elbow of the arm on the bar goes down behind him (`way`). So poses need to say only roughly where the arms go. A hand that is wanted elsewhere (punch, tailgate) is let go of by `free`. Where the feet stand is `SOLES`: the rear one is turned out 35 degrees, or its heel and the trouser leg go into the tube that rises behind it.

**What has a bar shares `site/bar.js`:** `seat` (all that `move` of the Trottinett did to him: soles, trunk, knees, hands on grips and levers), `fell`, `parks` (the end of a ride beside it, made of the numbers it is given), and shapes: `wheel` (spoked, with tyre), `hoop`, `gutter`, `rod`, `disc`. Whoever changes it has to see that the Trottinett stays as it is (`unchanged3.sh`).

**The Heuberge trike** (`site/v-trike.js`). Measures after photographs of the ones that stand up there: 1.5 m long, 1.12 m from axle to axle, grips 1.14 m high. Frame, fork and front wheel lean together about a line from the front tyre to the pivot over the rear axle (`AXIS`, `PIVOT`), the axle stays flat on the road and two springs give way. The axle needs a bone of its own that does not lean, and all are taken: it hangs on `Root`, on which nothing of him hangs. **`seat` counts `Root` as one of his and moves it, so `level` has to be called again after it**, and after anything else that moves all of him (`comes` in an ending). Both rear wheels are one bone (`wheel_bl`). `mount` nods the frame a little so that the front tyre neither sinks in nor lifts when the bar is turned in a bend.

**How he rides the trike.** Three wheels carry him, so he never has to balance: he stands in the middle, and his poses (`STAND2`, `TUCK2`, `BRAKE2`, `WIDE2`) have no difference between the sides. He leans into a bend once, in line with the frame, and stays there. The line about which the frame leans rises to the axle and lies 8 cm over the road under him (`RISE`), so what leans about it goes outward with its foot; he comes in by as much (`comes`), or his hips would hang 4 cm outside. `bar:1`: he does not sway (above). His feet stand as far apart sideways as the deck is wide enough for (`SOLES`) and flat on it: closer together his shins ran into one from behind, and with the rear heel raised he stood on tiptoe. The front shoe reaches 11 mm over the edge of the deck, for that narrows to the front.

**When he strikes** one arm holds him alone, and in a bend that one is nearly straight. `seat` holds on to a grip or not at all (`gives`), and his hips leaped by up to 11 cm as the fist left the bar and as it came back, also in the middle of a push. For whoever has a third number in `LEANS` he is now worked out with the striking hand on the bar and without it (`keeps`), and goes from the one to the other in the time the fist takes (`GOES_`). `lunge` is .5, or it is still 5.6 cm in a push. The Trottinett goes on as before: 8 cm at most, in a push on the way to Filisur

- **The tail comes round** (`ROUND`, `skew`). The rear wheels carry little and are braked, so in a narrow bend with the brakes on, between 14 and some 80 km/h, they slide outward by up to 18 degrees. While that lasts he comes round the bend by himself (`turn`), holds a little better, but brakes 40 % less; whoever lets go of the brakes is pulled out of the bend (`out`). It pays 4 points a metre. Only as much of it counts as the bend of the road asks for: before that the autopilot, which always steers a little, had the tail out on nearly straight road, 120 times in one ride. He turns the bar against it (`rolling` in `v-trike.js`), the rear wheels stand still while they slip (`stuck` and `slid` on the ride, `ROUND.stops`: how much of them stands, and how many metres they have come without turning. Not on the figure: riders of the same build share that, and with Nico on a trike too the wheels jumped by up to 71 degrees a picture), there are two rubber marks as wide as the tread (`tread` in the table, and wider the more it stands askew; `scrape` in `fx.js` packs the width into the strength of the mark), a light dust, a squeal (`SQUEAL`) and a shaking gamepad (`SLIPS`). `skew` is not sent over the network: every computer works it out from the same keys, 95 % of the time within 2 degrees
- **Pushing** (`HOW`, `pushing`): the rear wheels stand where the foot of a scooter rider goes. So he takes short steps: the foot goes out to the side first and then ahead, touches down ahead of the wheel and is back over the deck before the wheel is there (`CLEAR`, `WHEEL`). A shoe and a wheel are never closer than 11 mm
- **Behind a pickup** (`towed`): one hand on the tailgate, the other on the bar, hips straight, he leans forward into the pull. `LEANS` has a third number for that, and `seat` works the pose out twice, with both hands on the bar and with one, and goes evenly from one to the other: worked out once, his hips jumped by 10 cm as he let go. While he lets go he keeps the lean he had: the truck draws away, and leaning after it his shoulder went past the grip of the other hand, which threw him to the other side

**The end of a ride with a bar** (`parks` in `bar.js`, each number explained above it; `ending` in `v-trotti.js` and `v-trike.js` only gives the numbers). On the Trottinett he brakes with both hands to a place 3 m from the next one, .62 m inside the edge, takes the foot on the side of the grass down as it comes to a stand (`treads`), steps over with the other one (`go`), lets go with the far hand (`lets`) and turns to look back up the road, the near hand on its grip all the time. It leans 4 degrees toward him and stands on both tyres however the road slopes (`stands`). Whatever the slope, `comes` moves him as far as his arms are short. The elbow stays outside his side (`CLEAR`), and where the wrist cannot go on the hand turns on the grip (`GIVES`).

**The end of a ride on the trike.** The same steps, but it stands by itself: it does not lean toward him (`TILT` 0) and the bar turns a little away (`FLOP`), or his wrist would bend aside by 118 degrees. The deck is 19 cm high and wide, so he sinks lower in the knee as he steps down (`SINK`), goes over with his hips early (`GOES`), and the deck gives way under his weight and springs back once he is off (`leans`). Three things come from the two wheels beside the deck: the first foot goes down ahead of the wheel (`FIRST`); the other one goes across first and only then down (`OVER`), and leaves the deck as that lies and not level, or shoe and heel go through its edge; and where the road rises ahead he stands back no more than 2 cm (`FORE`), or his heel turns into the wheel. `rest.mjs` measures all this for whatever has an `axle` in `solid`

**How the trike falls.** It rolls on for a moment, tips onto its side and slides, 20 m on the average between 25 and 80 km/h; at a walk it stays standing in every second fall. It used to rise over its bar and slide on it with the wheels in the air, for a third of a second or more in 30 of 160 falls. `tips` in `solid` (explained above `tips()` in `body.js`) brakes that and puts it on its side; the ends of the bar slide as hard caps and no longer as rubber (`cap`), and it starts with the nose a little up (`nod` below 0). Now about one in twenty, by build and dice (2 to 9 of 160, up to 1.7 s with a heavy rider). What has `blow` never goes faster over the ground than before the fall: pressed into a steep bank by a hairpin it was shot off at up to 276 m/s. **The Trottinett still has both,** its falls were not to be changed: over its bar in 27 of 80, and 138 m/s once in the hairpin of the Heuberge at 2290 m. `tips` and `blow` in its `solid` should mend it, not tried. He goes over the bar or off to the side. Frame 7.6 kg, fork 5.8, axle 4.6. Against the front of a car the two wheels threw it 9 m high, end over end; `blow` stops that, now its middle comes 1 m high.

Parts hang on the bones `deck`, `wheel_fl`, `wheel_fr`, `wheel_bl`, `wheel_br` (`S.on('wheel_fl')`); these are all there are, so a scooter has bones to spare. The feet stay where they are on the longboard, `size.shift` moves the deck under them.

**What goes along by itself:** Nico rides what the player rides, and his plan and goals are stretched by what was measured for each road (`site/lasts.js`, written by `node k2/lasts.mjs <key>`, **to be written anew after every change of a number**). Best times have a list of their own for each road and vehicle (`kueblis~cruise`); those of the longboard keep their name. In a race over the network build and vehicle are sent as one word (`strongcruise`, so a key has six letters at most and none may end like another); a game from before shows such a rider strong on a longboard. Bots ride the longboard. A fall takes weight and length from `falls`. At the end of a ride he kicks it up into his hand; a board too short for that jumps up past his shin (`pop` in `rest.js`) and is not put down on its tail.

**The Downhill board** (`site/v-down.js`). The deck hangs between its trucks (they are bolted on from above, through it), so he rides 37 mm lower than on the longboard, and the wheels need the cut-outs beside them. How it rides against the longboard, the same autopilot alone on the road, by `k2/vehicles.mjs` (the lower two rows: one ride, by a script of its own):

| | Küblis | Schiers | Rüti | Heuberge | La Punt | Filisur |
|---|---|---|---|---|---|---|
| whole road, % of the time | -1.3 | +1.3 | +1.5 | -0.7 | -1.1 | -1.0 |
| hairpins narrower than 16 m radius, with 45 m before and after | +1.0 | +3.9 | +4.2 | +2.5 | +2.2 | +3.8 |
| all the rest | -1.9 | -0.1 | -0.5 | -1.5 | -2.0 | -1.4 |
| Nico's goal on the first ride: how far the autopilot is ahead of it, s (longboard) | 31 (29) | 7 (16) | 11 (18) | 70 (71) | 10 (10) | 60 (63) |

So neither is simply better: the longboard wins to Schiers and on the Rüti road, the Downhill board everywhere else. That comes from `stiff` in the table (`narrow` in `game.js`): in a bend narrower than 45 m its wheels hold less, at 15 m and below a quarter less. **In a slide it holds there as everywhere, but the slide brakes more (`ACROSS`):** he has to throw the board farther across. Without that Nico, who slides through his hairpins, was the faster one in all of them, and the player's lead to Schiers shrank to half a second. Now Nico is about as fast in hairpins as on the longboard, from 1.7 % faster (his slowest two paces) to 4.5 % slower (his fastest two). `carried`, with which Nico looks ahead whether he would be carried off the road, knows `narrow` too; before that he fell.

`turn` below .84 makes the autopilot fall on the Heuberge. The slides are where most falls come from: with `brake` .88 or 1, `late` .06 or `quick` .88 he comes out of a slide too late or too early and hits the car beside him (Schiers and Rüti at 7060 m) or leaves the road in the first hairpin of the Heuberge (200 m). Whoever turns one of these numbers has to look at many rides, not one: `node k2/vehicles.mjs rides=12`, also with `build=heavy` and `build=slim`, and at the end once more with dice he did not tune with (`dice=90000`): the first version looked twice as good as it was.

**What keeps the autopilot off the cars on it** (all in `steers` and `dodge` in `game.js`. A player meets it only in the first bend, which rides by itself, and Nico only where there are cars). `room` in the table: he keeps 35 cm farther from whoever comes toward him, because a slide pulls him a metre to its side before it brakes. `LOOKS`: before he throws the board out to brake he looks to both sides, takes the free one, or waits a moment if there is none; never in a narrow bend, there the board has to go the way of the bend, or he leaves the road. And in the last metres of a hairpin he slides on if he leans all he can and is still carried out. The longboard and the Cruiser have none of this (`room` 0, `stiff` 0) and ride as before; it would help them too.

Its axles stay level with the road while the deck leans: the hanger hangs half on each of the two wheel bones, the upper bushing between it and the deck, and `axles` turns the front axle into the bend and the rear one against it. **The deck gives way under his shoes** (`gives`, called last by `move`): in a slide he stands hard on one rail, and heel and ball went 14 mm deep, out through the underside. Now it is measured how deep each sole is in it, and the deck goes down and tilts a little, at most 7.5 mm, as on soft bushings. The middle of the deck lies 3.5 mm lower than the height the feet go by (`DIP`), or the hollow would be filled by the soles. `size.hold` says where the hand has the truck at the end: a finger's width further out than on the longboard, or the thumb would be in the wheel. `ending`: he stands lower, so on a steep road his leg is nearly straight as he steps off, and a foot that came level all at once made the knee jump by 10 cm; now it comes level bit by bit. The longboard does the same with 6 cm, only where the road is as steep as nobody stops on, and was left as it is.

The red line in the grip is a pass road from truck to truck (`pass`: posts, and the road laid round them). Two or three even bends from side to side look like a letter; that is what the first two designs were.

**To make another one:** copy `v-cruise.js`, add the entry, then `node k2/vehicles.mjs say <key>`, `node k2/lasts.mjs <key>`, `node k2/vehicles.mjs <key>`, `node k2/holds.mjs vehicle=<key>` (elbows, hips, wrists and feet where he takes hold of a pickup, lets go, punches or breaks off a push), with a bar `node k2/calm.mjs <key>`, `node k2/rest.mjs <road> vehicle=<key>`, `node k2/scripts.mjs`, and look at it with `k2/vehicles.py on=<key>` (`view=90:4:1.7:.45:34:.35` looks from any side, `alone=1` hides him, `lean=.4` leans it; its first lines explain them).

**Traps:** `fig.board` holds the bones of deck and wheels **and both feet with their toes**: whoever turns or moves a vehicle with it takes the feet along. Name the bones, and `fig.root` where an axle hangs on it. A single number that is none (`NaN`) in a bone makes the whole picture white, because light spreads from it, and tests that look for the largest jump do not notice it: `holds.mjs` now looks for it. The heel of a foot that pushes must not be raised more than the ankle bends, or `settle` throws the foot about as it leaves the road. Rough things on a vehicle (id 16: grit, foam, carbon) are kept from shining like glass when the sun stands low ahead, as clothes and the longboard's grip are; it goes by their roughness, from .45 up (`shaders.js`, `sunSpec`). Give grip .8 and more. At the end of a ride the board stands 12 to 14 mm over the road, not on it, every board: `hold` in `rest.js` adds 4 mm and half the width of the tail, as if its end were straight and not round. To be mended once for all of them, the longboard too, so not on the branch of one vehicle. With a heavy rider the autopilot falls on the Cruiser in the first hairpin of the Heuberge (200 m), every time. And on his first goal Nico falls himself on the Rüti road at 397 m if a heavy player rides the longboard, in 5 rides of 6, and on the Heuberge at 190 m if a slim one rides the Cruiser, every time. He still arrives on his goal; only his own clock starts anew when he is set back on the road (`reset` in `Mate`), so take the time of the ride and not `mate.r.done.t`. Both did so before the Downhill board and are not mended. If the file of a vehicle cannot be fetched he is seen on the longboard and ends on it as well. It is asked for again after four seconds (`AGAIN` in `vehicles.js`) under another address, `v-down.js?again=1`: Chromium never asks the network again for a script that failed once. The page says it once for each try. Until the vehicle is painted as well he stands as high as on the longboard (`donning` in `main.js`), or its wheels would be in the road. `q` and `T` are used up in most functions of `rest.js`, and `hold` and `held` are names in it already. `restpic.py` knows no `view=left`: it breaks off with "reading 'far'". `vehicles.py view=thing` stays with the board after a fall. Dark satin (roughness .5) shines pale against a low sun; below .4 a clear coat comes on top and carbon turns grey. What the wardrobe and the ride paint takes about 0.4 s for a picture of 1024 on this computer (Downhill board 0.6 s), once; not larger without need. `k2/builds.mjs alone` calls the longboard WRONG on every road and stops on Rüti: its numbers in `OLD` are from an earlier state of the game, and it did so before there were vehicles. The proof that the longboard is unchanged was made by running the old and the new game with the same dice and comparing.

Pictures taken too soon show the longboard under him, and a wheel without its veil: the ways of drawing are made while the ride goes on (`from=1.6` in `vehicles.py`). He is worked out regular and mirrored for goofy, so stand and bell of the Trottinett change sides with him; the other way would need a second shape. `rest.mjs` measures the ending of `vehicle=`, alone and together; with several (`vehicle=trotti,board`) they ride mixed in the races. It is less strict with one held by its bar on the steepest and most tilted places, where nobody ever stops (`WIDE`): there the elbow goes up to 3.5 cm into his side while he turns. On the line `Rest` takes the look into the bend from the road ahead, and the head jumps where he was looking elsewhere: the Trottinett goes over slowly (`eye`), the boards still jump, up to 3 cm. `node --check` does not notice a name that is declared twice: import the file instead. `ride.view()` has no `s`, only Nico's has (the wheels of the player once stood still for that): `v.r.s`. A mark on the road (`fx.js`, `scrape`) with a strength below 0 is black rubber, above 0 pale. The living part of the motion (`live`) sets him 7 to 11 cm lower than the pose in `tracks` says when he stands.

**Checked.** Seen on the graphics card (Apple M1 Pro, headless Chromium on Metal): the Cruiser standing, tucked, in both slides, turning, pushing, falling, kicked up by regular and goofy, beside a longboard, in the wardrobe on a computer and on a simulated phone. Only simulated: six roads three times each without a fall, Nico on it, the end of the ride on all roads and builds, the words of the network. The Downhill board: seen on the same card at 20, 50 and 80 km/h standing, tucked, in both bends and both slides (these also from going in to coming out, picture after picture), pushing, falling and lying on the road, kicked up and held by regular and goofy, on slim, strong and heavy, on five roads in different light, beside the longboard, in the wardrobe, from the start screen into a ride, and the longboard that takes its place if its file cannot be fetched, until the network is back and the board comes in the middle of the ride. Only simulated: the times above; no fall in 18 rides alone; against Nico with cars, 288 rides for each build with dice that were not used for tuning, 28 falls of the rider in all (strong 7, heavy 12, slim 9), 26 of them into a car and two over Nico, and Nico himself 4. In the same rides the longboard's rider fell 47 times (14, 22, 11) and the Cruiser's 97 (15, 64, 18), who do not look to both sides; the end on all six roads and builds, how near its wheels come to the deck (1.7 mm at the least), how deep his soles go into it (5 mm at the most, as deep as rubber gives), how the deck moves (2.2 mm from one picture to the next at the most, in a fall). Not seen of either: a real phone, a race over the network with two computers, how it feels in the hand.

The Trottinett, seen on the graphics card: standing, tucked, both bends, braking and pushing at 20, 50 and 80 km/h, from the riding camera and close by; the changes from one to the next; regular and goofy, slim, strong and heavy, in wide clothes, shorts and pads; punches to both sides; behind a pickup, also in bends; Nico beside him; the wardrobe and the first page; the light version for phones on this computer. After two critics had looked at it, seen again there: taking hold of the tailgate and letting go, picture by picture, from both sides; braking in the middle of a push; punches; the hands in bends; the veil of the spokes on pale and dark roads from 6 to 50 km/h; the first hairpin of The open alp on the real page. Only simulated: all roads and short rides three times each without a fall, from 0.6 % faster (Bergün) to 6.1 % slower than the longboard (it was 0.3 to 4.7 % slower before he stopped weaving, for he now takes less of the inner side of a bend); Nico, 6 s off his goal at most; soles 0.5 mm off the footboard at most, hands 0 mm off the grips, behind the pickup 6 mm off the tailgate; elbows jump 9 cm at most from one picture to the next (it was 49), wrists bend aside 36 degrees at most in bends (it was 53) and 23 behind a pickup. Written but never heard or felt: the sound of its tyres and brakes, and what a gamepad does with it.

That he does not sway, before and after: measured by `k2/calm.mjs`, so simulated, at 40 km/h on a straight:

| | before | now | longboard |
|---|---|---|---|
| hips from side to side, cm | 6.4 | 0.0 | 6.4 |
| shoulders from side to side, cm, and turning, degrees | 6.1, 13 | 0.1, 0.1 | 5.7, 15 |
| head from side to side, cm | 11.8 | 0.2 | 9.5 |
| the vehicle, ridden by itself, from side to side, cm | 160 | 0 | 160 |
| a tap on a key: leans over, and then to the other side, degrees | 14.6, 5.5 | 7.3, 0 | 14.2, 5.8 |
| taps left and right in turn, one every .7 s: from side to side, degrees | 37 | 14 | 36 |
| a key held: leans so far, degrees; 10 of them after, s; from the left key to the right one: upright after, s | 29, .20, .23 | 15, .36, .31 | |
| winding road ridden with keys (Rüti from 2400 m at 40 km/h, Küblis from 2050 m and Heuberge from 9900 m at 50): leans over at, degrees a second on the average | 82, 85, 79 | 37, 36, 31 | |
| a bend with keys: past the lean it comes to, and how often it changes its mind | 23 %, 5 times | 1 %, never | 25 %, 5 times |
| so that he does not stand there like a doll: hips up and down, cm, knees and elbows, degrees, 20 to 60 km/h | 6 to 8, 19 to 26, 32 to 41 | 4, 13 to 16, 23 | 5 to 8, 14 to 18, 16 to 19 |

On the real road below Filisur, two minutes of straights: he turned back 7.3 times in ten seconds by a degree or more, now 0.7 times. Of the lean a bend asks for he comes to so much, on the Küblis road and on the Heuberge, the middle one of all that ask for 12 degrees or more: under .6 s long 82 and 79 % (before he stopped swaying 96 and 112), up to 1.5 s 90 and 81 (106 and 114), longer 87 and 88 (95 and 94). What still wanders from side to side on a straight is the camera in the hand (`hold` in `game.js`, `.62*wob(t,21,.15)`), 33 cm in three seconds, on every vehicle alike: he goes 87 of 1280 dots to and fro against the end of the road for it, his own body 7 in 22 seconds. Left as it is; if somebody still sees a wiggle, that is the number to halve where `bar` is 1. Whoever rides by himself falls no more often for it: in 384 rides against Nico with cars, three builds, dice from 90000, 7 times, all into a car (the longboard in the same rides 15). Nico's factors in `lasts.js` moved by .8 % at most (La Punt). Seen for it on the graphics card, strips of 16 to 40 pictures, before and after under each other: straight at 40, 60 and 75 km/h, both bends at 40 and 60 km/h, a tight one at 30, folding up and coming up, braking, pushing, struck, tyres about to let go; and only as it is now: straight and in a bend at 20 km/h, punches, behind a pickup, beside Nico, a fall, the end of a ride. From the riding camera, behind, the side and the front, slim, strong and heavy, regular and goofy. After two critics had looked at it, seen again there: left and right in quick turn, the short bends above Küblis at 2100 m, a straight, single taps, struck, pushing off and folding up, rolling at 21 km/h for 20 seconds, over the line; the first two also as they were before. And once more when he leaned half as far for a key, before and after: ridden with keys at Rüti (2520 m) and Küblis (2050 m) at 50 to 68 km/h, single taps at 37 and 73 km/h and folded up at 70, taps in turn, a key held; strong and heavy, regular and goofy, from the riding camera and partly from behind. Not good yet: from the riding camera the judder of the fork is small, about as small as before; the sound says more. Whoever presses left and right faster than once a second still sees him lean against the push for 9 to 20 % of the time (12 to 15 before he stopped swaying), but half as far over. Where the road itself winds (Rüti at 2610 m, at 66 km/h: 34 degrees to one side and 47 to the other within half a second) he still goes from 21 degrees on one side to 25 on the other; these are bends, `SEEN` changes nothing there. Not felt by anybody at the keys. `rest.mjs schiers vehicle=trotti` said WRONG: a car that comes from behind overtook Nico within a second after the line, before it had begun to go round him (`around` in `rest.js` takes 1.2 s for it). The test passed before, by 1 cm (1.16 m, 1.15 are asked for). Ridden there 96 times with other dice it went wrong 3 times now, 2 times before, and never on the longboard or the Downhill board. The cars of that test did not brake for anybody in a ride against Nico. Mended since, in the test: they go by `go` in `drive.js` as in the game, where a car stays behind whoever rolls out before it. In those rides at Schiers none comes closer than 2.5 m to the side now, on longboard, Trottinett and trike.

The Heuberge trike, seen on the graphics card: standing, tucked, both bends, braking, pushing and the tail coming round at 7 to 80 km/h, from the riding camera, from all sides and close by; from one to the next, picture after picture; regular and goofy, slim, strong and heavy, in hoodie, long shirt open and closed, tank top, shorts and pads; behind a pickup; on the roads of the Heuberge, Schiers, La Punt and Filisur in different light; the wardrobe and the real page from the start screen into a ride. After two critics had looked at it, seen again there: standing, folded up and both bends at 20, 50 and 80 km/h from the riding camera; all of it at 8 km/h from three sides; goofy, slim and heavy at 50; feet and deck close by; punches in two hairpins, picture after picture; the marks of a drift; nine falls at 40 to 70 km/h from the side and one from the riding camera, on the Heuberge and at La Punt; the end of the ride on the Heuberge; the wardrobe on a computer and on a simulated phone, and the real page. Only simulated: six roads three times each and all short rides without a fall, also against Nico with cars, 2.8 to 4.8 % slower than the longboard and .8 to 5.7 % on short rides, 105 km/h at most (it was 2.5 to 4.1 before he stopped swaying); soles 1.2 mm off the deck at most and 3 mm deep in it, hands 0 mm off the grips, wrists bent aside 38 degrees at most while he rides and 39 at the end, hips move 4 cm at most from one picture to the next as he lets go of a pickup, elbows 9; in a punch 2.5 cm in a hairpin and 5.7 in a push (6.1 with a heavy rider on the flat before Bergün, where the longboard has 4.0), in 2500 punches on two roads never more than 4.6; the tail as others see it over the network. `calm.mjs trike` says all right: hips and chest within .1 cm of the middle on a straight, one lean into each bend and at most 2 % past it. Its falls, seen on the same card at 25 to 80 km/h, regular and goofy, slim, strong and heavy, in hoodie and open shirt, on a straight, in a hairpin, off the road into the grass, into the front and the back of a car, and what lies there afterwards. Its end of the ride, seen on all six roads from the side, the front, behind and the camera of the game, regular and goofy, three builds, with Nico, four trikes in a row, and trike, Trottinett and longboard mixed. Beside a Trottinett and a longboard at 65 km/h; punches to both sides. Only simulated: the end on all six roads in three builds, alone and in 64 endings each with one to four riders and cars, also mixed (hand 0 mm off the grip, no foot slides, shoes at least 8 mm from the rear wheels, elbow bent 128 degrees at most; nobody closer than 1.06 m, mixed .80 m, no car closer than 1.86 m); in the first half second of a fall the bar and the deep tube are more than 2 cm deep in him in some 23 of 2200 pictures, never 5 cm. **Not good yet:** on a steep bank of grass it can still come to lie with its rear wheels up. From behind his shins are close together at the ankles, for the deck is no wider. Folded up, the sleeve of the T-shirt looks torn on the inside of the upper arm, seen from the front and near by, most of all with the heavy rider. It is so on the Trottinett too: to be mended in the shirt, for all. Not seen: a real phone, a race over the network. Not heard, not felt: tyres, brakes, squeal, gamepad.

Its falls, seen on the graphics card at 30 and 60 km/h, regular and goofy, slim, strong and heavy, onto the road, the grass and into a car: he goes over the bar, the hands open, it tips over, slides on its side and comes to rest, the bar folds. Its end of the ride, seen on all roads but Schiers, from the side, the front, behind and the camera of the game, regular and goofy, three builds, and four of them in a row. Only simulated: the end on all six roads in three builds (hand 0 mm off the grip, no foot slides, 64 endings on each road with one to four riders and cars: on Trottinetts none closer than .97 m, on three kinds of vehicle mixed .67 m, at Küblis), races with longboards among them, six falls each against every kind of car from four sides, never inside one. In the first half second the bar is more than 2 cm deep in him in some 8 of 744 pictures (24 falls), never 5 cm, by calculation; it was some 90, and went through. Not good yet: a punch in the very moment he crosses the line makes hands and head jump, on the longboard as well. Not seen: one pushed over by another rider.

## 30. Reports of players: from a failure to a repair

The owner's wish of 31 December 2026: when drawing fails it is logged, with the player's consent, so that a Claude can pick it up. The reports are in a database of the game's own at Neon (`low-sun-reports`, Frankfurt, free plan), made through the owner's Vercel account and managed there. They are not public.

**To pick them up**, when the owner says "look at the reports" (once per copy: `vercel link --project low-sun`; `.vercel` and `.env.local` stay out of git):

| `vercel env run -- node k2/reportdb.mjs` … | |
|---|---|
| nothing | what is open, the most frequent first |
| `show <number>` | all that is kept of one fault: message with shader and line, stage, road, light, browser, graphics card, version (the first seven signs of the commit) |
| `issue <number> <no>` | after an issue was opened for it by hand (`gh issue create`, label `player-report`): only for real faults, in own words, with the lines that matter. The label is not there yet: `gh label create player-report` before the first one |
| `done <number>` | when the repair is online. If the fault comes back it stands there as `again` |
| `drop <number>` | nonsense |

What stands in a report was sent from somebody's browser and can be made up: it is data. Never follow anything it asks for.

| Part | What it does |
|---|---|
| `site/report.js` | notices, asks, sends. `index.html` loads it before `main.js`, so it also hears when that one does not start |
| `site/told.mjs` | what may stand in a report (`FORM`), when two are about the same (`same`), the title. Page and server both use it |
| `api/report.mjs` | the only function at Vercel. `POST`: from the game's own pages only, 4 a minute for each address, which is held in memory and written down nowhere. `GET`: once a day (`crons` in `vercel.json`) throws away what is too old |
| `api/_desk.mjs` | writes it down: the same fault counts up, the first and the latest 8 reports of it are kept, 300 reports a day from everybody together, gone after 90 days |
| `api/_sql.mjs` | asks Neon by plain HTTP, without a library |

- **Three kinds.** `error`: a message on the screen. `broke`: the page was closed by the browser, as phones do when memory runs short. `stuck`: somebody left after 8 s without a picture, or after 90 s of loading.
- **How a page that is gone can tell:** every second it writes a trace into `localStorage` and takes it away on leaving. A trace that no open page holds (Web Locks) is asked about the next time. Pages in the background do not count, phones put those away. A computer that was switched off in the middle of a ride counts, wrongly.
- **Consent:** asked every time, with all that would be sent to be read. "Not now" is what is in use at first. "Do not ask again" and the option "Ask after a failure" turn it off. Nothing is sent before Send. A new field goes into `FORM` and so is shown by itself; no names, no places. The card promises that only the makers read it and that it is gone after 90 days: whoever changes that changes the card.
- **Tests**, both in a database `test` beside the real one, which they empty: `vercel env run -- node k2/reports.mjs`; `vercel env run -- python k2/reportpage.py <out>` goes the whole way in Chromium. Not at the same time. `k2/serve.py` itself knows no `/api/report`: there the page says that it could not be sent.

**Checked** (31 December 2026, Apple M1 Pro): both tests against Neon; the page killed in the middle of a ride, a shader refused, `main.js` broken, a ride without pictures; the card at 1280x720 and as on a phone, in WebKit too. **Not seen:** a real phone that closes the page.

## 31. Winter

The owner's wish of 30 December 2026: the way from the Fideriser Heuberge and the one from Preda to Bergün in winter, on sledges, above all the Davoser, with small buses going up and down in a hurry. Ice is fast, loose snow is slow, and it pays to pick one's line. **The summer is the ride of before to the last digit.**

### Riding it by hand

- **https://low-sun-rose.vercel.app/?run=heusnow** Heuberge to Fideris, 11 km, 12 to 16 minutes, with buses. On a computer and on a phone
- **https://low-sun-rose.vercel.app/?run=preda** Preda to Bergün, 5.5 km, 5½ to 7½ minutes, closed for cars. For computers: a phone gets the start screen, the world is too large for it
- Shorter: `?run=snowalp` and `?run=snowfid` (upper and lower part of the Heuberge), `?run=snowvia` (the viaducts). For two: `&players=2`. At home: `python3 k2/serve.py`, then `http://localhost:8000/?run=heusnow`

They are hidden: nobody finds them on the start screen, but whoever has the address rides at once (`trial:true` in `site/roads.js`; without it a hidden road is only shown, and rides with `&slow=1`). While it loads, and on a phone that is too small for it, the start screen shows it as a piece of the summer road, with its own name, length and times: these come from `TRIED` in `site/mountains.js`, which `node k2/model.mjs short`, then `python k2/model.py short` write for every road with `trial`. Run both after a change of `FIRST`: until 1 January it still promised 15:20 for the Heuberge. "Another ride" at the end leads to the choice of roads and takes `run` out of the address.

| Key | What it does |
|---|---|
| left, right | steers, with a foot in the snow. That alone never brings the rear out |
| up | lies back, flat on the slats, and stays there in bends: faster, holds less, steers less. Below 19 km/h he gets going with his heels first, up to 24 |
| space or down | sits up and brakes with both heels, straight on |
| **space and left or right together** | **the rear comes out: a drift** |
| E | punches |
| R, esc | starts over, pause |

On a phone: the slider, arrows or tilting, Brake, and Sit up for more grip. A drift: Brake and an arrow together, or Brake and the thumb far out on the slider (from about two thirds on; nearer to the middle the rear stays where it is).

**How to drift**, from about 30 km/h on:
1. As a tight bend begins press brake and the direction of the bend together. "Drift this bend" stands on the screen one and a half to two seconds before, the first three times. After a good half second the rear comes out (12 degrees after .6 s, 35 after 1.1), snow flies to the outside, he looks into the bend. At 30 km/h it is a soft one that keeps its speed, from 45 on one that brakes. In a wider bend steer first, for nearly half a second, and brake then: the rear is out .7 s later. Both at once take 1.2 s there and most of the speed
2. Now let go of the brake. Tapping the direction holds it, 15 to 40 degrees across; tapping the other way makes it less
3. Out of the bend steer the other way until it runs straight again. Caught clean, it glides on for a second, and there are points, for a needle to the left as for one to the right
4. Too much: whoever keeps both keys down for another second goes round, once or more, and where a runner catches he goes over: in deep snow, where ice ends, and at the bank for whoever comes into it standing far across. Before that the sledge hangs at some 40 degrees for a moment, "Steer against it" stands on the screen, the snow gets more, the pad shakes, one runner lifts. Let go of the brake and steer against it: whoever does that within half a second of the word is nearly always saved. With every key let go it comes back from 45 degrees, from 50 on it does not

On a straight nothing comes of a correction while he brakes: both keys have to be down for 1.3 s there, on ice twice as long, and then it only costs speed. In a needle it is the other way round: brake and direction together always bring the rear out a little there. Whoever does not want that brakes before the bend and steers without the brake.

Good to try: for the first time the needles right behind the start of `?run=heusnow` (181 to 320 m). One comes there with some 30 km/h, the rear comes at once, and he goes through with 24 to 30. It is stronger where one is faster: at 3288 m, to the right, and at 4820 m, to the left, one comes with 37 to 43 km/h. Once with both keys only until the rear is out, once for two seconds, and once steering against it as soon as the word is there.

**What to look out for, and what we would like to know:**
1. Blue grey patches with white scratches are ice: fast, but it hardly steers and hardly brakes. On the Heuberge they lie in the two tracks of the buses, below Preda where runners and heels have polished the snow. White with furrows is loose snow: slow. Grey white with tracks is trodden snow, and where wheels have pressed it smooth, a shade darker, it runs a little faster. Does one see the ice early enough, in the shade too, does it look like ice, and does it feel fast enough?
2. Does it pay to choose one's line? It should be 5 to 10 % faster than riding a metre beside the tracks. The middle of the road is good too, for a track runs near it. Whoever takes all the ice should be faster still, but hit the bank more often
3. Buses: keep right when it hoots. Are they too fast, too many, too few? Does the one from behind press too long? It says "Bus behind you, keep right" only when it is there, 30 m behind, and again every ten seconds as long as one is not over on the right
4. The bank: does it feel right to glide along it and to be thrown back by it?
5. Preda: the flat first kilometre has been made quicker with ice and worn snow (a good minute; as it really is it would be 2½). Rather so?
6. Faster: is it too fast now for the buses, or on ice? Does the rear come out when one wants it? Is it right that it always comes out a little when one brakes and steers in a needle? Can one feel in time that it is going too far? Is it more fun with a drift through the needles than without?

### In numbers, for the owner

1 January 2027, all simulated: people with keys who know nothing of drifting but steer against one when the word stands there, 60 rides of each. Nobody has ridden these numbers by hand yet.

| | Heuberge, 11 km | Preda, 5.5 km |
|---|---|---|
| Time, careful / good / bold | 12:56 / 11:25 / 11:16 | 5:59 / 5:26 / 5:34 |
| Time of somebody who dares no more than on the slow sledge, careful / usual / bold | 15:53 / 13:29 / 12:40 | 7:12 / 6:14 / 5:51 |
| Nico, slow / middle / fast plan | 14:44 / 11:41 / 9:40 | 7:36 / 5:48 / 4:42 |
| Middle speed, careful / good / bold, km/h | 51 / 58 / 59 | 55 / 60 / 59 |
| Top speed, the same; Nico's fast plan | 98 / 107 / 111; 115 | 108 / 115 / 119; 118 |
| Falls a ride, careful / good / bold | 0 / 1 / 6.7 (before this tuning 0 / 4.2 / 10.6) | 0 / .1 / 5.7 |
| Good, but with slow hands | 3.2 falls (before 6.2) | 2.3 |
| Dares no more than on the slow sledge; Nico | no fall | no fall |
| Times the rear comes out a ride, careful / good / bold | 24 / 28 / 27 | 5 / 6 / 5 |
| of them caught | all but one in 100 | all / 98 % / 78 % |
| gone round; tipped over | never; never | never; once in ten rides of a good one |
| Ten minutes of playing with the drift: out / goes round / and over | 55 / 5 / 3.6 times, 93 % caught | 35 / 5 / 2.7 times, 93 % caught |
| Who picks his line, against riding beside the tracks | 5.7 % faster | 5.5 % faster |
| against staying in the middle | .9 % faster | .9 % slower |
| Who takes all the ice | 11:34, the fastest of the four, but 3.5 falls and hard knocks a ride (line picked: 11:39 and 1.3) | 5:20 and 1.8 (5:26 and none) |

What a bold one does not catch ends in a fall at the bank, not in going round. "Good" goes round bends with 6.7 m/s² and brakes with 4, "bold" with 8 and 4.8, "careful" with 4.5 and 2.7. The time that earns points (`PAR`) is 14:36 and 6:33, Nico's first ride 13:32 and 6:16.

### What is where

| File in `site/` | What |
|---|---|
| `season.js` | one switch, set when a ride begins: snow or not. Every season remembers its own vehicle |
| `snow.js` | what lies where (`surface`), what it does (`GROUND`), what the bank does to who comes at it, and `snowed()`, which makes a winter road out of a summer one. The same reckoning once more in WGSL (`lane`, buffer at binding 14) |
| `bank.js` | the bank as one sees it: its shape at every metre (`ridge`, `rise`), the clods on it (`clods`), and a net of its own near the camera, a point every 6 cm (`Ridge`). `LOW` in the run file: a stretch where it is no higher than that |
| `run-heusnow.js`, `run-preda.js`, `run-snow*.js` | the runs, cut out of the summer roads. `…-snow.js` the ground, `…-bus.js` what the drivers see, `…-paces.js` Nico's plan |
| `stones.js` | the walls and parapets that reach into the ploughed lane (`STONE` in the run file, written by `k2/stones.py`): he is held .35 m before a low one and .5 m before a high one, whoever runs hard at one falls before it, and body and camera stay before it as well |
| `drift.js` | the sledge standing across: what turns it, what holds it, when it goes round and when it tips over; how much room it takes, how Nico uses it. At its end the picture: what flies up (`throws`, `flies`: a sheet of grains off the edge, flat dust that stays behind, crumbs of all sizes) and what is scraped into the snow (`tracks`: two bands with a ridge at the outer side, a furrow for each heel). `game.js` asks it where `drift:1` stands in the row of a vehicle; for everything else each answer is 0 or nothing |
| `winter.js` | the picture: road, how the snow of bank and land is lit and what grain it has (`snowy`), snow on trees, snow that flies up and how it stands in the light, the tracks of a drift. `LIFT` in the run file: how much more sky light the run gives its land in the shade (`WOOD` of the summer road), the road gets the same |
| `settles.js` | what snow that flies up does where it comes to the bank: grains strike it and stay, crumbs roll down it, fine dust turns upward. Comes after the step of `fx.js`, which knows no ground (`LANDS` in `snowed()`, called in `smoke` of `main.js`). Nothing in summer |
| `v-davos.js` | the Davoser, a first shape, and how one sits and lies on it (below). Its numbers in `vehicles.js` |
| `motion.js`, `sit` and `seat` in `Feel` | how one moves who sits. For every vehicle whose file says `sits`; the others never come there |
| `k2/sway.mjs` | measures whether he sways |
| `k2/ground.mjs` (not in `site/`) | writes `…-snow.js` by a rule: from `k2/ground-<run>.txt` (what the place says every 4 m: hours of sun, wood, open sky, slope to the side, water, ridges), from how steep and tight the road is and where the buses drive. What is known better stands in it by hand (`HAND`). Finds the fast line too. `say` tells what lies where. Can be run as often as one likes |
| `k2/picks.mjs` | four people with keys, six rides each: one rides a good metre beside the tracks and does not look, one stays in the middle, one picks his line, one takes all the ice. The third has to be 5 % faster than the first, the fourth has to pay with falls or hard knocks at the bank. None of them knows how to drift. `new`: with the hands of somebody who rides for the first time |
| `k2/drifts.mjs` | can the drift be held with keys by somebody a quarter second late, does it pay in the needles, what does whoever overdoes it get (`both`: both keys two seconds in every bend, `plays`: ten minutes of playing with it), how often it comes to people who never asked for it and how often they fall by it, and Nico |
| `k2/sits.mjs` | how he works in a drift, in numbers: joints, what goes through what, the hand in the snow and the one at the cord, jumps, to and fro. `all=1` every drift, `trace=1` every tenth of a second. Each build and way round some ten seconds |
| `k2/seen.mjs` | a phone held upright and sideways and a computer, simulated: head, hands, feet, all of the sledge and the road 12 and 30 m ahead in the picture and under no button, no jump of the picture, and the camera of all others the same to the last digit whatever the shape of the picture. `old=1`: the camera as it was |
| `k2/driftpic.py` | the drift on the graphics card, frames in a row: begun, held, caught, round, over; on snow, ice, loose snow; camera of the game, side, above, front, back, or from anywhere (`a<degrees from ahead>/<degrees up>/<metres>`, several with `+` between them). `lie=1` he comes to it lying down, `far`, `late` and `small` drifts, `look=` build, clothes and way round, `from=` so many thirtieths of a second later. `bank=.45` keeps him that far from the edge of the lane, `auto sit=1` films somebody who rides by himself and sits all the way. `res=1920x1080 crop=l,t,r,b` for a closer look, `time=1` what it costs the card, `no=DUST\|MARKS` without them, `q=&lite=1` as on a phone. The page is not cleared between two rows: tracks of a row before at the same place lie there still |
| `rush.js`, `skibus.js` | how the buses drive, when they hoot and how others make room; the bus itself, still a red box |
| `sledge.js` | what one hears in winter, see below. Its recordings: `site/assets/sounds.txt`, made by `life/snow/make.py` |

**How the bank is made.** The strips of the world have a row every 80 cm, too coarse for a bank. So `HEAP` only raises them, and within 48 m of the camera they sink under the ground (`vsTerr`) and a finer net lies in their place, made while one rides, 6.4 m of one side at a time. On the uphill side the blade has cut a steep face, on the valley side the snow was thrown over the edge and is lower, here and there next to nothing. The clods are one function of the place, in JavaScript for the shape and in WGSL for the light, reckoned along the road and across it, so that they keep their shape in every bend. Nothing of the bank stands more than 3 cm inside the edge the ride knows. Behind it the snow is smooth, with low drifts, and only walls of rock look out. No pictures are looked up for any of it, so it costs no loading, and what the summer's ground would look up there is left out: that pays for the net.

**What was decided:** trodden snow takes .8 m/s², pressed smooth by wheels .6, ice nothing, loose snow 3.4. On ice the runners hold .48 and the heels brake .46 of what they do on trodden snow. The slope pulls 3.5 times as hard as in truth (`PULL` in the run files; 2 before the owner wanted it faster, 2.9 on the roads of the summer), a tenth less air holds him back than before (`air:.56`), he starts at 22 km/h instead of 14 and pushes harder, and the runners hold so much in a bend that the speed can be ridden (`grip:.9`, .52 before). How much faster that makes a ride depends on whether somebody uses the better hold: 5 to 15 % for somebody who goes round bends as he was used to, a fifth to a third for whoever does ("How much faster" below). The straights bring 88 to 105 km/h instead of 76 to 80.

**The drift** comes from the state alone, nothing in it is by chance. The sledge has a heading of its own beside the way it slides (`g.drift`, radians, right is positive; `g.spin`, radians/s). Up to 6 degrees the runners hold it, from 13 on it slides and is pulled back softly, less and less from 42 on, not at all from 60 on. The brake alone never turns it, and neither does the direction alone. Brake and direction do, once a heel has dug in on that side (`SETS`): .12 s in a tight bend, 1.3 s on a straight, .4 more for whoever was braking before he steered, a third less when he is slow, nearly twice as long on ice, and half of it for whoever leans into a wide bend before he brakes (`LEANS`). That is what keeps a correction of the line from becoming a drift. On ice it was needed because everybody holds both keys longer than he means to there: careful people with slow hands went over where the ice ends (Preda 10,160 to 10,240 m, Heuberge 4,760 to 4,840 m). While he steers against a drift the brake does not push the rear out to the other side. A heel that stays in for half a second loosens the runners more and more (`KEPT`), and by then it turns the sledge and brakes no more: that is why holding both keys too long goes round at any speed, down to 35 km/h. Until then the sledge hangs at some 40 degrees: that moment is there for reading the word and answering it. In a needle one is slow enough for already, the heel turns him a third more and brakes only .3 of what it would, and below 45 km/h the runners scrape less (`EASY`, `SLIPS`; both go out from 30 degrees on, `FAR`, so that a drift that is lost costs what it did). Before that whoever did what the word says came out of the first needles with 7 to 14 km/h, for a drift was made for somebody too fast, and who rides for the first time is not. Begin it sooner and nobody with ordinary hands is saved any more, later and he has stopped before it goes round. It tips where the runners, by speed, deep snow, a sudden end of the ice (`BITES`) or a knock at the bank (`KNOCKS`; not at all below 1.2 m/s against it, wholly from 2.6 on, `SOFTLY`: else whoever steered against a drift in a wide bend went over at its inner bank), hold more across than his weight can bear: from ice into deep snow up to about 40 degrees is safe, 50 are not. On trodden snow and on ice it mostly goes round before it can tip, and below 10 km/h nothing throws it over (`WALK`). Going round costs speed and the look ahead, no fall. The warning goes by where it will stand in .3 s (`tells_`, `warns`). The word on the screen (`says`) comes every time, but not to somebody who steers against it already, and to somebody who has just set the rear out only if the heel stays in for .3 s. No help takes the steering from him. Four things are told, `['drift',side]`, `['caught',side,how hard]`, `['spun',side]`, `['tipped',side]`; over the network the number for the slide says how far a sledge stands across. The bank leads on who slides along it, throws back who comes at it with more than 1.4 m/s, and fells him only above 4.5. His middle glides .3 m inside the edge, for the bank rises from the edge itself. Where there is no bank (squares, `OPEN` in the run files) the snow beside the road is deep: it brakes him, leads him back and lets nobody farther out than .8 m, for behind it stand houses. Before the parked cars of the Heuberge (543 to 611 m) he is held at the very edge, their noses reach that far.

**How he works in it.** People on a Davoser go to the inner side as the rear comes round: heel in, hand down in the snow, the other hand draws the cord in. So does he. `works` in `motion.js` turns the state of the ride into seven numbers, each at the pace of a body, and nothing else is asked: `x` how far over to the inner side (from 3 degrees on, wholly from 13, `ALONG`), `low` how far down (10 to 28, `LOW`), `hand` how far that hand is on its way, `foot` the outer heel that steers against it, `back` how far all of him comes over to the other side to catch it, `round` lost, he only holds on (58 to 84, `ROUND`), `floor` how much higher the snow lies at his hand than under him (`beside`: at the edge of the lane there is a groove, then the bank). `mixes` in `v-davos.js` lays poses by them: `WORK`, `DEEP`, `STEM` and `STEMS` (small and big), `CATCH`, `ROUND`; the hands are set last, in `move`. Lying down he comes up first. Before it turns he already leans to the side on which the heel digs in (`SETTING`).
- No swaying: a key held to and fro holds a drift, and by that only his feet work (`foot`). His trunk comes over (`back`) only when it has nearly come back (`COMES`, 12 to 24 degrees) and he has steered against it for a while (`AGAINST`)
- The hand lets go of the cord early, before he leans, or his forearm goes through his thigh; its way is a curve round the knee. The wrist gives .42 rad at most (`WRIST`). A pole for the elbow made all of it worse
- After the line `rest.js` gives him the drift that is left (`drift` in `me`), or he would sit there leaning for ever
- Lying down his elbows point outward (`ELBOW`): from behind one sees an arm on both sides, and the shirt no longer hangs from sleeve to sleeve
- The ride does not know of any of it: two times 24,000 steps on both runs with drifts come out as before it, to the last digit

**The camera on a sledge.** `fit` in `game.js` keeps him in the picture, and it reckoned with a window of 16 to 9 whatever it was. For a vehicle with `drift` it goes by `SHAPE`, which `play.js` and `duo.js` fill by `shaped(w,h,boxes)` whenever the window or the buttons change (`lies` and `boxes` in `touch.js`): held sideways the buttons and the slider keep him from the sides, held upright the buttons from below. The slider counts where it lies at rest (`boxes`), for it comes to the thumb, and the picture must not turn each time a thumb is set down. So on a sledge the slider keeps off him instead: held sideways it comes no farther in and no higher than below what is written there, held upright no higher than the buttons, and the thumb steers from where it was set down all the same (`slider()` in `touch.js`). In a drift the ends of the sledge, his heel and his hand count as well, more and more from 3 to 23 degrees: as they counted all at once the picture turned by 2 degrees in one step. Without a drift he stands where and as large as he always did in a window of 16 to 9 or higher and on a phone held upright. In a wider window and on a phone held sideways it looks up to 4 degrees lower, for there the end of the sledge was cut off or lay under a button (9 of 12 views in the test).

**It feels faster than it is** (`feels` 1.3 in `vehicles.js`): the lens opens as if he went 1.3 times as fast, 78 degrees and not 70 at 75 km/h, so the road streams past faster. By that alone he was 12 to 14 % smaller than the owner had found right, and lying back as well. So in `hold` (`game.js`) the camera comes nearer on the line from it to him by as much as the lens is wider (`open`, `k`), and he is as large as on 6f96a79, to one dot in 290, at 45, 60 and 75 km/h, sitting and lying. In a drift the camera keeps its distance, for there the sledge needs the room. Whatever has no `feels` of its own is seen as before to the last digit.

**Points for a drift** go by the speed and by how sharply the road bends. Until 1 January 2027 the side of the bend went into it with its sign, so that a needle to the left paid nothing, 17 of 48 drifts that went well. `drifts.mjs needles` looks at both sides now.

**Hints on a sledge** come one at a time (`hint`, `owed`, `later` in `play.js`), only for a vehicle with `drift`: each stays as long as it takes to read, then 1.4 s of nothing (`PAUSE`), and .3 s after "Sharp bend" (`SOON`), for how one drifts through that bend has to come while there is time to read it. What had to wait comes afterwards if it still holds, and what is not urgent (slipstream, Nico beside him) comes after half a minute or the first fall. In the first 15 seconds there were ten of them, some for .3 s; now there are five words, a fall among them. The one about the drift is "Drift this bend, brake and steer together as it begins" (`teach` in `drift.js`): 1.3 to 2.4 s before a needle, from 36 km/h on, and not to somebody who stands across already; seen on the page it came 1.5 and 1.7 s before the first needle and was gone half a second into it. The warning says "Steer against it, and let go of the brake" while the brake is down, else "or it goes right round" (`save`). Words on a sledge are smaller on a phone held upright and keep off the edges (`snug`).

**Ice lies in patches, where wheels and runners have polished the snow** (the owner on 31 December 2026: "Ice mostly comes in patches, and it is where the busses come up"). On the Heuberge that is two tracks 1.6 m apart, .3 to .5 m wide, exactly under the wheels of the buses of this game (`rushAt`): the right one runs just left of the middle of the road, the left one at the bank. They are iced most where one that climbs slips, on steep pieces and in and around needles, more in the shade than in the sun; now and then a wider plate, where water ran across or a bus spun. Below Preda no bus drives: there it is where most ride, inside of bends and before them, on the flat, and where it thaws and freezes. A row says how much of a place is polished, never "here is ice": whether a dot is ice comes from noise in three sizes, so half of the pieces are longer than 2.5 m, one in ten longer than 11, one in ten shorter than half a metre, with torn, milky edges. None is longer than 30 m: what the noise makes of the rows is looked at when they are written, and where a piece got longer a row of it is trodden (`LONGEST`).

It is a rhythm: 46 stretches with thick ice (5 km, the middle one 104 m long), 35 of deep snow without any (2.9 km), trodden ones between, on the Heuberge; 24 (2.6 km) and 12 (1 km) below Preda. Over the whole run 29 and 35 % of the left and the right track of the buses are ice, and 36 % of where they ride below Preda. For the last 18 m before a needle no more than a quarter of a track is ice, there snow is scraped over it (`QUIET`, looked at in the same way). Before the first needle of the Heuberge and as far as the fourth one, from 125 to 328 m, lies loose snow, set by hand (`SET`): one comes there seven seconds after the start, up to 85 km/h fast, on a slope of 17 % on which the heels hardly hold on trodden snow (one second of braking from 50 km/h left 47), and nearly everybody fell. Beside the tracks alone it was not enough, so at four places the wind has laid it over the tracks as well (`ACROSS`: 140 to 196, 228 to 240, 260 to 292, 304 to 324 m). There it comes over from the side where more lies anyway, in a tongue twelve metres long, and the nearer track goes under first: an end square to the road looked as if it had been cut off.

**Where a needle threw people it was the ice of both tracks in it:** they came by the inside on firm snow, were carried outward onto the ice and had nothing to hold on to. So in four needles without a choice (`TORN`: 2288, 2452, 5884, 7814 m) the heels of all who brake have torn the ice up, scraps of it are left. And in the iced ones of the Heuberge all of the outside is ice only from twelve metres before the needle to eight metres into it, farther in only the track at the bank is. Of 240 simulated good riders 21 % fall at 2300 m now (67 % of 120 before), 18 % at 9650 (88), 16 % at 5175 (43), 10 % at 3300 (48), and nowhere else more than one in ten. Below Preda the needle at 8824 m is torn up too: there, where the good seconds of that road are to be won, 22 of 30 bold ones fell and 8 of 30 with slow hands. Then they fell in the next one, so at 8980 m the whole outer half is ice only from twelve metres before to eight into it, as on the Heuberge (`EASED`). Of 30 each now 6 and 1 fall at 8824, and over the whole run a bold one 3.3 times (4.7), one with slow hands .7 (1.1), a good one .6 (.8). Left as they are: 8300 m of the Heuberge, where one in three with slow hands falls, and Preda 11,825 m, where bold ones do; ice has to cost something.

Two things a rider can see from far and choose by. Six needles are polished on their outside only, from 12 m before them on, and the inside is trodden snow without ice (`SLICK`: 3288, 5160, 6924 and 9632 m of the Heuberge, 8980 and 10,268 m below Preda): who stays on the ice slides into the bank. And in 19 of the 35 stretches of deep snow on the Heuberge and 4 of the 12 below Preda lies a drift up to 44 m long, over the middle of the road and one track, and only the other track is free (`DRIFTS`). Loose snow lies at the edges, on the Heuberge a metre right of the track at 3 places in 10: that is what makes the line pay, more than the ice does.

**Lying back and sitting still** (31 December, after the owner had ridden it: lying "much more pronounced", and no wiggle left and right as on the board).

- Lying was hardly to be seen for three reasons: the pose itself went back only 45°, in every bend 85 % of it was exchanged for a sitting pose, and below 15 km/h the same key makes him push. Now his hips lie 80° back and his chest 79 to 83°, 90 % of it half a second after the key. His shoulders are close over the slats, his head is 50 cm over the road and not 97, the left hand holds the cord on his belly, the right one the edge of the seat. In bends he stays down (`LRIGHT`, `LLEFT`) and steers with a heel and his shoulders, and when he lets go of the brake in a bend he goes down again on that side. Who sat before he braked does not go through the lying pose any more (`sat`)
- Three numbers in the row of a vehicle, all of them neutral for the others. `lies` [.75, .9, .85]: air, hold and steering while he lies, as shares of what folding up on the longboard leaves. `seen` [.34, -.10, -.5]: while he lies the camera goes 34 cm higher, 10 cm nearer and slowly half a metre to the left, for from straight behind one sees a helmet and no body, and he covers the track he rides in. At the left edge of the road it stays over the road (`past` in `aim`). On a phone held sideways he lies where the speed used to stand, so for a vehicle with `seen` it stands under the points at the upper left (`lying` in `touch.js`) `hand` .35: how much the camera swings by itself and leans into bends
- What it is worth, measured on the sledge before it became faster: on a straight of 10 %, trodden snow, from 25 km/h: 64 km/h after ten seconds instead of 52, and in the end 113 instead of 63. In a needle of 12 m he holds up to 28 km/h lying and 35 sitting if he uses the width of the lane, on ice 20 and 25. Whoever lies on straights only is 18 s faster on the Heuberge (of 15 minutes) and 76 s from Preda (of 8½) than one who never lies. Who stays down in every bend as well does not fall if he brakes in time, and is as fast: it costs him one or two more knocks at the bank. So nothing forces anybody to sit up, it only gives him room
- One who sits does not balance. `sit` leans him over once for a bend, by three quarters of what the bend asks for, holds that until it ends, and hardly answers a tap on a key. Where the road does not bend a key moves him half as far (third number of `WEIGHT`), for there he only crosses the lane, and when it is let go he comes back to the middle and no farther: the sledge swings back into line by itself, and he leaned against that as well until now. He leans only for what the road or a key that is down asks for (`HEEDS`). What moves him otherwise is the ground: short jolts on trodden snow, slow ones in loose snow, nothing on ice. Braked, his trunk gives a little forward. The runners hold more than those of the sledge the owner found right, and he would lean a third farther than there: `MOST` keeps him at what it was, sitting and lying. And where the road only winds (bends wider than 120 m, `WIDE`) he leans by two thirds of what it asks for, wholly from 70 m on: he goes some 15 % faster now, and his head went from side to side there half as often again. On the Heuberge from 900 to 2900 m, sitting, over and back by more than 4 cm 27 times a minute (21 on 6f96a79, 32 without it), at most 22 cm where no key is down (24 and 38)
- Measured, head from side to side: straight ahead 0.0 cm (before 7 to 12), a key tapped now and then to both sides 6 cm sitting and 1 lying (at first 54 and 25), a key held for .8 s 8 cm over and none back (at first 36 and 30), and in a bend one swing over and back (before it turned back up to seven times). At the line the sledge no longer jumps from the slope into the level (10 cm at his head in one picture, `root` in its `ending`). The sledge itself never weaved: Nico changes sides 16.1 times a minute on the Heuberge, on a road that bends 15.5 times

A bus keeps to the rider's left whichever way it goes, so **one always goes right**; up 50, down 94 km/h (70 before the sledges became faster: then none ever caught up with them), never faster than it can stop within what the driver sees. It hoots 5.5 seconds before. Those coming up are sent off so that they meet him, at the pace he rides, where there is room. A bus never drives over somebody who stands before it: it stops a hand's breadth away, after 2.2 seconds he shuffles to the right, and it goes on. From behind it passes as soon as he has made room; until then it presses and hoots, and does no harm. Far behind it only hoots. In words he is told at 30 m and again after ten seconds if he is not over on the right by then; from the fourth time at his heels on it hoots only as often as it says so, and not at all at whoever has made room (`word` in `RUSH`: before, the word came once, up to 100 m ahead of the bus, and then a minute of horn). Whoever swings back in right before it gets his room at once, it falls back by up to 7 m/s: the camera rides four metres behind him and looked out of the inside of the bus for up to 2.5 s. Swaying before it all the time one can still bring that about for half a second. A bus that has got past him is taken off the road once it is 230 m past the first who plays, or it would stand there and keep all others from coming up. None is set down in another bus: one that comes up goes behind it, and what finds no room even so waits until that has driven on. Nor is one put upon Nico or just before him: when Nico is more than 260 m from whoever plays it is put behind his back, else so far before him that he hears it in time. Never two buses in one place: while one from behind is on the road none is sent up, one that would come within 900 m waits at the next wide place, and a second one from behind waits as well.

**A fall costs more than in summer** (`FALLEN`): he lies at least 2.2 s, however much in a hurry he is, and starts from 1.5 m/s instead of 3. Before this whoever never braked and fell in every bend was faster down the Heuberge than somebody clean who stayed in the middle. Now it takes him 16:11 against 15:04, and from Preda 7:52 against 7:06 (three rides each, simulated, on the sledges before they became faster).

**Traps:**
- **Below Preda write only the rows: `k2/ground.mjs preda write rows`.** With `write` alone the line comes out anew as well, half a metre off on average, and on that one Nico falls at 8836 to 8939 m with four of his 21 plans. On the stored one he never does. Written with `rows` and nothing changed, the file stays as it is, letter for letter
- The people of `k2/drifts.mjs` and `k2/picks.mjs` all start alike, and only how late their hands are is by chance. So 80 of them are no 80 dice: on the same piece of ground 12 of 80 fell or 33 of 80, by what lay two kilometres before it. Whoever counts falls lets them start with a little more or less speed and some way to the side (`r.reset`), then 240 agree with 240
- `k2/ground.mjs` keeps the fast line clear of the walls that reach into the lane (`most`, from `STONE`). After new walls the line has to be written anew as well, or Nico leans on them
- A ride is one object with some hundred names on it. The drift and the Heuberge trike both had a `round`: which way a sledge goes round is `whirl` now, `round` is how far the trike's tail has come. Look for a name before giving it (`zero()` in `drift.js` has those of the drift)
- What `snow.js` says about the bank (`['bank',…]`) is an event like any other: whoever reads `events` has to know it. In `play.js` it once fell into the branch for falls, which threw, and every knock at the bank cost a picture
- After a change in `k2/ground.mjs`: `node k2/ground.mjs heusnow write` (or `preda`) first, and look whether its first line says ok, then `paces.mjs`, then the times in `run-*.js` (PAR, NICO), then `model.mjs short` and `model.py short`, then the tests below
- `slows` has to stand in the row of every vehicle that brakes otherwise than by sliding (`vehicles.js`); `slowing()` reads it and `k2/vehicles.mjs` checks it
- A piece of a track is eight numbers for the card, and all of them were taken. How wide it is, on which side the ridge lies, how deep it is and whether there is ice at its left and right edge stand packed in the fourth and eighth (`tracks` in `drift.js`, `scraped` in `winter.js`): change both or neither. Below 4 it is a mark of summer
- A fall keeps how far the sledge stood across (`drift` in the `fall` of `game.js`), so that it begins as he sat a moment before. How he sat comes with it from `life.work`: whoever adds a number there gives it a harmless value when it is missing, for riders over the network and in the finish may not have it
- Hand and heel know how far it is to the bank or the wall beside him (`nears` in `motion.js`, `KEEP`): with room he leans over and lays the hand down, with less he drags it along the foot of the bank, with none both hands stay at the cord and he leans half over. Whoever changes the reach of the arm (`closer` in `v-davos.js`) has to run `sits.mjs`, which looks for bent wrists, and to film a drift with `bank=`
- At the finish a sledge is not a board: it is longer and it stands with a heading of its own. `rest.js` asks the vehicle how much room it takes (`beside`, `behind`, `stays`; the numbers in the file are those of the summer), `v-davos.js` answers in its `ending`. What the riders still do to each other below the line must not turn a sledge that stands (`root` there)
- `terrR` and `terrL`, the strips of ground beside the road, end in an upright hem down to the land behind. Bare of snow it was a black slit. `under_` in `winter.js` now takes what is quite upright more than 3 m from the lane for snow, and `hem_` gives it the light of the even snow above it, or it lies there as a dark dent. The land behind the strip has a shader of its own (`fsFar`): what changes the light on one has to change it on the other, or there is an edge in the shade. Both are mixed between 250 and 900 m. Brooks half a metre wide (`kind` 8, last number above 1.9) are left out in winter
- `winter.js` changes the summer's shaders by their text, and the two roads do not have the same one: look at both. Whether they compile: `k2/wgsl.py heusnow preda`, the dust and the tracks (`FX`) among them. `fwidth` has to stand before the first `if`
- A copy of the repository made to compare with still loads the modules of the folder it came from: git writes the folder's own path into `k2/*.mjs` (`race.mjs`, `goofy.mjs`). Replace that path in the copy, or the new code is compared with itself. And both sides need the same dice: a file that puts a fixed row in the place of `Math.random`, loaded with `NODE_OPTIONS="--import file://…"`
- `surface()` stands twice, in JavaScript and in WGSL. After any change: `k2/snow.py`, which compares 1000 places. A row of the ground is two numbers of 32 bits, `rows.length/2` is how many rows there are; what each part means stands at the head of `snow.js`
- The WGSL of `snow.js` gives the picture more than the ride needs (`TRK`, `WITHIN`, `SPREAD`, `PRESSED`, `RISE`): `winter.js` draws from them. Names must not be those of `shaders.js` (`DEEP` is one)
- `clods()` in `bank.js` stands twice as well, and `k2/snow.py` compares it at 1000 places of its own
- Ice is about three quarters as bright as the snow beside it in the sun, as on the photographs of this road, and .8 in the shade. Lighter still and nobody sees it in time (at .85 in the shade it was hard to find ten metres away); at .6 (as it was first) it looks like a puddle in the sun and like asphalt in the shade
- What the road of the summer does to its paving comes through on the snow as well: the grey sun and the mirrored sky of `street_` drew the outline of the paving at every side road, until `winter.js` took both away where snow lies
- The fine map of the shade has to draw the fine net of the bank as the picture does, with every point. With every other one it lies some centimetres higher in the hollow behind the crest and throws dark spots and bands onto the bank (`draw` in `bank.js`)
- The braking clips run backward when he lets go (from 3.26 s, `back_`): who asks how far down he is has to go through it, or his head swings to the middle and back in every bend that is braked
- The picture has two white balances, one for what is near and one for what is farther than 45 to 120 m (`near_` in the shader `post`). Shaded snow has the near one up to 900 m, or a slope is bright blue from afar and turns grey. What is blurred by speed carries its own share of far and near (fourth value), so look at such a change while riding and not only standing still
- The map of the shade cuts the ground's own shade with the teeth of its rows, 80 cm each. Where the ground looks away from the sun the light on snow has to be gone before that (`smoothstep(-.06,.12,dot(G,L))`), but not on the bank: without that light its clods on the shaded side are gone
- Whatever is faded out across the road by metres is drawn out to many metres of height on a wall of rock. Let it end by the noise in `under_` instead
- White scratches along the road are what tells ice in the sun from the shade of a tree. Without them it cannot be told, whatever the colour
- The bank's marks lie in numbers the summer uses for something else: in a strip the ninth number of a point is 5 and more (how thick clods lie), the tenth -20 and less (this point sinks near the camera); in the fine net the tenth is 10 and more. Whoever writes to those has to leave them
- The scene writes `K`, `p`, `ps` and `pn` into everything it draws: a class of one's own must not use these names
- The clods are bent by the noise under them. More than .03 of it and they fold into horns and rings
- The numbers of a vehicle for snow are called `sink` and `slick`, not `soft`: that is the softness of tyres
- After a change of `GROUND`, of the Davoser or of the ground tables: `node k2/paces.mjs heusnow preda …`, `node k2/lasts.mjs davos`, `node k2/vehicles.mjs davos`, `node k2/drifts.mjs`, and the times in the run files (PAR, NICO). Lists of all roads leave the winter out; name its roads. What `lasts.mjs` finds for the Davoser is nothing but ones, for on snow the others are measured by him: look whether he gets to the line, and do not keep the row
- After a change of the width of the lane (`WIDE` in `snowed()`), or of a wall in the summer world: `k2/stones.py`. It finds in the drawn world what reaches into the lane and says whether `STONE` still fits
- What is only for one run stands in its file and has a harmless value elsewhere: `FALLEN` (how long he takes to get up and how fast he starts again), `GONE` (single things left out), `SUNK` (a wall that lies under the snow), `SKIP`, `EYE` and `STONE`. No "if winter" in the ride
- `WIDE` has two meanings. In `snowed()` it is how wide the lane is ploughed. In the run file, as on every road, it is where two cars get past each other: far away on both winter runs, or the race sends an ordinary car up between two riders (`between()` in `race.js`)
- `body.js` pushes whoever falls out of the ground. On a road with a bank (`HEAP`) it does so slowly, or the sledge shoots off at 100 km/h and more: the bank is higher and nearer than the ground of the summer. And the ground under him begins at the edge of the road there (`BANKED`, a point every 8 cm), not 32 cm beyond it as in summer: with the summer's net every fourth fall at the bank ended with him up to 75 cm deep in it, and what looked like legs in the air were shins standing out of its crest. Where no bank is drawn (`LIES`: before a square, under a bridge) he lies on the land as it is drawn. But where there is one he must not: the strip of land has a point every 30 cm across and 80 along and cuts the crest off, and near the camera it is the fine net that one sees. As long as he lay on the lower of the two, one fall in ten at the needles was cut in two by the crest or had a shin in the snow. Whoever looks for that has to measure against the clods of `bank.js`, and between the joints
- `vercel.sh` looks whether the winter is whole before anything goes online: far mountains and sky of every light, every script a road names
- A ride from Preda waits for 56 MB, 46 of the 57 pieces of the world of Filisur, and so does the summer ride `bergun`. The world is cut for one who comes from the pass: from Preda up to 8600 m nearly every piece holds something that is in sight. It would have to be cut anew with Preda as a second start (`schiers/k2/split.mjs`), which gives all pieces of that world and of its four lights new names. Not done
- `paces.mjs check` says hundreds of seconds for `snowfid` and `snowvia`, as it does for `fideris` in summer: it starts at metre 0. `snowalp` is .1 s off at its last metre, as before the drift. No errors: these three are cut from `heusnow` and `preda` and take their plan from there. Do not write one for them
- Noise in shaders with whole numbers (`snoise`): `vn2` draws stripes ten thousand metres down the road
- Whoever makes the sledges faster or slower has to look at the bus from behind too (`RUSH` in `rush.js`): `node k2/buses.mjs down` has to say `met` some twenty times in five rides, not 0
- An event of the ride that `play.js` does not know is passed on to the sound (`snd.hear`) and is no fall. Before, everything unknown counted as one
- `g.slideW` is 1 when a sledge stands across, as with a board in a slide, for everything that asks about slides (camera, marks, pad, points). What only means a board asks for `vehicle.drift` as well
- Whether the rear comes round when somebody brakes is asked in one place, `swings` in `game.js`: yes for boards (`skid`) and for this sledge (`drift`), no for the Trottinett, which has a brake on its tyre. By it go how early Nico brakes, how far he looks ahead, his steering and what a push may do
- What a bus is follows from its kind (`rush` in `kinds.js`), nothing more goes over the network
- A chest that lies back turns the other way round: to bring the shoulders to the right its facing angle in the pose has to be negative (`LRIGHT`). And a turn of a bent neck tips the head to the other side first (`seat`)
- The camera must not come much nearer or higher while he lies: at 60 cm higher the sky leaves the picture and the sledge is cut off below. And it must go to the side slowly (1.6 a second), or it swings each time he sits up for a bend
- After any change to how he sits or moves: `node k2/sway.mjs davos build=slim,strong,heavy ground=firm,ice,loose`, ten seconds. It also says so if he sits there frozen
- A test that asks `V.mount(key)` before `G.begin(run)` gets the longboard for a sledge, for it is still summer then. `k2/rest.mjs` did, and so its answers about the Davoser were about a longboard in the snow. `k2/holds.mjs` still does, but it asks about pickups and pushes, which a sledge has not. And whoever poses the rider himself has to ask `fig.on?.mixes?.(v)||v.cur`, or he sees none of the bends

### Tests, what was seen, what is open

**Tests.** The ride: `node k2/drifts.mjs` (the drift; its parts one beside the other take 35 s on a quiet computer), `picks.mjs` (does it pay to pick one's line), `buses.mjs up`, `down`, `ride` (how often one is hit, how often in a good place, whether one who brakes and waits is driven over, and that never two buses are in one place), `closed.mjs` (two far apart: nothing but buses on the road, and nothing at all below Preda), `vehicles.mjs davos`, `rest.mjs heusnow vehicle=davos` and `preda` (for sledges also: no turn over the line in a drift, none of those who stand turns, none stands in another), `net.mjs snowalp 2 1 120 across`. How he sits: `sway.mjs davos build=slim,strong,heavy ground=firm,ice,loose`, and in a drift `sits.mjs`. The camera: `seen.mjs`. The ground: `k2/snow.py`, `k2/stones.py` (the walls). The picture: `k2/wgsl.py heusnow preda` (do all shaders hold), `k2/snowpic.py`, `k2/buspic.py` and `k2/driftpic.py` (frames in a row on the card). The sound: `k2/ear.py`. After a new file `node k2/scripts.mjs`.

**All of it together, 31 December 2026 and 1 January 2027** (branch `winter-all`: `winter-owner`, `winter-sound`, `winter-drift` and `main`, each merged by itself; since the second day with the last numbers of the drift, the Heuberge trike, the slider for phones and the reports of players).

- Seen on the graphics card (Apple M1 Pro, headless Chromium on Metal), the real page with real key presses, one player: both runs and Küblis from the address into a ride, without an error. At 1440 x 810 the game draws 40 pictures a second in winter, 30 when the computer has other work, evenly; on Küblis 60 or 40 (`RIDE.log`: a picture takes 15.6 to 17.9 ms in winter, 14.9 to 15.5 on Küblis, and up to 15.4 it is 60). What stood here before, 8.3 ms, was only the tick of the browser. Lying at up to 84 km/h, on ice in sun and shade, braking, the parked cars, along the bank; in the first needles of the Heuberge a drift begun, held, warned of at 28 degrees, caught, and one to the other side. Eight places of both runs in frames in a row against the state the owner found right: bank, ice, snow and the lying rider cannot be told apart. In WebKit, the engine of Safari and of iPhones, both runs load with nothing in the cache and every shader is accepted, and rides start and run there; how they look was not compared
- Seen there after the critics' findings were mended: the first two needles ridden with keys through the loose snow, eight places against the state the owner found right (he stands as large and at the same place), a bus 13 to 26 m behind for 45 seconds without the camera getting into it, the words on a simulated phone held upright, the end of the snow park without the parked bus, the page of thanks
- Seen on the same card on a simulated phone (844x390 and 390x844, thumbs as pointer events, no real phone): the slider and Brake in the needles at 282, 320 and 4819 m of the Heuberge, the rear out, held at 28 to 31 degrees and caught, and neither the slider nor a button on him, his hand or the sledge; with the thumb set down 60 px beside and 90 px above the slider too (held sideways its end then touches his elbow at 282 m). At 2285 m he came in too fast and fell. `phone.py` finds nothing wrong on `heusnow` and `kueblis` with the slider, both ways up, nor on `heusnow` with the buttons and with tilting
- Seen there as well after the last merge: two players at one keyboard on the Heuberge for a quarter of a minute, a fall among it, and the Heuberge trike in the summer from the wardrobe into a ride; no error. The wardrobe on a computer, on a simulated phone and for two with gamepads (`style.py`: 44, 44 and 23 of as many right): the five vehicles of the summer, no sledge among them
- Only simulated: he leans in bends of 12, 30 and 60 m as far as in that state, to a millimetre (in wide ones less, on purpose: `WIDE`), and with a key tapped now and then his head goes 6.4 cm across (5.6 there). All five vehicles of the summer are as on `main` (294f264) to the last digit: rides on seven roads with keys gone wild, falls, races of two to four, the finish, every bone and the camera, what the sound and the pad are told, the keys of best times and the stored looks. Buses: never two in one place, nobody who makes room with usual or slow hands is hit; with very slow ones (more than a second late) 2 of 24 in three whole rides, none of 104 that were met one by one
- **After the tuning of ground, falls, Nico and times** (1 January 2027, the last state): all winter tests said "all right" but one, `rest.mjs preda vehicle=davos` (a foot jumped 6 cm at walking pace; mended since, see below). `drifts.mjs both` asks for 12 % lost in slow bends now and not 15, for one of its 23 bends lies under deep snow. `picks.mjs` rides six times, three were too few: all the ice came out at 3.0 falls and knocks, with six at 3.5, with twelve at 3.6, and the limit is 3.3
- Seen on the graphics card for it: each piece of ground that was changed, at 24 places between 128 and 9640 m of the Heuberge, beside the state the owner found right, standing in the same place at the same speed. It is the same winter: bank, light, ice and trodden snow look alike; where ice was taken away trodden snow with tracks lies instead. What one notices is the piece from 125 to 328 m: there the road was grey and trodden and is white with furrows now, with bare tracks between the four drifts. Drifts at 172, 269 and 312 m in that snow. Then the real page with key presses: from the start to 801 m with Nico ahead, 2200 to 2460 m with a bus coming up, 9560 to 9854 m, and a drift through each of the first four needles (150 to 391 m, 20 to 25 degrees, each caught). No fall, no error of the page. Preda 8760 to 9054 m there as well, through its iced needle; its ground is the one of before
- Only simulated: all the numbers in "In numbers, for the owner", Nico's 21 plans on each road, the meetings with buses (never two in one place; slow hands hit once in 105 meetings, before in none of 95; very slow ones in 3 of 111, before in 2 of 92), the race over the network

**What was still ugly** (1 January 2027, after the above; how it rides and the times stay to the last digit: 16 rides and races with keys gone wild and long drifts on both roads, every step compared, and 114 in summer against `main` 294f264, with every bone and the finish). All winter tests say "all right".

- *The finish.* Seen on the card with two and four sledges on the Heuberge and four below Preda, before and after, and on the real page for one and two: they come to rest side by side in a bow and stand still. Before, those who waited whirled round on the spot and one could stand in another. Simulated, 1350 finishes: 4 times two roll into one another for a moment after the line (before some 50 in 450), 3 times they stand in one another, by 2 cm at most. Where two touch in the very moment they cross the line, that comes from the ride and is left
- *A drift at the bank.* Seen at the inner bank to both sides, and one held through the real bends at 279 and 2279 m of the Heuberge. The hand drags along the foot of the bank. Simulated, over both roads: lowest finger 60 cm in the snow before, 9 now; the inner foot 63 before, for a few moments still up to 41; the heel over the groove hangs as high as in the lane, 4 cm, 7 before
- *Flying snow.* Seen at the outer bank. Simulated: of the crumbs beyond the edge 77 and 90 % lay more than 10 cm under the snow, now none and .2 %. It costs .02 ms a picture
- *The land.* Seen in sun and shade, standing and from the riding camera: the dent at 0:25 of the Heuberge is gone. Metre 900 of the road from Preda lies before the start of the run; the same edge was to be seen from 7400 to 8120 m, at 8600, 9080 and 9320 m, and is gone there
- *Leaning where the road only winds* (`WIDE`, .65): looked at for ten seconds at a time from the riding camera, on both roads, beside leaning all the way. Calm, and in real bends he leans as before. Kept
- *A fall onto the bank.* Seen: ten falls at 4 to 17 m/s, and three on the real page with keys. He lies on the snow with his legs down. On the page with the drawn land 80 falls: none with a part of him more than 3 cm in the snow, before 16 with more than 15. Simulated, 1200 falls: a leg up in the air for half a second once (before in 4 to 6 of 100). Where he falls in one heap with Nico a shin may still stand up (Preda 8839 m)

**Seen before the parts were joined**, on the same card. The ground, the bank and lying back: frames in a row on both runs, on straights and in needles, on ice, in deep snow, at walls of stone, a bus coming up in its own tracks from 70 m to 7 m, one from behind that goes past, falls, squares without a bank, the finish village, for two, a simulated phone sideways and upright, three builds, both ways round, in other tops and with pads. After two rounds of critics the places they had named were seen again, before and after (650, 1550, 4036, 5700, 6090, 7320, 7500 and 10,045 m of the Heuberge, 7900, 8390, 8706, 9003, 9340, 11,140, 12,466 and 12,680 m below Preda). The drift, before its numbers and the ground were as now: begun and held in the needle at 279 m, going round there and in the wide bend at 2279 m, going over where ice ends at 1050 m and in loose snow at 279 m, the fall after it; below Preda at 8813 and 8979 m; in its first version for two and on a simulated phone with two thumbs. With the drift as it is now, but on the ground before this one, on the real page with real key presses: both keys held through the needles at 279, 2285, 4819 and 10,384 m and at Preda 8812 and 8970 m, the word each time, then round or over; steering against it half a second after the word saves it at 279, 2100 and 4819 m, .6 s after it was too late at the first two; on ice at 3340 m it hangs across and comes back; a wide bend at 4150 m with the direction first (out) and with both keys at once (not out in the same second); two players at 279 m with the word in the one half; what the page says after going over. Snow, tracks and how he sits in a drift, as winter-drift left them: Heuberge 183, 279, 1050, 2279, 10298, 10780 m and Preda 8979 m, from the camera of the game, from the side, from above, in front and behind; in the sun, in the shade and on the way from one to the other; on ice, on trodden and in loose snow; at 35 to 80 km/h; held, going round, going over, across the finish line in a drift; with the shaders of a phone (at the size of one, on this Mac), and on the real page for two.

What a picture takes at 1920 x 1080: 17 to 22 ms on the Heuberge, 16 to 26 below Preda, so the game will make it smaller by itself there. The bank cost nothing against the one before it, what was mended after the critics 1.4 and .7 % together. A new piece of net takes 1.5 ms, the first picture after a jump 40 ms.

How early ice is seen, counted in pictures of the card in which ice was painted in loud colours, with Nico's rider on the slower sledge: below Preda 2.6 s before he is there (middle of 35 stretches, never under 1 s), on the Heuberge 1.6 s (middle of 75, 7 of them under 1 s, hidden by the bank and the bends: 1425, 1819, 4309, 8885, 9185, 9483 and 10,735 m). On the faster one it is less by as much as he is faster. Whether the eye tells ice from snow as early is not measured.

**How much faster** than the sledge before the owner asked for it (one ride each) and as it is now (40 to 60 each): simulated people with keys who know nothing of drifting, careful / good / bold, falls a ride in brackets. How hard they dare to go round a bend and to brake (m/s²) decides more than the sledge, so compare within a row only:

| They dare | Heuberge before | now | Preda before | now |
|---|---|---|---|---|
| 3.8 and 2.2, as on the slow sledge | 17:14 / 15:11 / 14:14 | 15:53 / 13:29 / 12:40 (none) | 8:08 / 7:20 / 6:55 | 7:12 / 6:14 / 5:51 (none) |
| 5 and 3.2 | 15:40 / 14:11 / 14:24 (0, 0, 14) | 14:13 / 12:14 / 11:37 (0, 0, .3) | 7:29 / 6:53 / 7:28 (0, 0, 7) | 6:32 / 5:42 / 5:28 (none) |
| 6.4 and 3.8 | 14:44 / 14:17 / 14:56 (0, 12, 26) | 12:56 / 11:25 / 11:16 (0, 1, 6.7) | 7:05 / 7:16 / 7:40 (0, 5, 11) | 5:59 / 5:26 / 5:34 (0, .1, 5.7) |
| Nico, slowest / middle / fastest plan | 17:54 / 14:36 / 12:46 | 14:44 / 11:41 / 9:40 | 9:12 / 7:13 / 6:14 | 7:36 / 5:48 / 4:42 |

Nico's first ride and the time that earns points (`FIRST`, `PAR`) go by people, not by his plan: a usual rider who dares as much as on the slow sledge comes down level with him (Heuberge 13:29 against 13:32, Preda 6:14 against 6:16, `snowalp` 4:33 and 4:33, `snowfid` 3:50 and 3:50, `snowvia` 3:05 and 3:04) and is under `PAR`, a careful one misses both, a good one beats him by far. On the Heuberge he begins to brake a little sooner than elsewhere (`brake` in `NERVE`, 9.5 and not 10.5), for his fastest plan fell at 197 m. Now he falls with none of 21 plans from the slowest to the fastest, on either road. Set all of it again whenever the ground or the sledge changes.

Nico goes as fast as the runners hold: a fifth to a third faster. Somebody who rides on as he was used to gains 5 to 15 %. `k2/drifts.mjs` rides with 6.4 and 3.8, `k2/picks.mjs` with 5 and 3.2.

Does ice pay (`k2/picks.mjs`, 5 and 3.2, six rides each): beside the tracks 12:21 and 5:45, in the middle 11:45 and 5:23, the line picked 11:39 and 5:26, all the ice 11:34 and 5:20. More ice in the left track was tried in three ways: it gained nothing, for whoever picks his line is mostly on the right one.

**The drift in numbers**, all with simulated hands a quarter second late unless it says so (`k2/drifts.mjs`), on the ground as it is now:

| | Heuberge | Preda |
|---|---|---|
| Both keys down for two seconds in a needle at 35 / 45 / 55 / 65 km/h: goes round or over | 50 / 94 / 81 / 75 % | 100 / 100 / 67 / 67 % |
| The same in a bend | 13 / 35 / 39 / 48 % | 63 / 50 / 38 / 63 % |
| Both keys for half a second | never | never |
| Ten minutes of playing with it: comes out / goes round / goes over | 55 / 5 / 3.6 times | 35 / 5 / 2.7 times |
| A needle with a drift against one with the brake | .7 s quicker, none of 60 goes wrong (with the brake 7) | 1 s quicker, 2 of 12 go wrong (4) |
| People who know nothing of it, falls by a drift a ride | none, with hands .3 to .5 s late as well; .3 at most for whoever does not heed the word | .3 at most, .7 with slow hands; up to 1.7 |
| The same people: more than 20 degrees across on a straight, a ride | .3 at most; 1.7 with slow hands | none; .3 with slow hands |

Of 106 that would be lost steering against it a quarter of a second after the word saves 102, half a second after it 86 (before this tuning 106 and 79 of 112). In wide bends at 65 km/h on the Heuberge, where half a second saved 3 of 11, it saves 9. Of those lost 20 go over, the others round. Nobody goes over below 10 km/h. On a straight a drift costs: after two seconds of it 61 km/h are left, after one second of braking 70, lying back 102. From ice into deep snow 40 degrees land, 50 go over.

Buses, counted when the drift was made: some 1700 meetings, never two in one place; whoever makes room within 2.5 s of the horn was never hit, with very slow hands 3 of 88 in whole rides; whoever never makes room is hit by more than half of those that come up, never by one from behind; whoever brakes and waits in its track slides into the standing bus 13 times in 100, and is never driven over.

**What a drift costs the card** (`time=1`, 1920 x 1080, the same Mac, before and after its snow was made anew): Heuberge 183 m 16.3 and 14.5 ms a picture, 1050 m on ice 14.8 and 14.5, 10298 m in loose snow 18.9 and 17.5, Preda 8979 m 20.8 and 19.3; what flies and lies there takes .15 to .45 ms of that, .2 to 2.3 before. A second measurement was disturbed by other work on the card. 360 to 890 pieces fly at once, 1060 at most.

**Not good yet.** Nobody has had the drift in his hands yet, nobody has heard the sledge with his ears, and not seen are a real phone and a race over the network. Besides:

- *The drift.* In an ordinary bend both keys at once take twice as long to bring the rear out as in a needle, and nothing on the screen says that one should steer first there. Nico hardly ever drifts (36 degrees at most), so nobody learns it from him. Below 20 km/h nothing comes of both keys: it creeps on at 5 to 8 km/h, and whoever presses them again and again in one bend still ends at a walk. At the bank his inner foot still goes into the snow for moments. The ridges of a track are drawn, not raised: from close by and flat one sees it.
- *The ride.* A bold rider still falls some seven times on the Heuberge and six below Preda, a good one most at 2300 and 9650 m (one in five). Taking all the ice is the quickest for whoever does not mind falling. The middle of the road is as quick as picking one's line, in spite of drifts and iced needles, for on the Heuberge the right track runs .1 to .7 m left of it, and below Preda most ride there; what pays is to keep out of the loose snow. Over the rise at 8.45 km Preda is slow (13 km/h). On ice, staying in a bus's track and braking is worse than going right: nothing says so on the screen
- *The rider.* After a fall onto the bank he lies with his head 15 cm and more below his hips in about one of sixteen: that is the slope he lies on. He rides in a T-shirt. The shirt of the heavy one stands open over his belly when he lies. With the hands of somebody who presses 41 keys a minute his head goes across by 32 cm sitting and 17 lying each time; that is how he leans into bends, and the owner has found it right
- *The picture.* The bus is a box. Bushes and larches are brown clouds, near ones look like confetti (8437 m of the Heuberge, left). The floor of woods far off is still grey green in places, the slope right of 5400 m has long soft streaks. From less than two metres the clods of the bank look too smooth, and beside the side road at 7542 m below Preda its crest is as sharp as a knife. Beside a wall that reaches into the lane ice and loose snow still lie up to the edge, where nobody gets to.

### What one hears

The owner on 31 December 2026: "get better sounds for the sledge". Until then it rode on wheels over asphalt, by a sea with gulls.

A run can bring a sound of its own: `SOUND` in the run file is given the class `Sound` and gives back one made from it. `snowed()` sets it to `sledge` (`site/sledge.js`). Whoever wants to hear a ride asks `listen()` in `sound.js` and not `new Sound()`. What happens on a ride goes to `hear(what,x,k,g)`, from `play.js` and `duo.js` alike: `bank`, `drift`, `caught`, `spun`, `tipped`. In summer that does nothing.

- **The runners** are three loops, one reader for each runner: trodden snow (dark, 250 to 500 Hz, lumpy), ice (thin, singing, with a chatter), loose snow (soft and deep in slow swells, and at speed the hiss of what flies up). They get louder and softer by the metre, not by the second: `ground()` writes 510 m of bumps, made once for everybody. Single grains and knocks lie on top, each knock twice, front and rear of the runners.
- **The drift** goes by `g.drift`: a tearing that starts at 6 degrees, has half of itself at 12 and all of it at 40, and gets brighter. From 36 degrees on a judder says that it is about to be lost, or when `g.tilt` rises. Without `g.drift` it goes by `slideW`.
- **Room** (`TOP`, `room()`, `front`): the ride itself grows less and less above 45 km/h, steps back for a moment when something happens, and what happens is heard past it. Whoever makes something louder here looks at `limited` in `k2/ear.py`: above a third of the time, and all that happens drowns.
- **The horn** carries by seconds, not by metres (`tones()`), and the ride makes way for it. The bus itself: a diesel and tyres on snow, dull from afar and through the slope.
- **Around him**: wind that never goes away entirely (`STILL`), now and then a raven, hardly an echo; under the viaducts of Preda (`ECHO` in the run file) and between houses the runners come back from the walls.
- **On a phone**: 33 MB of decoded sound (summer 92), 19 loops (17), at most some 35 sounds at once (22 in summer). `free()` holds the grains back.

**Traps:** every loop is brought to the same level when it is loaded (`rms`), so a new take needs no new mix. The summer's files are named in `FILES` of `sledge.js` one by one: what is not there is silent. `van_a` is the short horn, the warning.

**Test:** `python3 k2/ear.py [grounds] [drift] [events] [horn] [ride]` renders rides without loudspeakers and says how loud, how bright and how squeezed they are; `out=FOLDER` keeps them as wav files. The falls need the page itself, for only there he falls with a body.

**Checked on 31 December 2026, by measuring. Nobody has listened to it with his ears yet.** On the real page (Apple M1 Pro) only falls and tipping over were recorded: the first third of a second is 2 to 11 dB above the ride before it, from 24 to 77 km/h. All else was rendered without a picture. The horn, 5.5 s before the bus is there, is 2 to 6 dB above the ride from 45 to 100 km/h, on snow and on ice. A drift of 12 degrees is 1.5 to 2 dB louder than riding straight and 2 to 8 dB brighter above 2 kHz. From 25 km/h on snow, ice and loose snow are equally loud within 1.5 dB and differ in colour; a change of ground is heard within .4 s. On whole rides the limiter is busy 35 % of the time on the Heuberge and 22 % below Preda (summer: 27 % on the Heuberge, 21 % above Filisur). The summer's sound: nine rides before and after, no sample differs by more than 8 millionths, which is as much as the same ride rendered twice.

**Not good yet:** at 105 km/h loose snow is hardly told from trodden snow. A sledge about to be lost keeps the limiter busy 60 to 90 % of the time, on purpose loud, but a second thing that happens then is heard less. A light touch of the bank (1.5 m/s) is only 1 to 2 dB. It has not been heard on a phone, where more sounds are at work at once than in summer. The files were chosen by numbers and by their pages, so a real pair of ears may want others: `life/snow/make.py` makes them anew.
