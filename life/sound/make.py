# The voices, cows, sheep and bells: fetches each source from freesound.org, cuts, cleans and writes site/assets/<name>.mp3
#   python life/sound/make.py WORK [name ...]     WORK: a folder for the downloads, outside the repository
# needs numpy, scipy, lameenc, and afconvert (macOS) to read mp3. The preview (mp3, 128 kbit/s) is what can be had without an account
import sys,os,json,re,html,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,stft,istft
import lameenc
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../../site/assets');SR=44100;PEAK=.9;KBPS=112
def curl(u):return subprocess.run(['curl','-sL','-m','90','--fail',u],capture_output=True,check=True).stdout
def read(p):
    w=p+'.wav';subprocess.run(['afconvert','-f','WAVE','-d',f'LEI16@{SR}','-c','1',p,w],check=True,capture_output=True)
    import warnings;warnings.simplefilter('ignore');x=wavfile.read(w)[1].astype(np.float64)/32768;return x
def fetch(i,work):
    d=os.path.join(work,str(i));os.makedirs(d,exist_ok=True);m=os.path.join(d,'s.mp3')
    if not os.path.exists(m):
        t=curl(f'https://freesound.org/s/{i}/').decode('utf8','replace');open(os.path.join(d,'page.html'),'w').write(t)
        u=re.search(r'https://cdn\.freesound\.org/previews/[^"]*-[hl]q\.mp3',t)[0].replace('-lq.','-hq.');open(m,'wb').write(curl(u))
    return read(m)
# what sounds all the time is taken down by as much as 14 dB, learnt from a quiet stretch of the same recording
def clean(x,q):
    n=1024;_,_,Q=stft(q,SR,nperseg=n,noverlap=768);N=(abs(Q)**2).mean(1,keepdims=True);_,_,X=stft(x,SR,nperseg=n,noverlap=768)
    g=np.sqrt(np.clip(1-2.5*N/(abs(X)**2+1e-15),.04,1));g=(np.roll(g,1,1)+g+np.roll(g,-1,1))/3;return istft(X*g,SR,nperseg=n,noverlap=768)[1][:len(x)]
def mp3(x):
    e=lameenc.Encoder();e.set_bit_rate(KBPS);e.set_in_sample_rate(SR);e.set_channels(1);e.set_quality(2);e.silence()
    return bytes(e.encode((np.clip(x,-1,1)*32767).astype('<i2').tobytes())+e.flush())
def make(k,s,work):
    x=fetch(s['id'],work);x=sosfiltfilt(butter(4,s['hp'],'high',fs=SR,output='sos'),x);a,b=[int(t*SR) for t in s['cut']]
    if 'quiet' in s:
        q=x[int(s['quiet'][0]*SR):int(s['quiet'][1]*SR)];p=min(a,4096);x=clean(x[a-p:b+4096],q)[p:p+b-a]
    else:x=x[a:b]
    if 'loop' not in s:                                    # begins where the sound does: 3 ms before a 5 ms mean first passes 5 % of the loudest one
        n=int(.005*SR);e=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'));x=x[max(0,int(np.argmax(e>.05*e.max()))-int(.003*SR)):]
    x=x.copy();i=int(.003*SR);o=int(s.get('fade',.04)*SR)
    if 'loop' not in s:x[:i]*=np.linspace(0,1,i);x[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    f=os.path.join(OUT,k+'.mp3');g=PEAK/abs(x).max()
    for _ in range(8):                                     # the peak is that of the finished file, after decoding
        open(f,'wb').write(mp3(x*g));t=os.path.join(work,'check_'+k+'.mp3');open(t,'wb').write(open(f,'rb').read());p=abs(read(t)).max();g*=PEAK/p
        if abs(p-PEAK)<.01:break
    print(f'{k:10} {len(x)/SR:5.2f} s  peak {p:.2f}  {os.path.getsize(f)} bytes')
if __name__=='__main__':
    work=sys.argv[1];S=json.load(open(os.path.join(HERE,'sources.json')))
    for k in sys.argv[2:] or S:make(k,S[k],work)
