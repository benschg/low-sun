const W=await import('/home/claude/schiers/site/world.js');
const which=process.argv[2]||'coast',run=(await import(`/home/claude/schiers/site/run-${which}.js`)).default;W.use(run);const G=await import('/home/claude/schiers/site/game.js');G.begin(run);const{Race}=await import('/home/claude/schiers/site/race.js');
const cnt={};const add=k=>cnt[k]=(cnt[k]||0)+1;
// solo: rides up beside Nico from a chosen place and punches again and again when he is in reach
for(const s0 of[200,400,600,800])for(const off of[1.2,-1.2]){const r=new G.Ride();r.ride=2;r.goal=run.NICO.DEMO;r.reset(...run.START);let n=0;while(r.s<s0&&n++<9000)r.step(1/120,G.autopilot(r));if(r.crash){add('crash before');continue}
  // put him next to Nico
  const m=r.mate;r.s=m.r.s-.6;r.ps=r.s;r.v=m.r.v;r.u=Math.max(-2.6,Math.min(2.6,m.r.u+off*1.1));r.cam.s=r.s-4;let ev=[],down=0,t=0,hits=0,swings=0,own='';for(;t<9&&!down;t+=1/120){const a=G.autopilot(r),d=m.gap,du=m.r.u-r.u;const near=Math.abs(d)<1.1&&Math.abs(du)<1.7;const inp={...a,hit:near};if(!r.crash&&Math.abs(d)<12){inp.steer=Math.max(-1,Math.min(1,(m.r.u-Math.sign(du)*1.05-r.u)*1.4-r.vu*.4));inp.slide=d<-.8&&r.v>11;inp.tuck=d>.6}
    r.step(1/120,inp);for(const e of r.events.splice(0)){if(e[0]==='jab'){ev.push(e[1]+'@'+t.toFixed(1)+(e[1]==='swing'?' ds'+d.toFixed(1)+' du'+du.toFixed(1):''));if(e[1]==='swing')swings++;else hits++;if(e[1]==='down')down=t}if(e[0]==='crash'){own=t.toFixed(1)}}if(r.crash)break}
  add(down?'down':hits?'hit only':'none');const F=m.r.fall;let k=0;for(;k<360;k++)r.step(1/120,G.autopilot(r));console.log(which,s0,off,'swings',swings,'hits',hits,'down',down&&down.toFixed(1),'own crash',own,'Nico',m.r.crash?'lying '+m.r.crash.toFixed(1):'riding','me',r.crash?'down':'riding',ev.slice(0,7).join(' '))}
// two players
for(let q=0;q<4;q++){const R=new Race();R.reset(q);const{a,b}=R;let log=[],t=0;for(;t<8;t+=1/120){const ia=G.autopilot(a),ib=G.autopilot(b);const d=b.s-a.s,du=b.u-a.u;if(Math.abs(d)<1.1&&Math.abs(du)<1.7){(q%2?ia:ib).hit=true}R.step(1/120,ia,ib);for(const[x,n]of[[a,'A'],[b,'B']])for(const e of x.events.splice(0))if(e[0]==='jab'||e[0]==='crash')log.push(n+':'+(e[0]==='jab'?e[1]:'crash'+(x.fall.jab?' by punch':''))+'@'+t.toFixed(1))}console.log('duo',q,log.slice(0,8).join(' '))}
console.log(cnt);
