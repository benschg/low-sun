# the bends of the course: pieces of six metres, for each the bend at its end, chosen so that the line drawn by the game stays as near to the surveyed middle as a radius of nine metres allows: python3 line.py [last metre]
# a window of 26 pieces goes down the road, its first six are kept, rounded as the game reads them, and the next window starts from exactly where they lead. so nothing adds up over the thirteen kilometres
import sys
from load import *
from kpath import sst,HERE
from scipy.ndimage import gaussian_filter1d as G1
from scipy.optimize import lsq_linear
END=float(sys.argv[1]) if len(sys.argv)>1 else 1e9;LEN=6;STEP=.5;n=int(LEN/STEP);KM=round(1/9.0-5e-6,5);WIN,TAKE=26,6;WK=20.;WH=1.6
L=np.load(HERE+'trace.npz');d=np.r_[0,np.cumsum(np.hypot(*np.diff(L['Q'],axis=0).T))]
def fine_(R,h=STEP):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];S=np.arange(0,d[-1],h);return np.c_[np.interp(S,d,R[:,0]),np.interp(S,d,R[:,1])],S
R,_=fine_(L['Q']);R=np.c_[G1(R[:,0],2.6),G1(R[:,1],2.6)];R,_=fine_(R);t=np.gradient(R,axis=0);l=np.hypot(*t.T);NX,NY=t[:,1]/l,-t[:,0]/l;HR=np.unwrap(np.arctan2(t[:,0],t[:,1]));kR=np.clip(G1(np.gradient(HR,STEP),8),-KM,KM);W_=sst((np.arange(n)+.5)/n)
def run(ks,x,y,h,k0):   # many variants at once: ks (variants, pieces)
    V,m=ks.shape;x=np.full(V,x);y=np.full(V,y);h=np.full(V,h);X=np.empty((V,m*n));Y=X.copy();Hh=X.copy();k0=np.full(V,k0)
    for p in range(m):
        k1=ks[:,p]
        for i in range(n):h=h+(k0+(k1-k0)*W_[i])*STEP;x=x+np.sin(h)*STEP;y=y+np.cos(h)*STEP;X[:,p*n+i]=x;Y[:,p*n+i]=y;Hh[:,p*n+i]=h
        k0=k1
    return X,Y,Hh
def index(X,Y,j):   # which point of the road each point of the path lies beside, going on from j
    o=[]
    for a,b in zip(X,Y):lo=max(0,j-4);hi=min(len(R),j+16);j=lo+int(np.argmin((R[lo:hi,0]-a)**2+(R[lo:hi,1]-b)**2));o.append(j)
    return np.array(o)
guess=lambda j,m:kR[np.clip(j+(np.arange(m)+1)*n,0,len(R)-1)]
# the first two metres are straight: where they end, and in which direction, is the start of everything
j=4;head=round(float(np.mean(HR[0:16])),5);x,y=[round(float(v),3) for v in R[4]];h=head;k0=0.;start=(x,y,head);segs=[];dev=[];XY=[];ks=guess(j,WIN).copy()
def cost(ks):   # how far off, to the side and in direction, and how hard it swings
    X,Y,Hh=run(ks[None],x,y,h,k0);a,b,c=X[0][2::3],Y[0][2::3],Hh[0][2::3];J=index(a,b,j);r=(a-R[J,0])*NX[J]+(b-R[J,1])*NY[J];q=c-HR[J];q=q-2*math.pi*np.round(q[0]/2/math.pi);return J,r,q,np.linspace(1,.5,len(r)),np.diff(np.r_[k0,ks])
total=lambda c:float(sum(c[3]**2*np.where(abs(c[1])<1,c[1]**2,2*abs(c[1])-1))+sum((c[2]*c[3]*WH)**2)+sum((c[4]*WK*10)**2)/100)
last=min(len(R)-WIN*n-20,10**9)
R0=len(R)
# the road is led on straight behind its last point, so that the window may look beyond it
g=np.arange(1,WIN*n+60)[:,None]*STEP;u=t[-6]/l[-6];R=np.r_[R[:-4],R[-5]+g*u];z4=len(R)-(R0-4);NX=np.r_[NX[:-4],np.full(z4,u[1])];NY=np.r_[NY[:-4],np.full(z4,-u[0])];HR=np.r_[HR[:-4],np.full(z4,HR[-6])];kR=np.r_[kR[:-4],np.zeros(z4)]
while j<R0-10 and 2+LEN*len(segs)+LEN<=END:
    c=cost(ks);best=total(c);mu=1e-3
    for it in range(14):
        J,r0,q0,w,b_=c;eps=1e-5;X1,Y1,H1=(v[:,2::3] for v in run(ks+np.eye(WIN)*eps,x,y,h,k0));X0,Y0_,H0=(v[:,2::3] for v in run(ks[None],x,y,h,k0));A=(((X1-X0)*NX[J]+(Y1-Y0_)*NY[J])/eps).T;B=((H1-H0)/eps).T;D=np.eye(WIN)-np.eye(WIN,k=-1);w1=w/np.maximum(1,abs(r0))**.5;ok=False
        for tr in range(5):
            s=lsq_linear(np.r_[A*w1[:,None],B*(w*WH)[:,None],D*WK,np.eye(WIN)*mu**.5*30],np.r_[-r0*w1,-q0*w*WH,-b_*WK,np.zeros(WIN)],(-KM-ks-1e-9,KM-ks+1e-9)).x;k2=np.clip(ks+s,-KM,KM);c2=cost(k2);v=total(c2)
            if v<best:ks,c,ok=k2,c2,best-v>1e-4*best;best=v;mu=max(mu/4,1e-5);break
            mu*=8
        if not ok:break
    kept=[round(float(v),5) for v in ks[:TAKE]];X,Y,Hh=run(np.array(kept)[None],x,y,h,k0);J=index(X[0],Y[0],j);dev+=list((X[0]-R[J,0])*NX[J]+(Y[0]-R[J,1])*NY[J]);XY+=list(zip(X[0],Y[0],J));segs+=kept
    x,y,h,k0=X[0][-1],Y[0][-1],Hh[0][-1],segs[-1];j=int(J[-1]);ks=np.r_[ks[TAKE:],guess(j+(WIN-TAKE)*n,TAKE)]
m=int(min(END,1e6)-2)//LEN;segs=segs[:m];dev=np.array(dev[:m*n]);XY=np.array(XY[:m*n]);k=np.array(segs);s=2+np.arange(1,len(dev)+1)*STEP
print('pieces',len(segs),'length',2+LEN*len(segs),'off the surveyed middle: median %.2f, 90%% %.2f, 99%% %.2f, worst %.2f'%(*np.percentile(abs(dev),[50,90,99]),abs(dev).max()),'tightest radius %.2f'%(1/abs(k).max()),'at the limit',int((abs(k)>KM-1e-6).sum()),'greatest step of a bend %.4f'%abs(np.diff(np.r_[0,k])).max())
print('over 0.6 m at',[(int(s[i]),round(float(dev[i]),2)) for i in range(0,len(dev),12) if abs(dev[i])>.6])
np.savez(HERE+'bends.npz',start=start,segs=segs,XY=XY,dev=dev,R=R[:R0-4])
