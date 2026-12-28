# People and animals beside the road

Each is a creature file (`life/pack.py` says how it is laid out) in `site/assets/life/`: a mesh with bones, clips of movement, a colour picture and a relief picture.

| | who | clips | triangles near / from 10 m / from 40 m | pictures |
|---|---|---|---|---|
| `hiker_a` to `hiker_d` | two women, two men with day packs, hats or caps, some with poles | `walk` loop, 24 to 32 frames; `stand` loop, 4 s, weight shifting, looks about; `aside` once, about .8 s: startled, a quick hop to **his own right**, ends in the first frame of `shout` (in place: the game moves him 0.9 m to the right meanwhile); `shout` loop, 2 to 3 s: faces ahead, one arm up, waves and shakes it, body and head go with it | 6000 / 1500 / 400 | 1024 colour, 1024 relief |
| `cow` | Swiss Brown with a broad leather collar and a big bell | `stand` loop, 6 s: chews, ears flick, tail swings, looks aside; `graze` loop, 5 s, head down; `walk` loop, four-beat; `trot` loop, short and heavy, a startled cow getting out of the way; `look` loop, 3 s: head up, ears forward, stares ahead | 6000 / 1500 / 400 | five coats of 1024, `cow_c` to `cow_c5`, 1024 relief |
| `sheep` | white Alpine sheep, long fleece, bare face and legs, a small bell | `stand` loop, 5 s; `graze` loop, 5 s; `walk` loop; `run` loop: a bounding gallop | 3000 / 1000 / 300 | white and black coat of 1024, length of the wool in their alpha, 1024 relief |

They are seen from 60 m down to 1.5 m, mostly for two or three seconds, in low sun, and often in motion. The owner is strict: anything that looks like a toy, a mannequin or "junky" is sent back. He lives among these animals and mountains.

After a picture has changed: `python3 k2/lite.py` for the half-size ones that phones get. Where everything comes from: `SOURCES-*.md`, and `site/assets/life/LICENSE*.txt` for the game online.
