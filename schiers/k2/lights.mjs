// the light a road is built with: node build.mjs [quick] [schiers] light=morning. without a name it is the evening the worlds were made for, whose numbers stand in land.mjs
// what a light is made of stands in site/lights.js, one line for each road. here it becomes what the builder reckons with: where the sun stands in this world, how strong it is, and the sky without it as light from every direction
// the sky of a photograph is a table: 256 bearings of this world, 64 heights from the zenith down, their steps as the root of the height. sky-<name>.jpg is what the game lays over that table for the eye. the clouds of the morning come from a photograph by the owner, of which only sky is left, and are carried on round the horizon
import fs from 'fs';import {NAME as ROAD} from './place.mjs';import {LIGHTS} from '../site/lights.js';
const NAME=(process.argv.find(a=>a.startsWith('light='))||'').slice(6),dir=new URL('./',import.meta.url).pathname,D=Math.PI/180,TURN=119,lum=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722;
const table=n=>{const b=fs.readFileSync(dir+`sky-${n}.f32`),T=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),w=256,h=64,A=2*Math.PI;
  return d=>{const e=Math.asin(Math.max(0,Math.min(1,d[2]))),f=((Math.atan2(d[0],d[1])/A+1)%1)*w-.5,g=Math.max(0,Math.min(h-1.001,h*(1-Math.sqrt(e/(Math.PI/2)))-.5)),i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,a=((i+w)%w)*3,b_=((i+1)%w)*3,r=j*w*3;return[0,1,2].map(k=>(T[r+a+k]*(1-u)+T[r+b_+k]*u)*(1-v)+(T[r+w*3+a+k]*(1-u)+T[r+w*3+b_+k]*u)*v)}};
// shade: what the sky gives is brighter by fill, and what little gets to a dark place grows more than what lies in the open, up to cap times
const shade=([fill,p,cap],Es)=>c=>{const k=fill*Math.min(cap,Math.max(1e-3,Math.min(1,lum(c)/lum(Es)))**-p);return c.map(v=>v*k)};
const make=n=>{const o=LIGHTS[ROAD]?.[n];if(!o)throw new Error(`site/lights.js has no light "${n}" for the road ${ROAD}`);if(!o.sun)return null;const[a,e]=o.sun,z=(a+TURN)*D,c=Math.cos(e*D),sky=o.table?table(o.table):null,Es=sky?JSON.parse(fs.readFileSync(dir+`sky-${o.table}.json`)).Es:o.Es;
  return{name:n,sun:[Math.sin(z)*c,Math.cos(z)*c,Math.sin(e*D)],sunE:o.E,Es,sky,fill:o.shade[0],shade:shade(o.shade,Es)}};
export const LT=NAME?make(NAME):null,LIGHT=NAME||'evening';
// a road whose evening gets brighter shade on its way (from: between which metres it grows to that). path: its line, Es: the light of the sky. every place takes it from the road round about, what is near counts most, so that it changes nowhere at a line, not even between two bends. far off, and as far as the ways are shared, nothing changes at all
const o=!LT&&LIGHTS[ROAD]?.[LIGHT];
export const lift=o?.from?(path,Es)=>{const[a,b]=o.from,P=[],bright=shade(o.shade,Es),G=20,Q=new Map(),sm=x=>(x=Math.min(1,Math.max(0,x)))*x*(3-2*x);for(let s=0;s<path.len;s+=10){if(path.gap&&s>=path.gap[0]&&s<path.gap[1])continue;const p=path.at(s);P.push([p.x,p.y,sm((s-a)/(b-a))])}
  const node=(i,j)=>{const k=i*1e5+j;let v=Q.get(k);if(v===undefined){let w=0,t=0,m=1e9;for(const[x,y,g]of P){const d=(x-i*G)**2+(y-j*G)**2,q=1/(d+400)**2;w+=q;t+=q*g;m=Math.min(m,d)}Q.set(k,v=Math.max(0,t/w-.02)/.98*sm((900-Math.sqrt(m))/500))}return v};
  const at=(x,y)=>{const f=x/G,g=y/G,i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j;return(node(i,j)*(1-u)+node(i+1,j)*u)*(1-v)+(node(i,j+1)*(1-u)+node(i+1,j+1)*u)*v};
  return{at,fill:(x,y)=>1+(o.shade[0]-1)*at(x,y),shade(c,x,y){const t=at(x,y);if(!t)return c;const k=bright(c);return c.map((v,i)=>v+(k[i]-v)*t)}}}:null;
