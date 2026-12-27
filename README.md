# Low Sun

A downhill longboard game in the browser: WebGPU, plain JavaScript modules, no build step, no libraries. Its four courses are real roads in the Prättigau (Switzerland), true to scale: from Tratza to Küblis, Schiers and Rüti, and from the Fideriser Heuberge to Fideris. Work in progress.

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

- Terrain, aerial pictures and maps: © swisstopo. Further survey data: the official land register and the federal register of buildings.
- Horns and breaking bones: see `site/assets/sounds.txt` for authors and licences (CC0, CC BY 3.0, CC BY-SA 3.0).

The code carries no licence.
