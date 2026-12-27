# What a run file may hold

A road is one file, `site/run-<name>.js`. It hands the game everything that belongs to one place, and only that. (These notes stood at the head of the file of the first road, the coast, which is no longer in this version.)

```
  name, title                    how it is called in the address (?run=coast) and on the page
  dir, own                       which of the files lie in a folder of its own. all others come from assets/
  make(kit)                      COURSE, TOP, FINISH, PARK, JOINT (see Path in world.js), hillAt(s), ledgeAt(s), profile(s,u). the kit holds the arithmetic of world.js
  START, OPEN, ENTRY             where a ride begins: metre, speed in m/s, metres right of the middle. ENTRY 'tuck': folded up, on a straight. left out: dropping into the first slide, and the picture opens a moment later, at OPEN
  OPENING                        how the camera stands while the first slide is held, and after it (back, level, room: always)
  CARS                           who comes along on the very first ride. dir -1: comes up the road toward the rider
  MEET, PAIRS                    places where one sees far enough. from the second ride on the cars are drawn anew from these, each a little earlier or later. PAIRS: where one may be overtaken just as another comes the other way
  EVENTS                         what else a ride may hold: one of these, with calm road around it. rocks: falls worth having, found by build/falls.mjs: where, which throw of the dice, after how many seconds everything lies, between which places across the road one gets past, and how fast riders usually come up to it
                                 the best places for rocks are the outer side of a bend: there one looks straight at the slope. works: cones close the right lane. slow: somebody creeps through a bend. queue: two cars going the rider's way
  FLOCKS, GULLS                  where gulls stand on the seaward edge of the road. GULLS: where the road turns to face the sea: from which place on it the gulls over the water are looked at, then for each one compass direction, height and distance, and circle//   FLY                            where the camera flies while the rider is tucked, by place on the road: metres to the rider's right, height, metres behind. it glides from one to the next
  MIDDLE                         the middle of the course, x and y. far things are put in order as seen from there
  PLACES, TWICE, SURVEY, TEST    places drawn once before the start, those of them that are drawn as on the second ride, those that are timed, and those in the speed test (key T)
  STOP                           where a rider who is through the finish has rolled to a stop
  CROWNS                         where along the road trees stand in front of much of the picture, so that cutting their leaves out first saves work [from, to]. left out: everywhere
  BENDS, TIPS                    bends that a newcomer is warned of [at, end, v: fast enough to fall], and where the hints for tucking and sliding come up
  MILD                           [from, to]: up to the first place the wheels only shake under a rider who stays folded up in a bend, from the second on they let go. left out: they let go everywhere
  NICO                           what the other rider knows of this road, in seconds and metres. FIRST: his time on the very first ride, one that a careful beginner just misses. FASTEST: what he can ride without being pushed. SLOWEST: he never sets out slower than that
                                 NEAR: best times between which he goes from a little quicker than the player to a little slower. TIGHT: goal times between which his head start grows to all of it. DEMO: his goal while nobody is at the keys. NERVE: how late he brakes here, if not as in game.js
                                 OWN: where he stops waiting on the first road. RISE: where he builds up his head start. TIRE: where he loses it again. MOST: a time in which even the slowest is down, 75 if left out
  LEE, HIDDEN                    LEE false: no plants or earth are added on the bank below the road for somebody who falls down it. HIDDEN: the file with the land that nobody on the road sees (build/lee.mjs), drawn only in such a fall. left out: none
  SHADE                          true: land and rocks on other legs of the road, the road itself and the far hills throw shade on riders, cars and ground as well. left out: only what stands along the stretch being ridden. for roads that wind back and forth or run between hills
  GLOOM                          how dark the traced light round a rider must be (probes.json, mean of twelve, .08 to .15) before he counts as deep in a gorge and is given more of it. left out: .084, darker than any place on the coast
  shaders(name, source)          may change parts of a shader and gives it back. a mark that is no longer there has to stop with an error
```
