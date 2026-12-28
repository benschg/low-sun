# The shirt in each of the postures kept with the figure.
# blender ... -P settle.py -- <build> base     before the simulation: pushes the shirt clear of trousers and body in each posture and runs the hem round without corners -> WORK/base_<build>.npz (the way of each point from its place at rest)
# blender ... -P settle.py -- <build>          after it: takes what the simulation left (drape.py), keeps the low, wide part, sees to it that nothing comes through -> WORK/folds_<build>.npz and .f32: one list for each shape, metres at rest, for all points of shirt and trousers
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
from cloth import shirt,pants,fits,glove,LONG
A=f.args();b=A[0];BASE='base' in A;F=fits[b];S,Q=F['shirt'],F['pants'];B=f.load('body_'+b);R=f.load('rest_shirt');T=R['T'];PT=f.load('rest_pants');n=f.BONES;W=B['Wg'];z=B['P'][:,2]
su=lambda W,*q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1)
ok=(su(W,'head')<.4)&(su(W,'hand','index','middle','ring','pinky','thumb',*(() if LONG else ('lowerarm',)))<.05)&(su(W,'thigh','calf')<.75)&(z>.80);BT=B['T'][ok[B['T']].all(1)];wb=f.four(W);wp=f.four(pants.W);ws=f.four(shirt.W);o={};rest=np.concatenate([shirt.full(S),pants.full(Q)])
HP,HT,hw=glove(b) if LONG else (None,)*3;up=su(shirt.W,'upperarm','lowerarm');HOOD='neck_hood' in shirt.rims;DEEP=dict(strong=.58,slim=.60,heavy=.42)[b];SOFT=dict(ward=4,tuck=10,toe=10,heel=10,loose=8)   # how often it is smoothed: what belongs to one posture stays shallow and wide
sl=(f.sst(.25,.6,up) if LONG else up*0)[:,None]
hem=np.where(R['rim']==[str(x) for x in R['rims']].index('hem'))[0];r=f.Around(len(S),T);r2=f.Around(len(S),T,False);at={int(v):i for i,v in enumerate(hem)};nb=[[] for _ in hem]
for i,j in r.b:
    if int(i) in at and int(j) in at:nb[at[int(i)]].append(at[int(j)]);nb[at[int(j)]].append(at[int(i)])
nb=np.array([(q+q)[:2] for q in nb])
def rounded(X,k):                                                   # the hem without corners, and what is above it goes along
    E=X[hem].copy()
    for _ in range(k):E=.5*E+.25*(E[nb[:,0]]+E[nb[:,1]])
    D=np.zeros_like(X);D[hem]=E-X[hem]
    for _ in range(90):D=r2.smooth(D,1);D[hem]=E-X[hem]
    return X+D
EDGE=np.where(np.isin(R['rim'],[i for i,x in enumerate(R['rims']) if str(x) in('arm_l','arm_r','neck_open') or (str(x)=='neck' and 'arm_l' in [str(q) for q in R['rims']])]))[0]   # neck and armholes of a tank top, the open neck of a button shirt
def even(X,k):                                                      # those edges without waves, and the cloth beside them goes along
    if not len(EDGE):return X
    E=r.smooth(X,k);D=np.zeros_like(X);D[EDGE]=(E-X)[EDGE]
    for _ in range(12):D=r2.smooth(D,1);D[EDGE]=(E-X)[EDGE]
    return X+D
above=np.sqrt(((S[:,None]-S[hem][None])**2).sum(2).min(1));LIFT=dict(strong=(.06,.01),slim=(.05,0),heavy=(.05,.14))  # metres: all of the front, and more of it in the middle, where the belly sits between the thighs
def slid(lift,mid):                                                     # the shirt at rest, its front gathered upwards along itself
    front=f.sst(.03,-.07,S[:,1]);h0=S[hem][:,2].mean();t=np.clip((S[:,2]-h0)/max(.34,3.2*(lift+mid)),0,1);dz=(lift+mid*f.sst(.19,.07,np.abs(S[:,0])))*front*(1-t)**2*(1-up).clip(0,1);X=S+np.c_[dz*0,dz*0,dz];sf=f.Surface(S,T);Y=sf.near(X)[0];return S+r2.smooth(Y-S,6)
old=dict(np.load(f'{f.WORK}base_{b}.npz')) if not BASE and os.path.exists(f'{f.WORK}base_{b}.npz') else {}
for k in('ward','tuck','toe','heel','loose'):
    J=json.load(open(f'{f.WORK}pose_{k}_{b}.json')) if k!='loose' else [[1,0,0,0,0,0,0]]*len(n);p=lambda X,w:f.skin(X,*w,J);Y,Z=p(Q,wp),p(B['P'],wb);keep=(Q[PT['T']][:,:,2]>.55).all(1);under=f.Surface(*f.join((Z,BT),(Y,PT['T'][keep]),*([(f.skin(HP,*hw,J),HT)] if LONG else [])));dr=f'{f.WORK}drape_{b}_{k}.npz';print(b,k)
    if BASE:
        V=p(S,ws)
        if k in('tuck','toe','heel'):                               # (heavy, toe slide: only the middle, at the side his belly hangs over the hem.) in a crouch the front of the hem slides up over the thighs instead of being pinched between them; and at the hip it stays near the trousers
            V=p(slid(*((0,.19) if b=='heavy' and k=='toe' else (LIFT[b][0],LIFT[b][1]*(.45 if k=='heel' else 1)))),ws)
            for _ in range(4):
                d,N_,_=under.front(V);V=V-r2.smooth((N_*np.clip(d-(.009 if HOOD else .016),0,.05)[:,None])*(.7*f.sst(.20,.04,above))[:,None],8)
            if b=='heavy':                                          # what was pushed together under his belly would lie folded over itself: pulled straight between belly and hem
                m=(f.sst(.30,.16,above)*f.sst(.02,-.06,S[:,1])*(1-up).clip(0,1))[:,None]
                for _ in range(8):V=V+m*(r2.smooth(V,12)-V);V=f.fit(V,T,under,np.where(up>.4,.004,.006),4,3)
            for i in(30,20,10):V=rounded(f.fit(V,T,under,np.where(up>.4,.004,.006),12,4),i)
        V=f.fit(V,T,under,np.where(up>.4,.004,.006),8,3);V=f.fit(even(V,12),T,under,np.full(len(V),.004),6,3) if len(EDGE) else V;o[k]=(f.unskin(V,*ws,J)-S).astype(np.float32);continue
    more=np.zeros_like(S)
    if b=='heavy':back=f.sst(-.03,.05,S[:,1])*(1-up).clip(0,1);t=np.clip((S[:,2]-S[hem][:,2].mean())/.30,0,1);more[:,2]=-.028*back*(1-t)**2   # his back is long: 28 mm more of the shirt there, or the waistband shows when he bends
    if not os.path.exists(dr):D=old[k]
    elif k in('ward','loose'):
        g=np.load(dr)['D'];D=r.smooth(g,SOFT[k],.5)
        if LONG:D=D+(r.smooth(g,2,.5)-D)*sl                          # a long sleeve lies in more and deeper folds than the front of a shirt
        if k=='ward':w=r2.smooth(D,45);D=w+(D-w)*(DEEP+(1.15-DEEP)*sl)                 # the sun of the wardrobe stands low and grazes his front: folds as deep as they come throw shadows like smudges
    else:                                                           # crouching: his shape is the one that was pushed clear, of the simulation only the folds: what is left of it without its wide part. nothing where cloth was caught between two parts of him and stretched
        X=np.load(dr)['X'];g=np.load(dr)['D'];e,_,_=f.edges(T);q=np.abs(np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)/np.linalg.norm(S[e[:,0]]-S[e[:,1]],axis=1)-1);m=np.zeros(len(S));np.maximum.at(m,e[:,0],q);np.maximum.at(m,e[:,1],q);w=np.exp(-(r2.smooth(m,6)/(.28+.30*sl[:,0]))**2);w=r2.smooth(np.minimum(w,r2.smooth(w,10)),8)
        fo=r2.smooth(g,SOFT[k]);fo=fo+(1.5*r2.smooth(g,4)-fo)*sl-r2.smooth(g,110)*(1+.5*sl);l=np.linalg.norm(fo,axis=1,keepdims=True);h=.014+.004*sl;fo=r2.smooth(fo*np.tanh(l/h)*h/np.maximum(l,1e-6),4);fo=fo*(1+(.35 if b!='slim' else -.45)*sl);print('   folds kept on',round(float(w.mean()*100)),'% of the cloth, mean height mm',round(float((np.linalg.norm(fo,axis=1)*w).mean()*1e3),1));much=min(1,.085/np.linalg.norm(g,axis=1).mean());D=old[k]+fo*w[:,None]*much   # (slim: on a thin arm deep folds would wring the sleeve.) the farther the whole shirt has slipped in the simulation, the less of it
    V=p(S+D+more,ws)
    V=f.fit(V,T,under,np.where(up>.4,.003,.004)+(.009*f.sst(.14,.03,above) if k in('toe','heel') else 0),14,2)   # in the slides he moves on a little while he holds them: more room at the hem, or a thigh cuts through it and leaves a corner
    if len(EDGE):
        for q_ in(20,10,5):V=f.fit(even(V,q_),T,under,np.full(len(V),.0032),6,2)
    D=f.unskin(V,*ws,J)-S;print('   farthest from its place at rest, mm',round(float(np.linalg.norm(D,axis=1).max()*1e3)));o[k]=(np.concatenate([shirt.full(S+D),pants.full(Q)])-rest).astype(np.float32)
if BASE:f.save('base_'+b,**o)
else:
    o['stand']=o['ward'];f.save('folds_'+b,**o)                     # he stands in the wardrobe as he does on the board
    for k in('tuck','stand','toe','heel','loose'):o[k].tofile(f'{f.WORK}folds_{b}_{k}.f32')
