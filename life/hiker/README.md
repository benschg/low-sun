# How the four hikers are made

Figures and motions come from Microsoft Rocketbox (`../SOURCES-hiker.md`); packs, straps, poles, hats, cap, headband, scarf and the shout are made here. Nothing downloaded lies in the repository.

    export WORK=/some/folder/outside/w      # a folder of its own: src/ and anim/ are put beside it
    sh fetch.sh                             # fetches and reads the figures and motions (check=1: only asks whether they are there)
    sh make.sh ../../site/assets/life a b c d

Needs the Python of the repository (`.venv`: numpy, Pillow) and Blender (`BLENDER=`, default `.tools/blender`).

| file | does |
|---|---|
| `get.py` | fbx to plain lists: metres, z up, looking along +y |
| `core.py`, `mesh.py` | turns, bones, rays on the body; grids of cloth that paint themselves; the atlas |
| `gear.py` | packs (1 round, 2 with a lid), straps, belt, bottle, hat, cap, headband, scarf, pole |
| `build.py` | one hiker in the posture of the source: changes to the pictures, gear, atlas. `TONE` darkens the source, whose skin and light cloth burn out in the sun of the game |
| `anim.py`, `clips.py` | hands, legs, poles, feet that hold the ground; the four clips. `CFG` says who walks how |
| `lod.py` | the three meshes: 6000 / 1500 / 400 triangles (near, from about 10 m, from about 40 m). `PLAN` gives each region (face, hands, strap, hat ...) its own number, the body gets the rest. Second step: mitten hands, three-sided poles. Third: hands as lumps, no poles |
| `sheet.py`, `reel.py`, `look.py` | pictures with Blender: the gear close up; frames of the finished files |
| `measure.py` | sliding feet, pole tips, arms in the pack |

| | figure | wears | stride | shouts |
|---|---|---|---|---|
| a | Sports_Female_02 | tank top, headband, round yellow pack | 1.36 m | waves with the right |
| b | Female_Adult_01, head of Business_Female_02 | shirt, scarf, sun hat, petrol pack with a lid, one pole | 1.18 m | waves with the left |
| c | Male_Adult_05 | vest, hat, red pack with a lid, two poles | 1.20 m | swings the right pole |
| d | Male_Adult_01 | striped polo, shorts, cap, round blue pack | 1.38 m | shakes his fist |

`aside`, 25 frames at 30 a second: the feet leave the ground at about frame 7 and land at about frame 16, so the 0.9 m to his right belong in between (.23 to .53 s).

Length of a pole: the last number in `build.py` and `L` in `clips.py` must be the same, otherwise the tip floats.

Lessons with the coarse meshes: a border between two regions is locked and cannot be folded, so few regions far away; the direction of the surface comes from the fine mesh through the place in the picture, otherwise skin at a neckline takes over that of the inside of the cloth and goes dark; the gaps in the pictures are filled with the nearest colour.
