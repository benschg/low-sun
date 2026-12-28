# Brings a source figure (the cut garments with their own skeleton, or the scanned body) into the rest pose of the game and on to its joints, and gives it the game's bones.
# blender ... -P pose.py -- garment <name> <source npz>     WORK/cut_<name>.npz -> WORK/rest_<name>.npz (P T uv tuv rim rims Wg: weights on the game's 64 bones)
# blender ... -P pose.py -- body scan <source npz>           WORK/scan.npz -> WORK/rest_body.npz (P0..P3 of the four levels, Wg on level 1)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np
kind,name,src=f.args()[:3];G=f.JOINT
# the joints of the scanned body, read off its cross-sections (metres, his left side)
SCAN=dict(thigh=(.095,-.005,.850),calf=(.130,.004,.468),foot=(.174,.044,.080),neck=(0,.005,1.4225),head=(0,-.016,1.487),upperarm=(.200,.010,1.335),lowerarm=(.290,.006,1.088),hand=(.374,-.064,.880),clavicle=(.030,-.02,1.375))
def biped(S):
    J=dict(zip(S['bones'].tolist(),S['J']));g=lambda n:J['Bip01 '+n]
    return dict(thigh=g('L Thigh'),calf=g('L Calf'),foot=g('L Foot'),neck=g('Neck'),head=g('Head'),upperarm=g('L UpperArm'),lowerarm=g('L Forearm'),hand=g('L Hand'),clavicle=g('L Clavicle'))
GAME=dict(thigh=G['thigh_l'],calf=G['calf_l'],foot=G['foot_l'],neck=G['neck_01'],head=G['head'],upperarm=G['upperarm_l'],lowerarm=G['lowerarm_l'],hand=G['hand_l'],clavicle=np.array([.0229,-.0231,1.4163]))
PART=['trunk','clavicle','upperarm','lowerarm','hand','thigh','calf','foot']
# which way the thumb's side of the forearm looks at rest, for the turn of the forearm
THUMB=np.array([-.026,-.056,.030])
def move(A,B,fat,twist=None):
    # A, B: joints before and after, fat: how much thicker. gives for each part a function of places on his left side
    A={k:np.array(v,float) for k,v in A.items()};B={k:np.array(v,float) for k,v in B.items()};u=f.unit
    def limb(a,b,C,D,q0,t=0.):
        d=u(b-a);e=u(D-C);q=f.qmat(f.arc(q0@d,e))@q0
        if t:q=f.axis(e,t)@q
        k=np.linalg.norm(D-C)/np.linalg.norm(b-a)
        def m(p):r=(p-a)@q.T;l=(r@e)[:,None];return C+(r-l*e)*fat+l*k*e
        return m,q
    I=np.eye(3);M={}
    zk=[A['thigh'][2],A['neck'][2],A['head'][2]];Z=[B['thigh'][2],B['neck'][2],B['head'][2]];yk=[A['thigh'][1],A['neck'][1],A['head'][1]];Y=[B['thigh'][1],B['neck'][1],B['head'][1]]
    def trunk(p):
        z=p[:,2];s0=(Z[1]-Z[0])/(zk[1]-zk[0]);s1=(Z[2]-Z[1])/(zk[2]-zk[1]);zz=np.where(z<zk[1],Z[0]+(z-zk[0])*s0,np.where(z<zk[2],Z[1]+(z-zk[1])*s1,Z[2]+(z-zk[2])*fat));zz=np.where(z<zk[0],Z[0]+(z-zk[0])*fat,zz)
        return np.stack([p[:,0]*fat,(p[:,1]-np.interp(z,zk,yk))*fat+np.interp(z,zk,Y),zz],1)
    M['trunk']=trunk;S1=trunk(A['upperarm'][None])[0];sh=B['upperarm']-S1;print('shoulder moved on from the trunk',sh.round(3),'hip',(B['thigh']-trunk(A['thigh'][None])[0]).round(3))
    M['clavicle']=lambda p:trunk(p)+sh*np.clip((np.abs(p[:,:1])-abs(A['clavicle'][0]))/(abs(A['upperarm'][0])-abs(A['clavicle'][0])),0,1.15)
    M['upperarm'],qa=limb(A['upperarm'],A['lowerarm'],B['upperarm'],B['lowerarm'],I);near,ql=limb(A['lowerarm'],A['hand'],B['lowerarm'],B['hand'],qa);tw=0.
    if twist is not None:
        e=u(B['hand']-B['lowerarm']);a=ql@np.array(twist,float);a=u(a-e*(a@e));b=u(THUMB-e*(THUMB@e));tw=np.arctan2(np.cross(a,b)@e,a@b);print('forearm turned by degrees',round(float(np.degrees(tw)),1))
    e0=A['lowerarm'];d0=A['hand']-e0;L0=d0@d0
    def low(p):
        t=np.clip((p-e0)@d0/L0,0,1.1);o=np.zeros_like(p);q=near(p);e=u(B['hand']-B['lowerarm']);r=q-B['lowerarm'];a=tw*np.clip(t,0,1);c,s=np.cos(a)[:,None],np.sin(a)[:,None];l=(r@e)[:,None]*e;r=r-l;return B['lowerarm']+l+r*c+np.cross(e,r)*s
    M['lowerarm']=low;M['hand']=low
    M['thigh'],qt=limb(A['thigh'],A['calf'],B['thigh'],B['calf'],I);M['calf'],qc=limb(A['calf'],A['foot'],B['calf'],B['foot'],qt);M['foot']=lambda p:B['foot']+(p-A['foot'])*fat
    return M
def apply(P,W8,M):                                                  # W8: n x parts x side (0 left, 1 right)
    o=np.zeros_like(P);mir=np.array([-1,1,1.])
    for s in (0,1):
        Q=P*mir if s else P
        for k,n in enumerate(PART):
            w=W8[:,k,s]
            if w.max()<=0:continue
            i=w>1e-5;q=M[n](Q[i]);o[i]+=w[i,None]*(q*mir if s else q)
    return o/W8.sum((1,2))[:,None]
def parts(W,names,x):                                               # the source's weights, gathered
    o=np.zeros((len(W),len(PART),2))
    for j,n in enumerate(names):
        n=str(n).replace('Bip01 ','');s=0 if n.startswith('L ') else 1 if n.startswith('R ') else None;b=n[2:] if s is not None else n
        k={'Clavicle':1,'UpperArm':2,'Forearm':3,'Thigh':5,'Calf':6,'Foot':7,'Toe0':7}.get(b,4 if b.startswith(('Hand','Finger')) else 0)
        if k==0:o[:,0,0]+=np.where(x>=0,W[:,j],0);o[:,0,1]+=np.where(x<0,W[:,j],0)
        else:o[:,k,s]+=W[:,j]
    return o
def bones(W,names,P):                                               # the game's bones: the trunk by height, the forearm with its two bones for the turn. P: places at rest
    s=parts(W,names,P[:,0]);o=np.zeros((len(P),len(f.BONES)));t=s[:,0].sum(1);z=P[:,2];b=f.bone
    neck=np.zeros(len(P));head=np.zeros(len(P))
    for j,n in enumerate(names):
        n=str(n).replace('Bip01 ','')
        if n=='Neck':neck+=W[:,j]
        elif n in('Head','MJaw') or not n.startswith(('L ','R ','Pelvis','Spine')):head+=W[:,j]
    t=np.maximum(t-neck-head,0);a,c,d=f.sst(.955,1.085,z),f.sst(1.02,1.155,z),f.sst(1.075,1.25,z);o[:,b('pelvis')]=t*(1-a);o[:,b('spine_01')]=t*(a-c);o[:,b('spine_02')]=t*(c-d);o[:,b('spine_03')]=t*d;o[:,b('neck_01')]=neck;o[:,b('head')]=head
    for k,x in ((0,'_l'),(1,'_r')):
        for i,n in ((1,'clavicle'),(2,'upperarm'),(4,'hand'),(5,'thigh'),(6,'calf'),(7,'foot')):o[:,b(n+x)]+=s[:,i,k]
        A,C=G['lowerarm'+x],G['hand'+x];d=C-A;u=(P-A)@d/(d@d);w=s[:,3,k];p,q=np.clip(u/.46,0,1),np.clip((u-.46)/.48,0,1);o[:,b('lowerarm'+x)]+=w*(1-p);o[:,b('lowerarm_twist1'+x)]+=w*(p-q);o[:,b('lowerarm_twist2'+x)]+=w*q
    return o/o.sum(1,keepdims=True)
S=f.load(src);Bj=biped(S)
if kind=='garment':
    D=f.load('cut_'+name);P=D['P'];W=D['W'];M=move(Bj,GAME,1.0);r=f.Around(len(P),D['T'],False);Ws=r.smooth(W,6);P2=apply(P,parts(Ws,D['groups'],P[:,0]),M);Wg=bones(Ws,D['groups'],P2);print(name,'from',P.min(0).round(3),P.max(0).round(3),'to',P2.min(0).round(3),P2.max(0).round(3));f.save('rest_'+name,P=P2,T=D['T'],uv=D['uv'],tuv=D['tuv'],rim=D['rim'],rims=D['rims'],piece=D['piece'],Wg=Wg)
else:
    D=f.load(name);sc={k:np.array(v,float) for k,v in SCAN.items()};H=float(D['P1'][:,2].max())
    # the source man in the pose of the scan: what lies nearest to each point of the scan lends it its weights
    P=S['P'].astype(float);T=S['L'].reshape(-1,3);W=S['W'].astype(float);k=S['mat']<2;T=T[k];fat=np.linalg.norm(sc['thigh']-sc['neck'])/np.linalg.norm(Bj['thigh']-Bj['neck']);A=apply(P,parts(W,S['groups'],P[:,0]),move(Bj,sc,fat));sf=f.Surface(A,T)
    X=D['P1'].astype(float);q=D['L1'].reshape(-1,4);Q,F,B,N,d=sf.near(X);w=sf.take(W,F,B);nm=S['groups'].tolist();arm=np.array([any(s in n for s in('UpperArm','Forearm','Hand','Finger')) for n in nm])
    # beside the trunk the arm can be nearer than one's own side: below the armpit nothing of the trunk hangs on an arm, and nothing of the arm on the trunk
    ax=np.abs(X[:,0]);z=X[:,2];isarm=(ax>.185+(1.225-z)*.33)&(z<1.225)
    side=np.where(X[:,0]>0,'L','R');own=np.array([n.startswith('Bip01 L') for n in nm]);oth=np.array([n.startswith('Bip01 R') for n in nm])
    w[(X[:,0]>.02)[:,None]&oth[None]]=0;w[(X[:,0]<-.02)[:,None]&own[None]]=0;m=isarm[:,None]&~arm[None];w[m]=0;m=((~isarm)&(z<1.2))[:,None]&arm[None];w[m]=0
    e=np.concatenate([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]);i=np.r_[e[:,0],e[:,1]];j=np.r_[e[:,1],e[:,0]];n=len(X);dg=np.bincount(i,minlength=n)
    bad=w.sum(1)<.2
    for _ in range(40):
        m=np.stack([np.bincount(i,w[j,k],n) for k in range(w.shape[1])],1)/dg[:,None]
        if _<25 and bad.any():w[bad]=m[bad]
        elif _>=25:w=.5*w+.5*m
    w/=np.maximum(w.sum(1,keepdims=True),1e-9);fat=np.linalg.norm(GAME['thigh']-GAME['neck'])/np.linalg.norm(sc['thigh']-sc['neck']);print('scan thicker by',round(fat,3));M=move(sc,GAME,1.06,twist=(0,-1,0));out={};mm=parts(w,nm,X[:,0])
    out['P1']=apply(X,mm,M);out['L1']=q
    # the finer levels start with the points of the coarser one: weights halfway between
    wl=mm;qp=q
    P2=D['P2'].astype(float);k=np.zeros(len(P2));s1=f.Surface(X,np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]));_,F,B,_,_=s1.near(P2);w2=(mm[s1.T[F]]*B[:,:,None,None]).sum(1);out['P2']=apply(P2,w2,M);out['L2']=D['L2'].reshape(-1,4)
    out['Wg']=bones(w,nm,out['P1']);out['uv1']=D['uv1'];f.save('rest_body',**out);p=out['P1'];print('body to',p.min(0).round(3),p.max(0).round(3))
