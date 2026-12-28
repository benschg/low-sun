# Where the rider comes from

Fetched on 27 December 2026. Nothing else from outside is in him.

| What | From | Licence |
|---|---|---|
| T-shirt and jeans: net, weights, relief, the grain of the cloth | Microsoft Rocketbox, `Male_Adult_09`, https://github.com/microsoft/Microsoft-Rocketbox, commit `0943055db6ec570bcef9f2c8b41c9e5467c808f9` | MIT, "Copyright (c) 2020 Microsoft". The whole text: `figure/LICENSE-rocketbox.txt` and `site/assets/own/LICENSE-rocketbox.txt`. It has to stay beside the files made from it |
| Long sleeve (`tops/long`): both sleeves, net and relief. The trunk is that of the T-shirt | Microsoft Rocketbox, `Male_Adult_06`, same commit | MIT, as above |
| Tank top (`tops/tank`): the trunk of the T-shirt, cut anew. The line of its armholes was drawn after `Sports_Male_04` of the same library; nothing of that figure's files is in it | Microsoft Rocketbox, `Male_Adult_09`, same commit | MIT, as above |
| Button shirt (`tops/button`): relief, the grain of the cloth, buttons, pocket and seams, on the net of the T-shirt | Microsoft Rocketbox, `Male_Adult_11`, same commit | MIT, as above |
| Long button-up (`tops/buttonlong`): trunk as the button shirt, sleeves of the long sleeve (net) | Microsoft Rocketbox, `Male_Adult_11`, `Male_Adult_09`, `Male_Adult_06`, same commit | MIT, as above |
| Hoodie (`tops/hoodie`): the grain of the cloth. Net of T-shirt and long sleeve; hood, pocket, ribs and seams are made here | Microsoft Rocketbox, `Male_Adult_17`, `Male_Adult_09`, `Male_Adult_06`, same commit | MIT, as above |
| Shorts (`legs/shorts`): net, relief, the grain of the cloth | Microsoft Rocketbox, `Male_Adult_01`, same commit | MIT, as above |
| Plain trousers (`legs/chino`): relief, the grain of the cloth, on the net of the jeans. Belt, buckle, belt loops, buttons, rivets and the leather patch with lettering are not in it | Microsoft Rocketbox, `Male_Adult_14`, same commit | MIT, as above |
| Arms, neck, legs, shoulders, and the body under the clothes | Human Base Meshes v1.4.1, Blender Studio, "Body Male - Realistic" by Dan Ulrich, https://www.blender.org/download/demo-files/ | CC0, said in the file itself (asset data of the body: licence CC0, "Realistic scan data model with multiresolution details") and on the download page |
| How a lean and a fat man differ from a trained one, and the hands in the gloves | MakeHuman, see below | CC0 1.0 |
| Shoes | the owner's own, `shoe/` | ours |

- Rocketbox has been under MIT since November 2020 (its `README.md`, "November 2020 License Update"; before that for research only).
- **Taken out of the shirt**: the printed face and all words. The colour picture of the shirt is worked out anew from its relief (`figure/atlas.py`), only the grain comes from the photograph, and from an unprinted place where something was printed. The relief never had the print in it.
- **Not taken over** from the long sleeve: its wristwatch and wristband, the button neck, the pushed-up sleeve. There were no words or marks on either piece; the shorts keep two plain buttons on the back pockets. Light and shade that were painted into the photographs are taken out or down to a third (`figure/paint.py`).
- The button shirt had no words or marks. Its own collar is not used, the one it has is made here (`collar()` in `figure/piece.py`). The creases of the photograph are taken out of its back. The buttons of the photograph are painted out as well; those on both shirts, the button band, the cuffs and their slits are made here.
- The socks are made here (`figure/piece.py`), over the CC0 body.
- Heads, faces, hair, hands, tattoo and shoes of the sources are not used and not in this repository.
- The body is a scan of a real man, given free by its maker. His face is not in the game.

## MakeHuman

| What | From | Licence |
|---|---|---|
| Base mesh `base.obj`, bones `default.mhskel`, weights `default_weights.mhw` | MakeHuman, https://github.com/makehumancommunity/makehuman, commit `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`, `makehuman/data/` | CC0 1.0 |
| Shape targets, same place, `makehuman/data/targets/` (list below) | the same commit | CC0 1.0, said in the head of every file |

- The licence was read at the source: `LICENSE.md`, section C, and `LICENSE.ASSETS.md` put the graphical assets (mesh, targets, bones, weights) under CC0. Every target says "explicitly released as CC0 in september 2020", the file of weights says `"license": "CC0"`.
- The program code of MakeHuman (AGPL) is not used and not copied.
- Of its figures only the differences between builds are used on the body now (`figure/builds.py`), and its hands inside the gloves (`figure/kit.npz`).

Targets used (`body.mjs`, `BUILDS`):

- `macrodetails/`: caucasian-, african-, asian-male-young; universal-male-young- averagemuscle-averageweight, maxmuscle-averageweight, averagemuscle-minweight, maxmuscle-minweight, averagemuscle-maxweight, maxmuscle-maxweight; `proportions/` male-young-maxmuscle-averageweight-idealproportions
- `armslegs/` (l- and r-): upperarm-, lowerarm-, upperleg-, lowerleg-muscle-incr, upperarm-shoulder-muscle-incr, upperarm-fat-incr and -decr, lowerarm-fat-incr, upperleg-fat-incr and -decr, lowerleg-fat-incr
- `torso/`: torso-muscle-dorsi-incr, torso-muscle-pectoral-incr, torso-vshape-incr, torso-scale-depth-incr, torso-scale-horiz-incr
- `stomach/`: stomach-pregnant-incr, stomach-tone-decr
- `hip/`: hip-scale-depth-incr, hip-scale-horiz-incr; `buttocks/`: buttocks-volume-incr; `buttocks-volume-decr`; `neck/`: neck-scale-horiz-incr, neck-scale-depth-incr, neck-double-incr; `head/`: head-fat-incr
- `measure/`: measure-waist-circ-incr and -decr, measure-hips-circ-incr and -decr, measure-neck-circ-decr

Made here, by the programs in this folder: gloves (over the CC0 hands), pucks, helmet, socks, board, the print (`print.py`), all materials (`site/own.js`), the cloth (`cloth.mjs`), the soft shade (`light.mjs`). Knee pads and elbow pads, shape and pictures alike, by `figure/pads.py`: drawn after no particular product, without names or marks.

**From the original author's rider** nothing is in the game any more: no file, picture or movement (28 December 2026). The names of the bones are those of the Unreal mannequin, the places of the joints are the ones the game was built round (`site/skeleton.js`, `meta.joints` in `site/assets/own/rider.json`). The movements are reckoned from poses in numbers (`site/moves.js`, `rider/MOVES.md`).
