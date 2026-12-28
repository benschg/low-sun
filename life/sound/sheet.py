# python life/sound/sheet.py OUT.png a.wav[:from-to] ...   spectrograms to 8 kHz with the pitch (red) and the loudness (white); in the title: length, middle pitch, noise floor in dB, peak
import sys,os,numpy as np
from scipy.io import wavfile
from scipy.signal import stft
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
def load(p):
    r,x=wavfile.read(p);x=x.astype(np.float32)/32768
    return r,(x if x.ndim==1 else x.mean(1))
def pitch(x,r,lo=60,hi=1100,w=2048,h=441):
    o=[]
    for i in range(0,max(1,len(x)-w),h):
        s=x[i:i+w]*np.hanning(w);e=np.sqrt((s*s).mean())
        n=2*w;f=np.fft.rfft(s,n);a=np.fft.irfft(abs(f)**2)[:w];ww=np.fft.irfft(abs(np.fft.rfft(np.hanning(w),n))**2)[:w]
        a=a/(ww+1e-9*ww[0]);a/=a[0]+1e-12
        l,u=int(r/hi),min(int(r/lo),w*2//3);seg=a[l:u];m=seg.max()
        k=[j for j in range(1,len(seg)-1) if seg[j]>seg[j-1] and seg[j]>=seg[j+1] and seg[j]>.88*m]
        j=(k[0] if k else int(seg.argmax()))+l
        o.append((i/r,r/j,m,e))
    return np.array(o)
if __name__=='__main__':
    it=sys.argv[2:];c=4 if len(it)>6 else 3;n=-(-len(it)//c)
    fig,ax=plt.subplots(n,c,figsize=(5*c,2.7*n),squeeze=False)
    for a in ax.flat[len(it):]:a.axis('off')
    for a,s in zip(ax.flat,it):
        i,_,cut=s.partition(':');r,x=load(i);t0=0
        if cut:t0,t1=map(float,cut.split('-'));x=x[int(t0*r):int(t1*r)]
        f,t,Z=stft(x,r,nperseg=1024,noverlap=1024-256 if len(x)<r*15 else 0);S=20*np.log10(abs(Z)+1e-7)
        a.pcolormesh(t+t0,f/1000,S,vmin=S.max()-75,vmax=S.max(),shading='auto',rasterized=True);a.set_ylim(0,8)
        if len(x)<r*12:
            q=pitch(x,r);ok=(q[:,2]>.6)&(q[:,3]>.08*q[:,3].max());a.plot(q[ok,0]+t0+.023,q[ok,1]/1000,'r.',ms=2)
            med=np.median(q[ok,1]) if ok.any() else 0
        else:med=0
        e=np.sqrt(np.convolve(x*x,np.ones(882)/882,'same')[::441]);nf=20*np.log10(np.percentile(e,8)/e.max()+1e-6)
        b=a.twinx();b.plot(np.arange(len(e))*441/r+t0,e/e.max(),'w',lw=.6);b.set_ylim(0,3);b.axis('off')
        a.set_title(f'{os.path.basename(i)} {len(x)/r:.1f}s f0~{med:.0f} fl{nf:.0f} pk{abs(x).max():.2f}',fontsize=7);a.tick_params(labelsize=6)
    plt.tight_layout();plt.savefig(sys.argv[1],dpi=75)
