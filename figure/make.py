# Puts everything together and writes it in the form of rider/FORM.md: clothes with folded hems, skin, shoes, and what stays from before (kit.npz).
# blender ... -P make.py -- <out folder> [shoe]    WORK/fit_<build>, rest_*, skin, tiles.json -> rider.bin/.json, slim.*, heavy.*, and WORK/figure.npz (the whole of him, for pictures and folds)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json,bpy
A=f.args();out=A[0]+'/';shoe=A[1] if len(A)>1 else 'skate_pair_light.glb';BU=('strong','slim','heavy');K=dict(np.load(f.HERE+'/kit.npz'));sst=f.sst
# ---------- cloth: points of the picture (doubled along its seams), and three more rows that turn the edge over and run back inside
class Cloth:
    def __init__(s,name,P,inn):                                     # inn: how far the fold runs back inside, for each kind of rim
        D=f.load('rest_'+name);s.name=name;T=D['T'];tu=D['tuv'];pr=np.stack([T.ravel(),tu.ravel()],1);u,ix=np.unique(pr,axis=0,return_inverse=True);s.v=u[:,0];s.uv=np.stack([D['uv'][u[:,1],0],1-D['uv'][u[:,1],1]],1);s.T=ix.reshape(-1,3);s.TV=T;s.W=D['Wg'];s.rim=D['rim'];s.rims=[str(x) for x in D['rims']]
        n=len(s.v);e,_,c=f.edges(T);op={tuple(x) for x in e[c==1]};s.edges=[]
        for t,q in zip(T,s.T):
            for k in range(3):
                a,b=t[k],t[(k+1)%3]
                if (min(a,b),max(a,b)) in op:s.edges.append((q[k],q[(k+1)%3]))
        s.r=np.unique(np.array(s.edges).ravel());s.rv=s.v[s.r];at={int(x):i for i,x in enumerate(s.r)};N=f.normals(P,T);sf=f.Surface(P,T);nb=[[] for _ in range(len(P))]
        for a,b in e:nb[a].append(b);nb[b].append(a)
        rs=set(np.unique(s.rv).tolist());dep=np.array([inn[s.rims[s.rim[v]]] for v in s.rv]);d=np.zeros((len(s.r),3))
        for i,v in enumerate(s.rv):
            q=[x for x in nb[v] if x not in rs] or nb[v];w=P[q].mean(0)-P[v];al=[x for x in nb[v] if x in rs]
            if len(al)>1:a=f.unit(P[al[0]]-P[al[1]]);w=w-a*(w@a)
            d[i]=f.unit(w-N[v]*(w@N[v]))
        d=f.unit(d);s.at=[]
        for k in (.25,1.):
            X=P[s.rv]+d*(dep*k)[:,None];Q,F,B,_,_=sf.near(X);s.at.append((F,B))
        m=len(s.r);T2=[]
        for a,b in s.edges:
            i,j=at[int(a)],at[int(b)];L=[(a,b)]+[(n+m*k+i,n+m*k+j) for k in range(4)]
            for (p,q),(x,y) in zip(L,L[1:]):T2+=[(q,p,x),(q,x,y)]
        s.Tf=np.concatenate([s.T,np.array(T2)]);uvt=s.uv[s.T]
        def uvat(F,B,own):                                          # the picture of the inside is that of the outside, turned over the edge
            return (uvt[F]*B[...,None]).sum(1)
        u1,u2=(uvat(F,B,s.r) for F,B in s.at);far=np.abs(u2-s.uv[s.r]).max(1)>.08;u1[far]=s.uv[s.r][far];u2[far]=s.uv[s.r][far];s.uvf=np.concatenate([s.uv,s.uv[s.r],s.uv[s.r],u1,u2]);Wa=[(s.W[T[F]]*B[...,None]).sum(1) for F,B in s.at];s.Wf=np.concatenate([s.W[s.v],s.W[s.rv],s.W[s.rv],*Wa]);s.th=.0021 if name=='shirt' else .0026
    def full(s,P):                                                  # the points of the whole piece, from those of its outer side
        N=f.normals(P,s.TV);R=P[s.rv];n=N[s.rv];a=[];
        for F,B in s.at:q=s.TV[F];a.append(((P[q]*B[...,None]).sum(1),f.unit((N[q]*B[...,None]).sum(1))))
        t=f.unit(a[0][0]-R);h=s.th;return np.concatenate([P[s.v],R-t*h*.55-n*h*.42,R-t*h*.25-n*h*1.05,a[0][0]-a[0][1]*h*1.25,a[1][0]-a[1][1]*h*1.2])
F_={b:f.load('fit_'+b) for b in BU};shirt=Cloth('shirt',F_['strong']['shirt'],dict(hem=.022,neck=.014,sleeve_l=.020,sleeve_r=.020));pants=Cloth('pants',F_['strong']['pants'],dict(cuff_l=.022,cuff_r=.022,waist=.012))
parts=[];PP={b:[] for b in BU};TT=[];BI=[];BWs=[];PID=[];UV=[];n0=0
def put(name,pid,P,T,W=None,uv=None,bi=None,bw=None):
    global n0
    n=len(P['strong'])
    if bi is None:bi,bw=f.four(W)
    parts.append(dict(name=name,pid=pid,off=n0,n=n,**({'pic':True} if uv is not None else {})));
    for b in BU:PP[b].append(np.asarray(P.get(b,P['strong']),np.float32))
    TT.append(np.asarray(T)+n0);BI.append(bi);BWs.append(bw);PID.append(np.full(n,pid,np.uint8));UV.append(np.zeros((n,2)) if uv is None else uv);n0+=n
one=lambda n,b:np.eye(len(f.BONES))[np.full(n,f.bone(b))]
put('shirt',0,{b:shirt.full(F_[b]['shirt']) for b in BU},shirt.Tf,shirt.Wf,shirt.uvf);put('pants',1,{b:pants.full(F_[b]['pants']) for b in BU},pants.Tf,pants.Wf,pants.uvf);NCL=n0
# ---------- shoes: every colour thinned out by itself
def thin(P,T,ratio):
    bpy.ops.wm.read_factory_settings(use_empty=True);m=bpy.data.meshes.new('m');q,ix=np.unique(P.round(5),axis=0,return_inverse=True);t=ix.ravel()[T];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])];m.from_pydata(q.tolist(),[],t.tolist());o=bpy.data.objects.new('o',m);bpy.context.scene.collection.objects.link(o);d=o.modifiers.new('d','DECIMATE');d.ratio=ratio;d.use_collapse_triangulate=True;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();return np.array([v.co for v in e.vertices]).reshape(-1,3),np.array([p.vertices for p in e.polygons]).reshape(-1,3)
tiles=json.load(open(f.WORK+'tiles.json'));L=f.shoe(shoe);tot=sum(len(t) for *_,t in L);S={0:[[],[],[],0],1:[[],[],[],0]}
for name,c,r,P,N,T in L:
    small=any(q in name for q in('stitch','holes','lace'));P,T=thin(P,T,.30 if not small else .22);k=1 if 'lace' in name and 'black' not in name else 0;s=S[k];s[0].append(P);s[1].append(T+s[3]);s[2].append(np.tile(tiles[name],(len(P),1)));s[3]+=len(P)
def feet(P):                                                        # stiff, but the toes bend a little in front of the ball
    W=np.zeros((len(P),len(f.BONES)));y=P[:,1];b=.75*sst(-.135,-.185,y)
    for x,s in((1,'_l'),(-1,'_r')):m=P[:,0]*x>0;W[m,f.bone('foot'+s)]=1-b[m];W[m,f.bone('ball'+s)]=b[m]
    return W
def both(P,T):Q,R=f.mirror(P,T);return np.concatenate([P,Q]),np.concatenate([T,R+len(P)])
pair=L[0][3][:,0].min()<0
def shoes(k):
    P,T,u=(np.concatenate(x) for x in S[k][:3])
    if not pair:P,T=both(P,T);u=np.concatenate([u,u])
    return P,T,u
P,T,u=shoes(0);put('shoes',2,{'strong':P},T,feet(P),u);print('shoes',len(P),'points of',tot,'triangles before')
def kit(name,pid,new=None,cut=None):
    P={b:K[f'{name}.P_{b}'].astype(float) for b in BU if f'{name}.P_{b}' in K};T=K[name+'.T'].astype(int);bi,bw=K[name+'.bi'],K[name+'.bw']
    if cut is not None:
        k=cut(P['strong'])[T].all(1);T=T[k];u=np.unique(T);to=np.zeros(len(P['strong']),int);to[u]=np.arange(len(u));T=to[T];P={b:p[u] for b,p in P.items()};bi,bw=bi[u],bw[u]
    if new:                                                         # fewer points: what is taken off, is taken off all builds alike
        Q,T2=thin(P['strong'],T,new);sf=f.Surface(P['strong'],T);_,F,B,_,_=sf.near(Q);P={b:(p[T[F]]*B[...,None]).sum(1) for b,p in P.items()};i=B.argmax(1);v=T[F,i];bi,bw=bi[v],bw[v];T=T2
    return P,T,bi,bw
P,T,bi,bw=kit('gloves',3,.5);put('gloves',3,P,T,bi=bi,bw=bw);glove={b:f.Surface(P.get(b,P['strong']),T) for b in BU};P,T,bi,bw=kit('helmet',4);put('helmet',4,P,T,bi=bi,bw=bw)
# ---------- skin: under the cloth it is drawn in, and it goes into the glove
k=f.load('skin');G=f.JOINT
def tuck(b,part):
    Q=k['P_'+b].copy();B=f.load('body_'+b);N=f.normals(B['P'],B['T'])[k['id']]
    if part==1:
        z=Q[:,2];return Q-N*(.007*sst(1.485,1.455,z+.55*(Q[:,1]+.02)*-1))[:,None]
    for s,x in(('_l',1),('_r',-1)):
        S_,E_,H_=(G[q+s] for q in('upperarm','lowerarm','hand'));m=Q[:,0]*x>0;rim=[i for i,r in enumerate(shirt.rims) if r=='sleeve'+s][0];R=F_[b]['shirt'][shirt.rim==rim];d=f.unit(E_-S_);edge=((R-S_)@d);t=(Q-S_)@d;up=(k['W'][:,f.bone('upperarm'+s)]>.5)&m;Q[up]-=N[up]*(.010*sst(edge.min()-.012,edge.min()-.045,t[up]))[:,None]
    fo=np.where(Q[:,0]>0,((Q-G['lowerarm_l'])@(G['hand_l']-G['lowerarm_l']))/((G['hand_l']-G['lowerarm_l'])@(G['hand_l']-G['lowerarm_l'])),((Q-G['lowerarm_r'])@(G['hand_r']-G['lowerarm_r']))/((G['hand_r']-G['lowerarm_r'])@(G['hand_r']-G['lowerarm_r'])));i=np.where(fo>.74)[0]
    for _ in range(4):d,Ng,_q=glove[b].front(Q[i]);Q[i]-=N[i]*(np.clip(d+.0028,0,.03)*sst(.76,.82,fo[i]))[:,None]
    return Q
for name,part in(('skin',1),('arms',0)):
    m=k['part']==part;to=np.cumsum(m)-1;T=to[k['T'][m[k['T']].all(1)]];put(name,5,{b:tuck(b,part)[m] for b in BU},T,k['W'][m],k['uv'][m])
P,T,bi,bw=kit('socks',11,None,lambda p:p[:,2]>.075);put('socks',11,P,T,bi=bi,bw=bw)
tri=np.array([[0,1,2]]);dot=np.array([[0,0,1.],[.001,0,1.],[0,.001,1.]])
for name,p in(('belt',12),('loops',13)):put(name,p,{'strong':dot},tri,one(3,'pelvis'))
for name,p in(('puck_l',10),('puck_r',10),('deck',6),('truck_f',7),('truck_b',7),('wheel_fl',8),('wheel_fr',8),('wheel_bl',8),('wheel_br',8)):P,T,bi,bw=kit(name,p);put(name,p,P,T,bi=bi,bw=bw)
P,T,u=shoes(1);put('laces',14,{'strong':P},T,feet(P),u)
P={b:np.concatenate(PP[b]) for b in BU};T=np.concatenate(TT).astype(np.uint32);bi=np.concatenate(BI).astype(np.uint8);bw=np.concatenate(BWs).astype(np.uint8);pid=np.concatenate(PID);uv=np.clip(np.round(np.concatenate(UV)*65535),0,65535).astype(np.uint16);assert (bw.astype(int).sum(1)==255).all() and T.max()<len(pid)
# points doubled along the picture's seams: the first one that stands in the same place
q,first,ix=np.unique(np.c_[P['strong'].round(5),pid],axis=0,return_index=True,return_inverse=True);same=first[ix.ravel()].astype(np.uint32);same[NCL:]=np.arange(NCL,len(same))
sk=np.where(pid==5)[0];same[sk]=first[ix.ravel()][sk]
# ---------- how big he is, for those who move him
def measures(b):
    B=f.load('body_'+b);X=B['P'];W=B['Wg'];n=f.BONES;tr=W[:,[i for i,x in enumerate(n) if x in('pelvis','spine_01','spine_02','spine_03')]].sum(1)>.5;ta=W[:,[i for i,x in enumerate(n) if x in('pelvis','spine_01','spine_02','spine_03','clavicle_l','clavicle_r','thigh_l','thigh_r')]].sum(1)>.6
    def wide(z):m=ta&(np.abs(X[:,2]-z)<.012);q=X[m];return [round(float(np.abs(q[:,0]).max()),3),round(float(np.ptp(q[:,1])/2),3),round(float((q[:,1].max()+q[:,1].min())/2),3)]
    def pick(z0,z1,w):l=[(z,wide(z)) for z in np.arange(z0,z1,.01)];z,r=w(l);return [round(float(z),2),*r]
    def limb(a,e,t,s='_l'):A_,E_=f.JOINT[a+s],f.JOINT[e+s];d=f.unit(E_-A_);L=np.linalg.norm(E_-A_);own=W[:,[i for i,x in enumerate(n) if x.startswith(a) and x.endswith(s)]].sum(1)>.6;m=own&(np.abs((X-A_)@d-t*L)<.012);q=X[m];q=q-np.outer((q-A_)@d,d);return round(float(np.mean(np.linalg.norm(q-q.mean(0),axis=1))),3)
    c=np.cross(X[B['T'][:,1]],X[B['T'][:,2]]);vol=float((X[B['T'][:,0]]*c).sum()/6)
    return dict(build=b,litres=round(vol*1e3,1),kg=round(vol*1010,1),belly=pick(.96,1.14,lambda l:max(l,key=lambda q:q[1][0]*q[1][1])),waist=pick(1.02,1.18,lambda l:min(l,key=lambda q:q[1][0])),chest=pick(1.20,1.34,lambda l:max(l,key=lambda q:q[1][0]*q[1][1])),thigh=limb('thigh','calf',.55),calf=limb('calf','foot',.35),upperarm=limb('upperarm','lowerarm',.6),how='belly, waist and chest: height, half width, half depth, where the middle lies front to back; thigh, calf, upperarm: radius. metres')
M={b:measures(b) for b in BU}
for b in BU:print(json.dumps(M[b])[:330])
lists=dict(P=P['strong'],T=T,bi=bi,bw=bw,pid=pid,uv=uv,same=same);ty={'float32':'f32','uint32':'u32','uint8':'u8','uint16':'u16'};H={'meta':dict(parts=parts,ncl=NCL,build='strong',joints=f.RJ['joints'],measures=M['strong'],pictures=dict(colour='body_c.webp',relief='body_n.webp',size=2048))};blob=b''
for n_,a in lists.items():a=np.ascontiguousarray(a);H[n_]=dict(off=len(blob),len=a.nbytes,type=ty[a.dtype.name]);blob+=a.tobytes();blob+=b'\0'*(-len(blob)%4)
os.makedirs(out,exist_ok=True);open(out+'rider.bin','wb').write(blob);json.dump(H,open(out+'rider.json','w'))
for b in('slim','heavy'):
    d=P[b]-P['strong'];m=float(np.abs(d).max());st=m/32000;np.round(d/st).astype(np.int16).tofile(out+b+'.bin');json.dump(dict(build=b,points=len(pid),step=st,joints=f.RJ['joints'],measures=M[b]),open(out+b+'.json','w'));print(b,'farthest point moved, mm',round(m*1e3))
f.save('figure',T=T,bi=bi,bw=bw,pid=pid,uv=uv,same=same,ncl=NCL,ns=parts[1]['off'],**{'P_'+b:P[b] for b in BU});json.dump(parts,open(f.WORK+'parts.json','w'));print('all',len(pid),'points',len(T),'triangles');print(' '.join(f"{p['name']} {p['n']}" for p in parts))
