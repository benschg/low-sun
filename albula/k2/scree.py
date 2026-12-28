# the ground between the blocks on the pass: broken stone, seen from straight above. some thousand stones with flat faces are dropped on one another, the large ones first, and what is on top is drawn. python3 scree.py, 40 seconds
# writes ../../site/assets/blockfield_d.jpg and _n.jpg: a square of S metres that goes on into itself on all sides. its grain is that of the scan rock_face_03 (assets-kueblis)
# _d: colour, its mean light always MEAN, which run-albula-heights.js divides it by. _n: which way it faces, x to the right, y down the picture, as run-albula-heights.js lays it on the ground
import numpy as np,os
from PIL import Image
H_=os.path.dirname(os.path.abspath(__file__))+'/../../site/';S=8.0;MEAN=.150;N=2048;OUT=1024;PX=S/N;R=np.random.default_rng(5)
def rot(ax,a):
    ax=ax/np.linalg.norm(ax);c,s=np.cos(a),np.sin(a);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+s*K+(1-c)*K@K
def body(c):   # a box with its corners cut off: planes n, d
    w=c*R.uniform(.55,.95);h=c*R.uniform(.28,.72);half=[c,w,h];P=[]
    for a in range(3):
        for s in(1,-1):
            n=R.normal(0,.30 if a<2 else .16,3);n[a]=s;n/=np.linalg.norm(n);P.append((n,half[a]*R.uniform(.88,1.0)))
    for i in range(R.integers(6,11)):
        a=R.uniform(0,2*np.pi);n=np.array([np.cos(a),np.sin(a)*c/w*.8,R.uniform(-.7,1.3)*min(1.4,c/h*.45)]);n/=np.linalg.norm(n);reach=abs(n[0])*c+abs(n[1])*w+abs(n[2])*h;P.append((n,reach*R.uniform(.60,.88)))
    T=rot(np.array([R.normal(),R.normal(),1e-6]),np.radians(min(48,abs(R.normal(0,17)))))@rot(np.array([0,0,1.]),R.uniform(0,2*np.pi));return np.array([T@n for n,_ in P]),np.array([d for _,d in P])
def low(x,m):   # blurred, going on over the edges
    k=np.fft.rfft2(x);f=np.fft.fftfreq(N)[:,None]**2+np.fft.rfftfreq(N)[None]**2;return np.fft.irfft2(k*np.exp(-2*(np.pi*m/PX)**2*f),s=(N,N)).astype(np.float32)
Z=low(R.normal(0,1,(N,N)).astype(np.float32),.8);Z=Z/Z.std()*.06;NX,NY,NZ=np.zeros((N,N),np.float32),np.zeros((N,N),np.float32),np.ones((N,N),np.float32);ID=np.zeros((N,N),np.int32);ED=np.ones((N,N),np.float32);mean=low(Z,.5);tone=[0.];n=0
SZ=[]
for lo,hi,area in((.52,.80,.55),(.32,.52,.75),(.19,.32,.85),(.11,.19,.70),(.06,.11,.50),(.034,.06,.30)):
    a=0
    while a<area*S*S:
        c=lo*(hi/lo)**R.random()**1.3;SZ.append(c);a+=3.2*c*c*.75
SZ.sort(reverse=True)
for k,c in enumerate(SZ):
    if k and k%60==0:mean=low(Z,.45)
    for t in range(12):
        x0,y0=R.integers(0,N,2)
        if c>.24 or Z[y0,x0]<mean[y0,x0]-.02-.10*R.random():break
    P,D=body(c);m=int(c*1.45/PX)+2;xs=np.arange(-m,m+1);X,Y=np.meshgrid(xs*PX,xs*PX);top=np.full(X.shape,1e9);sec=top.copy();bot=-top;wi=np.zeros(X.shape,np.int32);ok=np.ones(X.shape,bool)
    for i,(p,d) in enumerate(zip(P,D)):
        if p[2]>.02:z=(d-p[0]*X-p[1]*Y)/p[2];q=z<top;sec=np.where(q,top,np.minimum(sec,z));wi=np.where(q,i,wi);top=np.minimum(top,z)
        elif p[2]<-.02:bot=np.maximum(bot,(d-p[0]*X-p[1]*Y)/p[2])
        else:ok&=p[0]*X+p[1]*Y<d
    ok&=top>bot
    if ok.sum()<9:continue
    J,I=(y0+xs)%N,(x0+xs)%N;G=np.ix_(J,I);z0=np.percentile((Z[G]-bot)[ok],72)-.10*c;T=top+z0;q=ok&(T>Z[G])
    if not q.any():continue
    n+=1;tone.append(R.random());pn=P[wi];f=np.clip((sec-top)/(.022+.05*c),0,1)
    for A,v in((Z,T),(NX,pn[...,0]),(NY,pn[...,1]),(NZ,pn[...,2]),(ID,np.full(q.shape,len(tone)-1)),(ED,f)):
        b=A[G];b[q]=v[q];A[G]=b
print('stones',len(SZ),'laid',n,flush=True)
# how much of the sky each place sees: the steepest way up in sixteen directions
o=np.zeros((N//2,N//2),np.float32);z2=Z.reshape(N//2,2,N//2,2).mean((1,3))
for a in range(16):
    t=np.zeros_like(o)
    for r in(2,4,7,11,17,26,40,62,95):
        dx,dy=round(np.cos(a*np.pi/8)*r),round(np.sin(a*np.pi/8)*r);t=np.maximum(t,(np.roll(z2,(-dy,-dx),(0,1))-z2)/(np.hypot(dx,dy)*PX*2))
    o+=1-t/np.sqrt(1+t*t)
ao=np.asarray(Image.fromarray(o/16).resize((N,N),Image.BICUBIC))
# the grain: the scan, on every stone from another place
g=np.asarray(Image.open(H_+'assets-kueblis/rock_face_03_d.jpg').convert('L').resize((1024,1024)),np.float32)/255;gn=np.asarray(Image.open(H_+'assets-kueblis/rock_face_03_n.jpg').convert('RGB').resize((1024,1024)),np.float32)/127.5-1;to=np.array(tone,np.float32);r1=to[ID];r2=(r1*7.31)%1;r3=(r1*31.7)%1
yy,xx=np.mgrid[0:N,0:N];s=.62;u=((xx*s+r2*977)%1024).astype(int);v=((yy*s+r3*733)%1024).astype(int);gl=g[v,u]/g.mean()
f1=low(R.normal(0,1,(N,N)).astype(np.float32),.035);f1/=f1.std();f2=low(R.normal(0,1,(N,N)).astype(np.float32),.012);f2/=f2.std();li=1/(1+np.exp(-(f1*.8+f2*.55-1.05+(r3-.5)*1.6)*5))*np.clip(NZ*1.6-.5,0,1);dk=1/(1+np.exp(-(low(R.normal(0,1,(N,N)).astype(np.float32),.05)/.0075*.0+f1[::-1]*.9+f2[:,::-1]*.5-1.0+(r2-.5)*1.5)*5))
stone=np.stack([.262+.02*r2,.258+.01*r2,.246-.004*r2],-1)*(.66+.68*r1)[...,None]*(gl**1.15)[...,None];stone=stone*(1-dk[...,None]*.62)+np.array([.075,.076,.073])*dk[...,None]*.62;stone=stone*(1-li[...,None]*.55)+np.array([.215,.235,.075])*li[...,None]*.55
wear=(1-ED)*np.clip(NZ*1.4,0,1);stone*=(1+.30*wear)[...,None];deep=np.clip((low(Z,.40)-Z-.10)/.22,0,1)*(1-np.clip(NZ-.9,0,.1)*0);earth=np.array([.105,.088,.064]);stone=stone*(1-.55*deep[...,None])+earth*(gl*.9)[...,None]*.55*deep[...,None]
col=stone*(.10+.90*np.clip(ao*1.18,0,1)**1.35)[...,None]
nx=NX+gn[v,u,0]*.35*NZ;ny=NY+gn[v,u,1]*.35*NZ;nz=NZ.copy();
# edges are broken round: there the ways two faces look run into each other
e=np.clip(1-ED,0,1);bx,by,bz=low(nx,.012),low(ny,.012),low(nz,.012);nx=nx*(1-e)+bx*e;ny=ny*(1-e)+by*e;nz=nz*(1-e)+bz*e
k=N//OUT;q=lambda a:a.reshape(OUT,k,OUT,k,-1).mean((1,3));col=q(col);nn=np.stack([q(nx)[...,0],q(ny)[...,0],q(nz)[...,0]],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
lum=(col@np.array([.2126,.7152,.0722])).mean();col*=MEAN/lum;print('mean light of it %.3f, made %.3f'%(lum,MEAN),'openness %.2f'%ao.mean());srgb=np.where(col<.0031308,col*12.92,1.055*np.clip(col,1e-9,1)**(1/2.4)-.055)
Image.fromarray((srgb.clip(0,1)*255+.5).astype(np.uint8)).save(H_+'assets/blockfield_d.jpg',quality=88,optimize=True,subsampling=0);Image.fromarray(((nn*.5+.5).clip(0,1)*255+.5).astype(np.uint8)).save(H_+'assets/blockfield_n.jpg',quality=88,optimize=True,subsampling=0);print([os.path.getsize(H_+f'assets/blockfield_{x}.jpg') for x in'dn'])
