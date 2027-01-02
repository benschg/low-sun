// The country, the houses and walls, and the lakes, as far as they are held: nets of triangles that come in pieces. Each piece is a load for itself, with its points, its triangles and a buffer for either on the graphics card, so it can go again without touching the others
// A triangle whose points lie in several pieces counts with its own, which then has copies of the points it lacks. As long as one of them has not come it waits
import {Heap} from './see.js';
export class Net{
  // m: what world.json says of it. make, send: as in scene.js. middle: of the map
  constructor(m,{make,send,VERTEX,INDEX,middle}){Object.assign(this,{m,make,send,VERTEX,INDEX,middle,loads:[],waits:new Map()})}
  // where a point of the whole net lies among those of a load (num: which ones it has, in order), or -1. at: where the last one was found, for the next one is nearly always close by
  static find(num,g,at=0){let a=at,b=at,d=1;if(num[a]===g)return a;if(num[a]<g){while(b<num.length-1&&num[b]<g){a=b;b=Math.min(num.length-1,b+d);d*=2}}else{while(a>0&&num[a]>g){b=a;a=Math.max(0,a-d);d*=2}}while(a<b){const m=a+b>>1;if(num[m]<g)a=m+1;else b=m}return num[a]===g?a:-1}
  // piece i has come. num: which points of the net it brings, V: these, twelve numbers each, T: its triangles, three numbers each, those of the points in the whole net
  *take(i,num,V,T){yield*this.add(i,num,V,T);
    // those of other pieces that have waited for points of this one
    if(num)for(const[j,w]of[...this.waits]){if(j===i)continue;let any=false;for(let k=0,at=0;k<w.length&&!any;k++){const x=Net.find(num,w[k],at);if(x>=0)any=true}if(any){this.waits.delete(j);yield*this.add(j,null,null,w)}yield}}
  wait(i,T){const w=this.waits.get(i);if(!w){this.waits.set(i,T);return}const o=new Uint32Array(w.length+T.length);o.set(w);o.set(T,w.length);this.waits.set(i,o)}
  // a load: the triangles that have all three of their points, with those of them that lie in other loads behind its own
  *add(i,num,V,T){const own=num?num.length:0,I=new Uint32Array(T.length),more=[],here=new Map(),late=[];let n=0,at=0;
    const other=g=>{let x=here.get(g);if(x===undefined){x=-1;for(const l of this.loads)if(l.num){const p=Net.find(l.num,g,l.num.length>>1);if(p>=0){x=own+more.length;more.push([l.V,p]);break}}here.set(g,x)}return x};
    for(let t=0;t<T.length;t+=3){if(!(t%24576)&&t)yield;let ok=true;for(let c=0;c<3;c++){const g=T[t+c];let x=own?Net.find(num,g,at):-1;if(x>=0)at=x;else x=other(g);if(x<0)ok=false;else I[n+c]=x}if(ok)n+=3;else late.push(T[t],T[t+1],T[t+2])}
    if(late.length)this.wait(i,Uint32Array.from(late));if(!own&&!n)return;yield;
    if(more.length){const o=new Float32Array((own+more.length)*12);if(own)o.set(V);more.forEach(([v,p],k)=>o.set(v.subarray(p*12,p*12+12),(own+k)*12));V=o}
    const{make,send,VERTEX,INDEX}=this,l={i,num,V,cut:null};if(n){l.vb=make(V.byteLength,VERTEX);yield*send(l.vb,0,V);l.cut=yield*Heap.make(I.subarray(0,n),V,12,this.middle);l.ib=make(n*4,INDEX);yield*send(l.ib,0,l.cut.index)}this.loads.push(l)}   // points alone are there for others to copy, and not on the card
  // piece i is held no longer
  drop(i){this.waits.delete(i);this.loads=this.loads.filter(l=>{if(l.i!==i)return true;l.vb?.destroy();l.ib?.destroy();return false})}
  any(see){return this.loads.some(l=>l.cut?.any(see))}
  draw(k,see){let n=0;for(const l of this.loads)if(l.cut?.any(see)){k.setVertexBuffer(0,l.vb);k.setIndexBuffer(l.ib,'uint32');n+=l.cut.draw(k,see)}return n}
  near(x0,y0,x1,y1,f){for(const l of this.loads)l.cut?.near(x0,y0,x1,y1,(a,b,c)=>f(l.V,a,b,c))}
}
