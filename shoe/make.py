# A plain high-top shoe without any brand, as GLB. Metres, Y up, toe towards +Z, sole on Y=0.
#   ../.venv/bin/python make.py [light]     writes shoe.glb (right shoe), pair.glb and view.html; light: the same with _light, coarser and without stitches
# Inside: x heel to toe, y to the outer side, z up. Panels are drawn as outlines seen from the side, in the pixels of the reference picture (P).
import numpy as np, json, sys, struct, base64, pathlib
HERE=pathlib.Path(__file__).parent
S=.300/730
P=lambda *a:np.array([((x-40)*S,(525-y)*S) for x,y in a])
MAT={ # colour (sRGB), roughness
 'white leather':('#efeeea',.5),'black leather':('#17171a',.42),'yellow suede':('#f2b90f',.88),
 'black lining':('#1c1c1f',.95),'laces':('#121214',.9),'midsole':('#f1eee2',.6),'outsole':('#f2b90f',.7),
 'stitch white':('#d9d6cc',.8),'stitch yellow':('#c48f0c',.8),'stitch black':('#3a3a40',.8),'holes':('#0b0b0c',1.)}
LIGHT='light' in sys.argv
CELL=.0048 if LIGHT else .003

def curve(p,n=8,closed=True):          # Catmull-Rom through the points
    p=np.asarray(p,float);m=len(p);o=[];t=np.linspace(0,1,n,endpoint=False)[:,None]
    for i in range(m if closed else m-1):
        g=(lambda j:p[j%m]) if closed else (lambda j:p[min(max(j,0),m-1)])
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    if not closed:o.append(p[-1:])
    return np.vstack(o)
def sdpoly(p,x,z):                     # signed distance to a closed outline, negative inside
    if x.shape==z.shape and x.size<3000:  # few points: all edges at once
        a=p;b=np.roll(p,-1,0);k=((b-a)**2).sum(1)>1e-16;a,b=a[k],b[k];e=b-a;wx=x.ravel()[:,None]-a[:,0];wz=z.ravel()[:,None]-a[:,1]
        h=np.clip((wx*e[:,0]+wz*e[:,1])/(e**2).sum(1),0,1);d=((wx-e[:,0]*h)**2+(wz-e[:,1]*h)**2).min(1)
        ey=np.where(e[:,1]==0,1,e[:,1]);
        c=(a[:,1]>z.ravel()[:,None])!=(b[:,1]>z.ravel()[:,None]);q=(c&(wx<e[:,0]*wz/ey)).sum(1)%2
        return (np.where(q,-1,1)*np.sqrt(d)).reshape(x.shape)
    sh=np.broadcast_shapes(x.shape,z.shape);d=np.full(sh,1e9);ins=np.zeros(sh,bool)
    for a,b in zip(p,np.roll(p,-1,0)):
        e=b-a;L=e@e
        if L<1e-16:continue
        wx,wz=x-a[0],z-a[1];h=np.clip((wx*e[0]+wz*e[1])/L,0,1)
        d=np.minimum(d,(wx-e[0]*h)**2+(wz-e[1]*h)**2)
        c=(a[1]>z)!=(b[1]>z)
        if a[1]!=b[1]:ins^=c&(x<e[0]*(z-a[1])/e[1]+a[0])
    return np.where(ins,-1,1)*np.sqrt(d)
def smax(a,b,k):h=np.maximum(k-abs(a-b),0)/k;return np.maximum(a,b)+h*h*k/4
def sstep(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

# ---- shape of the upper
FRONT=[(318,40),(322,110),(334,160),(356,205),(392,250),(440,288),(500,326),(556,356),(610,370),(670,374),(722,390),(750,418),(758,452)]
BACK=[(60,520),(44,450),(42,410),(47,340),(60,275),(76,210),(87,150),(90,40)]
SIDE=np.vstack([curve(P(*FRONT),6,False),curve(P(*BACK),6,False)])
COLLAR=curve(P((60,143),(92,143),(150,134),(220,121),(280,114),(340,112)),6,False)
# the sole seen from above: x, y in mm, y>0 is the outer side
OUT=curve(np.array([(0,0),(6,20),(24,32),(55,36),(100,37),(150,43),(200,50),(240,48),(272,36),(292,17),(299,-6),(294,-25),(275,-39),(245,-46),(205,-47),(160,-40),(110,-33),(60,-33),(24,-30),(6,-19)])/1e3,14)
def outer(x,y,z):
    side=sdpoly(SIDE,x,z)-.002
    a=sdpoly(OUT,x,y)-.0002+.10*np.maximum(z-.03,0)
    q=x-np.clip(x,.0575,.20);b=np.hypot(q,y)-.0375
    plan=a+(b-a)*sstep(.045,.125,z)
    return smax(side,plan,.026)
def cavity(x,y,z):return smax(smax(outer(x,y,z)+.0075,.040-z,.01),x-.150,.02)
def body(x,y,z):
    top=z-np.interp(x,COLLAR[:,0],COLLAR[:,1])
    return smax(smax(outer(x,y,z),top,.010),-cavity(x,y,z),.005)
def grad(f,p,e=4e-4):
    g=np.stack([f(*(p+np.eye(3)[i]*e).T)-f(*(p-np.eye(3)[i]*e).T) for i in range(3)],1)
    return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
def onto(f,p,n=8):
    p=np.array(p,float)
    for _ in range(n):p=p-grad(f,p)*f(*p.T)[:,None]*.9
    return p
def nets(f,lo,hi,h):                   # surface nets
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)];G=np.meshgrid(*ax,indexing='ij',sparse=True);v=f(*G)
    s=v<0;n=np.array(v.shape)-1;C=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    at=lambda A,c:A[c[0]:c[0]+n[0],c[1]:c[1]+n[1],c[2]:c[2]+n[2]]
    acc=np.zeros((*n,3));cnt=np.zeros(n)
    for a in C:
        for d in range(3):
            if a[d]:continue
            b=list(a);b[d]=1;va,vb=at(v,a),at(v,b);m=(va<0)!=(vb<0)
            t=np.where(m,va/np.where(m,va-vb,1),0)
            for q in range(3):acc[...,q]+=m*(a[q]+(t if q==d else 0))
            cnt+=m
    act=cnt>0;idx=np.full(n,-1);idx[act]=np.arange(act.sum())
    V=(np.argwhere(act)+acc[act]/cnt[act][:,None])*h+np.array(lo);T=[]
    for d in range(3):
        e,g=(d+1)%3,(d+2)%3;sl=[slice(None)]*3;sl[d]=slice(1,None);a=s[tuple(sl)];sl[d]=slice(0,-1);b=s[tuple(sl)]
        w=np.argwhere(a!=b);w=w[(w[:,e]>0)&(w[:,g]>0)&(w[:,e]<n[e])&(w[:,g]<n[g])]
        ee,gg=np.eye(3,dtype=int)[e],np.eye(3,dtype=int)[g];ix=lambda q:idx[tuple(q.T)]
        A,B,D,E=ix(w-ee-gg),ix(w-gg),ix(w),ix(w-ee);fl=~b[tuple(w.T)]
        T+=[np.where(fl[:,None],np.stack(t[::-1],1),np.stack(t,1)) for t in((A,B,D),(A,D,E))]
    return V,np.vstack(T)

# ---- collecting triangles by material
PART={}
def add(mat,V,T,N):PART.setdefault(mat,[]).append((np.asarray(V,float),np.asarray(T,int),np.asarray(N,float)))
def smooth(V,T):
    N=np.zeros_like(V);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for i in range(3):np.add.at(N,T[:,i],f)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-15)
def clip(V,N,T,f):                     # what lies at f<0, cut exactly along f=0
    f=np.where(abs(f)<1e-7,1e-7,f);nv,nn,key=list(V),list(N),{};out=[];rim=[]
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in key:
            t=f[a]/(f[a]-f[b]);key[k]=len(nv);nv.append(V[a]+(V[b]-V[a])*t);m=N[a]+(N[b]-N[a])*t;nn.append(m/np.linalg.norm(m))
        return key[k]
    i=f[T]<0;c=i.sum(1);out=[tuple(t) for t in T[c==3]]
    for t in T[(c==1)|(c==2)]:
        for r in range(3):
            a,b,d=np.roll(t,-r)
            if (f[a]<0)!=(f[b]<0) and (f[a]<0)!=(f[d]<0):break
        p,q=cut(a,b),cut(a,d)
        if f[a]<0:out.append((a,p,q));rim.append((p,q))
        else:out+=[(p,b,d),(p,d,q)];rim.append((q,p))
    nv,nn,out=np.array(nv),np.array(nn),np.array(out,int).reshape(-1,3)
    return nv,nn,out,rim
def tidy(V,N,T):
    u,i=np.unique(T,return_inverse=True);return V[u],i.reshape(-1,3),N[u]
def tube(path,nrm,w,h,mat,k=6 if LIGHT else 8):        # flat band along a path
    p=np.array(path);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)
    n=nrm-(nrm*t).sum(1,keepdims=True)*t;n/=np.linalg.norm(n,axis=1,keepdims=True);b=np.cross(t,n)
    a=np.arange(k)*2*np.pi/k;V=(p[:,None]+b[:,None]*np.cos(a)[None,:,None]*w/2+n[:,None]*np.sin(a)[None,:,None]*h/2).reshape(-1,3)
    T=[]
    for i in range(len(p)-1):
        for j in range(k):
            A,B=i*k+j,i*k+(j+1)%k;T+=[(A,A+k,B),(B,A+k,B+k)]
    for j in range(1,k-1):e=(len(p)-1)*k;T+=[(0,j,j+1),(e,e+j+1,e+j)]
    T=np.array(T);N=(V-np.repeat(p,k,0));N/=np.linalg.norm(N,axis=1,keepdims=True)
    if (np.cross(V[T[0,1]]-V[T[0,0]],V[T[0,2]]-V[T[0,0]])*N[T[0]].sum(0)).sum()<0:T=T[:,::-1]
    add(mat,V,T,N)
def dashes(p,n,mat,pitch=.0042,ln=.0028,w=.0008,h=.0005):
    if LIGHT:return
    p=np.asarray(p);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
    for s in np.arange(pitch/2,L[-1]-ln/2,pitch):
        at=lambda q,a:np.array([np.interp(q,L,a[:,i]) for i in range(3)])
        c,m=at(s,p),at(s,n);t=at(s+ln/2,p)-at(s-ln/2,p);q=np.linalg.norm(t)
        if q<ln*.4:continue
        t/=q;b=np.cross(m,t);b/=np.linalg.norm(b);m=np.cross(t,b)
        lo=[c+t*i*ln/2+b*j*w/2-m*.0003 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];hi=[c+t*i*ln*.4+b*j*w*.3+m*h for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]
        V=np.array(lo+hi);N=V-c;N/=np.linalg.norm(N,axis=1,keepdims=True)
        T=[(4,5,6),(4,6,7)]+[t_ for i in range(4) for t_ in((i,(i+1)%4,(i+1)%4+4),(i,(i+1)%4+4,i+4))]
        add(mat,V,T,N)
def disc(c,n,r,mat,k=10,lift=.0003):
    a=np.cross(n,[0,1,0.3]);a/=np.linalg.norm(a);b=np.cross(n,a);t=np.arange(k)*2*np.pi/k
    V=np.vstack([c,c+r*(np.cos(t)[:,None]*a+np.sin(t)[:,None]*b)])+n*lift
    add(mat,V,[(0,i+1,(i+1)%k+1) for i in range(k)],np.repeat(n[None],k+1,0))
def chains(rim):
    nx=dict(rim);st=[a for a in nx if a not in set(nx.values())];seen=set();o=[]
    for a in st+list(nx):
        if a in seen:continue
        c=[a];seen.add(a)
        while c[-1] in nx:
            b=nx[c[-1]];c.append(b)
            if b in seen:break
            seen.add(b)
        o.append(c)
    return o

# ---- upper and its panels
V,T=nets(body,(-.008,-.058,.018),(.306,.060,.186),CELL);V=onto(body,V,2);N=grad(body,V)
V,N,T,_=clip(V,N,T,.026-V[:,2]);V,T,N=tidy(V,N,T)
if (np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])*N[T[:,0]]).sum()<0:T=T[:,::-1]
def poly(pts,n=6):return curve(P(*pts),n)
def straight(pts):return P(*pts)
THROAT=.0125
TOP=straight([(20,240),(68,232),(80,217),(200,170),(312,133),(345,120),(345,20),(20,20)])
THR=straight([(300,20),(300,150),(330,215),(372,262),(425,305),(490,348),(552,378),(575,350),(560,300),(450,20)])
ANK=curve(P((20,262),(70,264),(130,274),(188,292),(214,262),(246,238),(290,221),(335,213),(385,208),(385,122),(318,131),(200,170),(80,217),(20,236)),5)
GAP=poly([(186,294),(212,262),(246,236),(300,212),(330,220),(330,285),(292,268),(240,276)])
HEEL=poly([(10,276),(58,284),(112,304),(152,336),(182,376),(226,404),(290,418),(360,424),(450,426),(470,500),(300,510),(120,510),(10,500)])
STAY=poly([(300,120),(296,170),(290,222),(296,268),(330,292),(392,304),(436,322),(446,352),(440,390),(414,475),(480,490),(530,440),(556,405),(566,372),(590,340),(560,290),(440,200),(380,100)])
MUD=poly([(450,500),(450,427),(505,426),(556,420),(610,408),(670,400),(716,393),(742,386),(800,380),(800,500),(650,520)])
def fld(pg,V,throat=False):
    f=np.maximum(sdpoly(pg,V[:,0],V[:,2]),.003-cavity(*V.T))
    return np.maximum(f,THROAT-abs(V[:,1])) if throat else f
# name of the material, stitches, thickness, field
PAN=[('yellow suede','stitch yellow',.0016,lambda v:fld(HEEL,v)),
     ('black leather','stitch black',.0022,lambda v:fld(GAP,v)),
     ('yellow suede','stitch yellow',.0020,lambda v:fld(MUD,v)),
     ('black leather','stitch black',.0025,lambda v:fld(STAY,v,True)),
     ('yellow suede','stitch yellow',.0029,lambda v:fld(ANK,v,True))]
lin=np.minimum(sdpoly(TOP,V[:,0],V[:,2]),cavity(*V.T)-.003)
lin=np.minimum(lin,np.maximum(sdpoly(THR,V[:,0],V[:,2]),abs(V[:,1])-THROAT-.003))
for m,f in(('black lining',lin),('white leather',-lin)):a,b,c,_=clip(V,N,T,f);add(m,*tidy(a,b,c))
for i,(m,st,th,fn) in enumerate(PAN):
    f=fn(V);a,b,c,rim=clip(V,N,T,f);A=a+b*th;add(m,*tidy(A,b,c))
    q=[];qn=[]
    for x,y in rim:                    # the cut edge of the panel
        k=np.array([A[x],A[y],a[y]-b[y]*.0004,a[x]-b[x]*.0004]);w=np.cross(k[1]-k[0],k[3]-k[0]);l=np.linalg.norm(w)
        if l>1e-13:q.append(k);qn.append(w/l)
    q=np.array(q);qn=np.array(qn);r=np.arange(len(q))[:,None]*4
    t=np.vstack([r+[0,1,2],r+[0,2,3]]);cen=q.mean(1);out_=fn(cen+qn*.001)>fn(cen-qn*.001)
    if out_.mean()<.5:qn=-qn
    if (np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])*qn).sum()<0:t=t[:,::-1]
    add(m,q.reshape(-1,3),t,np.repeat(qn,4,0))
    for ins in (.0026,.0048) if i in(0,3,4) else (.0026,):
        a,b,c,rim=clip(V,N,T,f+ins)
        for ch in chains(rim):
            p,n=a[ch],b[ch];ok=(p[:,2]>.036)&(cavity(*p.T)>.0045)
            for g in PAN[i+1:]:ok&=g[3](p)>.0006
            for r in np.split(np.arange(len(p)),np.flatnonzero(np.diff(ok.astype(int)))+1):
                if ok[r[0]] and len(r)>4:dashes((p+n*th)[r],n[r],st)

# ---- tongue: a padded strip behind the laces that stands out at the top
TON=curve(P((440,308),(392,268),(352,222),(328,175),(312,130),(296,92)),8,False)
def tongue(x,y,z):
    x=x+7.*y*y;d=np.full(np.broadcast_shapes(x.shape,z.shape),1e9)
    for a,b in zip(TON[:-1],TON[1:]):
        e=b-a;h=np.clip(((x-a[0])*e[0]+(z-a[1])*e[1])/(e@e),0,1);d=np.minimum(d,np.hypot(x-a[0]-e[0]*h,z-a[1]-e[1]*h))
    return smax(d-.0052,abs(y)-(.013+.013*sstep(.135,.165,z)),.006)
v,t=nets(tongue,(.07,-.034,.08),(.18,.034,.192),CELL);v=onto(tongue,v,2);n=grad(tongue,v)
if (np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])*n[t[:,0]]).sum()<0:t=t[:,::-1]
add('black lining',v,t,n)

# ---- laces, eyelets, holes in the toe
line=curve(P((332,152),(356,203),(392,248),(440,286),(500,324),(549,351)),12,False)
L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))];ROW=8
at=lambda u:np.array([np.interp(u*L[-1],L,line[:,i]) for i in(0,1)])
both=lambda x,y,z:np.minimum(outer(x,y,z),tongue(x,y,z))
def lace(u0,u1,sg,lift):
    k=np.linspace(-1,1,9 if LIGHT else 17);p=[]
    for c in k:x,z=at(u0+(u1-u0)*(c+1)/2);p.append((x,sg*c*.0195,z))
    p=onto(both,p);n=grad(outer,p);h=.0022+.0022*np.clip((1-abs(k))*5,0,1)+lift*np.exp(-(k*3)**2);h[[0,-1]]=.0008
    tube(p+n*h[:,None],n,.0062,.0024,'laces')
for i in range(ROW-1):
    lace(i/(ROW-1),(i+1)/(ROW-1),1,.0);lace(i/(ROW-1),(i+1)/(ROW-1),-1,.0022)
lace(1,1,1,0)
for i in range(ROW):
    for s in(1,-1):
        x,z=at(i/(ROW-1));p=onto(outer,[(x,s*.0205,z)]);disc(p[0],grad(outer,p)[0],.0026,'holes',12,.0032)
for i in range(6):
    for j in range(-3,4):
        x=.2255+i*.0068+(.0034 if j%2 else 0)
        if abs(j)==3 and i in(0,5):continue
        p=np.array([[x,j*.0062-.003,.075]])
        for _ in range(25):p[0,2]-=body(*p.T)[0]*.8
        disc(p[0],grad(body,p)[0],.0009,'holes',8)

# ---- sole: a profile led round the outline
d=np.linalg.norm(np.diff(np.vstack([OUT,OUT[:1]]),axis=0),axis=1);l=np.r_[0,np.cumsum(d)];M=132 if LIGHT else 320
u=np.arange(M)/M*l[-1];o=np.stack([np.interp(u,l,np.r_[OUT[:,i],OUT[0,i]]) for i in(0,1)],1)
e=np.roll(o,-1,0)-np.roll(o,1,0);on=np.stack([e[:,1],-e[:,0]],1);on/=np.linalg.norm(on,axis=1,keepdims=True)
if (on*(o-o.mean(0))).sum()<0:on=-on
rise=.0065*np.clip((o[:,0]-.20)/.10,0,1)**2
def sweep(prof,mat,notch=None):
    R=[]
    for q,(a,z) in enumerate(prof):
        k=a-(notch(q) if notch else 0);xy=o+on*np.broadcast_to(k,(M,))[:,None];R.append(np.c_[xy,z+rise])
    T=[]
    for q in range(len(R)-1):
        for i in range(M):A,B=q*M+i,q*M+(i+1)%M;T+=[(A,A+M,B),(B,A+M,B+M)]
    v=np.vstack(R);T=np.array(T);n=smooth(v,T)
    if (n[:,:2]*np.tile(on,(len(R),1))).sum()<0:T=T[:,::-1];n=-n
    add(mat,v,T,n)
sweep([(-.012,.0315),(-.003,.0322),(.0000,.0318),(.0016,.0302),(.0022,.0275),(.0026,.018),(.0028,.0095),(.0022,.0082)],'midsole')
cut=np.where(np.arange(M)%6==0,0 if LIGHT else .0014,0.)
sweep([(.0018,.0086),(.0034,.0082),(.0040,.0068),(.0040,.0015),(.0030,.0002),(-.004,.0002)],'outsole',lambda q:cut*(q in(2,3,4)))
for z0,a in((.0275,.0022),):
    p=np.c_[o+on*a,z0+rise];p=np.vstack([p,p[:1]]);n=np.c_[on,np.full(M,.15)];n=np.vstack([n,n[:1]]);dashes(p,n,'stitch white',.0042,.0028,.0008,.0004)
v=[];t=[]                             # underside: a flat edge, plain ribs across inside it
for i in range(M//2+1):
    a,b=(o[j]-on[j]*.004 for j in(i,-i%M));z=.0002+rise[i];g=0 if LIGHT or (i//2)%2 or not 6<i<M//2-6 else .0016
    v+=[(*a,.0002+rise[i]),(*(a+(b-a)*.12),z+g),(*(b+(a-b)*.12),z+g),(*b,.0002+rise[-i%M])]
    if i:
        for q in range(3):k=4*i-4+q;t+=[(k,k+1,k+5),(k,k+5,k+4)]
v,t=np.array(v),np.array(t);w=v[t].reshape(-1,3);n=np.cross(w[1::3]-w[::3],w[2::3]-w[::3]);bad=n[:,2]>0
w=w.reshape(-1,3,3);w[bad]=w[bad][:,::-1];n[bad]*=-1;ln=np.linalg.norm(n,axis=1);g=ln>1e-12
w,n=w[g],n[g]/ln[g][:,None];add('outsole',w.reshape(-1,3),np.arange(len(w)*3).reshape(-1,3),np.repeat(n,3,0))

# ---- writing
def srgb(h):c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]);return [round(float(x),4) for x in np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)]
def glb(name,shoes):                   # shoes: (node name, mirror, offset to the side)
    buf=bytearray();views=[];acc=[];mesh=[];nodes=[]
    def put(a,ty,target):
        while len(buf)%4:buf.append(0)
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,target=target));buf.extend(a.tobytes())
        A=dict(bufferView=len(views)-1,componentType=5125 if a.dtype==np.uint32 else 5126,count=a.size if ty=='SCALAR' else len(a),type=ty)
        if target==34962 and ty=='VEC3':A.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        acc.append(A);return len(acc)-1
    for nm,mir,off in shoes:
        pr=[]
        for i,m in enumerate(MAT):
            if m not in PART:continue
            vs,ts,ns=[],[],[];b=0
            for v,t,n in PART[m]:vs.append(v);ns.append(n);ts.append(t+b);b+=len(v)
            v,t,n=np.vstack(vs),np.vstack(ts),np.vstack(ns)
            # inside to glTF: right is -X, up is Y, forward is Z
            f=lambda a:np.stack([-a[:,1]*(-1 if mir else 1),a[:,2],a[:,0]],1).astype('<f4')
            v,n=f(v-[.15,0,0]),f(n);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
            if not mir:t=t[:,::-1]      # the change of axes mirrors, the left shoe mirrors once more
            pr.append(dict(attributes=dict(POSITION=put(v,'VEC3',34962),NORMAL=put(n,'VEC3',34962)),indices=put(np.ascontiguousarray(t).astype('<u4').ravel(),'SCALAR',34963),material=i))
        mesh.append(dict(name=nm,primitives=pr));nodes.append(dict(name=nm,mesh=len(mesh)-1,translation=[off,0,0]))
    while len(buf)%4:buf.append(0)
    j=dict(asset=dict(version='2.0',generator='low-sun shoe/make.py'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=mesh,
      materials=[dict(name=m,pbrMetallicRoughness=dict(baseColorFactor=srgb(c)+[1],metallicFactor=0,roughnessFactor=r)) for m,(c,r) in MAT.items()],
      accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
    s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
    d=struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(buf),len(s),0x4E4F534A)+s+struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
    (HERE/name).write_bytes(d);print(name,len(d)//1024,'KB',sum(acc[p['indices']]['count']//3 for m in mesh for p in m['primitives']),'triangles');return d
print({m:sum(len(t) for _,t,_ in PART[m]) for m in MAT if m in PART})
end='_light' if LIGHT else ''
d=glb(f'shoe{end}.glb',[('shoe right',False,0)])
glb(f'pair{end}.glb',[('shoe right',False,-.07),('shoe left',True,.07)])
(HERE/f'view{end}.html').write_text((HERE/'view.tpl.html').read_text().replace('@@GLB@@',base64.b64encode(d).decode()))
