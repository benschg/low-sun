# What the found cow has not got: the tuft of the tail, collar, buckle and bell. Each part: points, triangles, uv per corner (metres on its own sheet)
import numpy as np
from bones import BELL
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
def tassel(c,n=84):
    """c: middle of the tail and its thickness at heights"""
    g=np.random.default_rng(5);t=g.uniform(0,1,n)**.75;a=g.uniform(0,2*np.pi,n);z=.58-.31*t;x0,y0,r0=(np.interp(z,c[:,0],c[:,k]) for k in(1,2,3));d=np.stack([np.cos(a),np.sin(a),0*a],1);r=r0*.9
    return tufts(np.stack([x0+r*np.cos(a),y0+r*np.sin(a),z],1),d*(.20+.10*np.sin(t*np.pi))[:,None]+[0,0,-1],np.interp(t,[0,1],[.13,.17]),.017,6,.07)
def tufts(root,way,length,width,seed,wild=.25):
    """flat pointed tufts of hair, one triangle each (the game lights both sides). root: n x 3, way: n x 3"""
    g=np.random.default_rng(seed);n=len(root);way=way/np.linalg.norm(way,axis=1)[:,None]+g.normal(0,wild,(n,3));way/=np.linalg.norm(way,axis=1)[:,None];s=np.cross(way,g.normal(0,1,(n,3)));s/=np.linalg.norm(s,axis=1)[:,None]
    L=np.broadcast_to(length,n)*g.uniform(.6,1.25,n);w=np.broadcast_to(width,n)*g.uniform(.7,1.2,n);A=root-s*w[:,None]/2;B=root+s*w[:,None]/2;C=root+way*L[:,None]
    P=np.stack([A,B,C],1).reshape(-1,3);i=np.arange(n)*3;F=np.stack([i,i+1,i+2],1);u=np.arange(n)[:,None]*.0
    T=np.stack([np.stack([u[:,0],0*L],1),np.stack([w,0*L],1),np.stack([w/2,L],1)],1);return P,F,T
# ---- collar and bell
CT=np.array([0,.69,1.325]);CB=np.array([0,.80,.785]) # where it lies on the neck, where it hangs at the throat
def collar(M,n=22,w=.082,th=.0055):
    """M: points and triangles of the skin at rest. the strap is laid around three cuts through the neck"""
    O=(CT+CB)/2;Y=(CT-CB)/np.linalg.norm(CT-CB);X=np.array([1.,0,0]);Z=np.cross(X,Y);Z*=np.sign(Z[1]);a=np.arange(n)*2*np.pi/n;R=[];p,f=M
    for off in(-w/2,0,w/2):
        d=(p-O)@Z-off;c=[]
        for i,j in((0,1),(1,2),(2,0)):i,j=f[:,i],f[:,j];m=(d[i]*d[j]<0)&(p[i,1]>.5)&(p[i,1]<1.0);t=(d[i]/(d[i]-d[j]+1e-15))[m];c.append(p[i[m]]+(p[j[m]]-p[i[m]])*t[:,None])
        c=np.concatenate(c)-O;R.append(np.stack([c@X,c@Y],1))
    from scipy.spatial import ConvexHull
    d=X*np.sin(a)[:,None]+Y*np.cos(a)[:,None];H=[q[ConvexHull(q).vertices] for q in R];r=[]
    for h in H: # the strap spans hollows
        an=np.arctan2(h[:,0],h[:,1])%(2*np.pi);o=np.argsort(an);h=h[o];g=np.concatenate([h[-1:],h,h[:1]]);v=[]
        for ang in a:
            e=np.array([np.sin(ang),np.cos(ang)]);best=0
            for u,w_ in zip(g[:-1],g[1:]):
                K=np.stack([e,u-w_],1)
                if abs(np.linalg.det(K))>1e-12:
                    s,t=np.linalg.solve(K,u)
                    if s>0 and -1e-9<=t<=1+1e-9:best=max(best,s)
            v.append(best)
        r.append(v)
    r=np.array(r);m=(r+np.roll(r,1,1)+np.roll(r,-1,1))/3;r=np.maximum(r,m)+.0065;st=2*np.pi/n
    for c,h in enumerate(H): # between two corners it must not cut through the crest or the throat
        an=np.arctan2(h[:,0],h[:,1])%(2*np.pi);pr=np.hypot(*h.T)+.004;i=(an/st).astype(int)%n;u=an-i*st;j=(i+1)%n
        for _ in range(12):
            q=r[c];at=q[i]*q[j]*np.sin(st)/(q[i]*np.sin(u)+q[j]*np.sin(st-u));f=np.maximum(pr/at,1)
            for k in(i,j):g=np.ones(n);np.maximum.at(g,k,f);r[c]=r[c]*g
    print('strap, distance from its middle at the crest and the throat',r[:,0].round(3),r[:,n//2].round(3))
    sag=np.clip((-np.cos(a)-.55)/.45,0,1)**2*.010;r=r+sag
    sec=[(-1,-.3),(-.94,1.3),(.94,1.3),(1,-.3)];G=[]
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
    P=[(m-ha,-hz),(m-ha,hz),(m+ha,hz),(m+ha,-hz)]
    for i in range(4):p,q=P[i],P[(i+1)%4];L.append(bar([at(*p,.004),at(*q,.004)],.0042,.0042,X))
    L.append(bar([at(m-ha,0,.0065),at(m+ha*1.05,0,.0075)],.0032,.0028,X))
    return join(L)
OUT=[(.0,.0),(.018,.001),(.040,.006),(.053,.018),(.0585,.036),(.0615,.062),(.0650,.088),(.0715,.114),(.0815,.136),(.0905,.150),(.0945,.160),(.0935,.1655)] # its outline: radius, how far down
def bell(n=14):
    """a cast bell, 19 cm across the mouth, in few triangles; the finer outline goes into the relief picture"""
    top=BELL-[0,0,.040];out=[OUT[i] for i in(0,2,4,6,8,10,11)];ins=[(.076,.138),(.0,.030)];a=np.arange(n)*2*np.pi/n
    def rev(Q):Q=np.array(Q);return grid(np.stack([Q[:,:1]*np.cos(a),Q[:,:1]*np.sin(a),-Q[:,1:]*np.ones(n)],-1)+top,close=True)
    def clean(p):P,F,T=p;k=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1)>1e-9;return P,F[k],T[k]
    A=outward(clean(rev(out)));I=outward(clean(rev([out[-1]]+ins)));I=(I[0],I[1][:,::-1],I[2][:,::-1]);b=np.linspace(-.55*np.pi,1.55*np.pi,7);ring=sweep(np.stack([0*b,.030*np.sin(b),-.004+.030*np.cos(b)],1)+BELL-[0,0,.012],.0066,4,X_)
    return A,I,outward(ring),join([ballpt(top-[0,0,.148],(.019,.019,.022),4,6),sweep(np.array([top-[0,0,.03],top-[0,0,.135]]),.0045,3,X_)])
X_=np.array([1.,0,0])
