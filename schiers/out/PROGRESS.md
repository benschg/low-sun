# schiers: running log
- [start] read the workspace: site/, base/, k2/, real/. Nothing found or built yet.
- next: look at the official map between the fork (2775314/1200737) and Schiers, fetch survey pictures and heights
- [19:05] FOUND on the official map (swisstopo Swiss Map 10/25 + swissTLM3D + land register): the road exists. Names: Tratzastrasse -> **Nuoiserstrasse** -> Plattiserstrasse -> Buchnerstrasse -> Lundnerstrasse -> Schiers. swissTLM3D: "3 m road", hard surface (belagsart 100).
- [19:05] BUT the fork is NOT at the needle curve at 1477 m (2775310/1200740, s~2031): what goes on straight there is Gaschneidastrasse, a dead end (Bord, Gaschneida 1514 m). The road to Buchen leaves ~200 m further down the Kueblis course, at Boertji: LV95 2775468/1200608, ~1454 m, s~2230, as a needle curve of its own (about 160 degrees to the right). I put the fork there; the shared stretch is therefore a bit longer (to s~2205).
- Rough line from OSRM: 1477 junction -> Schiers 10.2 km; valley floor (Saneus/Schaelleria, 669 m) reached after 8.76 km. So "schiers" becomes about 10.7-10.8 km against 9.4 km.
- next: fetch land register (0.5 m), aerial (1 m), heights z14+z16
- [19:12] fetched and stored in real/schiers/raw: land register 19 cells, aerial 9 boxes, heights 14 tiles z14 + 25 tiles z16 (0.8 m) along the road, vegetation height 3 boxes. ids in real/schiers/ids.py
- next: building register, place names; mosaics; exact road line
- [19:16] exact middle, width and height of the new road traced (real/schiers/road.py -> trace.npz): 8250 m from the fork at Börtji to the valley floor (junction Schälleria/Saneus, 668 m). Goes: Nuoiserstrasse, Plattiserstrasse, needle curve in Buchen, Buchnerstrasse, Lundnerstrasse. The course becomes about 10.4 km with about 980 m of fall.
- rule taken over: every local browser run and every world build goes through `flock /tmp/browser.lock`.
- next: course line (6 m pieces) with the needle curve at the fork; then "LINE READY" here

## LINE READY (19:19)
`site/run-schiers.js` + `site/run-schiers-course.js` load in Node and give a Path (10586 m). The course file takes origin, heading, PANZER and the first 367 pieces straight from `run-kueblis-course.js`, so both roads are the same by construction. Proof: `k2/same.mjs`.
- **Fork at Börtji. The two paths are identical (difference 0) as far as s = 2204**; line and height differ from s = 2204.25, half width from s = 2200.25. (The old needle curve at s 2031 belongs to both.)
- **Needle curve into the Schiers road**: s 2216 to 2240, to the RIGHT, radius 9.0 m, 177 degrees, grade 10 %. Half width there: 1.90 at 2200, 2.12 at 2220, 2.90 at 2240, 2.35 at 2260, then the lane (1.70 to 2.45) down to Buchen.
- Before it the Schiers path swings out to the left a little: 0.4 m from the Küblis middle at s 2210, 1.7 m at 2216, crosses it at 2224; 4.7 m apart at 2228, 13 m at 2234, 24 m at 2240.
- Küblis goes on straight ahead there (its s 2204 to 2260 bends less than 1/60).
- **Finish s = 10450** (start 75 as in Küblis), on the road into Schiers just after the last corner (T junction Schälleria, right, R 9, s 10390). Fall 974 m from start to finish.
- `RUN.FORK` = 2204 is exported by run-schiers.js (also as a named export FORK); NARROW = 6745 is where the lane ends (Buchen).
- run-schiers-ground.js is still a level placeholder until the world is built; the line will not change any more.
- WOUND DOWN: the work moves to the owner's Mac. Everything needed is in /home/claude/schiers/HANDOFF.md. The course line is finished; the world (terrain, houses, trees, assets-schiers), signs, lines-schiers.js and all pictures are NOT begun.
