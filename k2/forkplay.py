# the fork on the real page, with 1 (Nico beside him) to 4 riders. forkplay.py n=2 way=right|left gap=12 out=/tmp/fp.
# fork=2: the second one, below Buchen, where right is Schiers and left (straight on) is Rüti. run: the road chosen on the start screen, kueblis if nothing is said, for the second fork schiers or rueti
# bots=2: so many bots with them. lead=bot: they are in front, and the first of them goes where nico= says
# way: which way the first one goes, by the autopilot of that road. nico=left|right: n=1, Nico is ahead and goes there by himself, for whoever plays holds back. slow=1: the first one rolls past the fork at walking pace, and it is the second one who goes there (way), before anything is chosen. again=1: afterwards to the finish, and once more from the top, then the way then=left|right. phone=1: as on a phone. ride=1: only the ride from the top at its natural pace and size, and the times in ms between two pictures while the second world is made, then on the same stretch with nothing to make
from man import *
N=int(args.get('n','2'));way=args.get('way','right');nico=args.get('nico');gap=float(args.get('gap','12'));VW,VH=map(int,args.get('view','1280x720').split('x'));out=args.get('out','/tmp/fp');TWO=args.get('fork')=='2';ROAD=args.get('run','schiers' if TWO else 'kueblis');AT=7790 if TWO else 2204
PATCH={
 'duo.js':[("const h=!!p.jab;p.jab=false;return{","const h=!!p.jab;p.jab=false;const a=window.PILOT?.(p.q);return a||{"),("if(document.hidden||!party&&(paused||","if(window.STOP||!party&&(paused||")],
 'play.js':[("const a=mine?input(h):null","const a=mine?window.PILOT?.(g)||input(h):null"),("if(real>.25&&!Q.has('slow')||paused||testing||prep||document.hidden||far())","if(window.STOP||real>.25&&!Q.has('slow')||paused||testing||prep||far())")]}
_g=Hd.do_GET
def g3(s):
    p=s.path.split('?')[0].lstrip('/')
    if p in PATCH:
        t=open(ROOT+'/'+p).read()
        for a,b in PATCH[p]:assert t.count(a)==1,(p,a);t=t.replace(a,b)
        b_=t.encode();s.send_response(200);s.send_header('Content-Length',str(len(b_)));s.send_header('Content-Type','text/javascript');s.end_headers();s.wfile.write(b_);return
    return _g(s)
Hd.do_GET=g3
SET='''async([at,gap,way,nico,slow])=>{const W=await import('./world.js'),G=await import('./game.js'),{project}=await import('./lane.js'),race=RIDE.race,fork=race?race.fork:RIDE.fork,A=race?race.all:[RIDE.g];window.FK=fork;window.ALL=()=>race?race.all:[RIDE.g,RIDE.g.mate.r];window.RUN_=()=>W.RUN.name;window.FIN=()=>W.FINISH;
  const CARE=[8,5.5,2.2,.6,.8];
  // every fall is said, with its place and its reason
  if(!window.FELL)window.FELL=setInterval(()=>ALL().forEach((q,i)=>{if(q.crash&&!q.said)console.warn(`rider ${i+1} falls at ${q.s.toFixed(1)} ${q.u.toFixed(2)} v${q.v.toFixed(1)}: ${q.why}, after ${q.time.toFixed(1)} s`);q.said=!!q.crash}),30);
  if(race&&LEAD)fork.toss=(nico==='right')===(W.RUN.name==='kueblis'||W.RUN.name==='rueti'&&fork.at===1);if(race)A.forEach((q,i)=>{if(LEAD)i=A.length-1-i;q.reset(at-i*gap,14,i%2?.6:-.6);q.mine=true;q.brake=CARE});else{RIDE.mine=true;const g=RIDE.g;g.reset(at,nico?12:16,-.6);g.mine=true;g.brake=CARE;if(nico){fork.toss=(nico==='right')===(W.RUN.name==='kueblis'||W.RUN.name==='rueti'&&fork.at===1)}else{g.mate.r.reset(at-gap,12,.6)}}
  const o=fork.ways.find(r=>(way==='right')===(r.name!=='kueblis'&&!(fork.at&&r.name==='rueti'))),pilot=q=>{const L=fork.line(o),p=W.place(q.path,q.s,q.u,0),x=project(L,p[0],p[1],q.s),t=q.path.at(q.s).h+q.slip-L.at(x[0]).h,slip=t-2*Math.PI*Math.round(t/2/Math.PI),was=W.RUN;W.use(o);const a=G.autopilot(Object.create(q,{path:{value:L},s:{value:x[0]},u:{value:x[1]},slip:{value:slip},vu:{value:q.v*Math.sin(slip)}}));W.use(was);return a};
  window.PILOT=q=>{if(nico&&!race&&!fork.way)return{...G.autopilot(q),slide:q.v>8,tuck:false};const near=!fork.way&&!nico&&q.way>fork.of(W.RUN).AT-60&&fork.ready;if(near&&slow&&q===A[0])return{...G.autopilot(q),slide:q.v>5.6,tuck:false};return near&&q===A[slow?1:0]&&W.RUN!==o?pilot(q):G.autopilot(q)}}'''
SET=SET.replace('LEAD',"true" if args.get('lead')=='bot' else 'false')
STATE='''()=>ALL().map(q=>[q.s.toFixed(1),q.u.toFixed(2),"v"+q.v.toFixed(1),q.crash?"FALLEN "+q.why:"",q.falls?q.falls+" falls":""].join(" ")).join(" | ")+"  "+RUN_()+(FK.first?" first "+(FK.first.no??"")+(FK.first===ALL()[0]?"(his)":""):"")+(FK.way?" chosen "+FK.way.name+" sent "+FK.sent.length:"")'''
TIME='''async()=>{const G=await import('./game.js');window.PILOT=q=>G.autopilot(q);const F=(RIDE.race||RIDE).fork,T=()=>RIDE.race?RIDE.race.a.time:RIDE.g.time,wait=f=>new Promise(r=>{const l=()=>f()?r():requestAnimationFrame(l);l()});
  // the times between the pictures that are really drawn: with each of them his clock goes on
  const ride=stop=>new Promise(r=>{const o=[];let t=T(),last=0,t0=performance.now();const l=()=>{const n=performance.now();if(T()!==t){t=T();if(last)o.push([n-last,n-t0]);last=n}stop(n-t0)?r(o):requestAnimationFrame(l)};requestAnimationFrame(l)});
  await wait(()=>F.asked);const t0=performance.now(),a=await ride(()=>F.ready),took=performance.now()-t0;RIDE.again?RIDE.again():dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));await wait(()=>T()<.2);const b=await ride(t=>t>took);
  return{took,scale:RIDE.scale,rate:RIDE.rate,rides:[a,b].map(l=>{const s=l.map(x=>x[0]).sort((x,y)=>x-y),q=x=>s[Math.floor((s.length-1)*x)]?.toFixed(1);return`${l.length} pictures, usual ${q(.5)}, 1 in 20 over ${q(.95)}, 1 in 100 over ${q(.99)}, longest ${l.slice().sort((x,y)=>y[0]-x[0]).slice(0,8).map(x=>x[0].toFixed(0)+' at '+(x[1]/1000).toFixed(1)+' s').join(', ')}`})}}'''
PIC='''async()=>{const u=await GAME.read(.9);let m=document.getElementById('_p');if(!m){m=new Image();m.id='_p';m.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;object-fit:fill';document.getElementById('c').after(m)}m.src=u;m.style.display='';await m.decode();return u}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    c=b.new_context(viewport={'width':VW,'height':VH},**({'has_touch':True,'is_mobile':True,'user_agent':'Mozilla/5.0 (Linux; Android 14) Mobile'} if args.get('phone') else {}));g=c.new_page()
    g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') and 'unusual' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?run={ROAD}&players={N}&bots={args.get("bots","0")}{"" if args.get("ride") else "&warm=0&slow=1"}{"" if args.get("ride") and "scale" not in args else "&scale="+args.get("scale",".6")}&off=1')
    g.wait_for_function('window.RIDE||window.GPUERR',timeout=400000);print('err',g.evaluate('window.GPUERR'))
    if args.get('ride'):
        r=g.evaluate(TIME);print(f"the second world took {r['took']/1000:.1f} s, size of the picture {r['scale']}, aiming for {r['rate']} a second")
        for n,x in zip(('while it is made','the same ride once more, with nothing to make'),r['rides']):print(f'{n}: {x}')
        print('err',g.evaluate('window.GPUERR'));b.close();sys.exit()
    if args.get('phone'):g.wait_for_timeout(4000);print('fork',g.evaluate('({ready:(RIDE.fork||RIDE.race.fork)?.ready,asked:(RIDE.fork||RIDE.race.fork)?.asked,worlds:Object.keys(GAME.places)})'));b.close();sys.exit()
    # to the second fork they are set down half a kilometre above it: there it takes the place of the first one, and the other road is made ready
    if TWO:g.evaluate('''async()=>{const G=await import('./game.js');window.PILOT=q=>G.autopilot(q);if(!RIDE.race)RIDE.mine=true;const A=RIDE.race?RIDE.race.all:[RIDE.g,RIDE.g.mate.r];A.forEach((q,i)=>q.reset(7300-i*6,14,i%2?.6:-.6))}''');g.wait_for_function('(RIDE.race||RIDE).fork.at===1',timeout=60000)
    try:g.wait_for_function('(RIDE.race?RIDE.race.fork:RIDE.fork).ready',timeout=200000)
    except Exception:print('THE SECOND WORLD IS NOT READY')
    g.evaluate(SET,[float(args.get('at',str(AT-114))),gap,way,nico,args.get('slow')]);say=lambda l:print(l,g.evaluate(STATE),flush=True);n_=0;SHEET=[]
    def until(js,l,t=120):
        try:g.wait_for_function(f'(()=>{{const l=ALL().reduce((a,b)=>b.way>a.way?b:a);if({js}){{window.STOP=true;return true}}}})()',polling='raf',timeout=t*1000)
        except Exception as e:print('TIMEOUT',l)
        say(l)
    def pic(k):g.evaluate(PIC);g.screenshot(path=f'{out}_{k}.png');g.evaluate("()=>{document.getElementById('_p').style.display='none';window.STOP=false}")
    until(f'FK.asks||FK.soon&&l.way>{AT-184}','asked');pic('a');until(f'l.way>{AT+2}','fork');pic('b')
    # a picture every .15 s until a second after the choice
    fr=[];t0=None;ws=None
    for i in range(80):
        u=g.evaluate(PIC);fr.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((640,360)));w=g.evaluate(STATE);print(' ',i,w,flush=True)
        was,ws=ws,g.evaluate('ALL().map(q=>q.way)')
        if ' chosen ' not in w and was and any(a<b-5 for a,b in zip(ws,was)):g.screenshot(path=f'{out}_s.png')   # somebody was set back before anything was chosen
        if ' chosen ' in w:
            if t0 is None:t0=i;g.screenshot(path=f'{out}_c.png')
            if i-t0==5:g.screenshot(path=f'{out}_d.png')
            if i-t0>=12:break
        g.evaluate("()=>{window.T_=ALL()[0].time;window.STOP=false}");g.wait_for_function('(()=>{if(ALL()[0].time-T_>=.145){window.STOP=true;return true}})()',polling='raf',timeout=60000)
    k=fr[max(0,(t0 or 12)-11):][:24];o=Image.new('RGB',(640*4,360*-(-len(k)//4)))
    for i,m in enumerate(k):o.paste(m,(i%4*640,i//4*360))
    o.save(out+'_film.jpg',quality=88);g.evaluate("()=>{document.getElementById('_p').style.display='none';window.STOP=false}")
    until(f'ALL().every(q=>q.way>{AT}+150)','150 m on');pic('e')
    if args.get('again'):
        g.evaluate('()=>{const A=RIDE.race?RIDE.race.all:[RIDE.g];A.forEach((q,i)=>{const t=q.time;q.reset(FIN()-30-i*3,16,i%2?.6:-.6);q.mine=true;q.time=300+i})}');until('ALL().every(q=>q.done)&&(!RIDE.race||RIDE.over>1.3)&&(RIDE.race||document.body.classList.contains("over"))','finish');pic('f')
        g.keyboard.press('Space');g.wait_for_timeout(200);until('l.way<200&&l.time>.4','again');print('  worlds',g.evaluate('({way:FK.way?.name,ready:FK.ready,asks:FK.asks,here:RUN_(),other:FK.other.name,cones:ALL()[0].cones.list.length,kept:Object.keys(localStorage).map(k=>k+"="+localStorage[k].slice(0,90))})'));pic('g')
        g.evaluate(SET,[2090,gap,args.get('then','left'),None,None])
        until('FK.asks||FK.soon&&l.way>2204-184','asked again');pic('h');until('FK.way','chosen again');pic('i');until('ALL().every(q=>q.way>2204+100)','100 m on');pic('j')
    print('err',g.evaluate('window.GPUERR'));b.close()
