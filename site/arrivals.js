// What of a world comes when. A ride begins as soon as there is what one sees from its start; everything else follows while somebody rides, what he will see first comes first. Pieces that nobody will see on his way are not fetched.
// So near the rider everything is always there, unless the line is very slow: then has() says so, and the ride waits (play.js, duo.js). In a race over the network it cannot
// On a phone a long road does not fit into the memory (few). There the files come in the same order, but as they lie on the line, which is a fifth of the room, and only what is seen within AHEAD metres is unpacked and put in its place. What nobody sees any more, from BEHIND metres back on, is taken out again.
// The files stay in memory until the page is left: so nothing is fetched twice, and nobody waits for the net because of something that was there before. What a ride begins with stays in its place, so he can start over at once
import {seen,HEAD} from './pieces.js';import {stored} from './twin.js';
// SOON: what is seen within so many metres comes before the sharp pictures (their ranks: stacks.js), REST: the rest, after most of them. PAST: what is seen only from farther back, which counts again when the ride begins anew. NEVER: from nowhere on these ways. AGAIN: so many ms after it did not arrive a piece is asked for once more. LEEWAY: a piece goes only when it is seen from so much farther ahead than where it came
export const SOON=1200;const AHEAD=400,BEHIND=150,LEEWAY=100,REST=62,PAST=90,BACK=1e8,NEVER=1e9,AGAIN=5000;
// at most so many pieces are unpacked at once (fewer where memory is short), the most urgent first, and one after the other is put in its place, of whatever world
const ATONCE=3,queue=[];let most=ATONCE,on=0,row=Promise.resolve();
const next=()=>{while(on<most&&queue.length){let k=0;for(let i=1;i<queue.length;i++)if(queue[i].rank()<queue[k].rank())k=i;const q=queue.splice(k,1)[0];on++;q.work().then(q.ok,q.no).finally(()=>{on--;next()})}},
  inTurn=(rank,work)=>new Promise((ok,no)=>{queue.push({rank,work,ok,no});next()}),alone=f=>{const p=row.then(f);row=p.catch(()=>{});return p};
export class Arrivals{
  // W: world.json. files: supply.js. path: (i, 'world' or 'light') says where the shape or the light of piece i lies. open: (bytes, i, which) unpacks one. lay: (scene, i, shape, light) puts a piece in its place (scene.js). into: tells which scene, as soon as there is one. few: what to call to take a piece out again, (scene, i), or nothing where all of them stay
  constructor({W,files,path,open,lay,few}){Object.assign(this,{W,files,path,open,lay,few});if(few)most=2;const l=v=>W.pieces.map(()=>v);this.state=l(0);this.rank=l(NEVER);this.in=l(null);this.got=l(null);this.not=l(-1e9);this.way=new Set();this.scene=new Promise(f=>this.into=f);this.common=W.pieces.findIndex(q=>q.has.all)}   // state: 0 nobody has asked for it, 1 on its way, 2 in its place. got: its two files. way: those that have not come yet. not: when it did not arrive
  // the ways somebody may go: [run file, from which metre, up to which]
  ride(ways){this.ways=seen(this.W,ways,stored);const a=ways.map(w=>w[1]);this.stays=this.W.pieces.map((_,i)=>i===this.common||this.far(i,a)<=HEAD);return this}
  // how many metres ahead of the places l (metres) piece i is seen from: 0 where it is seen from there
  far(i,l){let d=NEVER;for(const w of this.ways)for(const s of l){const v=w[i];let a=v.length?BACK:NEVER;for(let j=0;j<v.length;j+=2)if(v[j+1]>s){a=Math.max(0,v[j]-s);break}d=Math.min(d,a)}return d}
  // its files, fetched as soon as it is their turn. asked for again, the more urgent of the two ranks counts
  files_(i,rank){const both=['world','light'].map(k=>this.path(i,k));if(this.got[i]){if(rank<this.rank[i]-.01){this.rank[i]=rank;for(const p of both)if(this.way.has(p))this.files.ahead(p,rank)}return this.got[i]}
    this.rank[i]=rank;const get=async p=>{this.way.add(p);try{await this.files.ahead(p,rank);return await this.files.take(p,rank)}finally{this.way.delete(p)}},q=this.got[i]=Promise.all(both.map(get));q.catch(()=>{this.got[i]=null;this.not[i]=performance.now()});return q}
  // fetched, and then put in its place
  ask(i,rank){const files=this.files_(i,rank);if(this.state[i])return this.in[i];this.state[i]=1;
    // the piece with the shapes of the plants has to be the first
    const come=(async()=>{const b=await files,scene=await this.scene;if(i!==this.common)await this.ask(this.common,this.rank[i]);
      await inTurn(()=>this.rank[i],async()=>{const[a,l]=await Promise.all([this.open(b[0],i,'world'),this.open(b[1],i,'light')]);await alone(()=>this.lay(scene,i,a,l))});this.state[i]=2;if(!this.few)this.got[i]=[]})();
    come.catch(()=>{this.state[i]=0;this.got[i]=null;this.not[i]=performance.now()});return this.in[i]=come}
  // taken out again. asked for once more it comes back from its files, and only after it has gone
  go(i){this.state[i]=0;this.rank[i]=NEVER;alone(async()=>this.few(await this.scene,i)).catch(e=>console.warn(e.message))}
  // everything that is seen between two metres
  over(a,b,rank=-1){return Promise.all(this.W.pieces.map((_,i)=>this.far(i,[a])<=b-a?this.ask(i,rank):0))}
  // all there is, even what nobody sees. only for tests
  all(){return Promise.all(this.W.pieces.map((_,i)=>this.ask(i,-1)))}
  // the riders have got to these metres. called a few times a second. more: the metres of those who have no picture here, but fall on the same ground
  at(l,more=[]){const{few,stays}=this,now=performance.now(),back=few&&[...l,...l.map(s=>s-BEHIND)];this.W.pieces.forEach((_,i)=>{const on=this.state[i]>1;if(on&&!few||now-this.not[i]<AGAIN)return;
    const d=this.far(i,l),other=few&&this.far(i,more)<=HEAD,near=other||stays[i]?0:few?this.far(i,back):d;if(on){if(near>AHEAD+LEEWAY)this.go(i);return}
    const rank=d<=HEAD||other?-1:d<SOON?5+d/SOON*4:near<=AHEAD?9:d<BACK?REST+d/1e4:PAST;if(few?near<=AHEAD:d<NEVER)this.ask(i,rank).catch(e=>console.warn(e.message));else if(d<NEVER)this.files_(i,rank).catch(()=>{})})}
  // whether everything that is seen from there, and from a little farther on, is in its place
  has(l){return this.state.every((q,i)=>q>1||this.far(i,l)>HEAD)}
}
