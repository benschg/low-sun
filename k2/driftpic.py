# the sledge standing across, on the graphics card, frames in a row. driftpic.py out= rows=<metre>:<km/h>:<what>:<ground>[:<view>],... n=8 every=6 (thirtieths of a second) cell=512x288 run=heusnow
# what: drift (brake and right, held at 25 degrees, caught after 1.6 s), left (the same to the left), bend (for as long as the bend it is in, as far as the lane lets him), spin (both keys stay down), over (across on ice, and then the ice ends), brake (only the brake), ride (nothing), hard (only the key to the right), auto (he rides by himself). the keys go by what he sees a quarter second late, as in k2/drifts.mjs
# far (held at 45 degrees), late (both keys until it is told, then against it), small (15 degrees). lie=1: he comes to it lying down. sit=1: with auto, he sits all the way. look=0,0,0,0,0,1,2,0,0,0: what he wears, his stance and his build (looks.js)
# view a120: from any side, degrees from ahead (90 his right side), a120/8/2.4: so many degrees up, so many metres away. several with + between them: the same pictures from each, one row for each
# bank=.45: all the while he is kept so near to the bank on his right, metres from his middle to the edge of the lane, -.45: on his left
# no=CORNERS|DUST: without these (the names stand in main.js, on)
# res=1920x1080 crop=.2,.4,.9,1: drawn that large, and only this part of it shown in the cell (left, top, right, bottom). time=1: how long the card takes for each of these pictures with what flies and lies there and without, ms
# ground: snow, ice, loose, or own: what lies there. view: ride (the camera of the game), side, above, front, back
import sys,http.server,threading,functools,base64,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);W,H=map(int,A.get('cell','512x288').split('x'));n=int(A.get('n','8'));cols=int(A.get('cols',n));RW,RH=map(int,A.get('res',A.get('cell','512x288')).split('x'));CUT=[float(x) for x in A.get('crop','0,0,1,1').split(',')]
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
START="""async o=>{const W=await import('./world.js'),G=await import('./game.js'),V=await import('./vehicles.js'),N=await import('./snow.js'),D_=await import('./drift.js');await V.need(o.on);const r=new G.Ride();r.vehicle=o.on;r.traffic.step=()=>{};r.reset(o.s-o.v*1.2,o.v,o.bank?Math.sign(o.bank)*(W.halfAt(o.s-o.v*1.2)-Math.abs(o.bank)):0);r.traffic.clear();r.mine=true;const own=r.wx,gr={snow:{},ice:{ice:1},loose:{snow:.9}};let v,t=0,T=0,steer=0,q=[],t0=0,said=[];const D=Math.PI/180;
 const lay=k=>{const on={ice:0,snow:0,grit:0,clear:0,...gr[k]};return{...own,...N.under(on,r.build,{}),on,step(){},view:()=>own.view(),ahead:null,line:null}};let kind=o.ground;if(kind!=='own')r.wx=lay(kind);
 const keys=()=>{const x=r.drift/D,K=x=>r.path.at(r.s+x).k,z=o.what==='left'?-1:o.what==='bend'?r.z||=Math.sign([4,8,12,16].map(K).reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a)):1,y=x*z,w=y+r.spin/D*z*.28,k=(a,b)=>z>0?{r:a,l:b}:{l:a,r:b};if(!t0&&y>14)t0=T;if(o.what==='ride')return{u:1};if(o.what==='brake')return{s:1};if(o.what==='hard')return{r:1};if(o.what==='spin')return{s:1,r:1};if(o.what==='over')return{s:1,r:1};
  const A={far:44,small:15}[o.what]||25;if(o.what==='late'){if(!r.told&&D_.tells_(r))r.told=1;return r.told?(w>9?k(0,1):{}):{s:1,r:1}}
  if(o.what==='bend'){const aim=26+Math.max(-9,Math.min(12,-(r.u+r.vu*.3)*z*9));if(K(r.v*.45+1)*z>1/22)return y<13&&w<20?{s:1,...k(1,0)}:w<aim-2?k(1,0):w>aim+12?k(0,1):{};return w>9?k(0,1):{u:T>1}}
  return t0&&T>t0+1.6?(w>9?k(0,1):{}):y<13&&w<20&&w<A?{s:1,...k(1,0)}:w<A-1?k(1,0):w>A+13?k(0,1):{}};
 const cam=w=>{if(w==='ride')return v.c;const m=v.r.m,P=[m[12],m[13],m[14]],h=r.path.at(r.s).h+r.slip,[az,el,far]=w[0]==='a'&&w!=='above'?w.slice(1).split('/').map(Number):[],a=az!==undefined?Math.PI+az*D:{side:Math.PI/2,front:Math.PI-.45,back:.35,above:0}[w],f=[Math.sin(h+a),Math.cos(h+a)],e=(el??14)*D,L=far||2.6,Q=w==='side'?2.9:3.6;const c=az!==undefined?[P[0]-f[0]*L*Math.cos(e),P[1]-f[1]*L*Math.cos(e),P[2]+.3+L*Math.sin(e)]:w==='above'?[P[0]-f[0]*.8,P[1]-f[1]*.8,P[2]+5.2]:[P[0]-f[0]*Q,P[1]-f[1]*Q,P[2]+(w==='side'?1.7:1.5)],F=W.nrm([P[0]-c[0],P[1]-c[1],P[2]+(az!==undefined?.42:.25)-c[2]]),R=W.nrm(W.cross(F,[0,0,1]));return{...v.c,c,F,R,U:W.cross(R,F),fov:46}};
 const keep=()=>{if(o.bank){const z=Math.sign(o.bank);r.vu+=((z*(W.halfAt(r.s)-Math.abs(o.bank))-r.u)*3-r.vu)*.02}};
 window.STEP=k=>{for(let i=0;i<k*4;i++){keep();if(r.s<o.s-2&&!T){const a=G.autopilot(r);r.step(1/120,{steer:a.steer,slide:false,tuck:!!o.lie});r.drift=r.spin=0;if(o.what!=='auto')r.v=o.v}else if(o.what==='auto'){T+=1/120;const a=G.autopilot(r);if(o.sit)a.tuck=false;r.step(1/120,a)}else{T+=1/120;if(o.what==='over'&&kind==='ice'&&Math.abs(r.drift)>.8){kind='loose';const b=lay('loose'),a=r.wx;let e=0;r.wx={...a,on:{...a.on},step(dt){e=1-Math.exp(-dt/.12);for(const n of['grip','roll','brake'])this[n]+=(b[n]-this[n])*e;for(const n in b.on)this.on[n]+=(b.on[n]-this.on[n])*e}}}
   q.push([T,keys()]);while(q.length>1&&q[1][0]<=T-.25)q.shift();const c=q[0][0]<=T-.25?q[0][1]:{},x=(c.r?1:0)-(c.l?1:0);steer+=(x-steer)*(1-Math.exp(-(x?9:14)/120));r.step(1/120,{steer,slide:!!c.s,tuck:!!c.u})}
   for(const e of r.events.splice(0))if(/drift|caught|spun|tipped|crash/.test(e[0]))said.push(e[0]+' '+T.toFixed(1))}t+=k/30;v=r.view();v.mate=null;return[r.s,r.v*3.6,r.u,r.drift/D,r.tilt/D,r.crash,T,W.halfAt(r.s),said.join(', ')]};window.SHOW=async(dt,w=o.view.split('+')[0])=>{GAME.frame({...v,c:cam(w)},dt,100+t);await GAME.D.queue.onSubmittedWorkDone()};window.COST=async()=>{const S=GAME.stats,o=[];for(const no of[null,/^(DUST|MARKS)$/]){const l=[];S.no=no;for(let i=0;i<14;i++){await SHOW(1e-5);await new Promise(r=>setTimeout(r,12));if(i>3)l.push(S.gpu)}l.sort((a,b)=>a-b);o.push(l[l.length>>1])}S.no=null;return o}}"""
rows=[(r.split(':')+['ride'])[:5] for r in A['rows'].split(',')];R=-(-n//cols);views=[r[4].split('+') for r in rows];at=[sum(len(x) for x in views[:j]) for j in range(len(rows)+1)];sheet=Image.new('RGB',(W*cols,H*R*at[-1]))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_page();'look' in A and g.add_init_script(f"localStorage.setItem('low-sun-looks','[[{A['look']}]]')");g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?step=1&run={A.get("run","heusnow")}&w={RW}&h={RH}&vehicle={A.get("on","davos")}'+A.get('q',''));g.wait_for_function('window.GAME||window.GPUERR',timeout=120000);e=g.evaluate('window.GPUERR');print(e[:900]) if e else None;g.evaluate('Promise.all([GAME.whole,GAME.coming.all()])');g.wait_for_timeout(4000 if 'look' in A else 900)
    if A.get('no'):g.evaluate('n=>{GAME.stats.no=new RegExp(`^(${n})$`)}',A['no'])
    for j,q in enumerate(rows):
        s=float(q[0]);g.evaluate(START,dict(on=A.get('on','davos'),s=s,v=float(q[1])/3.6,what=q[2],ground=q[3],view=q[4],lie=A.get('lie')=='1',sit=A.get('sit')=='1',bank=float(A.get('bank','0'))));x=[0]*9
        while x[0]<s and not x[5]:x=g.evaluate('STEP(1)')
        for _ in range(int(A.get('from','0'))):x=g.evaluate('STEP(1)')
        g.evaluate('SHOW(1/30)');g.evaluate('SHOW(1/30)');cost=[]
        for i in range(n):
            for m,w in enumerate(views[j]):
                y=g.evaluate('async w=>{await SHOW(1/600,w);await SHOW(1/600,w);return GAME.read(.94)}',w);im=Image.open(io.BytesIO(base64.b64decode(y.split(',')[1])));im=im.crop([round(c*im.size[k%2]) for k,c in enumerate(CUT)]).resize((W,H),Image.LANCZOS);ImageDraw.Draw(im).text((6,4),f'{x[6]:.1f} s  {x[1]:.0f} km/h  across {x[3]:.0f}  tipped {x[4]:.0f}  u {x[2]:.1f} of {x[7]:.1f}{" FALL" if x[5] else ""}  {q[2]} {q[3]}',fill=(255,60,0));sheet.paste(im,((i%cols)*W,((at[j]+m)*R+i//cols)*H))
            if 'time' in A:c=g.evaluate('COST()');cost.append(c);print(f'  {x[6]:.2f} s  {c[0]:.2f} ms, without {c[1]:.2f}')
            # every thirtieth is drawn, so that what flies up is there
            for _ in range(int(A.get('every','6'))):x=g.evaluate('STEP(1)');g.evaluate('SHOW(1/30)')
        print(q,x[8],*([f'a picture {sum(c[0] for c in cost)/len(cost):.2f} ms, {sum(c[0]-c[1] for c in cost)/len(cost):.2f} of it for what flies and lies there, at most {max(c[0]-c[1] for c in cost):.2f}'] if cost else []))
    b.close()
sheet.save(A['out'],quality=88);print(A['out'])
