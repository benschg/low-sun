# the film behind the cars on the page of thanks (site/credits.html), drawn by the game itself in one take: from where the camera of the page's mountain stands down to the road, from car to car, and up to the same place again
# creditsfilm.py out=<folder> [size=1600x900] [part=0/3] [stops=1] [every=15]   draws (three parts side by side: 0/3, 1/3, 2/3); stops=1: only one picture of each stop; every: only each so many-th picture, to look at
# creditsfilm.py out=<folder> join=1 [size=] json=<file>   puts them in a row, f0000.jpg and on, and writes where the camera was and where the stops lie. k2/film.swift makes the film of them
# creditsfilm.py out=<folder> ways=1 [size=] json=<file>   draws nothing: writes anew where the camera and the rider were, for a film that is there already (a quarter of a minute)
# creditsfilm.py out=<folder> loop=5 [size=]   draws one stop anew (0 to 5), into a folder with all the others
# At a stop everybody keeps his distance to the rider and the camera to the car: only the land goes by. So the last pictures of a stop can melt into those before its first, and it goes round without a seam (LOOP long, MELT of it melting)
import sys,os,base64,threading,json,math
A=dict(a.split('=',1) for a in sys.argv[1:]);sys.argv=sys.argv[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
W,H=map(int,A.get('size','1600x900').split('x'));out=A['out'];os.makedirs(out,exist_ok=True);part,of=map(int,A.get('part','0/1').split('/'))
FPS=30;DIVE=150;REST=16;GO=46;LOOP=74;MELT=14;RISE=150;N=6;FROM=float(A.get('from','15640'));AT=.7764   # AT: how far along the page's road the flight waits while the film runs (credits.js, FILMED)
stop=[DIVE+REST+k*(GO+REST) for k in range(N)];END=stop[-1]+RISE   # the pictures of the one ride, 1/30 s each; the stops branch off it
row=[('m',i) for i in range(stop[0])]
for k in range(N):row+=[(f'l{k}',i) for i in range(LOOP)]+[('m',i) for i in range(stop[k],stop[k+1] if k<N-1 else END+1)]
if 'join' in A:
    import numpy as np;from PIL import Image
    from concurrent.futures import ThreadPoolExecutor
    pic=lambda b,i:Image.open(f'{out}/{b}{i:04}.jpg')
    def one(j):
        b,i=row[j];q=f'{out}/f{j:04}.jpg'
        if b!='m' and i>=LOOP-MELT:
            k=(i-LOOP+MELT+1)/(MELT+1);k=k*k*(3-2*k);Image.blend(pic(b,i),pic('m',stop[int(b[1:])]-LOOP+i),k).save(q,quality=96,subsampling=0)
        else:
            if os.path.lexists(q):os.remove(q)
            os.link(f'{out}/{b}{i:04}.jpg',q)
    with ThreadPoolExecutor(6) as ex:list(ex.map(one,range(len(row))))
    P={}
    for f in os.listdir(out):
        if f.startswith('pose') and f.endswith('.json'):P.update({int(k):v for k,v in json.load(open(f'{out}/{f}')).items()})
    first=[row.index((f'l{k}',0)) for k in range(N)];rise=row.index(('m',stop[-1]));nd=stop[0]+1
    json.dump({'fps':FPS,'n':len(row),'stops':[[a,a+LOOP] for a in first],'rise':rise,'size':[W,H],'down':[P[i] for i in range(nd)],'up':[P[i] for i in range(stop[-1],END+1)]},open(A['json'],'w'),separators=(',',':'));print(len(row),'pictures in a row, stops at',first,'rise',rise);sys.exit()
import serve
from playwright.sync_api import sync_playwright
import numpy as np
s=serve.server(0,os.path.join(out,f'p{part}.db'));threading.Thread(target=s.serve_forever,daemon=True).start()
JS=r"""async([K,jobs,M,pose0])=>{const w=await import('./world.js'),G=await import('./game.js'),{PAINTS,KINDS}=await import('./kinds.js'),{tall,s0}=K,V=18,{DIVE,REST,GO,END,stop}=K,N=stop.length,add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k);
 const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)},mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),S=t=>s0+V*t;
 // which stop it is at: 0 at the beginning, 1 to 6, and 7 at the end; between two it goes over gently
 const phi=f=>{let p=st(0,DIVE,f);for(let k=1;k<N;k++)p+=st(stop[k-1],stop[k]-REST,f);return p+st(stop[N-1],END,f)};
 // a line through one number for each stop, that comes to rest at each
 const via=(L,p)=>{const i=Math.min(L.length-2,Math.floor(p));return mix(L[i],L[i+1],p-i)};
 const half=s=>w.halfAt(s);
 // how far before the rider (metres) each is at 0,1..7, and on which side it drives there (1: its own, the right)
 const CARS=[{k:4,col:PAINTS.mini[0],y:[16,1.4,-15,-30,-46,-62,-80,-120],x:[1,1,1,1,1,1,1,1]},
  {k:0,col:[.42,.40,.34],y:[40,20,1.6,-15,-31,-47,-64,-100],x:[1,1,1,1,1,1,1,1]},
  {k:1,wild:1,col:[.02,.05,.20],y:[-90,-60,-22,-.4,27,72,115,190],x:[1,1,-1,-1,-1,1,1,1]},
  {k:2,col:PAINTS.pickup[0],y:[78,57,37,19,5.6,-13,-30,-70],x:[1,1,1,1,1,1,1,1]},
  {k:3,col:PAINTS.camper[0],y:[104,82,61,42,23,2.2,-16,-60],x:[1,1,1,1,1,1,1,1]},
  {k:5,col:PAINTS.postbus[0],y:[140,116,94,73,52,27,1.5,-40],x:[1,1,1,1,1,1,1,1]}];
 // those who come up the road: when they meet the rider (picture of the ride)
 const UP=[{at:stop[0]-52,k:0,col:[.045,.095,.13]},{at:stop[5]+58,k:4,col:PAINTS.mini[1]}];
 // where the rider goes across the road
 const LINE=[.2,-.75,-.75,.75,.75,-.95,-1.0,.4],line=f=>via(LINE,phi(f));
 // the camera at each stop: what it looks at (metres before the rider, to the right, up), and where it stands from there (before, to the right, up), its angle
 const EYES=K.eyes;
 const eye=(f,s)=>{const p=Math.min(N,Math.max(1,phi(f))),i=Math.min(N-1,Math.floor(p)),j=Math.min(N,i+1),e=p-i,a=EYES[i-1],b=EYES[j-1],to=lerp(a.to,b.to,e);
  // from one place to the next round what it looks at, not through it
  const pol=q=>[Math.atan2(q[1],q[0]),Math.hypot(q[0],q[1]),q[2]],A=pol(a.at),B=pol(b.at);let d=B[0]-A[0];if(b.turn)d=b.turn>0?((d%6.2832)+6.2832)%6.2832:-(((-d%6.2832)+6.2832)%6.2832);else d=Math.atan2(Math.sin(d),Math.cos(d));const h=A[0]+d*e,D=mix(A[1],B[1],e)+(b.wide||0)*Math.sin(e*Math.PI),z=mix(A[2],B[2],e)+(b.high||0)*Math.sin(e*Math.PI);
  const q=[to[0]+Math.cos(h)*D,to[1]+Math.sin(h)*D],P=(y,x,z)=>{const m=w.place(r.path,s,0,0),c=r.path.at(s+4),g=r.path.at(s),B=[Math.sin(c.h),Math.cos(c.h)],R=[B[1],-B[0]];return[m[0]+B[0]*y+R[0]*x,m[1]+B[1]*y+R[1]*x,m[2]-g.g*y+z]};
  return{c:P(q[0],q[1],z),L:P(to[0],to[1],to[2]),fov:mix(a.fov,b.fov,e),yaw:mix(a.yaw||0,b.yaw||0,e)}};
 const F_=(c,L,yaw)=>{const F=w.nrm(w.sub(L,c)),Q=w.nrm(w.cross(F,[0,0,1]));return F.map((x,i)=>x*Math.cos(yaw)+Q[i]*Math.sin(yaw))};
 const see=(f,s,fr)=>{const v=r.view(),e=eye(f,s);let c=e.c,F=F_(c,e.L,e.yaw),fov=e.fov;const up=f<DIVE?1-f/DIVE:f>stop[N-1]&&!fr?(f-stop[N-1])/(END-stop[N-1]):0;
  // high up: the distance changes by so many times in each second, not by so many metres, so that it draws near evenly
  if(up>0){const g=x=>x*x*(3-2*x),x=mix(g(up),up,.45),o=e.L,d0=w.sub(pose0.c,o),D0=Math.hypot(...d0),d1=w.sub(c,o),D1=Math.hypot(...d1),D=Math.exp(mix(Math.log(D1),Math.log(D0),x)),n0=w.nrm(d0),n1=w.nrm(d1);
   const az=Math.atan2(n1[0],n1[1]);let da=Math.atan2(n0[0],n0[1])-az;da=Math.atan2(Math.sin(da),Math.cos(da));const k=st(0,.62,x),h=az+da*st(.0,.7,x),el=mix(mix(Math.asin(n1[2]),1.12,f<DIVE?st(.05,.36,x):st(0,.2,x)),Math.asin(n0[2]),st(.62,1,x)),dir=[Math.sin(h)*Math.cos(el),Math.cos(h)*Math.cos(el),Math.sin(el)];
   c=add(o,dir,D);const on=F_(c,o,e.yaw*(1-k));F=w.nrm(lerp(on,pose0.F,st(.55,1,x)));fov=2/Math.PI*180*Math.atan(mix(Math.tan(fov*Math.PI/360),Math.tan(pose0.fov*Math.PI/360),st(.1,.95,x)))}
  const R=w.nrm(w.cross(F,[0,0,1]));v.rush=0;v.mate=null;v.c={c,F,R,U:w.cross(R,F),fov};return v};
 const D=1/30,pos=(c,f,t)=>{const p=phi(f);return via(c.y,p)};
 let r,f,near=new Set(),hit=new Set(),told=[],poses={};
 const cars=(f,l)=>{const p=phi(f),L=CARS.map((c,i)=>{const y=pos(c,f),v=V+(pos(c,f+.5)-pos(c,f-.5))/D,s=r.s+y,k=KINDS[c.k],lane=c.wild?1-2*st(1.3,1.8,p)+2*st(4.6,5.1,p):via(c.x,p),u=lane*(half(s)-k.half-.24);return{id:20+i,s,u,v:Math.max(0,v),dir:1,kind:c.k,wild:c.wild,col:c.col,seen:1,set:1}});
  for(const[i,c]of UP.entries()){if(l&&i)continue;   // at the bus the camera stands in the other lane: while one stays there nobody comes up
   const t=(f+l-c.at)*D,s=S(c.at*D)-13*t,k=KINDS[c.k];L.push({id:40+i,s,u:-(half(s)-k.half-.2),v:13,dir:-1,kind:c.k,col:c.col,seen:1,set:1})}
  r.traffic.list=L.filter(q=>q.s>20&&q.s<r.path.len-20&&Math.abs(q.s-r.s)<240);const Z=q=>KINDS[q.kind];
  for(const a of r.traffic.list){if(Math.abs(a.s-r.s)<Z(a).long+.35&&Math.abs(a.u-r.u)<Z(a).half+.33)hit.add(`rider ${a.id} at ${f}`);for(const b of r.traffic.list)if(a.id<b.id&&Math.abs(a.s-b.s)<Z(a).long+Z(b).long+.3&&Math.abs(a.u-b.u)<Z(a).half+Z(b).half+.05)hit.add(`${a.id} ${b.id} at ${f}`)}};
 for(const[br,from,to,every]of jobs){
  // the ride anew up to where this piece begins. a stop: the ride goes on, the places to each other stay
  r=new G.Ride();r.mate=null;r.beings=r.traffic.beings=null;r.traffic.clear();r.traffic.step=()=>{};r.rocks.step=()=>{};r.reset(s0-V,V,.2);r.mate=null;const at=br==='m'?0:stop[+br[1]],first=at+from;
  for(let i=-30;i<=at+to;i++){const l=Math.max(0,i-(br==='m'?1e9:at)),f=i-l,p=phi(f),tuck=K.tuck[Math.round(p)]&&Math.abs(p-Math.round(p))<.3;
   if(i>-30)for(let j=0;j<4;j++){const u=line(br==='m'?f+9:Math.min(at,f+9)),x=(u-r.u)*1.5-r.vu*.75;r.v=V+(S((i-1+j/4)*D)-r.s)*.8;r.step(1/120,{steer:Math.max(-1,Math.min(1,x)),slide:false,tuck});r.events.length=0}
   if(i<first-15)continue;cars(f,l);if(every>1&&(i-first)%every>0&&(i-first)%every<every-7&&i>=first)continue;const v=see(f,r.s,l>0||(br==='m'&&f===stop[N-1]));if(!K.ways)GAME.frame(v,D,100+i*D);
   if(i>=first&&(i-first)%every===0){if(!K.ways){await GAME.D.queue.onSubmittedWorkDone();await save(br,i-at,(await GAME.read(.96)).split(',')[1])}if(br==='m'&&(f<=stop[0]||f>=stop[N-1])){const{c,F,fov}=v.c,z=M,on=c=>[z[0]*c[0]-z[1]*c[1]+z[2],z[1]*c[0]+z[0]*c[1]+z[3],c[2]+z[4]];poses[f]=[...on(c),...(l=>[(z[0]*F[0]-z[1]*F[1])/l,(z[1]*F[0]+z[0]*F[1])/l,F[2]])(Math.hypot(z[0],z[1])),1/Math.tan(fov*Math.PI/360),...on(w.place(r.path,r.s,r.u,0))].map((x,i)=>+x.toFixed(i>2&&i<7?5:2))}}}
  told.push(`${br} ${from}-${to} s ${r.s.toFixed(0)} u ${r.u.toFixed(2)}${r.fall?' FELL':''}`)}
 return[`${told.join('; ')} | touching: ${[...hit].slice(0,8).join(', ')||'nobody'}`,poses]}"""
tall=H>W;T=lambda a,b:b if tall else a
# the six stops: small, wagon, in a hurry, pickup, camper, post bus
EYES=[dict(to=[.4,.9,.75],at=[-5.8,-2.6,.95],fov=T(56,44),yaw=-.10),
 dict(to=[.8,.7,.75],at=[6.6,-3.4,.85],fov=T(54,42),yaw=-.17,turn=1,wide=.6,high=.5),
 dict(to=[-.2,-.8,.75],at=[7.0,2.2,.75],fov=T(54,42),yaw=.03),
 dict(to=[2.9,1.2,.95],at=[-6.6,-4.6,1.25],fov=T(56,46),yaw=-.05,turn=-1,wide=1.5,high=1),
 dict(to=[1.6,.6,1.15],at=[-7.8,-3.1,.9],fov=T(58,46),yaw=-.10),
 dict(to=[1.6,.5,1.35],at=[8.6,-3.3,.9],fov=T(60,50),yaw=-.10,turn=1,wide=1.5,high=1.2)]
for e,y in zip(EYES,[.02,-.09,.04,0,0,-.10]):
    if tall:e.update(yaw=y,fov=e['fov']+7)
def fit(A,R):   # the game's frame and the page's mountain: turned and moved. fitted here, for over 20 km the two differ by some metres
    A=np.array(A);R=np.array(R);d=np.r_[0,np.cumsum(np.hypot(*np.diff(R[:,:2],axis=0).T))];x=np.arange(0,d[-1],1.);R=np.c_[[np.interp(x,d,R[:,k]) for k in range(3)]].T;a=A[:,0]+1j*A[:,1];q=R[:,0]+1j*R[:,1];z=np.exp(2.075j)*.994;t=3013-35022j
    for _ in range(60):
        n=[int(np.argmin(abs(q-c))) for c in z*a+t];b=q[n];z=np.sum((b-b.mean())*np.conj(a-a.mean()))/np.sum(abs(a-a.mean())**2);t=b.mean()-z*a.mean()
    e=abs(z*a+t-b);print('the two frames differ by',round(float(np.median(e)),1),'m, at most',round(float(e.max()),1),'scale',round(abs(z),4),flush=True);return[z.real,z.imag,t.real,t.imag,float(np.median(R[n,2]-A[:,2]))]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--enable-gpu']);g=b.new_page(viewport={'width':W//2,'height':H//2});g.on('pageerror',lambda e:print('!',str(e)[:600],flush=True))
    g.goto(f'http://localhost:{s.server_port}/credits.html');g.wait_for_function('window.CREDITS',timeout=60000);fl=g.evaluate(f'CREDITS.flight({AT})');g.close()
    g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:600],flush=True));g.expose_function('save',lambda br,i,d:open(f'{out}/{br}{i:04}.jpg','wb').write(base64.b64decode(d)) and None)
    g.goto(f"http://localhost:{s.server_port}/index.html?step=1&run=filisur&w={W}&h={H}&ev={A.get('ev','1.3')}"+(f"&light={A['light']}" if 'light' in A else ''));g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);print((g.evaluate('window.GPUERR')or'')[:600],end='')
    for _ in range(90):   # it draws only when all of the road is there
        try:g.evaluate("async()=>{const G=await import('./game.js');GAME.frame(new G.Ride().view(),1/60,100);if(!GAME.cars())throw 0}");break
        except Exception:g.wait_for_timeout(400)
    P,R=g.evaluate("async s=>{const w=await import('./world.js'),G=await import('./game.js'),{MOUNTAINS,points}=await import('./mountains.js'),r=new G.Ride(),o=[];for(let d=-900;d<=1500;d+=10)o.push(w.place(r.path,s+d,0,0));return[o,points(MOUNTAINS.find(m=>m.name==='albula').roads.find(r=>r.name==='filisur'))]}",FROM);M=fit(P,R)
    z=complex(M[0],M[1]);k=abs(z);c=(complex(*fl['c'][:2])-complex(M[2],M[3]))/z;F=complex(*fl['F'][:2])/z*k;asp=W/H;pose0=dict(c=[c.real,c.imag,fl['c'][2]-M[4]],F=[F.real,F.imag,fl['F'][2]],fov=math.degrees(2*math.atan(1/fl['fx'])))
    d=np.array(P);j=int(np.argmin(np.hypot(*(np.array(R)[:,:2]-np.array([(z*complex(*P[90][:2])+complex(M[2],M[3])).real,(z*complex(*P[90][:2])+complex(M[2],M[3])).imag])).T)));print('the rider begins at',round(j/(len(R)-1),4),'of the page\'s road; the flight waits at',AT,flush=True)
    if 'ways' in A:jobs=[('m',0,END,1)]
    elif 'loop' in A:jobs=[(f"l{A['loop']}",0,LOOP-1,1)]
    elif 'stops' in A:jobs=[(f'l{k}',0,0,1) for k in range(N)] if A['stops']=='1' else [(f'l{int(k)}',0,0,1) for k in A['stops'].split(',')]
    elif 'every' in A:a=[int(x) for x in A.get('span',f'0,{END}').split(',')];jobs=[('m',*a,int(A['every']))]
    else:
        L=[('m',i,min(END,i+59),1) for i in range(0,END+1,60)]+[(f'l{k}',0,LOOP-1,1) for k in range(N)];jobs=L[part::of]
    a=g.evaluate(JS,[dict(tall=tall,s0=FROM,DIVE=DIVE,REST=REST,GO=GO,END=END,stop=stop,eyes=EYES,ways='ways' in A,tuck=[1,0,1,0,1,0,1,1]),jobs,M,pose0]);print(a[0]);b.close()
    if 'ways' in A and 'json' in A:
        q=json.load(open(A['json']));P={int(k):v for k,v in a[1].items()};q['down']=[P[i] for i in range(stop[0]+1)];q['up']=[P[i] for i in range(stop[-1],END+1)];json.dump(q,open(A['json'],'w'),separators=(',',':'))
    if a[1]:json.dump(a[1],open(f'{out}/pose{part}.json','w'))
