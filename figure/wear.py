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
def fit(P,T,under,room,it=30,soft=6,hold=None):                     # room: metres in front of what is under it, for each point
    r=f.Around(len(P),T,False);D=np.zeros_like(P)
    for k in range(it):
        d,N,_=under.front(P+D);need=np.clip(room-d,0,.03)
        if k<it-3:
            # the push goes wide first, narrow later
            push=N*need[:,None];s=max(1,int(round(24*(1-k/it))));w=r.smooth(np.c_[push,need>0],s);top=np.maximum(need,1e-9);D=D+push*.6+w[:,:3]*.6;D=r.smooth(D,soft if k<it*.6 else 2)
        else:D+=N*need[:,None]
    d,_,_=under.front(P+D);print('   still nearer than it should be, mm',round(float(np.clip(room-d,0,1).max()*1e3),1),'moved, mm',round(float(np.linalg.norm(D,axis=1).max()*1e3),0));return P+D
# ---------- trousers
SHOE=[(p,t) for _,_,_,p,_,t in f.shoe(shoe)];SL=f.join(*SHOE);SP,ST=f.join(SL,f.mirror(*SL)) if SL[0][:,0].min()>.05 else SL
legs=some((arm<.3)&(head<.3)&(foot<.7)&(B['P'][:,2]<1.12)&(B['P'][:,2]>.085)&(BS['P'][:,2]>.085));P=PA['P'].copy();z=P[:,2]
# as long as it takes to lie on the shoe: 26 mm come off between knee and hem
P[:,2]+=.026*sst(.34,.03,z)
if b!='strong':
    D=B['P']-BS['P'];r=f.Around(len(P),PA['T'],False);S=f.load('fit_strong')['pants'];P=S+r.smooth(field(PA['P'],PA['Wg'],D),25)
under=f.Surface(*f.join(legs,(SP,ST)));z=P[:,2]
room=np.where(z>.90,.0045,.0045+.005*sst(.90,.70,z)+.003*sst(.45,.25,z));room=np.where(z<.13,.004,room);print(b,'trousers');P=fit(P,PA['T'],under,room);r=f.Around(len(P),PA['T']);P=P+.5*(r.smooth(P,2)-P);pants=P
# ---------- shirt: over the body and the trousers. the trunk of our joints is shorter than that of the source: given back at the hem
LONGER=.062
trunk=some((head<.4)&(hand<.05)&(leg<.75)&(B['P'][:,2]>.80));P=SH['P'].copy();P[:,2]-=LONGER*sst(1.27,.93,P[:,2])*(1-np.clip(SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r')]].sum(1)*2,0,1));PT=PA['T'];PT=PT[(pants[PT][:,:,2]>.72).all(1)]
if b!='strong':
    D=B['P']-BS['P'];r=f.Around(len(P),SH['T'],False);S=f.load('fit_strong')['shirt'];P=S+r.smooth(field(SH['P'],SH['Wg'],D),40)
under=f.Surface(*f.join(trunk,(pants,PT)));up=SH['Wg'][:,[f.bone('upperarm_l'),f.bone('upperarm_r'),f.bone('lowerarm_l'),f.bone('lowerarm_r')]].sum(1);z=P[:,2]
al=(np.abs(P[:,0])-.198)*.657-(z-1.387)*.754                        # metres down the sleeve
room=.0055+.012*sst(1.22,1.0,z)*(1-up)+.004*sst(1.0,.90,z)*(1-up)+.008*sst(.06,.17,al)*np.clip(up*1.5,0,1);print(b,'shirt');P=fit(P,SH['T'],under,room);r=f.Around(len(P),SH['T']);P=P+.6*(r.smooth(P,3)-P);d,N,_=under.front(P);P+=N*np.clip(.004-d,0,.02)[:,None]
f.save('fit_'+b,shirt=P,pants=pants,under=under.P,underT=under.T);f.save('show_'+b,SP=P,ST=SH['T'],PP=pants,PT=PA['T'],FP=SP,FT=ST)
