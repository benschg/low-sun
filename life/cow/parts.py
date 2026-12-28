# What is not grown out of the one skin: ears, horns, eyes, lashes, tufts of hair, collar, buckle, bell. Each part: points, triangles, uv per corner (metres on its own sheet), name of its sheet
import numpy as np
from shape import *
from scipy.interpolate import CubicSpline
def grid(P,close=False,flip=False):
    """P: m x n x 3; triangles and uv in metres (along rows and columns)"""
    m,n=P.shape[:2]
    i=np.arange(m*n).reshape(m,n);k=n if close else n-1;a=i[:-1];b=i[1:];j=(np.arange(k)+1)%n
    F=np.concatenate([np.stack([a[:,:k],b[:,:k],b[:,j]],-1),np.stack([a[:,:k],b[:,j],a[:,j]],-1)],1).reshape(-1,3)
    Q=np.concatenate([P,P[:,:1]],1) if close else P;du=np.linalg.norm(np.diff(Q,axis=0),axis=2).mean(1);dv=np.linalg.norm(np.diff(Q,axis=1),axis=2).max(0);u=np.r_[0,np.cumsum(du)];v=np.r_[0,np.cumsum(dv)]
    I,J=np.meshgrid(np.arange(m-1),np.arange(k),indexing='ij');uv=lambda di,dj:np.stack([v[J+dj],u[I+di]],-1)
    T=np.concatenate([np.stack([uv(0,0),uv(1,0),uv(1,1)],2),np.stack([uv(0,0),uv(1,1),uv(0,1)],2)],1).reshape(-1,3,2)
    if flip:F=F[:,::-1];T=T[:,::-1]
    return P.reshape(-1,3),F,T
def outward(p):
    P,F,T=p;C=P.mean(0);X=P[F];v=np.einsum('ij,ij->i',X[:,0]-C,np.cross(X[:,1]-C,X[:,2]-C)).sum()
    return p if v>0 else (P,F[:,::-1],T[:,::-1])
def join(L):
    P,F,T=[],[],[];n=0
    for p,f,t in L:P.append(p);F.append(f+n);T.append(t);n+=len(p)
    return np.concatenate(P),np.concatenate(F),np.concatenate(T)
def mirror(p):return p[0]*[-1,1,1],p[1][:,::-1],p[2][:,::-1]*[-1,1]
def frames(C,first):
    T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];U=[np.array(first,float)]
    for t in T:u=U[-1]-t*(t@U[-1]);U.append(u/np.linalg.norm(u))
    U=np.array(U[1:]);return T,U,np.cross(T,U)
def sweep(C,r,n,first,squash=1.):
    C=np.array(C,float);T,U,V=frames(C,first);a=np.arange(n)*2*np.pi/n;r=np.broadcast_to(r,len(C));return grid(C[:,None]+(U[:,None]*np.cos(a)[:,None]+V[:,None]*np.sin(a)[:,None]*squash)*r[:,None,None],close=True)
def along(P,r,n):
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];q=np.linspace(0,t[-1],n);return CubicSpline(t,P)(q),np.interp(q,t,r)
def horn():
    C,r=along([a for a,_ in HORN],[b for _,b in HORN],11);C=np.concatenate([[C[0]-HX*.02],C]);r=np.r_[r[0],r];r[-1]=.0012;return outward(sweep(C,r,9,HU,.92))
def ear(front):
    """one side of the ear: a cupped leaf with a thick root"""
    s=np.r_[-.16,-.03,.07,.18,.31,.45,.60,.75,.88,.97,1.];t=np.linspace(-1,1,9);S,T=np.meshgrid(s,t,indexing='ij');w=np.interp(s,[0,.12,.3,1],[.55,.72,1,1])[:,None];th=.0052*np.sqrt(np.clip(1-np.abs(T)**3,0,1))*np.interp(s,[-.2,.15,.6,1],[3.2,2.2,1,.5])[:,None]
    P=earpoint(np.clip(S,.0,1),T*1.,0*T);root=earpoint(np.full_like(S,.07),T,0*T);c=earpoint(np.clip(S,0,1),0*T,.012+0*T);P=c+(P-c)*w[...,None]
    P=P+ES*(np.where(S<.07,(S-.07),0)*EL)[...,None]
    P[:2]=(earpoint(.07,0,.012)+(P[2]-earpoint(.07,0,.012))*np.array([.62,.85])[:,None,None])+ES*np.array([-.045,-.018])[:,None,None]
    P=P+EN*((th if front else -th)-.001)[...,None]
    return grid(P,flip=front)
def tufts(root,way,length,width,seed,wild=.25):
    """flat pointed tufts of hair, seen from both sides. root: n x 3, way: n x 3"""
    g=np.random.default_rng(seed);n=len(root);way=way/np.linalg.norm(way,axis=1)[:,None]+g.normal(0,wild,(n,3));way/=np.linalg.norm(way,axis=1)[:,None];s=np.cross(way,g.normal(0,1,(n,3)));s/=np.linalg.norm(s,axis=1)[:,None]
    L=np.broadcast_to(length,n)*g.uniform(.6,1.25,n);w=np.broadcast_to(width,n)*g.uniform(.7,1.2,n);A=root-s*w[:,None]/2;B=root+s*w[:,None]/2;C=root+way*L[:,None]
    P=np.stack([A,B,C],1).reshape(-1,3);i=np.arange(n)*3;F=np.concatenate([np.stack([i,i+1,i+2],1),np.stack([i+1,i,i+2],1)]);u=np.arange(n)[:,None]*.0
    T=np.stack([np.stack([u[:,0],0*L],1),np.stack([w,0*L],1),np.stack([w/2,L],1)],1);return P,F,np.concatenate([T,T[:,[1,0,2]]])
def eye(n=9,m=14):
    a=np.linspace(0,1.45,n)[:,None];b=np.arange(m)*2*np.pi/m;r=ER+np.where(a<.55,.0012*(1-(a/.55)**2),0);P=EYE+(EA*np.cos(a)[...,None]+(EB*np.cos(b)[:,None]+EC*np.sin(b)[:,None])*np.sin(a)[...,None])*r[...,None]
    P[0]=EYE+EA*(ER+.0012);p,f,_=grid(P,close=True);f=f[np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1)>1e-9];q=p-EYE;t=np.arccos(np.clip(q@EA/np.linalg.norm(q,axis=1),-1,1));h=np.hypot(q@EB,q@EC)+1e-9;uv=np.stack([q@EB/h*t*ER,q@EC/h*t*ER],1)
    return outward((p,f,uv[f]))
def lashes():
    b=np.linspace(.35,2.75,11);R=EYE+EA*.0178+EB*(np.cos(b)*.0195)[:,None]+EC*(np.sin(b)*.0118)[:,None];return tufts(R,EA*.9+EC*.25+(R-EYE-EA*.0178)*12,.017,.0045,3,.12)
def tassel():
    g=np.random.default_rng(5);n=95;t=g.uniform(0,1,n)**.8;a=g.uniform(0,2*np.pi,n);z=.60-.30*t;r=np.interp(z,[.28,.36,.46,.56,.64],[.014,.026,.029,.018,.012]);y=np.interp(z,[.27,.64],[-.953,-.962]);d=np.stack([np.cos(a),np.sin(a),0*a],1)
    return tufts(np.stack([r*np.cos(a),y+r*np.sin(a),z],1),d*.22+[0,0,-1],np.interp(t,[0,1],[.13,.16]),.016,6,.07)
def earhair():
    g=np.random.default_rng(8);s=np.r_[np.linspace(.10,.985,22),np.linspace(.08,.985,26)];t=np.r_[np.full(22,.975),np.full(26,-.975)];r=earpoint(s,t,0*s);o=earpoint(s,t*1.25,0*s)-r;a=tufts(r-o/np.linalg.norm(o,axis=1)[:,None]*.003,o/np.linalg.norm(o,axis=1)[:,None]*.55+ES*.9+EN*.12,np.interp(np.abs(s-.4),[0,.6],[.0145,.007]),.0055,9,.10)
    s=g.uniform(.0,.10,8);t=g.uniform(-.7,.2,8);r=earpoint(s,t,.004+0*s);b=tufts(r,ES*1.0+EN*.32-ET*t[:,None]*.2,.026,.0075,10,.10);return join([a,b])
# ---- collar and bell
CT=np.array([0,.775,1.47]);CB=np.array([0,.895,1.075]) # where it lies on the neck, where it hangs at the throat
def collar(B,n=36,w=.082,th=.0055):
    O=(CT+CB)/2;Y=(CT-CB)/np.linalg.norm(CT-CB);X=np.array([1.,0,0]);Z=np.cross(X,Y);Z*=np.sign(Z[1]);Q,L=B.packed();a=np.arange(n)*2*np.pi/n;R=[]
    for off in(-w/2,0,w/2):
        d=X*np.sin(a)[:,None]+Y*np.cos(a)[:,None];r=np.full(n,.02);t=np.linspace(.03,.30,271);F=field((O+Z*off+d[:,None]*t[None,:,None]).reshape(-1,3),Q,L).reshape(n,-1);r=t[np.argmax(F>0,axis=1)];R.append(r)
    P=np.array([[ri*np.sin(a),ri*np.cos(a)] for ri in R]) # 3 x 2 x n
    from scipy.spatial import ConvexHull
    r=[]
    for k in range(3): # the strap spans hollows
        q=P[k].T;h=q[ConvexHull(q).vertices];h=np.concatenate([h,h[:1]]);v=[]
        for ang in a:
            e=np.array([np.sin(ang),np.cos(ang)]);best=0
            for u,vv in zip(h[:-1],h[1:]):
                M=np.stack([e,u-vv],1)
                if abs(np.linalg.det(M))>1e-12:
                    s,t=np.linalg.solve(M,u)
                    if s>0 and -1e-9<=t<=1+1e-9:best=max(best,s)
            v.append(best)
        r.append(v)
    r=np.array(r);r=.6*r+.4*r.mean(0);r=(r+np.roll(r,1,1)+np.roll(r,-1,1))/3+.0065
    sag=np.clip((-np.cos(a)-.55)/.45,0,1)**2*.020;r=r+sag
    sec=[(-1,.0),(-1,1),(-.93,1.35),(0,1.5),(.93,1.35),(1,1),(1,.0)];G=[]
    for s,h in sec:
        rr=np.array([np.interp(s,[-1,0,1],r[:,i]) for i in range(n)])+h*th;G.append(O+Z*(s*w/2)+d*rr[:,None])
    return outward(grid(np.array(G),close=True)),(O,X,Y,Z,a,r.mean(0)+th*1.5)
def bar(C,b,h,up):
    C=np.array(C,float);T,U,V=frames(C,up);q=[(1,1),(1,-1),(-1,-1),(-1,1)];return outward(grid(C[:,None]+np.stack([U*b*x+V*h*y for x,y in q],1),close=True))
def ballpt(c,r,n=6,m=8):
    a=np.linspace(0,np.pi,n)[:,None];b=np.arange(m)*2*np.pi/m;P=np.stack([np.cos(b)*np.sin(a),np.sin(b)*np.sin(a),np.cos(a)*np.ones(m)],-1)*np.array(r)+c;return outward(grid(P,close=True))
def buckle(info):
    O,X,Y,Z,a,r=info;L=[]
    def at(ang,z,up):R=np.interp(ang%(2*np.pi),np.r_[a,2*np.pi],np.r_[r,r[0]])+up;return O+Z*z+(X*np.sin(ang)+Y*np.cos(ang))*R
    m=1.88;hz=.049;ha=.17 # on its left cheek... seen from the right-hand side as well as the bell
    P=[(m-ha,-hz),(m-ha,0),(m-ha,hz),(m,hz),(m+ha,hz),(m+ha,0),(m+ha,-hz),(m,-hz)]
    for i in range(8):p,q=P[i],P[(i+1)%8];L.append(bar([at(*p,.0035),at(*q,.0035)],.0042,.0042,X))
    L.append(bar([at(m-ha,0,.0065),at(m,0,.0085),at(m+ha*1.05,0,.0065)],.0032,.0028,X));L.append(bar([at(m+ha*1.5,-.043,.002),at(m+ha*1.5,0,.004),at(m+ha*1.5,.043,.002)],.009,.0028,Y))
    return join(L)
BELL=np.array([0,CB[1]+.006,CB[2]-.034]) # where the bell hangs from: the middle of its ring
def bell():
    """a cast bell: 19 cm across the mouth"""
    top=BELL-[0,0,.040];out=[(.0,.0),(.018,.001),(.040,.006),(.053,.018),(.0585,.036),(.0615,.062),(.0650,.088),(.0715,.114),(.0815,.136),(.0905,.150),(.0945,.160),(.0935,.1655)];ins=[(.0855,.160),(.076,.138),(.066,.112),(.058,.060),(.050,.022),(.0,.014)]
    n=22;a=np.arange(n)*2*np.pi/n
    def rev(Q):Q=np.array(Q);return grid(np.stack([Q[:,:1]*np.cos(a),Q[:,:1]*np.sin(a),-Q[:,1:]*np.ones(n)],-1)+top,close=True)
    def clean(p):P,F,T=p;k=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1)>1e-9;return P,F[k],T[k]
    A=outward(clean(rev(out)));I=outward(clean(rev([out[-1]]+ins)));I=(I[0],I[1][:,::-1],I[2][:,::-1])
    b=np.linspace(-.62*np.pi,1.62*np.pi,10);ring=sweep(np.stack([.026*np.sin(b)*0+0*b,.030*np.sin(b),-.004-.030*np.cos(b)*-1.0*1.0],1)+BELL-[0,0,.012],.0062,6,X_)
    cl=join([ballpt(top-[0,0,.148],(.017,.017,.021)),sweep(np.array([top-[0,0,.012],top-[0,0,.08],top-[0,0,.135]]),.0042,5,X_)])
    return A,I,outward(ring),cl
X_=np.array([1.,0,0])
def tuftnormal(k,p):
    """hair is lit like the skin it grows from"""
    q=p*([-1,1,1] if k.endswith('_m') else [1,1,1]);b=k.replace('_m','')
    n=np.stack([q[:,0],q[:,1]+.956,.012+0*q[:,0]],1) if b=='tassel' else np.tile(EN if b=='earhair' else EA+EC*.6,(len(p),1));n=n/(np.linalg.norm(n,axis=1)[:,None]+1e-9);return n*([-1,1,1] if k.endswith('_m') else [1,1,1])
