# The levels of our own rider

One figure in four levels, for the phone, for several players on one screen and for many riders online. All levels and all three builds (`slim`, `strong`, `heavy`) come from one net: points are only taken out, never moved, and for all builds and both postures at once. So every build has the same triangles, bones, weights and pictures, and only the places of the points differ.

| level | points | triangles | bones | picture | meant for | drawn by |
|---|---|---|---|---|---|---|
| L0 | 97,000 | 192,000 | 64 | worked out dot by dot | himself, others up to 2.5 m | `site/main.js` as before |
| L1 | 25,000 | 49,000 | 49 | 1024 x 1024 | himself on a phone, 3 or 4 on one screen, others up to 14 m | `site/levels.js` |
| L2 | 5,000 | 9,600 | 23 | 512 x 512 | others from 14 m, fine from about 5 m | `site/levels.js` |
| L3 | 800 | 1,450 | 14 | 128 x 128 | others from 55 m | `site/levels.js` |

Which bones a level uses stands in `site/assets/own/levels.json` (`levels[n].bones`). They are the names of today's skeleton, a part of them: whoever sends riders over the net needs to send only those. The other bones may be left at rest or out of date, nothing hangs on them.

## Files

Made by `node rider/levels.mjs` (10 s) from the dressed figures and their cloth (`rider/dress.mjs`, `rider/cloth.mjs`).

- `site/assets/own/levels.json`: where everything stands in the files.
- `site/assets/own/levels.bin`: what all builds share, and `strong`. L1, L2 and L3 together.
- `site/assets/own/slim_levels.bin`, `heavy_levels.bin`: only the places of the points of that build.
- No pictures are fetched. Each level's picture is drawn on the card from the materials of the full rider (`site/own.js`) the first time a set of looks is asked for. So the levels always wear what L0 wears.

## Use

`?rider=own&crowd=1` loads `site/levels.js`; without `crowd` nothing of it is fetched and no shader changes. `main.js` makes the one object there is, `riders` (also `GAME.riders`), and draws it. Whoever has riders to show does this:

```js
const r=riders.add({build:'heavy',looks:packed(1,false),shade:1});   // once for each rider. looks: as looks.js packs them. shade: how bright the shirt is
// every picture, before frame():
r.m=v.r.m;                 // where he stands: 16 numbers, as v.r.m of a Ride
r.bones=Q;                 // for each of the 64 bones [w,x,y,z, x,y,z]: how it is turned and where it has gone, as Qb in main.js
r.s=v.r.s;                 // metres along the road, for the soft light there
r.speed=v.v;               // metres a second, for the flutter of the shirt
r.upright=1-tuck;          // 0 in the tuck, 1 standing: blends the two stored fold shapes
r.level=Riders.fit(distance,r.level);   // 0 to 3. one number for each rider and picture, from outside
riders.drop(r);            // when he leaves
```

Twelve of them are twelve times `add` and twelve times these six lines. They are drawn with one call for each level that occurs, whatever their builds and looks. There is room for 32 (`MOST`) and for 8 different looks at once (`LOOKS`).

**Level 0** is not drawn here: he is one of the up to four full riders of `main.js`. Give both the same rider: `r.level=0` here, and in the view that goes to `frame()` set `v.part=r.full` (the share of him drawn in full, 0 to 1). While he changes, a quarter of a second, the two are laid into each other by dots, so nothing jumps; at `part=0` the full rider costs nothing. `Riders.fit` holds a level for a tenth of the way, so nobody flickers between two.

What `main.js` calls, in this order: `riders.pack(soft,sun,dt)` once a picture, `riders.shade(encoder)` before the picture, `riders.draw(pass)` among the riders, `riders.patches(pass)` after the road. On a split screen `pack` and `shade` run once, `draw` and `patches` once for each player.

## What is plainer

- **Surface**: colour and roughness come from the picture. The light is that of L0 (sun, shade of trees, soft light of the place, helmet gloss), without weave, seams in relief, creases and glowing fuzz.
- **Cloth**: two stored fold shapes for each build, tuck and standing, taken from the cloth trial, and a small flutter that grows with speed and towards the hems. Nothing is worked out while riding.
- **Shade**: all of them stand in one map of 2048 dots along the sun, laid as tightly round them as it goes, and it falls on road, meadow, themselves and the full riders. With more than four L1 their shade is drawn from L2. Under each board lies a soft dark patch, so nobody floats.
- **Movement blur**: L1 knows where each bone was in the picture before, L2 and L3 only where the whole rider was.

## Measured

`rider/many.py` puts them on the road to Küblis and times it.

@@MEASURED@@

## Not done yet

- Falls: the levels take any bones, but the stored folds only suit tuck and standing.
- The far shade map of the world does not know them: a rider under a tree is shaded, but his own shade reaches only 9 m.
- The four looks of the wardrobe: they come by themselves once the materials in `site/own.js` read them.
- Not tried on a phone.
