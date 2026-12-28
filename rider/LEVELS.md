# The levels of our own rider

One figure in four levels, for the phone, for several players on one screen and for many riders online. All levels and all three builds (`slim`, `strong`, `heavy`) come from one net: points are only taken out, never moved, and for all builds and both postures at once. So every build has the same triangles, bones, weights and pictures, and only the places of the points differ.

| level | points | triangles | bones | picture | meant for | drawn by |
|---|---|---|---|---|---|---|
| L0 | 98,000 | 190,000 | 64 | worked out dot by dot | himself, others up to 2.5 m | `site/main.js` as before |
| L1 | 25,000 | 49,000 | 49 | 768 x 768 | himself on a phone, 3 or 4 on one screen, others up to 14 m | `site/levels.js` |
| L2 | 5,000 | 9,600 | 23 | 512 x 512 | others from 14 m, fine from about 5 m | `site/levels.js` |
| L3 | 800 | 1,430 | 14 | 128 x 128 | others from 55 m | `site/levels.js` |

Which bones a level uses stands in `site/assets/own/levels.json` (`levels[n].bones`). They are a part of the names in `site/skeleton.js`: whoever sends riders over the net needs to send only those. The other bones may be left at rest or out of date, nothing hangs on them.

## Files

Made by `node rider/levels.mjs` (20 s) from the dressed figures and their cloth (`rider/dress.mjs`, `rider/cloth.mjs`). For a figure made elsewhere: `OUT=<folder>/ node rider/levels.mjs files` (4 s), from the files of the full rider alone and the bones of `rider/rec.py` in `OUT`; it writes the levels only.

- `site/assets/own/levels.json`: where everything stands in the files.
- `site/assets/own/levels.bin`: what all builds share, and `strong`. L1, L2 and L3 together.
- `site/assets/own/slim_levels.bin`, `heavy_levels.bin`: only the places of the points of that build.
- `site/assets/own/<build>_folds.bin`: the five shapes of the clothes (tuck, stand, toe and heel slide, loose) for the full rider (`site/own.js`), made in the same run.
- No pictures are fetched. Each level's picture is drawn on the card from the materials of the full rider (`site/own.js`) the first time a set of looks is asked for. So the levels always wear what L0 wears, with all shirts, trousers, shoes, helmets and skins of the wardrobe (`site/looks.js`). Number 0 is our own design, with the print. The high-top (shoes from 7 on) is the exception: here he wears the low shoe in its colours. All of one level are drawn in one call with one net, so a second shoe would need nets, room in every picture and calls of its own, for what is a few dots large and mostly under the trousers. Of the trousers only the colour is taken, not camouflage or stripes, unless he has pictures. Pieces (long sleeve, shorts, chinos: `site/garments.js`) are another exception: here everybody is in T-shirt and jeans. What it would take: rider/FORM.md, "The plainer levels, later".
- A figure with pictures (`meta.pictures`, rider/FORM.md): the levels' files have two more lists: `pics`, where each point lies in them, and `cloth`, where a point of the shirt lies in the cloth (rider/FORM.md), for the patterns of the colour bake. The colour goes into the level's own picture as above; the relief is read straight from `body_n` on L1 and L2, for L3 it is too fine. No edge of the pictures is joined with another when points are taken out.

## Use

`?crowd=1` loads `site/levels.js`, for trying out; without it nothing of it is fetched and no shader changes. **No race uses it yet:** with up to three others there is next to nothing to gain, the levels are for the fourth other rider and more (numbers and rule in HANDOFF.md, section 20). `Riders.make({builds})` then loads only the builds that are worn. `main.js` makes the one object there is, `riders` (also `GAME.riders`), and draws it. Whoever has riders to show does this:

```js
const r=riders.add({build:'heavy',looks:packed(1,false),shade:1});   // once for each rider. looks: as looks.js packs them. shade: how bright the shirt is
// every picture, before frame():
r.m=v.r.m;                 // where he stands: 16 numbers, as v.r.m of a Ride
r.bones=Q;                 // for each of the 64 bones [w,x,y,z, x,y,z]: how it is turned and where it has gone, as Qb in main.js
r.s=v.r.s;                 // metres along the road, for the soft light there
r.speed=v.v;               // metres a second, for the wind in his clothes. where it comes from is told by how he moves from picture to picture. r.lee: 0 to 1, how deep he rides in a slipstream
r.fallen=v.fall?Math.min(1,secondsSinceHeLetGo/.3):0;   // 1: thrown off his board, his clothes hang loose
r.level=Riders.fit(distance,r.level);   // 0 to 3. one number for each rider and picture, from outside
riders.drop(r);            // when he leaves
```

Which folds he wears goes by his posture, so nothing has to be sent for it. Whoever knows better sets `r.upright` (0 in the tuck, 1 standing).

Twelve of them are twelve times `add` and twelve times these six lines. They are drawn with one call for each level that occurs, whatever their builds and looks. There is room for 32 (`MOST`) and for 16 different sets of looks at once (`LOOKS`).

**Looks**: a new set is drawn in the background, one level a picture, so three pictures for each set. Until it is there he wears the first set. Fifteen new sets at once take 45 pictures (0.75 s), and no picture took longer than usual: 23 ms as before, the longest 24. Before a race it is better to call `riders.finish([looks,looks,...])` once, which draws all of them: 60 ms for fifteen. A seventeenth set takes the place of one that nobody wears. If everybody's is in use, he gets the first.

**Goofy**: nothing to do as long as `m` comes from the ride, which is turned over there already (`root()` in `game.js`), and the looks from `packed(i,goofy)`. After he has let go he is no longer turned over: `r.look=riders.look(packed(i,false))`, or the print stands in mirror writing until he rides again.

**Falls**: set `fallen` and hand in the bones the game has while he falls, slides and lies (`Q`, the same as for the full one). `m` stays the frame of his ride. Within 0.3 s the shape for falls comes in above the waist and in part over the belly; the hem behind and beside him keeps to the shapes of his posture (`LOOSE` in `site/wear.js`), or it stands off his seat like a hoop. Light, shade and dark patch then go by where his body is, not by his board. Seen on the card in a real fall (`rider/falls.py`), all three builds, 5 m and 14 m: L1 and L2 look like L0. What does not look good is the same in all levels: on `heavy` the hem stands off his belly like an apron when he lies on his back.

**Level 0** is not drawn here: he is one of the up to four full riders of `main.js`. Give both the same rider: `r.level=0` here, and in the view that goes to `frame()` set `v.part=r.full` (the share of him drawn in full, 0 to 1). While he changes, a quarter of a second, the two are laid into each other by dots, so nothing jumps; at `part=0` the full rider costs nothing. `Riders.fit` holds a level for a tenth of the way, so nobody flickers between two.

What `main.js` calls, in this order: `riders.pack(soft,sun,dt)` once a picture, `riders.shade(encoder)` before the picture, `riders.draw(pass)` among the riders, `riders.patches(pass)` after the road. On a split screen `pack` and `shade` run once, `draw` and `patches` once for each player.

## What is plainer

- **Surface**: colour and roughness come from the picture. The light is that of L0 (sun, shade of trees, soft light of the place, helmet gloss), without weave, seams in relief, creases and glowing fuzz.
- **Cloth**: five stored shapes for each build: tuck, standing, toe slide, heel slide, and loose for falls, mixed by posture (`site/wear.js`), and the same wind as on the full rider, from the same lines (`site/wind.js`; T-shirt and jeans, all there is here).
- **Shade**: all of them stand in one map of 2048 dots along the sun, laid as tightly round them as it goes, and it falls on road, meadow, themselves and the full riders. With more than four L1 their shade is drawn from L2. Under each board lies a soft dark patch, so nobody floats.
- **Movement blur**: L1 knows where each bone was in the picture before, L2 and L3 only where the whole rider was.

## Measured

`rider/many.py` puts them on the road to Küblis and times it.

On an Apple M1 Pro at 1920 x 1080, on the road to Küblis at 2150 m in the evening light, from the camera of the game, 27 December 2026, after the merge with `main`. Milliseconds a picture, best of three times twenty pictures. Other jobs were running on the same Mac: good to about 0.3 ms. "Today's rider" is the original author's. **Since then the full rider has become dearer (pictures) and cheaper again:** 1.7 ms for himself, 5.3 with three others near, on 28 December, so compare within this table only.

| who is there | a picture | more than nobody |
|---|---|---|
| nobody | 15.4 | |
| today's rider | 20.3 | 4.9 |
| the new one, L0, without `crowd` | 19.2 | 3.8 |
| the new one, L0, with `crowd` | 19.7 | 4.3 |
| himself, L1 | 16.2 | 0.8 |
| himself, L2 | 15.4 | under 0.1 |
| 4 x L1, 3 to 6 m ahead | 16.9 | 1.4 |
| 12 x L1, 5 to 20 m | 17.2 | 1.8 |
| 12 x L2, 5 to 20 m | 16.1 | 0.7 |
| 16 x L2, 5 to 20 m | 16.2 | 0.8 |
| 12 x L3, 5 to 20 m | 15.5 | 0.1 |
| 32 x L3, 10 to 50 m | 15.5 | 0.1 |
| himself L0, 4 x L1 and 11 x L2: a race of sixteen | 21.7 | 6.3, of them 2.1 for the others |
| 4 x L0 at 2 m | 27.4 | 12.0 |
| 4 x L0 at 2 m and 12 others within 20 m (2 L1, 8 L2, 2 L3) | 27.5 to 28.1 | 12.6 |
| today's rider, four of them | 29.7 to 35.0 | 14 to 20 |

At 1280 x 720: nobody 10.1, himself 13.2, sixteen (as above) 14.9.

- **Twelve others cost less than 1 ms** beside four full ones (goal: 3 ms). What is dear is the full rider, about 4 ms each. For a race of sixteen: himself L0, everybody else L1 to L3.
- Sixteen at 1920 x 1080 do not fit into 16.7 ms on this Mac, but neither does one alone. The game then lowers its own sharpness (`play.js`).
- In these numbers: the processor's work for bones, dark patches and shade. Not in them: working out where the riders are.

**Fetched**, in MB, before the server packs it (packed about 60 %):

| level | what all builds share | places of the points, each build |
|---|---|---|
| L0 | 3.1 | 1.2 for strong, 0.6 for each other one, and 0.74 each for the folds |
| L1 | 1.01 | 1.08 |
| L2 | 0.22 | 0.25 |
| L3 | 0.04 | 0.05 |

`levels.bin` holds all three levels, 2.7 MB with `strong`, and 1.4 MB for each further build. A phone that never shows L1 would get by with about 1.2 MB for all three builds if the file were parted.

**On the card**: 96 MB with all builds and 16 looks: pictures 50 MB in L1, 22 MB in L2, 1.4 MB in L3, shade map 17 MB, nets 5.4 MB. The constructor takes the size of the shade map and how fine L1's pictures are (`new Riders(D,2048,.75)`): with `1024,.5` it is about 56 MB (reckoned). A full rider takes about 6 MB for himself and 12 MB once for all (worked out from the sizes of the buffers, not measured).

## Not done yet

- The far shade map of the world does not know them: a rider under a tree is shaded, but his own shade is only in the map of the riders.
- Punches and pushing have no shape of their own.
- Times, sizes and memory above were measured with three shapes. With five the files are larger (`levels.bin` 3.6 MB, 2.3 MB for each further build, folds 1.09 MB each); the times were not measured again.
- Getting up after a fall was not looked at in the levels.
- Not tried on a phone.
