# tries the recorder on the real page, with a made sound in place of the microphone and folders of its own: python3 voice/test.py [folder for pictures]
import array,json,math,os,pathlib,random,subprocess,sys,tempfile,time,urllib.request,urllib.error,wave
from playwright.sync_api import sync_playwright
HERE=pathlib.Path(__file__).resolve().parent;OUT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else None;PORT=8047;URL=f'http://localhost:{PORT}/'
def read(f):
    with wave.open(str(f)) as w:assert(w.getnchannels(),w.getframerate(),w.getsampwidth())==(1,48000,2);return array.array('h',w.readframes(w.getnframes()))
def ok(what,yes,more=''):
    print('ok  ' if yes else 'BAD ',what,more,flush=True);bad.append(what) if not yes else None
bad=[]
with tempfile.TemporaryDirectory() as d:
    d=pathlib.Path(d);R=48000;s=array.array('h')   # two shouts of .5 s with .4 s between them, then quiet, 4 s in all
    for i in range(4*R):
        t=i/R;on=(.8<t<1.3)or(1.7<t<2.2);s.append(int(random.uniform(-20,20)+(6000*math.sin(2*math.pi*300*t) if on else 0)))
    with wave.open(str(d/'mic.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes(s.tobytes())
    # in place of the model: says nothing usable the first time, then each line as a tone of its own length
    (d/'maker.py').write_text('''import sys,json,wave,array,math
for k,l in enumerate(sys.stdin):
    o=json.loads(l);f=[]
    for i,t in enumerate(o['lines'] if k else []):
        f.append(o['to']+f'-{i}.wav');w=wave.open(f[-1],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(array.array('h',[int(6000*math.sin(j/10)) for j in range(12000*(i+1))]).tobytes());w.close()
    print(json.dumps({'error':'no voice like that'} if 'broken' in o['voice'] else {'files':f}),flush=True)
''')
    env={**os.environ,'VOICE_TAKES':str(d/'takes'),'VOICE_GAME':str(d/'game'),'VOICE_QUIET':'1','VOICE_MAKER':f'{sys.executable} {d/"maker.py"}'};srv=subprocess.Popen([sys.executable,str(HERE/'serve.py'),str(PORT)],env=env,stdout=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try:urllib.request.urlopen(URL);break
            except OSError:time.sleep(.1)
        with sync_playwright() as p:
            b=p.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',f'--use-file-for-fake-audio-capture={d/"mic.wav"}','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':1360,'height':860});err=[];g.on('pageerror',lambda e:err.append(str(e)));g.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
            shot=lambda n:OUT and (OUT.mkdir(parents=True,exist_ok=True),g.screenshot(path=str(OUT/f'{n}.png')))
            saved=lambda:g.wait_for_function("document.querySelector('#state').textContent==='Saved'",timeout=15000)
            L=lambda:json.loads((d/'takes/list.json').read_text());T=lambda i=-1:L()['cast'][0]['cues'][0]['takes'][i];game=lambda:sorted(f.name for f in (d/'game').glob('*.wav'))
            g.goto(URL);g.wait_for_selector('.cue');shot('empty');g.uncheck('#lead');g.click('#rec');g.wait_for_function("document.querySelector('#rec').textContent==='Stop'");time.sleep(3.7);shot('recording');g.keyboard.press('r');g.wait_for_selector('.take');g.wait_for_function("document.querySelector('#play').textContent==='Stop'",timeout=4000);ok('plays by itself after the recording',True);saved()
            t=T();x=read(d/'takes'/(t['raw']+'.wav'));ok('recorded',abs(len(x)/R-3.8)<.6 and max(x)>3000,f'{len(x)/R:.2f} s, peak {max(x)}');ok('silence trimmed by itself',.3<t['e']['b']-t['e']['a']<t['len']-.3,f"{t['e']['a']:.2f} to {t['e']['b']:.2f} of {t['len']:.2f}")
            g.keyboard.press('Escape');first=(d/'takes'/(t['raw']+'.wav')).read_bytes()
            # into the game
            g.check('.take input');saved();ok('finished file and list',game()==['rider-start-1.wav'] and json.loads((d/'game/voices.json').read_text())=={'rider':{'start':['rider-start-1.wav']}});y=read(d/'game/rider-start-1.wav');ok('length as edited',abs(len(y)/R-(t['e']['b']-t['e']['a']))<.02);n=int(.3*R);m=max(math.sqrt(sum(v*v for v in y[i:i+n])/n)/32767 for i in range(0,len(y)-n,1200));ok('brought to its loudness',.15<m<.24 and max(y)<32767,f'rms {m:.3f}')
            # cut a part out with the mouse
            q=g.locator('#wave').bounding_box();X=lambda s:q['x']+q['width']*s/t['len'];Y=q['y']+30;a=t['e']['a']
            def drag(p0,p1,y=Y):g.mouse.move(X(p0),y);g.mouse.down();g.mouse.move(X((p0+p1)/2),y,steps=4);g.mouse.move(X(p1),y,steps=4);g.mouse.up()
            drag(a+.2,a+.4);shot('chosen');g.click('#cut');saved();e=T()['e'];z=read(d/'game/rider-start-1.wav');ok('cut out, file made anew',len(e['cuts'])==1 and abs((len(y)-len(z))/R-.2)<.03,f'{(len(y)-len(z))/R:.3f} s shorter')
            drag(a+.15,a+.45);g.click('#back');saved();ok('put back',T()['e']['cuts']==[] and len(read(d/'game/rider-start-1.wav'))==len(y))
            drag(t['e']['b'],t['e']['b']-.2);saved();ok('edge dragged',abs(T()['e']['b']-t['e']['b']+.2)<.03);g.keyboard.press('ControlOrMeta+z');saved();ok('undo in one step',T()['e']==t['e'],);ok('and the file again',read(d/'game/rider-start-1.wav')==y)
            g.locator('#knobs input').nth(1).evaluate("i=>{i.value=-8;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'))}");saved();ok('lower and slower',abs(len(read(d/'game/rider-start-1.wav'))/len(y)-2**(8/12))<.01)
            # listening with the ride, and what the ear gets. a click plays from there
            g.select_option('#ride','60');g.keyboard.press('Escape');g.click('#play');g.wait_for_function("document.querySelector('#play').textContent==='Stop'");time.sleep(1);shot('playing');g.wait_for_function("document.querySelector('#play').textContent==='Play'",timeout=9000);ok('plays with the ride and ends',g.inner_text('#hint')=='',g.inner_text('#hint'))
            g.select_option('#ride','0');g.mouse.click(X(a+.3),Y);g.wait_for_function("document.querySelector('#play').textContent==='Stop'");g.wait_for_function("document.querySelector('#play').textContent==='Play'",timeout=9000);ok('plays from a click',True);g.click('#orig');g.wait_for_function("document.querySelector('#orig').textContent==='Stop'");g.keyboard.press('Escape')
            # a second take out of the first, deleting, and all of it after a reload
            drag(a+.05,a+.4);g.click('#copy');saved();ok('new take from a part',T()['n']==2 and T()['raw']==t['raw'] and not T()['game']);g.click('#del');saved();ok('deleted',T()['n']==1)
            g.set_input_files('#file',str(d/'mic.wav'));g.wait_for_function("document.querySelectorAll('.take').length===2");saved();k=T();ok('a file brought in, trimmed',abs(k['e']['a']-.75)<.03 and abs(k['e']['b']-2.36)<.04,f"{k['e']['a']:.2f} to {k['e']['b']:.2f}")
            g.fill('#say','Off we go!');saved();g.reload();g.wait_for_selector('.take');ok('all there after a reload',g.input_value('#say')=='Off we go!' and g.locator('.take').count()==2 and g.locator('.take input:checked').count()==1 and g.is_hidden('#behind'));shot('two')
            # another copy of the game without the files: it says so and writes them when asked
            (d/'game/rider-start-1.wav').unlink();g.reload();g.wait_for_selector('#behind:not([hidden])');g.click('#behind button');saved();ok('missing file written again',game()==['rider-start-1.wav'])
            g.locator('.take input').first.uncheck();saved();ok('out of the game again',game()==[] and json.loads((d/'game/voices.json').read_text())=={});ok('the recording was never changed',(d/'takes'/(t['raw']+'.wav')).read_bytes()==first)
            # new people and lines
            g.click('text=Add somebody');[g.locator('dialog input').nth(i).fill(v) for i,v in enumerate(['Bäuerin','Cows on the road','Hü!'])];g.click('#askok');g.wait_for_function("document.querySelector('#say').value==='Hü!'",timeout=5000);saved();ok('somebody new',L()['cast'][-1]['id']=='bauerin' and g.input_value('#say')=='Hü!',L()['cast'][-1]['id'])
            g.set_input_files('#file',str(d/'mic.wav'));g.wait_for_selector('.take');saved();g.click('#allin');saved();ok('all lines put in the game at once, the newest take of each',game()==['bauerin-cows_on_the_road-1.wav','rider-start-2.wav'] and g.is_hidden('#allin'),str(game()))
            # voices by the computer: one for all lines of a person, tried again if they could not be told apart, and what is said if it fails
            N=len(L()['cast'][-1]['cues'][0]['takes']);g.locator('.who',has_text='Bäuerin').locator('button').click();[g.locator('dialog input').nth(i).fill(v) for i,v in enumerate(['Second','Hoi!'])];g.click('#askok');g.wait_for_function("document.querySelector('#say').value==='Hoi!'",timeout=5000);saved()
            def speak(v):g.click('#speak');g.fill('dialog textarea',v);shot('speak');g.click('#askok')
            speak('A farmer');g.wait_for_selector('.take');saved();w=L()['cast'][-1];k=[c['takes'][-1] for c in w['cues']];ok('a voice by the computer: every line, the same number, none in the game',len(k)==2 and k[0]['n']==k[1]['n'] and all(t['made']=='computer' and not t['game'] and (d/'takes'/(t['raw']+'.wav')).exists() for t in k) and w['voice']=='A farmer' and abs(k[0]['len']-.5)<.05 and abs(k[1]['len']-1)<.05,str([(t['n'],round(t['len'],2)) for t in k]));shot('spoken')
            g.keyboard.press('Escape');speak('broken');g.wait_for_function("document.querySelector('#hint').textContent.includes('no voice like that')");ok('says why when it fails',g.is_enabled('#speak'));err[:]=[e for e in err if '500' not in e];g.keyboard.press('ControlOrMeta+z');saved();ok('undone in one step',[len(c['takes']) for c in L()['cast'][-1]['cues']]==[N,0])
            g.locator('.cue',has_text='Cows on the road').click()
            # a second window that is behind may not write over the first
            h=b.new_page();h.goto(URL);h.wait_for_selector('.cue');g.fill('#say','Hüü!');saved();h.fill('#say','old');h.wait_for_selector('#state.bad');ok('two windows',L()['cast'][-1]['cues'][0]['say']=='Hüü!',h.inner_text('#state'));ok('no errors on the page',not err,str(err));g.set_viewport_size({'width':700,'height':900});shot('narrow');b.close()
        for path,head,want in(('list',{'Origin':'http://evil.example'},403),('takes/../../x.wav',{},404),('game/a-b.wav',{},404)):
            try:c=urllib.request.urlopen(urllib.request.Request(URL+path,b'RIFF0000WAVE',head,method='PUT')).status
            except urllib.error.HTTPError as e:c=e.code
            ok(f'refused: {path}',c==want,str(c))
    finally:srv.terminate();srv.wait()
print('all good' if not bad else f'{len(bad)} bad');sys.exit(bool(bad))
