# the film behind the cars on the page of thanks (site/credits.html), drawn by the game itself: from high above down to the road, the rider among the cars, and up again
# creditsfilm.py out=<folder> [run=filisur] [from=15720] [size=1280x720] [every=1] [part=0/1] [light=]
# writes one picture for each 1/30 s, f0000.jpg and on. every=15: only each fifteenth, to look at. part=1/3: the second of three thirds, so that three can run side by side. k2/film.swift makes the film of them
import sys,os,base64,threading
A=dict(a.split('=',1) for a in sys.argv[1:]);sys.argv=sys.argv[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
from playwright.sync_api import sync_playwright
W,H=map(int,A.get('size','1280x720').split('x'));out=A['out'];os.makedirs(out,exist_ok=True);part,of=map(int,A.get('part','0/1').split('/'))
s=serve.server(0,os.path.join(out,f'p{part}.db'));threading.Thread(target=s.serve_forever,daemon=True).start()
JS="""async([s0,every,part,of,tall])=>{const w=await import('./world.js'),G=await import('./game.js'),{PAINTS}=await import('./kinds.js'),T=16.6,V=18,n=Math.round(T*30),r=new G.Ride();
 r.mate=null;r.beings=r.traffic.beings=null;r.traffic.clear();r.traffic.step=()=>{};r.rocks.step=()=>{};r.reset(s0-V,V,1.1);r.mate=null;
 const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)},mix=(a,b,t)=>a+(b-a)*t,S=t=>s0+V*t,H=r.path.len;
 // who meets him when, how fast, and where across the road (right is plus)
 const half=s=>w.halfAt(s),CARS=[{at:5.3,v:-13,k:2,col:PAINTS.pickup[1]},{at:8,v:12.2,k:4,col:PAINTS.mini[0]},{at:8.05,v:-15,k:0,col:[.42,.40,.34]},{at:11.9,v:28,k:1,wild:1,col:[.02,.05,.20]},{at:14.6,v:-11,k:5,col:PAINTS.postbus[0]},{at:-1,v:-12,k:4,col:PAINTS.mini[2]},{at:50,v:16.5,k:3,col:PAINTS.camper[0]}];
 const HW=[.86,.86,.95,1.03,.75,1.17],set=t=>{r.traffic.list=CARS.map((c,i)=>{const s=S(c.at)+c.v*(t-c.at)-(c.wild?2.4*Math.max(0,t-13.9)**2:0),d=c.v<0?-1:1;let u=d*(half(s)-HW[c.k]-.22);if(c.wild)u=-(half(s)-HW[1]-.3)*st(9.1,9.95,t)*(1-st(12.45,13.65,t))+1.6*(1-st(9.1,9.95,t))+1.5*st(12.45,13.65,t);return{id:20+i,s,u,v:Math.abs(c.v),dir:d,kind:c.k,wild:c.wild,col:c.col,seen:1,set:1}}).filter(q=>q.s>20&&q.s<H-20&&Math.abs(q.s-r.s)<230)};
 const line=t=>mix(mix(mix(mix(1.1,1.5,st(3,4.6,t)),.02,st(5.6,7.2,t)),1.45,st(8.7,10.4,t)),1.7,st(12.6,13.8,t));
 // the camera, seen from him: a round him (180 behind), D away, z up. high: how much of the view from above is in it
 const see=t=>{const v=r.view(),P=v.r.P,p=r.path.at(r.s),hd=p.h,high=Math.max(1-st(-.3,4,t),st(14.9,16.6,t)),front=st(8.9,10.7,t)*(1-st(12.7,14.2,t)),a=(180-158*front)*Math.PI/180,D=mix(5.4,5.2,front),B=[Math.sin(hd),Math.cos(hd)],R0=[Math.cos(hd),-Math.sin(hd)],f=Math.cos(a)*D,q=Math.sin(a)*D*.62,m=w.place(r.path,r.s,mix(r.u,.3,.45),0);
  const low=[m[0]+B[0]*f+R0[0]*q,m[1]+B[1]*f+R0[1]*q,P[2]+mix(1.75,1.25,front)+f*-p.g],up=[m[0]-B[0]*62,m[1]-B[1]*62,P[2]+88],e=high,c=low.map((x,i)=>mix(x,up[i],e)),L=[P[0]+B[0]*mix(3.5,-2.2,front),P[1]+B[1]*mix(3.5,-2.2,front),P[2]+mix(.95,.85,front)-p.g*mix(3.5,-2.2,front)],Lu=[m[0]+B[0]*26,m[1]+B[1]*26,P[2]-1];
  /* lying: he rides left of the middle, for the words stand on the right */const F0=w.nrm(w.sub(L.map((x,i)=>mix(x,Lu[i],e)),c)),Q=w.nrm(w.cross(F0,[0,0,1])),yw=tall?0:.13,F=F0.map((x,i)=>x*Math.cos(yw)+Q[i]*Math.sin(yw)),R=w.nrm(w.cross(F,[0,0,1]));v.rush=0;v.mate=null;v.c={c,F,R,U:w.cross(R,F),fov:tall?mix(mix(43,40,front),40,e):mix(mix(50,46,front),44,e)};return v};
 const a=Math.floor(n*part/of),b=Math.floor(n*(part+1)/of),h=1/120;let t=-1,k=0;const hit=new Set();for(let i=-30;i<b;i++){for(let j=0;j<4;j++){const u=line(t+.35),x=(u-r.u)*1.5-r.vu*.75;r.v=V+(S(t)-r.s)*.8;r.step(h,{steer:Math.max(-1,Math.min(1,x)),slide:false,tuck:!(t>5.2&&t<7.4||t>8.5&&t<10.4)});r.events.length=0;t+=h}
  set(t);{const l=r.traffic.list,L=[2.3,2.3,2.6,2.78,1.63,4.2];for(const a of l){if(Math.abs(a.s-r.s)<L[a.kind]+.5&&Math.abs(a.u-r.u)<HW[a.kind]+.35)hit.add('rider '+a.id+' '+t.toFixed(1));for(const b of l)if(a.id<b.id&&Math.abs(a.s-b.s)<L[a.kind]+L[b.kind]&&Math.abs(a.u-b.u)<HW[a.kind]+HW[b.kind]&&t>-.9)hit.add(a.id+' '+b.id+' '+t.toFixed(1))}}if(i>=a-14||every>1){if(every===1||i%every===0||i%every>every-9){GAME.frame(see(t),1/30,100+t)}if(i>=a&&i>=0&&i%every===0){await GAME.D.queue.onSubmittedWorkDone();await save(i,(await GAME.read(.95)).split(',')[1]);k++}}}
 return`${k} pictures, s ${r.s.toFixed(1)} u ${r.u.toFixed(2)} fall ${!!r.fall} touching: ${[...hit].join(', ')||'nobody'}`}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:600],flush=True))
    g.expose_function('save',lambda i,d:open(f'{out}/f{i:04}.jpg','wb').write(base64.b64decode(d)) and None)
    g.goto(f"http://localhost:{s.server_port}/index.html?step=1&run={A.get('run','filisur')}&w={W}&h={H}&ev={A.get('ev','1.3')}"+(f"&light={A['light']}" if 'light' in A else ''));g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);print((g.evaluate('window.GPUERR')or'')[:600])
    for _ in range(90):   # it draws only when all of the road is there
        try:g.evaluate("async()=>{const G=await import('./game.js');GAME.frame(new G.Ride().view(),1/60,100);if(!GAME.cars())throw 0}");break
        except Exception:g.wait_for_timeout(400)
    print(g.evaluate(JS,[float(A.get('from','15720')),int(A.get('every','1')),part,of,H>W]));b.close()
