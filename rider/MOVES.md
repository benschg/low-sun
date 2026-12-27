# The rider's movements

What the game asks of them, and how our own are made (`site/moves.js`, switched on with `?moves=own`). Without it the author's recorded ones play as before, to the last digit.

No number in `site/moves.js` was taken from the recorded frames or fitted to them. They were read for the form of the data, and laid beside ours by eye at the end (`k2/movepic.py cmp=1`).

## 1. The form

- **Bone:** 64 of them, `[w,x,y,z,t0,t1,t2]`, a turn and a shift from the resting pose (he faces -y, his left is +x) into the rider's frame: x right, y ahead, z up, metres, 0,0 on the road under the middle of the board.
- **Clips:** `boneQ` [939,64,4] and `boneT` [939,64,3]: three clips of 313 pictures, 60 a second, one after the other.

| clip | what | t in it |
|---|---|---|
| 0 `toe` | tuck, then a slide to the right on the toes, right hand down | below |
| 1 `heel` | tuck, then a slide to the left on the heels, left hand down | below |
| 2 `up` | tuck, up, standing, arms wide | below |

- **Regular only.** Goofy is the mirror image of the finished pose, with clips 0 and 1 changed over.
- `Moves` (`game.js`) says which clip, which second and how much of each, `Skeleton.mix` mixes, `Figure.pose()` (`motion.js`) adds everything that lives.

## 2. Which stretches play, and how fast

Seconds in the clip. Clips 0 and 1:

| t | what has to be there |
|---|---|
| .06 to 1.04 | the tuck, to and fro at .92 of the speed. It turns round at the ends at once, so he must be nearly still there. Clip 1 is never idle |
| 1.15 | still the tuck. Every slide starts here |
| 1.15 to 2.34 | the way in, played 1.4 to 1.85 times as fast. The game turns the board by up to 1.4 rad between 1.35 and 2.25 |
| 2.34 to 3.26 | the hold, wanders in it as long as the slide lasts. Hand on the road, deepest |
| 3.38 to 4.66 | the way out, 1.45 times as fast. The board is back at 4.1 |
| 4.75 to 5.18 | the tuck again |

- **Half way back:** who lets go early jumps from the way in to the way out, and the other way round: 1.15 ↔ 4.75, 1.62 ↔ 4.12, 1.98 ↔ 3.72, 2.34 ↔ 3.38. **The two poses of each pair have to be nearly the same.** Ours are: the way out is the way in run backwards (`BACK`).
- **Slide into slide:** at any moment to 1.15 of the other clip, over .30 s. Every other change takes .13 s.

Clip 2:

| t | what has to be there |
|---|---|
| .20 | the tuck |
| .20 to 1.10 | the way up. Where in it he is follows the key like a weight on a spring, so he can stand still anywhere in it. The stored clip gets there over a table (`PACE` in `game.js`), ours is evenly paced itself (`evenly`) |
| 1.15 to 3.0 | upright, to and fro, slowly |
| 3.05 to 5.1 | the arms go wide: only after the line, where `rest.js` takes over. Hardly ever seen |

**Mixed with each other:** the slide's clip lies over tuck or stand by `show`, a spring. So any moment of a slide can meet any moment of the way up. Turns are mixed from bone to bone, then the knees are bent to fit the feet.

## 3. Where hands, feet, board and head have to be

- **Board:** deck at z .118, the soles on it. The feet hang on the board (`HANGS` in `skeleton.js`), so it carries them along.
- **Wheels and pucks:** dust, marks and sparks start at their places in the pose (`spots`).
- **Hand:** what is less than 14 cm above the road is planted by `Figure.plant`, wherever the road is there. The shoulder may be 53 cm above it at most.
- **Knees:** not below z .104.
- **Head:** the camera, the wind in the ears and the shade use the head bone.
- **After the line:** `rest.js` starts from where the feet stand on the board (`STANCE`).
- **Falls:** `body.js` takes the pose of that moment, whatever it is. It is stiff at first where a joint is already beyond what it gives.

**Not from clips, reckoned already, works with both:** leaning into the bend, looking there, breathing, swaying, shaking, wind, slipstream, balance (all `Feel`), push (`push.js`), punch, falls, getting up, the end of the ride.

## 4. What belongs to today's mesh only

The new figure needs none of it:

| in `rider.json` | what |
|---|---|
| `basisP`, `coefP` | folds of shirt and trousers, 96 shapes, amounts for each of the 939 pictures |
| `basisL`, `coefL`, `meanL` | light in the folds, the same way |
| `basisW`, `coefW`, `meanW`, `frame` | fine creases, the same way |
| `ground`, `board`, `gstep` | shade under him and tilt of the board. Read by nobody any more |

`cloth.js` measures how deep the shirt lies on the body from every ninth picture of the clips (`Cage`), together with `coefP`. In a fall it goes to pictures 442 and 692. With `?moves=own` and today's mesh the shirt therefore has the folds of the recorded pose on ours: it looks right in most places, and sometimes is a little too smooth or too wrinkled.

## 5. How ours are made

- **A pose is some thirty named numbers** (`TUCK`, `STAND`, `TOE`, `HEEL` and what lies between): where board, feet and hips are, how hips and chest are turned and tipped, which way knees and arms point, what the hands do. `Body.pose()` makes bones of it: legs from hip to foot, a hand on the road or on his back by where it has to lie.
- **Joined** by smooth curves without overshoot (`track`), each part of him with its own small delay: head first, arms last.
- **Written out** once when a road is loaded (`clips`, about .14 s for each build), in the form of section 1.
- **In every picture**, after the ride has added its own (own movements only): `trunk` holds waist and back within what they give, `seat` moves hips, knees and back so that hips, belly and hand all find room, `settle` does the same for neck, feet, arms, wrists and fingers. About .3 ms for each rider.
- **How it is reckoned:** `least` starts from nothing in every picture and has to go on until it is there. When it stopped too soon, back, head or a calf jumped for one picture: that was the cause of the short jerks of the first version.
- **The tuck:** the back flat, the head no higher than the shoulders, the chest beside the front knee and not on top of it: the knee is under his left armpit. Hips and waist are bent nearly as far as they go, so it gets no lower with this body.
- **`Feel` adds less** than to the recorded ones where those did not go low enough by themselves (`OWN` in `motion.js`).
- **Free arms balance** (`tip` and `heave` in `Feel`, own movements only): where the trunk tips over or the board jerks the arm goes to the other side, where he drops it stays up behind; late, softly, a little past it. Standing he does it with both, in a slide with the free one, more there. On the heels it stays above the knees.
- **Punch:** by the arm on that side when he is folded up, so not across his own face. Folded up he turns his chest less for it, and the fist goes to the side, never behind his back.

### Builds

`slim`, `strong`, `heavy`. Each rider moves by `view().build`, in the wardrobe by `figure(i)`. `?moves=own&build=heavy,slim` draws the first and the second so for a look, whatever they chose (`MOVES.build`).

- **Measures:** `BUILDS` in `moves.js`, those of the new figures (belly, waist, chest: height, half width, half depth, middle; thigh, upper arm: radius).
- **`rig(file, spots, build)`** gives figure, joints and movements of one build. If the file has `builds[build]` with `joints`, `measures` or `spots`, those are used.
- **Each key pose is fitted** (`tailored`) by what the build has more than the strong one. Heavy: back and hips come up, knees open so that the belly has room between them, arms hang clear of his sides; in the tuck his neck is 23 cm higher than the strong one's (1.02 m over the road, .79). Slim: hips 2 cm lower in the tuck, otherwise as strong: it is the joints that stop him there, not his belly.
- **Pace:** the springs of heavy are 16 % slower, of slim 12 % quicker. The ride does not change.

## 6. What the new figure has to bring

1. **The same 64 bone names**, resting pose facing -y, arms and legs as in `joints`.
2. **`joints` with every joint that is not where today's is.** Today's file names only upper arm, lower arm, hand, pelvis, spine, neck, head, thigh, calf and foot. Collar bone, twist bones, ball of the foot and fingers come from a table in `skeleton.js`, which is right for today's body. A figure with other hands or feet has to name them too.
3. **Parts called** `wheel_fl`, `wheel_fr`, `wheel_bl`, `wheel_br`, `puck_l`, `puck_r`: their middles are the `spots`. The puck is 1.6 cm from its middle to the road.
4. **Sole:** 1.7 cm under it from the deck to the grip, ball of the foot at the height the joint `ball` says.
5. **`builds`:** `{slim:{joints,measures},heavy:{…}}` where they differ. Joints are the same for all three today, so `measures` are enough.

To join the two: call `rig(M, spots, build, NC)` in place of reading `boneQ` and `boneT`, as `rigOf` in `main.js` and `fitting.js` does.

## 7. Checks

| | |
|---|---|
| `k2/moves.mjs [poses] [mixes] [rides] [kicks] [build=heavy] [seed=7 n=12]` | joints, feet, glove, fingers, limbs, jumps: every picture, any two of them mixed, random rides, push and punch. `made=.12,.02,.03`: a made-up figure, belly, hips, shoulders |
| `node --import ./k2/own.mjs k2/<check>.mjs` | any other check with our movements. `B=heavy`: with that build |
| `k2/movepic.py at=tuck,toe own=1\|cmp=1 view=game,side,front` | pictures on the graphics card, `cmp=1`: recorded left, ours right |

**What it lets through:** joints 3° (knee 4°, shoulder 6°, in a punch 15°) beyond what `body.js` gives them, feet 1 cm, glove 2 cm, fingers 1.7 cm in the road for a moment, limbs 2 cm in each other. Belly on thigh 6.5 cm, because the check knows him only as round bars, and .6 of what a belly has more than the strong one. An upper arm that leans on the thigh in a slide 3.5 cm, and half of what both have more.

**Result, 27 December 2026 (simulated):** 936 pictures, 16 200 mixes, push and punch: all three builds well, regular and goofy. Random rides, 48 of 10 s for each seed and build: well for all three with the seeds 7, 21, 57 and 303, by which they were tuned, and 4321, 99 and 1234. With seed 5 one picture of heavy is over (chest 5.1 m/s, allowed 5). Two made-up figures at the far ends:
- 12 cm more belly, hips 2 cm and shoulders 3 cm farther out on each side: rides, push and punch well. A wrist bends up to 7° too far in three pictures on the way out of the heel slide.
- 3 cm less belly, hips and shoulders 2 cm farther in: thighs up to 2.1 cm in each other in the toe slide, a hand 3.3 cm in the hip as a punch begins.

**Seen on the graphics card**, today's figure for all three builds, recorded beside ours: tuck, standing, both slides, from the side, from ahead and from the game's camera; the slides and standing at several moments; the punch out of the tuck. The new figures in these movements were only drawn by the processor.

**How much the free hand moves**, seen from the chest, at 18 m/s (simulated): toe slide 50 cm/s on average (recorded 54), heel slide 58 (56), standing 50 to 59 (40).

**Times on the empty road, with and without:** Küblis 507.4278 s, Schiers 664.0654 s, Rüti 539.4140 s, Heuberge 701.3163 s.
