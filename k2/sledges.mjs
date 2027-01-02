// What the tests have to know of each sledge besides what stands in site/vehicles.js.
// bands: the file with the cord or the reins he holds on to (ENDS, laidOut), for those that have some. wide, top: how far its wood reaches to the side and up at a height z over the deck and so far ahead of the middle y, for legs that have to stay beside it, metres. give: how deep a leg may be in it all the same: one that presses a horn lies hard against it. drifts: for drifts.mjs: in how many of a hundred tries hands that are quick on the keys keep the rear out for two seconds, and how many of a hundred bends have to go wrong for whoever holds both keys too long. dear: for picks.mjs: how many falls and hard knocks whoever takes all the ice has in 10 km at least
export const SLEDGE={davos:{bands:'cord.js',give:.012,drifts:[80,35],dear:{heusnow:2.7,preda:1},wide:()=>.147,top:()=>.004},
  // the runners are splayed, so its wood is wide below and narrow where the horns end, which stand up over the rails. it holds its way better: it is harder to keep across, and harder to lose. below Preda ice costs it nothing one could count: none in 24 rides, and .1 a ride since it is quicker
  rodel:{bands:'reins.js',give:.020,drifts:[60,24],dear:{heusnow:1.8,preda:0},wide:(y,z)=>y<.2&&z>-.06?.188:.201-.176*Math.max(0,z+.26),top:y=>y>.43?.085:.004},
  // it has no cord, and no rear that can be held out: cord.mjs, sits.mjs and most of drifts.mjs have nothing to ask of it. calm.mjs does, and digs.mjs
  gemel:{dear:{heusnow:1.8,preda:.2}},
  // it has two bars of its own and nothing that hangs. what it may sink into him and he into it is in soft.mjs, which takes the place of sits.mjs for it
  air:{drifts:[80,35],dear:{heusnow:2.7,preda:1}}};
// which one a test is about: vehicle=rodel, and if nothing is said the Davoser
export const asked=(A=process.argv.slice(2))=>A.find(x=>x.startsWith('vehicle='))?.slice(8)||'davos';
