// What the page still has to fetch, the most urgent first. Whoever needs a file says how urgent it is (rank, the smaller the sooner): below 0 the ride waits for it, everything else comes while somebody rides.
// Of the first MANY are on their way at once, of what a ride will wait for as soon as somebody presses Ride (below NEXT) SOME, of the others only FEW, so that they are not in the way when something urgent comes up.
const MANY=8,SOME=6,FEW=3;
const NEXT=5,LATER=10;   // LATER: from here on it is only about how sharp everything looks (stacks.js)
export class Supply{
  // log: what has come, for whoever wants to know (k2/total.py): [path, how urgent it was, how much, from when until when in milliseconds]
  // bytes: (path, more, stop) fetches a file and hands back what is in it. more: is told of every bit that comes in, and how much it will be. stop: a signal to break off. tell: hears of the bits the ride waits for
  constructor(bytes,tell){this.bytes=bytes;this.tell=tell;this.m=new Map();this.l=[];this.on=0;this.going=new Set();this.log=[]}
  // fetched as soon as it is its turn, and kept until somebody takes it. asked for again, the more urgent of the two ranks counts
  ahead(p,rank=0){let q=this.m.get(p);if(q){if(rank<q.rank){if(rank<0&&q.rank>=0)this.tell(q.got);q.rank=rank;this.next()}return q.come}
    q={p,rank,got:0};q.come=new Promise((ok,no)=>{q.ok=ok;q.no=no});q.come.catch(()=>{});this.m.set(p,q);this.l.push(q);this.next();return q.come}
  // for one who wants it now, and has it alone from then on
  take(p,rank=-1){const c=this.ahead(p,rank);this.m.delete(p);return c}
  // whether anything as urgent as that is still to come
  busy(rank){return this.l.some(q=>q.rank<=rank)||[...this.going].some(q=>q.rank<=rank)}
  // now a ride begins. what is not under way yet and nobody has taken is not fetched after all, and of what is under way the rest is broken off that no ride waits for, unless most of it is there: it would only be in the way
  clear(){this.l=this.l.filter(q=>this.m.get(q.p)!==q||!this.m.delete(q.p));for(const q of this.going)if(q.rank>=LATER&&this.m.get(q.p)===q&&!(q.got>.7*q.size)){this.m.delete(q.p);q.stop.abort()}}
  // nobody will want these: what has come is thrown away as well. what is under way comes, and is thrown away the next time
  drop(l){const s=new Set(l);this.l=this.l.filter(q=>!s.has(q.p)||this.m.get(q.p)!==q);for(const p of l)if(!this.m.get(p)?.way)this.m.delete(p)}
  // wait: nothing new is begun, except what the ride waits for
  next(){while(this.l.length){let i=0;for(let j=1;j<this.l.length;j++)if(this.l[j].rank<this.l[i].rank)i=j;const q=this.l[i];if(this.on>=(q.rank<0?MANY:q.rank<NEXT?SOME:FEW)||this.wait&&q.rank>=0)return;
    this.l.splice(i,1);this.on++;this.going.add(q);q.way=true;q.stop=new AbortController();const t0=performance.now();this.bytes(q.p,(n,size)=>{q.got+=n;q.size=size||0;if(q.rank<0)this.tell(n)},q.stop.signal).then(q.ok,q.no)
      .finally(()=>{this.on--;this.going.delete(q);q.way=false;if(!q.stop.signal.aborted)this.log.push([q.p,q.rank,q.got,t0|0,performance.now()|0]);this.next()})}}
}
