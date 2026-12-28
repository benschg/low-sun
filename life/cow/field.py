# A body as a distance field: parts (lofts along an axis, tapered capsules, ellipsoids, soft brush strokes) melted into each other, turned into a mesh.
# x to the side (the part list describes the right half, x > 0, and is mirrored), y ahead, z up, metres.
import numpy as np
from numba import njit,prange
from scipy.interpolate import PchipInterpolator,CubicSpline
NT=192  # directions round a loft
class Body:
    def __init__(s):s.prim=[];s.loft=[];s.name=[]
    def _add(s,typ,op,k,par,lo,hi,name=''):
        # typ 0 capsule 1 ellipsoid 2 loft 3 stroke; op 0 melt on, 1 cut out, 2 raise (stroke)
        s.prim.append(np.concatenate([[typ,op,k],np.asarray(lo)-2.5*k-.004,np.asarray(hi)+2.5*k+.004,np.pad(np.asarray(par,float),(0,16-len(par)))]));s.name.append(name)
    def cone(s,a,ra,b,rb,k=.03,op=0,name=''):
        a,b=np.array(a,float),np.array(b,float);m=max(ra,rb);s._add(0,op,k,[*a,*b,ra,rb],np.minimum(a,b)-m,np.maximum(a,b)+m,name)
    def path(s,P,k=.03,op=0,name=''):
        for p,q in zip(P[:-1],P[1:]):s.cone(p[:3],p[3],q[:3],q[3],k,op,name)
    def ball(s,c,r,R=None,k=.03,op=0,name=''):
        """ellipsoid; R: rows are its own axes"""
        R=np.eye(3) if R is None else np.array(R,float);R=R/np.linalg.norm(R,axis=1,keepdims=True);r=np.array(r,float);e=np.sqrt(((R*r[:,None])**2).sum(0));s._add(1,op,k,[*c,*(R/r[:,None]).ravel(),r.min()],np.array(c)-e,np.array(c)+e,name)
    def box(s,c,b,r,R,k=.03,op=0,name=''):
        """rounded box: half sizes b, then r more all round"""
        R=np.array(R,float);b=np.array(b,float);s._add(4,op,k,[*c,*(R/b[:,None]).ravel(),r],np.array(c)-np.linalg.norm(b)-r,np.array(c)+np.linalg.norm(b)+r,name)
    def stroke(s,P,w,amt,name=''):
        """raise (amt > 0) or press in (amt < 0) the surface along a line; w: half width, one number or one each"""
        P=np.array(P,float);w=np.broadcast_to(w,len(P));amt=np.broadcast_to(amt,len(P));g=len(s.prim)
        for i in range(len(P)-1):
            m=2.4*max(w[i],w[i+1]);s._add(3,2,0,[*P[i],*P[i+1],w[i],w[i+1],amt[i],amt[i+1],g],np.minimum(P[i],P[i+1])-m,np.maximum(P[i],P[i+1])+m,name)
    def tube(s,A,R,k=.03,op=0,name='',up=None,close=True,n=480,side=(1,0,0),along=None):
        """loft. A: m x 3 axis stations; R: m x NT radii, direction 0 = 'ahead/up' (up), quarter turn = +x. along: all sections stand square to this one direction"""
        A=np.array(A,float);u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))] if along is None else (A-A[0])@np.array(along,float);t=np.linspace(0,u[-1],n);C=(CubicSpline if len(A)>3 and along is None else PchipInterpolator)(u,A)(t) if len(A)>2 else A[0]+(A[-1]-A[0])*(t/u[-1])[:,None]
        T=np.gradient(C,axis=0) if along is None else np.tile(np.array(along,float),(n,1));T/=np.linalg.norm(T,axis=1,keepdims=True);X=np.array(side,float);U=np.cross(T,X);U/=np.linalg.norm(U,axis=1,keepdims=True)
        if up is not None and (U@np.array(up,float)).sum()<0:U=-U
        S=np.cross(U,T);S*=np.sign((S@X).sum());R=PchipInterpolator(u,np.array(R,float),axis=0)(t);m=R.max()
        s._add(2,op,k,[len(s.loft),1 if close else 0,0 if along is None else 1],C.min(0)-m,C.max(0)+m,name);
        from scipy.ndimage import gaussian_filter
        G=1/np.sqrt(1+np.gradient(R,t,axis=0)**2+(np.gradient(np.concatenate([R[:,-3:],R,R[:,:3]],1),2*np.pi/NT,axis=1)[:,3:-3]/np.maximum(R,1e-4))**2);G=gaussian_filter(G,(6,3),mode=('nearest','wrap'));s.loft.append(np.concatenate([C,T,U,S,t[:,None],R,G],axis=1))
    def snap(s,P,n=12):
        """the points brought to the surface as it is so far, without the strokes"""
        Q,L=s.packed();return onto(np.array(P,float),Q[Q[:,0]!=3],L,n,.02)
    def packed(s):return np.array(s.prim),np.array(s.loft)
def half(P):
    """radii round a section from the points of its right half outline (side, up) about (0,0), from top to bottom"""
    P=np.array(P,float);a=np.arctan2(P[:,0],P[:,1]);r=np.hypot(*P.T);a[0]=0;a[-1]=np.pi;o=np.argsort(a);f=PchipInterpolator(np.r_[-a[o][1:4][::-1],a[o],2*np.pi-a[o][-4:-1][::-1]],np.r_[r[o][1:4][::-1],r[o],r[o][-4:-1][::-1]]);t=np.arange(NT)*2*np.pi/NT;return f(np.where(t>np.pi,2*np.pi-t,t))
def quad(f,b,o,i,n=2.):
    """radii of a section: ahead, behind, outside, inside"""
    t=np.arange(NT)*2*np.pi/NT;c,s=np.cos(t),np.sin(t);return (np.abs(c)/np.where(c>0,f,b))**n.__float__()+(np.abs(s)/np.where(s>0,o,i))**n.__float__() if False else ((np.abs(c)/np.where(c>0,f,b))**n+(np.abs(s)/np.where(s>0,o,i))**n)**(-1./n)
@njit(fastmath=True)
def _one(p,q,L):
    t=q[0]
    if t==0 or t==3:
        ax,ay,az=q[9],q[10],q[11];bx,by,bz=q[12]-ax,q[13]-ay,q[14]-az;l=bx*bx+by*by+bz*bz+1e-12;h=((p[0]-ax)*bx+(p[1]-ay)*by+(p[2]-az)*bz)/l;h=min(1.,max(0.,h))
        dx,dy,dz=p[0]-ax-h*bx,p[1]-ay-h*by,p[2]-az-h*bz;d=np.sqrt(dx*dx+dy*dy+dz*dz)
        if t==0:return d-(q[15]+(q[16]-q[15])*h)
        w=q[15]+(q[16]-q[15])*h;return (q[17]+(q[18]-q[17])*h)*np.exp(-(d/w)**2)
    if t==4:
        x,y,z=p[0]-q[9],p[1]-q[10],p[2]-q[11];s=0.;m=-1.
        for c in range(3):
            e=abs(q[12+c*3]*x+q[13+c*3]*y+q[14+c*3]*z)-1.;h=1./np.sqrt(q[12+c*3]**2+q[13+c*3]**2+q[14+c*3]**2);e*=h;s+=max(e,0.)**2;m=max(m,e)
        return np.sqrt(s)+min(m,0.)-q[21]
    if t==1:
        x,y,z=p[0]-q[9],p[1]-q[10],p[2]-q[11];a=q[12]*x+q[13]*y+q[14]*z;b=q[15]*x+q[16]*y+q[17]*z;c=q[18]*x+q[19]*y+q[20]*z;k0=np.sqrt(a*a+b*b+c*c)
        gx,gy,gz=q[12]*a+q[15]*b+q[18]*c,q[13]*a+q[16]*b+q[19]*c,q[14]*a+q[17]*b+q[20]*c;k1=np.sqrt(gx*gx+gy*gy+gz*gz)
        return k0*(k0-1)/k1 if k1>1e-9 else -q[21]
    T=L[int(q[9])];n=T.shape[0];bi=0;bd=1e9
    if q[11]>0:
        bi=int(min(max(((p[0]-T[0,0])*T[0,3]+(p[1]-T[0,1])*T[0,4]+(p[2]-T[0,2])*T[0,5])/(T[1,12]-T[0,12]),0.),n-1.));bd=-1.
    for i in range(0,n,12):
        d=(p[0]-T[i,0])**2+(p[1]-T[i,1])**2+(p[2]-T[i,2])**2
        if d<bd:bd=d;bi=i
    j=bi
    for i in range(max(0,bi-12),min(n,bi+13)):
        d=(p[0]-T[i,0])**2+(p[1]-T[i,1])**2+(p[2]-T[i,2])**2
        if d<bd:bd=d;j=i
    s=(p[0]-T[j,0])*T[j,3]+(p[1]-T[j,1])*T[j,4]+(p[2]-T[j,2])*T[j,5];du=T[1,12]-T[0,12];f=j+s/du;over=max(-f*du,(f-n+1)*du);f=min(max(f,0.),n-1.)
    i=min(int(f),n-2);g=f-i;up=0.;sd=0.
    for c in range(3):
        e=p[c]-(T[i,c]*(1-g)+T[i+1,c]*g);up+=e*(T[i,6+c]*(1-g)+T[i+1,6+c]*g);sd+=e*(T[i,9+c]*(1-g)+T[i+1,9+c]*g)
    r=np.sqrt(up*up+sd*sd);a=np.arctan2(sd,up)/(2*np.pi)*192
    if a<0:a+=192
    k=int(a);h=a-k;k0=13+k%192;k1=13+(k+1)%192
    r0=T[i,k0]*(1-h)+T[i,k1]*h;r1=T[i+1,k0]*(1-h)+T[i+1,k1]*h;R=r0*(1-g)+r1*g;d=(r-R)*((T[i,k0+192]*(1-h)+T[i,k1+192]*h)*(1-g)+(T[i+1,k0+192]*(1-h)+T[i+1,k1+192]*h)*g)
    return np.sqrt(d*d+over*over) if over>0 and d>0 and q[10]>0 else max(d,over)
@njit(fastmath=True)
def _f(p,Q,L):
    d=1.;grp=-1.;best=0.;add=0.
    for i in range(Q.shape[0]):
        q=Q[i];hit=False;v=1.
        for m in range(2):
            x=p[0] if m==0 else -p[0]
            if x<q[3] or x>q[6] or p[1]<q[4] or p[1]>q[7] or p[2]<q[5] or p[2]>q[8]:continue
            if m==1 and q[0]==2 and L[int(q[9])][0,0]==0 and L[int(q[9])][-1,0]==0:continue
            w=_one((x,p[1],p[2]),q,L)
            if q[0]==3:
                if q[19]!=grp:add+=best;best=0.;grp=q[19]
                if abs(w)>abs(best):best=w
                continue
            if q[1]==1:
                h=max(q[2]-abs(d+w),0.)/max(q[2],1e-9);d=max(d,-w)+h*h*q[2]*.25
            else:
                h=max(q[2]-abs(d-w),0.)/max(q[2],1e-9);d=min(d,w)-h*h*q[2]*.25
    return d-add-best
@njit(parallel=True,fastmath=True)
def field(P,Q,L):
    o=np.empty(len(P))
    for i in prange(len(P)):o[i]=_f((P[i,0],P[i,1],P[i,2]),Q,L)
    return o
def grad(P,Q,L,e=.0015):
    g=np.empty_like(P)
    for c in range(3):
        D=np.zeros(3);D[c]=e;g[:,c]=field(P+D,Q,L)-field(P-D,Q,L)
    return g/(2*e)
def onto(P,Q,L,n=4,most=.006):
    """moves points onto the surface"""
    for _ in range(n):
        g=grad(P,Q,L);l=np.maximum((g*g).sum(1),.05);s=field(P,Q,L)/l;P=P-g*np.clip(s,-most,most)[:,None]
    return P
def mesh(B,h,lo,hi):
    """mesh of the zero surface on a grid of step h, both halves"""
    from skimage import measure
    Q,L=B.packed();lo=np.array(lo,float);ax=[np.arange(lo[c],hi[c]+h,h) for c in range(3)];c=4
    A=[a[::c] for a in ax];G=np.stack(np.meshgrid(*A,indexing='ij'),-1).reshape(-1,3);F=field(G,Q,L).reshape([len(a) for a in A]);near=np.abs(F)<h*c*1.9
    from scipy.ndimage import binary_dilation,zoom
    near=binary_dilation(near);n=[len(a) for a in ax];V=np.kron(F,np.ones((c,c,c),'f4'))[:n[0],:n[1],:n[2]];M=np.kron(near,np.ones((c,c,c),bool))[:n[0],:n[1],:n[2]]
    I=np.argwhere(M);V[M]=field(lo+I*h,Q,L);v,f,_,_=measure.marching_cubes(V,0,spacing=(h,)*3);v=v+lo
    return onto(v.astype(float),Q,L,3,h),f
def finer(P,F,pick,Q,L,n=3):
    """splits the triangles whose three points are in pick into four (their neighbours follow) and brings the new points to the surface"""
    a=pick[F].any(1);E=np.sort(np.concatenate([F[a][:,[0,1]],F[a][:,[1,2]],F[a][:,[2,0]]]),1);K=E[:,0].astype(np.int64)*len(P)+E[:,1];u=np.unique(K);M=(P[u//len(P)]+P[u%len(P)])/2;M=onto(M,Q,L,n,.001)
    def mid(i,j):
        k=np.minimum(i,j).astype(np.int64)*len(P)+np.maximum(i,j);q=np.searchsorted(u,k);q[q==len(u)]=0;return np.where(u[q]==k,q+len(P),-1)
    A,B,C=F.T;ab,bc,ca=mid(A,B),mid(B,C),mid(C,A);n=(ab>=0).astype(int)+(bc>=0)+(ca>=0);o=[F[n==0]]
    m=n==3;o+=[np.stack(t,1)[m] for t in((A,ab,ca),(ab,B,bc),(ca,bc,C),(ab,bc,ca))]
    for x,y,z,xy,yz,zx in((A,B,C,ab,bc,ca),(B,C,A,bc,ca,ab),(C,A,B,ca,ab,bc)):
        m=(n==1)&(xy>=0);o+=[np.stack([x,xy,z],1)[m],np.stack([xy,y,z],1)[m]]
        m=(n==2)&(xy<0);o+=[np.stack([x,y,yz],1)[m],np.stack([x,yz,zx],1)[m],np.stack([zx,yz,z],1)[m]]
    return np.concatenate([P,M]),np.concatenate(o)
