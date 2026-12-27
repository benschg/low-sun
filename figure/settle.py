# The shirt in each of the postures kept with the figure: takes what the simulation left (drape.py), keeps the low, wide part of it and sees to it that nothing of trousers or body comes through. Without a simulation it only pushes the shirt out where needed.
# blender ... -P settle.py -- <build>    WORK/fit_<build>, body_<build>, pose_<shape>_<build>.json -> WORK/folds_<build>.npz: one list for each shape, metres at rest, for all points of shirt and trousers
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
from cloth import shirt,pants,fits
b=f.args()[0];F=fits[b];S,Q=F['shirt'],F['pants'];B=f.load('body_'+b);R=f.load('rest_shirt');T=R['T'];PT=f.load('rest_pants');n=f.BONES;W=B['Wg'];z=B['P'][:,2]
su=lambda W,*q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1)
ok=(su(W,'head')<.4)&(su(W,'hand','index','middle','ring','pinky','thumb','lowerarm')<.05)&(su(W,'thigh','calf')<.75)&(z>.80);BT=B['T'][ok[B['T']].all(1)];wb=f.four(W);wp=f.four(PT['Wg']);ws=f.four(shirt.W);o={};rest=np.concatenate([shirt.full(S),pants.full(Q)])
up=su(shirt.W,'upperarm','lowerarm');SOFT=dict(ward=int(os.environ.get('SOFT','4')),stand=4,tuck=14,toe=14,heel=14,loose=10)   # how often it is smoothed: what belongs to one posture stays shallow and wide
for k in('tuck','stand','toe','heel','ward'):
    p=f'{f.WORK}pose_{k}_{b}.json'
    if not os.path.exists(p):continue
    J=json.load(open(p));X=f.skin(S,*ws,J);Y=f.skin(Q,*wp,J);Z=f.skin(B['P'],*wb,J);keep=(Q[PT['T']][:,:,2]>.55).all(1);under=f.Surface(*f.join((Z,BT),(Y,PT['T'][keep])));print(b,k);room=np.where(up>.4,.004,.006);dr=f'{f.WORK}drape_{b}_{k}.npz'
    if os.path.exists(dr):
        r=f.Around(len(S),T);D=r.smooth(np.load(dr)['D'],SOFT[k],.5);X=f.skin(S+D,*ws,J);room=np.where(up>.4,.003,.004);V=f.fit(X,T,under,room,14,2)
    else:V=f.fit(X,T,under,room,16,4)
    D=f.unskin(V,*ws,J)-S;print('   farthest, mm',round(float(np.linalg.norm(D,axis=1).max()*1e3)));o[k]=(np.concatenate([shirt.full(S+D),pants.full(Q)])-rest).astype(np.float32)
o['loose']=o['stand']*0;f.save('folds_'+b,**o);
for k,v in o.items():v.tofile(f'{f.WORK}folds_{b}_{k}.f32')
