# Shoes: ready to be taken over

A plain high-top in yellow, black and white, after a photo the owner gave on 27 December 2026. The brighter yellow, the ankle panel drawn forward to the laces, the heel panel drawn forward along the sole to the black (7 mm high there, and the toe goes on at the same height, as one line) and the yellow toe are the owner's changes to it. No logo, no lettering, no swoosh: keep it so. **It is on no rider yet, by the owner's wish.** Whoever builds the riders (branch `rider`) takes it from here when the owner says so.

| File | What it is |
|---|---|
| `shoe.glb`, `shoe_light.glb` | the right shoe: 79,000 triangles with stitches, or 30,000 without |
| `pair.glb`, `pair_light.glb` | both, side by side |
| `view.html`, `view_light.html` | to look at it: open in a browser, works offline |
| `load.mjs` | gives both shoes in the rider's rest pose and axes |
| `make.py` | makes all of the above but `load.mjs`: `../.venv/bin/python make.py` and `make.py light` (7 s, numpy only) |

GLB: metres, Y up, toe towards +Z, underside at Y = 0, 307 mm long. No textures and no UVs: every colour is a material of its own, by name (`white leather`, `black leather`, `yellow suede`, `black lining`, `laces`, `midsole`, `outsole`, `holes`, and three `stitch …` in the full one).

## Putting it on

```js
import {shoes} from '../shoe/load.mjs';
const {left,right}=shoes('shoe_light.glb');   // lists of {name,color,rough,P,N,T}
```

- Same axes as `rider/dress.mjs`: looks along -y, left is +x, z up. `FIT` scales by 0.896, so length, place and underside are those of the flat shoe there. `node load.mjs` prints size and faults.
- In `dress.mjs` it would take the place of `shoe` and `lace`: `put('shoes',2,…,side('foot'))` and `put('laces',14,…,side('foot'))`. Both sides are given already, so without `both()`.
- The shaders colour shoes by place for the flat shoe. This one needs its colours by material: keep the material as a number for each point, or give each its own part. Then `shoeC` in `looks.js` can go on recolouring it.

## To be looked at when it goes on

- **It is taller**: up to z = 0.148 at the tongue, the flat one ends at about 0.10. The trousers were settled over the flat shoe (`cloth.mjs`), so cloth has to be worked out again.
- The insole is at z = 0.020. Whether foot and sock stay inside is not checked.
- Everything on the foot bone is stiff. For the push the toes should bend: weights towards `ball_l`, `ball_r` in front of the ball of the foot.
- `levels.mjs` thins out by itself; start from the light one. Panels lie 1 to 3 mm over the upper, as separate sheets: far off they may flicker, there the hidden upper should go.

## Seen and not seen

Seen: `view.html` and `view_light.html` in headless Chromium on the Mac, from six sides. `load.mjs`: size and place by numbers. Not seen: in the game, on a rider, in another 3D program.

## Changing it

Panels in `make.py` (`HEEL`, `ANK`, `STAY`, `MUD`, `GAP`) are outlines in the pixels of the photo, seen from the side. Colours: `MAT`. Shape: `FRONT`, `BACK`, `COLLAR` from the side, `OUT` from above.
