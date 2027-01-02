# every menu by one way of using it alone, on the real page: menus.py how=pad|keys|mouse|touch|duo [season=winter] [size=1440x810] [out=/tmp/menus]
# from the start screen through options, wardrobe, light and players into a ride, the pause with everything in it, the end of the ride, the next one. pad: a made-up gamepad, no key is ever pressed. keys: arrows, enter and esc only. mouse, touch: clicks and taps only. duo: two gamepads, two players
# season=winter: on the mountain of the Heuberge, which has both, it goes from summer to winter on page one, back and again on page two, and rides a sledge
# it also looks that no key stands on the screen while somebody rides, that nothing hangs over the edge, and that the time and the way to the finish are right. each takes under a minute, and several can run side by side
import sys,os,threading,tempfile,time
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);how=A.get('how','pad');W,H=map(int,A.get('size','844x390' if how=='touch' else '1440x810').split('x'));out=A.get('out','/tmp/menus')+'_'+how+(f'_{W}' if 'size' in A else '')+('_winter' if A.get('season')=='winter' else '');cold=A.get('season')=='winter'
s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://localhost:{s.server_port}/';bad=[];n_=[0]
PADS='''window.PADS=Array.from({length:%d},(_,i)=>({id:"Xbox",index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>window.PADS;'''
B=dict(a=0,b=1,x=2,y=3,lb=4,start=9,up=12,down=13,left=14,right=15);KEY=dict(a='Enter',b='Escape',start='Escape',up='ArrowUp',down='ArrowDown',left='ArrowLeft',right='ArrowRight')
def ok(what,yes,more=''):
    n_[0]+=1
    if not yes:bad.append(f'{what}: {more}');print('  WRONG:',what,more,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal']);o=dict(viewport={'width':W,'height':H})
    if how=='touch':o.update(device_scale_factor=3,has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (Linux; Android 14) Mobile')
    g=b.new_context(**o).new_page();g.set_default_timeout(8000);J=g.evaluate;pads=2 if how=='duo' else 1 if how=='pad' else 0
    if pads:g.add_init_script(PADS%pads)
    if cold:g.add_init_script("localStorage.getItem('low-sun-road')||localStorage.setItem('low-sun-road','\"heuberg\"')")
    g.on('pageerror',lambda e:bad.append('! '+(e.stack or str(e))[:400]));g.on('console',lambda m:bad.append('> '+m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    pic=lambda t:g.screenshot(path=f'{out}_{t}.png')
    def do(*l):   # stick, buttons or keys
        for k in l:
            if pads:J('''async i=>{const b=PADS[0].buttons[i],f=()=>new Promise(requestAnimationFrame);for(const on of[true,false]){b.pressed=on;b.value=+on;for(let k=0;k<4;k++)await f()}}''',B[k])
            else:g.keyboard.press(KEY[k]);g.wait_for_timeout(60)
    walk=how in('pad','keys','duo');lit=lambda:J("(e=>e&&(e.id||e.textContent.trim()))(document.querySelector('.lit'))")
    def to(sel):   # to that button, by whatever leads there
        if not walk:(g.tap if how=='touch' else g.click)(sel);g.wait_for_timeout(150);return
        for _ in range(24):
            d=J('''q=>{const t=document.querySelector(q),e=document.querySelector('.lit');if(e===t)return'';if(!e)return'down';const g=x=>x.closest('[role=radiogroup],[role=tablist]'),r=e.getBoundingClientRect(),s=t.getBoundingClientRect(),dx=s.left+s.width/2-r.left-r.width/2,dy=s.top+s.height/2-r.top-r.height/2;return Math.abs(dy)>Math.min(r.height,s.height)*.6?dy>0?'down':'up':dx>0?'right':'left'}''',sel)
            if not d:break
            do(d)
        ok('reaches '+sel,J("q=>document.querySelector('.lit')===document.querySelector(q)",sel),lit())
    def use(sel):
        to(sel)
        if walk:do('a');g.wait_for_timeout(120)
    fits=lambda q:J('''q=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1}).map(e=>e.id||e.textContent.trim())''',q)
    seen='''()=>[...document.querySelectorAll('kbd')].filter(e=>e.getClientRects().length&&!e.closest('.off,.sheet')&&+getComputedStyle(e).opacity>0).map(e=>e.parentElement.textContent.trim())'''
    paused=lambda:J("!document.getElementById('hold').hidden")
    # ---------- a gamepad is connected
    note=lambda:J("(e=>e?.classList.contains('up')?e.innerText.replace(/\\n/g,' / '):'')(document.querySelector('.who_note'))");signs=lambda q:J("q=>[...document.querySelectorAll(q+' .who_one')].filter(e=>e.getClientRects().length).map(e=>e.innerText.replace(/\\s+/g,' ').trim()+(e.classList.contains('on')?' *':''))",q)
    # ---------- the start screen
    g.goto(U);g.wait_for_selector('#s_next',state='visible',timeout=60000);g.wait_for_timeout(900);name=lambda:g.inner_text('#s_name')
    if pads:
        ok('the notice: connected','connected' in note(),note());ok('who holds it',signs('#s_with')==['Player 1 Xbox or keyboard'],signs('#s_with'));J("PADS[0].buttons[10].pressed=true");g.wait_for_timeout(200);ok('his sign lights up when he presses',signs('#s_with')[0].endswith('*'),signs('#s_with'));J("PADS[0].buttons[10].pressed=false");g.wait_for_timeout(150)
    if walk:
        first=name();do('down');ok('down: the next mountain',name()!=first,name());do('up');ok('up: back again',name()==first,name());pic('1');do('left');ok('left: to the buttons',lit()=='s_next',lit())
    else:pic('1')
    ok('page one fits',not fits('#s_page button,#s_opt'),fits('#s_page button,#s_opt'))
    # summer and winter. what is lit: the switch itself, the picture, what is said, the list on page two, and what he would sit or stand on
    now=lambda:J('''async()=>{const q=document,S=await import('./season.js'),L=await import('./looks.js');return[[...q.querySelectorAll('#s_when button')].findIndex(b=>b.getAttribute('aria-checked')==='true'),q.querySelector('#s_view .on')?.src.split('/').pop(),S.snow,!!L.vehicle(0).snow,[...q.querySelectorAll('#p_list b')].map(b=>b.textContent).join()]}''')
    def season(w):
        use(f'#s_when button:nth-child({w+1})');g.wait_for_timeout(900);q=now();ok(['summer','winter'][w],q[0]==w and q[1]==['start_heuberg.webp','start_heusnow.webp'][w] and q[2]==q[3]==bool(w) and (not q[4] or ('snow' in q[4])==bool(w)),q);ok('he stays on the switch',not walk or J("!!document.querySelector('#s_when .lit')"),lit());ok('it is kept',J("localStorage.getItem('low-sun-season')")==['summer','winter'][w])
    if cold:ok('it begins in summer',now()[:4]==[0,'start_heuberg.webp',False,False],now());season(1);pic('1w');season(0);season(1)
    use('#s_opt');ok('the options are open',bool(g.query_selector('.sheet')));to('.sheet [data-key=sound] button:nth-child(2)');ok('sound: low',J("localStorage.getItem('low-sun-sound')")=='0.3',J("localStorage.getItem('low-sun-sound')"));pic('2');ok('the options fit',not fits('.sh_end button'),fits('.sh_end button'))
    if walk:do('b')
    else:use('.sheet .sh_done')
    ok('and closed',not g.query_selector('.sheet'))
    if walk:do('up' if lit()!='s_opt' else 'down')
    use('#s_style');g.wait_for_timeout(500);ok('the wardrobe',bool(g.query_selector('.wear')));was=J("localStorage.getItem('low-sun-looks')")
    if walk:do('right','down','right');pic('3');ok('something else to wear',J("localStorage.getItem('low-sun-looks')")!=was);do('b')
    else:use('.wear .w_done')
    ok('the wardrobe is closed',not g.query_selector('.wear'));cold and(to('#s_side button:nth-of-type(2)'),walk and do('left'));use('#s_next');g.wait_for_timeout(1500);ok('page two',J("!document.getElementById('plan').hidden"))
    if walk:
        road=lambda:J("document.querySelector('#p_list [aria-checked=true] b').textContent");r=road();do('down');ok('down: the next ride',road()!=r,road());do('up');do('right')
        if cold:ok('right: to the players, there is one light alone',J("!!document.querySelector('#s_crew .lit')"),lit())
        else:ok('right: to the light',J("!!document.querySelector('#p_light .lit')"),lit());l=lit();do('right');ok('another light',lit()!=l,lit());do('left')
        do('up');ok('up: back in the list',J("!!document.querySelector('#p_list .lit')"),lit())
        if how=='duo':to('#s_crew button:nth-of-type(2)');ok('both signs',signs('#s_with')==['Player 1 Xbox','Player 2 Xbox'],signs('#s_with'));pic('4b');do('up','up')
        do('b');g.wait_for_timeout(300);ok('back to page one',J("document.getElementById('plan').hidden||!document.getElementById('plan').classList.contains('on')"));do('a');g.wait_for_timeout(700)
    elif not cold:use('#p_light button:nth-of-type(1)');use('#p_light button:nth-of-type(2)')
    if cold:
        season(0);season(1);pic('4w')
        if walk:to('#p_list [aria-checked=true]')
    pic('4');ok('page two fits',not fits('#plan button:not(#p_list *,.p_no),#s_opt'),fits('#plan button:not(#p_list *,.p_no),#s_opt'))
    if walk:do('a')   # from the list: it rides
    else:use('#s_ride')
    ok('while it loads: how to ride',how=='touch' or J("document.querySelectorAll('#p_how p').length")==(2 if how=='duo' else 1),J("document.querySelector('#p_how')?.innerText"));g.wait_for_timeout(300);pic('5')
    g.wait_for_function("window.RIDE&&!document.getElementById('start')",timeout=60000);g.wait_for_timeout(700);ok('no keys on the road',(cold and how!='touch') or not J(seen),J(seen));pic('6')
    # ---------- the ride. on a sledge where there is snow, and nowhere else. before the first rides in the snow the keys stand there until somebody presses a button (howto.js)
    ok('a sledge on snow',J("async()=>{const{RUN}=await import('./world.js');return(RIDE.race?RIDE.race.all:[RIDE.g,RIDE.g.mate?.r]).filter(Boolean).every(q=>!!q.vehicle.snow===!!RUN.SNOW)&&!!RUN.SNOW}")==cold,J("(RIDE.race?RIDE.race.all:[RIDE.g]).map(q=>q.vehicle.key)"))
    duo=how=='duo';R='RIDE.race.a' if duo else 'RIDE.g';hold=lambda:do('start') if walk else g.tap('.g_pause') if how=='touch' else (g.mouse.move(300,300),g.mouse.move(340,320),g.mouse.move(W/2,30),g.wait_for_timeout(400),g.click('#stop'))
    if duo and cold:   # two in the snow for the first time: the race stands still behind the words, with the keys of both, until one of them presses a button
        still=lambda:J("RIDE.race.all.map(q=>[q.time,+q.way.toFixed(2)])");a=still();g.wait_for_timeout(1200);z=still();ok('nobody goes before a button is pressed',a==z and all(t==0 for t,_ in z),(a,z));ok('how it is done stands there, for both',J("(e=>!e.classList.contains('off')&&!!e.querySelector('.w_how')&&e.querySelectorAll('p:has(kbd)').length)(document.getElementById('tip'))")==2,J("document.getElementById('tip').innerText"))
        do('a');g.wait_for_timeout(600);ok('and then both go',all(t>.2 and q>b for(t,q),(_,b) in zip(still(),z)),still());ok('and the words are gone',J("document.getElementById('tip').classList.contains('off')"))
    if not duo:
        ok('rides by itself first',not J('RIDE.g.own'));g.tap('.g_first [data-m=buttons]') if how=='touch' else g.mouse.click(W/2,H/2) if how=='mouse' else do('a' if pads else 'right');g.wait_for_timeout(400);ok('and then he rides',J('RIDE.g.own'))
    J('RIDE.race?RIDE.race.all.forEach((q,i)=>q.reset(700+i*5,14,0)):RIDE.go(700)');g.wait_for_timeout(500);pic('7')
    t=J(f"[...document.querySelectorAll('#clock,.d_place')].filter(e=>e.getClientRects().length).map(e=>e.innerText.replace(/\\s+/g,' '))");want=J(f"(async()=>{{const W=await import('./world.js'),q={R},p=q.path.main||q.path;return[(W.FINISH-q.way)/1000,p.at(q.way).z-p.at(W.FINISH).z]}})()");print('  on the road:',t,[round(x,2) for x in want])
    import re
    m=re.search(r'(\d+):(\d\d)\b.*?([\d.]+) km to go (\d+) m down',t[0]);ok('time, way and height',bool(m) and abs(float(m[3])-want[0])<.12 and abs(int(m[4])-want[1])<8,(t,want))
    ok('no keys on the road',not J(seen),J(seen));hold();g.wait_for_timeout(200);ok('the pause',paused());pic('8');ok('the pause fits',not fits('#hold button'),fits('#hold button'));duo and ok('the pause says who',signs('#h_who')==['Player 1 Xbox','Player 2 Xbox'],signs('#h_who'));at=J(R+'.s');g.wait_for_timeout(250);ok('it holds him',J(R+'.s')==at)
    use('#h_keys');ok('the controls',J("document.querySelector('.sheet h2')?.textContent")=='Controls');pic('9');use('.sheet .sh_done');ok('closed, and still held',paused() and not g.query_selector('.sheet'))
    use('#h_opt');to('.sheet [data-key=sound] button:nth-child(4)');ok('sound: full',J("localStorage.getItem('low-sun-sound')")=='1')
    if not duo:to('.sheet [data-key=aim] button:nth-child(2)');ok('60 a second',J('RIDE.aim')==60,J('RIDE.aim'));to('.sheet [data-key=fps] button:nth-child(1)');pic('10')
    use('.sheet .sh_done');use('#h_go');g.wait_for_timeout(300);ok('goes on',not paused() and J(R+'.s')>at)
    hold();g.wait_for_timeout(150)
    if walk:do('b');g.wait_for_timeout(200);ok('the right button or esc goes on too',not paused());hold();g.wait_for_timeout(150)
    use('#h_again');g.wait_for_timeout(1600);ok('starts over',not paused() and J(R+'.time')<4,J(R+'.time'))
    if pads:   # one drops out while they ride, and comes back
        g.wait_for_timeout(500);J("window.OLD=PADS.pop();0");g.wait_for_timeout(500);ok('the notice: gone','gone' in note(),note());ok('and the ride is held',paused());pic('gone');J("PADS.push(OLD);0");g.wait_for_timeout(400);ok('and back','connected' in note(),note());do('b');g.wait_for_timeout(200);ok('on it goes',not paused())
    # ---------- the end
    # the late press comes from inside the page, 200 ms after the end shows: from out here it may take longer than the 1.2 s for which the end does not listen
    if pads:J('''i=>{window.LATE=new Promise(done=>{const f=()=>new Promise(requestAnimationFrame);(async()=>{while(!document.body.classList.contains('over'))await f();const t=performance.now();while(performance.now()-t<200)await f();const at=performance.now()-t,b=PADS[0].buttons[i];for(const on of[true,false]){b.pressed=on;b.value=+on;for(let k=0;k<4;k++)await f()}done(at)})()});return 0}''',B['a'])
    J('''async()=>{const W=await import('./world.js');if(RIDE.race)RIDE.race.all.forEach((q,i)=>{q.reset(W.FINISH-12-i*4,14,-.4+i);q.time=400});else{RIDE.g.reset(W.FINISH-12,14,-.4);RIDE.g.mine=true;RIDE.g.time=400}}''');g.wait_for_function("document.body.classList.contains('over')",timeout=15000);end='#d_go .again' if duo else '#e_do';g.wait_for_timeout(200)
    if walk:late=J('LATE') if pads else do('a');g.wait_for_timeout(300);ok('a press that still belonged to the ride does nothing',J("document.body.classList.contains('over')"),late)
    g.wait_for_timeout(1600);pic('11');ok('the end fits',not fits('#e_go button,#d_go button'),fits('#e_go button,#d_go button'));ok('minutes at the end',bool(re.search(r'6:4\d\.\d',J("document.querySelector(RIDE.race?'.d_end':'#end').innerText"))),J("document.querySelector(RIDE.race?'.d_end':'#end').innerText"))
    if walk:do('right');ok('right: another ride',lit()=='Another ride',lit());do('left')
    use(end);g.wait_for_timeout(1500);ok('the next ride',not J("document.body.classList.contains('over')") and J(R+'.time')<4)
    hold();g.wait_for_timeout(150);(to('#h_leave'),J("setTimeout(()=>document.getElementById('h_leave').click(),50);0")) if pads else use('#h_leave');g.wait_for_selector('#s_ride',state='visible',timeout=30000);ok('another ride: back to the roads',True)
    if cold:g.wait_for_timeout(600);ok('and still in winter',now()[0]==1 and now()[2],now());pic('12')
    ok('graphics card',not J('window.GPUERR'),J('window.GPUERR'));print(f'{how} {W}x{H}: {n_[0]-len(bad)} of {n_[0]} right');[print('  ',x) for x in bad];b.close()
sys.exit(bool(bad))
