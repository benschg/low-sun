// brings the road to Schiers, with the lane to Rüti in its world, into the one game folder: node schiers/join.mjs [folder]   (site/ if none is named; it must have the fork, the side streets and the start screen: branch join)
// both worlds belong together, so that to Küblis is copied as well: they are the same as far as the fork. everything else it changes is listed here, word for word, and each place has to be found exactly once. it can be run again
import fs from 'fs';import{dirname,join}from'path';import{fileURLToPath}from'url';import{LIGHTS}from'./site/lights.js';
const HERE=dirname(fileURLToPath(import.meta.url)),FROM=join(HERE,'site'),TO=process.argv[2]||join(HERE,'../site'),read=f=>fs.readFileSync(f,'utf8');
// 1. files that are taken over whole: the roads to Schiers and Rüti, what makes one world of both (twin.js) and the mouths of the forks, the look of both roads, what the builder writes for either, and the four pictures both share
const LAND=/^(world(_\d+\.png|\.json)|packed\.json|p[dn]_(29|30)\.jpg)$/,files=['lights.js','fronts.js','twin.js','mouth.js','run-rueti.js','run-rueti-course.js','run-rueti-ground.js','run-schiers.js','run-schiers-course.js','run-schiers-ground.js','run-schiers-sides.js','run-schiers-walls.js','run-kueblis-walls.js','run-kueblis-look.js','run-kueblis-ground.js','run-kueblis-sides.js'];
for(const d of['assets-schiers','assets-kueblis']){fs.mkdirSync(join(TO,d),{recursive:true});for(const f of fs.readdirSync(join(TO,d)))if(/^world_\d+\.png$/.test(f)&&!fs.existsSync(join(FROM,d,f)))fs.rmSync(join(TO,d,f));files.push(...fs.readdirSync(join(FROM,d)).filter(f=>LAND.test(f)).map(f=>d+'/'+f));fs.rmSync(join(TO,d,'probes.json'),{force:true});
  // the lights, each in a folder of its name. what is not in the table is not taken over
  for(const l of Object.keys(LIGHTS[d.slice(7)]).filter(l=>l!=='first')){const a=join(FROM,d,l);if(!fs.existsSync(join(a,'light.json'))){console.log(`${d} has no light "${l}" yet`);continue}fs.rmSync(join(TO,d,l),{recursive:true,force:true});fs.mkdirSync(join(TO,d,l));files.push(...fs.readdirSync(a).map(f=>`${d}/${l}/${f}`))}}
for(const f of files)fs.copyFileSync(join(FROM,f),join(TO,f));
// the skies of photographs, made for this world
for(const f of fs.readdirSync(join(HERE,'k2')))if(/^sky-\w+\.jpg$/.test(f))fs.copyFileSync(join(HERE,'k2',f),join(TO,'assets',f));
// how many bytes a road takes, for the bar while it loads: REST, what is neither its world nor its light, then the world, and each light with its picture of the clouds
const REST=79544240,sum=(d,re)=>fs.readdirSync(join(TO,d)).filter(f=>re.test(f)).reduce((s,f)=>s+fs.statSync(join(TO,d,f)).size,0),T={};for(const r of['kueblis','schiers']){const d='assets-'+r;T[r]=REST+sum(d,/^(world|packed)/);
  for(const[l,o]of Object.entries(LIGHTS[r]))if(o.sky&&fs.existsSync(join(TO,d,l)))T[r+'/'+l]=sum(d+'/'+l,/^(light|packed|probes)/)+(o.far?sum('assets-kueblis/'+l,/^far_/):0)+fs.statSync(join(TO,'assets',o.sky)).size}
// 2. single places. what stands there now, what has to stand there, and a piece of it that says it is done already
const PLACES={
 'run-kueblis.js':[['LAYERS:29','LAYERS:31']],
 'roads.js':[['|2[0-8])\\.|','|2\\d|30)\\.|']],
 'main.js':[
  // a road may share the pictures of another one (WITH in its run file)
  ["const dirOf=(n,run=RUN)=>run.own?.test(n)?run.dir:'assets/';","const dirOf=(n,run=RUN)=>{if(run.own?.test(n))return run.dir;const w=ROADS.find(r=>r.name===run.WITH);return w?.own.test(n)?`assets-${w.name}/`:'assets/'};   // WITH: the road whose pictures it shares",'WITH: the road whose pictures it shares'],
  // the length of the arrow away from the road also says what is painted there
  ['return Math.hypot(RV[o],RV[o+1],RV[o+2])>1.3};','const l=Math.hypot(RV[o],RV[o+1],RV[o+2]);return(l<2.3?l-1:3*(l<3.2?2.9-l:l<4.2?l-3.5:l-4.5))>.3};   // from 2.3 on: a road whose lines come one by one (PAINT)'],
  // where the road is on a bridge (RUN.BRIDGES) the ground beside it lies far below, and nothing comes over its rim
  ['if(joins(s,sg))continue;','if(joins(s,sg)||aloft(s))continue;'],['||h(i+.3)>keep)continue;const[far,up]=dirt?','||h(i+.3)>keep||aloft(s))continue;const[far,up]=dirt?'],
  // what stands inside a tight bend is not to be moved onto the road
  ['const wd=RHW-halfAt(s),a=Math.abs(u)+wd;if(a<4||a>5.3||','const wd=RHW-halfAt(s),a=Math.abs(u)+wd,own=place(path,s,u);if(a<4||a>5.3||Math.hypot(own[0]-x,own[1]-y)>.3||'],
  ['  const e9=(WB,o,w,h,n,dim)=>',"  const aloft=s=>!!RUN.BRIDGES?.some(([a,b])=>s>a-.5&&s<b+.5);   // on a bridge the ground beside the road lies far below, and nothing comes over its rim\n  const e9=(WB,o,w,h,n,dim)=>",'const aloft=s=>!!RUN.BRIDGES']]};
let bad=0;for(const[f,list]of Object.entries(PLACES)){let t=read(join(TO,f));for(const[a,b,done=b]of list){if(t.includes(done))continue;const n=t.split(a).length-1;if(n!==1){bad++;console.log(`${f}: found ${n} times, not once: ${a.slice(0,90)}`);continue}t=t.replace(a,()=>b)}
 if(f==='main.js')t=t.replace(/TOTAL=(\{[^}]*\})/,(_,o)=>'TOTAL='+JSON.stringify({...JSON.parse(o),...T,...Object.fromEntries(Object.entries(T).filter(([k])=>/^schiers/.test(k)).map(([k,v])=>[k.replace('schiers','rueti'),v]))}));fs.writeFileSync(join(TO,f),t)}
console.log(files.length,'files copied to',TO,bad?`, ${bad} places NOT changed`:', all places changed');process.exit(bad?1:0);
