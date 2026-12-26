// proves that the two roads from Tratza are one and the same as far as the fork: node same.mjs
const S='/home/claude/schiers/site/',W=await import(S+'world.js'),A=(await import(S+'run-kueblis.js')).default,M=await import(S+'run-schiers.js'),B=M.default;
W.use(A);const a=new W.Path(),pa=W.profile;W.use(B);const b=new W.Path();let worst={},from=null,wide=null;
for(let s=0;s<=M.FORK+40;s+=.25){const p=a.at(s),q=b.at(s);for(const k of['x','y','z','h','k','g']){const d=Math.abs(p[k]-q[k]);if(s<=M.FORK)worst[k]=Math.max(worst[k]||0,d);else if(d>1e-9&&from===null)from=s}const w=Math.abs(A.HALF(s)-B.HALF(s));if(s<=2200)worst.half=Math.max(worst.half||0,w);if(w>1e-9&&wide===null)wide=s}
console.log('greatest difference up to s='+M.FORK,JSON.stringify(worst));console.log('line and height differ from s='+from,'width from s='+wide);
for(const s of[2200,2204,2210,2216,2222,2228,2234,2240,2250,2260]){const p=a.at(s),q=b.at(s);console.log(s,'x,y,z',[q.x,q.y,q.z].map(v=>v.toFixed(2)).join(' '),'R',(1/q.k).toFixed(1),'half',B.HALF(s).toFixed(2),'| the road to Küblis: half',A.HALF(s).toFixed(2),'apart',Math.hypot(p.x-q.x,p.y-q.y).toFixed(2),'height',(q.z-p.z).toFixed(2))}
console.log('length',b.len,'finish',W.FINISH,'falls',(b.at(75).z-b.at(W.FINISH).z).toFixed(0),'m');
