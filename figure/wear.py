# Fits the clothes to one body: trousers over legs and shoes, the shirt over body and trousers. A point is only moved as far as it must go to have its room in front of what is under it, and its neighbours go along softly, so that the cut of the source and its soft folds stay.
# blender ... -P wear.py -- <build> [shoe]     strong first, slim and heavy start from it. WORK/body_*.npz, rest_*.npz -> WORK/fit_<build>.npz (shirt, pants: places of the points of rest_*.npz; what they rest on)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np
from mathutils.kdtree import KDTree
A=f.args();b=A[0];shoe=A[1] if len(A)>1 else 'skate_pair_light.glb';sst=f.sst
B=f.load('body_'+b);BS=f.load('body_strong');SH=f.load('rest_shirt');PA=f.load('rest_pants');W=B['Wg'];n=f.BONES
arm=W[:,[i for i,x in enumerate(n) if 'arm' in x or 'hand' in x or any(q in x for q in('index','middle','ring','pinky','thumb'))]].sum(1);head=W[:,f.bone('head')];leg=W[:,[i for i,x in enumerate(n) if any(q in x for q in('thigh','calf'))]].sum(1);foot=W[:,[i for i,x in enumerate(n) if 'foot' in x or 'ball' in x]].sum(1)
def some(ok,P=None):                                                # the triangles all of whose points are in it
    T=B['T'];T=T[ok[T].all(1)];return (B['P'] if P is None else P),T
hand=W[:,[i for i,x in enumerate(n) if 'hand' in x or any(q in x for q in('index','middle','ring','pinky','thumb'))]].sum(1)
def field(P,Wg,D,k=30,sm=None):                                     # what the body near by does, D for each point of the strong one
    g=lambda W:np.stack([W[:,[i for i,x in enumerate(n) if any(q in x for q in s) and (not e or x.endswith(e))]].sum(1) for s,e in((('pelvis','spine','clav','neck'),''),(('arm','hand'),'_l'),(('arm','hand'),'_r'),(('thigh','calf','foot','ball'),'_l'),(('thigh','calf','foot','ball'),'_r'))],1)
    a,c=g(Wg),g(BS['Wg']);o=np.zeros_like(P);w=np.zeros(len(P));m=c.argmax(1)
    for j in range(5):
        i=np.where(m==j)[0][::3];kd=KDTree(len(i));[kd.insert(BS['P'][q],z) for z,q in enumerate(i)];kd.balance()
        for v in np.where(a[:,j]>.02)[0]:
            l=kd.find_n(P[v],k);d=np.array([x[2] for x in l]);s=max(d[0]*.6,.022);y=np.exp(-(d**2-d[0]**2)/(2*s*s));o[v]+=a[v,j]*(y[:,None]*D[i[[x[1] for x in l]]]).sum(0)/y.sum();w[v]+=a[v,j]
    return o/np.maximum(w,1e-6)[:,None]
# ---------- trousers
SHOE=[(p,t) for _,_,_,p,_,t in f.shoe(shoe)];SL=f.join(*SHOE);SP,ST=f.join(SL,f.mirror(*SL)) if SL[0][:,0].min()>.05 else SL
legs=some((arm<.3)&(head<.3)&(foot<.7)&(B['P'][:,2]<1.12)&(B['P'][:,2]>.085)&(BS['P'][:,2]>.085));P=PA['P'].copy();z=P[:,2]
# as long as it takes to lie on the shoe: 26 mm come off between knee and hem
P[:,2]+=.026*sst(.34,.03,z)
if b!='strong':
    D=B['P']-BS['P'];r=f.Around(len(P),PA['T'],False);S=f.load('fit_strong')['pants'];P=S+r.smooth(field(PA['P'],PA['Wg'],D),25)
under=f.Surface(*f.join(legs,(SP,ST)));z=P[:,2]
room=np.where(z>.90,.0045,.0045+.005*sst(.90,.70,z)+.003*sst(.45,.25,z));room=np.where(z<.13,.004,room);print(b,'trousers');P=f.fit(P,PA['T'],under,room);r=f.Around(len(P),PA['T']);P=P+.5*(r.smooth(P,2)-P);pants=P
# ---------- shirt: over the body and the trousers. the trunk of our joints is shorter than that of the source: given back at the hem
LONGER=.062
trunk=some((head<.4)&(hand<.05)&(leg<.75)&(B['P'][:,2]>.80));P=SH['P'].copy();P[:,2]-=LONGER*sst(1.27,.93,P[:,2])*(1-np.clip(SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r')]].sum(1)*2,0,1));PT=PA['T'];PT=PT[(pants[PT][:,:,2]>.72).all(1)]
if b!='strong':
    D=B['P']-BS['P'];r=f.Around(len(P),SH['T'],False);S=f.load('fit_strong')['shirt'];P=S+r.smooth(field(SH['P'],SH['Wg'],D),40)
hem=np.where(SH['rim']==[str(x) for x in SH['rims']].index('hem'))[0];ro=lambda P:np.arctan2(P[:,0],-(P[:,1]+.03))
def level(P):                                                       # the source hangs 3 cm lower on one side: both sides alike, one soft line all round
    a=ro(P[hem]);A=np.stack([np.ones(len(a)),np.cos(a),np.cos(2*a)],1);c=np.linalg.lstsq(A,P[hem,2],rcond=None)[0];o=np.argsort(a);way=A@c-P[hem,2];d=np.interp(ro(P),a[o],way[o],period=2*np.pi);print('   hem, mm up or down at most',round(float(np.abs(way).max()*1e3)));Q=P.copy();Q[:,2]+=d*sst(1.12,.90,P[:,2])*(1-np.clip(SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r')]].sum(1)*3,0,1));return Q
if b=='strong':P=level(P)
under=f.Surface(*f.join(trunk,(pants,PT)));up=SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r'),f.bone('lowerarm_l'),f.bone('lowerarm_r')]].sum(1);z=P[:,2]
al=(np.abs(P[:,0])-.198)*.657-(z-1.387)*.754                        # metres down the sleeve
room=.0055+.012*sst(1.22,1.0,z)*(1-up)+.004*sst(1.0,.90,z)*(1-up)+.008*sst(.06,.17,al)*np.clip(up*1.5,0,1);print(b,'shirt');P=f.fit(P,SH['T'],under,room);r=f.Around(len(P),SH['T']);P=P+.6*(r.smooth(P,3)-P);
# the edge itself runs round without corners, and what is above it goes with it
rims=np.where(SH['rim']>=0)[0];rims=rims[np.array([str(SH['rims'][k])!='neck' for k in SH['rim'][rims]])]
E=P[rims].copy();e=np.array(r.b);ir=np.zeros(len(P),bool);ir[rims]=True;e=e[ir[e[:,0]]&ir[e[:,1]]];nb=[[] for _ in range(len(P))]
for i,j in e:nb[i].append(j);nb[j].append(i)
at={int(v):i for i,v in enumerate(rims)};NB=np.array([[at[int(q)] for q in (nb[v]+nb[v])[:2]] for v in rims])
for _ in range(24 if b=='heavy' else 12):E=E*.5+.25*(E[NB[:,0]]+E[NB[:,1]])
r2=f.Around(len(P),SH['T'],False);D=np.zeros_like(P);D[rims]=E-P[rims];D0=D[rims]
for _ in range(60):D=r2.smooth(D,1);D[rims]=D0
P=P+D;d,N,_=under.front(P);P+=N*np.clip(.004-d,0,.02)[:,None]
# below the waist the shirt goes with the bones of what it lies on. so it stays on top of a raised thigh in every posture, not only in those it was settled in
if b=='strong':
    Ws=SH['Wg'].copy();sf=f.Surface(*f.join((pants,PA['T'])));_,F,Bc,_,_=sf.near(P);Wu=sf.take(PA['Wg'],F,Bc);k=sst(1.02,.90,SH['P'][:,2]-0*P[:,2])[:,None]*(1-np.clip(up*3,0,1))[:,None];Ws=Ws*(1-k)+Wu*k;r2=f.Around(len(P),SH['T'],False);Wm=r2.smooth(Ws,60);k2=sst(1.12,.98,SH['P'][:,2])[:,None]*(1-np.clip(up*3,0,1))[:,None];Ws=Ws*(1-k2)+Wm*k2;Ws/=Ws.sum(1,keepdims=True)
else:Ws=f.load('fit_strong')['Ws']
# the trousers end a hand above the hem and lie well inside there: nothing of them can come through
a=ro(P[hem]);o=np.argsort(a);z=pants[:,2]-np.interp(ro(pants),a[o],P[hem,2][o],period=2*np.pi);hold=.022*sst(.004,.042,z);pants=pants-f.normals(pants,PA['T'])*hold[:,None]
f.save('fit_'+b,shirt=P,pants=pants,Ws=Ws,under=under.P,underT=under.T);f.save('show_'+b,SP=P,ST=SH['T'],PP=pants,PT=PA['T'],FP=SP,FT=ST)
