// The roads, all of them open from the first visit. name: its run file (run-<name>.js). title, say: how the start screen calls it and what it is like to ride
// own: the files that lie in the road's own folder although a file of that name is in assets/ too, or that are its world
// hidden: a road whose world is not finished: it can only be looked at on the start screen (?roads=all), and ridden with ?run=<name>&slow=1. trial: finished enough to be tried: it is hidden as well, but whoever is given its address (?run=<name>) rides it at once. from: the road it forks off from, where back() leads as long as it is hidden
// heavy: a road too large for a phone or a tablet (lite.js), whose browser would close the page. there it can be looked at on the start screen, and not ridden. none is: the longest ones are held there in parts (arrivals.js), and need no more than the Heuberge (k2/phonemem.py)
// of: a short ride, the best piece of that road (parts.js). it stands behind the roads, has a run file, times and races of its own, and is as heavy as its road, whose world it needs
// snow: a road in winter, for sledges alone (season.js). its run file says of which summer road it is the winter (`of`), and whose world it needs. here it stands as a road of its own, and the start screen shows it when somebody has switched to winter (start.js). from: that summer road
// buses: small buses in a hurry come up and down it (RUSH in its run file), which is said before the first ride (howto.js). a short ride has both from its road
// The order is the one a new player should take them in: the first is the one the start screen opens on
import {LITE} from './lite.js';import {vehicle} from './looks.js';import {mount,plainOf} from './vehicles.js';import {LASTS} from './lasts.js';
export const ROADS=[{name:'kueblis',title:'Küblis',say:'The real road from Tratza down through Pany and Luzein, metre for metre',apart:true,own:/^(world|probes|t[an]_6\.|p[dn]_(7|9|11|19|2\d|30)\.|(withered_grass|dry_ground_rocks|cliff_side|rock_face_03)_)/},{name:'schiers',title:'Schiers',say:'The other way down from Tratza, by way of Buchen and Lunden',from:'kueblis',own:/^(world|probes)/},{name:'rueti',title:'Rüti',say:'The short way down from Tratza: by way of Buchen, then a narrow lane',from:'kueblis',own:/^(world|probes)/},{name:'heuberg',title:'Heuberge',say:'The real road from the Fideriser Heuberge, 2000 m, down through Fideris to its station',own:/^(world|probes|p[dn]_(19|2\d|3[01])\.)/},{name:'lapunt',title:'Albula – La Punt',say:'The south side of the Albula pass, 2301 m, down to La Punt in the Engadin',own:/^(world|probes|p[dn]_(19|2\d|3[01])\.)/},{name:'filisur',title:'Albula – Filisur',say:'From the pass by Preda and Bergün, under the viaducts of the railway',own:/^(world|probes|p[dn]_(19|[23]\d|4[0-6])\.)/},
{name:'heusnow',title:'Heuberge in snow',say:'The longest sledge run far and wide, between banks of snow, and with small buses in a hurry',snow:true,buses:true,from:'heuberg'},{name:'preda',title:'Preda–Bergün',say:'The pass road in winter: closed for cars, open for sledges, under and over the railway',snow:true,from:'filisur'},
{name:'pany',of:'kueblis',title:'Pany',say:'Three fast straights, the bends through the village, then a kilometre and a half at 12%'},
{name:'buchen',of:'schiers',title:'Nine hairpins',say:'One after the other, above and below Buchen'},
{name:'lane',of:'rueti',title:'Rüti sprint',say:'One kilometre of narrow lane, for a quick race'},
{name:'alp',of:'heuberg',title:'The open alp',say:'From 2000 metres down over the pastures, on pale concrete'},
{name:'fideris',of:'heuberg',title:'Fideris',say:'The steepest piece, the village and the loops below it'},
{name:'hairpins',of:'lapunt',title:'Eight hairpins',say:'Two fast straights, then every hairpin of the south side'},
{name:'lake',of:'filisur',title:'The clear lake',say:'From the pass past snow and boulders down to Lai da Palpuogna'},
{name:'viaducts',of:'filisur',title:'The viaducts',say:'Below Preda, four times under the railway'},
{name:'bergun',of:'filisur',title:'Bergün by pickup',say:'The flat road through the village: twice behind a pickup, holding on to its tailgate'},
{name:'rock',of:'filisur',title:'Bergüner Stein',say:'Along the rock face, through its gallery and round the last hairpins'},
{name:'snowalp',of:'heusnow',title:'The alp in snow',say:'The first bends of the sledge run, high up in the sun',snow:true},
{name:'snowfid',of:'heusnow',title:'Down to the sawmill',say:'The lower half of the sledge run, through the cold wood',snow:true},
{name:'snowvia',of:'preda',title:'Viaducts in snow',say:'The steepest piece of the run from Preda, round and round among the viaducts',snow:true}].map((r,_,l)=>{const w=r.of&&l.find(q=>q.name===r.of);return w?{...r,...w.heavy?{heavy:true}:{},...w.buses?{buses:true}:{}}:r});
// those with a small picture in the list, assets/ride_<name>.webp (k2/ridepics.py)
export const PICTURED=/^(kueblis|schiers|rueti|heuberg|lapunt|filisur|pany|buchen|lane|alp|fideris|hairpins|lake|viaducts|bergun|rock|heusnow|preda|snowalp|snowfid|snowvia)$/;
// what the browser keeps of a road (told in play.js): every road its own
// and every vehicle its own as well: a road ridden on something else goes by its name with that behind it, kueblis~cruise, wherever times are kept (board.js). on the longboard it is the name alone. v: which vehicle, if not the one the first player has chosen
// what is plain, and so is not named, on a road for sledges (snow) is the Davoser
export const snowy=n=>!!ROADS.find(r=>r.name===n)?.snow;
export const tagged=(n,v=vehicle(0,snowy(n)))=>v===plainOf(snowy(n))?n:n+'~'+v.key,untagged=t=>{const[n,k]=t.split('~');return[n,mount(k,snowy(n))]};
export const keyOf=(n,v)=>'low-sun-best-2-'+n+(n==='kueblis'?'-3':'')+tagged(n,v).slice(n.length);   // the name goes with it: from that comes the time of the year, and so what somebody rides who is not told
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},PICK='low-sun-road';
export const best=n=>read(keyOf(n))?.t;
// the time Nico rides there now: found anew from the best time whenever he has been beaten (goalFor in game.js), and kept. undefined before the first ride
export const goal=n=>read(keyOf(n))?.g;
// the road in whose world a ride lies: itself, or for a short ride the road it is a piece of
export const whole=n=>ROADS.find(r=>r.name===n)?.of||n;
// what stands in a list under a road and its light (first.js): for a short ride under that of its road, and for a road in winter, as long as nothing was made for it alone, under the summer road whose world it has
export const under=(list,n,light)=>{const w=whole(n);return[n,w,...snowy(n)?[ROADS.find(r=>r.name===w)?.from]:[]].map(k=>list[k+'/'+light]).find(x=>x)};
// how many times as long as on the longboard that road takes on what the first player has chosen to ride
export const longer=(n,v=vehicle(0,snowy(n)))=>(LASTS[v.key]?.[n]||LASTS[v.key]?.[whole(n)])?.[2]||1;
// whether a road can be ridden: it is in the list, and neither hidden there because its world is not finished nor too large for this device
export const rides=n=>ROADS.some(r=>r.name===n&&!r.hidden)&&!tooBig(n);
// whether an address may ask for it
export const asks=n=>rides(n)||ROADS.some(r=>r.name===n&&r.trial)&&!tooBig(n);
export const tooBig=n=>LITE&&ROADS.some(r=>r.name===n&&r.heavy);
// the road the start screen opens on: the one the address asks for (#pick=, for browsers that keep nothing), else the one ridden last
export const chosen=pick=>[pick,read(PICK)].find(rides)||ROADS[0].name;
export const remember=n=>{try{localStorage.setItem(PICK,JSON.stringify(n))}catch(e){}};
// back to the start screen, with road n picked, or, as long as it cannot be chosen there, the one from which it forks off or whose piece it is
const out=n=>{for(let m=n;m;){if(rides(m))return m;const r=ROADS.find(r=>r.name===m);m=r?.from||r?.of}return n};
export const back=n=>{n=out(n);remember(n);const h=new URLSearchParams(location.hash.slice(1));h.delete('run');h.set('pick',n);const u=new URL(location);u.hash=h.toString();
  // an address that asks for a road (?run=) would ride it again and again
  if(u.searchParams.has('run'))try{u.searchParams.delete('run');history.replaceState(null,'',u)}catch(e){location.href=u;return}else location.hash=u.hash;location.reload()};
