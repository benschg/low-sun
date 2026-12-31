# The sounds of the winter: fetches each source from freesound.org, cuts, joins and brings it to its colour, and writes site/assets/<name>.mp3
#   python life/snow/make.py WORK [name ...]     WORK: a folder for the downloads, outside the repository
# needs numpy, scipy, lameenc, and afconvert (macOS) to read mp3. As for the people and animals (life/sound/make.py), whose words fetch and read are used here, it is the good preview (mp3, 128 kbit/s) that can be had without an account
# There is no recording of a whole ride on a sledge that may be used, and what there is has steps in it, voices, or lasts two seconds. So what goes on all the time (LOOPS) is woven: short pieces drawn by lot from all the good places of its sources, each faded into the next at equal power. That keeps the grain of the snow and loses the beat of the steps, and it can be as long as one likes. weave() then gives it the colour measured on board a real sledge
import sys,os,json
import numpy as np
from scipy.signal import butter,sosfiltfilt
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../sound'))
from make import fetch,read
import lameenc
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../../site/assets');SR=44100
EDGE=[60,125,250,500,1000,2000,4000,8000,14000]   # the bands a colour is written in, Hz: colour gives how loud each of them is, dB
def bands(x):
    N=4096;w=np.hanning(N);S=sum(abs(np.fft.rfft(x[i:i+N]*w))**2 for i in range(0,len(x)-N,N//2))+1e-15;f=np.fft.rfftfreq(N,1/SR);return np.array([10*np.log10(S[(f>=a)&(f<b)].sum()) for a,b in zip(EDGE[:-1],EDGE[1:])])
# gives x the colour want, or so much of the way to it. between the middles of the bands the change goes smoothly, below and above it stays
def colour(x,want,much=1.):
    want=np.array(want,float);mid=np.sqrt(np.array(EDGE[:-1])*EDGE[1:]);X=np.fft.rfft(x);f=np.maximum(np.fft.rfftfreq(len(x),1/SR),1);g=np.zeros(len(mid))
    for _ in range(3):h=bands(np.fft.irfft(X*10**(np.interp(np.log(f),np.log(mid),g)/20),len(x)));d=want-h;d-=d.mean();g=np.clip(g+d*much/(1 if much==1 else 2),-26,26)
    return np.fft.irfft(X*10**(np.interp(np.log(f),np.log(mid),g)/20)*(f>45)*(1-np.clip((f-15000)/1500,0,1)),len(x))
rms=lambda x:np.sqrt((x*x).mean()+1e-18)
def level(x,ms):n=int(ms*SR/1000);return np.sqrt(np.convolve(x*x,np.hanning(n)/np.hanning(n).sum(),'same')+1e-12)
def weave(k,s,work):
    dice=np.random.default_rng(s.get('dice',7));P=[]
    for i,a,b,*w in s['of']:
        x=fetch(i,work)[int(a*SR):int(b*SR)];x=sosfiltfilt(butter(2,s.get('hp',60),'high',fs=SR,output='sos'),x);x=colour(x,s['colour'],s.get('much',.8));P.append((x/rms(x),w[0] if w else 1))
    n=int(s['secs']*SR);out=np.zeros(n+SR*2);lo,hi=s.get('piece',(.22,.55));p=0;W=np.array([w*max(.2,len(x)/SR-lo) for x,w in P]);W/=W.sum();was=None
    while p<n+SR:
        x,_=P[dice.choice(len(P),p=W)];L=min(int(dice.uniform(lo,hi)*SR),len(x)-1);a=dice.integers(0,len(x)-L);c=x[a:a+L]
        # a piece that is far louder or softer than the rest is brought half the way: the snow is not the same everywhere, but nothing may stand out that comes back with every round
        c=c*(1/rms(c))**s.get('even',.6);F=int(L*.42);w=np.ones(L);t=np.linspace(0,np.pi/2,F);w[:F]=np.sin(t);w[-F:]=np.cos(t);out[p:p+L]+=(c*w)[:len(out)-p];p+=L-F
    x=out[SR//2:SR//2+n];x=x*(1/level(x,260))**.7;x=colour(x,s['colour'])
    # single hard grains: the game throws in its own, each at another moment (sledge.js). what is higher than PEAK times what is round it is taken down, or one would hear the loop come round by it
    l=level(x,40);x=x*np.minimum(1,s.get('peak',3.4)*l/(abs(x)+1e-9));return colour(x,s['colour'],1.)
def cut(k,s,work):
    i,a,b=s['of'];x=fetch(i,work);x=sosfiltfilt(butter(3,s.get('hp',60),'high',fs=SR,output='sos'),x);x=x[int(a*SR):int(b*SR)]
    if 'loop' in s:x=x*(rms(x)/level(x,400))
    else:
        n=int(.004*SR);e=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'));x=x[max(0,int(np.argmax(e>.06*e.max()))-int(.002*SR)):]
    if 'colour' in s:x=colour(x,s['colour'],s.get('much',.7))
    x=x.copy()
    if 'loop' not in s:q=int(.0015*SR);o=int(s.get('fade',.05)*SR);x[:q]*=np.linspace(0,1,q);x[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    return x
def mp3(x,kbps):
    e=lameenc.Encoder();e.set_bit_rate(kbps);e.set_in_sample_rate(SR);e.set_channels(1);e.set_quality(2);e.silence();return bytes(e.encode((np.clip(x,-1,1)*32767).astype('<i2').tobytes())+e.flush())
def make(k,s,work):
    x=weave(k,s,work) if s.get('loop') and isinstance(s['of'][0],list) else cut(k,s,work);f=os.path.join(OUT,k+'.mp3');g=.89/abs(x).max()
    for _ in range(6):                                     # the peak is that of the finished file, after decoding
        open(f,'wb').write(mp3(x*g,s.get('kbps',64)));t=os.path.join(work,'check_'+k+'.mp3');open(t,'wb').write(open(f,'rb').read());p=abs(read(t)).max();g*=.89/p
        if abs(p-.89)<.015:break
    b=bands(x) if len(x)>5000 else np.zeros(8);print(f'{k:9} {len(x)/SR:5.2f} s  {os.path.getsize(f):6} bytes  bands',' '.join(f'{v:4.0f}' for v in b-b.max()))
    return os.path.getsize(f)
if __name__=='__main__':
    work=sys.argv[1];S=json.load(open(os.path.join(HERE,'sources.json')))['files'];print('in all',sum(make(k,S[k],work) for k in sys.argv[2:] or S))
