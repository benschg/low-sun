# film strips of the end of a ride (site/rest.js) with the real rider on the graphics card: one cell for each moment, from a camera that goes along with him, or from the one of the game
# restpic.py run=kueblis n=1 who=0 goofy=0 v=10 u=0 gap=25 first=me at=.3,1,2 view=side,front,cam size=360x480 cols=8 out=/tmp/rest.png
# n: how many ride, 1: one with Nico. who: whom it shows. goofy: 1 for each who rides so, 0110. gap: how far the next one is behind, metres. first=nico: the other one is there first. at: seconds since he went over the line
# view: side, front, back, right: from where, seen along the road, cam: the camera of the game (true to the game for n=1 only: with more of them it places him for a part of the screen). look: how high it looks, metres, D: how far away it stands
# vehicle=trotti: what they ride on (vehicles.js), or one after the other: trotti,board
# looks='[[2,1,1,0,0,0,1,1,1],...]': what they wear, the numbers of the wardrobe (looks.js)
import sys,http.server,threading,functools,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);run=A.get('run','kueblis');n=int(A.get('n','1'));W,H=map(int,A.get('size','360x480').split('x'));cols=int(A.get('cols','8'));views=A.get('view','side').split(',')
at=[float(x) for x in A['at'].split(',')] if '-' not in A.get('at','0-10-.5') else (lambda a,b,s:[a+i*s for i in range(int((b-a)/s+1.001))])(*map(float,A.get('at','0-10-.5').split('-')))
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
SET="""async o=>{const W=await import('./world.js'),G=await import('./game.js'),L=await import('./looks.js'),{Race}=await import('./race.js'),F=W.FINISH;[...o.goofy].forEach((c,i)=>{if(+c)L.looks[i][5]=1});let all,step,view;
 if(o.n<2){const g=new G.Ride(new W.Path());g.ride=2;g.reset(F-o.lead,o.v,o.u);g.traffic.clear();g.traffic.cars=[];const m=g.mate.r;m.s=m.ps=F-o.lead-(o.first==='nico'?-o.gap:o.gap);m.v=o.v;m.u=o.u*.5;all=[g,m];step=h=>g.step(h,{steer:0,slide:false,tuck:false});view=()=>{const v=g.view();return[v,v.mate]}}
 else{const R=new Race(new W.Path(),o.n);R.reset(7);R.traffic.clear();R.traffic.cars=[];R.all.forEach((q,i)=>{q.reset(F-o.lead-i*o.gap,o.v,i%2?-o.u:o.u);q.own=q.mine=true});all=R.all;step=h=>R.step(h,...all.map(q=>G.autopilot(q)));view=()=>R.views()}
 window.T={W,G,all,step,view,f:0,o};return 1}"""
GO="""async([t,views,D,look])=>{const{W,all,step,view,o}=T,q=all[o.who];let v;for(let k=0;k<9000&&!(q.rest&&q.rest.t>=t-1e-6);k++){step(1/120);step(1/120);v=view();T.v=v;T.f++;draw(v,views[0],q,1/60)}
 function cam(v,name){const r=q.rest;if(name==='cam'||!r)return v[o.n<2?0:o.who].c;const h=q.path.at(q.s).h+{side:-90,right:90,front:180,back:0,half:-145,close:-150}[name]*Math.PI/180,[X,Y]=r.pos,z=r.root().P[2],d=name==='close'?D*.5:D,l=name==='close'?look+.35:look,c=[X+Math.sin(h)*d,Y+Math.cos(h)*d,z+l+.25],F=W.nrm([X-c[0],Y-c[1],z+l-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{c,F,R,U:W.cross(R,F),fov:2*Math.atan(1.5*.75*o.w/o.h/D*(name==='close'?1.1:1))*180/Math.PI}}
 function draw(v,name,q,dt){const c=cam(v,name);if(o.n<2)GAME.frame({...v[0],mate:o.who?v[1]:v[1],c},dt,100+T.f/60);else{const c1=name==='cam'?v[o.who].c:{...c,fov:2*Math.atan(Math.tan(c.fov*Math.PI/360)/.85)*180/Math.PI};GAME.frame(v[0],dt,100+T.f/60,v.map((x,i)=>({...x,c:c1})))}}
 const out=[];for(const n of views){v=T.v;draw(v,n,q,1/600);draw(v,n,q,1/600);await GAME.D.queue.onSubmittedWorkDone();out.push(await GAME.read(.92))}return{out,info:`${q.rest.t.toFixed(2)} ${q.rest.phase} v ${q.rest.v.toFixed(1)} u ${q.rest.at_[1].toFixed(1)}`}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();'looks' in A and g.add_init_script(f"localStorage.setItem('low-sun-looks','{A['looks']}')");g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:600]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}'+(f'&players={n}' if n>1 else '')+(f"&vehicle={A['vehicle'] if ',' in A['vehicle'] else ','.join([A['vehicle']]*4)}" if 'vehicle' in A else '')+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);e=g.evaluate('window.GPUERR');print(e[:600]) if e else None;g.evaluate('Promise.all([GAME.whole,GAME.coming.all()])');g.wait_for_timeout(600)
    if n>1:g.evaluate('([w,h])=>GAME.setSize(w*2,h*2,1,"four")' ,[W,H])
    g.evaluate(SET,dict(n=n,who=int(A.get('who','0')),goofy=A.get('goofy','0'),v=float(A.get('v','10')),u=float(A.get('u','0')),gap=float(A.get('gap','25')),first=A.get('first','me'),lead=float(A.get('lead','8')),w=W,h=H))
    k=len(views);rows=-(-len(at)//cols);o=Image.new('RGB',(cols*W,rows*k*H))
    for i,t in enumerate(at):
        r=g.evaluate(GO,[t,views,float(A.get('D','4')),float(A.get('look','.95'))])
        for j,x in enumerate(r['out']):
            m=Image.open(io.BytesIO(base64.b64decode(x.split(',')[1])));m=m.crop((0,0,W,H)) if n>1 else m;ImageDraw.Draw(m).text((6,4),r['info'] if not j else views[j],fill='yellow');o.paste(m,(i%cols*W,(i//cols*k+j)*H))
    o.save(A.get('out','/tmp/rest.png'),quality=92);b.close();e=None
