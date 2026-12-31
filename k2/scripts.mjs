// Which scripts a start needs, so that the browser can fetch them all at once instead of finding one behind the other, which costs a round trip each: writes them into the head of site/index.html, and those of every road into site/scripts.js. node k2/scripts.mjs [check]
// To be run whenever a script was added or taken away. A list that is out of date does no harm, it only takes longer
import fs from 'fs';
const S=new URL('../site/',import.meta.url),read=n=>fs.readFileSync(new URL(n,S),'utf8'),CHECK=process.argv.includes('check'),{ROADS}=await import(new URL('roads.js',S));
// what a script imports by itself, and everything behind that, in the order in which it is found
const direct=n=>[...read(n).matchAll(/(?:^|[;\n])\s*(?:import|export)\s*(?:[\w*{}\s,$]+?from\s*)?['"]\.\/([\w-]+\.m?js)['"]/g)].map(m=>m[1]),all=(l,o=[])=>{for(let at=l;at.length;)at=[...new Set(at.flatMap(n=>o.includes(n)?[]:(o.push(n),direct(n))))];return o};
// main.js, and what it asks for later: the ride alone and with several, the clothes that move
const page=all(['main.js']),later=all(['play.js','duo.js','drape.js']).filter(n=>!page.includes(n)),roads=Object.fromEntries(ROADS.map(r=>[r.name,all([`run-${r.name}.js`]).filter(n=>!page.includes(n)&&!later.includes(n))]));
const tags=[...page,...later].map(n=>`<link rel="modulepreload" href="${n}">`).join('');
const put=(n,t)=>{const was=fs.existsSync(new URL(n,S))?read(n):'';if(was===t)return console.log(n,'is up to date');if(CHECK){console.log(n,'is OUT OF DATE: node k2/scripts.mjs');process.exitCode=1}else{fs.writeFileSync(new URL(n,S),t);console.log(n,'written')}};
const html=read('index.html').replace(/<link rel="modulepreload"[^>]*>/g,'');put('index.html',html.replace('</head>',()=>tags+'</head>'));
put('scripts.js',`// written by k2/scripts.mjs: the scripts of each road, so that they can be fetched all at once\nexport const SCRIPTS=${JSON.stringify(roads)};\n`);
console.log(page.length,'scripts for the page,',later.length,'for the ride:',later.join(' '));
