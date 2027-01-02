# where do walls and parapets of stone reach into the lane that is ploughed in winter? every triangle of the houses and walls of a road, as they are drawn, against the lane, metre for metre. stones.py [run=heusnow,preda]
# prints the rows for the run file (stones.js): from, to, side (1 right, -1 left), how far it reaches in, how high it stands over the road, metres. and says whether those that are there still fit: run it after a change of the lane (WIDE) or of the world. 0: they do
import sys,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):   # the still world is asked for its triangles, so it has to be found
        if s.path.split('?')[0]!='/scene.js':return super().do_GET()
        t=open(ROOT+'/scene.js',encoding='utf-8').read();o='Object.assign(this,{kit,W,J,path});';assert t.count(o)==1;b=t.replace(o,o+'globalThis.SCENE=this;').encode();s.send_response(200);s.send_header('Content-Type','text/javascript');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
# LOW, HIGH: what counts is what stands between his runners and his shoulders. NEAR: and reaches at least so near the edge of the lane, m. APART: two of them so close behind each other are one, m. BEHIND, TALL: a wall higher than TALL counts from so far behind the edge on: he does not get there, but the camera would, and who falls (reach less than 0). posts (kinds 6 to 7) are thin and stand at the very edge
FIND="""async()=>{const W=await import('./world.js'),R=W.RUN,P=SCENE.path,a=R.START[0],z=W.FINISH,C=8,LOW=.15,HIGH=1.3,NEAR=-.05,BEHIND=-.5,TALL=1.2,APART=16,M=new Map(),key=(x,y)=>Math.floor(x/C)*100003+Math.floor(y/C),best=new Map();
 for(let s=a-20;s<z+20;s+=2){const p=P.at(s);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=key(p.x+i*C,p.y+j*C);(M.get(k)||M.set(k,[]).get(k)).push(s)}}
 const on=(x,y,h)=>{let last=-99;for(const s0 of M.get(key(x,y))||[]){const p=P.at(s0),t=(x-p.x)*Math.sin(p.h)+(y-p.y)*Math.cos(p.h),s=s0+t;if(Math.abs(t)>1.6||s-last<2||s<a||s>z)continue;last=s;const q=P.at(s),u=(x-q.x)*Math.cos(q.h)-(y-q.y)*Math.sin(q.h),e=W.halfAt(s)-Math.abs(u),d=h-q.z;if(e<BEHIND||e>2||d<LOW||d>9)continue;const k=(u>0?1:-1)*Math.round(s),b=best.get(k)||[-9,0,0];if(d<HIGH)b[0]=Math.max(b[0],e);if(e>=NEAR)b[1]=Math.max(b[1],d);b[2]=Math.max(b[2],d);best.set(k,b)}};
 for(const{V,cut}of SCENE.nets.tunnel.loads)for(let i=0,I=cut?.index||[];i<I.length;i+=3){const Q=[I[i]*12,I[i+1]*12,I[i+2]*12],k=V[Q[0]+8];if(k>=6&&k<8)continue;const lo=[0,1].map(c=>Math.min(...Q.map(q=>V[q+c]))),hi=[0,1].map(c=>Math.max(...Q.map(q=>V[q+c])));if(hi[0]-lo[0]>80||hi[1]-lo[1]>80)continue;let any=false;for(let x=lo[0];x<=hi[0]+C&&!any;x+=C)for(let y=lo[1];y<=hi[1]+C;y+=C)if(M.has(key(x,y))){any=true;break}if(!any)continue;
  const L=(p,q)=>Math.hypot(...[0,1,2].map(c=>V[p+c]-V[q+c])),m=Math.min(400,Math.ceil(Math.max(L(Q[0],Q[1]),L(Q[1],Q[2]),L(Q[0],Q[2]))/.2)+1);for(let k=0;k<=m;k++)for(let j=0;j<=m-k;j++){const f=[1-k/m-j/m,k/m,j/m],at=c=>f[0]*V[Q[0]+c]+f[1]*V[Q[1]+c]+f[2]*V[Q[2]+c];on(at(0),at(1),at(2))}}
 const o=[];for(const side of[1,-1])for(const s of[...best.keys()].filter(k=>k*side>0&&(best.get(k)[0]>NEAR||best.get(k)[2]>=TALL&&best.get(k)[0]>BEHIND)).map(Math.abs).sort((x,y)=>x-y)){const[e,h_,all]=best.get(s*side),h=e>NEAR?h_:all,l=o.findLast(q=>q[2]===side&&q[3]>NEAR===e>NEAR);if(l&&s-l[1]<APART){l[1]=s;l[3]=Math.max(l[3],e);l[4]=Math.max(l[4],h)}else o.push([s,s,side,e,h])}
 return{rows:o.map(([a,b,d,e,h])=>[a,b,d,+(e>NEAR?Math.max(0,e):e).toFixed(2),+h.toFixed(1)]),has:R.STONE||[]}}"""
wrong=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for run in A.get('run','heusnow,preda').split(','):
        g=b.new_page();g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={run}&w=320&h=180');g.wait_for_function('window.GAME||window.GPUERR',timeout=180000);g.evaluate('Promise.all([GAME.whole,GAME.coming.all()])');o=g.evaluate(FIND);g.close()
        off=[r for r in o['rows'] if not any(h[2]==r[2] and h[0]<=r[0]+1 and h[1]>=r[1]-1 and h[3]>=r[3]-.02 for h in o['has'])];wrong+=len(off)
        print('ok   ' if not off else 'WRONG',run,len(o['rows']),'walls in the lane or close behind its edge'+(f', not in the run file: {off}' if off else ''));print('   STONE:['+','.join('['+','.join(f'{x:g}' for x in r)+']' for r in o['rows'])+']')
    b.close()
sys.exit(1 if wrong else 0)
