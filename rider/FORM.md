# What a figure must bring to fit into the game

For whoever puts another figure in the place of our rider. The files are in `site/assets/own/`. Written by `pack.mjs` or `figure/make.py` and by `levels.mjs`, read by `site/own.js` (full figure), `site/fitting.js` (wardrobe) and `site/levels.js` (plainer levels). Whoever writes these files in this form has to change nothing in the game, except the materials (below).

## Rest pose and bones

- Metres, z up, he looks along **-y**, his left is **+x** (as Blender's front view). Height 0 is the top of the deck, the wheels end at -0.118. Top of the helmet 1.77.
- He stands upright, feet at x ±0.198 with the soles on the deck, knees nearly straight. Arms down and outward: upper arm along (.66, 0, -.75), forearm bent forward along (.50, -.72, -.48).
- **64 bones, names and order as in `BONES` of `site/skeleton.js`** (Unreal mannequin names: pelvis, spine_01-03, clavicle, upperarm, lowerarm, hand, fingers, neck_01, head, thigh, calf, foot, ball, twist bones, then deck and four wheels). Weights refer to the number in this list.
- **Joints**: 18 stand in `meta.joints` (rider.json, slim.json, heavy.json), the others, among them all fingers, are fixed in `site/skeleton.js` (`LEFT`, the right side is the mirror image). A figure with other proportions has to be bent and scaled onto these joints, or it brings its own 18 and the numbers in `LEFT` are changed. All three builds have the same joints today.
- A recorded pose (`rec.py`) and everything in the game gives for each bone `[w,x,y,z, x,y,z]`: turn and shift that carry a point **from the rest pose** straight to its place, in the rider's frame. No parent, no bone roll.
- Skinning is by dual quaternions, 4 bones a point, weights 0 to 255 with sum 255, the heaviest first.

## Parts, in this order

| part | number (`pid`) | points today | |
|---|---|---|---|
| shirt | 0 | 11,800 | first, always |
| pants | 1 | 13,000 | second, always |
| shoes | 2 | 12,750 | |
| gloves | 3 | 13,400 | |
| helmet | 4 | 16,000 | with visor and lining |
| skin, arms | 5 | 6,650 | neck and arms. what lies under cloth is left out |
| socks, belt, loops, laces | 11, 12, 13, 14 | 4,700 | belt and loops must exist by name, 3 points will do |
| puck_l, puck_r | 10 | 720 | their middle is where the hand touches the road |
| deck | 6 | 8,900 | its box gives the shade under the board |
| truck_f, truck_b | 7 | 4,500 | |
| wheel_fl, _fr, _bl, _br | 8 | 3,500 | front is +y, l is -x. their middle is the axle |
| (pads) | 15 | 4,540 and 3,810 | not in here: pieces, see "Pads" |

`ncl` = points of shirt and pants together. Only these carry folds. Together 96,000 points and 182,000 triangles, which costs about 4 ms a picture on an M1 Pro. Fewer are welcome, more are not.

One net for all builds: same points, same order, same triangles, same weights. A build is only other places.

## Files

- `rider.bin` with `rider.json` (`off`, `len`, `type` of each list, `meta`): `P` places at rest (3 x f32), `T` triangles (u32, outside anticlockwise), `bi`, `bw` (4 x u8), `pid` (u8). This is the strong one. `meta`: `parts`, `ncl`, `joints`, `measures`.
- `slim.bin`, `heavy.bin`: way of each point from the strong one, 3 x Int16 in steps of `step` (in the .json, with `joints` and `measures`).
- `measures`: half width and depth of belly, waist, chest, radius of thigh, calf, upper arm. `site/moves.js` keeps hands and thighs out of the body by them. The rods of a fall (`site/body.js`) are not changed by them.
- `<build>_folds.bin`: for each point of the cloth and each of five shapes 4 x Int16: way from its place at rest in 1/20,000 m, before the bones move it, then how open it is to the light (0 to 32767). After that one byte for every point of the figure: how open.
- `keys.json`: the posture each shape was made in (`posture()` in `site/wear.js`). Written by `folds.mjs` together with the folds. It must never be older than they are: with old postures the game finds none of them near and mixes all four in every crouch, which looks like bad folds. Shapes: tuck, stand, toe, heel, loose (falls). The game mixes them by posture. The full rider has room for one more (`KP` 16 in `own.js`).
- `shoes_high.bin`, `shoes_high.json`: a second pair, the owner's high-top (yellow, black, white), 11,550 points. Lists `P`, `T`, `bi`, `bw`, `pid`, `uv` and `open` (one byte a point, how open to the light), as in `rider.bin`, the same for every build; `meta.parts`: shoes and laces, counted from 0. To wear it, put it in the place of the parts with pid 2 and 14. Its colours lie in `body_c.webp` beside those of the skate shoe, so the picture stays the same. It goes under the trousers as they are, looked at in all postures. The game reads the small .json with the figure and keeps room for the points; the .bin (0.53 MB) is fetched when somebody first wears it (`Closet.shoes` in `site/own.js`), until then he has the low shoe in the colours he chose. In the wardrobe they are the numbers from 7 on (`site/looks.js`): 7 as in the picture, 8 to 14 in the colours of the low ones. Which colour of the picture becomes which of the wardrobe: `high` in `MARKS` (`site/pictures.js`), or `meta.marks.shoes` in `shoes_high.json`, as `[r,g,b,a,which]`. The levels for many riders show the low shoe in the same colours. Made by: `make.py <folder> pair_light.glb` with `tiles_1.json` as `tiles.json`, `folds.mjs`, `shoes2.mjs`.
- `print.png`: 1024 x 1024 with alpha, on the back, 30.5 cm wide, middle at x -0.022, top at z 1.393.
- `levels.bin`, `levels.json`, `<build>_levels.bin`: made from the files above by `OUT=<folder>/ node rider/levels.mjs files` (4 s; `OWN=<folder>` for files that lie elsewhere), nothing to do by hand. It needs the bones of each posture in `OUT`: `own_<tuck|stand|toe|heel>_<build>.json` from `rec.py`. **Again after every change of the net or of `uv`.** Hems that are folded in are left out there. Each level: at most 65,535 points, own picture coordinates, places and normals for every shape and build.

**Folds from Blender**: play the bones of `rec.py` (`own_<moment>_<build>.json`, 60 pictures a second) on the body, let the cloth settle, take the mean of the last pictures. The clothes then go back into the rest pose through the skinning turned round (`back()` in `levels.mjs`) and are stored as the way from the rest. The net of the cloth must be the one in `rider.bin`.

## Clothes as pieces

Every top goes with every pair of trousers, on all three builds. The T-shirt and the jeans stay in `rider.bin` and are what he wears without any piece; then nothing of this is fetched.

In `site/assets/own/`, for a piece `<x>` = `tops/<name>` or `legs/<name>`:

| file | |
|---|---|
| `<x>.json` | `off`, `len`, `type` of each list as in `rider.json`; `meta`; `builds`: the same for the lists of each build's file |
| `<x>.bin` | what all builds share: `P` (f32 x 3, strong, at rest), `T` (**u16** x 3), `bi`, `bw`, `pid` (u8), `uv` (u16 x 2), `same` (**u16**), `cover` (u8, one for each point of `skin.bin`) |
| `<x>_<build>.bin` | `way` (i16 x 3, from the strong one in steps of `step`; not there for strong), `folds` (i16 x 4 for each of the five shapes, the first `ncl` points only, as in `<build>_folds.bin`), `open` (u8, one a point); for a top that leaves other skin bare than the T-shirt also `skin_open` (u8, one for each point of `skin.bin`) |
| `<x>_c.webp`, `<x>_n.webp` | colour and relief, 1024 x 1024, channels as in `body_c` and `body_n` |

- `meta`: `name`, `kind` (`top` or `legs`), `parts` (counted from 0, pid 0 shirt, 1 trousers, 11 socks; all with `pic`), `ncl`, `pictures`, `size`, and `marks` for tops (same names as below; what is missing stays as on the T-shirt). Points of a piece are fewer than 65,535.
- A top takes the place of part `shirt` in `rider.bin`, trousers that of `pants`. Socks come with whatever leaves the ankle bare and replace part `socks`. The shapes are those of `keys.json`, the same for all pieces.

**Skin** (`skin.json`, `skin.bin`, `skin_<build>.bin`: the same lists, no folds, no `cover`). All that a piece may leave bare: arms and shoulders, neck and upper chest, legs from the middle of the thigh into the shoe. As soon as he wears any piece it takes the place of the parts with pid 5 in `rider.bin`.
- Each part says in `picture` where its `uv` belong: `body` (`body_c`, `body_n`: arms and neck, dot for dot as today, so the arms look the same whatever he wears) or `skin` (`skin_c.webp`, `skin_n.webp`, 1024 x 1024: shoulders, chest, legs). Those two files are only needed when a part with `skin` is not wholly covered.
- `cover` of a piece: 0 bare; 1 to 254: draw the point in along its normal at rest by that many times 0.05 mm, before the bones; 255: under cloth. Of top and trousers the greater one counts. A triangle with three times 255 is left out; in one that stays, 255 counts as 254. The normal is that of the skin's own net, with the points of one `same` taken together. `P` of `skin.bin` is the skin before that, but already drawn into the glove, which he always wears. For the T-shirt and the jeans the two lists stand in `skin.bin`: `cover_shirt`, `cover_pants`.
- `skin_open` of a top (`tops/tank`, `tops/button`): how open to the light arms, neck, shoulders and chest lie under this top. It takes the place of `open` in `skin_<build>.bin` for the parts `skin`, `arms` and `trunk`; `legs` keep theirs. Without it the shoulders are as dark as they are under a T-shirt. Tops without the list: `open` as it is.
- `same` goes over the borders of the parts: arms, neck, shoulders and legs are one skin. If the points of each part are taken by themselves, the border between arm and shoulder shows as a jagged line in the light.

**The waist all agree on.** The T-shirt's hem on the jeans is the measure, for each build:
- A top reaches at least as far down as the T-shirt all round, at rest and in every shape.
- Trousers never stand out beyond the jeans above z = 0.66 m at rest, and lie 9 mm further in from 5 cm above the hem up. There they have the jeans' weights and no folds. So a top that is clear of the jeans is clear of all of them.

**There now:** `tops/long`; `tops/tank`, the T-shirt's trunk without sleeves and collar; `tops/button`, a short-sleeved shirt with an open collar, closed in front: the row of buttons is in the picture, the front is one piece of cloth, so nothing can open over a belly; `tops/buttonlong`, the same shirt with long sleeves and buttoned cuffs; `tops/hoodie`, hood down, pouch pocket, ribbed cuffs and band; `legs/shorts`; `legs/chino`, plain trousers for the entries of the wardrobe that are not jeans (Tan canvas, Olive chinos, Camouflage, Track pants, Brick). The chino has the net, folds and light of the jeans, so everything that goes by the place at rest (the stripe of the track pants, the camouflage) sits as before; blue, black and ecru stay the jeans of `rider.bin`.

**In the game** (`site/garments.js`, since 28 December 2026): each piece is a small figure of its own, with its own points, shapes and pictures on the card, moved and drawn by the shaders of the full rider; what it takes the place of is left out of his own triangles. Nothing is made for a pairing, and whoever wears T-shirt and jeans fetches and pays nothing.
- A new piece: its files, and one entry in `site/looks.js` (`top` or `legs`): `file`, `gone` (the parts of his own it replaces), `bare` if it shows skin that he has none of himself (then `skin.bin` comes along; on trousers it also means bare ankles, and the shoes take their light from `shoes_bare.bin`), `canvas` (trousers of canvas, a shirt that is woven and not knitted), `words` for colours that are called otherwise. Then `k2/lite.py`, and its name in the list of `vercel.sh`. The wardrobe shows it by itself. `skin.bin` is not fetched for the long sleeve and the chinos: there his own neck and arms do.
- The collar of the two button-ups is a piece of cloth of its own in the net (part `shirt`, `pid` 0). In `same` its hidden inner edge is tied to the edge of the neck, or `cloth()` would not know how high in the cloth it lies and it would have no pattern. `collar` [1.470, -9] in the marks of tank top, button-ups and hoodie means no coloured collar; the height stays, for the seam of the raglan begins there.
- `parts[0].meet` (metres; button-ups only): over that length of the sleeve the rows of a pattern (checks, stripes, little flowers) bend until they meet those of the trunk at the armhole. Exactly where they are up to 4.5 cm apart, that is up to about 1.39 m; on the shoulder they are bent by 6.5 cm at most and do not meet. `weaving()` in `site/pictures.js`. T-shirt and long sleeve have no such number and stay as they were; one number in their file would do it.
- The buttons of the button-ups are small bodies of 85 points each, 12 mm wide. They lie on the cloth like the collar and take its weights and folds; a patch in the picture with alpha 0 keeps their colour.
- `meta.give` (hoodie .45): how much of the wind's movement the cloth takes, 1 without the number. Below 1 the hem holds still too, for it is a ribbed band. It reaches the shader in the upper half of `head.x` (`still`, in thousandths; the lower half is `edge`).
- `meta.hood` [from, how many]: the points of the hood in part `shirt`. For the patterns the hood lies beside him (`beside()` in `site/garments.js`), or a print on the back would run on over it. Far away the inside and the outside of hood and pocket are thinned apart (`parted()`), or specks of the inside show.
- What a garment says of itself (`meta.marks`, canvas, how far its socks are pushed back) goes to the shader as `CUT` (`site/pictures.js`). Socks of a piece are not pushed back.
- `nets.json`, `nets/`: the nets on which shirts and trousers move by physics (`site/drape.js`). Made by `node rider/nets.mjs` (10 s) from the files here; again when a shirt, trousers, their shapes, a body, shoes or gloves have changed. Not fetched on phones.
- Beyond 14 m a piece is drawn with fewer triangles (`coarse`, cells of 18 mm). Points along an edge, points where two parts of the picture meet and skin that is drawn in keep their place there (`borders`), or a hem frays and thin gaps open in bare skin.
- `shoes_bare.bin`: how open the shoes lie without a trouser leg over them, or the shaft of the high-top is black under shorts. Made by `node rider/ankles.mjs` (7 s) from the files here; again when shoes, socks or legs have changed.
- Fetched when somebody first wears it, at this page or as a guest in a race. Until then, and if it does not come, he goes on in T-shirt or jeans.
- Races: six numbers a rider as before. The cut of the shirt is sent on top of the stance, that of the trousers on top of the skin (`sent` in `looks.js`); games without cuts show T-shirt and jeans in the right colours.

**The clothes of the winter** (`winter/`, since 1 January 2027, made by `figure/winter.py`): `winter/coat` and `winter/shell` are tops, `winter/pants` trousers, `winter/kit` all the rest in one piece: ski helmet, goggles, a tube of cloth up to the nose, gloves, boots. The same files as above, and besides:
- `meta.cold` (1 jacket, 2 trousers, 3 kit) turns on `cold_()` of `site/cold.js` in place of the materials of the summer. There every garment has three colours. In `_c` red says how light the cloth is (128 plain), green how much of it has the second colour, blue how much the third; alpha 0 is what stays black or grey whatever is chosen. `_n` as above
- The kit has no build files and no shapes, pid 15, and stands in the place of the pads. Which quarter of its picture belongs to which thing says `BOX` in `figure/winter.py`, and with the same numbers `cold_()`
- `give` below .4: the hem is free to move in the wind (`wind.js`); above, as at the hoodie, it is held by ribs. `rattles` (the ski jacket): light stiff cloth, its hem is free whatever `give` says, and folds run down its back. On the card that is 2048 more in `still`
- After a fall snow hangs on them and no dust (`pictured()` in `site/pictures.js`)
- The plainer levels do not know them

`figure/outfit.py <this folder> <this folder> <top or -> <legs or -> <out>` puts pieces together, from these files alone, into a folder in the form of `rider.bin` (one sheet of 4096 instead of two): to look at an outfit in the game as it is, and as a pattern for reading them. The light (`folds`, fourth number, and `open`) was worked out in one outfit for each piece: tops over the jeans, trousers and the skin under the T-shirt.

**The plainer levels, later** (not built). Same split, so nothing is made for a pairing: `<x>_levels.bin` for each piece, one for the skin, one for the rest (shoes, helmet, gloves, board).
- `levels.mjs` thins each of them alone for L1, L2, L3 and keeps the points along waist, neck, cuffs and ankles, where they meet. It only takes points out and never moves one, so `cover` holds for the skin's levels as it stands.
- Each of the four has a fixed quarter of the level's picture, as on the second sheet, and a fixed greatest number of points and triangles for each level. An outfit is then only a list of which four are drawn: one call for each piece that somebody wears, instead of one for everybody.
- In the game that would take: `levels.mjs` run on each piece (by its share of the points about 0.4 MB, and 0.25 for each further build; not tried); a list of pieces for each rider and level in `site/levels.js`, whose points are read from one buffer today; and in the colour bake (`BAKE` there) a quarter for each piece instead of one picture for the whole body. Needed only once more than four ride together (HANDOFF.md, section 20). Until then the levels (`?crowd=1`) show everybody in T-shirt and jeans, in the colours he chose.

## Pads

Knee pads and elbow pads (`site/looks.js`, row "Pads": none, knees, elbows, both), since 28 December 2026. They are pieces like the clothes (`kind` `gear`, `pid` 15), but worn over what he has on, and they do not change how he rides. By default nobody wears any, Nico neither: his place is also that of the second player, and it would be 0.36 MB more for everybody who rides alone. To give them to him: the last number of the second entry in `FIRST` (`looks.js`), 3 instead of 0.

In `site/assets/own/gear/`: `knees` and `elbows`, each with `.json`, `.bin` and one file for each build, and one sheet for both, `pads_c.webp`, `pads_n.webp`. All of it is made by `figure/pads.py`, by calculation alone. **Again whenever `skin.bin` or the joints have changed**, then `k2/lite.py` and `k2/pads.mjs`.

- Only the left one is in the files. The right one is its mirror image, made when it is loaded (`twice` in `garments.js`): the skin is the same left and right to 0.6 mm in the mean.
- Lists besides those of a piece: `tube` (81 x 12 f32: for each 5 mm along the limb its middle, which way is out, to the side, and on), and for each build `room` and `hold` (u8, 64 round by 81 along). No `folds`, no `cover`: what lies under a pad stays as it is.
- `room`: how far from the middle of the limb cloth may stand, half millimetres. `hold`: how fast it is held there, 0 to 255. `meta.band`: where the upper band lies, in steps along the tube. `meta.groups`: which points are shell, padding, rivets and bands, for `k2/pads.mjs` only.
- The shell hangs half on the one bone and half on the other, so it stays rigid, and clears the limb in every bend from 0 to 140 degrees at the knee, 14 to 130 at the elbow. In a fall the arm gets straighter than that; so what lies under the elbow shell is drawn in by up to 15 mm, a sleeve by `room` (`deep` in `figure/pads.py`), bare skin in the shader (`hidden()` in `own.js`, with the place of the elbow as numbers: **other joints, other numbers**). Nobody sees it, the shell lies over it. The padding goes with it in the middle and with the limb at its rim, the bands go with the limb.

**The cloth under them** (`held()` in `garments.js`). Each point of cloth has room for a sixth shape beside the five. For whoever wears pads it is worked out once for each piece and build, when the first one puts them on: three numbers for the way in, the fourth for how firmly it is held, 0 to 1. In the shader (`SKIN` in `own.js`) that number takes away as much of the five shapes and of the wind; `dyn` says for each rider whether he wears them (`PADS`: knees, elbows), for a shape lies on the card once for everybody.
- Near the pads the cloth is cinched, beyond them it opens again over 11 cm. The change is spread evenly along the net, or a sleeve folds over itself where it goes into the armpit and shows as a tear.
- Of a top only the sleeves are held. A sleeve that ends above the upper band (T-shirt, short button-up) is left alone.
- Shorts end under the padding. They are drawn up until their hem lies under the upper band; there they hang on other bones than before (`hang`, for whoever wears them only), and the skin below the band is there again (`bared`).
- A new top or new trousers need nothing for this: it goes by where their points are. But look at them with pads, and run `k2/pads.mjs` with them.
- Whatever else moves cloth has to leave it where the fourth number says 1.

Material: `case 15u` in `pictured()` (`pictures.js`); alpha of `pads_c`: 0 cloth, 1 shell, halfway metal. Dust and scratches of a fall come as on the rest of him.

Races: sent on top of the helmet (helmet + 6 x pads, at most 23 of 31), so there may be six helmets and never more, and up to five entries in this row. A game that knows no pads shows him without.

**Seen** on the card (M1 Pro, headless Chromium), all three builds: riding upright, tuck, both slides, push, both punches, falls, getting up, the finish, regular and goofy, with shorts, jeans, chinos and every top there is (hoodie and long button-up on all three builds), also at 80 km/h picture by picture, on split screens, in a race over the network and with the files for phones. **Calculated** (`k2/pads.mjs`, 13 moments, every build): riding, tuck, curves, slides, push, punches, getting up: nothing comes through a shell. In falls something does, for short: see "Known". The cost of a picture at 1920 x 1080, both pads: one rider 19.4 ms and 0.2 more, four riders on one screen 44.4 ms and 1.6 more, as every one of them is drawn four times.

**Known:** in a fall, with the arm quite straight, a few places at the upper edge of the elbow shell (at most 0.1 % of them) have skin in front, mostly by 1 to 9 mm, single ones by up to 30. At the finish a single place at the elbow. Through the knee shell nothing comes at all, but legs do not push each other away, so in a fall the other leg can reach into it. With the arm stretched (push, punch) a long sleeve bulges over the upper rim of the padding at the elbow, as a sleeve does: 1 to 3 % of its places, single ones by up to 3 cm. The shell and the bands stay free. Behind the knee thigh and calf press into each other in a deep crouch, with or without pads; the bands lie in that fold and shorts reach over the upper one there by up to 1 cm. Elbow pads and knee pads do not know of each other: in the heel slide the front elbow may touch the knee. Black pads on black trousers show little but the shell.

## Wind

`site/wind.js`, since 28 December 2026. The stored shapes say how the clothes lie, the wind moves every point of shirt and trousers from there, on the card, after the bones (`SKIN` in `own.js`). Nothing is stored for it and nothing is remembered from picture to picture but how many flaps there have been.

- It knows a point by its place at rest (metres, as above) and by `pid`: how far down the back, the sleeve, the leg. So **another figure** needs shoulders, elbows, knees and hems in the same places, or other numbers in `blown()` and `LIMBS`. **Another piece** needs nothing: where its sleeves or legs end is read from its points (`edge` in `garments.js`).
- The air comes from where he rides to, turned into his own frame: in a slide the side that flaps is another one. In a fall it goes by how his body flies. In a slipstream about half of it is left.
- Cloth is moved outward or along the air only, on the side the air leaves. Before upper arms, forearms and thighs, for shorts the calves too, it stops. Where it is tight nothing moves: shoulders, knee, seat, and the chest when he crouches.
- How strong: nothing up to 15 km/h, .8 at 50, 1.2 at 80, 1.45 at 110, times the gusts (.66 to 1.46). Measured on the strong build, upright, as the way of a point between its two farthest places: shirt hem behind 1.8 cm at 20 km/h, 4.5 at 50, 7.5 at 80; end of the trouser leg 1.6, 5.8 and 7.0; calf 1.1, 4.0 and 5.2. It was weaker at first, and at 50 km/h the trousers hardly showed it from the riding camera.
- The cost on an M1 Pro: 0.04 ms a picture for one rider, 0.1 ms for four.
- Known: the wind alone does not know of the weight of the cloth or of how he moves (next section). On black shirts the waves hardly show, only the outline does. In the heel slide shorts hardly move behind, he sits on them.

## Cloth that moves by physics

`site/drape.js`, since 28 December 2026 on computers, for riders drawn in full who are less than 25 m from the camera. Phones, the levels and whoever is farther off keep shapes and wind, and so does everybody with `?cloth=0`, to compare. The shapes say where the cloth comes to rest, the wind how it flaps, and this adds weight: the cloth stays behind, swings on and settles.

- **The net.** `rider/nets.mjs` lays 520 to 1020 points on each garment, 3 cm apart, and stores for every point of the garment the six it goes with: `shirt`, `long`, `tank`, `button`, `buttonlong`, `hoodie`, `legs` (his own trousers and the chino, one mesh), `shorts`, 110 to 330 kB each. It also stores how freely the cloth hangs at each point (`FREE`) and, for each build and stored shape, how far it stands off skin, trousers, shoes and gloves: that is the room it has to swing inward. The files come in the background when somebody first wears the garment. Until then, and without them, he rides with the wind alone.
- **Another piece** needs a line in `NETS` and `FREE` there and one in `NAMES` in `drape.js`. A net belongs to the points of its garment: when the garment is made anew, the net is too. If the number of points differs it is left out, with a warning. A piece without a net waves in the wind alone.
- **What holds the cloth down** (pads) is told in one place, the fourth number of the sixth stored shape, 0 to 1, with a switch for knees and one for elbows in `dyn`: the garment and its net both read it there. Whoever writes into the shapes afterwards counts `folds.turn` up, then the net is hung anew.
- **What lies on the cloth goes with it** (`riders()`): a button as a whole with the place under its middle, the pocket of the hoodie point by point with the trunk under it. They get no net points of their own.
- **The hoodie** is thick and held by its ribs: `FREE.hoodie` lets it move only above the band and above the cuffs, half as freely as a T-shirt. In the same rides its body goes 2 to 5 cm where the T-shirt goes 5 to 9, its hem 1 (2 in a fall), cuffs and hood never more than .5.
- **The inside of a folded hem** follows the very place on the outside it lies under (2.6 mm). With the nearest point instead the lining came through as a black strip.
- **A picture:** the bones move the net points (`SKIN`, without wind), then each is a spring that dies away, 1.6 swings a second at the shirt hem, 1.9 at the trouser hem, 14 at the shoulders, reckoned exactly and not in steps; then four rounds of limits: distance to the neighbours, room inward, arms and thighs, his feet for long trousers (`FOOT`, or the toe comes through when he pushes), the ground in a fall. Along the way it hangs the cloth gives little, or the shirt jumps up like a skirt; for trousers that way is the shin or the thigh in them (`up()`), or the hem slides over the shoe when he pushes, because then the shin leans far over. A shirt that stands off him comes back at .36 m/s at most: without that the hem snapped shut within two pictures in the tuck. A trouser leg goes over to its other side at 1.1 m/s at most.
- **What it feels:** how each place on him moves (bones), how his ride speeds up and slows down (from his place on the road, smoothed over .05 s; for riders at other computers from their speed and the road, `v.far`, because every message moves their place forward or back by metres a second), his lean, and in a fall how his chest lies. After a gap of .25 s, a jump of place or when he is back on his board after a fall it starts anew from rest.
- **Measured** on the strong build: shirt hem up to 9 cm behind when he folds up or gets up, still again after a second; trouser hem up to 7 cm when he pushes, 2 to 5 cm in slides. The waving of the wind is the same with it and without. 30 and 120 pictures a second: 2 to 3 mm apart on average, the swing 12 % smaller at 120.
- **Inside an opening** (hem, sleeve, trouser leg, the waist under a lifted shirt) there is light as well, though none was stored there: `inside_` in the shader of the rider (`site/shaders.js`) gives the cloth its own colour in warm shade. `?dbg=7` paints what is inside: shirt red, trousers blue. Of the waist there is nothing but the waistband, no belly: from ankle height, in falls too, one looks past it in one of ten pictures, and then at the inside of the shirt.
- **The cost** on an M1 Pro: about 0.15 ms a picture for each rider: one 0.21 → 0.36 ms, four close together 0.64 → 1.17, four with three of them 40 m ahead 0.63 → 0.77.

## Materials

Parts without `pic`: each one's colour, roughness, seams and relief are worked out in `MATERIAL` (`own.js`) from the place of the point **at rest on the strong build**, by `pid`. So another shape means: seams, collar, hem, visor, stripes sit in the wrong place until the numbers there are changed.

### Pictures (since the figure of `figure/`)

- `rider.bin` has two more lists. `uv`: 2 x Uint16 a point, 0 to 65535 = 0 to 1, (0,0) is the **top left** of the picture. `same`: one u32 a point, the first point that stands in the same place. Points are doubled where the picture has a seam. **Whoever works out normals has to add up the triangles of all points with the same `same`**, or a hard edge shows along every seam of the shirt. The game does (`round()` in `site/pictures.js`). Without the list it takes points of one part with the same place and the same weights as one. A pair must have the same place in every build and the same folds, or the seam opens. uv 65535, 65535 is taken: it says that a point has no picture.
- One picture for the whole clothed body, 2048 x 2048, in two files named in `meta.pictures` (`colour`, `relief`, `size`):
  - `body_c.webp`: RGB is sRGB. Shirt, trousers and skin are grey round 128, the plain colour: multiply the wardrobe's colour in **after** both are made linear, times (picture / 128 made linear). Shoes have their real colours, one tile of 48 x 48 dots for each. Alpha: how far the wardrobe dyes this spot, 255 fully, 0 not at all (rivets, seams, soles, laces). For shoes 255 means: may be dyed. Nobody has to: with the owner's own colours the tile is taken as it is.
  - `body_n.webp`: R and G the normal in tangent space, green up (OpenGL), 128 flat. blue is z = sqrt(1-x²-y²), B holds the roughness, alpha the small hollows, 255 open.
  - Save both with `exact` (WebP otherwise throws away the colour under alpha 0) and fill what no triangle covers with the colour nearest to it, or the background creeps in over the edges when he is seen from afar. `body_n` better without loss: WebP with loss keeps colour at half the width, and the normal is colour.
- `meta.parts`: parts with `"pic": true` take these pictures (shirt, pants, shoes, skin, arms, laces). The others stay as before, by place.
- `meta.marks`, if there: where things sit on this figure, metres at rest on the strong build. Any of these, the rest stays as in `MARKS` (`site/pictures.js`):

| name | default | |
|---|---|---|
| collar | [1.470, .095] | raglan and road crew: height of the collar, half its width at the shoulders |
| cross | [0, 1.250] | middle of the Swiss cross, x and z |
| band | [1.150, .088] | road crew: height of the band round the chest, how far from the middle the two over the shoulders |
| cuff | .115 | road crew: how far below the shoulder joint the band round the sleeve |
| raglan | [.070, .53] | where its seam begins beside the neck, how far it goes out for each metre down |
| print | [-.022, 1.393, .305] | `print.png`: middle x, upper edge z, width |
| hem, end | .835, .190 | where shirt and sleeve end, for the light that comes through one layer |
| stripe | [-.004, .0135] | track pants: middle of the side stripe from the middle of the leg, half its width |
| shoes | [[31,74,89,0], [80,136,144,1], [184,84,43,3], [28,28,30,-1]] | the colours the shoes are made of in `body_c` (0 to 255), and which of the wardrobe's takes the place of each: 0 toe, 1 heel, 2 saddle, 3 band, -1 none |

- `meta.relief`, if there: how strongly the relief of a kind of thing shows, for each build. Today only the skin: `{"skin":{"strong":1,"slim":0.8,"heavy":0.3}}`. All builds share one picture, but a fat man's veins do not show. x and y of the relief are multiplied by it, for the full rider (`F.free[1].w`), in the wardrobe and on L1 and L2 (`VEINS` in `levels.js`).

**What the shaders make of it** (`site/pictures.js`, for the full rider, the wardrobe and, drawn into the levels' own pictures, for the plainer ones):
- Colour: the wardrobe's colour times (grey / 128), both as light. Brighter than plain goes only as far as cloth can, so white does not glow and orange stays orange. On trousers that are not blue or black the light and dark of the picture is taken back (power .55), or it looks like dirt.
- Relief: how the picture lies on him is read off the dots next to each other, so pieces that are laid on mirrored and the goofy rider need nothing of their own. It is worked out from the direction of `u` and `v`: no list of tangents.
- The smaller steps of the pictures are made on the card: colour averaged as light, directions averaged as directions, and what is lost of them makes the place rougher.
- Patterns of the shirt run with the cloth, not through him: stripes, check, edelweiss, tie-dye and the jersey itself. Where each point lies in the cloth is worked out when he is loaded (`cloth()` in `site/pictures.js`, 0.1 s), from the net and `uv` alone: each piece of the picture is laid out flat as true to length as it goes, front and back get the same height along the side seam, the sleeves go on where they meet the body. So another cut needs nothing but its own net. It asks for: the biggest piece is the body (front and back may be one piece over the shoulders), v runs along the grain, every other piece lies at one side of him and is a sleeve. Cross, bands, raglan and print keep to `marks`.
- The levels' files hold the same as a list `cloth`.
- Threads of jersey, denim and canvas lie over it close up. Everything that repeats fades: full where one is eight dots wide, gone at three.
- Skin 0 to 5, all shirts, trousers, helmets as before. Shoe number 0 is the picture as it is.
- The helmet has a new net (`figure/helmet.mjs`): its points lie exactly on the lines of `visor()` and `slots()` in `own.js`, so the frame is not ragged. `visor()` has lost its kink in the middle: `.18*u` became `.18*sqrt(u*u+.0004)`. Change both together or neither. `node figure/helmetin.mjs <folder with helmet.f32 and helmet.u32> <own folder>` puts a new helmet into finished files, then `levels.mjs files`.
- Shirt and trousers keep the places they have in the source, dot for dot, so another garment of that library fits into the same frame.

**The steps, in this order** (each script says in its first lines what it reads and writes; `WORK` is a folder for what lies between): `get.py`, `cut.py` and `pose.py` for each garment and the body, `rider/body.mjs` (ref, slim, heavy) and `builds.py`, `wear.py` (strong first), `skin.py`, `helmet.mjs`, `atlas.py`, `make.py`, `stand.mjs`; then for each build `settle.py <build> base` (pushes the shirt clear of him in every posture, slides the front of the hem up over the thighs in a crouch, rounds the hem), `drape.py <build> <posture>` (the simulation) and `settle.py <build>` (what of it is kept); last `folds.mjs`. `look.py` takes pictures of the result. How another shirt or other trousers go through them, with the time of each step: `figure/README.md`.

**The simulation** (`drape.py`): Blender's cloth as cotton of 150 g/m2, against body, trousers and itself, played from rest over standing into the posture with the bones of `rec.py`, 3 to 5 minutes each on one core, three at a time. The place of the shape:
- `ward`: the wardrobe. It is stored as `stand`, because he stands there as he does on the board. Smoothed 4 times; the finer folds are kept at half their depth (`DEEP` in `settle.py`), because the wardrobe's low sun makes smudges of deeper ones.
- `loose`: for falls. At rest, without weight and with a little pressure inwards (`gravity=0 pressure=-.25`), so that it lies on him and does not stand off his back. It is made upright, and in a fall his hips are nearly always bent: worn as a whole, its hem stood 3 to 5 cm off his seat like a hoop, with a dark hole behind it. So the game gives it by place (`LOOSE` in `site/wear.js`, for all levels): all of it from the chest up, none at the hem behind and beside him, 60 % over the belly; the rest comes from the four other shapes by posture. Middle of the back hem over twelve falls: 38 mm before, 6 to 8 mm after. A new top needs nothing for this.
- `tuck`, `toe`, `heel` (`hold=.05 friction=3 move=45`): in a deep crouch cloth is caught between arm and chest, belly and thigh, and torn. So the shape itself is the one of `settle.py base`, and only the folds of the simulation are laid on it, none where the threads were stretched.

**The wardrobe** (`site/looks.js`): `worn(0..4)` tells which skin, shirt, trousers, shoes, helmet. 0 is the figure's own design.
- skin: `skinC(0)` multiplies the skin.
- shirt: `shirtAt(place at rest, across and along the cloth, on the sleeve?, size of a dot)` gives colour and pattern. Where its patterns sit: `meta.marks`, above.
- trousers: `pantsC(0)`, with pictures also camouflage and side stripe. shoes: by `marks.shoes`, laces `shoeC(5)`; without pictures `shoeC(0)` cloth, `shoeC(3)` stripe. helmet: `helmC(0..2)` shell, stripe, sun.

## What the game takes from where

- `own.js`, `dressed()`: what all builds share, once, from `rider.json` and `rider.bin`: `bind` (the strong one at rest, for the materials), `pid`, `bi`, `bw`, `tri`, `uv`, `same`. `main.js` and `fitting.js` read it alike.
- `own.js`, `Closet`: what a build has of its own: places at rest, folds, how open each point lies, joints, measures, from `<build>_folds.bin`, and for slim and heavy `<build>.json` and `<build>.bin`. One Closet for each graphics card (ride, wardrobe), the files are fetched once for both.
- The names of the bones stand in `site/skeleton.js` (`BONES`), the movements come from `site/moves.js`, which writes them out when a road is loaded. `told()` in `own.js` says how the list that goes to the mover on the card is laid out: shares of the shapes, bones, whether he has fallen, dust, the wind.
- **The inside of a folded hem** is told by its openness: a point of the shirt that is under 0.05 open in all five shapes stays dark, every other one is taken as at least 0.4 open. So `folds` must give 0 for the inside of a hem.
- **Phones** (`site/lite.js`, `?lite=1`) take `body_c`, `body_n` and `print` at half size from `site/lite/assets/own/`. **After every change of these three run `k2/lite.py`** (it averages the relief as directions and makes rougher what gets too small, as `upload()` does on the card). Without it a phone fetches the big ones and halves them itself.
- **What he costs**: fetched 6.0 MB (figure 3.6, folds 0.7, `body_n` 1.1, `body_c` 0.55, print 0.03), slim or heavy 1.1 more each. On a phone 4.7 MB (`body_n` 0.26, `body_c` 0.10). On the graphics card the two sheets take 45 MB, on a phone 11. The whole game asks for 585 MB on a simulated phone (`k2/phonemem.py`). A picture at 1920 x 1080 on an Apple M1 Pro: himself 1.7 ms, with three others near 5.3.
- With pictures also: `uv` (two numbers of 16 bits in one u32), `meta.pictures`, `meta.same`. A figure without `meta.pictures` is drawn as before, dot for dot.
- **Each rider wears his own build**: `view().build` in the ride, `figure(i)` in the wardrobe, and `?build=heavy,slim` before either, for the first and second rider. The builds of those who sit at this page are there from the start, strong comes behind them, any other one is fetched when somebody is first drawn in it: until then he wears the first one that is there, and nobody changes in the middle of a fall.
- `levels.js` reads only `levels.json`, the `levels.bin` files and `keys.json`, and draws its pictures with `MATERIAL`, `pictures.js` and `looks.js`.

## What went wrong in the figure before this one

- **Torn hem**: two things together. Trousers come out through the shirt as soon as he stands otherwise than in the five shapes, worst with the recorded movements of before, a little also with our own. And the hem itself runs in waves and has a notch in front. Cure for the next one: leave the trousers out under the shirt or hold them 2 to 3 cm inside, and a modelled hem with a row of points along it.
- **Pattern in the collar**: 230 ribs round the neck, drawn too fine for the picture (`rib` in `own.js`). They fade out now before a rib is two dots wide (`ribs()` in `shaders.js`).
- **Ledges at the knees, lumpy chest**: stored folds. They are true for one posture only and stay when he takes another. In the wardrobe he stands otherwise than in any of them. Keep folds that belong to a posture shallow, and put the character of the cloth into the normal picture.
- **Puffed sleeves**: probably because the shirt is cut round lowered arms and the cloth bunches up on the shoulder when they are lifted. Not looked into further.
- **Arms**: the muscles come from sliders of the free body (MakeHuman, see SOURCES.md) that were pushed far. There is no sculpted shape and no picture of skin or relief for them.
