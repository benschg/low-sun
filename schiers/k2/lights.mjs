// the lights a road can be built with: node build.mjs [quick] [schiers] light=morning. without a name it is the evening the worlds were made for, whose numbers stand in land.mjs
// a light is where the sun stands, how strong and of what colour it is, and the sky without it as a table: 256 bearings of this world, 64 heights from the zenith down, their steps as the root of the height. sky-<name>.jpg is what the game lays over that table for the eye. the clouds of the morning come from a photograph by the owner, of which only sky is left, and are carried on round the horizon
import fs from 'fs';
const NAME=(process.argv.find(a=>a.startsWith('light='))||'').slice(6),dir=new URL('./',import.meta.url).pathname;
// E: what of the sun reaches a surface that faces it
const SUNS={morning:{E:[12.4,6.75,3.05]}};
const read=n=>{const J=JSON.parse(fs.readFileSync(dir+`sky-${n}.json`)),b=fs.readFileSync(dir+`sky-${n}.f32`),T=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),w=256,h=64,A=2*Math.PI;
  return{name:n,sun:J.sun,sunE:SUNS[n].E,Es:J.Es,sky(d){const e=Math.asin(Math.max(0,Math.min(1,d[2]))),f=((Math.atan2(d[0],d[1])/A+1)%1)*w-.5,g=Math.max(0,Math.min(h-1.001,h*(1-Math.sqrt(e/(Math.PI/2)))-.5)),i=Math.floor(f),j=Math.floor(g),u=f-i,v=g-j,a=((i+w)%w)*3,b_=((i+1)%w)*3,r=j*w*3;return[0,1,2].map(k=>(T[r+a+k]*(1-u)+T[r+b_+k]*u)*(1-v)+(T[r+w*3+a+k]*(1-u)+T[r+w*3+b_+k]*u)*v)}}};
export const LT=NAME?read(NAME):null;
