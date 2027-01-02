# Another garment for our own rider

How a shirt or trousers from Microsoft Rocketbox (MIT, `LICENSE-rocketbox.txt`) become clothes of all three builds. The files that come out are described in `rider/FORM.md`; each script says in its first lines what it reads and writes.

Done all the way: t-shirt and jeans of `Male_Adult_09` (A09), and as pieces that go with everything the long sleeve (A06's sleeve on A09's trunk), the tank top (A09's trunk, cut anew), the button shirt with short and with long sleeves (the cloth of A11 on the nets of T-shirt and long sleeve, with a collar of our own), the hoodie (the cloth of A17 on the net of the long sleeve, with a hood and a pocket of our own), the shorts (A01) and plain trousers (the cloth of A14 on the net of the jeans).

**New garments are made as pieces** (`rider/FORM.md`, "Clothes as pieces"): see "A piece" below. The steps in the table are those of the first outfit; `get`, `cut`, `pose`, `settle`, `drape` serve both.

## The steps

Times measured on the M1 Pro with other work going on beside it. `b x` stands for `blender -b --factory-startup -Y -P x.py --`; `WORK` is a folder for what lies between, one of its own for each outfit.

| | step | time | what to do for another garment |
|---|---|---|---|
| 1 | fetch the figure (`.fbx` and `_body_color`, `_body_normal`, `_body_specular`), about 80 MB | | look at the colour picture at full size: prints, words, marks sewn on pockets. They must all go. Write source and licence into `rider/SOURCES.md` |
| 2 | `b get rocketbox <folder> $WORK/A11.npz` | 3 s | nothing |
| 3 | `b cut A11 A11 shirt` | 3 s | **an entry in `sets.py`**: one place inside each piece, the rows where the source folds its hem over, the name of each edge. It must print 0 edges with more than two sides |
| 4 | `b pose garment shirt A11` | 2 s | nothing |
| 5 | bodies (`get body`, `pose body`, `rider/body.mjs`, `builds.py`) | | once only, take `body_*.npz`, `scan.npz`, `rest_body.npz` from the WORK before |
| 6 | `b wear strong`, then `slim` and `heavy` | 5 s each | length, room, sleeves (below). Shirt and trousers go through this together: the trousers are drawn in under the hem of this one shirt |
| 7 | `b skin` | 4 s | only if other skin shows: long sleeves, shorts, tank top |
| 8 | `python -I atlas.py <source> <prefix> $WORK <shoe>,<second shoe> <out>` | 31 s | the shirt's part is made for A09 (below) |
| 9 | `node helmet.mjs $WORK`, `b make <out>` | 4 s | `MARKS`: collar, cuffs, hem of this cut |
| 10 | `node stand.mjs $WORK <postures>` | 1 s | nothing, the postures belong to the builds |
| 11 | `b settle <build> base` | 9 to 13 s each | |
| 12 | `b drape <build> <posture>`: `ward`; `loose gravity=0 pressure=-.25`; `tuck`, `toe`, `heel` with `hold=.05 friction=3 move=45` | ward 3.5 min, loose 3, tuck 5.5, toe 5, heel 4. **All 15, three at a time: 21 min** | weight and stiffness of the cloth |
| 13 | `b settle <build>` | 5 s each | |
| 14 | `node folds.mjs <out> $WORK` | 6 to 13 s each build | writes `keys.json` too |
| 15 | `node k2/fits.mjs <out>` must say "all free"; `OUT=<postures>/ node rider/levels.mjs files` | 5 s | |
| 16 | look, in the game on the real card: `k2/looks.py` (wardrobe, from the front, all builds, full size), `k2/movepic.py` (all postures, front and back) | 9 s one wardrobe picture, 14 s four postures | |

One way through is about 25 minutes of computing, 21 of them simulation. After a change in 8, 11 or 13 no new simulation is needed: 1 to 2 minutes until the next picture. After a change in 3 or 6 the net or the cut is another and all 15 have to run again. So **get steps 3 to 9 right first**, on pictures without folds, then simulate `ward` for all builds (4 min), and only then the rest. How many rounds a garment takes is what decides; that has not been measured for a second one.

Never more than three simulations at once, with `nice`. `xargs -P 3` counts them properly.

## A piece

A `WORK` of its own for each piece, with links to `body_*`, `scan`, `rest_body`, `skin` and `pose_*` of the first outfit and to `rest_pants` (for a top) or `rest_shirt` (for trousers). `STD` is the `WORK` of T-shirt and jeans, with `bare.npz` in it. Set both for every step.

| | step | time | |
|---|---|---|---|
| 1 | `b get`, for a shirt whose trunk is the T-shirt's: `python -I sew.py <WORK> A09 A06 L LONG` | 3 s | all men of the library have the same points round the armholes, so sleeves can change shirts |
| 2 | `b cut`, `b pose` with an entry in `sets.py` | 5 s | |
| 3 | `b suit <build> top` or `legs`, strong first; the shorts with `up=.05` | 5 s each | cut and fitted by the measure of T-shirt and jeans: waist, hem and weights are theirs. `up`: that much shorter. With the hem on the knee, as A01 has it, the kneecap came out of a round hole in every crouch and the cloth hung below it like a cuff; 5 cm higher (2 to 4 cm above the joint) it is a pair of shorts |
| 4 | `python -I paint.py long ...`, `tank ...`, `button ...`, `buttonlong ...`, `hoodie ...`, `shorts ...` or `chino ...` | 10 to 25 s | plain grey, what was painted in as light and shade of another man goes out; writes `lay.json`, where each part of the cloth lies |
| 5 | top: `b settle <build> base`; `b drape` as in the table, 15 times; `b settle <build>` | `ward` 4 to 6 min, `loose` 2 to 4, crouches 7 to 14. **All 15, three at a time: 39 min**, on a very busy machine; tank top 11 min on a free one; button shirt, short and long (`bend=.4 shear=16`), and hoodie (`mass=.30 bend=.9 shear=16 tension=45`) 24 to 30 min on a busy one | the cuff of a long sleeve is held, or the sleeve is pushed up over the elbow and bunches there |
| | trousers: `b drape <build> <posture> legs=1 mass=.22 bend=.7 friction=3` (`tuck`, `toe`, `heel` with `hold=.02 move=45`, `loose` with `gravity=0`); `b legs <build>` | `ward` 1 min, crouches 1.5 to 4. **All 15, one after the other: 33 min**, busy as well; three at a time on a free machine 3.5 min. `legs.py` 16 s for all builds | only below 0.655 m; above, trousers are the jeans. `legs.py` keeps the cloth clear of the leg over a range of knee angles (`OPEN`) and lets no thread stretch by more than 15 %: the game opens the knees up to 10 degrees farther in a long heel slide than the stored posture does. A hem above the knee goes round the thigh alone (the calf is left out in `drape.py` and `legs.py`), and what the calf would cut through is pushed up the thigh into the crease (`crease()`) |
| 6 | `b piece top <name> <out>` or `b piece legs <name> <out>` | 6 s | socks are made here |
| 7 | `python -I outfit.py <own> <out> <top> <legs> <outfit>`; `POSES=$STD OUT=<outfit>/w/ node folds.mjs <outfit> <outfit>/w`; `python -I outfit.py light <outfit> <out> top=<name>` or `legs=<name>` | 1 min | the light on it, worked out in one outfit |
| 8 | look: `b look <jpg> <outfit> ...` in Blender, or the files of an outfit in the place of `site/assets/own/` in a **copy** of the game | | **The game is not optional.** Notches in the hem of the shorts were there only, not in Blender: it rides with other knees than the stored postures. In the vertex shader of `RIDER` (`site/shaders.js`) part 11, the socks, is pushed back by 5.5 cm; for a look at shorts take that out in the copy |

Once for all pieces: `b bare` (the skin in one piece, 15 s), `python -I paint.py skin`, `b piece skin`, and after a change of what shows `outfit.py light ... skin`.

## What is made for A09 and has to be looked at each time

- `sets.py`: all men share the layout of the picture. Trunk, sleeves and trouser legs were in the same places in A09, A11 and A16.
- `cut.py`: knows four kinds of edge on a piece: `low`, `high`, `hole`, `side` (armhole of a tank top). With `lines` in `sets.py` it cuts along lines of our own, given in dots of the picture: another neckline or an armhole then needs no other source.
- `wear.py`: `LONGER` (.062 m added at the hem), `curtain()` (the shirt hangs straight down from chest or belly, loose skater cut), the sleeve made 7.5 % wider and 6 mm lower, 26 mm taken off the trousers above the shoe, folds of our own below heavy's knees.
- `cloth.py`: how far each edge is folded back inside (`hem neck sleeve_l sleeve_r cuff_l cuff_r waist`), thickness, a collar band of 19 mm.
- `atlas.py`, shirt: `prints` (boxes painted over with plain grain), `free` (where that grain is taken from), `edge` and `odd` (crooked seams of the source that go out), `slv`, `arm`, `low` (the sleeves are plain, with a seam of our own), the ribs of the collar. The wide folds of the source go down to a third: together with the simulated ones they looked like dirt. Trousers: the stitching on the back pockets goes out (`LP`); A11's jeans have one too.
- `settle.py`: `LIFT` (how far the front of the hem slides up in a crouch), `DEEP` (how deep the fine folds of the wardrobe stay), heavy's longer back and his belly.
- `drape.py`: `mass=.15` kg/m2, `tension=40 shear=8 bend=.12` is cotton jersey.
- `make.py`: `MARKS`; `tuck()` draws the arm in under the edge of a **short** sleeve.

## The garments, one by one

**Button shirt A11**: done, but not with its net. All men are laid out alike to within 2 cm at chest and sleeves, so the net is that of the T-shirt, cut out in a V along `NECK` (`sets.py BUTTON`), and only the cloth is A11's.
- Its own collar is torn and folded over itself. Ours is made last, in `piece.py` (`collar()`): a cross-section led from the neckline to an outer line, every point fixed to a place on the shirt and a height above it. So it takes weights and folds from the cloth under it and needs no simulation. In the crouches it is pressed down to half its height behind, where the helmet lies on it.
- A11's back is full of sharp creases. Relief and shade go out there down to the weave, or they show as a zigzag in the heel slide. The front keeps a part of them.
- The sleeve ends in a curve on A11 and straight on our net: `paint.py` bends the picture (`CUFF`).
- Buttons keep their own colour (alpha 0). The one our neckline would cut through is painted out.
- `cover`: the arm deep in the sleeve is left out, more of it on the side of the body, or it comes through in the armpit when the arms hang down (seen at the finish, not in the four postures).

**Long sleeve A06**: done (`sew.py`, `suit.py`, `settle.py` with `LONG`). What took the rounds was not the elbow in the tuck but the elbow at rest (a hard crease until the middle line of the sleeve was made soft) and the cuff in the simulation.

**Long button-up**: done (`sets.py BUTTONLONG`), the V of the button shirt cut into the long sleeve. Links in its `WORK`: `LONG.npz` as for the long sleeve.
- `suit.py`: neck nearer to the skin than on the T-shirt; the cuff is drawn in to 6 mm from the wrist and the sleeve hangs a little over it. The cuff is held in the simulation, as on the long sleeve.
- `paint.py buttonlong`: buttons of the photograph out; button band, cuffs, slit with its small band, two pleats and all seams are drawn. The relief of a seam alone cannot be seen from 3 m: the edge of the band needs a shadow in the colour picture as well.
- `piece.py` (`buttons()`): buttons are bodies, in the relief alone they were flat dots. Their places stand in `lay.json`.
- `parts[0].meet` in the file: checks and stripes of the sleeve bend until they meet those of the trunk (`rider/FORM.md`).

**Hoodie**: done (`sets.py HOODIE`). The hood of A17 is down, but it is a coarse shell that stands up round the back of the head, where our helmet sits; A18 wears his on the head. So from A17 comes only the grain of the cloth (his sweatshirt carries a name on the chest: nothing of that place is used); hood, pocket, ribs and seams are ours.
- The body goes the way of any top; `drape.py` holds the ribbed band at the hem as it holds the cuffs. Twice as heavy and much stiffer than jersey: fewer and softer folds.
- `hood.py`, after `settle.py`, for each build: `cut` (laid out along the cloth from the seam at the neck), `hang` (one second as cloth), `press`. For `press` the helmet's ways are needed: `python rides.py` records on the graphics card what the bones do in whole rides (1 to 2 min, once, again when the movements change). Then the hood lies flatter in the crouches, and wherever the helmet comes to in any of those pictures it is pressed down in front of it. Falls are not in that reckoning; none was seen to cut through.
- `piece.py` lays the hood with an inside of its own (`hood()`) and the pocket as a second layer (`pocket()`) on the trunk.

**Tank top**: done, from the T-shirt's trunk (`sets.py TANK`). S04 itself is a tight running vest; only the line of its armholes was followed.
- The edges lie on the skin (3 mm) and go with the weights of the skin under them (`suit.py`, `BARE`), are held softly in the simulation and smoothed afterwards (`EDGE` in `settle.py`). With borrowed folds the skin came through there, with its own it does not.
- The collar goes out of the picture; a narrow sewn band runs along neck and armholes.
- Light: skin that was under the T-shirt is dark in `skin_<build>.bin`. The piece brings `skin_open` along; `outfit.py light ... top=tank` fills it in.
- A jagged line between arm and shoulder came from `same` being cut at the border of the parts, not from picture or light.

**Chinos A14**: done, without cutting or simulating anything. The trousers of A09 and A14 are laid out alike in their pictures (the same dot lies within 25 mm on both men), so `legs/chino` is the net of the jeans, with their folds and light from `rider.bin`, and only the picture is new: `paint.py chino`, then `b piece legs chino`, 15 s together. `WORK`: links to `fit_*`, `body_*`, `rest_*`, `cut_*`, `figure`, `bare`, `parts.json` of `STD`. Two things were learnt: the net is stretched at the inside of the knee, so A14's ladder of stitches along the inner seam became a dark, ribbed patch in the slides (plain cloth with a fine seam there now), and the stitches of the side seam are half as strong as in the photograph. A10 was not taken: white piping and large glossy folds of nylon.

**Shorts A01**: done (`suit.py`, `legs.py`, socks in `piece.py`). The hem is simulated, or the legs are stiff tubes with a hole behind the thigh. The socks keep inside both pairs of shoes and move with the shoe below the ankle.

**A button-up worn open over a T-shirt**: not built, tried once in Blender (28 December 2026, strong, a steady wind from ahead). Standing it works at once; the tuck does not yet.
- The long button-up was cut open along its button band and simulated over T-shirt and jeans as they are, both as things it collides with: 69 s for 91 pictures; 7 of 5,300 points ended up inside the T-shirt, by 8 mm at most; the fronts hang open and are blown aside, the one behind him to the back, the one ahead against his side.
- What it takes: a neckline and two free front edges in `cut.py`, with an inside of their own (as the hood has); the T-shirt stays on him and is drawn in where the shirt covers it (a `cover` list for the part `shirt`, as the skin has one); all 15 simulations with the wind of the ride in them, or the fronts hang through the knees in the crouches; a colour for the T-shirt (white for all, or one more number in the look).
- The flapping: `wind.js` moves hems by one number for each point. That would do for a slight wave along the front edges. For fronts that really fly they need to be cloth worked out in the game, colliding with trunk and thighs.
- The tuck, tried the same way (351 s), is no use as it is: the shirt creeps up to the ribs, the sleeve tangles where the arm lies on the back, and T-shirt and skin cut through each other under it. The closed shirt does not creep, for its hem goes round him. So the back of an open one has to be held at the waist, and the T-shirt under it has to be the folded one of this posture, not the bare net. The slides and falls were not tried.

## Pads

Knee pads and elbow pads come from no garment and need no Blender: `python -I figure/pads.py site/assets/own [<folder for charts to look at>]` reckons shape, weights, pictures and how the cloth lies under them from the skin of the three builds, 65 s. All measures stand in `KNEE` and `ELBOW` at its top: outline of shell and padding, bands, foam, rivets, how far the joint bends. Then `k2/pads.mjs`, `k2/lite.py`, and look at them in the game (`k2/movepic.py`, last number of `look` 3). More in `rider/FORM.md`, "Pads".

## The clothes of the winter

`python -I figure/winter.py site/assets/own [jacket] [shell] [trousers] [gear] look=<folder for pictures>`, a minute for all, with node in the PATH and no Blender. `wraps.py` is what it is built of: a net with all its shapes and builds (`Net`), rows of new points from an edge on, cuts along a line, and a picture that knows at each dot where on him it lies (`Sheet`).
- Jackets: the net of the hoodie without hood, pocket and ribs, its folds smoothed (the down jacket) or kept and sharpened (the ski jacket), cut along the quilting seams and blown up between them, then hem, cuffs and a collar of their own. Trousers: those of `legs/chino`, wider, over the boot. Helmet, goggles, tube and boots are reckoned from nothing but measures, the gloves are his own, thicker
- **Traps:** under the hood the cloth of the hoodie is stored as dark (`open`, and the fourth number of the shapes): it has to be filled in from round about, or a black patch lies on his back in the shade. A few triangles of the hoodie are folded in at the hem and hang between the front and the back of the picture: drawn as they are, they paint a stripe down the side seams. Cloth over the face in any colour but grey looks like skin. In the picture hem, cuffs and collar keep well away from the front and from the right edge, or from afar a dashed line of their colour stands down his sides. The shaft of the boots runs in more than a real one, or it comes through the trouser leg in a drift
- After it: `node rider/nets.mjs`, `k2/lite.py`, then look: `k2/driftpic.py run=heusnow look=<19 numbers>`

## Into the game

Each garment is a list of its own that takes the place of shirt or trousers. How that is read stands in `rider/FORM.md`, "Clothes as pieces"; `outfit.py` does it, from the files alone.

Colours need no files: shirt and trousers are grey in the picture and dyed by the wardrobe. Socks and buttons keep their own.
