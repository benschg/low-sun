# falls against houses: every house near the paving of a road gets riders thrown at it. houses.py <game folder> <road> <how many houses> <out>
import sys,threading,json
game,road,n,out=sys.argv[1:5];sys.argv=sys.argv[:1];sys.path.insert(0,game+'/k2');import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start()
JS='''async([n])=>{const W=await import('./world.js'),{project}=await import('./lane.js').catch(()=>({})),wait=ms=>new Promise(r=>setTimeout(r,ms));const g=RIDE.g;g.reset(W.RUN.START?.[0]+200||300,15,0);await wait(300);g.tumble();for(let i=0;i<100&&!window.FA;i++)await wait(50);
 const[F,a]=window.FA,[Q,m,J,bone,wheels,path,at,tools]=a,P0=[m[12],m[13],m[14]],h0=Math.atan2(at.v[0],at.v[1]);
 const T=[...new Set([...W.RUN.WALLS.at.values()].flat())],R=[];let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const mul=(A,B)=>{const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=A[k*4+r]*B[c*4+k];return o};
 const inside=(b,x,y,z)=>{const X=(x-b.x)*b.c+(y-b.y)*b.s,Y=(y-b.y)*b.c-(x-b.x)*b.s;return Math.min(b.w-Math.abs(X),b.l-Math.abs(Y),b.eave+(b.w-Math.abs(X))*b.pitch-z)};
 const near=(x,y)=>{let best=1e9,bs=0;for(let s=5;s<path.len-5;s+=8){const c=path.at(s),d=(c.x-x)**2+(c.y-y)**2;if(d<best){best=d;bs=s}}for(let i=0;i<20;i++){const c=path.at(bs);bs+=.6*((x-c.x)*Math.sin(c.h)+(y-c.y)*Math.cos(c.h))}const c=path.at(bs);return[bs,(x-c.x)*Math.cos(c.h)-(y-c.y)*Math.sin(c.h),c]};
 for(let i=0;i<n;i++){const b=T[Math.floor(rnd()*T.length)],face=Math.floor(rnd()*4),o=face&1?1:-1,lng=face<2,off=2.5+rnd()*2,al=(rnd()-.5)*1.4*(lng?b.l:b.w),X=lng?o*(b.w+off):al,Y=lng?al:o*(b.l+off),x=b.x+X*b.c-Y*b.s,y=b.y+X*b.s+Y*b.c;
  if(T.some(q=>inside(q,x,y,-1e3)>-1.2)||T.some(q=>q!==b&&Math.hypot(q.x-x,q.y-y)<1))continue;const[bs,u,c]=near(x,y);if(bs<10||bs>path.len-10)continue;const L=tools.land?.at(x,y,c.z,{});if(!L)continue;const z=L.z+L.gx*x+L.gy*y;if(z>b.eave-1.5)continue;
  const nx=lng?-o*b.c:o*b.s,ny=lng?-o*b.s:-o*b.c,t=(rnd()-.5)*1.4,dx=nx*Math.cos(t)-ny*Math.sin(t),dy=nx*Math.sin(t)+ny*Math.cos(t),h=Math.atan2(dx,dy),v=8+rnd()*18,d=-(h-h0),C=Math.cos(d),S=Math.sin(d),M=mul([C,S,0,0,-S,C,0,0,0,0,1,0,x,y,z,1],mul([1,0,0,0,0,1,0,0,0,0,1,0,-P0[0],-P0[1],-P0[2],1],m));
  const A={...at,s:bs,u,v:[dx*v,dy*v,0],out:[dy,-dx,0],by:null,car:null};
  const row={x,y,v:+v.toFixed(1),z};for(const w of[0,1]){const f=new F(Q.map(q=>q.slice()),M,J,bone,wheels,path,A,{...tools,walls:w?W.RUN.WALLS:null});let deep=0,fast=0,ms=performance.now();for(let k=1;k<=100;k++){f.to(k*.05);for(const c of f.C){if(c.board)continue;for(const q of f.houses||T.filter(q=>Math.hypot(q.x-f.P[0],q.y-f.P[1])<q.r))deep=Math.max(deep,inside(q,...c.x)+c.r)}fast=Math.max(fast,Math.hypot(...f.V))}
   ms=performance.now()-ms;let end=-9;for(const c of f.C)for(const q of T)if(!c.board)end=Math.max(end,inside(q,...c.x)+c.r);row[w?'new':'old']={deep:+deep.toFixed(2),end:+end.toFixed(2),fast:+fast.toFixed(1),rest:+f.rest.toFixed(2),ms:+ms.toFixed(0),P:f.P.map(q=>+q.toFixed(1)),blows:f.blows.filter(q=>q.on==='house').length,nan:!Number.isFinite(f.P[0]+f.P[1]+f.P[2])}}
  R.push(row)}return[T.length,R]}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':640,'height':360});bad=[]
    g.on('pageerror',lambda e:bad.append(str(e)[:300]))
    def patch(r):
        t=open(game+'/site/main.js').read();a='f.sim=new Fall(Qb,';assert t.count(a)==1;r.fulfill(body=t.replace(a,'f.sim=((...a)=>{window.FA=[Fall,[a[0].map(q=>q.slice()),a[1].slice(),...a.slice(2,4),a[4].map(q=>({...q,p:q.p.slice()})),...a.slice(5)]];return new Fall(...a)})(Qb,'),content_type='text/javascript')
    g.route('**/main.js*',patch);g.goto(f'http://localhost:{s.server_port}/?run={road}');g.wait_for_function('window.RIDE||window.GPUERR',timeout=30000);g.wait_for_timeout(700)
    N,R=g.evaluate(JS,[int(n)]);json.dump(R,open(out+'.json','w'));print(road,'houses',N,'falls',len(R),bad)
    for w in('old','new'):
        q=[r[w] for r in R];print(w,'got in deeper than 10 cm',sum(x['deep']>.1 for x in q),'| lies in a house',sum(x['end']>.1 for x in q),'| deepest',max(x['deep'] for x in q),'| faster than thrown',sum(x['fast']>r['v']*1.1+3 for x,r in zip(q,R)),'| still moving',sum(x['rest']<.9 for x in q),'| nan',sum(x['nan'] for x in q),'| ms per fall',round(sum(x['ms'] for x in q)/len(q)),'| hit a house',sum(x['blows']>0 for x in q))
    b.close()
