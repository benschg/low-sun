# Low Sun

A downhill longboard game in the browser: WebGPU, plain JavaScript modules, no build step, no libraries. One of its courses is the real road from Tratza to Küblis in the Prättigau (Switzerland), true to scale. Work in progress.

The original Low Sun was [created by @brandongalang](https://x.com/brandongalang/status/2135105706399613052). This is a copy of it that has been developed further.

## Running it

The pictures and survey data are in [Git LFS](https://git-lfs.com), so install that before cloning. Node 22 or newer is needed for the setup.

```
node setup.mjs
python3 k2/serve.py
```

Then open http://localhost:8000 in Chrome.

Races over the network need the room server as well: `npx wrangler dev` in `room/`.

**Seven files are still missing from this repository**, among them the rider (`site/assets/rider_0.png` to `rider_2.png`). Without them no course starts. `node setup.mjs` lists them. Until they are here, a mannequin can stand in on the Küblis course:

```
python3 -m venv .venv && source .venv/bin/activate && pip install playwright pillow numpy
cd k2 && node clips.mjs && python3 stand.py port=8001
```

Then open http://localhost:8001/?run=kueblis&cloth=0

`HANDOFF.md` describes the code, the tools and what is left to do.

## Sources

- Terrain, aerial pictures and maps: © swisstopo. Further survey data: the official land register and the federal register of buildings.
- Horns and breaking bones: see `site/assets/sounds.txt` for authors and licences (CC0, CC BY 3.0, CC BY-SA 3.0).

The code carries no licence.
