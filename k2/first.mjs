// for first.py: which pictures every road is drawn with (a short ride has those of its road), stack by stack, as they lie in site/. node first.mjs
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const S=fileURLToPath(new URL('../site/',import.meta.url)),{stacks,dirOf}=await import(S+'stacks.js'),{ROADS}=await import(S+'roads.js'),{lightsOf}=await import(S+'lights.js'),PJ=JSON.parse(fs.readFileSync(S+'assets/props.json')),o={};
for(const{name,of}of ROADS){if(of)continue;const run=(await import(S+`run-${name}.js`)).default;for(const light of lightsOf(name)){const all=stacks(run,PJ,light);o[name+'/'+light]=Object.fromEntries(Object.entries(all).map(([k,q])=>[k,{srgb:q.srgb||0,files:q.names.map(n=>dirOf(n,run,light)+n),far:q.names.map((_,i)=>q.far&&i>=q.far[0]&&i<=q.far[1]?dirOf(`far_${i}.jpg`,run,light)+`far_${i}.jpg`:0)}]))}}
console.log(JSON.stringify(o));
