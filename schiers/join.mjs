// brings the road to Schiers, with the lane to Rüti in its world, into the one game folder: node schiers/join.mjs [folder]   (site/ if none is named; it must have the fork, the side streets and the start screen: branch join)
// both worlds belong together, so that to Küblis is copied as well: they are the same as far as the fork. it can be run again
import fs from 'fs';import{dirname,join}from'path';import{fileURLToPath}from'url';import{LIGHTS}from'./site/lights.js';
const HERE=dirname(fileURLToPath(import.meta.url)),FROM=join(HERE,'site'),TO=process.argv[2]||join(HERE,'../site'),read=f=>fs.readFileSync(f,'utf8');
// files that are taken over: the roads to Schiers and Rüti, what makes one world of both (twin.js) and the mouths of the forks, what the builder writes for either, and the four pictures both share. not lights.js and the look: the ones in site/ are newer and know the roads that came later. whoever changes a light of these roads changes it in both
const LAND=/^(world(-[0-9a-f]+\.png|\.json)|p[dn]_(29|30)\.jpg)$/,files=['fronts.js','twin.js','mouth.js','run-rueti.js','run-rueti-course.js','run-rueti-ground.js','run-rueti-paces.js','run-schiers.js','run-schiers-paces.js','run-schiers-course.js','run-schiers-ground.js','run-schiers-sides.js','run-schiers-walls.js','run-kueblis-walls.js','run-kueblis-ground.js','run-kueblis-sides.js'];
for(const d of['assets-schiers','assets-kueblis']){fs.mkdirSync(join(TO,d),{recursive:true});for(const f of fs.readdirSync(join(TO,d)))if(/^(world[-_].+\.png|packed\.json)$/.test(f)&&!fs.existsSync(join(FROM,d,f)))fs.rmSync(join(TO,d,f));files.push(...fs.readdirSync(join(FROM,d)).filter(f=>LAND.test(f)).map(f=>d+'/'+f));fs.rmSync(join(TO,d,'probes.json'),{force:true});
  // the lights, each in a folder of its name. what is not in the table is not taken over
  for(const l of Object.keys(LIGHTS[d.slice(7)]).filter(l=>l!=='first')){const a=join(FROM,d,l);if(!fs.existsSync(join(a,'light.json'))){console.log(`${d} has no light "${l}" yet`);continue}fs.rmSync(join(TO,d,l),{recursive:true,force:true});fs.mkdirSync(join(TO,d,l));files.push(...fs.readdirSync(a).map(f=>`${d}/${l}/${f}`))}}
for(const f of files)fs.copyFileSync(join(FROM,f),join(TO,f));
// the skies of photographs, made for this world
for(const f of fs.readdirSync(join(HERE,'k2')))if(/^sky-\w+\.jpg$/.test(f))fs.copyFileSync(join(HERE,'k2',f),join(TO,'assets',f));
console.log(files.length,'files copied to',TO,'. how much a ride has to wait for is new: k2/total.py write=1');
