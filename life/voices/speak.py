# makes voices that belong to nobody. All lines of a person in one breath, so that it is one voice, then cut apart where it is quiet
#   speak.py <who,who> <takes> [first take]   people of cast.json, to $WORK/row/<who>_<take>_<line>.wav
#   speak.py --serve                          for the voice recorder (voice/serve.py): one order a line on stdin, {"voice","lines","seed","to"}, answered by one line, {"files"} or {"error"}
# the number of the take is the chance it begins with, so a take can be made again. model: Qwen3-TTS 1.7B VoiceDesign (Apache 2.0), it invents a voice from a description
import sys,json,os,itertools,math,numpy as np,soundfile as sf
HERE=os.path.dirname(os.path.abspath(__file__));M=None
# n pieces: of all pauses those are taken with which every piece is about as long as its line has letters. none fits: None
def cut(x,r,lines):
    n=len(lines);k=int(.02*r);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same'));on=e>.035*e.max();i=np.where(on)[0]
    if not len(i):return None
    a,b=i[0],i[-1]+1;q=[];s=None
    for j in range(a,b):
        if not on[j]:s=j if s is None else s
        elif s is not None:q.append((j-s,s,j));s=None
    q=sorted(sorted([v for v in q if v[0]>=.14*r],reverse=True)[:9],key=lambda v:v[1]);want=np.log([4+sum(c.isalpha() for c in l) for l in lines]);best=None
    for c in itertools.combinations(q,n-1):
        p=[a]+[t for v in c for t in(v[1],v[2])]+[b];d=np.log([(p[2*i+1]-p[2*i])/r for i in range(n)])-want;d-=d.mean();bad=float((d*d).sum())-.4*sum(math.log(v[0]/r/.3) for v in c)
        if abs(d).max()<.75 and(best is None or bad<best[0]):best=(bad,p)
    return best and[x[max(0,best[1][2*i]-int(.01*r)):best[1][2*i+1]+int(.05*r)] for i in range(n)]
def make(voice,lines,seed):
    global M;import mlx.core as mx
    if M is None:
        from mlx_audio.tts.utils import load_model
        M=load_model('mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit')
    n=len(lines);mx.random.seed(seed);r=list(M.generate_voice_design(text=' … \n\n'.join(lines),language='German',instruct=voice+(f' {n} separate shouts, with a full second of silence between them.' if n>1 else ''),max_tokens=50+30*n));R=r[0].sample_rate;return cut(np.concatenate([np.array(q.audio) for q in r]),R,lines),R
if sys.argv[1:]==['--serve']:
    out=os.fdopen(os.dup(1),'w');os.dup2(2,1)   # what the libraries print does not get into the answers
    for l in sys.stdin:
        try:
            o=json.loads(l);P,R=make(o['voice'],o['lines'],o['seed']);f=[]
            for i,p in enumerate(P or[]):f.append(f"{o['to']}-{i}.wav");sf.write(f[-1],p,R,subtype='PCM_16')
            a={'files':f}
        except Exception as e:a={'error':f'{type(e).__name__}: {e}'[:300]}
        print(json.dumps(a),file=out,flush=True)
else:
    os.chdir(os.environ['WORK']);C=json.load(open(HERE+'/cast.json'));os.makedirs('row',exist_ok=True);f=int(sys.argv[3]) if len(sys.argv)>3 else 0
    for n in sys.argv[1].split(','):
        ok=0
        for s in range(f,f+int(sys.argv[2])):
            P,R=make(C[n]['voice'],C[n]['lines'],s);ok+=bool(P);[sf.write(f'row/{n}_{s:02d}_{i}.wav',p,R) for i,p in enumerate(P or[])]
        print(n,ok,'of',sys.argv[2],'takes could be cut',flush=True)
