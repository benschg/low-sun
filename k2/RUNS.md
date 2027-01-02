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
  TEST, PLACES                   places in the speed test (key T); without TEST those of PLACES, which lie all along the road. TWICE and SURVEY, still in some run files, are no longer read: how slow a road gets is told by k2/hard.py
  STOP                           where a rider who is through the finish has rolled to a stop
  CROWNS                         where along the road trees stand in front of much of the picture, so that cutting their leaves out first saves work [from, to]. left out: everywhere
  BENDS, TIPS                    bends that a newcomer is warned of [at, end, v: fast enough to fall], and where the hints for tucking and sliding come up
  TOW                            [from, to] in metres: where a pickup waits that draws the rider along, as the road climbs or runs flat there (tow.js). at least 150 m long, on a road with room to get past it
  PACES                          Nico's plan for this road, worked out beforehand: run-<name>-paces.js, written by k2/paces.mjs. left out: worked out before the first ride, which takes two to three seconds
  of                             a short ride: the name of the road it is a piece of. world, light, line and metres are those of that road. never written by hand, cut() in parts.js puts it in
  MILD                           [from, to]: up to the first place the wheels only shake under a rider who stays folded up in a bend, from the second on they let go. left out: they let go everywhere
  NICO                           what the other rider knows of this road, in seconds and metres. FIRST: his time on the very first ride, one that a careful beginner just misses. FASTEST: what he can ride without being pushed. SLOWEST: he never sets out slower than that
                                 NEAR: best times between which he goes from a little quicker than the player to a little slower. TIGHT: goal times between which his head start grows to all of it. DEMO: his goal while nobody is at the keys. NERVE: how late he brakes here, if not as in game.js
                                 OWN: where he stops waiting on the first road. RISE: where he builds up his head start. TIRE: where he loses it again. MOST: a time in which even the slowest is down, 75 if left out
  ENV                            so many metres of the road lie between two pictures of the surroundings, which shine on the rider and in the asphalt (256 of them are sure on every graphics card). the builder makes them, the shaders read them. left out: 20
  SHADE                          true: land and rocks on other legs of the road, the road itself and the far hills throw shade on riders, cars and ground as well. left out: only what stands along the stretch being ridden. for roads that wind back and forth or run between hills
  BUS                            where the post bus of this road goes: [the place below, the place above], capitals, nine letters at most (letters: FONT in site/postbus.js). left out: Küblis and Pany
  PARKED                         what stands behind the finish: false for nothing, or what is different about it from the small car of the summer, e.g. {kind:6,col:[...]}. left out: that car
  FOLK, HERDS                    false: nobody on foot, no animals. left out: both
  (winter, all but RUSH put in by snowed() in snow.js, never written by hand)
  SNOW                           true: it lies under snow (handed to snowed(): WIDE, OPEN, LOW, LIFT, see there). sledges are ridden here and nothing else (season.js, vehicles.js), and the pictures come from winter.js
  BUILT                          half the width of the asphalt, by which the world was built; HALF is then how wide it has been ploughed
  weather(ride)                  what lies under one rider: roll, grip, brake at every moment, and ahead(s), line() for whoever rides by himself. TABLE, ICE(s, u): where it lies
  SHUT(path, s, side), BANK      where the bank of snow stands, and what it does to who comes at it: called at every step, true when it has held him, and then along says on which side he leans on it. HEAP(path, r, ds, side, V, o, laid): lays the snow and the bank onto one row of the ground beside the road, r of them ds metres apart, its points in V from o on. RIDGE(scene): something more to draw along the road, the fine net of the bank. VS: {which shader paints it: which one moves its points}, where that is not vs. SHUT is asked by the bank as well (bank.js). SKIP: names of plants that are left out
  RUSH                           small buses in a hurry instead of cars (rush.js): {MEET, UP, DOWN}, written by heuberg/k2/sees.mjs: places where a sledger can make room, and how far a driver sees every 5 m, up and down
  STONE                          (winter) walls that reach into the ploughed lane, [from, to, side, reach, high], written by k2/stones.py and handed to walled() in stones.js, which makes WALL, EYE and a stricter BANK from them. WALL: {R, L, behind}: how far a wall stands from the middle, every two metres, which a falling body stays before. EYE(u, s): how far out the camera may stand there
  FALLEN                         {least, from}: how long a fall lasts at least, however much in a hurry he is, s, and how fast he starts again, m/s. left out: .8 and 3
  GONE                           [[metre, to the right of the middle], ...]: what stands within .4 m of there is left out: a fir before the camera
  GLOOM                          how dark the traced light round a rider must be (probes.json, mean of twelve, .08 to .15) before he counts as deep in a gorge and is given more of it. left out: .084, darker than any place on the coast
  shaders(name, source)          may change parts of a shader and gives it back. a mark that is no longer there has to stop with an error
```
