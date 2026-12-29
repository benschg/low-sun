# check.py <files>: what a Swiss German recogniser hears, how long, how high, and how shouted it sounds (energy at 1 to 4 kHz against below 1 kHz, dB: calm speech about -15 to -10, shouts about -5 to +5)
import sys,glob,numpy as np,subprocess,os,soundfile as sf
from scipy.signal import resample_poly,butter,sosfiltfilt
from math import gcd
fs=[f for a in sys.argv[1:] for f in sorted(glob.glob(a))];W=None
if 'NOASR' not in os.environ:
    from faster_whisper import WhisperModel
    from huggingface_hub import snapshot_download as d
    W=WhisperModel(d('gcoli/whisper-large-v3-turbo-swiss-german-mit',allow_patterns=['ct2/*'])+'/ct2',device='mps' if os.environ.get('MPS') else 'cpu',compute_type='default' if os.environ.get('MPS') else 'int8',cpu_threads=int(os.environ.get('THREADS',6)))
def read(f):
    if f.endswith('.mp3'):
        w=os.path.join(os.environ['WORK'],'_c.wav');subprocess.run(['afconvert','-f','WAVE','-d','LEI16@24000','-c','1',f,w],check=True);f=w
    x,r=sf.read(f);x=x if x.ndim==1 else x.mean(1);return x.astype(np.float32),r
def f0(x,r):
    o=[];n=int(.04*r);e=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'));k=.35*e.max()
    for a in range(0,len(x)-n,n//2):
        if e[a+n//2]<k:continue
        w=x[a:a+n]*np.hanning(n);c=np.correlate(w,w,'full')[n-1:];lo,hi=int(r/700),int(r/75);i=lo+int(np.argmax(c[lo:hi]));
        if c[i]>.4*c[0]:o.append(r/i)
    return np.median(o) if o else 0
def band(x,r,a,b):y=sosfiltfilt(butter(4,[a,b],'band',fs=r,output='sos'),x);return (y*y).mean()+1e-12
for f in fs:
    x,r=read(f);e=np.abs(x);k=np.where(e>.05*e.max())[0];L=(k[-1]-k[0])/r;y=x[k[0]:k[-1]];t=''
    if W:
        g=gcd(r,16000);seg,_=W.transcribe(np.pad(resample_poly(x,16000//g,r//g),(8000,8000)).astype(np.float32),language='de',beam_size=5,condition_on_previous_text=False);seg=list(seg);t=' '.join(s.text.strip() for s in seg)+' (%.2f)'%(np.exp(np.mean([s.avg_logprob for s in seg])) if seg else 0)
    print('%-22s %4.2f s  %3.0f Hz  shout %+5.1f dB  %s'%(os.path.basename(f),L,f0(y,r),10*np.log10(band(y,r,1000,4000)/band(y,r,90,1000)),t),flush=True)
