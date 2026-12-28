# Nets: rays, nearest places, pieces of gear as grids with their own cloth, charts of a picture and how they are packed.
import numpy as np
from core import nz
def rays(O,D,A,B,C,far=True):
    """distance along each ray to the farthest (or nearest) triangle hit; -1: none. Both sides count"""
    O=np.asarray(O,float);D=nz(D);e1,e2=B-A,C-A;out=np.full(len(O),-1.);tri=np.full(len(O),-1)
    for s in range(0,len(O),256):
        o,d=O[s:s+256,None],D[s:s+256,None];h=np.cross(d,e2[None]);a=(e1*h).sum(-1);ok=np.abs(a)>1e-12;f=np.where(ok,1/np.where(ok,a,1),0);S=o-A;u=f*(S*h).sum(-1);q=np.cross(S,e1[None]);v=f*(d*q).sum(-1);t=f*(e2*q).sum(-1)
        ok&=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>1e-5);t=np.where(ok,t,-1 if far else 1e9);k=t.argmax(1) if far else t.argmin(1);r=t[np.arange(len(k)),k];out[s:s+256]=np.where(r<1e8,r,-1);tri[s:s+256]=np.where((r>0)&(r<1e8),k,-1)
    return out,tri
def nearest(Q,A,B,C):
    """nearest place on the triangles for each point: place, triangle, weights of its corners"""
    Q=np.asarray(Q,float);oP=np.zeros((len(Q),3));oT=np.zeros(len(Q),int);oB=np.zeros((len(Q),3));ab,ac=B-A,C-A;d00=(ab*ab).sum(1);d01=(ab*ac).sum(1);d11=(ac*ac).sum(1);den=np.maximum(d00*d11-d01*d01,1e-18)
    cen=(A+B+C)/3;rad=np.sqrt(np.maximum(((A-cen)**2).sum(1),np.maximum(((B-cen)**2).sum(1),((C-cen)**2).sum(1))))
    for s in range(0,len(Q),128):
        q=Q[s:s+128];dc=np.linalg.norm(q[:,None]-cen[None],axis=2);lim=(dc+rad).min(1,keepdims=True)
        for i in range(len(q)):
            k=np.flatnonzero(dc[i]-rad<=lim[i]);p=q[i]-A[k];d20=(p*ab[k]).sum(1);d21=(p*ac[k]).sum(1);v=(d11[k]*d20-d01[k]*d21)/den[k];w=(d00[k]*d21-d01[k]*d20)/den[k];b=np.stack([1-v-w,v,w],1);bad=(b<0).any(1)
            if bad.any():
                best=np.full(len(k),1e9);bb=b.copy()
                for x,y,z in((0,1,2),(1,2,0),(2,0,1)):
                    V=[A[k],B[k],C[k]];e=V[y]-V[x];t=np.clip(((q[i]-V[x])*e).sum(1)/np.maximum((e*e).sum(1),1e-18),0,1);d=((V[x]+t[:,None]*e-q[i])**2).sum(1);m=d<best;best=np.where(m,d,best);c=np.zeros_like(b);c[:,x]=1-t;c[:,y]=t;bb[m]=c[m]
                b=np.where(bad[:,None],bb,b)
            g=b[:,:1]*A[k]+b[:,1:2]*B[k]+b[:,2:]*C[k];j=((g-q[i])**2).sum(1).argmin();oP[s+i]=g[j];oT[s+i]=k[j];oB[s+i]=b[j]
    return oP,oT,oB
def smooth_normals(P,T,weld=1e-5):
    """normals of points, the same where points lie on one place"""
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);u,i=np.unique(np.round(P/weld).astype(np.int64),axis=0,return_inverse=True);i=i.ravel();a=np.zeros((len(u),3))
    for k in range(3):
        e=nz(P[T[:,(k+1)%3]]-P[T[:,k]]);f=nz(P[T[:,(k+2)%3]]-P[T[:,k]]);w=np.arccos(np.clip((e*f).sum(1),-1,1));np.add.at(a,i[T[:,k]],nz(n)*w[:,None])
    return nz(a)[i]
class Piece:
    """a grid of points X (rows x columns x 3), seen from outside with rows going up and columns to the right; paint(place in mm along columns, along rows, places in space, s 0..1, t 0..1) gives colour (sRGB 0..1) and height in metres"""
    def __init__(s,name,X,paint,W=None,dens=1.,thin=None,same=None):
        # thin: columns (from, to, share) that are hardly ever seen and get only that share of their width in the picture; same: an earlier piece whose picture serves this one too
        s.name=name;s.X=np.asarray(X,float);s.paint=paint;s.W=W;s.dens=dens;s.same=same;w=np.linalg.norm(np.diff(s.X,axis=1),axis=2).mean(0);w=np.maximum(w,w.mean()*.15)
        for a,b,k in thin or ():w[a:b]*=k
        s.full=w.sum();s.u=np.concatenate([[0],np.cumsum(w)])/w.sum()
    def tris(s):
        n,m=s.X.shape[:2];i=np.arange(n*m).reshape(n,m);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel();T=np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)]);P=s.X.reshape(-1,3);k=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)>1e-9
        return T[k]
    def size(s):
        """width and height in metres"""
        return s.full,np.linalg.norm(np.diff(s.X,axis=0),axis=2).sum(0).max()
    def bake(s,w,h):
        n,m=s.X.shape[:2];U=(np.arange(w)+.5)/w;c=np.interp(U,s.u,np.arange(m));r=(1-(np.arange(h)+.5)/h)*(n-1);j=np.clip(c.astype(int),0,m-2);i=np.clip(r.astype(int),0,n-2);u=(c-j)[None,:,None];v=(r-i)[:,None,None];X=s.X;g=lambda a,b:X[np.ix_(i+a,j+b)]
        Q=(g(0,0)*(1-u)+g(0,1)*u)*(1-v)+(g(1,0)*(1-u)+g(1,1)*u)*v;W,H=s.size();S,Tt=np.meshgrid(c/(m-1),1-(np.arange(h)+.5)/h);col,z=s.paint(U[None]*W*1000+0*Tt,Tt*H*1000,Q,S,Tt);z=np.broadcast_to(z,(h,w)).astype(float)
        px,py=W/w,H/h;gx=np.gradient(z,axis=1)/px;gy=-np.gradient(z,axis=0)/py;N=nz(np.stack([-gx,-gy,np.ones_like(z)],-1));return np.clip(np.broadcast_to(col,(h,w,3)),0,1),N
def raster(uv,T,attr,w,h,fill=0):
    """paints values of points into a picture w x h (uv with v = 0 at the top); gives picture and mask"""
    out=np.full((h,w,attr.shape[1]),float(fill));m=np.zeros((h,w),bool);p=uv*[w,h]-.5
    for t in T:
        a,b,c=p[t];x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int),0);x1,y1=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int),[w-1,h-1])
        if x1<x0 or y1<y0:continue
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-12:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;q=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;e=.5/max(np.sqrt(abs(d)),1);k=(v>=-e)&(q>=-e)&(v+q<=1+e)
        if k.any():out[Y[k],X[k]]=attr[t[0]]*(1-v-q)[k][:,None]+attr[t[1]]*v[k][:,None]+attr[t[2]]*q[k][:,None];m[Y[k],X[k]]=True
    return out,m
def grow(m,n):
    for _ in range(n):a=m.copy();a[1:]|=m[:-1];a[:-1]|=m[1:];a[:,1:]|=m[:,:-1];a[:,:-1]|=m[:,1:];m=a
    return m
def charts(uv,T,size=512):
    """number of the chart of each triangle: what hangs together in the picture or lies on one another"""
    u,i=np.unique(np.round(uv*8192).astype(int),axis=0,return_inverse=True);i=i.ravel();p=np.arange(len(u))
    def f(x):
        while p[x]!=x:p[x]=p[p[x]];x=p[x]
        return x
    for t in i[T]:
        a=f(t[0]);p[f(t[1])]=a;p[f(t[2])]=a
    c=np.array([f(x) for x in i[T[:,0]]]);own=np.full((size,size),-1);k=np.unique(c);sz={x:(c==x).sum() for x in k}
    for x in sorted(k,key=lambda x:-sz[x]):
        _,m=raster(uv,T[c==x],np.zeros((len(uv),1)),size,size);o=own[m];o=o[o>=0]
        if len(o)>.3*m.sum():
            y=np.bincount(o).argmax();c[c==x]=y;own[m&(own<0)]=y
        else:own[m&(own<0)]=x
    return np.unique(c,return_inverse=True)[1]
def pack(masks,size):
    """places for masks (h x w bool, a grid of cells) in a square of size cells: list of (row, column) or None"""
    occ=np.zeros((size,size),np.float32);F=np.fft.rfft2;out=[None]*len(masks)
    for k in sorted(range(len(masks)),key=lambda k:-(max(masks[k].shape)*1000+masks[k].sum())):
        m=masks[k];h,w=m.shape
        if h>size or w>size:return None
        g=np.zeros((2*size,2*size),np.float32);g[:h,:w]=m;o=np.zeros_like(g);o[:size,:size]=occ;c=np.fft.irfft2(F(o)*np.conj(F(g)),s=g.shape)[:size-h+1,:size-w+1];ok=c<.5
        if not ok.any():return None
        r,q=np.nonzero(ok);j=(np.maximum(r+h,q+w)*4+r+q).argmin();occ[r[j]:r[j]+h,q[j]:q[j]+w]+=m;out[k]=(r[j],q[j])
    return out
