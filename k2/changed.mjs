// What differs from the game that is online (live/files.json: size and checksum of each of its files). node changed.mjs [folder, else the one of the game]
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';
const ROOT=process.argv[2]||'/home/claude/site',L=JSON.parse(fs.readFileSync('/home/claude/live/files.json')),H={},walk=(d,p='')=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name.startsWith('.')||e.name.startsWith('_'))continue;const f=path.join(d,e.name),n=p+e.name;if(e.isDirectory())walk(f,n+'/');else{const b=fs.readFileSync(f);H[n]=[b.length,createHash('sha256').update(b).digest('hex')]}}};walk(ROOT);
const C=Object.keys(H).filter(n=>!L[n]||L[n][1]!==H[n][1]).sort();console.log(`to be sent (${C.length} files, ${(C.reduce((a,n)=>a+H[n][0],0)/1e6).toFixed(1)} MB):`);for(const n of C)console.log(`  ${n}  ${H[n][0]}${L[n]?'':'  new'}`);
console.log('only online:',Object.keys(L).filter(n=>!H[n]).join(' ')||'nothing');
