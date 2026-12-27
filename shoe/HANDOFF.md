# Shoes and sandals: ready to be taken over

A plain high-top in yellow, black and white, after a photo the owner gave on 27 December 2026. The brighter yellow, the ankle panel drawn forward to the laces, the heel panel drawn forward along the sole to the black (7 mm high there, and the toe goes on at the same height, as one line) and the yellow toe are the owner's changes to it. No logo, no lettering, no swoosh: keep it so. **It is on no rider yet, by the owner's wish.** Whoever builds the riders (branch `rider`) takes it from here when the owner says so.

Since then two more, also without any brand: a low **skate shoe** (petrol suede and canvas, rust heel tab, cream laces) and a **sport sandal** (three black straps with rust tabs, sand footbed). The owner has approved their colours.

| | full | light | both, side by side | to look at |
|---|---|---|---|---|
| High-top | `shoe.glb`, 88,000 triangles | `shoe_light.glb`, 33,000 | `pair.glb`, `pair_light.glb` | `view.html` |
| Skate shoe | `skate.glb`, 66,000 | `skate_light.glb`, 38,000 | `skate_pair.glb`, `skate_pair_light.glb` | `skate_view.html` |
| Sandal | `sandal.glb`, 37,000 | `sandal_light.glb`, 14,000 | `sandal_pair.glb`, `sandal_pair_light.glb` | `sandal_view.html` |

The full ones have stitches, the light ones not. The pages open in a browser and work offline; each has a `_light` one too.

- `load.mjs` gives both shoes of a kind in the rider's rest pose and axes.
- `make.py` (high-top), `skate.py`, `sandal.py` make the files: `../.venv/bin/python skate.py`, and again with `light` (a few seconds, numpy only). `kit.py`: what they share. `foot.py`: outline of the rider's foot.

GLB: metres, Y up, toe towards +Z, underside at Y = 0, about 310 mm long. No textures and no UVs: every colour is a material of its own, by name (`MAT` at the top of each script).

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
- **The high-top** was widened round the measured foot on 27 December 2026, as the owner wished. By the numbers the foot stays inside its outer side in all three builds. It does come into the thickness of the wall and the lining, so leave out foot and sock below the collar.
- **The skate shoe** was made round the measured foot. The foot stays inside but for 1 mm at the big toe. At the collar the leg comes up to 8 mm (heavy) nearer than the outer side goes: leave out the sock below the collar here too.
- **The sandal** needs the bare foot, which is not drawn today: `dress.mjs` leaves it out below the sock. No sock with it. The straps lie on the measured foot. A shoe on the foot bone alone is right for it, but the toes must not bend through the front strap.
- Everything on the foot bone is stiff. For the push the toes should bend: weights towards `ball_l`, `ball_r` in front of the ball of the foot.
- `levels.mjs` thins out by itself; start from the light one. Panels lie 1 to 3 mm over the upper, as separate sheets: far off they may flicker, there the hidden upper should go.

## Seen and not seen

Seen: the pages of all three, full and light, in headless Chromium on the Mac, from six sides. `load.mjs`: size and place by numbers. The fit: by numbers, against the points of `body_strong`, `body_slim` and `body_heavy` as they were on 27 December 2026. Not seen: in the game, on a rider, in another 3D program.

## Changing it

Skate shoe and sandal: the same way, but in metres (x from the heel, z up). High-top: panels in `make.py` (`HEEL`, `ANK`, `STAY`, `MUD`, `GAP`) are outlines in the pixels of the photo, seen from the side. Colours: `MAT`. Shape: `FRONT`, `BACK`, `COLLAR` from the side, `foot.py` from above.
