# one who rides on something else (site/vehicles.js), on the graphics card: one sheet, a row for each posture and speed, in it pictures one behind the other, so that one sees how it moves. the page is opened once for all of it
# vehicles.py on=cruise out=/tmp/on.png at=stand,tuck,toe,heel,push,left,right v=20,50,80 [view=ride,back,side,left,half,front,low,feet,thing] n=5 every=3 [cell=480x360] [D=3.2 high=.8 zoom=36] [look=2,0,0,0,0,0,1,0,0,0] [run=kueblis s=6484] [q=&light=evening] [from=.0]
# every: how many thirtieths of a second lie between two pictures. ride: the camera of the game. feet: close to the board, from behind and the side. thing: the same, but after a fall it stays with what he rode on and not with him. from: how long he is in the posture before the first picture, seconds. push: he pushes along with a foot, best at v=8. fall: he falls just before the first picture, and one looks from further away
import sys,http.server,threading,functools,base64,os,io,json,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
t0=time.time();ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('cell','480x360').split('x'));views=A.get('view','ride').split(',');n=int(A.get('n','5'));out=A.get('out','/tmp/on.png');on=A.get('on','cruise')
KEYS={'tuck':dict(tuck=1),'stand':{},'toe':dict(slide=1,side=1),'heel':dict(slide=1,side=-1),'push':dict(tuck=1),'fall':{},'left':dict(steer=-.8),'right':dict(steer=.8)}
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
START="""async([keys,o])=>{const W=await import('./world.js'),G=await import('./game.js'),V=await import('./vehicles.js');await V.need(o.on);const r=new G.Ride();r.vehicle=o.on;r.goofy_=0;r.traffic.clear();r.traffic.step=()=>{};r.reset(o.s-o.v*2,o.v,0);r.mine=true;let t=0,v;const free=o.at==='push'||o.at==='fall',till=2+o.from;
 const cam=name=>{if(name==='ride')return v.c;const own=name==='thing',close=name==='feet'||own,low=name==='low',a={side:90,left:-90,front:0,back:180,half:215,low:150,feet:230,thing:230}[name],h=r.path.at(r.s).h+a*Math.PI/180,P=own&&v.fall?.sim?.board.x||v.fall?.P||v.r.P,D=close?1.5:low?1.6:o.D,hi=close?.62:low?.16:o.high+.25,look=close?.16:low?.18:o.high,c=[P[0]+Math.sin(h)*D,P[1]+Math.cos(h)*D,P[2]+hi],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+look-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...v.c,c,F,R,U:W.cross(R,F),fov:close||low?44:o.zoom}};
 window.STEP=()=>{const k={steer:G.autopilot(r).steer,slide:false,tuck:false};if(t>=till-1.2)Object.assign(k,keys);if(t<till-.45&&keys.steer)k.steer=G.autopilot(r).steer;k.slide=!!k.slide&&t>=till-.7;k.tuck=!!k.tuck;for(let q=0;q<4;q++){if(!free)r.v=o.v;r.step(1/120,k);r.events.length=0;if(!keys.steer)r.u=0}if(!free)r.v=o.v;t+=1/30;if(o.at==='fall'&&!r.crash&&t>till-.05&&!o.down){o.down=1;r.tumble()}v=r.view();v.cars=[];v.mate=null};window.SHOW=async(name,dt)=>{GAME.frame({...v,c:cam(name)},dt,100+t);await GAME.D.queue.onSubmittedWorkDone()};while(t<till-1e-6){STEP();if(t>till-.25)await SHOW(o.first,1/30)}}"""
rows=[(a,v,w) for a in A.get('at','stand,tuck,toe,heel').split(',') for v in A.get('v','20,50,80').split(',') for w in views];sheet=Image.new('RGB',(W*n,H*len(rows)))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();g.on('pageerror',lambda e:print('!',str(e)[:900]));g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') and '404' not in m.text and 'unusual' not in m.text else None)
    if 'look' in A:g.add_init_script(f"localStorage.setItem('low-sun-looks','[[{A['look']}]]')")
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","kueblis")}&w={W}&h={H}&vehicle={on}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=120000);e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.evaluate('Promise.all([GAME.whole,GAME.coming.all()])');g.wait_for_timeout(4000 if 'look' in A else 900)
    for j,(a,v,w) in enumerate(rows):
        g.evaluate(START,[KEYS[a],dict(at=a,on=on,v=float(v)/3.6,s=float(A.get('s','6484')),D=float(A.get('D','3.2')),high=float(A.get('high','.8')),zoom=float(A.get('zoom','36')),first=w,**{'from':float(A.get('from','0'))})])
        for i in range(n):
            for _ in range(int(A.get('every','3'))):g.evaluate('STEP()')
            x=g.evaluate('async w=>{await SHOW(w,1/30);await SHOW(w,1/600);await SHOW(w,1/600);return GAME.read(.94)}',w);sheet.paste(Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).resize((W,H)),(i*W,j*H))
        ImageDraw.Draw(sheet).text((6,j*H+4),f'{on} {a} {v} km/h {w}',fill=(255,255,0))
    b.close()
sheet.save(out);print(f'{out}: {len(rows)} rows of {n}, {time.time()-t0:.0f} s')
