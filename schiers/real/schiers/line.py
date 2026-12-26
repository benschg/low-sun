# the course: pieces of six metres. as far as the fork they are those of the road to Küblis, to the last digit; from there on their bends are chosen so that the line drawn by the game stays as near to the surveyed one as a radius of ten metres allows
import json,sys
from load import *
from kpath import course,path,toEN,toXY,sst,OE,ON,T
from scipy.ndimage import gaussian_filter1d as G1
from scipy.optimize import lsq_linear
from scipy.spatial import cKDTree
C=course('/home/claude/schiers/site/run-kueblis-course.js');P=path(C);LEN=6;STEP=.5;n=int(LEN/STEP);KM=1/9.0
N0=int(sys.argv[1]) if len(sys.argv)>1 else 367                                              # so many pieces are shared
L=np.load('trace.npz');Qt,zt,wt=L['Q'],L['z'],L['w']
i0=int((2+LEN*N0)/STEP);e,nn=toEN(P['x'],P['y'])
# the line to follow: the road to Küblis up to the mouth, then the middle of the new one
j0=int(np.argmin(np.hypot(e-Qt[14,0],nn-Qt[14,1])));K_=np.c_[e[i0-120:j0:2],nn[i0-120:j0:2]];R=np.r_[K_,Qt[14:]];zk=P['z'][i0-120:j0:2];Z=np.r_[zk,zt[14:]]
def even(R,Z,h=.5):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];S=np.arange(0,d[-1],h);return np.c_[np.interp(S,d,R[:,0]),np.interp(S,d,R[:,1])],np.interp(S,d,Z)
R,Z=even(R,Z);R=np.c_[G1(R[:,0],3.0),G1(R[:,1],3.0)];R,Z=even(R,Z);t=np.gradient(R,axis=0);NX,NY=t[:,1]/np.hypot(*t.T),-t[:,0]/np.hypot(*t.T)   # to the right
tree=cKDTree(R)
W_=sst((np.arange(n)+.5)/n)
def run(ks,x,y,h,k0):   # many variants at once: ks (variants, pieces)
    m=ks.shape[1];V=ks.shape[0];x=np.full(V,x);y=np.full(V,y);h=np.full(V,h);X=np.empty((V,m*n));Y=X.copy();Hh=X.copy();k0=np.full(V,k0)
    for p in range(m):
        k1=ks[:,p]
        for i in range(n):h=h+(k0+(k1-k0)*W_[i])*STEP;x=x+np.sin(h)*STEP;y=y+np.cos(h)*STEP;X[:,p*n+i]=x;Y[:,p*n+i]=y;Hh[:,p*n+i]=h
        k0=k1
    return X,Y,Hh
i=int(round((2+LEN*N0)/STEP));x,y=float(e[i]),float(nn[i]);h=float(P['h'][i]-T);k0=float(P['k'][i-1]);k0=C['SEGS'][2*(N0-1)]/1e5
x0,y0=x,y;WIN=26;TAKE=6
def index(X,Y,j):   # which point of the line each point of the path lies beside, going on from j
    o=[];
    for a,b in zip(X,Y):
        lo=max(0,j-4);hi=min(len(R),j+16);d=(R[lo:hi,0]-a)**2+(R[lo:hi,1]-b)**2;j=lo+int(np.argmin(d));o.append(j)
    return np.array(o)
HR=np.unwrap(np.arctan2(t[:,0],t[:,1]));kR=np.clip(G1(np.gradient(HR,.5),9),-KM,KM);guess=lambda j,m:kR[np.clip(j+(np.arange(m)+1)*n,0,len(R)-1)]
j=int(tree.query((x,y))[1]);ks=guess(j,WIN).copy();segs=[];dev=[];XY=[];stop=int(sys.argv[2]) if len(sys.argv)>2 else 10**9
WK=float(sys.argv[3]) if len(sys.argv)>3 else 9.;WH=1.6
def cost(ks,J=None):   # how far off, to the side and in direction, and how hard it swings
    X,Y,Hh=run(ks[None],x,y,h,k0);a,b,c=X[0][2::3],Y[0][2::3],Hh[0][2::3];J=index(a,b,j) if J is None else J;r=(a-R[J,0])*NX[J]+(b-R[J,1])*NY[J];q=c-HR[J];q=q-2*math.pi*np.round(q[0]/2/math.pi);b_=np.diff(np.r_[k0,ks]);w=np.linspace(1,.5,len(r));return J,r,q,w,b_
total=lambda c:float(sum(c[3]**2*np.where(abs(c[1])<2,c[1]**2,4*abs(c[1])-4))+sum((c[2]*c[3]*WH)**2)+sum((c[4]*WK*10)**2)/100)
while j<len(R)-WIN*n-20 and len(segs)<stop:
    c=cost(ks);best=total(c);mu=1e-3
    for it in range(14):
        J,r0,q0,w,b_=c;eps=1e-5;X1,Y1,H1=run(ks+np.eye(WIN)*eps,x,y,h,k0);X1,Y1,H1=X1[:,2::3],Y1[:,2::3],H1[:,2::3];X0,Y0_,H0=run(ks[None],x,y,h,k0)
        A=(((X1-X0[:,2::3])*NX[J]+(Y1-Y0_[:,2::3])*NY[J])/eps).T;B=((H1-H0[:,2::3])/eps).T;D=np.eye(WIN)-np.eye(WIN,k=-1);w1=w/np.maximum(1,abs(r0)/2.)**.5;ok=False
        for tr in range(5):
            M=np.r_[A*w1[:,None],B*(w*WH)[:,None],D*WK,np.eye(WIN)*mu**.5*30];v=np.r_[-r0*w1,-q0*w*WH,-b_*WK,np.zeros(WIN)]
            s=lsq_linear(M,v,(-KM-ks-1e-9,KM-ks+1e-9)).x;k2=np.clip(ks+s,-KM,KM);c2=cost(k2);g=total(c2)
            if g<best:ks,c,ok=k2,c2,best-g>1e-4*best;best=g;mu=max(mu/4,1e-5);break
            mu*=8
        if not ok:break
    X,Y,Hh=run(ks[None],x,y,h,k0);J=index(X[0],Y[0],j);q=TAKE*n-1;dev+=list(((X[0]-R[J,0])*NX[J]+(Y[0]-R[J,1])*NY[J])[:q+1]);XY+=list(zip(X[0][:q+1],Y[0][:q+1],J[:q+1]));segs+=[round(float(v),5) for v in ks[:TAKE]]
    # go on from exactly what the rounded numbers give
    X,Y,Hh=run(np.array(segs[-TAKE:])[None],x,y,h,k0);x,y,h,k0=X[0][-1],Y[0][-1],Hh[0][-1],segs[-1];j=int(J[q]);ks=np.r_[ks[TAKE:],guess(j+(WIN-TAKE)*n,TAKE)]
dev=np.array(dev);XY=np.array(XY);print('pieces',N0,'+',len(segs),'off the line: median %.2f, 90%% %.2f, 99%% %.2f, worst %.2f'%(*np.percentile(abs(dev),[50,90,99]),abs(dev).max()),'tightest R %.1f'%(1/max(map(abs,segs))))
big=[(int(2+N0*6+i*.5),round(float(dev[i]),1)) for i in range(0,len(dev),12) if abs(dev[i])>2.2];print('over 2.2 m at',big)
np.savez('bends.npz',segs=segs,XY=XY,dev=dev,N0=N0,R=R,Z=Z)
