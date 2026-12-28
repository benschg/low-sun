// What the page still has to fetch, the most urgent first. Whoever needs a file says how urgent it is (rank, the smaller the sooner): below 0 the ride waits for it, everything else comes while somebody rides.
// Of the first MANY are on their way at once, of the others only FEW, so that they are not in the way when something urgent comes up.
const MANY=8,FEW=3;
export class Supply{
  // log: what has come, for whoever wants to know (k2/total.py): [path, how urgent it was, how much, from when until when in milliseconds]
  // bytes: (path, more) fetches a file and hands back what is in it. more: is told of every bit that comes in. tell: hears of the bits the ride waits for
  constructor(bytes,tell){this.bytes=bytes;this.tell=tell;this.m=new Map();this.l=[];this.on=0;this.log=[]}
  // fetched as soon as it is its turn, and kept until somebody takes it. asked for again, the more urgent of the two ranks counts
  ahead(p,rank=0){let q=this.m.get(p);if(q){if(rank<q.rank){if(rank<0&&q.rank>=0)this.tell(q.got);q.rank=rank;this.next()}return q.come}
    q={p,rank,got:0};q.come=new Promise((ok,no)=>{q.ok=ok;q.no=no});q.come.catch(()=>{});this.m.set(p,q);this.l.push(q);this.next();return q.come}
  // for one who wants it now, and has it alone from then on
  take(p,rank=-1){const c=this.ahead(p,rank);this.m.delete(p);return c}
  // what is not under way yet and nobody has taken is not fetched after all
  clear(){this.l=this.l.filter(q=>this.m.get(q.p)!==q||!this.m.delete(q.p))}
  // nobody will want these: what has come is thrown away as well. what is under way comes, and is thrown away the next time
  drop(l){const s=new Set(l);this.l=this.l.filter(q=>!s.has(q.p)||this.m.get(q.p)!==q);for(const p of l)if(!this.m.get(p)?.way)this.m.delete(p)}
  // wait: nothing new is begun, except what the ride waits for
  next(){while(this.l.length){let i=0;for(let j=1;j<this.l.length;j++)if(this.l[j].rank<this.l[i].rank)i=j;const q=this.l[i];if(this.on>=(q.rank<0?MANY:FEW)||this.wait&&q.rank>=0)return;
    this.l.splice(i,1);this.on++;q.way=true;const t0=performance.now();this.bytes(q.p,n=>{q.got+=n;if(q.rank<0)this.tell(n)}).then(q.ok,q.no)
      .finally(()=>{this.on--;q.way=false;this.log.push([q.p,q.rank,q.got,t0|0,performance.now()|0]);this.next()})}}
}
