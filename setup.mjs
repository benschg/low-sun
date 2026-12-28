// Gets this folder ready on a new computer: node setup.mjs. Running it again does no harm, also after the folder was moved.
// 1. points all scripts and notes at the place where the folder lies now, 2. fills in what is only stored once, 3. compiles the one bit of C, 4. says what is still missing
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
const ROOT=path.dirname(fileURLToPath(import.meta.url)),mark=path.join(ROOT,'.root'),OLD=fs.existsSync(mark)?fs.readFileSync(mark,'utf8').trim():'/home/'+'claude',MAC=process.platform==='darwin',at=(...p)=>path.join(ROOT,...p);
if(/['"`\\#?%]/.test(ROOT)){console.error('Please move the folder: its path must not contain quotes, #, ?, % or a backslash.\n'+ROOT);process.exit(1)}
if(+process.versions.node.split('.')[0]<22)console.warn('Node 22 or newer is needed, this is '+process.version);
// ---------- 1. paths, the survey pictures that lay in a temporary folder, and the graphics switches of the old machine, which had no graphics card
let n=0;const text=/\.(mjs|py|sh|md|html)$/,walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isSymbolicLink())continue;if(e.isDirectory()){if(!/^(assets.*|node_modules|__pycache__|\.git)$/.test(e.name))walk(p);continue}
  if(!text.test(e.name)||e.name==='setup.mjs')continue;const a=fs.readFileSync(p,'utf8');let b=OLD===ROOT?a:a.split(OLD+'/').join(ROOT+'/');
  if(e.name.endsWith('.py')){b=b.split("glob.glob('/tmp/claude-tool-results/*/')[0]").join(`'${at('schiers/real/raw-kueblis')}/'`);if(MAC)b=b.split("'--use-webgpu-adapter=swiftshader','--enable-features=Vulkan'").join("'--use-angle=metal'")}
  if(a!==b){fs.writeFileSync(p,b);n++}}};
for(const d of['k2','k','streets','schiers','leaf'])if(fs.existsSync(at(d)))walk(at(d));for(const f of['HANDOFF.md','CLAUDE.md'])if(fs.existsSync(at(f))&&OLD!==ROOT){const a=fs.readFileSync(at(f),'utf8'),b=a.split(OLD+'/').join(ROOT+'/');if(a!==b)fs.writeFileSync(at(f),b)}
fs.writeFileSync(mark,ROOT+'\n');console.log(`paths: ${n} files now point to ${ROOT}`);
// ---------- 2. copies that take no room where the disk can share them (APFS)
const fill=(from,to)=>{if(!fs.existsSync(from))return 0;let k=0;fs.mkdirSync(to,{recursive:true});for(const e of fs.readdirSync(from,{withFileTypes:true})){const a=path.join(from,e.name),b=path.join(to,e.name);if(e.isDirectory()){if(!/^__pycache__$/.test(e.name))k+=fill(a,b)}else if(!fs.existsSync(b)){fs.copyFileSync(a,b,fs.constants.COPYFILE_FICLONE);k++}}return k};
let c=0;if(fs.existsSync(at('schiers/site')))for(const e of fs.readdirSync(at('site')))if(e.startsWith('assets'))c+=fill(at('site',e),at('schiers/site',e));
if(fs.existsSync(at('k/real'))&&fs.existsSync(at('schiers')))c+=fill(at('k/real'),at('schiers/real'));else console.warn('k/real is not here: the survey data is in the second archive. It is only needed to rebuild a world.');console.log(`filled in: ${c} files`);
// ---------- 3. the ray tracer for the far mountains, as a library of this computer
for(const d of['k/real','schiers/real'])if(fs.existsSync(at(d,'ray.c')))try{execFileSync('cc',['-O3','-shared','-fPIC','-o',at(d,'ray.so'),at(d,'ray.c'),'-lm'],{stdio:'pipe'})}catch(e){console.warn(`${d}/ray.c could not be compiled (only needed for relief.py and range.py): ${String(e.message).split('\n')[0]}`)}
// ---------- 4. what is missing
const live=JSON.parse(fs.readFileSync(at('live/files.json'),'utf8')),OLD_RIDER=/^assets\/(rider[._]|(arm|canvas|denim)_[cs]\.jpg|print\.png)/,gone=Object.keys(live).filter(f=>f.includes('/')&&!OLD_RIDER.test(f)&&!fs.existsSync(at('site',f)));   // scripts are always there, and one that isn't was taken out on purpose, as the author's rider was
console.log(gone.length?`\nstill missing in site/ (${gone.length} files, see HANDOFF.md, "The seven files"):\n  `+gone.map(f=>`${f}  ${(live[f][0]/1e6).toFixed(1)} MB`).join('\n  '):'\nsite/ is complete');
