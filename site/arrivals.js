// What of a world comes when. A ride begins as soon as there is what one sees from its start; everything else follows while somebody rides, what he will see first comes first. Pieces that nobody will see on his way are not fetched.
// So near the rider everything is always there, unless the line is very slow: then has() says so, and the ride waits (play.js, duo.js). In a race over the network it cannot
import {seen,HEAD} from './pieces.js';import {stored} from './twin.js';
// SOON: what is seen within so many metres comes before the sharp pictures (their ranks: stacks.js), REST: the rest, after most of them. PAST: what is seen only from farther back, which counts again when the ride begins anew. NEVER: from nowhere on these ways. AGAIN: so many ms after it did not arrive a piece is asked for once more
export const SOON=1200;const REST=62,PAST=90,BACK=1e8,NEVER=1e9,AGAIN=5000;
// at most so many pieces are unpacked at once, the most urgent first, and one after the other is put in its place, of whatever world
const ATONCE=3,queue=[];let on=0,row=Promise.resolve();
const next=()=>{while(on<ATONCE&&queue.length){let k=0;for(let i=1;i<queue.length;i++)if(queue[i].rank()<queue[k].rank())k=i;const q=queue.splice(k,1)[0];on++;q.work().then(q.ok,q.no).finally(()=>{on--;next()})}},
  inTurn=(rank,work)=>new Promise((ok,no)=>{queue.push({rank,work,ok,no});next()}),alone=f=>{const p=row.then(f);row=p.catch(()=>{});return p};
export class Arrivals{
  // W: world.json. files: supply.js. path: (i, 'world' or 'light') says where the shape or the light of piece i lies. open: (bytes, i, which) unpacks one. lay: (scene, i, shape, light) puts a piece in its place (scene.js). into: tells which scene, as soon as there is one
  constructor({W,files,path,open,lay}){Object.assign(this,{W,files,path,open,lay});const l=v=>W.pieces.map(()=>v);this.state=l(0);this.rank=l(NEVER);this.in=l(null);this.not=l(-1e9);this.way=new Set();this.scene=new Promise(f=>this.into=f);this.common=W.pieces.findIndex(q=>q.has.all)}   // state: 0 nobody has asked for it, 1 on its way, 2 in its place. way: files that have not come yet. not: when it did not arrive
  // the ways somebody may go: [run file, from which metre, up to which]
  ride(ways){this.ways=seen(this.W,ways,stored);return this}
  // how many metres ahead of the places l (metres) piece i is seen from: 0 where it is seen from there
  far(i,l){let d=NEVER;for(const w of this.ways)for(const s of l){const v=w[i];let a=v.length?BACK:NEVER;for(let j=0;j<v.length;j+=2)if(v[j+1]>s){a=Math.max(0,v[j]-s);break}d=Math.min(d,a)}return d}
  // fetched as soon as it is its turn, and then put in its place. asked for again, the more urgent of the two ranks counts
  ask(i,rank){const both=['world','light'].map(k=>this.path(i,k));if(this.state[i]){if(rank<this.rank[i]-.01){this.rank[i]=rank;for(const p of both)if(this.way.has(p))this.files.ahead(p,rank)}return this.in[i]}
    this.state[i]=1;this.rank[i]=rank;const get=async p=>{this.way.add(p);try{await this.files.ahead(p,rank);return await this.files.take(p,rank)}finally{this.way.delete(p)}};
    // the piece with the shapes of the plants has to be the first
    const come=(async()=>{const b=await Promise.all(both.map(get)),scene=await this.scene;if(i!==this.common)await this.ask(this.common,this.rank[i]);
      await inTurn(()=>this.rank[i],async()=>{const[a,l]=await Promise.all([this.open(b[0],i,'world'),this.open(b[1],i,'light')]);await alone(()=>this.lay(scene,i,a,l))});this.state[i]=2})();
    come.catch(()=>{this.state[i]=0;this.not[i]=performance.now()});return this.in[i]=come}
  // everything that is seen between two metres
  over(a,b,rank=-1){return Promise.all(this.W.pieces.map((_,i)=>this.far(i,[a])<=b-a?this.ask(i,rank):0))}
  // all there is, even what nobody sees. only for tests
  all(){return Promise.all(this.W.pieces.map((_,i)=>this.ask(i,-1)))}
  // the riders have got to these metres. called a few times a second
  at(l){const now=performance.now();this.W.pieces.forEach((_,i)=>{if(this.state[i]>1||now-this.not[i]<AGAIN)return;const d=this.far(i,l);if(d<NEVER)this.ask(i,d<=HEAD?-1:d<SOON?5+d/SOON*4:d<BACK?REST+d/1e4:PAST).catch(e=>console.warn(e.message))})}
  // whether everything that is seen from there, and from a little farther on, is in its place
  has(l){return this.state.every((q,i)=>q>1||this.far(i,l)>HEAD)}
}
