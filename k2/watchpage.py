# A host who only watches, and a friend who rides on another page: python k2/watchpage.py. Needs the room server (npx wrangler dev, in room/) and k2/serve.py. AT: where the page is. OUT: where the pictures go
import os,re
from playwright.sync_api import sync_playwright
O=os.environ.get('OUT','.');U=os.environ.get('AT','http://localhost:8011');bad=[]
A="""()=>import('./game.js').then(G=>{const o=RIDE.race.step.bind(RIDE.race);RIDE.race.step=(h,...i)=>o(h,...RIDE.P.map((p,k)=>{const a=G.autopilot(p.q);return{...i[k],steer:a.steer,x:a.steer,slide:a.slide,tuck:a.tuck}}))})"""
def disk(r):   # AT: the program comes from there, the pictures from here
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site',r.request.url.split('?')[0].split('/',3)[3]);r.fulfill(path=f) if os.path.isfile(f) else r.continue_()
with sync_playwright() as p:
    br=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'])
    def page(n):
        c=br.new_context(viewport={'width':800,'height':450});'AT' in os.environ and c.route(re.compile(r'/assets[^/]*/'),disk);g=c.new_page();g.on('pageerror',lambda e:bad.append(n+str(e)));g.on('console',lambda m:m.type=='error' and '404' not in m.text and bad.append(n+m.text[:300]));return g
    a=page('host ');a.goto(U);a.wait_for_selector('#s_next');a.click('#s_next');a.click('#s_net');a.wait_for_selector('#meet');b=page('friend ');b.goto(a.url);b.wait_for_selector('#meet')
    a.locator('[aria-label="Players here"]').get_by_text('Watch',exact=True).click();print('friend may add bots:',b.locator('[aria-label="Bots"]').is_visible())
    for g in(a,b):g.wait_for_function('window.RIDE&&RIDE.party.share>=1',timeout=90000)
    b.evaluate(A);a.wait_for_function("!document.querySelector('.m_big').disabled");a.click('.m_big');J="JSON.stringify([RIDE.race.T,RIDE.race.all.map(q=>[q.nr,+q.way.toFixed(2),!!q.crash])])"
    b.wait_for_function('RIDE.race.T>7',timeout=30000);print('host',a.evaluate(J),'friend',b.evaluate(J),'watching',a.evaluate('RIDE.race.watching'));a.screenshot(path=O+'/w1.png')
    b.evaluate('RIDE.P[0].q.tumble(null,{o:1,push:[2,1]})');a.wait_for_function('RIDE.race.all[0].crash>1',timeout=5000);a.screenshot(path=O+'/w2.png');a.wait_for_function('!RIDE.race.all[0].crash',timeout=9000);a.wait_for_timeout(1500);a.screenshot(path=O+'/w3.png');print('up again',a.evaluate(J))
    # the host loads the page again in the race, and watches on
    a.reload();a.wait_for_function('window.RIDE&&RIDE.party.share>=1&&RIDE.race.T>0',timeout=60000);a.wait_for_timeout(2000);print('loaded again: host',a.evaluate(J),'friend',b.evaluate(J));a.screenshot(path=O+'/w4.png')
    b.evaluate("(async()=>{const W=await import('./world.js'),q=RIDE.P[0].q;if(q.crash)RIDE.race.up(q);q.s=q.ps=W.FINISH-60})()");a.wait_for_function('RIDE.over>1',timeout=30000);a.screenshot(path=O+'/w5.png');print('end',a.inner_text('#meet ol').replace('\n',' '))
    print('errors',bad[:4]);br.close()
