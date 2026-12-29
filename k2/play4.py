# the real thing with 3 or 4 people: play4.py n=4 pads=2 at=2600. HUD and picture together
from man import *
N=int(args.get('n','4'));PD=int(args.get('pads','2'));at=float(args.get('at','2600'));VW,VH=map(int,args.get('size','1280x720').split('x'));out=args.get('out',f'/tmp/p{N}')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    g=b.new_page(viewport={'width':VW,'height':VH});g.on('console',lambda m:print('>',m.text[:600]) if m.type in('error','warning') and 'unusual' not in m.text else None);g.on('pageerror',lambda e:print('!',str(e)[:900]))
    g.add_init_script('''window.PADS=Array.from({length:%d},(_,i)=>({id:"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>window.PADS;'''%PD)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?run={run}&players={N}&warm=0&slow=1&scale={args.get("scale",".5")}&off=1')
    g.wait_for_function('window.RIDE||window.GPUERR',timeout=400000);print('err',g.evaluate('window.GPUERR'))
    st=lambda l:print(l,g.evaluate('''()=>RIDE.race.all.map(q=>[q.s.toFixed(1),q.u.toFixed(2),q.v.toFixed(1),q.crash.toFixed(2),q.place].join(" ")).join(" | ")+" t "+RIDE.race.a.time.toFixed(2)+" over "+RIDE.over.toFixed(1)+" "+[...document.querySelectorAll(".d_end:not(.off)")].map(e=>e.innerText.replace(/\\n/g,' / ')).join(' || ')'''))
    def until(js,l,t=200):
        try:g.wait_for_function(js,timeout=t*1000)
        except Exception as e:print('TIMEOUT',l)
        st(l)
    def pic(n):
        g.evaluate('''async()=>{const u=await GAME.read(.92);let m=document.getElementById('_p');if(!m){m=new Image();m.id='_p';m.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;object-fit:fill';document.getElementById('c').after(m)}m.src=u;await m.decode()}''');g.screenshot(path=n)
    until('RIDE.P[0].fade<.1','opened');print(g.evaluate('RIDE.P.map(p=>p.pad+": "+p.tip.innerText)'));print('keys on the road:',g.evaluate("(document.body.innerText.match(/Keys [^\\n]*/g)||[]).join()") or 'none')
    pic(out+'_a.png')
    g.evaluate('at=>{const A=RIDE.race.all;A.forEach((q,i)=>{q.reset(at-i*4.5,14,i%2?.7:-.7);q.mine=true;q.time=20+i*0});window.T0=A[0].time}',at)
    until('RIDE.race.a.time>T0+.25','riding');pic(out+'_b.png')
    if args.get('end'):
        g.evaluate('()=>{const A=RIDE.race.all,F=A[0].path.len;return import("./world.js").then(W=>{A.forEach((q,i)=>{q.reset(W.FINISH-3-i*2,16,i%2?.7:-.7);q.mine=true;q.time=80+i})})}');until('RIDE.race.home>1','finish');pic(out+'_c.png');until('RIDE.over>0.05','over',300);g.wait_for_timeout(700);pic(out+'_d.png')
    print('err',g.evaluate('window.GPUERR'));b.close()
