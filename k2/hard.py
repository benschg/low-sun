# how much longer a picture takes at the slow places of a road than at its start: nine tenths of the road are no slower than that. python3 k2/hard.py [road ...] writes site/hard.js. The game times only the start before a ride and multiplies (play.js)
# To be run anew on a real graphics card when a road or the drawing has changed a lot. About 35 seconds a light, and the computer has to be left alone meanwhile. check=1: only shows. SITE=folder: another copy of the game
import sys,os,re,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');FROM=os.environ.get('SITE') or S;args=[a for a in sys.argv[1:] if '=' not in a];check='check=1' in sys.argv
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=FROM));srv.handle_error=lambda *a:None;threading.Thread(target=srv.serve_forever,daemon=True).start()
f=S+'/hard.js';had=json.loads(re.search(r'HARD=(\{.*?\});',open(f).read(),re.S)[1]) if os.path.exists(f) else {}
TIME="""async()=>{const R=await import('./roads.js'),W=await import('./world.js'),{Ride,autopilot}=await import('./game.js'),{frame,D,setSize,whole}=window.GAME,me=W.RUN.name,out={};await whole;await new Promise(f=>setTimeout(f,300));setSize(1920,1080,1);
  const of=[me,...R.ROADS.filter(r=>r.of===me).map(r=>r.name)],runs={};for(const n of of)runs[n]=(await import(`./run-${n}.js`)).default;
  const g=new Ride(),shot=async s=>{g.reset(s,21);const go=async k=>{for(let i=0;i<k;i++){g.step(1/60,autopilot(g));frame(g.view(),1/60,g.time)}await D.queue.onSubmittedWorkDone()};await go(2);const t=performance.now();await go(4);return(performance.now()-t)/4};
  // every 200 m, or 45 places. three rounds, each place next to the start of the road, so that whatever makes the card slower or faster does it to both, and of three times the middle one counts
  const A=runs[me].START[0],E=W.FINISH-60,P=[];for(let s=A;s<E;s+=Math.max(200,(E-A)/45))P.push(s);const at=[...new Set([...P,...of.map(n=>runs[n].START[0])])].sort((a,b)=>a-b),T=at.map(()=>[]),Z=[];
  for(let k=0;k<20;k++)await shot(A);for(let k=0;k<3;k++)for(let i=0;i<at.length;i++){const z=await shot(A);Z.push(z);T[i].push(await shot(at[i])/z)}
  const mid=l=>[...l].sort((a,b)=>a-b)[l.length>>1],M=T.map(mid);for(const n of of){const r=runs[n],a=r.START[0],e=n===me?E:r.STOP-30,own=M[at.indexOf(a)],l=at.map((s,i)=>[M[i]/own,s]).filter(q=>q[1]>=a&&q[1]<=e).sort((x,y)=>x[0]-y[0]);out[n]=[l[Math.floor((l.length-1)*.9)][0],...l.at(-1),own*mid(Z)]}
  return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page(viewport={'width':1440,'height':810});g.on('pageerror',lambda e:print('!',str(e)[:400],flush=True))
    U=f'http://127.0.0.1:{srv.server_port}/index.html'
    g.goto(U+'?run=kueblis&off=1');L=g.evaluate("async()=>{const{LIGHTS}=await import('./lights.js'),R=await import('./roads.js');return R.ROADS.filter(r=>!r.of).map(r=>[r.name,Object.keys(LIGHTS[r.name]).filter(k=>k!=='first')])}");g.close()
    for road,lights in L:
        if args and road not in args:continue
        for light in lights:
            g=b.new_page(viewport={'width':1440,'height':810});g.on('pageerror',lambda e:print('!',str(e)[:400],flush=True));g.goto(f'{U}?run={road}&light={light}&step=1&w=1920&h=1080');g.wait_for_function('window.GAME||window.GPUERR',timeout=60000);g.wait_for_function("document.getElementById('msg')?.textContent===''||!document.body.classList.contains('loading')",timeout=60000)
            r=g.evaluate(TIME)
            for n,(k,most,s,own) in r.items():print(f"{n:9} {light:8} {k:.2f} times its start, which takes {own:.1f} ms. the slowest place {most:.2f}, at {s:.0f} m",flush=True);had[n+'/'+light]=round(max(1,k),2)
            g.close()
    b.close()
if not check:open(f,'w').write("""// How long a picture takes on this card, for the warm-up before a ride (play.js, duo.js). It is timed at the start of the road only.
// Other programs, and a chip that is not awake yet after the loading, only ever make a picture look slower than it is. An M1 takes half a second to wake up. So it is timed again until it has not got faster twice, for .6 seconds at least, and the best time counts
export const settled=async(time,warm)=>{const t0=performance.now();let t=await time(),n=0;if(warm)while(performance.now()-t0<2500){const was=t;t=Math.min(t,await time());n=t<was*.97?0:n+1;if(n>1&&performance.now()-t0>600)break}return t};
// how much longer a picture takes at the slow places of a road than at its start (nine tenths of the road are no slower), on an Apple M1 Pro. The line below is written by k2/hard.py
"""+'export const HARD='+json.dumps(dict(sorted(had.items())),separators=(',',':'))+';\n')
