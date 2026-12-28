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
room=np.where(z>.90,.0045,.0045+.005*sst(.90,.70,z)+.003*sst(.45,.25,z));room=np.where(z<.13,.004,room)
# a relaxed cut: more room at the seat and round the thighs, not between them
N0=f.normals(P,PA['T']);inner=np.clip(-N0[:,0]*np.sign(P[:,0])*1.6,0,1);room=room+(1-inner)*(.010*sst(.52,.66,z)*sst(.90,.76,z)+.006*sst(.16,.26,z)*sst(.62,.46,z))+.008*sst(.80,.88,z)*sst(1.0,.93,z)*np.clip(N0[:,1],0,1);print(b,'trousers');P=f.fit(P,PA['T'],under,room);r=f.Around(len(P),PA['T']);P=P+.5*(r.smooth(P,2)-P)
if b=='heavy':                                                      # thicker legs, other creases below the knee: those of the source go, a few broad ones of his own come
    k=sst(.52,.42,P[:,2])*sst(.075,.11,P[:,2]);P=P+(r.smooth(P,24)-P)*k[:,None]*.85;N0=f.normals(P,PA['T']);z=P[:,2];s=np.sign(P[:,0]);a=np.arctan2(P[:,1]+.02,(P[:,0]-s*(.198-.12*(z-.07)))*s);g=np.sin(2*np.pi*z/.071+1.4*np.sin(a+.8+s*.5)+s*1.1)*(.55+.45*np.sin(a*1+2.2+s))+.6*np.sin(2*np.pi*z/.112+1.1*np.sin(a-1.5*s)+.4);P+=N0*(.0042*g*k*sst(.46,.24,z))[:,None];d,N,_=under.front(P);P+=N*np.clip(.004-d,0,.02)[:,None]
pants=P
# ---------- shirt: over the body and the trousers. the trunk of our joints is shorter than that of the source: given back at the hem
LONGER=.062
trunk=some((head<.4)&(hand<.05)&(leg<.75)&(B['P'][:,2]>.80));P=SH['P'].copy();P[:,2]-=LONGER*sst(1.27,.93,P[:,2])*(1-np.clip(SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r')]].sum(1)*2,0,1));PT=PA['T'];PT=PT[(pants[PT][:,:,2]>.72).all(1)]
if b!='strong':
    D=B['P']-BS['P'];r=f.Around(len(P),SH['T'],False);S=f.load('fit_strong')['shirt'];P=S+r.smooth(field(SH['P'],SH['Wg'],D),40)
hem=np.where(SH['rim']==[str(x) for x in SH['rims']].index('hem'))[0];ro=lambda P:np.arctan2(P[:,0],-(P[:,1]+.03))
def level(P):                                                       # the source hangs 3 cm lower on one side: both sides alike, one soft line all round
    a=ro(P[hem]);A=np.stack([np.ones(len(a)),np.cos(a),np.cos(2*a)],1);c=np.linalg.lstsq(A,P[hem,2],rcond=None)[0];o=np.argsort(a);way=A@c-P[hem,2];d=np.interp(ro(P),a[o],way[o],period=2*np.pi);print('   hem, mm up or down at most',round(float(np.abs(way).max()*1e3)));Q=P.copy();Q[:,2]+=d*sst(1.12,.90,P[:,2])*(1-np.clip(SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r')]].sum(1)*3,0,1));return Q
if b=='strong':P=level(P)
# ---------- the cut: loose. from chest and shoulder blades (or the belly) the cloth hangs straight down, the sides do not go in at the waist. the shoulder seam lies a little over the shoulder, the sleeve is wide
up0=SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r')]].sum(1);YC=-.035 if b!='heavy' else -.055
def curtain():
    q=np.unique(trunk[1]);Q=np.concatenate([B['P'][q[arm[q]<.15]],pants[pants[:,2]>.78]]);th=np.arctan2(Q[:,0],-(Q[:,1]-YC));ra=np.hypot(Q[:,0],Q[:,1]-YC);ZG=np.arange(1.33,.779,-.01);n=72;G=np.zeros((len(ZG),n));i=np.round((1.33-Q[:,2])/.01).astype(int);ok=(i>=0)&(i<len(ZG));j=np.floor((th/(2*np.pi)+1)*n).astype(int)%n;np.maximum.at(G,(i[ok],j[ok]),ra[ok])
    for _ in range(4):G=np.where(G>0,G,np.maximum(np.roll(G,1,1),np.roll(G,-1,1)))
    k=np.exp(-.5*(np.arange(-6,7)/2.4)**2);k/=k.sum();sm=lambda A:sum(w*np.roll(A,o,1) for w,o in zip(k,range(-6,7)));E=sm(G)
    fall=.035 if b!='heavy' else .06                                # how far it comes in on its way down, metres each metre
    ft=np.clip(np.cos((np.arange(n)+.5)/n*2*np.pi)*1.6,0,1)
    for a in range(1,len(ZG)):E[a]=np.maximum(E[a],E[a-1]-(fall+(b=='heavy')*(.75*ft+.12)*float(sst(1.03,.95,ZG[a])))*.01)   # under the belly it falls back in, so that one sees the belly
    e=int(round((1.33-.855)/.01))
    for a in range(e+1,len(ZG)):E[a]=E[e]                           # below the hem nothing counts
    for a in range(e-1,-1,-1):E[a]=np.maximum(E[a],E[a+1]-(.055+.25*max(0,ZG[a]-1.16)+(.9 if b=='heavy' else .15)*np.clip(np.cos((np.arange(n)+.5)/n*2*np.pi)*1.3,0,1))*.01)   # and what is wide at the hem is so further up too: no flare
    for _ in range(3):E=np.maximum(sm(E),G*(np.arange(len(ZG))<=e)[:,None]+.002)
    def at(P):
        u=np.clip((1.33-P[:,2])/.01,0,len(ZG)-1.001);v=(np.arctan2(P[:,0],-(P[:,1]-YC))/(2*np.pi)+1)*n-.5;a=u.astype(int);c=np.floor(v).astype(int);fu,fv=u-a,v-c;g=lambda x,y:E[x,y%n];return (1-fu)*((1-fv)*g(a,c)+fv*g(a,c+1))+fu*((1-fv)*g(a+1,c)+fv*g(a+1,c+1))
    return at
E_=curtain();r=f.Around(len(P),SH['T'],False);sgn=np.sign(P[:,0]);u=np.stack([.657*sgn,0*sgn,-.754*np.ones(len(P))],1);S0=np.stack([.198*sgn,-.018+0*sgn,1.387+0*sgn],1);al0=((P-S0)*u).sum(1);D=np.zeros_like(P)
if b=='strong':                                                     # (slim and heavy start from it and have this already)
    way=.030*np.clip(1-al0/.165,0,1)*sst(-.13,-.01,al0)*np.where(up0>.02,1,sst(.10,.17,np.abs(P[:,0])))*sst(1.18,1.27,P[:,2]);D+=r.smooth(u*way[:,None],6);P=P+D
    al1=((P-S0)*u).sum(1);R_=P-S0-u*al1[:,None];dn=f.unit(np.array([0,0,-1.])-u*(np.array([0,0,-1.])*u).sum(1)[:,None]);k=np.clip(up0*1.6,0,1)*sst(.0,.14,al1);P=P+r.smooth((R_*.075+dn*.006)*k[:,None],4)
P0=P.copy();ra=np.hypot(P[:,0],P[:,1]-YC);wide=.010+.010*sst(1.22,.95,P[:,2])+(.004 if b=='heavy' else 0);k=(1-np.clip(up0*2.5,0,1))*sst(1.335,1.235,P[:,2]);fine=ra-r.smooth(ra[:,None],30)[:,0];new=E_(P)+wide+.7*fine;dr=r.smooth(((new-ra)*k)[:,None],10)[:,0];th=np.arctan2(P[:,0],-(P[:,1]-YC));P=P+np.stack([np.sin(th)*dr,-np.cos(th)*dr,0*dr],1);print('   sides moved out, mm at most',round(float(dr.max()*1e3)))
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
a=ro(P[hem]);o=np.argsort(a);z=pants[:,2]-np.interp(ro(pants),a[o],P[hem,2][o],period=2*np.pi);hold=.009*sst(.012,.05,z);pants=pants-f.normals(pants,PA['T'])*hold[:,None]
f.save('fit_'+b,shirt=P,pants=pants,Ws=Ws,under=under.P,underT=under.T);f.save('show_'+b,SP=P,ST=SH['T'],PP=pants,PT=PA['T'],FP=SP,FT=ST)
