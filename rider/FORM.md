# What a figure must bring to fit into the game

For whoever puts another figure in the place of our own rider (`?rider=own&moves=own`). The files are in `site/assets/own/`. Written by `pack.mjs` and `levels.mjs`, read by `site/own.js` (full figure), `site/fitting.js` (wardrobe) and `site/levels.js` (plainer levels). Whoever writes these files in this form has to change nothing in the game, except the materials (below).

## Rest pose and bones

- Metres, z up, he looks along **-y**, his left is **+x** (as Blender's front view). Height 0 is the top of the deck, the wheels end at -0.118. Top of the helmet 1.77.
- He stands upright, feet at x ±0.198 with the soles on the deck, knees nearly straight. Arms down and outward: upper arm along (.66, 0, -.75), forearm bent forward along (.50, -.72, -.48).
- **64 bones, names and order as in `meta.bones` of `site/assets/rider.json`** (Unreal mannequin names: pelvis, spine_01-03, clavicle, upperarm, lowerarm, hand, fingers, neck_01, head, thigh, calf, foot, ball, twist bones, then deck and four wheels). Weights refer to the number in this list.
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

`ncl` = points of shirt and pants together. Only these carry folds. Together 96,000 points and 182,000 triangles, which costs about 4 ms a picture on an M1 Pro. Fewer are welcome, more are not.

One net for all builds: same points, same order, same triangles, same weights. A build is only other places.

## Files

- `rider.bin` with `rider.json` (`off`, `len`, `type` of each list, `meta`): `P` places at rest (3 x f32), `T` triangles (u32, outside anticlockwise), `bi`, `bw` (4 x u8), `pid` (u8). This is the strong one. `meta`: `parts`, `ncl`, `joints`, `measures`.
- `slim.bin`, `heavy.bin`: way of each point from the strong one, 3 x Int16 in steps of `step` (in the .json, with `joints` and `measures`).
- `measures`: half width and depth of belly, waist, chest, radius of thigh, calf, upper arm. `site/moves.js` keeps hands and thighs out of the body by them. The rods of a fall (`site/body.js`) are not changed by them.
- `<build>_folds.bin`: for each point of the cloth and each of five shapes 4 x Int16: way from its place at rest in 1/20,000 m, before the bones move it, then how open it is to the light (0 to 32767). After that one byte for every point of the figure: how open.
- `keys.json`: the posture each shape was made in (`posture()` in `site/wear.js`). Shapes: tuck, stand, toe, heel, loose (falls). The game mixes them by posture. The full rider has room for one more (`KP` 16 in `own.js`).
- `print.png`: 1024 x 1024 with alpha, on the back, 30.5 cm wide, middle at x -0.022, top at z 1.393.
- `levels.bin`, `levels.json`, `<build>_levels.bin`: made by `levels.mjs` from the files above, nothing to do by hand. Each level: at most 65,535 points, own picture coordinates, places and normals for every shape and build.

**Folds from Blender**: play the bones of `rec.py` (`own_<moment>_<build>.json`, 60 pictures a second) on the body, let the cloth settle, take the mean of the last pictures. The clothes then go back into the rest pose through the skinning turned round (`back()` in `levels.mjs`) and are stored as the way from the rest. The net of the cloth must be the one in `rider.bin`.

## Materials

Parts without `pic`: each one's colour, roughness, seams and relief are worked out in `MATERIAL` (`own.js`) from the place of the point **at rest on the strong build**, by `pid`. So another shape means: seams, collar, hem, visor, stripes sit in the wrong place until the numbers there are changed.

### Pictures (since the figure of `figure/`)

- `rider.bin` has two more lists. `uv`: 2 x Uint16 a point, 0 to 65535 = 0 to 1, (0,0) is the **top left** of the picture. `same`: one u32 a point, the first point that stands in the same place. Points are doubled where the picture has a seam. **Whoever works out normals has to add up the triangles of all points with the same `same`**, or a hard edge shows along every seam of the shirt.
- One picture for the whole clothed body, 2048 x 2048, in two files named in `meta.pictures` (`colour`, `relief`, `size`):
  - `body_c.webp`: RGB is sRGB. Shirt, trousers and skin are grey round 128, the plain colour: multiply the wardrobe's colour in **after** both are made linear, times (picture / 128 made linear). Shoes have their real colours, one tile of 48 x 48 dots for each. Alpha: how far the wardrobe dyes this spot, 255 fully, 0 not at all (rivets, seams, soles, laces). For shoes 255 means: may be dyed. Nobody has to: with the owner's own colours the tile is taken as it is.
  - `body_n.webp`: R and G the normal in tangent space, green up (OpenGL), 128 flat. blue is z = sqrt(1-x²-y²), B holds the roughness, alpha the small hollows, 255 open.
- `meta.parts`: parts with `"pic": true` take these pictures (shirt, pants, shoes, skin, arms, laces). The others stay as before, by place.
- The helmet has a new net (`figure/helmet.mjs`): its points lie exactly on the lines of `visor()` and `slots()` in `own.js`, so the frame is not ragged. `visor()` has lost its kink in the middle: `.18*u` became `.18*sqrt(u*u+.0004)`. Change both together or neither.
- Shirt and trousers keep the places they have in the source, dot for dot, so another garment of that library fits into the same frame.

**The steps, in this order** (each script says in its first lines what it reads and writes; `WORK` is a folder for what lies between): `get.py`, `cut.py` and `pose.py` for each garment and the body, `rider/body.mjs` (ref, slim, heavy) and `builds.py`, `wear.py` (strong first), `skin.py`, `helmet.mjs`, `atlas.py`, `make.py`, `stand.mjs`, `settle.py` for each build, `folds.mjs`. `look.py` takes pictures of the result. `settle.py` only keeps the shirt in front of trousers and body in each posture, it makes no folds.

**The wardrobe** (`site/looks.js`): `worn(0..4)` tells which skin, shirt, trousers, shoes, helmet. 0 is the figure's own design.
- skin: `skinC(0)` multiplies the skin.
- shirt: `shirtAt(place at rest, across and along the cloth, on the sleeve?, size of a dot)` gives colour and pattern. Its patterns have fixed places: collar about z 1.47, cross at z 1.25, bands at z 1.15 and x ±0.088, sleeve band 11.5 cm below the shoulder.
- trousers: only `pantsC(0)`. shoes: `shoeC(0)` cloth, `shoeC(3)` stripe. helmet: `helmC(0..2)` shell, stripe, sun.

## What the game takes from where

- `own.js`, `dressed()` puts all this into the lists of today's `rider.json`, which `main.js` and `fitting.js` read alike: `rest`, `bind` (the strong one, for the materials), `pid`, `bi`, `bw`, `tri`, `basisP` (folds), `meanL` (open to the light, way out of the body). The rest is filled with zeros.
- Still from today's file: names and joints, `NF`, `NB`, `KW`, `clip`, `clips`, `gstep`, `ground`, and the clips themselves without `?moves=own`. So `rider.json` and `rider_0-2.png` are still fetched.
- One build for everybody on the page (`?build=`), not yet one for each rider.
- `levels.js` reads only `levels.json`, the `levels.bin` files and `keys.json`, and draws its pictures with `MATERIAL` and `looks.js`.

## What went wrong in the figure before this one

- **Torn hem**: two things together. Trousers come out through the shirt as soon as he stands otherwise than in the five shapes, worst with the stored clips (the wardrobe uses those unless the address has `moves=own`), a little also with our own movements. And the hem itself runs in waves and has a notch in front. Cure for the next one: leave the trousers out under the shirt or hold them 2 to 3 cm inside, and a modelled hem with a row of points along it.
- **Pattern in the collar**: 230 ribs round the neck, drawn too fine for the picture (`rib` in `own.js`). They must fade out before a rib is two dots wide. The old rider has it too.
- **Ledges at the knees, lumpy chest**: stored folds. They are true for one posture only and stay when he takes another. In the wardrobe he stands otherwise than in any of them. Keep folds that belong to a posture shallow, and put the character of the cloth into the normal picture.
- **Puffed sleeves**: probably because the shirt is cut round lowered arms and the cloth bunches up on the shoulder when they are lifted. Not looked into further.
- **Arms**: the muscles come from sliders of the free body (MakeHuman, see SOURCES.md) that were pushed far. There is no sculpted shape and no picture of skin or relief for them.
