# The sheep

A white Alpine sheep for the road, made here from numbers: no model, scan or photograph went into it. Output: `site/assets/life/sheep.{bin,json}`, `sheep_c.webp` (colour; alpha = length of the wool strands), `sheep_c2.webp` (the black one of the flock, same layout, same alpha), `sheep_n.webp` (relief). The format is in `life/pack.py`.

    BL=<Blender 5.2>; PY=<python with numpy and Pillow>; W=<a folder for work files>
    for s in shape wool low; do $BL -b --factory-startup -Y -P $s.py -- $W; done    # low.py takes about 2 minutes
    $PY paint.py $W ../../site/assets/life && $PY move.py $W ../../site/assets/life

- `shape.py` the animal as distance fields: bones and joints, bare head, legs, fleece, tail; `ears.py` the ears; `woollen` how long the strands are
- `wool.py` soft round locks on the fleece, for the relief
- `low.py` the three steps (at most 3000, 1000, 300 triangles), their place in the picture, the bake
- `paint.py` colour, relief and strand length
- `move.py` 39 bones, how the mesh hangs on them, the four clips (stand, graze, walk, run), the checks

Worth knowing

- Every closed piece must look outward; `move.py` stops if one does not.
- The game grows the strands on the second step. It lies about 5 mm outside the first and takes its bone weights from it, otherwise the first shows through where the neck bends.
- Alpha: 255 bare, 128 the longest (26 mm). All wool has the same scale in the picture, because the strands are as thick as the picture says.
- The collar has a bone of its own, the bell hangs from it.
