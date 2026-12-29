# puts takes of speak.py into the voice recorder (voice/serve.py), to be listened to there: give.py <who>:<take>,<take> ... [port]. It only adds: people, lines, takes, none of them ticked "in the game"
# the number of a take is the same in all lines of one person, for it is the same voice
import io,json,os,pathlib,sys,urllib.request,uuid,numpy as np,soundfile as sf
from scipy.signal import resample_poly
A=sys.argv[1:];PORT=A.pop() if A[-1].isdigit() else '8010';URL=f'http://localhost:{PORT}/';ROW=pathlib.Path(os.environ['WORK'])/'row';C=json.loads((pathlib.Path(__file__).parent/'cast.json').read_text())
WHEN=[('ahead','Somebody comes at him'),('ahead2','Somebody comes at him, another'),('after','He shouts after him')]
def put(p,b,kind):urllib.request.urlopen(urllib.request.Request(URL+p,b,{'Content-Type':kind},method='PUT')).read()
def take(f,n):
    x,r=sf.read(f);x=resample_poly(x,48000//r,1) if 48000%r==0 else resample_poly(x,48000,r);x=np.clip(x,-1,1);i=uuid.uuid4().hex[:12];b=io.BytesIO();sf.write(b,x,48000,format='WAV',subtype='PCM_16');put(f'takes/{i}.wav',b.getvalue(),'audio/wav')
    on=np.where(np.abs(x)>.03*np.abs(x).max())[0]/48000;L=len(x)/48000;return{'id':uuid.uuid4().hex[:12],'raw':i,'n':n,'len':L,'game':False,'made':'computer','e':{'cuts':[],'fi':.01,'fo':.05,'pitch':0,'vol':0,'low':80,'high':20000,'level':True,'a':max(0,float(on[0])-.03),'b':min(L,float(on[-1])+.08)}}
S=json.loads(urllib.request.urlopen(URL+'list').read())['list'];assert S,'open the recorder once and record or name something first'
for a in A:
    who,l=a.split(':');w=next((w for w in S['cast'] if w['id']=='walk_'+who),None)
    if not w:w={'id':'walk_'+who,'name':'On foot: '+who.capitalize(),'voice':C[who]['voice'],'cues':[{'id':i,'name':n,'say':s,'takes':[]} for(i,n),s in zip(WHEN,C[who]['lines'])]};S['cast'].append(w)
    for k,q in enumerate(l.split(',')):
        for i,c in enumerate(w['cues'][:3]):
            if any(t['n']==int(q)+1 for t in c['takes']):continue
            c['takes'].append(take(ROW/f'{who}_{int(q):02d}_{i}.wav',int(q)+1))
S['rev']+=1;put('list',json.dumps(S).encode(),'application/json');print('list',S['rev'],[(w['name'],[len(c['takes']) for c in w['cues']]) for w in S['cast'] if w['id'].startswith('walk_')])
