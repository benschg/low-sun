// the ladder without a graphics card: node k2/laddertest.mjs. a made-up card that takes so many ms a picture on each rung
import {Ladder} from '../site/ladder.js';
let bad=0;const ok=(what,yes,more='')=>{if(!yes)bad++;console.log(yes?'  right':'  WRONG',what,more)};
// cost(rung,t): ms. gives back the rung at each second and how often it changed
const run=(L,rate,hz,secs,cost)=>{const p=1/hz;let t=0,n=0,rates=0,late=0,all=0;const at=[];while(t<secs){const ms=cost(L.at,t)*(.95+.1*Math.random())/1e3,real=Math.max(Math.ceil(1/rate/p-.01),Math.ceil(ms/p-1e-9))*p;t+=real;all++;if(real>1/rate+p*.5)late++;const d=L.tick(real,rate,p);if(d==='rate')rates++;else if(d)n++;at[Math.floor(t)]=L.at}return{at,n,rates,late:late/all}};
const C=[30,26,22,18,14,11,9,7];
{const L=new Ladder(8,0),r=run(L,60,60,20,k=>C[k]);ok('60 on a slow card: finds the first rung that is fast enough',L.at===4||L.at===3,r.at.join(' '))}
{const L=new Ladder(8,0),r=run(L,60,60,600,k=>C[k]);ok('ten minutes: it tries less and less often',r.n<26&&r.late<.05,`${r.n} changes, ${(r.late*100).toFixed(1)} % late`)}
{const L=new Ladder(8,7),r=run(L,60,60,60,()=>5);ok('a fast card climbs to the top',L.at===0,r.at.join(' '))}
{const L=new Ladder(8,0),r=run(L,30,60,60,k=>C[k]);ok('30 on the same card: nothing is taken out',L.at===0&&r.n===0)}
{const L=new Ladder(8,2),r=run(L,60,60,120,(k,t)=>t>30&&t<60?C[k]*1.5:C[k]*.6);ok('a hard stretch: down, and up again afterwards to the last rung that holds',Math.max(...r.at.slice(30,60))>Math.max(...r.at.slice(20,30))&&L.at===1,r.at.filter((_,i)=>i%4===0).join(' '))}
{const L=new Ladder(8,0),r=run(L,120,120,30,k=>C[k]*2);ok('120, too much even at the lowest: says so',r.rates>0)}
{const L=new Ladder(8,0);let n=0;for(let i=0;i<3600;i++)if(L.tick(i%240===0?.09:1/60,60,1/60))n++;ok('one long picture every four seconds changes nothing',n===0)}
process.exit(bad?1:0);
