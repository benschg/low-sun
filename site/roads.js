// The roads, all of them open from the first visit. name: its run file (run-<name>.js). title, say: how the start screen calls it and what it is like to ride
// own: the files that lie in the road's own folder although a file of that name is in assets/ too, or that are its world
// hidden: a road whose world is not finished: it can only be looked at on the start screen (?roads=all), and ridden with ?run=<name>. from: the road it forks off from, where back() leads as long as it is hidden
// heavy: a road too large for a phone or a tablet (lite.js), whose browser would close the page. there it can be looked at on the start screen, and not ridden (k2/phonemem.py)
// The order is the one a new player should take them in: the first is the one the start screen opens on
import {LITE} from './lite.js';
export const ROADS=[{name:'kueblis',title:'Küblis',say:'The real road from Tratza down through Pany and Luzein, metre for metre',apart:true,own:/^(world|probes|t[an]_6\.|p[dn]_(7|9|11|19|2\d|30)\.|(withered_grass|dry_ground_rocks|cliff_side|rock_face_03)_)/},{name:'schiers',title:'Schiers',say:'The other way down from Tratza, by way of Buchen and Lunden',from:'kueblis',own:/^(world|probes)/},{name:'rueti',title:'Rüti',say:'The short way down from Tratza: by way of Buchen, then a narrow lane',from:'kueblis',own:/^(world|probes)/},{name:'heuberg',title:'Heuberge',say:'The real road from the Fideriser Heuberge, 2000 m, down through Fideris to its station',own:/^(world|probes|p[dn]_(19|2\d|3[01])\.)/},{name:'lapunt',title:'Albula – La Punt',say:'The south side of the Albula pass, 2301 m, down to La Punt in the Engadin',own:/^(world|probes|p[dn]_(19|2\d|3[01])\.)/},{name:'filisur',title:'Albula – Filisur',say:'From the pass by Preda and Bergün, under the viaducts of the railway',own:/^(world|probes|p[dn]_(19|[23]\d|4[0-6])\.)/,heavy:true}];
// what the browser keeps of a road (told in play.js): every road its own
export const keyOf=n=>'low-sun-best-2-'+n+(n==='kueblis'?'-3':'');
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},PICK='low-sun-road';
export const best=n=>read(keyOf(n))?.t;
// the time Nico rides there now: found anew from the best time whenever he has been beaten (goalFor in game.js), and kept. undefined before the first ride
export const goal=n=>read(keyOf(n))?.g;
// whether a road can be ridden: it is in the list, and neither hidden there because its world is not finished nor too large for this device
export const rides=n=>ROADS.some(r=>r.name===n&&!r.hidden)&&!tooBig(n);
export const tooBig=n=>LITE&&ROADS.some(r=>r.name===n&&r.heavy);
// the road the start screen opens on: the one the address asks for (#pick=, for browsers that keep nothing), else the one ridden last
export const chosen=pick=>[pick,read(PICK)].find(rides)||ROADS[0].name;
export const remember=n=>{try{localStorage.setItem(PICK,JSON.stringify(n))}catch(e){}};
// back to the start screen, with road n picked, or, as long as it cannot be chosen there, the one from which it forks off
export const back=n=>{n=rides(n)?n:ROADS.find(r=>r.name===n)?.from||n;remember(n);const h=new URLSearchParams(location.hash.slice(1));h.delete('run');h.set('pick',n);location.hash=h.toString();location.reload()};
