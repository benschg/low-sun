# Low Sun

A downhill longboard game in the browser: WebGPU, plain JavaScript modules, no build step, no libraries. Its six courses are real roads in Graubünden (Switzerland), true to scale: from Tratza to Küblis, Schiers and Rüti, from the Fideriser Heuberge to Fideris, and from the Albula pass to La Punt and to Filisur. Work in progress.

The original Low Sun was [created by @brandongalang](https://x.com/brandongalang/status/2135105706399613052). This is a copy of it that has been developed further.

## Running it

The pictures and survey data are in [Git LFS](https://git-lfs.com), so install that before cloning. Node 22 or newer is needed for the setup.

```
node setup.mjs
python3 k2/serve.py
```

Then open http://localhost:8000 in Chrome.

Races over the network need the room server as well: `npx wrangler dev` in `room/`.

`HANDOFF.md` describes the code, the tools and what is left to do. `TRACKS.md` is the guide to building a further road.

## Sources

Everybody whose work is in the game stands on its page of thanks: `site/credits.html`, online at https://low-sun-rose.vercel.app/credits.html ("Credits" at the bottom of the start screen).

- The rider: our own figure, made from free parts (Microsoft Rocketbox, MIT; Blender Studio Human Base Meshes and MakeHuman, CC0). What comes from where: `rider/SOURCES.md`.
- Terrain, aerial pictures and maps: © swisstopo. Further survey data: the official land register and the federal register of buildings.
- Horns and breaking bones: see `site/assets/sounds.txt` for authors and licences (CC0, CC BY 3.0, CC BY-SA 3.0).

The code carries no licence.
