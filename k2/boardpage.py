# the best times on the real page with the real rider: boardpage.py n=1..4 at the finish, or start=1 the second page of the start screen. it serves the game itself, with a file of best times of its own that is thrown away
# n=2 pads=1: the first one has a gamepad. phone=1: a finger, 390x844. size=1440x810. run=kueblis. have=3: so many lines are there already. time=520: how long the (first) ride took. name=Ben: what is typed. first=1: only the end as it is shown, nothing typed
# start=1 sizes=1440x810,390x844 have=0,3,10 roads=4: with so many roads in the list, the further ones are copies
import sys,os,re,json,base64,threading,tempfile,sqlite3,pathlib
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);A=lambda k,d:args.get(k,d);N=int(A('n','1'));run=A('run','kueblis');out=A('out','/tmp/board');phone=A('phone','')=='1';VW,VH=map(int,A('size','390x844' if phone else '1440x810').split('x'))
file=tempfile.mktemp('.db');LINES=[('Lea',498.3,'2026-12-20'),('Benedikt',502.71,'2026-12-24'),('<b>x</b>',511.04,'2026-12-26'),('Jürg',518.9,'2026-12-26'),('Anna-Katrina',523.5,'2026-12-27'),('Mo',530.2,'2025-08-02'),('Wilhelmina M',541.7,'2026-12-27'),('Zoë',555.5,'2026-12-27'),('Tim',560,'2026-12-27'),('Player 2',571.3,'2026-12-27')]
def fill(k,road=run):
    with serve.open_(file) as c:
        c.execute('DELETE FROM best')
        for n,t,d in LINES[:k]:serve.add(c,[road,n,t*float(A('by','1')),0,1,d])
srv=serve.server(0,file);threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://localhost:{srv.server_port}/index.html'
kept=lambda:[tuple(r) for r in sqlite3.connect(file).execute('SELECT road,name,time,falls,players,date FROM best ORDER BY time')]
PADS='''window.PADS=Array.from({length:%d},(_,i)=>({id:"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>window.PADS;'''%int(A('pads','0'))
PIC='''async()=>{const u=await GAME.read(.92);let m=document.getElementById('_p');if(!m){m=new Image();m.id='_p';m.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;object-fit:fill;pointer-events:none';document.getElementById('c').after(m)}m.src=u;m.style.display='';await m.decode()}'''
def watch(g):g.on('console',lambda m:print('>',m.text[:400]) if m.type in('error','warning') and 'unusual' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    ctx=lambda w,h,f:b.new_context(viewport={'width':w,'height':h},**({'has_touch':True,'is_mobile':True,'user_agent':'Mozilla/5.0 (Linux; Android 14) Mobile'} if f else {}))
    if A('start',''):
        for size in A('sizes','1440x810,960x540,2560x1440,390x844').split(','):
            w,h=map(int,size.split('x'));c=ctx(w,h,w<600);g=c.new_page();watch(g);g.add_init_script("localStorage.setItem('low-sun-best-2-kueblis-3','{\"t\":510.2,\"g\":505}')")
            if A('roads',''):
                t=(serve.ROOT/'site/mountains.js').read_text('utf-8');t+=f"\n{{const R=MOUNTAINS[0].roads;for(let i=R.length;i<{int(A('roads','4'))};i++)R.push({{...R[1],name:'further'+i,title:['Rüti','Fideriser Heuberge'][i%2]}})}}"
                g.route('**/mountains.js',lambda r:r.fulfill(body=t,content_type='text/javascript'))
            for k in map(int,A('have','0,3,10').split(',')):
                fill(k);g.goto(U+'?roads=all&pick=kueblis&k='+str(k));g.wait_for_selector('#s_ride',state='visible',timeout=30000);g.wait_for_timeout(1700);g.screenshot(path=f'{out}_{w}_{k}.png');print(size,k,g.evaluate('''()=>{const e=document.getElementById('lb_line'),l=document.getElementById('p_list');return{line:e&&!e.hidden?[...e.children].filter(x=>x.offsetTop<e.clientHeight).map(x=>x.innerText.replace(/\\s+/g,' ')):null,scrolls:l.scrollHeight>l.clientHeight+1}}'''))
            c.close()
        b.close();os.path.exists(file) and os.remove(file);sys.exit()
    fill(int(A('have','3')));g=ctx(VW,VH,phone).new_page();watch(g);g.add_init_script(PADS)
    g.goto(f'{U}?run={run}&players={N}&warm=0&slow=1&off=1&scale={A("scale","1")}');g.wait_for_function('window.RIDE||window.GPUERR',timeout=50000);print('err',g.evaluate('window.GPUERR'))
    def pic(k):g.wait_for_timeout(120);g.evaluate(PIC);g.screenshot(path=f'{out}_{k}.png');g.evaluate("()=>{document.getElementById('_p').style.display='none'}")
    # to the line: from a little way before it, and the clock as after a whole ride
    def finish(t):g.evaluate('''async t=>{const F=(await import('./world.js')).FINISH,R=RIDE.race,A=R?R.all:[RIDE.g];if(!R)RIDE.mine=true;A.forEach((q,i)=>{q.reset(F-24-i*3,17,i%2?.6:-.6);q.mine=true;q.time=t+i*7})}''',t);g.wait_for_function("RIDE.race?RIDE.over>1.3:document.body.classList.contains('over')",timeout=60000);g.wait_for_timeout(900)
    say=lambda l:print(l,g.evaluate('''()=>({boxes:[...document.querySelectorAll('.lb')].map(e=>e.innerText.replace(/\\s*\\n\\s*/g,' / ')),ended:!document.querySelector('#end.off')||!!window.RIDE.over,focus:document.activeElement.className})'''),flush=True)
    def room():
        for r in g.evaluate('''()=>{const R=[...document.querySelectorAll('.half:not(.d_board)')].map(e=>[e,e.querySelector('.d_end')]);if(!R.length)R.push([document.documentElement,document.getElementById('end')]);return R.map(([e,d])=>{const p=e.getBoundingClientRect(),q=[...d.querySelectorAll('b,span,p,ol,input,kbd')].filter(x=>x.offsetWidth&&x.textContent+x.value!=='').map(x=>{const r=document.createRange();r.selectNodeContents(x);const a=x.getBoundingClientRect(),b=r.getBoundingClientRect();return x.matches('input,ol,kbd')||!b.width?a:b});const f=(v,a,n)=>Math.round((v-a)/n*100);return{words_from_x:f(Math.min(...q.map(r=>r.left)),p.left,p.width),to_x:f(Math.max(...q.map(r=>r.right)),p.left,p.width),from_y:f(Math.min(...q.map(r=>r.top)),p.top,p.height),to_y:f(Math.max(...q.map(r=>r.bottom)),p.top,p.height)}})}'''):print('  room, in %',r)
    b_=lambda i,k,on:g.evaluate('([i,k,on])=>{const b=PADS[i].buttons[k];b.pressed=on;b.value=+on}',[i,k,on])
    def tap(i,k):b_(i,k,True);g.wait_for_timeout(70);b_(i,k,False);g.wait_for_timeout(70)
    T=float(A('time','520'));g.wait_for_timeout(1200);finish(T);say('finish');room();pic('a')
    if not A('first',''):exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'boardtype.py')).read())
    print('err',g.evaluate('window.GPUERR'));b.close()
os.path.exists(file) and os.remove(file)
