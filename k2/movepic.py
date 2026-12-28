# every movement of the rider on the graphics card, as he rides in the game: one column for each moment, one row for each camera. with own=1 the movements of site/moves.js, else the stored ones
# movepic.py at=tuck,stand,toe,heel own=1 view=game,side,front size=360x400 v=18 s=6484 goofy=0 out=/tmp/moves.jpg     cmp=1: each moment twice, stored on the left, own on the right
# same=1: chance is taken out, so that two runs give the same picture dot by dot and what a change does can be told. now and then a run gives a second one, up to 8 of 255 away on the rider and in the grass: it comes with the loading of the page, whatever the version, so compare a few runs
# at: name of a moment (SCENES) or name@seconds. a fourth value in SCENES: how fast he goes there, m/s. game: the camera of the game, moved closer by zoom. run=kueblis. look=2,0,0,7,0: what he wears, the numbers of the wardrobe. fall: thrown off his board after 3 s, fall@3.6 is .6 s later
import sys,http.server,threading,functools,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','360x400').split('x'));views=A.get('view','game,side,front').split(',');run=A.get('run','kueblis')
# seconds, what is held down: [from, to, keys], and how far to the right of the middle of the road he starts
SCENES={'tuck':(3,[[0,9,dict(tuck=1)]]),'stand':(3,[]),'up':(3.22,[[0,3,dict(tuck=1)]]),'down':(3.3,[[3,9,dict(tuck=1)]]),'right':(3.7,[[3,9,dict(steer=.9)]],-1.6),'left':(3.75,[[3,9,dict(steer=-.9)]],1.8),'tright':(3.8,[[0,9,dict(tuck=1)],[3,9,dict(steer=.9)]],-1.6),'tleft':(3.8,[[0,9,dict(tuck=1)],[3,9,dict(steer=-.9)]],1.8),
 'toein':(3.36,[[3,9,dict(slide=1,side=1)]],-1),'toe':(4.3,[[3,9,dict(slide=1,side=1)]],-1),'toeout':(4.95,[[3,4.4,dict(slide=1,side=1)]],-1),'heelin':(3.36,[[3,9,dict(slide=1,side=-1)]]),'heel':(4.3,[[3,9,dict(slide=1,side=-1)]]),'heelout':(4.95,[[3,4.4,dict(slide=1,side=-1)]]),
 'punchr':(3.17,[[3,3.02,dict(hit=1,steer=.3)]]),'punchl':(3.17,[[3,3.02,dict(hit=1,steer=-.3)]]),'tpunchr':(3.17,[[0,9,dict(tuck=1)],[3,3.02,dict(hit=1,steer=.3)]]),'tpunchl':(3.17,[[0,9,dict(tuck=1)],[3,3.02,dict(hit=1,steer=-.3)]]),'push':(1.7,[[0,9,dict(tuck=1)]],0,3),'pushed':(2.0,[[0,9,dict(tuck=1)]],0,3),'fall':(3.6,[[3,9,dict(fall=1)]])}
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
TAKE="""async([name,T,keys,views,o])=>{const W=await import('./world.js'),G=await import('./game.js'),L=await import('./looks.js');if(o.goofy)L.looks[0][5]=1;if(o.look_)L.looks[0].splice(0,o.look_.length,...o.look_);const r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.reset(o.s-(o.v*T),o.v,o.u);r.mine=true;let n=0,t=0,v;
 const cam=name=>{const c0=v.c;if(name==='game'){const P=v.r.P,q=P.map((x,i)=>x+v.r.up[i]*.75),d=q.map((x,i)=>x-c0.c[i]),F=W.nrm(d),R=W.nrm(W.cross(F,[0,0,1]));return{...c0,F,R,U:W.cross(R,F),fov:o.zoom}}
  const h=r.path.at(r.s).h+{side:90,left:-90,front:0,back:180,half:40}[name]*Math.PI/180,P=v.fall?.P||v.r.P,l=v.fall?.3:o.look,c=[P[0]+Math.sin(h)*o.D,P[1]+Math.cos(h)*o.D,P[2]+l+.25],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+l-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...c0,c,F,R,U:W.cross(R,F),fov:o.zoom}};
 while(t<T-1e-6){const k={steer:G.autopilot(r).steer,slide:false,tuck:false};for(const[a,b,q]of keys)if(t>=a&&t<b)Object.assign(k,q);k.slide=!!k.slide;k.tuck=!!k.tuck;if(k.fall&&!r.crash)r.tumble(null,{o:1,push:[2,1]});if(!r.crash)r.v=o.v;for(let i=0;i<2;i++){r.step(1/120,{...k,hit:!!k.hit&&!i});if(!r.crash)r.u=o.u};t+=1/60;v=r.view();v.cars=[];v.mate=null;if(t>T-1.2)GAME.frame({...v,c:cam(views[0])},1/60,100+t)}
 const out=[];for(const n of views){for(let i=0;i<2;i++)GAME.frame({...v,c:cam(n)},1/600,100+t);await GAME.D.queue.onSubmittedWorkDone();out.push(await GAME.read(.94))}return{out,info:`${name} lean ${v.lean.toFixed(2)} crash ${r.crash?1:0}`}}"""
at=[a.split('@') for a in A.get('at','tuck,up,stand,right,left,toein,toe,toeout,heelin,heel,heelout').split(',')];kinds=[0,1] if A.get('cmp')=='1' else [int(A.get('own','1'))];cell={}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for own in kinds:
        g=b.new_page();A.get('same')=='1' and g.add_init_script('{let x=7;Math.random=()=>(x=x*16807%2147483647)/2147483647}');g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:600]) if m.type=='error' else None)
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w={W}&h={H}{"&moves=own" if own else ""}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);e=g.evaluate('window.GPUERR');print(e[:600]) if e else None
        for i,a in enumerate(at):
            T,keys,*u=SCENES[a[0]];T=float(a[1]) if len(a)>1 else T;r=g.evaluate(TAKE,[a[0],T,keys,views,dict(u=u[0] if u else 0,s=float(A.get('s','6484')),v=float(u[1] if len(u)>1 else A.get('v','18')),goofy=A.get('goofy')=='1',zoom=float(A.get('zoom','26')),D=float(A.get('D','4.6')),look=float(A.get('high','.72')),look_=[int(x) for x in A['look'].split(',')] if 'look' in A else None)]);print(own,r['info'],flush=True)
            for j,x in enumerate(r['out']):cell[own,i,j]=Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB')
        g.close()
    b.close()
K=len(kinds);o=Image.new('RGB',(len(at)*W*K+(len(at)-1)*6*(K>1),len(views)*H),'white')
for(own,i,j),m in cell.items():
    if j==0:ImageDraw.Draw(m).text((6,4),at[i][0]+('' if K<2 else ' own' if own else ' stored'),fill='yellow')
    o.paste(m,((i*K+kinds.index(own))*W+i*6*(K>1),j*H))
o.save(A.get('out','/tmp/moves.jpg'),quality=92);print(o.size)
