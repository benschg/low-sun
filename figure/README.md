# Another garment for our own rider

How a shirt or trousers from Microsoft Rocketbox (MIT, `LICENSE-rocketbox.txt`) become clothes of all three builds. The files that come out are described in `rider/FORM.md`; each script says in its first lines what it reads and writes.

Done all the way: t-shirt and jeans of `Male_Adult_09` (A09), and as pieces that go with everything the long sleeve (A06's sleeve on A09's trunk), the shorts (A01) and plain trousers (the cloth of A14 on the net of the jeans). Tried up to `wear.py`: the button shirt A11. A18 and S04 were only seen on a small picture of the whole figure; their files have not been opened. What is said of them below is a plan, not experience.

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
| 4 | `python -I paint.py long ...`, `shorts ...` or `chino ...` | 10 to 25 s | plain grey, what was painted in as light and shade of another man goes out; writes `lay.json`, where each part of the cloth lies |
| 5 | top: `b settle <build> base`; `b drape` as in the table, 15 times; `b settle <build>` | `ward` 4 to 6 min, `loose` 2 to 4, crouches 7 to 14. **All 15, three at a time: 39 min**, on a very busy machine | the cuff of a long sleeve is held, or the sleeve is pushed up over the elbow and bunches there |
| | trousers: `b drape <build> <posture> legs=1 mass=.22 bend=.7 friction=3` (`tuck`, `toe`, `heel` with `hold=.02 move=45`, `loose` with `gravity=0`); `b legs <build>` | `ward` 1 min, crouches 1.5 to 4. **All 15, one after the other: 33 min**, busy as well; three at a time on a free machine 3.5 min. `legs.py` 16 s for all builds | only below 0.655 m; above, trousers are the jeans. `legs.py` keeps the cloth clear of the leg over a range of knee angles (`OPEN`) and lets no thread stretch by more than 15 %: the game opens the knees up to 10 degrees farther in a long heel slide than the stored posture does. A hem above the knee goes round the thigh alone (the calf is left out in `drape.py` and `legs.py`), and what the calf would cut through is pushed up the thigh into the crease (`crease()`) |
| 6 | `b piece top <name> <out>` or `b piece legs <name> <out>` | 6 s | socks are made here |
| 7 | `python -I outfit.py <own> <out> <top> <legs> <outfit>`; `POSES=$STD OUT=<outfit>/w/ node folds.mjs <outfit> <outfit>/w`; `python -I outfit.py light <outfit> <out> top=<name>` or `legs=<name>` | 1 min | the light on it, worked out in one outfit |
| 8 | look: `b look <jpg> <outfit> ...` in Blender, or the files of an outfit in the place of `site/assets/own/` in a **copy** of the game | | **The game is not optional.** Notches in the hem of the shorts were there only, not in Blender: it rides with other knees than the stored postures. In the vertex shader of `RIDER` (`site/shaders.js`) part 11, the socks, is pushed back by 5.5 cm; for a look at shorts take that out in the copy |

Once for all pieces: `b bare` (the skin in one piece, 15 s), `python -I paint.py skin`, `b piece skin`, and after a change of what shows `outfit.py light ... skin`.

## What is made for A09 and has to be looked at each time

- `sets.py`: all men share the layout of the picture. Trunk, sleeves and trouser legs were in the same places in A09, A11 and A16.
- `cut.py`: knows three kinds of edge on a piece: `low`, `high`, `hole`. An edge at the side (armhole of a tank top) needs a fourth.
- `wear.py`: `LONGER` (.062 m added at the hem), `curtain()` (the shirt hangs straight down from chest or belly, loose skater cut), the sleeve made 7.5 % wider and 6 mm lower, 26 mm taken off the trousers above the shoe, folds of our own below heavy's knees.
- `cloth.py`: how far each edge is folded back inside (`hem neck sleeve_l sleeve_r cuff_l cuff_r waist`), thickness, a collar band of 19 mm.
- `atlas.py`, shirt: `prints` (boxes painted over with plain grain), `free` (where that grain is taken from), `edge` and `odd` (crooked seams of the source that go out), `slv`, `arm`, `low` (the sleeves are plain, with a seam of our own), the ribs of the collar. The wide folds of the source go down to a third: together with the simulated ones they looked like dirt. Trousers: the stitching on the back pockets goes out (`LP`); A11's jeans have one too.
- `settle.py`: `LIFT` (how far the front of the hem slides up in a crouch), `DEEP` (how deep the fine folds of the wardrobe stay), heavy's longer back and his belly.
- `drape.py`: `mass=.15` kg/m2, `tension=40 shear=8 bend=.12` is cotton jersey.
- `make.py`: `MARKS`; `tuck()` draws the arm in under the edge of a **short** sleeve.

## The five garments

**Button shirt A11** (short sleeves, collar, breast pocket). Tried. This entry goes through `cut`, `pose` and `wear` (strong) as it is, 6,257 points (`x`: an edge that does not come up):

```
'A11':{'folder':'A11','tex':'m001_body','garments':{
  'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.49),(.87,.49),(.5,.09)],'low':[.155,.4445,.4445,0],'high':[.95,1,1,1],'peel':[0,0,0,0],
    'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck',(1,'low'):'sleeve_r',(1,'high'):'x',(2,'low'):'sleeve_l',(2,'high'):'x',(3,'low'):'neck',(3,'high'):'neck'}}}}
```

Trunk and sleeves sit well at once. To do:
- The collar comes out wrong: it is torn on his right, folded over properly on his left only. `fit()` pushes two layers of cloth apart that belong on top of each other. Leave the collar out of it and let it ride on its seam at the neck.
- 5 edges have more than two sides (must be 0), probably also at the collar.
- The hem ends at .93 m, that of the t-shirt at .87: `LONGER` by 6 cm more, or the waistband shows in every crouch.
- The picture of the collar lies where our neck lies (dots 742 to 1306 across, 1738 to 2030 down): move `BOX['neck']` in `skin.py`.
- Buttons keep their own colour (alpha 0, as the rivets of the jeans). No ribs on the collar, leave the real seams.
- Woven cotton is stiffer than jersey: more `shear` and `bend`. Values not tried.

**Long sleeve A06**: done (`sew.py`, `suit.py`, `settle.py` with `LONG`). What took the rounds was not the elbow in the tuck but the elbow at rest (a hard crease until the middle line of the sleeve was made soft) and the cuff in the simulation.

**Hoodie A18**. All of A06, and:
- Its hood is on the head. Under a full-face helmet that is impossible. A17 and A04 seem to wear theirs down: look there first and take the hood from them.
- The hood needs an inside of its own, and must stay clear of the back of the helmet when he looks up in the tuck: helmet into `under` in `settle.py` and into `drape.py`.
- Ribbed cuffs and waistband: the ribs of the collar in `atlas.py`, used again. Fleece is about twice as heavy as jersey and much stiffer. Values not tried.

**Tank top S04**.
- Armholes: the fourth kind of edge in `cut.py`, two names in `cloth.py`. `drape.py` and `make.py` look for a `sleeve` edge and stop without one.
- `skin.py` begins 16 % down the upper arm. Shoulders, armpits and the sides of the chest have to come in, in one piece with the neck. The place of the sleeves in the picture is free for them.
- Bare shoulders are the hardest place to bend: look at them in tuck and toe slide before anything else is done.

**Chinos A14**: done, without cutting or simulating anything. The trousers of A09 and A14 are laid out alike in their pictures (the same dot lies within 25 mm on both men), so `legs/chino` is the net of the jeans, with their folds and light from `rider.bin`, and only the picture is new: `paint.py chino`, then `b piece legs chino`, 15 s together. `WORK`: links to `fit_*`, `body_*`, `rest_*`, `cut_*`, `figure`, `bare`, `parts.json` of `STD`. Two things were learnt: the net is stretched at the inside of the knee, so A14's ladder of stitches along the inner seam became a dark, ribbed patch in the slides (plain cloth with a fine seam there now), and the stitches of the side seam are half as strong as in the photograph. A10 was not taken: white piping and large glossy folds of nylon.

**Shorts A01**: done (`suit.py`, `legs.py`, socks in `piece.py`). The hem is simulated, or the legs are stiff tubes with a hole behind the thigh. The socks keep inside both pairs of shoes and move with the shoe below the ankle.

Order, easiest first: A11 (most of it works), then S04 and A18. As pieces they start from the T-shirt's waist (`suit.py`), and the skin they need is there (`bare.py`: shoulders, chest, arms, legs).

## Into the game

Each garment is a list of its own that takes the place of shirt or trousers. How that is read stands in `rider/FORM.md`, "Clothes as pieces"; `outfit.py` does it, from the files alone.

Colours need no files: shirt and trousers are grey in the picture and dyed by the wardrobe. Socks and buttons keep their own.
