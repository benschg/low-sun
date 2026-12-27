# Two real pages in one race over the network: a wrong link, the same moment seen from both sides, one page loaded anew, one that is not looked at for a while. OUT: where the pictures go. Needs the room server (npx wrangler dev, in room/) and python k2/serve.py 8011, or AT=<address> for the published game
import re,time,os
from playwright.sync_api import sync_playwright
O=os.environ.get('OUT','.');U=os.environ.get('AT','http://localhost:8011');A="""()=>import('./game.js').then(G=>{const o=RIDE.race.step.bind(RIDE.race);RIDE.race.step=(h,...i)=>o(h,...RIDE.P.map((p,k)=>{const a=G.autopilot(p.q);return{...i[k],steer:a.steer,x:a.steer,slide:a.slide,tuck:a.tuck}}))})"""
def disk(r):   # AT: the program comes from there, the pictures from here, so that two pages need not fetch 120 MB each
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site',r.request.url.split('?')[0].split('/',3)[3]);r.fulfill(path=f) if os.path.isfile(f) else r.continue_()
with sync_playwright() as p:
    br=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']);bad=[]
    def page(n):
        c=br.new_context(viewport={'width':800,'height':450});c.add_init_script(f"localStorage.setItem('low-sun-names','[\"{n}\"]')");'AT' in os.environ and c.route(re.compile(r'/assets[^/]*/'),disk);g=c.new_page();g.on('pageerror',lambda e:bad.append(n+': '+str(e)));return g
    w=page('W');w.goto(U+'/?race=ABCDEF');w.wait_for_selector('.m_no',timeout=15000);w.screenshot(path=O+'/wrong.png');print('wrong link:',w.inner_text('.m_no'));w.context.close()
    a=page('Anna');a.goto(U+'/');a.wait_for_selector('#s_next');a.click('#s_next');a.click('#s_net');a.wait_for_selector('#meet');u=a.url
    b=page('Ben');b.goto(u);b.wait_for_selector('#meet',timeout=20000)
    for g in(a,b):g.wait_for_function('window.RIDE&&RIDE.party.share>=1',timeout=90000);g.evaluate(A)
    a.click('.m_big');b.wait_for_function('RIDE.race.T>6',timeout=30000);J="JSON.stringify(RIDE.race.all.map(q=>[q.nr,+q.way.toFixed(2),+q.u.toFixed(2),!!q.absent]))"
    print('A',a.evaluate('RIDE.race.T'),a.evaluate(J));print('B',b.evaluate('RIDE.race.T'),b.evaluate(J));a.screenshot(path=O+'/a.png');b.screenshot(path=O+'/b.png')
    b.evaluate("RIDE.P[0].jab=true;1");
    b.reload();time.sleep(2.5);print('B loads again; A sees',a.evaluate(J),'over',a.evaluate('RIDE.race.over'));b.wait_for_selector('#meet',timeout=20000);print('B:',b.inner_text('.m_say'));a.screenshot(path=O+'/a2.png')
    # A looks at something else for four seconds
    a.evaluate("Object.defineProperty(document,'hidden',{get:()=>window.hid,configurable:true});window.hid=true;document.dispatchEvent(new Event('visibilitychange'))");time.sleep(1);b.wait_for_function('window.RIDE&&RIDE.party.room.seats[0].away===1',timeout=60000);print('B hears that A is away');time.sleep(3);T=a.evaluate('RIDE.race.T');a.evaluate("window.hid=false;document.dispatchEvent(new Event('visibilitychange'))");time.sleep(1);print('A is back: clock',round(T,1),'->',round(a.evaluate('RIDE.race.T'),1),'room',round(a.evaluate('RIDE.party.at'),1))
    print('errors',bad);br.close()
