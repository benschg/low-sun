// The shapes that all roads share, the stones and boulders: writes those that are really drawn into site/assets (props.json, props_0.png, packed.json), for every ride has to wait for that file. All there are lie in schiers/props: cliffs, bushes, a covered car and more, from roads that no longer exist.
// node k2/props.mjs [more shapes ...]. To be run again when a world wants a shape that is not among them. Says what it took, and whether it reads back as the very same numbers
import fs from 'fs';
const at=p=>new URL('../'+p,import.meta.url).pathname,FROM=at('schiers/props/'),TO=at('site/assets/'),json=f=>JSON.parse(fs.readFileSync(f)),{open,keep}=await import(at('schiers/k2/pack.mjs')),{KINDS}=await import(at('site/rocks.js'));
const all=json(FROM+'props.json'),raw=open(FROM,'props'),plan=json(FROM+'packed.json').props.plan,want=new Set([...KINDS,...process.argv.slice(2)]);   // KINDS: the stones that fall (rocks.js)
for(const d of fs.readdirSync(at('site/')))if(/^assets-/.test(d)&&fs.existsSync(at(`site/${d}/world.json`))){const W=json(at(`site/${d}/world.json`));for(const k in W.inst)if(k!=='wires'&&!W.mesh[k])want.add(k)}
// with the plainer copies for farther away
const names=Object.keys(all).filter(k=>all[k].n&&(want.has(k)||want.has(k.replace(/[12]$/,'')))),miss=[...want].filter(k=>!all[k]);if(miss.length)throw new Error('there is no such shape: '+miss);
const PJ=Object.fromEntries(Object.entries(all).filter(([k])=>k[0]==='_')),lists=[],size=names.reduce((s,k)=>s+all[k].n*40+all[k].ni*4,0),o=new Uint8Array(size);let p=0;
const put=(from,n,stride)=>{const q=plan.find(l=>l[0]===from);if(q?.[1]!==n||q[2]!==stride)throw new Error('no such list at '+from);o.set(raw.subarray(from,from+n*stride),p);lists.push([p,n,stride,q[3]]);const was=p;p+=n*stride;return was};
for(const k of names){const m=all[k];PJ[k]={off:put(m.off,m.n,40),n:m.n,ioff:put(m.ioff,m.ni,4),ni:m.ni}}
fs.writeFileSync(TO+'packed.json',JSON.stringify({props:keep(TO,'props',o,lists)}));fs.writeFileSync(TO+'props.json',JSON.stringify(PJ));
const back=open(TO,'props');console.log(names.length,'shapes:',names.join(' '),`${(size/1e6).toFixed(2)} MB, packed ${(fs.statSync(TO+'props_0.png').size/1e6).toFixed(2)} MB,`,Buffer.compare(back,o)?'NOT THE SAME when read back':'the same when read back');
if(Buffer.compare(back,o))process.exitCode=1;
