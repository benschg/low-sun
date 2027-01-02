# can anybody come onto snow with a board, or onto asphalt with a sledge? seasons.py [only=pages|rides] [out=folder]
# pages: summer and winter on the start screen: what is fetched, what is kept, what an address and a stored choice lead to, and that season, picture, roads and what one rides on always belong together. rides: into rides by every way there is, with the wrong thing chosen each time, and then what everybody there sits or stands on. on the real page and the graphics card, about a minute and a half
import sys,os,threading,tempfile,json
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import serve
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);only=A.get('only','');out=A.get('out');s=serve.server(0,os.path.join(tempfile.mkdtemp(),'t.db'));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://localhost:{s.server_port}/';bad=[];n=[0]
def ok(what,yes,more=''):
    n[0]+=1;print('ok   ' if yes else 'WRONG',what,'' if yes else more,flush=True)
    if not yes:bad.append(what)
COLD='heusnow|preda|snowalp|snowfid|snowvia'.split('|')
NOW='''async()=>{const q=document,S=await import('./season.js'),L=await import('./looks.js'),{start}=await import('./start.js'),{ROADS}=await import('./roads.js'),w=q.querySelector('#s_when');return{both:!w.hidden,lit:[...w.children].findIndex(b=>b.getAttribute('aria-checked')==='true'),pic:q.querySelector('#s_view .on')?.src.split('/').pop(),snow:S.snow,rides:[0,1,2,3].map(i=>L.vehicle(i).key),sleds:[0,1,2,3].map(i=>!!L.vehicle(i).snow),road:start.road,cold:!!ROADS.find(r=>r.name===start.road)?.snow}}'''
RIDERS='''async()=>{const{RUN}=await import('./world.js'),g=window.RIDE;if(!g)return{road:'no ride, the page says: '+window.GPUERR,snow:null,on:[],sledges:[]};const l=(g.race?g.race.all:[g.g,g.g.mate?.r]).filter(Boolean);return{road:RUN.name,snow:!!RUN.SNOW,on:l.map(q=>q.vehicle.key),sledges:l.map(q=>!!q.vehicle.snow)}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    def page(kept={},touch=False):
        c=b.new_context(viewport={'width':1100,'height':650},has_touch=touch,is_mobile=touch);g=c.new_page();g.got=[];g.on('request',lambda r:g.got.append(r.url));g.on('pageerror',lambda e:ok('no error on the page',False,(e.stack or str(e))[:500]))
        if kept:g.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);%s}"%''.join(f"localStorage.setItem({json.dumps(k)},{json.dumps(v)});" for k,v in kept.items()))
        return g
    def start(g,at=''):g.goto(U+at);g.wait_for_selector('#s_next,#s_ride',state='visible',timeout=60000);g.wait_for_timeout(1500);return g.evaluate(NOW)
    one=lambda q:q['snow']==q['cold'] and all(k==q['snow'] for k in q['sleds']) and (not q['both'] or q['lit']==int(q['snow']))
    frost=lambda g:[u.split('/')[-1] for u in g.got if any(w in u for w in(*[f'start_{r}' for r in COLD],*[f'ride_{r}' for r in COLD],'winter/','snow.js?'))]
    if only!='rides':
        g=page();q=start(g);ok('at first: Pany, without the switch',not q['both'] and one(q),q)
        g.click('#s_side button:nth-of-type(2)');g.mouse.move(5,5);g.wait_for_timeout(900);q=g.evaluate(NOW);ok('the Heuberge, in summer',q['both'] and q['lit']==0 and q['pic']=='start_heuberg.webp' and one(q),q)
        g.click('#s_next');g.mouse.move(5,300);g.wait_for_timeout(1500);ok('nothing of the winter is fetched as long as it is summer',not frost(g),frost(g))
        g.click('#s_when button:nth-child(2)');g.wait_for_timeout(900);q=g.evaluate(NOW);ok('winter, on page two',q['lit']==1 and q['pic']=='start_heusnow.webp' and q['road']=='heusnow' and one(q),q)
        for _ in range(7):g.click('#s_when button:nth-child(1)');g.click('#s_when button:nth-child(2)')
        g.wait_for_timeout(1200);q=g.evaluate(NOW);ok('there and back seven times in a row',q['lit']==1 and q['pic']=='start_heusnow.webp' and one(q) and g.evaluate("document.querySelectorAll('#s_view .on').length")==1,q)
        g.click('#p_back');g.wait_for_timeout(900)
        for i,w in((1,False),(3,True),(2,True),(1,False)):g.evaluate("i=>document.querySelectorAll('#s_side button')[i-1].click()",i);g.wait_for_timeout(300);q=g.evaluate(NOW);ok(f"mountain {i} after that: {'snow' if w else 'no snow'}",q['snow']==w and one(q),q)
        g.evaluate("document.querySelectorAll('#s_side button')[1].click()");g.wait_for_timeout(200);q=start(g);ok('another day: still winter there',q['snow'] or not q['both'],q);g.evaluate("document.querySelectorAll('#s_side button')[2].click()");g.wait_for_timeout(300);q=g.evaluate(NOW);ok('and on the Albula too',q['snow'] and q['road']=='preda' and one(q),q);g.context.close()
        # what is stored, and what an address says. the address counts more, and nothing that is written there leads to a wrong pair
        for what,kept,at,road in[('kept: winter, last a summer road',{'low-sun-season':'winter','low-sun-road':'"heuberg"'},'','heusnow'),('kept: summer, last a winter road',{'low-sun-season':'summer','low-sun-road':'"heusnow"'},'','heuberg'),('kept: only a winter road',{'low-sun-road':'"preda"'},'','preda'),
            ('kept: nonsense',{'low-sun-season':'spring','low-sun-road':'"nowhere"','low-sun-looks':'[[1,2,3],"x",[9,9,9,9,9,9,9,9,9,99,9,99]]'},'',None),('address: a winter road, kept: summer',{'low-sun-season':'summer'},'#pick=heusnow','heusnow'),('address: a summer road, kept: winter',{'low-sun-season':'winter'},'#pick=heuberg','heuberg'),('address: a short ride in snow',{},'#pick=snowvia','snowvia'),
            ('kept: winter, last a mountain without',{'low-sun-season':'winter','low-sun-road':'"kueblis"'},'','kueblis'),('a board in the address',{'low-sun-season':'winter','low-sun-road':'"heusnow"'},'?vehicle=cruise,skates,trike,davos','heusnow'),('a sledge in the address',{'low-sun-road':'"heuberg"'},'?vehicle=davos,davos','heuberg'),('the other sledges in the address, on a summer road',{'low-sun-road':'"heuberg"'},'?vehicle=rodel,gemel,air','heuberg'),('and in winter',{'low-sun-season':'winter','low-sun-road':'"heusnow"'},'?vehicle=rodel,gemel,air','heusnow')]:
            g=page(kept);q=start(g,at);ok(what,one(q) and road in(None,q['road']),q);g.context.close()
        g=page({'low-sun-season':'winter'},touch=True);start(g);g.evaluate("document.querySelectorAll('#s_side button')[2].click()");g.wait_for_timeout(900);q=g.evaluate(NOW);g.tap('#s_next');g.wait_for_timeout(900);ok('a phone: Preda can be ridden',q['road']=='preda' and not g.evaluate("document.getElementById('s_ride').disabled") and one(q),q);g.context.close()
    if only!='pages':
        ALL='[[0,0,0,0,0,0,0,0,0,0,5,0],[0,0,0,0,0,0,0,0,0,0,4,0],[0,0,0,0,0,0,0,0,0,0,3,0],[0,0,0,0,0,0,0,0,0,0,2,0]]'   # the eleventh number is the vehicle (looks.js), 5 the Freeskates
        for what,kept,at,cold in[('a link to a winter road',{'low-sun-looks':ALL},'?run=heusnow',True),('with a board in it',{},'?run=heusnow&vehicle=cruise',True),('two at one screen, both with a board',{'low-sun-looks':ALL},'?run=snowalp&players=2&vehicle=trike,cruise',True),('four, and bots',{'low-sun-looks':ALL},'?run=snowfid&players=4&bots=4',True),
            ('a link to a summer road with a sledge',{'low-sun-season':'winter'},'?run=heuberg&vehicle=davos',False),('two in summer, both with a sledge',{'low-sun-season':'winter'},'?run=alp&players=2&vehicle=davos,davos',False),('the Albula in winter with a trike',{'low-sun-looks':ALL},'?run=snowvia&vehicle=trike',True),('a summer road with the other three sledges',{'low-sun-season':'winter'},'?run=alp&players=3&vehicle=rodel,gemel,air',False),('four in winter, one on each sledge',{},'?run=snowalp&players=4&vehicle=davos,rodel,gemel,air',True),('two with Freeskates in the address',{},'?run=snowalp&players=2&vehicle=skates,skates',True)]:
            g=page(kept);g.goto(U+at);g.wait_for_function('window.RIDE||window.GPUERR',timeout=90000);g.wait_for_timeout(1500);q=g.evaluate(RIDERS);ok(f'{what}: {q["road"]}, {", ".join(q["on"])}',q['snow']==cold and all(x==cold for x in q['sledges']),q)
            if out:g.screenshot(path=f"{out}/{q['road']}_{len(q['on'])}.png")
            g.context.close()
    b.close()
print(f'{n[0]-len(bad)} of {n[0]} right');sys.exit(bool(bad))
