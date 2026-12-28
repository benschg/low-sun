# Shorts in each of the postures kept with the figure: what the simulation left (drape.py ... legs=1), its low, wide part, clear of thigh and calf, and inside the T-shirt where that lies over them.
# blender ... -P legs.py -- <build>        in the WORK of the shorts, STD: the WORK of T-shirt and jeans -> WORK/legs_<build>.npz (D_<shape>: metres at rest, for the points of rest_pants)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
b=f.args()[0];F=f.load('fit_'+b);Q=F['pants'];R=f.load('rest_pants');T=R['T'];B=f.load('body_'+b);W=B['Wg'];n=f.BONES;su=lambda *q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1);wp,wb=f.four(F['Wp'] if 'Wp' in F else R['Wg']),f.four(W);z=B['P'][:,2]
STD=os.environ['STD'];RS=dict(np.load(STD+'/rest_shirt.npz'));TF=np.load(STD+'/figure.npz');TF={k:TF[k] for k in('T','bi','bw','P_'+b)};FO=np.load(STD+'/folds_'+b+'.npz');ns=json.load(open(STD+'/parts.json'))[0]['n']
free=1-f.sst(.585,.655,Q[:,2]);r=f.Around(len(Q),T);r2=f.Around(len(Q),T,False);o={};ok=(z>.25)&(z<.82)&(su('arm','hand')<.05);BT=B['T'][ok[B['T']].all(1)];ca=su('calf','foot','ball')>.6;th=su('calf','foot','ball')<.4;nv=len(np.unique(np.stack([RS['T'].ravel(),RS['tuv'].ravel()],1),axis=0));TS=TF['T'][(TF['T']<nv).all(1)].astype(int);room=np.where(free>.02,.004,-1.)   # TS: the outer side of the T-shirt alone
for k in('ward','tuck','toe','heel','loose'):
    J=json.load(open(f'{f.WORK}pose_{k}_{b}.json')) if k!='loose' else [[1,0,0,0,0,0,0]]*len(n);p=lambda X,w:f.skin(X,*w,J);Z=p(B['P'],wb);dr=f'{f.WORK}drape_legs_{b}_{k}.npz';D=np.load(dr)['D'] if os.path.exists(dr) else Q*0;t=BT;print(b,k)
    if k in('tuck','toe','heel'):                                    # where calf and thigh lie on each other there is no room for cloth
        sf=f.Surface(Z,BT[th[BT].all(1)]);d,_,_=sf.front(Z[BT].mean(1));t=BT[~(ca[BT].all(1)&(B['P'][BT].mean(1)[:,1]>-.02)&(d<.03)&(d>-.12))]
    under=f.Surface(Z,t);D=r.smooth(D,9 if k in('tuck','toe','heel') else 6,.5)*free[:,None];V=p(Q+D,wp);keep=lambda V:p(Q,wp)+(V-p(Q,wp))*free[:,None]
    top=p(TF['P_'+b][:ns].astype(float)+FO[k if k!='stand' else 'ward'][:ns],(TF['bi'][:ns],TF['bw'][:ns]));sh=f.Surface(top,TS);e,_,c=f.edges(TS);edge=top[np.unique(e[c==1])]
    for it in range(3):
        V=keep(f.fit(V,T,under,room,8,2));d,N,_=sh.front(V);q=np.linalg.norm(V-_,axis=1);far=np.array([np.min(((edge-x)**2).sum(1)) for x in _])**.5;m=(d>-.004)&(q<.03)&(Q[:,2]>.56)&(far>.004)&((f.normals(V,T)*N).sum(1)>.3);print('   outside the shirt',int(((d>0)&m).sum()),'points, most mm',round(float(d[m&(d>0)].max()*1e3) if (m&(d>0)).any() else 0,1))
        if it<2:a=N*(np.clip(d+.004,0,.02)*m)[:,None];V=V-r2.smooth(a,2)*1.3
    dd,_,_=under.front(V);print('   under the skin',int(((dd<0)&(free>.5)).sum()),'points, deepest mm',round(float(-dd[free>.5].min()*1e3),1));o['D_'+k]=f.unskin(V,*wp,J)-Q;print('   farthest from its place at rest, mm',round(float(np.linalg.norm(o['D_'+k],axis=1).max()*1e3)))
o['D_stand']=o['D_ward'];f.save('legs_'+b,**o)
