# the start screen on phones, upright with and without the bars of the browser, and sideways: does anything lie over anything else, is anything cut off, how much of the list of rides is to be seen? both pages, both seasons, each mountain
# small.py [sizes=390x844,390x664,375x553,360x640,320x568,844x390,667x375] [out=<picture>] [root=<site>]        half a minute. root: the files of another state, to compare
from man import *
SIZES=args.get('sizes','390x844,390x664,375x553,360x640,320x568,844x390,667x375').split(',')
# what is seen of each piece of writing and each button, and which of them share a place, in dots. two or three are the air above and below the letters
OVER="""two=>{const all=two?'#s_opt,#p_back,#p_name,#p_count,#p_head #s_when,#p_side,#p_list,#p_light,#p_kit>*,#s_ride,#s_net,#by,#p_by':'#s_opt,#start header h1,#start header p,#s_side button,#s_road #s_when,#s_name,#s_say,#s_sums,#s_next,#s_kit>*,#by',t=[],o=[];
for(const e of document.querySelectorAll(all)){const g=document.createRange();g.selectNodeContents(e);const r=(/^H|^P$/.test(e.tagName)||e.id==='p_back'?g:e).getBoundingClientRect(),c=getComputedStyle(e);if(r.width>1&&r.height>1&&c.visibility!=='hidden')t.push([e.id||e.innerText.slice(0,16).trim(),r])}
t.forEach(([a,A],i)=>{if(A.right>innerWidth+1||A.bottom>innerHeight+1||A.left<-1||A.top<-1)o.push(a+' is cut off');for(const[b,B]of t.slice(i+1)){const w=Math.min(A.right,B.right)-Math.max(A.left,B.left),h=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(w>2&&h>3)o.push(`${a} and ${b} share ${Math.round(w)}x${Math.round(h)}`)}});
const l=document.querySelector('#p_list');return[o,two?`list ${l.clientHeight} of ${l.scrollHeight}`:'']}"""
bad=n=0;L=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--enable-unsafe-webgpu','--use-angle=metal'])
    for z in SIZES:
        w,h=map(int,z.split('x'));g=b.new_page(viewport=dict(width=w,height=h),has_touch=True,is_mobile=True);g.on('pageerror',lambda e:print('!',str(e)[:300]));g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_selector('#s_next',state='visible',timeout=60000);g.wait_for_timeout(900)
        for i in range(len(g.query_selector_all('#s_side button'))):
            for s in (0,1):
                g.evaluate("i=>document.querySelectorAll('#s_side button')[i].click()",i);g.wait_for_timeout(250)
                if g.query_selector('#s_when') and g.evaluate("!document.querySelector('#s_when').hidden"):g.evaluate("s=>document.querySelectorAll('#s_when button')[s].click()",s)
                elif s:continue
                for two in (False,True):
                    if two:g.evaluate("document.querySelector('#s_next').click()")
                    g.wait_for_timeout(900);o,t=g.evaluate(OVER,two);n+=1;bad+=bool(o);print('WRONG' if o else 'ok   ',z,g.inner_text('#s_name').replace('\n',' '),'winter' if s else 'summer','rides' if two else 'start',t,'; '.join(o));L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
                g.evaluate("document.querySelector('#p_back').click()");g.wait_for_timeout(700)
        g.close()
    b.close()
if 'out' in args:
    k=len(L)//len(SIZES);H_=max(i.height for i in L);S_=Image.new('RGB',(sum(i.width+6 for i in L[:k]),sum(L[r*k].height+6 for r in range(len(SIZES)))),(90,0,90));y=0
    for r in range(len(SIZES)):
        x=0
        for i in L[r*k:r*k+k]:S_.paste(i,(x,y));x+=i.width+6
        y+=L[r*k].height+6
    S_.save(args['out'],quality=86)
print(f'{n-bad} of {n} right');sys.exit(bad>0)
