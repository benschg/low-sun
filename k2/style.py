# the wardrobe on the real page: style.py [people=1] [pads=0] [size=1440x810] [phone=1] [season=winter] [out=/tmp/style]
# season=winter: with a road in the snow picked, where the clothes are others (cold.js). what he wears in the other season must not change by it
# goes through the six kinds, chooses in each, and says what is not kept or does not fit on the screen. people=2 pads=2: both choose in the very same moment, each with his own gamepad. people=2 pads=0: both at one keyboard. needs a real graphics card for the pictures
import sys,os,threading,tempfile,json
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);n=int(A.get('people','1'));pads=int(A.get('pads','0'));phone=A.get('phone')=='1';snow=A.get('season')=='winter';own=slice(12,19) if snow else slice(0,12);W,H=map(int,A.get('size','390x844' if phone else '1440x810').split('x'));out=f"{A.get('out','/tmp/style')}_{n}_{pads}_{W}{'_snow' if snow else ''}";bad=[];c_=[0]
s=serve.server(0,tempfile.mktemp('.db'));threading.Thread(target=s.serve_forever,daemon=True).start()
PADS='''window.PADS=Array.from({length:%d},(_,i)=>({id:i%%2?"054c DualSense":"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>window.PADS;'''
def ok(what,yes,more=''):
    c_[0]+=1
    if not yes:bad.append(f'{what}: {more}');print('  WRONG:',what,more,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);g=b.new_context(viewport={'width':W,'height':H},has_touch=phone,is_mobile=phone,device_scale_factor=2 if phone else 1).new_page();g.set_default_timeout(20000);J=g.evaluate
    g.on('pageerror',lambda e:bad.append('! '+(e.stack or str(e))[:500]));g.on('console',lambda m:bad.append('> '+m.text[:400]) if m.type in('error','warning') and '404' not in m.text and 'unusual' not in m.text else None)
    g.add_init_script((PADS%pads if pads else '')+f"localStorage.setItem('low-sun-players','{n}')");g.goto(f'http://localhost:{s.server_port}/'+('#pick=heusnow' if snow else ''));g.wait_for_selector('#s_style',state='visible');g.wait_for_timeout(2500)
    press=g.tap if phone else g.click;press('#s_style');g.wait_for_function("document.querySelectorAll('.w_fig canvas.on').length===%d"%n);g.wait_for_timeout(900);g.screenshot(path=out+'_a.png');looks=lambda:json.loads(J("localStorage.getItem('low-sun-looks')||'null'") or 'null')
    fits=lambda:J("[...document.querySelectorAll('.wear :is(button,.w_says)')].filter(e=>{const r=e.getBoundingClientRect(),q=e.closest('.w_rows')?.getBoundingClientRect(),z=e.closest('.w_kinds')?.getBoundingClientRect();return r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||q&&(r.bottom>q.bottom+1||r.right>q.right+1)||z&&r.right>z.right+1}).map(e=>e.title||e.textContent)");J("window.LOOKS=null;import('./looks.js').then(m=>LOOKS=m.looks)");g.wait_for_timeout(100);now=lambda:J('LOOKS')
    def do(k,all_=True):   # the same button on every gamepad at once
        J('''async i=>{const f=()=>new Promise(requestAnimationFrame);for(const on of[true,false]){for(const p of PADS){p.buttons[i].pressed=on;p.buttons[i].value=+on}for(let k=0;k<4;k++)await f()}}''',dict(a=0,b=1,rb=5,up=12,down=13,left=14,right=15)[k]);k in('left','right','up','down') and pads<n and g.keyboard.press('Arrow'+k.capitalize());g.wait_for_timeout(50)
    # the small pictures of what there is to choose are drawn by the mirror itself: how long until each has come, and which have not
    TILES="document.querySelectorAll('.w_tile canvas').length&&![...document.querySelectorAll('.w_tile canvas')].some(c=>!c.classList.contains('on'))"
    def tiles(what):
        try:g.wait_for_function(TILES,timeout=6000);late=0
        except Exception:late=J("document.querySelectorAll('.w_tile canvas:not(.on)').length")
        took.append(round(J('performance.now()')-t0[0]));ok(f'{what}: every small picture is there',not late,f'{late} missing')
    took=[];t0=[0]
    KB=[dict(left='a',right='d',up='w',down='s',a='e'),dict(left='ArrowLeft',right='ArrowRight',up='ArrowUp',down='ArrowDown',a='Enter'),dict(left='j',right='l',up='i',down='k',a='o'),dict(left='4',right='6',up='8',down='5',a='9')]
    def keys(k):
        for q in KB[:n]:g.keyboard.down(q[k])
        g.wait_for_timeout(40)
        for q in KB[:n]:g.keyboard.up(q[k])
        g.wait_for_timeout(40)
    if n==1 and not pads:
        for i in range(1,7):
            t0[0]=J('performance.now()');press(f'.w_kinds button:nth-child({i})');tiles(f'kind {i}');g.wait_for_timeout(300);ok(f'kind {i} fits',not fits(),fits())
            for r in range(J("document.querySelectorAll('.w_row').length")):
                was=now()[0][:];k=J("r=>{const l=[...document.querySelectorAll('.w_row')[r].querySelectorAll('button')];return l.findIndex((b,i)=>i&&b.getAttribute('aria-checked')!=='true')}",r)
                if k<0:continue   # one sledge is no choice
                press(f'.w_row:nth-child({r+1}) .w_set button:nth-child({k+1})');g.wait_for_timeout(60);ok(f'kind {i} row {r}',now()[0]!=was,was);ok(f'kind {i} row {r}: the other season stays',not snow or i==1 or [x for k_,x in enumerate(now()[0][:12]) if k_ not in(5,6,10)]==[x for k_,x in enumerate(was[:12]) if k_ not in(5,6,10)],now()[0])
            if i==1:   # every vehicle once: it is kept, nothing falls out of the screen, and there is a picture of him on it. before that: is it whole in its small picture, or cut off at an edge
                cut=J('''()=>[...document.querySelectorAll('.r_vehicle .w_tile canvas')].filter(c=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,on=(x,y)=>d[(y*w+x)*4+3]>40;for(let x=0;x<w;x++)if(on(x,0)||on(x,h-1))return 1;for(let y=0;y<h;y++)if(on(0,y)||on(w-1,y))return 1}).map(c=>c.parentNode.textContent)''');ok('every vehicle is whole in its small picture',not cut,cut)
                cut=J("[...document.querySelectorAll('.r_vehicle .w_tile>span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)");ok('no name of a vehicle is cut',not cut,cut)
                for k in range(1,J("document.querySelectorAll('.r_vehicle .w_set button,.r_sledge .w_set button').length")+1):
                    b_=f".r_{'sledge' if snow else 'vehicle'} .w_set button:nth-child({k})";press(b_);g.wait_for_timeout(1300);ok(f'vehicle {k}',J("s=>document.querySelector(s).getAttribute('aria-checked')",b_)=='true' and (snow or now()[0][10]==k-1),now()[0]);ok(f'vehicle {k} fits',not fits(),fits());says=J("async k=>{const V=await import('./vehicles.js'),v=(%s)[k-1];return[document.querySelector('.w_says').getAttribute('aria-label'),V.GOOD.map((g,j)=>`${g} ${v.says[j]} of 5`).join(', ')]}"%('V.SLEDGES' if snow else 'V.ROLLS'),k);ok(f'vehicle {k}: the bars say what it is good at',says[0]==says[1],says);g.screenshot(path=f'{out}_v{k}.png')
            g.wait_for_timeout(900);ok(f'kind {i} fits after',not fits(),fits());g.screenshot(path=f'{out}_{i}.png')
        press('.w_who button:nth-child(2)');g.wait_for_timeout(1200);g.screenshot(path=out+'_nico.png');was=now()[1][:];press('.w_end button:nth-child(2)');ok('surprise for Nico',now()[1][own]!=was[own]);ok('no surprise for the other season',snow or now()[1][12:]==was[12:],now()[1]);press('.w_end button:nth-child(3)');ok('reset',now()[1]==[4,1,1,1,1,0,1,0,0,0,0,0,0,5,1,1,3,2,0],now()[1]);press('.w_done')
    else:
        go=do if pads else keys;m=range(n);
        for i in(1,2,4,5,6,3):
            J("i=>document.querySelectorAll('.w_man').forEach(m=>m.querySelectorAll('.w_kinds button')[i-1].click())",i);tiles(f'kind {i}');g.wait_for_timeout(250);ok(f'kind {i} fits',not fits(),fits());g.screenshot(path=f'{out}_{i}.png')
        ok('everything fits',not fits(),fits());first=now();go('right');g.wait_for_timeout(100);ok('all at Trousers',J("[...document.querySelectorAll('.w_kinds [aria-selected=true]')].map(b=>b.textContent)")==['Trousers']*n,J("[...document.querySelectorAll('.w_kinds [aria-selected=true]')].map(b=>b.textContent)"))
        go('down');go('right')
        if not snow:ok('all wear shorts',all(now()[i][8]!=first[i][8] for i in m),now());go('down');go('right')
        c=14 if snow else 2;ok('all in another colour',all(now()[i][c]!=first[i][c] for i in m),now());ok('nobody else is touched',all(now()[i]==first[i] for i in range(n,4)));g.wait_for_timeout(1500);g.screenshot(path=out+'_b.png');ok('fits',not fits(),fits())
        if pads>1:
            J("PADS[0].axes[0]=.9;PADS[1].buttons[13].pressed=true");g.wait_for_timeout(120);J("PADS[0].axes[0]=0;PADS[1].buttons[13].pressed=false");g.wait_for_timeout(100);t=J("[...document.querySelectorAll('.w_man')].map(m=>m.querySelector('.lit')?.textContent||m.querySelector('.lit')?.title)");ok('each where he went himself',t[0]!=t[1],t)
            ok('one frame for each',J("[...document.querySelectorAll('.w_man')].every(m=>m.querySelectorAll('.lit').length===1)"))
            J("(async()=>{const f=()=>new Promise(requestAnimationFrame);for(const on of[true,false]){PADS[0].buttons[1].pressed=on;for(let k=0;k<4;k++)await f()}})()");g.wait_for_timeout(200);ok('the first is ready, the wardrobe stays',J("document.querySelectorAll('.w_man.ready').length")==1);g.screenshot(path=out+'_c.png')
            J("(async()=>{const f=()=>new Promise(requestAnimationFrame);for(const on of[true,false]){for(const p of PADS.slice(1))p.buttons[1].pressed=on;for(let k=0;k<4;k++)await f()}})()");pads<n and (g.wait_for_timeout(200),g.click('.w_man:last-child .w_done, .w_man:nth-of-type(3) .w_done'))
        else:
            for _ in range(3):go('down')
            for _ in range(3):go('left')
            t=J("[...document.querySelectorAll('.lit')].map(b=>b.textContent)");ok('all at Done',t==['Done']*n,t);go('a')
    g.wait_for_timeout(400);ok('closed',not g.query_selector('.wear'));ok('kept',looks()==now());print('  small pictures there after ms:',took if n==1 else 'yes');print(f'{n} players, {pads} gamepads, {W}x{H}: {c_[0]-len(bad)} of {c_[0]} right');[print('  ',x) for x in bad];b.close()
sys.exit(bool(bad))
