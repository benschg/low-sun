// tries out the data of the second fork (SECOND in ../site/run-rueti.js) with the code of the first one: in a copy of the game, ../play2, it is made the only fork there is, this road takes the part of the one to Küblis, and fork.mjs rides it. node second.mjs all | again | 2 right 6 ... : whatever fork.mjs takes
// needs mouth.js in fork/site and the k2/fork.mjs that goes with it. they are in the branch fork: as long as that isn't merged, GAME=<its fork/site/> TEST=<its k2/fork.mjs> node second.mjs all
import fs from 'fs';import {execFileSync,spawnSync} from 'child_process';
const ROOT='/home/claude/',OUT=ROOT+'rueti/play2/',TEST=process.env.TEST||ROOT+'k2/fork.mjs',env={...process.env,OUT,ROOT:OUT};execFileSync(process.execPath,[ROOT+'rueti/k2/mix.mjs'],{env});
if(!fs.existsSync(OUT+'mouth.js'))throw new Error('this game has no mouth.js yet: give GAME and TEST');
const{SECOND}=await import(OUT+'run-rueti.js'),put=(f,a,b)=>{const t=fs.readFileSync(OUT+f,'utf8'),n=t.split(a).length-1;if(n!==1)throw new Error(`${f} looks different`);fs.writeFileSync(OUT+f,t.replace(a,()=>b))};
put('mouth.js',/export const MOUTH=\{.*?\};/s,`export const MOUTH=${JSON.stringify(SECOND.MOUTH)};`);for(const n of['rueti','schiers'])put(`run-${n}.js`,/\bFORK:\{[^}]*\}/,`FORK:${JSON.stringify(SECOND[n])}`);
const t=fs.readFileSync(TEST,'utf8');if(!t.includes("'/run-kueblis.js'"))throw new Error('fork.mjs looks different');fs.writeFileSync(OUT+'fork.mjs',t.replace("'/run-kueblis.js'","'/run-rueti.js'"));
process.exit(spawnSync(process.execPath,[OUT+'fork.mjs',...process.argv.slice(2)],{env,stdio:'inherit'}).status??1);
