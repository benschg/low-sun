# Writes a piece of clothing, or the skin, in the form of rider/FORM.md ("Clothes as pieces"). The light on it is still missing then: outfit.py and folds.mjs work it out, outfit.py puts it in.
# blender ... -P piece.py -- skin <out folder>                 in the WORK of T-shirt and jeans: bare.npz -> skin.json, skin.bin, skin_<build>.bin
# blender ... -P piece.py -- top <name> <out folder>           fit_*, folds_* (settle.py), lay.json (paint.py) -> tops/<name>.json, .bin, _<build>.bin
# blender ... -P piece.py -- legs <name> <out folder>          fit_*, legs_* (legs.py), lay.json -> legs/<name>. ..., with socks. if lay.json knows no sock: long trousers on the net of the jeans, with their folds and light as they stand in rider.bin (WORK: links to the files of STD).      STD: the WORK of T-shirt and jeans, always
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
A=f.args();kind=A[0];out=A[-1]+'/';STD=os.environ['STD'];BU=('strong','slim','heavy');SH=('tuck','stand','toe','heel','loose');sst=f.sst;n=f.BONES;G=f.JOINT;std=lambda x:dict(np.load(f'{STD}/{x}.npz'))
FG=std('figure');SP=json.load(open(STD+'/parts.json'))
def write(name,lists,meta,builds):                                  # builds: the lists of each build's own file
    ty={'float32':'f32','uint8':'u8','uint16':'u16','int16':'i16'}
    def pack(l):
        H={};B=b''
        for k,a in l.items():a=np.ascontiguousarray(a);H[k]=dict(off=len(B),len=a.nbytes,type=ty[a.dtype.name]);B+=a.tobytes();B+=b'\0'*(-len(B)%4)
        return H,B
    os.makedirs(os.path.dirname(out+name),exist_ok=True);H,B=pack(lists);open(out+name+'.bin','wb').write(B);H['meta']=meta;H['builds']={}
    for b,(l,more) in builds.items():h,B=pack(l);open(f'{out}{name}_{b}.bin','wb').write(B);H['builds'][b]={**h,**more}
    json.dump(H,open(out+name+'.json','w'),separators=(',',':'));print(name,[os.path.getsize(out+name+x)//1024 for x in('.json','.bin',*(f'_{b}.bin' for b in builds))],'KB')
def ways(P):                                                        # the other builds, as the way from the strong one
    o={}
    for b in('slim','heavy'):d=P[b].astype(np.float32)-P['strong'].astype(np.float32);st=float(np.abs(d).max())/32000;o[b]=(np.round(d/st).astype(np.int16),dict(step=st))
    return o
def twins(P,pid):q,first,ix=np.unique(np.c_[P.round(5),pid],axis=0,return_index=True,return_inverse=True);return first[ix.ravel()].astype(np.uint16)
u16=lambda uv:np.clip(np.round(uv*65535),0,65535).astype(np.uint16)
def skin():                                                         # the points of the skin, in the glove as always, not yet drawn in under anything. the same for every step here
    K=std('bare');o=np.argsort(K['part'],kind='stable');o=np.concatenate([o[K['part'][o]==p] for p in(1,0,2,3)]);to=np.empty(len(o),int);to[o]=np.arange(len(o));K['T']=to[K['T']]
    for k in('uv','part','W','id',*('P_'+b for b in BU)):K[k]=K[k][o]
    K['T']=K['T'][np.lexsort((K['T'].min(1),))];g=FG['pid']==3;GT=FG['T'][g[FG['T']].all(1)];u=np.unique(GT);at=np.zeros(len(g),int);at[u]=np.arange(len(u));GT=at[GT];gw=np.zeros((len(u),len(n)));[np.add.at(gw,(np.arange(len(u)),FG['bi'][u][:,j]),FG['bw'][u][:,j]/255.) for j in range(4)];P={};N={};W=K['W'].copy()
    for b in BU:
        Q=K['P_'+b].astype(float).copy();B=std('body_'+b);N[b]=f.normals(B['P'],B['T'])[K['id']];sf=f.Surface(FG['P_'+b][u].astype(float),GT);fo=np.full(len(Q),-1.)
        for s,x in(('_l',1),('_r',-1)):m=(Q[:,0]*x>0)&(K['part']==0);e,h=G['lowerarm'+s],G['hand'+s];fo[m]=((Q[m]-e)@(h-e))/((h-e)@(h-e))
        i=np.where(fo>.74)[0]
        for _ in range(4):d,_n,_q=sf.front(Q[i]);Q[i]-=N[b][i]*(np.clip(d+.0045,0,.03)*sst(.76,.82,fo[i]))[:,None]
        if b=='strong':_,F_,B_,_,_=sf.near(Q[i]);w=sst(.75,.80,fo[i])[:,None];W[i]=W[i]*(1-w)+sf.take(gw,F_,B_)*w
        P[b]=Q
    return K,P,N,W
def neck(P):return np.min([.007*sst(1.485,1.455,P[b][:,2]+.55*(P[b][:,1]+.02)*-1) for b in BU],0)          # under the collar of T-shirt and long sleeve
def cover(K,P,what,hem=None):                                       # how far each point of the skin is drawn in: steps of .05 mm, 255: under cloth for good
    pa=K['part'];c=np.zeros(len(pa));S0=P['strong']
    if what in('shirt','long','open','openlong'):
        if not what.startswith('open'):m=pa==1;c[m]=neck(P)[m]/5e-5;c[pa==2]=255
        if what.endswith('long'):c[pa==0]=255
        else:
            RS=f.load('rest_shirt') if what=='open' else std('rest_shirt');rims=[str(x) for x in RS['rims']]
            for s,x in(('_l',1),('_r',-1)):
                l=[];far=[]
                for b in BU:Q=P[b];S_,E_=G['upperarm'+s],G['lowerarm'+s];d=f.unit(E_-S_);R=(fits[b] if what=='open' else std('fit_'+b))['shirt'][RS['rim']==rims.index('sleeve'+s)];edge=((R-S_)@d).min();l.append(.010*sst(edge-.012,edge-.045,(Q-S_)@d));r=Q-S_-((Q-S_)@d)[:,None]*d;far.append((Q-S_)@d<edge-.060+.028*sst(.1,.5,f.unit(r)@f.unit(np.array([-x*.75,0,-.65]))))
                up=((K['W'][:,f.bone('upperarm'+s)]>.5)|(what=='open'))&(S0[:,0]*x>0)&(pa==0);c[up]=np.min(l,0)[up]/5e-5
                if what=='open':c[up&np.all(far,0)]=255             # nobody sees in so far, and in the armpit of the heavy one it would come through when his arms hang down: on that side more goes, and what hangs on the shoulder more than on the arm goes too
    if what in('tank','open','openlong'):                                                # under the cloth he goes, near its edges he is only a little thinner. how far from the edge, inside it: the least of the three builds
        e=[];w_=[]
        for b in BU:
            S_=fits[b]['shirt'];sf=f.Surface(S_,shirt.TV);q,F_,B_,_,_=sf.near(P[b]);n_=f.unit(sf.take(sf.N,F_,B_));d=P[b]-q;a=(d*n_).sum(1);side=np.linalg.norm(d-n_*a[:,None],axis=1);R_=S_[np.isin(shirt.rim,[i for i,x in enumerate(shirt.rims) if x!='hem' and not x.startswith('sleeve')])];r=np.sqrt(((q[:,None]-R_[None])**2).sum(2).min(1));w_.append(r);e.append(np.where((a<.004)&(a>-.05)&(side<.003),r,-1))
        e=np.min(e,0);m=(pa==2)|(pa==1)|((pa==0)&(e>.05)&(what=='tank'));c[m]=(120*sst(.001,.018,e))[m];c[m&(e>.042)]=255
        if what=='tank':c[(pa==2)&(np.min(w_,0)>.06)&((S0[:,2]<1.19)|(np.abs(S0[:,0])<.12))]=255
        if what!='tank':c[(pa==2)&(np.min(w_,0)>.08)]=255            # with sleeves on, trunk shows only in the open neck. at the armpit the cloth hangs too far off to be found above, and skin came through there
    if what=='pants':c[pa==3]=255
    if what=='shorts':                                              # a wide leg one can look into: he stays whole far up, only a little thinner
        d=np.min([P[b][:,2]-hem[b] for b in BU],0);m=pa==3;c[m]=(160*sst(.03,.10,d))[m];c[m&(d>.17)]=255;z=S0[:,2];k=m&(z<.24);c[k]=(80*sst(.232,.215,z))[k];c[m&(z<.19)]=255
    return np.round(c).astype(np.uint8)
if kind=='skin':
    K,P,N,W=skin();bi,bw=f.four(W);pa=K['part'];pid=np.full(len(pa),5,np.uint8);w=ways(P);nm={1:('skin','body'),0:('arms','body'),2:('trunk','skin'),3:('legs','skin')};parts=[]
    for p in(1,0,2,3):i=np.where(pa==p)[0];parts.append(dict(name=nm[p][0],pid=5,off=int(i[0]),n=len(i),pic=True,picture=nm[p][1]))
    write('skin',dict(P=P['strong'].astype(np.float32),T=K['T'].astype(np.uint16),bi=bi,bw=bw,pid=pid,uv=u16(K['uv']),same=twins(P['strong'],pid),cover_shirt=cover(K,P,'shirt'),cover_pants=cover(K,P,'pants')),dict(name='skin',kind='skin',parts=parts,pictures=dict(colour='skin_c.webp',relief='skin_n.webp'),size=1024),{b:({**({'way':w[b][0]} if b in w else {}),'open':np.zeros(len(pa),np.uint8)},w[b][1] if b in w else {}) for b in BU});print('points',len(pa),'triangles',len(K['T']));sys.exit()
# ---------- a piece
from cloth import shirt,pants,fits
OPEN='neck_open' in shirt.rims                                       # a button shirt: its collar is made here, nothing of it is in the source
def collar():                                                       # lies flat round the open neck: one line where it leaves the neckline, one where it ends (dots of the picture, 2048), a cross-section from the one to the other. every point keeps its place over the cloth under it, so it goes along with all its folds
    import sets;D=f.load('rest_shirt');i=sets.NECK.index((-3,1112));ne=np.array([q for q in sets.NECK[i+1:]+sets.NECK[:i] if q[1]<1070],float);h_=np.array([(0,860),(42,861),(82,868),(118,884),(142,912),(153,950),(150,990),(139,1032),(121,1078),(97,1127)],float);ou=np.concatenate([h_[:0:-1]*[-1,1],h_]);NC=89;first=np.zeros(shirt.TV.max()+1,int);first[shirt.v]=np.arange(len(shirt.v))
    def even(l,n):s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(l,axis=0),axis=1))];q=np.stack([np.interp(np.linspace(0,s[-1],n*8),s,l[:,k]) for k in(0,1)],1);k=np.ones(25)/25;w=np.pad(q,((12,12),(0,0)),'reflect',reflect_type='odd');q=np.stack([np.convolve(w[:,j],k,'valid') for j in(0,1)],1);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];return np.stack([np.interp(np.linspace(0,s[-1],n),s,q[:,k]) for k in(0,1)],1)
    a,o=even(ne,NC)+[1024,0],even(ou,NC)+[1024,0];S_=np.array([(-.05,-.0040),(-.085,.0030),(-.09,.0105),(-.050,.0170),(.035,.0205),(.14,.0202),(.27,.0172),(.42,.0138),(.60,.0112),(.78,.0092),(.92,.0080),(.985,.0073),(1.0,.0060),(.985,.0046),(.93,.0041),(.75,.0052),(.50,.0080)]);NR=len(S_);back=f.sst(.12,.34,np.minimum(np.linspace(0,1,NC),np.linspace(1,0,NC)));H0=S_[None,:,1]*np.where(S_[:,1]>.0045,(.62+.38*back)[:,None],1.)+np.where(S_[:,1]>.0045,.0020*(1-back)[:,None],0)
    piece=D['piece']==0;t2=shirt.T[piece];sf=f.Surface(np.c_[shirt.uv*2048,np.zeros(len(shirt.uv))],t2);w=np.maximum(S_[:,0],0);X=np.concatenate([(a[:,None]*(1-w[None,:,None])+o[:,None]*w[None,:,None]).reshape(-1,2),a*.85+o*.15]);_,Fa,Ba,_,_=sf.near(np.c_[X,np.zeros(len(X))]);n=NC*NR
    def lay(Q,flat=0):                                              # Q: the outer side of the cloth, one point for each of the picture. flat: bent forward, the helmet presses the collar down behind
        H=H0*(1-flat*np.where(S_[:,1]>.0045,1,0)[None]*back[:,None])
        g=f.normals(Q[first],shirt.TV)[shirt.v];p=(Q[t2[Fa]]*Ba[...,None]).sum(1);m=f.unit((g[t2[Fa]]*Ba[...,None]).sum(1));out=f.unit(p[n:]-p[:n].reshape(NC,NR,3)[:,3])[:,None];p=p[:n].reshape(NC,NR,3);m=m[:n].reshape(NC,NR,3);wd=np.linalg.norm(p[:,-5]-p[:,3],axis=1)[:,None,None]
        p=p+out*np.minimum(S_[:,0],0)[None,:,None]*wd
        for _ in range(8):                                          # stiffer than the cloth it lies on
            for z in(p,m):q=z.copy();q[1:-1]=.5*z[1:-1]+.25*(z[:-2]+z[2:]);z[:]=q
        m=f.unit(m);x=(p+m*H[...,None]).reshape(-1,3);u=f.Surface(Q[first],shirt.TV[piece])
        for _ in range(3):d,N_,_=u.front(x);k=np.tile(S_[:,0]>.2,NC);x=x+N_*(np.clip(np.minimum(H.ravel(),.0032)*.8-d,0,.02)*k)[:,None]
        return x
    We=(shirt.W[shirt.v][t2[Fa[:n]]]*Ba[:n][...,None]).sum(1);T_=[]
    for c in range(NC-1):
        for r_ in range(NR-1):i=c*NR+r_;j=i+NR;T_+=[(i,j,i+1),(j,j+1,i+1)]
    for c,turn in((0,0),(NC-1,1)):                                  # the two ends are closed
        up,lo=[4,5,6,7,8,9,10,11,12],[16,15,14,13,12];i=j=0
        while i<len(up)-1 or j<len(lo)-1:
            if j==len(lo)-1 or(i<len(up)-1 and S_[up[i+1],0]<=S_[lo[j+1],0]):q=(up[i],lo[j],up[i+1]);i+=1
            else:q=(up[i],lo[j],lo[j+1]);j+=1
            if len(set(q))==3:q=tuple(c*NR+k for k in q);T_.append(q[::-1] if turn else q)
    T_=np.array(T_);x0,y0,x1,y1=[x['collar'] for x in L if 'collar' in x][0];l=np.r_[0,np.cumsum(np.hypot(np.diff(S_[:,0])*.05,np.diff(S_[:,1])))];v=l/l[12];v=np.where(v>1,2-v,v);uv_=np.stack([np.repeat(np.linspace(x0,x1,NC),NR),np.tile(y0+(y1-y0)*np.clip(v,0,1),NC)],1)/1024;Z={}
    for b in BU:Q=P[b][:len(shirt.v)];Z[b]=lay(Q);D_=f.load('folds_'+b);Z[b,'folds']={k:(lay(Q+D_[k][:len(Q)],.5 if k in('tuck','toe','heel') else 0)-Z[b]).astype(np.float32) for k in SH}
    c=np.cross(Z['strong'][T_[:,1]]-Z['strong'][T_[:,0]],Z['strong'][T_[:,2]]-Z['strong'][T_[:,0]]);g=f.normals(P['strong'][first],shirt.TV)[shirt.v];m=(g[t2[Fa[:n]]]*Ba[:n][...,None]).sum(1);mid=NC//2*(NR-1)*2+12;T_=T_ if (c[mid]@m[T_[mid,0]])>0 else T_[:,::-1];r_=shirt.r[np.isin(shirt.rim[shirt.rv],[shirt.rims.index('neck_open')])];q=P['strong'][r_];seam=[(c*NR,int(r_[np.linalg.norm(q-Z['strong'][c*NR],axis=1).argmin()])) for c in range(NC)];return Z,T_,We,uv_,seam   # seam: where it is sewn on, point of the collar, point of the shirt: so the game knows how high in the cloth it sits (patterns)
def buttons():                                                      # real ones, or they are flat from the side. each lies on the cloth as a whole and goes with the place it is sewn to. where: lay.json, dots of the picture, and the patch of the picture they all share
    o=[x for x in L if 'buttons' in x][0];cx,cy,rp=o['patch'];X=np.array(o['buttons'],float);first=np.zeros(shirt.TV.max()+1,int);first[shirt.v[::-1]]=np.arange(len(shirt.v))[::-1];sf=f.Surface(np.c_[shirt.uv*2048,np.zeros(len(shirt.uv))],shirt.T);PR=np.array([(.45,.0019),(.64,.0021),(.80,.0027),(.93,.0025),(1.,.0016),(1.,-.0012)]);NA=14;RB=.0060;w=np.arange(NA)/NA*2*np.pi;D5=np.array([(0,0),(6,0),(-6,0),(0,6),(0,-6)],float);_,F,B_,_,_=sf.near(np.c_[(X[:,None]+D5[None]).reshape(-1,2),np.zeros(len(X)*5)])
    def lay(Q):
        g=f.normals(Q[first],shirt.TV)[shirt.v];p=(Q[shirt.T[F]]*B_[...,None]).sum(1).reshape(-1,5,3);m=f.unit((g[shirt.T[F]]*B_[...,None]).sum(1).reshape(-1,5,3).mean(1));c=.5*p[:,0]+.5*p[:,1:].mean(1);e=p[:,1]-p[:,2];e=f.unit(e-m*(e*m).sum(1,keepdims=True));u=np.cross(m,e);r=[(c+m*.0019)[:,None]]
        for q,h in PR:r.append(c[:,None]+m[:,None]*h+RB*q*(e[:,None]*np.cos(w)[None,:,None]+u[:,None]*np.sin(w)[None,:,None]))
        return np.concatenate(r,1).reshape(-1,3)
    n1=1+NA*len(PR);t=[(0,1+a,1+(a+1)%NA) for a in range(NA)]
    for k in range(len(PR)-1):
        for a in range(NA):i=1+k*NA+a;j=1+k*NA+(a+1)%NA;t+=[(i,i+NA,j),(j,i+NA,j+NA)]
    t=np.array(t);T_=np.concatenate([t+n1*i for i in range(len(X))]);q=np.minimum(np.r_[0,PR[:,0]],1);q[-1]=1.12;u=np.concatenate([[(cx,cy)],*[np.stack([cx+rp*r*np.cos(w),cy-rp*r*np.sin(w)],1) for r in q[1:]]]);We=np.repeat((shirt.W[shirt.v][shirt.T[F[::5]]]*B_[::5][...,None]).sum(1),n1,0);Z={}
    for b in BU:Q=P[b][:len(shirt.v)];Z[b]=lay(Q);D_=f.load('folds_'+b);Z[b,'folds']={k:(lay(Q+D_[k][:len(Q)])-Z[b]).astype(np.float32) for k in SH}
    return Z,T_,We,np.tile(u,(len(X),1))/1024,[]
HOODED='neck_hood' in shirt.rims                                    # a hoodie: hood and pocket are made here
def hood():                                                         # two layers of cloth from the one that hood.py gives, and a hemmed edge all round
    H={b:f.load('hood_'+b) for b in BU};t=H['strong']['T'];nh=len(H['strong']['P']);bd=[x['hood'] for x in L if 'hood' in x][0];q=H['strong']['uv'];row=H['strong']['row'];e_=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);_,ix,ct=np.unique(np.sort(e_,1),axis=0,return_inverse=True,return_counts=True);eb=e_[ct[ix.ravel()]==1];rb=np.unique(eb);at={int(v):i for i,v in enumerate(rb)};nb=len(rb);al=np.zeros((nb,2),int)
    for a_,b_ in eb:al[at[int(a_)],1]=b_;al[at[int(b_)],0]=a_
    th=.0019+.0009*sst(.030,.024,q[:,1])                              # half as thick, the hem round the face a little more
    def shell(X):
        N=f.normals(X,t);d=f.unit(np.cross(f.unit(X[al[:,1]]-X[al[:,0]]),N[rb]));mid=X-N*0;o=X+N*th[:,None];i=X-N*th[:,None];return np.concatenate([o,o[rb]+(d*.62-N[rb]*.38)*th[rb][:,None],i[rb]+(d*.62+N[rb]*.38)*th[rb][:,None],i[rb],i])
    T2=[t]
    for k in range(3):
        for a_,b_ in eb:i,j=at[int(a_)],at[int(b_)];p0,p1=(int(a_),int(b_)) if k==0 else (nh+nb*(k-1)+i,nh+nb*(k-1)+j);q0,q1=nh+nb*k+i,nh+nb*k+j;T2.append(np.array([(p1,p0,q0),(p1,q0,q1)]))
    T2.append(t[:,[0,2,1]]+nh+3*nb);T_=np.concatenate(T2);place=lambda q,s=1:np.stack([bd[0]+q[:,0]*bd[2]*s,bd[1]+q[:,1]*bd[2]],1)/1024;u=np.concatenate([place(q),*[place(q[rb])]*3,place(q,-1)]);W_=H['strong']['W'];We=np.concatenate([W_,W_[rb],W_[rb],W_[rb],W_]);Z={}
    for b in BU:X=H[b]['P'];Z[b]=shell(X);Z[b,'folds']={k:(shell(X+H[b]['D_'+k])-Z[b]).astype(np.float32) for k in SH}
    en=H['strong']['ends'];ne_=H['strong']['near'];w0={int(v):i for i,v in reversed(list(enumerate(shirt.v)))};seam=[(int(i)+z,w0[int(v)]) for z in(0,nh+3*nb) for i,v in zip(en,ne_)];return Z,T_,We,u,seam
def stick(Q,X,H_,shape,first,t2,sf,soft=6):                           # places of the picture (dots), so many metres above the cloth, stiffer than it. shape: rows and columns
    _,Fa,Ba,_,_=sf.near(np.c_[X,np.zeros(len(X))]);g=f.normals(Q[first],shirt.TV)[shirt.v];p=(Q[t2[Fa]]*Ba[...,None]).sum(1).reshape(*shape,3);m=(g[t2[Fa]]*Ba[...,None]).sum(1).reshape(*shape,3)
    for _ in range(soft):
        for z in(p,m):q=z.copy();q[1:-1]=.5*z[1:-1]+.25*(z[:-2]+z[2:]);z[:]=q;q=z.copy();q[:,1:-1]=.5*z[:,1:-1]+.25*(z[:,:-2]+z[:,2:]);z[:]=q
    x=(p+f.unit(m)*H_.reshape(*shape,1)).reshape(-1,3);u=f.Surface(Q[first],shirt.TV)
    for _ in range(3):d,N_,_=u.front(x);x=x+N_*np.clip(np.minimum(H_.ravel(),.0034)*.85-d,0,.02)[:,None]
    return x,Fa,Ba
def pocket():                                                       # the pouch in front: sewn on above, below and at the lower ends of its sides, open where they slant
    o=[x for x in L if 'pocket' in x][0];first=np.zeros(shirt.TV.max()+1,int);first[shirt.v[::-1]]=np.arange(len(shirt.v))[::-1];piece=f.load('rest_shirt')['piece']==0;t2=shirt.T[piece];sf=f.Surface(np.c_[shirt.uv*2048,np.zeros(len(shirt.uv))],t2);R_=21;r=np.r_[-.004,np.linspace(0,1,R_),1.004];am=np.linspace(-.965,.965,33);y=o['top']+(o['low']-o['top'])*r;wd=np.interp(y,[o['top'],o['turn'],o['low']],[o['wide'][0],o['wide'][1],o['wide'][1]]);op=sst(o['turn']+6,o['turn']-14,y)*sst(-.01,.10,r)
    e=[(.90,'in'),(.985,'in'),(1.003,'mid'),(.994,'top')];co=[(-a,k) for a,k in e]+[(a,'top') for a in am]+[(a,k) for a,k in e[::-1]];a=np.array([c[0] for c in co]);kd=np.array([dict(top=0,mid=1,**{'in':2})[c[1]] for c in co]);X=np.stack([1024+a[None]*wd[:,None],np.repeat(y[:,None],len(a),1)],2)
    full=.0036+.0062*np.clip(1-a[None]**4,0,1)*np.sin(np.pi*np.clip(.06+.90*r,0,1))[:,None]**.8+.0040*op[:,None]*sst(.55,.98,np.abs(a))[None];full=full*(1-.50*(1-op[:,None])*sst(.93,1.,np.abs(a))[None]);H_=np.where(kd==0,full,np.where(kd==1,full-.0016,np.maximum(full-.0034,.0006)));H_[0]=H_[-1]=.0004
    shp=X.shape[:2];X=X.reshape(-1,2);Z={}
    for b in BU:
        Q=P[b][:len(shirt.v)];Z[b],Fa,Ba=stick(Q,X,H_,shp,first,t2,sf);D_=f.load('folds_'+b);Z[b,'folds']={k:(stick(Q+D_[k][:len(Q)],X,H_*(.8 if k in('tuck','toe','heel') else 1),shp,first,t2,sf)[0]-Z[b]).astype(np.float32) for k in SH}
    We=(shirt.W[shirt.v][t2[Fa]]*Ba[...,None]).sum(1);n1=shp[1];T_=[]
    for i in range(shp[0]-1):
        for j in range(n1-1):q=i*n1+j;T_+=[(q,q+n1,q+1),(q+1,q+n1,q+n1+1)]
    T_=np.array(T_);p=Z['strong'];c=np.cross(p[T_[:,1]]-p[T_[:,0]],p[T_[:,2]]-p[T_[:,0]]);T_=T_ if c[len(T_)//2-20:len(T_)//2+20][:,1].sum()<0 else T_[:,[0,2,1]];bd=o['pocket'];u=np.stack([bd[0]+(X[:,0]-1024)*bd[2],bd[1]+(X[:,1]-o['top'])*bd[2]],1)/1024;m0=t2[Fa,Ba.argmax(1)];seam=[(i*n1+j,int(m0[i*n1+j])) for i in(1,shp[0]-2) for j in range(6,n1-6)];return Z,T_,We,u,seam
C=shirt if kind=='top' else pants;name=A[1];g='shirt' if kind=='top' else 'pants';P={b:C.full(fits[b][g]) for b in BU};N0=len(P['strong']);L=json.load(open(f.WORK+'lay.json'));boxes=[x for x in L if 'box' in x]
def placed(uv):                                                     # from the picture it was taken from into its own
    q=uv*2048;c=np.array([x['box'] for x in boxes],float);o=np.zeros_like(q);w={0:618} if kind=='top' else {};left=np.full(len(q),-1)
    for i,x in enumerate(boxes):wd=618 if kind=='top' and i==0 else(572 if kind=='top' else 558);m=(q[:,0]>=x['box'][0]-1)&(q[:,0]<=x['box'][0]+wd+1);left[m]=i;o[m]=((q[m]-x['box']) if not x.get('mirror') else np.stack([x['box'][0]+wd-q[m,0],q[m,1]-x['box'][1]],1))*x['s']+x['to']
    assert (left>=0).all(),('no box for',int((left<0).sum()));return o/1024
uv=placed(C.uvf);T=C.Tf;Wn=C.Wf
MORE=([collar(),buttons()] if OPEN else [hood(),pocket()] if HOODED else []) if kind=='top' else [];SEAM=[];HOOD_=None
for i,(Z,t,w,u,se) in enumerate(MORE):                              # what is sewn on, behind the points of the shirt
    if HOODED and i==0:HOOD_=[N0,len(u)]
    SEAM+=[(a+N0,b) for a,b in se];T=np.concatenate([T,t+N0]);uv=np.concatenate([uv,u]);Wn=np.concatenate([Wn,w]);P={b:np.concatenate([P[b],Z[b]]) for b in BU};N0=len(uv);print((('collar','buttons') if OPEN else ('hood','pocket'))[i],len(u),'points')
bi,bw=f.four(Wn);pid=np.full(N0,0 if kind=='top' else 1,np.uint8);parts=[dict(name=g,pid=int(pid[0]),off=0,n=N0,pic=True,**({'meet':.18 if np.abs(fits['strong']['shirt'][:,0]).max()>.45 else .13} if kind=='top' and OPEN else {}))]   # meet: how far down the sleeve its pattern bends to go on from that of the body (weaving() in site/pictures.js)
SOCK=any('sock' in x for x in L);LONG=kind=='legs' and not SOCK
def jeans(b):                                                       # folds and light of the jeans, from the game's file
    d=f.ROOT+'site/assets/own/';h=json.load(open(d+'rider.json'))['meta'];q=next(x for x in h['parts'] if x['name']=='pants');r=open(f'{d}{b}_folds.bin','rb').read();c=h['ncl'];assert q['n']==N0;i=slice(q['off'],q['off']+N0);return np.frombuffer(r,np.int16,c*20).reshape(-1,5,4)[i],np.frombuffer(r,np.uint8,-1,c*40)[i]
def folds(b):
    if kind=='top':D=f.load('folds_'+b);return {k:np.concatenate([D[k][:len(C.uvf)],*[Z[b,'folds'][k] for Z,*_ in MORE]]) for k in SH}
    D=f.load('legs_'+b);return {k:pants.full(fits[b]['pants']+D['D_'+k])-P[b][:N0] for k in SH}
def socks():                                                        # a tube of cloth round foot and shin, from the shoe up; its edge turned in
    NA,ZS=48,np.concatenate([np.linspace(.047,.226,27),[.2285,.2305,.2305,.2255]]);OFF=np.r_[np.full(27,.0026),.0030,.0022,.0004,-.0015];B={b:std('body_'+b) for b in BU};Bs=B['strong'];ok=(Bs['P'][:,2]<.30)&(Bs['P'][:,2]>.0);QS=[];FS=[];TS=[];UVS=[];o=0;WS=[];x0,y0,x1,y1=[x['sock'] for x in L if 'sock' in x][0];PS={b:[] for b in BU};SHT=FG['T'][(FG['pid']==2)[FG['T']].all(1)].astype(int);SHB=[f.Surface(FG['P_strong'].astype(float),SHT).t];h=json.load(open(f.ROOT+'site/assets/own/shoes_high.json'));r=open(f.ROOT+'site/assets/own/shoes_high.bin','rb').read();SHB.append(f.Surface(np.frombuffer(r,np.float32,h['P']['len']//4,h['P']['off']).reshape(-1,3),np.frombuffer(r,np.uint32,h['T']['len']//4,h['T']['off']).reshape(-1,3).astype(int)).t)
    for s,x in(('_l',1),('_r',-1)):
        t=Bs['T'][(ok&(Bs['P'][:,0]*x>0))[Bs['T']].all(1)];sf=f.Surface(Bs['P'],t);Nr=[];cs=[]
        for z in ZS:q=Bs['P'][np.unique(t)];q=q[np.abs(q[:,2]-max(z,.085))<.012];cs.append(((q[:,:2].max(0)+q[:,:2].min(0))/2).tolist()+[z])   # the middle of the ankle, further down as well
        F_=[];U=[];X_=[]
        for zi,c in enumerate(cs):
            for a in range(NA+1):
                w=2*np.pi*(a%NA)/NA+np.pi/2;d=np.array([np.cos(w),np.sin(w),0]);h=None;p=np.array(c)
                while True:                                         # from inside out to the last skin it meets
                    q=sf.t.ray_cast(p,d,.3)
                    if q[0] is None:break
                    h=q;p=np.array(q[0])+d*1e-4
                assert h is not None,('no skin at',c,a);F_.append(h[2]);X_.append(np.array(h[0]));v=min(ZS[zi],.2305);vv=(.2305-v)/(.2305-.047) if zi<29 else (.004+.02*(zi-29))
                U.append([(x0+6+(x1-x0-12)*a/NA)/1024,(y0+3+(y1-y0-6)*min(max(vv,0),1))/1024])
        F_=np.array(F_);X_=np.array(X_);be=f.bary(X_,*(sf.P[sf.T[F_,k]] for k in range(3)));off=np.repeat(OFF,NA+1)[:,None]
        lim=np.full((len(ZS),NA+1),9.);C_=np.array(cs)                  # how far out there is room in both pairs of shoes
        for zi,c in enumerate(cs):
            for a in range(NA+1):
                w=2*np.pi*(a%NA)/NA+np.pi/2;
                for q in(s_.ray_cast(c,[np.cos(w),np.sin(w),0],.13) for s_ in SHB):
                    if q[0] is not None:lim[zi,a]=min(lim[zi,a],q[3]-.0025)
        for _ in range(9):l=lim.copy();l[1:]=np.minimum(l[1:],lim[:-1]+.0012);l[:-1]=np.minimum(l[:-1],lim[1:]+.0012);l[:,1:]=np.minimum(l[:,1:],lim[:,:-1]+.0015);l[:,:-1]=np.minimum(l[:,:-1],lim[:,1:]+.0015);l[:,-1]=l[:,0]=np.minimum(l[:,0],l[:,-1]);lim=l
        for b in BU:
            pb=(B[b]['P'][t[F_]]*be[...,None]).sum(1);nb=f.unit((f.normals(B[b]['P'],Bs['T'])[t[F_]]*be[...,None]).sum(1));nb[:,2]*=.3;q=pb+f.unit(nb)*off;q=q.reshape(len(ZS),NA+1,3)
            for _ in range(3):                                      # a sock lies over hollows
                r=q[:,:NA];r[1:-4]=r[1:-4]*.6+.2*(np.roll(r,1,1)+np.roll(r,-1,1))[1:-4];q[:,:NA]=r;q[:,NA]=r[:,0]
            v=q[...,:2]-C_[:,None,:2];r=np.linalg.norm(v,axis=2,keepdims=True);q[...,:2]=C_[:,None,:2]+v/r*np.minimum(r,np.maximum(lim,.012)[...,None]);PS[b].append(q.reshape(-1,3))
        we=(Bs['Wg'][t[F_]]*be[...,None]).sum(1);wf=np.zeros_like(we);bl=.75*sst(-.135,-.185,X_[:,1]);wf[:,f.bone('foot'+s)]=1-bl;wf[:,f.bone('ball'+s)]=bl;k=sst(.135,.095,X_[:,2])[:,None];WS.append(we*(1-k)+wf*k)   # in the shoe it moves with the shoe
        UVS.append(np.array(U));tt=[]
        for zi in range(len(ZS)-1):
            for a in range(NA):i=zi*(NA+1)+a;j=i+NA+1;tt+=[(i,i+1,j),(i+1,j+1,j)]
        tt=np.array(tt);q=PS['strong'][-1];cN=np.cross(q[tt[:,1]]-q[tt[:,0]],q[tt[:,2]]-q[tt[:,0]]);m=q[tt].mean(1);m-=m.mean(0);sg=(cN[:len(tt)*2//3,:2]*m[:len(tt)*2//3,:2]).sum();tt=tt if sg>0 else tt[:,[0,2,1]];TS.append(tt+o);o+=len(q)
    return {b:np.concatenate(PS[b]) for b in BU},np.concatenate(TS),np.concatenate(WS),np.concatenate(UVS)
if SOCK:
    Q,t,w,u=socks();T=np.concatenate([T,t+N0]);k=f.four(w);bi,bw=np.concatenate([bi,k[0]]),np.concatenate([bw,k[1]]);uv=np.concatenate([uv,u]);pid=np.concatenate([pid,np.full(len(w),11,np.uint8)]);parts.append(dict(name='socks',pid=11,off=N0,n=len(w),pic=True));P={b:np.concatenate([P[b],Q[b]]) for b in BU}
K,PS_,_,_=skin()
if kind=='top':
    TANK='arm_l' in shirt.rims;what_='tank' if TANK else 'open'+('long' if np.abs(fits['strong']['shirt'][shirt.rim==shirt.rims.index('sleeve_l')][:,0]).mean()>.40 else '') if OPEN else 'long';c=cover(K,PS_,what_);e=[]
    for s in('_l','_r') if not TANK else():S_=G['upperarm'+s];d=f.unit(G['lowerarm'+s]-S_);R=fits['strong']['shirt'][shirt.rim==shirt.rims.index('sleeve'+s)];e.append(float(((R-S_)@d).mean()))
    marks=dict(end=round(float(np.mean(e)),3),**(dict(collar=[1.470,-9]) if OPEN else dict(collar=[1.470,-9],print=[-.022,1.258,.290],cross=[0,1.158]) if HOODED else {})) if e else dict(end=9.,band=[1.150,.106],collar=[1.470,-9])   # no sleeve. no coloured collar, but the height is needed for the raglan seam. the straps of the road crew in the middle of ours
elif LONG:c=cover(K,PS_,'pants');marks=None
else:
    hem={b:float(fits[b]['pants'][np.isin(pants.rim,[i for i,x in enumerate(pants.rims) if x.startswith('cuff')])][:,2].mean()) for b in BU};print('hem at',{b:round(v,3) for b,v in hem.items()});c=cover(K,PS_,'shorts',hem);marks=None
w=ways(P);bl={};sm=twins(P['strong'],pid)
for i,j in SEAM:sm[i]=sm[j]
for b in BU:
    if LONG:o,op=jeans(b);bl[b]=({**({'way':w[b][0]} if b in w else {}),'folds':o,'open':op},w[b][1] if b in w else {});continue
    D=folds(b);o=np.zeros((N0,5,4),np.int16)
    for k,s in enumerate(SH):
        d=np.asarray(D[s],float)
        if kind=='legs':d=d*(1-sst(.655,.66,P[b][:N0,2]))[:,None]   # no folds above: there every top lies close
        o[:,k,:3]=np.clip(np.round(d*2e4),-32767,32767)
    print(b,'folds up to mm',round(float(np.abs(o[...,:3]).max()/20)));bl[b]=({**({'way':w[b][0]} if b in w else {}),'folds':o,'open':np.zeros(len(pid),np.uint8),**({'skin_open':np.zeros(len(c),np.uint8)} if kind=='top' and what_!='long' else {})},w[b][1] if b in w else {})
write(f'{"tops" if kind=="top" else "legs"}/{name}',dict(P=P['strong'].astype(np.float32),T=T.astype(np.uint16),bi=bi,bw=bw,pid=pid,uv=u16(uv),same=sm,cover=c),dict(name=name,kind=kind,parts=parts,ncl=N0,pictures=dict(colour=f'{name}_c.webp',relief=f'{name}_n.webp'),size=1024,**({'marks':marks} if marks else {}),**({'hood':HOOD_,'give':.45} if HOOD_ else {})),bl);print('points',len(pid),'triangles',len(T),'skin left bare',int((c==0).sum()),'drawn in',int(((c>0)&(c<255)).sum()),'covered',int((c==255).sum()))
