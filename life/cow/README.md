# The cow, built by code

A Swiss Brown, 1.40 m at the withers, with collar and bell. Nothing is drawn by hand and nothing is taken from elsewhere (`../SOURCES-cow.md`).

| file | what it does |
|---|---|
| `field.py` | the tool: a body as a distance field, parts melted together, turned into a mesh |
| `shape.py` | her anatomy: trunk, neck, legs, head, and the strokes of muscles, bones, folds |
| `parts.py` | ears, horns, eyes, hair tufts, collar, buckle, bell |
| `bones.py` | the 37 bones |
| `hi.py` | the fine mesh (1 million triangles) and the parts |
| `low.py` | Blender: reduces to about 10700 triangles of skin, cuts it into sheets, lays them out, weights by heat |
| `paint.py` | colour and relief pictures, worked out from the place on the body; relief straight from the distance field |
| `anim.py` | the movements: body, feet on fixed paths, legs solved to the feet, bell as a pendulum |
| `finish.py` | plain mesh, weights of the parts, writes `cow.bin` and `cow.json`, measures sliding feet |
| `show.py`, `look.py`, `clay.py`, `lookparts.py` | pictures to judge her: the finished file, the bare shape |

In order, W being a work folder outside the repository, python one with numpy, scipy, scikit-image, numba, Pillow:

    python hi.py .004 W/hi.npz; python bones.py W/bones.npz
    blender -b --factory-startup -Y -P low.py -- W/hi.npz W/bones.npz W/low.npz
    python paint.py W/low.npz W/out; python finish.py W/low.npz W/out
    blender -b --factory-startup -Y -P show.py -- W/out/cow.json W/out W/x.png 2 800 560 stand:0:q34 walk:9:side

About four minutes in all. The four files `cow.*`, `cow_c.webp`, `cow_n.webp` of W/out go to `site/assets/life/`.
Where to turn: fatter or thinner, the outlines of the trunk in `shape.py`; coat, `base, dark, light, cream` in `paint.py`; gait, the calls of `gait` at the end of `anim.py`.
