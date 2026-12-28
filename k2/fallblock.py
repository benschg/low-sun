# falls against the blocks beside a road (RUN.TRUNKS, the names that begin with fall): riders are thrown at those that lie 3 to 25 m from it. fallblock.py <game folder> <road> <how many falls> <out>
# it has to say: nobody lies in a stone, nobody gets faster by it, no number that is none
import sys,threading,json
game,road,n,out=sys.argv[1:5];sys.argv=sys.argv[:1];sys.path.insert(0,game+'/k2');import serve
from playwright.sync_api import sync_playwright
s=serve.server(0,out+'.db');threading.Thread(target=s.serve_forever,daemon=True).start()
JS='''async([n])=>{const W=await import('./world.js'),wait=ms=>new Promise(r=>setTimeout(r,ms));const g=RIDE.g;g.reset(W.RUN.START?.[0]+200||300,15,0);await wait(300);g.tumble();for(let i=0;i<100&&!window.FA;i++)await wait(50);
 const[F,a]=window.FA,[Q,m,J,bone,wheels,path,at,tools]=a,P0=[m[12],m[13],m[14]],h0=Math.atan2(at.v[0],at.v[1]),R=[];let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const mul=(A,B)=>{const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=A[k*4+r]*B[c*4+k];return o};
 const all=tools.things||[],P=[];for(let s=5;s<path.len-5;s+=6){const c=path.at(s);P.push([c.x,c.y,s])}const cell=new Map();for(const p of P){const k=Math.floor(p[0]/30)+','+Math.floor(p[1]/30);cell.has(k)?cell.get(k).push(p):cell.set(k,[p])}
 const near=(x,y)=>{let b=1e9,bs=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of cell.get((Math.floor(x/30)+i)+','+(Math.floor(y/30)+j))||[]){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<b){b=d;bs=p[2]}}if(b>900)return null;for(let i=0;i<20;i++){const c=path.at(bs);bs+=.6*((x-c.x)*Math.sin(c.h)+(y-c.y)*Math.cos(c.h))}const c=path.at(bs);return[bs,(x-c.x)*Math.cos(c.h)-(y-c.y)*Math.sin(c.h),c]};
 const T=all.filter(t=>/^fall/.test(t[5])).filter(t=>{const q=near(t[0],t[1]);return q&&Math.abs(q[1])>3&&Math.abs(q[1])<25});let tries=0;
 while(R.length<n&&tries++<n*20&&T.length){const b=T[Math.floor(rnd()*T.length)],t=rnd()*2*Math.PI,off=b[2]+2+rnd()*2,x=b[0]+Math.cos(t)*off,y=b[1]+Math.sin(t)*off;if(all.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+.8))continue;const nq=near(x,y);if(!nq)continue;const[bs,u,c]=nq;if(bs<10||bs>path.len-10)continue;const L=tools.land?.at(x,y,c.z,{});if(!L)continue;const z=L.z+L.gx*x+L.gy*y;if(!Number.isFinite(z)||z>b[3])continue;
  const w=(rnd()-.5)*.5,dx=-Math.cos(t+w),dy=-Math.sin(t+w),h=Math.atan2(dx,dy),v=8+rnd()*18,d=-(h-h0),C=Math.cos(d),S=Math.sin(d),M=mul([C,S,0,0,-S,C,0,0,0,0,1,0,x,y,z,1],mul([1,0,0,0,0,1,0,0,0,0,1,0,-P0[0],-P0[1],-P0[2],1],m));
  const f=new F(Q.map(q=>q.slice()),M,J,bone,wheels,path,{...at,s:bs,u,v:[dx*v,dy*v,0],out:[dy,-dx,0],by:null,car:null},{...tools});let fast=0,ms=performance.now();for(let k=1;k<=120;k++){f.to(k*.05);fast=Math.max(fast,Math.hypot(...f.V))}ms=performance.now()-ms;
  // how deep a part of him lies in a stone at the end: from its side and from its top
  let end=-9;for(const c of f.C)if(!c.board)for(const q of T)if(Math.hypot(q[0]-c.x[0],q[1]-c.x[1])<q[2]+1)end=Math.max(end,Math.min(q[2]-Math.hypot(q[0]-c.x[0],q[1]-c.x[1]),q[3]-c.x[2])+c.r);
  R.push({s:+bs.toFixed(0),u:+u.toFixed(1),r:+b[2].toFixed(2),k:b[5],v:+v.toFixed(1),end:+end.toFixed(2),fast:+fast.toFixed(1),rest:+f.rest.toFixed(2),ms:+ms.toFixed(0),struck:f.blows.filter(q=>q.on===b[5]||/^fall/.test(q.on)).length,on:[...new Set(f.blows.map(q=>q.on))].join(' '),nan:!Number.isFinite(f.P[0]+f.P[1]+f.P[2]),P:f.P.map(q=>+q.toFixed(1))})}
 return[all.length,T.length,R]}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':640,'height':360});bad=[]
    g.on('pageerror',lambda e:bad.append(str(e)[:300]))
    def patch(r):
        t=open(game+'/site/main.js').read();a='f.sim=new Fall(Qb,';assert t.count(a)==1;r.fulfill(body=t.replace(a,'f.sim=((...a)=>{window.FA=[Fall,[a[0].map(q=>q.slice()),a[1].slice(),...a.slice(2,4),a[4].map(q=>({...q,p:q.p.slice()})),...a.slice(5)]];return new Fall(...a)})(Qb,'),content_type='text/javascript')
    g.route('**/main.js*',patch);g.goto(f'http://localhost:{s.server_port}/?run={road}');g.wait_for_function('window.RIDE||window.GPUERR',timeout=30000);g.wait_for_timeout(700)
    A,N,R=g.evaluate(JS,[int(n)]);json.dump(R,open(out+'.json','w'));print(road,'things',A,'blocks near the road',N,'falls',len(R),bad)
    if R:print('struck a stone',sum(x['struck']>0 for x in R),'| lies more than 12 cm in one',sum(x['end']>.12 for x in R),'| deepest',max(x['end'] for x in R),'| faster than thrown',sum(x['fast']>x['v']*1.1+4 for x in R),'| still moving after 6 s',sum(x['rest']<.9 for x in R),'| nan',sum(x['nan'] for x in R),'| ms per fall',round(sum(x['ms'] for x in R)/len(R)));print('on',sorted({w for x in R for w in x['on'].split()}))
    b.close()
