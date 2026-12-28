# the clothes while he moves, on the graphics card: real rides with a script of keys, frames in a row, 30 a second. motion.py is for one speed and one posture held, this one for what changes: into the tuck and out of it, slides, a hard stop, bends, pushing off, a fall
# acts.py out=<folder> at=tuck,toe,heel,brake,bend,push,fall,fall2,up,again [view=ride,quart,back,side,left,front] [q=&cloth=0: the wind alone] [fps=60: how many pictures a second he plays at, 30, 60 or 120] [n=60: how many frames] [only=14,15: these frames alone] [size=1280x720] [D=3 high=.78 up=.25 zoom=38: how far away the camera is, how high the place it looks at, how much higher the camera itself] [look=4,3,2,1,1,0,2,1,1] [goofy=1] [run=kueblis]
# out/<name>_<view>_<frame>.jpg. ride: the camera of the game, the others stand round him. chance is taken out, so two runs with different q show the same ride and can be laid side by side: duo=<other folder> puts that one on the left and this one on the right, out/<name>_<view>_duo.jpg, every 6th frame
import sys,http.server,threading,functools,base64,os
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('size','1280x720').split('x'));views=A.get('view','ride,quart').split(',');OUT=A.get('out','/tmp/acts');os.makedirs(OUT,exist_ok=True)
# speed in km/h, place on the road, keys [from, to, what], from when to when it is filmed, 1: the speed is held, how far beside the middle he starts
ACTS={'tuck':[50,6484,[[0,1.2,dict(tuck=1)],[2.4,9,dict(tuck=1)]],.9,3.6,1,0],'toe':[60,6484,[[1,2.2,dict(slide=1,side=1)]],.8,3.6,0,-1],'heel':[60,6484,[[1,2.2,dict(slide=1,side=-1)]],.8,3.6,0,1],'brake':[80,6484,[[1,3,dict(slide=1,side=1)]],.8,3.8,0,-1],'bend':[55,6484,[[1,1.9,dict(steer=.9)],[1.9,3.1,dict(steer=-.9)]],.8,4,0,-1.8],
 'push':[8,900,[[0,9,dict(tuck=1)]],.3,3.3,0,0],'fall':[55,3000,[[1,9,dict(fall=1)]],.8,4.8,0,0],'fall2':[50,2150,[[1,9,dict(fall=2)]],.8,4.8,0,0],'up':[55,3000,[[1,2.6,dict(fall=1)],[2.6,2.62,dict(up=1)]],2.3,4.6,0,0],'again':[50,6484,[[1,1.02,dict(back=1)]],.8,2.8,0,0]}
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
START="""async([act,o])=>{const W=await import('./world.js'),G=await import('./game.js'),[kmh,s,keys,from,to,held,u0]=act,v0=kmh/3.6,r=new G.Ride();r.traffic.clear();r.traffic.step=()=>{};r.goofy=o.goofy;r.reset(s-v0,v0,u0);r.mine=true;let t=0,v,n=0,h0;
 const cam=name=>{if(name==='ride')return v.c;const f=v.fall,P=f?.P||v.r.P,h=(f?h0??=r.path.at(r.s).h:r.path.at(r.s).h)+{side:90,left:-90,front:0,back:180,half:215,quart:145}[name]*Math.PI/180,l=f?.25:o.high,D=o.D*(f?1.15:1),c=[P[0]+Math.sin(h)*D,P[1]+Math.cos(h)*D,P[2]+l+(f?.7:o.up)],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+l-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...v.c,c,F,R,U:W.cross(R,F),fov:o.zoom}};
 const step=()=>{const k={steer:r.crash?0:G.autopilot(r).steer,slide:false,tuck:false};for(const[a,b,q]of keys)if(t>=a-1e-6&&t<b-1e-6)Object.assign(k,q);k.slide=!!k.slide;k.tuck=!!k.tuck;if(k.fall&&!r.crash)r.tumble(null,k.fall===1?{o:1,push:[2,1]}:{o:-1,push:[-2.5,1]});if(k.up&&r.crash)r.getUp();if(k.back){r.reset(s,v0*.3,0);r.mine=true}const hold=()=>{if(held&&!r.crash){r.v=v0;r.u=0}};hold();r.step(1/120,k);hold();t+=1/120;n++};
 // one thirtieth: as many pictures as he plays at, then the same moment from each camera, more than once, or a camera that jumps streaks
 const show=(w,dt)=>GAME.frame({...v,c:cam(w)},dt,100+t);window.GO=async()=>{for(let i=0;i<4;i++){step();if(n%(120/o.fps)<1e-6){v=r.view();v.cars=[];v.mate=null;show(o.views[0],1/o.fps)}}};window.LOOK=async w=>{for(let i=0;i<3;i++)show(w,1/600);await GAME.D.queue.onSubmittedWorkDone();return GAME.read(.94)};while(t<from-1e-6){await GO();if(n%20===0)await GAME.D.queue.onSubmittedWorkDone()}return Math.round((to-from)*30)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.add_init_script('{let x=7;Math.random=()=>(x=x*16807%2147483647)/2147483647}');'look' in A and g.add_init_script(f"localStorage.setItem('low-sun-looks','[[{A['look']}]]')");g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:600]) if m.type=='error' and '404' not in m.text else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","kueblis")}&w={W}&h={H}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=90000);e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.wait_for_timeout(6000 if 'look' in A else 1500)
    for a in A.get('at','tuck,heel').split(','):
        n=g.evaluate(START,[ACTS[a],dict(fps=int(A.get('fps','60')),views=views,goofy=A.get('goofy')=='1',D=float(A.get('D','3')),high=float(A.get('high','.78')),zoom=float(A.get('zoom','38')),up=float(A.get('up','.25')))]);n=min(n,int(A.get('n','999')));only=[int(x) for x in A['only'].split(',')] if 'only' in A else range(n);n=min(n,max(only)+1)
        g.evaluate("async()=>{const d=window.OWN.drape;for(let i=0;d&&i<40&&!(Object.values(d.nets).length&&Object.values(d.nets).every(n=>n.on));i++)await new Promise(r=>setTimeout(r,100))}")
        for i in range(n):
            g.evaluate('GO()')
            for w in views if i in only else[]:open(f'{OUT}/{a}_{w}_{i:03d}.jpg','wb').write(base64.b64decode(g.evaluate('w=>LOOK(w)',w).split(',')[1]))
        print(a,n,'frames',flush=True)
        for w in views if 'duo' in A else []:
            l=[[Image.open(f'{d}/{a}_{w}_{i:03d}.jpg').convert('RGB').resize((W//2,H//2)) for d in(A['duo'],OUT)] for i in(only if 'only' in A else range(0,n,6))];o=Image.new('RGB',(W*2,H//2*((len(l)+1)//2)))
            for i,(x,y) in enumerate(l):o.paste(x,(i%2*W,i//2*H//2));o.paste(y,(i%2*W+W//2,i//2*H//2))
            o.save(f'{OUT}/{a}_{w}_duo.jpg',quality=92)
    b.close()
