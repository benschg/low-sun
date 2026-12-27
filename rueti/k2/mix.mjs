// puts a game with the road to Rüti together, for riding it without the graphics: the game of site/ (as long as it has no fork.js that of fork/site), the run files of ../site, and the entry in the list of roads. node mix.mjs   GAME=<folder>: another game. OUT=<folder>: written there and not to ../play (neither is in git)
import fs from 'fs';
const ROOT='/home/claude/',FROM=process.env.GAME||(fs.existsSync(ROOT+'site/fork.js')?ROOT+'site/':ROOT+'fork/site/'),NEW=ROOT+'rueti/site/',TO=process.env.OUT||ROOT+'rueti/play/';
// what the list of roads (roads.js) needs. hidden: one gets onto it by riding, as onto the road to Schiers
const ENTRY="{name:'rueti',title:'Rüti',say:'The short way down from Tratza, by way of Buchen and Josäboden',hidden:true,from:'kueblis',own:/^(world|probes)/}";
fs.rmSync(TO,{recursive:true,force:true});fs.mkdirSync(TO);
for(const[dir,want]of[[FROM,/\.(js|html)$/],[NEW,/\.js$/]])for(const f of fs.readdirSync(dir))if(want.test(f))fs.copyFileSync(dir+f,TO+f);
const f=TO+'roads.js',t=fs.readFileSync(f,'utf8');if(!t.includes("name:'rueti'")){const i=t.indexOf('}];');if(i<0)throw new Error('the list of roads looks different');fs.writeFileSync(f,t.slice(0,i+1)+','+ENTRY+t.slice(i+1))}
console.log('written',TO);
