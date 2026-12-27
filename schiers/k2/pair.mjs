// The road to Schiers and the lane to Rüti are built as one world: both together as one long road (site/twin.js), and the survey that holds both (../../rueti/real/join.py). Whatever of that is not asked by the builder itself stands here
import fs from 'fs';import {SITE,DIR,REAL,OFF,run,second,third} from './place.mjs';
const T=await import(SITE+'twin.js'),J=third.TWIN.JUMP;export const JUMP=OFF?J:0;
// the line of what is built. W: world.js, with the run in use
export const line=W=>{if(!OFF)return new W.Path();const lines=[second,third].map(r=>{W.use(r);return new W.Path()});W.use(run);return T.whole(second,third,...lines).path};
// SLEN: how long the road to Schiers is alone. LANE: from where to where the lane lies in the world (stored metres), RFIN: its finish there
export const LANE=OFF?(W=>{W.use(third);const f=W.FINISH,l=new W.Path().len;W.use(run);return{from:third.TWIN.AT+J,to:l+J,fin:f+J}})(await import(SITE+'world.js')):null;
// a list of the joined survey as the builder goes through it: first everything of the road to Schiers in its old order, with those marked (out) that belong to the lane now, so that they still take their random numbers and everything after them stays as it was; then what is new
export const list=name=>{const read=d=>JSON.parse(fs.readFileSync(d+name));const all=read(DIR);if(!OFF)return all;const old=read(REAL+'schiers/'),key=x=>JSON.stringify(x),here=new Set(all.map(key)),was=new Set(old.map(key));return[...old.map(x=>here.has(key(x))?x:Object.assign(Array.isArray(x)?[...x]:{...x},{out:1})),...all.filter(x=>!was.has(key(x))).map(x=>Object.assign(Array.isArray(x)?[...x]:{...x},{own:1}))]};
// where the rows of a net along the road have to be left open (twin.js). alone: how many rows it would have if the road to Schiers were all
export const open=(path,alone,ds)=>OFF?T.hole(path,alone,ds):null,shut=(gap,r)=>!!gap&&r>=gap[0]&&r<gap[1];
