# Where the new rider comes from

Fetched on 27 December 2026. Nothing else from outside is in him.

| What | From | Licence |
|---|---|---|
| Base mesh `base.obj`, bones `default.mhskel`, weights `default_weights.mhw` | MakeHuman, https://github.com/makehumancommunity/makehuman, commit `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`, `makehuman/data/` | CC0 1.0 |
| Shape targets, same place, `makehuman/data/targets/` (list below) | the same commit | CC0 1.0, said in the head of every file |

- The licence was read at the source: `LICENSE.md`, section C, and `LICENSE.ASSETS.md` put the graphical assets (mesh, targets, bones, weights) under CC0. Every target says "explicitly released as CC0 in september 2020", the file of weights says `"license": "CC0"`.
- The program code of MakeHuman (AGPL) is not used and not copied.
- The figure is a mix of general shapes. It is no scan and no likeness of a real person.

Targets used (`body.mjs`, `BUILDS`):

- `macrodetails/`: caucasian-, african-, asian-male-young; universal-male-young- averagemuscle-averageweight, maxmuscle-averageweight, averagemuscle-minweight, minmuscle-minweight, averagemuscle-maxweight, maxmuscle-maxweight; `proportions/` male-young-maxmuscle-averageweight-idealproportions
- `armslegs/` (l- and r-): upperarm-, lowerarm-, upperleg-, lowerleg-muscle-incr, upperarm-shoulder-muscle-incr, upperarm-fat-incr and -decr, lowerarm-fat-incr, upperleg-fat-incr and -decr, lowerleg-fat-incr
- `torso/`: torso-muscle-dorsi-incr, torso-muscle-pectoral-incr, torso-vshape-incr, torso-scale-depth-incr, torso-scale-horiz-incr
- `stomach/`: stomach-pregnant-incr, stomach-tone-decr
- `hip/`: hip-scale-depth-incr, hip-scale-horiz-incr; `buttocks/`: buttocks-volume-incr; `neck/`: neck-scale-horiz-incr, neck-scale-depth-incr

Made here, by the programs in this folder: T-shirt, trousers, belt, gloves (over the CC0 hands), pucks, helmet, shoes, laces, board, the print (`print.py`), all materials (`site/own.js`), the cloth (`cloth.mjs`), the soft shade (`light.mjs`).

**Still from today's rider, for the draft only:** the names and places of the joints (`meta.bones`, `meta.joints` in `site/assets/rider.json`) and the recorded movements (`boneQ`, `boneT`). They are read from today's file while the game runs and are not copied into the new files. The movements have to be replaced before the new rider stands on his own.
