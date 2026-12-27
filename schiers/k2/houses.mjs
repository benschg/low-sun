// all buildings that are drawn on the road that is built, one row each (walls, town.mjs): for the camera (walls.mjs) and for the paving, which ends where a house stands (sides.mjs)
import {walls} from './town.mjs';import {side} from './base.mjs';import {OFF as NEW,SITE} from './place.mjs';
// as far as the fork, and along the road to Küblis beyond it, the road to Schiers has the houses of that road (base.mjs), so it has its list there as well: Küblis comes first
export const KEEP=NEW?(T=>Array.from({length:T.length/8},(_,i)=>T.slice(i*8,i*8+8)))((await import(SITE+'run-kueblis-walls.js')).default).filter(([x,y])=>side(x/100,y/100)):[];for(const w of KEEP){const[x,y,a,...q]=w.map(v=>v/100);walls.push([x,y,Math.cos(a/100),Math.sin(a/100),...q])}
export {walls};
