# The cow

A Swiss Brown, 1.40 m at the withers, with collar and bell, made from a found cow with a skeleton (`../SOURCES-cow.md`). The found file is not in the repository: get the glb from its page.

| file | what it does |
|---|---|
| `found.py` | reads the glb into arrays |
| `bones.py` | the 38 bones: where they lie in the mesh as found, and in the straight stand |
| `base.py`, `heat.py` | size, weights (by heat in Blender; head, jaw and ears from the found skeleton), sets her straight |
| `parts.py`, `sheets.py`, `pack_uv.py` | tail tuft, collar, buckle, bell; cuts the head off her one big sheet so that it gets more of the picture; lays out all sheets |
| `steps.py` | the three steps of detail: 6000, 1500, 400 triangles |
| `paint.py` | the five coats, and the one relief they share: the shape of all 29345 triangles seen from the 6000, with hair and folds |
| `anim.py`, `finish.py` | the movements; writes `cow.bin` and `cow.json`, measures sliding feet |
| `show.py` | pictures of the finished file |

In order, W being a work folder outside the repository, python one with numpy, scipy, numba, Pillow, `blender` with `-b --factory-startup -Y -P`:

    python -I found.py cow.glb W/found.npz W/found.png
    python base.py W/found.npz W/bones.npz W/skin0.npz;  blender heat.py -- W/skin0.npz W/bones.npz W/heat.npz
    python base.py W/found.npz W/heat.npz W/base.npz straight
    python sheets.py W/base.npz W/sheets.npz;            blender pack_uv.py -- W/sheets.npz W/all.npz
    python steps.py W/all.npz W/steps.npz                (after every change of base, parts or sheets)
    for k in c c2 c3 c4 c5; do python paint.py W/all.npz W/steps.npz W/found.png W/out $k; done
    python finish.py W/all.npz W/steps.npz W/out
    blender show.py -- W/out/cow.json W/out W/x.png 2 800 560 stand:0:q34 walk:9:side graze:0:side:1

About six minutes in all. The files `cow.bin`, `cow.json`, `cow_c.webp` to `cow_c5.webp` and `cow_n.webp` of W/out go to `site/assets/life/`.
Coats, listed as `coats` in `cow.json`: `c` Swiss Brown, `c2` dark Swiss Brown, `c3` Raetian Grey, `c4` Simmental, `c5` black and white Holstein (patches after the found picture). `COAT=c4` before `blender show.py` shows one of them.
Where to turn: the table `COAT` in `paint.py`; how she stands, `N1`, `FN`, `HN_` in `bones.py`; gait, the calls of `gait` at the end of `anim.py`.
Short hair drawn by the game (`fur`) was tried and left out: it showed as dots on brow and ears.
