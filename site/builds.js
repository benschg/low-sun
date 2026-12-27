// The three builds a rider can have, and all that riding makes of them. Every number stands here and nowhere else: game.js, race.js and body.js take them from the ride (ride.build), the wardrobe its words and bars. How to tune them is told in HANDOFF.md, k2/builds.mjs measures them.
// Strong is the ride as it always was: each of his numbers is the one that changes nothing (1, 0 or his 80 kg), so it stays the same to the last digit. Nico is always strong.
// READY: the figures of all three are in the game. until then nobody at this page is asked and all who sit here are strong. ?builds=1 in the address shows the choice before. it decides about the choice alone: a ride goes by its own build, wherever that was chosen
export const READY=false;
export const shown={on:READY||/[?&]builds=1\b/.test(globalThis.location?.search||'')};
// key    the name his body and his movements go by (figure() in looks.js, build in what Ride.view() gives to be drawn)
// kg     what he weighs. two who touch share the push by it, and a punch moves a light one farther
// air    how much the wind holds him back, for each kilo: a body grows faster in weight than in the area it shows to the wind, (80 / kg) ** (1/3)
// wheels what rolling costs him more or less than the strong one, m/s2: under more weight the wheels are pressed flatter
// kick   what a push with the foot gives him: the strength of his leg over his weight
// turn   how much he turns for the same steering. late: how long it takes until he does, seconds. quick: how fast his body gets into a slide and out of it, into the tuck and up
// grip   how much the wheels hold in a bend: rubber holds less, for each kilo, the harder it is pressed. what that costs the heavy one is in brake
// brake  how much a slide brakes, for the same reason
// care, lead  only for whoever rides by himself (autopilot in game.js): how hard he lets himself have to brake for a bend before he does, and by how many seconds he begins sooner. what his slide can do he reckons from the numbers above
// wake   how much of the wind he is spared behind somebody
// firm   how hard it is to push him over. punch: how hard he strikes. wide: how much room he takes
// slip   how much the road holds a body that slides on it: less for the heavy one, who slides farther
// says   what he is good at, for the wardrobe: speed, handling, strength, 1 to 5
export const BUILDS=[
  {key:'slim',name:'Slim',kg:62,air:1.089,wheels:-.01,kick:1.12,turn:1.1,late:0,quick:1.12,grip:1.035,brake:1.08,care:1.1,lead:0,wake:1.1,firm:.9,punch:.85,wide:.95,slip:1.05,says:[2,5,2]},
  {key:'strong',name:'Strong',kg:80,air:1,wheels:0,kick:1,turn:1,late:0,quick:1,grip:1,brake:1,care:1,lead:0,wake:1,firm:1,punch:1,wide:1,slip:1,says:[3,3,4]},
  {key:'heavy',name:'Heavy',kg:105,air:.95,wheels:.03,kick:.88,turn:.97,late:.03,quick:.94,grip:1,brake:.92,care:1.08,lead:.03,wake:.97,firm:1.12,punch:.95,wide:1.1,slip:.94,says:[4,1,5]}];
// named: the one that is meant by a word, or by one of them. whatever is no build, or missing, is strong
export const STRONG=BUILDS[1],named=x=>BUILDS.find(b=>b.key===x||b===x)||STRONG,GAINS=['Speed','Handling','Strength'];
