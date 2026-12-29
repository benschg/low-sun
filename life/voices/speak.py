# makes voices that belong to nobody: speak.py <who,who> <takes> [first take]. The three lines of each in one breath, so that it is one voice, then cut apart where it is quiet: $WORK/row/<who>_<take>_<line>.wav
# who they are and what they say: cast.json. the number of the take is the chance it begins with, so a take can be made again. model: Qwen3-TTS 1.7B VoiceDesign (Apache 2.0), it invents a voice from a description
import sys,json,os,numpy as np,soundfile as sf,mlx.core as mx
os.chdir(os.environ['WORK']);from mlx_audio.tts.utils import load_model
C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cast.json')));m=load_model('mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit');os.makedirs('row',exist_ok=True)
def cut(x,r,n):
    k=int(.02*r);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same'));on=e>.035*e.max();i=np.where(on)[0];a,b=i[0],i[-1]+1;q=[];s=None
    for j in range(a,b):
        if not on[j]:s=j if s is None else s
        elif s is not None:q.append((j-s,s,j));s=None
    q=sorted(sorted(q,reverse=True)[:n-1],key=lambda v:v[1])
    if len(q)<n-1 or q and min(v[0] for v in q)<.16*r:return None
    p=[a]+[t for v in q for t in(v[1],v[2])]+[b];return[x[max(0,p[2*i]-int(.01*r)):p[2*i+1]+int(.05*r)] for i in range(n)]
f=int(sys.argv[3]) if len(sys.argv)>3 else 0
for n in sys.argv[1].split(','):
    L=C[n]['lines'];ok=0
    for s in range(f,f+int(sys.argv[2])):
        mx.random.seed(s);r=list(m.generate_voice_design(text=' … \n\n'.join(L),language='German',instruct=C[n]['voice']+' Three separate shouts, with a full second of silence between them.',max_tokens=140));x=np.concatenate([np.array(q.audio) for q in r]);R=r[0].sample_rate;P=cut(x,R,len(L))
        if P:
            ok+=1;[sf.write(f'row/{n}_{s:02d}_{i}.wav',p,R) for i,p in enumerate(P)]
    print(n,ok,'of',sys.argv[2],'takes could be cut',flush=True)
