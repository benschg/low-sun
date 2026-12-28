// a finished world, put together from its pieces, for the checks (holes.mjs, poke.mjs, sight.mjs). WORLD=folder/: another than the one in site/. the last word that is the name of a road says which one, without a name it is Küblis
import fs from 'fs';import {SITE,NAME,run} from './place.mjs';import {world} from './pack.mjs';
export const W=await import(SITE+'world.js');W.use(run);import {line,open} from './pair.mjs';export const path=line(W),d=process.env.WORLD||SITE+run.dir,ask=process.argv.slice(2).filter(a=>a!==NAME),A=Object.fromEntries(ask.filter(a=>a.includes('=')).map(a=>a.split('=')));
const{J,raw}=world(d,fs.readdirSync(d).find(l=>fs.existsSync(`${d}${l}/light.json`)));export{J};   // in any of its lights
// a net: twelve numbers a point (place, slope, four of its own, light), and its triangles or, for the strips along the road, its rows and columns
// rows between which nothing is laid (gap) have no place here, so that whoever goes through all of them finds no triangle there
export const net=k=>{const m=J.mesh[k],F=new Float32Array(raw.buffer,raw.byteOffset+m.off,m.n*12),g=m.grid?.gap;if(g)F.fill(NaN,(g[0]+1)*m.grid.cols*12,g[1]*m.grid.cols*12);return{F,I:m.ni?new Uint32Array(raw.buffer,raw.byteOffset+m.ioff,m.ni):null,grid:m.grid,n:m.n}},plants=k=>new Float32Array(raw.buffer,raw.byteOffset+J.inst[k].off,J.inst[k].n*7);
