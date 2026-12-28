# Fits a piece (rider/FORM.md, "Clothes as pieces") to one body, by the measure of the T-shirt and the jeans, so that every top goes with every pair of trousers.
# blender ... -P suit.py -- <build> top     WORK/rest_shirt (sew.py, cut.py, pose.py), body_<build>, STD: the WORK of T-shirt and jeans  -> WORK/fit_<build>.npz, as wear.py writes it. the trunk is that of the T-shirt, the sleeves are laid round the arms and over the edge of the gloves
# blender ... -P suit.py -- <build> legs    the same with WORK/rest_pants: from the hem of the shirt up they stay inside the jeans, below that they are cut wider
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np
b,kind=f.args()[:2];STD=os.environ['STD']+'/';sst=f.sst;n=f.BONES;std=lambda q:dict(np.load(STD+q+'.npz'));B=f.load('body_'+b);W=B['Wg'];FT=std('fit_'+b);RT=std('rest_shirt');RJ=std('rest_pants');G=f.JOINT
su=lambda W,*q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1)
fing=('hand','index','middle','ring','pinky','thumb')
def rim(D,*names):return np.where(np.isin(D['rim'],[i for i,x in enumerate(D['rims']) if str(x).startswith(names)]))[0]
def even(P,D,I,k,wide=60):                                          # an edge without corners, and what is above it goes along
    r=f.Around(len(P),D['T']);ir=np.zeros(len(P),bool);ir[I]=True;e=np.array(r.b);e=e[ir[e[:,0]]&ir[e[:,1]]];nb={int(i):[] for i in I}
    for i,j in e:nb[int(i)].append(int(j));nb[int(j)].append(int(i))
    at={int(v):i for i,v in enumerate(I)};NB=np.array([[at[q] for q in (nb[int(v)]*2)[:2]] for v in I]);E=P[I].copy()
    for _ in range(k):E=E*.5+.25*(E[NB[:,0]]+E[NB[:,1]])
    r2=f.Around(len(P),D['T'],False);X=np.zeros_like(P);X[I]=E-P[I];X0=X[I]
    for _ in range(wide):X=r2.smooth(X,1);X[I]=X0
    return P+X
if kind=='top':
    R=f.load('rest_shirt');T=R['T'];P=R['P'].copy();piece=R['piece'];S0=RT['P'];sf=f.Surface(S0,RT['T']);tr=np.zeros(len(P),bool);tr[np.unique(T[piece==0])]=True
    _,F,Bc,_,_=sf.near(P);way=sf.take(FT['shirt']-S0,F,Bc);Ws=R['Wg'].copy();Wt=sf.take(std('fit_strong')['Ws'],F,Bc);hole=np.intersect1d(np.where(tr)[0],np.unique(T[piece!=0]));d=np.sqrt(((P[:,None]-P[hole][None])**2).sum(2).min(1)) if len(hole) else np.full(len(P),9.);P0=P.copy()
    near=np.where(tr,1.,sst(.10,.02,d))[:,None];off=float(np.sqrt(((sf.near(P)[0]-P)**2).sum(1)).max());SAME=off<.004;near=np.ones_like(near) if SAME else near   # cut out of the T-shirt itself: every point has its place there
    Wt/=Wt.sum(1,keepdims=True)
    # the hand does not pull at the cuff
    for s in('_l','_r'):
        j=[i for i,x in enumerate(n) if x.endswith(s) and any(q in x for q in fing)];k=f.bone('lowerarm_twist2'+s);Ws[:,k]+=Ws[:,j].sum(1);Ws[:,j]=0
    Ws=Ws*(1-near)+Wt*near;P=P+way*np.where(tr[:,None],1,near)
    K=dict(np.load(STD+'figure.npz'));gl=K['pid']==3;tg=K['T'][gl[K['T'][:,0]]].astype(int);gP=K['P_'+b].astype(float)
    bt=B['T'][((su(W,*fing)<.4)&(su(W,'head')<.4)&(su(W,'thigh','calf')<.5))[B['T']].all(1)];under=f.Surface(*f.join((B['P'],bt),(gP,tg)))
    room=np.full(len(P),.0045);BARE=bool(tr.all());print(b,'farthest from the T-shirt at rest, mm',round(off*1e3,1))
    for s,x in(('_l',1),('_r',-1)) if not(BARE or SAME) else():
        A,E,H=(G[q+s] for q in('upperarm','lowerarm','hand'));L1,L2=np.linalg.norm(E-A),np.linalg.norm(H-E);u,v=(E-A)/L1,(H-E)/L2
        # the middle of the arm as one soft line, S metres along it. it must turn no sharper than the sleeve is thick, or the cloth inside the elbow folds over
        S_=np.linspace(-.12,L1+L2+.03,240);C=np.where(S_[:,None]<L1,A+u*S_[:,None],E+v*(S_[:,None]-L1))
        for _ in range(900):C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
        t=f.unit(np.gradient(C,axis=0));ref=np.array([0,-1.,0]);e1=f.unit(ref-t*(t@ref)[:,None]);e2=np.cross(t,e1)*x
        def lay(X):                                                 # along, round, away
            j=np.sqrt(((X[:,None]-C[None])**2).sum(2)).argmin(1);r=X-C[j];return S_[j]+(r*t[j]).sum(1),np.arctan2((r*e2[j]).sum(1),(r*e1[j]).sum(1)),np.linalg.norm(r-t[j]*(r*t[j]).sum(1)[:,None],axis=1)
        def back(a,o,r):
            g=lambda Q:np.stack([np.interp(a,S_,Q[:,k]) for k in range(3)],1);c,p,q=g(C),f.unit(g(e1)),f.unit(g(e2));over=np.clip(a-S_[-1],0,1)[:,None];return c+over*t[-1]+p*(np.cos(o)*r)[:,None]+q*(np.sin(o)*r)[:,None]
        m=np.where(~tr&(P0[:,0]*x>0))[0];a,o,r=lay(P[m]);cu=np.isin(m,rim(R,'sleeve'));end=L1+L2*.90;a0=np.median(a[cu]);a=a+sst(.10,a0,a)*(end-a0);print(b,'sleeve',s,'was so long',round(a0-L1,3),'on a forearm of',round(L2,3))
        # how wide the arm is, glove and all: rows of 1 cm along, 48 round
        own=su(W[:,:],'arm')*0+W[:,[i for i,q in enumerate(n) if q.endswith(s) and('arm' in q)]].sum(1);bi=np.where((own>.5))[0];ab,ob,rb=lay(B['P'][bi]);ig=np.unique(tg);ig=ig[gP[ig][:,0]*x>0];ag,og,rg=lay(gP[ig]);k=ag<L1+L2*.95;ab,ob,rb=(np.concatenate(q) for q in((ab,ag[k]),(ob,og[k]),(rb,rg[k])))
        N=48;Z=np.arange(.0,L1+L2,.01);M=np.zeros((len(Z),N));i=np.round(ab/.01).astype(int);j=np.floor((ob/(2*np.pi)+1)*N).astype(int)%N;ok=(i>=0)&(i<len(Z));np.maximum.at(M,(i[ok],j[ok]),rb[ok])
        for _ in range(12):M=np.where(M>0,M,np.maximum.reduce([np.roll(M,1,1),np.roll(M,-1,1),np.r_[M[:1],M[:-1]],np.r_[M[1:],M[-1:]]]))
        # cloth spans what goes in: along the arm it falls by no more than so much each centimetre, round it corners go
        Q=M.copy();fall=.0011
        for a_ in range(1,len(Z)):Q[a_]=np.maximum(Q[a_],Q[a_-1]-fall-.0012*float(sst(L1+L2*.45,L1+L2*.8,Z[a_])))
        for a_ in range(len(Z)-2,-1,-1):Q[a_]=np.maximum(Q[a_],Q[a_+1]-.0016)
        for _ in range(6):Q=.5*Q+.25*(np.roll(Q,1,1)+np.roll(Q,-1,1));Q[1:-1]=.5*Q[1:-1]+.25*(Q[:-2]+Q[2:])
        Q=np.maximum(Q,M)
        def wide(a,o):
            p=np.clip(a/.01,0,len(Z)-1.001);q=(o/(2*np.pi)+1)*N-.5;i,j=p.astype(int),np.floor(q).astype(int);fi,fj=p-i,q-j;g=lambda i,j:Q[i,j%N];return(1-fi)*((1-fj)*g(i,j)+fj*g(i,j+1))+fi*((1-fj)*g(i+1,j)+fj*g(i+1,j+1))
        fo=(a-L1)/L2;ease=.0070+.0035*sst(.05,.20,a)-.0085*sst(.62,.86,fo)+.004*np.exp(-((fo-.70)/.10)**2);low=np.clip(-(np.cos(o)*np.interp(a,S_,e1[:,2])+np.sin(o)*np.interp(a,S_,e2[:,2])),0,1);ease=ease+.006*low*sst(.95,.75,fo)*sst(.02,.12,a)
        rr=f.Around(len(P),T,False);full=np.zeros(len(P));full[m]=r;fine=(full-rr.smooth(full[:,None],25)[:,0])[m]*sst(.05,.12,d[m]);w=sst(.015,.095,d[m]);new=wide(a,o)+ease+.5*np.clip(fine,-.006,.006);P[m]=back(a,o,r*(1-w)+new*w);room[m]=.0045+.003*w*sst(.95,.80,fo);print('   sleeve radius, cm: at the armhole',(r[d[m]<.02].mean()*100).round(1),'at the cuff',(new[cu].mean()*100).round(1))
    if BARE:                                                        # a tank top: as the T-shirt, but its armholes and straps lie on the skin
        I=rim(R,'arm');da=np.sqrt(((P[:,None]-P[I][None])**2).sum(2).min(1));N_=rim(R,'neck');dk=np.sqrt(((P[:,None]-P[N_][None])**2).sum(2).min(1));r2=f.Around(len(P),T,False);d0=under.front(P)[0];print(b,'armhole off the skin, mm: before',(np.percentile(d0[I],[5,50,95])*1e3).round(1),'neck',(np.percentile(d0[N_],[5,50,95])*1e3).round(1))
        for _ in range(6):
            q,N,_=under.front(P);w=np.maximum(sst(.050,.0,da),sst(.045,.0,dk));P=P-r2.smooth((N*(np.clip(q-.0035,-.02,.05)*w)[:,None]),4)*.6
        P=even(P,R,I,14,40);P=even(P,R,N_,10,40);P=f.fit(P,T,under,np.full(len(P),.0032),12,3);q=under.front(P)[0];print('   after',(np.percentile(q[I],[0,5,50,95])*1e3).round(1),'neck',(np.percentile(q[N_],[0,5,50,95])*1e3).round(1),'all, least',round(float(q.min()*1e3),1))
        sb=f.Surface(B['P'],bt);_,F2,B2,_,_=sb.near(P);k=np.maximum(sst(.055,.004,da),sst(.045,.004,dk))[:,None]*.9;Ws=Ws*(1-k)+sb.take(W,F2,B2)*k;Ws=r2.smooth(Ws,3);Ws/=Ws.sum(1,keepdims=True)   # the edges go with the skin under them
        f.save('fit_'+b,shirt=P,pants=FT['pants'],Ws=Ws);f.save('show_'+b,SP=P,ST=T,PP=FT['pants'],PT=RJ['T'],GP=gP,GT=tg);sys.exit()
    if SAME and not BARE:                                           # the button shirt: stiffer cloth, its sleeves stand off a little more
        c=rim(R,'sleeve');da=np.sqrt(((P[:,None]-P[c][None])**2).sum(2).min(1));sl=~tr;r2=f.Around(len(P),T,False);k=r2.smooth(np.where(sl,sst(.16,.0,da),0)[:,None],10)*np.where(sl,1,0)[:,None];P=P+f.normals(P,T)*k*.0085;P=even(P,R,c,20,30);P=even(P,R,rim(R,'neck'),4,20);I=rim(R,'neck');dk=np.sqrt(((P[:,None]-P[I][None])**2).sum(2).min(1))
        for _ in range(5):
            q,N,_=under.front(P);P=P-r2.smooth((N*(np.clip(q-.0060,-.02,.05)*sst(.05,.0,dk))[:,None]),4)*.6   # the neck lies nearer to him, the collar goes on top
        P=f.fit(P,T,under,np.full(len(P),.0042),12,3);Ws/=Ws.sum(1,keepdims=True);f.save('fit_'+b,shirt=P,pants=FT['pants'],Ws=Ws);f.save('show_'+b,SP=P,ST=T,PP=FT['pants'],PT=RJ['T'],GP=gP,GT=tg);sys.exit()
    r2=f.Around(len(P),T,False);k=np.where(tr,0,1.)[:,None];k=r2.smooth(k,4)*k;P=P+k*(r2.smooth(P,10)-P);P=even(P,R,rim(R,'sleeve'),10,40)
    X=f.fit(P,T,under,np.where(tr,.0,room),14,4);P=np.where(tr[:,None],P,X);Ws/=Ws.sum(1,keepdims=True)
    if 'neck_open' in [str(q) for q in R['rims']]:                  # a shirt to button up, with long sleeves: the neck lies nearer to him, for the collar goes on top. its cuffs are closed round the wrist, the sleeve hangs over them a little
        from sets import SETS
        I=rim(R,'neck');dk=np.sqrt(((P[:,None]-P[I][None])**2).sum(2).min(1));r2=f.Around(len(P),T,False);P=even(P,R,I,4,20)
        for _ in range(5):q,N,_=under.front(P);P=P-r2.smooth((N*(np.clip(q-.0060,-.02,.05)*sst(.05,.0,dk))[:,None]),4)*.6
        y=np.zeros(len(P));y[T.ravel()]=(1-R['uv'][R['tuv'].ravel(),1])*2048;up_=np.where(tr,9.,(SETS['BUTTONLONG']['cuff']-y)*1.05e-3);N=f.normals(P,T);P=P+r2.smooth(N*np.where(tr,0,.0018*sst(.0,.06,up_)+.0050*np.where(up_>0,np.exp(-((up_-.030)/.026)**2),0))[:,None],3)
        arms=f.Surface(*f.join((B['P'],B['T'][(su(W,'arm','hand')>.5)[B['T']].all(1)]),(gP,tg)));inw=sst(.010,-.008,up_)
        for _ in range(5):e,M_,_=arms.front(P);P=P-r2.smooth(M_*(np.clip(e-.0062,-.02,.04)*inw)[:,None],2)*.7
        P=even(P,R,rim(R,'sleeve'),12,12);P=f.fit(P,T,under,np.full(len(P),.0042),12,3);print(b,'cuff to the wrist, mm',(np.percentile(arms.front(P[~tr&(up_<-.01)])[0],[5,50,95])*1e3).round(1))
    if 'neck_hood' in [str(q) for q in R['rims']]:                  # a hoodie: thick cloth that stands off everywhere, a band round the hips and cuffs that sit close, and the cloth hangs over both
        from sets import SETS
        y=np.zeros(len(P));y[T.ravel()]=(1-R['uv'][R['tuv'].ravel(),1])*2048;fr=y>1000;bf,bb=SETS['HOODIE']['band'];up_=np.where(tr,np.where(fr,bf-y,y-bb),SETS['HOODIE']['cuff']-y)*1.05e-3   # metres over the seam of band or cuff, below it less than 0
        nk=rim(R,'neck');dn=np.sqrt(((P[:,None]-P[nk][None])**2).sum(2).min(1));N=f.normals(P,T);r2=f.Around(len(P),T,False)
        add=np.where(tr,.0035,.0042)*sst(.0,.05,dn)+np.where(tr,.011,.0065)*np.where(up_>0,np.exp(-((up_-.040)/.034)**2),0)*np.where(tr,1,.8);P=P+r2.smooth(N*add[:,None],3)
        J_=f.Surface(FT['pants'],RJ['T']);arms=f.Surface(*f.join((B['P'],B['T'][(su(W,'arm','hand')>.5)[B['T']].all(1)]),(gP,tg)));inw=sst(.012,-.010,up_)
        for _ in range(5):                                          # drawn in to the trousers and to the wrist
            d,N_,_=J_.front(P);e,M_,_=arms.front(P);w=np.where(tr,inw,0);v=np.where(tr,0,inw);P=P-r2.smooth(N_*(np.clip(d-.0085,-.02,.06)*w)[:,None]+M_*(np.clip(e-.0055,-.02,.04)*v)[:,None],2)*.7
        P=even(P,R,rim(R,'hem'),24,12);P=even(P,R,rim(R,'sleeve'),12,12);both=f.Surface(*f.join((under.P,under.T),(FT['pants'],RJ['T'][(FT['pants'][RJ['T']][:,:,2]>.70).all(1)])));P=f.fit(P,T,both,np.where(up_<.01,.0055,.0070),10,3)
        print(b,'band: gap to the trousers, mm',(np.percentile(J_.front(P[tr&(up_<-.01)])[0],[5,50,95])*1e3).round(1),'cuff to the wrist',(np.percentile(arms.front(P[~tr&(up_<-.01)])[0],[5,50,95])*1e3).round(1))
    f.save('fit_'+b,shirt=P,pants=FT['pants'],Ws=Ws);f.save('show_'+b,SP=P,ST=T,PP=FT['pants'],PT=RJ['T'],GP=gP,GT=tg)
else:
    R=f.load('rest_pants');T=R['T'];JT=RJ['T'];P=R['P'].copy();P[:,2]+=(.018+float(dict(q.split('=') for q in f.args()[2:]).get('up',0)))*sst(.75,.50,P[:,2])
    j0=std('fit_strong')['pants'];sj=f.Surface(j0,JT);sr=f.Surface(RJ['P'],JT);_,F,Bc,_,_=sr.near(P);Wj=sr.take(RJ['Wg'],F,Bc);P=P+(sr.take(j0-RJ['P'],F,Bc)*[1,1,1.])*sst(.60,.80,P[:,2])[:,None]
    r=f.Around(len(P),T,False)
    if b!='strong':S=f.load('fit_strong')['pants'];_,F2,B2,_,_=sj.near(S);P=S+r.smooth(sj.take(FT['pants']-j0,F2,B2),20)
    legs=(su(W,'arm',*fing)<.3)&(su(W,'foot','ball')<.5)&(B['P'][:,2]<1.12)&(B['P'][:,2]>.30);under=f.Surface(B['P'],B['T'][legs[B['T']].all(1)]);z=P[:,2]
    room=np.where(z>.72,-1,.0045+.010*sst(.74,.52,z))              # further up the jeans say where the cloth lies, not the body: they are drawn in under the shirt
    if b=='strong':                                                 # a loose leg: it goes straight down from the widest place of the thigh
        c=np.sign(P[:,0]);ax=np.stack([c*np.interp(z,[.45,.60,.75],[.160,.140,.118]),np.interp(z,[.45,.60,.75],[-.012,-.030,-.040]),z],1);P=P+(P-ax)*[1,1,0]*(.10*sst(.80,.52,z))[:,None]
    P=f.fit(P,T,under,room,24);P=P+.5*(f.Around(len(P),T).smooth(P,3)-P)
    # from 0.66 m up never outside the jeans
    jb=f.Surface(FT['pants'],JT)
    for _ in range(4):
        q,N,_=jb.front(P);need=np.clip(q+.0006,0,.06)*sst(.62,.68,P[:,2]);P=P-r.smooth(N*need[:,None],3)*.6-N*need[:,None]*.5
    P=even(P,R,rim(R,'cuff'),16);X=f.fit(P,T,under,np.where(z>.70,-1,.006),10,3);P=X
    q,N,_=jb.front(P);k=P[:,2]>.67;print(b,'farthest outside the jeans above 0.67 m, mm',round(float(q[k].max()*1e3),1));P=P-N*(np.clip(q,0,.02)*sst(.64,.67,P[:,2]))[:,None]
    # weights: as the jeans further up, the thigh alone below: the calf does not pull at the hem
    Wp=R['Wg'].copy()
    for s in('_l','_r'):Wp[:,f.bone('thigh'+s)]+=Wp[:,f.bone('calf'+s)];Wp[:,f.bone('calf'+s)]=0
    k=sst(.58,.68,z)[:,None];Wp=Wp*(1-k)+Wj*k;Wp/=Wp.sum(1,keepdims=True);r2=f.Around(len(P),T,False);Wp=r2.smooth(Wp,4)
    f.save('fit_'+b,shirt=FT['shirt'],pants=P,Ws=FT['Ws'],Wp=Wp if b=='strong' else f.load('fit_strong')['Wp']);f.save('show_'+b,SP=FT['shirt'],ST=RT['T'],PP=P,PT=T)
