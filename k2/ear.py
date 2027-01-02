# What a ride on the sledge sounds like, in numbers: renders it without loudspeakers (ear.js) and says how loud, how bright and how squeezed it is. Nobody hears it for you: out=FOLDER keeps every piece as a wav file, to be listened to
#   python3 k2/ear.py [grounds] [drift] [events] [horn] [ride]     one part or all of them (a minute). vehicle=air: another sledge. run=preda|heusnow for the ride, secs=60, at=, v= m/s
# LUFS: how loud it is to the ear (BS.1770). Hz: the middle of the spectrum. limited: how much of the time the limiter takes more than 1 dB away: above a third, what happens drowns in the ride
import sys,os,wave,http.server,threading,functools,numpy as np
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));SITE=os.environ.get('SITE',os.path.join(H,'../site'));A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);PARTS=[a for a in sys.argv[1:] if '=' not in a] or['grounds','drift','events','horn','ride'];SR=48000;K=1/3.6;got=[]
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def give(s,d,t):s.send_response(200);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(d)));s.end_headers();s.wfile.write(d)
    def do_POST(s):
        if s.path.endswith('?0'):got.clear()
        got.append(s.rfile.read(int(s.headers['Content-Length'])));s.give(b'','text/plain')
    def do_GET(s):s.give(b'<!doctype html><title>ear</title>','text/html') if s.path=='/ear.html' else s.give(open(os.path.join(H,'ear.js'),'rb').read(),'text/javascript') if s.path=='/ear.js' else super().do_GET()
# the weighting of the ear, as two filters, by their answer at each frequency
def weigh(x):
    f=np.fft.rfftfreq(len(x),1/SR);z=np.exp(-2j*np.pi*f/SR);h=(1.53512485958697-2.69169618940638*z+1.19839281085285*z*z)/(1-1.69065929318241*z+.73248077421585*z*z)*(1-2*z+z*z)/(1-1.99004745483398*z+.99007225036621*z*z);return np.fft.irfft(np.fft.rfft(x,axis=0)*h[:,None],len(x),axis=0)
def loud(x,w=.4,h=.1):c=np.concatenate([[0],np.cumsum((weigh(x)**2).sum(1))]);n=int(w*SR);i=np.arange(0,len(x)-n+1,int(h*SR));return-.691+10*np.log10((c[i+n]-c[i])/n+1e-13)
def lufs(x):m=loud(x);m=m[m>-70];m=m[m>10*np.log10(np.mean(10**(m/10)))-10] if len(m) else np.array([-99.]);return 10*np.log10(np.mean(10**(m/10)))
def middle(x):p=abs(np.fft.rfft(x.mean(1)*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/SR);k=(f>50)&(f<16000);return(f[k]*p[k]).sum()/p[k].sum()
http.server.ThreadingHTTPServer.request_queue_size=128;srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=SITE));srv.handle_error=lambda*a:None;threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium',args=['--autoplay-policy=no-user-gesture-required']);pages={}
    def go(name,run='preda',**o):
        if 'vehicle' in A:o['on']=A['vehicle']
        if run not in pages:
            g=pages[run]=b.new_page();g.set_default_timeout(600000);g.on('pageerror',lambda e:print('!',e));g.goto(f'http://127.0.0.1:{srv.server_port}/ear.html');g.evaluate("async r=>{window.E=await import('/ear.js');await E.load(r)}",run)
        q=pages[run].evaluate('o=>E.render(o)',dict(secs=8,at=10700 if run=='preda' else 3000,**o) if 'secs' not in o else dict(at=o.pop('at',10700),**o));x=np.frombuffer(b''.join(got),'<f4').reshape(-1,2).astype(float)
        if q['err']:print('!',name,q['err'][:300])
        if 'out' in A:
            os.makedirs(A['out'],exist_ok=True);w=wave.open(f"{A['out']}/{name}.wav",'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
        return x,q
    if 'grounds' in PARTS:
        for n,on in(('trodden snow',{}),('ice',{'ice':1}),('loose snow',{'snow':1})):
            r=[]
            for v in(15,40,60,80,100):x,q=go(f'{n}-{v}'.replace(' ','-'),held=1,v=v*K,**on);x=x[SR:];r.append(f"{v} km/h {lufs(x):6.1f} LUFS {middle(x):5.0f} Hz {q['limited']*100:3.0f} % limited")
            print(f'{n:13}','  '.join(r))
    if 'drift' in PARTS:
        D=(0,8,12,16,20,30,40,50,60)
        for n,on in(('snow',{}),('ice',{'ice':1})):
            for v in(40,75):x,q=go(f'drift-{n}-{v}',held=1,secs=2*len(D),v=v*K,drift=[z for i,d in enumerate(D) for z in((2*i,d),(2*i+1.98,d))],**on);print(f'drift on {n} at {v} km/h ','  '.join(f'{d} deg {lufs(x[int((2*i+.4)*SR):int((2*i+1.95)*SR)]):.1f} LUFS {middle(x[int((2*i+.4)*SR):int((2*i+1.95)*SR)]):.0f} Hz' for i,d in enumerate(D)))
    if 'events' in PARTS:
        L=[('drift',1),('caught',1,.2),('caught',1,.35),('spun',1),('tipped',1),('bank',2,1),('bank',4.3,-1)]
        for v in(25,50,80):
            x,q=go(f'events-{v}',held=1,secs=3*len(L)+2,v=v*K,events=[[2+3*i,*e] for i,e in enumerate(L)]);m=loud(x,.1,.02);r=[]
            for i,e in enumerate(L):a=int((2+3*i)/.02);r.append(f'{e[0]} {e[-1] if len(e)>2 or e[0]=="bank" else ""} {m[a:a+20].max()-10*np.log10(np.mean(10**(m[a-55:a-5]/10))):+.1f}')
            print(f'what happens at {v} km/h stands out by, dB: ','  '.join(r))
    if 'horn' in PARTS:
        for v in(45,65,85,100):
            r=[]
            for w in('bus','ride'):x,q=go(f'horn-{v}-{w}','heusnow',held=1,secs=10,at=3000,v=v*K,bus=dict(v=50*K,at=8),only=w);t=[e[0] for e in q['said'] if e[1]=='horn'][0];r.append(lufs(x[int(t*SR):int((t+.7)*SR)]))
            print(f'horn at {v} km/h, 5.5 s ahead: {r[0]:.1f} LUFS, the ride {r[1]:.1f}: {r[0]-r[1]:+.1f} dB')
    if 'ride' in PARTS:
        n=A.get('run','preda');x,q=go('ride-'+n,n,secs=float(A.get('secs',60)),at=float(A['at']) if 'at' in A else 0,v=float(A.get('v',10)));m=loud(x);print(f"ride {n}: {lufs(x):.1f} LUFS, {np.percentile(m,5):.1f} to {np.percentile(m,95):.1f}, limited {q['limited']*100:.0f} %, at most {q['most']} sounds at once, peak {20*np.log10(abs(x).max()):.1f} dB;",' '.join(f'{e[1]} {e[0]}' for e in q['said'])[:400])
    b.close()
