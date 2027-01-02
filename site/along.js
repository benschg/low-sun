// The things that stand along a road, of one kind, as far as they are held: plants, stones, posts. One list in the order of the road, and where in it each four metres of road begin (bins), so that a stretch of road is a stretch of the list. Where not all of the road is held only what is has a place in it, and the list is packed anew when a stretch comes or goes
// raw: seven numbers for each, ball: a ball round each (see.js), which counts as far below the ground until the thing is there
import {See} from './see.js';
export class Along{
  // q: what world.json says of the kind, with its bins for the whole road. units: how many stretches there are, per: how many times four metres each is long. all: everything has its place from the start
  // to: who draws from it (raw, ball and bins are put there): the kind itself, and sometimes a second list of copies, one for one (the rim of the road, scene.js)
  constructor(q,units,per,all,to){Object.assign(this,{q,units,per,all,to,on:new Uint8Array(units).fill(all?1:0)});this.first=Array.from(this.on,(x,u)=>x?this.of(u):0);for(const l of to)Object.assign(l,{raw:new Uint32Array(all?q.n*7:0),ball:See.none(all?q.n:0),bins:all?q.bins:q.bins.map(()=>0)})}
  // the first thing of stretch u in the list of the world. at: in this one
  of(u){const{q:{n,bins},units,per}=this;return u>=units?n:u?bins[Math.min(bins.length-1,u*per)]:0}
  at(u){return this.first[u]}
  // from now on the stretches are held for which f says so. what stays keeps what it has
  hold(f){const{units,per,q}=this,on=this.on.map((_,u)=>f(u)?1:0);if(on.every((x,u)=>x===this.on[u]))return;const first=[],old=[];let n=0;for(let u=0;u<units;u++){const m=on[u]?this.of(u+1)-this.of(u):0;if(m&&this.on[u]){const o=old.at(-1),a=this.first[u];if(o&&o[1]===a&&o[2]+o[1]-o[0]===n)o[1]+=m;else old.push([a,a+m,n])}first.push(n);n+=m}   // old: [from, to, its new place]
    const bins=q.bins.map((x,b)=>{const u=Math.min(units-1,Math.floor(b/per));return first[u]+(on[u]?x-this.of(u):0)});
    for(const l of this.to){const{raw,ball}=l;l.raw=new Uint32Array(n*7);l.ball=See.none(n);l.bins=bins;for(const[a,b,c]of old){l.raw.set(raw.subarray(a*7,b*7),c*7);l.ball.set(ball.subarray(a*4,b*4),c*4)}}
    Object.assign(this,{on,first})}
}
