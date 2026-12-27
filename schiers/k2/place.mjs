// which road is built, and where its survey lies: node build.mjs [quick] [schiers]. without a name it is the road to Küblis
import fs from 'fs';
const ROOT='/home/claude/schiers/';export const SITE=ROOT+'site/',REAL=ROOT+'real/',NAME=process.argv.includes('schiers')?'schiers':'kueblis',NEW=NAME==='schiers',OUT=process.env.OUT||SITE+`assets-${NAME}/`,DIR=NEW?ROOT+'../rueti/real/world/':REAL;fs.mkdirSync(OUT,{recursive:true});
// NEAR: heights every 2.5 m from the lower left corner e, n. MAP: rasters of a metre a cell from the top left corner (woods; streets, which end earlier on the first road)
export const NEAR=NEW?{e:2771100,n:1199500,w:2400,h:2100}:{e:2774300,n:1197300,w:1820,h:2240},MAP=NEW?{e:2771100,n:1204735,w:6000,h:4950,hr:4950}:{e:2774700,n:1202755,w:3600,h:5085,hr:4455};
// SIDES: the grid of what is paved beside the road, a metre a cell, from its lower left corner (sides.mjs). SIDES0: that of the road to Küblis, made by streets/k2/j. LIST_: its junctions
export const SIDES0={file:[ROOT+'../k2/sides.bin',ROOT+'k2/sides.bin'].find(f=>fs.existsSync(f)),e:2774700,n:1197300,w:3600,h:5500},SIDES=NEW?{file:ROOT+'../rueti/k2/sides-rueti.bin',e:2772100,n:1200400,w:4000,h:3300}:SIDES0,LIST_=[ROOT+'k2/contacts.json',ROOT+'../streets/k2/j/contacts.json'].find(f=>fs.existsSync(f));
// the world of the road to Schiers holds the lane to Rüti as well (third), kept behind its end as if it went on there (site/twin.js). DIR is the survey of both, put together by ../../rueti/real/join.py, SIDES the grid of both (rueti/real/sides.py)
export const first=(await import(SITE+'run-kueblis.js')).default,second=(await import(SITE+'run-schiers.js')).default,third=(await import(SITE+'run-rueti.js')).default;
export const run=NEW?await(async()=>{const W=await import(SITE+'world.js'),{whole}=await import(SITE+'twin.js'),l=[second,third].map(r=>{W.use(r);return new W.Path()}),{HALF,BRIDGES}=whole(second,third,...l);return{...second,HALF,BRIDGES}})():first,SHIFT=JSON.parse(fs.readFileSync(REAL+'course.json')).shift;
// SAME: as far as this metre the new road takes its world from the finished one of the first road (same.mjs, base.mjs). FORK: here the two part
export const SAME=2150,FORK=second.FORK.AT;
